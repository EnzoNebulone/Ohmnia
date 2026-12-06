/**
 * Le fil rouge : la prochaine chose utile à faire, pour qu'un seul clic y mène.
 */
import { CHAPITRES, FICHES, MISSIONS, QUIZ } from "@/content/niveau-1";
import { MONTAGES } from "@/content/niveau-1/montages";
import type { Progress } from "./progress";

export type Section = "cours" | "atelier" | "missions" | "defi" | "etabli";

export const SECTIONS: { id: Section; label: string; href: string }[] = [
  { id: "cours", label: "Cours", href: "/niveau/1/cours" },
  { id: "atelier", label: "Atelier", href: "/niveau/1/atelier" },
  { id: "missions", label: "Missions", href: "/niveau/1/missions" },
  { id: "defi", label: "Défi", href: "/niveau/1/defi" },
  { id: "etabli", label: "Établi 3D", href: "/niveau/1/etabli" },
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
    case "etabli": {
      const graded = MONTAGES.filter((m) => m.xpPerStar > 0);
      const stars = graded.reduce((n, m) => n + (p.montages[m.id] ?? 0), 0);
      return { ratio: stars / (graded.length * 3), label: `${stars}/${graded.length * 3} ★` };
    }
    case "defi":
      return { ratio: Math.min(p.bestDefi / 6, 1), label: `record ${p.bestDefi}` };
  }
}

/** Ce qui reste à faire dans un chapitre du cours : une fiche, puis son quiz. */
function chapterStep(p: Progress, ch: number): Step | null {
  const unread = FICHES.findIndex((f, i) => f.chapitre === ch && !p.read.includes(i));
  if (unread >= 0) {
    const f = FICHES[unread];
    return { title: `Lire la fiche « ${f.title} »`, detail: `Chapitre ${ch} · ${CHAPITRES[ch - 1]}. ${f.minutes} minutes de lecture.`, href: `/niveau/1/cours?f=${unread + 1}`, cta: "Ouvrir la fiche" };
  }
  const left = QUIZ.filter((q, i) => q.chapitre === ch && p.quiz[i] === undefined).length;
  if (left > 0) {
    return { title: `Quiz du chapitre ${ch}`, detail: `${left} question${left > 1 ? "s" : ""} sur « ${CHAPITRES[ch - 1]} ».`, href: `/niveau/1/cours?f=quiz-${ch}`, cta: "Faire le quiz" };
  }
  return null;
}

/**
 * L'ordre du parcours : chapitre 1, atelier et missions LED pour pratiquer tout de suite,
 * puis les chapitres 2 à 8, l'établi 3D, le défi et la certification.
 */
export function nextStep(p: Progress): Step {
  const first = chapterStep(p, 1);
  if (first) return first;
  if (!p.badges.includes("lumiere")) {
    return { title: "Allumer ta première LED", detail: "Règle la résistance sur le banc et regarde le multimètre.", href: "/niveau/1/atelier", cta: "Aller à l'atelier" };
  }
  const mission = MISSIONS.find((m) => (p.missions[m.id] ?? 0) < 2);
  if (mission) {
    return { title: `Mission : ${mission.title}`, detail: `${mission.client}. Vise ${mission.target.minMilliamps} à ${mission.target.maxMilliamps} mA.`, href: `/niveau/1/missions?m=${mission.id}`, cta: "Lancer la mission" };
  }
  for (let ch = 2; ch <= CHAPITRES.length; ch++) {
    const step = chapterStep(p, ch);
    if (step) return step;
  }
  if (p.bestDefi < 6) {
    return { title: "Réussir 6 calculs au Calcul éclair", detail: `Ton record : ${p.bestDefi}. 60 secondes, loi d'Ohm et puissance.`, href: "/niveau/1/defi?d=eclair", cta: "Lancer le défi" };
  }
  const montage = MONTAGES.find((m) => m.xpPerStar > 0 && !((p.montages?.[m.id] ?? 0) > 0));
  if (montage) {
    return { title: `Établi 3D : ${montage.title}`, detail: montage.brief, href: `/niveau/1/etabli?m=${montage.id}`, cta: "Ouvrir l'établi" };
  }
  if (!p.certificates.niveau1) {
    return { title: "Finir le quiz sans faute", detail: "C'est le dernier critère de ta certification.", href: `/niveau/1/cours?f=quiz-${QUIZ[Math.max(0, QUIZ.findIndex((q, i) => p.quiz[i] !== q.answer))].chapitre}`, cta: "Revoir le quiz" };
  }
  const perfect = MISSIONS.find((m) => (p.missions[m.id] ?? 0) < 3);
  if (perfect) {
    return { title: "Viser 3 étoiles partout", detail: `Il te manque des étoiles sur « ${perfect.title} ».`, href: `/niveau/1/missions?m=${perfect.id}`, cta: "Rejouer la mission" };
  }
  return { title: "Niveau 1 terminé", detail: "Le niveau 2, Sécurité et matériel, arrive dans une prochaine version.", href: "/niveau/1/defi", cta: "Choisir un défi" };
}
