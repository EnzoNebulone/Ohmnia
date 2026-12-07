import { describe, expect, it } from "vitest";
import { FICHES_3, CHAPITRES_3, QUIZ_3 } from "./cours";
import { SCHEMA_IDS } from "@/components/schemas";

describe("cours du niveau 3", () => {
  it("chaque section a des fiches, et chaque schéma cité existe", () => {
    CHAPITRES_3.forEach((_, c) => expect(FICHES_3.filter((f) => f.chapitre === c + 1).length, `3.${c + 1}`).toBeGreaterThanOrEqual(3));
    for (const f of FICHES_3) for (const b of f.blocs) if (b.kind === "schema") expect(SCHEMA_IDS, b.id).toContain(b.id);
    expect(QUIZ_3.length).toBeGreaterThanOrEqual(48);
  });
});
