import { chromium } from "playwright";
import sharp from "sharp";
import { mount } from "./export.mjs";
const browser = await chromium.launch({
  executablePath:
    process.env.LOCALAPPDATA +
    "/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1630, height: 950 },
    deviceScaleFactor: 1.6,
  });
  const failed = [];
  await mount(page, failed);
  page.on("requestfailed", (r) =>
    console.log(r.method(), r.url().slice(0, 100), r.failure()?.errorText),
  );
  await page.goto("http://127.0.0.1:3077");

  await page
    .locator(".stage")
    .evaluate((e) => e.scrollIntoView({ block: "center" }));
  await page.waitForSelector("canvas[data-pose]");
  await page.addStyleTag({
    content:
      ".turn,.pin,.modelTag{visibility:hidden!important}.stage,.study,body,html{background:transparent!important}",
  });
  for (const [index, b] of (
    await page.locator(".switches button").all()
  ).entries()) {
    await b.click();
    await page.waitForTimeout(600);
    await sharp(
      await page.locator("canvas").screenshot({ omitBackground: true }),
    )
      .trim({ threshold: 5 })
      .resize({ height: 680 })
      .webp({ quality: 90 })
      .toFile("public/study" + index + ".webp");
  }
} finally {
  await browser.close();
}
