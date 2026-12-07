import { describe, expect, it } from "vitest";
import { CHAPITRES, FICHES, LEGACY_FICHES, ORDER, QUIZ } from "./cours";
import { SCHEMA_IDS } from "@/components/schemas";
import { EMPTY_PROGRESS, migrate } from "@/lib/progress";
import { chapterDone } from "@/lib/parcours";

describe("cours du niveau 1 (v3.0, sections 1.1 à 1.10 du livre)", () => {
  it("10 sections, chacune avec au moins deux fiches", () => {
    expect(CHAPITRES).toHaveLength(10);
    expect(CHAPITRES[0]).toBe("Introduction");
    CHAPITRES.forEach((_, c) => expect(FICHES.filter((f) => f.chapitre === c + 1).length, CHAPITRES[c]).toBeGreaterThanOrEqual(2));
  });

  it("les anciennes fiches gardent leur position", () => {
    FICHES.slice(0, LEGACY_FICHES).forEach((f, i) => expect(f.legacy).toBe(i));
    expect(FICHES.slice(LEGACY_FICHES).every((f) => f.legacy === undefined)).toBe(true);
    expect(FICHES[0].title).toBe("Tension, courant, résistance");
    expect(FICHES[20].title).toBe("La méthode de recherche");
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
    expect(p.coursV).toBe(30);
    expect(p.acquis).toEqual([2]);
    expect(p.quizPassed).toEqual([2, 3]);
    expect(chapterDone(p, 1, 2)).toBe(true);
    expect(chapterDone(p, 1, 3)).toBe(false);
    // L'ancien niveau 2 disparaît, la certification du niveau 1 reste.
    expect(p.courses[2]).toBeUndefined();
    expect(Object.keys(p.certificates)).toEqual(["niveau1"]);
    // Une progression déjà à jour n'est pas retouchée, et un nouveau profil doit tout lire.
    expect(migrate({ ...EMPTY_PROGRESS, read: [0, 1, 2, 3] }).acquis).toBeUndefined();
    expect(chapterDone({ ...EMPTY_PROGRESS, read: [0, 1, 2, 3], quizPassed: [1] }, 1, 1)).toBe(false);
  });
});
