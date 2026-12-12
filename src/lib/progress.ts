/**
 * Profil et progression de l'apprenant. Stockés dans le navigateur pour l'instant ;
 * l'interface ProgressStore permettra de brancher une base de données.
 */
import type { RangState } from "./rang";
import { CONCEPTIONS } from "@/engine/conceptions";
import { COURS } from "@/content/cours";
import { LEGACY_FICHES, OLD_FICHE_SECTION, OLD_TO_SECTION, SECTION_V44 } from "@/content/niveau-1/cours";
import { LECONS_1_V42, LECONS_1_V43, LECONS_1_V52, REPRISES_1 } from "@/content/lecons/niveau-1";
import { REPRISES_2 } from "@/content/lecons/niveau-2";
import { REPRISES_3 } from "@/content/lecons/niveau-3";
import { REPRISES_4 } from "@/content/lecons/niveau-4";
import { PARCOURS, nodeDone, type NodeKind, type PathNode } from "./parcours";

export type Goal = "decouverte" | "bricolage" | "reconversion" | "pro";

export const GOALS: Record<Goal, string> = {
  decouverte: "Comprendre les bases",
  bricolage: "Bricoler en sécurité chez moi",
  reconversion: "Me reconvertir dans l'électricité",
  pro: "Monter en compétences dans mon métier",
};

export const AVATAR_COLORS = ["#3a3a40", "#5b5b63", "#c0533f", "#b8860b", "#3f8a63", "#8a4ec0"];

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
  /** Boss de fin de chapitre battus (clé « niveau.chapitre ») : première victoire, meilleur temps, vies gardées. */
  bosses?: Record<string, { date: string; best: number; lives: number; wins: number }>;
  /** Mode test : tout est ouvert et rien n'est enregistré. Jamais sauvegardé. */
  sandbox?: boolean;
  /** Version du cours du niveau 1 que connaît cette progression (2.2 : 15 chapitres). */
  coursV?: number;
  /**
   * Chapitres du niveau 1 lus en entier avant la v2.2 : ils restent validés,
   * les fiches ajoutées depuis sont à lire en plus mais ne bloquent pas le parcours.
   */
  acquis?: number[];
  /** v4.2 : meilleures étoiles de chaque leçon interactive, par sous-section (« 1.2.3 »). */
  lecons?: Record<string, number>;
  /** v4.11 : XP gagnée par catégorie d'épreuve (depuis la v4.11 seulement). */
  xpBy?: Partial<Record<XpSource, number>>;
  /** v4.12 : le carnet d'erreurs, par clé (« defi:tpl », « lecon:2F#4 », « mission:id »…). */
  erreurs?: Record<string, Erreur>;
  /** v4.12 : composants de la collection débloqués, avec leur date (AAAA-MM-JJ). */
  composants?: Record<string, string>;
  /** v4.13 : révision du jour. Boîtes de répétition espacée par question, et score de chaque jour de révision. */
  /** v4.14 : la monnaie (crédits) : solde et dernières opérations. */
  credits?: { solde: number; journal: { date: string; n: number; raison: string }[] };
  /** v4.14 : mode versus. Matchs joués et gagnés par adversaire, meilleur temps de victoire (s). */
  versus?: {
    joues: number; gagnes: number;
    /** Avant v4.40 (trois bots fixes) ; gardé pour les badges déjà gagnés. */
    parBot: Record<string, { joues: number; gagnes: number; best?: number }>;
    /** v4.40 : le rang classé (points, série, sujets déjà vus, match en cours). */
    rang?: RangState;
    /** Meilleur temps de victoire, en secondes. */
    best?: number;
  };
  /** Personnalisation : articles achetés, apparence du personnage et du poste dans la simu 3D. */
  avatar?: { owned: string[]; look: Partial<import("@/content/boutique").Look>; setup: Partial<import("@/content/boutique").Setup> };
  revision?: { boxes: Record<string, { b: number; due: string }>; jours: Record<string, { ok: number; n: number }> };
}

export type ErreurKind = "defi" | "lecon" | "mission" | "etabli" | "boss";

/** Une erreur notée au carnet : ce qui s'est passé, la correction, et de quoi la rejouer. */
export interface Erreur {
  kind: ErreurKind;
  /** L'épreuve : titre du défi, de la leçon, de la mission… */
  titre: string;
  /** Ce qui s'est passé (la question posée, la panne). */
  detail: string;
  /** La bonne réponse ou la correction. */
  fix?: string;
  /** Lien pour rejouer l'épreuve. */
  href?: string;
  /** Défi : modèle de question, pour en tirer une variante. */
  tpl?: string;
  /** Leçon : l'écran de question ou de calcul, rejouable tel quel. */
  ecran?: unknown;
  first: string;
  last: string;
  /** Nombre de fois où l'erreur a été faite. */
  n: number;
  /** Date où elle a été corrigée (rejouée avec succès). */
  ok?: string;
}

export interface CourseState {
  read: number[];
  /** Anciennes réponses question par question (avant la v2.1), gardées pour ne rien perdre. */
  quiz: Record<number, number>;
  /** Chapitres dont un quiz a été réussi sans faute. */
  passed?: number[];
  /** Sections dont toutes les leçons étaient lues avant une réécriture : elles restent acquises (niveaux 2 et suivants). */
  acquis?: number[];
}

/** Nombre de questions de chaque niveau avant la v2.1 : un chapitre sans faute à l'époque reste validé. */
const LEGACY_QUIZ: Record<number, number> = { 1: 20 };

/** Le quiz du chapitre a-t-il été réussi sans faute ? */
export function quizPassed(p: Progress, level: number, ch: number): boolean {
  const c = courseOf(p, level);
  if (c.passed?.includes(ch)) return true;
  const old = COURS[level].quiz.map((q, i) => [q, i] as const).filter(([q, i]) => q.chapitre === ch && i < (LEGACY_QUIZ[level] ?? 0));
  return old.length > 0 && old.every(([q, i]) => c.quiz[i] === q.answer);
}

/** v4.45, niveau 2 : ancien chapitre → nouvelle section, pour les quiz réussis et pour les boss battus. */
const QUIZ_V45: Record<number, number> = { 1: 1, 2: 2, 3: 5, 4: 7, 5: 8, 6: 9 };
const BOSS_V45: Record<number, number> = { 1: 2, 2: 4, 3: 5, 4: 7, 5: 8, 6: 9 };

/** v4.47, niveau 3 : ancien chapitre → nouvelle section de la radio nomade (quiz réussis et boss battus). */
const SECTION_V47: Record<number, number> = { 1: 1, 2: 5, 3: 3, 4: 8, 5: 7, 6: 10 };

/** v4.50, niveau 4 : ancien chapitre → nouvelle section du studio de la radio (quiz réussis et boss battus). */
const SECTION_V50: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 6, 5: 8, 6: 5, 7: 4, 8: 7, 9: 10 };

/** Version actuelle du cours du niveau 1. */
export const COURS_V = 86;

export const EMPTY_STATS: Stats = { ledsBurnt: 0, missionAttempts: 0, defiRuns: 0, defiCorrect: 0 };

export const EMPTY_PROGRESS: Progress = {
  version: 2, profile: null, xp: 0, read: [], quiz: {}, missions: {}, tries: {}, bestDefi: 0, defiRecords: {}, montages: {}, courses: {},
  badges: [], badgeDates: {}, certificates: {}, activeDays: [], stats: EMPTY_STATS, updatedAt: 0, coursV: COURS_V,
};

/** v3.0 : une section est acquise si tous les anciens chapitres qui la composent l'étaient. */
function remapSections(old: number[] | undefined): number[] {
  const set = new Set(Array.isArray(old) ? old : []);
  return COURS[1].chapitres.map((_, k) => k + 1).filter((sec) => {
    const from = OLD_TO_SECTION.map((s, c) => [s, c] as const).filter(([s, c]) => c > 0 && s === sec).map(([, c]) => c);
    return from.length > 0 && from.every((c) => set.has(c));
  });
}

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
    const legacy = (ch: number) => OLD_FICHE_SECTION.map((s, i) => [s, i] as const).filter(([s, i]) => s === ch && i < LEGACY_FICHES);
    const acquis = COURS[1].chapitres.map((_, c) => c + 1).filter((ch) => {
      const old = legacy(ch);
      return old.length > 0 && old.every(([, i]) => p.read.includes(i));
    });
    p.acquis = [...new Set([...(Array.isArray(r.acquis) ? r.acquis : []), ...acquis])];
    p.quizPassed = remapSections(r.quizPassed);
    p.coursV = COURS_V;
  } else if (r.coursV < 30) {
    // v3.0 : le niveau 1 passe à 10 sections. Une section est acquise
    // si tous les anciens chapitres qui la composent l'étaient.
    const remap = remapSections;
    const oldDone = new Set([...(r.acquis ?? []), ...(r.quizPassed ?? [])]);
    const allOld = OLD_TO_SECTION.every((_, c) => c === 0 || oldDone.has(c));
    p.acquis = [...remap(r.acquis), ...(allOld ? [9] : [])];
    p.quizPassed = remap(r.quizPassed);
    // L'ancien niveau 2 « Sécurité et matériel » n'existe plus.
    const { 2: _old, ...courses } = p.courses;
    p.courses = courses;
    const { niveau2: _cert, ...certificates } = p.certificates ?? {};
    p.certificates = certificates;
    p.coursV = COURS_V;
  }
  // v4.2 : les fiches du niveau 1 deviennent des leçons interactives.
  // Une section dont toutes les anciennes fiches étaient lues reste acquise ; les positions lues repartent de zéro.
  if ((r.coursV ?? 0) < 42) {
    const read = new Set(p.read);
    const done = COURS[1].chapitres.map((_, k) => k + 1).filter((sec) => {
      const old = OLD_FICHE_SECTION.map((s, i) => [s, i] as const).filter(([s]) => s === sec);
      return old.length > 0 && old.every(([, i]) => read.has(i));
    });
    p.acquis = [...new Set([...(p.acquis ?? []), ...done])].sort((a, b) => a - b);
    p.read = [];
    p.coursV = COURS_V;
  }
  // v4.42 : les leçons du niveau 1 sont réécrites et réordonnées. Une section dont toutes les anciennes
  // leçons étaient lues reste acquise ; chaque nouvelle leçon hérite des étoiles des anciennes qu'elle remplace.
  if (r.coursV === 42) {
    const read = new Set(p.read);
    const sections = [...new Set(LECONS_1_V42.map((o) => o.section))];
    const done = sections.filter((sec) => LECONS_1_V42.every((o, i) => o.section !== sec || read.has(i)));
    p.acquis = [...new Set([...(p.acquis ?? []), ...done])].sort((a, b) => a - b);
    const stars: Record<string, number> = {};
    const lues = new Set<string>();
    LECONS_1_V42.forEach((o, i) => {
      const s = r.lecons?.[o.ref] ?? 0;
      for (const v of o.vers) {
        if (s > 0) stars[v] = Math.max(stars[v] ?? 0, s);
        if (read.has(i)) lues.add(v);
      }
    });
    // Repères v4.43 : on les passe aussitôt dans le rangement v4.44.
    const v44 = new Map(LECONS_1_V43);
    // Positions dans l'ordre de lecture de la v4.52 : la reprise v4.53, plus bas, les fait suivre.
    p.read = LECONS_1_V52.map(([ref], j) => ([...lues].some((o) => v44.get(o) === ref) ? j : -1)).filter((j) => j >= 0);
    p.lecons = Object.fromEntries(Object.entries(stars).map(([k, v]) => [v44.get(k) ?? k, v]));
    // Les erreurs et rappels des anciennes leçons ne correspondent plus à rien.
    const vieux = (k: string) => /^lecon:1\./.test(k);
    if (p.erreurs) p.erreurs = Object.fromEntries(Object.entries(p.erreurs).filter(([k]) => !vieux(k)));
    if (p.revision?.boxes) p.revision = { ...p.revision, boxes: Object.fromEntries(Object.entries(p.revision.boxes).filter(([k]) => !vieux(k))) };
    p.coursV = COURS_V;
  }
  // v4.44 : le niveau 1 est rangé par module de la radio. Les leçons changent de repère
  // (« 9A » devient « 3A »…) : fiches lues, étoiles, erreurs et rappels suivent leur leçon.
  if (r.coursV === 43) {
    const v44 = new Map(LECONS_1_V43);
    const lues = new Set(p.read.map((i) => LECONS_1_V43[i]?.[1]).filter(Boolean));
    p.read = LECONS_1_V52.map(([ref], j) => (lues.has(ref) ? j : -1)).filter((j) => j >= 0);
    p.lecons = Object.fromEntries(Object.entries(r.lecons ?? {}).map(([k, v]) => [v44.get(k) ?? k, v]));
    const cle = (k: string) => k.replace(/^lecon:([^#]+)/, (m, ref: string) => `lecon:${v44.get(ref) ?? ref}`);
    if (p.erreurs) p.erreurs = Object.fromEntries(Object.entries(p.erreurs).map(([k, v]) => [cle(k), v]));
    if (p.revision?.boxes) p.revision = { ...p.revision, boxes: Object.fromEntries(Object.entries(p.revision.boxes).map(([k, v]) => [cle(k), v])) };
    p.coursV = COURS_V;
  }
  // v4.44 : tout ce qui est rangé par section du niveau 1 (sections acquises, quiz réussis, boss battus)
  // passe dans le nouvel ordre. Avant la v4.44, toutes les migrations ci-dessus parlent l'ancien ordre.
  if ((r.coursV ?? 0) < 44) {
    const sec = (k: number) => SECTION_V44[k] ?? k;
    if (p.acquis) p.acquis = [...new Set(p.acquis.map(sec))].sort((a, b) => a - b);
    if (p.quizPassed) p.quizPassed = [...new Set(p.quizPassed.map(sec))].sort((a, b) => a - b);
    if (p.bosses) p.bosses = Object.fromEntries(Object.entries(p.bosses).map(([k, v]) => [/^1\.\d+$/.test(k) ? `1.${sec(Number(k.slice(2)))}` : k, v]));
  }
  // v4.45 : le niveau 2 passe de 6 chapitres à 10 sections (une par module de l'ampli), avec des leçons nouvelles.
  // Les quiz réussis et les boss battus suivent leur nouvelle section ; les anciennes fiches lues ne comptent plus.
  if ((r.coursV ?? 0) < 45) {
    const c2 = p.courses?.[2];
    if (c2) p.courses = { ...p.courses, 2: { read: [], quiz: {}, passed: [...new Set((c2.passed ?? []).map((k) => QUIZ_V45[k] ?? k))].sort((a, b) => a - b) } };
    if (p.bosses) p.bosses = Object.fromEntries(Object.entries(p.bosses).map(([k, v]) => [/^2\.\d+$/.test(k) ? `2.${BOSS_V45[Number(k.slice(2))] ?? k.slice(2)}` : k, v]));
    p.coursV = COURS_V;
  }
  // v4.47 : le niveau 3 passe de 6 chapitres à 10 sections (une par module de la radio nomade).
  // Les quiz réussis et les boss battus suivent leur nouvelle section ; les anciennes fiches lues ne comptent plus.
  if ((r.coursV ?? 0) < 46) {
    const c3 = p.courses?.[3];
    if (c3) p.courses = { ...p.courses, 3: { read: [], quiz: {}, passed: [...new Set((c3.passed ?? []).map((k) => SECTION_V47[k] ?? k))].sort((a, b) => a - b) } };
    if (p.bosses) p.bosses = Object.fromEntries(Object.entries(p.bosses).map(([k, v]) => [/^3\.\d+$/.test(k) ? `3.${SECTION_V47[Number(k.slice(2))] ?? k.slice(2)}` : k, v]));
    p.coursV = COURS_V;
  }
  // v4.50 : le niveau 4 passe de 9 chapitres à 10 sections (une par module du studio de la radio).
  // Les quiz réussis et les boss battus suivent leur nouvelle section ; les anciennes fiches lues ne comptent plus.
  if ((r.coursV ?? 0) < 47) {
    const c4 = p.courses?.[4];
    if (c4) p.courses = { ...p.courses, 4: { read: [], quiz: {}, passed: [...new Set((c4.passed ?? []).map((k) => SECTION_V50[k] ?? k))].sort((a, b) => a - b) } };
    if (p.bosses) p.bosses = Object.fromEntries(Object.entries(p.bosses).map(([k, v]) => [/^4\.\d+$/.test(k) ? `4.${SECTION_V50[Number(k.slice(2))] ?? k.slice(2)}` : k, v]));
    p.coursV = COURS_V;
  }
  // v4.53 et suivantes : les niveaux sont réécrits section par section pour un débutant complet (le niveau 1, puis le 2, le 3 et le 4).
  // À chaque réécriture, une nouvelle leçon hérite de la lecture et des étoiles de l'ancienne dont elle reprend le sujet,
  // et une section entièrement lue reste acquise. Les erreurs et rappels des leçons réécrites ne correspondent plus à rien.
  const reprises = [...REPRISES_1.map((x) => ({ ...x, niveau: 1 })), ...REPRISES_2.map((x) => ({ ...x, niveau: 2 })), ...REPRISES_3.map((x) => ({ ...x, niveau: 3 })), ...REPRISES_4.map((x) => ({ ...x, niveau: 4 }))].sort((a, b) => a.v - b.v);
  reprises.forEach((rep) => {
    if ((r.coursV ?? 0) >= rep.v) return;
    const n = rep.niveau;
    const c = n === 1 ? { read: p.read, quiz: p.quiz } : p.courses?.[n] ?? { read: [], quiz: {} };
    const old = new Set(c.read);
    const lues = new Set<string>();
    rep.ordre.forEach(([, vers], i) => { if (old.has(i)) for (const v of vers) lues.add(v); });
    const sec = (ref: string) => Number(ref.replace(/^\d+\./, "").slice(0, -1));
    const done = rep.sections.filter((x) => rep.ordre.every(([ref], i) => sec(ref) !== x || old.has(i)));
    const acquis = (avant?: number[]) => (done.length ? [...new Set([...(avant ?? []), ...done])].sort((a, b) => a - b) : avant);
    // Les positions lues se comptent dans l'ordre que connaît la reprise suivante du même niveau, ou dans celui d'aujourd'hui.
    const suite = reprises.find((x) => x.niveau === n && x.v > rep.v)?.ordre.map(([ref]) => ref) ?? COURS[n].fiches.map((f) => f.ref);
    const read = suite.map((ref, j) => (ref && lues.has(ref) ? j : -1)).filter((j) => j >= 0);
    if (n === 1) { p.read = read; p.acquis = acquis(p.acquis); }
    else if (p.courses?.[n] || read.length) {
      const a = acquis(p.courses?.[n]?.acquis);
      p.courses = { ...p.courses, [n]: { ...c, read, ...(a ? { acquis: a } : {}) } };
    }
    const vers = new Map(rep.ordre);
    const stars: Record<string, number> = {};
    for (const [key, v] of Object.entries(p.lecons ?? {})) for (const x of vers.get(key) ?? [key]) stars[x] = Math.max(stars[x] ?? 0, v);
    p.lecons = stars;
    const vieux = (key: string) => { const m = /^lecon:(?:(\d+)\.)?(\d+)[A-Z]#/.exec(key); return !!m && Number(m[1] ?? 1) === n && rep.sections.includes(Number(m[2])); };
    if (p.erreurs) p.erreurs = Object.fromEntries(Object.entries(p.erreurs).filter(([key]) => !vieux(key)));
    if (p.revision?.boxes) p.revision = { ...p.revision, boxes: Object.fromEntries(Object.entries(p.revision.boxes).filter(([key]) => !vieux(key))) };
    p.coursV = COURS_V;
  });
  if (!p.lecons || typeof p.lecons !== "object") p.lecons = {};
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

/**
 * Les titres, gagnés avec l'XP. Repères : le niveau 1 fini avec ses épreuves exigées mène vers « Dépanneur »
 * ou « Technicien » ; le niveau 1 fini à fond (sommets, boss sans faute), vers « Électronicien ».
 */
export const TITLES: { xp: number; name: string; motto: string }[] = [
  { xp: 0, name: "Curieux", motto: "Tu ouvres la boîte à outils." },
  { xp: 300, name: "Apprenti", motto: "Les premières LED s'allument." },
  { xp: 1000, name: "Apprenti confirmé", motto: "Tension, courant, résistance : ça rentre." },
  { xp: 2500, name: "Bricoleur averti", motto: "Tu sais pourquoi la LED grille." },
  { xp: 5000, name: "Câbleur", motto: "La plaque d'essai n'a plus de secret." },
  { xp: 8000, name: "Monteur", motto: "Tu montes un circuit sans regarder le plan." },
  { xp: 12000, name: "Dépanneur", motto: "Une panne ? Tu sors le multimètre." },
  { xp: 17000, name: "Technicien", motto: "Filtres, bobines, diodes : tout se tient." },
  { xp: 23000, name: "Technicien confirmé", motto: "Ta radio capte la bonne station." },
  { xp: 30000, name: "Électronicien", motto: "Tu lis un schéma comme un livre." },
  { xp: 38000, name: "Électronicien confirmé", motto: "Les transistors t'obéissent." },
  { xp: 47000, name: "Concepteur", motto: "Tu dessines tes propres circuits." },
  { xp: 57000, name: "Ingénieur de banc", motto: "Les AOP n'ont plus de secret." },
  { xp: 70000, name: "Expert", motto: "On vient te demander conseil." },
  { xp: 85000, name: "Maître de l'électronique", motto: "Tout le parcours, à la force du fer à souder." },
];

/** Le titre gagné avec l'XP, et le suivant. */
export function titleOf(xp: number): { name: string; motto: string; index: number; next: { xp: number; name: string } | null; ratio: number } {
  let i = 0;
  while (i + 1 < TITLES.length && xp >= TITLES[i + 1].xp) i++;
  const t = TITLES[i], n = TITLES[i + 1] ?? null;
  return { name: t.name, motto: t.motto, index: i, next: n && { xp: n.xp, name: n.name }, ratio: n ? (xp - t.xp) / (n.xp - t.xp) : 1 };
}

/** Le titre affiché sous le nom. */
export const rankOf = (p: Progress): string => titleOf(p.xp).name;

/** Ajoute de l'XP en la rangeant dans sa catégorie. */
export function addXpTo(p: Progress, xp: number, src: XpSource): Progress {
  return { ...p, xp: p.xp + xp, xpBy: { ...(p.xpBy ?? {}), [src]: (p.xpBy?.[src] ?? 0) + xp } };
}

/** D'où vient l'XP : chaque épreuve compte dans sa catégorie. « challenge » ne sert plus (page retirée en v4.119) : gardé pour l'XP déjà gagnée. */
export type XpSource = "cours" | "mission" | "defi" | "etabli" | "boss" | "challenge" | "certif" | "etape" | "carnet" | "collection" | "revision" | "versus";
export const XP_SOURCES: Record<XpSource, string> = {
  cours: "Cours", mission: "Missions de schéma", defi: "Défis", etabli: "Établi 3D", boss: "Boss", challenge: "Anciens challenges", certif: "Certifications", etape: "Étapes du fil rouge",
  carnet: "Erreurs corrigées", collection: "Collection de composants", revision: "Révision du jour", versus: "Versus",
};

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
  { id: "boss", name: "Tombeur de boss", description: "Battre un premier boss de fin de chapitre" },
  { id: "intouchable", name: "Intouchable", description: "Battre un boss sans perdre une seule vie" },
  { id: "boss-niveau", name: "Maître du niveau", description: "Battre tous les boss d'un niveau" },
];

/** Les niveaux du parcours, chacun avec son certificat. */
export const LEVELS = [
  { name: "Fondements", cert: "Fondements de l'électronique" },
  { name: "L'ampli de la radio", cert: "Transistors bipolaires · l'ampli de la radio" },
  { name: "La radio nomade", cert: "Transistors à effet de champ · la radio nomade" },
  { name: "Le studio de la radio", cert: "Amplificateurs opérationnels · le studio de la radio" },
  { name: "Circuits de précision", cert: "Circuits de précision" },
  { name: "Filtres", cert: "Filtres" },
  { name: "Oscillateurs et temporisateurs", cert: "Oscillateurs et temporisateurs" },
  { name: "Techniques faible bruit", cert: "Faible bruit" },
  { name: "Régulation et alimentations", cert: "Alimentations" },
  { name: "Logique numérique", cert: "Logique numérique" },
  { name: "Logique programmable", cert: "Logique programmable" },
  { name: "Interfaces logiques", cert: "Interfaces logiques" },
  { name: "Numérique et analogique", cert: "Conversion analogique-numérique" },
  { name: "Ordinateurs et liaisons", cert: "Liaisons de données" },
  { name: "Microcontrôleurs", cert: "Microcontrôleurs" },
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
  const read = (ref: string) => ((p.lecons?.[ref] ?? 0) > 0 ? 1 : 0);
  const quiz = (ch: number) => (quizPassed(p, 1, ch) ? 1 : 0);
  const stars = (id: string) => (p.missions[id] ?? 0) / 3;
  const level1 = CONCEPTIONS.filter((m) => (m.level ?? 1) === 1);
  const allStars = level1.reduce((s, m) => s + stars(m.id), 0) / level1.length;
  const defi = Math.min(p.bestDefi / 8, 1);
  return [
    { name: "Loi d'Ohm", level: 1, value: pct(0.2 * read("1.2.1") + 0.2 * read("1.2.2") + 0.2 * quiz(2) + 0.4 * defi), detail: "Section 1.2, quiz, défi" },
    { name: "Puissance et échauffement", level: 1, value: pct(0.4 * read("1.2.2") + 0.3 * defi + 0.3 * allStars), detail: "Leçon 1.2.2, défi, missions" },
    { name: "LED et résistance de limitation", level: 1, value: pct(0.2 * read("1.2.7") + 0.3 * quiz(2) + 0.5 * allStars), detail: "Section 1.2, quiz, missions" },
    { name: "Montages série et parallèle", level: 1, value: pct((stars("deux-lampes") + stars("trois-postes") + stars("sch-guirlande")) / 3), detail: "Missions deux ampoules, trois postes, barre de niveau" },
    { name: "Lecture et conception de schémas", level: 1, value: pct(allStars), detail: `${level1.length} missions de conception` },
    { name: "Transistor en commutation", level: 2, value: pct(nodeShare(p, (n) => n.level === 2 && (["2.2", "b-inter"].includes(n.ref) || n.ref.includes("inter") || n.ref.includes("relais")))), detail: "Section 2 (sourdine et anti-ploc), défi Interrupteur, missions de commutation" },
    { name: "Amplificateurs à transistors", level: 2, value: pct(nodeShare(p, (n) => n.level === 2 && ["2.1", "2.3", "2.4", "2.5", "2.6", "b-suiveur", "b-source", "b-ec", "b-em"].includes(n.ref))), detail: "Sections 1 et 3 à 6 : suiveur, sources, gain, différentiel" },
    { name: "Contre-réaction et circuits complets", level: 2, value: pct(nodeShare(p, (n) => n.level === 2 && ["2.7", "2.8", "2.9", "2.10", "b-cr"].includes(n.ref))), detail: "Sections 7 à 10 : push-pull, contre-réaction, alimentation, contrôle" },
    { name: "MOSFET en commutation", level: 3, value: pct(nodeShare(p, (n) => n.level === 3 && (["3.1", "3.6", "3.7", "3.8", "f-mos", "f-com", "f-general", "f-veille"].includes(n.ref) || ["n-general", "n-nand", "n-panne", "f-commande", "f-lampe", "f-high-side", "f-cmos", "f-mli", "f-protection", "f-m-inter", "f-m-pluie", "f-m-high", "f-m-bandeau", "f-m-cmos"].includes(n.ref)))), detail: "Sections 1 et 6 à 8 : cadran, interrupteur général, veille" },
    { name: "JFET et circuits linéaires à FET", level: 3, value: pct(nodeShare(p, (n) => n.level === 3 && (["3.2", "3.3", "3.4", "3.5", "f-antenne", "f-jfet", "f-lin", "f-select"].includes(n.ref) || n.ref.includes("jfet") || n.ref.includes("suiveur") || ["f-ampli", "f-apparie", "f-analog", "f-m-idss", "n-repos", "n-selecteur", "n-m-repos", "n-m-selecteur"].includes(n.ref)))), detail: "Sections 2 à 5 : antenne active, voyant, préampli, sélecteur" },
    { name: "MOSFET de puissance", level: 3, value: pct(nodeShare(p, (n) => n.level === 3 && (["3.9", "3.10", "f-puiss", "f-soa"].includes(n.ref) || ["f-pont-h", "f-gache", "f-puits", "n-m-accord", "n-m-puits", "nomade-complete"].includes(n.ref)))), detail: "Sections 9 et 10 : accord motorisé, chargeur" },
    { name: "Montages de base à AOP", level: 4, value: pct(nodeShare(p, (n) => n.level === 4 && (["4.1", "4.2", "4.3", "o-antenne", "o-gain", "o-montage"].includes(n.ref) || ["a-suiveur", "a-comparateur", "a-inverseur", "a-noninv", "a-cna", "st-micro", "st-mixage", "o-m-suiveur", "o-m-comparateur", "o-m-noninv", "st-m-mixage"].includes(n.ref)))), detail: "Sections 1 à 3 : voyant, préampli micro, mélangeur" },
    { name: "Limites de l'AOP réel", level: 4, value: pct(nodeShare(p, (n) => n.level === 4 && (["4.4", "4.5", "4.6", "o-ligne", "o-reel", "o-unique"].includes(n.ref) || ["a-difference", "st-ligne", "st-m-ligne", "a-sature", "a-unique", "a-rail", "a-slew", "a-booster", "a-source-courant", "a-alim-labo", "o-m-dynamique", "o-m-inverseur", "o-m-source", "o-m-alim"].includes(n.ref)))), detail: "Sections 4 à 6 : ligne symétrique, batterie, ampli casque" },
    { name: "Circuits complets à AOP", level: 4, value: pct(nodeShare(p, (n) => n.level === 4 && (["4.7", "4.8", "4.9", "4.10", "o-tonalite", "o-precis", "o-typique", "o-stab"].includes(n.ref) || ["st-grondement", "st-panne", "studio-complet", "st-m-tonalite", "st-m-vumetre", "a-redresseur", "a-filtre", "a-integrateur", "a-schmitt", "a-oscillateur", "a-bande", "o-m-triangle", "o-m-oscillateur", "o-m-tl071"].includes(n.ref)))), detail: "Sections 7 à 10 : tonalité, VU-mètre, oscillateur, stabilité" },
    { name: "Circuits de précision", level: 5, value: 0, detail: "Niveau 5" },
  ];
}
