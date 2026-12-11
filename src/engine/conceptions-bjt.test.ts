import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { BJT_CONCEPTIONS } from "./conceptions-bjt";

type P = Omit<SPart, "id">;
const w = (a: Pt, b: Pt): P => ({ kind: "fil", a, b });
const R = (a: Pt, b: Pt, ohms: number): P => ({ kind: "resistance", a, b, ohms });
/** Pile à gauche, rail + en haut (ligne 0), masse en bas (ligne 8). */
const RAILS: P[] = [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8])];
/** NPN : base en (x − 1, y), collecteur (x, y − 1), émetteur (x, y + 1). */
const npn = (x: number, y: number, pos: 0 | 1 = 0, kind: "npn" | "pnp" = "npn"): P => ({ kind, a: [x - 1, y], b: [x, y], pos });
const m = (id: string) => CONCEPTIONS.find((x) => x.id === id)!;
const preset = (id: string, v: Variant) => m(id).palette.secteur!(v).wave;

/** Bouton + résistance de base, transistor en (6, 6), émetteur à la masse. */
const switched = (rb: number, load: P[]): P[] => [...RAILS, { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, R([2, 2], [2, 6], rb), w([2, 6], [5, 6]), npn(6, 6), w([6, 7], [6, 8]), ...load];
/** Pont de base sur (2, 4), transistor en (6, 4). */
const bridge = (r1: number, r2: number): P[] => [...RAILS, R([2, 0], [2, 4], r1), R([2, 4], [2, 8], r2), w([2, 4], [5, 4]), npn(6, 4)];
const amp = (id: string, v: Variant, [r1, r2, rc, re]: number[]): P[] => [...bridge(r1, r2), R([6, 0], [6, 3], rc), R([6, 5], [6, 8], re),
  { kind: "condensateur", a: [4, 4], b: [4, 6], farads: 1e-5 }, { kind: "gbf", a: [4, 6], b: [4, 8], wave: preset(id, v) },
  w([6, 3], [8, 3]), { kind: "oscillo", a: [8, 3], b: [8, 5], ch: 1 }, w([8, 5], [8, 8])];
const zenerBase = (rz: number, vz: number): P[] => [...RAILS, R([2, 0], [2, 4], rz), { kind: "zener", a: [2, 6], b: [2, 4], vz }, w([2, 6], [2, 8]), w([2, 4], [5, 4]), npn(6, 4)];

const SOL: Record<string, (v: Variant, i: number) => P[]> = {
  "b-commande": (v, i) => switched([4700, 6800, 2200][i], [R([6, 0], [6, 2], [470, 470, 270][i]), { kind: "led", a: [6, 2], b: [6, 4], color: "rouge" }, w([6, 4], [6, 5])]),
  "b-bip": (v, i) => switched([470, 680, 330][i], [{ kind: "resistance", a: [6, 0], b: [6, 2], ohms: [47, 68, 33][i], watts: 2 }, { kind: "ecouteur", a: [6, 2], b: [6, 4], ohms: 8 }, w([6, 4], [6, 5])]),
  "b-jour": (v, i) => [...RAILS, { kind: "ldr", a: [2, 0], b: [2, 6] }, R([2, 6], [2, 8], 10000), w([2, 6], [5, 6]), npn(6, 6), w([6, 7], [6, 8]), R([6, 0], [6, 2], [470, 680, 270][i]), { kind: "led", a: [6, 2], b: [6, 4], color: "rouge" }, w([6, 4], [6, 5])],
  "b-lampe": (v, i) => switched([390, 680, 150][i], [w([6, 0], [6, 2]), { kind: "lampe", a: [6, 2], b: [6, 4] }, w([6, 4], [6, 5])]),
  "b-suiveur": (v, i) => [...bridge(...([[1000, 1000], [1200, 1000], [2700, 2200]][i] as [number, number])), w([6, 0], [6, 3]), { kind: "charge", a: [6, 5], b: [6, 7], ohms: v.load! }, w([6, 7], [6, 8])],
  "b-source": (v, i) => [...zenerBase(1200, 5.1), w([6, 0], [6, 1]), { kind: "led", a: [6, 1], b: [6, 3], color: "blanc" }, R([6, 5], [6, 7], [220, 390, 270][i]), w([6, 7], [6, 8])],
  "b-ec": (v, i) => amp("b-ec", v, [[56000, 10000, 4700, 470], [33000, 10000, 4700, 1000], [120000, 10000, 4700, 220]][i]),
  "b-ec-stable": (v, i) => amp("b-ec-stable", v, [[22000, 3300, 3900, 470], [33000, 3300, 4700, 470], [15000, 3300, 4700, 1000]][i]),
  "b-relais": (v, i) => [...switched([1000, 2700, 1000][i], [{ kind: "bobine", a: [6, 0], b: [6, 3], henries: 0.1, ohms: 50 }, w([6, 3], [6, 5]), w([6, 3], [8, 3]), { kind: "diode", a: [8, 3], b: [8, 0] }])],
  "b-darlington": (v, i) => [...RAILS, { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, R([2, 2], [2, 4], [47000, 68000, 22000][i]), w([2, 4], [3, 4]),
    npn(4, 4), w([4, 5], [4, 6]), w([4, 6], [5, 6]), npn(6, 6), w([6, 7], [6, 8]), w([4, 3], [4, 2]), w([4, 2], [6, 2]), { kind: "moteur", a: [6, 0], b: [6, 2] }, w([6, 2], [6, 5])],
  "b-regul": (v, i) => [...zenerBase(1000, [5.1, 9.1, 3.3][i]), w([6, 0], [6, 3]), { kind: "charge", a: [6, 5], b: [6, 7], ohms: v.load! }, w([6, 7], [6, 8])],
  "b-miroir": (v, i) => [...RAILS, R([4, 0], [4, 3], [820, 2200, 270][i]), npn(4, 4), w([4, 3], [3, 3]), w([3, 3], [3, 4]), w([3, 4], [5, 4]), npn(6, 4),
    w([4, 5], [4, 8]), w([6, 5], [6, 8]), w([6, 0], [6, 1]), { kind: "led", a: [6, 1], b: [6, 3], color: "rouge" }],
  "b-pushpull": (v) => [
    { kind: "pile", a: [0, 1], b: [0, 3] }, { kind: "pile", a: [0, 5], b: [0, 7] }, w([0, 0], [0, 1]), w([0, 3], [0, 4]), w([0, 4], [0, 5]), w([0, 7], [0, 8]),
    w([0, 0], [6, 0]), w([0, 8], [6, 8]), w([0, 4], [1, 4]),
    R([4, 0], [4, 2], 1000), { kind: "diode", a: [4, 2], b: [4, 4] }, { kind: "diode", a: [4, 4], b: [4, 6] }, R([4, 6], [4, 8], 1000),
    { kind: "gbf", a: [3, 4], b: [1, 4], wave: preset("b-pushpull", v) }, w([3, 4], [4, 4]),
    w([4, 2], [5, 2]), npn(6, 2), w([6, 0], [6, 1]), w([4, 6], [5, 6]), npn(6, 6, 1, "pnp"), w([6, 7], [6, 8]), w([6, 3], [6, 5]),
    w([6, 5], [3, 5]), { kind: "charge", a: [3, 5], b: [1, 5], ohms: v.load! }, w([1, 5], [1, 4]),
    w([3, 5], [3, 6]), { kind: "oscillo", a: [3, 6], b: [1, 6], ch: 1 }, w([1, 6], [1, 5]),
  ],
};

describe("missions du niveau 2", () => {
  it("toutes au niveau 2, avec un chapitre et les trois paliers", () => {
    expect(BJT_CONCEPTIONS.every((x) => x.level === 2 && x.chapitre)).toBe(true);
    for (const d of ["facile", "moyen", "difficile"]) expect(BJT_CONCEPTIONS.filter((x) => x.difficulty === d).length).toBeGreaterThanOrEqual(2);
    expect(Object.keys(SOL).sort()).toEqual(BJT_CONCEPTIONS.map((x) => x.id).sort());
  });
  for (const mission of BJT_CONCEPTIONS) {
    it(`${mission.id} : le corrigé vaut 3 étoiles sur chaque variante`, () => {
      mission.variants.forEach((v, i) => {
        const g = gradeConception(mission, sheetOf(SOL[mission.id](v, i)), v, 1);
        expect(g.checks.filter((c) => !c.ok).map((c) => `${i}: ${c.text}`)).toEqual([]);
        expect(g.stars).toBe(3);
      });
    }, 60000);
  }
  it("un interrupteur sans transistor ne suffit pas", () => {
    const v = m("b-commande").variants[0];
    const g = gradeConception(m("b-commande"), sheetOf([...RAILS, { kind: "inter", a: [2, 0], b: [2, 2] }, R([2, 2], [2, 4], 470), { kind: "led", a: [2, 4], b: [2, 6], color: "rouge" }, w([2, 6], [2, 8])]), v, 1);
    expect(g.stars).toBe(0);
  });
  it("sans diode de roue libre, la surtension est détectée", () => {
    const v = m("b-relais").variants[0];
    const sheet = SOL["b-relais"](v, 0).filter((p) => p.kind !== "diode");
    const g = gradeConception({ ...m("b-relais"), need: { bobine: 1, inter: 1, npn: 1 } }, sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("collecteur"))).toBe(true);
  });
  it("la source de courant à pont résistif suit la pile : refusée", () => {
    const v = m("b-source").variants[0];
    const sheet = [...bridge(10000, 6800), w([6, 0], [6, 1]), { kind: "led", a: [6, 1], b: [6, 3], color: "blanc" } as P, R([6, 5], [6, 7], 220), w([6, 7], [6, 8])];
    const g = gradeConception(m("b-source"), sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("suit la pile"))).toBe(true);
  });
  it("push-pull sans diodes : la zone morte est signalée", () => {
    const v = m("b-pushpull").variants[0];
    // Les bases reliées directement à l'entrée (deux petites résistances à la place des diodes).
    const sheet = SOL["b-pushpull"](v, 0).filter((p) => p.kind !== "diode" && p.kind !== "resistance");
    sheet.push(R([4, 2], [4, 4], 1), R([4, 4], [4, 6], 1));
    const g = gradeConception(m("b-pushpull"), sheetOf(sheet), v, 1);
    expect(g.checks.some((c) => !c.ok && c.text.includes("Pré-polarise"))).toBe(true);
    expect(g.stars).toBe(1);
  });
});
