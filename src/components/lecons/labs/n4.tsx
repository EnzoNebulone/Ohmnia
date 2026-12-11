"use client";

import { useState } from "react";
import { ACC, Dot, Gnd, INK, MUT, OK, Op, R, RED, T, W } from "../../schemas/parts";
import { Graph, LabBox, type LabProps, Pick, Readouts, Slider, Toggle, eng, useGoal } from "./kit";

/** Les mini-labos du niveau 4 · le studio de la radio, à amplificateurs opérationnels. */

const fr = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
const E12 = [1000, 1500, 2200, 3300, 4700, 6800, 10000, 15000, 22000, 33000, 47000, 68000, 100000, 150000, 220000, 330000, 470000];
const clip = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** 1 · Le voyant « À l'antenne » : un comparateur, avec ou sans hystérésis, sur le niveau du micro (qui tremble). */
export function LabComparateur({ but, onGoal }: LabProps) {
  const [seuil, setSeuil] = useState(2);
  const [hyst, setHyst] = useState(0);
  const bruit = 0.15;
  // Le niveau du micro monte lentement de 0 à 4 V, avec un tremblement de ±0,15 V.
  const sig = (t: number) => 4 * t + bruit * Math.sin(2 * Math.PI * 23 * t);
  let etat = false, bascules = 0;
  const out: number[] = [];
  for (let k = 0; k <= 400; k++) {
    const v = sig(k / 400);
    const haut = seuil + hyst / 2, bas = seuil - hyst / 2;
    const n: boolean = etat ? v > bas : v > haut;
    if (n !== etat) bascules++;
    etat = n;
    out.push(n ? 1 : 0);
  }
  const net = bascules === 1;
  useGoal(but === "net" ? net && seuil >= 1.5 && seuil <= 2.5 : false, onGoal);
  return (
    <LabBox view={
      <div>
        <Graph w={540} h={170} x={[0, 1]} y={[-0.2, 4.4]} curves={[
          { f: sig, c: MUT },
          { f: (t) => (out[Math.round(t * 400)] ? 4.2 : 0), c: ACC, n: 400 },
        ]} marks={[{ y: seuil + hyst / 2, c: OK, label: hyst ? "seuil haut" : "seuil" }, ...(hyst ? [{ y: seuil - hyst / 2, c: RED, label: "seuil bas" }] : [])]} xl="temps" yl="niveau du micro (V) · voyant" />
      </div>
    }>
      <Slider label="Seuil" value={seuil} onChange={setSeuil} min={0.5} max={3.5} step={0.05} fmt={(x) => `${fr(x)} V`} />
      <Slider label="Hystérésis (écart entre les deux seuils)" value={hyst} onChange={setHyst} min={0} max={1} step={0.05} fmt={(x) => `${fr(x)} V`} />
      <Readouts items={[["Basculements du voyant", String(bascules), net ? "ok" : "bad"], ["Verdict", net ? "un seul allumage, net" : "le voyant papillote", net ? "ok" : "bad"]]} />
    </LabBox>
  );
}

/** 2 · Le préampli micro : inverseur ou non inverseur, gain et écrêtage sur ±12 V. */
export function LabGain({ but, onGoal }: LabProps) {
  const [mode, setMode] = useState<"inv" | "non">("non");
  const [rf, setRf] = useState(47000);
  const [r1, setR1] = useState(4700);
  const [ve, setVe] = useState(0.02);
  const g = mode === "inv" ? -rf / r1 : 1 + rf / r1;
  const crete = Math.abs(g) * ve;
  const ecrete = crete > 10.5;
  const zin = mode === "inv" ? r1 : Infinity;
  useGoal(but === "micro" ? mode === "non" && crete >= 0.9 && crete <= 1.1 : but === "inverse" ? mode === "inv" && Math.abs(g + 10) < 0.5 : false, onGoal);
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 165" className="lv">
          {mode === "inv" ? (
            <>
              <T at={[40, 79]} c={INK} anchor="end">micro</T><W p={[[50, 75], [90, 75]]} />
              <R a={[90, 75]} b={[190, 75]} label={eng(r1, "Ω")} />
              <W p={[[190, 75], [255, 75]]} /><Dot at={[215, 75]} />
              <W p={[[215, 75], [215, 25]]} /><R a={[215, 25]} b={[350, 25]} label={eng(rf, "Ω")} /><W p={[[350, 25], [350, 90]]} />
              <Op at={[300, 90]} />
              <W p={[[255, 105], [240, 105], [240, 130]]} /><Gnd at={[240, 130]} />
            </>
          ) : (
            <>
              <T at={[40, 79]} c={INK} anchor="end">micro</T><W p={[[50, 75], [255, 75]]} />
              <Op at={[300, 90]} flip />
              <W p={[[255, 105], [230, 105], [230, 125]]} /><Dot at={[230, 125]} />
              <R a={[230, 125]} b={[360, 125]} label={eng(rf, "Ω")} labelSide={1} /><W p={[[360, 125], [360, 90]]} />
              <R a={[230, 125]} b={[150, 125]} label={eng(r1, "Ω")} labelSide={1} /><Gnd at={[150, 128]} />
            </>
          )}
          <W p={[[345, 90], [400, 90]]} /><T at={[470, 94]} c={ecrete ? RED : ACC} bold>{ecrete ? "écrêté !" : `gain ${fr(g, 1)}`}</T>
        </svg>
        <Graph w={540} h={150} x={[0, 2]} y={[-13, 13]} curves={[
          { f: (t) => clip(g * ve * Math.sin(2 * Math.PI * t), -10.5, 10.5), c: ecrete ? RED : ACC },
          { f: (t) => ve * Math.sin(2 * Math.PI * t), c: MUT, dash: true },
        ]} marks={[{ y: 10.5, c: MUT, label: "limite de sortie" }, { y: -10.5, c: MUT }]} xl="deux périodes" yl="V" />
      </div>
    }>
      <Toggle items={[["non", "Non inverseur"], ["inv", "Inverseur"]]} value={mode} onPick={setMode} />
      <Pick label="Rf" values={E12} value={rf} onChange={setRf} fmt={(x) => eng(x, "Ω")} />
      <Pick label="R1" values={E12} value={r1} onChange={setR1} fmt={(x) => eng(x, "Ω")} />
      <Pick label="Crête du micro" values={[0.005, 0.01, 0.02, 0.05, 0.1, 0.5, 1]} value={ve} onChange={setVe} fmt={(x) => eng(x, "V")} />
      <Readouts items={[["Gain", fr(g, 2), "acc"], ["Crête de sortie", eng(Math.min(crete, 10.5), "V"), ecrete ? "bad" : undefined], ["Résistance d'entrée", Number.isFinite(zin) ? eng(zin, "Ω") : "très grande"]]} />
    </LabBox>
  );
}

/** 3 · Le mélangeur : voix (sortie du préampli) et musique sur un sommateur inverseur, chacun sa résistance d'entrée. */
export function LabMixage({ but, onGoal }: LabProps) {
  const [r1, setR1] = useState(10000);
  const [r2, setR2] = useState(10000);
  const RF = 22000;
  const micro = 1, musique = 0.25;
  const g1 = RF / r1, g2 = RF / r2;
  const a1 = micro * g1, a2 = musique * g2;
  const total = a1 + a2;
  const ecrete = total > 10.5;
  const ok = !ecrete && Math.abs(a1 - 1) <= 0.15 && Math.abs(a2 - 0.5) <= 0.08;
  useGoal(but === "dosage" ? ok : false, onGoal);
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 152" className="lv">
          <T at={[62, 39]} c={INK} anchor="end">voix</T><W p={[[70, 35], [90, 35]]} /><R a={[90, 35]} b={[190, 35]} label={eng(r1, "Ω")} />
          <T at={[62, 89]} c={INK} anchor="end">musique</T><W p={[[70, 85], [90, 85]]} /><R a={[90, 85]} b={[190, 85]} label={eng(r2, "Ω")} labelSide={1} />
          <W p={[[190, 35], [230, 35], [230, 85]]} /><W p={[[190, 85], [275, 85]]} /><Dot at={[230, 85]} /><Dot at={[250, 85]} />
          <W p={[[250, 85], [250, 15]]} /><R a={[250, 15]} b={[380, 15]} label="22 kΩ" labelSide={1} /><W p={[[380, 15], [380, 100]]} />
          <Op at={[320, 100]} />
          <W p={[[275, 115], [262, 115], [262, 132]]} /><Gnd at={[262, 132]} />
          <W p={[[365, 100], [420, 100]]} /><T at={[480, 104]} c={ACC} bold>vers l'inverseur</T>
        </svg>
        <Graph w={540} h={150} x={[0, 1]} y={[-3, 3]} curves={[
          { f: (t) => -clip(a1 * Math.sin(2 * Math.PI * 5 * t) + a2 * Math.sin(2 * Math.PI * t), -10.5, 10.5), c: ACC },
          { f: (t) => -a2 * Math.sin(2 * Math.PI * t), c: MUT, dash: true },
        ]} xl="temps" yl="sortie (V)" />
      </div>
    }>
      <Pick label="Résistance de la voix (1 V de crête)" values={E12} value={r1} onChange={setR1} fmt={(x) => eng(x, "Ω")} />
      <Pick label="Résistance de la musique (0,25 V de crête)" values={E12} value={r2} onChange={setR2} fmt={(x) => eng(x, "Ω")} />
      <Readouts items={[["Voix en sortie", eng(a1, "V"), Math.abs(a1 - 1) <= 0.15 ? "ok" : undefined], ["Musique en sortie", eng(a2, "V"), Math.abs(a2 - 0.5) <= 0.08 ? "ok" : undefined], ["Les deux ne se gênent pas", "masse virtuelle", "acc"]]} />
    </LabBox>
  );
}

/** 4 · La ligne symétrique : un ampli de différence rejette le ronflement commun, si ses résistances sont appariées. */
export function LabLigne({ but, onGoal }: LabProps) {
  const [ecart, setEcart] = useState(5);
  const [mode, setMode] = useState<"simple" | "sym">("simple");
  const voix = 0.2, ronfle = 1;
  // Ampli de différence de gain 1 : réjection du mode commun ≈ (1 + G) / (4 × désappariement) pour 4 résistances au pire.
  const tol = ecart / 100;
  const residu = mode === "simple" ? ronfle : ronfle * Math.min(1, tol / 2 + 1e-4);
  const rapport = residu / voix;
  const cmrrDb = mode === "sym" ? 20 * Math.log10(ronfle / residu) : 0;
  useGoal(but === "propre" ? mode === "sym" && rapport <= 0.01 : false, onGoal);
  return (
    <LabBox view={
      <div>
        <Graph w={540} h={170} x={[0, 1]} y={[-1.4, 1.4]} curves={[
          { f: (t) => voix * Math.sin(2 * Math.PI * 8 * t) + residu * Math.sin(2 * Math.PI * t), c: rapport > 0.1 ? RED : ACC },
          { f: (t) => voix * Math.sin(2 * Math.PI * 8 * t), c: MUT, dash: true },
        ]} xl="temps" yl="sortie (V)" />
      </div>
    }>
      <Toggle items={[["simple", "Câble simple"], ["sym", "Ligne symétrique + différence"]]} value={mode} onPick={setMode} />
      {mode === "sym" && <Pick label="Tolérance des 4 résistances" values={[10, 5, 1, 0.5, 0.1, 0.01]} value={ecart} onChange={setEcart} fmt={(x) => `${fr(x)} %`} />}
      <Readouts items={[["Ronflement en sortie", eng(residu, "V"), rapport <= 0.01 ? "ok" : "bad"], ["Ronflement / voix", `${fr(rapport * 100, 1)} %`], ["Réjection du mode commun", mode === "sym" ? `${fr(cmrrDb, 0)} dB` : "aucune"]]} />
    </LabBox>
  );
}

/** 5 · La masse virtuelle sur la batterie de 12 V : un pont de résistances, suivi ou non d'un AOP. */
export function LabMasse({ but, onGoal }: LabProps) {
  const [r, setR] = useState(10000);
  const [suiveur, setSuiveur] = useState<"non" | "oui">("non");
  const [i, setI] = useState(0.002);
  const V = 12;
  // Thévenin du pont : 6 V derrière R/2. Avec le suiveur, la sortie de l'AOP tient le point milieu (75 Ω, jusqu'à 25 mA).
  const vmid = suiveur === "oui" ? (i <= 0.025 ? 6 - i * 0.01 : 6 - 0.025 * 75 - (i - 0.025) * 1000) : Math.max(0, 6 - i * (r / 2));
  const conso = V / (2 * r) + (suiveur === "oui" ? 0.0015 : 0);
  const ok = Math.abs(vmid - 6) <= 0.1;
  useGoal(but === "tient" ? ok && i >= 0.01 && conso < 0.003 : false, onGoal);
  return (
    <LabBox view={
      <div>
        <svg viewBox="0 0 540 150" className="lv">
          <W p={[[120, 10], [120, 22]]} /><T at={[120, 8]} c={INK} size={11}>+12 V</T>
          <R a={[120, 22]} b={[120, 70]} label={eng(r, "Ω")} labelSide={-1} />
          <Dot at={[120, 75]} /><W p={[[120, 70], [120, 80]]} />
          <R a={[120, 80]} b={[120, 128]} label={eng(r, "Ω")} labelSide={-1} /><Gnd at={[120, 130]} />
          {suiveur === "oui" ? (
            <>
              <W p={[[120, 75], [215, 75]]} /><Op at={[260, 90]} flip />
              <W p={[[215, 105], [200, 105], [200, 130], [320, 130], [320, 90]]} /><W p={[[305, 90], [380, 90]]} /><Dot at={[320, 90]} />
            </>
          ) : <W p={[[120, 75], [380, 75]]} />}
          <T at={[460, 70]} c={ok ? OK : RED} bold size={18}>{`${fr(vmid)} V`}</T>
          <T at={[460, 96]} c={MUT} size={12}>{`la masse du studio tire ${eng(i, "A")}`}</T>
        </svg>
      </div>
    }>
      <Toggle items={[["non", "Pont seul"], ["oui", "Pont + AOP suiveur"]]} value={suiveur} onPick={setSuiveur} />
      <Pick label="Résistances du pont" values={[1000, 2200, 10000, 47000, 100000]} value={r} onChange={setR} fmt={(x) => eng(x, "Ω")} />
      <Pick label="Courant demandé à la masse" values={[0, 0.0001, 0.001, 0.002, 0.005, 0.01, 0.02, 0.03]} value={i} onChange={setI} fmt={(x) => eng(x, "A")} />
      <Readouts items={[["Point milieu", `${fr(vmid)} V`, ok ? "ok" : "bad"], ["Consommation", eng(conso, "A"), conso < 0.003 ? "ok" : "bad"]]} />
    </LabBox>
  );
}

/** 6 · L'ampli casque : 32 Ω, limite de courant de l'AOP et vitesse de balayage. */
export function LabCasque({ but, onGoal }: LabProps) {
  const [amp, setAmp] = useState(1);
  const [booster, setBooster] = useState<"non" | "oui">("non");
  const [f, setF] = useState(1000);
  const RL = 32, IMAX = 0.025, SR = 0.3e6;
  const ipk = amp / RL;
  // Sur batterie : repos à 6 V, AOP de 1,5 à 10,5 V, 0,65 V perdus dans le push-pull.
  const limite = booster === "oui" ? 3.85 : Math.min(4.5, IMAX * RL);
  const pente = 2 * Math.PI * f * amp;
  const triangle = pente > SR;
  const ecrete = amp > limite;
  const pw = (Math.min(amp, limite) ** 2) / (2 * RL);
  useGoal(but === "fort" ? booster === "oui" && amp >= 2 && !ecrete && !triangle : but === "aigus" ? booster === "oui" && f === 20000 && amp >= 2 && !ecrete && !triangle : false, onGoal);
  return (
    <LabBox view={
      <div>
        <Graph w={540} h={170} x={[0, 2]} y={[-6, 6]} curves={[
          { f: (t) => {
            const v = amp * Math.sin(2 * Math.PI * t);
            if (!triangle) return clip(v, -limite, limite);
            // Limité par la pente : la sortie suit un triangle d'amplitude SR / (4 f).
            const a = Math.min(amp, SR / (4 * f));
            const ph = (t + 0.25) % 1;
            return clip(a * (ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph), -limite, limite);
          }, c: ecrete || triangle ? RED : ACC },
          { f: (t) => amp * Math.sin(2 * Math.PI * t), c: MUT, dash: true },
        ]} xl="deux périodes" yl="tension sur le casque (V)" />
      </div>
    }>
      <Toggle items={[["non", "AOP seul"], ["oui", "AOP + push-pull dans la boucle"]]} value={booster} onPick={setBooster} />
      <Slider label="Crête voulue sur le casque" value={amp} onChange={setAmp} min={0.2} max={5} step={0.1} fmt={(x) => `${fr(x, 1)} V`} />
      <Pick label="Fréquence" values={[100, 1000, 5000, 10000, 20000]} value={f} onChange={setF} fmt={(x) => eng(x, "Hz")} />
      <Readouts items={[["Courant crête", eng(ipk, "A"), booster === "non" && ipk > IMAX ? "bad" : undefined], ["Puissance dans le casque", eng(pw, "W")], ["Pente demandée", `${fr(pente / 1e6, 2)} V/µs`, triangle ? "bad" : undefined]]} />
    </LabBox>
  );
}

/** 7 · Le correcteur de tonalité : graves et aigus réglables autour d'un plat à 0 dB. */
export function LabTonalite({ but, onGoal }: LabProps) {
  const [graves, setGraves] = useState(0);
  const [aigus, setAigus] = useState(0);
  const FG = 200, FA = 3000;
  // Étagères du premier ordre : gain g aux basses fréquences (graves) et aux hautes (aigus).
  const shelf = (f: number, db: number, fc: number, bas: boolean) => {
    const k = 10 ** (db / 20);
    const x = bas ? fc / f : f / fc;
    return Math.sqrt((1 + (k * x) ** 2) / (1 + x * x));
  };
  const db = (f: number) => 20 * Math.log10(shelf(f, graves, FG, true) * shelf(f, aigus, FA, false));
  const voix = db(1000);
  useGoal(but === "voix" ? graves <= -6 && aigus >= 3 && Math.abs(voix) <= 2 : false, onGoal);
  return (
    <LabBox view={
      <Graph w={540} h={190} x={[20, 20000, "log"]} y={[-15, 15]} curves={[{ f: db, c: ACC }, { f: () => 0, c: MUT, dash: true }]} marks={[{ x: 1000, c: MUT, label: "1 kHz, la voix" }]} xl="fréquence (Hz)" yl="gain (dB)" />
    }>
      <Slider label="Graves (autour de 200 Hz)" value={graves} onChange={setGraves} min={-12} max={12} step={1} fmt={(x) => `${x > 0 ? "+" : ""}${x} dB`} />
      <Slider label="Aigus (autour de 3 kHz)" value={aigus} onChange={setAigus} min={-12} max={12} step={1} fmt={(x) => `${x > 0 ? "+" : ""}${x} dB`} />
      <Readouts items={[["À 50 Hz", `${fr(db(50), 1)} dB`], ["À 1 kHz", `${fr(voix, 1)} dB`, Math.abs(voix) <= 2 ? "ok" : undefined], ["À 10 kHz", `${fr(db(10000), 1)} dB`]]} />
    </LabBox>
  );
}

/** 8 · Le VU-mètre : redresseur à diode seule ou redresseur de précision, sur un signal faible. */
export function LabVumetre({ but, onGoal }: LabProps) {
  const [mode, setMode] = useState<"diode" | "precis">("diode");
  const [amp, setAmp] = useState(0.2);
  const VD = 0.6;
  const out = (t: number) => {
    const v = amp * Math.sin(2 * Math.PI * t);
    return mode === "diode" ? Math.max(0, v - VD) : Math.max(0, v);
  };
  let moy = 0;
  for (let k = 0; k < 400; k++) moy += out(k / 400) / 400;
  const vrai = amp / Math.PI;
  const err = vrai > 0 ? Math.abs(moy - vrai) / vrai : 0;
  useGoal(but === "juste" ? mode === "precis" && amp <= 0.2 && err < 0.02 : false, onGoal);
  return (
    <LabBox view={
      <div>
        <Graph w={540} h={170} x={[0, 2]} y={[-Math.max(1, amp) * 1.1, Math.max(1, amp) * 1.1]} curves={[
          { f: (t) => amp * Math.sin(2 * Math.PI * t), c: MUT, dash: true },
          { f: out, c: ACC },
        ]} marks={[{ y: VD, c: RED, label: mode === "diode" ? "seuil de la diode" : undefined }]} xl="deux périodes" yl="V" />
        <svg viewBox="0 0 540 40" className="lv">
          <rect x={20} y={12} width={500} height={14} rx={4} fill="#141416" stroke="#2e2e33" />
          <rect x={20} y={12} width={Math.min(500, (moy / 0.4) * 500)} height={14} rx={4} fill={err < 0.02 ? OK : RED} />
        </svg>
      </div>
    }>
      <Toggle items={[["diode", "Diode seule"], ["precis", "Redresseur de précision (diode dans la boucle)"]]} value={mode} onPick={setMode} />
      <Pick label="Crête du signal" values={[0.05, 0.1, 0.2, 0.5, 1, 2]} value={amp} onChange={setAmp} fmt={(x) => eng(x, "V")} />
      <Readouts items={[["Moyenne mesurée", eng(moy, "V")], ["Moyenne vraie (alternance positive)", eng(vrai, "V")], ["Erreur", `${fr(err * 100, 0)} %`, err < 0.02 ? "ok" : "bad"]]} />
    </LabBox>
  );
}

/** 9 · L'oscillateur de test : un trigger de Schmitt et un RC. Pont de réaction R2 (sortie → +) et R1 (+ → masse) : f = 1 / (2 R C ln(1 + 2 R1/R2)). */
export function LabOscillateur({ but, onGoal }: LabProps) {
  const [r, setR] = useState(10000);
  const [c, setC] = useState(100e-9);
  const [k, setK] = useState(1);
  const ln = Math.log(1 + 2 * k);
  const f = 1 / (2 * r * c * ln);
  const seuil = k / (1 + k);
  const ok = Math.abs(f - 1000) / 1000 <= 0.05;
  useGoal(but === "1k" ? ok : false, onGoal);
  return (
    <LabBox view={
      <Graph w={540} h={180} x={[0, 3]} y={[-1.2, 1.2]} curves={[
        { f: (t) => ((t % 1) < 0.5 ? 1 : -1), c: ACC, n: 600 },
        { f: (t) => {
          const ph = t % 1, h = ph < 0.5 ? ph : ph - 0.5, s = ph < 0.5 ? 1 : -1;
          const tau = 0.5 / ln;
          return s * (1 - (1 + seuil) * Math.exp(-h / tau));
        }, c: MUT, n: 600 },
      ]} marks={[{ y: seuil, c: OK }, { y: -seuil, c: OK }]} xl="trois périodes" yl="sortie et condensateur" />
    }>
      <Pick label="R" values={[4700, 6800, 10000, 15000, 22000, 33000, 47000]} value={r} onChange={setR} fmt={(x) => eng(x, "Ω")} />
      <Pick label="C" values={[10e-9, 22e-9, 47e-9, 100e-9, 220e-9]} value={c} onChange={setC} fmt={(x) => eng(x, "F")} />
      <Pick label="Rapport R1 / R2 du pont de réaction (R1 à la masse)" values={[0.5, 0.86, 1, 2]} value={k} onChange={setK} fmt={(x) => fr(x)} />
      <Readouts items={[["Fréquence", eng(f, "Hz"), ok ? "ok" : undefined], ["Seuils du trigger", `± ${fr(seuil * 100, 0)} % du rail`], ["Période", eng(1 / f, "s")]]} />
    </LabBox>
  );
}

/** 10 · La stabilité : un suiveur qui attaque un long câble (charge capacitive), avec ou sans résistance d'isolement. */
export function LabStabilite({ but, onGoal }: LabProps) {
  const [cl, setCl] = useState(1e-9);
  const [riso, setRiso] = useState(0);
  const GBW = 3e6, ROUT = 75;
  // Second pôle créé par la résistance de sortie et le câble ; une résistance d'isolement hors de la boucle le neutralise.
  const fp2 = 1 / (2 * Math.PI * ROUT * cl);
  const pm0 = 90 - (Math.atan(GBW / fp2) * 180) / Math.PI;
  const marge = riso > 0 ? Math.min(89, pm0 + (Math.atan((2 * Math.PI * GBW * riso * cl)) * 180) / Math.PI) : pm0;
  const zeta = Math.max(0.05, marge / 100);
  const depasse = zeta < 1 ? Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta)) : 0;
  const ok = marge >= 45;
  useGoal(but === "calme" ? ok && cl >= 10e-9 : false, onGoal);
  return (
    <LabBox view={
      <Graph w={540} h={180} x={[0, 4]} y={[0, 2]} curves={[
        { f: (t) => {
          const wn = 3, wd = wn * Math.sqrt(Math.max(1e-3, 1 - zeta * zeta));
          return 1 - Math.exp(-zeta * wn * t) * (Math.cos(wd * t) + (zeta / Math.sqrt(Math.max(1e-3, 1 - zeta * zeta))) * Math.sin(wd * t));
        }, c: ok ? ACC : RED, n: 300 },
        { f: () => 1, c: MUT, dash: true },
      ]} xl="temps" yl="réponse à un échelon" />
    }>
      <Pick label="Capacité du câble" values={[100e-12, 1e-9, 10e-9, 47e-9, 100e-9]} value={cl} onChange={setCl} fmt={(x) => eng(x, "F")} />
      <Pick label="Résistance d'isolement" values={[0, 22, 47, 100, 220]} value={riso} onChange={setRiso} fmt={(x) => (x ? eng(x, "Ω") : "aucune")} />
      <Readouts items={[["Marge de phase", `${fr(marge, 0)}°`, ok ? "ok" : "bad"], ["Dépassement", `${fr(depasse * 100, 0)} %`], ["Second pôle", eng(fp2, "Hz")]]} />
    </LabBox>
  );
}
