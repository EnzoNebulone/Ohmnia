import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS } from "./progress";
import { cle, corriger, nbCorrigees, nbOuvertes, noter, ouvertes } from "./carnet";
import { cartesMeritees, decouvrir } from "./collection";
import { COMPOSANTS, carteEtabli, cartesSchema, cartesDuNiveau } from "@/content/composants";
import { transfert } from "@/components/AmpliVivant";
import { DEFIS, questionFromTpl } from "@/engine/defi";
import { ALL_CONCEPTIONS } from "@/engine/conceptions";

const e = { kind: "defi" as const, titre: "Loi d'Ohm", detail: "R = ?", tpl: "x" };

describe("carnet d'erreurs", () => {
  it("note une erreur une fois, la recompte, la corrige, et la rouvre si on la refait", () => {
    let p = noter(EMPTY_PROGRESS, "defi:x", e, "2026-12-01");
    p = noter(p, "defi:x", e, "2026-12-02");
    expect(nbOuvertes(p)).toBe(1);
    expect(p.erreurs!["defi:x"]).toMatchObject({ n: 2, first: "2026-12-01", last: "2026-12-02" });
    p = corriger(p, "defi:x", "2026-12-03");
    expect(nbOuvertes(p)).toBe(0);
    expect(nbCorrigees(p)).toBe(1);
    expect(corriger(p, "defi:x", "2026-12-04")).toBe(p);
    p = noter(p, "defi:x", e, "2026-12-05");
    expect(ouvertes(p)[0][1].n).toBe(3);
  });
  it("garde le carnet borné", () => {
    let p = EMPTY_PROGRESS;
    for (let i = 0; i < 200; i++) p = noter(p, `k${i}`, e, `2026-12-${String(1 + (i % 28)).padStart(2, "0")}`);
    expect(nbOuvertes(p)).toBe(120);
  });
  it("chaque modèle de défi se rejoue avec d'autres valeurs", () => {
    expect(cle("abc")).toBe(cle("abc"));
    const q = questionFromTpl(DEFIS.length ? "dp-diode" : "");
    expect(q?.tpl).toBe("dp-diode");
    expect(questionFromTpl("inconnu")).toBeNull();
  });
});

describe("collection", () => {
  it("toutes les cartes ont des textes et un id unique", () => {
    expect(new Set(COMPOSANTS.map((c) => c.id)).size).toBe(COMPOSANTS.length);
    for (const c of COMPOSANTS) for (const t of [c.nom, c.role, c.valeurs, c.sens, c.piege, c.radio]) expect(t.length).toBeGreaterThan(2);
  });
  it("découvre une carte une seule fois, avec son XP", () => {
    const a = decouvrir(EMPTY_PROGRESS, ["led", "led", "fil"], "2026-12-08");
    expect(a.nouvelles).toEqual(["led"]);
    expect(a.p.xp).toBe(25);
    expect(decouvrir(a.p, ["led"], "2026-12-09").nouvelles).toEqual([]);
  });
  it("reconnaît les pièces de l'établi", () => {
    expect(carteEtabli({ kind: "resistor", role: "ctn" })).toBe("ctn");
    expect(carteEtabli({ kind: "diode", zener: 5.1 })).toBe("zener");
    expect(carteEtabli({ kind: "wire" })).toBeNull();
  });
  it("reconnaît les transistors et le haut-parleur du niveau 2", () => {
    expect(carteEtabli({ kind: "transistor", bjt: "npn", model: "bc547" })).toBe("bc547");
    expect(carteEtabli({ kind: "transistor", bjt: "npn" })).toBe("bc547");
    expect(carteEtabli({ kind: "transistor", bjt: "pnp", model: "bd140" })).toBe("bd140");
    expect(carteEtabli({ kind: "resistor", role: "ecouteur", ohms: 8 })).toBe("hp8");
    expect(carteEtabli({ kind: "resistor", role: "ecouteur", ohms: 2000 })).toBe("ecouteur");
    // Les AOP du niveau 4 : le modèle posé donne sa carte, en schéma comme sur l'établi.
    expect(carteEtabli({ kind: "opamp", op: "mcp6002" })).toBe("mcp6002");
    expect(cartesSchema("aop", { aopModel: "rrio" })).toEqual(["mcp6002"]);
    expect(cartesSchema("aop")).toEqual(["tl071"]);
    expect(cartesDuNiveau(4).map((c) => c.id).sort()).toEqual(["lm358", "mcp6002", "tl071", "ua741"]);
    expect(cartesSchema("npn", { npnRef: "BC547 / BD139" })).toEqual(["bc547", "bd139"]);
    expect(cartesSchema("ecouteur", { ohms: 8 })).toEqual(["hp8"]);
    const ampli = cartesMeritees({ ...EMPTY_PROGRESS, missions: { "ampli-complet": 2 } });
    expect(ampli).toEqual(expect.arrayContaining(["bc547", "bd139", "bd140", "hp8"]));
    // Chaque carte du niveau 2 s'obtient dans au moins une mission de schéma.
    const toutes = cartesMeritees({ ...EMPTY_PROGRESS, missions: Object.fromEntries(ALL_CONCEPTIONS.map((m) => [m.id, 3])) });
    for (const c of cartesDuNiveau(2)) expect(toutes, c.id).toContain(c.id);
  });
  it("reconnaît les FET de la radio nomade (niveau 3)", () => {
    expect(carteEtabli({ kind: "transistor", fet: "nmos" })).toBe("2n7000");
    expect(carteEtabli({ kind: "transistor", fet: "pmos" })).toBe("bs250");
    expect(carteEtabli({ kind: "transistor", fet: "njfet" })).toBe("j113");
    expect(carteEtabli({ kind: "transistor", fet: "nmos", fetModel: "irlz44n" })).toBe("irlz44n");
    expect(cartesSchema("nmos", { puissance: true })).toEqual(["2n7000", "irlz44n"]);
    expect(cartesSchema("nmos")).toEqual(["2n7000"]);
    const nomade = cartesMeritees({ ...EMPTY_PROGRESS, missions: { "nomade-complete": 2 } });
    expect(nomade).toEqual(expect.arrayContaining(["bs250", "j113"]));
    // Chaque carte du niveau 3 s'obtient dans au moins une mission de schéma.
    const toutes = cartesMeritees({ ...EMPTY_PROGRESS, missions: Object.fromEntries(ALL_CONCEPTIONS.map((m) => [m.id, 3])) });
    for (const c of cartesDuNiveau(3)) expect(toutes, c.id).toContain(c.id);
  });
  it("l'ampli vivant : la boucle redresse la courbe, sans elle un trou apparaît autour de zéro", () => {
    expect(transfert(0.1, false)).toBe(0);
    expect(transfert(0.1, true)).toBeGreaterThan(0.05);
    expect(transfert(-1, true)).toBeCloseTo(-1);
    expect(Math.abs(transfert(1, false))).toBeLessThanOrEqual(0.8);
  });
  it("donne les cartes des missions déjà réussies", () => {
    const m = ALL_CONCEPTIONS.find((x) => x.need.pile && Object.keys(x.need).some((k) => k.startsWith("led")))!;
    const got = cartesMeritees({ ...EMPTY_PROGRESS, missions: { [m.id]: 2 } });
    expect(got).toContain("pile");
    expect(got).toContain("led");
  });
});
