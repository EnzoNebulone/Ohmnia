/**
 * Construit public/models/perso.glb à partir des données MakeHuman (base hm08, cibles, squelette et poids par défaut),
 * publiées sous CC0 1.0 par la communauté MakeHuman (https://github.com/makehumancommunity/makehuman, dossier
 * makehuman/data). Aucun code MakeHuman n'est utilisé : seulement leurs fichiers de données.
 *
 *   node scripts/perso/build-mesh.mjs <dossier makehuman/data> h|f
 * (données : clone de makehumancommunity/makehuman, dossiers 3dobjs, rigs, eyes et targets/{macrodetails,breast,hip,torso})
 *
 * Deux profils : h (masculin : épaules larges, musclé) et f (féminin : hanches, poitrine, taille fine).
 * Sorties : public/models/perso-<profil>.glb et src/components/etabli/perso/gabarit-<profil>.ts.
 *
 * Le personnage sort aux unités d'Ohmnia : pieds à y = FLOOR, centré en x = 0 et z = 0, de face vers −z.
 * Le squelette est réduit à ce que l'établi anime (bassin, colonne, cou, tête, mâchoire, bras, mains, jambes, pieds),
 * les poids des petits os (doigts, visage, orteils) sont reportés sur l'os gardé le plus proche.
 */
import fs from "node:fs";
import path from "node:path";

const DATA = process.argv[2];
const PROFIL = process.argv[3] === "f" ? "f" : "h";
const OUT = `public/models/perso-${PROFIL}.glb`;
// Même taille pour les deux : les repères verticaux (cou, épaules, tête) restent communs aux cosmétiques.
const FLOOR = -95, HEIGHT = 166;
const M = "targets/macrodetails/";
const TARGETS = PROFIL === "h"
  ? [
      [M + "universal-male-young-maxmuscle-averageweight.target", 0.45],
      [M + "universal-male-young-averagemuscle-averageweight.target", 0.7],
      [M + "caucasian-male-young.target", 0.5],
      [M + "proportions/male-young-maxmuscle-averageweight-idealproportions.target", 0.35],
      [M + "proportions/male-young-averagemuscle-averageweight-idealproportions.target", 0.65],
      // Carrure en V, pectoraux, bassin étroit.
      ["targets/torso/torso-vshape-incr.target", 0.25],
      ["targets/torso/torso-muscle-pectoral-incr.target", 0.25],
      ["targets/hip/hip-scale-horiz-decr.target", 0.15],
    ]
  : [
      // Au-delà de 1 : une silhouette nettement plus féminine que la moyenne (taille, hanches, poitrine).
      [M + "universal-female-young-averagemuscle-averageweight.target", 1.45],
      [M + "caucasian-female-young.target", 0.8],
      [M + "proportions/female-young-averagemuscle-averageweight-idealproportions.target", 1.4],
      // Poitrine, hanches plus larges, buste en sablier.
      ["targets/breast/female-young-averagemuscle-averageweight-maxcup-maxfirmness.target", 0.4],
      ["targets/breast/breast-trans-up.target", 0.6],
      ["targets/breast/breast-volume-vert-up.target", 0.5],
      ["targets/breast/breast-point-decr.target", 1],
      ["targets/breast/nipple-point-decr.target", 1],
      ["targets/hip/hip-scale-horiz-incr.target", 0.55],
      ["targets/torso/torso-vshape-decr.target", 0.4],
    ];

// ── Le maillage de base ──
const obj = fs.readFileSync(path.join(DATA, "3dobjs/base.obj"), "utf8").split("\n");
const V = [];
const faces = { body: [], eyes: [], mouth: [] };
let group = "";
for (const l of obj) {
  if (l.startsWith("v ")) V.push(l.split(/\s+/).slice(1, 4).map(Number));
  else if (l.startsWith("g ")) group = l.slice(2).trim();
  else if (l.startsWith("f ")) {
    const f = l.split(/\s+/).slice(1).filter(Boolean).map((t) => Number(t.split("/")[0]) - 1);
    const key = group === "body" ? "body" : group === "helper-l-eye" || group === "helper-r-eye" ? "eyes" : ["helper-upper-teeth", "helper-lower-teeth", "helper-tongue"].includes(group) ? "mouth" : null;
    if (key) faces[key].push(f);
  }
}
for (const [file, w] of TARGETS) {
  for (const l of fs.readFileSync(path.join(DATA, file), "utf8").split("\n")) {
    if (!l.trim() || l.startsWith("#")) continue;
    const [i, dx, dy, dz] = l.trim().split(/\s+/).map(Number);
    V[i][0] += w * dx; V[i][1] += w * dy; V[i][2] += w * dz;
  }
}

// ── Le squelette réduit ──
const skel = JSON.parse(fs.readFileSync(path.join(DATA, "rigs/default.mhskel"), "utf8"));
const wts = JSON.parse(fs.readFileSync(path.join(DATA, "rigs/default_weights.mhw"), "utf8")).weights;
const centroid = (ids) => { const c = [0, 0, 0]; for (const i of ids) for (let k = 0; k < 3; k++) c[k] += V[i][k] / ids.length; return c; };
const joint = (name) => centroid(skel.joints[name]);
/** Les os gardés : [nom, os MakeHuman de la tête de l'os, os MakeHuman de la queue, parent]. */
const KEEP = [
  ["hips", "spine05", "spine05", null],
  ["spine", "spine04", "spine03", "hips"],
  ["chest", "spine02", "spine01", "spine"],
  ["neck", "neck01", "neck03", "chest"],
  ["head", "head", "head", "neck"],
  ["jaw", "jaw", "jaw", "head"],
];
for (const s of ["L", "R"]) KEEP.push(
  [`upperarm.${s}`, `upperarm01.${s}`, `upperarm02.${s}`, "chest"],
  [`lowerarm.${s}`, `lowerarm01.${s}`, `lowerarm02.${s}`, `upperarm.${s}`],
  [`hand.${s}`, `wrist.${s}`, `wrist.${s}`, `lowerarm.${s}`],
  [`upperleg.${s}`, `upperleg01.${s}`, `upperleg02.${s}`, "hips"],
  [`lowerleg.${s}`, `lowerleg01.${s}`, `lowerleg02.${s}`, `upperleg.${s}`],
  [`foot.${s}`, `foot.${s}`, `foot.${s}`, `lowerleg.${s}`],
  // Pour les expressions : le coin de la bouche et le sourcil.
  [`mouth.${s}`, `levator05.${s}`, `levator05.${s}`, "head"],
  [`brow.${s}`, `oculi01.${s}`, `oculi01.${s}`, "head"],
);
const keptOf = new Map();
const mhToKept = {};
for (const [name, a, b] of KEEP) { mhToKept[a] = name; mhToKept[b] = name; }
Object.assign(mhToKept, { root: "hips", "pelvis.L": "hips", "pelvis.R": "hips", "clavicle.L": "chest", "clavicle.R": "chest", "shoulder01.L": "upperarm.L", "shoulder01.R": "upperarm.R", "breast.L": "chest", "breast.R": "chest", neck02: "neck" });
const keptFor = (bone) => {
  if (keptOf.has(bone)) return keptOf.get(bone);
  let b = bone;
  while (b && !mhToKept[b]) b = skel.bones[b].parent;
  const k = b ? mhToKept[b] : "hips";
  keptOf.set(bone, k);
  return k;
};
const boneIndex = Object.fromEntries(KEEP.map(([n], i) => [n, i]));

// ── Repère d'Ohmnia : mise à l'échelle, pieds au sol, de face vers −z (rotation d'un demi-tour) ──
const bodyIds = new Set(faces.body.flat());
let minY = Infinity, maxY = -Infinity, cx = 0, cz = 0;
for (const i of bodyIds) { minY = Math.min(minY, V[i][1]); maxY = Math.max(maxY, V[i][1]); cx += V[i][0]; cz += V[i][2]; }
cx /= bodyIds.size; cz /= bodyIds.size;
const S = HEIGHT / (maxY - minY);
// Centre en z : le milieu du buste à hauteur de poitrine (et pas la moyenne de tous les sommets).
{
  const yc = minY + (maxY - minY) * 0.72;
  let zmin = Infinity, zmax = -Infinity;
  for (const i of bodyIds) if (Math.abs(V[i][1] - yc) < 0.05 && Math.abs(V[i][0] - cx) < 0.6) { zmin = Math.min(zmin, V[i][2]); zmax = Math.max(zmax, V[i][2]); }
  cz = (zmin + zmax) / 2;
}
const tr = (p) => [-(p[0] - cx) * S, (p[1] - minY) * S + FLOOR, -(p[2] - cz) * S];
// La poitrine lissée (tétons gommés) : un personnage de jeu, habillé, pas une planche d'anatomie.
{
  const nb = new Map();
  for (const f of faces.body) for (let k = 0; k < f.length; k++) {
    const a = f[k], b = f[(k + 1) % f.length];
    if (!nb.has(a)) nb.set(a, new Set());
    if (!nb.has(b)) nb.set(b, new Set());
    nb.get(a).add(b); nb.get(b).add(a);
  }
  // Les tétons : un disque autour du point le plus avancé de chaque sein, tendu comme une membrane sur son bord.
  for (const sg of [1, -1]) {
    const fr = [...bodyIds].map((i) => [i, tr(V[i])]).filter(([, t]) => t[1] > 10 && t[1] < 45 && sg * t[0] > 2 && sg * t[0] < 15).sort((a, b) => a[1][2] - b[1][2]);
    const c = fr[0][1];
    const disc = fr.filter(([, t]) => Math.hypot(t[0] - c[0], t[1] - c[1]) < 4.5 && t[2] < c[2] + 4).map(([i]) => i);
    for (let it = 0; it < 120; it++) {
      const next = disc.map((i) => { const n = [...nb.get(i)]; return [0, 1, 2].map((d) => n.reduce((s2, j) => s2 + V[j][d], 0) / n.length); });
      disc.forEach((i, k) => (V[i] = next[k]));
    }
  }
  const sel = [...bodyIds].filter((i) => { const t = tr(V[i]); return t[1] > 22 && t[1] < 42 && t[2] < -1 && Math.abs(t[0]) < 15; });
  // Lissage de Taubin (un pas qui lisse, un pas qui regonfle) : les détails partent, le volume reste.
  for (let it = 0; it < 40; it++) {
    const f = it % 2 ? -0.53 : 0.5;
    const next = sel.map((i) => { const n = [...nb.get(i)]; const m = [0, 1, 2].map((d) => n.reduce((s2, j) => s2 + V[j][d], 0) / n.length); return m.map((v, d) => V[i][d] + (v - V[i][d]) * f); });
    sel.forEach((i, k) => (V[i] = next[k]));
  }
}

// ── Poids par sommet (4 influences au plus) ──
const perVert = new Map();
for (const [bone, list] of Object.entries(wts)) {
  const k = boneIndex[keptFor(bone)];
  for (const [i, w] of list) {
    let m = perVert.get(i);
    if (!m) perVert.set(i, (m = new Map()));
    m.set(k, (m.get(k) ?? 0) + w);
  }
}

// ── Les primitives : corps (sommets partagés : ombrage lisse) et yeux ──
function primitive(fs) {
  const used = [...new Set(fs.flat())];
  const remap = new Map(used.map((v, i) => [v, i]));
  const pos = new Float32Array(used.length * 3), joints = new Uint8Array(used.length * 4), weights = new Float32Array(used.length * 4);
  used.forEach((v, i) => {
    pos.set(tr(V[v]), i * 3);
    const m = [...(perVert.get(v) ?? new Map([[boneIndex.head, 1]])).entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const sum = m.reduce((s, [, w]) => s + w, 0) || 1;
    m.forEach(([j, w], k) => { joints[i * 4 + k] = j; weights[i * 4 + k] = w / sum; });
  });
  const idx = [];
  for (const f of fs) for (let k = 1; k + 1 < f.length; k++) idx.push(remap.get(f[0]), remap.get(f[k]), remap.get(f[k + 1]));
  // Normales lissées : la moyenne des faces qui touchent chaque sommet.
  const nrm = new Float32Array(pos.length);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
    const ab = [0, 1, 2].map((k) => pos[b * 3 + k] - pos[a * 3 + k]), ac = [0, 1, 2].map((k) => pos[c * 3 + k] - pos[a * 3 + k]);
    const n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) nrm[v * 3 + k] += n[k];
  }
  for (let i = 0; i < nrm.length; i += 3) { const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1; nrm[i] /= l; nrm[i + 1] /= l; nrm[i + 2] /= l; }
  return { pos, nrm, joints, weights, idx: new Uint32Array(idx) };
}
const prims = { body: primitive(faces.body), eyes: primitive(faces.eyes), mouth: primitive(faces.mouth) };

// ── Les os au repos (positions absolues ; le glTF les veut relatives au parent) ──
const heads = KEEP.map(([, a]) => tr(joint(`${a}____head`)));
const nodes = [], skinJoints = [];
const ibm = new Float32Array(KEEP.length * 16);
KEEP.forEach(([name, , , parent], i) => {
  const p = heads[i], pp = parent ? heads[boneIndex[parent]] : [0, 0, 0];
  nodes.push({ name, translation: [p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]], children: [] });
  skinJoints.push(i);
  ibm.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -p[0], -p[1], -p[2], 1], i * 16);
});
KEEP.forEach(([, , , parent], i) => { if (parent) nodes[boneIndex[parent]].children.push(i); });
for (const n of nodes) if (!n.children.length) delete n.children;

// ── L'écriture du GLB ──
const chunks = [];
let offset = 0;
const views = [], accessors = [];
function add(arr, type, comp, target, minmax) {
  const buf = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength);
  const pad = (4 - (buf.length % 4)) % 4;
  views.push({ buffer: 0, byteOffset: offset, byteLength: buf.length, ...(target ? { target } : {}) });
  chunks.push(buf, Buffer.alloc(pad));
  offset += buf.length + pad;
  const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[type];
  const acc = { bufferView: views.length - 1, componentType: comp, count: arr.length / n, type };
  if (minmax) {
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < arr.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], arr[i + k]); mx[k] = Math.max(mx[k], arr[i + k]); }
    Object.assign(acc, { min: mn, max: mx });
  }
  accessors.push(acc);
  return accessors.length - 1;
}
const meshPrims = [];
const materials = [
  { name: "Skin", pbrMetallicRoughness: { baseColorFactor: [0.85, 0.65, 0.5, 1], metallicFactor: 0, roughnessFactor: 0.6 } },
  { name: "Eyes", pbrMetallicRoughness: { baseColorFactor: [0.95, 0.94, 0.92, 1], metallicFactor: 0, roughnessFactor: 0.2 } },
  { name: "Mouth", pbrMetallicRoughness: { baseColorFactor: [0.9, 0.86, 0.8, 1], metallicFactor: 0, roughnessFactor: 0.4 } },
];
// Les yeux reçoivent des UV planes, de face : l'iris se peint au centre de la texture.
{
  const E = prims.eyes, n = E.pos.length / 3, uv = new Float32Array(n * 2);
  for (const side of [-1, 1]) {
    const ids = [...Array(n).keys()].filter((i) => Math.sign(E.pos[i * 3]) === side);
    const c = [0, 1, 2].map((k) => ids.reduce((s, i) => s + E.pos[i * 3 + k], 0) / ids.length);
    const r = Math.max(...ids.map((i) => Math.hypot(E.pos[i * 3] - c[0], E.pos[i * 3 + 1] - c[1])));
    for (const i of ids) { uv[i * 2] = 0.5 - (E.pos[i * 3] - c[0]) / (2 * r); uv[i * 2 + 1] = 0.5 + (E.pos[i * 3 + 1] - c[1]) / (2 * r); }
  }
  E.uv = uv;
}
["body", "eyes", "mouth"].forEach((k, mi) => {
  const p = prims[k];
  meshPrims.push({
    attributes: {
      POSITION: add(p.pos, "VEC3", 5126, 34962, true),
      NORMAL: add(p.nrm, "VEC3", 5126, 34962),
      JOINTS_0: add(p.joints, "VEC4", 5121, 34962),
      WEIGHTS_0: add(p.weights, "VEC4", 5126, 34962),
      ...(p.uv ? { TEXCOORD_0: add(p.uv, "VEC2", 5126, 34962) } : {}),
    },
    indices: add(p.idx, "SCALAR", 5125, 34963),
    material: mi,
  });
});
const ibmAcc = add(ibm, "MAT4", 5126);
const meshNode = nodes.length;
nodes.push({ name: "Perso", mesh: 0, skin: 0 });
const bin = Buffer.concat(chunks);
const gltf = {
  asset: { version: "2.0", generator: "Ohmnia build-mesh", copyright: "Base mesh, targets and rig: MakeHuman community, CC0 1.0" },
  scene: 0,
  scenes: [{ nodes: [0, meshNode] }],
  nodes,
  meshes: [{ name: "Perso", primitives: meshPrims }],
  materials,
  skins: [{ joints: skinJoints, inverseBindMatrices: ibmAcc, skeleton: 0 }],
  accessors,
  bufferViews: views,
  buffers: [{ byteLength: bin.length }],
};
let json = Buffer.from(JSON.stringify(gltf));
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0); header.writeUInt32LE(2, 4);
const total = 12 + 8 + json.length + 8 + bin.length;
header.writeUInt32LE(total, 8);
const jh = Buffer.alloc(8); jh.writeUInt32LE(json.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
const bh = Buffer.alloc(8); bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004e4942, 4);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, Buffer.concat([header, jh, json, bh, bin]));
console.log(`${OUT} : ${prims.body.pos.length / 3} + ${prims.eyes.pos.length / 3} sommets, ${KEEP.length} os, ${(total / 1024).toFixed(0)} Ko, échelle ${S.toFixed(3)}`);
console.log(JSON.stringify(Object.fromEntries(KEEP.map(([n], i) => [n, heads[i].map((v) => +v.toFixed(2))]))));

// ── Le gabarit des cosmétiques : la forme exacte du corps, échantillonnée (src/components/etabli/perso/gabarit.ts) ──
{
  const HIP = 4;
  const P = prims.body, n = P.pos.length / 3;
  const dom = (i) => KEEP[P.joints[i * 4]][0];
  const at = (i) => [P.pos[i * 3], P.pos[i * 3 + 1], P.pos[i * 3 + 2]];
  const tris = (pred) => { const t = []; for (let k = 0; k < P.idx.length; k += 3) { const a = P.idx[k], b = P.idx[k + 1], c = P.idx[k + 2]; if (pred(a) && pred(b) && pred(c)) t.push([at(a), at(b), at(c)]); } return t; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** Tous les t où le rayon o + t·d coupe les triangles (Möller-Trumbore). */
  const hits = (T, o, d) => {
    const out = [];
    for (const [a, b, c] of T) {
      const e1 = sub(b, a), e2 = sub(c, a), p = cross(d, e2), det = dot(e1, p);
      if (Math.abs(det) < 1e-9) continue;
      const tv = sub(o, a), u = dot(tv, p) / det;
      if (u < 0 || u > 1) continue;
      const q = cross(tv, e1), v = dot(d, q) / det;
      if (v < 0 || u + v > 1) continue;
      const t = dot(e2, q) / det;
      if (t > 0) out.push(t);
    }
    return out;
  };
  const headSet = new Set(["head", "jaw", "mouth.L", "mouth.R", "brow.L", "brow.R", "neck"]);
  const headT = tris((i) => headSet.has(dom(i)) && at(i)[1] > 44);
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (const tr3 of headT) for (const p of tr3) if (p[1] > 48) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); }
  const HC = [0, +((mn[1] + mx[1]) / 2).toFixed(2), +((mn[2] + mx[2]) / 2).toFixed(2)];
  const HXYZ = [0, 1, 2].map((k) => +((mx[k] - mn[k]) / 2).toFixed(2));
  // Le crâne : rayon depuis le centre de la tête, theta 0..180° (pas de 5°), phi 0..355° (pas de 5°), phi = 0 devant (−z).
  const NT = 37, NP = 72;
  const raw = [];
  for (let it = 0; it < NT; it++) for (let ip = 0; ip < NP; ip++) {
    const th = (it * Math.PI) / (NT - 1), ph = (ip * 2 * Math.PI) / NP;
    const d = [Math.sin(th) * Math.sin(ph), Math.cos(th), -Math.sin(th) * Math.cos(ph)];
    const h = hits(headT, HC, d);
    // Vers les oreilles, la première peau rencontrée (le côté de la tête), pas le pavillon qui dépasse.
    const earward = Math.abs(d[0]) > 0.8;
    raw.push(h.length ? (earward ? Math.min(...h) : Math.max(...h)) : NaN);
  }
  // Les trous (sous le menton, dans le cou) prennent la valeur voisine.
  const get = (it, ip) => raw[it * NP + (((ip % NP) + NP) % NP)];
  for (let pass = 0; pass < 40; pass++) for (let it = 0; it < NT; it++) for (let ip = 0; ip < NP; ip++) {
    if (!isNaN(get(it, ip))) continue;
    const nb = [get(it - 1 >= 0 ? it - 1 : 0, ip), get(Math.min(NT - 1, it + 1), ip), get(it, ip - 1), get(it, ip + 1)].filter((v) => !isNaN(v));
    if (nb.length) raw[it * NP + ip] = nb.reduce((a, b) => a + b) / nb.length;
  }
  // Lissé : le crâne sans les oreilles ni le nez, sur lequel se posent coiffures et couvre-chefs.
  const skull = [];
  for (let it = 0; it < NT; it++) for (let ip = 0; ip < NP; ip++) {
    let s = 0, w = 0;
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) {
      const jt = Math.max(0, Math.min(NT - 1, it + a)), g = Math.exp(-(a * a + b * b) / 4.5);
      s += get(jt, ip + b) * g; w += g;
    }
    // Garder le plus grand des deux : le lissage ne doit jamais rentrer dans la peau.
    skull.push(+Math.max(s / w, get(it, ip) * 0.97).toFixed(2));
  }
  // Le visage : profondeur (z, vers −z) de la peau devant chaque point (x, y), autour du centre de la tête, pas de 0,5.
  const FX = 9, FY = 12, FS = 0.5, NFX = (2 * FX) / FS + 1, NFY = (2 * FY) / FS + 1;
  const faceT = tris((i) => headSet.has(dom(i)) && at(i)[2] < HC[2] + 2 && at(i)[1] > 44);
  const face = [];
  for (let iy = 0; iy < NFY; iy++) for (let ix = 0; ix < NFX; ix++) {
    const x = -FX + ix * FS, y = -FY + iy * FS;
    const h = hits(faceT, [x, HC[1] + y, HC[2] - 40], [0, 0, 1]);
    face.push(h.length ? +(Math.min(...h) - 40).toFixed(2) : 99);
  }
  // Les orbites sont des trous dans la peau : le rayon y file jusqu'au fond du crâne. On les comble depuis les paupières.
  {
    const F = (ix, iy) => face[Math.max(0, Math.min(NFY - 1, iy)) * NFX + Math.max(0, Math.min(NFX - 1, ix))];
    const bad = new Uint8Array(face.length);
    for (let iy = 0; iy < NFY; iy++) for (let ix = 0; ix < NFX; ix++) {
      let lo = Infinity;
      for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) lo = Math.min(lo, F(ix + a, iy + b));
      const v = face[iy * NFX + ix];
      if (v !== 99 && v > lo + 3.5) bad[iy * NFX + ix] = 1;
    }
    for (let pass = 0; pass < 30; pass++) for (let iy = 0; iy < NFY; iy++) for (let ix = 0; ix < NFX; ix++) {
      const k = iy * NFX + ix;
      if (!bad[k]) continue;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [ix + a, iy + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < NFX && y < NFY && !bad[y * NFX + x] && face[y * NFX + x] !== 99);
      if (nb.length) { face[k] = +(nb.reduce((t, [x, y]) => t + face[y * NFX + x], 0) / nb.length).toFixed(2); bad[k] = 0; }
    }
  }
  // Le buste : rayon horizontal depuis l'axe (x = 0, z = 0), y du buste de −14 à 50 (pas de 2), phi pas de 10°.
  const trunk = new Set(["hips", "spine", "chest", "neck"]);
  const trunkT = tris((i) => trunk.has(dom(i)));
  const shoulderT = tris((i) => trunk.has(dom(i)) || dom(i).startsWith("upperarm."));
  const SHIRT = 0.7;
  const TY0 = -14, TY1 = 50, TS = 2, NTY = (TY1 - TY0) / TS + 1, NTP = 36;
  const torso = [];
  for (let iy = 0; iy < NTY; iy++) for (let ip = 0; ip < NTP; ip++) {
    const y = TY0 + iy * TS + HIP, ph = (ip * 2 * Math.PI) / NTP;
    const h = hits(trunkT, [0, y, 0], [Math.sin(ph), 0, -Math.cos(ph)]);
    // Là où le buste manque (les épaules, que le maillage attribue au bras), on prend le haut du bras : une veste passe dessus.
    const h2 = h.length ? h : hits(shoulderT, [0, y, 0], [Math.sin(ph), 0, -Math.cos(ph)]);
    // Le gabarit du buste est la surface du haut porté (la peau + SHIRT), pour que les motifs se posent dessus.
    torso.push(h2.length ? +(Math.max(...h2) + SHIRT).toFixed(2) : 0);
  }
  for (let iy = 0; iy < NTY; iy++) for (let ip = 0; ip < NTP; ip++) if (!torso[iy * NTP + ip]) { const o = torso.slice(iy * NTP, iy * NTP + NTP).filter(Boolean); torso[iy * NTP + ip] = o.length ? Math.min(...o) : 5; }
  const E = prims.eyes, ne = E.pos.length / 3;
  const eye = (side) => { const c = [0, 0, 0]; let k = 0; for (let i = 0; i < ne; i++) { if (Math.sign(E.pos[i * 3]) !== side) continue; for (let j = 0; j < 3; j++) c[j] += E.pos[i * 3 + j]; k++; } return c.map((v) => v / k); };
  const eR = eye(1);
  const bones = Object.fromEntries(KEEP.map(([nm], i) => [nm, heads[i].map((v) => +v.toFixed(2))]));
  const footBox = (() => { let a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < n; i++) if (dom(i) === "foot.R") { const p = at(i); for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], p[k]); b[k] = Math.max(b[k], p[k]); } } return [a.map((v) => +v.toFixed(2)), b.map((v) => +v.toFixed(2))]; })();
  const ts = `/**
 * Généré par scripts/perso/build-mesh.mjs à partir du maillage MakeHuman (CC0) : ne pas modifier à la main.
 * La forme exacte du corps, échantillonnée pour que chaque cosmétique se pose sur la peau du vrai modèle.
 */
/** Centre de la tête dans le repère du personnage (z relatif au buste) et demi-étendues de la boîte de la tête. */
export const HEAD_C = ${JSON.stringify(HC)};
export const HEAD_EXT = ${JSON.stringify(HXYZ)};
/** Le centre de l'œil droit du personnage (côté +x), repère de la tête. */
export const EYE = ${JSON.stringify([+(eR[0]).toFixed(2), +(eR[1] - HC[1]).toFixed(2), +(eR[2] - HC[2]).toFixed(2)])};
/** Crâne lissé : rayon depuis HEAD_C, theta (lignes, 0 à 180° par 5°) × phi (colonnes, 0 à 355° par 5°). */
export const SKULL_NT = ${NT}, SKULL_NP = ${NP};
export const SKULL = ${JSON.stringify(skull)};
/** La peau elle-même (sans lissage), pour ce qui se colle au visage : favoris, barbe. */
export const SKIN = ${JSON.stringify(raw.map((v) => +v.toFixed(2)))};
/** Visage : z de la peau (repère de la tête) pour x de −${FX} à ${FX} et y de −${FY} à ${FY} par ${FS} (99 = rien). */
export const FACE_X = ${FX}, FACE_Y = ${FY}, FACE_S = ${FS}, FACE_NX = ${NFX}, FACE_NY = ${NFY};
export const FACE_Z = ${JSON.stringify(face)};
/** Buste : rayon horizontal depuis l'axe, y du buste de ${TY0} à ${TY1} par ${TS} (lignes) × phi par 10° (colonnes). */
export const TORSO_Y0 = ${TY0}, TORSO_YS = ${TS}, TORSO_NY = ${NTY}, TORSO_NP = ${NTP};
export const TORSO_RAD = ${JSON.stringify(torso)};
/** Les os au repos (repère du personnage, z relatif au buste). */
export const BONES: Record<string, [number, number, number]> = ${JSON.stringify(bones)};
/** La boîte du pied droit (min, max). */
export const FOOT_BOX = ${JSON.stringify(footBox)};
`;
  fs.writeFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), `../../src/components/etabli/perso/gabarit-${PROFIL}.ts`), ts);
  console.log("gabarit : tête", HC, HXYZ);
}
