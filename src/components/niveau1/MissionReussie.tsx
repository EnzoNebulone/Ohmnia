"use client";

import Link from "next/link";
import { useEffect, type CSSProperties } from "react";
import { Embleme, PAILLETTES } from "../Celebration";
import type { ConceptionGrade, ConceptionMission } from "@/engine/conceptions";
import type { Origine } from "@/lib/origine";

/**
 * La fenêtre de réussite d'une mission de schéma, dans le style de l'écran de fête :
 * étoiles, XP gagnée, puis la suite en un clic (mission suivante, autres valeurs, retour d'où l'on vient).
 * Rendue dans la scène pour rester visible en plein écran.
 */
export function MissionReussie({ grade, bonus, xp, mission, best, next, retour, replay, close }: {
  grade: ConceptionGrade & { gain: number };
  /** L'étape du fil rouge validée et le titre gagné du même coup, repris de l'écran de fête. */
  bonus: { etape: boolean; titre: string | null; from: number } | null;
  xp: number;
  mission: ConceptionMission;
  best: number;
  next: { href: string; title: string } | null;
  retour: Origine;
  replay: () => void;
  close: () => void;
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [close]);

  const trois = grade.stars === 3;
  const encore = best < 3;
  // Avec une étape validée, l'XP de l'étape s'ajoute à celle des étoiles.
  const gain = bonus ? Math.max(grade.gain, xp - bonus.from) : grade.gain;
  const i = (n: number) => ({ "--i": n }) as CSSProperties;

  return (
    <div className="party fete-node fete-mission" role="dialog" aria-modal="true" aria-label={`Mission réussie : ${mission.title}`} onClick={close}>
      <div className="fete-rayons" aria-hidden="true" />
      <div className="confetti" aria-hidden="true">
        {PAILLETTES.map((p, k) => <i key={k} style={{ left: `${p.x}%`, animationDelay: `${p.t}s`, background: p.c, "--r": `${p.r}deg` } as CSSProperties} />)}
      </div>
      <div className="party-card" onClick={(e) => e.stopPropagation()}>
        <button className="hud-btn fete-fermer" onClick={close} aria-label="Revoir mon schéma" title="Revoir mon schéma">×</button>
        <Embleme kind="node" />
        <small className="fete-kicker fete-in" style={i(0)}>Mission réussie</small>
        <h2 className="fete-in fete-mission-titre" style={i(1)}>{mission.title}</h2>
        <div className="fete-etoiles fete-in" style={i(2)} aria-label={`${grade.stars} étoiles sur 3`}>
          {[0, 1, 2].map((k) => <span key={k} className={k < grade.stars ? "on" : undefined} style={{ animationDelay: `${0.45 + k * 0.15}s` }}>★</span>)}
        </div>
        <p className="muted fete-in fete-devise" style={i(3)}>
          {trois ? "Cahier des charges rempli du premier coup." : "Cahier des charges rempli. La 3e étoile se gagne du premier coup, sur d'autres valeurs."}
        </p>
        {gain > 0 && (
          <div className="fete-xp fete-in" style={i(3)}>
            <b className="fete-gain">+{gain.toLocaleString("fr-FR")}</b><span>XP</span>
            {bonus?.etape && <span className="fete-total">dont l&apos;étape du fil rouge validée</span>}
          </div>
        )}
        {bonus?.titre && (
          <div className="fete-titre-gagne fete-in" style={i(4)}>
            <span className="fete-chevron" aria-hidden="true">▲</span>
            Nouveau titre : <b>{bonus.titre}</b>
          </div>
        )}
        {next && (
          <div className="party-next fete-in" style={i(4)}>
            <small>Mission suivante</small>
            <b>{next.title}</b>
          </div>
        )}
        <div className="fete-choix fete-in" style={i(5)}>
          {next && <Link className="btn pri big" href={next.href} onClick={close}>Mission suivante →</Link>}
          {encore && <button className={`btn big${next ? "" : " pri"}`} onClick={replay}>Rejouer, autres valeurs</button>}
          <Link className={`btn big${next || encore ? "" : " pri"}`} href={retour.href} onClick={close}>Retour : {retour.label}</Link>
        </div>
      </div>
    </div>
  );
}
