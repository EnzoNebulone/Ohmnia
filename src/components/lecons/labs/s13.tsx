"use client";

import { useMemo, useState } from "react";
import { Graph, LabBox, type LabProps, Readouts, Slider, Toggle, eng, useGoal } from "./kit";

const near = (x: number, t: number, tol: number) => Math.abs(x - t) <= Math.abs(t) * tol;
const nf = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });

/** Un écran d'oscilloscope : 10 divisions horizontales, 8 verticales. */
export function Scope({ traces, tdiv, vdiv, w = 460, h = 260, labels, n = 400 }: {
  traces: { f: (t: number) => number; c: string }[]; tdiv: number; vdiv: number; w?: number; h?: number; labels?: string[]; n?: number;
}) {
  const path = (f: (t: number) => number) => {
    const pts: string[] = [];
    for (let k = 0; k <= n; k++) {
      const t = (k / n) * 10 * tdiv;
      const v = f(t) / vdiv;
      const y = h / 2 - (Math.max(-4.3, Math.min(4.3, v)) / 4) * (h / 2);
      pts.push(`${((k / n) * w).toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };
  return (
    <svg viewBox={`0 0 ${w} ${h + 22}`} className="lv scope" role="img" aria-label="Écran d'oscilloscope">
      <rect x={0} y={0} width={w} height={h} rx={6} fill="#0b1410" stroke="#24412f" />
      {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={((i + 1) * w) / 10} x2={((i + 1) * w) / 10} y1={0} y2={h} stroke="#1c3326" />)}
      {Array.from({ length: 7 }, (_, i) => <line key={`h${i}`} y1={((i + 1) * h) / 8} y2={((i + 1) * h) / 8} x1={0} x2={w} stroke={i === 3 ? "#2c5a40" : "#1c3326"} />)}
      {traces.map((tr, i) => <polyline key={i} points={path(tr.f)} fill="none" stroke={tr.c} strokeWidth={2.2} />)}
      <text x={6} y={h + 16} fill="#9a9aa0" fontSize={12}>{`${eng(tdiv, "s")}/div · ${eng(vdiv, "V")}/div`}</text>
      {labels?.map((l, i) => <text key={i} x={w - 6} y={h + 16} fill={traces[i]?.c} fontSize={12} textAnchor="end" dx={-i * 90}>{l}</text>)}
    </svg>
  );
}

const TDIV = [1e-6, 2e-6, 5e-6, 1e-5, 2e-5, 5e-5, 1e-4, 2e-4, 5e-4, 1e-3, 2e-3, 5e-3, 1e-2];
const VDIV = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100];

/** Générateur sinusoïdal et oscilloscope : amplitude, fréquence, phase. */
export function LabSinus({ but, onGoal }: LabProps) {
  const [a, setA] = useState(1);
  const [f, setF] = useState(1000);
  const [ph, setPh] = useState(0);
  const [ti, setTi] = useState(9);
  const [vi, setVi] = useState(3);
  const tdiv = TDIV[ti], vdiv = VDIV[vi];
  const rms = a / Math.SQRT2;
  useGoal(
    but === "secteur" ? near(rms, 230, 0.01) && near(f, 50, 0.02)
      : but === "1ms" ? near(f, 1000, 0.02)
      : but === "1k2vpp" ? near(2 * a, 2, 0.02) && near(f, 1000, 0.02)
        : but === "phase" ? Math.abs(ph - 90) <= 3 : false, onGoal);
  return (
    <LabBox view={
      <Scope tdiv={tdiv} vdiv={vdiv} labels={["voie 1"]}
        traces={[{ f: (t) => a * Math.sin(2 * Math.PI * f * t + (ph * Math.PI) / 180), c: "#ffc700" }, ...(but === "phase" ? [{ f: (t: number) => a * Math.sin(2 * Math.PI * f * t), c: "#f2f2f2" }] : [])]} />
    }>
      <Slider label="Amplitude A (crête)" value={a} onChange={setA} min={0.01} max={400} log unit="V" />
      <Slider label="Fréquence f" value={f} onChange={setF} min={10} max={100000} log unit="Hz" />
      {but === "phase" && <Slider label="Phase" value={ph} onChange={setPh} min={-180} max={180} step={1} fmt={(x) => `${x}°`} />}
      <div className="lt">
        <button type="button" onClick={() => setTi(Math.max(0, ti - 1))}>Temps/div −</button>
        <button type="button" onClick={() => setTi(Math.min(TDIV.length - 1, ti + 1))}>Temps/div +</button>
        <button type="button" onClick={() => setVi(Math.max(0, vi - 1))}>Volts/div −</button>
        <button type="button" onClick={() => setVi(Math.min(VDIV.length - 1, vi + 1))}>Volts/div +</button>
      </div>
      <Readouts items={but === "secteur"
        ? [["Crête", eng(a, "V")], ["Efficace (crête × 0,707)", eng(rms, "V"), "acc"], ["Fréquence", eng(f, "Hz")]]
        : but === "1k2vpp" ? [["Crête", eng(a, "V")], ["Crête à crête", eng(2 * a, "V"), "acc"], ["Fréquence", eng(f, "Hz")]]
          : [["Crête à crête", eng(2 * a, "V")], ["Fréquence", eng(f, "Hz")], ["Période 1/f", eng(1 / f, "s"), but === "1ms" ? "acc" : undefined]]} />
    </LabBox>
  );
}

/** Décibels : rapport d'amplitudes, rapport de puissances. */
export function LabDecibels({ but, onGoal }: LabProps) {
  const [db, setDb] = useState(0);
  const ra = 10 ** (db / 20), rp = 10 ** (db / 10);
  const target = but === "-3" ? -3 : but === "6" ? 6 : but === "-20" ? -20 : but === "40" ? 40 : null;
  useGoal(target !== null && Math.abs(db - target) <= 0.25, onGoal);
  return (
    <LabBox view={
      <Scope tdiv={2e-4} vdiv={0.5} labels={["référence", "signal"]}
        traces={[{ f: (t) => Math.sin(2 * Math.PI * 1000 * t), c: "#f2f2f2" }, { f: (t) => Math.min(9, ra) * Math.sin(2 * Math.PI * 1000 * t), c: "#ffc700" }]} />
    }>
      <Slider label="Gain en dB" value={db} onChange={setDb} min={-40} max={40} step={0.1} fmt={(x) => `${x > 0 ? "+" : ""}${nf(x, 1)} dB`} />
      <Readouts items={[["Rapport d'amplitudes", `× ${nf(ra, 3)}`, "acc"], ["Rapport de puissances", `× ${nf(rp, 3)}`], ["Repères", "× 2 = +6 dB · × 10 = +20 dB"]]} />
    </LabBox>
  );
}

type Forme = "sinus" | "triangle" | "carre" | "dent" | "impulsions" | "bruit";

/** Les formes d'onde courantes, et leurs valeurs crête, efficace et moyenne. */
export function LabFormes({ but, onGoal }: LabProps) {
  const [forme, setForme] = useState<Forme>("sinus");
  const [duty, setDuty] = useState(50);
  const [seen, setSeen] = useState<Set<Forme>>(() => new Set(["sinus"]));
  const noise = useMemo(() => Array.from({ length: 401 }, (_, i) => {
    let s = 0;
    for (let k = 1; k <= 6; k++) s += Math.sin(i * 12.9898 * k + k * 78.233) * 43758.5453 % 1;
    return s / 2.2;
  }), []);
  const A = 2, f = 1000;
  const wave = (t: number) => {
    const x = (t * f) % 1;
    switch (forme) {
      case "sinus": return A * Math.sin(2 * Math.PI * x);
      case "triangle": return A * (x < 0.5 ? 4 * x - 1 : 3 - 4 * x);
      case "carre": return x < 0.5 ? A : -A;
      case "dent": return A * (2 * x - 1);
      case "impulsions": return x < duty / 100 ? A : 0;
      case "bruit": return noise[Math.floor((t / 5e-3) * 400) % 401] * 0.8;
    }
  };
  const rms = { sinus: A / Math.SQRT2, triangle: A / Math.sqrt(3), carre: A, dent: A / Math.sqrt(3), impulsions: A * Math.sqrt(duty / 100), bruit: NaN }[forme];
  const pick = (v: Forme) => { setForme(v); setSeen((s) => new Set(s).add(v)); };
  useGoal(but === "toutes" ? seen.size >= 6 : but === "duty25" ? forme === "impulsions" && Math.abs(duty - 25) < 1 : false, onGoal);
  return (
    <LabBox view={<Scope tdiv={5e-4} vdiv={1} traces={[{ f: wave, c: "#ffc700" }]} labels={["1 kHz"]} />}>
      <Toggle items={[["sinus", "Sinus"], ["triangle", "Triangle"], ["carre", "Carré"], ["dent", "Dent de scie"], ["impulsions", "Impulsions"], ["bruit", "Bruit"]]} value={forme} onPick={pick} />
      {forme === "impulsions" && <Slider label="Rapport cyclique" value={duty} onChange={setDuty} min={5} max={95} step={1} fmt={(x) => `${x} %`} />}
      <Readouts items={[["Crête", forme === "bruit" ? "aléatoire" : `${A} V`], ["Efficace", Number.isNaN(rms) ? "selon la bande" : `${nf(rms)} V`, "acc"], forme === "impulsions" ? ["Moyenne", `${nf((A * duty) / 100)} V`] : ["Efficace / crête", Number.isNaN(rms) ? "—" : nf(rms / A, 2)]]} />
    </LabBox>
  );
}

/** Une entrée logique CMOS alimentée en 3,3 V : BAS garanti sous 0,8 V, HAUT garanti au-dessus de 2 V, entre les deux on ne sait pas. */
export function LabLogique({ but, onGoal }: LabProps) {
  const [v, setV] = useState(0.3);
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const etat = (x: number) => (x >= 2 ? "H" : x <= 0.8 ? "L" : "?");
  const e = etat(v);
  const set = (x: number) => { setV(x); setSeen((s) => new Set(s).add(etat(x))); };
  useGoal(but === "seuil" ? seen.has("H") && seen.has("L") : false, onGoal);
  return (
    <LabBox view={
      <Graph h={200} x={[0, 3.3]} y={[0, 3.3]} xl="tension d'entrée (V)" yl="sortie (V)"
        curves={[{ f: (x) => (x >= 2 ? 3.3 : x <= 0.8 ? 0 : 1.65), c: "#ffc700", n: 400 }]} points={[{ at: [v, e === "H" ? 3.3 : e === "L" ? 0 : 1.65], c: "#ff5a4a", label: e === "H" ? "HAUT (1)" : e === "L" ? "BAS (0)" : "zone interdite" }]}
        marks={[{ x: 0.8, c: "#f2f2f2", label: "VIL 0,8 V" }, { x: 2, c: "#f2f2f2", label: "VIH 2 V" }]} />
    }>
      <Slider label="Tension d'entrée" value={v} onChange={set} min={0} max={3.3} step={0.05} fmt={(x) => `${nf(x)} V`} />
      <Readouts items={[["État lu", e === "H" ? "HAUT = 1" : e === "L" ? "BAS = 0" : "indéterminé", "acc"], ["Entrée garantie", "BAS ≤ 0,8 V · HAUT ≥ 2 V"], ["Marge", e === "H" ? `${nf(v - 2)} V au-dessus de VIH` : e === "L" ? `${nf(0.8 - v)} V sous VIL` : "aucune"]]} />
    </LabBox>
  );
}
