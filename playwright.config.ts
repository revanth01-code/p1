import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
const localShell =
  process.env.LOCALAPPDATA +
  "/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  timeout: 360000,
  expect: { timeout: 6500 },
  use: {
    baseURL: "http://127.0.0.1:3077",
    viewport: { width: 1440, height: 900 },
    launchOptions: {
      args: ["--enable-unsafe-swiftshader"],
      executablePath: existsSync(localShell) ? localShell : undefined,
    },
    actionTimeout: 9000,
  },
});
