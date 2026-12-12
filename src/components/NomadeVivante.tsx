"use client";

import Link from "next/link";
import { useNaviguer } from "@/lib/navigation";
import { useEffect, useState } from "react";
import { useProgress } from "./ProgressProvider";
import { NOMADE_MODULES } from "@/content/lecons/niveau-3";

/** La batterie de la radio nomade : 12 V NiMH, 2 000 mAh. */
export const BATTERIE_MAH = 2000;
/** Ce que tire la radio en marche (récepteur, préampli, ampli à volume moyen), en mA. */
const RADIO_MA = 85;
/** La lampe du cadran : 12 V · 2 W, soit environ 167 mA à pleine lumière. */
const CADRAN_MA = (2 / 12) * 1000;
/** En veille, seule la porte CMOS et ses tirages consomment : quelques dizaines de µA. */
const VEILLE_MA = 0.05;

/** Courant tiré sur la batterie, en mA : en veille presque rien, en marche la radio plus le cadran haché en MLI. */
export function consommation(marche: boolean, cadranPct: number): number {
  if (!marche) return VEILLE_MA;
  return RADIO_MA + (CADRAN_MA * Math.max(0, Math.min(100, cadranPct))) / 100;
}
/** Autonomie, en heures, sur une batterie chargée à `charge` (de 0 à 1). */
export const autonomie = (marche: boolean, cadranPct: number, charge = 1) => (BATTERIE_MAH * charge) / consommation(marche, cadranPct);

const fr = (x: number, d = 0) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
function duree(h: number): string {
  if (h >= 48) return `${fr(h / 24)} jours`;
  if (h >= 1) return `${fr(h, 1)} h`;
  return `${fr(h * 60)} min`;
}

/**
 * La radio nomade vivante : elle se monte sous tes yeux, un module par boss du niveau 3 battu.
 * Une fois le niveau 3 certifié, elle vit sur sa batterie : marche et veille, cadran en MLI,
 * sélecteur antenne / entrée auxiliaire, accord motorisé, et une jauge qui se vide ou se recharge.
 */
export function NomadeVivante() {
  const { progress } = useProgress();
  const router = useNaviguer();
  const on = (s: number) => !!progress.bosses?.[`3.${s}`] || !!progress.sandbox;
  const n = NOMADE_MODULES.filter((m) => on(m.section)).length;
  const certif = !!progress.certificates.niveau3 || !!progress.sandbox;
  const [marche, setMarche] = useState(false);
  const [cadran, setCadran] = useState(50);
  const [aux, setAux] = useState(false);
  const [accord, setAccord] = useState(0.35);
  const [cible, setCible] = useState(0.35);
  const [secteur, setSecteur] = useState(false);
  const [charge, setCharge] = useState(0.8);
  const nom = (s: number) => NOMADE_MODULES.find((m) => m.section === s)?.nom ?? "";

  // Le moteur d'accord rejoint la station demandée ; la batterie se vide ou se recharge (en accéléré : 1 s = 10 min).
  useEffect(() => {
    if (!certif) return;
    const t = window.setInterval(() => {
      setAccord((a) => (Math.abs(cible - a) < 0.01 ? cible : a + Math.sign(cible - a) * 0.01));
      setCharge((c) => {
        const dh = 10 / 60;
        if (secteur) return Math.min(1, c + (200 * dh) / BATTERIE_MAH);
        return Math.max(0, c - (consommation(marche, cadran) * dh) / BATTERIE_MAH);
      });
    }, 1000);
    return () => clearInterval(t);
  }, [certif, cible, secteur, marche, cadran]);

  const vivante = certif && marche && charge > 0;
  const lum = vivante ? cadran / 100 : 0;
  const moteurTourne = vivante && Math.abs(cible - accord) >= 0.01;

  /** Un module de la radio : dessiné s'il est installé, en pointillés sinon. Un clic mène à son boss. */
  const part = (s: number, badge: [number, number] | null, children: React.ReactNode) => (
    <g key={`${s}-${badge?.[0] ?? "x"}`} className={`rv-part ${on(s) ? "on" : "off"}`} role="link" tabIndex={0} aria-label={`Module ${s} · ${nom(s)} · ${on(s) ? "installé" : "boss à battre"}`}
      onClick={() => router.push(`/niveau/3/boss?c=${s}`)} onKeyDown={(e) => { if (e.key === "Enter") router.push(`/niveau/3/boss?c=${s}`); }}>
      <title>{`${s} · ${nom(s)} : ${on(s) ? "installé" : "bats le boss 3." + s + " pour l'installer"}`}</title>
      {children}
      {!on(s) && badge && <g className="rv-badge"><circle cx={badge[0]} cy={badge[1]} r={13} /><text x={badge[0]} y={badge[1] + 5}>{s}</text></g>}
    </g>
  );

  return (
    <section className={`rv nv${vivante ? " is-on" : ""}`} aria-label="Ta radio nomade, module par module">
      <div className="rv-head">
        <div>
          <p className="kicker">Fil rouge du niveau 3</p>
          <h2>Ta radio nomade <span>{n}/{NOMADE_MODULES.length} modules</span></h2>
          <p className="muted small">
            {certif
              ? "La radio nomade est certifiée : allume-la, règle le cadran, change de source, fais tourner l'accord, et regarde la batterie se vider ou se recharger."
              : n === NOMADE_MODULES.length
                ? "Les dix modules sont installés. Assemble la radio nomade (la certification) pour la faire vivre sur sa batterie."
                : "Chaque boss du niveau 3 battu installe un module. Clique une pièce en pointillés pour aller défier son boss."}
          </p>
        </div>
        {!certif && <Link className={`btn${n === NOMADE_MODULES.length ? " pri" : ""}`} href="/niveau/3/missions?m=nomade-complete">{n === NOMADE_MODULES.length ? "Assembler · certification" : `Encore ${NOMADE_MODULES.length - n} module${NOMADE_MODULES.length - n > 1 ? "s" : ""}`}</Link>}
      </div>

      <svg viewBox="0 0 800 420" className="rv-svg" role="group" aria-label="La radio nomade">
        <defs>
          <linearGradient id="nv-case" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2a2e" /><stop offset="1" stopColor="#141416" /></linearGradient>
          <radialGradient id="nv-glow"><stop offset="0" stopColor="#ffc700" stopOpacity=".9" /><stop offset="1" stopColor="#ffc700" stopOpacity="0" /></radialGradient>
        </defs>
        {/* 1 · Plan : le boîtier et sa poignée */}
        {part(1, [60, 40], <>
          <path d="M300 20 v-12 h200 v12" className="rv-comp" />
          <rect x={40} y={20} width={720} height={250} rx={18} className="rv-case" style={{ fill: "url(#nv-case)" }} />
        </>)}
        {/* 2 · Antenne active : le fouet */}
        {part(2, [740, 40], <>
          <line x1={730} y1={24} x2={780} y2={2} className="rv-comp" />
          <circle cx={730} cy={26} r={5} className="rv-chip" />
          <text x={735} y={52} className="rv-lbl">ANTENNE</text>
        </>)}
        {/* 6 · Éclairage du cadran : le cadran lui-même, éclairé en MLI ; 9 · l'aiguille d'accord qui le parcourt */}
        {part(6, [100, 70], <>
          {lum > 0 && <rect x={80} y={44} width={420} height={96} rx={10} fill="#ffc700" opacity={0.1 + 0.35 * lum} />}
          <rect x={80} y={44} width={420} height={96} rx={10} className="rv-dial" style={{ fillOpacity: lum > 0 ? 0.6 : 1 }} />
          {Array.from({ length: 11 }, (_, k) => <line key={k} x1={110 + k * 36} y1={60} x2={110 + k * 36} y2={k % 5 === 0 ? 80 : 72} className="rv-arc" />)}
          <text x={110} y={100} className="rv-lbl">530</text><text x={290} y={100} className="rv-lbl">1000</text><text x={470} y={100} className="rv-lbl">1600 kHz</text>
        </>)}
        {part(9, [470, 128], <>
          <line x1={110 + accord * 360} y1={52} x2={110 + accord * 360} y2={132} className="rv-needle" />
          <text x={290} y={128} className="rv-lbl">{moteurTourne ? "ACCORD EN COURS…" : `${fr(530 + accord * 1070)} kHz`}</text>
        </>)}
        {/* 7 · Interrupteur général : le bouton marche */}
        {part(7, [580, 70], <>
          <rect x={556} y={50} width={48} height={40} rx={6} className="rv-dial" />
          <rect x={marche ? 580 : 562} y={58} width={18} height={24} rx={3} className="av-sw" />
          <text x={580} y={106} className="rv-lbl">MARCHE</text>
        </>)}
        {/* 3 · Voyant à courant constant (JFET) */}
        {part(3, [680, 70], <>
          {vivante && <circle cx={680} cy={70} r={22} fill="url(#nv-glow)" />}
          <circle cx={680} cy={70} r={9} className={`rv-led${vivante ? " lit" : ""}`} />
          <text x={680} y={106} className="rv-lbl">VOYANT</text>
        </>)}
        {/* 5 · Sélecteur de source */}
        {part(5, [140, 200], <>
          <rect x={100} y={180} width={80} height={40} rx={6} className="rv-dial" />
          <rect x={aux ? 142 : 106} y={186} width={32} height={28} rx={3} className="av-sw" />
          <text x={140} y={240} className="rv-lbl">{aux ? "AUX" : "ANTENNE"}</text>
        </>)}
        {/* 4 · Préampli d'antenne : son JFET, qui s'éclaire quand le signal passe */}
        {part(4, [260, 200], <>
          <rect x={226} y={178} width={68} height={44} rx={6} className="rv-dial" />
          <path d="M248 214 a12 12 0 0 1 24 0" className="rv-chip" transform="translate(0 -20)" />
          <path d="M236 200 h12 M272 200 h12" className={vivante && !aux ? "av-loop" : "rv-comp"} />
          <text x={260} y={246} className="rv-lbl">PRÉAMPLI</text>
        </>)}
        {/* 8 · Marche/veille : la porte CMOS */}
        {part(8, [380, 200], <>
          <rect x={350} y={184} width={60} height={32} rx={4} className="rv-chip" />
          <text x={380} y={205} className="rv-chip-t">CMOS</text>
          <text x={380} y={246} className="rv-lbl">{certif ? (marche ? "MARCHE" : "VEILLE") : "VEILLE"}</text>
        </>)}
        {/* Le haut-parleur de la radio (son ampli vient du niveau 2) */}
        <circle cx={600} cy={190} r={60} className="rv-grille" />
        <text x={400} y={302} className="rv-sub">l&apos;intérieur</text>
        {/* 10 · Chargeur : la batterie et sa jauge */}
        {part(10, [100, 370], <>
          <rect x={40} y={322} width={260} height={86} rx={10} className="rv-board" />
          <rect x={60} y={340} width={170} height={44} rx={5} className="rv-batt" />
          <rect x={64} y={344} width={162 * charge} height={36} rx={3} fill={charge < 0.15 ? "#ff5a3a" : "#ffc700"} opacity={0.85} />
          <rect x={230} y={354} width={8} height={16} rx={2} className="rv-chip" />
          <text x={145} y={368} className="rv-chip-t">{fr(charge * 100)} %</text>
          <text x={170} y={402} className="rv-lbl">BATTERIE 12 V · 2 000 mAh{secteur ? " · EN CHARGE" : ""}</text>
        </>)}
        {/* 9 · (suite) le moteur d'accord et son pont en H */}
        {part(9, null, <>
          <rect x={320} y={322} width={200} height={86} rx={10} className="rv-board" />
          <circle cx={370} cy={362} r={22} className="rv-knob" style={moteurTourne ? { transform: `rotate(${accord * 3600}deg)`, transformOrigin: "370px 362px" } : undefined} />
          <path d="M420 342 h70 v40 h-70 z M440 342 v40 M470 342 v40" className="rv-comp" />
          <text x={420} y={402} className="rv-lbl">MOTEUR + PONT EN H</text>
        </>)}
        {/* 7 · (suite) la protection contre la batterie inversée */}
        {part(7, null, <>
          <rect x={540} y={322} width={220} height={86} rx={10} className="rv-board" />
          <path d="M570 352 a12 12 0 0 1 24 0 v22 h-24 z M630 352 a12 12 0 0 1 24 0 v22 h-24 z" className="rv-chip" />
          <path d="M594 362 h36 M654 362 h40" className="rv-comp" />
          <text x={650} y={402} className="rv-lbl">PROTECTION + INTERRUPTEUR</text>
        </>)}
      </svg>

      <div className="rv-ctrl">
        {certif ? (
          <>
            <button className={`btn ${marche ? "" : "pri"} big`} onClick={() => setMarche(!marche)} aria-pressed={marche}>{marche ? "Mettre en veille" : "Allumer"}</button>
            <label className="rv-range small">
              <span>Cadran (MLI)</span>
              <input type="range" min={0} max={100} step={5} value={cadran} onChange={(e) => setCadran(+e.target.value)} aria-label="Éclairage du cadran" />
            </label>
            <button className={`btn${aux ? " pri" : ""}`} onClick={() => setAux(!aux)} aria-pressed={aux}>{aux ? "Source : AUX" : "Source : antenne"}</button>
            <label className="rv-range small">
              <span>Accord</span>
              <input type="range" min={0} max={1} step={0.01} value={cible} onChange={(e) => setCible(+e.target.value)} aria-label="Station visée" />
            </label>
            <button className={`btn${secteur ? " pri" : ""}`} onClick={() => setSecteur(!secteur)} aria-pressed={secteur}>{secteur ? "Débrancher le chargeur" : "Brancher le chargeur"}</button>
            <p className="rv-now" aria-live="polite">
              {charge <= 0 ? "Batterie vide : branche le chargeur." : marche
                ? `En marche : ${fr(consommation(true, cadran))} mA, encore ${duree(autonomie(true, cadran, charge))} d'écoute.`
                : `En veille : ${fr(consommation(false, cadran) * 1000)} µA, la batterie tiendrait ${duree(autonomie(false, cadran, charge))}.`}
            </p>
          </>
        ) : (
          <p className="muted small rv-lock">La radio nomade s&apos;allume quand le niveau 3 est certifié. Elle vivra sur sa batterie : marche, veille, cadran, accord et chargeur.</p>
        )}
      </div>
    </section>
  );
}
