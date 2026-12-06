"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { Lock } from "./Locked";
import { LEVELS, XP_PER_LEVEL, levelOf, levelProgress, streak } from "@/lib/progress";
import { nextStep } from "@/lib/nextStep";
import { Chemin } from "./Chemin";
import { LAST_LEVEL, currentLevel, pathState } from "@/lib/parcours";
import { levelOpen } from "@/lib/nextStep";

/** Tableau de bord : la prochaine étape conseillée, puis le chemin du niveau, chapitre par chapitre. */
export function Dashboard() {
  const { progress } = useProgress();
  const step = nextStep(progress);
  const lp = levelProgress(progress);
  const days = streak(progress.activeDays);
  const name = progress.profile?.name;
  const level = currentLevel(progress);
  const all = pathState(progress).filter((s) => s.node.level === level);
  const states = all.filter((s) => s.node.kind !== "certif");
  const certifNode = all.find((s) => s.node.kind === "certif");
  const certifReq = states.filter((s) => certifNode?.node.after.includes(s.node.id));
  const open = states.filter((s) => s.status === "current");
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
          <div><dt>Niveau</dt><dd>{levelOf(progress.xp)}</dd></div>
          <div><dt>Prochain niveau dans</dt><dd>{XP_PER_LEVEL - (progress.xp % XP_PER_LEVEL)} XP</dd></div>
          <div><dt>Série</dt><dd>{days} jour{days > 1 ? "s" : ""}</dd></div>
        </dl>

        <section className="dash-level">
          <div className="plrow">
            <h2>Niveau {level} · {LEVELS[level - 1].name}</h2>
            <span>{Math.round(lp[level - 1] * 100)} %</span>
          </div>
          <div className="meter thin"><i style={{ width: `${lp[level - 1] * 100}%` }} /></div>
          <p className="muted small tree-legend">
            {open.length} étape{open.length > 1 ? "s" : ""} ouverte{open.length > 1 ? "s" : ""} en ce moment. Clique un hexagone pour voir l'étape ; un trophée ferme chaque chapitre.
            Les étapes côte à côte s'ouvrent ensemble, les sommets difficiles sont facultatifs.
          </p>
          <Chemin level={level} />
          {certifNode && (
            <div className={`tree-certif ${certifNode.status}`}>
              <span className="pin">★</span>
              <span><b>{certifNode.node.title}</b><small className="muted"> · {certifNode.status === "done" ? "obtenue" : `${certifReq.filter((s) => s.status === "done").length}/${certifReq.length} étapes exigées`}</small></span>
            </div>
          )}
        </section>

        <h2 style={{ marginTop: 32 }}>Les sept niveaux</h2>
        <ol className="parcours">
          {LEVELS.map(({ name: lname, cert }, i) => {
            const open = i + 1 <= LAST_LEVEL && levelOpen(progress, i + 1);
            const body = (
              <>
                <span className="num">{i + 1}</span>
                <div>
                  <h3>{lname}</h3>
                  <p className="muted small">Certification : {cert}{progress.certificates[`niveau${i + 1}`] ? " · obtenue ✓" : ""}</p>
                </div>
                {open ? <span className="muted small">{Math.round(lp[i] * 100)} %</span> : <span className="muted small"><Lock /> {i + 1 <= LAST_LEVEL ? `Après la certification ${i}` : "Bientôt"}</span>}
              </>
            );
            return (
              <li key={lname} className={open ? "open" : "locked"}>
                {open ? <Link className="lvl-link" href={`/niveau/${i + 1}/cours`}>{body}</Link> : body}
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
