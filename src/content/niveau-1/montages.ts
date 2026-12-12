/**
 * Les montages de l'établi 3D : un vrai câblage sur breadboard, contrôlé au multimètre.
 */
import type { Board, BoardState, Generator, HoleId, MeterMode, Part, Q3, Q8 } from "@/engine/breadboard";
import { MOTEUR, bobineOhms, relayPins, simulate, stripOf } from "@/engine/breadboard";
import { LiveBench } from "@/engine/live";
import type { LedColor } from "@/engine/leds";
import type { LiveEvents, ScopeStats } from "@/engine/live";
import { MONTAGES_BJT } from "../niveau-2/montages";
import { MONTAGES_RADIO, RETIRES } from "./fil-rouge";
import { SUJETS_MONTAGES } from "../sujets";
import { CARTES_1, cartesPanne } from "../cartes-panne";
import { MONTAGES_FET } from "../niveau-3/montages";
import { MONTAGES_AOP } from "../niveau-4/montages";

export interface Measure { mode: MeterMode; red: HoleId; black: HoleId; value: number; power: boolean }

export interface MontageCtx {
  board: Board;
  sim: BoardState;
  log: Measure[];
  /** Établi « dans le temps » : ce qui s'est passé depuis le début. */
  events?: LiveEvents;
  /** Oscilloscope : où sont la sonde et la pince de masse, et ce que montre l'écran. */
  scope?: { tip: HoleId | null; gnd: HoleId | null; stats: ScopeStats | null };
}

export interface Check { label: string; ok: boolean }

export type Difficulte = "facile" | "moyen" | "difficile";

export interface Montage {
  id: string;
  /** Niveau du parcours (1 par défaut). */
  level?: number;
  difficulty: Difficulte;
  /** Chapitre du cours qui l'ouvre (montages ajoutés en v2.5). */
  chapitre?: number;
  title: string;
  client: string;
  /** Fil rouge : à quoi sert l'épreuve pour la radio du niveau 1. */
  radio?: string;
  brief: string;
  /** Fiche de sujet : les points à traiter, dans l'ordre. */
  points?: string[];
  /** Repères des leçons utiles (« 1C », « 2.3C »). */
  lecons?: string[];
  /** Conseils de méthode, affichés repliés. */
  tips: string[];
  start: Part[];
  tray: { resistors: number[] | "E12"; leds: LedColor[]; caps?: number[]; /** Bobines, en henrys. */ inductors?: number[]; /** Diodes zener, par tension. */ zeners?: number[]; /** Pièces spéciales : « pot:10000 », « ctn:10000 », « ldr », « fusible:0.1 », « buzzer », « ecouteur:32 », « schottky ». */ extras?: string[]; diodes?: boolean; hideValues?: boolean; transistors?: Q3[]; /** AOP en boîtier DIP-8. */ opamps?: Q8[] };
  /** Générateur à la place de la pile 9 V. */
  gen?: Generator;
  /** Pile fatiguée : sa résistance interne, en ohms. */
  pileOhms?: number;
  /** Un oscilloscope est posé sur la table. */
  scope?: boolean;
  checks: (c: MontageCtx) => Check[];
  xpPerStar: number;
  /** Carte en panne (v4.144) : le montage réussi dont elle vient, les mesures permises pour 3 étoiles, le nombre de pannes. */
  panne?: { base: string; budget: number; pannes: number };
}

const leds = (c: MontageCtx) => c.board.parts.filter((p) => p.kind === "led");
const litLeds = (c: MontageCtx) => leds(c).filter((p) => c.sim.parts[p.id]?.lit);
const noOverload = (c: MontageCtx) => !Object.values(c.sim.parts).some((p) => p.overloaded);
const ma = (c: MontageCtx, id: string) => (c.sim.parts[id]?.current ?? 0) * 1000;
const part = (c: MontageCtx, id: string) => c.board.parts.find((p) => p.id === id);
/** Une mesure dont les sondes sont sur les bandes données (dans un sens ou dans l'autre si `both`). */
const across = (m: Measure, a: string, b: string, both = false) =>
  (stripOf(m.red) === a && stripOf(m.black) === b) || (both && stripOf(m.red) === b && stripOf(m.black) === a);
const volt = (c: MontageCtx, a: string, b: string, lo: number, hi: number) =>
  c.log.some((m) => m.mode === "V" && m.power && across(m, a, b) && m.value >= lo && m.value <= hi);
const noDead = (c: MontageCtx) => !c.board.parts.some((p) => p.dead);

/** Les bandes reliées par des fils forment un même nœud : on renvoie le représentant de chaque bande. */
export function nets(board: Board): (h: HoleId | string) => string {
  const up = new Map<string, string>();
  const find = (x: string): string => { const y = up.get(x); if (!y || y === x) return x; const r = find(y); up.set(x, r); return r; };
  for (const p of board.parts) if (p.kind === "wire") { const a = find(stripOf(p.a)); const b = find(stripOf(p.b)); if (a !== b) up.set(a, b); }
  return (h) => find(h.includes(":") || /^[a-j]\d+$/.test(h) ? stripOf(h) : h);
}
const ofKind = (c: MontageCtx, k: Part["kind"]) => c.board.parts.filter((p) => p.kind === k && !p.dead);
/** Sonde sur le nœud `tipNet`, masse sur T−. */
const scopeOn = (c: MontageCtx, ok: (tipNet: string, net: (h: string) => string) => boolean) => {
  const s = c.scope;
  if (!s?.tip || !s.gnd) return false;
  const net = nets(c.board);
  return net(s.gnd) === net("T-") && ok(net(s.tip), net);
};
const tau = (c: MontageCtx) => {
  // Le condensateur et la résistance qui le charge : un même nœud entre eux.
  const net = nets(c.board);
  let best = 0;
  for (const cap of ofKind(c, "capacitor")) for (const r of ofKind(c, "resistor")) {
    const shared = [net(r.a), net(r.b)].includes(net(cap.a));
    if (shared) best = Math.max(best, (r.ohms ?? 0) * (cap.farads ?? 0));
  }
  return best;
};
/** Le banc remis sous tension avec des interrupteurs ou inverseurs basculés : ce qu'on verrait en les actionnant. */
const bascule = (c: MontageCtx, ids: string[]) => simulate({ ...c.board, power: true, parts: c.board.parts.map((p) => (ids.includes(p.id) ? { ...p, closed: !p.closed } : p)) });
const byRole = (c: MontageCtx, role: NonNullable<Part["role"]>) => c.board.parts.filter((p) => p.role === role && !p.dead);
const lampOn = (sim: BoardState, id?: string) => !!id && !!sim.parts[id]?.lit;
const motorOn = (sim: BoardState, id?: string) => !!id && Math.abs(sim.parts[id]?.voltage ?? 0) >= MOTEUR.demarre;

const GBF = (shape: "sine" | "square", peak: number, freq: number, label: string, offset = 0, ohms = 50): Generator => ({ wave: { shape, peak, freq, offset }, ohms, label });

export const MONTAGES: Montage[] = [
  {
    id: "premiere-led",
    difficulty: "facile",
    title: "Première LED sur breadboard",
    client: "Tes premiers pas sur l'établi",
    brief: "Câble une LED rouge et sa résistance entre les rails du haut. Vise entre 5 et 20 mA, puis mesure la tension aux bornes de la LED pour vérifier qu'elle est passante.",
    tips: [
      "Les 5 trous d'une demi-colonne (a à e, ou f à j) sont reliés entre eux. Survole un trou pour voir avec qui il est relié.",
      "La patte longue de la LED (anode) va côté +. Pose la LED en cliquant d'abord le trou de l'anode, puis celui de la cathode.",
      "Une résistance posée dans une seule demi-colonne est court-circuitée : ses deux pattes sont reliées.",
    ],
    start: [],
    tray: { resistors: [47, 100, 220, 470, 1000, 4700], leds: ["rouge", "vert"] },
    checks: (c) => {
      const lit = litLeds(c)[0];
      const i = lit ? ma(c, lit.id) : 0;
      return [
        { label: "LED allumée", ok: !!lit },
        { label: "Courant entre 5 et 20 mA", ok: i >= 5 && i <= 20 },
        { label: "Résistance non surchargée", ok: !!lit && noOverload(c) },
        {
          label: "Tension de la LED mesurée au voltmètre",
          ok: !!lit && c.log.some((m) => m.mode === "V" && m.power && m.value > 1.7 && m.value < 2.4 && stripOf(m.red) === stripOf(lit.a) && stripOf(m.black) === stripOf(lit.b)),
        },
      ];
    },
    xpPerStar: 50,
  },
  {
    id: "courant",
    difficulty: "moyen",
    title: "Mesurer le courant",
    client: "Contrôle qualité",
    brief: "Le montage est câblé. Mesure le courant qui traverse la LED avec le multimètre en ampèremètre, sans faire fondre son fusible.",
    tips: [
      "Un ampèremètre se branche en série : il faut ouvrir le circuit et faire passer le courant à travers l'appareil.",
      "Retire le fil qui ramène la cathode au rail −, puis pose la sonde rouge côté LED et la noire côté rail.",
      "Posé aux bornes d'un composant ou de la pile, l'ampèremètre fait court-circuit.",
    ],
    start: [
      { id: "s1", kind: "wire", a: "T+:3", b: "a3", wire: "#d33" },
      { id: "s2", kind: "resistor", role: "lampe", rating: 9, ohms: 90, a: "b3", b: "b8" },
      { id: "s4", kind: "wire", a: "d8", b: "T-:9", wire: "#222" },
    ],
    tray: { resistors: [], leds: [] },
    checks: (c) => [
      { label: "Boucle ouverte pour y insérer l'appareil", ok: c.log.some((m) => m.mode === "A") },
      { label: "Courant de l'ampoule mesuré dans la boucle (90 à 110 mA)", ok: c.log.some((m) => m.mode === "A" && m.power && m.value > 88 && m.value < 112) },
    ],
    xpPerStar: 50,
  },
  {
    id: "diviseur",
    difficulty: "moyen",
    title: "Diviseur de tension",
    client: "Atelier capteurs",
    brief: "Un module accepte au plus 3,3 V. À partir de la pile 9 V, fabrique une tension entre 2,8 et 3,2 V avec deux résistances, sans consommer plus de 3 mA.",
    tips: [
      "Vs = U × R2 / (R1 + R2), où R2 est la résistance côté −.",
      "Pour obtenir un tiers de 9 V, il faut R1 ≈ 2 × R2. Cherche deux valeurs E12 qui collent.",
      "Le courant du pont vaut U / (R1 + R2) : prends des kilo-ohms.",
    ],
    start: [],
    tray: { resistors: "E12", leds: [] },
    checks: (c) => [
      {
        label: "Tension de sortie mesurée entre 2,8 et 3,2 V",
        ok: c.log.some((m) => m.mode === "V" && m.power && m.value >= 2.8 && m.value <= 3.2 && stripOf(m.black) === "T-"),
      },
      { label: "Consommation du pont sous 3 mA", ok: c.board.power && c.sim.sourceCurrent > 0 && c.sim.sourceCurrent < 0.003 },
    ],
    xpPerStar: 60,
  },
  {
    id: "panne",
    difficulty: "difficile",
    title: "Dépannage : une LED reste éteinte",
    client: "Retour client",
    brief: "Deux LED devaient s'allumer en parallèle, chacune avec sa résistance. La verte reste éteinte. Trouve la panne au multimètre, puis répare.",
    tips: [
      "Méthode : alimentation allumée, sonde noire sur le rail −, et suis la tension de proche en proche depuis le +.",
      "Là où la tension disparaît, le circuit est ouvert. Regarde bien dans quelle demi-colonne chaque patte est plantée.",
      "Pour déplacer une pièce : outil « Retirer », puis repose-la.",
    ],
    start: [
      { id: "p1", kind: "wire", a: "T+:5", b: "a5", wire: "#d33" },
      { id: "p2", kind: "resistor", a: "b5", b: "b10", ohms: 470 },
      { id: "p3", kind: "led", a: "c10", b: "c14", color: "rouge" },
      { id: "p4", kind: "wire", a: "d14", b: "T-:14", wire: "#222" },
      { id: "p5", kind: "wire", a: "T+:19", b: "a19", wire: "#d33" },
      { id: "p6", kind: "resistor", a: "b19", b: "b23", ohms: 330 },
      { id: "p7", kind: "led", a: "c24", b: "c27", color: "vert" },
      { id: "p8", kind: "wire", a: "d27", b: "T-:28", wire: "#222" },
    ],
    tray: { resistors: [330, 470], leds: ["vert", "rouge"] },
    checks: (c) => [
      { label: "Panne cherchée au voltmètre", ok: c.log.filter((m) => m.mode === "V" && m.power).length >= 2 },
      { label: "Les deux LED allumées", ok: litLeds(c).length >= 2 },
      { label: "Résistances non surchargées", ok: noOverload(c) },
    ],
    xpPerStar: 60,
  },
  // ——— Faciles ———
  {
    id: "mesure-pile",
    difficulty: "facile",
    title: "Contrôler la pile",
    client: "Avant tout montage",
    brief: "Avant de câbler, on vérifie la source. Mesure la tension de la pile sur les rails du haut, sonde rouge au +, puis inverse les sondes pour voir le signe changer.",
    tips: [
      "Tourne le multimètre sur V⎓, puis pose les sondes dans deux trous des rails T+ et T−.",
      "Une pile 9 V neuve affiche un peu plus de 9 V à vide ; usée, elle descend sous 8 V.",
      "Sondes inversées, le multimètre affiche la même valeur avec un signe moins : rien ne casse.",
    ],
    start: [],
    tray: { resistors: [], leds: [] },
    checks: (c) => [
      { label: "Tension de la pile mesurée, rouge au + (8,5 à 9,2 V)", ok: volt(c, "T+", "T-", 8.5, 9.2) },
      { label: "Sondes inversées : la valeur devient négative", ok: volt(c, "T-", "T+", -9.2, -8.5) },
    ],
    xpPerStar: 40,
  },
  {
    id: "led-verte",
    difficulty: "moyen",
    title: "LED verte à 10 mA",
    client: "Voyant de veille d'un ampli",
    brief: "Câble une LED verte qui consomme entre 9 et 11 mA. Le bac est en vrac : aucune résistance n'est étiquetée, lis leurs anneaux de couleur (ou mesure-les à l'ohmmètre avant de les poser). Prouve ensuite le courant à l'ampèremètre.",
    tips: [
      "Pour 10 mA : (9 − 2,2) / 0,010 ≈ 680 Ω : bleu, gris, marron.",
      "L'ampèremètre se branche en série : ouvre le circuit et mets-le dans la boucle.",
      "La patte longue de la LED va côté +.",
    ],
    start: [],
    tray: { resistors: [220, 330, 470, 680, 1000], leds: ["vert"], hideValues: true },
    checks: (c) => {
      const lit = litLeds(c).find((p) => p.color === "vert");
      const i = lit ? ma(c, lit.id) : 0;
      return [
        { label: "LED verte allumée", ok: !!lit },
        { label: "Courant entre 9 et 11 mA", ok: i >= 9 && i <= 11 },
        { label: "Courant prouvé à l'ampèremètre (9 à 11 mA)", ok: c.log.some((m) => m.mode === "A" && m.power && m.value >= 9 && m.value <= 11) },
        { label: "Aucune LED grillée", ok: noDead(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "led-bleue",
    difficulty: "moyen",
    title: "LED bleue bien vive",
    client: "Enseigne d'un bar à jeux",
    brief: "Une LED bleue a un seuil plus haut, environ 3 V. Fais-la briller entre 17 et 22 mA, sans faire chauffer sa résistance au-delà de 0,25 W. Une seule valeur du bac convient seule : à toi de voir s'il faut en associer deux.",
    tips: [
      "R = (9 − 3) / 0,020 = 300 Ω. Aucune résistance du bac ne vaut 300 Ω.",
      "Deux résistances en série s'additionnent ; en parallèle, R = R1 × R2 / (R1 + R2).",
      "Vérifie la puissance de chaque résistance : P = R × I².",
    ],
    start: [],
    tray: { resistors: [100, 220, 470, 1000], leds: ["bleu"] },
    checks: (c) => {
      const lit = litLeds(c).find((p) => p.color === "bleu");
      const i = lit ? ma(c, lit.id) : 0;
      return [
        { label: "LED bleue allumée", ok: !!lit },
        { label: "Courant entre 17 et 22 mA", ok: i >= 17 && i <= 22 },
        { label: "Aucune résistance surchargée", ok: !!lit && noOverload(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "ohmmetre",
    difficulty: "facile",
    title: "Lire deux résistances",
    client: "Tri du bac à composants",
    brief: "Deux résistances sont plantées sur la breadboard, hors tension. Mesure chacune à l'ohmmètre pour vérifier qu'elle correspond à ses anneaux.",
    tips: [
      "Tourne le multimètre sur Ω. La pile doit rester coupée : sous tension, la mesure est faussée.",
      "Pose une sonde dans la demi-colonne de chaque patte.",
      "La tolérance est de 5 % : 4,7 kΩ peut afficher entre 4,47 et 4,94 kΩ.",
    ],
    start: [
      { id: "o1", kind: "resistor", a: "b4", b: "b9", ohms: 4700 },
      { id: "o2", kind: "resistor", a: "h14", b: "h20", ohms: 330 },
    ],
    tray: { resistors: [], leds: [] },
    checks: (c) => {
      const ohm = (id: string, v: number) => {
        const p = part(c, id);
        return !!p && c.log.some((m) => m.mode === "ohm" && !m.power && across(m, stripOf(p.a), stripOf(p.b), true) && Math.abs(m.value - v) / v < 0.06);
      };
      return [
        { label: "Première résistance mesurée hors tension (4,7 kΩ)", ok: ohm("o1", 4700) },
        { label: "Seconde résistance mesurée hors tension (330 Ω)", ok: ohm("o2", 330) },
      ];
    },
    xpPerStar: 40,
  },
  // ——— Moyens ———
  {
    id: "deux-serie",
    difficulty: "moyen",
    title: "Deux LED, une résistance",
    client: "Balisage d'une maquette de train",
    brief: "Allume deux LED rouges en série avec une seule résistance, entre 8 et 15 mA. En série, le même courant traverse tout, et les seuils s'additionnent : 9 − 2 × 2 = 5 V restent pour la résistance.",
    tips: [
      "R = 5 / 0,010 = 500 Ω : prends 470 Ω.",
      "En série, la cathode de la première LED va sur l'anode de la seconde, dans la même demi-colonne.",
      "Une seule boucle : pile, résistance, LED, LED, retour au −.",
    ],
    start: [],
    tray: { resistors: [220, 470, 1000], leds: ["rouge", "rouge"] },
    checks: (c) => {
      const lit = litLeds(c);
      const cur = lit.map((p) => ma(c, p.id));
      const series = lit.length >= 2 && Math.abs(cur[0] - cur[1]) < 0.5 && Math.abs(c.sim.sourceCurrent * 1000 - cur[0]) < 0.5;
      return [
        { label: "Deux LED allumées", ok: lit.length >= 2 },
        { label: "Montées en série : le même courant partout", ok: series },
        { label: "Courant entre 8 et 15 mA", ok: series && cur[0] >= 8 && cur[0] <= 15 },
        { label: "Une seule résistance", ok: c.board.parts.filter((p) => p.kind === "resistor").length === 1 },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "parallele",
    difficulty: "moyen",
    title: "Deux voyants en parallèle",
    client: "Tableau de bord d'un kart",
    brief: "Une LED rouge et une LED jaune, chacune avec sa propre résistance, en parallèle sur la pile. Chacune entre 8 et 20 mA.",
    tips: [
      "En parallèle, chaque branche voit les 9 V : on calcule chaque résistance comme si l'autre n'existait pas.",
      "Ne mets pas une seule résistance pour deux LED en parallèle : la plus basse en seuil prendrait tout le courant.",
      "Rouge : (9 − 2) / 0,012 ≈ 580 Ω, jaune : (9 − 2,1) / 0,012 ≈ 575 Ω.",
    ],
    start: [],
    tray: { resistors: [100, 220, 330, 470, 680, 1000, 2200], leds: ["rouge", "jaune", "vert"] },
    checks: (c) => {
      const r = litLeds(c).find((p) => p.color === "rouge"), y = litLeds(c).find((p) => p.color === "jaune");
      const ok = (p?: Part) => !!p && ma(c, p.id) >= 8 && ma(c, p.id) <= 20;
      return [
        { label: "LED rouge entre 8 et 20 mA", ok: ok(r) },
        { label: "LED jaune entre 8 et 20 mA", ok: ok(y) },
        { label: "Deux résistances, une par branche", ok: c.board.parts.filter((p) => p.kind === "resistor").length >= 2 },
        { label: "Rien ne chauffe", ok: noOverload(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "mailles",
    difficulty: "facile",
    title: "Vérifier la loi des mailles",
    client: "TP de physique",
    brief: "Le montage est câblé. Mesure la tension aux bornes de la résistance, puis celle de la LED. Leur somme doit retrouver la tension de la pile.",
    tips: [
      "Le voltmètre se branche en parallèle : une sonde de chaque côté du composant, sans rien débrancher.",
      "Sonde rouge du côté du +, pour lire une valeur positive.",
      "U pile = U R + U LED : c'est la loi des mailles.",
    ],
    start: [
      { id: "l1", kind: "wire", a: "T+:4", b: "a4", wire: "#d33" },
      { id: "l2", kind: "resistor", a: "b4", b: "b9", ohms: 1000 },
      { id: "l3", kind: "resistor", a: "c9", b: "c13", ohms: 2200 },
      { id: "l4", kind: "wire", a: "d13", b: "T-:13", wire: "#222" },
    ],
    tray: { resistors: [1000, 2200], leds: [] },
    checks: (c) => {
      const r = part(c, "l2"), d = part(c, "l3");
      return [
        { label: "Tension de la pile mesurée", ok: volt(c, "T+", "T-", 8.5, 9.2) },
        { label: "Tension de la résistance de 1 kΩ mesurée (2,6 à 3 V)", ok: !!r && volt(c, stripOf(r.a), stripOf(r.b), 2.6, 3) },
        { label: "Tension de la résistance de 2,2 kΩ mesurée (5,9 à 6,5 V)", ok: !!d && volt(c, stripOf(d.a), stripOf(d.b), 5.9, 6.5) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "rails-bas",
    difficulty: "moyen",
    title: "Alimenter le bas de la plaque",
    client: "Préparer un grand montage",
    brief: "Les rails du bas ne sont pas alimentés. Relie-les à ceux du haut, vérifie 9 V entre B+ et B−, puis allume une LED rouge câblée sur la moitié basse de la plaque.",
    tips: [
      "Deux fils : T+ vers B+ et T− vers B−. Surtout pas T+ vers B− : court-circuit.",
      "La moitié basse, ce sont les rangées f à j.",
      "Une LED rouge avec 470 Ω fait environ 15 mA.",
    ],
    start: [],
    tray: { resistors: [470, 1000], leds: ["rouge"] },
    checks: (c) => {
      const low = (h: string) => /^(B[+-]|L\d+)$/.test(stripOf(h));
      const lit = litLeds(c).find((p) => low(p.a) && low(p.b));
      return [
        { label: "9 V mesurés entre B+ et B−", ok: volt(c, "B+", "B-", 8.5, 9.2) },
        { label: "Une LED allumée sur la moitié basse", ok: !!lit },
        { label: "Courant de la LED sous 20 mA", ok: !!lit && ma(c, lit.id) <= 20 },
      ];
    },
    xpPerStar: 60,
  },
  // ——— Difficiles ———
  {
    id: "noeuds",
    difficulty: "moyen",
    title: "Vérifier la loi des nœuds",
    client: "TP de physique",
    brief: "Deux branches en parallèle sont câblées. Mesure le courant total fourni par la pile, puis celui d'une branche. Le total est la somme des branches. Remets tout en ordre à la fin.",
    tips: [
      "Pour le total : retire le fil rouge qui part du rail +, et insère l'ampèremètre à sa place.",
      "Pour une branche : ouvre cette branche seulement, par exemple en retirant le fil noir qui la ramène au −.",
      "Ne pose jamais l'ampèremètre aux bornes de la pile : fusible fondu.",
    ],
    start: [
      { id: "n1", kind: "wire", a: "T+:2", b: "a2", wire: "#d33" },
      { id: "n2", kind: "resistor", a: "b2", b: "b7", ohms: 470 },
      { id: "n4", kind: "wire", a: "d7", b: "T-:7", wire: "#222" },
      { id: "n5", kind: "resistor", a: "e2", b: "f16", ohms: 1000 },
      { id: "n7", kind: "wire", a: "h16", b: "T-:16", wire: "#222" },
    ],
    tray: { resistors: [470, 1000], leds: [] },
    checks: (c) => {
      const amps = c.log.filter((m) => m.mode === "A" && m.power);
      return [
        { label: "Courant total mesuré (26 à 30 mA)", ok: amps.some((m) => m.value >= 26 && m.value <= 30) },
        { label: "Courant d'une branche mesuré (environ 19 mA ou 9 mA)", ok: amps.some((m) => (m.value >= 18 && m.value <= 20.5) || (m.value >= 8.4 && m.value <= 9.6)) },
        { label: "Montage remis en état : les deux branches sont alimentées", ok: c.board.power && c.sim.sourceCurrent >= 0.026 && c.sim.sourceCurrent <= 0.030 },
      ];
    },
    xpPerStar: 90,
  },
  {
    id: "led-inversee",
    difficulty: "difficile",
    title: "Dépannage : le voyant muet",
    client: "Retour SAV",
    brief: "Ce voyant ne s'allume pas, alors que la pile est bonne. Cherche la panne au voltmètre, puis répare sans rien griller.",
    tips: [
      "Une LED bloquée garde presque toute la tension de la pile à ses bornes.",
      "Une LED a un sens : anode (patte longue) côté +, cathode côté −.",
      "Retire la LED à la pince, puis repose-la dans le bon sens.",
    ],
    start: [
      { id: "i1", kind: "wire", a: "T+:8", b: "a8", wire: "#d33" },
      { id: "i2", kind: "resistor", a: "b8", b: "b13", ohms: 470 },
      { id: "i3", kind: "led", a: "c17", b: "c13", color: "rouge" },
      { id: "i4", kind: "wire", a: "d17", b: "T-:17", wire: "#222" },
    ],
    tray: { resistors: [470], leds: ["rouge"] },
    checks: (c) => [
      { label: "Panne cherchée au voltmètre (au moins deux mesures)", ok: c.log.filter((m) => m.mode === "V" && m.power).length >= 2 },
      { label: "Tension de blocage vue aux bornes de la LED (plus de 8 V)", ok: c.log.some((m) => m.mode === "V" && m.power && Math.abs(m.value) > 8 && !across(m, "T+", "T-", true)) },
      { label: "Voyant allumé, sous 20 mA", ok: litLeds(c).some((p) => ma(c, p.id) <= 20) },
    ],
    xpPerStar: 90,
  },
  {
    id: "resistance-court",
    difficulty: "difficile",
    title: "Contrôle avant mise sous tension",
    client: "Carte d'un apprenti",
    brief: "Un apprenti a câblé ce voyant. Avant d'allumer, contrôle-le à l'ohmmètre : un défaut grillerait la LED. Trouve-le, corrige, puis mets sous tension.",
    tips: [
      "Pile coupée, ohmmètre aux bornes de la résistance : tu dois lire sa valeur.",
      "Si tu lis presque 0 Ω, quelque chose la court-circuite. Regarde bien tous les fils.",
      "Ne mets la pile en marche qu'une fois le défaut corrigé.",
    ],
    start: [
      { id: "c1", kind: "wire", a: "T+:3", b: "a3", wire: "#d33" },
      { id: "c2", kind: "resistor", a: "b3", b: "b9", ohms: 1000 },
      { id: "c3", kind: "wire", a: "c3", b: "c9", wire: "#e8a317" },
      { id: "c4", kind: "led", a: "d9", b: "d14", color: "jaune" },
      { id: "c5", kind: "wire", a: "e14", b: "T-:14", wire: "#222" },
    ],
    tray: { resistors: [1000], leds: ["jaune"] },
    checks: (c) => [
      { label: "Court-circuit repéré à l'ohmmètre, hors tension (moins de 10 Ω)", ok: c.log.some((m) => m.mode === "ohm" && !m.power && m.value < 10 && across(m, "H3", "H9", true)) },
      { label: "Voyant allumé entre 5 et 10 mA", ok: litLeds(c).some((p) => ma(c, p.id) >= 5 && ma(c, p.id) <= 10) },
      { label: "Aucune LED grillée sur la plaque", ok: noDead(c) },
    ],
    xpPerStar: 90,
  },
  {
    id: "trois-led",
    difficulty: "difficile",
    title: "Feu tricolore de maquette",
    client: "Club de modélisme",
    brief: "Rouge, jaune et vert allumés ensemble, chacun au moins 4 mA, mais la pile ne doit pas fournir plus de 25 mA en tout pour durer le week-end.",
    tips: [
      "Trois branches en parallèle : le courant de la pile est la somme des trois.",
      "25 mA pour trois, c'est environ 8 mA chacune : R ≈ (9 − 2) / 0,008 ≈ 870 Ω.",
      "Vérifie le total avec la fiche : elle affiche ce que débite la pile.",
    ],
    start: [],
    tray: { resistors: [220, 330, 470, 680, 1000, 1500, 2200, 4700], leds: ["rouge", "jaune", "vert", "blanc"] },
    checks: (c) => {
      const lit = litLeds(c);
      const colors = new Set(lit.map((p) => p.color));
      return [
        { label: "Rouge, jaune et vert allumées", ok: colors.size >= 3 },
        { label: "Chaque LED à 4 mA au moins", ok: colors.size >= 3 && lit.every((p) => ma(c, p.id) >= 4) },
        { label: "La pile fournit 25 mA au plus", ok: colors.size >= 3 && c.sim.sourceCurrent <= 0.025 },
      ];
    },
    xpPerStar: 90,
  },
  {
    id: "blanches-serie",
    difficulty: "difficile",
    title: "Deux LED blanches sur 9 V",
    client: "Liseuse de chevet",
    brief: "Deux LED blanches en série sur la pile 9 V, entre 10 et 20 mA. Leurs seuils de 3 V chacune ne laissent que 3 V à la résistance : le calcul doit être juste.",
    tips: [
      "R = (9 − 3 − 3) / 0,015 = 200 Ω : prends 220 Ω.",
      "Avec 100 Ω, le courant dépasse 25 mA ; avec 470 Ω, il tombe sous 7 mA.",
      "Une erreur de câblage en série éteint les deux : contrôle au voltmètre si rien ne s'allume.",
    ],
    start: [],
    tray: { resistors: [100, 220, 470], leds: ["blanc", "blanc"] },
    checks: (c) => {
      const lit = litLeds(c).filter((p) => p.color === "blanc");
      const cur = lit.map((p) => ma(c, p.id));
      const series = lit.length >= 2 && Math.abs(cur[0] - cur[1]) < 0.5;
      return [
        { label: "Deux LED blanches allumées", ok: lit.length >= 2 },
        { label: "En série", ok: series },
        { label: "Courant entre 10 et 20 mA", ok: series && cur[0] >= 10 && cur[0] <= 20 },
      ];
    },
    xpPerStar: 90,
  },
  // ——— v2.5 : une épreuve sur table pour les notions des chapitres 7 à 13 ———
  {
    id: "code-couleur",
    difficulty: "facile",
    chapitre: 10,
    title: "Lire le code couleur",
    client: "Le bac sans étiquettes",
    brief: "Les étiquettes du bac se sont décollées. Choisis la résistance au seul code couleur pour qu'une LED rouge sur 9 V tire entre 8 et 13 mA.",
    tips: [
      "Calcule d'abord : R = (9 − 2) / 0,010 ≈ 700 Ω. Cherche la valeur E12 la plus proche.",
      "680 Ω s'écrit bleu, gris, marron : 6, 8 et un zéro. 470 Ω : jaune, violet, marron. 1 kΩ : marron, noir, rouge.",
      "L'ohmmètre lève le doute : mesure la résistance avant de la poser.",
    ],
    start: [],
    tray: { resistors: [220, 470, 680, 1000, 2200, 4700], leds: ["rouge"], hideValues: true },
    checks: (c) => {
      const lit = litLeds(c);
      return [
        { label: "LED rouge allumée", ok: lit.length > 0 },
        { label: "Courant entre 8 et 13 mA", ok: lit.some((p) => ma(c, p.id) >= 8 && ma(c, p.id) <= 13) },
        { label: "Aucune LED grillée", ok: lit.length > 0 && noDead(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "voyant-radio",
    difficulty: "facile",
    chapitre: 3,
    title: "Le voyant de ta radio",
    client: "Ta radio AM",
    brief: "La façade de ta radio reçoit son voyant de marche : une LED rouge sur la pile 9 V. Avec une LED actuelle, 2 à 10 mA suffisent pour un voyant ; ici, ménage la pile : entre 3 et 8 mA, pas plus.",
    tips: [
      "R = (9 − 2) / 0,005 = 1 400 Ω : 1 kΩ donne 7 mA, 1,5 kΩ environ 4,7 mA. Les deux conviennent.",
      "470 Ω ferait 15 mA : trop pour un voyant à pile. 4,7 kΩ ne donnerait que 1,5 mA : à peine visible.",
      "Une LED est une diode : la patte longue (anode) vers le +.",
    ],
    start: [],
    tray: { resistors: [220, 470, 680, 1000, 1500, 2200, 4700], leds: ["rouge", "vert"] },
    checks: (c) => {
      const lit = litLeds(c);
      return [
        { label: "LED rouge allumée", ok: lit.length > 0 },
        { label: "Courant entre 3 et 8 mA", ok: lit.some((p) => ma(c, p.id) >= 3 && ma(c, p.id) <= 8) },
        { label: "Aucune LED grillée", ok: lit.length > 0 && noDead(c) },
      ];
    },
    xpPerStar: 40,
  },
  {
    id: "gbf-oscillo",
    difficulty: "facile",
    chapitre: 4,
    title: "Premier signal à l'oscilloscope",
    client: "Le labo de physique",
    brief: "La pile est remplacée par un générateur basse fréquence : sinus, 5 V crête, 1 kHz. Charge-le avec une résistance d'au moins 1 kΩ entre les rails du haut, puis visualise la tension à l'oscilloscope.",
    tips: [
      "La pince de masse de l'oscilloscope va toujours sur le − (le rail T−). La pointe de la sonde va sur le point à observer.",
      "Un sinus de 5 V crête va de +5 à −5 V : 10 V crête à crête. Le multimètre en continu affiche presque 0 : c'est la moyenne.",
      "Le GBF a une résistance interne de 50 Ω : sous 1 kΩ, il perd un peu de tension.",
    ],
    start: [],
    tray: { resistors: [100, 470, 1000, 2200, 4700], leds: [] },
    gen: GBF("sine", 5, 1000, "GBF ∿ 1 kHz · 5 V"),
    scope: true,
    checks: (c) => {
      const net = nets(c.board);
      const load = ofKind(c, "resistor").some((r) => (r.ohms ?? 0) >= 1000 && new Set([net(r.a), net(r.b)]).size === 2 && [net(r.a), net(r.b)].every((n) => n === net("T+") || n === net("T-")));
      const pp = c.scope?.stats?.pp ?? 0;
      return [
        { label: "Une charge de 1 kΩ ou plus entre T+ et T−", ok: load },
        { label: "Sonde sur T+, pince de masse sur T−", ok: scopeOn(c, (t, n) => t === n("T+")) },
        { label: "Sinus de 9 à 10,5 V crête à crête à l'écran", ok: load && c.board.power && pp >= 9 && pp <= 10.5 },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "led-clignote",
    difficulty: "moyen",
    chapitre: 4,
    title: "Une LED qui clignote au GBF",
    client: "Balise de chantier",
    brief: "Le GBF sort des créneaux de 0 à 9 V à 2 Hz. Branche une LED rouge et sa résistance pour qu'elle clignote, entre 5 et 20 mA quand elle est allumée.",
    tips: [
      "Un créneau, c'est une pile qu'on allume et éteint : à 2 Hz, la LED s'allume deux fois par seconde.",
      "À l'état haut il y a 9 V, comme la pile : R ≈ (9 − 2) / 0,010.",
      "Laisse tourner : la fiche compte les allumages.",
    ],
    start: [],
    tray: { resistors: [47, 100, 220, 470, 1000, 4700], leds: ["rouge", "jaune"] },
    gen: GBF("square", 4.5, 2, "GBF ⊓ 2 Hz · 0–9 V", 4.5),
    checks: (c) => {
      const high = simulate({ ...c.board, gen: undefined, volts: 9, power: true });
      const on = leds(c).filter((p) => !p.dead).map((p) => high.parts[p.id]?.current ?? 0).filter((i) => i > 0.0005);
      const blinks = c.events?.blinks ?? 0;
      return [
        { label: "La LED clignote (3 allumages au moins)", ok: blinks >= 3 },
        { label: "5 à 20 mA à l'état haut", ok: on.some((i) => i >= 0.005 && i <= 0.02) },
        { label: "Aucune LED grillée", ok: blinks >= 3 && noDead(c) },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "condo-remanence",
    difficulty: "moyen",
    chapitre: 5,
    title: "La LED qui s'éteint doucement",
    client: "Veilleuse de couloir",
    brief: "Quand on coupe la pile, la veilleuse doit s'éteindre doucement au lieu de s'arrêter net. Ajoute un condensateur électrolytique de réserve entre les rails, à côté de la LED et de sa résistance.",
    tips: [
      "Le condensateur se charge sous tension et se vide dans la LED à la coupure : plus C et R sont grands, plus c'est long (τ = R × C).",
      "Un électrolytique a un sens : sa borne + (patte longue) va vers le +. À l'envers, il chauffe et éclate.",
      "Pose-le, mets sous tension, puis coupe et regarde la LED.",
    ],
    start: [],
    tray: { resistors: [470, 1000, 2200], leds: ["rouge"], caps: [100e-9, 10e-6, 100e-6, 1000e-6] },
    checks: (c) => {
      const net = nets(c.board);
      const good = ofKind(c, "capacitor").some((p) => (p.farads ?? 0) >= 1e-6 && net(p.a) === net("T+") && net(p.b) === net("T-"));
      return [
        { label: "Électrolytique entre T+ et T−, + vers le +", ok: good },
        { label: "LED allumée sous tension", ok: (c.events?.blinks ?? 0) >= 1 },
        { label: "Elle reste allumée après la coupure", ok: good && !!c.events?.afterglow },
        { label: "Aucun composant détruit", ok: good && noDead(c) },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "rc-oscillo",
    difficulty: "difficile",
    chapitre: 5,
    title: "Voir la charge d'un condensateur",
    client: "Temporisation d'éclairage",
    brief: "Monte une résistance en série avec un condensateur entre T+ et T−, choisis-les pour une constante de temps entre 0,5 et 3 s, puis observe la courbe de charge à l'oscilloscope au moment où tu mets sous tension.",
    tips: [
      "τ = R × C : 10 kΩ × 100 µF = 1 s. La tension atteint 63 % de 9 V au bout de τ, et presque tout au bout de 5τ.",
      "Pose la pointe sur la borne + du condensateur et la masse sur T− AVANT de mettre sous tension : l'écran défile sur 2 s.",
      "Pour recommencer, retire le condensateur à la pince et pose-en un autre : il arrive déchargé.",
    ],
    start: [],
    tray: { resistors: [470, 1000, 4700, 10000, 22000, 100000], leds: [], caps: [100e-9, 1e-6, 10e-6, 100e-6] },
    scope: true,
    checks: (c) => {
      const t = tau(c);
      return [
        { label: "τ = R × C entre 0,5 et 3 s", ok: t >= 0.5 && t <= 3 },
        { label: "Sonde sur la borne + du condensateur, masse sur T−", ok: scopeOn(c, (tip, net) => ofKind(c, "capacitor").some((p) => net(p.a) === tip && tip !== net("T+"))) },
        { label: "Courbe de charge vue à l'écran", ok: t >= 0.5 && !!c.events?.chargeSeen },
        { label: "Aucun composant détruit", ok: t > 0 && noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "redresseur-oscillo",
    difficulty: "moyen",
    chapitre: 6,
    title: "Redresser et lisser",
    client: "Alimentation d'un vieux poste radio",
    brief: "Le transformateur sort 12 V crête alternatifs à 50 Hz sur les rails du haut. Fabrique une tension continue : une diode, un condensateur de lissage et une charge de 1 kΩ. À l'oscilloscope, plus d'alternance négative et une ondulation sous 1 V.",
    tips: [
      "La diode (bague grise = cathode) ne laisse passer que les alternances positives. Sa sortie va sur une colonne libre, la charge entre cette colonne et T−.",
      "Le condensateur se met en parallèle de la charge, + côté cathode. Ondulation ≈ I / (f × C) : 11 mA / (50 × 100 µF) ≈ 2 V, c'est trop.",
      "Masse de l'oscilloscope sur T−, pointe sur la sortie.",
    ],
    start: [],
    tray: { resistors: [470, 1000, 2200], leds: [], caps: [10e-6, 100e-6, 470e-6, 1000e-6], diodes: true },
    gen: GBF("sine", 12, 50, "Transfo ∿ 50 Hz · 12 V crête", 0, 0.5),
    scope: true,
    checks: (c) => {
      const net = nets(c.board);
      const out = ofKind(c, "diode").map((d) => net(d.b));
      const st = c.scope?.stats;
      const onOut = scopeOn(c, (tip) => out.includes(tip));
      return [
        { label: "Sonde sur la sortie de la diode, masse sur T−", ok: onOut },
        { label: "Tension positive en sortie (moyenne > 5 V)", ok: onOut && !!st && st.mean > 5 },
        { label: "Aucune alternance négative", ok: onOut && !!st && st.min > -0.5 },
        { label: "Ondulation sous 1 V", ok: onOut && !!st && st.mean > 5 && st.pp < 1 },
        { label: "Aucun composant détruit", ok: onOut && noDead(c) },
      ];
    },
    xpPerStar: 90,
  },
  {
    id: "passe-bas-oscillo",
    difficulty: "difficile",
    chapitre: 8,
    title: "Adoucir des créneaux",
    client: "Studio de musique",
    brief: "Le GBF sort des créneaux de 0 à 10 V à 1 kHz. Avec une résistance et un condensateur, fais un filtre passe-bas : à l'écran, sur le condensateur, il doit rester entre 0,3 et 4 V crête à crête.",
    tips: [
      "R en série depuis T+, puis C entre la sortie et T− : le condensateur n'a pas le temps de suivre les fronts.",
      "Fréquence de coupure fc = 1 / (2π R C). Pour adoucir fort un signal de 1 kHz, vise fc nettement plus bas, vers 100 Hz.",
      "Trop de filtrage écrase tout : sous 0,3 V, on ne voit plus le signal.",
    ],
    start: [],
    tray: { resistors: [100, 1000, 4700, 10000, 47000], leds: [], caps: [1e-9, 10e-9, 100e-9, 470e-9, 1e-6] },
    gen: GBF("square", 5, 1000, "GBF ⊓ 1 kHz · 0–10 V", 5),
    scope: true,
    checks: (c) => {
      const st = c.scope?.stats;
      const onC = scopeOn(c, (tip, net) => tip !== net("T+") && ofKind(c, "capacitor").some((p) => net(p.a) === tip || net(p.b) === tip));
      return [
        { label: "Sonde sur le condensateur, masse sur T−", ok: onC },
        { label: "Moins de 4 V crête à crête", ok: onC && !!st && st.pp < 4 },
        { label: "Le signal passe encore (0,3 V ou plus)", ok: onC && !!st && st.pp >= 0.3 && st.mean > 3 },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "bobine-oscillo",
    difficulty: "moyen",
    chapitre: 7,
    title: "La bobine freine le courant",
    client: "Radio-club",
    brief: "Le GBF sort des créneaux de 0 à 10 V à 500 Hz. Mets la bobine de 100 mH en série avec une résistance, bobine côté T+, résistance côté T−. À l'oscilloscope, sur la résistance, le courant doit monter en douceur : constante de temps τ = L / R(total) entre 0,15 et 0,3 ms. Attention, R(total) compte aussi le fil de la bobine (200 Ω) et le GBF (50 Ω).",
    tips: [
      "Une bobine s'oppose aux variations de courant : le courant monte en exponentielle, avec τ = L / R.",
      "La tension sur la résistance est l'image du courant (U = R × I) : c'est elle qu'on regarde.",
      "R(total) = R + 200 Ω + 50 Ω. Pour τ = 0,2 ms avec 0,1 H, il faut 500 Ω au total.",
    ],
    start: [],
    tray: { resistors: [47, 220, 1000, 4700], leds: [], inductors: [0.1] },
    gen: GBF("square", 5, 500, "GBF ⊓ 500 Hz · 0–10 V", 5),
    scope: true,
    checks: (c) => {
      const net = nets(c.board);
      const st = c.scope?.stats;
      const pairs = ofKind(c, "inductor").flatMap((l) => ofKind(c, "resistor").filter((r) => [net(r.a), net(r.b)].some((x) => x !== net("T-") && x !== net("T+") && (x === net(l.a) || x === net(l.b)))).map((r) => ({ l, r })));
      const serie = pairs.find(({ l, r }) => [net(l.a), net(l.b)].includes(net("T+")) && [net(r.a), net(r.b)].includes(net("T-")));
      const t = serie ? (serie.l.henries ?? 0) / ((serie.r.ohms ?? 0) + bobineOhms(serie.l.henries ?? 0) + 50) : 0;
      const onR = !!serie && scopeOn(c, (tip, n) => tip !== n("T-") && [n(serie.r.a), n(serie.r.b)].includes(tip));
      return [
        { label: "Bobine depuis T+, puis résistance vers T−", ok: !!serie },
        { label: `τ = L / R entre 0,15 et 0,3 ms${serie ? ` (${(t * 1000).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ms)` : ""}`, ok: t >= 0.15e-3 && t <= 0.3e-3 },
        { label: "Sonde sur la résistance, masse sur T−", ok: onR },
        { label: "Le courant atteint son palier (3 V ou plus à l'écran)", ok: onR && !!st && st.pp >= 3 },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "accord-etabli",
    difficulty: "difficile",
    chapitre: 9,
    title: "Accorder la radio sur l'établi",
    client: "Radio-club",
    brief: "Le GBF joue l'antenne : deux stations à la fois, Radio Labo à 2 kHz et Radio Ondine à 5 kHz (à l'échelle de l'établi). Monte le circuit d'accord : une résistance d'antenne depuis T+, puis la bobine de 100 mH et un condensateur en parallèle jusqu'à T−. Accorde-le sur Radio Labo : à l'oscilloscope, sur le circuit LC, elle doit sortir au moins 4 fois plus fort que Radio Ondine, avec 1 V crête à crête au moins.",
    tips: [
      "f0 = 1 / (2π √(L C)) : avec L = 0,1 H, cherche C pour f0 ≈ 2 kHz.",
      "La résistance d'antenne règle la finesse du pic : trop faible, le circuit est écrasé et laisse tout passer ; trop forte, il ne reste presque plus de signal.",
      "La fiche mesure l'accord station par station : elle coupe une station, puis l'autre, et compare.",
    ],
    start: [],
    tray: { resistors: [1000, 10000, 47000], leds: [], caps: [22e-9, 68e-9, 220e-9], inductors: [0.1] },
    gen: { wave: { shape: "sine", peak: 4, freq: 2000, others: [{ shape: "sine", peak: 4, freq: 5000 }] }, ohms: 50, label: "Antenne · Labo 2 kHz + Lingua 5 kHz" },
    scope: true,
    checks: (c) => {
      const net = nets(c.board);
      const tank = ofKind(c, "inductor").flatMap((l) => ofKind(c, "capacitor").filter((k) => new Set([net(l.a), net(l.b), net(k.a), net(k.b)]).size === 2 && [net(k.a), net(k.b)].includes(net(l.a)) && [net(k.a), net(k.b)].includes(net(l.b))).map((k) => ({ l, k })))[0];
      const haut = tank ? [net(tank.l.a), net(tank.l.b)].find((x) => x !== net("T-")) : undefined;
      const lc = !!tank && [net(tank.l.a), net(tank.l.b)].includes(net("T-"));
      const ant = lc ? ofKind(c, "resistor").find((r) => [net(r.a), net(r.b)].includes(net("T+")) && [net(r.a), net(r.b)].includes(haut!)) : undefined;
      const onLC = lc && scopeOn(c, (tip) => tip === haut);
      const sel = lc && ant && onLC ? selectivite(c.board, c.scope!.tip!, c.scope!.gnd!) : null;
      return [
        { label: "Bobine et condensateur en parallèle, jusqu'à T−", ok: lc },
        { label: "Une résistance d'antenne entre T+ et le circuit LC", ok: !!ant },
        { label: "Sonde sur le circuit LC, masse sur T−", ok: onLC },
        { label: `Radio Labo au moins 4 fois plus forte que Radio Ondine${sel ? ` (× ${sel.ratio.toLocaleString("fr-FR", { maximumFractionDigits: 1 })})` : ""}`, ok: !!sel && sel.ratio >= 4 },
        { label: `Radio Labo : 1 V crête à crête au moins${sel ? ` (${sel.labo.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V)` : ""}`, ok: !!sel && sel.labo >= 1 },
      ];
    },
    xpPerStar: 100,
  },
  // ——— v4.5 : montages qui équilibrent les sections ———
  {
    id: "attenuateur-oscillo", difficulty: "moyen", chapitre: 4,
    title: "Atténuer de 14 dB", client: "Radio-club",
    brief: "Le GBF sort un sinus de 10 V crête à crête à 1 kHz. Avec deux résistances, divise-le par 5 (−14 dB) : à l'oscilloscope, entre 1,9 et 2,2 V crête à crête. Le GBF ne doit pas débiter plus de 1 mA crête : la somme des deux résistances dépasse 5 kΩ.",
    tips: ["Vs / Ve = R2 / (R1 + R2) = 1/5 : R1 vaut quatre fois R2.", "−14 dB, c'est 20 × log(1/5).", "La sonde va sur le point milieu, la pince de masse sur T−."],
    start: [],
    tray: { resistors: [1000, 2200, 3300, 4700, 8200, 10000], leds: [] },
    gen: GBF("sine", 5, 1000, "GBF ∿ 1 kHz · 10 V cc"),
    scope: true,
    checks: (c) => {
      const st = c.scope?.stats;
      const net = nets(c.board);
      const onMid = scopeOn(c, (tip) => tip !== net("T+") && ofKind(c, "resistor").filter((r) => [net(r.a), net(r.b)].includes(tip)).length >= 2);
      const total = ofKind(c, "resistor").reduce((a, r) => a + (r.ohms ?? 0), 0);
      return [
        { label: "Sonde sur le point milieu du diviseur, masse sur T−", ok: onMid },
        { label: "Entre 1,9 et 2,2 V crête à crête (−14 dB)", ok: onMid && !!st && st.pp >= 1.9 && st.pp <= 2.2 },
        { label: "Le GBF débite 1 mA crête au plus (plus de 5 kΩ en tout)", ok: onMid && total >= 5000 },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "derivateur-oscillo", difficulty: "moyen", chapitre: 5,
    title: "Des créneaux aux pics", client: "Radio-club",
    brief: "Le GBF sort des créneaux de 0 à 10 V à 500 Hz. Monte un dérivateur RC : le condensateur en série depuis T+, la résistance vers T−. Sur la résistance, l'écran doit montrer un pic à chaque front, avec τ = RC entre 0,05 et 0,2 ms.",
    tips: ["Un dérivateur ne laisse passer que les variations : un pic positif au front montant, négatif au front descendant.", "τ doit être bien plus court que la demi-période (1 ms), sinon on revoit le créneau.", "Trop court, le pic devient trop fin pour l'écran."],
    start: [],
    tray: { resistors: [1000, 10000, 100000], leds: [], caps: [10e-9, 100e-9, 1e-6] },
    gen: GBF("square", 5, 500, "GBF ⊓ 500 Hz · 0–10 V", 5),
    scope: true,
    checks: (c) => {
      const st = c.scope?.stats;
      const net = nets(c.board);
      const t = Math.max(0, ...ofKind(c, "capacitor").flatMap((k) => ofKind(c, "resistor").filter((r) => [net(k.a), net(k.b)].some((x) => x !== net("T+") && x !== net("T-") && [net(r.a), net(r.b)].includes(x))).map((r) => (r.ohms ?? 0) * (k.farads ?? 0))));
      const onR = scopeOn(c, (tip) => tip !== net("T+") && ofKind(c, "capacitor").some((k) => [net(k.a), net(k.b)].includes(tip)) && ofKind(c, "resistor").some((r) => [net(r.a), net(r.b)].includes(tip) && [net(r.a), net(r.b)].includes(net("T-"))));
      return [
        { label: "Sonde entre le condensateur et la résistance, masse sur T−", ok: onR },
        { label: `τ = RC entre 0,05 et 0,2 ms${t ? ` (${(t * 1000).toLocaleString("fr-FR", { maximumFractionDigits: 3 })} ms)` : ""}`, ok: t >= 0.05e-3 && t <= 0.2e-3 },
        { label: "Des pics dans les deux sens (12 V crête à crête ou plus, centrés sur 0)", ok: onR && !!st && st.pp >= 12 && Math.abs(st.mean) < 1 },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "bobine-continu", difficulty: "facile", chapitre: 7,
    title: "Une bobine en continu", client: "Radio-club",
    brief: "En continu, une bobine n'est qu'un long fil. Mesure d'abord la résistance de la bobine de 100 mH à l'ohmmètre, hors tension. Puis monte-la en série avec une LED rouge et une résistance sur la pile 9 V : la LED doit passer entre 8 et 15 mA, en comptant le fil de la bobine.",
    tips: ["Le fil de la bobine fait environ 200 Ω : il compte dans la loi d'Ohm.", "I = (9 − 2) / (R + 200).", "Mesure la bobine seule, avant de la brancher, ou hors tension."],
    start: [],
    tray: { resistors: [100, 220, 470, 1000], leds: ["rouge", "vert"], inductors: [0.01, 0.1] },
    checks: (c) => {
      const net = nets(c.board);
      const lit = litLeds(c).find((p) => p.color === "rouge");
      const i = lit ? ma(c, lit.id) : 0;
      const l = ofKind(c, "inductor")[0];
      const mes = !!l && c.log.some((m) => m.mode === "ohm" && !m.power && m.value >= 150 && m.value <= 250 && [net(m.red), net(m.black)].sort().join() === [net(l.a), net(l.b)].sort().join());
      return [
        { label: "Résistance de la bobine mesurée à l'ohmmètre (150 à 250 Ω)", ok: mes },
        { label: "La LED rouge s'allume à travers la bobine", ok: !!lit && !!l && Math.abs(c.sim.parts[l.id]?.current ?? 0) > 0.001 },
        { label: "Courant entre 8 et 15 mA", ok: i >= 8 && i <= 15 },
      ];
    },
    xpPerStar: 40,
  },
  {
    id: "bobine-filtre", difficulty: "difficile", chapitre: 7,
    title: "La bobine qui lisse", client: "Radio-club",
    brief: "Le GBF sort des créneaux de 0 à 10 V à 5 kHz. Bobine de 100 mH en série depuis T+, résistance vers T− : la bobine freine les variations et lisse le courant. Sur la résistance, l'ondulation doit tomber à 2 V crête à crête au plus, avec une moyenne d'au moins 2 V.",
    tips: ["τ = L / R(total) : plus τ est longue devant la demi-période (0,1 ms), plus c'est lisse.", "Mais la moyenne vaut 5 V × R / (R + 250 Ω) : une résistance trop faible ne laisse presque rien.", "Cherche le compromis."],
    start: [],
    tray: { resistors: [100, 220, 330, 470, 1000], leds: [], inductors: [0.1] },
    gen: GBF("square", 5, 5000, "GBF ⊓ 5 kHz · 0–10 V", 5),
    scope: true,
    checks: (c) => {
      const st = c.scope?.stats;
      const net = nets(c.board);
      const l = ofKind(c, "inductor")[0];
      const serie = !!l && [net(l.a), net(l.b)].includes(net("T+"));
      const onR = serie && scopeOn(c, (tip) => tip !== net("T+") && [net(l.a), net(l.b)].includes(tip) && ofKind(c, "resistor").some((r) => [net(r.a), net(r.b)].includes(tip) && [net(r.a), net(r.b)].includes(net("T-"))));
      return [
        { label: "Bobine depuis T+, résistance vers T−, sonde entre les deux", ok: onR },
        { label: "Ondulation de 2 V crête à crête au plus", ok: onR && !!st && st.pp <= 2 },
        { label: "Moyenne d'au moins 2 V", ok: onR && !!st && st.mean >= 2 },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "zener-etabli", difficulty: "moyen", chapitre: 6,
    title: "Le 5 V stabilisé", client: "Radio-club",
    brief: "Le préampli de ta radio veut 5 V stables, tirés de la pile 9 V. Monte une résistance et la bonne zener : cathode côté +, elle travaille en inverse. Le courant dans la zener doit rester entre 5 et 20 mA, et le voltmètre doit lire entre 4,8 et 5,4 V à ses bornes. Attention, le bac contient plusieurs zeners et une diode ordinaire.",
    tips: ["Une zener se branche à l'envers : la bague noire (cathode) vers le +.", "I = (9 − 5,1) / R.", "Une diode ordinaire à l'envers ne laisse rien passer, et une zener à l'endroit fait une simple diode (0,7 V)."],
    start: [],
    tray: { resistors: [100, 220, 330, 1000, 4700], leds: [], zeners: [3.3, 5.1, 6.8], diodes: true },
    checks: (c) => {
      const net = nets(c.board);
      const z = ofKind(c, "diode").find((d) => d.zener && -(c.sim.parts[d.id]?.current ?? 0) * 1000 >= 5 && -(c.sim.parts[d.id]?.current ?? 0) * 1000 <= 20);
      return [
        { label: "Une zener en inverse, traversée par 5 à 20 mA", ok: !!z && c.board.power },
        { label: "Voltmètre aux bornes de la zener : 4,8 à 5,4 V, sous tension", ok: !!z && c.log.some((m) => m.mode === "V" && m.power && Math.abs(m.value) >= 4.8 && Math.abs(m.value) <= 5.4 && [net(m.red), net(m.black)].sort().join() === [net(z.a), net(z.b)].sort().join()) },
        { label: "Aucune résistance surchargée", ok: noOverload(c) && noDead(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "ecreteur-etabli", difficulty: "difficile", chapitre: 6,
    title: "L'écrêteur à diodes", client: "Radio-club",
    brief: "Le GBF sort un sinus de 10 V crête à crête à 1 kHz : trop fort pour l'entrée de la radio. Écrête-le symétriquement à environ ± 0,7 V avec une résistance série et deux diodes tête-bêche vers T−. À l'écran, entre 1,1 et 1,8 V crête à crête, centré sur 0, sans griller de diode (30 mA au plus).",
    tips: ["Chaque diode conduit dans un sens au-delà de 0,7 V : deux diodes tête-bêche limitent les deux alternances.", "La résistance série limite le courant dans les diodes : (5 − 0,7) / R.", "Pointe sur le point commun résistance-diodes."],
    start: [],
    tray: { resistors: [47, 470, 1000, 10000], leds: [], zeners: [3.3, 5.1], extras: ["schottky"], diodes: true },
    gen: GBF("sine", 5, 1000, "GBF ∿ 1 kHz · 10 V cc"),
    scope: true,
    checks: (c) => {
      const st = c.scope?.stats;
      const net = nets(c.board);
      const ds = ofKind(c, "diode").filter((d) => !d.zener);
      const tete = ds.some((d) => ds.some((e) => e !== d && net(d.a) === net(e.b) && net(d.b) === net(e.a)));
      const on = tete && scopeOn(c, (tip) => tip !== net("T+") && ds.some((d) => [net(d.a), net(d.b)].includes(tip)));
      return [
        { label: "Deux diodes tête-bêche", ok: tete },
        { label: "Sonde sur les diodes, masse sur T−", ok: on },
        { label: "Entre 1,1 et 1,8 V crête à crête, centré sur 0", ok: on && !!st && st.pp >= 1.1 && st.pp <= 1.8 && Math.abs(st.mean) < 0.2 },
        { label: "Aucune diode grillée", ok: noDead(c) && ds.length >= 2 },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "passe-haut-oscillo", difficulty: "moyen", chapitre: 8,
    title: "Le condensateur de liaison", client: "Radio-club",
    brief: "Le préampli sort un sinus de 4 V crête à crête à 1 kHz, posé sur 5 V de continu. Le haut-parleur ne veut que l'alternatif. Un condensateur en série depuis T+, une résistance vers T− : à l'écran, la moyenne doit tomber sous 0,3 V et au moins 3,6 V crête à crête doivent passer.",
    tips: ["Le condensateur bloque le continu et laisse passer l'alternatif au-dessus de fc = 1 / (2π R C).", "Pour garder 90 % à 1 kHz, place fc vers 500 Hz ou plus bas.", "Un électrolytique se pose + côté T+ (c'est là que le continu est le plus haut)."],
    start: [],
    tray: { resistors: [1000, 10000, 100000], leds: [], caps: [1e-9, 10e-9, 100e-9, 1e-6] },
    gen: GBF("sine", 2, 1000, "Préampli · 1 kHz + 5 V continu", 5),
    scope: true,
    checks: (c) => {
      const st = c.scope?.stats;
      const net = nets(c.board);
      const on = scopeOn(c, (tip) => tip !== net("T+") && ofKind(c, "capacitor").some((k) => [net(k.a), net(k.b)].includes(tip)) && ofKind(c, "capacitor").some((k) => [net(k.a), net(k.b)].includes(net("T+"))));
      return [
        { label: "Condensateur en série depuis T+, sonde après lui, masse sur T−", ok: on },
        { label: "Moyenne sous 0,3 V (le continu est bloqué)", ok: on && !!st && Math.abs(st.mean) < 0.3 },
        { label: "Au moins 3,6 V crête à crête (90 % du signal)", ok: on && !!st && st.pp >= 3.6 },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "coude-3db", difficulty: "difficile", chapitre: 8,
    title: "Trouver −3 dB", client: "Radio-club",
    brief: "Le GBF sort un sinus de 10 V crête à crête à 1 kHz. Monte un passe-bas RC dont la fréquence de coupure tombe sur 1 kHz : à l'écran, sur le condensateur, le signal doit valoir 70 % de l'entrée, entre 6,6 et 7,6 V crête à crête.",
    tips: ["À la coupure, il reste 1/√2 ≈ 0,707 de l'amplitude : −3 dB.", "fc = 1 / (2π R C) = 1 kHz, donc R C ≈ 0,16 ms.", "Plusieurs couples du bac conviennent, à toi d'en trouver un."],
    start: [],
    tray: { resistors: [1000, 1500, 2200, 3300, 4700], leds: [], caps: [22e-9, 47e-9, 68e-9, 100e-9, 150e-9] },
    gen: GBF("sine", 5, 1000, "GBF ∿ 1 kHz · 10 V cc"),
    scope: true,
    checks: (c) => {
      const st = c.scope?.stats;
      const net = nets(c.board);
      const on = scopeOn(c, (tip) => tip !== net("T+") && ofKind(c, "capacitor").some((k) => [net(k.a), net(k.b)].includes(tip) && [net(k.a), net(k.b)].includes(net("T-"))));
      return [
        { label: "Sonde sur le condensateur, masse sur T−", ok: on },
        { label: "Entre 6,6 et 7,6 V crête à crête (−3 dB)", ok: on && !!st && st.pp >= 6.6 && st.pp <= 7.6 },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "detecteur-etabli", difficulty: "difficile", chapitre: 9,
    title: "Le détecteur sur l'établi", client: "Radio-club",
    brief: "Le GBF joue une station déjà accordée : une porteuse à 5 kHz modulée par un son à 100 Hz. Monte le détecteur : la diode depuis T+, puis R et C en parallèle vers T−. Il doit suivre l'enveloppe sans garder la porteuse : τ = RC entre 0,4 et 2 ms, et une sortie d'au moins 1,5 V en moyenne.",
    tips: ["La diode garde les crêtes positives, le condensateur les retient, la résistance le vide.", "τ ≫ une période de porteuse (0,2 ms), τ ≪ une période du son (10 ms).", "Pointe de l'oscilloscope sur la cathode de la diode."],
    start: [],
    tray: { resistors: [1000, 10000, 100000], leds: [], caps: [10e-9, 100e-9, 1e-6], extras: ["ecouteur:2000", "ecouteur:32"], diodes: true },
    gen: { wave: { shape: "sine", peak: 4, freq: 5000, am: { freq: 100, depth: 0.5 } }, ohms: 50, label: "Station accordée · 5 kHz modulée à 100 Hz" },
    scope: true,
    checks: (c) => {
      const st = c.scope?.stats;
      const net = nets(c.board);
      const d = ofKind(c, "diode").find((x) => !x.zener && net(x.a) === net("T+"));
      const t = tau(c);
      const on = !!d && scopeOn(c, (tip) => tip === net(d.b));
      return [
        { label: "Diode depuis T+ (anode côté T+)", ok: !!d },
        { label: `τ = RC entre 0,4 et 2 ms${t ? ` (${(t * 1000).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ms)` : ""}`, ok: t >= 0.4e-3 && t <= 2e-3 },
        { label: "Sonde sur la sortie du détecteur, masse sur T−", ok: on },
        { label: "Sortie d'au moins 1,5 V en moyenne", ok: on && !!st && st.mean >= 1.5 },
      ];
    },
    xpPerStar: 100,
  },
  // ——— v4.6 : les composants passifs du cours sur l'établi ———
  {
    id: "testeur-pile", difficulty: "moyen", chapitre: 2,
    title: "Le testeur de pile", client: "Radio-club · tiroir à piles",
    radio: "Une pile du tiroir affiche 9 V au voltmètre. Bonne pour la radio ? Pas si vite : une pile fatiguée garde sa tension à vide et s'écroule dès qu'elle débite. Le club veut un verdict chiffré.",
    brief: "Mesure la pile à vide, puis sur une charge qui imite la radio (entre 20 et 30 mA). Mesure aussi le courant, et calcule sa résistance interne : au-delà de 10 Ω, la pile part au recyclage.",
    points: [
      "Mets sous tension, rien sur la plaque, et mesure la pile sur les rails : c'est la tension à vide.",
      "Choisis dans le bac la résistance qui fait passer 20 à 30 mA sous 9 V, et pose-la entre les deux rails.",
      "Mesure de nouveau la pile : c'est la tension en charge.",
      "Mesure le courant de la charge, dans la boucle.",
      "Calcule r = (tension à vide − tension en charge) / courant, et rends ton verdict.",
    ],
    lecons: ["2K", "2L"],
    tips: [
      "R = U / I : 9 / 0,025 = 360 Ω. Cherche la valeur du bac la plus proche.",
      "Le voltmètre se pose sur les rails, sans rien débrancher. L'ampèremètre prend la place d'un fil de la boucle.",
      "Une pile neuve fait 1 à 2 Ω de résistance interne.",
    ],
    start: [],
    pileOhms: 30,
    tray: { resistors: [33, 330, 3300], leds: [] },
    checks: (c) => {
      const rails = (m: Measure) => m.mode === "V" && m.power && across(m, "T+", "T-");
      const i = c.sim.sourceCurrent * 1000;
      return [
        { label: "Tension à vide mesurée sur les rails (plus de 8,9 V)", ok: c.log.some((m) => rails(m) && m.value > 8.9) },
        { label: "Tension en charge mesurée sur les rails (8,1 à 8,4 V)", ok: c.log.some((m) => rails(m) && m.value >= 8.1 && m.value <= 8.4) },
        { label: "Courant de la charge mesuré (23 à 27 mA)", ok: c.log.some((m) => m.mode === "A" && m.power && m.value >= 23 && m.value <= 27) },
        { label: "La charge imite la radio : la pile fournit 20 à 30 mA", ok: c.board.power && i >= 20 && i <= 30 },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "thevenin-etabli", difficulty: "difficile", chapitre: 2,
    title: "La boîte noire", client: "Pour aller plus loin · facultatif",
    radio: "Un module de la radio sort sa tension par un pont de deux résistances. Avant d'y brancher le module suivant, le club veut savoir de combien cette tension va baisser. Deux mesures suffisent : elles donnent la source et la résistance qui remplacent tout le pont.",
    brief: "Le pont est câblé : deux résistances entre les rails, la sortie au milieu. Mesure la sortie à vide : c'est Eth. Branche ensuite une charge de 2,2 kΩ entre la sortie et le rail −, et mesure de nouveau. Calcule Rth = R × (Eth − U) / U, avec R la charge et U la tension en charge.",
    points: [
      "Mets sous tension et mesure la sortie à vide, pointe noire sur le rail − : c'est Eth.",
      "Pose la résistance de 2,2 kΩ entre la sortie et le rail − : c'est la charge connue.",
      "Mesure de nouveau la sortie : la tension a baissé.",
      "Calcule Rth = 2 200 × (Eth − U) / U. Si la tension est tombée à peu près de moitié, Rth vaut à peu près la charge.",
    ],
    lecons: ["2H", "2N"],
    tips: [
      "À vide, aucun courant ne traverse Rth : le voltmètre lit Eth directement.",
      "En charge, Rth et la charge forment un pont diviseur : U = Eth × R / (Rth + R).",
      "Ici, pas de court-circuit à faire : la charge connue suffit.",
    ],
    start: [
      { id: "th1", kind: "wire", a: "T+:5", b: "a5", wire: "#d33" },
      { id: "th2", kind: "resistor", a: "b5", b: "b10", ohms: 4700 },
      { id: "th3", kind: "resistor", a: "c10", b: "c15", ohms: 4700 },
      { id: "th4", kind: "wire", a: "d15", b: "T-:15", wire: "#222" },
    ],
    tray: { resistors: [1000, 2200, 10000], leds: [] },
    checks: (c) => {
      const n = nets(c.board), out = n("a10"), zero = n("T-:2");
      const vs = c.log.filter((m) => m.mode === "V" && m.power && n(m.red) === out && n(m.black) === zero).map((m) => m.value);
      const charge = c.board.parts.find((p) => p.kind === "resistor" && !p.role && !p.id.startsWith("th") && ((n(p.a) === out && n(p.b) === zero) || (n(p.b) === out && n(p.a) === zero)));
      const u = c.sim.volts[stripOf("a10")] ?? 0;
      return [
        { label: "Sortie mesurée à vide : Eth entre 4,3 et 4,7 V", ok: vs.some((v) => v >= 4.3 && v <= 4.7) },
        { label: "Charge de 2,2 kΩ entre la sortie et le rail −", ok: charge?.ohms === 2200 },
        { label: "Sortie mesurée en charge : entre 2,0 et 2,4 V", ok: charge?.ohms === 2200 && c.board.power && u >= 2 && u <= 2.4 && vs.some((v) => v >= 2 && v <= 2.4) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "ctn-etabli", difficulty: "difficile", chapitre: 2,
    title: "Le thermomètre à CTN", client: "Radio-club",
    brief: "Monte un pont avec la thermistance CTN (10 kΩ à 25 °C) et une résistance du bac, sur la pile 9 V. La sortie doit MONTER quand il fait chaud : au moins 1,5 V d'écart entre 25 °C et 60 °C. Mesure la sortie au voltmètre (masse sur T−) ; clique la CTN mains libres pour la chauffer.",
    tips: ["Une CTN perd de la résistance quand elle chauffe : environ 2,5 kΩ à 60 °C.", "Pour que la sortie monte, la CTN va côté +, la résistance fixe côté −.", "Une résistance fixe proche de la CTN donne le plus grand écart."],
    start: [],
    tray: { resistors: [1000, 4700, 10000, 47000], leds: [], extras: ["ctn:10000"] },
    checks: (c) => {
      const ctn = c.board.parts.find((p) => p.role === "ctn");
      const m = [...c.log].reverse().find((x) => x.mode === "V" && x.power && stripOf(x.black) === "T-");
      const at = (temp: number) => { const st = simulate({ ...c.board, power: true, temp }); return m ? (st.volts[stripOf(m.red)] ?? 0) - (st.volts[stripOf(m.black)] ?? 0) : 0; };
      const d = m && ctn ? at(60) - at(25) : 0;
      return [
        { label: "La thermistance est dans le pont", ok: !!ctn && Math.abs(c.sim.parts[ctn.id]?.current ?? 0) > 1e-5 },
        { label: "Sortie mesurée au voltmètre, masse sur T−", ok: !!m },
        { label: "La sortie monte d'au moins 1,5 V entre 25 et 60 °C", ok: d >= 1.5 },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "ldr-etabli", difficulty: "difficile", chapitre: 4,
    title: "Le capteur de lumière", client: "Radio-club",
    brief: "Une entrée logique veut un HAUT franc dans le noir (au moins 6 V) et un BAS franc à la lumière de l'atelier (3 V au plus). Monte un pont avec la photorésistance et une résistance du bac sur la pile 9 V, puis mesure la sortie (masse sur T−). Cache la LDR sous ta main pour essayer.",
    tips: ["La LDR fait environ 10 kΩ à la lumière de l'atelier, 250 kΩ sous ta main.", "Dans le noir, la sortie doit monter : la LDR va côté −.", "Trop faible, la résistance fixe ne descend pas assez à la lumière ; trop forte, le noir ne monte pas assez."],
    start: [],
    tray: { resistors: [1000, 4700, 10000, 47000, 220000], leds: [], extras: ["ldr"] },
    checks: (c) => {
      const ldr = c.board.parts.find((p) => p.role === "ldr");
      const m = [...c.log].reverse().find((x) => x.mode === "V" && x.power && stripOf(x.black) === "T-");
      const at = (lux: number) => { const st = simulate({ ...c.board, power: true, lux }); return m ? (st.volts[stripOf(m.red)] ?? 0) - (st.volts[stripOf(m.black)] ?? 0) : 0; };
      const dark = m && ldr ? at(1) : 0, light = m && ldr ? at(100) : 9;
      return [
        { label: "La photorésistance est dans le pont", ok: !!ldr && Math.abs(c.sim.parts[ldr.id]?.current ?? 0) > 1e-6 },
        { label: "Sortie mesurée au voltmètre, masse sur T−", ok: !!m },
        { label: "Dans le noir : au moins 6 V (HAUT)", ok: dark >= 6 },
        { label: "À la lumière : 3 V au plus (BAS)", ok: !!m && light <= 3 },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "pot-etabli", difficulty: "moyen", chapitre: 3,
    title: "Le variateur du voyant", client: "Radio-club",
    brief: "La façade veut un voyant rouge réglable. Avec un potentiomètre monté en résistance variable (une extrémité et le curseur) et une résistance de butée : quel que soit l'axe, jamais plus de 20 mA, au moins 12 mA tout ouvert, et moins de 3 mA au plus bas. Clique le potentiomètre mains libres pour tourner l'axe.",
    tips: ["En butée, le potentiomètre ne vaut plus rien : seule la résistance fixe protège la LED.", "Au plus bas, il faut au moins (9 − 2) / 0,003 ≈ 2,3 kΩ en tout : un 1 kΩ ne suffit pas.", "Butée : entre (9 − 2) / 0,020 = 350 Ω et (9 − 2) / 0,012 ≈ 580 Ω."],
    start: [],
    tray: { resistors: [100, 220, 470, 1000], leds: ["rouge"], extras: ["pot:1000", "pot:10000"] },
    checks: (c) => {
      const pot = c.board.parts.find((p) => p.role === "pot");
      const led = leds(c).find((p) => !p.dead);
      const run = (ratio: number) => { if (!pot || !led) return 0; const st = simulate({ ...c.board, power: true, parts: c.board.parts.map((p) => (p.id === pot.id ? { ...p, ratio } : p)) }); return (st.parts[led.id]?.current ?? 0) * 1000; };
      const all = pot && led ? Array.from({ length: 11 }, (_, k) => run(k / 10)) : [0];
      const hi = Math.max(...all), lo = Math.min(...all);
      return [
        { label: "Le voyant s'allume à travers le potentiomètre", ok: !!pot && !!led && hi > 1 },
        { label: "Jamais plus de 20 mA, même en butée", ok: !!pot && hi > 1 && hi <= 20 },
        { label: "Au moins 12 mA tout ouvert", ok: hi >= 12 },
        { label: "Moins de 3 mA au plus bas", ok: !!pot && hi > 1 && lo < 3 },
        { label: "Aucune LED grillée", ok: noDead(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "fusible-etabli", difficulty: "moyen", chapitre: 10,
    title: "Protéger l'alarme", client: "Radio-club",
    brief: "L'alarme du local : un buzzer et un voyant rouge (avec sa résistance), en parallèle sur la pile 9 V. Tout le courant passe par un fusible. Choisis le calibre comme un pro : entre 1,5 et 3 fois le courant normal, pour tenir en marche et fondre au moindre court-circuit.",
    tips: ["Le buzzer tire environ 30 mA, le voyant 7 à 15 mA.", "Le fusible se monte en série, juste après le + de la pile.", "Trop petit, il fond en marche normale ; trop gros, il laisse passer un défaut."],
    start: [],
    tray: { resistors: [470, 1000], leds: ["rouge"], extras: ["fusible:0.05", "fusible:0.1", "fusible:0.5", "fusible:2", "buzzer"] },
    checks: (c) => {
      const f = c.board.parts.find((p) => p.role === "fusible" && !p.dead);
      const bz = c.board.parts.find((p) => p.role === "buzzer");
      const total = Math.abs(c.sim.sourceCurrent), fi = f ? Math.abs(c.sim.parts[f.id]?.current ?? 0) : 0;
      const rating = f?.rating ?? 0;
      return [
        { label: "Le buzzer sonne", ok: c.board.power && !!bz && (c.sim.parts[bz.id]?.voltage ?? 0) >= 3 },
        { label: "Le voyant rouge est allumé", ok: litLeds(c).length > 0 },
        { label: "Tout le courant passe par le fusible", ok: c.board.power && !!f && total > 0.01 && fi >= 0.95 * total },
        { label: "Calibre entre 1,5 et 3 fois le courant normal", ok: !!f && total > 0.01 && rating >= 1.5 * total && rating <= 3 * total },
        { label: "Aucun fusible fondu, aucune LED grillée", ok: noDead(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "relais-etabli", difficulty: "moyen", chapitre: 7,
    title: "La sirène sur relais", client: "Radio-club",
    brief: "Le local veut une sirène commandée par relais : la pile alimente la bobine, le contact du relais (COM et NO) ferme le circuit du buzzer. Prends dans le bac le relais fait pour 9 V, ajoute la diode de roue libre aux bornes de la bobine, puis mets sous tension. Le relais se pose à cheval sur la tranchée : bobine à gauche, contact trois colonnes plus loin.",
    tips: ["Un relais colle à 70 % de sa tension nominale, et sa bobine grille au-delà d'une fois et demie.", "Bobine et contact sont isolés l'un de l'autre : deux circuits séparés, chacun relié à la pile.", "La diode de roue libre se monte en inverse aux bornes de la bobine : cathode côté +. Elle ne conduit jamais en marche normale."],
    start: [],
    tray: { resistors: [470, 1000], leds: ["rouge"], diodes: true, extras: ["relais:5", "relais:9", "relais:24", "buzzer"] },
    checks: (c) => relaisChecks(c),
    xpPerStar: 60,
  },
  {
    id: "alarme-chaud-etabli", difficulty: "difficile", chapitre: 10,
    title: "L'alarme de surchauffe", client: "Radio-club",
    brief: "L'émetteur chauffe trop : il faut une alarme qui se tait à 25 °C et sonne à 60 °C, avec un relais pour seul organe de commande. Une thermistance CTN en série avec la bobine du relais, sur la pile 9 V ; le contact du relais commande le buzzer. N'oublie pas la diode de roue libre. Clique la CTN mains libres pour la chauffer.",
    tips: ["La bobine d'un relais 9 V fait environ 200 Ω : il colle dès que 6,3 V lui arrivent.", "Une CTN de 10 kΩ ne laisse presque rien à la bobine, même chaude. Il faut une CTN du même ordre que la bobine.", "Une CTN de 100 Ω tombe vers 25 Ω à 60 °C : calcule la tension qui reste à la bobine dans chaque cas."],
    start: [],
    tray: { resistors: [100, 220], leds: [], diodes: true, extras: ["ctn:100", "ctn:10000", "relais:5", "relais:9", "relais:24", "buzzer"] },
    checks: (c) => {
      const at = (temp: number, open = false) => simulate({ ...c.board, power: true, temp, parts: open ? c.board.parts.map((p) => (p.kind === "relay" ? { ...p, rating: 1e6 } : p)) : c.board.parts });
      const bz = c.board.parts.find((p) => p.role === "buzzer");
      const k = c.board.parts.find((p) => p.kind === "relay" && !p.dead);
      const ctn = c.board.parts.find((p) => p.role === "ctn");
      const sings = (s: ReturnType<typeof simulate>) => !!bz && (s.parts[bz.id]?.voltage ?? 0) >= 3;
      const cold = at(25), hot = at(60);
      return [
        { label: "La CTN est en série avec la bobine du relais", ok: !!k && !!ctn && Math.abs(hot.parts[ctn.id]?.current ?? 0) > 0.005 && Math.abs(Math.abs(hot.parts[ctn.id]?.current ?? 0) - Math.abs(hot.parts[k.id]?.current ?? 0)) < 0.002 },
        { label: "À 25 °C, l'alarme se tait", ok: !!k && !!bz && !sings(cold) },
        { label: "À 60 °C, le relais colle et le buzzer sonne", ok: !!k && !!hot.parts[k.id]?.closed && sings(hot) && !hot.parts[k.id]?.burnt },
        { label: "C'est le contact du relais qui commande le buzzer", ok: !!k && sings(hot) && !sings(at(60, true)) },
        { label: "Diode de roue libre aux bornes de la bobine, cathode côté +", ok: !!k && flyback(c, k, hot) },
        { label: "Aucun relais grillé", ok: noDead(c) },
      ];
    },
    xpPerStar: 80,
  },
  // ——— v4.45 : interrupteurs, inverseurs, ampoules et moteur sur l'établi (sections 1.1 et 1.3). ———
  {
    id: "torche-etabli",
    difficulty: "facile",
    title: "La lampe frontale du club",
    client: "Radio-club · travail de nuit",
    brief: "Câble la lampe frontale : une ampoule et un interrupteur en série entre les rails de la pile 9 V. Choisis l'ampoule faite pour la pile, ferme l'interrupteur pour l'allumer, puis mesure la tension aux bornes de l'ampoule.",
    tips: [
      "Une ampoule a une tension nominale : en dessous elle rougeoie, à 40 % au-dessus son filament claque.",
      "L'interrupteur arrive ouvert. Posé, clique-le mains libres pour le fermer.",
      "En série : le courant traverse l'interrupteur puis l'ampoule, un seul chemin.",
    ],
    start: [],
    tray: { resistors: [], leds: [], extras: ["inter", "lampe:6", "lampe:9"] },
    checks: (c) => {
      const lamp = byRole(c, "lampe").find((p) => c.sim.parts[p.id]?.lit);
      const sw = byRole(c, "inter")[0];
      const off = sw ? bascule(c, [sw.id]) : null;
      return [
        { label: "Ampoule allumée, interrupteur fermé", ok: !!lamp && !!sw?.closed && c.board.power },
        { label: "Interrupteur ouvert : l'ampoule s'éteint", ok: !!lamp && !!sw?.closed && !!off && !lampOn(off, lamp.id) },
        { label: "Ampoule intacte, faite pour 9 V", ok: !!lamp && (lamp.rating ?? 6) === 9 && !c.board.parts.some((p) => p.role === "lampe" && p.dead) },
        { label: "Tension de l'ampoule mesurée : plus de 8 V", ok: !!lamp && c.log.some((m) => m.mode === "V" && m.power && m.value > 8 && across(m, stripOf(lamp.a), stripOf(lamp.b), true)) },
      ];
    },
    xpPerStar: 50,
  },
  {
    id: "ventilo-etabli",
    difficulty: "moyen",
    title: "Ventilateur ou lumière",
    client: "Radio-club · la baie",
    brief: "Dans la baie, un seul inverseur choisit entre le ventilateur et la lampe : le commun (patte du milieu) au rail +, une sortie vers le moteur, l'autre vers l'ampoule 9 V, et les deux retours au rail −. Puis mesure le courant de l'ampoule à l'ampèremètre.",
    tips: [
      "L'inverseur a trois pattes sur une rangée : clique la patte gauche, puis le trou deux colonnes plus loin. Le commun tombe au milieu.",
      "Chaque patte est dans sa propre bande : relie la bande du milieu au rail +, et chaque sortie à sa charge.",
      "Ampèremètre en série : ouvre le fil de retour de l'ampoule et fais passer le courant par l'appareil.",
      "Ne mesure pas le moteur : il tire plus d'un demi-ampère, et le fusible du multimètre fond au-delà de 400 mA.",
    ],
    start: [],
    tray: { resistors: [], leds: [], extras: ["inverseur", "moteur", "lampe:9"] },
    checks: (c) => {
      const inv = byRole(c, "inverseur")[0];
      const mot = byRole(c, "moteur")[0];
      const lamp = byRole(c, "lampe")[0];
      const now = c.board.power ? c.sim : null;
      const flip = inv ? bascule(c, [inv.id]) : null;
      const one = (s: BoardState | null) => !!s && motorOn(s, mot?.id) !== lampOn(s, lamp?.id);
      return [
        { label: "Sous tension, une seule charge marche à la fois", ok: one(now) },
        { label: "En basculant l'inverseur, l'autre charge prend le relais", ok: one(now) && one(flip) && motorOn(now!, mot?.id) !== motorOn(flip!, mot?.id) },
        { label: "Courant de l'ampoule mesuré : entre 80 et 110 mA", ok: !!lamp && c.log.some((m) => m.mode === "A" && m.power && m.value >= 80 && m.value <= 110) },
        { label: "Rien de grillé", ok: noDead(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "va-et-vient-etabli",
    difficulty: "difficile",
    title: "Le va-et-vient du couloir",
    client: "Radio-club · le couloir",
    brief: "Le couloir du club a deux portes : la lampe doit s'allumer ou s'éteindre depuis chacune. Câble un va-et-vient avec deux inverseurs et l'ampoule 9 V. Quelle que soit la position de l'un, basculer l'autre doit changer l'état de la lampe.",
    tips: [
      "Le commun du premier inverseur va au rail +, celui du second va à l'ampoule.",
      "Les deux sorties du premier sont reliées, une à une, aux deux sorties du second : ce sont les deux « navettes ».",
      "Essaie les quatre positions : la lampe doit changer d'état à chaque bascule.",
    ],
    start: [],
    tray: { resistors: [], leds: [], extras: ["inverseur", "lampe:9", "inter"] },
    checks: (c) => {
      const [i1, i2] = byRole(c, "inverseur");
      const lamp = byRole(c, "lampe")[0];
      const ok = !!i1 && !!i2 && !!lamp;
      const s = ok ? [[], [i1.id], [i2.id], [i1.id, i2.id]].map((ids) => (ids.length ? bascule(c, ids) : simulate({ ...c.board, power: true }))) : [];
      const l = s.map((x) => lampOn(x, lamp?.id));
      return [
        { label: "Deux inverseurs et une ampoule posés", ok },
        { label: "Le premier inverseur change l'état de la lampe", ok: ok && l[0] !== l[1] && l[2] !== l[3] },
        { label: "Le second inverseur change l'état de la lampe", ok: ok && l[0] !== l[2] && l[1] !== l[3] },
        { label: "Lampe allumée en ce moment, rien de grillé", ok: ok && c.board.power && lampOn(c.sim, lamp.id) && noDead(c) },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "schottky-etabli", difficulty: "facile", chapitre: 6,
    title: "Ce que coûte une diode", client: "Radio-club",
    radio: "Ta radio vivra sur une pile de 9 V, protégée par une diode en série. Chaque dixième de volt perdu dans cette diode manque au reste du poste : avant de choisir, tu mesures.",
    brief: "Une diode en série depuis le rail +, puis une charge de 470 Ω vers le rail −. Mesure la tension aux bornes d'une diode ordinaire, puis remplace-la par la Schottky et mesure encore. Laisse la Schottky en place à la fin.",
    points: [
      "Câble la diode ordinaire (bague du côté de la charge) puis la résistance de 470 Ω vers le rail −.",
      "Sous tension, mesure la tension aux bornes de la diode : pointe rouge côté +, noire côté bague.",
      "Remplace la diode par la Schottky, dans le même sens, et refais la mesure.",
      "Compare : la charge récupère la différence.",
    ],
    lecons: ["6B", "6D"],
    tips: [
      "Une diode ordinaire au silicium garde environ 0,7 V ; une Schottky, 0,3 V environ.",
      "La bague marque la cathode : elle va du côté de la charge.",
      "Pour changer de diode, coupe l'alimentation, retire l'ancienne, pose la nouvelle dans les mêmes trous.",
    ],
    start: [],
    tray: { resistors: [47, 470, 10000], leds: [], extras: ["schottky"], diodes: true },
    checks: (c) => {
      const net = nets(c.board);
      const sch = ofKind(c, "diode").find((d) => d.schottky);
      const charge = sch ? ofKind(c, "resistor").find((r) => !r.role && [net(r.a), net(r.b)].includes(net(sch.b)) && [net(r.a), net(r.b)].includes(net("T-"))) : undefined;
      const lu = (lo: number, hi: number) => c.log.some((m) => m.mode === "V" && m.power && Math.abs(m.value) >= lo && Math.abs(m.value) <= hi);
      return [
        { label: "Diode ordinaire mesurée : entre 0,55 et 0,9 V", ok: lu(0.55, 0.9) },
        { label: "Schottky mesurée : entre 0,15 et 0,45 V", ok: lu(0.15, 0.45) },
        { label: "À la fin : la Schottky en série depuis le rail +, la charge vers le rail −", ok: !!sch && net(sch.a) === net("T+") && !!charge },
        { label: "La charge reçoit au moins 8,5 V", ok: !!charge && c.board.power && Math.abs(c.sim.parts[charge.id]?.voltage ?? 0) >= 8.5 },
        { label: "Aucun composant détruit", ok: noDead(c) && noOverload(c) },
      ];
    },
    xpPerStar: 50,
  },
  {
    id: "alim-stable-etabli", difficulty: "difficile", chapitre: 6,
    title: "L'alimentation stabilisée", client: "Pour aller plus loin · facultatif",
    radio: "Le transformateur du club donne 12 V crête. Redressé et lissé, il ondule encore et suit les caprices du secteur. Ta radio veut 5 V qui ne bougent pas.",
    brief: "Le transformateur sort 12 V crête à 50 Hz sur les rails du haut. Redresse avec une diode, lisse avec un condensateur, puis stabilise avec une résistance et une zener. À l'oscilloscope, sur la zener : une tension continue entre 4,6 et 5,6 V, avec moins de 0,3 V d'ondulation.",
    points: [
      "Redresse : une diode en série depuis T+, bague du côté du montage.",
      "Lisse : un condensateur de la sortie de la diode vers T−, patte + du côté de la diode.",
      "Stabilise : une résistance depuis le condensateur, puis la zener vers T−, bague du côté de la résistance.",
      "Prouve-le à l'oscilloscope : pointe sur la bague de la zener, masse sur T−.",
    ],
    lecons: ["6E", "6G", "6I"],
    tips: [
      "Derrière la diode, le condensateur se charge vers 11 V et retombe un peu entre deux crêtes.",
      "La résistance fait chuter la différence entre ces 11 V et la tension de la zener : avec 470 Ω, la zener reçoit une douzaine de milliampères.",
      "La zener de 3,3 V stabilise aussi, mais pas à la tension demandée.",
    ],
    start: [],
    tray: { resistors: [47, 470, 1000], leds: [], caps: [10e-6, 100e-6, 470e-6, 1000e-6], zeners: [3.3, 5.1], diodes: true },
    gen: GBF("sine", 12, 50, "Transfo ∿ 50 Hz · 12 V crête", 0, 0.5),
    scope: true,
    checks: (c) => {
      const net = nets(c.board);
      const z = ofKind(c, "diode").find((d) => d.zener && net(d.a) === net("T-"));
      const redr = ofKind(c, "diode").find((d) => !d.zener && net(d.a) === net("T+"));
      const cap = redr ? ofKind(c, "capacitor").find((k) => [net(k.a), net(k.b)].includes(net(redr.b))) : undefined;
      const st = c.scope?.stats;
      const on = !!z && scopeOn(c, (tip) => tip === net(z.b));
      return [
        { label: "Une diode depuis T+, puis un condensateur de lissage", ok: !!redr && !!cap },
        { label: "Une zener vers T−, bague du côté de sa résistance", ok: !!z && !!redr && net(z.b) !== net(redr.b) && ofKind(c, "resistor").some((r) => [net(r.a), net(r.b)].includes(net(z.b)) && [net(r.a), net(r.b)].includes(net(redr.b))) },
        { label: "Pointe sur la bague de la zener, masse sur T−", ok: on },
        { label: "Entre 4,6 et 5,6 V en moyenne", ok: on && !!st && st.mean >= 4.6 && st.mean <= 5.6 },
        { label: "Moins de 0,3 V d'ondulation", ok: on && !!st && st.mean >= 4.6 && st.pp < 0.3 },
        { label: "Aucun composant détruit", ok: noDead(c) && noOverload(c) },
      ];
    },
    xpPerStar: 80,
  },
];

/** La diode de roue libre : en inverse aux bornes de la bobine (cathode sur la broche la plus positive). */
function flyback(c: MontageCtx, k: Part, sim: BoardState) {
  const net = nets(c.board), q = relayPins(k);
  const v = sim.parts[k.id]?.voltage ?? 0;
  const [plus, minus] = v >= 0 ? [q.c1, q.c2] : [q.c2, q.c1];
  return net(plus) !== net(minus) && c.board.parts.some((p) => p.kind === "diode" && !p.zener && !p.dead && net(p.b) === net(plus) && net(p.a) === net(minus));
}

function relaisChecks(c: MontageCtx): Check[] {
  const k = c.board.parts.find((p) => p.kind === "relay" && !p.dead);
  const bz = c.board.parts.find((p) => p.role === "buzzer");
  const sings = (s: BoardState) => !!bz && (s.parts[bz.id]?.voltage ?? 0) >= 3;
  const open = simulate({ ...c.board, power: true, parts: c.board.parts.map((p) => (p.kind === "relay" ? { ...p, rating: 1e6 } : p)) });
  return [
    { label: "Le relais colle sous tension", ok: c.board.power && !!k && !!c.sim.parts[k.id]?.closed },
    { label: "Le buzzer sonne par le contact du relais", ok: c.board.power && !!k && sings(c.sim) && !sings(open) },
    { label: "Diode de roue libre aux bornes de la bobine, cathode côté +", ok: c.board.power && !!k && flyback(c, k, c.sim) },
    { label: "Aucun relais grillé", ok: noDead(c) },
  ];
}

/** Accord sur l'établi : on fait jouer chaque station seule et on compare ce que voit l'oscilloscope. */
const selCache = new Map<string, { labo: number; ratio: number }>();
function selectivite(board: Board, tip: HoleId, gnd: HoleId) {
  const key = JSON.stringify([board.parts, tip, gnd]);
  const hit = selCache.get(key);
  if (hit) return hit;
  const pp = (freq: number) => {
    const bench = new LiveBench();
    const b: Board = { ...board, power: true, gen: { ...board.gen!, wave: { shape: "sine", peak: 4, freq } } };
    for (let k = 0; k < 15; k++) bench.tick(b, { scope: { tip, gnd } });
    return bench.stats(b)?.pp ?? 0;
  };
  const labo = pp(2000), lingua = pp(5000);
  const out = { labo, ratio: labo / Math.max(lingua, 1e-6) };
  if (selCache.size > 50) selCache.clear();
  selCache.set(key, out);
  return out;
}


// Le fil rouge du niveau 1 : chaque montage sert la radio, son titre et son client le disent.
for (const m of MONTAGES) { const f = MONTAGES_RADIO[m.id]; if (f) Object.assign(m, f); Object.assign(m, SUJETS_MONTAGES[m.id]); }
// Épreuves retirées en v4.5 : on les enlève de la liste.
for (const id of RETIRES.montages) { const i = MONTAGES.findIndex((m) => m.id === id); if (i >= 0) MONTAGES.splice(i, 1); }
MONTAGES.push(...cartesPanne(CARTES_1, MONTAGES));
MONTAGES.push(...MONTAGES_BJT, ...MONTAGES_FET, ...MONTAGES_AOP);

/** Ordre d'affichage et du parcours : par difficulté. */
export const DIFF_ORDER: Difficulte[] = ["facile", "moyen", "difficile"];
export const montagesOf = (d: Difficulte) => MONTAGES.filter((m) => m.difficulty === d);
