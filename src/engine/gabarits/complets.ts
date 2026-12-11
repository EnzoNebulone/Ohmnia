/**
 * Les gabarits qui ferment les trous du versus (v4.110) : une notion par section de cours qui n'avait aucun sujet.
 * Niveau 1 : atténuateur (section 4), détecteur de la radio (section 9). Niveau 2 : paire différentielle, ampli bouclé.
 * Niveau 3 : suiveur de source, interrupteur de signal, portes NON-ET et NON-OU, pont en H, chargeur à courant limité.
 * Niveau 4 : deux étages, limiteur. Deux de ces sujets ont deux interrupteurs indépendants (Env.sw2).
 */
import type { Challenge, Dyn, Env, OutKey } from "../challenge";
import { boardRig } from "../challenge";
import type { Board, Generator } from "../breadboard";
import type { LedColor } from "../leds";
import { Plaque } from "../plaque";
import { ALIM, FIN, alim, budget, CLIENTS, COLOR_NAME, pick, PILES, fV, sizeOf, type Gabarit, type Gen, type Rand } from "./outils";
import { aopDe, aopJouable, BAC, brochage, cap, ceilTo, ear, ENTREE, fC, fHz, floorTo, fNum, fOhm, IN, inter, LIAISON, npn, poseAop, scopeSur, signal, sine, sur } from "./amplis";

const nmos = { kind: "transistor", fet: "nmos" } as const;
const pmos = { kind: "transistor", fet: "pmos" } as const;
const jfet = { kind: "transistor", fet: "njfet" } as const;
/** Les quatre positions de deux interrupteurs indépendants : A est le plus à gauche sur la plaque, B le suivant. */
const AB: Env[] = [[false, false], [true, false], [false, true], [true, true]].map(([sw, sw2]) => ({ hot: false, dark: false, sw, sw2 }));
const DEUX_INTER = "Les deux interrupteurs sont indépendants : A est celui de gauche sur la plaque, B celui de droite.";

// ——— Niveau 1 ———

/** L'atténuateur : un pont diviseur devant l'écouteur ramène un signal trop fort à la bonne amplitude. */
function attenuateur(r: Rand, u: Set<string>, d: number): Gen | null {
  const [r1, r2] = pick(r, [[2200, 2200], [4700, 1000], [1000, 2200], [2200, 1000], [4700, 2200], [1000, 1000], [10000, 1000]] as const);
  const peak = pick(r, [1, 2, 3]);
  const f = pick(r, [500, 1000, 2000]);
  const p = new Plaque("c");
  p.wire("T-", "B-", "#222").r(r1, "T+", "L10").r(r2, "L10", "B-").add(ear, "L10", "B-");
  const gen: Generator = { wave: sine(peak, f), ohms: 50, label: `GBF · ${peak * 2} V crête à crête ∿ ${fHz(f)}` };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 12 });
  if (pp === null || pp < 0.15) return null;
  const k = (peak * 2) / pp;
  const lo = floorTo(pp * 0.88, 0.01), hi = ceilTo(pp * 1.12, 0.01);
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 12, plage: [lo, hi], texte: `L'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : le signal est divisé par ${fNum(k)} environ` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: "Le signal trop fort", client,
    pitch: "Un pont diviseur pour un signal : un gain plus petit que 1.",
    etapes: [
      "Le générateur est déjà branché entre T+ et T− : pas de pile dans ce sujet. Relie T− au rail −.",
      "Pose l'écouteur de 2 kΩ entre une colonne libre et le rail − : c'est la sortie.",
      "Fais un pont diviseur : une résistance R1 de T+ à cette colonne, une résistance R2 de cette colonne au rail −.",
      `Attention, l'écouteur est en parallèle sur R2 : c'est R2 et 2 kΩ ensemble qui forment le bas du pont. Vise une amplitude divisée par ${fNum(k)}.`,
      "Mets en marche : la fiche mesure l'amplitude crête à crête aux bornes de l'écouteur.",
    ],
    story: `${client} branche un écouteur de contrôle sur un générateur qui sort ${peak * 2} V crête à crête : beaucoup trop fort. Ramène le signal à ${fNum(pp, 2)} V crête à crête environ, avec deux résistances.`,
    specs: [`Le générateur (${fHz(f)}, ${peak * 2} V crête à crête) est entre T+ et T− ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`],
    ...signal(dyn), needs: { ecouteur: 1 },
    size: sizeOf(solution),
    tips: ["Gain d'un pont : bas / (haut + bas). Ici le bas, c'est R2 en parallèle avec les 2 kΩ de l'écouteur.", "Diviser une amplitude par 2, c'est perdre 6 dB ; par 10, c'est perdre 20 dB."],
    xpPerStar: 0,
  };
  return { famille: "attenuateur", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** Le détecteur : une diode et un condensateur retrouvent le son déposé sur la porteuse. */
function detecteur(r: Rand, u: Set<string>, d: number): Gen | null {
  const fa = pick(r, [800, 1000, 1200]);
  const fp = pick(r, [40000, 50000]);
  const C = pick(r, [100e-9, 100e-9, 47e-9]);
  const peak = pick(r, [3, 4]);
  const p = new Plaque("c");
  p.wire("T-", "B-", "#222").add({ kind: "diode" }, "T+", "L10").add(cap(C), "L10", "B-").add(ear, "L10", "B-");
  const am = { shape: "sine" as const, peak, freq: fp, am: { freq: fa, depth: 0.6 } };
  const gen: Generator = { wave: am, ohms: 50, label: `Station · porteuse ${fHz(fp)}, son ${fHz(fa)}` };
  const solution: Board = { ...p.board(), gen };
  const nSon = Math.ceil((fp / fa) * 4), nPort = 60;
  const son = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: nSon });
  const reste = sur(solution, { mesure: "pp", cible: "ecouteur", wave: sine(peak, fp), periodes: nPort });
  if (son === null || reste === null) return null;
  const min = floorTo(son * 0.85, 0.05), max = ceilTo(reste * 1.35, 0.05);
  if (min < max * 1.4 || min < 0.2) return null;
  const dyn: Dyn[] = [
    { mesure: "pp", cible: "ecouteur", periodes: nSon, plage: [min, 99], texte: `Station captée : l'écouteur reçoit au moins ${fNum(min, 2)} V crête à crête, c'est le son` },
    { mesure: "pp", cible: "ecouteur", wave: sine(peak, fp), periodes: nPort, plage: [0, max], texte: `Porteuse seule, sans son : il ne reçoit pas plus de ${fNum(max, 2)} V crête à crête, la porteuse est lissée` },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 1, title: "Du détecteur à l'oreille", client,
    pitch: "Une diode et un condensateur retrouvent le son caché dans la porteuse.",
    etapes: [
      "La station est déjà branchée entre T+ et T− : pas de pile dans ce sujet. Relie T− au rail −.",
      "Pose une diode en série depuis T+, bague du côté du montage : elle ne garde que les alternances positives de la porteuse.",
      "Derrière la diode, pose un condensateur vers le rail − : il comble les creux entre deux alternances de la porteuse.",
      "Branche l'écouteur de 2 kΩ en parallèle sur ce condensateur : c'est lui qui le décharge entre deux alternances.",
      `Choisis le condensateur : assez gros pour lisser la porteuse (${fHz(fp)}), assez petit pour suivre le son (${fHz(fa)}). Vise une constante de temps 2 kΩ × C entre les deux périodes.`,
      "Mets en marche : la fiche essaie la station avec son, puis la porteuse seule.",
    ],
    story: `${client} capte une station : une porteuse à ${fHz(fp)} dont l'amplitude suit le son (${fHz(fa)}). L'écouteur seul n'entend rien. Monte le détecteur de la radio : une diode, un condensateur, l'écouteur de 2 kΩ.`,
    specs: [`La station est entre T+ et T− ; l'écouteur de 2 kΩ est la sortie.`, ...dyn.map((x) => `${x.texte}.`)],
    ...signal(dyn), needs: { ecouteur: 1, condensateur: 1 },
    size: sizeOf(solution),
    tips: [`2 kΩ × ${fC(C)} = ${fNum(2000 * C * 1000, 2)} ms : entre la période de la porteuse (${fNum(1000 / fp, 3)} ms) et celle du son (${fNum(1000 / fa, 2)} ms).`, "Sans condensateur, l'écouteur reçoit toute la porteuse redressée, que l'oreille n'entend pas."],
    xpPerStar: 0,
  };
  return { famille: "detecteur", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

// ——— Niveau 2 ———

/** La paire différentielle : deux transistors jumeaux, émetteurs reliés, une résistance commune. */
function differentielle(r: Rand, u: Set<string>, d: number): Gen | null {
  const [rc, re] = pick(r, [[2200, 1000], [4700, 2200], [2200, 2200], [1000, 470], [1500, 1000]] as const);
  const peak = pick(r, [0.02, 0.03]);
  const f = pick(r, [2000, 3000, 4000]);
  const p = alim(new Plaque("c"), false);
  p.tri(npn("bc547"), 10, "L").tri(npn("bc547"), 16, "L").wire("L12", "L18").r(re, "L12", "B-").r(rc, "B+", "L10").r(rc, "B+", "L16")
    .r(10000, "B+", "L11").r(4700, "L11", "B-").r(10000, "B+", "L17").r(4700, "L17", "B-")
    .add(cap(LIAISON), IN, "L11").add(cap(LIAISON), "L16", "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f), ohms: 50, label: `Ligne · ${fNum(peak * 2000, 0)} mV crête à crête · ${fHz(f)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null || pp < peak * 2 * 3) return null;
  const gain = pp / (peak * 2);
  const lo = floorTo(pp * 0.8, 0.01), hi = ceilTo(pp * 1.2, 0.01);
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [lo, hi], texte: `L'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : l'écart entre les deux bases est amplifié environ ${fNum(gain, 0)} fois` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 2, title: "L'entrée de l'ampli", client,
    pitch: "Deux transistors jumeaux qui n'amplifient que l'écart entre leurs bases.",
    etapes: [
      ALIM(),
      "Pose deux BC547 côte à côte (face plate vers toi : collecteur, base, émetteur) et relie leurs deux émetteurs ensemble.",
      `Une seule résistance commune RE = ${fOhm(re)} va des émetteurs au rail −.`,
      `Chaque collecteur a sa résistance RC = ${fOhm(rc)} depuis le rail +.`,
      "Chaque base a son pont : 10 kΩ depuis le rail +, 4,7 kΩ vers le rail −. Les deux bases reposent ainsi à la même tension.",
      `La ligne est déjà branchée sur la colonne 3 : fais-la entrer sur la base du premier transistor par un condensateur de ${fC(LIAISON)}. La seconde base ne reçoit rien.`,
      `Sortie : un condensateur de ${fC(LIAISON)} entre le collecteur du second transistor et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} reçoit un signal faible (${fNum(peak * 2000, 0)} mV crête à crête) par une longue ligne. Monte l'étage d'entrée de l'ampli : une paire différentielle, qui amplifie l'écart entre ses deux bases et ignore ce qu'elles ont en commun.`,
    specs: [`La ligne (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`, "Deux transistors NPN forment la paire, émetteurs reliés."],
    ...signal(dyn), needs: { npn: 2, ecouteur: 1, condensateur: 2 },
    size: sizeOf(solution),
    tips: ["Ce que l'un des transistors prend en plus dans RE, l'autre le perd : la sortie se prend sur le second collecteur.", "Les deux ponts de base doivent être identiques, sinon la paire penche d'un côté au repos."],
    xpPerStar: 0,
  };
  return { famille: "differentielle", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** L'ampli bouclé : un NPN, un PNP, et deux résistances qui fixent le gain à 1 + Rf / Re. */
function boucle(r: Rand, u: Set<string>, d: number): Gen | null {
  const [rf, re] = pick(r, [[2200, 1000], [1000, 470], [1500, 220], [1500, 470], [3300, 470], [2200, 470], [4700, 1000]] as const);
  const vise = 1 + rf / re;
  const peak = vise > 6 ? 0.02 : 0.05;
  const f = pick(r, [2000, 3000, 4000]);
  const p = alim(new Plaque("c"), false);
  p.tri(npn("bc547"), 10, "L").tri({ kind: "transistor", bjt: "pnp", model: "bc557" }, 16, "L").r(10000, "B+", "L11").r(2200, "L11", "B-").r(2200, "B+", "L10").wire("L10", "L17").wire("L18", "B+", "#d33")
    .r(re, "L12", "B-").r(rf, "L16", "L12").r(1000, "L16", "B-")
    .add(cap(LIAISON), IN, "L11").add(cap(LIAISON), "L16", "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f), ohms: 50, label: `Radio · ${fNum(peak * 2000, 0)} mV crête à crête · ${fHz(f)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null) return null;
  const gain = pp / (peak * 2);
  // Le gain mesuré doit suivre les deux résistances : sinon l'étage sature et le sujet ne prouve rien.
  if (gain < vise * 0.8 || gain > vise * 1.1) return null;
  const lo = floorTo(pp * 0.85, 0.01), hi = ceilTo(pp * 1.15, 0.01);
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [lo, hi], texte: `L'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : la radio est amplifiée environ ${fNum(gain)} fois` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 2, title: "L'ampli qui se surveille", client,
    pitch: "Deux transistors et un retour : ce sont deux résistances qui fixent le gain.",
    etapes: [
      ALIM(),
      "Premier étage : un BC547 (collecteur, base, émetteur), pont de base 10 kΩ depuis le rail + et 2,2 kΩ vers le rail −, résistance de collecteur de 2,2 kΩ depuis le rail +.",
      "Second étage : un BC557 (PNP, même ordre de pattes), émetteur au rail +, base reliée au collecteur du BC547, et 1 kΩ de son collecteur au rail −. Ce collecteur est la sortie.",
      `Le retour : Re de l'émetteur du BC547 au rail −, et Rf de la sortie à ce même émetteur. Le gain vaut à peu près 1 + Rf / Re : vise ${fNum(vise)}.`,
      `La radio est déjà branchée sur la colonne 3 : fais-la entrer sur la base du BC547 par un condensateur de ${fC(LIAISON)}.`,
      `Sortie : un condensateur de ${fC(LIAISON)} entre le collecteur du BC557 et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} veut un ampli dont le gain ne dépende plus des transistors : ${fNum(gain)} fois, pour une radio de ${fNum(peak * 2000, 0)} mV crête à crête. Boucle deux transistors : la sortie revient sur l'émetteur du premier.`,
    specs: [`La radio (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`, "Un NPN et un PNP, bouclés par deux résistances."],
    ...signal(dyn), needs: { npn: 1, pnp: 1, ecouteur: 1, condensateur: 2 },
    size: sizeOf(solution),
    tips: [`1 + Rf / Re : ${fOhm(rf)} et ${fOhm(re)} donnent ${fNum(vise)}. Le gain réel est un peu en dessous, parce que le gain de boucle n'est pas infini.`, "Le retour arrive sur l'émetteur, pas sur la base : c'est ce qui le rend négatif."],
    xpPerStar: 0,
  };
  return { famille: "boucle", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

// ——— Niveau 3 ———

/** Le suiveur de source : le JFET ne prend rien à une source fragile. */
function suiveurSource(r: Rand, u: Set<string>, d: number): Gen | null {
  const rs = pick(r, [2200, 4700, 1000]);
  const src = pick(r, [10000, 22000, 15000]);
  const peak = pick(r, [0.4, 0.5]);
  const f = pick(r, [2000, 3000]);
  const p = alim(new Plaque("c"), false);
  p.tri(jfet, 10, "L").wire("L12", "B+", "#d33").r(rs, "L10", "B-").r(10000, "L11", "B-").add(cap(LIAISON), IN, "L11").add(cap(LIAISON), "L10", "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f), ohms: src, label: `Fouet · ${fNum(peak * 2, 1)} V crête à crête · résistance interne ${fOhm(src)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null) return null;
  const min = floorTo(pp * 0.85, 0.01);
  const direct = (2 * peak * 2000) / (2000 + src);
  if (min < direct * 1.5) return null;
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [min, 99], texte: `L'écouteur reçoit au moins ${fNum(min, 2)} V crête à crête (branché directement, il n'en aurait que ${fNum(direct, 2)})` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 3, title: "L'antenne active", client,
    pitch: "Un JFET en suiveur de source : sa grille ne consomme rien.",
    etapes: [
      ALIM(),
      "Pose le J113 (face plate vers toi : source, grille, drain) : son drain au rail +.",
      `Résistance de source de ${fOhm(rs)} entre la source et le rail − : c'est sur elle que le signal ressort.`,
      "Tiens la grille : une résistance de 10 kΩ de la grille au rail − (c'est la plus grande du bac).",
      `Le fouet est déjà branché sur la colonne 3 (résistance interne ${fOhm(src)}) : fais-le entrer sur la grille par un condensateur de ${fC(LIAISON)}.`,
      `Sortie : un condensateur de ${fC(LIAISON)} entre la source et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} remplace son grand fil d'antenne par un petit fouet : ${fNum(peak * 2, 1)} V crête à crête, mais ${fOhm(src)} de résistance interne. Sur l'écouteur de 2 kΩ, il ne reste presque rien. Glisse un JFET en suiveur de source.`,
    specs: [`Le fouet (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`, "Un JFET monté en suiveur de source fait le travail."],
    ...signal(dyn), needs: { njfet: 1, ecouteur: 1, condensateur: 2 },
    size: sizeOf(solution),
    tips: ["Suiveur de source : drain au +, signal sur la grille, sortie sur la source.", "Le suiveur perd un peu de signal : son gain reste sous 1, mais il fournit le courant que le fouet n'a pas."],
    xpPerStar: 0,
  };
  return { famille: "suiveur-source", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** L'interrupteur de signal : un MOSFET en série laisse passer ou coupe le son, commandé par sa grille. */
function commutateur(r: Rand, u: Set<string>, d: number): Gen | null {
  const peak = pick(r, [0.3, 0.5]);
  const off = pick(r, [2, 3]);
  const f = pick(r, [1000, 2000, 3000]);
  const p = alim(new Plaque("c"), false);
  p.tri(nmos, 10, "L").wire(IN, "L10").r(10000, "L12", "B-").add(cap(LIAISON), "L12", "H26").add(ear, "H26", "B-").add(inter, "B+", "L11").r(10000, "L11", "B-");
  const gen: Generator = { wave: sine(peak, f, off), ohms: 50, label: `Lecteur · ${fNum(peak * 2, 1)} V crête à crête · ${fHz(f)}, autour de ${off} V`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const passe = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30, sw: true });
  const coupe = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30, sw: false });
  if (passe === null || coupe === null || coupe > 0.02) return null;
  const min = floorTo(passe * 0.85, 0.05);
  if (min < 0.2) return null;
  const dyn: Dyn[] = [
    { mesure: "pp", cible: "ecouteur", periodes: 30, sw: true, plage: [min, 99], texte: `Interrupteur fermé : le son passe, l'écouteur reçoit au moins ${fNum(min, 2)} V crête à crête` },
    { mesure: "pp", cible: "ecouteur", periodes: 30, sw: false, plage: [0, 0.05], texte: "Interrupteur ouvert : le son est coupé, pas plus de 0,05 V crête à crête" },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 3, title: "Le sélecteur d'entrée", client,
    pitch: "Un MOSFET en série avec le signal : un interrupteur qu'une tension commande.",
    etapes: [
      ALIM(),
      "Pose le 2N7000 (face plate vers toi : source, grille, drain) en série avec le signal : le lecteur, déjà branché sur la colonne 3, arrive sur sa source.",
      "Une résistance de 10 kΩ du drain au rail − : elle donne un repos à la sortie quand le MOSFET est ouvert.",
      "Commande : l'interrupteur va du rail + à la grille, et une résistance de 10 kΩ ramène la grille au rail − quand il est ouvert.",
      `Sortie : un condensateur de ${fC(LIAISON)} entre le drain et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      "Mets sous tension : la fiche mesure l'écouteur interrupteur fermé, puis ouvert.",
    ],
    story: `${client} veut couper ou laisser passer le lecteur (${fNum(peak * 2, 1)} V crête à crête, autour de ${off} V) sans faire courir le son jusqu'au bouton : le bouton ne commande qu'une grille, c'est un MOSFET qui fait l'interrupteur.`,
    specs: [`Le lecteur (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, ...dyn.map((x) => `${x.texte}.`), "Un MOSFET N est en série avec le signal ; l'interrupteur ne touche que sa grille."],
    ...signal(dyn), needs: { nmos: 1, inter: 1, ecouteur: 1 },
    size: sizeOf(solution),
    tips: ["Le MOSFET conduit tant que sa grille est 2 V au-dessus du signal : grille à 9 V, le signal peut monter jusqu'à 7 V environ.", "Grille à 0 V : plus de canal, le signal ne passe pas."],
    xpPerStar: 0,
  };
  return { famille: "commutateur", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** Les portes à deux entrées : NON-ET (P en parallèle, N en série) ou NON-OU (P en série, N en parallèle). */
function porte(r: Rand, u: Set<string>, d: number): Gen | null {
  const nand = r() < 0.5;
  const c = pick(r, ["rouge", "jaune", "vert"] as LedColor[]);
  const R = 680;
  const p = alim(new Plaque("c"), false);
  p.tri(pmos, 10, "L").tri(pmos, 14, "L").tri(nmos, 20, "L").tri(nmos, 24, "L");
  if (nand) p.wire("L10", "B+", "#d33").wire("L14", "B+", "#d33").wire("L12", "L16").wire("L16", "L22").wire("L20", "L26").wire("L24", "B-", "#222");
  else p.wire("L10", "B+", "#d33").wire("L12", "L14").wire("L20", "B-", "#222").wire("L24", "B-", "#222").wire("L16", "L22").wire("L22", "L26");
  // Entrée A : grilles du premier P et du premier N. Entrée B : grilles des seconds.
  p.wire("H11", "L11").wire("H11", "H21").wire("H21", "L21").wire("H15", "L15").wire("H15", "H25").wire("H25", "L25")
    .add(inter, "B+", "H11").r(10000, "H11", "B-").add(inter, "B+", "H15").r(10000, "H15", "B-")
    .r(R, "L16", "L30").led(c, "L30", "B-");
  const solution = p.board();
  const maxMA = budget(solution, AB, 1.25);
  const client = pick(r, CLIENTS);
  const nom = COLOR_NAME[c][0];
  const want = (e: Env) => ({ [`led:${c}`]: nand ? !(e.sw && e.sw2) : !(e.sw || e.sw2) });
  const challenge: Challenge = {
    id: "vs", level: 3, title: nand ? "La porte NON-ET" : "La porte NON-OU", client,
    pitch: nand ? "Quatre MOSFET : la sortie ne tombe que si les deux entrées sont à 1." : "Quatre MOSFET : la sortie ne monte que si les deux entrées sont à 0.",
    etapes: [
      ALIM(),
      "Pose deux BS250 (MOSFET P) puis deux 2N7000 (MOSFET N), face plate vers toi : source, grille, drain.",
      nand
        ? "En haut, les deux P en parallèle : leurs sources au rail +, leurs drains reliés ensemble, c'est la sortie. En bas, les deux N en série : le drain du premier à la sortie, sa source au drain du second, la source du second au rail −."
        : "En haut, les deux P en série : la source du premier au rail +, son drain à la source du second, le drain du second est la sortie. En bas, les deux N en parallèle : leurs drains à la sortie, leurs sources au rail −.",
      "Entrée A : relie la grille d'un P à la grille d'un N. Entrée B : relie les deux autres grilles ensemble.",
      "Chaque entrée a son interrupteur, du rail + à l'entrée, et sa résistance de 10 kΩ de l'entrée au rail −.",
      `Branche la ${nom} sur la sortie : une résistance, puis la LED, vers le rail −.`,
      "Mets sous tension : la fiche essaie les quatre positions des deux interrupteurs.",
    ],
    story: nand
      ? `${client} veut un voyant (${nom}) qui ne s'éteint que lorsque deux contacts sont fermés en même temps : capot fermé et antenne branchée. Construis la porte NON-ET avec quatre MOSFET.`
      : `${client} veut un voyant « tout est au repos » (${nom}) qui s'éteint dès qu'un des deux contacts se ferme. Construis la porte NON-OU avec quatre MOSFET.`,
    specs: [
      nand ? `La ${nom} est allumée, sauf quand les deux interrupteurs sont fermés ensemble.` : `La ${nom} n'est allumée que si les deux interrupteurs sont ouverts.`,
      DEUX_INTER,
      "Allumée, la LED reçoit entre 6 et 14 mA.",
      "Deux MOSFET P et deux MOSFET N forment la porte : les interrupteurs ne commandent que des grilles.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: `led:${c}` as OutKey, count: 1, name: nom }], envs: AB, want, led: [6, 14], maxMA, needs: { nmos: 2, pmos: 2, inter: 2 },
    size: sizeOf(solution),
    tips: [nand ? "Série en bas : il faut que les deux N conduisent pour tirer la sortie à 0." : "Série en haut : il faut que les deux P conduisent pour monter la sortie à 1.", "Ce qui est en série d'un côté est en parallèle de l'autre : il y a toujours un chemin et un seul."],
    xpPerStar: 0,
  };
  return { famille: "porte", challenge, solution, lecons: nand ? [] : ["3.8E"] };
}

/** Le pont en H : deux demi-ponts, la charge entre les deux. Deux LED tête-bêche montrent le sens du courant. */
function pontH(r: Rand, u: Set<string>, d: number): Gen | null {
  const [c1, c2] = pick(r, [["vert", "rouge"], ["jaune", "rouge"], ["vert", "jaune"]] as [LedColor, LedColor][]);
  const R = 680;
  const p = alim(new Plaque("c"), false);
  p.tri(pmos, 10, "L").wire("L10", "B+", "#d33").tri(nmos, 14, "L").wire("L14", "B-", "#222").wire("L11", "L15").wire("L12", "L16")
    .tri(pmos, 20, "L").wire("L20", "B+", "#d33").tri(nmos, 24, "L").wire("L24", "B-", "#222").wire("L21", "L25").wire("L22", "L26")
    .add(inter, "B+", "L11").r(10000, "L11", "B-").add(inter, "B+", "L21").r(10000, "L21", "B-")
    // A fermé : la sortie de gauche tombe, celle de droite reste haute, le courant va de droite à gauche.
    .r(R, "L16", "L30").led(c1, "L31", "L30").led(c2, "L30", "L31").wire("L31", "L26");
  const solution = p.board();
  const o = AB.map((e) => boardRig(solution).observe(e).leds);
  const on = (i: number, c: LedColor) => o[i].some((l) => l.color === c && l.lit);
  if (!(on(1, c1) && !on(1, c2) && on(2, c2) && !on(2, c1) && !on(0, c1) && !on(0, c2) && !on(3, c1) && !on(3, c2))) return null;
  const maxMA = budget(solution, AB, 1.25);
  const client = pick(r, CLIENTS);
  const n1 = COLOR_NAME[c1][0], n2 = COLOR_NAME[c2][0];
  const want = (e: Env) => ({ [`led:${c1}`]: !!e.sw && !e.sw2, [`led:${c2}`]: !e.sw && !!e.sw2 });
  const challenge: Challenge = {
    id: "vs", level: 3, title: "Le pont en H", client,
    pitch: "Deux demi-ponts, la charge au milieu : le courant passe dans un sens ou dans l'autre.",
    etapes: [
      ALIM(),
      "Demi-pont de gauche : un BS250 (source au rail +) et un 2N7000 (source au rail −), grilles reliées ensemble, drains reliés ensemble. Les drains sont sa sortie.",
      "Demi-pont de droite : le même, un peu plus loin sur la plaque.",
      "Chaque demi-pont a son interrupteur, du rail + à ses grilles, et une résistance de 10 kΩ des grilles au rail −.",
      `La charge va d'une sortie à l'autre : une résistance, puis les deux LED tête-bêche (en parallèle, l'une dans un sens, l'autre dans l'autre). Elles remplacent le moteur et montrent le sens du courant.`,
      `Oriente les LED : la ${n1} s'allume quand seul A est fermé, la ${n2} quand seul B est fermé.`,
      "Mets sous tension : la fiche essaie les quatre positions des deux interrupteurs.",
    ],
    story: `${client} veut faire tourner le moteur d'accord dans les deux sens. Sur le banc, deux LED tête-bêche remplacent le moteur : la ${n1} pour un sens, la ${n2} pour l'autre. Construis le pont en H avec quatre MOSFET.`,
    specs: [
      `Seul A fermé : la ${n1} est allumée, la ${n2} éteinte. Seul B fermé : c'est l'inverse.`,
      "Aucun fermé, ou les deux fermés : les deux LED sont éteintes, il n'y a pas de tension sur la charge.",
      DEUX_INTER,
      "Allumée, une LED reçoit entre 6 et 14 mA.",
      "Deux MOSFET P et deux MOSFET N forment le pont : les interrupteurs ne commandent que des grilles.",
      `La pile ne fournit jamais plus de ${maxMA} mA : jamais un P et le N du même côté ne conduisent ensemble.`,
    ],
    outputs: [{ key: `led:${c1}` as OutKey, count: 1, name: n1 }, { key: `led:${c2}` as OutKey, count: 1, name: n2 }], envs: AB, want, led: [6, 14], maxMA, needs: { nmos: 2, pmos: 2, inter: 2 },
    size: sizeOf(solution),
    tips: ["Chaque demi-pont est un inverseur : grilles reliées, le P et le N ne conduisent jamais ensemble, c'est ce qui interdit le court-circuit.", "Les deux sorties au même niveau : aucune tension sur la charge, le moteur serait freiné."],
    xpPerStar: 0,
  };
  return { famille: "pont-h", challenge, solution };
}

/** Le chargeur : un MOSFET laisse passer le courant, un NPN le dose en surveillant une petite résistance. */
function chargeur(r: Rand, u: Set<string>, d: number): Gen | null {
  const rs = pick(r, [33, 47, 100]);
  const c = pick(r, ["rouge", "jaune", "vert"] as LedColor[]);
  const p = alim(new Plaque("c"), false);
  // 2N7000 : source, grille, drain. BC547 : collecteur, base, émetteur.
  p.tri(nmos, 10, "L").tri(npn("bc547"), 16, "L").r(10000, "B+", "L11").wire("L11", "L16").wire("L17", "L10").wire("L18", "B-", "#222").r(rs, "L10", "B-").led(c, "B+", "L24").led(c, "L24", "L12");
  const solution = p.board();
  const mas = PILES.flatMap((e) => boardRig(solution).observe(e).leds.map((l) => l.mA));
  const lo = Math.floor(Math.min(...mas)) - 1, hi = Math.ceil(Math.max(...mas)) + 1;
  if (lo < 4 || hi / lo > 1.4 || hi > 26) return null;
  const maxMA = budget(solution, PILES, 1.2);
  const client = pick(r, CLIENTS);
  const label = `2 ${COLOR_NAME[c][1]}`;
  const challenge: Challenge = {
    id: "vs", level: 3, title: "Le chargeur à courant limité", client,
    pitch: "Un MOSFET qui laisse passer, un NPN qui le retient : le courant ne dépasse pas 0,65 V / Rs.",
    etapes: [
      ALIM(),
      "Pose le 2N7000 (source, grille, drain) et le BC547 (collecteur, base, émetteur).",
      "Ouvre le MOSFET : une résistance de 10 kΩ du rail + à sa grille.",
      `Mesure le courant : une petite résistance Rs de la source du MOSFET au rail −. Tout le courant de charge la traverse.`,
      "Le NPN surveille Rs : sa base sur la source du MOSFET, son émetteur au rail −, son collecteur sur la grille. Dès que Rs atteint 0,65 V, il retient la grille.",
      `Choisis Rs = 0,65 V / I pour un courant de ${lo} à ${hi} mA.`,
      `La charge : les ${label} en série, du rail + au drain, sans autre résistance. Sur le banc, elles remplacent l'accu.`,
      "Mets sous tension : la fiche essaie la pile neuve et la pile usée.",
    ],
    story: `${client} veut recharger un accu sans l'abîmer : le courant doit rester le même, que l'alimentation soit à ${fV(9.6)} ou à ${fV(7.5)}. Une résistance seule ne suffit pas. Sur le banc, ${label} en série remplacent l'accu.`,
    specs: [
      `${label} en série, allumées.`,
      `Elles reçoivent entre ${lo} et ${hi} mA, sous ${fV(9.6)} comme sous ${fV(7.5)}.`,
      "Un MOSFET N laisse passer le courant, un transistor NPN le limite.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: `led:${c}` as OutKey, count: 2, name: COLOR_NAME[c][1] }], envs: PILES, want: () => ({ [`led:${c}`]: true }),
    led: [lo, hi], maxMA, needs: { nmos: 1, npn: 1 },
    size: sizeOf(solution),
    tips: [`Rs = 0,65 / I : ${fOhm(rs)} donne ${fNum(650 / rs, 0)} mA.`, "Le MOSFET chauffe à la place de la résistance : c'est lui qui absorbe la tension en trop."],
    xpPerStar: 0,
  };
  return { famille: "chargeur", challenge, solution };
}

// ——— Niveau 4 ———

/** Deux étages inverseurs : le gain se répartit, et le signal ressort à l'endroit. */
function deuxEtages(r: Rand, u: Set<string>, d: number): Gen | null {
  if (!u.has("lm358")) return null;
  const [r1, rf1, r2, rf2] = pick(r, [[2200, 4700, 2200, 10000], [1000, 2200, 2200, 10000], [2200, 4700, 1000, 4700], [1000, 4700, 2200, 4700], [2200, 10000, 4700, 10000]] as const);
  const g1 = rf1 / r1, g2 = rf2 / r2;
  const peak = g1 * g2 > 12 ? 0.03 : 0.05;
  const f = pick(r, [1000, 2000, 3000]);
  const p = alim(new Plaque("c"), false);
  // LM358 à la colonne 10 : A = sortie H10, − H11, + H12 ; B = sortie L11, − L12, + L13.
  p.opamp(10, "lm358").wire("H13", "B-", "#222").wire("L10", "B+", "#d33").r(10000, "B+", "L20").r(10000, "L20", "B-").wire("L20", "H12").wire("L20", "L13")
    .add(cap(LIAISON), IN, "H6").r(r1, "H6", "H11").r(rf1, "H10", "H11").r(r2, "H10", "L12").r(rf2, "L11", "L12").add(cap(LIAISON), "L11", "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f), ohms: 50, label: `Micro · ${fNum(peak * 2000, 0)} mV crête à crête · ${fHz(f)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null || pp < 0.3) return null;
  const lo = floorTo(pp * 0.85, 0.05), hi = ceilTo(pp * 1.15, 0.05);
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [lo, hi], texte: `L'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : le micro est amplifié environ ${fNum(g1 * g2)} fois` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 4, title: "Le gain en deux étages", client,
    pitch: "Deux inverseurs à la suite : les gains se multiplient, et le signal ressort à l'endroit.",
    etapes: [
      ALIM(),
      "Pose le LM358 à cheval sur la rainure, encoche à gauche : broche 8 au rail +, broche 4 au rail −. Moitié A : sortie 1, entrée − 2, entrée + 3. Moitié B : entrée + 5, entrée − 6, sortie 7.",
      "Masse du signal : deux résistances de 10 kΩ en pont entre les rails ; leur point milieu (4,5 V) va sur les deux entrées +.",
      `Premier étage (moitié A), gain ${fNum(g1)} : le micro, déjà branché sur la colonne 3, entre par un condensateur de ${fC(LIAISON)} puis R1 = ${fOhm(r1)} jusqu'à l'entrée −. Rf va de la sortie à l'entrée − : gain = Rf / R1.`,
      `Second étage (moitié B), gain ${fNum(g2)} : la sortie de A entre par ${fOhm(r2)} sur l'entrée − de B, sans condensateur (les deux étages reposent à 4,5 V). Sa Rf va de sa sortie à son entrée −.`,
      `Sortie : un condensateur de ${fC(LIAISON)} entre la sortie de B et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} a besoin d'un gain de ${fNum(g1 * g2)} sur un micro de ${fNum(peak * 2000, 0)} mV crête à crête, et d'un signal qui ressorte à l'endroit. Répartis le gain sur les deux moitiés d'un LM358 : ${fNum(g1)} puis ${fNum(g2)}.`,
    specs: [`Le micro (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`, "Les deux moitiés du LM358 travaillent, l'une derrière l'autre."],
    ...signal(dyn), needs: { aop: 1, ecouteur: 1, condensateur: 2 },
    size: sizeOf(solution),
    tips: [`Les gains se multiplient : ${fNum(g1)} × ${fNum(g2)} = ${fNum(g1 * g2)}.`, "Deux inversions à la suite : la sortie est dans le même sens que l'entrée."],
    xpPerStar: 0,
  };
  return { famille: "deux-etages", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** Le limiteur : deux diodes tête-bêche sur Rf. Un petit signal est amplifié, un gros est plafonné. */
function limiteur(r: Rand, u: Set<string>, d: number): Gen | null {
  const op = aopDe(r, u);
  if (!op) return null;
  const [rf, r1] = pick(r, [[10000, 1000], [4700, 1000], [10000, 2200], [4700, 470]] as const);
  const gain = rf / r1;
  const petit = gain > 6 ? 0.02 : 0.04, gros = pick(r, [0.5, 0.8, 1]);
  const f = pick(r, [1000, 2000, 3000]);
  const p = alim(new Plaque("c"), false);
  const a = poseAop(p, 10, op);
  p.r(10000, "B+", "L18").r(10000, "L18", "B-").wire("L18", a.inp)
    .add(cap(LIAISON), IN, "H6").r(r1, "H6", a.inm).r(rf, a.out, a.inm).add({ kind: "diode" }, a.inm, a.out).add({ kind: "diode" }, a.out, a.inm).add(cap(LIAISON), a.out, "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(gros, f), ohms: 50, label: `Micro · de ${fNum(petit * 2000, 0)} mV à ${fNum(gros * 2, 1)} V crête à crête · ${fHz(f)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const doux = sur(solution, { mesure: "pp", cible: "ecouteur", wave: sine(petit, f), periodes: 30 });
  const fort = sur(solution, { mesure: "pp", cible: "ecouteur", wave: sine(gros, f), periodes: 30 });
  if (doux === null || fort === null) return null;
  const lo = floorTo(doux * 0.85, 0.01), hi = ceilTo(doux * 1.15, 0.01), plafond = ceilTo(fort * 1.1, 0.1);
  // Sans les diodes, le gros signal sortirait bien plus fort que le plafond : c'est ce qui les rend obligatoires.
  if (Math.min(gros * 2 * gain, 6) < plafond * 1.5 || doux < petit * 2 * gain * 0.8) return null;
  const dyn: Dyn[] = [
    { mesure: "pp", cible: "ecouteur", wave: sine(petit, f), periodes: 30, plage: [lo, hi], texte: `Voix douce (${fNum(petit * 2000, 0)} mV crête à crête) : l'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V, elle est amplifiée ${fNum(gain)} fois` },
    { mesure: "pp", cible: "ecouteur", wave: sine(gros, f), periodes: 30, plage: [0, plafond], texte: `Cri (${fNum(gros * 2, 1)} V crête à crête) : l'écouteur ne reçoit pas plus de ${fNum(plafond)} V crête à crête` },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 4, title: "Le limiteur", client,
    pitch: "Deux diodes dans la boucle : au-delà de 0,7 V, le gain s'effondre.",
    etapes: [
      ALIM(),
      brochage(op),
      "Masse du signal : deux résistances de 10 kΩ en pont entre les rails ; leur point milieu (4,5 V) va sur l'entrée +.",
      `Monte un inverseur de gain ${fNum(gain)} : le micro, déjà branché sur la colonne 3, entre par un condensateur de ${fC(LIAISON)} puis R1 jusqu'à l'entrée − ; Rf va de la sortie à l'entrée −.`,
      "Pose deux diodes en parallèle sur Rf, tête-bêche : l'une dans un sens, l'autre dans l'autre. Dès que la sortie s'écarte de 0,7 V du repos, une diode conduit et court-circuite Rf.",
      `Sortie : un condensateur de ${fC(LIAISON)} entre la sortie de l'AOP et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      "Mets sous tension : la fiche essaie la voix douce, puis le cri.",
    ],
    story: `${client} a un animateur qui chuchote puis crie dans le même micro. Amplifie la voix douce ${fNum(gain)} fois, mais plafonne le cri avant qu'il ne sature la suite : un AOP et deux diodes.`,
    specs: [`Le micro (${fHz(f)}) entre sur la colonne 3 ; l'écouteur de 2 kΩ est la sortie.`, ...dyn.map((x) => `${x.texte}.`)],
    ...signal(dyn), needs: { aop: 1, ecouteur: 1, condensateur: 2 },
    size: sizeOf(solution),
    tips: ["Deux diodes, parce que le signal s'écarte du repos dans les deux sens.", `Gain = Rf / R1 : ${fOhm(rf)} et ${fOhm(r1)} pour la voix douce.`],
    xpPerStar: 0,
  };
  return { famille: "limiteur", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** Hacher le courant d'une LED : le générateur ouvre et ferme un 2N7000, l'éclat moyen suit le rapport cyclique. */
function hacheur(r: Rand, u: Set<string>, d: number): Gen | null {
  const c = pick(r, ["rouge", "jaune", "vert"] as LedColor[]);
  const duty = pick(r, d > 0.5 ? [0.2, 0.25, 0.4, 0.6] : [0.25, 0.5, 0.75]);
  const R = pick(r, [330, 470, 560, 680]);
  const f = pick(r, [200, 500, 1000]);
  const p = alim(new Plaque("c"), false);
  p.tri(nmos, 10, "L").wire(IN, "L11").r(10000, "L11", "B-").wire("L10", "B-").r(R, "B+", "H18").add({ kind: "led", color: c }, "H18", "L12");
  const wave = { shape: "square" as const, peak: 2.5, freq: f, offset: 2.5, duty };
  const gen: Generator = { wave, ohms: 50, label: `Commande · carré 0 à 5 V · ${fHz(f)} · en haut ${fNum(duty * 100, 0)} % du temps`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const moy = sur(solution, { mesure: "dc", cible: "led" }), crete = sur(solution, { mesure: "max", cible: "led" });
  if (moy === null || crete === null || crete > 28 || moy < 1.5) return null;
  const lo = floorTo(moy * 0.88, 0.1), hi = ceilTo(moy * 1.12, 0.1), plafond = Math.min(30, ceilTo(crete * 1.15, 1));
  const nom = COLOR_NAME[c][0];
  const dyn: Dyn[] = [
    { mesure: "dc", cible: "led", plage: [lo, hi], texte: `La ${nom} reçoit en moyenne entre ${fNum(lo, 1)} et ${fNum(hi, 1)} mA` },
    { mesure: "max", cible: "led", plage: [0, plafond], texte: `Quand elle est allumée, elle ne reçoit jamais plus de ${fNum(plafond, 0)} mA` },
  ];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 3, title: "L'éclat haché", client,
    pitch: "Un MOSFET qui s'ouvre et se ferme très vite : l'œil ne voit que la moyenne.",
    etapes: [
      ALIM(),
      "Pose le 2N7000, face plate vers toi : source, grille, drain. La source va au rail −.",
      `La commande est déjà branchée sur la colonne 3 : un carré de 0 à 5 V, en haut ${fNum(duty * 100, 0)} % du temps. Relie cette colonne à la grille, et ajoute 10 kΩ de la grille au rail − pour qu'elle ne reste jamais en l'air.`,
      `Branche la charge côté drain : une résistance du rail + à l'anode de la ${nom}, sa cathode sur le drain.`,
      `Choisis la résistance : courant moyen = courant quand la LED est allumée × ${fNum(duty, 2)}. Vise le courant allumé qui donne la moyenne demandée.`,
      "Mets sous tension : la fiche mesure le courant moyen de la LED, puis son courant le plus fort.",
    ],
    story: `${client} veut baisser l'éclat d'un voyant sans gaspiller dans une grosse résistance : hacher le courant. La commande reste en haut ${fNum(duty * 100, 0)} % du temps, à ${fHz(f)}, bien trop vite pour l'œil. Règle le courant allumé pour obtenir la moyenne voulue.`,
    specs: [`La commande (${fHz(f)}, 0 à 5 V, en haut ${fNum(duty * 100, 0)} % du temps) entre sur la colonne 3.`, ...dyn.map((x) => `${x.texte}.`)],
    ...signal(dyn), needs: { nmos: 1 },
    size: sizeOf(solution),
    tips: [`Courant moyen = courant allumé × rapport cyclique (${fNum(duty, 2)} ici).`, "Le MOSFET est soit grand ouvert, soit bloqué : il ne chauffe presque pas."],
    xpPerStar: 0,
  };
  return { famille: "hacheur", challenge, solution, gen };
}

/** Suiveur qui attaque un câble : sans résistance d'isolement, chaque front dépasse. */
function isolement(r: Rand, u: Set<string>, d: number): Gen | null {
  if (!u.has("tl071")) return null;
  const peak = pick(r, [0.2, 0.25, 0.3]);
  const iso = pick(r, [100, 150]);
  const c = 22e-9;
  const faire = (lien: number | null) => {
    const q = alim(new Plaque("c"), false);
    const b = poseAop(q, 10, "tl071");
    q.wire(IN, b.inp).wire(b.out, b.inm);
    if (lien) q.r(lien, b.out, "H26"); else q.wire(b.out, "H26");
    q.add(cap(c), "H26", "B-").add(ear, "H24", "B-").wire("H24", "H26");
    return q.board();
  };
  const gen: Generator = { wave: { shape: "square", peak, freq: 20000, offset: 4.5 }, ohms: 50, label: `Signal de test · carré de ${fNum(peak * 2, 1)} V autour de 4,5 V · 20 kHz`, at: ENTREE, points: 1000 };
  const solution: Board = { ...faire(iso), gen };
  const propre = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 5 });
  const direct = sur({ ...faire(null), gen }, { mesure: "pp", cible: "ecouteur", periodes: 5 });
  if (propre === null || direct === null) return null;
  const lo = floorTo(propre * 0.9, 0.01), hi = ceilTo(propre * 1.1, 0.01);
  // Sans la résistance, le dépassement sort nettement de la plage : c'est ce qui la rend obligatoire.
  if (direct < hi * 1.25) return null;
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 5, plage: [lo, hi], texte: `Au bout du câble, l'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : le carré arrive presque sans dépassement` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 4, title: "Le câble qui fait sonner", client,
    pitch: "Un câble est un condensateur : il retarde la sortie de l'AOP et mange sa marge de phase.",
    etapes: [
      ALIM(),
      brochage("tl071"),
      "Monte le TL071 en suiveur : le signal de test, déjà branché sur la colonne 3, va sur l'entrée + ; un fil relie la sortie à l'entrée −.",
      `Le câble : un condensateur de ${fC(c)} entre une colonne libre et le rail −, et l'écouteur de 2 kΩ en parallèle sur lui.`,
      `Entre la sortie de l'AOP et cette colonne, pose une résistance d'isolement de ${fOhm(iso)}. Un simple fil laisserait le carré dépasser à chaque front.`,
      "La contre-réaction se prend avant la résistance, directement sur la broche de sortie.",
      FIN,
    ],
    story: `${client} envoie un signal par un long câble blindé, et chaque front arrive avec un dépassement suivi d'oscillations. Vu de l'AOP, le câble est un condensateur de ${fC(c)}. Sépare-les par une petite résistance d'isolement.`,
    specs: [`Le signal de test (carré, 20 kHz, ${fNum(peak * 2, 1)} V crête à crête) entre sur la colonne 3 ; le câble est un condensateur de ${fC(c)} en parallèle sur l'écouteur de 2 kΩ.`, `${dyn[0].texte}.`],
    ...signal(dyn), needs: { aop: 1, ecouteur: 1, condensateur: 1 },
    size: sizeOf(solution),
    tips: ["Marge de phase trop faible : la sortie dépasse, puis oscille quelques fois avant de se poser.", `Avec ${fOhm(iso)}, l'AOP ne voit plus directement la capacité du câble.`],
    xpPerStar: 0,
  };
  return { famille: "isolement", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

/** Ampli casque : un AOP donne le gain, un push-pull BD139 / BD140 dans sa boucle donne le courant. */
function casque(r: Rand, u: Set<string>, d: number): Gen | null {
  const op = u.has("tl071") ? "tl071" as const : u.has("lm358") ? "lm358" as const : null;
  if (!op) return null;
  const [rf, r1] = pick(r, [[22000, 10000], [10000, 4700], [4700, 2200], [15000, 10000]] as const);
  const gain = rf / r1;
  const peak = pick(r, gain > 2 ? [0.7, 0.8] : [1, 1.1]);
  const f = pick(r, [1000, 2000]);
  const C = 220e-6;
  const p = alim(new Plaque("c"), false);
  const a = poseAop(p, 10, op);
  p.r(10000, "B+", "L24").r(10000, "L24", "B-").wire("L24", a.inp)
    .add(cap(LIAISON), IN, "H6").r(r1, "H6", a.inm)
    .tri(npn("bd139"), 16, "L").wire("L17", "B+", "#d33").tri({ kind: "transistor", bjt: "pnp", model: "bd140" }, 20, "L").wire("L21", "B-", "#222")
    .wire("L16", "L20").wire("L18", "L22").wire(a.out, "L18").r(rf, "L16", a.inm)
    .add(cap(C), "L16", "H28").add({ kind: "resistor", role: "ecouteur", ohms: 32 }, "H28", "B-");
  const gen: Generator = { wave: sine(peak, f), ohms: 50, label: `Console · ${fNum(peak * 2, 1)} V crête à crête · ${fHz(f)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const periodes = f === 1000 ? 25 : 45;
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes });
  // Sans le push-pull, l'AOP seul ne donne que 25 mA : 1,6 V crête à crête dans 32 Ω. Le sujet doit en demander nettement plus.
  if (pp === null || pp < 2.4 || pp < peak * 2 * gain * 0.8) return null;
  const lo = floorTo(pp * 0.88, 0.05), hi = ceilTo(pp * 1.12, 0.05);
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes, plage: [lo, hi], texte: `Le casque de 32 Ω reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : la console est amplifiée ${fNum(gain, 1)} fois, sans zone morte` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 4, title: "L'ampli casque", client,
    pitch: "L'AOP donne le gain, deux transistors de puissance dans sa boucle donnent le courant.",
    etapes: [
      ALIM(),
      brochage(op),
      "Masse du signal : deux résistances de 10 kΩ en pont entre les rails ; leur point milieu (4,5 V) va sur l'entrée +.",
      "Étage de sortie : un BD139 (collecteur au rail +) et un BD140 (collecteur au rail −), bases reliées ensemble, émetteurs reliés ensemble. La sortie de l'AOP va sur les deux bases.",
      `Gain de ${fNum(gain, 1)} : la console, déjà branchée sur la colonne 3, entre par un condensateur de ${fC(LIAISON)} puis R1 = ${fOhm(r1)} jusqu'à l'entrée −. Rf = ${fOhm(rf)} part des émetteurs, pas de la sortie de l'AOP : le push-pull est dans la boucle, l'AOP efface sa zone morte.`,
      `Sortie : un condensateur de ${fC(C)}, borne + sur les émetteurs, puis le casque de 32 Ω dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} veut écouter sa console au casque. Un casque de 32 Ω demande plus de courant qu'un AOP n'en donne : 25 mA, pas davantage. Ajoute un push-pull BD139 / BD140, et prends la contre-réaction après lui.`,
    specs: [`La console (${fHz(f)}) entre sur la colonne 3 ; le casque de 32 Ω est la sortie.`, `${dyn[0].texte}.`, "L'AOP seul ne suffit pas : il ne donne que 25 mA."],
    ...signal(dyn), needs: { aop: 1, ecouteur: 1, condensateur: 2 },
    size: sizeOf(solution),
    tips: ["Contre-réaction prise sur les émetteurs : l'AOP corrige lui-même les 0,65 V de chaque transistor.", `Gain = Rf / R1 : ${fOhm(rf)} et ${fOhm(r1)}.`],
    xpPerStar: 0,
  };
  return { famille: "casque", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes du casque") };
}

/** Amplificateur d'instrumentation sur deux LM358 : le gain d'abord (1 + 2 × R / RG), la soustraction ensuite. */
function instrumentation(r: Rand, u: Set<string>, d: number): Gen | null {
  if (!u.has("lm358")) return null;
  const [R, rg] = pick(r, [[10000, 10000], [10000, 4700], [22000, 10000], [10000, 2200]] as const);
  const gain = 1 + (2 * R) / rg;
  const peak = gain > 6 ? 0.05 : 0.1;
  const f = pick(r, [1000, 2000, 3000]);
  const p = alim(new Plaque("c"), false);
  // Premier LM358 à la colonne 10 (étage d'entrée), second à la colonne 16 (soustracteur, moitié A).
  p.opamp(10, "lm358").wire("H13", "B-", "#222").wire("L10", "B+", "#d33").opamp(16, "lm358").wire("H19", "B-", "#222").wire("L16", "B+", "#d33")
    .r(1000, "B+", "L22").r(1000, "L22", "B-")
    .wire(IN, "H12").wire("L22", "L13").r(R, "H10", "H11").r(R, "L11", "L12").r(rg, "H11", "L12")
    .r(10000, "H10", "H18").r(10000, "H18", "L22").r(10000, "L11", "H17").r(10000, "H17", "H16")
    .add(cap(LIAISON), "H16", "H26").add(ear, "H26", "B-");
  const gen: Generator = { wave: sine(peak, f, 4.5), ohms: 50, label: `Fil A du micro · ${fNum(peak * 2000, 0)} mV crête à crête autour de 4,5 V · ${fHz(f)}`, at: ENTREE };
  const solution: Board = { ...p.board(), gen };
  const pp = sur(solution, { mesure: "pp", cible: "ecouteur", periodes: 30 });
  if (pp === null || pp < 0.3 || pp < peak * 2 * gain * 0.8) return null;
  const lo = floorTo(pp * 0.88, 0.01), hi = ceilTo(pp * 1.12, 0.01);
  const dyn: Dyn[] = [{ mesure: "pp", cible: "ecouteur", periodes: 30, plage: [lo, hi], texte: `L'écouteur reçoit entre ${fNum(lo, 2)} et ${fNum(hi, 2)} V crête à crête : l'écart entre les deux fils est amplifié environ ${fNum(gain, 1)} fois` }];
  const client = pick(r, CLIENTS);
  const challenge: Challenge = {
    id: "vs", level: 4, title: "L'amplificateur d'instrumentation", client,
    pitch: "Deux suiveurs à gain reliés par une seule résistance, puis un soustracteur.",
    etapes: [
      ALIM(),
      "Pose deux LM358 à cheval sur la rainure, encoche à gauche : broche 8 au rail +, broche 4 au rail −. Moitié A : sortie 1, entrée − 2, entrée + 3. Moitié B : entrée + 5, entrée − 6, sortie 7.",
      "Fil B et masse du signal : deux résistances de 1 kΩ en pont entre les rails. Leur point milieu (4,5 V) joue le second fil du micro.",
      `Étage d'entrée, premier LM358 : le fil A, déjà branché sur la colonne 3, va sur l'entrée + de la moitié A ; le point milieu va sur l'entrée + de la moitié B. Une résistance R = ${fOhm(R)} de chaque sortie à son entrée −, et une seule résistance RG = ${fOhm(rg)} entre les deux entrées −.`,
      `Gain de l'étage d'entrée : 1 + 2 × R / RG = ${fNum(gain, 1)}. Les deux entrées + ne prennent rien aux fils.`,
      "Soustracteur, second LM358, quatre résistances de 10 kΩ : la sortie du côté A va par 10 kΩ sur l'entrée +, elle-même reliée au point milieu par 10 kΩ ; la sortie du côté B va par 10 kΩ sur l'entrée −, reliée à la sortie par 10 kΩ.",
      `Sortie : un condensateur de ${fC(LIAISON)} entre la sortie du soustracteur et l'écouteur de 2 kΩ, dont l'autre borne va au rail −.`,
      FIN,
    ],
    story: `${client} reçoit un micro par deux fils : le fil A porte ${fNum(peak * 2000, 0)} mV crête à crête de plus que le fil B. Amplifie cet écart ${fNum(gain, 1)} fois sans rien prendre aux fils : un amplificateur d'instrumentation, le gain d'abord, la soustraction ensuite.`,
    specs: [`Le fil A (${fHz(f)}, autour de 4,5 V) entre sur la colonne 3 ; le fil B est le point milieu d'un pont de 1 kΩ ; l'écouteur de 2 kΩ est la sortie.`, `${dyn[0].texte}.`, "Deux LM358 : trois moitiés travaillent."],
    ...signal(dyn), needs: { aop: 2, ecouteur: 1, condensateur: 1 },
    size: sizeOf(solution),
    tips: [`Gain = 1 + 2 × R / RG : avec ${fOhm(R)} et ${fOhm(rg)}, ${fNum(gain, 1)}.`, "Le soustracteur a un gain de 1 : ses quatre résistances sont égales."],
    xpPerStar: 0,
  };
  return { famille: "instrumentation", challenge, solution, gen, scope: scopeSur(u, "ecouteur", "aux bornes de l'écouteur") };
}

const son = (u: Set<string>) => u.has("condensateur") && u.has("ecouteur");
export const GABARITS_COMPLETS: Gabarit[] = [
  // Niveau 1 : sections 4 (signaux) et 9 (la radio).
  { famille: "attenuateur", lecons: ["4C", "4F"], signaux: true, nom: "Atténuateur", bonus: 1.2, gen: attenuateur, poids: (u, d) => (u.has("gbf") && u.has("ecouteur") ? 0.5 + 0.1 * d : 0) },
  { famille: "detecteur", lecons: ["9B", "9E"], signaux: true, nom: "Détecteur de la radio", bonus: 1.5, gen: detecteur, poids: (u, d) => (u.has("gbf") && u.has("diode") && son(u) ? 0.4 + 0.4 * d : 0) },
  // Niveau 2 : sections 6 (paire différentielle) et 8 (contre-réaction).
  { famille: "differentielle", lecons: ["2.6B", "2.6D"], nom: "Paire différentielle", bonus: 1.9, bac: BAC, gen: differentielle, poids: (u, d) => (u.has("bc547") && son(u) ? 0.2 + 0.7 * d : 0) },
  { famille: "boucle", lecons: ["2.8B", "2.8E"], nom: "Ampli bouclé", bonus: 2, bac: BAC, gen: boucle, poids: (u, d) => (u.has("bc547") && u.has("bc557") && son(u) ? 0.2 + 0.7 * d : 0) },
  // Niveau 3 : sections 2, 5, 8, 9 et 10.
  { famille: "suiveur-source", lecons: ["3.2D", "3.2F"], nom: "Suiveur de source", bonus: 1.5, bac: BAC, gen: suiveurSource, poids: (u, d) => (u.has("j113") && son(u) ? 0.4 + 0.4 * d : 0) },
  { famille: "commutateur", lecons: ["3.5A", "3.5B"], nom: "Interrupteur de signal", bonus: 1.6, bac: BAC, gen: commutateur, poids: (u, d) => (u.has("2n7000") && u.has("inter") && son(u) ? 0.4 + 0.4 * d : 0) },
  { famille: "porte", lecons: ["3.8B", "3.8D"], nom: "Porte à deux entrées", bonus: 1.9, gen: porte, poids: (u, d) => (u.has("2n7000") && u.has("bs250") && u.has("inter") ? 0.3 + 0.6 * d : 0) },
  { famille: "pont-h", lecons: ["3.8B", "3.9B", "3.9C"], nom: "Pont en H", bonus: 2, gen: pontH, poids: (u, d) => (u.has("2n7000") && u.has("bs250") && u.has("inter") ? 0.3 + 0.6 * d : 0) },
  { famille: "chargeur", lecons: ["3.10B", "3.10C"], nom: "Chargeur à courant limité", bonus: 1.7, gen: chargeur, poids: (u, d) => (u.has("2n7000") && u.has("bc547") ? 0.3 + 0.5 * d : 0) },
  // Niveau 4 : sections 3, 6 et 8.
  { famille: "deux-etages", lecons: ["4.2D", "4.3D", "4.6G"], nom: "Deux étages", bonus: 1.9, bac: BAC, gen: deuxEtages, poids: (u, d) => (u.has("lm358") && son(u) ? 0.3 + 0.6 * d : 0) },
  { famille: "hacheur", lecons: ["3.6E", "3.6F"], signaux: true, nom: "Hacheur", bonus: 1.5, gen: hacheur, poids: (u, d) => (u.has("2n7000") && u.has("gbf") && u.has("led") ? 0.3 + 0.4 * d : 0) },
  { famille: "isolement", lecons: ["4.10D", "4.10E", "4.10F"], signaux: true, nom: "Résistance d'isolement", bonus: 1.8, bac: BAC, gen: isolement, poids: (u, d) => (u.has("tl071") && son(u) && u.has("gbf") ? 0.2 + 0.5 * d : 0) },
  { famille: "casque", lecons: ["4.2D", "4.5D", "4.6B", "4.6C", "4.6D"], signaux: true, nom: "Ampli casque", bonus: 2.1, bac: BAC, gen: casque, poids: (u, d) => ((u.has("tl071") || u.has("lm358")) && u.has("bd139") && u.has("bd140") && son(u) && u.has("gbf") ? 0.1 + 0.7 * d : 0) },
  { famille: "instrumentation", lecons: ["4.3E", "4.4E", "4.4F"], nom: "Amplificateur d'instrumentation", bonus: 2.1, bac: BAC, gen: instrumentation, poids: (u, d) => (u.has("lm358") && son(u) ? 0.1 + 0.7 * d : 0) },
  { famille: "limiteur", lecons: ["4.2D", "4.5B", "4.8G"], nom: "Limiteur", bonus: 1.9, bac: BAC, gen: limiteur, poids: (u, d) => (aopJouable(u) && u.has("diode") ? 0.3 + 0.6 * d : 0) },
];
