"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useProgress } from "./ProgressProvider";
import { LEVELS, levelProgress, streak, titleOf } from "@/lib/progress";
import { currentLevel } from "@/lib/parcours";
import { nextStep } from "@/lib/nextStep";
import { challengeStars } from "@/lib/recompenses";
import { REVISION_TAILLE, revisionFaite, serieRevision } from "@/lib/revision";
import { nbOuvertes } from "@/lib/carnet";
import { fmtCr, solde } from "@/lib/credits";
import { nbCartes } from "@/lib/collection";
import { COMPOSANTS } from "@/content/composants";
import { OhmLogo } from "./Header";

/* ---------- Les illustrations des tuiles, en calques : chaque calque flotte à sa propre profondeur. ---------- */

function IcoFil() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-wire" d="M8 74 C 30 74, 26 40, 52 40 S 76 14, 110 16" />
      <circle className="ic-node done" cx="8" cy="74" r="7" />
      <circle className="ic-node done" cx="52" cy="40" r="7" />
      <circle className="ic-node live" cx="82" cy="22" r="8" />
      <path className="ic-flag" d="M110 30V4" /><path className="ic-star" d="M110 4h-18l4 6-4 6h18z" />
    </svg>
  );
}
function IcoChallenge() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <rect className="ic-sheet" x="22" y="8" width="60" height="74" rx="6" />
      <path className="ic-line" d="M32 24h40M32 36h32M32 48h36" />
      <path className="ic-star" d="M88 44l6 12 13 2-9.5 9 2.3 13L88 74l-11.8 6 2.3-13-9.5-9 13-2z" />
    </svg>
  );
}
function IcoRevision() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <circle className="ic-ring" cx="60" cy="46" r="34" />
      <path className="ic-hand" d="M60 46V22M60 46l16 10" />
      <path className="ic-arrow" d="M26 20l-2 14 14-2" />
      <circle className="ic-node live" cx="60" cy="46" r="5" />
    </svg>
  );
}
function IcoCarnet() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <rect className="ic-sheet" x="26" y="8" width="64" height="76" rx="6" />
      <path className="ic-spiral" d="M26 20h-6M26 34h-6M26 48h-6M26 62h-6M26 76h-6" />
      <path className="ic-cross" d="M42 26l14 14M56 26 42 40" />
      <path className="ic-check" d="M42 60l6 7 12-14" />
      <path className="ic-line" d="M66 33h14M68 61h12" />
    </svg>
  );
}
function IcoVersus() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <circle className="ic-sheet" cx="28" cy="46" r="20" />
      <circle className="ic-sheet" cx="92" cy="46" r="20" />
      <path className="ic-star" d="M66 6 48 46h14l-8 38 26-46H66z" />
    </svg>
  );
}
function IcoCollection() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <rect className="ic-sheet c3" x="58" y="10" width="40" height="58" rx="5" transform="rotate(14 78 39)" />
      <rect className="ic-sheet c2" x="40" y="14" width="40" height="58" rx="5" />
      <rect className="ic-sheet c1" x="22" y="18" width="40" height="58" rx="5" transform="rotate(-12 42 47)" />
      <path className="ic-res" d="M28 47h6l3-6 5 12 5-12 5 12 3-6h6" transform="rotate(-12 42 47)" />
    </svg>
  );
}

/* ---------- Les éclairs qui séparent les tuiles ---------- */

function Bolt({ dir, cell, near }: { dir: "v" | "h" | "x"; cell: string; near: number[] }) {
  const d = dir === "v"
    ? "M18 0 L10 38 L24 44 L8 92 L22 98 L12 140"
    : dir === "h"
      ? "M0 18 L44 10 L52 26 L104 8 L112 24 L160 14"
      : "M18 4 L12 18 L22 18 L16 32";
  const box = dir === "v" ? "0 0 32 140" : dir === "h" ? "0 0 160 32" : "0 0 34 36";
  return (
    <span className={`bolt bolt-${dir}`} style={{ gridArea: cell }} data-near={near.join(" ")} aria-hidden="true">
      <svg viewBox={box} preserveAspectRatio="none">
        <path className="b-glow" d={d} />
        <path className="b-core" d={d} />
      </svg>
    </span>
  );
}

/* ---------- Une tuile en 3D : elle suit le pointeur, s'enfonce au clic, puis bondit vers toi. ---------- */

interface TileProps {
  href: string;
  i: number;
  kicker: string;
  title: string;
  stat: ReactNode;
  line: string;
  hot?: boolean;
  icon: ReactNode;
  onHot: (i: number | null) => void;
  big?: boolean;
}

function Tile({ href, i, kicker, title, stat, line, hot, icon, onHot, big }: TileProps) {
  const router = useRouter();
  const ref = useRef<HTMLAnchorElement>(null);
  const [zap, setZap] = useState(false);

  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 16}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 20}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const leave = () => {
    const el = ref.current;
    if (el) { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); }
    onHot(null);
  };
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (zap) return;
    setZap(true);
    onHot(i);
    router.prefetch(href);
    window.setTimeout(() => router.push(href), 520);
  };

  return (
    <div className={`tile-slot${big ? " big" : ""}`} style={{ gridArea: `t${i}` }}>
      <Link
        ref={ref}
        href={href}
        className="tile"
        data-zap={zap || undefined}
        data-hot={hot || undefined}
        onPointerMove={move}
        onPointerEnter={() => onHot(i)}
        onPointerLeave={leave}
        onFocus={() => onHot(i)}
        onBlur={() => onHot(null)}
        onClick={click}
        style={{ "--d": `${i * 70}ms` } as CSSProperties}
      >
        <span className="tile-face">
          <span className="tile-stripe" aria-hidden="true" />
          <span className="tile-ico">{icon}</span>
          <span className="tile-txt">
            <small>{kicker}</small>
            <b>{title}</b>
            <span className="tile-stat">{stat}</span>
            <span className="tile-line">{line}</span>
          </span>
          <span className="tile-go" aria-hidden="true">→</span>
          <span className="tile-glare" aria-hidden="true" />
          <span className="tile-flash" aria-hidden="true" />
        </span>
      </Link>
    </div>
  );
}

/** L'accueil : un tableau de six tuiles, séparées par des éclairs, vers chaque grande partie d'Ohmnia. */
export function Accueil() {
  const { progress, loaded } = useProgress();
  const [hot, setHot] = useState<number | null>(null);
  const t = titleOf(progress.xp);
  const level = currentLevel(progress);
  const lp = levelProgress(progress);
  const step = nextStep(progress);
  const days = streak(progress.activeDays);
  const name = progress.profile?.name;
  const ch = challengeStars(progress);
  const rev = revisionFaite(progress);
  const err = nbOuvertes(progress);
  const vs = progress.versus;
  const cartes = nbCartes(progress);

  const tiles: Omit<TileProps, "onHot" | "i">[] = [
    {
      href: "/fil-rouge", kicker: `Niveau ${level} · ${Math.round((lp[level - 1] ?? 0) * 100)} %`, title: "Fil rouge",
      stat: LEVELS[level - 1]?.name ?? "", line: `Prochaine étape : ${step.title}`, icon: <IcoFil />, big: true,
    },
    {
      href: "/challenges", kicker: "Cahiers des charges", title: "Challenges",
      stat: <>{ch.stars}<em>/{ch.total} ★</em></>, line: "Un vrai client, un schéma, puis le câblage en bac libre.", icon: <IcoChallenge />,
    },
    {
      href: "/revision", kicker: rev ? "Faite aujourd'hui" : "À faire aujourd'hui", title: "Révision",
      stat: rev ? <>✓<em> série de {serieRevision(progress)} j</em></> : <>{REVISION_TAILLE}<em> questions</em></>, hot: !rev,
      line: "Cinq minutes pour garder en tête ce que tu as appris.", icon: <IcoRevision />,
    },
    {
      href: "/carnet", kicker: "Carnet d'erreurs", title: "Carnet",
      stat: err ? <>{err}<em> à revoir</em></> : <>✓<em> à jour</em></>, hot: err > 0,
      line: "Chaque erreur avec sa correction. Rejoue-la pour la barrer.", icon: <IcoCarnet />,
    },
    {
      href: "/versus", kicker: "Contre un bot", title: "Versus",
      stat: <>{vs?.gagnes ?? 0}<em>/{vs?.joues ?? 0} gagnés</em></>, line: `Le premier qui finit gagne des crédits. Bourse : ${fmtCr(solde(progress))}.`, icon: <IcoVersus />,
    },
    {
      href: "/collection", kicker: "Cartes de composants", title: "Collection",
      stat: <>{cartes}<em>/{COMPOSANTS.length}</em></>, line: "Débloque chaque composant en le maîtrisant.", icon: <IcoCollection />,
    },
  ];

  // Grille 3 × 2 : les éclairs verticaux entre les colonnes, les horizontaux entre les rangées, des nœuds aux croisements.
  const bolts: { dir: "v" | "h" | "x"; cell: string; near: number[] }[] = [
    { dir: "v", cell: "v01", near: [0, 1] }, { dir: "v", cell: "v12", near: [1, 2] },
    { dir: "v", cell: "v34", near: [3, 4] }, { dir: "v", cell: "v45", near: [4, 5] },
    { dir: "h", cell: "h03", near: [0, 3] }, { dir: "h", cell: "h14", near: [1, 4] }, { dir: "h", cell: "h25", near: [2, 5] },
    { dir: "x", cell: "x1", near: [0, 1, 3, 4] }, { dir: "x", cell: "x2", near: [1, 2, 4, 5] },
  ];

  return (
    <main className="band accueil">
      <div className="wrap">
        <section className="acc-hero">
          <span className="acc-logo"><OhmLogo size={64} /></span>
          <div>
            <p className="kicker">{loaded ? `${t.name} · niveau ${level}${days ? ` · série de ${days} jour${days > 1 ? "s" : ""}` : ""}` : " "}</p>
            <h1>{name ? `Bonjour ${name}, on branche quoi ?` : "Bienvenue dans Ohmnia"}</h1>
          </div>
          <Link className="btn pri big" href={step.href}>{step.cta}</Link>
        </section>

        <div className="acc-grid" data-hot={hot ?? undefined}>
          {tiles.map((tile, i) => (
            <Tile key={tile.href} {...tile} i={i} onHot={setHot} />
          ))}
          {bolts.map((b) => (
            <Fragment key={b.cell}>
              <Bolt {...b} />
            </Fragment>
          ))}
        </div>
      </div>
    </main>
  );
}
