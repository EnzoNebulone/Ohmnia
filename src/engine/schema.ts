/**
 * Schémas dessinés par l'apprenant : des composants posés entre deux points d'une grille,
 * reliés par des fils. On en tire une netlist pour le moteur nodal, puis on corrige
 * selon le cahier des charges de la mission.
 */
import { solve, type Component } from "./circuit";
import { LEDS, type LedColor } from "./leds";
import { formatOhms } from "./e12";

export type Pt = readonly [number, number];
export type SKind = "pile" | "resistance" | "led" | "inter" | "voltmetre" | "fil";

export interface SPart {
  id: string;
  kind: SKind;
  /** Pile : borne +. LED : anode. */
  a: Pt;
  /** Pile : borne −. LED : cathode. */
  b: Pt;
  ohms?: number;
  color?: LedColor;
  closed?: boolean;
}

export interface Sheet { parts: SPart[] }

export const key = (p: Pt) => `${p[0]},${p[1]}`;
const same = (p: Pt, q: Pt) => p[0] === q[0] && p[1] === q[1];

/** Longueur minimale (en pas de grille) d'un composant : la place de son symbole. */
export const MIN_SPAN: Record<SKind, number> = { pile: 2, resistance: 2, led: 2, inter: 2, voltmetre: 2, fil: 1 };

/** Peut-on poser cette pièce entre a et b ? Renvoie la raison sinon. */
export function canPlace(kind: SKind, a: Pt, b: Pt): string | null {
  if (same(a, b)) return "Choisis un second point différent du premier.";
  if (a[0] !== b[0] && a[1] !== b[1]) return "Trace à l'horizontale ou à la verticale.";
  const len = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  if (len < MIN_SPAN[kind]) return "Laisse au moins deux carreaux pour le symbole.";
  return null;
}

/** Repère affiché de chaque composant (R1, D1, S1…), dans l'ordre de pose. */
export function labels(sheet: Sheet): Record<string, string> {
  const prefix: Record<SKind, string> = { pile: "G", resistance: "R", led: "D", inter: "S", voltmetre: "V", fil: "" };
  const n: Partial<Record<SKind, number>> = {};
  const out: Record<string, string> = {};
  for (const p of sheet.parts) {
    if (p.kind === "fil") continue;
    n[p.kind] = (n[p.kind] ?? 0) + 1;
    out[p.id] = `${prefix[p.kind]}${n[p.kind]}`;
  }
  return out;
}

/**
 * Les nœuds électriques : un fil relie tous les points de son segment (on peut s'y brancher en route),
 * un composant ne relie que ses deux bornes.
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

export function segmentPoints(a: Pt, b: Pt): Pt[] {
  const pts: Pt[] = [];
  const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
  const len = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
  for (let i = 0; i <= len; i++) pts.push([a[0] + dx * i, a[1] + dy * i]);
  return pts;
}

export const VOLTMETRE_OHMS = 1e7;

export function netlist(sheet: Sheet, volts: number, opts: { closed?: Record<string, boolean>; without?: string[] } = {}): Component[] {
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
      case "voltmetre": out.push({ kind: "resistor", id: p.id, a, b, ohms: VOLTMETRE_OHMS }); break;
      case "fil": break;
    }
  }
  return out;
}

export interface LedState { id: string; label: string; color: LedColor; mA: number; lit: boolean; burnt: boolean; reversed: boolean }
export interface SimState {
  leds: LedState[];
  /** Tension lue par chaque voltmètre. */
  volts: Record<string, number>;
  /** Courant fourni par la pile, en mA. */
  sourceMA: number;
  short: boolean;
  overloaded: string[];
  /** Courant dans chaque composant, en mA. */
  currents: Record<string, number>;
}

/** Au-delà, la pile débite dans un court-circuit. */
export const SHORT_MA = 1000;

export function simulate(sheet: Sheet, volts: number, opts: { closed?: Record<string, boolean>; without?: string[] } = {}): SimState {
  const parts = sheet.parts.filter((p) => !opts.without?.includes(p.id));
  const lab = labels(sheet);
  const empty: SimState = { leds: [], volts: {}, sourceMA: 0, short: false, overloaded: [], currents: {} };
  if (!parts.some((p) => p.kind === "pile")) {
    return { ...empty, leds: parts.filter((p) => p.kind === "led").map((p) => ({ id: p.id, label: lab[p.id], color: p.color ?? "rouge", mA: 0, lit: false, burnt: false, reversed: false })) };
  }
  const net = netlist(sheet, volts, opts);
  const r = solve(net);
  const src = parts.find((p) => p.kind === "pile")!;
  const sourceMA = Math.abs(r.components[src.id]?.current ?? 0) * 1000;
  const currents: Record<string, number> = {};
  for (const [id, c] of Object.entries(r.components)) currents[id] = Math.abs(c.current) * 1000;
  const leds = parts.filter((p) => p.kind === "led").map((p) => {
    const c = r.components[p.id];
    const mA = Math.max(0, c.current * 1000);
    return {
      id: p.id, label: lab[p.id], color: p.color ?? "rouge", mA,
      lit: !!c.conducting && mA > 0.5 && !c.burnt, burnt: !!c.burnt,
      // Une LED est « à l'envers » si sa cathode est plus haute que son anode d'au moins un seuil.
      reversed: -c.voltage > 1,
    };
  });
  const volt: Record<string, number> = {};
  for (const p of parts) if (p.kind === "voltmetre") volt[p.id] = r.components[p.id].voltage;
  const overloaded = parts.filter((p) => p.kind === "resistance" && r.components[p.id].overloaded).map((p) => p.id);
  return { leds, volts: volt, sourceMA, short: sourceMA > SHORT_MA, overloaded, currents };
}

/** Bornes reliées à rien : une patte en l'air. */
export function danglingEnds(sheet: Sheet): Pt[] {
  const count = new Map<string, number>();
  const bump = (p: Pt) => count.set(key(p), (count.get(key(p)) ?? 0) + 1);
  for (const p of sheet.parts) {
    if (p.kind === "fil") for (const q of segmentPoints(p.a, p.b)) bump(q);
    else { bump(p.a); bump(p.b); }
  }
  const out: Pt[] = [];
  for (const p of sheet.parts) for (const q of [p.a, p.b]) if ((count.get(key(q)) ?? 0) < 2) out.push(q);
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
    } else { add(p.a, 1); add(p.b, 1); }
  }
  return [...deg.entries()].filter(([, n]) => n >= 3).map(([k]) => k.split(",").map(Number) as unknown as Pt);
}

// ——— Missions de conception ———

export interface Check { ok: boolean; text: string; /** Un échec bloquant interdit toute étoile ; sinon il coûte la 2e étoile. */ hard: boolean }

export interface ConceptionMission {
  id: string;
  title: string;
  client: string;
  /** Cahier des charges, selon la tension de la mission. */
  brief: (v: Variant) => string;
  /** Les exigences, en clair, affichées avant de commencer. */
  specs: (v: Variant) => string[];
  palette: { led?: LedColor[]; inter?: number; voltmetre?: boolean; maxResistances?: number };
  variants: Variant[];
  check: (sheet: Sheet, v: Variant) => Check[];
  xpPerStar: number;
}

export interface Variant { volts: number; min: number; max: number; target?: number }

const fmA = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} mA`;
const fV = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`;

function count(sheet: Sheet, kind: SKind) {
  return sheet.parts.filter((p) => p.kind === kind);
}

/** Contrôles communs : une pile, pas de court-circuit, rien de grillé ni de surchargé. */
function base(sheet: Sheet, v: Variant, states: SimState[]): Check[] {
  const out: Check[] = [];
  const piles = count(sheet, "pile").length;
  out.push({ ok: piles === 1, hard: true, text: piles === 0 ? "Il manque la pile." : piles > 1 ? "Une seule pile est fournie." : "Alimentation présente." });
  if (piles !== 1) return out;
  const short = states.some((s) => s.short);
  out.push({ ok: !short, hard: true, text: short ? "Court-circuit : la pile débite sans rien pour limiter le courant." : "Pas de court-circuit." });
  const burnt = states.flatMap((s) => s.leds.filter((l) => l.burnt).map((l) => l.label));
  out.push({ ok: burnt.length === 0, hard: true, text: burnt.length ? `${[...new Set(burnt)].join(", ")} grille : il faut une résistance pour limiter le courant.` : "Aucune LED ne grille." });
  const over = [...new Set(states.flatMap((s) => s.overloaded))];
  const lab = labels(sheet);
  out.push({ ok: over.length === 0, hard: false, text: over.length ? `${over.map((id) => lab[id]).join(", ")} dépasse 0,25 W : elle chaufferait.` : "Aucune résistance ne chauffe trop." });
  void v;
  return out;
}

function inRange(sheet: Sheet, s: SimState, v: Variant): Check {
  const lit = s.leds.filter((l) => l.lit);
  const bad = lit.filter((l) => l.mA < v.min || l.mA > v.max);
  return {
    ok: lit.length > 0 && bad.length === 0, hard: false,
    text: bad.length ? `${bad.map((l) => `${l.label} : ${fmA(l.mA)}`).join(", ")}, hors de la plage ${v.min} à ${v.max} mA.` : `Courant dans la plage : ${lit.map((l) => `${l.label} ${fmA(l.mA)}`).join(", ") || "aucune LED allumée"}.`,
  };
  void sheet;
}

const reversedNote = (s: SimState) => (s.leds.some((l) => l.reversed) ? " Une LED est montée à l'envers." : "");

/** Toutes les combinaisons d'interrupteurs, dans l'ordre de pose. */
function combos(ids: string[]): Record<string, boolean>[] {
  const out: Record<string, boolean>[] = [];
  for (let m = 0; m < 1 << ids.length; m++) out.push(Object.fromEntries(ids.map((id, i) => [id, !!(m & (1 << i))])));
  return out;
}

export const CONCEPTIONS: ConceptionMission[] = [
  {
    id: "sch-torche", title: "Lampe de poche", client: "Nora, randonneuse",
    brief: (v) => `Une lampe de poche sur pile de ${v.volts} V : une LED blanche, commandée par un interrupteur.`,
    specs: (v) => [`Interrupteur fermé : la LED blanche s'allume, entre ${v.min} et ${v.max} mA.`, "Interrupteur ouvert : elle s'éteint.", "Rien ne grille, rien ne chauffe."],
    palette: { led: ["blanc"], inter: 1, maxResistances: 2 },
    variants: [{ volts: 9, min: 15, max: 20 }, { volts: 6, min: 10, max: 15 }, { volts: 12, min: 12, max: 18 }, { volts: 5, min: 10, max: 20 }],
    xpPerStar: 60,
    check: (sheet, v) => {
      const sw = count(sheet, "inter"), led = count(sheet, "led");
      const on = simulate(sheet, v.volts, { closed: Object.fromEntries(sw.map((s) => [s.id, true])) });
      const off = simulate(sheet, v.volts, { closed: Object.fromEntries(sw.map((s) => [s.id, false])) });
      return [
        ...base(sheet, v, [on, off]),
        { ok: led.length === 1 && sw.length === 1, hard: true, text: led.length !== 1 ? "Il faut une LED, et une seule." : sw.length !== 1 ? "Il faut un interrupteur." : "Une LED et un interrupteur posés." },
        { ok: on.leds.some((l) => l.lit), hard: true, text: on.leds.some((l) => l.lit) ? "Interrupteur fermé : la LED s'allume." : `Interrupteur fermé : la LED reste éteinte.${reversedNote(on)}` },
        { ok: off.leds.every((l) => !l.lit), hard: true, text: off.leds.every((l) => !l.lit) ? "Interrupteur ouvert : la LED s'éteint." : "Interrupteur ouvert : la LED reste allumée. L'interrupteur doit couper le circuit de la LED." },
        inRange(sheet, on, v),
      ];
    },
  },
  {
    id: "sch-deux-mains", title: "Commande à deux mains", client: "Atelier Morel, presse à bois",
    brief: (v) => `Sécurité de la presse : le voyant rouge « Marche » (${v.volts} V) ne doit s'allumer que si l'opérateur appuie sur les deux boutons à la fois, une main sur chacun.`,
    specs: (v) => ["S1 et S2 fermés : la LED rouge s'allume.", "Un seul des deux, ou aucun : elle reste éteinte.", `Courant de la LED entre ${v.min} et ${v.max} mA.`],
    palette: { led: ["rouge"], inter: 2, maxResistances: 2 },
    variants: [{ volts: 12, min: 15, max: 20 }, { volts: 9, min: 10, max: 15 }, { volts: 24, min: 12, max: 18 }],
    xpPerStar: 60,
    check: (sheet, v) => {
      const sw = count(sheet, "inter").map((s) => s.id);
      if (sw.length !== 2 || count(sheet, "led").length !== 1) return [...base(sheet, v, []), { ok: false, hard: true, text: "Il faut une LED rouge et deux interrupteurs." }];
      const runs = combos(sw).map((c) => ({ c, s: simulate(sheet, v.volts, { closed: c }) }));
      const all = runs.find((r) => sw.every((id) => r.c[id]))!;
      const others = runs.filter((r) => r !== all);
      const lab = labels(sheet);
      const leak = others.find((r) => r.s.leds.some((l) => l.lit));
      return [
        ...base(sheet, v, runs.map((r) => r.s)),
        { ok: all.s.leds.some((l) => l.lit), hard: true, text: all.s.leds.some((l) => l.lit) ? "Les deux boutons appuyés : la LED s'allume." : `Les deux boutons appuyés : la LED reste éteinte.${reversedNote(all.s)}` },
        { ok: !leak, hard: true, text: leak ? `Avec seulement ${sw.filter((id) => leak.c[id]).map((id) => lab[id]).join(" et ") || "aucun bouton"}, la LED s'allume déjà. Les deux contacts doivent être l'un après l'autre, en série.` : "Un seul bouton ne suffit pas : c'est sûr." },
        inRange(sheet, all.s, v),
      ];
    },
  },
  {
    id: "sch-sonnette", title: "Appel depuis deux pièces", client: "Mme Lefèvre, appartement",
    brief: (v) => `Un voyant jaune (${v.volts} V) dans le salon s'allume quand on appuie sur le bouton de la chambre OU sur celui de la cuisine.`,
    specs: (v) => ["S1 seul, S2 seul, ou les deux : la LED jaune s'allume.", "Aucun bouton : elle est éteinte.", `Courant entre ${v.min} et ${v.max} mA dans tous les cas.`],
    palette: { led: ["jaune"], inter: 2, maxResistances: 2 },
    variants: [{ volts: 9, min: 10, max: 18 }, { volts: 12, min: 12, max: 20 }, { volts: 5, min: 10, max: 18 }],
    xpPerStar: 60,
    check: (sheet, v) => {
      const sw = count(sheet, "inter").map((s) => s.id);
      if (sw.length !== 2 || count(sheet, "led").length !== 1) return [...base(sheet, v, []), { ok: false, hard: true, text: "Il faut une LED jaune et deux interrupteurs." }];
      const runs = combos(sw).map((c) => ({ c, s: simulate(sheet, v.volts, { closed: c }) }));
      const none = runs.find((r) => sw.every((id) => !r.c[id]))!;
      const some = runs.filter((r) => r !== none);
      const lab = labels(sheet);
      const fail = some.find((r) => !r.s.leds.some((l) => l.lit));
      const out = some.flatMap((r) => r.s.leds.filter((l) => l.lit && (l.mA < v.min || l.mA > v.max)));
      return [
        ...base(sheet, v, runs.map((r) => r.s)),
        { ok: !fail, hard: true, text: fail ? `Avec ${sw.filter((id) => fail.c[id]).map((id) => lab[id]).join(" et ")} seul fermé, la LED reste éteinte. Chaque bouton doit pouvoir fermer le circuit à lui seul : en parallèle.${reversedNote(fail.s)}` : "Chaque bouton allume la LED." },
        { ok: none.s.leds.every((l) => !l.lit), hard: true, text: none.s.leds.every((l) => !l.lit) ? "Sans appui, la LED est éteinte." : "Sans appui, la LED est déjà allumée." },
        { ok: out.length === 0 && !fail, hard: false, text: out.length ? `Courant hors plage dans un des cas : ${fmA(out[0].mA)} pour ${v.min} à ${v.max} mA.` : "Courant dans la plage dans tous les cas." },
      ];
    },
  },
  {
    id: "sch-deux-voyants", title: "Deux voyants indépendants", client: "Garage Bertin, tableau de commande",
    brief: (v) => `Sur l'alimentation ${v.volts} V du tableau : un voyant rouge et un voyant vert, toujours allumés. Si l'un grille, l'autre doit continuer à s'allumer.`,
    specs: (v) => ["La LED rouge et la LED verte sont allumées.", `Chacune entre ${v.min} et ${v.max} mA.`, "Si l'une est retirée, l'autre reste allumée."],
    palette: { led: ["rouge", "vert"], maxResistances: 3 },
    variants: [{ volts: 12, min: 12, max: 20 }, { volts: 9, min: 10, max: 18 }, { volts: 5, min: 8, max: 15 }],
    xpPerStar: 60,
    check: (sheet, v) => {
      const leds = count(sheet, "led");
      if (leds.length !== 2 || new Set(leds.map((l) => l.color)).size !== 2) return [...base(sheet, v, []), { ok: false, hard: true, text: "Il faut une LED rouge et une LED verte." }];
      const s = simulate(sheet, v.volts);
      const lab = labels(sheet);
      const solo = leds.map((l) => ({ removed: l, s: simulate(sheet, v.volts, { without: [l.id] }) }));
      const dep = solo.find((x) => !x.s.leds.some((l) => l.lit));
      return [
        ...base(sheet, v, [s, ...solo.map((x) => x.s)]),
        { ok: s.leds.every((l) => l.lit), hard: true, text: s.leds.every((l) => l.lit) ? "Les deux voyants s'allument." : `${s.leds.filter((l) => !l.lit).map((l) => l.label).join(", ")} reste éteinte.${reversedNote(s)}` },
        { ok: !dep, hard: true, text: dep ? `Sans ${lab[dep.removed.id]}, l'autre s'éteint aussi : elles sont sur le même chemin. Donne à chaque LED sa propre branche.` : "Chaque voyant a sa propre branche." },
        inRange(sheet, s, v),
      ];
    },
  },
  {
    id: "sch-reference", title: "Tension de référence", client: "Laboratoire du lycée",
    brief: (v) => `À partir de la pile de ${v.volts} V, fabrique une tension de ${fV(v.target!)} avec deux résistances, et vérifie-la au voltmètre. Le pont ne doit pas vider la pile : ${v.max} mA au plus.`,
    specs: (v) => [`Le voltmètre lit ${fV(v.target!)} à 5 % près.`, `Courant fourni par la pile : ${v.max} mA au plus.`, "Le voltmètre se branche en parallèle, entre la sortie et le −."],
    palette: { voltmetre: true, maxResistances: 3 },
    variants: [{ volts: 12, min: 0, max: 2, target: 4 }, { volts: 9, min: 0, max: 2, target: 3 }, { volts: 12, min: 0, max: 1, target: 3 }, { volts: 5, min: 0, max: 1, target: 2.5 }],
    xpPerStar: 60,
    check: (sheet, v) => {
      const vm = count(sheet, "voltmetre");
      const s = simulate(sheet, v.volts);
      const res = count(sheet, "resistance");
      if (vm.length !== 1) return [...base(sheet, v, [s]), { ok: false, hard: true, text: "Branche un voltmètre pour vérifier la tension." }];
      const u = Math.abs(s.volts[vm[0].id] ?? 0);
      const t = v.target!;
      const okU = Math.abs(u - t) <= 0.05 * t;
      return [
        ...base(sheet, v, [s]),
        { ok: res.length >= 2, hard: true, text: res.length >= 2 ? "Deux résistances au moins : un pont diviseur." : "Il faut au moins deux résistances pour diviser la tension." },
        { ok: okU, hard: true, text: okU ? `Le voltmètre lit ${fV(u)}.` : `Le voltmètre lit ${fV(u)} au lieu de ${fV(t)}. Rappel : Vs = Ve × R2 / (R1 + R2).` },
        { ok: s.sourceMA <= v.max, hard: false, text: s.sourceMA <= v.max ? `La pile fournit ${fmA(s.sourceMA)}.` : `La pile fournit ${fmA(s.sourceMA)} : prends des résistances plus fortes, dans le même rapport.` },
      ];
    },
  },
  {
    id: "sch-guirlande", title: "Guirlande économe", client: "Comité des fêtes",
    brief: (v) => `Trois LED rouges sur un bloc ${v.volts} V, pour une enseigne. Le bloc est petit : ${v.max} mA au total, pas plus.`,
    specs: (v) => ["Les trois LED rouges s'allument, chacune avec au moins 8 mA.", `Courant total fourni : ${v.min} à ${v.max} mA.`, "Astuce : en série, le même courant traverse les trois LED."],
    palette: { led: ["rouge"], maxResistances: 3 },
    variants: [{ volts: 12, min: 10, max: 16 }, { volts: 9, min: 8, max: 14 }, { volts: 12, min: 14, max: 20 }],
    xpPerStar: 60,
    check: (sheet, v) => {
      const leds = count(sheet, "led");
      const s = simulate(sheet, v.volts);
      if (leds.length !== 3) return [...base(sheet, v, [s]), { ok: false, hard: true, text: "Il faut trois LED rouges." }];
      const lit = s.leds.filter((l) => l.lit).length;
      const dim = s.leds.filter((l) => l.lit && l.mA < 8);
      const okI = s.sourceMA >= v.min && s.sourceMA <= v.max;
      return [
        ...base(sheet, v, [s]),
        { ok: lit === 3, hard: true, text: lit === 3 ? "Les trois LED s'allument." : `${lit} LED sur 3 s'allument.${reversedNote(s)}` },
        { ok: lit === 3 && dim.length === 0, hard: false, text: dim.length ? `${dim.map((l) => l.label).join(", ")} : moins de 8 mA, trop pâle pour une enseigne.` : "Chaque LED reçoit au moins 8 mA : l'enseigne se voit." },
        { ok: okI, hard: false, text: okI ? `Le bloc fournit ${fmA(s.sourceMA)}.` : `Le bloc fournit ${fmA(s.sourceMA)}, pour ${v.min} à ${v.max} mA demandés.${s.sourceMA > v.max && lit === 3 ? " En parallèle, chaque branche consomme : mets-les en série." : ""}` },
      ];
    },
  },
];

export interface ConceptionGrade { stars: 0 | 1 | 2 | 3; checks: Check[] }

/** ★ ça marche (aucune exigence bloquante ratée) · ★★ tout le cahier des charges · ★★★ du premier coup. */
export function gradeConception(m: ConceptionMission, sheet: Sheet, v: Variant, tryNumber: number): ConceptionGrade {
  const checks = m.check(sheet, v);
  const hard = checks.filter((c) => c.hard).every((c) => c.ok);
  const all = checks.every((c) => c.ok);
  return { stars: !hard ? 0 : !all ? 1 : tryNumber === 1 ? 3 : 2, checks };
}

export function partLabel(p: SPart, volts: number): string {
  switch (p.kind) {
    case "pile": return `${volts} V`;
    case "resistance": return formatOhms(p.ohms ?? 1000);
    case "led": return LEDS[p.color ?? "rouge"].name;
    case "inter": return p.closed ? "fermé" : "ouvert";
    case "voltmetre": return "V";
    case "fil": return "";
  }
}

/** Pour les tests et les corrigés : un schéma juste se dessine aussi en code. */
export function sheetOf(parts: Omit<SPart, "id">[]): Sheet {
  return { parts: parts.map((p, i) => ({ ...p, id: `p${i}` })) };
}
