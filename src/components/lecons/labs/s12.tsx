"use client";

import { useEffect, useState } from "react";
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

/** Le testeur de pile : une charge qui imite la radio, une lecture à vide et une en charge. */
const PILES = { A: { e: 9.4, r: 1.5 }, B: { e: 9.1, r: 6 }, C: { e: 8.9, r: 22 } } as const;
type PileId = keyof typeof PILES;
export function LabTesteurPile({ but, onGoal }: LabProps) {
  const [pile, setPile] = useState<PileId>("A");
  const [rc, setRc] = useState(1000);
  const [appui, setAppui] = useState(false);
  const [vus, setVus] = useState<Set<PileId>>(new Set());
  const { e, r } = PILES[pile];
  const i = appui ? e / (r + rc) : 0;
  const u = e - r * i;
  const p = u * i;
  useEffect(() => {
    if (appui && rc === 330) setVus((s) => (s.has(pile) ? s : new Set(s).add(pile)));
  }, [appui, rc, pile]);
  useGoal(but === "charge" ? appui && i >= 0.02 && i <= 0.03 : but === "verdict" ? vus.size === 3 : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 540 240" className="lv">
        <rect x={30} y={30} width={150} height={180} rx={10} fill="none" stroke={MUT} strokeDasharray="6 5" />
        <T at={[105, 202]} size={12}>{`pile ${pile} (r cachée)`}</T>
        <W p={[[70, 190], [70, 60], [110, 60]]} />
        <Bat a={[70, 180]} b={[70, 90]} label={`E`} labelSide={1} />
        <R a={[110, 60]} b={[180, 60]} label="r ?" />
        <W p={[[180, 60], [250, 60]]} />
        <Sw a={[250, 60]} b={[330, 60]} closed={appui} label="poussoir" />
        <W p={[[330, 60], [380, 60], [380, 85]]} />
        <R a={[380, 85]} b={[380, 165]} label={eng(rc, "Ω")} labelSide={-1} c={ACC} hot={p > 0.25} />
        <W p={[[380, 165], [380, 190], [70, 190]]} />
        <W p={[[210, 60], [210, 100]]} /><Dot at={[210, 60]} />
        <M a={[210, 100]} b={[210, 160]} letter="V" />
        <W p={[[210, 160], [210, 190]]} /><Dot at={[210, 190]} />
        <T at={[470, 110]} c={ACC} bold size={22}>{`${u.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`}</T>
        <T at={[470, 136]} size={12}>{appui ? "lecture en charge" : "lecture à vide"}</T>
      </svg>
    }>
      <Toggle items={[["A", "Pile A"], ["B", "Pile B"], ["C", "Pile C"]]} value={pile} onPick={setPile} />
      <Pick label="Résistance de charge" values={[100, 150, 220, 330, 470, 680, 1000]} value={rc} onChange={setRc} fmt={(x) => eng(x, "Ω")} />
      <Toggle items={[["0", "Poussoir relâché"], ["1", "Poussoir appuyé"]]} value={appui ? "1" : "0"} onPick={(v) => setAppui(v === "1")} />
      <Readouts items={[["Voltmètre", `${u.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`, "acc"], ["Courant", eng(i, "A"), i >= 0.02 && i <= 0.03 ? "ok" : undefined], ["Puissance dans la charge", eng(p, "W"), p > 0.25 ? "bad" : undefined], ["Piles testées à 330 Ω", `${vus.size} / 3`]]} />
    </LabBox>
  );
}
