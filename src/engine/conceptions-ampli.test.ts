import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { AMPLI_CONCEPTIONS, PANNE_OK } from "./conceptions-ampli";

type P = Omit<SPart, "id">;
const w = (a: Pt, b: Pt): P => ({ kind: "fil", a, b });
const R = (a: Pt, b: Pt, ohms: number): P => ({ kind: "resistance", a, b, ohms });
/** Pile à gauche, rail + en haut (ligne 0), masse en bas (ligne 8). */
const RAILS: P[] = [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8])];
/** NPN : base en (x − 1, y), collecteur (x, y − 1), émetteur (x, y + 1). pos 1 : émetteur en haut. */
const Q = (x: number, y: number, pos: 0 | 1 = 0, kind: "npn" | "pnp" = "npn"): P => ({ kind, a: [x - 1, y], b: [x, y], pos });
/** NPN retourné : base à droite (x + 1, y), collecteur (x, y − 1), émetteur (x, y + 1). */
const Qm = (x: number, y: number): P => ({ kind: "npn", a: [x + 1, y], b: [x, y], pos: 1 });
const m = (id: string) => CONCEPTIONS.find((x) => x.id === id)!;
const preset = (id: string, v: Variant) => m(id).palette.secteur!(v).wave;

/** La paire différentielle sur une pile : ponts sur chaque base, RE dans chaque émetteur, queue vers la masse. */
const pair = (rb: [number, number], rc: number, re: number, rt: number): P[] => [...RAILS,
  R([1, 0], [1, 4], rb[0]), R([1, 4], [1, 8], rb[1]), w([1, 4], [2, 4]), Q(3, 4), R([3, 0], [3, 3], rc),
  Qm(8, 4), R([8, 0], [8, 3], rc), w([9, 4], [10, 4]), R([10, 0], [10, 4], rb[0]), R([10, 4], [10, 8], rb[1]),
  ...(re ? [R([3, 5], [5, 5], re), R([8, 5], [6, 5], re), w([5, 5], [6, 5])] : [w([3, 5], [8, 5])]), R([5, 5], [5, 8], rt)];

export const SOL: Record<string, (v: Variant, i: number) => P[]> = {
  "a-sourdine": (v, i) => [...RAILS, Q(6, 2, 1, "pnp"), w([6, 0], [6, 1]), { kind: "charge", a: [6, 3], b: [6, 5], ohms: v.load! }, w([6, 5], [6, 8]),
    R([5, 0], [5, 2], 10000), R([5, 2], [3, 2], [4700, 4700, 2200][i]), { kind: "inter", a: [3, 2], b: [3, 4], closed: false }, w([3, 4], [3, 8])],
  "a-anti-ploc": (v, i) => [...RAILS, R([2, 0], [2, 4], [2200, 2200, 1000][i]), { kind: "condensateur", a: [2, 4], b: [2, 8], farads: 2.2e-4 }, R([2, 4], [5, 4], 1000),
    Q(6, 4), { kind: "bobine", a: [6, 0], b: [6, 3], henries: 0.1, ohms: 50 }, w([6, 5], [6, 8]), w([6, 3], [8, 3]), { kind: "diode", a: [8, 3], b: [8, 0] }],
  "a-tampon": (v, i) => [...RAILS, R([2, 0], [2, 4], [33000, 47000, 10000][i]), R([2, 4], [2, 8], [33000, 47000, 10000][i]), w([2, 4], [5, 4]), Q(6, 4), w([6, 0], [6, 3]),
    { kind: "charge", a: [6, 5], b: [6, 7], ohms: v.load! }, w([6, 7], [6, 8]),
    { kind: "condensateur", a: [4, 4], b: [4, 6], farads: 1e-5 }, { kind: "gbf", a: [4, 6], b: [4, 8], wave: preset("a-tampon", v) },
    w([6, 5], [8, 5]), { kind: "oscillo", a: [8, 5], b: [8, 7], ch: 1 }, w([8, 7], [8, 8])],
  "a-diff-repos": (v, i) => pair([10000, 10000], [8200, 4700, 10000][i], 0, [3900, 2700, 4700][i]),
  "a-diff": (v, i) => [...pair([10000, 10000], 4700, [180, 100, 330][i], [3900, 5600, 3900][i]),
    { kind: "condensateur", a: [2, 4], b: [2, 6], farads: 1e-5 }, { kind: "gbf", a: [2, 6], b: [2, 8], wave: preset("a-diff", v) },
    w([8, 3], [12, 3]), { kind: "oscillo", a: [12, 3], b: [12, 5], ch: 1 }, w([12, 5], [12, 8])],
  "a-boucle": (v, i) => [...RAILS, R([6, 0], [6, 2], 4700), w([6, 2], [6, 3]), Q(6, 4), w([6, 5], [6, 8]), w([5, 2], [6, 2]), R([5, 2], [5, 4], [680000, 820000, 680000][i])],
  "a-limite": (v, i) => [...RAILS, R([2, 0], [2, 4], [1000, 1500, 1500][i]), { kind: "zener", a: [2, 6], b: [2, 4], vz: [5.1, 6.2, 9.1][i] }, w([2, 6], [2, 8]), w([2, 4], [5, 4]),
    Q(6, 4), w([6, 0], [6, 3]), R([6, 5], [8, 5], [18, 15, 27][i]), w([8, 5], [9, 5]), { kind: "charge", a: [9, 5], b: [9, 7], ohms: v.load! }, w([9, 7], [9, 8]),
    Qm(4, 6), w([5, 6], [6, 6]), w([6, 6], [6, 5]), w([4, 5], [4, 4]), w([4, 7], [7, 7]), w([7, 7], [7, 6]), w([7, 6], [8, 6]), w([8, 6], [8, 5])],
  "ampli-complet": (v, i) => {
    const [r1, r2, r3, re] = [[10000, 1200, 1000, 100], [10000, 1200, 680, 68]][i];
    return [{ kind: "pile", a: [0, 3], b: [0, 7] }, w([0, 0], [0, 3]), w([0, 7], [0, 10]), w([0, 0], [18, 0]), w([0, 10], [18, 10]),
      R([4, 0], [4, 7], r1), R([4, 7], [4, 10], r2), w([4, 7], [5, 7]), { kind: "condensateur", a: [4, 7], b: [2, 7], farads: 1e-5 }, { kind: "gbf", a: [2, 7], b: [2, 9], wave: preset("ampli-complet", v) }, w([2, 9], [2, 10]),
      Q(6, 7), R([6, 8], [6, 10], re), R([6, 0], [6, 2], r3), { kind: "diode", a: [6, 2], b: [6, 4] }, { kind: "diode", a: [6, 4], b: [6, 6] },
      Q(8, 2), w([6, 2], [7, 2]), w([8, 0], [8, 1]), Q(8, 6, 1, "pnp"), w([6, 6], [7, 6]), w([8, 7], [8, 10]), w([8, 3], [8, 5]),
      { kind: "condensateur", a: [8, 4], b: [10, 4], farads: 1e-3 }, { kind: "ecouteur", a: [10, 4], b: [10, 6], ohms: 8 }, w([10, 6], [10, 10]),
      w([10, 4], [12, 4]), { kind: "oscillo", a: [12, 4], b: [12, 6], ch: 1 }, w([12, 6], [12, 10])];
  },
  "a-panne": (v) => {
    const [r1, r2, rc, re] = PANNE_OK[v.volts];
    return [...RAILS, R([2, 0], [2, 4], r1), R([2, 4], [2, 8], r2), w([2, 4], [5, 4]), Q(6, 4), R([6, 0], [6, 3], rc), R([6, 5], [6, 8], re),
      { kind: "condensateur", a: [4, 4], b: [4, 6], farads: 1e-5 }, { kind: "gbf", a: [4, 6], b: [4, 8], wave: preset("a-panne", v) },
      w([6, 3], [8, 3]), { kind: "oscillo", a: [8, 3], b: [8, 5], ch: 1 }, w([8, 5], [8, 8])];
  },
};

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
