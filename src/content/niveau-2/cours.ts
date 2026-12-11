/** Niveau 2 · l'ampli à transistors : les fiches sont les leçons interactives. */
import type { Fiche } from "../niveau-1/cours";
import { CHAPITRES_2, LECONS_2 } from "../lecons/niveau-2";
export { QUIZ_2 } from "./quiz";
export { CHAPITRES_2 };

export const FICHES_2: Fiche[] = LECONS_2.map((l) => ({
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
