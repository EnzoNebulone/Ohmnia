"use client";

import Link from "next/link";
import { useNaviguer } from "@/lib/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useProgress } from "./ProgressProvider";
import { AMPLI_MODULES } from "@/content/lecons/niveau-2";

/**
 * Courbe de transfert de l'étage de sortie : sans boucle de contre-réaction, le push-pull laisse
 * un trou autour de zéro (distorsion de croisement) et écrête fort ; avec la boucle, il reste droit.
 */
export function transfert(x: number, boucle: boolean): number {
  if (boucle) return Math.tanh(1.2 * x) / Math.tanh(1.2);
  const mort = 0.18;
  const y = Math.abs(x) <= mort ? 0 : Math.sign(x) * (Math.abs(x) - mort) / (1 - mort);
  return Math.max(-0.8, Math.min(0.8, 1.3 * y));
}

/**
 * L'ampli vivant : il se monte sous tes yeux, un module par boss du niveau 2 battu.
 * Une fois le niveau 2 certifié, on y branche la radio : le haut-parleur bat au rythme du son,
 * la sourdine coupe sans « ploc », et couper la boucle de contre-réaction fait entendre la distorsion.
 */
export function AmpliVivant() {
  const { progress } = useProgress();
  const router = useNaviguer();
  const on = (s: number) => !!progress.bosses?.[`2.${s}`] || !!progress.sandbox;
  const n = AMPLI_MODULES.filter((m) => on(m.section)).length;
  const certif = !!progress.certificates.niveau2 || !!progress.sandbox;
  const [power, setPower] = useState(false);
  const [vol, setVol] = useState(0.6);
  const [sourdine, setSourdine] = useState(false);
  const [boucle, setBoucle] = useState(true);
  const { state, level } = useAmpliAudio(power, vol, sourdine, boucle);
  const nom = (s: number) => AMPLI_MODULES.find((m) => m.section === s)?.nom ?? "";
  const vu = -50 + Math.min(1, level * 2.2) * 100;
  const cone = 1 + Math.min(0.12, level * 0.25);

  /** Un module de l'ampli : dessiné s'il est installé, en pointillés sinon. Un clic mène à son boss. */
  const part = (s: number, badge: [number, number] | null, children: React.ReactNode) => (
    <g key={`${s}-${badge?.[0] ?? "x"}`} className={`rv-part ${on(s) ? "on" : "off"}`} role="link" tabIndex={0} aria-label={`Module ${s} · ${nom(s)} · ${on(s) ? "installé" : "boss à battre"}`}
      onClick={() => router.push(`/niveau/2/boss?c=${s}`)} onKeyDown={(e) => { if (e.key === "Enter") router.push(`/niveau/2/boss?c=${s}`); }}>
      <title>{`${s} · ${nom(s)} : ${on(s) ? "installé" : "bats le boss 2." + s + " pour l'installer"}`}</title>
      {children}
      {!on(s) && badge && <g className="rv-badge"><circle cx={badge[0]} cy={badge[1]} r={13} /><text x={badge[0]} y={badge[1] + 5}>{s}</text></g>}
    </g>
  );

  const lit = power && !sourdine;

  return (
    <section className={`rv av${lit ? " is-on" : ""}`} aria-label="Ton ampli, module par module">
      <div className="rv-head">
        <div>
          <p className="kicker">Fil rouge du niveau 2</p>
          <h2>Ton ampli <span>{n}/{AMPLI_MODULES.length} modules</span></h2>
          <p className="muted small">
            {certif
              ? "L'ampli est certifié : branche la radio, monte le volume, essaie la sourdine, puis coupe la boucle de contre-réaction pour entendre ce qu'elle corrige."
              : n === AMPLI_MODULES.length
                ? "Les dix modules sont installés. Assemble l'ampli complet (la certification) pour le faire sonner."
                : "Chaque boss du niveau 2 battu installe un module. Clique une pièce en pointillés pour aller défier son boss."}
          </p>
        </div>
        {!certif && <Link className={`btn${n === AMPLI_MODULES.length ? " pri" : ""}`} href="/niveau/2/missions?m=ampli-complet">{n === AMPLI_MODULES.length ? "Assembler · certification" : `Encore ${AMPLI_MODULES.length - n} module${AMPLI_MODULES.length - n > 1 ? "s" : ""}`}</Link>}
      </div>

      <svg viewBox="0 0 800 420" className="rv-svg" role="group" aria-label="L'ampli">
        <defs>
          <linearGradient id="av-case" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2a2e" /><stop offset="1" stopColor="#141416" /></linearGradient>
          <radialGradient id="av-glow"><stop offset="0" stopColor="#ffc700" stopOpacity=".9" /><stop offset="1" stopColor="#ffc700" stopOpacity="0" /></radialGradient>
        </defs>
        {/* 1 · Plan de l'ampli : le coffret */}
        {part(1, [60, 40], <rect x={40} y={20} width={720} height={250} rx={18} className="rv-case" style={{ fill: "url(#av-case)" }} />)}
        {/* 7 · Push-pull : le haut-parleur, le radiateur et ses deux BD */}
        {part(7, [600, 145], <>
          <circle cx={600} cy={145} r={100} className="rv-grille" />
          <g style={{ transform: `scale(${cone})`, transformOrigin: "600px 145px", transition: "transform 50ms linear" }}>
            <circle cx={600} cy={145} r={78} className="av-cone" />
            <circle cx={600} cy={145} r={50} className="av-cone" />
            <circle cx={600} cy={145} r={22} className="av-dome" />
          </g>
          <text x={600} y={262} className="rv-lbl">HP 8 Ω</text>
        </>)}
        {/* 10 · Contrôle : le vumètre */}
        {part(10, [180, 80], <>
          <rect x={80} y={42} width={200} height={92} rx={8} className="rv-dial" />
          <path d="M120 124 A60 60 0 0 1 240 124" className="rv-arc" />
          <path d="M214 84 A60 60 0 0 1 240 124" className="av-red" />
          <line x1={180} y1={126} x2={180 + 56 * Math.sin((vu * Math.PI) / 180)} y2={126 - 56 * Math.cos((vu * Math.PI) / 180)} className="rv-needle" />
          <text x={180} y={64} className="rv-lbl">NIVEAU</text>
        </>)}
        {/* 4 · Sources de courant : le voyant de marche */}
        {part(4, [340, 88], <>
          {lit && <circle cx={340} cy={88} r={22} fill="url(#av-glow)" />}
          <circle cx={340} cy={88} r={9} className={`rv-led${lit ? " lit" : ""}`} />
          <text x={340} y={118} className="rv-lbl">MARCHE</text>
        </>)}
        {/* 2 · Sourdine et anti-ploc : l'interrupteur de sourdine */}
        {part(2, [430, 88], <>
          <rect x={410} y={70} width={40} height={36} rx={6} className="rv-dial" />
          <rect x={418} y={sourdine ? 90 : 76} width={24} height={10} rx={3} className="av-sw" />
          <text x={430} y={124} className="rv-lbl">SOURDINE</text>
        </>)}
        {/* 3 · Tampon d'entrée : la prise d'entrée où se branche la radio */}
        {part(3, [110, 200], <>
          <circle cx={110} cy={200} r={20} className="rv-knob" />
          <circle cx={110} cy={200} r={7} className="rv-chip" />
          <text x={110} y={240} className="rv-lbl">ENTRÉE RADIO</text>
        </>)}
        {/* 5 · Préampli : le bouton de volume */}
        {part(5, [230, 200], <>
          <circle cx={230} cy={200} r={28} className="rv-knob" />
          <line x1={230} y1={200} x2={230 + 21 * Math.cos(vol * 4.7 - 3.9)} y2={200 + 21 * Math.sin(vol * 4.7 - 3.9)} className="rv-mark" />
          <text x={230} y={246} className="rv-lbl">VOLUME</text>
        </>)}
        {/* 8 · Boucle de contre-réaction : son interrupteur, et le fil qui revient de la sortie */}
        {part(8, [380, 200], <>
          <rect x={356} y={182} width={48} height={36} rx={6} className="rv-dial" />
          <rect x={boucle ? 380 : 362} y={190} width={18} height={20} rx={3} className="av-sw" />
          <text x={380} y={246} className="rv-lbl">BOUCLE</text>
          {boucle && <path d="M500 230 C 470 262, 300 262, 260 226" className="av-loop" />}
        </>)}
        <text x={400} y={302} className="rv-sub">l&apos;intérieur</text>
        {/* 9 · Alimentation régulée 12 V */}
        {part(9, [100, 370], <>
          <rect x={40} y={322} width={150} height={86} rx={10} className="rv-board" />
          <rect x={56} y={340} width={44} height={50} rx={4} className="rv-batt" />
          <path d="M120 350 h18 M138 340 v20 M146 340 v20 M146 350 h18" className="rv-comp" />
          <rect x={130} y={366} width={30} height={24} rx={3} className="rv-chip" />
          <text x={115} y={404} className="rv-lbl">ALIM 12 V</text>
        </>)}
        {/* 6 · Entrée différentielle : la paire appairée */}
        {part(6, [280, 370], <>
          <rect x={210} y={322} width={140} height={86} rx={10} className="rv-board" />
          <path d="M240 340 a12 12 0 0 1 24 0 v22 h-24 z M286 340 a12 12 0 0 1 24 0 v22 h-24 z" className="rv-chip" />
          <path d="M264 352 h22" className="rv-comp" />
          <text x={280} y={404} className="rv-lbl">DIFFÉRENTIEL</text>
        </>)}
        {/* 7 · (suite) le radiateur du push-pull et ses deux BD */}
        {part(7, null, <>
          <rect x={370} y={322} width={220} height={86} rx={10} className="rv-board" />
          {Array.from({ length: 9 }, (_, k) => <rect key={k} x={386 + k * 12} y={334} width={6} height={44} className="av-fin" />)}
          <rect x={510} y={340} width={22} height={30} rx={2} className="rv-chip" /><rect x={544} y={340} width={22} height={30} rx={2} className="rv-chip" />
          <text x={480} y={404} className="rv-lbl">PUSH-PULL BD139 / BD140</text>
        </>)}
        {/* 2 · (suite) le relais anti-ploc */}
        {part(2, null, <>
          <rect x={610} y={322} width={150} height={86} rx={10} className="rv-board" />
          <rect x={630} y={340} width={56} height={40} rx={4} className="rv-batt" />
          <text x={658} y={365} className="rv-chip-t">RELAIS</text>
          <path d="M700 360 h12 M712 350 v20 l14 -10 z M726 350 v20" className="rv-comp" />
          <text x={685} y={404} className="rv-lbl">ANTI-PLOC</text>
        </>)}
      </svg>

      <div className="rv-ctrl">
        {certif ? (
          <>
            <button className={`btn ${power ? "" : "pri"} big`} onClick={() => setPower(!power)} aria-pressed={power}>{power ? "Débrancher la radio" : "Brancher la radio"}</button>
            <label className="rv-range small">
              <span>Volume</span>
              <input type="range" min={0} max={1} step={0.01} value={vol} onChange={(e) => setVol(+e.target.value)} aria-label="Volume" />
            </label>
            <button className={`btn${sourdine ? " pri" : ""}`} onClick={() => setSourdine(!sourdine)} aria-pressed={sourdine}>Sourdine</button>
            <button className={`btn${boucle ? "" : " pri"}`} onClick={() => setBoucle(!boucle)} aria-pressed={!boucle}>{boucle ? "Couper la boucle" : "Refermer la boucle"}</button>
            <p className="rv-now" aria-live="polite">
              {!power ? "Ampli au repos." : state === "off" ? "Le navigateur ne joue pas le son ici." : sourdine ? "Sourdine : le relais a coupé la sortie, sans ploc." : boucle ? "Radio Labo dans la pièce, propre et sans souffle." : "Sans la boucle, le son grince : c'est la distorsion de croisement du push-pull."}
            </p>
          </>
        ) : (
          <p className="muted small rv-lock">L&apos;ampli s&apos;allume quand le niveau 2 est certifié. Tu y brancheras ta radio et tu l&apos;entendras dans la pièce.</p>
        )}
      </div>
    </section>
  );
}

/** Le son de l'ampli : la mélodie de Radio Labo, passée dans l'étage de sortie (avec ou sans boucle). */
function useAmpliAudio(power: boolean, vol: number, sourdine: boolean, boucle: boolean): { state: "on" | "off" | "idle"; level: number } {
  const ref = useRef<{ ctx: AudioContext; master: GainNode; shaper: WaveShaperNode; an: AnalyserNode; timer: number; raf: number } | null>(null);
  const [state, setState] = useState<"on" | "off" | "idle">("idle");
  const [level, setLevel] = useState(0);

  const stop = useCallback(() => {
    const a = ref.current;
    if (!a) return;
    clearInterval(a.timer);
    cancelAnimationFrame(a.raf);
    a.master.gain.setTargetAtTime(0, a.ctx.currentTime, 0.05);
    const ctx = a.ctx;
    setTimeout(() => ctx.close().catch(() => {}), 300);
    ref.current = null;
    setLevel(0);
  }, []);

  useEffect(() => {
    if (!power) { stop(); setState("idle"); return; }
    const AC = typeof window !== "undefined" ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) : undefined;
    if (!AC) { setState("off"); return; }
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0;
    const an = ctx.createAnalyser();
    an.fftSize = 512;
    master.connect(an).connect(ctx.destination);
    const shaper = ctx.createWaveShaper();
    shaper.connect(master);
    const input = ctx.createGain();
    input.gain.value = 0.9;
    input.connect(shaper);
    // Une petite mélodie en sinus : le moindre trou du push-pull s'y entend.
    const air = [1, 1.25, 1.5, 2, 1.5, 1.25, 1, 0.75, 0.84, 1, 1.25, 1];
    let k = 0;
    const note = () => {
      const o = ctx.createOscillator(), e = ctx.createGain();
      o.type = "sine"; o.frequency.value = 330 * air[k++ % air.length];
      const t = ctx.currentTime;
      e.gain.setValueAtTime(0, t);
      e.gain.linearRampToValueAtTime(0.8, t + 0.02);
      e.gain.exponentialRampToValueAtTime(0.01, t + 0.34);
      o.connect(e).connect(input);
      o.start(t); o.stop(t + 0.4);
    };
    const timer = window.setInterval(note, 320);
    const buf = new Float32Array(an.fftSize);
    const tick = () => {
      an.getFloatTimeDomainData(buf);
      let s = 0;
      for (const v of buf) s += v * v;
      setLevel(Math.sqrt(s / buf.length));
      if (ref.current) ref.current.raf = requestAnimationFrame(tick);
    };
    ref.current = { ctx, master, shaper, an, timer, raf: requestAnimationFrame(tick) };
    ctx.resume().then(() => setState(ctx.state === "running" ? "on" : "off")).catch(() => setState("off"));
    return () => stop();
  }, [power, stop]);

  // Boucle, sourdine et volume. La sourdine descend en douceur : c'est le rôle de l'anti-ploc.
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i++) curve[i] = transfert((i / (curve.length - 1)) * 2 - 1, boucle);
    a.shaper.curve = curve;
    a.master.gain.setTargetAtTime(sourdine ? 0 : vol * 0.5, a.ctx.currentTime, 0.06);
  }, [vol, sourdine, boucle, state]);

  return { state, level };
}
