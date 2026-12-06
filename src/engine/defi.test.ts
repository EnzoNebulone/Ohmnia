import { describe, expect, it } from "vitest";
import { DEFIS, checkAnswer, generateQuestion } from "./defi";

describe("défi", () => {
  it("génère des questions avec une réponse positive", () => {
    for (let k = 0; k < 200; k++) {
      const q = generateQuestion();
      expect(q.answer).toBeGreaterThan(0);
      expect(q.text.length).toBeGreaterThan(10);
    }
  });
  it("accepte la virgule et une tolérance de 3 %", () => {
    const q = { text: "", unit: "mA" as const, answer: 9 };
    expect(checkAnswer(q, "9")).toBe(true);
    expect(checkAnswer(q, "9,2")).toBe(true);
    expect(checkAnswer(q, "9,5")).toBe(false);
    expect(checkAnswer(q, "abc")).toBeNull();
  });
});

describe("liste des défis", () => {
  it("chaque défi ne tire que ses familles de questions", () => {
    for (const d of DEFIS) {
      for (let k = 0; k < 50; k++) {
        const q = generateQuestion(Math.random, d.kinds);
        if (q.options) {
          expect(q.options).toHaveLength(4);
          expect(checkAnswer(q, String(q.answer))).toBe(true);
          expect(checkAnswer(q, String((q.answer + 1) % 4))).toBe(false);
        } else expect(q.answer).toBeGreaterThan(0);
        if (d.id === "couleurs") expect(q.bands).toHaveLength(4);
        else expect(q.bands).toBeUndefined();
      }
    }
  });
  it("le code couleur se lit correctement", () => {
    const q = generateQuestion(() => 0, ["couleurs"]);
    expect(q.answer).toBe(10);
    expect(q.text).toContain("marron, noir, noir, or");
  });
  it("accepte le suffixe k", () => {
    expect(checkAnswer({ text: "", unit: "Ω", answer: 2200 }, "2,2k")).toBe(true);
    expect(checkAnswer({ text: "", unit: "Ω", answer: 2200 }, "2 200")).toBe(true);
  });
});
