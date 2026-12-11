/**
 * Construit public/models/perso.glb à partir des données MakeHuman (base hm08, cibles, squelette et poids par défaut),
 * publiées sous CC0 1.0 par la communauté MakeHuman (https://github.com/makehumancommunity/makehuman, dossier
 * makehuman/data). Aucun code MakeHuman n'est utilisé : seulement leurs fichiers de données.
 *
 *   node scripts/perso/build-mesh.mjs <dossier makehuman/data>
 * (données : clone de makehumancommunity/makehuman, dossiers 3dobjs, rigs, eyes et targets)
 *
 * Un seul corps, le milieu entre deux silhouettes de référence (H : en V, F : en sablier), et un réglage par curseur
 * de src/components/etabli/perso/formes.json (deux cibles de morphose par curseur : vers la gauche, vers la droite).
 * Sorties : public/models/perso.glb (avec ses cibles), perso/gabarit.ts (le corps moyen mesuré) et
 * perso/gabarit-formes.ts (ce que chaque cible change à ces mesures, pour que les cosmétiques suivent les curseurs).
 * Chaque cible est recalée pour que le bassin ne bouge pas : les jambes plus longues descendent les pieds.
 *
 * Ensuite : node scripts/perso/compresser.mjs (compression sans perte des modèles, textures des mèches en WebP).
 *
 * Le personnage sort aux unités d'Ohmnia : pieds à y = FLOOR, centré en x = 0 et z = 0, de face vers −z.
 * Le squelette est réduit à ce que l'établi anime (bassin, colonne, cou, tête, mâchoire, bras, mains, jambes, pieds),
 * les poids des petits os (doigts, visage, orteils) sont reportés sur l'os gardé le plus proche.
 */
import fs from "node:fs";
import path from "node:path";

const DATA = process.argv[2];
const OUT = "public/models/perso.glb";
const HERE = path.dirname(new URL(import.meta.url).pathname);
const FORMES = JSON.parse(fs.readFileSync(path.join(HERE, "../../src/components/etabli/perso/formes.json"), "utf8")).formes;
// Même taille pour les deux : les repères verticaux (cou, épaules, tête) restent communs aux cosmétiques.
const FLOOR = -95, HEIGHT = 166;
const M = "targets/macrodetails/";
const TARGETS_H = [
      [M + "universal-male-young-maxmuscle-averageweight.target", 0.45],
      [M + "universal-male-young-averagemuscle-averageweight.target", 0.7],
      [M + "caucasian-male-young.target", 0.5],
      [M + "proportions/male-young-maxmuscle-averageweight-idealproportions.target", 0.35],
      [M + "proportions/male-young-averagemuscle-averageweight-idealproportions.target", 0.65],
      // Carrure en V, pectoraux, bassin étroit.
      ["targets/torso/torso-vshape-incr.target", 0.25],
      ["targets/torso/torso-muscle-pectoral-incr.target", 0.25],
      ["targets/hip/hip-scale-horiz-decr.target", 0.15],
    ];
const TARGETS_F = [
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
const V0 = [];
const faces = { body: [], eyes: [], mouth: [] };
let group = "";
for (const l of obj) {
  if (l.startsWith("v ")) V0.push(l.split(/\s+/).slice(1, 4).map(Number));
  else if (l.startsWith("g ")) group = l.slice(2).trim();
  else if (l.startsWith("f ")) {
    const f = l.split(/\s+/).slice(1).filter(Boolean).map((t) => Number(t.split("/")[0]) - 1);
    const key = group === "body" ? "body" : group === "helper-l-eye" || group === "helper-r-eye" ? "eyes" : ["helper-upper-teeth", "helper-lower-teeth", "helper-tongue"].includes(group) ? "mouth" : null;
    if (key) faces[key].push(f);
  }
}
const tcache = new Map();
const readTarget = (file) => {
  if (!tcache.has(file)) {
    const t = [];
    for (const l of fs.readFileSync(path.join(DATA, file), "utf8").split("\n")) {
      if (!l.trim() || l.startsWith("#")) continue;
      t.push(l.trim().split(/\s+/).map(Number));
    }
    tcache.set(file, t);
  }
  return tcache.get(file);
};
const apply = (src, list) => {
  const out = src.map((p) => p.slice());
  for (const [file, w] of list) for (const [i, dx, dy, dz] of readTarget(file)) { out[i][0] += w * dx; out[i][1] += w * dy; out[i][2] += w * dz; }
  return out;
};
const VH = apply(V0, TARGETS_H), VF = apply(V0, TARGETS_F);
/** Le corps moyen, entre les deux silhouettes de référence. */
let V = VH.map((p, i) => p.map((v, k) => (v + VF[i][k]) / 2));
const BASE_RAW = V;

// ── Le squelette réduit ──
const skel = JSON.parse(fs.readFileSync(path.join(DATA, "rigs/default.mhskel"), "utf8"));
const wts = JSON.parse(fs.readFileSync(path.join(DATA, "rigs/default_weights.mhw"), "utf8")).weights;
const centroid = (ids) => { const c = [0, 0, 0]; for (const i of ids) for (let k = 0; k < 3; k++) c[k] += V[i][k] / ids.length; return c; };
const joint = (name, VV = V) => { const ids = skel.joints[name]; const c = [0, 0, 0]; for (const i of ids) for (let k = 0; k < 3; k++) c[k] += VV[i][k] / ids.length; return c; };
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
  for (const i of bodyIds) if (Math.abs(V[i][1] - yc) < 0.2 && Math.abs(V[i][0] - cx) < 0.6) { zmin = Math.min(zmin, V[i][2]); zmax = Math.max(zmax, V[i][2]); }
  cz = (zmin + zmax) / 2;
}
const tr = (p) => [-(p[0] - cx) * S, (p[1] - minY) * S + FLOOR, -(p[2] - cz) * S];
// La poitrine lissée (tétons gommés) : un personnage de jeu, habillé, pas une planche d'anatomie.
const nbOf = new Map();
for (const f of faces.body) for (let k = 0; k < f.length; k++) {
  const a = f[k], b2 = f[(k + 1) % f.length];
  if (!nbOf.has(a)) nbOf.set(a, new Set());
  if (!nbOf.has(b2)) nbOf.set(b2, new Set());
  nbOf.get(a).add(b2); nbOf.get(b2).add(a);
}
function smooth(src) {
  const V = src.map((p) => p.slice()), nb = nbOf;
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
  return V;
}
V = smooth(V);
const BASE = V;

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
function primitive(fs, VV = V) {
  const used = [...new Set(fs.flat())];
  const remap = new Map(used.map((v, i) => [v, i]));
  const pos = new Float32Array(used.length * 3), joints = new Uint8Array(used.length * 4), weights = new Float32Array(used.length * 4);
  used.forEach((v, i) => {
    pos.set(tr(VV[v]), i * 3);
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
  return { pos, nrm, joints, weights, idx: new Uint32Array(idx), used };
}
const prims = { body: primitive(faces.body), eyes: primitive(faces.eyes), mouth: primitive(faces.mouth) };

// ── Les coiffures et sourcils en mèches (proxys MakeHuman .mhclo, plans texturés à transparence) ──
// ASSETS = dossier « base » des assets MakeHuman (hair/<nom>/<nom>.mhclo + .obj) ; facultatif (3e argument).
const ASSETS = process.argv[3];
// Les proxys : coiffures système MakeHuman (hair/<nom>) et packs communautaires CC0 (MH2_Asset_Repository_CCO :
// community_hair_pack1, RP_Viking_set), cherchés par nom de fichier .mhclo sous ASSETS.
const WANT = [
  ["hair", ["short02", "short04", "long01", "ponytail01", "afro01", "bob_blunt", "bob_curled_under_bangs", "bob_inverted", "short_messy", "hair1", "scalpviking", "shaggy_green",
    "culturalibre_hair_01", "culturalibre_hair_02", "faydaen_hair_1", "littleright_bobcut_hair", "rehmanpolanski_hair_bun_brown", "sonntag78_junglebook_hair", "toigo_blunt_bob_with_bangs", "toigo_inverted_bob_with_bangs", "toigo_curled_under_bob", "cortu_straight_bangs", "elvs_50s_updo", "elvs_adrienne_hair", "elvs_braid_bun", "elvs_braided_rows", "elvs_daisy_hair", "elvs_grump_hair", "elvs_hazel_hair", "elvs_inverted_curly_bob", "elvs_katherine_hair", "elvs_keylth_hair", "elvs_lara_hair", "elvs_micky_afro", "elvs_short_daisy_hair", "elvs_that_80s_babe_hair", "elvs_wavy_bob", "elvs_witchy_lil_bob", "culturalibre_hair_13", "culturalibre_hair_17", "culturalibre_hair_18", "grinsegold_wig_bow_tie", "grinsegold_wig_bun_blonde_braids", "o4saken_chinesebob01", "punkduck_alpha7_curly", "punkduck_alpha7_long"]],
  ["beard", ["moustacheviking", "beardviking", "culturalibre_faun_beard", "grinsegold_beard_sigmund_wip", "wdg_scruffy_beard", "culturalibre_dal_moustache", "elvs_scruffy_beard1", "grinsegold_full_beard", "grinsegold_moustache"]],
  ["eyebrows", ["eyebrow001"]],
];
const findMhclo = (() => {
  const all = new Map();
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory() || (e.isSymbolicLink() && fs.statSync(f).isDirectory())) walk(f); else if (e.name.endsWith(".mhclo")) all.set(e.name.slice(0, -6), d); } };
  if (ASSETS) walk(ASSETS);
  return (n) => all.get(n);
})();
const PROXIES = ASSETS ? WANT.flatMap(([kind, names]) => names.map((name) => ({ kind, name, dir: findMhclo(name) })).filter((p) => p.dir)) : [];
function readProxy({ kind, name, dir }) {
  const clo = fs.readFileSync(path.join(dir, `${name}.mhclo`), "utf8").split("\n");
  const scale = {}, refs = [];
  let inVerts = false;
  for (const raw of clo) {
    const l = raw.trim();
    if (!l || l.startsWith("#")) continue;
    const t = l.split(/\s+/);
    if (/^[xyz]_scale$/.test(t[0])) scale[t[0][0]] = [Number(t[1]), Number(t[2]), Number(t[3])];
    else if (t[0] === "verts") inVerts = true;
    else if (inVerts && /^\d/.test(t[0])) {
      if (t.length === 1) refs.push({ v: [Number(t[0]), Number(t[0]), Number(t[0])], w: [1, 0, 0], o: [0, 0, 0] });
      else if (t.length >= 9) refs.push({ v: t.slice(0, 3).map(Number), w: t.slice(3, 6).map(Number), o: t.slice(6, 9).map(Number) });
    }
  }
  const objName = (clo.find((l) => l.startsWith("obj_file ")) ?? `obj_file ${name}.obj`).slice(9).trim();
  const o = fs.readFileSync(path.join(dir, objName), "utf8").split("\n");
  const vt = [], fcs = [];
  for (const l of o) {
    if (l.startsWith("vt ")) vt.push(l.split(/\s+/).slice(1, 3).map(Number));
    else if (l.startsWith("f ")) fcs.push(l.split(/\s+/).slice(1).filter(Boolean).map((x) => { const [a, b] = x.split("/"); return [Number(a) - 1, Number(b) - 1]; }));
  }
  // Un sommet par couple (position, UV).
  const key = new Map(), pairs = [];
  const idOf = ([v, t]) => { const k = v + "/" + t; if (!key.has(k)) { key.set(k, pairs.length); pairs.push([v, t]); } return key.get(k); };
  const tris = [];
  for (const f of fcs) { const ids = f.map(idOf); for (let k = 1; k + 1 < ids.length; k++) tris.push(ids[0], ids[k], ids[k + 1]); }
  const tex = fs.readdirSync(dir).find((f) => /diffuse\.png$/.test(f) || f === `${name}.png`);
  return { ...arguments[0], refs, scale, pairs, vt, tris: new Uint32Array(tris), tex: tex && path.join(dir, tex) };
}
function fitProxy(P, VV) {
  const sc = [0, 1, 2].map((k) => { const s = P.scale["xyz"[k]]; return s ? Math.abs(VV[s[0]][k] - VV[s[1]][k]) / s[2] : 1; });
  const pos = new Float32Array(P.pairs.length * 3);
  P.pairs.forEach(([v], i) => {
    const r = P.refs[v], q = [0, 0, 0];
    for (let k = 0; k < 3; k++) q[k] = r.w[0] * VV[r.v[0]][k] + r.w[1] * VV[r.v[1]][k] + r.w[2] * VV[r.v[2]][k] + r.o[k] * sc[k];
    pos.set(tr(q), i * 3);
  });
  return pos;
}
const proxies = PROXIES.map(readProxy);
function proxyPrim(P, VV = V) {
  const pos = fitProxy(P, VV), n = P.pairs.length;
  const uv = new Float32Array(n * 2), joints = new Uint8Array(n * 4), weights = new Float32Array(n * 4);
  P.pairs.forEach(([v, t], i) => {
    uv[i * 2] = P.vt[t][0]; uv[i * 2 + 1] = 1 - P.vt[t][1];
    const m = [...(perVert.get(P.refs[v].v[0]) ?? new Map([[boneIndex.head, 1]])).entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const sum = m.reduce((s, [, w]) => s + w, 0) || 1;
    m.forEach(([j, w], k) => { joints[i * 4 + k] = j; weights[i * 4 + k] = w / sum; });
  });
  const nrm = new Float32Array(pos.length), idx = P.tris;
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
    const ab = [0, 1, 2].map((k) => pos[b * 3 + k] - pos[a * 3 + k]), ac = [0, 1, 2].map((k) => pos[c * 3 + k] - pos[a * 3 + k]);
    const nn = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    for (const x of [a, b, c]) for (let k = 0; k < 3; k++) nrm[x * 3 + k] += nn[k];
  }
  for (let i = 0; i < nrm.length; i += 3) { const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1; nrm[i] /= l; nrm[i + 1] /= l; nrm[i + 2] /= l; }
  return { pos, nrm, joints, weights, uv, idx };
}
// Chaque sommet de mèche suit trois sommets du corps (plus un décalage proportionnel à la tête) : le recalage se
// refait à l'exécution sur le corps réglé (mesh.ts), sans cible de déformation à stocker.
const bodyIdx = new Map(prims.body.used.map((v, i) => [v, i]));
const near = (v) => { if (bodyIdx.has(v)) return bodyIdx.get(v); let b = 0, bd = Infinity; for (const [u, i] of bodyIdx) { const d = (V[u][0] - V[v][0]) ** 2 + (V[u][1] - V[v][1]) ** 2 + (V[u][2] - V[v][2]) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
const proxyMeta = {};
const proxyPrims = proxies.map((P) => {
  const p = proxyPrim(P), n = P.pairs.length;
  const ref = new Uint32Array(n * 3), w = new Float32Array(n * 3), off = new Float32Array(n * 3), fix = new Float32Array(n * 3);
  let miss = 0;
  const nearC = new Map();
  P.pairs.forEach(([v], i) => {
    const r = P.refs[v];
    for (let k = 0; k < 3; k++) {
      const u = r.v[k];
      if (!bodyIdx.has(u)) {
        // Un sommet d'aide (hors du corps) : le sommet du corps le plus proche, plus l'écart de repos (constant).
        miss++;
        if (!nearC.has(u)) nearC.set(u, near(u));
        const b = nearC.get(u), a = tr(V[u]), q = [prims.body.pos[b * 3], prims.body.pos[b * 3 + 1], prims.body.pos[b * 3 + 2]];
        for (let c = 0; c < 3; c++) fix[i * 3 + c] += r.w[k] * (a[c] - q[c]);
        ref[i * 3 + k] = b;
      } else ref[i * 3 + k] = bodyIdx.get(u);
      w[i * 3 + k] = r.w[k];
    }
    off.set([-r.o[0], r.o[1], -r.o[2]], i * 3);
  });
  const scale = [0, 1, 2].map((k) => { const s = P.scale["xyz"[k]]; return s ? [near(s[0]), near(s[1]), s[2]] : null; });
  if (miss) console.log(`${P.name} : ${nearC.size} sommets d'aide rattachés au corps`);
  proxyMeta[`${P.kind}:${P.name}`] = { scale };
  return { key: `${P.kind}:${P.name}`, p, ref, w, off, fix };
});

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

// ── Les cibles de silhouette : deux par curseur, recalées pour que le bassin ne bouge pas ──
const TGTS = [];
{
  const pelvis = joint("spine05____head", BASE);
  const t0 = Date.now();
  for (const f of FORMES) for (const [side, key] of [["moins", "-"], ["plus", "+"]]) {
    const spec = f[side];
    const raw = spec === "@h" ? VH : spec === "@f" ? VF : apply(BASE_RAW, spec.map(([t, w]) => [`targets/${t}.target`, w]));
    let VV = smooth(raw);
    const p = joint("spine05____head", VV), d = [0, 1, 2].map((k) => p[k] - pelvis[k]);
    VV = VV.map((q) => [q[0] - d[0], q[1] - d[1], q[2] - d[2]]);
    const P2 = { body: primitive(faces.body, VV), eyes: primitive(faces.eyes, VV), mouth: primitive(faces.mouth, VV) };
    const h2 = KEEP.map(([, a]) => tr(joint(`${a}____head`, VV)));
    TGTS.push({ name: f.id + key, prims: P2, gab: gab(P2.body, P2.eyes, h2) });
  }
  console.log(`${TGTS.length} cibles en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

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
/** Un accesseur creux (glTF « sparse ») : zéro partout sauf aux indices donnés. */
function sparse(count, ids, vals) {
  const mn = [0, 0, 0], mx = [0, 0, 0];
  for (let i = 0; i < vals.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], vals[i + k]); mx[k] = Math.max(mx[k], vals[i + k]); }
  const acc = { componentType: 5126, count, type: "VEC3", min: mn, max: mx };
  if (ids.length) {
    const iv = add(new Uint32Array(ids), "SCALAR", 5125), vv = add(new Float32Array(vals), "VEC3", 5126);
    accessors.splice(accessors.length - 2, 2);
    acc.sparse = { count: ids.length, indices: { bufferView: views.length - 2, componentType: 5125 }, values: { bufferView: views.length - 1 } };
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
    // Les cibles, creuses : seuls les sommets qui bougent.
    targets: TGTS.map((T) => {
      const q = T.prims[k].pos, ids = [], vals = [];
      for (let i = 0; i < q.length / 3; i++) {
        const d = [q[i * 3] - p.pos[i * 3], q[i * 3 + 1] - p.pos[i * 3 + 1], q[i * 3 + 2] - p.pos[i * 3 + 2]];
        if (Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]) > 0.004) { ids.push(i); vals.push(...d); }
      }
      return { POSITION: sparse(p.pos.length / 3, ids, vals) };
    }),
  });
});
// Les mèches : un petit GLB par coiffure (public/models/meches/<nom>.glb), chargé seulement quand on la porte.
// Attributs _REF/_W/_OFF/_FIX pour le recalage ; JOINTS_0 suit l'ordre des os du squelette de perso.glb.
function writeMeche({ key, p, ref, w, off, fix }) {
  const ch = [], vw = [], ac = [];
  let o = 0;
  const put = (arr, type, comp, target, minmax) => {
    const buf = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), pad = (4 - (buf.length % 4)) % 4;
    vw.push({ buffer: 0, byteOffset: o, byteLength: buf.length, ...(target ? { target } : {}) });
    ch.push(buf, Buffer.alloc(pad)); o += buf.length + pad;
    const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[type];
    const a = { bufferView: vw.length - 1, componentType: comp, count: arr.length / n, type };
    if (minmax) { const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < arr.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], arr[i + k]); mx[k] = Math.max(mx[k], arr[i + k]); } Object.assign(a, { min: mn, max: mx }); }
    ac.push(a); return ac.length - 1;
  };
  const prim = {
    attributes: {
      POSITION: put(p.pos, "VEC3", 5126, 34962, true), NORMAL: put(p.nrm, "VEC3", 5126, 34962), TEXCOORD_0: put(p.uv, "VEC2", 5126, 34962),
      JOINTS_0: put(p.joints, "VEC4", 5121, 34962), WEIGHTS_0: put(p.weights, "VEC4", 5126, 34962),
      _REF: put(new Float32Array(ref), "VEC3", 5126, 34962), _W: put(w, "VEC3", 5126, 34962), _OFF: put(off, "VEC3", 5126, 34962), _FIX: put(fix, "VEC3", 5126, 34962),
    },
    indices: put(p.idx, "SCALAR", 5125, 34963), material: 0,
  };
  const bin = Buffer.concat(ch);
  const gl = { asset: { version: "2.0", generator: "Ohmnia build-mesh", copyright: "MakeHuman community assets, CC0 1.0" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: key, mesh: 0 }],
    meshes: [{ name: key, primitives: [prim] }], materials: [{ name: key, extras: proxyMeta[key], alphaMode: "MASK", doubleSided: true }],
    accessors: ac, bufferViews: vw, buffers: [{ byteLength: bin.length }] };
  let js = Buffer.from(JSON.stringify(gl)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const h = Buffer.alloc(12); h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
  const jh = Buffer.alloc(8); jh.writeUInt32LE(js.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
  const bh = Buffer.alloc(8); bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004e4942, 4);
  const file = `public/models/meches/${key.split(":")[1]}.glb`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([h, jh, js, bh, bin]));
  console.log(`${file} : ${(fs.statSync(file).size / 1024).toFixed(0)} Ko`);
}
proxyPrims.forEach(writeMeche);
const mechePrims = [];
const ibmAcc = add(ibm, "MAT4", 5126);
const meshNode = nodes.length;
nodes.push({ name: "Perso", mesh: 0, skin: 0 });
if (mechePrims.length) nodes.push({ name: "Meches", mesh: 1, skin: 0 });
const bin = Buffer.concat(chunks);
const gltf = {
  asset: { version: "2.0", generator: "Ohmnia build-mesh", copyright: "Base mesh, targets and rig: MakeHuman community, CC0 1.0" },
  scene: 0,
  scenes: [{ nodes: [0, meshNode, ...(mechePrims.length ? [meshNode + 1] : [])] }],
  nodes,
  meshes: [{ name: "Perso", primitives: meshPrims, weights: TGTS.map(() => 0), extras: { targetNames: TGTS.map((T) => T.name) } }, ...(mechePrims.length ? [{ name: "Meches", primitives: mechePrims }] : [])],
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
function gab(P, E, heads) {
  const HIP = 4;
  const n = P.pos.length / 3;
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
  const ne = E.pos.length / 3;
  const eye = (side) => { const c = [0, 0, 0]; let k = 0; for (let i = 0; i < ne; i++) { if (Math.sign(E.pos[i * 3]) !== side) continue; for (let j = 0; j < 3; j++) c[j] += E.pos[i * 3 + j]; k++; } return c.map((v) => v / k); };
  const eR = eye(1);
  const bones = Object.fromEntries(KEEP.map(([nm], i) => [nm, heads[i].map((v) => +v.toFixed(2))]));
  const footBox = (() => { let a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < n; i++) if (dom(i) === "foot.R") { const p = at(i); for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], p[k]); b[k] = Math.max(b[k], p[k]); } } return [a.map((v) => +v.toFixed(2)), b.map((v) => +v.toFixed(2))]; })();
  return { HC, HXYZ, eye: [+(eR[0]).toFixed(2), +(eR[1] - HC[1]).toFixed(2), +(eR[2] - HC[2]).toFixed(2)], skull, raw: raw.map((v) => +v.toFixed(2)), face, torso, bones, footBox, NT, NP, FX, FY, FS, NFX, NFY, TY0, TY1, TS, NTY, NTP };
}
const G0 = gab(prims.body, prims.eyes, heads);
{
  const { HC, HXYZ, skull, raw, face, torso, bones, footBox, NT, NP, FX, FY, FS, NFX, NFY, TY0, TY1, TS, NTY, NTP } = G0;
  const ts = `/**
 * Généré par scripts/perso/build-mesh.mjs à partir du maillage MakeHuman (CC0) : ne pas modifier à la main.
 * La forme exacte du corps, échantillonnée pour que chaque cosmétique se pose sur la peau du vrai modèle.
 */
/** Centre de la tête dans le repère du personnage (z relatif au buste) et demi-étendues de la boîte de la tête. */
export const HEAD_C = ${JSON.stringify(HC)};
export const HEAD_EXT = ${JSON.stringify(HXYZ)};
/** Le centre de l'œil droit du personnage (côté +x), repère de la tête. */
export const EYE = ${JSON.stringify(G0.eye)};
/** Crâne lissé : rayon depuis HEAD_C, theta (lignes, 0 à 180° par 5°) × phi (colonnes, 0 à 355° par 5°). */
export const SKULL_NT = ${NT}, SKULL_NP = ${NP};
export const SKULL = ${JSON.stringify(skull)};
/** La peau elle-même (sans lissage), pour ce qui se colle au visage : favoris, barbe. */
export const SKIN = ${JSON.stringify(raw)};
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
  fs.writeFileSync(path.join(HERE, "../../src/components/etabli/perso/gabarit.ts"), ts);
  console.log("gabarit : tête", HC, HXYZ);
}

// ── Ce que chaque cible change aux mesures : des écarts quantifiés (pas de 0,05), en base64 ──
{
  const Q = 0.05;
  const q8 = (d) => {
    let any = false;
    const b = Buffer.alloc(d.length);
    d.forEach((v, i) => { const k = Math.max(-127, Math.min(127, Math.round(v / Q))); if (k) any = true; b.writeInt8(k, i); });
    return any ? b.toString("base64") : null;
  };
  const diff = (a, b) => a.map((v, i) => v - b[i]);
  const r2 = (a) => a.map((v) => +v.toFixed(2));
  const out = {};
  for (const T of TGTS) {
    const g2 = T.gab;
    const bonesD = {};
    for (const k of Object.keys(G0.bones)) { const d = r2(diff(g2.bones[k], G0.bones[k])); if (d.some((v) => v)) bonesD[k] = d; }
    out[T.name] = {
      HEAD_C: r2(diff(g2.HC, G0.HC)), HEAD_EXT: r2(diff(g2.HXYZ, G0.HXYZ)), EYE: r2(diff(g2.eye, G0.eye)),
      SKULL: q8(diff(g2.skull, G0.skull)), SKIN: q8(diff(g2.raw, G0.raw)),
      FACE_Z: q8(g2.face.map((v, i) => (v === 99 || G0.face[i] === 99 ? 0 : v - G0.face[i]))),
      TORSO_RAD: q8(diff(g2.torso, G0.torso)),
      BONES: bonesD, FOOT_BOX: [r2(diff(g2.footBox[0], G0.footBox[0])), r2(diff(g2.footBox[1], G0.footBox[1]))],
    };
  }
  const ts = `/**
 * Généré par scripts/perso/build-mesh.mjs : ne pas modifier à la main.
 * Pour chaque cible de silhouette (curseur de formes.json, « - » vers la gauche, « + » vers la droite), l'écart des
 * mesures du gabarit à pleine valeur. Les champs (SKULL, SKIN, FACE_Z, TORSO_RAD) sont des entiers signés sur un octet,
 * au pas de ${Q}, en base64 ; null quand la cible n'y change rien.
 */
export interface GabaritEcart { HEAD_C: number[]; HEAD_EXT: number[]; EYE: number[]; SKULL: string | null; SKIN: string | null; FACE_Z: string | null; TORSO_RAD: string | null; BONES: Record<string, number[]>; FOOT_BOX: number[][] }
export const ECART_PAS = ${Q};
export const ECARTS: Record<string, GabaritEcart> = ${JSON.stringify(out)};
`;
  fs.writeFileSync(path.join(HERE, "../../src/components/etabli/perso/gabarit-formes.ts"), ts);
  console.log(`gabarit-formes : ${(ts.length / 1024).toFixed(0)} Ko`);
}
