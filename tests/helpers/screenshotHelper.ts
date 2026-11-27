import fs from "fs/promises";
import path from "path";
import type { Locator, Page } from "@playwright/test";

const defaultScreenshotDir = path.resolve(process.cwd(), "screenshot");

async function ensureScreenshotDir(filePath: string): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
}

function makeScreenshotPath(name: string): string {
  const filename = name.toLowerCase().endsWith(".png") ? name : `${name}.png`;
  return path.isAbsolute(filename)
    ? filename
    : path.join(defaultScreenshotDir, filename);
}

/** Save a full-page screenshot as a PNG under the project's screenshot folder. */
export async function screenshotPage(
  page: Page,
  name: string,
): Promise<string> {
  const filePath = makeScreenshotPath(name);
  await ensureScreenshotDir(filePath);
  await page.screenshot({ path: filePath, fullPage: true });
  return filePath;
}

/** Save a screenshot of a specific element as a PNG under the screenshot folder. */
export async function screenshotElement(
  element: Locator,
  name: string,
): Promise<string> {
  const filePath = makeScreenshotPath(name);
  await ensureScreenshotDir(filePath);
  await element.screenshot({ path: filePath });
  return filePath;
}

export default { screenshotPage, screenshotElement };
