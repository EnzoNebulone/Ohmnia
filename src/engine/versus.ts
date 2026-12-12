/**
 * Le mode versus : un sujet tiré au hasard, câblé en même temps par le joueur et par un bot.
 * Chaque sujet est un cahier des charges (engine/challenge.ts, correction par le comportement),
 * construit avec les seuls composants que le joueur a dans sa collection, et livré avec un corrigé :
 * c'est ce corrigé que le bot câble, pièce par pièce. Un sujet n'est retenu que si son corrigé passe la correction.
 * v4.40 : la difficulté d (0 à 1, liée au rang classé) règle la taille du sujet, l'exigence du cahier des charges,
 * les familles tirées, et la vitesse du bot. Le bot n'est plus choisi : il est généré (nom, tenue, poste, rang).
 */
import { itemsOf, SLOTS_PERSO, SLOTS_POSTE, type Item, type Look, type Rarete, type Setup } from "@/content/boutique";
import FORMES_JSON from "@/components/etabli/perso/formes.json";
import { difficulte, rangOf } from "@/lib/rang";
import { boardRig, gradeChallenge, type Challenge, type DynCible } from "./challenge";
import type { LedColor } from "./leds";
import type { Board, Generator, Part, Q3, Q8 } from "./breadboard";
import { acquis, pick, rngOf, sait, VS_RESISTORS, type Famille, type Rand } from "./gabarits/outils";
import { GABARITS } from "./gabarits";

export { acquis, rngOf, sait, VS_RESISTORS, type Famille, type Rand };

export interface Tray {
  resistors: number[]; leds: LedColor[]; diodes?: boolean; zeners?: number[]; extras?: string[]; transistors?: Q3[];
  /** Condensateurs, en farads (électrolytiques dès 1 µF), et bobines, en henrys. */
  caps?: number[]; inductors?: number[];
  /** AOP en boîtier DIP-8 (v4.52), d'après les cartes du niveau 4. */
  opamps?: Q8[];
}

/** Le tiroir des condensateurs et des bobines du versus, leurres compris. */
export const VS_CAPS = [22e-9, 47e-9, 100e-9, 220e-9, 470e-9, 10e-6, 220e-6, 470e-6, 1000e-6];
export const VS_BOBINES = [1e-3, 10e-3, 100e-3];

/**
 * Le bac, d'après les cartes de la collection. Un sujet « signaux » (v4.46) a son propre bac : condensateurs,
 * bobines, écouteurs et haut-parleur, sans les pièces de commande qui n'y servent pas (la table resterait illisible).
 */
export function trayOf(unlocked: Set<string>, signaux = false): Tray {
  if (signaux) {
    const extras = [...(unlocked.has("ecouteur") ? ["ecouteur:2000", "ecouteur:32"] : []), ...(unlocked.has("hp8") ? ["ecouteur:8"] : []), ...(unlocked.has("inter") ? ["inter"] : [])];
    return {
      resistors: unlocked.has("resistance") ? VS_RESISTORS : [],
      leds: unlocked.has("led") ? ["rouge", "jaune", "vert", "blanc"] : [],
      diodes: unlocked.has("diode") || undefined,
      extras: extras.length ? extras : undefined,
      caps: unlocked.has("condensateur") ? VS_CAPS : undefined,
      inductors: unlocked.has("bobine") ? VS_BOBINES : undefined,
    };
  }
  const extras: string[] = [];
  if (unlocked.has("ctn")) extras.push("ctn:100", "ctn:10000");
  if (unlocked.has("fusible")) extras.push("fusible:0.5");
  if (unlocked.has("buzzer")) extras.push("buzzer");
  if (unlocked.has("relais")) extras.push("relais:5", "relais:9");
  if (unlocked.has("pot")) extras.push("pot:10000");
  if (unlocked.has("ldr")) extras.push("ldr");
  if (unlocked.has("inter")) extras.push("inter");
  if (unlocked.has("inverseur")) extras.push("inverseur");
  if (unlocked.has("lampe")) extras.push("lampe:6", "lampe:9");
  if (unlocked.has("moteur")) extras.push("moteur");
  if (unlocked.has("schottky")) extras.push("schottky");
  // v4.49 : les FET du niveau 3 (la carte 2N7000 met un MOSFET N au bac, BS250 un P, J113 un JFET).
  const FET_CARTES = { "2n7000": "nmos", bs250: "pmos", j113: "njfet", irlz44n: "irlz44n" } as const;
  const transistors: Q3[] = [
    ...(["bc547", "bc557", "bd139", "bd140"] as const).filter((q) => unlocked.has(q)),
    ...Object.entries(FET_CARTES).filter(([c]) => unlocked.has(c)).map(([, q]) => q),
  ];
  // v4.52 : les AOP du niveau 4 (le MCP6002 reste au bac comme leurre : il claque sur la pile 9 V).
  const opamps = (["lm358", "tl071", "ua741", "mcp6002"] as const).filter((q) => unlocked.has(q));
  return {
    transistors: transistors.length ? [...transistors] : undefined,
    resistors: unlocked.has("resistance") ? VS_RESISTORS : [],
    leds: unlocked.has("led") ? ["rouge", "jaune", "vert", "blanc"] : [],
    diodes: unlocked.has("diode") || undefined,
    zeners: unlocked.has("zener") ? [3.3, 4.7, 6.2] : undefined,
    extras: extras.length ? extras : undefined,
    opamps: opamps.length ? [...opamps] : undefined,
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
  /** Les leçons qui préparent ce sujet (celles du gabarit, et celles de la variante tirée). */
  lecons: string[];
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
  /** Générateur posé sur la table (GBF, transformateur), à la place de la pile ou sur une entrée. */
  gen?: Generator;
  /** Oscilloscope sur la table : il faut montrer le signal de cette pièce à l'écran. */
  scope?: { sur: DynCible; texte: string };
  /** Sabotage (v4.145) : les pièges possibles, celui que le bot a posé dans ta carte, et celui que tu poses dans la sienne. */
  pieges?: Piege[];
  subi?: Piege;
  contre?: Piege;
}

/** Un piège de sabotage : la pièce du corrigé visée, sa panne cachée, son nom pour l'écran et sa ruse (temps de recherche). */
export interface Piege { id: string; panne: import("./breadboard").PanneKind; nom: string; ruse: number; /** La panne fait rater la fiche (caché au joueur). */ casse: boolean }

export type Epreuve = "cablage" | "depannage" | "mesure" | "optimisation" | "sabotage";
/** Un relevé demandé : où poser les sondes, sur quel calibre, et la valeur attendue (V, mA ou Ω). */
export interface Tache { mode: "V" | "A" | "ohm"; texte: string; /** Les deux bandes sous les sondes (V, Ω) ; vide pour l'ampèremètre. */ strips: string[]; attendu: number }


/** Le nom de chaque famille de sujets, d'après le registre des gabarits. */
export const FAMILLES: Record<Famille, string> = Object.fromEntries(GABARITS.map((g) => [g.famille, g.nom]));

/** Les familles jouables avec les cartes du joueur, et leur poids selon la difficulté. */
export function famillesOf(u: Set<string>, d = 0): Famille[] {
  return Object.keys(poidsOf(u, d)) as Famille[];
}
function poidsOf(u: Set<string>, d: number): Partial<Record<Famille, number>> {
  if (!canPlay(u)) return {};
  const w: Partial<Record<Famille, number>> = {};
  for (const g of GABARITS) { const x = g.lecons.every((l) => sait(u, l)) ? g.poids(u, d) : 0; if (x > 0) w[g.famille] = x; }
  return w;
}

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
    const g = GABARITS.find((x) => x.famille === f)!;
    const s = g.gen(r, unlocked, d);
    if (!s || s.lecons?.some((l) => !sait(unlocked, l))) continue;
    const checks = gradeChallenge(s.challenge, boardRig(s.solution));
    if (checks.some((c) => !c.ok)) continue;
    // L'oscilloscope s'ajoute au cahier des charges (la fiche de l'établi le vérifie).
    if (s.scope) s.challenge = { ...s.challenge, specs: [...s.challenge.specs, s.scope.texte] };
    const sujet = { ...s, lecons: [...new Set([...g.lecons, ...(s.lecons ?? [])])], seed, tray: { ...trayOf(unlocked, !!g.signaux), ...g.bac?.(unlocked) }, bonus: Math.round(g.bonus * (1 + d) * 100) / 100 };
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
  if (s.epreuve === "sabotage") {
    // Le bot répare la carte que tu as piégée : il cherche d'autant plus longtemps que le piège est rusé et la carte grande.
    const pg = s.contre ?? s.pieges![0];
    const start = s.solution.parts.map((p) => (p.id === pg.id ? { ...p, id: `${p.id}f`, panne: pg.panne } : p));
    const steps: Step[] = start.map((p) => ({ t: 0, kind: "add", part: p }));
    const n = s.solution.parts.filter((p) => p.kind !== "wire").length;
    let t = 2.5 + 2 + r() * 2; // il met sous tension et lit sa fiche
    if (!pg.casse) {
      // Un piège qui ne casse rien : sa fiche est déjà verte, il la tamponne.
      steps.push({ t, kind: "power" });
      t += 2 + r() * 2;
      steps.push({ t, kind: "done" });
      return steps;
    }
    t += bot.perPart * (1.4 + 0.3 * n) * pg.ruse * (0.7 + r() * 0.6);
    steps.push({ t, kind: "remove", id: `${pg.id}f` });
    t += bot.perPart * (0.65 + r() * 0.7);
    steps.push({ t, kind: "add", part: s.solution.parts.find((p) => p.id === pg.id)! });
    t += 2 + r() * 2;
    steps.push({ t, kind: "power" });
    t += 3 + r() * 2;
    steps.push({ t, kind: "done" });
    return steps;
  }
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
