/**
 * Les gabarits « AOP » (v4.52) : les amplificateurs opérationnels du niveau 4, jugés à l'arrêt.
 * Deux idées du studio de la radio : le voyant « À l'antenne » (un comparateur commandé par le bouton du micro)
 * et le VU-mètre à deux LED (deux comparateurs et une échelle de seuils). Un LM358 sert les deux :
 * broche 1 = sortie A, 2 = entrée − A, 3 = entrée + A, 4 = V−, 5 = entrée + B, 6 = entrée − B, 7 = sortie B, 8 = V+.
 * Le MCP6002, rangé au bac s'il est dans la collection, est un leurre sur la pile 9 V (il y claque) ; il a son sujet à lui, sur un rail de 4,7 V.
 */
import type { Challenge, Env } from "../challenge";
import type { LedColor } from "../leds";
import { Plaque } from "../plaque";
import { ALIM, FIN, alim, budget, CLIENTS, COLOR_NAME, pick, plural, resistorFor, sizeOf, SW, VS_RESISTORS, type Gabarit, type Gen, type Rand } from "./outils";

const COULEURS: LedColor[] = ["rouge", "jaune", "vert", "blanc"];
const inter = { kind: "resistor", role: "inter", closed: false } as const;
/** Ce que donne la sortie haute d'un LM358 sur la pile : environ 1,5 V sous le +. */
const HAUT = [7.5];

/** Pose un LM358 à la colonne c et l'alimente : V− (H c+3) au rail −, V+ (L c) au rail +. */
function lm358(p: Plaque, c: number) {
  p.opamp(c, "lm358").wire(`H${c + 3}`, "B-", "#222").wire(`L${c}`, "B+", "#d33");
  return { outA: `H${c}`, inmA: `H${c + 1}`, inpA: `H${c + 2}`, outB: `L${c + 1}`, inmB: `L${c + 2}`, inpB: `L${c + 3}` };
}

const TIPS_LM358 = "LM358, encoche à gauche : broche 1 (sortie A) en bas à gauche, puis 2 (−A), 3 (+A), 4 (V−) ; en haut, de droite à gauche, 5 (+B), 6 (−B), 7 (sortie B), 8 (V+).";

/**
 * Le voyant « À l'antenne » : le bouton du micro amène le + sur l'entrée + d'un comparateur (tirée au − par 10 kΩ),
 * le seuil de 4,5 V vient d'un pont. Rangs hauts : l'autre moitié du LM358, entrées croisées, allume « micro coupé ».
 */
function antenne(r: Rand, d: number): Gen | null {
  const n = 1 + Math.floor(r() * (1 + d));
  const c = pick(r, COULEURS);
  const coupe = d > 0.4 && r() < 0.3 + 0.6 * d;
  const c2 = pick(r, COULEURS.filter((x) => x !== c));
  const range: [number, number] = pick(r, [[6, 14], [8, 16], [5, 12]] as [number, number][]);
  const ohms = resistorFor([c], range, HAUT), ohms2 = resistorFor([c2], [5, 14], HAUT);
  if (!ohms || !ohms2) return null;
  const p = alim(new Plaque("o"), false);
  const u = lm358(p, 10);
  p.r(10000, "B+", u.inmA).r(10000, u.inmA, "B-");
  p.add(inter, "B+", u.inpA).r(10000, u.inpA, "B-");
  let col = 18;
  for (let k = 0; k < n; k++, col += 4) p.r(ohms, u.outA, `H${col}`).led(c, `H${col}`, `H${col + 1}`).wire(`H${col + 1}`, "B-", "#222");
  if (coupe) {
    p.wire(u.inmA, u.inpB).wire(u.inpA, u.inmB);
    p.r(ohms2, u.outB, "L18").led(c2, "L18", "L19").wire("L19", "B-", "#222");
  }
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.25);
  const client = pick(r, CLIENTS);
  const label = plural(n, c), nom2 = COLOR_NAME[c2][0];
  const challenge: Challenge = {
    id: "vs", level: 4, title: coupe ? "Micro ouvert, micro coupé" : "Le voyant « À l'antenne »", client,
    pitch: "Un comparateur : sans contre-réaction, la sortie part franchement d'un rail à l'autre.",
    etapes: [
      ALIM(),
      "Pose le LM358 à cheval sur la rainure et alimente-le : broche 8 au rail +, broche 4 au rail −.",
      "Seuil : deux résistances de 10 kΩ en pont entre les rails ; leur point milieu (4,5 V) va sur l'entrée − (broche 2).",
      "Bouton du micro : l'interrupteur relie le rail + à l'entrée + (broche 3) ; une 10 kΩ ramène cette entrée au rail − quand il est ouvert.",
      `${n > 1 ? "Les LED, chacune avec sa résistance, vont" : "La LED et sa résistance vont"} de la sortie (broche 1) au rail − : compte 7,5 V en sortie haute.`,
      ...(coupe ? [`Voyant « micro coupé » (${nom2}) : sur l'autre moitié du LM358, avec les entrées croisées (seuil sur l'entrée +, bouton sur l'entrée −).`] : []),
      FIN,
    ],
    story: coupe
      ? `${client} équipe son studio : quand on ouvre le micro, ${label} « À l'antenne » ${n > 1 ? "s'allument" : "s'allume"} ; micro fermé, un voyant ${nom2.replace("LED ", "")} « micro coupé » prend le relais. Un AOP compare la tension du bouton à un seuil, l'autre moitié du boîtier fait l'inverse.`
      : `${client} veut un voyant « À l'antenne » au-dessus de la porte du studio. Le bouton du micro ne doit rien alimenter : il donne une tension à un AOP monté en comparateur, et c'est la sortie de l'AOP qui allume ${label}.`,
    specs: [
      `Micro ouvert (interrupteur fermé) : ${label} ${n > 1 ? "allumées, chacune entre" : "allumée, entre"} ${range[0]} et ${range[1]} mA. Fermé : ${n > 1 ? "éteintes" : "éteinte"}.`,
      ...(coupe ? [`Micro fermé : le voyant « micro coupé » (${nom2}) s'allume, entre 5 et 14 mA ; micro ouvert, il s'éteint.`] : []),
      "Les LED sont alimentées par la sortie de l'AOP, pas par l'interrupteur.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: coupe ? [{ key: `led:${c}`, count: n, name: COLOR_NAME[c][n > 1 ? 1 : 0] }, { key: `led:${c2}`, count: 1, name: nom2 }] : [{ key: `led:${c}`, count: n, name: COLOR_NAME[c][n > 1 ? 1 : 0] }],
    envs: SW, want: (e) => ({ [`led:${c}`]: !!e.sw, ...(coupe ? { [`led:${c2}`]: !e.sw } : {}) }),
    led: [5, 16], ledBy: { [c]: range, ...(coupe ? { [c2]: [5, 14] as [number, number] } : {}) }, maxMA,
    needs: { inter: 1, aop: 1 },
    size: sizeOf(solution),
    tips: [
      TIPS_LM358,
      "Seuil : deux 10 kΩ en pont sur l'entrée −. Le bouton amène le + sur l'entrée +, tenue au − par 10 kΩ quand il est ouvert.",
      "La sortie haute d'un LM358 monte vers 7,5 V sur la pile : calcule la résistance de LED avec cette tension.",
      ...(coupe ? ["Pour l'inverse, l'autre moitié reçoit les mêmes tensions sur ses entrées croisées : le seuil sur l'entrée +, le bouton sur l'entrée −."] : []),
    ],
    xpPerStar: 0,
  };
  return { famille: "antenne", challenge, solution };
}

/**
 * Le VU-mètre à deux LED : un potentiomètre donne le niveau, une échelle de trois résistances donne deux seuils,
 * les deux moitiés du LM358 comparent. Niveau bas : tout éteint ; moyen : la LED basse ; fort : les deux.
 */
function vumetre(r: Rand, d: number): Gen | null {
  const bas = pick(r, ["vert", "jaune", "blanc"] as LedColor[]);
  const haut = pick(r, (["rouge", "jaune"] as LedColor[]).filter((x) => x !== bas));
  // L'échelle : trois résistances, seuils vers le tiers et les deux tiers (un peu décalés aux rangs hauts).
  const [ra, rb, rc] = d > 0.5 ? pick(r, [[4700, 10000, 10000], [10000, 10000, 4700], [2200, 4700, 2200]]) : [10000, 10000, 10000];
  const sHaut = (9 * (rb + rc)) / (ra + rb + rc), sBas = (9 * rc) / (ra + rb + rc);
  const range: [number, number] = pick(r, [[6, 14], [8, 16]] as [number, number][]);
  const o1 = resistorFor([bas], range, HAUT), o2 = resistorFor([haut], range, HAUT);
  if (!o1 || !o2) return null;
  const p = alim(new Plaque("v"), false);
  const u = lm358(p, 10);
  // Potentiomètre de niveau : patte a au −, patte b au +, curseur au milieu.
  p.tri({ kind: "resistor", role: "pot", ohms: 10000, ratio: 0.5 }, 3, "H").wire("H3", "B-", "#222").wire("H5", "B+", "#d33");
  p.wire("H4", u.inpA).wire("H4", u.inpB);
  p.r(ra, "B+", "H20").r(rb, "H20", "H22").r(rc, "H22", "B-");
  p.wire("H22", u.inmA).wire("H20", u.inmB);
  p.r(o1, u.outA, "H26").led(bas, "H26", "H27").wire("H27", "B-", "#222");
  p.r(o2, u.outB, "L26").led(haut, "L26", "L27").wire("L27", "B-", "#222");
  const envs: Env[] = [0, 0.5, 1].map((pot) => ({ hot: false, dark: false, pot }));
  const solution = p.board();
  const maxMA = budget(solution, envs, 1.25);
  const client = pick(r, CLIENTS);
  const nb = COLOR_NAME[bas][0], nh = COLOR_NAME[haut][0];
  const fr = (x: number) => x.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
  const challenge: Challenge = {
    id: "vs", level: 4, title: "Le VU-mètre à deux LED", client,
    pitch: "Deux comparateurs, une échelle de seuils : le niveau se lit d'un coup d'œil.",
    etapes: [
      ALIM(),
      "Pose le LM358 à cheval sur la rainure : broche 8 au rail +, broche 4 au rail −.",
      "Potentiomètre de niveau : une extrémité à chaque rail, le curseur sur les deux entrées + (broches 3 et 5).",
      `Échelle de seuils : trois résistances en série entre les rails (${ra / 1000} kΩ, ${rb / 1000} kΩ, ${rc / 1000} kΩ en partant du +). Le point du haut (${fr(sHaut)} V) va sur une entrée −, celui du bas (${fr(sBas)} V) sur l'autre.`,
      "Chaque sortie (broches 1 et 7) allume sa LED à travers une résistance, vers le rail −.",
      FIN,
    ],
    story: `${client} veut surveiller le niveau de sa table de mixage. Un potentiomètre de 10 kΩ joue le niveau du signal (patte de gauche au −, patte de droite au +). ${nb.replace("LED", "La LED")} s'allume au-dessus de ${fr(sBas)} V, ${nh.replace("LED", "la LED")} au-dessus de ${fr(sHaut)} V.`,
    specs: [
      `Potentiomètre au minimum : tout est éteint.`,
      `À mi-course (4,5 V) : ${nb} allumée, ${nh} éteinte.`,
      `Au maximum : les deux allumées, chacune entre ${range[0]} et ${range[1]} mA.`,
      `Seuils : ${fr(sBas)} V et ${fr(sHaut)} V, pris sur une échelle de trois résistances entre les rails.`,
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: `led:${bas}`, count: 1, name: nb }, { key: `led:${haut}`, count: 1, name: nh }],
    envs, want: (e) => ({ [`led:${bas}`]: (e.pot ?? 0) * 9 > sBas, [`led:${haut}`]: (e.pot ?? 0) * 9 > sHaut }),
    led: range, maxMA, needs: { pot: 1, aop: 1 },
    size: sizeOf(solution),
    tips: [
      TIPS_LM358,
      `Échelle : ${ra / 1000} kΩ du + au seuil haut, ${rb / 1000} kΩ jusqu'au seuil bas, ${rc / 1000} kΩ jusqu'au −.`,
      "Le curseur du potentiomètre va sur les deux entrées + ; chaque entrée − reçoit son seuil.",
    ],
    xpPerStar: 0,
  };
  return { famille: "vumetre", challenge, solution };
}

/**
 * Le voyant sur 4,7 V (v4.116) : le seul sujet où le MCP6002 est la bonne pièce. Une zener fabrique un petit rail de 4,7 V
 * depuis la pile ; l'AOP rail à rail y vit sans claquer, et sa sortie monte presque jusqu'à ce rail, ce qu'il faut
 * pour une LED blanche ou verte. Un LM358 s'y arrêterait 1,5 V plus bas ; la zener de 6,2 V ferait claquer le MCP6002.
 */
function basseTension(r: Rand, d: number): Gen | null {
  const vz = 4.7;
  const c = pick(r, d > 0.5 ? (["blanc", "vert"] as LedColor[]) : (["blanc", "vert", "jaune", "rouge"] as LedColor[]));
  const range: [number, number] = pick(r, [[5, 11], [6, 12], [4, 10]] as [number, number][]);
  const ohms = resistorFor([c], range, [vz - 0.1]);
  if (!ohms) return null;
  const inverse = d > 0.4 && r() < 0.5;
  // La zener garde quelques milliampères en plus de la LED, des ponts et de l'AOP.
  const rz = [...VS_RESISTORS].reverse().find((x) => (9 - vz) / x >= range[1] / 1000 + 0.006);
  if (!rz) return null;
  const p = alim(new Plaque("o"), false);
  p.r(rz, "B+", "L3").add({ kind: "diode", zener: vz }, "B-", "L3");
  p.opamp(10, "mcp6002").wire("H13", "B-", "#222").wire("L10", "L3", "#d33");
  const u = { outA: "H10", inmA: "H11", inpA: "H12" };
  const seuil = inverse ? u.inpA : u.inmA, bouton = inverse ? u.inmA : u.inpA;
  p.r(10000, "L3", seuil).r(10000, seuil, "B-");
  p.add(inter, "L3", bouton).r(10000, bouton, "B-");
  p.r(ohms, u.outA, "H18").led(c, "H18", "H19").wire("H19", "B-", "#222");
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.25);
  const client = pick(r, CLIENTS);
  const nom = COLOR_NAME[c][0];
  const challenge: Challenge = {
    id: "vs", level: 4, title: inverse ? "Le témoin de veille sur 4,7 V" : "Le voyant sur 4,7 V", client,
    pitch: "Un AOP rail à rail sur une petite tension : il ne tient pas la pile, mais sa sortie va d'un rail à l'autre.",
    etapes: [
      ALIM(),
      `Fabrique un rail de 4,7 V : une résistance de ${rz} Ω depuis le rail +, puis la zener de 4,7 V vers le rail −, bague (cathode) du côté de la résistance.`,
      "Pose le MCP6002 à cheval sur la rainure. Broche 8 sur le rail de 4,7 V, jamais sur la pile : il ne supporte que 6 V. Broche 4 au rail −.",
      `Seuil : deux résistances de 10 kΩ en pont entre le rail de 4,7 V et le rail − ; leur point milieu va sur l'entrée ${inverse ? "+ (broche 3)" : "− (broche 2)"}.`,
      `Bouton : l'interrupteur relie le rail de 4,7 V à l'entrée ${inverse ? "− (broche 2)" : "+ (broche 3)"} ; une 10 kΩ ramène cette entrée au rail − quand il est ouvert.`,
      `La ${nom} et sa résistance vont de la sortie (broche 1) au rail − : compte 4,6 V en sortie haute, pour ${range[0]} à ${range[1]} mA.`,
      FIN,
    ],
    story: inverse
      ? `${client} veut un témoin de veille sur son enregistreur de poche : la ${nom} reste allumée tant que le bouton est relâché et s'éteint quand on l'enfonce. L'électronique de l'appareil vit sur 4,7 V : c'est un AOP rail à rail qui compare et qui allume la LED.`
      : `${client} ajoute un voyant à un enregistreur de poche dont l'électronique vit sur 4,7 V. Le bouton donne une tension à un AOP rail à rail monté en comparateur, et c'est la sortie de l'AOP qui allume la ${nom}.`,
    specs: [
      inverse ? `Interrupteur ouvert : ${nom} allumée, entre ${range[0]} et ${range[1]} mA. Fermé : éteinte.` : `Interrupteur fermé : ${nom} allumée, entre ${range[0]} et ${range[1]} mA. Ouvert : éteinte.`,
      "L'AOP est alimenté par le rail de 4,7 V de la zener : aucun composant ne doit claquer.",
      "La LED est alimentée par la sortie de l'AOP, pas par l'interrupteur.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: `led:${c}`, count: 1, name: nom }],
    envs: SW, want: (e) => ({ [`led:${c}`]: inverse ? !e.sw : !!e.sw }),
    led: range, maxMA,
    needs: { inter: 1, aop: 1, zener: 1 },
    size: sizeOf(solution),
    tips: [
      "MCP6002, encoche à gauche : broche 1 (sortie A) en bas à gauche, puis 2 (−A), 3 (+A), 4 (V−) ; broche 8 (V+) en haut à gauche.",
      "Le MCP6002 claque au-dessus de 6 V : la zener de 4,7 V lui fait son rail, celle de 6,2 V est un piège.",
      "Sa sortie monte presque jusqu'à son rail + : un LM358 s'arrêterait 1,5 V plus bas, trop peu pour une LED blanche.",
      ...(inverse ? ["Pour l'inverse, croise les entrées : le seuil sur l'entrée +, le bouton sur l'entrée −."] : []),
    ],
    xpPerStar: 0,
  };
  return { famille: "basse-tension", challenge, solution, lecons: inverse ? ["4.1F"] : [] };
}

/** Les cartes d'AOP qui jouent sur la pile 9 V (le MCP6002 y claque). */
const aopJouable = (u: Set<string>) => u.has("lm358");

export const GABARITS_AOP: Gabarit[] = [
  { famille: "antenne", lecons: ["4.1E", "4.1F"], nom: "Voyant « À l'antenne »", bonus: 1.5, gen: (r, u, d) => antenne(r, d), poids: (u, d) => (aopJouable(u) && u.has("inter") ? 0.3 + 0.6 * d : 0) },
  { famille: "basse-tension", lecons: ["4.1E", "4.5F", "6I"], nom: "Voyant sur 4,7 V", bonus: 1.7, gen: (r, u, d) => basseTension(r, d), poids: (u, d) => (u.has("mcp6002") && u.has("zener") && u.has("inter") ? 0.3 + 0.5 * d : 0) },
  { famille: "vumetre", lecons: ["4.1E", "4.1H"], nom: "VU-mètre à deux LED", bonus: 1.6, gen: (r, u, d) => vumetre(r, d), poids: (u, d) => (aopJouable(u) && u.has("pot") ? 0.3 + 0.6 * d : 0) },
];
