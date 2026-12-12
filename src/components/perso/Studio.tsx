"use client";
/** L'aperçu 3D de l'éditeur de personnage : le personnage debout, sans table, qu'on fait tourner à la souris. */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { animate, buildCharacter, continuer, disposeCharacter, poser, type Character } from "../etabli/opponent";
import { loadMeches } from "../etabli/perso/mesh";
import { HEAD_Y, statureOf } from "../etabli/perso/corps";
import { HIP } from "../etabli/perso/tenue";
import type { Look } from "@/content/boutique";

export type Plan = "visage" | "corps";

export function Studio({ look, plan, onReady }: { look: Look; plan: Plan; /** La première image est affichée. */ onReady?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ setLook: (l: Look) => void; frame: (p: Plan) => void } | null>(null);
  const ready = useRef(onReady);
  useEffect(() => { ready.current = onReady; });

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#141416");
    // Pas de carte de reflets (comme sur l'établi, en versus et sur l'accueil) : son calcul gelait la page à l'ouverture.
    scene.add(new THREE.HemisphereLight(0xffffff, 0x303034, 2.1));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(30, 60, -50);
    scene.add(sun);
    // Un disque jaune au sol, sous ses pieds.
    const sol = new THREE.Mesh(new THREE.CircleGeometry(38, 48), new THREE.MeshStandardMaterial({ color: "#1d1d20", roughness: 0.9 }));
    sol.rotation.x = -Math.PI / 2;
    sol.position.set(0, -95.2, 86);
    scene.add(sol);
    const anneau = new THREE.Mesh(new THREE.RingGeometry(37, 38.5, 64), new THREE.MeshBasicMaterial({ color: "#ffc700" }));
    anneau.rotation.x = -Math.PI / 2;
    anneau.position.set(0, -95.1, 86);
    scene.add(anneau);
    const cam = new THREE.PerspectiveCamera(32, 1, 1, 1000);
    const controls = new OrbitControls(cam, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 30;
    controls.maxDistance = 420;
    let char: Character | null = null;
    let key = "";
    let plan: Plan = "corps";
    let timer = 0;
    let lance = false, mort = false, tour = 0;
    // Le nouveau personnage est préparé hors de la scène (mèches chargées, shaders compilés en tâche de fond), puis
    // échangé d'un coup ; l'ancien est libéré de la mémoire vidéo.
    const build = (l: Look) => {
      const moi = ++tour;
      const next = buildCharacter(l, "", "");
      next.tag.visible = false;
      void (async () => {
        await next.ready;
        await Promise.race([loadMeches(next.meches), new Promise((ok) => setTimeout(ok, 6000))]);
        if (lance) { try { await renderer.compileAsync(next.root, cam, scene); } catch { /* compilés au rendu */ } }
        if (mort || moi !== tour) { disposeCharacter(next); return; }
        // Il reprend la pose de l'ancien (ou la prend d'emblée) : pas de bras qui se replacent à chaque réglage.
        if (char) { continuer(next, char); disposeCharacter(char); } else poser(next, "stand");
        char = next;
        scene.add(char.root);
        if (!lance) {
          try { await renderer.compileAsync(scene, cam); } catch { /* compilés au rendu */ }
          if (mort) return;
          lance = true;
          loop();
          ready.current?.();
        }
      })();
    };
    // Un curseur qu'on fait glisser reconstruit le personnage au plus une fois toutes les 90 ms.
    const setLook = (l: Look) => {
      const k = JSON.stringify(l);
      if (k === key) return;
      const first = !key;
      key = k;
      window.clearTimeout(timer);
      if (first) build(l);
      else timer = window.setTimeout(() => build(l), 90);
      if (!first) frame(plan, false);
    };
    const frame = (p: Plan, move = true) => {
      plan = p;
      const s = statureOf(JSON.parse(key || "{}").forme);
      const target = p === "visage" ? new THREE.Vector3(0, (HIP + HEAD_Y + 3) * s - 95 * (1 - s), 86) : new THREE.Vector3(0, -12, 86);
      if (move) cam.position.copy(target).add(p === "visage" ? new THREE.Vector3(30, 8, -96) : new THREE.Vector3(95, 28, -345));
      controls.target.copy(target);
      controls.update();
    };
    api.current = { setLook, frame };
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    let raf = 0;
    const t0 = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const t = (performance.now() - t0) / 1000;
      if (char) animate(char, t, "stand", null);
      controls.update();
      renderer.render(scene, cam);
    };
    return () => { mort = true; if (char) disposeCharacter(char); cancelAnimationFrame(raf); window.clearTimeout(timer); ro.disconnect(); controls.dispose(); renderer.dispose(); el.removeChild(renderer.domElement); api.current = null; };
  }, []);

  useEffect(() => { api.current?.setLook(look); }, [look]);
  useEffect(() => { api.current?.frame(plan); }, [plan]);

  return <div ref={host} className="ed-studio" />;
}
