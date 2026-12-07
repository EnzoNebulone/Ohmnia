/** Niveau 3 · Transistors à effet de champ (chapitre 3 de « The Art of Electronics »). Textes originaux. */
import type { Fiche, QuizQuestion } from "../niveau-1/cours";
import { S31, S32, S33 } from "./s31-33";
import { S34, S35, S36 } from "./s34-36";
import { QUIZ_FET } from "./quiz";

export const CHAPITRES_3 = [
  "Introduction",
  "Circuits linéaires à FET",
  "Un regard sur les JFET",
  "Les FET en commutation",
  "Les MOSFET de puissance",
  "Les MOSFET en régime linéaire",
];

export const FICHES_3: Fiche[] = [...S31, ...S32, ...S33, ...S34, ...S35, ...S36];
export const QUIZ_3: QuizQuestion[] = QUIZ_FET;
