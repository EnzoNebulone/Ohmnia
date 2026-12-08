/**
 * L'adversaire du mode versus : un personnage stylisé, assis à son établi en face du joueur.
 * Il est construit en primitives (pas de modèle à charger) et prend une apparence (Look) :
 * c'est la base de la personnalisation à venir (vêtements, coiffure, accessoires).
 */
import * as THREE from "three";
import type { Look } from "@/engine/versus";

export interface Character {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  arms: { shoulder: THREE.Vector3; upper: THREE.Mesh; fore: THREE.Mesh; hand: THREE.Mesh; elbowOut: number; target: THREE.Vector3; cur: THREE.Vector3 }[];
  tag: THREE.Sprite;
}

const std = (color: string | number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });

/** Une étiquette au-dessus de la tête : nom et titre. */
export function nameTag(name: string, sub: string): THREE.Sprite {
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

/**
 * Le personnage, dans le repère de son établi : la plaque est à l'origine, il est assis côté +z,
 * face à elle. Unités de la scène (un pas de plaque = 1).
 */
export function buildCharacter(look: Look, name: string, sub: string): Character {
  const root = new THREE.Group();
  const skin = std(look.skin, { roughness: 0.6 });
  const shirt = std(look.shirt);
  const hairM = std(look.hair, { roughness: 0.9 });
  const accent = std(look.accent, { roughness: 0.4 });

  // Le tabouret.
  const stool = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 3, 28), std("#2a2a2e"));
  seat.position.y = -14;
  stool.add(seat);
  for (const a of [0, 1, 2, 3]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 40, 8), std("#5b5b63", { metalness: 0.7, roughness: 0.3 }));
    leg.position.set(Math.cos(a * Math.PI / 2 + 0.78) * 9, -34, Math.sin(a * Math.PI / 2 + 0.78) * 9);
    stool.add(leg);
  }
  stool.position.z = 44;
  root.add(stool);

  // Le buste : il se penche vers la plaque.
  const torso = new THREE.Group();
  torso.position.set(0, -12, 44);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(13, 22, 8, 20), shirt);
  body.scale.set(1.25, 1, 0.8);
  body.position.y = 22;
  body.castShadow = true;
  torso.add(body);
  // Le tablier d'atelier, et le badge.
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 16.5, 26, 24, 1, true, -1.1, 2.2), std("#1a1a1c", { side: THREE.DoubleSide }));
  apron.position.y = 18;
  apron.rotation.y = -Math.PI / 2;
  apron.scale.set(1.05, 1, 0.78);
  torso.add(apron);
  const badge = new THREE.Mesh(new THREE.BoxGeometry(4, 5, 0.6), accent);
  badge.position.set(7, 30, -11.5);
  torso.add(badge);
  root.add(torso);

  // La tête.
  const head = new THREE.Group();
  head.position.set(0, 53, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(10, 28, 20), skin);
  skull.scale.set(0.92, 1.08, 0.95);
  skull.castShadow = true;
  head.add(skull);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5, 8, 16), skin);
  neck.position.y = -9;
  head.add(neck);
  // Cheveux (calotte), ou casquette.
  const hair = new THREE.Mesh(new THREE.SphereGeometry(10.4, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM);
  hair.scale.set(0.95, 1.08, 1);
  hair.rotation.x = 0.25;
  head.add(hair);
  if (look.cap) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(10.8, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), accent);
    cap.position.y = 1;
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.8, 24), accent);
    visor.scale.set(1, 1, 0.65);
    visor.position.set(0, 5, -9.5);
    visor.rotation.x = -0.15;
    head.add(cap, visor);
  }
  // Les yeux, regard vers la plaque (vers −z).
  for (const x of [-3.4, 3.4]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 10), std("#0f0f10", { roughness: 0.2 }));
    eye.position.set(x, 1.5, -9.2);
    head.add(eye);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.45, 6, 14, Math.PI), std("#7a3a2a"));
  mouth.position.set(0, -4.8, -9.1);
  mouth.rotation.z = Math.PI;
  head.add(mouth);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.5, 10), skin);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, -1, -10.2);
  head.add(nose);
  // Lunettes de protection.
  if (look.glasses) {
    const frame = new THREE.Mesh(new THREE.TorusGeometry(3, 0.45, 8, 20), std("#ffc700", { metalness: 0.3 }));
    for (const x of [-3.6, 3.6]) { const f = frame.clone(); f.position.set(x, 1.5, -9.8); head.add(f); }
  }
  torso.add(head);

  // Les bras : épaule fixe sur le buste, main qui va chercher la plaque.
  const arms: Character["arms"] = [];
  for (const side of [-1, 1]) {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.2, 1, 12), shirt);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(3, 2.6, 1, 12), skin);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(3.3, 12, 10), shirt);
    upper.add(elbow);
    elbow.position.y = 0.5;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(3.4, 14, 10), skin);
    upper.castShadow = fore.castShadow = hand.castShadow = true;
    root.add(upper, fore, hand);
    const rest = new THREE.Vector3(side * 12, 2, 12);
    arms.push({ shoulder: new THREE.Vector3(side * 17, 27, 44), upper, fore, hand, elbowOut: side, target: rest.clone(), cur: rest.clone() });
  }

  const tag = nameTag(name, sub);
  tag.position.set(0, 78, 44);
  root.add(tag);
  return { root, torso, head, arms, tag };
}

const UP = new THREE.Vector3(0, 1, 0);
/** Place un segment de bras (cylindre de hauteur 1) entre deux points. */
function between(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) {
  const d = b.clone().sub(a);
  const len = Math.max(0.5, d.length());
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  m.scale.set(1, len, 1);
  // Le coude (enfant) ne doit pas s'étirer avec le segment.
  for (const c of m.children) c.scale.set(1, 1 / len, 1);
}

export type Mood = "work" | "think" | "won" | "lost" | "idle";

/** Anime le personnage : respiration, regard vers la main, bras qui vont chercher la cible. */
export function animate(c: Character, t: number, mood: Mood, work: THREE.Vector3 | null) {
  const breathe = Math.sin(t * 1.6) * 0.6;
  const lean = mood === "work" ? 0.18 : mood === "lost" ? 0.35 : mood === "won" ? -0.15 : 0.05;
  c.torso.rotation.x += (-lean - c.torso.rotation.x) * 0.08;
  c.torso.position.y = -12 + breathe * 0.4 + (mood === "won" ? Math.abs(Math.sin(t * 6)) * 2.5 : 0);
  // Les épaules suivent le buste (pivot à sa base).
  const shoulderOf = (base: THREE.Vector3) => {
    const p = base.clone().sub(new THREE.Vector3(0, -12, 44));
    p.applyAxisAngle(new THREE.Vector3(1, 0, 0), c.torso.rotation.x);
    return p.add(c.torso.position);
  };
  // La main la plus proche de la pièce à poser travaille ; l'autre reste posée.
  const worker = work && work.x < 0 ? 0 : 1;
  c.arms.forEach((a, i) => {
    const sh = shoulderOf(a.shoulder);
    let goal: THREE.Vector3;
    if (mood === "won") goal = new THREE.Vector3(a.elbowOut * 22, 62 + Math.sin(t * 6 + i) * 3, 40);
    else if (mood === "lost") goal = new THREE.Vector3(a.elbowOut * 10, 2, 16);
    else if (i === worker && work) goal = work.clone().add(new THREE.Vector3(Math.sin(t * 5) * 0.8, 2.5 + Math.abs(Math.sin(t * 4)) * 2.5, Math.cos(t * 3) * 0.8));
    else goal = new THREE.Vector3(a.elbowOut * 14 + Math.sin(t * 0.7 + i) * 1.5, 2.5, 14);
    a.cur.lerp(goal, mood === "work" ? 0.07 : 0.05);
    // Coude : au milieu, poussé vers l'extérieur et vers le bas.
    const mid = sh.clone().lerp(a.cur, 0.5).add(new THREE.Vector3(a.elbowOut * 7, -6, 4));
    between(a.upper, sh, mid);
    between(a.fore, mid, a.cur);
    a.hand.position.copy(a.cur);
  });
  // La tête regarde la main droite, ou l'adversaire (le joueur) quand le match est fini.
  const look = mood === "won" || mood === "idle" ? new THREE.Vector3(0, 30, -200) : c.arms[worker].cur;
  const hp = new THREE.Vector3(0, 53, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), c.torso.rotation.x).add(c.torso.position);
  const d = look.clone().sub(hp);
  const yaw = Math.atan2(-d.x, -d.z);
  const pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
  c.head.rotation.y += (yaw - c.head.rotation.y) * 0.1;
  const wantX = Math.max(-0.38, Math.min(0.3, pitch - c.torso.rotation.x)) - (mood === "lost" ? 0.4 : 0);
  c.head.rotation.x += (wantX - c.head.rotation.x) * 0.1;
  c.tag.position.y = 78 + Math.sin(t * 2) * 0.6;
}
