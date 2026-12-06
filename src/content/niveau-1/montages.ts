/**
 * Les montages de l'établi 3D : un vrai câblage sur breadboard, contrôlé au multimètre.
 */
import type { Board, BoardState, HoleId, MeterMode, Part } from "@/engine/breadboard";
import { stripOf } from "@/engine/breadboard";
import type { LedColor } from "@/engine/leds";

export interface Measure { mode: MeterMode; red: HoleId; black: HoleId; value: number; power: boolean }

export interface MontageCtx {
  board: Board;
  sim: BoardState;
  log: Measure[];
  crimped: number;
}

export interface Check { label: string; ok: boolean }

export interface Montage {
  id: string;
  title: string;
  client: string;
  brief: string;
  /** Conseils de méthode, affichés repliés. */
  tips: string[];
  /** Les deux fils de la pile sont à préparer avant tout. */
  crimp?: boolean;
  start: Part[];
  tray: { resistors: number[] | "E12"; leds: LedColor[] };
  checks: (c: MontageCtx) => Check[];
  xpPerStar: number;
}

const leds = (c: MontageCtx) => c.board.parts.filter((p) => p.kind === "led");
const litLeds = (c: MontageCtx) => leds(c).filter((p) => c.sim.parts[p.id]?.lit);
const noOverload = (c: MontageCtx) => !Object.values(c.sim.parts).some((p) => p.overloaded);
const ma = (c: MontageCtx, id: string) => (c.sim.parts[id]?.current ?? 0) * 1000;

export const MONTAGES: Montage[] = [
  {
    id: "alim",
    title: "Raccorder la pile",
    client: "Préparation du poste",
    brief: "Le coupleur de pile 9 V arrive avec des fils nus. Pose un embout de câblage sur chaque fil, serre-les dans le bornier à vis de la breadboard, puis contrôle la tension des rails.",
    tips: [
      "Le fil fait 0,5 mm². L'encoche de la pince à dénuder, l'embout et le fil doivent avoir la même section.",
      "On dénude à la longueur de la partie métallique de l'embout (8 mm), on torsade les brins, puis on sertit avec la pince à empreinte carrée.",
      "Un sertissage se contrôle : on tire franchement sur l'embout. S'il bouge, on recommence.",
    ],
    crimp: true,
    start: [],
    tray: { resistors: [], leds: [] },
    checks: (c) => [
      { label: "Fil rouge serti et contrôlé", ok: c.crimped >= 1 },
      { label: "Fil noir serti et contrôlé", ok: c.crimped >= 2 },
      { label: "Pile allumée", ok: c.board.power && c.board.supply },
      {
        label: "Tension des rails du haut mesurée (≈ 9 V)",
        ok: c.log.some((m) => m.mode === "V" && m.power && stripOf(m.red) === "T+" && stripOf(m.black) === "T-" && m.value > 8.5),
      },
    ],
    xpPerStar: 30,
  },
  {
    id: "premiere-led",
    title: "Première LED sur breadboard",
    client: "Tes premiers pas sur l'établi",
    brief: "Câble une LED rouge et sa résistance entre les rails du haut. Vise entre 5 et 20 mA, puis mesure la tension aux bornes de la LED pour vérifier qu'elle est passante.",
    tips: [
      "Les 5 trous d'une demi-colonne (a à e, ou f à j) sont reliés entre eux. Survole un trou pour voir avec qui il est relié.",
      "La patte longue de la LED (anode) va côté +. Pose la LED en cliquant d'abord le trou de l'anode, puis celui de la cathode.",
      "Une résistance posée dans une seule demi-colonne est court-circuitée : ses deux pattes sont reliées.",
    ],
    start: [],
    tray: { resistors: [100, 220, 470, 1000], leds: ["rouge"] },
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
      { id: "s2", kind: "resistor", a: "b3", b: "b8", ohms: 470 },
      { id: "s3", kind: "led", a: "c8", b: "c12", color: "rouge" },
      { id: "s4", kind: "wire", a: "d12", b: "T-:13", wire: "#222" },
    ],
    tray: { resistors: [470], leds: ["rouge"] },
    checks: (c) => [
      { label: "Circuit ouvert pour insérer l'appareil", ok: c.log.some((m) => m.mode === "A") },
      { label: "Courant mesuré en série (13 à 16 mA)", ok: c.log.some((m) => m.mode === "A" && m.power && m.value > 12 && m.value < 17) },
    ],
    xpPerStar: 50,
  },
  {
    id: "diviseur",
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
  {
    id: "libre",
    title: "Établi libre",
    client: "Bac à sable",
    brief: "Toutes les pièces, une pile 9 V et le multimètre. Essaie ce que tu veux : série, parallèle, ponts, pannes.",
    tips: ["Rien n'est noté ici, et rien ne coûte : une LED grillée se remplace."],
    start: [],
    tray: { resistors: "E12", leds: ["rouge", "jaune", "vert", "bleu", "blanc"] },
    checks: () => [],
    xpPerStar: 0,
  },
];
