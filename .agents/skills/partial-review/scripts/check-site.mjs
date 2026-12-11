import { chromium } from "@playwright/test";
import { preview } from "vite";

const PORT = 4174;
const MOBILE = { width: 390, height: 844 };

// Serves the site that is already built, runs the checks, then stops everything.
export async function checkSite(runChecks) {
  const server = await preview({
    build: { outDir: "build/client" },
    preview: { port: PORT, strictPort: true },
  });
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({ baseURL: `http://localhost:${PORT}`, viewport: MOBILE });

    page.setDefaultTimeout(5000);
    page.on("pageerror", (error) => console.log("page error:", error.message));
    page.on("console", (message) => {
      if (message.type() === "error") console.log("console error:", message.text());
    });

    await runChecks(page);
  } finally {
    await browser.close();
    await server.close();
  }

  process.exit();
}
