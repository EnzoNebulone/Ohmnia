import { describe, expect, it } from "vitest";
import { solve, gauss } from "./circuit";

describe("gauss", () => {
  it("résout un système 2×2", () => {
    expect(gauss([[2, 1], [1, 3]], [3, 5])).toEqual([0.8, 1.4].map((x) => expect.closeTo(x, 9)));
  });
});

describe("solve", () => {
  it("applique la loi d'Ohm sur une seule résistance", () => {
    const r = solve([
      { kind: "source", id: "s", plus: "a", minus: "gnd", volts: 9, internalOhms: 1e-6 },
      { kind: "resistor", id: "r", a: "a", b: "gnd", ohms: 1000 },
    ]);
    expect(r.components.r.current).toBeCloseTo(0.009, 6);
    expect(r.components.r.power).toBeCloseTo(0.081, 6);
  });

  it("partage la tension dans un pont diviseur", () => {
    const r = solve([
      { kind: "source", id: "s", plus: "a", minus: "gnd", volts: 12, internalOhms: 1e-6 },
      { kind: "resistor", id: "r1", a: "a", b: "m", ohms: 1000 },
      { kind: "resistor", id: "r2", a: "m", b: "gnd", ohms: 2000 },
    ]);
    expect(r.voltages.m).toBeCloseTo(8, 4);
  });

  it("additionne les courants en parallèle", () => {
    const r = solve([
      { kind: "source", id: "s", plus: "a", minus: "gnd", volts: 10, internalOhms: 1e-6 },
      { kind: "resistor", id: "r1", a: "a", b: "gnd", ohms: 100 },
      { kind: "resistor", id: "r2", a: "a", b: "gnd", ohms: 100 },
    ]);
    expect(r.components.s.current).toBeCloseTo(0.2, 4);
  });

  it("tient compte de la résistance interne de la source", () => {
    const r = solve([
      { kind: "source", id: "s", plus: "a", minus: "gnd", volts: 10, internalOhms: 10 },
      { kind: "resistor", id: "r", a: "a", b: "gnd", ohms: 90 },
    ]);
    expect(r.components.r.current).toBeCloseTo(0.1, 6);
  });

  it("coupe le courant quand l'interrupteur est ouvert", () => {
    const r = solve([
      { kind: "source", id: "s", plus: "a", minus: "gnd", volts: 9 },
      { kind: "switch", id: "k", a: "a", b: "b", closed: false },
      { kind: "resistor", id: "r", a: "b", b: "gnd", ohms: 100 },
    ]);
    expect(Math.abs(r.components.r.current)).toBeLessThan(1e-9);
  });

  it("signale une résistance surchargée", () => {
    const r = solve([
      { kind: "source", id: "s", plus: "a", minus: "gnd", volts: 12, internalOhms: 1e-6 },
      { kind: "resistor", id: "r", a: "a", b: "gnd", ohms: 100, maxWatts: 0.25 },
    ]);
    expect(r.components.r.power).toBeCloseTo(1.44, 3);
    expect(r.components.r.overloaded).toBe(true);
  });

  it("laisse une LED bloquée sous sa tension de seuil", () => {
    const r = solve([
      { kind: "source", id: "s", plus: "a", minus: "gnd", volts: 1.5, internalOhms: 1e-6 },
      { kind: "resistor", id: "r", a: "a", b: "k", ohms: 100 },
      { kind: "led", id: "d", anode: "k", cathode: "gnd", color: "rouge" },
    ]);
    expect(r.components.d.conducting).toBe(false);
    expect(r.components.d.current).toBeLessThan(1e-6);
  });

  it("allume une LED polarisée en direct", () => {
    const r = solve([
      { kind: "source", id: "s", plus: "a", minus: "gnd", volts: 9, internalOhms: 1e-6 },
      { kind: "resistor", id: "r", a: "a", b: "k", ohms: 470 },
      { kind: "led", id: "d", anode: "k", cathode: "gnd", color: "rouge" },
    ]);
    expect(r.components.d.conducting).toBe(true);
    // (9 − 2) / (470 + 2) ≈ 14,8 mA
    expect(r.components.d.current).toBeCloseTo(7 / 472, 5);
    expect(r.components.d.burnt).toBe(false);
  });

  it("bloque une LED montée à l'envers", () => {
    const r = solve([
      { kind: "source", id: "s", plus: "a", minus: "gnd", volts: 9 },
      { kind: "resistor", id: "r", a: "a", b: "k", ohms: 470 },
      { kind: "led", id: "d", anode: "gnd", cathode: "k", color: "rouge" },
    ]);
    expect(r.components.d.conducting).toBe(false);
  });

  it("allume trois LED en série quand la source dépasse la somme des seuils", () => {
    const parts = [
      { kind: "source" as const, id: "s", plus: "a", minus: "gnd", volts: 12, internalOhms: 1e-6 },
      { kind: "resistor" as const, id: "r", a: "a", b: "l0", ohms: 220 },
      { kind: "led" as const, id: "d1", anode: "l0", cathode: "l1", color: "blanc" as const },
      { kind: "led" as const, id: "d2", anode: "l1", cathode: "l2", color: "blanc" as const },
      { kind: "led" as const, id: "d3", anode: "l2", cathode: "gnd", color: "blanc" as const },
    ];
    const r = solve(parts);
    for (const id of ["d1", "d2", "d3"]) expect(r.components[id].conducting).toBe(true);
    expect(r.components.r.current).toBeCloseTo(3 / 226, 5);
  });

  it("grille une LED branchée sans résistance", () => {
    const r = solve([
      { kind: "source", id: "s", plus: "a", minus: "gnd", volts: 9 },
      { kind: "led", id: "d", anode: "a", cathode: "gnd", color: "rouge" },
    ]);
    expect(r.components.d.burnt).toBe(true);
  });
});
