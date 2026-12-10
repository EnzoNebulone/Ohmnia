import { describe, expect, it } from "vitest";
import { FICHES_3, CHAPITRES_3, QUIZ_3 } from "./cours";

describe("cours du niveau 3 · la radio nomade", () => {
  it("chaque section a ses leçons et ses questions de quiz", () => {
    expect(CHAPITRES_3).toHaveLength(10);
    CHAPITRES_3.forEach((_, c) => {
      expect(FICHES_3.filter((f) => f.chapitre === c + 1).length, `3.${c + 1}`).toBeGreaterThanOrEqual(3);
      expect(QUIZ_3.filter((q) => q.chapitre === c + 1).length, `quiz 3.${c + 1}`).toBeGreaterThanOrEqual(7);
    });
    for (const q of QUIZ_3) {
      expect(q.answer, q.question).toBeLessThan(q.options.length);
      expect(new Set(q.options).size, q.question).toBe(q.options.length);
    }
  });
  it("aucune mention d'un livre", () => {
    expect(JSON.stringify(QUIZ_3)).not.toMatch(/du livre|exercice \d|Art of Electronics|Horowitz|Hill/i);
  });
});
