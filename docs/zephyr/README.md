# Zephyr Cloud integration

Playwright generates `zephyr-results/junit.xml` after a test run. The uploader sends this report to Zephyr Cloud only when explicitly invoked. It does not install the Jira app or upload automatically.

## Prerequisites

- Jira currently lists Zephyr Essential. Verify whether it uses the new Zephyr Cloud experience before using this uploader. Legacy Zephyr Essential (formerly Squad) uses a different API and is not supported by this script.
- Create a Zephyr API access token for a user with access to the target project.
- Use Node.js 20 or later and install dependencies with `npm ci`.

## Configuration

Set these variables in your shell or an ignored `.env.testing` / `.env.uat` file.

| Variable | Value |
| --- | --- |
| `ZEPHYR_PROJECT_KEY` | Jira project key, such as `KAL` |
| `ZEPHYR_API_TOKEN` | Zephyr API token, stored as a secret |
| `ZEPHYR_REGION` | `us` (default), `eu`, `au`, or `de` according to your Zephyr data region |
| `ZEPHYR_AUTO_CREATE` | `false` (default), or `true` to create missing test cases during upload |

Keep tokens out of Git and logs. Results can contain application data, so review the report before uploading.

## Run

```bash
npm run test:testing -- tests/functional/login.spec.ts
npm run zephyr:upload -- --dry-run
npm run zephyr:upload
```

The dry run checks the local report and non-secret configuration. The upload creates a Zephyr test cycle and executions. Run the upload only once per intended cycle. Each Playwright run replaces the JUnit report.

Zephyr matches existing cases using test case keys in test names or its automated test name matching. Jira task keys such as KAL-1 are not Zephyr test case keys. Create corresponding Zephyr test cases and include their actual Zephyr keys in Playwright test titles to map results. If explicitly enabled, auto-create creates missing cases from automation names. It does not generate detailed manual steps. Check mappings before enabling auto-create to avoid duplicates.

For CI, configure the variables in your secret store and add `npm run zephyr:upload` after the desired test run. Uploading failed test results requires a CI step that runs even when the test command fails. Do not upload the entire demo suite unless it belongs in the target project.

Reference: [SmartBear JUnit integration](https://support.smartbear.com/zephyr/docs/cloud/test-automation/junit-integration-and-similar/).
