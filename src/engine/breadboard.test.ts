import { describe, expect, it } from "vitest";
import { measure, simulate, stripOf, holesOfStrip, canPlace, allHoles, type Board } from "./breadboard";

const base = (parts: Board["parts"], power = true): Board => ({ parts, power, volts: 9, supply: true });
// LED rouge + 470 Ω : rail + → a10 … résistance … e10/ LED f10→f14 … fil vers rail −
const ledCircuit = (): Board["parts"] => [
  { id: "w1", kind: "wire", a: "T+:3", b: "a3" },
  { id: "r1", kind: "resistor", a: "b3", b: "b8", ohms: 470 },
  { id: "l1", kind: "led", a: "c8", b: "c12", color: "rouge" },
  { id: "w2", kind: "wire", a: "d12", b: "T-:13" },
];

describe("breadboard", () => {
  it("relie les 5 trous d'une demi-colonne et les rails", () => {
    expect(stripOf("a5")).toBe(stripOf("e5"));
    expect(stripOf("e5")).not.toBe(stripOf("f5"));
    expect(stripOf("T+:1")).toBe(stripOf("T+:29"));
    expect(holesOfStrip("L4")).toEqual(["f4", "g4", "h4", "i4", "j4"]);
    expect(allHoles()).toHaveLength(400 + 4 * 34);
  });
  it("allume une LED montée correctement", () => {
    const s = simulate(base(ledCircuit()));
    expect(s.parts.l1.lit).toBe(true);
    expect(s.parts.l1.current * 1000).toBeGreaterThan(13);
    expect(s.parts.l1.current * 1000).toBeLessThan(16);
  });
  it("hors tension, rien ne circule", () => {
    expect(simulate(base(ledCircuit(), false)).parts.l1).toBeUndefined();
  });
  it("voltmètre, ampèremètre en série et fusible", () => {
    const b = base(ledCircuit());
    const v = measure(b, "V", "a8", "e12");
    expect(v.value).toBeGreaterThan(1.9);
    expect(v.value).toBeLessThan(2.2);
    // On retire le fil w2 et on met le multimètre à sa place.
    const open = base(ledCircuit().filter((p) => p.id !== "w2"));
    const a = measure(open, "A", "d12", "T-:13");
    expect(a.value).toBeGreaterThan(13);
    expect(measure(b, "A", "T+:1", "T-:1").fuseBlown).toBe(true);
  });
  it("ohmmètre et continuité, alimentation coupée", () => {
    const b = base(ledCircuit(), false);
    expect(measure(b, "ohm", "a3", "e8").value).toBeCloseTo(470, 0);
    expect(measure(b, "beep", "T+:2", "a3").beep).toBe(true);
    expect(measure(b, "ohm", "a20", "a25").display).toBe("OL");
    expect(measure(base(ledCircuit(), true), "ohm", "a3", "e8").warning).toBeTruthy();
  });
  it("détecte un court-circuit de la pile", () => {
    const s = simulate(base([{ id: "w", kind: "wire", a: "T+:1", b: "T-:1" }]));
    expect(s.short).toBe(true);
  });
  it("refuse un trou occupé", () => {
    expect(canPlace(base(ledCircuit()), "a3", "a9")).toMatch(/occupé/);
    expect(canPlace(base([]), "a3", "a3")).toBeTruthy();
    expect(canPlace(base([]), "a3", "a9")).toBeNull();
  });
});
