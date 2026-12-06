/**
 * Profil et progression de l'apprenant. Stockés dans le navigateur pour l'instant ;
 * l'interface ProgressStore permettra de brancher une base de données.
 */
import { CONCEPTIONS } from "@/engine/conceptions";
import { COURS } from "@/content/cours";
import { LEGACY_FICHES } from "@/content/niveau-1/cours";
import { PARCOURS, nodeDone, type NodeKind, type PathNode } from "./parcours";

export type Goal = "decouverte" | "bricolage" | "reconversion" | "pro";

export const GOALS: Record<Goal, string> = {
  decouverte: "Comprendre les bases",
  bricolage: "Bricoler en sécurité chez moi",
  reconversion: "Me reconvertir dans l'électricité",
  pro: "Monter en compétences dans mon métier",
};

export const AVATAR_COLORS = ["#3a3a40", "#5b5b63", "#c0533f", "#b8860b", "#3f8a63", "#5a6ea8"];

export interface Profile {
  name: string;
  color: string;
  goal: Goal;
  /** Date de création, AAAA-MM-JJ en heure locale. */
  createdAt: string;
}

export interface Stats {
  ledsBurnt: number;
  missionAttempts: number;
  defiRuns: number;
  defiCorrect: number;
}

export interface Progress {
  version: 2;
  profile: Profile | null;
  xp: number;
  read: number[];
  quiz: Record<number, number>;
  /** Chapitres du niveau 1 dont un quiz a été réussi sans faute. */
  quizPassed?: number[];
  missions: Record<string, number>;
  tries: Record<string, number>;
  bestDefi: number;
  /** Meilleur score de chaque défi de la liste, par identifiant. */
  defiRecords: Record<string, number>;
  /** Étoiles de chaque montage de l'établi 3D. */
  montages: Record<string, number>;
  /** Fiches lues et réponses aux quiz des niveaux 2 et suivants (le niveau 1 garde read et quiz). */
  courses: Record<string, CourseState>;
  badges: string[];
  /** Date d'obtention de chaque badge, AAAA-MM-JJ. */
  badgeDates: Record<string, string>;
  certificates: Record<string, { date: string; code: string }>;
  /** Jours où l'apprenant s'est entraîné, AAAA-MM-JJ, triés. */
  activeDays: string[];
  stats: Stats;
  /** Dernière modification, en millisecondes depuis 1970 (0 = jamais). */
  updatedAt: number;
  /** Mode test : tout est ouvert et rien n'est enregistré. Jamais sauvegardé. */
  sandbox?: boolean;
  /** Version du cours du niveau 1 que connaît cette progression (2.2 : 15 chapitres). */
  coursV?: number;
  /**
   * Chapitres du niveau 1 lus en entier avant la v2.2 : ils restent validés,
   * les fiches ajoutées depuis sont à lire en plus mais ne bloquent pas le parcours.
   */
  acquis?: number[];
}

export interface CourseState {
  read: number[];
  /** Anciennes réponses question par question (avant la v2.1), gardées pour ne rien perdre. */
  quiz: Record<number, number>;
  /** Chapitres dont un quiz a été réussi sans faute. */
  passed?: number[];
}

/** Nombre de questions de chaque niveau avant la v2.1 : un chapitre sans faute à l'époque reste validé. */
const LEGACY_QUIZ: Record<number, number> = { 1: 20, 2: 18 };

/** Le quiz du chapitre a-t-il été réussi sans faute ? */
export function quizPassed(p: Progress, level: number, ch: number): boolean {
  const c = courseOf(p, level);
  if (c.passed?.includes(ch)) return true;
  const old = COURS[level].quiz.map((q, i) => [q, i] as const).filter(([q, i]) => q.chapitre === ch && i < (LEGACY_QUIZ[level] ?? 0));
  return old.length > 0 && old.every(([q, i]) => c.quiz[i] === q.answer);
}

/** Version actuelle du cours du niveau 1. */
export const COURS_V = 22;

export const EMPTY_STATS: Stats = { ledsBurnt: 0, missionAttempts: 0, defiRuns: 0, defiCorrect: 0 };

export const EMPTY_PROGRESS: Progress = {
  version: 2, profile: null, xp: 0, read: [], quiz: {}, missions: {}, tries: {}, bestDefi: 0, defiRecords: {}, montages: {}, courses: {},
  badges: [], badgeDates: {}, certificates: {}, activeDays: [], stats: EMPTY_STATS, updatedAt: 0, coursV: COURS_V,
};

/** Remet d'aplomb une progression lue (version 1 ou fichier importé) en complétant les champs manquants. */
export function migrate(raw: unknown): Progress {
  if (!raw || typeof raw !== "object") return EMPTY_PROGRESS;
  const r = raw as Partial<Progress>;
  const p: Progress = { ...EMPTY_PROGRESS, ...r, version: 2, stats: { ...EMPTY_STATS, ...(r.stats ?? {}) } };
  delete p.sandbox;
  if (!Array.isArray(p.badges)) p.badges = [];
  if (!Array.isArray(p.read)) p.read = [];
  if (!Array.isArray(p.activeDays)) p.activeDays = [];
  if (typeof p.xp !== "number" || p.xp < 0) p.xp = 0;
  if (typeof p.updatedAt !== "number") p.updatedAt = 0;
  if (!p.defiRecords || typeof p.defiRecords !== "object") p.defiRecords = {};
  if (!p.montages || typeof p.montages !== "object") p.montages = {};
  if (!p.courses || typeof p.courses !== "object") p.courses = {};
  // Le record de « Calcul éclair » est l'ancien record unique du défi.
  if ((p.defiRecords.eclair ?? 0) < p.bestDefi) p.defiRecords = { ...p.defiRecords, eclair: p.bestDefi };
  // v2.2 : le niveau 1 passe de 8 à 15 chapitres. Les anciennes fiches gardent leur position (les 21 premières).
  if (r.coursV === undefined) {
    const { fiches } = COURS[1];
    const legacy = (ch: number) => fiches.map((f, i) => [f, i] as const).filter(([f, i]) => f.chapitre === ch && i < LEGACY_FICHES);
    const acquis = COURS[1].chapitres.map((_, c) => c + 1).filter((ch) => {
      const old = legacy(ch);
      return old.length > 0 && old.every(([, i]) => p.read.includes(i));
    });
    p.acquis = [...new Set([...(Array.isArray(r.acquis) ? r.acquis : []), ...acquis])];
    p.coursV = COURS_V;
  }
  if (p.profile && (typeof p.profile.name !== "string" || !p.profile.name.trim())) p.profile = null;
  return p;
}

/** Fiches lues et réponses aux quiz d'un niveau. */
export function courseOf(p: Progress, level: number): CourseState {
  if (level === 1) return { read: p.read, quiz: p.quiz, passed: p.quizPassed ?? [] };
  return p.courses?.[level] ?? { read: [], quiz: {} };
}

export function withCourse(p: Progress, level: number, fn: (c: CourseState) => CourseState): Progress {
  const c = fn(courseOf(p, level));
  if (level === 1) return { ...p, read: c.read, quiz: c.quiz, quizPassed: c.passed ?? [] };
  return { ...p, courses: { ...p.courses, [level]: c } };
}

export interface ProgressStore {
  load(): Progress;
  save(p: Progress): void;
}

const KEY = "ohmnia-progress-v1";

export const localStore: ProgressStore = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? migrate(JSON.parse(raw)) : EMPTY_PROGRESS;
    } catch {
      return EMPTY_PROGRESS;
    }
  },
  save(p) {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* stockage indisponible : la progression reste en mémoire */
    }
  },
};

/** Date locale au format AAAA-MM-JJ (jamais toISOString, qui passe en UTC). */
export function dayKey(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const j = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${j}`;
}

export function parseDay(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatDay(key: string): string {
  return parseDay(key).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

export function markActive(p: Progress, today = dayKey()): Progress {
  if (p.activeDays.at(-1) === today || p.activeDays.includes(today)) return p;
  return { ...p, activeDays: [...p.activeDays, today].sort() };
}

/** Jours d'entraînement consécutifs jusqu'à aujourd'hui (ou hier, si la série n'est pas encore prolongée aujourd'hui). */
export function streak(activeDays: string[], today = dayKey()): number {
  const set = new Set(activeDays);
  const d = parseDay(today);
  if (!set.has(today)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const XP_PER_LEVEL = 120;
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;

export function rankOf(p: Progress): string {
  const certs = Object.keys(p.certificates).length;
  return ["Apprenti", "Apprenti certifié", "Compagnon", "Compagnon confirmé", "Technicien", "Technicien confirmé", "Expert", "Expert certifié"][
    Math.min(certs, 7)
  ];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
}

export const BADGES: Badge[] = [
  { id: "lumiere", name: "Première lumière", description: "Allumer une LED" },
  { id: "grille", name: "Odeur de brûlé", description: "Griller une LED (ça arrive)" },
  { id: "fiches", name: "Théorie en poche", description: "Lire toutes les fiches du niveau 1" },
  { id: "quiz", name: "Sans faute", description: "Tous les quiz du niveau 1 sans faute" },
  { id: "parfait", name: "Du premier coup", description: "3 étoiles sur une mission" },
  { id: "mainsure", name: "Main sûre", description: "8 missions à 2 étoiles ou plus" },
  { id: "eclair", name: "Calcul éclair", description: "8 bonnes réponses au défi" },
  { id: "etabli", name: "Sur l'établi", description: "Valider un premier montage en 3D" },
  { id: "mesureur", name: "Main de mesureur", description: "Mesurer un courant sans faire fondre le fusible" },
  { id: "assidu", name: "Assidu", description: "S'entraîner 3 jours d'affilée" },
  { id: "certifie", name: "Certifié", description: "Obtenir une première certification" },
  { id: "consigne", name: "Cadenas en poche", description: "Réussir une consignation complète sur l'établi" },
  { id: "vat", name: "Rien ne m'échappe", description: "Détecter une tension après une coupure trompeuse" },
  { id: "dimension", name: "Juste assez", description: "Dimensionner un circuit sans surcoût du premier coup" },
  { id: "depanneur", name: "Dépanneur", description: "Trouver le départ qui fait sauter le différentiel" },
];

export const LEVELS = [
  { name: "Fondamentaux", cert: "Bases de l'électricité" },
  { name: "Sécurité et matériel", cert: "Prévention du risque électrique" },
  { name: "Électricité domestique", cert: "Installateur résidentiel" },
  { name: "Électronique analogique", cert: "Électronique de base" },
  { name: "Électronique numérique", cert: "Électronique embarquée" },
  { name: "Électrotechnique", cert: "Électrotechnicien" },
  { name: "Armoire et automatisme", cert: "Expert câblage industriel" },
];

export interface Criterion {
  label: string;
  ok: boolean;
  detail: string;
  /** Avancement de 0 à 1. */
  ratio: number;
}

/** Critères de la certification d'un niveau : chaque famille d'étapes du fil conducteur, validée en entier. */
export function criteria(p: Progress, level: number): Criterion[] {
  const groups: [NodeKind, string][] = [["cours", "chapitres de cours"], ["mission", "missions à 2 étoiles"], ["montage", "montages de l'établi"], ["defi", "défis réussis"]];
  return groups.flatMap(([kind, label]) => {
    // Les sommets difficiles sont facultatifs : ils ne comptent pas pour la certification.
    const nodes = PARCOURS.filter((n) => n.level === level && n.kind === kind && !n.optional);
    if (!nodes.length) return [];
    const ok = nodes.filter((n) => nodeDone(p, n)).length;
    return [{ label: `${nodes.length} ${label}`, ok: ok === nodes.length, detail: `${ok}/${nodes.length}`, ratio: ok / nodes.length }];
  });
}

export const criteriaLevel1 = (p: Progress) => criteria(p, 1);

/** Avancement de chaque niveau, de 0 à 1. */
export function levelProgress(p: Progress): number[] {
  return LEVELS.map((_, i) => {
    const steps = PARCOURS.filter((n) => n.level === i + 1 && n.kind !== "certif" && !n.optional);
    if (!steps.length) return 0;
    if (p.certificates[`niveau${i + 1}`]) return 1;
    return steps.filter((n) => nodeDone(p, n)).length / steps.length;
  });
}

function nodeShare(p: Progress, keep: (n: PathNode) => boolean): number {
  const nodes = PARCOURS.filter(keep);
  return nodes.length ? nodes.filter((n) => nodeDone(p, n)).length / nodes.length : 0;
}

export interface Skill {
  name: string;
  /** Maîtrise de 0 à 100. */
  value: number;
  detail: string;
  level: number;
}

const pct = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * 100);

/** Maîtrise par compétence, calculée à partir de ce que l'apprenant a réellement fait. */
export function skills(p: Progress): Skill[] {
  const read = (i: number) => (p.read.includes(i) ? 1 : 0);
  const quiz = (ch: number) => (quizPassed(p, 1, ch) ? 1 : 0);
  const stars = (id: string) => (p.missions[id] ?? 0) / 3;
  const allStars = CONCEPTIONS.reduce((s, m) => s + stars(m.id), 0) / CONCEPTIONS.length;
  const defi = Math.min(p.bestDefi / 8, 1);
  return [
    { name: "Loi d'Ohm", level: 1, value: pct(0.2 * read(0) + 0.2 * read(1) + 0.2 * quiz(1) + 0.4 * defi), detail: "Fiches 1 et 2, quiz, défi" },
    { name: "Puissance et échauffement", level: 1, value: pct(0.4 * read(2) + 0.3 * defi + 0.3 * allStars), detail: "Fiche 3, défi, missions" },
    { name: "LED et résistance de limitation", level: 1, value: pct(0.2 * read(3) + 0.3 * quiz(1) + 0.5 * allStars), detail: "Fiche 4, quiz, missions" },
    { name: "Montage en série", level: 1, value: pct((stars("escalier") + stars("sch-deux-mains") + stars("sch-guirlande")) / 3), detail: "Missions escalier, deux mains, guirlande" },
    { name: "Lecture et conception de schémas", level: 1, value: pct(allStars), detail: `${CONCEPTIONS.length} missions de conception` },
    { name: "Prévention du risque électrique", level: 2, value: pct(nodeShare(p, (n) => n.level === 2 && (n.kind === "montage" || ["2.1", "2.2", "2.3"].includes(n.ref)))), detail: "Cours 1 à 3, consignations sur l'établi" },
    { name: "Protections et dimensionnement", level: 2, value: pct(nodeShare(p, (n) => n.level === 2 && (n.kind === "mission" || ["2.4", "2.5", "2.6", "ib", "chute", "terre"].includes(n.ref)))), detail: "Cours 4 à 6, missions, défis" },
    { name: "Lecture de schémas", level: 3, value: 0, detail: "Niveau 3" },
    { name: "Dépannage méthodique", level: 7, value: 0, detail: "Niveau 7" },
  ];
}
