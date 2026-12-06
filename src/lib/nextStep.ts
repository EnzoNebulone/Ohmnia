/**
 * Le fil rouge : la prochaine chose utile à faire, pour qu'un seul clic y mène.
 */
import { FICHES, MISSIONS, QUIZ } from "@/content/niveau-1";
import { MONTAGES } from "@/content/niveau-1/montages";
import type { Progress } from "./progress";
import { PARCOURS, access, currentIndex, type PathNode } from "./parcours";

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

/** Une section est ouverte dès que son premier contenu du fil est atteint. */
export function sectionOpen(p: Progress, s: Section): boolean {
  switch (s) {
    case "cours": return true;
    case "atelier": return access(p, "atelier", "atelier").open;
    case "missions": return access(p, "mission", MISSIONS[0].id).open;
    case "defi": return access(p, "defi", "courant").open;
    case "etabli": return access(p, "montage", "premiere-led").open;
  }
}

const CTA: Record<PathNode["kind"], string> = {
  cours: "Ouvrir le cours", atelier: "Aller à l'atelier", mission: "Lancer la mission",
  defi: "Lancer le défi", montage: "Ouvrir l'établi", certif: "Voir mon profil",
};

/** Le lien le plus utile pour une étape de cours : la première fiche non lue, sinon le quiz. */
function coursHref(p: Progress, ch: number): string {
  const unread = FICHES.findIndex((f, i) => f.chapitre === ch && !p.read.includes(i));
  return unread >= 0 ? `/niveau/1/cours?f=${unread + 1}` : `/niveau/1/cours?f=quiz-${ch}`;
}

export function stepOf(p: Progress, n: PathNode): Step {
  const i = PARCOURS.indexOf(n);
  const href = n.kind === "cours" ? coursHref(p, +n.ref) : n.href;
  const kind = { cours: "Cours", atelier: "Atelier", mission: "Mission", defi: "Défi", montage: "Établi 3D", certif: "Certification" }[n.kind];
  return { title: `${kind} : ${n.title}`, detail: `Étape ${i + 1} sur ${PARCOURS.length} · ${n.goal}.`, href, cta: CTA[n.kind] };
}

/** La prochaine étape du fil conducteur. */
export function nextStep(p: Progress): Step {
  const i = currentIndex(p);
  if (i >= PARCOURS.length) {
    return { title: "Niveau 1 terminé", detail: "Le niveau 2, Sécurité et matériel, arrive dans une prochaine version.", href: "/niveau/1/defi?d=expert", cta: "Défi Fondamentaux complets" };
  }
  return stepOf(p, PARCOURS[i]);
}
