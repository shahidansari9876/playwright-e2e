import { expect, Page } from "@playwright/test";

export default class TestLogin {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get usernameField() {
    return this.page.locator("");
  }

  get passField() {
    return this.page.locator("");
  }

  get loginBtnField() {
    return this.page.locator("");
  }

  get headerTextField() {
    return this.page.locator("");
  }

  async checkHeaderText() {
    await this.headerTextField.waitFor({ state: "visible" });
    expect(this.headerTextField).toContainText("welcome");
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
