"use client";

import { E12, colorBands, formatOhms } from "@/engine/e12";

export const fr = (x: number, d = 0) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });

export function Seg<T extends string | number>({ items, value, onPick }: { items: [T, string][]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="seg">
      {items.map(([v, t]) => (
        <button key={String(v)} aria-pressed={v === value} onClick={() => onPick(v)}>{t}</button>
      ))}
    </div>
  );
}

export function ResistorPicker({ ri, onChange, disabled }: { ri: number; onChange: (ri: number) => void; disabled?: boolean }) {
  return (
    <div className="ctl">
      <label className="lab" htmlFor="r">Résistance (série E12, 0,25 W)</label>
      <div className="rrow">
        <input type="range" id="r" min={0} max={E12.length - 1} value={ri} disabled={disabled} onChange={(e) => onChange(+e.target.value)} />
        <span className="rval">{formatOhms(E12[ri])}</span>
      </div>
      <div className="code">{colorBands(E12[ri]).map((c, i) => <i key={i} style={{ background: c }} />)}</div>
    </div>
  );
}

export const Stars = ({ n }: { n: number }) => (
  <span className="stars" aria-label={`${n} étoile${n > 1 ? "s" : ""} sur 3`}>{"★".repeat(n)}<s>{"★".repeat(3 - n)}</s></span>
);

/** Texte avec passages **en gras**. */
export function Rich({ text }: { text: string }) {
  return <>{text.split("**").map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</>;
}
