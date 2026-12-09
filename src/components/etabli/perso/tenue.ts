/**
 * Le corps habillé : bassin, jambes et chaussures, ceinture, buste et vêtement, puis ce qui se porte au cou, sur la
 * poitrine et dans le dos. Chaque pièce suit la surface du buste (corps.ts) : rien ne s'y enfonce.
 */
import * as THREE from "three";
import type { Item } from "@/content/boutique";
import { HEAD_Y, HY, NECK, neckY, R, SHOULDER, SX, SZ, TORSO_TOP, torsoRad, decal, glow, metal, orient, phiOfX, std, torsoGeometry, torsoN, torsoPatch, torsoPt, torsoRing, torsoTube } from "./corps";
import type { Fx } from "./fx";

/** Repères du personnage dans son repère local : bassin, profondeur du corps, sol. */
export const FLOOR = -95;
export const HIP = 4;
export const BODY_Z = 86;

export interface BodyItems { haut: Item; pantalon: Item; ceinture: Item; chaussures: Item; cou: Item; poitrine: Item; dos: Item; epaule: Item; aura: Item }

/** Une texture dessinée (logo, carreaux) ; null hors navigateur (tests), la pièce garde alors sa couleur unie. */
export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const c = cv.getContext("2d");
  if (!c) return null;
  draw(c);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
/** Un texte ou un symbole centré sur fond transparent (ou coloré). */
export const textTex = (txt: string, color: string, bg?: string, font = "bold 150px sans-serif") => canvasTex(256, 256, (c) => {
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, 256, 256); }
  c.fillStyle = color; c.font = font; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(txt, 128, 136);
});
const darker = (c: string, k = 0.72) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
const UP = new THREE.Vector3(0, 1, 0);
const along = <T extends THREE.Mesh>(m: T, a: THREE.Vector3, b: THREE.Vector3): T => {
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  return m;
};
const eyesOn = (g: THREE.Object3D, x: number, y: number, z: number, gap = 0.8, r = 0.38, m: THREE.Material = std("#0f0f10", { roughness: 0.2 })) => {
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), m); e.position.set(x + s * gap, y, z); g.add(e); }
};

export function buildBody(it: BodyItems, skin: THREE.Material) {
  const root = new THREE.Group();
  const fx: Fx[] = [];
  const slot = (parent: THREE.Object3D, name: string) => { const g = new THREE.Group(); g.name = `slot-${name}`; parent.add(g); return g; };
  const { haut, pantalon: pant, ceinture: belt, chaussures: feet } = it;
  const hs = haut.style ?? "tshirt";

  // ── Jambes, du bassin (y = HIP) jusqu'au sol (y = FLOOR) ──
  const legsG = slot(root, "pantalon");
  const combi = hs === "combinaison";
  const pants = std(combi ? haut.color! : pant.color!, { roughness: 0.85 });
  const pantStyle = combi ? "droit" : pant.style ?? "droit";
  const accent = pant.color2 ? std(pant.color2, { roughness: 0.6 }) : null;
  // Le bassin : les hanches, puis l'assise qui s'arrondit à peine entre les cuisses.
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(11.2, 10.8, 9, 28), pants);
  hips.scale.set(1.22, 1, 0.8);
  hips.position.set(0, HIP - 1.5, BODY_Z);
  const seat = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), pants);
  seat.scale.set(10.8 * 1.22, 4.5, 10.8 * 0.8);
  seat.position.set(0, HIP - 6, BODY_Z);
  legsG.add(hips, seat);
  /** Un volume de révolution le long de la jambe : prof = [rayon, y absolu], du bas vers le haut. */
  const lathe = (prof: [number, number][], m: THREE.Material, x: number) => {
    const y0 = prof[0][1];
    const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y - y0)), 18);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y0, BODY_Z);
    mesh.castShadow = true;
    legsG.add(mesh);
    return mesh;
  };
  const KNEE = (HIP + FLOOR) / 2 + 2;
  const add3 = (g: THREE.Object3D, m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  const shoesG = slot(root, "chaussures");
  const shoe = std(feet.color!, { roughness: feet.style === "ville" ? 0.3 : 0.6 });
  const shoe2 = std(feet.color2 ?? "#3a3a40", { roughness: 0.8 });
  let soleM: THREE.Material = shoe2;
  for (const side of [-1, 1]) {
    const x = side * 7.5;
    const short = pantStyle === "short";
    const skirt = pantStyle === "jupe";
    const bareLeg = short || skirt;
    // La cuisse (galbée, plus large en haut), le genou, puis le mollet qui s'affine jusqu'à la cheville.
    if (skirt) lathe([[4.2, KNEE], [4.7, KNEE + 10], [5.6, KNEE + 30], [6.0, HIP - 1]], skin, x);
    else lathe([[4.9, KNEE], [5.3, KNEE + 12], [6.0, KNEE + 32], [6.5, HIP - 1]], pants, x);
    add3(legsG, new THREE.Mesh(new THREE.SphereGeometry(bareLeg ? 4.25 : 4.95, 14, 10), bareLeg ? skin : pants), x, KNEE, BODY_Z);
    if (short) {
      lathe([[4.3, KNEE], [4.75, KNEE + 6], [5.2, KNEE + 11]], skin, x);
      // L'ourlet du short.
      add3(legsG, new THREE.Mesh(new THREE.CylinderGeometry(6.3, 6.6, 2, 18, 1, true), pants), x, KNEE + 11.5, BODY_Z);
    }
    if (bareLeg) lathe([[2.5, FLOOR + 5], [2.8, FLOOR + 12], [3.9, KNEE - 18], [4.4, KNEE - 9], [4.1, KNEE]], skin, x);
    else lathe([[4.4, FLOOR + 5], [4.55, (FLOOR + KNEE) / 2], [4.9, KNEE]], pants, x);
    if (pantStyle === "cargo") {
      add3(legsG, new THREE.Mesh(new THREE.BoxGeometry(2.4, 11, 9), pants), x + side * 5.2, (HIP + KNEE) / 2 - 4, BODY_Z);
      if (accent) add3(legsG, new THREE.Mesh(new THREE.BoxGeometry(7, 7, 1.2), accent), x, KNEE, BODY_Z - 4.4);
    }
    if (pantStyle === "survet" && accent) add3(legsG, new THREE.Mesh(new THREE.BoxGeometry(0.8, HIP - FLOOR - 8, 1.6), accent), x + side * 5.1, (HIP + FLOOR + 8) / 2, BODY_Z);
    if (pantStyle === "droit" && accent && pant.id.includes("jean")) add3(legsG, new THREE.Mesh(new THREE.BoxGeometry(0.4, HIP - FLOOR - 10, 0.4), accent), x + side * 4.6, (HIP + FLOOR + 10) / 2, BODY_Z - 1.5);
    // Chaussures.
    const fx2 = x, fz = BODY_Z - 3;
    if (feet.style === "botte" || feet.style === "montante") {
      const tall = feet.style === "botte" ? 26 : 12;
      add3(shoesG, new THREE.Mesh(new THREE.CylinderGeometry(4.9, 4.7, tall, 16), shoe), fx2, FLOOR + tall / 2 + 2, BODY_Z);
      if (feet.style === "botte") add3(shoesG, new THREE.Mesh(new THREE.CylinderGeometry(5.3, 5.3, 1.6, 14), shoe2), fx2, FLOOR + tall + 1.6, BODY_Z);
      else for (let k = 0; k < 3; k++) add3(shoesG, new THREE.Mesh(new THREE.BoxGeometry(5, 0.5, 0.5), shoe2), fx2, FLOOR + 6 + k * 3, BODY_Z - 5);
    }
    // La chaussure : un dessus galbé (plus haut au cou-de-pied, effilé vers la pointe) sur une semelle ovale.
    const low = feet.style === "ville" ? 4.6 : 6;
    const upperG = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const up = upperG.getAttribute("position");
    for (let i = 0; i < up.count; i++) {
      const vx = up.getX(i), vy = up.getY(i), vz = up.getZ(i);
      const front = Math.max(0, -vz); // 1 à la pointe
      up.setXYZ(i, vx * 4.4 * (1 - 0.12 * front), vy * low * (1 - 0.45 * front), vz * 9.4);
    }
    upperG.computeVertexNormals();
    add3(shoesG, new THREE.Mesh(upperG, shoe), fx2, FLOOR + 1.5, fz - 1.4);
    if (feet.style === "securite") {
      const toe = add3(shoesG, new THREE.Mesh(new THREE.SphereGeometry(3.9, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), std(feet.color2!, { metalness: 0.5, roughness: 0.4 })), fx2, FLOOR + 1.5, fz - 7.2);
      toe.scale.set(1.05, 0.85, 0.95);
    }
    const sole = add3(shoesG, new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.6, 28), feet.style === "basket" ? std(feet.color2 ?? "#e8e6e0", { roughness: 0.7 }) : shoe2), fx2, FLOOR + 0.8, fz - 1.4);
    sole.scale.set(4.7, 1, 9.8);
    soleM = sole.material as THREE.Material;
    if (feet.style === "basket") for (const sx of [-1, 1]) add3(shoesG, new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.1, 5.5), shoe2), fx2 + sx * 4.15, FLOOR + 3.2, fz - 1);
  }
  if (pantStyle === "jupe") {
    // La jupe : un tronc de cône du bassin aux genoux, plissé si color2.
    // Assez profonde pour couvrir les fesses du vrai modèle (le bassin est en arrière du centre du buste).
    const SKZ = 0.98, SKDZ = 2;
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 19.5, 34, 28, 1, true), std(pant.color!, { roughness: 0.85, side: THREE.DoubleSide, flatShading: !!pant.color2 }));
    sk.scale.set(1, 1, SKZ);
    add3(legsG, sk, 0, HIP - 14, BODY_Z + SKDZ).userData.keep = true;
    if (pant.color2) add3(legsG, (() => { const h = new THREE.Mesh(new THREE.CylinderGeometry(19.6, 19.6, 1.6, 28, 1, true), std(pant.color2!, { side: THREE.DoubleSide })); h.scale.set(1, 1, SKZ); return h; })(), 0, HIP - 30.5, BODY_Z + SKDZ).userData.keep = true;
  }
  legsG.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });

  // ── La ceinture, à la taille ──
  const beltG = slot(root, "ceinture");
  if (belt.style && !combi && pantStyle !== "salopette") {
    const bm = std(belt.color!, { roughness: 0.6, ...(belt.style === "champion" ? { metalness: 0.8, roughness: 0.3 } : {}) });
    const met = metal(belt.color2 ?? "#9a9aa0");
    const parts: THREE.Mesh[] = [];
    const ring = (r: number, h: number) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28, 1, true), bm); b.scale.set(1.0, 1, 0.82); b.position.set(0, HIP + 1.5, BODY_Z); return b; };
    parts.push(ring(14.8, belt.style === "champion" ? 4.5 : 2.6));
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(belt.style === "champion" ? 11 : 4, belt.style === "champion" ? 8 : 3.2, 1), belt.style === "champion" ? metal("#e0b43a", 0.2) : met);
    buckle.position.set(0, HIP + 1.5, BODY_Z - 12.4);
    parts.push(buckle);
    if (belt.style === "rayee") for (let k = -4; k <= 4; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.7, 0.4), met); st.position.set(k * 2.8, HIP + 1.5, BODY_Z - 12.1 + Math.abs(k) * 0.25); st.rotation.z = 0.5; parts.push(st); }
    if (belt.style === "cloutee") for (let k = -5; k <= 5; k++) { if (!k) continue; const c = new THREE.Mesh(new THREE.SphereGeometry(0.55, 6, 5), met); c.position.set(k * 2.2, HIP + 1.5, BODY_Z - 12.1 + Math.abs(k) * 0.22); parts.push(c); }
    if (belt.style === "etui") { const box = new THREE.Mesh(new THREE.BoxGeometry(6, 10, 4), std(belt.color2!, { roughness: 0.5 })); box.position.set(15.5, HIP - 3, BODY_Z - 4); parts.push(box); }
    if (belt.style === "outils") for (const side of [-1, 1]) {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(7, 10, 5), bm);
      pouch.position.set(side * 15.5, HIP - 4, BODY_Z - 3);
      parts.push(pouch);
      for (const dz of [-1.2, 1.2]) { const tool = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 6, 6), met); tool.position.set(side * 15.5 + dz, HIP + 3, BODY_Z - 3); parts.push(tool); }
    }
    if (belt.style === "harnais") for (const side of [-1, 1]) { const leg = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.8, 6, 20), bm); leg.rotation.x = Math.PI / 2; leg.position.set(side * 7.5, HIP - 10, BODY_Z); parts.push(leg); }
    if (belt.style === "led") for (let k = -6; k <= 6; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 5), glow(belt.color2 ?? "#ffc700", 1.4)); const a = k * 0.2; l.position.set(Math.sin(a) * 14.9, HIP + 1.5, BODY_Z - Math.cos(a) * 12.25); parts.push(l); }
    for (const m of parts) { m.castShadow = true; beltG.add(m); }
  }

  // ── Le buste, penché vers la plaque. Le devant regarde −z ──
  const torso = new THREE.Group();
  torso.position.set(0, HIP, BODY_Z);
  root.add(torso);
  const hautG = slot(torso, "haut");
  const OUTER = new Set(["blouse", "gilet", "veste", "doudoune", "tablier"]);
  const outer = OUTER.has(hs);
  // Sous une veste, une blouse ou un tablier : le haut de dessous (color2).
  const innerColor = outer ? (hs === "gilet" ? "#2e2e33" : haut.color2 ?? "#2e2e33") : haut.color!;
  let tex: THREE.Texture | null = null;
  if (hs === "carreaux") tex = canvasTex(128, 128, (c) => {
    c.fillStyle = haut.color!; c.fillRect(0, 0, 128, 128);
    c.fillStyle = haut.color2!; c.globalAlpha = 0.55;
    for (let k = 0; k < 4; k++) { c.fillRect(k * 32, 0, 12, 128); c.fillRect(0, k * 32, 128, 12); }
  });
  if (tex) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 4); }
  const shirt = std(tex ? "#ffffff" : innerColor, { roughness: 0.8, map: tex ?? null });
  const body = new THREE.Mesh(torsoGeometry(), shirt);
  body.userData.base = "shirt";
  body.castShadow = true;
  hautG.add(body);
  const outerM = std(haut.color!, { roughness: haut.id.includes("cuir") ? 0.45 : 0.8, side: THREE.DoubleSide, ...(hs === "gilet" ? { emissive: haut.color!, emissiveIntensity: 0.15 } : {}) });
  const bare = hs === "debardeur";
  const sleeveless = hs === "gilet" || hs === "doudoune" || hs === "tablier";
  const longSleeves = !["tshirt", "logo", "polo", "debardeur", "raye", "gilet", "tablier", "maillot"].includes(hs);
  const sleeveM = bare ? skin : outer && !sleeveless ? std(haut.color!, { roughness: 0.8 }) : shirt;
  const sleeves = { upper: sleeveM, fore: longSleeves ? sleeveM : skin };
  // Les épaules.
  for (const s of [-1, 1]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(SHOULDER.r, 16, 12), bare ? skin : sleeveM);
    sh.position.set(s * SHOULDER.x, SHOULDER.y, 0);
    sh.userData.base = true;
    sh.scale.set(0.92, 0.95, 0.88);
    sh.castShadow = true;
    hautG.add(sh);
  }
  // Le cou.
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(NECK.r, NECK.r + 0.4, NECK.y1 - NECK.y0, 16), skin);
  neck.position.y = (NECK.y0 + NECK.y1) / 2;
  neck.position.z = NECK.z;
  neck.userData.base = true;
  torso.add(neck);

  const patch = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = hautG) => { const p = new THREE.Mesh(g, m); parent.add(p); return p; };
  const dark = std(darker(innerColor), { roughness: 0.8 });
  const button = (x: number, y: number, off = 0.35, m: THREE.Material = std("#e8e6e0", { roughness: 0.4 }), r = 0.45) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), m);
    b.position.copy(torsoPt(phiOfX(x, y), y, off));
    b.scale.set(1, 1, 0.5);
    orient(b, torsoN(phiOfX(x, y)));
    hautG.add(b);
  };
  const collarRing = (m: THREE.Material, h = 1.2, off = 0.25) => {
    const path: [number, number][] = [];
    for (let k = 0; k < 40; k++) { const phi = (k / 40) * Math.PI * 2; path.push([phi, neckY(phi) - h * 0.3]); }
    const ring = patch(torsoTube(path, off + h * 0.35, h * 0.45, true), m);
    // Sur le vrai modèle, le col est une bande tirée du maillage (perso/mesh.ts).
    ring.userData.base = "collar";
    ring.userData.h = h;
    return ring;
  };
  const hood = (m: THREE.Material) => {
    const h = new THREE.Mesh(new THREE.TorusGeometry(7.2, 2.6, 10, 22), m);
    h.scale.set(1, 1, 0.8);
    h.rotation.x = Math.PI / 2 - 0.55;
    h.position.set(0, 46.5, 5.4);
    hautG.add(h);
  };
  const logo = (txt: string, color: string, x: number, y: number, w: number, back = false) => {
    const t = textTex(txt, color);
    if (!t) return;
    patch(torsoPatch(x, y, w, w, 0.12, { back }), decal("#ffffff", { map: t, transparent: true, roughness: 0.6 }));
  };
  switch (hs) {
    case "tshirt": collarRing(dark); break;
    case "logo": collarRing(dark); logo("Ω", haut.color2 ?? "#ffc700", 0, 30, 11); break;
    case "maillot": collarRing(std(haut.color2!)); patch(torsoRing(17, 1.2, 0.1), std(haut.color2!)); logo("Ω", haut.color2!, 0, 30, 11); logo("10", haut.color2!, 0, 26, 16, true); break;
    case "debardeur": collarRing(dark, 0.8); break;
    case "raye": for (let y = 4; y <= 40; y += 5) patch(torsoRing(y, 2, 0.08), std(haut.color2!, { roughness: 0.8 })); collarRing(dark); break;
    case "polo":
      for (const s of [-1, 1]) { const c = patch(torsoPatch(s * 2.6, 44.2, 4.6, 2.4, 0.5, { width: (v) => 1 - v * 0.4 }), std(haut.color!, { roughness: 0.6, side: THREE.DoubleSide })); c.rotation.z = s * 0.05; }
      for (const y of [41, 38.6]) button(0, y);
      break;
    case "colroule": { const c = new THREE.Mesh(new THREE.CylinderGeometry(NECK.r + 0.9, NECK.r + 1.3, 6, 18), std(haut.color!, { roughness: 0.9 })); c.position.y = 46.5; hautG.add(c); break; }
    case "sweat":
      hood(shirt);
      patch(torsoPatch(0, 9, 14, 8, 0.25), dark);
      for (const s of [-1, 1]) along(hautG.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 7, 4), std("#e8e6e0"))).children.at(-1) as THREE.Mesh, torsoPt(phiOfX(s * 2.2, 43), 43, 0.4), torsoPt(phiOfX(s * 2.4, 36), 36, 0.4));
      break;
    case "zip":
      hood(shirt);
      patch(torsoPatch(0, 22, 0.9, 44, 0.18, { nx: 1 }), metal(haut.color2 ?? "#c8ccd2"));
      for (const s of [-1, 1]) patch(torsoPatch(s * 7, 9, 6, 7, 0.22), dark);
      break;
    case "chemise":
    case "carreaux":
      for (const s of [-1, 1]) patch(torsoPatch(s * 2.8, 44.4, 5, 3, 0.55, { width: (v) => 0.5 + v * 0.6 }), std(tex ? haut.color! : innerColor, { roughness: 0.6, side: THREE.DoubleSide }));
      for (const y of [40, 34, 28, 22, 16, 10]) button(0, y);
      patch(torsoPatch(5.5, 31, 5, 5, 0.22), tex ? std(haut.color!) : dark);
      break;
    case "combinaison":
      patch(torsoPatch(0, 22, 0.9, 44, 0.18, { nx: 1 }), metal("#c8ccd2"));
      patch(torsoPatch(-6, 31, 6, 5.5, 0.22), dark);
      patch(torsoRing(1.5, 2.4, 0.25), dark);
      break;
  }
  // Les couches du dessus, ouvertes sur le devant.
  if (outer) {
    const lowEnd = hs === "blouse" ? -26 : hs === "veste" ? -6 : hs === "tablier" ? -30 : -1;
    if (hs === "tablier") {
      // Le tablier de soudeur : un pan de cuir sur le devant, une sangle derrière le cou.
      const apron = patch(torsoPatch(0, (38 + lowEnd) / 2, 21, 38 - lowEnd, 0.6, { width: (v) => (v > 0.75 ? 1 - (v - 0.75) * 1.9 : 1), nx: 8, ny: 16 }), outerM);
      apron.geometry.userData.band = { off: 0.6, y0: lowEnd, y1: 38, phiGap: 0, front: 0.95 };
      for (const s of [-1, 1]) patch(torsoTube([[s * 0.42, 38], [s * 0.6, 43.5], [s * 1.7, 45.6], [s * 2.6, 45.6], [s * Math.PI * 0.98, 45.6]], 0.7, 0.45), std(haut.color2 ?? "#1a1a1c"));
    } else {
      const gap = hs === "doudoune" ? 0.1 : hs === "gilet" ? 0.55 : 0.75;
      const off = hs === "doudoune" ? 1.5 : 0.8;
      const shell = new THREE.Mesh(torsoGeometry(off, lowEnd, 44.2, gap), outerM);
      shell.castShadow = true;
      hautG.add(shell);
      // Les revers du col.
      if (hs === "veste" || hs === "blouse") for (const s of [-1, 1]) {
        const lap = patch(torsoPatch(s * 4.2, 36.5, 4, 14, off + 0.25, { width: (v) => 0.3 + v * 0.9 }), std(hs === "veste" ? darker(haut.color!, 0.85) : "#dcdbd5", { side: THREE.DoubleSide, roughness: 0.6 }));
        lap.rotation.z = 0;
      }
      if (hs === "blouse") {
        patch(torsoPatch(7.5, 30, 5, 5.5, off + 0.15), std("#dcdbd5"));
        const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 5, 6), std("#ffc700"));
        pen.position.copy(torsoPt(phiOfX(6.6, 33.5, off), 33.5, off + 0.6));
        hautG.add(pen);
      }
      if (hs === "gilet") for (const y of [16, 24]) patch(torsoGeometry(off + 0.05, y - 0.9, y + 0.9, gap), metal(haut.color2 ?? "#c8ccd2", 0.25));
      if (hs === "doudoune") {
        for (const y of [4, 12, 20, 28, 36]) patch(torsoGeometry(off + 0.45, y - 1.4, y + 1.4, gap), std(haut.color!, { roughness: 0.5, side: THREE.DoubleSide }));
        patch(torsoPatch(0, 21.5, 0.7, 43, off + 0.5, { nx: 1 }), metal(haut.color2 ?? "#c8ccd2"));
      }
    }
  }

  // ── Au cou ──
  const couG = slot(torso, "cou");
  const cs = it.cou.style;
  const neckLoop = (y: number, off: number, r: number, m: THREE.Material, dip = 0) => {
    const path: [number, number][] = [];
    for (let k = 0; k <= 24; k++) { const phi = (k / 24) * Math.PI * 2 - Math.PI; path.push([phi, y - dip * ((Math.cos(phi) + 1) / 2) ** 2]); }
    const m2 = new THREE.Mesh(torsoTube(path, off, r, true), m);
    couG.add(m2);
    return m2;
  };
  if (cs) {
    const c1 = std(it.cou.color!, { roughness: 0.6 }), c2 = std(it.cou.color2 ?? it.cou.color!, { roughness: 0.6 });
    switch (cs) {
      case "echarpe": {
        neckLoop(44.8, 1.8, 2.1, c1);
        for (const [i, y] of [37, 30].entries()) couG.add(new THREE.Mesh(torsoPatch(4.5, y, 4, 7, 2.2 - i * 0.3, { nx: 3, ny: 4 }), i ? c2 : c1));
        break;
      }
      case "noeud": {
        const p = torsoPt(0, 44.2, 1.1);
        for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.8, 3.6, 4), c1); c.position.copy(p).add(new THREE.Vector3(s * 1.9, 0, -0.2)); c.rotation.z = s * Math.PI / 2; couG.add(c); }
        const k = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), c1); k.position.copy(p).add(new THREE.Vector3(0, 0, -0.4)); couG.add(k);
        break;
      }
      case "cravate": {
        const knot = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 1.4), c1);
        knot.position.copy(torsoPt(0, 43.6, 1.0));
        knot.rotation.x = -0.4;
        couG.add(knot);
        couG.add(new THREE.Mesh(torsoPatch(0, 32, 4, 22, 0.45, { width: (v) => (v < 0.1 ? 0.15 + v * 8.5 : 1 - (v - 0.1) * 0.5), nx: 4, ny: 12 }), c1));
        if (it.cou.color2) for (const y of [26, 31, 36]) couG.add(new THREE.Mesh(torsoPatch(0, y, 3.2, 0.9, 0.55, { nx: 2, ny: 1 }), c2));
        break;
      }
      case "casque-cou": {
        couG.add(new THREE.Mesh(torsoTube([[-1.5, 45], [-0.8, 44.6], [0, 44.4], [0.8, 44.6], [1.5, 45]], 2.2, 0.85), c1));
        for (const s of [-1, 1]) {
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 2.2, 16), c2);
          cup.position.copy(torsoPt(s * 0.95, 44, 2.4));
          orient(cup, torsoN(s * 0.95).add(new THREE.Vector3(0, 1.2, 0)), UP);
          couG.add(cup);
        }
        break;
      }
      case "medaille": {
        for (const s of [-1, 1]) couG.add(new THREE.Mesh(torsoTube([[s * 1.6, 45.6], [s * 0.6, 41], [s * 0.18, 33], [s * 0.04, 30]], 0.45, 0.55), std(it.cou.color2 ?? "#ffc700")));
        const m = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.7, 24), metal(it.cou.color!, 0.25));
        m.position.copy(torsoPt(0, 28, 1.0));
        orient(m, torsoN(0), UP);
        couG.add(m);
        const t = textTex("Ω", "#3a2a0a");
        if (t) { const d = new THREE.Mesh(new THREE.CircleGeometry(2.4, 20), decal("#ffffff", { map: t, transparent: true })); d.position.copy(torsoPt(0, 28, 1.4)); orient(d, torsoN(0)); couG.add(d); }
        break;
      }
      case "chaine": neckLoop(45, 0.5, 0.38, metal(it.cou.color!, 0.25), 6); break;
      case "pendentif": {
        neckLoop(45, 0.45, 0.25, metal("#c8ccd2", 0.25), 8);
        const sh = new THREE.Shape([[0.6, 2.2], [-0.9, -0.1], [0.1, -0.1], [-0.5, -2.2], [1, 0.4], [0, 0.4], [0.8, 2.2]].map(([x, y]) => new THREE.Vector2(x, y)));
        const pd = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false }), metal(it.cou.color!, 0.2));
        pd.position.copy(torsoPt(0, 35.6, 0.6));
        pd.rotation.y = Math.PI;
        couG.add(pd);
        break;
      }
      case "ferrite":
        for (let k = 0; k < 12; k++) {
          const phi = (k / 12) * Math.PI * 2;
          const b = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.6, 10), std(it.cou.color!, { roughness: 0.4 }));
          b.position.copy(torsoPt(phi, 45, 1.3));
          b.quaternion.setFromUnitVectors(UP, new THREE.Vector3(Math.cos(phi) * SX, 0, Math.sin(phi) * SZ).normalize());
          couG.add(b);
        }
        neckLoop(45, 1.3, 0.25, std("#1a1a1c"));
        break;
      case "cable": {
        neckLoop(45.2, 1.5, 0.9, c1);
        for (const s of [-1, 1]) {
          couG.add(new THREE.Mesh(torsoTube([[s * 1.0, 45.1], [s * 0.55, 40], [s * 0.42, 33], [s * 0.4, 28]], 1.0, 0.85), c1));
          const plug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4, 2), c2);
          plug.position.copy(torsoPt(s * 0.4, 26, 1.6));
          couG.add(plug);
          for (const dx of [-0.5, 0.5]) { const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 2, 6), metal("#c9a227")); pin.position.copy(plug.position).add(new THREE.Vector3(dx, -2.8, 0)); couG.add(pin); }
        }
        break;
      }
      case "bandana-cou": {
        neckLoop(45.2, 1.0, 1.1, c1);
        couG.add(new THREE.Mesh(torsoPatch(0, 40, 9, 7, 1.0, { width: (v) => Math.max(0.08, v), nx: 6, ny: 6 }), c1));
        break;
      }
    }
  }

  // ── Sur la poitrine (côté gauche du personnage, +x) ──
  const poG = slot(torso, "poitrine");
  const ps = it.poitrine.style;
  const PX = 5.6, PY = 32;
  const onChest = (o: THREE.Object3D, x: number, y: number, off: number) => { o.position.copy(torsoPt(phiOfX(x, y, off), y, off)); orient(o, torsoN(phiOfX(x, y, off))); poG.add(o); return o; };
  const OUT = outer ? (haut.style === "doudoune" ? 2.4 : 1.5) : 0.3;
  if (ps) {
    const pc = it.poitrine.color!, pc2 = it.poitrine.color2 ?? "#1a1a1c";
    const pocket = () => poG.add(new THREE.Mesh(torsoPatch(PX, PY - 1, 5, 5.5, OUT, { nx: 3, ny: 3 }), std(darker(outer ? haut.color! : innerColor, 0.85))));
    switch (ps) {
      case "badge": {
        onChest(new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.6, 20).rotateX(Math.PI / 2), metal(pc, 0.3)), PX, PY + 2, OUT + 0.3);
        const t = textTex("Ω", pc2);
        if (t) onChest(new THREE.Mesh(new THREE.CircleGeometry(1.9, 20), decal("#ffffff", { map: t, transparent: true })), PX, PY + 2, OUT + 0.62);
        break;
      }
      case "pin": {
        const sh = new THREE.Shape([[0.7, 2.6], [-1.1, -0.1], [0.1, -0.1], [-0.6, -2.6], [1.2, 0.5], [0, 0.5], [0.9, 2.6]].map(([x, y]) => new THREE.Vector2(x, y)));
        onChest(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }), glow(pc, 0.4)), PX, PY + 2, OUT + 0.1);
        break;
      }
      case "stylos": {
        pocket();
        [pc, pc2, "#c0392b"].forEach((c, i) => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 5, 6), std(c));
          p.position.copy(torsoPt(phiOfX(PX - 1.4 + i * 1.4, PY + 2.4, OUT), PY + 2.4, OUT + 1.0));
          poG.add(p);
        });
        break;
      }
      case "testeur": {
        pocket();
        const h = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 6, 8), std(pc, { transparent: true, opacity: 0.85 }));
        h.position.copy(torsoPt(phiOfX(PX, PY + 3, OUT), PY + 3, OUT + 0.8));
        poG.add(h);
        const neon = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.4, 6), glow("#ff6a2a", 1.6));
        neon.position.copy(h.position).add(new THREE.Vector3(0, 0.5, 0));
        poG.add(neon);
        const clip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3, 0.3), metal("#c8ccd2"));
        clip.position.copy(torsoPt(phiOfX(PX, PY + 2.6, OUT), PY + 2.6, OUT + 0.15));
        poG.add(clip);
        break;
      }
      case "porte-badge": {
        for (const s of [-1, 1]) poG.add(new THREE.Mesh(torsoTube([[s * 1.4, 45.4], [s * 0.6, 40], [s * 0.15, 31], [s * 0.08, 27.5]], OUT + 0.3, 0.4), std(pc)));
        const card = onChest(new THREE.Mesh(new THREE.BoxGeometry(5, 6.6, 0.4), std("#f2f1ec", { roughness: 0.4 })), 0, 23.5, OUT + 0.6);
        const t = textTex("Ω", pc2, undefined, "bold 120px sans-serif");
        if (t) { const d = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), decal("#ffffff", { map: t, transparent: true })); d.position.set(0, -0.6, 0.22); card.add(d); }
        const band = new THREE.Mesh(new THREE.BoxGeometry(5.02, 1.4, 0.42), std(pc));
        band.position.y = 2.6;
        card.add(band);
        break;
      }
      case "habilitation": {
        const card = onChest(new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.8, 0.35), std(pc, { roughness: 0.4 })), PX, PY + 1, OUT + 0.4);
        const t = textTex("B2V", pc2, undefined, "bold 96px sans-serif");
        if (t) { const d = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), decal("#ffffff", { map: t, transparent: true })); d.position.z = 0.19; card.add(d); }
        const clip = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 0.5), metal("#c8ccd2"));
        clip.position.y = 2.2;
        card.add(clip);
        break;
      }
      case "etiquette": {
        const card = onChest(new THREE.Mesh(new THREE.BoxGeometry(7, 2.6, 0.3), std(pc, { roughness: 0.4 })), PX, PY + 2, OUT + 0.3);
        const t = textTex("OHMNIA", pc2, undefined, "bold 58px sans-serif");
        if (t) { const d = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), decal("#ffffff", { map: t, transparent: true })); d.position.z = 0.16; card.add(d); }
        break;
      }
      case "insigne": {
        const sh = new THREE.Shape();
        for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 1.2 : 2.8; if (k) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
        onChest(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 1 }), metal(pc, 0.2)), PX, PY + 2, OUT + 0.5);
        break;
      }
    }
  }

  // ── Dans le dos ──
  const dosG = slot(torso, "dos");
  const ds = it.dos.style;
  const backZ = (y: number, off = 0) => torsoRad(Math.PI, y) + off;
  const BOUT = outer ? (haut.style === "doudoune" ? 2.4 : 1.4) : 0.2;
  if (ds) {
    const dc = std(it.dos.color!, { roughness: 0.6 }), dc2 = std(it.dos.color2 ?? "#1a1a1c", { roughness: 0.6 });
    const straps = (m: THREE.Material) => {
      for (const s of [-1, 1]) dosG.add(new THREE.Mesh(torsoTube([[s * (Math.PI - 0.5), 36], [s * (Math.PI - 0.55), 41.5], [s * 2.1, 44.6], [s * 1.0, 44.4], [s * 0.5, 40], [s * 0.5, 30], [s * 0.62, 20], [s * 1.25, 15], [s * (Math.PI - 0.7), 14]], BOUT + 0.6, 0.85), m));
    };
    const pack = (w: number, h: number, d: number, y: number, m: THREE.Material) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 2, 2, 2), m);
      b.position.set(0, y, backZ(y, BOUT) + d / 2 + 0.3);
      b.castShadow = true;
      dosG.add(b);
      return b;
    };
    switch (ds) {
      case "sac": {
        straps(dc2);
        const b = pack(16, 18, 6.5, 25, dc);
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(11, 7, 2), dc2);
        pocket.position.copy(b.position).add(new THREE.Vector3(0, -4, 4));
        dosG.add(pocket);
        const top = new THREE.Mesh(new THREE.CapsuleGeometry(3.25, 9.5, 4, 10), dc);
        top.rotation.z = Math.PI / 2;
        top.position.copy(b.position).add(new THREE.Vector3(0, 9, 0));
        dosG.add(top);
        break;
      }
      case "enrouleur": {
        straps(std("#1a1a1c"));
        const y = 26, z = backZ(y, BOUT) + 6.5;
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 11, 24), dc2);
        drum.rotation.z = Math.PI / 2;
        drum.position.set(0, y, z);
        dosG.add(drum);
        for (let k = -4; k <= 4; k++) { const w = new THREE.Mesh(new THREE.TorusGeometry(6.3, 0.62, 6, 24), dc); w.rotation.y = Math.PI / 2; w.position.set(k * 1.2, y, z); dosG.add(w); }
        for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 0.8, 24), std("#ffc700")); f.rotation.z = Math.PI / 2; f.position.set(s * 6, y, z); dosG.add(f); }
        break;
      }
      case "cape": {
        // La cape suit le dos réel (gabarit), puis s'évase vers le bas.
        const g = new THREE.BufferGeometry(), cp: number[] = [], ci: number[] = [];
        const NY = 25, NP = 24;
        for (let j = 0; j < NY; j++) {
          const y = 45 - j * 4;
          for (let i = 0; i <= NP; i++) {
            const th = Math.PI - 1.45 + (2.9 * i) / NP;
            const r = torsoRad(th, Math.max(-6, Math.min(y, 44))) + 1.2 + BOUT + Math.max(0, 20 - y) * 0.09;
            cp.push(r * Math.sin(th), y, -r * Math.cos(th));
          }
        }
        for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NP; i++) { const a = j * (NP + 1) + i, b = a + 1, c = a + NP + 1, d = c + 1; ci.push(a, c, b, b, c, d); }
        g.setAttribute("position", new THREE.Float32BufferAttribute(cp, 3));
        g.setIndex(ci);
        g.computeVertexNormals();
        const cape = new THREE.Mesh(g, std(it.dos.color!, { side: THREE.DoubleSide, roughness: 0.7 }));
        cape.castShadow = true;
        dosG.add(cape);
        const lining = new THREE.Mesh(g.clone().scale(0.985, 1, 0.985), std(it.dos.color2 ?? "#1a1a1c", { side: THREE.BackSide, roughness: 0.7 }));
        dosG.add(lining);
        const clasp = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), metal("#c9a227"));
        clasp.position.copy(torsoPt(1.4, 45, 1.6 + BOUT));
        dosG.add(clasp);
        const clasp2 = clasp.clone();
        clasp2.position.x *= -1;
        dosG.add(clasp2);
        break;
      }
      case "pile": {
        straps(std("#1a1a1c"));
        const b = pack(13, 20, 7, 24, std(it.dos.color2 ?? "#1a1a1c"));
        const top = new THREE.Mesh(new THREE.BoxGeometry(13.1, 6, 7.1), dc);
        top.position.copy(b.position).add(new THREE.Vector3(0, 7.5, 0));
        dosG.add(top);
        const hex = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 2, 6), metal("#c8ccd2"));
        hex.position.copy(b.position).add(new THREE.Vector3(-3, 11.2, 0));
        dosG.add(hex);
        const rnd = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2, 16), metal("#c8ccd2"));
        rnd.position.copy(b.position).add(new THREE.Vector3(3, 11.2, 0));
        dosG.add(rnd);
        const t = textTex("9V", it.dos.color!, undefined, "bold 130px sans-serif");
        if (t) { const d = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), decal("#ffffff", { map: t, transparent: true })); d.position.copy(b.position).add(new THREE.Vector3(0, -2, 3.56)); dosG.add(d); }
        break;
      }
      case "batterie": {
        straps(dc2);
        const b = pack(14, 18, 6, 25, dc);
        for (let k = 0; k < 4; k++) {
          const led = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 0.4), k < 3 ? glow(it.dos.color2 ?? "#ffc700", 1.4) : std("#2a2a2e"));
          led.position.copy(b.position).add(new THREE.Vector3(-4.2 + k * 2.8, 4, 3.1));
          dosG.add(led);
        }
        break;
      }
      case "solaire": {
        straps(std("#1a1a1c"));
        const b = pack(14, 14, 4, 26, dc2);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(22, 0.6, 12), dc);
        panel.position.copy(b.position).add(new THREE.Vector3(0, 12, 2));
        panel.rotation.x = -0.6;
        dosG.add(panel);
        const grid = new THREE.GridHelper(1, 6, it.dos.color2 ?? "#c9a227", it.dos.color2 ?? "#c9a227");
        grid.scale.set(21, 1, 11);
        grid.position.y = 0.32;
        panel.add(grid);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 8, 6), metal("#c8ccd2"));
        mast.position.copy(b.position).add(new THREE.Vector3(0, 7.5, 0.5));
        dosG.add(mast);
        break;
      }
      case "tesla": {
        straps(std("#1a1a1c"));
        const b = pack(12, 12, 6, 24, std("#1a1a1c"));
        const coil = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 16, 16), metal(it.dos.color!, 0.35));
        coil.position.copy(b.position).add(new THREE.Vector3(0, 14, 0));
        dosG.add(coil);
        for (let k = 0; k < 10; k++) { const w = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.25, 4, 16), metal("#b87333", 0.3)); w.rotation.x = Math.PI / 2; w.position.copy(coil.position).add(new THREE.Vector3(0, -7 + k * 1.5, 0)); dosG.add(w); }
        const torus = new THREE.Mesh(new THREE.TorusGeometry(4, 1.5, 10, 24), metal("#c8ccd2", 0.2));
        torus.rotation.x = Math.PI / 2;
        torus.position.copy(coil.position).add(new THREE.Vector3(0, 9, 0));
        dosG.add(torus);
        // Des arcs qui crépitent autour du tore.
        for (let k = 0; k < 4; k++) {
          const pts: THREE.Vector3[] = [];
          const a = (k / 4) * Math.PI * 2;
          for (let j = 0; j <= 5; j++) pts.push(new THREE.Vector3(Math.cos(a) * (5.5 + j * 1.4) + (j % 2 ? 0.8 : -0.8), (j % 2 ? 1 : -1) * 0.9 + j * 0.3, Math.sin(a) * (5.5 + j * 1.4)));
          const arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.2, 4), glow(it.dos.color2 ?? "#fff3a0", 2.2));
          arc.position.copy(torus.position);
          dosG.add(arc);
          fx.push({ o: arc, flicker: 9 + k * 2.3, phase: k });
        }
        break;
      }
      case "ailes": {
        for (const s of [-1, 1]) {
          const sh = new THREE.Shape();
          sh.moveTo(0, 0); sh.bezierCurveTo(8, 6, 18, 10, 26, 14); sh.lineTo(22, 6); sh.lineTo(24, 2); sh.lineTo(18, -2); sh.lineTo(19, -7); sh.bezierCurveTo(12, -8, 5, -6, 0, -3);
          const wing = new THREE.Group();
          wing.position.set(s * 3, 32, backZ(32, BOUT) + 1);
          const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false }), std(it.dos.color!, { roughness: 0.4, metalness: 0.3 }));
          m.scale.set(s, 1, 1);
          m.rotation.y = s * -0.5;
          wing.add(m);
          // Les pistes dorées du circuit imprimé.
          for (const [y, len] of [[2, 16], [6, 20], [-2, 13]] as const) {
            const tr = new THREE.Mesh(new THREE.BoxGeometry(len, 0.4, 0.3), glow(it.dos.color2 ?? "#c9a227", 0.5));
            tr.position.set(len / 2 + 2, y, 0.7);
            m.add(tr);
          }
          dosG.add(wing);
          fx.push({ o: wing, sway: 0.08 * s, phase: 0 });
        }
        break;
      }
    }
  }

  // ── Le compagnon, sur l'épaule droite du personnage (+x) ──
  const epG = slot(torso, "epaule");
  const es = it.epaule.style;
  if (es) {
    const ec = it.epaule.color!, ec2 = it.epaule.color2 ?? "#1a1a1c";
    const base = new THREE.Group();
    base.position.set(SHOULDER.x - 0.8, SHOULDER.y + SHOULDER.r * 0.9 + (outer ? 1.4 : 0.4), 0.5);
    base.rotation.y = -0.35;
    base.scale.setScalar(1.3);
    epG.add(base);
    const legs = (n: number, y: number, len: number, spread = 1.2) => { for (let k = 0; k < n; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, len, 4), metal("#c8ccd2")); l.position.set((k - (n - 1) / 2) * spread, y - len / 2, 0); base.add(l); } };
    switch (es) {
      case "robot": {
        const b = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4, 3.4), std(ec, { roughness: 0.4 })); b.position.y = 2.2; base.add(b);
        const h = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.4, 3.4), std(ec2, { roughness: 0.4 })); h.position.y = 6; base.add(h);
        eyesOn(base, 0, 6.2, -1.75, 0.9, 0.45, glow("#ffc700", 1.6));
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2, 4), metal("#c8ccd2")); ant.position.y = 8.6; base.add(ant);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), glow("#d8322a", 1.2)); ball.position.y = 9.7; base.add(ball);
        fx.push({ o: ball, flicker: 3 });
        for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 2.2, 4, 6), std(ec2)); a.position.set(s * 2.8, 2.4, 0); a.rotation.z = s * 0.3; base.add(a); }
        break;
      }
      case "ampoule": {
        const sock = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.4, 2.6, 14), metal("#c8ccd2")); sock.position.y = 1.3; base.add(sock);
        for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.18, 4, 14), metal("#9a9aa0")); r.rotation.x = Math.PI / 2; r.position.y = 0.5 + k * 0.8; base.add(r); }
        const glass = new THREE.Mesh(new THREE.SphereGeometry(3.4, 18, 14), std(ec, { emissive: ec, emissiveIntensity: 0.9, transparent: true, opacity: 0.85, roughness: 0.1 }));
        glass.position.y = 5.6; base.add(glass);
        const fil = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 4, 12, Math.PI), glow("#ffffff", 2)); fil.position.y = 5.4; base.add(fil);
        eyesOn(base, 0, 6, -3.2, 1.1, 0.42);
        break;
      }
      case "resistance": {
        legs(2, 1.2, 2.2, 5.4);
        const b = new THREE.Mesh(new THREE.CapsuleGeometry(1.7, 4.6, 6, 12), std(ec, { roughness: 0.5 })); b.rotation.z = Math.PI / 2; b.position.y = 2.8; base.add(b);
        ["#6b3a1a", "#111111", "#c0392b", "#c9a227"].forEach((c, k) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.78, 0.55, 14), std(c)); r.rotation.z = Math.PI / 2; r.position.set(-2 + k * 1.25 + (k === 3 ? 0.6 : 0), 2.8, 0); base.add(r); });
        eyesOn(base, -0.6, 3.6, -1.55, 0.7, 0.32);
        break;
      }
      case "condo": {
        legs(2, 0.4, 1.6, 1.4);
        const b = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 6, 18), std(ec, { roughness: 0.35 })); b.position.y = 3.4; base.add(b);
        const stripe = new THREE.Mesh(new THREE.CylinderGeometry(2.22, 2.22, 6, 18, 1, true, Math.PI * 0.85, 0.7), std(ec2)); stripe.position.y = 3.4; base.add(stripe);
        const cap = new THREE.Mesh(new THREE.CircleGeometry(2.2, 18), metal("#c8ccd2")); cap.rotation.x = -Math.PI / 2; cap.position.y = 6.41; base.add(cap);
        eyesOn(base, 0, 4.4, -2.1, 0.8, 0.36);
        break;
      }
      case "led": {
        legs(2, 0.4, 2, 1.2);
        const b = new THREE.Mesh(new THREE.CapsuleGeometry(1.9, 2.6, 6, 14), std(ec, { emissive: ec, emissiveIntensity: 0.8, transparent: true, opacity: 0.9, roughness: 0.15 })); b.position.y = 3.4; base.add(b);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.6, 16), std(ec, { roughness: 0.3 })); rim.position.y = 1.5; base.add(rim);
        eyesOn(base, 0, 4, -1.85, 0.7, 0.32);
        break;
      }
      case "transistor": {
        legs(3, 0.4, 2.2, 1);
        const b = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 5, 18, 1, false, 0, Math.PI), std(ec, { roughness: 0.4 })); b.position.y = 2.8; b.rotation.y = Math.PI / 2; base.add(b);
        const t = new THREE.Mesh(new THREE.PlaneGeometry(4, 5), std(ec, { roughness: 0.4 })); t.position.set(0, 2.8, 0); base.add(t);
        eyesOn(base, 0, 3.8, -2.0, 0.7, 0.34, glow("#ffc700", 1.2));
        break;
      }
      case "drone": {
        const d = new THREE.Group();
        d.position.y = 8;
        base.add(d);
        const b = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 3), std(ec, { roughness: 0.4 })); d.add(b);
        const cam = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), glow("#d8322a", 1)); cam.position.set(0, -0.6, -1.4); d.add(cam);
        for (const [x, z] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 3.4), std(ec2)); arm.position.set(x / 2, 0, z / 2); arm.rotation.y = Math.atan2(x, z); d.add(arm);
          const rot = new THREE.Group(); rot.position.set(x, 0.5, z); d.add(rot);
          const blade = new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 0.5), std("#2a2a2e")); rot.add(blade);
          fx.push({ o: rot, spin: [0, 30 + x, 0] });
        }
        fx.push({ o: d, bob: 1 });
        break;
      }
    }
  }

  // ── L'aura : effets animés autour du personnage ──
  const auG = slot(torso, "aura");
  const as = it.aura.style;
  if (as) {
    const ac = it.aura.color!, ac2 = it.aura.color2 ?? ac;
    switch (as) {
      case "halo": {
        const h = new THREE.Mesh(new THREE.TorusGeometry(7, 0.7, 10, 32), glow(ac, 1.6));
        h.rotation.x = Math.PI / 2;
        const g = new THREE.Group();
        g.position.y = HEAD_Y + HY + 6;
        g.add(h);
        auG.add(g);
        fx.push({ o: g, bob: 0.8, spin: [0, 0.6, 0] });
        break;
      }
      case "etincelles": {
        const g = new THREE.Group();
        auG.add(g);
        for (let k = 0; k < 22; k++) {
          const a = k * 2.4, y = 4 + ((k * 37) % 70), r = 22 + ((k * 13) % 7);
          const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.9), glow(k % 3 ? ac : ac2, 2));
          s.position.set(Math.cos(a) * r, y, Math.sin(a) * r * 0.8);
          g.add(s);
          fx.push({ o: s, flicker: 5 + (k % 5), phase: k });
        }
        fx.push({ o: g, spin: [0, 0.4, 0] });
        break;
      }
      case "electrons": {
        const g = new THREE.Group();
        g.position.y = 30;
        auG.add(g);
        for (let k = 0; k < 3; k++) {
          const orbit = new THREE.Group();
          orbit.rotation.set(Math.PI / 2 + (k - 1) * 0.9, 0, (k - 1) * 0.5);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(27, 0.18, 4, 64), glow(ac2, 0.6));
          orbit.add(ring);
          const spin = new THREE.Group();
          const e = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 10), glow(ac, 2));
          e.position.x = 27;
          spin.add(e);
          orbit.add(spin);
          g.add(orbit);
          fx.push({ o: spin, spin: [0, 0, 1.8 + k * 0.5], phase: k * 2 });
        }
        break;
      }
      case "eclairs": {
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + 0.3;
          const pts: THREE.Vector3[] = [];
          for (let j = 0; j <= 7; j++) pts.push(new THREE.Vector3(Math.cos(a) * 24 + (j % 2 ? 2 : -2), 70 - j * 10, Math.sin(a) * 20 + (j % 2 ? -1.5 : 1.5)));
          const bolt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0), 40, 0.35, 4), glow(ac, 2.4));
          auG.add(bolt);
          fx.push({ o: bolt, flicker: 7 + k * 1.7, phase: k * 1.3 });
        }
        break;
      }
      case "lucioles": {
        for (let k = 0; k < 14; k++) {
          const a = k * 1.9, r = 20 + (k % 4) * 3;
          const l = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 6), glow(k % 2 ? ac : ac2, 2));
          l.position.set(Math.cos(a) * r, 8 + ((k * 23) % 60), Math.sin(a) * r * 0.8);
          auG.add(l);
          fx.push({ o: l, bob: 2.5, phase: k * 0.9 });
        }
        break;
      }
      case "omega": {
        const g = new THREE.Group();
        g.position.y = HEAD_Y + HY + 9;
        const arc = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.7, 8, 24, Math.PI * 1.62), glow(ac, 1.2));
        arc.rotation.z = -Math.PI * 0.31;
        g.add(arc);
        for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 0.8), glow(ac, 1.2)); f.position.set(s * 2.9, -2.9, 0); g.add(f); }
        auG.add(g);
        fx.push({ o: g, spin: [0, 1.2, 0], bob: 0.8 });
        break;
      }
      case "champ": {
        // Un anneau de champ qui tourne au ras du sol, sous les pieds (le buste est au bassin : on descend jusqu'au sol).
        const g = new THREE.Group();
        g.position.y = FLOOR - HIP + 1;
        for (const [r, c] of [[22, ac], [17, ac2]] as const) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.5, 6, 48), glow(c, 1.6)); ring.rotation.x = Math.PI / 2; g.add(ring); }
        for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(3, 0.6, 1.2), glow(ac, 2)); const a = (k / 6) * Math.PI * 2; d.position.set(Math.cos(a) * 22, 0.4, Math.sin(a) * 22); d.rotation.y = -a; g.add(d); }
        // Le champ reste au sol quand le buste se penche : on l'accroche au corps entier plus bas.
        g.name = "aura-sol";
        auG.add(g);
        fx.push({ o: g, spin: [0, 0.9, 0] });
        break;
      }
    }
  }
  // Le champ au sol suit le corps, pas le buste qui se penche.
  const sol = auG.getObjectByName("aura-sol");
  if (sol) { const solG = slot(root, "aura"); sol.position.set(0, FLOOR + 1, BODY_Z); solG.add(sol); }

  return { root, torso, fx, sleeves, topY: TORSO_TOP, mats: { shirt, pants, shoe, sole: soleM, pantStyle } };
}
