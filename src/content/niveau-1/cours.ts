/** Contenu du cours du niveau 1. Dans les textes, ce qui est entre ** est mis en gras. */
import { QUIZ_PLUS } from "./quiz-legacy";
import { QUIZ_1_POOL } from "../quiz/plus";
import { QUIZ_1_V22 } from "../quiz/v22";
import { QUIZ_1_COMPLEMENTS } from "../quiz/complements";
import { QUIZ_1_S1 } from "../quiz/section-1";
import type { Ecran } from "../lecons/types";
import { LECONS_1 } from "../lecons/niveau-1";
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
 * Les dix sections du niveau 1, organisées autour du fil rouge : un récepteur AM
 * dont chaque section apporte un module.
 */
export const CHAPITRES = [
  "Démarrer : la radio et le schéma",
  "Courant continu : tension, courant, résistance",
  "La façade : commandes, voyants et marquages",
  "Signaux et appareils de mesure",
  "Condensateurs et temps",
  "Alimenter la radio : transformateur et diodes",
  "Bobines : la self d'antenne",
  "Fréquence : impédance, filtres et résonance",
  "Le récepteur AM",
  "Mesurer et dépanner",
];

/**
 * v4.44 : le niveau 1 est rangé par module de la radio. Index = section d'avant (v3.0 à v4.43),
 * valeur = section actuelle. Sert aux quiz (rangés dans l'ancien ordre) et à reprendre une progression.
 */
export const SECTION_V44 = [0, 1, 2, 4, 5, 7, 6, 8, 9, 3, 10];

/**
 * v3.0 : les 15 chapitres de la v2.2 sont rangés dans les 10 sections du niveau.
 * Index = ancien numéro de chapitre, valeur = section d'avant la v4.44 (voir SECTION_V44).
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
  /** Repère de la leçon (« 2F » = section 2, leçon F) et écrans de la leçon interactive. */
  ref?: string;
  ecrans?: Ecran[];
  /** Leçon « Pour aller plus loin » : pas exigée pour valider la section. */
  plus?: boolean;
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

/**
 * Anciennes questions tombées dans la section 1 alors qu'elles parlent de notions vues plus tard
 * (résistance, série, LED, multimètre…). Elles rejoignent la section qui les enseigne.
 * Leur position dans QUIZ ne bouge pas : la progression enregistre les questions par position.
 */
const HORS_SECTION_1: Record<string, number> = {
  "Sur un schéma, deux fils se croisent sans point. Sont-ils reliés ?": 2,
  "Une résistance a ses pattes en b7 et e7. Que se passe-t-il ?": 2,
  "Sur une breadboard, les deux longues lignes marquées + et − servent à…": 2,
  "Sur une breadboard, les trous a5, b5, c5, d5 et e5 sont…": 2,
  "Sur un schéma, un point noir à l'intersection de deux fils signifie…": 2,
  "Comment branche-t-on un ampèremètre ?": 2,
  "Comment branche-t-on un voltmètre ?": 2,
  "La patte la plus longue d'une LED est…": 3,
  "Sur un schéma, une LED se reconnaît à…": 3,
  "L'ohmmètre affiche « OL » entre les deux bouts d'un fil. Le fil est…": 4,
  "Pour mesurer une résistance dans un montage, il faut…": 4,
  "Pour mesurer un courant, la sonde rouge va dans la borne…": 4,
  "Le multimètre affiche −4,98 V. Que signifie le signe moins ?": 4,
  "On mesure une tension en laissant la sonde rouge dans la borne A. Risque ?": 4,
};

const sq = (q: QuizQuestion): QuizQuestion => {
  const chapitre = SECTION_V44[OLD_TO_SECTION[q.chapitre]];
  return { ...q, chapitre: chapitre === 1 ? (HORS_SECTION_1[q.question] ?? 1) : chapitre };
};

/**
 * Chaque fiche du niveau 1 est une leçon interactive.
 * Les fiches d'avant (v3.0) sont remplacées ; leur section de rattachement est gardée
 * dans OLD_FICHE_SECTION pour reprendre une ancienne progression.
 */
export const FICHES: Fiche[] = LECONS_1.map((l) => ({
  chapitre: l.section,
  title: l.title,
  minutes: l.minutes,
  goal: l.goal,
  blocs: [],
  retenir: l.ecrans.flatMap((e) => (e.k === "bilan" ? e.points : [])),
  ref: l.ref,
  ecrans: l.ecrans,
  plus: l.plus,
}));
export const ORDER: number[] = FICHES.map((_, i) => i);

/** Nombre de fiches qui existaient avant la v2.2. */
export const LEGACY_FICHES = 21;
/** v3.0 à v4.1 : section de chaque fiche, à sa position enregistrée dans la progression. */
export const OLD_FICHE_SECTION = [2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 4, 4, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 10, 10, 10, 3, 3, 3, 3, 3, 3, 3, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 8, 8, 8, 2, 1, 9, 9, 9, 9, 10, 10];
export const QUIZ: QuizQuestion[] = [...[...QUIZ_BASE, ...QUIZ_PLUS, ...QUIZ_1_POOL, ...QUIZ_1_V22].map(sq), ...QUIZ_1_COMPLEMENTS, ...QUIZ_1_S1];
