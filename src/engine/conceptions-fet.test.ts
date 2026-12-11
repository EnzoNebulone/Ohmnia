import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { FET_CONCEPTIONS } from "./conceptions-fet";
import { P, w, R, RAILS, fet, m, preset, gated, SOL } from "@/content/corrections/n3-fet";

describe("missions du niveau 3", () => {
  it("toutes au niveau 3, avec un chapitre et les trois paliers", () => {
    expect(FET_CONCEPTIONS.every((x) => x.level === 3 && x.chapitre)).toBe(true);
    for (const d of ["facile", "moyen", "difficile"]) expect(FET_CONCEPTIONS.filter((x) => x.difficulty === d).length).toBeGreaterThanOrEqual(3);
    expect(Object.keys(SOL).sort()).toEqual(FET_CONCEPTIONS.map((x) => x.id).sort());
  });
  for (const mission of FET_CONCEPTIONS) {
    it(`${mission.id} : le corrigé vaut 3 étoiles sur chaque variante`, () => {
      mission.variants.forEach((v, i) => {
        const g = gradeConception(mission, sheetOf(SOL[mission.id](v, i)), v, 1);
        expect(g.checks.filter((c) => !c.ok).map((c) => `${i}: ${c.text}`)).toEqual([]);
        expect(g.stars).toBe(3);
      });
    }, 60000);
  }
  it("sans diode de roue libre, la surtension de la gâche est détectée", () => {
    const v = m("f-gache").variants[0];
    const sheet = SOL["f-gache"](v, 0).filter((p) => p.kind !== "diode");
    const g = gradeConception({ ...m("f-gache"), need: { bobine: 1, inter: 1, nmos: 1 } }, sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("drain"))).toBe(true);
  });
  it("un fil à la place du MOSFET de protection laisse passer la pile inversée", () => {
    const v = m("f-protection").variants[0];
    const sheet = SOL["f-protection"](v, 0).map((p) => (p.kind === "pmos" ? ({ kind: "fil", a: [6, 1], b: [6, 3] } as P) : p));
    const g = gradeConception({ ...m("f-protection"), need: { charge: 1 } }, sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("inversée"))).toBe(true);
  });
  it("un pont de 10 kΩ sur le suiveur débite trop", () => {
    const v = m("f-suiveur").variants[0];
    const sheet = SOL["f-suiveur"](v, 0).map((p) => (p.kind === "resistance" ? { ...p, ohms: (p.ohms ?? 0) / 47 } : p));
    const g = gradeConception(m("f-suiveur"), sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("Le pont débite"))).toBe(true);
  });
  it("sans tirage de grille, la mission le signale", () => {
    const v = m("f-commande").variants[0];
    const sheet = SOL["f-commande"](v, 0).filter((p) => !(p.kind === "resistance" && p.ohms === 100000));
    const g = gradeConception({ ...m("f-commande"), minR: 1 }, sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("grille et la source"))).toBe(true);
  });
});
