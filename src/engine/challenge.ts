/**
 * Les challenges : un gros cahier des charges, une feuille blanche puis une plaque vide.
 * Aucun schéma n'est imposé : la correction pose le montage dans chaque situation du client
 * (froid ou chaud, jour ou nuit) et vérifie ce qu'il fait, quelle que soit la façon de le câbler.
 * Les mêmes exigences valent pour le schéma (éditeur) et pour le câblage (établi 3D).
 */
import { LEDS, type LedColor } from "./leds";
import { BUZZER_MIN_V } from "./passifs";
import { nodesOf, simulate as simSheet, type SKind, type Sheet } from "./schema";
import { CIBLE_NOM, fmtDyn, mesurer, type Dyn } from "./dynamique";
import { MOTEUR, opPins, relayPins, simulate as simBoard, stripOf, type Board, type Part } from "./breadboard";

/** Une situation du client : la thermistance à 25 ou 60 °C, la photorésistance à la lumière ou dans le noir. */
export interface Env { hot: boolean; dark: boolean; /** Tension de la pile essayée (9 V sinon) : pile neuve ou usée. */ volts?: number; /** Interrupteurs et inverseurs : au repos (ouverts, commun sur la patte gauche) ou basculés. */ sw?: boolean; /** Deux commandes (v4.110) : position du second interrupteur, compté de gauche à droite ; `sw` ne règle alors que le premier. */ sw2?: boolean; /** Curseur des potentiomètres, de 0 (contre la patte a) à 1. */ pot?: number }
export const TEMP = { froid: 25, chaud: 60 } as const;
/** Mêmes valeurs que sur l'établi : l'atelier éclairé (100 lux), la main posée sur la photorésistance (1 lux). */
export const LUX = { jour: 100, nuit: 1 } as const;
const fV = (v: number) => `${v.toLocaleString("fr-FR")} V`;
export const envName = (e: Env, uses: { temp: boolean; lux: boolean; volts: boolean; sw?: boolean; sw2?: boolean; pot?: boolean }) =>
  [uses.volts ? ((e.volts ?? 9) < 0 ? "pile branchée à l'envers" : `pile à ${fV(e.volts ?? 9)}`) : "", uses.pot ? (e.pot === undefined ? "" : e.pot > 0 && e.pot < 1 ? "potentiomètre à mi-course" : e.pot ? "potentiomètre en butée d'un côté" : "potentiomètre en butée de l'autre") : "", uses.temp ? (e.hot ? "à 60 °C" : "à 25 °C") : "", uses.lux ? (e.dark ? "dans le noir" : "en plein jour") : "", uses.sw2 ? `interrupteur A ${e.sw ? "fermé" : "ouvert"}, B ${e.sw2 ? "fermé" : "ouvert"}` : uses.sw ? (e.sw ? "interrupteur basculé" : "interrupteur au repos") : ""].filter(Boolean).join(", ") || "sous tension";

export type OutKey = `led:${LedColor}` | "buzzer" | "lampe" | "moteur";

/** Ce que doivent contenir le schéma et la plaque, au minimum : pour imposer une technologie (AOP, MOSFET…). */
export type Need = "npn" | "pnp" | "nmos" | "pmos" | "aop" | "relais" | "ctn" | "ldr" | "fusible" | "zener" | "inter" | "inverseur"
  | "condensateur" | "bobine" | "ecouteur" | "hp" | "schottky" | "pot" | "njfet";
export type { Dyn, DynCible } from "./dynamique";
export const NEED_NAMES: Record<Need, [string, string]> = {
  npn: ["transistor NPN", "transistors NPN"], pnp: ["transistor PNP", "transistors PNP"], nmos: ["MOSFET canal N", "MOSFET canal N"],
  pmos: ["MOSFET canal P", "MOSFET canal P"], aop: ["AOP", "AOP"], relais: ["relais", "relais"], ctn: ["thermistance CTN", "thermistances CTN"],
  ldr: ["photorésistance", "photorésistances"], fusible: ["fusible", "fusibles"], zener: ["diode zener", "diodes zener"],
  inter: ["interrupteur", "interrupteurs"], inverseur: ["inverseur", "inverseurs"],
  condensateur: ["condensateur", "condensateurs"], bobine: ["bobine", "bobines"], ecouteur: ["écouteur", "écouteurs"], hp: ["haut-parleur", "haut-parleurs"],
  schottky: ["diode Schottky", "diodes Schottky"], pot: ["potentiomètre", "potentiomètres"], njfet: ["JFET canal N", "JFET canal N"],
};

export interface Challenge {
  id: string;
  /** Niveau dont il faut connaître les composants (le challenge s'ouvre avec ce niveau). */
  level: number;
  title: string;
  client: string;
  /** Une phrase pour la liste. */
  pitch: string;
  /** Le contexte du client. */
  story: string;
  /** Versus (v4.106) : ce qu'il faut faire, étape par étape. */
  etapes?: string[];
  /** Le cahier des charges, exigence par exigence. */
  specs: string[];
  /** Les sorties observées, et combien il en faut exactement. */
  outputs: { key: OutKey; count: number; name: string }[];
  /** Les situations essayées par la correction. */
  envs: Env[];
  /** Ce que chaque sortie doit faire dans chaque situation. */
  want: (e: Env) => Partial<Record<OutKey, boolean>>;
  /** Courant de chaque LED allumée, en mA. */
  led: [number, number];
  /** Plage propre à une couleur de LED (remplace `led` pour cette couleur). */
  ledBy?: Partial<Record<LedColor, [number, number]>>;
  /** Courant maximal tiré sur la pile, en mA, dans toutes les situations. */
  maxMA?: number;
  /** Tout le courant passe par un fusible (le retirer coupe tout). */
  fuse?: boolean;
  /** Chaque bobine de relais a sa diode de roue libre. */
  flyback?: boolean;
  /** Sorties dont chaque LED a sa propre branche (en retirer une n'éteint pas les autres). */
  independent?: OutKey[];
  /** Composants à utiliser au moins une fois. */
  needs?: Partial<Record<Need, number>>;
  /** Chaque AOP posé doit basculer d'une situation à l'autre (il sert vraiment de comparateur). */
  aopSwitches?: boolean;
  /** Variateur (v4.46) : courant de chaque LED aux deux butées du potentiomètre (situations pot 0 et 1), dans un ordre ou dans l'autre. */
  course?: { fort: [number, number]; faible: [number, number]; /** Seules les LED de cette couleur sont réglées. */ couleur?: LedColor };
  /** Exigences « dans le temps » (v4.46) : signaux, filtres, temporisations ; la plaque tourne pas à pas. */
  dyn?: Dyn[];
  /** Ordre de grandeur, pour annoncer la taille du montage. */
  size: { parts: number; wires: number };
  tips: string[];
  /** XP par étoile, pour chacune des deux phases. */
  xpPerStar: number;
}

/** Ce qu'on observe d'un montage dans une situation, quel que soit l'outil qui l'a dessiné. */
export interface Observation {
  leds: { id: string; color: LedColor; mA: number; lit: boolean; burnt: boolean }[];
  buzzers: { id: string; on: boolean }[];
  /** Ampoules allumées et moteurs qui tournent (plaque de l'établi). */
  lampes?: { id: string; on: boolean }[];
  moteurs?: { id: string; on: boolean }[];
  sourceMA: number;
  short: boolean;
  /** Repères des pièces détruites ou qui chauffent. */
  dead: string[];
  hot: string[];
  /** Tension de sortie de chaque AOP. */
  aops: Record<string, number>;
}

/** Ce que la correction sait faire avec un montage : l'observer, en retirant au besoin des pièces ou en faisant fondre les fusibles. */
export interface Rig {
  observe: (e: Env, o?: { without?: string[]; blowFuses?: boolean }) => Observation;
  count: (n: Need) => number;
  /** Les relais dont la bobine n'a pas de diode de roue libre (repères). */
  bareCoils: (envs: Env[]) => string[];
  fuses: number;
  name: (id: string) => string;
  /** Mesure dans le temps (plaque de l'établi seulement). */
  dyn?: (d: Dyn) => { values: number[] } | { why: string };
}

export interface CCheck { ok: boolean; text: string; hard: boolean }

const fmA = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} mA`;
const outName = (o: OutKey) => (o === "buzzer" ? "le buzzer" : o === "lampe" ? "les ampoules" : o === "moteur" ? "le moteur" : `les LED ${LEDS[o.slice(4) as LedColor].name.toLowerCase()}s`);
const usesOf = (ch: Challenge) => ({ temp: ch.envs.some((e) => e.hot) && ch.envs.some((e) => !e.hot), lux: ch.envs.some((e) => e.dark) && ch.envs.some((e) => !e.dark), volts: new Set(ch.envs.map((e) => e.volts ?? 9)).size > 1, sw: ch.envs.some((e) => e.sw) && ch.envs.some((e) => !e.sw), sw2: ch.envs.some((e) => e.sw2 !== undefined), pot: new Set(ch.envs.map((e) => e.pot)).size > 1 });
/** Ce que la correction attend d'une sortie, en mots. */
const verbe = (k: OutKey, on: boolean) => (k === "buzzer" ? (on ? "devrait sonner" : "devrait se taire") : k === "moteur" ? (on ? "devrait tourner" : "devrait être à l'arrêt") : on ? "devraient être allumées" : "devraient être éteintes");

function state(o: Observation, key: OutKey): "on" | "off" | "dim" {
  if (key === "buzzer" || key === "lampe" || key === "moteur") {
    const xs = key === "buzzer" ? o.buzzers : key === "lampe" ? o.lampes ?? [] : o.moteurs ?? [];
    if (!xs.length) return "off";
    return xs.every((b) => b.on) ? "on" : xs.some((b) => b.on) ? "dim" : "off";
  }
  const ls = o.leds.filter((l) => l.color === key.slice(4));
  if (!ls.length) return "off";
  return ls.every((l) => l.lit) ? "on" : ls.some((l) => l.lit) ? "dim" : "off";
}

/** La correction commune au schéma et au câblage. */
export function gradeChallenge(ch: Challenge, rig: Rig): CCheck[] {
  const out: CCheck[] = [];
  const uses = usesOf(ch);

  // L'inventaire : les sorties demandées, en nombre exact, et la technologie imposée.
  const missing: string[] = [];
  const counts = (key: OutKey) => {
    const o = rig.observe(ch.envs[0]);
    return key === "buzzer" ? o.buzzers.length : key === "lampe" ? (o.lampes ?? []).length : key === "moteur" ? (o.moteurs ?? []).length : o.leds.filter((l) => l.color === key.slice(4)).length;
  };
  for (const o of ch.outputs) {
    const have = counts(o.key);
    if (have !== o.count) missing.push(`${o.count} ${o.name} (tu en as ${have})`);
  }
  for (const [n, k] of Object.entries(ch.needs ?? {}) as [Need, number][]) {
    const have = rig.count(n);
    if (have < k) missing.push(`au moins ${k} ${NEED_NAMES[n][k > 1 ? 1 : 0]} (tu en as ${have})`);
  }
  if (ch.fuse && !rig.fuses) missing.push("un fusible");
  out.push({ ok: !missing.length, hard: true, text: missing.length ? `Il faut ${missing.join(", ")}.` : "Toutes les pièces du cahier des charges sont là." });
  if (missing.length) return out;

  const obs = ch.envs.map((e) => ({ e, o: rig.observe(e) }));
  const where = (e: Env) => envName(e, uses);
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  const short = obs.find((x) => x.o.short);
  out.push({ ok: !short, hard: true, text: short ? `${cap(where(short.e))} : court-circuit, la pile débite sans rien pour limiter le courant.` : "Pas de court-circuit." });
  if (short) return out;
  const dead = [...new Set(obs.flatMap((x) => x.o.dead))];
  out.push({ ok: !dead.length, hard: true, text: dead.length ? `${dead.map(rig.name).join(", ")} ${dead.length > 1 ? "sont détruits" : "est détruit"} dans au moins une situation.` : "Aucun composant détruit, dans aucune situation." });

  // Le comportement, situation par situation.
  let fail: string | null = null, good = 0, total = 0;
  for (const { e, o } of obs) {
    const want = ch.want(e);
    for (const [k, on] of Object.entries(want) as [OutKey, boolean][]) {
      total++;
      const s = state(o, k);
      if ((on && s === "on") || (!on && s === "off")) { good++; continue; }
      if (!fail) fail = `${cap(where(e))}, ${outName(k)} ${verbe(k, on)}${s === "dim" ? (k === "buzzer" ? " (il n'en sonne qu'une partie)" : " (une partie seulement s'allume)") : ""}.`;
    }
  }
  out.push({ ok: !fail, hard: true, text: fail ?? `Le montage fait ce que demande le client dans les ${obs.length} situations essayées.` });
  const works = !fail;

  // Les LED : courant dans la plage, dans toutes les situations.
  const lit = obs.flatMap((x) => x.o.leds.filter((l) => l.lit).map((l) => ({ ...l, e: x.e })));
  const plage = (c: LedColor) => ch.ledBy?.[c] ?? ch.led;
  const bad = lit.find((l) => l.mA < plage(l.color)[0] || l.mA > plage(l.color)[1]);
  const okTxt = ch.ledBy ? "Chaque LED allumée reçoit le courant demandé pour sa couleur." : `Chaque LED allumée reçoit entre ${ch.led[0]} et ${ch.led[1]} mA.`;
  out.push({ ok: works && !bad, hard: false, text: bad ? `${rig.name(bad.id)} (${where(bad.e)}) : ${fmA(bad.mA)}, hors de la plage ${plage(bad.color)[0]} à ${plage(bad.color)[1]} mA.` : okTxt });

  if (ch.independent?.length) {
    let dep: string | null = null;
    for (const key of ch.independent) {
      const x = obs.find((y) => ch.want(y.e)[key]);
      if (!x) continue;
      const group = x.o.leds.filter((l) => l.color === key.slice(4));
      for (const l of group) {
        const without = rig.observe(x.e, { without: [l.id] });
        const others = without.leds.filter((m) => m.color === l.color);
        if (others.some((m) => !m.lit)) { dep = `Sans ${rig.name(l.id)}, d'autres ${outName(key).slice(4)} s'éteignent : elles partagent le même chemin.`; break; }
      }
      if (dep) break;
    }
    out.push({ ok: works && !dep, hard: true, text: dep ?? `Chaque LED de ${ch.independent.map(outName).join(" et de ")} a sa propre branche.` });
  }

  if (ch.fuse) {
    const cut = ch.envs.every((e) => rig.observe(e, { blowFuses: true }).sourceMA < 0.5);
    out.push({ ok: cut, hard: true, text: cut ? "Tout le courant de la pile passe par le fusible." : "Une partie du montage ne passe pas par le fusible : il doit être en série, juste après la pile." });
  }
  if (ch.flyback) {
    const bare = rig.bareCoils(ch.envs);
    out.push({ ok: !bare.length, hard: false, text: bare.length ? `${bare.map(rig.name).join(", ")} : pas de diode de roue libre en inverse aux bornes de la bobine.` : "Chaque bobine de relais a sa diode de roue libre." });
  }
  if (ch.maxMA) {
    const max = Math.max(...obs.map((x) => x.o.sourceMA));
    out.push({ ok: works && max <= ch.maxMA, hard: false, text: max <= ch.maxMA ? `La pile fournit au plus ${fmA(max)} (limite ${ch.maxMA} mA).` : `La pile fournit jusqu'à ${fmA(max)}, pour ${ch.maxMA} mA au plus.` });
  }
  if (ch.aopSwitches) {
    // Un double AOP compte comme une seule puce : il suffit qu'une de ses deux moitiés bascule.
    const swing = (id: string) => { const vs = obs.map((x) => x.o.aops[id] ?? 0); return Math.max(...vs) - Math.min(...vs); };
    const keys = Object.keys(obs[0].o.aops);
    const ids = [...new Set(keys.map((k) => k.split(":")[0]))];
    const idle = ids.filter((id) => keys.filter((k) => k.split(":")[0] === id).every((k) => swing(k) < 2));
    out.push({ ok: !!ids.length && !idle.length, hard: true, text: !ids.length ? "Aucun AOP en service." : idle.length ? `${idle.map(rig.name).join(", ")} ne bascule jamais : sa sortie reste la même dans toutes les situations.` : "Chaque AOP bascule d'une situation à l'autre : ce sont eux qui décident." });
  }
  if (ch.course) {
    const { fort, faible } = ch.course;
    const ids = obs[0].o.leds.filter((l) => !ch.course!.couleur || l.color === ch.course!.couleur).map((l) => l.id);
    let txt: string | null = null;
    for (const id of ids) {
      const ma = obs.map((x) => x.o.leds.find((l) => l.id === id)?.mA ?? 0);
      const hi = Math.max(...ma), lo = Math.min(...ma);
      if (hi < fort[0] || hi > fort[1]) { txt = `${rig.name(id)} : ${fmA(hi)} à fond, pour ${fort[0]} à ${fort[1]} mA.`; break; }
      if (lo < faible[0] || lo > faible[1]) { txt = `${rig.name(id)} : ${fmA(lo)} au plus bas, pour ${faible[0]} à ${faible[1]} mA.`; break; }
    }
    out.push({ ok: works && !txt, hard: true, text: txt ?? `Le réglage couvre la plage : ${fort[0]} à ${fort[1]} mA à fond, ${faible[0]} à ${faible[1]} mA au plus bas.` });
  }
  for (const d of ch.dyn ?? []) {
    const r = rig.dyn ? rig.dyn(d) : { why: "mesure impossible sur un schéma" };
    if ("why" in r) { out.push({ ok: false, hard: true, text: `${d.texte} : ${r.why}.` }); continue; }
    // La pire des pièces visées fait foi.
    const bad = r.values.find((v) => v < d.plage[0] || v > d.plage[1]);
    const v = bad ?? (d.plage[0] > 0 ? Math.min(...r.values) : Math.max(...r.values));
    const qui = r.values.length > 1 ? ` (${CIBLE_NOM[d.cible][1]} : la moins bonne)` : "";
    out.push({ ok: works && bad === undefined, hard: true, text: `${d.texte}${qui} : ${fmtDyn(v, d.mesure)}.` });
  }
  const warm = [...new Set(obs.flatMap((x) => x.o.hot))];
  out.push({ ok: !warm.length, hard: false, text: warm.length ? `${warm.map(rig.name).join(", ")} chauffe au-delà de sa puissance.` : "Rien ne chauffe trop." });
  return out;
}

/** ★ ça marche · ★★ tout le cahier des charges · ★★★ (schéma) du premier coup ou (câblage) sans incident. */
export function starsOf(checks: CCheck[]): 0 | 1 | 2 {
  if (!checks.filter((c) => c.hard).every((c) => c.ok)) return 0;
  return checks.every((c) => c.ok) ? 2 : 1;
}

// ——— Le schéma de l'éditeur ———

const SHEET_NEED: Record<Need, SKind> = { npn: "npn", pnp: "pnp", nmos: "nmos", pmos: "pmos", aop: "aop", relais: "relais", ctn: "ctn", ldr: "ldr", fusible: "fusible", zener: "zener", inter: "inter", inverseur: "inverseur", condensateur: "condensateur", bobine: "bobine", ecouteur: "ecouteur", hp: "ecouteur", schottky: "schottky", pot: "pot", njfet: "njfet" };

export function sheetRig(sheet: Sheet, volts: number, labels: Record<string, string>): Rig {
  const node = nodesOf(sheet);
  const run = (e: Env, o: { without?: string[]; blowFuses?: boolean } = {}) => simSheet(sheet, e.volts ?? volts, {
    temp: e.hot ? TEMP.chaud : TEMP.froid, lux: e.dark ? LUX.nuit : LUX.jour, without: o.without,
    blown: o.blowFuses ? sheet.parts.filter((p) => p.kind === "fusible").map((p) => p.id) : undefined,
  });
  return {
    observe: (e, o) => {
      const s = run(e, o);
      return {
        leds: s.leds.map((l) => ({ id: l.id, color: l.color, mA: l.mA, lit: l.lit, burnt: l.burnt })),
        buzzers: Object.entries(s.buzz).map(([id, on]) => ({ id, on })),
        sourceMA: s.sourceMA, short: s.short,
        dead: [...s.leds.filter((l) => l.burnt).map((l) => l.id), ...s.bjts.filter((q) => q.burnt).map((q) => q.id), ...s.fets.filter((q) => q.burnt).map((q) => q.id), ...(o?.blowFuses ? [] : s.blown)],
        hot: s.overloaded,
        aops: Object.fromEntries(s.aops.map((a) => [a.id, a.vout])),
      };
    },
    count: (n) => sheet.parts.filter((p) => p.kind === SHEET_NEED[n]).length,
    fuses: sheet.parts.filter((p) => p.kind === "fusible").length,
    bareCoils: (envs) => sheet.parts.filter((p) => p.kind === "relais").filter((k) => {
      const ends = [node(k.a), node(k.b)];
      const diodes = sheet.parts.filter((d) => (d.kind === "diode" || d.kind === "schottky") && ends.includes(node(d.a)) && ends.includes(node(d.b)) && node(d.a) !== node(d.b));
      // En inverse : elle ne conduit jamais en marche normale.
      return !diodes.some((d) => envs.every((e) => (run(e).currents[d.id] ?? 0) < 1));
    }).map((k) => k.id),
    name: (id) => labels[id] ?? id,
  };
}

// ——— La plaque de l'établi ———

/** Les bandes reliées par des fils forment un même nœud. */
function boardNets(board: Board): (h: string) => string {
  const up = new Map<string, string>();
  const find = (x: string): string => { const y = up.get(x); if (!y || y === x) return x; const r = find(y); up.set(x, r); return r; };
  for (const p of board.parts) if (p.kind === "wire") { const a = find(stripOf(p.a)); const b = find(stripOf(p.b)); if (a !== b) up.set(a, b); }
  return (h) => find(stripOf(h));
}

const isNeed = (p: Part, n: Need) => {
  switch (n) {
    case "npn": case "pnp": return p.kind === "transistor" && p.bjt === n && !p.fet;
    case "nmos": case "pmos": case "njfet": return p.kind === "transistor" && p.fet === n;
    case "aop": return p.kind === "opamp";
    case "relais": return p.kind === "relay";
    case "ctn": case "ldr": case "fusible": case "inter": case "inverseur": return p.role === n;
    case "zener": return p.kind === "diode" && !!p.zener;
    case "condensateur": return p.kind === "capacitor";
    case "schottky": return p.kind === "diode" && !!p.schottky;
    case "pot": return p.role === "pot";
    case "bobine": return p.kind === "inductor";
    case "ecouteur": return p.role === "ecouteur" && (p.ohms ?? 32) > 16;
    case "hp": return p.role === "ecouteur" && (p.ohms ?? 32) <= 16;
  }
};

/** Repère lisible d'une pièce de la plaque : « LED rouge en c12 ». */
export function boardPartName(p: Part): string {
  const where = ` en ${p.a}`;
  if (p.kind === "led") return `LED ${LEDS[p.color ?? "rouge"].name.toLowerCase()}${where}`;
  if (p.role === "buzzer") return `Le buzzer${where}`;
  if (p.role === "ecouteur") return `${(p.ohms ?? 32) <= 16 ? "Le haut-parleur" : "L'écouteur"}${where}`;
  if (p.kind === "capacitor") return `Le condensateur${where}`;
  if (p.kind === "inductor") return `La bobine${where}`;
  if (p.kind === "diode") return `La diode${where}`;
  if (p.role === "fusible") return `Le fusible${where}`;
  if (p.role === "lampe") return `L'ampoule${where}`;
  if (p.role === "moteur") return `Le moteur${where}`;
  if (p.role === "inter" || p.role === "inverseur") return `L'${p.role === "inter" ? "interrupteur" : "inverseur"}${where}`;
  if (p.kind === "relay") return `Le relais${where}`;
  if (p.kind === "opamp") return `L'AOP${where}`;
  if (p.kind === "transistor") return `Le transistor${where}`;
  if (p.kind === "resistor") return `La résistance${where}`;
  return `La pièce${where}`;
}

/** Colonne d'une pièce sur la plaque : celle de sa patte la plus à gauche, rails exclus. */
const colonne = (p: Part) => Math.min(...[p.a, p.b].map((h) => (/^[a-j]\d+$/.test(h) ? Number(h.slice(1)) : Infinity)));
/** Les interrupteurs et inverseurs, de gauche à droite : le premier est « A », le second « B ». */
export const commandes = (parts: Part[]) => parts.filter((p) => p.role === "inter" || p.role === "inverseur").sort((x, y) => colonne(x) - colonne(y) || x.id.localeCompare(y.id));

export function boardRig(board: Board): Rig {
  const second = commandes(board.parts)[1]?.id;
  const run = (e: Env, o: { without?: string[]; blowFuses?: boolean } = {}) => {
    const parts = board.parts
      .filter((p) => !o.without?.includes(p.id))
      .map((p) => (o.blowFuses && p.role === "fusible" ? { ...p, dead: true } : p))
      // Les situations « interrupteur » mettent chaque interrupteur ou inverseur dans sa position : repos (ouvert) ou basculé.
      .map((p) => (e.sw !== undefined && (p.role === "inter" || p.role === "inverseur") ? { ...p, closed: e.sw2 !== undefined && p.id === second ? e.sw2 : e.sw } : p))
      .map((p) => (e.pot !== undefined && p.role === "pot" ? { ...p, ratio: e.pot } : p));
    return simBoard({ ...board, parts, power: true, volts: e.volts ?? board.volts, temp: e.hot ? TEMP.chaud : TEMP.froid, lux: e.dark ? LUX.nuit : LUX.jour });
  };
  const net = boardNets(board);
  const alive = board.parts.filter((p) => !p.dead);
  return {
    observe: (e, o) => {
      const s = run(e, o);
      const here = alive.filter((p) => !o?.without?.includes(p.id));
      return {
        leds: here.filter((p) => p.kind === "led").map((p) => ({ id: p.id, color: p.color ?? "rouge", mA: Math.max(0, (s.parts[p.id]?.current ?? 0) * 1000), lit: !!s.parts[p.id]?.lit && !s.parts[p.id]?.burnt, burnt: !!s.parts[p.id]?.burnt })),
        buzzers: here.filter((p) => p.role === "buzzer").map((p) => ({ id: p.id, on: (s.parts[p.id]?.voltage ?? 0) >= BUZZER_MIN_V })),
        lampes: here.filter((p) => p.role === "lampe").map((p) => ({ id: p.id, on: !!s.parts[p.id]?.lit && !s.parts[p.id]?.burnt })),
        moteurs: here.filter((p) => p.role === "moteur").map((p) => ({ id: p.id, on: Math.abs(s.parts[p.id]?.voltage ?? 0) >= MOTEUR.demarre })),
        sourceMA: Math.abs(s.sourceCurrent) * 1000, short: s.short,
        dead: here.filter((p) => s.parts[p.id]?.burnt || (p.role === "fusible" && !o?.blowFuses && Math.abs(s.parts[p.id]?.current ?? 0) > (p.rating ?? 0.5))).map((p) => p.id),
        hot: here.filter((p) => p.kind === "resistor" && !p.role && s.parts[p.id]?.overloaded).map((p) => p.id),
        aops: Object.fromEntries(here.filter((p) => p.kind === "opamp").flatMap((p) => {
          const q = opPins(p);
          return [[p.id, s.volts[stripOf(q.out)] ?? 0], ...(q.b ? [[`${p.id}:B`, s.volts[stripOf(q.b.out)] ?? 0]] : [])];
        })),
      };
    },
    count: (n) => alive.filter((p) => isNeed(p, n)).length,
    fuses: alive.filter((p) => p.role === "fusible").length,
    bareCoils: (envs) => alive.filter((p) => p.kind === "relay").filter((k) => {
      const q = relayPins(k), ends = [net(q.c1), net(q.c2)];
      const diodes = alive.filter((d) => d.kind === "diode" && !d.zener && ends.includes(net(d.a)) && ends.includes(net(d.b)) && net(d.a) !== net(d.b));
      return !diodes.some((d) => envs.every((e) => Math.abs(run(e).parts[d.id]?.current ?? 0) < 0.001));
    }).map((k) => k.id),
    name: (id) => { const p = board.parts.find((x) => x.id === id); return p ? boardPartName(p) : id; },
    dyn: (d) => mesurer({ ...board, parts: alive }, d),
  };
}
