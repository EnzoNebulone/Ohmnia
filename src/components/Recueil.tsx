"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { setOrigine } from "@/lib/origine";
import { useProgress } from "./ProgressProvider";
import { LEVELS, courseOf, quizPassed, type Progress } from "@/lib/progress";
import { FINALE_OF, LAST_LEVEL, SECTIONS_OF, chapterOpen, currentLevel, defiPass, defiRecord, nodeById } from "@/lib/parcours";
import { levelOpen } from "@/lib/nextStep";
import { bossOf, bossRecord } from "@/lib/boss";
import { COURS } from "@/content/cours";
import { DIFFICULTES, type Difficulte } from "@/engine/conceptions";
import { defisOf } from "@/engine/defi";
import { Lock } from "./Locked";
import { ItemCard, MissionVisual, missionItems, type DiffItem } from "./niveau1/Missions";
import { DefiCard } from "./niveau1/Defis";
import { montageItems } from "./etabli/Etabli";
import { BossCard } from "./boss/BossFight";

export type RecueilKind = "cours" | "missions" | "defis" | "etabli" | "boss";

const PAGES: Record<RecueilKind, { title: string; lead: string; done: string }> = {
  cours: { title: "Cours", lead: "Toutes les leçons de tous les niveaux, section par section. Une carte ouvre la première fiche que tu n'as pas lue, ou le quiz de la section.", done: "terminées" },
  missions: { title: "Missions", lead: "Les missions de schéma de tous les niveaux, section par section : un cahier des charges, une feuille blanche, puis la mise sous tension.", done: "réussies" },
  defis: { title: "Défis", lead: "Les défis de calcul et de réflexes de tous les niveaux, section par section, avec tes étoiles et tes records.", done: "validés" },
  etabli: { title: "Établi 3D", lead: "Les montages sur la plaque d'essai, section par section : on choisit les pièces dans les bacs, on câble, on mesure.", done: "réussis" },
  boss: { title: "Boss", lead: "Un boss garde la fin de chaque section : quiz éclair, schéma, établi 3D, trois vies pour tout.", done: "battus" },
};

const TIER: Record<Difficulte, number> = { facile: 0, moyen: 1, difficile: 2 };
const LEVEL_LIST = Array.from({ length: LAST_LEVEL }, (_, i) => i + 1);

/** Une section d'une page : ses cartes, et combien sont faites. */
interface Sec { level: number; ch: number; title: string; done: number; total: number; cards: React.ReactNode[] }
interface Lvl { level: number; name: string; open: boolean; secs: Sec[]; done: number; total: number; certif?: React.ReactNode }

/** Les petites étiquettes d'une épreuve : palier, et épreuve du module ou sommet facultatif. */
function tagsOf(kind: "mission" | "montage", m: DiffItem) {
  const n = nodeById(`${kind}-${m.id}`);
  return (
    <span className="rc-tags">
      <span className={`diff diff-${m.difficulty}`}>{DIFFICULTES[m.difficulty].label}</span>
      {n?.module ? <span className="tag ghost">Module</span> : n?.optional ? <span className="tag ghost">Facultatif</span> : null}
    </span>
  );
}

/** Missions et montages : les cartes d'une section, du facile au difficile, et le « À faire » sur la première ouverte. */
function itemSections(progress: Progress, kind: "mission" | "montage", level: number, items: DiffItem[], doneAt: number, pick: (ch: number) => string[]): { secs: Sec[]; certif?: React.ReactNode } {
  const byId = new Map(items.map((m) => [m.id, m]));
  const used = new Set<string>();
  const groups = SECTIONS_OF[level].map((s) => {
    const list = pick(s.ch).map((id) => byId.get(id)).filter((m): m is DiffItem => !!m);
    list.forEach((m) => used.add(m.id));
    return { ch: s.ch, list: list.sort((a, b) => TIER[a.difficulty] - TIER[b.difficulty]) };
  });
  const finale = kind === "mission" ? byId.get(FINALE_OF[level]) : undefined;
  if (finale) used.add(finale.id);
  const rest = items.filter((m) => !used.has(m.id));
  if (rest.length) groups.push({ ch: 0, list: rest });
  const hot = groups.flatMap((g) => g.list).find((m) => m.lock.open && m.stars < doneAt)?.id;
  const secs = groups.filter((g) => g.list.length).map(({ ch, list }) => ({
    level, ch, title: ch ? COURS[level].chapitres[ch - 1] : "Autres épreuves",
    done: list.filter((m) => m.stars >= doneAt).length, total: list.length,
    cards: list.map((m) => <li key={m.id}><ItemCard m={m} hot={m.id === hot} tags={tagsOf(kind, m)} visual={kind === "mission" ? <MissionVisual id={m.id} stars={m.stars} /> : undefined} /></li>),
  }));
  const certif = finale && (
    <section className="rc-sec rc-certif" data-sec={`${level}-c`} id={`s${level}-c`}>
      <h3 className="rc-sec-head"><span className="rc-num">★</span> Certification <span className="muted small">{finale.stars >= doneAt ? "réussie ✓" : "à réussir pour ouvrir le niveau suivant"}</span></h3>
      <ul className="cards"><li><ItemCard m={finale} hot={finale.lock.open && finale.stars < doneAt} tags={<span className="tag">Certification</span>} visual={<MissionVisual id={finale.id} stars={finale.stars} />} /></li></ul>
    </section>
  );
  return { secs, certif };
}

/** La carte de cours d'une section : elle mène à la première fiche non lue, sinon au quiz. */
function CoursCard({ level, ch, progress }: { level: number; ch: number; progress: Progress }) {
  const { fiches, order } = COURS[level];
  const read = courseOf(progress, level).read;
  const ids = order.filter((i) => fiches[i].chapitre === ch);
  const done = ids.filter((i) => read.includes(i)).length;
  const quiz = quizPassed(progress, level, ch);
  const unread = ids.find((i) => !read.includes(i));
  const href = `/niveau/${level}/cours?f=${unread !== undefined ? unread + 1 : `quiz-${ch}`}`;
  const body = (
    <>
      <b className="card-title">{done === 0 ? "Commencer la leçon" : done < ids.length ? "Reprendre la leçon" : quiz ? "Revoir la leçon" : "Passer le quiz"}</b>
      <span className="muted small">{done}/{ids.length} fiche{ids.length > 1 ? "s" : ""} lue{done > 1 ? "s" : ""} · quiz {quiz ? "réussi ✓" : "à faire"}</span>
      <span className="meter thin"><i style={{ width: `${ids.length ? (done / ids.length) * 100 : 0}%` }} /></span>
    </>
  );
  return chapterOpen(progress, level, ch) || progress.sandbox
    ? <Link href={href} className={`card${done === ids.length && quiz ? " done" : ""}`}>{body}</Link>
    : <span className="card is-locked" aria-disabled="true">{body}<span className="card-meta locked-note"><Lock /> Verrouillé</span></span>;
}

function buildLevel(progress: Progress, kind: RecueilKind, level: number): Lvl {
  const open = levelOpen(progress, level) || !!progress.sandbox;
  let secs: Sec[] = [];
  let certif: React.ReactNode;
  const S = SECTIONS_OF[level];
  if (kind === "missions") ({ secs, certif } = itemSections(progress, "mission", level, missionItems(progress, level), 2, (ch) => S[ch - 1].missions));
  else if (kind === "etabli") ({ secs } = itemSections(progress, "montage", level, montageItems(progress, level), 1, (ch) => S[ch - 1].montages));
  else if (kind === "cours") {
    secs = S.map((s) => {
      const ids = COURS[level].order.filter((i) => COURS[level].fiches[i].chapitre === s.ch);
      const read = courseOf(progress, level).read;
      const ok = ids.every((i) => read.includes(i)) && quizPassed(progress, level, s.ch);
      return { level, ch: s.ch, title: COURS[level].chapitres[s.ch - 1], done: ok ? 1 : 0, total: 1, cards: [<li key={s.ch}><CoursCard level={level} ch={s.ch} progress={progress} /></li>] };
    });
  } else if (kind === "defis") {
    const all = defisOf(level);
    const used = new Set<string>();
    const groups = S.map((s) => {
      const list = s.defis.map((id) => all.find((d) => d.id === id)).filter((d): d is (typeof all)[number] => !!d);
      list.forEach((d) => used.add(d.id));
      return { ch: s.ch, list };
    });
    const rest = all.filter((d) => !used.has(d.id));
    if (rest.length) groups.push({ ch: 0, list: rest });
    secs = groups.filter((g) => g.list.length).map(({ ch, list }) => ({
      level, ch, title: ch ? COURS[level].chapitres[ch - 1] : "Pour aller plus loin",
      done: list.filter((d) => defiRecord(progress, d.id) >= defiPass(d.id)).length, total: list.length,
      cards: list.map((d) => <li key={d.id}><DefiCard d={d} /></li>),
    }));
  } else {
    secs = S.filter((s) => bossOf(level, s.ch)).map((s) => ({
      level, ch: s.ch, title: COURS[level].chapitres[s.ch - 1],
      done: bossRecord(progress, level, s.ch) ? 1 : 0, total: 1,
      cards: [<BossCard key={s.ch} level={level} ch={s.ch} bare />],
    }));
  }
  const done = secs.reduce((a, s) => a + s.done, 0);
  const total = secs.reduce((a, s) => a + s.total, 0);
  return { level, name: LEVELS[level - 1].name, open, secs, done, total, certif };
}

/** L'en-tête fixe du site : on défile juste en dessous. */
const headerBottom = () => (document.querySelector(".topbar")?.getBoundingClientRect().bottom ?? 72) + 14;

function scrollToAnchor(id: string, smooth = true) {
  const el = document.getElementById(id);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - headerBottom(), behavior: smooth ? "smooth" : "auto" });
}

/**
 * Le fil de la page, à gauche, comme sur le fil rouge : une bulle par niveau construit, puis une bulle grise par niveau à venir.
 * Un clic fait défiler jusqu'au niveau ; la bulle du niveau à l'écran s'allume.
 */
function RecueilRail({ levels, here }: { levels: Lvl[]; here: number }) {
  return (
    <nav className="fil-rail rc-rail" aria-label="Aller à un niveau">
      <ol>
        {levels.map((l) => {
          const pct = l.total ? Math.round((l.done / l.total) * 100) : 0;
          const state = !l.open ? "locked" : pct >= 100 ? "done" : "open";
          return (
            <li key={l.level} data-state={state} data-here={here === l.level ? "" : undefined}>
              <button
                type="button"
                className="fr-pin"
                onClick={() => scrollToAnchor(`n${l.level}`)}
                style={{ "--p": `${pct * 3.6}deg` } as React.CSSProperties}
                title={`Niveau ${l.level} · ${l.name} · ${l.open ? `${l.done}/${l.total}` : "verrouillé"}`}
                aria-label={`Niveau ${l.level}, ${l.name}`}
              >
                <i>{l.level}</i>
              </button>
            </li>
          );
        })}
        {LEVELS.slice(levels.length).map((l, i) => (
          <li key={l.name} data-state="soon">
            <button type="button" className="fr-pin" disabled title={`Niveau ${levels.length + i + 1} · ${l.name} · bientôt`} aria-label={`Niveau ${levels.length + i + 1}, ${l.name}, bientôt`}><i>{levels.length + i + 1}</i></button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** La flèche jaune en bas à droite : elle remonte tout en haut de la page, dès qu'on a un peu défilé. */
function EnHaut() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const f = () => setOn(window.scrollY > 500);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <button type="button" className={`en-haut${on ? " is-on" : ""}`} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Remonter tout en haut" title="Remonter tout en haut" tabIndex={on ? 0 : -1}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
}

/**
 * Une page qui rassemble tous les éléments d'un type, niveau par niveau et section par section, sans onglets.
 * À gauche, le fil des niveaux et des sections ; à droite, toutes les cartes.
 */
export function Recueil({ kind }: { kind: RecueilKind }) {
  const { progress } = useProgress();
  const params = useSearchParams();
  const page = PAGES[kind];
  const levels = useMemo(() => LEVEL_LIST.map((l) => buildLevel(progress, kind, l)), [progress, kind]);
  const [here, setHere] = useState(1);

  useEffect(() => setOrigine({ href: `/${kind}`, label: page.title }), [kind, page.title]);

  // À l'arrivée : la section d'où l'on revient, le niveau demandé, sinon le niveau en cours.
  // La progression (et le mode test) se charge juste après le premier rendu : on vise à nouveau tant qu'elle arrive.
  const cur = currentLevel(progress);
  const since = useRef(0);
  useEffect(() => {
    const now = Date.now();
    if (!since.current) since.current = now;
    if (now - since.current > 1500) return;
    const s = params.get("s");
    const n = Number(params.get("n"));
    const target = s && /^\d+-(\d+|c)$/.test(s) ? `s${s}` : n >= 1 && n <= LAST_LEVEL ? `n${n}` : cur > 1 ? `n${cur}` : null;
    if (target) requestAnimationFrame(() => scrollToAnchor(target, false));
  }, [params, cur, levels]);

  // Le niveau à l'écran : le dernier dont le titre a passé le premier tiers de la fenêtre.
  useEffect(() => {
    const onScroll = () => {
      const line = Math.max(headerBottom() + 40, window.innerHeight * 0.32);
      let h = 1;
      for (const l of LEVEL_LIST) {
        const el = document.getElementById(`n${l}`);
        if (el && el.getBoundingClientRect().top <= line) h = l;
      }
      setHere(h);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [levels]);

  // On retient la section de la carte ouverte : la flèche retour y ramène.
  const remember = (e: React.MouseEvent) => {
    const sec = (e.target as HTMLElement).closest<HTMLElement>("[data-sec]")?.dataset.sec;
    if (sec && (e.target as HTMLElement).closest("a")) setOrigine({ href: `/${kind}?s=${sec}`, label: page.title });
  };

  return (
    <main className="band">
      <div className="fil-frame">
        <RecueilRail levels={levels} here={here} />
        <div className="fil-body rc-body" onClickCapture={remember}>
          <header className="rc-head">
            <p className="kicker">Tous les niveaux</p>
            <h1>{page.title}</h1>
            <p className="muted">{page.lead}</p>
          </header>
          {levels.map((l) => (
            <section key={l.level} className="rc-level" aria-labelledby={`n${l.level}-t`}>
              <h2 id={`n${l.level}`} className="hub-level-title rc-level-title">
                <span id={`n${l.level}-t`}>Niveau {l.level}</span> {l.name}
                <small className="muted">{l.open ? `${l.done}/${l.total} ${page.done}` : <><Lock /> verrouillé</>}</small>
              </h2>
              {!l.open && <p className="rc-locked-note muted"><Lock /> Le niveau {l.level} s&apos;ouvre avec la certification du niveau {l.level - 1}. Tout est déjà visible ici, verrouillé.</p>}
                <div className={kind === "defis" || kind === "boss" || kind === "cours" ? "rc-grid" : undefined}>
                  {l.secs.map((s) => (
                    <section key={s.ch} id={`s${l.level}-${s.ch}`} data-sec={`${l.level}-${s.ch}`} className="rc-sec">
                      <h3 className="rc-sec-head">
                        <span className="rc-num">{s.ch ? `${l.level}.${s.ch}` : "+"}</span> <span className="rc-sec-title">{s.title}</span>
                        <span className="muted small">{s.done}/{s.total}{s.done >= s.total ? " ✓" : ""}</span>
                      </h3>
                      <ul className={`cards${kind === "boss" ? " boss-list" : ""}`}>{s.cards}</ul>
                    </section>
                  ))}
                  {l.certif}
                </div>
            </section>
          ))}
        </div>
      </div>
      <EnHaut />
    </main>
  );
}
