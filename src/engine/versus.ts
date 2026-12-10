/**
 * Le mode versus : un sujet tiré au hasard, câblé en même temps par le joueur et par un bot.
 * Chaque sujet est un cahier des charges du même format que les challenges (correction par le comportement),
 * construit avec les seuls composants que le joueur a dans sa collection, et livré avec un corrigé :
 * c'est ce corrigé que le bot câble, pièce par pièce. Un sujet n'est retenu que si son corrigé passe la correction.
 * v4.40 : la difficulté d (0 à 1, liée au rang classé) règle la taille du sujet, l'exigence du cahier des charges,
 * les familles tirées, et la vitesse du bot. Le bot n'est plus choisi : il est généré (nom, tenue, poste, rang).
 */
import { itemsOf, SLOTS_PERSO, SLOTS_POSTE, type Item, type Look, type Rarete, type Setup } from "@/content/boutique";
import FORMES_JSON from "@/components/etabli/perso/formes.json";
import { difficulte, rangOf } from "@/lib/rang";
import { boardRig, gradeChallenge, type Challenge, type Env, type OutKey } from "./challenge";
import { LEDS, type LedColor } from "./leds";
import { Plaque } from "./plaque";
import type { Board, Part } from "./breadboard";

export type Rand = () => number;

/** Un générateur pseudo-aléatoire reproductible (mulberry32). */
export function rngOf(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(r: Rand, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

/** Le bac du versus : toutes les résistances utiles, et des leurres. */
export const VS_RESISTORS = [22, 33, 47, 100, 150, 220, 330, 470, 560, 680, 820, 1000, 1500, 2200, 4700, 10000];

export interface Tray {
  resistors: number[]; leds: LedColor[]; diodes?: boolean; zeners?: number[]; extras?: string[];
}

/** Le bac, d'après les cartes de la collection. */
export function trayOf(unlocked: Set<string>): Tray {
  const extras: string[] = [];
  if (unlocked.has("ctn")) extras.push("ctn:100", "ctn:10000");
  if (unlocked.has("fusible")) extras.push("fusible:0.5");
  if (unlocked.has("buzzer")) extras.push("buzzer");
  if (unlocked.has("relais")) extras.push("relais:5", "relais:9");
  if (unlocked.has("pot")) extras.push("pot:10000");
  if (unlocked.has("ldr")) extras.push("ldr");
  return {
    resistors: unlocked.has("resistance") ? VS_RESISTORS : [],
    leds: unlocked.has("led") ? ["rouge", "jaune", "vert", "blanc"] : [],
    diodes: unlocked.has("diode") || undefined,
    zeners: unlocked.has("zener") ? [3.3, 4.7, 6.2] : undefined,
    extras: extras.length ? extras : undefined,
  };
}

/** Il faut au moins la pile, des résistances et des LED pour jouer. */
export const VS_MIN = ["resistance", "led"] as const;
export const canPlay = (unlocked: Set<string>) => VS_MIN.every((k) => unlocked.has(k));

export interface Sujet {
  seed: number;
  famille: Famille;
  challenge: Challenge;
  /** Le corrigé, que le bot câble dans cet ordre. */
  solution: Board;
  tray: Tray;
  /** Multiplicateur de prime selon la difficulté du sujet. */
  bonus: number;
  /** L'épreuve (v4.41) : câblage par défaut ; voir engine/epreuves.ts. */
  epreuve?: Epreuve;
  /** La plaque posée sur la table au départ (dépannage, mesure, optimisation). */
  start?: Part[];
  /** Mesure : les relevés demandés. */
  taches?: Tache[];
  /** Optimisation : nombre maximal de composants (hors fils). */
  maxParts?: number;
}

export type Epreuve = "cablage" | "depannage" | "mesure" | "optimisation";
/** Un relevé demandé : où poser les sondes, sur quel calibre, et la valeur attendue (V, mA ou Ω). */
export interface Tache { mode: "V" | "A" | "ohm"; texte: string; /** Les deux bandes sous les sondes (V, Ω) ; vide pour l'ampèremètre. */ strips: string[]; attendu: number }

export type Famille = "feux" | "guirlande" | "pupitre" | "alarme";
export const FAMILLES: Record<Famille, string> = { feux: "Signalisation", guirlande: "Guirlande économe", pupitre: "Pupitre de régie", alarme: "Alarme de chaleur" };
type Gen = Omit<Sujet, "seed" | "tray" | "bonus">;

const PILES: Env[] = [{ hot: false, dark: false, volts: 9.6 }, { hot: false, dark: false, volts: 7.5 }];
const NEUVE: Env[] = [{ hot: false, dark: false }];
const FROID_CHAUD: Env[] = [{ hot: false, dark: false }, { hot: true, dark: false }];

const VF = (c: LedColor) => LEDS[c].forwardVolts;
/** Courant d'une branche de n LED et d'une résistance, en mA. */
const branchMA = (v: number, leds: LedColor[], r: number) => Math.max(0, (v - leds.reduce((s, c) => s + VF(c), 0)) / (r + 2 * leds.length)) * 1000;
/** La plus petite résistance du bac qui tient la plage dans toutes les situations. */
function resistorFor(leds: LedColor[], range: [number, number], volts: number[]): number | null {
  const ok = VS_RESISTORS.filter((r) => volts.every((v) => { const i = branchMA(v, leds, r); return i >= range[0] + 0.5 && i <= range[1] - 0.5; }));
  return ok.length ? ok[Math.floor(ok.length / 2)] : null;
}

const CLIENTS = ["Gare de Saint-Aubin", "Atelier de la rue des Forges", "Musée des transmissions", "Club de modélisme ferroviaire", "Théâtre municipal", "Port de plaisance", "Ferme des Quatre Vents", "Radio-club de la vallée"];
const COLOR_NAME: Record<LedColor, [string, string]> = { rouge: ["LED rouge", "LED rouges"], jaune: ["LED jaune", "LED jaunes"], vert: ["LED verte", "LED vertes"], bleu: ["LED bleue", "LED bleues"], blanc: ["LED blanche", "LED blanches"] };
const plural = (n: number, c: LedColor) => `${n} ${COLOR_NAME[c][n > 1 ? 1 : 0]}`;
const fV = (v: number) => `${v.toLocaleString("fr-FR")} V`;

/** Alimentation : le T+ va au rail B+ par un fusible (ou un fil), et le T− au B−. */
function alim(p: Plaque, fuse: boolean) {
  if (fuse) p.add({ kind: "resistor", role: "fusible", rating: 0.5 }, "T+", "H1").wire("H1", "B+", "#d33");
  else p.wire("T+", "B+", "#d33");
  return p.wire("T-", "B-", "#222");
}

function outputsOf(colors: LedColor[], buzzer: boolean): Challenge["outputs"] {
  const counts = new Map<LedColor, number>();
  for (const c of colors) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [
    ...[...counts].map(([c, n]) => ({ key: `led:${c}` as OutKey, count: n, name: COLOR_NAME[c][n > 1 ? 1 : 0] })),
    ...(buzzer ? [{ key: "buzzer" as OutKey, count: 1, name: "buzzer" }] : []),
  ];
}

/** Courant maximal tiré par le corrigé, arrondi au-dessus avec un peu de marge. */
function budget(board: Board, envs: Env[], margin: number) {
  const rig = boardRig(board);
  const max = Math.max(...envs.map((e) => rig.observe(e).sourceMA));
  return Math.ceil((max * margin) / 5) * 5;
}

/** Plages de courant : larges quand la pile varie (il faut tenir les deux), étroites à pile neuve. */
const RANGES_PILES: [number, number][] = [[6, 14], [8, 16], [10, 20], [5, 12], [7, 15]];
const RANGES_SERRES: [number, number][] = [[8, 12], [10, 14], [12, 16], [6, 10], [9, 13], [14, 18]];
const sizeOf = (b: Board) => ({ parts: b.parts.filter((x) => x.kind !== "wire").length, wires: b.parts.filter((x) => x.kind === "wire").length });

function feux(r: Rand, u: Set<string>, d: number): Gen | null {
  const k = Math.min(8, 3 + Math.floor(d * 4 + r() * 2));
  const colors = Array.from({ length: k }, () => pick(r, ["rouge", "jaune", "vert", "blanc"] as LedColor[]));
  const piles = r() < 0.3 + 0.5 * d;
  const range = pick(r, piles || r() > d ? RANGES_PILES : RANGES_SERRES);
  const envs = piles ? PILES : NEUVE;
  const volts = envs.map((e) => e.volts ?? 9);
  const fuse = u.has("fusible") && (d > 0.4 || r() < 0.5);
  const buzzer = u.has("buzzer") && r() < 0.3 + 0.5 * d;
  const p = alim(new Plaque("b"), fuse);
  for (const [i, c] of colors.entries()) {
    const ohms = resistorFor([c], range, volts);
    if (!ohms) return null;
    const col = 3 + i * 4;
    p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
  }
  if (buzzer) p.add({ kind: "resistor", role: "buzzer" }, "B+", "L37").wire("L37", "B-", "#222");
  const solution = p.board();
  const maxMA = budget(solution, envs, 1.25 - 0.15 * d);
  const client = pick(r, CLIENTS);
  const list = [...new Set(colors)].map((c) => plural(colors.filter((x) => x === c).length, c)).join(", ");
  const challenge: Challenge = {
    id: "vs", level: 1, title: "Le tableau de signalisation", client,
    pitch: "Un voyant par fonction, chacun sur sa branche.",
    story: `${client} veut un tableau de voyants sur pile : ${list}${buzzer ? ", et un buzzer d'appel" : ""}. Chaque voyant doit rester allumé même si un autre grille.`,
    specs: [
      `${list}, toutes allumées${buzzer ? ", et le buzzer qui sonne" : ""}.`,
      `Chaque LED a sa propre branche : en retirer une n'éteint pas les autres.`,
      `Chaque LED reçoit entre ${range[0]} et ${range[1]} mA${piles ? `, avec la pile neuve (${fV(9.6)}) comme avec la pile usée (${fV(7.5)})` : ""}.`,
      ...(fuse ? ["Tout le courant de la pile passe par un fusible."] : []),
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: outputsOf(colors, buzzer),
    envs, want: () => Object.fromEntries(outputsOf(colors, buzzer).map((o) => [o.key, true])),
    led: range, maxMA, fuse, independent: [...new Set(colors)].map((c) => `led:${c}` as OutKey), needs: fuse ? { fusible: 1 } : undefined,
    size: sizeOf(solution),
    tips: ["Une branche par LED : une résistance depuis le rail +, la LED, puis le rail −.", "Calcule R = (U − seuil) / I, et vérifie la plage avec chaque pile."],
    xpPerStar: 0,
  };
  return { famille: "feux", challenge, solution };
}

function guirlande(r: Rand, u: Set<string>, d: number): Gen | null {
  const pal = (["rouge", "jaune", "vert"] as LedColor[]).sort(() => r() - 0.5).slice(0, 2 + Math.floor(r() * 2));
  // Plus haut dans le classement : des LED par trois, et parfois deux bandeaux de la même couleur.
  const n = d > 0.5 && r() < 0.35 + 0.4 * d ? 3 : 2;
  const twice = d > 0.6 && r() < d ? pal[0] : null;
  const range: [number, number] = [5, 20];
  const fuse = u.has("fusible") && (d > 0.5 || r() < 0.5);
  const p = alim(new Plaque("b"), fuse);
  const colors: LedColor[] = [];
  let col = 3;
  for (const c of twice ? [...pal, twice] : pal) {
    // Trois LED en série ne tiennent pas toujours la pile usée : on retombe alors sur deux.
    let m = n, ohms = resistorFor(Array.from({ length: m }, () => c), range, [9.6, 7.5]);
    if (!ohms && m === 3) { m = 2; ohms = resistorFor([c, c], range, [9.6, 7.5]); }
    if (!ohms) return null;
    p.r(ohms, "B+", `L${col}`);
    for (let k = 0; k < m; k++) p.led(c, `L${col + k}`, `L${col + k + 1}`);
    p.wire(`L${col + m}`, "B-", "#222");
    colors.push(...Array.from({ length: m }, () => c));
    col += m + 2;
  }
  const star = resistorFor(["blanc"], range, [9.6, 7.5]);
  if (!star || col + 1 > 39) return null;
  p.r(star, "B+", `L${col}`).led("blanc", `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
  colors.push("blanc");
  const solution = p.board();
  const maxMA = budget(solution, PILES, 1.12 - 0.06 * d);
  const client = pick(r, CLIENTS);
  const list = [...new Set(colors)].map((c) => plural(colors.filter((x) => x === c).length, c)).join(", ");
  const challenge: Challenge = {
    id: "vs", level: 1, title: "La guirlande économe", client,
    pitch: "Plus de lumière que de courant : il faut des LED en série.",
    story: `${client} veut une guirlande sur pile : ${list} (l'étoile). Le budget de courant est serré : chaque LED sur sa résistance ne tiendrait pas.`,
    specs: [
      `${list}, toutes allumées.`,
      `Chaque LED reçoit entre 5 et 20 mA, avec la pile neuve (${fV(9.6)}) comme avec la pile usée (${fV(7.5)}).`,
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
      ...(fuse ? ["Tout le courant de la pile passe par un fusible."] : []),
    ],
    outputs: outputsOf(colors, false),
    envs: PILES, want: () => Object.fromEntries(outputsOf(colors, false).map((o) => [o.key, true])),
    led: range, maxMA, fuse, needs: fuse ? { fusible: 1 } : undefined,
    size: sizeOf(solution),
    tips: ["Des LED de même couleur en série partagent un seul courant.", "Calcule R avec la somme des seuils, et vérifie les deux piles."],
    xpPerStar: 0,
  };
  return { famille: "guirlande", challenge, solution };
}

/**
 * Le pupitre de régie (rangs moyens et hauts) : des voyants indépendants, chacun sur sa branche, et des bandeaux
 * de LED en série, sur la même pile, avec un budget serré. Les couleurs des voyants et des bandeaux sont distinctes.
 */
function pupitre(r: Rand, u: Set<string>, d: number): Gen | null {
  const all = (["rouge", "jaune", "vert", "blanc"] as LedColor[]).sort(() => r() - 0.5);
  const nv = 1 + Math.floor(r() * 2);
  const voyants = all.slice(0, nv);
  const bandeaux = all.slice(nv, nv + 1 + Math.floor(r() * 2)).filter((c) => c !== "blanc");
  if (!bandeaux.length) return null;
  const piles = r() < 0.4 + 0.5 * d;
  const envs = piles ? PILES : NEUVE;
  const volts = envs.map((e) => e.volts ?? 9);
  const range = pick(r, piles ? RANGES_PILES : RANGES_SERRES);
  const band: [number, number] = [5, 20];
  const fuse = u.has("fusible");
  const buzzer = u.has("buzzer") && r() < 0.5;
  const p = alim(new Plaque("b"), fuse);
  const colors: LedColor[] = [];
  let col = 3;
  for (const c of voyants) {
    const count = 1 + Math.floor(r() * (1 + d * 2));
    const ohms = resistorFor([c], range, volts);
    if (!ohms) return null;
    for (let k = 0; k < count; k++) {
      p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
      colors.push(c);
      col += 3;
    }
  }
  for (const c of bandeaux) {
    const chain: LedColor[] = [c, c];
    const ohms = resistorFor(chain, band, volts);
    if (!ohms) return null;
    p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).led(c, `L${col + 1}`, `L${col + 2}`).wire(`L${col + 2}`, "B-", "#222");
    colors.push(c, c);
    col += 4;
  }
  if (buzzer) { p.add({ kind: "resistor", role: "buzzer" }, "B+", `L${col}`).wire(`L${col}`, "B-", "#222"); col += 2; }
  if (col > 40) return null;
  const solution = p.board();
  const maxMA = budget(solution, envs, 1.14 - 0.06 * d);
  const client = pick(r, CLIENTS);
  const count = (cs: LedColor[]) => cs.map((c) => plural(colors.filter((x) => x === c).length, c)).join(", ");
  const challenge: Challenge = {
    id: "vs", level: 1, title: "Le pupitre de régie", client,
    pitch: "Des voyants qui ne dépendent de personne, des bandeaux qui économisent.",
    story: `${client} veut un pupitre sur pile : des voyants (${count(voyants)}), chacun indépendant, et des bandeaux lumineux (${count(bandeaux)}) montés en série pour tenir le budget${buzzer ? ", plus un buzzer d'appel" : ""}.`,
    specs: [
      `Voyants : ${count(voyants)}. Chacun a sa propre branche : en retirer un n'éteint pas les autres.`,
      `Voyants : entre ${range[0]} et ${range[1]} mA chacun${piles ? `, avec la pile neuve (${fV(9.6)}) comme avec la pile usée (${fV(7.5)})` : ""}.`,
      `Bandeaux : ${count(bandeaux)}, par deux en série, entre 5 et 20 mA.`,
      ...(buzzer ? ["Le buzzer sonne."] : []),
      ...(fuse ? ["Tout le courant de la pile passe par un fusible."] : []),
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: outputsOf(colors, buzzer),
    envs, want: () => Object.fromEntries(outputsOf(colors, buzzer).map((o) => [o.key, true])),
    led: band, ledBy: Object.fromEntries(voyants.map((c) => [c, range])), maxMA, fuse,
    independent: voyants.map((c) => `led:${c}` as OutKey), needs: fuse ? { fusible: 1 } : undefined,
    size: sizeOf(solution),
    tips: ["Voyants : une résistance et une LED par branche.", "Bandeaux : deux LED en série sur une seule résistance, calculée avec la somme des seuils."],
    xpPerStar: 0,
  };
  return { famille: "pupitre", challenge, solution };
}

/** L'alarme de chaleur : thermistance, relais et diodes, sans transistor (le modèle du challenge du local radio). */
function alarme(r: Rand, d: number): Gen | null {
  const reds = Math.min(4, 2 + Math.floor(r() * 2 + d * 1.5));
  const p = alim(new Plaque("b"), true).relay(20, 9)
    .add({ kind: "resistor", role: "ctn", ohms: 100 }, "B+", "H20").wire("L20", "B-", "#222")
    .add({ kind: "diode" }, "L20", "H20")
    .wire("H23", "B-", "#222")
    .r(560, "B+", "L3").led("jaune", "L3", "B-")
    .r(560, "B+", "L5").led("vert", "L5", "B-").add({ kind: "diode" }, "L5", "L23")
    .wire("L23", "L26").wire("L26", "L27");
  // Le retour commun (contact travail du relais, L23) : le gyrophare et le buzzer n'ont la masse que quand il colle.
  for (let i = 0; i < reds; i++) { const c = 8 + i * 3; p.r(560, "B+", `L${c}`).led("rouge", `L${c}`, i < 2 ? "L26" : "L27"); }
  p.add({ kind: "resistor", role: "buzzer" }, "B+", "L27");
  const solution = p.board();
  const maxMA = budget(solution, FROID_CHAUD, 1.25 - 0.12 * d);
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: "L'alarme de chaleur", client,
    pitch: "La thermistance décide, le relais exécute.",
    story: `${client} veut une alarme de chaleur autonome, sans transistor : un voyant de marche, un voyant « tout va bien », et un gyrophare de ${reds} LED rouges avec un buzzer quand il fait chaud.`,
    specs: [
      "Un voyant jaune toujours allumé.",
      `À 25 °C : le voyant vert allumé, le gyrophare (${reds} LED rouges) éteint et le buzzer muet.`,
      "À 60 °C : le vert s'éteint, le gyrophare s'allume et le buzzer sonne.",
      "Chaque LED allumée reçoit entre 5 et 20 mA.",
      "Tout le courant passe par un fusible ; la bobine du relais a sa diode de roue libre.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: "led:jaune", count: 1, name: "LED jaune" }, { key: "led:vert", count: 1, name: "LED verte" }, { key: "led:rouge", count: reds, name: "LED rouges" }, { key: "buzzer", count: 1, name: "buzzer" }],
    envs: FROID_CHAUD,
    want: (e) => ({ "led:jaune": true, "led:vert": !e.hot, "led:rouge": e.hot, buzzer: e.hot }),
    led: [5, 20], maxMA, fuse: true, flyback: true, needs: { relais: 1, ctn: 1 },
    size: sizeOf(solution),
    tips: ["Une CTN de 100 Ω en série avec la bobine : le relais ne colle qu'à chaud.", "Le contact du relais donne la masse au gyrophare et au buzzer ; une diode tire le vert vers ce retour."],
    xpPerStar: 0,
  };
  return { famille: "alarme", challenge, solution };
}

/** Les familles jouables avec les cartes du joueur, et leur poids selon la difficulté. */
export function famillesOf(u: Set<string>, d = 0): Famille[] {
  return Object.keys(poidsOf(u, d)) as Famille[];
}
function poidsOf(u: Set<string>, d: number): Partial<Record<Famille, number>> {
  if (!canPlay(u)) return {};
  const w: Partial<Record<Famille, number>> = { feux: 1.1 - 0.7 * Math.min(1, d), guirlande: 0.6 };
  if (d >= 0.3) w.pupitre = 0.3 + Math.min(1, d);
  if (["ctn", "relais", "diode", "buzzer", "fusible"].every((k) => u.has(k))) w.alarme = 0.2 + Math.min(1, d);
  return w;
}
const BONUS: Record<Famille, number> = { feux: 1, guirlande: 1.2, pupitre: 1.4, alarme: 1.6 };

/** La signature d'un sujet : deux sujets de même signature demandent exactement le même montage. */
export function signature(s: Pick<Sujet, "famille" | "challenge">): string {
  const txt = `${s.famille}|${s.challenge.specs.join("|")}`;
  let h = 5381;
  for (let i = 0; i < txt.length; i++) h = (Math.imul(h, 33) ^ txt.charCodeAt(i)) >>> 0;
  return `${s.famille[0]}${h.toString(36)}`;
}

export interface SujetOpts {
  famille?: Famille;
  /** La difficulté, de 0 (Cuivre) à 1 (Légende). */
  diff?: number;
  /** Signatures à éviter (sujets déjà joués). */
  avoid?: Iterable<string>;
}

/** Tire un sujet. Seul un sujet dont le corrigé passe toute la correction est retenu, et jamais un sujet déjà vu si on peut l'éviter. */
export function genererSujet(unlocked: Set<string>, seed: number, opts: SujetOpts | Famille = {}): Sujet | null {
  const o: SujetOpts = typeof opts === "string" ? { famille: opts } : opts;
  const d = Math.min(1, Math.max(0, o.diff ?? 0));
  const poids = poidsOf(unlocked, d);
  const fams = Object.keys(poids) as Famille[];
  if (!fams.length) return null;
  const avoid = new Set(o.avoid ?? []);
  const r = rngOf(seed);
  const total = fams.reduce((s, f) => s + poids[f]!, 0);
  const tirer = (): Famille => {
    if (o.famille && fams.includes(o.famille)) return o.famille;
    let x = r() * total;
    for (const f of fams) { x -= poids[f]!; if (x < 0) return f; }
    return fams[0];
  };
  let repli: Sujet | null = null;
  for (let k = 0; k < 80; k++) {
    const f = tirer();
    const s = f === "feux" ? feux(r, unlocked, d) : f === "guirlande" ? guirlande(r, unlocked, d) : f === "pupitre" ? pupitre(r, unlocked, d) : alarme(r, d);
    if (!s) continue;
    const checks = gradeChallenge(s.challenge, boardRig(s.solution));
    if (checks.some((c) => !c.ok)) continue;
    const sujet = { ...s, seed, tray: trayOf(unlocked), bonus: Math.round(BONUS[f] * (1 + d) * 100) / 100 };
    if (!avoid.has(signature(sujet))) return sujet;
    repli ??= sujet;
  }
  return repli;
}

// ——— Le bot ———

/** Les bots s'habillent dans le catalogue de la boutique. */
export type { Look, Setup };
export interface Bot {
  id: string; nom: string;
  /** Son rang affiché (« Or II »). */
  titre: string;
  /** Ses points de classement. */
  points: number;
  /** Secondes par pièce, en moyenne. */ perPart: number; mistake: number; prime: number; look: Partial<Look>; setup: Setup;
  /** Son palmarès, exposé sur le mur derrière lui : niveaux certifiés, part des badges et des étoiles (0 à 1). */
  palmares: { certs: number; badges: number; etoiles: number };
}

const PRENOMS = [
  "Lucas", "Inès", "Marc", "Léa", "Hugo", "Chloé", "Nadia", "Yanis", "Camille", "Théo", "Sarah", "Malik", "Jade", "Bastien", "Lina", "Romain",
  "Zoé", "Karim", "Elsa", "Mathis", "Aïcha", "Victor", "Manon", "Samuel", "Nora", "Tom", "Leïla", "Julien", "Alice", "Rayan", "Clara", "Antoine",
  "Maëlle", "Idriss", "Pauline", "Gabin", "Salomé", "Kenzo", "Louise", "Adrien", "Yasmine", "Noé", "Margaux", "Enzo", "Agathe", "Sofiane", "Lison", "Jules",
];
const SURNOMS = ["Volt", "Ampère", "Diode", "Ohm", "Watt", "Farad", "Henry", "Tesla", "Joule", "Hertz", "Shunt", "Zener", "Relais", "Bornier", "Fusible", "Coulomb"];
const FORME_IDS: string[] = [...(FORMES_JSON as { formes: { id: string }[] }).formes.map((f) => f.id), "taille"];

/** Le poids d'un article selon sa rareté : plus le bot est haut classé, plus il porte du rare. */
function poidsRarete(x: Rarete, d: number) {
  return x === "commun" ? 1 : x === "rare" ? 0.25 + 0.6 * d : x === "epique" ? 0.06 + 0.5 * d : 0.01 + 0.35 * d * d;
}
function tirerArticle(r: Rand, xs: Item[], d: number): Item {
  const w = xs.map((x) => poidsRarete(x.rarete, d));
  let t = r() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < xs.length; i++) { t -= w[i]; if (t < 0) return xs[i]; }
  return xs[xs.length - 1];
}
/** Les accessoires restent souvent vides, et l'effet est réservé aux hauts rangs. */
const VIDE: Partial<Record<string, number>> = { tete: 0.55, yeux: 0.55, oreilles: 0.6, cou: 0.65, poitrine: 0.55, poignet: 0.5, dos: 0.65, mains: 0.6, marque: 0.6, visage: 0.45, aura: 0.97 };

/** Une tenue et une silhouette tirées au hasard dans le catalogue. */
export function lookAuHasard(r: Rand, d: number): Partial<Look> {
  const look: Partial<Look> = {};
  for (const { slot } of SLOTS_PERSO) {
    const xs = itemsOf(slot);
    const vide = xs.find((x) => x.id.endsWith("-aucun"));
    const pVide = slot === "aura" ? 1 - 0.35 * d * d : VIDE[slot] ?? 0;
    look[slot] = (vide && r() < pVide ? vide : tirerArticle(r, xs.filter((x) => x !== vide), d)).id;
  }
  const forme: Record<string, number> = {};
  for (const id of FORME_IDS) forme[id] = Math.round((r() * 2 - 1) * (id === "silhouette" ? 90 : 50)) / 100;
  look.forme = forme;
  return look;
}

/** Un adversaire généré : un nom, une tenue, un poste, un rang proche du tien, et la vitesse qui va avec. */
export function genererBot(seed: number, points: number): Bot {
  const r = rngOf(seed ^ 0x5bd1e995);
  const pts = Math.max(0, Math.round(points + (r() - 0.45) * 90));
  const d = difficulte(pts);
  const dc = Math.min(1, d);
  const rang = rangOf(pts);
  const prenom = pick(r, PRENOMS);
  const nom = r() < 0.35 + 0.4 * dc ? `${prenom} « ${pick(r, SURNOMS)} »` : prenom;
  const jitter = 0.92 + r() * 0.16;
  const perPart = Math.round((16 - 11 * dc - 4 * Math.max(0, d - 1)) * jitter * 10) / 10;
  const mistake = Math.round((0.16 - 0.14 * dc) * 1000) / 1000;
  const setup = Object.fromEntries(SLOTS_POSTE.map(({ slot }) => [slot, tirerArticle(r, itemsOf(slot), dc).id])) as unknown as Setup;
  return {
    id: `bot-${seed}`, nom, titre: rang.nom, points: pts, perPart, mistake,
    prime: Math.round((50 + 200 * d) / 5) * 5,
    look: lookAuHasard(r, dc), setup,
    palmares: { certs: Math.round(dc * 4 + r()), badges: Math.min(1, 0.15 + 0.8 * dc * (0.9 + r() * 0.2)), etoiles: Math.min(1, 0.1 + 0.85 * dc * (0.9 + r() * 0.2)) },
  };
}

/** Une étape du bot : à l'instant t (secondes), il pose ou retire une pièce, ou il fait autre chose. */
export type Step =
  | { t: number; kind: "add"; part: Part }
  | { t: number; kind: "remove"; id: string }
  | { t: number; kind: "power" }
  | { t: number; kind: "mesure" }
  | { t: number; kind: "done" };

/** Le plan du bot : la plaque de départ, puis le corrigé pièce par pièce (ou ses relevés), avec ses hésitations et ses erreurs. */
export function botPlan(s: Sujet, bot: Bot, seed: number): Step[] {
  const r = rngOf(seed ^ 0x9e3779b9);
  const start = s.start ?? [];
  // La plaque livrée est là dès le départ (t = 0, hors progression).
  const steps: Step[] = start.map((p) => ({ t: 0, kind: "add", part: p }));
  let t = 2.5;
  if (s.epreuve === "mesure") {
    for (let k = 0; k < (s.taches?.length ?? 0); k++) {
      t += bot.perPart * 2.4 * (0.7 + r() * 0.6);
      steps.push({ t, kind: "mesure" });
    }
    t += 2 + r() * 2;
    steps.push({ t, kind: "done" });
    return steps;
  }
  const keep = new Set(s.solution.parts.map((p) => p.id));
  const had = new Set(start.map((p) => p.id));
  // Dépannage : il cherche chaque panne avant de la réparer ; optimisation : il démonte d'abord.
  const search = s.epreuve === "depannage" ? 2.2 : 0.45;
  const removals = start.filter((p) => !keep.has(p.id));
  const adds = s.solution.parts.filter((p) => !had.has(p.id));
  for (const p of removals) {
    t += bot.perPart * search * (0.65 + r() * 0.7);
    steps.push({ t, kind: "remove", id: p.id });
    // Dépannage : la pièce corrigée suit tout de suite la pièce fautive.
    if (s.epreuve === "depannage") {
      const fix = adds.find((x) => x.id === p.id.replace(/f$/, ""));
      if (fix) { t += bot.perPart * (0.65 + r() * 0.7); steps.push({ t, kind: "add", part: fix }); adds.splice(adds.indexOf(fix), 1); }
    }
  }
  for (const p of adds) {
    const base = p.kind === "wire" ? bot.perPart * 0.6 : bot.perPart;
    t += base * (s.epreuve === "depannage" ? search : 1) * (0.65 + r() * 0.7);
    if (p.kind === "resistor" && !p.role && r() < bot.mistake) {
      const i = VS_RESISTORS.indexOf(p.ohms ?? 1000);
      const wrong = VS_RESISTORS[Math.min(VS_RESISTORS.length - 1, Math.max(0, i + (r() < 0.5 ? -3 : 3)))];
      const bad = { ...p, id: `${p.id}x`, ohms: wrong };
      steps.push({ t, kind: "add", part: bad });
      t += bot.perPart * 1.2;
      steps.push({ t, kind: "remove", id: bad.id });
      t += bot.perPart * 0.6;
    }
    steps.push({ t, kind: "add", part: p });
  }
  t += 2 + r() * 2;
  steps.push({ t, kind: "power" });
  t += 3 + r() * 2;
  steps.push({ t, kind: "done" });
  return steps;
}

/** Où en est le bot : actions faites sur actions prévues (la plaque de départ ne compte pas). */
export function botProgress(plan: Step[], t: number): { fait: number; total: number } {
  const acts = plan.filter((s) => s.t > 0 && (s.kind === "add" || s.kind === "remove" || s.kind === "mesure"));
  return { fait: acts.filter((s) => s.t <= t).length, total: acts.length };
}

/** La plaque du bot à l'instant t. */
export function botBoard(plan: Step[], t: number): { parts: Part[]; power: boolean; done: boolean; next: Part | null } {
  let parts: Part[] = [];
  let power = false, done = false;
  let next: Part | null = null;
  for (const s of plan) {
    if (s.t > t) { if (!next && s.kind === "add") next = s.part; continue; }
    if (s.kind === "add") parts = [...parts, s.part];
    else if (s.kind === "remove") parts = parts.filter((p) => p.id !== s.id);
    else if (s.kind === "power") power = true;
    else if (s.kind === "done") done = true;
  }
  return { parts, power, done, next };
}

/** La prime d'une victoire, en crédits. */
export const primeOf = (s: Sujet, bot: Bot) => Math.round((bot.prime * s.bonus) / 5) * 5;
