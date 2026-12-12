/**
 * Breadboard virtuelle : trous, bandes de contact, pièces posées et mesures au multimètre.
 *
 * Une breadboard de 30 colonnes : deux moitiés de 5 rangées (a à e, f à j), où les 5 trous
 * d'une même colonne d'une moitié sont reliés, et quatre rails d'alimentation qui courent
 * sur toute la longueur (T+ et T− en haut, B+ et B− en bas). La pile arrive par un bornier
 * à vis sur les rails du haut ; ceux du bas ne sont alimentés que si on les relie.
 */
import { OP_MODELS, solve, type Component, type OpModel, type SimMemory, type SolveResult, type Wave } from "./circuit";
import type { LedColor } from "./leds";
import { BUZZER_OHMS, FUSE_OHMS, RELAY_PULL_IN, ctnOhms, ldrOhms, relayCoilOhms } from "./passifs";

export const COLS = 40;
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

export type PartKind = "resistor" | "led" | "wire" | "capacitor" | "inductor" | "diode" | "transistor" | "opamp" | "relay";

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
  /** Diode zener : sa tension de claquage, en volts (a = anode, b = cathode, bague noire). */
  zener?: number;
  /** Bobine, en henrys (sans sens ; résistance du fil : BOBINE_OHMS). */
  henries?: number;
  /** LED grillée, condensateur éclaté : ne conduit plus. */
  dead?: boolean;
  /**
   * Transistor bipolaire, trois trous voisins : a = premier clic, trou du milieu, b = second clic.
   * Sans `model`, brochage E-B-C (2N3904 / 2N3906 : a = émetteur, b = collecteur). Avec `model`, brochage de BJT_PINS.
   */
  bjt?: "npn" | "pnp";
  /** Référence réelle du transistor bipolaire : son brochage et sa tenue en courant. */
  model?: BjtModel;
  /** FET en boîtier TO-92, face plate vers soi : a = source, trou du milieu = grille, b = drain. */
  fet?: "nmos" | "pmos" | "njfet";
  /** MOSFET de puissance (TO-220), avec son propre brochage : voir FET_PINS. */
  fetModel?: FetModel;
  /** Interrupteur dont les contacts rebondissent pendant 2,6 ms à chaque fermeture (v4.115) : seul le banc pas à pas le montre. */
  rebondit?: boolean;
  /** Transistor de puissance : un radiateur est pincé sur sa semelle (v4.114). La puce chauffe trois fois moins. */
  radiateur?: boolean;
  /** AOP en boîtier DIP-8 à cheval sur la tranchée : a = broche 1 (rangée e), b = broche 8 (rangée f, même colonne). */
  op?: Q8;
  /**
   * Résistance spéciale : thermistance CTN (ohms à 25 °C), photorésistance, fusible (rating en A), buzzer actif,
   * écouteur (ohms), potentiomètre (trois pattes comme un transistor : a, curseur au milieu, b ; ratio de 0 à 1 depuis a).
   */
  role?: "ctn" | "ldr" | "fusible" | "buzzer" | "ecouteur" | "pot" | "inter" | "inverseur" | "lampe" | "moteur";
  rating?: number;
  ratio?: number;
  /**
   * Interrupteur à glissière (role "inter", deux pattes) : fermé ou ouvert.
   * Inverseur (role "inverseur", trois pattes comme un potentiomètre, commun au milieu) : `closed` relie le commun à b, sinon à a.
   * Lampe (role "lampe") : rating = tension nominale, ohms = résistance à chaud. Moteur (role "moteur") : ohms = résistance du bobinage.
   */
  closed?: boolean;
  /** Diode Schottky (1N5819) : seuil de 0,3 V. */
  schottky?: boolean;
  /**
   * Relais (kind "relay", rating = tension nominale de la bobine) : boîtier à cheval sur la tranchée, quatre colonnes,
   * a = broche de bobine en rangée e, b = l'autre en rangée f (même colonne) ; contact COM en e (col + 3), contact NO (travail) en f (col + 3).
   */
  /**
   * Carte en panne (v4.144) : la pièce a l'air saine mais elle est fautive (voir PANNES). Seuls la mesure et le
   * comportement la trahissent. « visible » : la pièce posée est déjà la mauvaise (sens, valeur), `bonne` dit laquelle mettre.
   */
  panne?: PanneKind;
  /** La pièce à poser à sa place quand on la change (panne visible) ; sinon la même, neuve. */
  bonne?: Part;
}

/** Les pannes cachées d'une carte : ce qu'elles font au circuit. */
export type PanneKind = "coupee" | "derive" | "sec" | "claque" | "faux-contact" | "visible";
export const PANNES: Record<PanneKind, { nom: string; effet: string }> = {
  coupee: { nom: "coupée à l'intérieur", effet: "ne conduit plus du tout, alors qu'elle a l'air intacte" },
  derive: { nom: "dérivée", effet: "vaut dix fois sa valeur marquée (elle a chauffé)" },
  sec: { nom: "condensateur sec", effet: "n'a plus qu'une toute petite part de sa capacité" },
  claque: { nom: "claqué", effet: "est en court-circuit à l'intérieur" },
  "faux-contact": { nom: "faux contact", effet: "est posé, mais une patte ne touche pas le ressort du trou" },
  visible: { nom: "mauvaise pièce", effet: "n'est pas la bonne pièce, ou pas dans le bon sens" },
};

/** La pièce neuve qu'on pose à la place d'une autre : la bonne pièce pour une panne visible, sinon la même, sans sa panne. */
export function neuve(p: Part): Part {
  if (p.bonne) return { ...p.bonne };
  const { panne: _p, bonne: _b, dead: _d, ...rest } = p;
  return rest;
}

/** Ce que le moteur voit d'une pièce en panne : null = circuit ouvert, sinon la pièce équivalente. */
function enPanne(p: Part): Part | { court: true } | null {
  switch (p.panne) {
    case "coupee": case "faux-contact": return null;
    case "derive": return p.kind === "resistor" ? { ...p, panne: undefined, ohms: (p.ohms ?? 1000) * 10 } : { ...p, panne: undefined };
    case "sec": return p.kind === "capacitor" ? { ...p, panne: undefined, farads: (p.farads ?? 1e-4) * 0.02 } : { ...p, panne: undefined };
    case "claque": return { court: true };
    default: return { ...p, panne: undefined };
  }
}

/** Les AOP en boîtier DIP-8 du tiroir. */
export type Q8 = "tl071" | "ua741" | "lm358" | "mcp6002";
export const Q8_INFO: Record<Q8, { ref: string; model: OpModel; dual: boolean; vmax: number; name: string }> = {
  tl071: { ref: "TL071", model: "tl071", dual: false, vmax: 36, name: "AOP simple à entrée JFET" },
  ua741: { ref: "µA741", model: "ua741", dual: false, vmax: 36, name: "AOP simple historique" },
  lm358: { ref: "LM358", model: "lm358", dual: true, vmax: 32, name: "double AOP, alimentation unique" },
  mcp6002: { ref: "MCP6002", model: "rrio", dual: true, vmax: 6, name: "double AOP rail à rail, 6 V au plus" },
};

/** Les trous des 8 broches : 1 à 4 sur la rangée e (de gauche à droite), 5 à 8 sur la rangée f (de droite à gauche). */
export function dipHoles(p: Pick<Part, "a">): HoleId[] {
  const c = parseHole(p.a)!.col;
  return [`e${c}`, `e${c + 1}`, `e${c + 2}`, `e${c + 3}`, `f${c + 3}`, `f${c + 2}`, `f${c + 1}`, `f${c}`];
}

/** Rôle de chaque broche selon le brochage (simple : TL071, µA741 ; double : LM358, MCP6002). */
export function opPins(p: Pick<Part, "a" | "op">) {
  const h = dipHoles(p);
  const pin = (n: number) => h[n - 1];
  return Q8_INFO[p.op ?? "tl071"].dual
    ? { out: pin(1), inm: pin(2), inp: pin(3), vn: pin(4), vp: pin(8), b: { inp: pin(5), inm: pin(6), out: pin(7) } }
    : { out: pin(6), inm: pin(2), inp: pin(3), vn: pin(4), vp: pin(7), b: null };
}

export const pinNames = (op: Q8): string[] => Q8_INFO[op].dual
  ? ["sortie A", "entrée − A", "entrée + A", "V−", "entrée + B", "entrée − B", "sortie B", "V+"]
  : ["réglage d'offset", "entrée −", "entrée +", "V−", "réglage d'offset", "sortie", "V+", "non connectée"];

/** Les quatre broches d'un relais : bobine (c1, c2) à gauche, contact COM et NO à droite. */
export function relayPins(p: Pick<Part, "a">) {
  const c = parseHole(p.a)!.col;
  return { c1: `e${c}`, c2: `f${c}`, com: `e${c + 3}`, no: `f${c + 3}` };
}
/** Relâché sous ce rapport de sa tension nominale, une fois collé. */
export const RELAY_DROP_OUT = 0.3;
/** Au-delà de 1,5 fois sa tension nominale, la bobine chauffe et grille. */
export const RELAY_MAX = 1.5;
export const relayCoilV = (p: Part, volts: Record<string, number>) => { const q = relayPins(p); return (volts[stripOf(q.c1)] ?? 0) - (volts[stripOf(q.c2)] ?? 0); };
/** Nouvel état du contact d'après la tension de bobine (avec hystérésis, comme un vrai relais). */
const relayNext = (p: Part, v: number, was: boolean) => !p.dead && Math.abs(v) >= (was ? RELAY_DROP_OUT : RELAY_PULL_IN) * (p.rating ?? 9);

/** Ce qu'on peut piquer en boîtier TO-92. */
export type Q3 = "npn" | "pnp" | "nmos" | "pmos" | "njfet" | BjtModel | FetModel;
/** MOSFET de puissance du bac de la radio nomade (TO-220, niveau logique). */
export type FetModel = "irlz44n";
export const isFetModel = (t: string): t is FetModel => t === "irlz44n";
/**
 * Les trois trous d'un FET, rangés par rôle. TO-92 (2N7000, BS250, J113), face plate vers soi : S-G-D.
 * IRLZ44N (TO-220), face marquée vers soi : G-D-S.
 */
export const FET_PINS: Record<"to92" | FetModel, string> = { to92: "sgd", irlz44n: "gds" };
export function fetHoles(p: Pick<Part, "a" | "b" | "fetModel">): { s: HoleId; g: HoleId; d: HoleId } {
  const order = FET_PINS[p.fetModel ?? "to92"];
  const at = [p.a, midHole(p), p.b];
  return { s: at[order.indexOf("s")], g: at[order.indexOf("g")], d: at[order.indexOf("d")] };
}
/** Le modèle électrique du MOSFET de puissance : seuil bas (niveau logique), forte pente, 2 W sans radiateur. */
export const FET_MODELS: Record<FetModel, { vth: number; k: number; idMax: number; pMax: number }> = { irlz44n: { vth: 1.5, k: 20, idMax: 20, pMax: 2 } };
/** Transistors bipolaires du bac de l'ampli : petits signaux (TO-92) et puissance (TO-126). */
/** Air autour de la plaque (°C) : la valeur des leçons du niveau 3. */
export const T_AIR = 30;
/** Résistance thermique du boîtier monté seul, sans radiateur (°C/W) : TO-220, TO-126, petit boîtier TO-92. */
export const rthOf = (p: Part): number => (p.fetModel === "irlz44n" ? (p.radiateur ? 20 : 62) : p.model === "bd139" || p.model === "bd140" ? (p.radiateur ? 40 : 100) : 200);
/** Seuls les boîtiers à semelle métallique reçoivent un radiateur. */
export const peutRadiateur = (p: Part): boolean => p.kind === "transistor" && (!!p.fetModel || p.model === "bd139" || p.model === "bd140");
/** Avec un radiateur, la puissance permise suit la résistance thermique : environ trois fois plus. */
const avecRadiateur = <T extends { pMax: number }>(p: Part, m: T): T => (p.radiateur && peutRadiateur(p) ? { ...m, pMax: m.pMax * 3 } : m);
/** Température de la puce d'un transistor : Tpuce = Tair + P × Rth (leçon 3.10E). */
export const chipTemp = (p: Part, watts: number): number => T_AIR + Math.abs(watts) * rthOf(p);

export type BjtModel = "bc547" | "bc557" | "bd139" | "bd140";
export const isBjtModel = (t: string): t is BjtModel => t === "bc547" || t === "bc557" || t === "bd139" || t === "bd140";
/**
 * Brochage, dans l'ordre premier clic, milieu, second clic (e = émetteur, b = base, c = collecteur).
 * BC547 / BC557, face plate vers soi : C-B-E. BD139 / BD140, face marquée vers soi : E-C-B.
 */
export const BJT_PINS: Record<"npn" | "pnp" | BjtModel, string> = { npn: "ebc", pnp: "ebc", bc547: "cbe", bc557: "cbe", bd139: "ecb", bd140: "ecb" };
export const BJT_TYPE: Record<BjtModel, "npn" | "pnp"> = { bc547: "npn", bc557: "pnp", bd139: "npn", bd140: "pnp" };
/** Tenue des transistors de puissance (TO-126 sans radiateur) et des petits signaux. */
export const BJT_LIMITS: Record<BjtModel, { icMax: number; pMax: number }> = {
  bc547: { icMax: 0.1, pMax: 0.5 }, bc557: { icMax: 0.1, pMax: 0.5 }, bd139: { icMax: 1.5, pMax: 1.25 }, bd140: { icMax: 1.5, pMax: 1.25 },
};
/** Les trois trous d'un transistor bipolaire, rangés par rôle. */
export function bjtHoles(p: Pick<Part, "a" | "b" | "bjt" | "model">): { e: HoleId; b: HoleId; c: HoleId } {
  const order = BJT_PINS[p.model ?? p.bjt ?? "npn"];
  const at = [p.a, midHole(p), p.b];
  return { e: at[order.indexOf("e")], b: at[order.indexOf("b")], c: at[order.indexOf("c")] };
}
export const isFetQ = (t: string): t is "nmos" | "pmos" | "njfet" => t === "nmos" || t === "pmos" || t === "njfet";
/** Références réalistes de chaque petit transistor. */
export const Q3_REF: Record<Q3, string> = { npn: "2N3904", pnp: "2N3906", nmos: "2N7000", pmos: "BS250", njfet: "J113", bc547: "BC547", bc557: "BC557", bd139: "BD139", bd140: "BD140", irlz44n: "IRLZ44N" };

/** Le trou du milieu d'un transistor : sa base. */
export function midHole(p: Pick<Part, "a" | "b">): HoleId {
  const a = parseHole(p.a)!, b = parseHole(p.b)!;
  return `${a.row}${(a.col + b.col) / 2}`;
}

/** Tous les trous qu'occupe une pièce. */
/** Pièces à trois pattes sur une rangée : transistors, potentiomètre, inverseur. */
export const threeLegs = (p: Pick<Part, "kind" | "role">) => p.kind === "transistor" || p.role === "pot" || p.role === "inverseur";
export const holesOf = (p: Part): HoleId[] => (threeLegs(p) ? [p.a, midHole(p), p.b] : p.kind === "opamp" || p.kind === "relay" ? dipHoles(p) : [p.a, p.b]);

export interface Board {
  parts: Part[];
  /** Interrupteur de la pile. */
  power: boolean;
  volts: number;
  /** Les fils de la pile sont-ils raccordés au bornier ? */
  supply: boolean;
  /** Générateur de signaux à la place de la pile. */
  gen?: Generator;
  /** Température vue par les thermistances (°C, 25 par défaut) et lumière vue par les photorésistances (lux, 100 par défaut). */
  temp?: number;
  lux?: number;
  /** Résistance interne de la pile, en ohms (1,5 Ω par défaut : une pile neuve). */
  pileOhms?: number;
}

export interface Generator {
  wave: Wave; /** Résistance interne (50 Ω pour un GBF, presque rien pour un transformateur). */ ohms: number; label: string;
  /**
   * Entrée de signal : le générateur se branche entre ce trou et le rail −, et la pile de 9 V reste sur les rails.
   * Sans `at`, le générateur remplace la pile.
   */
  at?: HoleId;
  /** Points de calcul par période (50 par défaut). À monter quand on veut voir un front de près : dépassement, oscillation amortie. */
  points?: number;
}

/** Un électrolytique : polarisé, 25 V au plus. */
export const electro = (f: number) => f >= 1e-6;
/** Résistance du fil d'une bobine du tiroir : environ 2 Ω par millihenry. */
export const bobineOhms = (h: number) => Math.max(1, h * 2000);


/** Le circuit que voit le moteur : nœuds = bandes de contact. */
export function netlist(board: Board, opts: { /** Température des puces qui s'échauffent (°C), par pièce. */ chaud?: Record<string, number>; withSource?: boolean; /** Contacts de relais collés. */ relays?: Record<string, boolean> } = {}): Component[] {
  const comps: Component[] = [];
  const withSource = opts.withSource ?? board.power;
  if (withSource && board.supply) {
    comps.push(board.gen && !board.gen.at
      ? { kind: "source", id: "pile", plus: "T+", minus: "T-", volts: 0, internalOhms: board.gen.ohms, wave: board.gen.wave }
      : { kind: "source", id: "pile", plus: "T+", minus: "T-", volts: board.volts, internalOhms: board.pileOhms ?? 1.5 });
    if (board.gen?.at) comps.push({ kind: "source", id: "gen", plus: stripOf(board.gen.at), minus: "T-", volts: 0, internalOhms: board.gen.ohms, wave: board.gen.wave });
  }
  for (const p0 of board.parts) {
    let p = p0;
    if (p0.panne && !p0.dead) {
      const x = enPanne(p0);
      if (!x) continue;
      if ("court" in x) {
        // Claqué : le transistor court-circuite collecteur et émetteur (drain et source), la diode ses deux pattes.
        const [u, v] = p0.kind === "transistor" ? (p0.fet ? (({ s, d }) => [s, d])(fetHoles(p0)) : (({ e, c }) => [e, c])(bjtHoles(p0))) : [p0.a, p0.b];
        comps.push({ kind: "resistor", id: p0.id, a: stripOf(u), b: stripOf(v), ohms: 1, maxWatts: Infinity });
        continue;
      }
      p = x;
    }
    const a = stripOf(p.a);
    const b = stripOf(p.b);
    if (p.kind === "wire") comps.push({ kind: "wire", id: p.id, a, b });
    else if (p.kind === "resistor" && p.role) {
      const r = p.ohms ?? 1000;
      if (p.role === "pot") {
        const w = stripOf(midHole(p)), k = Math.min(1, Math.max(0, p.ratio ?? 0.5));
        comps.push({ kind: "resistor", id: `${p.id}:a`, a, b: w, ohms: Math.max(0.5, r * k), maxWatts: 0.25 });
        comps.push({ kind: "resistor", id: `${p.id}:b`, a: w, b, ohms: Math.max(0.5, r * (1 - k)), maxWatts: 0.25 });
      } else if (p.role === "inter") { if (p.closed) comps.push({ kind: "resistor", id: p.id, a, b, ohms: SWITCH_OHMS, maxWatts: Infinity }); }
      else if (p.role === "inverseur") {
        const w = stripOf(midHole(p));
        comps.push(p.closed ? { kind: "resistor", id: p.id, a: w, b, ohms: SWITCH_OHMS, maxWatts: Infinity } : { kind: "resistor", id: p.id, a, b: w, ohms: SWITCH_OHMS, maxWatts: Infinity });
      } else if (p.role === "lampe") { if (!p.dead) comps.push({ kind: "resistor", id: p.id, a, b, ohms: p.ohms ?? LAMPE.ohms, maxWatts: Infinity }); }
      else if (p.role === "moteur") comps.push({ kind: "resistor", id: p.id, a, b, ohms: p.ohms ?? MOTEUR.ohms, maxWatts: Infinity });
      else if (p.role === "fusible") { if (!p.dead) comps.push({ kind: "resistor", id: p.id, a, b, ohms: FUSE_OHMS, maxWatts: Infinity }); }
      else {
        const ohms = p.role === "ctn" ? ctnOhms(r, board.temp ?? 25) : p.role === "ldr" ? ldrOhms(board.lux ?? 100) : p.role === "buzzer" ? BUZZER_OHMS : r;
        comps.push({ kind: "resistor", id: p.id, a, b, ohms, maxWatts: Infinity });
      }
    }
    else if (p.kind === "resistor") comps.push({ kind: "resistor", id: p.id, a, b, ohms: p.ohms ?? 1000, maxWatts: 0.25 });
    else if (p.kind === "capacitor") { if (!p.dead) comps.push({ kind: "capacitor", id: p.id, a, b, farads: p.farads ?? 1e-4, polarized: electro(p.farads ?? 1e-4), maxVolts: 25 }); }
    else if (p.kind === "inductor") comps.push({ kind: "inductor", id: p.id, a, b, henries: p.henries ?? 0.01, ohms: bobineOhms(p.henries ?? 0.01) });
    else if (p.kind === "diode") comps.push({ kind: "diode", id: p.id, anode: a, cathode: b, vf: p.schottky ? 0.3 : 0.7, rs: p.zener ? 2 : p.schottky ? 0.3 : 0.5, imax: 30, ...(p.zener ? { zener: p.zener } : {}) });
    else if (p.kind === "transistor" && p.fet) {
      // Petits MOSFET TO-92 : 200 mA et 0,4 W au plus. L'IRLZ44N tient 20 A, mais 2 W sans radiateur.
      const h = fetHoles(p);
      if (!p.dead) comps.push({ kind: "fet", id: p.id, type: p.fet, s: stripOf(h.s), g: stripOf(h.g), d: stripOf(h.d), ...(p.fetModel ? avecRadiateur(p, FET_MODELS[p.fetModel]) : p.fet === "njfet" ? {} : { idMax: 0.2, pMax: 0.4 }) });
    }
    else if (p.kind === "opamp") {
      if (p.dead) continue;
      const q = opPins(p), info = Q8_INFO[p.op ?? "tl071"], st = (h: HoleId) => stripOf(h);
      // Consommation propre de la puce, et un léger décalage d'entrée comme sur un vrai composant.
      comps.push({ kind: "resistor", id: `${p.id}:iq`, a: st(q.vp), b: st(q.vn), ohms: 6000, maxWatts: 1e9 });
      comps.push({ kind: "opamp", id: p.id, inp: st(q.inp), inm: st(q.inm), out: st(q.out), vp: st(q.vp), vn: st(q.vn), model: info.model, vos: OP_MODELS[info.model].vos, ib: OP_MODELS[info.model].ib });
      if (q.b) comps.push({ kind: "opamp", id: `${p.id}:B`, inp: st(q.b.inp), inm: st(q.b.inm), out: st(q.b.out), vp: st(q.vp), vn: st(q.vn), model: info.model, vos: OP_MODELS[info.model].vos, ib: OP_MODELS[info.model].ib });
    }
    else if (p.kind === "relay") {
      const q = relayPins(p);
      if (!p.dead) comps.push({ kind: "resistor", id: p.id, a: stripOf(q.c1), b: stripOf(q.c2), ohms: relayCoilOhms(p.rating ?? 9), maxWatts: Infinity });
      if (opts.relays?.[p.id]) comps.push({ kind: "resistor", id: `${p.id}:k`, a: stripOf(q.com), b: stripOf(q.no), ohms: 0.05, maxWatts: Infinity });
    }
    else if (p.kind === "transistor") {
      if (!p.dead) {
        const q = bjtHoles(p);
        comps.push({ kind: "bjt", id: p.id, type: p.bjt ?? "npn", e: stripOf(q.e), b: stripOf(q.b), c: stripOf(q.c), ...(p.model ? avecRadiateur(p, BJT_LIMITS[p.model]) : {}), ...(opts.chaud?.[p.id] !== undefined ? { tC: opts.chaud[p.id] } : {}) });
      }
    }
    else if (!p.dead) comps.push({ kind: "led", id: p.id, anode: a, cathode: b, color: p.color ?? "rouge" });
  }
  return comps;
}

export interface BoardState {
  /** Tension de chaque bande, par rapport au − de la pile. */
  volts: Record<string, number>;
  parts: Record<string, { /** Transistor : température de la puce (°C), boîtier seul, air à 30 °C. */ temp?: number; current: number; voltage: number; power: number; lit?: boolean; burnt?: boolean; overloaded?: boolean; /** Transistor : courant de base. */ ib?: number; /** Relais : contact collé. */ closed?: boolean }>;
  sourceCurrent: number;
  /** Pile en court-circuit (plus de 1 A). */
  short: boolean;
}

/** Multimètre branché en ampèremètre : il ferme le circuit entre ses sondes. */
export interface Probes { mode: MeterMode; red: HoleId | null; black: HoleId | null }

/** Résout le circuit continu, relais compris : on recommence tant qu'un contact change d'état. */
export function solveRelays(board: Board, extra: Component[] = [], opts: { withSource?: boolean } = {}): { r: SolveResult | null; relays: Record<string, boolean> } {
  const rel = board.parts.filter((p) => p.kind === "relay");
  let relays: Record<string, boolean> = {};
  let r: SolveResult | null = null;
  // Les bipolaires de puissance s'échauffent, et une puce chaude conduit davantage : on reprend le calcul jusqu'à l'équilibre.
  // Si la température ne cesse de monter, c'est l'emballement thermique : on s'arrête à 150 °C, la puce est détruite.
  const puissants = board.parts.filter((p) => p.kind === "transistor" && !p.dead && (p.model === "bd139" || p.model === "bd140"));
  if (puissants.length && !rel.length) {
    const chaud: Record<string, number> = {};
    for (let k = 0; k < 40; k++) {
      const comps = [...netlist(board, { ...opts, chaud }), ...extra];
      if (!comps.some((c) => c.kind === "source")) return { r: null, relays };
      r = solve(comps, "T-");
      let ecart = 0;
      for (const p of puissants) {
        const t = Math.min(150, chipTemp(p, r.components[p.id]?.power ?? 0));
        ecart = Math.max(ecart, Math.abs(t - (chaud[p.id] ?? T_AIR)));
        chaud[p.id] = t;
      }
      if (ecart < 0.5) break;
    }
    return { r, relays };
  }
  for (let k = 0; k < 8; k++) {
    const comps = [...netlist(board, { ...opts, relays }), ...extra];
    if (!comps.some((c) => c.kind === "source")) return { r: null, relays };
    r = solve(comps, "T-");
    if (!rel.length) break;
    const next: Record<string, boolean> = {};
    for (const p of rel) next[p.id] = relayNext(p, relayCoilV(p, r.voltages), !!relays[p.id]);
    if (rel.every((p) => next[p.id] === !!relays[p.id])) break;
    relays = next;
  }
  return { r, relays };
}

export function simulate(board: Board, probes?: Probes): BoardState {
  const extra: Component[] = [];
  if (probes?.mode === "A" && probes.red && probes.black && stripOf(probes.red) !== stripOf(probes.black)) {
    extra.push({ kind: "resistor", id: "__shunt", a: stripOf(probes.red), b: stripOf(probes.black), ohms: 0.05, maxWatts: 1e9 });
  }
  const empty: BoardState = { volts: {}, parts: {}, sourceCurrent: 0, short: false };
  const { r, relays } = solveRelays(board, extra);
  if (!r) return empty;
  const parts: BoardState["parts"] = {};
  for (const p of board.parts) {
    const c = r.components[p.id];
    if (!c) continue;
    parts[p.id] = {
      current: c.current, voltage: c.voltage, power: c.power,
      lit: c.kind === "led" ? c.conducting && c.current > 0.0005 : undefined,
      burnt: c.burnt, overloaded: c.overloaded, ...(c.ib !== undefined ? { ib: c.ib } : {}),
      ...(p.kind === "transistor" ? { temp: chipTemp(p, c.power) } : {}),
    };
  }
  opHealth(board, r.voltages, parts);
  relayHealth(board, relays, parts);
  loadHealth(board, parts);
  const sourceCurrent = r.components.pile?.current ?? 0;
  return { volts: r.voltages, parts, sourceCurrent, short: sourceCurrent > 1 };
}

function relayHealth(board: Board, relays: Record<string, boolean>, parts: BoardState["parts"]) {
  for (const p of board.parts) {
    if (p.kind !== "relay") continue;
    const s = (parts[p.id] ??= { current: 0, voltage: 0, power: 0 });
    s.closed = !!relays[p.id];
    if (Math.abs(s.voltage) > RELAY_MAX * (p.rating ?? 9)) s.burnt = true;
  }
}

/** Contact fermé d'un interrupteur ou d'un inverseur. */
export const SWITCH_OHMS = 0.05;
/** Ampoule du tiroir : 6 V, 0,1 A (60 Ω à chaud). Elle claque au-delà de 1,4 fois sa tension. */
export const LAMPE = { volts: 6, ohms: 60, max: 1.4 };
/** Petit moteur 3-6 V : 15 Ω de bobinage ; il démarre vers 1,5 V. */
export const MOTEUR = { ohms: 15, demarre: 1.5 };

/** Lampes : éclat et filament claqué. (Le moteur tourne dès MOTEUR.demarre, la scène le lit dans sa tension.) */
function loadHealth(board: Board, parts: BoardState["parts"]) {
  for (const p of board.parts) {
    if (p.role !== "lampe") continue;
    const s = (parts[p.id] ??= { current: 0, voltage: 0, power: 0 });
    const nom = p.rating ?? LAMPE.volts;
    s.lit = !p.dead && Math.abs(s.voltage) > 0.3 * nom;
    if (Math.abs(s.voltage) > LAMPE.max * nom) s.burnt = true;
  }
}

/** Alimentation d'un AOP : inversée ou au-delà de sa tension maximale, la puce claque. */
export function opSupply(p: Part, volts: Record<string, number>) {
  const q = opPins(p);
  return (volts[stripOf(q.vp)] ?? 0) - (volts[stripOf(q.vn)] ?? 0);
}
function opHealth(board: Board, volts: Record<string, number>, parts: BoardState["parts"]) {
  for (const p of board.parts) {
    if (p.kind !== "opamp" || p.dead || !parts[p.id]) continue;
    const v = opSupply(p, volts);
    if (v < -0.5 || v > Q8_INFO[p.op ?? "tl071"].vmax) parts[p.id].burnt = true;
    parts[p.id].voltage = v;
  }
}

/** Le circuit change-t-il avec le temps (condensateur, signal) ? */
export const isLive = (board: Board) => !!board.gen || board.parts.some((p) => (p.kind === "capacitor" && !p.dead) || p.kind === "inductor" || !!p.rebondit);

function stateOf(board: Board, r: SolveResult, relays: Record<string, boolean> = {}): BoardState {
  const parts: BoardState["parts"] = {};
  for (const p of board.parts) {
    const c = r.components[p.id];
    if (!c) continue;
    parts[p.id] = { current: c.current, voltage: c.voltage, power: c.power, lit: c.kind === "led" ? c.conducting && c.current > 0.0005 : undefined, burnt: c.burnt, overloaded: c.overloaded, ...(c.ib !== undefined ? { ib: c.ib } : {}), ...(p.kind === "transistor" ? { temp: chipTemp(p, c.power) } : {}) };
  }
  opHealth(board, r.voltages, parts);
  relayHealth(board, relays, parts);
  loadHealth(board, parts);
  const sourceCurrent = r.components.pile?.current ?? 0;
  return { volts: r.voltages, parts, sourceCurrent, short: Math.abs(sourceCurrent) > 1 };
}

/** Un pas de simulation dans le temps : la mémoire des condensateurs avance. */
/** Contacts de relais d'un banc qui avance dans le temps (état du pas précédent). */
const relayMem = new WeakMap<SimMemory, Record<string, boolean>>();

export function stepBoard(board: Board, mem: SimMemory, t: number, dt: number, probes?: Probes): BoardState {
  const relays = relayMem.get(mem) ?? {};
  const comps = netlist(board, { relays });
  if (probes?.mode === "A" && probes.red && probes.black && stripOf(probes.red) !== stripOf(probes.black)) {
    comps.push({ kind: "resistor", id: "__shunt", a: stripOf(probes.red), b: stripOf(probes.black), ohms: 0.05, maxWatts: 1e9 });
  }
  if (!comps.length) return { volts: {}, parts: {}, sourceCurrent: 0, short: false };
  const ops = comps.filter((c) => c.kind === "opamp");
  const keepOp = (r: SolveResult) => { for (const c of ops) { (mem.op ??= {})[c.id] = r.components[c.id].opState ?? 0; (mem.opq ??= {})[c.id] = r.components[c.id].opQ!; } };
  const r = solve(comps, "T-", { t, dt, mem, opDamp: true });
  for (const c of comps) {
    if (c.kind === "capacitor") mem.vc[c.id] = r.components[c.id].voltage;
    else if (c.kind === "inductor") mem.il[c.id] = r.components[c.id].current;
  }
  keepOp(r);
  const next: Record<string, boolean> = {};
  for (const p of board.parts) if (p.kind === "relay") next[p.id] = relayNext(p, relayCoilV(p, r.voltages), !!relays[p.id]);
  relayMem.set(mem, next);
  const s = stateOf(board, r, relays);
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
    if (nr === nb) return { value: 0, display: "0,0 mA" };
    const { r } = solveRelays(board, [{ kind: "resistor", id: "__shunt", a: nr, b: nb, ohms: 0.05, maxWatts: 1e9 }]);
    if (!r) return { value: 0, display: "0,0 mA" };
    const i = r.components.__shunt.current;
    if (Math.abs(i) > 0.4) {
      return { value: NaN, display: "FUSE", fuseBlown: true, warning: `${fr(Math.abs(i), 1)} A à travers le multimètre : son fusible a fondu. Un ampèremètre se branche en série, jamais aux bornes d'un composant.` };
    }
    return { value: i * 1000, display: `${fr(i * 1000, 1)} mA` };
  }
  // Ohmmètre et testeur de continuité : le multimètre injecte son propre petit courant.
  const warning = board.power && board.supply ? "Circuit sous tension : la mesure de résistance est faussée et peut abîmer l'appareil. Coupe l'alimentation d'abord." : undefined;
  // Hors tension, un AOP ne pilote rien : l'ohmmètre ne voit que le réseau passif autour de lui (ses entrées et sa sortie sont laissées en l'air).
  const comps = netlist(board, { withSource: false }).filter((c) => c.kind !== "opamp" || (board.power && board.supply));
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

/** Un AOP DIP-8 : broche 1 cliquée sur la rangée e (ou f), le boîtier enjambe la tranchée vers la droite. */
export function canPlaceOpamp(board: Board, h: HoleId): string | null {
  const p = parseHole(h);
  if (!p || p.rail || (p.row !== "e" && p.row !== "f")) return "Un AOP DIP-8 se pose à cheval sur la tranchée centrale : clique un trou de la rangée e ou f, là où ira la broche 1.";
  if (p.col + 3 > COLS) return "Pas assez de place à droite : le boîtier occupe quatre colonnes.";
  const used = new Set(board.parts.flatMap(holesOf));
  if (dipHoles({ a: `e${p.col}` }).some((x) => used.has(x))) return "Un de ces trous est déjà occupé.";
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
