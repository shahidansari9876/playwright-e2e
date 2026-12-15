import { test, expect } from "@playwright/test";
import testPage from "./testPage";
import urlLaunch from "./BasePage";

test.describe("Scenario check login functionality", async () => {
  test("check with valid credential", async ({ page }) => {
    const loginPage = new testPage(page);
    const url = new urlLaunch(page);

    url.navigateTo("https://google.com");
    loginPage.LoginFunction("username", "password");
  });
});
