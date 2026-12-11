/**
 * Solutions de référence des boss, pour les tests : un schéma qui passe chaque variante,
 * et une façon de réussir chaque montage pas à pas. Jamais importé par l'application.
 */
import { CAPS, INDUCTANCES, WATTS, ZENERS, sheetOf, simulate, type Pt, type SPart } from "@/engine/schema";
import { gradeConception, type Variant } from "@/engine/conceptions";
import type { Wave } from "@/engine/circuit";
import { E12 } from "@/engine/e12";
import type { MeterMode, Part } from "@/engine/breadboard";
import { BOSS_1 } from "./niveau-1";
import { BOSS_2 } from "./niveau-2";
import { BOSS_2_AMPLI } from "./niveau-2-ampli";
import { BOSS_3 } from "./niveau-3";
import { BOSS_3_NOMADE } from "./niveau-3-nomade";
import { BOSS_4 } from "./niveau-4";
import { BOSS_4_STUDIO } from "./niveau-4-studio";

export type P = Omit<SPart, "id">;
export type Step = { parts?: (ps: Part[]) => Part[]; /** Température de la plaque (25 °C au départ) : clic sur la thermistance. */ temp?: number; power?: boolean; m?: [MeterMode, string, string]; scope?: [string, string]; run?: number };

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
const preset = (id: string, v: Variant) => ALL().find((b) => b.mission.id === id)!.mission.palette.secteur!(v).wave;
const E = E12.filter((x) => x >= 10 && x <= 1e6);
const ALL = () => [...BOSS_1, ...BOSS_2, ...BOSS_2_AMPLI, ...BOSS_3, ...BOSS_3_NOMADE, ...BOSS_4, ...BOSS_4_STUDIO];
const missionOf = (id: string) => ALL().find((b) => b.mission.id === id)!.mission;
/** Le premier candidat qui vaut 3 étoiles (sinon le dernier essayé). */
export function firstPass(id: string, v: Variant, cands: Iterable<P[]>): P[] {
  let last: P[] = [];
  for (const c of cands) {
    last = c;
    if (gradeConception(missionOf(id), sheetOf(c), v, 1).stars === 3) return c;
  }
  return last;
}
const dc = (parts: P[], v: Variant) => simulate(sheetOf(parts), v.volts);
const loadMA = (parts: P[], v: Variant) => {
  const sh = sheetOf(parts);
  const id = sh.parts.find((p) => p.kind === "charge")!.id;
  return Math.abs(simulate(sh, v.volts).currents[id] ?? 0);
};
/** Trié par un score, du meilleur au moins bon. */
const ranked = <T,>(xs: T[], score: (x: T) => number) => xs.map((x) => [x, score(x)] as const).filter(([, s]) => Number.isFinite(s)).sort((a, b) => a[1] - b[1]).map(([x]) => x);
// Rails : pile à gauche, + en haut (ligne 0), masse en bas (ligne 8). Transistor : base (x − 1, y), collecteur (x, y − 1), émetteur (x, y + 1) ; pos 1 les échange.
const RAILS: P[] = [...G, wire([0, 0], [14, 0]), wire([0, 8], [14, 8])];
const Rp = (a: Pt, b: Pt, ohms: number): P => ({ kind: "resistance", a, b, ohms });
const Q = (x: number, y: number, kind: "npn" | "pnp" | "nmos" | "pmos" | "njfet" = "npn", pos: 0 | 1 = 0): P => ({ kind, a: [x - 1, y], b: [x, y], pos });

// ——— Établi ———
export const W = (id: string, a: string, b: string): Part => ({ id, kind: "wire", a, b, wire: "#d33" });
export const Rb = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: "resistor", a, b, ohms });
export const L = (id: string, a: string, b: string, color: Part["color"]): Part => ({ id, kind: "led", a, b, color });
export const Cb = (id: string, a: string, b: string, farads: number): Part => ({ id, kind: "capacitor", a, b, farads });
export const D = (id: string, a: string, b: string): Part => ({ id, kind: "diode", a, b });
export const add = (...x: Part[]) => (ps: Part[]) => [...ps, ...x];
export const del = (...ids: string[]) => (ps: Part[]) => ps.filter((p) => !ids.includes(p.id));

const SOL_1: Record<string, (v: Variant, i: number) => P[]> = {
  "boss-1-1-m": () => [
    ...G, wire([0, 0], [2, 0]), { kind: "inter", a: [2, 0], b: [4, 0] }, wire([2, 0], [2, 2]), { kind: "voltmetre", a: [2, 2], b: [4, 2] }, wire([4, 2], [4, 0]),
    { kind: "amperemetre", a: [4, 0], b: [6, 0] }, wire([6, 0], [8, 0]), wire([8, 0], [8, 2]), { kind: "lampe", a: [8, 2], b: [8, 6] }, wire([8, 6], [8, 8]), wire([0, 8], [8, 8]),
    wire([8, 2], [10, 2]), { kind: "voltmetre", a: [10, 2], b: [10, 6] }, wire([10, 6], [8, 6]),
  ],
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
  "boss-1-9-m": (v) => firstPass("boss-1-9-m", v, E.map((r) => [
    { kind: "pile", a: [0, 2], b: [0, 6] }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8]),
    place({ kind: "inter" }, [0, 0], [2, 0]), { kind: "inverseur", a: [2, 0], b: [4, 0], pos: 0 }, { kind: "inverseur", a: [8, 1], b: [6, 1], pos: 0 },
    wire([4, 0], [6, 0]), wire([4, 1], [6, 1]), wire([8, 1], [8, 2]), place({ kind: "lampe" }, [8, 2], [8, 4]), wire([8, 4], [8, 8]), wire([0, 8], [8, 8]),
    place(R(r), [2, 0], [2, 2]), place({ kind: "led", color: "vert" }, [2, 2], [2, 4]), wire([2, 4], [2, 8]),
  ] as P[])),
  "boss-1-10-m": (v) => [...branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("boss-1-10-m", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [R(v.p!.r)], [[C(v.p!.c)]]), ...scopeOn(4)],
};

const STEPS_1: Record<string, Step[]> = {
  "boss-1-1-e": [{ power: true, m: ["V", "T+:5", "T-:5"] }, { m: ["V", "e3", "e5"] }, { parts: (ps) => ps.map((p) => (p.id === "s5" ? { ...p, closed: true } : p)) }, { m: ["V", "e5", "e9"] }, { parts: del("s4") }, { m: ["A", "e9", "T-:14"] }, { parts: add({ id: "s4", kind: "wire", a: "d9", b: "T-:9", wire: "#222" }) }],
  "boss-1-2-e": [{ parts: add(W("w1", "T+:2", "a2"), Rb("r1", "b2", "b8", 1000), Rb("r2", "c8", "c14", 1000), Rb("r3", "d14", "d20", 1000), W("w2", "e20", "T-:20")), power: true, m: ["V", "e14", "T-:21"] }],
  "boss-1-3-e": [{ parts: add(Rb("r1", "T+:3", "a5", 4700), Rb("r2", "b5", "T-:7", 4700)), scope: ["c5", "T-:20"], power: true, run: 0.12 }],
  "boss-1-4-e": [{ parts: add(Rb("r", "T+:3", "a5", 1000), Cb("c", "b5", "T-:7", 100e-6)), scope: ["c5", "T-:20"], power: true, run: 1.2 }],
  "boss-1-5-e": [{ parts: add(Rb("r", "T+:3", "T-:4", 2200)), scope: ["T+:8", "T-:9"], power: true, run: 0.12 }],
  "boss-1-6-e": [{ parts: add(Cb("c1", "T+:3", "a5", 470e-9), { id: "d1", kind: "diode", a: "T-:7", b: "b5", schottky: true }, { id: "d2", kind: "diode", a: "c5", b: "a10", schottky: true }, Cb("c2", "b10", "T-:11", 470e-9), Rb("r", "c10", "T-:13", 100000)), scope: ["d10", "T-:20"], power: true, run: 0.12 }],
  "boss-1-7-e": [{ parts: add(Rb("r", "T+:3", "a5", 1500), Cb("c", "b5", "T-:7", 100e-9)), scope: ["c5", "T-:20"], power: true, run: 0.12 }],
  "boss-1-8-e": [{ parts: add(D("d", "T+:3", "a5"), Cb("c", "b5", "T-:7", 470e-9), { id: "r", kind: "resistor", role: "ecouteur", ohms: 2000, a: "c5", b: "T-:8" }), scope: ["d5", "T-:20"], power: true, run: 0.12 }],
  "boss-1-9-e": [{ parts: add({ id: "k", kind: "relay", a: "e26", b: "f26", rating: 9 }, { id: "s", kind: "resistor", role: "inter", closed: true, a: "T+:25", b: "a26" }, W("kc", "j26", "T-:26"), W("c1", "T+:28", "a29"),
    W("w1", "h29", "a2"), Rb("r1", "b2", "b7", 1500), L("d1", "c7", "c11", "rouge"), W("w2", "d11", "T-:11"), W("w3", "i29", "a14"), Rb("r2", "b14", "b19", 1200), L("d2", "c19", "c23", "bleu"), W("w4", "d23", "T-:23")), power: true }, { m: ["V", "e19", "e23"] }],
  "boss-1-10-e": [{ m: ["ohm", "e2", "e7"], parts: add({ id: "f", kind: "resistor", role: "fusible", rating: 0.1, a: "T+:2", b: "a2" }, Rb("r1", "b2", "b7", 3300), L("d1", "c7", "c11", "rouge"), W("w2", "d11", "T-:11"), W("w3", "c2", "a14"), Rb("r2", "b14", "b19", 3300), L("d2", "c19", "c23", "vert"), W("w4", "d23", "T-:23"), { id: "t", kind: "resistor", role: "ctn", ohms: 10000, a: "a26", b: "a29" }) },
    { m: ["ohm", "b26", "b29"] }, { temp: 60, m: ["ohm", "b26", "b29"] }, { temp: 25, power: true }],
};

// ——— Niveau 2 ———
const Ez = (lo: number, hi: number) => E.filter((x) => x >= lo && x <= hi);
const SOL_2: Record<string, (v: Variant, i: number) => P[]> = {
  "boss-2-1-m": (v) => {
    const mk = (rb: number, rc: number): P[] => [...RAILS, Q(6, 2, "pnp", 1), wire([6, 0], [6, 1]), Rp([6, 3], [6, 5], rc), { kind: "led", a: [6, 5], b: [6, 7], color: "rouge" }, wire([6, 7], [6, 8]),
      wire([4, 2], [5, 2]), Rp([4, 2], [4, 4], rb), { kind: "inter", a: [4, 4], b: [4, 6], closed: false }, wire([4, 6], [4, 8])];
    const rc = best(E, (x) => Math.abs((v.volts - 2.1) / x * 1000 - (v.min + v.max) / 2));
    return firstPass("boss-2-1-m", v, ranked(E, (rb) => { const ib = (v.volts - 0.7) / rb * 1000; return ib > v.p!.ib * 0.95 ? Infinity : Math.abs(ib - 0.3); }).slice(0, 6).map((rb) => mk(rb, rc)));
  },
  "boss-2-2-m": (v) => {
    const mk = (vz: number, re: number): P[] => [...RAILS, Rp([6, 0], [6, 3], re), Q(6, 4, "pnp", 1), { kind: "charge", a: [6, 5], b: [6, 7], ohms: v.load! }, wire([6, 7], [6, 8]),
      { kind: "zener", a: [4, 2], b: [4, 0], vz }, wire([4, 2], [4, 4]), wire([4, 4], [5, 4]), Rp([4, 4], [4, 8], 2200)];
    const cands = pairs(ZENERS.filter((z) => z < v.volts - 1), Ez(10, 100000));
    return firstPass("boss-2-2-m", v, ranked(cands, ([z, re]) => Math.abs(loadMA(mk(z, re), v) / v.p!.i - 1) + z / 100).slice(0, 12).map(([z, re]) => mk(z, re)));
  },
  "boss-2-3-m": (v) => {
    const rc = 4700, g = v.p!.gain;
    const mk = (r1: number): P[] => [...RAILS, Rp([2, 0], [2, 4], r1), Rp([2, 4], [2, 8], 10000), wire([2, 4], [5, 4]), Q(6, 4), Rp([6, 0], [6, 3], rc), Rp([6, 5], [6, 8], 1000),
      wire([6, 5], [7, 5]), { kind: "condensateur", a: [7, 5], b: [7, 7], farads: 1e-3 }, wire([7, 7], [7, 8]),
      { kind: "condensateur", a: [4, 4], b: [4, 6], farads: 1e-5 }, { kind: "gbf", a: [4, 6], b: [4, 8], wave: preset("boss-2-3-m", v) },
      wire([6, 3], [8, 3]), { kind: "oscillo", a: [8, 3], b: [8, 5], ch: 1 }, wire([8, 5], [8, 8])];
    const ic = (g * 0.0259) / rc * 1000;
    return firstPass("boss-2-3-m", v, ranked(Ez(10000, 1000000), (r1) => Math.abs((dc(mk(r1), v).bjts[0]?.icMA ?? 0) / ic - 1)).slice(0, 4).map(mk));
  },
  "boss-2-4-m": (v) => {
    const mk = (rb1: number, rb2: number): P[] => [...RAILS, { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, Rp([2, 2], [2, 6], rb1), wire([2, 6], [3, 6]), Q(4, 6), wire([4, 7], [4, 8]),
      Rp([4, 2], [4, 5], rb2), wire([4, 2], [5, 2]), Q(6, 2, "pnp", 1), wire([6, 0], [6, 1]), { kind: "lampe", a: [6, 3], b: [6, 5] }, wire([6, 5], [6, 8])];
    const il = 2 / v.volts;
    const rb2 = best(E, (x) => Math.abs((v.volts - 0.8) / x - il / 20));
    return firstPass("boss-2-4-m", v, ranked(E, (rb1) => { const ib = (v.volts - 0.7) / rb1 * 1000; return ib > v.p!.ib * 0.95 ? Infinity : -ib; }).slice(0, 4).map((rb1) => mk(rb1, rb2)));
  },
  "boss-2-5-m": (v) => {
    const { vc, imin, imax } = v.p!;
    const mk = (r1: number, r2: number, rc: number, re: number): P[] => [...RAILS, Rp([2, 0], [2, 4], r1), Rp([2, 4], [2, 8], r2), wire([2, 4], [5, 4]), Q(6, 4), Rp([6, 0], [6, 3], rc), Rp([6, 5], [6, 8], re)];
    const cands: [number, number, number, number][] = [];
    for (const rc of E) {
      const ic = (v.volts - vc) / rc * 1000;
      if (ic < imin || ic > imax) continue;
      for (const re of Ez(100, 10000)) {
        const ve = (ic / 1000) * re;
        if (ve < 1 || ve > 2.5) continue;
        for (const r2 of Ez(1000, 47000)) {
          const r1 = best(E, (x) => Math.abs((v.volts * r2) / (x + r2) - (ve + 0.65)));
          cands.push([r1, r2, rc, re]);
        }
      }
    }
    const err = ([r1, r2, rc, re]: number[]) => {
      const s = (b: number) => simulate({ parts: sheetOf(mk(r1, r2, rc, re)).parts.map((p) => (p.kind === "npn" ? { ...p, beta: b } : p)) }, v.volts).bjts[0];
      const a = s(100), c = s(300);
      const vca = v.volts - (rc * (a?.icMA ?? 0)) / 1000, vcc = v.volts - (rc * (c?.icMA ?? 0)) / 1000;
      return Math.max(Math.abs(vca / vc - 1), Math.abs(vcc / vc - 1));
    };
    return firstPass("boss-2-5-m", v, ranked(cands, err).slice(0, 5).map((x) => mk(...x)));
  },
  "boss-2-6-m": (v) => {
    const mk = (vz: number, rs: number): P[] => [...RAILS, Rp([2, 0], [2, 2], 1000), { kind: "zener", a: [2, 4], b: [2, 2], vz }, wire([2, 4], [2, 8]), wire([2, 2], [5, 2]),
      Q(6, 2), wire([6, 0], [6, 1]), Rp([6, 3], [6, 5], rs), { kind: "charge", a: [6, 5], b: [6, 7], ohms: v.load! }, wire([6, 7], [6, 8]),
      Q(9, 4), wire([6, 5], [9, 5]), wire([6, 3], [8, 3]), wire([8, 3], [8, 4]), wire([9, 3], [9, 2]), wire([9, 2], [5, 2])];
    const cands = pairs(ZENERS, Ez(10, 47).filter((r) => 0.62 / r * 1000 <= v.p!.ilim && 0.62 / r * 1000 >= v.p!.ilim / 2));
    return firstPass("boss-2-6-m", v, ranked(cands, ([z, rs]) => Math.abs(z - 0.64 - (v.p!.vout / v.load!) * rs - v.p!.vout)).slice(0, 6).map(([z, rs]) => mk(z, rs)));
  },
  // v4.45 : les boss des sections 1, 3, 6 et 10 de l'ampli.
  "boss-2-a1-m": (v) => {
    const mk = (rb: number, rc: number): P[] => [...RAILS, Q(6, 6), wire([6, 7], [6, 8]), Rp([6, 0], [6, 2], rc), { kind: "led", a: [6, 2], b: [6, 4], color: "rouge" }, wire([6, 4], [6, 5]),
      Rp([4, 0], [4, 2], rb), wire([4, 2], [4, 6]), wire([4, 6], [5, 6])];
    const mid = (v.min + v.max) / 2;
    const cands = pairs(E, Ez(22, 470));
    const score = ([rb, rc]: [number, number]) => { const i = 150 * (v.volts - 0.65) / rb * 1000; return v.volts - 2 - rc * i / 1000 < 1.5 ? Infinity : Math.abs(i / mid - 1); };
    return firstPass("boss-2-a1-m", v, ranked(cands, score).slice(0, 20).map(([rb, rc]) => mk(rb, rc)));
  },
  "boss-2-a3-m": (v) => {
    const mk = (r1: number, r2: number): P[] => [...RAILS, Q(6, 4), wire([6, 0], [6, 3]), wire([6, 5], [6, 6]), { kind: "charge", a: [6, 6], b: [6, 8], ohms: v.load! },
      Rp([4, 0], [4, 4], r1), Rp([4, 4], [4, 8], r2), wire([4, 4], [5, 4])];
    const vout = (r1: number, r2: number, load: number) => { const vth = v.volts * r2 / (r1 + r2), rth = r1 * r2 / (r1 + r2); return load * (vth - 0.65) / (load + rth / 151); };
    const score = ([r1, r2]: [number, number]) => (v.volts / (r1 + r2) * 1000 > v.p!.ipont || vout(r1, r2, v.load! / 2) < 0.955 * vout(r1, r2, v.load!) ? Infinity : Math.abs(vout(r1, r2, v.load!) / v.p!.vout - 1));
    return firstPass("boss-2-a3-m", v, ranked(pairs(Ez(1000, 100000), Ez(1000, 100000)), score).slice(0, 12).map(([r1, r2]) => mk(r1, r2)));
  },
  "boss-2-a6-m": (v) => {
    const mk = (r1: number, r2: number, rc: number, rt: number): P[] => [...RAILS,
      Q(6, 4), { kind: "npn", a: [13, 4], b: [12, 4], pos: 1 },
      Rp([6, 0], [6, 2], rc), wire([6, 2], [6, 3]), Rp([12, 0], [12, 2], rc), wire([12, 2], [12, 3]),
      wire([6, 5], [6, 6]), wire([12, 5], [12, 6]), wire([6, 6], [9, 6]), wire([9, 6], [12, 6]), Rp([9, 6], [9, 8], rt),
      Rp([4, 0], [4, 4], r1), Rp([4, 4], [4, 8], r2), wire([4, 4], [5, 4]),
      Rp([14, 0], [14, 4], r1), Rp([14, 4], [14, 8], r2), wire([14, 4], [13, 4])];
    const im = (v.p!.imin + v.p!.imax) / 2;
    const rc = best(E, (x) => Math.abs(v.volts - x * im / 1000 - v.p!.vc));
    const cands = pairs(pairs(Ez(1000, 100000), Ez(1000, 100000)), Ez(220, 47000)).map(([[a, b], t]) => [a, b, t] as [number, number, number]);
    const score = ([r1, r2, rt]: [number, number, number]) => {
      const vb = v.volts * r2 / (r1 + r2), ic = (vb - 0.65) / rt / 2 * 1000;
      if (v.volts / (r1 + r2) * 1000 < ic / 5) return Infinity;
      return Math.abs(v.volts - rc * ic / 1000 - v.p!.vc) / v.p!.vc + Math.abs(ic / im - 1) * 0.3;
    };
    return firstPass("boss-2-a6-m", v, ranked(cands, score).slice(0, 25).map(([r1, r2, rt]) => mk(r1, r2, rc, rt)));
  },
  "boss-2-a10-m": (v) => {
    const mk = (r1: number, r2: number, rc: number, re: number): P[] => [...G, wire([0, 0], [8, 0]), wire([0, 8], [8, 8]),
      Rp([4, 0], [4, 2], r1), wire([4, 2], [4, 4]), Rp([4, 4], [4, 6], r2), wire([4, 6], [4, 8]), wire([4, 4], [5, 4]), Q(6, 4),
      Rp([6, 0], [6, 2], rc), wire([6, 2], [6, 3]), wire([6, 5], [6, 6]), Rp([6, 6], [6, 8], re)];
    const im = (v.p!.imin + v.p!.imax) / 2;
    const out: P[][] = [];
    for (const re of Ez(470, 4700)) {
      const ve = re * im / 1000;
      if (ve < 1.1 || ve > v.p!.vc - 1.5) continue;
      const rc = best(E, (x) => Math.abs(v.volts - x * im / 1000 - v.p!.vc));
      const vb = ve + 0.65;
      const ranks = ranked(pairs(Ez(1000, 470000), Ez(1000, 470000)), ([r1, r2]) => (v.volts / (r1 + r2) * 1000 < im / 10 ? Infinity : Math.abs(v.volts * r2 / (r1 + r2) / vb - 1)));
      for (const [r1, r2] of ranks.slice(0, 3)) out.push(mk(r1, r2, rc, re));
    }
    return firstPass("boss-2-a10-m", v, out);
  },
};
const Qb = (id: string, e: string, c: string, bjt: "npn" | "pnp" = "npn"): Part => ({ id, kind: "transistor", a: e, b: c, bjt });
const STEPS_2: Record<string, Step[]> = {
  "boss-2-1-e": [{ parts: add(Qb("q", "a10", "a12", "pnp"), W("e", "b10", "T+:10"), Rb("rc", "b12", "b17", 470), L("d", "c17", "c21", "rouge"), W("w", "d21", "T-:21"), { id: "l", kind: "resistor", role: "ldr", a: "c11", b: "T-:13" }, Rb("rbe", "c10", "d11", 10000), { id: "bz", kind: "resistor", role: "buzzer", a: "c12", b: "T-:15" }), power: true, m: ["V", "d10", "d12"] }],
  "boss-2-2-e": [{ parts: add(Qb("q", "a10", "a12"), Rb("rb", "T+:9", "b11", 4700), D("d1", "c11", "c15"), D("d2", "b15", "T-:16"), Rb("re", "b10", "T-:9", 68),
    L("l1", "T+:22", "b22", "rouge"), L("l2", "c22", "c26", "jaune"), L("l3", "d26", "d12", "vert")), power: true }],
  "boss-2-3-e": [{ parts: add(Qb("q", "a10", "a12"), W("bc", "b11", "b12"), W("e", "b10", "T-:10"), Rb("r", "T+:14", "c12", 10000)), power: true, m: ["V", "d11", "d10"] },
    { parts: (ps) => [...del("r")(ps), Rb("r2", "T+:14", "c12", 1000)], m: ["V", "d11", "d10"] }],
  "boss-2-4-e": [{ parts: add({ id: "q1", kind: "transistor", a: "a10", b: "a12", bjt: "npn", model: "bd139" }, { id: "q2", kind: "transistor", a: "a16", b: "a18", bjt: "pnp", model: "bd140" },
    W("c1", "b11", "T+:11"), W("c2", "b17", "T-:17"), W("ee", "b10", "b16"), W("bb", "b12", "b18"), Rb("r1", "T+:13", "c12", 10000), Rb("r2", "d12", "T-:13", 10000),
    Cb("c", "c10", "a22", 220e-6), { id: "hp", kind: "resistor", role: "ecouteur", ohms: 8, a: "b22", b: "T-:22" }), power: true, m: ["V", "d10", "T-:25"] }],
  "boss-2-5-e": [{ parts: add(Qb("q", "a10", "a12"), W("e", "b10", "T-:10"), Rb("rc", "T+:14", "b12", 4700), Rb("rb", "c12", "c11", 470000)), power: true, m: ["V", "d12", "d10"] }],
  "boss-2-6-e": [{ parts: add(Qb("q1", "a10", "a12"), L("d", "T+:13", "b12", "rouge"), Rb("rb", "T+:9", "b11", 1000), Rb("rs", "b10", "T-:9", 33),
    Qb("q2", "a14", "a16"), W("e2", "b14", "T-:14"), W("b2", "c10", "b15"), W("c2", "b16", "c11")), power: true, m: ["V", "d10", "T-:8"] }],
  "boss-2-a1-e": [{ parts: add(Qb("q", "a10", "a12"), W("e", "b10", "T-:10"), Rb("rc", "T+:16", "b16", 220), L("d", "c16", "c12", "rouge"), Rb("rb", "T+:9", "b11", 220000)), power: true, m: ["V", "d11", "d10"] }, { m: ["V", "d12", "e10"] }],
  "boss-2-a3-e": [{ parts: add(Qb("q", "a10", "a12"), W("c", "b12", "T+:13"), Rb("rl", "b10", "T-:10", 470), { id: "p", kind: "resistor", role: "pot", ohms: 100000, ratio: 0.6, a: "a20", b: "a22" }, W("p1", "b20", "T-:20"), W("p2", "b22", "T+:22"), W("pw", "b21", "b11")), power: true, m: ["V", "d10", "T-:20"] }],
  "boss-2-a6-e": [{ parts: add(Qb("q1", "a10", "a12"), Qb("q2", "a20", "a22"), W("ee", "b10", "b20"), Rb("rt", "c10", "T-:9", 2200), Rb("rc1", "T+:13", "b12", 4700), Rb("rc2", "T+:23", "b22", 4700),
    W("bb", "b11", "b21"), Rb("p1", "T+:15", "c11", 10000), Rb("p2", "d11", "T-:15", 4700)), power: true, m: ["V", "e12", "e22"] }],
  "boss-2-a10-e": [{ parts: add(Qb("q", "a10", "a12"), Rb("rc", "T+:13", "b12", 3300), Rb("re", "b10", "T-:9", 1000), Rb("p1", "T+:15", "c11", 33000), Rb("p2", "d11", "T-:15", 10000)), power: true, m: ["V", "d10", "T-:20"] }, { m: ["V", "d12", "T-:20"] }],
};


// ——— Niveau 3 ———
const ratioPairs = () => pairs(Ez(1000, 1000000), Ez(1000, 1000000));
const SOL_3: Record<string, (v: Variant, i: number) => P[]> = {
  "boss-3-1-m": (v) => {
    const mk = (r1: number, r2: number, r3: number): P[] => [...RAILS, { kind: "charge", a: [6, 0], b: [6, 3], ohms: v.load! }, Q(6, 4, "nmos"), wire([6, 5], [6, 8]), Rp([2, 0], [2, 4], r1), Rp([2, 4], [2, 6], r2),
      r3 ? Rp([2, 6], [2, 8], r3) : wire([2, 6], [2, 8]), wire([2, 4], [5, 4])];
    const id = v.p!.i / 1000, vds = v.volts - id * v.load!;
    const vgs = 2 + Math.sqrt(id / (0.25 * (1 + 0.01 * vds)));
    const F = Ez(1000, 100000);
    const cands = F.flatMap((a) => F.flatMap((b) => [0, ...F].map((c) => [a, b, c] as [number, number, number])));
    return firstPass("boss-3-1-m", v, ranked(cands, ([a, b, c]) => Math.abs((v.volts * (b + c)) / (a + b + c) - vgs)).slice(0, 20).map(([a, b, c]) => mk(a, b, c)));
  },
  "boss-3-2-m": (v) => {
    const mk = (rs: number, r1: number, r2: number): P[] => [{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("boss-3-2-m", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8]), wire([0, 8], [8, 8]),
      Rp([0, 0], [2, 0], rs), wire([2, 0], [4, 0]), wire([4, 0], [4, 1]), Q(4, 2, "njfet"), wire([4, 3], [4, 8]),
      wire([2, 0], [2, 2]), { kind: "oscillo", a: [2, 2], b: [2, 4], ch: 1 }, wire([2, 4], [2, 8]),
      wire([3, 2], [5, 2]), Rp([5, 2], [5, 6], r2), wire([5, 6], [5, 8]), { kind: "pile", a: [7, 6], b: [7, 2] }, wire([7, 6], [7, 8]), Rp([7, 2], [5, 2], r1)];
    const att = v.p!.att, rs = 1000;
    const rds = (att / (1 - att)) * (rs + 50);
    const vgs = -1.5 + 1 / (0.0044 * rds);
    return firstPass("boss-3-2-m", v, ranked(ratioPairs(), ([a, b]) => Math.abs((-v.volts * b) / (a + b) - vgs)).slice(0, 8).map(([a, b]) => mk(rs, a, b)));
  },
  "boss-3-3-m": (v) => {
    const mk = (a: number, b: number): P[] => [...RAILS, { kind: "amperemetre", a: [6, 0], b: [6, 2] }, { kind: "charge", a: [6, 2], b: [6, 4], ohms: v.load! }, Q(6, 5, "njfet"),
      wire([5, 5], [4, 5]), wire([4, 5], [4, 8]), { kind: "voltmetre", a: [6, 6], b: [6, 8] },
      Rp([6, 6], [8, 6], a), ...(b ? [Rp([8, 6], [8, 8], b)] : [wire([8, 6], [8, 8])])];
    const rs = v.p!.vgs / v.p!.i * 1000;
    return firstPass("boss-3-3-m", v, ranked(pairs(E, [0, ...E]), ([a, b]) => Math.abs(a + b - rs)).slice(0, 10).map(([a, b]) => mk(a, b)));
  },
  "boss-3-4-m": (v) => {
    const r = best(E, (x) => Math.abs((v.volts - 2.2) / x * 1000 - (v.min + v.max) / 2));
    return [...RAILS, Q(6, 2, "pmos", 1), wire([6, 0], [6, 1]), Q(9, 2, "pmos", 1), wire([9, 0], [9, 1]), wire([6, 3], [9, 3]),
      Q(9, 5, "nmos"), wire([9, 3], [9, 4]), Q(9, 7, "nmos"),
      wire([6, 3], [6, 4]), { kind: "led", a: [6, 4], b: [6, 6], color: "vert" }, Rp([6, 6], [6, 8], r),
      { kind: "inter", a: [3, 0], b: [3, 2], closed: false }, wire([3, 2], [5, 2]), Rp([4, 2], [4, 4], 100000), wire([4, 4], [4, 8]), wire([5, 2], [5, 5]), wire([5, 5], [8, 5]),
      { kind: "inter", a: [12, 0], b: [12, 2], closed: false }, wire([8, 2], [13, 2]), Rp([13, 2], [13, 6], 100000), wire([13, 6], [13, 8]), wire([11, 2], [11, 7]), wire([11, 7], [8, 7])];
  },
  "boss-3-5-m": (v) => {
    const mk = (r1: number, r2: number): P[] => [...RAILS, { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, Rp([2, 2], [2, 4], 220000), Rp([2, 4], [2, 8], 100000), wire([2, 4], [3, 4]),
      Q(4, 4, "nmos"), wire([4, 5], [4, 8]), Rp([6, 0], [6, 2], r1), wire([6, 2], [7, 2]), Rp([6, 2], [4, 2], r2), wire([4, 2], [4, 3]),
      Q(8, 2, "pmos", 1), wire([8, 0], [8, 1]), { kind: "moteur", a: [8, 3], b: [8, 5] }, wire([8, 5], [8, 8]), wire([8, 3], [10, 3]), wire([10, 3], [10, 4]), { kind: "diode", a: [10, 6], b: [10, 4] }, wire([10, 6], [10, 8])];
    return firstPass("boss-3-5-m", v, ranked(pairs(Ez(1000, 100000), Ez(1000, 100000)), ([a, b]) => Math.abs((v.volts * a) / (a + b) - 9)).slice(0, 6).map(([a, b]) => mk(a, b)));
  },
  "boss-3-6-m": (v) => {
    const mk = (rs: number, rb: number): P[] => [...RAILS, { kind: "charge", a: [6, 0], b: [6, 2], ohms: v.load! }, Rp([6, 2], [6, 4], rb), Q(6, 5, "nmos"), Rp([6, 6], [6, 8], rs),
      Rp([3, 0], [3, 3], 10000), wire([3, 3], [3, 5]), wire([3, 5], [5, 5]), Q(9, 5), wire([9, 4], [9, 3]), wire([9, 3], [3, 3]), wire([6, 6], [8, 6]), wire([8, 6], [8, 5]), wire([9, 6], [9, 8])];
    const i = v.p!.i / 1000;
    const rs = best(E, (x) => Math.abs(0.66 / x - i));
    const lo = (v.volts - i * (v.load! + rs) - v.p!.pmax / i) / i, hi = (v.volts - i * (v.load! + rs) - 1.2) / i;
    const withW = (rb: number) => { const parts = mk(rs, rb); const w = WATTS.find((x) => x >= i * i * rb * 1.3); return parts.map((p) => (p.kind === "resistance" && p.ohms === rb && p.a[0] === 6 && p.a[1] === 2 ? { ...p, watts: w } : p)); };
    return firstPass("boss-3-6-m", v, E.filter((x) => x >= lo && x <= hi).map(withW));
  },
};
const Qf = (id: string, s: string, d: string, fet: "nmos" | "pmos" | "njfet"): Part => ({ id, kind: "transistor", a: s, b: d, fet });
const STEPS_3: Record<string, Step[]> = {
  "boss-3-1-e": [{ parts: add(Qf("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), Rb("r1", "T+:9", "b11", 33000), Rb("r2", "c11", "T-:13", 10000), Rb("rd", "T+:15", "b15", 1000), L("d", "c15", "b12", "rouge")), power: true, m: ["V", "d11", "d10"] }],
  "boss-3-2-e": [{ parts: add(Qf("q", "a10", "a12", "njfet"), W("gs", "b10", "b11"), W("s", "c10", "T-:10"), L("l1", "T+:14", "b14", "rouge"), L("l2", "c14", "b12", "vert")), power: true, m: ["V", "d12", "d10"] }],
  "boss-3-3-e": [{ parts: add(Qf("q", "a10", "a12", "njfet"), W("g", "b11", "T-:11"), W("s", "b10", "T-:9")), power: true, m: ["A", "T+:13", "e12"] },
    { parts: (ps) => [...del("s")(ps), Rb("rs", "b10", "T-:9", 100000), W("d", "T+:13", "b12")], m: ["V", "d10", "T-:8"] }],
  "boss-3-4-e": [{ parts: add(Qf("p1", "a10", "a12", "pmos"), W("ps", "b10", "T+:10"), Qf("p2", "a14", "a16", "pmos"), W("pp", "b12", "b14"),
    Qf("n1", "a20", "a22", "nmos"), Qf("n2", "a25", "a27", "nmos"), W("o1", "b16", "b22"), W("o2", "c22", "b27"), W("s1", "b20", "T-:20"), W("s2", "b25", "T-:25"),
    W("a", "c11", "c21"), W("b", "c15", "c26"), W("ia", "d11", "T-:11"), W("ib", "d15", "T-:15")), power: true, m: ["V", "d16", "T-:17"] },
    { parts: (ps) => [...del("ia")(ps), W("ia", "d11", "T+:11")], m: ["V", "d16", "T-:17"] }],
  "boss-3-5-e": [{ parts: add(Qf("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), Rb("rg", "T+:9", "b11", 100000), Cb("cg", "c11", "T-:13", 10e-6), Rb("rd", "T+:15", "b15", 470), L("d", "c15", "b12", "rouge")), scope: ["d11", "T-:20"], power: true, run: 3 }],
  "boss-3-6-e": [{ parts: add(Qf("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), Rb("r1", "T+:9", "b11", 1000000), Rb("r2", "c11", "T-:13", 1000000), Rb("rd", "T+:15", "b15", 470), L("d", "c15", "b12", "rouge")), power: true, m: ["V", "d12", "d10"] }],
};


// ——— Niveau 3 · radio nomade (v4.47) ———
/** Courant d'un JFET autopolarisé (IDSS ≈ 4,95 mA, VP = −1,5 V), pour classer les candidats. */
const jfetId = (rs: number) => {
  let lo = 0, hi = 0.005;
  for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (0.00495 * (1 - (m * rs) / 1.5) ** 2 > m) lo = m; else hi = m; }
  return lo;
};
const SOL_3N: Record<string, (v: Variant, i: number) => P[]> = {
  "boss-3-a2-m": (v) => {
    const mk = (r1: number, r2: number): P[] => [...RAILS, Rp([2, 0], [2, 4], r1), Rp([2, 4], [2, 8], r2), wire([2, 4], [5, 4]),
      Q(6, 4, "njfet"), wire([6, 0], [6, 3]), Q(6, 6, "njfet"), wire([5, 6], [5, 7]), wire([5, 7], [6, 7]), wire([6, 7], [6, 8])];
    const F = Ez(100000, 1000000);
    return firstPass("boss-3-a2-m", v, ranked(pairs(F, F), ([a, b]) => Math.abs((v.volts * b) / (a + b) - v.p!.vg)).slice(0, 10).map(([a, b]) => mk(a, b)));
  },
  "boss-3-a4-m": (v) => {
    const mk = (rs: number, rd: number): P[] => [...RAILS, Rp([6, 0], [6, 3], rd), Q(6, 4, "njfet"), Rp([6, 5], [6, 8], rs), wire([5, 4], [4, 4]), Rp([4, 4], [4, 8], 1000000)];
    return firstPass("boss-3-a4-m", v, ranked(pairs(Ez(100, 4700), Ez(1000, 47000)), ([rs, rd]) => Math.abs(v.volts - jfetId(rs) * rd - v.p!.vd) + (rs < 470 ? 1 : 0)).slice(0, 40).map(([rs, rd]) => mk(rs, rd)));
  },
  "boss-3-a6-m": (v) => {
    const mk = (r1: number, r2: number): P[] => [...RAILS, { kind: "lampe", a: [6, 0], b: [6, 2] }, wire([6, 2], [6, 3]), Q(6, 4, "nmos"), wire([6, 5], [6, 8]),
      { kind: "inter", a: [2, 0], b: [2, 2], closed: false }, Rp([2, 2], [2, 4], r1), Rp([2, 4], [2, 8], r2), wire([2, 4], [5, 4])];
    const F = Ez(1000, 1000000);
    return firstPass("boss-3-a6-m", v, ranked(pairs(F, F).filter(([a, b]) => v.volts / (a + b) < 0.00018 && b >= 47000), ([a, b]) => Math.abs((v.volts * b) / (a + b) - 4.5)).slice(0, 10).map(([a, b]) => mk(a, b)));
  },
  "boss-3-a9-m": () => [...RAILS, Rp([2, 0], [2, 4], 100000), { kind: "inter", a: [2, 4], b: [2, 6], closed: false }, wire([2, 6], [2, 8]), wire([2, 4], [4, 4]),
    wire([4, 2], [4, 4]), wire([4, 4], [4, 5]), Q(5, 2, "pmos", 1), wire([5, 0], [5, 1]), Q(5, 5, "nmos"), wire([5, 6], [5, 8]), wire([5, 3], [5, 4]),
    wire([5, 3], [7, 3]), { kind: "moteur", a: [7, 3], b: [7, 5] }, wire([7, 5], [7, 8])],
};
const STEPS_3N: Record<string, Step[]> = {
  "boss-3-a2-e": [{ parts: add(Qf("j1", "a10", "a12", "njfet"), W("d1", "b12", "T+:13"), Rb("r1", "T+:9", "b11", 1000000), Rb("r2", "c11", "T-:13", 1000000),
    Qf("j2", "a20", "a22", "njfet"), W("x", "b10", "b22"), W("gs", "c20", "c21"), W("s2", "d20", "T-:20")), power: true, m: ["V", "d10", "d11"] }, { m: ["V", "e10", "T-:8"] }],
  "boss-3-a4-e": [{ parts: add(Qf("q", "a10", "a12", "njfet"), Rb("rg", "b11", "T-:11", 1000000), Rb("rs", "b10", "T-:9", 820), Rb("rd", "T+:13", "b12", 4700)), power: true, m: ["V", "d12", "T-:20"] }, { m: ["V", "d10", "d11"] }],
  "boss-3-a6-e": [{ parts: add(Qf("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), Rb("r1", "T+:9", "b11", 47000), Rb("r2", "c11", "T-:13", 47000), Rb("rd", "T+:15", "b15", 470), L("d", "c15", "b12", "rouge")), power: true, m: ["V", "d11", "d10"] }, { m: ["V", "d12", "d10"] }],
  "boss-3-a9-e": [{ parts: add(Qf("p", "a10", "a12", "pmos"), W("ps", "b10", "T+:10"), Qf("n", "a14", "a16", "nmos"), W("ns", "b14", "T-:14"), W("dd", "b12", "b16"), W("gg", "b11", "b15"),
    Rb("ru", "T+:9", "c11", 100000), L("d", "c16", "c18", "rouge"), Rb("rl", "b18", "T-:20", 470), W("g0", "d15", "T-:15")), power: true, m: ["V", "d12", "T-:20"] },
    { parts: del("g0"), m: ["V", "d12", "T-:20"] }],
};


// ——— Niveau 4 ———
/** AOP, sortie en (x, y) : entrée − en (x − 2, y − 1), + en (x − 2, y + 1) ; pos 1 les échange. */
const op = (x: number, y: number, pos: 0 | 1 = 0, single = false): P => ({ kind: "aop", a: [x, y], b: [x - 2, y], pos, ...(single ? { model: "lm358", single: true } : { model: "tl071", rails: [-12, 12] }) });
const gen = (id: string, v: Variant, a: Pt, b: Pt): P => ({ kind: "gbf", a, b, wave: preset(id, v) });
const GND: P[] = [wire([1, 8], [14, 8])];
const SOL_4: Record<string, (v: Variant, i: number) => P[]> = {
  "boss-4-1-m": (v) => {
    const mk = (ra: number, rb: number, rc: number): P[] => [...G, wire([0, 0], [1, 0]), wire([0, 8], [14, 8]),
      Rp([1, 0], [1, 2], ra), Rp([1, 2], [1, 4], rb), Rp([1, 4], [1, 6], rc), wire([1, 6], [1, 8]),
      gen("boss-4-1-m", v, [3, 4], [3, 8]), op(7, 2), op(7, 6),
      wire([1, 2], [2, 2]), wire([2, 2], [2, 1]), wire([2, 1], [5, 1]), wire([3, 4], [3, 3]), wire([3, 3], [5, 3]),
      wire([3, 4], [4, 4]), wire([4, 4], [4, 5]), wire([4, 5], [5, 5]), wire([1, 4], [2, 4]), wire([2, 4], [2, 7]), wire([2, 7], [5, 7]),
      { kind: "diode", a: [7, 2], b: [9, 2] }, { kind: "diode", a: [7, 6], b: [9, 6] }, wire([9, 2], [9, 6]), Rp([9, 6], [9, 8], 10000),
      wire([9, 2], [11, 2]), { kind: "oscillo", a: [11, 2], b: [11, 4], ch: 1 }, wire([11, 4], [11, 8])];
    const F = Ez(1000, 100000), { lo, hi } = v.p!;
    const cands = F.flatMap((a) => F.flatMap((b) => F.map((c) => [a, b, c] as [number, number, number])));
    return firstPass("boss-4-1-m", v, ranked(cands, ([a, b, c]) => { const S = a + b + c; return Math.abs((v.volts * (b + c)) / S - hi) + Math.abs((v.volts * c) / S - lo); }).slice(0, 10).map(([a, b, c]) => mk(a, b, c)));
  },
  "boss-4-2-m": (v) => {
    const mk = (ra: number, rb: number, rc: number): P[] => [...GND, gen("boss-4-2-m", v, [2, 4], [2, 6]), wire([2, 6], [2, 8]), wire([2, 4], [2, 3]), Rp([2, 3], [6, 3], 100000),
      op(8, 4), wire([6, 5], [6, 8]), wire([6, 3], [6, 2]), Rp([6, 2], [8, 2], ra), Rp([8, 2], [10, 2], rb), wire([10, 2], [10, 4]), wire([8, 4], [10, 4]),
      Rp([8, 2], [8, 0], rc), wire([8, 0], [13, 0]), wire([13, 0], [13, 8]), wire([10, 4], [11, 4]), { kind: "oscillo", a: [11, 4], b: [11, 6], ch: 1 }, wire([11, 6], [11, 8])];
    const F = Ez(1000, 100000);
    const cands = F.flatMap((a) => F.flatMap((b) => Ez(10, 100000).map((c) => [a, b, c] as [number, number, number])));
    return firstPass("boss-4-2-m", v, ranked(cands, ([a, b, c]) => (Math.abs((a + b + (a * b) / c) / 100000 / v.p!.gain - 1.02) > 0.03 ? 10 : 0) - c / 1e6).slice(0, 12).map(([a, b, c]) => mk(a, b, c)));
  },
  "boss-4-3-m": (v, i) => {
    const [rf, r1, r2] = [[10000, 4700, 33000], [22000, 4700, 68000], [10000, 10000, 15000]][i];
    return [...G, wire([0, 8], [14, 8]), gen("boss-4-3-m", v, [2, 4], [2, 6]), wire([2, 6], [2, 8]), wire([2, 4], [2, 3]), Rp([2, 3], [6, 3], r1),
      wire([0, 0], [3, 0]), Rp([3, 0], [6, 0], r2), wire([6, 0], [6, 3]), Rp([6, 1], [9, 1], rf), wire([9, 1], [9, 4]), op(8, 4), wire([6, 5], [6, 8]), wire([8, 4], [9, 4]),
      wire([9, 4], [10, 4]), { kind: "oscillo", a: [10, 4], b: [10, 6], ch: 1 }, wire([10, 6], [10, 8])];
  },
  "boss-4-4-m": (v, i) => {
    const rf = [82000, 180000, 56000][i];
    return [...GND, gen("boss-4-4-m", v, [2, 3], [2, 5]), wire([2, 5], [2, 8]), wire([2, 3], [6, 3]), op(8, 4, 1), Rp([6, 5], [6, 8], 10000), Rp([6, 5], [9, 5], rf),
      wire([8, 4], [9, 4]), wire([9, 4], [9, 5]), wire([9, 4], [10, 4]), { kind: "oscillo", a: [10, 4], b: [10, 6], ch: 1 }, wire([10, 6], [10, 8]),
      wire([10, 4], [12, 4]), { kind: "charge", a: [12, 4], b: [12, 6], ohms: v.load! }, wire([12, 6], [12, 8])];
  },
  "boss-4-5-m": (v) => [...GND, gen("boss-4-5-m", v, [2, 3], [2, 5]), wire([2, 5], [2, 8]), wire([2, 3], [6, 3]), op(8, 4, 1), { kind: "diode", a: [8, 4], b: [10, 4] },
    wire([10, 4], [13, 4]), { kind: "condensateur", a: [11, 4], b: [11, 6], farads: 1e-6 }, wire([11, 6], [11, 8]), Rp([12, 4], [12, 6], 100000), wire([12, 6], [12, 8]),
    { kind: "oscillo", a: [13, 4], b: [13, 6], ch: 1 }, wire([13, 6], [13, 8]), wire([6, 5], [6, 7]), wire([6, 7], [9, 7]), wire([9, 7], [9, 5]), wire([9, 5], [10, 5]), wire([10, 5], [10, 4])],
  "boss-4-6-m": (v) => [...RAILS, Rp([2, 0], [2, 4], 10000), Rp([2, 4], [2, 8], 10000), op(6, 4, 0, true), wire([2, 4], [3, 4]), wire([3, 4], [3, 5]), wire([3, 5], [4, 5]),
    wire([4, 3], [4, 2]), wire([4, 2], [6, 2]), wire([6, 2], [6, 4]), wire([6, 4], [8, 4]),
    ...(v.p!.side ? [{ kind: "charge", a: [8, 0], b: [8, 2], ohms: v.load! } as P, wire([8, 2], [8, 4])] : [{ kind: "charge", a: [8, 4], b: [8, 6], ohms: v.load! } as P, wire([8, 6], [8, 8])])],
  "boss-4-7-m": (v, i) => {
    const [a, b] = [[82000, 10000], [47000, 10000], [22000, 10000]][i];
    return [...RAILS, Rp([2, 0], [2, 4], 100000), Rp([2, 4], [2, 8], 100000), wire([2, 4], [3, 4]), gen("boss-4-7-m", v, [3, 2], [3, 4]),
      op(6, 5, 1), wire([3, 4], [4, 4]), Rp([4, 6], [4, 8], a), Rp([4, 6], [6, 6], b), wire([6, 6], [6, 5]),
      op(10, 3, 1), wire([3, 2], [8, 2]), Rp([8, 4], [8, 6], b), wire([8, 6], [6, 6]), Rp([8, 4], [10, 4], a), wire([10, 4], [10, 3]),
      wire([10, 3], [12, 3]), { kind: "oscillo", a: [12, 3], b: [12, 5], ch: 1 }, wire([12, 5], [12, 8])];
  },
  "boss-4-8-m": (v) => {
    const mk = (r: number, c2: number): P[] => [...GND, gen("boss-4-8-m", v, [2, 4], [2, 8]), wire([2, 4], [2, 5]), Rp([2, 5], [4, 5], r), Rp([4, 5], [6, 5], r), op(8, 4),
      { kind: "condensateur", a: [6, 5], b: [6, 7], farads: c2 }, wire([6, 7], [6, 8]), { kind: "condensateur", a: [4, 5], b: [4, 3], farads: +(2.2 * c2).toPrecision(2) },
      wire([4, 3], [4, 2]), wire([4, 2], [9, 2]), wire([9, 2], [9, 4]), wire([8, 4], [9, 4]), wire([6, 3], [8, 3]), wire([8, 3], [8, 4]),
      wire([9, 4], [10, 4]), { kind: "oscillo", a: [10, 4], b: [10, 6], ch: 1 }, wire([10, 6], [10, 8])];
    const f = v.p!.f;
    return firstPass("boss-4-8-m", v, ranked(pairs(Ez(1000, 100000), [1e-9, 1e-8, 1e-7]), ([r, c]) => Math.abs(1 / (2 * Math.PI * r * c * Math.sqrt(2.2)) / f - 1)).slice(0, 6).map(([r, c]) => mk(r, c)));
  },
  "boss-4-9-m": (v) => {
    const mk = (r: number, c: number): P[] => [...GND, gen("boss-4-9-m", v, [2, 2], [2, 6]), wire([2, 6], [2, 8]), wire([2, 2], [4, 2]), Rp([4, 2], [6, 2], 10000), wire([6, 2], [6, 3]),
      op(8, 4), wire([6, 2], [6, 1]), Rp([6, 1], [9, 1], 10000), wire([9, 1], [9, 4]), wire([8, 4], [9, 4]),
      wire([3, 2], [3, 5]), Rp([3, 5], [6, 5], r), { kind: "condensateur", a: [6, 5], b: [6, 7], farads: c }, wire([6, 7], [6, 8]),
      wire([9, 4], [10, 4]), { kind: "oscillo", a: [10, 4], b: [10, 6], ch: 1 }, wire([10, 6], [10, 8])];
    const f = v.p!.f;
    return firstPass("boss-4-9-m", v, ranked(pairs(Ez(1000, 100000), CAPS.filter((c) => c <= 1e-6)), ([r, c]) => Math.abs(1 / (2 * Math.PI * r * c) / f - 1)).slice(0, 6).map(([r, c]) => mk(r, c)));
  },
};
/** Le générateur triangle-carré (v4.50) : intégrateur en (6, 4), trigger non inverseur en (12, 4), retour du carré par le haut. */
const SOL_4S: Record<string, (v: Variant, i: number) => P[]> = {
  "boss-4-a9-m": (v) => {
    const mk = (r: number, c: number): P[] => [{ kind: "pile", a: [0, 2], b: [0, 6] }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8]), wire([0, 8], [14, 8]),
      op(6, 4), wire([4, 5], [4, 8]), wire([4, 3], [4, 1]), { kind: "condensateur", a: [4, 1], b: [7, 1], farads: c }, wire([7, 1], [7, 4]), wire([6, 4], [7, 4]),
      wire([7, 4], [8, 4]), wire([8, 4], [8, 3]), Rp([8, 3], [10, 3], 10000), op(12, 4, 1), wire([10, 5], [10, 8]),
      wire([12, 4], [13, 4]), wire([13, 4], [13, 2]), Rp([13, 2], [10, 2], 22000), wire([10, 2], [10, 3]),
      wire([13, 4], [14, 4]), wire([14, 4], [14, 0]), wire([14, 0], [2, 0]), wire([2, 0], [2, 3]), Rp([2, 3], [4, 3], r),
      wire([7, 4], [7, 6]), { kind: "oscillo", a: [7, 6], b: [7, 8], ch: 1 }];
    const f = v.p!.f;
    return firstPass("boss-4-a9-m", v, ranked(pairs(Ez(1000, 100000), CAPS.filter((c) => c <= 1e-6)), ([r, c]) => Math.abs(2.2 / (4 * r * c) / f - 1)).slice(0, 6).map(([r, c]) => mk(r, c)));
  },
};
const U = (id: string, col: number): Part => ({ id, kind: "opamp", a: `e${col}`, b: `f${col}`, op: "lm358" });
const PW = [W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13")];
const STEPS_4: Record<string, Step[]> = {
  "boss-4-1-e": [{ parts: add(U("u", 10), ...PW, Rb("l1", "T+:2", "a3", 10000), Rb("l2", "b3", "a5", 10000), Rb("l3", "b5", "T-:5", 10000), W("ra", "c5", "a11"), W("rb", "c3", "j12"),
    Rb("i1", "T+:16", "a16", 10000), Rb("i2", "b16", "T-:16", 10000), W("ia", "c16", "b12"), W("ib", "d16", "j13"), Rb("rl", "b10", "a8", 1000), L("d", "b8", "g11", "rouge")), power: true, m: ["V", "d5", "T-:20"] },
    { m: ["V", "d3", "T-:20"] }, { m: ["V", "e16", "T-:20"] }],
  "boss-4-2-e": [{ parts: add(U("u", 10), ...PW, Rb("r1", "T+:14", "a12", 33000), Rb("r2", "b12", "T-:15", 10000), Rb("rf", "a10", "a11", 10000), Rb("rg", "b11", "T-:8", 10000)), power: true, m: ["V", "c10", "T-:20"] },
    { parts: add(Rb("rl", "d10", "T-:7", 470)), m: ["V", "c10", "T-:20"] }],
  "boss-4-3-e": [{ parts: add(U("u", 10), ...PW, Rb("rs", "T+:14", "c11", 1e6), Rb("b1", "T+:15", "a12", 10000), Rb("b2", "b12", "T-:15", 10000), Rb("rf", "a10", "a11", 680000)), power: true, m: ["V", "c12", "T-:20"] },
    { m: ["V", "c10", "T-:20"] }],
  "boss-4-4-e": [{ parts: add(U("u", 10), ...PW, Rb("b1", "T+:14", "a12", 10000), Rb("b2", "b12", "T-:15", 10000), W("fb", "b10", "b11"), Rb("rl", "c10", "a7", 120), L("d", "b7", "T-:7", "rouge")), power: true, m: ["V", "d10", "T-:20"] }],
  "boss-4-5-e": [{ parts: add(U("u", 10), ...PW, Rb("r1", "T+:14", "a12", 10000), Rb("r2", "b12", "T-:15", 1000), Qf("q", "a20", "a22", "nmos"), W("g", "b10", "b21"), W("s", "b20", "b11"), Rb("rs", "c20", "T-:19", 82),
    L("l1", "T+:25", "b25", "rouge"), L("l2", "c25", "c22", "vert")), power: true, m: ["V", "d20", "T-:20"] }],
  "boss-4-6-e": [{ parts: add(U("u", 10), ...PW, Rb("b1", "T+:14", "a12", 10000), Rb("b2", "b12", "T-:15", 10000), Cb("cb", "c12", "T-:17", 10e-6), W("fb", "b10", "b11"), Rb("rl", "c10", "T+:8", 470)), power: true, m: ["V", "d10", "T-:20"] }],
  "boss-4-7-e": [{ parts: add(U("u", 10), ...PW, Rb("l1", "T+:2", "a3", 10000), Rb("l2", "b3", "a5", 10000), Rb("l3", "b5", "T-:5", 10000), W("ra", "c5", "a12"), W("fa", "b10", "b11"),
    W("ab", "c10", "j13"), Rb("rfb", "g11", "g12", 10000), Rb("rgb", "h12", "T-:14", 10000)), power: true, m: ["V", "d10", "T-:20"] }, { m: ["V", "i11", "T-:20"] }],
  "boss-4-8-e": [{ parts: add(U("u", 10), ...PW, Rb("r1", "h3", "a6", 1000), Cb("c1", "b6", "T-:7", 100e-9), Rb("r2", "c6", "a12", 10000), Cb("c2", "b12", "T-:14", 10e-9), W("fb", "b10", "b11")), scope: ["c10", "T-:20"], power: true, run: 0.12 }],
  "boss-4-a9-e": [{ parts: add(U("u", 10), ...PW, Rb("ra", "T+:14", "a12", 100000), Rb("rb", "b12", "T-:15", 100000), Rb("rc", "c12", "c10", 100000),
    Rb("rt", "d10", "a11", 100000), Cb("c", "b11", "T-:11", 10e-6), Rb("rv", "b10", "a24", 1000), L("lv", "b24", "T-:23", "vert"),
    Rb("rr", "T+:26", "a26", 1000), L("lr", "b26", "a28", "rouge"), W("or", "b28", "a10")), power: true, run: 8 }],
  "boss-4-9-e": [{ parts: add(U("u", 10), ...PW, Rb("b1", "T+:14", "a12", 10000), Rb("b2", "b12", "T-:15", 10000), W("fb", "b10", "b11"), Rb("ri", "c10", "a7", 100), Cb("cl", "b7", "T-:7", 10e-6), Cb("cd", "i10", "d13", 100e-9)), power: true, m: ["V", "c7", "T-:20"] }],
};

export const BOSS_SOL = { ...SOL_1, ...SOL_2, ...SOL_3, ...SOL_3N, ...SOL_4, ...SOL_4S };
export const BOSS_STEPS = { ...STEPS_1, ...STEPS_2, ...STEPS_3, ...STEPS_3N, ...STEPS_4 };
