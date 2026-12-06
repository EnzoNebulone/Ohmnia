import { COURS } from "../cours";
import type { QuizQuestion } from "../niveau-1/cours";
import { GENERATED } from "./generate";

/** Nombre de questions par essai de quiz. */
export const QUIZ_SIZE = 5;

function shuffle<T>(xs: T[], rnd: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Mélange les réponses d'une question en gardant la bonne. */
function shuffleOptions(q: QuizQuestion, rnd: () => number): QuizQuestion {
  const order = shuffle(q.options.map((_, i) => i), rnd);
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

/**
 * Un essai de quiz : des questions tirées au hasard dans le chapitre, dont jusqu'à deux calculs
 * aux valeurs nouvelles, réponses mélangées. Chaque essai repart de zéro.
 */
export function drawQuiz(level: number, ch: number, rnd: () => number = Math.random): QuizQuestion[] {
  const fixed = shuffle(COURS[level].quiz.filter((q) => q.chapitre === ch), rnd);
  const gens = shuffle(GENERATED[level]?.[ch] ?? [], rnd).slice(0, 2).map((g) => g(rnd));
  const n = Math.min(QUIZ_SIZE, fixed.length + gens.length);
  const picked = [...gens, ...fixed].slice(0, n);
  return shuffle(picked, rnd).map((q) => shuffleOptions(q, rnd));
}
