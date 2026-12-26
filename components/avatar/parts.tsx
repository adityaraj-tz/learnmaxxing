/* eslint-disable react/jsx-key -- static lookup arrays, never rendered as a list */
import type { JSX } from "react";

// 64x64 viewBox, body circle cx=32 cy=36 r=24. One stroke width, one ink colour.
const INK = "#1d1147";
const W = 2.5;
const line = { stroke: INK, strokeWidth: W, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
const eye = (cx: number, cy = 34) => <circle key={cx} cx={cx} cy={cy} r={3.2} fill={INK} />;
const smile = <path d="M23 44 Q32 53 41 44" {...line} />;

const FACES: JSX.Element[] = [
  // happy: two dot eyes, wide smile
  <>{eye(23)}{eye(41)}{smile}</>,
  // shades: solid dark bar across the eyes, flat mouth
  <><rect x={16} y={29} width={32} height={10} rx={5} fill={INK} /><path d="M26 47 H38" {...line} /></>,
  // glasses: two round frames joined by a bridge, small smile
  <><circle cx={23} cy={35} r={7} {...line} /><circle cx={41} cy={35} r={7} {...line} /><path d="M30 35 H34 M26 47 Q32 51 38 47" {...line} /></>,
  // wink: dot eye, closed arc eye, smile
  <>{eye(23)}<path d="M36 35 Q41 30 46 35" {...line} />{smile}</>,
  // cyclops: one big white eye with pupil, small mouth
  <><circle cx={32} cy={34} r={9} fill="#fff" {...{ stroke: INK, strokeWidth: W }} /><circle cx={33} cy={35} r={3.5} fill={INK} /><path d="M26 49 Q32 53 38 49" {...line} /></>,
  // sleepy: closed downward-arc eyes, tiny round mouth
  <><path d="M17 34 Q23 40 29 34 M35 34 Q41 40 47 34" {...line} /><ellipse cx={32} cy={47} rx={3} ry={2.5} fill={INK} /></>,
  // surprised: wide white eyes, big open mouth
  <><circle cx={23} cy={33} r={5.5} fill="#fff" stroke={INK} strokeWidth={W} /><circle cx={41} cy={33} r={5.5} fill="#fff" stroke={INK} strokeWidth={W} /><circle cx={23} cy={33} r={2} fill={INK} /><circle cx={41} cy={33} r={2} fill={INK} /><ellipse cx={32} cy={47} rx={5} ry={6} fill={INK} /></>,
  // determined: slanted brows, dot eyes, flat mouth
  <>{eye(23, 36)}{eye(41, 36)}<path d="M17 27 L28 31 M47 27 L36 31 M26 47 H38" {...line} /></>,
];

const HAT_FILL = { stroke: INK, strokeWidth: W, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const HATS: (JSX.Element | null)[] = [
  null,
  // crown: gold three-point crown
  <path d="M19 17 L18 4 L26 10 L32 2 L38 10 L46 4 L45 17 Z" fill="#ffd23f" {...HAT_FILL} />,
  // cap: dome with a brim to the right
  <><path d="M16 19 Q16 4 31 4 Q46 4 46 19 Z" fill="#2563eb" {...HAT_FILL} /><path d="M44 19 H60" {...line} strokeWidth={5} stroke="#2563eb" /></>,
  // top hat: tall crown, wide brim, band
  <><rect x={21} y={1} width={22} height={14} rx={2} fill={INK} /><rect x={13} y={13} width={38} height={5} rx={2.5} fill={INK} /><rect x={21} y={10} width={22} height={3} fill="#ffd23f" /></>,
  // antenna: stalk with a ball
  <><path d="M32 12 V6" {...line} /><circle cx={32} cy={5} r={4} fill="#ffd23f" {...HAT_FILL} /></>,
  // bow: two triangles meeting at a knot
  <><path d="M32 12 L18 5 V19 Z M32 12 L46 5 V19 Z" fill="#ff5d73" {...HAT_FILL} /><circle cx={32} cy={12} r={3.5} fill="#ff5d73" {...HAT_FILL} /></>,
  // headphones: band over the head, chunky ear cups
  <><path d="M10 36 Q10 8 32 8 Q54 8 54 36" {...line} strokeWidth={4} /><rect x={5} y={30} width={9} height={15} rx={4} fill="#ffd23f" {...HAT_FILL} /><rect x={50} y={30} width={9} height={15} rx={4} fill="#ffd23f" {...HAT_FILL} /></>,
  // grad cap: flat diamond board, tassel
  <><path d="M32 3 L58 12 L32 21 L6 12 Z" fill={INK} {...HAT_FILL} /><path d="M52 14 V26" {...line} stroke="#ffd23f" /></>,
];

export const renderFace = (i: number) => <g data-part="face">{FACES[i]}</g>;
export const renderHat = (i: number) => (HATS[i] ? <g data-part="hat">{HATS[i]}</g> : null);
