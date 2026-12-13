import { GRID, aopPins, key, terminals, type Grid, type Pt, type SPart, type Sheet } from "./schema";

/**
 * Les gestes de l'éditeur de schéma : déplacer et faire pivoter des éléments déjà posés,
 * sans casser les liaisons. Un fil accroché par son bout suit (il s'étire, ou se coude en L) ;
 * une borne qui touchait autre chose qu'un bout de fil laisse un fil de liaison derrière elle.
 */

const same = (p: Pt, q: Pt) => p[0] === q[0] && p[1] === q[1];

/** Le point est-il strictement à l'intérieur du fil (pas sur un bout) ? */
function insideWire(w: SPart, t: Pt): boolean {
  const [a, b] = [w.a, w.b];
  if (same(a, t) || same(b, t)) return false;
  if (a[0] === b[0]) return t[0] === a[0] && t[1] > Math.min(a[1], b[1]) && t[1] < Math.max(a[1], b[1]);
  if (a[1] === b[1]) return t[1] === a[1] && t[0] > Math.min(a[0], b[0]) && t[0] < Math.max(a[0], b[0]);
  return false;
}

/** Un fil de a à b : droit s'il est aligné, sinon deux segments en L (d'abord à l'horizontale). */
function wiresBetween(a: Pt, b: Pt, id: () => string, horizontalFirst = true): SPart[] {
  if (same(a, b)) return [];
  if (a[0] === b[0] || a[1] === b[1]) return [{ id: id(), kind: "fil", a, b }];
  const corner: Pt = horizontalFirst ? [b[0], a[1]] : [a[0], b[1]];
  return [{ id: id(), kind: "fil", a, b: corner }, { id: id(), kind: "fil", a: corner, b }];
}

/** Applique une transformation de la grille à une pièce, bornes comprises. */
function mapPart(p: SPart, f: (q: Pt) => Pt): SPart {
  const out: SPart = { ...p, a: f(p.a), b: f(p.b) };
  // Les entrées d'un AOP sont rangées « − en haut » : après une rotation, on garde chaque entrée à sa place électrique.
  if (p.kind === "aop") {
    const want = f(aopPins(p).inm);
    if (!same(aopPins(out).inm, want)) out.pos = p.pos === 1 ? 0 : 1;
  }
  return out;
}

let seq = 0;
const newId = () => `w${Date.now().toString(36)}${(seq++).toString(36)}`;

/**
 * Transforme les pièces choisies (déplacement, rotation) et recâble autour d'elles.
 * Renvoie la nouvelle feuille, ou la raison du refus.
 */
export function transformParts(sheet: Sheet, ids: ReadonlySet<string>, f: (q: Pt) => Pt, grid: Grid = GRID): { sheet: Sheet } | { error: string } {
  const inGrid = (c: Pt) => c[0] >= 0 && c[1] >= 0 && c[0] < grid.cols && c[1] < grid.rows;
  const moved = new Map<string, SPart>();
  for (const p of sheet.parts) if (ids.has(p.id)) moved.set(p.id, mapPart(p, f));
  if (!moved.size) return { sheet };
  for (const p of moved.values()) if (!terminals(p).every(inGrid)) return { error: "Ça sortirait de la feuille." };

  // Les bornes qui bougent : ancienne place → nouvelle place.
  const shifts = new Map<string, [Pt, Pt]>();
  for (const p of sheet.parts) {
    if (!ids.has(p.id)) continue;
    const before = terminals(p), after = terminals(moved.get(p.id)!);
    before.forEach((t, i) => { if (!same(t, after[i])) shifts.set(key(t), [t, after[i]]); });
  }

  const fixed = sheet.parts.filter((p) => !ids.has(p.id));
  // Un bout de fil fixe posé sur une borne qui bouge : il suit, si rien d'autre ne tient à ce point.
  const stretch = new Map<string, Pt>();
  const links: SPart[] = [];
  for (const [k, [from, to]] of shifts) {
    const ends = fixed.filter((p) => p.kind === "fil" && (same(p.a, from) || same(p.b, from)));
    const others = fixed.some((p) => (p.kind !== "fil" && terminals(p).some((t) => same(t, from))) || (p.kind === "fil" && insideWire(p, from)));
    if (ends.length && !others) stretch.set(k, to);
    else if (ends.length || others) links.push(...wiresBetween(from, to, newId));
  }

  const parts: SPart[] = [];
  for (const p of sheet.parts) {
    if (ids.has(p.id)) { parts.push(moved.get(p.id)!); continue; }
    if (p.kind !== "fil") { parts.push(p); continue; }
    const a = stretch.get(key(p.a)) ?? p.a, b = stretch.get(key(p.b)) ?? p.b;
    if (a === p.a && b === p.b) { parts.push(p); continue; }
    // Le fil garde son sens d'origine depuis son bout resté fixe.
    const horizontal = p.a[1] === p.b[1];
    const pieces = a === p.a ? wiresBetween(a, b, newId, horizontal) : b === p.b ? wiresBetween(b, a, newId, horizontal) : wiresBetween(a, b, newId, horizontal);
    if (pieces.length) pieces[0] = { ...pieces[0], id: p.id };
    parts.push(...pieces);
  }
  parts.push(...links);
  return { sheet: { parts } };
}

/** Décale les pièces choisies de (dx, dy) carreaux. */
export const moveParts = (sheet: Sheet, ids: ReadonlySet<string>, dx: number, dy: number, grid?: Grid) =>
  transformParts(sheet, ids, (q) => [q[0] + dx, q[1] + dy], grid);

/** Le cadre des bornes des pièces choisies. */
export function boundsOf(parts: SPart[]): { x0: number; y0: number; x1: number; y1: number } | null {
  const pts = parts.flatMap(terminals);
  if (!pts.length) return null;
  return { x0: Math.min(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), x1: Math.max(...pts.map((p) => p[0])), y1: Math.max(...pts.map((p) => p[1])) };
}

/**
 * Fait pivoter les pièces choisies d'un quart de tour (sens horaire à l'écran) autour du centre de leur cadre.
 * Si le résultat déborde, on le recale dans la feuille.
 */
export function rotateParts(sheet: Sheet, ids: ReadonlySet<string>, grid: Grid = GRID): { sheet: Sheet } | { error: string } {
  const sel = sheet.parts.filter((p) => ids.has(p.id));
  const bb = boundsOf(sel);
  if (!bb) return { sheet };
  const cx = Math.round((bb.x0 + bb.x1) / 2), cy = Math.round((bb.y0 + bb.y1) / 2);
  const rot = (q: Pt): Pt => [cx - (q[1] - cy), cy + (q[0] - cx)];
  // Cadre après rotation, pour recaler dans la feuille.
  const turned = boundsOf(sel.map((p) => mapPart(p, rot)))!;
  const dx = turned.x0 < 0 ? -turned.x0 : turned.x1 >= grid.cols ? grid.cols - 1 - turned.x1 : 0;
  const dy = turned.y0 < 0 ? -turned.y0 : turned.y1 >= grid.rows ? grid.rows - 1 - turned.y1 : 0;
  const r = transformParts(sheet, ids, (q) => { const t = rot(q); return [t[0] + dx, t[1] + dy]; }, grid);
  return "error" in r ? { error: "Pas la place de le faire pivoter ici : décale-le d'abord." } : r;
}

/** Les pièces entièrement dans le rectangle (coordonnées de grille, bornes comprises). */
export function partsInRect(sheet: Sheet, x0: number, y0: number, x1: number, y1: number): string[] {
  const [l, r] = [Math.min(x0, x1), Math.max(x0, x1)], [t, b] = [Math.min(y0, y1), Math.max(y0, y1)];
  return sheet.parts.filter((p) => terminals(p).every((q) => q[0] >= l && q[0] <= r && q[1] >= t && q[1] <= b)).map((p) => p.id);
}
