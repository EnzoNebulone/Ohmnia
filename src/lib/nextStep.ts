/**
 * Le fil rouge : la prochaine chose utile à faire, pour qu'un seul clic y mène.
 */
import { MISSIONS } from "@/content/niveau-1";
import { MONTAGES } from "@/content/niveau-1/montages";
import { COURS, parseCoursRef } from "@/content/cours";
import { MISSIONS_2 } from "@/content/niveau-2/missions";
import { SCENARIOS } from "@/content/niveau-2/tableau";
import { courseOf, type Progress } from "./progress";
import { PARCOURS, access, currentIndex, defiRecord, levelNodes, type PathNode } from "./parcours";

export type Section = "cours" | "atelier" | "missions" | "defi" | "etabli";

const SECTION_LABELS: [Section, string][] = [["cours", "Cours"], ["atelier", "Atelier"], ["missions", "Missions"], ["defi", "Défi"], ["etabli", "Établi 3D"]];

/** Les sections d'un niveau : le niveau 2 n'a pas d'atelier. */
export function sectionsOf(level: number): { id: Section; label: string; href: string }[] {
  return SECTION_LABELS.filter(([id]) => level === 1 || id !== "atelier").map(([id, label]) => ({ id, label, href: `/niveau/${level}/${id}` }));
}

export const SECTIONS = sectionsOf(1);

export interface Step {
  title: string;
  detail: string;
  href: string;
  cta: string;
}

/** Avancement d'une section d'un niveau, de 0 à 1, et un court résumé. */
export function sectionStatus(p: Progress, s: Section, level = 1): { ratio: number; label: string } {
  switch (s) {
    case "cours": {
      const { fiches, quiz } = COURS[level];
      const c = courseOf(p, level);
      const done = c.read.length + quiz.filter((q, i) => c.quiz[i] === q.answer).length;
      const total = fiches.length + quiz.length;
      return { ratio: done / total, label: `${done}/${total}` };
    }
    case "atelier":
      return { ratio: p.badges.includes("lumiere") ? 1 : 0, label: p.badges.includes("lumiere") ? "fait" : "libre" };
    case "missions": {
      const ids = level === 1 ? MISSIONS.map((m) => m.id) : MISSIONS_2.map((m) => m.id);
      const stars = ids.reduce((n, id) => n + (p.missions[id] ?? 0), 0);
      return { ratio: stars / (ids.length * 3), label: `${stars}/${ids.length * 3} ★` };
    }
    case "etabli": {
      const ids = level === 1 ? MONTAGES.filter((m) => m.xpPerStar > 0).map((m) => m.id) : SCENARIOS.map((m) => m.id);
      const stars = ids.reduce((n, id) => n + (p.montages[id] ?? 0), 0);
      return { ratio: stars / (ids.length * 3), label: `${stars}/${ids.length * 3} ★` };
    }
    case "defi": {
      const nodes = levelNodes(level).filter((n) => n.kind === "defi");
      const ok = nodes.filter((n) => defiRecord(p, n.ref) > 0).length;
      return level === 1 ? { ratio: Math.min(p.bestDefi / 6, 1), label: `record ${p.bestDefi}` } : { ratio: ok / nodes.length, label: `${ok}/${nodes.length}` };
    }
  }
}

/** Une section est ouverte dès que son premier contenu du fil est atteint. */
export function sectionOpen(p: Progress, s: Section, level = 1): boolean {
  const first = levelNodes(level).find((n) => n.kind === (s === "missions" ? "mission" : s === "etabli" ? "montage" : s));
  if (s === "defi" && level === 1) return access(p, "defi", "courant").open;
  if (!first) return false;
  return access(p, first.kind as Exclude<PathNode["kind"], "certif">, first.ref).open;
}

/** Un niveau est ouvert quand son premier cours l'est. */
export const levelOpen = (p: Progress, level: number) => level === 1 || sectionOpen(p, "cours", level);

const CTA: Record<PathNode["kind"], string> = {
  cours: "Ouvrir le cours", atelier: "Aller à l'atelier", mission: "Lancer la mission",
  defi: "Lancer le défi", montage: "Ouvrir l'établi", certif: "Voir mon profil",
};

/** Le lien le plus utile pour une étape de cours : la première fiche non lue, sinon le quiz. */
function coursHref(p: Progress, ref: string): string {
  const [level, ch] = parseCoursRef(ref);
  const read = courseOf(p, level).read;
  const unread = COURS[level].fiches.findIndex((f, i) => f.chapitre === ch && !read.includes(i));
  return unread >= 0 ? `/niveau/${level}/cours?f=${unread + 1}` : `/niveau/${level}/cours?f=quiz-${ch}`;
}

export function stepOf(p: Progress, n: PathNode): Step {
  const nodes = levelNodes(n.level);
  const i = nodes.indexOf(n);
  const href = n.kind === "cours" ? coursHref(p, n.ref) : n.href;
  const kind = { cours: "Cours", atelier: "Atelier", mission: "Mission", defi: "Défi", montage: "Établi 3D", certif: "Certification" }[n.kind];
  return { title: `${kind} : ${n.title}`, detail: `Niveau ${n.level} · étape ${i + 1} sur ${nodes.length} · ${n.goal}.`, href, cta: CTA[n.kind] };
}

/** La prochaine étape du fil conducteur. */
export function nextStep(p: Progress): Step {
  const i = currentIndex(p);
  if (i >= PARCOURS.length) {
    return { title: "Niveaux 1 et 2 terminés", detail: "Le niveau 3, Électricité domestique, arrive dans une prochaine version. En attendant, vise un record.", href: "/niveau/2/defi?d=securite", cta: "Défi Prévention éclair" };
  }
  return stepOf(p, PARCOURS[i]);
}
