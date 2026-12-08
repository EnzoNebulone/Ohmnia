import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS } from "./progress";
import { LAST_LEVEL, PARCOURS, nodeDone } from "./parcours";
import { allBadges } from "./recompenses";
import { SOLDE_TEST, toutDebloque } from "./toutDebloque";

describe("mode test : tout débloqué", () => {
  const p = toutDebloque(EMPTY_PROGRESS, "2026-12-08");
  it("valide chaque étape du fil rouge et certifie chaque niveau construit", () => {
    expect(PARCOURS.filter((n) => !nodeDone(p, n)).map((n) => n.id)).toEqual([]);
    for (let n = 1; n <= LAST_LEVEL; n++) expect(p.certificates[`niveau${n}`]).toBeTruthy();
  });
  it("donne tous les badges, la bourse et reste un bac à sable", () => {
    expect(allBadges(p).every((b) => p.badges.includes(b.id))).toBe(true);
    expect(p.credits?.solde).toBe(SOLDE_TEST);
    expect(p.sandbox).toBe(true);
  });
});
