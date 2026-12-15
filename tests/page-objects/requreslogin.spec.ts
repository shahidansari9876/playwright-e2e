import { expect, test } from "@playwright/test";
import Homepage from "./HomePage";
import ReqresHome from "./ReqresHome";
import { log } from "node:console";
import constant from "../../data/constants.json";

test("login reqres valid credential", async ({ page }) => {
  const urlReq = process.env.REQRES_URL;
  const logireq = new ReqresHome(page);
  await logireq.launchUrl(urlReq);

  const userName = constant.loginCre.username;
  const userPass = constant.loginCre.password;

  await logireq.loginFunction(userName, userPass);
});
