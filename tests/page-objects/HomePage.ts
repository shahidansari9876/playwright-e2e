import { expect, Page } from "@playwright/test";
import BasePage from "./BasePage";
import logger from "../helpers/logger";
import { fetchOtp } from "../helpers/otpHelper";
import AllLeadsPage from "./AllLeadsPage";

export default class Homepage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get loginLink() {
    return this.page.getByRole("link", { name: "Login" });
  }

  get userName() {
    return this.page.getByRole("textbox", { name: "example@gmail.com" });
  }

  get loginButton() {
    return this.page.getByRole("button", { name: "Login with Email" });
  }

  get otpEnter() {
    return this.page.locator('input[name="otp"]:visible');
  }

  get headerText() {
    return this.page.getByRole("heading", { name: "Welcome" });
  }

  get allLead() {
    return this.page.getByRole("link", { name: "All Leads" });
  }

  async loginCheck(username: string) {
    // await this.loginLink.click();
    logger.info("Process to get the action: ");
    await this.userName.click();
    await this.userName.fill(username);
    // Prevent MailSlurp from returning an older unread OTP from a previous run.
    const otpRequestedAt = new Date();
    await this.loginButton.click();
    logger.info(`Getting otp  `);
    const otp = await fetchOtp({ since: otpRequestedAt });
    const namedOtpInputs = this.otpEnter;
    const namedInputCount = await namedOtpInputs.count();
    const otpInputs = namedInputCount
      ? namedOtpInputs
      : this.page.getByRole("textbox").filter({ visible: true });
    const inputCount = await otpInputs.count();

    if (inputCount === 1) {
      await otpInputs.first().click();
      await otpInputs.first().pressSequentially(otp);
    } else if (inputCount === otp.length) {
      for (let index = 0; index < otp.length; index += 1) {
        await otpInputs.nth(index).click();
        await otpInputs.nth(index).pressSequentially(otp[index]);
      }
    } else {
      throw new Error(
        `Unexpected OTP input layout: found ${inputCount} visible textboxes for a ${otp.length}-digit OTP`,
      );
    }

    const enteredOtp = await otpInputs.evaluateAll((inputs) =>
      inputs.map((input) => (input as HTMLInputElement).value).join(""),
    );
    expect(enteredOtp, "OTP entered in the page").toBe(otp);
    await expect(this.headerText).toBeVisible();
    await this.allLead.click();
  }
}

/*  

test("test matching with all lead to lead table", async ({ page }) => {
    await page.goto("about:blank");
    await page.goto(process.env.APP_URL!);
    const closeWindow = page.getByRole("button", { name: "Close video" });

    if (await closeWindow.isVisible()) {
      await closeWindow.click();
    }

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
    await page.getByRole("textbox").fill(await fetchOtp({ since: otpRequestedAt }));

    await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();

    await expect(page.getByRole("link", { name: "All Leads" })).toBeVisible();
    await page.getByRole("link", { name: "All Leads" }).click();
    await expect(
      page.getByRole("combobox").filter({ hasText: "All Leads" }),
    ).toBeVisible();
  });
*/
