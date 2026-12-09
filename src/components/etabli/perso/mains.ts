/**
 * Les mains : gants, montre, bracelets. La main suit l'avant-bras (animate lui donne son orientation) : son axe +y
 * va du coude vers les doigts, le poignet est donc vers −y.
 */
import * as THREE from "three";
import type { Item } from "@/content/boutique";
import { glow, metal, std } from "./corps";

export const HAND_R = 3.4;

export function dressHand(hand: THREE.Mesh, side: number, skin: THREE.Material, gants: Item, poignet: Item) {
  const gG = new THREE.Group();
  gG.name = "slot-mains";
  hand.add(gG);
  const gs = gants.style;
  if (gs && gs !== "mitaines") {
    const gm = std(gants.color!, { roughness: gs === "dore" ? 0.25 : gs === "nitrile" ? 0.35 : 0.75, metalness: gs === "dore" ? 0.8 : 0 });
    // Le gant enveloppe la main (un peu plus large) et remonte sur le poignet.
    const glove = new THREE.Mesh(new THREE.SphereGeometry(HAND_R + 0.35, 14, 10), gm);
    glove.scale.set(1, 1.12, 1);
    gG.add(glove);
    const cuffLen = gs === "isolant" ? 9 : gs === "soudeur" ? 8 : gs === "travail" ? 3.6 : gs === "dore" ? 4.5 : 1.6;
    const flare = gs === "isolant" || gs === "soudeur" ? 1.2 : 0.3;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6 + flare, cuffLen, 16, 1, true), std(gants.color2 ?? gants.color!, { roughness: 0.75, side: THREE.DoubleSide }));
    cuff.position.y = -HAND_R + 0.6 - cuffLen / 2;
    gG.add(cuff);
    if (gs === "isolant") {
      // La bande de la classe d'isolement, près du bord.
      const band = new THREE.Mesh(new THREE.CylinderGeometry(3.6 + flare * 0.95 + 0.05, 3.6 + flare * 0.85 + 0.05, 1.2, 16, 1, true), std(gants.color2 ?? "#1a1a1c"));
      band.position.y = cuff.position.y - cuffLen / 2 + 1.4;
      gG.add(band);
      (cuff.material as THREE.MeshStandardMaterial).color.set(gants.color!);
    }
  } else if (gs === "mitaines") {
    // Mitaines : la paume couverte, les doigts nus.
    const m = new THREE.Mesh(new THREE.SphereGeometry(HAND_R + 0.3, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), std(gants.color!, { roughness: 0.9, side: THREE.DoubleSide }));
    gG.add(m);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 2.4, 14, 1, true), std(gants.color2 ?? gants.color!, { roughness: 0.9, side: THREE.DoubleSide }));
    cuff.position.y = -HAND_R;
    gG.add(cuff);
  }
  hand.material = skin;

  const pG = new THREE.Group();
  pG.name = "slot-poignet";
  hand.add(pG);
  const ps = poignet.style;
  if (!ps) return;
  const wristY = -HAND_R - (gs === "isolant" || gs === "soudeur" ? 9.6 : 1.8);
  const rad = gs && gs !== "nitrile" ? 4.1 : 3.3;
  const band = (r: number, tube: number, m: THREE.Material, dy = 0) => {
    const b = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 24), m);
    b.rotation.x = Math.PI / 2;
    b.position.y = wristY + dy;
    pG.add(b);
    return b;
  };
  const c1 = poignet.color!, c2 = poignet.color2 ?? "#1a1a1c";
  // Montres et bracelet antistatique au poignet gauche ; les autres bracelets aux deux.
  const left = side < 0;
  switch (ps) {
    case "montre":
    case "connectee": {
      if (!left) return;
      band(rad, 0.6, std(c2, { roughness: 0.6 }));
      const dial = ps === "montre" ? new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.9, 20), metal(c1, 0.25)) : new THREE.Mesh(new THREE.BoxGeometry(3, 0.9, 3.4), std("#141416", { roughness: 0.3 }));
      dial.position.set(0, wristY, -rad - 0.3);
      dial.rotation.x = Math.PI / 2;
      pG.add(dial);
      const face = ps === "montre" ? new THREE.Mesh(new THREE.CircleGeometry(1.4, 20), std("#f2f1ec")) : new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.8), glow(c1, 1.3));
      face.position.set(0, wristY, -rad - 0.78);
      face.rotation.y = Math.PI;
      pG.add(face);
      // Et de l'autre côté, pour qu'on la voie quelle que soit la rotation de l'avant-bras.
      const face2 = face.clone();
      face2.position.z = rad + 0.78;
      face2.rotation.y = 0;
      const dial2 = dial.clone();
      dial2.position.z = rad + 0.3;
      pG.add(dial2, face2);
      break;
    }
    case "antistatique": {
      if (!left) return;
      band(rad, 0.75, std(c1, { roughness: 0.8 }));
      const snap = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.8, 12), metal("#c8ccd2"));
      snap.position.set(rad + 0.6, wristY, 0);
      snap.rotation.z = Math.PI / 2;
      pG.add(snap);
      // Le cordon spiralé, qui pend vers la masse.
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 60; k++) { const a = k * 0.6; pts.push(new THREE.Vector3(rad + 1.4 + Math.cos(a) * 0.7, wristY - k * 0.14, Math.sin(a) * 0.7)); }
      pG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.18, 4), std(c2, { roughness: 0.5 })));
      break;
    }
    case "cuivre": band(rad, 0.4, metal(c1, 0.3)); band(rad, 0.4, metal(c1, 0.3), -1.2); break;
    case "cloute": {
      band(rad, 0.9, std(c2, { roughness: 0.6 }));
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.2, 6), metal(c1)); sp.position.set(Math.cos(a) * (rad + 1.1), wristY, Math.sin(a) * (rad + 1.1)); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a), 0, Math.sin(a))); pG.add(sp); }
      break;
    }
    case "led": band(rad, 0.6, glow(c1, 1.4)); break;
    case "perles": for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 6), std(k % 2 ? c1 : c2, { roughness: 0.3 })); b.position.set(Math.cos(a) * rad, wristY, Math.sin(a) * rad); pG.add(b); } break;
    case "dore": band(rad, 0.7, metal(c1, 0.2)); break;
  }
}
