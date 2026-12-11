import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { STUDIO_CONCEPTIONS } from "./conceptions-studio";
import type { OpModel } from "./circuit";
import { P, w, R, C, m, op, gbf, scope, GND, noninv, SOL } from "@/content/corrections/n4-studio";

const grade = (id: string, parts: P[], v: Variant) => gradeConception(m(id), sheetOf(parts), v, 1);
const fails = (id: string, parts: P[], v: Variant) => gradeConception(m(id), sheetOf(parts), v, 1).checks.filter((c) => !c.ok).map((c) => c.text);

describe("missions du studio de la radio (niveau 4)", () => {
  it("toutes au niveau 4, avec un chapitre, et un corrigé chacune", () => {
    expect(STUDIO_CONCEPTIONS.every((x) => x.level === 4 && x.chapitre)).toBe(true);
    expect(Object.keys(SOL).sort()).toEqual(STUDIO_CONCEPTIONS.map((x) => x.id).sort());
  });
  for (const mission of STUDIO_CONCEPTIONS) {
    it(`${mission.id} : le corrigé vaut 3 étoiles sur chaque variante`, () => {
      mission.variants.forEach((v, i) => {
        const g = gradeConception(mission, sheetOf(SOL[mission.id](v, i)), v, 1);
        expect(g.checks.filter((c) => !c.ok).map((c) => `${i}: ${c.text}`)).toEqual([]);
        expect(g.stars).toBe(3);
      });
    }, 60000);
  }
  it("le préampli en panne de départ ne marche pas", () => {
    const v = m("st-panne").variants[0];
    expect(grade("st-panne", m("st-panne").start!(v), v).stars).toBe(0);
  });
  it("des rapports mal appariés laissent passer le décalage de la ligne", () => {
    const v = m("st-ligne").variants[0];
    const parts = SOL["st-ligne"](v, 0).map((p) => (p.kind === "resistance" && p.a[1] === 4 && p.b[1] === 1 ? { ...p, ohms: 47000 } : p));
    expect(fails("st-ligne", parts, v).some((t) => t.includes("continu"))).toBe(true);
  });
  it("sans condensateur de sortie, le casque reçoit du continu", () => {
    const v = m("studio-complet").variants[0];
    const parts = SOL["studio-complet"](v, 0).filter((p) => p.kind !== "condensateur" || p.a[0] !== 13).concat([w([13, 4], [15, 4])]);
    expect(grade("studio-complet", parts, v).stars).toBe(0);
  });
});
