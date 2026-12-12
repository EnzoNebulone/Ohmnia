/**
 * La tête du personnage : visage, coupe, barbe, couvre-chef, lunettes, oreilles. Tout est posé sur l'ellipsoïde de la
 * tête (corps.ts) : la ligne des cheveux reste au-dessus des sourcils, les couvre-chefs épousent le crâne et la chevelure,
 * et les branches de lunettes suivent les tempes jusqu'aux oreilles.
 */
import * as THREE from "three";
import type { Item } from "@/content/boutique";
import { EAR_X, EYE_CLEAR_Y, FACE, curseur, faceK, fm, HEAD_Y, HEAD_Z, HX, HY, HZ, decal, skullGeometry, deg, facePt, glow, headN, headPt, headShell, keysPhi, metal, onFace, orient, std, torsoPatch } from "./corps";
import type { Fx } from "./fx";

export interface HeadItems { coupe: Item; cheveux: Item; peau: Item; regard: Item; expression: Item; visage: Item; marque: Item; yeux: Item; tete: Item; oreilles: Item }

const UP = new THREE.Vector3(0, 1, 0);
/** Un segment (capsule, cylindre) d'axe y placé entre deux points. */
function along<T extends THREE.Mesh>(m: T, a: THREE.Vector3, b: THREE.Vector3): T {
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  return m;
}
const tube = (pts: THREE.Vector3[], r: number, closed = false, seg = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), Math.max(8, pts.length * 6), r, seg, closed);

/** Les lignes de chevelure (theta en degrés selon |phi| en degrés). La ligne avant reste au-dessus des sourcils. */
const K_COURT: [number, number][] = [[0, 52], [35, 55], [60, 66], [95, 82], [140, 112], [180, 120]];
const K_LONG: [number, number][] = [[0, 52], [35, 55], [60, 68], [95, 98], [140, 122], [180, 128]];
/** La ligne d'un couvre-chef qui coiffe le crâne. */
const K_HAT: [number, number][] = [[0, 58], [60, 64], [95, 80], [180, 96]];
const degKeys = (k: [number, number][]) => { const f = keysPhi(k); return (phi: number) => deg(f(phi)); };

/** Les couvre-chefs qui écrasent la chevelure (les coupes hautes repassent en courte dessous). */
const HATTED = new Set(["casquette", "envers", "bonnet", "chantier", "chapeau", "couronne", "bob", "beret", "soudure", "haut-de-forme", "bandana", "helice"]);
const TALL = new Set(["afro", "iroquoise", "brosse", "chignon", "macarons", "pics", "boucles", "banane", "dreads", "herisson", "queue-haute"]);

/** Sous un bandeau ou un arceau, la chevelure est plaquée : au plus cette épaisseur au-dessus du crâne. */
const PINCH = 0.9;
/**
 * Ce qu'un couvre-chef laisse à la chevelure en mèches (vrai modèle) : pour un point de la tête (repère de la tête),
 * l'épaisseur maximale au-dessus du crâne. Sous une calotte ou un chapeau, les cheveux sont tassés ; sous un bandeau
 * ou un arceau, ils sont pincés ; plus loin ils reprennent leur volume en douceur. null : rien n'est contraint.
 * Sans ça, une coupe volumineuse traversait la casquette, et les bandeaux flottaient loin de la tête.
 */
export function hairPress(style: string | undefined): ((p: THREE.Vector3) => number) | null {
  if (!style) return null;
  const ang = (p: THREE.Vector3) => { const r = p.length() || 1; return { r, th: Math.acos(Math.max(-1, Math.min(1, p.y / r))), phi: Math.atan2(p.x, -p.z) }; };
  /** Tassé jusqu'à la ligne (theta selon phi), puis le volume revient à 45° environ. */
  const under = (line: (phi: number) => number, cap: number) => (p: THREE.Vector3) => { const { r, th, phi } = ang(p); return cap + Math.max(0, th - line(phi)) * r * 0.9; };
  /** Pincé le long d'une ligne (bandeau), sur la largeur du ruban. */
  const along = (line: (phi: number) => number, half: number) => (p: THREE.Vector3) => { const { r, th, phi } = ang(p); return PINCH + Math.max(0, Math.abs(th - line(phi)) * r - half) * 0.8; };
  /** Pincé sous un arceau d'une oreille à l'autre (dans le plan incliné de tilt), et autour des écouteurs. */
  const arch = (tilt: number, cup: number) => (p: THREE.Vector3) => {
    // Distance au plan de l'arceau : phi = ±90° + tilt, soit le plan tourné de tilt autour de la verticale.
    const d = Math.abs(p.z * Math.cos(tilt) + Math.abs(p.x) * Math.sin(tilt));
    let lim = p.y > FACE.earY ? PINCH + Math.max(0, d - 1) * 0.8 : Infinity;
    if (cup) lim = Math.min(lim, PINCH + Math.max(0, Math.hypot(p.y - FACE.earY, p.z - 0.4) - cup) * 0.8 + Math.max(0, EAR_X - Math.abs(p.x)) * 0.5);
    return lim;
  };
  const FLAT = () => deg(62);
  switch (style) {
    case "casquette": case "envers": case "helice": return under(degKeys(K_HAT), 1.6);
    case "bonnet": return under(degKeys(K_HAT), 1.8);
    case "chantier": return under(degKeys(K_HAT), 2.0);
    case "bandana": return under(degKeys([[0, 57], [60, 63], [95, 78], [180, 92]]), 1.4);
    case "soudure": return under(degKeys([[0, 60], [90, 66], [180, 80]]), 1.3);
    case "chapeau": case "haut-de-forme": case "bob": case "couronne": return under(FLAT, 1.5);
    case "beret": return under(degKeys([[0, 48], [90, 58], [180, 66]]), 1.2);
    case "bandeau": return along(degKeys([[0, 52], [90, 72], [180, 86]]), 1.1);
    case "frontale": return along(degKeys([[0, 46], [90, 70], [180, 88]]), 0.9);
    case "audio": return arch(0, 3.6);
    case "cache-oreilles": return arch(0, 3.4);
    case "antennes": return arch(0.25, 0);
  }
  return null;
}

export function buildHead(it: HeadItems, skin: THREE.Material) {
  const head = new THREE.Group();
  head.position.set(0, HEAD_Y, HEAD_Z);
  const torsoHair = new THREE.Group();
  const fx: Fx[] = [];
  const hairColor = it.cheveux.color ?? "#3a2a1a";
  const hairM = std(hairColor, { roughness: 0.85 });
  const slot = (name: string) => { const g = new THREE.Group(); g.name = `slot-${name}`; head.add(g); return g; };
  const put = (g: THREE.Object3D, m: THREE.Mesh, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };

  // ── Le crâne sculpté, les oreilles, le nez ──
  const skinHex = new THREE.Color(it.peau.color ?? "#e0b896");
  const shade = (k: number, to = "#5a2a22") => std(skinHex.clone().lerp(new THREE.Color(to), k), { roughness: 0.6 });
  const skull = new THREE.Mesh(skullGeometry(), skin);
  skull.castShadow = true;
  skull.userData.base = true;
  head.add(skull);
  const innerEar = shade(0.28);
  for (const s of [-1, 1]) {
    // L'oreille : une coque aplatie, inclinée vers l'arrière, avec son creux plus sombre.
    const ear = new THREE.Group();
    ear.position.set(s * EAR_X, FACE.earY, 0.9);
    ear.rotation.set(0, s * 0.35, s * -0.12);
    const shellE = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), skin);
    shellE.scale.set(0.55, 2.45, 1.45);
    const lobeE = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), skin);
    lobeE.position.set(0, -1.9, -0.2);
    lobeE.scale.set(0.7, 1, 0.9);
    const hollow = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), innerEar);
    hollow.position.set(s * 0.32, 0.25, -0.15);
    hollow.scale.set(0.3, 1.6, 0.85);
    ear.add(shellE, lobeE, hollow);
    ear.userData.base = true;
    head.add(ear);
  }
  // Le nez : l'arête part d'entre les yeux, la pointe et les ailes se posent au-dessus de la bouche.
  const noseG = new THREE.Group();
  noseG.userData.base = true;
  head.add(noseG);
  {
    // Un seul volume : étroit à l'arête, plus large et plus saillant vers la pointe.
    const top = FACE.eyeY - 0.1, bot = FACE.noseY - 1.0, hh = (top - bot) / 2;
    const g = new THREE.SphereGeometry(1, 20, 16);
    const pos = g.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const d = (1 - y) / 2; // 0 en haut, 1 en bas
      const bulb = Math.exp(-(((d - 0.82) / 0.16) ** 2));
      pos.setXYZ(i, x * (0.42 + 0.5 * d + 0.35 * bulb), y * hh, z * (0.35 + 0.75 * d ** 1.4 + 0.25 * bulb));
    }
    g.computeVertexNormals();
    const nose = onFace(new THREE.Mesh(g, skin), 0, (top + bot) / 2, -0.15);
    nose.castShadow = true;
    noseG.add(nose);
  }
  for (const s of [-1, 1]) {
    const wing = onFace(new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), skin), s * 0.8, FACE.noseY - 0.75, -0.05);
    wing.scale.set(0.9, 0.75, 0.8);
    noseG.add(wing);
    const nostril = onFace(new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), shade(0.6, "#1a0a08")), s * 0.42, FACE.noseY - 1.05, 0.2);
    nostril.scale.set(1.2, 0.6, 0.6);
    noseG.add(nostril);
  }

  // ── Les yeux : globe en amande, iris de la couleur choisie, pupille, reflet, paupières et cils ──
  const regard = slot("regard");
  regard.userData.base = true;
  const irisM = std(it.regard.color ?? "#5a3a22", { roughness: 0.35, ...(it.regard.style === "lumineux" ? { emissive: it.regard.color!, emissiveIntensity: 0.9 } : {}) });
  const white = std("#ece8e0", { roughness: 0.3 });
  const black = std("#0f0f10", { roughness: 0.2 });
  const lashM = std(new THREE.Color(hairColor).lerp(new THREE.Color("#0f0f10"), 0.6), { roughness: 0.8 });
  const lidM = shade(0.06);
  const ER = FACE.eyeR;
  for (const s of [-1, 1]) {
    const x = s * FACE.eyeX, y = FACE.eyeY;
    const w = onFace(new THREE.Mesh(new THREE.SphereGeometry(ER, 20, 14), white), x, y, -0.45);
    w.scale.set(1.25, 0.82, 0.5);
    regard.add(w);
    regard.add(onFace(new THREE.Mesh(new THREE.CircleGeometry(0.66, 22), irisM), x, y - 0.05, 0.13));
    regard.add(onFace(new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), black), x, y - 0.05, 0.15));
    regard.add(onFace(new THREE.Mesh(new THREE.CircleGeometry(0.14, 8), std("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.5 })), x + 0.22, y + 0.2, 0.17));
    // La paupière supérieure couvre le haut du globe, la ligne des cils la souligne.
    const lid = onFace(new THREE.Mesh(new THREE.SphereGeometry(ER * 1.08, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.36), lidM), x, y - 0.05, -0.45);
    lid.scale.set(1.25, 0.9, 0.56);
    lid.rotateX(-Math.PI / 2);
    regard.add(lid);
    const arc = (y0: number, bulge: number, off: number, r: number, m: THREE.Material) => {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8 * 2 - 1;
        pts.push(facePt(x + u * ER * 1.3, y0 + bulge * (1 - u * u) + (s * u > 0 ? 0.08 : 0), off).p);
      }
      regard.add(new THREE.Mesh(tube(pts, r, false, 5), m));
    };
    arc(y + 0.02, 1.0, 0.1, 0.13, lashM);
    arc(y - 0.04, -0.92, 0.02, 0.08, shade(0.15));
  }

  // ── L'expression : sourcils et lèvres ──
  const expr = it.expression.style ?? "sourire";
  const exprG = slot("expression");
  const beardy = ["barbe", "barbe-longue", "viking", "troisjours", "collier"].includes(it.visage.style ?? "");
  const lipM = std(skinHex.clone().lerp(new THREE.Color("#9a3a3a"), 0.5), { roughness: 0.45 });
  const lipDark = std(skinHex.clone().lerp(new THREE.Color("#5a1a18"), 0.6), { roughness: 0.6 });
  const mouthOff = beardy && it.visage.style !== "troisjours" ? 1.0 : 0.05;
  const browUp = expr === "etonne" ? 0.8 : expr === "rieur" ? 0.4 : expr === "boude" ? -0.2 : 0;
  const browTilt = (expr === "concentre" || expr === "determine" || expr === "boude" ? -0.7 : expr === "etonne" ? 0.3 : 0.15) - 0.6 * curseur("sourcils-angle");
  for (const s of [-1, 1]) {
    // Le sourcil suit l'arcade : plus épais côté nez, effilé vers la tempe.
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 8; k++) {
      const u = k / 8;
      pts.push(facePt(s * (FACE.eyeX - 1.6 + u * 3.4), FACE.browY + browUp + Math.sin(u * Math.PI) * 0.45 + (0.5 - u) * browTilt, 0.18).p);
    }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.3, 6);
    const pos = g.getAttribute("position");
    const cen = new THREE.CatmullRomCurve3(pts);
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos as THREE.BufferAttribute, i);
      const t = Math.floor(i / 7) / 16;
      const c = cen.getPoint(t);
      v.sub(c).multiplyScalar(1.35 - t * 0.7).add(c);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    const brow = new THREE.Mesh(g, hairM);
    brow.userData.sourcil = true;
    exprG.add(brow);
  }
  /**
   * Les lèvres : deux bourrelets qui suivent le visage. smile > 0 relève les coins, open écarte les lèvres,
   * w est la largeur, tilt relève un seul coin (sourire en coin).
   */
  const MY = FACE.mouthY;
  const lips = (o: { smile?: number; open?: number; w?: number; tilt?: number; teeth?: boolean; tongue?: boolean; pout?: number } = {}) => {
    const lipG = new THREE.Group();
    lipG.userData.base = true;
    exprG.add(lipG);
    const smile = o.smile ?? 0, open = o.open ?? 0, w = o.w ?? 4.6, tilt = o.tilt ?? 0, pout = o.pout ?? 0;
    const line = (dy: number, sag: number, n = 10) => {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= n; k++) {
        const u = (k / n) * 2 - 1;
        const y = MY + dy * (1 - u * u * 0.85) + smile * u * u + tilt * Math.max(0, u) ** 2 + sag * (1 - u * u);
        pts.push(facePt(u * w / 2, y, mouthOff + 0.15 * (1 - u * u) + pout * (1 - u * u)).p);
      }
      return pts;
    };
    if (open > 0) {
      // L'intérieur de la bouche, les dents du haut, la langue.
      const sh = new THREE.Shape();
      const n = 16;
      for (let k = 0; k <= n; k++) { const u = (k / n) * 2 - 1; const x = u * w / 2 * 0.92; const y = smile * u * u + tilt * Math.max(0, u) ** 2 + open * 0.5 * (1 - u * u); k ? sh.lineTo(x, y) : sh.moveTo(x, y); }
      for (let k = n; k >= 0; k--) { const u = (k / n) * 2 - 1; const x = u * w / 2 * 0.92; sh.lineTo(x, smile * u * u + tilt * Math.max(0, u) ** 2 - open * (1 - u * u)); }
      lipG.add(onFace(new THREE.Mesh(new THREE.ShapeGeometry(sh), decal("#3a1210", { roughness: 0.9 })), 0, MY, mouthOff + 0.05));
      if (o.teeth) {
        const tw = w * 0.72;
        const t = onFace(new THREE.Mesh(new THREE.PlaneGeometry(tw, Math.min(0.75, open * 0.55)), decal("#f0ece2", { roughness: 0.3 })), 0, MY + open * 0.42 - Math.min(0.75, open * 0.55) / 2 + smile * 0.15, mouthOff + 0.09);
        lipG.add(t);
      }
      if (o.tongue) {
        const tg = new THREE.SphereGeometry(1, 12, 8);
        tg.scale(1.2, 0.9, 0.45);
        lipG.add(onFace(new THREE.Mesh(tg, std("#c8606a", { roughness: 0.5 })), 0, MY - open * 0.7, mouthOff + 0.15));
      }
    }
    lipG.add(new THREE.Mesh(tube(line(open * 0.5 + 0.28, 0.06), 0.3, false, 6), lipM));
    lipG.add(new THREE.Mesh(tube(line(-open - 0.36, -0.12), 0.4, false, 6), lipM));
    if (!open) lipG.add(new THREE.Mesh(tube(line(0, 0), 0.09, false, 4), lipDark));
  };
  switch (expr) {
    case "neutre": lips({ smile: 0.05 }); break;
    case "grand": lips({ smile: 0.75, open: 1.1, w: 5, teeth: true }); break;
    case "coin": lips({ smile: 0.05, tilt: 0.75 }); break;
    case "etonne": lips({ open: 1.3, w: 2.6 }); break;
    case "concentre": lips({ smile: -0.15, w: 4.2 }); break;
    case "langue": lips({ smile: 0.5, open: 0.6, w: 4.6, tongue: true }); break;
    case "determine": lips({ smile: 0.1, open: 0.75, w: 5, teeth: true }); break;
    case "rieur": lips({ smile: 0.8, open: 1.5, w: 5.2, teeth: true, tongue: true }); break;
    case "bisou": lips({ w: 2.4, pout: 0.6 }); break;
    case "boude": lips({ smile: -0.55, w: 4.2, pout: 0.3 }); break;
    default: lips({ smile: 0.4 });
  }

  // ── Les détails du visage (taches de rousseur, peinture, pansement…) ──
  const marque = slot("marque");
  const mk = it.marque;
  /** Un motif collé à la peau : placé sur le visage réglé, puis chaque sommet est reposé sur la peau (pas de bord qui s'enfonce). */
  const flat = (geo: THREE.BufferGeometry, color: string, x: number, y: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}, off = 0.2) => {
    const m = onFace(new THREE.Mesh(geo.scale(Math.min(1, faceK()[0]), Math.min(1, faceK()[1]), 1), decal(color, o)), ...fm(x, y), off);
    m.updateMatrix();
    const g = m.geometry.clone().applyMatrix4(m.matrix), pos = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const q = facePt(pos.getX(i), pos.getY(i), off).p; pos.setXYZ(i, q.x, q.y, q.z); }
    g.computeVertexNormals();
    m.geometry = g;
    m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1);
    return marque.add(m);
  };
  switch (mk.style) {
    case "rousseur":
      for (const s of [-1, 1]) for (const [dx, dy] of [[0, 0], [1.2, 0.5], [2.2, -0.3], [0.7, -1.1], [1.8, -1.4], [-0.6, -0.6]]) flat(new THREE.CircleGeometry(0.28, 8), mk.color!, s * (4 + dx), -2.5 + dy);
      break;
    case "joues": for (const s of [-1, 1]) flat(new THREE.CircleGeometry(1.8, 20, 0, Math.PI * 2), mk.color!, s * 5.2, -3.1, { transparent: true, opacity: 0.45 }, 0.45); break;
    case "eclair": {
      const sh = new THREE.Shape([[0.6, 2.6], [-1, -0.2], [0.2, -0.2], [-0.6, -2.6], [1.2, 0.5], [0, 0.5], [0.9, 2.6]].map(([x, y]) => new THREE.Vector2(x, y)));
      flat(new THREE.ShapeGeometry(sh).scale(0.85, 0.85, 1), mk.color!, 5.3, -4, { emissive: mk.color!, emissiveIntensity: 0.25 });
      break;
    }
    case "cambouis": flat(new THREE.CircleGeometry(1.4, 16).scale(1.7, 0.6, 1), mk.color!, -5, -3, { transparent: true, opacity: 0.8 }, 0.45); break;
    case "pansement": {
      for (const r of [0.5, -0.5]) flat(new THREE.PlaneGeometry(3.4, 1.1, 8, 3).rotateZ(r), mk.color!, 5.2, -3.3, {}, 0.35);
      break;
    }
    case "cicatrice": {
      flat(new THREE.PlaneGeometry(0.35, 3.4), mk.color!, 5.3, -3.6);
      for (const dy of [-1, 0, 1]) flat(new THREE.PlaneGeometry(1.4, 0.25), mk.color!, 5.3, -3.6 + dy);
      break;
    }
    case "grain": flat(new THREE.CircleGeometry(0.45, 10), mk.color!, 3.4, -5.2); break;
    case "guerre": for (const s of [-1, 1]) for (const dy of [0, -1.1]) flat(new THREE.PlaneGeometry(3, 0.55), mk.color!, s * 4.4, -2.1 + dy); break;
    case "resistance": {
      // Les anneaux d'une résistance de 1 kΩ dessinés sous l'œil : marron, noir, rouge, or.
      ["#6b3a1a", "#111111", "#c0392b", "#c9a227"].forEach((c, i) => flat(new THREE.PlaneGeometry(0.55, 1.8), c, 3.3 + i * 0.9, -2.6));
      break;
    }
  }

  // ── La coupe ──
  const hatted = HATTED.has(it.tete.style ?? "");
  let style = it.coupe.style ?? "courte";
  if (hatted && TALL.has(style)) style = "courte";
  const hair = slot("coupe");
  /** L'épaisseur de la chevelure au-dessus du crâne en (theta, phi) : les bandeaux et arceaux passent par-dessus. */
  let hairTop: (theta: number, phi: number) => number = () => 0;
  /** Sous un bandeau ou un arceau, la chevelure est pincée (voir hairPress) : ils se posent à cette épaisseur. */
  const pinched = (th: number, ph: number) => Math.min(hairTop(th, ph), PINCH);
  const shell = (keys: [number, number][], c: number, e = 0.25, o: { extra?: (u: number, phi: number, th: number) => number; jag?: number; clampY?: number; m?: THREE.Material; skin?: boolean } = {}) => {
    const cap = hatted ? Math.min(c, 1.4) : c;
    const edge = degKeys(keys);
    const thB = (phi: number) => edge(phi) + (o.jag ? deg(o.jag) * Math.abs(Math.sin(phi * 13)) * Math.max(0, Math.cos(phi)) : 0);
    const thick = (u: number, _w: number, phi: number, th: number) => {
      const v = e + (cap - e) * (1 - u ** 3) + (o.extra && !hatted ? o.extra(u, phi, th) : 0);
      return v;
    };
    const g = headShell({ thB, thick, clampY: o.clampY, skin: o.skin });
    const m = new THREE.Mesh(g, o.m ?? hairM);
    m.castShadow = true;
    m.userData.calotte = true;
    hair.add(m);
    const prev = hairTop;
    hairTop = (th, phi) => {
      const b = thB(phi);
      const own = th <= b ? thick(th / b, 0, phi, th) : 0;
      return Math.max(prev(th, phi), own);
    };
    return m;
  };
  /** Une mèche de cheveux posée sur la tête (sphère, capsule…). */
  const lump = (geo: THREE.BufferGeometry, p: THREE.Vector3) => { const m = new THREE.Mesh(geo, hairM); m.position.copy(p); m.castShadow = true; hair.add(m); return m; };
  /** Les longueurs qui tombent dans le dos : elles suivent le dos du buste, pas la tête. */
  const backHair = (y0: number, w: number, w1: number) => {
    const m = new THREE.Mesh(torsoPatch(0, (47 + y0) / 2, w, 47 - y0, 1.4, { back: true, width: (v) => (w1 + (1 - w1) * v) * (v < 0.15 ? 0.6 + v * 2.6 : 1), nx: 10, ny: 14 }), std(hairColor, { roughness: 0.85, side: THREE.DoubleSide }));
    m.name = "slot-coupe-dos";
    m.castShadow = true;
    torsoHair.add(m);
  };
  switch (style) {
    case "chauve": break;
    // Rasée : collée à la vraie peau du crâne (pas au crâne lissé), sinon elle se troue sur une tête très réglée.
    case "rase": shell(K_COURT, 0.7, 0.5, { skin: true, m: std(hairColor, { roughness: 1, transparent: true, opacity: 0.85 }) }); break;
    case "courte": shell(K_COURT, 1.5, 0.25, { jag: 1.5 }); break;
    case "degrade": shell([[0, 50], [35, 52], [60, 56], [95, 60], [180, 66]], 2.1, 0.4); shell(K_COURT, 0.3, 0.1); break;
    case "frange": shell([[0, 63], [30, 64], [50, 63], [70, 72], [95, 84], [140, 112], [180, 120]], 1.8, 0.3, { jag: 3 }); break;
    case "raie": {
      const base = degKeys(K_COURT);
      const g = headShell({
        thB: (phi) => base(phi) + (phi > 0 && phi < deg(70) ? deg(7) * Math.sin((phi / deg(70)) * Math.PI) : 0),
        thick: (u, _w, phi) => 0.3 + 1.4 * (1 - u ** 3) + (hatted ? 0 : 1.3 * Math.max(0, Math.sin(phi)) * (1 - u) * (u + 0.3)),
      });
      hair.add(new THREE.Mesh(g, hairM));
      hairTop = (th) => (th < deg(60) ? 2.4 : 0.6);
      break;
    }
    case "banane": shell(K_COURT, 1.2, 0.25, { extra: (u, phi, th) => 3.4 * Math.exp(-(((th - deg(22)) / deg(16)) ** 2)) * Math.max(0, Math.cos(phi)) ** 2 }); break;
    case "brosse": shell(K_COURT, 3.6, 0.3, { clampY: HY + 2.4 }); break;
    case "mi-longue": shell(K_LONG, 1.8, 0.35); backHair(37, 15, 0.85); break;
    case "longue": shell(K_LONG, 1.9, 0.35, { jag: 1.5 }); backHair(19, 17, 0.7); break;
    case "mulet": shell(K_COURT, 1.5, 0.25); backHair(39, 11, 0.8); break;
    case "carre": shell([[0, 54], [35, 57], [52, 68], [75, 98], [110, 106], [180, 112]], 2.0, 0.7); break;
    case "queue": {
      shell([[0, 50], [35, 53], [60, 64], [95, 80], [140, 106], [180, 112]], 1.3, 0.25);
      const start = headPt(deg(78), Math.PI, 1.6);
      lump(new THREE.TorusGeometry(1.7, 0.7, 8, 14), start).rotation.x = 0.4;
      const end = start.clone().add(new THREE.Vector3(0, -12, 5));
      along(lump(new THREE.CapsuleGeometry(2.2, 9, 6, 12), start.clone().lerp(end, 0.5)), start, end);
      break;
    }
    case "couettes": {
      shell([[0, 52], [35, 55], [60, 66], [95, 84], [140, 108], [180, 114]], 1.4, 0.25);
      for (const s of [-1, 1]) {
        const start = headPt(deg(80), s * deg(118), 1.6);
        lump(new THREE.SphereGeometry(1.4, 10, 8), start);
        const end = start.clone().add(new THREE.Vector3(s * 3.5, -10, 2.5));
        along(lump(new THREE.CapsuleGeometry(2, 7, 6, 10), start), start, end);
      }
      break;
    }
    case "chignon-bas": shell([[0, 50], [35, 53], [60, 64], [95, 80], [140, 106], [180, 112]], 1.3, 0.25); lump(new THREE.SphereGeometry(3.8, 16, 12), headPt(deg(100), Math.PI, 2.8)); break;
    case "queue-haute": {
      shell([[0, 50], [35, 53], [60, 64], [95, 80], [140, 106], [180, 112]], 1.3, 0.25);
      const start = headPt(deg(32), Math.PI, 1.6);
      lump(new THREE.TorusGeometry(1.7, 0.7, 8, 14), start).rotation.x = 1.2;
      const end = start.clone().add(new THREE.Vector3(0, -11, 7));
      along(lump(new THREE.CapsuleGeometry(2.2, 9, 6, 12), start.clone().lerp(end, 0.5)), start, end);
      break;
    }
    case "ondulee": shell(K_LONG, 2.2, 0.35, { extra: (u, phi) => 0.6 * Math.max(0, Math.sin(phi * 9)) * u }); backHair(24, 18, 0.75); break;
    case "herisson": {
      shell(K_COURT, 1.4, 0.25);
      for (let th = 8; th <= 96; th += 11) for (let ph = -180; ph < 180; ph += 360 / Math.max(4, Math.round(14 * Math.sin(deg(th))))) {
        if (Math.abs(ph) < 70 && th > 40) continue;
        const base = headPt(deg(th), deg(ph), 1);
        const n = headN(base);
        const sp = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.6, 5), hairM);
        sp.position.copy(base).addScaledVector(n, 1.8);
        sp.quaternion.setFromUnitVectors(UP, n);
        hair.add(sp);
      }
      hairTop = () => 4;
      break;
    }
    case "chignon": shell(K_COURT, 1.3, 0.25); lump(new THREE.SphereGeometry(4.4, 18, 14), headPt(deg(38), Math.PI, 3.4)); break;
    case "macarons": shell(K_COURT, 1.3, 0.25); for (const s of [-1, 1]) lump(new THREE.SphereGeometry(3.4, 16, 12), headPt(deg(34), s * deg(70), 2.9)); break;
    case "tresse": {
      shell([[0, 50], [35, 53], [60, 64], [95, 80], [140, 108], [180, 116]], 1.3, 0.25);
      for (let i = 0; i < 8; i++) {
        const p = headPt(deg(108), Math.PI, 1.6).add(new THREE.Vector3(0, -2.2 * i - 1, 0.5 * i));
        const b = lump(new THREE.SphereGeometry(2 - i * 0.1, 12, 10), p);
        b.scale.set(1, 1.15, 0.85);
        b.rotation.z = i % 2 ? 0.35 : -0.35;
      }
      break;
    }
    case "boucles": {
      const edge = degKeys(K_COURT);
      shell(K_COURT, 1.5, 0.25);
      for (let th = 8; th <= 120; th += 13) for (let ph = -180; ph < 180; ph += 360 / Math.max(5, Math.round(16 * Math.sin(deg(th))))) {
        const t = deg(th), p = deg(ph);
        if (t > edge(p) - deg(7)) continue;
        lump(new THREE.SphereGeometry(2.5, 10, 8), headPt(t, p, 1.7 + ((th + ph) % 3) * 0.3));
      }
      break;
    }
    case "afro": {
      const k: [number, number][] = [[0, 53], [35, 56], [60, 68], [95, 92], [180, 118]];
      const edge = degKeys(k);
      const g = headShell({ thB: edge, thick: (u) => 0.4 + 6.4 * Math.pow(Math.max(0, 1 - u ** 2.2), 0.55) });
      hair.add(new THREE.Mesh(g, std(hairColor, { roughness: 1 })));
      hairTop = () => 6.8;
      break;
    }
    case "iroquoise": {
      shell(K_COURT, 0.35, 0.12, { m: std(hairColor, { roughness: 1, transparent: true, opacity: 0.85 }) });
      for (let i = 0; i < 9; i++) {
        const th = deg(-40 + i * 16), phi = th < 0 ? 0 : Math.PI;
        const p = headPt(Math.abs(th), phi, 0.2);
        const n = headN(p);
        const fin = new THREE.Mesh(new THREE.ConeGeometry(2.1, 7 - Math.abs(i - 3) * 0.5, 4), hairM);
        fin.scale.set(0.35, 1, 1);
        fin.position.copy(p).addScaledVector(n, 2.6);
        fin.quaternion.setFromUnitVectors(UP, n);
        hair.add(fin);
      }
      hairTop = () => 7;
      break;
    }
    case "pics": {
      shell(K_COURT, 1.5, 0.25);
      for (let th = 12; th <= 100; th += 16) for (let ph = -180; ph < 180; ph += 360 / Math.max(4, Math.round(10 * Math.sin(deg(th))))) {
        const t = deg(th), p = deg(ph);
        if (Math.abs(ph) < 70 && th > 35) continue; // le front reste dégagé
        const base = headPt(t, p, 1);
        const n = headN(base);
        const sp = new THREE.Mesh(new THREE.ConeGeometry(1.6, 8, 6), hairM);
        sp.position.copy(base).addScaledVector(n, 3.6);
        sp.quaternion.setFromUnitVectors(UP, n);
        hair.add(sp);
      }
      hairTop = () => 8;
      break;
    }
    case "dreads": {
      shell(K_COURT, 1.5, 0.25);
      const edge = degKeys(K_COURT);
      for (let ph = 105; ph <= 255; ph += 15) {
        const p = deg(ph), start = headPt(edge(p) - deg(10), p, 1.2);
        const out = new THREE.Vector3(start.x, 0, start.z).normalize();
        const end = start.clone().addScaledVector(out, 2.5).add(new THREE.Vector3(0, -11 - (ph % 30 ? 2 : 0), 0));
        along(lump(new THREE.CapsuleGeometry(1.15, 10, 4, 8), start.clone().lerp(end, 0.5)), start, end);
      }
      for (let th = 10; th <= 50; th += 20) for (let ph = -160; ph <= 160; ph += 40) lump(new THREE.CapsuleGeometry(1.1, 3, 4, 8), headPt(deg(th), deg(ph), 2)).quaternion.setFromUnitVectors(UP, headN(headPt(deg(th), deg(ph))).applyAxisAngle(new THREE.Vector3(1, 0, 0), 1.2));
      break;
    }
    default: shell(K_COURT, 1.5);
  }
  hair.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });

  // ── Barbe et moustache (couleur des cheveux) ──
  const vis = slot("visage");
  const v = it.visage.style;
  /** Les parties « coque » de la barbe : remplacées par une barbe taillée dans la peau quand le vrai modèle est chargé. */
  const beardMesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.userData.base = "barbe"; return o; };
  /** La barbe : une coque sur le bas du visage, fondue sur les bords. */
  const beard = (top: [number, number][], t: number, phiMax = 100, m: THREE.Material = hairM, bottom = 154) => {
    const g = headShell({ phi0: -deg(phiMax), phi1: deg(phiMax), thA: degKeys(top), thB: () => deg(bottom), nPhi: 40, nTh: 16, thick: (u, w) => t * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.6 + 0.05)), 0.5) * Math.pow(Math.sin(Math.PI * w), 0.35) });
    vis.add(beardMesh(g, m));
  };
  /** La moustache : deux ailes qui partent sous le nez, épaisses au centre, effilées et un peu tombantes aux coins. */
  const stache = (w: number, r = 0.85) => {
    for (const sd of [-1, 1]) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        pts.push(facePt(sd * (0.15 + u * (w / 2 + 0.6)), FACE.mouthY + 1.45 - 0.55 * u * u, 0.3 + r * 0.55 * (1 - u * 0.5)).p);
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const g = new THREE.TubeGeometry(curve, 16, r, 8);
      const pos = g.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        const t = Math.floor(i / 9) / 16, c = curve.getPoint(t);
        const v = new THREE.Vector3().fromBufferAttribute(pos as THREE.BufferAttribute, i).sub(c);
        v.multiplyScalar(1 - 0.7 * t * t);
        v.y *= 0.75;
        pos.setXYZ(i, c.x + v.x, c.y + v.y, c.z + v.z);
      }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, hairM);
      m.userData.stache = true;
      vis.add(m);
    }
  };
  const avantBarbe = vis.children.length;
  switch (v) {
    case "moustache": stache(4.4); break;
    case "crayon": stache(4.6, 0.35); break;
    case "guidon": {
      stache(4.6);
      for (const s of [-1, 1]) vis.add(onFace(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.45, 6, 12, Math.PI * 1.2), hairM), s * 3.6, FACE.mouthY + 1.8, 0.7).rotateZ(s > 0 ? -0.4 : Math.PI + 0.4));
      break;
    }
    case "bouc": {
      vis.add(beardMesh(headShell({ skin: true, phi0: -deg(26), phi1: deg(26), thA: () => deg(126), thB: () => deg(150), nPhi: 12, nTh: 10, thick: (u, w) => 1.1 * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.1)) ** 0.5 * Math.sin(Math.PI * w) ** 0.4 }), hairM));
      break;
    }
    case "mousquetaire": {
      stache(4, 0.6);
      vis.add(beardMesh(headShell({ skin: true, phi0: -deg(14), phi1: deg(14), thA: () => deg(127), thB: () => deg(150), nPhi: 8, nTh: 10, thick: (u, w) => 1.4 * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.1)) ** 0.5 * Math.sin(Math.PI * w) ** 0.4 }), hairM));
      break;
    }
    case "pointe": {
      vis.add(beardMesh(headShell({ skin: true, phi0: -deg(22), phi1: deg(22), thA: () => deg(128), thB: () => deg(150), nPhi: 10, nTh: 10, thick: (u, w) => 1 * Math.sin(Math.PI * Math.min(1, u * 1.3 + 0.1)) ** 0.5 * Math.sin(Math.PI * w) ** 0.4 }), hairM));
      const a = facePt(...fm(0, -9.2), 0.8).p, b = a.clone().add(new THREE.Vector3(0, -4.5, -2.5));
      const cone = along(new THREE.Mesh(new THREE.ConeGeometry(1.6, a.distanceTo(b), 10), hairM), a, b);
      cone.quaternion.setFromUnitVectors(UP, a.clone().sub(b).normalize());
      vis.add(cone);
      stache(4.2, 0.6);
      break;
    }
    case "rouflaquettes":
      for (const s of [-1, 1]) vis.add(beardMesh(headShell({ skin: true, phi0: s > 0 ? deg(58) : -deg(100), phi1: s > 0 ? deg(100) : -deg(58), thA: () => deg(78), thB: () => deg(128), nPhi: 12, nTh: 12, thick: (u, w) => 1.3 * Math.sin(Math.PI * u) ** 0.4 * Math.sin(Math.PI * w) ** 0.4 }), hairM));
      stache(4.4);
      break;
    case "favoris":
      for (const s of [-1, 1]) vis.add(beardMesh(headShell({ skin: true, phi0: s > 0 ? deg(68) : -deg(98), phi1: s > 0 ? deg(98) : -deg(68), thA: () => deg(80), thB: () => deg(116), nPhi: 10, nTh: 10, thick: (u, w) => 0.9 * Math.sin(Math.PI * u) ** 0.4 * Math.sin(Math.PI * w) ** 0.4 }), hairM));
      break;
    case "collier": beard([[0, 136], [50, 128], [80, 112], [100, 96]], 0.8, 100, hairM, 148); break;
    case "troisjours": beard([[0, 106], [40, 104], [70, 98], [100, 88]], 0.22, 100, std(hairColor, { roughness: 1, transparent: true, opacity: 0.55 })); break;
    case "barbe": case "hirsute-moustache": case "barbe-guidon": beard([[0, 108], [30, 106], [70, 100], [100, 88]], 1.2); stache(4.4); break;
    case "barbe-longue":
    case "viking": {
      beard([[0, 108], [30, 106], [70, 100], [100, 88]], 1.4);
      stache(4.4);
      // La grande barbe descend en avançant : elle passe devant la poitrine sans s'y enfoncer.
      const a = facePt(...fm(0, -7.6), 1.6).p, b = a.clone().add(new THREE.Vector3(0, -8, -7));
      // Une masse arrondie, large sous le menton et qui s'effile en pointe douce.
      const bg = new THREE.SphereGeometry(1, 18, 14);
      const bp = bg.getAttribute("position");
      for (let i = 0; i < bp.count; i++) {
        const t = (1 - bp.getY(i)) / 2; // 1 côté menton
        bp.setXYZ(i, bp.getX(i) * 4.3 * (0.3 + 0.7 * Math.sqrt(t)), bp.getY(i) * a.distanceTo(b) * 0.55, bp.getZ(i) * 2.6 * (0.4 + 0.6 * t));
      }
      bg.computeVertexNormals();
      const longue = along(new THREE.Mesh(bg, hairM), a, b);
      longue.userData.barbeLongue = true;
      vis.add(longue);
      if (v === "viking") for (const s of [-1, 1]) {
        const p0 = facePt(...fm(s * 3.2, -8.2), 1.2).p, p1 = p0.clone().add(new THREE.Vector3(s * 0.6, -7.5, -6));
        for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1.05 - k * 0.08, 10, 8), hairM); m.position.copy(p0).lerp(p1, k / 3); m.userData.perle = true; vis.add(m); }
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.3, 6, 12), metal("#c9a227"));
        ring.position.copy(p1).add(new THREE.Vector3(0, 0.8, 0));
        ring.rotation.x = Math.PI / 2;
        ring.userData.perle = true;
        vis.add(ring);
      }
      break;
    }
  }
  // La barbe sculptée s'efface quand la barbe en mèches est chargée (les perles viking restent).
  for (const c of vis.children.slice(avantBarbe)) c.traverse((o) => { if (!o.userData.perle) o.userData.barbeSculptee = true; });
  vis.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });
  // Ce qui est fait de poils (cheveux, moustaches, longues barbes) : le vrai modèle y pose des brins (mesh.ts).
  for (const g of [hair, vis, torsoHair]) g.traverse((o) => {
    if (o instanceof THREE.Mesh && !o.userData.base && (o.material === hairM || o.name === "slot-coupe-dos")) o.userData.poil = true;
  });

  // ── Lunettes ──
  const yeux = slot("yeux");
  if (it.yeux.style) {
    const ys = it.yeux.style;
    const fm = ys === "cyber" ? glow(it.yeux.color!, 1.4) : std(it.yeux.color!, { metalness: 0.4, roughness: 0.35 });
    const ey = FACE.eyeY;
    const front = (x: number, y = ey, off = 2.1) => facePt(x, y, off);
    const lens = (x: number, r: number, color: string, opacity: number, sx = 1, sy = 1) => {
      const { p } = front(x);
      const l = new THREE.Mesh(new THREE.CircleGeometry(r, 24), std(color, { roughness: 0.05, metalness: 0.3, transparent: opacity < 1, opacity }));
      l.position.copy(p);
      orient(l, new THREE.Vector3(Math.sign(x) * 0.18, 0, -1));
      l.scale.set(sx, sy, 1);
      yeux.add(l);
    };
    const rim = (x: number, r: number, segs: number, sx = 1, sy = 1, rot = 0, arc = Math.PI * 2, t = 0.42) => {
      const { p } = front(x);
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, segs, arc), fm);
      m.position.copy(p);
      orient(m, new THREE.Vector3(Math.sign(x) * 0.18, 0, -1));
      m.rotateZ(rot);
      m.scale.set(sx, sy, 1);
      yeux.add(m);
      return m;
    };
    const temples = (y = ey + 0.4, off = 2.1) => {
      for (const s of [-1, 1]) {
        const a = front(s * (FACE.eyeX + 2.9), y, off).p;
        const th = Math.acos(Math.max(-1, Math.min(1, y / HY)));
        const pts = [a, headPt(th, s * deg(62), 0.9), headPt(th, s * deg(80), 0.6), headPt(th + deg(6), s * deg(98), 0.5)];
        yeux.add(new THREE.Mesh(tube(pts, 0.32), fm));
      }
    };
    const bridge = (y = ey + 0.5) => {
      const a = front(-1.5, y).p, b = front(1.5, y).p;
      yeux.add(along(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, a.distanceTo(b) + 0.4, 6), fm), a, b));
    };
    switch (ys) {
      case "rondes": for (const s of [-1, 1]) rim(s * FACE.eyeX, 2.7, 24); bridge(); temples(); break;
      case "carrees": for (const s of [-1, 1]) rim(s * FACE.eyeX, 3.2, 4, 1.15, 0.85, Math.PI / 4); bridge(); temples(); break;
      case "retro": for (const s of [-1, 1]) rim(s * FACE.eyeX, 3.2, 4, 1.2, 0.9, Math.PI / 4, Math.PI * 2, 0.75); bridge(); temples(); break;
      case "soleil":
        for (const s of [-1, 1]) { rim(s * FACE.eyeX, 2.9, 24); lens(s * FACE.eyeX, 2.8, "#0b0b0c", 0.92); }
        bridge(); temples();
        break;
      case "aviateur":
        for (const s of [-1, 1]) { rim(s * FACE.eyeX, 2.8, 24, 1, 1.15, 0, Math.PI * 2, 0.3).position.y -= 0.4; lens(s * FACE.eyeX, 2.7, it.yeux.color2 ?? "#3a2a0a", 0.8, 1, 1.15); }
        bridge(ey + 1.6); bridge(ey + 0.6); temples(ey + 1.2);
        break;
      case "demi": for (const s of [-1, 1]) rim(s * FACE.eyeX, 2.7, 24, 1.05, 0.9, Math.PI, Math.PI); bridge(ey - 0.4); temples(ey - 0.2); break;
      case "protection": {
        for (const s of [-1, 1]) { rim(s * FACE.eyeX, 2.9, 20, 1, 1, 0, Math.PI * 2, 0.55); lens(s * FACE.eyeX, 2.8, "#e8f0d8", 0.25); }
        bridge(); temples();
        for (const s of [-1, 1]) {
          const sh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.6, 4), fm);
          sh.position.copy(headPt(deg(84), s * deg(58), 1.4));
          orient(sh, headN(sh.position).setY(0), new THREE.Vector3(1, 0, 0).multiplyScalar(s));
          yeux.add(sh);
        }
        break;
      }
      case "masque": {
        // Lunettes-masque de soudeur : deux oculaires et une sangle autour de la tête.
        for (const s of [-1, 1]) {
          const { p } = front(s * FACE.eyeX, ey, 1.4);
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 2.2, 20), fm);
          cup.position.copy(p);
          orient(cup, new THREE.Vector3(s * 0.15, 0, -1), UP);
          yeux.add(cup);
          const gl = new THREE.Mesh(new THREE.CircleGeometry(2.5, 20), std(it.yeux.color2 ?? "#1d2a10", { roughness: 0.05, metalness: 0.5 }));
          gl.position.copy(front(s * FACE.eyeX, ey, 2.55).p);
          orient(gl, new THREE.Vector3(s * 0.15, 0, -1));
          yeux.add(gl);
        }
        bridge();
        const th = Math.acos((ey + 0.4) / HY);
        const pts: THREE.Vector3[] = [];
        for (let ph = 62; ph <= 298; ph += 12) pts.push(headPt(th, deg(ph), Math.max(0.7, hairTop(th, deg(ph)) + 0.4)));
        yeux.add(new THREE.Mesh(tube(pts, 0.7), std("#1a1a1c")));
        break;
      }
      case "visiere": {
        // Une visière d'une seule pièce, teintée, qui fait le tour des yeux.
        const g = new THREE.CylinderGeometry(12, 12, 3.8, 32, 1, true, Math.PI - 0.95, 1.9);
        const m = new THREE.Mesh(g, std(it.yeux.color!, { transparent: true, opacity: 0.55, side: THREE.DoubleSide, roughness: 0.05, metalness: 0.3, emissive: it.yeux.color!, emissiveIntensity: 0.25 }));
        m.scale.set(0.95, 1, 1);
        m.position.set(0, ey + 0.2, 0);
        yeux.add(m);
        temples(ey + 0.2, 2.5);
        break;
      }
      case "cyber": for (const s of [-1, 1]) { rim(s * FACE.eyeX, 3.1, 4, 1.25, 0.6, Math.PI / 4, Math.PI * 2, 0.35); lens(s * FACE.eyeX, 2.4, "#1a1a1c", 0.75, 1.2, 0.55); } bridge(ey); temples(ey); break;
      case "loupe": {
        const th = deg(58);
        const pts: THREE.Vector3[] = [];
        for (let ph = 0; ph <= 360; ph += 15) pts.push(headPt(th, deg(ph), Math.max(0.8, hairTop(th, deg(ph)) + 0.5)));
        yeux.add(new THREE.Mesh(tube(pts, 0.75, true), fm));
        const top = headPt(th, 0, 1.5);
        const arm = along(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 4, 8), fm), top, front(FACE.eyeX, ey + 1.5, 3.2).p);
        yeux.add(arm);
        const { p } = front(FACE.eyeX, ey, 3.4);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 3, 18), fm);
        barrel.position.copy(p);
        orient(barrel, new THREE.Vector3(0.18, 0, -1), UP);
        yeux.add(barrel);
        const gl = new THREE.Mesh(new THREE.CircleGeometry(2.1, 18), std("#d8e8c0", { roughness: 0.05, transparent: true, opacity: 0.6 }));
        gl.position.copy(front(FACE.eyeX, ey, 4.95).p);
        orient(gl, new THREE.Vector3(0.18, 0, -1));
        yeux.add(gl);
        break;
      }
      case "monocle": {
        rim(FACE.eyeX, 2.7, 24, 1, 1, 0, Math.PI * 2, 0.5);
        const a = front(FACE.eyeX + 1.8, ey - 2, 2.1).p, b = a.clone().add(new THREE.Vector3(1.5, -7, 1));
        yeux.add(along(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, a.distanceTo(b), 4), fm), a, b));
        break;
      }
    }
  }

  // ── Oreilles ──
  const oreilles = slot("oreilles");
  if (it.oreilles.style) {
    const os = it.oreilles.style;
    const om = os === "diode" ? glow(it.oreilles.color!, 1.1) : metal(it.oreilles.color!, 0.25);
    const lobe = (s: number) => new THREE.Vector3(s * (EAR_X + 0.65), FACE.earY - 2.1, 0.9);
    const sides = os === "crayon" || os === "oreillette" ? [1] : [-1, 1];
    for (const s of sides) {
      const l = lobe(s);
      switch (os) {
        case "anneau": case "anneaux": {
          const n = os === "anneaux" ? 2 : 1;
          for (let k = 0; k < n; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.2 - k * 0.15, 0.22, 6, 16), om); r.position.copy(l).add(new THREE.Vector3(0.1, -1.1, k * 0.9)); r.rotation.y = Math.PI / 2; oreilles.add(r); }
          break;
        }
        case "clou": { const c = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), om); c.position.copy(l); oreilles.add(c); break; }
        case "eclair": {
          const sh = new THREE.Shape([[0.4, 1.6], [-0.6, -0.1], [0.1, -0.1], [-0.4, -1.6], [0.7, 0.3], [0, 0.3], [0.6, 1.6]].map(([x, y]) => new THREE.Vector2(x, y)));
          const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }), om);
          m.position.copy(l).add(new THREE.Vector3(s * 0.2, -2.2, 0));
          m.rotation.y = s * Math.PI / 2;
          oreilles.add(m);
          break;
        }
        case "diode": {
          // Une LED pendue au lobe : le dôme allumé, ses deux pattes.
          const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 1, 4, 10), om);
          d.position.copy(l).add(new THREE.Vector3(s * 0.2, -3.4, 0));
          oreilles.add(d);
          for (const dz of [-0.35, 0.35]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 4), metal("#c8ccd2")); leg.position.copy(l).add(new THREE.Vector3(s * 0.2, -1.6, dz)); oreilles.add(leg); }
          break;
        }
        case "resistance": {
          const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.6, 4, 10), std("#d8c08a"));
          body.position.copy(l).add(new THREE.Vector3(s * 0.2, -3, 0));
          oreilles.add(body);
          ["#6b3a1a", "#111111", "#c0392b"].forEach((c, i) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.28, 10), std(c)); b.position.copy(body.position).add(new THREE.Vector3(0, 0.6 - i * 0.55, 0)); oreilles.add(b); });
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 4), metal("#c8ccd2"));
          leg.position.copy(l).add(new THREE.Vector3(s * 0.2, -1.2, 0));
          oreilles.add(leg);
          break;
        }
        case "ecarteur": { const r = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.35, 8, 16), om); r.position.copy(l).add(new THREE.Vector3(s * 0.1, -0.3, 0)); r.rotation.y = Math.PI / 2; oreilles.add(r); break; }
        case "crayon": {
          const p = new THREE.Vector3(s * (EAR_X + 1.65), FACE.earY + 2.6, 0.6);
          const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 9, 6), std(it.oreilles.color!));
          c.position.copy(p);
          c.rotation.x = Math.PI / 2 - 0.25;
          oreilles.add(c);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 6), std("#e0c08a"));
          tip.position.copy(p).add(new THREE.Vector3(0, -1.2, -5.1));
          tip.rotation.x = -Math.PI / 2 - 0.25;
          oreilles.add(tip);
          break;
        }
        case "oreillette": {
          const b = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 10), std(it.oreilles.color!, { roughness: 0.3 }));
          b.position.set(s * (EAR_X + 1.45), FACE.earY, 0.2);
          oreilles.add(b);
          const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 3.2, 4, 8), std(it.oreilles.color!, { roughness: 0.3 }));
          stem.position.set(s * (EAR_X + 1.45), FACE.earY - 2.4, -0.8);
          stem.rotation.x = 0.35;
          oreilles.add(stem);
          const led = new THREE.Mesh(new THREE.SphereGeometry(0.3, 6, 6), glow("#ffc700"));
          led.position.set(s * (EAR_X + 2.65), FACE.earY + 0.2, 0.2);
          oreilles.add(led);
          break;
        }
      }
    }
  }

  // ── Couvre-chef ──
  const tete = slot("tete");
  const ts = it.tete.style;
  if (ts) {
    const hm = std(it.tete.color!, { roughness: 0.55 });
    const c2 = std(it.tete.color2 ?? "#1a1a1c", { roughness: 0.5 });
    const hatLine = degKeys(K_HAT);
    /** Une calotte qui coiffe le crâne jusqu'à la ligne du chapeau. */
    const dome = (off: number, m: THREE.Material = hm, extra?: (u: number) => number, keys = K_HAT) => {
      const g = headShell({ thB: degKeys(keys), thick: (u) => off + (extra ? extra(u) : 0) });
      const d = new THREE.Mesh(g, m);
      d.castShadow = true;
      tete.add(d);
      return d;
    };
    /** Un anneau qui suit une ligne de la tête (bord de bonnet, bandeau), au-dessus de la chevelure. */
    const band = (thOf: (phi: number) => number, off: number, r: number, m: THREE.Material = hm, follow = true) => {
      const pts: THREE.Vector3[] = [];
      for (let ph = -180; ph < 180; ph += 10) { const p = deg(ph), th = thOf(p); pts.push(headPt(th, p, follow ? Math.max(off, pinched(th, p) + r + 0.2) : off)); }
      const m2 = new THREE.Mesh(tube(pts, r, true, 8), m);
      tete.add(m2);
      return m2;
    };
    /** Un arceau d'une oreille à l'autre, par-dessus la tête (casque audio, cache-oreilles, antennes). */
    const arch = (r: number, m: THREE.Material, tilt = 0) => {
      const pts: THREE.Vector3[] = [];
      for (let a = -84; a <= 84; a += 7) {
        const th = deg(Math.abs(a)), ph = (a < 0 ? -1 : 1) * Math.PI / 2 + tilt;
        pts.push(headPt(th, ph, Math.max(1.2, pinched(th, ph) + r + 0.3)));
      }
      tete.add(new THREE.Mesh(tube(pts, r, false, 8), m));
    };
    /** Un bord plat (visière, bord de chapeau) qui part de la ligne du chapeau vers l'extérieur. */
    const brim = (thOf: (phi: number) => number, off: number, width: (phi: number) => number, drop: number, m: THREE.Material = hm, phi0 = -Math.PI, phi1 = Math.PI) => {
      const pos: number[] = [], idx: number[] = [];
      const n = 48;
      for (let i = 0; i <= n; i++) {
        const ph = phi0 + ((phi1 - phi0) * i) / n, th = thOf(ph);
        const a = headPt(th, ph, off);
        const out = new THREE.Vector3(a.x, 0, a.z).normalize();
        const b = a.clone().addScaledVector(out, width(ph)).add(new THREE.Vector3(0, -drop * Math.min(1, width(ph) / 4), 0));
        pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
        if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const mm = (m as THREE.MeshStandardMaterial).clone();
      mm.side = THREE.DoubleSide;
      const mesh = new THREE.Mesh(g, mm);
      mesh.castShadow = true;
      tete.add(mesh);
      return mesh;
    };
    /** Un chapeau à bord horizontal : sa base est un plan à la hauteur y0. */
    const FLAT = deg(62), y0 = HY * Math.cos(FLAT);
    const crown = (h: number, top: number, m: THREE.Material = hm, flare = 0) => {
      const g = new THREE.CylinderGeometry(1 - top, 1 + flare, h, 32);
      const c = new THREE.Mesh(g, m);
      c.scale.set((HX + 2.2) * Math.sin(FLAT), 1, (HZ + 2.2) * Math.sin(FLAT));
      c.position.y = y0 + h / 2;
      c.castShadow = true;
      tete.add(c);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(1, 32), m);
      cap.rotation.x = -Math.PI / 2;
      cap.scale.set((HX + 2.2) * Math.sin(FLAT) * (1 - top), (HZ + 2.2) * Math.sin(FLAT) * (1 - top), 1);
      cap.position.y = y0 + h;
      tete.add(cap);
      return c;
    };
    const flatBrim = (w: number, m: THREE.Material = hm) => {
      const r = new THREE.Mesh(new THREE.RingGeometry(1, 1 + w / ((HX + 2.2) * Math.sin(FLAT)), 40, 1), (() => { const x = (m as THREE.MeshStandardMaterial).clone(); x.side = THREE.DoubleSide; return x; })());
      r.rotation.x = -Math.PI / 2;
      r.scale.set((HX + 2.2) * Math.sin(FLAT), (HZ + 2.2) * Math.sin(FLAT), 1);
      r.position.y = y0 + 0.2;
      tete.add(r);
      return r;
    };
    switch (ts) {
      case "casquette":
      case "envers": {
        dome(2.2);
        const back = ts === "envers";
        brim(hatLine, 2.2, (ph) => Math.max(0, Math.cos(ph - (back ? Math.PI : 0))) ** 1.5 * 7.5, 1.2, hm, back ? Math.PI - 1.2 : -1.2, back ? Math.PI + 1.2 : 1.2);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), c2);
        b.position.copy(headPt(0, 0, 2.6));
        tete.add(b);
        if (it.tete.color2) band(hatLine, 2.25, 0.35, c2, false);
        break;
      }
      case "bonnet": {
        dome(2.4, hm, (u) => 1.6 * (1 - u) ** 2);
        band(hatLine, 2.6, 1.5, hm, false);
        const pom = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 10), std(it.tete.color2 ?? "#f2f2f2", { roughness: 1 }));
        pom.position.copy(headPt(0, 0, 5.4));
        tete.add(pom);
        break;
      }
      case "bandeau": {
        band(degKeys([[0, 52], [90, 72], [180, 86]]), 1.6, 1.05);
        const knot = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), hm);
        knot.position.copy(headPt(deg(86), Math.PI, Math.max(1.6, pinched(deg(86), Math.PI) + 1.2)));
        tete.add(knot);
        for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5, 0.4), hm); t.position.copy(knot.position).add(new THREE.Vector3(s * 1.2, -2.6, 0.6)); t.rotation.z = s * 0.3; tete.add(t); }
        break;
      }
      case "chantier": {
        dome(2.6, hm, (u) => 0.8 * (1 - u));
        brim(hatLine, 2.6, (ph) => 1.6 + 2.4 * Math.max(0, Math.cos(ph)) ** 2, 0.8);
        const ridge = new THREE.Mesh(new THREE.TorusGeometry(HY + 3.2, 0.9, 6, 24, Math.PI * 0.62), hm);
        ridge.rotation.y = Math.PI / 2;
        ridge.rotation.z = Math.PI / 2 - Math.PI * 0.31;
        ridge.scale.set(1, 1, 0.9);
        tete.add(ridge);
        if (it.tete.color2) { const l = new THREE.Mesh(new THREE.CircleGeometry(1.3, 16), glow(it.tete.color2, 0.6)); l.position.copy(headPt(deg(40), 0, 3.5)); orient(l, headN(l.position)); tete.add(l); }
        break;
      }
      case "audio": {
        arch(1.0, hm);
        // Les écouteurs se posent sur la chevelure (une coupe afro les écarterait).
        const out = Math.max(1.6, pinched(Math.PI / 2, Math.PI / 2) + 1.4);
        for (const s of [-1, 1]) {
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 2.6, 20), std(it.tete.color2 ?? "#ffc700"));
          cup.position.set(s * (EAR_X + 0.55 + out), FACE.earY, 0.4);
          cup.rotation.z = Math.PI / 2;
          tete.add(cup);
          const pad = new THREE.Mesh(new THREE.TorusGeometry(3, 0.8, 8, 20), hm);
          pad.position.set(s * (EAR_X - 0.45 + out), FACE.earY, 0.4);
          pad.rotation.y = Math.PI / 2;
          tete.add(pad);
        }
        break;
      }
      case "chapeau": {
        crown(8.5, 0.12);
        flatBrim(4.2);
        const b = crown(2, 0.0, c2);
        b.scale.x *= 1.02; b.scale.z *= 1.02;
        break;
      }
      case "haut-de-forme": {
        crown(15, -0.04);
        flatBrim(3.4);
        const b = crown(2.4, 0, c2);
        b.scale.x *= 1.02; b.scale.z *= 1.02;
        break;
      }
      case "bob": {
        crown(5.5, 0.15);
        const dome2 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), hm);
        dome2.scale.set((HX + 2.2) * Math.sin(FLAT) * 0.85, 3, (HZ + 2.2) * Math.sin(FLAT) * 0.85);
        dome2.position.y = y0 + 5.5;
        tete.add(dome2);
        const b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.4, 2.6, 32, 1, true), (() => { const x = hm.clone(); x.side = THREE.DoubleSide; return x; })());
        b.scale.set((HX + 2.2) * Math.sin(FLAT), 1, (HZ + 2.2) * Math.sin(FLAT));
        b.position.y = y0 + 0.6;
        tete.add(b);
        break;
      }
      case "beret": {
        const b = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), hm);
        b.scale.set(12, 3.4, 12);
        b.position.set(1.2, HY - 0.6, 0.8);
        b.rotation.z = -0.2;
        tete.add(b);
        band(degKeys([[0, 48], [90, 58], [180, 66]]), 1.9, 0.9, hm, true);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 1.6, 6), hm);
        stem.position.set(0.5, HY + 3.1, 0.8);
        tete.add(stem);
        break;
      }
      case "couronne": {
        const gold = metal(it.tete.color!, 0.25);
        const ring = crown(3.4, 0, gold);
        ring.scale.x *= 1.0;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const sp = new THREE.Mesh(new THREE.ConeGeometry(1.5, 4.4, 6), gold);
          sp.position.set(Math.sin(a) * (HX + 2.2) * Math.sin(FLAT), y0 + 5.4, -Math.cos(a) * (HZ + 2.2) * Math.sin(FLAT));
          tete.add(sp);
        }
        const gem = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), std("#d8322a", { roughness: 0.15 }));
        gem.position.set(0, y0 + 1.7, -(HZ + 2.2) * Math.sin(FLAT) - 0.6);
        tete.add(gem);
        break;
      }
      case "soudure": {
        // Le masque de soudeur relevé : il repose sur le haut du crâne, sa vitre noire vers le ciel.
        dome(1.9, c2, undefined, [[0, 60], [90, 66], [180, 80]]);
        const g = new THREE.SphereGeometry(HY + 4.5, 28, 10, -0.95 + Math.PI / 2 + Math.PI, 1.9, deg(8), deg(48));
        const shield = new THREE.Mesh(g, (() => { const x = hm.clone(); x.side = THREE.DoubleSide; return x; })());
        shield.scale.set(0.95, 1, 1.0);
        shield.position.y = -1.5;
        tete.add(shield);
        const win = new THREE.Mesh(new THREE.SphereGeometry(HY + 4.7, 12, 4, -0.35 + Math.PI / 2 + Math.PI, 0.7, deg(22), deg(16)), std("#111111", { roughness: 0.05, metalness: 0.6, side: THREE.DoubleSide }));
        win.scale.set(0.95, 1, 1);
        win.position.y = -1.5;
        tete.add(win);
        for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1, 12), c2); h.position.set(s * (HX + 2.3), 3.6, 0); h.rotation.z = Math.PI / 2; tete.add(h); }
        break;
      }
      case "frontale": {
        const line = degKeys([[0, 46], [90, 70], [180, 88]]);
        band(line, 1.8, 0.8, std("#1a1a1c"), true);
        const p = headPt(line(0), 0, Math.max(1.8, pinched(line(0), 0) + 1.6));
        const box = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.8, 2.4), hm);
        box.position.copy(p).add(new THREE.Vector3(0, 0, -0.6));
        tete.add(box);
        const lens2 = new THREE.Mesh(new THREE.CircleGeometry(1.1, 16), glow(it.tete.color2 ?? "#fff3c0", 2));
        lens2.position.copy(box.position).add(new THREE.Vector3(0, 0, -1.25));
        lens2.rotation.y = Math.PI;
        tete.add(lens2);
        break;
      }
      case "bandana": {
        dome(2.0, hm, undefined, [[0, 57], [60, 63], [95, 78], [180, 92]]);
        const k = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 8), hm);
        k.position.copy(headPt(deg(92), Math.PI, 2.2));
        tete.add(k);
        for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4.5, 4), hm); t.position.copy(k.position).add(new THREE.Vector3(s * 1.3, -2.4, 0.8)); t.rotation.set(0.3, 0, Math.PI + s * 0.35); tete.add(t); }
        if (it.tete.color2) for (let ph = -150; ph <= 150; ph += 50) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.55, 8), decal(it.tete.color2)); const pp = headPt(deg(36), deg(ph), 2.05); d.position.copy(pp); orient(d, headN(pp)); tete.add(d); }
        break;
      }
      case "cache-oreilles": {
        arch(0.7, std("#1a1a1c"));
        const out = Math.max(1.3, pinched(Math.PI / 2, Math.PI / 2) + 1.2);
        for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(3.6, 14, 12), std(it.tete.color!, { roughness: 1 })); f.position.set(s * (EAR_X + 0.55 + out), FACE.earY, 0.6); f.scale.set(0.7, 1, 1); tete.add(f); }
        break;
      }
      case "helice": {
        // La casquette à hélice : quartiers jaune et noir, l'hélice tourne.
        const g = headShell({ thB: degKeys(K_HAT), thick: () => 2.2 });
        const cols = g.getAttribute("position");
        const colors: number[] = [];
        const ca = new THREE.Color(it.tete.color!), cb = new THREE.Color(it.tete.color2 ?? "#1a1a1c");
        for (let i = 0; i < cols.count; i++) { const ph = Math.atan2(cols.getX(i), -cols.getZ(i)); const c = Math.floor(((ph + Math.PI) / (Math.PI * 2)) * 6) % 2 ? ca : cb; colors.push(c.r, c.g, c.b); }
        g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
        tete.add(new THREE.Mesh(g, std("#ffffff", { vertexColors: true, roughness: 0.55 })));
        brim(hatLine, 2.2, (ph) => Math.max(0, Math.cos(ph)) ** 1.5 * 6, 1, c2, -1.1, 1.1);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.4, 6), metal("#c8ccd2"));
        post.position.set(0, HY + 3.4, 0);
        tete.add(post);
        const prop = new THREE.Group();
        prop.position.set(0, HY + 4.6, 0);
        for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(6, 0.25, 1.4), std(s > 0 ? it.tete.color! : it.tete.color2 ?? "#1a1a1c")); b.position.x = s * 3; b.rotation.x = s * 0.3; prop.add(b); }
        tete.add(prop);
        fx.push({ o: prop, spin: [0, 9, 0] });
        break;
      }
      case "antennes": {
        arch(0.6, std("#1a1a1c"), 0.25);
        for (const s of [-1, 1]) {
          const base = headPt(deg(30), s * Math.PI / 2 + 0.25, Math.max(1.2, pinched(deg(30), s * Math.PI / 2) + 0.9));
          const g = new THREE.Group();
          g.position.copy(base);
          const pts: THREE.Vector3[] = [];
          for (let k = 0; k <= 48; k++) { const a = k * 0.8; pts.push(new THREE.Vector3(Math.cos(a) * 0.6 + s * k * 0.04, k * 0.16, Math.sin(a) * 0.6)); }
          g.add(new THREE.Mesh(tube(pts, 0.14, false, 4), metal("#c8ccd2")));
          const ball = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 10), glow(it.tete.color!, 0.9));
          ball.position.set(s * 1.9, 8.2, 0);
          g.add(ball);
          tete.add(g);
          fx.push({ o: g, sway: 0.12, phase: s });
        }
        break;
      }
    }
  }
  // La règle d'or : rien devant les yeux, quel que soit le visage réglé. Ce qui entre dans la zone des yeux (une
  // frange sur une petite tête, le haut d'une barbe sur de grands yeux) en est repoussé, vers le haut ou le bas.
  clearEyes(head);
  return { head, torsoHair, fx, hairTop: (th: number, ph: number) => hairTop(th, ph), press: hairPress(it.tete.style) };
}

/** Le contrôle des yeux (tests) : aucun sommet de cheveux ou de couvre-chef devant les yeux. */
function clearEyes(head: THREE.Object3D) {
  const box = eyeBox();
  head.updateMatrixWorld(true);
  const inv = head.matrixWorld.clone().invert(), v = new THREE.Vector3();
  for (const name of ["slot-coupe", "slot-tete", "slot-visage", "slot-marque"]) {
    const g = head.getObjectByName(name);
    g?.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return;
      const m = o.matrixWorld.clone().premultiply(inv), mi = m.clone().invert();
      let pos = o.geometry.getAttribute("position") as THREE.BufferAttribute, copied = false;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m);
        if (!(Math.abs(v.x) < box.x && v.y > box.y0 && v.y < box.y1 && v.z < box.z)) continue;
        if (!copied) { o.geometry = o.geometry.clone(); pos = o.geometry.getAttribute("position") as THREE.BufferAttribute; copied = true; }
        v.y = v.y > FACE.eyeY + 0.4 ? box.y1 + 0.02 : box.y0 - 0.02;
        v.applyMatrix4(mi);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      if (copied) o.geometry.computeVertexNormals();
    });
  }
}
export const eyeBox = () => ({ x: FACE.eyeX + 3, y0: FACE.eyeY - 1.6, y1: EYE_CLEAR_Y, z: -5 });
