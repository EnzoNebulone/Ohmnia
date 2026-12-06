import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS } from "./progress";
import { nextStep, sectionStatus } from "./nextStep";
import { FICHES, QUIZ } from "@/content/niveau-1";

const allRead = { ...EMPTY_PROGRESS, read: [0, 1, 2, 3] };
const quizDone = { ...allRead, quiz: { 0: 1, 1: 1, 2: 2 } };

describe("fil rouge", () => {
  it("commence par le cours", () => {
    expect(nextStep(EMPTY_PROGRESS).href).toBe("/niveau/1/cours?f=1");
    expect(nextStep(EMPTY_PROGRESS).title).toContain("Tension");
  });
  it("enchaîne quiz, atelier, missions puis défi", () => {
    expect(nextStep(allRead).cta).toBe("Faire le quiz");
    expect(nextStep(quizDone).href).toBe("/niveau/1/atelier");
    const lit = { ...quizDone, badges: ["lumiere"] };
    expect(nextStep(lit).href).toBe("/niveau/1/missions?m=veilleuse");
    expect(nextStep(lit).title).toContain("Veilleuse");
    const missions = { ...lit, missions: { veilleuse: 2, temoin: 2, usb: 3, escalier: 2 } };
    expect(nextStep(missions).href).toBe("/niveau/1/cours?f=5");
    const allChapters = { ...missions, read: FICHES.map((_, i) => i), quiz: Object.fromEntries(QUIZ.map((q, i) => [i, q.answer])) };
    expect(nextStep(allChapters).href).toBe("/niveau/1/defi?d=eclair");
    expect(nextStep({ ...allChapters, bestDefi: 7 }).href).toBe("/niveau/1/etabli?m=alim");
  });
  it("résume chaque section", () => {
    expect(sectionStatus(quizDone, "cours").label).toBe(`7/${FICHES.length + QUIZ.length}`);
    expect(sectionStatus({ ...EMPTY_PROGRESS, missions: { veilleuse: 3 } }, "missions").label).toBe("3/12 ★");
  });
});
