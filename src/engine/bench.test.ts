import { describe, expect, it } from "vitest";
import { readBench } from "./bench";
import { colorBands, E12, formatOhms, nearestE12, BAND_COLORS, GOLD } from "./e12";

const base = { volts: 9, ledColor: "rouge" as const, ledCount: 1 as const, ohms: 470, reversed: false, closed: true };

describe("banc du niveau 1", () => {
  it("mesure le courant d'une LED rouge sur 9 V avec 470 Ω", () => {
    const b = readBench(base);
    expect(b.current * 1000).toBeCloseTo(14.8, 1);
    expect(b.lit).toBe(true);
    expect(b.ledVolts).toBeCloseTo(2.03, 2);
  });
  it("ne mesure rien interrupteur ouvert", () => {
    const b = readBench({ ...base, closed: false });
    expect(b.current).toBeLessThan(1e-6);
    expect(b.lit).toBe(false);
  });
  it("grille la LED sans résistance", () => {
    expect(readBench({ ...base, ohms: null }).burnt).toBe(true);
  });
  it("ne conduit pas LED retournée", () => {
    const b = readBench({ ...base, reversed: true });
    expect(b.lit).toBe(false);
    expect(b.ledVolts).toBeCloseTo(9, 1);
  });
});

describe("série E12", () => {
  it("contient 61 valeurs de 10 Ω à 1 MΩ", () => {
    expect(E12).toHaveLength(61);
    expect(E12[0]).toBe(10);
    expect(E12.at(-1)).toBe(1000000);
  });
  it("donne les anneaux jaune, violet, marron, or pour 470 Ω", () => {
    expect(colorBands(470)).toEqual([BAND_COLORS[4], BAND_COLORS[7], BAND_COLORS[1], GOLD]);
  });
  it("formate les valeurs en français", () => {
    expect(formatOhms(470)).toBe("470 Ω");
    expect(formatOhms(4700)).toBe("4,7 kΩ");
    expect(formatOhms(1000)).toBe("1 kΩ");
  });
  it("trouve la valeur normalisée la plus proche", () => {
    expect(nearestE12(300)).toBe(270);
    expect(nearestE12(330)).toBe(330);
  });
});
