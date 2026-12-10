"use client";

import { useState } from "react";
import { Bat, L as Coil, MUT, R, T, W } from "../../schemas/parts";
import { Graph, LabBox, type LabProps, Readouts, Slider, Toggle, eng, useGoal } from "./kit";

const nf = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });

/** Une bobine sous tension continue à travers une résistance : le courant monte en L/R. */
export function LabBobine({ but, onGoal }: LabProps) {
  const [l, setL] = useState(0.1);
  const [r, setR] = useState(100);
  const [k, setK] = useState(0.3);
  const v = 10, tau = l / r, tmax = 5 * tau, t = k * tmax;
  const i = (x: number) => (v / r) * (1 - Math.exp(-x / tau));
  useGoal(but === "tau" ? Math.abs(k - 0.2) <= 0.006 : false, onGoal);
  return (
    <LabBox view={
      <div className="lv2">
        <svg viewBox="0 -14 420 134" className="lv">
          <W p={[[60, 25], [150, 25]]} /><W p={[[250, 25], [320, 25], [320, 35]]} /><W p={[[60, 105], [320, 105], [320, 95]]} />
          <W p={[[60, 25], [60, 40]]} /><W p={[[60, 90], [60, 105]]} />
          <Bat a={[60, 90]} b={[60, 40]} label="10 V" labelSide={1} />
          <R a={[150, 25]} b={[250, 25]} label={eng(r, "Ω")} />
          <Coil a={[320, 35]} b={[320, 95]} label={eng(l, "H")} labelSide={-1} />
          <T at={[200, 70]} c="#ffc700" bold>{`τ = L/R = ${eng(tau, "s")}`}</T>
        </svg>
        <Graph h={170} x={[0, tmax]} y={[0, (v / r) * 1.05]} xl="temps" yl="courant"
          curves={[{ f: i, c: "#ffc700" }]} points={[{ at: [t, i(t)], c: "#ff5a4a", label: eng(i(t), "A") }]}
          marks={[{ x: tau, c: "#f2f2f2", label: "t = L/R" }]} />
      </div>
    }>
      <Slider label="Inductance L" value={l} onChange={setL} min={0.001} max={1} log unit="H" />
      <Slider label="Résistance R" value={r} onChange={setR} min={10} max={1000} log unit="Ω" />
      <Slider label="Curseur de temps" value={k} onChange={setK} min={0} max={1} step={0.002} fmt={() => eng(t, "s")} />
      <Readouts items={[["Montée au départ U/L", `${nf(v / l, 1)} A/s`], ["Courant final U/R", eng(v / r, "A")], ["Énergie finale ½LI²", eng(0.5 * l * (v / r) ** 2, "J"), "acc"]]} />
    </LabBox>
  );
}

/** Formule de Wheeler : inductance d'une bobine à air, diamètre d, longueur l, n spires. */
export function LabWheeler({ but, onGoal }: LabProps) {
  const [n, setN] = useState(60);
  const [d, setD] = useState(3);
  const [len, setLen] = useState(4);
  const L = (0.395 * d * d * n * n) / (18 * d + 40 * len); // µH, dimensions en cm
  useGoal(but === "240" ? L >= 230 && L <= 250 && len > 0.4 * d : false, onGoal);
  const turns = Math.min(n, 60);
  return (
    <LabBox view={
      <svg viewBox="0 0 420 170" className="lv">
        <rect x={210 - len * 25} y={85 - d * 15} width={len * 50} height={d * 30} rx={6} fill="#2a2418" stroke="#5a4a2a" />
        {Array.from({ length: turns }, (_, i) => {
          const x = 210 - len * 25 + ((i + 0.5) / turns) * len * 50;
          return <line key={i} x1={x} x2={x + 2} y1={85 - d * 15 - 2} y2={85 + d * 15 + 2} stroke="#d08a3a" strokeWidth={Math.max(1, (len * 50) / turns - 1)} />;
        })}
        <T at={[210, 160]} c={MUT}>{`${n} spires · Ø ${nf(d, 1)} cm · longueur ${nf(len, 1)} cm${n > 60 ? " (dessin simplifié)" : ""}`}</T>
        <T at={[210, 22]} c="#ffc700" bold size={18}>{`L ≈ ${nf(L, 1)} µH`}</T>
      </svg>
    }>
      <Slider label="Nombre de spires n" value={n} onChange={setN} min={5} max={200} step={1} fmt={(x) => String(x)} />
      <Slider label="Diamètre d" value={d} onChange={setD} min={1} max={5} step={0.1} fmt={(x) => `${nf(x, 1)} cm`} />
      <Slider label="Longueur l" value={len} onChange={setLen} min={1} max={8} step={0.1} fmt={(x) => `${nf(x, 1)} cm`} />
      <Readouts items={[["Inductance", `${nf(L, 1)} µH`, "acc"], ["Spires au carré", `×2 spires → ×4`], ["Recette valable (bobine assez longue)", len > 0.4 * d ? "oui" : "non", len > 0.4 * d ? "ok" : "bad"]]} />
    </LabBox>
  );
}

/** Transformateur idéal : rapport de spires, courants, impédance ramenée. */
export function LabTransfo({ but, onGoal }: LabProps) {
  const [n1, setN1] = useState(1000);
  const [n2, setN2] = useState(100);
  const [rl, setRl] = useState(10);
  const vp = 230, m = n2 / n1;
  const vs = vp * m, is = vs / rl, ip = is * m, zin = rl / (m * m);
  useGoal(but === "12V" ? Math.abs(vs - 12) <= 0.25 : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 460 180" className="lv">
        <T at={[60, 20]} c={MUT}>secteur</T>
        <W p={[[30, 40], [150, 40]]} /><W p={[[30, 150], [150, 150]]} />
        <circle cx={30} cy={95} r={18} fill="#1a1a1c" stroke="#f2f2f2" strokeWidth={2.2} />
        <path d="M20 95 q5 -10 10 0 t10 0" stroke="#f2f2f2" strokeWidth={2.2} fill="none" />
        <W p={[[30, 40], [30, 77]]} /><W p={[[30, 113], [30, 150]]} />
        <Coil a={[150, 40]} b={[150, 150]} label={`${n1} sp.`} labelSide={1} />
        <line x1={218} x2={218} y1={40} y2={150} stroke="#f2f2f2" strokeWidth={2} /><line x1={226} x2={226} y1={40} y2={150} stroke="#f2f2f2" strokeWidth={2} />
        <Coil a={[290, 40]} b={[290, 150]} label={`${n2} sp.`} labelSide={-1} />
        <W p={[[290, 40], [400, 40], [400, 60]]} /><W p={[[290, 150], [400, 150], [400, 130]]} />
        <R a={[400, 60]} b={[400, 130]} label={eng(rl, "Ω")} labelSide={-1} c="#ffc700" />
        <T at={[90, 100]} c="#f2f2f2" bold>230 V</T>
        <T at={[345, 100]} c="#ffc700" bold>{`${nf(vs, 1)} V`}</T>
      </svg>
    }>
      <Slider label="Spires au primaire" value={n1} onChange={setN1} min={100} max={2000} step={10} fmt={(x) => String(x)} />
      <Slider label="Spires au secondaire" value={n2} onChange={setN2} min={5} max={2000} step={1} fmt={(x) => String(x)} />
      <Slider label="Charge" value={rl} onChange={setRl} min={1} max={10000} log unit="Ω" />
      <Readouts items={[["Rapport n2/n1", nf(m, 3)], ["Secondaire", `${nf(vs, 1)} V · ${eng(is, "A")}`, "acc"], ["Primaire", eng(ip, "A")], ["Charge vue du primaire", eng(zin, "Ω")]]} />
    </LabBox>
  );
}

/** Conversion à découpage : bilan volt-seconde dans la bobine. */
export function LabDecoupage({ but, onGoal }: LabProps) {
  const [type, setType] = useState<"buck" | "boost">("buck");
  const [d, setD] = useState(50);
  const vin = 12;
  const vout = type === "buck" ? (vin * d) / 100 : vin / (1 - d / 100);
  useGoal(but === "boost2" ? type === "boost" && Math.abs(d - 50) <= 1 : but === "5V" ? type === "buck" && Math.abs(vout - 5) <= 0.1 : false, onGoal);
  return (
    <LabBox view={
      <Graph h={200} x={[0, 4]} y={[-2, Math.max(26, vout * 1.1)]} xl="temps (périodes)" yl="tension (V)"
        curves={[
          { f: (t) => (type === "buck" ? ((t % 1) < d / 100 ? vin : 0) : ((t % 1) < d / 100 ? 0 : vout)), c: "#f2f2f2", n: 800 },
          { f: () => vout, c: "#ffc700" },
        ]} marks={[{ y: vin, c: "#4fd685", label: "entrée : 12 V" }]} />
    }>
      <Toggle items={[["buck", "Abaisseur"], ["boost", "Élévateur"]]} value={type} onPick={setType} />
      <Slider label="Rapport cyclique" value={d} onChange={setD} min={5} max={90} step={1} fmt={(x) => `${x} %`} />
      <Readouts items={[["Tension d'entrée", "12 V"], ["Tension de sortie", `${nf(vout, 2)} V`, "acc"], ["Pertes, dans l'idéal", "aucune"]]} />
    </LabBox>
  );
}
