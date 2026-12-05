# Playwright Environment Guide

This project supports two application environments:

| Environment | Application URL | Environment file |
|---|---|---|
| Testing | `https://testing.ledsak.ai` | `.env.testing` |
| UAT | `https://ledsak.ai` | `.env.uat` |

The selected environment is controlled by the `TEST_ENV` variable. The Playwright configuration loads `.env.<TEST_ENV>` and uses its `APP_URL` value. Tests should use `process.env.APP_URL` instead of hard-coded application URLs.

## How environment loading works

The environment value travels through the project in this order:

```text
TEST_ENV=testing
        ↓
playwright.config.ts
        ↓
loads .env.testing
        ↓
process.env.APP_URL
process.env.USERNAME_LED
process.env.OTP_EMAIL
process.env.MAILSLURP_API_KEY
        ↓
Playwright tests and helpers
```

In [`playwright.config.ts`](../../playwright.config.ts), the project reads:

```ts
const testEnvironment = process.env.TEST_ENV ?? "testing";
const environmentFile = path.resolve(__dirname, `.env.${testEnvironment}`);

dotenv.config({ path: environmentFile });
dotenv.config({ path: path.resolve(__dirname, ".env") });
```

For example, when `TEST_ENV=uat` is supplied, Playwright loads `.env.uat`. That file sets:

```env
APP_URL=https://ledsak.ai
```

The tests then open the selected server with:

```ts
await page.goto(process.env.APP_URL!);
```

The same pattern is used for the login email:

```ts
await emailInput.fill(process.env.USERNAME_LED!);
```

The OTP helper reads the MailSlurp values from `process.env`, waits for the email, extracts the six-digit code, and returns it to the test:

```ts
await otpInput.fill(await fetchOtp());
```

Nothing is copied manually into the test. The values are loaded at Playwright startup and are available through `process.env`.

## Why use `TEST_ENV=testing` before `npx`?

This is a shell environment-variable assignment for one command:

```bash
TEST_ENV=testing npx playwright test
```

It means:

1. Set `TEST_ENV` to `testing`.
2. Start `npx playwright test` with that variable available.
3. Playwright loads `.env.testing`.
4. The tests use `https://testing.ledsak.ai`.

For UAT, the same command uses a different value:

```bash
TEST_ENV=uat npx playwright test
```

This loads `.env.uat` and uses `https://ledsak.ai`.

The value must be `testing` or `uat` because those names match the environment files:

```text
TEST_ENV=testing  → .env.testing → https://testing.ledsak.ai
TEST_ENV=uat      → .env.uat     → https://ledsak.ai
```

`test` is not the configured name in this project. Therefore, use `TEST_ENV=testing`, not `TEST_ENV=test`.

`npx` runs the Playwright binary installed in this project's `node_modules`. It is used here so the command runs the project-installed Playwright version instead of depending on a global installation.

The npm scripts are shortcuts for the same commands:

```json
"test:testing": "TEST_ENV=testing RUNNER=LOCAL npx playwright test",
"test:uat": "TEST_ENV=uat RUNNER=LOCAL npx playwright test"
```

Therefore these commands are equivalent:

```bash
TEST_ENV=testing npx playwright test
npm run test:testing
```

## Environment fallback and precedence

The selected file is loaded first, followed by `.env` as a fallback. Existing values are not overwritten by the fallback file. This means:

```text
.env.testing or .env.uat → primary environment values
.env                    → fallback values only
```

If `TEST_ENV` is omitted, the configuration defaults to `testing`:

```bash
npx playwright test
```

That is equivalent to running with `TEST_ENV=testing`.

## Environment configuration

Create the local environment files from the example files if they do not exist:

```bash
cp .env.testing.example .env.testing
cp .env.uat.example .env.uat
```

Set the correct values in each file:

```env
APP_URL=https://testing.ledsak.ai
USERNAME_LED=demo@sandbox.zazamail.link
OTP_EMAIL=demo@sandbox.zazamail.link
MAILSLURP_API_KEY=your-mailslurp-api-key
MAILSLURP_INBOX_ID=your-mailslurp-inbox-id
OTP_EMAIL_TIMEOUT_MS=30000
```

For UAT, use:

```env
APP_URL=https://ledsak.ai
```

The MailSlurp API key and inbox ID are secrets. Keep them in local ignored `.env.*` files or CI secret storage. Do not commit them to source control.

## Run all tests

Run against Testing:

```bash
npm run test:testing
```

Run against UAT:

```bash
npm run test:uat
```

Run with the browser visible:

```bash
npm run test:testing:headed
npm run test:uat:headed
```

## Run the login spec

The login spec is located at [`tests/functional/login.spec.ts`](../../tests/functional/login.spec.ts). It requests an OTP, waits for the latest unread MailSlurp email, extracts the six-digit code, and fills it into the OTP field.

Testing:

```bash
TEST_ENV=testing npx playwright test tests/functional/login.spec.ts
```

UAT:

```bash
TEST_ENV=uat npx playwright test tests/functional/login.spec.ts
```

Run only the first login test:

```bash
TEST_ENV=testing npx playwright test tests/functional/login.spec.ts:23
```

Run only the All Leads login test:

```bash
TEST_ENV=testing npx playwright test tests/functional/login.spec.ts:49
```

Use `--headed` to watch the browser:

```bash
TEST_ENV=uat npx playwright test tests/functional/login.spec.ts --headed
```

## OTP flow

The shared helper is [`tests/helpers/otpHelper.ts`](../../tests/helpers/otpHelper.ts).

The test flow is:

1. Open the selected `APP_URL`.
2. Enter `USERNAME_LED` or `OTP_EMAIL`.
3. Click **Login with Email**.
4. The application sends an email to the MailSlurp inbox.
5. `fetchOtp()` waits for the unread email.
6. The helper extracts the OTP from HTML such as:

   ```html
   <p class="content">Your OTP: <strong>608016</strong></p>
   ```

7. Playwright fills the six-digit OTP and verifies login.

If `otpHelper.ts` is run before an email is sent, MailSlurp returns a timeout because the inbox contains no unread message. Always trigger the login email first when testing the helper manually.

## Troubleshooting

### UAT opens the Testing site

Check that the command includes `TEST_ENV=uat`:

```bash
TEST_ENV=uat npx playwright test tests/functional/login.spec.ts
```

Also confirm `.env.uat` contains:

```env
APP_URL=https://ledsak.ai
```

### No OTP is found

Confirm that:

- The login request was submitted successfully.
- The application sent the email to `demo@sandbox.zazamail.link`.
- `MAILSLURP_API_KEY` is valid.
- `MAILSLURP_INBOX_ID` belongs to the configured inbox.
- The inbox does not contain only already-read messages.

### Test reaches login but cannot find All Leads

The login tests dismiss the blocking product announcement dialog before checking the navigation. If the application introduces another blocking modal, close it before asserting the **All Leads** link.

### Verify the selected configuration

Use Playwright test listing to confirm the selected environment loads:

```bash
TEST_ENV=testing npx playwright test tests/functional/login.spec.ts --list
TEST_ENV=uat npx playwright test tests/functional/login.spec.ts --list
```

