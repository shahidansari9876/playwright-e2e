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

async function enterOtp(page: Page, requestedAt: Date): Promise<void> {
  // Ignore older unread messages left in the shared inbox.
  const otp = await fetchOtp({ since: requestedAt });
  const otpInputs = page.getByRole("textbox").filter({ visible: true });
  const inputCount = await otpInputs.count();

  logger.info(`OTP received: ${otp}`);
  logger.info(`Visible OTP textbox count: ${inputCount}`);

  if (inputCount === 1) {
    await otpInputs.first().fill(otp);
  } else if (inputCount === otp.length) {
    for (let index = 0; index < otp.length; index += 1) {
      await otpInputs.nth(index).fill(otp[index]);
    }
  } else {
    throw new Error(
      `Unexpected OTP input layout: found ${inputCount} visible textboxes for a ${otp.length}-digit OTP`,
    );
  }

  const enteredValues = await otpInputs.evaluateAll((inputs) =>
    inputs.map((input) => (input as HTMLInputElement).value),
  );
  logger.info(`OTP value(s) entered in OTP box(es): ${enteredValues.join(" | ")}`);
  expect(enteredValues.join(""), "OTP entered in the page").toBe(otp);
}

test.describe("ledsak login and verify all lead link", () => {
  // Both tests use the same email inbox and OTP; parallel execution can reuse
  // an OTP that the application has already invalidated.
  test.describe.configure({ mode: "serial" });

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
    const otpRequestedAt = new Date();
    await page.getByRole("button", { name: "Login with Email" }).click();
    await enterOtp(page, otpRequestedAt);

    await expect(page.getByRole("heading", { name: /Welcome/ })).toBeVisible();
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
    const otpRequestedAt = new Date();
    await page.getByRole("button", { name: "Login with Email" }).click();
    await enterOtp(page, otpRequestedAt);

    await expect(page.getByRole("heading", { name: /Welcome/ })).toBeVisible();

    await expect(page.getByRole("link", { name: "All Leads" })).toBeVisible();
    await page.getByRole("link", { name: "All Leads" }).click();
    await expect(
      page.getByRole("combobox").filter({ hasText: "All Leads" }),
    ).toBeVisible();
  });
});
