"use client";

import { useEffect, useState } from "react";
import { ACC, D, Dot, Gnd, INK, MUT, OK, Q, R, RED, T, W } from "../../schemas/parts";
import { Graph, LabBox, type LabProps, Pick, Readouts, Slider, Toggle, eng, useGoal } from "./kit";

/** Les mini-labos du niveau 2 · l'ampli à transistors. */

const VBE = 0.65;
const fr = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });

/** Un NPN, RC = 1 kΩ sur 12 V : le courant de base fixe le régime. */
export function LabRegimes({ but, onGoal }: LabProps) {
  const [ib, setIb] = useState(0);
  const [beta, setBeta] = useState(200);
  const icMax = (12 - 0.1) / 1000;
  const ic = Math.min(beta * ib, icMax);
  const vce = 12 - ic * 1000;
  const regime = ib <= 0 ? "bloqué" : beta * ib >= icMax ? "saturé" : "actif";
  const vbe = ib <= 0 ? 0.3 : Math.min(0.8, 0.6 + 0.026 * Math.log(1 + ib / 1e-6));
  // La leçon du gain en courant (but « actif ») ne connaît pas encore les trois états ni VCE.
  const etats = but !== "actif";
  useGoal(but === "actif" ? regime === "actif" && ic >= 0.004 && ic <= 0.008 : but === "sature" ? regime === "saturé" : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 540 240" className="lv">
        <W p={[[300, 20], [300, 40]]} /><T at={[300, 14]} c={INK}>+12 V</T>
        <R a={[300, 40]} b={[300, 100]} label="1 kΩ" labelSide={1} hot={regime === "saturé"} />
        <Q at={[288, 140]} />
        <W p={[[300, 180], [300, 215]]} /><Gnd at={[300, 215]} />
        <W p={[[120, 140], [258, 140]]} /><T at={[100, 144]} c={ACC}>IB</T>
        {etats && <T at={[450, 90]} c={regime === "saturé" ? RED : regime === "actif" ? OK : MUT} bold size={20}>{regime}</T>}
        {etats && <T at={[450, 120]} c={INK} size={13}>{`VCE = ${fr(vce)} V`}</T>}
        <T at={[450, 145]} c={INK} size={13}>{`IC = ${eng(ic, "A")}`}</T>
      </svg>
    }>
      <Slider label="Courant de base" value={ib} onChange={setIb} min={0} max={0.0001} step={0.000001} unit="A" />
      <Pick label="β du transistor" values={[110, 200, 300, 450]} value={beta} onChange={setBeta} fmt={(x) => String(x)} />
      <Readouts items={etats ? [["VBE", `${fr(vbe)} V`], ["β × IB", eng(beta * ib, "A")], ["IC réel", eng(ic, "A"), "acc" as const], ["VCE", `${fr(vce)} V`, regime === "saturé" ? "ok" as const : undefined], ["Puissance", eng(vce * ic, "W")]] : [["VBE", `${fr(vbe)} V`], ["β × IB", eng(beta * ib, "A")], ["Courant de collecteur IC", eng(ic, "A"), "acc" as const]]} />
    </LabBox>
  );
}

/** Le relais de 400 Ω sous 12 V, commandé en 5 V : choisir RB. */
export function LabInter({ but, onGoal }: LabProps) {
  const RBS = [220, 470, 1000, 1500, 2200, 4700, 10000, 22000, 47000];
  const [rb, setRb] = useState(47000);
  const ic0 = 12 / 400;
  const ib = (5 - VBE) / rb;
  const ok = (beta: number) => beta * ib >= ic0;
  const pire = ok(110), vce = pire ? 0.1 : 12 - 110 * ib * 400;
  useGoal(but === "sature" ? pire && ib * 110 >= ic0 * 1.5 && ib <= 0.005 : but === "pire" ? pire : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 540 240" className="lv">
        <W p={[[300, 20], [300, 40]]} /><T at={[300, 14]} c={INK}>+12 V</T>
        <R a={[300, 40]} b={[300, 100]} label="bobine 400 Ω" labelSide={1} />
        <D a={[380, 100]} b={[380, 40]} label="roue libre" labelSide={-1} />
        <W p={[[300, 100], [380, 100]]} /><W p={[[300, 40], [380, 40]]} />
        <Q at={[288, 140]} />
        <W p={[[300, 180], [300, 215]]} /><Gnd at={[300, 215]} />
        <W p={[[90, 140], [130, 140]]} /><T at={[70, 144]} c={INK}>5 V</T>
        <R a={[130, 140]} b={[258, 140]} label={eng(rb, "Ω")} c={ACC} />
        <T at={[470, 120]} c={pire ? OK : RED} bold>{pire ? "relais collé" : "pas sûr…"}</T>
      </svg>
    }>
      <Pick label="Résistance de base" values={RBS} value={rb} onChange={setRb} fmt={(x) => eng(x, "Ω")} />
      <Readouts items={[["Courant de bobine visé", eng(ic0, "A")], ["IB", eng(ib, "A"), ib > 0.005 ? "bad" : undefined], ["IC / IB", fr(ic0 / ib, 1)], ["VCE avec β = 110", `${fr(Math.max(0.1, vce))} V`, pire ? "ok" : "bad"]]} />
    </LabBox>
  );
}

/** Un PNP côté + sur 12 V, commandé depuis une sortie 5 V : en direct ou par un NPN intermédiaire. */
export function LabPnp({ but, onGoal }: LabProps) {
  const [montage, setMontage] = useState<"direct" | "npn">("direct");
  const [cmd, setCmd] = useState<"0" | "5">("0");
  const npn = montage === "npn";
  const on = npn ? cmd === "5" : true;
  useGoal(but === "eteint" ? !on : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 540 250" className="lv">
        <W p={[[150, 25], [400, 25]]} /><T at={[120, 29]} c={INK}>+12 V</T>
        <Q at={[388, 75]} pnp flip label="PNP" />
        <W p={[[400, 25], [400, 35]]} /><W p={[[400, 115], [400, 140]]} />
        <R a={[400, 140]} b={[400, 205]} label="préampli" labelSide={-1} c={on ? ACC : MUT} hot={on} />
        <Gnd at={[400, 205]} />
        <R a={[300, 25]} b={[300, 75]} label="rappel" labelSide={-1} />
        <W p={[[300, 75], [358, 75]]} /><Dot at={[300, 75]} />
        {npn ? (
          <>
            <R a={[300, 75]} b={[300, 130]} label="R" labelSide={-1} />
            <Q at={[288, 170]} label="NPN" />
            <W p={[[300, 210], [300, 225]]} /><Gnd at={[300, 225]} />
            <R a={[150, 170]} b={[258, 170]} label="RB" />
            <W p={[[120, 170], [150, 170]]} /><T at={[95, 174]} c={ACC} bold>{`${cmd} V`}</T>
          </>
        ) : (
          <>
            <W p={[[300, 75], [300, 170]]} />
            <R a={[150, 170]} b={[300, 170]} label="RB" />
            <W p={[[120, 170], [150, 170]]} /><T at={[95, 174]} c={ACC} bold>{`${cmd} V`}</T>
          </>
        )}
        <T at={[480, 80]} c={on ? ACC : OK} bold size={18}>{on ? "allumé" : "éteint"}</T>
      </svg>
    }>
      <Toggle items={[["direct", "Commande directe"], ["npn", "Avec un NPN intermédiaire"]]} value={montage} onPick={setMontage} />
      <Toggle items={[["0", "Sortie de la carte : 0 V"], ["5", "Sortie de la carte : 5 V"]]} value={cmd} onPick={setCmd} />
      <Readouts items={[["Émetteur du PNP", "12 V"], npn ? ["Base du PNP", on ? "tirée vers la masse" : "rappelée au +"] : ["Sortie de la carte sous l'émetteur", `${12 - Number(cmd)} V`, "bad" as const], ["PNP", on ? "saturé" : "bloqué"], ["Préampli", on ? "alimenté" : "éteint", on ? undefined : "ok" as const]]} />
    </LabBox>
  );
}

/** Suiveur : base réglable, RE et charge par condensateur. */
export function LabSuiveur({ but, onGoal }: LabProps) {
  const [vb, setVb] = useState(6.85);
  const [re, setRe] = useState(6200);
  const [rl, setRl] = useState(10000);
  const [amp, setAmp] = useState(0.5);
  const beta = 200;
  const ve = Math.max(0, vb - VBE);
  const ie = ve / re;
  const ib = ie / (beta + 1);
  const rp = (re * rl) / (re + rl);
  const basNeg = ie * rp;
  const clipBas = amp > basNeg;
  const clipHaut = ve + amp > 11.8;
  const [vus, setVus] = useState(false);
  useEffect(() => { if (rl === 220 && clipBas) setVus(true); }, [rl, clipBas]);
  useGoal(but === "suit" ? ie >= 0.005 && ib < 50e-6 : but === "ecrete" ? vus : but === "recopie" ? Math.abs(ve - 5) < 0.03 : but === "centre" ? amp >= 1.99 && !clipBas && !clipHaut : false, onGoal);
  const out = (t: number) => {
    const s = amp * Math.sin(2 * Math.PI * t);
    return Math.max(-basNeg, Math.min(11.8 - ve, s));
  };
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 150" className="lv">
          <W p={[[260, 10], [260, 40]]} /><T at={[260, 8]} c={INK} size={11}>+12 V</T>
          <Q at={[248, 80]} />
          <W p={[[260, 120], [260, 130]]} /><Dot at={[260, 125]} />
          <W p={[[120, 80], [218, 80]]} /><T at={[100, 84]} c={ACC}>{`${fr(vb)} V`}</T>
          <T at={[400, 60]} c={INK} size={13}>{`VE = ${fr(ve)} V`}</T>
          <T at={[400, 85]} c={INK} size={13}>{`RE = ${eng(re, "Ω")}, charge ${eng(rl, "Ω")}`}</T>
          <T at={[400, 110]} c={clipBas || clipHaut ? RED : OK} size={13} bold>{clipBas ? "écrête en bas" : clipHaut ? "écrête en haut" : "recopie propre"}</T>
        </svg>
        <Graph w={540} h={150} x={[0, 2]} y={[-2.2, 2.2]} curves={[{ f: (t) => amp * Math.sin(2 * Math.PI * t), c: MUT, dash: true }, { f: out, c: ACC }]} xl="temps" yl="sortie (alternatif)" />
      </div>
    }>
      <Slider label="Tension de base" value={vb} onChange={setVb} min={1} max={11} step={0.05} unit="V" fmt={(x) => `${fr(x)} V`} />
      <Pick label="Résistance d'émetteur" values={[470, 1000, 2200, 6200, 10000]} value={re} onChange={setRe} fmt={(x) => eng(x, "Ω")} />
      <Pick label="Charge (par condensateur)" values={[220, 1000, 10000, 100000]} value={rl} onChange={setRl} fmt={(x) => eng(x, "Ω")} />
      <Slider label="Signal crête" value={amp} onChange={setAmp} min={0.1} max={2} step={0.05} fmt={(x) => `${fr(x)} V`} />
      <Readouts items={[["Courant d'émetteur", eng(ie, "A"), ie >= 0.005 ? "ok" : undefined], ["Courant de base", eng(ib, "A"), ib < 50e-6 ? "ok" : "bad"], ["Marge vers le bas", `${fr(basNeg)} V`]]} />
    </LabBox>
  );
}

/** Source de courant : 10 mA sur 12 V, VE = 2 V ; la charge varie. */
export function LabSourceCourant({ but, onGoal }: LabProps) {
  const LOADS = [0, 100, 220, 470, 680, 820, 1000, 1200, 1500];
  const [rl, setRl] = useState(100);
  const iSet = 0.01, ve = 2;
  const compliance = 12 - ve - 0.2;
  const i = rl * iSet <= compliance ? iSet : (12 - ve - 0.1) / (rl + ve / iSet) + 0 * rl;
  const tient = rl * iSet <= compliance;
  const [max, setMax] = useState(false);
  useEffect(() => { if (rl === 820 && tient) setMax(true); }, [rl, tient]);
  useGoal(but === "compliance" ? max && rl >= 820 : but === "tient" ? tient && rl >= 470 : false, onGoal);
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 150" className="lv">
          <W p={[[260, 10], [260, 20]]} /><T at={[260, 8]} c={INK} size={11}>+12 V</T>
          <R a={[260, 20]} b={[260, 60]} label={`charge ${eng(rl, "Ω")}`} labelSide={1} c={ACC} />
          <Q at={[248, 95]} />
          <R a={[260, 135]} b={[260, 150]} label="RE 200 Ω" labelSide={1} />
          <W p={[[150, 95], [218, 95]]} /><T at={[120, 99]} c={INK}>2,65 V</T>
          <T at={[440, 70]} c={tient ? OK : RED} bold size={16}>{tient ? "le courant tient" : "saturé : le courant chute"}</T>
        </svg>
        <Graph w={540} h={150} x={[0, 1500]} y={[0, 0.012]} curves={[{ f: (r) => (r * iSet <= compliance ? iSet : (12 - ve - 0.1) / (r + 200)), c: ACC }]} points={[{ at: [rl, i], c: tient ? OK : RED }]} marks={[{ x: compliance / iSet, c: MUT, label: "limite" }]} xl="charge (Ω)" yl="courant" />
      </div>
    }>
      <Pick label="Résistance de charge" values={LOADS} value={rl} onChange={setRl} fmt={(x) => eng(x, "Ω")} />
      <Readouts items={[["Courant", eng(i, "A"), tient ? "ok" : "bad"], ["Tension sur la charge", `${fr(rl * i)} V`], ["VCE du transistor", `${fr(Math.max(0.1, 12 - ve - rl * i))} V`]]} />
    </LabBox>
  );
}

/** Émetteur commun à 1 mA, RC = 4,7 kΩ : RE règle gain et linéarité. */
export function LabEmetteurCommun({ but, onGoal }: LabProps) {
  const [re, setRe] = useState(0);
  const [vin, setVin] = useState(0.02);
  const rc = 4700, ic0 = 0.001;
  // Réponse vraie : ΔIC obtenu en résolvant ve = VT ln(IC/IC0) + RE (IC − IC0), sortie = −RC ΔIC.
  const icOf = (v: number) => {
    let ic = ic0;
    for (let k = 0; k < 40; k++) {
      const f = 0.025 * Math.log(ic / ic0) + re * (ic - ic0) - v;
      const d = 0.025 / ic + re;
      ic = Math.max(1e-7, Math.min(0.0023, ic - f / d));
    }
    return ic;
  };
  const out = (t: number) => -rc * (icOf(vin * Math.sin(2 * Math.PI * t)) - ic0);
  const g = rc / (re + 25);
  const hi = -out(0.25), lo = out(0.75);
  const asym = Math.abs(hi - lo) / Math.max(1e-9, (hi + lo) / 2);
  const propre = asym < 0.1;
  useGoal(but === "lineaire" ? g >= 15 && g <= 25 && propre && vin >= 0.05 : but === "dix" ? re === 470 && vin >= 0.05 : false, onGoal);
  return (
    <LabBox view={
      <Graph w={540} h={240} x={[0, 2]} y={[-6, 6]} curves={[{ f: (t) => vin * g * Math.sin(2 * Math.PI * t) * -1, c: MUT, dash: true }, { f: out, c: ACC }]} xl="temps" yl="sortie (V)" />
    }>
      <Pick label="Résistance d'émetteur" values={[0, 47, 100, 220, 330, 470, 1000]} value={re} onChange={setRe} fmt={(x) => (x === 0 ? "aucune" : eng(x, "Ω"))} />
      <Slider label="Signal d'entrée crête" value={vin} onChange={setVin} min={0.005} max={0.2} step={0.005} fmt={(x) => eng(x, "V")} />
      <Readouts items={[[but === "dix" ? "Gain mesuré" : "Gain prévu RC / (RE + re)", fr(g, 1), (but === "dix" ? re === 470 : g >= 15 && g <= 25) ? "ok" : undefined], ["Crête haute / basse", `${fr(hi)} / ${fr(lo)} V`], ["Forme", propre ? "propre" : "déformée", propre ? "ok" : "bad"]]} />
    </LabBox>
  );
}

/** Paire différentielle, queue de 1 mA, RC = 10 kΩ. */
export function LabDiff({ but, onGoal }: LabProps) {
  const [v1, setV1] = useState(0);
  const [v2, setV2] = useState(0);
  const [queue, setQueue] = useState<"source" | "resistance">("source");
  const vd = v1 - v2, vcm = (v1 + v2) / 2;
  const it = queue === "source" ? 0.001 : Math.max(0, (vcm - VBE + 12) / 11300);
  const i1 = it / (1 + Math.exp(-vd / 0.025));
  const i2 = it - i1;
  const vs = 12 - 10000 * i2;
  const [base, setBase] = useState<number | null>(null);
  useEffect(() => { if (Math.abs(vd) < 0.0005 && Math.abs(vcm) < 0.05) setBase(vs); }, [vd, vcm, vs]);
  const [vuR, setVuR] = useState(false);
  useEffect(() => { if (queue === "resistance" && Math.abs(vcm) >= 1 && Math.abs(vd) < 0.0005) setVuR(true); }, [queue, vcm, vd]);
  useGoal(but === "commun" ? queue === "source" && base !== null && Math.abs(vcm) >= 1 && Math.abs(vd) < 0.0005 && Math.abs(vs - base) < 0.05 : but === "partage" ? i1 >= 0.0008 : but === "queue" ? vuR && queue === "source" && Math.abs(vcm) >= 1 && Math.abs(vd) < 0.0005 : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 540 240" className="lv">
        <T at={[270, 20]} c={MUT} size={12}>{`queue : ${queue === "source" ? "source de courant de 1 mA" : "simple résistance"}`}</T>
        <rect x={120} y={60} width={Math.max(2, 300 * (i1 / 0.0013))} height={30} fill={ACC} />
        <T at={[100, 80]} c={INK} anchor="end">I1</T><T at={[440, 80]} c={INK} anchor="start">{eng(i1, "A")}</T>
        <rect x={120} y={110} width={Math.max(2, 300 * (i2 / 0.0013))} height={30} fill={INK} />
        <T at={[100, 130]} c={INK} anchor="end">I2</T><T at={[440, 130]} c={INK} anchor="start">{eng(i2, "A")}</T>
        <T at={[270, 190]} c={ACC} bold size={20}>{`sortie : ${fr(vs)} V`}</T>
      </svg>
    }>
      <Toggle items={[["source", "Queue : source"], ["resistance", "Queue : résistance"]]} value={queue} onPick={setQueue} />
      <Slider label="Entrée 1" value={v1} onChange={setV1} min={-3} max={3} step={0.001} fmt={(x) => `${fr(6 + x, 3)} V`} />
      <Slider label="Entrée 2" value={v2} onChange={setV2} min={-3} max={3} step={0.001} fmt={(x) => `${fr(6 + x, 3)} V`} />
      <Readouts items={[["Écart entre les entrées", eng(vd, "V")], ["Moyenne des entrées", `${fr(6 + vcm)} V`], ["Courant de queue", eng(it, "A")]]} />
    </LabBox>
  );
}

/** Push-pull : sans polarisation, une diode, deux diodes. */
export function LabPushPull({ but, onGoal }: LabProps) {
  const [pol, setPol] = useState<"0" | "1" | "2">("0");
  const [amp, setAmp] = useState(1);
  const ouvert = Number(pol) * 0.325;
  const out = (t: number) => {
    const v = amp * Math.sin(2 * Math.PI * t);
    const d = Math.max(0, VBE - ouvert);
    return Math.abs(v) <= d ? 0 : v - Math.sign(v) * d;
  };
  useGoal(but === "propre" ? pol === "2" : but === "croisement" ? pol === "0" && amp <= 0.8 : false, onGoal);
  return (
    <LabBox view={
      <Graph w={540} h={240} x={[0, 2]} y={[-3.2, 3.2]} curves={[{ f: (t) => amp * Math.sin(2 * Math.PI * t), c: MUT, dash: true }, { f: out, c: pol === "2" ? OK : ACC }]} xl="temps" yl="sortie (V)" />
    }>
      <Toggle items={[["0", "Bases reliées"], ["1", "Une diode"], ["2", "Deux diodes"]]} value={pol} onPick={setPol} />
      <Slider label="Signal crête" value={amp} onChange={setAmp} min={0.3} max={3} step={0.05} fmt={(x) => `${fr(x)} V`} />
      <Readouts items={[["Zone morte", `±${fr(Math.max(0, VBE - ouvert))} V`, pol === "2" ? "ok" : "bad"], ["Crête en sortie", `${fr(Math.max(0, amp - Math.max(0, VBE - ouvert)))} V`], ["Courant de repos", pol === "2" ? "≈ 30 mA" : pol === "1" ? "≈ 0" : "0"]]} />
    </LabBox>
  );
}

/** Contre-réaction : G = A / (1 + A B). */
export function LabBoucle({ but, onGoal }: LabProps) {
  const [a, setA] = useState(2000);
  const [inv, setInv] = useState(28);
  const b = 1 / inv;
  const g = a / (1 + a * b);
  const [vu, setVu] = useState<[number, number]>([2000, 2000]);
  useEffect(() => { if (inv === 28) setVu(([lo, hi]) => [Math.min(lo, a), Math.max(hi, a)]); }, [a, inv]);
  const gOf = (x: number) => x / (1 + x / inv);
  const ecart = Math.abs(gOf(vu[1]) - gOf(vu[0])) / gOf(vu[1]);
  useGoal(but === "stable" ? inv === 28 && vu[1] / vu[0] >= 10 && ecart < 0.05 : false, onGoal);
  return (
    <LabBox view={
      <Graph w={540} h={240} x={[100, 20000, "log"]} y={[0, 40]} curves={[{ f: gOf, c: ACC }, { f: () => inv, c: MUT, dash: true }]} points={[{ at: [a, g], c: OK, label: fr(g, 1) }]} xl="gain propre A" yl="gain bouclé" />
    }>
      <Slider label="Gain propre A" value={a} onChange={setA} min={100} max={20000} log fmt={(x) => fr(x, 0)} />
      <Pick label="1 / B (fraction ramenée)" values={[5, 10, 28, 50]} value={inv} onChange={setInv} fmt={(x) => `1/${x}`} />
      <Readouts items={[["Gain de boucle A × B", fr(a * b, 1)], ["Gain bouclé", fr(g, 2), "acc"], ["A exploré (B = 1/28)", `${fr(vu[0], 0)} à ${fr(vu[1], 0)}`], ["Écart de gain", `${fr(ecart * 100, 1)} %`, ecart < 0.05 ? "ok" : "bad"]]} />
    </LabBox>
  );
}

/** Régulateur zener 12 V + deux diodes (13,3 V) + ballast Darlington, R = 470 Ω. */
export function LabRegulateur({ but, onGoal }: LabProps) {
  const [vin, setVin] = useState(17);
  const [il, setIl] = useState(0.1);
  const vb = 13.3, rs = 470, beta = 1000;
  const iR = Math.max(0, (vin - vb) / rs);
  const ib = il / beta;
  const iz = iR - ib;
  const regule = iz >= 0.001;
  const vout = regule ? 12 : Math.max(0, vin - rs * ib - 1.3);
  const p = (vin - vout) * il;
  useGoal(but === "regule" ? regule && vin >= 19 && il >= 0.4 : but === "bas" ? regule && vin <= 16 && il >= 0.4 : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 540 240" className="lv">
        <W p={[[40, 60], [250, 60]]} /><T at={[40, 50]} c={INK} anchor="start">{`${fr(vin)} V`}</T>
        <R a={[110, 60]} b={[110, 140]} label="470 Ω" labelSide={-1} />
        <W p={[[110, 140], [270, 140], [270, 110]]} /><Dot at={[110, 140]} />
        <D a={[110, 220]} b={[110, 140]} zener label="12 V + 2 diodes" labelSide={-1} />
        <W p={[[290, 60], [440, 60]]} />
        <rect x={250} y={44} width={40} height={40} rx={4} fill="none" stroke={p > 1.5 ? RED : INK} strokeWidth={2} />
        <T at={[270, 34]} c={p > 1.5 ? RED : MUT} size={11}>ballast</T>
        <T at={[470, 64]} c={regule ? OK : RED} bold size={18}>{`${fr(vout)} V`}</T>
        <W p={[[40, 220], [440, 220]]} /><Gnd at={[260, 220]} />
      </svg>
    }>
      <Slider label="Tension d'entrée" value={vin} onChange={setVin} min={14} max={19} step={0.1} fmt={(x) => `${fr(x, 1)} V`} />
      <Slider label="Courant de charge" value={il} onChange={setIl} min={0} max={0.5} step={0.01} unit="A" />
      <Readouts items={[["Courant dans la zener", eng(Math.max(0, iz), "A"), regule ? "ok" : "bad"], ["Sortie", `${fr(vout)} V`, regule ? "ok" : "bad"], ["Chaleur du ballast", eng(p, "W"), p > 1.5 ? "bad" : undefined]]} />
    </LabBox>
  );
}
