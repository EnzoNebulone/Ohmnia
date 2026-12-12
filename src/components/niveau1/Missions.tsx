"use client";

import Link from "next/link";
import { useProgress } from "../ProgressProvider";
import { Stars } from "./ui";
import { access, nodeOf, type PathNode } from "@/lib/parcours";
import type { Progress } from "@/lib/progress";
import type { SPart } from "@/engine/schema";
import { CORRECTIONS } from "@/content/corrections";
import { CorrectionMini } from "./Conception";
import { LockedNote } from "../Locked";
import { CarteVerrouillee } from "../ApercuFil";
import { CONCEPTIONS, DIFFICULTES, type Difficulte } from "@/engine/conceptions";

export interface DiffItem { id: string; title: string; client: string; meta: string; difficulty: Difficulte; stars: number; href: string; lock: { open: true } | { open: false; reason: string };
  /** L'étape du fil rouge : une carte verrouillée montre sa place. */
  node?: PathNode }

/** Une carte d'épreuve (mission ou montage) : verrouillée, ou un lien vers l'épreuve. `tags` s'ajoutent en haut. */
export function ItemCard({ m, num, hot, tags, visual }: { m: DiffItem; num?: number; hot?: boolean; tags?: React.ReactNode; visual?: React.ReactNode }) {
  if (!m.lock.open) {
    return (
      <CarteVerrouillee node={m.node}>
        <span className="card-top">{num !== undefined && <span className="card-num">{num}</span>}{tags}</span>
        <b className="card-title">{m.title}</b>
        {/* Avec une image : un petit cadenas en son centre (CSS), sans libellé. Sans image, on garde la mention. */}
        {visual ?? <><span className="muted small">{m.client}</span><LockedNote reason={m.lock.reason} /></>}
      </CarteVerrouillee>
    );
  }
  return (
    <Link href={m.href} className={`card${hot ? " hot" : ""}`}>
      <span className="card-top">
        {num !== undefined && <span className="card-num">{num}</span>}
        {tags}
        {hot ? <span className="tag">À faire</span> : <Stars n={m.stars} />}
      </span>
      <b className="card-title">{m.title}</b>
      {visual ?? <>
        <span className="muted small">{m.client}</span>
        <span className="card-meta">{m.meta}</span>
      </>}
    </Link>
  );
}

/** Des cartes rangées en trois paliers : facile, moyen, difficile. */
export function DiffGroups({ items, hot, doneAt = 2 }: { items: DiffItem[]; hot?: string; doneAt?: number }) {
  return (
    <>
      {(Object.keys(DIFFICULTES) as Difficulte[]).map((d) => {
        const list = items.filter((x) => x.difficulty === d);
        if (!list.length) return null;
        const done = list.filter((x) => x.stars >= doneAt).length;
        return (
          <section key={d} className="diff-group">
            <h3 className="diff-head">
              <span className={`diff diff-${d}`}>{DIFFICULTES[d].label}</span>
              <span className="muted small">{done}/{list.length} réussies{d === "difficile" ? " · sommets facultatifs" : ""}</span>
            </h3>
            <ul className="cards">
              {list.map((m, i) => (
                <li key={m.id}>
                  <ItemCard m={m} num={i + 1} hot={m.id === hot} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}

/** Les missions du niveau : uniquement de la conception de schéma, en trois paliers. */
export function missionItems(progress: Progress, level: number): DiffItem[] {
  return CONCEPTIONS.filter((m) => (m.level ?? 1) === level).map((m) => {
    const a = access(progress, "mission", m.id);
    return {
      id: m.id, title: m.title, client: m.client, meta: m.radio ?? m.specs(m.variants[0])[0], difficulty: m.difficulty,
      stars: progress.missions[m.id] ?? 0, href: `/niveau/${level}/missions?m=${m.id}`, lock: a.open ? { open: true } : { open: false, reason: a.reason }, node: nodeOf("mission", m.id),
    };
  });
}

export function MissionList({ level = 1 }: { level?: number }) {
  const { progress } = useProgress();
  const items = missionItems(progress, level);
  const hot = items.find((x) => x.lock.open && x.stars < 2)?.id;
  return (
    <section className="pick">
      <header className="pick-head">
        <h2>Missions · Concevoir le schéma</h2>
        <p className="muted">Un client, un cahier des charges, une feuille blanche. Tu choisis les bons composants, tu calcules les résistances quand il le faut, tu dessines le schéma jusqu&apos;au dernier fil, puis tu le mets sous tension.</p>
      </header>
      <DiffGroups items={items} hot={hot} />
    </section>
  );
}

const PARTS = new Map<string, Omit<SPart, "id">[] | null>();
/** La feuille de correction d'une mission (première variante), gardée une fois calculée. */
export function correctionOf(id: string): Omit<SPart, "id">[] | null {
  if (!PARTS.has(id)) {
    const m = CONCEPTIONS.find((x) => x.id === id);
    let parts: Omit<SPart, "id">[] | null = null;
    try { parts = m && CORRECTIONS[id] ? CORRECTIONS[id](m.variants[0], 0) : null; } catch { parts = null; }
    PARTS.set(id, parts?.length ? parts : null);
  }
  return PARTS.get(id)!;
}

/** La vignette d'une mission : sa correction, grisée tant que la mission n'est pas réussie, dévoilée ensuite. */
export function MissionVisual({ id, stars }: { id: string; stars: number }) {
  const parts = correctionOf(id);
  const m = CONCEPTIONS.find((x) => x.id === id);
  if (!parts || !m) return null;
  const done = stars >= 1;
  return (
    <span className={`card-sch${done ? " is-done" : ""}`} title={done ? "La correction" : "La correction se dévoile quand tu réussis la mission"}>
      {done
        ? <CorrectionMini parts={parts} volts={m.variants[0].volts} revealed />
        : /* Avant la réussite, seulement une image déjà floutée (scripts/vignettes.cjs) : rien à retirer dans l'inspecteur. */
          // eslint-disable-next-line @next/next/no-img-element
          <img className="mini-flou" src={`/missions/flou/${id}.jpg`} alt="" loading="lazy" draggable={false} />}
    </span>
  );
}
