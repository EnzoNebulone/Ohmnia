import { describe, expect, it } from "vitest";
import { MONTAGES, type Measure } from "./montages";
import { measure, simulate, type Board, type MeterMode, type Part } from "@/engine/breadboard";

type Step = { parts?: (ps: Part[]) => Part[]; power?: boolean; m?: [MeterMode, string, string] };
const W = (id: string, a: string, b: string): Part => ({ id, kind: "wire", a, b, wire: "#d33" });
const R = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: "resistor", a, b, ohms });
const L = (id: string, a: string, b: string, color: Part["color"]): Part => ({ id, kind: "led", a, b, color });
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
  "blanches-serie": [{ parts: add(W("w1", "T+:2", "a2"), R("r", "b2", "b7", 220), L("d1", "c7", "c11", "blanc"), L("d2", "d11", "d15", "blanc"), W("w2", "e15", "T-:15")), power: true }],
};

function play(id: string) {
  const mo = MONTAGES.find((x) => x.id === id)!;
  let board: Board = { parts: mo.start.map((p) => ({ ...p })), power: false, volts: 9, supply: true };
  const log: Measure[] = [];
  for (const s of SOLUTIONS[id]) {
    if (s.parts) board = { ...board, parts: s.parts(board.parts) };
    if (s.power !== undefined) board = { ...board, power: s.power };
    const sim = simulate(board);
    expect(sim.short, `${id} : court-circuit`).toBe(false);
    for (const p of board.parts) expect(sim.parts[p.id]?.burnt ?? false, `${id} : ${p.id} grillée`).toBe(false);
    if (s.m) {
      const [mode, red, black] = s.m;
      const r = measure(board, mode, red, black);
      log.push({ mode, red, black, value: r.value, power: board.power });
    }
  }
  return mo.checks({ board, sim: simulate(board), log });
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
});
