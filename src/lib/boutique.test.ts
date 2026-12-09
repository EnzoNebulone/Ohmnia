import { describe, expect, it } from "vitest";
import { ITEMS, ITEM, LOOK_DEFAUT, SETUP_DEFAUT, lookOf, setupOf, SLOTS_PERSO, SLOTS_POSTE } from "@/content/boutique";
import { acheter, equiper, monLook, monSetup, possede, refusAchat } from "./boutique";
import { EMPTY_PROGRESS } from "./progress";
import { crediter, solde } from "./credits";
import { BOTS } from "@/engine/versus";

describe("boutique", () => {
  it("catalogue : ids uniques, défauts gratuits, chaque emplacement garni", () => {
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length);
    for (const id of [...Object.values(LOOK_DEFAUT), ...Object.values(SETUP_DEFAUT)]) expect(ITEM[id]?.prix).toBe(0);
    for (const { slot } of [...SLOTS_PERSO, ...SLOTS_POSTE]) expect(ITEMS.filter((i) => i.slot === slot).length).toBeGreaterThanOrEqual(5);
    expect(ITEMS.length).toBeGreaterThan(340);
  });
  it("une apparence inconnue retombe sur les défauts", () => {
    expect(lookOf({ coupe: "haut-blouse" }).coupe).toBe(LOOK_DEFAUT.coupe);
    expect(setupOf(undefined)).toEqual(SETUP_DEFAUT);
  });
  it("achat : débite, possède, équipe ; refus sans crédits", () => {
    let p = EMPTY_PROGRESS;
    expect(refusAchat(p, "coupe-afro")).toBe("solde");
    expect(acheter(p, "coupe-afro", "2026-12-08")).toBe(p);
    p = crediter(p, 500, "test", "2026-12-08");
    p = acheter(p, "coupe-afro", "2026-12-08");
    expect(solde(p)).toBe(300);
    expect(possede(p, "coupe-afro")).toBe(true);
    expect(monLook(p).coupe).toBe("coupe-afro");
    expect(refusAchat(p, "coupe-afro")).toBe("deja");
    p = acheter(p, "plaque-noire", "2026-12-08");
    expect(monSetup(p).plaque).toBe("plaque-noire");
    expect(p.credits!.journal[0].n).toBe(-150);
  });
  it("équiper : seulement ce qu'on possède", () => {
    const p = EMPTY_PROGRESS;
    expect(monLook(equiper(p, "coupe-iroquoise")).coupe).toBe(LOOK_DEFAUT.coupe);
    expect(monLook(equiper(p, "peau-6")).peau).toBe("peau-6");
  });
  it("équiper : chaque emplacement prend l'article (pantalon, ceinture, chaussures compris)", () => {
    const owned = ITEMS.map((i) => i.id);
    const p = { ...EMPTY_PROGRESS, avatar: { owned, look: {}, setup: {} } };
    for (const { slot } of SLOTS_PERSO) {
      const x = ITEMS.filter((i) => i.slot === slot).at(-1)!;
      expect(monLook(equiper(p, x.id))[slot], x.id).toBe(x.id);
    }
    for (const { slot } of SLOTS_POSTE) {
      const x = ITEMS.filter((i) => i.slot === slot).at(-1)!;
      expect(monSetup(equiper(p, x.id))[slot], x.id).toBe(x.id);
    }
  });
  it("les bots s'habillent dans le catalogue", () => {
    for (const b of BOTS) {
      for (const [slot, id] of Object.entries(b.look)) if (slot !== "forme") expect(ITEM[id as string]?.slot, `${b.id} ${id}`).toBe(slot);
      for (const [slot, id] of Object.entries(b.setup)) expect(ITEM[id]?.slot, `${b.id} ${id}`).toBe(slot);
    }
  });
});
