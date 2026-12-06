import { describe, expect, it } from "vitest";
import { MONTAGES } from "./montages";
import { measure, simulate, type Board } from "@/engine/breadboard";

const get = (id: string) => MONTAGES.find((m) => m.id === id)!;
const on = (parts: Board["parts"]): Board => ({ parts, power: true, volts: 9, supply: true });

describe("montages de l'établi", () => {
  it("la panne de départ laisse la LED verte éteinte, la réparation l'allume", () => {
    const m = get("panne");
    const s = simulate(on(m.start));
    expect(s.parts.p3.lit).toBe(true);
    expect(s.parts.p7.lit).toBeFalsy();
    const fixed = m.start.map((p) => (p.id === "p7" ? { ...p, a: "c23" } : p));
    const ctx = { board: on(fixed), sim: simulate(on(fixed)), log: [], crimped: 0 };
    expect(m.checks(ctx).find((c) => c.label.includes("deux LED"))!.ok).toBe(true);
  });
  it("un pont 6,8 kΩ / 3,3 kΩ réussit le diviseur", () => {
    const parts: Board["parts"] = [
      { id: "w", kind: "wire", a: "T+:2", b: "a2" },
      { id: "r1", kind: "resistor", a: "b2", b: "b8", ohms: 6800 },
      { id: "r2", kind: "resistor", a: "c8", b: "c14", ohms: 3300 },
      { id: "w2", kind: "wire", a: "d14", b: "T-:14" },
    ];
    const b = on(parts);
    const v = measure(b, "V", "e8", "T-:20").value;
    const ctx = { board: b, sim: simulate(b), log: [{ mode: "V" as const, red: "e8", black: "T-:20", value: v, power: true }], crimped: 0 };
    expect(get("diviseur").checks(ctx).every((c) => c.ok)).toBe(true);
  });
  it("le montage « courant » démarre avec la LED allumée", () => {
    expect(simulate(on(get("courant").start)).parts.s3.lit).toBe(true);
  });
});
