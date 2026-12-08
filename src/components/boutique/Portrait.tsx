"use client";
/** Le portrait d'un personnage, rendu une fois en 3D puis gardé en image : la tête, ou la zone de l'article (jambes, taille, pieds). */
import { useEffect, useState } from "react";
import * as THREE from "three";
import { buildCharacter } from "../etabli/opponent";
import { lookOf, type Look } from "@/content/boutique";

const cache = new Map<string, string>();
let renderer: THREE.WebGLRenderer | null = null;

export type Zone = "tete" | "jambes" | "taille" | "pieds";
const ZONES: Record<Zone, { pos: [number, number, number]; at: [number, number, number] }> = {
  tete: { pos: [14, 60, 86 - 62], at: [0, 55, 86] },
  taille: { pos: [16, 6, 86 - 60], at: [0, 2, 86] },
  jambes: { pos: [26, -28, 86 - 120], at: [0, -40, 86] },
  pieds: { pos: [24, -72, 86 - 52], at: [0, -88, 82] },
};

function render(look: Look, zone: Zone): string {
  const key = JSON.stringify([look, zone]);
  // Pour le bas du corps, sans tablier : il cacherait la ceinture et le haut du pantalon.
  if (zone !== "tete") look = { ...look, cou: "cou-aucun" };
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
  c.torso.rotation.x = 0;
  scene.add(c.root);
  c.arms.forEach((a) => { a.upper.visible = a.fore.visible = a.hand.visible = false; });
  // Face au personnage (il regarde −z).
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 400);
  cam.position.set(...ZONES[zone].pos);
  cam.lookAt(...ZONES[zone].at);
  renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL("image/png");
  scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); } });
  cache.set(key, url);
  return url;
}

export function Portrait({ look, className, zone = "tete" }: { look: Partial<Look> | undefined; className?: string; zone?: Zone }) {
  const full = lookOf(look);
  const key = JSON.stringify(full);
  const [src, setSrc] = useState<string | null>(() => cache.get(JSON.stringify([full, zone])) ?? null);
  useEffect(() => { try { setSrc(render(JSON.parse(key), zone)); } catch { setSrc(null); } }, [key, zone]);
  return <span className={`portrait ${className ?? ""}`} aria-hidden="true">{src && <img src={src} alt="" />}</span>;
}
