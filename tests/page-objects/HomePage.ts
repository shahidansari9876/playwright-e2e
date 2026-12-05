import { expect, Page } from "@playwright/test";
import BasePage from "./BasePage";
import logger from "../helpers/logger";
import { fetchOtp } from "../helpers/otpHelper";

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
    return this.page.getByRole("textbox");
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
    await this.loginButton.click();
    await this.otpEnter.fill(await fetchOtp());
    expect(this.headerText).toBeVisible();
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
    await page.getByRole("button", { name: "Login with Email" }).click();
    await page.getByRole("textbox").fill(await fetchOtp());

    await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();

    await expect(page.getByRole("link", { name: "All Leads" })).toBeVisible();
    await page.getByRole("link", { name: "All Leads" }).click();
    await expect(
      page.getByRole("combobox").filter({ hasText: "All Leads" }),
    ).toBeVisible();
  });
*/
