import assert from "node:assert/strict";
import { assertHostingHeaders } from "./support/hostingHeaders.mjs";

for (const route of ["/", "/calendar"]) {
  const response = await fetch("http://127.0.0.1:5000" + route, { redirect: "error" });
  assert.equal(response.status, 200);
  assertHostingHeaders(response.headers);
  assert.match(await response.text(), /id="root"/);
}
