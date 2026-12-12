/**
 * La scène 3D de l'aperçu de la boutique : ton personnage debout à ton poste, devant ton mur des trophées, tel que
 * l'adversaire le verra en versus. Chargée à la demande par Apercu.tsx (three.js n'est plus dans la page).
 *
 * Seul ce qui change est refait : essayer un haut ne reconstruit que le personnage, pas la table ni le mur. Le
 * nouveau personnage est préparé hors de la scène (modèle de coiffure chargé, shaders compilés en tâche de fond),
 * puis échangé d'un coup : l'image ne se fige plus à chaque essai, et l'ancien est libéré de la mémoire vidéo.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { animate, buildCharacter, disposeCharacter, type Character, continuer, poser } from "../etabli/opponent";
import { loadMeches } from "../etabli/perso/mesh";
import { buildPoste, DECOR_BG } from "../etabli/poste";
import { buildTrophees } from "../etabli/trophees";
import type { Look, Setup } from "@/content/boutique";

const CHAR_SCALE = 0.62;
export type Cadre = "perso" | "poste" | "corps" | "dos";
const CADRES: Record<Cadre, { pos: [number, number, number]; target: [number, number, number] }> = {
  perso: { pos: [30, 40, -56], target: [0, 18, 53] },
  poste: { pos: [0, 72, -112], target: [0, 16, 30] },
  // De dos, côté allée : rien ne cache le pantalon, la ceinture et les chaussures.
  corps: { pos: [58, 0, -112], target: [0, -8, 53] },
  // Dans le dos, entre lui et son mur : sac, cape, longues chevelures.
  dos: { pos: [-30, 42, 102], target: [0, 16, 53] },
};

export interface ApercuApi {
  setLook: (l: Look, s: Setup, n: string, tr: string) => void;
  frame: (c: Cadre) => void;
  dispose: () => void;
}

/** Libère un groupe fixe (poste, mur des trophées) : géométries, matières et leurs textures. */
function liberer(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const mt of Array.isArray(m.material) ? m.material : [m.material]) {
      for (const v of Object.values(mt)) if (v instanceof THREE.Texture && !v.userData.partage) v.dispose();
      mt.dispose();
    }
  });
  root.removeFromParent();
}

export function creerApercu(el: HTMLElement, etat: { pret: () => void; occupe: (on: boolean) => void }): ApercuApi {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  // Pas de carte de reflets, comme sur l'établi et en versus : son calcul gelait la page une bonne demi-seconde à
  // l'ouverture, et la boutique montre ainsi le personnage exactement comme l'adversaire le verra. L'ambiance
  // (plus forte) et un contre-jour la remplacent.
  scene.background = new THREE.Color(DECOR_BG);
  scene.fog = new THREE.Fog(DECOR_BG, 160, 320);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x303034, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(20, 60, -40);
  scene.add(sun);
  const cam = new THREE.PerspectiveCamera(40, 1, 1, 600);
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 25;
  controls.maxDistance = 200;
  controls.maxPolarAngle = Math.PI * 0.55;

  let poste: THREE.Group | null = null, mur: THREE.Group | null = null, char: Character | null = null;
  let kPoste = "", kMur = "", kChar = "";
  let cur: Cadre = "perso";
  let mort = false, lance = false, tour = 0;
  // En vue « corps », la table s'efface pour montrer le personnage de la tête aux pieds.
  const showTable = () => {
    if (!poste) return;
    for (const o of poste.children) if (o.name !== "decor-wall" && !(o instanceof THREE.Light)) o.visible = cur !== "corps";
  };
  const compiler = async (quoi: THREE.Object3D) => {
    try { await renderer.compileAsync(quoi, cam, quoi === scene ? undefined : scene); } catch { /* compilés au rendu */ }
  };

  let raf = 0;
  const t0 = performance.now();
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const t = (performance.now() - t0) / 1000;
    // Il câble tranquillement une pièce imaginaire, d'un bout à l'autre de la plaque.
    if (char && (cur === "corps" || cur === "dos")) animate(char, t, "stand", null);
    else if (char) animate(char, t, "work", new THREE.Vector3(Math.sin(t * 0.4) * 12, 0, 2 + Math.cos(t * 0.3) * 3).divideScalar(CHAR_SCALE));
    controls.update();
    renderer.render(scene, cam);
  };

  const setLook = (l: Look, s: Setup, n: string, tr: string) => {
    const ks = JSON.stringify(s), kc = JSON.stringify([l, n]);
    const moi = ++tour;
    void (async () => {
      // Le poste (table, tapis, plaque) et le mur : refaits seulement quand ils changent.
      if (ks !== kPoste || tr !== kMur) {
        const neuf = buildPoste(s).root;
        const wall = neuf.getObjectByName("decor-wall");
        const t = buildTrophees(JSON.parse(tr));
        t.position.set(0, 40, 4);
        wall?.add(t);
        if (lance) await compiler(neuf);
        if (mort || moi !== tour) { liberer(neuf); return; }
        if (poste) liberer(poste);
        poste = neuf; mur = t; kPoste = ks; kMur = tr;
        scene.add(poste);
        showTable();
      }
      if (kc !== kChar) {
        const c = buildCharacter(l, n, "Toi");
        c.tag.visible = false; // le titre de la boutique occupe déjà ce coin
        c.root.scale.setScalar(CHAR_SCALE);
        // Son modèle et ses mèches d'abord : il arrive entier, sans crâne nu ni cheveux qui surgissent après coup.
        const lent = setTimeout(() => { if (moi === tour && !mort) etat.occupe(true); }, 160);
        await c.ready;
        await Promise.race([loadMeches(c.meches), new Promise((ok) => setTimeout(ok, 6000))]);
        if (lance) await compiler(c.root);
        clearTimeout(lent);
        if (mort || moi !== tour) { disposeCharacter(c); return; }
        etat.occupe(false);
        // Il reprend le geste de l'ancien, ou prend d'emblée sa pose : pas de bras qui se replacent à chaque essai.
        if (char) { continuer(c, char); disposeCharacter(char); } else poser(c, cur === "corps" || cur === "dos" ? "stand" : "work");
        char = c; kChar = kc;
        scene.add(c.root);
      }
      if (!lance && !mort) {
        // Première image : tous les shaders sont compilés avant d'afficher quoi que ce soit.
        await compiler(scene);
        if (mort) return;
        lance = true;
        loop();
        etat.pret();
      }
    })();
  };
  const frame = (c: Cadre) => {
    cur = c;
    showTable();
    const f = CADRES[c];
    cam.position.set(...f.pos);
    controls.target.set(...f.target);
    controls.update();
  };
  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();
  frame(cur);
  void mur;
  return {
    setLook, frame,
    dispose: () => {
      mort = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      if (char) disposeCharacter(char);
      if (poste) liberer(poste);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
