import { test, expect } from "@playwright/test";
import { mount } from "../scripts/export.mjs";
import { modules } from "../app/admin/routes";
const button = (p, name) => p.getByRole("button", { name }).first().click();
async function admin(p, tab) {
  await p.goto("/admin/" + tab);
  await button(p, /Administrator/);
  await expect(p.locator(".canvas")).toBeVisible();
}
const errors = [];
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
test("routes, mobile, reports and filters", async ({ page: p }) => {
  await admin(p, "overview");
  await p.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 390, 320, 375, 430, 768, 1024, 1920, 844]) {
    await p.setViewportSize({ width, height: width === 844 ? 390 : 900 });
    if ([1440, 390].includes(width))
      await p.screenshot({
        path: "docs/admin-" + width + ".png",
        fullPage: true,
      });
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await button(p, "Menu");
  await p.keyboard.press("Escape");
  await button(p, "Switch theme");
  for (const tab of modules) {
    await p.goto("/admin/" + tab);
    await expect(p.locator(".dark h1")).toBeVisible();
  }
  await p.goto("/admin/orders");
  await button(p, "Next");
  await button(p, "Total");
  await p.getByLabel("Search records").fill("nothing");
  await expect(p.getByText(/No matching records/)).toBeVisible();
  await p.goto("/admin/reports");
  const dl = p.waitForEvent("download");
  await button(p, "Export CSV");
  expect((await dl).suggestedFilename()).toBe("demo-sales.csv");
});
test("shop, retry, synchronized tracking and catalogue", async ({
  page: p,
  context,
}) => {
  await p.goto("/shop");
  await button(p, /Add Dewdrop Serum/);
  await p.goto("/shop/checkout?step=payment");
  await p.getByLabel("Demo outcome").selectOption("Failed");
  await button(p, /Simulate order/);
  await button(p, /Retry payment/);
  await button(p, /Simulate order/);
  await expect(p.locator("h1")).toHaveText("Order confirmed");
  const a = await context.newPage();
  await mount(a, errors);
  await admin(a, "overview");
  await a.getByLabel("Record source").selectOption("Browser only");
  await expect(a.locator(".metrics strong")).toHaveText([
    "₹1,290",
    "2",
    "1",
    "0",
  ]);
  await a.goto("/admin/payments");
  await a.locator(".detail").first().click();
  await expect(a.locator("dialog")).toContainText("Failed");
  await a.goto("/admin/orders");
  const id = await a.locator(".detail").first().innerText();
  await p.goto("/shop/orders?view=tracking&id=" + id);
  await a.locator(".detail").first().click();
  await button(a, "Advance to Confirmed");
  await expect(p.locator("li[aria-current=step]")).toHaveText("Confirmed");
  await p.reload();
  await expect(p.locator("li[aria-current=step]")).toHaveText("Confirmed");
  await a.goto("/admin/products");
  await button(a, "Dewdrop Serum");
  await a.getByLabel("Price (INR)").first().fill("1610");
  await button(a, "Save product");
  await p.goto("/shop/dewdrop-serum");
  await expect(p.locator(".purchase")).toContainText("1,610");
  await button(a, /Notifications/);
  await button(a, "Mark all read");
});
test("request, appointment and consent events", async ({ page: p }) => {
  await p.goto("/#consult");
  await button(p, "Use sample details");
  await p.getByLabel(/Sample consent/).selectOption("Accepted");
  await button(p, "Preview consultation");
  await expect(p.locator("#consult [role=status]")).toContainText("REQ-");
  await admin(p, "consultations");
  await button(p, /^REQ-/);
  await button(p, "Confirm request");
  await p.goto("/admin/calendar");
  await p.getByLabel("Record source").selectOption("Browser only");
  await button(p, /^\d\d:\d\d .*Confirmed/);
  await button(p, "Mark completed");
  await p.goto("/admin/consent");
  await button(p, /^FORM-/);
  await button(p, "Withdraw sample consent");
  await expect(p.locator("tbody")).toContainText("Withdrawn");
  await expect(p.locator("tbody")).toContainText("Accepted");
});
test("local product preview, reset and storage recovery", async ({
  page: p,
}) => {
  await admin(p, "products");
  await button(p, "Add product");
  await p.getByLabel("name", { exact: true }).fill("Cloud sample");
  await p
    .getByLabel("description", { exact: true })
    .fill("A fictional product");
  await button(p, "Save product");
  await p.goto("/shop");
  await p.getByRole("link", { name: /Cloud sample/ }).click();
  await expect(p.locator(".purchase")).toContainText("Cloud sample");
  await button(p, "Add to cart");
  await expect(p.locator(".bagItem")).toContainText("Cloud sample");
  await p.goto("/admin/settings");
  await button(p, /Reset demonstration/);
  await p.keyboard.press("Escape");
  expect(
    await p.evaluate(() => localStorage.getItem("alovia-operations-v1")),
  ).toContain("Cloud sample");
  await p.evaluate(() => localStorage.setItem("alovia-operations-v1", "{bad"));
  await p.reload();
  await expect(p.getByText(/Storage unreadable/)).toBeVisible();
  await button(p, /Reset demonstration/);
  await button(p, "Confirm permanent reset");
  await expect(p.getByText(/Storage unreadable/)).toHaveCount(0);
});
test("role previews and logout", async ({ page: p }) => {
  await p.goto("/admin");
  await button(p, /Order Manager/);
  await expect(p.locator(".canvas h1")).toHaveText("Orders");
  await expect(p.locator("aside")).not.toContainText("Consultations");
  await button(p, "Log out");
  await button(p, /Consultation Coordinator/);
  await expect(p.locator(".canvas h1")).toHaveText("Consultations");
  await expect(p.locator("aside")).not.toContainText("Orders");
});
test("public and dashboard width matrix", async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: "reduce" });
  await admin(p, "overview");
  for (const route of [
    "/",
    "/shop",
    "/shop/dewdrop-serum",
    "/shop/checkout",
    "/shop/orders",
    ...modules.map((m) => "/admin/" + m),
  ]) {
    await p.goto(route);
    await expect(p.locator("h1").first()).toBeVisible();
    for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920, 844]) {
      await p.setViewportSize({ width, height: width === 844 ? 390 : 900 });
      expect
        .soft(
          await p.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          route + " " + width,
        )
        .toBeLessThanOrEqual(1);
    }
  }
});
test("paid order, inventory, dashboard refund and tracking", async ({
  page: p,
}) => {
  await p.goto("/shop/dewdrop-serum");
  await button(p, /Add to cart/);
  await p.goto("/shop/checkout?step=payment");
  await button(p, /Simulate order/);
  await expect(p.locator("h1")).toHaveText("Order confirmed");
  await admin(p, "orders");
  const id = await p.locator(".detail").first().innerText();
  await p.locator(".detail").first().click();
  await button(p, "Advance to Confirmed");
  await p.goto("/shop/orders?view=tracking&id=" + id);
  await expect(p.locator("li[aria-current=step]")).toHaveText("Confirmed");
  await p.goto("/admin/payments");
  await p.getByLabel("Payment", { exact: true }).selectOption("Failed");
  await p.locator(".detail").first().click();
  await expect(p.getByText("Simulate refund")).toHaveCount(0);
  await p.keyboard.press("Escape");
  await p.getByLabel("Payment", { exact: true }).selectOption("Successful");
  await p.getByLabel("Search records").fill(id);
  await p.locator(".detail").first().click();
  await button(p, "Simulate refund");
  await p.goto("/admin/overview");
  await p.getByLabel("Record source").selectOption("Browser only");
  await expect(p.locator(".metrics strong").first()).toHaveText("₹0");
  await p.goto("/admin/inventory");
  await expect(p.locator("tbody tr").first()).toContainText("40");
});
