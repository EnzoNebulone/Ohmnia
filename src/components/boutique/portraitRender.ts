/**
 * Le rendu 3D d'une vignette de personnage (tête, ou zone de l'article). Il tourne dans un worker
 * (portrait.worker.ts) : construire le personnage, compiler ses shaders et relire l'image ne prennent plus rien au
 * fil principal, l'aperçu de la boutique reste fluide. Sur un navigateur sans OffscreenCanvas, portraits.ts le charge
 * sur la page, comme avant. Dans les deux cas, rien n'est téléchargé tant qu'il ne manque pas une vignette au cache.
 */
import * as THREE from "three";
import { animate, buildCharacter, disposeCharacter, lookItems } from "../etabli/opponent";
import { loadMeches, loadPerso, mechesDe } from "../etabli/perso/mesh";
import { LOOK_DEFAUT, type Look } from "@/content/boutique";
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

type Toile = HTMLCanvasElement | OffscreenCanvas;
let studio: { renderer: THREE.WebGLRenderer; cv: Toile; scene: THREE.Scene; cam: THREE.PerspectiveCamera } | null = null;
function atelier() {
  if (studio) return studio;
  // Dans le worker des vignettes : un canevas hors écran. Sur la page (secours) : un canevas ordinaire.
  const cv: Toile = typeof document === "undefined" ? new OffscreenCanvas(160, 160) : Object.assign(document.createElement("canvas"), { width: 160, height: 160 });
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(160, 160, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x303034, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(20, 40, -40);
  scene.add(sun);
  return (studio = { renderer, cv, scene, cam: new THREE.PerspectiveCamera(30, 1, 1, 400) });
}

/** L'image du canevas en adresse data: (WebP, dix fois plus léger que le PNG ; Safari ancien : PNG). */
async function enImage(cv: Toile): Promise<string> {
  if ("toDataURL" in cv) {
    const w = cv.toDataURL("image/webp", 0.9);
    return w.startsWith("data:image/webp") ? w : cv.toDataURL("image/png");
  }
  const blob = await cv.convertToBlob({ type: "image/webp", quality: 0.9 });
  return new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => ko(r.error); r.readAsDataURL(blob); });
}

/** Vrai si un contexte WebGL peut être créé ici (le worker le vérifie avant d'accepter du travail). */
export function possible(): boolean {
  try { atelier(); return true; } catch { return false; }
}

/** Charge le modèle d'avance, sans rien dessiner. */
export function preparer(look?: Look) {
  void loadPerso();
  // Les modèles de coiffure d'une vignette en attente se téléchargent pendant que les précédentes se dessinent.
  if (look) void loadMeches(mechesDe(lookItems(look)));
}

/** Où est la tête : l'os « head » du vrai modèle, sinon le groupe de la tête du personnage de secours. */
function tete(c: ReturnType<typeof buildCharacter>) {
  c.root.updateMatrixWorld(true);
  return (c.mesh?.bones.head ?? c.head).getWorldPosition(new THREE.Vector3());
}

/** La tête du personnage par défaut, celle sur laquelle les zones du haut sont réglées (mesurée une fois). */
let teteRef: THREE.Vector3 | null = null;
function poser(c: ReturnType<typeof buildCharacter>) {
  for (let i = 0; i < 150; i++) animate(c, i / 60, "stand", null);
  c.torso.rotation.set(0, 0, 0);
}

/** `garder` : la vignette montre le vrai modèle, elle peut rester en cache (pas le personnage de secours). */
export async function rendre(look: Look, zone: Zone): Promise<{ url: string; garder: boolean }> {
  // Le vrai modèle et ses mèches d'abord : sinon la vignette montrerait le personnage de secours, ou un crâne nu.
  const garder = !!(await loadPerso());
  await loadMeches(mechesDe(lookItems(look)));
  const { renderer, cv, scene, cam } = atelier();
  const c = buildCharacter(look, "", "");
  scene.add(c.root);
  // Debout, les bras le long du corps : on voit les gants et la montre. Les mains suivent un ressort : on le laisse
  // se poser (2,5 s simulées).
  poser(c);
  // Les zones du haut suivent la tête : grand, petit, long cou ou grosse tête, elle reste dans le cadre.
  const decale = new THREE.Vector3();
  if (zone === "tete" || zone === "buste" || zone === "dos") {
    if (!teteRef && garder) {
      const ref = buildCharacter(LOOK_DEFAUT, "", "");
      poser(ref);
      teteRef = tete(ref);
      disposeCharacter(ref, true);
    }
    if (teteRef) {
      decale.subVectors(tete(c), teteRef);
      // Le buste et le dos ne suivent que la hauteur ; la tête est recadrée en entier.
      if (zone !== "tete") decale.set(0, decale.y * 0.7, 0);
    }
  }
  // Face au personnage (il regarde −z).
  cam.position.set(...ZONES[zone].pos).add(decale);
  cam.lookAt(new THREE.Vector3(...ZONES[zone].at).add(decale));
  // Les shaders manquants sont compilés sans bloquer la page ; les suivants sont déjà là.
  try { await renderer.compileAsync(scene, cam); } catch { /* compilés au rendu */ }
  renderer.render(scene, cam);
  const url = await enImage(cv);
  disposeCharacter(c, true);
  return { url, garder };
}
