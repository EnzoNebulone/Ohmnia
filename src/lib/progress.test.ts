import { describe, expect, it } from "vitest";
import { FICHES, QUIZ } from "@/content/niveau-1";
import { EMPTY_PROGRESS, criteriaLevel1, dayKey, levelProgress, markActive, migrate, rankOf, skills, streak } from "./progress";

describe("profil et progression", () => {
  it("migre une progression de la version 1 sans rien perdre", () => {
    const p = migrate({ xp: 170, read: [0, 1], quiz: { 0: 1 }, missions: { veilleuse: 3 }, tries: { veilleuse: 1 }, bestDefi: 4, badges: ["lumiere"], certificates: {} });
    expect(p.version).toBe(2);
    expect(p.xp).toBe(170);
    expect(p.missions.veilleuse).toBe(3);
    expect(p.profile).toBeNull();
    expect(p.stats.ledsBurnt).toBe(0);
    expect(p.badgeDates).toEqual({});
  });
  it("rejette un profil sans nom", () => {
    expect(migrate({ profile: { name: "  ", color: "#000", goal: "pro", createdAt: "2026-12-06" } }).profile).toBeNull();
    expect(migrate("n'importe quoi")).toEqual(EMPTY_PROGRESS);
  });
  it("écrit les dates en heure locale", () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
  it("compte la série de jours consécutifs", () => {
    expect(streak(["2026-12-04", "2026-12-05", "2026-12-06"], "2026-12-06")).toBe(3);
    expect(streak(["2026-12-04", "2026-12-05"], "2026-12-06")).toBe(2);
    expect(streak(["2026-12-01", "2026-12-06"], "2026-12-06")).toBe(1);
    expect(streak(["2026-12-03"], "2026-12-06")).toBe(0);
    expect(streak(["2026-11-30", "2026-12-01"], "2026-12-01")).toBe(2);
  });
  it("n'ajoute qu'une fois le même jour d'activité", () => {
    const p = markActive(markActive(EMPTY_PROGRESS, "2026-12-06"), "2026-12-06");
    expect(p.activeDays).toEqual(["2026-12-06"]);
  });
  it("donne le rang selon les certifications", () => {
    expect(rankOf(EMPTY_PROGRESS)).toBe("Apprenti");
    expect(rankOf({ ...EMPTY_PROGRESS, certificates: { niveau1: { date: "2026-12-06", code: "X" } } })).toBe("Apprenti certifié");
  });
  it("calcule l'avancement du niveau 1 à partir des critères", () => {
    expect(levelProgress(EMPTY_PROGRESS)[0]).toBe(0);
    const half = { ...EMPTY_PROGRESS, read: FICHES.map((_, i) => i), quiz: Object.fromEntries(QUIZ.map((q, i) => [i, q.answer])) };
    expect(criteriaLevel1(half).filter((c) => c.ok)).toHaveLength(2);
    expect(levelProgress(half)[0]).toBeCloseTo(0.5);
  });
  it("garde les compétences entre 0 et 100", () => {
    const full = { ...EMPTY_PROGRESS, read: [0, 1, 2, 3], quiz: { 0: 1, 1: 1, 2: 2 }, bestDefi: 20, badges: ["serie"], missions: { veilleuse: 3, temoin: 3, usb: 3, escalier: 3 } };
    for (const s of skills(full).filter((x) => x.level === 1)) expect(s.value).toBe(100);
    for (const s of skills(EMPTY_PROGRESS)) expect(s.value).toBe(0);
  });
});

describe("records des défis", () => {
  it("reprend l'ancien record unique comme record du Calcul éclair", () => {
    const p = migrate({ bestDefi: 7 });
    expect(p.defiRecords).toEqual({ eclair: 7 });
    expect(migrate({ bestDefi: 3, defiRecords: { eclair: 9, led: 10 } }).defiRecords).toEqual({ eclair: 9, led: 10 });
  });
});
