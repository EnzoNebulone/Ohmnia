import { describe, expect, it } from "vitest";
import { moveParts, partsInRect, rotateParts } from "./edition";
import { GRID, junctions, sheetOf, terminals, type Sheet } from "./schema";
import { ALL_CONCEPTIONS, gradeConception } from "./conceptions";
import { CORRECTIONS } from "@/content/corrections";

const ok = (r: { sheet: Sheet } | { error: string }) => { if ("error" in r) throw new Error(r.error); return r.sheet; };
const passes = (id: string, sheet: Sheet) => {
  const m = ALL_CONCEPTIONS.find((x) => x.id === id)!;
  return gradeConception(m, sheet, m.variants[0], 1).checks.filter((c) => !c.ok).map((c) => c.text);
};

describe("éditeur : déplacer et pivoter sans casser le schéma", () => {
  it("un fil accroché suit la pièce qu'on déplace, en se coudant au besoin", () => {
    const s = sheetOf([{ kind: "resistance", a: [2, 2], b: [4, 2] }, { kind: "fil", a: [4, 2], b: [6, 2] }]);
    const out = ok(moveParts(s, new Set(["p0"]), 0, 2));
    expect(out.parts.find((p) => p.id === "p0")).toMatchObject({ a: [2, 4], b: [4, 4] });
    const fils = out.parts.filter((p) => p.kind === "fil");
    expect(fils).toHaveLength(2);
    expect(fils.every((w) => w.a[0] === w.b[0] || w.a[1] === w.b[1])).toBe(true);
  });
  it("refuse de sortir de la feuille", () => {
    const s = sheetOf([{ kind: "resistance", a: [0, 0], b: [2, 0] }]);
    expect("error" in moveParts(s, new Set(["p0"]), -1, 0)).toBe(true);
  });
  it("le rectangle prend les pièces entièrement dedans", () => {
    const s = sheetOf([{ kind: "resistance", a: [1, 1], b: [3, 1] }, { kind: "fil", a: [3, 1], b: [8, 1] }]);
    expect(partsInRect(s, 0.5, 0.5, 4.2, 2)).toEqual(["p0"]);
  });
  const ids = Object.keys(CORRECTIONS).filter((id) => ALL_CONCEPTIONS.some((m) => m.id === id) && !passes(id, sheetOf(CORRECTIONS[id](ALL_CONCEPTIONS.find((m) => m.id === id)!.variants[0], 0))).length);
  it.each(ids)("%s : la correction reste juste après déplacement de chaque pièce et rotation de l'ensemble", (id) => {
    const m = ALL_CONCEPTIONS.find((x) => x.id === id)!;
    const grid = m.grid ?? GRID;
    const base = sheetOf(CORRECTIONS[id](m.variants[0], 0));
    const occupied = (s: Sheet) => new Set(s.parts.flatMap(terminals).map((q) => `${q}`));
    for (const p of base.parts.filter((x) => x.kind !== "fil")) {
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const r = moveParts(base, new Set([p.id]), dx, dy, grid);
        if ("error" in r) continue;
        // On ne juge que les déplacements qui ne posent aucune borne sur un point déjà pris par une autre pièce.
        const others = occupied({ parts: base.parts.filter((x) => x.id !== p.id) });
        const landed = terminals(r.sheet.parts.find((x) => x.id === p.id)!).some((q) => others.has(`${q}`));
        const onWire = r.sheet.parts.some((w) => w.kind === "fil" && w.id !== p.id && terminals(r.sheet.parts.find((x) => x.id === p.id)!).some((q) => (w.a[0] === w.b[0] && q[0] === w.a[0] && q[1] > Math.min(w.a[1], w.b[1]) && q[1] < Math.max(w.a[1], w.b[1])) || (w.a[1] === w.b[1] && q[1] === w.a[1] && q[0] > Math.min(w.a[0], w.b[0]) && q[0] < Math.max(w.a[0], w.b[0]))));
        if (landed || onWire) continue;
        const crossings = junctions(r.sheet).length !== junctions(base).length;
        if (crossings) continue;
        expect(passes(id, r.sheet), `${id} : ${p.kind} ${p.id} décalé de ${dx},${dy}`).toEqual([]);
        break;
      }
    }
    const all = new Set(base.parts.map((p) => p.id));
    const r = rotateParts(base, all, grid);
    if (!("error" in r)) expect(passes(id, r.sheet), `${id} pivoté`).toEqual([]);
  }, 20_000); // Chaque correction est rejouée des dizaines de fois : jusqu'à 5,5 s sur la CI chargée (f-gache).
});
