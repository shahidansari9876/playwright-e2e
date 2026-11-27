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

    const dataBody = {
      title: "foo",
      body: "bar",
      userId: 1,
    };

    const result = await request.post(`${urlApi}/posts`, {
      headers: {
        "Content-type": "application/json; charset=UTF-8",
      },
      data: dataBody,
    });

    expect(result.status()).toBe(201);

    const resData = await result.json();
    logger.info(`result ${JSON.stringify(resData)}`);
  });
});

/* 
    postman request 'https://jsonplaceholder.typicode.com/posts' \
  --header 'Content-type: application/json; charset=UTF-8' \
  --body '{
    "title": "foo",
    "body": "bar",
    "userId": 1
}'
*/
