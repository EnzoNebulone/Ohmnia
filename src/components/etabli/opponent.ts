/**
 * L'adversaire du mode versus : un personnage stylisé, assis à son établi en face du joueur.
 * Il est construit en primitives (pas de modèle à charger) et s'habille dans la boutique (Look) :
 * coupe, couleur, vêtement, couvre-chef, lunettes, barbe, accessoire.
 */
import * as THREE from "three";
import { itemFor, lookOf, type Look } from "@/content/boutique";

export interface Character {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  arms: { shoulder: THREE.Vector3; upper: THREE.Mesh; fore: THREE.Mesh; hand: THREE.Mesh; elbowOut: number; target: THREE.Vector3; cur: THREE.Vector3 }[];
  tag: THREE.Sprite;
}

const std = (color: THREE.ColorRepresentation, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });

/**
 * Repères du personnage, dans son repère local (échelle CHAR_SCALE dans la scène) : la plaque est vers −z,
 * la table s'arrête à TABLE_EDGE, le sol est à FLOOR. Il se tient debout derrière la table.
 */
export const FLOOR = -95;
export const HIP = 4;
export const BODY_Z = 86;
export const TABLE_EDGE = 72;
/** Longueur du bras tendu, de l'épaule à la main. */
const REACH = 56;
/** Mains au repos : posées sur le bord de la table, devant lui. */
const restHand = (side: number) => new THREE.Vector3(side * 13, 1.2, TABLE_EDGE - 8);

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
 * face à elle. Unités de la scène (un pas de plaque = 1). L'apparence vient de la boutique.
 */
export function buildCharacter(lookIds: Partial<Look> | undefined, name: string, sub: string): Character {
  const look = lookOf(lookIds);
  const I = (slot: Parameters<typeof itemFor>[0]) => itemFor(slot, look[slot as keyof Look]);
  const haut = I("haut"), coupe = I("coupe"), tete = I("tete"), yeux = I("yeux"), visage = I("visage"), cou = I("cou");
  const root = new THREE.Group();
  const skin = std(I("peau").color!, { roughness: 0.6 });
  const shirt = std(haut.color!, haut.style === "gilet" ? { emissive: haut.color!, emissiveIntensity: 0.15 } : {});
  const hairM = std(I("cheveux").color!, { roughness: 0.9 });
  const longSleeves = haut.style !== "tshirt" && haut.style !== "gilet";

  // Debout derrière la table : les jambes, du bassin (y = HIP) jusqu'au sol (y = FLOOR).
  const pant = I("pantalon"), belt = I("ceinture"), feet = I("chaussures");
  const combi = haut.style === "combinaison";
  const pants = std(combi ? haut.color! : pant.color!, { roughness: 0.85 });
  const pantStyle = combi ? "droit" : pant.style ?? "droit";
  const accent = pant.color2 ? std(pant.color2, { roughness: 0.6 }) : null;
  const shoe = std(feet.color!, { roughness: feet.style === "ville" ? 0.3 : 0.6 });
  const shoe2 = std(feet.color2 ?? "#3a3a40", { roughness: 0.8 });
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(11, 6, 6, 18), pants);
  pelvis.scale.set(1.3, 1, 0.8);
  pelvis.position.set(0, HIP, BODY_Z);
  pelvis.castShadow = true;
  root.add(pelvis);
  const KNEE = (HIP + FLOOR) / 2 + 2;
  const add3 = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); m.castShadow = true; root.add(m); return m; };
  for (const side of [-1, 1]) {
    const x = side * 7.5;
    add3(new THREE.Mesh(new THREE.CylinderGeometry(5.6, 4.6, HIP - KNEE, 14), pants), x, (HIP + KNEE) / 2, BODY_Z);
    const short = pantStyle === "short";
    add3(new THREE.Mesh(new THREE.SphereGeometry(short ? 4.2 : 4.7, 12, 10), short ? skin : pants), x, KNEE, BODY_Z);
    const shinLen = KNEE - FLOOR - 6;
    if (short) {
      // Le short s'arrête au-dessus du genou : le bas de la cuisse et le mollet sont nus.
      add3(new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.3, 10, 14), skin), x, KNEE + 5, BODY_Z);
      add3(new THREE.Mesh(new THREE.CylinderGeometry(4, 3.3, shinLen, 14), skin), x, (KNEE + FLOOR + 6) / 2, BODY_Z);
    } else add3(new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.1, shinLen, 14), pants), x, (KNEE + FLOOR + 6) / 2, BODY_Z);
    if (pantStyle === "cargo") {
      // Poches sur les cuisses, et genouillères renforcées pour le pantalon de travail.
      add3(new THREE.Mesh(new THREE.BoxGeometry(2.4, 11, 9), pants), x + side * 5.2, (HIP + KNEE) / 2 - 4, BODY_Z);
      if (accent) add3(new THREE.Mesh(new THREE.BoxGeometry(7, 7, 1.2), accent), x, KNEE, BODY_Z - 4.4);
    }
    if (pantStyle === "survet" && accent) {
      // Deux bandes sur le côté, de la hanche à la cheville.
      add3(new THREE.Mesh(new THREE.BoxGeometry(0.8, HIP - FLOOR - 8, 1.6), accent), x + side * 5.1, (HIP + FLOOR + 8) / 2, BODY_Z);
    }
    if (pantStyle === "droit" && accent && pant.id.includes("jean")) {
      // Surpiqûres dorées du jean.
      add3(new THREE.Mesh(new THREE.BoxGeometry(0.4, HIP - FLOOR - 10, 0.4), accent), x + side * 4.6, (HIP + FLOOR + 10) / 2, BODY_Z - 1.5);
    }
    // Chaussures.
    const fx = x, fz = BODY_Z - 3;
    if (feet.style === "botte" || feet.style === "montante") {
      const tall = feet.style === "botte" ? 26 : 12;
      add3(new THREE.Mesh(new THREE.CylinderGeometry(5, 5.2, tall, 14), shoe), fx, FLOOR + tall / 2 + 2, BODY_Z);
      if (feet.style === "botte") add3(new THREE.Mesh(new THREE.CylinderGeometry(5.3, 5.3, 1.6, 14), shoe2), fx, FLOOR + tall + 1.6, BODY_Z);
      else for (let k = 0; k < 3; k++) add3(new THREE.Mesh(new THREE.BoxGeometry(5, 0.5, 0.5), shoe2), fx, FLOOR + 6 + k * 3, BODY_Z - 5);
    }
    const low = feet.style === "ville" ? 4 : 5.4;
    add3(new THREE.Mesh(new THREE.BoxGeometry(8, low, 15), shoe), fx, FLOOR + 1.4 + low / 2, fz);
    const toe = add3(new THREE.Mesh(new THREE.SphereGeometry(4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), feet.style === "securite" ? std(feet.color2!, { metalness: 0.5, roughness: 0.4 }) : shoe), fx, FLOOR + 1.4, fz - 7.2);
    toe.scale.set(1, feet.style === "ville" ? 0.6 : 0.95, 1.15);
    add3(new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.6, 19.5), feet.style === "basket" ? std(feet.color2 ?? "#e8e6e0", { roughness: 0.7 }) : shoe2), fx, FLOOR + 0.8, fz - 1.6);
    if (feet.style === "basket") add3(new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.6, 6), shoe2), fx, FLOOR + 1.4 + low, fz - 2);
  }
  // Salopette : un plastron et deux bretelles sur le buste (ajoutés plus bas, avec le buste).
  const salopette = pantStyle === "salopette";

  // La ceinture, à la taille.
  const beltParts: THREE.Mesh[] = [];
  if (belt.style && !combi) {
    const bm = std(belt.color!, { roughness: 0.6, ...(belt.style === "champion" ? { metalness: 0.8, roughness: 0.3 } : {}) });
    const metal = std(belt.color2 ?? "#9a9aa0", { metalness: 0.8, roughness: 0.3 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(14.6, 14.6, belt.style === "champion" ? 4.5 : 2.6, 28, 1, true), bm);
    band.scale.set(1.0, 1, 0.82);
    band.position.set(0, HIP + 1.5, BODY_Z);
    beltParts.push(band);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(belt.style === "champion" ? 11 : 4, belt.style === "champion" ? 8 : 3.2, 1), belt.style === "champion" ? std("#e0b43a", { metalness: 0.9, roughness: 0.2 }) : metal);
    buckle.position.set(0, HIP + 1.5, BODY_Z - 12.3);
    beltParts.push(buckle);
    if (belt.style === "rayee") for (let k = -4; k <= 4; k++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.7, 0.4), metal);
      st.position.set(k * 2.8, HIP + 1.5, BODY_Z - 12 + Math.abs(k) * 0.25);
      st.rotation.z = 0.5;
      beltParts.push(st);
    }
    if (belt.style === "cloutee") for (let k = -5; k <= 5; k++) {
      if (!k) continue;
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.55, 6, 5), metal);
      c.position.set(k * 2.2, HIP + 1.5, BODY_Z - 12 + Math.abs(k) * 0.22);
      beltParts.push(c);
    }
    if (belt.style === "etui") {
      const box = new THREE.Mesh(new THREE.BoxGeometry(6, 10, 4), std(belt.color2!, { roughness: 0.5 }));
      box.position.set(14, HIP - 3, BODY_Z - 4);
      beltParts.push(box);
    }
    if (belt.style === "outils") {
      for (const side of [-1, 1]) {
        const pouch = new THREE.Mesh(new THREE.BoxGeometry(7, 10, 5), bm);
        pouch.position.set(side * 14.5, HIP - 4, BODY_Z - 3);
        beltParts.push(pouch);
        for (const dz of [-1.2, 1.2]) {
          const tool = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 6, 6), metal);
          tool.position.set(side * 14.5 + dz, HIP + 3, BODY_Z - 3);
          beltParts.push(tool);
        }
      }
    }
    if (belt.style === "harnais") {
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.TorusGeometry(6, 0.8, 6, 20), bm);
        leg.rotation.x = Math.PI / 2;
        leg.position.set(side * 7.5, HIP - 10, BODY_Z);
        beltParts.push(leg);
      }
    }
    for (const m of beltParts) { m.castShadow = true; root.add(m); }
  }

  // Le buste : il se penche vers la plaque. Le devant regarde −z.
  const torso = new THREE.Group();
  torso.position.set(0, HIP, BODY_Z);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(13, 22, 8, 20), shirt);
  body.scale.set(1.25, 1, 0.8);
  body.position.y = 22;
  body.castShadow = true;
  torso.add(body);
  /** Une bande autour du buste (rayures, ceinture). */
  const band = (y: number, h: number, m: THREE.Material, r = 13.25) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28, 1, true), m);
    b.scale.set(1.25, 1, 0.8);
    b.position.y = y;
    torso.add(b);
  };
  const front = (w: number, h: number, d: number, x: number, y: number, m: THREE.Material, z = -10.6) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    torso.add(b);
    return b;
  };
  switch (haut.style) {
    case "sweat": {
      const hood = new THREE.Mesh(new THREE.TorusGeometry(7, 3, 10, 20), shirt);
      hood.rotation.x = Math.PI / 2 - 0.3;
      hood.position.set(0, 37, 4);
      torso.add(hood);
      front(12, 6, 1, 0, 16, std(haut.color!, { roughness: 0.85 }), -10.2);
      break;
    }
    case "chemise": {
      const col = std(haut.color!, { roughness: 0.5 });
      for (const s of [-1, 1]) { const c = front(5, 3, 1, s * 3, 36, col, -8.5); c.rotation.z = s * 0.5; }
      for (const y of [30, 25, 20, 15]) front(0.9, 0.9, 0.6, 0, y, std("#e8e6e0"), -10.5);
      break;
    }
    case "combinaison": {
      const dark = std(new THREE.Color(haut.color!).multiplyScalar(0.7));
      front(7, 5, 1, -5, 27, dark);
      band(11, 2.4, dark, 13.4);
      break;
    }
    case "blouse": {
      const lap = std("#dcdbd5");
      for (const s of [-1, 1]) { const c = front(3, 14, 0.8, s * 3, 30, lap, -10.2); c.rotation.z = s * 0.25; }
      front(5, 4, 0.8, 7, 20, lap, -10.5);
      const pen = front(0.6, 5, 0.6, 6, 23, std("#ffc700"), -11.1);
      pen.rotation.z = 0.1;
      break;
    }
    case "gilet": {
      const refl = std(haut.color2 ?? "#c8ccd2", { metalness: 0.6, roughness: 0.25 });
      band(18, 1.8, refl, 13.4);
      band(24, 1.8, refl, 13.4);
      break;
    }
  }
  // Accessoire au cou ou sur le buste.
  if (salopette) {
    front(18, 16, 0.8, 0, 12, pants, -10.8);
    for (const sx of [-1, 1]) { const st = front(2.2, 22, 0.8, sx * 6.5, 30, pants, -10.4); st.rotation.z = sx * -0.12; }
    for (const sx of [-1, 1]) front(1.6, 1.6, 0.6, sx * 6.5, 20, std("#c8ccd2", { metalness: 0.8, roughness: 0.3 }), -11.4);
  }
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
  for (const x of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(1.8, 10, 8), skin);
    ear.scale.set(0.5, 1, 0.8);
    ear.position.set(x * 9.2, 0, 0.5);
    head.add(ear);
  }
  const add = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); head.add(m); return m; };
  /** Calotte de cheveux : portion de sphère inclinée vers l'arrière (le front reste dégagé). */
  const calotte = (r: number, part: number, tilt = 0.25) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, Math.PI * part), hairM);
    h.scale.set(0.95, 1.08, 1);
    h.rotation.x = tilt;
    head.add(h);
    return h;
  };
  // Un couvre-chef aplatit les coupes hautes.
  const hatted = tete.style !== undefined && tete.style !== "bandeau" && tete.style !== "audio";
  let style = coupe.style ?? "courte";
  if (hatted && ["afro", "iroquoise", "brosse", "chignon", "pics", "boucles"].includes(style)) style = "courte";
  switch (style) {
    case "chauve": break;
    case "rase": calotte(10.12, 0.48, 0.3); break;
    case "degrade": calotte(10.3, 0.42, 0.2); calotte(10.15, 0.55, 0.3); break;
    case "frange": {
      calotte(10.4, 0.52);
      const f = add(new THREE.Mesh(new THREE.BoxGeometry(13, 3.4, 3), hairM), 0, 6.6, -7.6);
      f.rotation.x = 0.5;
      break;
    }
    case "brosse": calotte(10.4, 0.5); add(new THREE.Mesh(new THREE.BoxGeometry(14, 5, 14), hairM), 0, 9.5, 0.5); break;
    case "mi-longue":
    case "longue": {
      calotte(10.5, 0.55);
      const h = style === "longue" ? 22 : 12;
      const back = new THREE.Mesh(new THREE.CylinderGeometry(10, 10.8, h, 24, 1, true, -Math.PI * 0.62, Math.PI * 1.24), std(I("cheveux").color!, { roughness: 0.9, side: THREE.DoubleSide }));
      back.scale.set(0.95, 1, 1);
      add(back, 0, 3 - h / 2, 0.5);
      break;
    }
    case "queue": {
      calotte(10.4, 0.52);
      add(new THREE.Mesh(new THREE.SphereGeometry(2, 10, 8), hairM), 0, 3, 10.3);
      const tail = add(new THREE.Mesh(new THREE.CapsuleGeometry(2.2, 10, 6, 10), hairM), 0, -3, 12);
      tail.rotation.x = 0.35;
      break;
    }
    case "chignon": calotte(10.4, 0.52); add(new THREE.Mesh(new THREE.SphereGeometry(4.6, 16, 12), hairM), 0, 8, 7.5); break;
    case "boucles": {
      calotte(10.3, 0.5);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2, up = i % 2 ? 0.55 : 0.95;
        const v = new THREE.Vector3(Math.cos(a) * Math.sin(up), Math.cos(up), Math.sin(a) * Math.sin(up)).multiplyScalar(10.4);
        if (v.z < -5 && v.y < 6) continue; // dégage le visage
        add(new THREE.Mesh(new THREE.SphereGeometry(3, 10, 8), hairM), v.x, v.y + 1.5, v.z + 0.5);
      }
      break;
    }
    case "afro": {
      const a = new THREE.Mesh(new THREE.SphereGeometry(14.5, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), hairM);
      a.rotation.x = 0.55;
      add(a, 0, 2.5, 2);
      break;
    }
    case "iroquoise": {
      calotte(10.12, 0.48, 0.3);
      for (let i = 0; i < 6; i++) {
        const sp = add(new THREE.Mesh(new THREE.ConeGeometry(1.8, 7, 4), hairM), 0, 10.5 - Math.abs(i - 2) * 0.6, -6 + i * 3.4);
        sp.rotation.x = -0.25 + i * 0.12;
      }
      break;
    }
    case "pics": {
      calotte(10.3, 0.5);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, up = i % 2 ? 0.45 : 0.9;
        const dir = new THREE.Vector3(Math.cos(a) * Math.sin(up), Math.cos(up), Math.sin(a) * Math.sin(up));
        if (dir.z < -0.6 && dir.y < 0.6) continue;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(1.6, 8, 6), hairM);
        sp.position.copy(dir.clone().multiplyScalar(12));
        sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        head.add(sp);
      }
      break;
    }
    default: calotte(10.4, 0.52);
  }

  // Les yeux, regard vers la plaque (vers −z), le nez, la bouche.
  for (const x of [-3.4, 3.4]) add(new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 10), std("#0f0f10", { roughness: 0.2 })), x, 1.5, -9.2);
  for (const x of [-3.4, 3.4]) {
    const brow = add(new THREE.Mesh(new THREE.BoxGeometry(3, 0.7, 0.8), hairM), x, 4.4, -9.1);
    brow.rotation.z = x > 0 ? -0.12 : 0.12;
  }
  const beard = visage.style === "barbe" || visage.style === "barbe-longue";
  const mouth = add(new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.45, 6, 14, Math.PI), std("#7a3a2a")), 0, -4.8, beard ? -10 : -9.1);
  mouth.rotation.z = Math.PI;
  const nose = add(new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.5, 10), skin), 0, -1, -10.2);
  nose.rotation.x = -Math.PI / 2;

  // Barbe et moustache.
  const stache = (w: number) => { const m = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.9, w, 4, 8), hairM), 0, -2.9, -9.7); m.rotation.z = Math.PI / 2; return m; };
  switch (visage.style) {
    case "moustache": stache(5); break;
    case "guidon": {
      stache(5);
      for (const s of [-1, 1]) { const c = add(new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.5, 6, 12, Math.PI), hairM), s * 4, -1.6, -9.3); c.rotation.z = s > 0 ? Math.PI : 0; }
      break;
    }
    case "bouc": { const b = add(new THREE.Mesh(new THREE.ConeGeometry(2, 4, 10), hairM), 0, -9.4, -7.4); b.rotation.x = Math.PI + 0.4; break; }
    case "favoris": for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 6, 3), hairM), s * 8.6, -2, -2.5); break;
    case "barbe":
    case "barbe-longue": {
      const b = new THREE.Mesh(new THREE.SphereGeometry(10.5, 24, 12, Math.PI * 0.05, Math.PI * 0.9, Math.PI * 0.55, Math.PI * 0.4), hairM);
      b.rotation.y = Math.PI;
      b.scale.set(0.95, 1.08, 1);
      head.add(b);
      stache(5);
      if (visage.style === "barbe-longue") { const l = add(new THREE.Mesh(new THREE.ConeGeometry(5, 10, 14), hairM), 0, -13, -5.5); l.rotation.x = Math.PI + 0.35; }
      break;
    }
  }

  // Lunettes.
  if (yeux.style) {
    const fm = std(yeux.color!, { metalness: 0.4, roughness: 0.35 });
    const rim = (x: number, square: boolean) => {
      const r = add(new THREE.Mesh(new THREE.TorusGeometry(square ? 3.3 : 3, 0.45, 6, square ? 4 : 20), fm), x, 1.5, -9.8);
      if (square) r.rotation.z = Math.PI / 4;
      return r;
    };
    switch (yeux.style) {
      case "rondes":
      case "carrees":
      case "soleil": {
        for (const x of [-3.6, 3.6]) rim(x, yeux.style === "carrees");
        add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 0.4), fm), 0, 1.8, -9.9);
        if (yeux.style === "soleil") for (const x of [-3.6, 3.6]) add(new THREE.Mesh(new THREE.CircleGeometry(2.8, 20), std("#0b0b0c", { roughness: 0.1, metalness: 0.5 })), x, 1.5, -9.95).rotation.y = Math.PI;
        if (yeux.id === "yeux-protection") for (const s of [-1, 1]) { const b = add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.6, 9), fm), s * 8.8, 1.5, -4.8); b.rotation.y = s * 0.25; }
        break;
      }
      case "loupe": {
        const strap = add(new THREE.Mesh(new THREE.TorusGeometry(10.1, 0.8, 6, 32), fm), 0, 5, 0);
        strap.rotation.x = Math.PI / 2 - 0.15;
        strap.scale.set(0.95, 1, 1);
        const lens = add(new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 3, 16), fm), 3.6, 1.8, -11);
        lens.rotation.x = Math.PI / 2;
        add(new THREE.Mesh(new THREE.CircleGeometry(2.2, 16), std("#bfe3c8", { metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.6 })), 3.6, 1.8, -12.55).rotation.y = Math.PI;
        break;
      }
      case "monocle": {
        rim(3.6, false);
        const chain = add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 9, 4), fm), 5.6, -3, -9);
        chain.rotation.z = 0.35;
        break;
      }
    }
  }

  // Couvre-chef.
  if (tete.style) {
    const hm = std(tete.color!, { roughness: 0.55 });
    const dome = (r: number, part: number, y = 1) => add(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI * part), hm), 0, y, 0);
    switch (tete.style) {
      case "casquette":
      case "envers": {
        dome(10.8, 0.45);
        const v = add(new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.8, 24), hm), 0, 5, tete.style === "envers" ? 9.5 : -9.5);
        v.scale.set(1, 1, 0.65);
        v.rotation.x = tete.style === "envers" ? 0.15 : -0.15;
        add(new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), hm), 0, 11.6, 0);
        break;
      }
      case "bonnet": {
        dome(11, 0.5, 0.5);
        const rim2 = add(new THREE.Mesh(new THREE.TorusGeometry(10.4, 1.6, 8, 28), hm), 0, 3, 0);
        rim2.rotation.x = Math.PI / 2;
        add(new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 10), std("#f2f2f2", { roughness: 1 })), 0, 12.5, 0);
        break;
      }
      case "bandeau": {
        const b = add(new THREE.Mesh(new THREE.TorusGeometry(10, 1.1, 6, 32), hm), 0, 5, 0);
        b.rotation.x = Math.PI / 2 - 0.25;
        b.scale.set(0.95, 1, 1);
        break;
      }
      case "chantier": {
        dome(11.6, 0.5, 1.5);
        const brim = add(new THREE.Mesh(new THREE.CylinderGeometry(13.5, 13.5, 0.7, 32), hm), 0, 3, -0.5);
        brim.scale.set(1, 1, 1.05);
        add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 2, 20), hm), 0, 12, 0);
        break;
      }
      case "audio": {
        const arc = add(new THREE.Mesh(new THREE.TorusGeometry(11, 1, 8, 24, Math.PI), hm), 0, 1, 0);
        for (const s of [-1, 1]) {
          const cup = add(new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 2.6, 18), std(tete.color2 ?? "#ffc700")), s * 10.4, 0, 0);
          cup.rotation.z = Math.PI / 2;
        }
        break;
      }
      case "chapeau": {
        add(new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.6, 9, 24), hm), 0, 11, 0);
        add(new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 0.7, 32), hm), 0, 6.8, 0);
        add(new THREE.Mesh(new THREE.CylinderGeometry(9.7, 9.7, 1.8, 24), std(tete.color2 ?? "#ffc700")), 0, 8, 0);
        break;
      }
      case "couronne": {
        const gold = std(tete.color!, { metalness: 0.9, roughness: 0.25 });
        add(new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.6, 3.2, 24, 1, true), gold), 0, 8, 0).material = std(tete.color!, { metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide });
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          add(new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 6), gold), Math.cos(a) * 9.4, 11.4, Math.sin(a) * 9.4);
        }
        add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), std("#d8322a", { roughness: 0.15 })), 0, 8, -9.8);
        break;
      }
    }
  }
  // Accessoires autour du cou.
  switch (cou.style) {
    case "echarpe": {
      const sc = add(new THREE.Mesh(new THREE.TorusGeometry(5.6, 2.2, 8, 20), std(cou.color!)), 0, -10.5, 0);
      sc.rotation.x = Math.PI / 2;
      for (const [i, y] of [-14, -19].entries()) add(new THREE.Mesh(new THREE.BoxGeometry(3.6, 5, 1.6), std(i ? cou.color2! : cou.color!)), 3, y, -6.5);
      break;
    }
    case "noeud":
      for (const s of [-1, 1]) { const c = add(new THREE.Mesh(new THREE.ConeGeometry(1.8, 3.4, 4), std(cou.color!)), s * 1.7, -12, -5.6); c.rotation.z = s * Math.PI / 2; }
      break;
    case "casque-cou": {
      const arc = add(new THREE.Mesh(new THREE.TorusGeometry(7, 0.9, 6, 20, Math.PI), std(cou.color!)), 0, -12, -1);
      arc.rotation.x = Math.PI / 2;
      arc.rotation.z = Math.PI;
      for (const s of [-1, 1]) { const cup = add(new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 2.2, 16), std(cou.color2!)), s * 6.8, -12.5, -2); cup.rotation.x = 0.8; }
      break;
    }
    case "medaille": {
      const gold = std(cou.color!, { metalness: 0.9, roughness: 0.25 });
      const rib = add(new THREE.Mesh(new THREE.TorusGeometry(6, 0.5, 6, 20, Math.PI), std("#ffc700")), 0, -12, -2);
      rib.rotation.x = -Math.PI / 2 + 0.6;
      rib.rotation.z = Math.PI;
      const m = add(new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.6, 20), gold), 0, -20, -7.4);
      m.rotation.x = Math.PI / 2 - 0.2;
      break;
    }
  }
  torso.add(head);

  // Les bras : épaule fixe sur le buste, main qui va chercher la plaque.
  const arms: Character["arms"] = [];
  for (const side of [-1, 1]) {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.2, 1, 12), shirt);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(3, 2.6, 1, 12), longSleeves ? shirt : skin);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(3.3, 12, 10), longSleeves ? shirt : skin);
    upper.add(elbow);
    elbow.position.y = 0.5;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(3.4, 14, 10), skin);
    upper.castShadow = fore.castShadow = hand.castShadow = true;
    root.add(upper, fore, hand);
    const rest = restHand(side);
    arms.push({ shoulder: new THREE.Vector3(side * 17, HIP + 39, BODY_Z), upper, fore, hand, elbowOut: side, target: rest.clone(), cur: rest.clone() });
  }

  const tag = nameTag(name, sub);
  tag.position.set(0, HIP + 92, BODY_Z);
  tag.visible = !!name;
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
        goal = inTorso(9, 45 + Math.sin(t * 1.6) * 0.4, -6);
        elbow = new THREE.Vector3(12, sh.y + 4, sh.z - 8);
      } else {
        // L'autre main sur la hanche, le coude bien sorti : la pose.
        goal = new THREE.Vector3(-15, HIP + 1, BODY_Z - 4);
        elbow = sh.clone().lerp(goal, 0.5).add(new THREE.Vector3(-15, -2, -4));
      }
    } else if (mood === "won") goal = new THREE.Vector3(a.elbowOut * 24, HIP + 74 + Math.sin(t * 6 + i) * 3, BODY_Z - 6);
    else if (mood === "stand") goal = new THREE.Vector3(a.elbowOut * 19, HIP - 8 + Math.sin(t * 1.6 + i) * 0.6, BODY_Z - 1);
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
  });
  // La tête regarde la main droite, ou l'adversaire (le joueur) quand le match est fini.
  const hp = new THREE.Vector3(0, 53, 0).applyEuler(c.torso.rotation).add(c.torso.position);
  const look = mood === "couche" ? hp.clone().add(new THREE.Vector3(0, 0, -200)) : mood === "won" || mood === "idle" || mood === "stand" ? new THREE.Vector3(0, 30, -200) : c.arms[worker].cur;
  const d = look.clone().sub(hp);
  const yaw = Math.atan2(-d.x, -d.z);
  const pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
  c.head.rotation.y += (yaw - c.head.rotation.y) * 0.1;
  const wantX = Math.max(-0.38, Math.min(0.3, pitch - c.torso.rotation.x)) - (mood === "lost" ? 0.4 : 0);
  c.head.rotation.x += (wantX - c.head.rotation.x) * 0.1;
  c.tag.position.y = 78 + Math.sin(t * 2) * 0.6;
}
