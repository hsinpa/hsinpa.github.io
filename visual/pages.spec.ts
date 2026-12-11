import { readdirSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { readShotPlan, type Target } from "./shotPlan";

type Area = { x: number; y: number; width: number; height: number };

// Long images get shrunk when an LLM views them, so they are cut into slices.
// The overlap keeps a line of text that falls on a cut whole in at least one slice.
const SLICE_HEIGHT = 1400;
const SLICE_OVERLAP = 100;

const SPACE_AROUND_COMPONENT = 100;
const MAX_COPIES = 2;

const shotPlan = readShotPlan();
const sitePages = findSitePages();
const unknownPages = [...shotPlan.keys()].filter((name) => !sitePages.has(name));

if (unknownPages.length > 0) {
  throw new Error(`Unknown page in SHOTS: ${unknownPages.join(", ")}. Pages: ${[...sitePages.keys()].join(", ")}`);
}

const pageNames = shotPlan.size > 0 ? [...shotPlan.keys()] : [...sitePages.keys()];

for (const name of pageNames) {
  const path = sitePages.get(name)!;
  const targets = shotPlan.get(name) ?? [];

  test(path, async ({ page }, info) => {
    const size = info.project.name;
    const sliceFolder = `screenshots/slices/${name}-${size}`;
    const isWholePage = targets.length === 0;

    await openWithAllImages(page, path);

    if (isWholePage || size === "tablet") {
      await page.screenshot({ path: `screenshots/${name}-${size}.png`, fullPage: true });
    }

    if (isWholePage) {
      await saveSlices(page, await wholePageArea(page), `${sliceFolder}/`);
    } else if (size !== "tablet") {
      for (const target of targets) await saveComponent(page, target, sliceFolder);
    }

    await expectNoHorizontalOverflow(page);
  });
}

// "experience/htc/index.html" becomes "experience_htc" -> "/experience/htc/"
function findSitePages() {
  const files = readdirSync("build/client", { recursive: true }).map((file) => String(file).replaceAll("\\", "/"));
  const htmlFiles = files.filter((file) => file === "index.html" || file.endsWith("/index.html"));

  return new Map(
    htmlFiles.map((file) => {
      const folder = file.replace(/\/?index\.html$/, "");
      const name = folder.replaceAll("/", "_") || "home";
      const path = folder ? `/${folder}/` : "/";

      return [name, path];
    }),
  );
}

async function openWithAllImages(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });

  // Lazy images below the fold would be blank in a full-page screenshot.
  await page.evaluate(() => {
    for (const image of document.images) image.loading = "eager";
  });
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
}

async function saveComponent(page: Page, target: Target, folder: string) {
  const { component, position } = target;

  const allCopies = await page.locator(`[data-component="${component}"]`).all();
  const copyNumbers = position ? [position] : allCopies.map((_, index) => index + 1).slice(0, MAX_COPIES);

  expect(allCopies.length, `number of ${component} on this page`).toBeGreaterThanOrEqual(position ?? 1);

  for (const copyNumber of copyNumbers) {
    const area = await componentArea(page, allCopies[copyNumber - 1]);
    const isHiddenAtThisSize = !area;

    if (isHiddenAtThisSize) continue;

    await saveSlices(page, area, `${folder}/${component}-${copyNumber}-`);
  }
}

async function componentArea(page: Page, component: Locator): Promise<Area | undefined> {
  const box = await component.boundingBox();
  if (!box) return;

  const pageArea = await wholePageArea(page);

  const left = Math.max(0, box.x - SPACE_AROUND_COMPONENT);
  const top = Math.max(0, box.y - SPACE_AROUND_COMPONENT);
  const right = Math.min(pageArea.width, box.x + box.width + SPACE_AROUND_COMPONENT);
  const bottom = Math.min(pageArea.height, box.y + box.height + SPACE_AROUND_COMPONENT);

  return { x: left, y: top, width: right - left, height: bottom - top };
}

function wholePageArea(page: Page): Promise<Area> {
  return page.evaluate(() => ({
    x: 0,
    y: 0,
    width: document.documentElement.clientWidth,
    height: document.documentElement.scrollHeight,
  }));
}

async function saveSlices(page: Page, area: Area, filePrefix: string) {
  const bottom = area.y + area.height;
  const step = SLICE_HEIGHT - SLICE_OVERLAP;
  const sliceCount = Math.max(1, Math.ceil((area.height - SLICE_OVERLAP) / step));

  for (let index = 0; index < sliceCount; index++) {
    const top = area.y + index * step;
    const sliceNumber = String(index + 1).padStart(2, "0");

    await page.screenshot({
      path: `${filePrefix}${sliceNumber}.png`,
      fullPage: true,
      clip: { ...area, y: top, height: Math.min(SLICE_HEIGHT, bottom - top) },
    });
  }
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

  expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);
}
