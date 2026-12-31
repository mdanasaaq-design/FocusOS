import { assertHostingHeaders } from "../scripts/support/hostingHeaders.mjs";
import { test, expect } from "@playwright/test";

const baseUrl = process.env.BASE_URL || "https://focusos-7cd08.web.app";

test("production homepage responds and renders the FocusOS application", async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  const failedRequests = [];
  const badResponses = [];

  page.on("pageerror", error => pageErrors.push(error.name));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.type());
  });
  page.on("requestfailed", request => {
    failedRequests.push({
      origin: new URL(request.url()).origin,
      error: request.failure()?.errorText || "unknown request failure",
    });
  });
  page.on("response", response => {
    if (response.status() >= 400) badResponses.push({ status: response.status(), origin: new URL(response.url()).origin });
  });

  const response = await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 45_000 });
  expect(response, "Navigation should return an HTTP response").not.toBeNull();
  expect(response.status(), "Production homepage should return a successful status").toBeLessThan(400);
  await expect(page.locator("body")).toBeVisible();

  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("heading", { name: "FocusOS could not start." })).toHaveCount(0);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(failedRequests).toEqual([]);
  expect(badResponses).toEqual([]);
  assertHostingHeaders(new Headers(response.headers()));
});
