/**
 * Revue automatique des cosmétiques du personnage : chaque article se voit (il ne s'enfonce pas dans le corps), et
 * rien (cheveux, couvre-chef) ne passe devant les yeux.
 */
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { ITEMS, LOOK_DEFAUT, SLOTS_PERSO, itemsOf, type Forme, type SlotPerso } from "@/content/boutique";
import { animate, buildCharacter, type Character } from "../opponent";
import { insideUpperBody } from "./corps";
import { eyeBox } from "./tete";

/** Des silhouettes extrêmes de l'éditeur : chaque test passe sur chacune. */
const SILHOUETTES: Record<string, Forme> = {
  moyenne: {},
  "en V, forte": { silhouette: 1, corpulence: 1, musculature: 1, carrure: 1, epaules: 1, pectoraux: 1, "cou-largeur": 1, taille: 1 },
  "en sablier, fine": { silhouette: -1, corpulence: -1, poitrine: 1, hanches: 1, "taille-fine": -1, taille: -1, "jambes-longueur": 1 },
  "grosse tête": { "tete-largeur": 1, "tete-hauteur": 1, "tete-forme": 1, machoire: 1, menton: 1, "yeux-taille": 1, "yeux-ecart": 1, "nez-taille": 1, "oreilles-taille": 1, "oreilles-ecart": 1, "cou-longueur": -1 },
  "petite tête": { "tete-largeur": -1, "tete-hauteur": -1, "tete-forme": -1, machoire: -1, "yeux-ecart": -1, "sourcils-hauteur": -1, "cou-longueur": 1, "jambes-longueur": -1 },
};
let forme: Forme = {};
let box = eyeBox();
const build = (look: Partial<Record<SlotPerso, string>>) => {
  const c = buildCharacter({ ...LOOK_DEFAUT, forme, ...look }, "", "");
  c.root.updateMatrixWorld(true);
  box = eyeBox();
  return c;
};
/** Les sommets des maillages d'un emplacement, dans le repère d'un groupe (buste ou tête). */
function vertices(c: Character, slot: string, frame: THREE.Object3D): THREE.Vector3[] {
  const inv = frame.matrixWorld.clone().invert();
  const out: THREE.Vector3[] = [];
  c.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.visible) return;
    let p: THREE.Object3D | null = o, mine = false, base = false;
    while (p) { if (p.userData.base) base = true; if (p.name === `slot-${slot}` || p.name === `slot-${slot}-dos`) { mine = true; break; } p = p.parent; }
    // Sur une silhouette réglée, les yeux et les lèvres en primitives ne se voient pas : le vrai modèle les remplace.
    if (base && (slot === "regard" || slot === "expression") && Object.keys(forme).length) return;
    if (!mine) return;
    const pos = o.geometry.getAttribute("position");
    const m = o.matrixWorld.clone().premultiply(inv);
    for (let i = 0; i < pos.count; i++) out.push(new THREE.Vector3().fromBufferAttribute(pos as THREE.BufferAttribute, i).applyMatrix4(m));
  });
  return out;
}
const inEyes = (v: THREE.Vector3) => Math.abs(v.x) < box.x && v.y > box.y0 && v.y < box.y1 && v.z < box.z;
/** Ce qui se pose sur le haut du corps (buste, cou, tête). */
const UPPER: SlotPerso[] = ["coupe", "visage", "marque", "haut", "tete", "yeux", "oreilles", "cou", "poitrine", "dos"];

for (const [nom, f] of Object.entries(SILHOUETTES)) describe(`personnage : cosmétiques (silhouette ${nom})`, () => {
  it("règle la silhouette", () => { forme = f; });
  it("chaque emplacement est rangé dans un rayon, chaque article a un emplacement connu", () => {
    for (const x of ITEMS) if (!["plaque", "tapis", "table"].includes(x.slot)) expect(SLOTS_PERSO.some((s) => s.slot === x.slot), x.id).toBe(true);
  });

  it("chaque article avec une forme se dessine, et se voit hors du corps", () => {
    for (const { slot } of SLOTS_PERSO) {
      if (slot === "peau" || slot === "cheveux") continue;
      for (const x of itemsOf(slot)) {
        const c = build({ [slot]: x.id });
        const v = vertices(c, slot, c.torso);
        if ((!x.style || x.style === "chauve") && !["regard", "expression"].includes(slot)) { expect(v.length, `${x.id} ne devrait rien dessiner`).toBe(0); continue; }
        // Silhouette réglée : les yeux en primitives sont remplacés par ceux du vrai modèle.
        if (!v.length && slot === "regard" && Object.keys(forme).length) continue;
        expect(v.length, `${x.id} ne dessine rien`).toBeGreaterThan(0);
        if (!UPPER.includes(slot)) continue;
        const out = v.filter((p) => !insideUpperBody(p)).length / v.length;
        // Les yeux sont à demi enchâssés dans la tête, comme de vrais yeux : la moitié suffit.
        expect(out, `${x.id} : ${Math.round((1 - out) * 100)} % des sommets dans le corps`).toBeGreaterThan(slot === "regard" ? 0.35 : 0.6);
      }
    }
  }, 60_000);

  it("aucune coupe, avec ou sans couvre-chef, ne passe devant les yeux", () => {
    for (const coupe of itemsOf("coupe")) for (const tete of itemsOf("tete")) {
      const c = build({ coupe: coupe.id, tete: tete.id });
      for (const slot of ["coupe", "tete"]) {
        const bad = vertices(c, slot, c.head).filter(inEyes);
        expect(bad.length, `${coupe.id} + ${tete.id} : ${slot} devant les yeux`).toBe(0);
      }
    }
  }, 240_000);

  it("barbes, oreilles et détails du visage laissent les yeux dégagés", () => {
    for (const slot of ["visage", "oreilles", "marque"] as const) for (const x of itemsOf(slot)) {
      const c = build({ [slot]: x.id });
      expect(vertices(c, slot, c.head).filter(inEyes).length, x.id).toBe(0);
    }
  });

  it("gants et bracelets suivent la main", () => {
    for (const slot of ["mains", "poignet"] as const) for (const x of itemsOf(slot)) {
      const c = build({ [slot]: x.id });
      for (let i = 0; i < 120; i++) animate(c, i / 60, "stand", null);
      c.root.updateMatrixWorld(true);
      const v = vertices(c, slot, c.root);
      if (!x.style) { expect(v.length).toBe(0); continue; }
      expect(v.length, x.id).toBeGreaterThan(0);
      // Tout reste près d'une main (pas un gant qui flotte au milieu de la scène).
      const hands = c.arms.map((a) => a.hand.getWorldPosition(new THREE.Vector3()));
      for (const p of v) expect(Math.min(...hands.map((h) => h.distanceTo(p))), x.id).toBeLessThan(18);
    }
  });

  it("les effets animés bougent sans erreur", () => {
    for (const x of [...itemsOf("aura"), ...itemsOf("tete"), ...itemsOf("dos")]) {
      const c = build({ [x.slot]: x.id });
      expect(() => { for (let i = 0; i < 10; i++) animate(c, i / 10, "work", new THREE.Vector3(5, 0, 2)); }).not.toThrow();
    }
  });
});
