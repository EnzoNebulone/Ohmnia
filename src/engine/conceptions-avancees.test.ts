import { describe, expect, it } from "vitest";
import { CAPS, INDUCTANCES, WATTS, sheetOf, secondaryOf, type Pt, type SKind, type SPart } from "./schema";
import { ALL_CONCEPTIONS as CONCEPTIONS, gradeConception, type ConceptionMission, type Variant } from "./conceptions";
import { AVANCEES } from "./conceptions-avancees";
import { E12 } from "./e12";
import { LEDS } from "./leds";
import type { Wave } from "./circuit";
import { P, wire, pile, G, GBF, El, place, branches, scopeOn, R, C, RL, D, S, best, pairs, m, preset, ledR, SOL } from "@/content/corrections/n1-avancees";

const fails = (mi: ConceptionMission, parts: P[], v: Variant) => gradeConception(mi, sheetOf(parts), v, 1).checks.filter((c) => !c.ok).map((c) => c.text);

describe("missions des chapitres 5 à 14", () => {
  it("chaque nouvelle mission a un chapitre et une solution", () => {
    for (const mi of AVANCEES) {
      expect(mi.chapitre, mi.id).toBeGreaterThanOrEqual(1);
      expect(SOL[mi.id], mi.id).toBeDefined();
    }
  });
  it.each(AVANCEES.map((x) => [x.id, x] as const))("%s : la solution de référence passe pour chaque variante", (id, mi) => {
    for (const v of mi.variants) expect(fails(mi, SOL[id](v), v), `${id} ${JSON.stringify(v.p ?? v.nominal ?? v.load)}`).toEqual([]);
  });
});

describe("les erreurs typiques échouent", () => {
  const v0 = (id: string) => m(id).variants[0];
  it("composants passifs : les pièges font échouer", () => {
    const g = (id: string, parts: P[], v = m(id).variants[0]) => gradeConception(m(id), sheetOf(parts), v, 1).stars;
    const sw = (id: string, f: (p: P) => P, v = m(id).variants[0]) => g(id, SOL[id](v).map(f), v);
    expect(sw("secours-schottky", (p) => (p.kind === "schottky" ? { ...p, kind: "diode" } : p))).toBe(0);
    expect(sw("capteur-lumiere", (p) => (p.kind === "resistance" ? { ...p, ohms: 4700 } : p))).toBe(0);
    expect(sw("ecoute-casque", (p) => (p.kind === "ecouteur" ? { ...p, ohms: 32 } : p))).toBe(0);
    expect(sw("fusible-protection", (p) => (p.kind === "fusible" ? { ...p, rating: 2 } : p))).toBeLessThan(2);
    expect(sw("relais-moteur", (p) => (p.kind === "diode" ? { ...p, a: p.b, b: p.a } : p))).toBe(0);
    expect(sw("alarme-chaud", (p) => (p.kind === "ctn" ? { ...p, ohms: 10000 } : p))).toBe(0);
    expect(sw("reglage-volume", (p) => (p.kind === "resistance" ? { ...p, ohms: 1000 } : p))).toBe(0);
    expect(sw("petit-signal", (p) => (p.kind === "schottky" ? { ...p, kind: "diode" } : p))).toBe(0);
    expect(sw("voyant-reglable", (p) => (p.kind === "pot" ? { ...p, ohms: 1000 } : p))).toBe(0);
    expect(sw("capteur-temperature", (p) => (p.kind === "resistance" ? { ...p, ohms: 1000 } : p))).toBe(0);
    expect(sw("fusible-general", (p) => (p.kind === "fusible" ? { ...p, rating: 5 } : p))).toBeLessThan(2);
    expect(sw("transfo-continu", (p) => (p.kind === "condensateur" ? { ...p, farads: 1e-5 } : p))).toBe(0);
    expect(sw("prise-casque", (p) => (p.kind === "resistance" ? { ...p, ohms: 10 } : p))).toBe(0);
  });
  it("radio : accordée sur la mauvaise station, l'autre passe", () => {
    const mi = m("radio-complete"), v = mi.variants[0];
    const bad = SOL["radio-complete"]({ ...v, p: { cible: 2 } });
    expect(fails(mi, bad, v).some((t) => t.includes("autre station passe"))).toBe(true);
  });
  it("voyant PRÊT : trois contacts en série, le bouton test seul ne suffirait plus", () => {
    const v = v0("alarme-portiere");
    expect(fails(m("alarme-portiere"), branches(G, [S, S, S], [[R(ledR(v)), { kind: "led", color: "rouge" }]]), v).length).toBeGreaterThan(0);
  });
  it("piles en série, une à l'envers : la lampe éclaire mal", () => {
    const parts = SOL["piles-serie"](v0("piles-serie")).map((p, i) => (i === 1 ? { ...p, a: p.b, b: p.a } : p));
    expect(gradeConception(m("piles-serie"), sheetOf(parts), v0("piles-serie"), 1).stars).toBe(0);
  });
  it("roue libre : sans diode, ou diode dans le mauvais sens", () => {
    const v = v0("roue-libre");
    const sans = branches(G, [S], [[{ kind: "bobine", henries: 0.1, ohms: 50 }], [R(1e6)]]);
    expect(fails(m("roue-libre"), sans, v).join(" ")).toMatch(/Il faut 1 diode/);
    const mauvais = branches(G, [S], [[{ kind: "bobine", henries: 0.1, ohms: 50 }], [D]]);
    expect(gradeConception(m("roue-libre"), sheetOf(mauvais), v, 1).stars).toBe(0);
  });
  it("redresseur sans condensateur assez gros : trop d'ondulation", () => {
    const v = v0("redresseur");
    const parts = branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("redresseur", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [D], [[C(1e-5)], [RL(v.load!)]]);
    expect(fails(m("redresseur"), parts, v).join(" ")).toMatch(/Ondulation/);
  });
  it("condensateur électrolytique à l'envers : il éclate", () => {
    const v = v0("rc-tau");
    const parts = [...branches(G, [R(10000)], [[{ ...C(1e-5), flip: true }]]), ...scopeOn(4)];
    expect(fails(m("rc-tau"), parts, v).join(" ")).toMatch(/éclaté/);
  });
  it("passe-bas avec fc trop haute : le sifflement passe", () => {
    const v = v0("passe-bas");
    const parts = [...branches([{ kind: "gbf", a: [0, 2], b: [0, 6], wave: preset("passe-bas", v) }, wire([0, 0], [0, 2]), wire([0, 6], [0, 8])], [R(100)], [[C(1e-9)]]), ...scopeOn(4)];
    expect(fails(m("passe-bas"), parts, v).join(" ")).toMatch(/au plus/);
  });
  it("résistance de chauffage sous-dimensionnée", () => {
    const v = v0("resistance-puissance");
    expect(fails(m("resistance-puissance"), branches(G, [], [[R(150)]]), v).join(" ")).toMatch(/brûler/);
  });
  it("oscilloscope : une pince de masse ailleurs qu'à la masse", () => {
    const v = v0("oscillo-deux-voies");
    const parts = SOL["oscillo-deux-voies"](v).map((p) => (p.kind === "oscillo" && p.ch === 2 ? { ...p, a: p.b, b: p.a } : p));
    expect(fails(m("oscillo-deux-voies"), parts, v).join(" ")).toMatch(/pince de masse/);
  });
});

describe("épreuves de module", () => {
  it("sélectivité : une résistance d'antenne trop faible laisse passer l'autre station", () => {
    const mi = m("selectivite"), v = mi.variants[0];
    const bad = SOL.selectivite(v).map((p) => (p.kind === "resistance" ? { ...p, ohms: 1000 } : p));
    expect(fails(mi, bad, v).some((t) => t.includes("autre station passe"))).toBe(true);
  });
  it("réjecteur désaccordé : le sifflement passe", () => {
    const mi = m("rejecteur"), v = mi.variants[0];
    const bad = SOL.rejecteur(v).map((p) => (p.kind === "condensateur" ? { ...p, farads: (p.farads ?? 0) * 2.2 } : p));
    expect(fails(mi, bad, v).length).toBeGreaterThan(0);
  });
  it("bobine : trop peu de résistance, τ trop longue", () => {
    const mi = m("rl-tau"), v = mi.variants[0];
    const bad = SOL["rl-tau"](v).map((p) => (p.kind === "resistance" ? { ...p, ohms: 100 } : p));
    expect(fails(mi, bad, v).some((t) => t.includes("τ mesurée"))).toBe(true);
  });
  it("le schéma faux du club échoue tel quel", () => {
    const mi = m("sch-plan-club"), v = mi.variants[0];
    expect(fails(mi, mi.start!(v), v).length).toBeGreaterThan(0);
  });
  it("le voyant de veille fautif échoue tel quel", () => {
    const mi = m("veilleuse"), v = mi.variants[0];
    expect(fails(mi, mi.start!(v), v).length).toBeGreaterThan(0);
  });
});
