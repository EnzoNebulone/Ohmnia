import { describe, expect, it } from "vitest";
import { LECONS_1 } from "./niveau-1";
import { LEXIQUE, rangLecon, texteLecon } from "./lexique";

/** Sections déjà réécrites pour un débutant complet : la règle s'y applique. */
const REECRITES = LECONS_1.filter((l) => l.section <= 10);

describe("lexique : aucun mot avant sa leçon", () => {
  it("chaque mot est employé dans la leçon qui l'introduit", () => {
    for (const x of LEXIQUE) {
      if (!x.ref || !x.motif) continue;
      const l = LECONS_1.find((y) => y.ref === x.ref);
      expect(l, x.mot).toBeDefined();
      expect(texteLecon(l!), `${x.mot} dans ${x.ref}`).toMatch(x.motif);
    }
  });

  it("aucune leçon réécrite n'emploie un mot expliqué plus tard", () => {
    const fautes: string[] = [];
    for (const l of REECRITES) {
      const txt = texteLecon(l);
      const r = rangLecon(l.ref, l.section);
      for (const x of LEXIQUE) {
        if (!x.motif) continue;
        const intro = x.ref ? rangLecon(x.ref, Number(x.ref.slice(0, -1))) : Infinity;
        const m = intro > r ? x.motif.exec(txt) : null;
        if (m) fautes.push(`${l.ref} : « ${x.mot} » (${txt.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\n/g, " ")})`);
      }
    }
    expect(fautes).toEqual([]);
  });

  it("les leçons réécrites ouvrent sur un rappel, annoncent la suite et montrent un exemple avant le premier calcul", () => {
    for (const l of REECRITES) {
      const [a] = l.ecrans;
      if (l.ref !== "1A") expect(a.k === "notion" && a.rappel, `${l.ref} rappel`).toBe(true);
      const b = l.ecrans.at(-1)!;
      expect(b.k === "bilan" && !!b.suite, `${l.ref} suite`).toBe(true);
      const c = l.ecrans.findIndex((e) => e.k === "calcul");
      if (c >= 0) expect(l.ecrans.slice(0, c).some((e) => e.k === "exemple"), `${l.ref} exemple avant calcul`).toBe(true);
    }
  });
});
