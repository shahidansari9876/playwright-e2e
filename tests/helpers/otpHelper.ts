const MAILSLURP_BASE_URL = "https://api.mailslurp.com";

type MailSlurpEmail = {
  subject?: string;
  body?: string;
  bodyExcerpt?: string;
};

/** Waits for the latest unread email and returns its six-digit OTP. */
export async function fetchOtp(): Promise<string> {
  const apiKey = process.env.MAILSLURP_API_KEY;
  const inboxId = process.env.MAILSLURP_INBOX_ID;
  const timeout = Number(process.env.OTP_EMAIL_TIMEOUT_MS ?? 30_000);

  if (!apiKey || !inboxId) {
    throw new Error(
      "Missing MAILSLURP_API_KEY or MAILSLURP_INBOX_ID in the environment",
    );
  }

  const url = new URL(`${MAILSLURP_BASE_URL}/waitForLatestEmail`);
  url.searchParams.set("inboxId", inboxId);
  url.searchParams.set("timeout", String(timeout));
  url.searchParams.set("unreadOnly", "true");

  const response = await fetch(url, {
    headers: { "x-api-key": apiKey },
  });

  if (!response.ok) {
    throw new Error(
      `MailSlurp returned ${response.status}: ${await response.text()}`,
    );
  }

  const email = (await response.json()) as MailSlurpEmail;
  const content = `${email.subject ?? ""}\n${email.body ?? ""}\n${email.bodyExcerpt ?? ""}`;

  // Prefer the application's HTML format:
  // <p class="content">Your OTP: <strong>608016</strong></p>
  const htmlOtp = content.match(
    /Your\s+OTP:\s*(?:<strong[^>]*>)?\s*(\d{6})\s*(?:<\/strong>)?/i,
  )?.[1];
  const otp = htmlOtp ?? content.match(/\b\d{6}\b/)?.[0];

  if (!otp) {
    throw new Error("A six-digit OTP was not found in the latest email");
  }

  console.log(`Fetched OTP: ${otp}`);
  return otp;
}
