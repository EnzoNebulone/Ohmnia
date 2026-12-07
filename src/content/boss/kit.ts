/** Outils communs aux boss : contrôles des schémas et des montages. */
import type { Check, Ctx, Variant } from "@/engine/conceptions";
import { measureSignal, simulate, type Pt, type Sheet } from "@/engine/schema";
import { stripOf, type Generator, type Part } from "@/engine/breadboard";
import { nets, type Check as MCheck, type MontageCtx } from "../niveau-1/montages";

export const XP = { facile: 40, moyen: 60, difficile: 90 } as const;
export const fr = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
export const fV = (x: number, d = 2) => `${fr(x, d)} V`;
export const fmA = (x: number) => `${fr(x, 1)} mA`;
export const fW = (x: number) => `${fr(x, 2)} W`;
export const fs = (x: number) => (x >= 1 ? `${fr(x, 2)} s` : x >= 1e-3 ? `${fr(x * 1000, 1)} ms` : `${fr(x * 1e6, 0)} µs`);
export const near = (x: number, target: number, tol: number) => Math.abs(x - target) <= tol * Math.abs(target);
export const chk = (ok: boolean, okText: string, badText: string, hard = true): Check => ({ ok, hard, text: ok ? okText : badText });
export const V0 = { volts: 0, min: 0, max: 0 } as const;

/** La fin d'une trace : on laisse le circuit s'installer avant de mesurer. */
export const tail = <T,>(xs: T[], frac = 0.4) => xs.slice(Math.floor(xs.length * (1 - frac)));

/** Voie d'oscilloscope n : sa trace (la fin), si elle est posée. */
export function scope(c: Ctx, ch: 1 | 2, o?: Parameters<Ctx["time"]>[0], frac = 0.6) {
  const sim = c.time(o);
  const s = sim.scopes.find((x) => x.ch === ch) ?? (ch === 1 ? sim.scopes[0] : undefined);
  return s ? { t: tail(sim.t, frac), v: tail(s.v, frac), sim } : null;
}
export const scopeStats = (c: Ctx, ch: 1 | 2, o?: Parameters<Ctx["time"]>[0], frac = 0.6) => {
  const s = scope(c, ch, o, frac);
  return s ? measureSignal(s.t, s.v) : null;
};

/** La voie est-elle branchée aux bornes d'un composant de ce type (dans un sens ou dans l'autre) ? */
export function probeOn(c: Ctx, ch: 1 | 2, kind: string): boolean {
  const p = c.of("oscillo").find((x) => (x.ch ?? 1) === ch) ?? (ch === 1 ? c.of("oscillo")[0] : undefined);
  if (!p) return false;
  const pa = c.node(p.a), pb = c.node(p.b);
  return c.sheet.parts.some((q) => q.kind === kind && ((c.node(q.a) === pa && c.node(q.b) === pb) || (c.node(q.a) === pb && c.node(q.b) === pa)));
}
export const needScope = (c: Ctx, ch: 1 | 2, kind: string, what: string): Check =>
  chk(probeOn(c, ch, kind), `La voie ${ch} de l'oscilloscope est branchée ${what}.`, `Branche la voie ${ch} de l'oscilloscope ${what} : la pointe d'un côté, la pince de masse de l'autre.`);

/** Tension continue aux bornes d'un composant (voltmètre virtuel). */
export function voltOf(sheet: Sheet, v: Variant, id: string, o: Parameters<typeof simulate>[2] = {}): number {
  const p = sheet.parts.find((x) => x.id === id)!;
  const probe = { ...sheet, parts: [...sheet.parts, { id: "__v", kind: "voltmetre" as const, a: p.a, b: p.b }] };
  return simulate(probe, v.volts, { nominal: v.nominal, ...o }).volts.__v ?? 0;
}

/** Gain mesuré à l'oscilloscope (voie 1) pour un signal de crête 1 à la fréquence f. */
export function gainAt(c: Ctx, f: number, periods = 8): number {
  const sc = scope(c, 1, { wave: { freq: f }, tEnd: periods / f, dt: 1 / f / 100 });
  return sc ? measureSignal(sc.t, sc.v).pp / 2 : 0;
}

// ——— Établi 3D ———

export const GEN = (shape: "sine" | "square" | "triangle", peak: number, freq: number, label: string, offset = 0, ohms = 50): Generator => ({ wave: { shape, peak, freq, offset }, ohms, label });
export const alive = (c: MontageCtx, k: Part["kind"]) => c.board.parts.filter((p) => p.kind === k && !p.dead);
export const litLeds = (c: MontageCtx) => alive(c, "led").filter((p) => c.sim.parts[p.id]?.lit);
export const mA = (c: MontageCtx, id: string) => Math.abs(c.sim.parts[id]?.current ?? 0) * 1000;
export const noDead = (c: MontageCtx) => !c.board.parts.some((p) => p.dead);
export const noHot = (c: MontageCtx) => !Object.values(c.sim.parts).some((p) => p.overloaded);
/** Tension d'un trou ou d'un rail, par rapport à T−. */
export const vAt = (c: MontageCtx, h: string) => (c.sim.volts[stripOf(h)] ?? 0) - (c.sim.volts[stripOf("T-:1")] ?? 0);
/** Une mesure au voltmètre, sous tension, entre deux nœuds (sondes dans un sens ou l'autre si both). */
export function measured(c: MontageCtx, mode: "V" | "A" | "ohm", ok: (value: number, red: string, black: string, power: boolean) => boolean): boolean {
  const net = nets(c.board);
  return c.log.some((m) => m.mode === mode && ok(m.value, net(m.red), net(m.black), m.power));
}
/** Sonde sur un nœud, masse sur T−. */
export function scopeTip(c: MontageCtx): string | null {
  const s = c.scope;
  if (!s?.tip || !s.gnd) return null;
  const net = nets(c.board);
  return net(s.gnd) === net("T-") ? net(s.tip) : null;
}
/** Constante de temps R × C la plus grande parmi les couples qui partagent un nœud. */
export function rcPairs(c: MontageCtx): number[] {
  const net = nets(c.board);
  const out: number[] = [];
  for (const cap of alive(c, "capacitor")) for (const r of alive(c, "resistor")) {
    if ([net(r.a), net(r.b)].some((n) => n === net(cap.a) || n === net(cap.b))) out.push((r.ohms ?? 0) * (cap.farads ?? 0));
  }
  return out;
}
export const mc = (label: string, ok: boolean): MCheck => ({ label, ok });
export { nets, stripOf };

/** Tension continue entre deux points du schéma (voltmètre virtuel), avec d'éventuelles options de simulation. */
export function pointVolt(sheet: Sheet, v: Variant, a: Pt, b: Pt, o: Parameters<typeof simulate>[2] = {}): number {
  const probe = { ...sheet, parts: [...sheet.parts, { id: "__pv", kind: "voltmetre" as const, a, b }] };
  return simulate(probe, v.volts, { nominal: v.nominal, ...o }).volts.__pv ?? 0;
}
/** Le même schéma avec un autre gain pour chaque transistor bipolaire. */
export const withBeta = (sheet: Sheet, beta: number): Sheet => ({ parts: sheet.parts.map((p) => (p.kind === "npn" || p.kind === "pnp" ? { ...p, beta } : p)) });
/** Le même schéma avec une autre valeur de module (charge). */
export const withLoad = (sheet: Sheet, ohms: number): Sheet => ({ parts: sheet.parts.map((p) => (p.kind === "charge" ? { ...p, ohms } : p)) });
export const allClosed = (c: Ctx) => Object.fromEntries(c.of("inter").map((p) => [p.id, true]));
/** Le point de masse : borne − de la pile. */
export const groundOf = (c: Ctx): Pt | null => c.of("pile")[0]?.b ?? c.of("gbf")[0]?.b ?? null;
