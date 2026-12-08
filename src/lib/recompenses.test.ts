import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, titleOf, TITLES } from "./progress";
import { AUTO_BADGES, allBadges, defiStars, newAutoBadges, starsForScore, starsOfLevel, statsOf } from "./recompenses";
import { BOSS_STAR_XP, BOSS_XP, recordWin } from "./boss";

describe("récompenses", () => {
  it("les défis donnent 1 à 3 étoiles selon le score", () => {
    expect([0, 6, 7, 9, 10].map((x) => starsForScore({ mode: "serie" }, x))).toEqual([0, 0, 1, 2, 3]);
    expect([5, 6, 8, 10, 14].map((x) => starsForScore({ mode: "chrono" }, x))).toEqual([0, 1, 2, 3, 3]);
    expect(defiStars({ ...EMPTY_PROGRESS, defiRecords: { ohm: 9 } }, "ohm")).toBe(2);
  });
  it("les boss donnent une étoile par vie gardée, et de l'XP pour chaque nouvelle étoile", () => {
    const a = recordWin(EMPTY_PROGRESS, 1, 1, 1, 200, "2026-12-08");
    expect(a.xp).toBe(BOSS_XP + BOSS_STAR_XP);
    const b = recordWin(a.p, 1, 1, 3, 150, "2026-12-09");
    expect(b.xp).toBe(2 * BOSS_STAR_XP);
    expect(recordWin(b.p, 1, 1, 2, 100, "2026-12-10").xp).toBe(0);
    expect(starsOfLevel(b.p, 1, "boss")).toEqual({ stars: 3, total: 30 });
  });
  it("les badges calculés tombent quand ils sont mérités, une seule fois", () => {
    expect(newAutoBadges(EMPTY_PROGRESS)).toEqual([]);
    const p = { ...EMPTY_PROGRESS, xp: 1200, defiRecords: { ohm: 10 }, bosses: { "1.1": { date: "2026-12-08", best: 120, lives: 3, wins: 1 } } };
    expect(newAutoBadges(p)).toEqual(expect.arrayContaining(["xp-1000", "defi-1", "defi-3e-1", "radio-1", "boss-rapide"]));
    expect(newAutoBadges({ ...p, badges: ["xp-1000"] })).not.toContain("xp-1000");
    expect(new Set(AUTO_BADGES.map((b) => b.id)).size).toBe(AUTO_BADGES.length);
    expect(allBadges(EMPTY_PROGRESS).length).toBeGreaterThanOrEqual(60);
  });
  it("les titres suivent l'XP", () => {
    expect(titleOf(0).name).toBe("Curieux");
    expect(titleOf(TITLES.at(-1)!.xp + 1).next).toBeNull();
    expect(titleOf(650).ratio).toBeCloseTo(0.5);
    expect(statsOf(EMPTY_PROGRESS).length).toBe(6);
  });
});
