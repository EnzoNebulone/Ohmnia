/**
 * Le vrai modèle du personnage : un maillage réaliste articulé (MakeHuman, CC0, voir scripts/perso/build-mesh.mjs),
 * chargé une fois puis cloné pour chaque personnage. Tant qu'il n'est pas chargé (ou hors navigateur, dans les tests),
 * le personnage de secours en primitives s'affiche ; dès qu'il l'est, le modèle prend sa place et les cosmétiques
 * (posés sur le même gabarit, voir gabarit.ts) restent où ils sont.
 *
 * Les vêtements de base (haut, manches, pantalon, chaussures, gants) sont des coques tirées du maillage lui-même,
 * décollées de la peau : elles suivent le squelette sans jamais la traverser.
 */
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { Item } from "@/content/boutique";
import { DANS_WORKER, toile } from "./toile";
import { BONES, FACE, HEAD_Y, HEAD_Z, setForme, skullR, std, type Forme } from "./corps";

/** Les modèles sont compressés sans perte (scripts/perso/compresser.mjs) : le chargeur sait les décompresser. */
const chargeur = () => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
/** Un modèle par profil : masculin (h) et féminin (f). */
export const PERSO_URL = "/models/perso.glb";
let gltf: GLTF | null = null;
let pending: Promise<GLTF | null> | null = null;
/** Charge le modèle (une seule fois ; il porte toutes les cibles de silhouette). Hors navigateur, ne fait rien. */
export function loadPerso(): Promise<GLTF | null> {
  if (typeof window === "undefined" && !DANS_WORKER) return Promise.resolve(null);
  pending ??= chargeur().loadAsync(PERSO_URL).then((g) => (gltf = g)).catch(() => null);
  return pending;
}
export const persoReady = () => gltf;
/** Normales soudées et peau lissée sous les vêtements, par silhouette (voir buildMeshRig). */
const tissuCache = new Map<string, { wn: Float32Array; fp: Float32Array }>();

/** Un matériau invisible : l'objet reste dans la scène (ses enfants aussi), mais ne se dessine plus. */
export const HIDDEN = new THREE.MeshBasicMaterial({ visible: false });

export interface MeshRig {
  scene: THREE.Object3D;
  bones: Record<string, THREE.Bone>;
  /** Position de repos de chaque os (dans le repère du modèle) et sa position locale. */
  restPos: Record<string, THREE.Vector3>;
  restLocal: Record<string, THREE.Vector3>;
  /** Expression : ouverture de la mâchoire, décalage des coins de la bouche et des sourcils. */
  face: { jaw: number; mouth: [THREE.Vector3, THREE.Vector3]; brow: number };
  /** La normale de la paume au repos (repère du modèle), par côté. */
  palm: Record<"L" | "R", THREE.Vector3>;
  /** L'orientation de l'avant-bras posé (repère du modèle), par côté : gants et bracelets s'y accrochent. */
  fore: Record<"L" | "R", THREE.Quaternion>;
  /** Au repos, le repère d'un bracelet sur l'avant-bras : +y vers la main, ±z sur le dos et l'intérieur du poignet. */
  wristRest: Record<"L" | "R", THREE.Quaternion>;
  /** L'orientation de la main posée (repère du modèle), par côté. */
  handQ: Record<"L" | "R", THREE.Quaternion>;
  /** Le pourtour de la main et de l'avant-bras (repère de leur os ; t = position le long de l'avant-bras). */
  contact: Record<"L" | "R", { hand: THREE.Vector3[]; fore: { p: THREE.Vector3; t: number }[] }>;
  /** De combien relever les doigts pour que la main posée repose sur le talon de la paume et le bout des doigts. */
  assise: Record<"L" | "R", number>;
  /** L'enveloppe du corps au repos, jupe comprise : son rayon autour de l'axe vertical, par hauteur et direction. */
  env: Enveloppe;
  /** Rotation de repos des os des jambes (pieds ramenés sous les hanches). */
  legRest: Record<string, THREE.Euler>;
}

/** Une bande du buste (haut du dessus, rayure, liseré) : sa hauteur dans le repère du buste et son ouverture devant. */
export interface Band { m: THREE.Material; off: number; y0: number; y1: number; phiGap: number; front?: number }

export interface MeshItems { coupe?: Item; cheveux?: Item; peau: Item; regard: Item; expression: Item; haut: Item; pantalon: Item; chaussures: Item; mains: Item; visage?: Item }

const v3 = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
/** Les longueurs du bras (épaule → coude, coude → poignet) du profil actif. */
export const armLengths = () => [v3(BONES["lowerarm.R"]).distanceTo(v3(BONES["upperarm.R"])), v3(BONES["hand.R"]).distanceTo(v3(BONES["lowerarm.R"]))];

/** L'iris peint : blanc de l'œil, iris de la couleur choisie (avec ses stries), pupille et reflet. */
function eyeTexture(color: string, glowing: boolean): THREE.Texture | null {
  const t0 = toile(256, 256);
  if (!t0) return null;
  const { cv, c } = t0;
  c.fillStyle = "#efece6"; c.fillRect(0, 0, 256, 256);
  const g = c.createRadialGradient(128, 128, 8, 128, 128, 60);
  const base = new THREE.Color(color);
  g.addColorStop(0, "#" + base.clone().multiplyScalar(0.55).getHexString());
  g.addColorStop(0.55, "#" + base.getHexString());
  g.addColorStop(1, "#" + base.clone().multiplyScalar(0.45).getHexString());
  c.fillStyle = g; c.beginPath(); c.arc(128, 128, 58, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 2;
  for (let k = 0; k < 36; k++) { const a = (k / 36) * Math.PI * 2; c.beginPath(); c.moveTo(128 + Math.cos(a) * 24, 128 + Math.sin(a) * 24); c.lineTo(128 + Math.cos(a) * 56, 128 + Math.sin(a) * 56); c.stroke(); }
  c.fillStyle = glowing ? "#" + base.getHexString() : "#0b0b0c"; c.beginPath(); c.arc(128, 128, 22, 0, Math.PI * 2); c.fill();
  c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(146, 110, 9, 0, Math.PI * 2); c.fill();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false;
  return t;
}

/** Les expressions sur le vrai visage : mâchoire (radians, négatif = ouvre), coins de la bouche, sourcils. */
function faceOf(expr: string): MeshRig["face"] {
  const m = (x: number, y: number, z = 0): [THREE.Vector3, THREE.Vector3] => [new THREE.Vector3(-x, y, z), new THREE.Vector3(x, y, z)];
  switch (expr) {
    case "neutre": return { jaw: 0, mouth: m(0, 0), brow: 0 };
    case "grand": return { jaw: -0.12, mouth: m(0.45, 0.9, 0.3), brow: 0.2 };
    case "rieur": return { jaw: -0.2, mouth: m(0.5, 1.0, 0.3), brow: 0.4 };
    case "etonne": return { jaw: -0.22, mouth: m(-0.4, -0.1), brow: 0.8 };
    case "langue": return { jaw: -0.12, mouth: m(0.2, 0.4), brow: 0.1 };
    case "determine": return { jaw: -0.03, mouth: m(0.45, -0.15), brow: -0.35 };
    case "concentre": return { jaw: 0, mouth: m(-0.2, -0.05), brow: -0.3 };
    case "coin": return { jaw: 0, mouth: [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.35, 0.8, 0.2)], brow: 0.1 };
    case "bisou": return { jaw: 0, mouth: m(-0.75, 0, -0.5), brow: 0.1 };
    case "boude": return { jaw: 0, mouth: m(-0.1, -0.6), brow: -0.2 };
    default: return { jaw: 0, mouth: m(0.3, 0.55, 0.2), brow: 0.1 };
  }
}

/** La coiffure en mèches de chaque coupe (les autres coupes gardent leur forme sculptée). */
export const MECHES: Record<string, string> = {
  courte: "short02", raie: "short04", degrade: "short04", brosse: "short02", tresse: "scalpviking",
  longue: "long01", ondulee: "shaggy_green", queue: "ponytail01", "queue-haute": "ponytail01", afro: "afro01",
  carre: "bob_blunt", frange: "bob_curled_under_bangs", "mi-longue": "bob_inverted",
  herisson: "short_messy", mulet: "hair1",
  chignon: "rehmanpolanski_hair_bun_brown", "chignon-bas": "elvs_braid_bun", boucles: "punkduck_alpha7_curly",
  iroquoise: "elvs_braided_rows", pics: "culturalibre_hair_13", couettes: "grinsegold_wig_bun_blonde_braids",
  banane: "elvs_50s_updo", macarons: "elvs_micky_afro", dreads: "culturalibre_hair_01",
  classique: "culturalibre_hair_02", rebelle: "faydaen_hair_1", bol: "littleright_bobcut_hair", sauvage: "sonntag78_junglebook_hair",
  "carre-frange": "toigo_blunt_bob_with_bangs", plongeant: "toigo_inverted_bob_with_bangs", bombe: "toigo_curled_under_bob",
  "frange-droite": "cortu_straight_bangs", vague: "elvs_adrienne_hair", volume: "elvs_daisy_hair",
  "courte-ondulee": "elvs_grump_hair", "degradee-longue": "elvs_hazel_hair", "carre-boucle": "elvs_inverted_curly_bob",
  "longue-frange": "elvs_katherine_hair", arriere: "elvs_keylth_hair", retro: "elvs_lara_hair", "mi-ondulee": "elvs_short_daisy_hair",
  "annees-80": "elvs_that_80s_babe_hair", "carre-ondule": "elvs_wavy_bob", "frange-epaisse": "elvs_witchy_lil_bob",
  criniere: "culturalibre_hair_17", "carre-long": "culturalibre_hair_18", catogan: "grinsegold_wig_bow_tie",
  asymetrique: "o4saken_chinesebob01",
  "longue-lisse": "punkduck_alpha7_long",
};
/** Les barbes et moustaches en mèches (pack Viking CC0), par style de visage. */
export const BARBES: Record<string, string[]> = {
  moustache: ["moustacheviking"], "barbe-longue": ["beardviking", "moustacheviking"], viking: ["beardviking", "moustacheviking"],
  barbe: ["grinsegold_full_beard", "grinsegold_moustache"], collier: ["grinsegold_full_beard"], bouc: ["culturalibre_faun_beard"],
  mousquetaire: ["culturalibre_faun_beard", "grinsegold_moustache"], crayon: ["grinsegold_moustache"], guidon: ["culturalibre_dal_moustache"],
  favoris: ["wdg_scruffy_beard"], pointe: ["elvs_scruffy_beard1", "grinsegold_moustache"], rouflaquettes: ["grinsegold_beard_sigmund_wip"],
  "barbe-guidon": ["grinsegold_full_beard", "culturalibre_dal_moustache"], "hirsute-moustache": ["wdg_scruffy_beard", "moustacheviking"],
};
/** Les coiffures livrées sans texture : une matière pleine. */
const SANS_TEXTURE = new Set<string>();
export const mecheOf = (coupe?: Item) => (coupe?.style ? MECHES[coupe.style] : undefined);
const texCache = new Map<string, THREE.Texture>();
const texLoads = new Map<string, Promise<void>>();
function mecheTexture(name: string): THREE.Texture {
  let t = texCache.get(name);
  if (!t) {
    const url = `/models/meches/${name}.webp`;
    let fini = () => {};
    texLoads.set(name, new Promise<void>((ok) => { fini = ok; }));
    if (DANS_WORKER) {
      // Dans un worker, pas de balise <img> : l'image est décodée en ImageBitmap (jamais retournée, comme flipY = false).
      const tex = (t = new THREE.Texture());
      new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "none", premultiplyAlpha: "none" }).load(url, (bmp) => { tex.image = bmp; tex.needsUpdate = true; fini(); }, undefined, () => fini());
    } else t = new THREE.TextureLoader().load(url, () => fini(), undefined, () => fini());
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.flipY = false;
    t.userData.partage = true; // commune à tous les personnages : jamais libérée avec l'un d'eux
    texCache.set(name, t);
  }
  return t;
}
/** Un noir pur efface les reflets des mèches : on remonte un peu les teintes très sombres. */
function liftDark(c: THREE.Color): THREE.Color {
  const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
  return l < 0.06 ? c.clone().lerp(new THREE.Color("#4a4038"), 0.35 * (1 - l / 0.06)) : c;
}

/** Une texture de brins verticaux (alpha = densité), pour les poils de barbe en couches. */
let strands: THREE.DataTexture | null = null;
function strandTexture(): THREE.DataTexture {
  if (strands) return strands;
  const N = 256, data = new Uint8Array(N * N * 4);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const col = Array.from({ length: N }, () => ({ s: Math.pow(rnd(), 0.7), ph: rnd() * 6.3, f: 0.02 + rnd() * 0.05 }));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = col[x], c2 = col[(x + 1) % N];
    const a = Math.max(c.s * (0.55 + 0.45 * Math.sin(y * c.f * 6.3 + c.ph)), 0.6 * c2.s * (0.55 + 0.45 * Math.sin(y * c2.f * 6.3 + c2.ph)));
    const i = (y * N + x) * 4, l = 120 + 135 * c.s;
    data[i] = data[i + 1] = data[i + 2] = l;
    data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  strands = new THREE.DataTexture(data, N, N);
  strands.wrapS = strands.wrapT = THREE.RepeatWrapping;
  strands.magFilter = THREE.LinearFilter;
  strands.minFilter = THREE.LinearMipmapLinearFilter;
  strands.generateMipmaps = true;
  strands.needsUpdate = true;
  strands.userData.partage = true;
  return strands;
}

/**
 * Des brins sur une forme sculptée (coupe, moustache, longue barbe) : quelques couches décalées le long des normales,
 * texturées de brins verticaux, de plus en plus clairsemées. La forme pleine, assombrie, fait l'ombre du dessous.
 */
export function addStrands(mesh: THREE.Mesh, layers = 4) {
  if (mesh.userData.brins) return;
  mesh.userData.brins = true;
  const src = mesh.geometry;
  if (!src.getAttribute("normal")) src.computeVertexNormals();
  src.computeBoundingBox();
  const size = src.boundingBox!.getSize(new THREE.Vector3());
  const depth = Math.min(0.9, 0.14 * Math.max(size.x, size.y, size.z));
  const mat0 = mesh.material as THREE.MeshStandardMaterial;
  const color = liftDark((mat0.color ?? new THREE.Color("#3a2a1a")).clone());
  const under = mat0.clone();
  under.color = color.clone().multiplyScalar(0.45);
  mesh.material = under;
  const pos = src.getAttribute("position"), nrm = src.getAttribute("normal");
  // Les brins rayonnent depuis le sommet de la forme (le haut du crâne) : coordonnées polaires autour de son centre.
  const uv = new Float32Array(pos.count * 2), p = new THREE.Vector3(), c = src.boundingBox!.getCenter(new THREE.Vector3());
  c.y -= size.y * 0.2;
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos as THREE.BufferAttribute, i).sub(c);
    uv[i * 2] = Math.atan2(p.x, -p.z) * 6;
    uv[i * 2 + 1] = Math.acos(Math.max(-1, Math.min(1, p.y / (p.length() || 1)))) * 5;
  }
  for (let k = 1; k <= layers; k++) {
    const t = k / layers, g = src.clone();
    const pa = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i++) pa.setXYZ(i, pa.getX(i) + nrm.getX(i) * depth * t, pa.getY(i) + nrm.getY(i) * depth * t - 0.15 * t * t * depth, pa.getZ(i) + nrm.getZ(i) * depth * t);
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: color.clone().multiplyScalar(0.9 + 0.5 * t), map: strandTexture(), roughness: 0.6, alphaTest: 0.3 + 0.55 * t, side: THREE.DoubleSide }));
    m.userData.poils = k;
    mesh.add(m);
  }
}

/** Charge d'avance les textures de mèches (rendus d'une seule image, tests visuels). */
/** Les mèches chargées : géométrie (avec ses attributs de recalage) et échelles de la tête, par nom. */
const mecheCache = new Map<string, { geo: THREE.BufferGeometry; scale: ([number, number, number] | null)[] }>();
const mecheLoads = new Map<string, Promise<void>>();
const mecheKind = (name: string) => (name === "eyebrow001" ? "eyebrows" : Object.values(BARBES).some((l) => l.includes(name)) ? "beard" : "hair");
function loadMeche(name: string): Promise<void> {
  let p = mecheLoads.get(name);
  if (!p) {
    p = chargeur().loadAsync(`/models/meches/${name}.glb`).then((g) => {
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) mecheCache.set(name, { geo: m.geometry, scale: ((m.material as THREE.Material).userData as { scale?: ([number, number, number] | null)[] }).scale ?? [null, null, null] });
      });
    }).catch(() => undefined);
    mecheLoads.set(name, p);
  }
  return p;
}
/** Les mèches que porte une tenue : coiffure, barbe et sourcils. */
export const mechesDe = (it: { coupe?: Item; visage?: Item }): string[] => [...(mecheOf(it.coupe) ? [mecheOf(it.coupe)!] : []), ...(BARBES[it.visage?.style ?? ""] ?? []), "eyebrow001"];
/** Charge d'avance des mèches et leurs textures (rendus d'une seule image, tests visuels). */
export function loadMeches(names = [...new Set([...Object.values(MECHES), ...Object.values(BARBES).flat(), "eyebrow001"])]): Promise<void> {
  return Promise.all(names.map((n) => Promise.all([loadMeche(n), SANS_TEXTURE.has(n) ? undefined : (mecheTexture(n), texLoads.get(n))]))).then(() => undefined);
}

/**
 * Chaque sommet de mèche suit trois sommets du corps réglé (poids _w), plus un écart proportionnel aux mesures de la
 * tête (_off, mis à l'échelle comme MakeHuman) et un écart fixe (_fix, sommets d'aide). Les mèches sont chargées à la
 * demande : déjà là, elles sont posées tout de suite ; sinon dès leur arrivée, et onAdded prévient le personnage.
 */
function meches(body: THREE.SkinnedMesh | null, it: MeshItems, forme: Forme, onAdded?: () => void, press?: ((p: THREE.Vector3) => number) | null) {
  if (!body) return;
  const want = mecheOf(it.coupe), barbes = BARBES[it.visage?.style ?? ""] ?? [];
  const color = liftDark(new THREE.Color(it.cheveux?.color ?? "#3a2a1a"));
  const B = body.geometry.getAttribute("position");
  const attach = (name: string) => {
    const c = mecheCache.get(name);
    if (!c || !body.parent) return;
    setForme(forme); // une mèche arrive plus tard : les repères de la tête sont ceux de cette silhouette
    const kind = mecheKind(name), src = c.geo, geo = src.clone();
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const ref = src.getAttribute("_ref"), w = src.getAttribute("_w"), off = src.getAttribute("_off"), fix = src.getAttribute("_fix");
    const sc = c.scale.map((e, k) => (e ? Math.abs(B.getComponent(e[0], k) - B.getComponent(e[1], k)) / e[2] : 1));
    const dy = kind === "eyebrows" ? 0.6 * Math.max(-1, Math.min(1, forme["sourcils-hauteur"] ?? 0)) : 0;
    const tilt = kind === "eyebrows" ? -0.06 * Math.max(-1, Math.min(1, forme["sourcils-angle"] ?? 0)) : 0;
    // Sous un couvre-chef, la chevelure est tassée ou pincée (press : l'épaisseur permise au-dessus du crâne).
    const hc = kind === "hair" && press ? new THREE.Vector3(0, HEAD_Y + 4, HEAD_Z) : null, hp = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const q = [0, 0, 0];
      for (let k = 0; k < 3; k++) {
        const r = ref.getComponent(i, k), wk = w.getComponent(i, k);
        if (wk) for (let d = 0; d < 3; d++) q[d] += wk * B.getComponent(r, d);
      }
      for (let d = 0; d < 3; d++) q[d] += off.getComponent(i, d) * sc[d] + fix.getComponent(i, d);
      // Sourcils : hauteur réglée, et l'angle (le bout côté tempe monte ou descend).
      if (kind === "eyebrows") q[1] += dy + tilt * (Math.abs(q[0]) - 3.3) * 2;
      if (hc) {
        hp.set(q[0], q[1], q[2]).sub(hc);
        const r = hp.length(), th = Math.acos(Math.max(-1, Math.min(1, hp.y / (r || 1)))), max = skullR(th, Math.atan2(hp.x, -hp.z)) + press!(hp);
        if (r > max) { hp.multiplyScalar(max / r).add(hc); q[0] = hp.x; q[1] = hp.y; q[2] = hp.z; }
      }
      pos.setXYZ(i, q[0], q[1], q[2]);
    }
    for (const a of ["_ref", "_w", "_off", "_fix"]) geo.deleteAttribute(a);
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      name: `${kind}:${name}`, map: SANS_TEXTURE.has(name) ? null : mecheTexture(name), color: kind === "eyebrows" ? color.clone().multiplyScalar(1.7) : color,
      roughness: 0.5, side: THREE.DoubleSide, alphaTest: SANS_TEXTURE.has(name) ? 0 : kind === "eyebrows" ? 0.3 : 0.35, alphaToCoverage: !SANS_TEXTURE.has(name),
    });
    const m = new THREE.SkinnedMesh(geo, mat);
    m.bind(body.skeleton, body.bindMatrix);
    m.frustumCulled = false;
    m.castShadow = kind !== "eyebrows";
    m.userData.meche = kind;
    body.parent.add(m);
  };
  for (const name of [...(want ? [want] : []), ...barbes, "eyebrow001"]) {
    if (mecheCache.has(name)) attach(name);
    else loadMeche(name).then(() => { attach(name); if (!SANS_TEXTURE.has(name)) mecheTexture(name); onAdded?.(); });
  }
}

/**
 * Habille le vrai modèle et le pose dans le repère du personnage (root). mats donne les matériaux des vêtements de
 * base, repris du personnage de secours pour garder exactement les mêmes couleurs et motifs.
 */
export function buildMeshRig(g: GLTF, it: MeshItems, mats: { skin: THREE.Material; shirt: THREE.Material; sleeveUpper: THREE.Material; sleeveFore: THREE.Material; pants: THREE.Material; shoe: THREE.Material; sole: THREE.Material; pantStyle: string; collar: { m: THREE.Material; h: number } | null; bands: Band[]; glove: THREE.Material | null; mitaine: THREE.Material | null; beard?: THREE.Material | null; skirt?: { m: THREE.Material; hem: THREE.Material | null } | null; onMeches?: () => void; press?: ((p: THREE.Vector3) => number) | null }, bodyZ: number, forme: Forme = {}): MeshRig {
  const scene = cloneSkinned(g.scene);
  scene.position.set(0, 0, bodyZ);
  const bones: Record<string, THREE.Bone> = {};
  const jupePts: number[] = [];
  let body: THREE.SkinnedMesh | null = null;
  scene.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones[o.name] = o as THREE.Bone;
    const sm = o as THREE.SkinnedMesh;
    if (sm.isSkinnedMesh) {
      sm.frustumCulled = false;
      sm.castShadow = true;
      const name = (sm.material as THREE.Material).name;
      if (name === "Skin") { body = sm; sm.material = (mats.skin as THREE.MeshStandardMaterial).clone(); (sm.material as THREE.MeshStandardMaterial).roughness = 0.5; }
      else if (name === "Eyes") {
        const glowing = it.regard.style === "lumineux";
        const tex = eyeTexture(it.regard.color ?? "#5a3a22", glowing);
        sm.material = new THREE.MeshStandardMaterial({ color: "#ffffff", map: tex, roughness: 0.15, ...(glowing && tex ? { emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.6 } : {}) });
      } else if (name === "Mouth") sm.material = std("#e8e2d6", { roughness: 0.35 });
    }
  });
  // Le chargeur retire les points des noms (upperarm.L → upperarmL) : on retrouve les os par leur nom d'origine.
  for (const n of Object.keys(BONES)) { const b = bones[THREE.PropertyBinding.sanitizeNodeName(n)]; if (b) bones[n] = b; }
  // La silhouette : les cibles sont fondues une fois pour toutes dans des copies des maillages (les vêtements,
  // taillés ensuite dans le corps, en héritent), et le squelette est replacé sur les os de cette silhouette.
  scene.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    const src = m.geometry, morph = src.morphAttributes.position, dict = m.morphTargetDictionary ?? {};
    const geo = src.clone();
    geo.morphAttributes = {};
    if (morph) {
      const p = geo.getAttribute("position") as THREE.BufferAttribute;
      let moved = false;
      for (const [id, v0] of Object.entries(forme)) {
        const v = Math.max(-1, Math.min(1, v0)), k = dict[id + (v < 0 ? "-" : "+")];
        if (!v || k === undefined) continue;
        const d = morph[k], w = Math.abs(v);
        for (let i = 0; i < p.count; i++) { const dx = d.getX(i), dy = d.getY(i), dz = d.getZ(i); if (dx || dy || dz) p.setXYZ(i, p.getX(i) + dx * w, p.getY(i) + dy * w, p.getZ(i) + dz * w); }
        moved = true;
      }
      if (moved) geo.computeVertexNormals();
    }
    m.geometry = geo;
    m.morphTargetInfluences = undefined;
    m.morphTargetDictionary = undefined;
  });
  // ── Les mèches (cheveux et sourcils MakeHuman) : recalées sur le corps réglé, teintes à la couleur choisie ──
  meches(body as THREE.SkinnedMesh | null, it, forme, mats.onMeches, mats.press);
  const restPos: Record<string, THREE.Vector3> = {}, restLocal: Record<string, THREE.Vector3> = {};
  const nameOf = new Map<THREE.Object3D, string>();
  for (const n of Object.keys(BONES)) { restPos[n] = v3(BONES[n]); nameOf.set(bones[n], n); }
  for (const n of Object.keys(BONES)) {
    const par = nameOf.get(bones[n].parent!);
    restLocal[n] = par ? restPos[n].clone().sub(restPos[par]) : restPos[n].clone();
    bones[n].position.copy(restLocal[n]);
  }
  scene.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh) m.skeleton.bones.forEach((b, i) => { const n = nameOf.get(b); if (n) m.skeleton.boneInverses[i].makeTranslation(-restPos[n].x, -restPos[n].y, -restPos[n].z); });
  });

  // Les jambes : le modèle est livré pieds écartés ; on les ramène sous les hanches, sur les chaussures (x = ±7,5).
  for (const s of ["L", "R"]) {
    const sign = s === "L" ? 1 : -1;
    const hp = restPos[`upperleg.${s}`], fp = restPos[`foot.${s}`];
    const len = Math.hypot(fp.x - hp.x, fp.y - hp.y);
    const a = Math.asin((Math.abs(hp.x) - 7.5) / len) - Math.atan2(Math.abs(hp.x) - Math.abs(fp.x), hp.y - fp.y);
    bones[`upperleg.${s}`].rotation.z = sign * a;
    bones[`foot.${s}`].rotation.z = -sign * a;
  }

  // ── Les vêtements de base : des coques du maillage, décollées de la peau ──
  if (body) {
    const sm = body as THREE.SkinnedMesh;
    const geo = sm.geometry;
    const pos = geo.getAttribute("position"), nrm = geo.getAttribute("normal"), si = geo.getAttribute("skinIndex"), idx = geo.getIndex()!;
    const names = sm.skeleton.bones.map((b) => Object.keys(BONES).find((n) => bones[n] === b) ?? b.name);
    const domOf = (i: number) => names[si.getX(i)];
    const P = (i: number) => new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
    /** La part (0 à 1) d'un sommet le long d'un segment d'os, de sa tête à la tête de l'os suivant. */
    const along = (i: number, a: string, b: string) => { const A = restPos[a], B = restPos[b], d = B.clone().sub(A); return P(i).sub(A).dot(d) / d.lengthSq(); };
    // Des normales soudées : deux sommets au même endroit (couture du maillage) se décollent pareil, sans fente.
    // Ce calcul ne dépend que de la silhouette : il est fait une fois par silhouette, puis repris (une vignette de
    // boutique ou un essai de tenue ne le refont plus).
    const fk = JSON.stringify(forme), base = tissuCache.get(fk);
    const wn = base?.wn ?? new Float32Array(pos.count * 3);
    if (!base) {
      const key = (i: number) => `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
      const acc = new Map<string, THREE.Vector3>();
      for (let i = 0; i < pos.count; i++) { const k = key(i); const v = acc.get(k) ?? acc.set(k, new THREE.Vector3()).get(k)!; v.x += nrm.getX(i); v.y += nrm.getY(i); v.z += nrm.getZ(i); }
      for (let i = 0; i < pos.count; i++) { const v = acc.get(key(i))!.clone().normalize(); wn[i * 3] = v.x; wn[i * 3 + 1] = v.y; wn[i * 3 + 2] = v.z; }
    }
    const sw = geo.getAttribute("skinWeight");
    // La base des vêtements : la peau dont les creux (entre les seins, sous la poitrine, au creux des reins) sont
    // comblés, sans jamais rentrer dedans. Un tissu tombe droit d'un relief à l'autre.
    const fp = base?.fp ?? new Float32Array(pos.count * 3);
    if (!base) for (let i = 0; i < pos.count; i++) { fp[i * 3] = pos.getX(i); fp[i * 3 + 1] = pos.getY(i); fp[i * 3 + 2] = pos.getZ(i); }
    if (!base) {
      const nbr: number[][] = Array.from({ length: pos.count }, () => []);
      for (let q = 0; q < idx.count; q += 3) for (let e = 0; e < 3; e++) { const a = idx.getX(q + e), b = idx.getX(q + ((e + 1) % 3)); nbr[a].push(b); nbr[b].push(a); }
      const onTorso = (i: number) => ["hips", "spine", "chest", "neck"].includes(domOf(i));
      for (let it2 = 0; it2 < 8; it2++) {
        const nx = fp.slice();
        for (let i = 0; i < pos.count; i++) {
          if (!onTorso(i) || !nbr[i].length) continue;
          let ax = 0, ay = 0, az = 0;
          for (const j of nbr[i]) { ax += fp[j * 3]; ay += fp[j * 3 + 1]; az += fp[j * 3 + 2]; }
          const n = nbr[i].length, d = (ax / n - fp[i * 3]) * wn[i * 3] + (ay / n - fp[i * 3 + 1]) * wn[i * 3 + 1] + (az / n - fp[i * 3 + 2]) * wn[i * 3 + 2];
          if (d > 0) for (let k = 0; k < 3; k++) nx[i * 3 + k] = fp[i * 3 + k] + wn[i * 3 + k] * d * 0.9;
        }
        fp.set(nx);
      }
      // Sous la poitrine, le tissu tombe du relief au lieu de suivre le pli : sur le devant, chaque point est
      // ramené au plus avancé de ceux qui le surplombent, moins une pente douce.
      const front: number[] = [];
      for (let i = 0; i < pos.count; i++) if (Math.abs(fp[i * 3]) < 15 && !/arm|shoulder|clav/.test(domOf(i)) && fp[i * 3 + 1] > 12 && fp[i * 3 + 1] < 40 && fp[i * 3 + 2] < -2 && wn[i * 3 + 2] < 0.2) front.push(i);
      const dz = new Map<number, number>();
      for (const i of front) {
        let best = fp[i * 3 + 2];
        for (const j of front) {
          const h = fp[j * 3 + 1] - fp[i * 3 + 1];
          if (h <= 0 || h > 10 || Math.abs(fp[j * 3] - fp[i * 3]) > 1.2) continue;
          best = Math.min(best, fp[j * 3 + 2] + h * h * 0.04);
        }
        if (best < fp[i * 3 + 2] - 0.05) dz.set(i, best);
      }
      for (const [i, z] of dz) fp[i * 3 + 2] = z;
      // Le rideau lissé sur les côtés (jamais en retrait de la peau), puis ses normales recalculées : sans ça,
      // la lumière dessinerait encore le pli que le tissu ne suit plus.
      const zs = new Float32Array(pos.count); for (let i = 0; i < pos.count; i++) zs[i] = pos.getZ(i);
      for (let it2 = 0; it2 < 6; it2++) {
        const nz = new Map<number, number>();
        for (const i of front) { let a2 = 0; for (const j of nbr[i]) a2 += fp[j * 3 + 2]; nz.set(i, Math.min(zs[i], (fp[i * 3 + 2] + a2 / nbr[i].length) / 2)); }
        for (const [i, z] of nz) fp[i * 3 + 2] = z;
      }
      const tmp = new THREE.BufferGeometry();
      tmp.setAttribute("position", new THREE.BufferAttribute(fp, 3)); tmp.setIndex(idx);
      tmp.computeVertexNormals();
      const tn = tmp.getAttribute("normal");
      const key = (i: number) => `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
      const acc = new Map<string, THREE.Vector3>();
      for (const i of front) { const k = key(i); const v = acc.get(k) ?? acc.set(k, new THREE.Vector3()).get(k)!; v.x += tn.getX(i); v.y += tn.getY(i); v.z += tn.getZ(i); }
      for (const i of front) { const v = acc.get(key(i))!.clone().normalize(); wn[i * 3] = v.x; wn[i * 3 + 1] = v.y; wn[i * 3 + 2] = v.z; }
      if (tissuCache.size > 6) tissuCache.delete(tissuCache.keys().next().value!);
      tissuCache.set(fk, { wn, fp });
    }
    /** Un plan de découpe : on garde n·p + d ≥ 0 (p dans le repère de repos du modèle). */
    type Plane = [number, number, number, number];
    /**
     * Une coque : les triangles dont un sommet au moins est retenu par keep, découpés net par les plans de chaque
     * région (des régions disjointes), puis décollés de off le long de la normale. Elle suit le même squelette.
     */
    const shell = (keep: (i: number) => boolean, regions: Plane[][], off: number, mat: THREE.Material) => {
      const P3: number[] = [], N3: number[] = [], J4: number[] = [], W4: number[] = [], tri: number[] = [];
      const remap = new Map<number, number>();
      const orig = (i: number) => {
        let k = remap.get(i);
        if (k === undefined) {
          k = P3.length / 3; remap.set(i, k);
          P3.push(fp[i * 3], fp[i * 3 + 1], fp[i * 3 + 2]); N3.push(wn[i * 3], wn[i * 3 + 1], wn[i * 3 + 2]);
          J4.push(si.getX(i), si.getY(i), si.getZ(i), si.getW(i)); W4.push(sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i));
        }
        return k;
      };
      const f = (k: number, pl: Plane) => pl[0] * P3[k * 3] + pl[1] * P3[k * 3 + 1] + pl[2] * P3[k * 3 + 2] + pl[3];
      const split = (u: number, v: number, t: number) => {
        const k = P3.length / 3, near = t < 0.5 ? u : v;
        for (let d = 0; d < 3; d++) { P3.push(P3[u * 3 + d] + (P3[v * 3 + d] - P3[u * 3 + d]) * t); N3.push(N3[u * 3 + d] + (N3[v * 3 + d] - N3[u * 3 + d]) * t); }
        for (let d = 0; d < 4; d++) { J4.push(J4[near * 4 + d]); W4.push(W4[near * 4 + d]); }
        return k;
      };
      for (let q = 0; q < idx.count; q += 3) {
        const a = idx.getX(q), b = idx.getX(q + 1), c = idx.getX(q + 2);
        if (!(keep(a) || keep(b) || keep(c))) continue;
        const base = [orig(a), orig(b), orig(c)];
        for (const region of regions) {
          let poly = base;
          for (const pl of region) {
            const out: number[] = [];
            for (let e = 0; e < poly.length; e++) {
              const u = poly[e], v = poly[(e + 1) % poly.length], du = f(u, pl), dv = f(v, pl);
              if (du >= 0) out.push(u);
              if (du >= 0 !== dv >= 0) out.push(split(u, v, du / (du - dv)));
            }
            poly = out;
            if (poly.length < 3) break;
          }
          for (let e = 1; e + 1 < poly.length; e++) tri.push(poly[0], poly[e], poly[e + 1]);
        }
      }
      if (!tri.length) return null;
      const n = P3.length / 3;
      const p2 = new Float32Array(n * 3), n2 = new Float32Array(n * 3), uv = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        const nx = N3[i * 3], ny = N3[i * 3 + 1], nz = N3[i * 3 + 2], l = Math.hypot(nx, ny, nz) || 1;
        for (let d = 0; d < 3; d++) { n2[i * 3 + d] = N3[i * 3 + d] / l; p2[i * 3 + d] = P3[i * 3 + d] + (N3[i * 3 + d] / l) * off; }
        // Des coordonnées de texture cylindriques, pour les tissus à motif (carreaux).
        uv[i * 2] = Math.atan2(P3[i * 3], -P3[i * 3 + 2]) / (Math.PI * 2) + 0.5; uv[i * 2 + 1] = P3[i * 3 + 1] / 40;
      }
      const g2 = new THREE.BufferGeometry();
      g2.setAttribute("position", new THREE.BufferAttribute(p2, 3));
      g2.setAttribute("normal", new THREE.BufferAttribute(n2, 3));
      g2.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      g2.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(J4, 4));
      g2.setAttribute("skinWeight", new THREE.Float32BufferAttribute(W4, 4));
      g2.setIndex(tri);
      const m = new THREE.SkinnedMesh(g2, mat);
      m.bind(sm.skeleton, sm.bindMatrix);
      m.frustumCulled = false;
      m.castShadow = true;
      sm.parent!.add(m);
      return m;
    };
    const HIP = 4;
    const above = (y: number): Plane => [0, 1, 0, -y];
    const below = (y: number): Plane => [0, -1, 0, y];
    /** L'encolure (voir neckY) : un plan incliné, bas devant, haut derrière. Garde ce qui est dessous (+ up). */
    const NECK_K = 0.338;
    const neckline = (up: number): Plane => [0, -1, NECK_K, HIP + 42.23 + up];
    const overNeck = (up: number): Plane => { const p = neckline(up); return [0, 1, -NECK_K, -p[3]]; };
    /** Le long d'un os (a → b) : garde la part ≤ t (ou ≥ t si from). */
    const alongPl = (a: string, b: string, t: number, from = false): Plane => {
      const A = restPos[a], d = restPos[b].clone().sub(A), l2 = d.lengthSq(), k = from ? 1 : -1;
      return [(k * d.x) / l2, (k * d.y) / l2, (k * d.z) / l2, k * (-A.dot(d) / l2) - k * t];
    };
    /** Ouvert devant sur gap (radians) : deux régions, de part et d'autre. */
    const openFront = (gap: number): Plane[][] => {
      if (gap <= 0) return [[]];
      const c = Math.cos(gap / 2), s2 = Math.sin(gap / 2);
      return [[[c, 0, s2, 0]], [[-c, 0, s2, 0], [-c, 0, -s2, -1e-4]]];
    };
    const withAll = (regions: Plane[][], planes: Plane[]) => regions.map((r) => [...r, ...planes]);

    // ── La barbe : taillée dans la peau du visage, comme un vêtement. Un masque doux (0 à 1) par sommet donne
    // l'épaisseur ; au bord elle rentre sous la peau, si bien que le contour se fond au lieu de faire une marche. ──
    const bs = it.visage?.style;
    if (mats.beard && bs) {
      const cy = HEAD_Y + 4, cz = HEAD_Z, eye = FACE.eyeY, mouth = FACE.mouthY;
      const sm1 = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
      const lerpK = (k: [number, number][], x: number) => { for (let j = 1; j < k.length; j++) if (x <= k[j][0]) { const [x0, y0] = k[j - 1], [x1, y1] = k[j]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); } return k[k.length - 1][1]; };
      /** Le haut de la barbe pleine selon |x| : lèvre supérieure, joues, puis le long de l'oreille. */
      const fullTop: [number, number][] = [[0, mouth + 2.4], [2.2, mouth + 1.9], [3.4, mouth + 2.8], [5, eye - 3.4], [6.5, eye - 1.6], [9, eye + 0.4]];
      const collarTop: [number, number][] = [[0, mouth - 2.3], [3.5, mouth - 2], [5.5, mouth + 0.5], [7, eye - 1.8], [9, eye + 0.2]];
      /** Un sommet de travail : la barbe subdivise le maillage du visage pour que son contour soit net. */
      type BV = { p: number[]; n: number[]; j: number[]; w: number[]; dom: string };
      const mask = (v: BV): number => {
        if (!/^(head|jaw|mouth|neck)/.test(v.dom)) return 0;
        const x = Math.abs(v.p[0]), y = v.p[1] - cy, z = v.p[2] - cz, ny = v.n[1];
        const ear = sm1((0.2 - z - Math.max(0, y - eye + 3) * 0.25) / 1.2);
        // Sous la mâchoire : jusqu'au pli du cou, pas plus bas.
        const under = sm1((y + 12.2 - Math.max(0, z + 4) * 0.7) / 1.2) * (v.dom === "neck" ? sm1((-ny - 0.15) / 0.3) : 1);
        const lips = sm1((Math.hypot(x / 2.5, (y - mouth) / 0.95) - 1) / 0.35);
        const chin = (w: number, top = mouth - 1.0) => sm1((top - y) / 0.6) * sm1((w - x) / 0.8) * sm1((-z - 3) / 1) * under;
        switch (bs) {
          case "barbe": case "barbe-longue": case "viking": case "troisjours":
            return sm1((lerpK(fullTop, x) - y) / 0.9) * ear * under * lips;
          case "collier": return sm1((lerpK(collarTop, x) - y) / 0.7) * ear * under * lips;
          case "bouc": return chin(2.9) * lips;
          case "mousquetaire": return chin(1.5) * lips;
          case "pointe": return chin(2.4) * lips;
          case "favoris": case "rouflaquettes": {
            const low = bs === "favoris" ? eye - 4.5 : mouth + 1, front = bs === "favoris" ? 6.4 : 6.1;
            return sm1((x - front) / 0.7) * sm1((eye + 1.2 - y) / 0.6) * sm1((y - low) / 0.8) * ear;
          }
        }
        return 0;
      };
      // Une barbe en mèches se suffit : rien n'est taillé dans la peau dessous (sauf grande barbe et viking).
      const enMeches = !!BARBES[bs] && bs !== "barbe-longue" && bs !== "viking";
      const thick = enMeches ? 0 : ({ barbe: 0.9, "barbe-longue": 1.1, viking: 1.1, troisjours: 0.1, collier: 0.7, bouc: 0.8, mousquetaire: 0.8, pointe: 0.8, favoris: 0.6, rouflaquettes: 0.7 } as Record<string, number>)[bs];
      if (thick) {
        const vert = (i: number): BV => ({ p: [pos.getX(i), pos.getY(i), pos.getZ(i)], n: [wn[i * 3], wn[i * 3 + 1], wn[i * 3 + 2]], j: [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)], w: [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)], dom: domOf(i) });
        const mid = (a: BV, b: BV): BV => ({ p: a.p.map((v, d) => (v + b.p[d]) / 2), n: a.n.map((v, d) => (v + b.n[d]) / 2), j: a.j, w: a.w, dom: a.dom });
        let tris: BV[][] = [];
        const cache = new Map<number, BV>();
        const get = (i: number) => cache.get(i) ?? cache.set(i, vert(i)).get(i)!;
        for (let q = 0; q < idx.count; q += 3) {
          const t = [get(idx.getX(q)), get(idx.getX(q + 1)), get(idx.getX(q + 2))];
          if (Math.max(...t.map(mask)) > 0.02 || (t.some((v) => mask(v) > 0) )) tris.push(t);
          else {
            // Un triangle dont aucun sommet n'est pris peut quand même être traversé par le contour : on teste son centre.
            const c: BV = { ...t[0], p: [0, 1, 2].map((d) => (t[0].p[d] + t[1].p[d] + t[2].p[d]) / 3) };
            if (mask(c) > 0.02) tris.push(t);
          }
        }
        // Deux subdivisions : le masque, recalculé sur les nouveaux points, dessine un bord propre.
        const mids = new Map<string, BV>();
        const midOf = (a: BV, b: BV) => { const k = [a.p.join(), b.p.join()].sort().join("|"); return mids.get(k) ?? mids.set(k, mid(a, b)).get(k)!; };
        for (let l = 0; l < 2; l++) {
          const nt: BV[][] = [];
          for (const t of tris) {
            const [a, b, c] = t;
            // Seul le contour a besoin de finesse : en pleine barbe (loin du bord), le triangle
            // reste entier. Une grande barbe comptait 200 000 triangles animés ; elle en compte dix fois moins.
            if (Math.min(mask(a), mask(b), mask(c)) > (l ? 0.04 : 0.3)) { nt.push(t); continue; }
            const ab = midOf(a, b), bc = midOf(b, c), ca = midOf(c, a); nt.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
          }
          tris = nt;
        }
        const P3: number[] = [], N3: number[] = [], J4: number[] = [], W4: number[] = [], tri: number[] = [];
        const ids = new Map<BV, number>();
        const add = (v: BV) => {
          let k = ids.get(v);
          if (k === undefined) {
            k = P3.length / 3; ids.set(v, k);
            const l = Math.hypot(v.n[0], v.n[1], v.n[2]) || 1, o = thick * mask(v) * (bs === "troisjours" ? 1 : 0.4) - (bs === "troisjours" ? 0.03 : 0.12);
            for (let d = 0; d < 3; d++) { P3.push(v.p[d] + (v.n[d] / l) * o); N3.push(v.n[d] / l); }
            J4.push(...v.j); W4.push(...v.w);
          }
          return k;
        };
        for (const t of tris) if (Math.max(mask(t[0]), mask(t[1]), mask(t[2])) > 0) tri.push(add(t[0]), add(t[1]), add(t[2]));
        if (tri.length) {
          const g2 = new THREE.BufferGeometry();
          g2.setAttribute("position", new THREE.Float32BufferAttribute(P3, 3));
          g2.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(J4, 4));
          g2.setAttribute("skinWeight", new THREE.Float32BufferAttribute(W4, 4));
          g2.setAttribute("normal", new THREE.Float32BufferAttribute(N3, 3));
          g2.setIndex(tri);
          // Sous les poils, la barbe pleine est plus sombre : l'ombre entre les brins.
          const under = bs === "troisjours" ? mats.beard : (mats.beard as THREE.MeshStandardMaterial).clone();
          if (under !== mats.beard) (under as THREE.MeshStandardMaterial).color.multiplyScalar(0.55);
          const m = new THREE.SkinnedMesh(g2, under);
          m.bind(sm.skeleton, sm.bindMatrix);
          m.frustumCulled = false;
          sm.parent!.add(m);
          // Les poils : des couches successives (« coquilles ») au-dessus de la barbe, texturées de brins verticaux.
          // Plus on s'éloigne de la peau, moins il reste de brins : la barbe a un volume et un contour en mèches.
          if (bs !== "troisjours") {
            const layers = 5, base = liftDark((mats.beard as THREE.MeshStandardMaterial).color ?? new THREE.Color("#3a2a1a"));
            const uv: number[] = [], outer: number[] = [];
            for (const [v] of [...ids.entries()].sort((a, b) => a[1] - b[1])) {
              const a = Math.atan2(v.p[0], -(v.p[2] - cz));
              uv.push(a * 9, v.p[1] * 0.3);
              const l = Math.hypot(v.n[0], v.n[1], v.n[2]) || 1;
              outer.push(...v.n.map((d) => (d / l) * thick * mask(v) * 0.9));
            }
            for (let k = 1; k <= layers; k++) {
              const t = k / layers, g3 = g2.clone();
              const pa = g3.getAttribute("position") as THREE.BufferAttribute;
              // Les brins tombent un peu en s'éloignant de la peau.
              for (let i = 0; i < pa.count; i++) pa.setXYZ(i, pa.getX(i) + outer[i * 3] * t, pa.getY(i) + outer[i * 3 + 1] * t - 0.25 * t * t * thick, pa.getZ(i) + outer[i * 3 + 2] * t);
              g3.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
              const mat = new THREE.MeshStandardMaterial({ color: base.clone().multiplyScalar(0.85 + 0.35 * t), map: strandTexture(), roughness: 0.8, alphaTest: 0.18 + 0.62 * t, side: THREE.DoubleSide });
              const sh = new THREE.SkinnedMesh(g3, mat);
              sh.bind(sm.skeleton, sm.bindMatrix);
              sh.frustumCulled = false;
              sh.userData.poils = k;
              sm.parent!.add(sh);
            }
          }
        }
      }
    }
    const hs = it.haut.style ?? "tshirt";
    const limb = (d: string) => /^(upperarm|lowerarm|hand|upperleg|lowerleg|foot)\./.test(d);
    const trunk = new Set(["hips", "spine", "chest", "neck"]);
    const onTrunk = (i: number) => trunk.has(domOf(i));
    // Le haut : du bas du buste à l'encolure (plus haut pour un col roulé ou une capuche).
    const neckUp = hs === "colroule" ? 7 : hs === "sweat" || hs === "zip" || hs === "doudoune" ? 1.2 : 0;
    const bottom = ["blouse", "tablier"].includes(hs) ? HIP - 14 : HIP - 6;
    const arm = hs === "debardeur" ? 12.5 : 99;
    shell(onTrunk, [[above(bottom), neckline(neckUp), [-1, 0, 0, arm], [1, 0, 0, arm]]], 0.45, mats.shirt);
    if (mats.collar && neckUp === 0) shell(onTrunk, [[neckline(0), overNeck(-mats.collar.h * 0.7)]], 0.75, mats.collar.m);
    // Les bandes du buste (haut du dessus, rayures, liserés), du dessous au dessus, chacune un peu plus décollée.
    const onShoulder = (i: number) => { const d = domOf(i); return trunk.has(d) || (d.startsWith("upperarm.") && along(i, d, d.replace("upper", "lower")) < 0.3); };
    [...mats.bands].sort((a, b) => a.off - b.off).forEach((b, k) => {
      const planes = [above(HIP + b.y0), below(HIP + b.y1)];
      if (b.y1 > 43) planes.push(neckline(1.5));
      // Pas plus loin que l'attache du bras : au-delà, c'est la manche.
      planes.push([-1, 0, 0, 16.5], [1, 0, 0, 16.5]);
      let regions = withAll(openFront(b.phiGap), planes);
      if (b.front) {
        // Un pan sur le devant seulement (tablier), jusque sur les cuisses.
        const c = Math.cos(b.front), s2 = Math.sin(b.front);
        regions = [[...planes, [-c, 0, -s2, 0], [c, 0, -s2, 0]]];
      }
      const keep = b.y0 < -6 ? (i: number) => onShoulder(i) || domOf(i).startsWith("upperleg.") : onShoulder;
      shell(keep, regions, 0.5 + b.off + 0.04 * (k + 1), b.m);
    });
    // Les manches.
    const sleeveLen = mats.sleeveUpper === mats.skin ? 0 : mats.sleeveFore === mats.skin ? 0.5 : 2;
    for (const s of ["L", "R"]) {
      const ua = `upperarm.${s}`, la = `lowerarm.${s}`, ha = `hand.${s}`;
      if (sleeveLen > 0) shell((i) => domOf(i) === ua, [[alongPl(ua, la, Math.min(1.05, sleeveLen))]], 0.5, mats.sleeveUpper);
      if (sleeveLen > 1) shell((i) => domOf(i) === la, [[alongPl(la, ha, 0.97)]], 0.5, mats.sleeveFore);
    }
    // Le pantalon : de la taille aux chevilles (aux genoux pour un short). Pas de coque sous une jupe.
    const ps = mats.pantStyle;
    if (ps !== "jupe") {
      // Jusqu'à la cheville (au-dessus du genou pour un short), quelle que soit la longueur des jambes.
      const low = ps === "short" ? restPos["lowerleg.L"].y + 6.1 : restPos["foot.L"].y + 0.75;
      shell((i) => { const d = domOf(i); return !limb(d) || /^(upperleg|lowerleg|foot)/.test(d); }, [[below(HIP + 1), above(low)]], 0.6, mats.pants);
    }
    // La jupe : une surface qui tombe du bassin. À chaque hauteur et pour chaque direction, elle passe au large de
    // tout ce qui est au-dessus d'elle (fesses, hanches, cuisses), comme un tissu qui pend ; elle suit le bassin
    // et, en haut, les mêmes os que la peau qu'elle couvre.
    if (ps === "jupe" && mats.skirt) {
      const Y0 = HIP + 2, Y1 = -28, NY = 18, NA = 56, pleats = !!mats.skirt.hem;
      const lower: number[] = [];
      for (let i = 0; i < pos.count; i++) { const d = domOf(i); if (pos.getY(i) < Y0 + 0.5 && pos.getY(i) > Y1 - 2 && !/^(upperarm|lowerarm|hand)/.test(d)) lower.push(i); }
      let cz = 0; for (const i of lower) cz += pos.getZ(i); cz /= lower.length;
      const ang = (i: number) => Math.atan2(pos.getX(i), pos.getZ(i) - cz);
      const ys = Array.from({ length: NY + 1 }, (_, k) => Y0 + ((Y1 - Y0) * k) / NY);
      const R: number[][] = ys.map(() => new Array(NA).fill(0));
      for (const i of lower) {
        const y = pos.getY(i), r = Math.hypot(pos.getX(i), pos.getZ(i) - cz), a = ang(i);
        const b0 = Math.round(((a / (Math.PI * 2)) + 1) * NA) % NA;
        for (let k = 0; k <= NY; k++) if (y >= ys[k] - 0.6) for (const db of [-1, 0, 1]) { const b = (b0 + db + NA) % NA; R[k][b] = Math.max(R[k][b], r * Math.cos(((db * Math.PI * 2) / NA) * 0.5)); }
      }
      for (let k = 0; k <= NY; k++) {
        if (k) for (let b = 0; b < NA; b++) R[k][b] = Math.max(R[k][b], R[k - 1][b]);
        for (let it2 = 0; it2 < 3; it2++) R[k] = R[k].map((r, b) => Math.max(r, (R[k][(b + NA - 1) % NA] + 2 * r + R[k][(b + 1) % NA]) / 4));
      }
      const hipsJ = names.indexOf("hips"), legL = names.indexOf("upperleg.L"), legR = names.indexOf("upperleg.R");
      const near = (x: number, y: number, z: number) => { let best = lower[0], bd = Infinity; for (const i of lower) { const d = (pos.getX(i) - x) ** 2 + (pos.getY(i) - y) ** 2 + (pos.getZ(i) - z) ** 2; if (d < bd) { bd = d; best = i; } } return best; };
      const build = (k0: number, k1: number, mat: THREE.Material, extra: number) => {
        const P: number[] = [], N: number[] = [], J: number[] = [], W: number[] = [], T: number[] = [];
        for (let k = k0; k <= k1; k++) for (let b = 0; b <= NA; b++) {
          const a = ((b % NA) / NA) * Math.PI * 2, t = k / NY;
          const r = R[k][b % NA] + 1.1 + extra + t * t * 3 + (pleats ? 0.35 * t * Math.abs(Math.sin(a * 14)) : 0);
          const x = Math.sin(a) * r, z = cz + Math.cos(a) * r, y = ys[k];
          P.push(x, y, z); N.push(Math.sin(a), 0, Math.cos(a));
          // Les os : ceux de la peau voisine en haut, puis le seul bassin vers l'ourlet (la jupe ne suit pas une cuisse).
          const nb = near(x, y, z), w = new Map<number, number>();
          const ws = [sw.getX(nb), sw.getY(nb), sw.getZ(nb), sw.getW(nb)], js = [si.getX(nb), si.getY(nb), si.getZ(nb), si.getW(nb)];
          const keepSkin = Math.max(0, 1 - t * 2.2);
          // Le buste qui se penche n'emporte pas la jupe (elle découvrait les fesses) : sous la taille, sa part va au bassin.
          const buste = Math.max(0, 1 - t * 12);
          const add = (j: number, v: number) => { if (v > 0) w.set(j, (w.get(j) ?? 0) + v); };
          js.forEach((j, q) => {
            const v = ws[q] * keepSkin, haut = /^(spine|chest)/.test(names[j]);
            if (haut) { add(j, v * buste); add(hipsJ, v * (1 - buste)); } else add(j, v);
          });
          // Vers l'ourlet, le tissu suit la cuisse qui le pousse (jambes croisées, allongé) : chaque côté la sienne,
          // le milieu un peu des deux, et le reste le bassin.
          const cuisse = (1 - keepSkin) * 0.92 * Math.min(1, Math.max(0, (t - 0.12) / 0.4));
          const cote = Math.min(1, Math.max(0, 0.5 + (x * Math.sign(restPos["upperleg.L"].x || 1)) / 14));
          add(legL, cuisse * cote); add(legR, cuisse * (1 - cote)); add(hipsJ, 1 - keepSkin - cuisse);
          const top = [...w].sort((p, q) => q[1] - p[1]).slice(0, 4);
          while (top.length < 4) top.push([0, 0]);
          const sum = top.reduce((s2, [, v]) => s2 + v, 0) || 1;
          J.push(...top.map(([j]) => j)); W.push(...top.map(([, v]) => v / sum));
        }
        jupePts.push(...P);
        const row = NA + 1;
        for (let k = 0; k < k1 - k0; k++) for (let b = 0; b < NA; b++) { const q = k * row + b; T.push(q, q + row, q + 1, q + 1, q + row, q + row + 1); }
        const g2 = new THREE.BufferGeometry();
        g2.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
        g2.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(J, 4));
        g2.setAttribute("skinWeight", new THREE.Float32BufferAttribute(W, 4));
        g2.setIndex(T);
        g2.computeVertexNormals();
        const m2 = new THREE.SkinnedMesh(g2, mat);
        m2.bind(sm.skeleton, sm.bindMatrix);
        m2.frustumCulled = false;
        m2.castShadow = true;
        sm.parent!.add(m2);
      };
      build(0, NY, mats.skirt.m, 0);
      if (mats.skirt.hem) build(NY - 1, NY, mats.skirt.hem, 0.08);
    }
    // Les pieds nus du modèle disparaissent : les chaussures (perso/tenue.ts) les remplacent.
    const keepTri: number[] = [];
    for (let k = 0; k < idx.count; k += 3) {
      const a = idx.getX(k), b = idx.getX(k + 1), c = idx.getX(k + 2);
      if (!(domOf(a).startsWith("foot.") && domOf(b).startsWith("foot.") && domOf(c).startsWith("foot."))) keepTri.push(a, b, c);
    }
    const bodyGeo = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(geo.attributes)) bodyGeo.setAttribute(k, a);
    bodyGeo.setIndex(keepTri);
    sm.geometry = bodyGeo;
    // Les gants et mitaines.
    for (const s of ["L", "R"]) {
      const la = `lowerarm.${s}`, ha = `hand.${s}`;
      if (mats.glove) shell((i) => domOf(i) === ha || domOf(i) === la, [[alongPl(la, ha, 0.9, true)]], 0.35, mats.glove);
      // La mitaine s'arrête net au poignet (un plan de coupe), pas le long des triangles de la main.
      else if (mats.mitaine) shell((i) => domOf(i) === ha || domOf(i) === la, [[alongPl(la, ha, 1.28), alongPl(la, ha, 0.93, true)]], 0.35, mats.mitaine);
    }
  }
  const face = faceOf(it.expression.style ?? "sourire");
  // La normale de la paume, mesurée sur la main au repos : l'axe le plus mince de la main, orienté du côté où
  // les doigts se replient. Elle sert à poser la main à plat, paume vers la table.
  const palm = { L: new THREE.Vector3(0, -1, 0), R: new THREE.Vector3(0, -1, 0) };
  if (body) {
    const sm = body as THREE.SkinnedMesh, pos = sm.geometry.getAttribute("position"), si = sm.geometry.getAttribute("skinIndex");
    const names = sm.skeleton.bones.map((b) => Object.keys(BONES).find((n) => bones[n] === b) ?? b.name);
    for (const s of ["L", "R"] as const) {
      const ax = restPos[`hand.${s}`].clone().sub(restPos[`lowerarm.${s}`]).normalize();
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < pos.count; i++) if (names[si.getX(i)] === `hand.${s}`) pts.push(new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)));
      if (pts.length < 20) continue;
      const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length);
      // Une base du plan perpendiculaire à l'axe, puis la covariance 2D : le petit axe est la normale.
      const e1 = new THREE.Vector3(0, 1, 0).cross(ax); if (e1.lengthSq() < 1e-4) e1.set(1, 0, 0).cross(ax); e1.normalize();
      const e2 = ax.clone().cross(e1).normalize();
      let sxx = 0, syy = 0, sxy = 0;
      for (const p of pts) { const d = p.clone().sub(c), u = d.dot(e1), v = d.dot(e2); sxx += u * u; syy += v * v; sxy += u * v; }
      const th = 0.5 * Math.atan2(2 * sxy, sxx - syy) + Math.PI / 2;
      const n = e1.clone().multiplyScalar(Math.cos(th)).addScaledVector(e2, Math.sin(th)).normalize();
      const proj = pts.map((p) => p.clone().sub(c).dot(ax)), lim = [...proj].sort((a, b) => b - a)[Math.floor(proj.length * 0.15)];
      const tips = pts.filter((_, k) => proj[k] >= lim).reduce((a, p) => a.add(p.clone().sub(c)), new THREE.Vector3());
      palm[s] = tips.dot(n) >= 0 ? n : n.negate();
    }
  }
  const legRest: Record<string, THREE.Euler> = {};
  for (const s of ["L", "R"]) for (const b of ["upperleg", "lowerleg", "foot"]) legRest[`${b}.${s}`] = bones[`${b}.${s}`].rotation.clone();
  const wristRest = { L: new THREE.Quaternion(), R: new THREE.Quaternion() };
  for (const sd of ["L", "R"] as const) {
    const y = restPos[`hand.${sd}`].clone().sub(restPos[`lowerarm.${sd}`]).normalize();
    const z = palm[sd].clone().addScaledVector(y, -palm[sd].dot(y)).normalize();
    wristRest[sd].setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
  }
  // ── De quoi empêcher les traversées : le pourtour des mains et des avant-bras, et l'enveloppe du corps ──
  const contact: MeshRig["contact"] = { L: { hand: [], fore: [] }, R: { hand: [], fore: [] } };
  const assise = { L: 0, R: 0 };
  const env: Enveloppe = { y0: -44, dy: 2, ny: 68, na: 48, R: new Float32Array(68 * 48) };
  if (body) {
    const sm = body as THREE.SkinnedMesh, pos = sm.geometry.getAttribute("position"), si = sm.geometry.getAttribute("skinIndex");
    const names = sm.skeleton.bones.map((b) => Object.keys(BONES).find((n) => bones[n] === b) ?? b.name);
    const DIRS: THREE.Vector3[] = [];
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) DIRS.push(new THREE.Vector3(x, y, z).normalize());
    const v = new THREE.Vector3();
    const best: Record<string, { d: number; p: THREE.Vector3 }[]> = {};
    const keep = (key: string, k: number, d: number) => { const l = (best[key] ??= []); if (!l[k] || d > l[k].d) l[k] = { d, p: v.clone() }; };
    const envAdd = (x: number, y: number, z: number) => {
      const k = Math.round((y - env.y0) / env.dy);
      if (k < 0 || k >= env.ny) return;
      const r = Math.hypot(x, z), b0 = Math.round((Math.atan2(x, -z) / (Math.PI * 2) + 1) * env.na) % env.na;
      for (const db of [-1, 0, 1]) { const q = k * env.na + ((b0 + db + env.na) % env.na); env.R[q] = Math.max(env.R[q], r * (db ? 0.985 : 1)); }
    };
    // Le profil du dessous de la main (le long de la main, vers la paume) : sur quoi elle repose une fois à plat.
    const NB = 16, prof = { L: new Array<number>(NB).fill(-Infinity), R: new Array<number>(NB).fill(-Infinity) };
    const axe = { L: restPos["hand.L"].clone().sub(restPos["lowerarm.L"]).normalize(), R: restPos["hand.R"].clone().sub(restPos["lowerarm.R"]).normalize() };
    const U0 = -1.5, U1 = 12;
    for (let i = 0; i < pos.count; i++) {
      const n = names[si.getX(i)];
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
      if (/^(hips|spine|chest|upperleg|lowerleg|neck|head|jaw)/.test(n)) envAdd(v.x, v.y, v.z);
      const sd = n.endsWith(".L") ? "L" : n.endsWith(".R") ? "R" : null;
      if (sd && n.startsWith("hand.")) {
        v.sub(restPos[n]);
        DIRS.forEach((d, k) => keep(`h${sd}`, k, v.dot(d)));
        const b = Math.floor(((v.dot(axe[sd]) - U0) / (U1 - U0)) * NB);
        if (b >= 0 && b < NB) prof[sd][b] = Math.max(prof[sd][b], v.dot(palm[sd]));
      } else if (sd && n.startsWith("lowerarm.")) {
        const A = restPos[n], len = restPos[`hand.${sd}`].distanceTo(A);
        v.sub(A);
        const t = v.dot(axe[sd]) / len, st = t < 0.38 ? 0 : t < 0.68 ? 1 : 2;
        if (t > 0.15 && t < 1.02) DIRS.forEach((d, k) => { if (Math.abs(d.dot(axe[sd])) < 0.5) keep(`f${sd}${st}`, k, v.dot(d)); });
      }
    }
    for (let q = 0; q < jupePts.length; q += 3) envAdd(jupePts[q], jupePts[q + 1], jupePts[q + 2]);
    for (const sd of ["L", "R"] as const) {
      const uniq = (l: { d: number; p: THREE.Vector3 }[] | undefined) => { const out: THREE.Vector3[] = []; for (const e of l ?? []) if (e && !out.some((q) => q.distanceToSquared(e.p) < 0.04)) out.push(e.p); return out; };
      contact[sd].hand = uniq(best[`h${sd}`]);
      contact[sd].fore = [0, 1, 2].flatMap((st) => uniq(best[`f${sd}${st}`]).map((p) => ({ p, t: Math.max(0.2, Math.min(1, p.dot(axe[sd]) / restPos[`hand.${sd}`].distanceTo(restPos[`lowerarm.${sd}`]))) })));
      // La droite d'appui : celle qui touche le dessous de la main de part et d'autre de son milieu, sans la couper.
      const pr = prof[sd].map((h, b) => ({ u: U0 + ((b + 0.5) / NB) * (U1 - U0), h })).filter((e) => e.h > -Infinity);
      const um = pr.reduce((a, e) => a + e.u, 0) / Math.max(1, pr.length);
      for (const a of pr) for (const b of pr) {
        if (!(a.u < um && b.u >= um)) continue;
        const k = (b.h - a.h) / (b.u - a.u);
        if (pr.every((e) => e.h <= a.h + k * (e.u - a.u) + 1e-4)) assise[sd] = Math.atan(k);
      }
    }
  }
  const q4 = () => ({ L: new THREE.Quaternion(), R: new THREE.Quaternion() });
  return { scene, bones, restPos, restLocal, face, palm, legRest, wristRest, fore: q4(), handQ: q4(), contact, assise, env };
}

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3();
/** Fait pivoter l'os autour du point pivot (repère de repos) au lieu de sa propre tête. */
function pivotAbout(rig: MeshRig, name: string, q: THREE.Quaternion, pivot: THREE.Vector3, extra?: THREE.Vector3) {
  const b = rig.bones[name];
  const d = pivot.clone().sub(rig.restPos[name]);
  b.quaternion.copy(q);
  b.position.copy(rig.restLocal[name]).add(d).sub(d.clone().applyQuaternion(q));
  if (extra) b.position.add(extra);
}

/**
 * Les jambes croisées (k de 0 à 1), pour le personnage allongé sur le flanc droit : la jambe du dessus (gauche, −x)
 * passe devant l'autre, genou un peu plié, le pied posé devant ; celle du dessous plie légèrement le genou.
 * Repère des os = repère du modèle : rotation.x > 0 avance la jambe (−z), rotation.z > 0 la porte vers +x.
 */
export interface Enveloppe { y0: number; dy: number; ny: number; na: number; R: Float32Array }

/** Le rayon de l'enveloppe du corps au repos, à la hauteur y (repère du modèle) et dans la direction phi (0 = devant). */
export function rayonEnv(e: Enveloppe, phi: number, y: number): number {
  const fy = Math.max(0, Math.min(e.ny - 1, (y - e.y0) / e.dy)), k0 = Math.floor(fy), k1 = Math.min(e.ny - 1, k0 + 1), ty = fy - k0;
  const fa = ((phi / (Math.PI * 2)) % 1 + 1) % 1 * e.na, b0 = Math.floor(fa) % e.na, b1 = (b0 + 1) % e.na, ta = fa - Math.floor(fa);
  const at = (k: number) => e.R[k * e.na + b0] * (1 - ta) + e.R[k * e.na + b1] * ta;
  return at(k0) * (1 - ty) + at(k1) * ty;
}

export function poseLegs(rig: MeshRig, k: number) {
  const set = (n: string, x: number, z = 0) => { const r = rig.legRest[n]; rig.bones[n].rotation.set(r.x + x * k, r.y, r.z + z * k); };
  set("upperleg.L", 0.55, 0.17);
  set("lowerleg.L", -0.5);
  set("foot.L", 0.1, -0.2);
  set("upperleg.R", 0.12);
  set("lowerleg.R", -0.22);
  set("foot.R", 0.1);
}

/**
 * Pose le modèle : le buste et la tête suivent les groupes du personnage (où sont accrochés les cosmétiques), les bras
 * suivent épaule → coude → poignet calculés par animate (repère root).
 */
export function poseMeshRig(rig: MeshRig, torso: THREE.Object3D, head: THREE.Object3D, arms: { elbow: THREE.Vector3; wrist: THREE.Vector3; shoulder: THREE.Vector3; side: number; handDir: THREE.Vector3 | null; palmDir?: THREE.Vector3; /** Part de la rotation de paume appliquée (0 à 1). */ palmK?: number }[], hip: number) {
  const qs = _q.setFromEuler(torso.rotation);
  pivotAbout(rig, "spine", qs, new THREE.Vector3(0, hip, 0), new THREE.Vector3(0, torso.position.y - hip, 0));
  const qh = new THREE.Quaternion().setFromEuler(head.rotation);
  pivotAbout(rig, "head", qh, new THREE.Vector3(0, HEAD_Y + hip, HEAD_Z));
  // L'expression.
  rig.bones.jaw.rotation.x = rig.face.jaw;
  (["L", "R"] as const).forEach((s, k) => {
    rig.bones[`mouth.${s}`].position.copy(rig.restLocal[`mouth.${s}`]).add(rig.face.mouth[k]);
    rig.bones[`brow.${s}`].position.copy(rig.restLocal[`brow.${s}`]).add(_v.set(0, rig.face.brow * 0.6, 0));
  });
  // Les bras, dans le repère du modèle (root décalé de BODY_Z).
  for (const a of arms) {
    const s = a.side < 0 ? "L" : "R";
    const { QU, QF, QH } = orienterBras(rig, a);
    // Le parent du bras (la poitrine) est tourné comme le buste.
    rig.bones[`upperarm.${s}`].quaternion.copy(qs.clone().invert().multiply(QU));
    rig.bones[`lowerarm.${s}`].quaternion.copy(QU.clone().invert().multiply(QF));
    rig.bones[`hand.${s}`].quaternion.copy(QF.clone().invert().multiply(QH));
    rig.handQ[s].copy(QH);
    rig.fore[s].copy(QF);
  }
}

type BrasPose = { elbow: THREE.Vector3; wrist: THREE.Vector3; shoulder: THREE.Vector3; side: number; handDir: THREE.Vector3 | null; palmDir?: THREE.Vector3; palmK?: number };

/** L'orientation du bras, de l'avant-bras et de la main (repère du modèle) pour une pose épaule → coude → poignet. */
export function orienterBras(rig: MeshRig, a: BrasPose) {
  const s = a.side < 0 ? "L" : "R";
  const u0 = rig.restPos[`lowerarm.${s}`].clone().sub(rig.restPos[`upperarm.${s}`]).normalize();
  const f0 = rig.restPos[`hand.${s}`].clone().sub(rig.restPos[`lowerarm.${s}`]).normalize();
  const dU = a.elbow.clone().sub(a.shoulder).normalize(), dF = a.wrist.clone().sub(a.elbow).normalize();
  const QU = new THREE.Quaternion().setFromUnitVectors(u0, dU);
  const QF = new THREE.Quaternion().setFromUnitVectors(f0.clone().applyQuaternion(QU), dF).multiply(QU);
  if (!a.handDir) return { QU, QF, QH: QF.clone() };
  const QH = new THREE.Quaternion().setFromUnitVectors(f0.clone().applyQuaternion(QF), a.handDir).multiply(QF);
  if (a.palmDir) {
    // La paume tournée vers palmDir : une rotation autour de l'axe de la main ; l'avant-bras en prend la moitié.
    const ax = a.handDir.clone().normalize();
    const n = rig.palm[s].clone().applyQuaternion(QH), want = a.palmDir.clone();
    n.addScaledVector(ax, -n.dot(ax)); want.addScaledVector(ax, -want.dot(ax));
    if (n.lengthSq() > 1e-6 && want.lengthSq() > 1e-6) {
      n.normalize(); want.normalize();
      const ang = Math.atan2(n.clone().cross(want).dot(ax), n.dot(want)) * (a.palmK ?? 1);
      QF.premultiply(new THREE.Quaternion().setFromAxisAngle(dF, ang * 0.5));
      QH.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, ang));
    }
  }
  return { QU, QF, QH };
}

/** La position de repos d'un os, dans le repère root (z décalé de bodyZ). */
export const restBone = (name: string, bodyZ: number) => v3(BONES[name]).add(new THREE.Vector3(0, 0, bodyZ));
