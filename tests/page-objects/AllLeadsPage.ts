import { expect, Page } from "@playwright/test";
import BasePage from "./BasePage";
import { fetchOtp } from "../helpers/otpHelper";

export default class AllLeadsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get welcomeHeading() {
    return this.page.getByRole("heading", { name: /Welcome/ });
  }

  get allLeadsHeading() {
    return this.page.getByText("All Leads", { exact: true }).first();
  }

  get searchField() {
    return this.page
      .getByPlaceholder(/search.*name|name.*search/i)
      .or(this.page.getByRole("textbox", { name: /search.*name|name/i }))
      .first();
  }

  async open(appUrl: string) {
    await this.page.goto(`${appUrl}`);
  }

  async dismissVideoIfVisible() {
    const closeVideo = this.page.getByRole("button", { name: "Close video" });
    if (await closeVideo.isVisible().catch(() => false)) {
      await closeVideo.click();
    }
  }

  async openLoginIfVisible() {
    const loginLink = this.page.getByRole("link", { name: "Login" });
    if (await loginLink.isVisible().catch(() => false)) {
      await loginLink.click();
    }
  }

  async login(email: string) {
    await this.page.getByPlaceholder("example@gmail.com").fill(email);
    const otpRequestedAt = new Date();
    await this.page.getByRole("button", { name: "Login with Email" }).click();
    await this.page.locator('input[name="otp"]').fill(await fetchOtp({ since: otpRequestedAt }));
    await expect(this.welcomeHeading).toBeVisible();
  }

  async openAllLeads() {
    await this.page.getByRole("link", { name: "All Leads" }).click();
    await expect(this.allLeadsHeading).toBeVisible();
  }

  async searchForLead(name: string) {
    await expect(this.searchField).toBeVisible();
    await this.searchField.fill(name);
  }
}
