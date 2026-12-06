import { describe, expect, it } from "vitest";
import { checkCircuit, dropPct, gradeCircuit, minimalSection } from "./circuitDim";
import { MISSIONS_2 } from "@/content/niveau-2/missions";

const m = (id: string) => MISSIONS_2.find((x) => x.id === id)!;

describe("dimensionnement", () => {
  it("chaque mission a une solution", () => {
    for (const x of MISSIONS_2) expect(minimalSection(x)).not.toBeNull();
  });
  it("trouve la section juste suffisante", () => {
    expect(minimalSection(m("garage"))).toBe(1.5);
    expect(minimalSection(m("prises-atelier"))).toBe(2.5);
    expect(minimalSection(m("plaque"))).toBe(6);
    expect(minimalSection(m("chauffe-eau"))).toBe(2.5);
    expect(minimalSection(m("abri"))).toBe(2.5);
  });
  it("calcule la chute de tension", () => {
    // 2 × 0,0225 × 55 × 8,7 / 1,5 / 230 ≈ 6,2 %
    expect(dropPct(m("abri"), 1.5)).toBeCloseTo(6.24, 1);
  });
  it("repère chaque erreur", () => {
    const fails = (s: number, c: number, r: string) => checkCircuit(m("plaque"), { section: s as 6, calibre: c, rcd: r as "30 mA type A" }).filter((x) => !x.ok).map((x) => x.label);
    expect(fails(6, 32, "30 mA type A")).toEqual([]);
    expect(fails(6, 25, "30 mA type A")[0]).toMatch(/Ib ≤ In/);
    expect(fails(6, 40, "30 mA type A")[0]).toMatch(/protège le câble/);
    expect(fails(6, 32, "30 mA type AC")[0]).toMatch(/type A/);
    expect(fails(4, 25, "30 mA type A")).toHaveLength(2);
  });
  it("note : 3 étoiles juste et du premier coup, moins si surdimensionné ou après un échec", () => {
    expect(gradeCircuit(m("garage"), { section: 1.5, calibre: 10, rcd: "30 mA type AC" }, 0).stars).toBe(3);
    expect(gradeCircuit(m("garage"), { section: 2.5, calibre: 16, rcd: "30 mA type AC" }, 0).stars).toBe(2);
    expect(gradeCircuit(m("garage"), { section: 1.5, calibre: 16, rcd: "30 mA type A" }, 1).stars).toBe(2);
    expect(gradeCircuit(m("garage"), { section: 1.5, calibre: 16, rcd: "Aucun" }, 0).ok).toBe(false);
  });
});
