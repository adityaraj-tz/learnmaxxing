import { AVATAR_COLOURS, FALLBACK_AVATAR, parseAvatarCode } from "@/lib/avatar/code";
import { renderFace, renderHat } from "./parts";

export function Avatar({ code, label, size = 32 }: { code: string; label: string; size?: number }) {
  const p = parseAvatarCode(code) ?? parseAvatarCode(FALLBACK_AVATAR)!;
  return (
    <svg {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} width={size} height={size} viewBox="0 0 64 64">
      <circle data-part="body" cx={32} cy={36} r={24} fill={AVATAR_COLOURS[p.colour]} />
      {renderFace(p.face)}
      {renderHat(p.hat)}
    </svg>
  );
}
