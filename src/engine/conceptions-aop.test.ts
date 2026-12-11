import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { AOP_CONCEPTIONS } from "./conceptions-aop";
import type { OpModel } from "./circuit";
import { P, w, R, C, RAILS, GND, m, preset, op, gbf, scope, inverting, noninv, SOL } from "@/content/corrections/n4-aop";

describe("missions du niveau 4", () => {
  it("toutes au niveau 4, avec un chapitre et les trois paliers, au moins une par section", () => {
    expect(AOP_CONCEPTIONS.every((x) => x.level === 4 && x.chapitre)).toBe(true);
    for (const d of ["facile", "moyen", "difficile"]) expect(AOP_CONCEPTIONS.filter((x) => x.difficulty === d).length).toBeGreaterThanOrEqual(4);
    for (let k = 1; k <= 9; k++) expect(AOP_CONCEPTIONS.some((x) => x.chapitre === k)).toBe(true);
    expect(Object.keys(SOL).sort()).toEqual(AOP_CONCEPTIONS.map((x) => x.id).sort());
  });
  for (const mission of AOP_CONCEPTIONS) {
    it(`${mission.id} : le corrigé vaut 3 étoiles sur chaque variante`, () => {
      mission.variants.forEach((v, i) => {
        const g = gradeConception(mission, sheetOf(SOL[mission.id](v, i)), v, 1);
        expect(g.checks.filter((c) => !c.ok).map((c) => `${i}: ${c.text}`)).toEqual([]);
        expect(g.stars).toBe(3);
      });
    }, 60000);
  }
  const fails = (id: string, sheet: P[], word: string, i = 0) => {
    const v = m(id).variants[i];
    const g = gradeConception(m(id), sheetOf(sheet), v, 1);
    expect(g.stars, g.checks.map((c) => c.text).join(" | ")).toBeLessThan(3);
    expect(g.checks.some((c) => !c.ok && c.text.includes(word)), g.checks.map((c) => c.text).join(" | ")).toBe(true);
  };
  it("un seul étage de gain 100 n'a pas assez de bande", () => {
    const v = m("a-bande").variants[0];
    fails("a-bande", inverting("a-bande", v, 1000, 100000), "Un seul étage");
  });
  it("un LM358 est trop lent pour le sonar", () => {
    const v = m("a-slew").variants[0];
    fails("a-slew", noninv("a-slew", v, 1000, 3900, "lm358"), "pas assez rapide");
  });
  it("un LM358 est trop lent là où le µA741 passe", () => {
    const v = m("a-741").variants[0];
    fails("a-741", noninv("a-741", v, 1000, 4700, "lm358"), "triangle");
  });
  it("un LM358 ne monte pas jusqu'au rail", () => {
    const sheet = SOL["a-rail"](m("a-rail").variants[0], 0).map((p) => (p.kind === "aop" ? { ...p, model: "lm358" as const } : p));
    fails("a-rail", sheet, "rail à rail");
  });
  it("la contre-réaction prise sur la base laisse perdre le VBE", () => {
    const v = m("a-booster").variants[0];
    const sheet = SOL["a-booster"](v, 0).map((p) => (p.kind === "fil" && p.a[0] === 4 && p.a[1] === 5 ? w([4, 5], [7, 5]) : p)).concat([w([7, 5], [7, 4])]);
    fails("a-booster", sheet, "VBE");
  });
  it("trop de gain fait écrêter la sono", () => {
    const v = m("a-sature").variants[0];
    fails("a-sature", noninv("a-sature", v, 1000, 15000), "écrête");
  });
  it("sans polarisation à mi-tension, l'ampli sur une seule pile écrête", () => {
    const v = m("a-unique").variants[0];
    const sheet = SOL["a-unique"](v, 0).filter((p) => !(p.kind === "resistance" && p.a[0] === 5 && p.a[1] === 0));
    fails("a-unique", sheet, "Polarise");
  });
});

