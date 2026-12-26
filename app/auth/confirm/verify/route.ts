import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectUrl } from "@/lib/auth/safe-next";

const TYPES: EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];

export async function POST(request: NextRequest) {
  const { origin } = request.nextUrl;
  const form = await request.formData();
  const token_hash = form.get("token_hash");
  const type = form.get("type") as EmailOtpType | null;
  const next = form.get("next");
  if (typeof token_hash === "string" && token_hash && type && TYPES.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) return NextResponse.redirect(safeRedirectUrl(typeof next === "string" && next ? next : null, origin), 303);
  }
  return NextResponse.redirect(new URL("/login?error=link", origin), 303);
}
