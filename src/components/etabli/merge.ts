/**
 * Soude les maillages fixes d'un groupe en un seul : un seul appel de dessin au lieu d'un par morceau
 * (une résistance du bac : corps, anneaux et pattes = 7 appels avant, 1 après). Les couleurs passent dans
 * les sommets, la matière devient une Lambert à couleurs de sommets, propre au groupe : sa lueur (emissive)
 * de survol ou de sélection continue de marcher pour tout l'objet.
 *
 * Restent à part : les maillages nommés (retrouvés par getObjectByName), texturés, transparents, déjà allumés
 * (emissive non noire), double face, ou marqués userData.noMerge, et tout ce qui est sous un objet de `skip`.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Colored = THREE.Material & { color?: THREE.Color; emissive?: THREE.Color; map?: THREE.Texture | null; isMeshStandardMaterial?: boolean; isMeshLambertMaterial?: boolean };

function eligible(m: THREE.Mesh): boolean {
  if (m instanceof THREE.InstancedMesh || m.name || m.userData.noMerge || m.userData.keepEmissive) return false;
  if (Array.isArray(m.material)) return false;
  const mt = m.material as Colored;
  if (!(mt.isMeshStandardMaterial || mt.isMeshLambertMaterial) || !mt.color) return false;
  if (mt.map || mt.transparent || mt.side !== THREE.FrontSide || !mt.visible) return false;
  if (mt.emissive && (mt.emissive.r || mt.emissive.g || mt.emissive.b)) return false;
  return !!m.geometry.getAttribute("position") && !!m.geometry.getAttribute("normal");
}

export function mergeGroup(g: THREE.Object3D, skip: THREE.Object3D[] = []): void {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert();
  const take: THREE.Mesh[] = [];
  const walk = (o: THREE.Object3D) => {
    if (skip.includes(o) || !o.visible) return;
    if (o instanceof THREE.Mesh && eligible(o)) take.push(o);
    for (const c of o.children) walk(c);
  };
  for (const c of g.children) walk(c);
  if (take.length < 2) return;
  const geos = take.map((m) => {
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const k of Object.keys(geo.attributes)) if (k !== "position" && k !== "normal") geo.deleteAttribute(k);
    geo.morphAttributes = {};
    geo.clearGroups();
    geo.applyMatrix4(inv.clone().multiply(m.matrixWorld));
    const c = (m.material as Colored).color!;
    const n = geo.getAttribute("position").count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return geo;
  });
  const merged = mergeGeometries(geos);
  geos.forEach((x) => x.dispose());
  if (!merged) return;
  const mesh = new THREE.Mesh(merged, new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.castShadow = true;
  for (const m of take) { m.removeFromParent(); m.geometry.dispose(); }
  g.add(mesh);
}
