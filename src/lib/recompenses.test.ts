import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, titleOf, TITLES } from "./progress";
import { AUTO_BADGES, NIVEAUX_STATS, allBadges, defiStars, newAutoBadges, starsForScore, starsOfLevel, statsOf } from "./recompenses";
import { autonomie, consommation } from "@/components/NomadeVivante";
import { niveauStudio, VU_SEUILS } from "@/components/StudioVivant";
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
  it("le niveau 2 a son fil rouge (l'ampli), ses badges de section et ses statistiques", () => {
    const boss2 = Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`2.${i + 1}`, { date: "2026-12-10", best: 300, lives: 2, wins: 1 }]));
    const p = { ...EMPTY_PROGRESS, bosses: boss2, montages: { "a-m-sortie": 2 }, composants: { bd139: "2026-12-10", bd140: "2026-12-10" } };
    const got = newAutoBadges(p);
    expect(got).toEqual(expect.arrayContaining(["ampli-1", "ampli-5", "ampli-hp", "collec-puissance"]));
    expect(got).not.toContain("ampli-10");
    expect(got).not.toContain("radio-1");
    expect(AUTO_BADGES.filter((b) => b.id.startsWith("section-2-")).length).toBe(10);
    const s2 = statsOf(p, 2);
    expect(s2.find((g) => g.title === "Boss")!.rows[0].value).toBe("5/10");
    expect(statsOf(p, 1).find((g) => g.title === "Boss")!.rows[0].value).toBe("0/10");
    for (const g of s2) for (const r of g.rows) expect(r.value, r.label).not.toMatch(/NaN|undefined/);
  });
  it("le niveau 3 a son fil rouge (la radio nomade), ses badges de section et ses statistiques", () => {
    const boss3 = Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`3.${i + 1}`, { date: "2026-12-10", best: 300, lives: 3, wins: 1 }]));
    const p = { ...EMPTY_PROGRESS, bosses: boss3, missions: { "n-nand": 2, "n-panne": 1 }, montages: { "f-m-cmos": 2, "n-m-accord": 1 }, composants: { irlz44n: "2026-12-10" } };
    const got = newAutoBadges(p);
    expect(got).toEqual(expect.arrayContaining(["nomade-1", "nomade-5", "nomade-veille", "nomade-panne", "nomade-moteur", "collec-irlz"]));
    expect(got).not.toContain("nomade-10");
    expect(got).not.toContain("ampli-1");
    expect(AUTO_BADGES.filter((b) => b.id.startsWith("section-3-")).length).toBe(10);
    expect(NIVEAUX_STATS).toContain(3);
    const s3 = statsOf(p, 3);
    expect(s3.find((g) => g.title === "Boss")!.rows[0].value).toBe("5/10");
    for (const g of s3) for (const r of g.rows) expect(r.value, r.label).not.toMatch(/NaN|undefined/);
    expect(new Set(AUTO_BADGES.map((b) => b.id)).size).toBe(AUTO_BADGES.length);
  });
  it("la radio nomade vivante : la veille ne coûte presque rien, le cadran se paie", () => {
    expect(consommation(false, 100)).toBeLessThan(0.1);
    expect(consommation(true, 100)).toBeGreaterThan(consommation(true, 0));
    expect(autonomie(true, 0)).toBeGreaterThan(autonomie(true, 100));
    expect(autonomie(false, 50)).toBeGreaterThan(24 * 365);
  });
  it("le niveau 4 a son fil rouge (le studio), ses badges de section et ses statistiques", () => {
    const boss4 = Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`4.${i + 1}`, { date: "2026-12-10", best: 300, lives: 3, wins: 1 }]));
    const p = { ...EMPTY_PROGRESS, bosses: boss4, missions: { "st-ligne": 2, "st-panne": 1 }, montages: { "st-m-ligne": 2 }, composants: { mcp6002: "2026-12-10" } };
    const got = newAutoBadges(p);
    expect(got).toEqual(expect.arrayContaining(["studio-1", "studio-5", "studio-ligne", "studio-panne", "collec-rail"]));
    expect(got).not.toContain("studio-10");
    expect(got).not.toContain("nomade-1");
    expect(AUTO_BADGES.filter((b) => b.id.startsWith("section-4-")).length).toBe(10);
    expect(NIVEAUX_STATS).toContain(4);
    const s4 = statsOf(p, 4);
    expect(s4.find((g) => g.title === "Boss")!.rows[0].value).toBe("5/10");
    for (const g of s4) for (const r of g.rows) expect(r.value, r.label).not.toMatch(/NaN|undefined/);
    expect(new Set(AUTO_BADGES.map((b) => b.id)).size).toBe(AUTO_BADGES.length);
    expect(new Set(AUTO_BADGES.map((b) => b.name)).size).toBe(AUTO_BADGES.length);
  });
  it("le studio vivant : le VU-mètre suit le bus, le limiteur retient les excès", () => {
    const base = { micro: 0, musique: 0, gain: 34, test: false, graves: 0, aigus: 0 };
    expect(niveauStudio(base).leds).toBe(0);
    const test = niveauStudio({ ...base, test: true });
    expect(test.db).toBeCloseTo(0, 5);
    expect(test.leds).toBe(VU_SEUILS.length - 1);
    expect(niveauStudio({ ...base, micro: 1, gain: 40 }).db).toBeLessThan(0);
    const fort = niveauStudio({ ...base, micro: 1, gain: 60, test: true });
    expect(fort.limite).toBe(true);
    expect(fort.db).toBe(3);
    expect(niveauStudio({ ...base, musique: 1, aigus: 1 }).db).toBeGreaterThan(niveauStudio({ ...base, musique: 1 }).db);
  });
});
