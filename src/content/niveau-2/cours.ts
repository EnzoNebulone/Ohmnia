/** Niveau 2 · Transistors bipolaires (chapitre 2 de « The Art of Electronics »). Textes originaux. */
import type { Fiche, QuizQuestion } from "../niveau-1/cours";
import { S21, S22 } from "./s21-22";
import { S23, S24, S25, S26 } from "./s23-26";
import { QUIZ_BJT } from "./quiz";

export const CHAPITRES_2 = [
  "Introduction",
  "Quelques circuits de base",
  "Le modèle d'Ebers et Moll appliqué aux circuits",
  "Quelques blocs d'amplification",
  "Contre-réaction négative",
  "Quelques circuits typiques",
];

export const FICHES_2: Fiche[] = [...S21, ...S22, ...S23, ...S24, ...S25, ...S26];
export const QUIZ_2: QuizQuestion[] = QUIZ_BJT;
