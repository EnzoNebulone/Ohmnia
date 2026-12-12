import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS } from "./progress";
import { nextStep, sectionOpen } from "./nextStep";
import { FICHES, QUIZ } from "@/content/niveau-1";
import { ORDER } from "@/content/niveau-1/cours";

const upTo = (k: number) => FICHES.flatMap((f, i) => (f.chapitre <= k ? [i] : []));
const ch1 = { ...EMPTY_PROGRESS, read: upTo(1), quizPassed: [1] };

describe("prochaine étape", () => {
  it("commence par la première fiche de la section 1.1", () => {
    expect(nextStep(EMPTY_PROGRESS).href).toBe(`/niveau/1/cours?f=${ORDER[0] + 1}`);
    expect(nextStep(EMPTY_PROGRESS).title).toContain("Démarrer");
    expect(nextStep({ ...EMPTY_PROGRESS, read: upTo(1) }).href).toBe("/niveau/1/cours?f=quiz-1");
    // Ordre de lecture : la fiche suivante de la même section.
    expect(nextStep({ ...EMPTY_PROGRESS, read: [ORDER[0]] }).href).toBe(`/niveau/1/cours?f=${ORDER[1] + 1}`);
  });
  it("enchaîne les premiers schémas, puis la section suivante et ses défis", () => {
    expect(nextStep(ch1).href).toBe("/niveau/1/defi?d=unites");
    expect(nextStep({ ...ch1, defiRecords: { unites: 7, schemas: 7 } }).href).toBe("/niveau/1/missions?m=sch-torche");
    const ch2 = { ...ch1, read: upTo(2), quizPassed: [1, 2], defiRecords: { unites: 7, schemas: 7 }, missions: { "sch-torche": 2, "sch-tension": 2, "sch-plan-club": 2 }, montages: { "mesure-pile": 1, "torche-etabli": 1, courant: 1 } };
    // La section 1 finie : le boss d'abord (pas un sommet facultatif), et la section 2 seulement après lui.
    expect(nextStep(ch2).href).toBe("/niveau/1/boss?c=1");
    expect(nextStep(ch2).cta).toBe("Affronter le boss");
    expect(nextStep({ ...ch2, bosses: { "1.1": { date: "2026-12-12", best: 300, lives: 3, wins: 1 } } }).href).toBe("/niveau/1/defi?d=ohm");
  });
  it("garde les sections fermées tant qu'on ne les a pas atteintes", () => {
    expect(sectionOpen(EMPTY_PROGRESS, "cours")).toBe(true);
    expect(sectionOpen(EMPTY_PROGRESS, "missions")).toBe(false);
    expect(sectionOpen(ch1, "defi")).toBe(true);
    expect(sectionOpen(ch1, "missions")).toBe(false);
    expect(sectionOpen({ ...ch1, defiRecords: { unites: 7, schemas: 7 } }, "missions")).toBe(true);
    expect(FICHES.length + QUIZ.length).toBeGreaterThan(40);
  });
});
