"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { dayKey, streak, titleOf } from "@/lib/progress";
import { REVISION_TAILLE, XP_BONNE, XP_FINIE, XP_PARFAITE, revisionFaite, serieRevision } from "@/lib/revision";
import { nbOuvertes } from "@/lib/carnet";
import { RadioVivante } from "./RadioVivante";
import { nextStep } from "@/lib/nextStep";
import { Chemin } from "./Chemin";
import { LAST_LEVEL, currentLevel, pathState } from "@/lib/parcours";

const LEVEL_LIST = Array.from({ length: LAST_LEVEL }, (_, i) => i + 1);

/** Tableau de bord : la prochaine étape conseillée, puis le grand fil rouge, de niveau en niveau. */
export function Dashboard() {
  const { progress } = useProgress();
  const step = nextStep(progress);
  const days = streak(progress.activeDays);
  const title = titleOf(progress.xp);
  const name = progress.profile?.name;
  const level = currentLevel(progress);
  const all = pathState(progress);
  const states = all.filter((s) => s.node.level === level && s.node.kind !== "certif");
  const open = all.filter((s) => s.status === "current");
  const done = states.filter((s) => s.status === "done").length;

  return (
    <main className="band">
      <div className="wrap">
        <h1>{name ? `Bonjour ${name}` : "Ton parcours d'électricien"}</h1>

        <section className="hero-step">
          <div>
            <small>Prochaine étape</small>
            <h2>{step.title}</h2>
            <p>{step.detail}</p>
          </div>
          <Link className="btn pri big" href={step.href}>{step.cta}</Link>
        </section>

        <dl className="dash-kpis">
          <div><dt>Étapes du niveau {level}</dt><dd>{done}/{states.length}</dd></div>
          <div><dt>Titre</dt><dd>{title.name}</dd></div>
          <div><dt>{title.next ? `${title.next.name} dans` : "XP"}</dt><dd>{title.next ? title.next.xp - progress.xp : progress.xp} XP</dd></div>
          <div><dt>Série</dt><dd>{days} jour{days > 1 ? "s" : ""}</dd></div>
        </dl>

        <div className="dash-daily">
          <Link href="/revision" className={`daily-card${revisionFaite(progress) ? " done" : ""}`}>
            <small>Révision du jour</small>
            <b>{revisionFaite(progress) ? `Faite · ${progress.revision!.jours[dayKey()].ok}/${progress.revision!.jours[dayKey()].n}` : `${REVISION_TAILLE} questions · 5 minutes`}</b>
            <span className="muted small">{revisionFaite(progress) ? `Série de ${serieRevision(progress)} jour${serieRevision(progress) > 1 ? "s" : ""}. Reviens demain pour la suivante.` : `${nbOuvertes(progress)} erreur${nbOuvertes(progress) > 1 ? "s" : ""} au carnet, et des rappels de ce que tu as vu. Jusqu'à ${REVISION_TAILLE * XP_BONNE + XP_FINIE + XP_PARFAITE} XP.`}</span>
            <span className="daily-go">{revisionFaite(progress) ? "Revoir" : "Réviser →"}</span>
          </Link>
          <Link href="/carnet" className="daily-card">
            <small>Carnet d&apos;erreurs</small>
            <b>{nbOuvertes(progress)} à revoir</b>
            <span className="muted small">Chaque erreur, avec sa correction. Rejoue-la pour la corriger.</span>
            <span className="daily-go">Ouvrir →</span>
          </Link>
        </div>

        <RadioVivante />

        <section className="dash-fil" aria-label="Le fil rouge, de niveau en niveau">
          <div className="dash-fil-head">
            <h2>Ton fil rouge</h2>
            <p className="muted small">
              Une seule route, du premier cours au dernier niveau. {open.length} étape{open.length > 1 ? "s" : ""} ouverte{open.length > 1 ? "s" : ""} en ce moment.
              Clique un hexagone pour voir l&apos;étape ; un boss garde la fin de chaque chapitre, une certification ouvre la porte du niveau suivant.
            </p>
          </div>
          <Chemin levels={LEVEL_LIST} />
        </section>
      </div>
    </main>
  );
}
