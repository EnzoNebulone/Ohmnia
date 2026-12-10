import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, type Progress } from "./progress";
import { conclure, difficulte, engager, enjeuOf, LEGENDE, PALIERS, rangOf, rangState, solderAbandon } from "./rang";

describe("rang classé du versus", () => {
  it("paliers et divisions", () => {
    expect(rangOf(0).nom).toBe("Cuivre III");
    expect(rangOf(150).nom).toBe("Cuivre II");
    expect(rangOf(299).nom).toBe("Cuivre I");
    expect(rangOf(300).nom).toBe("Bronze III");
    expect(rangOf(950).nom).toBe("Or III");
    expect(rangOf(LEGENDE - 1).suivant).toBe("Légende");
    expect(rangOf(LEGENDE).nom).toBe("Légende");
    expect(rangOf(LEGENDE + 5000).nom).toBe("Légende");
    expect(rangOf(-20).points).toBe(0);
  });
  it("plus on monte, moins on gagne et plus on perd", () => {
    for (let i = 1; i < PALIERS.length; i++) {
      expect(PALIERS[i].gain).toBeLessThan(PALIERS[i - 1].gain);
      expect(PALIERS[i].perte).toBeGreaterThan(PALIERS[i - 1].perte);
    }
    expect(PALIERS.at(-1)!.perte).toBeGreaterThan(PALIERS.at(-1)!.gain);
    expect(difficulte(0)).toBe(0);
    expect(difficulte(LEGENDE)).toBe(1);
  });
  it("une victoire monte, une défaite descend, la série donne un bonus", () => {
    let p: Progress = { ...EMPTY_PROGRESS, versus: { joues: 0, gagnes: 0, parBot: {}, rang: { points: 280, best: 280, serie: 0 } } };
    p = engager(p, "a");
    expect(rangState(p).points).toBe(280 - PALIERS[0].perte);
    let c = conclure(p, true);
    expect(c.bilan.apres).toBe(280 + PALIERS[0].gain);
    expect(c.bilan.monte).toBe(true);
    expect(rangState(c.p).serie).toBe(1);
    p = conclure(engager(c.p, "b"), true).p;
    expect(enjeuOf(rangState(p).points, rangState(p).serie).gain).toBeGreaterThan(PALIERS[1].gain);
    c = conclure(engager(p, "c"), false);
    expect(c.bilan.delta).toBe(-PALIERS[1].perte);
    expect(rangState(c.p).serie).toBe(0);
    expect(rangState(c.p).best).toBeGreaterThan(rangState(c.p).points);
    expect(rangState(c.p).vus).toEqual(["c", "b", "a"]);
    expect(c.p.versus!.joues).toBe(3);
    expect(c.p.versus!.gagnes).toBe(2);
  });
  it("on ne descend pas sous zéro, et un abandon coûte une défaite", () => {
    const p = engager(EMPTY_PROGRESS, "x");
    expect(rangState(p).points).toBe(0);
    const ab = solderAbandon(p)!;
    expect(ab.perte).toBe(PALIERS[0].perte);
    expect(rangState(ab.p).enCours).toBeUndefined();
    expect(solderAbandon(ab.p)).toBeNull();
  });
});
