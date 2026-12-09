/**
 * Le gabarit du personnage : ses volumes (buste galbé, cou, tête ovale) décrits par des fonctions, pour que chaque
 * cosmétique se pose SUR la surface au lieu de la traverser. Tout article se place avec ces repères :
 * torsoPt (un point du buste), facePt / headPt (un point de la tête), et des patchs qui épousent ces surfaces.
 *
 * Repère du personnage : le devant regarde −z. Le buste est un groupe posé sur le bassin (y = 0 à la taille),
 * la tête un groupe posé dans le buste à y = HEAD_Y.
 */
import * as THREE from "three";

export const std = (color: THREE.ColorRepresentation, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
/** Un matériau posé à plat sur une surface (motif, maquillage, logo) : il passe devant sans scintiller. */
export const decal = (color: THREE.ColorRepresentation, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  std(color, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });
export const glow = (color: THREE.ColorRepresentation, k = 1.2) => std(color, { emissive: color, emissiveIntensity: k, roughness: 0.4 });
export const metal = (color: THREE.ColorRepresentation, rough = 0.3) => std(color, { metalness: 0.85, roughness: rough });

// ─── Le buste ───────────────────────────────────────────────────────────────────────────────────────────────
/** Le buste est un tour (lathe) d'ellipses : largeur ×SX, profondeur ×SZ. */
export const SX = 1.25, SZ = 0.78;
/** Profil du buste (rayon, hauteur) : bassin, taille, poitrine, épaules, base du cou. */
const PROFILE: [number, number][] = [[9.6, -3], [11, 0], [10.7, 9], [11.4, 18], [12.4, 27], [12.7, 33], [12.2, 38], [10.2, 42.5], [6.8, 45.4], [4.7, 46.6]];
const SPLINE = new THREE.SplineCurve(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)));
/** Le profil lissé, échantillonné du bas vers le haut. */
export const TORSO_PTS: THREE.Vector2[] = SPLINE.getPoints(60);
export const TORSO_TOP = 46.6, TORSO_BOT = -3;
/** Le rayon du buste à la hauteur y (repère du buste). Sous la taille, il s'évase pour couvrir le bassin (vestes longues). */
export function R(y: number): number {
  if (y <= TORSO_PTS[0].y) return Math.max(TORSO_PTS[0].x, 11.8 + Math.max(0, -y) * 0.08);
  for (let i = 1; i < TORSO_PTS.length; i++) {
    const a = TORSO_PTS[i - 1], b = TORSO_PTS[i];
    if (y <= b.y) {
      const r = a.x + ((y - a.y) / (b.y - a.y || 1)) * (b.x - a.x);
      return y < 2 ? Math.max(r, 11.8 + Math.max(0, -y) * 0.08) : r;
    }
  }
  return TORSO_PTS[TORSO_PTS.length - 1].x;
}
/**
 * Un point du buste : phi = 0 devant (−z), phi > 0 vers +x, phi = π dans le dos. off écarte de la surface.
 */
export function torsoPt(phi: number, y: number, off = 0): THREE.Vector3 {
  const r = R(y) + off;
  return new THREE.Vector3(r * SX * Math.sin(phi), y, -r * SZ * Math.cos(phi));
}
/** La normale (horizontale) du buste en phi. */
export function torsoN(phi: number): THREE.Vector3 {
  return new THREE.Vector3(Math.sin(phi) / SX, 0, -Math.cos(phi) / SZ).normalize();
}
/** L'angle phi du point du buste d'abscisse x, sur la face avant. */
export const phiOfX = (x: number, y: number, off = 0) => Math.asin(Math.max(-1, Math.min(1, x / ((R(y) + off) * SX))));

/** Le buste lui-même (la peau ou le haut qui le couvre). */
export function torsoGeometry(off = 0, y0 = TORSO_BOT, y1 = TORSO_TOP, phiGap = 0): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const n = Math.max(4, Math.round((y1 - y0) / 1.2));
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n;
    pts.push(new THREE.Vector2(R(y) + off, y));
  }
  // Le tour de three place phi = 0 vers +z : on centre l'ouverture éventuelle sur le devant (−z, phi = π).
  const g = new THREE.LatheGeometry(pts, 40, Math.PI + phiGap / 2, Math.PI * 2 - phiGap);
  g.scale(SX, 1, SZ);
  return g;
}

/**
 * Un patch qui épouse le buste : centré en (xc, yc) sur le devant (ou dans le dos si back), de largeur w et de hauteur h,
 * décollé de off. width(v) module la largeur selon la hauteur (0 en bas, 1 en haut) : cravate, poche, logo.
 */
export function torsoPatch(xc: number, yc: number, w: number, h: number, off: number, o: { back?: boolean; width?: (v: number) => number; nx?: number; ny?: number } = {}): THREE.BufferGeometry {
  const nx = o.nx ?? 6, ny = o.ny ?? 8;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= ny; j++) {
    const v = j / ny, y = yc - h / 2 + h * v;
    const ww = w * (o.width ? o.width(v) : 1);
    for (let i = 0; i <= nx; i++) {
      const u = i / nx, x = xc - ww / 2 + ww * u;
      let phi = phiOfX(x, y, off);
      if (o.back) phi = Math.PI - phi;
      const p = torsoPt(phi, y, off);
      pos.push(p.x, p.y, p.z);
      uv.push(o.back ? u : 1 - u, v);
    }
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    if (o.back) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Une bande qui fait le tour du buste à la hauteur y (rayures, ourlet, col). */
export function torsoRing(y: number, h: number, off: number): THREE.BufferGeometry {
  return torsoGeometry(off, y - h / 2, y + h / 2);
}

/** Un tube qui suit la surface du buste par une suite de points (phi, y) : bretelle, sangle, lacet. */
export function torsoTube(path: [number, number][], off: number, radius: number, closed = false): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(path.map(([phi, y]) => torsoPt(phi, y, off)), closed);
  return new THREE.TubeGeometry(curve, path.length * 8, radius, 6, closed);
}

/** Les épaules : deux rondeurs posées au sommet du buste, sous lesquelles partent les bras. */
export const SHOULDER = { x: 14.8, y: 38.2, r: 4.9 };
/** Le cou, dans le repère du buste. */
export const NECK = { r: 4.4, y0: 43, y1: 54 };
/** Le centre de la tête, dans le repère du buste. */
export const HEAD_Y = 55.5;

// ─── La tête ────────────────────────────────────────────────────────────────────────────────────────────────
/**
 * La tête est un ellipsoïde sculpté : demi-largeur HX, demi-hauteur HY, demi-profondeur HZ, puis la mâchoire
 * s'affine vers le menton (JAW_X), les tempes se creusent un peu, et le menton avance légèrement (CHIN_Z).
 */
export const HX = 9.0, HY = 10.8, HZ = 9.9;
/** Les repères du visage, dans le repère de la tête (proportions d'un vrai visage : yeux à mi-hauteur). */
export const FACE = { eyeX: 3.35, eyeY: 0.7, eyeR: 1.22, browY: 3.0, noseY: -2.4, mouthY: -5.9, earY: -0.4 };
/** Plus bas que cette hauteur, rien (cheveux, couvre-chef) ne doit passer devant les yeux. */
export const EYE_CLEAR_Y = 3.9;

const smooth = (t: number) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
/** Le facteur de largeur à la hauteur relative yn (−1 menton, +1 sommet) : tempes, pommettes, mâchoire, menton. */
export function jawX(yn: number): number {
  if (yn >= 0.15) return 1 - 0.05 * smooth((yn - 0.15) / 0.6);
  return 1 - 0.3 * Math.pow(smooth((0.15 - yn) / 1.15), 1.25);
}
/** Le facteur de profondeur à la hauteur relative yn, devant (front = true) ou derrière. */
export function jawZ(yn: number, front: boolean): number {
  if (front) return yn < -0.55 ? 1 - 0.06 * smooth((-0.55 - yn) / 0.45) : 1;
  // L'arrière du crâne est plein en haut, la nuque rentre en bas.
  return yn > 0 ? 1.03 : 1 - 0.18 * smooth(-yn / 0.9);
}
/** La fonction implicite de la tête : < 1 dedans, 1 sur la peau. */
export function headF(x: number, y: number, z: number): number {
  const yn = Math.max(-1, Math.min(1, y / HY));
  return (x / (HX * jawX(yn))) ** 2 + (y / HY) ** 2 + (z / (HZ * jawZ(yn, z < 0))) ** 2;
}

/** Un point de la tête : theta depuis le sommet (0) jusqu'au menton (π), phi = 0 devant (−z), > 0 vers +x. */
export function headPt(theta: number, phi: number, off = 0): THREE.Vector3 {
  const c = Math.cos(theta), s = Math.sin(theta), front = Math.cos(phi) > 0;
  return new THREE.Vector3((HX * jawX(c) + off) * s * Math.sin(phi), (HY + off) * c, -(HZ * jawZ(c, front) + off) * s * Math.cos(phi));
}
/** La normale de la tête en un point de sa surface (gradient de headF). */
export function headN(p: THREE.Vector3): THREE.Vector3 {
  const e = 0.01, f = headF(p.x, p.y, p.z);
  return new THREE.Vector3(headF(p.x + e, p.y, p.z) - f, headF(p.x, p.y + e, p.z) - f, headF(p.x, p.y, p.z + e) - f).normalize();
}
/** Le point du visage d'abscisse x et de hauteur y (sur le devant), décollé de off le long de la normale. */
export function facePt(x: number, y: number, off = 0): { p: THREE.Vector3; n: THREE.Vector3 } {
  const yn = Math.max(-1, Math.min(1, y / HY));
  const k = Math.max(0, 1 - (x / (HX * jawX(yn))) ** 2 - yn ** 2);
  const s = new THREE.Vector3(x, y, -HZ * jawZ(yn, true) * Math.sqrt(k));
  const n = headN(s);
  return { p: s.addScaledVector(n, off), n };
}
/** Le crâne lui-même : une sphère déformée selon le gabarit. */
export function skullGeometry(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 48, 34);
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    pos.setXYZ(i, x * HX * jawX(y), y * HY, z * HZ * jawZ(y, z < 0));
  }
  g.computeVertexNormals();
  return g;
}
const Y_UP = new THREE.Vector3(0, 1, 0);
/**
 * Oriente un objet selon une normale. Sans fwd : sa face +z regarde dehors et son +y reste vers le haut (un texte, un
 * sourire ne se retournent pas). Avec fwd : l'axe fwd de l'objet s'aligne sur la normale (cylindres, cônes).
 */
export function orient<T extends THREE.Object3D>(o: T, n: THREE.Vector3, fwd?: THREE.Vector3): T {
  const z = n.clone().normalize();
  if (fwd) { o.quaternion.setFromUnitVectors(fwd.clone().normalize(), z); return o; }
  const x = new THREE.Vector3().crossVectors(Y_UP, z);
  if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
  x.normalize();
  const y = new THREE.Vector3().crossVectors(z, x);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return o;
}
/** Pose un objet sur le visage en (x, y), tourné vers l'extérieur (sa face +z regarde dehors). */
export function onFace<T extends THREE.Object3D>(o: T, x: number, y: number, off = 0): T {
  const { p, n } = facePt(x, y, off);
  o.position.copy(p);
  return orient(o, n);
}

/**
 * Une coque qui épouse la tête : chevelure, bonnet, barbe. phi va de phi0 à phi1 ; pour chaque phi, theta va de
 * thA(phi) à thB(phi). thick(u, w) donne l'épaisseur au-dessus du crâne (u le long de theta, w le long de phi, de 0 à 1).
 * clampY écrête le dessus (coupe en brosse).
 */
export function headShell(o: {
  phi0?: number; phi1?: number;
  thA?: (phi: number) => number; thB: (phi: number) => number;
  thick: (u: number, w: number, phi: number, theta: number) => number;
  nPhi?: number; nTh?: number; clampY?: number;
}): THREE.BufferGeometry {
  const phi0 = o.phi0 ?? -Math.PI, phi1 = o.phi1 ?? Math.PI, nPhi = o.nPhi ?? 64, nTh = o.nTh ?? 20;
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nPhi; i++) {
    const w = i / nPhi, phi = phi0 + (phi1 - phi0) * w;
    const a = o.thA ? o.thA(phi) : 0, b = o.thB(phi);
    for (let j = 0; j <= nTh; j++) {
      const u = j / nTh, th = a + (b - a) * u;
      const p = headPt(th, phi, o.thick(u, w, phi, th));
      if (o.clampY !== undefined && p.y > o.clampY) p.y = o.clampY + (p.y - o.clampY) * 0.08;
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < nPhi; i++) for (let j = 0; j < nTh; j++) {
    const a = i * (nTh + 1) + j, b = a + 1, c = a + nTh + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Les normales doivent regarder dehors : on vérifie au sommet de la coque et on retourne au besoin.
  const nrm = g.getAttribute("normal");
  const mid = Math.floor(nPhi / 2) * (nTh + 1) + Math.floor(nTh / 2);
  const p = new THREE.Vector3().fromBufferAttribute(g.getAttribute("position") as THREE.BufferAttribute, mid);
  const n = new THREE.Vector3().fromBufferAttribute(nrm as THREE.BufferAttribute, mid);
  if (n.dot(p) < 0) {
    const ix = g.getIndex()!;
    for (let k = 0; k < ix.count; k += 3) { const t = ix.getX(k + 1); ix.setX(k + 1, ix.getX(k + 2)); ix.setX(k + 2, t); }
    g.computeVertexNormals();
  }
  return g;
}

/** Interpole des valeurs-clés selon |phi| (en degrés : 0 devant, 180 derrière), en douceur. */
export function keysPhi(keys: [number, number][]): (phi: number) => number {
  return (phi: number) => {
    const d = Math.abs(((phi * 180) / Math.PI + 540) % 360 - 180);
    for (let i = 1; i < keys.length; i++) {
      const [d0, v0] = keys[i - 1], [d1, v1] = keys[i];
      if (d <= d1) { const t = (d - d0) / (d1 - d0 || 1), s = t * t * (3 - 2 * t); return v0 + (v1 - v0) * s; }
    }
    return keys[keys.length - 1][1];
  };
}
export const deg = (d: number) => (d * Math.PI) / 180;

// ─── Le volume du corps, pour vérifier qu'un article ne s'y enfonce pas (tests) ──────────────────────────────
/** Vrai si le point (repère du buste) est dans le buste, le cou ou la tête. Le buste est supposé droit. */
export function insideUpperBody(p: THREE.Vector3, margin = 0.05): boolean {
  if (p.y >= TORSO_BOT && p.y <= TORSO_TOP) {
    const r = R(p.y);
    if ((p.x / (r * SX)) ** 2 + (p.z / (r * SZ)) ** 2 < 1 - margin / r) return true;
  }
  if (p.y >= NECK.y0 && p.y <= NECK.y1 && Math.hypot(p.x, p.z) < NECK.r - margin) return true;
  const h = p.clone().sub(new THREE.Vector3(0, HEAD_Y, 0));
  if (Math.abs(h.y) < HY && headF(h.x, h.y, h.z) < 1 - margin / HY) return true;
  for (const s of [-1, 1]) if (p.distanceTo(new THREE.Vector3(s * SHOULDER.x, SHOULDER.y, 0)) < SHOULDER.r - margin) return true;
  return false;
}
