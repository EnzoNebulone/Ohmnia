/** Les cours de chaque niveau, au même format. */
import { CHAPITRES, FICHES, ORDER, QUIZ, type Fiche, type QuizQuestion } from "./niveau-1/cours";
import { CHAPITRES_2, FICHES_2, QUIZ_2 } from "./niveau-2/cours";
import { CHAPITRES_3, FICHES_3, QUIZ_3 } from "./niveau-3/cours";
import { CHAPITRES_4, FICHES_4, QUIZ_4 } from "./niveau-4/cours";

export interface CoursContent {
  chapitres: string[];
  /** Les fiches, à leur position enregistrée dans la progression. */
  fiches: Fiche[];
  /** Les positions des fiches dans l'ordre de lecture. */
  order: number[];
  quiz: QuizQuestion[];
}

export const COURS: Record<number, CoursContent> = {
  1: { chapitres: CHAPITRES, fiches: FICHES, order: ORDER, quiz: QUIZ },
  2: { chapitres: CHAPITRES_2, fiches: FICHES_2, order: FICHES_2.map((_, i) => i), quiz: QUIZ_2 },
  3: { chapitres: CHAPITRES_3, fiches: FICHES_3, order: FICHES_3.map((_, i) => i), quiz: QUIZ_3 },
  4: { chapitres: CHAPITRES_4, fiches: FICHES_4, order: FICHES_4.map((_, i) => i), quiz: QUIZ_4 },
};

/** Référence d'un chapitre dans le fil : « 3 » au niveau 1, « 2.3 » au-delà. */
export const coursRef = (level: number, ch: number) => (level === 1 ? String(ch) : `${level}.${ch}`);
export function parseCoursRef(ref: string): [level: number, ch: number] {
  const [a, b] = ref.split(".");
  return b === undefined ? [1, Number(a)] : [Number(a), Number(b)];
}

/** Une leçon retrouvée par son repère (« 1B », « 2.3C ») : son niveau, son titre et son lien. */
export function leconDe(ref: string): { level: number; ref: string; title: string; href: string } | null {
  const level = ref.includes(".") ? Number(ref.split(".")[0]) : 1;
  const c = COURS[level];
  const i = c?.fiches.findIndex((f) => f.ref === ref) ?? -1;
  if (i < 0) return null;
  return { level, ref, title: c.fiches[i].title, href: `/niveau/${level}/cours?f=${c.order.indexOf(i) + 1}` };
}
