/**
 * Les gabarits « FET » (v4.49) : les transistors à effet de champ du niveau 3, jugés à l'arrêt.
 * Chaque sujet tient en une idée de la radio nomade : une commande sans courant de grille (2N7000),
 * un interrupteur côté + (BS250), un voyant à courant constant (J113) et un moteur qu'un petit MOSFET
 * ne tiendrait pas (IRLZ44N). Brochages : TO-92 = source, grille, drain ; IRLZ44N = grille, drain, source.
 */
import { boardRig, type Challenge, type Env } from "../challenge";
import type { LedColor } from "../leds";
import { Plaque } from "../plaque";
import { ALIM, FIN, FROID_CHAUD, sait, alim, budget, CLIENTS, COLOR_NAME, JOUR_NUIT, moteur, pick, PILES, plural, resistorFor, sizeOf, SW, voyant, type Gabarit, type Gen, type Rand } from "./outils";

const COULEURS: LedColor[] = ["rouge", "jaune", "vert", "blanc"];
const nmos = { kind: "transistor", fet: "nmos" } as const;
const inter = { kind: "resistor", role: "inter", closed: false } as const;

/**
 * Marche / veille : un interrupteur commande des LED par un 2N7000, grille tenue au − par 10 kΩ.
 * Rangs hauts : un second 2N7000 inverse le premier pour allumer un voyant de veille quand tout est éteint.
 */
function veille(r: Rand, u: Set<string>, d: number): Gen | null {
  const n = 1 + Math.floor(r() * (1 + 2 * d));
  const c = pick(r, COULEURS);
  const inverse = sait(u, "3.8A") && d > 0.4 && r() < 0.3 + 0.6 * d;
  const c2 = pick(r, COULEURS.filter((x) => x !== c));
  const ohms = resistorFor([c], [8, 18], [9]);
  const ohms2 = resistorFor([c2], [6, 16], [9]);
  if (!ohms || !ohms2) return null;
  const p = alim(new Plaque("m"), false);
  // L'interrupteur amène le + sur la grille ; 10 kΩ la ramènent au − quand il est ouvert.
  p.add(inter, "B+", "H3").r(10000, "H3", "B-");
  // 2N7000 en L10 : source L10, grille L11, drain L12.
  p.tri(nmos, 10, "L").wire("L10", "B-", "#222").wire("H3", "L11");
  let col = 16;
  for (let k = 0; k < n; k++, col += 4) p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "L12");
  if (inverse) {
    // Le drain du premier, tiré au + par 10 kΩ, commande la grille du second : veille allumée quand le premier est bloqué.
    p.wire("L12", "H12").r(10000, "B+", "H12").tri(nmos, 28, "L").wire("L28", "B-", "#222").wire("H12", "L29");
    p.r(ohms2, "B+", "H34").led(c2, "H34", "H35").wire("H35", "L30");
  }
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.25);
  const client = pick(r, CLIENTS);
  const label = plural(n, c);
  const nom2 = COLOR_NAME[c2][0];
  const challenge: Challenge = {
    id: "vs", level: 3, title: inverse ? "Le bouton marche / veille" : "La commande sans courant", client,
    pitch: "Un interrupteur qui ne fournit aucun courant : la grille suffit.",
    etapes: [
      ALIM(),
      "Pose le 2N7000 (face plate vers toi : source, grille, drain) : la source au rail −.",
      `Monte ${n > 1 ? "les LED, chacune avec sa résistance," : "la LED et sa résistance"} entre le rail + et le drain, pour 8 à 18 mA.`,
      "L'interrupteur relie le rail + à la grille ; une résistance de 10 kΩ entre la grille et le rail − la ramène à 0 V quand il s'ouvre.",
      ...(inverse ? [`Voyant de veille (${nom2}) : un second 2N7000, dont la grille est reliée au drain du premier, tiré au rail + par 10 kΩ. Quand le premier conduit, le second se bloque.`] : []),
      FIN,
    ],
    story: inverse
      ? `${client} veut un vrai bouton marche / veille : en marche, ${label} ; en veille, un seul voyant (${nom2}). Le bouton ne doit porter aucun courant de LED, ce sont des MOSFET qui commutent.`
      : `${client} veut commander ${label} par un minuscule interrupteur qui ne supporte presque aucun courant : il ne doit attaquer qu'une grille de MOSFET.`,
    specs: [
      `Interrupteur fermé : ${label} ${n > 1 ? "allumées, entre 8 et 18 mA chacune" : "allumée, entre 8 et 18 mA"}. Ouvert : ${n > 1 ? "éteintes" : "éteinte"}.`,
      ...(inverse ? [`Interrupteur ouvert : le voyant de veille (${nom2}) s'allume, entre 6 et 16 mA ; fermé, il s'éteint.`] : []),
      "Interrupteur ouvert, la grille ne doit pas rester en l'air : une résistance la ramène au −.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: inverse ? [{ key: `led:${c}`, count: n, name: COLOR_NAME[c][n > 1 ? 1 : 0] }, { key: `led:${c2}`, count: 1, name: nom2 }] : [{ key: `led:${c}`, count: n, name: COLOR_NAME[c][n > 1 ? 1 : 0] }],
    envs: SW, want: (e) => ({ [`led:${c}`]: !!e.sw, ...(inverse ? { [`led:${c2}`]: !e.sw } : {}) }),
    led: [6, 18], ledBy: { [c]: [8, 18] as [number, number], ...(inverse ? { [c2]: [6, 16] as [number, number] } : {}) }, maxMA,
    needs: { inter: 1, nmos: inverse ? 2 : 1 },
    size: sizeOf(solution),
    tips: [
      "2N7000, face plate vers soi : source, grille, drain. Source au −, LED et résistances entre le + et le drain.",
      "L'interrupteur relie la grille au + ; 10 kΩ entre grille et source la bloquent quand il s'ouvre.",
      ...(inverse ? ["Le drain du premier, tiré au + par 10 kΩ, attaque la grille du second : quand l'un conduit, l'autre est bloqué."] : []),
    ],
    xpPerStar: 0,
  };
  return { famille: "veille", challenge, solution, lecons: inverse ? ["3.8A"] : [] };
}

/**
 * L'interrupteur général côté + : les LED sont déjà reliées au −, un BS250 coupe leur +.
 * Grille tirée au + par 10 kΩ (bloqué), l'interrupteur la tire au −.
 */
function general(r: Rand, d: number): Gen | null {
  const n = 1 + Math.floor(r() * (2 + 2 * d));
  const colors = Array.from({ length: n }, () => pick(r, COULEURS));
  const range = pick(r, [[8, 16], [6, 14], [10, 18]] as [number, number][]);
  const p = alim(new Plaque("g"), false);
  // BS250 en L10 : source L10 (au +), grille L11, drain L12 (le + commuté).
  p.tri({ kind: "transistor", fet: "pmos" }, 10, "L").wire("L10", "B+", "#d33").r(10000, "B+", "L11").add(inter, "L11", "B-");
  let col = 16;
  for (const c of colors) {
    const ohms = resistorFor([c], range, [8.8]);
    if (!ohms) return null;
    p.r(ohms, "L12", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "B-", "#222");
    col += 4;
  }
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.25);
  const client = pick(r, CLIENTS);
  const outs = colors.reduce((m, c) => m.set(c, (m.get(c) ?? 0) + 1), new Map<LedColor, number>());
  const challenge: Challenge = {
    id: "vs", level: 3, title: "L'interrupteur général côté +", client,
    pitch: "Le − reste commun à tout le boîtier : on coupe le +.",
    etapes: [
      ALIM(),
      "Pose le BS250 (face plate vers toi : source, grille, drain) : la source au rail +.",
      `Monte ${n > 1 ? "une branche par LED, résistance puis LED," : "la LED et sa résistance"} entre le drain et le rail −, pour ${range[0]} à ${range[1]} mA.`,
      "Mets 10 kΩ entre la grille et le rail + : au repos, le MOSFET P est bloqué.",
      "L'interrupteur relie la grille au rail − : fermé, il fait conduire le MOSFET P.",
      FIN,
    ],
    story: `${client} a un boîtier où toutes les LED partagent le même fil −, impossible à couper. L'interrupteur général doit donc agir sur le + : un MOSFET canal P fait le travail, l'interrupteur ne fait que basculer sa grille.`,
    specs: [
      `Interrupteur fermé : ${[...outs].map(([c, k]) => plural(k, c)).join(", ")} ${n > 1 ? "allumées, chacune sur sa branche," : "allumée,"} entre ${range[0]} et ${range[1]} mA.`,
      "Interrupteur ouvert : tout s'éteint, et la grille ne reste pas en l'air.",
      "L'interrupteur ne porte aucun courant de LED : il ne touche que la grille.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [...outs].map(([c, k]) => ({ key: `led:${c}` as const, count: k, name: COLOR_NAME[c][k > 1 ? 1 : 0] })),
    envs: SW, want: (e) => Object.fromEntries([...outs.keys()].map((c) => [`led:${c}`, !!e.sw])),
    led: range, maxMA, needs: { inter: 1, pmos: 1 },
    size: sizeOf(solution),
    tips: [
      "BS250, face plate vers soi : source, grille, drain. Source au +, les branches de LED partent du drain.",
      "10 kΩ de la grille au + : bloqué au repos. L'interrupteur tire la grille au − : V_GS vaut −9 V, il conduit.",
    ],
    xpPerStar: 0,
  };
  return { famille: "general", challenge, solution };
}

/** Le voyant à courant constant : un J113 (grille à la source, ou par une petite résistance) tient le courant malgré la pile. */
function constant(r: Rand, d: number): Gen | null {
  const c = pick(r, ["rouge", "jaune", "vert"] as LedColor[]);
  const rs = pick(r, d < 0.3 ? [0] : [0, 100, 220, 330]);
  const avecVoyant = d > 0.5 && r() < 0.6;
  const c2 = pick(r, COULEURS.filter((x) => x !== c));
  const p = alim(new Plaque("j"), false);
  // J113 en L10 : source L10, grille L11, drain L12 (au +). La grille rejoint la source, directement ou après Rs.
  p.tri({ kind: "transistor", fet: "njfet" }, 10, "L").wire("L12", "B+", "#d33");
  if (rs) p.r(rs, "L10", "H11").wire("L11", "H11");
  else p.wire("L10", "L11");
  const anode = rs ? "H11" : "L10";
  p.led(c, anode, "H14").wire("H14", "B-", "#222");
  if (avecVoyant && !voyant(p, c2, 20, [9.6, 7.5])) return null;
  const solution = p.board();
  const rig = boardRig(solution);
  const led = solution.parts.find((x) => x.kind === "led" && x.color === c)!;
  const ma = PILES.map((e) => rig.observe(e).leds.find((l) => l.id === led.id)?.mA ?? 0);
  const lo = Math.min(...ma), hi = Math.max(...ma);
  if (lo < 1 || hi > 20 || hi / lo > 1.15) return null;
  // Plage serrée autour du corrigé : moins de 30 % d'écart, alors qu'une résistance seule perd plus d'un quart (9,6 → 7,5 V).
  const marge = d > 0.6 ? 0.04 : 0.07;
  const plage: [number, number] = [Math.floor(lo * (1 - marge) * 10) / 10, Math.ceil(hi * (1 + marge) * 10) / 10];
  if (plage[1] / plage[0] > 1.3) return null;
  const maxMA = budget(solution, PILES, 1.25);
  const client = pick(r, CLIENTS);
  const nom = COLOR_NAME[c][0];
  const fr = (x: number) => x.toLocaleString("fr-FR");
  const challenge: Challenge = {
    id: "vs", level: 3, title: "Le voyant qui ne faiblit pas", client,
    pitch: "La pile s'use, le voyant garde le même éclat.",
    etapes: [
      ALIM(),
      "Pose le J113 (face plate vers toi : source, grille, drain) : le drain au rail +.",
      `Mets la ${nom} entre la source et le rail −. Relie la grille à la source : le JFET laisse passer un courant presque fixe.`,
      `Si ce courant sort de la plage (${fr(plage[0])} à ${fr(plage[1])} mA), glisse une petite résistance entre la source et la grille : 100 à 330 Ω le font baisser.`,
      ...(avecVoyant ? [`Ajoute le voyant de marche (${COLOR_NAME[c2][0]}) sur sa propre branche, pour 6 à 16 mA.`] : []),
      FIN,
    ],
    story: `${client} veut un voyant de station (${nom}) dont l'éclat ne bouge pas pendant toute la vie de la batterie, de 9,6 V neuve à 7,5 V usée. Une simple résistance ne tient pas : son courant chute de plus d'un quart.`,
    specs: [
      `Batterie neuve (9,6 V) comme usée (7,5 V) : la ${nom} reçoit entre ${fr(plage[0])} et ${fr(plage[1])} mA.`,
      ...(avecVoyant ? [`Un voyant de marche (${COLOR_NAME[c2][0]}) reste allumé, entre 6 et 16 mA.`] : []),
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: avecVoyant ? [{ key: `led:${c}`, count: 1, name: nom }, { key: `led:${c2}`, count: 1, name: COLOR_NAME[c2][0] }] : [{ key: `led:${c}`, count: 1, name: nom }],
    envs: PILES, want: () => ({ [`led:${c}`]: true, ...(avecVoyant ? { [`led:${c2}`]: true } : {}) }),
    led: [Math.min(plage[0], 6), Math.max(plage[1], 16)], ledBy: { [c]: plage, ...(avecVoyant ? { [c2]: [6, 16] as [number, number] } : {}) }, maxMA,
    needs: { njfet: 1 },
    size: sizeOf(solution),
    tips: [
      "J113, face plate vers soi : source, grille, drain. Drain au +, la LED part de la source.",
      "Grille reliée à la source : il laisse passer son courant de saturation, presque le même quelle que soit la tension.",
      "Une petite résistance entre source et grille polarise la grille en négatif et baisse ce courant : essaie 100 à 330 Ω.",
    ],
    xpPerStar: 0,
  };
  return { famille: "constant", challenge, solution };
}

/** Le moteur d'accord : six cents milliampères dans un moteur, un IRLZ44N côté bas ; un 2N7000 grillerait. */
function accord(r: Rand, d: number): Gen | null {
  const c = pick(r, ["vert", "rouge", "jaune"] as LedColor[]);
  const temoin = r() < 0.4 + 0.5 * d;
  const p = alim(new Plaque("a"), false);
  p.add(inter, "B+", "H3").r(10000, "H3", "B-");
  // IRLZ44N en L10 : grille L10, drain L11, source L12.
  p.tri({ kind: "transistor", fet: "nmos", fetModel: "irlz44n" }, 10, "L").wire("H3", "L10").wire("L12", "B-", "#222").add(moteur, "B+", "L11").add({ kind: "diode" }, "L11", "B+");
  if (temoin) {
    const ohms = resistorFor([c], [6, 16], [9]);
    if (!ohms) return null;
    p.r(ohms, "B+", "L20").led(c, "L20", "L21").wire("L21", "L11");
  } else if (!voyant(p, c, 20)) return null;
  const solution = p.board();
  const maxMA = budget(solution, SW, 1.2);
  const client = pick(r, CLIENTS);
  const nom = COLOR_NAME[c][0];
  const envs: Env[] = SW;
  const challenge: Challenge = {
    id: "vs", level: 3, title: "Le moteur d'accord", client,
    pitch: "Une grille, six cents milliampères : choisis le bon MOSFET.",
    etapes: [
      ALIM(),
      "Pose l'IRLZ44N (face imprimée vers toi : grille, drain, source) : la source au rail −. Le 2N7000 ne tient que 200 mA, il grillerait.",
      "Branche le moteur entre le rail + et le drain, avec sa diode de roue libre à ses bornes, bague au rail +.",
      "L'interrupteur relie le rail + à la grille ; 10 kΩ entre la grille et le rail − la tiennent à 0 V quand il s'ouvre.",
      temoin ? `Ajoute le témoin (${COLOR_NAME[c][0]}) avec sa résistance, en parallèle sur le moteur.` : `Ajoute le voyant (${COLOR_NAME[c][0]}) avec sa résistance, directement entre les deux rails.`,
      FIN,
    ],
    story: `${client} motorise le cadran d'une radio : un petit moteur fait tourner l'aiguille quand on appuie. Il tire plus d'un demi-ampère, et l'interrupteur ne doit attaquer qu'une grille.`,
    specs: [
      "Interrupteur fermé : le moteur tourne. Ouvert : il s'arrête, grille tenue au −.",
      temoin ? `Une ${nom} s'allume avec le moteur, entre 6 et 16 mA.` : `Un voyant (${nom}) reste allumé dans les deux positions, entre 6 et 16 mA.`,
      "Le moteur tire plus d'un demi-ampère : choisis un MOSFET qui le tient, et une diode de roue libre.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: "moteur", count: 1, name: "moteur" }, { key: `led:${c}`, count: 1, name: nom }],
    envs, want: (e) => ({ moteur: !!e.sw, [`led:${c}`]: temoin ? !!e.sw : true }),
    led: [6, 16], maxMA, needs: { inter: 1, nmos: 1 },
    size: sizeOf(solution),
    tips: [
      "Un 2N7000 ne tient que 200 mA : il grillerait. L'IRLZ44N, MOSFET logique de puissance, tient des ampères.",
      "IRLZ44N, face imprimée vers soi : grille, drain, source. Source au −, moteur entre le + et le drain, diode aux bornes du moteur, cathode au +.",
    ],
    xpPerStar: 0,
  };
  return { famille: "accord-fet", challenge, solution };
}

/**
 * L'éclairage qui suit le jour (v4.116) : la photorésistance et une 10 kΩ forment un pont sur la grille d'un 2N7000.
 * Au jour (10 kΩ), la grille est à mi-tension et le MOSFET conduit ; dans le noir (250 kΩ), elle retombe sous le seuil.
 * Rangs hauts : un second 2N7000 inverse le premier, et les LED s'allument à la tombée de la nuit.
 */
function jourNuit(r: Rand, u: Set<string>, d: number): Gen | null {
  const n = 1 + Math.floor(r() * (1 + 2 * d));
  const c = pick(r, COULEURS);
  const nuit = sait(u, "3.8A") && d > 0.3 && r() < 0.35 + 0.5 * d;
  const ohms = resistorFor([c], [8, 18], [9]);
  if (!ohms) return null;
  const ldr = { kind: "resistor", role: "ldr" } as const;
  const p = alim(new Plaque("m"), false);
  p.add(ldr, "B+", "H3").r(10000, "H3", "B-");
  p.tri(nmos, 10, "L").wire("L10", "B-", "#222").wire("H3", "L11");
  let col = 16;
  if (nuit) {
    p.r(10000, "B+", "L12").tri(nmos, 16, "L").wire("L16", "B-", "#222").wire("L12", "L17");
    col = 22;
    for (let k = 0; k < n; k++, col += 4) p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "L18");
  } else for (let k = 0; k < n; k++, col += 4) p.r(ohms, "B+", `L${col}`).led(c, `L${col}`, `L${col + 1}`).wire(`L${col + 1}`, "L12");
  const solution = p.board();
  const maxMA = budget(solution, JOUR_NUIT, 1.25);
  const client = pick(r, CLIENTS);
  const label = plural(n, c);
  const challenge: Challenge = {
    id: "vs", level: 3, title: nuit ? "Le cadran qui s'éclaire la nuit" : "Le voyant de plein jour", client,
    pitch: "La photorésistance ne fournit qu'une tension : la grille d'un MOSFET ne lui demande aucun courant.",
    etapes: [
      ALIM(),
      "Pont de lumière : la photorésistance du rail + vers un point milieu, puis une résistance de 10 kΩ de ce point au rail −. Au jour ce point est vers 4,5 V, dans le noir presque à 0 V.",
      "Pose un 2N7000 (face plate vers toi : source, grille, drain) : la source au rail −, la grille sur le point milieu du pont.",
      ...(nuit
        ? ["Ce premier MOSFET ne commande pas les LED : relie son drain au rail + par une résistance de 10 kΩ. Ce drain est bas au jour, haut dans le noir.",
           "Pose un second 2N7000, source au rail −, grille sur le drain du premier : il conduit quand le premier est bloqué, donc la nuit.",
           `Monte ${n > 1 ? "les LED, chacune avec sa résistance," : "la LED et sa résistance"} entre le rail + et le drain du second MOSFET, pour 8 à 18 mA.`]
        : [`Monte ${n > 1 ? "les LED, chacune avec sa résistance," : "la LED et sa résistance"} entre le rail + et le drain, pour 8 à 18 mA.`]),
      FIN,
    ],
    story: nuit
      ? `${client} veut que le cadran de sa radio s'éclaire tout seul quand la nuit tombe : ${label}, ${n > 1 ? "éteintes" : "éteinte"} au jour. Une photorésistance mesure la lumière, deux MOSFET décident.`
      : `${client} veut un voyant de plein jour sur son poste de mesure : ${label} quand la pièce est éclairée, rien dans le noir. Une photorésistance mesure la lumière, un MOSFET allume.`,
    specs: [
      nuit ? `Dans le noir, ${label} ${n > 1 ? "allumées" : "allumée"} ; en plein jour, ${n > 1 ? "éteintes" : "éteinte"}.` : `En plein jour, ${label} ${n > 1 ? "allumées" : "allumée"} ; dans le noir, ${n > 1 ? "éteintes" : "éteinte"}.`,
      "La photorésistance ne porte pas le courant des LED : elle commande une grille de MOSFET.",
      "Chaque LED reçoit entre 8 et 18 mA quand elle est allumée.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: `led:${c}`, count: n, name: COLOR_NAME[c][n > 1 ? 1 : 0] }],
    envs: JOUR_NUIT, want: (e) => ({ [`led:${c}`]: nuit ? e.dark : !e.dark }),
    led: [8, 18], maxMA, needs: { ldr: 1, nmos: nuit ? 2 : 1 },
    size: sizeOf(solution),
    tips: [
      "Photorésistance : environ 10 kΩ en plein jour, 250 kΩ dans le noir. Avec 10 kΩ vers le −, le point milieu passe de 4,5 V à 0,3 V.",
      "Le 2N7000 conduit dès 2 V sur sa grille : au jour il est franchement fermé, dans le noir franchement ouvert.",
      ...(nuit ? ["Pour inverser : le drain du premier, tiré au + par 10 kΩ, attaque la grille du second."] : []),
    ],
    xpPerStar: 0,
  };
  return { famille: "jour-nuit", challenge, solution, lecons: nuit ? ["3.8A"] : [] };
}

/**
 * Le ventilateur thermostaté (v4.117) : une thermistance et 1 kΩ en pont sur la grille d'un IRLZ44N.
 * À 25 °C (10 kΩ) la grille reste vers 0,8 V, sous le seuil ; à 60 °C (2,5 kΩ) elle passe 2,5 V et le moteur tourne.
 */
function thermostat(r: Rand, d: number): Gen | null {
  const c = pick(r, ["vert", "rouge", "jaune"] as LedColor[]);
  const temoin = r() < 0.4 + 0.5 * d;
  const p = alim(new Plaque("a"), false);
  p.add({ kind: "resistor", role: "ctn", ohms: 10000 }, "B+", "H3").r(1000, "H3", "B-");
  p.tri({ kind: "transistor", fet: "nmos", fetModel: "irlz44n" }, 10, "L").wire("H3", "L10").wire("L12", "B-", "#222").add(moteur, "B+", "L11").add({ kind: "diode" }, "L11", "B+");
  if (temoin) {
    const ohms = resistorFor([c], [6, 16], [9]);
    if (!ohms) return null;
    p.r(ohms, "B+", "L20").led(c, "L20", "L21").wire("L21", "L11");
  } else if (!voyant(p, c, 20)) return null;
  const solution = p.board();
  const maxMA = budget(solution, FROID_CHAUD, 1.2);
  const client = pick(r, CLIENTS);
  const nom = COLOR_NAME[c][0];
  const challenge: Challenge = {
    id: "vs", level: 3, title: "Le ventilateur thermostaté", client,
    pitch: "La température décide, un MOSFET de puissance fait tourner le moteur.",
    etapes: [
      ALIM(),
      "Pont de température : la thermistance de 10 kΩ du rail + vers un point milieu, puis une résistance de 1 kΩ de ce point au rail −. À 25 °C ce point est vers 0,8 V ; à 60 °C la thermistance tombe à 2,5 kΩ et il monte à 2,6 V.",
      "Pose l'IRLZ44N (face imprimée vers toi : grille, drain, source) : la source au rail −, la grille sur le point milieu. Le 2N7000 ne tient que 200 mA, il grillerait.",
      "Branche le moteur entre le rail + et le drain, avec sa diode de roue libre à ses bornes, bague au rail +.",
      temoin ? `Ajoute le témoin (${nom}) avec sa résistance, en parallèle sur le moteur.` : `Ajoute le voyant (${nom}) avec sa résistance, directement entre les deux rails.`,
      FIN,
    ],
    story: `${client} veut refroidir le coffret d'une alimentation : un petit ventilateur qui démarre seul quand ça chauffe et s'arrête à froid. Une thermistance mesure la température ; le moteur tire plus d'un demi-ampère, c'est un MOSFET de puissance qui le commute.`,
    specs: [
      "À 60 °C le moteur tourne ; à 25 °C il est arrêté.",
      temoin ? `Une ${nom} s'allume avec le moteur, entre 6 et 16 mA.` : `Un voyant (${nom}) reste allumé à froid comme à chaud, entre 6 et 16 mA.`,
      "Le moteur tire plus d'un demi-ampère : choisis un MOSFET qui le tient, et une diode de roue libre.",
      `La pile ne fournit jamais plus de ${maxMA} mA.`,
    ],
    outputs: [{ key: "moteur", count: 1, name: "moteur" }, { key: `led:${c}`, count: 1, name: nom }],
    envs: FROID_CHAUD, want: (e) => ({ moteur: e.hot, [`led:${c}`]: temoin ? e.hot : true }),
    led: [6, 16], maxMA, needs: { ctn: 1, nmos: 1 },
    size: sizeOf(solution),
    tips: [
      "Thermistance CTN : sa résistance baisse quand elle chauffe. Côté +, elle fait monter le point milieu avec la température.",
      "L'IRLZ44N s'ouvre vers 1,5 V de grille : 0,8 V à froid le laissent bloqué, 2,6 V à chaud le ferment franchement.",
      "La thermistance de 100 Ω laisserait la grille haute dès 25 °C : le moteur tournerait tout le temps.",
    ],
    xpPerStar: 0,
  };
  return { famille: "thermostat", challenge, solution };
}

export const GABARITS_FET: Gabarit[] = [
  { famille: "thermostat", lecons: ["3.6B", "3.6C", "7E"], nom: "Ventilateur thermostaté", bonus: 1.7, gen: (r, u, d) => thermostat(r, d), poids: (u, d) => (u.has("irlz44n") && u.has("ctn") && u.has("moteur") && u.has("diode") ? 0.3 + 0.5 * d : 0) },
  { famille: "jour-nuit", lecons: ["3.1D", "3.1E"], nom: "Éclairage qui suit le jour", bonus: 1.5, gen: (r, u, d) => jourNuit(r, u, d), poids: (u, d) => (u.has("2n7000") && u.has("ldr") ? 0.3 + 0.5 * d : 0) },
  { famille: "veille", lecons: ["3.1D", "3.1E"], nom: "Marche / veille", bonus: 1.4, gen: (r, u, d) => veille(r, u, d), poids: (u, d) => (u.has("2n7000") && u.has("inter") ? 0.4 + 0.5 * d : 0) },
  { famille: "general", lecons: ["3.7A", "3.7B"], nom: "Interrupteur côté +", bonus: 1.5, gen: (r, u, d) => general(r, d), poids: (u, d) => (u.has("bs250") && u.has("inter") ? 0.3 + 0.6 * d : 0) },
  { famille: "constant", lecons: ["3.3B", "3.3C"], nom: "Voyant à courant constant", bonus: 1.5, gen: (r, u, d) => constant(r, d), poids: (u, d) => (u.has("j113") ? 0.3 + 0.6 * d : 0) },
  {
    famille: "accord-fet", lecons: ["3.6B", "3.6C", "3.6D"], nom: "Moteur d'accord", bonus: 1.6, gen: (r, u, d) => accord(r, d),
    poids: (u, d) => (u.has("irlz44n") && u.has("inter") && u.has("moteur") && u.has("diode") ? 0.3 + 0.6 * d : 0),
  },
];
