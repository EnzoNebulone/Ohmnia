import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { BJT_CONCEPTIONS } from "./conceptions-bjt";
import { P, w, R, RAILS, npn, m, preset, switched, bridge, amp, zenerBase, SOL } from "@/content/corrections/n2-bjt";

describe("missions du niveau 2", () => {
  it("toutes au niveau 2, avec un chapitre et les trois paliers", () => {
    expect(BJT_CONCEPTIONS.every((x) => x.level === 2 && x.chapitre)).toBe(true);
    for (const d of ["facile", "moyen", "difficile"]) expect(BJT_CONCEPTIONS.filter((x) => x.difficulty === d).length).toBeGreaterThanOrEqual(2);
    expect(Object.keys(SOL).sort()).toEqual(BJT_CONCEPTIONS.map((x) => x.id).sort());
  });
  for (const mission of BJT_CONCEPTIONS) {
    it(`${mission.id} : le corrigé vaut 3 étoiles sur chaque variante`, () => {
      mission.variants.forEach((v, i) => {
        const g = gradeConception(mission, sheetOf(SOL[mission.id](v, i)), v, 1);
        expect(g.checks.filter((c) => !c.ok).map((c) => `${i}: ${c.text}`)).toEqual([]);
        expect(g.stars).toBe(3);
      });
    }, 60000);
  }
  it("un interrupteur sans transistor ne suffit pas", () => {
    const v = m("b-commande").variants[0];
    const g = gradeConception(m("b-commande"), sheetOf([...RAILS, { kind: "inter", a: [2, 0], b: [2, 2] }, R([2, 2], [2, 4], 470), { kind: "led", a: [2, 4], b: [2, 6], color: "rouge" }, w([2, 6], [2, 8])]), v, 1);
    expect(g.stars).toBe(0);
  });
  it("sans diode de roue libre, la surtension est détectée", () => {
    const v = m("b-relais").variants[0];
    const sheet = SOL["b-relais"](v, 0).filter((p) => p.kind !== "diode");
    const g = gradeConception({ ...m("b-relais"), need: { bobine: 1, inter: 1, npn: 1 } }, sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("collecteur"))).toBe(true);
  });
  it("la source de courant à pont résistif suit la pile : refusée", () => {
    const v = m("b-source").variants[0];
    const sheet = [...bridge(10000, 6800), w([6, 0], [6, 1]), { kind: "led", a: [6, 1], b: [6, 3], color: "blanc" } as P, R([6, 5], [6, 7], 220), w([6, 7], [6, 8])];
    const g = gradeConception(m("b-source"), sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("suit la pile"))).toBe(true);
  });
  it("push-pull sans diodes : la zone morte est signalée", () => {
    const v = m("b-pushpull").variants[0];
    // Les bases reliées directement à l'entrée (deux petites résistances à la place des diodes).
    const sheet = SOL["b-pushpull"](v, 0).filter((p) => p.kind !== "diode" && p.kind !== "resistance");
    sheet.push(R([4, 2], [4, 4], 1), R([4, 4], [4, 6], 1));
    const g = gradeConception(m("b-pushpull"), sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("Pré-polarise"))).toBe(true);
    expect(g.stars).toBe(1);
  });
});
