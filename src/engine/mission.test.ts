import { describe, expect, it } from "vitest";
import { MISSIONS } from "@/content/niveau-1";
import { E12 } from "./e12";
import { gradeMission, parseMission } from "./mission";

const veilleuse = MISSIONS.find((m) => m.id === "veilleuse")!;

describe("correction des missions", () => {
  it("donne 3 étoiles à une bonne réponse du premier coup", () => {
    expect(gradeMission(veilleuse, { ohms: 1000, reversed: false, tryNumber: 1 }).stars).toBe(3);
  });
  it("donne 2 étoiles à une bonne réponse après un échec", () => {
    expect(gradeMission(veilleuse, { ohms: 1000, reversed: false, tryNumber: 2 }).stars).toBe(2);
  });
  it("donne 1 étoile hors de la plage", () => {
    expect(gradeMission(veilleuse, { ohms: 470, reversed: false, tryNumber: 1 }).stars).toBe(1);
  });
  it("donne 0 étoile si la LED grille ou est retournée", () => {
    expect(gradeMission(veilleuse, { ohms: 10, reversed: false, tryNumber: 1 }).stars).toBe(0);
    expect(gradeMission(veilleuse, { ohms: 1000, reversed: true, tryNumber: 1 }).stars).toBe(0);
  });
  it.each(MISSIONS)("la mission $id a au moins une solution dans la série E12", (m) => {
    const ok = E12.filter((r) => gradeMission(m, { ohms: r, reversed: false, tryNumber: 1 }).stars === 3);
    expect(ok.length).toBeGreaterThan(0);
  });
  it("refuse une mission mal formée", () => {
    expect(() => parseMission({ id: "x", title: "x", setup: { volts: 9, ledCount: 4 } })).toThrow(/ledCount/);
  });
});
