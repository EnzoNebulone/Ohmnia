import { describe, expect, it } from "vitest";
import { checkAnswer, generateQuestion } from "./defi";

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
