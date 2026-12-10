/**
 * Mode test : une copie de la progression où tout est fait, à fond.
 * Cours lus et quiz réussis, leçons, missions, défis, montages et boss à 3 étoiles, challenges,
 * certifications de tous les niveaux construits, tous les badges, toute la collection,
 * tous les articles de la boutique et une bourse énorme. Rien de tout ça n'est enregistré.
 */
import { BADGES, COURS_V, type Progress } from "./progress";
import { AUTO_BADGES } from "./recompenses";
import { LAST_LEVEL, PARCOURS } from "./parcours";
import { bossKey } from "./boss";
import { COURS } from "@/content/cours";
import { BOSSES } from "@/content/boss";
import { LECONS_1 } from "@/content/lecons/niveau-1";
import { LECONS_2 } from "@/content/lecons/niveau-2";
import { LECONS_3 } from "@/content/lecons/niveau-3";
import { LECONS_4 } from "@/content/lecons/niveau-4";
import { MONTAGES } from "@/content/niveau-1/montages";
import { COMPOSANTS } from "@/content/composants";
import { ITEMS } from "@/content/boutique";
import { CHALLENGES, challengeMontage, challengeSchema } from "@/content/challenges";
import { ALL_CONCEPTIONS } from "@/engine/conceptions";
import { DEFIS, SERIE_LENGTH } from "@/engine/defi";

/** La bourse du mode test. */
export const SOLDE_TEST = 1_000_000;

export function toutDebloque(base: Progress, today: string): Progress {
  const p: Progress = { ...base, sandbox: true, coursV: COURS_V };
  const all = <T,>(ids: string[], v: T) => Object.fromEntries(ids.map((id) => [id, v]));

  // Cours : toutes les fiches lues, tous les quiz réussis, à chaque niveau construit.
  for (let level = 1; level <= LAST_LEVEL; level++) {
    const c = COURS[level];
    if (!c) continue;
    const read = c.fiches.map((_, i) => i);
    const passed = c.chapitres.map((_, i) => i + 1);
    if (level === 1) Object.assign(p, { read, quizPassed: passed, acquis: passed });
    else p.courses = { ...p.courses, [level]: { read, quiz: {}, passed } };
  }
  p.lecons = { ...p.lecons, ...all([...LECONS_1, ...LECONS_2, ...LECONS_3, ...LECONS_4].map((l) => l.ref), 3) };

  // Épreuves : 3 étoiles partout, y compris les étapes du fil rouge et les challenges.
  const missions = [...ALL_CONCEPTIONS.map((m) => m.id), ...CHALLENGES.map((c) => challengeSchema(c).id), ...PARCOURS.filter((n) => n.kind === "mission").map((n) => n.ref)];
  const montages = [...MONTAGES.map((m) => m.id), ...CHALLENGES.map((c) => challengeMontage(c).id), ...PARCOURS.filter((n) => n.kind === "montage").map((n) => n.ref)];
  p.missions = { ...p.missions, ...all(missions, 3) };
  p.montages = { ...p.montages, ...all(montages, 3) };
  p.defiRecords = { ...p.defiRecords, ...all(DEFIS.map((d) => d.id), SERIE_LENGTH) };
  p.bestDefi = Math.max(p.bestDefi, SERIE_LENGTH);
  p.bosses = { ...p.bosses, ...Object.fromEntries(BOSSES.map((b) => [bossKey(b.level, b.chapter), { date: today, best: 240, lives: 3, wins: 1 }])) };

  // Certifications de tous les niveaux construits.
  const certs: Progress["certificates"] = { ...p.certificates };
  for (let n = 1; n <= LAST_LEVEL; n++) certs[`niveau${n}`] ??= { date: today, code: `OH-N${n}-TEST` };
  p.certificates = certs;

  // Tous les badges, toute la collection.
  const badges = [...BADGES.map((b) => b.id), ...AUTO_BADGES.map((b) => b.id)];
  p.badges = [...new Set([...p.badges, ...badges])];
  p.badgeDates = { ...all(badges, today), ...p.badgeDates };
  p.composants = { ...all(COMPOSANTS.map((c) => c.id), today), ...p.composants };

  // Boutique : tout acheté, et de quoi dépenser.
  p.avatar = { look: {}, setup: {}, ...p.avatar, owned: ITEMS.map((i) => i.id) };
  p.credits = { journal: [], ...p.credits, solde: SOLDE_TEST };

  // Statistiques et XP d'un vieux routier.
  p.xp = Math.max(p.xp, 60_000);
  p.stats = { ...p.stats, ledsBurnt: Math.max(p.stats.ledsBurnt, 42), missionAttempts: Math.max(p.stats.missionAttempts, 640), defiRuns: Math.max(p.stats.defiRuns, 380), defiCorrect: Math.max(p.stats.defiCorrect, 3400) };
  p.versus = { joues: 60, gagnes: 45, parBot: {}, ...p.versus };
  p.versus.rang ??= { points: 1240, best: 1310, serie: 2 };
  const days: string[] = [];
  const d0 = new Date(`${today}T12:00:00`);
  for (let i = 59; i >= 0; i--) days.push(new Date(d0.getTime() - i * 86_400_000).toISOString().slice(0, 10));
  p.activeDays = [...new Set([...p.activeDays, ...days])].sort();
  return p;
}
