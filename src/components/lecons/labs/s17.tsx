"use client";

import { useState } from "react";
import { Graph, LabBox, type LabProps, Pick, Readouts, Slider, Toggle, eng, useGoal } from "./kit";
import { Scope } from "./s13";

const nf = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
const db = (x: number) => 20 * Math.log10(x);
const RS = [100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700, 6800, 10000, 15000, 22000, 33000, 47000, 68000, 100000];
const CS = [100e-12, 160e-12, 220e-12, 470e-12, 1e-9, 1.6e-9, 2.2e-9, 4.7e-9, 10e-9, 16e-9, 22e-9, 47e-9, 100e-9, 160e-9, 220e-9, 470e-9, 1e-6, 1.6e-6, 2.2e-6, 3.3e-6, 4.7e-6, 10e-6];

/** Filtre RC passe-bas ou passe-haut : diagramme de Bode, curseur de fréquence. */
export function LabFiltreRC({ but, onGoal }: LabProps) {
  const [type, setType] = useState<"bas" | "haut">(but === "liaison" ? "haut" : "bas");
  const [r, setR] = useState(but === "liaison" ? 10000 : 1000);
  const [c, setC] = useState(100e-9);
  const [f, setF] = useState(1000);
  const fc = 1 / (2 * Math.PI * r * c);
  const g = (x: number) => (type === "bas" ? 1 / Math.sqrt(1 + (x / fc) ** 2) : (x / fc) / Math.sqrt(1 + (x / fc) ** 2));
  const ph = (x: number) => (type === "bas" ? -Math.atan(x / fc) : Math.PI / 2 - Math.atan(x / fc)) * (180 / Math.PI);
  const avance = !but || but === "-6";
  useGoal(
    but === "fc1k" ? Math.abs(fc - 1000) / 1000 <= 0.05
      : but === "liaison" ? type === "haut" && r === 10000 && fc <= 5.5 && fc >= 3
        : but === "-6" ? Math.abs(db(g(f)) + 6) <= 0.3
          : but === "decade" ? type === "bas" && Math.abs(f / fc - 10) <= 0.3 : false, onGoal);
  return (
    <LabBox view={
      <div className={avance ? "lv2" : undefined}>
        <Graph h={avance ? 160 : 220} x={[1, 1e6, "log"]} y={[-40, 3]} xl="fréquence (Hz)" yl="gain (dB)"
          curves={[{ f: (x) => db(g(x)), c: "#ffc700" }]} points={[{ at: [f, db(g(f))], c: "#ff5a4a", label: `${nf(db(g(f)), 1)} dB` }]}
          marks={[{ x: fc, c: "#f2f2f2", label: "fc" }, { y: -3, c: "#4fd685", label: "−3 dB" }]} />
        {avance && <Graph h={120} x={[1, 1e6, "log"]} y={type === "bas" ? [-90, 0] : [0, 90]} xl="fréquence (Hz)" yl="phase (°)"
          curves={[{ f: ph, c: "#f2f2f2" }]} points={[{ at: [f, ph(f)], c: "#ff5a4a", label: `${nf(ph(f), 0)}°` }]} marks={[{ x: fc, c: "#f2f2f2" }]} />}
      </div>
    }>
      <Toggle items={[["bas", "Passe-bas (C vers la masse)"], ["haut", "Passe-haut (R vers la masse)"]]} value={type} onPick={setType} />
      <Pick label="R" values={RS} value={r} onChange={setR} fmt={(x) => eng(x, "Ω")} />
      <Pick label="C" values={CS} value={c} onChange={setC} fmt={(x) => eng(x, "F")} />
      <Slider label="Fréquence du signal" value={f} onChange={setF} min={1} max={1e6} log unit="Hz" />
      <Readouts items={[["Coupure fc", eng(fc, "Hz"), "acc"], ["Sortie / entrée", nf(g(f), 3)], avance ? ["Décalage", `${nf(ph(f), 0)}°`] : ["Gain", `${nf(db(g(f)), 1)} dB`]]} />
    </LabBox>
  );
}

/** Diagramme de Fresnel d'un RC série : R sur l'axe réel, −jXc sur l'axe imaginaire. */
export function LabPhaseur({ but, onGoal }: LabProps) {
  const [k, setK] = useState(0.5); // Xc / R
  const R = 1;
  const xc = k * R;
  const z = Math.hypot(R, xc);
  const ang = Math.atan(xc / R) * (180 / Math.PI);
  useGoal(but === "45" ? Math.abs(ang - 45) <= 1 : false, onGoal);
  const s = 150 / Math.max(R, xc, 1);
  return (
    <LabBox view={
      <svg viewBox="0 0 420 260" className="lv">
        <line x1={40} y1={40} x2={400} y2={40} stroke="#2e2e33" /><line x1={40} y1={30} x2={40} y2={250} stroke="#2e2e33" />
        <text x={396} y={32} fill="#9a9aa0" fontSize={12} textAnchor="end">résistance R</text>
        <text x={46} y={250} fill="#9a9aa0" fontSize={12}>réactance Xc</text>
        <line x1={40} y1={40} x2={40 + R * s} y2={40} stroke="#ffc700" strokeWidth={4} />
        <line x1={40 + R * s} y1={40} x2={40 + R * s} y2={40 + xc * s} stroke="#f2f2f2" strokeWidth={4} />
        <line x1={40} y1={40} x2={40 + R * s} y2={40 + xc * s} stroke="#f2f2f2" strokeWidth={2.5} strokeDasharray="7 5" />
        <text x={40 + (R * s) / 2} y={30} fill="#ffc700" fontSize={14} textAnchor="middle" fontWeight={700}>tension sur R</text>
        <text x={50 + R * s} y={40 + (xc * s) / 2} fill="#f2f2f2" fontSize={14} fontWeight={700}>tension sur C</text>
        <text x={30 + (R * s) / 2} y={60 + (xc * s) / 2} fill="#f2f2f2" fontSize={14} textAnchor="end">tension d'entrée</text>
        <path d={`M ${40 + 40} 40 A 40 40 0 0 1 ${40 + 40 * Math.cos((ang * Math.PI) / 180)} ${40 + 40 * Math.sin((ang * Math.PI) / 180)}`} fill="none" stroke="#ff5a4a" strokeWidth={2} />
        <text x={92} y={62} fill="#ff5a4a" fontSize={13}>{`${nf(ang, 0)}°`}</text>
      </svg>
    }>
      <Slider label="Réactance / résistance" value={k} onChange={setK} min={0.05} max={5} log fmt={(x) => nf(x, 2)} />
      <Readouts items={[["Tension sur R / entrée", nf(R / z, 3), "acc"], ["Tension sur C / entrée", nf(xc / z, 3)], ["Angle", `${nf(ang, 1)}°`]]} />
    </LabBox>
  );
}

/** Circuit LC parallèle attaqué à travers une résistance : résonance et facteur de qualité. */
export function LabLC({ but, onGoal }: LabProps) {
  const [l, setL] = useState(240e-6);
  const [c, setC] = useState(100e-12);
  const [r, setR] = useState(47000);
  const f0 = 1 / (2 * Math.PI * Math.sqrt(l * c));
  const q = 2 * Math.PI * f0 * r * c;
  const resp = (f: number) => {
    const w = 2 * Math.PI * f;
    const b = w * c - 1 / (w * l);
    // Diviseur R / (LC parallèle avec une petite perte 1/Rp) : Vout/Vin = 1 / |1 + R (1/Rp + jB)|
    const rp = 2e6;
    return 1 / Math.hypot(1 + r / rp, r * b);
  };
  useGoal(but === "1MHz" ? Math.abs(f0 - 1e6) / 1e6 <= 0.01 : but === "Q50" ? q >= 45 && q <= 55 : but === "540k" ? Math.abs(l - 240e-6) / 240e-6 <= 0.03 && f0 >= 525e3 && f0 <= 555e3 : false, onGoal);
  return (
    <LabBox view={
      <Graph h={220} x={[300e3, 3e6, "log"]} y={[0, 1.05]} xl="fréquence (Hz)" yl="sortie / entrée"
        curves={[{ f: resp, c: "#ffc700", n: 500 }]} marks={[{ x: f0, c: "#f2f2f2", label: `f0 = ${eng(f0, "Hz")}` }, ...(but === "1MHz" ? [{ x: 1e6, c: "#ff5a4a", label: "1 MHz" }] : but === "540k" ? [{ x: 540e3, c: "#ff5a4a", label: "540 kHz" }] : [])]} />
    }>
      <Slider label="Inductance L" value={l} onChange={setL} min={10e-6} max={1e-3} log unit="H" />
      <Slider label="Capacité C" value={c} onChange={setC} min={10e-12} max={1e-9} log unit="F" />
      <Slider label="Résistance en amont" value={r} onChange={setR} min={1000} max={1e6} log unit="Ω" />
      <Readouts items={[["Résonance f0", eng(f0, "Hz"), "acc"], ["Facteur de qualité Q", nf(q, 1)], ["Largeur de bande", eng(f0 / q, "Hz")]]} />
    </LabBox>
  );
}

/** Modulation d'amplitude et détection d'enveloppe : diode, puis RC. */
export function LabAM({ but, onGoal }: LabProps) {
  const [m, setM] = useState(0.5);
  const [etage, setEtage] = useState<"antenne" | "diode" | "rc">("antenne");
  const [rc, setRc] = useState(1e-6);
  const fc = 100e3, fa = 1e3; // porteuse ralentie pour l'affichage, rapport conservé dans les calculs
  const am = (t: number) => (1 + m * Math.sin(2 * Math.PI * fa * t)) * Math.sin(2 * Math.PI * fc * t);
  const tauEff = rc * (1e6 / fc); // même rapport τ/période qu'avec une vraie porteuse à 1 MHz
  const env = (() => {
    const dt = 2e-7, n = Math.round(2.4e-3 / dt);
    const out: number[] = [];
    let v = 0;
    for (let k = 0; k < n; k++) {
      const x = Math.max(0, am(k * dt));
      v = x > v ? x : v * Math.exp(-dt / Math.max(tauEff, 1e-12));
      out.push(v);
    }
    return { out, dt };
  })();
  const trace = (t: number) => (etage === "antenne" ? am(t) : etage === "diode" ? Math.max(0, am(t)) : env.out[Math.min(env.out.length - 1, Math.round((t + 2e-4) / env.dt))]);
  const ok = rc >= 4e-6 && rc <= 30e-6;
  useGoal(but === "detecte" ? etage === "rc" && ok && m <= 1 : false, onGoal);
  return (
    <LabBox view={<Scope n={4000} tdiv={2e-4} vdiv={0.5} labels={[etage === "antenne" ? "signal reçu" : etage === "diode" ? "après la diode" : "après le détecteur"]} traces={[{ f: trace, c: "#ffc700" }]} />}>
      <Toggle items={[["antenne", "Signal reçu"], ["diode", "Après la diode"], ["rc", "Après le détecteur complet"]]} value={etage} onPick={setEtage} />
      <Slider label="Taux de modulation" value={m} onChange={setM} min={0} max={1.2} step={0.01} fmt={(x) => `${Math.round(x * 100)} %`} />
      <Slider label="τ du détecteur" value={rc} onChange={setRc} min={0.1e-6} max={1e-3} log unit="s" />
      <Readouts items={[["Période de la porteuse", "1 µs"], ["Période du son le plus aigu", "222 µs"], ["τ = R × C", eng(rc, "s"), ok ? "ok" : rc < 5e-6 ? "bad" : "bad"]]} />
    </LabBox>
  );
}

const STATIONS = [{ f: 612e3, nom: "Station 612" }, { f: 900e3, nom: "Radio Ondine" }, { f: 1000e3, nom: "Radio Labo" }, { f: 1404e3, nom: "Station 1404" }];

/** Le poste à galène complet : accord, détection, écoute. Avec, en option, la main de l'opérateur ou le couvercle métallique rabattu. */
export function LabPoste({ but, onGoal }: LabProps) {
  const [c, setC] = useState(200e-12);
  const [cable, setCable] = useState<"non" | "main" | "couvercle">("non");
  const l = 240e-6;
  const cTot = c + (cable === "main" ? 25e-12 : cable === "couvercle" ? 15e-12 : 0);
  const f0 = 1 / (2 * Math.PI * Math.sqrt(l * cTot));
  const q = 15;
  const lvl = (fs: number) => 1 / Math.hypot(1, q * (fs / f0 - f0 / fs));
  const best = STATIONS.map((s) => ({ ...s, a: lvl(s.f) })).sort((a, b) => b.a - a.a)[0];
  const capte = best.a > 0.5 ? best : null;
  useGoal(but === "labo" ? capte?.nom === "Radio Labo" && cable === "non" : but === "main" ? capte?.nom === "Radio Ondine" && cable === "main" : false, onGoal);
  return (
    <LabBox view={
      <div className="lv2">
        <Graph h={160} x={[500e3, 1700e3]} y={[0, 1.05]} xl="fréquence (Hz)" yl="réponse de l'accord"
          curves={[{ f: lvl, c: "#ffc700", n: 500 }]} points={STATIONS.map((s) => ({ at: [s.f, lvl(s.f)] as [number, number], c: s.nom === "Radio Labo" ? "#4fd685" : "#f2f2f2" }))}
          marks={STATIONS.map((s) => ({ x: s.f, c: "#3a3a40" }))} />
        <div className={`poste${capte ? " on" : ""}`}>
          <b>{capte ? `♪ ${capte.nom} · ${eng(capte.f, "Hz")}` : "… souffle …"}</b>
          <span>{`accord sur ${eng(f0, "Hz")}`}</span>
        </div>
      </div>
    }>
      <Slider label="Condensateur variable" value={c} onChange={setC} min={30e-12} max={365e-12} log unit="F" />
      <Toggle items={[["non", "Mains loin du poste"], ["main", "Main posée près du circuit (≈ 25 pF)"], ["couvercle", "Couvercle métallique fermé (≈ 15 pF)"]]} value={cable} onPick={setCable} />
      <Readouts items={[["Ta self", "240 µH"], ["Capacité totale", eng(cTot, "F")], ["Résonance f0", eng(f0, "Hz"), "acc"]]} />
    </LabBox>
  );
}
