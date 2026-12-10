import { describe, expect, it } from "vitest";
import { COURS } from "../cours";
import { GENERATED, num, si } from "./generate";
import { QUIZ_SIZE, drawQuiz } from "./draw";
import { QUIZ_1_POOL } from "./plus";
import { OLD_TO_SECTION } from "../niveau-1/cours";
import { EMPTY_PROGRESS, quizPassed, withCourse } from "@/lib/progress";

function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

describe("quiz aléatoire", () => {
  it("formate les valeurs à la française", () => {
    expect(si(0.02, "A")).toBe("20 mA");
    expect(si(4700, "Ω")).toBe("4,7 kΩ");
    expect(num(0.47)).toBe("0,47");
  });

  it("chaque chapitre a de quoi tirer un essai complet", () => {
    for (const level of [1, 2, 3, 4]) {
      COURS[level].chapitres.forEach((_, c) => {
        const pool = COURS[level].quiz.filter((q) => q.chapitre === c + 1).length + (GENERATED[level]?.[c + 1]?.length ?? 0);
        expect(pool, `niveau ${level} chapitre ${c + 1}`).toBeGreaterThanOrEqual(QUIZ_SIZE + 1);
      });
    }
  });

  it("les questions tirées sont valides et changent d'un essai à l'autre", () => {
    const rnd = seeded(42);
    for (const level of [1, 2, 3, 4]) {
      COURS[level].chapitres.forEach((_, c) => {
        const seen = new Set<string>();
        for (let t = 0; t < 30; t++) {
          const qs = drawQuiz(level, c + 1, rnd);
          expect(qs).toHaveLength(QUIZ_SIZE);
          for (const q of qs) {
            expect(q.chapitre).toBe(c + 1);
            expect(q.options).toHaveLength(4);
            expect(new Set(q.options).size).toBe(4);
            expect(q.answer).toBeGreaterThanOrEqual(0);
            expect(q.answer).toBeLessThan(4);
            expect(q.options.join(" ")).not.toMatch(/NaN|Infinity|undefined/);
          }
          seen.add(qs.map((q) => q.question).join("|"));
        }
        expect(seen.size).toBeGreaterThan(5);
      });
    }
  });

  it("un sans-faute valide le chapitre, les anciens sans-faute restent acquis", () => {
    const p = withCourse(EMPTY_PROGRESS, 2, (c) => ({ ...c, passed: [3] }));
    expect(quizPassed(p, 2, 3)).toBe(true);
    expect(quizPassed(p, 2, 4)).toBe(false);
    const old = { ...EMPTY_PROGRESS, quiz: Object.fromEntries(COURS[1].quiz.slice(0, 20).map((q, i) => [i, q.answer])) };
    // Les 20 questions d'avant la v2.1, rangées dans les sections du niveau : chaque section touchée reste acquise.
    for (const ch of new Set(COURS[1].quiz.slice(0, 20).map((q) => q.chapitre))) expect(quizPassed(old, 1, ch)).toBe(true);
    // Les nouvelles questions arrivent juste après les anciennes, rangées par section.
    expect(COURS[1].quiz[20]).toEqual({ ...QUIZ_1_POOL[0], chapitre: OLD_TO_SECTION[QUIZ_1_POOL[0].chapitre] });
  });
});
