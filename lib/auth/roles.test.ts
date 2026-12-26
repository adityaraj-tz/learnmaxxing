import { vi } from "vitest";
vi.mock("next/navigation", () => ({ redirect: (p: string) => { throw new Error(`REDIRECT:${p}`); }, notFound: () => { throw new Error("NOT_FOUND"); } }));
const getUser = vi.fn();
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { getUser } }) }));
import { parseAdminEmails, isAdminEmail, isHostUser, isAdminUser, requireHost, requireAdmin } from "./roles";

test("parseAdminEmails trims, lowercases, drops empties", () => {
  expect(parseAdminEmails(" A@x.com , b@Y.com,,")).toEqual(new Set(["a@x.com", "b@y.com"]));
  expect(parseAdminEmails(undefined).size).toBe(0);
});
test("isAdminEmail ignores case and spaces", () => {
  expect(isAdminEmail(" ME@X.com ", "me@x.com")).toBe(true);
  expect(isAdminEmail("other@x.com", "me@x.com")).toBe(false);
  expect(isAdminEmail(null, "me@x.com")).toBe(false);
});
test("isAdminUser needs a confirmed admin email", () => {
  process.env.ADMIN_EMAILS = "admin@x.com";
  expect(isAdminUser({ email: "admin@x.com", email_confirmed_at: "2026-01-01" })).toBe(true);
  expect(isAdminUser({ email: "admin@x.com", email_confirmed_at: undefined })).toBe(false);
  expect(isAdminUser({ email: "other@x.com", email_confirmed_at: "2026-01-01" })).toBe(false);
  expect(isAdminUser(null)).toBe(false);
});
test("isHostUser", () => {
  expect(isHostUser(null)).toBe(false);
  expect(isHostUser({ is_anonymous: true })).toBe(false);
  expect(isHostUser({ is_anonymous: false })).toBe(true);
});
test("requireHost redirects anonymous users to /login", async () => {
  getUser.mockResolvedValueOnce({ data: { user: { id: "g", is_anonymous: true } } });
  await expect(requireHost()).rejects.toThrow("REDIRECT:/login");
});
test("requireHost returns a signed-in host", async () => {
  getUser.mockResolvedValueOnce({ data: { user: { id: "h", is_anonymous: false, email: "h@x.com" } } });
  await expect(requireHost()).resolves.toMatchObject({ id: "h" });
});
test("requireHost redirects when there is no user", async () => {
  getUser.mockResolvedValueOnce({ data: { user: null } });
  await expect(requireHost()).rejects.toThrow("REDIRECT:/login");
});
describe("requireAdmin", () => {
  beforeEach(() => { vi.stubEnv("ADMIN_EMAILS", "admin@x.com"); });
  afterEach(() => { vi.unstubAllEnvs(); });
  const host = (o: object) => ({ data: { user: { id: "h", is_anonymous: false, ...o } } });
  test("confirmed admin resolves", async () => {
    getUser.mockResolvedValueOnce(host({ email: "admin@x.com", email_confirmed_at: "2026-01-01" }));
    await expect(requireAdmin()).resolves.toMatchObject({ id: "h" });
  });
  test("unconfirmed admin email is NOT_FOUND", async () => {
    getUser.mockResolvedValueOnce(host({ email: "admin@x.com" }));
    await expect(requireAdmin()).rejects.toThrow("NOT_FOUND");
  });
  test("confirmed non-admin is NOT_FOUND", async () => {
    getUser.mockResolvedValueOnce(host({ email: "u@x.com", email_confirmed_at: "2026-01-01" }));
    await expect(requireAdmin()).rejects.toThrow("NOT_FOUND");
  });
});
