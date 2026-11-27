import { test, expect, request } from "@playwright/test";

import chalk from "chalk";
import logger from "../helpers/logger";
import { log } from "node:console";
import { json } from "node:stream/consumers";
import { url } from "node:inspector";

test.describe("API testing demo", async () => {
  const urlApi = "https://jsonplaceholder.typicode.com";
  test("Get the list of user", async ({ request }) => {
    logger.info(`Getting the data from ${urlApi}`);

    const result = await request.get(`${urlApi}/posts`);

    expect(result.status()).toBe(200);

    const resData = await result.json();
    logger.info(`result ${JSON.stringify(resData)}`);
  });
});

/* 
"https://reqres.in/api/users?page=2"
*/
