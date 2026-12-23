import { test, expect } from "@playwright/test";
import { mount } from "../scripts/export.mjs";
import routes from "../components/routes.json";
import { mkdirSync, writeFileSync } from "node:fs";
const folder = "screenshots/clinical/";
mkdirSync(folder, { recursive: true });
const errors = [];
const btn = (page, name) => page.getByRole("button", { name, exact: true });
const shot = (page, name, fullPage = false) =>
  page.screenshot({
    path: folder + name + ".jpg",
    type: "jpeg",
    quality: 88,
    fullPage,
  });
const wait = (page) => page.waitForTimeout(550);
const route = "/services/skin/micro-blading";
const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 160));
  });
  await mount(page, errors);
});
test.afterEach(() => expect([...new Set(errors)]).toEqual([]));

test("44 direct pages, reloads, assets and internal routes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const paths = new Set(routes.map((p) => p.path)),
    linked = new Set(),
    data = [];
  expect(paths.size).toBe(44);
  paths.add("/shop");
  paths.add("/admin");
  for (const p of routes) {
    const response = await page.goto(p.path);
    expect(response.status()).toBe(200);
    const heading = page.locator("h1");
    await expect(heading).toHaveCount(1);
    if (p.path !== "/") await expect(heading).toHaveText(p.label);
    await page.reload();
    await expect(heading).toBeVisible();
    expect(await overflow(page), p.path).toBe(0);
    const state = await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode();
        }),
      );
      return {
        links: [...document.querySelectorAll("a")].map((a) => [
          a.pathname,
          a.hash,
        ]),
        load: performance.getEntriesByType("navigation")[0]
          .domContentLoadedEventEnd,
      };
    });
    for (const [path, hash] of state.links) {
      expect(paths.has(path), path).toBeTruthy();
      linked.add(path);
      if (path === p.path && hash)
        expect(await page.locator(hash).count(), hash).toBe(1);
    }
    data.push({ path: p.path, domMs: state.load });
  }
  expect(linked).toEqual(paths);
  writeFileSync(folder + "routes.json", JSON.stringify(data, null, 2));
});

test("viewport sweep including short landscape", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const widths = [
    320, 360, 375, 390, 414, 430, 480, 600, 601, 680, 719, 720, 721, 768, 820,
    899, 900, 901, 940, 1024, 1199, 1200, 1201, 1280, 1366, 1440, 1920, 2560,
    3440,
  ];
  const sizes = [
    ...widths.map((w) => [
      w,
      w < 700 ? 844 : w < 901 ? 1024 : w > 1900 ? 1200 : 900,
    ]),
    [844, 390],
    [667, 375],
    [1024, 640],
    [1280, 639],
  ];
  const bugs = [];
  for (const path of [
    "/",
    "/services/physiotherapy",
    route,
    "/services/slimming/why-alovia",
    "/payment",
    "/reviews",
    "/contact",
    "/privacy",
    "/about",
  ]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      const problems = await page.evaluate(() => {
        const issues = [];
        if (document.documentElement.scrollWidth > innerWidth)
          issues.push("overflow");
        for (const el of document.querySelectorAll(
          "h1,h2,.bar,.actions,.form,summary,select,.topics a,.service a,.brand",
        )) {
          const r = el.getBoundingClientRect();
          if (!r.width) continue;
          if (
            r.left < -1 ||
            r.right > innerWidth + 1 ||
            el.scrollWidth > el.clientWidth + 2
          )
            issues.push(el.className + " " + el.textContent.slice(0, 16));
        }
        const button = document.querySelector(".lead .actions");
        if (button && button.getBoundingClientRect().bottom > innerHeight)
          issues.push("actions");
        const bar = [...document.querySelector(".bar").children]
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width);
        if (bar.some((r, i) => i && bar[i - 1].right > r.left + 1))
          issues.push("bar overlap");
        return issues;
      });
      if (problems.length) bugs.push([path, width, height, problems]);
    }
  }
  writeFileSync(
    folder + "sweep.json",
    JSON.stringify({ sizes, bugs }, null, 2),
  );
  expect(bugs).toEqual([]);
});
test("desktop menu and navigation history", async ({ page }) => {
  await page.goto("/about");
  const skin = btn(page, "Skin menu");
  await skin.focus();
  await page.keyboard.press("Enter");
  await expect(skin).toHaveAttribute("aria-expanded", "true");
  await wait(page);
  await shot(page, "mega");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(skin).toBeFocused();
  await skin.click();
  await page.locator('.bar .mega a[href="' + route + '"]').click();
  await expect(page).toHaveURL(route);
  await expect(page.locator("h1")).toContainText("Microblading");
  await page.goBack();
  await expect(page).toHaveURL("/about");
  await page.goForward();
  await expect(page).toHaveURL(route);
  await page.locator(".destination .pill").click();
  await expect(page.locator("#field2")).toHaveValue("Skin");
  await expect(page.locator("#consult")).toBeInViewport();
  await wait(page);
  await shot(page, "consultation");
});
test("consultation sample validation and reset, review and payment previews", async ({
  page,
}) => {
  await page.goto("/#consult");
  const submit = btn(page, "Preview consultation");
  await submit.click();
  await expect(page.locator("#field0")).toBeFocused();
  await page.locator("#field0").selectOption({ index: 1 });
  await page.locator("#field1").selectOption({ index: 2 });
  await submit.click();
  await expect(page.locator("#field1")).toBeFocused();
  await btn(page, "Use sample details").click();
  await page.locator("#field2").selectOption("Hair");
  await page.locator("#field3").selectOption({ index: 1 });
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(page.locator(".form [role=status]")).toContainText(
    "No appointment",
  );
  await btn(page, "Reset").click();
  await expect(page.locator("#field2")).toHaveValue("");
  await page.goto("/reviews");
  await page.locator("select").first().selectOption("Laser");
  await btn(page, "Preview review").click();
  await expect(page.locator(".form [role=status]")).toContainText("Laser");
  await shot(page, "reviews");
  await page.goto("/payment");
  await expect(page.locator("input,textarea")).toHaveCount(0);
  await btn(page, "Preview payment").click();
  await expect(page.locator(".form [role=status]")).toContainText(
    "No transaction",
  );
  await shot(page, "payment");
});
test("scroll scene, reversal, pointer, rotation and service discovery", async ({
  page,
}) => {
  await page.goto("/");
  const canvas = page.locator("canvas[data-pose]");
  await page.locator(".stage").scrollIntoViewIfNeeded();
  await canvas.waitFor({ timeout: 35000 });
  await page.mouse.move(5, 150);
  const read = async () =>
    (await canvas.getAttribute("data-pose")).split(",").map(Number);
  const poses = [];
  const [start, end] = await page
    .locator(".stage")
    .evaluate((el) => [
      scrollY + el.getBoundingClientRect().top - innerHeight * 0.85,
      scrollY + el.getBoundingClientRect().bottom - innerHeight * 0.15,
    ]);
  for (const value of [0, 25, 50, 75, 100, 0]) {
    await page.evaluate(
      (y) => scrollTo(0, y),
      start + ((end - start) * value) / 100,
    );
    await page.waitForTimeout(900);
    poses.push(await read());
    await shot(page, "hero-" + value);
  }
  writeFileSync(folder + "poses.json", JSON.stringify(poses));
  for (let i = 0; i < 5; i++)
    expect(new Set(poses.map((p) => p[i])).size).toBeGreaterThan(3);
  expect(poses.at(-1)).toEqual(poses[0]);
  await page
    .locator(".stage")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await wait(page);
  const neutral = await read();
  await page.locator(".viewer").hover({ position: { x: 100, y: 100 } });
  await wait(page);
  const centerPose = await read();
  await wait(page);
  expect((await read())[2]).not.toBe(neutral[2]);
  await btn(page, "Rotate right").focus();
  await page.keyboard.press("Enter");
  await wait(page);
  expect((await read())[2]).toBeGreaterThan(centerPose[2] + 0.2);
  await btn(page, "Rotate left").click();
  await btn(page, "Reset rotation").click();
  await page.waitForTimeout(1100);
  expect((await read())[2]).toBeCloseTo(neutral[2], 1);
  await shot(page, "desktop-full", true);
  await page
    .locator(".feature")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await wait(page);
  await shot(page, "program");
  await page
    .locator(".service")
    .nth(3)
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await wait(page);
  await expect(page.locator(".preview span")).toHaveText("Laser");
  await btn(page, "Preview Skin").focus();
  await wait(page);
  await expect(page.locator(".preview span")).toHaveText("Skin");
  await shot(page, "services");
  await page.locator("summary").last().click();
  await expect(page.locator("details").last().locator("p")).toBeVisible();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => scrollTo(0, 0));
  await wait(page);
  await expect(page.locator(".actions").first()).toBeInViewport({ ratio: 1 });
  await shot(page, "landscape");
});
test("no WebGL, reduced motion and accessible text", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".stage").scrollIntoViewIfNeeded();
  await wait(page);
  await expect(page.locator(".viewer canvas")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : original.apply(this, [type, ...args]);
    };
  });
  await page.goto("/");
  await page.locator(".stage").scrollIntoViewIfNeeded();
  await wait(page);
  await expect(page.locator(".viewer canvas")).toHaveCount(0);
  await expect(page.locator(".viewer")).toHaveCSS("background-image", /study0/);
  await shot(page, "fallback");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await wait(page);
  await expect(page.locator(".viewer canvas")).toHaveCount(0);
  await expect(page.locator(".stage")).not.toHaveCSS("position", "sticky");
});
test("axe checks and template captures", async ({ page }) => {
  const counts = {};
  for (const [name, path] of Object.entries({
    category: "/services/skin",
    treatment: route,
    ...Object.fromEntries(
      routes
        .filter(
          (p) =>
            !p.parent && p.path.startsWith("/services/") && p.label !== "Skin",
        )
        .map((p) => [p.label, p.path]),
    ),
    hairTopic: "/services/hair/dandruff",
    about: "/about",
    review: "/reviews",
    payment: "/payment",
    contact: "/contact",
    privacy: "/privacy",
    home: "/",
  })) {
    await page.goto(path);
    await wait(page);
    if (name !== "home") await shot(page, name + "-page", true);
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    counts[name] = await page.evaluate(async () => {
      const { violations } = await window.axe.run({
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        },
      });
      return violations.map((v) => [
        v.id,
        v.nodes.slice(0, 4).map((n) => n.target),
      ]);
    });
  }
  writeFileSync(folder + "axe.json", JSON.stringify(counts, null, 2));
  expect(Object.values(counts).flat()).toEqual([]);
});
test.describe("touch", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  test("mobile drag, drawer, submenu and preview", async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("canvas[data-pose]");

    await wait(page);
    await shot(page, "mobile");
    await shot(page, "mobile-full", true);
    await page
      .locator(".stage")
      .evaluate((e) => e.scrollIntoView({ block: "center" }));
    await wait(page);
    await canvas.waitFor({ timeout: 35000 });
    const pose = await canvas.getAttribute("data-pose");
    const session = await page.context().newCDPSession(page);
    for (const [type, x] of [
      ["touchStart", 125],
      ["touchMove", 226],
      ["touchEnd", 0],
    ])
      await session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: x ? [{ x, y: 410 }] : [],
      });
    await wait(page);
    expect(await canvas.getAttribute("data-pose")).not.toBe(pose);
    await btn(page, "Reset rotation").tap();
    await btn(page, "Preview Hair").tap();
    await expect(page.locator(".preview span")).toHaveText("Hair");
    await btn(page, "Open navigation").tap();
    await btn(page, "Ayurveda menu").tap();
    await wait(page);
    await shot(page, "drawer");
    await page.locator('dialog a[href$="panchakarma"]').tap();
    await expect(page.locator("h1")).toHaveText("Panchakarma");
    await expect(page.locator("dialog")).not.toBeVisible();
    await wait(page);
    await shot(page, "mobile-topic", true);
  });
});
test("family links, preselection and topic coverage", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const p of routes.filter(
    (p) => p.path.startsWith("/services/") && !p.parent,
  )) {
    await page.goto(p.path);
    for (const k of routes.filter((k) => k.parent === p.id))
      await expect(
        page.locator('#related a[href="' + k.path + '"]'),
      ).toBeVisible();
    await page.locator(".destination .pill").click();
    await expect(page.locator("#field2")).toHaveValue(p.label);
  }
});
