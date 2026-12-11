/**
 * La correction « dans le temps » (v4.46) : ce qu'une correction à l'arrêt ne voit pas.
 * On fait tourner la plaque pas à pas (comme l'établi), avec le générateur réglé pour la mesure,
 * et on relève sur les pièces visées : tension crête à crête, courant moyen ou minimal,
 * ou combien de temps une LED reste allumée après l'ouverture des interrupteurs.
 * La mesure porte sur les pièces elles-mêmes : peu importe comment le joueur a câblé.
 */
import { stepBoard, type Board, type Part } from "./breadboard";
import type { SimMemory, Wave } from "./circuit";

/** Les pièces qu'on écoute ou qu'on regarde. */
export type DynCible = "ecouteur" | "hp" | "bobine" | "led";
export const CIBLE_NOM: Record<DynCible, [string, string]> = {
  ecouteur: ["l'écouteur", "l'écouteur"], hp: ["le haut-parleur", "le haut-parleur"], bobine: ["la bobine", "la bobine"], led: ["la LED", "les LED"],
};

export interface Dyn {
  /** Interrupteurs et inverseurs dans cette position pendant la mesure (v4.110) ; sinon, tels que posés. */
  sw?: boolean;
  /**
   * pp : tension crête à crête aux bornes (V) ; dc : courant continu dans la pièce (valeur absolue de sa moyenne, mA) ;
   * min : courant le plus faible sur une période (mA) ; max : courant le plus fort (mA, v4.109) ; freq : nombre d'allumages par seconde (Hz, v4.109) ; tenue : durée pendant laquelle la LED reste allumée
   * après l'ouverture des interrupteurs (s).
   */
  mesure: "pp" | "dc" | "min" | "max" | "freq" | "tenue";
  cible: DynCible;
  /** Signal du générateur pendant la mesure (sinon celui posé sur la table). Sans générateur (v4.109 : un oscillateur sur pile), sa fréquence donne la base de temps. */
  wave?: Wave;
  plage: [number, number];
  /** L'exigence, en mots (« À 300 Hz, l'écouteur reçoit au moins 1,2 V crête à crête »). */
  texte: string;
  /** Périodes laissées au montage pour se mettre en régime avant la mesure (12 par défaut). */
  periodes?: number;
}

export const UNITE: Record<Dyn["mesure"], string> = { pp: "V", dc: "mA", min: "mA", max: "mA", freq: "Hz", tenue: "s" };

export function ciblesOf(board: Board, c: DynCible): Part[] {
  return board.parts.filter((p) => !p.dead && (c === "led" ? p.kind === "led" : c === "bobine" ? p.kind === "inductor"
    : p.role === "ecouteur" && (c === "hp" ? (p.ohms ?? 32) <= 16 : (p.ohms ?? 32) > 16)));
}

/** Résultat d'une mesure : une valeur par pièce visée, ou la raison pour laquelle on n'a rien pu mesurer. */
export type DynResult = { values: number[] } | { why: string };

const LIT_A = 0.0005;
const cache = new Map<string, DynResult>();

/** Fait la mesure sur la plaque (sous tension). */
export function mesurer(board: Board, d: Dyn): DynResult {
  const key = JSON.stringify([board.parts, board.gen, board.volts, d.mesure, d.cible, d.wave, d.periodes, d.sw]);
  const hit = cache.get(key);
  if (hit) return hit;
  const out = run(board, d);
  if (cache.size > 400) cache.clear();
  cache.set(key, out);
  return out;
}

function run(board: Board, d: Dyn): DynResult {
  const cibles = ciblesOf(board, d.cible);
  if (!cibles.length) return { why: `pas de ${d.cible === "hp" ? "haut-parleur" : d.cible === "led" ? "LED" : d.cible}` };
  const mem: SimMemory = { vc: {}, il: {} };
  if (d.mesure === "tenue") return tenue(board, cibles, mem);
  if (!board.gen && !d.wave) return { why: "pas de générateur" };
  // Sans générateur, le montage tourne sur la pile et la fréquence de d.wave sert de base de temps.
  const gen = board.gen ? (d.wave ? { ...board.gen, wave: d.wave } : board.gen) : undefined;
  const parts = d.sw === undefined ? board.parts : board.parts.map((p) => (p.role === "inter" || p.role === "inverseur" ? { ...p, closed: d.sw } : p));
  const b: Board = { ...board, parts, power: true, supply: true, gen };
  const freq = (gen?.wave ?? d.wave!).freq;
  // 50 points par période, ou davantage quand le générateur le demande (un front vu de près, v4.114).
  const pts = gen?.points ?? 50;
  const dt = 1 / (freq * pts);
  const settle = (d.periodes ?? 12) * pts;
  // La fréquence se compte sur dix périodes de la base de temps, le reste sur deux.
  const fenetre = d.mesure === "freq" ? 10 * pts : 2 * pts;
  const n = settle + fenetre;
  const etat = cibles.map(() => false), fronts = cibles.map(() => 0);
  const hi = cibles.map(() => -Infinity), lo = cibles.map(() => Infinity), sum = cibles.map(() => 0);
  let burnt = "";
  for (let k = 1; k <= n; k++) {
    const s = stepBoard(b, mem, k * dt, dt);
    if (k <= settle) continue;
    for (const p of b.parts) if (s.parts[p.id]?.burnt && !burnt) burnt = p.id;
    cibles.forEach((p, i) => {
      const ma = (s.parts[p.id]?.current ?? 0) * 1000;
      const allume = Math.abs(ma) >= LIT_A * 1000;
      if (allume && !etat[i] && k > settle + 1) fronts[i]++;
      etat[i] = allume;
      const x = d.mesure === "pp" ? s.parts[p.id]?.voltage ?? 0 : d.mesure === "dc" ? ma : Math.abs(ma);
      if (x > hi[i]) hi[i] = x;
      if (x < lo[i]) lo[i] = x;
      sum[i] += x;
    });
  }
  if (burnt) return { why: "un composant claque pendant l'essai" };
  return { values: cibles.map((_, i) => (d.mesure === "pp" ? hi[i] - lo[i] : d.mesure === "min" ? lo[i] : d.mesure === "max" ? hi[i] : d.mesure === "freq" ? fronts[i] / (fenetre * dt) : Math.abs(sum[i] / fenetre))) };
}

/** Interrupteurs fermés le temps de tout charger, puis ouverts : combien de temps chaque LED reste-t-elle allumée ? */
function tenue(board: Board, leds: Part[], mem: SimMemory): DynResult {
  const swOf = (closed: boolean): Board => ({
    ...board, power: true, supply: true,
    parts: board.parts.map((p) => (p.role === "inter" || p.role === "inverseur" ? { ...p, closed } : p)),
  });
  if (!board.parts.some((p) => p.role === "inter" || p.role === "inverseur")) return { why: "pas d'interrupteur" };
  const dt = 0.01;
  const on = swOf(true), off = swOf(false);
  let t = 0;
  for (let k = 0; k < 150; k++) { t += dt; const s = stepBoard(on, mem, t, dt); if (s.short) return { why: "court-circuit à la fermeture" }; }
  const s0 = stepBoard(on, mem, t, dt);
  if (leds.some((p) => Math.abs(s0.parts[p.id]?.current ?? 0) < LIT_A)) return { values: leds.map(() => 0) };
  const done: (number | null)[] = leds.map(() => null);
  for (let k = 1; k <= 1000 && done.some((x) => x === null); k++) {
    const s = stepBoard(off, mem, t + k * dt, dt);
    leds.forEach((p, i) => { if (done[i] === null && Math.abs(s.parts[p.id]?.current ?? 0) < LIT_A) done[i] = k * dt; });
  }
  return { values: done.map((x) => x ?? 10) };
}

/** Une valeur lisible, avec son unité. */
export function fmtDyn(v: number, m: Dyn["mesure"]): string {
  const digits = m === "pp" ? (v < 1 ? 2 : 1) : m === "freq" ? 2 : 1;
  return `${v.toLocaleString("fr-FR", { maximumFractionDigits: digits })} ${UNITE[m]}`;
}
