"use client";

import { useState } from "react";
import { C as Cap, Bat, INK, MUT, R, T, W } from "../../schemas/parts";
import { Graph, LabBox, type LabProps, Pick, Readouts, Slider, Toggle, eng, useGoal } from "./kit";
import { Scope } from "./s13";

const near = (x: number, t: number, tol: number) => Math.abs(x - t) <= Math.abs(t) * tol;
const nf = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
const RS = [100, 220, 470, 1000, 2200, 4700, 10000, 22000, 47000, 100000, 220000, 470000, 1000000];
const CS = [1e-9, 2.2e-9, 4.7e-9, 10e-9, 22e-9, 47e-9, 100e-9, 220e-9, 470e-9, 1e-6, 2.2e-6, 4.7e-6, 10e-6, 22e-6, 47e-6, 100e-6];

/** Charge et décharge d'un condensateur à travers une résistance, avec un curseur de temps. */
export function LabRC({ but, onGoal }: LabProps) {
  const [r, setR] = useState(1000);
  const [c, setC] = useState(1e-6);
  const [mode, setMode] = useState<"charge" | "decharge">("charge");
  const tau = r * c;
  const [k, setK] = useState(0.5);
  const tmax = 5 * tau;
  const t = k * tmax;
  const vf = 10;
  const v = (x: number) => (mode === "charge" ? vf * (1 - Math.exp(-x / tau)) : vf * Math.exp(-x / tau));
  useGoal(
    but === "tau" ? mode === "charge" && Math.abs(k - 0.2) <= 0.006
      : but === "1ms" ? near(tau, 1e-3, 0.001)
        : but === "90" ? mode === "charge" && Math.abs(v(t) - 9) <= 0.1 : false, onGoal);
  return (
    <LabBox view={
      <div className="lv2">
        <svg viewBox="0 0 420 130" className="lv">
          <W p={[[60, 25], [150, 25]]} /><W p={[[250, 25], [320, 25], [320, 50]]} /><W p={[[60, 115], [320, 115], [320, 90]]} />
          <W p={[[60, 25], [60, 45]]} /><W p={[[60, 95], [60, 115]]} />
          <Bat a={[60, 95]} b={[60, 45]} label={mode === "charge" ? "10 V" : "0 V"} labelSide={1} />
          <R a={[150, 25]} b={[250, 25]} label={eng(r, "Ω")} />
          <Cap a={[320, 50]} b={[320, 90]} label={eng(c, "F")} labelSide={-1} />
          <T at={[200, 72]} c="#ffc700" bold>{`τ = RC = ${eng(tau, "s")}`}</T>
        </svg>
        <Graph h={170} x={[0, tmax]} y={[0, 10]} xl="temps" yl="V condensateur (V)"
          curves={[{ f: v, c: "#ffc700" }]} points={[{ at: [t, v(t)], c: "#ff5a4a", label: `${nf(v(t))} V` }]}
          marks={[{ x: tau, c: "#5b8cff", label: "t = RC" }, { y: mode === "charge" ? 6.32 : 3.68, c: "#4fd685", label: mode === "charge" ? "63 %" : "37 %" }]} />
      </div>
    }>
      <Toggle items={[["charge", "Charge (0 → 10 V)"], ["decharge", "Décharge (10 → 0 V)"]]} value={mode} onPick={setMode} />
      <Pick label="R" values={RS} value={r} onChange={setR} fmt={(x) => eng(x, "Ω")} />
      <Pick label="C" values={CS} value={c} onChange={setC} fmt={(x) => eng(x, "F")} />
      <Slider label="Curseur de temps" value={k} onChange={setK} min={0} max={1} step={0.002} fmt={() => eng(t, "s")} />
      <Readouts items={[["τ = RC", eng(tau, "s"), "acc"], ["t / τ", nf(t / tau)], ["V(t)", `${nf(v(t))} V`]]} />
    </LabBox>
  );
}

/** Un carré à travers un RC : sortie sur C (intégrateur) ou sur R (dérivateur). */
export function LabRCCarre({ but, onGoal }: LabProps) {
  const [r, setR] = useState(10000);
  const [c, setC] = useState(10e-9);
  const [sortie, setSortie] = useState<"C" | "R">(but === "derive" ? "R" : "C");
  const f = 1000, T0 = 1 / f, tau = r * c;
  // Régime établi d'un RC attaqué par un carré ±1 V.
  const vc = (t: number) => {
    const x = t % T0, h = T0 / 2;
    const e = Math.exp(-h / tau);
    const v0 = -(1 - e) / (1 + e);
    return x < h ? 1 + (v0 - 1) * Math.exp(-x / tau) : -1 + (-v0 + 1) * Math.exp(-(x - h) / tau);
  };
  const vin = (t: number) => ((t % T0) < T0 / 2 ? 1 : -1);
  const out = (t: number) => (sortie === "C" ? vc(t) : vin(t) - vc(t));
  const ratio = tau / T0;
  useGoal(
    but === "integre" ? sortie === "C" && ratio >= 2
      : but === "derive" ? sortie === "R" && ratio <= 0.02
        : false, onGoal);
  return (
    <LabBox view={
      <Scope tdiv={2e-4} vdiv={0.5} labels={["entrée", "sortie"]}
        traces={[{ f: (t) => vin(t) * 1.5, c: "#5b8cff" }, { f: (t) => out(t) * 1.5, c: "#ffc700" }]} />
    }>
      <Toggle items={[["C", "Sortie sur C (intégrateur)"], ["R", "Sortie sur R (dérivateur)"]]} value={sortie} onPick={setSortie} />
      <Pick label="R" values={RS} value={r} onChange={setR} fmt={(x) => eng(x, "Ω")} />
      <Pick label="C" values={CS} value={c} onChange={setC} fmt={(x) => eng(x, "F")} />
      <Readouts items={[["Période du carré", "1 ms"], ["τ = RC", eng(tau, "s"), "acc"], ["τ / période", nf(ratio, 3)]]} />
    </LabBox>
  );
}

/** L'arrêt automatique de la radio : comparateur, référence réglable, décharge de C1 dans R2. Cible : 2 minutes. */
export function LabMinuterie({ but, onGoal }: LabProps) {
  const [r2, setR2] = useState(1e6);
  const [c1, setC1] = useState(10e-6);
  const [ref, setRef] = useState(0.5);
  const tau = r2 * c1;
  const duree = tau * Math.log(1 / ref);
  useGoal(but === "veille" ? near(duree, 120, 0.04) : false, onGoal);
  const tmax = Math.max(180, duree * 1.4);
  return (
    <LabBox view={
      <div className="lv2">
        <svg viewBox="0 0 420 70" className="lv">
          <T at={[210, 26]} c={INK} bold size={16}>{`Bouton « veille » → C1 chargé à 5 V → décharge dans R2`}</T>
          <T at={[210, 52]} c={MUT}>{`Radio allumée tant que V(C1) > Vréf = ${nf(5 * ref)} V`}</T>
        </svg>
        <Graph h={190} x={[0, tmax]} y={[0, 5.2]} xl="temps (s)" yl="V(C1) et sortie"
          curves={[{ f: (t) => 5 * Math.exp(-t / tau), c: "#ffc700" }, { f: (t) => (t < duree ? 5 : 0), c: "#4fd685", dash: true, n: 400 }]}
          marks={[{ y: 5 * ref, c: "#5b8cff", label: "Vréf" }, { x: 120, c: "#ff5a4a", label: "2 min" }]} />
      </div>
    }>
      <Pick label="R2" values={[1e5, 2.2e5, 4.7e5, 1e6, 2.2e6, 3.3e6, 4.7e6, 5.6e6, 6.2e6, 6.8e6, 10e6]} value={r2} onChange={setR2} fmt={(x) => eng(x, "Ω")} />
      <Pick label="C1" values={[1e-6, 2.2e-6, 4.7e-6, 10e-6, 22e-6, 47e-6]} value={c1} onChange={setC1} fmt={(x) => eng(x, "F")} />
      <Slider label="Vréf / V+ (diviseur R3–R4)" value={ref} onChange={setRef} min={0.1} max={0.9} step={0.01} fmt={(x) => `${Math.round(x * 100)} %`} />
      <Readouts items={[["τ = R2·C1", eng(tau, "s")], ["Durée HAUTE", eng(duree, "s"), near(duree, 120, 0.04) ? "ok" : "acc"], ["ln(V+/Vréf)", nf(Math.log(1 / ref), 3)]]} />
    </LabBox>
  );
}

