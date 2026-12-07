/** Niveau 4 · Amplificateurs opérationnels (chapitre 4 de « The Art of Electronics »). Textes originaux. */
import type { Fiche, QuizQuestion } from "../niveau-1/cours";
import { S41, S42, S43 } from "./s41-43";
import { S44, S45, S46 } from "./s44-46";
import { S47, S48, S49 } from "./s47-49";
import { QUIZ_AOP } from "./quiz";

export const CHAPITRES_4 = [
  "Introduction : l'AOP, composant parfait",
  "Circuits de base à AOP",
  "Un buffet de montages à AOP",
  "Le comportement réel de l'AOP",
  "Quelques montages à AOP examinés de près",
  "L'AOP sur une seule alimentation",
  "Autres amplificateurs et types d'AOP",
  "Quelques montages typiques",
  "Compensation en fréquence des amplificateurs contre-réactionnés",
];

export const FICHES_4: Fiche[] = [...S41, ...S42, ...S43, ...S44, ...S45, ...S46, ...S47, ...S48, ...S49];
export const QUIZ_4: QuizQuestion[] = QUIZ_AOP;
