/**
 * Schémas dessinés par l'apprenant : des composants posés entre deux points d'une grille,
 * reliés par des fils. On en tire une netlist pour le moteur nodal, puis on corrige
 * selon le cahier des charges de la mission (voir conceptions.ts).
 */
import { OP_MODELS, solve, transient, type Component, type OpModel, type Trace, type Wave } from "./circuit";
import { LEDS, type LedColor } from "./leds";
import { formatOhms } from "./e12";
import { ctnOhms, ldrOhms, relayCoilOhms, RELAY_PULL_IN, BUZZER_OHMS, BUZZER_MIN_V } from "./passifs";
export { ctnOhms, ldrOhms, relayCoilOhms, RELAY_PULL_IN, FUSE_OHMS, BUZZER_OHMS, BUZZER_MIN_V } from "./passifs";

export type Pt = readonly [number, number];
export type SKind = "pile" | "resistance" | "led" | "inter" | "inverseur" | "lampe" | "moteur" | "voltmetre" | "amperemetre" | "fil"
  | "condensateur" | "diode" | "zener" | "bobine" | "gbf" | "oscillo" | "transfo" | "charge" | "npn" | "pnp" | "nmos" | "pmos" | "njfet" | "aop"
  | "pot" | "ctn" | "ldr" | "relais" | "ecouteur" | "fusible" | "schottky" | "buzzer";

export interface SPart {
  id: string;
  kind: SKind;
  /** Pile : borne +. LED : anode. Inverseur : commun. Transistor : base. */
  a: Pt;
  /** Pile : borne −. LED : cathode. Inverseur : sortie 1. Transistor : centre du symbole, un carreau après la base. */
  b: Pt;
  ohms?: number;
  color?: LedColor;
  closed?: boolean;
  /** Inverseur : 0 = commun relié à la sortie 1, 1 = à la sortie 2. Transistor : 1 = collecteur et émetteur retournés. */
  pos?: 0 | 1;
  /** Résistance : puissance admissible, en watts (0,25 W par défaut). */
  watts?: number;
  /** Condensateur, en farads. */
  farads?: number;
  /** Bobine, en henrys. */
  henries?: number;
  /** Zener : tension de claquage. */
  vz?: number;
  /** Générateur de signaux : a = sortie, b = masse. */
  wave?: Wave;
  /** Oscilloscope : voie 1 ou 2 ; a = pointe, b = pince de masse. */
  ch?: 1 | 2;
  /** Transformateur : tension secondaire pour 230 V au primaire. */
  secondary?: number;
  /** Transistor : gain en courant (150 par défaut). */
  beta?: number;
  /** FET : tension de seuil (MOSFET, positive) ou de pincement (JFET, négative). */
  vth?: number;
  /** AOP : modèle (TL071 par défaut). */
  model?: OpModel;
  /** AOP : alimentation symétrique (rails absolus, ±12 V par défaut) ; single = alimenté entre la masse et la pile. */
  rails?: [number, number];
  single?: boolean;
  /** Potentiomètre : position du curseur, de 0 (côté a) à 1 (côté b). */
  ratio?: number;
  /** Thermistance CTN : température essayée dans l'éditeur, en °C. */
  temp?: number;
  /** Photorésistance : éclairement essayé dans l'éditeur, en lux. */
  lux?: number;
  /** Relais : tension nominale de la bobine. Fusible : calibre en ampères. */
  rating?: number;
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

/** Secondaire d'un transformateur : deux carreaux à côté du primaire, perpendiculairement. */
export function secondaryOf(p: Pick<SPart, "a" | "b">): [Pt, Pt] {
  const dx = Math.sign(p.b[0] - p.a[0]), dy = Math.sign(p.b[1] - p.a[1]);
  return [[p.a[0] - 2 * dy, p.a[1] + 2 * dx], [p.b[0] - 2 * dy, p.b[1] + 2 * dx]];
}

/** Curseur d'un potentiomètre : un carreau à côté du milieu de la piste. */
export function wiperOf(p: Pick<SPart, "a" | "b">): Pt {
  const dx = Math.sign(p.b[0] - p.a[0]), dy = Math.sign(p.b[1] - p.a[1]);
  const mx = (p.a[0] + p.b[0]) / 2, my = (p.a[1] + p.b[1]) / 2;
  return [mx - dy, my + dx];
}

/** Collecteur et émetteur d'un transistor : de part et d'autre du centre, perpendiculairement à la base. */
export function bjtPins(p: Pick<SPart, "a" | "b" | "pos">): { c: Pt; e: Pt } {
  const dx = Math.sign(p.b[0] - p.a[0]), dy = Math.sign(p.b[1] - p.a[1]);
  const up: Pt = [p.b[0] + dy, p.b[1] - dx], down: Pt = [p.b[0] - dy, p.b[1] + dx];
  return p.pos === 1 ? { c: down, e: up } : { c: up, e: down };
}
export const isBjt = (k: SKind): k is "npn" | "pnp" => k === "npn" || k === "pnp";
export const isFet = (k: SKind): k is "nmos" | "pmos" | "njfet" => k === "nmos" || k === "pmos" || k === "njfet";
/** Composant à trois pattes posé comme un transistor : base ou grille en a, collecteur ou drain d'un côté, émetteur ou source de l'autre. */
export const isTri = (k: SKind) => isBjt(k) || isFet(k);

/**
 * Bornes d'un AOP : a = sortie (pointe du triangle), b = milieu du dos, deux carreaux plus loin.
 * Les entrées sont de part et d'autre du dos : l'entrée − en haut (ou à gauche) par défaut, pos 1 les échange.
 */
export function aopPins(p: Pick<SPart, "a" | "b" | "pos">): { out: Pt; inm: Pt; inp: Pt } {
  const dx = Math.sign(p.b[0] - p.a[0]), dy = Math.sign(p.b[1] - p.a[1]);
  const one: Pt = [p.b[0] - dy, p.b[1] + dx], two: Pt = [p.b[0] + dy, p.b[1] - dx];
  // On met l'entrée − du côté du haut de la feuille (ou de la gauche si l'AOP est vertical).
  const topFirst = one[1] < two[1] || (one[1] === two[1] && one[0] < two[0]);
  const [m, q] = topFirst ? [one, two] : [two, one];
  return p.pos === 1 ? { out: p.a, inm: q, inp: m } : { out: p.a, inm: m, inp: q };
}

/** Toutes les bornes d'un composant. */
export function terminals(p: SPart): Pt[] {
  if (p.kind === "aop") {
    const { out, inm, inp } = aopPins(p);
    return [out, inm, inp];
  }
  if (isTri(p.kind)) {
    const { c, e } = bjtPins(p);
    return [p.a, c, e];
  }
  if (p.kind === "pot") return [p.a, p.b, wiperOf(p)];
  return p.kind === "inverseur" ? [p.a, p.b, thirdPoint(p)] : p.kind === "transfo" || p.kind === "relais" ? [p.a, p.b, ...secondaryOf(p)] : [p.a, p.b];
}

/** Longueur minimale (en pas de grille) d'un composant : la place de son symbole. */
export const MIN_SPAN: Record<SKind, number> = {
  pile: 2, resistance: 2, led: 2, inter: 2, inverseur: 2, lampe: 2, moteur: 2, voltmetre: 2, amperemetre: 2, fil: 1,
  condensateur: 2, diode: 2, zener: 2, bobine: 2, gbf: 2, oscillo: 2, transfo: 2, charge: 2, npn: 1, pnp: 1, nmos: 1, pmos: 1, njfet: 1, aop: 2,
  pot: 2, ctn: 2, ldr: 2, relais: 2, ecouteur: 2, fusible: 2, schottky: 2, buzzer: 2,
};
export interface Grid { cols: number; rows: number }

/** Peut-on poser cette pièce entre a et b ? Renvoie la raison sinon. */
export function canPlace(kind: SKind, a: Pt, b: Pt, grid: Grid = GRID): string | null {
  const inGrid = (c: Pt) => c[0] >= 0 && c[1] >= 0 && c[0] < grid.cols && c[1] < grid.rows;
  if (same(a, b)) return "Choisis un second point différent du premier.";
  if (a[0] !== b[0] && a[1] !== b[1]) return "Trace à l'horizontale ou à la verticale.";
  const len = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  if (len < MIN_SPAN[kind]) return "Laisse au moins deux carreaux pour le symbole.";
  if (isTri(kind)) {
    if (len !== 1) return "Le transistor se pose en deux clics voisins : la base, puis le carreau d'à côté.";
    const { c, e } = bjtPins({ a, b });
    if (!inGrid(c) || !inGrid(e)) return "Il faut un carreau libre de chaque côté pour le collecteur et l'émetteur.";
  }
  if (kind === "aop") {
    if (len !== 2) return "L'AOP se pose en deux clics : la sortie, puis le milieu de ses entrées, deux carreaux plus loin.";
    const { inm, inp } = aopPins({ a, b });
    if (!inGrid(inm) || !inGrid(inp)) return "Il faut un carreau libre de chaque côté du dos de l'AOP pour ses deux entrées.";
  }
  if (kind === "inverseur") {
    const c = thirdPoint({ a, b });
    if (!inGrid(c)) return "Il faut un carreau libre à côté de la sortie pour la seconde position.";
  }
  if (kind === "transfo") {
    if (len !== 2) return "Le primaire du transformateur fait exactement deux carreaux.";
    if (!secondaryOf({ a, b }).every(inGrid)) return "Il faut deux carreaux libres à côté du primaire pour le secondaire.";
  }
  if (kind === "relais") {
    if (len !== 2) return "La bobine du relais fait exactement deux carreaux.";
    if (!secondaryOf({ a, b }).every(inGrid)) return "Il faut deux carreaux libres à côté de la bobine pour le contact.";
  }
  if (kind === "pot") {
    if (len !== 2) return "La piste du potentiomètre fait exactement deux carreaux.";
    if (!inGrid(wiperOf({ a, b }))) return "Il faut un carreau libre à côté du milieu de la piste pour le curseur.";
  }
  return null;
}

const PREFIX: Record<SKind, string> = {
  pile: "G", resistance: "R", led: "D", inter: "S", inverseur: "K", lampe: "L", moteur: "M", voltmetre: "V", amperemetre: "A", fil: "",
  condensateur: "C", diode: "D", zener: "DZ", bobine: "L", gbf: "GBF", oscillo: "CH", transfo: "T", charge: "RL", npn: "Q", pnp: "Q", nmos: "Q", pmos: "Q", njfet: "Q", aop: "U",
  pot: "P", ctn: "TH", ldr: "LDR", relais: "K", ecouteur: "HP", fusible: "F", schottky: "D", buzzer: "BZ",
};

/** Repère affiché de chaque composant (R1, D1, S1…), dans l'ordre de pose. */
export function labels(sheet: Sheet): Record<string, string> {
  const n: Partial<Record<SKind, number>> = {};
  const out: Record<string, string> = {};
  for (const p of sheet.parts) {
    if (p.kind === "fil") continue;
    const k: SKind = isTri(p.kind) ? "npn" : p.kind;
    n[k] = (n[k] ?? 0) + 1;
    out[p.id] = `${PREFIX[p.kind]}${n[k]}`;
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
/** Tension de décalage des AOP de l'éditeur : infime, mais un oscillateur démarre grâce à elle, comme dans la réalité. */
export const AOP_VOS = 1e-4;
export const AMPEREMETRE_OHMS = 0.1;
/** Une lampe ou un moteur est prévu pour la tension de la pile : 2 W pour la lampe, 3 W pour le moteur. */
export const loadOhms = (kind: "lampe" | "moteur", volts: number) => (volts * volts) / (kind === "lampe" ? 2 : 3);

export interface SimOpts { /** Tension nominale des lampes et moteurs, si elle diffère de celle de la pile. */ nominal?: number; closed?: Record<string, boolean>; pos?: Record<string, 0 | 1>; without?: string[]; /** Interrupteurs qui basculent à cet instant (simulation dans le temps). */ toggleAt?: Record<string, number>; /** Simulation dans le temps : partir du point de repos. */ dcStart?: boolean; /** Température vue par les CTN, en °C (sinon leur réglage). */ temp?: number; /** Éclairement vu par les photorésistances, en lux (sinon leur réglage). */ lux?: number; /** Relais collés (contact fermé). */ relays?: Record<string, boolean>; /** Fusibles fondus. */ blown?: string[] }

export const OSCILLO_OHMS = 1e6;
export const GBF_OHMS = 50;
/** Un électrolytique à partir de 1 µF : polarisé, 25 V au plus. */
export const isElectro = (f: number) => f >= 1e-6;

export function netlist(sheet: Sheet, volts: number, opts: SimOpts = {}): Component[] {
  const node = nodesOf(sheet);
  const out: Component[] = [];
  for (const p of sheet.parts) {
    if (opts.without?.includes(p.id)) continue;
    const a = node(p.a), b = node(p.b);
    switch (p.kind) {
      case "pile": out.push({ kind: "source", id: p.id, plus: a, minus: b, volts }); break;
      case "resistance": out.push({ kind: "resistor", id: p.id, a, b, ohms: p.ohms ?? 1000, maxWatts: p.watts ?? 0.25 }); break;
      case "charge": out.push({ kind: "resistor", id: p.id, a, b, ohms: p.ohms ?? 1000, maxWatts: Infinity }); break;
      case "condensateur": {
        const f = p.farads ?? 1e-6;
        out.push({ kind: "capacitor", id: p.id, a, b, farads: f, polarized: isElectro(f), maxVolts: isElectro(f) ? 25 : 63 });
        break;
      }
      case "diode": out.push({ kind: "diode", id: p.id, anode: a, cathode: b, vf: 0.7, rs: 0.5, imax: 30 }); break; // 1N4007 : 30 A en pointe
      case "zener": out.push({ kind: "diode", id: p.id, anode: a, cathode: b, vf: 0.7, rs: 2, imax: 0.2, zener: p.vz ?? 5.1 }); break;
      case "bobine": out.push({ kind: "inductor", id: p.id, a, b, henries: p.henries ?? 0.1, ohms: p.ohms ?? 50 }); break;
      case "gbf": out.push({ kind: "source", id: p.id, plus: a, minus: b, volts: 0, internalOhms: p.ohms ?? GBF_OHMS, wave: p.wave ?? { shape: "sine", peak: 1, freq: 1000 } }); break;
      case "oscillo": out.push({ kind: "resistor", id: p.id, a, b, ohms: OSCILLO_OHMS, maxWatts: Infinity }); break;
      case "transfo": {
        const [c, d] = secondaryOf(p);
        out.push({ kind: "resistor", id: `${p.id}:p`, a, b, ohms: 1e5, maxWatts: Infinity });
        out.push({ kind: "vcvs", id: p.id, plus: node(c), minus: node(d), cp: a, cn: b, gain: (p.secondary ?? 12) / 230, internalOhms: 0.5 });
        // Le secondaire est isolé du primaire : une fuite infime évite qu'il flotte.
        out.push({ kind: "resistor", id: `${p.id}:iso`, a: node(d), b, ohms: 1e9, maxWatts: Infinity });
        break;
      }
      case "led": out.push({ kind: "led", id: p.id, anode: a, cathode: b, color: p.color ?? "rouge" }); break;
      case "inter": out.push({ kind: "switch", id: p.id, a, b, closed: opts.closed?.[p.id] ?? !!p.closed, toggleAt: opts.toggleAt?.[p.id] }); break;
      case "inverseur": {
        const pos = opts.pos?.[p.id] ?? p.pos ?? 0;
        out.push({ kind: "switch", id: `${p.id}:1`, a, b, closed: pos === 0 });
        out.push({ kind: "switch", id: `${p.id}:2`, a, b: node(thirdPoint(p)), closed: pos === 1 });
        break;
      }
      case "lampe": case "moteur": out.push({ kind: "resistor", id: p.id, a, b, ohms: loadOhms(p.kind, opts.nominal ?? volts), maxWatts: Infinity }); break;
      case "voltmetre": out.push({ kind: "resistor", id: p.id, a, b, ohms: VOLTMETRE_OHMS, maxWatts: Infinity }); break;
      case "amperemetre": out.push({ kind: "resistor", id: p.id, a, b, ohms: AMPEREMETRE_OHMS, maxWatts: Infinity }); break;
      case "npn": case "pnp": {
        const { c, e } = bjtPins(p);
        out.push({ kind: "bjt", id: p.id, type: p.kind, b: a, c: node(c), e: node(e), beta: p.beta ?? 150 });
        break;
      }
      case "nmos": case "pmos": case "njfet": {
        const { c, e } = bjtPins(p);
        out.push({ kind: "fet", id: p.id, type: p.kind, g: a, d: node(c), s: node(e), ...(p.vth !== undefined ? { vth: p.vth } : {}) });
        break;
      }
      case "aop": {
        const { out: o, inm, inp } = aopPins(p);
        const rails: [number, number] = p.single ? [0, volts] : p.rails ?? [-12, 12];
        out.push({ kind: "opamp", id: p.id, inp: node(inp), inm: node(inm), out: o === p.a ? a : node(o), rails, model: p.model ?? "tl071", vos: AOP_VOS });
        break;
      }
      case "pot": {
        const w = node(wiperOf(p)), r = p.ohms ?? 10000, k = Math.min(1, Math.max(0, p.ratio ?? 0.5));
        out.push({ kind: "resistor", id: `${p.id}:a`, a, b: w, ohms: Math.max(0.5, r * k), maxWatts: 0.25 });
        out.push({ kind: "resistor", id: `${p.id}:b`, a: w, b, ohms: Math.max(0.5, r * (1 - k)), maxWatts: 0.25 });
        break;
      }
      case "ctn": out.push({ kind: "resistor", id: p.id, a, b, ohms: ctnOhms(p.ohms ?? 10000, opts.temp ?? p.temp ?? 25), maxWatts: Infinity }); break;
      case "ldr": out.push({ kind: "resistor", id: p.id, a, b, ohms: ldrOhms(opts.lux ?? p.lux ?? 100), maxWatts: Infinity }); break;
      case "relais": {
        const [c, d] = secondaryOf(p);
        out.push({ kind: "resistor", id: p.id, a, b, ohms: relayCoilOhms(p.rating ?? volts), maxWatts: Infinity });
        out.push({ kind: "switch", id: `${p.id}:k`, a: node(c), b: node(d), closed: !!opts.relays?.[p.id] });
        break;
      }
      case "ecouteur": out.push({ kind: "resistor", id: p.id, a, b, ohms: p.ohms ?? 32, maxWatts: Infinity }); break;
      case "fusible": out.push({ kind: "switch", id: p.id, a, b, closed: !opts.blown?.includes(p.id) }); break;
      case "schottky": out.push({ kind: "diode", id: p.id, anode: a, cathode: b, vf: 0.3, rs: 0.3, imax: 3 }); break;
      case "buzzer": out.push({ kind: "resistor", id: p.id, a, b, ohms: BUZZER_OHMS, maxWatts: Infinity }); break;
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
  /** État de chaque transistor. */
  bjts: BjtState[];
  /** État de chaque FET. */
  fets: FetState[];
  /** État de chaque AOP. */
  aops: AopState[];
  /** Relais collés. */
  relays: Record<string, boolean>;
  /** Fusibles fondus. */
  blown: string[];
  /** Buzzers qui sonnent. */
  buzz: Record<string, boolean>;
}
export interface AopState { id: string; label: string; vout: number; vd: number; sat: "haut" | "bas" | "courant" | null; mA: number }
export interface FetState { id: string; label: string; idMA: number; vgs: number; vds: number; region: "bloqué" | "ohmique" | "saturé"; burnt: boolean }
export interface BjtState { id: string; label: string; icMA: number; ibMA: number; vce: number; region: "bloqué" | "linéaire" | "saturé"; burnt: boolean }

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
      volts: {}, amps: {}, sourceMA: 0, short: false, overloaded: [], currents: {}, bjts: [], fets: [], aops: [], relays: {}, blown: [], buzz: {},
    };
  }
  const { r, o } = settle(sheet, volts, opts);
  const sourceMA = Math.max(...parts.filter((p) => p.kind === "pile").map((p) => Math.abs(r.components[p.id]?.current ?? 0) * 1000));
  const currents: Record<string, number> = {};
  for (const [id, c] of Object.entries(r.components)) currents[id] = Math.abs(c.current) * 1000;
  const leds = parts.filter((p) => p.kind === "led").map((p) => {
    const c = r.components[p.id];
    const mA = Math.max(0, c.current * 1000);
    return { ...off(p), mA, lit: !!c.conducting && mA > 0.5 && !c.burnt, burnt: !!c.burnt, reversed: -c.voltage > 1 };
  });
  const loads = parts.filter((p) => p.kind === "lampe" || p.kind === "moteur").map((p) => {
    const kind = p.kind as "lampe" | "moteur";
    const ratio = Math.abs(r.components[p.id].voltage) / (opts.nominal ?? volts);
    return { id: p.id, label: lab[p.id], kind, ratio, on: ratio >= ON_RATIO[kind] };
  });
  const vm: Record<string, number> = {}, am: Record<string, number> = {};
  for (const p of parts) {
    if (p.kind === "voltmetre") vm[p.id] = r.components[p.id].voltage;
    if (p.kind === "amperemetre") am[p.id] = Math.abs(r.components[p.id].current) * 1000;
  }
  const overloaded = parts.filter((p) => (p.kind === "resistance" && r.components[p.id].overloaded) || (p.kind === "pot" && (r.components[`${p.id}:a`].overloaded || r.components[`${p.id}:b`].overloaded))).map((p) => p.id);
  const buzz: Record<string, boolean> = {};
  for (const p of parts) if (p.kind === "buzzer") buzz[p.id] = r.components[p.id].voltage >= BUZZER_MIN_V;
  const bjts = parts.filter((p) => isBjt(p.kind)).map((p) => {
    const c = r.components[p.id];
    return { id: p.id, label: lab[p.id], icMA: Math.abs(c.current) * 1000, ibMA: Math.abs(c.ib ?? 0) * 1000, vce: Math.abs(c.voltage), region: c.region ?? "bloqué", burnt: !!c.burnt };
  });
  const fets = parts.filter((p) => isFet(p.kind)).map((p) => {
    const c = r.components[p.id];
    return { id: p.id, label: lab[p.id], idMA: Math.abs(c.current) * 1000, vgs: c.vgs ?? 0, vds: c.voltage, region: c.fetRegion ?? "bloqué", burnt: !!c.burnt };
  });
  const node = nodesOf(sheet);
  const aops = parts.filter((p) => p.kind === "aop").map((p) => {
    const c = r.components[p.id];
    const { inm, inp } = aopPins(p);
    const vd = (r.voltages[node(inp)] ?? 0) - (r.voltages[node(inm)] ?? 0);
    return { id: p.id, label: lab[p.id], vout: c.voltage, vd, sat: c.opSat ?? null, mA: Math.abs(c.current) * 1000 };
  });
  return { leds, loads, volts: vm, amps: am, sourceMA, short: sourceMA > SHORT_MA, overloaded, currents, bjts, fets, aops, relays: o.relays ?? {}, blown: o.blown ?? [], buzz };
}

/**
 * Résout le schéma en laissant les relais coller ou retomber et les fusibles fondre, jusqu'à un état stable.
 * Un relais qui se coupe lui-même (vibreur) s'arrête au bout de quelques essais.
 */
export function settle(sheet: Sheet, volts: number, opts: SimOpts = {}) {
  const parts = sheet.parts.filter((p) => !opts.without?.includes(p.id));
  const o: SimOpts = { ...opts, relays: { ...opts.relays }, blown: [...(opts.blown ?? [])] };
  let r = solve(netlist(sheet, volts, o));
  for (let i = 0; i < 6; i++) {
    let changed = false;
    for (const p of parts) {
      if (p.kind === "fusible" && !o.blown!.includes(p.id) && Math.abs(r.components[p.id].current) > (p.rating ?? 0.5)) { o.blown!.push(p.id); changed = true; }
      if (p.kind === "relais" && !opts.relays?.[p.id]) {
        const on = Math.abs(r.components[p.id].voltage) >= RELAY_PULL_IN * (p.rating ?? volts);
        if (on !== !!o.relays![p.id]) { o.relays![p.id] = on; changed = true; }
      }
    }
    if (!changed) break;
    r = solve(netlist(sheet, volts, o));
  }
  return { r, o };
}

export interface ScopeTrace { id: string; ch: 1 | 2; label: string; v: number[] }
export interface TimeSim {
  trace: Trace;
  t: number[];
  /** Ce que voit chaque voie de l'oscilloscope. */
  scopes: ScopeTrace[];
  /** Tension aux bornes de chaque composant, à chaque instant (a moins b). */
  across: (id: string) => number[];
  /** Courant dans un composant, en mA, à chaque instant. */
  mA: (id: string) => number[];
  /** Composants détruits pendant la simulation. */
  burnt: string[];
  /** Courant maximal fourni par les sources, en mA. */
  sourceMA: number;
  short: boolean;
  /** Résistances dont la puissance moyenne dépasse leur puissance admissible. */
  overloaded: string[];
  /** LED allumées : courant moyen au-dessus de 1 mA. */
  leds: { id: string; label: string; color: LedColor; mA: number; lit: boolean; burnt: boolean }[];
}

/** Simulation dans le temps : pour les condensateurs, les bobines et les signaux alternatifs. */
export function simulateTime(sheet: Sheet, volts: number, o: { tEnd: number; dt: number; wave?: Partial<Wave> } & SimOpts): TimeSim {
  const node = nodesOf(sheet);
  const lab = labels(sheet);
  if (sheet.parts.some((p) => p.kind === "relais" || p.kind === "fusible") && !o.relays) {
    const { o: s0 } = settle(sheet, volts, o);
    o = { ...o, relays: s0.relays, blown: s0.blown };
  }
  const comps = netlist(sheet, volts, o).map((c) => (c.kind === "source" && c.wave && o.wave ? { ...c, wave: { ...c.wave, ...o.wave } } : c));
  const src = sheet.parts.find((p) => p.kind === "pile" || p.kind === "gbf");
  const ground = src ? node(src.b) : undefined;
  const trace = comps.some((c) => c.kind === "source") ? transient(comps, { tEnd: o.tEnd, dt: o.dt, ground, dcStart: o.dcStart }) : { t: [], v: {}, i: {}, burnt: [] };
  const zero = trace.t.map(() => 0);
  const vOf = (n: string) => trace.v[n] ?? zero;
  const across = (id: string) => {
    const p = sheet.parts.find((x) => x.id === id);
    if (!p) return zero;
    const a = vOf(node(p.a)), b = vOf(node(p.b));
    return a.map((x, k) => x - b[k]);
  };
  const mA = (id: string) => (trace.i[id] ?? zero).map((x) => x * 1000);
  const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
  const sources = sheet.parts.filter((p) => p.kind === "pile" || p.kind === "gbf");
  const sourceMA = sources.reduce((m, p) => mA(p.id).reduce((a, x) => Math.max(a, Math.abs(x)), m), 0);
  // Le courant est lu une fois par résistance (le relire à chaque pas rendait le calcul quadratique).
  const overloaded = sheet.parts.filter((p) => {
    if (p.kind !== "resistance") return false;
    const i = mA(p.id);
    return mean(across(p.id).map((u, k) => (u * i[k]) / 1000)) > (p.watts ?? 0.25);
  }).map((p) => p.id);
  const burnt = trace.burnt.filter((id) => sheet.parts.some((p) => p.id === id && p.kind !== "resistance"));
  const leds = sheet.parts.filter((p) => p.kind === "led").map((p) => {
    const m = mean(mA(p.id).map((x) => Math.max(0, x)));
    return { id: p.id, label: lab[p.id], color: p.color ?? "rouge", mA: m, lit: m > 1 && !burnt.includes(p.id), burnt: burnt.includes(p.id) };
  });
  const scopes = sheet.parts.filter((p) => p.kind === "oscillo").map((p) => ({ id: p.id, ch: p.ch ?? 1, label: lab[p.id], v: across(p.id) }));
  // Un appel de courant bref (condensateur vide) n'est pas un court-circuit : on regarde la moyenne.
  const avgSource = Math.max(0, ...sources.map((p) => mean(mA(p.id).map(Math.abs))));
  return { trace, t: trace.t, scopes, across, mA, burnt, sourceMA, short: avgSource > SHORT_MA, overloaded, leds };
}

/** Mesures d'un signal, comme les affiche un oscilloscope. */
export function measureSignal(t: number[], v: number[]): { max: number; min: number; pp: number; mean: number; rms: number; freq: number } {
  if (!v.length) return { max: 0, min: 0, pp: 0, mean: 0, rms: 0, freq: 0 };
  const max = Math.max(...v), min = Math.min(...v);
  const mean = v.reduce((s, x) => s + x, 0) / v.length;
  const rms = Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length);
  // Fréquence : passages montants par la valeur moyenne.
  const mid = (max + min) / 2, ups: number[] = [];
  for (let k = 1; k < v.length; k++) if (v[k - 1] < mid && v[k] >= mid) ups.push(t[k]);
  const freq = ups.length >= 2 && max - min > 1e-3 ? (ups.length - 1) / (ups.at(-1)! - ups[0]) : 0;
  return { max, min, pp: max - min, mean, rms, freq };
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
    case "condensateur": return formatFarads(p.farads ?? 1e-6);
    case "diode": return "1N4007";
    case "zener": return `${(p.vz ?? 5.1).toLocaleString("fr-FR")} V`;
    case "bobine": return formatHenries(p.henries ?? 0.1);
    case "gbf": return "signal";
    case "oscillo": return `voie ${p.ch ?? 1}`;
    case "transfo": return `230 / ${p.secondary ?? 12} V`;
    case "charge": return formatOhms(p.ohms ?? 1000);
    case "npn": return `NPN · β ${p.beta ?? 150}`;
    case "pnp": return `PNP · β ${p.beta ?? 150}`;
    case "nmos": return `MOSFET N · Vth ${String(p.vth ?? 2).replace(".", ",")} V`;
    case "pmos": return `MOSFET P · Vth ${String(p.vth ?? 2).replace(".", ",")} V`;
    case "njfet": return "JFET N · IDSS ≈ 5 mA";
    case "pot": return `${formatOhms(p.ohms ?? 10000)} · ${Math.round((p.ratio ?? 0.5) * 100)} %`;
    case "ctn": return `CTN ${formatOhms(p.ohms ?? 10000)}`;
    case "ldr": return "LDR";
    case "relais": return `relais ${(p.rating ?? volts).toLocaleString("fr-FR")} V`;
    case "ecouteur": return `${formatOhms(p.ohms ?? 32)}`;
    case "fusible": return `${(p.rating ?? 0.5).toLocaleString("fr-FR")} A`;
    case "schottky": return "Schottky";
    case "buzzer": return "buzzer";
    case "aop": return `${OP_MODELS[p.model ?? "tl071"].name.split(" (")[0]} · ${p.single ? `0 / ${volts} V` : `±${(p.rails ?? [-12, 12])[1]} V`}`;
  }
}

const fr = (x: number) => x.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
export function formatFarads(f: number): string {
  if (f >= 1e-6) return `${fr(f * 1e6)} µF`;
  if (f >= 1e-9) return `${fr(f * 1e9)} nF`;
  return `${fr(f * 1e12)} pF`;
}
export const formatHenries = (h: number) => (h >= 1 ? `${fr(h)} H` : h >= 1e-3 ? `${fr(h * 1e3)} mH` : `${fr(h * 1e6)} µH`);
export const formatHz = (f: number) => (f >= 1000 ? `${fr(f / 1000)} kHz` : `${fr(f)} Hz`);
/** Valeurs de condensateurs disponibles : série E6, de 1 nF à 4 700 µF. */
export const CAPS: number[] = [1e-9, 1e-8, 1e-7, 1e-6, 1e-5, 1e-4, 1e-3].flatMap((d) => [1, 1.5, 2.2, 3.3, 4.7, 6.8].map((m) => +(m * d).toPrecision(2))).filter((f) => f <= 4.7e-3);
/** Bobines disponibles, de 100 µH à 1 H. */
export const INDUCTANCES: number[] = [1e-4, 1e-3, 1e-2, 1e-1].flatMap((d) => [1, 2.2, 4.7].map((m) => +(m * d).toPrecision(2))).concat([1]);
export const ZENERS = [3.3, 4.7, 5.1, 5.6, 6.2, 6.8, 9.1, 12];
export const WATTS = [0.25, 0.5, 1, 2, 5];
export const SECONDARIES = [6, 9, 12, 18, 24];

/** Pour les tests et les corrigés : un schéma juste se dessine aussi en code. */
export function sheetOf(parts: Omit<SPart, "id">[]): Sheet {
  return { parts: parts.map((p, i) => ({ ...p, id: `p${i}` })) };
}
