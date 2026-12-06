"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useProgress } from "./ProgressProvider";
import { Lock } from "./Locked";
import { LEVELS, XP_PER_LEVEL, levelOf, levelProgress, streak } from "@/lib/progress";
import { nextStep, stepOf } from "@/lib/nextStep";
import { LAST_LEVEL, PARCOURS, currentIndex, currentLevel, lockReason, pathState, type Branch, type NodeKind } from "@/lib/parcours";
import { DIFFICULTES } from "@/engine/conceptions";

const BRANCHES: [Branch, string][] = [["cours", "Cours"], ["schemas", "Schémas"], ["etabli", "Établi 3D"], ["defis", "Défis"]];
import { levelOpen } from "@/lib/nextStep";

const KIND: Record<NodeKind, [string, string]> = {
  cours: ["C", "Cours"], mission: ["M", "Mission"],
  defi: ["D", "Défi"], montage: ["3D", "Établi 3D"], certif: ["★", "Certification"],
};

/** Tableau de bord : la prochaine étape conseillée, puis l'arbre du niveau, branche par branche. */
export function Dashboard() {
  const { progress, loaded } = useProgress();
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
  const ci = currentIndex(progress);
  const stepNode = ci < PARCOURS.length ? PARCOURS[ci] : undefined;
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
          <p className="muted small tree-legend">
            {open.length} étape{open.length > 1 ? "s" : ""} ouverte{open.length > 1 ? "s" : ""} en ce moment. Les branches montent en parallèle : choisis ton chemin.
            Les sommets difficiles sont facultatifs.
          </p>
          <div className="tree">
            {BRANCHES.map(([branch, label]) => {
              const col = states.filter((s) => s.node.branch === branch);
              if (!col.length) return null;
              const ok = col.filter((s) => s.status === "done").length;
              let tier: string | undefined;
              return (
                <section key={branch} className={`tree-col b-${branch}`}>
                  <h3>{label} <span className="muted small">{ok}/{col.length}</span></h3>
                  <ol>
                    {col.flatMap(({ node, status, ratio }) => {
                      const head = node.difficulty && node.difficulty !== tier ? (tier = node.difficulty) : null;
                      const href = status === "current" && node.id === stepNode?.id ? step.href : stepOf(progress, node).href;
                      const reason = status === "locked" ? lockReason(progress, node) : "";
                      const body = (
                        <>
                          <span className="pin">{status === "done" ? "✓" : status === "locked" ? <Lock /> : KIND[node.kind][0]}</span>
                          <span className="tree-txt">
                            <b>{node.title}</b>
                            {status === "locked" ? <small>{reason}</small> : status === "current" ? <small>{node.goal}</small> : null}
                            {status === "current" && ratio > 0 && <span className="meter thin"><i style={{ width: `${ratio * 100}%` }} /></span>}
                          </span>
                        </>
                      );
                      const item = (
                        <li key={node.id} className={`${status}${node.optional ? " sommet" : ""}${node.id === stepNode?.id ? " next" : ""}`} ref={node.id === stepNode?.id ? current : undefined}>
                          {status === "locked" && !progress.sandbox ? <div className="tree-node">{body}</div> : <Link className="tree-node" href={href}>{body}</Link>}
                        </li>
                      );
                      return head ? [<li key={`h-${head}`} className="tree-tier"><span className={`diff diff-${head}`}>{DIFFICULTES[head].label}</span></li>, item] : [item];
                    })}
                  </ol>
                </section>
              );
            })}
          </div>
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
