"use client";
/** L'aperçu 3D de la boutique : ton personnage debout à ton poste, devant ton mur des trophées, tel que l'adversaire le verra en versus. */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { animate, buildCharacter, type Character } from "../etabli/opponent";
import { buildPoste, DECOR_BG } from "../etabli/poste";
import { buildTrophees } from "../etabli/trophees";
import type { Look, Setup } from "@/content/boutique";

const CHAR_SCALE = 0.62;
type Cadre = "perso" | "poste" | "corps" | "dos";
const CADRES: Record<Cadre, { pos: [number, number, number]; target: [number, number, number] }> = {
  perso: { pos: [30, 40, -56], target: [0, 18, 53] },
  poste: { pos: [0, 72, -112], target: [0, 16, 30] },
  // De dos, côté allée : rien ne cache le pantalon, la ceinture et les chaussures.
  corps: { pos: [58, 0, -112], target: [0, -8, 53] },
  // Dans le dos, entre lui et son mur : sac, cape, longues chevelures.
  dos: { pos: [-30, 42, 102], target: [0, 16, 53] },
};

export function Apercu({ look, setup, name, cadre, trophees }: { look: Look; setup: Setup; name: string; cadre: Cadre; trophees: string }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ setLook: (l: Look, s: Setup, n: string, tr: string) => void; frame: (c: Cadre) => void } | null>(null);

  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x303034, 1.4));
    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    sun.position.set(20, 60, -40);
    scene.add(sun);
    const cam = new THREE.PerspectiveCamera(40, 1, 1, 600);
    const controls = new OrbitControls(cam, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 25;
    controls.maxDistance = 200;
    controls.maxPolarAngle = Math.PI * 0.55;
    let poste: THREE.Group | null = null;
    let char: Character | null = null;
    let key = "";
    let cur: Cadre = "perso";
    // En vue « corps », la table s'efface pour montrer le personnage de la tête aux pieds.
    const showTable = () => {
      if (!poste) return;
      for (const o of poste.children) if (o.name !== "decor-wall" && o !== char?.root && !(o instanceof THREE.Light)) o.visible = cur !== "corps";
    };
    const setLook = (l: Look, s: Setup, n: string, tr: string) => {
      const k = JSON.stringify([l, s, n, tr]);
      if (k === key) return;
      key = k;
      if (poste) scene.remove(poste);
      const p = buildPoste(s);
      poste = p.root;
      char = buildCharacter(l, n, "Toi");
      char.tag.visible = false; // le titre de la boutique occupe déjà ce coin
      char.root.scale.setScalar(CHAR_SCALE);
      poste.add(char.root);
      // Le mur des trophées, accroché au décor derrière lui.
      const wall = poste.getObjectByName("decor-wall");
      if (wall) {
        const t = buildTrophees(JSON.parse(tr));
        t.position.set(0, 40, 4);
        wall.add(t);
      }
      scene.add(poste);
      showTable();
      const bg = DECOR_BG;
      scene.background = new THREE.Color(bg);
      scene.fog = new THREE.Fog(bg, 160, 320);
    };
    const frame = (c: Cadre) => {
      cur = c;
      showTable();
      const f = CADRES[c];
      cam.position.set(...f.pos);
      controls.target.set(...f.target);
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
      // Il câble tranquillement une pièce imaginaire, d'un bout à l'autre de la plaque.
      if (char && cur === "corps") animate(char, t, "stand", null);
      else if (char && cur === "dos") animate(char, t, "stand", null);
      else if (char) animate(char, t, "work", new THREE.Vector3(Math.sin(t * 0.4) * 12, 0, 2 + Math.cos(t * 0.3) * 3).divideScalar(CHAR_SCALE));
      controls.update();
      renderer.render(scene, cam);
    };
    loop();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); el.removeChild(renderer.domElement); api.current = null; };
  }, []);

  useEffect(() => { api.current?.setLook(look, setup, name, trophees); }, [look, setup, name, trophees]);
  useEffect(() => { api.current?.frame(cadre); }, [cadre]);

  return <div ref={host} className="bq-apercu" />;
}
