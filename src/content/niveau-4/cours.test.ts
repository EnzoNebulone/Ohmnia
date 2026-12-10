import { describe, expect, it } from "vitest";
import { FICHES_4, CHAPITRES_4, QUIZ_4 } from "./cours";

describe("cours du niveau 4 · le studio de la radio", () => {
  it("chaque section a ses leçons et ses questions de quiz", () => {
    expect(CHAPITRES_4).toHaveLength(10);
    CHAPITRES_4.forEach((_, c) => {
      expect(FICHES_4.filter((f) => f.chapitre === c + 1).length, `4.${c + 1}`).toBeGreaterThanOrEqual(3);
      expect(QUIZ_4.filter((q) => q.chapitre === c + 1).length, `quiz 4.${c + 1}`).toBeGreaterThanOrEqual(7);
    });
    for (const q of QUIZ_4) {
      expect(q.answer, q.question).toBeLessThan(q.options.length);
      expect(new Set(q.options).size, q.question).toBe(q.options.length);
    }
  });
  it("aucune mention d'un livre", () => {
    expect(JSON.stringify(QUIZ_4)).not.toMatch(/du livre|exercice \d|Art of Electronics|Horowitz|Hill/i);
  });
});
