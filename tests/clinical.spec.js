import { test, expect } from "@playwright/test";
import { mount } from "../scripts/export.mjs";
import sharp from "sharp";
test("healthcare homepage", async ({ page }) => {
  const errors = [];
  await mount(page, errors);
  page.on("pageerror", (e) => console.log(e.message));
  await page.goto("/");
  const save = async (name) => {
    await page.waitForTimeout(450);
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
  }
  await page.locator(".lead a").last().click();
  await expect(page.locator("#consult")).toBeInViewport();
  expect(errors).toEqual([]);
});
