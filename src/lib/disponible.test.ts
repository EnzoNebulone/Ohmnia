import { describe, expect, it } from "vitest";
import { disponible } from "./disponible";
import { EMPTY_PROGRESS, type Progress } from "./progress";

const err = (ok?: string) => ({ kind: "defi" as const, titre: "t", detail: "d", first: "2026-12-01", last: "2026-12-01", n: 1, ok });

describe("disponible : carnet", () => {
  it("fermé sans erreur ouverte, même en mode test", () => {
    expect(disponible(EMPTY_PROGRESS).carnet.open).toBe(false);
    expect(disponible({ ...EMPTY_PROGRESS, sandbox: true }).carnet.open).toBe(false);
    const corrigee: Progress = { ...EMPTY_PROGRESS, sandbox: true, erreurs: { a: err("2026-12-02") } };
    expect(disponible(corrigee).carnet.open).toBe(false);
  });
  it("ouvert dès qu'une erreur est à revoir", () => {
    expect(disponible({ ...EMPTY_PROGRESS, erreurs: { a: err() } }).carnet.open).toBe(true);
    expect(disponible({ ...EMPTY_PROGRESS, sandbox: true, erreurs: { a: err() } }).carnet.open).toBe(true);
  });
});
