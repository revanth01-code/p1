import { test, expect } from "@playwright/test";
import { mount } from "../scripts/export.mjs";
import sharp from "sharp";
test("healthcare homepage", async ({ page }) => {
  const errors = [];
  await mount(page, errors);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  const save = async (name) => {
    await page.waitForTimeout(850);
    const buf = await page.screenshot({
      path: "screenshots/clinical/" + name + ".png",
    });
    await sharp(buf)
      .resize({ width: 840, withoutEnlargement: true })
      .jpeg()
      .toFile("screenshots/clinical/" + name + ".jpg");
  };
  await expect(page.locator(".quick a")).toHaveCount(6);
  await save("desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  await save("phone");
  await page.setViewportSize({ width: 768, height: 1024 });
  await save("tablet");
  await page.setViewportSize({ width: 1440, height: 900 });
  const hero = page.locator(".exam img");
  const original = await hero.evaluate((e) => getComputedStyle(e).transform);
  await page.evaluate(() => scrollTo(0, 360));
  await save("hero-scroll");
  expect(await hero.evaluate((e) => getComputedStyle(e).transform)).not.toBe(
    original,
  );
  await page
    .locator("#about")
    .evaluate((e) => e.scrollIntoView({ block: "center" }));
  await save("intro");
  await page.evaluate(() => scrollTo(0, 0));
  await page.locator(".lead a").first().click();
  await save("directory");
  await page
    .locator(".stage")
    .evaluate((e) => e.scrollIntoView({ block: "center" }));
  await page.locator("canvas[data-pose]").waitFor({ timeout: 18000 });
  for (const [i, b] of (
    await page.locator(".switches button").all()
  ).entries()) {
    await b.click();
    await save("study" + i);
    const marker = page.locator(".pin");
    await marker.click();
    await expect(marker).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".modelTag")).not.toHaveText("Drag to rotate");
    const depth = async () =>
      Number(
        (
          await page.locator("canvas[data-pose]").getAttribute("data-pose")
        ).split(",")[1],
      );
    const start = await depth();
    await page.getByRole("button", { name: "Zoom in" }).click();
    await expect.poll(depth).toBeLessThan(start - 0.25);
    await save("detail" + i);
    await page.getByRole("button", { name: "Reset rotation" }).click();
    await expect.poll(depth).toBeCloseTo(start, 1);
  }
  await page.locator(".lead a").last().click();
  await expect(page.locator("#consult")).toBeInViewport();
  expect(errors).toEqual([]);
});
