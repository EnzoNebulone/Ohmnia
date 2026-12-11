/**
 * Les outils communs aux gabarits de sujets du versus : tirage, bac de résistances, plages de courant,
 * clients, alimentation de la plaque, budget de courant. Voir gabarits/index.ts pour ajouter un gabarit.
 */
import { boardRig, type Challenge, type Env, type OutKey } from "../challenge";
import { LEDS, type LedColor } from "../leds";
import { Plaque } from "../plaque";
import { LAMPE, MOTEUR, type Board } from "../breadboard";
import type { Sujet, Tray } from "../versus";

export type Rand = () => number;

/** Un générateur pseudo-aléatoire reproductible (mulberry32). */
export function rngOf(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = <T,>(r: Rand, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

/** Le bac du versus : toutes les résistances utiles, et des leurres. */
export const VS_RESISTORS = [22, 33, 47, 100, 150, 220, 330, 470, 560, 680, 820, 1000, 1500, 2200, 4700, 10000];

/** Ce que rend un gabarit : le sujet sans graine, bac ni prime (genererSujet les ajoute). */
export type Gen = Omit<Sujet, "seed" | "tray" | "bonus" | "lecons"> & { /** Leçons que cette variante demande en plus de celles du gabarit. */ lecons?: string[] };

/**
 * Ce que le joueur a vu (v4.106). Une carte de la collection ne sert en versus que si la leçon qui présente
 * le composant est faite ; les cartes sans leçon (thermistance, photorésistance, buzzer) se découvrent en les posant
 * dans une épreuve. Les notions (LED en série, pile usée, diode de roue libre…) sont des leçons exigées par les gabarits.
 */
export const CARTE_LECON: Record<string, string> = {
  resistance: "2A", led: "3D", inter: "1B", lampe: "1B", inverseur: "3A", moteur: "3C", relais: "3C", pot: "2J", fusible: "4K",
  gbf: "4C", oscillo: "4A", condensateur: "5A", transfo: "6A", diode: "6B", schottky: "6D", zener: "6I", bobine: "7A", ecouteur: "3F", hp8: "2J",
  bc547: "2.1C", bc557: "2.1C", bd139: "2.1C", bd140: "2.1C",
  "2n7000": "3.1C", j113: "3.2D", bs250: "3.7A", irlz44n: "3.6C",
  tl071: "4.1B", lm358: "4.4G", mcp6002: "4.4G", ua741: "4.4G",
};
/** Le jeu du joueur : ses cartes dont la leçon est faite, et un repère « lecon:REF » par leçon faite. */
export function acquis(cartes: Iterable<string>, lecons: Iterable<string>): Set<string> {
  const vues = new Set(lecons);
  const out = new Set<string>(["lecons"]);
  for (const c of cartes) if (!CARTE_LECON[c] || vues.has(CARTE_LECON[c])) out.add(c);
  for (const l of vues) out.add(`lecon:${l}`);
  return out;
}
/** La leçon est-elle faite ? Un jeu sans repères de leçons (mode test, anciens appels) sait tout. */
export const sait = (u: Set<string>, ref: string) => !u.has("lecons") || u.has(`lecon:${ref}`);
/** La dernière étape de tout sujet. */
export const FIN = "Mets sous tension et regarde la fiche de contrôle : tamponne-la dès qu'elle est toute verte.";
/** La première étape d'un sujet sur pile. */
export const ALIM = (fuse?: boolean) => (fuse ? "Relie la pile aux deux rails de la plaque : le − directement, le + à travers le fusible." : "Relie la pile aux deux rails de la plaque : un fil pour le +, un fil pour le −.");

export const PILES: Env[] = [{ hot: false, dark: false, volts: 9.6 }, { hot: false, dark: false, volts: 7.5 }];
export const NEUVE: Env[] = [{ hot: false, dark: false }];
export const FROID_CHAUD: Env[] = [{ hot: false, dark: false }, { hot: true, dark: false }];

export const VF = (c: LedColor) => LEDS[c].forwardVolts;
/** Courant d'une branche de n LED et d'une résistance, en mA. */
export const branchMA = (v: number, leds: LedColor[], r: number) => Math.max(0, (v - leds.reduce((s, c) => s + VF(c), 0)) / (r + 2 * leds.length)) * 1000;
/** La plus petite résistance du bac qui tient la plage dans toutes les situations. */
export function resistorFor(leds: LedColor[], range: [number, number], volts: number[]): number | null {
  const ok = VS_RESISTORS.filter((r) => volts.every((v) => { const i = branchMA(v, leds, r); return i >= range[0] + 0.5 && i <= range[1] - 0.5; }));
  return ok.length ? ok[Math.floor(ok.length / 2)] : null;
}

export const CLIENTS = ["Gare de Saint-Aubin", "Atelier de la rue des Forges", "Musée des transmissions", "Club de modélisme ferroviaire", "Théâtre municipal", "Port de plaisance", "Ferme des Quatre Vents", "Radio-club de la vallée"];
export const COLOR_NAME: Record<LedColor, [string, string]> = { rouge: ["LED rouge", "LED rouges"], jaune: ["LED jaune", "LED jaunes"], vert: ["LED verte", "LED vertes"], bleu: ["LED bleue", "LED bleues"], blanc: ["LED blanche", "LED blanches"] };
export const plural = (n: number, c: LedColor) => `${n} ${COLOR_NAME[c][n > 1 ? 1 : 0]}`;
export const fV = (v: number) => `${v.toLocaleString("fr-FR")} V`;

/** Alimentation : le T+ va au rail B+ par un fusible (ou un fil), et le T− au B−. */
export function alim(p: Plaque, fuse: boolean) {
  if (fuse) p.add({ kind: "resistor", role: "fusible", rating: 0.5 }, "T+", "H1").wire("H1", "B+", "#d33");
  else p.wire("T+", "B+", "#d33");
  return p.wire("T-", "B-", "#222");
}

export function outputsOf(colors: LedColor[], buzzer: boolean): Challenge["outputs"] {
  const counts = new Map<LedColor, number>();
  for (const c of colors) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [
    ...[...counts].map(([c, n]) => ({ key: `led:${c}` as OutKey, count: n, name: COLOR_NAME[c][n > 1 ? 1 : 0] })),
    ...(buzzer ? [{ key: "buzzer" as OutKey, count: 1, name: "buzzer" }] : []),
  ];
}

/** Courant maximal tiré par le corrigé, arrondi au-dessus avec un peu de marge. */
export function budget(board: Board, envs: Env[], margin: number) {
  const rig = boardRig(board);
  const max = Math.max(...envs.map((e) => rig.observe(e).sourceMA));
  return Math.ceil((max * margin) / 5) * 5;
}

/** Plages de courant : larges quand la pile varie (il faut tenir les deux), étroites à pile neuve. */
export const RANGES_PILES: [number, number][] = [[6, 14], [8, 16], [10, 20], [5, 12], [7, 15]];
export const RANGES_SERRES: [number, number][] = [[8, 12], [10, 14], [12, 16], [6, 10], [9, 13], [14, 18]];
export const sizeOf = (b: Board) => ({ parts: b.parts.filter((x) => x.kind !== "wire").length, wires: b.parts.filter((x) => x.kind === "wire").length });

export const SW: Env[] = [{ hot: false, dark: false, sw: false }, { hot: false, dark: false, sw: true }];
export const JOUR_NUIT: Env[] = [{ hot: false, dark: false }, { hot: false, dark: true }];
/** Un voyant de marche, toujours allumé, sur sa propre branche. */
export function voyant(p: Plaque, c: LedColor, col: number, volts = [9]) {
  const ohms = resistorFor([c], [6, 16], volts);
  if (!ohms) return null;
  p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
  return ohms;
}
export const lampe9 = { kind: "resistor", role: "lampe", rating: 9, ohms: (9 / LAMPE.volts) * LAMPE.ohms } as const;
export const moteur = { kind: "resistor", role: "moteur", ohms: MOTEUR.ohms } as const;


/** Le nom court d'une famille de sujets (« feux », « filtre »…). */
export type Famille = string;

/**
 * Un gabarit de sujet : une famille de montages tirés au hasard, chacun livré avec son corrigé.
 * Pour en ajouter un : écrire `gen` (il rend null quand le tirage ne tombe pas juste), puis l'inscrire
 * dans GABARITS (gabarits/index.ts). Le tirage, la prime, le bac et la validation du corrigé suivent seuls.
 */
export interface Gabarit {
  famille: Famille;
  /** Le nom affiché pendant la recherche d'adversaire. */
  nom: string;
  /** Multiplicateur de prime (avant la difficulté). */
  bonus: number;
  /** Leçons qui enseignent les notions du sujet (« 3D », « 2.2A ») : sans elles, le gabarit n'est pas tiré. */
  lecons: string[];
  /** Poids du tirage selon les cartes de la collection et la difficulté (0 à 1) ; 0 = pas jouable. */
  poids: (u: Set<string>, d: number) => number;
  /** Montage jugé dans le temps : bac « signaux » (condensateurs, bobines, écouteurs, haut-parleur). */
  signaux?: boolean;
  /** Pièces ajoutées au bac pour ce gabarit (un condensateur dans un sujet de câblage, par exemple). */
  bac?: (u: Set<string>) => Partial<Tray>;
  /** Tire un sujet (cahier des charges et corrigé). */
  gen: (r: Rand, u: Set<string>, d: number) => Gen | null;
}
