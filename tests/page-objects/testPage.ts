import { expect, Page } from "@playwright/test";

export default class TestLogin {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get usernameField() {
    return this.page.locator('[data-test="username"]');
  }

  get passField() {
    return this.page.locator('[data-test="password"]');
  }

  get loginBtnField() {
    return this.page.locator('[data-test="login-button"]');
  }

  get headerTextField() {
    return this.page.getByText("Swag Labs");
  }

  async checkHeaderText() {
    await this.headerTextField.waitFor({ state: "visible" });
    await expect(this.headerTextField).toBeVisible();
  }

  async LoginFunction(username: string, password: string) {
    await this.usernameField.click();
    await this.usernameField.fill(username);

    await this.passField.click();
    await this.passField.fill(password);

    await this.loginBtnField.waitFor({ state: "visible" });
    await this.loginBtnField.click({ force: true });

    await this.checkHeaderText();
  }
}
