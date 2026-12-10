/**
 * Le rang classé du versus contre les bots. Des points de classement (pts), sept paliers de trois divisions
 * (100 pts par division), puis la Légende, ouverte. Une victoire fait monter, une défaite fait descendre,
 * et plus on est haut, moins une victoire rapporte et plus une défaite coûte. Le rang règle aussi la difficulté :
 * vitesse et précision du bot, taille et exigence du sujet.
 */
import type { Progress } from "./progress";

export type PalierId = "cuivre" | "bronze" | "argent" | "or" | "platine" | "diamant" | "legende";
export interface Palier {
  id: PalierId;
  nom: string;
  /** Couleur du métal, puis son reflet. */
  color: string;
  light: string;
  /** Points gagnés pour une victoire, perdus pour une défaite. */
  gain: number;
  perte: number;
}

export const PALIERS: Palier[] = [
  { id: "cuivre", nom: "Cuivre", color: "#c0703f", light: "#f0a878", gain: 34, perte: 8 },
  { id: "bronze", nom: "Bronze", color: "#9a6a32", light: "#d8a060", gain: 32, perte: 14 },
  { id: "argent", nom: "Argent", color: "#b9b9c0", light: "#f2f2f5", gain: 30, perte: 19 },
  { id: "or", nom: "Or", color: "#ffc700", light: "#fff0a0", gain: 28, perte: 24 },
  { id: "platine", nom: "Platine", color: "#d8cfb4", light: "#fffaea", gain: 26, perte: 29 },
  { id: "diamant", nom: "Diamant", color: "#f4f4f6", light: "#ffffff", gain: 24, perte: 35 },
  { id: "legende", nom: "Légende", color: "#ff8a00", light: "#ffd23f", gain: 22, perte: 42 },
];
/** Points par division ; trois divisions par palier (III, II, I). */
export const DIV = 100;
export const PAR_PALIER = 3 * DIV;
/** La Légende commence ici. */
export const LEGENDE = (PALIERS.length - 1) * PAR_PALIER;
const ROMAIN = ["III", "II", "I"];

export interface Rang {
  points: number;
  palier: Palier;
  /** 0 = palier le plus bas. */
  index: number;
  /** « III », « II », « I » ; vide en Légende. */
  div: string;
  /** « Or II », « Légende ». */
  nom: string;
  /** Progression dans la division (0 à 1), et points qui manquent pour la suivante. */
  ratio: number;
  manque: number;
  /** Le nom du rang suivant (null en Légende). */
  suivant: string | null;
}

export function rangOf(points: number): Rang {
  const pts = Math.max(0, Math.round(points));
  const index = Math.min(PALIERS.length - 1, Math.floor(pts / PAR_PALIER));
  const palier = PALIERS[index];
  if (palier.id === "legende") {
    return { points: pts, palier, index, div: "", nom: palier.nom, ratio: 1, manque: 0, suivant: null };
  }
  const inP = pts - index * PAR_PALIER;
  const d = Math.floor(inP / DIV);
  const div = ROMAIN[d];
  const nextD = d + 1;
  const suivant = nextD < 3 ? `${palier.nom} ${ROMAIN[nextD]}` : PALIERS[index + 1].id === "legende" ? "Légende" : `${PALIERS[index + 1].nom} III`;
  return { points: pts, palier, index, div, nom: `${palier.nom} ${div}`, ratio: (inP % DIV) / DIV, manque: DIV - (inP % DIV), suivant };
}

/**
 * La difficulté liée au rang : 0 en Cuivre III, 1 à l'entrée en Légende, puis jusqu'à 1,25 en Légende.
 * Le sujet plafonne à 1, le bot continue d'accélérer.
 */
export const difficulte = (points: number) => Math.min(1.25, Math.max(0, points) / LEGENDE);

/** Bonus de série : à partir de la 3e victoire d'affilée, +4 par victoire (plafond +12). */
export const bonusSerie = (serie: number) => Math.min(12, Math.max(0, serie - 1) * 4);

export interface Enjeu { gain: number; perte: number }
/** Ce qu'un match met en jeu, au rang actuel et avec la série en cours (le gain compte la victoire en cours). */
export function enjeuOf(points: number, serie: number): Enjeu {
  const p = rangOf(points).palier;
  return { gain: p.gain + bonusSerie(serie + 1), perte: p.perte };
}

export interface RangState {
  points: number;
  /** Le meilleur total atteint. */
  best: number;
  /** Victoires d'affilée. */
  serie: number;
  /** Les signatures des derniers sujets, pour ne pas retomber dessus. */
  vus?: string[];
  /** Match lancé et pas encore conclu : la défaite est déjà comptée (fermer la page = abandon). */
  enCours?: { avant: number; perte: number; gain: number; serie: number };
}

export const RANG_VIDE: RangState = { points: 0, best: 0, serie: 0 };
export const rangState = (p: Progress): RangState => ({ ...RANG_VIDE, ...p.versus?.rang });
export const monRang = (p: Progress) => rangOf(rangState(p).points);

const VUS_MAX = 40;

/** Le match démarre : la défaite est comptée d'office (un abandon coûte autant qu'une défaite). */
export function engager(p: Progress, sujet: string): Progress {
  const r = rangState(p);
  const e = enjeuOf(r.points, r.serie);
  const vus = [sujet, ...(r.vus ?? []).filter((s) => s !== sujet)].slice(0, VUS_MAX);
  const v = p.versus ?? { joues: 0, gagnes: 0, parBot: {} };
  return {
    ...p,
    versus: {
      ...v,
      joues: v.joues + 1,
      rang: { ...r, vus, points: Math.max(0, r.points - e.perte), serie: 0, enCours: { avant: r.points, perte: e.perte, gain: e.gain, serie: r.serie } },
    },
  };
}

export interface Bilan { avant: number; apres: number; delta: number; monte: boolean; descend: boolean; serie: number }

/** Le match est conclu. Sur une victoire, on rend la mise et on ajoute le gain. */
export function conclure(p: Progress, gagne: boolean): { p: Progress; bilan: Bilan } {
  const r = rangState(p);
  const v = p.versus ?? { joues: 0, gagnes: 0, parBot: {} };
  const e = r.enCours ?? { avant: r.points, ...enjeuOf(r.points, r.serie), serie: r.serie };
  const avant = e.avant;
  const apres = gagne ? avant + e.gain : r.enCours ? r.points : Math.max(0, avant - e.perte);
  const serie = gagne ? e.serie + 1 : 0;
  const ra = rangOf(avant), rb = rangOf(apres);
  const q: Progress = {
    ...p,
    versus: {
      ...v,
      gagnes: v.gagnes + (gagne ? 1 : 0),
      rang: { ...r, points: apres, best: Math.max(r.best, apres), serie, enCours: undefined },
    },
  };
  return { p: q, bilan: { avant, apres, delta: apres - avant, monte: rb.nom !== ra.nom && apres > avant, descend: rb.nom !== ra.nom && apres < avant, serie } };
}

/** Un match engagé puis abandonné (page fermée) : la défaite est déjà comptée, on solde. */
export function solderAbandon(p: Progress): { p: Progress; perte: number } | null {
  const r = rangState(p);
  if (!r.enCours) return null;
  return { p: { ...p, versus: { ...p.versus!, rang: { ...r, enCours: undefined } } }, perte: r.enCours.perte };
}
