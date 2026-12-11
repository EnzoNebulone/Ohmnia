"use client";

import { ROWS, holesOf, parseHole, railHasHole, type HoleId, type Part } from "@/engine/breadboard";
import { colorBands } from "@/engine/e12";
import { LEDS } from "@/engine/leds";
import { MONTAGES } from "@/content/niveau-1/montages";
import { SOLUTIONS } from "@/content/corrections/montages";

/** Pas entre deux trous de la vignette. */
const P = 14;
/** Rang vertical de chaque rangée : rails du haut, a à e, tranchée, f à j, rails du bas. */
const Y: Record<string, number> = { "T+": 0, "T-": 1, a: 3, b: 4, c: 5, d: 6, e: 7, f: 9, g: 10, h: 11, i: 12, j: 13, "B-": 15, "B+": 16 };

function xy(h: HoleId): [number, number] | null {
  const p = parseHole(h);
  if (!p) return null;
  return [p.col * P, (Y[p.rail ?? p.row!] ?? 0) * P + P];
}

const LEG = "#9a9aa0";

/** Le corps d'une pièce à deux pattes, dessiné au milieu, dans l'axe des pattes. */
function Body({ p, len }: { p: Part; len: number }) {
  const w = Math.min(len - 6, 26);
  if (p.kind === "resistor" && !p.role) {
    let bands: string[] = [];
    try { bands = colorBands(p.ohms ?? 1000); } catch { bands = []; }
    return (
      <g>
        <rect x={-w / 2} y={-4.5} width={w} height={9} rx={4} fill="#d9c49a" />
        {bands.map((c, i) => <rect key={i} x={-w / 2 + 4 + i * ((w - 8) / 4)} y={-4.5} width={2.4} height={9} fill={c} />)}
      </g>
    );
  }
  if (p.kind === "led") return <circle r={6} fill={LEDS[p.color ?? "rouge"].hex} stroke="#0f0f10" strokeWidth={1} />;
  if (p.kind === "capacitor") return (p.farads ?? 0) >= 1e-6
    ? <g><circle r={7} fill="#2a2a2e" stroke="#ffc700" strokeWidth={1.2} /><rect x={3} y={-6} width={2} height={12} fill="#9a9aa0" /></g>
    : <ellipse rx={6} ry={4.5} fill="#d6a33b" />;
  if (p.kind === "diode") return <g><rect x={-w / 2} y={-3.5} width={w} height={7} rx={2} fill={p.zener ? "#b5552f" : "#1f1f22"} stroke="#555" strokeWidth={0.8} /><rect x={w / 2 - 5} y={-3.5} width={2.4} height={7} fill="#cfcfd4" /></g>;
  if (p.kind === "inductor") return <rect x={-w / 2} y={-5} width={w} height={10} rx={5} fill="#3f6b45" />;
  if (p.role === "lampe") return <circle r={7} fill="#ffe38a" stroke="#9a9aa0" strokeWidth={1.2} />;
  if (p.role === "moteur") return <circle r={8} fill="#55555b" stroke="#9a9aa0" strokeWidth={1.2} />;
  if (p.role === "buzzer" || p.role === "ecouteur") return <circle r={7} fill="#1f1f22" stroke="#9a9aa0" strokeWidth={1.2} />;
  if (p.role === "ctn" || p.role === "ldr") return <circle r={5.5} fill={p.role === "ldr" ? "#c9762e" : "#3a3a40"} />;
  if (p.role === "fusible") return <rect x={-w / 2} y={-4} width={w} height={8} rx={3} fill="#cfd8d8" opacity={0.8} />;
  if (p.role === "inter") return <rect x={-8} y={-5} width={16} height={10} rx={2} fill="#1f1f22" stroke="#ffc700" strokeWidth={1} />;
  return <rect x={-w / 2} y={-4} width={w} height={8} rx={3} fill="#3a3a40" />;
}

function PartMini({ p }: { p: Part }) {
  const pts = holesOf(p).map(xy).filter((q): q is [number, number] => !!q);
  if (pts.length < 2) return null;
  if (p.kind === "wire") {
    const [[x1, y1], [x2, y2]] = pts;
    return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={p.wire ?? "#ffc700"} strokeWidth={3.2} strokeLinecap="round" />;
  }
  if (pts.length > 3) {
    // Boîtier DIP à cheval sur la tranchée : AOP ou relais.
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const x0 = Math.min(...xs) - 5, x1 = Math.max(...xs) + 5, y0 = Math.min(...ys) - 3, y1 = Math.max(...ys) + 3;
    return (
      <g>
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={3} fill={p.kind === "relay" ? "#2c2c30" : "#1a1a1c"} stroke="#55555b" strokeWidth={1} />
        <circle cx={x0 + 5} cy={y1 - 5} r={1.8} fill="#55555b" />
      </g>
    );
  }
  if (pts.length === 3) {
    // Trois pattes voisines : transistor, potentiomètre, inverseur.
    const [a, m, b] = pts;
    const cx = m[0], cy = m[1] - 9;
    const big = p.role === "pot";
    return (
      <g>
        {[a, m, b].map((q, i) => <line key={i} x1={q[0]} y1={q[1]} x2={cx + (q[0] - cx) * 0.5} y2={cy + 4} stroke={LEG} strokeWidth={1.4} />)}
        {big ? <circle cx={cx} cy={cy} r={9} fill="#3a3a40" stroke="#9a9aa0" strokeWidth={1} />
          : <path d={`M ${cx - 9} ${cy + 4} L ${cx + 9} ${cy + 4} L ${cx + 9} ${cy - 2} A 9 7 0 0 0 ${cx - 9} ${cy - 2} Z`} fill={p.fet || p.fetModel ? "#26262a" : "#1f1f22"} stroke="#55555b" strokeWidth={1} />}
      </g>
    );
  }
  const [[x1, y1], [x2, y2]] = pts;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={LEG} strokeWidth={1.4} />
      <g transform={`translate(${cx} ${cy}) rotate(${ang})`}><Body p={p} len={len} /></g>
    </g>
  );
}

/** La plaque d'essai vue de dessus, recadrée sur les colonnes utilisées, avec les pièces du montage réussi. */
export function PlaqueMini({ parts }: { parts: Part[] }) {
  const used = parts.flatMap(holesOf).map((h) => parseHole(h)?.col ?? 0).filter((c) => c > 0);
  const cols = used.length ? used : [1, 26];
  // Au moins 26 colonnes, centrées sur le montage : la vignette garde la forme de la carte.
  let c0 = Math.max(1, Math.min(...cols) - 2), c1 = Math.min(40, Math.max(...cols) + 2);
  while (c1 - c0 < 25 && (c0 > 1 || c1 < 40)) { if (c0 > 1) c0--; if (c1 - c0 < 25 && c1 < 40) c1++; }
  const x0 = c0 * P - P, w = (c1 - c0 + 2) * P, h = 18 * P;
  const range = Array.from({ length: c1 - c0 + 1 }, (_, i) => c0 + i);
  return (
    <svg viewBox={`${x0} 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet" className="mini-plaque" aria-hidden="true">
      <rect x={x0} y={2} width={w} height={h - 4} rx={10} fill="#e9e5da" />
      <rect x={x0 + 4} y={8 * P + P - 3} width={w - 8} height={6} rx={2} fill="#d3cec0" />
      {(["T+", "T-", "B-", "B+"] as const).map((r) => (
        <line key={r} x1={x0 + 8} x2={x0 + w - 8} y1={Y[r] * P + P + (r.endsWith("+") ? (r[0] === "T" ? -6 : 6) : r[0] === "T" ? 6 : -6)} y2={Y[r] * P + P + (r.endsWith("+") ? (r[0] === "T" ? -6 : 6) : r[0] === "T" ? 6 : -6)} stroke={r.endsWith("+") ? "#d33" : "#333"} strokeWidth={1.4} />
      ))}
      {range.flatMap((c) => [
        ...ROWS.map((r) => <rect key={`${r}${c}`} x={c * P - 2} y={Y[r] * P + P - 2} width={4} height={4} rx={1} fill="#4a4740" />),
        ...(railHasHole(c) ? (["T+", "T-", "B-", "B+"] as const).map((r) => <rect key={`${r}${c}`} x={c * P - 2} y={Y[r] * P + P - 2} width={4} height={4} rx={1} fill="#4a4740" />) : []),
      ])}
      {parts.filter((p) => p.kind !== "wire").map((p) => <PartMini key={p.id} p={p} />)}
      {parts.filter((p) => p.kind === "wire").map((p) => <PartMini key={p.id} p={p} />)}
    </svg>
  );
}

const FINAL = new Map<string, Part[] | null>();
/** La plaque d'un montage une fois réussi : ses pièces de départ, puis chaque étape de la correction. */
function finalParts(id: string): Part[] | null {
  if (!FINAL.has(id)) {
    const m = MONTAGES.find((x) => x.id === id);
    let parts: Part[] | null = null;
    try {
      if (m && SOLUTIONS[id]) {
        parts = m.start.map((p) => ({ ...p }));
        for (const s of SOLUTIONS[id]) if (s.parts) parts = s.parts(parts);
      }
    } catch { parts = null; }
    FINAL.set(id, parts);
  }
  return FINAL.get(id)!;
}

/** La vignette d'un montage : la plaque câblée, floutée tant que le montage n'est pas réussi, nette ensuite. */
export function MontageVisual({ id, stars }: { id: string; stars: number }) {
  const parts = finalParts(id);
  if (!parts) return null;
  const done = stars >= 1;
  return (
    <span className={`card-sch card-plaque${done ? " is-done" : ""}`}>
      <PlaqueMini parts={parts} />
    </span>
  );
}
