/** Niveau 3 · la radio nomade, à transistors à effet de champ : les fiches sont les leçons interactives. */
import type { Fiche } from "../niveau-1/cours";
import { CHAPITRES_3, LECONS_3 } from "../lecons/niveau-3";
export { QUIZ_3 } from "./quiz";
export { CHAPITRES_3 };

export const FICHES_3: Fiche[] = LECONS_3.map((l) => ({
  chapitre: l.section,
  title: l.title,
  minutes: l.minutes,
  goal: l.goal,
  blocs: [],
  retenir: l.ecrans.flatMap((e) => (e.k === "bilan" ? e.points : [])),
  ref: l.ref,
  ecrans: l.ecrans,
}));
