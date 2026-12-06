import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, criteriaLevel1, levelProgress } from "./progress";
import { PARCOURS, access, currentIndex, currentLevel, levelNodes, pathState } from "./parcours";
import { COURS } from "@/content/cours";
import { MISSIONS_2 } from "@/content/niveau-2/missions";
import { SCENARIOS } from "@/content/niveau-2/tableau";
import { criteria } from "./progress";
import { FICHES, QUIZ } from "@/content/niveau-1";

const everything = {
  ...EMPTY_PROGRESS,
  read: FICHES.map((_, i) => i),
  quiz: Object.fromEntries(QUIZ.map((q, i) => [i, q.answer])),
  quizPassed: COURS[1].chapitres.map((_, c) => c + 1),
  badges: ["lumiere"],
  missions: { veilleuse: 2, temoin: 2, usb: 2, escalier: 3, "sch-torche": 2, "sch-deux-mains": 2, "sch-sonnette": 2, "sch-deux-voyants": 2, "sch-reference": 2, "sch-guirlande": 2 },
  montages: { "premiere-led": 1, courant: 2, diviseur: 3, panne: 1 },
  defiRecords: { courant: 7, tension: 8, led: 7, assoc: 9, diviseur: 7, autonomie: 10, puissance: 7, rc: 7, eclair: 6, signaux: 7, alim: 7, filtres: 7, depannage: 7 },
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
    expect(currentIndex(everything)).toBe(levelNodes(1).length - 1);
    expect(criteriaLevel1(everything).every((c) => c.ok)).toBe(true);
    expect(levelProgress(everything)[0]).toBe(1);
    expect(levelProgress(EMPTY_PROGRESS)[0]).toBe(0);
  });
});

describe("niveau 2", () => {
  const certified = { ...everything, certificates: { niveau1: { date: "2026-12-06", code: "OH-N1-TEST" } } };
  it("reste verrouillé tant que le niveau 1 n'est pas certifié", () => {
    const a = access(everything, "cours", "2.1");
    expect(a.open).toBe(false);
    if (!a.open) expect(a.after.id).toBe("certif");
    expect(currentLevel(everything)).toBe(1);
  });
  it("s'ouvre à la certification du niveau 1, chapitre par chapitre", () => {
    expect(access(certified, "cours", "2.1").open).toBe(true);
    expect(access(certified, "cours", "2.2").open).toBe(false);
    expect(currentLevel(certified)).toBe(2);
  });
  it("tout valider au niveau 2 mène à sa certification", () => {
    const c = COURS[2];
    const all = {
      ...certified,
      courses: { 2: { read: c.fiches.map((_, i) => i), quiz: Object.fromEntries(c.quiz.map((q, i) => [i, q.answer])) } },
      missions: { ...certified.missions, ...Object.fromEntries(MISSIONS_2.map((m) => [m.id, 2])) },
      montages: { ...certified.montages, ...Object.fromEntries(SCENARIOS.map((m) => [m.id, 1])) },
      defiRecords: { ...certified.defiRecords, corps: 7, regles: 8, ib: 7, chute: 7, terre: 9, securite: 6 },
    };
    expect(currentIndex(all)).toBe(PARCOURS.length - 1);
    expect(criteria(all, 2).every((x) => x.ok)).toBe(true);
    expect(levelProgress(all)[1]).toBe(1);
  });
});

describe("mode test", () => {
  it("ouvre tout sans rien valider", () => {
    const p = { ...EMPTY_PROGRESS, sandbox: true };
    for (const n of PARCOURS) if (n.kind !== "certif") expect(access(p, n.kind, n.ref).open).toBe(true);
    expect(currentIndex(p)).toBe(0);
  });
});
