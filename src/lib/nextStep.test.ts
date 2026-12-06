import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS } from "./progress";
import { nextStep, sectionStatus } from "./nextStep";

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
    expect(nextStep(missions).href).toBe("/niveau/1/defi?d=eclair");
  });
  it("résume chaque section", () => {
    expect(sectionStatus(quizDone, "cours")).toEqual({ ratio: 1, label: "7/7" });
    expect(sectionStatus({ ...EMPTY_PROGRESS, missions: { veilleuse: 3 } }, "missions").label).toBe("3/12 ★");
  });
});
