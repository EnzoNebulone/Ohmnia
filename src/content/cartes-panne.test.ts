import { describe, expect, it } from "vitest";
import { MONTAGES, type Measure, type Montage } from "./niveau-1/montages";
import { measure, neuve, simulate, type Board, type Part } from "@/engine/breadboard";
import { LiveBench, type ScopeProbes } from "@/engine/live";
import { SOLUTIONS } from "./corrections/montages";
import { CARTES_1, CARTES_2, CARTES_3, CARTES_4 } from "./cartes-panne";
import { SECTIONS_OF } from "@/lib/parcours";

const CARTES = [...CARTES_1, ...CARTES_2, ...CARTES_3, ...CARTES_4];

/** Rejoue la correction d'une carte sur une plaque donnée, sans l'étape qui change les pièces : les contrôles ratés. */
function rate(mo: Montage, parts: Part[]): string[] {
  let board: Board = { parts: parts.map((p) => ({ ...p })), power: false, volts: 9, supply: true, gen: mo.gen, pileOhms: mo.pileOhms };
  const log: Measure[] = [];
  const bench = new LiveBench();
  const scope: ScopeProbes = { tip: null, gnd: null };
  let live = null;
  for (const s of SOLUTIONS[mo.id]) {
    if (s.power !== undefined) board = { ...board, power: s.power };
    if (s.scope) [scope.tip, scope.gnd] = s.scope;
    if (s.run) { for (let k = 0; k < Math.round(s.run / 0.06); k++) live = bench.tick(board, { scope, span: 0.06, maxSteps: 5000 }); continue; }
    if (s.m) { const [mode, red, black] = s.m; log.push({ mode, red, black, value: measure(board, mode, red, black).value, power: board.power }); }
  }
  return mo.checks({ board, sim: live ?? simulate(board), log, events: bench.events, scope: { ...scope, stats: bench.stats(board) } }).filter((c) => !c.ok).map((c) => c.label);
}

describe("cartes en panne", () => {
  it("chaque carte est au parcours, dans la section de contrôle de son niveau", () => {
    for (const c of CARTES) {
      const mo = MONTAGES.find((m) => m.id === c.id)!;
      expect(mo, c.id).toBeDefined();
      const sec = SECTIONS_OF[mo.level ?? 1].find((s) => s.montages.includes(c.id));
      expect(sec?.ch, c.id).toBe(10);
    }
  });
  it("les pièces fautives ont l'air saines : mêmes trous, même valeur que la plaque réussie", () => {
    for (const c of CARTES) {
      const mo = MONTAGES.find((m) => m.id === c.id)!;
      const fautives = mo.start.filter((p) => p.panne);
      expect(fautives.length, c.id).toBe(c.pannes.length);
      for (const p of fautives) expect({ ...neuve(p) }, `${c.id} ${p.id}`).toEqual(Object.fromEntries(Object.entries(p).filter(([k]) => k !== "panne")));
    }
  });
  it.each(CARTES.map((c) => c.id))("%s : la carte livrée rate la fiche, et chaque panne seule aussi", (id) => {
    const mo = MONTAGES.find((m) => m.id === id)!;
    expect(rate(mo, mo.start), `${id} livrée`).not.toEqual([]);
    for (const p of mo.start.filter((x) => x.panne)) {
      const seule = mo.start.map((x) => (x.panne && x.id !== p.id ? neuve(x) : x));
      expect(rate(mo, seule), `${id} : ${p.id} (${p.panne}) seule`).not.toEqual([]);
    }
    expect(rate(mo, mo.start.map((x) => (x.panne ? neuve(x) : x))), `${id} réparée`).toEqual([]);
  });
});
