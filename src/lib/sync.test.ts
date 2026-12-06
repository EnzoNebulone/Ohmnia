import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, type Progress } from "./progress";
import { choose } from "./sync";

const profile = { name: "Michel", color: "#1740a6", goal: "pro" as const, createdAt: "2026-12-06" };
const make = (xp: number, updatedAt: number): Progress => ({ ...EMPTY_PROGRESS, profile, xp, updatedAt });

describe("synchronisation", () => {
  it("envoie la progression locale quand rien n'est en ligne", () => {
    expect(choose(make(100, 1), null)).toBe("local");
    expect(choose(make(100, 1), EMPTY_PROGRESS)).toBe("local");
  });
  it("récupère la sauvegarde en ligne sur un navigateur vierge", () => {
    expect(choose(EMPTY_PROGRESS, make(300, 1))).toBe("remote");
  });
  it("garde la version modifiée en dernier", () => {
    expect(choose(make(100, 2000), make(300, 1000))).toBe("local");
    expect(choose(make(100, 1000), make(300, 2000))).toBe("remote");
  });
  it("garde la version locale à égalité", () => {
    expect(choose(make(100, 1000), make(300, 1000))).toBe("local");
  });
});
