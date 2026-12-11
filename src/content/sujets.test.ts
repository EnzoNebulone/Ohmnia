import { describe, expect, it } from "vitest";
import { CONCEPTIONS, type ConceptionMission } from "@/engine/conceptions";
import { MONTAGES, type Montage } from "./niveau-1/montages";
import { SECTIONS_1 } from "@/lib/parcours";
import { BOSS_1 } from "./boss/niveau-1";
import { LEXIQUE, rangRef } from "./lecons/lexique";
import { leconDe } from "./cours";

/** Sections du niveau 1 dont les épreuves ont été reprises : la règle s'y applique. */
const REPRISES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
/** Mots qu'un sujet facultatif explique lui-même, avant la leçon qui les reprendra. */
const EXPLIQUES: Record<string, string[]> = { "ctn-etabli": ["thermistance", "CTN"], "ldr-etabli": ["photorésistance", "LDR"] };

const texteMission = (m: ConceptionMission) => [m.title, m.radio ?? "", m.hint ?? "", ...m.variants.flatMap((v) => [m.brief(v), ...m.specs(v), ...(m.points?.(v) ?? [])])].join("\n");
const texteMontage = (m: Montage) => [m.title, m.radio ?? "", m.brief, ...(m.points ?? []), ...m.tips].join("\n");

const epreuves = (ch: number) => {
  const s = SECTIONS_1.find((x) => x.ch === ch)!;
  const boss = BOSS_1.find((b) => b.chapter === ch);
  const missions = [...s.missions.map((id) => CONCEPTIONS.find((m) => m.id === id)!), ...(boss ? [boss.mission] : [])];
  const montages = [...s.montages.map((id) => MONTAGES.find((m) => m.id === id)!), ...(boss ? [boss.montage] : [])];
  return { s, boss, missions, montages };
};

describe("sujets des épreuves", () => {
  it("chaque sujet a ses points à traiter et renvoie à des leçons de sa section ou d'avant", () => {
    for (const ch of REPRISES) {
      const { missions, montages } = epreuves(ch);
      for (const m of missions) {
        expect(m.points?.(m.variants[0]).length ?? 0, `${m.id} points`).toBeGreaterThanOrEqual(3);
        expect(m.radio, `${m.id} situation`).toBeTruthy();
        for (const r of m.lecons ?? []) { expect(leconDe(r), `${m.id} leçon ${r}`).not.toBeNull(); expect(Number(r.slice(0, -1)), `${m.id} leçon ${r}`).toBeLessThanOrEqual(ch); }
        expect(m.lecons?.length ?? 0, `${m.id} leçons`).toBeGreaterThan(0);
      }
      for (const m of montages) {
        expect(m.points?.length ?? 0, `${m.id} points`).toBeGreaterThanOrEqual(3);
        expect(m.radio, `${m.id} situation`).toBeTruthy();
        for (const r of m.lecons ?? []) { expect(leconDe(r), `${m.id} leçon ${r}`).not.toBeNull(); expect(Number(r.slice(0, -1)), `${m.id} leçon ${r}`).toBeLessThanOrEqual(ch); }
        expect(m.lecons?.length ?? 0, `${m.id} leçons`).toBeGreaterThan(0);
      }
    }
  });

  it("aucun sujet n'emploie un mot expliqué dans une section suivante", () => {
    const fautes: string[] = [];
    for (const ch of REPRISES) {
      const { boss, missions, montages } = epreuves(ch);
      const textes: [string, string][] = [...missions.map((m): [string, string] => [m.id, texteMission(m)]), ...montages.map((m): [string, string] => [m.id, texteMontage(m)])];
      if (boss) textes.push([`boss ${ch}`, boss.quiz.map((q) => [q.question, ...q.options, q.explain].join("\n")).join("\n")]);
      for (const [id, txt] of textes) for (const x of LEXIQUE) {
        if (!x.motif || EXPLIQUES[id]?.includes(x.mot)) continue;
        const tard = !x.ref || x.niveau > 1 || Math.floor(rangRef(x.ref) / 100) > ch;
        const m = tard ? x.motif.exec(txt) : null;
        if (m) fautes.push(`${id} : « ${x.mot} » (${txt.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\n/g, " ")})`);
      }
    }
    expect(fautes).toEqual([]);
  });

  it("chaque section monte en difficulté : du facile, du moyen, l'épreuve du module, et un sujet facultatif pour aller plus loin", () => {
    for (const ch of REPRISES) {
      const { s, missions, montages } = epreuves(ch);
      const tous = [...missions, ...montages].filter((m) => !m.id.startsWith("boss-"));
      expect(tous.some((m) => m.difficulty === "facile"), `section ${ch} facile`).toBe(true);
      expect(tous.some((m) => m.difficulty === "moyen"), `section ${ch} moyen`).toBe(true);
      expect(tous.some((m) => m.difficulty === "difficile" && m.id !== s.module), `section ${ch} facultatif`).toBe(true);
      expect(tous.find((m) => m.id === s.module)?.difficulty, `section ${ch} module`).toBe("difficile");
    }
  });

  it("deux épreuves d'une même section ne portent pas le même titre, sauf un schéma et son montage", () => {
    for (const ch of REPRISES) {
      const { missions } = epreuves(ch);
      const titres = missions.map((m) => m.title);
      expect(new Set(titres).size, `section ${ch}`).toBe(titres.length);
    }
  });
});
