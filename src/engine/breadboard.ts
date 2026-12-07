/**
 * Breadboard virtuelle : trous, bandes de contact, pièces posées et mesures au multimètre.
 *
 * Une breadboard de 30 colonnes : deux moitiés de 5 rangées (a à e, f à j), où les 5 trous
 * d'une même colonne d'une moitié sont reliés, et quatre rails d'alimentation qui courent
 * sur toute la longueur (T+ et T− en haut, B+ et B− en bas). La pile arrive par un bornier
 * à vis sur les rails du haut ; ceux du bas ne sont alimentés que si on les relie.
 */
import { solve, type Component, type SimMemory, type SolveResult, type Wave } from "./circuit";
import type { LedColor } from "./leds";

export const COLS = 30;
export const ROWS = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"] as const;
export const RAILS = ["T+", "T-", "B-", "B+"] as const;
export type Rail = (typeof RAILS)[number];

/** « c12 » pour un trou du milieu, « T+:12 » pour un trou de rail. */
export type HoleId = string;

/** Les rails ont des groupes de 5 trous : pas de trou sur les colonnes multiples de 6. */
export const railHasHole = (col: number) => col % 6 !== 0;

export function allHoles(): HoleId[] {
  const out: HoleId[] = [];
  for (let c = 1; c <= COLS; c++) for (const r of ROWS) out.push(`${r}${c}`);
  for (const rail of RAILS) for (let c = 1; c <= COLS; c++) if (railHasHole(c)) out.push(`${rail}:${c}`);
  return out;
}

export interface HoleInfo { rail?: Rail; row?: string; col: number }

export function parseHole(h: HoleId): HoleInfo | null {
  const m = /^(T\+|T-|B\+|B-):(\d+)$/.exec(h);
  if (m) {
    const col = +m[2];
    return col >= 1 && col <= COLS && railHasHole(col) ? { rail: m[1] as Rail, col } : null;
  }
  const n = /^([a-j])(\d+)$/.exec(h);
  if (n) {
    const col = +n[2];
    return col >= 1 && col <= COLS ? { row: n[1], col } : null;
  }
  return null;
}

/** La bande de contact d'un trou : tous les trous qu'elle relie ont le même nom de bande. */
export function stripOf(h: HoleId): string {
  const p = parseHole(h);
  if (!p) throw new Error(`Trou inconnu : ${h}`);
  if (p.rail) return p.rail;
  return `${p.row! <= "e" ? "H" : "L"}${p.col}`;
}

/** Les trous d'une même bande, pour les mettre en évidence au survol. */
export function holesOfStrip(strip: string): HoleId[] {
  if ((RAILS as readonly string[]).includes(strip)) {
    const out: HoleId[] = [];
    for (let c = 1; c <= COLS; c++) if (railHasHole(c)) out.push(`${strip}:${c}`);
    return out;
  }
  const col = +strip.slice(1);
  const rows = strip[0] === "H" ? ROWS.slice(0, 5) : ROWS.slice(5);
  return rows.map((r) => `${r}${col}`);
}

export const holeLabel = (h: HoleId) => {
  const p = parseHole(h);
  if (!p) return h;
  if (p.rail) return `rail ${p.rail.replace("-", "−")} ${p.rail[0] === "T" ? "haut" : "bas"}, colonne ${p.col}`;
  return `${p.row}${p.col}`;
};

export type PartKind = "resistor" | "led" | "wire" | "capacitor" | "diode" | "transistor";

export interface Part {
  id: string;
  kind: PartKind;
  /** Pour une LED : a est l'anode (patte longue), b la cathode. */
  a: HoleId;
  b: HoleId;
  ohms?: number;
  color?: LedColor;
  /** Couleur de gaine d'un fil. */
  wire?: string;
  /** Condensateur, en farads (électrolytique dès 1 µF : a est la borne +). */
  farads?: number;
  /** LED grillée, condensateur éclaté : ne conduit plus. */
  dead?: boolean;
  /** Transistor en boîtier TO-92, face plate vers soi : a = émetteur, trou du milieu = base, b = collecteur. */
  bjt?: "npn" | "pnp";
  /** FET en boîtier TO-92, face plate vers soi : a = source, trou du milieu = grille, b = drain. */
  fet?: "nmos" | "pmos" | "njfet";
}

/** Ce qu'on peut piquer en boîtier TO-92. */
export type Q3 = "npn" | "pnp" | "nmos" | "pmos" | "njfet";
export const isFetQ = (t: string): t is "nmos" | "pmos" | "njfet" => t === "nmos" || t === "pmos" || t === "njfet";
/** Références réalistes de chaque petit transistor. */
export const Q3_REF: Record<Q3, string> = { npn: "2N3904", pnp: "2N3906", nmos: "2N7000", pmos: "BS250", njfet: "J113" };

/** Le trou du milieu d'un transistor : sa base. */
export function midHole(p: Pick<Part, "a" | "b">): HoleId {
  const a = parseHole(p.a)!, b = parseHole(p.b)!;
  return `${a.row}${(a.col + b.col) / 2}`;
}

/** Tous les trous qu'occupe une pièce. */
export const holesOf = (p: Part): HoleId[] => (p.kind === "transistor" ? [p.a, midHole(p), p.b] : [p.a, p.b]);

export interface Board {
  parts: Part[];
  /** Interrupteur de la pile. */
  power: boolean;
  volts: number;
  /** Les fils de la pile sont-ils raccordés au bornier ? */
  supply: boolean;
  /** Générateur de signaux à la place de la pile. */
  gen?: Generator;
}

export interface Generator { wave: Wave; /** Résistance interne (50 Ω pour un GBF, presque rien pour un transformateur). */ ohms: number; label: string }

/** Un électrolytique : polarisé, 25 V au plus. */
export const electro = (f: number) => f >= 1e-6;


/** Le circuit que voit le moteur : nœuds = bandes de contact. */
export function netlist(board: Board, opts: { withSource?: boolean } = {}): Component[] {
  const comps: Component[] = [];
  const withSource = opts.withSource ?? board.power;
  if (withSource && board.supply) {
    comps.push(board.gen
      ? { kind: "source", id: "pile", plus: "T+", minus: "T-", volts: 0, internalOhms: board.gen.ohms, wave: board.gen.wave }
      : { kind: "source", id: "pile", plus: "T+", minus: "T-", volts: board.volts, internalOhms: 1.5 });
  }
  for (const p of board.parts) {
    const a = stripOf(p.a);
    const b = stripOf(p.b);
    if (p.kind === "wire") comps.push({ kind: "wire", id: p.id, a, b });
    else if (p.kind === "resistor") comps.push({ kind: "resistor", id: p.id, a, b, ohms: p.ohms ?? 1000, maxWatts: 0.25 });
    else if (p.kind === "capacitor") { if (!p.dead) comps.push({ kind: "capacitor", id: p.id, a, b, farads: p.farads ?? 1e-4, polarized: electro(p.farads ?? 1e-4), maxVolts: 25 }); }
    else if (p.kind === "diode") comps.push({ kind: "diode", id: p.id, anode: a, cathode: b, vf: 0.7, rs: 0.5, imax: 30 });
    else if (p.kind === "transistor" && p.fet) {
      // Petits MOSFET TO-92 : 200 mA et 0,4 W au plus.
      if (!p.dead) comps.push({ kind: "fet", id: p.id, type: p.fet, s: a, g: stripOf(midHole(p)), d: b, ...(p.fet === "njfet" ? {} : { idMax: 0.2, pMax: 0.4 }) });
    }
    else if (p.kind === "transistor") { if (!p.dead) comps.push({ kind: "bjt", id: p.id, type: p.bjt ?? "npn", e: a, b: stripOf(midHole(p)), c: b }); }
    else if (!p.dead) comps.push({ kind: "led", id: p.id, anode: a, cathode: b, color: p.color ?? "rouge" });
  }
  return comps;
}

export interface BoardState {
  /** Tension de chaque bande, par rapport au − de la pile. */
  volts: Record<string, number>;
  parts: Record<string, { current: number; voltage: number; power: number; lit?: boolean; burnt?: boolean; overloaded?: boolean; /** Transistor : courant de base. */ ib?: number }>;
  sourceCurrent: number;
  /** Pile en court-circuit (plus de 1 A). */
  short: boolean;
}

/** Multimètre branché en ampèremètre : il ferme le circuit entre ses sondes. */
export interface Probes { mode: MeterMode; red: HoleId | null; black: HoleId | null }

export function simulate(board: Board, probes?: Probes): BoardState {
  const comps = netlist(board);
  if (probes?.mode === "A" && probes.red && probes.black && stripOf(probes.red) !== stripOf(probes.black)) {
    comps.push({ kind: "resistor", id: "__shunt", a: stripOf(probes.red), b: stripOf(probes.black), ohms: 0.05, maxWatts: 1e9 });
  }
  const empty: BoardState = { volts: {}, parts: {}, sourceCurrent: 0, short: false };
  if (!comps.some((c) => c.kind === "source")) return empty;
  const r = solve(comps, "T-");
  const parts: BoardState["parts"] = {};
  for (const p of board.parts) {
    const c = r.components[p.id];
    if (!c) continue;
    parts[p.id] = {
      current: c.current, voltage: c.voltage, power: c.power,
      lit: c.kind === "led" ? c.conducting && c.current > 0.0005 : undefined,
      burnt: c.burnt, overloaded: c.overloaded, ...(c.ib !== undefined ? { ib: c.ib } : {}),
    };
  }
  const sourceCurrent = r.components.pile?.current ?? 0;
  return { volts: r.voltages, parts, sourceCurrent, short: sourceCurrent > 1 };
}

/** Le circuit change-t-il avec le temps (condensateur, signal) ? */
export const isLive = (board: Board) => !!board.gen || board.parts.some((p) => p.kind === "capacitor" && !p.dead);

function stateOf(board: Board, r: SolveResult): BoardState {
  const parts: BoardState["parts"] = {};
  for (const p of board.parts) {
    const c = r.components[p.id];
    if (!c) continue;
    parts[p.id] = { current: c.current, voltage: c.voltage, power: c.power, lit: c.kind === "led" ? c.conducting && c.current > 0.0005 : undefined, burnt: c.burnt, overloaded: c.overloaded, ...(c.ib !== undefined ? { ib: c.ib } : {}) };
  }
  const sourceCurrent = r.components.pile?.current ?? 0;
  return { volts: r.voltages, parts, sourceCurrent, short: Math.abs(sourceCurrent) > 1 };
}

/** Un pas de simulation dans le temps : la mémoire des condensateurs avance. */
export function stepBoard(board: Board, mem: SimMemory, t: number, dt: number, probes?: Probes): BoardState {
  const comps = netlist(board);
  if (probes?.mode === "A" && probes.red && probes.black && stripOf(probes.red) !== stripOf(probes.black)) {
    comps.push({ kind: "resistor", id: "__shunt", a: stripOf(probes.red), b: stripOf(probes.black), ohms: 0.05, maxWatts: 1e9 });
  }
  if (!comps.length) return { volts: {}, parts: {}, sourceCurrent: 0, short: false };
  const r = solve(comps, "T-", { t, dt, mem });
  for (const c of comps) if (c.kind === "capacitor") mem.vc[c.id] = r.components[c.id].voltage;
  const s = stateOf(board, r);
  const sh = r.components.__shunt;
  if (sh) s.parts.__shunt = { current: sh.current, voltage: sh.voltage, power: sh.power };
  return s;
}

/** Moyenne de plusieurs états : ce que voit l'œil (LED) et ce qu'affiche un multimètre. */
export function averageStates(states: BoardState[]): BoardState {
  const n = Math.max(states.length, 1);
  const last = states.at(-1) ?? { volts: {}, parts: {}, sourceCurrent: 0, short: false };
  const volts: Record<string, number> = {};
  for (const k of Object.keys(last.volts)) volts[k] = states.reduce((s, x) => s + (x.volts[k] ?? 0), 0) / n;
  const parts: BoardState["parts"] = {};
  for (const [id, p] of Object.entries(last.parts)) {
    const cur = states.reduce((s, x) => s + (x.parts[id]?.current ?? 0), 0) / n;
    const pow = states.reduce((s, x) => s + (x.parts[id]?.power ?? 0), 0) / n;
    parts[id] = { ...p, current: cur, power: pow, lit: p.lit === undefined ? undefined : cur > 0.0005, burnt: states.some((x) => x.parts[id]?.burnt) && (p.lit === undefined || cur > 0.03), overloaded: pow > 0.25 && p.overloaded !== undefined };
  }
  const src = states.reduce((s, x) => s + Math.abs(x.sourceCurrent), 0) / n;
  return { volts, parts, sourceCurrent: src, short: src > 1 };
}

export type MeterMode = "V" | "A" | "ohm" | "beep";

export interface MeterReading {
  /** Valeur dans l'unité du calibre (V, mA ou Ω). NaN si hors calibre. */
  value: number;
  display: string;
  /** Message d'avertissement éventuel (mesure faussée, fusible…). */
  warning?: string;
  beep?: boolean;
  fuseBlown?: boolean;
}

const fr = (x: number, d: number) => x.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });

/** Ce qu'affiche le multimètre, sonde rouge sur `red`, sonde noire sur `black`. */
export function measure(board: Board, mode: MeterMode, red: HoleId, black: HoleId): MeterReading {
  const nr = stripOf(red);
  const nb = stripOf(black);
  if (mode === "V") {
    const s = simulate(board);
    const v = (s.volts[nr] ?? 0) - (s.volts[nb] ?? 0);
    return { value: v, display: `${fr(v, 2)} V` };
  }
  if (mode === "A") {
    // Le multimètre en ampèremètre est un fil de 0,05 Ω entre les sondes.
    const comps = netlist(board);
    if (!comps.some((c) => c.kind === "source") || nr === nb) return { value: 0, display: "0,0 mA" };
    comps.push({ kind: "resistor", id: "__shunt", a: nr, b: nb, ohms: 0.05, maxWatts: 1e9 });
    const r = solve(comps, "T-");
    const i = r.components.__shunt.current;
    if (Math.abs(i) > 0.4) {
      return { value: NaN, display: "FUSE", fuseBlown: true, warning: `${fr(Math.abs(i), 1)} A à travers le multimètre : son fusible a fondu. Un ampèremètre se branche en série, jamais aux bornes d'un composant.` };
    }
    return { value: i * 1000, display: `${fr(i * 1000, 1)} mA` };
  }
  // Ohmmètre et testeur de continuité : le multimètre injecte son propre petit courant.
  const warning = board.power && board.supply ? "Circuit sous tension : la mesure de résistance est faussée et peut abîmer l'appareil. Coupe l'alimentation d'abord." : undefined;
  const comps = netlist(board, { withSource: false });
  if (nr === nb) return { value: 0, display: mode === "beep" ? "0 Ω" : "0,0 Ω", beep: mode === "beep", warning };
  comps.push({ kind: "source", id: "__ohm", plus: nr, minus: nb, volts: 0.5, internalOhms: 1e-3 });
  const r = solve(comps, nb);
  const i = r.components.__ohm.current;
  const ohms = i > 1e-8 ? 0.5 / i : Infinity;
  if (!Number.isFinite(ohms) || ohms > 20e6) return { value: NaN, display: "OL", warning };
  if (mode === "beep") return { value: ohms, display: `${Math.round(ohms)} Ω`, beep: ohms < 50, warning };
  const display = ohms >= 1000 ? `${fr(ohms / 1000, 2)} kΩ` : `${fr(ohms, 1)} Ω`;
  return { value: ohms, display, warning };
}

/** Deux trous valides et différents, et pas déjà pris par une autre patte. */
export function canPlace(board: Board, a: HoleId, b: HoleId): string | null {
  if (!parseHole(a) || !parseHole(b)) return "Trou inconnu.";
  if (a === b) return "Les deux pattes ne peuvent pas aller dans le même trou.";
  const used = new Set(board.parts.flatMap(holesOf));
  if (used.has(a) || used.has(b)) return "Ce trou est déjà occupé.";
  return null;
}

/** Un transistor TO-92 : trois trous voisins d'une même rangée (émetteur, base, collecteur). */
export function canPlaceTransistor(board: Board, a: HoleId, b: HoleId): string | null {
  const pa = parseHole(a), pb = parseHole(b);
  if (!pa || !pb || pa.rail || pb.rail) return "Un transistor se pique dans la zone centrale, pas sur un rail.";
  if (pa.row !== pb.row || Math.abs(pa.col - pb.col) !== 2) return "Ses trois pattes vont dans trois trous voisins d'une même rangée : clique l'émetteur, puis le trou deux colonnes plus loin (collecteur).";
  const used = new Set(board.parts.flatMap(holesOf));
  if ([a, midHole({ a, b }), b].some((h) => used.has(h))) return "Un de ces trous est déjà occupé.";
  return null;
}
