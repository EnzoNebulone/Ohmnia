import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, criteriaLevel1, levelProgress } from "./progress";
import { PARCOURS, access, currentIndex, pathState } from "./parcours";
import { FICHES, QUIZ } from "@/content/niveau-1";

const everything = {
  ...EMPTY_PROGRESS,
  read: FICHES.map((_, i) => i),
  quiz: Object.fromEntries(QUIZ.map((q, i) => [i, q.answer])),
  badges: ["lumiere"],
  missions: { veilleuse: 2, temoin: 2, usb: 2, escalier: 3 },
  montages: { "premiere-led": 1, courant: 2, diviseur: 3, panne: 1 },
  defiRecords: { courant: 7, tension: 8, led: 7, assoc: 9, diviseur: 7, autonomie: 10, puissance: 7, rc: 7, eclair: 6 },
};

describe("fil conducteur", () => {
  it("alterne théorie et pratique sans doublon", () => {
    expect(new Set(PARCOURS.map((n) => n.id)).size).toBe(PARCOURS.length);
    expect(PARCOURS[0].kind).toBe("cours");
    expect(PARCOURS.at(-1)!.kind).toBe("certif");
  });
  it("verrouille ce qui n'est pas atteint et dit ce qui le débloque", () => {
    const a = access(EMPTY_PROGRESS, "mission", "veilleuse");
    expect(a.open).toBe(false);
    if (!a.open) expect(a.after.id).toBe("defi-courant");
    expect(access(EMPTY_PROGRESS, "cours", "1").open).toBe(true);
    expect(access(EMPTY_PROGRESS, "cours", "2").open).toBe(false);
    expect(access(EMPTY_PROGRESS, "defi", "expert").open).toBe(false);
  });
  it("une étape déjà réussie reste ouverte même plus loin dans le fil", () => {
    const p = { ...EMPTY_PROGRESS, missions: { escalier: 3 } };
    expect(access(p, "mission", "escalier").open).toBe(true);
    expect(pathState(p).find((s) => s.node.id === "mission-escalier")!.status).toBe("done");
  });
  it("tout valider mène à la certification", () => {
    expect(currentIndex(everything)).toBe(PARCOURS.length - 1);
    expect(criteriaLevel1(everything).every((c) => c.ok)).toBe(true);
    expect(levelProgress(everything)[0]).toBe(1);
    expect(levelProgress(EMPTY_PROGRESS)[0]).toBe(0);
  });
});
