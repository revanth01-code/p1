import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mount } from "./export.mjs";
import { existsSync } from "node:fs";
const shell =
  process.env.LOCALAPPDATA +
  "/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
  executablePath: existsSync(shell) ? shell : undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    baseURL: "http://127.0.0.1:3077",
    deviceScaleFactor: 1.5,
  });
  await mount(page);
  page.on("pageerror", console.error);
  for (const p of ["dewdrop-serum", "silk-oil", "dusk-milk"]) {
    await page.goto("/shop/" + p);
    await page.addStyleTag({
      content:
        "body,html,.studio{background:transparent!important}.detail:before,.viewHint,.still,.turnTools,.gallery,header{visibility:hidden!important}.detail .rotation{inset:0!important}.studio{width:660px!important;height:660px!important;border-radius:0}",
    });
    await page.waitForSelector("canvas", { timeout: 10000 });
    for (let v = 0; v < 2; v++) {
      if (v) await page.locator(".purchase .filters button").last().click();
      for (let i = 0; i < 3; i++) {
        await page
          .locator(".gallery button")
          .nth(i)
          .evaluate((b) => b.click());
        await page.waitForTimeout(1300);
        const pic = await page
          .locator(".rotation")
          .screenshot({ omitBackground: true });
        await sharp(pic)
          .webp({ quality: 92 })
          .toFile("public/shop/" + p + "-" + v + "-" + i + ".webp");
        console.log(p, v, i);
      }
    }
  }
} finally {
  await browser.close();
}
