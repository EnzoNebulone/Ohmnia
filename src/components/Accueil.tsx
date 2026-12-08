"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useProgress } from "./ProgressProvider";
import { LEVELS, levelProgress, streak, titleOf } from "@/lib/progress";
import { currentLevel } from "@/lib/parcours";
import { nextStep, sectionStatus } from "@/lib/nextStep";
import { challengeStars, starsOfLevel } from "@/lib/recompenses";
import { bossCount } from "@/lib/boss";
import { COURS } from "@/content/cours";
import { courseOf } from "@/lib/progress";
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

function IcoCours() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-sheet" d="M60 18C48 10 30 10 14 14v60c16-4 34-4 46 4z" />
      <path className="ic-sheet c1" d="M60 18c12-8 30-8 46-4v60c-16-4-34-4-46 4z" />
      <path className="ic-line" d="M24 28c9-2 19-2 28 1M24 40c9-2 19-2 28 1M24 52c9-2 19-2 28 1" />
      <path className="ic-hand" d="M70 30h26M70 42h20M70 54h24" />
    </svg>
  );
}
function IcoMissions() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <rect className="ic-sheet" x="8" y="8" width="104" height="74" rx="6" />
      <path className="ic-res" d="M24 62V30h22l4-6 6 12 6-12 6 12 4-6h22v32H66" />
      <path className="ic-hand" d="M44 56v12M52 60v4" />
      <path className="ic-line" d="M24 62h20M52 62h14" />
      <circle className="ic-node live" cx="96" cy="46" r="5" />
    </svg>
  );
}
function IcoDefis() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <circle className="ic-ring" cx="52" cy="48" r="32" />
      <path className="ic-hand" d="M52 48V26M46 10h12M52 10v6" />
      <path className="ic-star" d="M92 8 74 46h14l-8 36 26-44H92z" />
    </svg>
  );
}
function IcoEtabli() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-sheet" d="M10 52 60 28l50 24-50 24z" />
      <path className="ic-sheet c3" d="M10 52v8l50 24v-8zM110 52v8L60 84v-8z" />
      <path className="ic-line" d="M26 52l34-16M38 58l34-16M50 64l34-16" />
      <path className="ic-res" d="M44 40c0-16 8-22 16-22s16 6 16 22" />
      <circle className="ic-node live" cx="60" cy="18" r="6" />
    </svg>
  );
}
function IcoBoss() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-sheet c1" d="M60 6l40 14v24c0 22-17 36-40 42-23-6-40-20-40-42V20z" />
      <path className="ic-star" d="M60 22c-12 0-20 8-20 18 0 6 3 10 7 13v8h26v-8c4-3 7-7 7-13 0-10-8-18-20-18z" />
      <circle cx="52" cy="40" r="4.5" fill="#0f0f10" />
      <circle cx="68" cy="40" r="4.5" fill="#0f0f10" />
      <path d="M55 61v-6M60 61v-6M65 61v-6" stroke="#0f0f10" strokeWidth="2.5" />
    </svg>
  );
}

/* ---------- Les éclairs qui séparent les tuiles ---------- */

function Bolt({ dir, col, row, hot }: { dir: "v" | "h" | "x"; col: number; row: number; hot: boolean }) {
  const d = dir === "v"
    ? "M18 0 L10 38 L24 44 L8 92 L22 98 L12 140"
    : "M0 18 L44 10 L52 26 L104 8 L112 24 L160 14";
  const box = dir === "v" ? "0 0 32 140" : "0 0 160 32";
  return (
    <span className={`bolt bolt-${dir}${hot ? " hot" : ""}`} style={{ gridColumn: col, gridRow: row }} aria-hidden="true">
      {dir !== "x" && (
        <svg viewBox={box} preserveAspectRatio="none">
          <path className="b-glow" d={d} />
          <path className="b-core" d={d} />
        </svg>
      )}
    </span>
  );
}

/** Le nombre de colonnes de tuiles selon la largeur de l'écran (1 : tuiles empilées). */
function useCols(): number {
  const [cols, setCols] = useState(4);
  useEffect(() => {
    const pick = () => setCols(window.innerWidth > 1180 ? 4 : window.innerWidth > 900 ? 3 : window.innerWidth > 600 ? 2 : 1);
    pick();
    window.addEventListener("resize", pick);
    return () => window.removeEventListener("resize", pick);
  }, []);
  return cols;
}

/**
 * Range les tuiles ligne par ligne dans une grille où une piste sur deux est réservée aux éclairs :
 * un éclair vertical entre deux tuiles voisines, un horizontal sous chaque case, un nœud aux croisements.
 */
function layout(spans: number[], cols: number) {
  const cells: number[][] = [];
  const place: { col: number; row: number; span: number }[] = [];
  let r = 0, c = 0;
  spans.forEach((sp0, i) => {
    const sp = Math.min(sp0, cols);
    if (c + sp > cols) { r++; c = 0; }
    (cells[r] ??= Array(cols).fill(-1));
    for (let k = 0; k < sp; k++) cells[r][c + k] = i;
    place.push({ col: c, row: r, span: sp });
    c += sp;
    if (c >= cols) { r++; c = 0; }
  });
  const rows = cells.length;
  const bolts: { dir: "v" | "h" | "x"; col: number; row: number; near: number[] }[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols - 1; x++) {
      const a = cells[y][x], b = cells[y][x + 1];
      if (a !== b && a >= 0 && b >= 0) bolts.push({ dir: "v", col: 2 * x + 2, row: 2 * y + 1, near: [a, b] });
    }
    if (y === rows - 1) continue;
    for (let x = 0; x < cols; x++) {
      const a = cells[y][x], b = cells[y + 1]?.[x] ?? -1;
      if (a >= 0 && b >= 0) bolts.push({ dir: "h", col: 2 * x + 1, row: 2 * y + 2, near: [a, b] });
      if (x < cols - 1) bolts.push({ dir: "x", col: 2 * x + 2, row: 2 * y + 2, near: [a, cells[y][x + 1], b, cells[y + 1]?.[x + 1] ?? -1].filter((t) => t >= 0) });
    }
  }
  return { place, bolts, rows };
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
  at: { col: number; row: number; span: number };
}

function Tile({ href, i, kicker, title, stat, line, hot, icon, onHot, big, at }: TileProps) {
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
    <div className={`tile-slot${big ? " big" : ""}`} style={{ gridColumn: `${2 * at.col + 1} / span ${2 * at.span - 1}`, gridRow: 2 * at.row + 1 }}>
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

/** L'accueil : des tuiles séparées par des éclairs, vers chaque grande partie d'Ohmnia. */
export function Accueil() {
  const { progress, loaded } = useProgress();
  const [hot, setHot] = useState<number | null>(null);
  const cols = useCols();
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
  const cours = COURS[level];
  const lus = courseOf(progress, level).read.length;
  const mis = sectionStatus(progress, "missions", level);
  const def = starsOfLevel(progress, level, "defi");
  const eta = sectionStatus(progress, "etabli", level);
  const bo = bossCount(progress, level);
  const nv = `Niveau ${level}`;

  const tiles: Omit<TileProps, "onHot" | "i" | "at">[] = [
    {
      href: "/fil-rouge", kicker: `${nv} · ${Math.round((lp[level - 1] ?? 0) * 100)} %`, title: "Fil rouge",
      stat: LEVELS[level - 1]?.name ?? "", line: `Prochaine étape : ${step.title}`, icon: <IcoFil />, big: true,
    },
    {
      href: "/cours", kicker: nv, title: "Cours",
      stat: <>{lus}<em>/{cours.fiches.length} fiches lues</em></>, line: "Les leçons de chaque niveau, chapitre par chapitre.", icon: <IcoCours />,
    },
    {
      href: "/missions", kicker: nv, title: "Missions",
      stat: <>{mis.label.replace(" ★", "")}<em> ★</em></>, line: "Un cahier des charges, une feuille blanche, ton schéma.", icon: <IcoMissions />,
    },
    {
      href: "/defis", kicker: nv, title: "Défis",
      stat: <>{def.stars}<em>/{def.total} ★</em></>, line: "Calculs et réflexes, en série ou contre la montre.", icon: <IcoDefis />,
    },
    {
      href: "/etabli", kicker: nv, title: "Établi 3D",
      stat: <>{eta.label.replace(" ★", "")}<em> ★</em></>, line: "Les pièces dans les bacs, la plaque, le multimètre.", icon: <IcoEtabli />,
    },
    {
      href: "/boss", kicker: nv, title: "Boss",
      stat: <>{bo.beaten}<em>/{bo.total} battus</em></>, line: "Quiz, schéma et établi, trois vies pour tout.", icon: <IcoBoss />,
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

  const { place, bolts, rows } = layout(tiles.map((x) => (x.big ? 2 : 1)), Math.max(cols, 2));
  const grid = {
    gridTemplateColumns: Array.from({ length: Math.max(cols, 2) }, () => "minmax(0,1fr)").join(" 40px "),
    gridTemplateRows: Array.from({ length: rows }, () => "auto").join(" 40px "),
  } as CSSProperties;

  return (
    <main className="band accueil">
      <div className="wrap">
        <section className="acc-hero">
          <span className="acc-logo"><OhmLogo size={64} /></span>
          <div>
            <p className="kicker">{loaded ? `${t.name} · niveau ${level}${days ? ` · série de ${days} jour${days > 1 ? "s" : ""}` : ""}` : "\u00a0"}</p>
            <h1>{name ? `Bonjour ${name}, on branche quoi ?` : "Bienvenue dans Ohmnia"}</h1>
          </div>
        </section>

        <div className="acc-grid" style={grid}>
          {tiles.map((tile, i) => (
            <Tile key={tile.href} {...tile} i={i} at={place[i]} onHot={setHot} />
          ))}
          {bolts.map((b) => (
            <Bolt key={`${b.dir}${b.col}.${b.row}`} dir={b.dir} col={b.col} row={b.row} hot={hot !== null && b.near.includes(hot)} />
          ))}
        </div>
      </div>
    </main>
  );
}
