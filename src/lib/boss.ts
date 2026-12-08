import type { QuizQuestion } from "@/content/niveau-1/cours";
import { BOSSES } from "@/content/boss";
import type { BossContent } from "@/content/boss/types";
import { pathSections, pathState } from "./parcours";
import type { Progress } from "./progress";

/**
 * Le boss de fin de chapitre : trois manches à la suite (quiz éclair, schéma, établi 3D)
 * avec trois vies pour tout le combat. Plus de vies : on repart de la première manche,
 * avec un nouveau tirage.
 */
export const BOSS_LIVES = 3;
/** Questions de la manche 1, et secondes pour répondre à chacune. */
export const BOSS_QUIZ_N = 8;
export const BOSS_QUIZ_SECONDS = 20;
/** Temps des manches 2 et 3 : à zéro, une vie part et le chrono repart. */
export const BOSS_SCHEMA_SECONDS = 8 * 60;
export const BOSS_MONTAGE_SECONDS = 10 * 60;
/** XP d'une première victoire, et bonus sans perdre de vie. */
export const BOSS_XP = 150;
/** XP de chaque étoile de boss (une par vie gardée) gagnée pour la première fois. */
export const BOSS_STAR_XP = 40;

export type BossRound = "quiz" | "schema" | "montage";
export const ROUNDS: BossRound[] = ["quiz", "schema", "montage"];
export const ROUND_NAMES: Record<BossRound, string> = { quiz: "Quiz éclair", schema: "Schéma", montage: "Établi 3D" };

/** Une victoire enregistrée : première date, meilleur temps total (s), le plus de vies gardées, nombre de victoires. */
export type BossRecord = NonNullable<Progress["bosses"]>[string];

export const bossKey = (level: number, ch: number) => `${level}.${ch}`;
export const bossRecord = (p: Progress, level: number, ch: number): BossRecord | undefined => p.bosses?.[bossKey(level, ch)];

type Rnd = () => number;

function shuffle<T>(xs: T[], rnd: Rnd): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function shuffleOptions(q: QuizQuestion, rnd: Rnd): QuizQuestion {
  const order = shuffle(q.options.map((_, i) => i), rnd);
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

/** Les huit questions d'un combat, tirées parmi celles du boss, réponses mélangées. */
export function bossQuiz(b: BossContent, rnd: Rnd = Math.random, n = BOSS_QUIZ_N): QuizQuestion[] {
  return shuffle(b.quiz, rnd).slice(0, n).map((q) => shuffleOptions({ ...q, chapitre: b.chapter }, rnd));
}

export const bossOf = (level: number, ch: number): BossContent | undefined => BOSSES.find((b) => b.level === level && b.chapter === ch);

/** Le boss s'ouvre quand toutes les étapes exigées du chapitre sont faites (tout est ouvert en mode test). */
export function bossOpen(p: Progress, level: number, ch: number): { open: boolean; done: number; total: number } {
  const sec = pathSections(level).find((s) => s.chapter === ch);
  const states = new Map(pathState(p).map((s) => [s.node.id, s.status]));
  const req = (sec?.rows.flat() ?? []).filter((n) => !n.optional);
  const done = req.filter((n) => states.get(n.id) === "done").length;
  return { open: !!p.sandbox || done === req.length, done, total: req.length };
}

/** L'état d'un combat. */
export interface BossFight {
  round: number;
  lives: number;
  /** Tentative en cours, à partir de 1. */
  attempt: number;
  /** Vies perdues pendant la tentative, avec la raison. */
  hits: string[];
  won: boolean;
}

export const newFight = (attempt = 1): BossFight => ({ round: 0, lives: BOSS_LIVES, attempt, hits: [], won: false });

/** Une vie perdue. À zéro, le boss gagne : tout est à refaire. */
export function hit(f: BossFight, why: string): { fight: BossFight; ko: boolean } {
  if (f.won) return { fight: f, ko: false };
  const lives = f.lives - 1;
  if (lives <= 0) return { fight: { ...f, lives: 0, hits: [...f.hits, why] }, ko: true };
  return { fight: { ...f, lives, hits: [...f.hits, why] }, ko: false };
}

/** Manche gagnée : la suivante, ou la victoire après la troisième. */
export function advance(f: BossFight): BossFight {
  if (f.won) return f;
  return f.round >= ROUNDS.length - 1 ? { ...f, won: true } : { ...f, round: f.round + 1 };
}

/** Enregistre une victoire. Renvoie la progression et l'XP gagnée (seulement la première fois, plus le sans-faute). */
export function recordWin(p: Progress, level: number, ch: number, lives: number, seconds: number, date: string): { p: Progress; xp: number } {
  const k = bossKey(level, ch);
  const prev = p.bosses?.[k];
  const rec: BossRecord = prev
    ? { date: prev.date, best: Math.min(prev.best, seconds), lives: Math.max(prev.lives, lives), wins: prev.wins + 1 }
    : { date, best: seconds, lives, wins: 1 };
  // Une étoile par vie gardée : chaque nouvelle étoile rapporte un bonus, en plus de la première victoire.
  const xp = (prev ? 0 : BOSS_XP) + Math.max(0, lives - (prev?.lives ?? 0)) * BOSS_STAR_XP;
  return { p: { ...p, bosses: { ...(p.bosses ?? {}), [k]: rec } }, xp };
}

/** Nombre de boss du niveau, et battus. */
export function bossCount(p: Progress, level: number): { beaten: number; total: number } {
  const secs = pathSections(level);
  return { beaten: secs.filter((s) => p.bosses?.[bossKey(level, s.chapter)]).length, total: secs.length };
}

export const fmtClock = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;
