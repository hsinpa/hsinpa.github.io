import { expect, test } from "@playwright/test";

const PAGE_WITH_VIDEO = "/experience/htc/viveport-video/";

// The two ways an image can open: a React component and an image inside Markdown.
const ZOOMABLE_IMAGES = [
  { name: "component image", path: "/experience/htc/", link: "a.cursor-zoom-in" },
  { name: "Markdown image", path: PAGE_WITH_VIDEO, link: "a[data-zoom]" },
];

for (const { name, path, link } of ZOOMABLE_IMAGES) {
  test(`lightbox opens and closes: ${name}`, async ({ page }) => {
    await page.goto(path, { waitUntil: "networkidle" });

    const imageLink = page.locator(link).first();
    const openLightbox = page.locator("dialog[open]");

    await imageLink.click();
    await expect(openLightbox.locator("img")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(openLightbox).toHaveCount(0);

    await imageLink.click();
    await openLightbox.click();
    await expect(openLightbox).toHaveCount(0);
  });
}

test("mobile menu closes after choosing a link", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "the menu button only shows on mobile");

  await page.goto("/experience/htc/", { waitUntil: "networkidle" });

  const menu = page.locator("#mobile-menu");

  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(menu).toBeVisible();

  await menu.getByRole("link", { name: "Experience" }).click();
  await expect(page).toHaveURL(/\/#experience$/);
  await expect(menu).toBeHidden();
});

test("video preview is replaced by the player", async ({ page }) => {
  // Keeps the test independent of YouTube.
  await page.route("https://www.youtube-nocookie.com/**", (route) => route.fulfill({ body: "" }));

  await page.goto(PAGE_WITH_VIDEO, { waitUntil: "networkidle" });

  const preview = page.locator("a[data-youtube]").first();
  const videoId = await preview.getAttribute("data-youtube");

  await preview.click();
  await expect(page.locator(`iframe[src*="${videoId}"]`)).toBeVisible();
});

// GitHub Pages serves every page with a trailing slash, which needs its own data file.
for (const path of ["/experience/htc/", PAGE_WITH_VIDEO]) {
  test(`browser Back returns to ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: "networkidle" });

    const title = await page.locator("h1").innerText();

    await page.getByRole("link", { name: "Paul Hsin", exact: true }).click();
    await expect(page.locator("h1")).toContainText("Paul Hsin");

    await page.goBack();
    await expect(page.locator("h1")).toHaveText(title);
  });
}

test("a link to a projects section keeps its heading below the header", async ({ page }) => {
  await page.goto("/experience/htc/", { waitUntil: "networkidle" });

  await page.getByRole("link", { name: /All my game jams and hackathons/ }).click();
  await expect(page).toHaveURL(/\/projects\/?#game-jams$/);

  const heading = await page.locator("#game-jams").boundingBox();
  expect(heading?.y).toBeGreaterThanOrEqual(56);
});
