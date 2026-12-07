import { describe, expect, it } from "vitest";
import { FICHES_4, CHAPITRES_4, QUIZ_4 } from "./cours";
import { SCHEMA_IDS } from "@/components/schemas";

describe("cours du niveau 4", () => {
  it("chaque section a des fiches, et chaque schéma cité existe", () => {
    CHAPITRES_4.forEach((_, c) => expect(FICHES_4.filter((f) => f.chapitre === c + 1).length, `4.${c + 1}`).toBeGreaterThanOrEqual(3));
    for (const f of FICHES_4) for (const b of f.blocs) if (b.kind === "schema") expect(SCHEMA_IDS, b.id).toContain(b.id);
    expect(QUIZ_4.length).toBeGreaterThanOrEqual(72);
  });
});
