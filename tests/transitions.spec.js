import { test, expect } from "@playwright/test";
import { mount } from "../scripts/export.mjs";
import routes from "../components/routes.json";

const families = routes.filter((r) => /^\/services\/[^/]+$/.test(r.path));
test("artwork snapshots, repeated selection, rapid routing and history", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (
      m.type() === "error" ||
      /duplicate|same name mounted|hydration failed/i.test(m.text())
    )
      errors.push(m.text());
  });
  await mount(page, errors);
  await page.goto("/");
  await page.evaluate(() => {
    window.snapshots = new Set();
    window.collisions = [];
    // Observe the animations Chromium actually created without wrapping the API.
    function observe() {
      for (const a of document.getAnimations()) {
        const pseudo = a.effect?.pseudoElement;
        if (pseudo?.includes("alovia-art-")) window.snapshots.add(pseudo);
      }
      const names = Array.from(
        document.querySelectorAll(".preview,.illustration"),
      )
        .filter((el) => el.getClientRects().length)
        .map((el) => getComputedStyle(el).viewTransitionName)
        .filter((n) => n !== "none");
      if (names.length !== new Set(names).size) window.collisions.push(names);
      requestAnimationFrame(observe);
    }
    observe();
  });
  const open = async (path) => {
    await expect.poll(() => new URL(page.url()).pathname).toBe(path);
    await expect(page.locator("h1:visible")).toHaveCount(1);
  };
  for (const family of families) {
    await page.locator("#services").scrollIntoViewIfNeeded();
    const button = page.getByRole("button", {
      name: "Preview " + family.label,
      exact: true,
    });
    await button.click();
    await button.click();
    await expect(page.locator(".preview")).toHaveCSS(
      "view-transition-name",
      "alovia-art-" + family.id,
    );
    await page.locator('.service a[href="' + family.path + '"]').click();
    await open(family.path);
    await expect(page.locator(".illustration")).toHaveCSS(
      "view-transition-name",
      "alovia-art-" + family.id,
    );
    await page.waitForTimeout(380);
    await page.locator('.crumb a[href="/#services"]').click();
    await open("/");
  }
  const captured = await page.evaluate(() => [...window.snapshots]);
  for (const family of families)
    for (const side of ["old", "new"])
      expect(captured).toContain(
        "::view-transition-" + side + "(alovia-art-" + family.id + ")",
      );
  await page.locator('.bar a[href="/services/slimming"]').click();
  await open("/services/slimming");
  await page.locator(".topics a").first().click();
  await expect(page.locator(".topic")).toBeVisible();
  const topic = page.url();
  await page.goBack();
  await open("/services/slimming");
  await page.goForward();
  await expect(page).toHaveURL(topic);
  await page.locator('.bar a[href="/shop"]').click();
  await open("/shop");
  await page.getByText("Shop serum").click();
  await open("/shop/dewdrop-serum");
  await page.goBack();
  await open("/shop");
  await page.goBack();
  await expect(page).toHaveURL(topic);
  await page.goForward();
  await open("/shop");
  await page.locator(".bar .brand").click();
  await open("/");
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => {
      for (const href of ["/services/skin", "/services/slimming", "/shop"])
        document.querySelector('.bar a[href="' + href + '"]').click();
    });
    await open("/shop");
    await page.locator(".bar .brand").click();
    await open("/");
  }
  await page.waitForTimeout(550);
  expect(await page.evaluate(() => window.collisions)).toEqual([]);
  expect(errors).toEqual([]);
});
