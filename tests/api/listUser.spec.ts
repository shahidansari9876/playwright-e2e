import { test, request, expect } from "@playwright/test";

test("api test", async ({ request }) => {
  const fetchuser = await request.get("https://reqres.in/api/users?page=2");

  expect(fetchuser.status()).toBe(200);

  const body = await fetchuser.json();

  console.log(JSON.stringify(body));
});

/* 
curl \
  "https://reqres.in/api/users?page=2"
  
  */
