import { describe, expect, it } from "vitest";
import { solve, transient, type Component } from "./circuit";

const at = (tr: ReturnType<typeof transient>, t: number) => tr.t.findIndex((x) => x >= t - 1e-12);

describe("simulation dans le temps", () => {
  it("un RC se charge à 63 % en une constante de temps", () => {
    const c: Component[] = [
      { kind: "source", id: "g", plus: "p", minus: "0", volts: 10, internalOhms: 0.001 },
      { kind: "resistor", id: "r", a: "p", b: "c", ohms: 1000 },
      { kind: "capacitor", id: "c", a: "c", b: "0", farads: 1e-3 },
    ];
    const tr = transient(c, { tEnd: 5, dt: 0.002, ground: "0" });
    expect(tr.v.c[at(tr, 1)]).toBeCloseTo(6.32, 1);
    expect(tr.v.c[at(tr, 5)]).toBeGreaterThan(9.9);
  });
  it("une bobine coupée sans diode fait une forte surtension, la diode de roue libre la supprime", () => {
    const base = (diode: boolean): Component[] => [
      { kind: "source", id: "g", plus: "p", minus: "0", volts: 12, internalOhms: 0.01 },
      { kind: "switch", id: "s", a: "p", b: "x", closed: true, toggleAt: 0.05 },
      { kind: "inductor", id: "l", a: "x", b: "0", henries: 0.1, ohms: 100 },
      { kind: "resistor", id: "fuite", a: "x", b: "0", ohms: 1e5 },
      ...(diode ? [{ kind: "diode", id: "d", anode: "0", cathode: "x" } as Component] : []),
    ];
    const peak = (tr: ReturnType<typeof transient>) => Math.max(...tr.v.x.map(Math.abs));
    expect(peak(transient(base(false), { tEnd: 0.1, dt: 1e-5, ground: "0" }))).toBeGreaterThan(1000);
    expect(peak(transient(base(true), { tEnd: 0.1, dt: 1e-5, ground: "0" }))).toBeLessThan(13);
  });
  it("une diode redresse, un condensateur lisse", () => {
    const c = (farads: number): Component[] => [
      { kind: "source", id: "g", plus: "p", minus: "0", volts: 0, internalOhms: 0.5, wave: { shape: "sine", peak: 12, freq: 50 } },
      { kind: "diode", id: "d", anode: "p", cathode: "o" },
      { kind: "resistor", id: "r", a: "o", b: "0", ohms: 1000 },
      ...(farads ? [{ kind: "capacitor", id: "c", a: "o", b: "0", farads } as Component] : []),
    ];
    const tr = transient(c(0), { tEnd: 0.06, dt: 1e-4, ground: "0" });
    expect(Math.min(...tr.v.o)).toBeGreaterThan(-0.01);
    expect(Math.max(...tr.v.o)).toBeGreaterThan(11);
    const lisse = transient(c(470e-6), { tEnd: 0.1, dt: 1e-4, ground: "0" });
    const tail = lisse.v.o.slice(-200);
    expect(Math.max(...tail) - Math.min(...tail)).toBeLessThan(0.6);
  });
  it("une zener stabilise sa tension", () => {
    const r = solve([
      { kind: "source", id: "g", plus: "p", minus: "0", volts: 12 },
      { kind: "resistor", id: "r", a: "p", b: "o", ohms: 470 },
      { kind: "diode", id: "z", anode: "0", cathode: "o", zener: 5.1, rs: 2 },
    ], "0");
    expect(r.voltages.o).toBeCloseTo(5.1, 0);
    expect(r.components.z.zener).toBe(true);
  });
  it("un passe-bas RC atténue au-dessus de sa fréquence de coupure", () => {
    const amp = (f: number) => {
      const tr = transient([
        { kind: "source", id: "g", plus: "p", minus: "0", volts: 0, internalOhms: 0.01, wave: { shape: "sine", peak: 1, freq: f } },
        { kind: "resistor", id: "r", a: "p", b: "o", ohms: 1000 },
        { kind: "capacitor", id: "c", a: "o", b: "0", farads: 1e-6 },
      ], { tEnd: 10 / f, dt: 1 / f / 200, ground: "0" });
      const tail = tr.v.o.slice(-400);
      return (Math.max(...tail) - Math.min(...tail)) / 2;
    };
    // fc = 1 / (2π RC) ≈ 159 Hz
    expect(amp(16)).toBeGreaterThan(0.95);
    expect(amp(159)).toBeCloseTo(0.707, 1);
    expect(amp(1590)).toBeLessThan(0.12);
  });
});

describe("transformateur", () => {
  it("abaisse la tension dans le rapport", () => {
    const tr = transient([
      { kind: "source", id: "g", plus: "p", minus: "0", volts: 0, internalOhms: 0.01, wave: { shape: "sine", peak: 325, freq: 50 } },
      { kind: "resistor", id: "rp", a: "p", b: "0", ohms: 1e5 },
      { kind: "vcvs", id: "t", plus: "s", minus: "s0", cp: "p", cn: "0", gain: 12 / 230, internalOhms: 0.5 },
      { kind: "resistor", id: "rl", a: "s", b: "s0", ohms: 72 },
      { kind: "resistor", id: "gnd2", a: "s0", b: "0", ohms: 1e6 },
    ], { tEnd: 0.04, dt: 1e-4, ground: "0" });
    const u = tr.v.s.map((x, k) => x - tr.v.s0[k]);
    expect(Math.max(...u)).toBeGreaterThan(16);
    expect(Math.max(...u)).toBeLessThan(17.2);
  });
});
