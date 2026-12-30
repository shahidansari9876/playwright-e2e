import { test, expect } from "@playwright/test";
import testPage from "./testPage";
import urlLaunch from "./BasePage";

test.describe("Scenario check login functionality", async () => {
  test("check with valid credential", async ({ page }) => {
    const loginPage = new testPage(page);
    const url = new urlLaunch(page);

    await url.navigateTo("https://www.saucedemo.com/");

    page.once("dialog", async (dailog) => {
      console.log(dailog.message());
      await dailog.accept();
    });
    await loginPage.LoginFunction("standard_user", "secret_sauce");
  });
});
