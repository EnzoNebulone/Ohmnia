import { describe, expect, it } from "vitest";
import { disponible } from "./disponible";
import { EMPTY_PROGRESS } from "./progress";

describe("disponible : carnet", () => {
  it("toujours ouvert, même vide", () => {
    expect(disponible(EMPTY_PROGRESS).carnet.open).toBe(true);
    expect(disponible({ ...EMPTY_PROGRESS, sandbox: true }).carnet.open).toBe(true);
  });
});
