import { type FullConfig } from "@playwright/test";
import path from "path";
import fs from "fs";

export default async function globalSetup(config: FullConfig) {
  console.log(`[INFO]: Starting the global setup...`);

  // Start every run with a clean result directory so reports only contain
  // results from the current execution, both locally and in CI.
  const resultsDir = path.resolve(process.cwd(), "allure-results");
  console.log(`>> resultsDir: ${resultsDir}`);

  if (fs.existsSync(resultsDir)) {
    fs.rmSync(resultsDir, { recursive: true, force: true });
    console.log(`[INFO]: Allure results deleted before test run`);
  }
  console.log(`[INFO]: Completed the global setup...`);

  // All other one-off tasks are

  process.env.LOGIN_COOKIES = undefined; // to acces anywhre in the page for refernce,
}
