"use client";
/** Le portrait d'un personnage (tête et épaules), rendu une fois en 3D puis gardé en image. */
import { useEffect, useState } from "react";
import * as THREE from "three";
import { buildCharacter } from "../etabli/opponent";
import { lookOf, type Look } from "@/content/boutique";

const cache = new Map<string, string>();
let renderer: THREE.WebGLRenderer | null = null;

function render(look: Look): string {
  const key = JSON.stringify(look);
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
  cam.position.set(14, 60, 86 - 62);
  cam.lookAt(0, 55, 86);
  renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL("image/png");
  scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); } });
  cache.set(key, url);
  return url;
}

export function Portrait({ look, className }: { look: Partial<Look> | undefined; className?: string }) {
  const full = lookOf(look);
  const key = JSON.stringify(full);
  const [src, setSrc] = useState<string | null>(() => cache.get(key) ?? null);
  useEffect(() => { try { setSrc(render(JSON.parse(key))); } catch { setSrc(null); } }, [key]);
  return <span className={`portrait ${className ?? ""}`} aria-hidden="true">{src && <img src={src} alt="" />}</span>;
}
