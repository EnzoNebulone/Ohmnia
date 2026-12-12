"use client";

import Link from "next/link";
import { useNaviguer } from "@/lib/navigation";
import { useEffect, useRef, useState } from "react";
import { useProgress } from "./ProgressProvider";
import { STUDIO_MODULES } from "@/content/lecons/niveau-4";

/** Les réglages du pupitre. Faders de 0 à 1, gain du préampli en dB, graves et aigus de −1 à +1. */
export interface Pupitre { micro: number; musique: number; gain: number; test: boolean; graves: number; aigus: number }
/** Les seuils des huit LED du VU-mètre, en dB par rapport au niveau de référence (0,775 V). */
export const VU_SEUILS = [-20, -10, -7, -5, -3, -1, 0, 3];
/** Au-delà de +3 dB, le limiteur retient la sortie. */
const LIMITE_DB = 3;

/**
 * Le niveau sur le bus du studio : la voix (5 mV au micro, multipliée par le préampli et son fader),
 * la musique (0,3 V à fond) et la tonalité de test (0 dB pile), additionnées en puissance.
 * Le correcteur ajoute jusqu'à ±3 dB par bouton. Le limiteur plafonne à +3 dB.
 */
export function niveauStudio(p: Pupitre): { db: number; leds: number; limite: boolean } {
  const voix = 0.005 * 10 ** (p.gain / 20) * p.micro, musique = 0.3 * p.musique, test = p.test ? 0.775 : 0;
  const v = Math.sqrt(voix ** 2 + musique ** 2 + test ** 2) * 10 ** ((3 * (p.graves + p.aigus)) / 2 / 20);
  if (v <= 0) return { db: -Infinity, leds: 0, limite: false };
  const brut = 20 * Math.log10(v / 0.775);
  const db = Math.min(brut, LIMITE_DB);
  return { db, leds: VU_SEUILS.filter((s) => db >= s - 1e-9).length, limite: brut > LIMITE_DB };
}

const fr = (x: number, d = 0) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });

/**
 * Le studio vivant : il se monte sous tes yeux, un module par boss du niveau 4 battu.
 * Une fois le niveau 4 certifié, le pupitre vit : micro ouvert (voyant « À l'antenne »), faders,
 * gain, correcteur, VU-mètre et limiteur, et la tonalité de test qu'on entend dans le casque.
 */
export function StudioVivant() {
  const { progress } = useProgress();
  const router = useNaviguer();
  const on = (s: number) => !!progress.bosses?.[`4.${s}`] || !!progress.sandbox;
  const n = STUDIO_MODULES.filter((m) => on(m.section)).length;
  const certif = !!progress.certificates.niveau4 || !!progress.sandbox;
  const [antenne, setAntenne] = useState(false);
  const [p, setP] = useState<Pupitre>({ micro: 0.7, musique: 0.4, gain: 34, test: false, graves: 0, aigus: 0 });
  const [volume, setVolume] = useState(0.4);
  const audio = useRef<{ ctx: AudioContext; osc: OscillatorNode; amp: GainNode } | null>(null);
  const nom = (s: number) => STUDIO_MODULES.find((m) => m.section === s)?.nom ?? "";
  const set = (o: Partial<Pupitre>) => setP((x) => ({ ...x, ...o }));

  const vivant = certif;
  const vu = vivant ? niveauStudio({ ...p, micro: antenne ? p.micro : 0 }) : { db: -Infinity, leds: 0, limite: false };

  // La tonalité de test s'entend dans le casque, au volume du casque.
  useEffect(() => {
    if (!vivant || !p.test) { audio.current?.osc.stop(); audio.current?.ctx.close(); audio.current = null; return; }
    if (!audio.current) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx(), osc = ctx.createOscillator(), amp = ctx.createGain();
      osc.frequency.value = 1000; osc.connect(amp).connect(ctx.destination); osc.start();
      audio.current = { ctx, osc, amp };
    }
    audio.current.amp.gain.value = 0.08 * volume;
  }, [vivant, p.test, volume]);
  useEffect(() => () => { audio.current?.osc.stop(); audio.current?.ctx.close(); }, []);

  /** Un module du studio : dessiné s'il est installé, en pointillés sinon. Un clic mène à son boss. */
  const part = (s: number, badge: [number, number] | null, children: React.ReactNode) => (
    <g key={`${s}-${badge?.[0] ?? "x"}`} className={`rv-part ${on(s) ? "on" : "off"}`} role="link" tabIndex={0} aria-label={`Module ${s} · ${nom(s)} · ${on(s) ? "installé" : "boss à battre"}`}
      onClick={() => router.push(`/niveau/4/boss?c=${s}`)} onKeyDown={(e) => { if (e.key === "Enter") router.push(`/niveau/4/boss?c=${s}`); }}>
      <title>{`${s} · ${nom(s)} : ${on(s) ? "installé" : "bats le boss 4." + s + " pour l'installer"}`}</title>
      {children}
      {!on(s) && badge && <g className="rv-badge"><circle cx={badge[0]} cy={badge[1]} r={13} /><text x={badge[0]} y={badge[1] + 5}>{s}</text></g>}
    </g>
  );
  /** Un fader vertical : la fente et le bouton à sa position. */
  const fader = (x: number, val: number, lbl: string) => (
    <>
      <line x1={x} y1={210} x2={x} y2={330} className="rv-slot" />
      <rect x={x - 14} y={322 - val * 104} width={28} height={16} rx={3} className="av-sw" />
      <text x={x} y={352} className="rv-lbl">{lbl}</text>
    </>
  );
  /** Un bouton rotatif : de −135° à +135°. */
  const knob = (x: number, y: number, val: number, lbl: string) => (
    <>
      <circle cx={x} cy={y} r={18} className="rv-knob" />
      <line x1={x} y1={y} x2={x} y2={y - 15} className="rv-mark" transform={`rotate(${-135 + val * 270} ${x} ${y})`} />
      <text x={x} y={y + 36} className="rv-lbl">{lbl}</text>
    </>
  );

  return (
    <section className={`rv sv${vivant && (antenne || p.test || p.musique > 0) ? " is-on" : ""}`} aria-label="Ton studio, module par module">
      <div className="rv-head">
        <div>
          <p className="kicker">Fil rouge du niveau 4</p>
          <h2>Ton studio <span>{n}/{STUDIO_MODULES.length} modules</span></h2>
          <p className="muted small">
            {certif
              ? "Le studio est certifié : ouvre le micro, pousse les faders, règle le gain et la tonalité, et surveille le VU-mètre. La tonalité de test s'entend dans le casque."
              : n === STUDIO_MODULES.length
                ? "Les dix modules sont installés. Assemble le studio (la certification) pour faire vivre le pupitre."
                : "Chaque boss du niveau 4 battu installe un module. Clique une pièce en pointillés pour aller défier son boss."}
          </p>
        </div>
        {!certif && <Link className={`btn${n === STUDIO_MODULES.length ? " pri" : ""}`} href="/niveau/4/missions?m=studio-complet">{n === STUDIO_MODULES.length ? "Assembler · certification" : `Encore ${STUDIO_MODULES.length - n} module${STUDIO_MODULES.length - n > 1 ? "s" : ""}`}</Link>}
      </div>

      <svg viewBox="0 0 800 420" className="rv-svg" role="group" aria-label="Le studio">
        <defs>
          <linearGradient id="sv-case" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2a2e" /><stop offset="1" stopColor="#141416" /></linearGradient>
          <radialGradient id="sv-glow"><stop offset="0" stopColor="#ffc700" stopOpacity=".9" /><stop offset="1" stopColor="#ffc700" stopOpacity="0" /></radialGradient>
        </defs>
        {/* Le pupitre */}
        <rect x={20} y={150} width={760} height={260} rx={18} className="rv-case" style={{ fill: "url(#sv-case)" }} />
        {/* 1 · Le voyant « À l'antenne », au-dessus de la porte */}
        {part(1, [260, 30], <>
          {vivant && antenne && <ellipse cx={400} cy={60} rx={170} ry={50} fill="url(#sv-glow)" />}
          <rect x={270} y={30} width={260} height={60} rx={10} className={`rv-dial${vivant && antenne ? " sv-onair" : ""}`} />
          <text x={400} y={68} className={vivant && antenne ? "rv-chip-t sv-big" : "rv-lbl sv-big"}>À L&apos;ANTENNE</text>
        </>)}
        {/* 4 · La ligne symétrique qui arrive de la cabine */}
        {part(4, [70, 120], <>
          <path d="M20 120 C 60 120, 70 180, 70 200" className="rv-comp" />
          <path d="M28 128 C 66 128, 78 180, 78 200" className="rv-comp" />
          <circle cx={74} cy={208} r={10} className="rv-chip" />
          <text x={80} y={110} className="rv-lbl">LIGNE CABINE</text>
        </>)}
        {/* 2 · Le préampli micro : son gain */}
        {part(2, [130, 180], knob(130, 220, (p.gain - 20) / 40, `GAIN ${fr(p.gain)} dB`))}
        {/* 7 · Le correcteur de tonalité */}
        {part(7, [200, 180], <>
          {knob(200, 290, (p.graves + 1) / 2, "GRAVES")}
          {knob(130, 290, (p.aigus + 1) / 2, "AIGUS")}
        </>)}
        {/* 3 · Le mélangeur : deux faders */}
        {part(3, [300, 200], <>
          {fader(280, p.micro, "MICRO")}
          {fader(340, p.musique, "MUSIQUE")}
        </>)}
        {/* 8 · Le VU-mètre et son limiteur */}
        {part(8, [420, 200], <>
          <rect x={400} y={200} width={140} height={150} rx={8} className="rv-board" />
          {VU_SEUILS.map((s, k) => (
            <g key={s}>
              <rect x={420} y={320 - k * 15} width={60} height={11} rx={2} className={`rv-led${k < vu.leds ? " lit" : ""}`} />
              <text x={505} y={330 - k * 15} className="rv-unit">{s > 0 ? `+${s}` : s}</text>
            </g>
          ))}
          <text x={470} y={344} className={vu.limite ? "rv-chip-t" : "rv-lbl"}>LIMITEUR</text>
        </>)}
        {/* 9 · L'oscillateur de test */}
        {part(9, [580, 200], <>
          <rect x={565} y={210} width={70} height={40} rx={6} className={`rv-dial${vivant && p.test ? " sv-onair" : ""}`} />
          <text x={600} y={235} className="rv-chip-t">1 kHz</text>
          <text x={600} y={268} className="rv-lbl">TEST</text>
        </>)}
        {/* 6 · L'ampli casque : le casque et son volume */}
        {part(6, [700, 200], <>
          <path d="M670 260 a30 30 0 0 1 60 0" className="rv-comp" />
          <rect x={662} y={256} width={14} height={26} rx={4} className="rv-chip" />
          <rect x={724} y={256} width={14} height={26} rx={4} className="rv-chip" />
          {knob(700, 320, volume, "CASQUE")}
        </>)}
        {/* 5 · L'alimentation sur la batterie de la radio : masse virtuelle à 6 V */}
        {part(5, [600, 380], <>
          <rect x={565} y={360} width={110} height={36} rx={5} className="rv-batt" />
          <text x={620} y={383} className="rv-chip-t">12 V · ⏚ 6 V</text>
        </>)}
        {/* 10 · Stabilité et contrôle : le témoin de la boucle stable */}
        {part(10, [720, 380], <>
          <circle cx={720} cy={378} r={9} className={`rv-led${vivant ? " lit" : ""}`} />
          <text x={720} y={404} className="rv-lbl">STABLE</text>
        </>)}
        <text x={400} y={140} className="rv-sub">le pupitre</text>
      </svg>

      <div className="rv-ctrl">
        {certif ? (
          <>
            <button className={`btn ${antenne ? "" : "pri"} big`} onClick={() => setAntenne(!antenne)} aria-pressed={antenne}>{antenne ? "Couper le micro" : "Ouvrir le micro"}</button>
            <label className="rv-range small"><span>Fader micro</span><input type="range" min={0} max={1} step={0.05} value={p.micro} onChange={(e) => set({ micro: +e.target.value })} aria-label="Fader micro" /></label>
            <label className="rv-range small"><span>Fader musique</span><input type="range" min={0} max={1} step={0.05} value={p.musique} onChange={(e) => set({ musique: +e.target.value })} aria-label="Fader musique" /></label>
            <label className="rv-range small"><span>Gain du préampli</span><input type="range" min={20} max={60} step={1} value={p.gain} onChange={(e) => set({ gain: +e.target.value })} aria-label="Gain du préampli" /></label>
            <label className="rv-range small"><span>Graves</span><input type="range" min={-1} max={1} step={0.1} value={p.graves} onChange={(e) => set({ graves: +e.target.value })} aria-label="Graves" /></label>
            <label className="rv-range small"><span>Aigus</span><input type="range" min={-1} max={1} step={0.1} value={p.aigus} onChange={(e) => set({ aigus: +e.target.value })} aria-label="Aigus" /></label>
            <label className="rv-range small"><span>Volume casque</span><input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(+e.target.value)} aria-label="Volume du casque" /></label>
            <button className={`btn${p.test ? " pri" : ""}`} onClick={() => set({ test: !p.test })} aria-pressed={p.test}>{p.test ? "Couper la tonalité" : "Tonalité de test"}</button>
            <p className="rv-now" aria-live="polite">
              {vu.leds === 0 ? "Bus silencieux : ouvre le micro ou pousse la musique."
                : vu.limite ? `Trop fort : le limiteur retient la sortie à +${LIMITE_DB} dB. Baisse le gain ou un fader.`
                  : `Niveau du bus : ${fr(vu.db, 1)} dB${vu.db >= 0 ? ", dans le rouge" : vu.db >= -10 ? ", bien placé" : ", un peu faible"}.`}
            </p>
          </>
        ) : (
          <p className="muted small rv-lock">Le pupitre s&apos;allume quand le niveau 4 est certifié : micro, faders, correcteur, VU-mètre, limiteur et tonalité de test.</p>
        )}
      </div>
    </section>
  );
}
