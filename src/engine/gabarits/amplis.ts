/**
 * Les gabarits « amplification » (v4.109) : ce que les niveaux 2 à 4 enseignent au-delà de l'interrupteur.
 * Suiveur, émetteur commun, source de courant, push-pull et régulateur à transistors ; préampli à JFET et inverseur CMOS ;
 * préampli, inverseur, tampon, filtre actif et oscillateur à AOP. La pile reste sur les rails ; quand il y a un signal,
 * il entre par un trou de la plaque (Generator.at) et la fiche mesure ce que reçoit l'écouteur ou le haut-parleur.
 * Les seuils viennent du corrigé, avec de la marge.
 */
import type { Challenge, Dyn, DynCible, OutKey } from "../challenge";
import { mesurer } from "../dynamique";
import type { Board, Generator, Q8 } from "../breadboard";
import type { Wave } from "../circuit";
import type { LedColor } from "../leds";
import { Plaque } from "../plaque";
import { ALIM, FIN, alim, budget, CLIENTS, COLOR_NAME, pick, PILES, plural, resistorFor, sait, sizeOf, SW, fV, type Gabarit, type Gen, type Rand } from "./outils";
import { boardRig } from "../challenge";

export const sine = (peak: number, freq: number, offset?: number): Wave => ({ shape: "sine", peak, freq, ...(offset ? { offset } : {}) });
export const fHz = (f: number) => (f >= 1000 ? `${(f / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} kHz` : `${f} Hz`);
export const fNum = (x: number, d = 1) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
export const fOhm = (x: number) => (x >= 1000 ? `${fNum(x / 1000)} kΩ` : `${x} Ω`);
export const fC = (f: number) => (f >= 1e-6 ? `${fNum(f * 1e6, 0)} µF` : `${fNum(f * 1e9, 0)} nF`);
const net = (x: number) => Math.round(x * 1000) / 1000;
export const floorTo = (x: number, s: number) => net(Math.floor(x / s + 1e-9) * s);
export const ceilTo = (x: number, s: number) => net(Math.ceil(x / s - 1e-9) * s);
const nearest = (xs: number[], x: number) => xs.reduce((b, y) => (Math.abs(Math.log(y / x)) < Math.abs(Math.log(b / x)) ? y : b));
const NONPOL = [22e-9, 47e-9, 100e-9, 220e-9, 470e-9];
export const vide = { hot: false, dark: false };
export const ear = { kind: "resistor", role: "ecouteur", ohms: 2000 } as const;
export const hp = { kind: "resistor", role: "ecouteur", ohms: 8 } as const;
export const cap = (farads: number) => ({ kind: "capacitor", farads } as const);
export const inter = { kind: "resistor", role: "inter", closed: false } as const;
/** L'entrée du signal : le générateur se branche sur la colonne 3 (trou a3), la pile reste sur les rails. */
export const ENTREE = "a3";
export const IN = "H3";
export const LIAISON = 470e-9;

export function sur(board: Board, d: Omit<Dyn, "plage" | "texte">): number | null {
  const r = mesurer(board, { ...d, plage: [0, Infinity], texte: "" });
  return "why" in r ? null : Math.min(...r.values);
}
export const scopeSur = (u: Set<string>, cible: DynCible, ou: string) => (u.has("oscillo") ? { sur: cible, texte: `Montre le signal ${ou} à l'oscilloscope : sonde sur une borne, pince de masse sur l'autre.` } : undefined);
/** Le bac des sujets à signal : condensateurs et écouteurs en plus des pièces de commande. */
const CAPS = [...NONPOL, 10e-6, 220e-6, 470e-6, 1000e-6];
export const BAC = (u: Set<string>) => ({ caps: CAPS, extras: [...(u.has("ecouteur") ? ["ecouteur:2000", "ecouteur:32"] : []), ...(u.has("hp8") ? ["ecouteur:8"] : []), ...(u.has("inter") ? ["inter"] : [])] });
export const signal = (dyn: Dyn[]): Pick<Challenge, "outputs" | "envs" | "want" | "led" | "dyn"> => ({ outputs: [], envs: [vide], want: () => ({}), led: [0, 100], dyn });

// ——— Les AOP ———

export const AOPS = ["lm358", "tl071", "ua741"] as const;
export const AOP_NOM: Record<(typeof AOPS)[number], string> = { lm358: "LM358", tl071: "TL071", ua741: "µA741" };
export const aopDe = (r: Rand, u: Set<string>) => { const xs = AOPS.filter((q) => u.has(q)); return xs.length ? pick(r, xs) : null; };
/** Pose l'AOP à la colonne c, alimenté par les rails. Rend ses bandes : sortie, entrée −, entrée +. */
export function poseAop(p: Plaque, c: number, op: (typeof AOPS)[number]) {
  p.opamp(c, op as Q8).wire(`H${c + 3}`, "B-", "#222");
  if (op === "lm358") { p.wire(`L${c}`, "B+", "#d33"); return { out: `H${c}`, inm: `H${c + 1}`, inp: `H${c + 2}` }; }
  p.wire(`L${c + 1}`, "B+", "#d33");
  return { out: `L${c + 2}`, inm: `H${c + 1}`, inp: `H${c + 2}` };
}
export const brochage = (op: (typeof AOPS)[number]) => (op === "lm358"
  ? "Pose le LM358 à cheval sur la rainure, encoche à gauche : broche 8 au rail +, broche 4 au rail −. On se sert de la moitié A : sortie broche 1, entrée − broche 2, entrée + broche 3."
  : `Pose le ${AOP_NOM[op]} à cheval sur la rainure, encoche à gauche : broche 7 au rail +, broche 4 au rail −. Entrée − broche 2, entrée + broche 3, sortie broche 6.`);
export const aopJouable = (u: Set<string>) => AOPS.some((q) => u.has(q)) && u.has("condensateur") && u.has("ecouteur");

/** Le préampli micro : non inverseur, gain 1 + Rf / R1, un condensateur sous R1 pour ne pas amplifier le continu. */
function preampli(r: Rand, u: Set<string>, d: number): Gen | null {
  const op = aopDe(r, u);
  if (!op) return null;
  const [rf, r1] = pick(r, [[10000, 1000], [4700, 1000], [10000, 2200], [2200, 1000], [4700, 470], [10000, 1500], [4700, 2200]] as const);
  const gain = 1 + rf / r1;
  const peak = gain > 8 ? pick(r, [0.05, 0.1]) : pick(r, [0.1, 0.2]);
  const f = pick(r, [2000, 3000, 4000]);
  const p = alim(new Plaque("a"), false);
  const a = poseAop(p, 10, op);
  p.wire(IN, a.inp).r(rf, a.out, a.inm).r(r1, a.inm, "L20").add(cap(LIAISON), "L20", "B-").add(cap(LIAISON), a.out, "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f, 4.5), ohms: 600, label: `Micro · ${fNum(peak * 2000, 0)} mV crête à crête · ${fHz(f)}, autour de 4,5 V`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null || pp < 0.3) return null;
  const lo = floorTo(pp * 0.85, 0.05), hi = ceilTo(pp * 1.15, 0.05);
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [lo, hi], texte: `L'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : le micro est amplifié environ ${fNum(gain)} fois` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 4, title: "Le préampli du micro", client,
    pitch: "Un AOP non inverseur : le gain se règle avec deux résistances.",
    etapes: [
      ALIM(),
      brochage(op),
      `Le micro est déjà branché sur la colonne 3 de la plaque (il sort ${fNum(peak * 2000, 0)} mV crête à crête autour de 4,5 V) : relie cette colonne à l'entrée +.`,
      `Règle le gain à ${fNum(gain)} : gain = 1 + Rf / R1. Rf va de la sortie à l'entrée −, R1 part de l'entrée −.`,
      `Ne relie pas R1 directement au rail − : mets un condensateur de ${fC(LIAISON)} entre R1 et le rail −, sinon les 4,5 V de repos seraient amplifiés aussi.`,
      `Sortie : un condensateur de ${fC(LIAISON)} entre la sortie de l'AOP et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} a un micro trop discret : ${fNum(peak * 2000, 0)} mV crête à crête. Amplifie-le ${fNum(gain)} fois avec un AOP monté en non inverseur, pour l'écouteur de contrôle de 2 kΩ. Le studio vit sur la pile de 9 V : le signal se promène autour de 4,5 V.`,
    specs: [`Le micro (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`, "Un AOP fait le travail, monté en non inverseur."],
    ...signal(dyn), needs: { aop: 1, ecouteur: 1, condensateur: 2 },
    size: sizeOf(solution),
    tips: [`Gain = 1 + Rf / R1 : avec Rf = ${fOhm(rf)}, il faut R1 = ${fOhm(r1)}.`, "Le condensateur sous R1 ramène le gain à 1 pour le continu : la sortie reste à 4,5 V au repos."],
    xpPerStar: 0,
  };
  return { famille: "preampli", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** La voie de mélange : inverseur, gain Rf / R1, entrée + sur un pont à mi-tension. */
function inverseur(r: Rand, u: Set<string>, d: number): Gen | null {
  const op = aopDe(r, u);
  if (!op) return null;
  const [rf, r1] = pick(r, [[10000, 1000], [10000, 2200], [4700, 1000], [4700, 2200], [10000, 4700], [2200, 1000], [10000, 1500]] as const);
  const gain = rf / r1;
  const peak = gain > 6 ? 0.1 : pick(r, [0.1, 0.2, 0.3]);
  const f = pick(r, [2000, 3000, 4000]);
  const p = alim(new Plaque("a"), false);
  const a = poseAop(p, 10, op);
  p.r(10000, "B+", "L18").r(10000, "L18", "B-").wire("L18", a.inp);
  p.add(cap(LIAISON), IN, "H6").r(r1, "H6", a.inm).r(rf, a.out, a.inm).add(cap(LIAISON), a.out, "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f), ohms: 50, label: `Lecteur · ${fNum(peak * 2, 1)} V crête à crête · ${fHz(f)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null || pp < 0.3) return null;
  const lo = floorTo(pp * 0.85, 0.05), hi = ceilTo(pp * 1.15, 0.05);
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [lo, hi], texte: `L'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : le lecteur est amplifié environ ${fNum(gain)} fois` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 4, title: "La voie du lecteur", client,
    pitch: "Un AOP inverseur sur une seule pile : l'entrée + attend à mi-tension.",
    etapes: [
      ALIM(),
      brochage(op),
      "Masse du signal : deux résistances de 10 kΩ en pont entre les rails ; leur point milieu (4,5 V) va sur l'entrée +.",
      `Le lecteur est déjà branché sur la colonne 3. Fais-le entrer par un condensateur de liaison de ${fC(LIAISON)}, puis par R1, jusqu'à l'entrée −.`,
      `Règle le gain à ${fNum(gain)} : gain = Rf / R1, avec Rf de la sortie à l'entrée −.`,
      `Sortie : un condensateur de ${fC(LIAISON)} entre la sortie de l'AOP et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} ajoute un lecteur à sa table de mixage : ${fNum(peak * 2, 1)} V crête à crête, à amplifier ${fNum(gain)} fois par un AOP monté en inverseur, pour l'écouteur de contrôle de 2 kΩ. Tout marche sur la pile de 9 V.`,
    specs: [`Le lecteur (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`, "Un AOP fait le travail, monté en inverseur autour de 4,5 V."],
    ...signal(dyn), needs: { aop: 1, ecouteur: 1, condensateur: 2 },
    size: sizeOf(solution),
    tips: [`Gain = Rf / R1 : avec Rf = ${fOhm(rf)}, il faut R1 = ${fOhm(r1)}.`, "L'entrée − reste collée à la tension de l'entrée + : c'est là que les courants s'additionnent."],
    xpPerStar: 0,
  };
  return { famille: "inverseur", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** Le tampon : une source à forte résistance interne s'écroule sur l'écouteur ; un suiveur à AOP la soulage. */
function tampon(r: Rand, u: Set<string>, d: number): Gen | null {
  const op = aopDe(r, u);
  if (!op) return null;
  const rs = pick(r, [10000, 22000, 4700, 47000]);
  const peak = pick(r, [0.4, 0.5, 0.8, 1]);
  const f = pick(r, [1000, 2000, 3000]);
  const p = alim(new Plaque("a"), false);
  const a = poseAop(p, 10, op);
  p.wire(IN, a.inp).wire(a.out, a.inm).add(cap(LIAISON), a.out, "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f, 4.5), ohms: rs, label: `Capteur · ${fNum(peak * 2, 1)} V crête à crête · résistance interne ${fOhm(rs)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null) return null;
  const min = floorTo(pp * 0.85, 0.05);
  const direct = (2 * peak * 2000) / (2000 + rs);
  if (min < direct * 1.8) return null;
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [min, 99], texte: `L'écouteur reçoit au moins ${fNum(min, 2)} V crête à crête (branché directement, il n'en aurait que ${fNum(direct, 2)})` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 4, title: "Le tampon du capteur", client,
    pitch: "Un suiveur : gain 1, mais il ne prend presque rien à la source.",
    etapes: [
      ALIM(),
      brochage(op),
      `Le capteur est déjà branché sur la colonne 3 (${fNum(peak * 2, 1)} V crête à crête autour de 4,5 V, résistance interne ${fOhm(rs)}) : relie cette colonne à l'entrée +, et à rien d'autre.`,
      "Monte l'AOP en suiveur : un fil de la sortie à l'entrée −.",
      `Sortie : un condensateur de ${fC(LIAISON)} entre la sortie de l'AOP et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} a un capteur qui sort ${fNum(peak * 2, 1)} V crête à crête, mais avec ${fOhm(rs)} de résistance interne : branché directement sur l'écouteur de 2 kΩ, il s'écroule. Glisse un suiveur entre les deux.`,
    specs: [`Le capteur (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`],
    ...signal(dyn), needs: { aop: 1, ecouteur: 1 },
    size: sizeOf(solution),
    tips: ["Un suiveur : sortie reliée à l'entrée −, signal sur l'entrée +.", `Sans lui, l'écouteur et la résistance interne forment un pont diviseur : 2 kΩ / (2 kΩ + ${fOhm(rs)}).`],
    xpPerStar: 0,
  };
  return { famille: "tampon", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** Le filtre actif : un inverseur avec un condensateur sur Rf. Il amplifie la voix et rabote le souffle. */
function filtreActif(r: Rand, u: Set<string>, d: number): Gen | null {
  const op = aopDe(r, u);
  if (!op) return null;
  const [f1, f2] = pick(r, [[400, 8000], [500, 8000], [600, 8000], [400, 10000], [500, 10000], [600, 10000]] as const);
  const [rf, r1] = pick(r, [[4700, 2200], [4700, 1000], [2200, 1000], [2200, 470], [4700, 1500]] as const);
  const fc = Math.sqrt(f1 * f2);
  const C = nearest(NONPOL, 1 / (2 * Math.PI * rf * fc));
  const peak = 0.1;
  const p = alim(new Plaque("a"), false);
  const a = poseAop(p, 10, op);
  p.r(10000, "B+", "L18").r(10000, "L18", "B-").wire("L18", a.inp);
  p.add(cap(LIAISON), IN, "H6").r(r1, "H6", a.inm).r(rf, a.out, a.inm).add(cap(C), a.out, a.inm).add(cap(LIAISON), a.out, "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: { ...sine(peak, f1), others: [sine(peak, f2)] }, ohms: 50, label: `Micro · voix ${fHz(f1)} + souffle ${fHz(f2)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const per = (f: number) => Math.max(20, Math.ceil(f / 100));
  const pass = sur(solution, { mesure: "pp", cible: "ecouteur", wave: sine(peak, f1), periodes: per(f1) });
  const stop = sur(solution, { mesure: "pp", cible: "ecouteur", wave: sine(peak, f2), periodes: per(f2) });
  if (pass === null || stop === null) return null;
  const min = floorTo(pass * 0.85, 0.05), max = ceilTo(stop * 1.3, 0.05);
  // La voix sort plus forte qu'elle n'entre (un filtre passif ne sait pas le faire) et le souffle est nettement plus faible.
  if (min < 2 * peak * 1.3 || min < max * 1.8) return null;
  const dyn: Dyn[] = [
    { mesure: "pp", cible: "ecouteur", wave: sine(peak, f1), periodes: per(f1), plage: [min, 99], texte: `À ${fHz(f1)} (la voix), l'écouteur reçoit au moins ${fNum(min, 2)} V crête à crête : plus qu'il n'en entre (${fNum(peak * 2, 1)} V)` },
    { mesure: "pp", cible: "ecouteur", wave: sine(peak, f2), periodes: per(f2), plage: [0, max], texte: `À ${fHz(f2)} (le souffle), il reçoit au plus ${fNum(max, 2)} V crête à crête` },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 4, title: "La voix sans le souffle", client,
    pitch: "Un filtre actif : un condensateur dans la boucle de l'AOP.",
    etapes: [
      ALIM(),
      brochage(op),
      "Masse du signal : deux résistances de 10 kΩ en pont entre les rails ; leur point milieu (4,5 V) va sur l'entrée +.",
      `Le micro est déjà branché sur la colonne 3. Fais-le entrer par un condensateur de ${fC(LIAISON)}, puis par R1 = ${fOhm(r1)}, jusqu'à l'entrée −. Rf = ${fOhm(rf)} va de la sortie à l'entrée − : la voix est amplifiée ${fNum(rf / r1)} fois.`,
      `Pose un condensateur en parallèle sur Rf : il rabote les aigus au-dessus de fc = 1 / (6,28 × Rf × C). Vise entre les deux sons, vers ${fHz(Math.round(fc / 100) * 100)}.`,
      `Sortie : un condensateur de ${fC(LIAISON)} entre la sortie de l'AOP et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      "Mets sous tension : la fiche essaie chaque son seul et mesure ce que reçoit l'écouteur.",
    ],
    story: `${client} enregistre une voix (${fHz(f1)}) noyée dans le souffle (${fHz(f2)}), les deux à ${fNum(peak * 2, 1)} V crête à crête. Amplifie la voix et rabote le souffle avec un seul AOP, pour l'écouteur de 2 kΩ.`,
    specs: [`Le micro joue ${fHz(f1)} et ${fHz(f2)} ensemble sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, ...dyn.map((x) => `${x.texte}.`)],
    ...signal(dyn), needs: { aop: 1, ecouteur: 1, condensateur: 3 },
    size: sizeOf(solution),
    tips: [`Avec Rf = ${fOhm(rf)}, le condensateur de boucle vaut environ ${fC(C)}.`, "Aux fréquences basses, le condensateur ne compte pas : le gain reste Rf / R1."],
    xpPerStar: 0,
  };
  return { famille: "filtre-actif", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** L'oscillateur à relaxation : un trigger de Schmitt, une résistance et un condensateur font clignoter une LED. */
function clignotant(r: Rand, u: Set<string>, d: number): Gen | null {
  const op = aopDe(r, u);
  if (!op) return null;
  const [R, C] = pick(r, [[2200, 220e-6], [4700, 220e-6], [1000, 470e-6], [2200, 470e-6], [1000, 1000e-6], [1500, 220e-6], [1500, 470e-6]] as const);
  const c = pick(r, ["rouge", "jaune", "vert"] as LedColor[]);
  const p = alim(new Plaque("a"), false);
  const a = poseAop(p, 10, op);
  p.r(10000, "B+", a.inp).r(10000, a.inp, "B-").r(10000, a.out, a.inp).r(R, a.out, a.inm).add(cap(C), a.inm, "B-").r(680, a.out, "H20").led(c, "H20", "B-");
  const solution: Board = p.board();
  const base = sine(0, 1 / (1.42 * R * C));
  const m = (mesure: Dyn["mesure"]) => sur(solution, { mesure, cible: "led", wave: base, periodes: 6 });
  const min = m("min"), max = m("max"), f = m("freq");
  if (min === null || max === null || f === null || min > 0.2 || max < 5 || f <= 0) return null;
  const T = 1 / f;
  const lo = floorTo(f * 0.7, 0.05), hi = ceilTo(f * 1.4, 0.05);
  const dyn: Dyn[] = [
    { mesure: "min", cible: "led", wave: base, periodes: 6, plage: [0, 0.3], texte: "La LED s'éteint complètement entre deux éclats" },
    { mesure: "max", cible: "led", wave: base, periodes: 6, plage: [5, 20], texte: "Allumée, elle reçoit entre 5 et 20 mA" },
    { mesure: "freq", cible: "led", wave: base, periodes: 6, plage: [lo, hi], texte: `Elle clignote entre ${fNum(lo, 2)} et ${fNum(hi, 2)} fois par seconde (un éclat toutes les ${fNum(T, 1)} s environ)` },
  ];
  const client = pick(r, CLIENTS);
  const nom = COLOR_NAME[c][0];
  const challenge: Challenge = {
    id: "vs", level: 4, title: "Le voyant qui clignote", client,
    pitch: "Un trigger de Schmitt qui charge et décharge son propre condensateur.",
    etapes: [
      ALIM(),
      brochage(op),
      "Trigger de Schmitt : trois résistances de 10 kΩ sur l'entrée +, une vers le rail +, une vers le rail −, une vers la sortie. Les seuils sont alors à 3 V et 5,5 V environ.",
      "Relaxation : une résistance R de la sortie à l'entrée −, et un condensateur électrolytique C de l'entrée − au rail −, patte + du côté de l'entrée −.",
      `Choisis R et C pour un éclat toutes les ${fNum(T, 1)} s : la période vaut environ 1,4 × R × C.`,
      `Branche la ${nom} sur la sortie, avec sa résistance, vers le rail − : compte 7,5 V en sortie haute.`,
      FIN,
    ],
    story: `${client} veut un voyant « enregistrement » qui clignote tout seul : une ${nom}, un éclat toutes les ${fNum(T, 1)} s environ, sans personne pour l'actionner. Un AOP, un condensateur, quelques résistances.`,
    specs: dyn.map((x) => `${x.texte}.`),
    outputs: [{ key: `led:${c}` as OutKey, count: 1, name: nom }], envs: [vide], want: () => ({}), led: [0, 100], dyn, needs: { aop: 1, condensateur: 1 },
    size: sizeOf(solution),
    tips: [`Période ≈ 1,4 × R × C : ${fOhm(R)} et ${fC(C)} donnent ${fNum(1.42 * R * C, 2)} s.`, "Sans la résistance de la sortie vers l'entrée +, pas de seuils : la sortie ne bascule pas franchement."],
    xpPerStar: 0,
  };
  return { famille: "clignotant", challenge, solution };
}

// ——— Les transistors du niveau 2 ———

export const npn = (model: "bc547" | "bd139") => ({ kind: "transistor", bjt: "npn", model } as const);

/** Le suiveur : l'émetteur recopie la base, et fournit le courant que la source n'a pas. */
function suiveur(r: Rand, u: Set<string>, d: number): Gen | null {
  const rs = pick(r, [10000, 4700, 22000]);
  const re = pick(r, [1000, 2200, 1500]);
  const peak = pick(r, [0.4, 0.5, 0.8]);
  const f = pick(r, [1000, 2000, 3000]);
  const p = alim(new Plaque("t"), false);
  // BC547, face plate vers soi : collecteur, base, émetteur.
  p.tri(npn("bc547"), 10, "L").wire("L10", "B+", "#d33").wire(IN, "L11").r(re, "L12", "B-").add(cap(LIAISON), "L12", "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f, 4.5), ohms: rs, label: `Détecteur · ${fNum(peak * 2, 1)} V crête à crête · résistance interne ${fOhm(rs)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null) return null;
  const min = floorTo(pp * 0.85, 0.05);
  const direct = (2 * peak * 2000) / (2000 + rs);
  if (min < direct * 1.8) return null;
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [min, 99], texte: `L'écouteur reçoit au moins ${fNum(min, 2)} V crête à crête (branché directement, il n'en aurait que ${fNum(direct, 2)})` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 2, title: "Le suiveur du détecteur", client,
    pitch: "L'émetteur suit la base : même tension, bien plus de courant.",
    etapes: [
      ALIM(),
      "Pose le BC547 (face plate vers toi : collecteur, base, émetteur) et relie son collecteur au rail +.",
      `Le détecteur est déjà branché sur la colonne 3 (${fNum(peak * 2, 1)} V crête à crête autour de 4,5 V, résistance interne ${fOhm(rs)}) : relie cette colonne à la base.`,
      `Mets une résistance d'émetteur de ${fOhm(re)} entre l'émetteur et le rail − : c'est sur elle que le signal ressort, 0,65 V plus bas.`,
      `Sortie : un condensateur de liaison de ${fC(LIAISON)} entre l'émetteur et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} a un détecteur qui sort ${fNum(peak * 2, 1)} V crête à crête, mais avec ${fOhm(rs)} de résistance interne : sur l'écouteur de 2 kΩ, le son s'écroule. Glisse un transistor monté en suiveur entre les deux.`,
    specs: [`Le détecteur (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`, "Un transistor NPN monté en suiveur fait le travail."],
    ...signal(dyn), needs: { npn: 1, ecouteur: 1, condensateur: 1 },
    size: sizeOf(solution),
    tips: ["Suiveur : collecteur au +, signal sur la base, sortie sur l'émetteur.", "La source ne fournit plus que le courant de base, β fois plus petit que celui de la charge."],
    xpPerStar: 0,
  };
  return { famille: "suiveur", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** L'émetteur commun : pont de base, RC, RE ; le gain vaut à peu près la charge du collecteur sur RE. */
function emetteurCommun(r: Rand, u: Set<string>, d: number): Gen | null {
  const [rc, re, r1, r2] = pick(r, [[1500, 220, 10000, 1500], [2200, 470, 10000, 2200], [2200, 100, 10000, 1000], [1000, 100, 10000, 1000], [2200, 220, 10000, 1500]] as const);
  const peak = re <= 100 ? 0.02 : pick(r, [0.05, 0.1]);
  const f = pick(r, [2000, 3000, 4000]);
  const p = alim(new Plaque("t"), false);
  p.tri(npn("bc547"), 10, "L").r(rc, "B+", "L10").r(re, "L12", "B-").r(r1, "B+", "L11").r(r2, "L11", "B-").add(cap(LIAISON), IN, "L11").add(cap(LIAISON), "L10", "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f), ohms: 50, label: `Radio · ${fNum(peak * 2000, 0)} mV crête à crête · ${fHz(f)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null || pp < peak * 2 * 1.6) return null;
  const gain = pp / (peak * 2);
  const lo = floorTo(pp * 0.8, 0.01), hi = ceilTo(pp * 1.2, 0.01);
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [lo, hi], texte: `L'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : la radio est amplifiée environ ${fNum(gain)} fois` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 2, title: "Le préampli de la radio", client,
    pitch: "Un émetteur commun : la tension du collecteur copie le signal, en plus grand.",
    etapes: [
      ALIM(),
      "Pose le BC547 (face plate vers toi : collecteur, base, émetteur).",
      `Pont de base : ${fOhm(r1)} du rail + à la base, ${fOhm(r2)} de la base au rail −. Il fixe la base vers ${fNum((9 * r2) / (r1 + r2), 1)} V.`,
      `Résistance d'émetteur RE = ${fOhm(re)} vers le rail −, résistance de collecteur RC = ${fOhm(rc)} depuis le rail + : le collecteur se pose au milieu de la pile.`,
      `La radio est déjà branchée sur la colonne 3 : fais-la entrer sur la base par un condensateur de liaison de ${fC(LIAISON)}.`,
      `Sortie : un condensateur de ${fC(LIAISON)} entre le collecteur et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} reçoit une radio trop faible : ${fNum(peak * 2000, 0)} mV crête à crête. Monte un étage à émetteur commun qui l'amplifie environ ${fNum(gain)} fois pour l'écouteur de 2 kΩ.`,
    specs: [`La radio (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`, "Un transistor NPN monté en émetteur commun fait le travail."],
    ...signal(dyn), needs: { npn: 1, ecouteur: 1, condensateur: 2 },
    size: sizeOf(solution),
    tips: ["Le gain vaut à peu près ce que voit le collecteur (RC et l'écouteur en parallèle) divisé par RE.", "Sans pont de base, le transistor reste bloqué : il lui faut 0,65 V de plus sur la base que sur l'émetteur."],
    xpPerStar: 0,
  };
  return { famille: "emetteur-commun", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** La source de courant : une zener tient la base, RE fixe le courant ; deux LED en série gardent leur éclat quand la pile s'use. */
function sourceCourant(r: Rand, u: Set<string>, d: number): Gen | null {
  const c = pick(r, ["rouge", "jaune", "vert"] as LedColor[]);
  const re = pick(r, [150, 220, 330]);
  const p = alim(new Plaque("t"), false);
  p.tri(npn("bc547"), 10, "L").r(1000, "B+", "L11").add({ kind: "diode", zener: 3.3 }, "B-", "L11").r(re, "L12", "B-").led(c, "B+", "L20").led(c, "L20", "L10");
  const solution = p.board();
  const mas = PILES.flatMap((e) => boardRig(solution).observe(e).leds.map((l) => l.mA));
  const lo = Math.floor(Math.min(...mas)) - 1, hi = Math.ceil(Math.max(...mas)) + 1;
  if (lo < 4 || hi / lo > 1.35) return null;
  const maxMA = budget(solution, PILES, 1.2);
  const client = pick(r, CLIENTS);
  const label = plural(2, c);
  const challenge: Challenge = {
    id: "vs", level: 2, title: "Le voyant qui ne faiblit pas", client,
    pitch: "Une source de courant : le transistor fixe le courant, pas la pile.",
    etapes: [
      ALIM(),
      "Pose le BC547 (face plate vers toi : collecteur, base, émetteur).",
      "Tiens la base : une résistance de 1 kΩ du rail + à la base, et la zener de 3,3 V de la base au rail −, bague du côté de la base.",
      `Fixe le courant : une résistance RE de l'émetteur au rail −. L'émetteur est 0,65 V sous la base : I = (3,3 − 0,65) / RE, pour ${lo} à ${hi} mA.`,
      `Mets les ${label} en série entre le rail + et le collecteur, pattes longues du côté +, sans autre résistance.`,
      "Mets sous tension : la fiche essaie la pile neuve et la pile usée.",
    ],
    story: `${client} veut ${label} en série dont l'éclat ne bouge pas quand la pile s'use. Une zener seule ne suffit pas pour deux LED : il faut un transistor monté en source de courant.`,
    specs: [
      `${label} en série, allumées.`,
      `Elles reçoivent entre ${lo} et ${hi} mA, avec la pile neuve (${fV(9.6)}) comme avec la pile usée (${fV(7.5)}).`,
      "Un transistor NPN fixe le courant, sa base tenue par une diode zener.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: `led:${c}` as OutKey, count: 2, name: COLOR_NAME[c][1] }], envs: PILES, want: () => ({ [`led:${c}`]: true }),
    led: [lo, hi], maxMA, needs: { npn: 1, zener: 1 },
    size: sizeOf(solution),
    tips: [`RE = (3,3 − 0,65) / I : ${fOhm(re)} donne ${fNum(2650 / re, 0)} mA.`, "Le courant du collecteur est celui de l'émetteur : il ne dépend ni des LED ni de la pile, tant qu'il reste un peu de tension au transistor."],
    xpPerStar: 0,
  };
  return { famille: "source-courant", challenge, solution };
}

/** Le push-pull : un NPN pousse, un PNP tire ; le haut-parleur de 8 Ω reçoit enfin du courant. */
function pushPull(r: Rand, u: Set<string>, d: number): Gen | null {
  const peak = pick(r, [1.5, 2, 2.5]);
  const f = pick(r, [500, 800, 1000]);
  const C = 470e-6;
  const p = alim(new Plaque("t"), false);
  // BD139 / BD140, face imprimée vers soi : émetteur, collecteur, base.
  p.tri(npn("bd139"), 10, "L").wire("L11", "B+", "#d33").tri({ kind: "transistor", bjt: "pnp", model: "bd140" }, 16, "L").wire("L17", "B-", "#222")
    .wire("L10", "L16").wire("L12", "L18").wire(IN, "L12").add(cap(C), "L10", "H26").add(hp, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f, 4.5), ohms: 600, label: `Préampli · ${fNum(peak * 2, 1)} V crête à crête · ${fHz(f)}, autour de 4,5 V`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const periodes = Math.ceil(63 * C * f) + 10;
  const pp = sur(solution, { mesure: "pp", cible: "hp", periodes });
  if (pp === null) return null;
  const min = floorTo(pp * 0.85, 0.1);
  const direct = (2 * peak * 8) / 608;
  if (min < 0.8) return null;
  const dyn: Dyn[] = [{ mesure: "pp", cible: "hp", periodes, plage: [min, 99], texte: `Le haut-parleur reçoit au moins ${fNum(min)} V crête à crête (branché directement, il n'en aurait que ${fNum(direct, 2)})` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 2, title: "L'étage de sortie", client,
    pitch: "Un qui pousse, un qui tire : le haut-parleur a enfin du courant.",
    etapes: [
      ALIM(),
      "Pose le BD139 (face imprimée vers toi : émetteur, collecteur, base) : son collecteur au rail +.",
      "Pose le BD140 à côté (même ordre de pattes) : son collecteur au rail −.",
      "Relie les deux émetteurs ensemble, et les deux bases ensemble.",
      `Le préampli est déjà branché sur la colonne 3 (${fNum(peak * 2, 1)} V crête à crête autour de 4,5 V) : relie cette colonne aux deux bases.`,
      `Sortie : un condensateur électrolytique de ${fC(C)} entre les émetteurs et le haut-parleur de 8 Ω, patte + du côté des émetteurs ; l'autre borne du haut-parleur va au rail −.`,
      FIN,
    ],
    story: `${client} a un préampli qui sort ${fNum(peak * 2, 1)} V crête à crête, mais il ne sait pas fournir le courant d'un haut-parleur de 8 Ω. Ajoute un étage de sortie à deux transistors, un NPN et un PNP.`,
    specs: [`Le préampli (${fHz(f)}) entre sur la colonne 3 ; le haut-parleur de 8 Ω est la sortie.`, `${dyn[0].texte}.`, "Un NPN et un PNP se partagent le travail, émetteurs reliés."],
    ...signal(dyn), needs: { npn: 1, pnp: 1, hp: 1, condensateur: 1 },
    size: sizeOf(solution),
    tips: ["Le NPN conduit quand le signal monte, le PNP quand il descend : chacun est un suiveur pour sa moitié.", "Il manque 0,65 V de chaque côté du repos : c'est la zone morte, normale sur ce montage simple."],
    xpPerStar: 0,
  };
  return { famille: "push-pull", challenge, solution, gen, scope: scopeSur(u, "hp", "aux bornes du haut-parleur") };
}

/** Le régulateur à ballast : la zener commande, le BD139 fournit. Une ampoule 6 V vit sur la pile de 9 V, neuve ou usée. */
function regulateur(r: Rand, u: Set<string>, d: number): Gen | null {
  const rz = pick(r, [470, 330, 220]);
  const temoin = r() < 0.4 + 0.4 * d;
  const c = pick(r, ["vert", "jaune", "rouge"] as LedColor[]);
  const p = alim(new Plaque("t"), false);
  p.tri(npn("bd139"), 10, "L").wire("L11", "B+", "#d33").r(rz, "B+", "L12").add({ kind: "diode", zener: 6.2 }, "B-", "L12").add({ kind: "resistor", role: "lampe", rating: 6, ohms: 60 }, "L10", "B-");
  let ohms = 0;
  if (temoin) { ohms = resistorFor([c], [6, 14], [5.5]) ?? 0; if (!ohms) return null; p.r(ohms, "L10", "L20").led(c, "L20", "L21").wire("L21", "B-", "#222"); }
  const solution = p.board();
  const maxMA = budget(solution, PILES, 1.15);
  const client = pick(r, CLIENTS);
  const nom = COLOR_NAME[c][0];
  const challenge: Challenge = {
    id: "vs", level: 2, title: "L'alimentation régulée", client,
    pitch: "La zener commande, le transistor fournit.",
    etapes: [
      ALIM(),
      "Pose le BD139 (face imprimée vers toi : émetteur, collecteur, base) : son collecteur au rail +.",
      `Référence : une résistance de ${fOhm(rz)} du rail + à la base, et la zener de 6,2 V de la base au rail −, bague du côté de la base.`,
      "L'émetteur est la sortie régulée : 6,2 − 0,65, soit environ 5,5 V, quelle que soit la pile.",
      "Branche l'ampoule 6 V entre l'émetteur et le rail −.",
      ...(temoin ? [`Témoin (${nom}) : une résistance puis la LED, de l'émetteur au rail −, calculée sur 5,5 V pour 6 à 14 mA.`] : []),
      "Mets sous tension : la fiche essaie la pile neuve et la pile usée.",
    ],
    story: `${client} veut alimenter une ampoule 6 V (100 mA) depuis la pile de 9 V : branchée directement, elle claque. Une zener seule ne fournit pas 100 mA : fais-la commander un transistor ballast.`,
    specs: [
      `L'ampoule 6 V brille sans claquer, avec la pile neuve (${fV(9.6)}) comme avec la pile usée (${fV(7.5)}).`,
      ...(temoin ? [`Une ${nom} témoin, branchée sur la sortie régulée, reçoit entre 6 et 14 mA.`] : []),
      "Une diode zener fixe la tension, un transistor NPN fournit le courant.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: "lampe", count: 1, name: "ampoule" }, ...(temoin ? [{ key: `led:${c}` as OutKey, count: 1, name: nom }] : [])],
    envs: PILES, want: () => ({ lampe: true, ...(temoin ? { [`led:${c}`]: true } : {}) }),
    led: [6, 14], maxMA, needs: { npn: 1, zener: 1 },
    size: sizeOf(solution),
    tips: ["Prends le BD139 : le BC547 ne tient pas 100 mA.", "La résistance de la zener doit encore lui laisser du courant avec la pile usée, en plus du courant de base."],
    xpPerStar: 0,
  };
  return { famille: "regulateur", challenge, solution };
}

// ——— Les FET du niveau 3 ———

/** Le préampli à JFET : source commune, RS fixe le repos et le gain. */
function preampliJfet(r: Rand, u: Set<string>, d: number): Gen | null {
  const [rd, rs] = pick(r, [[2200, 470], [2200, 220], [4700, 1000], [1500, 220], [2200, 330]] as const);
  const peak = pick(r, [0.1, 0.2]);
  const f = pick(r, [2000, 3000, 4000]);
  const p = alim(new Plaque("j"), false);
  // J113, face plate vers soi : source, grille, drain.
  p.tri({ kind: "transistor", fet: "njfet" }, 10, "L").r(rs, "L10", "B-").r(rd, "B+", "L12").r(10000, "L11", "B-").add(cap(LIAISON), IN, "L11").add(cap(LIAISON), "L12", "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f), ohms: 50, label: `Antenne · ${fNum(peak * 2000, 0)} mV crête à crête · ${fHz(f)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null || pp < peak * 2 * 1.25) return null;
  const gain = pp / (peak * 2);
  const lo = floorTo(pp * 0.8, 0.01), hi = ceilTo(pp * 1.2, 0.01);
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [lo, hi], texte: `L'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : l'antenne est amplifiée environ ${fNum(gain)} fois` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 3, title: "Le préampli d'antenne", client,
    pitch: "Un JFET en source commune : il ne prend rien à l'antenne.",
    etapes: [
      ALIM(),
      "Pose le J113 (face plate vers toi : source, grille, drain).",
      `Résistance de source RS = ${fOhm(rs)} vers le rail − : elle place le point de repos. Résistance de drain RD = ${fOhm(rd)} depuis le rail +.`,
      "Une résistance de 10 kΩ de la grille au rail − : la grille reste à 0 V au repos.",
      `L'antenne est déjà branchée sur la colonne 3 : fais-la entrer sur la grille par un condensateur de liaison de ${fC(LIAISON)}.`,
      `Sortie : un condensateur de ${fC(LIAISON)} entre le drain et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} a une antenne qui sort ${fNum(peak * 2000, 0)} mV crête à crête et ne supporte aucune charge. Monte un préampli à JFET, en source commune, qui l'amplifie environ ${fNum(gain)} fois pour l'écouteur de 2 kΩ.`,
    specs: [`L'antenne (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`, "Un JFET monté en source commune fait le travail."],
    ...signal(dyn), needs: { njfet: 1, ecouteur: 1, condensateur: 2 },
    size: sizeOf(solution),
    tips: ["Plus RS est petite devant ce que voit le drain, plus le gain monte.", "La grille ne laisse passer aucun courant : la résistance de 10 kΩ ne sert qu'à la tenir à 0 V."],
    xpPerStar: 0,
  };
  return { famille: "preampli-jfet", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** L'inverseur CMOS : un MOSFET P en haut, un N en bas, grilles reliées. La sortie est le contraire de l'entrée. */
function cmos(r: Rand, u: Set<string>, d: number): Gen | null {
  const deux = r() < 0.4 + 0.5 * d;
  const [c1, c2] = pick(r, [["vert", "rouge"], ["jaune", "rouge"], ["vert", "jaune"]] as [LedColor, LedColor][]);
  const o1 = resistorFor([c1], [6, 14], [9]), o2 = resistorFor([c2], [6, 14], [9]);
  if (!o1 || !o2) return null;
  const p = alim(new Plaque("j"), false);
  // BS250 et 2N7000, face plate vers soi : source, grille, drain.
  p.tri({ kind: "transistor", fet: "pmos" }, 10, "L").wire("L10", "B+", "#d33").tri({ kind: "transistor", fet: "nmos" }, 16, "L").wire("L16", "B-", "#222").wire("L11", "L17").wire("L12", "L18")
    .add(inter, "B+", "L11").r(10000, "L11", "B-").r(o1, "L12", "L24").led(c1, "L24", "B-");
  if (deux) p.r(o2, "B+", "L28").led(c2, "L28", "L18");
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.25);
  const client = pick(r, CLIENTS);
  const n1 = COLOR_NAME[c1][0], n2 = COLOR_NAME[c2][0];
  const challenge: Challenge = {
    id: "vs", level: 3, title: deux ? "Marche ou veille" : "Le voyant de veille", client,
    pitch: "Un inverseur à deux MOSFET : la sortie dit le contraire de l'entrée.",
    etapes: [
      ALIM(),
      "Pose le BS250 (MOSFET P, face plate vers toi : source, grille, drain) : sa source au rail +.",
      "Pose le 2N7000 (MOSFET N, même ordre de pattes) : sa source au rail −.",
      "Relie les deux grilles ensemble : c'est l'entrée. Relie les deux drains ensemble : c'est la sortie.",
      "Entrée : l'interrupteur va du rail + aux grilles, et une résistance de 10 kΩ ramène les grilles au rail − quand il est ouvert.",
      `Voyant de veille (${n1}) : une résistance puis la LED, de la sortie au rail −. Il s'allume quand l'entrée est à 0.`,
      ...(deux ? [`Voyant de marche (${n2}) : une résistance puis la LED, du rail + à la sortie. Il s'allume quand l'entrée est à 1.`] : []),
      FIN,
    ],
    story: `${client} veut ${deux ? `deux voyants qui ne s'allument jamais ensemble : « veille » (${n1}) et « marche » (${n2})` : `un voyant « veille » (${n1}) qui s'éteint quand on met en marche`}, commandé${deux ? "s" : ""} par un interrupteur qui ne fournit aucun courant. Un inverseur à deux MOSFET, un P et un N.`,
    specs: [
      `Interrupteur ouvert : la ${n1} est allumée${deux ? `, la ${n2} éteinte` : ""}.`,
      `Interrupteur fermé : la ${n1} est éteinte${deux ? `, la ${n2} allumée` : ""}.`,
      "Chaque LED allumée reçoit entre 6 et 14 mA.",
      "Un MOSFET P et un MOSFET N forment l'inverseur : l'interrupteur ne commande que leurs grilles.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: `led:${c1}` as OutKey, count: 1, name: n1 }, ...(deux ? [{ key: `led:${c2}` as OutKey, count: 1, name: n2 }] : [])],
    envs: SW, want: (e) => ({ [`led:${c1}`]: !e.sw, ...(deux ? { [`led:${c2}`]: !!e.sw } : {}) }),
    led: [6, 14], maxMA, needs: { nmos: 1, pmos: 1, inter: 1 },
    size: sizeOf(solution),
    tips: ["Entrée à 0 : le P conduit, la sortie monte au +. Entrée à 1 : le N conduit, la sortie tombe au −.", "Les deux MOSFET ne conduisent jamais ensemble : au repos, l'inverseur ne consomme rien."],
    xpPerStar: 0,
  };
  return { famille: "cmos", challenge, solution };
}

export const GABARITS_AMPLIS: Gabarit[] = [
  // Niveau 2 : au-delà de l'interrupteur.
  { famille: "suiveur", lecons: ["2.3B", "2.3C", "2.3H"], nom: "Suiveur d'émetteur", bonus: 1.5, bac: BAC, gen: suiveur, poids: (u, d) => (u.has("bc547") && u.has("condensateur") && u.has("ecouteur") ? 0.4 + 0.4 * d : 0) },
  { famille: "source-courant", lecons: ["2.4B", "2.4D"], nom: "Source de courant", bonus: 1.5, gen: sourceCourant, poids: (u, d) => (u.has("bc547") && u.has("zener") ? 0.4 + 0.4 * d : 0) },
  { famille: "emetteur-commun", lecons: ["2.3G", "2.5B", "2.5D", "2.5E"], nom: "Ampli à émetteur commun", bonus: 1.8, bac: BAC, gen: emetteurCommun, poids: (u, d) => (u.has("bc547") && u.has("condensateur") && u.has("ecouteur") ? 0.3 + 0.6 * d : 0) },
  { famille: "push-pull", lecons: ["2.7B", "2.7C", "5G"], nom: "Étage de sortie push-pull", bonus: 1.7, bac: BAC, gen: pushPull, poids: (u, d) => (u.has("bd139") && u.has("bd140") && u.has("condensateur") && u.has("hp8") ? 0.3 + 0.5 * d : 0) },
  { famille: "regulateur", lecons: ["2.9C", "2.9D", "2K"], nom: "Régulateur à ballast", bonus: 1.6, gen: regulateur, poids: (u, d) => (u.has("bd139") && u.has("zener") && u.has("lampe") ? 0.3 + 0.5 * d : 0) },
  // Niveau 3.
  { famille: "preampli-jfet", lecons: ["3.4B", "3.4C", "3.4D"], nom: "Préampli à JFET", bonus: 1.8, bac: BAC, gen: preampliJfet, poids: (u, d) => (u.has("j113") && u.has("condensateur") && u.has("ecouteur") ? 0.3 + 0.6 * d : 0) },
  { famille: "cmos", lecons: ["3.8B"], nom: "Inverseur CMOS", bonus: 1.6, gen: cmos, poids: (u, d) => (u.has("2n7000") && u.has("bs250") && u.has("inter") ? 0.4 + 0.4 * d : 0) },
  // Niveau 4.
  { famille: "preampli", lecons: ["4.2B", "4.2G"], nom: "Préampli non inverseur", bonus: 1.7, bac: BAC, gen: preampli, poids: (u, d) => (aopJouable(u) ? 0.4 + 0.5 * d : 0) },
  { famille: "inverseur", lecons: ["4.2D", "4.2H", "4.5B"], nom: "Ampli inverseur", bonus: 1.8, bac: BAC, gen: inverseur, poids: (u, d) => (aopJouable(u) ? 0.3 + 0.6 * d : 0) },
  { famille: "tampon", lecons: ["4.2F"], nom: "Suiveur à AOP", bonus: 1.5, bac: BAC, gen: tampon, poids: (u, d) => (aopJouable(u) ? 0.4 + 0.3 * d : 0) },
  { famille: "filtre-actif", lecons: ["4.5B", "4.7A", "4.7B"], nom: "Filtre actif", bonus: 2, bac: BAC, gen: filtreActif, poids: (u, d) => (aopJouable(u) ? 0.2 + 0.7 * d : 0) },
  { famille: "clignotant", lecons: ["4.9B", "4.9C"], nom: "Oscillateur à relaxation", bonus: 1.9, bac: () => ({ caps: CAPS }), gen: clignotant, poids: (u, d) => (AOPS.some((q) => u.has(q)) && u.has("condensateur") ? 0.2 + 0.7 * d : 0) },
];
