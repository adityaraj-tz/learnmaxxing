"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const input = "w-full rounded-lg border-2 border-ink/30 bg-white px-3 py-2";
const button = "rounded-lg bg-accent px-4 py-2 font-display text-ink disabled:opacity-50";

export default function LoginForm({ initialError }: { initialError?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(initialError ?? "");
  const [busy, setBusy] = useState(false);

  function fail(e: { status?: number }, fallback: string) {
    setError(e.status === 429 ? "Too many attempts. Wait a minute and try again." : fallback);
  }

  async function send(ev?: React.FormEvent) {
    ev?.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { error: e } = await createClient().auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true, emailRedirectTo: `${location.origin}/auth/confirm` },
      });
      if (e) return fail(e, "Could not send the email. Check the address and try again.");
      setSent(true);
    } catch {
      setError("Could not send the email. Check the address and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { error: e } = await createClient().auth.verifyOtp({ email, token, type: "email" });
      if (e) return fail(e, "That code is wrong or expired. Request a new one.");
      router.replace("/dashboard");
    } catch {
      setError("That code is wrong or expired. Request a new one.");
    } finally {
      setBusy(false);
    }
  }

  if (!sent) {
    return (
      <form onSubmit={send} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </label>
        <p role="alert" className="text-red-700">{error}</p>
        <button type="submit" disabled={busy} className={button}>Send sign-in email</button>
      </form>
    );
  }
  return (
    <form onSubmit={verify} className="flex flex-col gap-3">
      <p>We sent a sign-in link and a 6-digit code to {email}.</p>
      <label className="flex flex-col gap-1">
        6-digit code
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          required
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className={input}
        />
      </label>
      <p role="alert" className="text-red-700">{error}</p>
      <button type="submit" disabled={busy} className={button}>Sign in</button>
      <button type="button" disabled={busy} onClick={() => send()} className="underline">Send a new code</button>
    </form>
  );
}
