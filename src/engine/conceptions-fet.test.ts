import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { FET_CONCEPTIONS } from "./conceptions-fet";

type P = Omit<SPart, "id">;
const w = (a: Pt, b: Pt): P => ({ kind: "fil", a, b });
const R = (a: Pt, b: Pt, ohms: number): P => ({ kind: "resistance", a, b, ohms });
/** Pile à gauche, rail + en haut (ligne 0), masse en bas (ligne 8). */
const RAILS: P[] = [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8])];
/** FET : grille en (x − 1, y), drain (x, y − 1), source (x, y + 1) ; pos 1 les échange. */
const fet = (x: number, y: number, kind: SPart["kind"] = "nmos", pos: 0 | 1 = 0): P => ({ kind, a: [x - 1, y], b: [x, y], pos });
const m = (id: string) => CONCEPTIONS.find((x) => x.id === id)!;
const preset = (id: string, v: Variant) => m(id).palette.secteur!(v).wave;

/** Interrupteur + tirage sur la grille d'un MOSFET N en (6, 6), source à la masse. */
const gated = (rs: number, rp: number, load: P[]): P[] => [...RAILS, { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, R([2, 2], [2, 6], rs), R([2, 6], [2, 8], rp), w([2, 6], [5, 6]), fet(6, 6), w([6, 7], [6, 8]), ...load];

const SOL: Record<string, (v: Variant, i: number) => P[]> = {
  "f-commande": (v, i) => [...RAILS, { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, w([2, 2], [2, 6]), R([2, 6], [2, 8], 100000), w([2, 6], [5, 6]), fet(6, 6), w([6, 7], [6, 8]),
    R([6, 0], [6, 2], [470, 470, 270][i]), { kind: "led", a: [6, 2], b: [6, 4], color: "rouge" }, w([6, 4], [6, 5])],
  "f-lampe": (v, i) => gated([1000, 10000, 1000][i], [100000, 10000, 100000][i], [w([6, 0], [6, 2]), { kind: "lampe", a: [6, 2], b: [6, 4] }, w([6, 4], [6, 5])]),
  "f-jfet-led": () => [...RAILS, w([6, 0], [6, 1]), { kind: "led", a: [6, 1], b: [6, 3], color: "rouge" }, fet(6, 4, "njfet"), w([6, 5], [6, 8]), w([5, 4], [5, 8])],
  "f-jfet-regle": (v, i) => [...RAILS, w([6, 0], [6, 1]), { kind: "led", a: [6, 1], b: [6, 3], color: "rouge" }, fet(6, 4, "njfet"), R([6, 5], [6, 7], [330, 680, 150][i]), w([6, 7], [6, 8]), w([5, 4], [5, 8])],
  "f-suiveur": (v, i) => [...RAILS, R([2, 0], [2, 4], [330e3, 220e3, 330e3][i]), R([2, 4], [2, 8], 470e3), w([2, 4], [5, 4]), fet(6, 4), w([6, 0], [6, 3]), { kind: "charge", a: [6, 5], b: [6, 7], ohms: v.load! }, w([6, 7], [6, 8])],
  "f-ampli": (v, i) => [...RAILS, R([2, 4], [2, 8], 1e6), w([2, 4], [5, 4]), fet(6, 4, "njfet"), R([6, 0], [6, 3], [[3300, 330], [2200, 470], [3900, 330]][i][0]), R([6, 5], [6, 8], [[3300, 330], [2200, 470], [3900, 330]][i][1]),
    { kind: "condensateur", a: [4, 4], b: [4, 6], farads: 1e-5 }, { kind: "gbf", a: [4, 6], b: [4, 8], wave: preset("f-ampli", v) },
    w([6, 3], [8, 3]), { kind: "oscillo", a: [8, 3], b: [8, 5], ch: 1 }, w([8, 5], [8, 8])],
  "f-apparie": (v, i) => [...RAILS, R([2, 0], [2, 4], [10000, 20000, 10000][i]), R([2, 4], [2, 8], 10000), w([2, 4], [5, 4]), fet(6, 4, "njfet"), w([6, 0], [6, 3]),
    fet(6, 6, "njfet"), w([5, 6], [5, 8]), w([6, 7], [6, 8]), w([6, 5], [8, 5]), { kind: "voltmetre", a: [8, 5], b: [8, 7] }, w([8, 7], [8, 8])],
  "f-analog": (v) => [...RAILS, { kind: "gbf", a: [4, 6], b: [4, 8], wave: preset("f-analog", v) }, w([4, 6], [4, 3]), w([4, 3], [5, 3]),
    { kind: "nmos", a: [6, 2], b: [6, 3], pos: 0 }, w([7, 3], [8, 3]), { kind: "charge", a: [8, 3], b: [8, 5], ohms: v.load! }, w([8, 5], [8, 8]),
    w([8, 3], [10, 3]), { kind: "oscillo", a: [10, 3], b: [10, 5], ch: 1 }, w([8, 5], [10, 5]),
    { kind: "inter", a: [6, 0], b: [6, 2], closed: false }, w([6, 2], [3, 2]), R([3, 2], [3, 8], 100000)],
  "f-high-side": () => [...RAILS, fet(6, 2, "pmos", 1), w([6, 0], [6, 1]), w([6, 3], [6, 4]), { kind: "lampe", a: [6, 4], b: [6, 6] }, w([6, 6], [6, 8]),
    R([3, 0], [3, 2], 10000), w([3, 2], [5, 2]), { kind: "inter", a: [3, 2], b: [3, 4], closed: false }, w([3, 4], [3, 8])],
  "f-cmos": (v, i) => [...RAILS, fet(6, 2, "pmos", 1), w([6, 0], [6, 1]), fet(6, 5), w([6, 3], [6, 4]), w([6, 6], [6, 8]), w([5, 2], [5, 3]), w([5, 3], [5, 5]),
    { kind: "inter", a: [3, 0], b: [3, 3], closed: false }, w([3, 3], [5, 3]), R([3, 3], [3, 8], 100000),
    w([6, 4], [8, 4]), R([8, 4], [8, 6], [560, 390, 680][i]), { kind: "led", a: [8, 6], b: [8, 8], color: "vert" }],
  "f-mli": (v) => [...RAILS, { kind: "gbf", a: [2, 4], b: [2, 6], wave: preset("f-mli", v) }, w([2, 6], [2, 8]), R([2, 4], [5, 4], 100), R([5, 4], [5, 8], 100000),
    fet(6, 4), w([6, 5], [6, 8]), { kind: "moteur", a: [6, 0], b: [6, 2] }, w([6, 2], [6, 3]), w([6, 2], [8, 2]), { kind: "diode", a: [8, 2], b: [8, 0] },
    { kind: "oscillo", a: [10, 0], b: [10, 2], ch: 1 }, w([8, 2], [10, 2])],
  "f-gache": () => [...RAILS, { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, w([2, 2], [2, 6]), R([2, 6], [2, 8], 100000), w([2, 6], [5, 6]), fet(6, 6), w([6, 7], [6, 8]),
    { kind: "bobine", a: [6, 0], b: [6, 3], henries: 0.1, ohms: 50 }, w([6, 3], [6, 5]), w([6, 3], [8, 3]), { kind: "diode", a: [8, 3], b: [8, 0] }],
  "f-protection": (v) => [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 8], [14, 8]), w([0, 0], [6, 0]), w([6, 0], [6, 1]),
    fet(6, 2, "pmos"), w([5, 2], [4, 2]), w([4, 2], [4, 8]), w([6, 3], [6, 4]), { kind: "charge", a: [6, 4], b: [6, 6], ohms: v.load! }, w([6, 6], [6, 8])],
  "f-pont-h": () => [...RAILS,
    // Demi-pont gauche : grilles sur la colonne 4.
    fet(5, 2, "pmos", 1), w([5, 0], [5, 1]), fet(5, 5), w([5, 3], [5, 4]), w([5, 6], [5, 8]), w([4, 2], [4, 5]),
    // Demi-pont droit, en miroir : grilles sur la colonne 11.
    { kind: "pmos", a: [11, 2], b: [10, 2], pos: 0 }, w([10, 0], [10, 1]), { kind: "nmos", a: [11, 5], b: [10, 5], pos: 1 }, w([10, 3], [10, 4]), w([10, 6], [10, 8]), w([11, 2], [11, 5]),
    w([5, 3], [6, 3]), { kind: "moteur", a: [6, 3], b: [8, 3] }, w([8, 3], [10, 3]),
    { kind: "inverseur", a: [2, 4], b: [2, 2], pos: 0 }, w([2, 2], [2, 0]), w([3, 2], [3, 3]), w([3, 3], [1, 3]), w([1, 3], [1, 8]), w([2, 4], [2, 5]), w([2, 5], [4, 5]),
    { kind: "inverseur", a: [12, 4], b: [12, 2], pos: 0 }, w([12, 2], [12, 0]), w([13, 2], [13, 8]), w([12, 4], [11, 4])],
  "f-puits": (v, i) => [...RAILS, R([2, 0], [2, 4], 1000), { kind: "zener", a: [2, 6], b: [2, 4], vz: 5.1 }, w([2, 6], [2, 8]), w([2, 4], [5, 4]), fet(6, 4),
    w([6, 0], [6, 1]), { kind: "led", a: [6, 1], b: [6, 3], color: "blanc" }, R([6, 5], [6, 7], [140, 270, 180][i]), w([6, 7], [6, 8])],
};

describe("missions du niveau 3", () => {
  it("toutes au niveau 3, avec un chapitre et les trois paliers", () => {
    expect(FET_CONCEPTIONS.every((x) => x.level === 3 && x.chapitre)).toBe(true);
    for (const d of ["facile", "moyen", "difficile"]) expect(FET_CONCEPTIONS.filter((x) => x.difficulty === d).length).toBeGreaterThanOrEqual(3);
    expect(Object.keys(SOL).sort()).toEqual(FET_CONCEPTIONS.map((x) => x.id).sort());
  });
  for (const mission of FET_CONCEPTIONS) {
    it(`${mission.id} : le corrigé vaut 3 étoiles sur chaque variante`, () => {
      mission.variants.forEach((v, i) => {
        const g = gradeConception(mission, sheetOf(SOL[mission.id](v, i)), v, 1);
        expect(g.checks.filter((c) => !c.ok).map((c) => `${i}: ${c.text}`)).toEqual([]);
        expect(g.stars).toBe(3);
      });
    }, 60000);
  }
  it("sans diode de roue libre, la surtension de la gâche est détectée", () => {
    const v = m("f-gache").variants[0];
    const sheet = SOL["f-gache"](v, 0).filter((p) => p.kind !== "diode");
    const g = gradeConception({ ...m("f-gache"), need: { bobine: 1, inter: 1, nmos: 1 } }, sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("drain"))).toBe(true);
  });
  it("un fil à la place du MOSFET de protection laisse passer la pile inversée", () => {
    const v = m("f-protection").variants[0];
    const sheet = SOL["f-protection"](v, 0).map((p) => (p.kind === "pmos" ? ({ kind: "fil", a: [6, 1], b: [6, 3] } as P) : p));
    const g = gradeConception({ ...m("f-protection"), need: { charge: 1 } }, sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("inversée"))).toBe(true);
  });
  it("un pont de 10 kΩ sur le suiveur débite trop", () => {
    const v = m("f-suiveur").variants[0];
    const sheet = SOL["f-suiveur"](v, 0).map((p) => (p.kind === "resistance" ? { ...p, ohms: (p.ohms ?? 0) / 47 } : p));
    const g = gradeConception(m("f-suiveur"), sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("Le pont débite"))).toBe(true);
  });
  it("sans tirage de grille, la mission le signale", () => {
    const v = m("f-commande").variants[0];
    const sheet = SOL["f-commande"](v, 0).filter((p) => !(p.kind === "resistance" && p.ohms === 100000));
    const g = gradeConception({ ...m("f-commande"), minR: 1 }, sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("grille et la source"))).toBe(true);
  });
});
