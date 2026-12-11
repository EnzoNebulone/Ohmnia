import { describe, expect, it } from "vitest";
import { MONTAGES, type Measure } from "./montages";
import { measure, simulate, type Board, type MeterMode, type Part } from "@/engine/breadboard";
import { LiveBench, type ScopeProbes } from "@/engine/live";
import { colorBands } from "@/engine/e12";
import { Step, W, R, L, C, D, Q, QM, POT, SW, INV, LP, MOT, FU, F, U, add, del, SOLUTIONS } from "@/content/corrections/montages";

function play(id: string) {
  const mo = MONTAGES.find((x) => x.id === id)!;
  let board: Board = { parts: mo.start.map((p) => ({ ...p })), power: false, volts: 9, supply: true, gen: mo.gen, pileOhms: mo.pileOhms };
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
  it("chaque résistance du bac ou de la plaque de départ a ses anneaux (sinon la page ne se dessine pas)", () => {
    for (const m of MONTAGES) for (const ohms of [...(Array.isArray(m.tray.resistors) ? m.tray.resistors : []), ...m.start.filter((p) => p.kind === "resistor" && !p.role && p.ohms).map((p) => p.ohms!)]) expect(() => colorBands(ohms), `${m.id} : ${ohms} Ω`).not.toThrow();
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
  it("pièges du relais sur l'établi", () => {
    const fail = (id: string, parts: Part[]) => {
      const mo = MONTAGES.find((x) => x.id === id)!;
      const board: Board = { parts, power: true, volts: 9, supply: true };
      return mo.checks({ board, sim: simulate(board), log: [] }).filter((c) => !c.ok).map((c) => c.label);
    };
    const k = (rating: number): Part => ({ id: "k", kind: "relay", a: "e10", b: "f10", rating });
    const bz: Part = { id: "bz", kind: "resistor", role: "buzzer", a: "j13", b: "T-:13" };
    const cmd = [W("w2", "T-:3", "j10"), W("w3", "T+:4", "a13"), bz];
    // Sans diode de roue libre, ou avec un relais 24 V qui ne colle pas.
    expect(fail("relais-etabli", [k(9), W("w1", "T+:2", "a10"), ...cmd])).toEqual(["Diode de roue libre aux bornes de la bobine, cathode côté +"]);
    expect(fail("relais-etabli", [k(24), W("w1", "T+:2", "a10"), D("d", "h10", "c10"), ...cmd])).toContain("Le relais colle sous tension");
    // Buzzer branché directement sur la pile : il sonne, mais pas par le contact.
    expect(fail("relais-etabli", [k(9), W("w1", "T+:2", "a10"), D("d", "h10", "c10"), W("w2", "T-:3", "j10"), { ...bz, a: "T+:13" }])).toContain("Le buzzer sonne par le contact du relais");
    // Alarme : une CTN de 10 kΩ ne fait jamais coller le relais ; sans CTN, il colle déjà à 25 °C.
    const ctn = (ohms: number): Part => ({ id: "t", kind: "resistor", role: "ctn", ohms, a: "T+:2", b: "a10" });
    expect(fail("alarme-chaud-etabli", [k(9), ctn(10000), D("d", "h10", "c10"), ...cmd])).toContain("À 60 °C, le relais colle et le buzzer sonne");
    expect(fail("alarme-chaud-etabli", [k(9), W("w1", "T+:2", "a10"), D("d", "h10", "c10"), ...cmd])).toContain("À 25 °C, l'alarme se tait");
  });
  it("pièges des AOP sur l'établi", () => {
    const pw = [W("vp", "j10", "T+:10"), W("vn", "a13", "T-:13")];
    // Un MCP6002 (6 V au plus) sur la pile 9 V claque ; un LM358 alimenté à l'envers aussi.
    expect(simulate({ parts: [U("u", 10, "mcp6002"), ...pw], power: true, volts: 9, supply: true }).parts.u.burnt).toBe(true);
    expect(simulate({ parts: [U("u", 10), W("vp", "j10", "T-:10"), W("vn", "a13", "T+:13")], power: true, volts: 9, supply: true }).parts.u.burnt).toBe(true);
    // Oscillateur sans réaction positive : la LED ne clignote pas.
    SOLUTIONS.__osc = [{ parts: add(U("u", 10), ...pw, R("ra", "T+:14", "a12", 100000), R("rb", "b12", "T-:15", 100000), R("rt", "d10", "d11", 100000), C("c", "c11", "T-:11", 10e-6), R("rl", "a10", "a5", 1000), L("d", "b5", "T-:4", "vert")), power: true, run: 6 }];
    MONTAGES.push({ ...MONTAGES.find((x) => x.id === "o-m-oscillateur")!, id: "__osc" });
    try { expect(play("__osc").filter((c) => !c.ok).map((c) => c.label)).toContain("Au moins trois éclats de la LED"); } finally { MONTAGES.pop(); delete SOLUTIONS.__osc; }
    // Trop de gain : la sortie colle au plafond.
    SOLUTIONS.__dyn = [{ parts: add(U("u", 10), ...pw, R("r1", "T+:14", "a12", 47000), R("r2", "b12", "T-:15", 3300), R("rf", "a10", "a11", 220000), R("rg", "b11", "T-:8", 10000)), power: true, m: ["V", "c10", "T-:20"] }];
    MONTAGES.push({ ...MONTAGES.find((x) => x.id === "o-m-dynamique")!, id: "__dyn" });
    try { expect(play("__dyn").filter((c) => !c.ok).map((c) => c.label)).toContain("AOP en zone linéaire (entrées égales, pas d'écrêtage)"); } finally { MONTAGES.pop(); delete SOLUTIONS.__dyn; }
  });
  it("un électrolytique à l'envers éclate", () => {
    const board: Board = { parts: [C("c", "T-:3", "T+:4", 1000e-6)], power: true, volts: 9, supply: true };
    const bench = new LiveBench();
    const s = bench.tick(board);
    expect(s.parts.c.burnt).toBe(true);
  });
});
