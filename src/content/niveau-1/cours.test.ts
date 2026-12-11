import { describe, expect, it } from "vitest";
import { CHAPITRES, FICHES, LEGACY_FICHES, ORDER, QUIZ } from "./cours";
import { SCHEMA_IDS } from "@/components/schemas";
import { COURS_V, EMPTY_PROGRESS, migrate } from "@/lib/progress";
import { chapterDone } from "@/lib/parcours";
import { COURS } from "@/content/cours";
import { REPRISES_2 } from "@/content/lecons/niveau-2";
import { REPRISES_3 } from "@/content/lecons/niveau-3";
import { REPRISES_4 } from "@/content/lecons/niveau-4";

describe("cours du niveau 1 (leçons interactives des sections 1 à 10)", () => {
  it("10 sections, chacune avec au moins deux fiches", () => {
    expect(CHAPITRES).toHaveLength(10);
    expect(CHAPITRES[0]).toBe("Démarrer : la radio et le schéma");
    CHAPITRES.forEach((_, c) => expect(FICHES.filter((f) => f.chapitre === c + 1).length, CHAPITRES[c]).toBeGreaterThanOrEqual(2));
  });

  it("chaque fiche est une leçon interactive, repérée par sa section et une lettre", () => {
    expect(new Set(FICHES.map((f) => f.ref)).size).toBe(FICHES.length);
    for (const f of FICHES) {
      expect(f.ref, f.title).toMatch(/^\d+[A-Z]$/);
      expect(f.ref!.slice(0, -1), f.ref).toBe(String(f.chapitre));
      expect(f.ecrans?.length ?? 0, f.ref).toBeGreaterThanOrEqual(6);
    }
    expect(FICHES[0].ref).toBe("1A");
    expect(LEGACY_FICHES).toBe(21);
  });

  it("l'ordre de lecture passe par chaque fiche une fois, chapitre après chapitre", () => {
    expect([...ORDER].sort((a, b) => a - b)).toEqual(FICHES.map((_, i) => i));
    const chs = ORDER.map((i) => FICHES[i].chapitre);
    expect(chs).toEqual([...chs].sort((a, b) => a - b));
  });

  it("chaque schéma existe et chaque question de contrôle est cohérente", () => {
    for (const f of FICHES) {
      for (const b of f.blocs) {
        if (b.kind === "schema") expect(SCHEMA_IDS, f.title).toContain(b.id);
        if (b.kind === "check") {
          expect(b.answer).toBeGreaterThanOrEqual(0);
          expect(b.answer).toBeLessThan(b.options.length);
        }
      }
      expect(f.retenir.length, f.title).toBeGreaterThan(0);
    }
  });

  it("plus de sertissage dans le niveau 1", () => {
    const text = JSON.stringify([FICHES, QUIZ]);
    expect(text).not.toMatch(/sertir|sertissage|embout/i);
  });

  it("une progression d'avant la v3.0 garde ses acquis, rangés par section", () => {
    // v2.2 : anciens chapitres 1, 4, 5, 6 et 15 (devenus la section 1.2) et 8, 9 (section 1.3) validés.
    const p = migrate({ coursV: 22, read: [0, 1, 2, 3], acquis: [1, 4, 5, 6, 15], quizPassed: [1, 4, 5, 6, 15, 8, 9, 2], courses: { 2: { read: [0], quiz: {} } }, certificates: { niveau1: { date: "2026-12-06", code: "X" }, niveau2: { date: "2026-12-06", code: "Y" } } });
    expect(p.coursV).toBe(COURS_V);
    expect(p.acquis).toEqual([2]);
    // v4.2 : les positions lues correspondaient aux anciennes fiches, elles repartent de zéro.
    expect(p.read).toEqual([]);
    // v4.44 : l'ancienne section 3 (signaux) est devenue la section 4.
    expect(p.quizPassed).toEqual([2, 4]);
    expect(chapterDone(p, 1, 2)).toBe(true);
    expect(chapterDone(p, 1, 3)).toBe(false);
    // L'ancien niveau 2 disparaît, la certification du niveau 1 reste.
    expect(p.courses[2]).toBeUndefined();
    expect(Object.keys(p.certificates)).toEqual(["niveau1"]);
    // Une progression déjà à jour n'est pas retouchée, et un nouveau profil doit tout lire.
    expect(migrate({ ...EMPTY_PROGRESS, read: [0, 1, 2, 3] }).acquis).toBeUndefined();
    expect(chapterDone({ ...EMPTY_PROGRESS, read: [0], quizPassed: [1] }, 1, 1)).toBe(false);
    expect(chapterDone({ ...EMPTY_PROGRESS, read: [0, 1], quizPassed: [1] }, 1, 1)).toBe(false);
    expect(chapterDone({ ...EMPTY_PROGRESS, read: [0, 1, 2, 3, 4, 5], quizPassed: [1] }, 1, 1)).toBe(true);
  });

  it("v4.53 : les sections 1 et 2 réécrites reprennent la lecture et les étoiles des anciennes leçons", () => {
    // v4.52 : positions 0 et 1 = section 1 entière ; 2 = ancienne 2A (tension, courant, puissance) ; 11 = 3A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 47, read: [0, 1, 2, 11], quizPassed: [1], lecons: { "1A": 3, "1B": 2, "2A": 1, "3A": 3, "2.1A": 2 },
      erreurs: { "lecon:2A#3": { n: 1 } as never, "lecon:3A#2": { n: 1 } as never, "lecon:2.1A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    // La section 1 était finie : elle le reste, même avec quatre leçons de plus.
    expect(p.acquis).toEqual([1]);
    expect(chapterDone(p, 1, 1)).toBe(true);
    expect(p.read.map((i) => FICHES[i].ref).sort()).toEqual(["1A", "1B", "1C", "1D", "1E", "1F", "2D", "3A", "3B", "3C"]);
    expect(p.lecons).toEqual({ "1A": 3, "1E": 3, "1F": 2, "1B": 1, "1C": 1, "1D": 1, "2D": 1, "3A": 3, "3B": 3, "3C": 3, "2.1A": 2, "2.1B": 2 });
    // v4.62 : la section 1 du niveau 2 est réécrite à son tour (2.1A reprise par 2.1A et 2.1B, ses erreurs partent).
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual([]);
    // Les deux leçons « Pour aller plus loin » ne sont pas exigées pour valider la section 2.
    const sec2 = FICHES.map((f, i) => [f, i] as const).filter(([f]) => f.chapitre === 2);
    expect(sec2.filter(([f]) => f.plus).map(([f]) => f.ref)).toEqual(["2M", "2N"]);
    expect(chapterDone({ ...EMPTY_PROGRESS, read: sec2.filter(([f]) => !f.plus).map(([, i]) => i), quizPassed: [2] }, 1, 2)).toBe(true);
  });

  it("v4.55 : la section 4 réécrite reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.54 : positions 27 à 31 = anciennes 4A à 4E ; 32 = 5A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 49, read: [27, 31, 32], lecons: { "4A": 3, "4E": 2, "5A": 1 },
      erreurs: { "lecon:4A#3": { n: 1 } as never, "lecon:5A#2": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    expect(p.read.map((i) => FICHES[i].ref).sort()).toEqual(["4A", "4B", "4C", "4D", "4K", "5A", "5B", "5D", "5E"]);
    expect(p.lecons).toEqual({ "4A": 3, "4B": 3, "4C": 3, "4D": 3, "4K": 2, "5A": 1, "5B": 1, "5D": 1, "5E": 1 });
    // v4.56 : la section 5 est réécrite à son tour, ses erreurs ne correspondent plus à rien.
    expect(Object.keys(p.erreurs ?? {})).toEqual([]);
    // Une section 4 entièrement lue reste acquise malgré ses six leçons de plus.
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 49, read: [27, 28, 29, 30, 31], quizPassed: [4] });
    expect(q.acquis).toEqual([4]);
    expect(chapterDone(q, 1, 4)).toBe(true);
  });

  it("v4.56 : la section 5 réécrite reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.55 : positions 38 à 43 = anciennes 5A à 5F ; 44 = 6A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 50, read: [39, 43, 44], lecons: { "5B": 3, "5F": 2, "6A": 1 },
      erreurs: { "lecon:5B#3": { n: 1 } as never, "lecon:6A#2": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    expect(p.read.map((i) => FICHES[i].ref).sort()).toEqual(["5C", "5F", "5G", "5L", "5M", "6A"]);
    expect(p.lecons).toEqual({ "5C": 3, "5F": 3, "5G": 3, "5L": 2, "5M": 2, "6A": 1 });
    // v4.57 : la section 6 est réécrite à son tour.
    expect(Object.keys(p.erreurs ?? {})).toEqual([]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 50, read: [38, 39, 40, 41, 42, 43], quizPassed: [5] });
    expect(q.acquis).toEqual([5]);
    expect(chapterDone(q, 1, 5)).toBe(true);
    // La leçon facultative 5M n'est pas exigée pour valider la section.
    expect(FICHES.filter((f) => f.chapitre === 5 && f.plus).map((f) => f.ref)).toEqual(["5M"]);
  });

  it("v4.57 : la section 6 réécrite reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.56 : positions 51 à 56 = anciennes 6A à 6F ; 57 = 7A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 51, read: [52, 54, 57], lecons: { "6B": 3, "6D": 2, "7A": 1 },
      erreurs: { "lecon:6B#3": { n: 1 } as never, "lecon:7A#2": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    expect(p.read.map((i) => FICHES[i].ref).sort()).toEqual(["6B", "6C", "6D", "6H", "6L", "7A", "7B", "7C"]);
    // v4.58 : la section 7 est réécrite à son tour, l'ancienne 7A est reprise par 7A, 7B et 7C.
    expect(p.lecons).toEqual({ "6B": 3, "6C": 3, "6D": 3, "6H": 2, "6L": 2, "7A": 1, "7B": 1, "7C": 1 });
    expect(Object.keys(p.erreurs ?? {})).toEqual([]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 51, read: [51, 52, 53, 54, 55, 56], quizPassed: [6] });
    expect(q.acquis).toEqual([6]);
    expect(chapterDone(q, 1, 6)).toBe(true);
    expect(FICHES.filter((f) => f.chapitre === 6 && f.plus).map((f) => f.ref)).toEqual(["6L"]);
  });

  it("v4.58 : la section 7 réécrite reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.57 : positions 63 à 65 = anciennes 7A à 7C ; 66 = 8A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 52, read: [64, 65, 66], lecons: { "7B": 3, "7C": 2, "8A": 1 },
      erreurs: { "lecon:7B#3": { n: 1 } as never, "lecon:8A#2": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    expect(p.read.map((i) => FICHES[i].ref).sort()).toEqual(["7D", "7E", "7F", "7G", "7H", "8A", "8B"]);
    // v4.59 : la section 8 est réécrite à son tour, l'ancienne 8A est reprise par 8A et 8B.
    expect(p.lecons).toEqual({ "7F": 3, "7G": 3, "7D": 2, "7E": 2, "7H": 2, "8A": 1, "8B": 1 });
    expect(Object.keys(p.erreurs ?? {})).toEqual([]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 52, read: [63, 64, 65], quizPassed: [7] });
    expect(q.acquis).toEqual([7]);
    expect(chapterDone(q, 1, 7)).toBe(true);
    expect(FICHES.filter((f) => f.chapitre === 7 && f.plus).map((f) => f.ref)).toEqual(["7H"]);
  });

  it("v4.59 : la section 8 réécrite reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.58 : positions 71 à 78 = anciennes 8A à 8H ; 79 = 9A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 53, read: [72, 77, 79], lecons: { "8B": 3, "8G": 2, "9A": 1 },
      erreurs: { "lecon:8B#3": { n: 1 } as never, "lecon:9A#2": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    expect(p.read.map((i) => FICHES[i].ref).sort()).toEqual(["8C", "8D", "8G", "8H", "8I", "9A", "9B", "9C"]);
    // v4.60 : la section 9 est réécrite à son tour, l'ancienne 9A est reprise par 9A, 9B et 9C.
    expect(p.lecons).toEqual({ "8C": 3, "8D": 3, "8G": 2, "8H": 2, "8I": 2, "9A": 1, "9B": 1, "9C": 1 });
    expect(Object.keys(p.erreurs ?? {})).toEqual([]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 53, read: [71, 72, 73, 74, 75, 76, 77, 78], quizPassed: [8] });
    expect(q.acquis).toEqual([8]);
    expect(chapterDone(q, 1, 8)).toBe(true);
    expect(FICHES.filter((f) => f.chapitre === 8 && f.plus).map((f) => f.ref)).toEqual(["8J"]);
  });

  it("v4.60 : la section 9 réécrite reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.59 : positions 81 à 83 = anciennes 9A à 9C ; 84 = 10A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 54, read: [82, 83, 84], lecons: { "9B": 3, "9C": 2, "10A": 1 },
      erreurs: { "lecon:9B#3": { n: 1 } as never, "lecon:10A#2": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    expect(p.read.map((i) => FICHES[i].ref).sort()).toEqual(["10A", "10B", "10C", "9D", "9E", "9F", "9G"]);
    // v4.61 : la section 10 est réécrite à son tour, l'ancienne 10A est reprise par 10A, 10B et 10C.
    expect(p.lecons).toEqual({ "9D": 3, "9E": 2, "9F": 2, "9G": 2, "10A": 1, "10B": 1, "10C": 1 });
    expect(Object.keys(p.erreurs ?? {})).toEqual([]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 54, read: [81, 82, 83], quizPassed: [9] });
    expect(q.acquis).toEqual([9]);
    expect(chapterDone(q, 1, 9)).toBe(true);
  });

  it("v4.61 : la section 10 réécrite reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.60 : positions 88 et 89 = anciennes 10A et 10B.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 55, read: [87, 89], lecons: { "9G": 1, "10B": 3 },
      erreurs: { "lecon:10B#3": { n: 1 } as never, "lecon:9G#2": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    expect(p.read.map((i) => FICHES[i].ref).sort()).toEqual(["10D", "10E", "10F", "9G"]);
    expect(p.lecons).toEqual({ "9G": 1, "10D": 3, "10E": 3, "10F": 3 });
    expect(Object.keys(p.erreurs ?? {})).toEqual(["lecon:9G#2"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 55, read: [88, 89], quizPassed: [10] });
    expect(q.acquis).toEqual([10]);
    expect(chapterDone(q, 1, 10)).toBe(true);
  });

  it("v4.62 : la section 1 du niveau 2, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.61, niveau 2 : positions 0 à 3 = anciennes 2.1A à 2.1D ; 4 = 2.2A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 56, read: [3], lecons: { "2.1B": 3, "2.2A": 1, "3A": 2 },
      courses: { 2: { read: [1, 4], quiz: {}, passed: [1] } },
      erreurs: { "lecon:2.1B#3": { n: 1 } as never, "lecon:2.2A#2": { n: 1 } as never, "lecon:1B#2": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches2 = COURS[2].fiches;
    // v4.63 : la section 2 est réécrite à son tour (2.2A reprise par 2.2A, 2.2B et 2.2C, ses erreurs partent).
    expect(p.courses?.[2]?.read.map((i) => fiches2[i].ref).sort()).toEqual(["2.1C", "2.1D", "2.2A", "2.2B", "2.2C"]);
    expect(p.lecons).toEqual({ "2.1C": 3, "2.1D": 3, "2.2A": 1, "2.2B": 1, "2.2C": 1, "3A": 2 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:1B#2"]);
    // Le niveau 1 n'est pas touché.
    expect(p.read).toEqual([3]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 56, courses: { 2: { read: [0, 1, 2, 3], quiz: {}, passed: [1] } } });
    expect(q.courses?.[2]?.acquis).toEqual([1]);
    expect(chapterDone(q, 2, 1)).toBe(true);
    // Sans rien de lu au niveau 2, rien n'est créé.
    expect(migrate({ ...EMPTY_PROGRESS, coursV: 56 }).courses?.[2]).toBeUndefined();
  });

  it("v4.63 : la section 2 du niveau 2, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.62, niveau 2 : positions 7 à 10 = anciennes 2.2A à 2.2D ; 11 = 2.3A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 57, lecons: { "2.2B": 3, "2.2D": 2, "2.3A": 1 },
      courses: { 2: { read: [0, 8, 10, 11], quiz: {}, passed: [] } },
      erreurs: { "lecon:2.2B#3": { n: 1 } as never, "lecon:2.3A#2": { n: 1 } as never, "lecon:2.1A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches2 = COURS[2].fiches;
    // v4.64 : la section 3 est réécrite à son tour (2.3A reprise par 2.3A, 2.3B et 2.3C, ses erreurs partent).
    expect(p.courses?.[2]?.read.map((i) => fiches2[i].ref).sort()).toEqual(["2.1A", "2.2D", "2.2E", "2.2F", "2.2I", "2.3A", "2.3B", "2.3C"]);
    expect(p.lecons).toEqual({ "2.2D": 3, "2.2E": 3, "2.2F": 3, "2.2I": 2, "2.3A": 1, "2.3B": 1, "2.3C": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:2.1A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 57, courses: { 2: { read: [7, 8, 9, 10], quiz: {}, passed: [2] } } });
    expect(q.courses?.[2]?.acquis).toEqual([2]);
    expect(chapterDone(q, 2, 2)).toBe(true);
  });

  it("v4.64 : la section 3 du niveau 2, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.63, niveau 2 : positions 16 à 19 = anciennes 2.3A à 2.3D ; 20 = 2.4A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 58, lecons: { "2.3B": 3, "2.3C": 2, "2.4A": 1 },
      courses: { 2: { read: [0, 17, 18, 20], quiz: {}, passed: [] } },
      erreurs: { "lecon:2.3B#3": { n: 1 } as never, "lecon:2.4A#2": { n: 1 } as never, "lecon:2.2A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches2 = COURS[2].fiches;
    // v4.65 : la section 4 est réécrite à son tour (2.4A reprise par 2.4A et 2.4B, ses erreurs partent).
    expect(p.courses?.[2]?.read.map((i) => fiches2[i].ref).sort()).toEqual(["2.1A", "2.3D", "2.3E", "2.3F", "2.3G", "2.3H", "2.4A", "2.4B"]);
    expect(p.lecons).toEqual({ "2.3D": 3, "2.3E": 3, "2.3F": 2, "2.3G": 2, "2.3H": 2, "2.4A": 1, "2.4B": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:2.2A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 58, courses: { 2: { read: [16, 17, 18, 19], quiz: {}, passed: [3] } } });
    expect(q.courses?.[2]?.acquis).toEqual([3]);
    expect(chapterDone(q, 2, 3)).toBe(true);
  });

  it("v4.65 : la section 4 du niveau 2, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.64, niveau 2 : positions 25 à 28 = anciennes 2.4A à 2.4D ; 29 = 2.5A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 59, lecons: { "2.4B": 3, "2.4D": 2, "2.5A": 1 },
      courses: { 2: { read: [0, 26, 28, 29], quiz: {}, passed: [] } },
      erreurs: { "lecon:2.4B#3": { n: 1 } as never, "lecon:2.5A#2": { n: 1 } as never, "lecon:2.3A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches2 = COURS[2].fiches;
    // v4.66 : la section 5 est réécrite à son tour (l'ancienne 2.5A est reprise par 2.5C et 2.5J, ses erreurs partent).
    expect(p.courses?.[2]?.read.map((i) => fiches2[i].ref).sort()).toEqual(["2.1A", "2.4C", "2.4D", "2.4E", "2.4H", "2.5C", "2.5J"]);
    expect(p.lecons).toEqual({ "2.4C": 3, "2.4E": 3, "2.4D": 2, "2.4H": 2, "2.5C": 1, "2.5J": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:2.3A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 59, courses: { 2: { read: [25, 26, 27, 28], quiz: {}, passed: [4] } } });
    expect(q.courses?.[2]?.acquis).toEqual([4]);
    expect(chapterDone(q, 2, 4)).toBe(true);
  });

  it("v4.66 : la section 5 du niveau 2, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.65, niveau 2 : positions 33 à 37 = anciennes 2.5A à 2.5E ; 38 = 2.6A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 60, lecons: { "2.5B": 3, "2.5E": 2, "2.6A": 1 },
      courses: { 2: { read: [0, 34, 37, 38], quiz: {}, passed: [] } },
      erreurs: { "lecon:2.5B#3": { n: 1 } as never, "lecon:2.6A#2": { n: 1 } as never, "lecon:2.4A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches2 = COURS[2].fiches;
    // v4.67 : la section 6 est réécrite à son tour (2.6A reprise par 2.6A, 2.6B et 2.6C, ses erreurs partent).
    expect(p.courses?.[2]?.read.map((i) => fiches2[i].ref).sort()).toEqual(["2.1A", "2.5A", "2.5B", "2.5D", "2.5I", "2.6A", "2.6B", "2.6C"]);
    expect(p.lecons).toEqual({ "2.5A": 3, "2.5B": 3, "2.5D": 3, "2.5I": 2, "2.6A": 1, "2.6B": 1, "2.6C": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:2.4A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 60, courses: { 2: { read: [33, 34, 35, 36, 37], quiz: {}, passed: [5] } } });
    expect(q.courses?.[2]?.acquis).toEqual([5]);
    expect(chapterDone(q, 2, 5)).toBe(true);
    // La leçon facultative 2.5J n'est pas exigée pour valider la section.
    expect(fiches2.filter((f) => f.chapitre === 5 && f.plus).map((f) => f.ref)).toEqual(["2.5J"]);
  });

  it("v4.67 : la section 6 du niveau 2, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.66, niveau 2 : positions 43 à 46 = anciennes 2.6A à 2.6D ; 47 = 2.7A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 61, lecons: { "2.6B": 3, "2.6D": 2, "2.7A": 1 },
      courses: { 2: { read: [0, 44, 46, 47], quiz: {}, passed: [] } },
      erreurs: { "lecon:2.6B#3": { n: 1 } as never, "lecon:2.7A#2": { n: 1 } as never, "lecon:2.5A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches2 = COURS[2].fiches;
    expect(p.courses?.[2]?.read.map((i) => fiches2[i].ref).sort()).toEqual(["2.1A", "2.6D", "2.6E", "2.6H", "2.7A"]);
    expect(p.lecons).toEqual({ "2.6D": 3, "2.6E": 3, "2.6H": 2, "2.7A": 1 });
    // v4.68 : la section 7 est réécrite à son tour, ses erreurs partent.
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:2.5A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 61, courses: { 2: { read: [43, 44, 45, 46], quiz: {}, passed: [6] } } });
    expect(q.courses?.[2]?.acquis).toEqual([6]);
    expect(chapterDone(q, 2, 6)).toBe(true);
  });

  it("v4.68 : la section 7 du niveau 2, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.67, niveau 2 : positions 51 à 55 = anciennes 2.7A à 2.7E ; 56 = 2.8A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 62, lecons: { "2.7B": 3, "2.7D": 2, "2.8A": 1 },
      courses: { 2: { read: [0, 52, 54, 56], quiz: {}, passed: [] } },
      erreurs: { "lecon:2.7B#3": { n: 1 } as never, "lecon:2.8A#2": { n: 1 } as never, "lecon:2.6A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches2 = COURS[2].fiches;
    // v4.69 : l'ancienne 2.8A est reprise par 2.8A, 2.8B et 2.8C.
    expect(p.courses?.[2]?.read.map((i) => fiches2[i].ref).sort()).toEqual(["2.1A", "2.7B", "2.7C", "2.7G", "2.7H", "2.8A", "2.8B", "2.8C"]);
    expect(p.lecons).toEqual({ "2.7B": 3, "2.7C": 3, "2.7G": 2, "2.7H": 2, "2.8A": 1, "2.8B": 1, "2.8C": 1 });
    // v4.69 : la section 8 est réécrite à son tour, ses erreurs partent.
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:2.6A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 62, courses: { 2: { read: [51, 52, 53, 54, 55], quiz: {}, passed: [7] } } });
    expect(q.courses?.[2]?.acquis).toEqual([7]);
    expect(chapterDone(q, 2, 7)).toBe(true);
  });

  it("v4.69 : la section 8 du niveau 2, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.68, niveau 2 : positions 60 à 63 = anciennes 2.8A à 2.8D ; 64 = 2.9A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 63, lecons: { "2.8A": 3, "2.8C": 2, "2.9A": 1 },
      courses: { 2: { read: [0, 60, 62, 64], quiz: {}, passed: [] } },
      erreurs: { "lecon:2.8A#3": { n: 1 } as never, "lecon:2.9A#2": { n: 1 } as never, "lecon:2.7A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches2 = COURS[2].fiches;
    // v4.70 : l'ancienne 2.9A est reprise par 2.9A et 2.9B, et les erreurs de la section 9 partent.
    expect(p.courses?.[2]?.read.map((i) => fiches2[i].ref).sort()).toEqual(["2.1A", "2.8A", "2.8B", "2.8C", "2.8E", "2.8F", "2.9A", "2.9B"]);
    expect(p.lecons).toEqual({ "2.8A": 3, "2.8B": 3, "2.8C": 3, "2.8E": 2, "2.8F": 2, "2.9A": 1, "2.9B": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:2.7A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 63, courses: { 2: { read: [60, 61, 62, 63], quiz: {}, passed: [8] } } });
    expect(q.courses?.[2]?.acquis).toEqual([8]);
    expect(chapterDone(q, 2, 8)).toBe(true);
  });

  it("v4.70 : la section 9 du niveau 2, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.69, niveau 2 : positions 68 à 71 = anciennes 2.9A à 2.9D ; 72 = 2.10A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 64, lecons: { "2.9B": 3, "2.9D": 2, "2.10A": 1 },
      courses: { 2: { read: [0, 69, 71, 72], quiz: {}, passed: [] } },
      erreurs: { "lecon:2.9B#3": { n: 1 } as never, "lecon:2.10A#2": { n: 1 } as never, "lecon:2.8A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches2 = COURS[2].fiches;
    // v4.71 : l'ancienne 2.10A est reprise par 2.10A et 2.10B, et les erreurs de la section 10 partent.
    expect(p.courses?.[2]?.read.map((i) => fiches2[i].ref).sort()).toEqual(["2.10A", "2.10B", "2.1A", "2.9C", "2.9D", "2.9E", "2.9G", "2.9H"]);
    expect(p.lecons).toEqual({ "2.9C": 3, "2.9D": 3, "2.9E": 3, "2.9G": 2, "2.9H": 2, "2.10A": 1, "2.10B": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:2.8A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 64, courses: { 2: { read: [68, 69, 70, 71], quiz: {}, passed: [9] } } });
    expect(q.courses?.[2]?.acquis).toEqual([9]);
    expect(chapterDone(q, 2, 9)).toBe(true);
  });

  it("v4.71 : la section 10 du niveau 2, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.70, niveau 2 : positions 76 à 79 = anciennes 2.10A à 2.10D.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 65, lecons: { "2.10A": 3, "2.10D": 2 },
      courses: { 2: { read: [0, 76, 79], quiz: {}, passed: [] } },
      erreurs: { "lecon:2.10A#3": { n: 1 } as never, "lecon:2.9A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches2 = COURS[2].fiches;
    expect(p.courses?.[2]?.read.map((i) => fiches2[i].ref).sort()).toEqual(["2.10A", "2.10B", "2.10F", "2.10G", "2.10H", "2.1A"]);
    expect(p.lecons).toEqual({ "2.10A": 3, "2.10B": 3, "2.10F": 2, "2.10G": 2, "2.10H": 2 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:2.9A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 65, courses: { 2: { read: [76, 77, 78, 79], quiz: {}, passed: [10] } } });
    expect(q.courses?.[2]?.acquis).toEqual([10]);
    expect(chapterDone(q, 2, 10)).toBe(true);
    // Le niveau 2 est entièrement réécrit : 84 leçons.
    expect(fiches2.length).toBe(84);
  });

  it("v4.72 : la section 1 du niveau 3, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.71, niveau 3 : positions 0 à 3 = anciennes 3.1A à 3.1D ; 4 = 3.2A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 66, lecons: { "3.1B": 3, "3.2A": 1, "2.1A": 2 },
      courses: { 3: { read: [0, 1, 3, 4], quiz: {}, passed: [] } },
      erreurs: { "lecon:3.1B#2": { n: 1 } as never, "lecon:3.2A#1": { n: 1 } as never, "lecon:2.1A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches3 = COURS[3].fiches;
    // v4.73 : l'ancienne 3.2A est reprise par 3.2A, 3.2B et 3.2C, et les erreurs de la section 2 partent.
    expect(p.courses?.[3]?.read.map((i) => fiches3[i].ref).sort()).toEqual(["3.1A", "3.1B", "3.1C", "3.1D", "3.1E", "3.1H", "3.1I", "3.1J", "3.2A", "3.2B", "3.2C"]);
    expect(p.lecons).toEqual({ "3.1C": 3, "3.1D": 3, "3.1E": 3, "3.2A": 1, "3.2B": 1, "3.2C": 1, "2.1A": 2 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:2.1A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 66, courses: { 3: { read: [0, 1, 2, 3], quiz: {}, passed: [1] } } });
    expect(q.courses?.[3]?.acquis).toEqual([1]);
    expect(chapterDone(q, 3, 1)).toBe(true);
  });

  it("v4.73 : la section 2 du niveau 3, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.72, niveau 3 : positions 10 à 13 = anciennes 3.2A à 3.2D ; 14 = 3.3A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 67, lecons: { "3.2B": 3, "3.2D": 2, "3.3A": 1 },
      courses: { 3: { read: [0, 11, 13, 14], quiz: {}, passed: [] } },
      erreurs: { "lecon:3.2B#2": { n: 1 } as never, "lecon:3.3A#1": { n: 1 } as never, "lecon:3.1A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches3 = COURS[3].fiches;
    // v4.74 : l'ancienne 3.3A est reprise par 3.3A et 3.3B, et les erreurs de la section 3 partent.
    expect(p.courses?.[3]?.read.map((i) => fiches3[i].ref).sort()).toEqual(["3.1A", "3.2D", "3.2E", "3.2H", "3.2I", "3.3A", "3.3B"]);
    expect(p.lecons).toEqual({ "3.2D": 3, "3.2E": 3, "3.2H": 2, "3.2I": 2, "3.3A": 1, "3.3B": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:3.1A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 67, courses: { 3: { read: [10, 11, 12, 13], quiz: {}, passed: [2] } } });
    expect(q.courses?.[3]?.acquis).toEqual([2]);
    expect(chapterDone(q, 3, 2)).toBe(true);
  });

  it("v4.74 : la section 3 du niveau 3, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.73, niveau 3 : positions 19 à 22 = anciennes 3.3A à 3.3D ; 23 = 3.4A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 68, lecons: { "3.3B": 3, "3.3D": 2, "3.4A": 1 },
      courses: { 3: { read: [0, 20, 22, 23], quiz: {}, passed: [] } },
      erreurs: { "lecon:3.3B#2": { n: 1 } as never, "lecon:3.4A#1": { n: 1 } as never, "lecon:3.2A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches3 = COURS[3].fiches;
    expect(p.courses?.[3]?.read.map((i) => fiches3[i].ref).sort()).toEqual(["3.1A", "3.3C", "3.3D", "3.3F", "3.3G", "3.4A"]);
    expect(p.lecons).toEqual({ "3.3C": 3, "3.3D": 3, "3.3F": 2, "3.3G": 2, "3.4A": 1 });
    // v4.75 : les erreurs de la section 4 partent avec sa réécriture.
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:3.2A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 68, courses: { 3: { read: [19, 20, 21, 22], quiz: {}, passed: [3] } } });
    expect(q.courses?.[3]?.acquis).toEqual([3]);
    expect(chapterDone(q, 3, 3)).toBe(true);
  });

  it("v4.75 : la section 4 du niveau 3, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.74, niveau 3 : positions 26 à 29 = anciennes 3.4A à 3.4D ; 30 = 3.5A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 69, lecons: { "3.4B": 3, "3.4D": 2, "3.5A": 1 },
      courses: { 3: { read: [0, 27, 29, 30], quiz: {}, passed: [] } },
      erreurs: { "lecon:3.4B#2": { n: 1 } as never, "lecon:3.5A#1": { n: 1 } as never, "lecon:3.3A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches3 = COURS[3].fiches;
    expect(p.courses?.[3]?.read.map((i) => fiches3[i].ref).sort()).toEqual(["3.1A", "3.4B", "3.4C", "3.4F", "3.4G", "3.4H", "3.5A", "3.5B", "3.5C"]);
    expect(p.lecons).toEqual({ "3.4B": 3, "3.4C": 3, "3.4F": 2, "3.4G": 2, "3.4H": 2, "3.5A": 1, "3.5B": 1, "3.5C": 1 });
    // v4.76 : l'ancienne 3.5A est reprise par 3.5A, 3.5B et 3.5C, et les erreurs de la section 5 partent.
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:3.3A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 69, courses: { 3: { read: [26, 27, 28, 29], quiz: {}, passed: [4] } } });
    expect(q.courses?.[3]?.acquis).toEqual([4]);
    expect(chapterDone(q, 3, 4)).toBe(true);
  });

  it("v4.76 : la section 5 du niveau 3, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.75, niveau 3 : positions 34 à 37 = anciennes 3.5A à 3.5D ; 38 = 3.6A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 70, lecons: { "3.5B": 3, "3.5C": 2, "3.6A": 1 },
      courses: { 3: { read: [0, 35, 36, 38], quiz: {}, passed: [] } },
      erreurs: { "lecon:3.5B#2": { n: 1 } as never, "lecon:3.6A#1": { n: 1 } as never, "lecon:3.4A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches3 = COURS[3].fiches;
    expect(p.courses?.[3]?.read.map((i) => fiches3[i].ref).sort()).toEqual(["3.1A", "3.5D", "3.5E", "3.5F", "3.5G", "3.6A", "3.6B"]);
    expect(p.lecons).toEqual({ "3.5D": 3, "3.5E": 3, "3.5F": 3, "3.5G": 2, "3.6A": 1, "3.6B": 1 });
    // v4.77 : l'ancienne 3.6A est reprise par 3.6A et 3.6B, et les erreurs de la section 6 partent.
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:3.4A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 70, courses: { 3: { read: [34, 35, 36, 37], quiz: {}, passed: [5] } } });
    expect(q.courses?.[3]?.acquis).toEqual([5]);
    expect(chapterDone(q, 3, 5)).toBe(true);
  });

  it("v4.77 : la section 6 du niveau 3, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.76, niveau 3 : positions 44 à 47 = anciennes 3.6A à 3.6D ; 48 = 3.7A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 71, lecons: { "3.6B": 3, "3.6D": 2, "3.7A": 1 },
      courses: { 3: { read: [0, 45, 47, 48], quiz: {}, passed: [] } },
      erreurs: { "lecon:3.6B#2": { n: 1 } as never, "lecon:3.7A#1": { n: 1 } as never, "lecon:3.5A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches3 = COURS[3].fiches;
    expect(p.courses?.[3]?.read.map((i) => fiches3[i].ref).sort()).toEqual(["3.1A", "3.6C", "3.6D", "3.6G", "3.6H", "3.7A", "3.7B"]);
    expect(p.lecons).toEqual({ "3.6C": 3, "3.6D": 3, "3.6G": 2, "3.6H": 2, "3.7A": 1, "3.7B": 1 });
    // v4.78 : l'ancienne 3.7A est reprise par 3.7A et 3.7B, et les erreurs de la section 7 partent.
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:3.5A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 71, courses: { 3: { read: [44, 45, 46, 47], quiz: {}, passed: [6] } } });
    expect(q.courses?.[3]?.acquis).toEqual([6]);
    expect(chapterDone(q, 3, 6)).toBe(true);
  });

  it("v4.78 : la section 7 du niveau 3, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.77, niveau 3 : positions 52 à 55 = anciennes 3.7A à 3.7D ; 56 = 3.8A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 72, lecons: { "3.7B": 3, "3.7D": 2, "3.8A": 1 },
      courses: { 3: { read: [0, 53, 55, 56], quiz: {}, passed: [] } },
      erreurs: { "lecon:3.7B#2": { n: 1 } as never, "lecon:3.8A#1": { n: 1 } as never, "lecon:3.6A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches3 = COURS[3].fiches;
    expect(p.courses?.[3]?.read.map((i) => fiches3[i].ref).sort()).toEqual(["3.1A", "3.7C", "3.7F", "3.7G", "3.7H", "3.8A", "3.8B", "3.8C"]);
    expect(p.lecons).toEqual({ "3.7C": 3, "3.7F": 2, "3.7G": 2, "3.7H": 2, "3.8A": 1, "3.8B": 1, "3.8C": 1 });
    // v4.79 : l'ancienne 3.8A est reprise par 3.8A, 3.8B et 3.8C, et les erreurs de la section 8 partent.
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:3.6A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 72, courses: { 3: { read: [52, 53, 54, 55], quiz: {}, passed: [7] } } });
    expect(q.courses?.[3]?.acquis).toEqual([7]);
    expect(chapterDone(q, 3, 7)).toBe(true);
  });

  it("v4.79 : la section 8 du niveau 3, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.78, niveau 3 : positions 60 à 63 = anciennes 3.8A à 3.8D ; 64 = 3.9A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 73, lecons: { "3.8B": 3, "3.8C": 2, "3.9A": 1 },
      courses: { 3: { read: [0, 61, 62, 64], quiz: {}, passed: [] } },
      erreurs: { "lecon:3.8B#2": { n: 1 } as never, "lecon:3.9A#1": { n: 1 } as never, "lecon:3.7A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches3 = COURS[3].fiches;
    expect(p.courses?.[3]?.read.map((i) => fiches3[i].ref).sort()).toEqual(["3.1A", "3.8D", "3.8E", "3.8F", "3.9A"]);
    expect(p.lecons).toEqual({ "3.8D": 3, "3.8E": 3, "3.8F": 2, "3.9A": 1 });
    // v4.80 : les erreurs de la section 9 partent avec sa réécriture.
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:3.7A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 73, courses: { 3: { read: [60, 61, 62, 63], quiz: {}, passed: [8] } } });
    expect(q.courses?.[3]?.acquis).toEqual([8]);
    expect(chapterDone(q, 3, 8)).toBe(true);
  });

  it("v4.80 : la section 9 du niveau 3, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.79, niveau 3 : positions 69 à 72 = anciennes 3.9A à 3.9D ; 73 = 3.10A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 74, lecons: { "3.9B": 3, "3.9D": 2, "3.10A": 1 },
      courses: { 3: { read: [0, 70, 72, 73], quiz: {}, passed: [] } },
      erreurs: { "lecon:3.9B#2": { n: 1 } as never, "lecon:3.10A#1": { n: 1 } as never, "lecon:3.8A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches3 = COURS[3].fiches;
    // v4.81 : l'ancienne 3.10A est reprise par 3.10A, 3.10B et 3.10C.
    expect(p.courses?.[3]?.read.map((i) => fiches3[i].ref).sort()).toEqual(["3.10A", "3.10B", "3.10C", "3.1A", "3.9B", "3.9C", "3.9D", "3.9G", "3.9H"]);
    expect(p.lecons).toEqual({ "3.9B": 3, "3.9C": 3, "3.9D": 3, "3.9G": 2, "3.9H": 2, "3.10A": 1, "3.10B": 1, "3.10C": 1 });
    // v4.81 : les erreurs de la section 10 partent avec sa réécriture.
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:3.8A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 74, courses: { 3: { read: [69, 70, 71, 72], quiz: {}, passed: [9] } } });
    expect(q.courses?.[3]?.acquis).toEqual([9]);
    expect(chapterDone(q, 3, 9)).toBe(true);
  });

  it("v4.81 : la section 10 du niveau 3, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.80, niveau 3 : positions 77 à 80 = anciennes 3.10A à 3.10D.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 75, lecons: { "3.10B": 3, "3.10D": 2, "3.9A": 1 },
      courses: { 3: { read: [0, 78, 80], quiz: {}, passed: [] } },
      erreurs: { "lecon:3.10B#2": { n: 1 } as never, "lecon:3.9A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches3 = COURS[3].fiches;
    expect(p.courses?.[3]?.read.map((i) => fiches3[i].ref).sort()).toEqual(["3.10D", "3.10E", "3.10H", "3.10I", "3.1A"]);
    expect(p.lecons).toEqual({ "3.10D": 3, "3.10E": 3, "3.10H": 2, "3.10I": 2, "3.9A": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:3.9A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 75, courses: { 3: { read: [77, 78, 79, 80], quiz: {}, passed: [10] } } });
    expect(q.courses?.[3]?.acquis).toEqual([10]);
    expect(chapterDone(q, 3, 10)).toBe(true);
  });

  it("v4.82 : la section 1 du niveau 4, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.81, niveau 4 : positions 0 à 3 = anciennes 4.1A à 4.1D ; 4 = 4.2A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 76, lecons: { "4.1B": 3, "4.1D": 2, "4.2A": 1, "3.1A": 2 },
      courses: { 4: { read: [1, 3, 4], quiz: {}, passed: [] } },
      erreurs: { "lecon:4.1B#2": { n: 1 } as never, "lecon:4.2A#1": { n: 1 } as never, "lecon:3.1A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches4 = COURS[4].fiches;
    // v4.83 : l'ancienne 4.2A est reprise par 4.2A, 4.2B et 4.2C, et les erreurs de la section 2 partent.
    expect(p.courses?.[4]?.read.map((i) => fiches4[i].ref).sort()).toEqual(["4.1E", "4.1F", "4.1G", "4.1H", "4.1J", "4.2A", "4.2B", "4.2C"]);
    expect(p.lecons).toEqual({ "4.1E": 3, "4.1F": 3, "4.1H": 3, "4.1G": 2, "4.1J": 2, "4.2A": 1, "4.2B": 1, "4.2C": 1, "3.1A": 2 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:3.1A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 76, courses: { 4: { read: [0, 1, 2, 3], quiz: {}, passed: [1] } } });
    expect(q.courses?.[4]?.acquis).toEqual([1]);
    expect(chapterDone(q, 4, 1)).toBe(true);
  });

  it("v4.83 : la section 2 du niveau 4, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.82, niveau 4 : positions 10 à 13 = anciennes 4.2A à 4.2D ; 14 = 4.3A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 77, lecons: { "4.2B": 3, "4.2D": 2, "4.3A": 1 },
      courses: { 4: { read: [0, 11, 13, 14], quiz: {}, passed: [] } },
      erreurs: { "lecon:4.2B#2": { n: 1 } as never, "lecon:4.3A#1": { n: 1 } as never, "lecon:4.1A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches4 = COURS[4].fiches;
    // v4.84 : l'ancienne 4.3A est reprise par 4.3A, 4.3B et 4.3D, et les erreurs de la section 3 partent.
    expect(p.courses?.[4]?.read.map((i) => fiches4[i].ref).sort()).toEqual(["4.1A", "4.2D", "4.2E", "4.2G", "4.2H", "4.2I", "4.3A", "4.3B", "4.3D"]);
    expect(p.lecons).toEqual({ "4.2D": 3, "4.2E": 3, "4.2G": 2, "4.2H": 2, "4.2I": 2, "4.3A": 1, "4.3B": 1, "4.3D": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:4.1A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 77, courses: { 4: { read: [10, 11, 12, 13], quiz: {}, passed: [2] } } });
    expect(q.courses?.[4]?.acquis).toEqual([2]);
    expect(chapterDone(q, 4, 2)).toBe(true);
  });

  it("v4.84 : la section 3 du niveau 4, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.83, niveau 4 : positions 19 à 22 = anciennes 4.3A à 4.3D ; 23 = 4.4A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 78, lecons: { "4.3B": 3, "4.3C": 2, "4.4A": 1 },
      courses: { 4: { read: [0, 20, 21, 23], quiz: {}, passed: [] } },
      erreurs: { "lecon:4.3B#2": { n: 1 } as never, "lecon:4.4A#1": { n: 1 } as never, "lecon:4.2A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches4 = COURS[4].fiches;
    // v4.85 : l'ancienne 4.4A est reprise par 4.4A et 4.4B, et les erreurs de la section 4 partent.
    expect(p.courses?.[4]?.read.map((i) => fiches4[i].ref).sort()).toEqual(["4.1A", "4.3C", "4.3E", "4.3F", "4.4A", "4.4B"]);
    expect(p.lecons).toEqual({ "4.3C": 3, "4.3E": 2, "4.3F": 2, "4.4A": 1, "4.4B": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:4.2A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 78, courses: { 4: { read: [19, 20, 21, 22], quiz: {}, passed: [3] } } });
    expect(q.courses?.[4]?.acquis).toEqual([3]);
    expect(chapterDone(q, 4, 3)).toBe(true);
  });

  it("v4.85 : la section 4 du niveau 4, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.84, niveau 4 : positions 27 à 30 = anciennes 4.4A à 4.4D ; 31 = 4.5A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 79, lecons: { "4.4B": 3, "4.4C": 2, "4.5A": 1 },
      courses: { 4: { read: [0, 28, 29, 31], quiz: {}, passed: [] } },
      erreurs: { "lecon:4.4B#2": { n: 1 } as never, "lecon:4.5A#1": { n: 1 } as never, "lecon:4.3A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches4 = COURS[4].fiches;
    // v4.86 : l'ancienne 4.5A est reprise par 4.5A, 4.5B et 4.5C, et les erreurs de la section 5 partent.
    expect(p.courses?.[4]?.read.map((i) => fiches4[i].ref).sort()).toEqual(["4.1A", "4.4C", "4.4D", "4.4E", "4.4F", "4.4H", "4.5A", "4.5B", "4.5C"]);
    expect(p.lecons).toEqual({ "4.4C": 3, "4.4D": 3, "4.4E": 2, "4.4F": 2, "4.4H": 2, "4.5A": 1, "4.5B": 1, "4.5C": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:4.3A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 79, courses: { 4: { read: [27, 28, 29, 30], quiz: {}, passed: [4] } } });
    expect(q.courses?.[4]?.acquis).toEqual([4]);
    expect(chapterDone(q, 4, 4)).toBe(true);
  });

  it("v4.86 : la section 5 du niveau 4, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.85, niveau 4 : positions 35 à 38 = anciennes 4.5A à 4.5D ; 39 = 4.6A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 80, lecons: { "4.5B": 3, "4.5D": 2, "4.6A": 1 },
      courses: { 4: { read: [0, 36, 38, 39], quiz: {}, passed: [] } },
      erreurs: { "lecon:4.5B#2": { n: 1 } as never, "lecon:4.6A#1": { n: 1 } as never, "lecon:4.4A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches4 = COURS[4].fiches;
    // v4.87 : l'ancienne 4.6A est reprise par 4.6A et 4.6B, et les erreurs de la section 6 partent.
    expect(p.courses?.[4]?.read.map((i) => fiches4[i].ref).sort()).toEqual(["4.1A", "4.5D", "4.5E", "4.5G", "4.5H", "4.6A", "4.6B"]);
    expect(p.lecons).toEqual({ "4.5D": 3, "4.5E": 3, "4.5G": 2, "4.5H": 2, "4.6A": 1, "4.6B": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:4.4A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 80, courses: { 4: { read: [35, 36, 37, 38], quiz: {}, passed: [5] } } });
    expect(q.courses?.[4]?.acquis).toEqual([5]);
    expect(chapterDone(q, 4, 5)).toBe(true);
  });

  it("v4.87 : la section 6 du niveau 4, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.86, niveau 4 : positions 43 à 46 = anciennes 4.6A à 4.6D ; 47 = 4.7A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 81, lecons: { "4.6B": 3, "4.6D": 2, "4.7A": 1 },
      courses: { 4: { read: [0, 44, 46, 47], quiz: {}, passed: [] } },
      erreurs: { "lecon:4.6B#2": { n: 1 } as never, "lecon:4.7A#1": { n: 1 } as never, "lecon:4.5A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches4 = COURS[4].fiches;
    // v4.88 : l'ancienne 4.7A est reprise par 4.7A et 4.7B, et les erreurs de la section 7 partent.
    expect(p.courses?.[4]?.read.map((i) => fiches4[i].ref).sort()).toEqual(["4.1A", "4.6C", "4.6D", "4.6F", "4.6G", "4.6H", "4.7A", "4.7B"]);
    expect(p.lecons).toEqual({ "4.6C": 3, "4.6D": 3, "4.6H": 3, "4.6F": 2, "4.6G": 2, "4.7A": 1, "4.7B": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:4.5A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 81, courses: { 4: { read: [43, 44, 45, 46], quiz: {}, passed: [6] } } });
    expect(q.courses?.[4]?.acquis).toEqual([6]);
    expect(chapterDone(q, 4, 6)).toBe(true);
  });

  it("v4.88 : la section 7 du niveau 4, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.87, niveau 4 : positions 51 à 54 = anciennes 4.7A à 4.7D ; 55 = 4.8A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 82, lecons: { "4.7B": 3, "4.7D": 2, "4.8A": 1 },
      courses: { 4: { read: [0, 52, 54, 55], quiz: {}, passed: [] } },
      erreurs: { "lecon:4.7B#2": { n: 1 } as never, "lecon:4.8A#1": { n: 1 } as never, "lecon:4.6A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches4 = COURS[4].fiches;
    // v4.89 : l'ancienne 4.8A est reprise par 4.8A et 4.8B, et les erreurs de la section 8 partent.
    expect(p.courses?.[4]?.read.map((i) => fiches4[i].ref).sort()).toEqual(["4.1A", "4.7C", "4.7D", "4.7G", "4.7H", "4.8A", "4.8B"]);
    expect(p.lecons).toEqual({ "4.7C": 3, "4.7D": 3, "4.7G": 2, "4.7H": 2, "4.8A": 1, "4.8B": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:4.6A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 82, courses: { 4: { read: [51, 52, 53, 54], quiz: {}, passed: [7] } } });
    expect(q.courses?.[4]?.acquis).toEqual([7]);
    expect(chapterDone(q, 4, 7)).toBe(true);
  });

  it("v4.89 : la section 8 du niveau 4, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.88, niveau 4 : positions 59 à 62 = anciennes 4.8A à 4.8D ; 63 = 4.9A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 83, lecons: { "4.8B": 3, "4.8D": 2, "4.9A": 1 },
      courses: { 4: { read: [0, 60, 62, 63], quiz: {}, passed: [] } },
      erreurs: { "lecon:4.8B#2": { n: 1 } as never, "lecon:4.9A#1": { n: 1 } as never, "lecon:4.7A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches4 = COURS[4].fiches;
    // v4.90 : l'ancienne 4.9A (l'intégrateur) est reprise par 4.9D, et les erreurs de la section 9 partent.
    expect(p.courses?.[4]?.read.map((i) => fiches4[i].ref).sort()).toEqual(["4.1A", "4.8C", "4.8D", "4.8G", "4.8H", "4.9D"]);
    expect(p.lecons).toEqual({ "4.8C": 3, "4.8D": 3, "4.8G": 2, "4.8H": 2, "4.9D": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:4.7A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 83, courses: { 4: { read: [59, 60, 61, 62], quiz: {}, passed: [8] } } });
    expect(q.courses?.[4]?.acquis).toEqual([8]);
    expect(chapterDone(q, 4, 8)).toBe(true);
  });

  it("v4.90 : la section 9 du niveau 4, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.89, niveau 4 : positions 67 à 70 = anciennes 4.9A à 4.9D ; 71 = 4.10A.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 84, lecons: { "4.9B": 3, "4.9D": 2, "4.10A": 1 },
      courses: { 4: { read: [0, 68, 70, 71], quiz: {}, passed: [] } },
      erreurs: { "lecon:4.9B#2": { n: 1 } as never, "lecon:4.10A#1": { n: 1 } as never, "lecon:4.8A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches4 = COURS[4].fiches;
    // v4.91 : l'ancienne 4.10A est reprise par 4.10A et 4.10B, et les erreurs de la section 10 partent.
    expect(p.courses?.[4]?.read.map((i) => fiches4[i].ref).sort()).toEqual(["4.10A", "4.10B", "4.1A", "4.9A", "4.9B", "4.9E", "4.9F", "4.9G", "4.9H"]);
    expect(p.lecons).toEqual({ "4.9A": 3, "4.9B": 3, "4.9E": 2, "4.9F": 2, "4.9G": 2, "4.9H": 2, "4.10A": 1, "4.10B": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:4.8A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 84, courses: { 4: { read: [67, 68, 69, 70], quiz: {}, passed: [9] } } });
    expect(q.courses?.[4]?.acquis).toEqual([9]);
    expect(chapterDone(q, 4, 9)).toBe(true);
  });

  it("v4.91 : la section 10 du niveau 4, réécrite, reprend la lecture et les étoiles des anciennes leçons", () => {
    // v4.90, niveau 4 : positions 75 à 78 = anciennes 4.10A à 4.10D, les dernières du niveau.
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 85, lecons: { "4.10B": 3, "4.10C": 2 },
      courses: { 4: { read: [0, 76, 77], quiz: {}, passed: [] } },
      erreurs: { "lecon:4.10B#2": { n: 1 } as never, "lecon:4.9A#1": { n: 1 } as never },
    });
    expect(p.coursV).toBe(COURS_V);
    const fiches4 = COURS[4].fiches;
    expect(fiches4).toHaveLength(83);
    expect(p.courses?.[4]?.read.map((i) => fiches4[i].ref).sort()).toEqual(["4.10C", "4.10D", "4.10E", "4.10F", "4.10G", "4.1A"]);
    expect(p.lecons).toEqual({ "4.10C": 3, "4.10D": 3, "4.10E": 2, "4.10F": 2, "4.10G": 2 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["lecon:4.9A#1"]);
    const q = migrate({ ...EMPTY_PROGRESS, coursV: 85, courses: { 4: { read: [75, 76, 77, 78], quiz: {}, passed: [10] } } });
    expect(q.courses?.[4]?.acquis).toEqual([10]);
    expect(chapterDone(q, 4, 10)).toBe(true);
  });

  it("niveaux 2 à 4 : chaque table de reprise suit l'ordre de lecture, section par section", () => {
    const rang = (ref: string) => { const [, sec, l] = /^\d\.(\d+)([A-Z])$/.exec(ref)!; return Number(sec) * 100 + l.charCodeAt(0); };
    for (const rep of [...REPRISES_2, ...REPRISES_3, ...REPRISES_4]) {
      const refs = rep.ordre.map(([ref]) => ref);
      expect(refs).toEqual([...refs].sort((a, b) => rang(a) - rang(b)));
    }
  });

  it("v4.42 : une progression sur les anciennes leçons est reprise sur les nouvelles", () => {
    // Anciennes positions 0 et 1 (section 1) lues, plus 1.2.6 (zener, position 11) avec 3 étoiles.
    const p = migrate({ ...EMPTY_PROGRESS, coursV: 42, read: [0, 1, 11], lecons: { "1.1": 2, "1.1 B": 3, "1.2.6": 3 }, erreurs: { "lecon:1.2.6#3": { n: 1 } as never, "defi:x": { n: 1 } as never } });
    expect(p.coursV).toBe(COURS_V);
    expect(p.acquis).toContain(1);
    expect(p.acquis).not.toContain(2);
    // La zener (6D en v4.43) est devenue 6E en v4.44.
    // v4.53 : l'ancienne 1A est reprise par 1A et 1E, l'ancienne 1B par 1F.
    expect(p.lecons).toEqual({ "1A": 2, "1E": 2, "1F": 3, "6I": 3 });
    expect(p.read.map((i) => FICHES[i].ref).sort()).toEqual(["1A", "1E", "1F", "6I"]);
    expect(Object.keys(p.erreurs ?? {})).toEqual(["defi:x"]);
  });

  it("v4.44 : une progression rangée dans l'ancien ordre suit ses leçons dans le nouveau", () => {
    // Anciennes positions : 41 = 9A (interrupteurs), 44 = 10A (multimètre), 21 = 5A (bobine).
    const p = migrate({
      ...EMPTY_PROGRESS, coursV: 43, read: [0, 41, 44, 21], acquis: [1, 9], quizPassed: [3, 9], lecons: { "9A": 3, "10A": 2, "5C": 1 },
      erreurs: { "lecon:9A#2": { n: 1 } as never, "defi:x": { n: 1 } as never }, revision: { boxes: { "lecon:10C#1": { b: 1, due: "2026-12-10" } }, jours: {} },
      bosses: { "1.9": { date: "2026-12-09", best: 60, lives: 2, wins: 1 }, "2.3": { date: "2026-12-09", best: 60, lives: 2, wins: 1 } },
    });
    expect(p.coursV).toBe(COURS_V);
    expect(p.read.map((i) => FICHES[i].ref).sort()).toEqual(["1A", "1E", "3A", "3B", "3C", "4K", "7A", "7B", "7C"]);
    expect(p.lecons).toEqual({ "3A": 3, "3B": 3, "3C": 3, "4K": 2, "6A": 1 });
    expect(Object.keys(p.erreurs ?? {}).sort()).toEqual(["defi:x"]);
    // v4.61 : la section 10 est réécrite, la fiche de révision de l'ancienne leçon part avec elle.
    expect(Object.keys(p.revision?.boxes ?? {})).toEqual([]);
    expect(p.acquis).toEqual([1, 3]);
    expect(p.quizPassed).toEqual([3, 4]);
    // Le boss 2.3 de l'ancien niveau 2 suit, lui, la refonte du niveau 2 (v4.45) : section 5.
    expect(Object.keys(p.bosses ?? {}).sort()).toEqual(["1.3", "2.5"]);
    // Une progression déjà en v4.44 n'est pas retouchée.
    expect(migrate({ ...EMPTY_PROGRESS, acquis: [3], quizPassed: [3] }).acquis).toEqual([3]);
  });

  it("v4.45 : le niveau 2 passe à 10 sections, quiz réussis et boss suivent", () => {
    const p = migrate({ ...EMPTY_PROGRESS, coursV: 44, courses: { 2: { read: [0, 3, 7], quiz: {}, passed: [1, 3, 6] } }, bosses: { "1.4": 3, "2.1": 2, "2.6": 1 } });
    expect(p.coursV).toBe(COURS_V);
    expect(p.courses[2]).toEqual({ read: [], quiz: {}, passed: [1, 5, 9] });
    expect(p.bosses).toEqual({ "1.4": 3, "2.2": 2, "2.9": 1 });
    // Déjà en v4.45 : rien ne bouge.
    const q = migrate({ ...EMPTY_PROGRESS, courses: { 2: { read: [4], quiz: {}, passed: [6] } }, bosses: { "2.6": 2 } });
    expect(q.courses[2]).toEqual({ read: [4], quiz: {}, passed: [6] });
    expect(q.bosses).toEqual({ "2.6": 2 });
  });

  it("v4.47 : le niveau 3 passe à 10 sections, quiz réussis et boss suivent", () => {
    const p = migrate({ ...EMPTY_PROGRESS, coursV: 45, courses: { 3: { read: [0, 2], quiz: {}, passed: [2, 4, 6] } }, bosses: { "2.4": 3, "3.2": 2, "3.5": 1, "3.6": 3 } });
    expect(p.coursV).toBe(COURS_V);
    expect(p.courses[3]).toEqual({ read: [], quiz: {}, passed: [5, 8, 10] });
    expect(p.bosses).toEqual({ "2.4": 3, "3.5": 2, "3.7": 1, "3.10": 3 });
    const q = migrate({ ...EMPTY_PROGRESS, courses: { 3: { read: [4], quiz: {}, passed: [9] } }, bosses: { "3.9": 2 } });
    expect(q.courses[3]).toEqual({ read: [4], quiz: {}, passed: [9] });
    expect(q.bosses).toEqual({ "3.9": 2 });
  });

  it("v4.50 : le niveau 4 passe à 10 sections, quiz réussis et boss suivent", () => {
    const p = migrate({ ...EMPTY_PROGRESS, coursV: 46, courses: { 4: { read: [0, 3], quiz: {}, passed: [1, 4, 7, 9] } }, bosses: { "3.4": 3, "4.4": 2, "4.8": 1, "4.9": 3 } });
    expect(p.coursV).toBe(COURS_V);
    expect(p.courses[4]).toEqual({ read: [], quiz: {}, passed: [1, 4, 6, 10] });
    expect(p.bosses).toEqual({ "3.4": 3, "4.6": 2, "4.7": 1, "4.10": 3 });
    const q = migrate({ ...EMPTY_PROGRESS, courses: { 4: { read: [2], quiz: {}, passed: [9] } }, bosses: { "4.9": 2 } });
    expect(q.courses[4]).toEqual({ read: [2], quiz: {}, passed: [9] });
    expect(q.bosses).toEqual({ "4.9": 2 });
  });
});
