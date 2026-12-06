import { describe, expect, it } from "vitest";
import { CHAPITRES, FICHES, LEGACY_FICHES, ORDER, QUIZ } from "./cours";
import { SCHEMA_IDS } from "@/components/schemas";
import { EMPTY_PROGRESS, migrate } from "@/lib/progress";
import { chapterDone } from "@/lib/parcours";

describe("cours du niveau 1 (v2.2)", () => {
  it("15 chapitres, chacun avec au moins trois fiches", () => {
    expect(CHAPITRES).toHaveLength(15);
    CHAPITRES.forEach((_, c) => expect(FICHES.filter((f) => f.chapitre === c + 1).length, CHAPITRES[c]).toBeGreaterThanOrEqual(3));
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

  it("un chapitre lu en entier avant la v2.2 reste validé", () => {
    // Ancienne progression : tout le chapitre 1 (fiches 0 à 3) lu, quiz réussi.
    const p = migrate({ read: [0, 1, 2, 3, 4], quizPassed: [1, 2] });
    expect(p.acquis).toEqual([1]);
    expect(chapterDone(p, 1, 1)).toBe(true);
    expect(chapterDone(p, 1, 2)).toBe(false);
    // Une progression déjà à jour n'est pas retouchée, et un nouveau profil doit tout lire.
    expect(migrate({ ...EMPTY_PROGRESS, read: [0, 1, 2, 3] }).acquis).toBeUndefined();
    expect(chapterDone({ ...EMPTY_PROGRESS, read: [0, 1, 2, 3], quizPassed: [1] }, 1, 1)).toBe(false);
  });
});
