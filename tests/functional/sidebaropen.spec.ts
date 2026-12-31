import { test, expect } from "@playwright/test";
import { fetchOtp } from "../helpers/otpHelper";

test.describe(
  "sample testing",
  { annotation: { type: "bug", description: "namigtion of login page" } },
  () => {
    test(
      "test login to navigation",
      {
        annotation: {
          type: "find the page of login",
          description: "my test login page",
        },
        tag: "@smoke",
      },
      async ({ page }) => {
        const email = process.env.USERNAME_LED!;

        await page.goto(`${process.env.APP_URL}/?masterOtp=true`);
        await page.getByPlaceholder("example@gmail.com").fill(email);
        const otpRequestedAt = new Date();
        await page.getByRole("button", { name: "Login with Email" }).click();

        await page.locator('//input[@name="otp"]').fill(await fetchOtp({ since: otpRequestedAt }));

        await expect(page.locator("//h1")).toContainText("Welcome");
      },
    );

    test(
      "test login to side expand",
      { tag: "@smoke" },
      async ({ page }, testInfo) => {
        const email = process.env.USERNAME_LED!;
        await page.goto(`${process.env.APP_URL}/?masterOtp=true`);
        await page.getByPlaceholder("example@gmail.com").fill(email);

        const loginButon = await page.getByRole("button", {
          name: "Login with Email",
        });
        await loginButon.isVisible();
        await loginButon.hover();
        const otpRequestedAt = new Date();
        await loginButon.click({ force: true });

        await page.locator('//input[@name="otp"]').fill(await fetchOtp({ since: otpRequestedAt }));
        const headerText = page.locator("//h1");
        await headerText.waitFor({ state: "visible" });
        await expect(headerText).toContainText("Welcome");

        //open sider expand
        await page.getByTitle("Sidebar Toggle").click();
        const takeScreenshot = await page.screenshot({ fullPage: true });
        testInfo.attach("screenshot", {
          body: takeScreenshot,
          contentType: "image/png",
        });
      },
    );
  },
);
