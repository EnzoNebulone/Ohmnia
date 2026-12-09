/**
 * Le gabarit du personnage : ses volumes (buste galbé, cou, tête ovale) décrits par des fonctions, pour que chaque
 * cosmétique se pose SUR la surface au lieu de la traverser. Tout article se place avec ces repères :
 * torsoPt (un point du buste), facePt / headPt (un point de la tête), et des patchs qui épousent ces surfaces.
 *
 * Repère du personnage : le devant regarde −z. Le buste est un groupe posé sur le bassin (y = 0 à la taille),
 * la tête un groupe posé dans le buste à y = HEAD_Y.
 */
import * as THREE from "three";
import * as G0 from "./gabarit";
import { FACE_NX, FACE_NY, FACE_S, FACE_X, FACE_Y, SKULL_NP, SKULL_NT, TORSO_NP, TORSO_NY, TORSO_Y0, TORSO_YS } from "./gabarit";
import { ECARTS, ECART_PAS } from "./gabarit-formes";
import FORMES_JSON from "./formes.json";

// ─── La silhouette active ───────────────────────────────────────────────────────────────────────────────────
// Le corps se règle par curseurs (formes.json) : chacun va de −1 à +1 et déplace les mesures du gabarit. Toutes les
// fonctions de surface lisent le gabarit de la silhouette active ; buildCharacter et animate la règlent avant de
// travailler (setForme), et les valeurs exportées ci-dessous (let) suivent ce réglage.

/** Un curseur de silhouette (de −1, à gauche, à +1, à droite). */
export interface FormeDef { id: string; nom: string; groupe: string; gauche: string; droite: string }
export const FORMES: FormeDef[] = FORMES_JSON.formes.map(({ id, nom, groupe, gauche, droite }) => ({ id, nom, groupe, gauche, droite }));
export const FORME_GROUPES: Record<string, string> = FORMES_JSON.groupes;
/** Les réglages d'une silhouette : id de curseur → valeur (−1 à 1). « taille » : la stature (−1 à 1). */
export type Forme = Record<string, number>;
/** La stature : ± 7 % autour de la taille de référence. */
export const statureOf = (f?: Forme) => 1 + 0.07 * Math.max(-1, Math.min(1, f?.taille ?? 0));
/** Une clé stable (valeurs arrondies au centième) : deux réglages égaux ont la même. */
export const formeKey = (f?: Forme) => Object.entries(f ?? {}).filter(([, v]) => Math.abs(v) >= 0.005).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}:${v.toFixed(2)}`).join(",");

interface Gabarit { TORSO_RAD: number[]; SKULL: number[]; SKIN: number[]; FACE_Z: number[]; BONES: Record<string, [number, number, number]>; HEAD_C: number[]; HEAD_EXT: number[]; EYE: number[]; FOOT_BOX: number[][] }
const decoded = new Map<string, Int8Array | null>();
const field = (b64: string | null, name: string) => {
  if (!b64) return null;
  if (!decoded.has(name)) {
    const bin = typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
    const a = new Int8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = (bin.charCodeAt(i) << 24) >> 24;
    decoded.set(name, a);
  }
  return decoded.get(name)!;
};
function gabaritDe(f: Forme): Gabarit {
  const g: Gabarit = {
    TORSO_RAD: G0.TORSO_RAD.slice(), SKULL: G0.SKULL.slice(), SKIN: G0.SKIN.slice(), FACE_Z: G0.FACE_Z.slice(),
    BONES: Object.fromEntries(Object.entries(G0.BONES).map(([k, v]) => [k, [...v] as [number, number, number]])),
    HEAD_C: G0.HEAD_C.slice(), HEAD_EXT: G0.HEAD_EXT.slice(), EYE: G0.EYE.slice(), FOOT_BOX: G0.FOOT_BOX.map((v) => v.slice()),
  };
  for (const [id, v0] of Object.entries(f)) {
    const v = Math.max(-1, Math.min(1, v0));
    if (!v || id === "taille") continue;
    const name = id + (v < 0 ? "-" : "+"), e = ECARTS[name], w = Math.abs(v);
    if (!e) continue;
    const addV = (dst: number[], src: number[]) => src.forEach((d, i) => (dst[i] += d * w));
    addV(g.HEAD_C, e.HEAD_C); addV(g.HEAD_EXT, e.HEAD_EXT); addV(g.EYE, e.EYE);
    e.FOOT_BOX.forEach((d, k) => addV(g.FOOT_BOX[k], d));
    for (const [b, d] of Object.entries(e.BONES)) addV(g.BONES[b], d);
    for (const k of ["SKULL", "SKIN", "TORSO_RAD", "FACE_Z"] as const) {
      const q = field(e[k], `${name}/${k}`);
      if (!q) continue;
      const dst = g[k], s = ECART_PAS * w;
      for (let i = 0; i < q.length; i++) if (q[i] && !(k === "FACE_Z" && dst[i] === 99)) dst[i] += q[i] * s;
    }
  }
  return g;
}
let G: Gabarit = gabaritDe({});
let formeActive = "-";
let TORSO_RAD = G.TORSO_RAD, SKULL = G.SKULL, SKIN = G.SKIN, FACE_Z = G.FACE_Z;
export let BONES = G.BONES;
let HEAD_C = G.HEAD_C, HEAD_EXT = G.HEAD_EXT, EYE = G.EYE;
/** De combien les pieds descendent (jambes plus longues) ou remontent, par rapport au corps de référence. */
export let FOOT_DROP = 0;
/** La longueur du pied, rapportée à celle du corps de référence (les chaussures suivent). */
export let FOOT_SCALE = 1;
const cacheG = new Map<string, Gabarit>();

export const std = (color: THREE.ColorRepresentation, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
/** Un matériau posé à plat sur une surface (motif, maquillage, logo) : il passe devant sans scintiller. */
export const decal = (color: THREE.ColorRepresentation, o: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  std(color, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });
export const glow = (color: THREE.ColorRepresentation, k = 1.2) => std(color, { emissive: color, emissiveIntensity: k, roughness: 0.4 });
export const metal = (color: THREE.ColorRepresentation, rough = 0.3) => std(color, { metalness: 0.85, roughness: rough });

// ─── Le buste ───────────────────────────────────────────────────────────────────────────────────────────────
/**
 * Le buste est celui du vrai modèle (gabarit.ts) : un rayon horizontal mesuré depuis l'axe, pour chaque hauteur et
 * chaque direction. SX et SZ ne servent plus qu'aux formes approchées (manteau long, aplomb d'une normale).
 */
export const SX = 1.25, SZ = 0.82;
export const TORSO_TOP = 44, TORSO_BOT = -3;
/** Le rayon du vrai buste en (phi, y) : phi = 0 devant (−z), > 0 vers +x ; y dans le repère du buste. */
export function torsoRad(phi: number, y: number): number {
  const fy = Math.max(0, Math.min(TORSO_NY - 1.001, (y - TORSO_Y0) / TORSO_YS));
  const a = ((((phi / (Math.PI * 2)) % 1) + 1) % 1) * TORSO_NP;
  const iy = Math.floor(fy), ty = fy - iy, ip = Math.floor(a) % TORSO_NP, tp = a - Math.floor(a), ip2 = (ip + 1) % TORSO_NP;
  const g = (r: number, c: number) => TORSO_RAD[r * TORSO_NP + c];
  return (g(iy, ip) * (1 - tp) + g(iy, ip2) * tp) * (1 - ty) + (g(iy + 1, ip) * (1 - tp) + g(iy + 1, ip2) * tp) * ty;
}
/** Un rayon moyen, pour les formes approchées : largeur ≈ R·SX, profondeur ≈ R·SZ. */
export function R(y: number): number {
  return ((torsoRad(Math.PI / 2, y) + torsoRad(-Math.PI / 2, y)) / 2 / SX + (torsoRad(0, y) + torsoRad(Math.PI, y)) / 2 / SZ) / 2;
}
/** Un point du buste : phi = 0 devant (−z), phi > 0 vers +x, phi = π dans le dos. off écarte de la surface. */
export function torsoPt(phi: number, y: number, off = 0): THREE.Vector3 {
  const r = torsoRad(phi, y) + off;
  return new THREE.Vector3(r * Math.sin(phi), y, -r * Math.cos(phi));
}
/** La normale (horizontale) du buste en phi, à la hauteur y. */
export function torsoN(phi: number, y = 26): THREE.Vector3 {
  const e = 0.02;
  const t = torsoPt(phi + e, y).sub(torsoPt(phi - e, y));
  return new THREE.Vector3(-t.z, 0, t.x).normalize();
}
/** L'angle phi du point du buste d'abscisse x, sur la face avant. */
export function phiOfX(x: number, y: number, off = 0): number {
  let lo = -Math.PI / 2, hi = Math.PI / 2;
  for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if ((torsoRad(m, y) + off) * Math.sin(m) < x) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

/** Le buste lui-même (la peau ou le haut qui le couvre), éventuellement ouvert devant sur phiGap. */
export function torsoGeometry(off = 0, y0 = TORSO_BOT, y1 = TORSO_TOP, phiGap = 0): THREE.BufferGeometry {
  const ny = Math.max(4, Math.round((y1 - y0) / 1.2)), np = 48;
  const pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= ny; j++) {
    const y = y0 + ((y1 - y0) * j) / ny;
    for (let i = 0; i <= np; i++) {
      const p = torsoPt(phiGap / 2 + ((Math.PI * 2 - phiGap) * i) / np, y, off);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < np; i++) {
    const a = j * (np + 1) + i, b = a + 1, c = a + np + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Sur le vrai modèle, cette bande est refaite à partir du maillage (perso/mesh.ts).
  g.userData.band = { off, y0, y1, phiGap };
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

/** Les épaules : la tête de l'os du bras, dans le repère du buste. */
export let SHOULDER = { x: 0, y: 0, r: 4.6 };
/** L'encolure d'un haut, dans le repère du buste : basse devant (phi = 0), haute derrière, comme sur un vrai cou. */
export const neckY = (phi: number) => 42.4 - 2.2 * Math.cos(phi);
/** Le cou, dans le repère du buste (son axe est un peu en arrière du centre). */
export const NECK = { r: 5.1, y0: 40, y1: 54, z: 1.2 };
/** Le centre de la tête, dans le repère du buste. */
export let HEAD_Y = 0, HEAD_Z = 0;

// ─── La tête ────────────────────────────────────────────────────────────────────────────────────────────────
/** Le rayon du crâne (lissé : sans le nez ni les oreilles) depuis le centre de la tête, en (theta, phi). */
export function skullR(theta: number, phi: number, field: number[] = SKULL): number {
  const ft = Math.max(0, Math.min(SKULL_NT - 1.001, (theta / Math.PI) * (SKULL_NT - 1)));
  const a = ((((phi / (Math.PI * 2)) % 1) + 1) % 1) * SKULL_NP;
  const it = Math.floor(ft), tt = ft - it, ip = Math.floor(a) % SKULL_NP, tp = a - Math.floor(a), ip2 = (ip + 1) % SKULL_NP;
  const g = (r: number, c: number) => field[r * SKULL_NP + c];
  return (g(it, ip) * (1 - tp) + g(it, ip2) * tp) * (1 - tt) + (g(it + 1, ip) * (1 - tp) + g(it + 1, ip2) * tp) * tt;
}
/** Les demi-axes approchés de la tête (crâne lissé) : largeur, hauteur, profondeur. */
export let HX = 0, HY = 0, HZ = 0;
/** La demi-largeur aux oreilles (boucles, casques audio). */
export let EAR_X = 0;
/** Les repères du visage, dans le repère de la tête (ceux du vrai modèle). */
export let FACE = { eyeX: 0, eyeY: 0, eyeR: 1.15, browY: 0, noseY: 0, mouthY: 0, earY: 0 };
/** Plus bas que cette hauteur, rien (cheveux, couvre-chef) ne doit passer devant les yeux. */
export let EYE_CLEAR_Y = 3.4;
/** De combien la tête est plus haute (cou long) ou plus basse que celle du corps de référence. */
export let HEAD_DY = 0;
let FACE_K = [1, 1];
let formeCourante: Forme = {};
/** La valeur d'un curseur de la silhouette active (0 s'il n'est pas réglé). */
export const curseur = (id: string) => Math.max(-1, Math.min(1, formeCourante[id] ?? 0));
/** Règle la silhouette active (sans effet si elle l'est déjà). */
export function setForme(f: Forme = {}) {
  const key = formeKey(f);
  if (key === formeActive) return;
  formeActive = key;
  formeCourante = { ...f };
  let g = cacheG.get(key);
  if (!g) { g = gabaritDe(f); if (cacheG.size > 24) cacheG.clear(); cacheG.set(key, g); }
  G = g;
  ({ TORSO_RAD, SKULL, SKIN, FACE_Z, BONES, HEAD_C, HEAD_EXT, EYE } = G);
  FOOT_DROP = G.FOOT_BOX[0][1] - G0.FOOT_BOX[0][1];
  FOOT_SCALE = (G.FOOT_BOX[1][2] - G.FOOT_BOX[0][2]) / (G0.FOOT_BOX[1][2] - G0.FOOT_BOX[0][2]);
  SHOULDER = { x: Math.abs(BONES["upperarm.R"][0]) - 2.6, y: BONES["upperarm.R"][1] - 4, r: 4.6 };
  HEAD_Y = HEAD_C[1] - 4; HEAD_Z = HEAD_C[2];
  HEAD_DY = HEAD_C[1] - G0.HEAD_C[1];
  HX = skullR(Math.PI / 2, Math.PI / 2); HY = skullR(0, 0); HZ = skullR(Math.PI / 2, 0);
  EAR_X = HEAD_EXT[0] - 0.6;
  FACE = { eyeX: EYE[0], eyeY: EYE[1], eyeR: 1.15, browY: EYE[1] + 2.1 + 0.6 * (formeCourante["sourcils-hauteur"] ?? 0), noseY: EYE[1] - 3.2, mouthY: EYE[1] - 6.3, earY: EYE[1] - 0.6 };
  EYE_CLEAR_Y = EYE[1] + 3.03;
  FACE_K = [EYE[0] / G0.EYE[0], HEAD_EXT[1] / G0.HEAD_EXT[1]];
}
/**
 * Un point du visage donné pour le visage de référence (x, y dans le repère de la tête), ramené au visage réglé :
 * x suit l'écart des yeux, y se mesure depuis les yeux et suit la hauteur de la tête.
 */
/** L'échelle du visage réglé (largeur, hauteur) par rapport au visage de référence. */
export const faceK = () => FACE_K;
export const fm = (x: number, y: number): [number, number] => [x * FACE_K[0], EYE[1] + (y - G0.EYE[1]) * FACE_K[1]];
setForme({});

const dirOf = (theta: number, phi: number) => new THREE.Vector3(Math.sin(theta) * Math.sin(phi), Math.cos(theta), -Math.sin(theta) * Math.cos(phi));
const angOf = (x: number, y: number, z: number) => { const r = Math.hypot(x, y, z) || 1; return { r, theta: Math.acos(Math.max(-1, Math.min(1, y / r))), phi: Math.atan2(x, -z) }; };
/** La fonction implicite de la tête : < 1 dedans, 1 sur le crâne. */
export function headF(x: number, y: number, z: number): number {
  const { r, theta, phi } = angOf(x, y, z);
  return (r / skullR(theta, phi)) ** 2;
}
/** Un point du crâne : theta depuis le sommet (0) jusqu'au menton (π), phi = 0 devant (−z), > 0 vers +x. */
export function headPt(theta: number, phi: number, off = 0): THREE.Vector3 {
  return dirOf(theta, phi).multiplyScalar(skullR(theta, phi) + off);
}
/** La normale de la tête en un point de sa surface (gradient de headF). */
export function headN(p: THREE.Vector3): THREE.Vector3 {
  const e = 0.05, f = headF(p.x, p.y, p.z);
  return new THREE.Vector3(headF(p.x + e, p.y, p.z) - f, headF(p.x, p.y + e, p.z) - f, headF(p.x, p.y, p.z + e) - f).normalize();
}
/** La profondeur de la vraie peau du visage en (x, y), ou null hors du visage. */
function faceZ(x: number, y: number): number | null {
  const fx = (x + FACE_X) / FACE_S, fy = (y + FACE_Y) / FACE_S;
  if (fx < 0 || fy < 0 || fx > FACE_NX - 1.001 || fy > FACE_NY - 1.001) return null;
  const ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
  const g = (c: number, r: number) => FACE_Z[r * FACE_NX + c];
  const v = [g(ix, iy), g(ix + 1, iy), g(ix, iy + 1), g(ix + 1, iy + 1)];
  if (v.some((z) => z > 50)) return null;
  return (v[0] * (1 - tx) + v[1] * tx) * (1 - ty) + (v[2] * (1 - tx) + v[3] * tx) * ty;
}
/** Le point de la peau du visage d'abscisse x et de hauteur y (devant), décollé de off le long de la normale. */
export function facePt(x: number, y: number, off = 0): { p: THREE.Vector3; n: THREE.Vector3 } {
  const z = faceZ(x, y);
  if (z === null) {
    // Hors du visage : sur le crâne, dans la direction (x, y) vue de face.
    const th = Math.acos(Math.max(-1, Math.min(1, y / HY)));
    const ph = Math.asin(Math.max(-1, Math.min(1, x / (HX * Math.sin(th) || 1))));
    const p = headPt(th, ph);
    const n = headN(p);
    return { p: p.addScaledVector(n, off), n };
  }
  const e = 0.3;
  const hx = ((faceZ(x + e, y) ?? z) - (faceZ(x - e, y) ?? z)) / (2 * e), hy = ((faceZ(x, y + e) ?? z) - (faceZ(x, y - e) ?? z)) / (2 * e);
  const n = new THREE.Vector3(hx, hy, -1).normalize();
  return { p: new THREE.Vector3(x, y, z).addScaledVector(n, off), n };
}
/** Le crâne lui-même (pour le personnage de secours, avant le chargement du vrai modèle). */
export function skullGeometry(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 48, 34);
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const { theta, phi } = angOf(pos.getX(i), pos.getY(i), pos.getZ(i));
    const p = headPt(theta, phi);
    pos.setXYZ(i, p.x, p.y, p.z);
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
  /** Collée à la peau (favoris, barbe) plutôt qu'au crâne lissé. */
  skin?: boolean;
}): THREE.BufferGeometry {
  const phi0 = o.phi0 ?? -Math.PI, phi1 = o.phi1 ?? Math.PI, nPhi = o.nPhi ?? 64, nTh = o.nTh ?? 20;
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nPhi; i++) {
    const w = i / nPhi, phi = phi0 + (phi1 - phi0) * w;
    const a = o.thA ? o.thA(phi) : 0, b = o.thB(phi);
    for (let j = 0; j <= nTh; j++) {
      const u = j / nTh, th = a + (b - a) * u;
      const p = o.skin ? headPt(th, phi, o.thick(u, w, phi, th) + skullR(th, phi, SKIN) - skullR(th, phi)) : headPt(th, phi, o.thick(u, w, phi, th));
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
    const phi = Math.atan2(p.x, -p.z);
    if (Math.hypot(p.x, p.z) < torsoRad(phi, p.y) - margin) return true;
  }
  if (p.y >= NECK.y0 && p.y <= NECK.y1 && Math.hypot(p.x, p.z - NECK.z) < NECK.r - margin) return true;
  const h = p.clone().sub(new THREE.Vector3(0, HEAD_Y, HEAD_Z));
  if (headF(h.x, h.y, h.z) < 1 - margin / HY) return true;
  for (const s of [-1, 1]) if (p.distanceTo(new THREE.Vector3(s * SHOULDER.x, SHOULDER.y, 0)) < SHOULDER.r - margin) return true;
  return false;
}
