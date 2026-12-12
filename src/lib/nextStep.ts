/**
 * Le fil rouge : la prochaine chose utile à faire, pour qu'un seul clic y mène.
 */
import { CONCEPTIONS, DIFFICULTES } from "@/engine/conceptions";
import { MONTAGES } from "@/content/niveau-1/montages";
import { COURS, parseCoursRef } from "@/content/cours";
import { courseOf, quizPassed, type Progress } from "./progress";
import { access, defiRecord, isBossNode, levelNodes, nextNode, type PathNode } from "./parcours";

export type Section = "cours" | "missions" | "defi" | "etabli";

const SECTION_LABELS: [Section, string][] = [["cours", "Cours"], ["missions", "Missions"], ["defi", "Défi"], ["etabli", "Établi 3D"]];

/** Les sections d'un niveau. */
export function sectionsOf(level: number): { id: Section; label: string; href: string }[] {
  return SECTION_LABELS.map(([id, label]) => ({ id, label, href: `/niveau/${level}/${id}` }));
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
      const { fiches, chapitres } = COURS[level];
      const c = courseOf(p, level);
      const done = c.read.length + chapitres.filter((_, k) => quizPassed(p, level, k + 1)).length;
      const total = fiches.length + chapitres.length;
      return { ratio: done / total, label: `${done}/${total}` };
    }
    case "missions": {
      const ids = CONCEPTIONS.filter((m) => (m.level ?? 1) === level).map((m) => m.id);
      const stars = ids.reduce((n, id) => n + (p.missions[id] ?? 0), 0);
      return { ratio: ids.length ? stars / (ids.length * 3) : 0, label: `${stars}/${ids.length * 3} ★` };
    }
    case "etabli": {
      const ids = MONTAGES.filter((m) => (m.level ?? 1) === level && m.xpPerStar > 0).map((m) => m.id);
      const stars = ids.reduce((n, id) => n + (p.montages[id] ?? 0), 0);
      return { ratio: ids.length ? stars / (ids.length * 3) : 0, label: `${stars}/${ids.length * 3} ★` };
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
  cours: "Ouvrir le cours", mission: "Lancer la mission",
  defi: "Lancer le défi", montage: "Ouvrir l'établi", certif: "Voir mon profil",
};

/** Le lien le plus utile pour une étape de cours : la première fiche non lue, sinon le quiz. */
function coursHref(p: Progress, ref: string): string {
  const [level, ch] = parseCoursRef(ref);
  const read = courseOf(p, level).read;
  const { fiches, order } = COURS[level];
  const unread = order.find((i) => fiches[i].chapitre === ch && !read.includes(i)) ?? -1;
  return unread >= 0 ? `/niveau/${level}/cours?f=${unread + 1}` : `/niveau/${level}/cours?f=quiz-${ch}`;
}

const BRANCH: Record<PathNode["branch"], string> = { cours: "Cours", schemas: "Schémas", etabli: "Établi 3D", defis: "Défis", certif: "Certification" };

export function stepOf(p: Progress, n: PathNode): Step {
  if (isBossNode(n)) return { title: n.title, detail: `Niveau ${n.level} · section ${n.ref} · toutes ses étapes sont faites : ${n.goal.toLowerCase()}.`, href: n.href, cta: "Affronter le boss" };
  const href = n.kind === "cours" ? coursHref(p, n.ref) : n.href;
  const kind = { cours: "Cours", mission: "Mission", defi: "Défi", montage: "Établi 3D", certif: "Certification" }[n.kind];
  const tier = n.difficulty ? ` · ${DIFFICULTES[n.difficulty].label.toLowerCase()}` : "";
  return { title: `${kind} : ${n.title}`, detail: `Niveau ${n.level} · branche ${BRANCH[n.branch]}${tier}${n.optional ? " · sommet facultatif" : ""} · ${n.goal}.`, href, cta: CTA[n.kind] };
}

/** La prochaine étape du fil conducteur. */
export function nextStep(p: Progress): Step {
  const n = nextNode(p);
  if (!n) {
    return { title: "Niveaux 1 à 4 terminés", detail: "Le niveau 5, Circuits de précision, arrive dans une prochaine version. En attendant, vise un record.", href: "/niveau/4/defi?d=o-eclair", cta: "Défi studio éclair" };
  }
  return stepOf(p, n);
}
