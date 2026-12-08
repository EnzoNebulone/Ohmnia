import { describe, expect, it } from "vitest";
import { canPlaceOpamp, holesOf, measure, relayPins, simulate, type Board, type Part } from "./breadboard";
import { LiveBench } from "./live";

const relais = (rating: number): Part => ({ id: "k", kind: "relay", a: "e10", b: "f10", rating });
const base = (rating: number, extra: Part[] = []): Board => ({
  power: true, volts: 9, supply: true,
  parts: [
    relais(rating),
    { id: "w1", kind: "wire", a: "T+:2", b: "a10" },
    { id: "w2", kind: "wire", a: "T-:3", b: "j10" },
    { id: "w3", kind: "wire", a: "T+:4", b: "a13" },
    { id: "bz", kind: "resistor", role: "buzzer", a: "j13", b: "T-:13" },
    ...extra,
  ],
});

describe("relais sur la breadboard", () => {
  it("occupe huit trous à cheval sur la tranchée", () => {
    expect(holesOf(relais(9))).toHaveLength(8);
    expect(relayPins(relais(9))).toEqual({ c1: "e10", c2: "f10", com: "e13", no: "f13" });
    expect(canPlaceOpamp({ parts: [relais(9)], power: false, volts: 9, supply: true }, "e12")).not.toBeNull();
  });
  it("colle sous 9 V et son contact fait sonner le buzzer", () => {
    const s = simulate(base(9));
    expect(s.parts.k.closed).toBe(true);
    expect(s.parts.bz.voltage).toBeGreaterThan(8);
    expect(s.parts.k.burnt).toBeFalsy();
  });
  it("un relais 24 V ne colle pas sur une pile 9 V, un relais 5 V grille", () => {
    expect(simulate(base(24)).parts.k.closed).toBe(false);
    expect(simulate(base(24)).parts.bz.voltage).toBeLessThan(0.1);
    expect(simulate(base(5)).parts.k.burnt).toBe(true);
  });
  it("hors tension, le contact est ouvert", () => {
    expect(simulate({ ...base(9), power: false }).parts.bz?.voltage ?? 0).toBe(0);
    expect(measure({ parts: [relais(9)], power: false, volts: 9, supply: true }, "ohm", "e13", "f13").display).toBe("OL");
  });
  it("l'ampèremètre et le banc dans le temps voient le contact collé", () => {
    const b = base(9);
    // Ampèremètre aux bornes du contact d'un relais qui ne colle pas : il le remplace, le buzzer sonne.
    expect(measure(base(24), "A", "a13", "j13").value).toBeGreaterThan(20);
    const bench = new LiveBench();
    let s = bench.tick(b);
    s = bench.tick(b);
    expect(s.parts.k.closed).toBe(true);
  });
});
