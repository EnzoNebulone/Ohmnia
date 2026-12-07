/**
 * Le parcours en arbre : quatre branches qui montent en parallèle (cours, schémas, établi 3D, défis).
 * Chaque étape s'ouvre quand ses prérequis sont validés ; plusieurs défis sont donc ouverts à la fois.
 * Les étapes difficiles sont des sommets facultatifs : la certification ne les exige pas.
 */
import { MONTAGES } from "@/content/niveau-1/montages";
import { COURS, coursRef, parseCoursRef } from "@/content/cours";
import { DEFIS, SERIE_LENGTH } from "@/engine/defi";
import { CONCEPTIONS, DIFFICULTES, type Difficulte } from "@/engine/conceptions";
import { courseOf, quizPassed, type Progress } from "./progress";

export type NodeKind = "cours" | "mission" | "defi" | "montage" | "certif";
export type Branch = "cours" | "schemas" | "etabli" | "defis" | "certif";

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
  /** Étapes à valider avant d'ouvrir celle-ci, toutes. */
  after: string[];
  /** En plus : au moins `count` étapes validées parmi `of`. */
  need?: { count: number; of: string[] };
  branch: Branch;
  difficulty?: Difficulte;
  /** Sommet facultatif : rapporte de l'XP, n'est pas exigé pour la certification. */
  optional?: boolean;
}

/** Un défi d'entraînement est validé à 7 bonnes réponses sur 10. */
export const DEFI_PASS = 7;
/** Un défi chronométré est validé à 6 bonnes réponses en 60 s. */
export const ECLAIR_PASS = 6;
/** Bonus d'XP à chaque étape validée. */
export const NODE_XP = 40;

export const defiPass = (id: string) => (DEFIS.find((d) => d.id === id)?.mode === "chrono" ? ECLAIR_PASS : DEFI_PASS);

type Opts = Partial<Pick<PathNode, "need" | "optional">>;

const cours = (level: number, ch: number, after: string[]): PathNode => {
  const c = COURS[level];
  return {
    id: level === 1 ? `cours-${ch}` : `n${level}-cours-${ch}`, level, kind: "cours", ref: coursRef(level, ch), title: c.chapitres[ch - 1],
    goal: `Lire les ${c.fiches.filter((f) => f.chapitre === ch).length} fiches et réussir le quiz sans faute`,
    href: `/niveau/${level}/cours?f=${(c.order.find((i) => c.fiches[i].chapitre === ch) ?? 0) + 1}`, after, branch: "cours",
  };
};
const schema = (id: string, after: string[], o: Opts = {}): PathNode => {
  const m = CONCEPTIONS.find((x) => x.id === id)!;
  const level = m.level ?? 1;
  return {
    id: `mission-${id}`, level, kind: "mission", ref: id, title: m.title, goal: "Concevoir le schéma, au moins 2 étoiles",
    href: `/niveau/${level}/missions?m=${id}`, after, branch: "schemas", difficulty: m.difficulty, optional: m.difficulty === "difficile", ...o,
  };
};
const defi = (id: string, after: string[], o: Opts = {}): PathNode => {
  const d = DEFIS.find((x) => x.id === id)!;
  const level = d.level ?? 1;
  const goal = d.mode === "chrono" ? `${ECLAIR_PASS} bonnes réponses en 60 secondes` : `${DEFI_PASS} bonnes réponses sur ${SERIE_LENGTH}`;
  return { id: `defi-${id}`, level, kind: "defi", ref: id, title: d.title, goal, href: `/niveau/${level}/defi?d=${id}`, after, branch: "defis", ...o };
};
const montage = (id: string, after: string[], o: Opts = {}): PathNode => {
  const m = MONTAGES.find((x) => x.id === id)!;
  const level = m.level ?? 1;
  return {
    id: `montage-${id}`, level, kind: "montage", ref: id, title: m.title, goal: "Valider le montage sur l'établi 3D",
    href: `/niveau/${level}/etabli?m=${id}`, after, branch: "etabli", difficulty: m.difficulty, optional: m.difficulty === "difficile", ...o,
  };
};

/** Identifiant de l'étape de cours d'une section. */
const CL = (level: number, k: number) => (level === 1 ? `cours-${k}` : `n${level}-cours-${k}`);
const C = (k: number) => CL(1, k);
const S = (...ids: string[]) => ids.map((i) => `mission-${i}`);
const MT = (...ids: string[]) => ids.map((i) => `montage-${i}`);

const SCH_FACILES = S("sch-torche", "cabane", "ventilo", "veilleuse", "temoin", "usb", "mesure-courant", "deux-lampes");
const SCH_MOYENS = S("escalier", "sch-deux-mains", "sch-sonnette", "sch-deux-voyants", "deux-commandes", "moteur-temoin", "marche-arret", "sch-reference");
const MT_FACILES = MT("mesure-pile", "ohmmetre", "premiere-led", "led-verte", "led-bleue");
const MT_MOYENS = MT("courant", "rails-bas", "mailles", "deux-serie", "parallele", "diviseur");
const moyenS = { need: { count: 3, of: SCH_FACILES } };
const sommetS = { need: { count: 3, of: SCH_MOYENS } };
const moyenM = { need: { count: 2, of: MT_FACILES } };
const sommetM = { need: { count: 2, of: MT_MOYENS } };

/**
 * Niveau 1 · Fondements (chapitre 1 du livre, sections 1.1 à 1.10).
 * L'ordre de la liste est l'ordre conseillé (théorie, puis pratique tout de suite) ; les prérequis dessinent l'arbre.
 */
const NIVEAU_1_NODES: PathNode[] = [
  cours(1, 1, []),
  schema("sch-torche", [C(1)]),
  schema("cabane", [C(1)]),
  schema("ventilo", [C(1)]),
  montage("mesure-pile", [C(1)]),
  montage("ohmmetre", [C(1)]),
  cours(1, 2, [C(1)]),
  defi("courant", [C(2)]),
  defi("led", [C(2)]),
  schema("veilleuse", ["defi-led"]),
  schema("temoin", ["defi-led"]),
  schema("usb", ["defi-led"]),
  montage("premiere-led", [C(2)]),
  defi("tension", [C(2)]),
  schema("mesure-courant", [C(2)]),
  montage("led-verte", MT("premiere-led")),
  montage("led-bleue", MT("premiere-led")),
  montage("courant", [C(2)], moyenM),
  montage("rails-bas", MT("premiere-led"), moyenM),
  defi("assoc", [C(2)]),
  schema("deux-lampes", [C(2)]),
  schema("escalier", [C(2)], moyenS),
  schema("sch-deux-mains", [C(2)], moyenS),
  schema("sch-sonnette", [C(2)], moyenS),
  schema("sch-deux-voyants", [C(2)], moyenS),
  schema("deux-commandes", [C(2)], moyenS),
  schema("moteur-temoin", [C(2)], moyenS),
  schema("marche-arret", [C(2)], moyenS),
  montage("mailles", [C(2)], moyenM),
  montage("deux-serie", [C(2)], moyenM),
  montage("parallele", [C(2)], moyenM),
  defi("diviseur", [C(2)]),
  schema("sch-reference", [C(2)], moyenS),
  montage("diviseur", [C(2)], moyenM),
  defi("autonomie", [C(2)]),
  defi("puissance", [C(2)]),
  defi("depannage", [C(2)]),
  cours(1, 3, [C(2)]),
  defi("signaux", [C(3)]),
  cours(1, 4, [C(3)]),
  defi("rc", [C(4)]),
  cours(1, 5, [C(4)]),
  cours(1, 6, [C(5)]),
  defi("alim", [C(6)]),
  cours(1, 7, [C(6)]),
  defi("filtres", [C(7)]),
  cours(1, 8, [C(7)]),
  defi("radio", [C(8)]),
  cours(1, 9, [C(8)]),
  cours(1, 10, [C(9)]),
  defi("eclair", ["defi-tension", "defi-assoc", "defi-puissance"]),
  // Les sommets : facultatifs, pour aller plus loin.
  schema("va-et-vient", [C(2)], sommetS),
  schema("feu-bicolore", [C(2)], sommetS),
  schema("presse-pret", [C(2)], sommetS),
  schema("trois-postes", [C(2)], sommetS),
  schema("couloir-temoin", S("va-et-vient"), sommetS),
  schema("pont-mesure", [C(2)], sommetS),
  schema("sch-guirlande", [C(2)], sommetS),
  schema("led-24v", [C(2)], sommetS),
  montage("panne", [C(2)], sommetM),
  montage("noeuds", [C(2)], sommetM),
  montage("trois-led", [C(2)], sommetM),
  montage("blanches-serie", [C(2)], sommetM),
  montage("led-inversee", [C(2)], sommetM),
  montage("resistance-court", [C(2)], sommetM),
];

/**
 * Les missions et montages rattachés à une section (champ `chapitre`) s'insèrent d'eux-mêmes
 * juste après les étapes de cette section.
 */
function withChapters(level: number, nodes: PathNode[], extra: { node: PathNode; ch: number }[]): PathNode[] {
  const out = [...nodes];
  for (const { node, ch } of extra) {
    if (out.some((n) => n.id === node.id)) continue;
    let at = out.findIndex((n) => n.id === CL(level, ch));
    while (at + 1 < out.length && out[at + 1].kind !== "cours" && !out[at + 1].optional) at++;
    out.splice(at + 1, 0, node);
  }
  return out;
}
const tierOpts = (d: Difficulte, s: Opts, m: Opts): Opts => (d === "moyen" ? s : d === "difficile" ? m : {});

/** Les missions et montages d'un niveau, placés après leur section, avec les paliers qui s'ouvrent peu à peu. */
function practice(level: number, tiers?: { moyenS: Opts; sommetS: Opts; moyenM: Opts; sommetM: Opts }) {
  const ms = CONCEPTIONS.filter((m) => (m.level ?? 1) === level && m.chapitre);
  const mo = MONTAGES.filter((m) => (m.level ?? 1) === level && m.chapitre);
  const need = (ids: string[], k: number): Opts => (ids.length ? { need: { count: Math.min(k, ids.length), of: ids } } : {});
  const t = tiers ?? {
    moyenS: need(S(...ms.filter((m) => m.difficulty === "facile").map((m) => m.id)), 2),
    sommetS: need(S(...ms.filter((m) => m.difficulty === "moyen").map((m) => m.id)), 2),
    moyenM: need(MT(...mo.filter((m) => m.difficulty === "facile").map((m) => m.id)), 1),
    sommetM: need(MT(...mo.filter((m) => m.difficulty === "moyen").map((m) => m.id)), 2),
  };
  return [
    ...ms.map((m) => ({ ch: m.chapitre!, node: schema(m.id, [CL(level, m.chapitre!)], tierOpts(m.difficulty, t.moyenS, t.sommetS)) })),
    ...mo.map((m) => ({ ch: m.chapitre!, node: montage(m.id, [CL(level, m.chapitre!)], tierOpts(m.difficulty, t.moyenM, t.sommetM)) })),
  ];
}

const NIVEAU_1_ALL = withChapters(1, NIVEAU_1_NODES, practice(1, { moyenS, sommetS, moyenM, sommetM }));

const certif = (level: number, title: string, nodes: PathNode[]): PathNode => ({
  id: level === 1 ? "certif" : `n${level}-certif`, level, kind: "certif", ref: `niveau${level}`, title, goal: "Toutes les étapes du niveau validées, sommets facultatifs",
  href: "/profil", after: nodes.filter((n) => !n.optional).map((n) => n.id), branch: "certif",
});

const NIVEAU_1: PathNode[] = [...NIVEAU_1_ALL, certif(1, "Certification · Fondements", NIVEAU_1_ALL)];

/** Niveau 2 · Transistors bipolaires (chapitre 2 du livre, sections 2.1 à 2.6). */
const C2 = (k: number) => CL(2, k);
const NIVEAU_2_NODES: PathNode[] = [
  cours(2, 1, ["certif"]),
  defi("b-inter", [C2(1)]),
  cours(2, 2, [C2(1)]),
  defi("b-suiveur", [C2(2)]),
  defi("b-source", [C2(2)]),
  cours(2, 3, [C2(2)]),
  defi("b-em", [C2(3)]),
  defi("b-ec", [C2(3)]),
  cours(2, 4, [C2(3)]),
  cours(2, 5, [C2(4)]),
  defi("b-cr", [C2(5)]),
  cours(2, 6, [C2(5)]),
  defi("b-eclair", ["defi-b-inter", "defi-b-suiveur", "defi-b-ec", "defi-b-cr"]),
];
const NIVEAU_2_ALL = withChapters(2, NIVEAU_2_NODES, practice(2));
const NIVEAU_2: PathNode[] = [...NIVEAU_2_ALL, certif(2, "Certification · Transistors bipolaires", NIVEAU_2_ALL)];

/** Niveau 3 · Transistors à effet de champ (chapitre 3 du livre, sections 3.1 à 3.6). */
const C3 = (k: number) => CL(3, k);
const NIVEAU_3_NODES: PathNode[] = [
  cours(3, 1, ["n2-certif"]),
  defi("f-mos", [C3(1)]),
  cours(3, 2, [C3(1)]),
  defi("f-jfet", [C3(2)]),
  defi("f-lin", [C3(2)]),
  cours(3, 3, [C3(2)]),
  cours(3, 4, [C3(3)]),
  defi("f-com", [C3(4)]),
  cours(3, 5, [C3(4)]),
  defi("f-puiss", [C3(5)]),
  cours(3, 6, [C3(5)]),
  defi("f-soa", [C3(6)]),
  defi("f-eclair", ["defi-f-mos", "defi-f-jfet", "defi-f-com", "defi-f-puiss"]),
];
const NIVEAU_3_ALL = withChapters(3, NIVEAU_3_NODES, practice(3));
const NIVEAU_3: PathNode[] = [...NIVEAU_3_ALL, certif(3, "Certification · Transistors à effet de champ", NIVEAU_3_ALL)];

/** Niveau 4 · Amplificateurs opérationnels (chapitre 4 du livre, sections 4.1 à 4.9). */
const C4 = (k: number) => CL(4, k);
const NIVEAU_4_NODES: PathNode[] = [
  cours(4, 1, ["n3-certif"]),
  cours(4, 2, [C4(1)]),
  defi("o-gain", [C4(2)]),
  cours(4, 3, [C4(2)]),
  defi("o-montage", [C4(3)]),
  cours(4, 4, [C4(3)]),
  defi("o-reel", [C4(4)]),
  cours(4, 5, [C4(4)]),
  defi("o-precis", [C4(5)]),
  cours(4, 6, [C4(5)]),
  defi("o-unique", [C4(6)]),
  cours(4, 7, [C4(6)]),
  cours(4, 8, [C4(7)]),
  defi("o-typique", [C4(8)]),
  cours(4, 9, [C4(8)]),
  defi("o-stab", [C4(9)]),
  defi("o-eclair", ["defi-o-gain", "defi-o-montage", "defi-o-reel", "defi-o-unique", "defi-o-typique"]),
];
const NIVEAU_4_ALL = withChapters(4, NIVEAU_4_NODES, practice(4));
const NIVEAU_4: PathNode[] = [...NIVEAU_4_ALL, certif(4, "Certification · Amplificateurs opérationnels", NIVEAU_4_ALL)];

/** Le fil complet, tous niveaux à la suite : un niveau s'ouvre quand le précédent est certifié. */
export const PARCOURS: PathNode[] = [...NIVEAU_1, ...NIVEAU_2, ...NIVEAU_3, ...NIVEAU_4];
export const levelNodes = (level: number) => PARCOURS.filter((n) => n.level === level);
export const LAST_LEVEL = 4;

/** Contenus hors du fil, débloqués en bonus après une étape. */
const BONUS: Record<string, string> = {
  "defi:resistance": "montage-courant",
  "defi:couleurs": "cours-10",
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

const BY_ID = new Map(PARCOURS.map((n) => [n.id, n]));
export const nodeById = (id: string) => BY_ID.get(id);

/** Une étape compte comme franchie si elle est validée, ou si son niveau est déjà certifié (contenu ajouté depuis). */
const passed = (p: Progress, n: PathNode) => nodeDone(p, n) || !!p.certificates[`niveau${n.level}`];

/** Le premier prérequis qui manque, ou null si l'étape est ouverte. */
export function blocker(p: Progress, n: PathNode): PathNode | null {
  if (p.sandbox || passed(p, n)) return null;
  for (const id of n.after) {
    const m = BY_ID.get(id)!;
    if (!passed(p, m)) return m;
  }
  if (n.need && n.need.of.filter((id) => passed(p, BY_ID.get(id)!)).length < n.need.count) {
    return BY_ID.get(n.need.of.find((id) => !passed(p, BY_ID.get(id)!))!)!;
  }
  return null;
}

export const isOpen = (p: Progress, n: PathNode) => blocker(p, n) === null;

/** Ce qui manque pour ouvrir une étape, en clair. */
export function lockReason(p: Progress, n: PathNode): string {
  const b = blocker(p, n);
  if (!b) return "";
  const after = n.after.map((id) => BY_ID.get(id)!).filter((m) => !passed(p, m));
  if (after.length) return `Après « ${after[0].title} »${after.length > 1 ? ` et ${after.length - 1} autre${after.length > 2 ? "s" : ""}` : ""}`;
  const need = n.need!;
  const left = need.count - need.of.filter((id) => passed(p, BY_ID.get(id)!)).length;
  const d = BY_ID.get(need.of[0])!;
  return `Encore ${left} étape${left > 1 ? "s" : ""} ${d.difficulty ? DIFFICULTES[d.difficulty].label.toLowerCase() + (left > 1 ? "s" : "") : ""} de la branche`;
}

/**
 * L'étape conseillée : la première ouverte et non validée dans l'ordre du parcours,
 * les sommets facultatifs en dernier.
 */
export function currentIndex(p: Progress): number {
  const open = (n: PathNode) => !passed(p, n) && isOpen(p, n);
  let i = PARCOURS.findIndex((n) => !n.optional && open(n));
  if (i < 0) i = PARCOURS.findIndex(open);
  return i < 0 ? PARCOURS.length : i;
}

export function pathState(p: Progress): { node: PathNode; status: NodeStatus; ratio: number }[] {
  return PARCOURS.map((node) => {
    const status: NodeStatus = passed(p, node) ? "done" : isOpen(p, node) ? "current" : "locked";
    return { node, status, ratio: nodeRatio(p, node) };
  });
}

/** Les étapes ouvertes et pas encore validées : les défis disponibles maintenant. */
export const openNodes = (p: Progress) => PARCOURS.filter((n) => !passed(p, n) && isOpen(p, n));

/** Les étapes qu'une étape validée vient d'ouvrir. */
export const unlockedBy = (p: Progress, id: string) =>
  PARCOURS.filter((n) => (n.after.includes(id) || n.need?.of.includes(id)) && !passed(p, n) && isOpen(p, n));

export const doneCount = (p: Progress) => PARCOURS.filter((n) => passed(p, n)).length;

/** Pour un contenu donné : est-il accessible, et sinon, quelle étape le débloque ? */
export function access(p: Progress, kind: Exclude<NodeKind, "certif">, ref: string): { open: true } | { open: false; after: PathNode; reason: string } {
  if (p.sandbox) return { open: true };
  const bonus = BONUS[`${kind}:${ref}`];
  if (bonus) {
    const b = BY_ID.get(bonus)!;
    return passed(p, b) ? { open: true } : { open: false, after: b, reason: `Après « ${b.title} »` };
  }
  const n = PARCOURS.find((x) => x.kind === kind && x.ref === ref);
  const b = n && blocker(p, n);
  if (!n || !b) return { open: true };
  return { open: false, after: b, reason: lockReason(p, n) };
}

/** Le chapitre d'une fiche ou d'un quiz est ouvert si son étape est atteinte. */
export const chapterOpen = (p: Progress, level: number, ch: number) => access(p, "cours", coursRef(level, ch)).open;

/** Le niveau de l'étape en cours (le dernier niveau quand tout est fait). */
export function currentLevel(p: Progress): number {
  return PARCOURS[currentIndex(p)]?.level ?? LAST_LEVEL;
}

/** Un chapitre du chemin : ses étapes, rangées en lignes (une ligne = des étapes ouvertes ensemble). */
export interface PathSection { level: number; chapter: number; title: string; rows: PathNode[][] }

const TIER: Record<Difficulte, number> = { facile: 1, moyen: 2, difficile: 3 };

/** Le chapitre d'une étape : le plus avancé des chapitres dont elle dépend. */
function chapterOf(n: PathNode, memo = new Map<string, number>()): number {
  if (memo.has(n.id)) return memo.get(n.id)!;
  let ch = 0;
  if (n.kind === "cours") ch = parseCoursRef(n.ref)[1];
  else for (const id of n.after) { const m = BY_ID.get(id)!; if (m.level === n.level) ch = Math.max(ch, chapterOf(m, memo)); }
  memo.set(n.id, ch || 1);
  return ch || 1;
}

/** Le chemin d'un niveau, chapitre par chapitre, comme une route qui serpente. */
export function pathSections(level: number): PathSection[] {
  const memo = new Map<string, number>();
  const nodes = levelNodes(level).filter((n) => n.kind !== "certif");
  const byCh = new Map<number, PathNode[]>();
  for (const n of nodes) {
    const ch = chapterOf(n, memo);
    byCh.set(ch, [...(byCh.get(ch) ?? []), n]);
  }
  const titles = COURS[level].chapitres;
  return [...byCh.entries()].sort(([a], [b]) => a - b).map(([chapter, list]) => {
    const depth = new Map<string, number>();
    const d = (n: PathNode): number => {
      if (depth.has(n.id)) return depth.get(n.id)!;
      let x = n.kind === "cours" ? 0 : n.difficulty ? TIER[n.difficulty] : n.kind === "defi" && n.after.some((id) => !id.startsWith("cours") && !id.startsWith("n2-cours")) ? 2 : 1;
      for (const id of n.after) { const m = list.find((y) => y.id === id); if (m) x = Math.max(x, d(m) + 1); }
      depth.set(n.id, x);
      return x;
    };
    const rows: PathNode[][] = [];
    for (const n of list) (rows[d(n)] ??= []).push(n);
    // Pas plus de trois hexagones côte à côte : les lignes trop longues se replient.
    const folded = rows.filter(Boolean).flatMap((r) => Array.from({ length: Math.ceil(r.length / 3) }, (_, i) => r.slice(i * 3, i * 3 + 3)));
    return { level, chapter, title: titles[chapter - 1] ?? `Chapitre ${chapter}`, rows: folded };
  });
}
