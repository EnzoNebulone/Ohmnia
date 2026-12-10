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
  const [r, setR] = useState(but === "1ms" ? 4700 : 1000);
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
          marks={[{ x: tau, c: "#f2f2f2", label: "t = RC" }, { y: mode === "charge" ? 6.32 : 3.68, c: "#4fd685", label: mode === "charge" ? "63 %" : "37 %" }]} />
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
        traces={[{ f: (t) => vin(t) * 1.5, c: "#f2f2f2" }, { f: (t) => out(t) * 1.5, c: "#ffc700" }]} />
    }>
      <Toggle items={[["C", "Sortie sur C (lissage)"], ["R", "Sortie sur R (pointes)"]]} value={sortie} onPick={setSortie} />
      <Pick label="R" values={RS} value={r} onChange={setR} fmt={(x) => eng(x, "Ω")} />
      <Pick label="C" values={CS} value={c} onChange={setC} fmt={(x) => eng(x, "F")} />
      <Readouts items={[["Période du carré", "1 ms"], ["τ = RC", eng(tau, "s"), "acc"], ["τ / période", nf(ratio, 3)]]} />
    </LabBox>
  );
}

/** L'arrêt automatique de la radio : comparateur, référence réglable, décharge de C1 dans R2. Cible : 2 minutes. */
export function LabMinuterie({ but, onGoal }: LabProps) {
  const [r, setR] = useState(4700);
  const [c, setC] = useState(100e-6);
  const [seuil, setSeuil] = useState(6);
  const u = 9;
  const tau = r * c;
  const retard = tau * Math.log(u / (u - seuil));
  useGoal(but === "anti-ploc" ? near(retard, 1.5, 0.05) : false, onGoal);
  const tmax = Math.max(3, retard * 1.5);
  return (
    <LabBox view={
      <div className="lv2">
        <svg viewBox="0 0 420 70" className="lv">
          <T at={[210, 26]} c={INK} bold size={16}>{`Allumage → C se charge vers 9 V à travers R`}</T>
          <T at={[210, 52]} c={MUT}>{`Son coupé tant que V(C) < ${nf(seuil)} V`}</T>
        </svg>
        <Graph h={190} x={[0, tmax]} y={[0, 9.4]} xl="temps (s)" yl="V(C) et son"
          curves={[{ f: (t) => u * (1 - Math.exp(-t / tau)), c: "#ffc700" }, { f: (t) => (t < retard ? 0 : 8.5), c: "#4fd685", dash: true, n: 400 }]}
          marks={[{ y: seuil, c: "#f2f2f2", label: "seuil" }, { x: 1.5, c: "#ff5a4a", label: "1,5 s" }]} />
      </div>
    }>
      <Pick label="R" values={[2200, 4700, 6800, 10000, 12000, 15000, 22000, 33000, 47000]} value={r} onChange={setR} fmt={(x) => eng(x, "Ω")} />
      <Pick label="C" values={[22e-6, 47e-6, 100e-6, 220e-6, 470e-6]} value={c} onChange={setC} fmt={(x) => eng(x, "F")} />
      <Slider label="Seuil de l'entrée « muet »" value={seuil} onChange={setSeuil} min={3} max={8} step={0.1} fmt={(x) => `${nf(x)} V`} />
      <Readouts items={[["τ = R·C", eng(tau, "s")], ["Retard du son", eng(retard, "s"), near(retard, 1.5, 0.05) ? "ok" : "acc"], ["Retard / τ", nf(Math.log(u / (u - seuil)), 2)]]} />
    </LabBox>
  );
}

