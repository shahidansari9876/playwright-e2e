const MAILSLURP_BASE_URL = "https://api.mailslurp.com";

type MailSlurpEmail = {
  id?: string;
  subject?: string;
  body?: string;
  bodyExcerpt?: string;
  html?: string[] | string;
};

function extractOtpFromHtml(html: string): string | undefined {
  // MailSlurp can return the HTML tab as either `html` or `body`.
  // Match the application's markup without depending on formatting/newlines.
  return html.match(
    /<p\b[^>]*class=["'][^"']*\bcontent\b[^"']*["'][^>]*>\s*Your\s+OTP\s*:\s*<strong\b[^>]*>\s*(\d{6})\s*<\/strong>/is,
  )?.[1];
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** Waits for the latest unread email and returns its six-digit OTP. */
export async function fetchOtp(options: { since?: Date } = {}): Promise<string> {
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
  if (options.since) {
    url.searchParams.set("since", options.since.toISOString());
  }

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "x-api-key": apiKey,
    },
  });

  if (!response.ok) {
    throw new Error(
      `MailSlurp returned ${response.status}: ${await response.text()}`,
    );
  }

  const email = (await response.json()) as MailSlurpEmail;
  const html = Array.isArray(email.html)
    ? email.html.join("\n")
    : email.html ?? "";

  const htmlSources = [html, email.body ?? ""];
  const htmlOtp = htmlSources
    .map(extractOtpFromHtml)
    .find((otp): otp is string => Boolean(otp));

  // Fallback for plain-text emails, while still requiring the OTP label.
  const textContent = stripHtml(
    `${email.subject ?? ""}\n${email.body ?? ""}\n${email.bodyExcerpt ?? ""}\n${html}`,
  );
  const otp =
    htmlOtp ?? textContent.match(/Your\s+OTP\s*:\s*(\d{6})\b/i)?.[1];

  if (!otp) {
    throw new Error(
      `A six-digit OTP was not found in MailSlurp email${email.id ? ` ${email.id}` : ""}`,
    );
  }

  console.log(`Fetched OTP: ${otp}`);
  return otp;
}
