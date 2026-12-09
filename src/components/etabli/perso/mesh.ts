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
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { Item } from "@/content/boutique";
import { HEAD_Y, HEAD_Z, neckY, std } from "./corps";
import { BONES } from "./gabarit";

export const PERSO_URL = "/models/perso.glb";
let gltf: GLTF | null = null;
let pending: Promise<GLTF | null> | null = null;
/** Charge le modèle (une seule fois). Hors navigateur, ne fait rien. */
export function loadPerso(): Promise<GLTF | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  pending ??= new GLTFLoader().loadAsync(PERSO_URL).then((g) => (gltf = g)).catch(() => null);
  return pending;
}
export const persoReady = () => gltf;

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
}

/** Une bande du buste (haut du dessus, rayure, liseré) : sa hauteur dans le repère du buste et son ouverture devant. */
export interface Band { m: THREE.Material; off: number; y0: number; y1: number; phiGap: number; front?: number }

export interface MeshItems { peau: Item; regard: Item; expression: Item; haut: Item; pantalon: Item; chaussures: Item; mains: Item }

const v3 = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
export const ARM_L1 = v3(BONES["lowerarm.R"]).distanceTo(v3(BONES["upperarm.R"]));
export const ARM_L2 = v3(BONES["hand.R"]).distanceTo(v3(BONES["lowerarm.R"]));

/** L'iris peint : blanc de l'œil, iris de la couleur choisie (avec ses stries), pupille et reflet. */
function eyeTexture(color: string, glowing: boolean): THREE.Texture | null {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const c = cv.getContext("2d")!;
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

/**
 * Habille le vrai modèle et le pose dans le repère du personnage (root). mats donne les matériaux des vêtements de
 * base, repris du personnage de secours pour garder exactement les mêmes couleurs et motifs.
 */
export function buildMeshRig(g: GLTF, it: MeshItems, mats: { skin: THREE.Material; shirt: THREE.Material; sleeveUpper: THREE.Material; sleeveFore: THREE.Material; pants: THREE.Material; shoe: THREE.Material; sole: THREE.Material; pantStyle: string; collar: { m: THREE.Material; h: number } | null; bands: Band[]; glove: THREE.Material | null; mitaine: THREE.Material | null }, bodyZ: number): MeshRig {
  const scene = cloneSkinned(g.scene);
  scene.position.set(0, 0, bodyZ);
  const bones: Record<string, THREE.Bone> = {};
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
  const restPos: Record<string, THREE.Vector3> = {}, restLocal: Record<string, THREE.Vector3> = {};
  for (const n of Object.keys(BONES)) { restPos[n] = v3(BONES[n]); restLocal[n] = bones[n].position.clone(); }

  // Les jambes : le modèle est livré pieds écartés ; on les ramène sous les hanches, sur les chaussures (x = ±7,5).
  for (const s of ["L", "R"]) {
    const sign = s === "L" ? 1 : -1;
    bones[`upperleg.${s}`].rotation.z = sign * 0.157;
    bones[`foot.${s}`].rotation.z = -sign * 0.157;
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
    const wn = new Float32Array(pos.count * 3);
    {
      const key = (i: number) => `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
      const acc = new Map<string, THREE.Vector3>();
      for (let i = 0; i < pos.count; i++) { const k = key(i); const v = acc.get(k) ?? acc.set(k, new THREE.Vector3()).get(k)!; v.x += nrm.getX(i); v.y += nrm.getY(i); v.z += nrm.getZ(i); }
      for (let i = 0; i < pos.count; i++) { const v = acc.get(key(i))!.clone().normalize(); wn[i * 3] = v.x; wn[i * 3 + 1] = v.y; wn[i * 3 + 2] = v.z; }
    }
    const sw = geo.getAttribute("skinWeight");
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
          P3.push(pos.getX(i), pos.getY(i), pos.getZ(i)); N3.push(wn[i * 3], wn[i * 3 + 1], wn[i * 3 + 2]);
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
      const low = ps === "short" ? -40 : -87.5;
      shell((i) => { const d = domOf(i); return !d.startsWith("foot.") && (!limb(d) || /^(upperleg|lowerleg)/.test(d)); }, [[below(HIP + 1), above(low)]], 0.6, mats.pants);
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
      else if (mats.mitaine) shell((i) => domOf(i) === ha, [[alongPl(la, ha, 1.28)]], 0.35, mats.mitaine);
    }
  }
  const face = faceOf(it.expression.style ?? "sourire");
  return { scene, bones, restPos, restLocal, face };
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
 * Pose le modèle : le buste et la tête suivent les groupes du personnage (où sont accrochés les cosmétiques), les bras
 * suivent épaule → coude → poignet calculés par animate (repère root).
 */
export function poseMeshRig(rig: MeshRig, torso: THREE.Object3D, head: THREE.Object3D, arms: { elbow: THREE.Vector3; wrist: THREE.Vector3; shoulder: THREE.Vector3; side: number; handDir: THREE.Vector3 | null }[], hip: number) {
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
    const U = rig.bones[`upperarm.${s}`], F = rig.bones[`lowerarm.${s}`], H = rig.bones[`hand.${s}`];
    const u0 = rig.restPos[`lowerarm.${s}`].clone().sub(rig.restPos[`upperarm.${s}`]).normalize();
    const f0 = rig.restPos[`hand.${s}`].clone().sub(rig.restPos[`lowerarm.${s}`]).normalize();
    const dU = a.elbow.clone().sub(a.shoulder).normalize(), dF = a.wrist.clone().sub(a.elbow).normalize();
    const QU = new THREE.Quaternion().setFromUnitVectors(u0, dU);
    // Le parent du bras (la poitrine) est tourné comme le buste.
    U.quaternion.copy(qs.clone().invert().multiply(QU));
    const QF = _q2.setFromUnitVectors(_w.copy(f0).applyQuaternion(QU), dF).multiply(QU);
    F.quaternion.copy(QU.clone().invert().multiply(QF));
    if (a.handDir) {
      const QH = new THREE.Quaternion().setFromUnitVectors(_w.copy(f0).applyQuaternion(QF), a.handDir).multiply(QF);
      H.quaternion.copy(QF.clone().invert().multiply(QH));
    } else H.quaternion.identity();
  }
}

/** La position de repos d'un os, dans le repère root (z décalé de bodyZ). */
export const restBone = (name: string, bodyZ: number) => v3(BONES[name]).add(new THREE.Vector3(0, 0, bodyZ));
