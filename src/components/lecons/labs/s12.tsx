"use client";

import { useState } from "react";
import { E12, formatOhms } from "@/engine/e12";
import { ACC, Bat, BLUE, D, Dot, Gnd, I, INK, M, MUT, Op, Pot, R, RED, Sw, T, U, W } from "../../schemas/parts";
import { Graph, LabBox, type LabProps, Pick, Readouts, Slider, Toggle, eng, useGoal } from "./kit";

const Ω = formatOhms;
const near = (x: number, t: number, tol: number) => Math.abs(x - t) <= Math.abs(t) * tol;

/** Loi d'Ohm et puissance : une pile réglable, une résistance de 1/4 W. */
export function LabOhm({ but, onGoal }: LabProps) {
  const [v, setV] = useState(9);
  const [r, setR] = useState(1000);
  const i = v / r, p = v * i;
  const hot = p > 0.25;
  useGoal(but === "5mA" ? near(i, 0.005, 0.02) : but === "chauffe" ? hot : but === "quart" ? r >= 1000 && v >= 14.9 : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 420 220" className="lv">
        <W p={[[80, 40], [320, 40], [320, 190], [80, 190], [80, 40]]} />
        <Bat a={[80, 150]} b={[80, 80]} label={`${v.toLocaleString("fr-FR")} V`} labelSide={1} />
        <R a={[320, 70]} b={[320, 160]} label={Ω(r)} sub="1/4 W" labelSide={-1} hot={hot} c={hot ? RED : INK} />
        <I at={[200, 40]} label={eng(i, "A")} />
        {hot && <path d="M352 110 q8 -10 0 -20 q-8 -10 0 -20 M372 110 q8 -10 0 -20 q-8 -10 0 -20" stroke={RED} strokeWidth={2.4} fill="none" />}
        <T at={[200, 214]} c={hot ? RED : MUT} bold={hot}>{hot ? "Trop de puissance : la résistance brûle" : "La résistance tient sa puissance"}</T>
      </svg>
    }>
      <Slider label="Tension V" value={v} onChange={setV} min={0} max={15} step={0.1} fmt={(x) => `${x.toLocaleString("fr-FR")} V`} />
      <Pick label="Résistance R" values={E12} value={r} onChange={setR} fmt={Ω} />
      <Readouts items={[["I = V / R", eng(i, "A")], ["P = V × I", eng(p, "W"), hot ? "bad" : "ok"], ["Limite", "0,25 W"]]} />
    </LabBox>
  );
}

/** Deux résistances en série ou en parallèle. */
export function LabAssoc({ but, onGoal }: LabProps) {
  const [r1, setR1] = useState(10000);
  const [r2, setR2] = useState(4700);
  const [m, setM] = useState<"s" | "p">("s");
  const req = m === "s" ? r1 + r2 : (r1 * r2) / (r1 + r2);
  useGoal(but === "moitie" ? m === "p" && r1 === r2 : but === "trim" ? m === "p" && req >= 9850 && req <= 9950 : but === "serie" ? m === "s" && near(req, 1500, 0.001) : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 420 200" className="lv">
        {m === "s" ? (
          <>
            <W p={[[40, 100], [380, 100]]} />
            <R a={[90, 100]} b={[190, 100]} label={`R1 = ${Ω(r1)}`} />
            <R a={[230, 100]} b={[330, 100]} label={`R2 = ${Ω(r2)}`} />
          </>
        ) : (
          <>
            <W p={[[40, 100], [120, 100]]} /><W p={[[300, 100], [380, 100]]} />
            <W p={[[120, 50], [120, 150]]} /><W p={[[300, 50], [300, 150]]} />
            <R a={[120, 50]} b={[300, 50]} label={`R1 = ${Ω(r1)}`} />
            <R a={[120, 150]} b={[300, 150]} label={`R2 = ${Ω(r2)}`} labelSide={1} />
            <Dot at={[120, 100]} /><Dot at={[300, 100]} />
          </>
        )}
        <circle cx={40} cy={100} r={5} fill="none" stroke={INK} strokeWidth={2} />
        <circle cx={380} cy={100} r={5} fill="none" stroke={INK} strokeWidth={2} />
        <T at={[210, 192]} c={ACC} bold size={18}>{`R équivalente = ${eng(req, "Ω")}`}</T>
      </svg>
    }>
      <Toggle items={[["s", "En série"], ["p", "En parallèle"]]} value={m} onPick={setM} />
      <Pick label="R1" values={E12} value={r1} onChange={setR1} fmt={Ω} />
      <Pick label="R2" values={E12} value={r2} onChange={setR2} fmt={Ω} />
      <Readouts items={[["Série R1 + R2", eng(r1 + r2, "Ω")], ["Parallèle R1·R2/(R1+R2)", eng((r1 * r2) / (r1 + r2), "Ω")]]} />
    </LabBox>
  );
}

/** Pont diviseur, avec ou sans charge. */
export function LabDiviseur({ but, onGoal }: LabProps) {
  const [vin, setVin] = useState(12);
  const [r1, setR1] = useState(22000);
  const [r2, setR2] = useState(22000);
  const [load, setLoad] = useState<"non" | "oui">(but === "raide" ? "oui" : "non");
  const [rl, setRl] = useState(22000);
  const r2e = load === "oui" ? (r2 * rl) / (r2 + rl) : r2;
  const vout = (vin * r2e) / (r1 + r2e);
  const vopen = (vin * r2) / (r1 + r2);
  const iDiv = vin / (r1 + r2e);
  useGoal(
    but === "tiers" ? load === "non" && near(vout / vin, 1 / 3, 0.01)
      : but === "raide" ? load === "oui" && rl === 22000 && r1 === r2 && vout >= 0.9 * vopen
        : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 460 250" className="lv">
        <W p={[[80, 30], [220, 30], [220, 50]]} /><W p={[[80, 225], [360, 225]]} />
        <W p={[[80, 30], [80, 95]]} /><W p={[[80, 160], [80, 225]]} />
        <Bat a={[80, 160]} b={[80, 95]} label={`${vin} V`} labelSide={1} />
        <R a={[220, 40]} b={[220, 128]} label={`R1 ${Ω(r1)}`} />
        <R a={[220, 128]} b={[220, 225]} label={`R2 ${Ω(r2)}`} />
        <Dot at={[220, 128]} /><W p={[[220, 128], [400, 128]]} />
        {load === "oui" && <><W p={[[360, 128], [360, 140]]} /><R a={[360, 140]} b={[360, 225]} label={`${Ω(rl)}`} sub="charge" labelSide={-1} c={RED} /><Dot at={[360, 128]} /></>}
        <circle cx={404} cy={128} r={4} fill="none" stroke={INK} strokeWidth={2} />
        <T at={[404, 110]} c={ACC} bold size={17}>{`${vout.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`}</T>
        <Gnd at={[150, 225]} />
      </svg>
    }>
      <Slider label="Vin" value={vin} onChange={setVin} min={0} max={24} step={1} fmt={(x) => `${x} V`} />
      <Pick label="R1 (haut)" values={E12} value={r1} onChange={setR1} fmt={Ω} />
      <Pick label="R2 (bas)" values={E12} value={r2} onChange={setR2} fmt={Ω} />
      <Toggle items={[["non", "Sans charge"], ["oui", "Avec une charge"]]} value={load} onPick={setLoad} />
      {load === "oui" && <Pick label="Charge RL" values={E12} value={rl} onChange={setRl} fmt={Ω} />}
      <Readouts items={[["Vout à vide", `${vopen.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`], ["Vout", `${vout.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`, "acc"], ["Courant du pont", eng(iDiv, "A")]]} />
    </LabBox>
  );
}

/** Le voltmètre est une résistance : il charge le circuit qu'il mesure. */
export function LabVoltmetre({ but, onGoal }: LabProps) {
  const [rc, setRc] = useState(100000);
  const [meter, setMeter] = useState<"vom1" | "vom10" | "dmm">("vom1");
  const vin = 10;
  const rm = { vom1: 10e3, vom10: 100e3, dmm: 10e6 }[meter];
  const full = { vom1: 1, vom10: 10, dmm: 20 }[meter];
  const vtrue = vin / 2, rth = rc / 2;
  const vread = (vtrue * rm) / (rth + rm);
  const shown = Math.min(vread, full);
  const err = (vtrue - vread) / vtrue;
  useGoal(but === "precis" ? rc === 100000 && err < 0.01 && vread <= full : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 460 240" className="lv">
        <W p={[[80, 30], [220, 30], [220, 40]]} /><W p={[[80, 215], [360, 215]]} />
        <W p={[[80, 30], [80, 90]]} /><W p={[[80, 155], [80, 215]]} />
        <Bat a={[80, 155]} b={[80, 90]} label="10 V" labelSide={1} />
        <R a={[220, 40]} b={[220, 122]} label={Ω(rc)} />
        <R a={[220, 122]} b={[220, 215]} label={Ω(rc)} />
        <Dot at={[220, 122]} /><W p={[[220, 122], [360, 122], [360, 150]]} />
        <M a={[360, 150]} b={[360, 215]} letter="V" />
        <T at={[380, 110]} c={MUT} anchor="start" size={12}>{`Rentrée ${eng(rm, "Ω")}`}</T>
        <T at={[360, 92]} c={ACC} bold size={18}>{vread > full ? "hors calibre" : `lu : ${shown.toLocaleString("fr-FR", { maximumFractionDigits: 3 })} V`}</T>
      </svg>
    }>
      <Pick label="Résistances du pont" values={[1000, 10000, 100000, 1000000]} value={rc} onChange={setRc} fmt={Ω} />
      <Toggle items={[["vom1", "Aiguille, calibre 1 V"], ["vom10", "Aiguille, calibre 10 V"], ["dmm", "Numérique 10 MΩ"]]} value={meter} onPick={setMeter} />
      <Readouts items={[["Vraie tension", "5 V"], ["Lecture", vread > full ? "aiguille en butée" : `${vread.toLocaleString("fr-FR", { maximumFractionDigits: 3 })} V`, "acc"], ["Erreur", vread > full ? "—" : `${(err * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`, err < 0.01 ? "ok" : "bad"]]} />
    </LabBox>
  );
}

/** Source réelle : tension à vide, résistance interne, puissance dans la charge. */
export function LabSource({ but, onGoal }: LabProps) {
  const [rs, setRs] = useState(1.5);
  const [rl, setRl] = useState(100);
  const vs = 9;
  const i = vs / (rs + rl), vl = i * rl, pl = vl * i;
  const pmax = (vs * vs) / (4 * rs);
  useGoal(but === "pmax" ? near(rl, rs, 0.06) : but === "tenue" ? vl >= 0.9 * vs && rl <= 10 * rs : false, onGoal);
  return (
    <LabBox view={
      <div className="lv2">
        <svg viewBox="0 0 420 170" className="lv">
          <rect x={30} y={20} width={150} height={140} rx={10} fill="none" stroke={MUT} strokeDasharray="6 5" />
          <T at={[105, 152]} size={12}>la pile réelle</T>
          <W p={[[60, 130], [60, 40], [100, 40]]} />
          <Bat a={[60, 125]} b={[60, 60]} label="9 V" labelSide={1} />
          <R a={[100, 40]} b={[220, 40]} label={`r = ${eng(rs, "Ω")}`} />
          <W p={[[220, 40], [330, 40], [330, 55]]} /><W p={[[60, 130], [330, 130], [330, 115]]} />
          <R a={[330, 55]} b={[330, 115]} label={eng(rl, "Ω")} labelSide={-1} c={ACC} />
          <T at={[268, 158]} c={ACC} bold>{`${vl.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V · ${eng(pl, "W")}`}</T>
        </svg>
        <Graph h={150} x={[0.1, 1000, "log"]} y={[0, pmax * 1.1]} xl="RL (Ω)" yl="P charge (W)"
          curves={[{ f: (x) => (vs * vs * x) / (rs + x) ** 2, c: ACC }]} points={[{ at: [rl, pl], c: RED }]} marks={[{ x: rs, c: BLUE, label: "RL = r" }]} />
      </div>
    }>
      <Slider label="Résistance interne r" value={rs} onChange={setRs} min={0.5} max={50} log unit="Ω" />
      <Slider label="Charge RL" value={rl} onChange={setRl} min={0.1} max={1000} log unit="Ω" />
      <Readouts items={[["Courant", eng(i, "A")], ["Tension sur la charge", `${vl.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`], ["Puissance dans la charge", eng(pl, "W"), near(rl, rs, 0.06) ? "ok" : "acc"]]} />
    </LabBox>
  );
}

/** Mesurer un circuit inconnu à vide puis en court-circuit pour trouver son équivalent de Thévenin. */
export function LabThevenin({ but, onGoal }: LabProps) {
  const [mode, setMode] = useState<"ouvert" | "court" | "charge">("ouvert");
  const [seen, setSeen] = useState<Set<string>>(() => new Set(["ouvert"]));
  const [rl, setRl] = useState(10000);
  const vin = 9, r1 = 2200, r2 = 4700;
  const vth = (vin * r2) / (r1 + r2), rth = (r1 * r2) / (r1 + r2);
  const vout = mode === "ouvert" ? vth : mode === "court" ? 0 : (vth * rl) / (rth + rl);
  const iout = mode === "ouvert" ? 0 : mode === "court" ? vth / rth : vth / (rth + rl);
  const pick = (m: "ouvert" | "court" | "charge") => { setMode(m); setSeen((s) => new Set(s).add(m)); };
  useGoal(but === "mesures" ? seen.has("ouvert") && seen.has("court") : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 460 230" className="lv">
        <rect x={20} y={14} width={250} height={200} rx={12} fill="#141416" stroke={MUT} strokeDasharray="6 5" />
        <T at={[145, 120]} c={INK} bold size={20}>boîte noire</T>
        <T at={[145, 145]} size={12}>des piles et des résistances</T>
        <W p={[[270, 50], [330, 50]]} /><W p={[[270, 190], [330, 190]]} />
        <circle cx={270} cy={50} r={5} fill={ACC} /><circle cx={270} cy={190} r={5} fill={ACC} />
        {mode === "court" && <><W p={[[330, 50], [330, 105]]} /><M a={[330, 105]} b={[330, 155]} letter="A" /><W p={[[330, 155], [330, 190]]} /></>}
        {mode === "charge" && <R a={[330, 50]} b={[330, 190]} label={Ω(rl)} labelSide={-1} c={ACC} />}
        {mode === "ouvert" && <><W p={[[330, 50], [330, 95]]} /><M a={[330, 95]} b={[330, 145]} letter="V" /><W p={[[330, 145], [330, 190]]} /></>}
        <T at={[430, 112]} c={ACC} bold size={16}>{mode === "court" ? eng(iout, "A") : `${vout.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`}</T>
      </svg>
    }>
      <Toggle items={[["ouvert", "Voltmètre (à vide)"], ["court", "Ampèremètre (court-circuit)"], ["charge", "Une charge"]]} value={mode} onPick={pick} />
      {mode === "charge" && <Pick label="Charge" values={E12} value={rl} onChange={setRl} fmt={Ω} />}
      <Readouts items={[
        ["Tension à vide", seen.has("ouvert") ? `${vth.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V` : "à mesurer"],
        ["Courant de court-circuit", seen.has("court") ? eng(vth / rth, "A") : "à mesurer"],
        ["Tension de sortie", `${vout.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`, "acc"],
      ]} />
    </LabBox>
  );
}

/** Régulateur à zener sur la pile de la radio : la résistance dynamique se comporte comme le bas d'un diviseur. */
export function LabZener({ but, onGoal }: LabProps) {
  const [vin, setVin] = useState(8.5);
  const [r, setR] = useState(330);
  const vz = 5.6, rd = 12;
  const iz = (v: number) => Math.max(0, (v - vz) / (r + rd));
  const vout = (v: number) => vz + rd * iz(v);
  const i = iz(vin);
  const imax = iz(9.6), imin = iz(7);
  const dv = vout(9.6) - vout(7);
  useGoal(but === "20mA" ? imax <= 0.0202 && imax >= 0.019 : false, onGoal);
  return (
    <LabBox view={
      <div className="lv2">
        <svg viewBox="0 0 420 165" className="lv">
          <W p={[[60, 45], [140, 45]]} /><W p={[[60, 140], [330, 140]]} />
          <W p={[[60, 45], [60, 65]]} /><W p={[[60, 115], [60, 140]]} />
          <Bat a={[60, 115]} b={[60, 65]} label={`${vin.toLocaleString("fr-FR")} V`} labelSide={1} />
          <R a={[140, 45]} b={[250, 45]} label={`R ${eng(r, "Ω")}`} />
          <W p={[[250, 45], [330, 45]]} /><Dot at={[250, 45]} />
          <D a={[250, 140]} b={[250, 45]} zener label="5,6 V" labelSide={1} />
          <T at={[350, 50]} c={ACC} bold anchor="start">{`${vout(vin).toLocaleString("fr-FR", { maximumFractionDigits: 3 })} V`}</T>
          <I at={[100, 45]} label={eng(i, "A")} />
        </svg>
        <Graph h={150} x={[7, 9.6]} y={[0, 0.04]} xl="pile (V)" yl="Iz (A)" curves={[{ f: iz, c: ACC }]} points={[{ at: [vin, i], c: RED }]} marks={[{ y: 0.02, c: RED, label: "20 mA" }]} />
      </div>
    }>
      <Slider label="Pile (neuve 9,6 V, usée 7 V)" value={vin} onChange={setVin} min={7} max={9.6} step={0.1} fmt={(x) => `${x.toLocaleString("fr-FR")} V`} />
      <Slider label="Résistance série R" value={r} onChange={setR} min={47} max={1000} step={1} unit="Ω" />
      <Readouts items={[["Iz de 7 à 9,6 V", `${eng(imin, "A")} → ${eng(imax, "A")}`, imax > 0.0202 ? "bad" : "acc"], ["Vout bouge de", eng(dv, "V")], ["Rdyn", "12 Ω"]]} />
    </LabBox>
  );
}

/** L'alarme « pile faible » de la radio : un diviseur sur la pile, une référence de 2,5 V, un comparateur et une LED. */
export function LabPileFaible({ but, onGoal }: LabProps) {
  const [vbat, setVbat] = useState(9);
  const [r1, setR1] = useState(12000);
  const [r5, setR5] = useState(2200);
  const r2 = 10000, vref = 2.5;
  const vx = (vbat * r2) / (r1 + r2);
  const on = vx < vref;
  const iled = on ? Math.max(0, vbat - 2) / r5 : 0;
  // Le seuil : la tension de pile pour laquelle X vaut exactement la référence.
  const seuil = (vref * (r1 + r2)) / r2;
  const iSeuil = (seuil - 2) / r5;
  useGoal(but === "7V" ? Math.abs(seuil - 7) <= 0.05 : but === "led" ? Math.abs(seuil - 7) <= 0.05 && iSeuil >= 0.0045 && iSeuil <= 0.0055 : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 540 260" className="lv">
        <W p={[[60, 20], [430, 20]]} /><T at={[50, 24]} c={ACC} anchor="end" bold>{`${vbat.toLocaleString("fr-FR")} V`}</T>
        <W p={[[110, 240], [430, 240]]} /><Gnd at={[270, 240]} />
        <Pot a={[110, 20]} b={[110, 128]} label={`R1 ${eng(r1, "Ω")}`} labelSide={1} />
        <R a={[110, 128]} b={[110, 240]} label="R2 10k" labelSide={1} />
        <R a={[430, 20]} b={[430, 128]} label="R3" />
        <D a={[430, 240]} b={[430, 128]} zener label="réf. 2,5 V" />
        <W p={[[110, 128], [180, 128], [180, 113], [215, 113]]} /><Dot at={[110, 128]} /><T at={[150, 120]} c={ACC} bold>X</T>
        <W p={[[430, 128], [385, 128], [385, 195], [200, 195], [200, 143], [215, 143]]} /><Dot at={[430, 128]} /><T at={[400, 120]} c={ACC} bold>Y</T>
        <Op at={[260, 128]} flip />
        <W p={[[305, 128], [340, 128]]} />
        <W p={[[340, 20], [340, 40]]} />
        <D a={[340, 40]} b={[340, 80]} led={on ? RED : undefined} />
        <R a={[340, 80]} b={[340, 128]} label={eng(r5, "Ω")} />
        <T at={[270, 226]} c={on ? RED : MUT} bold>{on ? "LED allumée : change la pile !" : "LED éteinte : pile en forme"}</T>
        <T at={[270, 176]} size={12}>{`X = ${vx.toFixed(2)} V · Y = ${vref.toFixed(2)} V`}</T>
      </svg>
    }>
      <Slider label="Tension de la pile" value={vbat} onChange={setVbat} min={6} max={9.6} step={0.05} fmt={(x) => `${x.toLocaleString("fr-FR")} V`} />
      <Slider label="R1 (potentiomètre de réglage)" value={r1} onChange={setR1} min={5000} max={25000} step={100} unit="Ω" />
      {but === "led" && <Slider label="R5 (LED)" value={r5} onChange={setR5} min={220} max={3300} step={10} unit="Ω" />}
      <Readouts items={[["Seuil d'alarme", `${seuil.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`, Math.abs(seuil - 7) <= 0.05 ? "ok" : "acc"], ["Courant LED", eng(iled, "A"), on ? "acc" : undefined], ["Comparateur", on ? "X < Y : sortie à la masse" : "X > Y : sortie haute"]]} />
    </LabBox>
  );
}
