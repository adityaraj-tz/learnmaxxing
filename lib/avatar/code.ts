export const AVATAR_COLOURS: readonly string[] = ["#d42a46", "#0f7f74", "#f59e0b", "#6a45f5", "#2563eb", "#16a34a", "#db2777", "#64748b"];
export const AVATAR_FACES: readonly string[] = ["happy", "shades", "glasses", "wink", "cyclops", "sleepy", "surprised", "determined"];
export const AVATAR_HATS: readonly string[] = ["none", "crown", "cap", "top-hat", "antenna", "bow", "headphones", "grad-cap"];
export type AvatarParts = { colour: number; face: number; hat: number };
export const FALLBACK_AVATAR = "7-0-0";

export function parseAvatarCode(code: unknown): AvatarParts | null {
  if (typeof code !== "string") return null;
  const m = /^([0-7])-([0-7])-([0-7])$/.exec(code);
  return m ? { colour: +m[1], face: +m[2], hat: +m[3] } : null;
}
export const formatAvatarCode = (p: AvatarParts) => `${p.colour}-${p.face}-${p.hat}`;
export const isAvatarCode = (code: unknown): code is string => parseAvatarCode(code) !== null;
export function randomAvatarCode(random: () => number = Math.random): string {
  const pick = () => Math.min(7, Math.floor(random() * 8));
  return formatAvatarCode({ colour: pick(), face: pick(), hat: pick() });
}
