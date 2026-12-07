/**
 * Symboles de schéma en SVG, à la norme française (résistance rectangulaire).
 * Un dipôle se dessine entre deux points a et b : les fils vont jusqu'au corps, centré.
 */
import type { ReactNode } from "react";

export type P = [number, number];
export const INK = "#f2f2f2";
export const MUT = "#9a9aa0";
export const ACC = "#ffc700";
export const BG = "#1a1a1c";
export const RED = "#ff5a4a";
export const OK = "#4fd685";
export const BLUE = "#5b8cff";

const SW = 2.2;

/** Fil passant par une suite de points. */
export function W({ p, c = INK, dash }: { p: P[]; c?: string; dash?: boolean }) {
  return <polyline points={p.map((q) => q.join(",")).join(" ")} fill="none" stroke={c} strokeWidth={SW} strokeLinejoin="round" strokeDasharray={dash ? "6 5" : undefined} />;
}

export function Dot({ at, c = INK }: { at: P; c?: string }) {
  return <circle cx={at[0]} cy={at[1]} r={4} fill={c} />;
}

export function T({ at, children, c = MUT, size = 14, anchor = "middle", bold }: { at: P; children: ReactNode; c?: string; size?: number; anchor?: "start" | "middle" | "end"; bold?: boolean }) {
  return <text x={at[0]} y={at[1]} fill={c} fontSize={size} textAnchor={anchor} fontWeight={bold ? 700 : 400} fontFamily="inherit">{children}</text>;
}

/** Corps d'un dipôle dessiné sur l'axe x, de -len/2 à len/2, puis tourné entre a et b. */
function Two({ a, b, len = 44, label, sub, labelSide = -1, c = INK, children }: { a: P; b: P; len?: number; label?: ReactNode; sub?: ReactNode; labelSide?: 1 | -1; c?: string; children: ReactNode }) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.hypot(dx, dy);
  const ux = dx / d, uy = dy / d;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const s: P = [mx - (ux * len) / 2, my - (uy * len) / 2];
  const e: P = [mx + (ux * len) / 2, my + (uy * len) / 2];
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const vertical = Math.abs(dx) < Math.abs(dy);
  const lp: P = vertical ? [mx + labelSide * -30, my + (sub ? -3 : 5)] : [mx, labelSide > 0 ? my + 30 : my - (sub ? 38 : 22)];
  return (
    <g>
      <W p={[a, s]} c={c} />
      <W p={[e, b]} c={c} />
      <g transform={`translate(${mx} ${my}) rotate(${ang})`}>{children}</g>
      {label && <T at={lp} c={c === INK ? INK : c} anchor={vertical ? (labelSide > 0 ? "end" : "start") : "middle"} bold>{label}</T>}
      {sub && <T at={[lp[0], lp[1] + 16]} anchor={vertical ? (labelSide > 0 ? "end" : "start") : "middle"} size={12}>{sub}</T>}
    </g>
  );
}

type Dip = { a: P; b: P; label?: ReactNode; sub?: ReactNode; labelSide?: 1 | -1; c?: string };

export const R = (p: Dip & { hot?: boolean }) => (
  <Two {...p} len={44}><rect x={-22} y={-8} width={44} height={16} fill={p.hot ? "#5a2a10" : BG} stroke={p.c ?? INK} strokeWidth={SW} /></Two>
);

/** Potentiomètre : résistance traversée d'une flèche. */
export const Pot = (p: Dip) => (
  <Two {...p} len={44}>
    <rect x={-22} y={-8} width={44} height={16} fill={BG} stroke={p.c ?? INK} strokeWidth={SW} />
    <path d="M-16 14 L16 -14 M16 -14 l-9 1 M16 -14 l-1 9" stroke={ACC} strokeWidth={SW} fill="none" />
  </Two>
);

/** Pile ou alimentation continue : grand trait = +. a est la borne −, b la borne +. */
export const Bat = (p: Dip) => (
  <Two {...p} len={14}>
    <line x1={-7} y1={-9} x2={-7} y2={9} stroke={p.c ?? INK} strokeWidth={4} />
    <line x1={7} y1={-18} x2={7} y2={18} stroke={p.c ?? INK} strokeWidth={SW} />
    <text x={16} y={-14} fill={ACC} fontSize={14} fontWeight={700}>+</text>
  </Two>
);

/** Diode : l'anode en a, la cathode en b. */
export const D = (p: Dip & { led?: string; zener?: boolean }) => (
  <Two {...p} len={30}>
    <path d="M-12 -12 L12 0 L-12 12 Z" fill={p.led ?? BG} stroke={p.c ?? INK} strokeWidth={SW} />
    <path d={p.zener ? "M12 -12 L12 12 M12 -12 l-6 -4 M12 12 l6 4" : "M12 -12 L12 12"} stroke={p.c ?? INK} strokeWidth={SW} fill="none" />
    {p.led && <path d="M0 -16 l9 -11 m-7 1 l7 -1 l-1 7 M8 -12 l9 -11 m-7 1 l7 -1 l-1 7" stroke={p.led} strokeWidth={1.8} fill="none" />}
  </Two>
);

export const C = (p: Dip & { pol?: boolean }) => (
  <Two {...p} len={12}>
    <line x1={-6} y1={-16} x2={-6} y2={16} stroke={p.c ?? INK} strokeWidth={SW} />
    {p.pol ? <path d="M9 -16 Q4 0 9 16" stroke={p.c ?? INK} strokeWidth={SW} fill="none" /> : <line x1={6} y1={-16} x2={6} y2={16} stroke={p.c ?? INK} strokeWidth={SW} />}
    {p.pol && <text x={-20} y={-12} fill={ACC} fontSize={13} fontWeight={700}>+</text>}
  </Two>
);

/** Bobine : quatre arceaux. */
export const L = (p: Dip) => (
  <Two {...p} len={48}>
    <path d="M-24 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0" stroke={p.c ?? INK} strokeWidth={SW} fill="none" />
  </Two>
);

export const Lamp = (p: Dip & { on?: boolean }) => (
  <Two {...p} len={30}>
    <circle r={15} fill={p.on ? "#4a3d10" : BG} stroke={p.on ? ACC : p.c ?? INK} strokeWidth={SW} />
    <path d="M-10.6 -10.6 L10.6 10.6 M-10.6 10.6 L10.6 -10.6" stroke={p.on ? ACC : p.c ?? INK} strokeWidth={SW} />
  </Two>
);

/** Interrupteur ouvert ou fermé. */
export const Sw = (p: Dip & { closed?: boolean }) => (
  <Two {...p} len={40}>
    <circle cx={-20} cy={0} r={3} fill={p.c ?? INK} />
    <circle cx={20} cy={0} r={3} fill={p.c ?? INK} />
    <line x1={-20} y1={0} x2={p.closed ? 20 : 16} y2={p.closed ? 0 : -16} stroke={p.c ?? INK} strokeWidth={SW} />
  </Two>
);

/** Appareil de mesure : V, A, Ω. */
export const M = (p: Dip & { letter: string }) => (
  <Two {...p} len={34}>
    <circle r={17} fill={BG} stroke={ACC} strokeWidth={SW} />
    <text x={0} y={6} fill={ACC} fontSize={17} fontWeight={700} textAnchor="middle" transform={`rotate(${-(Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0]) * 180) / Math.PI})`}>{p.letter}</text>
  </Two>
);

/** Source alternative. */
export const AC = (p: Dip) => (
  <Two {...p} len={36}>
    <circle r={18} fill={BG} stroke={p.c ?? INK} strokeWidth={SW} />
    <path d="M-10 0 q5 -10 10 0 t10 0" stroke={p.c ?? INK} strokeWidth={SW} fill="none" />
  </Two>
);

export function Gnd({ at }: { at: P }) {
  const [x, y] = at;
  return <path d={`M${x} ${y} v10 M${x - 14} ${y + 10} h28 M${x - 9} ${y + 16} h18 M${x - 4} ${y + 22} h8`} stroke={INK} strokeWidth={SW} fill="none" />;
}

/** Flèche de courant posée sur un fil. */
export function I({ at, dir = "right", label, c = ACC }: { at: P; dir?: "right" | "left" | "up" | "down"; label?: ReactNode; c?: string }) {
  const rot = { right: 0, down: 90, left: 180, up: 270 }[dir];
  const [x, y] = at;
  const lp: P = dir === "up" || dir === "down" ? [x + 12, y + 5] : [x, y - 12];
  return (
    <g>
      <path d="M-8 -7 L6 0 L-8 7 Z" fill={c} transform={`translate(${x} ${y}) rotate(${rot})`} />
      {label && <T at={lp} c={c} anchor={dir === "up" || dir === "down" ? "start" : "middle"} bold>{label}</T>}
    </g>
  );
}

/** Flèche de tension, à côté d'un dipôle : de b vers a, pointe sur le + (convention française). */
export function U({ from, to, label, c = BLUE, off = 0 }: { from: P; to: P; label?: ReactNode; c?: string; off?: number }) {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const d = Math.hypot(dx, dy);
  const nx = -dy / d, ny = dx / d;
  const a: P = [from[0] + nx * off, from[1] + ny * off];
  const b: P = [to[0] + nx * off, to[1] + ny * off];
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const sg = off < 0 ? -1 : 1;
  const mid: P = [(a[0] + b[0]) / 2 + nx * 18 * sg, (a[1] + b[1]) / 2 + ny * 18 * sg + 5];
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={1.8} />
      <path d="M-10 -6 L0 0 L-10 6" stroke={c} strokeWidth={1.8} fill="none" transform={`translate(${b[0]} ${b[1]}) rotate(${ang})`} />
      {label && <T at={mid} c={c} bold>{label}</T>}
    </g>
  );
}

/** Courbe y = f(x) dessinée dans un cadre. */
export function Plot({ x, y, w, h, f, from = 0, to = 1, min = -1, max = 1, c = ACC, n = 120, dash }: { x: number; y: number; w: number; h: number; f: (t: number) => number; from?: number; to?: number; min?: number; max?: number; c?: string; n?: number; dash?: boolean }) {
  const pts: string[] = [];
  for (let k = 0; k <= n; k++) {
    const t = from + ((to - from) * k) / n;
    const v = f(t);
    pts.push(`${x + (w * k) / n},${y + h - ((v - min) / (max - min)) * h}`);
  }
  return <polyline points={pts.join(" ")} fill="none" stroke={c} strokeWidth={2.4} strokeDasharray={dash ? "6 5" : undefined} />;
}

/** Axes avec flèches. */
export function Axes({ x, y, w, h, xl, yl, zero }: { x: number; y: number; w: number; h: number; xl?: string; yl?: string; zero?: number }) {
  const z = zero ?? y + h;
  return (
    <g stroke={MUT} strokeWidth={1.6} fill="none">
      <path d={`M${x} ${y + h} V${y} M${x - 5} ${y + 8} L${x} ${y} L${x + 5} ${y + 8}`} />
      <path d={`M${x} ${z} H${x + w} M${x + w - 8} ${z - 5} L${x + w} ${z} L${x + w - 8} ${z + 5}`} />
      {xl && <text x={x + w} y={z + 20} fill={MUT} stroke="none" fontSize={13} textAnchor="end">{xl}</text>}
      {yl && <text x={x + 8} y={y + 4} fill={MUT} stroke="none" fontSize={13}>{yl}</text>}
    </g>
  );
}

export function Frame({ w, h, children, label }: { w: number; h: number; children: ReactNode; label: string }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="schema-svg">
      {children}
    </svg>
  );
}

/**
 * Transistor bipolaire centré en `at` : base à gauche (x − 30), collecteur en haut (x + 12, y − 40),
 * émetteur en bas (x + 12, y + 40). `flip` met l'émetteur en haut (pratique pour un PNP côté +).
 */
export function Q({ at, pnp, label, flip, c = INK }: { at: P; pnp?: boolean; label?: ReactNode; flip?: boolean; c?: string }) {
  const [x, y] = at;
  const s = flip ? -1 : 1;
  // Flèche sur l'émetteur : vers l'extérieur pour un NPN, vers la base pour un PNP.
  const ex0: P = [x - 10, y + 7 * s], ex1: P = [x + 12, y + 20 * s];
  const t = pnp ? 0.35 : 0.8;
  const ax = ex0[0] + (ex1[0] - ex0[0]) * t, ay = ex0[1] + (ex1[1] - ex0[1]) * t;
  const ang = (Math.atan2(ex1[1] - ex0[1], ex1[0] - ex0[0]) * 180) / Math.PI + (pnp ? 180 : 0);
  return (
    <g>
      <circle cx={x} cy={y} r={24} fill={BG} stroke={c} strokeWidth={1.4} opacity={0.9} />
      <W p={[[x - 30, y], [x - 10, y]]} c={c} />
      <line x1={x - 10} y1={y - 14} x2={x - 10} y2={y + 14} stroke={c} strokeWidth={4} />
      <W p={[[x - 10, y - 7 * s], [x + 12, y - 20 * s], [x + 12, y - 40 * s]]} c={c} />
      <W p={[ex0, ex1, [x + 12, y + 40 * s]]} c={c} />
      <path d="M0 0 l-9 -5 l0 10 Z" fill={c} transform={`translate(${ax} ${ay}) rotate(${ang})`} />
      {label && <T at={[x + 30, y + 5]} c={INK} anchor="start" bold>{label}</T>}
    </g>
  );
}

/** Transistor à effet de champ : grille à gauche (x − 30), drain en haut (x + 12, y − 40), source en bas (x + 12, y + 40). */
export function F({ at, type = "nmos", label, flip, c = INK }: { at: P; type?: "nmos" | "pmos" | "njfet" | "pjfet"; label?: ReactNode; flip?: boolean; c?: string }) {
  const [x, y] = at;
  const s = flip ? -1 : 1;
  const mos = type === "nmos" || type === "pmos";
  const n = type === "nmos" || type === "njfet";
  return (
    <g>
      <circle cx={x} cy={y} r={24} fill={BG} stroke={c} strokeWidth={1.4} opacity={0.9} />
      {mos ? (
        <>
          <W p={[[x - 30, y + 12 * s], [x - 12, y + 12 * s], [x - 12, y - 14 * s]]} c={c} />
          {[-12, 0, 12].map((dy) => <line key={dy} x1={x - 6} y1={y + dy - 4} x2={x - 6} y2={y + dy + 4} stroke={c} strokeWidth={3.4} />)}
          <W p={[[x - 6, y - 12 * s], [x + 12, y - 12 * s], [x + 12, y - 40 * s]]} c={c} />
          <W p={[[x - 6, y + 12 * s], [x + 12, y + 12 * s], [x + 12, y + 40 * s]]} c={c} />
          <W p={[[x - 6, y], [x + 12, y], [x + 12, y + 12 * s]]} c={c} />
          <path d="M0 0 l-8 -4.5 l0 9 Z" fill={c} transform={`translate(${n ? x - 5 : x + 10} ${y}) rotate(${n ? 180 : 0})`} />
        </>
      ) : (
        <>
          <line x1={x - 6} y1={y - 16} x2={x - 6} y2={y + 16} stroke={c} strokeWidth={3.4} />
          <W p={[[x - 30, y + 10 * s], [x - 6, y + 10 * s]]} c={c} />
          <path d="M0 0 l-8 -4.5 l0 9 Z" fill={c} transform={`translate(${n ? x - 8 : x - 20} ${y + 10 * s}) rotate(${n ? 0 : 180})`} />
          <W p={[[x - 6, y - 12 * s], [x + 12, y - 12 * s], [x + 12, y - 40 * s]]} c={c} />
          <W p={[[x - 6, y + 12 * s], [x + 12, y + 12 * s], [x + 12, y + 40 * s]]} c={c} />
        </>
      )}
      {label && <T at={[x + 30, y + 5]} c={INK} anchor="start" bold>{label}</T>}
    </g>
  );
}

/**
 * Amplificateur opérationnel centré en `at` : entrée − en (x − 45, y − 15), + en (x − 45, y + 15), sortie en (x + 45, y).
 * `flip` met l'entrée + en haut. `supply` dessine les deux broches d'alimentation.
 */
export function Op({ at, flip, label, supply, c = INK }: { at: P; flip?: boolean; label?: ReactNode; supply?: [ReactNode, ReactNode]; c?: string }) {
  const [x, y] = at;
  const top = flip ? "+" : "−", bot = flip ? "−" : "+";
  return (
    <g>
      <polygon points={`${x - 30},${y - 32} ${x - 30},${y + 32} ${x + 32},${y}`} fill={BG} stroke={c} strokeWidth={SW} strokeLinejoin="round" />
      <W p={[[x - 45, y - 15], [x - 30, y - 15]]} c={c} />
      <W p={[[x - 45, y + 15], [x - 30, y + 15]]} c={c} />
      <W p={[[x + 32, y], [x + 45, y]]} c={c} />
      <T at={[x - 21, y - 10]} c={c} size={16} bold>{top}</T>
      <T at={[x - 21, y + 21]} c={c} size={16} bold>{bot}</T>
      {supply && <>
        <W p={[[x, y - 16], [x, y - 34]]} c={c} /><T at={[x, y - 40]} c={MUT} size={12}>{supply[0]}</T>
        <W p={[[x, y + 16], [x, y + 34]]} c={c} /><T at={[x, y + 48]} c={MUT} size={12}>{supply[1]}</T>
      </>}
      {label && <T at={[x + 4, y + 5]} c={MUT} size={11}>{label}</T>}
    </g>
  );
}
