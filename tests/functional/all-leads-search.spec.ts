import { expect, test } from "@playwright/test";
import AllLeadsPage from "../page-objects/AllLeadsPage";

const appUrl = process.env.APP_URL;
const email = process.env.USERNAME_LED;
const otp = process.env.OTP;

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
