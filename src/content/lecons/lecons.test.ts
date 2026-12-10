import { describe, expect, it } from "vitest";
import { LECONS_1, LECONS_1_V42, LECONS_1_V43, LECONS_1_V52, REPRISES_1 } from "./niveau-1";
import { RADIO_MODULES } from "./niveau-1/radio";
import { AMPLI_MODULES, CHAPITRES_2, LECONS_2 } from "./niveau-2";
import { CHAPITRES_3, LECONS_3, NOMADE_MODULES } from "./niveau-3";
import { CHAPITRES_4, LECONS_4, STUDIO_MODULES } from "./niveau-4";
import { etoiles, juste, parseValeur } from "./types";
import { SCHEMA_IDS } from "@/components/schemas";
import { LABS } from "@/components/lecons/labs";

describe("leçons interactives du niveau 1", () => {
  it("couvrent les 10 sections du niveau, dans l'ordre", () => {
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

  it("chaque ancienne leçon pointe vers des leçons qui existent", () => {
    const refs = new Set(LECONS_1.map((l) => l.ref));
    expect(LECONS_1_V42).toHaveLength(44);
    // v4.42 → v4.43 → v4.44 : chaque repère d'avant a un et un seul successeur, et réciproquement.
    const v44 = new Map(LECONS_1_V43);
    const v52 = new Set(LECONS_1_V52.map(([o]) => o));
    expect(LECONS_1_V43).toHaveLength(LECONS_1_V52.length);
    expect(new Set(LECONS_1_V43.map(([, n]) => n))).toEqual(v52);
    for (const o of LECONS_1_V42) for (const v of o.vers) expect(v52, o.ref).toContain(v44.get(v));
    expect(new Set(LECONS_1_V42.flatMap((o) => o.vers).map((v) => v44.get(v)))).toEqual(v52);
    // v4.53 : chaque leçon d'aujourd'hui reprend au moins une leçon de la v4.52, et rien ne pointe dans le vide.
    // Chaque réécriture pointe vers les leçons que connaît la suivante ; la dernière, vers celles d'aujourd'hui.
    REPRISES_1.forEach((rep, k) => {
      const suite = new Set(REPRISES_1[k + 1]?.ordre.map(([o]) => o) ?? refs);
      expect(new Set(rep.ordre.flatMap(([, n]) => n)), `v${rep.v}`).toEqual(suite);
    });
  });

  it("aucune mention d'un livre ni de ses exercices dans les leçons", () => {
    const text = JSON.stringify(LECONS_1);
    expect(text).not.toMatch(/du livre|exercice \d|Art of Electronics|Horowitz/i);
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

describe("leçons interactives du niveau 2 · l'ampli", () => {
  it("couvrent les 10 sections, dans l'ordre, avec un module de l'ampli chacune", () => {
    const secs = LECONS_2.map((l) => l.section);
    expect(secs).toEqual([...secs].sort((a, b) => a - b));
    expect(new Set(secs)).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    expect(AMPLI_MODULES.map((m) => m.section)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(CHAPITRES_2).toHaveLength(10);
    const refs = LECONS_2.map((l) => l.ref);
    expect(new Set(refs).size).toBe(refs.length);
    for (const l of LECONS_2) expect(l.ref.startsWith(`2.${l.section}`), l.ref).toBe(true);
    // Aucun repère commun avec le niveau 1 (les étoiles sont rangées par repère).
    for (const r of refs) expect(LECONS_1.some((l) => l.ref === r), r).toBe(false);
  });

  it("chaque leçon a des exercices, six écrans au moins, et finit par un bilan", () => {
    for (const l of LECONS_2) {
      expect(l.ecrans.at(-1)?.k, l.ref).toBe("bilan");
      expect(l.ecrans.length, l.ref).toBeGreaterThanOrEqual(6);
      expect(l.ecrans.filter((e) => e.k === "qcm" || e.k === "calcul" || e.k === "labo" || e.k === "exemple").length, l.ref).toBeGreaterThanOrEqual(2);
      expect(l.goal.length, l.ref).toBeGreaterThan(20);
    }
  });

  it("schémas et mini-labos existent, réponses cohérentes", () => {
    for (const l of LECONS_2) {
      for (const e of l.ecrans) {
        const at = `${l.ref} · ${"titre" in e ? e.titre : "question" in e ? e.question : e.k}`;
        if ("schema" in e && e.schema) expect(SCHEMA_IDS, at).toContain(e.schema);
        if (e.k === "labo") expect(LABS[e.labo], at).toBeDefined();
        if (e.k === "qcm") {
          expect(e.answer, at).toBeGreaterThanOrEqual(0);
          expect(e.answer, at).toBeLessThan(e.options.length);
          expect(new Set(e.options).size, at).toBe(e.options.length);
        }
        if (e.k === "calcul") {
          expect(Number.isFinite(e.reponse), at).toBe(true);
          expect(e.solution.length, at).toBeGreaterThan(0);
        }
      }
    }
  });

  it("aucune mention d'un livre ni de ses exercices", () => {
    expect(JSON.stringify(LECONS_2)).not.toMatch(/du livre|exercice \d|Art of Electronics|Horowitz|Hill/i);
  });
});

describe("leçons interactives du niveau 3 · la radio nomade", () => {
  it("couvrent les 10 sections, dans l'ordre, avec un module de la radio nomade chacune", () => {
    const secs = LECONS_3.map((l) => l.section);
    expect(secs).toEqual([...secs].sort((a, b) => a - b));
    expect(new Set(secs)).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    expect(NOMADE_MODULES.map((m) => m.section)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(CHAPITRES_3).toHaveLength(10);
    const refs = LECONS_3.map((l) => l.ref);
    expect(new Set(refs).size).toBe(refs.length);
    for (const l of LECONS_3) expect(l.ref.startsWith(`3.${l.section}`), l.ref).toBe(true);
    for (const r of refs) expect([...LECONS_1, ...LECONS_2].some((l) => l.ref === r), r).toBe(false);
  });

  it("chaque leçon a des exercices, six écrans au moins, et finit par un bilan", () => {
    for (const l of LECONS_3) {
      expect(l.ecrans.at(-1)?.k, l.ref).toBe("bilan");
      expect(l.ecrans.length, l.ref).toBeGreaterThanOrEqual(6);
      expect(l.ecrans.filter((e) => e.k === "qcm" || e.k === "calcul" || e.k === "labo" || e.k === "exemple").length, l.ref).toBeGreaterThanOrEqual(2);
      expect(l.goal.length, l.ref).toBeGreaterThan(20);
    }
  });

  it("schémas et mini-labos existent, réponses cohérentes", () => {
    for (const l of LECONS_3) {
      for (const e of l.ecrans) {
        const at = `${l.ref} · ${"titre" in e ? e.titre : "question" in e ? e.question : e.k}`;
        if ("schema" in e && e.schema) expect(SCHEMA_IDS, at).toContain(e.schema);
        if (e.k === "labo") expect(LABS[e.labo], at).toBeDefined();
        if (e.k === "qcm") {
          expect(e.answer, at).toBeGreaterThanOrEqual(0);
          expect(e.answer, at).toBeLessThan(e.options.length);
          expect(new Set(e.options).size, at).toBe(e.options.length);
        }
        if (e.k === "calcul") {
          expect(Number.isFinite(e.reponse), at).toBe(true);
          expect(e.solution.length, at).toBeGreaterThan(0);
        }
      }
    }
  });

  it("aucune mention d'un livre ni de ses exercices", () => {
    expect(JSON.stringify(LECONS_3)).not.toMatch(/du livre|exercice \d|Art of Electronics|Horowitz|Hill/i);
  });
});

describe("leçons interactives du niveau 4 · le studio de la radio", () => {
  it("couvrent les 10 sections, dans l'ordre, avec un module du studio chacune", () => {
    const secs = LECONS_4.map((l) => l.section);
    expect(secs).toEqual([...secs].sort((a, b) => a - b));
    expect(new Set(secs)).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    expect(STUDIO_MODULES.map((m) => m.section)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(CHAPITRES_4).toHaveLength(10);
    const refs = LECONS_4.map((l) => l.ref);
    expect(new Set(refs).size).toBe(refs.length);
    for (const l of LECONS_4) expect(l.ref.startsWith(`4.${l.section}`), l.ref).toBe(true);
    for (const r of refs) expect([...LECONS_1, ...LECONS_2, ...LECONS_3].some((l) => l.ref === r), r).toBe(false);
  });

  it("chaque leçon a des exercices, six écrans au moins, et finit par un bilan", () => {
    for (const l of LECONS_4) {
      expect(l.ecrans.at(-1)?.k, l.ref).toBe("bilan");
      expect(l.ecrans.length, l.ref).toBeGreaterThanOrEqual(6);
      expect(l.ecrans.filter((e) => e.k === "qcm" || e.k === "calcul" || e.k === "labo" || e.k === "exemple").length, l.ref).toBeGreaterThanOrEqual(2);
      expect(l.goal.length, l.ref).toBeGreaterThan(20);
    }
  });

  it("schémas et mini-labos existent, réponses cohérentes", () => {
    for (const l of LECONS_4) {
      for (const e of l.ecrans) {
        const at = `${l.ref} · ${"titre" in e ? e.titre : "question" in e ? e.question : e.k}`;
        if ("schema" in e && e.schema) expect(SCHEMA_IDS, at).toContain(e.schema);
        if (e.k === "labo") expect(LABS[e.labo], at).toBeDefined();
        if (e.k === "qcm") {
          expect(e.answer, at).toBeGreaterThanOrEqual(0);
          expect(e.answer, at).toBeLessThan(e.options.length);
          expect(new Set(e.options).size, at).toBe(e.options.length);
        }
        if (e.k === "calcul") {
          expect(Number.isFinite(e.reponse), at).toBe(true);
          expect(e.solution.length, at).toBeGreaterThan(0);
        }
      }
    }
  });

  it("aucune mention d'un livre ni de ses exercices", () => {
    expect(JSON.stringify(LECONS_4)).not.toMatch(/du livre|exercice \d|Art of Electronics|Horowitz|Hill/i);
  });
});
