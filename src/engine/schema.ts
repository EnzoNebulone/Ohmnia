/**
 * Schémas dessinés par l'apprenant : des composants posés entre deux points d'une grille,
 * reliés par des fils. On en tire une netlist pour le moteur nodal, puis on corrige
 * selon le cahier des charges de la mission (voir conceptions.ts).
 */
import { solve, type Component } from "./circuit";
import { LEDS, type LedColor } from "./leds";
import { formatOhms } from "./e12";

export type Pt = readonly [number, number];
export type SKind = "pile" | "resistance" | "led" | "inter" | "inverseur" | "lampe" | "moteur" | "voltmetre" | "amperemetre" | "fil";

export interface SPart {
  id: string;
  kind: SKind;
  /** Pile : borne +. LED : anode. Inverseur : commun. */
  a: Pt;
  /** Pile : borne −. LED : cathode. Inverseur : sortie 1. */
  b: Pt;
  ohms?: number;
  color?: LedColor;
  closed?: boolean;
  /** Inverseur : 0 = commun relié à la sortie 1, 1 = à la sortie 2. */
  pos?: 0 | 1;
}

export interface Sheet { parts: SPart[] }

export const GRID = { cols: 15, rows: 9 };

export const key = (p: Pt) => `${p[0]},${p[1]}`;
const same = (p: Pt, q: Pt) => p[0] === q[0] && p[1] === q[1];

/** Sortie 2 d'un inverseur : un carreau à côté de la sortie 1, perpendiculairement. */
export function thirdPoint(p: Pick<SPart, "a" | "b">): Pt {
  const dx = Math.sign(p.b[0] - p.a[0]), dy = Math.sign(p.b[1] - p.a[1]);
  return [p.b[0] - dy, p.b[1] + dx];
}

/** Toutes les bornes d'un composant. */
export function terminals(p: SPart): Pt[] {
  return p.kind === "inverseur" ? [p.a, p.b, thirdPoint(p)] : [p.a, p.b];
}

/** Longueur minimale (en pas de grille) d'un composant : la place de son symbole. */
export const MIN_SPAN: Record<SKind, number> = { pile: 2, resistance: 2, led: 2, inter: 2, inverseur: 2, lampe: 2, moteur: 2, voltmetre: 2, amperemetre: 2, fil: 1 };

/** Peut-on poser cette pièce entre a et b ? Renvoie la raison sinon. */
export function canPlace(kind: SKind, a: Pt, b: Pt): string | null {
  if (same(a, b)) return "Choisis un second point différent du premier.";
  if (a[0] !== b[0] && a[1] !== b[1]) return "Trace à l'horizontale ou à la verticale.";
  const len = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  if (len < MIN_SPAN[kind]) return "Laisse au moins deux carreaux pour le symbole.";
  if (kind === "inverseur") {
    const c = thirdPoint({ a, b });
    if (c[0] < 0 || c[1] < 0 || c[0] >= GRID.cols || c[1] >= GRID.rows) return "Il faut un carreau libre à côté de la sortie pour la seconde position.";
  }
  return null;
}

const PREFIX: Record<SKind, string> = { pile: "G", resistance: "R", led: "D", inter: "S", inverseur: "K", lampe: "L", moteur: "M", voltmetre: "V", amperemetre: "A", fil: "" };

/** Repère affiché de chaque composant (R1, D1, S1…), dans l'ordre de pose. */
export function labels(sheet: Sheet): Record<string, string> {
  const n: Partial<Record<SKind, number>> = {};
  const out: Record<string, string> = {};
  for (const p of sheet.parts) {
    if (p.kind === "fil") continue;
    n[p.kind] = (n[p.kind] ?? 0) + 1;
    out[p.id] = `${PREFIX[p.kind]}${n[p.kind]}`;
  }
  return out;
}

export function segmentPoints(a: Pt, b: Pt): Pt[] {
  const pts: Pt[] = [];
  const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
  const len = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
  for (let i = 0; i <= len; i++) pts.push([a[0] + dx * i, a[1] + dy * i]);
  return pts;
}

/**
 * Les nœuds électriques : un fil relie tous les points de son segment (on peut s'y brancher en route),
 * un composant ne relie que ses bornes.
 */
export function nodesOf(sheet: Sheet): (p: Pt) => string {
  const parent = new Map<string, string>();
  const find = (k: string): string => {
    let r = k;
    while (parent.has(r) && parent.get(r) !== r) r = parent.get(r)!;
    return r;
  };
  const union = (x: string, y: string) => {
    const rx = find(x), ry = find(y);
    if (rx !== ry) parent.set(rx, ry);
  };
  for (const p of sheet.parts) {
    if (p.kind !== "fil") continue;
    for (const q of segmentPoints(p.a, p.b)) union(key(p.a), key(q));
  }
  return (p) => `n${find(key(p))}`;
}

export const VOLTMETRE_OHMS = 1e7;
export const AMPEREMETRE_OHMS = 0.1;
/** Une lampe ou un moteur est prévu pour la tension de la pile : 2 W pour la lampe, 3 W pour le moteur. */
export const loadOhms = (kind: "lampe" | "moteur", volts: number) => (volts * volts) / (kind === "lampe" ? 2 : 3);

export interface SimOpts { closed?: Record<string, boolean>; pos?: Record<string, 0 | 1>; without?: string[] }

export function netlist(sheet: Sheet, volts: number, opts: SimOpts = {}): Component[] {
  const node = nodesOf(sheet);
  const out: Component[] = [];
  for (const p of sheet.parts) {
    if (opts.without?.includes(p.id)) continue;
    const a = node(p.a), b = node(p.b);
    switch (p.kind) {
      case "pile": out.push({ kind: "source", id: p.id, plus: a, minus: b, volts }); break;
      case "resistance": out.push({ kind: "resistor", id: p.id, a, b, ohms: p.ohms ?? 1000, maxWatts: 0.25 }); break;
      case "led": out.push({ kind: "led", id: p.id, anode: a, cathode: b, color: p.color ?? "rouge" }); break;
      case "inter": out.push({ kind: "switch", id: p.id, a, b, closed: opts.closed?.[p.id] ?? !!p.closed }); break;
      case "inverseur": {
        const pos = opts.pos?.[p.id] ?? p.pos ?? 0;
        out.push({ kind: "switch", id: `${p.id}:1`, a, b, closed: pos === 0 });
        out.push({ kind: "switch", id: `${p.id}:2`, a, b: node(thirdPoint(p)), closed: pos === 1 });
        break;
      }
      case "lampe": case "moteur": out.push({ kind: "resistor", id: p.id, a, b, ohms: loadOhms(p.kind, volts), maxWatts: Infinity }); break;
      case "voltmetre": out.push({ kind: "resistor", id: p.id, a, b, ohms: VOLTMETRE_OHMS, maxWatts: Infinity }); break;
      case "amperemetre": out.push({ kind: "resistor", id: p.id, a, b, ohms: AMPEREMETRE_OHMS, maxWatts: Infinity }); break;
      case "fil": break;
    }
  }
  return out;
}

export interface LedState { id: string; label: string; color: LedColor; mA: number; lit: boolean; burnt: boolean; reversed: boolean }
export interface LoadState { id: string; label: string; kind: "lampe" | "moteur"; ratio: number; on: boolean }
export interface SimState {
  leds: LedState[];
  /** Lampes et moteurs : part de la tension nominale reçue. */
  loads: LoadState[];
  /** Tension lue par chaque voltmètre, en volts. */
  volts: Record<string, number>;
  /** Courant lu par chaque ampèremètre, en mA. */
  amps: Record<string, number>;
  /** Courant fourni par la pile, en mA. */
  sourceMA: number;
  short: boolean;
  overloaded: string[];
  /** Courant dans chaque composant, en mA. */
  currents: Record<string, number>;
}

/** Au-delà, la pile débite dans un court-circuit. */
export const SHORT_MA = 2000;
/** Une lampe éclaire à 80 % de sa tension nominale, un moteur tourne à 70 %. */
const ON_RATIO = { lampe: 0.8, moteur: 0.7 };

export function simulate(sheet: Sheet, volts: number, opts: SimOpts = {}): SimState {
  const parts = sheet.parts.filter((p) => !opts.without?.includes(p.id));
  const lab = labels(sheet);
  const off = (p: SPart): LedState => ({ id: p.id, label: lab[p.id], color: p.color ?? "rouge", mA: 0, lit: false, burnt: false, reversed: false });
  if (!parts.some((p) => p.kind === "pile")) {
    return {
      leds: parts.filter((p) => p.kind === "led").map(off),
      loads: parts.filter((p) => p.kind === "lampe" || p.kind === "moteur").map((p) => ({ id: p.id, label: lab[p.id], kind: p.kind as "lampe" | "moteur", ratio: 0, on: false })),
      volts: {}, amps: {}, sourceMA: 0, short: false, overloaded: [], currents: {},
    };
  }
  const r = solve(netlist(sheet, volts, opts));
  const src = parts.find((p) => p.kind === "pile")!;
  const sourceMA = Math.abs(r.components[src.id]?.current ?? 0) * 1000;
  const currents: Record<string, number> = {};
  for (const [id, c] of Object.entries(r.components)) currents[id] = Math.abs(c.current) * 1000;
  const leds = parts.filter((p) => p.kind === "led").map((p) => {
    const c = r.components[p.id];
    const mA = Math.max(0, c.current * 1000);
    return { ...off(p), mA, lit: !!c.conducting && mA > 0.5 && !c.burnt, burnt: !!c.burnt, reversed: -c.voltage > 1 };
  });
  const loads = parts.filter((p) => p.kind === "lampe" || p.kind === "moteur").map((p) => {
    const kind = p.kind as "lampe" | "moteur";
    const ratio = Math.abs(r.components[p.id].voltage) / volts;
    return { id: p.id, label: lab[p.id], kind, ratio, on: ratio >= ON_RATIO[kind] };
  });
  const vm: Record<string, number> = {}, am: Record<string, number> = {};
  for (const p of parts) {
    if (p.kind === "voltmetre") vm[p.id] = r.components[p.id].voltage;
    if (p.kind === "amperemetre") am[p.id] = Math.abs(r.components[p.id].current) * 1000;
  }
  const overloaded = parts.filter((p) => p.kind === "resistance" && r.components[p.id].overloaded).map((p) => p.id);
  return { leds, loads, volts: vm, amps: am, sourceMA, short: sourceMA > SHORT_MA, overloaded, currents };
}

/** Bornes reliées à rien : une patte en l'air. */
export function danglingEnds(sheet: Sheet): Pt[] {
  const count = new Map<string, number>();
  const bump = (p: Pt) => count.set(key(p), (count.get(key(p)) ?? 0) + 1);
  for (const p of sheet.parts) {
    if (p.kind === "fil") for (const q of segmentPoints(p.a, p.b)) bump(q);
    else terminals(p).forEach(bump);
  }
  const out: Pt[] = [];
  for (const p of sheet.parts) for (const q of p.kind === "fil" ? [p.a, p.b] : terminals(p)) if ((count.get(key(q)) ?? 0) < 2) out.push(q);
  return out;
}

/** Points où trois liaisons ou plus se rejoignent : on y dessine un point de jonction. */
export function junctions(sheet: Sheet): Pt[] {
  const deg = new Map<string, number>();
  const add = (p: Pt, n: number) => deg.set(key(p), (deg.get(key(p)) ?? 0) + n);
  for (const p of sheet.parts) {
    if (p.kind === "fil") {
      const pts = segmentPoints(p.a, p.b);
      pts.forEach((q, i) => add(q, i === 0 || i === pts.length - 1 ? 1 : 2));
    } else terminals(p).forEach((q) => add(q, 1));
  }
  return [...deg.entries()].filter(([, n]) => n >= 3).map(([k]) => k.split(",").map(Number) as unknown as Pt);
}

export function partLabel(p: SPart, volts: number): string {
  switch (p.kind) {
    case "pile": return `${volts} V`;
    case "resistance": return formatOhms(p.ohms ?? 1000);
    case "led": return LEDS[p.color ?? "rouge"].name;
    case "inter": return p.closed ? "fermé" : "ouvert";
    case "inverseur": return `position ${(p.pos ?? 0) + 1}`;
    case "lampe": return `${volts} V · 2 W`;
    case "moteur": return `${volts} V · 3 W`;
    case "voltmetre": return "V";
    case "amperemetre": return "mA";
    case "fil": return "";
  }
}

/** Pour les tests et les corrigés : un schéma juste se dessine aussi en code. */
export function sheetOf(parts: Omit<SPart, "id">[]): Sheet {
  return { parts: parts.map((p, i) => ({ ...p, id: `p${i}` })) };
}
