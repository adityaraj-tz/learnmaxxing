export const PALETTE = {
  bgTop: "#3a1f7a",
  bgBottom: "#1d1147",
  accent: "#ffd23f",
  ink: "#1d1147",
  white: "#ffffff",
  answerA: "#d42a46",
  answerB: "#0f7f74",
  answerC: "#f59e0b",
  answerD: "#6a45f5",
} as const;

const P = PALETTE;

/** [foreground, background] pairs that must meet WCAG AA. */
export const TEXT_PAIRS: ReadonlyArray<readonly [fg: string, bg: string]> = [
  [P.white, P.answerA],
  [P.white, P.answerB],
  [P.white, P.answerD],
  [P.white, P.bgTop],
  [P.white, P.bgBottom],
  [P.ink, P.answerC],
  [P.ink, P.accent],
  [P.ink, P.white],
];
