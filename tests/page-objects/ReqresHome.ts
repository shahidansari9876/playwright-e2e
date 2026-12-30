import { expect, Page } from "@playwright/test";
import BasePage from "./BasePage";

export default class ReqresHome {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get userNameField() {
    return this.page.locator('[data-test="username"]');
  }

  get passwordField() {
    return this.page.locator('[data-test="password"]');
  }

  get loginButton() {
    return this.page.locator('[data-test="login-button"]');
  }

  get headerText() {
    return this.page.getByText("Swag Labs");
  }

  // launch url function
  async launchUrl(url: string) {
    await this.page.goto(url);
  }

  // login functionality
  async loginFunction(userName: string, password: string) {
    await this.userNameField.click();
    await this.userNameField.fill(userName);

    await this.passwordField.click();
    await this.passwordField.fill(password);

    await this.loginButton.click();

    await expect(this.headerText).toBeVisible();
  }
}

/*

await page.goto("https://www.saucedemo.com/");
await page.locator('[data-test="username"]').click();
await page.locator('[data-test="password"]').click();
await page.locator('[data-test="password"]').fill("secret_sauce");
await page.locator('[data-test="login-button"]').click();
await expect(page.getByText("Swag Labs")).toBeVisible();
*/
