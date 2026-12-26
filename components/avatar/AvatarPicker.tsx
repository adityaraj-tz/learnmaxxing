"use client";

import { AVATAR_FACES, AVATAR_HATS, FALLBACK_AVATAR, formatAvatarCode, parseAvatarCode, randomAvatarCode } from "@/lib/avatar/code";
import { Avatar } from "./Avatar";

type Part = "colour" | "face" | "hat";
const GROUPS: { part: Part; title: string; names: readonly string[] }[] = [
  { part: "colour", title: "Colour", names: ["1", "2", "3", "4", "5", "6", "7", "8"] },
  { part: "face", title: "Face", names: AVATAR_FACES },
  { part: "hat", title: "Hat", names: AVATAR_HATS },
];

export function AvatarPicker({ value, onChange, random }: { value: string; onChange: (code: string) => void; random?: () => number }) {
  const cur = parseAvatarCode(value) ?? parseAvatarCode(FALLBACK_AVATAR)!;
  const set = (part: Part, i: number) => onChange(formatAvatarCode({ ...cur, [part]: i }));

  function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, part: Part, i: number) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (i + step + 8) % 8;
    set(part, next);
    (e.currentTarget.parentElement!.children[next] as HTMLElement).focus();
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <Avatar code={formatAvatarCode(cur)} label="Your character" size={96} />
      {GROUPS.map(({ part, title, names }) => (
        <div key={part} role="radiogroup" aria-label={title} className="flex flex-wrap justify-center gap-2">
          {names.map((name, i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={cur[part] === i}
              aria-label={`${title}: ${name}`}
              tabIndex={cur[part] === i ? 0 : -1}
              onClick={() => set(part, i)}
              onKeyDown={(e) => onKeyDown(e, part, i)}
              className={`rounded-lg border-2 p-1 ${cur[part] === i ? "border-accent" : "border-transparent"}`}
            >
              <Avatar code={formatAvatarCode({ ...cur, [part]: i })} label="" size={40} />
            </button>
          ))}
        </div>
      ))}
      <button type="button" onClick={() => onChange(randomAvatarCode(random))} className="rounded-lg border-2 border-ink/30 bg-white px-4 text-ink py-2 font-display">
        <span aria-hidden="true">🎲</span> Random
      </button>
    </div>
  );
}
