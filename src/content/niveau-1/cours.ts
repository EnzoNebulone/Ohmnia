/** Contenu du cours du niveau 1. Dans les textes, ce qui est entre ** est mis en gras. */
import { QUIZ_PLUS } from "./quiz-legacy";
import { CH01 } from "./fiches/ch01";
import { CH02 } from "./fiches/ch02";
import { CH03 } from "./fiches/ch03";
import { CH04 } from "./fiches/ch04";
import { CH05 } from "./fiches/ch05";
import { CH06 } from "./fiches/ch06";
import { CH07 } from "./fiches/ch07";
import { CH08 } from "./fiches/ch08";
import { CH09 } from "./fiches/ch09";
import { CH10 } from "./fiches/ch10";
import { CH11 } from "./fiches/ch11";
import { CH12 } from "./fiches/ch12";
import { CH13 } from "./fiches/ch13";
import { CH14 } from "./fiches/ch14";
import { CH15 } from "./fiches/ch15";
import { QUIZ_1_POOL } from "../quiz/plus";
import { QUIZ_1_V22 } from "../quiz/v22";
import { QUIZ_AOE_1 } from "../quiz/aoe1";
import { AOE_1_1 } from "./fiches/aoe-1-1";
import { AOE_1_9 } from "./fiches/aoe-1-9";
import { AOE_1_10 } from "./fiches/aoe-1-10";
export type Bloc =
  | { kind: "p"; text: string }
  | { kind: "formule"; text: string; legende?: string }
  | { kind: "exemple"; title?: string; steps: string[] }
  | { kind: "attention"; text: string }
  | { kind: "liste"; items: string[] }
  /** Un schéma dessiné, choisi par son identifiant (voir components/schemas). */
  | { kind: "schema"; id: string; legende?: string }
  /** Une question de contrôle : la suite de la fiche s'ouvre quand on a trouvé la bonne réponse. */
  | { kind: "check"; question: string; options: string[]; answer: number; explain: string }
  | { kind: "astuce"; text: string };

/**
 * Les chapitres du niveau 1 = les sections du chapitre 1 de « The Art of Electronics »
 * (Horowitz et Hill), dans l'ordre du livre. Les textes sont originaux.
 */
export const CHAPITRES = [
  "Introduction",
  "Tension, courant et résistance",
  "Signaux",
  "Condensateurs et circuits alternatifs",
  "Inductances et transformateurs",
  "Diodes et circuits à diodes",
  "Impédance et réactance",
  "Tout assembler : une radio AM",
  "Autres composants passifs",
  "Marquages déroutants et composants minuscules",
];

/**
 * v3.0 : les 15 chapitres de la v2.2 sont rangés dans les 10 sections du livre.
 * Index = ancien numéro de chapitre, valeur = section (1.x).
 */
export const OLD_TO_SECTION = [0, 2, 1, 1, 2, 2, 2, 10, 3, 3, 4, 5, 6, 7, 8, 2];

export interface Fiche {
  /** Numéro de chapitre, à partir de 1. */
  chapitre: number;
  title: string;
  minutes: number;
  /** Une phrase : ce que la fiche apprend. */
  goal: string;
  blocs: Bloc[];
  /** Les points à retenir, affichés en fin de fiche. */
  retenir: string[];
  /** Position de la fiche avant la v2.2 : la progression enregistrée pointe sur cette position. */
  legacy?: number;
}

export interface QuizQuestion {
  chapitre: number;
  question: string;
  options: string[];
  answer: number;
  /** Explication montrée après la réponse. */
  explain: string;
}

const QUIZ_BASE: QuizQuestion[] = [
  { chapitre: 1, question: "Une résistance de 100 Ω est traversée par 50 mA. Quelle tension à ses bornes ?", options: ["0,5 V", "5 V", "2 V", "50 V"], answer: 1, explain: "U = R × I = 100 × 0,05 = 5 V." },
  {
    chapitre: 1,
    question: "Pourquoi place-t-on une résistance en série avec une LED ?",
    options: ["Pour augmenter la luminosité", "Pour limiter le courant", "Pour inverser la polarité", "Elle ne sert à rien"],
    answer: 1,
    explain: "Sans elle, le courant monte jusqu'à faire griller la LED.",
  },
  { chapitre: 1, question: "Alimentation 5 V, LED rouge (Uf = 2 V), 10 mA visés. Quelle résistance ?", options: ["200 Ω", "500 Ω", "300 Ω", "3 kΩ"], answer: 2, explain: "R = (5 − 2) / 0,01 = 300 Ω." },
];

const sec = (f: Fiche): Fiche => ({ ...f, chapitre: OLD_TO_SECTION[f.chapitre] });
const sq = (q: QuizQuestion): QuizQuestion => ({ ...q, chapitre: OLD_TO_SECTION[q.chapitre] });

/** Les fiches telles qu'elles étaient rangées en v2.2 : leurs positions enregistrées ne bougent pas. */
const V22: Fiche[] = [CH01, CH02, CH03, CH04, CH05, CH06, CH07, CH08, CH09, CH10, CH11, CH12, CH13, CH14, CH15].flat().map(sec);
/** Fiches ajoutées en v3.0, enregistrées après les anciennes. */
const V30: Fiche[] = [...AOE_1_1, ...AOE_1_9, ...AOE_1_10];
/** L'ordre de lecture : section par section ; dans une section, la nouvelle fiche d'ouverture d'abord. */
const LECTURE: Fiche[] = [...V22, ...V30].map((f, i) => [f, i] as const)
  .sort(([a, i], [b, j]) => a.chapitre - b.chapitre || (a.chapitre === 1 ? Number(V30.includes(b)) - Number(V30.includes(a)) : 0) || i - j)
  .map(([f]) => f);

/** Nombre de fiches qui existaient avant la v2.2. */
export const LEGACY_FICHES = 21;

/**
 * La progression enregistre la position des fiches : les 21 anciennes gardent leur position,
 * les nouvelles viennent après, dans l'ordre de lecture.
 */
export const FICHES: Fiche[] = [
  ...V22.filter((f) => f.legacy !== undefined).sort((a, b) => a.legacy! - b.legacy!),
  ...V22.filter((f) => f.legacy === undefined),
  ...V30,
];
/** Positions des fiches dans l'ordre de lecture. */
export const ORDER: number[] = LECTURE.map((f) => FICHES.indexOf(f));
export const QUIZ: QuizQuestion[] = [...[...QUIZ_BASE, ...QUIZ_PLUS, ...QUIZ_1_POOL, ...QUIZ_1_V22].map(sq), ...QUIZ_AOE_1];
