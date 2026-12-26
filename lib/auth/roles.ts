import type { User } from "@supabase/supabase-js";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export function parseAdminEmails(raw: string | undefined): Set<string> {
  return new Set((raw ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean));
}

export function isAdminEmail(email: string | null | undefined, raw = process.env.ADMIN_EMAILS): boolean {
  return !!email && parseAdminEmails(raw).has(email.trim().toLowerCase());
}

export function isAdminUser(user: Pick<User, "email" | "email_confirmed_at"> | null): boolean {
  return !!user?.email_confirmed_at && isAdminEmail(user.email);
}

export function isHostUser(user: Pick<User, "is_anonymous"> | null): boolean {
  return !!user && !user.is_anonymous;
}

export async function requireHost(): Promise<User> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isHostUser(user)) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireHost();
  if (!isAdminUser(user)) notFound();
  return user;
}
