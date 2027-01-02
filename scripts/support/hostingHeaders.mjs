import assert from "node:assert/strict";

export function assertHostingHeaders(headers) {
  assert.equal(headers.get("x-content-type-options"), "nosniff");
  assert.equal(headers.get("x-frame-options"), "DENY");
  assert.equal(headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  const directives = headers.get("content-security-policy")?.split(";").map(s => s.trim());
  for (const value of ["frame-ancestors 'none'", "base-uri 'self'", "object-src 'none'"]) {
    assert.ok(directives?.includes(value), "Missing CSP directive " + value);
  }
  for (const feature of ["camera", "microphone", "geolocation"]) {
    assert.ok(headers.get("permissions-policy")?.split(",").map(s => s.trim()).includes(feature + "=()"),
      "Missing permissions restriction for " + feature);
  }
}
