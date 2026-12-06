/** Les cours de chaque niveau, au même format. */
import { CHAPITRES, FICHES, QUIZ, type Fiche, type QuizQuestion } from "./niveau-1/cours";
import { CHAPITRES_2, FICHES_2, QUIZ_2 } from "./niveau-2/cours";

export interface CoursContent { chapitres: string[]; fiches: Fiche[]; quiz: QuizQuestion[] }

export const COURS: Record<number, CoursContent> = {
  1: { chapitres: CHAPITRES, fiches: FICHES, quiz: QUIZ },
  2: { chapitres: CHAPITRES_2, fiches: FICHES_2, quiz: QUIZ_2 },
};

/** Référence d'un chapitre dans le fil : « 3 » au niveau 1, « 2.3 » au-delà. */
export const coursRef = (level: number, ch: number) => (level === 1 ? String(ch) : `${level}.${ch}`);
export function parseCoursRef(ref: string): [level: number, ch: number] {
  const [a, b] = ref.split(".");
  return b === undefined ? [1, Number(a)] : [Number(a), Number(b)];
}
