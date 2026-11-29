# Playwright E2E Tests

End-to-end test suite built with [Playwright](https://playwright.dev/). Tests are located in the `e2e/` directory and run against Chromium, Firefox, and WebKit, as configured in `playwright.config.ts`.

## Prerequisites

- Node.js 18 or later
- npm

## Project setup

1. Clone the repository and open the project directory.

   ```bash
   git clone <repository-url>
   cd PLAYWRGHT-E2E-TESTS
   ```

2. Install the project dependencies.

   ```bash
   npm ci
   ```

   Use `npm install` if you are adding or updating dependencies.

3. Install the Playwright browser binaries.

   ```bash
   npx playwright install
   ```

   On Linux, install any required system dependencies with:

   ```bash
   npx playwright install-deps
   ```

4. Create a local environment file with the values required by the login test.

   ```bash
   cp .env.example .env
   ```

   `.env` is ignored by Git. Keep real credentials out of the repository.

   Required variables:

   - `APP_URL`: application URL under test.
   - `USERNAME_LED`: login email/user used by the login test.
   - `OTP`: reserved for tests that need an OTP; do not print it in test logs.

   `playwright.config.ts` loads `.env` automatically, and CI supplies the same
   values through GitHub Actions secrets.

## Run tests

Run the full suite in all configured browsers:

```bash
npx playwright test
```

Useful alternatives:

```bash
npx playwright test --project=chromium  # Run only Chromium tests
npx playwright test --headed            # Run with a visible browser
npx playwright test --debug             # Run tests in Playwright Inspector
```

## View the HTML report

After a test run, open the generated report with:

```bash
npx playwright show-report
```

## Generate and view the Allure report

Allure result files are written to `allure-results` by the configured
`allure-playwright` reporter.

```bash
npm test                         # run tests locally
npm run allure:generate         # build allure-report/
npm run allure:open              # open the generated report
```

For a single command, use `npm run test:report`. For a temporary local server,
use `npm run allure:serve`.

## CI and environment configuration

The workflow in `.github/workflows/playwright.yml` runs on pushes to `main` or
`master`, pull requests, and manual dispatches. Before running it, add these
repository secrets in GitHub under **Settings → Secrets and variables →
Actions**:

- `APP_URL`
- `USERNAME_LED`
- `OTP` (only if a test needs it)

The workflow uploads `playwright-report`, `allure-report`, and the raw
`allure-results` as downloadable artifacts, even when tests fail.

### Jenkins setup

Create a Pipeline job that uses the `Jenkinsfile` in the repository. Add these
Jenkins **Secret text** credentials using the exact IDs below:

- `APP_URL`: value of `APP_URL`
- `USERNAME_LED`: value of `USERNAME_LED`
- `OTP`: value of `OTP`

The Jenkins agent must have Node.js/npm installed. The pipeline installs the
Chromium browser, runs `npm run test:ci`, generates the Allure report, and
archives the Playwright, Allure, and raw result files. If the agent has root or
passwordless `sudo`, it also installs the required Linux dependencies.

Install the Jenkins **Allure Report** plugin to also show the report in the
build page. The pipeline publishes results from `allure-results` and keeps the
generated HTML report available as an archived artifact.

### Run Jenkins automatically on pushes to `main`

Use a Jenkins Pipeline job configured to build the `main` branch from this
repository, and enable **GitHub hook trigger for GITScm polling**. The
`Jenkinsfile` includes the `githubPush()` trigger.

In GitHub, add a repository webhook under **Settings → Webhooks**:

- Payload URL: `https://YOUR-JENKINS-URL/github-webhook/`
- Content type: `application/json`
- Events: **Just the push event**
- Active: enabled

In Jenkins, configure the job's Pipeline SCM URL as:
`https://github.com/shahidansari9876/playwright-e2e.git`, set the branch to
`*/main`, and use **Pipeline script from SCM** with script path `Jenkinsfile`.
Every push to `main` will then check out the new commit and run the tests.

## Add a test

Add Playwright spec files to `e2e/`. For example:

```ts
import { expect, test } from "@playwright/test";

test("homepage loads", async ({ page }) => {
  await page.goto("https://example.com");
  await expect(page).toHaveTitle(/Example/);
});
```
