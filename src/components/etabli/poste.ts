/**
 * Le poste de travail personnalisable de la simu 3D : table, tapis et breadboard, devant un mur sobre.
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

/** Le fond de la salle : un seul, sobre (les décors cosmétiques ont été retirés pour la fluidité). */
export const DECOR_BG = "#0f0f10";

/**
 * Le mur du fond, dans son propre repère : le mur est dans le plan z = 0, sa face regarde +z,
 * le sol (hauteur de la table) est à y = 0. Un mur sombre et un liseré jaune et noir ; le tableau des
 * certificats, badges et étoiles s'y accroche.
 */
export function buildDecor(): THREE.Group {
  const g = new THREE.Group();
  const W = 260, H = 120;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ color: "#1c1c1f" }));
  wall.position.y = H / 2 - 30;
  const band = new THREE.Mesh(new THREE.PlaneGeometry(W, 3), new THREE.MeshBasicMaterial({ color: "#ffc700" }));
  band.position.set(0, 2, 0.1);
  g.add(wall, band);
  return g;
}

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
  const wall = buildDecor();
  wall.name = "decor-wall";
  wall.position.set(0, -2, 105);
  wall.rotation.y = Math.PI;
  root.add(wall);
  const parts = new THREE.Group();
  root.add(parts);
  return { root, parts };
}
