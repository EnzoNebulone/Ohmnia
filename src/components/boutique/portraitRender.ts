/**
 * Le rendu 3D d'une vignette de personnage (tête, ou zone de l'article). Chargé à la demande par portraits.ts :
 * three.js et le modèle ne sont téléchargés que s'il manque une vignette au cache.
 */
import * as THREE from "three";
import { animate, buildCharacter, disposeCharacter, lookItems } from "../etabli/opponent";
import { loadMeches, loadPerso, mechesDe } from "../etabli/perso/mesh";
import type { Look } from "@/content/boutique";
import type { Zone } from "./portraits";

const ZONES: Record<Zone, { pos: [number, number, number]; at: [number, number, number] }> = {
  tete: { pos: [14, 63, 86 - 60], at: [0, 59, 86] },
  buste: { pos: [16, 46, 86 - 82], at: [0, 38, 86] },
  dos: { pos: [-20, 46, 86 + 82], at: [0, 34, 86] },
  mains: { pos: [44, 2, 86 - 40], at: [19, -6, 85] },
  poignet: { pos: [-46, 9, 86 - 40], at: [-19, 1, 85] },
  aura: { pos: [80, 30, 86 - 250], at: [0, -2, 86] },
  taille: { pos: [16, 6, 86 - 60], at: [0, 2, 86] },
  jambes: { pos: [26, -28, 86 - 120], at: [0, -40, 86] },
  pieds: { pos: [24, -72, 86 - 52], at: [0, -88, 82] },
};

let studio: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; cam: THREE.PerspectiveCamera; webp: boolean } | null = null;
function atelier() {
  if (studio) return studio;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(160, 160);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x303034, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(20, 40, -40);
  scene.add(sun);
  // WebP : dix fois plus léger que le PNG pour le cache du navigateur (Safari ancien : retour au PNG).
  const webp = renderer.domElement.toDataURL("image/webp").startsWith("data:image/webp");
  return (studio = { renderer, scene, cam: new THREE.PerspectiveCamera(30, 1, 1, 400), webp });
}

/** Charge le modèle d'avance, sans rien dessiner. */
export function preparer(look?: Look) {
  void loadPerso();
  // Les modèles de coiffure d'une vignette en attente se téléchargent pendant que les précédentes se dessinent.
  if (look) void loadMeches(mechesDe(lookItems(look)));
}

export async function rendre(look: Look, zone: Zone): Promise<string> {
  // Le vrai modèle et ses mèches d'abord : sinon la vignette montrerait le personnage de secours, ou un crâne nu.
  await loadPerso();
  await loadMeches(mechesDe(lookItems(look)));
  const { renderer, scene, cam, webp } = atelier();
  const t0 = performance.now();
  const c = buildCharacter(look, "", "");
  const t1 = performance.now();
  scene.add(c.root);
  // Debout, les bras le long du corps : on voit les gants et la montre. Les mains suivent un ressort : on le laisse
  // se poser (2,5 s simulées).
  for (let i = 0; i < 150; i++) animate(c, i / 60, "stand", null);
  c.torso.rotation.set(0, 0, 0);
  const t2 = performance.now();
  // Face au personnage (il regarde −z).
  cam.position.set(...ZONES[zone].pos);
  cam.lookAt(...ZONES[zone].at);
  // Les shaders manquants sont compilés sans bloquer la page ; les suivants sont déjà là.
  try { await renderer.compileAsync(scene, cam); } catch { /* compilés au rendu */ }
  renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL(webp ? "image/webp" : "image/png", 0.9);
  const t3 = performance.now();
  disposeCharacter(c, true);
  (window as unknown as { __pt?: number[][] }).__pt ??= [];
  (window as unknown as { __pt: number[][] }).__pt.push([t1 - t0, t2 - t1, t3 - t2]);
  return url;
}
