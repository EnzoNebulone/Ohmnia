import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS } from "./progress";
import { nextStep, sectionOpen } from "./nextStep";
import { FICHES, QUIZ } from "@/content/niveau-1";

const fichesCh1 = FICHES.flatMap((f, i) => (f.chapitre === 1 ? [i] : []));
const ch1 = { ...EMPTY_PROGRESS, read: fichesCh1, quiz: { 0: 1, 1: 1, 2: 2 } };

describe("prochaine étape", () => {
  it("commence par la première fiche", () => {
    expect(nextStep(EMPTY_PROGRESS).href).toBe("/niveau/1/cours?f=1");
    expect(nextStep(EMPTY_PROGRESS).title).toContain("Tension, courant");
    expect(nextStep({ ...EMPTY_PROGRESS, read: fichesCh1 }).href).toBe("/niveau/1/cours?f=quiz-1");
    // Ordre de lecture : après « Tension, courant, résistance » vient « Unités et préfixes », ajoutée en v2.2.
    expect(nextStep({ ...EMPTY_PROGRESS, read: [0] }).href).toBe(`/niveau/1/cours?f=${FICHES.findIndex((f) => f.title === "Unités et préfixes") + 1}`);
  });
  it("enchaîne défi puis mission", () => {
    expect(nextStep(ch1).href).toBe("/niveau/1/defi?d=courant");
    expect(nextStep({ ...ch1, defiRecords: { courant: 7 } }).href).toBe("/niveau/1/missions?m=veilleuse");
  });
  it("garde les sections fermées tant qu'on ne les a pas atteintes", () => {
    expect(sectionOpen(EMPTY_PROGRESS, "cours")).toBe(true);
    expect(sectionOpen(EMPTY_PROGRESS, "missions")).toBe(false);
    expect(sectionOpen(ch1, "defi")).toBe(true);
    expect(FICHES.length + QUIZ.length).toBeGreaterThan(40);
  });
});
