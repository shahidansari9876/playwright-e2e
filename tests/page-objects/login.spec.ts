import { expect, test } from "@playwright/test";
import Homepage from "./HomePage";

test("Test login spec", async ({ page }) => {
  const username = process.env.USERNAME_LED;
  if (!username) {
    throw new Error("Missing required environment variable: USERNAME_LED");
  }

  const homepage = new Homepage(page);
  const appUrl = process.env.APP_URL;
  if (!appUrl) {
    throw new Error("Missing required environment variable: APP_URL");
  }
  await page.goto(appUrl);

  await homepage.loginCheck(username);
});
