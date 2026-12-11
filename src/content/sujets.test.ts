import { describe, expect, it } from "vitest";
import { CONCEPTIONS, type ConceptionMission } from "@/engine/conceptions";
import { MONTAGES, type Montage } from "./niveau-1/montages";
import { SECTIONS_1, SECTIONS_2, SECTIONS_3, SECTIONS_4 } from "@/lib/parcours";
import { MONTAGES_AOP } from "./niveau-4/montages";
import { MONTAGES_FET } from "./niveau-3/montages";
import { MONTAGES_BJT } from "./niveau-2/montages";
import { BOSSES } from "./boss";
import { LEXIQUE, rangRef } from "./lecons/lexique";
import { leconDe } from "./cours";

/** Sections du niveau 1 dont les épreuves ont été reprises : la règle s'y applique. */
const TOUTES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
/** Par niveau : les sections reprises, celles qui ont du facile et du moyen, et celles qui ont un sujet facultatif. */
const NIVEAUX = [
  { level: 1, sections: SECTIONS_1, montages: MONTAGES, reprises: TOUTES, echelle: TOUTES, facultatif: TOUTES },
  { level: 2, sections: SECTIONS_2, montages: MONTAGES_BJT, reprises: TOUTES, echelle: TOUTES, facultatif: TOUTES },
  { level: 3, sections: SECTIONS_3, montages: MONTAGES_FET, reprises: TOUTES, echelle: TOUTES, facultatif: TOUTES },
  { level: 4, sections: SECTIONS_4, montages: MONTAGES_AOP, reprises: TOUTES, echelle: TOUTES, facultatif: TOUTES },
];
type Niveau = (typeof NIVEAUX)[number];
const CAS = NIVEAUX.flatMap((n) => n.reprises.map((ch) => ({ n, ch })));
/** Section d'un repère de leçon (« 3D », « 2.3D »), et son niveau. */
const sectionDe = (r: string) => Number(r.replace(/^\d+\./, "").slice(0, -1));
const niveauDe = (r: string) => (r.includes(".") ? Number(r.split(".")[0]) : 1);
const leconPermise = (r: string, level: number, ch: number) => niveauDe(r) < level || (niveauDe(r) === level && sectionDe(r) <= ch);
/** Mots qu'un sujet facultatif explique lui-même, avant la leçon qui les reprendra. */
const EXPLIQUES: Record<string, string[]> = { "ctn-etabli": ["thermistance", "CTN"], "ldr-etabli": ["photorésistance", "LDR"] };

const texteMission = (m: ConceptionMission) => [m.title, m.radio ?? "", m.hint ?? "", ...m.variants.flatMap((v) => [m.brief(v), ...m.specs(v), ...(m.points?.(v) ?? [])])].join("\n");
const texteMontage = (m: Montage) => [m.title, m.radio ?? "", m.brief, ...(m.points ?? []), ...m.tips].join("\n");

const epreuves = (n: Niveau, ch: number) => {
  const s = n.sections.find((x) => x.ch === ch)!;
  const boss = BOSSES.find((b) => b.level === n.level && b.chapter === ch);
  const missions = [...s.missions.map((id) => CONCEPTIONS.find((m) => m.id === id)!), ...(boss ? [boss.mission] : [])];
  const montages = [...s.montages.map((id) => n.montages.find((m) => m.id === id)!), ...(boss ? [boss.montage] : [])];
  return { s, boss, missions, montages };
};

describe("sujets des épreuves", () => {
  it("chaque sujet a ses points à traiter et renvoie à des leçons de sa section ou d'avant", () => {
    for (const { n, ch } of CAS) {
      const { missions, montages } = epreuves(n, ch);
      for (const m of missions) {
        expect(m.points?.(m.variants[0]).length ?? 0, `${m.id} points`).toBeGreaterThanOrEqual(3);
        expect(m.radio, `${m.id} situation`).toBeTruthy();
        for (const r of m.lecons ?? []) { expect(leconDe(r), `${m.id} leçon ${r}`).not.toBeNull(); expect(leconPermise(r, n.level, ch), `${m.id} leçon ${r}`).toBe(true); }
        expect(m.lecons?.length ?? 0, `${m.id} leçons`).toBeGreaterThan(0);
      }
      for (const m of montages) {
        expect(m.points?.length ?? 0, `${m.id} points`).toBeGreaterThanOrEqual(3);
        expect(m.radio, `${m.id} situation`).toBeTruthy();
        for (const r of m.lecons ?? []) { expect(leconDe(r), `${m.id} leçon ${r}`).not.toBeNull(); expect(leconPermise(r, n.level, ch), `${m.id} leçon ${r}`).toBe(true); }
        expect(m.lecons?.length ?? 0, `${m.id} leçons`).toBeGreaterThan(0);
      }
    }
  });

  it("aucun sujet n'emploie un mot expliqué dans une section suivante", () => {
    const fautes: string[] = [];
    for (const { n, ch } of CAS) {
      const { boss, missions, montages } = epreuves(n, ch);
      const textes: [string, string][] = [...missions.map((m): [string, string] => [m.id, texteMission(m)]), ...montages.map((m): [string, string] => [m.id, texteMontage(m)])];
      if (boss) textes.push([`boss ${ch}`, boss.quiz.map((q) => [q.question, ...q.options, q.explain].join("\n")).join("\n")]);
      for (const [id, txt] of textes) for (const x of LEXIQUE) {
        if (!x.motif || EXPLIQUES[id]?.includes(x.mot)) continue;
        const tard = !x.ref || x.niveau > n.level || (x.niveau === n.level && Math.floor(rangRef(x.ref) / 100) > ch);
        const m = tard ? x.motif.exec(txt) : null;
        if (m) fautes.push(`N${n.level} ${id} : « ${x.mot} » (${txt.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\n/g, " ")})`);
      }
    }
    expect(fautes).toEqual([]);
  });

  it("chaque section monte en difficulté : du facile, du moyen, l'épreuve du module, et un sujet facultatif pour aller plus loin", () => {
    for (const { n, ch } of CAS) {
      const { s, missions, montages } = epreuves(n, ch);
      const tous = [...missions, ...montages].filter((m) => !m.id.startsWith("boss-"));
      expect(tous.find((m) => m.id === s.module)?.difficulty, `niveau ${n.level} section ${ch} module`).not.toBe("facile");
      if (n.level === 1) expect(tous.find((m) => m.id === s.module)?.difficulty, `niveau ${n.level} section ${ch} module`).toBe("difficile");
      if (n.echelle.includes(ch)) {
        expect(tous.some((m) => m.difficulty === "facile"), `niveau ${n.level} section ${ch} facile`).toBe(true);
        expect(tous.some((m) => m.difficulty === "moyen"), `niveau ${n.level} section ${ch} moyen`).toBe(true);
      }
      if (n.facultatif.includes(ch)) expect(tous.some((m) => m.difficulty === "difficile" && m.id !== s.module), `niveau ${n.level} section ${ch} facultatif`).toBe(true);
    }
  });

  it("les quatre épreuves finales, qui valent certification, ont leur fiche", () => {
    const fautes: string[] = [];
    for (const [level, id] of [[1, "radio-complete"], [2, "ampli-complet"], [3, "nomade-complete"], [4, "studio-complet"]] as const) {
      const m = CONCEPTIONS.find((x) => x.id === id)!;
      expect(m.points?.(m.variants[0]).length ?? 0, `${id} points`).toBeGreaterThanOrEqual(4);
      expect(m.radio, `${id} situation`).toBeTruthy();
      expect(m.lecons?.length ?? 0, `${id} leçons`).toBeGreaterThanOrEqual(3);
      for (const r of m.lecons ?? []) { expect(leconDe(r), `${id} leçon ${r}`).not.toBeNull(); expect(niveauDe(r), `${id} leçon ${r}`).toBeLessThanOrEqual(level); }
      const txt = texteMission(m);
      for (const x of LEXIQUE) { const f = x.motif && x.niveau > level ? x.motif.exec(txt) : null; if (f) fautes.push(`${id} : « ${x.mot} »`); }
    }
    expect(fautes).toEqual([]);
  });

  it("deux épreuves d'une même section ne portent pas le même titre, sauf un schéma et son montage", () => {
    for (const { n, ch } of CAS) {
      const { missions } = epreuves(n, ch);
      const titres = missions.map((m) => m.title);
      expect(new Set(titres).size, `niveau ${n.level} section ${ch}`).toBe(titres.length);
    }
  });
});
