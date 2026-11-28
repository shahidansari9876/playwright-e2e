import { expect, test } from "@playwright/test";
import AllLeadsPage from "../page-objects/AllLeadsPage";

const appUrl =
  process.env.APP_URL ??
  process.env.APP_url ??
  "https://testing.ledsak.ai/?masterOtp=true";
const email = process.env.USERNAME_LED ?? "shahid.ansari@ledsak.ai";
const otp = process.env.OTP ?? "753159";

test.describe("All Leads search", () => {
  test("searches for Shahid and shows matching lead results", async ({
    page,
  }) => {
    const allLeadsPage = new AllLeadsPage(page);

    await allLeadsPage.open(appUrl);
    await allLeadsPage.dismissVideoIfVisible();
    await allLeadsPage.openLoginIfVisible();
    await allLeadsPage.login(email, otp);
    await allLeadsPage.openAllLeads();
    await allLeadsPage.searchForLead("shahid");

    // Wait for the filtered table/list to update, then verify a matching result.
    await expect(page.getByText(/shahid/i).first()).toBeVisible();
    await expect(page.locator("body")).toContainText(/shahid/i);
  });
});
