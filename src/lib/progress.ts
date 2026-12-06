/**
 * Profil et progression de l'apprenant. Stockés dans le navigateur pour l'instant ;
 * l'interface ProgressStore permettra de brancher une base de données.
 */
import { FICHES, MISSIONS, QUIZ } from "@/content/niveau-1";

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
  missions: Record<string, number>;
  tries: Record<string, number>;
  bestDefi: number;
  /** Meilleur score de chaque défi de la liste, par identifiant. */
  defiRecords: Record<string, number>;
  /** Étoiles de chaque montage de l'établi 3D. */
  montages: Record<string, number>;
  badges: string[];
  /** Date d'obtention de chaque badge, AAAA-MM-JJ. */
  badgeDates: Record<string, string>;
  certificates: Record<string, { date: string; code: string }>;
  /** Jours où l'apprenant s'est entraîné, AAAA-MM-JJ, triés. */
  activeDays: string[];
  stats: Stats;
  /** Dernière modification, en millisecondes depuis 1970 (0 = jamais). */
  updatedAt: number;
}

export const EMPTY_STATS: Stats = { ledsBurnt: 0, missionAttempts: 0, defiRuns: 0, defiCorrect: 0 };

export const EMPTY_PROGRESS: Progress = {
  version: 2, profile: null, xp: 0, read: [], quiz: {}, missions: {}, tries: {}, bestDefi: 0, defiRecords: {}, montages: {},
  badges: [], badgeDates: {}, certificates: {}, activeDays: [], stats: EMPTY_STATS, updatedAt: 0,
};

/** Remet d'aplomb une progression lue (version 1 ou fichier importé) en complétant les champs manquants. */
export function migrate(raw: unknown): Progress {
  if (!raw || typeof raw !== "object") return EMPTY_PROGRESS;
  const r = raw as Partial<Progress>;
  const p: Progress = { ...EMPTY_PROGRESS, ...r, version: 2, stats: { ...EMPTY_STATS, ...(r.stats ?? {}) } };
  if (!Array.isArray(p.badges)) p.badges = [];
  if (!Array.isArray(p.read)) p.read = [];
  if (!Array.isArray(p.activeDays)) p.activeDays = [];
  if (typeof p.xp !== "number" || p.xp < 0) p.xp = 0;
  if (typeof p.updatedAt !== "number") p.updatedAt = 0;
  if (!p.defiRecords || typeof p.defiRecords !== "object") p.defiRecords = {};
  if (!p.montages || typeof p.montages !== "object") p.montages = {};
  // Le record de « Calcul éclair » est l'ancien record unique du défi.
  if ((p.defiRecords.eclair ?? 0) < p.bestDefi) p.defiRecords = { ...p.defiRecords, eclair: p.bestDefi };
  if (p.profile && (typeof p.profile.name !== "string" || !p.profile.name.trim())) p.profile = null;
  return p;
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
  { id: "serie", name: "Guirlande", description: "Allumer 3 LED en série" },
  { id: "fiches", name: "Théorie en poche", description: "Lire toutes les fiches du niveau 1" },
  { id: "quiz", name: "Sans faute", description: "Tous les quiz du niveau 1 sans faute" },
  { id: "parfait", name: "Du premier coup", description: "3 étoiles sur une mission" },
  { id: "mainsure", name: "Main sûre", description: "4 missions à 2 étoiles ou plus" },
  { id: "eclair", name: "Calcul éclair", description: "8 bonnes réponses au défi" },
  { id: "etabli", name: "Sur l'établi", description: "Valider un premier montage en 3D" },
  { id: "sertisseur", name: "Sertisseur", description: "Sertir et contrôler les fils de la pile" },
  { id: "assidu", name: "Assidu", description: "S'entraîner 3 jours d'affilée" },
  { id: "certifie", name: "Certifié", description: "Obtenir une première certification" },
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

export function criteriaLevel1(p: Progress): Criterion[] {
  const quizOk = QUIZ.filter((q, i) => p.quiz[i] === q.answer).length;
  const missionsOk = MISSIONS.filter((m) => (p.missions[m.id] ?? 0) >= 2).length;
  return [
    { label: `Lire les ${FICHES.length} fiches de cours`, ok: p.read.length >= FICHES.length, detail: `${p.read.length}/${FICHES.length}`, ratio: p.read.length / FICHES.length },
    { label: "Réussir tous les quiz sans faute", ok: quizOk === QUIZ.length, detail: `${quizOk}/${QUIZ.length}`, ratio: quizOk / QUIZ.length },
    { label: "4 missions à 2 étoiles ou plus", ok: missionsOk >= MISSIONS.length, detail: `${missionsOk}/${MISSIONS.length}`, ratio: missionsOk / MISSIONS.length },
    { label: "6 bonnes réponses au défi", ok: p.bestDefi >= 6, detail: `record ${p.bestDefi}`, ratio: Math.min(p.bestDefi / 6, 1) },
  ];
}

/** Avancement de chaque niveau du parcours, de 0 à 1. Seul le niveau 1 existe pour l'instant. */
export function levelProgress(p: Progress): number[] {
  const c = criteriaLevel1(p);
  const l1 = p.certificates.niveau1 ? 1 : c.reduce((s, x) => s + x.ratio, 0) / c.length;
  return LEVELS.map((_, i) => (i === 0 ? l1 : 0));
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
  const quiz = (i: number) => (p.quiz[i] === QUIZ[i]?.answer ? 1 : 0);
  const stars = (id: string) => (p.missions[id] ?? 0) / 3;
  const allStars = MISSIONS.reduce((s, m) => s + stars(m.id), 0) / MISSIONS.length;
  const defi = Math.min(p.bestDefi / 8, 1);
  return [
    { name: "Loi d'Ohm", level: 1, value: pct(0.2 * read(0) + 0.2 * read(1) + 0.2 * quiz(0) + 0.4 * defi), detail: "Fiches 1 et 2, quiz, défi" },
    { name: "Puissance et échauffement", level: 1, value: pct(0.4 * read(2) + 0.3 * defi + 0.3 * allStars), detail: "Fiche 3, défi, missions" },
    { name: "LED et résistance de limitation", level: 1, value: pct(0.2 * read(3) + 0.15 * quiz(1) + 0.15 * quiz(2) + 0.5 * allStars), detail: "Fiche 4, quiz, missions" },
    { name: "Montage en série", level: 1, value: pct(0.5 * (p.badges.includes("serie") ? 1 : 0) + 0.5 * stars("escalier")), detail: "Atelier à 3 LED, mission escalier" },
    { name: "Consignation et protections", level: 2, value: 0, detail: "Niveau 2" },
    { name: "Lecture de schémas", level: 3, value: 0, detail: "Niveau 3" },
    { name: "Dépannage méthodique", level: 7, value: 0, detail: "Niveau 7" },
  ];
}
