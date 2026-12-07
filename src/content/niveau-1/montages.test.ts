import { describe, expect, it } from "vitest";
import { MONTAGES, type Measure } from "./montages";
import { measure, simulate, type Board, type MeterMode, type Part } from "@/engine/breadboard";
import { LiveBench, type ScopeProbes } from "@/engine/live";

type Step = { parts?: (ps: Part[]) => Part[]; power?: boolean; m?: [MeterMode, string, string]; scope?: [string, string]; run?: number };
const W = (id: string, a: string, b: string): Part => ({ id, kind: "wire", a, b, wire: "#d33" });
const R = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: "resistor", a, b, ohms });
const L = (id: string, a: string, b: string, color: Part["color"]): Part => ({ id, kind: "led", a, b, color });
const C = (id: string, a: string, b: string, farads: number): Part => ({ id, kind: "capacitor", a, b, farads });
const D = (id: string, a: string, b: string): Part => ({ id, kind: "diode", a, b });
const Q = (id: string, e: string, c: string, bjt: "npn" | "pnp" = "npn"): Part => ({ id, kind: "transistor", a: e, b: c, bjt });
const F = (id: string, s: string, d: string, fet: "nmos" | "pmos" | "njfet"): Part => ({ id, kind: "transistor", a: s, b: d, fet });
const add = (...x: Part[]) => (ps: Part[]) => [...ps, ...x];
const del = (...ids: string[]) => (ps: Part[]) => ps.filter((p) => !ids.includes(p.id));

/** Une façon de réussir chaque montage, pas à pas : pièces, alimentation, mesures. */
const SOLUTIONS: Record<string, Step[]> = {
  "premiere-led": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 470), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11")), power: true }, { m: ["V", "e7", "e11"] }],
  "mesure-pile": [{ power: true, m: ["V", "T+:2", "T-:2"] }, { m: ["V", "T-:3", "T+:3"] }],
  "led-verte": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 680), L("d", "c7", "c11", "vert"), W("w2", "d11", "T-:11")), power: true }],
  "led-bleue": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 330), L("d", "c7", "c11", "bleu"), W("w2", "d11", "T-:11")), power: true }],
  ohmmetre: [{ m: ["ohm", "a4", "a9"] }, { m: ["ohm", "j14", "j20"] }],
  courant: [{ power: true, parts: del("s4") }, { m: ["A", "e12", "T-:14"] }],
  diviseur: [{ parts: add(W("w1", "T+:2", "a2"), R("r1", "b2", "b8", 2200), R("r2", "c8", "c14", 1000), W("w2", "d14", "T-:14")), power: true }, { m: ["V", "e8", "T-:15"] }],
  "deux-serie": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 470), L("d1", "c7", "c11", "rouge"), L("d2", "d11", "d15", "rouge"), W("w2", "e15", "T-:15")), power: true }],
  parallele: [{ parts: add(W("w1", "T+:2", "a2"), R("r1", "b2", "b7", 680), L("d1", "c7", "c11", "rouge"), W("w2", "d11", "T-:11"), W("w3", "T+:14", "a14"), R("r2", "b14", "b19", 680), L("d2", "c19", "c23", "jaune"), W("w4", "d23", "T-:23")), power: true }],
  mailles: [{ power: true, m: ["V", "T+:2", "T-:2"] }, { m: ["V", "e4", "e9"] }, { m: ["V", "e9", "e13"] }],
  "rails-bas": [{ parts: add(W("w1", "T+:1", "B+:1"), W("w2", "T-:2", "B-:2"), W("w3", "B+:8", "j8"), R("r", "i8", "i13", 470), L("d", "h13", "h17", "rouge"), W("w4", "g17", "B-:17")), power: true, m: ["V", "B+:4", "B-:4"] }],
  panne: [{ power: true, m: ["V", "e19", "T-:2"] }, { m: ["V", "e23", "T-:2"] }, { parts: (ps) => ps.map((p) => (p.id === "p6" ? { ...p, b: "b24" } : p)) }],
  noeuds: [{ power: true, parts: del("n1") }, { m: ["A", "T+:3", "e2"] }, { parts: (ps) => [...del("n4")(ps), W("n1", "T+:2", "a2")] }, { m: ["A", "e11", "T-:10"] }, { parts: add(W("n4", "d11", "T-:11")) }],
  "led-inversee": [{ power: true, m: ["V", "e8", "T-:2"] }, { m: ["V", "e13", "e17"] }, { parts: (ps) => [...del("i3")(ps), L("i3b", "c13", "c17", "rouge")] }],
  "resistance-court": [{ m: ["ohm", "e3", "e9"] }, { parts: del("c3") }, { power: true }],
  "trois-led": [{ parts: add(...(["rouge", "jaune", "vert"] as const).flatMap((c, k) => [W(`w${k}`, `T+:${3 + 8 * k}`, `a${2 + 8 * k}`), R(`r${k}`, `b${2 + 8 * k}`, `b${6 + 8 * k}`, 1000), L(`d${k}`, `c${6 + 8 * k}`, `c${8 + 8 * k}`, c), W(`x${k}`, `d${8 + 8 * k}`, `T-:${9 + 8 * k}`)])), power: true }],
  "code-couleur": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 680), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11")), power: true }],
  "gbf-oscillo": [{ parts: add(R("r", "T+:3", "T-:4", 1000)), scope: ["T+:8", "T-:9"], power: true, run: 0.12 }],
  "led-clignote": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 470), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11")), power: true, run: 2.2 }],
  "condo-remanence": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 1000), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11"), C("c", "T+:14", "T-:15", 1000e-6)), power: true, run: 1 }, { power: false, run: 0.5 }],
  "rc-oscillo": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b8", 10000), C("c", "c8", "T-:9", 100e-6)), scope: ["d8", "T-:20"] }, { power: true, run: 3 }],
  "redresseur-oscillo": [{ parts: add(D("d", "T+:2", "a5"), C("c", "b5", "T-:5", 1000e-6), R("r", "c5", "T-:7", 1000)), scope: ["d5", "T-:20"], power: true, run: 0.5 }],
  "passe-bas-oscillo": [{ parts: add(R("r", "T+:2", "a8", 4700), C("c", "b8", "T-:8", 470e-9)), scope: ["c8", "T-:20"], power: true, run: 0.12 }],
  // Niveau 2 · transistors bipolaires.
  "b-m-inter": [{ parts: add(Q("q", "a10", "a12"), W("e", "b10", "T-:10"), R("rb", "T+:15", "b11", 4700), W("w1", "T+:2", "a2"), R("rc", "b2", "b7", 470), L("d", "c7", "d12", "rouge")), power: true, m: ["V", "e12", "e10"] }],
  "b-m-beta": [{ power: true, parts: del("wb") }, { m: ["A", "T+:15", "c15"] }, { parts: add(W("wb", "T+:15", "a15")) }, { parts: del("wc") }, { m: ["A", "T+:2", "c2"] }, { parts: add(W("wc", "T+:2", "a2")) }],
  "b-m-suiveur": [{ parts: add(Q("q", "a10", "a12"), R("r1", "T+:15", "b11", 10000), R("r2", "c11", "T-:16", 4700), W("c", "b12", "T+:11"), R("re", "c10", "T-:9", 1000)), power: true, m: ["V", "e11", "T-:20"] }, { m: ["V", "e10", "T-:20"] }],
  "b-m-source": [{ parts: add(Q("q", "a10", "a12"), R("r1", "T+:15", "b11", 4700), R("r2", "c11", "T-:16", 2200), R("re", "b10", "T-:9", 220), L("d", "c7", "d12", "rouge")), power: true, m: ["A", "T+:7", "b7"] }, { parts: add(W("w", "T+:7", "a7")) }],
  "b-m-darlington": [{ parts: add(Q("q1", "a10", "a12"), Q("q2", "a14", "a16"), W("eb", "b10", "b15"), W("cc", "b12", "b16"), R("rb", "T+:13", "c11", 470000), W("w1", "T+:2", "a2"), R("rc", "b2", "b7", 470), L("d", "c7", "c16", "rouge"), W("e", "b14", "T-:14")), power: true }],
  "f-m-inter": [{ parts: add(F("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), R("rg", "T+:15", "b11", 10000), R("rp", "c11", "T-:16", 100000), W("w1", "T+:2", "a2"), R("rd", "b2", "b7", 470), L("d", "c7", "d12", "rouge")), power: true, m: ["V", "e12", "e10"] }],
  "f-m-idss": [{ parts: add(F("q", "a10", "a12", "njfet"), W("gs", "b10", "b11"), W("s", "c10", "T-:10")), power: true, m: ["A", "T+:13", "b12"] }],
  "f-m-pluie": [{ parts: add(F("q", "a10", "a12", "nmos"), W("s", "b10", "T-:10"), R("eau", "T+:15", "b11", 1e6), R("rp", "c11", "T-:16", 1e7), W("w1", "T+:2", "a2"), R("rd", "b2", "b7", 470), L("d", "c7", "d12", "bleu")), power: true, m: ["V", "e11", "T-:20"] },
    { parts: del("eau") }, { m: ["V", "e11", "T-:20"] }, { parts: add(R("eau", "T+:15", "b11", 1e6)) }],
  "f-m-suiveur": [{ parts: add(F("q", "a10", "a12", "nmos"), R("r1", "T+:15", "b11", 100000), R("r2", "c11", "T-:16", 100000), W("d", "b12", "T+:11"), R("rs", "c10", "T-:9", 1000)), power: true, m: ["V", "e11", "T-:20"] }, { m: ["V", "e10", "T-:20"] }],
  "f-m-high": [{ parts: add(F("q", "a10", "a12", "pmos"), W("s", "b10", "T+:10"), R("ru", "T+:13", "b11", 100000), W("g", "c11", "T-:11"), R("rd", "b12", "b17", 470), L("d", "c17", "c21", "vert"), W("k", "d21", "T-:21")), power: true, m: ["V", "e10", "e12"] }],
  "f-m-bandeau": [{ parts: add(F("q", "a10", "a12", "nmos"), R("rg", "T+:15", "b11", 10000), R("rp", "c11", "T-:16", 100000),
    R("r1", "T+:2", "a2", 330), L("d1", "b2", "b12", "rouge"), R("r2", "T+:3", "a3", 330), L("d2", "b3", "c12", "jaune"), R("r3", "T+:4", "a4", 330), L("d3", "b4", "d12", "vert")), power: true, m: ["A", "b10", "T-:10"] },
    { parts: add(W("s", "b10", "T-:10")) }],
  "f-m-jfet-led": [{ parts: add(F("q", "a10", "a12", "njfet"), R("rs", "b10", "T-:10", 330), W("g", "b11", "T-:11"), L("d", "b15", "c12", "rouge")), power: true, m: ["A", "T+:15", "a15"] }, { parts: add(W("w", "T+:15", "a15")) }],
  "f-m-cmos": [{ parts: add(F("p", "a10", "a12", "pmos"), F("q", "a14", "a16", "nmos"), W("sp", "b10", "T+:10"), W("sn", "b14", "T-:14"), W("dd", "b12", "b16"), W("gg", "b11", "b15"), W("in", "c11", "T-:11"),
    R("ro", "c16", "c20", 1000), L("d", "d20", "d23", "vert"), W("k", "e23", "T-:23")), power: true, m: ["V", "e12", "T-:20"] },
    { parts: (ps) => [...del("in")(ps), W("in", "c11", "T+:13")] }, { m: ["V", "e12", "T-:20"] }],
  "b-m-miroir": [{ parts: add(Q("q1", "a10", "a12"), Q("q2", "a14", "a16"), W("bc", "b11", "b12"), W("bb", "c11", "b15"), W("e1", "c10", "T-:10"), W("e2", "b14", "T-:14"), R("rp", "T+:13", "c12", 820), W("w", "T+:17", "a17"), L("d", "b17", "c16", "rouge")), power: true }],
  "blanches-serie": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 220), L("d1", "c7", "c11", "blanc"), L("d2", "d11", "d15", "blanc"), W("w2", "e15", "T-:15")), power: true }],
};

function play(id: string) {
  const mo = MONTAGES.find((x) => x.id === id)!;
  let board: Board = { parts: mo.start.map((p) => ({ ...p })), power: false, volts: 9, supply: true, gen: mo.gen };
  const log: Measure[] = [];
  const bench = new LiveBench();
  const scope: ScopeProbes = { tip: null, gnd: null };
  let live = null;
  for (const s of SOLUTIONS[id]) {
    if (s.parts) board = { ...board, parts: s.parts(board.parts) };
    if (s.power !== undefined) board = { ...board, power: s.power };
    if (s.scope) [scope.tip, scope.gnd] = s.scope;
    if (s.run) {
      for (let k = 0; k < Math.round(s.run / 0.06); k++) {
        live = bench.tick(board, { scope, span: 0.06, maxSteps: 5000 });
        expect(live.short, `${id} : court-circuit`).toBe(false);
        for (const p of board.parts) expect(live.parts[p.id]?.burnt ?? false, `${id} : ${p.id} détruit`).toBe(false);
      }
      continue;
    }
    const sim = simulate(board);
    expect(sim.short, `${id} : court-circuit`).toBe(false);
    for (const p of board.parts) expect(sim.parts[p.id]?.burnt ?? false, `${id} : ${p.id} grillée`).toBe(false);
    if (s.m) {
      const [mode, red, black] = s.m;
      const r = measure(board, mode, red, black);
      log.push({ mode, red, black, value: r.value, power: board.power });
    }
  }
  return mo.checks({ board, sim: live ?? simulate(board), log, events: bench.events, scope: { ...scope, stats: bench.stats(board) } });
}

describe("montages de l'établi", () => {
  it("chaque montage a une difficulté et une solution", () => {
    expect(MONTAGES.length).toBeGreaterThanOrEqual(15);
    for (const m of MONTAGES) {
      expect(["facile", "moyen", "difficile"]).toContain(m.difficulty);
      expect(SOLUTIONS[m.id], m.id).toBeDefined();
    }
    expect(new Set(MONTAGES.map((m) => m.id)).size).toBe(MONTAGES.length);
  });
  it.each(MONTAGES.map((m) => m.id))("%s se réussit", (id) => {
    const checks = play(id);
    expect(checks.filter((c) => !c.ok).map((c) => c.label)).toEqual([]);
  });
  it("le montage à vide ne valide rien", () => {
    for (const m of MONTAGES) {
      const board: Board = { parts: m.start.map((p) => ({ ...p })), power: false, volts: 9, supply: true };
      expect(m.checks({ board, sim: simulate(board), log: [] }).every((c) => c.ok), m.id).toBe(false);
    }
  });
  it("erreurs typiques sur l'établi dans le temps", () => {
    const failing = (id: string, steps: Step[]) => {
      SOLUTIONS[`__${id}`] = steps;
      const mo = MONTAGES.find((x) => x.id === id)!;
      MONTAGES.push({ ...mo, id: `__${id}` });
      try { return play(`__${id}`).filter((c) => !c.ok).map((c) => c.label); } finally { MONTAGES.pop(); delete SOLUTIONS[`__${id}`]; }
    };
    // Lissage trop faible : 100 µF laisse 2 V d'ondulation.
    expect(failing("redresseur-oscillo", [{ parts: add(D("d", "T+:2", "a5"), C("c", "b5", "T-:5", 100e-6), R("r", "c5", "T-:7", 1000)), scope: ["d5", "T-:20"], power: true, run: 0.5 }])).toContain("Ondulation sous 1 V");
    // Sans condensateur, la LED s'éteint net.
    expect(failing("condo-remanence", [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 1000), L("d", "c7", "c11", "rouge"), W("w2", "d11", "T-:11")), power: true, run: 0.3 }, { power: false, run: 0.3 }])).toContain("Elle reste allumée après la coupure");
    // Constante de temps trop courte : la charge est instantanée à l'écran.
    expect(failing("rc-oscillo", [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b8", 1000), C("c", "c8", "T-:9", 10e-6)), scope: ["d8", "T-:20"] }, { power: true, run: 1 }])).toContain("Courbe de charge vue à l'écran");
  });
  it("un électrolytique à l'envers éclate", () => {
    const board: Board = { parts: [C("c", "T-:3", "T+:4", 1000e-6)], power: true, volts: 9, supply: true };
    const bench = new LiveBench();
    const s = bench.tick(board);
    expect(s.parts.c.burnt).toBe(true);
  });
});
