import { it } from "vitest";
import { simulate, sheetOf, netlist } from "./schema";
import { solve } from "./circuit";
it("dbg", () => {
  const w = (a: any, b: any) => ({ kind: "fil", a, b } as any);
  const R = (a: any, b: any, ohms: number) => ({ kind: "resistance", a, b, ohms } as any);
  const RAILS = [{ kind: "pile", a: [0, 2], b: [0, 6] }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8])];
  const sh = sheetOf([...RAILS, R([2, 0], [2, 4], 5600), R([2, 4], [2, 8], 3900), w([2, 4], [3, 4]), w([3, 4], [3, 3]), w([3, 3], [4, 3]),
    { kind: "aop", a: [6, 4], b: [4, 4], pos: 1, model: "lm358", single: true }, w([6, 4], [7, 4]), { kind: "npn", a: [7, 4], b: [8, 4], pos: 0 }, w([8, 0], [8, 3]), w([4, 5], [8, 5]),
    { kind: "charge", a: [8, 5], b: [8, 8], ohms: 100 }] as any);
  const nl = netlist(sh, 12);
  console.log(JSON.stringify(nl.filter((c) => c.kind === "opamp" || c.kind === "bjt")));
  const r = solve(nl);
  console.log(JSON.stringify(r.voltages), JSON.stringify(r.components.p6), JSON.stringify(r.components.p8));
});
