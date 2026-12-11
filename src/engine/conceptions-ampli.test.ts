import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { AMPLI_CONCEPTIONS, PANNE_OK } from "./conceptions-ampli";
import { P, w, R, RAILS, Q, Qm, m, preset, pair, SOL } from "@/content/corrections/n2-ampli";

const grade = (id: string, parts: P[], v: Variant) => gradeConception(m(id), sheetOf(parts), v, 1);

describe("missions de l'ampli (niveau 2)", () => {
  it("toutes au niveau 2, avec un chapitre, et un corrigé chacune", () => {
    expect(AMPLI_CONCEPTIONS.every((x) => x.level === 2 && x.chapitre)).toBe(true);
    expect(Object.keys(SOL).sort()).toEqual(AMPLI_CONCEPTIONS.map((x) => x.id).sort());
  });
  for (const mission of AMPLI_CONCEPTIONS) {
    it(`${mission.id} : le corrigé vaut 3 étoiles sur chaque variante`, () => {
      mission.variants.forEach((v, i) => {
        const g = gradeConception(mission, sheetOf(SOL[mission.id](v, i)), v, 1);
        expect(g.checks.filter((c) => !c.ok).map((c) => `${i}: ${c.text}`)).toEqual([]);
        expect(g.stars).toBe(3);
      });
    }, 60000);
  }
  it("le préampli muet de départ ne marche pas", () => {
    const v = m("a-panne").variants[0];
    expect(grade("a-panne", m("a-panne").start!(v), v).stars).toBe(0);
  });
  it("sans retard sur la base, le relais colle tout de suite", () => {
    const v = m("a-anti-ploc").variants[0];
    const parts = SOL["a-anti-ploc"](v, 0).filter((p) => p.kind !== "condensateur");
    const g = gradeConception({ ...m("a-anti-ploc"), need: { bobine: 1, npn: 1, diode: 1 } }, sheetOf(parts), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("colle tout de suite"))).toBe(true);
  });
  it("une base polarisée depuis le + ne tient pas avec β = 300", () => {
    const v = m("a-boucle").variants[0];
    const parts = [...RAILS, R([6, 0], [6, 3], 4700), Q(6, 4), w([6, 5], [6, 8]), R([5, 0], [5, 4], 680000)];
    expect(grade("a-boucle", parts, v).stars).toBe(0);
  });
  it("sans limitation, le court-circuit est refusé", () => {
    const v = m("a-limite").variants[0];
    const parts = SOL["a-limite"](v, 0).filter((p) => !(p.kind === "npn" && p.a[0] === 5 && p.a[1] === 6));
    expect(grade("a-limite", parts, v).stars).toBe(0);
  });
  it("le tampon sans transistor charge le détecteur", () => {
    const v = m("a-tampon").variants[0];
    const parts: P[] = [...RAILS, { kind: "condensateur", a: [4, 4], b: [4, 6], farads: 1e-5 }, { kind: "gbf", a: [4, 6], b: [4, 8], wave: preset("a-tampon", v) }, w([4, 4], [6, 4]),
      { kind: "charge", a: [6, 4], b: [6, 6], ohms: v.load! }, w([6, 6], [6, 8]), w([6, 4], [8, 4]), { kind: "oscillo", a: [8, 4], b: [8, 6], ch: 1 }, w([8, 6], [8, 8])];
    expect(grade("a-tampon", parts, v).stars).toBe(0);
  });
});
