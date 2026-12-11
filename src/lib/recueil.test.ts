import { describe, expect, it } from "vitest";
import { FINALE_OF, LAST_LEVEL, SECTIONS_OF } from "./parcours";
import { CONCEPTIONS } from "@/engine/conceptions";
import { MONTAGES } from "@/content/niveau-1/montages";
import { defisOf } from "@/engine/defi";

// Les pages Missions, Défis et Établi 3D rangent chaque épreuve dans sa section : aucune ne doit tomber hors des sections sans qu'on l'ait voulu.
describe("pages par type, rangées par section", () => {
  for (let level = 1; level <= LAST_LEVEL; level++) {
    const S = SECTIONS_OF[level];
    it(`niveau ${level} : chaque mission est dans une section ou est la certification`, () => {
      const ids = new Set([...S.flatMap((s) => s.missions), FINALE_OF[level]]);
      expect(CONCEPTIONS.filter((m) => (m.level ?? 1) === level && !ids.has(m.id)).map((m) => m.id)).toEqual([]);
    });
    it(`niveau ${level} : chaque montage est dans une section`, () => {
      const ids = new Set(S.flatMap((s) => s.montages));
      expect(MONTAGES.filter((m) => (m.level ?? 1) === level && !ids.has(m.id)).map((m) => m.id)).toEqual([]);
    });
    it(`niveau ${level} : chaque défi est dans une section`, () => {
      // « Fondamentaux complets » mélange tout le niveau 1 : il est rangé à part, « Pour aller plus loin ».
      const ids = new Set([...S.flatMap((s) => s.defis), "expert"]);
      expect(defisOf(level).filter((d) => !ids.has(d.id)).map((d) => d.id)).toEqual([]);
    });
  }
});

describe("images des cartes de cours et de défi", () => {
  it("chaque section de cours a un schéma connu", async () => {
    const { COURS } = await import("@/content/cours");
    const { SCHEMA_IDS } = await import("@/components/schemas");
    const { coursSchemaOf } = await import("@/components/cardFigures");
    for (const l of [1, 2, 3, 4]) COURS[l].chapitres.forEach((_, i) => {
      const id = coursSchemaOf(l, i + 1);
      expect(id && SCHEMA_IDS.includes(id), `cours ${l}.${i + 1}`).toBe(true);
    });
  });
  it("chaque défi a un schéma", async () => {
    const { DEFIS } = await import("@/engine/defi");
    const { SCHEMA_IDS } = await import("@/components/schemas");
    const { DEFI_SCHEMA, defiFigOf } = await import("@/components/cardFigures");
    for (const d of DEFIS) {
      const alt = DEFI_SCHEMA[d.kinds[0]] ?? DEFI_SCHEMA[d.id];
      expect(!!defiFigOf(d) || (!!alt && SCHEMA_IDS.includes(alt)), d.id).toBe(true);
    }
  });
});
