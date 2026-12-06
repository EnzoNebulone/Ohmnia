/**
 * Moteur de circuits en courant continu, par analyse nodale.
 *
 * Chaque composant est ramené à une conductance éventuellement accompagnée
 * d'une source de courant (modèle de Norton). Les LED sont modélisées par
 * morceaux (bloquée / passante) et leur état est itéré jusqu'à cohérence.
 */
import { LEDS, type LedColor } from "./leds";

export type Node = string;

/** Forme d'un générateur de signaux : volts(t) = offset + peak × f(t). */
export interface Wave {
  shape: "sine" | "square" | "triangle";
  peak: number;
  freq: number;
  offset?: number;
  /** Modulation d'amplitude : la crête suit 1 + depth × sin(2π × freq × t). */
  am?: { freq: number; depth: number };
}

export type Component =
  | { kind: "source"; id: string; plus: Node; minus: Node; volts: number; internalOhms?: number; wave?: Wave }
  | { kind: "resistor"; id: string; a: Node; b: Node; ohms: number; maxWatts?: number }
  | { kind: "wire"; id: string; a: Node; b: Node }
  | { kind: "switch"; id: string; a: Node; b: Node; closed: boolean; /** En simulation temporelle : l'état s'inverse à cet instant. */ toggleAt?: number }
  | { kind: "led"; id: string; anode: Node; cathode: Node; color: LedColor }
  /** a est la borne + d'un condensateur polarisé. */
  | { kind: "capacitor"; id: string; a: Node; b: Node; farads: number; maxVolts?: number; polarized?: boolean }
  | { kind: "inductor"; id: string; a: Node; b: Node; henries: number; ohms?: number }
  | { kind: "diode"; id: string; anode: Node; cathode: Node; vf?: number; rs?: number; zener?: number; imax?: number }
  /** Source commandée en tension : u(plus, minus) = gain × u(cp, cn). Sert de transformateur idéal. */
  | { kind: "vcvs"; id: string; plus: Node; minus: Node; cp: Node; cn: Node; gain: number; internalOhms?: number };

/** Ce que les condensateurs et les bobines retiennent d'un pas de temps au suivant. */
export interface SimMemory { vc: Record<string, number>; il: Record<string, number> }
export interface SolveOpts { t?: number; dt?: number; mem?: SimMemory }

export function waveAt(w: Wave, t: number): number {
  const ph = (t * w.freq) % 1;
  const f = w.shape === "sine" ? Math.sin(2 * Math.PI * ph) : w.shape === "square" ? (ph < 0.5 ? 1 : -1) : ph < 0.25 ? 4 * ph : ph < 0.75 ? 2 - 4 * ph : 4 * ph - 4;
  const env = w.am ? 1 + w.am.depth * Math.sin(2 * Math.PI * w.am.freq * t) : 1;
  return (w.offset ?? 0) + w.peak * env * f;
}
const sourceVolts = (c: Extract<Component, { kind: "source" }>, t: number) => (c.wave ? waveAt(c.wave, t) : c.volts);
const switchClosed = (c: Extract<Component, { kind: "switch" }>, t: number | undefined) => (c.toggleAt !== undefined && t !== undefined && t >= c.toggleAt ? !c.closed : c.closed);
function diodeParams(c: Extract<Component, { kind: "diode" }>) {
  return { vf: c.vf ?? 0.7, rs: c.rs ?? 0.5, imax: c.imax ?? 1, vz: c.zener };
}

export interface ComponentResult {
  id: string;
  kind: Component["kind"];
  /** Courant en ampères, compté de a vers b (anode vers cathode pour une LED, sortant du + pour une source). */
  current: number;
  /** Tension en volts aux bornes, a moins b (anode moins cathode pour une LED). */
  voltage: number;
  /** Puissance dissipée en watts (fournie, pour une source). */
  power: number;
  /** LED passante. */
  conducting?: boolean;
  /** LED détruite par un courant excessif. */
  burnt?: boolean;
  /** Résistance au-delà de sa puissance nominale. */
  overloaded?: boolean;
  /** Diode zener en conduction inverse. */
  zener?: boolean;
}

export interface SolveResult {
  voltages: Record<Node, number>;
  components: Record<string, ComponentResult>;
  ground: Node;
  iterations: number;
}

const WIRE_OHMS = 1e-4;
const DEFAULT_INTERNAL_OHMS = 0.5;
const GMIN = 1e-12;
const LED_OFF_G = 1e-9;

function ledParams(color: LedColor) {
  const l = LEDS[color];
  return { vf: l.forwardVolts, rs: l.seriesOhms, imax: l.maxCurrent };
}

export function solve(components: Component[], groundHint?: Node, opts: SolveOpts = {}): SolveResult {
  const { t, dt, mem } = opts;
  const nodes = new Set<Node>();
  for (const c of components) for (const n of terminals(c)) nodes.add(n);
  const firstSource = components.find((c) => c.kind === "source");
  const ground =
    groundHint ?? (nodes.has("gnd") ? "gnd" : firstSource?.kind === "source" ? firstSource.minus : [...nodes][0]);

  const free = [...nodes].filter((n) => n !== ground);
  const index = new Map(free.map((n, i) => [n, i]));
  const size = free.length;

  const ledOn = new Map<string, boolean>();
  for (const c of components) if (c.kind === "led") ledOn.set(c.id, false);
  /** État de chaque diode : bloquée, passante, ou zener en inverse. */
  const dState = new Map<string, "off" | "on" | "z">();
  for (const c of components) if (c.kind === "diode") dState.set(c.id, "off");

  let v: number[] = new Array(size).fill(0);
  let iterations = 0;
  for (; iterations < 50; iterations++) {
    const G = Array.from({ length: size }, () => new Array(size).fill(0));
    const I = new Array(size).fill(0);
    const stampG = (a: Node, b: Node, g: number) => {
      const ia = index.get(a);
      const ib = index.get(b);
      if (ia !== undefined) G[ia][ia] += g;
      if (ib !== undefined) G[ib][ib] += g;
      if (ia !== undefined && ib !== undefined) {
        G[ia][ib] -= g;
        G[ib][ia] -= g;
      }
    };
    // Courant injecté dans le nœud `into`, prélevé sur `from`.
    const stampI = (from: Node, into: Node, i: number) => {
      const ia = index.get(into);
      const ib = index.get(from);
      if (ia !== undefined) I[ia] += i;
      if (ib !== undefined) I[ib] -= i;
    };

    for (let k = 0; k < size; k++) G[k][k] += GMIN;

    for (const c of components) {
      switch (c.kind) {
        case "source": {
          const g = 1 / (c.internalOhms ?? DEFAULT_INTERNAL_OHMS);
          stampG(c.plus, c.minus, g);
          stampI(c.minus, c.plus, sourceVolts(c, t ?? 0) * g);
          break;
        }
        case "resistor":
          stampG(c.a, c.b, 1 / Math.max(c.ohms, WIRE_OHMS));
          break;
        case "wire":
          stampG(c.a, c.b, 1 / WIRE_OHMS);
          break;
        case "switch":
          if (switchClosed(c, t)) stampG(c.a, c.b, 1 / WIRE_OHMS);
          break;
        case "capacitor": {
          // Modèle compagnon (Euler implicite) ; en continu, un condensateur est un circuit ouvert.
          if (!dt) { stampG(c.a, c.b, 1e-12); break; }
          const g = c.farads / dt;
          stampG(c.a, c.b, g);
          stampI(c.b, c.a, g * (mem?.vc[c.id] ?? 0));
          break;
        }
        case "inductor": {
          const r = Math.max(c.ohms ?? 0, WIRE_OHMS);
          if (!dt) { stampG(c.a, c.b, 1 / r); break; }
          const k = c.henries / dt, g = 1 / (r + k);
          stampG(c.a, c.b, g);
          stampI(c.b, c.a, -g * k * (mem?.il[c.id] ?? 0));
          break;
        }
        case "vcvs": {
          const g = 1 / (c.internalOhms ?? DEFAULT_INTERNAL_OHMS), k = g * c.gain;
          stampG(c.plus, c.minus, g);
          const ip = index.get(c.plus), im = index.get(c.minus), icp = index.get(c.cp), icn = index.get(c.cn);
          const put = (r: number | undefined, col: number | undefined, x: number) => { if (r !== undefined && col !== undefined) G[r][col] += x; };
          put(ip, icp, -k); put(ip, icn, k); put(im, icp, k); put(im, icn, -k);
          break;
        }
        case "diode": {
          const { vf, rs, vz } = diodeParams(c);
          const st = dState.get(c.id);
          if (st === "on") { stampG(c.anode, c.cathode, 1 / rs); stampI(c.anode, c.cathode, -vf / rs); }
          else if (st === "z" && vz) { stampG(c.anode, c.cathode, 1 / rs); stampI(c.anode, c.cathode, vz / rs); }
          else stampG(c.anode, c.cathode, LED_OFF_G);
          break;
        }
        case "led": {
          const { vf, rs } = ledParams(c.color);
          if (ledOn.get(c.id)) {
            const g = 1 / rs;
            stampG(c.anode, c.cathode, g);
            stampI(c.anode, c.cathode, -vf * g);
          } else {
            stampG(c.anode, c.cathode, LED_OFF_G);
          }
          break;
        }
      }
    }

    v = gauss(G, I);
    let changed = false;
    for (const c of components) {
      if (c.kind === "diode") {
        const { vf, vz } = diodeParams(c);
        const vak = volt(v, index, c.anode) - volt(v, index, c.cathode);
        const st = dState.get(c.id)!;
        const next = vak > vf + 1e-9 || (st === "on" && vak >= vf - 1e-9) ? "on" : vz && (vak < -vz - 1e-9 || (st === "z" && vak <= -vz + 1e-9)) ? "z" : "off";
        if (next !== st) { dState.set(c.id, next); changed = true; break; }
        continue;
      }
      if (c.kind !== "led") continue;
      const { vf } = ledParams(c.color);
      const vak = volt(v, index, c.anode) - volt(v, index, c.cathode);
      const on = ledOn.get(c.id)!;
      if (!on && vak > vf + 1e-9) {
        ledOn.set(c.id, true);
        changed = true;
        break; // une LED à la fois : évite les oscillations en série
      }
      if (on && vak < vf - 1e-9) {
        ledOn.set(c.id, false);
        changed = true;
        break;
      }
    }
    if (!changed) break;
  }

  const voltages: Record<Node, number> = { [ground]: 0 };
  for (const n of free) voltages[n] = volt(v, index, n);

  const results: Record<string, ComponentResult> = {};
  for (const c of components) results[c.id] = measure(c, voltages, ledOn, dState, opts);
  return { voltages, components: results, ground, iterations: iterations + 1 };
}

function measure(c: Component, V: Record<Node, number>, ledOn: Map<string, boolean>, dState: Map<string, "off" | "on" | "z">, opts: SolveOpts): ComponentResult {
  switch (c.kind) {
    case "source": {
      const u = V[c.plus] - V[c.minus];
      const r = c.internalOhms ?? DEFAULT_INTERNAL_OHMS;
      const i = (sourceVolts(c, opts.t ?? 0) - u) / r;
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i };
    }
    case "resistor": {
      const u = V[c.a] - V[c.b];
      const i = u / Math.max(c.ohms, WIRE_OHMS);
      const p = u * i;
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: p, overloaded: p > (c.maxWatts ?? 0.25) };
    }
    case "wire":
    case "switch": {
      const u = V[c.a] - V[c.b];
      const conducts = c.kind === "wire" || switchClosed(c, opts.t);
      return { id: c.id, kind: c.kind, current: conducts ? u / WIRE_OHMS : 0, voltage: u, power: 0 };
    }
    case "led": {
      const { vf, rs, imax } = ledParams(c.color);
      const u = V[c.anode] - V[c.cathode];
      const on = ledOn.get(c.id)!;
      const i = on ? (u - vf) / rs : u * LED_OFF_G;
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i, conducting: on, burnt: i > imax };
    }
    case "vcvs": {
      const u = V[c.plus] - V[c.minus];
      const i = (c.gain * (V[c.cp] - V[c.cn]) - u) / (c.internalOhms ?? DEFAULT_INTERNAL_OHMS);
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i };
    }
    case "capacitor": {
      const u = V[c.a] - V[c.b];
      const i = opts.dt ? (c.farads / opts.dt) * (u - (opts.mem?.vc[c.id] ?? 0)) : 0;
      const burnt = (c.polarized && u < -1) || (c.maxVolts !== undefined && Math.abs(u) > c.maxVolts);
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i, burnt };
    }
    case "inductor": {
      const u = V[c.a] - V[c.b];
      const r = Math.max(c.ohms ?? 0, WIRE_OHMS);
      let i = u / r;
      if (opts.dt) { const k = c.henries / opts.dt; i = (u + k * (opts.mem?.il[c.id] ?? 0)) / (r + k); }
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i };
    }
    case "diode": {
      const { vf, rs, imax, vz } = diodeParams(c);
      const u = V[c.anode] - V[c.cathode];
      const st = dState.get(c.id)!;
      const i = st === "on" ? (u - vf) / rs : st === "z" && vz ? (u + vz) / rs : u * LED_OFF_G;
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i, conducting: st === "on", zener: st === "z", burnt: Math.abs(i) > imax };
    }
  }
}

export interface Trace {
  t: number[];
  /** Tension de chaque nœud à chaque instant. */
  v: Record<Node, number[]>;
  /** Courant de chaque composant à chaque instant. */
  i: Record<string, number[]>;
  /** Composants détruits à un moment de la simulation. */
  burnt: string[];
}

/** Simulation dans le temps, à pas fixe, en partant de condensateurs vides et de bobines au repos. */
export function transient(components: Component[], o: { tEnd: number; dt: number; ground?: Node; mem?: SimMemory }): Trace {
  const mem: SimMemory = { vc: { ...(o.mem?.vc ?? {}) }, il: { ...(o.mem?.il ?? {}) } };
  const out: Trace = { t: [], v: {}, i: {}, burnt: [] };
  const burnt = new Set<string>();
  const steps = Math.round(o.tEnd / o.dt);
  for (let k = 1; k <= steps; k++) {
    const t = k * o.dt;
    const r = solve(components, o.ground, { t, dt: o.dt, mem });
    out.t.push(t);
    for (const [n, x] of Object.entries(r.voltages)) (out.v[n] ??= []).push(x);
    for (const [id, c] of Object.entries(r.components)) {
      (out.i[id] ??= []).push(c.current);
      if (c.burnt) burnt.add(id);
    }
    for (const c of components) {
      if (c.kind === "capacitor") mem.vc[c.id] = r.components[c.id].voltage;
      if (c.kind === "inductor") mem.il[c.id] = r.components[c.id].current;
    }
  }
  out.burnt = [...burnt];
  return out;
}

function terminals(c: Component): Node[] {
  switch (c.kind) {
    case "source":
      return [c.plus, c.minus];
    case "vcvs":
      return [c.plus, c.minus, c.cp, c.cn];
    case "led":
    case "diode":
      return [c.anode, c.cathode];
    default:
      return [c.a, c.b];
  }
}

function volt(v: number[], index: Map<Node, number>, n: Node): number {
  const i = index.get(n);
  return i === undefined ? 0 : v[i];
}

/** Élimination de Gauss avec pivot partiel. */
export function gauss(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    if (Math.abs(M[pivot][col]) < 1e-18) throw new Error("Circuit insoluble : matrice singulière");
    [M[col], M[pivot]] = [M[pivot], M[col]];
    for (let r = col + 1; r < n; r++) {
      const f = M[r][col] / M[col][col];
      if (f === 0) continue;
      for (let k = col; k <= n; k++) M[r][k] -= f * M[col][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x;
}
