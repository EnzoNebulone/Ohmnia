/**
 * La scène 3D de l'établi : table, tapis, breadboard, pile, multimètre, bac à composants, outils.
 * Tout se choisit dans la scène : chaque objet utile porte une « action » qui remonte au composant React.
 * Aucune logique électrique ici.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { BJT_PINS, FET_PINS, isBjtModel, isFetModel, COLS, ROWS, RAILS, Q3_REF, Q8_INFO, allHoles, canPlaceOpamp, dipHoles, relayPins, holesOfStrip, isFetQ, parseHole, stripOf, type BoardState, type HoleId, type Part, type Q3, type Q8 } from "@/engine/breadboard";

const Q3_TAG: Record<Q3, string> = { npn: "NPN", pnp: "PNP", nmos: "MOS N", pmos: "MOS P", njfet: "JFET", bc547: "BC547", bc557: "BC557", bd139: "BD139", bd140: "BD140", irlz44n: "IRLZ44N" };
const Q3_NAME: Record<Q3, string> = {
  npn: "Transistor NPN", pnp: "Transistor PNP", nmos: "MOSFET canal N", pmos: "MOSFET canal P", njfet: "JFET canal N",
  bc547: "Transistor NPN petits signaux", bc557: "Transistor PNP petits signaux", bd139: "Transistor NPN de puissance", bd140: "Transistor PNP de puissance",
  irlz44n: "MOSFET N de puissance",
};
/** Le nom des pattes, dans l'ordre premier clic, milieu, second clic. */
const PIN_WORD: Record<string, string> = { e: "émetteur", b: "base", c: "collecteur" };
import { colorBands, formatOhms } from "@/engine/e12";
import { LEDS, type LedColor } from "@/engine/leds";
import { formatFarads, formatHenries } from "@/engine/schema";
import { Fx } from "./fx";
import { mergeGroup } from "./merge";
import { animate, buildCharacter, disposeCharacter, type Character, type Mood } from "./opponent";
import { loadMeches } from "./perso/mesh";
import type { Look, Setup } from "@/content/boutique";
import { drawTableau, type Stroke } from "@/lib/tableau";

/** Les vues de l'établi : la plaque, la fiche de contrôle, l'adversaire, ou tout ton poste. */
export type View = "board" | "sheet" | "opp" | "poste";
import { buildTrophees, type Trophees } from "./trophees";
import { buildDecor, buildPoste, DECOR_BG, plaqueLook, tableMaterial, tapisGrid, tapisGridColor, tapisMaterial } from "./poste";

/** L'adversaire du mode versus : sa plaque, son humeur, ce qu'il s'apprête à poser. */
export interface OppInput {
  parts: Part[];
  sim: BoardState;
  power: boolean;
  look: Partial<Look>;
  setup: Setup;
  name: string;
  sub: string;
  mood: Mood;
  next: Part | null;
  /** Son mur des trophées, accroché à son décor, derrière lui. */
  trophees?: Trophees;
}
/** L'établi d'en face, à cette distance (son centre), tourné vers le joueur. */
const OPP_Z = -100;
/** Le personnage est modélisé en grand, puis réduit à l'échelle de son établi. */
const CHAR_SCALE = 0.62;
/** La tablette du versus : posée à plat devant à droite, sous le multimètre ; elle montre l'adversaire en direct. */
const TABLETTE = { x: 37, z: 22, w: 15, h: 9, tilt: 0.55, rotY: -0.25 };

const LED_RGB: Record<LedColor, number> = { rouge: 0xff2a1a, jaune: 0xffc400, vert: 0x22dd44, bleu: 0x2a6bff, blanc: 0xf4f4ff };
const P = 1; // pas des trous (2,54 mm réels)
const RAIL_Z: Record<string, number> = { "T+": -9, "T-": -8, "B-": 8, "B+": 9 };
export const WIRE_COLORS: [string, string][] = [["#d33", "rouge"], ["#222", "noir"], ["#2a5bd8", "bleu"], ["#3f8a3f", "vert"], ["#e8a317", "jaune"]];

export function holePos(h: HoleId): THREE.Vector3 {
  const p = parseHole(h)!;
  const x = (p.col - (COLS + 1) / 2) * P;
  if (p.rail) return new THREE.Vector3(x, 0, RAIL_Z[p.rail]);
  const i = ROWS.indexOf(p.row as (typeof ROWS)[number]);
  return new THREE.Vector3(x, 0, i < 5 ? -5 + i : i - 4);
}

export interface SceneInput {
  parts: Part[];
  sim: BoardState;
  power: boolean;
  /** Température et lumière ambiantes (thermistance, photorésistance). */
  board?: { temp?: number; lux?: number };
  red: HoleId | null;
  black: HoleId | null;
  pending: HoleId | null;
  lcd: string;
  mode: string;
  /** Action de l'outil en main, pour le mettre en évidence. */
  tool: string;
  fuse: boolean;
  tray: { resistors: number[]; leds: LedColor[]; caps?: number[]; inductors?: number[]; zeners?: number[]; /** Pièces spéciales : « pot:10000 », « ctn:10000 », « ldr », « fusible:0.1 », « buzzer », « ecouteur:32 », « schottky ». */ extras?: string[]; diodes?: boolean; hideValues?: boolean; transistors?: Q3[]; opamps?: Q8[] };
  /** Générateur à la place de la pile (son affichage), ou null pour la pile 9 V. */
  gen?: string | null;
  /** Entrée de signal du générateur (la pile reste branchée) : le trou où arrive son câble. */
  genAt?: HoleId | null;
  /** Oscilloscope sur la table : où sont la pointe et la pince de masse. */
  scope?: { tip: HoleId | null; gnd: HoleId | null } | null;
  /** Sabotage : la pièce survolée s'éclaire, mains libres. */
  vise?: boolean;
  /** Contenu de la fiche de contrôle posée sur la table. */
  sheet: { title: string; radio?: string; brief: string; points?: string[]; lecons?: string[]; checks: { label: string; ok: boolean }[]; footer: string; canValidate: boolean; done: number | null };
}

export interface SceneEvents {
  hover: (h: HoleId | null, label: string | null) => void;
  clickHole: (h: HoleId) => void;
  clickPart: (id: string) => void;
  action: (a: string) => void;
}

/** Décalage des appareils posés de part et d'autre de la plaque (plaque de 30 colonnes à l'origine). */
const DX = ((COLS - 30) / 2) * P;
const FRONT_Y = -1.3; // dessus de la table (tapis)
/** Profondeur et centre du tapis : de z = −19 (derrière la plaque) à z = 37 (devant un bac de 4 rangées). */
export const MAT_DEEP = 56, MAT_Z = 9;
/** Tableau blanc posé sur la table, derrière la plaque : centre en x, bas du cadre en z, taille, penché en arrière (rad). */
const TAB3D = { x: -5, z: -12.6, w: 22, h: 13.75, tilt: 1.0 };

let glow: THREE.Texture | null = null;
/** Un disque flou blanc, partagé par tous les halos de LED. */
function glowTex(): THREE.Texture {
  if (glow) return glow;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,.4)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  glow = new THREE.CanvasTexture(c);
  return glow;
}

export class EtabliScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private holes: THREE.InstancedMesh;
  private holeIds: HoleId[];
  private holeIndex = new Map<HoleId, number>();
  private partsGroup = new THREE.Group();
  private probesGroup = new THREE.Group();
  private trayGroup = new THREE.Group();
  private lcdCanvas = document.createElement("canvas");
  private lcdTex: THREE.CanvasTexture;
  private sheetCanvas = document.createElement("canvas");
  private sheetTex: THREE.CanvasTexture;
  private tabCanvas = document.createElement("canvas");
  private tabTex: THREE.CanvasTexture;
  private powerLed!: THREE.Mesh;
  private stamp!: THREE.Mesh;
  private ray = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private hovered: HoleId | null = null;
  private hoverObj: THREE.Object3D | null = null;
  private highlighted: HoleId[] = [];
  private input: SceneInput | null = null;
  private frame = 0;
  private camGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private down = { x: 0, y: 0 };
  private disposed = false;
  // Résolution adaptative : on baisse la définition du rendu tant que l'image n'est pas fluide.
  /** Matières allégées : chaque matière PBR est remplacée une fois par son équivalent Lambert (partagée si elle l'était). */
  private liteCache = new WeakMap<THREE.Material, THREE.Material>();
  private aniso = 4;
  private perf = { frames: 0, since: performance.now(), last: performance.now(), good: 0, fps: 0 };
  private meter: HTMLDivElement | null = null;
  private born = performance.now();
  /** Objets fixes cliquables (outils, bac, multimètre, pile, fiche). */
  private tools: THREE.Object3D[] = [];
  private partHits: THREE.Object3D[] = [];
  private trayKey = "";
  private current: View = "board";
  private probeRest = new THREE.Vector3(21.5, 0, 13);
  private fx: Fx;
  /** LED déjà grillées : l'explosion ne se joue qu'une fois, au moment où ça arrive. */
  private deadSeen = new Set<string>();
  private built = false;
  private hot: { mesh: THREE.Mesh; pos: THREE.Vector3 }[] = [];
  /** Axes de moteur qui tournent (vitesse en tours par seconde, signée). */
  private spinners: { obj: THREE.Object3D; speed: number }[] = [];
  private previewGroup = new THREE.Group();
  private selRing: THREE.Mesh;
  private selected: THREE.Object3D | null = null;
  private scopeGroup: THREE.Group | null = null;
  private scopeProbes = new THREE.Group();
  private scopeCanvas = document.createElement("canvas");
  private scopeTex: THREE.CanvasTexture | null = null;
  private genKey = "";
  private oppCam = new THREE.PerspectiveCamera(36, 1.6, 1, 600);
  // Incrustation de l'adversaire : rendue dans une texture 1 image sur 3, recopiée à chaque image (un seul quad).
  /** L'adversaire en direct, dessiné dans une texture affichée sur la tablette posée sur la table. */
  private oppRT: THREE.WebGLRenderTarget | null = null;
  private tablette: THREE.Group | null = null;
  private tickN = 0;
  private opp: { root: THREE.Group; parts: THREE.Group; char: Character; key: string; input: OppInput } | null = null;
  /** Le personnage du joueur, assis à son poste avec la tenue choisie en boutique. */
  private me: { char: Character; key: string } | null = null;
  /** Le mur des trophées (certificats et badges), accroché au décor du fond. */
  private troph: { group: THREE.Group; key: string } | null = null;
  /** Le poste du joueur, personnalisé en boutique. */
  private deco!: { wood: THREE.Mesh; mat: THREE.Mesh; grid: THREE.GridHelper; wall: THREE.Group | null; body: THREE.Mesh; groove: THREE.Mesh; key: string };
  private holeBase = new THREE.Color(0x1b1b1e);
  private bg = "#0f0f10";

  /**
   * `differe` : rien n'est dessiné avant demarrer(), qui attend les modèles et compile les shaders sans bloquer la
   * page. Sans lui (captures de vignettes), la scène tourne tout de suite comme avant.
   */
  constructor(private host: HTMLElement, private ev: SceneEvents, private differe = false) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    // Toujours la pleine définition de l'écran : quand l'image rame, on retire des détails (ombres, reflets, objets
    // du décor), jamais de la netteté.
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.aniso = this.renderer.capabilities.getMaxAnisotropy();
    // Choix de Michel : le maximum d'images par seconde. Pas d'ombres portées, pas de reflets, matières simples ;
    // seule la définition reste pleine, pour des textes nets.
    this.renderer.shadowMap.enabled = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(this.renderer.domElement);
    (this.renderer.domElement as HTMLCanvasElement & { etabli?: EtabliScene }).etabli = this;

    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
    this.camera.position.set(0, 50, 40);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0, 5);
    this.controls.enableDamping = true;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 160;

    this.scene.background = new THREE.Color(0x0f0f10);
    this.scene.environmentIntensity = 0.5;
    this.scene.fog = new THREE.Fog(0x0f0f10, 110, 200);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x303034, 2.1));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(-20, 40, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 40, bottom: -40 });
    this.scene.add(sun);

    this.buildTable();
    this.holeIds = allHoles();
    this.holes = this.buildBoard();
    this.buildMeter();
    // Les écritures d'abord : écran du multimètre, fiche et étiquettes en double définition, filtrage anisotrope maximal.
    Object.assign(this.lcdCanvas, { width: 512, height: 256 });
    this.lcdTex = new THREE.CanvasTexture(this.lcdCanvas);
    this.lcdTex.anisotropy = this.aniso;
    (this.scene.getObjectByName("lcd") as THREE.Mesh).material = new THREE.MeshBasicMaterial({ map: this.lcdTex, toneMapped: false });
    this.buildBattery();
    this.buildCutter();
    Object.assign(this.sheetCanvas, { width: 1200, height: 1584 });
    this.sheetTex = new THREE.CanvasTexture(this.sheetCanvas);
    this.sheetTex.anisotropy = this.aniso;
    this.buildSheet();
    Object.assign(this.tabCanvas, { width: 1280, height: 800 });
    this.tabTex = new THREE.CanvasTexture(this.tabCanvas);
    this.tabTex.anisotropy = this.aniso;
    this.buildTableau();
    this.setNotes([]);
    this.scene.add(this.partsGroup, this.probesGroup, this.trayGroup, this.previewGroup, this.scopeProbes);
    this.fx = new Fx(this.scene);
    // Anneau lumineux sous l'outil en main.
    this.selRing = new THREE.Mesh(new THREE.RingGeometry(1, 1.25, 48), new THREE.MeshBasicMaterial({ color: 0xffc700, transparent: true, opacity: 0.85, toneMapped: false, side: THREE.DoubleSide, depthWrite: false, depthTest: false }));
    // Dessiné par-dessus le reste : posé à plat sur un bac ou un socle, il scintillait (z-fighting) ou passait dessous.
    this.selRing.renderOrder = 10;
    this.selRing.rotation.x = -Math.PI / 2;
    this.selRing.visible = false;
    this.scene.add(this.selRing);

    const el = this.renderer.domElement;
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("pointerup", this.onUp);
    el.addEventListener("pointerleave", () => { this.setHover(null); this.setHoverObj(null); });
    new ResizeObserver(() => this.resize()).observe(host);
    window.addEventListener("keydown", this.toggleMeter);
    try { if (localStorage.getItem("ohmnia-fps") === "1" || new URLSearchParams(location.search).has("fps")) this.showMeter(true); } catch { /* stockage indisponible */ }
    this.resize();
    if (!differe) { this.started = true; this.loop(); }
  }

  private enVeille = false;
  /** Met le rendu en veille tant qu'un écran couvre la scène : la carte graphique ne dessine plus pour rien. */
  veille(on: boolean) { this.enVeille = on; if (!on) this.born = performance.now(); }
  private started = false;
  private pret: Promise<void> | null = null;
  /**
   * Lance la scène une fois remplie (plaque, tenue, adversaire) : attend les modèles des personnages et leurs mèches,
   * compile tous les shaders en tâche de fond (ceux de l'écran et ceux de l'incrustation de l'adversaire), puis
   * dessine. Avant, tout se compilait d'un bloc à la première image : la page gelait, surtout au premier versus.
   * Se résout à la première image affichée.
   */
  demarrer(): Promise<void> {
    return (this.pret ??= (async () => {
      const chars = [this.me?.char, this.opp?.char].filter((c): c is Character => !!c);
      const attente = (async () => {
        await Promise.all(chars.map((c) => c.ready));
        await loadMeches([...new Set(chars.flatMap((c) => c.meches))]);
      })();
      // Un modèle qui ne vient pas (réseau coupé) ne bloque pas l'établi : il arrivera en cours de route.
      await Promise.race([attente, new Promise((ok) => setTimeout(ok, 8000))]);
      if (this.disposed) return;
      try {
        await this.renderer.compileAsync(this.scene, this.camera);
        if (this.opp && !this.disposed) {
          // La tablette est dessinée dans une texture : ses shaders sont d'autres variantes, à compiler aussi.
          this.renderer.setRenderTarget(this.oppRT);
          const p = this.renderer.compileAsync(this.scene, this.oppCam);
          this.renderer.setRenderTarget(null);
          await p;
        }
      } catch { /* compilés à la première image */ }
      if (this.disposed) return;
      this.born = performance.now();
      this.started = true;
      this.loop();
    })());
  }

  /**
   * La tablette du versus, posée sur la table devant à droite : l'adversaire y passe en direct (rendu dans une
   * texture). Un clic dessus le montre en grand.
   */
  private buildTablette(name: string) {
    const { x, z, w, h, tilt, rotY } = TABLETTE;
    this.oppRT = new THREE.WebGLRenderTarget(800, 480, { samples: 4, type: THREE.HalfFloatType });
    this.oppCam.aspect = w / h;
    this.oppCam.updateProjectionMatrix();
    const g = new THREE.Group();
    g.name = "tablette";
    g.position.set(x, FRONT_Y, z);
    g.rotation.y = rotY;
    const dark = new THREE.MeshStandardMaterial({ color: 0x16171b, roughness: 0.45 });
    // Béquille : la tablette est relevée vers le joueur.
    const slab = new THREE.Group();
    slab.position.set(0, 0.3, h / 2 * Math.cos(tilt) * 0.2);
    slab.rotation.x = -(Math.PI / 2 - tilt);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, h + 2.4, 0.6), dark);
    body.position.set(0, (h + 2.4) / 2, -0.3);
    body.castShadow = true;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.oppRT.texture, toneMapped: false }));
    screen.position.set(0, h / 2 + 1.6, 0.01);
    const tag = this.label(`● ${name} · en direct`, 0, 0, w * 0.8, "#f2f2f2", [w * 0.8, 0.9]);
    tag.rotation.x = 0;
    tag.position.set(0, 0.8, 0.02);
    slab.add(body, screen, tag);
    g.add(slab);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.4, (h + 2.4) * Math.sin(Math.PI / 2 - tilt) + 0.5), dark);
    foot.position.set(0, 0.2, -((h + 2.4) * Math.sin(Math.PI / 2 - tilt)) / 2);
    g.add(foot);
    this.tablette = g;
    this.scene.add(this.tool(g, "opp", `Tablette : ${name} en direct ; clique pour le regarder en grand`, false));
  }

  /** Position à l'écran d'un trou ou d'un objet nommé, en pixels du canevas (tests de bout en bout). */
  project(h: string): { x: number; y: number } {
    const target = parseHole(h) ? holePos(h) : (() => {
      const o = this.tools.find((t) => t.userData.action === h) ?? this.scene.getObjectByName(h);
      return o ? new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()) : new THREE.Vector3();
    })();
    const v = target.clone().project(this.camera);
    const el = this.renderer.domElement;
    return { x: ((v.x + 1) / 2) * el.clientWidth, y: ((1 - v.y) / 2) * el.clientHeight };
  }

  /** Court-circuit : étincelles sur les bornes de la pile. */
  shortCircuit() {
    this.fx.spark(new THREE.Vector3(-26 - DX, FRONT_Y + 5, -6));
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener("keydown", this.toggleMeter);
    this.showMeter(false);
    this.fx.dispose();
    this.oppRT?.dispose();
    cancelAnimationFrame(this.frame);
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  /** Vue d'ensemble, ou fiche de contrôle de près. */
  view(name: View) {
    this.current = name;
    // La table reste au milieu de l'image (une image décentrée la montrait vue de biais).
    this.camera.clearViewOffset();
    // Le personnage n'apparaît qu'en vue « Mon poste » : en vue plaque, il cacherait le travail.
    if (this.me) this.me.char.root.visible = name === "poste";
    if (name === "poste") {
      // De trois quarts face : le joueur assis à son établi, sa plaque et le décor du fond.
      this.camGoal = { pos: new THREE.Vector3(-46, 64, -128), target: new THREE.Vector3(-4, 32, 40) };
    }
    this.placeWall();
    if (name === "poste") return;
    if (name === "opp") {
      this.camGoal = { pos: new THREE.Vector3(0, 52, OPP_Z + 130), target: new THREE.Vector3(0, 30, OPP_Z - 60) };
      return;
    }
    if (name === "sheet") {
      this.camGoal = { pos: new THREE.Vector3(-27, 30, 30), target: new THREE.Vector3(-28, -1, 16) };
      return;
    }
    const halfW = 39 + DX;
    const fov = (this.camera.fov * Math.PI) / 180;
    let dist = Math.max(halfW / Math.tan(fov / 2) / Math.max(this.camera.aspect, 0.4), 48);
    const dir = new THREE.Vector3(0, 0.9, 0.44).normalize();
    // Centre de la table : le tapis est centré en x = 0.
    const c = new THREE.Vector3(0, 0, 7);
    dist = this.fitTableau(dir, c, dist);
    this.camGoal = { pos: dir.multiplyScalar(dist).add(c), target: c };
  }

  /** Recule la caméra (même axe, table toujours centrée) jusqu'à voir le haut du tableau blanc, sous les boutons du haut. */
  private fitTableau(dir: THREE.Vector3, c: THREE.Vector3, dist: number) {
    const W = this.host.clientWidth, H = this.host.clientHeight;
    const cam = new THREE.PerspectiveCamera(this.camera.fov, W / Math.max(H, 1), 0.1, 2000);
    const pts = this.tabTop();
    for (let i = 0; i < 30; i++) {
      cam.position.copy(dir).multiplyScalar(dist).add(c);
      cam.lookAt(c);
      cam.updateMatrixWorld();
      // Haut de l'image en coordonnées normalisées : 1. On garde une marge pour le titre et les boutons du haut.
      if (pts.every((p) => p.clone().project(cam).y < 0.84)) break;
      dist *= 1.03;
    }
    return dist;
  }

  /**
   * Une photo fixe de la table pour les vignettes de la page Établi 3D (script scripts/vignettes.cjs) :
   * toujours le même plan, celui de la vue « plaque », posé d'un coup (sans glissement de caméra).
   */
  shoot(quality = 0.74): string {
    this.view("board");
    const g = this.camGoal;
    if (g) {
      this.camera.position.copy(g.pos);
      this.controls.target.copy(g.target);
      this.camGoal = null;
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL("image/jpeg", quality);
  }

  zoom(f: number) {
    const t = this.controls.target;
    const pos = this.camera.position.clone().sub(t).multiplyScalar(f).add(t);
    const d = pos.distanceTo(t);
    if (d < this.controls.minDistance || d > this.controls.maxDistance) return;
    this.camGoal = { pos, target: t.clone() };
  }

  private resize() {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / Math.max(h, 1);
    this.camera.updateProjectionMatrix();
    this.view(this.current);
  }

  /**
   * Mesure la fluidité chaque seconde : en dessous de 50 images/s, on descend d'un palier de qualité ; si tout est
   * fluide depuis 4 s, on remonte d'un palier, sans revenir avant 30 s sur un palier qui a ramé.
   */
  private adapt(now: number) {
    const p = this.perf;
    p.frames++;
    const gap = now - p.last;
    p.last = now;
    // Onglet en arrière-plan, ou les premières secondes (compilation des shaders) : on ne compte pas.
    if (gap > 2000 || now - this.born < 2500) { p.frames = 0; p.since = now; return; }
    if (now - p.since < 1000) return;
    const fps = (p.frames * 1000) / (now - p.since);
    p.frames = 0;
    p.since = now;
    p.fps = fps;
    this.paintMeter();
  }

  private paintMeter() {
    if (this.meter) this.meter.textContent = `${Math.round(this.perf.fps)} img/s`;
  }

  /** Remplace les matières PBR (MeshStandard) par des Lambert : bien moins de calcul par pixel, et sans carte de reflets les métaux ne virent plus au noir. */
  private lite(root: THREE.Object3D) {
    const conv = (m: THREE.Material): THREE.Material => {
      if (!(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) return m;
      let n = this.liteCache.get(m);
      if (!n) {
        const s = m as THREE.MeshStandardMaterial;
        n = new THREE.MeshLambertMaterial({
          color: s.color, map: s.map, emissive: s.emissive, emissiveIntensity: s.emissiveIntensity, emissiveMap: s.emissiveMap,
          transparent: s.transparent, opacity: s.opacity, side: s.side, depthWrite: s.depthWrite, depthTest: s.depthTest,
          alphaTest: s.alphaTest, vertexColors: s.vertexColors, toneMapped: s.toneMapped, polygonOffset: s.polygonOffset,
          polygonOffsetFactor: s.polygonOffsetFactor, polygonOffsetUnits: s.polygonOffsetUnits, visible: s.visible,
        });
        n.userData = s.userData;
        this.liteCache.set(m, n);
      }
      return n;
    };
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
    });
  }

  /** Affiche ou masque le compteur d'images par seconde (Maj + F). */
  private toggleMeter = (e: KeyboardEvent) => {
    if (!(e.shiftKey && (e.key === "F" || e.key === "f"))) return;
    if ((e.target as HTMLElement | null)?.closest?.("input, textarea")) return;
    const on = !this.meter;
    try { localStorage.setItem("ohmnia-fps", on ? "1" : "0"); } catch { /* stockage indisponible */ }
    this.showMeter(on);
  };

  private showMeter(on: boolean) {
    if (on && !this.meter) {
      this.meter = document.createElement("div");
      this.meter.className = "fps-meter";
      this.meter.textContent = "… img/s";
      this.host.appendChild(this.meter);
    } else if (!on && this.meter) {
      this.meter.remove();
      this.meter = null;
    }
  }

  private loop = () => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.loop);
    // En veille (écran de recherche ou de présentation du versus par-dessus) : la dernière image reste affichée.
    if (this.enVeille) return;
    this.adapt(performance.now());
    if (this.camGoal) {
      this.camera.position.lerp(this.camGoal.pos, 0.12);
      this.controls.target.lerp(this.camGoal.target, 0.12);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.05) this.camGoal = null;
    }
    // L'outil en main flotte légèrement.
    const t = performance.now() / 1000;
    for (const o of this.tools) {
      const base = o.userData.baseY as number | undefined;
      if (base === undefined) continue;
      o.position.y = o.userData.action === this.input?.tool ? base + 0.9 + Math.sin(t * 3) * 0.15 : base;
    }
    // Outil en main : anneau jaune qui pulse dessous.
    if (this.selected && this.selRing.visible) {
      const box = new THREE.Box3().setFromObject(this.selected);
      const c = box.getCenter(new THREE.Vector3());
      const r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2 + 0.6;
      const lift = this.selected.userData.baseY !== undefined ? this.selected.position.y - (this.selected.userData.baseY as number) : 0;
      this.selRing.position.set(c.x, Math.max(FRONT_Y + 0.1, box.min.y - lift + 0.05), c.z);
      // Respiration lente et opacité fixe : pas de clignotement.
      this.selRing.scale.setScalar(r * (1 + Math.sin(t * 2) * 0.04));
    }
    for (const sp of this.spinners) sp.obj.rotation.x += sp.speed * 0.1;
    // Résistance surchargée : elle rougeoie et fume.
    for (const h of this.hot) {
      (h.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.6 + Math.sin(t * 6) * 0.3;
      this.fx.heat(h.pos);
    }
    if (this.me) {
      // Outil en main : sa main va vers le trou survolé. Sinon, il attend, les mains posées.
      const busy = !!this.input?.tool && !!this.hovered;
      animate(this.me.char, t, busy ? "work" : "idle", busy ? holePos(this.hovered!).multiplyScalar(1 / CHAR_SCALE) : null);
    }
    // L'adversaire est animé à 30 img/s quand on le regarde en grand, au rythme de la tablette sinon.
    const n0 = this.tickN++;
    const oppTurn = n0 % 3 === 0;
    if (this.opp && (this.current === "opp" ? n0 % 2 === 0 : oppTurn)) {
      const n = this.opp.input.next;
      const work = n ? holePos(n.a).add(holePos(n.b)).multiplyScalar(0.5 / CHAR_SCALE) : null;
      animate(this.opp.char, t, this.opp.input.mood, work);
    }
    this.fx.tick();
    if (this.stamp) (this.stamp.material as THREE.MeshStandardMaterial).emissiveIntensity = this.input?.sheet.canValidate ? 0.5 + Math.sin(t * 4) * 0.35 : 0;
    this.controls.update();
    this.keepBeforeWall();
    this.renderer.render(this.scene, this.camera);
    // Versus : l'adversaire en direct sur la tablette (texture redessinée une image sur trois).
    if (this.opp && this.oppRT && this.current !== "opp" && oppTurn) {
      if (this.tablette) this.tablette.visible = false;
      this.renderer.setRenderTarget(this.oppRT);
      this.renderer.render(this.scene, this.oppCam);
      this.renderer.setRenderTarget(null);
      if (this.tablette) this.tablette.visible = true;
    }
  };

  // ——— Interaction ———
  private pick(e: PointerEvent): { hole?: HoleId; part?: string; tool?: THREE.Object3D } {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.mouse, this.camera);
    const hits = this.ray.intersectObjects([this.holes, ...this.tools, ...this.partHits], true);
    for (const h of hits) {
      if (h.object === this.holes && h.instanceId !== undefined) return { hole: this.holeIds[h.instanceId] };
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.partId && !o.userData.action) o = o.parent;
      if (o?.userData.partId) return { part: o.userData.partId as string };
      if (o?.userData.action) return { tool: o };
    }
    // Sinon, le trou le plus proche du point visé sur le plateau (tolérance d'un demi-pas).
    const pt = this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
    if (pt && Math.abs(pt.x) < COLS / 2 + 1 && Math.abs(pt.z) < 10.5) {
      let best: HoleId | null = null;
      let d = 0.6;
      for (const id of this.holeIds) {
        const q = holePos(id);
        const dd = Math.hypot(q.x - pt.x, q.z - pt.z);
        if (dd < d) { d = dd; best = id; }
      }
      if (best) return { hole: best };
    }
    return {};
  }

  private onMove = (e: PointerEvent) => {
    const p = this.pick(e);
    // Pince en main : la pièce visée s'éclaire, et la bulle dit ce que fera le clic.
    const vise = p.part && (this.input?.tool === "tool:remove" || this.input?.vise) ? this.partsGroup.children.find((g) => g.userData.partId === p.part) ?? null : null;
    this.setHoverObj(p.tool ?? vise);
    this.setHover(p.hole ?? null, (p.tool?.userData.label as string | undefined) ?? (vise ? `__part:${p.part}` : null));
    this.renderer.domElement.style.cursor = p.hole || p.part || p.tool ? "pointer" : "grab";
  };
  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY }; };
  private onUp = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 5) return; // c'était une rotation
    const p = this.pick(e);
    if (p.tool) this.ev.action(p.tool.userData.action);
    else if (p.part) this.ev.clickPart(p.part);
    else if (p.hole) this.ev.clickHole(p.hole);
  };

  private hoverLabel: string | null = null;
  private setHover(h: HoleId | null, label: string | null = null) {
    if (h === this.hovered && label === this.hoverLabel) return;
    const repaint = h !== this.hovered;
    this.hovered = h;
    this.hoverLabel = label;
    this.ev.hover(h, label);
    if (repaint) { this.paintHoles(); this.drawPreview(); }
  }

  /** Survol d'un objet : il s'éclaire. */
  private setHoverObj(o: THREE.Object3D | null) {
    if (o === this.hoverObj) return;
    const glow = (obj: THREE.Object3D | null, on: boolean) => obj?.traverse((m) => {
      if (m instanceof THREE.Mesh && "emissive" in m.material && !m.userData.keepEmissive) {
        m.material.emissive.setHex(on ? 0x332a00 : obj === this.selected ? 0x5a4600 : 0x000000);
      }
    });
    glow(this.hoverObj, false);
    glow(o, true);
    this.hoverObj = o;
  }

  /** Enregistre un objet cliquable posé sur la table. */
  private tool<T extends THREE.Object3D>(o: T, action: string, label: string, float = true): T {
    o.userData.action = action;
    o.userData.label = label;
    if (float) o.userData.baseY = o.position.y;
    // Volume de clic invisible : un objet fin (sondes, pince, résistance) reste facile à attraper.
    if (o instanceof THREE.Group && action !== "sheet") {
      o.updateMatrixWorld(true);
      const box = new THREE.Box3();
      for (const c of o.children) box.union(new THREE.Box3().setFromObject(c, true).applyMatrix4(o.matrixWorld.clone().invert()));
      const size = box.getSize(new THREE.Vector3()).addScalar(0.6);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      hit.position.copy(box.getCenter(new THREE.Vector3()));
      hit.userData.keepEmissive = true;
      hit.visible = false; // jamais dessinée : le lancer de rayon la touche quand même
      o.add(hit);
    }
    this.tools.push(o);
    return o;
  }

  private paintHoles() {
    const base = this.holeBase;
    for (const id of this.highlighted) this.holes.setColorAt(this.holeIndex.get(id)!, base);
    this.highlighted = [];
    const mark = (ids: HoleId[], c: number) => {
      const col = new THREE.Color(c);
      for (const id of ids) {
        const i = this.holeIndex.get(id);
        if (i === undefined) continue;
        this.holes.setColorAt(i, col);
        this.highlighted.push(id);
      }
    };
    if (this.hovered) mark(holesOfStrip(stripOf(this.hovered)), 0x8a7a2a);
    if (this.input?.pending) mark([this.input.pending], 0xffc700);
    if (this.hovered) mark([this.hovered], 0xffe680);
    this.holes.instanceColor!.needsUpdate = true;
  }


  private buildTable() {
    const wood = new THREE.Mesh(new THREE.BoxGeometry(150, 2, 90), tableMaterial("table-chene"));
    wood.position.y = -2.6;
    wood.receiveShadow = true;
    this.scene.add(wood);
    // Le tapis va de derrière la plaque jusque devant le bac, même rangé sur plusieurs rangées (v4.46).
    const mat = new THREE.Mesh(new THREE.BoxGeometry(84 + 2 * DX, 0.3, MAT_DEEP), tapisMaterial("tapis-gris"));
    mat.position.set(0, -1.45, MAT_Z);
    mat.receiveShadow = true;
    this.scene.add(mat);
    // Grille du tapis antistatique.
    const grid = new THREE.GridHelper(44, 22, 0x3a3a40, 0x333338);
    this.deco = { wood, mat, grid, wall: null, body: null as unknown as THREE.Mesh, groove: null as unknown as THREE.Mesh, key: "" };
    grid.scale.set((84 + 2 * DX) / 44, 1, MAT_DEEP / 44);
    grid.position.set(0, -1.28, MAT_Z);
    this.scene.add(grid);
  }

  private buildBoard(): THREE.InstancedMesh {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(COLS * P + 2, 1.3, 21), new THREE.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.6 }));
    body.position.y = -0.65;
    body.castShadow = body.receiveShadow = true;
    g.add(body);
    const groove = new THREE.Mesh(new THREE.BoxGeometry(COLS * P + 1, 0.05, 0.8), new THREE.MeshStandardMaterial({ color: 0xd9d6cc }));
    this.deco.body = body;
    this.deco.groove = groove;
    groove.position.y = 0.01;
    g.add(groove);
    // Lignes rouge et bleue des rails.
    for (const [rail, z] of Object.entries(RAIL_Z)) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(COLS * P, 0.02, 0.08), new THREE.MeshBasicMaterial({ color: rail.endsWith("+") ? 0xd8322a : 0x2a5bd8 }));
      line.position.set(0, 0.02, z + (rail.startsWith("T") ? -0.55 : 0.55) * (rail.endsWith("+") ? 1 : -1) * (rail.startsWith("T") ? 1 : -1));
      g.add(line);
    }
    // Repères de rangées et de colonnes.
    for (const [i, r] of ROWS.entries()) g.add(this.label(r, -(COLS + 2) / 2 * P, i < 5 ? -5 + i : i - 4, 0.5));
    for (let c = 1; c <= COLS; c += 5) g.add(this.label(String(c), (c - (COLS + 1) / 2) * P, -6.1, 0.45));
    for (const rail of RAILS) g.add(this.label(rail.replace("-", "−")[1], -(COLS + 2) / 2 * P, RAIL_Z[rail], 0.6, rail.endsWith("+") ? "#d8322a" : "#2a5bd8"));
    this.scene.add(g);

    const holes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), this.holeIds.length);
    const m = new THREE.Matrix4();
    const c = this.holeBase;
    this.holeIds.forEach((id, i) => {
      const p = holePos(id);
      m.makeTranslation(p.x, 0.005, p.z);
      holes.setMatrixAt(i, m);
      holes.setColorAt(i, c);
      this.holeIndex.set(id, i);
    });
    this.scene.add(holes);
    return holes;
  }

  /** Texte posé à plat. `fit` (largeur, profondeur) : la surface qui le porte ; le texte rétrécit pour ne jamais en dépasser. */
  private label(text: string, x: number, z: number, size: number, color = "#666", fit?: [number, number]) {
    const font = "bold 88px sans-serif";
    const probe = document.createElement("canvas").getContext("2d")!;
    probe.font = font;
    const real = Math.max(1, (probe.measureText(text).width + 20) / 128);
    // Même hauteur de lettres pour tous les textes courts ; les longs (« CTN10kΩ ») s'élargissent un peu,
    // puis se resserrent plutôt que de rapetisser jusqu'à l'illisible.
    let h = size / Math.min(Math.max(1, text.length * 0.62), 1.9);
    // Sur une surface donnée, on baisse la hauteur des lettres plutôt que de les écraser : le texte garde ses proportions.
    if (fit) h = Math.min(h, fit[1], fit[0] / real);
    const w = fit ? Math.min(h * real, fit[0]) : Math.min(h * real, size);
    const cv = document.createElement("canvas");
    cv.height = 128;
    cv.width = Math.round((128 * w) / h);
    const ctx = cv.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, cv.width / 2, 68, cv.width - 12);
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = this.aniso;
    // Sans écriture de profondeur : le bord transparent d'une étiquette ne mange plus sa voisine.
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    s.rotation.x = -Math.PI / 2;
    s.position.set(x, 0.02, z);
    return s;
  }

  private drawLcd(text: string) {
    const c = this.lcdCanvas;
    const x = c.getContext("2d")!;
    x.setTransform(2, 0, 0, 2, 0, 0); // dessiné en 256 × 128, stocké en double définition
    x.fillStyle = "#b9c79a";
    x.fillRect(0, 0, 256, 128);
    x.fillStyle = "#17220f";
    x.font = "bold 52px monospace";
    x.textAlign = "right";
    x.textBaseline = "middle";
    x.fillText(text, 244, 66);
    this.lcdTex.needsUpdate = true;
  }

  private clear(g: THREE.Group) {
    for (const o of [...g.children]) {
      g.remove(o);
      o.traverse((m) => {
        if (m instanceof THREE.Mesh) {
          m.geometry.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          for (const mt of mats) { const mp = (mt as THREE.MeshStandardMaterial).map; if (mp && mp !== glow) mp.dispose(); mt.dispose(); }
        } else if (m instanceof THREE.Sprite) m.material.dispose();
      });
    }
  }

  private tube(points: THREE.Vector3[], r: number, color: number | string, rough = 0.5) {
    const curve = new THREE.CatmullRomCurve3(points);
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(12, points.length * 8), r, 8, false), new THREE.MeshStandardMaterial({ color, roughness: rough }));
    m.castShadow = true;
    return m;
  }

  private leg(a: THREE.Vector3, top: THREE.Vector3) {
    const lead = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.3 });
    const path = new THREE.CurvePath<THREE.Vector3>();
    path.add(new THREE.LineCurve3(a.clone().setY(-0.3), a.clone().setY(top.y)));
    path.add(new THREE.LineCurve3(a.clone().setY(top.y), top));
    const m = new THREE.Mesh(new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 8, 0.06, 6, false), lead);
    m.castShadow = true;
    return m;
  }

  private rebuildParts(input: SceneInput, target = this.partsGroup, mine = true) {
    this.clear(target);
    if (mine) { this.partHits = []; this.hot = []; this.spinners = []; }
    for (const p of input.parts) {
      const g = new THREE.Group();
      g.userData.partId = p.id;
      const a = holePos(p.a);
      const b = holePos(p.b);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const len = a.distanceTo(b);
      if (p.kind === "wire") {
        const h = Math.min(0.6 + len * 0.12, 2.4);
        const pts = [a.clone().setY(-0.3), a.clone().setY(0.3), a.clone().lerp(b, 0.25).setY(h), a.clone().lerp(b, 0.75).setY(h), b.clone().setY(0.3), b.clone().setY(-0.3)];
        g.add(this.tube(pts, 0.16, p.wire ?? "#2a5bd8", 0.6));
      } else if (p.kind === "resistor" && p.role) {
        this.specialMesh(g, p, a, b, mid, input);
      } else if (p.kind === "resistor") {
        const y = 0.9;
        const bodyLen = Math.min(Math.max(len - 0.8, 0.6), 2.6);
        const dir = b.clone().sub(a).normalize();
        const ea = mid.clone().addScaledVector(dir, -bodyLen / 2).setY(y);
        const eb = mid.clone().addScaledVector(dir, bodyLen / 2).setY(y);
        g.add(this.leg(a, ea), this.leg(b, eb));
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, bodyLen - 0.4, 6, 12), new THREE.MeshStandardMaterial({ color: 0xd8c3a0, roughness: 0.6 }));
        const st = input.sim.parts[p.id];
        if (st?.overloaded && input.power) {
          const mt = body.material as THREE.MeshStandardMaterial;
          mt.color.setHex(0x6b3a1a);
          mt.emissive.setHex(0xff4a10);
          body.userData.keepEmissive = true;
          if (mine) this.hot.push({ mesh: body, pos: mid.clone().setY(y + 0.5) });
        } else if (st?.overloaded) (body.material as THREE.MeshStandardMaterial).color.setHex(0x6b4a2a);
        body.position.copy(mid).setY(y);
        body.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        body.castShadow = true;
        g.add(body);
        colorBands(p.ohms ?? 1000).forEach((c, i) => {
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.12, 14), new THREE.MeshStandardMaterial({ color: c }));
          const t = (-0.5 + (i + 0.6) / 4.6) * (bodyLen - 0.3) + (i === 3 ? 0.15 : 0);
          band.position.copy(mid).setY(y).addScaledVector(dir, t);
          band.quaternion.copy(body.quaternion);
          g.add(band);
        });
      } else if (p.kind === "capacitor") {
        this.capacitorMesh(g, p, a, b, mid);
      } else if (p.kind === "transistor") {
        this.transistorMesh(g, p, a, b, mid);
      } else if (p.kind === "opamp") {
        this.opampMesh(g, p);
      } else if (p.kind === "relay") {
        this.relayMesh(g, p, input);
      } else if (p.kind === "inductor") {
        // Bobine sur noyau de ferrite : tambour gris, enroulement cuivre.
        const y = 1.0;
        const dir = b.clone().sub(a).normalize();
        const bodyLen = Math.min(Math.max(len - 1, 0.8), 1.8);
        const ea = mid.clone().addScaledVector(dir, -bodyLen / 2).setY(y);
        const eb = mid.clone().addScaledVector(dir, bodyLen / 2).setY(y);
        g.add(this.leg(a, ea), this.leg(b, eb));
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, bodyLen, 20), new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.7 }));
        core.position.copy(mid).setY(y);
        core.quaternion.copy(q);
        core.castShadow = true;
        g.add(core);
        const turns = 7;
        for (let k = 0; k < turns; k++) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 8, 20), new THREE.MeshStandardMaterial({ color: 0xc87533, metalness: 0.8, roughness: 0.3 }));
          ring.position.copy(mid).setY(y).addScaledVector(dir, (-0.5 + (k + 0.5) / turns) * (bodyLen - 0.3));
          ring.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));
          g.add(ring);
        }
      } else if (p.kind === "diode") {
        const y = 0.8;
        const dir = b.clone().sub(a).normalize();
        const bodyLen = Math.min(Math.max(len - 1, 0.6), 1.6);
        const ea = mid.clone().addScaledVector(dir, -bodyLen / 2).setY(y);
        const eb = mid.clone().addScaledVector(dir, bodyLen / 2).setY(y);
        g.add(this.leg(a, ea), this.leg(b, eb));
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        // Zener : verre orangé, bague noire ; diode de redressement : noire, bague grise.
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, bodyLen - 0.35, 6, 12), p.zener ? new THREE.MeshStandardMaterial({ color: 0xd9822b, roughness: 0.2, transparent: true, opacity: 0.85 }) : new THREE.MeshStandardMaterial({ color: p.schottky ? 0x23262e : 0x18181a, roughness: 0.4 }));
        body.position.copy(mid).setY(y);
        body.quaternion.copy(q);
        body.castShadow = true;
        // La bague : la cathode.
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 14), new THREE.MeshStandardMaterial({ color: p.zener ? 0x111111 : p.schottky ? 0xf2f2f2 : 0xc8ccd2, metalness: 0.5 }));
        ring.position.copy(mid).setY(y).addScaledVector(dir, bodyLen / 2 - 0.3);
        ring.quaternion.copy(q);
        g.add(body, ring);
      } else {
        const st = input.sim.parts[p.id];
        const color = LED_RGB[p.color ?? "rouge"];
        const lit = !!st?.lit && !p.dead;
        const y = 1.1;
        const dir = b.clone().sub(a).normalize();
        const ta = mid.clone().addScaledVector(dir, -0.25).setY(y);
        const tb = mid.clone().addScaledVector(dir, 0.25).setY(y);
        g.add(this.leg(a, ta), this.leg(b, tb));
        // Une LED grillée : boîtier noirci et opaque, dôme fendu, trace de brûlé sur la plaque.
        const dead = !!p.dead;
        const mat = new THREE.MeshStandardMaterial({
          color: dead ? 0x2a1d14 : color, transparent: !dead, opacity: dead ? 1 : 0.78, roughness: dead ? 0.95 : 0.2,
          emissive: lit ? color : 0x000000, emissiveIntensity: lit ? Math.min(0.6 + (st!.current * 1000) / 8, 3.5) : 0,
        });
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.9, 20), mat);
        cyl.position.copy(mid).setY(y + 0.45);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat);
        dome.position.copy(mid).setY(y + 0.9);
        cyl.castShadow = true;
        g.add(cyl, dome);
        if (dead) {
          dome.scale.set(1, 0.55, 1);
          dome.rotation.z = 0.35;
          dome.position.x += 0.12;
          const crack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 1.02), new THREE.MeshBasicMaterial({ color: 0x050505 }));
          crack.position.copy(mid).setY(y + 0.7);
          crack.rotation.y = 0.6;
          const soot = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), new THREE.MeshBasicMaterial({ color: 0x0a0806, transparent: true, opacity: 0.75, depthWrite: false }));
          soot.rotation.x = -Math.PI / 2;
          soot.position.copy(mid).setY(0.03);
          g.add(crack, soot);
          if (mine && !this.deadSeen.has(p.id)) {
            this.deadSeen.add(p.id);
            if (this.built) this.fx.burst(mid.clone().setY(y), color);
          }
        }
        if (lit) {
          // Pas de vraie lumière (une lumière de plus recompile tous les shaders : un gel à chaque LED allumée) :
          // un halo autour du dôme et une flaque de lumière douce sur la plaque.
          const k = Math.min(0.35 + (st!.current * 1000) / 20, 1);
          const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: 0.9 * k, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
          halo.position.copy(mid).setY(y + 0.8);
          halo.scale.setScalar(2.6 + 1.4 * k);
          const pool = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshBasicMaterial({ map: glowTex(), color, transparent: true, opacity: 0.55 * k, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
          pool.rotation.x = -Math.PI / 2;
          pool.position.copy(mid).setY(0.06);
          g.add(halo, pool);
        }
        // Repère de l'anode : petit « + » au pied de la patte longue.
        g.add(this.label("+", a.x + 0.45, a.z - 0.45, 0.8, "#ffc700"));
      }
      target.add(g);
      mergeGroup(g); // une pièce posée = un seul appel de dessin (hors LED allumée, verre, étiquettes)
      if (mine) this.partHits.push(g);
    }
  }


  /** Pièces spéciales du niveau 1 : potentiomètre, thermistance, photorésistance, fusible, buzzer, écouteur. */
  private specialMesh(g: THREE.Group, p: Part, a: THREE.Vector3, b: THREE.Vector3, mid: THREE.Vector3, input: SceneInput) {
    const std = (color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
    const dir = b.clone().sub(a).normalize();
    const st = input.sim.parts[p.id];
    if (p.role === "inverseur" || p.role === "inter") {
      // Glissière noire : deux pattes (interrupteur) ou trois, le commun au milieu (inverseur). Le curseur jaune montre la position.
      const y = 0.9, three = p.role === "inverseur";
      for (const q2 of three ? [a, mid, b] : [a, b]) g.add(this.leg(q2, q2.clone().lerp(mid, 0.4).setY(y)));
      const rot = -Math.atan2(dir.z, dir.x);
      const box = new THREE.Mesh(new THREE.BoxGeometry(three ? 2.4 : 1.9, 0.9, 1.1), std(0x161618));
      box.position.copy(mid).setY(y + 0.45);
      box.rotation.y = rot;
      const side = three ? (p.closed ? 1 : -1) : p.closed ? 1 : -1;
      const knob = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.5), std(0xffc700));
      knob.position.copy(mid).setY(y + 1.1).addScaledVector(dir, side * (three ? 0.55 : 0.4));
      knob.rotation.y = rot;
      box.castShadow = knob.castShadow = true;
      g.add(box, knob, this.label(three ? (p.closed ? "COM → droite" : "gauche ← COM") : p.closed ? "ON" : "OFF", mid.x, mid.z + 1.5, 1.1, p.closed ? "#ffc700" : "#9a9aa0"));
      return;
    }
    if (p.role === "pot") {
      // Ajustable bleu à trois pattes, axe blanc qui montre la position du curseur.
      const y = 0.9;
      for (const q of [a, mid, b]) g.add(this.leg(q, q.clone().lerp(mid, 0.4).setY(y)));
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.9, 1.6), std(0x2456a6));
      box.position.copy(mid).setY(y + 0.45);
      box.rotation.y = -Math.atan2(dir.z, dir.x);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.3, 20), std(0xf2f2f2));
      knob.position.copy(mid).setY(y + 1.05);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.14), std(0x333333));
      slot.position.copy(mid).setY(y + 1.22);
      slot.rotation.y = -Math.atan2(dir.z, dir.x) + Math.PI * 0.75 - (p.ratio ?? 0.5) * Math.PI * 1.5;
      box.castShadow = knob.castShadow = true;
      g.add(box, knob, slot, this.label(`${Math.round((p.ratio ?? 0.5) * 100)} %`, mid.x, mid.z + 1.5, 1.2, "#ffc700"));
      return;
    }
    const y = 0.9;
    const bodyLen = Math.min(Math.max(a.distanceTo(b) - 0.8, 0.6), 2.2);
    const ea = mid.clone().addScaledVector(dir, -bodyLen / 2).setY(y), eb = mid.clone().addScaledVector(dir, bodyLen / 2).setY(y);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    if (p.role === "fusible") {
      g.add(this.leg(a, ea), this.leg(b, eb));
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, bodyLen - 0.4, 16), std(0xdfe8ee, { transparent: true, opacity: 0.35, roughness: 0.05 }));
      glass.position.copy(mid).setY(y);
      glass.quaternion.copy(q);
      g.add(glass);
      for (const sgn of [-1, 1]) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 16), std(0xc8ccd2, { metalness: 0.9, roughness: 0.25 }));
        cap.position.copy(mid).setY(y).addScaledVector(dir, sgn * (bodyLen / 2 - 0.15));
        cap.quaternion.copy(q);
        g.add(cap);
      }
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, p.dead ? (bodyLen - 0.6) / 3 : bodyLen - 0.6, 6), std(p.dead ? 0x222222 : 0xdddddd, { metalness: 0.8 }));
      wire.position.copy(mid).setY(y).addScaledVector(dir, p.dead ? -(bodyLen - 0.6) / 3 : 0);
      wire.quaternion.copy(q);
      g.add(wire);
      if (p.dead) (glass.material as THREE.MeshStandardMaterial).color.setHex(0x5a4a3a);
      return;
    }
    if (p.role === "lampe") {
      // Ampoule sur douille : le verre s'illumine selon la tension (pas de lumière dynamique dans la scène, seulement l'émissif).
      for (const q2 of [a, b]) g.add(this.leg(q2, q2.clone().lerp(mid, 0.5).setY(y)));
      const nom = p.rating ?? 6, k = p.dead ? 0 : Math.min(1, Math.max(0, (Math.abs(st?.voltage ?? 0) / nom - 0.3) / 0.7));
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.7, 18), std(0xb8b8be, { metalness: 0.8, roughness: 0.3 }));
      base.position.copy(mid).setY(y + 0.35);
      const glass = new THREE.Mesh(new THREE.SphereGeometry(0.85, 22, 16), std(p.dead ? 0x4a4038 : 0xfff4cc, { transparent: true, opacity: p.dead ? 0.7 : 0.45 + 0.45 * k, roughness: 0.1, emissive: 0xffc700, emissiveIntensity: input.power ? 1.6 * k : 0 }));
      glass.position.copy(mid).setY(y + 1.45);
      const fil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 16, p.dead ? Math.PI * 0.6 : Math.PI * 2), std(0x3a2a10, { emissive: 0xffa000, emissiveIntensity: input.power ? 2 * k : 0 }));
      fil.position.copy(mid).setY(y + 1.45);
      base.castShadow = true;
      g.add(base, glass, fil, this.label(`${String(nom).replace(".", ",")} V`, mid.x, mid.z + 1.6, 1.1, k > 0.2 ? "#ffc700" : "#9a9aa0"));
      return;
    }
    if (p.role === "moteur") {
      // Petit moteur couché, l'hélice jaune tourne dans le sens du courant.
      for (const q2 of [a, b]) g.add(this.leg(q2, q2.clone().lerp(mid, 0.5).setY(y)));
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.9, 22), std(0xb8b8be, { metalness: 0.8, roughness: 0.35 }));
      body.position.copy(mid).setY(y + 0.8);
      body.rotation.z = Math.PI / 2;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.77, 0.4, 22), std(0x1c1c20));
      cap.position.copy(mid).setY(y + 0.8).add(new THREE.Vector3(-0.85, 0, 0));
      cap.rotation.z = Math.PI / 2;
      const hub = new THREE.Group();
      hub.position.copy(mid).setY(y + 0.8).add(new THREE.Vector3(1.35, 0, 0));
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8), std(0xdddddd, { metalness: 0.9 }));
      shaft.rotation.z = Math.PI / 2;
      shaft.position.x = -0.25;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.35), std(0xffc700));
      hub.add(shaft, blade);
      body.castShadow = cap.castShadow = blade.castShadow = true;
      const v = input.power ? st?.voltage ?? 0 : 0;
      if (Math.abs(v) >= 1.5) this.spinners.push({ obj: hub, speed: Math.sign(v) * Math.min(3, Math.abs(v) / 2) });
      g.add(body, cap, hub, this.label(Math.abs(v) >= 1.5 ? (v > 0 ? "M ↻" : "M ↺") : "M", mid.x, mid.z + 1.7, 1.1, Math.abs(v) >= 1.5 ? "#ffc700" : "#9a9aa0"));
      return;
    }
    if (p.role === "buzzer") {
      for (const q2 of [a, b]) g.add(this.leg(q2, q2.clone().lerp(mid, 0.5).setY(y)));
      const on = input.power && (st?.voltage ?? 0) >= 3;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.9, 24), std(0x121214, on ? { emissive: 0xffc700, emissiveIntensity: 0.25 } : {}));
      body.position.copy(mid).setY(y + 0.45);
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12), new THREE.MeshBasicMaterial({ color: 0x000000 }));
      hole.rotation.x = -Math.PI / 2;
      hole.position.copy(mid).setY(y + 0.91);
      body.castShadow = true;
      g.add(body, hole, this.label("+", a.x + 0.45, a.z - 0.45, 0.8, "#ffc700"));
      if (on) g.add(this.label("♪ bip", mid.x, mid.z - 1.4, 1.2, "#ffc700"));
      return;
    }
    if (p.role === "ecouteur" && (p.ohms ?? 32) <= 16) {
      // Haut-parleur : saladier noir couché, membrane grise, aimant derrière ; il vibre quand un courant alternatif le traverse.
      for (const q2 of [a, b]) g.add(this.leg(q2, q2.clone().lerp(mid, 0.5).setY(y)));
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.6, 0.9, 28, 1, true), std(0x1a1a1d, { side: THREE.DoubleSide }));
      cone.position.copy(mid).setY(y + 1.6);
      cone.rotation.x = Math.PI / 2;
      const membrane = new THREE.Mesh(new THREE.CircleGeometry(1.45, 28), std(0x3a3a40));
      membrane.position.copy(mid).setY(y + 1.6).add(new THREE.Vector3(0, 0, 0.46));
      const magnet = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.6, 20), std(0x55555a, { metalness: 0.6 }));
      magnet.position.copy(mid).setY(y + 1.6).add(new THREE.Vector3(0, 0, -0.7));
      magnet.rotation.x = Math.PI / 2;
      cone.castShadow = true;
      g.add(cone, membrane, magnet, this.label(`HP ${formatOhms(p.ohms ?? 8)}`, mid.x, mid.z + 1.6, 1.1, "#9a9aa0"));
      return;
    }
    if (p.role === "ecouteur") {
      for (const q2 of [a, b]) g.add(this.leg(q2, q2.clone().lerp(mid, 0.5).setY(y)));
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 14), std(0x1c1c1f));
      bud.position.copy(mid).setY(y + 0.6);
      const grill = new THREE.Mesh(new THREE.CircleGeometry(0.45, 16), std(0x55555a, { metalness: 0.6 }));
      grill.position.copy(mid).setY(y + 0.6).add(new THREE.Vector3(0, 0, 0.71));
      bud.castShadow = true;
      g.add(bud, grill);
      return;
    }
    g.add(this.leg(a, ea), this.leg(b, eb));
    if (p.role === "ctn") {
      // Goutte d'époxy vert sombre, qui rougit quand on la chauffe.
      const hot = (input.board?.temp ?? 25) > 40;
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 12), std(hot ? 0x8a3a1a : 0x1f4a2c, hot ? { emissive: 0xff5a10, emissiveIntensity: 0.4 } : {}));
      drop.scale.set(1, 1.2, 0.7);
      drop.position.copy(mid).setY(y + 0.2);
      drop.castShadow = true;
      g.add(drop, this.label(hot ? "60 °C" : "25 °C", mid.x, mid.z + 1.2, 1, hot ? "#ff8a6a" : "#9a9aa0"));
      return;
    }
    if (p.role === "ldr") {
      const dark = (input.board?.lux ?? 100) < 10;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 24), std(0xf0e8d8));
      disc.rotation.x = Math.PI / 2;
      disc.position.copy(mid).setY(y + 0.35);
      const track = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.04), std(0xc65a1a));
      track.position.copy(mid).setY(y + 0.35).add(new THREE.Vector3(0, 0, 0.14));
      g.add(disc, track);
      if (dark) {
        const hand = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 2.2), std(0xc89a7a, { transparent: true, opacity: 0.85 }));
        hand.position.copy(mid).setY(y + 1.6);
        g.add(hand, this.label("main dessus", mid.x, mid.z + 1.6, 1, "#9a9aa0"));
      }
    }
  }

  /** Transistor TO-92 : demi-cylindre noir debout, face plate vers l'avant, trois pattes (E, B, C). Noirci s'il a claqué. */
  private transistorMesh(g: THREE.Group, p: Part, a: THREE.Vector3, b: THREE.Vector3, mid: THREE.Vector3) {
    const y = 1.0, h = 1.3, r = 0.62;
    const dir = b.clone().sub(a).normalize();
    for (const q of [a, mid, b]) g.add(this.leg(q, q.clone().lerp(mid, 0.55).setY(y)));
    const dead = !!p.dead;
    if (p.model === "bd139" || p.model === "bd140" || p.fetModel) { this.powerMesh(g, p, a, b, mid, dead); return; }
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: dead ? 0x2a1d14 : 0x151517, roughness: 0.5, side: THREE.DoubleSide }));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, h), new THREE.MeshStandardMaterial({ color: dead ? 0x3a2a1a : 0x222226, roughness: 0.6, side: THREE.DoubleSide }));
    // Demi-cylindre : la face plate regarde vers l'avant de la table (+z), le dos arrondi vers l'arrière.
    const ang = Math.atan2(dir.z, dir.x);
    body.rotation.y = -ang + Math.PI / 2;
    face.rotation.y = -ang;
    body.position.copy(mid).setY(y + h / 2);
    face.position.copy(mid).setY(y + h / 2);
    body.castShadow = true;
    g.add(body, face);
    const name = Q3_REF[p.fet ?? p.model ?? p.bjt ?? "npn"].replace(/^2N/, "");
    g.add(this.label(name, mid.x, mid.z + 1.3, 1.8, "#9a9aa0"));
    const [l1, l2, l3] = p.fet ? ["S", "G", "D"] : BJT_PINS[p.model ?? p.bjt ?? "npn"].toUpperCase().split("");
    g.add(this.label(l1, a.x, a.z + 0.9, 0.7, "#f2f2f2"), this.label(l2, mid.x, mid.z + 0.9, 0.7, "#f2f2f2"), this.label(l3, b.x, b.z + 0.9, 0.7, "#f2f2f2"));
    if (dead) {
      const soot = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), new THREE.MeshBasicMaterial({ color: 0x0a0806, transparent: true, opacity: 0.75, depthWrite: false }));
      soot.rotation.x = -Math.PI / 2;
      soot.position.copy(mid).setY(0.03);
      g.add(soot);
      if (!this.deadSeen.has(p.id)) {
        this.deadSeen.add(p.id);
        if (this.built) { this.fx.burst(mid.clone().setY(y + h), 0xff7a1a); this.fx.spark(mid.clone().setY(y + h)); }
      }
    }
  }

  /** Transistor de puissance TO-126 (BD139 / BD140) ou MOSFET TO-220 (IRLZ44N) : plaquette plate avec sa semelle percée, face marquée vers l'avant. */
  private powerMesh(g: THREE.Group, p: Part, a: THREE.Vector3, b: THREE.Vector3, mid: THREE.Vector3, dead: boolean) {
    const y = 1.0, h = 2.2, w = 2.4, d = 0.5;
    const dir = b.clone().sub(a).normalize();
    const ang = Math.atan2(dir.z, dir.x);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: dead ? 0x2a1d14 : 0x151517, roughness: 0.5 }));
    body.rotation.y = -ang;
    body.position.copy(mid).setY(y + h / 2);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.9, d * 0.6), new THREE.MeshStandardMaterial({ color: 0x9a9aa0, metalness: 0.6, roughness: 0.35 }));
    tab.rotation.y = -ang;
    tab.position.copy(mid).setY(y + h + 0.4).addScaledVector(new THREE.Vector3(-dir.z, 0, dir.x), 0.1);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), new THREE.MeshBasicMaterial({ color: 0x0a0a0a }));
    hole.rotation.y = -ang;
    hole.position.copy(tab.position).add(new THREE.Vector3(0, 0, d * 0.31));
    body.castShadow = true;
    g.add(body, tab, hole);
    if (p.radiateur) {
      // Radiateur à ailettes pincé au dos de la semelle : une plaque d'aluminium noir et cinq ailettes.
      const dos = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(-1);
      const alu = new THREE.MeshStandardMaterial({ color: 0x8c8f96, metalness: 0.7, roughness: 0.4 });
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(w * 1.5, h * 1.5, 0.25), alu);
      plaque.rotation.y = -ang;
      plaque.position.copy(mid).setY(y + h * 0.85).addScaledVector(dos, d / 2 + 0.15);
      plaque.castShadow = true;
      g.add(plaque);
      for (let k = -2; k <= 2; k++) {
        const ailette = new THREE.Mesh(new THREE.BoxGeometry(0.16, h * 1.5, 1.1), alu);
        ailette.rotation.y = -ang;
        ailette.position.copy(mid).setY(y + h * 0.85).addScaledVector(dos, d / 2 + 0.8).addScaledVector(dir, k * w * 0.34);
        ailette.castShadow = true;
        g.add(ailette);
      }
    }
    g.add(this.label(Q3_REF[p.fetModel ?? p.model!], mid.x, mid.z + 1.3, 1.8, "#9a9aa0"));
    const [l1, l2, l3] = (p.fetModel ? FET_PINS[p.fetModel] : BJT_PINS[p.model!]).toUpperCase().split("");
    g.add(this.label(l1, a.x, a.z + 0.9, 0.7, "#f2f2f2"), this.label(l2, mid.x, mid.z + 0.9, 0.7, "#f2f2f2"), this.label(l3, b.x, b.z + 0.9, 0.7, "#f2f2f2"));
    if (dead && !this.deadSeen.has(p.id)) {
      this.deadSeen.add(p.id);
      if (this.built) { this.fx.burst(mid.clone().setY(y + h), 0xff7a1a); this.fx.spark(mid.clone().setY(y + h)); }
    }
  }

  /** AOP en boîtier DIP-8 : corps noir à cheval sur la tranchée, encoche et point de la broche 1 à gauche, référence sur le dessus. */
  private opampMesh(g: THREE.Group, p: Part) {
    const hs = dipHoles(p).map(holePos);
    const x0 = Math.min(...hs.map((h) => h.x)), x1 = Math.max(...hs.map((h) => h.x));
    const cx = (x0 + x1) / 2, cz = 0, y = 0.45, h = 0.75;
    const w = x1 - x0 + P * 0.9, d = 1.5;
    const dead = !!p.dead;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: dead ? 0x2a1d14 : 0x161618, roughness: 0.55 }));
    body.position.set(cx, y + h / 2, cz);
    body.castShadow = true;
    g.add(body);
    // Pattes en aile de mouette : elles sortent des flancs et plongent dans les trous.
    for (const q of hs) g.add(this.leg(q, new THREE.Vector3(q.x, y + 0.25, Math.sign(q.z) * (d / 2))));
    const notch = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 20, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x050505 }));
    notch.rotation.y = Math.PI / 2;
    notch.position.set(x0 - P * 0.45, y + h + 0.01, cz);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), new THREE.MeshStandardMaterial({ color: 0x3a3a40 }));
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(x0 + 0.05, y + h + 0.012, -d / 2 + 0.3);
    g.add(notch, dot);
    const tag = this.label(Q8_INFO[p.op ?? "tl071"].ref, cx + 0.15, cz, Math.min(w * 0.8, 2.6), dead ? "#6b5a4a" : "#d8d8dc", [w * 0.8, d * 0.8]);
    tag.position.y = y + h + 0.015;
    g.add(tag);
    g.add(this.label("1", hs[0].x, hs[0].z + 0.75, 0.55, "#ffc700"), this.label("8", hs[7].x, hs[7].z - 0.75, 0.55, "#9a9aa0"));
    if (dead) {
      const soot = new THREE.Mesh(new THREE.CircleGeometry(1.8, 24), new THREE.MeshBasicMaterial({ color: 0x0a0806, transparent: true, opacity: 0.7, depthWrite: false }));
      soot.rotation.x = -Math.PI / 2;
      soot.position.set(cx, 0.03, cz);
      g.add(soot);
      if (!this.deadSeen.has(p.id)) {
        this.deadSeen.add(p.id);
        if (this.built) { this.fx.burst(new THREE.Vector3(cx, y + h, cz), 0xff7a1a); this.fx.spark(new THREE.Vector3(cx, y + h, cz)); }
      }
    }
  }

  /**
   * Relais miniature : boîtier noir transparent sur le dessus, à cheval sur la tranchée. On voit la bobine cuivre
   * et la palette qui bascule quand il colle ; un témoin jaune s'allume contact fermé.
   */
  private relayMesh(g: THREE.Group, p: Part, input: SceneInput) {
    const hs = dipHoles(p).map(holePos);
    const q = relayPins(p);
    const x0 = Math.min(...hs.map((h) => h.x)), x1 = Math.max(...hs.map((h) => h.x));
    const cx = (x0 + x1) / 2, y = 0.4, h = 2.2, w = x1 - x0 + P * 0.9, d = 2.6;
    const dead = !!p.dead, closed = !!input.sim.parts[p.id]?.closed && input.power;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: dead ? 0x2a1d14 : 0x26262b, roughness: 0.35, transparent: true, opacity: 0.82 }));
    body.position.set(cx, y + h / 2, 0);
    body.castShadow = true;
    g.add(body);
    for (const id of [q.c1, q.c2, q.com, q.no]) { const v = holePos(id); g.add(this.leg(v, new THREE.Vector3(v.x, y + 0.1, Math.sign(v.z) * (d / 2 - 0.2)))); }
    // Bobine (côté gauche) et palette du contact (côté droit).
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.5, 18), new THREE.MeshStandardMaterial({ color: dead ? 0x3a2a1a : 0xb8692a, metalness: 0.5, roughness: 0.4 }));
    coil.position.set(x0 + 0.6, y + 0.95, 0);
    g.add(coil);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.8), new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.8, roughness: 0.3 }));
    arm.position.set(x0 + 1.9, y + 1.8, 0);
    arm.rotation.z = closed ? -0.22 : 0.05;
    g.add(arm);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), new THREE.MeshStandardMaterial({ color: closed ? 0xffc700 : 0x3a3320, emissive: closed ? 0xffc700 : 0x000000, emissiveIntensity: closed ? 1.4 : 0 }));
    led.userData.keepEmissive = true;
    led.position.set(x1 - 0.2, y + h + 0.2, 0);
    g.add(led);
    const tag = this.label(`${p.rating ?? 9}V`, cx + 0.3, 0, 1.1, dead ? "#6b5a4a" : "#f2f2f2", [w * 0.4, d * 0.4]);
    tag.position.y = y + h + 0.02;
    g.add(tag);
    // Repères imprimés sur le dessus : bobine à gauche, COM (rangée e) et NO (rangée f) à droite.
    for (const [t, x, z, c] of [["bobine", x0 + 0.3, 0, "#ffc700"], ["COM", x1 - 0.2, -d / 2 + 0.35, "#d8d8dc"], ["NO", x1 - 0.2, d / 2 - 0.35, "#d8d8dc"]] as const) {
      const l = this.label(t, x, z, t === "bobine" ? 1.2 : 0.7, c, t === "bobine" ? [1.1, d * 0.4] : [0.8, 0.5]);
      l.position.y = y + h + 0.03;
      g.add(l);
    }
    if (dead && !this.deadSeen.has(p.id)) {
      this.deadSeen.add(p.id);
      if (this.built) { this.fx.burst(new THREE.Vector3(cx, y + h, 0), 0xff7a1a); this.fx.spark(new THREE.Vector3(cx, y + h, 0)); }
    }
  }

  /** Condensateur : électrolytique bleu debout (bande − côté b), ou céramique jaune. Éclaté s'il est mort. */
  private capacitorMesh(g: THREE.Group, p: Part, a: THREE.Vector3, b: THREE.Vector3, mid: THREE.Vector3) {
    const f = p.farads ?? 1e-4;
    const dir = b.clone().sub(a).normalize();
    if (f >= 1e-6) {
      const k = Math.log10(f * 1e6);
      const r = Math.min(0.5 + k * 0.16, 1.0);
      const h = 1.2 + k * 0.4;
      const y = 0.35;
      g.add(this.leg(a, mid.clone().addScaledVector(dir, -0.3).setY(y)), this.leg(b, mid.clone().addScaledVector(dir, 0.3).setY(y)));
      const dead = !!p.dead;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), new THREE.MeshStandardMaterial({ color: dead ? 0x2a1d14 : 0x1d3f8a, roughness: 0.45 }));
      body.position.copy(mid).setY(y + h / 2);
      body.castShadow = true;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, h * 0.96, r * 0.7), new THREE.MeshStandardMaterial({ color: dead ? 0x3a2a1a : 0xcfd6e6 }));
      stripe.position.copy(mid).setY(y + h / 2).addScaledVector(dir, r - 0.03);
      stripe.rotation.y = -Math.atan2(dir.z, dir.x);
      const top = new THREE.Mesh(dead ? new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2) : new THREE.CylinderGeometry(r * 0.98, r * 0.98, 0.04, 24), new THREE.MeshStandardMaterial({ color: dead ? 0x6b5a4a : 0xb8bcc4, metalness: 0.7, roughness: 0.3 }));
      top.position.copy(mid).setY(y + h + (dead ? 0 : 0.02));
      if (dead) top.scale.set(1, 0.6, 1);
      g.add(body, stripe, top);
      g.add(this.label("+", a.x + 0.45, a.z - 0.45, 0.8, "#ffc700"));
      if (dead) {
        const soot = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), new THREE.MeshBasicMaterial({ color: 0x0a0806, transparent: true, opacity: 0.75, depthWrite: false }));
        soot.rotation.x = -Math.PI / 2;
        soot.position.copy(mid).setY(0.03);
        g.add(soot);
        if (!this.deadSeen.has(p.id)) {
          this.deadSeen.add(p.id);
          if (this.built) { this.fx.burst(mid.clone().setY(y + h), 0xcfd6e6); this.fx.spark(mid.clone().setY(y + h)); }
        }
      }
    } else {
      const y = 1.1;
      g.add(this.leg(a, mid.clone().addScaledVector(dir, -0.2).setY(y - 0.5)), this.leg(b, mid.clone().addScaledVector(dir, 0.2).setY(y - 0.5)));
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.28, 24), new THREE.MeshStandardMaterial({ color: 0xd99a2b, roughness: 0.5 }));
      disc.position.copy(mid).setY(y);
      disc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-dir.z, 0, dir.x));
      disc.castShadow = true;
      g.add(disc);
    }
  }

  /** Générateur à la place de la pile : façade avec son réglage. */
  private setGen(label: string | null | undefined, at?: HoleId | null) {
    const key = `${label ?? ""}@${at ?? ""}`;
    if (key === this.genKey) return;
    this.genKey = key;
    const nine = this.scene.getObjectByName("label9v");
    const band = this.scene.getObjectByName("band9v");
    for (const name of ["genpanel", "genbox"]) { const old = this.scene.getObjectByName(name); if (old) old.parent?.remove(old); }
    if (nine) nine.visible = !label || !!at;
    if (band) band.visible = !label || !!at;
    const sw = this.tools.find((t) => t.userData.action === "power");
    if (sw) sw.userData.label = label && !at ? "Sortie du générateur : clique pour l'activer ou la couper" : at ? "Interrupteur de la pile et du générateur : clique pour mettre sous tension ou couper" : "Interrupteur de la pile : clique pour mettre sous tension ou couper";
    if (!label) return;
    const cv = document.createElement("canvas");
    Object.assign(cv, { width: 256, height: 384 });
    const x = cv.getContext("2d")!;
    x.fillStyle = "#16171b";
    x.fillRect(0, 0, 256, 384);
    x.fillStyle = "#FFC700";
    x.font = "bold 46px sans-serif";
    x.textAlign = "center";
    const [kind, ...rest] = label.split(" · ");
    x.fillText(kind.split(" ")[0], 128, 70, 236);
    x.fillStyle = "#0c2a16";
    x.fillRect(24, 110, 208, 150);
    x.fillStyle = "#7dff9a";
    x.font = "bold 34px monospace";
    const words = [kind.split(" ").slice(1).join(" "), ...rest];
    words.forEach((w, i) => x.fillText(w, 128, 160 + i * 46, 196));
    const tex = new THREE.CanvasTexture(cv);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 8.1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    panel.name = "genpanel";
    panel.rotation.x = -Math.PI / 2;
    if (!at) {
      panel.position.set(0, 4.63, 0.3);
      nine?.parent?.add(panel);
      if (label.startsWith("Transfo")) nine?.parent?.add(this.transfoMesh());
      return;
    }
    // Générateur à part, derrière la pile à sa gauche (devant la pile, il cachait la fiche) : son câble jaune passe
    // au-dessus de la pile et arrive sur le trou d'entrée, sa masse est reliée au rail −.
    const box = new THREE.Group();
    box.name = "genbox";
    const dev = new THREE.Group();
    dev.position.set(-34 - DX, FRONT_Y, -13);
    const body = new THREE.Mesh(new THREE.BoxGeometry(6, 4.6, 9), new THREE.MeshStandardMaterial({ color: 0x1d1d21, roughness: 0.5 }));
    body.position.y = 2.3;
    panel.position.set(0, 4.63, 0);
    dev.add(body, panel);
    box.add(dev);
    this.scene.add(box);
    const hp = holePos(at);
    box.add(this.tube([new THREE.Vector3(dev.position.x + 3, FRONT_Y + 2.5, dev.position.z), new THREE.Vector3((dev.position.x + hp.x) / 2, 7, (dev.position.z + hp.z) / 2), new THREE.Vector3(hp.x, 3, hp.z), new THREE.Vector3(hp.x, 0.4, hp.z)], 0.12, 0xffc700, 0.5));
    const plug = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.2, 12), new THREE.MeshStandardMaterial({ color: 0xffc700 }));
    plug.position.set(hp.x, 0.6, hp.z);
    box.add(plug, this.label("ENTRÉE", hp.x, hp.z - 1.4, 1.6, "#FFC700"));
  }

  /** Le transformateur du banc : circuit magnétique feuilleté, primaire (cordon secteur) et secondaire (vers le bornier). */
  private transfoMesh() {
    const t = new THREE.Group();
    t.name = "genbox";
    t.position.set(-8.5, 0, -3);
    const std = (color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
    const core = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.6, 2.4), std(0x3a3a40, { metalness: 0.6 }));
    core.position.y = 1.8;
    for (const sx of [-1, 1]) {
      const coil = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 2.9), std(sx < 0 ? 0xb8692a : 0xc98a2a, { metalness: 0.4 }));
      coil.position.set(sx * 1.1, 1.8, 0);
      t.add(coil);
    }
    for (let k = 0; k < 9; k++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(4.62, 0.04, 2.42), std(0x1c1c20));
      line.position.y = 0.3 + k * 0.38;
      t.add(line);
    }
    const plug = this.tube([new THREE.Vector3(-2.2, 1, 0), new THREE.Vector3(-4.5, 0.4, -1), new THREE.Vector3(-7, 0.3, -2)], 0.18, 0x111111, 0.5);
    core.castShadow = true;
    // Sur le dessus du circuit magnétique, pas sur la table.
    const tag = this.label("230 V → 12 V", 0, 0, 4.4, "#FFC700", [4.3, 2.1]);
    tag.position.y = 3.62;
    t.add(core, plug, tag);
    return t;
  }

  /** Derrière la plaque, à droite (aussi en versus : l'adversaire passe sur la tablette, plus en incrustation). */
  private placeScope(g: THREE.Object3D) {
    g.position.set(17, FRONT_Y, -17.5);
    g.rotation.set(0, -0.35, 0);
  }

  /** L'oscilloscope : boîtier incliné, écran vivant, sonde jaune et pince de masse. */
  private buildScope() {
    const g = new THREE.Group();
    g.name = "scope";
    this.placeScope(g);
    const body = new THREE.Mesh(new THREE.BoxGeometry(16, 8.5, 7), new THREE.MeshStandardMaterial({ color: 0x2b2d33, roughness: 0.55 }));
    body.position.set(0, 4.25, 0);
    body.castShadow = true;
    g.add(body);
    const face = new THREE.Group();
    face.position.set(0, 4.25, 3.51);
    face.rotation.x = -0.15;
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(15, 7.6, 0.2), new THREE.MeshStandardMaterial({ color: 0x1a1b1f }));
    face.add(bezel);
    Object.assign(this.scopeCanvas, { width: 640, height: 448 });
    this.scopeTex = new THREE.CanvasTexture(this.scopeCanvas);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 6.6), new THREE.MeshBasicMaterial({ map: this.scopeTex, toneMapped: false }));
    screen.position.set(-2.2, 0, 0.12);
    face.add(screen);
    for (const [i, c] of [0xffc700, 0x4fc3ff, 0x9a9aa0, 0x9a9aa0].entries()) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 20), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }));
      knob.rotation.x = Math.PI / 2;
      knob.position.set(4.4 + (i % 2) * 1.8, 2 - Math.floor(i / 2) * 1.9, 0.3);
      face.add(knob);
    }
    const bnc = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.8, 16), new THREE.MeshStandardMaterial({ color: 0xbfc3c8, metalness: 0.8, roughness: 0.3 }));
    bnc.rotation.x = Math.PI / 2;
    bnc.position.set(4.4, -2.4, 0.4);
    bnc.name = "scopebnc";
    face.add(bnc);
    g.add(face);
    // Le nom sur le dessus du boîtier (avant, il était posé sur la table, devant).
    const name = this.label("OSCILLOSCOPE", 0, 0, 13, "#FFC700", [14.5, 5.5]);
    name.position.y = 8.52;
    g.add(name);
    this.scene.add(g);
    this.scopeGroup = this.tool(g, "tool:scope", "Oscilloscope : clique-le, puis le point à observer, puis la masse", false);
    this.drawScope([], "");
  }

  /** Trace de l'oscilloscope (pas de temps régulier). */
  drawScope(v: number[], info: string, vdiv = 1) {
    if (!this.scopeTex) return;
    const c = this.scopeCanvas;
    const x = c.getContext("2d")!;
    const W = c.width, H = c.height - 48;
    x.fillStyle = "#07140c";
    x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = "#1c3a26";
    for (let i = 0; i <= 10; i++) { x.lineWidth = i === 5 ? 2 : 1; x.beginPath(); x.moveTo((i * W) / 10, 0); x.lineTo((i * W) / 10, H); x.stroke(); }
    for (let i = 0; i <= 8; i++) { x.lineWidth = i === 4 ? 2 : 1; x.beginPath(); x.moveTo(0, (i * H) / 8); x.lineTo(W, (i * H) / 8); x.stroke(); }
    if (v.length > 1) {
      x.strokeStyle = "#FFC700";
      x.lineWidth = 3;
      x.shadowColor = "#FFC700";
      x.shadowBlur = 8;
      x.beginPath();
      v.forEach((y, i) => {
        const px = (i / (v.length - 1)) * W;
        const py = H / 2 - (y / (vdiv * 4)) * (H / 2);
        if (i) x.lineTo(px, Math.max(-5, Math.min(H + 5, py))); else x.moveTo(px, py);
      });
      x.stroke();
      x.shadowBlur = 0;
    }
    x.fillStyle = "#7dff9a";
    x.font = "bold 26px monospace";
    x.textAlign = "left";
    x.fillText(info || "CH1 · pose la sonde", 12, c.height - 14);
    this.scopeTex.needsUpdate = true;
  }

  private rebuildScopeProbes(input: SceneInput) {
    this.clear(this.scopeProbes);
    if (!input.scope || !this.scopeGroup) return;
    const bnc = this.scene.getObjectByName("scopebnc")!;
    const jack = bnc.getWorldPosition(new THREE.Vector3());
    const { tip, gnd } = input.scope;
    if (!tip && !gnd) return;
    if (tip) {
      const t = holePos(tip).setY(0.05);
      const top = t.clone().add(new THREE.Vector3(0.3, 4, -1));
      this.scopeProbes.add(this.tube([jack, jack.clone().add(new THREE.Vector3(0, 1, 3)), top.clone().lerp(jack, 0.5).setY(top.y + 2), top], 0.13, 0x2a2a2e, 0.7));
      const dir = t.clone().sub(top).normalize();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 3.2, 12), new THREE.MeshStandardMaterial({ color: 0xffc700 }));
      handle.position.copy(top).addScaledVector(dir, 1.6);
      handle.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
      handle.userData.keepEmissive = true;
      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.2 }));
      hook.position.copy(t).addScaledVector(dir, -0.4);
      hook.quaternion.copy(handle.quaternion);
      this.scopeProbes.add(handle, hook);
      if (gnd) {
        const gp = holePos(gnd).setY(0.4);
        const from = top.clone().addScaledVector(dir, 2.4);
        this.scopeProbes.add(this.tube([from, from.clone().lerp(gp, 0.5).setY(2.2), gp.clone().setY(1), gp], 0.07, 0x111111, 0.6));
        const clip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.9), new THREE.MeshStandardMaterial({ color: 0x111111 }));
        clip.position.copy(gp).setY(0.7);
        this.scopeProbes.add(clip);
      }
    }
    this.scopeProbes.userData.action = "scope:away";
    this.scopeProbes.userData.label = "Sonde de l'oscilloscope : clique-la pour la ranger";
    if (!this.tools.includes(this.scopeProbes)) this.tools.push(this.scopeProbes);
  }

  private buildBattery() {
    const g = new THREE.Group();
    g.position.set(-26 - DX, FRONT_Y, -2);
    const body = new THREE.Mesh(new THREE.BoxGeometry(6, 4.6, 9), new THREE.MeshStandardMaterial({ color: 0x26262b, roughness: 0.5 }));
    body.position.y = 2.3;
    body.castShadow = true;
    g.add(body);
    const band = new THREE.Mesh(new THREE.BoxGeometry(6.05, 2, 5), new THREE.MeshStandardMaterial({ color: 0xffc700 }));
    band.position.set(0, 2.3, 0.5);
    band.name = "band9v";
    g.add(band);
    // Jaune sur le dessus noir de la pile (en noir, il ne se voyait pas).
    const nine = this.label("9V", 0, 0.5, 3, "#FFC700", [5.4, 8]);
    nine.name = "label9v";
    nine.position.y = 4.62;
    g.add(nine);
    // Interrupteur : clic = marche / arrêt.
    const sw = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.8, 2.2), new THREE.MeshStandardMaterial({ color: 0x111111 }));
    const knob = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.6), new THREE.MeshStandardMaterial({ color: 0xe8e8e8 }));
    knob.name = "knob";
    knob.position.set(-0.7, 0.6, 0);
    sw.add(base, knob);
    sw.position.set(0, 4.9, -3);
    g.add(this.tool(sw, "power", "Interrupteur de la pile : clique pour mettre sous tension ou couper", false));
    this.powerLed = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshStandardMaterial({ color: 0x331111 }));
    this.powerLed.userData.keepEmissive = true;
    this.powerLed.position.set(2.2, 4.9, -3);
    g.add(this.powerLed);
    this.scene.add(g);
    // Bornier à vis et fils de la pile, déjà raccordés aux rails du haut.
    const tbx = -(COLS + 6) / 2 * P;
    const tb = new THREE.Mesh(new THREE.BoxGeometry(2, 1.6, 3.2), new THREE.MeshStandardMaterial({ color: 0x2f7d4a }));
    tb.position.set(tbx, 0.1, -8.5);
    tb.castShadow = true;
    this.scene.add(tb);
    for (const [z, color] of [[-9.2, 0xd8322a], [-7.8, 0x111111]] as const) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 16), new THREE.MeshStandardMaterial({ color: 0xbfc3c8, metalness: 0.8, roughness: 0.3 }));
      screw.position.set(tbx, 0.95, z);
      this.scene.add(screw);
      const start = new THREE.Vector3(-26 - DX + (z < -8.5 ? -1 : 1), 3.4, -6.4);
      const end = new THREE.Vector3(tbx, 0.5, z);
      this.scene.add(this.tube([start, start.clone().add(new THREE.Vector3(0, 0.5, -2)), new THREE.Vector3(tbx - 3, 1.5, z), end], 0.18, color));
      const rail = holePos(`${z < -8.5 ? "T+" : "T-"}:1`);
      this.scene.add(this.tube([end.clone().setY(0.4), new THREE.Vector3((end.x + rail.x) / 2, 0.7, z), rail.clone().setY(0.2), rail.clone().setY(-0.2)], 0.07, 0xc8ccd2, 0.3));
    }
  }

  private buildMeter() {
    const g = new THREE.Group();
    g.name = "meter";
    g.position.set(27 + DX, FRONT_Y, 0);
    g.rotation.y = -0.25;
    const body = new THREE.Mesh(new THREE.BoxGeometry(10, 2.2, 16), new THREE.MeshStandardMaterial({ color: 0xffc700, roughness: 0.6 }));
    body.position.y = 1.1;
    body.castShadow = true;
    body.userData.keepEmissive = true;
    g.add(body);
    const face = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.2, 14.4), new THREE.MeshStandardMaterial({ color: 0x2a2a2e }));
    face.position.y = 2.25;
    g.add(face);
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.4));
    lcd.name = "lcd";
    lcd.rotation.x = -Math.PI / 2;
    lcd.position.set(0, 2.37, -4.4);
    g.add(lcd);
    // Sélecteur : quatre positions cliquables autour du bouton.
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.6, 32), new THREE.MeshStandardMaterial({ color: 0x111114 }));
    dial.position.set(0, 2.6, 1.6);
    g.add(dial);
    const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 1.4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    ptr.name = "dialptr";
    ptr.position.set(0, 2.95, 1.6);
    g.add(ptr);
    const modes: [string, string, number, number, string][] = [
      ["mode:V", "V⎓", -2.9, -0.4, "Multimètre en voltmètre (V continu)"],
      ["mode:A", "mA", 2.9, -0.4, "Multimètre en ampèremètre (mA) : à brancher en série"],
      ["mode:ohm", "Ω", -2.9, 3.6, "Multimètre en ohmmètre : hors tension"],
      ["mode:beep", "BIP", 2.9, 3.6, "Test de continuité : bipe si c'est relié"],
    ];
    for (const [action, text, x, z, label] of modes) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 1.6), new THREE.MeshStandardMaterial({ color: 0x3a3a40 }));
      pad.position.set(x, 2.45, z);
      pad.name = action;
      const t = this.label(text, 0, 0, 1.6, "#f2f2f2", [2.2, 1.4]);
      t.position.set(0, 0.17, 0);
      pad.add(t);
      g.add(this.tool(pad, action, label, false));
    }
    for (const [x, c] of [[-2.4, 0xd8322a], [0, 0x111111], [2.4, 0xd8322a]] as const) {
      const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.3, 16), new THREE.MeshStandardMaterial({ color: c }));
      jack.position.set(x, 2.4, 6.2);
      g.add(jack);
    }
    // Fusible de rechange, à côté de l'appareil.
    const fuse = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.4, 14), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.6, roughness: 0.1 }));
    glass.rotation.z = Math.PI / 2;
    const caps = [-1.2, 1.2].map((x) => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 14), new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.3 }));
      c.rotation.z = Math.PI / 2;
      c.position.x = x;
      return c;
    });
    fuse.add(glass, ...caps);
    fuse.position.set(7.5, 0.5, 6);
    fuse.name = "fuse";
    g.add(this.tool(fuse, "fuse", "Fusible de rechange du multimètre"));
    this.scene.add(g);
    // Sondes au repos : clic = prendre les sondes.
    const rest = new THREE.Group();
    for (const [dx, color] of [[0, 0xd8322a], [1.6, 0x111111]] as const) {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.32, 4, 12), new THREE.MeshStandardMaterial({ color }));
      h.rotation.z = Math.PI / 2;
      h.position.set(0, 0.4, dx);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.04, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.2 }));
      pin.rotation.z = Math.PI / 2;
      pin.position.set(-2.6, 0.4, dx);
      rest.add(h, pin);
    }
    rest.position.set(this.probeRest.x, FRONT_Y, this.probeRest.z);
    rest.name = "probes";
    this.scene.add(this.tool(rest, "tool:probe", "Sondes du multimètre : clique pour les prendre, puis clique deux points"));
  }

  /** Pince coupante : l'outil pour retirer une pièce. */
  private buildCutter() {
    const g = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0xaab0b8, metalness: 0.85, roughness: 0.35 });
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 6), new THREE.MeshStandardMaterial({ color: 0xc0533f, roughness: 0.7 }));
      h.position.set(s * 0.8, 0, 3);
      h.rotation.y = s * 0.12;
      h.castShadow = true;
      g.add(h);
    }
    const head = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.6, 4), steel);
    head.rotation.x = -Math.PI / 2;
    head.position.z = -1.1;
    head.castShadow = true;
    g.add(head);
    g.position.set(-20.3, FRONT_Y + 0.4, 15);
    g.rotation.y = 0.2;
    g.name = "cutter";
    this.scene.add(this.tool(g, "tool:remove", "Pince coupante : clique-la, puis clique une pièce pour la retirer"));
  }

  /** Les deux coins hauts du tableau blanc : la vue plaque recule jusqu'à les voir. */
  private tabTop() {
    const { x, z, w, h, tilt } = TAB3D;
    const y = FRONT_Y + 1.2 + h * Math.cos(tilt), zz = z - h * Math.sin(tilt);
    return [new THREE.Vector3(x - w / 2 - 0.6, y + 0.6, zz), new THREE.Vector3(x + w / 2 + 0.6, y + 0.6, zz)];
  }

  /**
   * Tableau blanc posé sur la table, derrière la plaque, penché vers le joueur : ses notes restent sous les yeux
   * pendant qu'il câble ; un clic l'ouvre en grand pour écrire.
   */
  private buildTableau() {
    const { x, z, w, h, tilt } = TAB3D;
    const g = new THREE.Group();
    g.name = "tableau";
    g.position.set(x, FRONT_Y, z);
    const alu = new THREE.MeshStandardMaterial({ color: 0xb9bcc2, metalness: 0.7, roughness: 0.35 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x26272b, roughness: 0.6 });
    // Le plateau, penché en arrière autour de son bord bas.
    const board = new THREE.Group();
    board.position.y = 1.2;
    board.rotation.x = -tilt;
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, h + 1.2, 0.5), alu);
    back.position.set(0, h / 2, -0.26);
    back.castShadow = true;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tabTex, toneMapped: false }));
    face.position.set(0, h / 2, 0.01);
    board.add(back, face);
    // Rebord à feutres, en bas, avec deux feutres.
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.5, 1.4), alu);
    ledge.position.set(0, 0.25, 0.6);
    board.add(ledge);
    for (const [dx, col] of [[-6, 0x1b1b1d], [-3.6, 0xd1302b]] as const) {
      const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.4, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }));
      pen.rotation.z = Math.PI / 2;
      pen.position.set(dx, 0.75, 0.6);
      board.add(pen);
    }
    g.add(board);
    // Pied : socle bas et deux béquilles derrière.
    const foot = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 1.2, 2.2), dark);
    foot.position.set(0, 0.6, 0.2);
    foot.castShadow = true;
    g.add(foot);
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, h * Math.sin(tilt) + 1), dark);
      leg.position.set(sx * (w / 2 - 1.5), 0.35, -(h * Math.sin(tilt)) / 2);
      g.add(leg);
    }
    // Nom sur le socle.
    const name = this.label("MON TABLEAU", 0, 1.15, 12, "#FFC700", [12, 1.1]);
    name.position.y = 1.22;
    g.add(name);
    this.scene.add(this.tool(g, "tableau", "Mon tableau : clique pour noter ton schéma, tes calculs, tes repères", false));
  }

  /** Redessine les notes du joueur sur le tableau blanc. */
  setNotes(strokes: Stroke[]) {
    const c = this.tabCanvas;
    const x = c.getContext("2d")!;
    drawTableau(x, strokes, c.width, c.height);
    if (!strokes.length) {
      x.fillStyle = "#9a9aa0";
      x.font = "600 60px sans-serif";
      x.textAlign = "center";
      x.fillText("Clique ici pour noter ton schéma,", c.width / 2, c.height / 2 - 24);
      x.fillText("tes calculs, tes repères…", c.width / 2, c.height / 2 + 56);
    }
    this.tabTex.needsUpdate = true;
  }

  /** Fiche de contrôle : consignes et contrôles, et le tampon « Valider ». */
  private buildSheet() {
    const g = new THREE.Group();
    g.position.set(-29, FRONT_Y + 0.2, 13);
    g.rotation.y = 0.18;
    const board = new THREE.Mesh(new THREE.BoxGeometry(11, 0.35, 14.5), new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 0.8 }));
    board.castShadow = true;
    g.add(board);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(10, 13.2), new THREE.MeshBasicMaterial({ map: this.sheetTex, toneMapped: false }));
    paper.rotation.x = -Math.PI / 2;
    paper.position.y = 0.2;
    g.add(paper);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(4, 0.6, 1), new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.3 }));
    clip.position.set(0, 0.4, -7);
    g.add(clip);
    g.name = "sheet";
    this.scene.add(this.tool(g, "sheet", "Fiche de contrôle : clique pour la lire de près", false));
    this.stamp = new THREE.Mesh(new THREE.BoxGeometry(6, 1, 2.2), new THREE.MeshStandardMaterial({ color: 0xffc700, emissive: 0xffc700, emissiveIntensity: 0 }));
    this.stamp.userData.keepEmissive = true;
    this.stamp.position.set(-28.5, FRONT_Y + 0.5, 23.2);
    this.stamp.rotation.y = 0.18;
    this.stamp.castShadow = true;
    const t = this.label("VALIDER", 0, 0, 5.4, "#0f0f10", [5.6, 1.9]);
    t.position.y = 0.51;
    this.stamp.add(t);
    this.stamp.name = "validate";
    this.scene.add(this.tool(this.stamp, "validate", "Tampon « Valider » : actif quand tous les contrôles sont verts", false));
  }

  private drawSheet(s: SceneInput["sheet"]) {
    const c = this.sheetCanvas;
    const x = c.getContext("2d")!;
    x.setTransform(2, 0, 0, 2, 0, 0); // dessinée en 600 × 792, stockée en double définition
    x.textAlign = "left";
    /** Pose la fiche à l'échelle k ; `draw` faux : on mesure seulement la hauteur. */
    const lay = (k: number, draw: boolean): number => {
      const f = (px: number, style = "") => { x.font = `${style} ${Math.round(px * k)}px sans-serif`.trim(); };
      const text = (t: string, left: number, y: number) => { if (draw) x.fillText(t, left, y); };
      const head = (t: string, y: number) => { f(19, "bold"); x.fillStyle = "#8a6a00"; text(t, 30, y); return y + 26 * k; };
      x.fillStyle = "#1a1a1c";
      f(40, "bold");
      let y = 30 + 50 * k;
      for (const line of wrap(x, s.title, 540)) { text(line, 30, y); y += 46 * k; }
      y += 6 * k;
      if (s.radio) {
        if (s.points) y = head("LA SITUATION", y + 6 * k);
        f(22, "italic");
        x.fillStyle = "#8a6a00";
        for (const line of wrap(x, s.radio, 540)) { text(line, 30, y); y += 28 * k; }
        y += 10 * k;
      }
      if (s.points) y = head("TA MISSION", y + 6 * k);
      f(24);
      x.fillStyle = "#444";
      for (const line of wrap(x, s.brief, 540)) { text(line, 30, y); y += 32 * k; }
      if (s.points) {
        y = head("POINTS À TRAITER", y + 16 * k);
        for (const [i, p] of s.points.entries()) {
          f(24, "bold"); x.fillStyle = "#8a6a00"; text(`${i + 1}.`, 30, y);
          f(24); x.fillStyle = "#333";
          const lines = wrap(x, p, 500);
          for (const [j, line] of lines.entries()) text(line, 64, y + j * 30 * k);
          y += 30 * k * lines.length + 8 * k;
        }
      }
      y += 20 * k;
      x.fillStyle = "#1a1a1c";
      f(26, "bold");
      text("CONTRÔLES", 30, y);
      y += 40 * k;
      f(26);
      for (const ch of s.checks) {
        const lines = wrap(x, ch.label, 490);
        x.fillStyle = ch.ok ? "#1f8a4c" : "#888";
        text(ch.ok ? "✔" : "☐", 30, y);
        x.fillStyle = ch.ok ? "#1f8a4c" : "#333";
        for (const [j, line] of lines.entries()) text(line, 70, y + j * 32 * k);
        y += 32 * k * lines.length + 12 * k;
      }
      return y;
    };
    const footer = s.lecons?.length ? `${s.footer} Leçons utiles : ${s.lecons.join(", ")}.` : s.footer;
    x.font = "22px sans-serif";
    const fl = wrap(x, footer, 540);
    const fy = Math.min(700, 776 - 28 * (fl.length - 1));
    let k = 1;
    while (k > 0.5 && lay(k, false) > fy - 10) k -= 0.04;
    x.fillStyle = "#f4f1e8";
    x.fillRect(0, 0, 600, 792);
    lay(k, true);
    x.fillStyle = "#555";
    x.font = "22px sans-serif";
    for (const [i, line] of fl.entries()) x.fillText(line, 30, fy + 28 * i);
    if (s.done !== null) {
      x.save();
      x.translate(400, 620);
      x.rotate(-0.25);
      x.strokeStyle = "#c0332a";
      x.lineWidth = 8;
      x.strokeRect(-150, -55, 300, 110);
      x.fillStyle = "#c0332a";
      x.font = "bold 44px sans-serif";
      x.textAlign = "center";
      x.fillText("VALIDÉ", 0, -2);
      x.font = "bold 36px sans-serif";
      x.fillText("★".repeat(s.done) + "☆".repeat(3 - s.done), 0, 40);
      x.restore();
    }
    this.sheetTex.needsUpdate = true;
  }

  /** Bac à composants : bobines de fil, résistances, LED. Reconstruit quand le contenu change. */
  private buildTray(tray: SceneInput["tray"]) {
    const key = JSON.stringify(tray);
    if (key === this.trayKey) return;
    this.trayKey = key;
    this.tools = this.tools.filter((t) => !this.trayGroup.children.includes(t));
    this.clear(this.trayGroup);
    const items = tray.leds.length + (tray.caps?.length ?? 0) + (tray.inductors?.length ?? 0) + (tray.zeners?.length ?? 0) + (tray.diodes ? 1 : 0) + (tray.transistors?.length ?? 0) + (tray.opamps?.length ?? 0) + (tray.extras?.length ?? 0);
    // Un grand bac (versus) : la 1re rangée suit les bobines de fil, les suivantes prennent toute la largeur,
    // avec un pas fixe pour que chaque étiquette reste lisible ; les résistances reculent d'autant.
    const PAS = 2.6, first = items <= 7 ? items : 7, wide = 12;
    const rows = items <= 10 ? (items > 7 ? 2 : 1) : 1 + Math.ceil((items - first) / wide);
    const deep = (rows - 1) * 4;
    const base = new THREE.Mesh(new THREE.BoxGeometry(34, 0.8, 11 + deep), new THREE.MeshStandardMaterial({ color: 0x2c2c31, roughness: 0.8 }));
    base.position.set(0, FRONT_Y + 0.4, 17.5 + deep / 2);
    base.receiveShadow = true;
    this.trayGroup.add(base);
    const y0 = FRONT_Y + 0.8;
    const back = deep;
    const small = items <= 10;
    const perSmall = items > 7 ? Math.ceil(items / 2) : items;
    const rowX = (i: number) => {
      if (small) return items <= 5 ? 4 + i * 2.4 : -2 + (i % perSmall) * Math.min(2.4, 18 / perSmall);
      return i < first ? -2 + i * PAS : -15.5 + ((i - first) % wide) * PAS;
    };
    const rowZ = (i: number) => (small ? (items > 7 && i >= perSmall ? 4 : 0) : i < first ? 0 : 4 * (1 + Math.floor((i - first) / wide)));
    // Bobines de fil.
    WIRE_COLORS.forEach(([c, name], i) => {
      const g = new THREE.Group();
      const spool = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.1, 24), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.2, 12), new THREE.MeshStandardMaterial({ color: 0xeeeeee }));
      g.add(spool, core);
      g.position.set(-15 + i * 2.6, y0 + 0.55, 14.6);
      g.children.forEach((m) => (m.castShadow = true));
      this.trayGroup.add(this.tool(g, `tool:wire:${c}`, `Fil ${name} : clique-le, puis clique deux trous`));
    });
    // LED, une par couleur disponible.
    tray.leds.forEach((col, i) => {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: LED_RGB[col], transparent: true, opacity: 0.85, roughness: 0.2 });
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.9, 20), mat);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat);
      dome.position.y = 0.45;
      const lead = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.3 });
      for (const [dx, len] of [[-0.2, 1.6], [0.2, 1.2]] as const) {
        const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 6), lead);
        l.position.set(dx, -0.45 - len / 2, 0);
        g.add(l);
      }
      g.add(cyl, dome);
      g.rotation.z = Math.PI / 2.4;
      g.position.set(rowX(i), y0 + 0.6, 14.6 + rowZ(i));
      this.trayGroup.add(this.tool(g, `tool:led:${col}`, `LED ${LEDS[col].name.toLowerCase()} : clique-la, puis l'anode (+) et la cathode`));
    });
    // Condensateurs et diodes, à la suite des LED.
    (tray.caps ?? []).forEach((f, i) => {
      const g = new THREE.Group();
      if (f >= 1e-6) {
        const k = Math.log10(f * 1e6);
        const r = Math.min(0.5 + k * 0.16, 1.0);
        const h = 1.2 + k * 0.4;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), new THREE.MeshStandardMaterial({ color: 0x1d3f8a, roughness: 0.45 }));
        body.position.y = h / 2;
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, h * 0.96, r * 0.7), new THREE.MeshStandardMaterial({ color: 0xcfd6e6 }));
        stripe.position.set(r - 0.03, h / 2, 0);
        g.add(body, stripe);
      } else {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.28, 24), new THREE.MeshStandardMaterial({ color: 0xd99a2b, roughness: 0.5 }));
        disc.rotation.x = Math.PI / 2;
        disc.position.y = 0.7;
        g.add(disc);
      }
      const k = tray.leds.length + i, x = rowX(k), dz = rowZ(k);
      g.position.set(x, y0, 14.2 + dz);
      g.children.forEach((m) => (m.castShadow = true));
      const tag = this.label(formatFarads(f).replace(" ", ""), x, 16.4 + dz, 1.9, "#f2f2f2");
      tag.position.y = y0 + 0.02;
      this.trayGroup.add(tag);
      this.trayGroup.add(this.tool(g, `tool:capacitor:${f}`, `Condensateur ${formatFarads(f)}${f >= 1e-6 ? " électrolytique : borne + d'abord, puis la borne − (bande claire)" : " céramique : clique-le, puis deux trous"}`));
    });
    (tray.inductors ?? []).forEach((h, i) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.4, 20), new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.7 }));
      core.position.y = 0.7;
      g.add(core);
      for (let k = 0; k < 5; k++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.1, 8, 20), new THREE.MeshStandardMaterial({ color: 0xc87533, metalness: 0.8, roughness: 0.3 }));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.2 + k * 0.25;
        g.add(ring);
      }
      const k = tray.leds.length + (tray.caps?.length ?? 0) + i, x = rowX(k), dz = rowZ(k);
      g.position.set(x, y0, 14.4 + dz);
      g.children.forEach((m) => (m.castShadow = true));
      const tag = this.label(formatHenries(h).replace(" ", ""), x, 16.4 + dz, 1.9, "#f2f2f2");
      tag.position.y = y0 + 0.02;
      this.trayGroup.add(tag);
      this.trayGroup.add(this.tool(g, `tool:inductor:${h}`, `Bobine ${formatHenries(h)} : clique-la, puis deux trous (pas de sens)`));
    });
    (tray.zeners ?? []).forEach((vz, i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.9, 6, 12), new THREE.MeshStandardMaterial({ color: 0xd9822b, roughness: 0.2, transparent: true, opacity: 0.85 }));
      body.rotation.z = Math.PI / 2;
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 14), new THREE.MeshStandardMaterial({ color: 0x111111 }));
      ring.rotation.z = Math.PI / 2;
      ring.position.x = 0.45;
      g.add(body, ring);
      g.rotation.y = Math.PI / 2;
      const k = tray.leds.length + (tray.caps?.length ?? 0) + (tray.inductors?.length ?? 0) + i, x = rowX(k), dz = rowZ(k);
      g.position.set(x, y0 + 0.4, 14.6 + dz);
      const tag = this.label(`Z${String(vz).replace(".", ",")}V`, x, 16.4 + dz, 2.2, "#f2f2f2");
      tag.position.y = y0 + 0.02;
      this.trayGroup.add(tag);
      this.trayGroup.add(this.tool(g, `tool:zener:${vz}`, `Zener ${String(vz).replace(".", ",")} V : clique l'anode, puis la cathode (bague noire)`));
    });
    if (tray.diodes) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.9, 6, 12), new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.4 }));
      body.rotation.z = Math.PI / 2;
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 14), new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.5 }));
      ring.rotation.z = Math.PI / 2;
      ring.position.x = 0.45;
      const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 6), new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.3 }));
      lead.rotation.z = Math.PI / 2;
      g.add(body, ring, lead);
      g.rotation.y = Math.PI / 2;
      const k = tray.leds.length + (tray.caps?.length ?? 0) + (tray.inductors?.length ?? 0) + (tray.zeners?.length ?? 0), x = rowX(k), dz = rowZ(k);
      g.position.set(x, y0 + 0.4, 14.6 + dz);
      const tag = this.label("1N4007", x, 16.4 + dz, 2.2, "#f2f2f2");
      tag.position.y = y0 + 0.02;
      this.trayGroup.add(tag);
      this.trayGroup.add(this.tool(g, "tool:diode", "Diode 1N4007 : clique l'anode, puis la cathode (bague grise)"));
    }
    // Transistors, à la suite.
    (tray.transistors ?? []).forEach((t, i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.3, 24, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.5, side: THREE.DoubleSide }));
      body.rotation.y = Math.PI / 2;
      body.position.y = 1.2;
      g.add(body);
      for (const dx of [-0.4, 0, 0.4]) {
        const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.3 }));
        lead.position.set(dx, 0.3, 0);
        g.add(lead);
      }
      const k = tray.leds.length + (tray.caps?.length ?? 0) + (tray.inductors?.length ?? 0) + (tray.zeners?.length ?? 0) + (tray.diodes ? 1 : 0) + i, x = rowX(k), dz = rowZ(k);
      g.position.set(x, y0, 14.6 + dz);
      const tag = this.label(Q3_TAG[t], x, 16.4 + dz, 2.2, "#f2f2f2");
      tag.position.y = y0 + 0.02;
      this.trayGroup.add(tag);
      this.trayGroup.add(this.tool(g, `tool:transistor:${t}`, isFetModel(t)
        ? `${Q3_NAME[t]} ${Q3_REF[t]}, face marquée vers toi : grille, drain, source de gauche à droite. Clique la grille, puis la source. Il tient des ampères, mais pas plus de 2 W sans radiateur.`
        : isFetQ(t)
        ? `${Q3_NAME[t]} (${Q3_REF[t]}), face plate vers toi : source, grille, drain de gauche à droite. Clique la source, puis le drain.`
        : isBjtModel(t)
          ? (() => { const o = BJT_PINS[t].split("").map((x) => PIN_WORD[x]); return `${Q3_NAME[t]} ${Q3_REF[t]}, ${t.startsWith("bd") ? "face marquée" : "face plate"} vers toi : ${o.join(", ")} de gauche à droite. Clique ${o[0] === "émetteur" ? "l'émetteur" : "le " + o[0]}, puis ${o[2] === "émetteur" ? "l'émetteur" : "le " + o[2]}.`; })()
          : `Transistor ${t.toUpperCase()} (${Q3_REF[t]}), face plate vers toi : émetteur, base, collecteur de gauche à droite. Clique l'émetteur, puis le collecteur.`));
    });
    // AOP en boîtier DIP-8, à la suite.
    (tray.opamps ?? []).forEach((t, i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, 1.1), new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.55 }));
      body.position.y = 0.6;
      g.add(body);
      for (const dz of [-0.6, 0.6]) for (const dx of [-0.45, -0.15, 0.15, 0.45]) {
        const lead = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.6, 0.06), new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.3 }));
        lead.position.set(dx, 0.3, dz);
        g.add(lead);
      }
      const k = tray.leds.length + (tray.caps?.length ?? 0) + (tray.inductors?.length ?? 0) + (tray.zeners?.length ?? 0) + (tray.diodes ? 1 : 0) + (tray.transistors?.length ?? 0) + i, x = rowX(k), dz = rowZ(k);
      g.position.set(x, y0, 14.6 + dz);
      const info = Q8_INFO[t];
      const tag = this.label(info.ref, x, 16.4 + dz, 2.2, info.vmax < 9 ? "#ff8a6a" : "#f2f2f2");
      tag.position.y = y0 + 0.02;
      this.trayGroup.add(tag);
      this.trayGroup.add(this.tool(g, `tool:opamp:${t}`, `${info.ref}, ${info.name} : clique le trou de la broche 1 sur la rangée e.`));
    });
    // Pièces spéciales, à la suite des AOP.
    const extra0 = tray.leds.length + (tray.caps?.length ?? 0) + (tray.inductors?.length ?? 0) + (tray.zeners?.length ?? 0) + (tray.diodes ? 1 : 0) + (tray.transistors?.length ?? 0) + (tray.opamps?.length ?? 0);
    (tray.extras ?? []).forEach((spec, i) => {
      const [kind, value] = spec.split(":");
      const g = new THREE.Group();
      const m = (geo: THREE.BufferGeometry, color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => { const x = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o })); x.castShadow = true; g.add(x); return x; };
      let tag = "", tip = "";
      const ohm = (v: string) => formatOhms(Number(v)).replace(" ", "");
      const amp = (v: number) => (v >= 1 ? `${String(v).replace(".", ",")}A` : `${Math.round(v * 1000)}mA`);
      if (kind === "pot") { m(new THREE.BoxGeometry(1.4, 0.7, 1.1), 0x2456a6).position.y = 0.35; m(new THREE.CylinderGeometry(0.4, 0.4, 0.25, 16), 0xf2f2f2).position.y = 0.8; tag = `P${ohm(value)}`; tip = `Potentiomètre ${formatOhms(Number(value))} : trois pattes sur une rangée ; clique la patte gauche, puis deux colonnes plus loin`; }
      else if (kind === "ctn") { const d = m(new THREE.SphereGeometry(0.45, 16, 12), 0x1f4a2c); d.scale.set(1, 1.2, 0.7); d.position.y = 0.6; tag = `CTN${ohm(value)}`; tip = `Thermistance CTN ${formatOhms(Number(value))} à 25 °C : sa résistance baisse quand elle chauffe`; }
      else if (kind === "ldr") { const d = m(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 20), 0xf0e8d8); d.position.y = 0.4; m(new THREE.BoxGeometry(0.7, 0.04, 0.08), 0xc65a1a).position.y = 0.54; tag = "LDR"; tip = "Photorésistance : environ 10 kΩ à la lumière de l'atelier, presque 1 MΩ dans le noir"; }
      else if (kind === "fusible") { const c = m(new THREE.CylinderGeometry(0.32, 0.32, 1.4, 14), 0xdfe8ee, { transparent: true, opacity: 0.4 }); c.rotation.z = Math.PI / 2; c.position.y = 0.4; tag = `F${amp(Number(value))}`; tip = `Fusible ${amp(Number(value))} : il fond si le courant dépasse son calibre`; }
      else if (kind === "inter") { m(new THREE.BoxGeometry(1.4, 0.6, 0.8), 0x161618).position.y = 0.3; m(new THREE.BoxGeometry(0.4, 0.35, 0.35), 0xffc700).position.set(-0.3, 0.75, 0); tag = "INTER"; tip = "Interrupteur à glissière : deux pattes ; posé, clique-le mains libres pour l'ouvrir ou le fermer"; }
      else if (kind === "inverseur") { m(new THREE.BoxGeometry(1.8, 0.6, 0.8), 0x161618).position.y = 0.3; m(new THREE.BoxGeometry(0.4, 0.35, 0.35), 0xffc700).position.set(-0.4, 0.75, 0); tag = "INV"; tip = "Inverseur à glissière : trois pattes sur une rangée, le commun au milieu ; clique la patte gauche, puis deux colonnes plus loin"; }
      else if (kind === "lampe") { m(new THREE.CylinderGeometry(0.4, 0.4, 0.5, 14), 0xb8b8be, { metalness: 0.8 }).position.y = 0.25; m(new THREE.SphereGeometry(0.6, 16, 12), 0xfff4cc, { transparent: true, opacity: 0.6 }).position.y = 1; tag = `${value || 6}V`; tip = `Ampoule ${value || 6} V 0,1 A : pas de sens ; elle claque 40 % au-delà de sa tension`; }
      else if (kind === "moteur") { const c = m(new THREE.CylinderGeometry(0.55, 0.55, 1.4, 16), 0xb8b8be, { metalness: 0.8 }); c.rotation.z = Math.PI / 2; c.position.y = 0.55; m(new THREE.BoxGeometry(0.1, 1.2, 0.25), 0xffc700).position.set(0.9, 0.55, 0); tag = "MOT"; tip = "Moteur 3-6 V, 15 Ω : le sens du courant choisit le sens de rotation"; }
      else if (kind === "buzzer") { m(new THREE.CylinderGeometry(0.75, 0.75, 0.8, 20), 0x121214).position.y = 0.4; tag = "BUZZ"; tip = "Buzzer actif : patte longue au +, il sonne dès 3 V"; }
      else if (kind === "ecouteur") { m(new THREE.SphereGeometry(0.6, 16, 12), 0x1c1c1f).position.y = 0.6; tag = `HP${ohm(value)}`; tip = `${Number(value) <= 16 ? "Haut-parleur" : "Écouteur"} ${formatOhms(Number(value))}`; }
      else if (kind === "relais") { m(new THREE.BoxGeometry(1.5, 1.2, 1.3), 0x1c1c20, { transparent: true, opacity: 0.8 }).position.y = 0.6; m(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 12), 0xb8692a, { metalness: 0.5 }).position.set(-0.3, 0.6, 0); tag = `K${value}V`; tip = `Relais ${value} V : bobine à gauche, contact COM et NO à droite. Il colle à 70 % de sa tension nominale ; clique un trou de la rangée e`; }
      else if (kind === "schottky") { const c = m(new THREE.CapsuleGeometry(0.3, 0.9, 6, 12), 0x23262e); c.rotation.z = Math.PI / 2; c.position.y = 0.4; const r = m(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 14), 0xf2f2f2); r.rotation.z = Math.PI / 2; r.position.set(0.45, 0.4, 0); tag = "1N5819"; tip = "Diode Schottky 1N5819 : seuil 0,3 V ; clique l'anode, puis la cathode (bague claire)"; }
      const k = extra0 + i, x = rowX(k), dz = rowZ(k);
      g.position.set(x, y0, 14.6 + dz);
      const t = this.label(tag, x, 16.4 + dz, 2.2, "#f2f2f2");
      t.position.y = y0 + 0.02;
      this.trayGroup.add(t);
      this.trayGroup.add(this.tool(g, `tool:${spec}`, tip));
    });
    // Résistances, couchées, étiquetées.
    const n = tray.resistors.length;
    const step = Math.min(2.6, 31 / Math.max(n, 1));
    tray.resistors.forEach((ohms, i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.4, 6, 12), new THREE.MeshStandardMaterial({ color: 0xd8c3a0, roughness: 0.6 }));
      body.rotation.z = Math.PI / 2;
      g.add(body);
      colorBands(ohms).forEach((c, k) => {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.12, 14), new THREE.MeshStandardMaterial({ color: c }));
        band.rotation.z = Math.PI / 2;
        band.position.x = -0.6 + k * 0.36 + (k === 3 ? 0.18 : 0);
        g.add(band);
      });
      const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 6), new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.3 }));
      lead.rotation.z = Math.PI / 2;
      g.add(lead);
      g.rotation.y = Math.PI / 2;
      g.position.set(-15.5 + step / 2 + i * step, y0 + 0.4, 19.3 + back);
      if (!tray.hideValues) {
        const tag = this.label(formatOhms(ohms).replace(" ", ""), g.position.x, 21.6 + back, Math.min(2.4, step * 0.95), "#f2f2f2");
        tag.position.y = y0 + 0.02;
        this.trayGroup.add(tag);
      }
      this.trayGroup.add(this.tool(g, `tool:resistor:${ohms}`, tray.hideValues ? "Résistance sans étiquette : lis ses anneaux, puis clique les deux trous" : `Résistance ${formatOhms(ohms)} : clique-la, puis clique les deux trous`));
    });
    // Chaque objet du bac soudé en un seul maillage : ~200 appels de dessin en moins.
    for (const c of this.trayGroup.children) if (c instanceof THREE.Group) mergeGroup(c);
  }

  // ——— Mise à jour ———
  /** Le mode versus : construit l'établi d'en face (une fois), puis suit la plaque de l'adversaire. */
  setOpponent(o: OppInput | null) {
    if (!o) {
      if (this.tablette) { this.scene.remove(this.tablette); this.tools = this.tools.filter((t) => t !== this.tablette); this.tablette = null; this.oppRT?.dispose(); this.oppRT = null; }
      if (this.opp) { this.clear(this.opp.parts); disposeCharacter(this.opp.char); this.scene.remove(this.opp.root); this.opp = null; this.scene.fog = new THREE.Fog(this.bg, 110, 200); this.view(this.current); }
      return;
    }
    if (!this.opp) {
      const { root, parts } = buildPoste(o.setup);
      root.position.set(0, 0, OPP_Z);
      root.rotation.y = Math.PI;
      const char = buildCharacter(o.look, o.name, o.sub);
      char.root.scale.setScalar(CHAR_SCALE);
      root.add(char.root);
      this.scene.add(root);
      // Son mur, derrière lui, face à toi : son décor, ses certificats, ses badges et ses étoiles.
      const theirs = root.getObjectByName("decor-wall");
      if (theirs && o.trophees) {
        const tr = buildTrophees(o.trophees);
        tr.position.set(0, 40, 4);
        theirs.add(tr);
      }
      // Son poste ne bouge pas : table, pieds, tapis, plaque et mur soudés en un bloc (lui et ses pièces à part).
      mergeGroup(root, [char.root, parts]);
      this.scene.fog = new THREE.Fog(this.bg, 220, 420);
      this.opp = { root, parts, char, key: "", input: o };
      this.buildTablette(o.name);
      this.oppCam.position.set(0, 40, OPP_Z + 84);
      this.oppCam.lookAt(0, 22, OPP_Z - 30);
      if (this.scopeGroup) this.placeScope(this.scopeGroup);
      this.view(this.current);
    }
    this.opp.input = o;
    const key = JSON.stringify([o.parts.map((p) => p.id), o.power, Object.entries(o.sim.parts).map(([id, x]) => [id, !!x.lit])]);
    if (key !== this.opp.key && this.input) {
      this.opp.key = key;
      this.rebuildParts({ ...this.input, parts: o.parts, sim: o.sim, power: o.power }, this.opp.parts, false);
    }
  }

  /** Le décor du fond : derrière la plaque en temps normal, derrière le joueur en vue « Mon poste » (la caméra lui fait face). */
  private placeWall() {
    const w = this.deco?.wall;
    if (!w) return;
    // En versus, ton mur passe derrière toi (l'adversaire a le sien en face) : on le voit en vue « Mon poste ».
    const poste = this.current === "poste" || !!this.opp;
    // Derrière toi, il est reculé (92 au lieu de 78) : en dézoomant, la caméra ne le frôle plus.
    w.position.set(0, -2, poste ? 92 : -78);
    w.rotation.y = poste ? Math.PI : 0;
    if (!this.opp) this.scene.fog = new THREE.Fog(this.bg, poste ? 170 : 110, poste ? 330 : 200);
  }

  /** La caméra ne traverse jamais le mur du décor : en dézoomant ou en tournant, elle s'arrête un peu devant. */
  private keepBeforeWall() {
    const w = this.deco?.wall;
    if (!w) return;
    const side = Math.sign(w.position.z), lim = Math.abs(w.position.z) - 6;
    const p = this.camera.position, t = this.controls.target;
    const out = p.z * side - lim, dz = (p.z - t.z) * side;
    if (out <= 0 || dz <= 0) return;
    p.sub(t).multiplyScalar((lim - t.z * side) / dz).add(t);
  }

  /** Accroche au mur du fond tes certificats et tes badges. */
  setTrophees(t: Trophees) {
    const key = JSON.stringify(t);
    if (this.troph?.key === key) return;
    this.troph?.group.removeFromParent();
    const group = buildTrophees(t);
    group.position.set(0, 40, 4);
    this.troph = { group, key };
    this.deco?.wall?.add(group);
  }

  /** Assoit le personnage du joueur à son poste, habillé comme en boutique. */
  setLook(look: Look) {
    const key = JSON.stringify(look);
    if (this.me?.key === key) return;
    if (this.me) disposeCharacter(this.me.char);
    const char = buildCharacter(look, "", "");
    char.tag.visible = false;
    char.root.scale.setScalar(CHAR_SCALE);
    char.root.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });
    char.root.visible = this.current === "poste";
    this.scene.add(char.root);
    this.me = { char, key };
  }

  /** Habille le poste du joueur : table, tapis et breadboard. */
  setSetup(setup: Setup) {
    const key = JSON.stringify(setup);
    if (key === this.deco.key) return;
    this.deco.key = key;
    const d = this.deco;
    d.wood.material = tableMaterial(setup.table);
    d.mat.material = tapisMaterial(setup.tapis);
    d.grid.visible = tapisGrid(setup.tapis);
    (d.grid.material as THREE.LineBasicMaterial).color.set(tapisGridColor(setup.tapis));
    const pl = plaqueLook(setup.plaque);
    d.body.material = new THREE.MeshStandardMaterial({ color: pl.body, ...pl.params });
    d.groove.material = new THREE.MeshStandardMaterial({ color: pl.groove });
    this.holeBase = new THREE.Color(pl.hole);
    this.holeIds.forEach((id, i) => { if (!this.highlighted.includes(id)) this.holes.setColorAt(i, this.holeBase); });
    if (this.holes.instanceColor) this.holes.instanceColor.needsUpdate = true;
    this.paintHoles();
    if (!d.wall) {
      d.wall = buildDecor();
      this.scene.add(d.wall);
    }
    this.bg = DECOR_BG;
    this.scene.background = new THREE.Color(this.bg);
    this.scene.fog = this.opp ? new THREE.Fog(this.bg, 220, 420) : new THREE.Fog(this.bg, 110, 200);
    if (this.troph) d.wall.add(this.troph.group);
    this.placeWall();
  }

  update(input: SceneInput) {
    this.input = input;
    this.buildTray(input.tray);
    this.paintHoles();
    this.drawLcd(input.lcd);
    this.drawSheet(input.sheet);
    this.rebuildParts(input);
    this.rebuildProbes(input);
    if (input.scope !== undefined && input.scope !== null && !this.scopeGroup) this.buildScope();
    this.rebuildScopeProbes(input);
    this.setGen(input.gen, input.genAt);
    this.built = true;
    this.select(input.tool);
    this.drawPreview();
    const knob = this.scene.getObjectByName("knob")!;
    knob.position.x = input.power ? 0.7 : -0.7;
    (this.powerLed.material as THREE.MeshStandardMaterial).emissive.setHex(input.power ? 0x33ff55 : 0x000000);
    for (const m of ["mode:V", "mode:A", "mode:ohm", "mode:beep"]) {
      const pad = this.scene.getObjectByName(m) as THREE.Mesh;
      (pad.material as THREE.MeshStandardMaterial).color.setHex(m === `mode:${input.mode}` ? 0xffc700 : 0x3a3a40);
    }
    const ptr = this.scene.getObjectByName("dialptr")!;
    ptr.rotation.y = { V: 0.9, A: -0.9, ohm: 2.3, beep: -2.3 }[input.mode] ?? 0;
    const fuse = this.scene.getObjectByName("fuse")!;
    fuse.visible = !input.fuse;
  }

  /** Met en valeur l'outil en main : il brille et un anneau jaune l'entoure. */
  private select(action: string) {
    const o = action ? this.tools.find((t) => t.userData.action === action) ?? null : null;
    if (o === this.selected) return;
    const glow = (obj: THREE.Object3D | null, hex: number) => obj?.traverse((m) => {
      if (m instanceof THREE.Mesh && "emissive" in m.material && !m.userData.keepEmissive) m.material.emissive.setHex(hex);
    });
    glow(this.selected, 0x000000);
    this.selected = o;
    glow(o, 0x5a4600);
    this.selRing.visible = !!o && o.visible && o !== this.scopeGroup;
  }

  /** Aperçu du fil ou du composant entre le premier trou choisi et le trou survolé. */
  private drawPreview() {
    this.clear(this.previewGroup);
    const inp = this.input;
    // AOP en main : fantôme du boîtier là où il se poserait.
    if ((inp?.tool.startsWith("tool:opamp:") || inp?.tool.startsWith("tool:relais:")) && this.hovered) {
      const ok = !canPlaceOpamp({ parts: inp.parts, power: false, volts: 9, supply: true }, this.hovered);
      const col = parseHole(this.hovered)?.col ?? 1;
      if (parseHole(this.hovered)?.row !== "e" && parseHole(this.hovered)?.row !== "f") return;
      const x0 = holePos(`e${col}`).x, x1 = holePos(`e${Math.min(col + 3, COLS)}`).x;
      const tall = inp.tool.startsWith("tool:relais:");
      const ghost = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + P * 0.9, tall ? 2.2 : 0.75, tall ? 2.6 : 1.5), new THREE.MeshStandardMaterial({ color: ok ? 0xffc700 : 0xff5a4a, transparent: true, opacity: 0.4, depthWrite: false }));
      ghost.position.set((x0 + x1) / 2, tall ? 1.5 : 0.82, 0);
      this.previewGroup.add(ghost);
      return;
    }
    if (!inp?.pending || !this.hovered || this.hovered === inp.pending) return;
    const [, kind, value] = inp.tool.split(":");
    if (!["wire", "resistor", "led", "capacitor", "inductor", "diode", "zener", "transistor", "pot", "ctn", "ldr", "fusible", "buzzer", "ecouteur", "schottky", "inter", "inverseur", "lampe", "moteur"].includes(kind)) return;
    const a = holePos(inp.pending);
    const b = holePos(this.hovered);
    const same = kind !== "wire" && stripOf(inp.pending) === stripOf(this.hovered);
    const h = Math.min(0.6 + a.distanceTo(b) * 0.12, 2.4);
    const pts = [a.clone().setY(0.2), a.clone().lerp(b, 0.25).setY(h), a.clone().lerp(b, 0.75).setY(h), b.clone().setY(0.2)];
    const color = same ? "#ff5a4a" : kind === "wire" ? value : "#ffc700";
    const m = this.tube(pts, kind === "wire" ? 0.16 : 0.1, color, 0.6);
    const mt = m.material as THREE.MeshStandardMaterial;
    mt.transparent = true;
    mt.opacity = 0.55;
    mt.depthWrite = false;
    m.castShadow = false;
    this.previewGroup.add(m);
  }

  private rebuildProbes(input: SceneInput) {
    this.clear(this.probesGroup);
    const rest = this.scene.getObjectByName("probes")!;
    const out = !!(input.red || input.black || input.tool === "tool:probe");
    rest.visible = !out;
    if (!out) return;
    const meter = this.scene.getObjectByName("meter")!;
    const jacks: [HoleId | null, number, number, THREE.Vector3][] = [
      [input.red, 0xd8322a, 2.4, this.probeRest.clone().add(new THREE.Vector3(-2, 0, -1))],
      [input.black, 0x111111, 0, this.probeRest.clone().add(new THREE.Vector3(0, 0, 1))],
    ];
    for (const [hole, color, jx, restPos] of jacks) {
      const jack = meter.localToWorld(new THREE.Vector3(jx, 2.5, 6.2));
      const tip = hole ? holePos(hole).setY(0.05) : restPos.clone().setY(FRONT_Y + 0.2);
      const handleTop = tip.clone().add(new THREE.Vector3(hole ? 0.4 : 3, hole ? 4 : 0.4, hole ? 1.2 : 0));
      const pts = [jack, jack.clone().add(new THREE.Vector3(0, 1, 2)), handleTop.clone().lerp(jack, 0.5).setY(Math.max(handleTop.y, 1) + 2), handleTop];
      this.probesGroup.add(this.tube(pts, 0.14, color, 0.7));
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 3.4, 12), new THREE.MeshStandardMaterial({ color }));
      const dir = tip.clone().sub(handleTop).normalize();
      handle.position.copy(handleTop).addScaledVector(dir, 1.7);
      handle.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
      handle.castShadow = true;
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.04, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.2 }));
      pin.position.copy(tip).addScaledVector(dir, -0.4);
      pin.quaternion.copy(handle.quaternion);
      this.probesGroup.add(handle, pin);
    }
    // Clic sur une sonde posée = ranger les sondes.
    this.probesGroup.userData.action = "probes:away";
    this.probesGroup.userData.label = "Sondes : clique-les pour les ranger";
    if (!this.tools.includes(this.probesGroup)) this.tools.push(this.probesGroup);
  }
}

function wrap(x: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    const t = line ? `${line} ${w}` : w;
    if (x.measureText(t).width > width && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}
