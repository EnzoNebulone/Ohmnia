/**
 * Le mode versus : un sujet tiré au hasard, câblé en même temps par le joueur et par un bot.
 * Chaque sujet est un cahier des charges du même format que les challenges (correction par le comportement),
 * construit avec les seuls composants que le joueur a dans sa collection, et livré avec un corrigé :
 * c'est ce corrigé que le bot câble, pièce par pièce. Un sujet n'est retenu que si son corrigé passe la correction.
 */
import type { Look, Setup } from "@/content/boutique";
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
}

export type Famille = "feux" | "guirlande" | "alarme";
export const FAMILLES: Record<Famille, string> = { feux: "Signalisation", guirlande: "Guirlande économe", alarme: "Alarme de chaleur" };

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

function feux(r: Rand, u: Set<string>): Omit<Sujet, "seed" | "tray" | "bonus"> | null {
  const k = 3 + Math.floor(r() * 3);
  const colors = Array.from({ length: k }, () => pick(r, ["rouge", "jaune", "vert", "blanc"] as LedColor[]));
  const range = pick(r, [[6, 14], [8, 16], [10, 20], [5, 12]] as [number, number][]);
  const piles = r() < 0.5;
  const envs = piles ? PILES : NEUVE;
  const volts = envs.map((e) => e.volts ?? 9);
  const fuse = u.has("fusible") && r() < 0.6;
  const buzzer = u.has("buzzer") && r() < 0.5;
  const p = alim(new Plaque("b"), fuse);
  for (const [i, c] of colors.entries()) {
    const ohms = resistorFor([c], range, volts);
    if (!ohms) return null;
    const col = 4 + i * 4;
    p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
  }
  if (buzzer) p.add({ kind: "resistor", role: "buzzer" }, "B+", "L30").wire("L30", "B-", "#222");
  const solution = p.board();
  const maxMA = budget(solution, envs, 1.25);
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
    size: { parts: solution.parts.filter((x) => x.kind !== "wire").length, wires: solution.parts.filter((x) => x.kind === "wire").length },
    tips: ["Une branche par LED : une résistance depuis le rail +, la LED, puis le rail −.", "Calcule R = (U − seuil) / I, et vérifie la plage avec chaque pile."],
    xpPerStar: 0,
  };
  return { famille: "feux", challenge, solution };
}

function guirlande(r: Rand, u: Set<string>): Omit<Sujet, "seed" | "tray" | "bonus"> | null {
  const pal = (["rouge", "jaune", "vert"] as LedColor[]).sort(() => r() - 0.5).slice(0, 2 + Math.floor(r() * 2));
  const range: [number, number] = [5, 20];
  const fuse = u.has("fusible") && r() < 0.5;
  const p = alim(new Plaque("b"), fuse);
  const colors: LedColor[] = [];
  for (const [i, c] of pal.entries()) {
    const ohms = resistorFor([c, c], range, [9.6, 7.5]);
    if (!ohms) return null;
    const col = 4 + i * 5;
    p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).led(c, `L${col + 1}`, `L${col + 2}`).wire(`L${col + 2}`, "B-", "#222");
    colors.push(c, c);
  }
  const star = resistorFor(["blanc"], range, [9.6, 7.5]);
  if (!star) return null;
  p.r(star, "B+", "L22").led("blanc", "L22", "L23").wire("L23", "B-", "#222");
  colors.push("blanc");
  const solution = p.board();
  const maxMA = budget(solution, PILES, 1.12);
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
    size: { parts: solution.parts.filter((x) => x.kind !== "wire").length, wires: solution.parts.filter((x) => x.kind === "wire").length },
    tips: ["Deux LED de même couleur en série partagent un seul courant.", "Calcule R avec la somme des seuils, et vérifie les deux piles."],
    xpPerStar: 0,
  };
  return { famille: "guirlande", challenge, solution };
}

/** L'alarme de chaleur : thermistance, relais et diodes, sans transistor (le modèle du challenge du local radio). */
function alarme(r: Rand): Omit<Sujet, "seed" | "tray" | "bonus"> | null {
  const reds = 2 + Math.floor(r() * 2);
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
  const maxMA = budget(solution, FROID_CHAUD, 1.25);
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
    size: { parts: solution.parts.filter((x) => x.kind !== "wire").length, wires: solution.parts.filter((x) => x.kind === "wire").length },
    tips: ["Une CTN de 100 Ω en série avec la bobine : le relais ne colle qu'à chaud.", "Le contact du relais donne la masse au gyrophare et au buzzer ; une diode tire le vert vers ce retour."],
    xpPerStar: 0,
  };
  return { famille: "alarme", challenge, solution };
}

/** Les familles jouables avec les cartes du joueur. */
export function famillesOf(u: Set<string>): Famille[] {
  if (!canPlay(u)) return [];
  const out: Famille[] = ["feux", "guirlande"];
  if (["ctn", "relais", "diode", "buzzer", "fusible"].every((k) => u.has(k))) out.push("alarme");
  return out;
}

/** Tire un sujet. Seul un sujet dont le corrigé passe toute la correction est retenu. */
export function genererSujet(unlocked: Set<string>, seed: number, famille?: Famille): Sujet | null {
  const fams = famillesOf(unlocked);
  if (!fams.length) return null;
  const r = rngOf(seed);
  for (let k = 0; k < 40; k++) {
    const f = famille && fams.includes(famille) ? famille : pick(r, fams);
    const s = f === "feux" ? feux(r, unlocked) : f === "guirlande" ? guirlande(r, unlocked) : alarme(r);
    if (!s) continue;
    const checks = gradeChallenge(s.challenge, boardRig(s.solution));
    if (checks.some((c) => !c.ok)) continue;
    return { ...s, seed, tray: trayOf(unlocked), bonus: f === "alarme" ? 1.6 : f === "guirlande" ? 1.2 : 1 };
  }
  return null;
}

// ——— Le bot ———

export type BotId = "apprenti" | "technicien" | "expert";
/** Les bots s'habillent dans le catalogue de la boutique. */
export type { Look, Setup };
export interface Bot { id: BotId; nom: string; titre: string; desc: string; /** Secondes par pièce, en moyenne. */ perPart: number; mistake: number; prime: number; look: Partial<Look>; setup: Setup; /** Son palmarès, exposé sur le mur derrière lui : niveaux certifiés, badges, étoiles. */ palmares: { certs: number; badges: number; etoiles: number } }
/** L'apparence d'un personnage (à personnaliser plus tard). */

export const BOTS: Bot[] = [
  { id: "apprenti", nom: "Lucas", titre: "Apprenti", desc: "Prend son temps et se trompe parfois de résistance.", perPart: 15, mistake: 0.14, prime: 60, look: { peau: "peau-3", cheveux: "cheveux-brun", coupe: "coupe-boucles", haut: "haut-sweat-vert", tete: "tete-aucun", yeux: "yeux-aucun", visage: "visage-aucun", cou: "cou-aucun", pantalon: "pantalon-cargo-kaki", ceinture: "ceinture-toile-jaune", chaussures: "chaussures-basket-blanche", expression: "expression-grand", marque: "marque-rousseur", dos: "dos-sac-noir", poitrine: "poitrine-stylos" }, setup: { plaque: "plaque-blanche", tapis: "tapis-vert", table: "table-clair" }, palmares: { certs: 1, badges: 14, etoiles: 160 } },
  { id: "technicien", nom: "Inès", titre: "Technicienne", desc: "Méthodique, rarement prise en défaut.", perPart: 9.5, mistake: 0.07, prime: 120, look: { forme: { silhouette: -0.85, "taille-fine": -0.3, levres: 0.3, "yeux-taille": 0.2, taille: -0.4 }, peau: "peau-5", cheveux: "cheveux-noir", coupe: "coupe-chignon", haut: "haut-blouse", tete: "tete-aucun", yeux: "yeux-protection", visage: "visage-aucun", cou: "cou-aucun", pantalon: "pantalon-chino-beige", ceinture: "ceinture-marron", chaussures: "chaussures-securite", regard: "regard-vert", expression: "expression-concentre", mains: "mains-nitrile", poignet: "poignet-antistatique", poitrine: "poitrine-porte-badge", oreilles: "oreilles-clou-or" }, setup: { plaque: "plaque-noire", tapis: "tapis-gris", table: "table-metal" }, palmares: { certs: 2, badges: 38, etoiles: 470 } },
  { id: "expert", nom: "Marc", titre: "Expert", desc: "Câble sans regarder. Il faut être rapide et juste.", perPart: 6, mistake: 0.03, prime: 220, look: { forme: { silhouette: 0.7, corpulence: 0.35, machoire: 0.5, "nez-taille": 0.4, taille: 0.5 }, peau: "peau-2", cheveux: "cheveux-gris", coupe: "coupe-courte", haut: "haut-tshirt-noir", tete: "tete-casquette-jaune", yeux: "yeux-aucun", visage: "visage-barbe", cou: "cou-aucun", pantalon: "pantalon-travail-noir", ceinture: "ceinture-porte-outils", chaussures: "chaussures-montante", expression: "expression-coin", mains: "mains-travail", poignet: "poignet-montre", poitrine: "poitrine-habilitation", oreilles: "oreilles-crayon" }, setup: { plaque: "plaque-jaune", tapis: "tapis-chantier", table: "table-laque" }, palmares: { certs: 4, badges: 70, etoiles: 980 } },
];
export const botOf = (id: string) => BOTS.find((b) => b.id === id) ?? BOTS[0];

/** Une étape du bot : à l'instant t (secondes), il pose ou retire une pièce, ou il fait autre chose. */
export type Step =
  | { t: number; kind: "add"; part: Part }
  | { t: number; kind: "remove"; id: string }
  | { t: number; kind: "power" }
  | { t: number; kind: "done" };

/** Le plan du bot : le corrigé pièce par pièce, avec ses hésitations et ses erreurs (une mauvaise résistance, retirée ensuite). */
export function botPlan(s: Sujet, bot: Bot, seed: number): Step[] {
  const r = rngOf(seed ^ 0x9e3779b9);
  const steps: Step[] = [];
  let t = 2.5;
  for (const p of s.solution.parts) {
    const base = p.kind === "wire" ? bot.perPart * 0.6 : bot.perPart;
    t += base * (0.65 + r() * 0.7);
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
    else done = true;
  }
  return { parts, power, done, next };
}

/** La prime d'une victoire, en crédits. */
export const primeOf = (s: Sujet, bot: Bot) => Math.round((bot.prime * s.bonus) / 5) * 5;
