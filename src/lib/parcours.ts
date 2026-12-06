/**
 * Le fil conducteur du niveau 1 : une suite d'étapes qui se débloquent l'une après l'autre.
 * Théorie et pratique alternent, pour que chaque notion soit tout de suite mise en œuvre.
 * Tout ce qui n'est pas encore atteint est verrouillé.
 */
import { CHAPITRES, FICHES, MISSIONS, QUIZ } from "@/content/niveau-1";
import { MONTAGES } from "@/content/niveau-1/montages";
import { DEFIS, SERIE_LENGTH } from "@/engine/defi";
import type { Progress } from "./progress";

export type NodeKind = "cours" | "atelier" | "mission" | "defi" | "montage" | "certif";

export interface PathNode {
  id: string;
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
/** Le Calcul éclair est validé à 6 bonnes réponses en 60 s. */
export const ECLAIR_PASS = 6;
/** Bonus d'XP à chaque étape validée. */
export const NODE_XP = 40;

const cours = (ch: number): PathNode => ({
  id: `cours-${ch}`, kind: "cours", ref: String(ch), title: CHAPITRES[ch - 1],
  goal: `Lire les ${FICHES.filter((f) => f.chapitre === ch).length} fiches et réussir le quiz sans faute`,
  href: `/niveau/1/cours?f=${FICHES.findIndex((f) => f.chapitre === ch) + 1}`,
});
const mission = (id: string): PathNode => {
  const m = MISSIONS.find((x) => x.id === id)!;
  return { id: `mission-${id}`, kind: "mission", ref: id, title: m.title, goal: "Obtenir au moins 2 étoiles", href: `/niveau/1/missions?m=${id}` };
};
const defi = (id: string): PathNode => {
  const d = DEFIS.find((x) => x.id === id)!;
  const goal = d.mode === "chrono" ? `${ECLAIR_PASS} bonnes réponses en 60 secondes` : `${DEFI_PASS} bonnes réponses sur ${SERIE_LENGTH}`;
  return { id: `defi-${id}`, kind: "defi", ref: id, title: d.title, goal, href: `/niveau/1/defi?d=${id}` };
};
const montage = (id: string): PathNode => {
  const m = MONTAGES.find((x) => x.id === id)!;
  return { id: `montage-${id}`, kind: "montage", ref: id, title: m.title, goal: "Valider le montage sur l'établi 3D", href: `/niveau/1/etabli?m=${id}` };
};

export const PARCOURS: PathNode[] = [
  cours(1),
  { id: "atelier", kind: "atelier", ref: "atelier", title: "Première lumière", goal: "Allumer une LED sur le banc de l'atelier", href: "/niveau/1/atelier" },
  defi("courant"),
  mission("veilleuse"),
  mission("temoin"),
  cours(2),
  montage("premiere-led"),
  cours(3),
  montage("courant"),
  defi("tension"),
  mission("usb"),
  defi("led"),
  cours(4),
  mission("escalier"),
  defi("assoc"),
  cours(5),
  montage("diviseur"),
  defi("diviseur"),
  cours(6),
  defi("autonomie"),
  defi("puissance"),
  cours(7),
  defi("rc"),
  cours(8),
  montage("panne"),
  defi("eclair"),
  { id: "certif", kind: "certif", ref: "niveau1", title: "Certification · Bases de l'électricité", goal: "Toutes les étapes du niveau validées", href: "/profil" },
];

/** Contenus hors du fil, débloqués en bonus après une étape. */
const BONUS: Record<string, string> = {
  "defi:resistance": "montage-courant",
  "defi:couleurs": "cours-2",
  "defi:expert": "defi-eclair",
  "montage:libre": "montage-premiere-led",
};

export function chapterDone(p: Progress, ch: number): boolean {
  const fiches = FICHES.every((f, i) => f.chapitre !== ch || p.read.includes(i));
  const quiz = QUIZ.every((q, i) => q.chapitre !== ch || p.quiz[i] === q.answer);
  return fiches && quiz;
}

export function defiRecord(p: Progress, id: string): number {
  return id === "eclair" ? Math.max(p.bestDefi, p.defiRecords?.eclair ?? 0) : p.defiRecords?.[id] ?? 0;
}

export function nodeDone(p: Progress, n: PathNode): boolean {
  switch (n.kind) {
    case "cours": return chapterDone(p, +n.ref);
    case "atelier": return p.badges.includes("lumiere");
    case "mission": return (p.missions[n.ref] ?? 0) >= 2;
    case "defi": return defiRecord(p, n.ref) >= (n.ref === "eclair" ? ECLAIR_PASS : DEFI_PASS);
    case "montage": return (p.montages?.[n.ref] ?? 0) >= 1;
    case "certif": return !!p.certificates.niveau1;
  }
}

/** Avancement d'une étape, de 0 à 1, pour les jauges. */
export function nodeRatio(p: Progress, n: PathNode): number {
  if (nodeDone(p, n)) return 1;
  switch (n.kind) {
    case "cours": {
      const ch = +n.ref;
      const items = FICHES.filter((f) => f.chapitre === ch).length + QUIZ.filter((q) => q.chapitre === ch).length;
      const ok = FICHES.filter((f, i) => f.chapitre === ch && p.read.includes(i)).length + QUIZ.filter((q, i) => q.chapitre === ch && p.quiz[i] === q.answer).length;
      return ok / items;
    }
    case "mission": return (p.missions[n.ref] ?? 0) / 2;
    case "defi": return Math.min(defiRecord(p, n.ref) / (n.ref === "eclair" ? ECLAIR_PASS : DEFI_PASS), 1);
    default: return 0;
  }
}

export type NodeStatus = "done" | "current" | "locked";

/** L'étape courante est la première non validée ; tout ce qui suit est verrouillé. */
export function currentIndex(p: Progress): number {
  const i = PARCOURS.findIndex((n) => !nodeDone(p, n));
  return i < 0 ? PARCOURS.length : i;
}

export function pathState(p: Progress): { node: PathNode; status: NodeStatus; ratio: number }[] {
  const cur = currentIndex(p);
  return PARCOURS.map((node, i) => {
    const done = i < cur || nodeDone(p, node);
    return { node, status: done ? "done" : i === cur ? "current" : "locked", ratio: nodeRatio(p, node) };
  });
}

export const doneCount = (p: Progress) => currentIndex(p);

/** Pour un contenu donné : est-il accessible, et sinon, quelle étape le débloque ? */
export function access(p: Progress, kind: Exclude<NodeKind, "certif">, ref: string): { open: true } | { open: false; after: PathNode } {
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
export const chapterOpen = (p: Progress, ch: number) => access(p, "cours", String(ch)).open;
