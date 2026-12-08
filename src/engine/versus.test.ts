import { describe, expect, it } from "vitest";
import { BOTS, botBoard, botPlan, canPlay, famillesOf, genererSujet, primeOf, trayOf } from "./versus";
import { boardRig, gradeChallenge } from "./challenge";

const base = new Set(["pile", "resistance", "led", "inter"]);
const tout = new Set([...base, "diode", "zener", "fusible", "buzzer", "ctn", "relais", "pot", "ldr"]);

describe("mode versus", () => {
  it("il faut des résistances et des LED pour jouer", () => {
    expect(canPlay(new Set(["pile"]))).toBe(false);
    expect(genererSujet(new Set(["pile"]), 1)).toBeNull();
    expect(famillesOf(base)).toEqual(["feux", "guirlande"]);
    expect(famillesOf(tout)).toContain("alarme");
  });
  it("chaque sujet tiré a un corrigé qui passe toute la correction", () => {
    for (let seed = 1; seed <= 40; seed++) {
      for (const u of [base, tout]) {
        const s = genererSujet(u, seed)!;
        expect(s, `seed ${seed}`).not.toBeNull();
        const fails = gradeChallenge(s.challenge, boardRig(s.solution)).filter((c) => !c.ok);
        expect(fails.map((c) => c.text), `${s.famille} ${seed}`).toEqual([]);
      }
    }
  });
  it("le sujet n'utilise que les cartes débloquées", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const s = genererSujet(base, seed)!;
      for (const p of s.solution.parts) expect(["wire", "resistor", "led"]).toContain(p.kind);
      expect(s.solution.parts.some((p) => p.role)).toBe(false);
    }
    expect(trayOf(base).extras).toBeUndefined();
  });
  it("le sujet est reproductible par sa graine", () => {
    expect(JSON.stringify(genererSujet(tout, 7))).toBe(JSON.stringify(genererSujet(tout, 7)));
  });
  it("le bot câble tout le corrigé, et l'expert va plus vite que l'apprenti", () => {
    const s = genererSujet(tout, 3)!;
    const plans = BOTS.map((b) => botPlan(s, b, 11));
    for (const p of plans) {
      const end = botBoard(p, 1e9);
      expect(end.done && end.power).toBe(true);
      expect(end.parts.map((x) => x.id).sort()).toEqual(s.solution.parts.map((x) => x.id).sort());
    }
    expect(plans[2].at(-1)!.t).toBeLessThan(plans[0].at(-1)!.t);
    expect(primeOf(s, BOTS[2])).toBeGreaterThan(primeOf(s, BOTS[0]));
  });
});

describe("versus : familles", () => {
  it("l'alarme de chaleur se tire et se corrige quand ses cartes sont là", () => {
    const u = new Set(["pile", "resistance", "led", "diode", "fusible", "buzzer", "ctn", "relais"]);
    for (let seed = 1; seed <= 10; seed++) {
      const s = genererSujet(u, seed, "alarme")!;
      expect(s.famille).toBe("alarme");
      expect(gradeChallenge(s.challenge, boardRig(s.solution)).filter((c) => !c.ok)).toEqual([]);
    }
  });
});
