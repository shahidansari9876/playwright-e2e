const fs = require("node:fs/promises");
const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(`.env.${process.env.TEST_ENV || "testing"}`), quiet: true });
dotenv.config({ path: path.resolve(".env"), quiet: true });

const regions = {
  us: "https://api.zephyrscale.smartbear.com/v2",
  eu: "https://eu.api.zephyrscale.smartbear.com/v2",
  au: "https://au.api.zephyrscale.smartbear.com/v2",
  de: "https://de.api.zephyrscale.smartbear.com/v2",
};

async function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--dry-run")) {
    throw new Error("Usage: npm run zephyr:upload -- [--dry-run]");
  }

  const report = path.resolve("zephyr-results/junit.xml");
  const xml = await fs.readFile(report, "utf8").catch(() => {
    throw new Error("JUnit report missing. Run Playwright tests first.");
  });
  if (!/<testsuites?\b/.test(xml)) {
    throw new Error("The report does not appear to be JUnit XML.");
  }

  const projectKey = process.env.ZEPHYR_PROJECT_KEY;
  if (!projectKey || !/^[A-Z][A-Z0-9_]*$/.test(projectKey)) {
    throw new Error("Set a valid ZEPHYR_PROJECT_KEY, for example KAL.");
  }
  const region = process.env.ZEPHYR_REGION || "us";
  if (!Object.hasOwn(regions, region)) {
    throw new Error("ZEPHYR_REGION must be us, eu, au, or de.");
  }
  const autoCreate = process.env.ZEPHYR_AUTO_CREATE || "false";
  if (!["true", "false"].includes(autoCreate)) {
    throw new Error("ZEPHYR_AUTO_CREATE must be true or false.");
  }

  const url = new URL(`${regions[region]}/automations/executions/junit`);
  url.searchParams.set("projectKey", projectKey);
  url.searchParams.set("autoCreateTestCases", autoCreate);
  if (args.includes("--dry-run")) {
    console.log(`Ready to upload ${report} to project ${projectKey} (region ${region}, auto-create ${autoCreate}). No request sent.`);
    return;
  }

  const token = process.env.ZEPHYR_API_TOKEN;
  if (!token) throw new Error("Set ZEPHYR_API_TOKEN to upload results.");
  const form = new FormData();
  form.append("file", new Blob([xml], { type: "application/xml" }), "junit.xml");
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
    signal: AbortSignal.timeout(120000),
  });
  if (!response.ok) {
    throw new Error(`Zephyr upload failed with HTTP ${response.status}. Check the token, region, project and test case mapping.`);
  }
  console.log(`Zephyr accepted the JUnit report for ${projectKey}.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
