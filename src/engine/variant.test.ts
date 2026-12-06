import { describe, expect, it } from "vitest";
import { MISSIONS } from "@/content/niveau-1";
import { MISSIONS_2 } from "@/content/niveau-2/missions";
import { circuitVariant, ledVariant, solvable } from "./variant";
import { minimalSection } from "./circuitDim";

describe("variantes de missions", () => {
  it("une mission rejouée change de consigne et reste faisable", () => {
    for (const m of MISSIONS) {
      expect(solvable(m)).toBe(true);
      for (let k = 0; k < 20; k++) {
        const v = ledVariant(m);
        expect(v.id).toBe(m.id);
        expect(solvable(v)).toBe(true);
        expect(v.target).not.toEqual(m.target);
      }
    }
  });
  it("un circuit rejoué change de longueur et garde une solution", () => {
    for (const m of MISSIONS_2) {
      for (let k = 0; k < 20; k++) {
        const v = circuitVariant(m);
        expect(minimalSection(v)).not.toBeNull();
        expect(v.brief).toContain(`${v.length} m`);
      }
    }
  });
});
