"use client";

import { useEffect, useState } from "react";
import { ACC, D, Dot, F, Gnd, INK, MUT, OK, R, RED, T, W } from "../../schemas/parts";
import { Graph, LabBox, type LabProps, Pick, Readouts, Slider, Toggle, eng, useGoal } from "./kit";

/** Les mini-labos du niveau 3 · la radio nomade, à FET. */

const fr = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
const IDSS = 0.005, VP = 1.5;

/** Courant d'un JFET autopolarisé (grille au bas de RS) : ID = IDSS (1 − ID RS / |VP|)². */
function selfBias(rs: number, idss = IDSS, vp = VP): number {
  if (rs <= 0) return idss;
  let lo = 0, hi = Math.min(idss, vp / rs);
  for (let k = 0; k < 60; k++) {
    const m = (lo + hi) / 2;
    const g = idss * (1 - (m * rs) / vp) ** 2 - m;
    if (g > 0) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

/** MOSFET N (K = 0,2 A/V², seuil 2 V) avec une charge de 120 Ω sur 12 V. */
export function LabFetLoi({ but, onGoal }: LabProps) {
  const [vgs, setVgs] = useState(0);
  const K = 0.2, VTH = 2, RL = 120, V = 12;
  const fet = (vds: number) => {
    const ov = vgs - VTH;
    if (ov <= 0) return 0;
    return vds >= ov ? K * ov * ov : K * (2 * ov * vds - vds * vds);
  };
  let lo = 0, hi = V / RL;
  for (let k = 0; k < 60; k++) {
    const m = (lo + hi) / 2;
    if (fet(V - m * RL) > m) lo = m; else hi = m;
  }
  const id = (lo + hi) / 2;
  const vds = V - id * RL;
  const ov = vgs - VTH;
  const region = ov <= 0 ? "bloqué" : vds >= ov ? "saturation" : "ohmique";
  useGoal(but === "ouvert" ? vds < 0.3 : but === "seuil" ? id > 0.0005 && id < 0.02 : but === "sature" ? region === "saturation" && id >= 0.02 : false, onGoal);
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 150" className="lv">
          <W p={[[260, 10], [260, 20]]} /><T at={[260, 8]} c={INK} size={11}>+12 V</T>
          <R a={[260, 20]} b={[260, 55]} label="charge 120 Ω" labelSide={1} hot={id > 0.09} />
          <F at={[248, 95]} />
          <W p={[[260, 135], [260, 140]]} /><Gnd at={[260, 140]} />
          <W p={[[150, 107], [218, 107]]} /><T at={[120, 111]} c={ACC}>{`${fr(vgs)} V`}</T>
          <T at={[430, 60]} c={region === "ohmique" ? OK : region === "saturation" ? ACC : MUT} bold size={18}>{region}</T>
          <T at={[430, 90]} c={INK} size={13}>{`VDS = ${fr(vds)} V`}</T>
          <T at={[430, 115]} c={INK} size={13}>{`ID = ${eng(id, "A")}`}</T>
        </svg>
        <Graph w={540} h={150} x={[0, 5]} y={[0, 0.11]} curves={[{ f: (v) => (v <= VTH ? 0 : Math.min(K * (v - VTH) ** 2, 0.2)), c: MUT, dash: true }]} points={[{ at: [vgs, id], c: region === "ohmique" ? OK : ACC }]} marks={[{ x: VTH, c: MUT, label: "seuil" }]} xl="VGS (V)" yl="ID" />
      </div>
    }>
      <Slider label="Tension grille-source" value={vgs} onChange={setVgs} min={0} max={5} step={0.05} fmt={(x) => `${fr(x)} V`} />
      <Readouts items={[["VGS − Vth", `${fr(Math.max(0, ov))} V`], ["ID", eng(id, "A"), "acc"], ["VDS", `${fr(vds)} V`, vds < 0.3 ? "ok" : undefined], ["Puissance du MOSFET", eng(vds * id, "W")]]} />
    </LabBox>
  );
}

/** Suiveur à JFET, grille à la masse : résistance de source ou JFET apparié en source de courant. */
export function LabJfetSuiveur({ but, onGoal }: LabProps) {
  const [mode, setMode] = useState<"r" | "source">("r");
  const [rs, setRs] = useState(1000);
  const id = mode === "source" ? IDSS : selfBias(rs);
  const gm = (2 * Math.sqrt(IDSS * id)) / VP;
  const rCharge = mode === "source" ? 1 / (0.01 * IDSS) : rs;
  const gain = (gm * rCharge) / (1 + gm * rCharge);
  const ecart = mode === "source" ? 0 : id * rs;
  useGoal(but === "fidele" ? gain >= 0.98 && ecart < 0.1 : but === "grand" ? mode === "r" && gain >= 0.9 : false, onGoal);
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 150" className="lv">
          <W p={[[260, 10], [260, 30]]} /><T at={[260, 8]} c={INK} size={11}>+12 V</T>
          <F at={[248, 70]} type="njfet" />
          <Dot at={[260, 118]} /><W p={[[260, 110], [260, 125]]} />
          {mode === "r" ? <R a={[260, 125]} b={[260, 150]} label={`RS ${eng(rs, "Ω")}`} labelSide={1} /> : <T at={[300, 140]} c={OK} size={12} anchor="start">J2 apparié : impose IDSS</T>}
          <W p={[[150, 80], [218, 80]]} /><T at={[120, 84]} c={INK}>grille</T>
          <W p={[[260, 118], [360, 118]]} /><T at={[380, 122]} c={ACC} anchor="start">sortie</T>
          <T at={[460, 50]} c={gain >= 0.98 ? OK : ACC} bold size={16}>{`gain ${fr(gain, 3)}`}</T>
          <T at={[460, 80]} c={ecart < 0.1 ? OK : RED} size={13}>{`source − grille = ${fr(ecart)} V`}</T>
        </svg>
        <Graph w={540} h={150} x={[0, 2]} y={[-1.2, 1.2]} curves={[{ f: (t) => Math.sin(2 * Math.PI * t), c: MUT, dash: true }, { f: (t) => gain * Math.sin(2 * Math.PI * t), c: ACC }]} xl="temps" yl="entrée (pointillé) et sortie" />
      </div>
    }>
      <Toggle items={[["r", "Résistance de source"], ["source", "Source de courant (J2)"]]} value={mode} onPick={setMode} />
      {mode === "r" && <Pick label="Résistance de source" values={[220, 470, 1000, 2200, 4700, 10000]} value={rs} onChange={setRs} fmt={(x) => eng(x, "Ω")} />}
      <Readouts items={[["Courant", eng(id, "A")], ["Pente gm", `${fr(gm * 1000, 1)} mA/V`], ["Gain", fr(gain, 3), gain >= 0.98 ? "ok" : undefined], ["Résistance de sortie ≈ 1 / gm", eng(1 / gm, "Ω")]]} />
    </LabBox>
  );
}

/** Voyant : JFET autopolarisé en série avec une LED jaune, sur la batterie de 9 à 14 V. */
export function LabJfetSource({ but, onGoal }: LabProps) {
  const [rs, setRs] = useState(0);
  const [vbat, setVbat] = useState(12);
  const LAMBDA = 0.005;
  const idOf = (v: number) => {
    const i0 = selfBias(rs);
    const vds = Math.max(0, v - 2 - i0 * rs);
    return i0 * (1 + LAMBDA * vds);
  };
  const id = idOf(vbat), i9 = idOf(9), i14 = idOf(14);
  const dans = (i: number) => i >= 0.0018 && i <= 0.0022;
  useGoal(but === "regle" ? dans(i9) && dans(i14) : false, onGoal);
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 150" className="lv">
          <W p={[[260, 10], [260, 20]]} /><T at={[260, 8]} c={INK} size={11}>{`${fr(vbat, 1)} V`}</T>
          <D a={[260, 20]} b={[260, 55]} led={ACC} label="voyant" labelSide={1} />
          <F at={[248, 95]} type="njfet" />
          <R a={[260, 135]} b={[260, 150]} label={rs ? `RS ${eng(rs, "Ω")}` : "RS = 0"} labelSide={1} />
          <circle cx={130} cy={60} r={10 + id * 6000} fill={ACC} opacity={Math.min(1, 0.2 + id * 150)} />
          <T at={[440, 70]} c={dans(id) ? OK : ACC} bold size={18}>{eng(id, "A")}</T>
        </svg>
        <Graph w={540} h={150} x={[9, 14]} y={[0, 0.006]} curves={[{ f: idOf, c: ACC }, { f: (v) => (v - 2) / 4700, c: MUT, dash: true }]} points={[{ at: [vbat, id], c: dans(id) ? OK : ACC }]} marks={[{ y: 0.0018, c: OK }, { y: 0.0022, c: OK, label: "cible" }]} xl="batterie (V)" yl="courant (pointillé : 4,7 kΩ seule)" />
      </div>
    }>
      <Pick label="Résistance de source" values={[0, 100, 150, 220, 270, 330, 470, 680, 1000]} value={rs} onChange={setRs} fmt={(x) => (x ? eng(x, "Ω") : "aucune")} />
      <Slider label="Tension de la batterie" value={vbat} onChange={setVbat} min={9} max={14} step={0.1} fmt={(x) => `${fr(x, 1)} V`} />
      <Readouts items={[["À 9 V", eng(i9, "A"), dans(i9) ? "ok" : "bad"], ["À 14 V", eng(i14, "A"), dans(i14) ? "ok" : "bad"], ["VGS", `${fr(-selfBias(rs) * rs)} V`]]} />
    </LabBox>
  );
}

/** Ampli source commune : deux JFET de la même référence, gain RD / (RS + 1/gm). */
export function LabFetSc({ but, onGoal }: LabProps) {
  const [rd, setRd] = useState(4700);
  const [rs, setRs] = useState(0);
  const GM_A = 0.00346, GM_B = 0.0024;
  const gA = rd / (rs + 1 / GM_A), gB = rd / (rs + 1 / GM_B);
  const ratio = gA / gB;
  const ok = ratio <= 1.12 && gB >= 5;
  useGoal(but === "stable" ? ok : false, onGoal);
  const bar = (g: number, y: number, c: string, label: string) => (
    <g>
      <rect x={140} y={y} width={Math.min(360, g * 18)} height={26} rx={4} fill={c} opacity={0.85} />
      <T at={[130, y + 18]} c={INK} anchor="end" size={13}>{label}</T>
      <T at={[150 + Math.min(360, g * 18), y + 18]} c={INK} anchor="start" size={13} bold>{fr(g, 1)}</T>
    </g>
  );
  return (
    <LabBox view={
      <svg viewBox="0 0 540 200" className="lv">
        {bar(gA, 40, ACC, "JFET fort")}
        {bar(gB, 90, MUT, "JFET faible")}
        <line x1={140 + 5 * 18} x2={140 + 5 * 18} y1={30} y2={130} stroke={OK} strokeDasharray="4 4" />
        <T at={[140 + 5 * 18, 150]} c={OK} size={12}>gain 5</T>
        <T at={[270, 185]} c={ok ? OK : ratio > 1.12 ? RED : ACC} bold size={15}>{`écart entre les deux : ${fr((ratio - 1) * 100, 0)} %`}</T>
      </svg>
    }>
      <Pick label="Résistance de drain RD" values={[2200, 3300, 4700, 6800, 10000]} value={rd} onChange={setRd} fmt={(x) => eng(x, "Ω")} />
      <Pick label="Part de RS non découplée" values={[0, 100, 220, 330, 470, 680, 820, 1000]} value={rs} onChange={setRs} fmt={(x) => (x ? eng(x, "Ω") : "aucune")} />
      <Readouts items={[["Pente gm fort / faible", `${fr(GM_A * 1000, 2)} / ${fr(GM_B * 1000, 1)} mA/V`], ["Gain fort", fr(gA, 1)], ["Gain faible", fr(gB, 1), gB >= 5 ? "ok" : "bad"], ["Écart", `${fr((ratio - 1) * 100, 0)} %`, ratio <= 1.12 ? "ok" : "bad"]]} />
    </LabBox>
  );
}

/** CAG : 10 kΩ en série, JFET en dérivation (RDS0 = 150 Ω), avec ou sans linéarisation. */
export function LabFetVcr({ but, onGoal }: LabProps) {
  const [vgs, setVgs] = useState(-1.4);
  const [lin, setLin] = useState<"non" | "oui">("non");
  const k = 1 + vgs / VP;
  const rds = k <= 0.001 ? 1e6 : 150 / k;
  const frac = rds / (10000 + rds);
  const d = Math.min(60, (50 * frac) / Math.max(0.01, vgs + VP)) / (lin === "oui" ? 10 : 1);
  useGoal(but === "attenue" ? lin === "oui" && frac >= 0.09 && frac <= 0.11 : false, onGoal);
  const out = (t: number) => {
    const s = Math.sin(2 * Math.PI * t);
    return frac * (s + (d / 100) * s * s);
  };
  return (
    <LabBox view={
      <Graph w={540} h={240} x={[0, 2]} y={[-1.1, 1.1]} curves={[{ f: (t) => Math.sin(2 * Math.PI * t), c: MUT, dash: true }, { f: out, c: ACC }]} xl="temps" yl="station (pointillé) et après l'atténuateur" />
    }>
      <Slider label="Tension de grille VGS" value={vgs} onChange={setVgs} min={-1.5} max={0} step={0.01} fmt={(x) => `${fr(x)} V`} />
      <Toggle items={[["non", "Sans renvoi"], ["oui", "Moitié de la tension du drain sur la grille"]]} value={lin} onPick={setLin} />
      <Readouts items={[["RDS", eng(rds, "Ω")], ["Part du signal", `${fr(frac * 100, 1)} %`, frac >= 0.09 && frac <= 0.11 ? "ok" : undefined], ["Distorsion", `${fr(d, 1)} %`, d < 3 ? "ok" : "bad"]]} />
    </LabBox>
  );
}

/** MLI du cadran : 150 mA hachés. */
export function LabFetMli({ but, onGoal }: LabProps) {
  const [duty, setDuty] = useState(100);
  const [f, setF] = useState(50);
  const scintille = f < 150;
  useGoal(but === "doux" ? duty >= 20 && duty <= 40 && !scintille : false, onGoal);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!scintille) return;
    const id = setInterval(() => setT((x) => x + 1), 1000 / Math.max(6, Math.min(30, f / 4)));
    return () => clearInterval(id);
  }, [scintille, f]);
  const allume = !scintille || t % 100 < duty;
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 110" className="lv">
          <rect x={60} y={25} width={420} height={50} rx={10} fill={ACC} opacity={scintille ? (allume ? 0.9 : 0.08) : 0.08 + 0.82 * (duty / 100)} />
          <T at={[270, 57]} c={INK} bold size={15}>cadran</T>
          <T at={[270, 100]} c={scintille ? RED : OK} size={13}>{scintille ? "on voit le clignotement" : "éclat stable pour l'œil"}</T>
        </svg>
        <Graph w={540} h={140} x={[0, 3]} y={[-0.02, 0.17]} curves={[{ f: (x) => ((x % 1) < duty / 100 ? 0.15 : 0), c: ACC, n: 600 }, { f: () => (0.15 * duty) / 100, c: OK, dash: true }]} xl="trois périodes" yl="courant (pointillé : moyenne)" />
      </div>
    }>
      <Slider label="Rapport cyclique" value={duty} onChange={setDuty} min={0} max={100} step={1} fmt={(x) => `${x} %`} />
      <Pick label="Fréquence" values={[20, 50, 100, 200, 500, 1000, 5000]} value={f} onChange={setF} fmt={(x) => eng(x, "Hz")} />
      <Readouts items={[["Courant moyen", eng((0.15 * duty) / 100, "A"), "acc"], ["Autonomie (radio 93 mA)", `${fr(2000 / (93 + (150 * duty) / 100), 1)} h`]]} />
    </LabBox>
  );
}

/** Inverseur CMOS sous 5 V : quel MOSFET conduit, et le courant qui traverse la paire. */
export function LabCmos({ but, onGoal }: LabProps) {
  const [vin, setVin] = useState(0);
  const VDD = 5, VT = 1, K = 0.0006;
  const iN = vin > VT ? K * (vin - VT) ** 2 : 0;
  const iP = VDD - vin > VT ? K * (VDD - vin - VT) ** 2 : 0;
  const itr = Math.min(iN, iP);
  const vout = VDD / (1 + Math.exp((vin - VDD / 2) / 0.06));
  useGoal(but === "pointe" ? Math.abs(vin - VDD / 2) < 0.12 : false, onGoal);
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 150" className="lv">
          <W p={[[260, 8], [260, 20]]} /><T at={[286, 16]} c={INK} size={11}>+5 V</T>
          <F at={[248, 45]} type="pmos" flip c={iP > 1e-6 ? OK : MUT} />
          <F at={[248, 115]} c={iN > 1e-6 ? OK : MUT} />
          <Dot at={[260, 80]} /><W p={[[260, 75], [260, 85]]} />
          <W p={[[260, 80], [360, 80]]} /><T at={[400, 84]} c={ACC} bold>{`${fr(vout)} V`}</T>
          <W p={[[218, 57], [190, 57], [190, 127], [218, 127]]} /><W p={[[130, 92], [190, 92]]} /><T at={[110, 96]} c={INK}>{`${fr(vin)} V`}</T>
          <T at={[470, 40]} c={iP > 1e-6 ? OK : MUT} size={12}>{iP > 1e-6 ? "P conduit" : "P bloqué"}</T>
          <T at={[470, 130]} c={iN > 1e-6 ? OK : MUT} size={12}>{iN > 1e-6 ? "N conduit" : "N bloqué"}</T>
        </svg>
        <Graph w={540} h={150} x={[0, VDD]} y={[0, 0.0015]} curves={[{ f: (v) => Math.min(v > VT ? K * (v - VT) ** 2 : 0, VDD - v > VT ? K * (VDD - v - VT) ** 2 : 0), c: RED }]} points={[{ at: [vin, itr], c: ACC }]} xl="entrée (V)" yl="courant qui traverse la paire" />
      </div>
    }>
      <Slider label="Tension d'entrée" value={vin} onChange={setVin} min={0} max={VDD} step={0.01} fmt={(x) => `${fr(x)} V`} />
      <Readouts items={[["Sortie", `${fr(vout)} V`, "acc"], ["Courant dans la paire", eng(itr, "A"), itr > 1e-4 ? "bad" : "ok"]]} />
    </LabBox>
  );
}

/** Pont en H : quatre MOSFET à ouvrir un par un. */
export function LabPontH({ but, onGoal }: LabProps) {
  const [on, setOn] = useState({ p1: false, p2: false, n1: false, n2: false });
  const [vus, setVus] = useState({ aigus: false, graves: false });
  const court = (on.p1 && on.n1) || (on.p2 && on.n2);
  const etat = court ? "court-circuit !" : on.p1 && on.n2 ? "vers les aigus" : on.p2 && on.n1 ? "vers les graves" : (on.n1 && on.n2) || (on.p1 && on.p2) ? "frein" : "à l'arrêt";
  useEffect(() => {
    if (etat === "vers les aigus") setVus((v) => ({ ...v, aigus: true }));
    if (etat === "vers les graves") setVus((v) => ({ ...v, graves: true }));
  }, [etat]);
  useGoal(but === "deux-sens" ? vus.aigus && vus.graves && !court : false, onGoal);
  const k = (id: keyof typeof on) => on[id] ? (court ? RED : OK) : MUT;
  return (
    <LabBox view={
      <svg viewBox="0 0 540 230" className="lv">
        <W p={[[120, 20], [420, 20]]} /><T at={[270, 14]} c={INK} size={11}>+12 V</T>
        <W p={[[152, 20], [152, 30]]} /><F at={[140, 70]} type="pmos" flip c={k("p1")} label="P1" />
        <W p={[[392, 20], [392, 30]]} /><F at={[380, 70]} type="pmos" flip c={k("p2")} label="P2" />
        <F at={[140, 170]} c={k("n1")} label="N1" /><F at={[380, 170]} c={k("n2")} label="N2" />
        <W p={[[152, 110], [152, 130]]} /><W p={[[392, 110], [392, 130]]} />
        <W p={[[152, 120], [240, 120]]} /><W p={[[300, 120], [392, 120]]} />
        <circle cx={270} cy={120} r={28} fill="#1a1a1c" stroke={court ? RED : etat === "frein" ? ACC : etat.startsWith("vers") ? OK : MUT} strokeWidth={2.4} />
        <T at={[270, 126]} c={INK} bold>M</T>
        <W p={[[152, 210], [152, 220], [392, 220], [392, 210]]} />
        <T at={[270, 180]} c={court ? RED : etat.startsWith("vers") ? OK : ACC} bold size={15}>{etat}</T>
      </svg>
    }>
      <div className="lt" role="group">
        {(["p1", "p2", "n1", "n2"] as const).map((id) => (
          <button key={id} type="button" aria-pressed={on[id]} onClick={() => setOn((o) => ({ ...o, [id]: !o[id] }))}>{id.toUpperCase()}</button>
        ))}
      </div>
      <Readouts items={[["Aigus vus", vus.aigus ? "oui" : "non", vus.aigus ? "ok" : undefined], ["Graves vus", vus.graves ? "oui" : "non", vus.graves ? "ok" : undefined], ["Courant batterie", court ? "≈ 120 A" : etat.startsWith("vers") ? "250 mA" : "0", court ? "bad" : undefined]]} />
    </LabBox>
  );
}

/** Chargeur à courant constant : MOSFET + RS + NPN, adaptateur 18 V. */
export function LabChargeur({ but, onGoal }: LabProps) {
  const [rs, setRs] = useState(2.2);
  const [rad, setRad] = useState<"nu" | "rad">("nu");
  const [vbat, setVbat] = useState(12.5);
  const rth = rad === "nu" ? 62 : 20;
  const i = 0.65 / rs;
  const p = (v: number) => Math.max(0, 18 - v - 0.65) * i;
  const tj = (v: number) => 30 + p(v) * rth;
  const pire = tj(11);
  useGoal(but === "sur" ? i >= 0.19 && i <= 0.21 && pire < 80 : false, onGoal);
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 120" className="lv">
          <T at={[110, 40]} c={INK} size={13}>{`I = 0,65 / ${fr(rs, 1)} Ω`}</T>
          <T at={[110, 70]} c={i >= 0.19 && i <= 0.21 ? OK : ACC} bold size={18}>{eng(i, "A")}</T>
          <T at={[330, 40]} c={INK} size={13}>{`P = ${fr(p(vbat))} W`}</T>
          <T at={[330, 70]} c={tj(vbat) < 80 ? OK : RED} bold size={18}>{`puce ${fr(tj(vbat), 0)} °C`}</T>
          <T at={[270, 105]} c={MUT} size={12}>{rad === "nu" ? "TO-220 seul : 62 °C/W" : "avec radiateur : 20 °C/W"}</T>
        </svg>
        <Graph w={540} h={150} x={[11, 14.5]} y={[20, 140]} curves={[{ f: tj, c: ACC }]} points={[{ at: [vbat, tj(vbat)], c: tj(vbat) < 80 ? OK : RED }]} marks={[{ y: 80, c: RED, label: "80 °C" }]} xl="batterie (V)" yl="température de puce" />
      </div>
    }>
      <Pick label="Résistance de mesure RS" values={[2.2, 2.7, 3.3, 3.9, 4.7]} value={rs} onChange={setRs} fmt={(x) => `${fr(x, 1)} Ω`} />
      <Toggle items={[["nu", "Boîtier seul"], ["rad", "Radiateur"]]} value={rad} onPick={setRad} />
      <Slider label="Tension de la batterie" value={vbat} onChange={setVbat} min={11} max={14.5} step={0.1} fmt={(x) => `${fr(x, 1)} V`} />
      <Readouts items={[["Courant de charge", eng(i, "A"), i >= 0.19 && i <= 0.21 ? "ok" : "bad"], ["Pire cas (batterie vide)", `${fr(pire, 0)} °C`, pire < 80 ? "ok" : "bad"]]} />
    </LabBox>
  );
}
