import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS, type Progress } from "./progress";
import { noter } from "./carnet";
import { addDays, ecranLecon, enContexte, questionsVues, repondre, serieRevision, terminer, tirage, REVISION_TAILLE, XP_BONNE, XP_FINIE, XP_PARFAITE } from "./revision";
import { LECONS_1 } from "@/content/lecons/niveau-1";
import { LECONS_2 } from "@/content/lecons/niveau-2";
import { LECONS_3 } from "@/content/lecons/niveau-3";
import { LECONS_4 } from "@/content/lecons/niveau-4";
import { DEFIS, questionFromTpl, tplIdsOf } from "@/engine/defi";
import { STATIONS, force } from "@/components/RadioVivante";

const base: Progress = { ...EMPTY_PROGRESS, lecons: Object.fromEntries(LECONS_1.slice(0, 6).map((l) => [l.ref, 2])), defiRecords: { ohm: 5 } };

describe("révision du jour", () => {
  it("tire des questions des leçons faites, stables dans la journée", () => {
    expect(questionsVues(EMPTY_PROGRESS)).toEqual([]);
    const a = tirage(base, "2026-12-08"), b = tirage(base, "2026-12-08");
    expect(a.length).toBe(REVISION_TAILLE);
    expect(a.map((x) => x.key)).toEqual(b.map((x) => x.key));
    expect(new Set(a.map((x) => x.key)).size).toBe(a.length);
  });
  it("garde le schéma de l'écran qui précède la question", () => {
    const all = [...LECONS_1, ...LECONS_2, ...LECONS_3, ...LECONS_4];
    let n = 0;
    for (const l of all) l.ecrans.forEach((e, i) => {
      const q = enContexte(l.ecrans, i);
      if (!q) return;
      let j = i - 1;
      while (j >= 0 && (l.ecrans[j].k === "qcm" || l.ecrans[j].k === "calcul")) j--;
      const avant = l.ecrans[j] as { schema?: string } | undefined;
      expect(q.schema).toBe((e as { schema?: string }).schema ?? avant?.schema);
      if (q.schema) { n++; expect(ecranLecon(`lecon:${l.ref}#${i}`)?.schema).toBe(q.schema); }
    });
    expect(n).toBeGreaterThan(20);
    expect(ecranLecon("lecon:zz#1")).toBeNull();
  });
  it("affiche le schéma des défis rejoués", () => {
    const tpls = DEFIS.flatMap((d) => tplIdsOf(d.kinds));
    expect(tpls.some((t) => !!questionFromTpl(t)?.fig)).toBe(true);
  });
  it("met les erreurs du carnet en tête de liste", () => {
    const q = LECONS_1[0].ecrans.find((e) => e.k === "qcm")!;
    const p = noter(base, "lecon:zz#1", { kind: "lecon", titre: "x", detail: "x", ecran: q }, "2026-12-07");
    expect(tirage(p, "2026-12-08").some((x) => x.key === "lecon:zz#1" && x.source === "carnet")).toBe(true);
  });
  it("répétition espacée : juste = plus tard, faux = demain et au carnet", () => {
    const [it0] = tirage(base, "2026-12-08");
    let p = repondre(base, it0, true, "2026-12-08");
    expect(p.revision!.boxes[it0.key]).toEqual({ b: 1, due: "2026-12-10" });
    p = repondre(p, it0, false, "2026-12-10");
    expect(p.revision!.boxes[it0.key]).toEqual({ b: 0, due: "2026-12-11" });
    expect(p.erreurs![it0.key].ok).toBeUndefined();
    // Échu le 11 : il revient en rappel.
    expect(tirage(p, "2026-12-11").find((x) => x.key === it0.key)?.source).toMatch(/carnet|rappel/);
  });
  it("XP une seule fois par jour, et la série de jours", () => {
    const a = terminer(base, 8, 8, "2026-12-07");
    expect(a.xp).toBe(8 * XP_BONNE + XP_FINIE + XP_PARFAITE);
    expect(terminer(a.p, 8, 8, "2026-12-07").xp).toBe(0);
    const b = terminer(a.p, 3, 8, "2026-12-08");
    expect(serieRevision(b.p, "2026-12-08")).toBe(2);
    expect(serieRevision(b.p, "2026-12-10")).toBe(0);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("radio vivante", () => {
  it("chaque station s'entend à son accord, pas à l'autre", () => {
    expect(force(STATIONS[0].f, STATIONS[0].f)).toBe(1);
    expect(force(STATIONS[0].f, STATIONS[1].f)).toBeLessThan(0.001);
  });
});
