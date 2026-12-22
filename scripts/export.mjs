import { existsSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
export async function mount(page, errors = []) {
  const root = resolve("out");
  await page.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (
      url.origin !== "http://127.0.0.1:3077" ||
      !["GET", "HEAD"].includes(req.method())
    ) {
      errors.push(req.method() + " " + url.origin);
      return route.abort();
    }
    let path = resolve(root, "." + decodeURIComponent(url.pathname));
    if (path !== root && !path.startsWith(root + sep)) return route.abort();
    if (path === root) path += "/index.html";
    else if (existsSync(path + ".html")) path += ".html";
    if (!existsSync(path) || statSync(path).isDirectory()) {
      errors.push(url.pathname);
      return route.fulfill({ status: 404, body: "missing" });
    }
    if (req.method() === "HEAD")
      return route.fulfill({ status: 200, body: "" });
    return route.fulfill({
      path,
      contentType: path.endsWith(".txt") ? "text/x-component" : undefined,
    });
  });
}
