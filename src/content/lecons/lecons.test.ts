import { describe, expect, it } from "vitest";
import { LECONS_1 } from "./niveau-1";
import { RADIO_MODULES } from "./niveau-1/radio";
import { etoiles, juste, parseValeur } from "./types";
import { SCHEMA_IDS } from "@/components/schemas";
import { LABS } from "@/components/lecons/labs";

describe("leçons interactives du niveau 1", () => {
  it("couvrent les 10 sections du livre, dans l'ordre", () => {
    const secs = LECONS_1.map((l) => l.section);
    expect(secs).toEqual([...secs].sort((a, b) => a - b));
    expect(new Set(secs)).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    expect(RADIO_MODULES.map((m) => m.section)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("chaque leçon a des exercices et finit par un bilan", () => {
    for (const l of LECONS_1) {
      expect(l.ecrans.at(-1)?.k, l.ref).toBe("bilan");
      expect(l.ecrans.filter((e) => e.k === "qcm" || e.k === "calcul" || e.k === "labo" || e.k === "exemple").length, l.ref).toBeGreaterThanOrEqual(2);
      expect(l.goal.length, l.ref).toBeGreaterThan(20);
    }
  });

  it("schémas et mini-labos existent, réponses cohérentes", () => {
    for (const l of LECONS_1) {
      for (const e of l.ecrans) {
        const at = `${l.ref} · ${"titre" in e ? e.titre : "question" in e ? e.question : e.k}`;
        if ("schema" in e && e.schema) expect(SCHEMA_IDS, at).toContain(e.schema);
        if (e.k === "labo") expect(LABS[e.labo], at).toBeDefined();
        if (e.k === "qcm") {
          expect(Number.isInteger(e.answer), at).toBe(true);
          expect(e.answer, at).toBeGreaterThanOrEqual(0);
          expect(e.answer, at).toBeLessThan(e.options.length);
          expect(new Set(e.options).size, at).toBe(e.options.length);
        }
        if (e.k === "calcul") {
          expect(Number.isFinite(e.reponse), at).toBe(true);
          expect(e.solution.length, at).toBeGreaterThan(0);
          // La réponse attendue, écrite comme dans la solution, est acceptée.
          expect(juste(e.reponse, e.reponse, e.tol), at).toBe(true);
        }
        if (e.k === "exemple") expect(e.etapes.length, at).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("lit les valeurs comme on les écrit sur l'établi", () => {
    expect(parseValeur("4,7k")).toBeCloseTo(4700);
    expect(parseValeur("4k7")).toBeCloseTo(4700);
    expect(parseValeur("2R2")).toBeCloseTo(2.2);
    expect(parseValeur("100n")).toBeCloseTo(1e-7);
    expect(parseValeur("3,3µ")).toBeCloseTo(3.3e-6);
    expect(parseValeur("1,5e-3")).toBeCloseTo(0.0015);
    expect(parseValeur("abc")).toBeNull();
    expect(juste(1.03, 1)).toBe(false);
    expect(juste(1.015, 1)).toBe(true);
    expect([etoiles(0), etoiles(2), etoiles(5)]).toEqual([3, 2, 1]);
  });
});
