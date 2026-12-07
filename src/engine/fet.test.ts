import { describe, expect, it } from "vitest";
import { solve, transient, type Component } from "./circuit";

const src = (id: string, plus: string, minus: string, volts: number): Component => ({ kind: "source", id, plus, minus, volts, internalOhms: 0.01 });
const R = (id: string, a: string, b: string, ohms: number): Component => ({ kind: "resistor", id, a, b, ohms, maxWatts: 100 });

describe("transistors à effet de champ", () => {
  it("MOSFET N en interrupteur : bloqué sous le seuil, passant franchement au-dessus", () => {
    const at = (vg: number) => solve([src("vdd", "vdd", "0", 12), src("vg", "g", "0", vg), R("rl", "vdd", "d", 100), { kind: "fet", id: "m", type: "nmos", d: "d", g: "g", s: "0" }], "0");
    const off = at(1), on = at(10);
    expect(off.components.m.fetRegion).toBe("bloqué");
    expect(off.voltages.d).toBeGreaterThan(11.9);
    expect(on.components.m.fetRegion).toBe("ohmique");
    expect(on.voltages.d).toBeLessThan(0.5);
    expect(on.components.m.current).toBeGreaterThan(0.11);
  });
  it("la grille ne consomme rien", () => {
    const r = solve([src("vdd", "vdd", "0", 12), src("vg", "vg", "0", 5), R("rg", "vg", "g", 1e6), R("rl", "vdd", "d", 100), { kind: "fet", id: "m", type: "nmos", d: "d", g: "g", s: "0" }], "0");
    expect(r.voltages.g).toBeGreaterThan(4.99);
  });
  it("saturation : ID = K/2 (VGS − Vth)² ", () => {
    const r = solve([src("vdd", "vdd", "0", 12), src("vg", "g", "0", 3), R("rl", "vdd", "d", 10), { kind: "fet", id: "m", type: "nmos", d: "d", g: "g", s: "0", lambda: 0 }], "0");
    expect(r.components.m.fetRegion).toBe("saturé");
    expect(r.components.m.current).toBeCloseTo(0.25, 2);
  });
  it("MOSFET P côté haut", () => {
    const at = (vg: number) => solve([src("vdd", "vdd", "0", 12), src("vg", "g", "0", vg), { kind: "fet", id: "m", type: "pmos", d: "d", g: "g", s: "vdd" }, R("rl", "d", "0", 100)], "0");
    expect(at(12).voltages.d).toBeLessThan(0.1);
    expect(at(0).voltages.d).toBeGreaterThan(11.5);
  });
  it("JFET : IDSS à VGS = 0, source de courant autopolarisée", () => {
    const idss = solve([src("vdd", "vdd", "0", 12), R("rl", "vdd", "d", 100), { kind: "fet", id: "j", type: "njfet", d: "d", g: "0", s: "0", lambda: 0 }], "0");
    expect(idss.components.j.current * 1000).toBeCloseTo(4.95, 1);
    const self = solve([src("vdd", "vdd", "0", 12), R("rl", "vdd", "d", 470), { kind: "fet", id: "j", type: "njfet", d: "d", g: "0", s: "s" }, R("rs", "s", "0", 330)], "0");
    const i = self.components.j.current;
    expect(i * 1000).toBeGreaterThan(1.3);
    expect(i * 1000).toBeLessThan(2.4);
    // Le courant tient quand l'alimentation varie.
    const self2 = solve([src("vdd", "vdd", "0", 18), R("rl", "vdd", "d", 470), { kind: "fet", id: "j", type: "njfet", d: "d", g: "0", s: "s" }, R("rs", "s", "0", 330)], "0");
    expect(Math.abs(self2.components.j.current - i) / i).toBeLessThan(0.1);
  });
  it("drain et source sont interchangeables (interrupteur analogique)", () => {
    const r = solve([src("vin", "in", "0", -2), src("vg", "g", "0", 10), { kind: "fet", id: "m", type: "nmos", d: "out", g: "g", s: "in" }, R("rl", "out", "0", 10000)], "0");
    expect(r.voltages.out).toBeLessThan(-1.95);
  });
  it("suiveur de source", () => {
    const r = solve([src("vdd", "vdd", "0", 12), src("vg", "g", "0", 8), { kind: "fet", id: "m", type: "nmos", d: "vdd", g: "g", s: "s" }, R("rs", "s", "0", 1000)], "0");
    expect(r.voltages.s).toBeGreaterThan(5.4);
    expect(r.voltages.s).toBeLessThan(6);
  });
  it("trop de puissance : le MOSFET grille", () => {
    const r = solve([src("vdd", "vdd", "0", 12), src("vg", "g", "0", 3), R("rl", "vdd", "d", 1), { kind: "fet", id: "m", type: "nmos", d: "d", g: "g", s: "0" }], "0");
    expect(r.components.m.burnt).toBe(true);
  });
  it("fonctionne dans le temps", () => {
    const tr = transient([src("vdd", "vdd", "0", 12), { kind: "source", id: "gen", plus: "g", minus: "0", volts: 0, internalOhms: 50, wave: { shape: "square", peak: 5, freq: 100, offset: 5 } }, R("rl", "vdd", "d", 100), { kind: "fet", id: "m", type: "nmos", d: "d", g: "g", s: "0" }], { tEnd: 0.02, dt: 1e-4, ground: "0" });
    const vd = tr.v.d;
    expect(Math.min(...vd)).toBeLessThan(0.5);
    expect(Math.max(...vd)).toBeGreaterThan(11.9);
  });
});
