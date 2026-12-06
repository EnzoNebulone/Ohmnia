/**
 * Moteur de circuits en courant continu, par analyse nodale.
 *
 * Chaque composant est ramené à une conductance éventuellement accompagnée
 * d'une source de courant (modèle de Norton). Les LED sont modélisées par
 * morceaux (bloquée / passante) et leur état est itéré jusqu'à cohérence.
 */
import { LEDS, type LedColor } from "./leds";

export type Node = string;

export type Component =
  | { kind: "source"; id: string; plus: Node; minus: Node; volts: number; internalOhms?: number }
  | { kind: "resistor"; id: string; a: Node; b: Node; ohms: number; maxWatts?: number }
  | { kind: "wire"; id: string; a: Node; b: Node }
  | { kind: "switch"; id: string; a: Node; b: Node; closed: boolean }
  | { kind: "led"; id: string; anode: Node; cathode: Node; color: LedColor };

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

export function solve(components: Component[], groundHint?: Node): SolveResult {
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
          stampI(c.minus, c.plus, c.volts * g);
          break;
        }
        case "resistor":
          stampG(c.a, c.b, 1 / Math.max(c.ohms, WIRE_OHMS));
          break;
        case "wire":
          stampG(c.a, c.b, 1 / WIRE_OHMS);
          break;
        case "switch":
          if (c.closed) stampG(c.a, c.b, 1 / WIRE_OHMS);
          break;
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
  for (const c of components) results[c.id] = measure(c, voltages, ledOn);
  return { voltages, components: results, ground, iterations: iterations + 1 };
}

function measure(c: Component, V: Record<Node, number>, ledOn: Map<string, boolean>): ComponentResult {
  switch (c.kind) {
    case "source": {
      const u = V[c.plus] - V[c.minus];
      const r = c.internalOhms ?? DEFAULT_INTERNAL_OHMS;
      const i = (c.volts - u) / r;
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
      const conducts = c.kind === "wire" || c.closed;
      return { id: c.id, kind: c.kind, current: conducts ? u / WIRE_OHMS : 0, voltage: u, power: 0 };
    }
    case "led": {
      const { vf, rs, imax } = ledParams(c.color);
      const u = V[c.anode] - V[c.cathode];
      const on = ledOn.get(c.id)!;
      const i = on ? (u - vf) / rs : u * LED_OFF_G;
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i, conducting: on, burnt: i > imax };
    }
  }
}

function terminals(c: Component): Node[] {
  switch (c.kind) {
    case "source":
      return [c.plus, c.minus];
    case "led":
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
