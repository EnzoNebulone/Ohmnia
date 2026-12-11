/**
 * Allège les modèles 3D du personnage, sans rien changer à ce qu'on voit :
 *   - public/models/perso.glb et public/models/meches/*.glb : compression meshopt SANS perte (EXT_meshopt_compression,
 *     aucun arrondi : chaque sommet est rendu à l'identique et chaque triangle garde ses trois sommets et son sens,
 *     vérifié à la relecture). L'ordre des sommets est gardé
 *     (les mèches visent les sommets du corps par leur numéro). Les normales des mèches sont retirées : elles sont
 *     recalculées dans le navigateur une fois la mèche recalée sur le corps (perso/mesh.ts).
 *   - public/models/meches/*.png → .webp (qualité 90, transparence sans perte).
 *
 * À relancer après scripts/perso/build-mesh.mjs ou l'ajout d'une coiffure :
 *   npm i --no-save @gltf-transform/core @gltf-transform/extensions meshoptimizer sharp
 *   node scripts/perso/compresser.mjs
 * Un fichier déjà compressé est laissé tel quel.
 */
import fs from "node:fs";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression } from "@gltf-transform/extensions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression]).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
const DIR = "public/models";
const ko = (n) => `${Math.round(n / 1024)} ko`;

/** Tous les tableaux d'un document, dans l'ordre : sert à vérifier que rien n'a bougé. */
const empreinte = (doc) => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives().flatMap((p) => [
  ...p.listSemantics().sort().map((s) => [s, p.getAttribute(s).getArray()]),
  ["indices", p.getIndices()?.getArray() ?? new Uint8Array()],
  ...p.listTargets().flatMap((t, i) => t.listSemantics().sort().map((s) => [`cible${i}:${s}`, t.getAttribute(s).getArray()])),
]));
/** Un triangle peut ressortir tourné (b, c, a au lieu de a, b, c : même face, même sens) : on compare à une rotation près. */
const tourne = (x) => { const o = Array.from(x); for (let i = 0; i + 2 < o.length; i += 3) { const t = o.slice(i, i + 3), k = t.indexOf(Math.min(...t)); o[i] = t[k]; o[i + 1] = t[(k + 1) % 3]; o[i + 2] = t[(k + 2) % 3]; } return o; };
const egal = (n, x, y) => { if (x.length !== y.length) return false; if (n === "indices") { x = tourne(x); y = tourne(y); } return x.every((v, k) => v === y[k]); };
const pareil = (a, b) => a.length === b.length && a.every(([n, x], i) => n === b[i][0] && egal(n, x, b[i][1]));

let avant = 0, apres = 0;
const glbs = [path.join(DIR, "perso.glb"), ...fs.readdirSync(path.join(DIR, "meches")).filter((f) => f.endsWith(".glb")).map((f) => path.join(DIR, "meches", f))];
for (const f of glbs) {
  const src = fs.readFileSync(f);
  const doc = await io.readBinary(new Uint8Array(src));
  if (doc.getRoot().listExtensionsUsed().some((e) => e.extensionName === "EXT_meshopt_compression")) { avant += src.length; apres += src.length; continue; }
  if (f.includes("meches")) for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const n = p.getAttribute("NORMAL"); if (n) { p.setAttribute("NORMAL", null); n.dispose(); } }
  const ref = empreinte(doc);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  const out = await io.writeBinary(doc);
  if (!pareil(ref, empreinte(await io.readBinary(out)))) throw new Error(`${f} : la relecture diffère de l'original, fichier laissé intact`);
  fs.writeFileSync(f, out);
  avant += src.length; apres += out.length;
  console.log(`${path.basename(f).padEnd(48)} ${ko(src.length).padStart(8)} → ${ko(out.length).padStart(8)}`);
}
console.log(`Modèles : ${ko(avant)} → ${ko(apres)}`);

let pa = 0, pb = 0;
for (const f of fs.readdirSync(path.join(DIR, "meches")).filter((x) => x.endsWith(".png"))) {
  const src = path.join(DIR, "meches", f), dst = src.replace(/\.png$/, ".webp");
  const out = await sharp(src).webp({ quality: 90, alphaQuality: 100, effort: 6 }).toBuffer();
  pa += fs.statSync(src).size; pb += out.length;
  fs.writeFileSync(dst, out);
  fs.unlinkSync(src);
}
if (pa) console.log(`Textures : ${ko(pa)} → ${ko(pb)}`);
