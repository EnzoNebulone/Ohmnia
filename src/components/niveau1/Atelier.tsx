"use client";

import { formatMilliamps, type MeterMode } from "../Bench";
import { readBench, type BenchConfig } from "@/engine/bench";
import { E12 } from "@/engine/e12";
import { LEDS, LED_COLORS, type LedColor } from "@/engine/leds";
import { ResistorPicker, Seg, fr } from "./ui";

export interface AtelierState {
  volts: number;
  ledColor: LedColor;
  ledCount: 1 | 2 | 3;
  ri: number;
  noR: boolean;
  reversed: boolean;
  closed: boolean;
  mode: MeterMode;
  burnt: boolean;
  peak: number;
}

const SOURCES = [
  { v: 3, n: "2 piles AA · 3 V" },
  { v: 5, n: "USB · 5 V" },
  { v: 9, n: "Pile · 9 V" },
  { v: 12, n: "Bloc · 12 V" },
];

export function Atelier({ s, set }: { s: AtelierState; set: React.Dispatch<React.SetStateAction<AtelierState>> }) {
  const patch = (p: Partial<AtelierState>) => set((a) => ({ ...a, ...p }));
  const cfg: BenchConfig = { volts: s.volts, ledColor: s.ledColor, ledCount: s.ledCount, ohms: s.noR ? null : E12[s.ri], reversed: s.reversed, closed: true };
  const r = readBench(cfg);
  const led = LEDS[s.ledColor];
  const vf = led.forwardVolts * s.ledCount;
  const R = s.noR ? 0 : E12[s.ri];
  const ma = r.current * 1000;
  let status: [string, string];
  if (s.burnt) status = ["bad", `LED grillée (${formatMilliamps(s.peak)} au moment du claquage). Remplace-la.`];
  else if (!s.closed) status = ["warn", "Interrupteur ouvert : aucun courant."];
  else if (s.reversed) status = ["bad", "LED montée à l'envers : la jonction bloque, aucun courant."];
  else if (!r.lit) status = ["warn", `Courant trop faible : la LED reste éteinte. La source doit dépasser ${fr(vf, 1)} V.`];
  else if (r.overloaded) status = ["bad", `Résistance surchargée : ${fr(r.resistorPower * 1000)} mW pour 250 mW maximum.`];
  else if (ma > 20) status = ["warn", `${formatMilliamps(r.current)} : au-delà de 20 mA, la LED chauffe et vieillit vite.`];
  else status = ["ok", `Fonctionnement correct : ${formatMilliamps(r.current)}.`];

  return (
    <>
      <h2>Atelier libre</h2>
      <p className="muted">Tout est recalculé en direct. Essaie de faire griller la LED pour voir.</p>
      <div className="ctl"><span className="lab">Source</span><Seg items={SOURCES.map((x) => [x.v, x.n])} value={s.volts} onPick={(v) => patch({ volts: v })} /></div>
      <div className="ctl"><span className="lab">LED</span><Seg items={LED_COLORS.map((c) => [c, LEDS[c].name])} value={s.ledColor} onPick={(v) => patch({ ledColor: v })} /></div>
      <div className="ctl"><span className="lab">LED en série</span><Seg items={[[1, "1"], [2, "2"], [3, "3"]]} value={s.ledCount} onPick={(v) => patch({ ledCount: v as 1 | 2 | 3 })} /></div>
      <ResistorPicker ri={s.ri} disabled={s.noR} onChange={(ri) => patch({ ri })} />
      <div className="ctl seg">
        <button aria-pressed={s.noR} onClick={() => patch({ noR: !s.noR })}>Sans résistance</button>
        <button aria-pressed={s.reversed} onClick={() => patch({ reversed: !s.reversed })}>Retourner la LED</button>
        <button aria-pressed={s.closed} onClick={() => patch({ closed: !s.closed })}>Interrupteur {s.closed ? "fermé" : "ouvert"}</button>
        {s.burnt && <button className="btn pri" onClick={() => patch({ burnt: false, peak: 0 })}>Remplacer la LED</button>}
      </div>
      <div className="ctl"><span className="lab">Multimètre</span><Seg items={[["A", "Courant"], ["VR", "Tension R"], ["VL", "Tension LED"]]} value={s.mode} onPick={(v) => patch({ mode: v })} /></div>
      <div className="calc">
        <div>I = (U − Uf) / R = ({s.volts} − {s.ledCount > 1 ? `${s.ledCount} × ` : ""}{fr(led.forwardVolts, 1)}) / {R} ≈ <b>{formatMilliamps(Math.max(0, s.volts - vf) / Math.max(R, 1))}</b></div>
        <div>P<sub>R</sub> = R × I² = <b>{fr(r.resistorPower * 1000)} mW</b> (limite 250 mW)</div>
      </div>
      <div className={`st ${status[0]}`}>{status[1]}</div>
    </>
  );
}
