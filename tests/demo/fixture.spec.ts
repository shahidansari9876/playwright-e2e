import { test, expect, chromium, webkit } from "@playwright/test";

test("context", async ({ page, browser, context, browserName }) => {
  const chrome = await chromium.launch();
  const contextBrowser = await chrome.newContext();
  const page1 = await contextBrowser.newPage();

  await page1.goto("https://google.com");

  const page2 = await contextBrowser.newPage();
  await page2.goto("https://facebook.com");

  //   await page1.goBack();

  //   await page2.goBack();

  //   await page.close();

  const chrome2 = await chromium.launch();
  const contextBrowser2 = await chrome2.newContext();
  const page3 = await contextBrowser2.newPage();

  await page3.goto("https://instagram.com");

  console.log(browserName);
});

test("context 1", async ({ page, browser, context, browserName }) => {
  const page2 = await context.newPage();
});

/*
browser // opens a new browser with the new session, 
context // open a new page in the same browser session, 
page // interact the action, launch, click, validate, assertion, filling in web elements 


*/
