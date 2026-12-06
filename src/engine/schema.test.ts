import { describe, expect, it } from "vitest";
import { CONCEPTIONS, canPlace, danglingEnds, gradeConception, junctions, sheetOf, simulate, type SPart, type Variant } from "./schema";
import { E12 } from "./e12";
import { LEDS, type LedColor } from "./leds";

type P = Omit<SPart, "id">;
const wire = (a: [number, number], b: [number, number]): P => ({ kind: "fil", a, b });
const R = (a: [number, number], b: [number, number], ohms: number): P => ({ kind: "resistance", a, b, ohms });
const D = (a: [number, number], b: [number, number], color: LedColor): P => ({ kind: "led", a, b, color });
const S = (a: [number, number], b: [number, number]): P => ({ kind: "inter", a, b, closed: false });
const G: P = { kind: "pile", a: [1, 2], b: [1, 5] };
/** La valeur E12 qui donne un courant le plus proche du milieu de la plage. */
const rFor = (u: number, v: Variant) => [...E12].sort((x, y) => Math.abs((u / x) * 1000 - (v.min + v.max) / 2) - Math.abs((u / y) * 1000 - (v.min + v.max) / 2))[0];
const m = (id: string) => CONCEPTIONS.find((x) => x.id === id)!;

describe("feuille de schéma", () => {
  it("pose les composants à l'horizontale ou à la verticale, avec la place du symbole", () => {
    expect(canPlace("resistance", [0, 0], [2, 0])).toBeNull();
    expect(canPlace("resistance", [0, 0], [1, 0])).not.toBeNull();
    expect(canPlace("fil", [0, 0], [1, 1])).not.toBeNull();
    expect(canPlace("fil", [0, 0], [0, 1])).toBeNull();
  });
  it("un fil se branche en cours de route, une jonction s'affiche, une patte en l'air se voit", () => {
    const s = sheetOf([G, wire([1, 2], [6, 2]), R([4, 2], [4, 5], 1000), wire([1, 5], [4, 5])]);
    expect(junctions(s).map(String)).toContain("4,2");
    expect(danglingEnds(s).map(String)).toContain("6,2");
    expect(simulate(s, 9).sourceMA).toBeCloseTo(9, 1);
  });
  it("une LED sans résistance grille, une pile en court-circuit se détecte", () => {
    expect(simulate(sheetOf([G, D([1, 2], [3, 2], "rouge"), wire([3, 2], [3, 5]), wire([3, 5], [1, 5])]), 9).leds[0].burnt).toBe(true);
    expect(simulate(sheetOf([G, wire([1, 2], [3, 2]), wire([3, 2], [3, 5]), wire([3, 5], [1, 5])]), 9).short).toBe(true);
  });
});

describe("missions de conception : un bon schéma passe, un mauvais échoue", () => {
  it("lampe de poche", () => {
    for (const v of m("sch-torche").variants) {
      const r = rFor(v.volts - LEDS.blanc.forwardVolts, v);
      const good = sheetOf([G, wire([1, 2], [3, 2]), R([3, 2], [6, 2], r), S([6, 2], [9, 2]), D([9, 2], [11, 2], "blanc"), wire([11, 2], [11, 5]), wire([11, 5], [1, 5])]);
      expect(gradeConception(m("sch-torche"), good, v, 1).stars, `${v.volts} V`).toBe(3);
      const noR = sheetOf([G, wire([1, 2], [6, 2]), S([6, 2], [9, 2]), D([9, 2], [11, 2], "blanc"), wire([11, 2], [11, 5]), wire([11, 5], [1, 5])]);
      expect(gradeConception(m("sch-torche"), noR, v, 1).stars).toBe(0);
    }
  });
  it("deux mains : en série oui, en parallèle non", () => {
    for (const v of m("sch-deux-mains").variants) {
      const u = v.volts - LEDS.rouge.forwardVolts;
      // À 24 V, une seule résistance chaufferait : deux en série se partagent la puissance.
      const r = rFor(u, v);
      const rs = u * (u / r) > 0.25 ? [E12.find((x) => x >= r / 2)!, E12.find((x) => x >= r / 2)!] : [r];
      const parts: P[] = [G, wire([1, 2], [2, 2]), S([2, 2], [4, 2]), S([4, 2], [6, 2]), R([6, 2], [8, 2], rs[0])];
      if (rs.length === 2) parts.push(R([8, 2], [10, 2], rs[1]), D([10, 2], [12, 2], "rouge"), wire([12, 2], [12, 5]), wire([12, 5], [1, 5]));
      else parts.push(D([8, 2], [10, 2], "rouge"), wire([10, 2], [10, 5]), wire([10, 5], [1, 5]));
      expect(gradeConception(m("sch-deux-mains"), sheetOf(parts), v, 2).stars, `${v.volts} V`).toBe(2);
      const par = sheetOf([G, wire([1, 2], [2, 2]), S([2, 2], [4, 2]), wire([2, 2], [2, 3]), S([2, 3], [4, 3]), wire([4, 3], [4, 2]), R([4, 2], [6, 2], 1000), D([6, 2], [8, 2], "rouge"), wire([8, 2], [8, 5]), wire([8, 5], [1, 5])]);
      expect(gradeConception(m("sch-deux-mains"), par, v, 1).stars).toBe(0);
    }
  });
  it("appel depuis deux pièces : en parallèle oui, en série non", () => {
    for (const v of m("sch-sonnette").variants) {
      const r = rFor(v.volts - LEDS.jaune.forwardVolts, v);
      const par = sheetOf([G, wire([1, 2], [2, 2]), S([2, 2], [4, 2]), wire([2, 2], [2, 3]), S([2, 3], [4, 3]), wire([4, 3], [4, 2]), R([4, 2], [6, 2], r), D([6, 2], [8, 2], "jaune"), wire([8, 2], [8, 5]), wire([8, 5], [1, 5])]);
      expect(gradeConception(m("sch-sonnette"), par, v, 1).stars, `${v.volts} V`).toBe(3);
      const ser = sheetOf([G, wire([1, 2], [2, 2]), S([2, 2], [4, 2]), S([4, 2], [6, 2]), R([6, 2], [8, 2], r), D([8, 2], [10, 2], "jaune"), wire([10, 2], [10, 5]), wire([10, 5], [1, 5])]);
      expect(gradeConception(m("sch-sonnette"), ser, v, 1).stars).toBe(0);
    }
  });
  it("deux voyants : chacun sa branche", () => {
    for (const v of m("sch-deux-voyants").variants) {
      const r1 = rFor(v.volts - LEDS.rouge.forwardVolts, v), r2 = rFor(v.volts - LEDS.vert.forwardVolts, v);
      const par = sheetOf([G, wire([1, 2], [3, 2]), wire([3, 2], [3, 3]), R([3, 2], [5, 2], r1), D([5, 2], [7, 2], "rouge"), R([3, 3], [5, 3], r2), D([5, 3], [7, 3], "vert"), wire([7, 2], [7, 5]), wire([7, 5], [1, 5])]);
      expect(gradeConception(m("sch-deux-voyants"), par, v, 1).stars, `${v.volts} V`).toBe(3);
      const ser = sheetOf([G, wire([1, 2], [3, 2]), R([3, 2], [5, 2], 330), D([5, 2], [7, 2], "rouge"), D([7, 2], [9, 2], "vert"), wire([9, 2], [9, 5]), wire([9, 5], [1, 5])]);
      expect(gradeConception(m("sch-deux-voyants"), ser, v, 1).stars).toBe(0);
    }
  });
  it("tension de référence : un pont et un voltmètre", () => {
    for (const v of m("sch-reference").variants) {
      // Cherche deux valeurs E12 qui donnent la bonne tension sans dépasser le courant.
      let best: [number, number] | null = null;
      for (const r1 of E12) for (const r2 of E12) {
        const vs = (v.volts * r2) / (r1 + r2), i = (v.volts / (r1 + r2)) * 1000;
        if (Math.abs(vs - v.target!) <= 0.03 * v.target! && i <= v.max) { best = [r1, r2]; break; }
      }
      expect(best, `${v.volts} V → ${v.target} V`).not.toBeNull();
      const [r1, r2] = best!;
      const s = sheetOf([G, wire([1, 2], [3, 2]), R([3, 2], [3, 4], r1), R([3, 4], [3, 6], r2), wire([3, 6], [3, 5]), wire([1, 5], [3, 5]), wire([3, 4], [6, 4]), { kind: "voltmetre", a: [6, 4], b: [6, 6] }, wire([6, 6], [3, 6])]);
      expect(gradeConception(m("sch-reference"), s, v, 1).stars, `${v.volts} V`).toBe(3);
    }
  });
  it("guirlande : en série elle est économe, en parallèle elle consomme trop", () => {
    for (const v of m("sch-guirlande").variants) {
      const u = v.volts - 3 * LEDS.rouge.forwardVolts;
      const r = E12.find((x) => (u / x) * 1000 <= (v.min + v.max) / 2)!;
      const ser = sheetOf([G, wire([1, 2], [2, 2]), R([2, 2], [4, 2], r), D([4, 2], [6, 2], "rouge"), D([6, 2], [8, 2], "rouge"), D([8, 2], [10, 2], "rouge"), wire([10, 2], [10, 5]), wire([10, 5], [1, 5])]);
      expect(gradeConception(m("sch-guirlande"), ser, v, 1).stars, `${v.volts} V`).toBe(3);
      const rp = rFor(v.volts - LEDS.rouge.forwardVolts, { ...v, min: 10, max: 10 });
      const par = sheetOf([G, wire([1, 2], [2, 2]), wire([2, 2], [2, 4]), R([2, 2], [4, 2], rp), D([4, 2], [6, 2], "rouge"), R([2, 3], [4, 3], rp), D([4, 3], [6, 3], "rouge"), R([2, 4], [4, 4], rp), D([4, 4], [6, 4], "rouge"), wire([6, 2], [6, 5]), wire([6, 5], [1, 5])]);
      expect(gradeConception(m("sch-guirlande"), par, v, 1).stars).toBeLessThan(2);
    }
  });
});
