import { describe, expect, it } from "vitest";
import { genererMatch, poidsEpreuves, tacheFaite } from "./epreuves";
import { botBoard, botPlan, botProgress, genererBot, signature } from "./versus";
import { boardRig, gradeChallenge } from "./challenge";
import { measure, stripOf, type Board } from "./breadboard";

const tout = new Set(["pile", "resistance", "led", "inter", "diode", "zener", "fusible", "buzzer", "ctn", "relais", "pot", "ldr"]);
const base = new Set(["pile", "resistance", "led"]);
const ok = (s: { challenge: Parameters<typeof gradeChallenge>[0] }, b: Board) => gradeChallenge(s.challenge, boardRig(b)).every((c) => c.ok);
const nonFil = (b: Board) => b.parts.filter((p) => p.kind !== "wire").length;

describe("épreuves du versus", () => {
  it("dépannage : la plaque livrée rate la fiche, le corrigé la passe, et le bot répare tout", () => {
    for (let seed = 1; seed <= 25; seed++) for (const diff of [0, 0.5, 1]) {
      const s = genererMatch(tout, seed, { diff, epreuve: "depannage" })!;
      expect(s.epreuve, `seed ${seed}`).toBe("depannage");
      expect(ok(s, { ...s.solution, parts: s.start! })).toBe(false);
      expect(ok(s, s.solution)).toBe(true);
      const plan = botPlan(s, genererBot(seed, 900), seed);
      const end = botBoard(plan, 1e9);
      expect(end.parts.map((p) => p.id).sort()).toEqual(s.solution.parts.map((p) => p.id).sort());
      expect(botProgress(plan, 1e9).fait).toBe(botProgress(plan, 1e9).total);
    }
  });
  it("mesure : chaque relevé est faisable au multimètre sur la plaque livrée", () => {
    let n = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const s = genererMatch(base, seed, { diff: 0.6, epreuve: "mesure" })!;
      if (s.epreuve !== "mesure") continue;
      n++;
      expect(s.taches!.length).toBeGreaterThanOrEqual(2);
      const on: Board = { ...s.solution, parts: s.start!, power: true, volts: 9 };
      for (const t of s.taches!) {
        if (t.mode === "A") { expect(t.attendu).toBeGreaterThan(1); continue; }
        // Une sonde sur chaque bande : on prend un trou libre ou non, seule la bande compte.
        const hole = (strip: string) => s.start!.flatMap((p) => [p.a, p.b]).find((h) => stripOf(h) === strip)!;
        const board = t.mode === "V" ? on : { ...on, power: false };
        const m = measure(board, t.mode, hole(t.strips[0]), hole(t.strips[1]));
        expect(tacheFaite(t, { mode: t.mode, red: hole(t.strips[0]), black: hole(t.strips[1]), value: m.value, power: board.power }), `${t.texte} ${m.display} vs ${t.attendu}`).toBe(true);
      }
      expect(botPlan(s, genererBot(1, 0), 1).filter((x) => x.kind === "mesure").length).toBe(s.taches!.length);
    }
    expect(n).toBeGreaterThan(15);
  });
  it("optimisation : la version livrée consomme trop, le corrigé tient le budget et le plafond de pièces", () => {
    let n = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const s = genererMatch(tout, seed, { diff: 0.7, epreuve: "optimisation" })!;
      if (s.epreuve !== "optimisation") continue;
      n++;
      const start: Board = { ...s.solution, parts: s.start! };
      expect(ok(s, start)).toBe(false);
      expect(nonFil(start)).toBeGreaterThan(s.maxParts!);
      expect(ok(s, s.solution)).toBe(true);
      expect(nonFil(s.solution)).toBeLessThanOrEqual(s.maxParts!);
      expect(botBoard(botPlan(s, genererBot(2, 600), 2), 1e9).parts.map((p) => p.id).sort()).toEqual(s.solution.parts.map((p) => p.id).sort());
    }
    expect(n).toBeGreaterThan(15);
  });
  it("le tirage varie les épreuves, et plus encore en haut du classement", () => {
    const compte = (diff: number) => { const c: Record<string, number> = {}; for (let seed = 1; seed <= 80; seed++) { const e = genererMatch(tout, seed * 31, { diff })!.epreuve!; c[e] = (c[e] ?? 0) + 1; } return c; };
    const bas = compte(0), haut = compte(1);
    expect(Object.keys(haut).length).toBe(4);
    expect(haut.cablage ?? 0).toBeLessThan(bas.cablage ?? 0);
    expect(poidsEpreuves(1).optimisation).toBeGreaterThan(poidsEpreuves(0).optimisation);
    const vus: string[] = [];
    for (let seed = 1; seed <= 30; seed++) vus.push(signature(genererMatch(tout, seed * 101, { diff: 0.5, avoid: vus })!));
    expect(new Set(vus).size).toBe(30);
  });
  it("les sujets « signaux » se dépannent, mais ne se mesurent pas à l'arrêt", () => {
    const u = new Set(["pile", "resistance", "led", "diode", "condensateur", "inter", "gbf", "ecouteur"]);
    let dep = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const s = genererMatch(u, seed, { epreuve: "depannage", famille: "minuterie", diff: 0.5 })!;
      if (s.epreuve === "depannage") {
        dep++;
        const start: Board = { ...s.solution, parts: s.start! };
        expect(gradeChallenge(s.challenge, boardRig(start)).some((c) => !c.ok)).toBe(true);
        expect(gradeChallenge(s.challenge, boardRig(s.solution)).every((c) => c.ok)).toBe(true);
      }
      expect(genererMatch(u, seed, { epreuve: "mesure", famille: "ecoute" })!.epreuve).toBe("cablage");
    }
    expect(dep).toBeGreaterThan(3);
  });
});
