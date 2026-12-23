import { mount } from "./export.mjs";
import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";
const path =
  process.env.LOCALAPPDATA +
  "/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe";
const browser = await chromium.launch({
  executablePath: existsSync(path) ? path : undefined,
});
try {
  for (const width of [1440, 390]) {
    for (let run = 1; run <= 3; run++) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.addInitScript(() =>
        sessionStorage.setItem("alovia-role", "0"),
      );
      await mount(page);
      await page.goto("http://127.0.0.1:3077/admin/overview");
      await page.locator(".metrics strong").first().waitFor();
      console.log(
        width,
        run,
        await page.evaluate(() => ({
          readyMs: Math.round(performance.now()),
          domMs: Math.round(
            performance.getEntriesByType("navigation")[0]
              .domContentLoadedEventEnd,
          ),
          scriptKiB: Math.round(
            performance
              .getEntriesByType("resource")
              .filter((x) => x.name.includes(".js"))
              .reduce((n, x) => n + x.encodedBodySize, 0) / 1024,
          ),
        })),
      );
      if (run === 1) {
        await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
        console.log(
          await page.evaluate(async () =>
            (
              await window.axe.run({
                runOnly: {
                  type: "tag",
                  values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
                },
              })
            ).violations.map((x) => [x.id, x.nodes[0].html.slice(0, 100)]),
          ),
        );
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
}
