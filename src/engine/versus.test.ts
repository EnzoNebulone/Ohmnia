import { describe, expect, it } from "vitest";
import { botBoard, botPlan, canPlay, famillesOf, genererBot, genererSujet, primeOf, signature, trayOf } from "./versus";
import { ITEM } from "@/content/boutique";
import { boardRig, gradeChallenge } from "./challenge";

const base = new Set(["pile", "resistance", "led", "inter"]);
const tout = new Set([...base, "diode", "zener", "fusible", "buzzer", "ctn", "relais", "pot", "ldr"]);

describe("mode versus", () => {
  it("il faut des résistances et des LED pour jouer", () => {
    expect(canPlay(new Set(["pile"]))).toBe(false);
    expect(genererSujet(new Set(["pile"]), 1)).toBeNull();
    expect(famillesOf(base)).toEqual(["feux", "guirlande"]);
    expect(famillesOf(base, 0.8)).toContain("pupitre");
    expect(famillesOf(tout)).toContain("alarme");
  });
  it("chaque sujet tiré a un corrigé qui passe toute la correction, à tous les rangs", () => {
    for (let seed = 1; seed <= 40; seed++) {
      for (const u of [base, tout]) for (const diff of [0, 0.5, 1]) {
        const s = genererSujet(u, seed, { diff })!;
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
  it("le bot câble tout le corrigé, et un bot haut classé va plus vite", () => {
    const s = genererSujet(tout, 3)!;
    const bots = [genererBot(5, 0), genererBot(5, 900), genererBot(5, 2100)];
    const plans = bots.map((b) => botPlan(s, b, 11));
    for (const p of plans) {
      const end = botBoard(p, 1e9);
      expect(end.done && end.power).toBe(true);
      expect(end.parts.map((x) => x.id).sort()).toEqual(s.solution.parts.map((x) => x.id).sort());
    }
    expect(plans[2].at(-1)!.t).toBeLessThan(plans[1].at(-1)!.t);
    expect(plans[1].at(-1)!.t).toBeLessThan(plans[0].at(-1)!.t);
    expect(primeOf(s, bots[2])).toBeGreaterThan(primeOf(s, bots[0]));
  });
  it("les sujets grossissent avec le rang", () => {
    const parts = (diff: number) => { let n = 0; for (let seed = 1; seed <= 30; seed++) n += genererSujet(tout, seed, { diff })!.challenge.size.parts; return n / 30; };
    expect(parts(1)).toBeGreaterThan(parts(0) * 1.3);
  });
  it("un sujet déjà vu n'est pas retiré", () => {
    const a = genererSujet(base, 42)!;
    const b = genererSujet(base, 42, { avoid: [signature(a)] })!;
    expect(signature(b)).not.toBe(signature(a));
    // 40 matchs d'affilée avec l'historique : jamais deux fois le même sujet.
    for (const diff of [0, 0.5, 1]) {
      const vus: string[] = [];
      for (let seed = 1; seed <= 40; seed++) vus.push(signature(genererSujet(tout, seed * 7919, { diff, avoid: vus })!));
      expect(new Set(vus).size, `diff ${diff}`).toBe(40);
    }
  });
  it("chaque bot est généré dans le catalogue, avec un rang proche", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const b = genererBot(seed, 1000);
      expect(Math.abs(b.points - 1000)).toBeLessThan(60);
      for (const [slot, id] of Object.entries(b.look)) if (slot !== "forme") expect(ITEM[id as string]?.slot, `${slot} ${id}`).toBe(slot);
      for (const [slot, id] of Object.entries(b.setup)) expect(ITEM[id]?.slot).toBe(slot);
    }
    expect(JSON.stringify(genererBot(9, 300))).toBe(JSON.stringify(genererBot(9, 300)));
    expect(genererBot(9, 300).nom).not.toBe(genererBot(10, 300).nom + "x");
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
