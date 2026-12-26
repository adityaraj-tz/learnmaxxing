import { createClient } from "@supabase/supabase-js";
import type { Page } from "@playwright/test";

process.loadEnvFile(".env.local");

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

export function newEmail(): string {
  return `e2e+${Math.random().toString(36).slice(2, 10)}@test.dev`;
}

export async function getOtp(email: string): Promise<{ otp: string; hashedToken: string }> {
  await admin.auth.admin.createUser({ email, email_confirm: true }); // "already registered" ignored
  const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  if (error) throw error;
  return { otp: data.properties.email_otp, hashedToken: data.properties.hashed_token };
}

const MAILPIT = "http://127.0.0.1:54324/api/v1";

// Newest real email sent to `email`: its confirm link and 6-digit code.
export async function getEmail(email: string): Promise<{ link: string; code: string }> {
  for (let i = 0; i < 50; i++) {
    const q = encodeURIComponent(`to:"${email}"`);
    const { messages } = await (await fetch(`${MAILPIT}/search?query=${q}&limit=1`)).json();
    if (messages?.length) {
      const msg = await (await fetch(`${MAILPIT}/message/${messages[0].ID}`)).json();
      const link = /https?:\/\/\S+\/auth\/confirm\?\S+/.exec(msg.Text)?.[0];
      const code = /\b(\d{6})\b/.exec(msg.Text.split("code")[1] ?? "")?.[1];
      if (link && code) return { link, code };
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`No email for ${email}`);
}

export async function signIn(page: Page, email: string = newEmail()): Promise<string> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send sign-in email" }).click();
  await page.getByLabel("6-digit code").waitFor();
  await page.getByLabel("6-digit code").fill((await getEmail(email)).code);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/dashboard$/);
  return email;
}
