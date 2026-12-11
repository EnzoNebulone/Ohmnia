import { describe, expect, it } from "vitest";
import { SECTIONS_2, SECTIONS_3, SECTIONS_4 } from "@/lib/parcours";
import { LEXIQUE, rangRef } from "@/content/lecons/lexique";
import { DEFIS, SERIE_LENGTH, SERIE_PALIERS, checkAnswer, defisOf, generateQuestion, generateSerie, questionFromTpl, tplIdsOf } from "./defi";

describe("défi", () => {
  it("accepte la virgule et une tolérance de 3 %", () => {
    const q = { text: "", unit: "mA", answer: 9 };
    expect(checkAnswer(q, "9")).toBe(true);
    expect(checkAnswer(q, "9,2")).toBe(true);
    expect(checkAnswer(q, "9,5")).toBe(false);
    expect(checkAnswer(q, "abc")).toBeNull();
  });
  it("accepte le suffixe k", () => {
    expect(checkAnswer({ text: "", unit: "Ω", answer: 2200 }, "2,2k")).toBe(true);
    expect(checkAnswer({ text: "", unit: "Ω", answer: 2200 }, "2 200")).toBe(true);
  });
  it("le code couleur se lit correctement", () => {
    const q = generateQuestion(() => 0, ["couleurs"], { palier: 1 });
    expect(q.tpl).toBeDefined();
    const lire = generateSerie(["couleurs"]).find((x) => x.tpl === "c-lire");
    if (lire) expect(lire.bands).toHaveLength(4);
  });
});

describe("séries en paliers", () => {
  it("toutes les questions sont valides, avec une explication", () => {
    for (const d of DEFIS) {
      for (let k = 0; k < 80; k++) {
        const serie = generateSerie(d.kinds);
        expect(serie).toHaveLength(SERIE_LENGTH);
        serie.forEach((q, i) => {
          expect(q.palier).toBeDefined(); void SERIE_PALIERS[i];
          expect(q.explain, q.tpl).toBeTruthy();
          expect(q.text + q.explain + (q.options ?? []).join()).not.toMatch(/NaN|undefined|Infinity/);
          if (q.options) {
            expect(q.options.length, q.tpl).toBeGreaterThanOrEqual(3);
            expect(new Set(q.options).size).toBe(q.options.length);
            expect(checkAnswer(q, String(q.answer))).toBe(true);
            expect(checkAnswer(q, String((q.answer + 1) % q.options.length))).toBe(false);
          } else {
            expect(q.answer, q.tpl).toBeGreaterThan(0);
            expect(Number.isFinite(q.answer)).toBe(true);
          }
        });
      }
    }
  }, 20000);
  it("une série varie les questions : jamais trois fois le même modèle", () => {
    for (const d of DEFIS.filter((x) => x.id !== "regles" && x.id !== "terre")) {
      for (let k = 0; k < 50; k++) {
        const tpls = generateSerie(d.kinds).map((q) => q.tpl!);
        const max = Math.max(...tpls.map((t) => tpls.filter((x) => x === t).length));
        expect(max, `${d.id} : ${tpls.join(" ")}`).toBeLessThanOrEqual((d.level ?? 1) >= 2 ? 3 : 2);
        expect(new Set(tpls).size, d.id).toBeGreaterThanOrEqual(5);
      }
    }
  });
  it("la difficulté monte : échauffement, application, situation", () => {
    const s = generateSerie(["courant"]);
    expect(s.slice(0, 3).every((q) => q.palier === 1)).toBe(true);
    expect(s.slice(7).every((q) => q.palier === 3)).toBe(true);
  });
});

describe("schémas des questions", () => {
  it("chaque défi des niveaux 1 à 4 a un schéma sur un tiers de ses modèles au moins", () => {
    for (const d of [1, 2, 3, 4].flatMap((n) => defisOf(n))) {
      // Les conversions d'unités et le code couleur n'ont pas de circuit à dessiner.
      if (d.mode !== "serie" || ["unites", "couleurs"].includes(d.id)) continue;
      const ids = tplIdsOf(d.kinds);
      const avecFig = ids.filter((id) => questionFromTpl(id)?.fig);
      expect(avecFig.length / ids.length, `${d.id} : ${avecFig.length} sur ${ids.length}`).toBeGreaterThanOrEqual(1 / 3);
    }
  });
});

describe("vocabulaire des défis", () => {
  it("aux niveaux 2 à 4, aucun défi n'emploie un mot expliqué dans une section suivante", () => {
    const fautes = new Set<string>();
    [SECTIONS_2, SECTIONS_3, SECTIONS_4].forEach((sections, k) => {
      const level = k + 2;
      for (const s of sections) for (const id of s.defis) {
        const d = DEFIS.find((x) => x.id === id)!;
        if (d.mode !== "serie") continue;
        const textes: [string, string][] = [["titre", `${d.title}\n${d.pitch}`]];
        for (const tpl of tplIdsOf(d.kinds)) for (let n = 0; n < 12; n++) {
          const q = questionFromTpl(tpl)!;
          textes.push([tpl, [q.text, ...(q.options ?? []), q.explain, q.fig?.q ?? "", q.fig?.legende ?? ""].join("\n")]);
        }
        for (const [tpl, txt] of textes) for (const x of LEXIQUE) {
          if (!x.motif) continue;
          const tard = !x.ref || x.niveau > level || (x.niveau === level && Math.floor(rangRef(x.ref) / 100) > s.ch);
          if (tard && x.motif.test(txt)) fautes.add(`N${level} section ${s.ch} ${id} ${tpl} : « ${x.mot} »`);
        }
      }
    });
    expect([...fautes]).toEqual([]);
  });
});
