import { test, expect, type Page } from "@playwright/test";
import { fetchOtp } from "../helpers/otpHelper";
import logger from "../helpers/logger";

async function dismissBlockingDialogs(page: Page) {
  const announcement = page.getByRole("dialog", {
    name: /New in LEDSAK: Shareable Lead Forms/i,
  });

  if (await announcement.isVisible()) {
    await announcement
      .getByRole("button", { name: /Got it|Close/i })
      .first()
      .click();
  }

  const videoDialog = page.getByRole("button", { name: "Close video" });
  if (await videoDialog.isVisible()) {
    await videoDialog.click();
  }
}

test.describe("ledsak login and verify all lead link", () => {
  test("test", async ({ page }) => {
    logger.info(`Ready to test Login page `);
    await page.goto(process.env.APP_URL!);

    const loginCookies = await page.context().cookies();
    process.env.LOGIN_COOKIES = JSON.stringify(loginCookies);

    console.log(`>> login cookies >> ${process.env.LOGIN_COOKIES}`);

    await dismissBlockingDialogs(page);

    const loginButton = page.getByRole("link", { name: "Login" });

    if (await loginButton.isVisible()) {
      await loginButton.click();
    }
    await page.getByRole("textbox", { name: "example@gmail.com" }).click();
    await page
      .getByRole("textbox", { name: "example@gmail.com" })
      .fill(process.env.USERNAME_LED);
    await page.getByRole("button", { name: "Login with Email" }).click();
    await page.getByRole("textbox").fill(await fetchOtp());
    logger.info(`Fetched Otp Entered`);

    await expect(page.getByRole("heading", { name: "Welcome " })).toBeVisible();
    await page.getByRole("button", { name: "Today" }).click();
  });

  test("test matching with all lead to lead table", async ({ page }) => {
    await page.goto("about:blank");
    await page.goto(process.env.APP_URL!);
    await dismissBlockingDialogs(page);

    const loginButton = page.getByRole("link", { name: "Login" });

    if (await loginButton.isVisible()) {
      await loginButton.click();
    }
    await page.getByRole("textbox", { name: "example@gmail.com" }).click();
    await page
      .getByRole("textbox", { name: "example@gmail.com" })
      .fill(process.env.USERNAME_LED!);
    await page.getByRole("button", { name: "Login with Email" }).click();
    await page.getByRole("textbox").fill(await fetchOtp());

    await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();

    await expect(page.getByRole("link", { name: "All Leads" })).toBeVisible();
    await page.getByRole("link", { name: "All Leads" }).click();
    await expect(
      page.getByRole("combobox").filter({ hasText: "All Leads" }),
    ).toBeVisible();
  });
});
