import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { NOMADE_CONCEPTIONS } from "./conceptions-nomade";
import { P, w, R, RAILS, fet, m, general, SOL } from "@/content/corrections/n3-nomade";

const grade = (id: string, parts: P[], v: Variant) => gradeConception(m(id), sheetOf(parts), v, 1);

describe("missions de la radio nomade (niveau 3)", () => {
  it("toutes au niveau 3, avec un chapitre, et un corrigé chacune", () => {
    expect(NOMADE_CONCEPTIONS.every((x) => x.level === 3 && x.chapitre)).toBe(true);
    expect(Object.keys(SOL).sort()).toEqual(NOMADE_CONCEPTIONS.map((x) => x.id).sort());
  });
  for (const mission of NOMADE_CONCEPTIONS) {
    it(`${mission.id} : le corrigé vaut 3 étoiles sur chaque variante`, () => {
      mission.variants.forEach((v, i) => {
        const g = gradeConception(mission, sheetOf(SOL[mission.id](v, i)), v, 1);
        expect(g.checks.filter((c) => !c.ok).map((c) => `${i}: ${c.text}`)).toEqual([]);
        expect(g.stars).toBe(3);
      });
    }, 60000);
  }
  it("la radio en panne de départ ne marche pas", () => {
    const v = m("n-panne").variants[0];
    expect(grade("n-panne", m("n-panne").start!(v), v).stars).toBe(0);
  });
  it("sans MOSFET de protection, la certification est refusée", () => {
    const v = m("nomade-complete").variants[0];
    const parts = SOL["nomade-complete"](v, 0).filter((p) => !(p.kind === "pmos" && p.a[0] === 2)).concat([w([3, 1], [3, 3])]);
    expect(grade("nomade-complete", parts, v).stars).toBe(0);
  });
  it("un sélecteur sans tirage sur les grilles est refusé", () => {
    const v = m("n-selecteur").variants[0];
    const parts = SOL["n-selecteur"](v, 0).filter((p) => !(p.kind === "resistance" && (p.ohms ?? 0) === 100000));
    expect(grade("n-selecteur", parts, v).stars).toBe(0);
  });
});
