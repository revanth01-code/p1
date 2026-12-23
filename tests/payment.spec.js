import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { mount } from "../scripts/export.mjs";
import { methods } from "../components/shop/checkout/model";
const errors = [];
const button = (page, name) => page.getByRole("button", { name, exact: true });
const click = (page, name) => button(page, name).click();
const start = async (page, path = "/shop/checkout") => {
  await page.goto(path);
  await click(page, "Add sample serum");
};
const shot = async (page, name) => {
  await page.waitForTimeout(400);
  await page.screenshot({
    path: "screenshots/payment/" + name + ".png",
    fullPage: true,
  });
};
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  await mount(page, errors);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" || /duplicate.*view.transition/i.test(m.text()))
      errors.push(m.text());
  });
});
test.afterEach(() => expect(errors).toEqual([]));
test("cart, keyboard, shipping, coupon, processing refresh, tracking and invoice", async ({
  page,
}) => {
  await start(page);
  await click(page, "Increase quantity");
  await page.reload();
  await expect(page.locator(".payTotal")).toContainText("₹2,580");
  await page.getByLabel("Demo coupon").selectOption("GLOW10");
  await expect(page.locator(".payTotal")).toContainText("₹2,322");
  await shot(page, "cart");
  await button(page, "Continue to delivery").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("h1")).toBeFocused();
  await page.getByRole("button", { name: /Aarav/ }).click();
  await click(page, "Continue to shipping");
  await page.getByRole("button", { name: /Express/ }).click();
  await expect(page.locator(".payTotal")).toContainText("₹2,471");
  await click(page, "Continue to payment");
  await expect(page.locator(".paySummary")).toContainText("Aarav");
  await shot(page, "payment");
  await page.getByRole("button", { name: /Simulate order/ }).evaluate((b) => {
    b.click();
    b.click();
  });
  await expect(page.getByText("Simulating your order…")).toBeVisible();
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Order confirmed");
  await shot(page, "confirmation");
  await page.getByText("Preview demo invoice").click();
  const watermark = "DEMONSTRATION — NOT A REAL TRANSACTION";
  await expect(page.locator("pre")).toContainText(watermark);
  const download = page.waitForEvent("download");
  await page.getByText("Download demo invoice").click();
  expect(readFileSync(await (await download).path(), "utf8")).toContain(
    watermark,
  );
  await page.getByText("View order details").click();
  await expect(page.locator(".payTracking")).toBeVisible();
  await click(page, "Advance demo status");
  await page.reload();
  await expect(page.locator(".payTracking [aria-current]")).toHaveText(
    "Confirmed",
  );
  await shot(page, "tracking");
  await click(page, "Cancel demo order");
  await click(page, "Confirm cancellation");
  await page.getByRole("link", { name: "Order history" }).click();
  await expect(page.locator(".payHistory")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".payHistory")).toContainText("Cancelled");
  await page.getByText("View order details").click();
  await expect(page.locator(".payTracking")).toContainText("Cancelled");
});
test("responsive payment and every profile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page, "/shop/checkout?step=payment");
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".payOptions")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBe(0);
    if (width === 390) await shot(page, "mobile-payment");
  }
  for (const [method, options] of Object.entries(methods)) {
    await click(page, method);
    for (const option of options) {
      await click(page, option);
      await expect(button(page, option)).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    }
  }
  await expect(page.locator("canvas,.pay input")).toHaveCount(0);
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  expect(
    await page.evaluate(async () =>
      (
        await window.axe.run(".pay", {
          runOnly: ["wcag2a", "wcag2aa", "wcag21aa"],
        })
      ).violations.map((v) => v.id),
    ),
  ).toEqual([]);
});
for (const method of Object.keys(methods))
  test("mobile order via " + method, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await start(page, "/shop/checkout?step=payment");
    await click(page, method);
    await page.getByRole("button", { name: /Simulate order/ }).click();
    await expect(page.locator("h1")).toHaveText("Order confirmed");
    await expect(page.locator(".payCosts").first()).toContainText(method);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBe(0);
    if (method === "Cash on delivery") {
      await expect(page.locator(".pay")).toContainText("Due on delivery");
      await shot(page, "mobile-confirmation");
      await page.getByText("View order details").click();
      for (let i = 0; i < 5; i++) await click(page, "Advance demo status");
      await expect(page.locator(".payTracking [aria-current]")).toHaveText(
        "Delivered",
      );
    }
  });
for (const outcome of ["Pending", "Failed", "Cancelled"])
  test(outcome + " and retry", async ({ page }) => {
    await start(page, "/shop/checkout?step=payment");
    await page.getByLabel("Demo outcome").selectOption(outcome);
    await page.getByRole("button", { name: /Simulate order/ }).click();
    await expect(page.locator("h1")).toContainText(outcome.toLowerCase());
    await expect(page.locator(".pay")).not.toContainText("Paid");
    await click(page, "Retry payment");
    await page.getByRole("button", { name: /Simulate order/ }).click();
    await expect(page.locator("h1")).toHaveText("Order confirmed");
  });
