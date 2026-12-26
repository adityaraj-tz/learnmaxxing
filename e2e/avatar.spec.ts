import { test, expect } from "@playwright/test";
import { newEmail, signIn } from "./helpers";
test("character and nickname persist across reloads", async ({ page }) => {
  await signIn(page, newEmail());
  await page.goto("/profile");
  await page.getByRole("radio", { name: "Colour: 4" }).click();
  await page.getByRole("radio", { name: "Face: wink" }).click();
  await page.getByRole("radio", { name: "Hat: crown" }).click();
  await page.getByLabel("Nickname").fill("Riya");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved!")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("radio", { name: "Face: wink" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByLabel("Nickname")).toHaveValue("Riya");
});
