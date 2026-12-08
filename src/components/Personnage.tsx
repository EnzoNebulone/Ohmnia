"use client";
/**
 * Ton personnage sur l'accueil, à droite du titre : le même modèle 3D que la boutique et le versus, avec ta tenue.
 * Allongé sur le côté au-dessus des cartes, accoudé, la tête dans la main, il te regarde et suit la souris des yeux.
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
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
    let stop: (() => void) | null = null;
    let cancelled = false;
    // La page d'abord : le personnage se monte quand le navigateur souffle, puis apparaît en fondu une fois ses
    // shaders compilés en tâche de fond. Avant, tout se faisait d'un bloc au chargement : un gel d'une à deux secondes.
    const start = async () => {
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // pas de WebGL : pas de personnage
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // Pas de carte d'environnement (son calcul coûtait à lui seul ~200 ms au chargement) : l'ambiance la remplace.
    scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2a2e, 2.3));
    // La lumière du haut, qui projette son ombre sur le dessus des cartes.
    const GROUND = -13.5;
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(0, 150, 50);
    key.target.position.set(-20, GROUND, 86);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 400 });
    scene.add(key, key.target);
    // Il est éclairé de face par un fill doux : la lumière du haut arrive de derrière et jette l'ombre vers nous, sur la carte.
    const fill = new THREE.DirectionalLight(0xffffff, 1.2);
    fill.position.set(-40, 40, -120);
    scene.add(fill);
    // Le sol invisible : il ne garde que l'ombre, posée sur le bord des cartes.
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(320, 140), new THREE.ShadowMaterial({ opacity: 0.5 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(-20, GROUND, 86);
    floor.receiveShadow = true;
    scene.add(floor);
    // Un contre-jour jaune, la couleur d'Ohmnia.
    const rim = new THREE.DirectionalLight(0xffc700, 2.6);
    rim.position.set(40, 40, 90);
    scene.add(rim);

    const c = buildCharacter(JSON.parse(look), "", "");
    c.tag.visible = false;
    // Couché sur le flanc : la racine pivote de −90° (son côté +x au sol, la tête vers la gauche de l'écran).
    c.root.rotation.z = -Math.PI / 2;
    c.root.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });
    scene.add(c.root);

    // De face (il regarde −z), un peu au-dessus : on voit le dessus des cartes où il est couché, en perspective.
    const cam = new THREE.PerspectiveCamera(24, 1, 1, 1200);
    cam.position.set(-4, 80, -126);
    cam.lookAt(-4, 22, 86);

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
    stop = () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      renderer.dispose();
      renderer.domElement.remove();
    };
    // Shaders compilés sans bloquer la page (extension KHR_parallel_shader_compile quand elle existe).
    try { await renderer.compileAsync(scene, cam); } catch { /* compilation au premier rendu */ }
    if (cancelled) { stop(); return; }
    loop();
    el.dataset.on = "1"; // un data-attribut : React ne l’écrase pas en re-rendant
    };

    const idle = window.requestIdleCallback ? window.requestIdleCallback(() => void start(), { timeout: 1200 }) : window.setTimeout(() => void start(), 300);
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle); else window.clearTimeout(idle);
      stop?.();
    };
  }, [look, loaded]);

  return (
    <div className="perso3d" aria-hidden="true">
      <div className="perso3d-scene" ref={host} />
    </div>
  );
}
