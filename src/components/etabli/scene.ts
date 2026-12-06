/**
 * La scène 3D de l'établi : table, tapis, breadboard, pile, multimètre, pièces et sondes.
 * Classe impérative pilotée par le composant React ; aucune logique électrique ici.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { COLS, ROWS, RAILS, allHoles, holesOfStrip, parseHole, stripOf, type BoardState, type HoleId, type Part } from "@/engine/breadboard";
import { colorBands } from "@/engine/e12";
import type { LedColor } from "@/engine/leds";

const LED_RGB: Record<LedColor, number> = { rouge: 0xff2a1a, jaune: 0xffc400, vert: 0x22dd44, bleu: 0x2a6bff, blanc: 0xf4f4ff };
const P = 1; // pas des trous (2,54 mm réels)
const RAIL_Z: Record<string, number> = { "T+": -9, "T-": -8, "B-": 8, "B+": 9 };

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
  supply: boolean;
  red: HoleId | null;
  black: HoleId | null;
  pending: HoleId | null;
  lcd: string;
  /** Avancement du sertissage, pour la vue rapprochée. */
  crimp: { stripMm: number | null; twisted: boolean; ferrule: boolean; crimped: boolean; leads: number };
}

export interface SceneEvents {
  hover: (h: HoleId | null) => void;
  clickHole: (h: HoleId) => void;
  clickPart: (id: string) => void;
  togglePower: () => void;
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
  private supplyGroup = new THREE.Group();
  private crimpGroup = new THREE.Group();
  private lcdCanvas = document.createElement("canvas");
  private lcdTex: THREE.CanvasTexture;
  private powerLed: THREE.Mesh;
  private ray = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private hovered: HoleId | null = null;
  private highlighted: HoleId[] = [];
  private input: SceneInput | null = null;
  private frame = 0;
  private camGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private down = { x: 0, y: 0 };
  private disposed = false;
  private clickables: THREE.Object3D[] = [];

  constructor(private host: HTMLElement, private ev: SceneEvents) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(this.renderer.domElement);
    (this.renderer.domElement as HTMLCanvasElement & { etabli?: EtabliScene }).etabli = this;

    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
    this.camera.position.set(0, 34, 30);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0, 1);
    this.controls.enableDamping = true;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 160;

    this.scene.background = new THREE.Color(0x0f0f10);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.5;
    this.scene.fog = new THREE.Fog(0x0f0f10, 90, 180);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x303034, 1.4));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(-20, 40, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 35, bottom: -35 });
    this.scene.add(sun);

    this.buildTable();
    this.holeIds = allHoles();
    this.holes = this.buildBoard();
    this.buildMeter();
    this.lcdTex = new THREE.CanvasTexture(this.lcdCanvas);
    (this.scene.getObjectByName("lcd") as THREE.Mesh).material = new THREE.MeshBasicMaterial({ map: this.lcdTex });
    this.powerLed = this.buildBattery();
    this.buildTools();
    this.scene.add(this.partsGroup, this.probesGroup, this.supplyGroup, this.crimpGroup);

    const el = this.renderer.domElement;
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("pointerup", this.onUp);
    el.addEventListener("pointerleave", () => this.setHover(null));
    new ResizeObserver(() => this.resize()).observe(host);
    this.resize();
    this.loop();
  }

  /** Position à l'écran d'un trou, en pixels du canevas (sert aux tests de bout en bout). */
  project(h: HoleId): { x: number; y: number } {
    const v = holePos(h).project(this.camera);
    const el = this.renderer.domElement;
    return { x: ((v.x + 1) / 2) * el.clientWidth, y: ((1 - v.y) / 2) * el.clientHeight };
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  /** Vues prédéfinies. */
  view(name: "board" | "crimp") {
    this.current = name;
    if (name === "crimp") {
      this.camGoal = { pos: new THREE.Vector3(-22, 14, 27), target: new THREE.Vector3(-24, 0, 14) };
      return;
    }
    // Recul calculé pour voir la pile, la breadboard et le multimètre, quelle que soit la largeur.
    const halfW = 21;
    const fov = (this.camera.fov * Math.PI) / 180;
    const dist = Math.max(halfW / Math.tan(fov / 2) / Math.max(this.camera.aspect, 0.4), 26);
    const dir = new THREE.Vector3(0, 0.88, 0.48).normalize();
    this.camGoal = { pos: dir.multiplyScalar(dist).add(new THREE.Vector3(0, 0, 2)), target: new THREE.Vector3(0, 0, 2) };
  }
  private current: "board" | "crimp" = "board";

  /** Rapproche (f < 1) ou éloigne (f > 1) la caméra de sa cible. */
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

  private loop = () => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.loop);
    if (this.camGoal) {
      this.camera.position.lerp(this.camGoal.pos, 0.12);
      this.controls.target.lerp(this.camGoal.target, 0.12);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.05) this.camGoal = null;
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  // ——— Interaction ———
  private pick(e: PointerEvent) {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.mouse, this.camera);
    const hits = this.ray.intersectObjects([this.holes, ...this.clickables], true);
    for (const h of hits) {
      if (h.object === this.holes && h.instanceId !== undefined) return { hole: this.holeIds[h.instanceId] };
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.partId && !o.userData.power) o = o.parent;
      if (o?.userData.partId) return { part: o.userData.partId as string };
      if (o?.userData.power) return { power: true };
    }
    // Sinon, le trou le plus proche du point visé sur le plateau (tolérance d'un demi-pas).
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const pt = this.ray.ray.intersectPlane(plane, new THREE.Vector3());
    if (pt) {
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
    this.setHover(p.hole ?? null);
    this.renderer.domElement.style.cursor = p.hole || p.part || p.power ? "pointer" : "grab";
  };
  private onDown = (e: PointerEvent) => { this.down = { x: e.clientX, y: e.clientY }; };
  private onUp = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 5) return; // c'était une rotation
    const p = this.pick(e);
    if (p.power) this.ev.togglePower();
    else if (p.part) this.ev.clickPart(p.part);
    else if (p.hole) this.ev.clickHole(p.hole);
  };

  private setHover(h: HoleId | null) {
    if (h === this.hovered) return;
    this.hovered = h;
    this.ev.hover(h);
    this.paintHoles();
  }

  private paintHoles() {
    const base = new THREE.Color(0x1b1b1e);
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

  // ——— Décor ———
  private buildTable() {
    const wood = new THREE.Mesh(new THREE.BoxGeometry(150, 2, 90), new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.85 }));
    wood.position.y = -2.6;
    wood.receiveShadow = true;
    this.scene.add(wood);
    const mat = new THREE.Mesh(new THREE.BoxGeometry(84, 0.3, 46), new THREE.MeshStandardMaterial({ color: 0x24303a, roughness: 0.95 }));
    mat.position.set(0, -1.45, 4);
    mat.receiveShadow = true;
    this.scene.add(mat);
    // Grille du tapis antistatique.
    const grid = new THREE.GridHelper(44, 22, 0x3a4a58, 0x2e3c48);
    grid.scale.set(84 / 44, 1, 46 / 44);
    grid.position.set(0, -1.28, 4);
    this.scene.add(grid);
  }

  private buildBoard(): THREE.InstancedMesh {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(COLS * P + 2, 1.3, 21), new THREE.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.6 }));
    body.position.y = -0.65;
    body.castShadow = body.receiveShadow = true;
    g.add(body);
    const groove = new THREE.Mesh(new THREE.BoxGeometry(COLS * P + 1, 0.05, 0.8), new THREE.MeshStandardMaterial({ color: 0xd9d6cc }));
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
    const c = new THREE.Color(0x1b1b1e);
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

  private label(text: string, x: number, z: number, size: number, color = "#666") {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 64;
    const ctx = cv.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.font = "bold 44px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 32, 34);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
    s.rotation.x = -Math.PI / 2;
    s.position.set(x, 0.02, z);
    return s;
  }

  private buildBattery(): THREE.Mesh {
    const g = new THREE.Group();
    g.position.set(-26, -1.3, -2);
    const body = new THREE.Mesh(new THREE.BoxGeometry(6, 4.6, 9), new THREE.MeshStandardMaterial({ color: 0x26262b, roughness: 0.5 }));
    body.position.y = 2.3;
    body.castShadow = true;
    g.add(body);
    const band = new THREE.Mesh(new THREE.BoxGeometry(6.05, 2, 5), new THREE.MeshStandardMaterial({ color: 0xffc700 }));
    band.position.set(0, 2.3, 0.5);
    g.add(band);
    const nine = this.label("9V", 0, 0.5, 3, "#0f0f10");
    nine.position.y = 4.62;
    g.add(nine);
    // Interrupteur cliquable.
    const sw = new THREE.Group();
    sw.userData.power = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(3, 0.8, 2), new THREE.MeshStandardMaterial({ color: 0x111 }));
    const knob = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 1.4), new THREE.MeshStandardMaterial({ color: 0xe8e8e8 }));
    knob.name = "knob";
    knob.position.set(-0.6, 0.6, 0);
    sw.add(base, knob);
    sw.position.set(0, 4.9, -3);
    g.add(sw);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), new THREE.MeshStandardMaterial({ color: 0x331111, emissive: 0x000000 }));
    led.position.set(1.8, 4.9, -3);
    g.add(led);
    this.clickables.push(sw);
    this.scene.add(g);
    // Bornier à vis au bout des rails du haut.
    const tb = new THREE.Mesh(new THREE.BoxGeometry(2, 1.6, 3.2), new THREE.MeshStandardMaterial({ color: 0x2f7d4a }));
    tb.position.set(-(COLS + 6) / 2 * P, 0.1, -8.5);
    tb.castShadow = true;
    this.scene.add(tb);
    for (const z of [-9.2, -7.8]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 16), new THREE.MeshStandardMaterial({ color: 0xbfc3c8, metalness: 0.8, roughness: 0.3 }));
      screw.position.set(-(COLS + 6) / 2 * P, 0.95, z);
      this.scene.add(screw);
    }
    return led;
  }

  private buildMeter() {
    const g = new THREE.Group();
    g.position.set(27, -1.3, 0);
    g.rotation.y = -0.25;
    const body = new THREE.Mesh(new THREE.BoxGeometry(9, 2.2, 15), new THREE.MeshStandardMaterial({ color: 0xffc700, roughness: 0.6 }));
    body.position.y = 1.1;
    body.castShadow = true;
    g.add(body);
    const face = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.2, 13.4), new THREE.MeshStandardMaterial({ color: 0x2a2a2e }));
    face.position.y = 2.25;
    g.add(face);
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2));
    lcd.name = "lcd";
    lcd.rotation.x = -Math.PI / 2;
    lcd.position.set(0, 2.37, -4);
    g.add(lcd);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.6, 32), new THREE.MeshStandardMaterial({ color: 0x111114 }));
    dial.position.set(0, 2.6, 1.5);
    g.add(dial);
    const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 1.6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    ptr.name = "dialptr";
    ptr.position.set(0, 2.95, 1.5);
    g.add(ptr);
    for (const [x, c] of [[-1.8, 0xd8322a], [0, 0x111111], [1.8, 0xd8322a]] as const) {
      const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 16), new THREE.MeshStandardMaterial({ color: c }));
      jack.position.set(x, 2.4, 5.6);
      g.add(jack);
    }
    g.name = "meter";
    this.scene.add(g);
  }

  private buildTools() {
    // Pince à dénuder et pince à sertir posées près du poste de sertissage.
    const handle = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    const steel = new THREE.MeshStandardMaterial({ color: 0xaab0b8, metalness: 0.85, roughness: 0.35 });
    const plier = (x: number, z: number, color: number, rot: number) => {
      const g = new THREE.Group();
      for (const s of [-1, 1]) {
        const h = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 7), handle(color));
        h.position.set(s * 0.8, 0, 3.5);
        h.rotation.y = s * 0.1;
        h.castShadow = true;
        g.add(h);
      }
      const head = new THREE.Mesh(new THREE.BoxGeometry(2, 0.8, 3), steel);
      head.position.z = -1.2;
      head.castShadow = true;
      g.add(head);
      g.position.set(x, -0.9, z);
      g.rotation.y = rot;
      this.scene.add(g);
    };
    plier(-38, 12, 0xc0533f, 0.4);
    plier(-36, 22, 0x2a5bd8, 0.9);
    // Boîte d'embouts.
    const box = new THREE.Mesh(new THREE.BoxGeometry(5, 1.4, 3.5), new THREE.MeshStandardMaterial({ color: 0x3a3a40 }));
    box.position.set(-16, -0.6, 20);
    box.castShadow = true;
    this.scene.add(box);
    for (let i = 0; i < 4; i++) {
      const c = [0xf4f4f4, 0x2a5bd8, 0xd8322a, 0x111111][i];
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1, 8), new THREE.MeshStandardMaterial({ color: c }));
      f.position.set(-17.6 + i * 1.1, 0.4, 20);
      this.scene.add(f);
    }
  }

  // ——— Mise à jour ———
  update(input: SceneInput) {
    this.input = input;
    this.paintHoles();
    this.drawLcd(input.lcd);
    this.rebuildParts(input);
    this.rebuildProbes(input);
    this.rebuildSupply(input);
    const knob = this.scene.getObjectByName("knob")!;
    knob.position.x = input.power ? 0.6 : -0.6;
    (this.powerLed.material as THREE.MeshStandardMaterial).emissive.setHex(input.power && input.supply ? 0x33ff55 : 0x000000);
  }

  private drawLcd(text: string) {
    const c = this.lcdCanvas;
    c.width = 256;
    c.height = 128;
    const x = c.getContext("2d")!;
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
          for (const mt of mats) { (mt as THREE.MeshStandardMaterial).map?.dispose(); mt.dispose(); }
        }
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

  private rebuildParts(input: SceneInput) {
    this.clear(this.partsGroup);
    this.clickables = this.clickables.filter((o) => o.userData.power);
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
      } else if (p.kind === "resistor") {
        const y = 0.9;
        const bodyLen = Math.min(Math.max(len - 0.8, 0.6), 2.6);
        const dir = b.clone().sub(a).normalize();
        const ea = mid.clone().addScaledVector(dir, -bodyLen / 2).setY(y);
        const eb = mid.clone().addScaledVector(dir, bodyLen / 2).setY(y);
        g.add(this.leg(a, ea), this.leg(b, eb));
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, bodyLen - 0.4, 6, 12), new THREE.MeshStandardMaterial({ color: 0xd8c3a0, roughness: 0.6 }));
        const st = input.sim.parts[p.id];
        if (st?.overloaded) (body.material as THREE.MeshStandardMaterial).color.setHex(0x6b4a2a);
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
      } else {
        const st = input.sim.parts[p.id];
        const color = LED_RGB[p.color ?? "rouge"];
        const lit = !!st?.lit && !p.dead;
        const y = 1.1;
        const dir = b.clone().sub(a).normalize();
        const ta = mid.clone().addScaledVector(dir, -0.25).setY(y);
        const tb = mid.clone().addScaledVector(dir, 0.25).setY(y);
        g.add(this.leg(a, ta), this.leg(b, tb));
        const mat = new THREE.MeshStandardMaterial({
          color: p.dead ? 0x2a2a2a : color, transparent: true, opacity: p.dead ? 1 : 0.78, roughness: 0.2,
          emissive: lit ? color : 0x000000, emissiveIntensity: lit ? Math.min(0.6 + (st!.current * 1000) / 8, 3.5) : 0,
        });
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.9, 20), mat);
        cyl.position.copy(mid).setY(y + 0.45);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat);
        dome.position.copy(mid).setY(y + 0.9);
        cyl.castShadow = true;
        g.add(cyl, dome);
        if (lit) {
          const light = new THREE.PointLight(color, Math.min(st!.current * 1000 * 1.2, 40), 14, 2);
          light.position.copy(mid).setY(y + 1.6);
          g.add(light);
        }
        // Repère de l'anode : petit « + » au pied de la patte longue.
        g.add(this.label("+", a.x + 0.45, a.z - 0.45, 0.8, "#ffc700"));
      }
      this.partsGroup.add(g);
      this.clickables.push(g);
    }
  }

  private rebuildProbes(input: SceneInput) {
    this.clear(this.probesGroup);
    const meter = this.scene.getObjectByName("meter")!;
    const jacks: [HoleId | null, number, number, THREE.Vector3][] = [
      [input.red, 0xd8322a, 1.8, new THREE.Vector3(18, 0, 12)],
      [input.black, 0x111111, 0, new THREE.Vector3(20, 0, 14)],
    ];
    for (const [hole, color, jx, rest] of jacks) {
      const jack = meter.localToWorld(new THREE.Vector3(jx, 2.5, 5.6));
      const tip = hole ? holePos(hole).setY(0.05) : rest.clone().setY(-1.1);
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
    const ptr = this.scene.getObjectByName("dialptr")!;
    const angle = { V: -0.6, A: 0.6, ohm: 1.4, beep: 2.1 }[this.mode] ?? 0;
    ptr.rotation.y = angle;
  }

  private mode: string = "V";
  setMode(m: string) { this.mode = m; }

  private rebuildSupply(input: SceneInput) {
    this.clear(this.supplyGroup);
    this.clear(this.crimpGroup);
    const tbx = -(COLS + 6) / 2 * P;
    const from = (z: number) => new THREE.Vector3(-26 + (z < -8.5 ? -1 : 1), 3.4, -6.4);
    // Fils de la pile : vers le bornier si raccordés, sinon posés sur le poste de sertissage.
    const leads: [number, number, number][] = [[0xd8322a, -9.2, 0], [0x111111, -7.8, 1]];
    for (const [color, z, k] of leads) {
      const start = from(z);
      if (input.supply) {
        const end = new THREE.Vector3(tbx, 0.5, z);
        this.supplyGroup.add(this.tube([start, start.clone().add(new THREE.Vector3(0, 0.5, -2)), new THREE.Vector3(tbx - 3, 1.5, z), end], 0.18, color));
        // Pont entre bornier et rail.
        const rail = holePos(`${z < -8.5 ? "T+" : "T-"}:1`);
        this.supplyGroup.add(this.tube([end.clone().setY(0.4), new THREE.Vector3((end.x + rail.x) / 2, 0.7, z), rail.clone().setY(0.2), rail.clone().setY(-0.2)], 0.07, 0xc8ccd2, 0.3));
      } else {
        const done = k < input.crimp.leads;
        const endX = -26 + k * 4;
        const end = new THREE.Vector3(endX, -1.05, 15);
        this.supplyGroup.add(this.tube([start, start.clone().add(new THREE.Vector3(0, -2, 4)), new THREE.Vector3(endX, -1.0, 8), end], 0.18, color));
        // Bout du fil, en gros plan : cuivre dénudé, embout.
        const working = k === input.crimp.leads;
        const strip = done ? 8 : working ? input.crimp.stripMm ?? 0 : 0;
        const scale = 0.12; // 1 mm = 0,12 unité
        const tipStart = end.clone();
        if (strip > 0) {
          const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, strip * scale, 10), new THREE.MeshStandardMaterial({ color: 0xc87533, metalness: 0.8, roughness: done || (working && input.crimp.twisted) ? 0.25 : 0.7 }));
          cu.rotation.x = Math.PI / 2;
          cu.position.copy(tipStart).add(new THREE.Vector3(0, 0, (strip * scale) / 2));
          this.crimpGroup.add(cu);
        }
        if (done || (working && input.crimp.ferrule)) {
          const crimped = done || input.crimp.crimped;
          const fer = new THREE.Mesh(
            crimped ? new THREE.BoxGeometry(0.26, 0.26, 8 * scale) : new THREE.CylinderGeometry(0.17, 0.17, 8 * scale, 12),
            new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 0.9, roughness: 0.25 }),
          );
          if (!crimped) fer.rotation.x = Math.PI / 2;
          fer.position.copy(tipStart).add(new THREE.Vector3(0, 0, (8 * scale) / 2));
          const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0xf4f4f4 }));
          collar.rotation.x = Math.PI / 2;
          collar.position.copy(tipStart).add(new THREE.Vector3(0, 0, -0.1));
          this.crimpGroup.add(fer, collar);
        }
      }
    }
  }
}
