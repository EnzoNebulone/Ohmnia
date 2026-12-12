"use client";

import { RangEmblem } from "./versus/Rang";
import { monRang } from "@/lib/rang";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useProgress } from "./ProgressProvider";
import { LEVELS, levelProgress, streak, titleOf } from "@/lib/progress";
import { currentLevel } from "@/lib/parcours";
import { nextStep, sectionStatus } from "@/lib/nextStep";
import { starsOfLevel } from "@/lib/recompenses";
import { bossCount } from "@/lib/boss";
import { COURS } from "@/content/cours";
import { courseOf } from "@/lib/progress";
import { REVISION_TAILLE, revisionFaite, serieRevision } from "@/lib/revision";
import { nbOuvertes } from "@/lib/carnet";
import { fmtCr, solde } from "@/lib/credits";
import { nbCartes } from "@/lib/collection";
import { COMPOSANTS } from "@/content/composants";
import { OhmLogo } from "./Header";
import dynamic from "next/dynamic";
import { chaudDe, prechauffer, prechaufferAuRepos } from "@/lib/prechauffe";

// Le personnage 3D (three.js) arrive après la page : il n'est plus dans le code de l'accueil.
const Personnage = dynamic(() => import("./Personnage").then((m) => m.Personnage), { ssr: false });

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

function IcoBoutique() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-sheet c1" d="M22 30h76l-6 52H28z" />
      <path className="ic-hand" d="M44 30v-6a16 16 0 0 1 32 0v6" />
      <circle className="ic-star" cx="60" cy="56" r="13" />
      <path d="M60 48v16M55 52h8a3 3 0 0 1 0 6h-6a3 3 0 0 0 0 6h8" stroke="#0f0f10" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
function IcoJoueur() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <circle className="ic-sheet" cx="34" cy="30" r="13" />
      <path className="ic-sheet" d="M12 80c0-16 10-26 22-26s22 10 22 26z" />
      <circle className="ic-sheet" cx="86" cy="30" r="13" />
      <path className="ic-sheet" d="M64 80c0-16 10-26 22-26s22 10 22 26z" />
      <path className="ic-star" d="M64 22 54 46h8l-4 20 14-26h-8z" />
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
/** Le titre de bienvenue tient sur une seule ligne : avec un long pseudo, la police rétrécit au lieu de passer à la ligne. */
function TitreLigne({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.fontSize = "";
      const base = parseFloat(getComputedStyle(el).fontSize);
      if (el.scrollWidth > el.clientWidth + 1) el.style.fontSize = `${Math.max(18, Math.floor(base * (el.clientWidth / el.scrollWidth) * 10) / 10)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children]);
  return <h1 ref={ref} className="acc-titre">{children}</h1>;
}

function useWide(): "xl" | "md" | "sm" {
  const [w, setW] = useState<"xl" | "md" | "sm">("xl");
  useEffect(() => {
    const pick = () => setW(window.innerWidth > 1000 ? "xl" : window.innerWidth > 600 ? "md" : "sm");
    pick();
    window.addEventListener("resize", pick);
    return () => window.removeEventListener("resize", pick);
  }, []);
  return w;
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

/* ---------- Une tuile en 3D : elle suit le pointeur ; au clic, un choc électrique la fend en deux. ---------- */

interface TileProps {
  href: string;
  kicker: string;
  title: string;
  stat: ReactNode;
  line: string;
  hot?: boolean;
  icon: ReactNode;
  big?: boolean;
  /** Pas encore ouverte : grisée, sans lien. */
  soon?: boolean;
}

/** La fissure : une ligne brisée de haut en bas, et les deux éclats qu'elle découpe. */
const CRACK = [[54, 0], [46, 18], [58, 36], [43, 55], [57, 74], [47, 100]];
const SHARD_A = `polygon(0 0, ${CRACK.map(([x, y]) => `${x}% ${y}%`).join(", ")}, 0 100%)`;
const SHARD_B = `polygon(100% 0, ${CRACK.map(([x, y]) => `${x}% ${y}%`).join(", ")}, 100% 100%)`;
const CRACK_D = CRACK.map(([x, y], k) => `${k ? "L" : "M"}${x} ${y}`).join(" ");

/**
 * Fend la tuile. Au clic, l'accueil est figé tel quel dans une copie posée au-dessus de la page (sous la barre du haut),
 * et la tuile s'éclate par-dessus. La navigation part tout de suite, cachée derrière cette copie : la page suivante se
 * prépare pendant l'éclatement, et la copie s'efface au moment exact où il finit. Si la page n'est pas encore prête,
 * l'accueil figé reste jusqu'à ce qu'elle le soit : on ne voit jamais les éclats sur l'autre page.
 */
function fendre(tile: HTMLElement, big: boolean) {
  const main = tile.closest("main");
  const face = tile.querySelector(".tile-face");
  if (!main || !face) return;
  // Le personnage 3D dessine une dernière image, la confie à la copie, puis s'arrête.
  const cliches = new Map<HTMLCanvasElement, HTMLCanvasElement>();
  window.dispatchEvent(new CustomEvent("ohmnia:depart", { detail: { cliches } }));

  // 1. L'accueil figé, sans la tuile.
  tile.style.visibility = "hidden";
  const m = main.getBoundingClientRect();
  const fige = document.createElement("div");
  fige.className = "accueil-fige";
  fige.setAttribute("aria-hidden", "true");
  const copie = main.cloneNode(true) as HTMLElement;
  copie.removeAttribute("id");
  Object.assign(copie.style, { position: "absolute", left: `${m.left}px`, top: `${m.top}px`, width: `${m.width}px`, margin: "0" });
  const origines = main.querySelectorAll("canvas"), copies = copie.querySelectorAll("canvas");
  origines.forEach((o, k) => {
    const c = copies[k], img = cliches.get(o);
    if (!c) return;
    if (!img) { c.remove(); return; }
    img.className = c.className; img.style.cssText = c.style.cssText;
    img.style.width = `${o.clientWidth}px`; img.style.height = `${o.clientHeight}px`;
    c.replaceWith(img);
  });
  fige.appendChild(copie);

  // 2. La tuile qui s'éclate.
  const r = tile.getBoundingClientRect();
  const fx = document.createElement("div");
  fx.className = `tile-fx${big ? " big" : ""}`;
  fx.setAttribute("aria-hidden", "true");
  Object.assign(fx.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  const shard = (cote: "a" | "b", clip: string) => {
    const el = document.createElement("span");
    el.className = `shard ${cote}`;
    el.style.clipPath = clip;
    el.appendChild(face.cloneNode(true));
    return el;
  };
  fx.append(shard("a", SHARD_A), shard("b", SHARD_B));
  fx.insertAdjacentHTML("beforeend",
    `<svg class="crack" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="crack-glow" d="${CRACK_D}"/><path class="crack-core" d="${CRACK_D}"/></svg><span class="tile-flash"></span>`);
  document.body.append(fige, fx);

  // 3. Le passage : quand l'éclatement est vraiment fini (fin de son animation), et dès que la page suivante a
  // remplacé l'accueil. Un filet de sécurité retire tout si l'un des deux n'arrivait jamais.
  let fini = false;
  const finir = () => { fige.remove(); fx.remove(); };
  const guetter = () => { if (!main.isConnected) finir(); else requestAnimationFrame(guetter); };
  fx.querySelector(".shard.a")?.addEventListener("animationend", () => { if (!fini) { fini = true; guetter(); } }, { once: true });
  window.setTimeout(finir, 6000);
}

function Tile({ href, i, kicker, title, stat, line, hot, icon, onHot, big, soon, at }: TileProps & { i: number; onHot: (i: number | null) => void; at: { col: number; row: number; span: number } }) {
  const router = useRouter();
  const ref = useRef<HTMLAnchorElement>(null);
  const [zap, setZap] = useState(false);

  const move = (e: PointerEvent<HTMLElement>) => {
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
    if (el && !zap) { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); }
    onHot(null);
  };
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (zap || !ref.current) return;
    fendre(ref.current, !!big);
    setZap(true);
    onHot(i);
    router.push(href);
  };
  const chauffer = () => { onHot(i); router.prefetch(href); const c = chaudDe(href); if (c) prechauffer(c); };

  const face = (
    <span className="tile-face">
      <span className="tile-stripe" aria-hidden="true" />
      <span className="tile-ico">{icon}</span>
      <span className="tile-txt">
        <small>{kicker}</small>
        <b>{title}</b>
        <span className="tile-stat">{stat}</span>
        <span className="tile-line">{line}</span>
      </span>
      {soon ? <span className="tile-soon">Bientôt</span> : <span className="tile-go" aria-hidden="true">→</span>}
      <span className="tile-glare" aria-hidden="true" />
    </span>
  );
  const slot = { gridColumn: `${2 * at.col + 1} / span ${2 * at.span - 1}`, gridRow: 2 * at.row + 1, "--d": `${i * 60}ms` } as CSSProperties;

  if (soon) {
    return (
      <div className={`tile-slot${big ? " big" : ""}`} style={slot}>
        <div className="tile is-soon" aria-disabled="true">{face}</div>
      </div>
    );
  }
  return (
    <div className={`tile-slot${big ? " big" : ""}`} style={slot}>
      <Link
        ref={ref}
        href={href}
        className="tile"
        data-zap={zap || undefined}
        data-hot={hot || undefined}
        onPointerMove={move}
        onPointerEnter={chauffer}
        onPointerLeave={leave}
        onFocus={chauffer}
        onBlur={() => onHot(null)}
        onClick={click}
      >
        {face}
      </Link>
    </div>
  );
}

/** Une grille de tuiles, avec ses éclairs : survoler une tuile allume les éclairs qui la touchent. */
function TileGrid({ tiles, cols, label }: { tiles: TileProps[]; cols: number; label: string }) {
  const [hot, setHot] = useState<number | null>(null);
  const { place, bolts, rows } = layout(tiles.map((x) => (x.big ? 2 : 1)), cols);
  const grid = {
    gridTemplateColumns: Array.from({ length: cols }, () => "minmax(0,1fr)").join(" 40px "),
    gridTemplateRows: Array.from({ length: rows }, () => "auto").join(" 40px "),
  } as CSSProperties;
  return (
    <div className="acc-grid" style={grid} aria-label={label}>
      {tiles.map((tile, i) => <Tile key={tile.href + tile.title} {...tile} i={i} at={place[i]} onHot={setHot} />)}
      {bolts.map((b) => <Bolt key={`${b.dir}${b.col}.${b.row}`} dir={b.dir} col={b.col} row={b.row} hot={hot !== null && b.near.includes(hot)} />)}
    </div>
  );
}

function Cat({ kicker, title, children, className = "" }: { kicker: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`acc-cat ${className}`}>
      <header className="acc-cat-head"><span className="acc-cat-bolt" aria-hidden="true">ϟ</span><div><small>{kicker}</small><h2>{title}</h2></div></header>
      {children}
    </section>
  );
}

/** L'accueil, en catégories : le parcours, le versus, le quotidien et la personnalisation. */
export function Accueil() {
  const { progress, loaded } = useProgress();
  const wide = useWide();
  // L'accueil une fois affiché et au repos : le versus (three.js, l'établi, le modèle) se télécharge en arrière-plan.
  // Rien n'est chargé pendant l'affichage de la page elle-même, et le clic sur « Contre un bot » part sans attendre.
  useEffect(() => {
    if (!loaded) return;
    let annuler = () => {};
    const t = setTimeout(() => { annuler = prechaufferAuRepos("versus"); }, 2500);
    return () => { clearTimeout(t); annuler(); };
  }, [loaded]);
  const t = titleOf(progress.xp);
  const level = currentLevel(progress);
  const lp = levelProgress(progress);
  const step = nextStep(progress);
  const days = streak(progress.activeDays);
  const name = progress.profile?.name;
  const rev = revisionFaite(progress);
  const err = nbOuvertes(progress);
  const vs = progress.versus;
  const rg = monRang(progress);
  const cartes = nbCartes(progress);
  const cours = COURS[level];
  const lus = courseOf(progress, level).read.length;
  const mis = sectionStatus(progress, "missions", level);
  const def = starsOfLevel(progress, level, "defi");
  const eta = sectionStatus(progress, "etabli", level);
  const bo = bossCount(progress, level);
  const achats = progress.avatar?.owned.length ?? 0;
  const nv = `Niveau ${level}`;

  const parcours: TileProps[] = [
    { href: "/fil-rouge", kicker: `${nv} · ${Math.round((lp[level - 1] ?? 0) * 100)} %`, title: "Fil rouge", stat: LEVELS[level - 1]?.name ?? "", line: `Prochaine étape : ${step.title}`, icon: <IcoFil />, big: true },
    { href: "/cours", kicker: nv, title: "Cours", stat: <>{lus}<em>/{cours.fiches.length} fiches lues</em></>, line: "Les leçons de chaque niveau, chapitre par chapitre.", icon: <IcoCours /> },
    { href: "/missions", kicker: nv, title: "Missions", stat: <>{mis.label.replace(" ★", "")}<em> ★</em></>, line: "Un cahier des charges, une feuille blanche, ton schéma.", icon: <IcoMissions /> },
    { href: "/defis", kicker: nv, title: "Défis", stat: <>{def.stars}<em>/{def.total} ★</em></>, line: "Calculs et réflexes, en série ou contre la montre.", icon: <IcoDefis /> },
    { href: "/etabli", kicker: nv, title: "Établi 3D", stat: <>{eta.label.replace(" ★", "")}<em> ★</em></>, line: "Les pièces dans les bacs, la plaque, le multimètre.", icon: <IcoEtabli /> },
    { href: "/boss", kicker: nv, title: "Boss", stat: <>{bo.beaten}<em>/{bo.total} battus</em></>, line: "Quiz, schéma et établi, trois vies pour tout.", icon: <IcoBoss />, big: true },
  ];
  const versus: TileProps[] = [
    { href: "/versus", kicker: `Rang ${rg.nom}`, title: "Contre un bot", stat: <>{rg.points.toLocaleString("fr-FR")}<em> pts · {vs?.gagnes ?? 0}/{vs?.joues ?? 0} gagnés</em></>, line: "Câblage, dépannage, mesure ou optimisation, contre un adversaire à ton rang.", icon: <RangEmblem rang={rg} size={44} /> },
    { href: "#joueur", kicker: "À venir", title: "Contre un joueur", stat: <em>en préparation</em>, line: "Affronte un autre électricien en direct.", icon: <IcoJoueur />, soon: true },
  ];
  const quotidien: TileProps[] = [
    { href: "/revision", kicker: rev ? "Faite aujourd'hui" : "À faire aujourd'hui", title: "Révision", stat: rev ? <>✓<em> série de {serieRevision(progress)} j</em></> : <>{REVISION_TAILLE}<em> questions</em></>, hot: !rev, line: "Cinq minutes pour garder en tête ce que tu as appris.", icon: <IcoRevision /> },
    { href: "/carnet", kicker: "Carnet d'erreurs", title: "Carnet", stat: err ? <>{err}<em> à revoir</em></> : <>✓<em> à jour</em></>, hot: err > 0, line: "Chaque erreur avec sa correction. Rejoue-la pour la barrer.", icon: <IcoCarnet /> },
  ];
  const perso: TileProps[] = [
    { href: "/collection", kicker: "Cartes et radio", title: "Collection", stat: <>{cartes}<em>/{COMPOSANTS.length}</em></>, line: "Tes cartes de composants, ta radio AM et ton ampli.", icon: <IcoCollection /> },
    { href: "/boutique", kicker: `Bourse : ${fmtCr(solde(progress))}`, title: "Boutique", stat: <>{achats}<em> achat{achats > 1 ? "s" : ""}</em></>, line: "Tenues, coiffures, tables et breadboards.", icon: <IcoBoutique /> },
  ];

  const big = wide === "xl" ? 4 : 2;
  const small = wide === "xl" ? 1 : 2;

  return (
    <main className="band accueil">
      <div className="wrap">
        <section className="acc-hero">
          <span className="acc-logo"><OhmLogo size={64} /></span>
          <div>
            <p className="kicker">{loaded ? `${t.name} · niveau ${level} · rang ${rg.nom}${days ? ` · série de ${days} jour${days > 1 ? "s" : ""}` : ""}` : "\u00a0"}</p>
            <TitreLigne>{name ? `Bonjour ${name}, on branche quoi ?` : "Bienvenue dans Ohmnia"}</TitreLigne>
          </div>
        </section>

        <Cat kicker="Apprendre et s'entraîner" title="Parcours">
          <div className="acc-perso-anchor">
            {wide === "xl" && <Personnage />}
            <TileGrid tiles={parcours} cols={big} label="Parcours" />
          </div>
        </Cat>

        <div className="acc-trio">
          <Cat kicker="Une fois par jour" title="Au quotidien"><TileGrid tiles={quotidien} cols={small} label="Au quotidien" /></Cat>
          <Cat kicker="Affronter" title="Versus"><TileGrid tiles={versus} cols={small} label="Versus" /></Cat>
          <Cat kicker="À ton image" title="Personnalisation"><TileGrid tiles={perso} cols={small} label="Personnalisation" /></Cat>
        </div>
      </div>
    </main>
  );
}
