/**
 * Le fil conducteur du parcours : une suite d'étapes qui se débloquent l'une après l'autre.
 * Théorie et pratique alternent, pour que chaque notion soit tout de suite mise en œuvre.
 * Tout ce qui n'est pas encore atteint est verrouillé.
 */
import { MISSIONS } from "@/content/niveau-1";
import { MONTAGES } from "@/content/niveau-1/montages";
import { COURS, coursRef, parseCoursRef } from "@/content/cours";
import { MISSIONS_2 } from "@/content/niveau-2/missions";
import { SCENARIOS } from "@/content/niveau-2/tableau";
import { DEFIS, SERIE_LENGTH } from "@/engine/defi";
import { CONCEPTIONS } from "@/engine/schema";
import { courseOf, quizPassed, type Progress } from "./progress";

export type NodeKind = "cours" | "mission" | "defi" | "montage" | "certif";

export interface PathNode {
  id: string;
  /** Niveau du parcours, à partir de 1. */
  level: number;
  kind: NodeKind;
  /** Chapitre, mission, défi ou montage visé. */
  ref: string;
  title: string;
  /** Ce qu'il faut faire pour valider l'étape. */
  goal: string;
  href: string;
}

/** Un défi d'entraînement est validé à 7 bonnes réponses sur 10. */
export const DEFI_PASS = 7;
/** Un défi chronométré est validé à 6 bonnes réponses en 60 s. */
export const ECLAIR_PASS = 6;
/** Bonus d'XP à chaque étape validée. */
export const NODE_XP = 40;

export const defiPass = (id: string) => (DEFIS.find((d) => d.id === id)?.mode === "chrono" ? ECLAIR_PASS : DEFI_PASS);

const cours = (level: number, ch: number): PathNode => {
  const c = COURS[level];
  return {
    id: level === 1 ? `cours-${ch}` : `n${level}-cours-${ch}`, level, kind: "cours", ref: coursRef(level, ch), title: c.chapitres[ch - 1],
    goal: `Lire les ${c.fiches.filter((f) => f.chapitre === ch).length} fiches et réussir le quiz sans faute`,
    href: `/niveau/${level}/cours?f=${(c.order.find((i) => c.fiches[i].chapitre === ch) ?? 0) + 1}`,
  };
};
const mission = (id: string): PathNode => {
  const m = MISSIONS.find((x) => x.id === id)!;
  return { id: `mission-${id}`, level: 1, kind: "mission", ref: id, title: m.title, goal: "Obtenir au moins 2 étoiles", href: `/niveau/1/missions?m=${id}` };
};
const mission2 = (id: string): PathNode => {
  const m = MISSIONS_2.find((x) => x.id === id)!;
  return { id: `mission-${id}`, level: 2, kind: "mission", ref: id, title: m.title, goal: "Dimensionner le circuit, au moins 2 étoiles", href: `/niveau/2/missions?m=${id}` };
};
const conception = (id: string): PathNode => {
  const m = CONCEPTIONS.find((x) => x.id === id)!;
  return { id: `mission-${id}`, level: 1, kind: "mission", ref: id, title: `Schéma : ${m.title}`, goal: "Dessiner le schéma et obtenir au moins 2 étoiles", href: `/niveau/1/missions?m=${id}` };
};
const defi = (id: string): PathNode => {
  const d = DEFIS.find((x) => x.id === id)!;
  const level = d.level ?? 1;
  const goal = d.mode === "chrono" ? `${ECLAIR_PASS} bonnes réponses en 60 secondes` : `${DEFI_PASS} bonnes réponses sur ${SERIE_LENGTH}`;
  return { id: `defi-${id}`, level, kind: "defi", ref: id, title: d.title, goal, href: `/niveau/${level}/defi?d=${id}` };
};
const montage = (id: string): PathNode => {
  const m = MONTAGES.find((x) => x.id === id)!;
  return { id: `montage-${id}`, level: 1, kind: "montage", ref: id, title: m.title, goal: "Valider le montage sur l'établi 3D", href: `/niveau/1/etabli?m=${id}` };
};
const tableau = (id: string): PathNode => {
  const m = SCENARIOS.find((x) => x.id === id)!;
  return { id: `montage-${id}`, level: 2, kind: "montage", ref: id, title: m.title, goal: "Réussir l'intervention sur le tableau 3D", href: `/niveau/2/etabli?m=${id}` };
};

const NIVEAU_1: PathNode[] = [
  cours(1, 1),
  defi("courant"),
  mission("veilleuse"),
  mission("temoin"),
  cours(1, 2),
  conception("sch-torche"),
  montage("premiere-led"),
  cours(1, 3),
  montage("courant"),
  defi("tension"),
  mission("usb"),
  defi("led"),
  cours(1, 4),
  mission("escalier"),
  conception("sch-deux-mains"),
  conception("sch-sonnette"),
  defi("assoc"),
  conception("sch-deux-voyants"),
  cours(1, 5),
  montage("diviseur"),
  defi("diviseur"),
  conception("sch-reference"),
  cours(1, 6),
  defi("autonomie"),
  defi("puissance"),
  conception("sch-guirlande"),
  cours(1, 7),
  cours(1, 8),
  cours(1, 9),
  defi("signaux"),
  cours(1, 10),
  defi("rc"),
  cours(1, 11),
  cours(1, 12),
  defi("alim"),
  cours(1, 13),
  defi("filtres"),
  cours(1, 14),
  cours(1, 15),
  defi("depannage"),
  montage("panne"),
  defi("eclair"),
  { id: "certif", level: 1, kind: "certif", ref: "niveau1", title: "Certification · Bases de l'électricité", goal: "Toutes les étapes du niveau validées", href: "/profil" },
];

/** Niveau 2 : on comprend le danger, on apprend à s'en protéger, puis on dimensionne. */
const NIVEAU_2: PathNode[] = [
  cours(2, 1),
  defi("corps"),
  cours(2, 2),
  defi("regles"),
  cours(2, 3),
  tableau("consigner"),
  tableau("etiquette"),
  cours(2, 4),
  defi("ib"),
  mission2("garage"),
  tableau("differentiel"),
  cours(2, 5),
  defi("chute"),
  mission2("prises-atelier"),
  mission2("plaque"),
  mission2("chauffe-eau"),
  cours(2, 6),
  defi("terre"),
  mission2("abri"),
  defi("securite"),
  { id: "n2-certif", level: 2, kind: "certif", ref: "niveau2", title: "Certification · Prévention du risque électrique", goal: "Toutes les étapes du niveau validées", href: "/profil" },
];

/** Le fil complet, tous niveaux à la suite : un niveau s'ouvre quand le précédent est certifié. */
export const PARCOURS: PathNode[] = [...NIVEAU_1, ...NIVEAU_2];
export const levelNodes = (level: number) => PARCOURS.filter((n) => n.level === level);
export const LAST_LEVEL = 2;

/** Contenus hors du fil, débloqués en bonus après une étape. */
const BONUS: Record<string, string> = {
  "defi:resistance": "montage-courant",
  "defi:couleurs": "cours-2",
  "defi:expert": "defi-eclair",
};

export function chapterDone(p: Progress, level: number, ch: number): boolean {
  const { fiches, quiz } = COURS[level];
  const c = courseOf(p, level);
  const lu = (level === 1 && p.acquis?.includes(ch)) || fiches.every((f, i) => f.chapitre !== ch || c.read.includes(i));
  return lu && quizPassed(p, level, ch);
}

export function defiRecord(p: Progress, id: string): number {
  return id === "eclair" ? Math.max(p.bestDefi, p.defiRecords?.eclair ?? 0) : p.defiRecords?.[id] ?? 0;
}

export function nodeDone(p: Progress, n: PathNode): boolean {
  switch (n.kind) {
    case "cours": return chapterDone(p, ...parseCoursRef(n.ref));
    case "mission": return (p.missions[n.ref] ?? 0) >= 2;
    case "defi": return defiRecord(p, n.ref) >= defiPass(n.ref);
    case "montage": return (p.montages?.[n.ref] ?? 0) >= 1;
    case "certif": return !!p.certificates[n.ref];
  }
}

/** Avancement d'une étape, de 0 à 1, pour les jauges. */
export function nodeRatio(p: Progress, n: PathNode): number {
  if (nodeDone(p, n)) return 1;
  switch (n.kind) {
    case "cours": {
      const [level, ch] = parseCoursRef(n.ref);
      const { fiches } = COURS[level];
      const c = courseOf(p, level);
      const items = fiches.filter((f) => f.chapitre === ch).length + 1;
      const ok = fiches.filter((f, i) => f.chapitre === ch && c.read.includes(i)).length + (quizPassed(p, level, ch) ? 1 : 0);
      return ok / items;
    }
    case "mission": return (p.missions[n.ref] ?? 0) / 2;
    case "defi": return Math.min(defiRecord(p, n.ref) / defiPass(n.ref), 1);
    default: return 0;
  }
}

export type NodeStatus = "done" | "current" | "locked";

/** L'étape courante est la première non validée ; tout ce qui suit est verrouillé. */
/** Une étape compte comme franchie si elle est validée, ou si son niveau est déjà certifié (contenu ajouté depuis). */
const passed = (p: Progress, n: PathNode) => nodeDone(p, n) || !!p.certificates[`niveau${n.level}`];

export function currentIndex(p: Progress): number {
  const i = PARCOURS.findIndex((n) => !passed(p, n));
  return i < 0 ? PARCOURS.length : i;
}

export function pathState(p: Progress): { node: PathNode; status: NodeStatus; ratio: number }[] {
  const cur = currentIndex(p);
  return PARCOURS.map((node, i) => {
    const done = i < cur || passed(p, node);
    return { node, status: done ? "done" : i === cur ? "current" : "locked", ratio: nodeRatio(p, node) };
  });
}

export const doneCount = (p: Progress) => currentIndex(p);

/** Pour un contenu donné : est-il accessible, et sinon, quelle étape le débloque ? */
export function access(p: Progress, kind: Exclude<NodeKind, "certif">, ref: string): { open: true } | { open: false; after: PathNode } {
  if (p.sandbox) return { open: true };
  const cur = currentIndex(p);
  const bonus = BONUS[`${kind}:${ref}`];
  if (bonus) {
    const i = PARCOURS.findIndex((n) => n.id === bonus);
    return i < cur ? { open: true } : { open: false, after: PARCOURS[i] };
  }
  const i = PARCOURS.findIndex((n) => n.kind === kind && n.ref === ref);
  if (i < 0 || i <= cur || nodeDone(p, PARCOURS[i])) return { open: true };
  return { open: false, after: PARCOURS[i - 1] };
}

/** Le chapitre d'une fiche ou d'un quiz est ouvert si son étape est atteinte. */
export const chapterOpen = (p: Progress, level: number, ch: number) => access(p, "cours", coursRef(level, ch)).open;

/** Le niveau de l'étape en cours (le dernier niveau quand tout est fait). */
export function currentLevel(p: Progress): number {
  return PARCOURS[currentIndex(p)]?.level ?? LAST_LEVEL;
}
