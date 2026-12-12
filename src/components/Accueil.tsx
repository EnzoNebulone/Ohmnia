"use client";

import { RangEmblem } from "./versus/Rang";
import { monRang } from "@/lib/rang";
import Link from "next/link";
import { useNaviguer } from "@/lib/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useProgress } from "./ProgressProvider";
import { useDisponible } from "./useDisponible";
import { Lock } from "./Locked";
import type { Partie } from "@/lib/disponible";
import { LEVELS, dayKey, levelProgress, streak, titleOf } from "@/lib/progress";
import { LAST_LEVEL, currentLevel } from "@/lib/parcours";
import { nextStep, sectionStatus } from "@/lib/nextStep";
import { starsOfLevel } from "@/lib/recompenses";
import { bossCount } from "@/lib/boss";
import { COURS } from "@/content/cours";
import { courseOf } from "@/lib/progress";
import { REVISION_TAILLE, revisionFaite, serieRevision } from "@/lib/revision";
import { nbOuvertes } from "@/lib/carnet";
import { aFaire, bulle } from "@/lib/quotidien";
import { fmtCr, solde } from "@/lib/credits";
import { nbCartes } from "@/lib/collection";
import { COMPOSANTS } from "@/content/composants";
import { OhmLogo } from "./Header";
import dynamic from "next/dynamic";
import { chaudDe, prechauffer, prechaufferAuRepos } from "@/lib/prechauffe";
import { IcoBoss, IcoBoutique, IcoCarnet, IcoCollection, IcoCours, IcoDefis, IcoEtabli, IcoFil, IcoJoueur, IcoMissions, IcoRevision } from "./icones";

// Le personnage 3D (three.js) arrive après la page : il n'est plus dans le code de l'accueil.
const Personnage = dynamic(() => import("./Personnage").then((m) => m.Personnage), { ssr: false });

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
  /** Nombre d'éléments à faire aujourd'hui : bulle au coin de l'icône. */
  bulle?: number;
  icon: ReactNode;
  big?: boolean;
  /** Pas encore ouverte : grisée, sans lien. */
  soon?: boolean;
  /** Rien de disponible dedans pour l'instant : grisée, sans lien, avec ce qui l'ouvre. */
  ferme?: string;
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

function Tile({ href, i, kicker, title, stat, line, hot, bulle: nb, icon, onHot, big, soon, ferme, at }: TileProps & { i: number; onHot: (i: number | null) => void; at: { col: number; row: number; span: number } }) {
  const router = useNaviguer();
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
      <span className="tile-ico">{icon}{!!nb && <span className="tile-bulle" aria-hidden="true">{bulle(nb)}</span>}</span>
      <span className="tile-txt">
        <small>{kicker}</small>
        <b>{title}</b>
        <span className="tile-stat">{stat}</span>
        <span className="tile-line">{ferme ?? line}</span>
      </span>
      {soon ? <span className="tile-soon">Bientôt</span> : ferme ? <span className="tile-soon tile-ferme"><Lock /> Verrouillé</span> : <span className="tile-go" aria-hidden="true">→</span>}
      <span className="tile-glare" aria-hidden="true" />
    </span>
  );
  const slot = { gridColumn: `${2 * at.col + 1} / span ${2 * at.span - 1}`, gridRow: 2 * at.row + 1, "--d": `${i * 60}ms` } as CSSProperties;

  if (soon || ferme) {
    return (
      <div className={`tile-slot${big ? " big" : ""}`} style={slot}>
        <div className="tile is-soon" aria-disabled="true" title={ferme}>{face}</div>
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

/** Les petites images des titres de catégorie, noires sur le carré jaune (à la place de l'éclair). */
const CAT_ICO = {
  // Un chemin de jalons qui monte vers un drapeau.
  parcours: <><path d="M4 19l5-5 4 3 6-7" /><circle cx="4" cy="19" r="1.8" className="plein" /><circle cx="9" cy="14" r="1.8" className="plein" /><circle cx="13" cy="17" r="1.8" className="plein" /><path d="M19 10V3l-4 1.8 4 1.8" /></>,
  // Une page de calendrier cochée.
  quotidien: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M8.5 15l2.5 2.5 4.5-5" /></>,
  // Deux adversaires face à face, un éclair entre eux.
  versus: <><circle cx="4.8" cy="8" r="2.6" /><path d="M1.5 19.5c0-3.4 1.5-5.5 3.3-5.5s3.3 2.1 3.3 5.5" /><circle cx="19.2" cy="8" r="2.6" /><path d="M15.9 19.5c0-3.4 1.5-5.5 3.3-5.5s3.3 2.1 3.3 5.5" /><path d="M13.2 3.5 9.8 11.5h3l-1.6 8 4.4-9.5h-3l1.6-6.5z" className="plein" /></>,
  // Un buste et une étincelle.
  perso: <><circle cx="10" cy="8.5" r="4" /><path d="M3 21c0-4 3.2-6.5 7-6.5s7 2.5 7 6.5" /><path d="M19 2.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" className="plein" /></>,
} as const;

function Cat({ kicker, title, children, className = "", ico }: { kicker: string; title: string; children: ReactNode; className?: string; ico: keyof typeof CAT_ICO }) {
  return (
    <section className={`acc-cat ${className}`}>
      <header className="acc-cat-head"><span className="acc-cat-bolt" aria-hidden="true"><svg viewBox="0 0 24 24">{CAT_ICO[ico]}</svg></span><div><small>{kicker}</small><h2>{title}</h2></div></header>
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
  const dispo = useDisponible();
  const t = titleOf(progress.xp);
  const level = currentLevel(progress);
  const lp = levelProgress(progress);
  const step = nextStep(progress);
  const days = streak(progress.activeDays);
  const name = progress.profile?.name;
  const rev = revisionFaite(progress);
  const err = nbOuvertes(progress);
  const jour = aFaire(progress);
  const actifAuj = progress.activeDays.includes(dayKey());
  const vs = progress.versus;
  const rg = monRang(progress);
  const cartes = nbCartes(progress);
  // Les compteurs couvrent tout le parcours (tous les niveaux écrits), pas seulement le niveau en cours.
  const niveaux = Array.from({ length: LAST_LEVEL }, (_, k) => k + 1);
  const somme = (f: (n: number) => [number, number]) => niveaux.reduce(([a, b], n) => { const [x, y] = f(n); return [a + x, b + y]; }, [0, 0]);
  const fraction = (label: string): [number, number] => { const m = /(\d+)\/(\d+)/.exec(label); return m ? [Number(m[1]), Number(m[2])] : [0, 0]; };
  const [lus, fiches] = somme((n) => [courseOf(progress, n).read.length, COURS[n].fiches.length]);
  const mis = somme((n) => fraction(sectionStatus(progress, "missions", n).label));
  const def = somme((n) => { const d = starsOfLevel(progress, n, "defi"); return [d.stars, d.total]; });
  const eta = somme((n) => fraction(sectionStatus(progress, "etabli", n).label));
  const bo = somme((n) => { const b = bossCount(progress, n); return [b.beaten, b.total]; });
  const achats = progress.avatar?.owned.length ?? 0;
  const nv = `Niveau ${level}/${LEVELS.length}`;

  const parcours: TileProps[] = [
    { href: "/fil-rouge", kicker: `${nv} · ${Math.round((lp[level - 1] ?? 0) * 100)} %`, title: "Fil rouge", stat: LEVELS[level - 1]?.name ?? "", line: `Prochaine étape : ${step.title}`, icon: <IcoFil />, big: true },
    { href: "/cours", kicker: nv, title: "Cours", stat: <>{lus}<em>/{fiches} fiches lues</em></>, line: "Les leçons de chaque niveau, chapitre par chapitre.", icon: <IcoCours /> },
    { href: "/missions", kicker: nv, title: "Missions", stat: <>{mis[0]}<em>/{mis[1]} ★</em></>, line: "Un cahier des charges, une feuille blanche, ton schéma.", icon: <IcoMissions /> },
    { href: "/defis", kicker: nv, title: "Défis", stat: <>{def[0]}<em>/{def[1]} ★</em></>, line: "Calculs et réflexes, en série ou contre la montre.", icon: <IcoDefis /> },
    { href: "/etabli", kicker: nv, title: "Établi 3D", stat: <>{eta[0]}<em>/{eta[1]} ★</em></>, line: "Les pièces dans les bacs, la plaque, le multimètre.", icon: <IcoEtabli /> },
    { href: "/boss", kicker: nv, title: "Boss", stat: <>{bo[0]}<em>/{bo[1]} battus</em></>, line: "Quiz, schéma et établi, trois vies pour tout.", icon: <IcoBoss />, big: true },
  ];
  const versus: TileProps[] = [
    { href: "/versus", kicker: `Rang ${rg.nom}`, title: "Contre un bot", stat: <>{rg.points.toLocaleString("fr-FR")}<em> pts · {vs?.gagnes ?? 0}/{vs?.joues ?? 0} gagnés</em></>, line: "Câblage, dépannage, mesure ou optimisation, contre un adversaire à ton rang.", icon: <RangEmblem rang={rg} size={44} /> },
    { href: "#joueur", kicker: "À venir", title: "Contre un joueur", stat: <em>en préparation</em>, line: "Affronte un autre électricien en direct.", icon: <IcoJoueur />, soon: true },
  ];
  const quotidien: TileProps[] = [
    { href: "/revision", kicker: rev ? "Faite aujourd'hui" : "À faire aujourd'hui", title: "Révision", stat: rev ? <>✓<em> série de {serieRevision(progress)} j</em></> : <>{REVISION_TAILLE}<em> questions</em></>, hot: !rev, bulle: jour.revision, line: "Cinq minutes pour garder en tête ce que tu as appris.", icon: <IcoRevision /> },
    { href: "/carnet", kicker: "Carnet d'erreurs", title: "Carnet", stat: err ? <>{err}<em> à revoir</em></> : <>✓<em> à jour</em></>, hot: err > 0, bulle: jour.carnet, line: "Chaque erreur avec sa correction. Rejoue-la pour la barrer.", icon: <IcoCarnet /> },
  ];
  const perso: TileProps[] = [
    { href: "/collection", kicker: "Cartes et radio", title: "Collection", stat: <>{cartes}<em>/{COMPOSANTS.length}</em></>, line: "Tes cartes de composants, ta radio AM et ton ampli.", icon: <IcoCollection /> },
    { href: "/boutique", kicker: `Bourse : ${fmtCr(solde(progress))}`, title: "Boutique", stat: <>{achats}<em> achat{achats > 1 ? "s" : ""}</em></>, line: "Tenues, coiffures, tables et breadboards.", icon: <IcoBoutique /> },
  ];

  // Une partie où rien n'est disponible est grisée : la tuile perd son lien et dit ce qui l'ouvre.
  const PARTIE: Record<string, Partie> = { "/cours": "cours", "/missions": "missions", "/defis": "defis", "/etabli": "etabli", "/boss": "boss", "/versus": "versus", "/revision": "revision", "/carnet": "carnet" };
  for (const t of [...parcours, ...versus, ...quotidien]) {
    const d = PARTIE[t.href] && dispo[PARTIE[t.href]];
    if (d && !d.open) { t.ferme = d.apres; t.hot = false; t.bulle = 0; }
  }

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
            {loaded && (dispo.revision.open || dispo.carnet.open) && (
              <nav className={`acc-jour${jour.total ? "" : " fait"}`} aria-label="À faire aujourd'hui">
                <span className="acc-jour-titre">
                  <b>Aujourd&apos;hui</b>
                  <small>{jour.total ? `${jour.total} action${jour.total > 1 ? "s" : ""} t'attend${jour.total > 1 ? "ent" : ""}` : "tout est fait ✓"}</small>
                </span>
                {dispo.revision.open ? (
                  <Link href="/revision" className={`acc-jour-pill${jour.revision ? " todo" : ""}`}>
                  <span className="acc-jour-nb">{jour.revision ? bulle(jour.revision) : "✓"}</span>
                  <span><b>Révision du jour</b><small>{jour.revision ? "questions, 5 minutes" : `faite · série de ${serieRevision(progress)} j`}</small></span>
                </Link>
                ) : null}
                {dispo.carnet.open ? (
                  <Link href="/carnet" className={`acc-jour-pill${jour.carnet ? " todo" : ""}`}>
                  <span className="acc-jour-nb">{jour.carnet ? bulle(jour.carnet) : "✓"}</span>
                  <span><b>Carnet d&apos;erreurs</b><small>{jour.carnet ? `erreur${jour.carnet > 1 ? "s" : ""} à rejouer` : "à jour"}</small></span>
                </Link>
                ) : null}
                {days > 0 && !actifAuj && (
                  <span className="acc-jour-serie" title="Une action aujourd'hui prolonge ta série">
                    <b>{days} j</b><small>série à prolonger</small>
                  </span>
                )}
              </nav>
            )}
          </div>
        </section>

        <Cat kicker="Apprendre et s'entraîner" title="Parcours" ico="parcours">
          <div className="acc-perso-anchor">
            {wide === "xl" && <Personnage />}
            <TileGrid tiles={parcours} cols={big} label="Parcours" />
          </div>
        </Cat>

        <div className="acc-trio">
          <Cat kicker="Une fois par jour" title="Au quotidien" ico="quotidien"><TileGrid tiles={quotidien} cols={small} label="Au quotidien" /></Cat>
          <Cat kicker="Affronter" title="Versus" ico="versus"><TileGrid tiles={versus} cols={small} label="Versus" /></Cat>
          <Cat kicker="À ton image" title="Personnalisation" ico="perso"><TileGrid tiles={perso} cols={small} label="Personnalisation" /></Cat>
        </div>
      </div>
    </main>
  );
}
