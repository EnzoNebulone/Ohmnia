"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { setOrigine } from "@/lib/origine";
import { useProgress } from "./ProgressProvider";
import { LEVELS, courseOf, quizPassed } from "@/lib/progress";
import { LAST_LEVEL, chapterOpen, currentLevel } from "@/lib/parcours";
import { levelOpen } from "@/lib/nextStep";
import { COURS } from "@/content/cours";
import { Lock } from "./Locked";
import { MissionList } from "./niveau1/Missions";
import { DefiList } from "./niveau1/Defis";
import { MontageList } from "./etabli/Etabli";
import { BossList } from "./boss/BossFight";

export type HubKind = "cours" | "missions" | "defis" | "etabli" | "boss";

const HUBS: Record<HubKind, { title: string; lead: string }> = {
  cours: { title: "Cours", lead: "Toutes les leçons, chapitre par chapitre. Une carte ouvre la première fiche que tu n'as pas lue, ou le quiz du chapitre." },
  missions: { title: "Missions", lead: "Les missions de schéma de chaque niveau : un cahier des charges, une feuille blanche, puis la mise sous tension." },
  defis: { title: "Défis", lead: "Les défis de calcul et de réflexes de chaque niveau, avec tes étoiles et tes records." },
  etabli: { title: "Établi 3D", lead: "Les montages sur la plaque d'essai : on choisit les pièces dans les bacs, on câble, on mesure." },
  boss: { title: "Boss", lead: "Un boss garde la fin de chaque chapitre : quiz éclair, schéma, établi 3D, trois vies pour tout." },
};

/** Les chapitres d'un niveau, en cartes : chacune mène à la première fiche non lue, sinon au quiz. */
function CoursChapitres({ level }: { level: number }) {
  const { progress } = useProgress();
  const { chapitres, fiches, order } = COURS[level];
  const read = courseOf(progress, level).read;
  return (
    <ul className="cards">
      {chapitres.map((title, c) => {
        const ch = c + 1;
        const ids = order.filter((i) => fiches[i].chapitre === ch);
        const done = ids.filter((i) => read.includes(i)).length;
        const quiz = quizPassed(progress, level, ch);
        const open = chapterOpen(progress, level, ch);
        const unread = ids.find((i) => !read.includes(i));
        const href = `/niveau/${level}/cours?f=${unread !== undefined ? unread + 1 : `quiz-${ch}`}`;
        const body = (
          <>
            <span className="num">{level}.{ch}</span>
            <h3>{title}</h3>
            <span className="muted small">{done}/{ids.length} fiche{ids.length > 1 ? "s" : ""} lue{done > 1 ? "s" : ""} · quiz {quiz ? "réussi ✓" : "à faire"}</span>
            <span className="meter thin"><i style={{ width: `${ids.length ? (done / ids.length) * 100 : 0}%` }} /></span>
          </>
        );
        return (
          <li key={ch}>
            {open ? (
              <Link href={href} className={`card${done === ids.length && quiz ? " done" : ""}`}>{body}</Link>
            ) : (
              <span className="card locked" aria-disabled="true">{body}<span className="muted small"><Lock /> Verrouillé</span></span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Une page qui regroupe, niveau par niveau, tous les éléments d'un même type.
 * On choisit le niveau en haut ; chaque carte ouvre l'élément dans son niveau.
 */
export function Hub({ kind }: { kind: HubKind }) {
  const { progress } = useProgress();
  const params = useSearchParams();
  const asked = Number(params.get("n"));
  const level = asked >= 1 && asked <= LAST_LEVEL ? asked : currentLevel(progress);
  const open = levelOpen(progress, level) || !!progress.sandbox;
  const h = HUBS[kind];
  useEffect(() => setOrigine({ href: `/${kind}?n=${level}`, label: h.title }), [kind, level, h.title]);

  return (
    <main className="band">
      <div className="wrap">
        <div className="hub-head">
          <div>
            <p className="kicker">Tous les niveaux</p>
            <h1>{h.title}</h1>
            <p className="muted">{h.lead}</p>
          </div>
          <nav className="hub-levels" aria-label="Choisir le niveau">
            {LEVELS.map((l, i) => {
              const n = i + 1;
              const built = n <= LAST_LEVEL;
              const ok = built && (levelOpen(progress, n) || !!progress.sandbox);
              if (!built) return null;
              return (
                <Link key={n} href={`?n=${n}`} scroll={false} className={`hub-lvl${ok ? "" : " is-locked"}`} aria-current={n === level ? "page" : undefined} title={`Niveau ${n} · ${l.name}`}>
                  <b>{ok ? n : <Lock />}</b><small>{l.name}</small>
                </Link>
              );
            })}
          </nav>
        </div>

        <h2 className="hub-level-title"><span>Niveau {level}</span> {LEVELS[level - 1].name}</h2>
        {!open ? (
          <section className="locked-screen">
            <h2><Lock /> Niveau {level} verrouillé</h2>
            <p className="muted">Il s&apos;ouvre avec la certification du niveau {level - 1}. Tu peux déjà regarder ce qui t&apos;attend sur le fil rouge.</p>
            <Link className="btn pri" href={`/fil-rouge#niveau-${level}`}>Voir sur le fil rouge</Link>
          </section>
        ) : kind === "cours" ? <CoursChapitres level={level} />
          : kind === "missions" ? <MissionList level={level} />
          : kind === "defis" ? <DefiList level={level} />
          : kind === "etabli" ? <MontageList level={level} />
          : <BossList level={level} />}
      </div>
    </main>
  );
}
