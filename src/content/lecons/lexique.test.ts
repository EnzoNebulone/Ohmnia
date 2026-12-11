import { describe, expect, it } from "vitest";
import type { Lecon } from "./types";
import { LECONS_1 } from "./niveau-1";
import { LECONS_2 } from "./niveau-2";
import { LECONS_3 } from "./niveau-3";
import { LECONS_4 } from "./niveau-4";
import { LEXIQUE, rangLecon, rangRef, texteLecon } from "./lexique";

const NIVEAUX: Record<number, Lecon[]> = { 1: LECONS_1, 2: LECONS_2, 3: LECONS_3, 4: LECONS_4 };
/** Sections déjà réécrites pour un débutant complet : la règle s'y applique. */
const REECRITES: [number, Lecon][] = [
  ...LECONS_1.map((l): [number, Lecon] => [1, l]),
  ...LECONS_2.map((l): [number, Lecon] => [2, l]),
  ...LECONS_3.map((l): [number, Lecon] => [3, l]),
  ...LECONS_4.filter((l) => l.section <= 10).map((l): [number, Lecon] => [4, l]),
];

describe("lexique : aucun mot avant sa leçon", () => {
  it("chaque mot est employé dans la leçon qui l'introduit", () => {
    for (const x of LEXIQUE) {
      if (!x.ref || !x.motif) continue;
      const l = NIVEAUX[x.niveau].find((y) => y.ref === x.ref);
      expect(l, x.mot).toBeDefined();
      expect(texteLecon(l!), `${x.mot} dans ${x.ref}`).toMatch(x.motif);
    }
  });

  it("aucune leçon réécrite n'emploie un mot expliqué plus tard", () => {
    const fautes: string[] = [];
    for (const [niveau, l] of REECRITES) {
      const txt = texteLecon(l);
      const r = rangLecon(l.ref, l.section);
      for (const x of LEXIQUE) {
        if (!x.motif) continue;
        const tard = !x.ref || x.niveau > niveau || (x.niveau === niveau && rangRef(x.ref) > r);
        const m = tard ? x.motif.exec(txt) : null;
        if (m) fautes.push(`${l.ref} : « ${x.mot} » (${txt.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\n/g, " ")})`);
      }
    }
    expect(fautes).toEqual([]);
  });

  it("les leçons réécrites ouvrent sur un rappel, annoncent la suite et montrent un exemple avant le premier calcul", () => {
    for (const [, l] of REECRITES) {
      const [a] = l.ecrans;
      if (l.ref !== "1A") expect(a.k === "notion" && a.rappel, `${l.ref} rappel`).toBe(true);
      const b = l.ecrans.at(-1)!;
      expect(b.k === "bilan" && !!b.suite, `${l.ref} suite`).toBe(true);
      const c = l.ecrans.findIndex((e) => e.k === "calcul");
      if (c >= 0) expect(l.ecrans.slice(0, c).some((e) => e.k === "exemple"), `${l.ref} exemple avant calcul`).toBe(true);
    }
  });
});
