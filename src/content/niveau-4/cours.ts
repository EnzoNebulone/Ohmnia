/** Niveau 4 · le studio de la radio, à amplificateurs opérationnels : les fiches sont les leçons interactives. */
import type { Fiche } from "../niveau-1/cours";
import { CHAPITRES_4, LECONS_4 } from "../lecons/niveau-4";
export { QUIZ_4 } from "./quiz";
export { CHAPITRES_4 };

export const FICHES_4: Fiche[] = LECONS_4.map((l) => ({
  chapitre: l.section,
  title: l.title,
  minutes: l.minutes,
  goal: l.goal,
  blocs: [],
  retenir: l.ecrans.flatMap((e) => (e.k === "bilan" ? e.points : [])),
  ref: l.ref,
  ecrans: l.ecrans,
}));
