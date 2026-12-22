// Run with an isolated Playwright context against scripts/preview-export.mjs.
// Keep desktop and mobile in this order so checkout includes the prior cart action.
export const measure = async (page, port, mobile, path) => {
  const p = await page.context().newPage();
  try {
    const c = await p.context().newCDPSession(p);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 100));
    });
    await c.send("Network.enable");
    await c.send("Network.setCacheDisabled", { cacheDisabled: true });
    await c.send("Performance.enable");
    await c.send("Emulation.setDeviceMetricsOverride", {
      width: mobile ? 390 : 1440,
      height: mobile ? 844 : 900,
      deviceScaleFactor: mobile ? 2 : 1,
      mobile,
    });
    await c.send("Emulation.setTouchEmulationEnabled", { enabled: mobile });
    if (mobile) {
      await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await c.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 80,
        downloadThroughput: 500000,
        uploadThroughput: 180000,
      });
    }
    await p.addInitScript(() => {
      const data = (window.vitals = {
        lcp: 0,
        cls: 0,
        blocking: 0,
        longest: 0,
        ready: 0,
        events: [],
        frames: [],
      });
      for (const type of [
        "largest-contentful-paint",
        "layout-shift",
        "longtask",
        "event",
      ]) {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (type === "largest-contentful-paint") data.lcp = e.startTime;
            if (type === "layout-shift" && !e.hadRecentInput)
              data.cls += e.value;
            if (type === "longtask") {
              data.blocking += e.duration - 50;
              data.longest = Math.max(data.longest, e.duration);
            }
            if (type === "event" && e.interactionId)
              data.events.push(e.duration);
          }
        }).observe({ type, buffered: true, durationThreshold: 16 });
      }
      const obs = new MutationObserver(() => {
        if (
          document.querySelector(
            '.rotation .still[style*="opacity: 0"],.viewer.live',
          )
        ) {
          data.ready = performance.now();
          obs.disconnect();
        }
      });
      obs.observe(document, {
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "class"],
      });
    });
    await p.goto("http://127.0.0.1:" + port + path, {
      waitUntil: "domcontentloaded",
      timeout: 20000,
    });
    await p.waitForTimeout(mobile ? 5200 : 3000);
    const row = await p.evaluate(() => {
      const { lcp, cls, blocking, longest, ready } = window.vitals;
      const res = [
        ...performance.getEntriesByType("navigation"),
        ...performance.getEntriesByType("resource"),
      ];
      const js = res.filter((r) => r.name.split("?")[0].endsWith(".js"));
      const sum = (list, field) => list.reduce((acc, r) => acc + r[field], 0);
      return {
        fcp: performance.getEntriesByName("first-contentful-paint")[0]
          ?.startTime,
        lcp,
        cls: +cls.toFixed(5),
        blocking,
        longest,
        ready: Math.round(ready),
        requests: res.length,
        bytes: sum(res, "transferSize"),
        js: sum(js, "transferSize"),
        jsRaw: sum(js, "decodedBodySize"),
        rsc: res.filter((r) => r.name.includes(".txt")).length,
        chunks: js.map((r) => [r.name.split("/").pop(), r.transferSize]),
      };
    });
    const perf = (await c.send("Performance.getMetrics")).metrics;
    row.heap = Math.round(
      perf.find((m) => m.name === "JSHeapUsedSize").value / 1024,
    );
    if (path === "/shop/dewdrop-serum" || path === "/shop") {
      await p.evaluate(() => {
        let last = performance.now(),
          start = last;
        function tick(now) {
          if (now > last) window.vitals.frames.push(now - last);
          last = now;
          if (now - start < 1100) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
      if (path === "/shop")
        await p.evaluate(() => scrollBy({ top: 430, behavior: "smooth" }));
      else
        await p
          .getByRole("button", { name: "Rotate right" })
          .click({ timeout: 4000 });
      await p.waitForTimeout(1400);
      row.frames = await p.evaluate(() => {
        const f = window.vitals.frames.sort((a, b) => a - b);
        return [
          Math.round((f.length * 1000) / f.reduce((a, b) => a + b, 0)),
          Math.round(f[Math.floor(f.length * 0.95)]),
        ];
      });
    }
    if (path === "/shop/dewdrop-serum") {
      await p.locator(".buy .pill").scrollIntoViewIfNeeded();
      await p.waitForTimeout(350);
      await p.evaluate(() => {
        window.vitals.events = [];
        document.addEventListener(
          "click",
          () => {
            const start = performance.now();
            requestAnimationFrame(() =>
              requestAnimationFrame(
                () => (window.cartMs = performance.now() - start),
              ),
            );
          },
          { once: true, capture: true },
        );
      });
      await p.locator(".buy .pill").click();
      await p.waitForTimeout(700);
      row.cart = await p.evaluate(() => [
        Math.round(window.cartMs),
        Math.max(0, ...window.vitals.events),
        document.querySelector(".subtotal")?.innerText,
      ]);
    }
    return { mobile, path, ...row, errors };
  } finally {
    await p.close();
  }
};

// Use a fresh browser context so measuring a cart cannot modify a reviewer's cart.
// Start the matching static server first. Pass the port as the only argument.
if (import.meta.main) {
  const { chromium } = await import("@playwright/test");
  const { existsSync } = await import("node:fs");
  const shell =
    process.env.LOCALAPPDATA +
    "/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-win64/chrome-headless-shell.exe";
  const browser = await chromium.launch({
    executablePath: existsSync(shell) ? shell : undefined,
  });
  try {
    const results = [];
    for (const mobile of [false, true]) {
      const page = await browser.newPage();
      for (const path of [
        "/",
        "/services/skin",
        "/shop",
        "/shop/dewdrop-serum",
        "/shop/checkout",
      ]) {
        const row = await measure(
          page,
          Number(process.argv[2] || 3092),
          mobile,
          path,
        );
        if (row.errors.length || !row.fcp || !row.lcp) process.exitCode = 1;
        results.push(row);
      }
      await page.context().close();
    }
    console.log(JSON.stringify(results, null, 2));
  } finally {
    await browser.close();
  }
}
