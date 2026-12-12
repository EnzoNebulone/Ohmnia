"use client";

import Link from "next/link";
import { useNaviguer } from "@/lib/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useProgress } from "./ProgressProvider";
import { RADIO_MODULES } from "@/content/lecons/niveau-1/radio";

/** Bande AM affichée sur le cadran, en kHz. */
const F_MIN = 530, F_MAX = 1600;
/** Les deux stations de la radio du cours, placées sur la bande AM. */
export const STATIONS = [
  { nom: "Radio Labo", f: 1070, ton: 500 },
  { nom: "Radio Ondine", f: 1430, ton: 250 },
];
/** Largeur de l'accord : à cette distance, la station n'a plus que 37 % de sa force. */
const BW = 28;

export const force = (f: number, fs: number) => Math.exp(-(((f - fs) / BW) ** 2));
const xOf = (f: number) => 336 + ((f - F_MIN) / (F_MAX - F_MIN)) * 368;

/**
 * La radio vivante : elle se monte sous tes yeux, un module par boss du niveau 1 battu.
 * Une fois la certification obtenue, on l'allume et on l'écoute : le son est produit par le navigateur.
 */
export function RadioVivante() {
  const { progress } = useProgress();
  const router = useNaviguer();
  const on = (s: number) => !!progress.bosses?.[`1.${s}`] || !!progress.sandbox;
  const n = RADIO_MODULES.filter((m) => on(m.section)).length;
  const certif = !!progress.certificates.niveau1 || !!progress.sandbox;
  const [power, setPower] = useState(false);
  const [freq, setFreq] = useState(900);
  const [vol, setVol] = useState(0.6);
  const audio = useRadioAudio(power, freq, vol);
  const best = STATIONS.map((s) => ({ ...s, k: force(freq, s.f) })).sort((a, b) => b.k - a.k)[0];
  const signal = power ? best.k : 0;
  const nom = (s: number) => RADIO_MODULES.find((m) => m.section === s)?.nom ?? "";

  /** Un module de la radio : dessiné s'il est installé, en pointillés sinon. Un clic mène à son boss. */
  const part = (s: number, badge: [number, number], children: React.ReactNode) => (
    <g key={s} className={`rv-part ${on(s) ? "on" : "off"}`} role="link" tabIndex={0} aria-label={`Module ${s} · ${nom(s)} · ${on(s) ? "installé" : "boss à battre"}`}
      onClick={() => router.push(`/niveau/1/boss?c=${s}`)} onKeyDown={(e) => { if (e.key === "Enter") router.push(`/niveau/1/boss?c=${s}`); }}>
      <title>{`${s} · ${nom(s)} : ${on(s) ? "installé" : "bats le boss 1." + s + " pour l'installer"}`}</title>
      {children}
      {!on(s) && <g className="rv-badge"><circle cx={badge[0]} cy={badge[1]} r={13} /><text x={badge[0]} y={badge[1] + 5}>{s}</text></g>}
    </g>
  );

  const needle = xOf(freq);
  const meterA = -50 + signal * 100;

  return (
    <section className={`rv${power ? " is-on" : ""}`} aria-label="Ta radio AM, module par module">
      <div className="rv-head">
        <div>
          <p className="kicker">Fil rouge du niveau 1</p>
          <h2>Ta radio AM <span>{n}/{RADIO_MODULES.length} modules</span></h2>
          <p className="muted small">
            {certif
              ? "Tous les modules sont là et la radio est certifiée : allume-la, et tourne le bouton d'accord pour trouver une station."
              : n === RADIO_MODULES.length
                ? "Les dix modules sont installés. Assemble la radio complète (la certification) pour l'allumer."
                : "Chaque boss du niveau 1 battu installe un module. Clique une pièce en pointillés pour aller défier son boss."}
          </p>
        </div>
        {!certif && <Link className={`btn${n === RADIO_MODULES.length ? " pri" : ""}`} href="/niveau/1/missions?m=radio-complete">{n === RADIO_MODULES.length ? "Assembler · certification" : `Encore ${RADIO_MODULES.length - n} module${RADIO_MODULES.length - n > 1 ? "s" : ""}`}</Link>}
      </div>

      <svg viewBox="0 0 800 420" className="rv-svg" role="group" aria-label="La radio">
        <defs>
          <linearGradient id="rv-case" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2a2e" /><stop offset="1" stopColor="#141416" /></linearGradient>
          <radialGradient id="rv-glow"><stop offset="0" stopColor="#ffc700" stopOpacity=".9" /><stop offset="1" stopColor="#ffc700" stopOpacity="0" /></radialGradient>
        </defs>
        {/* 5 · Bobine d'antenne : le barreau de ferrite et son bobinage */}
        {part(5, [300, 32], <>
          <rect x={120} y={22} width={380} height={20} rx={10} className="rv-ferrite" />
          {Array.from({ length: 22 }, (_, k) => <line key={k} x1={230 + k * 7} y1={20} x2={233 + k * 7} y2={44} className="rv-wire" />)}
          <line x1={150} y1={42} x2={150} y2={58} className="rv-wire" /><line x1={470} y1={42} x2={470} y2={58} className="rv-wire" />
        </>)}
        {/* 1 · Plan de la radio : le boîtier */}
        {part(1, [60, 80], <>
          <rect x={40} y={56} width={720} height={240} rx={22} className="rv-case" />
        </>)}
        {/* 9 · Façade : panneau avant et grille du haut-parleur */}
        {part(9, [190, 176], <>
          <rect x={58} y={74} width={684} height={204} rx={14} className="rv-facade" />
          <circle cx={190} cy={176} r={84} className="rv-grille" />
          {Array.from({ length: 9 }, (_, k) => { const y = 120 + k * 14, dx = Math.sqrt(Math.max(0, 76 ** 2 - (y - 176) ** 2)); return <line key={k} x1={190 - dx} y1={y} x2={190 + dx} y2={y} className="rv-slot" />; })}
        </>)}
        {/* 3 · Signal AM : le cadran gradué en kHz */}
        {part(3, [520, 128], <>
          <rect x={320} y={96} width={400} height={64} rx={8} className="rv-dial" />
          {Array.from({ length: 23 }, (_, k) => { const f = 550 + k * 50, x = xOf(f); return <line key={k} x1={x} y1={k % 2 ? 140 : 134} x2={x} y2={150} className="rv-tick" />; })}
          {[600, 800, 1000, 1200, 1400, 1600].map((f) => <text key={f} x={xOf(f)} y={126} className="rv-scale">{f}</text>)}
          {STATIONS.map((s) => <text key={s.nom} x={xOf(s.f)} y={112} className="rv-st">{s.nom.replace("Radio ", "")}</text>)}
          <text x={330} y={154} className="rv-unit">kHz</text>
        </>)}
        {/* 7 · Accord et filtres : l'aiguille du cadran et le bouton d'accord */}
        {part(7, [660, 226], <>
          <line x1={needle} y1={100} x2={needle} y2={156} className="rv-needle" />
          <circle cx={660} cy={226} r={34} className="rv-knob" />
          <line x1={660} y1={226} x2={660 + 26 * Math.cos(((freq - F_MIN) / (F_MAX - F_MIN)) * 4.7 - 3.9)} y2={226 + 26 * Math.sin(((freq - F_MIN) / (F_MAX - F_MIN)) * 4.7 - 3.9)} className="rv-mark" />
          <text x={660} y={276} className="rv-lbl">ACCORD</text>
        </>)}
        {/* 2 · Volume, voyant, alarme */}
        {part(2, [560, 226], <>
          <circle cx={560} cy={226} r={24} className="rv-knob" />
          <line x1={560} y1={226} x2={560 + 18 * Math.cos(vol * 4.7 - 3.9)} y2={226 + 18 * Math.sin(vol * 4.7 - 3.9)} className="rv-mark" />
          <text x={560} y={268} className="rv-lbl">VOLUME</text>
          {power && <circle cx={336} cy={226} r={22} fill="url(#rv-glow)" />}
          <circle cx={336} cy={226} r={8} className={`rv-led${power ? " lit" : ""}`} />
          <text x={336} y={252} className="rv-lbl">MARCHE</text>
        </>)}
        {/* 10 · Sonde ×10, contrôle : l'indicateur de signal */}
        {part(10, [440, 226], <>
          <rect x={384} y={194} width={120} height={64} rx={8} className="rv-dial" />
          <path d="M404 248 A40 40 0 0 1 484 248" className="rv-arc" />
          <line x1={444} y1={250} x2={444 + 36 * Math.sin((meterA * Math.PI) / 180)} y2={250 - 36 * Math.cos((meterA * Math.PI) / 180)} className="rv-needle" />
          <text x={444} y={210} className="rv-lbl">SIGNAL</text>
        </>)}
        {/* Sous le boîtier, vue éclatée : alimentation, liaison, récepteur */}
        <text x={400} y={322} className="rv-sub">l&apos;intérieur</text>
        {/* 6 · Alimentation, détecteur */}
        {part(6, [150, 370], <>
          <rect x={60} y={336} width={200} height={70} rx={10} className="rv-board" />
          <rect x={78} y={352} width={70} height={38} rx={5} className="rv-batt" /><rect x={148} y={364} width={6} height={14} className="rv-batt" />
          <text x={113} y={376} className="rv-chip-t">9 V</text>
          <path d="M184 371 h18 M202 361 v20 l18 -10 z M220 361 v20 M220 371 h20" className="rv-comp" />
          <text x={160} y={402} className="rv-lbl">ALIM · DÉTECTEUR</text>
        </>)}
        {/* 4 · Liaison RC */}
        {part(4, [400, 370], <>
          <rect x={300} y={336} width={200} height={70} rx={10} className="rv-board" />
          <rect x={326} y={362} width={50} height={18} rx={3} className="rv-res" />
          <path d="M310 371 h16 M376 371 h40 M416 356 v30 M426 356 v30 M426 371 h44" className="rv-comp" />
          <text x={400} y={402} className="rv-lbl">LIAISON RC</text>
        </>)}
        {/* 8 · Récepteur complet */}
        {part(8, [640, 370], <>
          <rect x={540} y={336} width={200} height={70} rx={10} className="rv-board" />
          <rect x={560} y={352} width={46} height={26} rx={3} className="rv-chip" /><rect x={620} y={352} width={32} height={26} rx={3} className="rv-chip" />
          <circle cx={690} cy={365} r={13} className="rv-comp" /><circle cx={690} cy={365} r={5} className="rv-comp" />
          <text x={640} y={402} className="rv-lbl">RÉCEPTEUR</text>
        </>)}
      </svg>

      <div className="rv-ctrl">
        {certif ? (
          <>
            <button className={`btn ${power ? "" : "pri"} big`} onClick={() => setPower(!power)} aria-pressed={power}>{power ? "Éteindre" : "Allumer la radio"}</button>
            <label className="rv-range">
              <span>Accord · <b>{freq} kHz</b></span>
              <input type="range" min={F_MIN} max={F_MAX} step={1} value={freq} onChange={(e) => setFreq(+e.target.value)} aria-label="Bouton d'accord, en kilohertz" />
            </label>
            <label className="rv-range small">
              <span>Volume</span>
              <input type="range" min={0} max={1} step={0.01} value={vol} onChange={(e) => setVol(+e.target.value)} aria-label="Volume" />
            </label>
            <p className="rv-now" aria-live="polite">
              {!power ? "Radio éteinte." : audio === "off" ? "Le navigateur ne joue pas le son ici." : best.k > 0.6 ? `${best.nom} · ${best.f} kHz` : best.k > 0.15 ? `Presque : ${best.nom} grésille, affine l'accord.` : "Du souffle : cherche une station sur le cadran."}
            </p>
          </>
        ) : (
          <p className="muted small rv-lock">La radio s&apos;allume quand le niveau 1 est certifié. Tu l&apos;entendras vraiment : Radio Labo et Radio Ondine t&apos;attendent sur le cadran.</p>
        )}
      </div>
    </section>
  );
}

/** Le son de la radio : du souffle, et les deux stations dont la force dépend de l'accord. */
function useRadioAudio(power: boolean, freq: number, vol: number): "on" | "off" | "idle" {
  const ref = useRef<{ ctx: AudioContext; master: GainNode; noise: GainNode; st: GainNode[]; timers: number[] } | null>(null);
  const [state, setState] = useState<"on" | "off" | "idle">("idle");

  const stop = useCallback(() => {
    const a = ref.current;
    if (!a) return;
    a.timers.forEach((t) => clearInterval(t));
    a.master.gain.setTargetAtTime(0, a.ctx.currentTime, 0.05);
    const ctx = a.ctx;
    setTimeout(() => ctx.close().catch(() => {}), 300);
    ref.current = null;
  }, []);

  useEffect(() => {
    if (!power) { stop(); setState("idle"); return; }
    const AC = typeof window !== "undefined" ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) : undefined;
    if (!AC) { setState("off"); return; }
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    // Le souffle : un bruit blanc filtré, comme entre deux stations.
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 0.6;
    const noise = ctx.createGain();
    noise.gain.value = 0;
    src.connect(bp).connect(noise).connect(master);
    src.start();
    // Le son d'un poste AM : on garde les aigus et les graves raisonnables.
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass"; tone.frequency.value = 3500;
    tone.connect(master);
    const st = STATIONS.map(() => { const g = ctx.createGain(); g.gain.value = 0; g.connect(tone); return g; });
    const timers: number[] = [];
    // Radio Labo : une petite mélodie autour de son ton de 500 Hz.
    const air = [1, 1.25, 1.5, 1.25, 1, 0.75, 0.84, 1, 1.5, 1.68, 1.5, 1.25];
    let k = 0;
    const note = (g: GainNode, f: number, dur: number, type: OscillatorType) => {
      const o = ctx.createOscillator(), e = ctx.createGain();
      o.type = type; o.frequency.value = f;
      const t = ctx.currentTime;
      e.gain.setValueAtTime(0, t);
      e.gain.linearRampToValueAtTime(0.5, t + 0.02);
      e.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(e).connect(g);
      o.start(t); o.stop(t + dur + 0.05);
    };
    timers.push(window.setInterval(() => { note(st[0], STATIONS[0].ton * air[k++ % air.length], 0.32, "triangle"); }, 300));
    // Radio Ondine : un indicatif en morse (O H M N I A) sur son ton de 250 Hz.
    const morse = "--- .... -- -. .. .-".split("");
    let m = 0, wait = 0;
    timers.push(window.setInterval(() => {
      if (wait > 0) { wait--; return; }
      const c = morse[m++ % morse.length];
      if (m % morse.length === 0) wait = 6;
      if (c === " ") { wait = 2; return; }
      note(st[1], STATIONS[1].ton * 2, c === "-" ? 0.33 : 0.11, "square");
      wait = c === "-" ? 3 : 1;
    }, 110));
    ref.current = { ctx, master, noise, st, timers };
    ctx.resume().then(() => setState(ctx.state === "running" ? "on" : "off")).catch(() => setState("off"));
    return () => stop();
  }, [power, stop]);

  // L'accord et le volume : les stations montent, le souffle descend.
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const t = a.ctx.currentTime;
    const ks = STATIONS.map((s) => force(freq, s.f));
    a.st.forEach((g, i) => g.gain.setTargetAtTime(ks[i] * 0.9, t, 0.05));
    a.noise.gain.setTargetAtTime(0.04 + 0.32 * (1 - Math.max(...ks)), t, 0.05);
    a.master.gain.setTargetAtTime(vol * 0.5, t, 0.05);
  }, [freq, vol, state]);

  return state;
}
