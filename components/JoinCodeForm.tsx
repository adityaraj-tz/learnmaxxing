"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { isValidGameCode, normalizeGameCode } from "@/lib/game/code";

export function JoinCodeForm() {
  const router = useRouter();
  const [error, setError] = useState(false);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const code = normalizeGameCode(String(new FormData(e.currentTarget).get("code") ?? ""));
        if (isValidGameCode(code)) router.push(`/play/${code}`);
        else setError(true);
      }}
    >
      <label htmlFor="game-code" className="font-extrabold text-ink">Game code</label>
      <input
        id="game-code"
        name="code"
        autoCapitalize="characters"
        autoComplete="off"
        maxLength={8}
        onChange={() => setError(false)}
        className="rounded-2xl border-2 border-ink/20 px-4 py-3 text-center text-2xl font-black uppercase tracking-widest text-ink"
      />
      {error && <p role="alert" className="font-bold text-answer-a">That&apos;s not a valid game code.</p>}
      <button type="submit" className="min-h-14 rounded-2xl bg-accent px-6 text-xl font-black text-ink">Join</button>
    </form>
  );
}
