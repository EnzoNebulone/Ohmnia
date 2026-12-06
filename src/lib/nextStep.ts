/**
 * Le fil rouge : la prochaine chose utile à faire, pour qu'un seul clic y mène.
 */
import { FICHES, MISSIONS, QUIZ } from "@/content/niveau-1";
import type { Progress } from "./progress";

export type Section = "cours" | "atelier" | "missions" | "defi";

export const SECTIONS: { id: Section; label: string; href: string }[] = [
  { id: "cours", label: "Cours", href: "/niveau/1/cours" },
  { id: "atelier", label: "Atelier", href: "/niveau/1/atelier" },
  { id: "missions", label: "Missions", href: "/niveau/1/missions" },
  { id: "defi", label: "Défi", href: "/niveau/1/defi" },
];

export interface Step {
  title: string;
  detail: string;
  href: string;
  cta: string;
}

/** Avancement d'une section du niveau 1, de 0 à 1, et un court résumé. */
export function sectionStatus(p: Progress, s: Section): { ratio: number; label: string } {
  switch (s) {
    case "cours": {
      const quizOk = QUIZ.filter((q, i) => p.quiz[i] === q.answer).length;
      const done = p.read.length + quizOk;
      const total = FICHES.length + QUIZ.length;
      return { ratio: done / total, label: `${done}/${total}` };
    }
    case "atelier":
      return { ratio: p.badges.includes("lumiere") ? 1 : 0, label: p.badges.includes("lumiere") ? "fait" : "libre" };
    case "missions": {
      const stars = MISSIONS.reduce((n, m) => n + (p.missions[m.id] ?? 0), 0);
      return { ratio: stars / (MISSIONS.length * 3), label: `${stars}/${MISSIONS.length * 3} ★` };
    }
    case "defi":
      return { ratio: Math.min(p.bestDefi / 6, 1), label: `record ${p.bestDefi}` };
  }
}

export function nextStep(p: Progress): Step {
  const unread = FICHES.findIndex((_, i) => !p.read.includes(i));
  if (unread >= 0) {
    return { title: `Lire la fiche « ${FICHES[unread].title} »`, detail: `${FICHES[unread].minutes} minutes de lecture, puis on passe à la pratique.`, href: `/niveau/1/cours?f=${unread + 1}`, cta: "Ouvrir la fiche" };
  }
  const quizLeft = QUIZ.findIndex((_, i) => p.quiz[i] === undefined);
  if (quizLeft >= 0) {
    return { title: "Répondre au quiz", detail: `${QUIZ.length - quizLeft} question${QUIZ.length - quizLeft > 1 ? "s" : ""} pour vérifier les bases.`, href: "/niveau/1/cours?f=quiz", cta: "Faire le quiz" };
  }
  if (!p.badges.includes("lumiere")) {
    return { title: "Allumer ta première LED", detail: "Règle la résistance sur le banc et regarde le multimètre.", href: "/niveau/1/atelier", cta: "Aller à l'atelier" };
  }
  const mission = MISSIONS.find((m) => (p.missions[m.id] ?? 0) < 2);
  if (mission) {
    return { title: `Mission : ${mission.title}`, detail: `${mission.client}. Vise ${mission.target.minMilliamps} à ${mission.target.maxMilliamps} mA.`, href: `/niveau/1/missions?m=${mission.id}`, cta: "Lancer la mission" };
  }
  if (p.bestDefi < 6) {
    return { title: "Réussir 6 calculs au Calcul éclair", detail: `Ton record : ${p.bestDefi}. 60 secondes, loi d'Ohm et puissance.`, href: "/niveau/1/defi?d=eclair", cta: "Lancer le défi" };
  }
  if (!p.certificates.niveau1) {
    return { title: "Finir le quiz sans faute", detail: "C'est le dernier critère de ta certification.", href: "/niveau/1/cours?f=quiz", cta: "Revoir le quiz" };
  }
  const perfect = MISSIONS.find((m) => (p.missions[m.id] ?? 0) < 3);
  if (perfect) {
    return { title: "Viser 3 étoiles partout", detail: `Il te manque des étoiles sur « ${perfect.title} ».`, href: `/niveau/1/missions?m=${perfect.id}`, cta: "Rejouer la mission" };
  }
  return { title: "Niveau 1 terminé", detail: "Le niveau 2, Sécurité et matériel, arrive dans une prochaine version.", href: "/niveau/1/defi", cta: "Choisir un défi" };
}
