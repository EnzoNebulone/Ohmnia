"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useProgress } from "../ProgressProvider";
import { Stars } from "../niveau1/ui";
import { Lock } from "../Locked";
import { ConceptionView } from "../niveau1/Conception";
import { MontageView } from "../etabli/Etabli";
import { CHALLENGES, challengeById, challengeMontage, challengeSchema, phaseStars } from "@/content/challenges";
import { LEVELS } from "@/lib/progress";
import { levelOpen } from "@/lib/nextStep";
import type { Challenge } from "@/engine/challenge";

/** Le câblage s'ouvre quand le schéma remplit tout le cahier des charges. */
const SCHEMA_OK = 2;

/** La page Challenges : la liste par niveau, la fiche d'un challenge, puis ses deux phases en plein écran. */
export function ChallengesPage() {
  const params = useSearchParams();
  const { progress } = useProgress();
  const c = challengeById(params.get("c") ?? "");
  const phase = params.get("p");

  const schema = useMemo(() => (c ? challengeSchema(c) : null), [c]);
  const montage = useMemo(() => (c ? challengeMontage(c) : null), [c]);

  if (c && !levelOpen(progress, c.level)) return <LockedLevel level={c.level} />;
  if (c && phase === "schema" && schema) return <ConceptionView key={schema.id} m={schema} challenge={{ exit: `/challenges?c=${c.id}` }} />;
  if (c && phase === "etabli" && montage) {
    if (phaseStars(c, progress).schema < SCHEMA_OK) return <Fiche c={c} warn="Le câblage s'ouvre quand ton schéma remplit tout le cahier des charges (2 étoiles)." />;
    return <MontageView key={montage.id} m={montage} exit={`/challenges?c=${c.id}`} />;
  }
  if (c) return <Fiche c={c} />;
  return <Liste />;
}

function Liste() {
  const { progress } = useProgress();
  const levels = [1, 2, 3, 4];
  return (
    <>
      <div className="head">
        <div>
          <p className="kicker">Challenges · tous niveaux</p>
          <h1 className="h-level">Challenges</h1>
          <p className="muted ch-lead">De gros montages, sans corrigé imposé. Un cahier des charges, une feuille blanche, puis une plaque vide et un bac complet : tu choisis les pièces, tu dessines, tu câbles. La correction met ton montage dans chaque situation du client et vérifie ce qu&apos;il fait.</p>
        </div>
      </div>
      {levels.map((level) => {
        const list = CHALLENGES.filter((x) => x.level === level);
        const open = levelOpen(progress, level);
        const done = list.filter((x) => phaseStars(x, progress).etabli >= 1).length;
        return (
          <section key={level} className="diff-group">
            <h2 className="diff-head ch-level">
              <span className="lnum">{level}</span>
              <span>{LEVELS[level - 1].name}</span>
              <span className="muted small">{list.length ? `${done}/${list.length} relevés` : "bientôt"}</span>
            </h2>
            {!list.length ? (
              <p className="muted small ch-soon"><Lock /> Les challenges de ce niveau arrivent bientôt.</p>
            ) : (
              <ul className="cards">
                {list.map((x, i) => {
                  const st = phaseStars(x, progress);
                  return (
                    <li key={x.id}>
                      {open ? (
                        <Link href={`/challenges?c=${x.id}`} className={`card${st.etabli < 1 && st.schema > 0 ? " hot" : ""}`}>
                          <span className="card-top"><span className="card-num">{i + 1}</span><span className="diff diff-difficile">≈ {x.size.parts} pièces · {x.size.wires} fils</span></span>
                          <b className="card-title">{x.title}</b>
                          <span className="muted small">{x.client}</span>
                          <span>{x.pitch}</span>
                          <PhaseLine schema={st.schema} etabli={st.etabli} />
                        </Link>
                      ) : (
                        <div className="card is-locked" aria-disabled="true">
                          <span className="card-top"><span className="card-num">{i + 1}</span><Lock /></span>
                          <b className="card-title">{x.title}</b>
                          <span className="muted small">S&apos;ouvre avec le niveau {level}.</span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}

const PhaseLine = ({ schema, etabli }: { schema: number; etabli: number }) => (
  <span className="card-meta ch-phases">
    <span>Schéma <Stars n={schema} /></span>
    <span>Câblage <Stars n={etabli} /></span>
  </span>
);

function Fiche({ c, warn }: { c: Challenge; warn?: string }) {
  const { progress } = useProgress();
  const st = phaseStars(c, progress);
  const wiringOpen = st.schema >= SCHEMA_OK;
  return (
    <section className="ch-fiche">
      <Link href="/challenges" className="ch-back">← Tous les challenges</Link>
      <p className="kicker">Challenge · niveau {c.level} · {c.client}</p>
      <h1 className="h-level">{c.title}</h1>
      <p className="ch-story">{c.story}</p>

      <div className="ch-grid">
        <div className="ch-specs">
          <h2>Cahier des charges</h2>
          <ol>{c.specs.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <p className="muted small">Aucun schéma imposé : choisis tes composants et ta façon de câbler. La correction essaie chaque situation du client{c.envs.some((e) => e.volts) ? " (pile neuve à 9,6 V, pile usée à 7,5 V)" : ""}{c.envs.some((e) => e.hot) ? " (thermistance à 25 °C, puis à 60 °C)" : ""}.</p>
          <details className="ch-tips">
            <summary>Coups de pouce ({c.tips.length})</summary>
            <ul>{c.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </details>
        </div>

        <div className="ch-phase-list">
          {warn && <p className="ch-warn" role="status">{warn}</p>}
          <Link href={`/challenges?c=${c.id}&p=schema`} className={`ch-phase${!wiringOpen ? " hot" : ""}`}>
            <span className="ch-phase-num">1</span>
            <span className="ch-phase-body">
              <b>Le schéma</b>
              <span className="muted small">Grande feuille, toutes les pièces du niveau. 3 étoiles si tout est juste à la première mise sous tension.</span>
            </span>
            <Stars n={st.schema} />
          </Link>
          {wiringOpen ? (
            <Link href={`/challenges?c=${c.id}&p=etabli`} className={`ch-phase${st.etabli < 1 ? " hot" : ""}`}>
              <span className="ch-phase-num">2</span>
              <span className="ch-phase-body">
                <b>Le câblage sur l&apos;établi 3D</b>
                <span className="muted small">Plaque vide, bac complet avec des leurres. Chaque incident (LED grillée, court-circuit) coûte une étoile.</span>
              </span>
              <Stars n={st.etabli} />
            </Link>
          ) : (
            <div className="ch-phase is-locked" aria-disabled="true">
              <span className="ch-phase-num"><Lock /></span>
              <span className="ch-phase-body">
                <b>Le câblage sur l&apos;établi 3D</b>
                <span className="muted small">S&apos;ouvre quand ton schéma remplit tout le cahier des charges (2 étoiles).</span>
              </span>
            </div>
          )}
          <p className="muted small">Taille du montage : environ {c.size.parts} pièces et {c.size.wires} fils. Récompense : {c.xpPerStar} XP par étoile et par phase.</p>
        </div>
      </div>
    </section>
  );
}

function LockedLevel({ level }: { level: number }) {
  return (
    <section className="locked-screen">
      <div className="locked-icon"><Lock /></div>
      <h2>Ce challenge s&apos;ouvre avec le niveau {level}</h2>
      <Link className="btn pri big" href="/challenges">Tous les challenges →</Link>
    </section>
  );
}
