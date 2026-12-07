/**
 * Solutions de référence des boss, pour les tests : un schéma qui passe chaque variante,
 * et une façon de réussir chaque montage pas à pas. Jamais importé par l'application.
 */
import { CAPS, INDUCTANCES, WATTS, type Pt, type SPart } from "@/engine/schema";
import type { Variant } from "@/engine/conceptions";
import type { Wave } from "@/engine/circuit";
import { E12 } from "@/engine/e12";
import type { MeterMode, Part } from "@/engine/breadboard";
import { BOSS_1 } from "./niveau-1";

export type P = Omit<SPart, "id">;
export type Step = { parts?: (ps: Part[]) => Part[]; power?: boolean; m?: [MeterMode, string, string]; scope?: [string, string]; run?: number };

// ——— Schémas ———
export const wire = (a: Pt, b: Pt): P => ({ kind: "fil", a, b });
export const G: P[] = [{ kind: "pile", a: [0, 2], b: [0, 6] }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])];
export const GBF = (wave: Wave): P[] => [{ kind: "gbf", a: [0, 2], b: [0, 6], wave }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])];
export type El = Omit<P, "a" | "b"> & { flip?: boolean };
export const place = (e: El, a: Pt, b: Pt): P => {
  const { flip, ...rest } = e;
  return flip ? { ...rest, a: b, b: a } : { ...rest, a, b };
};
/** Source à gauche, éléments `top` en série sur la ligne du haut, puis colonnes vers la masse (ligne 8). */
export function branches(src: P[], top: El[], cols: El[][]): P[] {
  const out = [...src];
  top.forEach((e, i) => out.push(place(e, [2 * i, 0], [2 * i + 2, 0])));
  const xs = 2 * top.length, xe = xs + 2 * cols.length;
  out.push(wire([xs, 0], [xe, 0]), wire([0, 8], [xe, 8]));
  cols.forEach((col, i) => {
    const x = xs + 2 * (i + 1);
    col.forEach((e, j) => out.push(place(e, [x, 2 * j], [x, 2 * j + 2])));
    out.push(wire([x, 2 * col.length], [x, 8]));
  });
  return out;
}
/** Une voie d'oscilloscope (ou un voltmètre) aux bornes de la colonne x, de y 0 à 2, posée en x + 1. */
export const scopeOn = (x: number, ch: 1 | 2 = 1): P[] => [wire([x, 0], [x + 1, 0]), { kind: "oscillo", ch, a: [x + 1, 0], b: [x + 1, 2] }, wire([x + 1, 2], [x, 2])];
export const R = (ohms: number, watts?: number): El => ({ kind: "resistance", ohms, ...(watts ? { watts } : {}) });
export const C = (farads: number): El => ({ kind: "condensateur", farads });
export const best = <T,>(xs: T[], score: (x: T) => number) => xs.reduce((a, b) => (score(b) < score(a) ? b : a));
export const pairs = <A, B>(as: A[], bs: B[]) => as.flatMap((a) => bs.map((b) => [a, b] as [A, B]));
const preset = (id: string, v: Variant) => BOSS_1.find((b) => b.mission.id === id)!.mission.palette.secteur!(v).wave;
const E = E12.filter((x) => x >= 10 && x <= 1e6);

// ——— Établi ———
export const W = (id: string, a: string, b: string): Part => ({ id, kind: "wire", a, b, wire: "#d33" });
export const Rb = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: "resistor", a, b, ohms });
export const L = (id: string, a: string, b: string, color: Part["color"]): Part => ({ id, kind: "led", a, b, color });
export const Cb = (id: string, a: string, b: string, farads: number): Part => ({ id, kind: "capacitor", a, b, farads });
export const D = (id: string, a: string, b: string): Part => ({ id, kind: "diode", a, b });
export const add = (...x: Part[]) => (ps: Part[]) => [...ps, ...x];
export const del = (...ids: string[]) => (ps: Part[]) => ps.filter((p) => !ids.includes(p.id));

export const BOSS_SOL: Record<string, (v: Variant, i: number) => P[]> = {
  "boss-1-1-m": (v) => {
    const r = best(E, (x) => Math.abs((v.volts - 2) / (x + 2) * 1000 - (v.min + v.max) / 2));
    return [...branches(G, [{ kind: "amperemetre" }, R(r)], [[{ kind: "led", color: "rouge" }]]), wire([6, 0], [7, 0]), { kind: "voltmetre", a: [7, 0], b: [7, 2] }, wire([7, 2], [6, 2])];
  },
  "boss-1-2-m": (v) => {
    let bestT: [number, number, number] = [1, 1, 1], err = Infinity;
    for (const a of E) for (const b of E) for (const c of E) {
      const s = a + b + c;
      if ((v.volts / s) * 1000 > v.total! * 0.95) continue;
      const e = Math.abs((v.volts * (b + c)) / s / v.p!.a - 1) + Math.abs((v.volts * c) / s / v.p!.b - 1);
      if (e < err) { err = e; bestT = [a, b, c]; }
    }
    const [a, b, c] = bestT;
    return [...branches(G, [], [[R(a), R(b), R(c)]]), wire([2, 2], [5, 2]), { kind: "voltmetre", a: [5, 2], b: [5, 4] }, wire([5, 4], [5, 8]), wire([2, 8], [5, 8]),
      wire([2, 4], [3, 4]), { kind: "voltmetre", a: [3, 4], b: [3, 6] }, wire([3, 6], [2, 6])];
  },
  "boss-1-3-m": (v) => {
    const rp = (1000 * 100000) / 101000;
    const k = rp / (1000 + 50 + rp);
    const { lo, hi, f } = v.p!;
    return [...branches(GBF({ shape: "triangle", peak: (hi - lo) / 2 / k, offset: (hi + lo) / 2 / k, freq: f }), [R(1000)], [[R(1000)], [{ kind: "charge", ohms: v.load! }]]), ...scopeOn(6)];
  },
  "boss-1-4-m": (v) => {
    const { u, t } = v.p!;
    const [r, c] = best(pairs(E.filter((x) => (v.volts / x) * 1000 <= v.total! * 0.98), CAPS), ([a, b]) => Math.abs(v.volts * (1 - Math.exp(-t / (a * b))) - u));
    return [...branches(G, [R(r)], [[C(c)]]), ...scopeOn(4)];
  },
  "boss-1-5-m": (v) => {
    const { tau, imin, imax } = v.p!;
    const [r, l] = best(pairs(E.filter((x) => { const i = (v.volts / (x + 50)) * 1000; return i >= imin && i <= imax; }), INDUCTANCES), ([a, b]) => Math.abs(b / (a + 50) / tau - 1));
    const p = (v.volts / (r + 50)) ** 2 * r;
    return branches(G, [R(r, WATTS.find((w) => w >= p * 1.2))], [[{ kind: "bobine", henries: l, ohms: 50 }]]);
  },
  "boss-1-6-m": (v) => {
    const { peak, vz, imax } = v.p!;
    const r = E.find((x) => ((peak - 0.7) / x) * 1000 <= imax * 0.9)!;
    return [...branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("boss-1-6-m", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [R(r)], [[{ kind: "zener", vz, flip: true }]]), ...scopeOn(4)];
  },
  "boss-1-7-m": (v) => {
    const f = v.p!.f;
    const [r1, c1] = best(pairs(E.filter((x) => x >= 1000 && x <= 10000), CAPS.filter((c) => CAPS.some((d) => Math.abs(d - c / 10) < c * 1e-3))), ([a, b]) => Math.abs(1 / (2 * Math.PI * a * b) / f - 1));
    const c2 = CAPS.find((d) => Math.abs(d - c1 / 10) < c1 * 1e-3)!;
    return [{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("boss-1-7-m", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8]),
      { kind: "condensateur", a: [0, 0], b: [2, 0], farads: c1 }, { kind: "resistance", a: [2, 0], b: [2, 2], ohms: r1 }, wire([2, 2], [2, 8]),
      { kind: "resistance", a: [2, 0], b: [4, 0], ohms: 10 * r1 }, { kind: "condensateur", a: [4, 0], b: [4, 2], farads: c2 }, wire([4, 2], [4, 8]), wire([0, 8], [4, 8]), ...scopeOn(4)];
  },
  "boss-1-8-m": (v) => [{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("boss-1-8-m", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8]),
    { kind: "diode", a: [0, 0], b: [2, 0] }, { kind: "condensateur", a: [2, 0], b: [2, 2], farads: 47e-9 }, wire([2, 2], [2, 8]),
    wire([2, 0], [4, 0]), { kind: "resistance", a: [4, 0], b: [4, 2], ohms: 4700 }, wire([4, 2], [4, 8]),
    { kind: "condensateur", a: [4, 0], b: [6, 0], farads: 15e-9 }, { kind: "resistance", a: [6, 0], b: [6, 2], ohms: 100000 }, wire([6, 2], [6, 8]), wire([0, 8], [6, 8]), ...scopeOn(6)],
  "boss-1-9-m": (_v, i) => [
    branches(G, [], [[R(100), R(100)], [R(100), R(100)]]),
    branches(G, [], [[R(68), R(68), R(68)], [R(68), R(68), R(68)]]),
    branches(G, [], [[R(47), R(47)], [R(47), R(47)]]),
  ][i],
  "boss-1-10-m": (v) => [...branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("boss-1-10-m", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [R(v.p!.r)], [[C(v.p!.c)]]), ...scopeOn(4)],
};

export const BOSS_STEPS: Record<string, Step[]> = {
  "boss-1-1-e": [{ m: ["ohm", "e3", "e8"] }, { power: true, m: ["V", "T+:5", "T-:5"] }, { m: ["V", "e3", "e8"] }, { parts: del("s4") }, { m: ["A", "e12", "T-:14"] }, { parts: add({ id: "s4", kind: "wire", a: "d12", b: "T-:11", wire: "#222" }) }],
  "boss-1-2-e": [{ parts: add(W("w1", "T+:2", "a2"), Rb("r1", "b2", "b8", 1000), Rb("r2", "c8", "c14", 1000), Rb("r3", "d14", "d20", 1000), W("w2", "e20", "T-:20")), power: true, m: ["V", "e14", "T-:21"] }],
  "boss-1-3-e": [{ parts: add(Rb("r1", "T+:3", "a5", 4700), Rb("r2", "b5", "T-:7", 4700)), scope: ["c5", "T-:20"], power: true, run: 0.12 }],
  "boss-1-4-e": [{ parts: add(Rb("r", "T+:3", "a5", 1000), Cb("c", "b5", "T-:7", 100e-6)), scope: ["c5", "T-:20"], power: true, run: 1.2 }],
  "boss-1-5-e": [{ parts: add(Rb("r", "T+:3", "T-:4", 2200)), scope: ["T+:8", "T-:9"], power: true, run: 0.12 }],
  "boss-1-6-e": [{ parts: add(Cb("c1", "T+:3", "a5", 470e-9), D("d1", "T-:7", "b5"), D("d2", "c5", "a10"), Cb("c2", "b10", "T-:11", 470e-9), Rb("r", "c10", "T-:13", 100000)), scope: ["d10", "T-:20"], power: true, run: 0.12 }],
  "boss-1-7-e": [{ parts: add(Rb("r", "T+:3", "a5", 1500), Cb("c", "b5", "T-:7", 100e-9)), scope: ["c5", "T-:20"], power: true, run: 0.12 }],
  "boss-1-8-e": [{ parts: add(D("d", "T+:3", "a5"), Cb("c", "b5", "T-:7", 100e-9), Rb("r", "c5", "T-:7", 10000)), scope: ["d5", "T-:20"], power: true, run: 0.12 }],
  "boss-1-9-e": [{ parts: add(W("w1", "T+:2", "a2"), Rb("r1", "b2", "b7", 1000), Rb("r2", "c7", "c12", 1000), Rb("r3", "d7", "d12", 1000), L("d", "a12", "a16", "rouge"), W("w2", "b16", "T-:16")), m: ["ohm", "e2", "e12"] }, { power: true }],
  "boss-1-10-e": [{ m: ["ohm", "e2", "e7"], parts: add(W("w1", "T+:2", "a2"), Rb("r1", "b2", "b7", 3300), L("d1", "c7", "c11", "rouge"), W("w2", "d11", "T-:11"), W("w3", "T+:14", "a14"), Rb("r2", "b14", "b19", 3300), L("d2", "c19", "c23", "vert"), W("w4", "d23", "T-:23")) }, { power: true }],
};
