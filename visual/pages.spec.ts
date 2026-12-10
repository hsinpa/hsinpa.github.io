import { readdirSync, rmSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Long pages get shrunk when an LLM views them, so each page is also saved in
// slices small enough to view at full size. The overlap keeps a line of text or
// a small element that falls on a cut whole in at least one slice.
const SLICE_HEIGHT = 1400;
const SLICE_OVERLAP = 100;

// Every pre-rendered page: "experience/htc/index.html" -> "/experience/htc/"
const pages = readdirSync("build/client", { recursive: true })
  .map((f) => String(f).replaceAll("\\", "/"))
  .filter((f) => f === "index.html" || f.endsWith("/index.html"))
  .map((f) => "/" + f.replace(/index\.html$/, ""));

for (const path of pages) {
  test(path, async ({ page }, info) => {
    await page.goto(path, { waitUntil: "networkidle" });

    // Lazy images below the fold would be blank in a full-page screenshot.
    await page.evaluate(() => {
      for (const img of document.images) img.loading = "eager";
    });
    await page.waitForFunction(() => [...document.images].every((img) => img.complete));

    const name = path.replace(/^\/|\/$/g, "").replaceAll("/", "_") || "home";
    const shot = `${name}-${info.project.name}`;
    await page.screenshot({ path: `screenshots/${shot}.png`, fullPage: true });

    // Clear old slices first: a page that got shorter would leave stale ones behind.
    const sliceDir = `screenshots/slices/${shot}`;
    rmSync(sliceDir, { recursive: true, force: true });
    const { width, height } = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      height: document.documentElement.scrollHeight,
    }));
    for (let y = 0, n = 1; ; y += SLICE_HEIGHT - SLICE_OVERLAP, n++) {
      await page.screenshot({
        path: `${sliceDir}/${String(n).padStart(2, "0")}.png`,
        fullPage: true,
        clip: { x: 0, y, width, height: Math.min(SLICE_HEIGHT, height - y) },
      });
      if (y + SLICE_HEIGHT >= height) break;
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);
  });
}
