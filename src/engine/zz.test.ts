import { it } from "vitest";
import { sheetOf, netlist } from "./schema";
import { solve } from "./circuit";
it("dbg", () => {
  const w = (a: any, b: any) => ({ kind: "fil", a, b } as any);
  const R = (a: any, b: any, ohms: number) => ({ kind: "resistance", a, b, ohms } as any);
  const RAILS = [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8])];
  const sh = sheetOf([...RAILS, R([2, 0], [2, 5], 100000), R([2, 5], [2, 8], 100000), w([2, 5], [5, 5]), { kind: "aop", a: [7, 4], b: [5, 4], pos: 0, model: "tl071", rails: [-12, 12] },
    w([5, 3], [5, 2]), w([5, 2], [8, 2]), w([8, 2], [8, 4]), w([7, 4], [8, 4]), w([8, 4], [9, 4]), { kind: "charge", a: [9, 4], b: [9, 6], ohms: 470 }, w([9, 6], [9, 8])] as any);
  const r = solve(netlist(sh, 12));
  console.log(r.iterations, JSON.stringify(r.voltages), JSON.stringify(r.components.p8));
});
