"use client";

import { useState } from "react";
import { formatOhms } from "@/engine/e12";
import { ACC, Bat, D, Dot, Gnd, INK, Lamp, MUT, R, RED, Sw, T, W } from "../../schemas/parts";
import { LabBox, type LabProps, Pick, Readouts, Slider, Toggle, eng, useGoal } from "./kit";
import { Scope } from "./s13";

const Ω = formatOhms;
const nf = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });

/** Le voyant « PRÊT » du banc d'essai : allumé si (antenne ET secteur) OU bouton test. */
export function LabPortiere({ but, onGoal }: LabProps) {
  const [s, setS] = useState({ ant: false, sect: false, test: false });
  const [vus, setVus] = useState<string[]>(["000"]);
  const pret = (s.ant && s.sect) || s.test;
  const flip = (k: "ant" | "sect" | "test") => {
    const n = { ...s, [k]: !s[k] };
    setS(n);
    const id = `${+n.ant}${+n.sect}${+n.test}`;
    if (!vus.includes(id)) setVus([...vus, id]);
  };
  useGoal(but === "table" ? vus.length === 8 : false, onGoal);
  const rows = ["000", "001", "010", "011", "100", "101", "110", "111"];
  return (
    <LabBox view={
      <div className="lv2">
        <svg viewBox="0 0 440 210" className="lv">
          <W p={[[60, 170], [60, 30], [130, 30]]} />
          <Bat a={[60, 140]} b={[60, 70]} label="9 V" labelSide={1} />
          <W p={[[230, 30], [260, 30], [260, 60]]} />
          <rect x={130} y={14} width={100} height={32} rx={6} fill={pret ? "#4a3d10" : "#141416"} stroke={pret ? ACC : INK} strokeWidth={2.2} />
          <T at={[180, 36]} c={pret ? ACC : INK} bold>{pret ? "PRÊT" : "voyant"}</T>
          <W p={[[260, 60], [400, 60]]} /><Dot at={[260, 60]} />
          <Sw a={[260, 60]} b={[260, 110]} closed={s.ant} label="antenne" labelSide={1} />
          <Sw a={[260, 110]} b={[260, 160]} closed={s.sect} label="secteur" labelSide={1} />
          <Sw a={[400, 60]} b={[400, 160]} closed={s.test} label="test" labelSide={-1} />
          <W p={[[260, 160], [260, 170], [400, 170], [400, 160]]} />
          <W p={[[60, 170], [260, 170]]} /><Gnd at={[160, 170]} />
        </svg>
        <table className="ltab">
          <thead><tr><th>antenne</th><th>secteur</th><th>test</th><th>voyant</th></tr></thead>
          <tbody>{rows.map((r) => {
            const on = (r[0] === "1" && r[1] === "1") || r[2] === "1";
            const cur = r === `${+s.ant}${+s.sect}${+s.test}`;
            return <tr key={r} style={{ opacity: vus.includes(r) ? 1 : 0.3, outline: cur ? `1px solid ${ACC}` : undefined }}>
              <td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td style={{ color: on ? ACC : MUT }}>{vus.includes(r) ? (on ? "allumé" : "—") : "?"}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    }>
      <div className="lt">
        <button type="button" aria-pressed={s.ant} onClick={() => flip("ant")}>Antenne branchée</button>
        <button type="button" aria-pressed={s.sect} onClick={() => flip("sect")}>Alimentation secteur</button>
        <button type="button" aria-pressed={s.test} onClick={() => flip("test")}>Bouton test appuyé</button>
      </div>
      <Readouts items={[["Combinaisons essayées", `${vus.length} / 8`, vus.length === 8 ? "ok" : undefined], ["Logique", "(antenne ET secteur) OU test", "acc"]]} />
    </LabBox>
  );
}

/** Le va-et-vient de l'électricien : deux inverseurs, une lampe. */
export function LabVaEtVient({ but, onGoal }: LabProps) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [par, setPar] = useState({ a: false, b: false });
  const on = a === b;
  useGoal(but === "deux" ? par.a && par.b : false, onGoal);
  const yA = a === 0 ? 70 : 150, yB = b === 0 ? 70 : 150;
  return (
    <LabBox view={
      <svg viewBox="0 0 440 225" className="lv">
        <W p={[[60, 102], [60, 40], [120, 40], [120, 110]]} c={ACC} />
        <circle cx={60} cy={120} r={18} fill="#141416" stroke={INK} strokeWidth={2.2} />
        <path d="M50 120 q5 -10 10 0 t10 0" stroke={INK} strokeWidth={2.2} fill="none" />
        <T at={[36, 125]} anchor="end" c={MUT}>230 V</T>
        <W p={[[60, 138], [60, 200], [420, 200], [420, 110], [400, 110]]} />
        <circle cx={120} cy={110} r={4} fill={INK} />
        <line x1={120} y1={110} x2={180} y2={yA} stroke={ACC} strokeWidth={3} />
        <W p={[[180, 70], [280, 70]]} c={a === 0 && b === 0 ? ACC : INK} />
        <W p={[[180, 150], [280, 150]]} c={a === 1 && b === 1 ? ACC : INK} />
        {[[180, 70], [180, 150], [280, 70], [280, 150]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={4} fill={INK} />)}
        <line x1={340} y1={110} x2={280} y2={yB} stroke={ACC} strokeWidth={3} />
        <circle cx={340} cy={110} r={4} fill={INK} />
        <Lamp a={[340, 110]} b={[400, 110]} on={on} />
        <T at={[370, 82]} c={on ? ACC : MUT} bold>lampe</T>
        <T at={[150, 185]} c={MUT}>inverseur A</T>
        <T at={[310, 185]} c={MUT}>inverseur B</T>
        <T at={[230, 60]} c={MUT} size={12}>navette 1</T>
        <T at={[230, 168]} c={MUT} size={12}>navette 2</T>
      </svg>
    }>
      <div className="lt">
        <button type="button" onClick={() => { setA(1 - a); setPar({ ...par, a: true }); }}>Basculer A (entrée)</button>
        <button type="button" onClick={() => { setB(1 - b); setPar({ ...par, b: true }); }}>Basculer B (fond de la pièce)</button>
      </div>
      <Readouts items={[["Lampe", on ? "allumée" : "éteinte", on ? "acc" : undefined], ["A a commandé la lampe", par.a ? "oui" : "pas encore", par.a ? "ok" : undefined], ["B a commandé la lampe", par.b ? "oui" : "pas encore", par.b ? "ok" : undefined]]} />
    </LabBox>
  );
}

const LEDS = { rouge: { vf: 1.8, c: "#ff4a3a" }, vert: { vf: 2.1, c: "#4fd685" }, bleu: { vf: 3.4, c: "#5aa8ff" }, blanc: { vf: 3.2, c: "#f2f2f2" } };
type Couleur = keyof typeof LEDS;
const RS = [47, 68, 100, 150, 220, 270, 330, 470, 560, 680, 820, 1000, 1500, 2200, 3300, 4700];

/** Voyant à LED : chute de tension selon la couleur, résistance série. */
export function LabLED({ but, onGoal }: LabProps) {
  const [col, setCol] = useState<Couleur>(but === "bleu" ? "bleu" : "rouge");
  const [vs, setVs] = useState(5);
  const [r, setR] = useState(1000);
  const { vf, c } = LEDS[col];
  const i = Math.max(0, (vs - vf) / r);
  const grille = i > 0.03;
  const lum = grille ? 0 : Math.min(1, i / 0.01);
  useGoal(but === "rouge" ? col === "rouge" && vs === 5 && i >= 0.005 && i <= 0.0105
    : but === "bleu" ? col === "bleu" && vs === 9 && i >= 0.002 && i <= 0.0105 : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 420 220" className="lv">
        <W p={[[80, 40], [320, 40], [320, 70]]} /><W p={[[320, 150], [320, 190], [80, 190], [80, 160]]} /><W p={[[80, 40], [80, 90]]} />
        <Bat a={[80, 160]} b={[80, 90]} label={`${nf(vs, 1)} V`} labelSide={1} />
        <R a={[140, 40]} b={[260, 40]} label={Ω(r)} />
        <D a={[320, 70]} b={[320, 150]} led={grille ? "#333" : lum > 0.05 ? c : "#222"} label={`LED ${col}`} sub={`${nf(vf, 1)} V`} labelSide={-1} c={grille ? RED : INK} />
        {lum > 0.05 && <circle cx={320} cy={110} r={34} fill={c} opacity={0.25 * lum} />}
        <T at={[200, 214]} c={grille ? RED : lum > 0.2 ? ACC : MUT} bold>{grille ? "Trop de courant : la LED a grillé" : lum > 0.2 ? "Bon éclairage" : i > 0 ? "Trop faible pour bien voir" : "Éteinte : la tension ne suffit pas"}</T>
      </svg>
    }>
      <Toggle items={[["rouge", "Rouge"], ["vert", "Verte"], ["bleu", "Bleue"], ["blanc", "Blanche"]]} value={col} onPick={setCol} />
      <Pick label="Alimentation" values={[3.3, 5, 9, 12]} value={vs} onChange={setVs} fmt={(x) => `${nf(x, 1)} V`} />
      <Pick label="Résistance série" values={RS} value={r} onChange={setR} fmt={Ω} />
      <Readouts items={[["I = (V − Vf) / R", eng(i, "A"), grille ? "bad" : i >= 0.002 && i <= 0.01 ? "ok" : undefined], ["Plage utile", "2 à 10 mA"], ["Puissance dans R", eng(i * i * r, "W")]]} />
    </LabBox>
  );
}

/** Décodage des marquages : condensateurs, résistances et inductances CMS. */
const CODES: { m: string; type: string; options: string[]; ok: number; why: string }[] = [
  { m: "104", type: "Condensateur céramique", options: ["104 pF", "10 nF", "100 nF", "1 µF"], ok: 2, why: "10 suivi de 4 zéros : 100 000 pF = 100 nF." },
  { m: "472", type: "Résistance CMS", options: ["472 Ω", "4,7 kΩ", "47 kΩ", "4,72 Ω"], ok: 1, why: "47 suivi de 2 zéros : 4 700 Ω." },
  { m: "471K", type: "Condensateur céramique", options: ["471 kF", "470 pF à 10 %", "471 kΩ", "47 pF"], ok: 1, why: "47 × 10¹ pF = 470 pF ; le K est la tolérance (10 %), pas « kilo »." },
  { m: "4R7", type: "Résistance CMS", options: ["4,7 Ω", "47 Ω", "4,7 kΩ", "470 Ω"], ok: 0, why: "Le R tient lieu de virgule : 4,7 Ω." },
  { m: "1002", type: "Résistance CMS 1 %", options: ["1 002 Ω", "100 Ω", "10 kΩ", "1 kΩ"], ok: 2, why: "Code à 4 chiffres : 100 suivi de 2 zéros, 10 000 Ω." },
  { m: "2R2", type: "Inductance CMS", options: ["2,2 µH", "22 µH", "2,2 mH", "2,2 nH"], ok: 0, why: "Les bobines CMS se lisent en µH : 2R2 = 2,2 µH." },
  { m: "225", type: "Condensateur céramique CMS", options: ["225 pF", "2,2 nF", "22 nF", "2,2 µF"], ok: 3, why: "22 suivi de 5 zéros : 2 200 000 pF = 2,2 µF." },
  { m: "3n3", type: "Condensateur film", options: ["3,3 nF", "33 nF", "3,3 µF", "33 pF"], ok: 0, why: "Le n tient lieu de virgule : 3n3 = 3,3 nF." },
];

export function LabMarquage({ but, onGoal }: LabProps) {
  const [k, setK] = useState(0);
  const [choix, setChoix] = useState<number | null>(null);
  const [serie, setSerie] = useState(0);
  // « resistances » : seulement les marquages de résistances (les autres pièces viennent plus tard dans le cours).
  const liste = but === "resistances" ? CODES.filter((c) => c.type.startsWith("Résistance")) : but === "condos" ? CODES.filter((c) => !c.type.startsWith("Inductance")) : CODES;
  const item = liste[k % liste.length];
  useGoal(but === "serie" || but === "condos" ? serie >= 5 : but === "resistances" ? serie >= 3 : false, onGoal);
  const pick = (i: number) => {
    if (choix !== null) return;
    setChoix(i);
    setSerie(i === item.ok ? serie + 1 : 0);
  };
  return (
    <LabBox view={
      <div className="lv2" style={{ display: "grid", placeItems: "center", minHeight: 220, gap: 12 }}>
        <span style={{ color: MUT }}>{item.type}</span>
        <b style={{ fontSize: 44, letterSpacing: 4, fontFamily: "ui-monospace, monospace", background: "#1d1d20", border: "1px solid #2e2e33", borderRadius: 10, padding: "14px 26px" }}>{item.m}</b>
        {choix !== null && <p style={{ color: choix === item.ok ? "#4fd685" : "#ff5a4a", maxWidth: 420, textAlign: "center" }}>{choix === item.ok ? "Juste. " : "Non. "}{item.why}</p>}
      </div>
    }>
      <div className="lt">
        {item.options.map((o, i) => <button key={o} type="button" aria-pressed={choix === i} onClick={() => pick(i)}>{o}</button>)}
      </div>
      <div className="lt"><button type="button" disabled={choix === null} onClick={() => { setK(k + 1); setChoix(null); }}>Marquage suivant</button></div>
      <Readouts items={[["Série de bonnes réponses", `${serie} / 5`, serie >= 5 ? "ok" : undefined]]} />
    </LabBox>
  );
}

/** La sonde ×10 et son réglage (compensation). */
export function LabSonde({ but, onGoal }: LabProps) {
  const [cp, setCp] = useState(5e-12);
  const rp = 9e6, rs = 1e6, cs = 80e-12;
  const v0 = cp / (cp + cs), vInf = rs / (rp + rs);
  const tau = ((rp * rs) / (rp + rs)) * (cp + cs);
  const f = 1e3;
  const sq = (t: number) => {
    const ph = t % (1 / f), half = 0.5 / f;
    const up = ph < half;
    const x = up ? ph : ph - half;
    const lvl = vInf + (v0 - vInf) * Math.exp(-x / tau);
    return (up ? lvl : -lvl) * 5 - 0;
  };
  const ok = Math.abs(cp - 8.89e-12) / 8.89e-12 <= 0.04;
  useGoal(but === "compense" ? ok : false, onGoal);
  const zin = { r: rp + rs, c: (cp * cs) / (cp + cs) };
  return (
    <LabBox view={<Scope tdiv={2e-4} vdiv={0.2} labels={[ok ? "carré net : sonde compensée" : v0 > vInf ? "pointes : surcompensée" : "fronts arrondis : sous-compensée"]} traces={[{ f: sq, c: "#ffc700" }]} />}>
      <Slider label="Condensateur de la sonde Cp" value={cp} onChange={setCp} min={2e-12} max={40e-12} step={0.1e-12} unit="F" />
      <Readouts items={[["Rp (dans la sonde)", "9 MΩ"], ["Entrée scope + câble", "1 MΩ ∥ 80 pF"], ["Rp·Cp", eng(rp * cp, "s"), ok ? "ok" : undefined], ["Rs·Cs", eng(rs * cs, "s")], ["Vu du circuit", `${eng(zin.r, "Ω")} ∥ ${eng(zin.c, "F")}`]]} />
    </LabBox>
  );
}
