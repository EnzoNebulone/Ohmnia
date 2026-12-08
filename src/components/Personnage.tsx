"use client";
/**
 * Ton personnage en grand sur l'accueil : le même modèle 3D que la boutique et le versus, avec ta tenue.
 * Il est accoudé à sa carte (nom, titre, lien vers la boutique), respire, et suit la souris des yeux.
 */
import Link from "next/link";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { animate, buildCharacter } from "./etabli/opponent";
import { useProgress } from "./ProgressProvider";
import { monLook } from "@/lib/boutique";
import { titleOf } from "@/lib/progress";
import { currentLevel } from "@/lib/parcours";

export function Personnage() {
  const { progress, loaded } = useProgress();
  const host = useRef<HTMLDivElement>(null);
  const look = JSON.stringify(monLook(progress));
  const t = titleOf(progress.xp);
  const name = progress.profile?.name ?? "Toi";

  useEffect(() => {
    if (!loaded) return;
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // pas de WebGL : la carte reste seule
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

    // Face au personnage (il regarde −z), un peu en contre-plongée pour le grandir.
    const cam = new THREE.PerspectiveCamera(24, 1, 1, 900);
    cam.position.set(-16, 30, -172);
    cam.lookAt(0, 30, 30);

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
      c.head.rotation.y += (-mouse.x * 0.55 - c.head.rotation.y) * 0.12;
      c.head.rotation.x += (mouse.y * 0.28 - c.head.rotation.x) * 0.12;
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
    <aside className="perso3d" aria-label="Ton personnage">
      <div className="perso3d-scene" ref={host} aria-hidden="true" />
      <Link href="/boutique" className="perso3d-card">
        <span className="tile-stripe" aria-hidden="true" />
        <small>Niveau {currentLevel(progress)} · {t.name}</small>
        <b>{name}</b>
        <span className="muted small">Ta tenue, ton poste : change-les en boutique →</span>
      </Link>
    </aside>
  );
}
