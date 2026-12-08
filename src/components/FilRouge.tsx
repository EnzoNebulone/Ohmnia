"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { streak, titleOf } from "@/lib/progress";
import { RadioVivante } from "./RadioVivante";
import { nextStep } from "@/lib/nextStep";
import { Chemin } from "./Chemin";
import { FilFrame } from "./FilRail";
import { LAST_LEVEL, currentLevel, pathState } from "@/lib/parcours";

const LEVEL_LIST = Array.from({ length: LAST_LEVEL }, (_, i) => i + 1);

/** Le fil rouge : la prochaine étape conseillée, la radio, puis la grande route de niveau en niveau. */
export function FilRouge() {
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
      <FilFrame>
        <p className="kicker">Fil rouge · niveau {level}</p>
        <h1>{name ? `En route, ${name}` : "Ton parcours d'électricien"}</h1>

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
      </FilFrame>
    </main>
  );
}
