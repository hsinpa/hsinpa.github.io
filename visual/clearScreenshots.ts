import { rmSync } from "node:fs";

export default function clearScreenshots() {
  rmSync("screenshots", { recursive: true, force: true, maxRetries: 3 });
}
