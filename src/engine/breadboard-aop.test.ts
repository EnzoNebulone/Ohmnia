import { describe, expect, it } from "vitest";
import { canPlaceOpamp, opPins, simulate, stepBoard, stripOf, type Board, type Part, type Q8 } from "./breadboard";
import type { SimMemory } from "./circuit";

const W = (id: string, a: string, b: string): Part => ({ id, kind: "wire", a, b });
const R = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: "resistor", a, b, ohms });
const U = (op: Q8, col = 10): Part => ({ id: "U1", kind: "opamp", a: `e${col}`, b: `f${col}`, op });
const board = (parts: Part[], volts = 9): Board => ({ parts, power: true, volts, supply: true });

/** Alimentation de l'AOP posé en colonne 10, selon son brochage. */
function powered(op: Q8, swap = false): Part[] {
  const q = opPins(U(op));
  const toRail = (h: string, rail: string, id: string) => W(id, h.replace(/^e/, "a").replace(/^f/, "j"), rail);
  return [toRail(q.vp, swap ? "T-:2" : "T+:2", "wp"), toRail(q.vn, swap ? "T+:3" : "T-:3", "wn")];
}

/** Suiveur : entrée + sur un pont 10 k / 10 k, sortie reliée à l'entrée −. */
function follower(op: Q8, volts = 9, swap = false): Board {
  const u = U(op), q = opPins(u);
  const near = (h: string) => h.replace(/^e/, "b").replace(/^f/, "h");
  const far = (h: string) => h.replace(/^e/, "c").replace(/^f/, "i");
  return board([u, ...powered(op, swap), R("r1", "T+:20", near(q.inp), 10000), R("r2", far(q.inp), "T-:20", 10000), W("fb", near(q.out), near(q.inm))], volts);
}

describe("AOP DIP-8 sur la breadboard", () => {
  it("se pose à cheval sur la tranchée", () => {
    const b = board([]);
    expect(canPlaceOpamp(b, "e10")).toBeNull();
    expect(canPlaceOpamp(b, "a10")).not.toBeNull();
    expect(canPlaceOpamp(b, "e28")).not.toBeNull();
  });

  it("suiveur sur pile 9 V : la sortie recopie le pont", () => {
    for (const op of ["tl071", "lm358"] as Q8[]) {
      const b = follower(op);
      const s = simulate(b);
      const out = s.volts[stripOf(opPins(b.parts[0]).out)];
      expect(out, op).toBeCloseTo(4.5, 1);
    }
  });

  it("alimentation inversée ou trop forte : la puce claque", () => {
    expect(simulate(follower("tl071", 9, true)).parts.U1.burnt).toBe(true);
    expect(simulate(follower("mcp6002", 9)).parts.U1.burnt).toBe(true);
    expect(simulate(follower("mcp6002", 5)).parts.U1.burnt).toBeFalsy();
  });

  it("sans alimentation, rien ne sort", () => {
    const b = follower("tl071");
    b.parts = b.parts.filter((p) => p.id !== "wp" && p.id !== "wn");
    expect(Math.abs(simulate(b).volts[stripOf(opPins(b.parts[0]).out)] ?? 0)).toBeLessThan(1);
  });

  it("le pas de temps garde l'état de l'AOP", () => {
    const b = follower("tl071");
    const mem: SimMemory = { vc: {}, il: {} };
    let s = stepBoard(b, mem, 0, 1e-5);
    for (let i = 1; i < 20; i++) s = stepBoard(b, mem, i * 1e-5, 1e-5);
    expect(s.volts[stripOf(opPins(b.parts[0]).out)]).toBeCloseTo(4.5, 1);
    expect(mem.op?.U1).toBeDefined();
  });
});
