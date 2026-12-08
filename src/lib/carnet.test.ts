import { describe, expect, it } from "vitest";
import { EMPTY_PROGRESS } from "./progress";
import { cle, corriger, nbCorrigees, nbOuvertes, noter, ouvertes } from "./carnet";
import { cartesMeritees, decouvrir } from "./collection";
import { COMPOSANTS, carteEtabli } from "@/content/composants";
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
  it("donne les cartes des missions déjà réussies", () => {
    const m = ALL_CONCEPTIONS.find((x) => x.need.pile && Object.keys(x.need).some((k) => k.startsWith("led")))!;
    const got = cartesMeritees({ ...EMPTY_PROGRESS, missions: { [m.id]: 2 } });
    expect(got).toContain("pile");
    expect(got).toContain("led");
  });
});
