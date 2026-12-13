"use client";

import { useState } from "react";
import { ACC, Bat, I, INK, Lamp, M, MUT, RED, Sw, T, W } from "../../schemas/parts";
import { LabBox, type LabProps, Pick, Readouts, Toggle, eng, useGoal } from "./kit";

/** Le tout premier circuit : une pile, un interrupteur, une ampoule, et un fil que l'on peut débrancher. */
export function LabCircuit({ but, onGoal }: LabProps) {
  const [sw, setSw] = useState<"o" | "f">("o");
  const [fil, setFil] = useState<"non" | "oui">("non");
  const [vu, setVu] = useState({ allume: false, eteint: false });
  const on = sw === "f" && fil === "oui";
  const seen = { allume: vu.allume || on, eteint: vu.eteint || (vu.allume && !on) };
  if (seen.allume !== vu.allume || seen.eteint !== vu.eteint) setVu(seen);
  useGoal(but === "allume" ? on : but === "coupe" ? seen.allume && seen.eteint : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 420 220" className="lv">
        <W p={[[80, 150], [80, 190], [fil === "oui" ? 340 : 200, 190]]} />
        {fil === "oui" ? <W p={[[340, 190], [340, 150]]} /> : <W p={[[250, 190], [340, 190], [340, 150]]} c={MUT} dash />}
        <W p={[[80, 80], [80, 40], [150, 40]]} /><W p={[[230, 40], [340, 40], [340, 80]]} />
        <Bat a={[80, 150]} b={[80, 80]} label="pile" labelSide={1} />
        <Sw a={[150, 40]} b={[230, 40]} closed={sw === "f"} label="interrupteur" />
        <Lamp a={[340, 80]} b={[340, 150]} on={on} label="ampoule" labelSide={1} />
        {on && <I at={[285, 40]} label="le courant circule" />}
        {fil === "non" && <T at={[225, 178]} c={RED} size={12}>fil débranché</T>}
        <T at={[210, 214]} c={on ? ACC : MUT} bold={on}>{on ? "La boucle est fermée : l'ampoule brille" : "La boucle est ouverte : rien ne circule"}</T>
      </svg>
    }>
      <Toggle items={[["o", "Interrupteur ouvert"], ["f", "Interrupteur fermé"]]} value={sw} onPick={setSw} />
      <Toggle items={[["non", "Fil du retour débranché"], ["oui", "Fil du retour branché"]]} value={fil} onPick={setFil} />
      <Readouts items={[["Chemin de la borne + à la borne −", on ? "complet" : "coupé", on ? "ok" : "bad"], ["Ampoule", on ? "allumée" : "éteinte"]]} />
    </LabBox>
  );
}

/** Des piles de 1,5 V mises bout à bout : les tensions s'ajoutent, sauf si une pile est à l'envers. */
export function LabPiles({ but, onGoal }: LabProps) {
  const [n, setN] = useState(1);
  const [inv, setInv] = useState<"non" | "oui">("non");
  const v = 1.5 * (inv === "oui" && n > 1 ? n - 2 : n);
  useGoal(but === "6V" ? v === 6 : but === "envers" ? inv === "oui" && n === 4 : false, onGoal);
  const lum = Math.min(1, v / 6);
  return (
    <LabBox view={
      <svg viewBox="0 0 420 220" className="lv">
        {Array.from({ length: n }, (_, k) => {
          const x = 24 + k * 46, back = inv === "oui" && n > 1 && k === n - 1;
          return (
            <g key={k}>
              <rect x={x} y={70} width={38} height={70} rx={6} fill="none" stroke={back ? RED : INK} strokeWidth={2.4} />
              <T at={[x + 19, 62]} c={back ? RED : ACC} bold>{back ? "−" : "+"}</T>
              <T at={[x + 19, 158]} c={back ? RED : MUT} bold>{back ? "+" : "−"}</T>
              <T at={[x + 19, 110]} c={back ? RED : INK} size={12}>1,5 V</T>
            </g>
          );
        })}
        <circle cx={372} cy={105} r={22} fill={`rgba(255,199,0,${0.12 + 0.6 * lum})`} stroke={v > 6 ? RED : ACC} strokeWidth={2.4} />
        <T at={[372, 150]} size={12}>ampoule 6 V</T>
        <T at={[210, 204]} c={v > 6 ? RED : ACC} bold size={18}>{`Tension totale : ${v.toLocaleString("fr-FR")} V`}</T>
      </svg>
    }>
      <Pick label="Nombre de piles" values={[1, 2, 3, 4, 5, 6]} value={n} onChange={setN} fmt={(x) => `${x}`} />
      <Toggle items={[["non", "Toutes dans le même sens"], ["oui", "La dernière à l'envers"]]} value={inv} onPick={setInv} />
      <Readouts items={[["Tension totale", `${v.toLocaleString("fr-FR")} V`, v === 6 ? "ok" : v > 6 ? "bad" : undefined], ["Ampoule 6 V", v > 6 ? "trop poussée : elle grille" : v === 6 ? "pleine lumière" : v <= 0 ? "éteinte" : "faible"]]} />
    </LabBox>
  );
}

/** L'ampèremètre se place dans la boucle : avant ou après l'ampoule, il lit le même courant. */
export function LabAmperemetre({ but, onGoal }: LabProps) {
  const [pos, setPos] = useState<"avant" | "apres">("avant");
  const [n, setN] = useState(2);
  const [vu, setVu] = useState<string[]>(["avant"]);
  if (!vu.includes(pos)) setVu([...vu, pos]);
  const i = (1.5 * n) / 30;
  useGoal(but === "partout" ? vu.length === 2 : but === "100mA" ? n === 2 : false, onGoal);
  return (
    <LabBox view={
      <svg viewBox="0 0 420 220" className="lv">
        <W p={[[80, 150], [80, 190], [340, 190], [340, 150]]} />
        <W p={[[80, 80], [80, 40], [340, 40], [340, 80]]} />
        <Bat a={[80, 150]} b={[80, 80]} label={`${(1.5 * n).toLocaleString("fr-FR")} V`} labelSide={1} />
        <Lamp a={[340, 80]} b={[340, 150]} on label="ampoule" labelSide={1} />
        {pos === "avant" ? <M a={[170, 40]} b={[250, 40]} letter="A" label={eng(i, "A")} /> : <M a={[250, 190]} b={[170, 190]} letter="A" label={eng(i, "A")} labelSide={1} />}
        <I at={pos === "avant" ? [210, 190] : [210, 40]} dir={pos === "avant" ? "left" : "right"} />
        <T at={[210, pos === "avant" ? 214 : 20]} c={MUT} size={12}>un seul chemin : un seul courant</T>
      </svg>
    }>
      <Toggle items={[["avant", "Ampèremètre avant l'ampoule"], ["apres", "Ampèremètre après l'ampoule"]]} value={pos} onPick={setPos} />
      <Pick label="Piles de 1,5 V" values={[1, 2, 3, 4]} value={n} onChange={setN} fmt={(x) => `${x}`} />
      <Readouts items={[["Courant lu", eng(i, "A"), "acc"], ["Positions essayées", `${vu.length} sur 2`, vu.length === 2 ? "ok" : undefined]]} />
    </LabBox>
  );
}

const PREFIXES: [string, number, string][] = [["M", 1e6, "méga"], ["k", 1e3, "kilo"], ["", 1, "aucun"], ["m", 1e-3, "milli"], ["µ", 1e-6, "micro"]];
const VALEURS: [number, string][] = [[0.02, "A"], [4700, "Ω"], [0.00015, "A"], [2200000, "Ω"], [0.33, "V"]];

/** Choisir le préfixe qui donne un nombre facile à lire, entre 1 et 999. */
export function LabPrefixes({ but, onGoal }: LabProps) {
  const [k, setK] = useState(0);
  const [p, setP] = useState("");
  const [ok, setOk] = useState(0);
  const [val, unit] = VALEURS[k % VALEURS.length];
  const mult = PREFIXES.find(([s]) => s === p)![1];
  const n = val / mult;
  const bon = n >= 0.9995 && n < 1000;
  useGoal(but === "trois" ? ok >= 3 : false, onGoal);
  const txt = (x: number) => x.toLocaleString("fr-FR", { maximumFractionDigits: 9 });
  return (
    <LabBox view={
      <svg viewBox="0 0 420 200" className="lv">
        <T at={[210, 40]} size={13}>Valeur brute</T>
        <T at={[210, 72]} c={INK} bold size={24}>{`${txt(val)} ${unit}`}</T>
        <T at={[210, 118]} size={13}>Avec le préfixe choisi</T>
        <T at={[210, 152]} c={bon ? ACC : RED} bold size={26}>{`${txt(+n.toPrecision(6))} ${p}${unit}`}</T>
        <T at={[210, 186]} c={bon ? ACC : MUT} size={13}>{bon ? "Nombre entre 1 et 999 : facile à lire et à dire" : n < 1 ? "Trop de zéros après la virgule" : "Trop de zéros avant la virgule"}</T>
      </svg>
    }>
      <Toggle items={PREFIXES.map(([s, , nom]) => [s, s ? `${s} (${nom})` : "sans préfixe"] as [string, string])} value={p} onPick={setP} />
      <div className="lt">
        <button type="button" disabled={!bon} onClick={() => { setOk(ok + 1); setK(k + 1); setP(""); }}>Valider et passer à la suivante</button>
      </div>
      <Readouts items={[["Valeurs bien écrites", `${ok} sur 3`, ok >= 3 ? "ok" : undefined]]} />
    </LabBox>
  );
}
