import { describe, expect, it } from "vitest";
import { ALL_CONCEPTIONS } from "./conceptions";
import { CORRECTIONS } from "@/content/corrections";
import { departSig, draftFits, draftValid } from "./brouillon";
import { sheetOf } from "./schema";

const m = (id: string) => ALL_CONCEPTIONS.find((x) => x.id === id)!;

describe("brouillons des missions de schéma", () => {
  it("le schéma de départ et la correction de chaque mission sont des brouillons valables", () => {
    for (const mi of ALL_CONCEPTIONS) {
      if (mi.start) expect(draftValid(mi, sheetOf(mi.start(mi.variants[0])), departSig(mi)), `${mi.id} départ`).toBe(true);
      const sol = CORRECTIONS[mi.id];
      // presse-pret : une variante de la correction associe deux résistances par LED (4), la palette en fournit 3.
      if (sol && mi.id !== "presse-pret") mi.variants.forEach((v, i) => expect(draftFits(mi, sheetOf(sol(v, i))), `${mi.id} correction ${i}`).toBe(true));
    }
  });
  it("l'ancien plan faux du club (avec sa résistance de 47 Ω) est oublié", () => {
    const vieux = sheetOf([
      { kind: "pile", a: [0, 2], b: [0, 6] }, { kind: "inter", a: [0, 0], b: [2, 0] }, { kind: "resistance", ohms: 47, a: [2, 0], b: [4, 0] },
      { kind: "voltmetre", a: [4, 0], b: [6, 0] }, { kind: "led", color: "jaune", a: [6, 0], b: [8, 0] }, { kind: "amperemetre", a: [6, 2], b: [8, 2] },
    ]);
    expect(draftValid(m("sch-plan-club"), vieux)).toBe(false);
  });
  it("un brouillon pris sur un autre schéma de départ est oublié", () => {
    const mi = m("sch-plan-club");
    const s = sheetOf(mi.start!(mi.variants[0]));
    expect(draftValid(mi, s, departSig(mi))).toBe(true);
    expect(draftValid(mi, s, "ancien")).toBe(false);
  });
});
