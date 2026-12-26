import { describe, expect, it } from "vitest";
import { safeRedirectUrl } from "./safe-next";

const origin = "http://localhost:3000";

describe("safeRedirectUrl", () => {
  it("keeps same-site paths", () => {
    const a = safeRedirectUrl("/dashboard", origin);
    expect(a.pathname).toBe("/dashboard");
    const b = safeRedirectUrl("/profile?x=1", origin);
    expect([b.pathname, b.search]).toEqual(["/profile", "?x=1"]);
  });
  it.each([
    null,
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/\n/evil.com",
    "/..//evil.com",
    "/.//evil.com",
    "/a/..//evil.com",
    "https://evil.example",
    "javascript:alert(1)",
  ])("falls back for %j", (next) => {
    const u = safeRedirectUrl(next, origin);
    expect(u.origin).toBe(origin);
    expect(u.pathname).toBe("/dashboard");
  });
});
