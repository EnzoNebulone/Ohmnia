"use client";
/** Le portrait d'un personnage, rendu une fois en 3D puis gardé en image : la tête, ou la zone de l'article (jambes, taille, pieds). */
import { useEffect, useState } from "react";
import * as THREE from "three";
import { animate, buildCharacter } from "../etabli/opponent";
import { loadPerso } from "../etabli/perso/mesh";
import { lookOf, type Look } from "@/content/boutique";

const cache = new Map<string, string>();
let renderer: THREE.WebGLRenderer | null = null;

export type Zone = "tete" | "buste" | "dos" | "epaule" | "mains" | "poignet" | "aura" | "jambes" | "taille" | "pieds";
const ZONES: Record<Zone, { pos: [number, number, number]; at: [number, number, number] }> = {
  tete: { pos: [14, 63, 86 - 60], at: [0, 59, 86] },
  buste: { pos: [16, 46, 86 - 82], at: [0, 38, 86] },
  dos: { pos: [-20, 46, 86 + 82], at: [0, 34, 86] },
  epaule: { pos: [42, 68, 86 - 58], at: [9, 55, 86] },
  mains: { pos: [44, 2, 86 - 40], at: [19, -6, 85] },
  poignet: { pos: [-46, 9, 86 - 40], at: [-19, 1, 85] },
  aura: { pos: [80, 30, 86 - 250], at: [0, -2, 86] },
  taille: { pos: [16, 6, 86 - 60], at: [0, 2, 86] },
  jambes: { pos: [26, -28, 86 - 120], at: [0, -40, 86] },
  pieds: { pos: [24, -72, 86 - 52], at: [0, -88, 82] },
};

function render(look: Look, zone: Zone): string {
  const key = JSON.stringify([look, zone]);
  const hit = cache.get(key);
  if (hit) return hit;
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(160, 160);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
  }
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x303034, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(20, 40, -40);
  scene.add(sun);
  const c = buildCharacter(look, "", "");
  scene.add(c.root);
  // Debout, les bras le long du corps : on voit les gants et la montre.
  for (let i = 0; i < 150; i++) animate(c, i / 60, "stand", null);
  c.torso.rotation.set(0, 0, 0);
  // Face au personnage (il regarde −z).
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 400);
  cam.position.set(...ZONES[zone].pos);
  cam.lookAt(...ZONES[zone].at);
  renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL("image/png");
  // Le vrai modèle partage sa géométrie entre tous les personnages : on ne libère que le reste.
  scene.traverse((o) => { if (o instanceof THREE.Mesh && !(o instanceof THREE.SkinnedMesh)) o.geometry.dispose(); });
  cache.set(key, url);
  return url;
}

export function Portrait({ look, className, zone = "tete" }: { look: Partial<Look> | undefined; className?: string; zone?: Zone }) {
  const full = lookOf(look);
  const key = JSON.stringify(full);
  const [src, setSrc] = useState<string | null>(() => cache.get(JSON.stringify([full, zone])) ?? null);
  useEffect(() => {
    let live = true;
    // Attendre le vrai modèle avant la vignette (sinon elle montrerait le personnage de secours).
    loadPerso().then(() => { if (!live) return; try { setSrc(render(JSON.parse(key), zone)); } catch { setSrc(null); } });
    return () => { live = false; };
  }, [key, zone]);
  return <span className={`portrait ${className ?? ""}`} aria-hidden="true">{src && <img src={src} alt="" />}</span>;
}
