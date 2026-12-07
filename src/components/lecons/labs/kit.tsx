"use client";

import { type ReactNode, useEffect, useRef } from "react";

export interface LabProps { but?: string; onGoal: () => void }

/** Appelle onGoal la première fois que la condition devient vraie. */
export function useGoal(ok: boolean, onGoal: () => void) {
  const done = useRef(false);
  useEffect(() => {
    if (ok && !done.current) { done.current = true; onGoal(); }
  }, [ok, onGoal]);
}

const PREF: [number, string][] = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];

/** Écriture ingénieur : 4700 Ω → « 4,7 kΩ », 0,0032 A → « 3,2 mA ». */
export function eng(x: number, unit: string, digits = 3): string {
  if (!Number.isFinite(x)) return "∞";
  if (x === 0) return `0 ${unit}`;
  const a = Math.abs(x);
  const [m, p] = PREF.find(([m]) => a >= m * 0.9995) ?? PREF[PREF.length - 1];
  const v = x / m;
  const d = Math.max(0, digits - 1 - Math.floor(Math.log10(Math.abs(v) + 1e-12)));
  return `${v.toLocaleString("fr-FR", { maximumFractionDigits: Math.min(d, 3) })} ${p}${unit}`;
}

/** Curseur linéaire ou logarithmique avec sa valeur affichée. */
export function Slider({ label, value, onChange, min, max, step, log, unit, fmt, disabled }: {
  label: ReactNode; value: number; onChange: (v: number) => void; min: number; max: number;
  step?: number; log?: boolean; unit?: string; fmt?: (v: number) => string; disabled?: boolean;
}) {
  const N = 400;
  const toPos = (v: number) => (log ? (Math.log(v / min) / Math.log(max / min)) * N : v);
  const fromPos = (p: number) => {
    if (!log) return p;
    const v = min * (max / min) ** (p / N);
    const e = 10 ** Math.floor(Math.log10(v) - 1);
    return Math.round(v / e) * e;
  };
  return (
    <label className="ls">
      <span className="ls-l">{label}</span>
      <input type="range" disabled={disabled}
        min={log ? 0 : min} max={log ? N : max} step={log ? 1 : step ?? (max - min) / 100}
        value={toPos(value)} onChange={(e) => onChange(fromPos(+e.target.value))} />
      <b className="ls-v">{fmt ? fmt(value) : eng(value, unit ?? "")}</b>
    </label>
  );
}

/** Curseur sur une liste de valeurs (série E12, calibres…). */
export function Pick({ label, values, value, onChange, fmt }: { label: ReactNode; values: number[]; value: number; onChange: (v: number) => void; fmt: (v: number) => string }) {
  const i = Math.max(0, values.indexOf(value));
  return (
    <label className="ls">
      <span className="ls-l">{label}</span>
      <input type="range" min={0} max={values.length - 1} step={1} value={i} onChange={(e) => onChange(values[+e.target.value])} />
      <b className="ls-v">{fmt(value)}</b>
    </label>
  );
}

export function Toggle<T extends string>({ items, value, onPick }: { items: [T, string][]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="lt" role="group">
      {items.map(([v, t]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onPick(v)}>{t}</button>)}
    </div>
  );
}

/** Les mesures affichées sous le circuit. */
export function Readouts({ items }: { items: [ReactNode, ReactNode, ("ok" | "bad" | "acc")?][] }) {
  return (
    <div className="lr">
      {items.map(([k, v, tone], i) => <div key={i} className={tone ?? ""}><span>{k}</span><b>{v}</b></div>)}
    </div>
  );
}

export function LabBox({ view, children }: { view: ReactNode; children: ReactNode }) {
  return (
    <div className="lb">
      <div className="lb-view">{view}</div>
      <div className="lb-ctl">{children}</div>
    </div>
  );
}

/** Un graphe simple : axes, grille légère, courbes et points. */
export function Graph({ w = 420, h = 220, x, y, curves, points, xl, yl, marks }: {
  w?: number; h?: number;
  x: [number, number, ("log" | "lin")?]; y: [number, number, ("log" | "lin")?];
  curves: { f: (t: number) => number; c: string; dash?: boolean; n?: number }[];
  points?: { at: [number, number]; c: string; label?: string }[];
  marks?: { x?: number; y?: number; c: string; label?: string }[];
  xl?: string; yl?: string;
}) {
  const L = 46, R = 12, T = 24, B = 30;
  const pw = w - L - R, ph = h - T - B;
  const sx = (v: number) => {
    const [a, b, k] = x;
    return L + (k === "log" ? Math.log(v / a) / Math.log(b / a) : (v - a) / (b - a)) * pw;
  };
  const sy = (v: number) => {
    const [a, b, k] = y;
    const t = k === "log" ? Math.log(Math.max(v, a * 1e-3) / a) / Math.log(b / a) : (v - a) / (b - a);
    return T + ph - Math.max(-0.05, Math.min(1.05, t)) * ph;
  };
  const inv = (t: number) => {
    const [a, b, k] = x;
    return k === "log" ? a * (b / a) ** t : a + (b - a) * t;
  };
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="lg" role="img" aria-label="Graphe">
      <rect x={L} y={T} width={pw} height={ph} fill="#141416" stroke="#2e2e33" />
      {[0.25, 0.5, 0.75].map((t) => <line key={t} x1={L + t * pw} x2={L + t * pw} y1={T} y2={T + ph} stroke="#2e2e33" />)}
      {[0.25, 0.5, 0.75].map((t) => <line key={t} y1={T + t * ph} y2={T + t * ph} x1={L} x2={L + pw} stroke="#2e2e33" />)}
      <clipPath id="lgc"><rect x={L} y={T - 2} width={pw} height={ph + 4} /></clipPath>
      <g clipPath="url(#lgc)">
        {curves.map((c, i) => {
          const n = c.n ?? 200;
          const pts: string[] = [];
          for (let k = 0; k <= n; k++) {
            const v = inv(k / n);
            const yv = c.f(v);
            if (Number.isFinite(yv)) pts.push(`${sx(v).toFixed(1)},${sy(yv).toFixed(1)}`);
          }
          return <polyline key={i} points={pts.join(" ")} fill="none" stroke={c.c} strokeWidth={2.2} strokeDasharray={c.dash ? "6 5" : undefined} />;
        })}
        {marks?.map((m, i) => m.x !== undefined
          ? <line key={i} x1={sx(m.x)} x2={sx(m.x)} y1={T} y2={T + ph} stroke={m.c} strokeDasharray="4 4" />
          : <line key={i} y1={sy(m.y!)} y2={sy(m.y!)} x1={L} x2={L + pw} stroke={m.c} strokeDasharray="4 4" />)}
        {points?.map((p, i) => <circle key={i} cx={sx(p.at[0])} cy={sy(p.at[1])} r={5} fill={p.c} stroke="#0f0f10" strokeWidth={2} />)}
      </g>
      {marks?.filter((m) => m.label).map((m, i) => m.x !== undefined
        ? <text key={i} x={sx(m.x) + 4} y={T + 12} fill={m.c} fontSize={11}>{m.label}</text>
        : <text key={i} x={L + pw - 4} y={sy(m.y!) - 4} fill={m.c} fontSize={11} textAnchor="end">{m.label}</text>)}
      {points?.filter((p) => p.label).map((p, i) => <text key={i} x={sx(p.at[0]) + 8} y={sy(p.at[1]) - 8} fill={p.c} fontSize={12} fontWeight={700}>{p.label}</text>)}
      {xl && <text x={L + pw} y={h - 6} fill="#9a9aa0" fontSize={12} textAnchor="end">{xl}</text>}
      {yl && <text x={L + 4} y={T - 8} fill="#9a9aa0" fontSize={12}>{yl}</text>}
      <text x={L} y={h - 6} fill="#9a9aa0" fontSize={11}>{fmtAxis(x[0])}</text>
      <text x={L + pw / 2} y={h - 6} fill="#9a9aa0" fontSize={11} textAnchor="middle">{fmtAxis(inv(0.5))}</text>
      <text x={L - 4} y={T + ph} fill="#9a9aa0" fontSize={11} textAnchor="end">{fmtAxis(y[0])}</text>
      <text x={L - 4} y={T + 10} fill="#9a9aa0" fontSize={11} textAnchor="end">{fmtAxis(y[1])}</text>
    </svg>
  );
}

function fmtAxis(v: number): string {
  const a = Math.abs(v);
  if (a >= 1e6) return `${+(v / 1e6).toPrecision(2)}M`;
  if (a >= 1e3) return `${+(v / 1e3).toPrecision(2)}k`;
  if (a !== 0 && a < 0.01) return v.toExponential(0);
  return (+v.toPrecision(2)).toLocaleString("fr-FR");
}
