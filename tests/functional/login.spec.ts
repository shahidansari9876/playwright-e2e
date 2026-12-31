import { test, expect, type Page, type BrowserContext } from "@playwright/test";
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
  expect(enteredValues.join(""), "OTP entered in the page").toBe(otp);
}

test.describe("LEDSAK login and All Leads", () => {
  // The tests share one authenticated page and must run in order.
  test.describe.configure({ mode: "serial" });

  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    const appUrl = process.env.APP_URL;
    const username = process.env.USERNAME_LED;
    if (!appUrl || !username) {
      throw new Error("APP_URL and USERNAME_LED are required");
    }

    context = await browser.newContext();
    page = await context.newPage();
    await page.goto(appUrl);
    await dismissBlockingDialogs(page);

    const loginButton = page.getByRole("link", { name: "Login" });
    if (await loginButton.isVisible()) {
      await loginButton.click();
    }

    await page.getByRole("textbox", { name: "example@gmail.com" }).fill(username);
    const otpRequestedAt = new Date();
    await page.getByRole("button", { name: "Login with Email" }).click();
    await enterOtp(page, otpRequestedAt);
    await expect(page.getByRole("heading", { name: /Welcome/ })).toBeVisible();
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test("displays the Today view after login", async () => {
    logger.info("Checking the Today view");
    await expect(page.getByRole("heading", { name: /Welcome/ })).toBeVisible();
    await page.getByRole("button", { name: "Today" }).click();
  });

  test("opens All Leads and displays the lead table", async () => {
    const allLeads = page.getByRole("link", { name: "All Leads" });
    await expect(allLeads).toBeVisible();
    await allLeads.click();
    await expect(
      page.getByRole("combobox").filter({ hasText: "All Leads" }),
    ).toBeVisible();
  });
});
