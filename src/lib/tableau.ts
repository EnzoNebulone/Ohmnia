/**
 * Tableau blanc de l'établi : ce que le joueur y dessine ou écrit, en traits vectoriels (net à toute taille),
 * gardé par montage dans le navigateur. Le même dessin sert à l'éditeur, à l'aperçu pendant le câblage et au
 * tableau 3D posé à côté du joueur.
 */

/** Taille logique du tableau : toutes les coordonnées sont dans ce repère. */
export const TAB_W = 1600;
export const TAB_H = 1000;

export type Sym = "resistance" | "led" | "diode" | "pile" | "condo" | "masse" | "inter" | "npn";

export type Stroke =
  | { t: "pen"; c: string; w: number; p: number[] }
  | { t: "text"; c: string; s: number; x: number; y: number; txt: string }
  | { t: "sym"; c: string; k: Sym; x: number; y: number; v: boolean; w: number };

export const SYMS: { k: Sym; nom: string }[] = [
  { k: "resistance", nom: "Résistance" },
  { k: "led", nom: "LED" },
  { k: "diode", nom: "Diode" },
  { k: "pile", nom: "Pile" },
  { k: "condo", nom: "Condensateur" },
  { k: "inter", nom: "Interrupteur" },
  { k: "npn", nom: "Transistor NPN" },
  { k: "masse", nom: "Masse" },
];

const KEY = "ohmnia-tableaux-v1";
const KEEP = 60;
type Store = Record<string, { at: number; s: Stroke[] }>;

function readStore(): Store {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Store; } catch { return {}; }
}

export function loadTableau(id: string): Stroke[] {
  return readStore()[id]?.s ?? [];
}

/** Enregistre le tableau d'un montage ; on garde les 60 derniers tableaux touchés. */
export function saveTableau(id: string, s: Stroke[]) {
  const st = readStore();
  if (s.length) st[id] = { at: Date.now(), s };
  else delete st[id];
  const ids = Object.keys(st).sort((a, b) => st[b].at - st[a].at);
  for (const old of ids.slice(KEEP)) delete st[old];
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* stockage plein ou indisponible */ }
}

let family = "";
/** Police des notes : celle du site (Barlow), nette et lisible même en petit. */
export function tabFont(size: number) {
  if (!family && typeof document !== "undefined") family = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
  return `600 ${size}px ${family || "system-ui, sans-serif"}`;
}

/** Demi-largeur d'un symbole (repère logique) : sert à la gomme. */
export const SYM_HALF = 70;

/** Dessine le tableau entier dans un contexte de taille w × h (fond blanc compris). */
export function drawTableau(x: CanvasRenderingContext2D, strokes: Stroke[], w: number, h: number) {
  x.save();
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = "#f7f6f2";
  x.fillRect(0, 0, w, h);
  x.scale(w / TAB_W, h / TAB_H);
  x.lineCap = "round";
  x.lineJoin = "round";
  for (const s of strokes) drawStroke(x, s);
  x.restore();
}

export function drawStroke(x: CanvasRenderingContext2D, s: Stroke) {
  x.strokeStyle = s.c;
  x.fillStyle = s.c;
  if (s.t === "pen") {
    x.lineWidth = s.w;
    x.beginPath();
    if (s.p.length === 2) { x.arc(s.p[0], s.p[1], s.w / 2, 0, Math.PI * 2); x.fill(); return; }
    x.moveTo(s.p[0], s.p[1]);
    for (let i = 2; i < s.p.length; i += 2) x.lineTo(s.p[i], s.p[i + 1]);
    x.stroke();
  } else if (s.t === "text") {
    x.font = tabFont(s.s);
    x.textBaseline = "top";
    s.txt.split("\n").forEach((l, i) => x.fillText(l, s.x, s.y + i * s.s * 1.2));
  } else {
    x.save();
    x.translate(s.x, s.y);
    if (s.v) x.rotate(Math.PI / 2);
    x.lineWidth = s.w;
    sym(x, s.k);
    x.restore();
  }
}

/** Symboles normalisés, centrés sur l'origine, horizontaux, de -70 à 70 en x. */
function sym(x: CanvasRenderingContext2D, k: Sym) {
  const line = (...p: number[]) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
  const tri = () => { x.beginPath(); x.moveTo(-18, -22); x.lineTo(-18, 22); x.lineTo(18, 0); x.closePath(); x.stroke(); };
  switch (k) {
    case "resistance":
      line(-70, 0, -36, 0); line(36, 0, 70, 0);
      x.strokeRect(-36, -14, 72, 28);
      break;
    case "diode":
      line(-70, 0, -18, 0); line(18, 0, 70, 0); tri(); line(18, -22, 18, 22);
      break;
    case "led":
      line(-70, 0, -18, 0); line(18, 0, 70, 0); tri(); line(18, -22, 18, 22);
      line(0, -30, 22, -52); line(14, -30, 36, -52);
      line(22, -52, 12, -48); line(22, -52, 18, -42); line(36, -52, 26, -48); line(36, -52, 32, -42);
      break;
    case "pile":
      line(-70, 0, -8, 0); line(8, 0, 70, 0); line(-8, -30, -8, 30); line(8, -15, 8, 15);
      x.font = "600 22px sans-serif"; x.textBaseline = "middle"; x.fillText("+", -30, -26);
      break;
    case "condo":
      line(-70, 0, -8, 0); line(8, 0, 70, 0); line(-8, -26, -8, 26); line(8, -26, 8, 26);
      break;
    case "inter":
      line(-70, 0, -30, 0); line(30, 0, 70, 0); line(-30, 0, 26, -26);
      x.beginPath(); x.arc(-30, 0, 4, 0, Math.PI * 2); x.arc(30, 0, 4, 0, Math.PI * 2); x.fill();
      break;
    case "npn":
      x.beginPath(); x.arc(10, 0, 34, 0, Math.PI * 2); x.stroke();
      line(-70, 0, -6, 0); line(-6, -22, -6, 22);
      line(-6, -10, 26, -30, 26, -60); line(-6, 10, 26, 30, 26, 60);
      line(26, 30, 12, 29); line(26, 30, 20, 17);
      break;
    case "masse":
      line(-40, 0, 0, 0); line(0, -28, 0, 28); line(12, -18, 12, 18); line(24, -8, 24, 8);
      break;
  }
}

/** Le trait le plus récent touché au point (x, y), pour la gomme. */
export function hitStroke(strokes: Stroke[], px: number, py: number, r: number, measure?: (s: Extract<Stroke, { t: "text" }>) => number): number {
  for (let i = strokes.length - 1; i >= 0; i--) {
    const s = strokes[i];
    if (s.t === "pen") {
      const rr = r + s.w / 2;
      for (let j = 0; j < s.p.length; j += 2) {
        const ax = s.p[j], ay = s.p[j + 1];
        const bx = s.p[j + 2] ?? ax, by = s.p[j + 3] ?? ay;
        if (segDist(px, py, ax, ay, bx, by) <= rr) return i;
      }
    } else if (s.t === "text") {
      const lines = s.txt.split("\n");
      const w = measure ? measure(s) : Math.max(...lines.map((l) => l.length)) * s.s * 0.55;
      if (px >= s.x - r && px <= s.x + w + r && py >= s.y - r && py <= s.y + lines.length * s.s * 1.2 + r) return i;
    } else {
      const hx = s.v ? 64 : SYM_HALF, hy = s.v ? SYM_HALF : 64;
      if (Math.abs(px - s.x) <= hx + r && Math.abs(py - s.y) <= hy + r) return i;
    }
  }
  return -1;
}

function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax, dy = by - ay;
  const l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
