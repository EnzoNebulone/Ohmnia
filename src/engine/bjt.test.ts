import { describe, expect, it } from "vitest";
import { solve, type Component } from "./circuit";

const src = (id: string, plus: string, minus: string, volts: number): Component => ({ kind: "source", id, plus, minus, volts, internalOhms: 0.01 });
const R = (id: string, a: string, b: string, ohms: number): Component => ({ kind: "resistor", id, a, b, ohms, maxWatts: 100 });

describe("transistor bipolaire (Ebers et Moll)", () => {
  it("suiveur d'émetteur : Vs ≈ Ve − 0,6 V", () => {
    const r = solve([src("vcc", "vcc", "0", 12), src("vin", "in", "0", 5), { kind: "bjt", id: "q", type: "npn", c: "vcc", b: "in", e: "out" }, R("re", "out", "0", 1000)], "0");
    expect(r.voltages.out).toBeGreaterThan(4.25);
    expect(r.voltages.out).toBeLessThan(4.45);
    expect(r.components.q.region).toBe("linéaire");
    expect(r.components.q.current / r.components.q.ib!).toBeCloseTo(150, -1);
  });
  it("interrupteur : saturé avec assez de courant de base", () => {
    const r = solve([src("vcc", "vcc", "0", 9), src("vin", "in", "0", 5), R("rb", "in", "b", 4700), { kind: "bjt", id: "q", type: "npn", c: "c", b: "b", e: "0" }, R("rc", "vcc", "c", 470)], "0");
    expect(r.components.q.region).toBe("saturé");
    expect(r.voltages.c).toBeLessThan(0.3);
  });
  it("émetteur commun : gain ≈ −Rc / Re", () => {
    const at = (vin: number) => solve([src("vcc", "vcc", "0", 15), src("vin", "in", "0", vin), { kind: "bjt", id: "q", type: "npn", c: "c", b: "in", e: "e" }, R("rc", "vcc", "c", 10000), R("re", "e", "0", 1000)], "0").voltages.c;
    const g = (at(1.7) - at(1.6)) / 0.1;
    expect(g).toBeLessThan(-8.5);
    expect(g).toBeGreaterThan(-10.2);
  });
  it("PNP en suiveur", () => {
    const r = solve([src("vee", "0", "vneg", 12), src("vin", "in", "0", -5), { kind: "bjt", id: "q", type: "pnp", c: "vneg", b: "in", e: "out" }, R("re", "out", "0", 1000)], "0");
    expect(r.voltages.out).toBeGreaterThan(-4.45);
    expect(r.voltages.out).toBeLessThan(-4.25);
  });
  it("miroir de courant : recopie du courant de référence", () => {
    const r = solve([src("vcc", "vcc", "0", 12), R("rref", "vcc", "x", 11300), { kind: "bjt", id: "q1", type: "npn", c: "x", b: "x", e: "0" }, { kind: "bjt", id: "q2", type: "npn", c: "o", b: "x", e: "0" }, R("rl", "vcc", "o", 2000)], "0");
    const iref = (12 - r.voltages.x) / 11300;
    expect(r.components.q2.current / iref).toBeGreaterThan(0.95);
    expect(r.components.q2.current / iref).toBeLessThan(1.01);
  });
  it("paire différentielle : le courant de queue se partage", () => {
    const pair = (dv: number) => solve([src("vcc", "vcc", "0", 12), src("vee", "0", "vee", 12), src("v1", "b1", "0", dv / 2), src("v2", "b2", "0", -dv / 2),
      { kind: "bjt", id: "q1", type: "npn", c: "c1", b: "b1", e: "t" }, { kind: "bjt", id: "q2", type: "npn", c: "c2", b: "b2", e: "t" },
      R("r1", "vcc", "c1", 10000), R("r2", "vcc", "c2", 10000), R("rt", "t", "vee", 11300)], "0");
    const z = pair(0);
    expect(z.components.q1.current).toBeCloseTo(z.components.q2.current, 6);
    const p = pair(0.2);
    expect(p.components.q1.current / p.components.q2.current).toBeGreaterThan(100);
  });
});
