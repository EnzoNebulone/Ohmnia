import { describe, expect, it } from "vitest";
import { sheetOf, type Pt, type SPart } from "@/engine/schema";
import { gradeConception, type ConceptionMission, type Variant } from "@/engine/conceptions";
import { measure, simulate, type Board, type Part } from "@/engine/breadboard";
import { LiveBench, type ScopeProbes } from "@/engine/live";
import type { Measure, Montage } from "../niveau-1/montages";
import { CONCEPTIONS } from "@/engine/conceptions";
import { MONTAGES } from "../niveau-1/montages";
import { COURS } from "../cours";
import { BOSSES } from ".";
import { capCode, colorCode } from "./niveau-1";
import { BOSS_SOL, BOSS_STEPS, type Step } from "./solutions";

// ——— Schémas ———
const fails = (mi: ConceptionMission, parts: Omit<SPart, "id">[], v: Variant) => {
  const g = gradeConception(mi, sheetOf(parts), v, 1);
  return g.checks.filter((c) => !c.ok).map((c) => c.text);
};

// ——— Établi ———

function play(mo: Montage, steps: Step[]) {
  let board: Board = { parts: mo.start.map((p) => ({ ...p })), power: false, volts: 9, supply: true, gen: mo.gen };
  const log: Measure[] = [];
  const bench = new LiveBench();
  const scope: ScopeProbes = { tip: null, gnd: null };
  let live = null;
  for (const s of steps) {
    if (s.parts) board = { ...board, parts: s.parts(board.parts) };
    if (s.power !== undefined) board = { ...board, power: s.power };
    if (s.scope) [scope.tip, scope.gnd] = s.scope;
    if (s.run) {
      for (let k = 0; k < Math.round(s.run / 0.06); k++) {
        live = bench.tick(board, { scope, span: 0.06, maxSteps: 5000 });
        expect(live.short, `${mo.id} : court-circuit`).toBe(false);
        for (const p of board.parts) expect(live.parts[p.id]?.burnt ?? false, `${mo.id} : ${p.id} détruit`).toBe(false);
      }
      continue;
    }
    const sim = simulate(board);
    expect(sim.short, `${mo.id} : court-circuit`).toBe(false);
    for (const p of board.parts) expect(sim.parts[p.id]?.burnt ?? false, `${mo.id} : ${p.id} grillé`).toBe(false);
    if (s.m) {
      const [mode, red, black] = s.m;
      const r = measure(board, mode, red, black);
      log.push({ mode, red, black, value: r.value, power: board.power });
    }
  }
  return mo.checks({ board, sim: live ?? simulate(board), log, events: bench.events, scope: { ...scope, stats: bench.stats(board) } });
}

describe("les boss", () => {
  it("un boss par section du livre, niveaux 1 à 4", () => {
    for (const lv of [1, 2, 3, 4]) {
      if (!BOSSES.some((b) => b.level === lv)) continue;
      const chs = BOSSES.filter((b) => b.level === lv).map((b) => b.chapter).sort((a, b) => a - b);
      expect(chs, `niveau ${lv}`).toEqual(COURS[lv].chapitres.map((_, i) => i + 1));
    }
  });
  it("tout est inédit : aucun identifiant ni question repris ailleurs", () => {
    const ids = BOSSES.flatMap((b) => [b.mission.id, b.montage.id]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(CONCEPTIONS.some((m) => m.id === id), id).toBe(false);
      expect(MONTAGES.some((m) => m.id === id), id).toBe(false);
    }
    const known = new Set(Object.values(COURS).flatMap((c) => c.quiz.map((q) => q.question)));
    const mine = BOSSES.flatMap((b) => b.quiz.map((q) => q.question));
    expect(new Set(mine).size).toBe(mine.length);
    for (const q of mine) expect(known.has(q), q).toBe(false);
  });
  it("au moins 10 questions par boss, réponses valides", () => {
    for (const b of BOSSES) {
      expect(b.quiz.length, `${b.level}.${b.chapter}`).toBeGreaterThanOrEqual(10);
      for (const q of b.quiz) {
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
        expect(new Set(q.options).size, q.question).toBe(q.options.length);
      }
    }
  });
  it("tout est difficile : schéma et montage", () => {
    for (const b of BOSSES) {
      expect(b.mission.difficulty).toBe("difficile");
      expect(b.montage.difficulty).toBe("difficile");
      expect(b.montage.tips).toEqual([]);
    }
  });
  it.each(BOSSES.map((b) => [b.mission.id, b] as const))("%s : la solution de référence passe pour chaque variante", (id, b) => {
    expect(BOSS_SOL[id], id).toBeDefined();
    b.mission.variants.forEach((v, i) => expect(fails(b.mission, BOSS_SOL[id](v, i), v), `${id} variante ${i}`).toEqual([]));
  });
  it.each(BOSSES.map((b) => [b.montage.id, b] as const))("%s : le montage se réussit", (id, b) => {
    expect(BOSS_STEPS[id], id).toBeDefined();
    const checks = play(b.montage, BOSS_STEPS[id]);
    expect(checks.filter((c) => !c.ok).map((c) => c.label)).toEqual([]);
  });
  it("le montage à vide ne valide rien", () => {
    for (const b of BOSSES) {
      const board: Board = { parts: b.montage.start.map((p) => ({ ...p })), power: false, volts: 9, supply: true, gen: b.montage.gen };
      expect(b.montage.checks({ board, sim: simulate(board), log: [] }).every((c) => c.ok), b.montage.id).toBe(false);
    }
  });
});

describe("les pièges des boss", () => {
  const B = (id: string) => BOSSES.find((b) => b.mission.id === id || b.montage.id === id)!;
  it("codes de marquage", () => {
    expect(colorCode(4700)).toBe("jaune, violet, rouge");
    expect(colorCode(33000)).toBe("orange, orange, orange");
    expect(capCode(1e-8)).toBe("103");
    expect(capCode(4.7e-9)).toBe("472");
  });
  it("le passe-bande sans tampon d'impédance ne passe pas au centre", () => {
    const mi = B("boss-1-7-m").mission, v = mi.variants[0];
    const parts = BOSS_SOL["boss-1-7-m"](v, 0).map((p) => (p.kind === "resistance" && (p.ohms ?? 0) > 5000 ? { ...p, ohms: (p.ohms ?? 0) / 10 } : p.kind === "condensateur" && p.a[0] === 4 ? { ...p, farads: (p.farads ?? 0) * 10 } : p));
    expect(fails(mi, parts, v).join(" ")).toMatch(/Au centre/);
  });
  it("le transfo trop chargé s'effondre", () => {
    const mo = B("boss-1-5-e").montage;
    const R = (id: string, a: string, b: string, ohms: number): Part => ({ id, kind: "resistor", a, b, ohms });
    const bad = play(mo, [{ parts: (ps) => [...ps, R("r", "T+:3", "T-:4", 1000)], scope: ["T+:8", "T-:9"], power: true, run: 0.12 }]);
    expect(bad.filter((c) => !c.ok).map((c) => c.label)).toContain("Crête d'au moins 15 V à l'écran");
  });
  it("le banc de résistances : une seule résistance brûle", () => {
    const mi = B("boss-1-9-m").mission, v = mi.variants[0];
    const pile = (a: Pt, b: Pt) => ({ kind: "pile" as const, a, b });
    const w = (a: Pt, b: Pt) => ({ kind: "fil" as const, a, b });
    const parts = [pile([0, 2], [0, 6]), w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [2, 0]), { kind: "resistance" as const, a: [2, 0] as Pt, b: [2, 2] as Pt, ohms: 47 }, { kind: "resistance" as const, a: [2, 2] as Pt, b: [2, 4] as Pt, ohms: 47 }, w([2, 4], [2, 8]), w([0, 8], [2, 8])];
    expect(fails(mi, parts, v).join(" ")).toMatch(/brûlerait|chauffe/);
  });
  it("polarisation fixe : le point de repos suit le β", () => {
    const mi = B("boss-2-5-m").mission, v = mi.variants[0];
    const w = (a: Pt, b: Pt) => ({ kind: "fil" as const, a, b });
    const r = (a: Pt, b: Pt, ohms: number) => ({ kind: "resistance" as const, a, b, ohms });
    const parts = [{ kind: "pile" as const, a: [0, 2] as Pt, b: [0, 6] as Pt }, w([0, 0], [0, 2]), w([0, 6], [0, 8]), w([0, 0], [14, 0]), w([0, 8], [14, 8]),
      r([2, 0], [2, 4], 1000000), w([2, 4], [5, 4]), { kind: "npn" as const, a: [5, 4] as Pt, b: [6, 4] as Pt, pos: 0 as const }, r([6, 0], [6, 3], 3300), w([6, 5], [6, 8])];
    expect(fails(mi, parts, v).join(" ")).toMatch(/β = 300/);
  });
  it("trop de gain : le sinus s'écrase sur la limite de courant", () => {
    const mi = B("boss-4-4-m").mission, v = mi.variants[0];
    const parts = BOSS_SOL["boss-4-4-m"](v, 0).map((p) => (p.kind === "resistance" && p.ohms === 82000 ? { ...p, ohms: 150000 } : p));
    expect(fails(mi, parts, v).join(" ")).toMatch(/déformé/);
  });
  it("la LED sans limiteur grille", () => {
    const mo = B("boss-2-6-e").montage;
    const steps: Step[] = [{ parts: (ps) => [...ps, { id: "q1", kind: "transistor", a: "a10", b: "a12", bjt: "npn" }, { id: "d", kind: "led", a: "T+:13", b: "b12", color: "rouge" },
      { id: "rb", kind: "resistor", a: "T+:9", b: "b11", ohms: 1000 }, { id: "rs", kind: "resistor", a: "b10", b: "T-:9", ohms: 33 }], power: true }];
    let board: Board = { parts: [], power: false, volts: 9, supply: true };
    for (const st of steps) board = { ...board, parts: st.parts!(board.parts), power: true };
    const sim = simulate(board);
    expect(Object.values(sim.parts).some((p) => p.burnt), "la LED doit griller").toBe(true);
    void mo;
  });
});
