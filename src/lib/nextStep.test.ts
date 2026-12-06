import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS } from "./progress";
import { nextStep, sectionOpen } from "./nextStep";
import { FICHES, QUIZ } from "@/content/niveau-1";

const ch1 = { ...EMPTY_PROGRESS, read: [0, 1, 2, 3], quiz: { 0: 1, 1: 1, 2: 2 } };

describe("prochaine étape", () => {
  it("commence par la première fiche", () => {
    expect(nextStep(EMPTY_PROGRESS).href).toBe("/niveau/1/cours?f=1");
    expect(nextStep(EMPTY_PROGRESS).title).toContain("Grandeurs");
    expect(nextStep({ ...EMPTY_PROGRESS, read: [0, 1, 2, 3] }).href).toBe("/niveau/1/cours?f=quiz-1");
  });
  it("enchaîne atelier, défi puis mission", () => {
    expect(nextStep(ch1).href).toBe("/niveau/1/atelier");
    const lit = { ...ch1, badges: ["lumiere"] };
    expect(nextStep(lit).href).toBe("/niveau/1/defi?d=courant");
    expect(nextStep({ ...lit, defiRecords: { courant: 7 } }).href).toBe("/niveau/1/missions?m=veilleuse");
  });
  it("garde les sections fermées tant qu'on ne les a pas atteintes", () => {
    expect(sectionOpen(EMPTY_PROGRESS, "cours")).toBe(true);
    expect(sectionOpen(EMPTY_PROGRESS, "missions")).toBe(false);
    expect(sectionOpen(ch1, "atelier")).toBe(true);
    expect(FICHES.length + QUIZ.length).toBeGreaterThan(40);
  });
});
