/**
 * Le banc de test du niveau 1 : source, interrupteur, résistance,
 * une à trois LED en série, puis l'ampèremètre qui revient au moins.
 */
import { solve, type Component, type SolveResult } from "./circuit";
import type { LedColor } from "./leds";

export interface BenchConfig {
  volts: number;
  ledColor: LedColor;
  ledCount: 1 | 2 | 3;
  /** null = pont, sans résistance. */
  ohms: number | null;
  reversed: boolean;
  closed: boolean;
}

export interface BenchReading {
  current: number;
  resistorVolts: number;
  resistorPower: number;
  ledVolts: number;
  lit: boolean;
  burnt: boolean;
  overloaded: boolean;
  raw: SolveResult;
}

export function benchNetlist(c: BenchConfig): Component[] {
  const parts: Component[] = [
    { kind: "source", id: "pile", plus: "p", minus: "gnd", volts: c.volts },
    { kind: "switch", id: "inter", a: "p", b: "s1", closed: c.closed },
    c.ohms === null
      ? { kind: "wire", id: "r1", a: "s1", b: "l0" }
      : { kind: "resistor", id: "r1", a: "s1", b: "l0", ohms: c.ohms, maxWatts: 0.25 },
  ];
  for (let k = 1; k <= c.ledCount; k++) {
    const up = `l${k - 1}`;
    const down = `l${k}`;
    parts.push(
      c.reversed
        ? { kind: "led", id: `led${k}`, anode: down, cathode: up, color: c.ledColor }
        : { kind: "led", id: `led${k}`, anode: up, cathode: down, color: c.ledColor },
    );
  }
  parts.push({ kind: "wire", id: "amperemetre", a: `l${c.ledCount}`, b: "gnd" });
  return parts;
}

export function readBench(c: BenchConfig): BenchReading {
  const raw = solve(benchNetlist(c), "gnd");
  const r = raw.components;
  const leds = Array.from({ length: c.ledCount }, (_, k) => r[`led${k + 1}`]);
  const current = Math.max(0, r.amperemetre.current);
  return {
    current,
    resistorVolts: r.r1.voltage,
    resistorPower: r.r1.power,
    ledVolts: raw.voltages.l0 - raw.voltages[`l${c.ledCount}`],
    lit: current >= 0.001 && leds.every((l) => l.conducting),
    burnt: leds.some((l) => l.burnt),
    overloaded: !!r.r1.overloaded,
    raw,
  };
}
