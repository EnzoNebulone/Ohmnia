/**
 * Les missions de conception : un cahier des charges, une feuille blanche.
 * Chaque mission se décrit par ce qu'il faut poser et ce que le montage doit faire
 * pour chaque position des interrupteurs ; la correction est commune à toutes.
 */
import { MISSIONS_RADIO, RETIRES } from "@/content/niveau-1/fil-rouge";
import { SUJETS_MISSIONS } from "@/content/sujets";
import { MISSIONS_AMPLI } from "@/content/niveau-2/fil-rouge";
import { MISSIONS_NOMADE } from "@/content/niveau-3/fil-rouge";
import { MISSIONS_STUDIO } from "@/content/niveau-4/fil-rouge";
import { LEDS, type LedColor } from "./leds";
import { labels, nodesOf, simulate, simulateTime, type SKind, type SPart, type Sheet, type SimOpts, type SimState, type TimeSim } from "./schema";
import type { OpModel, Wave } from "./circuit";
import { AVANCEES } from "./conceptions-avancees";
import { AMPLI_CONCEPTIONS } from "./conceptions-ampli";
import { BJT_CONCEPTIONS } from "./conceptions-bjt";
import { FET_CONCEPTIONS } from "./conceptions-fet";
import { NOMADE_CONCEPTIONS } from "./conceptions-nomade";
import { STUDIO_CONCEPTIONS } from "./conceptions-studio";
import { AOP_CONCEPTIONS } from "./conceptions-aop";

export type Difficulte = "facile" | "moyen" | "difficile";
export const DIFFICULTES: Record<Difficulte, { label: string; xp: number }> = {
  facile: { label: "Facile", xp: 40 },
  moyen: { label: "Moyen", xp: 60 },
  difficile: { label: "Difficile", xp: 90 },
};

export interface Variant {
  volts: number;
  /** Plage de courant des LED, en mA. */
  min: number;
  max: number;
  /** Tension attendue au voltmètre. */
  target?: number;
  /** Courant maximal fourni par la pile, en mA. */
  total?: number;
  /** Tension nominale des lampes, si elle diffère de celle de la pile. */
  nominal?: number;
  /** Valeur de la charge imposée (module, en ohms). */
  load?: number;
  /** Paramètres propres à la mission. */
  p?: Record<string, number>;
}

export interface Palette {
  led?: LedColor[];
  inter?: number;
  inverseur?: number;
  lampe?: number;
  moteur?: number;
  /** Voltmètre fourni (ou nombre de voltmètres). */
  voltmetre?: boolean | number;
  amperemetre?: boolean;
  /** Nombre de résistances disponibles (0 : aucune). */
  resistances?: number;
  /** Nombre maximal de LED de chaque couleur. */
  ledMax?: number;
  /** Nombre de piles fournies (1 par défaut). */
  piles?: number;
  condensateur?: number;
  diode?: number;
  zener?: number;
  bobine?: number;
  /** Générateur de signaux réglable. */
  gbf?: boolean;
  /** Source alternative imposée (secteur, transformateur, émetteur) : non réglable. */
  secteur?: (v: Variant) => { label: string; wave: Wave };
  /** Nombre de voies d'oscilloscope. */
  oscillo?: number;
  transfo?: boolean;
  /** Une charge imposée (module), de la valeur de la variante. */
  charge?: boolean;
  /** Choix de la puissance des résistances. */
  watts?: boolean;
  /** Transistors fournis. */
  npn?: number;
  pnp?: number;
  /** Référence affichée des transistors bipolaires fournis (BC547, BD139…). */
  npnRef?: string;
  pnpRef?: string;
  nmos?: number;
  pmos?: number;
  njfet?: number;
  /** Amplificateurs opérationnels fournis. */
  aop?: number;
  /** Composants passifs du niveau 1 : potentiomètre (valeurs au choix), thermistance, photorésistance, relais, écouteur, fusible, Schottky, buzzer. */
  pot?: number;
  potValues?: number[];
  ctn?: number;
  ldr?: number;
  relais?: number;
  ecouteur?: number;
  fusible?: number;
  /** Valeurs de thermistance CTN au choix (à 25 °C), et tensions de bobine de relais au choix. */
  ctnValues?: number[];
  relaisValues?: number[];
  /** Calibres de fusible au choix, en ampères. */
  fuseValues?: number[];
  /** Impédances d'écouteur au choix, en ohms. */
  ecouteurValues?: number[];
  schottky?: number;
  buzzer?: number;
  /** Modèles d'AOP au choix (TL071 seul par défaut). */
  aopModels?: OpModel[];
  /** Alimentation des AOP, non dessinée : symétrique (rails, ±12 V par défaut) ou unique, entre la masse et la pile. */
  aopSupply?: "single" | [number, number];
}

/** Ce que reçoivent les contrôles propres à une mission. */
export interface Ctx {
  sheet: Sheet;
  v: Variant;
  of: (k: SKind) => Sheet["parts"];
  lab: Record<string, string>;
  /** Nœud électrique d'un point. */
  node: ReturnType<typeof nodesOf>;
  dc: (o?: SimOpts) => SimState;
  /** Simulation dans le temps, avec le réglage de la mission (et d'éventuelles surcharges). */
  time: (o?: Partial<{ tEnd: number; dt: number; wave: Partial<Wave> }> & SimOpts) => TimeSim;
}

/** Sorties observées : « led:rouge » (toutes les LED rouges), « lampe », « moteur ». */
export type Outputs = Record<string, boolean>;
type Logic = (s: boolean[], k: (0 | 1)[]) => Outputs;

export interface Check { ok: boolean; text: string; /** Un échec bloquant interdit toute étoile ; sinon il coûte la 2e étoile. */ hard: boolean }

export interface ConceptionMission {
  id: string;
  /** Niveau du parcours (1 par défaut). */
  level?: number;
  title: string;
  client: string;
  /** Fil rouge : à quoi sert la mission pour la radio du niveau 1. */
  radio?: string;
  difficulty: Difficulte;
  brief: (v: Variant) => string;
  /** Les exigences, en clair. */
  specs: (v: Variant) => string[];
  /** Fiche de sujet : les points à traiter, dans l'ordre (calculer, choisir, câbler, prouver). */
  points?: (v: Variant) => string[];
  /** Repères des leçons utiles (« 1B », « 2.3C »). */
  lecons?: string[];
  palette: Palette;
  variants: Variant[];
  /** Ce qu'il faut poser, exactement. */
  need: Partial<Record<string, number>>;
  /** Nombre minimal de résistances (un pont en demande deux). */
  minR?: number;
  /** Ce que le montage doit faire. Plusieurs fonctions : l'une d'elles suffit (ordre des interrupteurs libre, etc.). */
  logics?: Logic[];
  /** Conseil affiché quand la fonction n'est pas respectée. */
  hint?: string;
  /** Courant des LED allumées dans [min, max]. */
  range?: boolean;
  /** Courant minimal de chaque LED allumée. */
  minLed?: number;
  /** Retirer une LED ne doit pas éteindre les autres. */
  independent?: boolean;
  /** Courant fourni par la pile limité à total. */
  total?: boolean;
  /** Le voltmètre doit lire target. */
  volt?: boolean;
  /** L'ampèremètre doit mesurer le courant de la LED, ou celui de la pile. */
  amp?: "led" | "pile";
  /** Mission en simulation dans le temps : durée, pas, et instant où les interrupteurs basculent. */
  time?: (v: Variant) => { tEnd: number; dt: number; toggleAt?: number; dcStart?: boolean };
  /** Contrôles propres à la mission. */
  extra?: (c: Ctx) => Check[];
  /** Chapitre du cours qui l'ouvre. */
  chapitre?: number;
  /** Schéma de départ, s'il n'y a pas encore de brouillon (dépannage, suite d'une mission). */
  start?: (v: Variant) => Omit<SPart, "id">[];
  /** Mission « suite » : on repart du brouillon de cette mission-là, s'il existe. */
  suite?: string;
  /** Feuille plus grande que d'habitude (challenges). */
  grid?: { cols: number; rows: number };
  xpPerStar: number;
}

const fmA = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} mA`;
const fV = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`;
const ledName = (c: string) => `la LED ${LEDS[c as LedColor].name.toLowerCase()}`;
const outName = (o: string) => (o.startsWith("led:") ? ledName(o.slice(4)) : o === "lampe" ? "la lampe" : o === "buzzer" ? "le buzzer" : "le moteur");
const outVerb = (o: string, on: boolean) => (o === "moteur" ? (on ? "tourner" : "être à l'arrêt") : o === "buzzer" ? (on ? "sonner" : "se taire") : on ? "être allumée" : "être éteinte");

function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]));
}

/** États observés : allumé, éteint, ou entre les deux (lampe sous-alimentée). */
function observe(s: SimState, out: string): "on" | "off" | "dim" {
  if (out.startsWith("led:")) {
    const ls = s.leds.filter((l) => l.color === out.slice(4));
    if (!ls.length) return "off";
    return ls.every((l) => l.lit) ? "on" : ls.some((l) => l.lit) ? "dim" : "off";
  }
  if (out === "buzzer") {
    const bz = Object.values(s.buzz);
    return !bz.length ? "off" : bz.every(Boolean) ? "on" : bz.some(Boolean) ? "dim" : "off";
  }
  const ls = s.loads.filter((l) => l.kind === out);
  if (!ls.length) return "off";
  return ls.every((l) => l.on) ? "on" : ls.every((l) => l.ratio < 0.3) ? "off" : "dim";
}

function describe(sheet: Sheet, sw: string[], inv: string[], c: { closed: Record<string, boolean>; pos: Record<string, 0 | 1> }) {
  const lab = labels(sheet);
  const parts = [
    ...sw.map((id) => `${lab[id]} ${c.closed[id] ? "fermé" : "ouvert"}`),
    ...inv.map((id) => `${lab[id]} en position ${c.pos[id] + 1}`),
  ];
  return parts.length ? `Avec ${parts.join(", ")}` : "Sous tension";
}

/** Résistance interne d'une source imposée (secteur, transformateur). */
export const PRESET_OHMS = 0.5;

const NEED_NAMES: Record<string, string> = {
  inter: "interrupteur", inverseur: "inverseur", lampe: "lampe", moteur: "moteur", voltmetre: "voltmètre", amperemetre: "ampèremètre",
  pile: "pile", condensateur: "condensateur", diode: "diode", zener: "diode zener", bobine: "bobine", gbf: "générateur", oscillo: "voie d'oscilloscope",
  transfo: "transformateur", charge: "charge", resistance: "résistance", npn: "transistor NPN", pnp: "transistor PNP", nmos: "MOSFET N", pmos: "MOSFET P", njfet: "JFET N", aop: "AOP",
  pot: "potentiomètre", ctn: "thermistance CTN", ldr: "photorésistance", relais: "relais", ecouteur: "écouteur", fusible: "fusible", schottky: "diode Schottky", buzzer: "buzzer",
};

export interface ConceptionGrade { stars: 0 | 1 | 2 | 3; checks: Check[] }

/** La correction commune : les contrôles de base, puis ceux que demande la mission. */
export function checkConception(m: ConceptionMission, sheet: Sheet, v: Variant): Check[] {
  const out: Check[] = [];
  const of = (k: SKind) => sheet.parts.filter((p) => p.kind === k);
  const piles = of("pile").length;
  const wantPiles = m.need.pile ?? (m.need.gbf ? 0 : 1);
  const srcs = piles + of("gbf").length;
  if (wantPiles > 0 || piles > 0) {
    const ok = piles === wantPiles;
    out.push({ ok, hard: true, text: ok ? "Alimentation présente." : piles === 0 ? "Il manque la pile." : wantPiles === 0 ? "Pas de pile dans cette mission : le signal vient du générateur." : piles < wantPiles ? `Il faut ${wantPiles} piles (tu en as posé ${piles}).` : wantPiles === 1 ? "Une seule pile est fournie." : `${wantPiles} piles seulement sont fournies.` });
    if (!ok) return out;
  }

  // Ce qu'il faut poser.
  const missing: string[] = [];
  for (const [what, n] of Object.entries(m.need)) {
    const have = what.startsWith("led:") ? of("led").filter((p) => p.color === what.slice(4)).length : of(what as SKind).length;
    if (have !== n) {
      const name = what.startsWith("led:") ? `LED ${LEDS[what.slice(4) as LedColor].name.toLowerCase()}` : NEED_NAMES[what] ?? what;
      missing.push(`${n} ${name}${n! > 1 ? "s" : ""} (tu en as posé ${have})`);
    }
  }
  if ((m.minR ?? 0) > of("resistance").length) missing.push(`au moins ${m.minR} résistances`);
  out.push({ ok: !missing.length, hard: true, text: missing.length ? `Il faut ${missing.join(", ")}.` : "Tous les composants demandés sont posés." });
  if (missing.length) return out;

  const lab0 = labels(sheet);
  const node = nodesOf(sheet);
  const baseOpts: SimOpts = { nominal: v.nominal };
  let memo: TimeSim | null = null;
  const ctx: Ctx = {
    sheet, v, of, lab: lab0, node,
    dc: (o) => simulate(sheet, v.volts, { ...baseOpts, ...o }),
    time: (o) => {
      const cfg = m.time?.(v) ?? { tEnd: 0.05, dt: 1e-4 };
      const toggleAt = cfg.toggleAt !== undefined ? Object.fromEntries(of("inter").map((p) => [p.id, cfg.toggleAt!])) : undefined;
      if (!o && memo) return memo;
      // Une source imposée (secteur, transformateur, antenne) garde toujours son signal, et a une faible résistance interne.
      const preset = m.palette.secteur?.(v).wave;
      const wave = preset || o?.wave ? { ...preset, ...o?.wave } : undefined;
      const sh = preset ? { parts: sheet.parts.map((p) => (p.kind === "gbf" ? { ...p, ohms: PRESET_OHMS, wave: preset } : p)) } : sheet;
      const r = simulateTime(sh, v.volts, { tEnd: cfg.tEnd, dt: cfg.dt, toggleAt, dcStart: cfg.dcStart, ...baseOpts, ...o, wave });
      if (!o) memo = r;
      return r;
    },
  };

  if (m.time) {
    if (!srcs) return out;
    const sim = ctx.time();
    out.push({ ok: !sim.short, hard: true, text: sim.short ? "Court-circuit : la source débite sans rien pour limiter le courant." : "Pas de court-circuit." });
    const dead = sim.burnt.map((id) => {
      const p = sheet.parts.find((x) => x.id === id)!;
      return p.kind === "condensateur" ? `${lab0[id]} a éclaté (monté à l'envers ou trop de tension)` : `${lab0[id]} a grillé`;
    });
    out.push({ ok: !dead.length, hard: true, text: dead.length ? `${dead.join(", ")}.` : "Aucun composant détruit." });
    if (sim.overloaded.length) out.push({ ok: false, hard: false, text: `${sim.overloaded.map((id) => lab0[id]).join(", ")} chauffe au-delà de sa puissance.` });
    if (m.extra && !sim.short && !dead.length) out.push(...m.extra(ctx));
    return out;
  }

  // Toutes les positions des interrupteurs et inverseurs.
  const sw = of("inter").map((p) => p.id), inv = of("inverseur").map((p) => p.id);
  const combos: { closed: Record<string, boolean>; pos: Record<string, 0 | 1>; s: boolean[]; k: (0 | 1)[] }[] = [];
  for (let mask = 0; mask < 1 << (sw.length + inv.length); mask++) {
    const s = sw.map((_, i) => !!(mask & (1 << i)));
    const k = inv.map((_, i) => ((mask >> (sw.length + i)) & 1) as 0 | 1);
    combos.push({ s, k, closed: Object.fromEntries(sw.map((id, i) => [id, s[i]])), pos: Object.fromEntries(inv.map((id, i) => [id, k[i]])) });
  }
  const states = combos.map((c) => ({ c, sim: simulate(sheet, v.volts, { ...baseOpts, closed: c.closed, pos: c.pos }) }));

  const short = states.find((x) => x.sim.short);
  out.push({ ok: !short, hard: true, text: short ? `${describe(sheet, sw, inv, short.c)} : court-circuit, la pile débite sans rien pour limiter le courant.` : "Pas de court-circuit." });
  const burnt = [...new Set(states.flatMap((x) => x.sim.leds.filter((l) => l.burnt).map((l) => l.label)))];
  if (of("led").length) out.push({ ok: !burnt.length, hard: true, text: burnt.length ? `${burnt.join(", ")} grille : il faut une résistance pour limiter son courant.` : "Aucune LED ne grille." });
  const qBurnt = [...new Set(states.flatMap((x) => x.sim.bjts.filter((q) => q.burnt).map((q) => q.label)))];
  if (of("npn").length + of("pnp").length) out.push({ ok: !qBurnt.length, hard: true, text: qBurnt.length ? `${qBurnt.join(", ")} grille : trop de courant ou trop de puissance. Une résistance doit limiter le courant de base et de collecteur.` : "Aucun transistor ne grille." });
  const fBurnt = [...new Set(states.flatMap((x) => x.sim.fets.filter((q) => q.burnt).map((q) => q.label)))];
  if (of("nmos").length + of("pmos").length + of("njfet").length) out.push({ ok: !fBurnt.length, hard: true, text: fBurnt.length ? `${fBurnt.join(", ")} grille : trop de courant ou trop de puissance dans le FET.` : "Aucun FET ne grille." });
  const lab = labels(sheet);
  const over = [...new Set(states.flatMap((x) => x.sim.overloaded))];
  if (of("resistance").length) out.push({ ok: !over.length, hard: false, text: over.length ? `${over.map((id) => lab[id]).join(", ")} dépasse 0,25 W : elle chaufferait. Partage la puissance entre deux résistances.` : "Aucune résistance ne chauffe trop." });

  // La fonction demandée, pour chaque position.
  const logics = m.logics ?? [() => Object.fromEntries(Object.keys(m.need).filter((k) => k.startsWith("led:") || k === "lampe" || k === "moteur").map((k) => [k, true]))];
  let best: { fail: string | null; score: number } = { fail: "", score: -1 };
  for (const logic of logics) {
    let fail: string | null = null, score = 0;
    for (const x of states) {
      const want = logic(x.c.s, x.c.k);
      for (const [o, on] of Object.entries(want)) {
        const seen = observe(x.sim, o);
        if ((on && seen === "on") || (!on && seen === "off")) { score++; continue; }
        if (!fail) {
          const why = seen === "dim" ? (o.startsWith("led:") ? " (une seule des LED s'allume)" : " (elle ne reçoit qu'une partie de la tension)") : "";
          const rev = x.sim.leds.some((l) => l.reversed) ? " Une LED est montée à l'envers." : "";
          fail = `${describe(sheet, sw, inv, x.c)}, ${outName(o)} devrait ${outVerb(o, on)}${why}.${rev}`;
        }
      }
    }
    if (fail === null) { best = { fail: null, score }; break; }
    if (score > best.score) best = { fail, score };
  }
  // Une liste de fonctions vide : tout le comportement est contrôlé par la mission elle-même (challenges).
  if (!(m.logics && !m.logics.length)) out.push({ ok: best.fail === null, hard: true, text: best.fail === null ? "Le montage fait exactement ce que demande le client." : `${best.fail}${m.hint ? ` ${m.hint}` : ""}` });
  const works = best.fail === null;

  if (m.independent) {
    const all = states[states.length - 1];
    const leds = of("led");
    const dep = leds.find((l) => !simulate(sheet, v.volts, { ...baseOpts, closed: all.c.closed, pos: all.c.pos, without: [l.id] }).leds.some((x) => x.lit));
    out.push({ ok: !dep, hard: true, text: dep ? `Sans ${lab[dep.id]}, les autres s'éteignent aussi : elles sont sur le même chemin. Donne à chaque LED sa propre branche.` : "Chaque LED a sa propre branche." });
  }
  if (m.range) {
    const bad = states.flatMap((x) => x.sim.leds.filter((l) => l.lit && (l.mA < v.min || l.mA > v.max)));
    const lit = states.flatMap((x) => x.sim.leds.filter((l) => l.lit));
    out.push({ ok: works && !bad.length, hard: false, text: bad.length ? `${bad[0].label} : ${fmA(bad[0].mA)}, hors de la plage ${v.min} à ${v.max} mA. Recalcule R = (U − Uf) / I.` : `Courant des LED dans la plage${lit.length ? ` (${[...new Map(lit.map((l) => [l.label, l])).values()].map((l) => `${l.label} ${fmA(l.mA)}`).join(", ")})` : ""}.` });
  }
  if (m.minLed) {
    const dim = states.flatMap((x) => x.sim.leds.filter((l) => l.lit && l.mA < m.minLed!));
    out.push({ ok: works && !dim.length, hard: false, text: dim.length ? `${dim[0].label} : ${fmA(dim[0].mA)}, trop pâle (au moins ${m.minLed} mA).` : `Chaque LED reçoit au moins ${m.minLed} mA.` });
  }
  if (m.total && v.total !== undefined) {
    const max = Math.max(...states.map((x) => x.sim.sourceMA));
    out.push({ ok: works && max <= v.total, hard: false, text: max <= v.total ? `La pile fournit au plus ${fmA(max)}.` : `La pile fournit jusqu'à ${fmA(max)}, pour ${v.total} mA au plus.` });
  }
  if (m.volt && v.target !== undefined) {
    const vm = of("voltmetre")[0];
    const u = Math.abs(states[states.length - 1].sim.volts[vm.id] ?? 0);
    const ok = Math.abs(u - v.target) <= 0.05 * v.target;
    out.push({ ok, hard: true, text: ok ? `Le voltmètre lit ${fV(u)}.` : `Le voltmètre lit ${fV(u)} au lieu de ${fV(v.target)}. Rappel : Vs = Ve × R2 / (R1 + R2), et le voltmètre se branche en parallèle.` });
  }
  if (m.amp) {
    const am = of("amperemetre")[0];
    const s = states[states.length - 1].sim;
    const read = s.amps[am.id] ?? 0;
    const ref = m.amp === "pile" ? s.sourceMA : Math.max(0, ...s.leds.map((l) => l.mA));
    const ok = read > 0.3 && Math.abs(read - ref) <= Math.max(0.05 * ref, 0.1);
    out.push({ ok, hard: true, text: ok ? `L'ampèremètre lit ${fmA(read)}.` : read <= 0.3 ? "L'ampèremètre ne voit passer aucun courant : il se branche en série, dans le circuit." : `L'ampèremètre lit ${fmA(read)}, mais ce n'est pas le courant ${m.amp === "pile" ? "de la pile" : "de la LED"} (${fmA(ref)}).` });
  }
  if (m.extra && !short && !burnt.length && !qBurnt.length && !fBurnt.length) out.push(...m.extra(ctx));
  return out;
}

/** La simulation dans le temps qu'affiche l'éditeur : même réglage que la correction, interrupteurs d'abord fermés. */
export function previewTime(m: ConceptionMission, sheet: Sheet, v: Variant): TimeSim | null {
  if (!m.time) return null;
  const cfg = m.time(v);
  const inters = sheet.parts.filter((p) => p.kind === "inter");
  const toggleAt = cfg.toggleAt !== undefined ? Object.fromEntries(inters.map((p) => [p.id, cfg.toggleAt!])) : undefined;
  const closed = cfg.toggleAt !== undefined ? Object.fromEntries(inters.map((p) => [p.id, true])) : undefined;
  const preset = m.palette.secteur?.(v).wave;
  const sh = preset ? { parts: sheet.parts.map((p) => (p.kind === "gbf" ? { ...p, ohms: PRESET_OHMS, wave: preset } : p)) } : sheet;
  return simulateTime(sh, v.volts, { tEnd: cfg.tEnd, dt: cfg.dt, toggleAt, closed, nominal: v.nominal, dcStart: cfg.dcStart });
}

/** ★ ça marche (aucune exigence bloquante ratée) · ★★ tout le cahier des charges · ★★★ du premier coup. */
export function gradeConception(m: ConceptionMission, sheet: Sheet, v: Variant, tryNumber: number): ConceptionGrade {
  const checks = checkConception(m, sheet, v);
  const hard = checks.filter((c) => c.hard).every((c) => c.ok);
  const all = checks.every((c) => c.ok);
  return { stars: !hard ? 0 : !all ? 1 : tryNumber === 1 ? 3 : 2, checks };
}

const xp = (d: Difficulte) => DIFFICULTES[d].xp;
const plage = (v: Variant) => `entre ${v.min} et ${v.max} mA`;
/** Chaque interrupteur commande sa sortie, dans n'importe quel ordre de pose. */
const each = (outs: string[]): Logic[] => permutations(outs).map((perm) => (s) => Object.fromEntries(perm.map((o, i) => [o, s[i]])));

const BASE: ConceptionMission[] = [
  // ——— Facile ———
  {
    id: "veilleuse", title: "Veilleuse de chambre", client: "Léa, maman d'un enfant de 4 ans", difficulty: "facile",
    brief: (v) => `Le voyant de veille, sur une pile de ${v.volts} V, ne s'allume pas. Celui qui l'a câblé a fait deux erreurs : trouve-les, puis règle le courant pour une lumière douce.`,
    specs: (v) => [`La LED rouge s'allume, ${plage(v)}.`, "Rien ne grille, rien ne chauffe."],
    palette: { led: ["rouge"], resistances: 2 }, need: { "led:rouge": 1 }, range: true,
    variants: [{ volts: 9, min: 5, max: 10 }, { volts: 5, min: 5, max: 10 }, { volts: 12, min: 6, max: 10 }, { volts: 9, min: 8, max: 12 }],
    start: () => [{ kind: "pile", a: [0, 2], b: [0, 6] }, { kind: "fil", a: [0, 0], b: [0, 2] }, { kind: "fil", a: [0, 6], b: [0, 8] }, { kind: "resistance", ohms: 22, a: [0, 0], b: [4, 0] }, { kind: "led", color: "rouge", a: [4, 4], b: [4, 0] }, { kind: "fil", a: [4, 4], b: [4, 8] }, { kind: "fil", a: [0, 8], b: [4, 8] }],
    xpPerStar: xp("facile"),
  },
  {
    id: "temoin", title: "Voyant de tableau", client: "Atelier Morel, menuiserie", difficulty: "facile",
    brief: (v) => `Un voyant vert indique que l'alimentation ${v.volts} V de l'atelier est présente. Il doit bien se voir en plein jour.`,
    specs: (v) => [`La LED verte s'allume, ${plage(v)}.`, "Rien ne grille, rien ne chauffe."],
    palette: { led: ["vert"], resistances: 2 }, need: { "led:vert": 1 }, range: true,
    variants: [{ volts: 12, min: 15, max: 20 }, { volts: 9, min: 12, max: 18 }, { volts: 5, min: 10, max: 15 }],
    xpPerStar: xp("facile"),
  },
  {
    id: "usb", title: "Lampe de lecture USB", client: "Sami, étudiant", difficulty: "moyen",
    brief: (v) => `Une LED bleue et une LED blanche, branchées sur ${v.volts === 5 ? "un port USB 5 V" : `une alimentation ${v.volts} V`}, doivent briller exactement pareil. Si l'une grille, l'autre continue.`,
    specs: (v) => [`La LED bleue et la LED blanche s'allument, chacune ${plage(v)}.`, "Si l'une est retirée, l'autre reste allumée.", "Une LED bleue ou blanche demande environ 3 V : avec 5 V, il reste peu de marge."],
    palette: { led: ["bleu", "blanc"], resistances: 4 }, need: { "led:bleu": 1, "led:blanc": 1 }, range: true, independent: true,
    variants: [{ volts: 5, min: 14, max: 18 }, { volts: 9, min: 15, max: 18 }, { volts: 12, min: 10, max: 13 }],
    xpPerStar: xp("moyen"),
  },
  {
    id: "sch-torche", title: "Lampe de poche", client: "Nora, randonneuse", difficulty: "facile",
    brief: (v) => `Une lampe de poche sur pile de ${v.volts} V : une ampoule, commandée par un interrupteur.`,
    specs: () => ["Interrupteur fermé : l'ampoule éclaire.", "Interrupteur ouvert : elle s'éteint.", "Aucun fil ne relie directement les deux bornes de la pile."],
    palette: { lampe: 1, inter: 1, resistances: 0 }, need: { lampe: 1, inter: 1 },
    logics: [(s) => ({ lampe: s[0] })],
    hint: "L'interrupteur doit être sur le chemin du courant de l'ampoule : une seule boucle, de la borne + à la borne −.",
    variants: [{ volts: 9, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }],
    xpPerStar: xp("facile"),
  },
  {
    id: "sch-tension", title: "La tension de l'ampoule", client: "Radio-club · contrôle", difficulty: "moyen", chapitre: 1,
    brief: (v) => `Sur la lampe frontale (pile de ${v.volts} V, ampoule, interrupteur), ajoute un voltmètre qui lit la tension de l'ampoule.`,
    specs: (v) => [`Interrupteur fermé : l'ampoule éclaire et le voltmètre lit ${v.volts} V.`, "Interrupteur ouvert : l'ampoule s'éteint et le voltmètre lit 0 V.", "Le voltmètre a une pointe sur chaque borne de l'ampoule."],
    palette: { lampe: 1, inter: 1, voltmetre: true, resistances: 0 }, need: { lampe: 1, inter: 1, voltmetre: 1 },
    logics: [(s) => ({ lampe: s[0] })],
    hint: "Un voltmètre placé dans la boucle la coupe : il se pose à côté, une pointe sur chaque borne de l'ampoule.",
    variants: [{ volts: 9, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }],
    extra: (c) => {
      const vm = c.of("voltmetre")[0], sw = c.of("inter")[0];
      const on = Math.abs(c.dc({ closed: { [sw.id]: true } }).volts[vm.id] ?? 0);
      const off = Math.abs(c.dc({ closed: { [sw.id]: false } }).volts[vm.id] ?? 0);
      const ok = Math.abs(on - c.v.volts) <= 0.05 * c.v.volts && off < 0.5;
      return [{ ok, hard: true, text: ok ? `Le voltmètre lit ${fV(on)} sur l'ampoule allumée, et 0 V quand elle est éteinte.` : on < 0.5 * c.v.volts ? "Le voltmètre ne lit pas la tension de l'ampoule allumée : pose une pointe sur chacune de ses deux bornes." : "Le voltmètre lit encore une tension quand l'ampoule est éteinte : il est sur la pile, pas sur l'ampoule." }];
    },
    xpPerStar: xp("moyen"),
  },
  {
    id: "sch-deux-boucles", title: "Deux ampoules, deux interrupteurs", client: "Radio-club · pour aller plus loin", difficulty: "difficile", chapitre: 1,
    brief: (v) => `Une seule pile de ${v.volts} V pour deux ampoules : chacune a son interrupteur et s'allume sans l'autre. Un ampèremètre lit tout le courant que fournit la pile.`,
    specs: () => ["Chaque interrupteur allume son ampoule, et elle seule.", "Les deux fermés : les deux ampoules éclairent normalement.", "L'ampèremètre lit le courant total fourni par la pile."],
    palette: { lampe: 2, inter: 2, amperemetre: true, resistances: 0 }, need: { lampe: 2, inter: 2, amperemetre: 1 }, amp: "pile",
    logics: [],
    hint: "Dessine deux boucles qui passent toutes les deux par la pile : chaque boucle a son interrupteur et son ampoule.",
    variants: [{ volts: 9, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }],
    extra: (c) => {
      const sw = c.of("inter"), la = c.of("lampe");
      if (sw.length !== 2 || la.length !== 2) return [];
      const run = (a: boolean, b: boolean) => { const s = c.dc({ closed: { [sw[0].id]: a, [sw[1].id]: b } }); return la.map((l) => s.loads.find((x) => x.id === l.id)?.on ?? false); };
      const off = run(false, false), un = run(true, false), deux = run(false, true), tous = run(true, true);
      const seule = (r: boolean[]) => r.filter(Boolean).length === 1;
      const ok = !off[0] && !off[1] && seule(un) && seule(deux) && un[0] !== deux[0] && tous[0] && tous[1];
      const text = ok ? "Chaque interrupteur commande son ampoule, sans toucher à l'autre."
        : off[0] || off[1] ? "Une ampoule reste allumée quand les deux interrupteurs sont ouverts : chaque boucle doit passer par son interrupteur."
        : !un.some(Boolean) && !deux.some(Boolean) ? "Un seul interrupteur fermé n'allume rien : les deux ampoules sont sur la même boucle. Il en faut une par ampoule."
        : !tous[0] || !tous[1] ? "Les deux interrupteurs fermés, une ampoule n'éclaire pas normalement : chacune doit recevoir toute la tension de la pile."
        : "Un interrupteur allume les deux ampoules, ou la mauvaise : chaque boucle doit avoir son interrupteur et son ampoule.";
      return [{ ok, hard: true, text }];
    },
    xpPerStar: xp("difficile"),
  },
  {
    id: "sch-courant-voulu", title: "Un courant sur commande", client: "Ta radio · cadran", difficulty: "facile", chapitre: 2,
    brief: (v) => `Sur la pile de ${v.volts} V, fais passer ${plage(v)} dans une résistance, et montre-le à l'ampèremètre.`,
    specs: (v) => [`L'ampèremètre lit ${plage(v)}.`, "Il est dans la boucle, avec la résistance.", "Une seule résistance suffit."],
    palette: { amperemetre: true, resistances: 1 }, need: { amperemetre: 1 }, minR: 1, amp: "pile", logics: [],
    hint: "R = U / I : divise la tension de la pile par le courant voulu, puis prends la valeur la plus proche dans le tiroir.",
    variants: [{ volts: 9, min: 1.8, max: 2.2 }, { volts: 12, min: 5, max: 6 }, { volts: 6, min: 0.55, max: 0.65 }],
    extra: (c) => {
      const i = c.dc().sourceMA, ok = i >= c.v.min && i <= c.v.max;
      return [{ ok, hard: true, text: ok ? `Il passe ${fmA(i)} : c'est le courant demandé.` : i < 0.01 ? "Aucun courant ne passe : la boucle doit aller de la borne + à la borne −, à travers la résistance et l'ampèremètre." : `Il passe ${fmA(i)} au lieu de ${plage(c.v)}. ${i > c.v.max ? "Trop de courant : il faut une résistance plus grande." : "Pas assez de courant : il faut une résistance plus petite."}` }];
    },
    xpPerStar: xp("facile"),
  },
  {
    id: "sch-valeur-introuvable", title: "La valeur qui n'existe pas", client: "Radio-club · pour aller plus loin", difficulty: "difficile", chapitre: 2,
    brief: (v) => `Le plan exige ${fmA(v.target!)} sous ${v.volts} V, à 1,5 % près. Aucune résistance du tiroir ne tombe juste : fabrique la bonne valeur avec deux résistances.`,
    specs: (v) => [`L'ampèremètre lit ${fmA(v.target!)} à 1,5 % près : c'est tout le courant de la pile.`, "Deux résistances, en série ou en parallèle."],
    palette: { amperemetre: true, resistances: 2 }, need: { amperemetre: 1 }, minR: 2, amp: "pile", logics: [],
    hint: "En série, une petite résistance ajoute quelques ohms. En parallèle, une grande résistance en retire quelques-uns.",
    variants: [{ volts: 9, min: 0, max: 0, target: 2 }, { volts: 12, min: 0, max: 0, target: 5 }, { volts: 6, min: 0, max: 0, target: 0.8 }],
    extra: (c) => {
      const i = c.dc().sourceMA, t = c.v.target!, ok = Math.abs(i - t) <= 0.015 * t;
      const req = c.v.volts / t;
      return [{ ok, hard: true, text: ok ? `Il passe ${fmA(i)} : ta résistance équivalente tombe juste.` : `Il passe ${i.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} mA au lieu de ${fmA(t)}. Il faut ${req.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} kΩ au total : ${i > t ? "ta combinaison est trop faible." : "ta combinaison est trop forte."}` }];
    },
    xpPerStar: xp("difficile"),
  },
  {
    id: "cabane", title: "Éclairage de cabane", client: "Hugo, cabane au fond du jardin", difficulty: "facile",
    brief: (v) => `Une batterie de ${v.volts} V, une lampe ${v.volts} V et un interrupteur près de la porte.`,
    specs: () => ["Interrupteur fermé : la lampe éclaire normalement.", "Interrupteur ouvert : elle s'éteint.", "Une lampe prévue pour la tension de la pile n'a pas besoin de résistance."],
    palette: { lampe: 1, inter: 1, resistances: 1 }, need: { lampe: 1, inter: 1 },
    logics: [(s) => ({ lampe: s[0] })],
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }],
    xpPerStar: xp("facile"),
  },
  {
    id: "ventilo", title: "Petit ventilateur", client: "Serre de Mme Garnier", difficulty: "facile",
    brief: (v) => `Un ventilateur ${v.volts} V pour aérer la serre, mis en route par un interrupteur.`,
    specs: () => ["Interrupteur fermé : le moteur tourne à pleine vitesse.", "Interrupteur ouvert : il s'arrête."],
    palette: { moteur: 1, inter: 1, resistances: 1 }, need: { moteur: 1, inter: 1 },
    logics: [(s) => ({ moteur: s[0] })],
    hint: "Une résistance en série ralentirait le moteur : il doit recevoir toute la tension.",
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }],
    xpPerStar: xp("facile"),
  },
  {
    id: "mesure-courant", title: "Contrôle de courant", client: "Contrôle qualité", difficulty: "facile",
    brief: (v) => `Monte une LED jaune sur ${v.volts} V et prouve son courant avec un ampèremètre.`,
    specs: (v) => [`La LED jaune s'allume, ${plage(v)}.`, "L'ampèremètre mesure le courant de la LED : il se branche en série."],
    palette: { led: ["jaune"], amperemetre: true, resistances: 2 }, need: { "led:jaune": 1, amperemetre: 1 }, range: true, amp: "led",
    variants: [{ volts: 9, min: 10, max: 15 }, { volts: 12, min: 15, max: 20 }, { volts: 5, min: 8, max: 12 }],
    xpPerStar: xp("facile"),
  },
  {
    id: "deux-lampes", title: "Deux lampes, un interrupteur", client: "Garage de M. Petit", difficulty: "facile",
    brief: (v) => `Deux lampes ${v.volts} V éclairent l'établi. Un seul interrupteur les commande, et chacune doit éclairer à pleine puissance.`,
    specs: () => ["Interrupteur fermé : les deux lampes éclairent normalement.", "Interrupteur ouvert : les deux s'éteignent."],
    palette: { lampe: 2, inter: 1, resistances: 0 }, need: { lampe: 2, inter: 1 },
    logics: [(s) => ({ lampe: s[0] })],
    hint: "En série, les deux lampes se partagent la tension et éclairent peu : chacune doit recevoir toute la tension, en parallèle.",
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }],
    xpPerStar: xp("facile"),
  },
  // ——— Moyen ———
  {
    id: "escalier", title: "Balisage d'escalier", client: "Gîte des Trois Chênes", difficulty: "moyen",
    brief: (v) => `Trois LED blanches en série sur un bloc ${v.volts} V marquent les marches de la cave.`,
    specs: (v) => [`Les trois LED blanches s'allument, ${plage(v)}.`, "Une seule résistance suffit si elles sont en série."],
    palette: { led: ["blanc"], resistances: 3, ledMax: 3 }, need: { "led:blanc": 3 }, range: true,
    variants: [{ volts: 12, min: 10, max: 15 }, { volts: 12, min: 5, max: 8 }, { volts: 24, min: 10, max: 15 }],
    xpPerStar: xp("moyen"),
  },
  {
    id: "sch-deux-mains", title: "Commande à deux mains", client: "Atelier Morel, presse à bois", difficulty: "moyen",
    brief: (v) => `Sécurité de la presse : le voyant rouge « Marche » (${v.volts} V) ne s'allume que si l'opérateur appuie sur les deux boutons à la fois.`,
    specs: (v) => ["S1 et S2 fermés : la LED rouge s'allume.", "Un seul des deux, ou aucun : elle reste éteinte.", `Courant de la LED ${plage(v)}.`],
    palette: { led: ["rouge"], inter: 2, resistances: 2 }, need: { "led:rouge": 1, inter: 2 }, range: true,
    logics: [(s) => ({ "led:rouge": s[0] && s[1] })],
    hint: "Les deux contacts doivent être l'un après l'autre, en série.",
    variants: [{ volts: 12, min: 15, max: 20 }, { volts: 9, min: 10, max: 15 }, { volts: 24, min: 12, max: 18 }],
    xpPerStar: xp("moyen"),
  },
  {
    id: "sch-sonnette", title: "Appel depuis deux pièces", client: "Mme Lefèvre, appartement", difficulty: "moyen",
    brief: (v) => `Un voyant jaune (${v.volts} V) dans le salon s'allume quand on appuie sur le bouton de la chambre OU sur celui de la cuisine.`,
    specs: (v) => ["S1 seul, S2 seul, ou les deux : la LED jaune s'allume.", "Aucun bouton : elle est éteinte.", `Courant ${plage(v)} dans tous les cas.`],
    palette: { led: ["jaune"], inter: 2, resistances: 2 }, need: { "led:jaune": 1, inter: 2 }, range: true,
    logics: [(s) => ({ "led:jaune": s[0] || s[1] })],
    hint: "Chaque bouton doit pouvoir fermer le circuit à lui seul : en parallèle.",
    variants: [{ volts: 9, min: 10, max: 18 }, { volts: 12, min: 12, max: 20 }, { volts: 5, min: 10, max: 18 }],
    xpPerStar: xp("moyen"),
  },
  {
    id: "sch-deux-voyants", title: "Deux voyants indépendants", client: "Garage Bertin, tableau de commande", difficulty: "moyen",
    brief: (v) => `Sur l'alimentation ${v.volts} V du tableau : un voyant rouge et un voyant vert, toujours allumés. Si l'un grille, l'autre doit continuer à s'allumer.`,
    specs: (v) => ["La LED rouge et la LED verte sont allumées.", `Chacune ${plage(v)}.`, "Si l'une est retirée, l'autre reste allumée."],
    palette: { led: ["rouge", "vert"], resistances: 3 }, need: { "led:rouge": 1, "led:vert": 1 }, range: true, independent: true,
    variants: [{ volts: 12, min: 12, max: 20 }, { volts: 9, min: 10, max: 18 }, { volts: 5, min: 8, max: 15 }],
    xpPerStar: xp("moyen"),
  },
  {
    id: "deux-commandes", title: "Deux voyants, deux commandes", client: "Régie du théâtre", difficulty: "moyen",
    brief: (v) => `Deux voyants sur la console de régie (${v.volts} V) : le rouge « Antenne » et le vert « Prêt ». Chacun a son propre interrupteur.`,
    specs: (v) => ["Un interrupteur commande la LED rouge, l'autre la LED verte.", "Chaque voyant s'allume sans toucher à l'autre.", `Courant ${plage(v)}.`],
    palette: { led: ["rouge", "vert"], inter: 2, resistances: 3 }, need: { "led:rouge": 1, "led:vert": 1, inter: 2 }, range: true,
    logics: each(["led:rouge", "led:vert"]),
    hint: "Fais deux branches en parallèle sur la pile, chacune avec son interrupteur, sa résistance et sa LED.",
    variants: [{ volts: 9, min: 10, max: 18 }, { volts: 12, min: 12, max: 20 }, { volts: 5, min: 8, max: 15 }],
    xpPerStar: xp("moyen"),
  },
  {
    id: "sch-reference", title: "Tension de référence", client: "Laboratoire du lycée", difficulty: "moyen",
    brief: (v) => `À partir de la pile de ${v.volts} V, fabrique une tension de ${fV(v.target!)} avec deux résistances, et vérifie-la au voltmètre. Le pont ne doit pas vider la pile : ${v.total} mA au plus.`,
    specs: (v) => [`Le voltmètre lit ${fV(v.target!)} à 5 % près.`, `Courant fourni par la pile : ${v.total} mA au plus.`, "Le voltmètre se branche en parallèle, entre la sortie et le −."],
    palette: { voltmetre: true, resistances: 3 }, need: { voltmetre: 1 }, minR: 2, volt: true, total: true, logics: [() => ({})],
    variants: [{ volts: 12, min: 0, max: 0, total: 2, target: 4 }, { volts: 9, min: 0, max: 0, total: 2, target: 3 }, { volts: 12, min: 0, max: 0, total: 1, target: 3 }, { volts: 5, min: 0, max: 0, total: 1, target: 2.5 }],
    xpPerStar: xp("moyen"),
  },
  {
    id: "moteur-temoin", title: "Moteur et son témoin", client: "Pompe de bassin, M. Roux", difficulty: "moyen",
    brief: (v) => `Une pompe ${v.volts} V commandée par un interrupteur. Une LED verte s'allume quand la pompe tourne, pour le voir de loin.`,
    specs: (v) => ["Interrupteur fermé : le moteur tourne à pleine vitesse et la LED verte s'allume.", "Interrupteur ouvert : tout s'arrête.", `LED ${plage(v)}.`],
    palette: { moteur: 1, led: ["vert"], inter: 1, resistances: 2 }, need: { moteur: 1, "led:vert": 1, inter: 1 }, range: true,
    logics: [(s) => ({ moteur: s[0], "led:vert": s[0] })],
    hint: "Le témoin se branche en parallèle sur le moteur, après l'interrupteur : en série, il priverait le moteur de sa tension.",
    variants: [{ volts: 12, min: 10, max: 18 }, { volts: 9, min: 10, max: 15 }, { volts: 24, min: 8, max: 14 }],
    xpPerStar: xp("moyen"),
  },
  {
    id: "marche-arret", title: "Marche ou arrêt", client: "Atelier de reliure", difficulty: "moyen",
    brief: (v) => `Un inverseur à deux positions (${v.volts} V). Position 1 : la lampe de travail éclaire. Position 2 : la lampe s'éteint et un voyant rouge « Arrêt » s'allume.`,
    specs: (v) => ["Jamais les deux à la fois : c'est l'un ou l'autre.", "Le commun de l'inverseur va vers la pile ; chaque sortie alimente un des deux circuits.", `LED rouge ${plage(v)}.`],
    palette: { lampe: 1, led: ["rouge"], inverseur: 1, resistances: 2 }, need: { lampe: 1, "led:rouge": 1, inverseur: 1 }, range: true,
    logics: [(_, k) => ({ lampe: k[0] === 0, "led:rouge": k[0] === 1 }), (_, k) => ({ lampe: k[0] === 1, "led:rouge": k[0] === 0 })],
    variants: [{ volts: 12, min: 10, max: 18 }, { volts: 24, min: 10, max: 15 }, { volts: 6, min: 10, max: 18 }],
    xpPerStar: xp("moyen"),
  },
  // ——— Difficile ———
  {
    id: "va-et-vient", title: "Va-et-vient", client: "Maison Durand, couloir", difficulty: "difficile",
    brief: (v) => `Une lampe ${v.volts} V au milieu d'un couloir. On doit pouvoir l'allumer et l'éteindre depuis chaque bout, avec deux inverseurs.`,
    specs: () => ["Changer la position de K1 ou de K2 change toujours l'état de la lampe.", "Les deux sorties d'un inverseur se relient aux deux sorties de l'autre : ce sont les navettes."],
    palette: { lampe: 1, inverseur: 2, resistances: 0 }, need: { lampe: 1, inverseur: 2 },
    logics: [(_, k) => ({ lampe: k[0] === k[1] }), (_, k) => ({ lampe: k[0] !== k[1] })],
    hint: "Commun de K1 au +, commun de K2 vers la lampe, et deux fils (les navettes) entre les sorties de K1 et celles de K2.",
    variants: [{ volts: 12, min: 0, max: 0 }, { volts: 24, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }],
    xpPerStar: xp("difficile"),
  },
  {
    id: "sch-guirlande", title: "Guirlande économe", client: "Comité des fêtes", difficulty: "difficile",
    brief: (v) => `Trois LED rouges sur un bloc ${v.volts} V, pour une enseigne. Le bloc est petit : ${v.total} mA au total, pas plus, et chaque LED doit bien se voir.`,
    specs: (v) => ["Les trois LED rouges s'allument, chacune avec au moins 8 mA.", `Courant total fourni : ${v.total} mA au plus.`],
    palette: { led: ["rouge"], resistances: 3, ledMax: 3 }, need: { "led:rouge": 3 }, minLed: 8, total: true,
    hint: "En série, le même courant traverse les trois LED : on ne le paie qu'une fois.",
    variants: [{ volts: 12, min: 0, max: 0, total: 16 }, { volts: 9, min: 0, max: 0, total: 14 }, { volts: 12, min: 0, max: 0, total: 20 }],
    xpPerStar: xp("difficile"),
  },
  {
    id: "feu-bicolore", title: "Feu de passage", client: "Parking de la résidence", difficulty: "difficile",
    brief: (v) => `Un feu à deux couleurs (${v.volts} V). L'interrupteur S1 met le feu en service ; l'inverseur K1 choisit rouge ou vert.`,
    specs: (v) => ["S1 ouvert : tout est éteint, quelle que soit la position de K1.", "S1 fermé : K1 allume soit la rouge, soit la verte, jamais les deux.", `LED ${plage(v)}.`],
    palette: { led: ["rouge", "vert"], inter: 1, inverseur: 1, resistances: 3 }, need: { "led:rouge": 1, "led:vert": 1, inter: 1, inverseur: 1 }, range: true,
    logics: [(s, k) => ({ "led:rouge": s[0] && k[0] === 0, "led:vert": s[0] && k[0] === 1 }), (s, k) => ({ "led:rouge": s[0] && k[0] === 1, "led:vert": s[0] && k[0] === 0 })],
    hint: "S1 en tête, avant le commun de K1 ; chaque sortie de K1 alimente une LED avec sa résistance.",
    variants: [{ volts: 12, min: 12, max: 20 }, { volts: 9, min: 10, max: 15 }, { volts: 5, min: 8, max: 15 }],
    xpPerStar: xp("difficile"),
  },
  {
    id: "presse-pret", title: "Presse : prêt et marche", client: "Atelier Morel, presse à bois", difficulty: "difficile",
    brief: (v) => `Sur la presse (${v.volts} V) : un voyant vert « Sous tension » toujours allumé, et un voyant rouge « Marche » qui ne s'allume qu'avec les deux boutons S1 et S2 appuyés.`,
    specs: (v) => ["La LED verte est toujours allumée.", "La LED rouge : seulement S1 et S2 fermés.", `LED ${plage(v)}.`],
    palette: { led: ["rouge", "vert"], inter: 2, resistances: 3 }, need: { "led:rouge": 1, "led:vert": 1, inter: 2 }, range: true,
    logics: [(s) => ({ "led:vert": true, "led:rouge": s[0] && s[1] })],
    hint: "Deux branches sur la pile : la verte directement, la rouge à travers S1 puis S2.",
    variants: [{ volts: 12, min: 12, max: 20 }, { volts: 24, min: 10, max: 15 }, { volts: 9, min: 10, max: 15 }],
    xpPerStar: xp("difficile"),
  },
  {
    id: "pont-mesure", title: "Référence contrôlée", client: "Laboratoire du lycée", difficulty: "difficile",
    brief: (v) => `Fabrique ${fV(v.target!)} à partir de ${v.volts} V, mesure-la au voltmètre, et prouve à l'ampèremètre que le pont consomme moins de ${v.total} mA.`,
    specs: (v) => [`Voltmètre : ${fV(v.target!)} à 5 % près, en parallèle sur la sortie.`, `Ampèremètre : en série avec la pile, il mesure tout le courant (${v.total} mA au plus).`],
    palette: { voltmetre: true, amperemetre: true, resistances: 3 }, need: { voltmetre: 1, amperemetre: 1 }, minR: 2, volt: true, amp: "pile", total: true, logics: [() => ({})],
    variants: [{ volts: 9, min: 0, max: 0, total: 1, target: 6 }, { volts: 12, min: 0, max: 0, total: 1, target: 8 }, { volts: 12, min: 0, max: 0, total: 2, target: 2 }],
    xpPerStar: xp("difficile"),
  },
  {
    id: "trois-postes", title: "Trois postes de travail", client: "Imprimerie Vidal", difficulty: "difficile",
    brief: (v) => `Trois voyants (rouge, jaune, vert) sur ${v.volts} V, un par poste, chacun avec son interrupteur. L'alimentation ne peut fournir que ${v.total} mA.`,
    specs: (v) => ["Chaque interrupteur commande une seule LED, indépendamment des autres.", `Chaque LED ${plage(v)}.`, `Les trois allumées : ${v.total} mA au plus.`],
    palette: { led: ["rouge", "jaune", "vert"], inter: 3, resistances: 3 }, need: { "led:rouge": 1, "led:jaune": 1, "led:vert": 1, inter: 3 }, range: true, total: true,
    logics: each(["led:rouge", "led:jaune", "led:vert"]),
    hint: "Trois branches en parallèle, chacune : interrupteur, résistance, LED.",
    variants: [{ volts: 12, min: 8, max: 12, total: 36 }, { volts: 9, min: 10, max: 14, total: 40 }, { volts: 5, min: 6, max: 10, total: 30 }],
    xpPerStar: xp("difficile"),
  },
  {
    id: "led-24v", title: "Voyant sur 24 V", client: "Armoire de chantier", difficulty: "difficile",
    brief: (v) => `Une LED blanche sur ${v.volts} V. Une seule résistance de 0,25 W chaufferait trop : à toi de trouver comment.`,
    specs: (v) => [`La LED blanche s'allume, ${plage(v)}.`, "Aucune résistance ne dépasse 0,25 W."],
    palette: { led: ["blanc"], resistances: 3 }, need: { "led:blanc": 1 }, range: true,
    variants: [{ volts: 24, min: 15, max: 20 }, { volts: 24, min: 18, max: 22 }, { volts: 30, min: 12, max: 16 }],
    xpPerStar: xp("difficile"),
  },
  {
    id: "couloir-temoin", title: "Va-et-vient avec témoin", client: "Maison Durand, couloir", difficulty: "difficile",
    brief: (v) => `Le va-et-vient du couloir (lampe ${v.volts} V, deux inverseurs), plus une LED verte « sous tension » toujours allumée près du tableau.`,
    specs: (v) => ["K1 ou K2 change toujours l'état de la lampe.", "La LED verte reste allumée quelle que soit la lampe.", `LED ${plage(v)}.`],
    palette: { lampe: 1, led: ["vert"], inverseur: 2, resistances: 2 }, need: { lampe: 1, "led:vert": 1, inverseur: 2 }, range: true, suite: "va-et-vient",
    logics: [(_, k) => ({ lampe: k[0] === k[1], "led:vert": true }), (_, k) => ({ lampe: k[0] !== k[1], "led:vert": true })],
    variants: [{ volts: 12, min: 10, max: 18 }, { volts: 24, min: 10, max: 15 }, { volts: 9, min: 10, max: 15 }],
    xpPerStar: xp("difficile"),
  },
];

/** Le fil rouge du niveau 1 : chaque mission sert la radio, son titre et son client le disent. */
const radio = (m: ConceptionMission): ConceptionMission => ({ ...filRouge(m), ...SUJETS_MISSIONS[m.id] });
const filRouge = (m: ConceptionMission): ConceptionMission => {
  if ((m.level ?? 1) === 1) return MISSIONS_RADIO[m.id] ? { ...m, ...MISSIONS_RADIO[m.id] } : m;
  if (m.level === 3) return MISSIONS_NOMADE[m.id] ? { ...m, ...MISSIONS_NOMADE[m.id] } : m;
  if (m.level === 4) return MISSIONS_STUDIO[m.id] ? { ...m, ...MISSIONS_STUDIO[m.id] } : m;
  const a = m.level === 2 ? MISSIONS_AMPLI[m.id] : undefined;
  if (!a) return m;
  const { npnRef, pnpRef, ...fil } = a;
  return { ...m, ...fil, palette: { ...m.palette, ...(npnRef ? { npnRef } : {}), ...(pnpRef ? { pnpRef } : {}) } };
};
/** Toutes les missions, y compris celles retirées du jeu (gardées pour les tests de non-régression du moteur). */
export const ALL_CONCEPTIONS: ConceptionMission[] = [...BASE, ...AVANCEES, ...BJT_CONCEPTIONS, ...AMPLI_CONCEPTIONS, ...FET_CONCEPTIONS, ...NOMADE_CONCEPTIONS, ...AOP_CONCEPTIONS, ...STUDIO_CONCEPTIONS].map(radio);
export const CONCEPTIONS: ConceptionMission[] = ALL_CONCEPTIONS.filter((m) => !RETIRES.missions.includes(m.id));

/** Les missions d'une difficulté, dans l'ordre. */
export const conceptionsOf = (d: Difficulte) => CONCEPTIONS.filter((m) => m.difficulty === d);
