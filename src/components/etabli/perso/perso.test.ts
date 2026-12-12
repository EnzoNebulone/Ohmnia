/**
 * Revue automatique des cosmétiques du personnage : chaque article se voit (il ne s'enfonce pas dans le corps), et
 * rien (cheveux, couvre-chef) ne passe devant les yeux.
 */
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { ITEMS, LOOK_DEFAUT, SLOTS_PERSO, itemsOf, type Forme, type SlotPerso } from "@/content/boutique";
import { animate, buildCharacter, type Character } from "../opponent";
import { insideUpperBody } from "./corps";
import { eyeBox, hairPress } from "./tete";
import { rayonEnv } from "./mesh";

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

describe("personnage : mouvements", () => {
  it("la pose d'arrivée ne dépend pas du nombre d'images par seconde", () => {
    forme = {};
    for (const mood of ["stand", "couche", "work"] as const) {
      const fin = [30, 144].map((fps) => {
        const c = build({});
        const work = mood === "work" ? new THREE.Vector3(3, 0, 2) : null;
        // Une cible fixe (t figé pour les oscillations) : seuls les ressorts travaillent.
        c.lastT = undefined;
        for (let i = 0; i <= 6 * fps; i++) { c.lastT = i ? 0 : undefined; animate(c, i ? 1 / fps : 0, mood, work); }
        return { hand: c.arms[0].cur.clone(), lean: c.torso.rotation.x, roll: c.torso.rotation.z };
      });
      expect(fin[0].hand.distanceTo(fin[1].hand), mood).toBeLessThan(0.05);
      expect(Math.abs(fin[0].lean - fin[1].lean), mood).toBeLessThan(0.005);
      expect(Math.abs(fin[0].roll - fin[1].roll), mood).toBeLessThan(0.005);
    }
  });

  it("une image très en retard ne fait ni bondir ni osciller les mains", () => {
    const c = build({});
    for (let i = 0; i < 120; i++) animate(c, i / 60, "stand", null);
    let prev = c.arms[0].cur.clone(), reste = Infinity;
    // Changement de pose à 20 images par seconde : la main se rapproche de sa cible à chaque image, sans dépasser.
    for (let i = 1; i <= 60; i++) {
      animate(c, 2 + i / 20, "won", null);
      const d = c.arms[0].cur.distanceTo(new THREE.Vector3(-24, 78, 80));
      expect(d, `image ${i}`).toBeLessThan(reste + 3.5); // ± l'oscillation voulue de la victoire
      reste = Math.min(reste, d);
      expect(c.arms[0].cur.distanceTo(prev)).toBeLessThan(30);
      prev = c.arms[0].cur.clone();
    }
    expect(reste).toBeLessThan(6);
  });

  it("le regard imposé (souris de l'accueil) est celui de la tête, sans retard sur ses accessoires", () => {
    const c = build({ yeux: "yeux-rondes" });
    for (let i = 0; i < 300; i++) animate(c, i / 60, "couche", null, { regard: { yaw: 0.4, pitch: -0.2 } });
    expect(c.head.rotation.y).toBeCloseTo(0.4, 2);
    expect(c.head.rotation.x).toBeCloseTo(-0.2, 2);
  });
});

describe("personnage : chevelure sous un couvre-chef", () => {
  it("chaque couvre-chef tasse ou pince la chevelure en mèches, et la laisse libre loin de lui", () => {
    forme = {};
    build({});
    for (const x of itemsOf("tete")) {
      const press = hairPress(x.style);
      if (!x.style) { expect(press).toBeNull(); continue; }
      expect(press, x.id).not.toBeNull();
      // Bas de la nuque, loin de tout couvre-chef : les cheveux gardent leur volume.
      expect(press!(new THREE.Vector3(0, -9, 8)), x.id).toBeGreaterThan(4);
      // Quelque part sur le crâne, la chevelure est tenue à moins de deux unités et demie.
      let min = Infinity;
      for (let th = 0; th <= 100; th += 5) for (let ph = -180; ph < 180; ph += 15) {
        const t = (th * Math.PI) / 180, f = (ph * Math.PI) / 180;
        min = Math.min(min, press!(new THREE.Vector3(Math.sin(t) * Math.sin(f), Math.cos(t), -Math.sin(t) * Math.cos(f)).multiplyScalar(11)));
      }
      expect(min, x.id).toBeLessThan(2.5);
    }
  });
});

describe("personnage : rien ne se traverse", () => {
  it("l'enveloppe du corps se lit entre ses cases, et boucle autour du corps", () => {
    const e = { y0: 0, dy: 2, ny: 2, na: 4, R: new Float32Array([10, 20, 30, 40, 12, 22, 32, 42]) };
    expect(rayonEnv(e, 0, 0)).toBeCloseTo(10);
    expect(rayonEnv(e, Math.PI / 2, 0)).toBeCloseTo(20);
    expect(rayonEnv(e, Math.PI / 4, 1)).toBeCloseTo(16);
    // Juste avant le tour complet : entre la dernière case et la première.
    expect(rayonEnv(e, -Math.PI / 4, 0)).toBeCloseTo(25);
    expect(rayonEnv(e, 0, 99)).toBeCloseTo(12);
  });
  it("devant la table, il revient à sa place en quittant le poste (ni recul ni marchepied debout)", () => {
    const c = buildCharacter({ ...LOOK_DEFAUT, forme: { taille: -1, "jambes-longueur": -1 } }, "", "");
    for (let i = 0; i < 200; i++) animate(c, i / 30, "idle", null);
    const y = c.body.position.y;
    for (let i = 200; i < 500; i++) animate(c, i / 30, "stand", null);
    expect(c.body.position.z).toBeCloseTo(0, 3);
    expect(c.body.position.y).toBeLessThanOrEqual(y + 1e-6);
    expect(c.root.getObjectByName("marchepied")?.visible ?? false).toBe(false);
  });
});
