"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useProgress } from "./ProgressProvider";
import { Lock } from "./Locked";
import { LEVELS, XP_PER_LEVEL, levelOf, levelProgress, streak } from "@/lib/progress";
import { nextStep, stepOf } from "@/lib/nextStep";
import { LAST_LEVEL, currentLevel, pathState, type NodeKind } from "@/lib/parcours";
import { levelOpen } from "@/lib/nextStep";

const KIND: Record<NodeKind, [string, string]> = {
  cours: ["C", "Cours"], atelier: ["A", "Atelier"], mission: ["M", "Mission"],
  defi: ["D", "Défi"], montage: ["3D", "Établi 3D"], certif: ["★", "Certification"],
};

/** Tableau de bord : la prochaine étape, puis la carte du niveau, étape par étape. */
export function Dashboard() {
  const { progress, loaded } = useProgress();
  const step = nextStep(progress);
  const lp = levelProgress(progress);
  const days = streak(progress.activeDays);
  const name = progress.profile?.name;
  const level = currentLevel(progress);
  const states = pathState(progress).filter((s) => s.node.level === level);
  const done = states.filter((s) => s.status === "done").length;
  const current = useRef<HTMLLIElement>(null);
  useEffect(() => {
    // On ne fait défiler la carte que si l'étape en cours est loin dans le parcours.
    if (loaded && done > 3) current.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [loaded]);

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
          <ol className="map">
            {states.map(({ node, status, ratio }, i) => {
              const [icon, kind] = KIND[node.kind];
              const href = status === "current" ? step.href : stepOf(progress, node).href;
              const body = (
                <>
                  <span className="pin">{status === "done" ? "✓" : status === "locked" ? <Lock /> : icon}</span>
                  <span className="map-txt">
                    <small>Étape {i + 1} · {kind}</small>
                    <b>{node.title}</b>
                    <span>{node.goal}</span>
                    {status === "current" && ratio > 0 && <span className="meter thin"><i style={{ width: `${ratio * 100}%` }} /></span>}
                  </span>
                  <span className="map-chip">{status === "done" ? "Validée" : status === "current" ? "À faire" : ""}</span>
                </>
              );
              return (
                <li key={node.id} className={status} ref={status === "current" ? current : undefined} aria-current={status === "current" ? "step" : undefined}>
                  {status === "locked" ? body : <Link className="map-link" href={href}>{body}</Link>}
                </li>
              );
            })}
          </ol>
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
                {open ? <Link className="lvl-link" href={`/niveau/${i + 1}/${i === 0 ? "atelier" : "cours"}`}>{body}</Link> : body}
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
