import { describe, expect, it } from "vitest";
import { CAPS, INDUCTANCES, WATTS, sheetOf, secondaryOf, type Pt, type SKind, type SPart } from "./schema";
import { ALL_CONCEPTIONS as CONCEPTIONS, gradeConception, type ConceptionMission, type Variant } from "./conceptions";
import { AVANCEES } from "./conceptions-avancees";
import { E12 } from "./e12";
import { LEDS } from "./leds";
import type { Wave } from "./circuit";

type P = Omit<SPart, "id">;
const wire = (a: Pt, b: Pt): P => ({ kind: "fil", a, b });
const pile = (a: Pt, b: Pt): P => ({ kind: "pile", a, b });
const G: P[] = [pile([0, 2], [0, 6]), wire([0, 0], [0, 2]), wire([0, 6], [0, 8])];
const GBF = (wave: Wave): P[] => [{ kind: "gbf", a: [0, 2], b: [0, 6], wave }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])];

/** Élément d'une chaîne ; `flip` le retourne (borne a en bas ou à droite). */
type El = Omit<P, "a" | "b"> & { flip?: boolean };
const place = (e: El, a: Pt, b: Pt): P => {
  const { flip, ...rest } = e;
  return flip ? { ...rest, a: b, b: a } : { ...rest, a, b };
};
function branches(src: P[], top: El[], cols: El[][]): P[] {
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
/** Une voie d'oscilloscope aux bornes de la colonne x (de y 0 à 2), posée en x + 1. */
const scopeOn = (x: number, ch: 1 | 2 = 1): P[] => [wire([x, 0], [x + 1, 0]), { kind: "oscillo", ch, a: [x + 1, 0], b: [x + 1, 2] }, wire([x + 1, 2], [x, 2])];

const R = (ohms: number, watts?: number): El => ({ kind: "resistance", ohms, ...(watts ? { watts } : {}) });
const C = (farads: number): El => ({ kind: "condensateur", farads });
const RL = (ohms: number): El => ({ kind: "charge", ohms });
const D: El = { kind: "diode" };
const S: El = { kind: "inter" };
const best = <T,>(xs: T[], score: (x: T) => number) => xs.reduce((a, b) => (score(b) < score(a) ? b : a));
const pairs = <A, B>(as: A[], bs: B[]) => as.flatMap((a) => bs.map((b) => [a, b] as [A, B]));
const m = (id: string) => CONCEPTIONS.find((x) => x.id === id)!;
const preset = (id: string, v: Variant) => m(id).palette.secteur!(v).wave;

/** Résistance E12 qui met la LED rouge au milieu de la plage demandée. */
const ledR = (v: Variant) => best(E12, (r) => Math.abs((v.volts - LEDS.rouge.forwardVolts) / r * 1000 - (v.min + v.max) / 2));

const SOL: Record<string, (v: Variant) => P[]> = {
  "voyant-reglable": (v) => {
    const r = best(E12, (x) => Math.abs((v.volts - LEDS.rouge.forwardVolts) / x * 1000 - (v.min + v.max) / 2));
    return [...G, wire([0, 0], [2, 0]), { kind: "resistance", ohms: r, a: [2, 0], b: [4, 0] }, wire([4, 0], [4, 4]), { kind: "pot", ohms: 10000, ratio: 0.5, a: [4, 6], b: [4, 4] },
      wire([4, 6], [4, 7]), wire([4, 7], [5, 7]), wire([5, 7], [5, 5]), wire([5, 5], [7, 5]), { kind: "led", color: "rouge", a: [7, 5], b: [7, 7] }, wire([7, 7], [7, 8]), wire([0, 8], [7, 8])];
  },
  "sonnette-club": (v) => branches(G, [S], [[R(ledR(v)), { kind: "led", color: "rouge" }], [{ kind: "buzzer" }]]),
  "prise-casque": (v) => {
    const r = best(E12, (x) => Math.abs((v.p!.vin * 32) / (32 + x) - (v.p!.lo + v.p!.hi) / 2));
    return [...GBF(preset("prise-casque", v)), wire([0, 0], [2, 0]), { kind: "resistance", ohms: r, a: [2, 0], b: [4, 0] }, { kind: "ecouteur", ohms: 32, a: [4, 0], b: [4, 2] }, wire([4, 2], [4, 8]), wire([0, 8], [4, 8]), ...scopeOn(4)];
  },
  "capteur-temperature": () => [...G, wire([0, 0], [4, 0]), { kind: "ctn", ohms: 10000, temp: 25, a: [4, 0], b: [4, 4] }, { kind: "resistance", ohms: 10000, a: [4, 4], b: [4, 8] }, wire([0, 8], [6, 8]), wire([4, 4], [6, 4]), { kind: "voltmetre", a: [6, 4], b: [6, 6] }, wire([6, 6], [6, 8])],
  "petit-signal": (v) => [...GBF(preset("petit-signal", v)), wire([0, 0], [2, 0]), { kind: "schottky", a: [2, 0], b: [4, 0] }, wire([4, 0], [6, 0]), { kind: "condensateur", farads: 1e-6, a: [4, 0], b: [4, 2] }, wire([4, 2], [4, 8]),
    { kind: "charge", ohms: v.load!, a: [6, 0], b: [6, 2] }, wire([6, 2], [6, 8]), wire([0, 8], [6, 8]), ...scopeOn(6)],
  "transfo-continu": (v) => {
    const sec = best([6, 9, 12, 18, 24], (x) => Math.abs(1.414 * x - 0.7 - (v.p!.lo + v.p!.hi) / 2));
    return [{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("transfo-continu", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8]), wire([0, 0], [2, 0]), { kind: "transfo", a: [2, 2], b: [2, 0], secondary: sec }, wire([2, 2], [2, 8]), wire([0, 8], [2, 8]),
      place(D, [4, 0], [6, 0]), wire([6, 0], [8, 0]), wire([4, 2], [8, 2]), { kind: "condensateur", farads: 4.7e-4, a: [6, 0], b: [6, 2] }, { kind: "charge", ohms: v.load!, a: [8, 0], b: [8, 2] }, ...scopeOn(8)];
  },
  "fusible-general": (v) => {
    const i = 5 / v.volts;
    const r = [0.25, 0.5, 1, 2, 5].find((x) => x >= 1.5 * i && x <= 3 * i)!;
    return branches(G, [{ kind: "fusible", rating: r }], [[{ kind: "lampe" }], [{ kind: "moteur" }]]);
  },
  "diviseur-charge": (v) => {
    const t = v.p!.target, L = v.load!;
    const [r1, r2] = best(pairs(E12, E12).filter(([a, b]) => v.volts / (a + (b * L) / (b + L)) * 1000 <= v.total! * 0.9), ([a, b]) => {
      const p = (b * L) / (b + L);
      return Math.abs((v.volts * p) / (a + p) - t);
    });
    return [...branches(G, [], [[R(r1), R(r2)]]), wire([2, 2], [4, 2]), place(RL(L), [4, 2], [4, 4]), wire([4, 4], [4, 8]), wire([2, 8], [4, 8])];
  },
  "piles-serie": () => [pile([2, 0], [0, 0]), pile([4, 0], [2, 0]), pile([6, 0], [4, 0]), place(S, [6, 0], [8, 0]), { kind: "lampe", a: [8, 0], b: [8, 2] }, wire([8, 2], [8, 8]), wire([0, 8], [8, 8]), wire([0, 0], [0, 8])],
  "piles-parallele": () => [pile([0, 2], [0, 6]), pile([2, 2], [2, 6]), wire([0, 2], [0, 0]), wire([0, 0], [4, 0]), wire([2, 0], [2, 2]), wire([0, 6], [0, 8]), wire([2, 6], [2, 8]), wire([0, 8], [4, 8]), { kind: "lampe", a: [4, 0], b: [4, 2] }, wire([4, 2], [4, 8])],
  "resistance-puissance": (v) => {
    const pm = (v.p!.min + v.p!.max) / 2;
    const r = best(E12, (x) => Math.abs(v.volts ** 2 / x - pm));
    const w = WATTS.find((x) => x >= (v.volts ** 2 / r) * 1.1)!;
    return branches(G, [], [[R(r, w)]]);
  },
  "gbf-efficace": (v) => [...branches(GBF({ shape: "sine", peak: v.p!.rms * Math.SQRT2 * 1.005, freq: v.p!.f }), [], [[RL(v.load!)]]), ...scopeOn(2)],
  "horloge-carre": (v) => [...branches(GBF({ shape: "square", peak: v.p!.high / 2, offset: v.p!.high / 2, freq: v.p!.f }), [], [[RL(v.load!)]]), ...scopeOn(2)],
  "oscillo-deux-voies": (v) => {
    const [r1, r2] = best(pairs(E12, E12).filter(([a, b]) => a + b >= 1000), ([a, b]) => Math.abs((a + b) / b - v.p!.k));
    return [{ kind: "gbf", a: [0, 2], b: [0, 6], wave: { shape: "sine", peak: 1, freq: 1000 } }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8]), wire([0, 0], [4, 0]), wire([0, 8], [4, 8]),
      place(R(r1), [2, 0], [2, 2]), place(R(r2), [2, 2], [2, 4]), wire([2, 4], [2, 8]),
      { kind: "oscillo", ch: 1, a: [4, 0], b: [4, 2] }, wire([4, 2], [4, 8]),
      wire([2, 2], [1, 2]), { kind: "oscillo", ch: 2, a: [1, 2], b: [1, 4] }, wire([1, 4], [1, 8])];
  },
  "rc-tau": (v) => {
    const [r, c] = best(pairs(E12.filter((x) => x >= 1000), CAPS), ([a, b]) => Math.abs(a * b - v.p!.tau));
    return [...branches(G, [R(r)], [[C(c)]]), ...scopeOn(4)];
  },
  minuterie: (v) => {
    const mid = (v.p!.min + v.p!.max) / 2;
    const [r, c] = best(pairs(E12.filter((x) => (v.volts - 2) / x <= 0.018), CAPS), ([a, b]) => Math.abs(a * b * Math.log((v.volts - 2) / (a * 0.001)) - mid));
    return branches(G, [S], [[C(c)], [R(r), { kind: "led", color: "rouge" }]]);
  },
  "voyant-radio": (v) => branches(G, [S], [[R(ledR(v)), { kind: "led", color: "rouge" }]]),
  "alarme-portiere": (v) => [...branches(G, [S, S], [[R(ledR(v)), { kind: "led", color: "rouge" }]]), wire([0, 0], [0, -2]), place(S, [0, -2], [4, -2]), wire([4, -2], [4, 0])],
  "roue-libre": () => branches(G, [S], [[{ kind: "bobine", henries: 0.1, ohms: 50 }], [{ ...D, flip: true }]]),
  "transfo-lampe": (v) => {
    const t: P = { kind: "transfo", a: [2, 2], b: [2, 0], secondary: v.nominal };
    expect(secondaryOf(t)).toEqual([[4, 2], [4, 0]]);
    return [{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("transfo-lampe", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8]), wire([0, 0], [2, 0]), t, wire([2, 2], [2, 8]), wire([0, 8], [2, 8]),
      { kind: "lampe", a: [4, 0], b: [6, 0] }, wire([6, 0], [6, 2]), wire([6, 2], [4, 2])];
  },
  "anti-inversion": (v) => branches(G, [D], [[RL(v.load!)]]),
  "zener-5v": (v) => {
    const r = best(E12, (x) => Math.abs((v.volts - v.p!.vz) / x * 1000 - v.p!.vz / v.load! * 1000 - 10));
    const w = WATTS.find((x) => x >= ((v.volts - v.p!.vz) ** 2 / r) * 1.2)!;
    return branches(G, [R(r, w)], [[{ kind: "zener", vz: v.p!.vz, flip: true }], [RL(v.load!)]]);
  },
  redresseur: (v) => {
    const c = CAPS.find((x) => 16.3 / (50 * v.load! * x) <= v.p!.ripple * 0.5)!;
    return [...branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("redresseur", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [D], [[C(c)], [RL(v.load!)]])];
  },
  "pont-graetz": (v) => {
    const c = CAPS.find((x) => 15.6 / (100 * v.load! * x) <= v.p!.ripple * 0.6)!;
    return [{ kind: "gbf", a: [2, 4], b: [4, 4], wave: preset("pont-graetz", v) },
      place(D, [2, 4], [2, 2]), wire([2, 2], [2, 0]), place(D, [2, 6], [2, 4]), wire([2, 8], [2, 6]),
      place(D, [4, 4], [4, 2]), wire([4, 2], [4, 0]), place(D, [4, 6], [4, 4]), wire([4, 8], [4, 6]),
      wire([2, 0], [10, 0]), wire([2, 8], [10, 8]), place(C(c), [8, 0], [8, 2]), wire([8, 2], [8, 8]), place(RL(v.load!), [10, 0], [10, 2]), wire([10, 2], [10, 8])];
  },
  "passe-bas": (v) => {
    const fc = Math.sqrt(v.p!.f1 * 1.6 * (v.p!.f2 / 4.2));
    const [r, c] = best(pairs(E12.filter((x) => x >= 1000), CAPS), ([a, b]) => Math.abs(Math.log(1 / (2 * Math.PI * a * b) / fc)));
    return [...branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("passe-bas", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [R(r)], [[C(c)]]), ...scopeOn(4)];
  },
  "passe-haut": (v) => {
    const T = 40 / v.p!.f;
    const tau = Math.sqrt((T / 4) * (2 / (2 * Math.PI * v.p!.f)));
    const [r, c] = best(pairs(E12.filter((x) => x >= 1000), CAPS), ([a, b]) => Math.abs(Math.log((a * b) / tau)));
    return [...branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("passe-haut", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [C(c)], [[R(r)]]), ...scopeOn(4)];
  },
  "cable-accord": (v) => {
    const cable = v.p!.m * 1e-10;
    const [c] = best(CAPS.map((x) => [x]), ([x]) => Math.abs(1 / (2 * Math.PI * Math.sqrt(0.01 * (x + cable))) - v.p!.f0));
    return [{ kind: "bobine", henries: 0.01, a: [4, 0], b: [4, 8] }, wire([4, 0], [6, 0]), { kind: "condensateur", farads: cable, a: [6, 0], b: [6, 8] }, wire([4, 8], [6, 8]), wire([6, 0], [8, 0]), { kind: "condensateur", farads: c, a: [8, 0], b: [8, 8] }, wire([6, 8], [8, 8])];
  },
  "reglage-volume": (v) => {
    const r = best(E12.filter((x) => x >= 1000), (x) => Math.abs((v.volts * 10000) / (x + 10000) - v.target!));
    return [...G, wire([0, 0], [4, 0]), { kind: "resistance", ohms: r, a: [4, 0], b: [4, 2] }, wire([4, 2], [4, 4]), { kind: "pot", ohms: 10000, ratio: 0.5, a: [4, 6], b: [4, 4] }, wire([4, 6], [4, 8]), wire([0, 8], [6, 8]), wire([5, 5], [6, 5]), { kind: "voltmetre", a: [6, 5], b: [6, 7] }, wire([6, 7], [6, 8])];
  },
  "capteur-lumiere": () => [...G, wire([0, 0], [4, 0]), { kind: "resistance", ohms: 33000, a: [4, 0], b: [4, 4] }, { kind: "ldr", lux: 100, a: [4, 4], b: [4, 8] }, wire([0, 8], [6, 8]), wire([4, 4], [6, 4]), { kind: "voltmetre", a: [6, 4], b: [6, 6] }, wire([6, 6], [6, 8])],
  "sch-relais-lampe": (v) => [...G, wire([0, 0], [2, 0]), { kind: "inter", closed: false, a: [2, 0], b: [4, 0] }, wire([4, 0], [4, 2]), { kind: "relais", rating: v.volts, a: [4, 2], b: [4, 4] }, wire([4, 4], [4, 8]), wire([2, 0], [2, 2]), { kind: "lampe", a: [2, 4], b: [2, 6] }, wire([2, 6], [2, 8]), wire([0, 8], [4, 8])],
  "relais-moteur": (v) => [...G, wire([0, 0], [2, 0]), { kind: "inter", closed: false, a: [2, 0], b: [4, 0] }, wire([4, 0], [4, 2]), { kind: "relais", rating: v.volts, a: [4, 2], b: [4, 4] }, wire([4, 4], [4, 8]), wire([2, 0], [2, 2]), { kind: "moteur", a: [2, 4], b: [2, 6] }, wire([2, 6], [2, 8]), wire([0, 8], [4, 8]), wire([4, 2], [6, 2]), wire([4, 4], [6, 4]), { kind: "diode", a: [6, 4], b: [6, 2] }],
  "secours-schottky": (v) => [...G, wire([0, 0], [2, 0]), { kind: "schottky", a: [2, 0], b: [4, 0] }, wire([4, 0], [6, 0]), { kind: "charge", ohms: v.load!, a: [6, 0], b: [6, 2] }, wire([6, 2], [6, 8]), wire([0, 8], [6, 8])],
  "ecoute-casque": (v) => [...GBF(preset("ecoute-casque", v)), wire([0, 0], [2, 0]), place(D, [2, 0], [4, 0]), wire([4, 0], [8, 0]), { kind: "condensateur", farads: 100e-9, a: [6, 0], b: [6, 2] }, wire([6, 2], [6, 8]), { kind: "ecouteur", ohms: 2000, a: [8, 0], b: [8, 2] }, wire([8, 2], [8, 8]), wire([0, 8], [8, 8])],
  "alarme-chaud": (v) => [...G, wire([0, 0], [2, 0]), { kind: "ctn", ohms: v.p!.ctn, temp: 25, a: [2, 0], b: [4, 0] }, wire([4, 0], [4, 2]), { kind: "relais", rating: v.volts, a: [4, 2], b: [4, 4] }, wire([4, 4], [4, 8]), wire([2, 0], [2, 2]), { kind: "buzzer", a: [2, 4], b: [2, 6] }, wire([2, 6], [2, 8]), wire([0, 8], [4, 8])],
  "fusible-protection": (v) => {
    const i = v.volts / v.load!;
    const r = [0.05, 0.1, 0.25, 0.5, 1, 2].find((x) => x >= 1.5 * i && x <= 3 * i)!;
    return [...G, wire([0, 0], [2, 0]), { kind: "fusible", rating: r, a: [2, 0], b: [4, 0] }, wire([4, 0], [6, 0]), { kind: "charge", ohms: v.load!, a: [6, 0], b: [6, 2] }, wire([6, 2], [6, 8]), wire([0, 8], [6, 8])];
  },
  "circuit-accorde": (v) => {
    const [l, c] = best(pairs(INDUCTANCES, CAPS), ([a, b]) => Math.abs(1 / (2 * Math.PI * Math.sqrt(a * b)) - v.p!.f0));
    return [{ kind: "bobine", henries: l, a: [2, 2], b: [2, 4] }, { kind: "condensateur", farads: c, a: [4, 2], b: [4, 4] }, wire([2, 2], [4, 2]), wire([2, 4], [4, 4])];
  },
  "radio-complete": (v) => {
    const ant: P[] = [{ kind: "gbf", a: [0, 2], b: [0, 6], wave: m("radio-complete").palette.secteur!(v).wave }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])];
    const L: El = { kind: "bobine", henries: 0.01, ohms: 50 };
    return [
      ...branches(ant, [R(10000)], [[L], [C(v.p!.cible === 1 ? 2.2e-8 : 6.8e-9)]]),
      place(D, [6, 0], [8, 0]), place(R(100000), [8, 0], [8, 2]), wire([8, 2], [8, 8]), wire([8, 0], [10, 0]),
      place(C(4.7e-9), [10, 0], [10, 2]), wire([10, 2], [10, 8]), wire([6, 8], [10, 8]), ...scopeOn(10),
      pile([20, 2], [20, 6]), wire([20, 0], [20, 2]), wire([20, 6], [20, 8]), wire([10, 8], [20, 8]),
      place(S, [20, 0], [22, 0]), place(R(ledR(v)), [22, 0], [24, 0]), place({ kind: "led", color: "rouge" }, [24, 0], [24, 2]), wire([24, 2], [24, 8]), wire([20, 8], [24, 8]),
    ];
  },
  "sch-plan-club": () => [...G, place(S, [0, 0], [2, 0]), { kind: "amperemetre", a: [2, 0], b: [4, 0] }, { kind: "lampe", a: [4, 0], b: [6, 0] }, wire([6, 0], [6, 8]), wire([0, 8], [6, 8]),
    wire([4, 0], [4, 2]), { kind: "voltmetre", a: [4, 2], b: [6, 2] }, wire([6, 2], [6, 0])],
  "niveau-ligne": (v) => {
    const g = 10 ** (v.p!.db / 20);
    const [r1, r2] = best(pairs(E12, E12).filter(([a, b]) => (v.p!.vin / (a + b)) * 1000 <= v.p!.imax * 0.9), ([a, b]) => Math.abs(Math.log10(b / (a + b) / g)));
    return [...branches(GBF(preset("niveau-ligne", v)), [R(r1)], [[R(r2)]]), ...scopeOn(4)];
  },
  "rl-tau": (v) => {
    const t = (v.p!.lo + v.p!.hi) / 2;
    const r = best(E12, (x) => Math.abs(0.1 / (x + 100) - t));
    return [...branches(GBF(preset("rl-tau", v)), [{ kind: "bobine", henries: 0.1, ohms: 50 }], [[R(r)]]), ...scopeOn(4)];
  },
  "passe-bande": (v) => {
    const [l, c] = best(pairs(INDUCTANCES, CAPS).filter(([a, b]) => Math.sqrt(a / b) >= 500), ([a, b]) => Math.abs(Math.log(1 / (2 * Math.PI * Math.sqrt(a * b)) / v.p!.f0)));
    const r = best(E12, (x) => Math.abs(x - Math.sqrt(l / c) / 1.2));
    return [...branches(GBF(preset("passe-bande", v)), [{ kind: "bobine", henries: l, ohms: 50 }, C(c)], [[R(r)]]), ...scopeOn(6)];
  },
  rejecteur: (v) => {
    const [l, c] = best(pairs(INDUCTANCES, CAPS).filter(([a, b]) => Math.sqrt(a / b) >= 500), ([a, b]) => Math.abs(Math.log(1 / (2 * Math.PI * Math.sqrt(a * b)) / v.p!.f)));
    const r = best(E12, (x) => Math.abs(x - 2 * Math.sqrt(l / c)));
    return [...branches(GBF(preset("rejecteur", v)), [R(r)], [[{ kind: "bobine", henries: l, ohms: 50 }, C(c)]]), wire([4, 0], [5, 0]), { kind: "oscillo", ch: 1, a: [5, 0], b: [5, 8] }, wire([5, 8], [4, 8])];
  },
  selectivite: (v) => [...branches(GBF(preset("selectivite", v)), [R(v.p!.cible === 1 ? 10000 : 47000)], [[{ kind: "bobine", henries: 0.01, ohms: 50 }], [C(v.p!.cible === 1 ? 2.2e-8 : 6.8e-9)]]), ...scopeOn(6)],
  "seuil-logique": (v) => {
    const [r1, r2] = best(pairs(E12, E12).filter(([a, b]) => v.volts / (a + b) * 1000 <= v.total! * 0.9), ([a, b]) => Math.abs(v.volts * b / (a + b) - v.target!));
    return [...branches(G, [R(r1)], [[R(r2)]]), wire([4, 0], [5, 0]), { kind: "voltmetre", a: [5, 0], b: [5, 2] }, wire([5, 2], [4, 2])];
  },
  derivateur: (v) => [...branches(GBF(preset("derivateur", v)), [C(1e-8)], [[R(v.p!.f === 1000 ? 4700 : 10000)]]), ...scopeOn(4)],
  integrateur: (v) => [...branches(GBF(preset("integrateur", v)), [R(4700)], [[C(v.p!.f === 1000 ? 1e-6 : 2.2e-6)]]), ...scopeOn(4)],
  "retard-logique": (v) => {
    const r = best(E12, (x) => Math.abs(0.693 * x * 1e-7 - v.p!.d));
    return [...branches(GBF(preset("retard-logique", v)), [R(r)], [[C(1e-7)]]), ...scopeOn(4)];
  },
  "rl-passe-bas": (v) => {
    const fc = Math.sqrt(v.p!.f1 * v.p!.f2);
    const r = best(E12, (x) => Math.abs((x + 100) / (2 * Math.PI * 0.1) - fc));
    return [...branches(GBF(preset("rl-passe-bas", v)), [{ kind: "bobine", henries: 0.1, ohms: 50 }], [[R(r)]]), ...scopeOn(4)];
  },
  "restauration-continu": (v) => [...branches(GBF(preset("restauration-continu", v)), [C(4.7e-7)], [[{ kind: "diode", flip: true }], [R(100000)]]), ...scopeOn(4)],
  doubleur: (v) => [
    ...GBF(preset("doubleur", v)), { kind: "condensateur", farads: 6.8e-7, a: [0, 0], b: [2, 0] },
    { kind: "diode", a: [2, 8], b: [2, 0] }, { kind: "diode", a: [2, 0], b: [4, 0] },
    { kind: "condensateur", farads: 6.8e-7, a: [4, 0], b: [4, 8] }, wire([0, 8], [2, 8]), wire([2, 8], [4, 8]),
    wire([4, 0], [5, 0]), { kind: "oscillo", ch: 1, a: [5, 0], b: [5, 8] }, wire([5, 8], [4, 8]),
  ],
  "anti-ronflement": () => [...branches(GBF(preset("anti-ronflement", m("anti-ronflement").variants[0])), [C(1.5e-7)], [[R(4700)]]), ...scopeOn(4)],
  "passe-bande-rc": () => [
    ...GBF(preset("passe-bande-rc", m("passe-bande-rc").variants[0])), { kind: "condensateur", farads: 1e-7, a: [0, 0], b: [2, 0] }, { kind: "resistance", ohms: 4700, a: [2, 0], b: [2, 8] },
    { kind: "resistance", ohms: 47000, a: [2, 0], b: [4, 0] }, { kind: "condensateur", farads: 1e-9, a: [4, 0], b: [4, 8] }, wire([0, 8], [2, 8]), wire([2, 8], [4, 8]),
    wire([4, 0], [5, 0]), { kind: "oscillo", ch: 1, a: [5, 0], b: [5, 8] }, wire([5, 8], [4, 8]),
  ],
  "marquages-filtre": (v) => [...branches(GBF(preset("marquages-filtre", v)), [R(v.p!.rc === 1 ? 4700 : v.p!.rc === 2 ? 1000 : 2200)], [[C(v.p!.cc === 1 ? 1e-8 : v.p!.cc === 2 ? 4.7e-8 : 2.2e-8)]]), ...scopeOn(4)],
  "detecteur-am": (v) => [...branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("detecteur-am", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [D], [[C(47e-9)], [R(10000)]]), ...scopeOn(4)],
};

const fails = (mi: ConceptionMission, parts: P[], v: Variant) => gradeConception(mi, sheetOf(parts), v, 1).checks.filter((c) => !c.ok).map((c) => c.text);

describe("missions des chapitres 5 à 14", () => {
  it("chaque nouvelle mission a un chapitre et une solution", () => {
    for (const mi of AVANCEES) {
      expect(mi.chapitre, mi.id).toBeGreaterThanOrEqual(1);
      expect(SOL[mi.id], mi.id).toBeDefined();
    }
  });
  it.each(AVANCEES.map((x) => [x.id, x] as const))("%s : la solution de référence passe pour chaque variante", (id, mi) => {
    for (const v of mi.variants) expect(fails(mi, SOL[id](v), v), `${id} ${JSON.stringify(v.p ?? v.nominal ?? v.load)}`).toEqual([]);
  });
});

describe("les erreurs typiques échouent", () => {
  const v0 = (id: string) => m(id).variants[0];
  it("composants passifs : les pièges font échouer", () => {
    const g = (id: string, parts: P[], v = m(id).variants[0]) => gradeConception(m(id), sheetOf(parts), v, 1).stars;
    const sw = (id: string, f: (p: P) => P, v = m(id).variants[0]) => g(id, SOL[id](v).map(f), v);
    expect(sw("secours-schottky", (p) => (p.kind === "schottky" ? { ...p, kind: "diode" } : p))).toBe(0);
    expect(sw("capteur-lumiere", (p) => (p.kind === "resistance" ? { ...p, ohms: 4700 } : p))).toBe(0);
    expect(sw("ecoute-casque", (p) => (p.kind === "ecouteur" ? { ...p, ohms: 32 } : p))).toBe(0);
    expect(sw("fusible-protection", (p) => (p.kind === "fusible" ? { ...p, rating: 2 } : p))).toBeLessThan(2);
    expect(sw("relais-moteur", (p) => (p.kind === "diode" ? { ...p, a: p.b, b: p.a } : p))).toBe(0);
    expect(sw("alarme-chaud", (p) => (p.kind === "ctn" ? { ...p, ohms: 10000 } : p))).toBe(0);
    expect(sw("reglage-volume", (p) => (p.kind === "resistance" ? { ...p, ohms: 1000 } : p))).toBe(0);
    expect(sw("petit-signal", (p) => (p.kind === "schottky" ? { ...p, kind: "diode" } : p))).toBe(0);
    expect(sw("voyant-reglable", (p) => (p.kind === "pot" ? { ...p, ohms: 1000 } : p))).toBe(0);
    expect(sw("capteur-temperature", (p) => (p.kind === "resistance" ? { ...p, ohms: 1000 } : p))).toBe(0);
    expect(sw("fusible-general", (p) => (p.kind === "fusible" ? { ...p, rating: 5 } : p))).toBeLessThan(2);
    expect(sw("transfo-continu", (p) => (p.kind === "condensateur" ? { ...p, farads: 1e-5 } : p))).toBe(0);
    expect(sw("prise-casque", (p) => (p.kind === "resistance" ? { ...p, ohms: 10 } : p))).toBe(0);
  });
  it("radio : accordée sur la mauvaise station, l'autre passe", () => {
    const mi = m("radio-complete"), v = mi.variants[0];
    const bad = SOL["radio-complete"]({ ...v, p: { cible: 2 } });
    expect(fails(mi, bad, v).some((t) => t.includes("autre station passe"))).toBe(true);
  });
  it("voyant PRÊT : trois contacts en série, le bouton test seul ne suffirait plus", () => {
    const v = v0("alarme-portiere");
    expect(fails(m("alarme-portiere"), branches(G, [S, S, S], [[R(ledR(v)), { kind: "led", color: "rouge" }]]), v).length).toBeGreaterThan(0);
  });
  it("piles en série, une à l'envers : la lampe éclaire mal", () => {
    const parts = SOL["piles-serie"](v0("piles-serie")).map((p, i) => (i === 1 ? { ...p, a: p.b, b: p.a } : p));
    expect(gradeConception(m("piles-serie"), sheetOf(parts), v0("piles-serie"), 1).stars).toBe(0);
  });
  it("roue libre : sans diode, ou diode dans le mauvais sens", () => {
    const v = v0("roue-libre");
    const sans = branches(G, [S], [[{ kind: "bobine", henries: 0.1, ohms: 50 }], [R(1e6)]]);
    expect(fails(m("roue-libre"), sans, v).join(" ")).toMatch(/Il faut 1 diode/);
    const mauvais = branches(G, [S], [[{ kind: "bobine", henries: 0.1, ohms: 50 }], [D]]);
    expect(gradeConception(m("roue-libre"), sheetOf(mauvais), v, 1).stars).toBe(0);
  });
  it("redresseur sans condensateur assez gros : trop d'ondulation", () => {
    const v = v0("redresseur");
    const parts = branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("redresseur", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [D], [[C(1e-5)], [RL(v.load!)]]);
    expect(fails(m("redresseur"), parts, v).join(" ")).toMatch(/Ondulation/);
  });
  it("condensateur électrolytique à l'envers : il éclate", () => {
    const v = v0("rc-tau");
    const parts = [...branches(G, [R(10000)], [[{ ...C(1e-5), flip: true }]]), ...scopeOn(4)];
    expect(fails(m("rc-tau"), parts, v).join(" ")).toMatch(/éclaté/);
  });
  it("passe-bas avec fc trop haute : le sifflement passe", () => {
    const v = v0("passe-bas");
    const parts = [...branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("passe-bas", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [R(100)], [[C(1e-9)]]), ...scopeOn(4)];
    expect(fails(m("passe-bas"), parts, v).join(" ")).toMatch(/au plus/);
  });
  it("résistance de chauffage sous-dimensionnée", () => {
    const v = v0("resistance-puissance");
    expect(fails(m("resistance-puissance"), branches(G, [], [[R(150)]]), v).join(" ")).toMatch(/brûler/);
  });
  it("oscilloscope : une pince de masse ailleurs qu'à la masse", () => {
    const v = v0("oscillo-deux-voies");
    const parts = SOL["oscillo-deux-voies"](v).map((p) => (p.kind === "oscillo" && p.ch === 2 ? { ...p, a: p.b, b: p.a } : p));
    expect(fails(m("oscillo-deux-voies"), parts, v).join(" ")).toMatch(/pince de masse/);
  });
});

describe("épreuves de module", () => {
  it("sélectivité : une résistance d'antenne trop faible laisse passer l'autre station", () => {
    const mi = m("selectivite"), v = mi.variants[0];
    const bad = SOL.selectivite(v).map((p) => (p.kind === "resistance" ? { ...p, ohms: 1000 } : p));
    expect(fails(mi, bad, v).some((t) => t.includes("autre station passe"))).toBe(true);
  });
  it("réjecteur désaccordé : le sifflement passe", () => {
    const mi = m("rejecteur"), v = mi.variants[0];
    const bad = SOL.rejecteur(v).map((p) => (p.kind === "condensateur" ? { ...p, farads: (p.farads ?? 0) * 2.2 } : p));
    expect(fails(mi, bad, v).length).toBeGreaterThan(0);
  });
  it("bobine : trop peu de résistance, τ trop longue", () => {
    const mi = m("rl-tau"), v = mi.variants[0];
    const bad = SOL["rl-tau"](v).map((p) => (p.kind === "resistance" ? { ...p, ohms: 100 } : p));
    expect(fails(mi, bad, v).some((t) => t.includes("τ mesurée"))).toBe(true);
  });
  it("le schéma faux du club échoue tel quel", () => {
    const mi = m("sch-plan-club"), v = mi.variants[0];
    expect(fails(mi, mi.start!(v), v).length).toBeGreaterThan(0);
  });
  it("le voyant de veille fautif échoue tel quel", () => {
    const mi = m("veilleuse"), v = mi.variants[0];
    expect(fails(mi, mi.start!(v), v).length).toBeGreaterThan(0);
  });
});
