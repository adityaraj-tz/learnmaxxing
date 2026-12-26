import { test, expect } from "@playwright/test";
import { signIn, newEmail } from "./helpers";
test("landing: join box and sign-in link", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("Game code")).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in to host" })).toHaveAttribute("href", "/login");
});
test("invalid code shows a message", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Game code").fill("k7q2p0");
  await page.getByRole("button", { name: "Join" }).click();
  await expect(page.getByText("That's not a valid game code.")).toBeVisible();
});
test("valid code goes to the game page", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Game code").fill("k7q 2px");
  await page.getByRole("button", { name: "Join" }).click();
  await expect(page).toHaveURL(/\/play\/K7Q2PX$/);
});
test("privacy page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Privacy" }).click();
  await expect(page.getByRole("heading", { name: "Privacy" })).toBeVisible();
});
test("dashboard shell for a host", async ({ page }) => {
  await signIn(page, newEmail());
  await expect(page.getByText("No topics yet.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit character" })).toHaveAttribute("href", "/profile");
  await expect(page.getByText("Admin", { exact: true })).toHaveCount(0);
});
test("admin badge for the admin email", async ({ page }) => {
  await signIn(page, "admin@test.dev");
  await expect(page.getByText("Admin", { exact: true })).toBeVisible();
});
