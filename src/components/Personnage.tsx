"use client";
/**
 * Ton personnage sur l'accueil, en haut à droite : le même modèle 3D que la boutique et le versus, avec ta tenue.
 * Il passe la tête et les épaules derrière le coin des cartes, respire, et suit la souris des yeux.
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { animate, buildCharacter } from "./etabli/opponent";
import { useProgress } from "./ProgressProvider";
import { monLook } from "@/lib/boutique";

export function Personnage() {
  const { progress, loaded } = useProgress();
  const host = useRef<HTMLDivElement>(null);
  const look = JSON.stringify(monLook(progress));

  useEffect(() => {
    if (!loaded) return;
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // pas de WebGL : pas de personnage
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2a2e, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.9);
    key.position.set(-30, 70, -60);
    scene.add(key);
    // Un contre-jour jaune, la couleur d'Ohmnia.
    const rim = new THREE.DirectionalLight(0xffc700, 2.6);
    rim.position.set(40, 40, 90);
    scene.add(rim);

    const c = buildCharacter(JSON.parse(look), "", "");
    c.root.children[0].visible = false; // le tabouret : il est accoudé, pas assis à l'établi
    c.tag.visible = false;
    scene.add(c.root);

    // En buste, face au personnage (il regarde −z) : la tête et les épaules, le reste est caché par la carte.
    const cam = new THREE.PerspectiveCamera(24, 1, 1, 900);
    cam.position.set(-14, 38, -118);
    cam.lookAt(0, 30, 44);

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

    // La tête suit la souris, où qu'elle soit sur la page.
    const mouse = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      mouse.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.3)) / (window.innerHeight / 2)));
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now();
    const loop = () => {
      const time = (performance.now() - t0) / 1000;
      animate(c, still ? 0 : time, "idle", null);
      // animate() vise le joueur ; on corrige vers la souris.
      c.head.rotation.y += (mouse.x * 0.55 - c.head.rotation.y) * 0.12; // il te fait face : ta droite est sa gauche
      c.head.rotation.x += (-mouse.y * 0.28 - c.head.rotation.x) * 0.12;
      c.root.rotation.y = 0.12 + Math.sin(time * 0.4) * 0.03;
      renderer.render(scene, cam);
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [look, loaded]);

  return (
    <div className="perso3d" aria-hidden="true">
      <div className="perso3d-scene" ref={host} />
    </div>
  );
}
