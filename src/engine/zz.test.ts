import { it } from "vitest";
import { sheetOf, netlist } from "./schema";
import { solve } from "./circuit";
it("dbg", () => {
  const w = (a: any, b: any) => ({ kind: "fil", a, b } as any);
  const R = (a: any, b: any, ohms: number) => ({ kind: "resistance", a, b, ohms } as any);
  const RAILS = [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8])];
  const sh = sheetOf([...RAILS, R([2, 0], [2, 4], 1000), { kind: "zener", a: [2, 6], b: [2, 4], vz: 5.1 }, w([2, 6], [2, 8]),
    w([2, 4], [3, 4]), w([3, 4], [3, 3]), w([3, 3], [4, 3]), { kind: "aop", a: [6, 4], b: [4, 4], pos: 1, model: "lm358", single: true }, w([6, 4], [7, 4]), { kind: "npn", a: [7, 4], b: [8, 4], pos: 0 },
    w([8, 0], [8, 1]), { kind: "led", a: [8, 1], b: [8, 3], color: "rouge" }, w([4, 5], [8, 5]), R([8, 5], [8, 8], 470)] as any);
  for (const V of [12, 15]) { const r = solve(netlist(sh, V)); console.log(V, r.iterations, JSON.stringify(r.voltages), JSON.stringify(r.components.p11)); }
});
