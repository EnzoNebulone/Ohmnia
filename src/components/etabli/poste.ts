/**
 * Le poste de travail personnalisable de la simu 3D : table, tapis, breadboard et décor (le mur du fond).
 * Le joueur l'achète en boutique ; les bots du versus ont le leur, visible en face.
 */
import * as THREE from "three";
import { COLS, ROWS, allHoles, parseHole, type HoleId } from "@/engine/breadboard";
import { itemFor, setupOf, type Item, type Setup } from "@/content/boutique";

const RAIL_Z: Record<string, number> = { "T+": -9, "T-": -8, "B-": 8, "B+": 9 };
export const DX = (COLS - 30) / 2;
const std = (color: THREE.ColorRepresentation, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });

function holeAt(h: HoleId): THREE.Vector3 {
  const p = parseHole(h)!;
  const x = p.col - (COLS + 1) / 2;
  if (p.rail) return new THREE.Vector3(x, 0, RAIL_Z[p.rail]);
  const i = ROWS.indexOf(p.row as (typeof ROWS)[number]);
  return new THREE.Vector3(x, 0, i < 5 ? -5 + i : i - 4);
}

/** Les couleurs de la breadboard : corps, rainure, trous. */
export function plaqueLook(id: string) {
  const it = itemFor("plaque", id);
  const body = new THREE.Color(it.color!);
  return {
    body: it.color!, hole: it.color2!, groove: "#" + body.clone().multiplyScalar(0.88).getHexString(),
    params: (it.style === "verre" ? { transparent: true, opacity: 0.62, roughness: 0.1 } : it.style === "metal" ? { metalness: 0.85, roughness: 0.3 } : { roughness: 0.6 }) as Partial<THREE.MeshStandardMaterialParameters>,
  };
}

/** Une texture dessinée pour les tapis à motif. */
function matTexture(it: Item): THREE.Texture | null {
  if (!it.style || it.style === "metal") return null;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const c = cv.getContext("2d")!;
  c.fillStyle = it.color!; c.fillRect(0, 0, 256, 256);
  c.fillStyle = it.color2!;
  if (it.style === "rayures") {
    // Bandes de chantier sur le pourtour seulement.
    c.save(); c.beginPath(); c.rect(0, 0, 256, 22); c.rect(0, 234, 256, 22); c.clip();
    for (let x = -256; x < 512; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 16, 0); c.lineTo(x + 16 + 256, 256); c.lineTo(x + 256, 256); c.fill(); }
    c.restore();
  } else if (it.style === "damier") {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32);
  } else if (it.style === "pcb") {
    c.strokeStyle = it.color2!; c.lineWidth = 3; c.globalAlpha = 0.6;
    const r = (n: number) => Math.floor(Math.sin(n * 91.7) * 1e4) % 1;
    for (let i = 0; i < 26; i++) {
      let x = (i * 53) % 256, y = (i * 97) % 256;
      c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) { if ((i + k) % 2) x += 40 * Math.sign(r(i + k) - 0.5 || 1); else y += 40; c.lineTo(x, y); }
      c.stroke();
      c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill();
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  if (it.style !== "rayures") { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1.6); }
  return t;
}

export function tapisMaterial(id: string): THREE.MeshStandardMaterial {
  const it = itemFor("tapis", id);
  const map = matTexture(it);
  return std(map ? "#ffffff" : it.color!, { map, roughness: it.style === "metal" ? 0.35 : 0.95, metalness: it.style === "metal" ? 0.8 : 0 });
}
export const tapisGrid = (id: string) => !itemFor("tapis", id).style;
export const tapisGridColor = (id: string) => itemFor("tapis", id).color2!;

export function tableMaterial(id: string): THREE.MeshStandardMaterial {
  const it = itemFor("table", id);
  return std(it.color!, it.style === "metal" ? { metalness: 0.8, roughness: 0.35 } : it.style === "laque" ? { roughness: 0.2 } : { roughness: 0.85 });
}

export const decorBg = (id: string) => (itemFor("decor", id).style === "labo" ? "#1a1a1a" : itemFor("decor", id).style === "neon" ? "#08080a" : "#0f0f10");

/**
 * Le mur du décor, dans son propre repère : le mur est dans le plan z = 0, sa face regarde +z,
 * le sol (hauteur de la table) est à y = 0. 240 de large, 110 de haut.
 */
export function buildDecor(id: string): THREE.Group {
  const it = itemFor("decor", id);
  const g = new THREE.Group();
  const W = 260, H = 120;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), std(it.color!, { roughness: 0.95 }));
  wall.position.y = H / 2 - 30;
  g.add(wall);
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    g.add(b);
    return b;
  };
  const glow = (color: string) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const stripes = (y: number, h: number) => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 32;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#1a1a1c"; c.fillRect(0, 0, 512, 32);
    c.fillStyle = "#ffc700";
    for (let x = -32; x < 544; x += 32) { c.beginPath(); c.moveTo(x, 32); c.lineTo(x + 16, 32); c.lineTo(x + 32, 0); c.lineTo(x + 16, 0); c.fill(); }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(W, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }));
    s.position.set(0, y, 0.2);
    g.add(s);
  };
  const shelf = (x: number, y: number, w: number) => {
    box(w, 1.2, 10, x, y, 5, std("#3a3a40"));
    return (bx: number, bw: number, bh: number, color: string) => box(bw, bh, 7, x + bx, y + 0.6 + bh / 2, 5, std(color));
  };
  // Le centre du mur (x de −78 à 78, y de 6 à 76) reste libre : le mur des trophées s'y accroche.
  switch (it.style) {
    case "atelier": {
      stripes(-24, 6);
      const s = shelf(-106, 44, 40);
      s(-12, 10, 8, "#ffc700"); s(4, 9, 12, "#2a2a2e");
      const s2 = shelf(106, 30, 40);
      s2(-10, 8, 8, "#c0392b"); s2(6, 12, 10, "#2a2a2e");
      const s3 = shelf(106, 58, 40);
      s3(-6, 18, 6, "#55555c");
      break;
    }
    case "garage": {
      // Panneau perforé : il encadre le mur des trophées, les outils pendent sur les côtés.
      const board = box(236, 80, 1, 0, 40, 0.6, std("#7a6040", { roughness: 0.9 }));
      board.castShadow = false;
      const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.6, 6), std("#3a2c1c"), 46 * 15);
      const m = new THREE.Matrix4();
      let k = 0;
      for (let i = 0; i < 46; i++) for (let j = 0; j < 15; j++) { m.makeTranslation(-112 + i * 4.98, 4 + j * 5.2, 1.15); dots.setMatrixAt(k++, m); }
      g.add(dots);
      const tool = std("#c8ccd2", { metalness: 0.8, roughness: 0.3 });
      for (const [x, h, r] of [[-110, 22, 0.2], [-98, 18, -0.1], [-87, 26, 0], [87, 20, 0.15], [98, 16, -0.2], [110, 24, 0]] as const) box(2.4, h, 1, x, 40, 1.6, tool).rotation.z = r;
      box(14, 8, 2, -98, 66, 2, std("#c0392b"));
      box(12, 4, 2, 98, 66, 2, std("#ffc700"));
      stripes(-24, 6);
      break;
    }
    case "labo": {
      // Carrelage blanc et étagères d'instruments, de part et d'autre.
      const tiles = new THREE.GridHelper(W, 52, 0xb8b8b0, 0xb8b8b0);
      tiles.rotation.x = Math.PI / 2;
      tiles.scale.set(1, 1, H / W);
      tiles.position.set(0, H / 2 - 30, 0.15);
      g.add(tiles);
      const s = shelf(-106, 34, 42);
      s(-12, 14, 11, "#2e2e33"); s(8, 12, 13, "#3a3a40");
      box(10, 6, 0.4, -106, 41, 8.8, glow("#6ad37a"));
      const s2 = shelf(106, 44, 42);
      s2(-10, 8, 14, "#e8e6e0"); s2(4, 6, 10, "#e8e6e0"); s2(14, 6, 12, "#e8e6e0");
      const clock = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 1, 24), std("#f2f2f2"));
      clock.rotation.x = Math.PI / 2;
      clock.position.set(0, 84, 1);
      g.add(clock);
      break;
    }
    case "chantier": {
      stripes(-20, 14);
      stripes(84, 8);
      const pipe = std("#9a9aa0", { metalness: 0.8, roughness: 0.35 });
      for (const x of [-112, -88, 88, 112]) box(2, 110, 2, x, 25, 6, pipe);
      for (const y of [2, 78]) box(230, 2, 2, 0, y, 6, pipe);
      box(18, 14, 1, -100, 42, 1, std("#ffc700"));
      box(15, 2.4, 1.2, -100, 42, 1.2, std("#1a1a1c"));
      break;
    }
    case "studio": {
      // Mousse acoustique et voyant « à l'antenne » au-dessus du mur des trophées.
      const foam = std("#2a2a2e", { roughness: 1 });
      const pyr = new THREE.InstancedMesh(new THREE.ConeGeometry(3.4, 3, 4), foam, 24 * 8);
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, Math.PI / 4, 0));
      let k = 0;
      for (let i = 0; i < 24; i++) for (let j = 0; j < 8; j++) { m.compose(new THREE.Vector3(-115 + i * 10, 2 + j * 9.5, 1.5), q, new THREE.Vector3(1, 1, 1)); pyr.setMatrixAt(k++, m); }
      g.add(pyr);
      box(36, 8, 2, 0, 84, 2, std("#1a1a1c"));
      box(32, 5.5, 0.5, 0, 84, 3.2, glow("#ff3a2a"));
      break;
    }
    case "neon": {
      const tube = (x: number, y: number, w: number, r: number, color: string) => { box(w, 1.2, 1.2, x, y, 2, glow(color)).rotation.z = r; };
      // Un cadre de néon jaune autour du mur des trophées, et des éclats roses sur les côtés.
      tube(0, 80, 168, 0, "#ffc700"); tube(0, 2, 168, 0, "#ffc700");
      for (const x of [-84, 84]) box(1.2, 78, 1.2, x, 41, 2, glow("#ffc700"));
      tube(-106, 52, 26, 0.6, "#ff3ab0"); tube(-104, 30, 26, -0.6, "#ff3ab0");
      tube(106, 52, 26, -0.6, "#ff3ab0"); tube(104, 30, 26, 0.6, "#ff3ab0");
      // Un Ω en tubes, au-dessus.
      const om = new THREE.Mesh(new THREE.TorusGeometry(5, 0.6, 8, 30, Math.PI * 1.6), glow("#ffc700"));
      om.rotation.z = -Math.PI * 0.3;
      om.position.set(0, 88, 2);
      g.add(om);
      const light = new THREE.PointLight(0xffc700, 300, 120, 1.8);
      light.position.set(0, 40, 30);
      g.add(light);
      break;
    }
    case "centrale": {
      stripes(-24, 6);
      const iso = std("#8a6a3a", { roughness: 0.4 });
      const metal = std("#55555c", { metalness: 0.7, roughness: 0.4 });
      for (const x of [-106, 106]) {
        box(30, 40, 14, x, 0, 8, metal);
        for (const dx of [-8, 0, 8]) for (let k = 0; k < 4; k++) {
          const d = new THREE.Mesh(new THREE.CylinderGeometry(2.8 - k * 0.2, 2.8 - k * 0.2, 1.4, 14), iso);
          d.position.set(x + dx, 22 + k * 2.6, 8);
          g.add(d);
        }
      }
      // L'arc électrique passe au-dessus du mur des trophées, d'un transformateur à l'autre.
      const pts = [new THREE.Vector3(-106, 32, 8), new THREE.Vector3(-104, 60, 8), new THREE.Vector3(-90, 84, 8)];
      for (let i = 1; i < 12; i++) pts.push(new THREE.Vector3(-90 + i * 15, 84 + (i % 2 ? 3 : -2), 8));
      pts.push(new THREE.Vector3(90, 84, 8), new THREE.Vector3(104, 60, 8), new THREE.Vector3(106, 32, 8));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.5, 6), glow("#fff3a0")));
      const light = new THREE.PointLight(0xfff0a0, 400, 140, 1.8);
      light.position.set(0, 60, 30);
      g.add(light);
      break;
    }
  }
  // Tout sauf le mur lui-même est un détail : l'établi peut le masquer quand l'image rame (les lumières restent,
  // en retirer une recompilerait tous les shaders).
  for (const o of g.children) if (o !== wall && o instanceof THREE.Mesh) o.userData.detail = true;
  return g;
}

/** Une breadboard décorative (sans trous cliquables), aux couleurs choisies. */
export function boardVisual(plaque: string): THREE.Group {
  const look = plaqueLook(plaque);
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(COLS + 2, 1.3, 21), std(look.body, look.params));
  body.position.y = -0.65;
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  for (const [rail, z] of Object.entries(RAIL_Z)) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(COLS, 0.02, 0.08), new THREE.MeshBasicMaterial({ color: rail.endsWith("+") ? 0xd8322a : 0x2a5bd8 }));
    line.position.set(0, 0.02, z + (rail.startsWith("T") ? -0.55 : 0.55) * (rail.endsWith("+") ? 1 : -1) * (rail.startsWith("T") ? 1 : -1));
    g.add(line);
  }
  const ids = allHoles();
  const holes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), std(look.hole, { roughness: 1 }), ids.length);
  const m = new THREE.Matrix4();
  ids.forEach((id, i) => { const q = holeAt(id); m.makeTranslation(q.x, 0.005, q.z); holes.setMatrixAt(i, m); });
  g.add(holes);
  return g;
}

/**
 * Un poste complet, vu de face (le personnage s'y installe côté +z) : table, tapis, plaque,
 * pile, lampe, et le mur du décor derrière la personne.
 */
export function buildPoste(setupIds: Partial<Setup> | undefined): { root: THREE.Group; parts: THREE.Group } {
  const s = setupOf(setupIds);
  const root = new THREE.Group();
  const wood = new THREE.Mesh(new THREE.BoxGeometry(150, 2, 90), tableMaterial(s.table));
  wood.position.y = -2.6;
  wood.receiveShadow = true;
  const mat = new THREE.Mesh(new THREE.BoxGeometry(84 + 2 * DX, 0.3, 46), tapisMaterial(s.tapis));
  mat.position.set(0, -1.45, 4);
  mat.receiveShadow = true;
  root.add(wood, mat, boardVisual(s.plaque));
  // Pieds de la table.
  for (const x of [-70, 70]) for (const z of [-40, 40]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(3, 56, 3), tableMaterial(s.table));
    leg.position.set(x, -31, z);
    root.add(leg);
  }
  const batt = new THREE.Mesh(new THREE.BoxGeometry(6, 4, 9), std(0x1b1b1e, { roughness: 0.5 }));
  batt.position.set(-26 - DX, 0.7, -6);
  const label = new THREE.Mesh(new THREE.BoxGeometry(6.1, 2, 6), std(0xffc700));
  label.position.set(-26 - DX, 0.9, -5.5);
  root.add(batt, label);
  const lamp = new THREE.PointLight(0xfff1cf, 600, 160, 1.6);
  lamp.position.set(-20, 60, 10);
  root.add(lamp);
  // Le mur, derrière la personne assise (côté +z), tourné vers la plaque.
  const wall = buildDecor(s.decor);
  wall.name = "decor-wall";
  wall.position.set(0, -2, 105);
  wall.rotation.y = Math.PI;
  root.add(wall);
  const parts = new THREE.Group();
  root.add(parts);
  return { root, parts };
}
