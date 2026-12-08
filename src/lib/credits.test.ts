import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS } from "./progress";
import { crediter, fmtCr, noterMatch, solde } from "./credits";

describe("crédits", () => {
  it("créditer, débiter sans passer sous zéro, et garder un journal", () => {
    let p = crediter(EMPTY_PROGRESS, 120, "versus", "2026-12-08");
    p = crediter(p, -500, "achat", "2026-12-08");
    expect(solde(p)).toBe(0);
    expect(p.credits!.journal.length).toBe(2);
    expect(fmtCr(1250)).toMatch(/1\s250 cr/);
  });
  it("le palmarès du versus", () => {
    let p = noterMatch(EMPTY_PROGRESS, "expert", false, 200);
    p = noterMatch(p, "expert", true, 180);
    p = noterMatch(p, "expert", true, 150);
    expect(p.versus).toMatchObject({ joues: 3, gagnes: 2 });
    expect(p.versus!.parBot.expert.best).toBe(150);
  });
});
