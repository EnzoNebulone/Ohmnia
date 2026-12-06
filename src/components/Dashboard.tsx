"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { LEVELS, levelProgress, streak } from "@/lib/progress";
import { SECTIONS, nextStep, sectionStatus } from "@/lib/nextStep";

const PHARES = [
  "Allumer et protéger une LED sur une pile 9 V",
  "Consigner un circuit avant intervention",
  "Câbler la cuisine d'un appartement neuf",
  "Concevoir l'alimentation 12 V d'un éclairage LED",
  "Réaliser une alarme à détecteur de présence",
  "Câbler le démarrage d'un convoyeur avec inversion de sens",
  "Diagnostiquer une panne dans une armoire en production",
];

/** Tableau de bord : la prochaine étape en grand, puis le parcours. */
export function Dashboard() {
  const { progress } = useProgress();
  const step = nextStep(progress);
  const lp = levelProgress(progress);
  const days = streak(progress.activeDays);
  const name = progress.profile?.name;

  return (
    <main className="band">
      <div className="wrap">
        <h1>{name ? `Bonjour ${name}` : "Ton parcours d'électricien"}</h1>
        <p className="muted">
          {days > 0 ? `Série de ${days} jour${days > 1 ? "s" : ""} · ` : ""}
          Sept niveaux, des bases à l&apos;armoire industrielle. Chacun se termine par une certification pratique.
        </p>

        <section className="hero-step">
          <div>
            <small>Prochaine étape</small>
            <h2>{step.title}</h2>
            <p>{step.detail}</p>
          </div>
          <Link className="btn pri big" href={step.href}>{step.cta}</Link>
        </section>

        <section className="dash-level">
          <div className="plrow">
            <h2>Niveau 1 · Fondamentaux</h2>
            <span>{Math.round(lp[0] * 100)} %</span>
          </div>
          <div className="meter thin"><i style={{ width: `${lp[0] * 100}%` }} /></div>
          <div className="dash-sections">
            {SECTIONS.map((s) => {
              const st = sectionStatus(progress, s.id);
              return (
                <Link key={s.id} href={s.href} className="dash-card">
                  <b>{s.label}</b>
                  <span className="muted">{st.label}</span>
                  <div className="meter thin"><i style={{ width: `${st.ratio * 100}%` }} /></div>
                </Link>
              );
            })}
          </div>
        </section>

        <h2 style={{ marginTop: 32 }}>Le parcours</h2>
        <ol className="parcours">
          {LEVELS.map(({ name: lname, cert }, i) => (
            <li key={lname} className={i === 0 ? "open" : "locked"}>
              <span className="num">{i + 1}</span>
              <div>
                <h3>{lname}</h3>
                <p className="muted small">Mission phare : {PHARES[i]} · Certification : {cert}</p>
              </div>
              {i === 0 ? <Link className="btn" href="/niveau/1/atelier">Ouvrir</Link> : <span className="muted small">Verrouillé</span>}
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
