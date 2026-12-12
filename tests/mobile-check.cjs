const { chromium } = require("@playwright/test");
(async () => {
  const browser = await chromium.launch({
    executablePath:
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("aa-consent", "no"));
  for (const width of [320, 375, 390, 430, 684, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const metrics = await page.evaluate(() => {
      const rect = (s) => {
        const r = document.querySelector(s).getBoundingClientRect();
        return {
          x: r.x,
          y: r.y,
          w: r.width,
          h: r.height,
          right: r.right,
          bottom: r.bottom,
        };
      };
      const a = rect(".hand-note"),
        b = rect(".cow-flower");
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        captionOverlap:
          a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y,
        caption: a,
        flower: b,
      };
    });
    console.log(width, JSON.stringify(metrics));
    if (width === 390 || width === 684 || width === 1440) {
      await page.screenshot({
        path: `artifacts/home-${width}.png`,
        fullPage: true,
      });
      await page
        .locator(".cow-scene")
        .screenshot({ path: `artifacts/cow-${width}.png` });
      await page
        .locator("#hero")
        .screenshot({ path: `artifacts/hero-${width}.png` });
    }
  }
  console.log("Page errors", errors);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
