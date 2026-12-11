import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { AOP_CONCEPTIONS } from "./conceptions-aop";
import type { OpModel } from "./circuit";

type P = Omit<SPart, "id">;
const w = (a: Pt, b: Pt): P => ({ kind: "fil", a, b });
const R = (a: Pt, b: Pt, ohms: number): P => ({ kind: "resistance", a, b, ohms });
const C = (a: Pt, b: Pt, farads: number): P => ({ kind: "condensateur", a, b, farads });
/** Pile à gauche, rail + en haut (ligne 0), masse en bas (ligne 8). */
const RAILS: P[] = [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8])];
const GND: P[] = [w([1, 8], [14, 8])];
const m = (id: string) => CONCEPTIONS.find((x) => x.id === id)!;
const preset = (id: string, v: Variant) => m(id).palette.secteur!(v).wave;
/** AOP, sortie en (x, y) : entrée − en (x − 2, y − 1), + en (x − 2, y + 1) ; pos 1 les échange. Alimentation selon la mission. */
const op = (id: string, x: number, y: number, pos: 0 | 1 = 0, model?: OpModel): P => {
  const pal = m(id).palette;
  return { kind: "aop", a: [x, y], b: [x - 2, y], pos, model: model ?? pal.aopModels?.[0] ?? "tl071", ...(pal.aopSupply === "single" ? { single: true } : { rails: pal.aopSupply ?? [-12, 12] }) };
};
const gbf = (id: string, v: Variant, a: Pt, b: Pt): P => ({ kind: "gbf", a, b, wave: preset(id, v) });
const scope = (a: Pt, b: Pt): P => ({ kind: "oscillo", a, b, ch: 1 });

/** Inverseur : signal en (2, 4), R1 vers l'entrée − (6, 3), Rf de (6, 1) à (9, 1), sortie (8, 4), oscillo en colonne 10. */
const inverting = (id: string, v: Variant, r1: number, rf: number, extra: P[] = []): P[] => [...GND, gbf(id, v, [2, 4], [2, 6]), w([2, 6], [2, 8]), w([2, 4], [2, 3]), R([2, 3], [6, 3], r1),
  op(id, 8, 4), w([6, 5], [6, 8]), w([6, 3], [6, 1]), R([6, 1], [9, 1], rf), w([9, 1], [9, 4]), w([8, 4], [9, 4]), w([9, 4], [10, 4]), scope([10, 4], [10, 6]), w([10, 6], [10, 8]), ...extra];
/** Non-inverseur : signal sur l'entrée + (6, 3), R1 de l'entrée − (6, 5) à la masse, Rf de (6, 5) à (9, 5). */
const noninv = (id: string, v: Variant, r1: number, rf: number, model?: OpModel): P[] => [...GND, gbf(id, v, [2, 3], [2, 5]), w([2, 5], [2, 8]), w([2, 3], [6, 3]),
  op(id, 8, 4, 1, model), R([6, 5], [6, 8], r1), R([6, 5], [9, 5], rf), w([8, 4], [9, 4]), w([9, 4], [9, 5]), w([9, 4], [10, 4]), scope([10, 4], [10, 6]), w([10, 6], [10, 8])];

const SOL: Record<string, (v: Variant, i: number) => P[]> = {
  "a-suiveur": (v) => [...RAILS, R([2, 0], [2, 5], 100000), R([2, 5], [2, 8], 100000), w([2, 5], [5, 5]), op("a-suiveur", 7, 4),
    w([5, 3], [5, 2]), w([5, 2], [8, 2]), w([8, 2], [8, 4]), w([7, 4], [8, 4]), w([8, 4], [9, 4]), { kind: "charge", a: [9, 4], b: [9, 6], ohms: v.load! }, w([9, 6], [9, 8]),
    w([9, 4], [11, 4]), { kind: "voltmetre", a: [11, 4], b: [11, 6] }, w([9, 6], [11, 6])],
  "a-comparateur": (v, i) => [...RAILS, { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, w([2, 2], [2, 5]), R([2, 5], [2, 8], 100000), w([2, 5], [6, 5]),
    R([4, 0], [4, 3], 10000), R([4, 3], [4, 8], 10000), w([4, 3], [6, 3]), op("a-comparateur", 8, 4),
    w([8, 4], [9, 4]), R([9, 4], [9, 6], [470, 680, 100][i]), { kind: "led", a: [9, 6], b: [9, 8], color: "rouge" }],
  "a-inverseur": (v, i) => inverting("a-inverseur", v, 10000, [100000, 47000, 220000][i]),
  "a-noninv": (v, i) => noninv("a-noninv", v, 1000, [10000, 4700, 2200][i]),
  "a-cna": (v, i) => [...RAILS, { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, R([2, 2], [6, 2], 33000), w([6, 2], [8, 2]), w([8, 2], [8, 3]),
    { kind: "inter", a: [4, 0], b: [4, 4], closed: false }, w([4, 4], [7, 4]), w([7, 4], [7, 3]), R([7, 3], [8, 3], 68000),
    op("a-cna", 10, 4), w([8, 5], [8, 8]), R([8, 2], [11, 2], [15000, 8200, 5600][i]), w([11, 2], [11, 4]), w([10, 4], [11, 4]),
    w([11, 4], [12, 4]), { kind: "voltmetre", a: [12, 4], b: [12, 6] }, w([12, 6], [12, 8])],
  "a-integrateur": (v, i) => [...GND, gbf("a-integrateur", v, [2, 4], [2, 6]), w([2, 6], [2, 8]), w([2, 4], [2, 3]), R([2, 3], [6, 3], [22000, 22000, 10000][i]),
    op("a-integrateur", 8, 4), w([6, 5], [6, 8]), w([6, 3], [6, 1]), C([6, 1], [9, 1], [22e-9, 22e-9, 1e-7][i]), w([6, 1], [6, 0]), R([6, 0], [9, 0], 1e6), w([9, 0], [9, 1]),
    w([9, 1], [9, 4]), w([8, 4], [9, 4]), w([9, 4], [10, 4]), scope([10, 4], [10, 6]), w([10, 6], [10, 8])],
  "a-schmitt": (v, i) => [...GND, gbf("a-schmitt", v, [2, 3], [2, 5]), w([2, 5], [2, 8]), w([2, 3], [6, 3]), op("a-schmitt", 8, 4),
    R([6, 5], [6, 8], [10000, 4700, 22000][i]), R([6, 5], [9, 5], 100000), w([8, 4], [9, 4]), w([9, 4], [9, 5]), w([9, 4], [10, 4]), scope([10, 4], [10, 6]), w([10, 6], [10, 8])],
  "a-sature": (v, i) => noninv("a-sature", v, 1000, [8200, 10000, 6800][i]),
  "a-bande": (v) => [...GND, gbf("a-bande", v, [1, 3], [1, 5]), w([1, 5], [1, 8]), R([1, 3], [4, 3], 1000), op("a-bande", 6, 4), w([4, 5], [4, 8]),
    w([4, 3], [4, 2]), R([4, 2], [7, 2], 10000), w([7, 2], [7, 4]), w([6, 4], [7, 4]), w([7, 4], [8, 4]), w([8, 4], [8, 3]), R([8, 3], [10, 3], 1000),
    op("a-bande", 12, 4), w([10, 5], [10, 8]), w([10, 3], [10, 2]), R([10, 2], [13, 2], 10000), w([13, 2], [13, 4]), w([12, 4], [13, 4]),
    w([13, 4], [14, 4]), scope([14, 4], [14, 6]), w([14, 6], [14, 8])],
  "a-redresseur": (v) => [...GND, gbf("a-redresseur", v, [2, 3], [2, 5]), w([2, 5], [2, 8]), w([2, 3], [6, 3]), op("a-redresseur", 8, 4, 1),
    { kind: "diode", a: [8, 4], b: [10, 4] }, w([10, 4], [10, 6]), w([10, 6], [6, 6]), w([6, 6], [6, 5]),
    w([10, 4], [11, 4]), { kind: "charge", a: [11, 4], b: [11, 6], ohms: v.load! }, w([11, 6], [11, 8]), w([11, 4], [12, 4]), scope([12, 4], [12, 6]), w([12, 6], [12, 8])],
  "a-source-courant": (v, i) => [...RAILS, R([2, 0], [2, 4], 1000), { kind: "zener", a: [2, 6], b: [2, 4], vz: 5.1 }, w([2, 6], [2, 8]),
    w([2, 4], [3, 4]), w([3, 4], [3, 3]), w([3, 3], [4, 3]), op("a-source-courant", 6, 4, 1), w([6, 4], [7, 4]), { kind: "npn", a: [7, 4], b: [8, 4], pos: 0 },
    w([8, 0], [8, 1]), { kind: "led", a: [8, 1], b: [8, 3], color: "rouge" }, w([4, 5], [8, 5]), R([8, 5], [8, 8], [470, 330, 680][i])],
  "a-difference": (v) => [...RAILS, R([2, 0], [2, 4], 1000), R([2, 4], [2, 8], 1000), R([4, 0], [4, 4], 1000), { kind: "charge", a: [4, 4], b: [4, 8], ohms: v.load! },
    w([4, 4], [5, 4]), w([5, 4], [5, 3]), R([5, 3], [9, 3], 100000), w([2, 4], [3, 4]), w([3, 4], [3, 6]), w([3, 6], [6, 6]), R([6, 6], [9, 6], 100000), w([9, 6], [9, 5]), R([9, 6], [9, 8], 1e6),
    op("a-difference", 11, 4), w([9, 3], [9, 2]), R([9, 2], [12, 2], 1e6), w([12, 2], [12, 4]), w([11, 4], [12, 4]), w([12, 4], [13, 4]), { kind: "voltmetre", a: [13, 4], b: [13, 6] }, w([13, 6], [13, 8])],
  "a-unique": (v) => [...RAILS, gbf("a-unique", v, [2, 4], [2, 6]), w([2, 6], [2, 8]), w([2, 4], [2, 3]), C([4, 3], [2, 3], 1e-5), R([4, 3], [7, 3], 1000),
    op("a-unique", 9, 4), w([7, 5], [5, 5]), R([5, 0], [5, 5], 10000), R([5, 5], [5, 8], 10000),
    w([7, 3], [7, 2]), R([7, 2], [10, 2], 10000), w([10, 2], [10, 4]), w([9, 4], [10, 4]), C([10, 4], [12, 4], 1e-5),
    { kind: "charge", a: [12, 4], b: [12, 6], ohms: v.load! }, w([12, 6], [12, 8]), w([12, 4], [13, 4]), scope([13, 4], [13, 6]), w([13, 6], [13, 8])],
  "a-rail": () => [...RAILS, R([2, 0], [2, 5], 1000), R([2, 5], [2, 8], 18000), w([2, 5], [5, 5]), op("a-rail", 7, 4, 0, "rrio"),
    w([5, 3], [5, 2]), w([5, 2], [8, 2]), w([8, 2], [8, 4]), w([7, 4], [8, 4]), w([8, 4], [9, 4]), { kind: "voltmetre", a: [9, 4], b: [9, 6] }, w([9, 6], [9, 8])],
  "a-741": (v, i) => noninv("a-741", v, 1000, [4700, 2200, 2700][i], "ua741"),
  "a-slew": (v, i) => noninv("a-slew", v, 1000, [3900, 8200, 3900][i], "tl071"),
  "a-booster": (v, i) => [...RAILS, R([2, 0], [2, 4], [5600, 2200, 5600][i]), R([2, 4], [2, 8], [3900, 3300, 3300][i]), w([2, 4], [3, 4]), w([3, 4], [3, 3]), w([3, 3], [4, 3]),
    op("a-booster", 6, 4, 1), w([6, 4], [7, 4]), { kind: "npn", a: [7, 4], b: [8, 4], pos: 0 }, w([8, 0], [8, 3]), w([4, 5], [8, 5]),
    { kind: "charge", a: [8, 5], b: [8, 8], ohms: v.load! }, w([8, 5], [10, 5]), { kind: "voltmetre", a: [10, 5], b: [10, 8] }],
  "a-alim-labo": (v, i) => [...RAILS, R([2, 0], [2, 4], 1000), { kind: "zener", a: [2, 6], b: [2, 4], vz: 5.1 }, w([2, 6], [2, 8]),
    w([2, 4], [3, 4]), w([3, 4], [3, 3]), w([3, 3], [4, 3]), op("a-alim-labo", 6, 4, 1), w([6, 4], [7, 4]), { kind: "npn", a: [7, 4], b: [8, 4], pos: 0 }, w([8, 0], [8, 3]),
    R([4, 5], [8, 5], [1000, 5600, 4700][i]), R([4, 5], [4, 8], [1000, 3300, 10000][i]),
    w([8, 5], [10, 5]), { kind: "charge", a: [10, 5], b: [10, 8], ohms: v.load! }, w([10, 5], [12, 5]), { kind: "voltmetre", a: [12, 5], b: [12, 8] }],
  "a-oscillateur": (v, i) => [...RAILS, op("a-oscillateur", 8, 4, 1, "rrio"),
    // Entrée + (6, 3) : trois résistances égales, vers le +, vers la masse (par la colonne 4) et vers la sortie.
    R([6, 0], [6, 3], 10000), w([6, 3], [4, 3]), R([4, 3], [4, 8], 10000), w([6, 3], [6, 2]), R([6, 2], [9, 2], 10000), w([9, 2], [9, 4]), w([8, 4], [9, 4]),
    // Entrée − (6, 5) : le condensateur vers la masse, la résistance de charge depuis la sortie.
    C([6, 5], [6, 8], [47e-9, 1e-7, 47e-9][i]), R([6, 5], [9, 5], [15000, 15000, 10000][i]), w([9, 4], [9, 5]), w([9, 4], [10, 4]), scope([10, 4], [10, 6]), w([10, 6], [10, 8])],
  "a-filtre": (v, i) => inverting("a-filtre", v, 1000, [10000, 4700, 2200][i], [w([6, 1], [6, 0]), C([6, 0], [9, 0], [15e-9, 68e-9, 33e-9][i]), w([9, 0], [9, 1])]),
};

describe("missions du niveau 4", () => {
  it("toutes au niveau 4, avec un chapitre et les trois paliers, au moins une par section", () => {
    expect(AOP_CONCEPTIONS.every((x) => x.level === 4 && x.chapitre)).toBe(true);
    for (const d of ["facile", "moyen", "difficile"]) expect(AOP_CONCEPTIONS.filter((x) => x.difficulty === d).length).toBeGreaterThanOrEqual(4);
    for (let k = 1; k <= 9; k++) expect(AOP_CONCEPTIONS.some((x) => x.chapitre === k)).toBe(true);
    expect(Object.keys(SOL).sort()).toEqual(AOP_CONCEPTIONS.map((x) => x.id).sort());
  });
  for (const mission of AOP_CONCEPTIONS) {
    it(`${mission.id} : le corrigé vaut 3 étoiles sur chaque variante`, () => {
      mission.variants.forEach((v, i) => {
        const g = gradeConception(mission, sheetOf(SOL[mission.id](v, i)), v, 1);
        expect(g.checks.filter((c) => !c.ok).map((c) => `${i}: ${c.text}`)).toEqual([]);
        expect(g.stars).toBe(3);
      });
    }, 60000);
  }
  const fails = (id: string, sheet: P[], word: string, i = 0) => {
    const v = m(id).variants[i];
    const g = gradeConception(m(id), sheetOf(sheet), v, 1);
    expect(g.stars, g.checks.map((c) => c.text).join(" | ")).toBeLessThan(3);
    expect(g.checks.some((c) => !c.ok && c.text.includes(word)), g.checks.map((c) => c.text).join(" | ")).toBe(true);
  };
  it("un seul étage de gain 100 n'a pas assez de bande", () => {
    const v = m("a-bande").variants[0];
    fails("a-bande", inverting("a-bande", v, 1000, 100000), "Un seul étage");
  });
  it("un LM358 est trop lent pour le sonar", () => {
    const v = m("a-slew").variants[0];
    fails("a-slew", noninv("a-slew", v, 1000, 3900, "lm358"), "pas assez rapide");
  });
  it("un LM358 est trop lent là où le µA741 passe", () => {
    const v = m("a-741").variants[0];
    fails("a-741", noninv("a-741", v, 1000, 4700, "lm358"), "triangle");
  });
  it("un LM358 ne monte pas jusqu'au rail", () => {
    const sheet = SOL["a-rail"](m("a-rail").variants[0], 0).map((p) => (p.kind === "aop" ? { ...p, model: "lm358" as const } : p));
    fails("a-rail", sheet, "rail à rail");
  });
  it("la contre-réaction prise sur la base laisse perdre le VBE", () => {
    const v = m("a-booster").variants[0];
    const sheet = SOL["a-booster"](v, 0).map((p) => (p.kind === "fil" && p.a[0] === 4 && p.a[1] === 5 ? w([4, 5], [7, 5]) : p)).concat([w([7, 5], [7, 4])]);
    fails("a-booster", sheet, "VBE");
  });
  it("trop de gain fait écrêter la sono", () => {
    const v = m("a-sature").variants[0];
    fails("a-sature", noninv("a-sature", v, 1000, 15000), "écrête");
  });
  it("sans polarisation à mi-tension, l'ampli sur une seule pile écrête", () => {
    const v = m("a-unique").variants[0];
    const sheet = SOL["a-unique"](v, 0).filter((p) => !(p.kind === "resistance" && p.a[0] === 5 && p.a[1] === 0));
    fails("a-unique", sheet, "Polarise");
  });
});

