import { describe, expect, it } from "vitest";
import { gradeCrimp, type CrimpJob } from "./sertissage";

const good: CrimpJob = { wire: 0.5, notch: 0.5, stripMm: 8, twisted: true, ferrule: 0.5, tool: "embout" };

describe("sertissage", () => {
  it("valide un embout bien posé", () => {
    expect(gradeCrimp(good)).toEqual({ ok: true, issues: [], copperOut: 0 });
  });
  it("signale chaque erreur", () => {
    expect(gradeCrimp({ ...good, notch: 1.5 }).issues[0]).toMatch(/trop grande/);
    expect(gradeCrimp({ ...good, notch: 0.75, wire: 1 }).issues[0]).toMatch(/coupés/);
    expect(gradeCrimp({ ...good, stripMm: 11 }).copperOut).toBe(3);
    expect(gradeCrimp({ ...good, stripMm: 5 }).ok).toBe(false);
    expect(gradeCrimp({ ...good, twisted: false }).ok).toBe(false);
    expect(gradeCrimp({ ...good, ferrule: 1 }).issues[0]).toMatch(/glisse/);
    expect(gradeCrimp({ ...good, tool: "plate" }).issues[0]).toMatch(/traction/);
  });
});
