"use client";
/**
 * Ton personnage sur l'accueil, à droite du titre : le même modèle 3D que la boutique et le versus, avec ta tenue.
 * Allongé sur le côté au-dessus des cartes, accoudé, la tête dans la main, il te regarde et suit la souris des yeux.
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
    c.tag.visible = false;
    // Couché sur le flanc : la racine pivote de −90° (son côté +x au sol, la tête vers la gauche de l'écran).
    c.root.rotation.z = -Math.PI / 2;
    scene.add(c.root);

    // De face (il regarde −z), cadré de la tête aux pieds, le sol au bas du cadre.
    const cam = new THREE.PerspectiveCamera(24, 1, 1, 1200);
    cam.position.set(-4, 34, -130);
    cam.lookAt(-4, 34, 86);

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
      animate(c, still ? 0 : time, "couche", null);
      // animate() vise le joueur ; on corrige vers la souris.
      c.head.rotation.y += (mouse.x * 0.5 - c.head.rotation.y) * 0.12; // il te fait face : ta droite est sa gauche
      c.head.rotation.x += (-mouse.y * 0.25 - c.head.rotation.x) * 0.12;
      c.root.rotation.y = Math.sin(time * 0.4) * 0.03;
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
