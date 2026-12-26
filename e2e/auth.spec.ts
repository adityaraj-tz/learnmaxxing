import { test, expect } from "@playwright/test";
import { newEmail, getOtp, getEmail, signIn } from "./helpers";

test("code sign-in lands on dashboard", async ({ page }) => {
  const email = await signIn(page, newEmail());
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
});
test("wrong code shows the error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(newEmail());
  await page.getByRole("button", { name: "Send sign-in email" }).click();
  await page.getByLabel("6-digit code").fill("000000");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That code is wrong or expired. Request a new one.")).toBeVisible();
  await expect(page.getByLabel("6-digit code")).toBeVisible();
});
async function requestEmail(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send sign-in email" }).click();
  await page.getByLabel("6-digit code").waitFor();
  return getEmail(email);
}
test("real emailed magic link works in a fresh browser context", async ({ page, browser }) => {
  const email = newEmail();
  const { link } = await requestEmail(page, email);
  const ctx = await browser.newContext();
  const fresh = await ctx.newPage();
  await fresh.goto(link);
  await fresh.getByRole("button", { name: "Continue signing in" }).click();
  await expect(fresh.getByText(`Signed in as ${email}`)).toBeVisible();
  await ctx.close();
});
test("a GET prefetch of the link does not consume the token", async ({ page, request }) => {
  const email = newEmail();
  const { link, code } = await requestEmail(page, email);
  expect((await request.get(link)).ok()).toBe(true); // scanner-style prefetch, no click
  await page.goto(link);
  await page.getByRole("button", { name: "Continue signing in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  expect(code).toMatch(/^\d{6}$/);
});
test("confirm route ignores external next", async ({ page }) => {
  const { hashedToken } = await getOtp(newEmail());
  await page.goto(`/auth/confirm?token_hash=${hashedToken}&type=email&next=https://evil.example`);
  await page.getByRole("button", { name: "Continue signing in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});
test("bad token goes to login with the expired-link message", async ({ page }) => {
  await page.goto("/auth/confirm?token_hash=nope&type=email");
  await page.getByRole("button", { name: "Continue signing in" }).click();
  await expect(page).toHaveURL(/\/login\?error=link/);
});
test("signed-in host visiting /login goes to dashboard", async ({ page }) => {
  await signIn(page, newEmail());
  await page.goto("/login");
  await expect(page).toHaveURL(/\/dashboard$/);
});
test("signed-out visitor is sent to login", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});
test("sign out returns to landing and locks the dashboard", async ({ page }) => {
  await signIn(page, newEmail());
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("http://localhost:3000/");
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});
