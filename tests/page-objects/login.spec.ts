import { test, expect } from "@playwright/test";
import Homepage from "./HomePage";

test("Test login spec", async ({ page }, testInfo) => {
  const envConfig = testInfo.project.use as any;
  const username = process.env.USERNAME_LED;
  if (!username) {
    throw new Error("Missing required environment variable: USERNAME_LED");
  }

  const otp = process.env.OTP;
  console.log(otp);

  const homepage = new Homepage(page);
  await page.goto("https://testing.ledsak.ai");

  await homepage.loginCheck(username);
});
