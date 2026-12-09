/**
 * Le personnage d'Ohmnia : le tien (boutique, accueil, établi) et celui de l'adversaire du versus, debout à son poste.
 * Il est construit en primitives (pas de modèle à charger) sur un gabarit (perso/corps.ts) : buste galbé, cou, épaules,
 * tête ovale. Chaque cosmétique de la boutique se pose sur ces surfaces (perso/tete.ts, perso/tenue.ts, perso/mains.ts).
 */
import * as THREE from "three";
import { itemFor, lookOf, SLOTS_PERSO, type Item, type Look, type SlotPerso } from "@/content/boutique";
import { HEAD_Y, std } from "./perso/corps";
import { buildHead } from "./perso/tete";
import { BODY_Z, FLOOR, HIP, buildBody } from "./perso/tenue";
import { dressHand, handGeometry } from "./perso/mains";
import { stepFx, type Fx } from "./perso/fx";

export { BODY_Z, FLOOR, HIP };

export interface Character {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  arms: { shoulder: THREE.Vector3; upper: THREE.Mesh; fore: THREE.Mesh; hand: THREE.Mesh; elbowOut: number; target: THREE.Vector3; cur: THREE.Vector3 }[];
  tag: THREE.Sprite;
  /** Les cosmétiques animés (hélice, étincelles, drone…). */
  fx: Fx[];
}

/**
 * Repères du personnage, dans son repère local (échelle CHAR_SCALE dans la scène) : la plaque est vers −z,
 * la table s'arrête à TABLE_EDGE, le sol est à FLOOR. Il se tient debout derrière la table.
 */
export const TABLE_EDGE = 72;
/** Longueur du bras tendu, de l'épaule à la main. */
const REACH = 58;
/** Mains au repos : posées sur le bord de la table, devant lui. */
const restHand = (side: number) => new THREE.Vector3(side * 13, 1.2, TABLE_EDGE - 8);

/** Une étiquette au-dessus de la tête : nom et titre. */
export function nameTag(name: string, sub: string): THREE.Sprite {
  if (typeof document === "undefined") return new THREE.Sprite();
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 160;
  const c = cv.getContext("2d")!;
  c.fillStyle = "rgba(15,15,16,.85)";
  c.beginPath(); c.roundRect(8, 8, 496, 144, 28); c.fill();
  c.strokeStyle = "#ffc700"; c.lineWidth = 6; c.stroke();
  c.fillStyle = "#ffc700"; c.font = "bold 62px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(name, 256, 62);
  c.fillStyle = "#f2f2f2"; c.font = "600 40px sans-serif";
  c.fillText(sub, 256, 118);
  const tex = new THREE.CanvasTexture(cv);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(32, 10, 1);
  return s;
}

/** Les articles portés, emplacement par emplacement (un id inconnu retombe sur l'article par défaut). */
export function lookItems(lookIds: Partial<Look> | undefined): Record<SlotPerso, Item> {
  const look = lookOf(lookIds);
  return Object.fromEntries(SLOTS_PERSO.map(({ slot }) => [slot, itemFor(slot, look[slot])])) as Record<SlotPerso, Item>;
}

/**
 * Le personnage, dans le repère de son établi : la plaque est à l'origine, il est debout côté +z,
 * face à elle. Unités de la scène (un pas de plaque = 1). L'apparence vient de la boutique.
 */
export function buildCharacter(lookIds: Partial<Look> | undefined, name: string, sub: string): Character {
  const it = lookItems(lookIds);
  const skin = std(it.peau.color!, { roughness: 0.6 });
  const body = buildBody(it, skin);
  const { root, torso } = body;
  const h = buildHead(it, skin);
  torso.add(h.head);
  torso.add(h.torsoHair);
  const fx = [...body.fx, ...h.fx];

  // Les bras : épaule fixe sur le buste, main qui va chercher la plaque.
  const arms: Character["arms"] = [];
  for (const side of [-1, 1]) {
    // Bras galbés : deltoïde et biceps, puis l'avant-bras qui s'affine jusqu'au poignet.
    const shortSleeve = body.sleeves.upper !== skin && body.sleeves.fore === skin;
    const loose = (m: THREE.Material) => (m === skin ? 1 : 1.1);
    const upper = new THREE.Mesh(lathe(UPPER_ARM, loose(shortSleeve ? skin : body.sleeves.upper)), shortSleeve ? skin : body.sleeves.upper);
    if (shortSleeve) {
      // La manche courte couvre le haut du bras.
      const sl = new THREE.Mesh(lathe([[3.95, -0.52], [4.1, -0.3], [3.9, -0.05], [3.85, 0]], 1), body.sleeves.upper);
      upper.add(sl);
    }
    const fore = new THREE.Mesh(lathe(FOREARM, loose(body.sleeves.fore)), body.sleeves.fore);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(2.85 * loose(body.sleeves.fore), 12, 10), body.sleeves.fore);
    elbow.name = "joint";
    upper.add(elbow);
    elbow.position.y = 0.5;
    const hand = new THREE.Mesh(handGeometry(side), skin);
    dressHand(hand, side, skin, it.mains, it.poignet);
    upper.castShadow = fore.castShadow = hand.castShadow = true;
    root.add(upper, fore, hand);
    const rest = restHand(side);
    arms.push({ shoulder: new THREE.Vector3(side * 15.9, HIP + 38.6, BODY_Z), upper, fore, hand, elbowOut: side, target: rest.clone(), cur: rest.clone() });
  }

  const tag = nameTag(name, sub);
  tag.position.set(0, HIP + 92, BODY_Z);
  tag.visible = !!name;
  root.add(tag);
  root.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });
  return { root, torso, head: h.head, arms, tag, fx };
}

/** Profils (rayon, position le long du segment de −0.5 à 0.5) du bras et de l'avant-bras. */
const UPPER_ARM: [number, number][] = [[3.5, -0.5], [3.75, -0.36], [3.6, -0.12], [3.25, 0.18], [2.9, 0.42], [2.8, 0.5]];
const FOREARM: [number, number][] = [[2.75, -0.5], [3.05, -0.3], [2.85, -0.05], [2.4, 0.3], [2.1, 0.5]];
function lathe(prof: [number, number][], k: number): THREE.BufferGeometry {
  return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * k, y)), 16);
}

const UP = new THREE.Vector3(0, 1, 0);
/** Place un segment de bras (cylindre de hauteur 1) entre deux points. */
function between(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) {
  const d = b.clone().sub(a);
  const len = Math.max(0.5, d.length());
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  m.scale.set(1, len, 1);
  // Le coude (enfant) ne doit pas s'étirer avec le segment ; la manche, si.
  for (const c of m.children) if (c.name === "joint") c.scale.set(1, 1 / len, 1);
}

/** « stand » : debout, bras le long du corps (accueil, sans table). */
/** couche : allongé sur le côté (+x au sol, une fois la racine tournée de −90° autour de z), accoudé, la tête dans la main. */
export type Mood = "work" | "think" | "won" | "lost" | "idle" | "stand" | "couche";

/** Anime le personnage : respiration, regard vers la main, bras qui vont chercher la cible. */
export function animate(c: Character, t: number, mood: Mood, work: THREE.Vector3 | null) {
  const breathe = Math.sin(t * 1.6) * 0.6;
  // Debout : il se penche franchement pour atteindre la plaque.
  const lean = mood === "work" ? 0.55 : mood === "think" ? 0.22 : mood === "lost" ? 0.4 : mood === "won" ? -0.12 : mood === "stand" ? 0 : 0.12;
  c.torso.rotation.x += (-lean - c.torso.rotation.x) * 0.08;
  // Couché : le buste se redresse sur le coude, côté sol (+x).
  const COUCHE = 0.8;
  c.torso.rotation.z += ((mood === "couche" ? COUCHE : 0) - c.torso.rotation.z) * 0.08;
  c.torso.position.y = HIP + breathe * 0.4 + (mood === "won" ? Math.abs(Math.sin(t * 6)) * 2.5 : 0);
  // Les épaules suivent le buste (pivot à sa base).
  const shoulderOf = (base: THREE.Vector3) => {
    const p = base.clone().sub(new THREE.Vector3(0, HIP, BODY_Z));
    p.applyEuler(c.torso.rotation);
    return p.add(c.torso.position);
  };
  // La main la plus proche de la pièce à poser travaille ; l'autre reste posée.
  const worker = work && work.x < 0 ? 0 : 1;
  c.arms.forEach((a, i) => {
    const sh = shoulderOf(a.shoulder);
    let goal: THREE.Vector3;
    let elbow: THREE.Vector3 | null = null;
    if (mood === "couche") {
      const inTorso = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyEuler(c.torso.rotation).add(c.torso.position);
      if (a.elbowOut > 0) {
        // Le coude au sol, sous l'épaule ; la main soutient la joue.
        goal = inTorso(9.5, HEAD_Y - 7.5 + Math.sin(t * 1.6) * 0.4, -6.5);
        elbow = new THREE.Vector3(12, sh.y + 4, sh.z - 8);
      } else {
        // L'autre main sur la hanche, le coude bien sorti : la pose.
        goal = new THREE.Vector3(-15, HIP + 1, BODY_Z - 4);
        elbow = sh.clone().lerp(goal, 0.5).add(new THREE.Vector3(-15, -2, -4));
      }
    } else if (mood === "won") goal = new THREE.Vector3(a.elbowOut * 24, HIP + 74 + Math.sin(t * 6 + i) * 3, BODY_Z - 6);
    else if (mood === "stand") goal = new THREE.Vector3(a.elbowOut * 18.5, HIP - 15 + Math.sin(t * 1.6 + i) * 0.6, BODY_Z - 1);
    else if (mood === "lost") goal = new THREE.Vector3(a.elbowOut * 10, 1.5, TABLE_EDGE - 6);
    else if (i === worker && work) goal = work.clone().add(new THREE.Vector3(Math.sin(t * 5) * 0.8, 2.5 + Math.abs(Math.sin(t * 4)) * 2.5, Math.cos(t * 3) * 0.8));
    else goal = restHand(a.elbowOut).add(new THREE.Vector3(Math.sin(t * 0.7 + i) * 1.5, 0, 0));
    // Un bras a une longueur : au-delà, la main s'arrête au bout du bras tendu (il se penche déjà au maximum).
    const reach = goal.clone().sub(sh);
    if (reach.length() > REACH) goal = sh.clone().add(reach.setLength(REACH));
    a.cur.lerp(goal, mood === "work" ? 0.07 : mood === "couche" ? 0.2 : 0.05);
    // Coude : au milieu, poussé vers l'extérieur et vers le bas.
    const mid = elbow ?? sh.clone().lerp(a.cur, 0.5).add(mood === "stand" ? new THREE.Vector3(a.elbowOut * 1.5, 0, 1.5) : new THREE.Vector3(a.elbowOut * 7, -6, 4));
    between(a.upper, sh, mid);
    between(a.fore, mid, a.cur);
    a.hand.position.copy(a.cur);
    // La main suit l'avant-bras : gants et montre restent alignés sur le poignet.
    a.hand.quaternion.copy(a.fore.quaternion);
  });
  // La tête regarde la main droite, ou l'adversaire (le joueur) quand le match est fini.
  const hp = new THREE.Vector3(0, HEAD_Y, 0).applyEuler(c.torso.rotation).add(c.torso.position);
  const look = mood === "couche" ? hp.clone().add(new THREE.Vector3(0, 0, -200)) : mood === "won" || mood === "idle" || mood === "stand" ? new THREE.Vector3(0, 30, -200) : c.arms[worker].cur;
  const d = look.clone().sub(hp);
  const yaw = Math.atan2(-d.x, -d.z);
  const pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
  c.head.rotation.y += (yaw - c.head.rotation.y) * 0.1;
  const wantX = Math.max(-0.38, Math.min(0.3, pitch - c.torso.rotation.x)) - (mood === "lost" ? 0.4 : 0);
  c.head.rotation.x += (wantX - c.head.rotation.x) * 0.1;
  c.tag.position.y = 90 + Math.sin(t * 2) * 0.6;
  stepFx(c.fx, t);
}
