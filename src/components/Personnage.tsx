"use client";
/**
 * Ton personnage sur l'accueil, à droite du titre : le même modèle 3D que la boutique et le versus, avec ta tenue.
 * Allongé sur le côté au-dessus des cartes, accoudé, la tête dans la main, il te regarde et suit la souris des yeux.
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { animate, buildCharacter, disposeCharacter, poser } from "./etabli/opponent";
import { loadMeches } from "./etabli/perso/mesh";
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
    let ro2: ResizeObserver | null = null;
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
    let raf = 0, vu = true, parti = false;
    const t0 = performance.now();
    const regard = { yaw: 0, pitch: 0 };
    const image = () => {
      const time = (performance.now() - t0) / 1000;
      // Le regard suit la souris ; il passe par l'animation elle-même, pour que la tête du modèle et ce qu'elle porte
      // (lunettes, chapeau, boucles) tournent du même angle. Corrigée après coup, la tête était en retard d'une image
      // sur ses accessoires, qui glissaient dessus dès que la souris bougeait.
      regard.yaw = mouse.x * 0.5; // il te fait face : ta droite est sa gauche
      regard.pitch = -mouse.y * 0.25;
      animate(c, time, "couche", null, { regard });
      c.root.rotation.y = Math.sin(time * 0.4) * 0.03;
      renderer.render(scene, cam);
    };
    const loop = () => {
      raf = 0;
      if (!vu || document.hidden) return; // hors de l'écran ou onglet caché : rien à dessiner
      image();
      raf = requestAnimationFrame(loop);
    };
    const relance = () => { if (parti && !still && !raf) raf = requestAnimationFrame(loop); };
    // Sorti de l'écran (page défilée), il ne coûte plus rien ; il reprend dès qu'il revient.
    const io = new IntersectionObserver((es) => { vu = es.some((e) => e.isIntersecting); relance(); });
    io.observe(el);
    document.addEventListener("visibilitychange", relance);
    // Clic sur une tuile : la page suivante se prépare, il cède le processeur (et la carte graphique) jusqu'au départ.
    // Avant de s'arrêter, il dessine une dernière image et la copie pour l'accueil figé de l'éclatement.
    const depart = (e: Event) => {
      const cliches = (e as CustomEvent<{ cliches?: Map<HTMLCanvasElement, HTMLCanvasElement> }>).detail?.cliches;
      const toile = renderer.domElement;
      if (cliches && toile.width && toile.height) {
        image();
        const copie = document.createElement("canvas");
        copie.width = toile.width; copie.height = toile.height;
        copie.getContext("2d")?.drawImage(toile, 0, 0);
        cliches.set(toile, copie);
      }
      vu = false;
    };
    window.addEventListener("ohmnia:depart", depart);
    stop = () => {
      window.removeEventListener("ohmnia:depart", depart);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", relance);
      window.removeEventListener("pointermove", onMove);
      disposeCharacter(c);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      renderer.dispose();
      renderer.domElement.remove();
    };
    // Il n'apparaît qu'entier et déjà installé : le vrai modèle et ses cheveux chargés, la pose prise, les shaders
    // compilés sans bloquer la page. Avant, il arrivait en personnage de secours, se couchait sous les yeux du
    // joueur, puis changeait de corps et de coiffure en cours de fondu.
    await c.ready;
    await Promise.race([loadMeches(c.meches), new Promise((ok) => setTimeout(ok, 4000))]);
    if (cancelled) { stop(); return; }
    poser(c, "couche");
    try { await renderer.compileAsync(scene, cam); } catch { /* compilation au premier rendu */ }
    if (cancelled) { stop(); return; }
    image();
    parti = true;
    if (still) ro2 = new ResizeObserver(() => renderer.render(scene, cam)), ro2.observe(el);
    else relance();
    // Deux images plus tard, le canevas est peint : le fondu peut commencer (un data-attribut : React ne l'écrase pas).
    requestAnimationFrame(() => requestAnimationFrame(() => { if (!cancelled) el.dataset.on = "1"; }));
    };

    const idle = window.requestIdleCallback ? window.requestIdleCallback(() => void start(), { timeout: 1200 }) : window.setTimeout(() => void start(), 300);
    return () => {
      cancelled = true;
      ro2?.disconnect();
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
