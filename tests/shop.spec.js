import { test, expect } from "@playwright/test";
import { mount } from "../scripts/export.mjs";
const path = "/shop/dewdrop-serum",
  errors = [];
const btn = (page, name) => page.getByRole("button", { name, exact: true });
const shot = (page, name) =>
  page.screenshot({
    path: "screenshots/shop/" + name + ".jpg",
    quality: 91,
    type: "jpeg",
  });
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  await mount(page, errors);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 160));
  });
});
test.afterEach(() => expect([...new Set(errors)]).toEqual([]));
test("shop navigation, WebGL, gallery, keyboard, cart and checkout", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Shop", exact: true }).click();
  await expect(btn(page, "Drag to rotate")).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(500);
  await shot(page, "desktop");
  const stage = page.locator(".hero .rotation");
  const before = await stage.screenshot();
  await stage.press("ArrowRight");
  await page.waitForTimeout(550);
  expect(before.equals(await stage.screenshot())).toBeFalsy();
  await btn(page, "Hair").click();
  await expect(page.locator("article")).toHaveCount(1);
  await btn(page, "All").click();
  await page.locator("#design").scrollIntoViewIfNeeded();
  await expect(page.locator(".story canvas")).toBeVisible();
  await page.evaluate(() => scrollBy(0, 300));
  await page.waitForTimeout(450);
  expect(
    await page
      .locator(".story")
      .evaluate((el) => parseFloat(el.style.getPropertyValue("--drift"))),
  ).toBeGreaterThan(0);
  await page.getByText("Shop serum").click();
  await expect(page).toHaveURL(new RegExp(path + "$"));
  await expect(page.locator(".detail .still")).toHaveCSS("opacity", "0", {
    timeout: 14000,
  });
  await page.evaluate(() => scrollTo(0, 0));
  await shot(page, "product-desktop");
  const scene = page.locator(".rotation"),
    initial = await scene.screenshot();
  await scene.hover();
  await page.mouse.down();
  await page.mouse.move(330, 400, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  expect(initial.equals(await scene.screenshot())).toBeFalsy();
  for (const b of [
    "Rotate left",
    "Rotate right",
    "Zoom in",
    "Zoom out",
    "Back view",
    "Detail view",
    "Reset view",
  ])
    await btn(page, b).click();
  await expect(btn(page, "Front view")).toHaveAttribute("aria-pressed", "true");
  await btn(page, "50 ml").click();
  await btn(page, "Increase quantity").click();
  const buy = page.locator(".buy .pill");
  await buy.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".subtotal")).toContainText("₹3,580");
  await page.keyboard.press("Escape");
  await expect(buy).toBeFocused();
  await page.reload();
  await btn(page, "Open cart").click();
  await expect(page.locator(".bagItem")).toContainText("50 ml");
  const drawer = page.locator(".sampleBag");
  await btn(drawer, "Increase quantity").click();
  await expect(page.locator(".subtotal")).toContainText("₹5,370");
  await btn(drawer, "Decrease quantity").click();
  await page.getByText("Preview checkout").click();
  await expect(page.locator(".checkout .subtotal")).toContainText("₹3,580");
  await expect(drawer).toBeHidden();
  await btn(page.locator(".checkout"), "Remove Dewdrop Serum 50 ml").click();
  await expect(page.locator(".checkout")).toContainText("Your cart is empty");
});
test("all sizes, fallback views, links, image decoding and responsive pages", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const url of [
    "/shop",
    path,
    "/shop/silk-oil",
    "/shop/dusk-milk",
    "/shop/checkout",
  ]) {
    expect((await page.goto(url)).status()).toBe(200);
    await page.waitForTimeout(350);
    if (await page.locator(".purchase").count()) {
      for (const size of await page
        .locator(".purchase .filters button")
        .all()) {
        await size.click();
        await expect(size).toHaveAttribute("aria-pressed", "true");
        for (const view of ["Back", "Detail", "Front"])
          await btn(page, view + " view").click();
        await page.locator(".buy .pill").click();
        await btn(page, "Close cart").click();
        await page.evaluate(() =>
          Promise.all(
            [...document.images].map((i) => {
              i.loading = "eager";
              return i.decode();
            }),
          ),
        );
      }
    }
    await expect(page.locator("canvas")).toHaveCount(0);
    for (const href of await page
      .locator("a")
      .evaluateAll((links) => links.map((a) => a.pathname))) {
      expect(
        existsSync("out" + (href === "/" ? "/index" : href) + ".html"),
        href,
      ).toBeTruthy();
    }
    for (const [width, height] of [
      [320, 640],
      [375, 812],
      [390, 844],
      [430, 932],
      [768, 1024],
      [1024, 768],
      [1440, 900],
      [1920, 1080],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        url + width,
      ).toBe(0);
    }
  }
  await expect(page.locator(".checkout .bagItem")).toHaveCount(6);
  await expect(page.locator(".checkout .subtotal")).toContainText("₹8,640");
});
test("unavailable WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    window.WebGL2RenderingContext = undefined;
  });
  await page.goto(path);
  await btn(page, "Back view").click();
  await expect(page.locator(".still img")).toHaveAttribute("src", /0-1.webp/);
  await expect(page.locator("canvas")).toHaveCount(0);
  for (const href of await page
    .locator("a")
    .evaluateAll((links) => links.map((a) => a.pathname))) {
    expect(
      existsSync("out" + (href === "/" ? "/index" : href) + ".html"),
      href,
    ).toBeTruthy();
  }
});
test.describe("phone", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  test("touch menu, rotation and drawer", async ({ page }) => {
    await page.goto("/");
    await btn(page, "Open navigation").tap();
    await page.getByRole("link", { name: "Shop", exact: true }).tap();
    await expect(btn(page, "Drag to rotate")).toBeVisible({ timeout: 16000 });
    await page.waitForTimeout(500);
    await shot(page, "mobile");
    await page.getByText("Shop serum").tap();
    await expect(page.locator(".detail .still")).toHaveCSS("opacity", "0", {
      timeout: 15000,
    });
    await page.evaluate(() => scrollTo(0, 0));
    await shot(page, "product-mobile");
    const scene = page.locator(".rotation"),
      initial = await scene.screenshot();
    const session = await page.context().newCDPSession(page);
    for (const [type, x] of [
      ["touchStart", 110],
      ["touchMove", 210],
      ["touchEnd", 0],
    ])
      await session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: x ? [{ x, y: 300 }] : [],
      });
    await page.waitForTimeout(650);
    expect(initial.equals(await scene.screenshot())).toBeFalsy();
    await page.locator(".buy .pill").tap();
    await expect(page.locator(".subtotal")).toContainText("₹1,290");
    await page.waitForTimeout(480);
    await shot(page, "cart-mobile");
    await btn(page, "Remove Dewdrop Serum 30 ml").tap();
    await expect(page.locator(".sampleBag")).toContainText(
      "Your cart is empty",
    );
  });
});

import { existsSync } from "node:fs";
test("shop accessibility, product links and quick add", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const results = [];
  for (const url of [
    "/shop",
    path,
    "/shop/silk-oil",
    "/shop/dusk-milk",
    "/shop/checkout",
  ]) {
    await page.goto(url);
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    async function scan() {
      await page.waitForTimeout(400);
      results.push(
        ...(await page.evaluate(async () =>
          (
            await window.axe.run({
              runOnly: {
                type: "tag",
                values: [
                  "wcag2a",
                  "wcag2aa",
                  "wcag21a",
                  "wcag21aa",
                  "wcag22aa",
                ],
              },
            })
          ).violations.map((v) => [location.pathname, v.id, v.nodes[0].target]),
        )),
      );
    }
    await scan();
    if (url === "/shop") {
      await btn(page, "Add Silk Oil 30 ml to cart").click();
      await expect(page.locator(".bagBtn span")).toHaveText("1");
      await scan();
      await btn(page, "Close cart").click();
      await page.locator("article a").nth(1).click();
      await expect(page).toHaveURL(/silk-oil$/);
    }
  }
  expect(results).toEqual([]);
});
