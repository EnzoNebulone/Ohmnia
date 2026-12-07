import { describe, expect, it } from "vitest";
import { solve, transient, type Component } from "./circuit";

/** Alimentation symétrique ±12 V : + au nœud « vp », − au nœud « vn », masse « 0 ». */
const SUP: Component[] = [
  { kind: "source", id: "Bp", plus: "vp", minus: "0", volts: 12 },
  { kind: "source", id: "Bn", plus: "0", minus: "vn", volts: 12 },
];
const op = (o: Partial<Extract<Component, { kind: "opamp" }>> = {}): Component => ({ kind: "opamp", id: "U", inp: "p", inm: "m", out: "o", vp: "vp", vn: "vn", ...o });
const R = (id: string, a: string, b: string, ohms: number): Component => ({ kind: "resistor", id, a, b, ohms, maxWatts: Infinity });
const V = (id: string, plus: string, volts: number): Component => ({ kind: "source", id, plus, minus: "0", volts });

describe("amplificateur opérationnel", () => {
  it("suiveur : la sortie recopie l'entrée", () => {
    const r = solve([...SUP, V("in", "p", 3.3), op(), { kind: "wire", id: "w", a: "o", b: "m" }, R("L", "o", "0", 10000)], "0");
    expect(r.voltages.o).toBeCloseTo(3.3, 3);
  });
  it("inverseur de gain −10", () => {
    const r = solve([...SUP, V("in", "i", 0.5), R("R1", "i", "m", 1000), R("R2", "m", "o", 10000), op(), { kind: "wire", id: "w", a: "p", b: "0" }], "0");
    expect(r.voltages.o).toBeCloseTo(-5, 2);
    expect(Math.abs(r.voltages.m)).toBeLessThan(1e-3);
  });
  it("non inverseur de gain 11, puis saturation aux rails moins la marge", () => {
    const amp = (vin: number) => solve([...SUP, V("in", "p", vin), R("R1", "m", "0", 1000), R("R2", "m", "o", 10000), op()], "0").voltages.o;
    expect(amp(0.5)).toBeCloseTo(5.5, 2);
    // Saturé : 10,5 V internes, moins la chute dans la résistance de sortie (le réseau de 11 kΩ charge la sortie).
    expect(amp(2)).toBeGreaterThan(10);
    expect(amp(-2)).toBeLessThan(-10);
  });
  it("comparateur en boucle ouverte, et LM358 qui descend à 0 V en alimentation unique", () => {
    const cmp = (vin: number, model: "tl071" | "lm358") => solve([V("B", "vp", 12), V("in", "p", vin), V("ref", "m", 6), op({ vn: undefined, model }), R("L", "o", "0", 10000)], "0").voltages.o;
    expect(cmp(7, "tl071")).toBeGreaterThan(10);
    expect(cmp(5, "tl071")).toBeCloseTo(1.5, 1);
    expect(cmp(5, "lm358")).toBeLessThan(0.1);
  });
  it("courant de sortie limité par la résistance de sortie", () => {
    const r = solve([...SUP, V("in", "p", 5), op(), { kind: "wire", id: "w", a: "o", b: "m" }, R("L", "o", "0", 10)], "0");
    expect(r.components.U.overloaded).toBe(true);
    expect(Math.abs(r.components.U.current)).toBeLessThan(0.05);
  });
  it("rails fixes sans broches d'alimentation", () => {
    const r = solve([V("in", "p", 1), { kind: "opamp", id: "U", inp: "p", inm: "m", out: "o", rails: [-15, 15] }, R("R1", "m", "0", 1000), R("R2", "m", "o", 4700), R("L", "o", "0", 10000)], "0");
    expect(r.voltages.o).toBeCloseTo(5.7, 2);
  });
  it("intégrateur : rampe à vitesse V / RC", () => {
    const tr = transient([...SUP, V("in", "i", -1), R("R", "i", "m", 10000), { kind: "capacitor", id: "C", a: "o", b: "m", farads: 1e-6 }, op(), { kind: "wire", id: "w", a: "p", b: "0" }], { tEnd: 0.05, dt: 1e-4, ground: "0" });
    const k = tr.t.findIndex((t) => t >= 0.05 - 1e-9);
    expect(tr.v.o[k]).toBeCloseTo(5, 0);
  });
  it("vitesse de balayage : un créneau rapide devient une pente", () => {
    const tr = transient([...SUP, { kind: "source", id: "in", plus: "p", minus: "0", volts: 0, wave: { shape: "square", peak: 5, freq: 10000 } }, op({ model: "lm358" }), { kind: "wire", id: "w", a: "o", b: "m" }, R("L", "o", "0", 10000)], { tEnd: 1e-4, dt: 2e-7, ground: "0" });
    // 0,3 V/µs : passer de −5 à +5 V prend environ 33 µs.
    const at = (x: number) => tr.v.o[tr.t.findIndex((t) => t >= x)];
    expect(at(10e-6)).toBeCloseTo(3, 0);
    // Front descendant à 50 µs : 10 µs plus tard, la sortie est encore positive.
    expect(at(60e-6)).toBeGreaterThan(0);
  });
  it("produit gain × bande : gain de 100 à 100 kHz avec 1 MHz → bien moins que 100", () => {
    const run = (f: number) => {
      const tr = transient([...SUP, { kind: "source", id: "in", plus: "p", minus: "0", volts: 0, wave: { shape: "sine", peak: 0.01, freq: f } }, op({ model: "rrio" }), R("R1", "m", "0", 1000), R("R2", "m", "o", 99000)], { tEnd: 5 / f, dt: 1 / f / 200, ground: "0" });
      const tail = tr.v.o.slice(Math.floor(tr.v.o.length / 2));
      return (Math.max(...tail) - Math.min(...tail)) / 0.02;
    };
    expect(run(1000)).toBeGreaterThan(90);
    expect(run(100000)).toBeLessThan(20);
  });
  it("trigger de Schmitt : deux seuils, la sortie garde son état entre les deux", () => {
    // Inverseur à hystérésis : seuils ±(10,5 × 10k / 110k) ≈ ±0,95 V.
    const tr = transient([...SUP, { kind: "source", id: "in", plus: "m", minus: "0", volts: 0, wave: { shape: "triangle", peak: 3, freq: 100 } }, op(), R("R1", "p", "0", 10000), R("R2", "p", "o", 100000)], { tEnd: 0.02, dt: 2e-5, ground: "0" });
    const flips: number[] = [];
    let state = 1;
    tr.v.o.forEach((x, k) => {
      if (state > 0 && x < -5) { flips.push(tr.v.m[k]); state = -1; }
      else if (state < 0 && x > 5) { flips.push(tr.v.m[k]); state = 1; }
    });
    expect(flips.length).toBeGreaterThanOrEqual(3);
    for (const x of flips) expect(Math.abs(Math.abs(x) - 0.95)).toBeLessThan(0.3);
  });
});
