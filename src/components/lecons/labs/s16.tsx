"use client";

import { useMemo, useState } from "react";
import { Graph, LabBox, type LabProps, Readouts, Slider, Toggle, eng, useGoal } from "./kit";
import { Scope } from "./s13";

const nf = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
/** Diode au silicium type 1N4148 : environ 0,6 V à 1 mA, 0,7 V à 10 mA. */
const IS = 2.5e-9, NVT = 0.0466;
const idiode = (v: number) => IS * (Math.exp(v / NVT) - 1);

/** Point de fonctionnement d'une diode alimentée à travers une résistance. */
export function LabDiode({ but, onGoal }: LabProps) {
  const [vs, setVs] = useState(5);
  const [r, setR] = useState(1000);
  const [sens, setSens] = useState<"direct" | "inverse">("direct");
  // Résolution par dichotomie : (vs − v)/r = I(v).
  const op = useMemo(() => {
    if (sens === "inverse") return { v: -vs, i: -IS };
    let lo = 0, hi = Math.min(vs, 1.2);
    for (let k = 0; k < 60; k++) {
      const m = (lo + hi) / 2;
      if (idiode(m) > (vs - m) / r) hi = m; else lo = m;
    }
    return { v: lo, i: (vs - lo) / r };
  }, [vs, r, sens]);
  useGoal(but === "10mA" ? sens === "direct" && Math.abs(op.i - 0.01) <= 0.0004 : false, onGoal);
  return (
    <LabBox view={
      <Graph h={230} x={[-1, 1]} y={[-0.002, 0.03]} xl="V diode (V)" yl="I diode (A)"
        curves={[{ f: (v) => (v < 0 ? -1e-6 : idiode(v)), c: "#ffc700", n: 400 }, ...(sens === "direct" ? [{ f: (v: number) => (vs - v) / r, c: "#f2f2f2", dash: true }] : [])]}
        points={[{ at: [Math.max(-1, op.v), op.i], c: "#ff5a4a", label: sens === "direct" ? eng(op.i, "A") : "bloquée" }]}
        marks={[{ x: 0.6, c: "#4fd685", label: "0,6 V" }]} />
    }>
      <Toggle items={[["direct", "Sens direct"], ["inverse", "Sens inverse"]]} value={sens} onPick={setSens} />
      <Slider label="Alimentation" value={vs} onChange={setVs} min={0} max={15} step={0.1} fmt={(x) => `${nf(x, 1)} V`} />
      <Slider label="Résistance série" value={r} onChange={setR} min={100} max={10000} log unit="Ω" />
      <Readouts items={[["V diode", `${nf(op.v, 3)} V`, "acc"], ["Courant", sens === "direct" ? eng(op.i, "A") : "quelques nA"], ["V sur R", `${nf(vs - Math.max(0, op.v), 2)} V`]]} />
    </LabBox>
  );
}

/** Redresseur simple ou en pont, avec condensateur de filtrage et charge à courant constant. */
export function LabRedresseur({ but, onGoal }: LabProps) {
  const [mode, setMode] = useState<"simple" | "pont">("pont");
  const [vrms, setVrms] = useState(9);
  const [c, setC] = useState(470e-6);
  const [il, setIl] = useState(0.01);
  const f = 50, vp = vrms * Math.SQRT2, drop = mode === "pont" ? 1.2 : 0.6;
  const rect = (t: number) => {
    const s = vp * Math.sin(2 * Math.PI * f * t);
    return Math.max(0, (mode === "pont" ? Math.abs(s) : s) - drop);
  };
  const sim = useMemo(() => {
    const dt = 2e-5, n = Math.round(0.08 / dt);
    const out: number[] = [];
    let v = 0;
    for (let k = 0; k < n; k++) {
      v = Math.max(rect(k * dt), v - (c > 0 ? (il / c) * dt : v));
      out.push(v);
    }
    const last = out.slice(Math.round(0.04 / dt));
    return { out, dt, min: Math.min(...last), max: Math.max(...last) };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, vrms, c, il]);
  const ripple = sim.max - sim.min;
  useGoal(but === "alim-radio" ? mode === "pont" && il >= 0.05 && sim.min >= 9.5 && ripple <= 0.5 : false, onGoal);
  return (
    <LabBox view={
      <Scope tdiv={5e-3} vdiv={vp > 12 ? 5 : 2} labels={["secondaire", "sortie"]}
        traces={[
          { f: (t) => vp * Math.sin(2 * Math.PI * f * t) - (vp > 12 ? 10 : 4), c: "#f2f2f2" },
          { f: (t) => (sim.out[Math.min(sim.out.length - 1, Math.round((t + 0.03) / sim.dt))] ?? 0) - (vp > 12 ? 10 : 4), c: "#ffc700" },
        ]} />
    }>
      <Toggle items={[["simple", "Simple alternance"], ["pont", "Pont (double alternance)"]]} value={mode} onPick={setMode} />
      <Slider label="Secondaire (efficace)" value={vrms} onChange={setVrms} min={3} max={24} step={0.1} fmt={(x) => `${nf(x, 1)} V`} />
      <Slider label="Condensateur" value={c} onChange={setC} min={10e-6} max={10000e-6} log unit="F" />
      <Slider label="Courant de charge" value={il} onChange={setIl} min={0.001} max={1} log unit="A" />
      <Readouts items={[["Crête redressée", `${nf(vp - drop, 2)} V`], ["Minimum en charge", `${nf(sim.min, 2)} V`, sim.min >= 9.5 ? "ok" : undefined], ["Ondulation cc", eng(ripple, "V"), ripple <= 0.5 ? "ok" : "acc"]]} />
    </LabBox>
  );
}

type Ecr = "plus" | "pont" | "pontC" | "limiteur";

/** Écrêteurs : diode vers +5 V, référence par diviseur (avec ou sans découplage), limiteur ±0,6 V. */
export function LabEcreteur({ but, onGoal }: LabProps) {
  const [m, setM] = useState<Ecr>("plus");
  const [a, setA] = useState(8);
  const [seen, setSeen] = useState<Set<Ecr>>(() => new Set(["plus"]));
  const tri = (t: number) => {
    const x = (t * 500) % 1;
    return a * (x < 0.5 ? 4 * x - 1 : 3 - 4 * x);
  };
  const out = (t: number) => {
    const v = tri(t);
    switch (m) {
      case "plus": return Math.min(v, 5.6);
      // Référence 2k/1k sur 15 V : 5 V à travers 667 Ω ; R = 1k en série.
      case "pont": return v <= 5.6 ? v : 5.6 + ((v - 5.6) * 667) / (1000 + 667);
      case "pontC": return Math.min(v, 5.6);
      case "limiteur": return Math.max(-0.6, Math.min(0.6, v));
    }
  };
  const pick = (v: Ecr) => { setM(v); setSeen((s) => new Set(s).add(v)); };
  useGoal(but === "tous" ? seen.size >= 4 : false, onGoal);
  return (
    <LabBox view={<Scope tdiv={5e-4} vdiv={2} labels={["entrée", "sortie"]} traces={[{ f: tri, c: "#f2f2f2" }, { f: out, c: "#ffc700" }]} />}>
      <Toggle items={[["plus", "Diode vers +5 V"], ["pont", "Référence par diviseur"], ["pontC", "Diviseur découplé (15 µF)"], ["limiteur", "Limiteur ±0,6 V"]]} value={m} onPick={pick} />
      <Slider label="Amplitude du triangle" value={a} onChange={setA} min={1} max={15} step={0.5} fmt={(x) => `${nf(x, 1)} V`} />
      <Readouts items={[["Seuil", m === "limiteur" ? "±0,6 V" : "5 V + 0,6 V"], ["Sortie max", `${nf(Math.max(...Array.from({ length: 200 }, (_, k) => out(k * 1e-5))), 2)} V`, "acc"], ["Source du seuil", m === "pont" ? "molle (667 Ω)" : "raide"]]} />
    </LabBox>
  );
}

type Prot = "rien" | "diode" | "resistance";

/** On coupe le courant d'une bobine (relais) : surtension, diode de roue libre, résistance. */
export function LabRoueLibre({ but, onGoal }: LabProps) {
  const [p, setP] = useState<Prot>("rien");
  const [ouvert, setOuvert] = useState(false);
  const vs = 12, rl = 100, l = 0.1, i0 = vs / rl, rp = 470;
  const vmax = p === "rien" ? 1000 : p === "diode" ? vs + 0.7 : vs + i0 * rp;
  const decay = p === "diode" ? l / rl : p === "resistance" ? l / (rl + rp) : 2e-6;
  const v = (t: number) => (!ouvert || t < 1e-3 ? 0.4 : p === "rien" ? (t < 1.05e-3 ? 1000 : vs) : vs + (vmax - vs) * Math.exp(-(t - 1e-3) / decay));
  useGoal(but === "protege" ? ouvert && p === "diode" : false, onGoal);
  return (
    <LabBox view={
      <Graph h={220} x={[0, 6e-3]} y={[0, p === "rien" ? 1050 : 80]} xl="temps" yl="tension sur l'interrupteur (V)"
        curves={[{ f: v, c: p === "rien" && ouvert ? "#ff5a4a" : "#ffc700", n: 600 }]} marks={[{ y: 60, c: "#ff5a4a", label: "tenue de l'interrupteur : 60 V" }]} />
    }>
      <Toggle items={[["rien", "Sans protection"], ["diode", "Diode de roue libre"], ["resistance", "Résistance 470 Ω"]]} value={p} onPick={setP} />
      <div className="lt"><button type="button" aria-pressed={ouvert} onClick={() => setOuvert(!ouvert)}>{ouvert ? "Interrupteur ouvert (à t = 1 ms)" : "Interrupteur fermé"}</button></div>
      <Readouts items={[["Courant avant coupure", eng(i0, "A")], ["Pic de tension", ouvert ? `${nf(vmax, 1)} V` : "—", ouvert ? (vmax > 60 ? "bad" : "ok") : undefined], ["Durée de la décroissance", ouvert ? eng(decay, "s") : "—"]]} />
    </LabBox>
  );
}
