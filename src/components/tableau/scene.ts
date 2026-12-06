/**
 * La scène 3D du niveau 2 : un mur avec un tableau électrique, une prise à remplacer, une source de test,
 * et un plan de travail avec les EPI et les outils. Tout se choisit dans la scène : chaque objet porte une action.
 * Aucune logique électrique ici.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { DEVICES, type Terminal } from "@/engine/tableau";

export interface TableauInput {
  closed: Record<string, boolean>;
  lock: string | null;
  labels: Record<string, string>;
  /** Appareils qui viennent de déclencher, pour les faire clignoter. */
  tripped: string | null;
  tool: string;
  ppe: { gants: boolean; ecran: boolean };
  /** Borne touchée par la première pointe du VAT. */
  probe: Terminal | null;
  vatLcd: string;
  /** La prise a-t-elle un chantier (scénario de consignation) ? */
  socket: boolean;
  place: string;
  replaced: boolean;
  sheet: { title: string; brief: string; checks: { label: string; ok: boolean }[]; footer: string; canValidate: boolean; done: number | null };
}

export interface TableauEvents {
  hover: (label: string | null) => void;
  action: (a: string) => void;
}

const W = 3.2; // largeur d'un module
const ROWS: { y: number; ids: string[] }[] = [
  { y: 32, ids: ["agcp"] },
  { y: 23.5, ids: ["id1", "d1", "d2", "d3", "d4"] },
  { y: 14.5, ids: ["id2", "d5", "d6", "d7", "d8"] },
];
const BOX = { x: -14, w: 26, y0: 9, y1: 37.5 };
const SOCKET = new THREE.Vector3(10, 19, 0);
const TEST = new THREE.Vector3(25, 19, 0);

export class TableauScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private ray = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private tools: THREE.Object3D[] = [];
  private hoverObj: THREE.Object3D | null = null;
  private input: TableauInput | null = null;
  private frame = 0;
  private disposed = false;
  private down = { x: 0, y: 0 };
  private camGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private current: "all" | "tableau" | "sheet" = "all";
  private devices = new Map<string, { lever: THREE.Mesh; lockMesh: THREE.Group; labelTex: THREE.CanvasTexture; labelCv: HTMLCanvasElement; body: THREE.Mesh; flag: THREE.Mesh }>();
  private labelKey = "";
  private vatCv = document.createElement("canvas");
  private vatTex: THREE.CanvasTexture;
  private sheetCv = document.createElement("canvas");
  private sheetTex: THREE.CanvasTexture;
  private terminals = new Map<Terminal, THREE.Mesh>();
  private faceplate!: THREE.Group;
  private newPlate!: THREE.Group;
  private stamp!: THREE.Mesh;
  private caption: THREE.Mesh | null = null;
  private placeKey = "";

  constructor(private host: HTMLElement, private ev: TableauEvents) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(this.renderer.domElement);
    (this.renderer.domElement as HTMLCanvasElement & { tableau?: TableauScene }).tableau = this;

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 500);
    this.camera.position.set(0, 30, 70);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 16, 0);
    this.controls.enableDamping = true;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 140;
    this.controls.maxPolarAngle = Math.PI * 0.6;
    this.controls.minAzimuthAngle = -Math.PI / 3;
    this.controls.maxAzimuthAngle = Math.PI / 3;

    this.scene.background = new THREE.Color(0x0f0f10);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.45;
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x303034, 1.3));
    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(-25, 45, 40);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -20 });
    this.scene.add(sun);

    Object.assign(this.vatCv, { width: 256, height: 128 });
    this.vatTex = new THREE.CanvasTexture(this.vatCv);
    Object.assign(this.sheetCv, { width: 600, height: 792 });
    this.sheetTex = new THREE.CanvasTexture(this.sheetCv);
    this.sheetTex.anisotropy = 8;

    this.buildRoom();
    this.buildPanel();
    this.buildSocket();
    this.buildTestSource();
    this.buildBench();

    const el = this.renderer.domElement;
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerdown", (e) => { this.down = { x: e.clientX, y: e.clientY }; });
    el.addEventListener("pointerup", this.onUp);
    el.addEventListener("pointerleave", () => { this.setHoverObj(null); this.ev.hover(null); });
    new ResizeObserver(() => this.resize()).observe(host);
    this.resize();
    this.loop();
  }

  /** Position à l'écran d'un objet par son action, en pixels du canevas (tests de bout en bout). */
  project(action: string): { x: number; y: number } {
    const o = this.tools.find((t) => t.userData.action === action);
    const c = o ? new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()) : new THREE.Vector3();
    const v = c.project(this.camera);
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

  view(name: "all" | "tableau" | "sheet") {
    this.current = name;
    if (name === "tableau") { this.camGoal = { pos: new THREE.Vector3(BOX.x + 4, 24, 42), target: new THREE.Vector3(BOX.x + 4, 22, 0) }; return; }
    if (name === "sheet") { this.camGoal = { pos: new THREE.Vector3(-26, 26, 24), target: new THREE.Vector3(-26, 0, 9) }; return; }
    const halfW = 40;
    const fov = (this.camera.fov * Math.PI) / 180;
    const dist = Math.max(halfW / Math.tan(fov / 2) / Math.max(this.camera.aspect, 0.4), 70);
    const target = new THREE.Vector3(0, 14, 4);
    const dir = new THREE.Vector3(0, 0.5, 1).normalize();
    this.camGoal = { pos: dir.multiplyScalar(dist).add(target), target };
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

  private loop = () => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.loop);
    if (this.camGoal) {
      this.camera.position.lerp(this.camGoal.pos, 0.12);
      this.controls.target.lerp(this.camGoal.target, 0.12);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.05) this.camGoal = null;
    }
    const t = performance.now() / 1000;
    for (const o of this.tools) {
      const base = o.userData.baseY as number | undefined;
      if (base === undefined) continue;
      o.position.y = o.userData.action === this.input?.tool ? base + 1.2 + Math.sin(t * 3) * 0.2 : base;
    }
    if (this.input?.tripped) {
      const d = this.devices.get(this.input.tripped);
      if (d) (d.body.material as THREE.MeshStandardMaterial).emissive.setHex(Math.sin(t * 10) > 0 ? 0x661111 : 0x000000);
    }
    (this.stamp.material as THREE.MeshStandardMaterial).emissiveIntensity = this.input?.sheet.canValidate ? 0.5 + Math.sin(t * 4) * 0.35 : 0;
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  // ——— Interaction ———
  private pick(e: PointerEvent): THREE.Object3D | null {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.mouse, this.camera);
    for (const h of this.ray.intersectObjects(this.tools, true)) {
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.action) o = o.parent;
      if (o && o.visible) return o;
    }
    return null;
  }

  private onMove = (e: PointerEvent) => {
    const o = this.pick(e);
    this.setHoverObj(o);
    this.ev.hover(o ? this.labelOf(o) : null);
    this.renderer.domElement.style.cursor = o ? "pointer" : "grab";
  };

  private onUp = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 5) return;
    const o = this.pick(e);
    if (o) this.ev.action(o.userData.action);
  };

  private labelOf(o: THREE.Object3D): string {
    const a = o.userData.action as string;
    if (a.startsWith("dev:") && this.input) {
      const id = a.slice(4);
      const d = DEVICES.find((x) => x.id === id)!;
      const kind = d.kind === "agcp" ? "Disjoncteur de branchement" : d.kind === "id" ? "Interrupteur différentiel" : "Disjoncteur";
      const lab = d.kind === "dj" ? ` · étiquette « ${this.input.labels[id] ?? d.label} »` : "";
      const st = this.input.closed[id] ? "fermé" : "ouvert";
      const lock = this.input.lock === id ? " · cadenassé" : "";
      return `${kind} ${d.rating}${lab} · ${st}${lock}`;
    }
    return o.userData.label ?? "";
  }

  private setHoverObj(o: THREE.Object3D | null) {
    if (o === this.hoverObj) return;
    const glow = (obj: THREE.Object3D | null, on: boolean) => obj?.traverse((m) => {
      if (m instanceof THREE.Mesh && m.material instanceof THREE.MeshStandardMaterial && !m.userData.keepEmissive) m.material.emissive.setHex(on ? 0x332a00 : 0x000000);
    });
    glow(this.hoverObj, false);
    glow(o, true);
    this.hoverObj = o;
  }

  private tool<T extends THREE.Object3D>(o: T, action: string, label: string, float = false, hitbox = true): T {
    o.userData.action = action;
    o.userData.label = label;
    if (float) o.userData.baseY = o.position.y;
    // Volume de clic invisible, pour attraper facilement les objets fins.
    if (o instanceof THREE.Group && hitbox) {
      o.updateMatrixWorld(true);
      const inv = o.matrixWorld.clone().invert();
      const box = new THREE.Box3();
      for (const c of o.children) box.union(new THREE.Box3().setFromObject(c, true).applyMatrix4(inv));
      const size = box.getSize(new THREE.Vector3()).addScalar(0.5);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      hit.position.copy(box.getCenter(new THREE.Vector3()));
      o.add(hit);
    }
    this.tools.push(o);
    return o;
  }

  // ——— Construction ———
  private std(color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
  }

  private box(w: number, h: number, d: number, color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.std(color, extra));
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  private text(text: string, width: number, height: number, opts: { color?: string; bg?: string; font?: string } = {}) {
    const cv = document.createElement("canvas");
    cv.width = Math.round(width * 64);
    cv.height = Math.round(height * 64);
    const x = cv.getContext("2d")!;
    if (opts.bg) { x.fillStyle = opts.bg; x.fillRect(0, 0, cv.width, cv.height); }
    x.fillStyle = opts.color ?? "#0f0f10";
    x.font = opts.font ?? `bold ${Math.round(cv.height * 0.6)}px sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(text, cv.width / 2, cv.height / 2 + 2);
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: tex, transparent: !opts.bg, toneMapped: false }));
  }

  private buildRoom() {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(110, 60), this.std(0x3b3b41, { roughness: 0.95 }));
    wall.position.set(0, 20, -1);
    wall.receiveShadow = true;
    this.scene.add(wall);
    const top = this.box(84, 1.2, 18, 0x6b4a2a, { roughness: 0.85 });
    top.position.set(0, -0.6, 8);
    this.scene.add(top);
    const front = this.box(84, 6, 1, 0x4a3320);
    front.position.set(0, -3.6, 16.6);
    this.scene.add(front);
    // Goulotte qui descend du tableau vers la prise.
    const duct = this.box(1.6, 1.6, 1, 0xe8e8e8);
    duct.scale.x = (SOCKET.x - (BOX.x + BOX.w / 2)) / 1.6 + 1;
    duct.position.set((SOCKET.x + BOX.x + BOX.w / 2) / 2, SOCKET.y + 4.5, -0.2);
    this.scene.add(duct);
  }

  private buildPanel() {
    const cx = BOX.x;
    const h = BOX.y1 - BOX.y0;
    const back = this.box(BOX.w, h, 2.4, 0xf2f2f2, { roughness: 0.4 });
    back.position.set(cx, BOX.y0 + h / 2, 0.2);
    back.userData.keepEmissive = true;
    this.scene.add(back);
    const frame = new THREE.Group();
    for (const [w, hh, x, y] of [[BOX.w, 0.6, cx, BOX.y1 - 0.3], [BOX.w, 0.6, cx, BOX.y0 + 0.3], [0.6, h, cx - BOX.w / 2 + 0.3, BOX.y0 + h / 2], [0.6, h, cx + BOX.w / 2 - 0.3, BOX.y0 + h / 2]] as const) {
      const b = this.box(w, hh, 0.8, 0xd9d9de);
      b.position.set(x, y, 1.7);
      frame.add(b);
    }
    this.scene.add(this.tool(frame, "view:tableau", "Tableau électrique : clique le cadre pour t'approcher", false, false));
    const title = this.text("TABLEAU DE RÉPARTITION", 14, 1.1, { color: "#5b5b63" });
    title.position.set(cx, BOX.y1 - 1.3, 1.45);
    this.scene.add(title);

    for (const row of ROWS) {
      // Rail DIN.
      const rail = this.box(BOX.w - 3, 1.2, 0.4, 0xb8bcc2, { metalness: 0.8, roughness: 0.3 });
      rail.position.set(cx, row.y, 1.5);
      this.scene.add(rail);
      let x = cx - BOX.w / 2 + 2.4;
      for (const id of row.ids) {
        const d = DEVICES.find((v) => v.id === id)!;
        const mods = d.kind === "dj" ? 1 : 2;
        const w = mods * W - 0.15;
        const g = new THREE.Group();
        const body = this.box(w, 6.4, 3, 0xf4f4f6, { roughness: 0.35 });
        body.position.set(0, 0, 0);
        g.add(body);
        const window = this.box(w * 0.7, 1.1, 0.1, d.kind === "dj" ? 0x2a2a30 : 0x1f4fa8);
        window.position.set(0, -1.9, 1.52);
        g.add(window);
        const rating = this.text(d.rating, w * 0.9, 0.9, { color: "#f2f2f2" });
        rating.position.set(0, -1.9, 1.58);
        g.add(rating);
        const slot = this.box(w * 0.5, 2.6, 0.2, 0x202024);
        slot.position.set(0, 1.1, 1.5);
        g.add(slot);
        const flag = this.box(w * 0.3, 0.7, 0.1, 0xd8322a);
        flag.position.set(-w * 0.32, 1.1, 1.55);
        flag.userData.keepEmissive = true;
        g.add(flag);
        const lever = this.box(w * 0.42, 1.3, 1.4, d.kind === "dj" ? 0x1a1a1c : 0x2a5bd8);
        lever.position.set(0, 1.7, 2);
        g.add(lever);
        if (d.kind === "id") {
          const test = this.box(0.9, 0.9, 0.4, 0xffc700);
          test.position.set(w * 0.32, -0.4, 1.6);
          g.add(test);
        }
        // Cadenas et pancarte « Ne pas manœuvrer ».
        const lockMesh = new THREE.Group();
        const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 8, 20, Math.PI), this.std(0xc8ccd2, { metalness: 0.9, roughness: 0.3 }));
        shackle.position.set(0, 0.5, 0);
        const lockBody = this.box(1.4, 1.2, 0.6, 0xd8322a);
        const tag = this.text("NE PAS MANŒUVRER", 3.6, 1.1, { color: "#ffffff", bg: "#c0332a", font: "bold 22px sans-serif" });
        tag.position.set(0, -1.6, 0.35);
        lockMesh.add(shackle, lockBody, tag);
        lockMesh.position.set(0, 0.2, 3);
        lockMesh.visible = false;
        g.add(lockMesh);
        // Étiquette sous l'appareil (elle peut mentir).
        const labelCv = document.createElement("canvas");
        Object.assign(labelCv, { width: Math.round(w * 64), height: 128 });
        const labelTex = new THREE.CanvasTexture(labelCv);
        const lab = new THREE.Mesh(new THREE.PlaneGeometry(w, 2), new THREE.MeshBasicMaterial({ map: labelTex, toneMapped: false }));
        lab.position.set(0, -4.4, 1.3);
        g.add(lab);
        g.position.set(x + w / 2, row.y, 1.7);
        this.scene.add(this.tool(g, `dev:${id}`, d.label));
        this.devices.set(id, { lever, lockMesh, labelTex, labelCv, body, flag });
        x += mods * W;
      }
    }
  }

  private buildSocket() {
    const g = new THREE.Group();
    const box = this.box(9, 9, 1.6, 0xe9e9ec, { roughness: 0.4 });
    g.add(box);
    const hole = this.box(7.4, 7.4, 0.2, 0x2a2a2e);
    hole.position.z = 0.75;
    g.add(hole);
    // Bornes : phase, neutre, terre, avec leurs fils qui sortent du fond de la boîte.
    const spots: [Terminal, number, number, number, string][] = [["L", -2.2, -1.2, 0x7a4a2a, "Borne de phase (fil marron)"], ["N", 2.2, -1.2, 0x2a6bd8, "Borne de neutre (fil bleu)"], ["PE", 0, 2, 0x3f8a3f, "Borne de terre (fil vert et jaune)"]];
    for (const [t, x, y, color, label] of spots) {
      const tg = new THREE.Group();
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.7, 20), this.std(0xc8ccd2, { metalness: 0.9, roughness: 0.3 }));
      screw.rotation.x = Math.PI / 2;
      screw.position.set(x, y, 1.3);
      const slot = this.box(1.1, 0.18, 0.1, 0x333333);
      slot.position.set(x, y, 1.68);
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.4, 10), this.std(t === "PE" ? 0xe0c020 : color));
      wire.rotation.x = Math.PI / 2;
      wire.position.set(x, y, 0.7);
      tg.add(screw, slot, wire);
      const tag = this.text(t, 1.4, 0.9, { color: "#f2f2f2" });
      tag.position.set(x, y - 1.35, 0.9);
      tg.add(tag);
      g.add(this.tool(tg, `term:${t}`, label, false, false));
      this.terminals.set(t, screw);
    }
    g.position.copy(SOCKET);
    this.scene.add(this.tool(g, "socket", "Prise à remplacer : prends le tournevis, puis clique-la", false, false));
    // La plaque fendue, posée sur la table, et la neuve qui apparaît une fois posée.
    this.faceplate = new THREE.Group();
    const plate = this.box(6.6, 0.4, 6.6, 0xf2f2f2, { roughness: 0.3 });
    const crack = this.box(4.5, 0.42, 0.15, 0x333333);
    crack.rotation.y = 0.6;
    this.faceplate.add(plate, crack);
    this.faceplate.position.set(22, 0.2, 10);
    this.scene.add(this.faceplate);
    this.newPlate = new THREE.Group();
    const np = this.box(9.2, 9.2, 0.5, 0xffffff, { roughness: 0.25 });
    const well = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.6, 32), this.std(0xdedede));
    well.rotation.x = Math.PI / 2;
    well.position.z = 0.1;
    np.add(well);
    this.newPlate.add(np);
    this.newPlate.position.set(SOCKET.x, SOCKET.y, 1.6);
    this.newPlate.visible = false;
    this.scene.add(this.newPlate);

  }

  private buildTestSource() {
    const g = new THREE.Group();
    const body = this.box(7, 9, 2.4, 0xffc700);
    body.userData.keepEmissive = true;
    g.add(body);
    const face = this.box(5.6, 4, 0.2, 0x1a1a1c);
    face.position.set(0, -0.8, 1.25);
    g.add(face);
    for (const x of [-1.2, 1.2]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.4, 12), this.std(0xc8ccd2, { metalness: 0.9 }));
      pin.rotation.x = Math.PI / 2;
      pin.position.set(x, -0.8, 1.45);
      g.add(pin);
    }
    const t = this.text("SOURCE DE TEST 230 V", 6.4, 0.9);
    t.position.set(0, 3, 1.25);
    g.add(t);
    g.position.copy(TEST);
    this.scene.add(this.tool(g, "testsrc", "Source de test 230 V : vérifie ici que le VAT fonctionne, avant et après les mesures"));
  }

  private buildBench() {
    const y = 0;
    // Gants isolants.
    const gloves = new THREE.Group();
    for (const dx of [-1.2, 1.2]) {
      const palm = new THREE.Mesh(new THREE.CapsuleGeometry(1, 2.6, 6, 12), this.std(0xe0b000, { roughness: 0.9 }));
      palm.rotation.x = Math.PI / 2;
      palm.scale.set(1, 1, 0.45);
      palm.position.set(dx, 0.5, 0);
      gloves.add(palm);
    }
    gloves.position.set(-16, y, 9);
    this.scene.add(this.tool(gloves, "ppe:gants", "Gants isolants classe 0 : clique pour les enfiler", true));
    // Écran facial.
    const visor = new THREE.Group();
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.3, 8, 24), this.std(0x222222));
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.4;
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 3, 24, 1, true, -0.9, 1.8), new THREE.MeshStandardMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, roughness: 0.1 }));
    shield.position.set(0, 1.4, 0.6);
    visor.add(band, shield);
    visor.position.set(-9, y, 9);
    this.scene.add(this.tool(visor, "ppe:ecran", "Écran facial anti-UV : clique pour le mettre", true));
    // Cadenas de consignation.
    const lock = new THREE.Group();
    const lb = this.box(1.8, 1.6, 0.9, 0xd8322a);
    lb.position.y = 0.8;
    const sh = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.16, 8, 20, Math.PI), this.std(0xc8ccd2, { metalness: 0.9, roughness: 0.3 }));
    sh.position.y = 1.6;
    const tg = this.text("NE PAS MANŒUVRER", 4, 1.3, { color: "#ffffff", bg: "#c0332a", font: "bold 24px sans-serif" });
    tg.rotation.x = -Math.PI / 2;
    tg.position.set(3.2, 0.05, 0);
    lock.add(lb, sh, tg);
    lock.position.set(-2, y, 10);
    lock.name = "lock";
    this.scene.add(this.tool(lock, "tool:lock", "Cadenas de consignation et pancarte : clique-le, puis l'appareil ouvert à condamner", true));
    // VAT.
    const vat = new THREE.Group();
    const vb = this.box(2.6, 1.2, 6, 0xffc700);
    vb.position.y = 0.6;
    vb.userData.keepEmissive = true;
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.6), new THREE.MeshBasicMaterial({ map: this.vatTex, toneMapped: false }));
    lcd.rotation.x = -Math.PI / 2;
    lcd.position.set(0, 1.22, -1.4);
    const probe = this.box(1, 0.8, 3.4, 0x1a1a1c);
    probe.position.set(2.4, 0.4, 0.5);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.04, 1.4, 8), this.std(0xdddddd, { metalness: 0.9 }));
    tip.rotation.x = Math.PI / 2;
    tip.position.set(2.4, 0.4, -1.9);
    const cord = this.box(0.25, 0.25, 2, 0x111111);
    cord.position.set(1.3, 0.3, 2.6);
    vat.add(vb, lcd, probe, tip, cord);
    vat.position.set(6, y, 9);
    this.scene.add(this.tool(vat, "tool:vat", "VAT, vérificateur d'absence de tension : clique-le, puis deux bornes", true));
    // Tournevis isolé.
    const sd = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.5, 4, 12), this.std(0xd8322a));
    handle.rotation.z = Math.PI / 2;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4.5, 10), this.std(0xffc700));
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 4.2;
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.8, 8), this.std(0xc8ccd2, { metalness: 0.9 }));
    blade.rotation.z = Math.PI / 2;
    blade.position.x = 6.8;
    sd.add(handle, shaft, blade);
    sd.position.set(14, y + 0.6, 10);
    this.scene.add(this.tool(sd, "tool:screw", "Tournevis isolé 1 000 V : clique-le, puis la prise pour la remplacer", true));
    // Fiche de consignation et tampon.
    const sheet = new THREE.Group();
    const board = this.box(10, 0.35, 13, 0x6b4a2a);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 12.2), new THREE.MeshBasicMaterial({ map: this.sheetTex, toneMapped: false }));
    paper.rotation.x = -Math.PI / 2;
    paper.position.y = 0.2;
    sheet.add(board, paper);
    sheet.position.set(-27, y + 0.2, 8);
    sheet.rotation.y = 0.12;
    this.scene.add(sheet);
    sheet.userData.action = "sheet";
    sheet.userData.label = "Fiche de contrôle : clique pour la lire de près";
    this.tools.push(sheet);
    this.stamp = this.box(6, 1, 2.2, 0xffc700, { emissive: 0xffc700, emissiveIntensity: 0 });
    this.stamp.userData.keepEmissive = true;
    const st = this.text("VALIDER", 5.4, 1.4);
    st.rotation.x = -Math.PI / 2;
    st.position.y = 0.51;
    this.stamp.add(st);
    this.stamp.position.set(-17, y + 0.5, 14);
    this.scene.add(this.tool(this.stamp, "validate", "Tampon « Valider » : actif quand tous les contrôles sont verts"));
  }

  // ——— Mise à jour ———
  update(input: TableauInput) {
    this.input = input;
    for (const [id, d] of this.devices) {
      const closed = input.closed[id];
      d.lever.position.y = closed ? 1.7 : 0.5;
      // Voyant de position : rouge = fermé (sous tension), vert = ouvert.
      (d.flag.material as THREE.MeshStandardMaterial).color.setHex(closed ? 0xd8322a : 0x2fae5a);
      d.lockMesh.visible = input.lock === id;
      if (input.tripped !== id) (d.body.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
    }
    const key = JSON.stringify(input.labels);
    if (key !== this.labelKey) {
      this.labelKey = key;
      for (const [id, d] of this.devices) this.drawLabel(d.labelCv, d.labelTex, input.labels[id] ?? DEVICES.find((x) => x.id === id)!.label);
    }
    const lock = this.scene.getObjectByName("lock")!;
    lock.visible = input.lock === null;
    for (const [action, on] of [["ppe:gants", input.ppe.gants], ["ppe:ecran", input.ppe.ecran]] as const) {
      const o = this.tools.find((t) => t.userData.action === action)!;
      o.visible = !on;
    }
    for (const [t, m] of this.terminals) (m.material as THREE.MeshStandardMaterial).color.setHex(input.probe === t ? 0xff3a2a : 0xc8ccd2);
    if (input.place !== this.placeKey) {
      this.placeKey = input.place;
      if (this.caption) this.scene.remove(this.caption);
      this.caption = this.text(input.place, 9, 1, { color: "#c8c8cc" });
      this.caption.position.set(SOCKET.x, SOCKET.y - 6.2, -0.5);
      this.scene.add(this.caption);
    }
    this.faceplate.visible = input.socket && !input.replaced;
    this.newPlate.visible = input.replaced;
    for (const t of this.tools) if (t.userData.action?.startsWith("term:") || t.userData.action === "socket") t.visible = input.socket && !input.replaced;
    this.drawVat(input.vatLcd);
    this.drawSheet(input.sheet);
  }

  private drawLabel(cv: HTMLCanvasElement, tex: THREE.CanvasTexture, text: string) {
    const x = cv.getContext("2d")!;
    x.fillStyle = "#fffbe8";
    x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = "#1a1a1c";
    x.textAlign = "center";
    const size = cv.width > 300 ? 34 : 30;
    x.font = `bold ${size}px sans-serif`;
    const lines = wrap(x, text, cv.width - 12).slice(0, 3);
    const y0 = cv.height / 2 - ((lines.length - 1) * (size + 4)) / 2 + size / 3;
    lines.forEach((l, i) => x.fillText(l, cv.width / 2, y0 + i * (size + 4)));
    tex.needsUpdate = true;
  }

  private drawVat(text: string) {
    const x = this.vatCv.getContext("2d")!;
    x.fillStyle = "#b9c79a";
    x.fillRect(0, 0, 256, 128);
    x.fillStyle = text.includes("230") ? "#b01010" : "#1a1a1a";
    x.font = "bold 54px monospace";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(text, 128, 66);
    this.vatTex.needsUpdate = true;
  }

  private drawSheet(s: TableauInput["sheet"]) {
    const x = this.sheetCv.getContext("2d")!;
    x.textAlign = "left";
    x.fillStyle = "#f4f1e8";
    x.fillRect(0, 0, 600, 792);
    x.fillStyle = "#1a1a1c";
    x.font = "bold 38px sans-serif";
    let y = 70;
    for (const line of wrap(x, s.title, 540)) { x.fillText(line, 30, y); y += 44; }
    x.font = "23px sans-serif";
    x.fillStyle = "#444";
    y += 4;
    for (const line of wrap(x, s.brief, 540)) { x.fillText(line, 30, y); y += 30; }
    y += 16;
    x.fillStyle = "#1a1a1c";
    x.font = "bold 25px sans-serif";
    x.fillText("CONTRÔLES", 30, y);
    y += 38;
    x.font = "25px sans-serif";
    for (const ch of s.checks) {
      const lines = wrap(x, ch.label, 490);
      x.fillStyle = ch.ok ? "#1f8a4c" : "#888";
      x.fillText(ch.ok ? "✔" : "☐", 30, y);
      x.fillStyle = ch.ok ? "#1f8a4c" : "#333";
      lines.forEach((line, k) => x.fillText(line, 70, y + k * 30));
      y += 30 * lines.length + 10;
    }
    x.fillStyle = "#555";
    x.font = "21px sans-serif";
    y = Math.max(y + 10, 712);
    for (const line of wrap(x, s.footer, 540)) { x.fillText(line, 30, y); y += 26; }
    if (s.done !== null) {
      x.save();
      x.translate(400, 600);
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
