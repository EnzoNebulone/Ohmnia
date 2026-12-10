import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "./schema";
import { CONCEPTIONS, gradeConception, type Variant } from "./conceptions";
import { STUDIO_CONCEPTIONS } from "./conceptions-studio";
import type { OpModel } from "./circuit";

type P = Omit<SPart, "id">;
const w = (a: Pt, b: Pt): P => ({ kind: "fil", a, b });
const R = (a: Pt, b: Pt, ohms: number): P => ({ kind: "resistance", a, b, ohms });
const C = (a: Pt, b: Pt, farads: number): P => ({ kind: "condensateur", a, b, farads });
const m = (id: string) => CONCEPTIONS.find((x) => x.id === id)!;
/** AOP, sortie en (x, y) : entrée − en (x − 2, y − 1), + en (x − 2, y + 1) ; pos 1 les échange. */
const op = (id: string, x: number, y: number, pos: 0 | 1 = 0, model?: OpModel): P => {
  const pal = m(id).palette;
  return { kind: "aop", a: [x, y], b: [x - 2, y], pos, model: model ?? pal.aopModels?.[0] ?? "tl071", ...(pal.aopSupply === "single" ? { single: true } : { rails: pal.aopSupply ?? [-12, 12] }) };
};
const gbf = (id: string, v: Variant, a: Pt, b: Pt): P => ({ kind: "gbf", a, b, wave: m(id).palette.secteur!(v).wave });
const scope = (a: Pt, b: Pt): P => ({ kind: "oscillo", a, b, ch: 1 });
const GND: P[] = [w([1, 8], [14, 8])];

/** Non-inverseur : micro sur l'entrée + (6, 3), R1 de l'entrée − (6, 5) à la masse, Rf de (6, 5) à la sortie. */
const noninv = (id: string, v: Variant, r1: number, rf: number, extra: P[] = []): P[] => [...GND, gbf(id, v, [2, 3], [2, 5]), w([2, 5], [2, 8]), w([2, 3], [6, 3]),
  op(id, 8, 4, 1), R([6, 5], [6, 8], r1), R([6, 5], [9, 5], rf), w([8, 4], [9, 4]), w([9, 4], [9, 5]), w([9, 4], [10, 4]), scope([10, 4], [10, 6]), w([10, 6], [10, 8]), ...extra];

export const SOL: Record<string, (v: Variant, i: number) => P[]> = {
  // R1' en série avec l'interrupteur, en parallèle sur R1.
  "st-micro": (v, i) => noninv("st-micro", v, [10000, 4700, 1000][i], [47000, 10000, 10000][i],
    [w([6, 5], [5, 5]), { kind: "inter", a: [5, 5], b: [5, 6], closed: false }, R([5, 6], [5, 8], [2200, 1000, 1000][i])]),
  "st-mixage": (v, i) => [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8]),
    { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, R([2, 2], [6, 2], 10000), w([6, 2], [8, 2]), w([8, 2], [8, 3]),
    { kind: "inter", a: [4, 0], b: [4, 4], closed: false }, w([4, 4], [7, 4]), w([7, 4], [7, 3]), R([7, 3], [8, 3], 22000),
    op("st-mixage", 10, 4), w([8, 5], [8, 8]), R([8, 2], [11, 2], [10000, 4700, 3300][i]), w([11, 2], [11, 4]), w([10, 4], [11, 4]),
    // Second AOP : inverseur de gain −1.
    R([11, 3], [12, 3], 10000), op("st-mixage", 14, 4), w([12, 5], [12, 8]), w([12, 3], [12, 1]), R([12, 1], [14, 1], 10000), w([14, 1], [14, 4]),
    { kind: "voltmetre", a: [14, 4], b: [14, 6] }, w([14, 6], [14, 8])],
  "st-ligne": (v, i) => {
    const g = [100000, 47000, 22000][i];
    return [w([0, 0], [0, 8]), w([0, 0], [12, 0]), w([0, 8], [12, 8]),
      // La ligne : le décalage (pile) sous le fil froid, le micro entre froid et chaud.
      { kind: "pile", a: [2, 6], b: [2, 8] }, gbf("st-ligne", v, [2, 4], [2, 6]),
      w([2, 4], [3, 4]), R([3, 4], [7, 4], 10000), R([7, 4], [7, 1], g), w([7, 1], [7, 0]),
      w([2, 6], [3, 6]), R([3, 6], [7, 6], 10000), op("st-ligne", 9, 5, 1),
      w([7, 6], [7, 7]), R([7, 7], [10, 7], g), w([10, 7], [10, 5]), w([9, 5], [10, 5]), w([10, 5], [11, 5]), scope([11, 5], [11, 7]), w([11, 7], [11, 8])];
  },
  "st-grondement": (v, i) => [...GND, gbf("st-grondement", v, [2, 4], [2, 6]), w([2, 6], [2, 8]), w([2, 4], [2, 3]),
    C([2, 3], [4, 3], 100e-9), R([4, 3], [6, 3], [10000, 22000, 4700][i]), op("st-grondement", 8, 4), w([6, 5], [6, 8]), w([6, 3], [6, 1]),
    R([6, 1], [9, 1], 47000), w([9, 1], [9, 4]), w([8, 4], [9, 4]), w([9, 4], [10, 4]), scope([10, 4], [10, 6]), w([10, 6], [10, 8])],
  "st-panne": (v, i) => noninv("st-panne", v, 1000, [10000, 4700][i]),
  "studio-complet": (v, i) => [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [2, 0]), w([0, 8], [16, 8]),
    // Masse virtuelle : pont et suiveur.
    R([2, 0], [2, 5], 10000), R([2, 5], [2, 8], 10000), w([2, 5], [3, 5]), op("studio-complet", 5, 4),
    w([3, 3], [3, 2]), w([3, 2], [6, 2]), w([6, 2], [6, 4]), w([5, 4], [6, 4]),
    // Préampli : polarisé par 100 kΩ depuis la masse virtuelle, micro par 1 µF.
    w([6, 2], [7, 2]), R([7, 2], [9, 2], 100000), w([9, 2], [9, 3]),
    gbf("studio-complet", v, [7, 3], [7, 5]), w([7, 5], [7, 8]), C([9, 3], [7, 3], 1e-6),
    op("studio-complet", 11, 4, 1), R([9, 5], [9, 7], 1000), C([9, 7], [9, 8], 100e-6),
    w([9, 5], [10, 5]), R([10, 5], [12, 5], [10000, 4700, 22000][i]), w([12, 5], [12, 4]), w([11, 4], [12, 4]),
    // Liaison vers le casque.
    w([12, 4], [13, 4]), C([13, 4], [15, 4], 100e-6), { kind: "charge", a: [15, 4], b: [15, 6], ohms: v.load! }, w([15, 6], [15, 8]),
    w([15, 4], [16, 4]), scope([16, 4], [16, 6]), w([16, 6], [16, 8])],
};

const grade = (id: string, parts: P[], v: Variant) => gradeConception(m(id), sheetOf(parts), v, 1);
const fails = (id: string, parts: P[], v: Variant) => gradeConception(m(id), sheetOf(parts), v, 1).checks.filter((c) => !c.ok).map((c) => c.text);

describe("missions du studio de la radio (niveau 4)", () => {
  it("toutes au niveau 4, avec un chapitre, et un corrigé chacune", () => {
    expect(STUDIO_CONCEPTIONS.every((x) => x.level === 4 && x.chapitre)).toBe(true);
    expect(Object.keys(SOL).sort()).toEqual(STUDIO_CONCEPTIONS.map((x) => x.id).sort());
  });
  for (const mission of STUDIO_CONCEPTIONS) {
    it(`${mission.id} : le corrigé vaut 3 étoiles sur chaque variante`, () => {
      mission.variants.forEach((v, i) => {
        const g = gradeConception(mission, sheetOf(SOL[mission.id](v, i)), v, 1);
        expect(g.checks.filter((c) => !c.ok).map((c) => `${i}: ${c.text}`)).toEqual([]);
        expect(g.stars).toBe(3);
      });
    }, 60000);
  }
  it("le préampli en panne de départ ne marche pas", () => {
    const v = m("st-panne").variants[0];
    expect(grade("st-panne", m("st-panne").start!(v), v).stars).toBe(0);
  });
  it("des rapports mal appariés laissent passer le décalage de la ligne", () => {
    const v = m("st-ligne").variants[0];
    const parts = SOL["st-ligne"](v, 0).map((p) => (p.kind === "resistance" && p.a[1] === 4 && p.b[1] === 1 ? { ...p, ohms: 47000 } : p));
    expect(fails("st-ligne", parts, v).some((t) => t.includes("continu"))).toBe(true);
  });
  it("sans condensateur de sortie, le casque reçoit du continu", () => {
    const v = m("studio-complet").variants[0];
    const parts = SOL["studio-complet"](v, 0).filter((p) => p.kind !== "condensateur" || p.a[0] !== 13).concat([w([13, 4], [15, 4])]);
    expect(grade("studio-complet", parts, v).stars).toBe(0);
  });
});
