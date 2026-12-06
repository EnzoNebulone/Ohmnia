"use client";

import Link from "next/link";
import { useProgress } from "./ProgressProvider";
import { Avatar } from "./Avatar";
import { rankOf, streak } from "@/lib/progress";

/** Accueil du parcours : invite à créer un profil, ou salue l'apprenant. */
export function Welcome() {
  const { progress, loaded } = useProgress();
  if (!loaded) return null;
  const p = progress.profile;
  if (!p) {
    return (
      <div className="welcome">
        <div>
          <b>Crée ton profil pour suivre ta progression</b>
          <p className="muted small">Niveau, compétences, badges et certifications réunis au même endroit.</p>
        </div>
        <Link className="btn pri" href="/profil">Créer mon profil</Link>
      </div>
    );
  }
  const d = streak(progress.activeDays);
  return (
    <div className="welcome">
      <Avatar name={p.name} color={p.color} size={48} />
      <div>
        <b>Bonjour {p.name}</b>
        <p className="muted small">{rankOf(progress)} · {progress.xp} XP{d > 0 ? ` · série de ${d} jour${d > 1 ? "s" : ""}` : ""}</p>
      </div>
      <Link className="btn" href="/profil">Mon profil</Link>
    </div>
  );
}
