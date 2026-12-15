import { PassThrough } from "node:stream";

export default class TestData {
  static dropDown() {
    return [
      { drpdwn: "Less than 10 Lakh" },
      { drpdwn: "Between 10 to 50 Lakh" },
      { drpdwn: "Between 50 Lakh to 1 Crore" },
      { drpdwn: "Above 1 Crore" },
    ];
  }
}

class reqData {
  static userData() {
    return [{ username: "shahid" }, { password: "ansari" }];
  }
}

export { reqData };
