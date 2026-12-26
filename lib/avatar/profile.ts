import type { SupabaseClient } from "@supabase/supabase-js";
import { isAvatarCode, randomAvatarCode } from "./code";

type ProfileUser = { id?: string; user_metadata?: Record<string, unknown>; email?: string | null } | null;

// Stable per-user fallback so reloads don't reshuffle the character.
function avatarFromId(id: string): string {
  let h = 0;
  for (const c of id) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  return `${h % 8}-${(h >>> 3) % 8}-${(h >>> 6) % 8}`;
}

export function readProfile(user: ProfileUser, random?: () => number): { avatar: string; nickname: string } {
  const meta = user?.user_metadata ?? {};
  const avatar = isAvatarCode(meta.avatar) ? meta.avatar : user?.id ? avatarFromId(user.id) : randomAvatarCode(random);
  const saved = typeof meta.last_nickname === "string" ? meta.last_nickname.trim() : "";
  const nickname = (saved || (user?.email ?? "").split("@")[0]).slice(0, 20).trim();
  return { avatar, nickname };
}

export async function saveProfile(
  supabase: SupabaseClient,
  p: { avatar: string; nickname: string },
): Promise<{ error: string | null }> {
  const nickname = p.nickname.trim();
  if (!isAvatarCode(p.avatar)) return { error: "Pick a valid character." };
  if (nickname.length < 1 || nickname.length > 20) return { error: "Nickname must be 1–20 characters." };
  const { error } = await supabase.auth.updateUser({ data: { avatar: p.avatar, last_nickname: nickname } });
  return { error: error ? "Could not save. Try again." : null };
}
