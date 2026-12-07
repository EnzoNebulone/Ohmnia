import { it } from "vitest";
import { sheetOf, simulateTime } from "./schema";
it("dbg", () => {
  const w = (a: any, b: any) => ({ kind: "fil", a, b } as any);
  const sh = sheetOf([w([1, 8], [14, 8]), { kind: "gbf", a: [2, 3], b: [2, 5], wave: { shape: "sine", peak: 0.2, freq: 1000 }, ohms: 0.5 }, w([2, 5], [2, 8]), w([2, 3], [6, 3]), { kind: "aop", a: [8, 4], b: [6, 4], pos: 1, model: "tl071", rails: [-12, 12] },
    { kind: "diode", a: [8, 4], b: [10, 4] }, w([10, 4], [10, 6]), w([10, 6], [6, 6]), w([6, 6], [6, 5]),
    w([10, 4], [11, 4]), { kind: "charge", a: [11, 4], b: [11, 6], ohms: 10000 }, w([11, 6], [11, 8])] as any);
  const s = simulateTime(sh, 0, { tEnd: 0.002, dt: 4e-6 });
  const out: string[] = [];
  for (let k = 20; k < 45; k += 1) out.push(`${(s.t[k]*1e3).toFixed(3)} ` + Object.entries(s.trace.v).map(([n, x]) => `${n}=${x[k].toFixed(3)}`).join(" ") + " iD=" + (s.trace.i["p5"]?.[k]*1000).toFixed(3));
  console.log(out.join("\n")); return;
  for (let k = 0; k < s.t.length; k += 12) out.push(`${(s.t[k]*1e3).toFixed(3)} in=${s.trace.v["n2,3"]?.[k]?.toFixed(3)} o=${s.trace.v["n8,4"]?.[k]?.toFixed(3)} L=${s.trace.v["n10,4"]?.[k]?.toFixed(3)}`);
  console.log(out.join("\n"));
});
