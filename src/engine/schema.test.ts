import { describe, expect, it } from "vitest";
import { canPlace, danglingEnds, junctions, sheetOf, simulate, thirdPoint, type Pt, type SKind, type SPart } from "./schema";
import { ALL_CONCEPTIONS as CONCEPTIONS, DIFFICULTES, gradeConception, type ConceptionMission, type Variant } from "./conceptions";
import { E12 } from "./e12";
import { LEDS, type LedColor } from "./leds";
import { P, wire, G, El, place, loop, branches, vcol, mid, rs, led, S, lampe, moteur, amp, ledR, pont, R, K, SOLUTIONS, vaEtVient } from "@/content/corrections/n1-base";

/** Les 24 missions de la v2.4 (sans chapitre) ; les suivantes ont leur propre fichier de tests. */
const BASE = CONCEPTIONS.filter((m) => !m.chapitre);
const grade = (m: ConceptionMission, parts: P[], v: Variant, n = 1) => gradeConception(m, sheetOf(parts), v, n);
const fails = (m: ConceptionMission, parts: P[], v: Variant) => grade(m, parts, v).checks.filter((c) => !c.ok).map((c) => c.text);

describe("feuille de schéma", () => {
  it("pose les composants à l'horizontale ou à la verticale, avec la place du symbole", () => {
    expect(canPlace("resistance", [0, 0], [2, 0])).toBeNull();
    expect(canPlace("resistance", [0, 0], [1, 0])).not.toBeNull();
    expect(canPlace("fil", [0, 0], [1, 1])).not.toBeNull();
    expect(canPlace("fil", [0, 0], [0, 1])).toBeNull();
    expect(canPlace("inverseur", [2, 8], [4, 8])).not.toBeNull();
  });
  it("un fil se branche en cours de route, une jonction s'affiche, une patte en l'air se voit", () => {
    const s = sheetOf([{ kind: "pile", a: [1, 2], b: [1, 5] }, wire([1, 2], [6, 2]), { kind: "resistance", a: [4, 2], b: [4, 5], ohms: 1000 }, wire([1, 5], [4, 5])]);
    expect(junctions(s).map(String)).toContain("4,2");
    expect(danglingEnds(s).map(String)).toContain("6,2");
    expect(simulate(s, 9).sourceMA).toBeCloseTo(9, 1);
  });
  it("une LED sans résistance grille, une pile en court-circuit se détecte", () => {
    expect(simulate(sheetOf(loop([led("rouge")])), 9).leds[0].burnt).toBe(true);
    expect(simulate(sheetOf(loop([])), 9).short).toBe(true);
  });
  it("une lampe éclaire sous sa tension, faiblement à moitié ; un moteur ralentit avec une résistance", () => {
    expect(simulate(sheetOf(loop([lampe])), 12).loads[0].on).toBe(true);
    expect(simulate(sheetOf(loop([lampe, lampe])), 12).loads.every((l) => !l.on)).toBe(true);
    expect(simulate(sheetOf(loop([R(100), moteur])), 12).loads[0].on).toBe(false);
  });
  it("un inverseur aiguille le courant vers l'une ou l'autre sortie", () => {
    const parts = SOLUTIONS["marche-arret"]({ volts: 12, min: 10, max: 18 });
    const s = sheetOf(parts);
    const k = s.parts.find((p) => p.kind === "inverseur")!.id;
    const p0 = simulate(s, 12, { pos: { [k]: 0 } }), p1 = simulate(s, 12, { pos: { [k]: 1 } });
    expect(p0.loads[0].on && !p0.leds[0].lit).toBe(true);
    expect(!p1.loads[0].on && p1.leds[0].lit).toBe(true);
  });
  it("le voltmètre lit en parallèle, l'ampèremètre en série", () => {
    const s = sheetOf(loop([R(1000), amp, led("rouge")]));
    const st = simulate(s, 9);
    expect(st.amps[s.parts.find((p) => p.kind === "amperemetre")!.id]).toBeCloseTo(st.leds[0].mA, 1);
  });
});

describe("missions de conception", () => {
  it("24 missions de base, ids uniques", () => {
    expect(BASE).toHaveLength(24);
    for (const d of Object.keys(DIFFICULTES)) expect(BASE.filter((m) => m.difficulty === d).length).toBeGreaterThanOrEqual(7);
    expect(new Set(CONCEPTIONS.map((m) => m.id)).size).toBe(CONCEPTIONS.length);
  });
  it.each(BASE.map((m) => [m.id, m] as const))("%s : la solution de référence a 3 étoiles pour chaque variante", (id, m) => {
    expect(SOLUTIONS[id], id).toBeDefined();
    for (const v of m.variants) expect(fails(m, SOLUTIONS[id](v), v), `${id} à ${v.volts} V`).toEqual([]);
  });
  it("une feuille vide ou une pile seule n'a aucune étoile", () => {
    for (const m of CONCEPTIONS) {
      expect(grade(m, [], m.variants[0]).stars).toBe(0);
      expect(grade(m, G, m.variants[0]).stars).toBe(0);
    }
  });
});

describe("un mauvais schéma échoue", () => {
  const m = (id: string) => CONCEPTIONS.find((x) => x.id === id)!;
  const v0 = (id: string) => m(id).variants[0];
  it("lampe frontale sans interrupteur dans la boucle : elle ne s'éteint jamais", () => {
    expect(grade(m("sch-torche"), [...loop([lampe]), place(S, [0, 2], [2, 2])], v0("sch-torche")).stars).toBe(0);
  });
  it("voltmètre sur la pile au lieu de l'ampoule : refusé", () => {
    const sur = [...loop([S, lampe]), wire([0, 2], [2, 2]), { kind: "voltmetre", a: [2, 2], b: [2, 6] } as P, wire([2, 6], [0, 6])];
    expect(grade(m("sch-tension"), sur, v0("sch-tension")).stars).toBe(0);
  });
  it("deux mains en parallèle : un seul bouton suffit, c'est dangereux", () => {
    const v = v0("sch-deux-mains");
    expect(grade(m("sch-deux-mains"), branches([], [[S, ...ledR(v, "rouge")], [S, ...ledR(v, "rouge")]]), v).stars).toBe(0);
  });
  it("sonnette en série : il faudrait appuyer sur les deux boutons", () => {
    const v = v0("sch-sonnette");
    expect(grade(m("sch-sonnette"), loop([S, S, ...ledR(v, "jaune")]), v).stars).toBe(0);
  });
  it("deux voyants en série : ils ne sont pas indépendants", () => {
    const v = v0("sch-deux-voyants");
    expect(grade(m("sch-deux-voyants"), loop([R(330), led("rouge"), led("vert")]), v).stars).toBe(0);
  });
  it("deux lampes en série : elles éclairent à peine", () => {
    expect(grade(m("deux-lampes"), loop([S, lampe, lampe]), v0("deux-lampes")).stars).toBe(0);
  });
  it("ventilateur freiné par une résistance", () => {
    expect(grade(m("ventilo"), loop([S, R(100), moteur]), v0("ventilo")).stars).toBe(0);
  });
  it("ampèremètre en parallèle sur la LED", () => {
    const v = v0("mesure-courant");
    const [r, d] = ledR(v, "jaune");
    const parts = [...loop([r, d]), place(amp, [2, 0], [2, 2]), wire([2, 2], [4, 2]), wire([4, 2], [4, 0])];
    expect(grade(m("mesure-courant"), parts, v).stars).toBe(0);
  });
  it("guirlande en parallèle : elle consomme trop", () => {
    const v = v0("sch-guirlande");
    expect(grade(m("sch-guirlande"), branches([], [ledR(v, "rouge", 1, 10), ledR(v, "rouge", 1, 10), ledR(v, "rouge", 1, 10)]), v).stars).toBeLessThan(2);
  });
  it("led 24 V avec une seule résistance : elle chauffe, une étoile seulement", () => {
    const v = v0("led-24v");
    const u = v.volts - LEDS.blanc.forwardVolts;
    expect(grade(m("led-24v"), loop([R([...E12].sort((a, b) => Math.abs(u / a - mid(v) / 1000) - Math.abs(u / b - mid(v) / 1000))[0]), led("blanc")]), v).stars).toBe(1);
  });
  it("va-et-vient sans navettes croisées : une seule commande marche", () => {
    const k1 = K([2, 0], [4, 0]);
    const parts = [...G, wire([0, 0], [2, 0]), k1, place(S, [4, 0], [6, 0]), wire([6, 0], [8, 0]), place(lampe, [8, 0], [8, 2]), wire([8, 2], [8, 8]), wire([0, 8], [8, 8]), K([10, 4], [12, 4])];
    expect(grade(m("va-et-vient"), parts.filter((p) => p.kind !== "inter"), v0("va-et-vient")).stars).toBe(0);
  });
});
