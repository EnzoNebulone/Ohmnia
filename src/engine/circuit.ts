/**
 * Moteur de circuits en courant continu, par analyse nodale.
 *
 * Chaque composant est ramené à une conductance éventuellement accompagnée
 * d'une source de courant (modèle de Norton). Les LED sont modélisées par
 * morceaux (bloquée / passante) et leur état est itéré jusqu'à cohérence.
 */
import { LEDS, type LedColor } from "./leds";

export type Node = string;

/** Forme d'un générateur de signaux : volts(t) = offset + peak × f(t). */
export interface Wave {
  shape: "sine" | "square" | "triangle";
  /** Carré : part de la période passée en haut (0,5 par défaut). C'est le rapport cyclique d'un hachage. */
  duty?: number;
  peak: number;
  freq: number;
  offset?: number;
  /** Modulation d'amplitude : la crête suit 1 + depth × sin(2π × freq × t). */
  am?: { freq: number; depth: number };
  /** Autres signaux superposés (plusieurs stations captées par la même antenne, par exemple). */
  others?: Wave[];
}

export type Component =
  | { kind: "source"; id: string; plus: Node; minus: Node; volts: number; internalOhms?: number; wave?: Wave }
  | { kind: "resistor"; id: string; a: Node; b: Node; ohms: number; maxWatts?: number }
  | { kind: "wire"; id: string; a: Node; b: Node }
  | { kind: "switch"; id: string; a: Node; b: Node; closed: boolean; /** En simulation temporelle : l'état s'inverse à cet instant. */ toggleAt?: number }
  | { kind: "led"; id: string; anode: Node; cathode: Node; color: LedColor }
  /** a est la borne + d'un condensateur polarisé. */
  | { kind: "capacitor"; id: string; a: Node; b: Node; farads: number; maxVolts?: number; polarized?: boolean }
  | { kind: "inductor"; id: string; a: Node; b: Node; henries: number; ohms?: number }
  | { kind: "diode"; id: string; anode: Node; cathode: Node; vf?: number; rs?: number; zener?: number; imax?: number }
  /** Source commandée en tension : u(plus, minus) = gain × u(cp, cn). Sert de transformateur idéal. */
  | { kind: "vcvs"; id: string; plus: Node; minus: Node; cp: Node; cn: Node; gain: number; internalOhms?: number }
  /** Transistor bipolaire, modèle d'Ebers et Moll. */
  | { kind: "bjt"; /** Température de la puce (°C) quand elle compte : transistor de puissance qui s'échauffe. */ tC?: number; id: string; type: "npn" | "pnp"; c: Node; b: Node; e: Node; beta?: number; /** Courant de collecteur maximal (A). */ icMax?: number; /** Puissance maximale (W). */ pMax?: number }
  /**
   * Transistor à effet de champ, modèle quadratique (avec une transition douce sous le seuil).
   * MOSFET à enrichissement (nmos, pmos) ou JFET (njfet, pjfet), symétrique drain-source.
   */
  | { kind: "fet"; id: string; type: FetType; d: Node; g: Node; s: Node; /** Tension de seuil (pincement pour un JFET), en valeur absolue sens N. */ vth?: number; /** Coefficient K (A/V²). */ k?: number; lambda?: number; idMax?: number; pMax?: number }
  /**
   * Amplificateur opérationnel : gain fini, pôle dominant (produit gain × bande), vitesse de balayage,
   * sortie limitée aux rails moins une marge, résistance de sortie (qui limite aussi le courant de court-circuit).
   * Les rails sont soit des nœuds (vp, vn : broches d'alimentation), soit des tensions fixes par rapport à la masse.
   */
  | { kind: "opamp"; id: string; inp: Node; inm: Node; out: Node; vp?: Node; vn?: Node; rails?: [lo: number, hi: number]; model?: OpModel; /** Tension de décalage d'entrée (V). */ vos?: number; /** Courant de polarisation entrant dans chaque entrée (A). */ ib?: number };

export type OpModel = "tl071" | "lm358" | "rrio" | "ua741";
/** Caractéristiques des AOP proposés : marges de sortie, produit gain × bande (Hz), vitesse de balayage (V/s). */
export const OP_MODELS: Record<OpModel, { name: string; hrHi: number; hrLo: number; gbw: number; slew: number; gain: number; rout: number; iMax: number; /** Tension de décalage typique (V). */ vos: number; /** Courant d'entrée typique (A). */ ib: number }> = {
  tl071: { name: "TL071 (entrée JFET)", hrHi: 1.5, hrLo: 1.5, gbw: 3e6, slew: 13e6, gain: 2e5, rout: 75, iMax: 0.025, vos: 3e-3, ib: 5e-11 },
  lm358: { name: "LM358 (alimentation unique)", hrHi: 1.5, hrLo: 0.02, gbw: 1e6, slew: 0.3e6, gain: 1e5, rout: 75, iMax: 0.025, vos: 3e-3, ib: 45e-9 },
  rrio: { name: "AOP rail à rail", hrHi: 0.05, hrLo: 0.05, gbw: 1e6, slew: 1e6, gain: 1e5, rout: 75, iMax: 0.025, vos: 3e-3, ib: 1e-12 },
  ua741: { name: "µA741 (historique)", hrHi: 2, hrLo: 2, gbw: 1e6, slew: 0.5e6, gain: 2e5, rout: 75, iMax: 0.025, vos: 2e-3, ib: 80e-9 },
};
const OP_SOFT = 0.02;
const OP_MIN_SLOPE = 0.01;
const softplus = (x: number) => (x > 30 ? x : Math.log1p(Math.exp(x)));
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
/**
 * Second essai d'un pas qui n'a pas convergé : seuls les AOP qui étaient saturés au pas précédent (un trigger qui va
 * basculer) avancent explicitement ; ceux en zone linéaire (contre-réaction) restent implicites, sinon ils vibreraient.
 */
function explicitOp(c: Extract<Component, { kind: "opamp" }>, opts: SolveOpts) {
  if (!opts.opExplicit) return false;
  const q = opts.mem?.opq?.[c.id], prev = opts.mem?.op?.[c.id];
  return !!q && prev !== undefined && (prev >= q.hi - 0.01 || prev <= q.lo + 0.01);
}

/** Sortie bornée entre lo et hi, raccord doux : renvoie la valeur et sa dérivée. */
function railClamp(u: number, lo: number, hi: number) {
  if (hi < lo) { const m = (hi + lo) / 2; hi = m; lo = m; }
  const w = OP_SOFT;
  const y = u - w * softplus((u - hi) / w) + w * softplus((lo - u) / w);
  const d = 1 - sigmoid((u - hi) / w) - sigmoid((lo - u) / w);
  return { y, d: Math.max(d, 0) };
}
/**
 * Tension interne d'un AOP (avant sa résistance de sortie) pour une tension différentielle vd.
 * En continu : clamp(A vd). Dans le temps : pôle dominant puis vitesse de balayage, à partir de l'état précédent.
 */
export function opInternal(c: Extract<Component, { kind: "opamp" }>, vd: number, lo: number, hi: number, dt?: number, prev?: number, noSlew = false) {
  const m = OP_MODELS[c.model ?? "tl071"];
  const A = m.gain;
  if (!dt || prev === undefined) {
    const r = railClamp(A * vd, lo, hi);
    return { e: r.y, de: r.d * A, raw: r.y, u: A * vd, dmax: A };
  }
  const tau = A / (2 * Math.PI * m.gbw), a = dt / tau;
  const P = (prev + a * A * vd) / (1 + a), dP = (a * A) / (1 + a);
  const sdt = noSlew ? 1e9 : m.slew * dt;
  const th = Math.tanh((P - prev) / sdt);
  const y = prev + sdt * th, dy = (1 - th * th) * dP;
  const r = railClamp(y, lo, hi);
  return { e: r.y, de: r.d * dy, raw: Math.max(lo - 0.2, Math.min(hi + 0.2, y)), u: P, dmax: dP };
}

export type FetType = "nmos" | "pmos" | "njfet" | "pjfet";

/** Constantes du transistor : tension thermique, courant de saturation, gain inverse. */
export const VT = 0.02585;
const IS_25 = 1e-14;
const IS = IS_25;
/** Température à laquelle le modèle de transistor est donné : l'air de l'atelier (°C). */
export const T_REF = 30;
const BETA_R = 2;
export const bjtDefaults = { beta: 150, icMax: 0.6, pMax: 0.625 };
const bjtPol = (c: { type: "npn" | "pnp" }) => (c.type === "npn" ? 1 : -1);
/** Courants d'Ebers et Moll (sens NPN) pour vbe et vbc donnés. */
function ebersMoll(vbe: number, vbc: number, beta: number, tC?: number) {
  const ef = Math.exp(Math.min(vbe, 1.2) / VT), er = Math.exp(Math.min(vbc, 1.2) / VT);
  // Une puce chaude conduit davantage : à courant égal, VBE perd 2 mV par degré (v4.114, emballement thermique).
  const IS = tC === undefined ? IS_25 : IS_25 * Math.exp((0.002 * (tC - T_REF)) / VT);
  const If = IS * (ef - 1), Ir = IS * (er - 1);
  return { If, Ir, gf: (IS / VT) * ef + GMIN_BJT, gr: (IS / VT) * er + GMIN_BJT, ic: If - Ir * (1 + 1 / BETA_R), ib: If / beta + Ir / BETA_R };
}
const GMIN_BJT = 1e-12;
/** Paramètres par défaut : un MOSFET de commutation « niveau logique » et un JFET petit signal. */
export const FET_DEFAULTS: Record<FetType, { vth: number; k: number; lambda: number; idMax: number; pMax: number }> = {
  nmos: { vth: 2, k: 0.5, lambda: 0.01, idMax: 5, pMax: 1.5 },
  pmos: { vth: 2, k: 0.5, lambda: 0.01, idMax: 5, pMax: 1.5 },
  // JFET : IDSS = K × Vp² / 2 ≈ 5 mA pour Vp = −1,5 V.
  njfet: { vth: -1.5, k: 0.0044, lambda: 0.01, idMax: 0.05, pMax: 0.35 },
  pjfet: { vth: -1.5, k: 0.0044, lambda: 0.01, idMax: 0.05, pMax: 0.35 },
};
export const fetPol = (t: FetType) => (t === "nmos" || t === "njfet" ? 1 : -1);
export const isJfet = (t: FetType) => t === "njfet" || t === "pjfet";
const fetParams = (c: { type: FetType; vth?: number; k?: number; lambda?: number }) => {
  const d = FET_DEFAULTS[c.type];
  return { vth: c.vth ?? d.vth, k: c.k ?? d.k, lambda: c.lambda ?? d.lambda };
};
/** Courant drain → source (sens N) et ses dérivées, pour vds ≥ 0. Transition douce autour du seuil. */
function fetF(vgs: number, vds: number, vth: number, k: number, lambda: number, jfet: boolean) {
  const n2 = 2 * 1.5 * VT;
  const x = (vgs - vth) / n2;
  let vov = x > 30 ? vgs - vth : n2 * Math.log1p(Math.exp(x));
  let dvov = x > 30 ? 1 : 1 / (1 + Math.exp(-x));
  // Un JFET ne s'ouvre pas davantage au-delà de VGS = 0 (la grille conduirait) : on plafonne.
  if (jfet && vov > -vth) { vov = -vth; dvov = 0; }
  const cl = 1 + lambda * vds;
  if (vds < vov) {
    const f = k * (vov * vds - (vds * vds) / 2);
    return { i: f * cl, gm: k * vds * dvov * cl, gds: k * (vov - vds) * cl + f * lambda };
  }
  const f = (k / 2) * vov * vov;
  return { i: f * cl, gm: k * vov * dvov * cl, gds: f * lambda };
}
/** Courant drain → source (sens N), symétrique : si vds < 0, drain et source échangent leurs rôles. */
export function fetI(vgs: number, vds: number, c: { type: FetType; vth?: number; k?: number; lambda?: number }) {
  const { vth, k, lambda } = fetParams(c);
  const j = isJfet(c.type);
  if (vds >= 0) return fetF(vgs, vds, vth, k, lambda, j);
  const r = fetF(vgs - vds, -vds, vth, k, lambda, j);
  return { i: -r.i, gm: -r.gm, gds: r.gm + r.gds };
}
const GATE_LEAK = 1e-9;

/** Limitation du pas de Newton sur une jonction (comme SPICE) : évite les exponentielles qui explosent. */
function pnjlim(vnew: number, vold: number): number {
  const vcrit = VT * Math.log(VT / (Math.SQRT2 * IS));
  if (vnew > vcrit && Math.abs(vnew - vold) > 2 * VT) {
    if (vold > 0) { const arg = 1 + (vnew - vold) / VT; return arg > 0 ? vold + VT * Math.log(arg) : vcrit; }
    return VT * Math.log(Math.max(vnew / VT, 1e-30));
  }
  return vnew;
}

/** Ce que les condensateurs et les bobines retiennent d'un pas de temps au suivant. */
export interface SimMemory { vc: Record<string, number>; il: Record<string, number>; /** État interne de chaque AOP (tension avant les rails). */ op?: Record<string, number>; /** Point de fonctionnement de chaque AOP au pas précédent, point de départ du pas suivant. */ opq?: Record<string, { vd: number; lo: number; hi: number; vo?: number }>; /** État de chaque diode au pas précédent. */ dst?: Record<string, "off" | "on" | "z"> }
export interface SolveOpts { t?: number; dt?: number; mem?: SimMemory; /** Continu par relaxation : seuls les AOP évoluent dans le temps, avec ce pas. */ opDt?: number; /** Transitoire : amortir les AOP dont Newton rebondit d'un rail à l'autre. */ opDamp?: boolean; /** Transitoire, second essai : état des AOP avancé explicitement (usage interne). */ opExplicit?: boolean }

export function waveAt(w: Wave, t: number): number {
  const ph = (t * w.freq) % 1;
  const f = w.shape === "sine" ? Math.sin(2 * Math.PI * ph) : w.shape === "square" ? (ph < (w.duty ?? 0.5) ? 1 : -1) : ph < 0.25 ? 4 * ph : ph < 0.75 ? 2 - 4 * ph : 4 * ph - 4;
  const env = w.am ? 1 + w.am.depth * Math.sin(2 * Math.PI * w.am.freq * t) : 1;
  return (w.offset ?? 0) + w.peak * env * f + (w.others ?? []).reduce((acc, o) => acc + waveAt(o, t), 0);
}
const sourceVolts = (c: Extract<Component, { kind: "source" }>, t: number) => (c.wave ? waveAt(c.wave, t) : c.volts);
const switchClosed = (c: Extract<Component, { kind: "switch" }>, t: number | undefined) => (c.toggleAt !== undefined && t !== undefined && t >= c.toggleAt ? !c.closed : c.closed);
function diodeParams(c: Extract<Component, { kind: "diode" }>) {
  return { vf: c.vf ?? 0.7, rs: c.rs ?? 0.5, imax: c.imax ?? 1, vz: c.zener };
}

export interface ComponentResult {
  id: string;
  kind: Component["kind"];
  /** Courant en ampères, compté de a vers b (anode vers cathode pour une LED, sortant du + pour une source). */
  current: number;
  /** Tension en volts aux bornes, a moins b (anode moins cathode pour une LED). */
  voltage: number;
  /** Puissance dissipée en watts (fournie, pour une source). */
  power: number;
  /** LED passante. */
  conducting?: boolean;
  /** LED détruite par un courant excessif. */
  burnt?: boolean;
  /** Résistance au-delà de sa puissance nominale. */
  overloaded?: boolean;
  /** Diode zener en conduction inverse. */
  zener?: boolean;
  /** Transistor : courant de base, tension base-émetteur, état. */
  ib?: number;
  vbe?: number;
  region?: "bloqué" | "linéaire" | "saturé";
  /** AOP : sortie en limitation (courant ou rail), état interne pour le pas suivant. */
  opSat?: "haut" | "bas" | "courant";
  opState?: number;
  opQ?: { vd: number; lo: number; hi: number; vo?: number };
  /** Transistor à effet de champ : tension grille-source, état (« saturé » = source de courant, « ohmique » = interrupteur fermé). */
  vgs?: number;
  fetRegion?: "bloqué" | "ohmique" | "saturé";
}

export interface SolveResult {
  voltages: Record<Node, number>;
  components: Record<string, ComponentResult>;
  ground: Node;
  iterations: number;
}

const WIRE_OHMS = 1e-4;
const DEFAULT_INTERNAL_OHMS = 0.5;
const GMIN = 1e-12;
const LED_OFF_G = 1e-9;

function ledParams(color: LedColor) {
  const l = LEDS[color];
  return { vf: l.forwardVolts, rs: l.seriesOhms, imax: l.maxCurrent };
}

export function solve(components: Component[], groundHint?: Node, opts: SolveOpts = {}): SolveResult {
  const { t, dt, mem } = opts;
  const odt = dt ?? opts.opDt;
  const nodes = new Set<Node>();
  for (const c of components) for (const n of terminals(c)) nodes.add(n);
  const firstSource = components.find((c) => c.kind === "source");
  const ground =
    groundHint ?? (nodes.has("gnd") ? "gnd" : firstSource?.kind === "source" ? firstSource.minus : [...nodes][0]);

  const free = [...nodes].filter((n) => n !== ground);
  const index = new Map(free.map((n, i) => [n, i]));
  const size = free.length;

  const ledOn = new Map<string, boolean>();
  for (const c of components) if (c.kind === "led") ledOn.set(c.id, false);
  /** État de chaque diode : bloquée, passante, ou zener en inverse. */
  const dState = new Map<string, "off" | "on" | "z">();
  // En transitoire, chaque diode repart de son état du pas précédent (sinon Newton peut osciller avec un AOP).
  for (const c of components) if (c.kind === "diode") dState.set(c.id, (odt && mem?.dst?.[c.id]) || "off");
  /** Point de fonctionnement de chaque transistor (sens NPN), affiné par Newton. */
  const jn = new Map<string, { vbe: number; vbc: number }>();
  for (const c of components) if (c.kind === "bjt") jn.set(c.id, { vbe: 0.6, vbc: -1 });
  const fq = new Map<string, { vgs: number; vds: number }>();
  for (const c of components) if (c.kind === "fet") fq.set(c.id, { vgs: 0, vds: 0 });
  /** Point de linéarisation de chaque AOP : tension différentielle et rails. */
  const oq = new Map<string, { vd: number; lo: number; hi: number }>();
  // Premier passage avec des rails très larges : la première solution est celle de l'AOP idéal en zone linéaire.
  // En transitoire, on repart du point du pas précédent : un montage à réaction positive (trigger) garde ainsi son état au lieu de tomber sur l'équilibre instable.
  for (const c of components) if (c.kind === "opamp") oq.set(c.id, (odt && mem?.opq?.[c.id]) || { vd: 0, lo: -1e3, hi: 1e3 });
  /** Limitation de courant de chaque AOP : 0 = sortie normale, ±1 = la sortie débite (ou absorbe) iMax. */
  const olim = new Map<string, number>();
  const olv = new Map<string, number>();
  const maxIt = jn.size || fq.size || oq.size ? 400 : 50;

  let v: number[] = new Array(size).fill(0);
  let iterations = 0;
  for (; iterations < maxIt; iterations++) {
    const G = Array.from({ length: size }, () => new Array(size).fill(0));
    const I = new Array(size).fill(0);
    const stampG = (a: Node, b: Node, g: number) => {
      const ia = index.get(a);
      const ib = index.get(b);
      if (ia !== undefined) G[ia][ia] += g;
      if (ib !== undefined) G[ib][ib] += g;
      if (ia !== undefined && ib !== undefined) {
        G[ia][ib] -= g;
        G[ib][ia] -= g;
      }
    };
    // Courant injecté dans le nœud `into`, prélevé sur `from`.
    const stampI = (from: Node, into: Node, i: number) => {
      const ia = index.get(into);
      const ib = index.get(from);
      if (ia !== undefined) I[ia] += i;
      if (ib !== undefined) I[ib] -= i;
    };

    for (let k = 0; k < size; k++) G[k][k] += GMIN;

    for (const c of components) {
      switch (c.kind) {
        case "source": {
          const g = 1 / (c.internalOhms ?? DEFAULT_INTERNAL_OHMS);
          stampG(c.plus, c.minus, g);
          stampI(c.minus, c.plus, sourceVolts(c, t ?? 0) * g);
          break;
        }
        case "resistor":
          stampG(c.a, c.b, 1 / Math.max(c.ohms, WIRE_OHMS));
          break;
        case "wire":
          stampG(c.a, c.b, 1 / WIRE_OHMS);
          break;
        case "switch":
          if (switchClosed(c, t)) stampG(c.a, c.b, 1 / WIRE_OHMS);
          break;
        case "capacitor": {
          // Modèle compagnon (Euler implicite) ; en continu, un condensateur est un circuit ouvert.
          if (!dt) { stampG(c.a, c.b, 1e-12); break; }
          const g = c.farads / dt;
          stampG(c.a, c.b, g);
          stampI(c.b, c.a, g * (mem?.vc[c.id] ?? 0));
          break;
        }
        case "inductor": {
          const r = Math.max(c.ohms ?? 0, WIRE_OHMS);
          if (!dt) { stampG(c.a, c.b, 1 / r); break; }
          const k = c.henries / dt, g = 1 / (r + k);
          stampG(c.a, c.b, g);
          stampI(c.b, c.a, -g * k * (mem?.il[c.id] ?? 0));
          break;
        }
        case "vcvs": {
          const g = 1 / (c.internalOhms ?? DEFAULT_INTERNAL_OHMS), k = g * c.gain;
          stampG(c.plus, c.minus, g);
          const ip = index.get(c.plus), im = index.get(c.minus), icp = index.get(c.cp), icn = index.get(c.cn);
          const put = (r: number | undefined, col: number | undefined, x: number) => { if (r !== undefined && col !== undefined) G[r][col] += x; };
          put(ip, icp, -k); put(ip, icn, k); put(im, icp, k); put(im, icn, -k);
          break;
        }
        case "diode": {
          const { vf, rs, vz } = diodeParams(c);
          const st = dState.get(c.id);
          if (st === "on") { stampG(c.anode, c.cathode, 1 / rs); stampI(c.anode, c.cathode, -vf / rs); }
          else if (st === "z" && vz) { stampG(c.anode, c.cathode, 1 / rs); stampI(c.anode, c.cathode, vz / rs); }
          else stampG(c.anode, c.cathode, LED_OFF_G);
          break;
        }
        case "bjt": {
          const p = bjtPol(c), beta = c.beta ?? bjtDefaults.beta;
          const { vbe, vbc } = jn.get(c.id)!;
          const m = ebersMoll(vbe, vbc, beta, c.tC);
          const ar = 1 + 1 / BETA_R;
          const Jf = m.If - m.gf * vbe, Jr = m.Ir - m.gr * vbc;
          // Courant entrant dans chaque borne = A·vbe + B·vbc + K (sens NPN), multiplié par la polarité.
          const rows: [Node, number, number, number][] = [
            [c.c, m.gf, -m.gr * ar, Jf - Jr * ar],
            [c.b, m.gf / beta, m.gr / BETA_R, Jf / beta + Jr / BETA_R],
          ];
          rows.push([c.e, -(rows[0][1] + rows[1][1]), -(rows[0][2] + rows[1][2]), -(rows[0][3] + rows[1][3])]);
          const ib = index.get(c.b), ie = index.get(c.e), ic = index.get(c.c);
          for (const [x, A, B, K] of rows) {
            const r = index.get(x);
            if (r === undefined) continue;
            if (ib !== undefined) G[r][ib] += A + B;
            if (ie !== undefined) G[r][ie] -= A;
            if (ic !== undefined) G[r][ic] -= B;
            I[r] -= p * K;
          }
          break;
        }
        case "fet": {
          const p = fetPol(c.type), { vgs, vds } = fq.get(c.id)!;
          const m = fetI(vgs, vds, c);
          const J = m.i - m.gm * vgs - m.gds * vds;
          const id = index.get(c.d), ig = index.get(c.g), is = index.get(c.s);
          // Courant sortant du drain dans le transistor : gm (Vg − Vs) + gds (Vd − Vs) + p J ; il rentre par la source.
          for (const [r, sg] of [[id, 1], [is, -1]] as const) {
            if (r === undefined) continue;
            if (ig !== undefined) G[r][ig] += sg * m.gm;
            if (is !== undefined) G[r][is] -= sg * (m.gm + m.gds);
            if (id !== undefined) G[r][id] += sg * m.gds;
            I[r] -= sg * p * J;
          }
          // Grille isolée : une fuite infime évite une grille « en l'air » mathématiquement indéterminée.
          stampG(c.g, c.s, GATE_LEAK);
          break;
        }
        case "opamp": {
          const m = OP_MODELS[c.model ?? "tl071"];
          const st = oq.get(c.id)!;
          const o = opInternal(c, st.vd, st.lo, st.hi, odt, odt ? mem?.op?.[c.id] ?? 0 : undefined, !dt);
          // Pente minimale dans la linéarisation : même saturé, Newton « voit » la boucle de contre-réaction.
          // Elle ne change pas la solution finale (vd = vd0 à convergence), seulement le chemin pour y arriver.
          // En transitoire, la pente utile est celle d'un pas (gain × dt / τ), et u la sortie visée avant les rails.
          const de = dt && explicitOp(c, opts) ? 0 : o.u > st.lo - 5 && o.u < st.hi + 5 ? Math.max(o.de, OP_MIN_SLOPE * o.dmax) : o.de;
          // Étage de sortie : source E derrière rout ; en limitation, une source de courant iMax (comme l'état d'une diode).
          const lim = olim.get(c.id) ?? 0;
          const io = index.get(c.out), ip = index.get(c.inp), im = index.get(c.inm);
          if (lim) {
            // Limitée : la source suit la sortie à iMax × rout près (point fixe, toujours bien conditionné).
            const g = 1 / m.rout;
            stampG(c.out, ground, g);
            if (io !== undefined) I[io] += g * ((olv.get(c.id) ?? 0) + lim * m.iMax * m.rout);
          } else {
            const g = 1 / m.rout;
            stampG(c.out, ground, g);
            if (io !== undefined) {
              if (ip !== undefined) G[io][ip] -= g * de;
              if (im !== undefined) G[io][im] += g * de;
              I[io] += g * (o.e - de * (st.vd - (c.vos ?? 0)));
            }
          }
          // Entrées : impédance très grande, et un éventuel courant de polarisation.
          stampG(c.inp, ground, 1e-12);
          stampG(c.inm, ground, 1e-12);
          if (c.ib) { stampI(c.inp, ground, c.ib); stampI(c.inm, ground, c.ib); }
          if (c.vp) stampG(c.vp, c.vn ?? ground, 1e-9);
          break;
        }
        case "led": {
          const { vf, rs } = ledParams(c.color);
          if (ledOn.get(c.id)) {
            const g = 1 / rs;
            stampG(c.anode, c.cathode, g);
            stampI(c.anode, c.cathode, -vf * g);
          } else {
            stampG(c.anode, c.cathode, LED_OFF_G);
          }
          break;
        }
      }
    }

    v = gauss(G, I);
    let changed = false;
    // Changements de limitation de courant : appliqués seulement quand tout le reste est stable, pour ne pas osciller avec les diodes.
    const limPending = new Map<string, number>();
    for (const c of components) {
      if (c.kind !== "bjt") continue;
      const p = bjtPol(c), old = jn.get(c.id)!;
      const vb = volt(v, index, c.b), ve = volt(v, index, c.e), vc = volt(v, index, c.c);
      const nbe = pnjlim(p * (vb - ve), old.vbe), nbc = pnjlim(p * (vb - vc), old.vbc);
      if (Math.abs(nbe - old.vbe) > 1e-7 || Math.abs(nbc - old.vbc) > 1e-7) changed = true;
      jn.set(c.id, { vbe: nbe, vbc: nbc });
    }
    for (const c of components) {
      if (c.kind !== "fet") continue;
      const p = fetPol(c.type), old = fq.get(c.id)!;
      const vg = volt(v, index, c.g), vs = volt(v, index, c.s), vd = volt(v, index, c.d);
      // Pas de Newton limité : au plus 0,5 V de VGS et 2 V de VDS par itération.
      const lim = (x: number, o: number, m: number) => o + Math.max(-m, Math.min(m, x - o));
      // Comme SPICE : on limite aussi la tension grille-drain, pour que le mode inversé (drain et source échangés) converge.
      const ngs = lim(p * (vg - vs), old.vgs, 0.5);
      const ngd = lim(p * (vg - vd), old.vgs - old.vds, 0.5);
      const nds = lim(ngs - ngd, old.vds, 2);
      if (Math.abs(ngs - old.vgs) > 1e-7 || Math.abs(nds - old.vds) > 1e-7) changed = true;
      fq.set(c.id, { vgs: ngs, vds: nds });
    }
    for (const c of components) {
      if (c.kind !== "opamp") continue;
      const m = OP_MODELS[c.model ?? "tl071"], old = oq.get(c.id)!;
      const vd = volt(v, index, c.inp) - volt(v, index, c.inm) + (c.vos ?? 0);
      const lo = c.vp ? volt(v, index, c.vn ?? ground) + m.hrLo : (c.rails?.[0] ?? 0) + m.hrLo;
      const hi = c.vp ? volt(v, index, c.vp) - m.hrHi : (c.rails?.[1] ?? 0) - m.hrHi;
      // En continu, Newton pourrait rebondir d'un rail à l'autre (sortie saturée = pente nulle). On borne donc A × vd
      // à un rail d'écart au-delà des rails, et on n'avance que d'une demi-plage par itération : la sortie traverse
      // la zone linéaire, où la pente plancher fait converger. En transitoire, la continuité d'un pas à l'autre suffit.
      let nvd = dt && explicitOp(c, opts) ? old.vd : vd;
      // En transitoire, seulement sur demande (opDamp) et si Newton rebondit déjà depuis 20 itérations.
      if ((!dt || (opts.opDamp && iterations >= 20)) && old.hi - old.lo < 1e3) {
        // u = sortie visée avant les rails (A × vd en continu, cible du pas en transitoire), affine en vd.
        const base = opInternal(c, old.vd, lo, hi, odt, odt ? mem?.op?.[c.id] ?? 0 : undefined, !dt);
        const k = base.dmax, span = Math.max(hi - lo, 1);
        const cl = (x: number) => Math.max(lo - span - 10, Math.min(hi + span + 10, x));
        const u0 = cl(base.u), u = cl(base.u + k * (vd - old.vd));
        const un = Math.abs(u - u0) > span / 2 ? u0 + Math.sign(u - u0) * (span / 2) : u;
        nvd = old.vd + (un - base.u) / k;
      }
      if (Math.abs(nvd - old.vd) * m.gain > 1e-6 || Math.abs(lo - old.lo) > 1e-6 || Math.abs(hi - old.hi) > 1e-6) changed = true;
      oq.set(c.id, { vd: nvd, lo, hi });
      // Limitation de courant : on y entre quand la source dépasserait iMax, on en sort quand E ne suffit plus à l'atteindre.
      const st2 = opInternal(c, nvd, lo, hi, odt, odt ? mem?.op?.[c.id] ?? 0 : undefined, !dt);
      const want = (st2.e - volt(v, index, c.out)) / m.rout, lim = olim.get(c.id) ?? 0;
      const next = lim === 0 ? (Math.abs(want) > m.iMax * 1.0001 ? Math.sign(want) : 0) : want * lim < m.iMax * 0.9999 ? 0 : lim;
      if (next !== lim) limPending.set(c.id, next);
      // Une sortie de limitation en attente fige le point de suivi : sinon la source « court » après la sortie sans fin.
      else if (lim) {
        const vo = volt(v, index, c.out);
        if (Math.abs(vo - (olv.get(c.id) ?? 0)) > 1e-6) changed = true;
        olv.set(c.id, vo);
      }
    }
    for (const c of components) {
      if (c.kind === "diode") {
        const { vf, vz } = diodeParams(c);
        const vak = volt(v, index, c.anode) - volt(v, index, c.cathode);
        const st = dState.get(c.id)!;
        const next = vak > vf + 1e-9 || (st === "on" && vak >= vf - 1e-9) ? "on" : vz && (vak < -vz - 1e-9 || (st === "z" && vak <= -vz + 1e-9)) ? "z" : "off";
        if (next !== st) { dState.set(c.id, next); changed = true; break; }
        continue;
      }
      if (c.kind !== "led") continue;
      const { vf } = ledParams(c.color);
      const vak = volt(v, index, c.anode) - volt(v, index, c.cathode);
      const on = ledOn.get(c.id)!;
      if (!on && vak > vf + 1e-9) {
        ledOn.set(c.id, true);
        changed = true;
        break; // une LED à la fois : évite les oscillations en série
      }
      if (on && vak < vf - 1e-9) {
        ledOn.set(c.id, false);
        changed = true;
        break;
      }
    }
    if (!changed && limPending.size) {
      for (const [id, x] of limPending) { olim.set(id, x); olv.set(id, volt(v, index, components.find((c) => c.id === id && c.kind === "opamp")!.kind === "opamp" ? (components.find((c) => c.id === id) as Extract<Component, { kind: "opamp" }>).out : ground)); }
      changed = true;
    }
    if (!changed) break;
  }

  if (odt && mem) mem.dst = Object.fromEntries(dState);
  // Newton n'a pas convergé avec des AOP : on cherche le continu en laissant les AOP évoluer jusqu'au repos.
  if (!odt && oq.size && iterations >= maxIt) return dcByRelaxation(components, groundHint, t);
  // Pas transitoire qui n'a pas convergé (bascule d'un trigger : plusieurs solutions, Newton rebondit) : on le refait
  // avec l'état des AOP avancé explicitement depuis le pas précédent. La sortie part dans le sens où l'entraînait
  // la différence d'entrée, à la vitesse de balayage : c'est la vraie physique d'une bascule, sans point faux.
  if (dt && oq.size && iterations >= maxIt && !opts.opExplicit) return solve(components, groundHint, { ...opts, opExplicit: true });
  const voltages: Record<Node, number> = { [ground]: 0 };
  for (const n of free) voltages[n] = volt(v, index, n);

  const results: Record<string, ComponentResult> = {};
  for (const c of components) results[c.id] = c.kind === "bjt" ? measureBjt(c, voltages) : c.kind === "fet" ? measureFet(c, voltages) : c.kind === "opamp" ? measureOp(c, voltages, ground, opts) : measure(c, voltages, ledOn, dState, opts);
  return { voltages, components: results, ground, iterations: iterations + 1 };
}

function measure(c: Component, V: Record<Node, number>, ledOn: Map<string, boolean>, dState: Map<string, "off" | "on" | "z">, opts: SolveOpts): ComponentResult {
  switch (c.kind) {
    case "source": {
      const u = V[c.plus] - V[c.minus];
      const r = c.internalOhms ?? DEFAULT_INTERNAL_OHMS;
      const i = (sourceVolts(c, opts.t ?? 0) - u) / r;
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i };
    }
    case "resistor": {
      const u = V[c.a] - V[c.b];
      const i = u / Math.max(c.ohms, WIRE_OHMS);
      const p = u * i;
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: p, overloaded: p > (c.maxWatts ?? 0.25) };
    }
    case "wire":
    case "switch": {
      const u = V[c.a] - V[c.b];
      const conducts = c.kind === "wire" || switchClosed(c, opts.t);
      return { id: c.id, kind: c.kind, current: conducts ? u / WIRE_OHMS : 0, voltage: u, power: 0 };
    }
    case "led": {
      const { vf, rs, imax } = ledParams(c.color);
      const u = V[c.anode] - V[c.cathode];
      const on = ledOn.get(c.id)!;
      const i = on ? (u - vf) / rs : u * LED_OFF_G;
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i, conducting: on, burnt: i > imax };
    }
    case "vcvs": {
      const u = V[c.plus] - V[c.minus];
      const i = (c.gain * (V[c.cp] - V[c.cn]) - u) / (c.internalOhms ?? DEFAULT_INTERNAL_OHMS);
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i };
    }
    case "capacitor": {
      const u = V[c.a] - V[c.b];
      const i = opts.dt ? (c.farads / opts.dt) * (u - (opts.mem?.vc[c.id] ?? 0)) : 0;
      const burnt = (c.polarized && u < -1) || (c.maxVolts !== undefined && Math.abs(u) > c.maxVolts);
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i, burnt };
    }
    case "opamp": return { id: c.id, kind: c.kind, current: 0, voltage: 0, power: 0 };
    case "inductor": {
      const u = V[c.a] - V[c.b];
      const r = Math.max(c.ohms ?? 0, WIRE_OHMS);
      let i = u / r;
      if (opts.dt) { const k = c.henries / opts.dt; i = (u + k * (opts.mem?.il[c.id] ?? 0)) / (r + k); }
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i };
    }
    case "bjt":
      return measureBjt(c, V);
    case "fet":
      return measureFet(c, V);
    case "diode": {
      const { vf, rs, imax, vz } = diodeParams(c);
      const u = V[c.anode] - V[c.cathode];
      const st = dState.get(c.id)!;
      const i = st === "on" ? (u - vf) / rs : st === "z" && vz ? (u + vz) / rs : u * LED_OFF_G;
      return { id: c.id, kind: c.kind, current: i, voltage: u, power: u * i, conducting: st === "on", zener: st === "z", burnt: Math.abs(i) > imax };
    }
  }
}

function measureFet(c: Extract<Component, { kind: "fet" }>, V: Record<Node, number>): ComponentResult {
  const p = fetPol(c.type), d = FET_DEFAULTS[c.type];
  const vgs = p * (V[c.g] - V[c.s]), vds = p * (V[c.d] - V[c.s]);
  const { vth } = fetParams(c);
  const id = p * fetI(vgs, vds, c).i;
  const u = V[c.d] - V[c.s];
  const power = Math.abs(u * id);
  const on = vgs - vth;
  const region = Math.abs(id) < 1e-6 || on < 0 ? "bloqué" : Math.abs(vds) < on ? "ohmique" : "saturé";
  const burnt = Math.abs(id) > (c.idMax ?? d.idMax) || power > (c.pMax ?? d.pMax) * 1.5;
  return { id: c.id, kind: c.kind, current: id, voltage: u, power, vgs: V[c.g] - V[c.s], fetRegion: region, burnt, conducting: region !== "bloqué" };
}

/** Point de repos d'un circuit à AOP difficile pour Newton : les AOP suivent leur dynamique (pôle dominant) jusqu'à l'équilibre. */
function dcByRelaxation(components: Component[], groundHint: Node | undefined, t: number | undefined): SolveResult {
  const mem: SimMemory = { vc: {}, il: {}, op: {}, opq: {} };
  const ops = components.filter((c): c is Extract<Component, { kind: "opamp" }> => c.kind === "opamp");
  const opDt = 1e-5;
  // Les vingt dernières sorties de chaque AOP : un push-pull dans la boucle, au repos dans sa zone morte, laisse la sortie
  // frémir d'un millivolt sans jamais se poser. Quand elle ne fait plus que frémir, sans dérive, le repos est trouvé.
  const vus = new Map<string, number[]>();
  let r = solve(components, groundHint, { t, opDt, mem });
  for (let k = 0; k < 3000; k++) {
    let moved = 0;
    for (const c of ops) {
      const x = r.components[c.id].opState ?? 0;
      moved = Math.max(moved, Math.abs(x - (mem.op![c.id] ?? 0)));
      mem.op![c.id] = x;
      mem.opq![c.id] = r.components[c.id].opQ!;
    }
    if (k > 0 && moved < 1e-7) break;
    let fremit = k >= 40;
    for (const c of ops) {
      const h = vus.get(c.id) ?? [];
      h.push(mem.op![c.id]);
      if (h.length > 20) h.shift();
      vus.set(c.id, h);
      if (h.length < 20) { fremit = false; continue; }
      const moy = (xs: number[]) => xs.reduce((x, y) => x + y, 0) / xs.length;
      if (Math.max(...h) - Math.min(...h) > 5e-3 || Math.abs(moy(h.slice(10)) - moy(h.slice(0, 10))) > 5e-4) fremit = false;
    }
    if (fremit) break;
    r = solve(components, groundHint, { t, opDt, mem });
  }
  return r;
}

function measureOp(c: Extract<Component, { kind: "opamp" }>, V: Record<Node, number>, ground: Node, opts: SolveOpts): ComponentResult {
  const m = OP_MODELS[c.model ?? "tl071"];
  const at = (n: Node | undefined) => (n === undefined ? 0 : V[n] ?? 0);
  const vd = at(c.inp) - at(c.inm) + (c.vos ?? 0);
  const lo = c.vp ? at(c.vn ?? ground) + m.hrLo : (c.rails?.[0] ?? 0) + m.hrLo;
  const hi = c.vp ? at(c.vp) - m.hrHi : (c.rails?.[1] ?? 0) - m.hrHi;
  const odt = opts.dt ?? opts.opDt;
  const vdEff = opts.dt && explicitOp(c, opts) ? opts.mem?.opq?.[c.id]?.vd ?? vd : vd;
  const o = opInternal(c, vdEff, lo, hi, odt, odt ? opts.mem?.op?.[c.id] ?? 0 : undefined, !opts.dt);
  const vout = at(c.out);
  const raw = (o.e - vout) / m.rout;
  const lim = Math.abs(raw) >= m.iMax * 0.999;
  const i = Math.max(-m.iMax, Math.min(m.iMax, raw));
  const sat = lim ? "courant" : o.e > hi - 0.05 ? "haut" : o.e < lo + 0.05 ? "bas" : undefined;
  return { id: c.id, kind: c.kind, current: i, voltage: vout - at(ground), power: Math.abs(i * (vout - (i > 0 ? hi : lo))), overloaded: lim, opSat: sat, opState: o.raw, opQ: { vd, lo, hi, vo: vout }, conducting: true };
}

function measureBjt(c: Extract<Component, { kind: "bjt" }>, V: Record<Node, number>): ComponentResult {
  const p = bjtPol(c), beta = c.beta ?? bjtDefaults.beta;
  const vbe = p * (V[c.b] - V[c.e]), vbc = p * (V[c.b] - V[c.c]);
  const m = ebersMoll(vbe, vbc, beta, c.tC);
  const ic = p * m.ic, ib = p * m.ib, vce = V[c.c] - V[c.e];
  const power = Math.abs(vce * ic) + Math.abs((V[c.b] - V[c.e]) * ib);
  const region = Math.abs(ic) < 1e-6 ? "bloqué" : p * vce < 0.3 ? "saturé" : "linéaire";
  const burnt = Math.abs(ic) > (c.icMax ?? bjtDefaults.icMax) || power > (c.pMax ?? bjtDefaults.pMax) * 1.5 || (c.tC ?? 0) >= 150;
  return { id: c.id, kind: c.kind, current: ic, voltage: vce, power, ib, vbe: V[c.b] - V[c.e], region, burnt, conducting: region !== "bloqué" };
}

export interface Trace {
  t: number[];
  /** Tension de chaque nœud à chaque instant. */
  v: Record<Node, number[]>;
  /** Courant de chaque composant à chaque instant. */
  i: Record<string, number[]>;
  /** Composants détruits à un moment de la simulation. */
  burnt: string[];
}

/** Simulation dans le temps, à pas fixe, en partant de condensateurs vides et de bobines au repos. */
export function transient(components: Component[], o: { tEnd: number; dt: number; ground?: Node; mem?: SimMemory; /** Partir du point de repos continu (condensateurs chargés) plutôt que de condensateurs vides. */ dcStart?: boolean }): Trace {
  const mem: SimMemory = { vc: { ...(o.mem?.vc ?? {}) }, il: { ...(o.mem?.il ?? {}) }, op: { ...(o.mem?.op ?? {}) }, opq: { ...(o.mem?.opq ?? {}) } };
  if (o.dcStart) {
    const r0 = solve(components, o.ground, { t: 0 });
    for (const c of components) {
      if (c.kind === "opamp") { mem.op![c.id] = r0.components[c.id].opState ?? 0; mem.opq![c.id] = r0.components[c.id].opQ!; }
      if (c.kind === "capacitor") mem.vc[c.id] = r0.components[c.id].voltage;
      if (c.kind === "inductor") mem.il[c.id] = r0.components[c.id].current;
    }
  }
  const out: Trace = { t: [], v: {}, i: {}, burnt: [] };
  const burnt = new Set<string>();
  const steps = Math.round(o.tEnd / o.dt);
  for (let k = 1; k <= steps; k++) {
    const t = k * o.dt;
    const r = solve(components, o.ground, { t, dt: o.dt, mem });
    out.t.push(t);
    for (const [n, x] of Object.entries(r.voltages)) (out.v[n] ??= []).push(x);
    for (const [id, c] of Object.entries(r.components)) {
      (out.i[id] ??= []).push(c.current);
      if (c.burnt) burnt.add(id);
    }
    for (const c of components) {
      if (c.kind === "capacitor") mem.vc[c.id] = r.components[c.id].voltage;
      if (c.kind === "inductor") mem.il[c.id] = r.components[c.id].current;
      if (c.kind === "opamp") { mem.op![c.id] = r.components[c.id].opState ?? 0; mem.opq![c.id] = r.components[c.id].opQ!; }
    }
  }
  out.burnt = [...burnt];
  return out;
}

function terminals(c: Component): Node[] {
  switch (c.kind) {
    case "source":
      return [c.plus, c.minus];
    case "vcvs":
      return [c.plus, c.minus, c.cp, c.cn];
    case "bjt":
      return [c.c, c.b, c.e];
    case "fet":
      return [c.d, c.g, c.s];
    case "opamp":
      return [c.inp, c.inm, c.out, ...(c.vp ? [c.vp] : []), ...(c.vn ? [c.vn] : [])];
    case "led":
    case "diode":
      return [c.anode, c.cathode];
    default:
      return [c.a, c.b];
  }
}

function volt(v: number[], index: Map<Node, number>, n: Node): number {
  const i = index.get(n);
  return i === undefined ? 0 : v[i];
}

/** Élimination de Gauss avec pivot partiel. */
export function gauss(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    if (Math.abs(M[pivot][col]) < 1e-18) throw new Error("Circuit insoluble : matrice singulière");
    [M[col], M[pivot]] = [M[pivot], M[col]];
    for (let r = col + 1; r < n; r++) {
      const f = M[r][col] / M[col][col];
      if (f === 0) continue;
      for (let k = col; k <= n; k++) M[r][k] -= f * M[col][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x;
}
