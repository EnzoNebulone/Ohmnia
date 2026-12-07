/**
 * Niveau 3 · Transistors à effet de champ : montages de l'établi 3D.
 * Le FET (TO-92, face plate vers soi) occupe trois trous voisins : source, grille, drain.
 */
import type { Board, HoleId, Part } from "@/engine/breadboard";
import { midHole, stripOf } from "@/engine/breadboard";
import type { Measure, Montage, MontageCtx } from "../niveau-1/montages";

/** Les bandes reliées par des fils forment un même nœud. */
function nets(board: Board): (h: HoleId | string) => string {
  const up = new Map<string, string>();
  const find = (x: string): string => { const y = up.get(x); if (!y || y === x) return x; const r = find(y); up.set(x, r); return r; };
  for (const p of board.parts) if (p.kind === "wire") { const a = find(stripOf(p.a)); const b = find(stripOf(p.b)); if (a !== b) up.set(a, b); }
  return (h) => find(h.includes(":") || /^[a-j]\d+$/.test(h) ? stripOf(h) : h);
}
const alive = (c: MontageCtx, k: Part["kind"]) => c.board.parts.filter((p) => p.kind === k && !p.dead);
const fets = (c: MontageCtx, t?: Part["fet"]) => alive(c, "transistor").filter((p) => p.fet && (!t || p.fet === t));
const idMA = (c: MontageCtx, p: Part) => Math.abs(c.sim.parts[p.id]?.current ?? 0) * 1000;
const pins = (p: Part) => ({ s: p.a, g: midHole(p), d: p.b });
const litLeds = (c: MontageCtx) => alive(c, "led").filter((p) => c.sim.parts[p.id]?.lit);
const ledMA = (c: MontageCtx, p: Part) => (c.sim.parts[p.id]?.current ?? 0) * 1000;
const noDead = (c: MontageCtx) => !c.board.parts.some((p) => p.dead);
const between = (c: MontageCtx, m: Measure, a: string, b: string) => { const n = nets(c.board); return n(m.red) === n(a) && n(m.black) === n(b); };
const ammeter = (c: MontageCtx, lo: number, hi: number) => c.log.some((m) => m.mode === "A" && m.power && m.value >= lo && m.value <= hi);
/** Tensions mesurées entre un nœud et le rail −. */
const vTo0 = (c: MontageCtx, node: string) => { const n = nets(c.board); return c.log.filter((m) => m.mode === "V" && m.power && n(m.red) === n(node) && n(m.black) === n("T-")).map((m) => m.value); };
/** Une résistance d'au moins `min` ohms entre deux nœuds. */
const resBetween = (c: MontageCtx, x: string, y: string, min = 0) => { const n = nets(c.board); return alive(c, "resistor").some((r) => (r.ohms ?? 0) >= min && ((n(r.a) === n(x) && n(r.b) === n(y)) || (n(r.a) === n(y) && n(r.b) === n(x)))); };

export const MONTAGES_FET: Montage[] = [
  {
    id: "f-m-inter", level: 3, chapitre: 1, difficulty: "facile",
    title: "Premier MOSFET sur la breadboard", client: "Atelier du lycée",
    brief: "Un MOSFET N 2N7000 commande une LED rouge : la LED et sa résistance vont du rail + au drain, la source au rail −. La grille reçoit le + par 10 kΩ, et une 100 kΩ la tire vers le rail − pour qu'elle ne flotte jamais. Puis mesure VDS : passant, il ne reste presque rien entre drain et source.",
    tips: [
      "Face plate vers toi, les pattes du 2N7000 sont, de gauche à droite : source, grille, drain. Clique la source, puis le drain deux colonnes plus loin.",
      "La grille ne consomme rien : 10 kΩ ou 1 MΩ, la LED brille pareil. Le pont 10 kΩ / 100 kΩ donne VGS ≈ 8 V.",
      "Pour VDS : sonde rouge dans la bande du drain, noire dans celle de la source.",
    ],
    start: [],
    tray: { resistors: [470, 10000, 100000], leds: ["rouge"], transistors: ["nmos"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const led = litLeds(c)[0];
      const n = nets(c.board);
      return [
        { label: "LED allumée, dans le drain du MOSFET", ok: !!q && !!led && n(led.b) === n(pins(q).d) },
        { label: "Une résistance tire la grille vers le rail −", ok: !!q && resBetween(c, pins(q).g, "T-", 10000) },
        { label: "VDS mesuré : moins de 0,2 V", ok: !!q && c.log.some((m) => m.mode === "V" && m.power && between(c, m, pins(q).d, pins(q).s) && m.value >= 0 && m.value < 0.2) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "f-m-idss", level: 3, chapitre: 3, difficulty: "facile",
    title: "Mesurer l'IDSS d'un JFET", client: "Laboratoire de métrologie",
    brief: "Chaque JFET a son propre IDSS : il faut le mesurer. Relie la grille à la source, la source au rail −, et mesure le courant qui entre dans le drain depuis le rail +, au multimètre en ampèremètre.",
    tips: [
      "J113 face plate vers toi : source, grille, drain. Un fil relie les bandes de la source et de la grille.",
      "L'ampèremètre se branche en série : sonde rouge sur le rail +, sonde noire dans la bande du drain. Rien d'autre ne relie le drain au +.",
      "Pas de résistance ici : le JFET limite lui-même le courant à IDSS, environ 5 mA.",
    ],
    start: [],
    tray: { resistors: [], leds: [], transistors: ["njfet"] },
    checks: (c) => {
      const q = fets(c, "njfet")[0];
      const n = nets(c.board);
      return [
        { label: "Grille reliée à la source", ok: !!q && n(pins(q).g) === n(pins(q).s) },
        { label: "Source au rail −", ok: !!q && n(pins(q).s) === n("T-") },
        { label: "IDSS mesuré : 4 à 6 mA", ok: ammeter(c, 4, 6) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "f-m-pluie", level: 3, chapitre: 1, difficulty: "moyen",
    title: "Le détecteur de pluie", client: "Jardin partagé",
    brief: "Deux pistes nues sous la pluie : l'eau qui les relie fait environ 1 MΩ. Aucun bipolaire ne s'allumerait avec si peu, mais une grille de MOSFET s'en contente. La « pluie » (1 MΩ) va du rail + à la grille, une 10 MΩ tire la grille au rail −. Mesure la grille sous la pluie, retire la pluie, mesure encore.",
    tips: [
      "VG = 9 × 10 / (1 + 10) ≈ 8,2 V sous la pluie : le MOSFET conduit franchement.",
      "Sans la 10 MΩ, la grille resterait chargée après la pluie : l'alarme ne s'arrêterait plus.",
      "Mesure : sonde rouge dans la bande de la grille, noire sur le rail −. Retire la 1 MΩ à la pince, mesure, puis remets-la.",
    ],
    start: [],
    tray: { resistors: [470, 1000000, 10000000], leds: ["bleu"], transistors: ["nmos"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const vg = q ? vTo0(c, pins(q).g) : [];
      return [
        { label: "Une résistance d'au moins 1 MΩ tire la grille au rail −", ok: !!q && resBetween(c, pins(q).g, "T-", 1e6) },
        { label: "Sous la pluie : grille au-dessus de 3 V", ok: vg.some((v) => v > 3) },
        { label: "Sans pluie : grille sous 1 V", ok: vg.some((v) => v < 1) },
        { label: "Alarme allumée à la fin (pluie remise)", ok: litLeds(c).length > 0 },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "f-m-suiveur", level: 3, chapitre: 2, difficulty: "moyen",
    title: "Le suiveur de source", client: "Station météo",
    brief: "Un pont de deux 100 kΩ fixe la grille d'un MOSFET N à 4,5 V ; le drain va au rail +, 1 kΩ relie la source au rail −. Mesure la grille, puis la source : la source suit la grille, mais plus bas qu'un bipolaire, de VGS ≈ 2 V.",
    tips: [
      "Le pont débite à peine 45 µA : la grille ne lui prend rien.",
      "Le drain va directement au rail + par un fil.",
      "Mesures : sonde rouge dans la bande de la grille (puis de la source), noire sur le rail −.",
    ],
    start: [],
    tray: { resistors: [1000, 100000], leds: [], transistors: ["nmos"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const vg = q ? vTo0(c, pins(q).g) : [], vs = q ? vTo0(c, pins(q).s) : [];
      return [
        { label: "MOSFET en conduction (plus de 1 mA)", ok: !!q && idMA(c, q) > 1 },
        { label: "Tension de grille mesurée", ok: vg.length > 0 },
        { label: "Source mesurée, 1,8 à 3 V sous la grille", ok: vg.some((g) => vs.some((s) => g - s > 1.8 && g - s < 3 && s > 0.5)) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "f-m-high", level: 3, chapitre: 4, difficulty: "moyen",
    title: "Couper le plus avec un MOSFET P", client: "Constructeur de vélos électriques",
    brief: "La LED (avec 470 Ω) a sa cathode au rail − : on coupe le +. MOSFET P, source au rail + ; une 100 kΩ rappelle la grille au + (bloqué), et un fil la tire au rail − pour l'allumer. Mesure la chute entre source et drain.",
    tips: [
      "BS250 face plate vers toi : source, grille, drain. La source va au rail +.",
      "Grille au + : VGS = 0, bloqué. Grille au − : VGS = −9 V, passant.",
      "Mesure VSD : sonde rouge dans la bande de la source, noire dans celle du drain.",
    ],
    start: [],
    tray: { resistors: [470, 100000], leds: ["vert"], transistors: ["pmos"] },
    checks: (c) => {
      const q = fets(c, "pmos")[0];
      const n = nets(c.board);
      const led = litLeds(c)[0];
      return [
        { label: "Source du MOSFET P au rail +", ok: !!q && n(pins(q).s) === n("T+") },
        { label: "LED allumée, cathode au rail −", ok: !!led && n(led.b) === n("T-") },
        { label: "Rappel de la grille au + par une résistance", ok: !!q && resBetween(c, pins(q).g, "T+", 10000) },
        { label: "Chute source-drain mesurée : moins de 0,2 V", ok: !!q && c.log.some((m) => m.mode === "V" && m.power && between(c, m, pins(q).s, pins(q).d) && m.value >= 0 && m.value < 0.2) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "f-m-bandeau", level: 3, chapitre: 5, difficulty: "moyen",
    title: "Un bandeau de trois LED", client: "Vitrine du fleuriste",
    brief: "Un seul MOSFET commande trois LED, chacune avec sa propre résistance, en parallèle sur le drain. Le 2N7000 supporte 200 mA : vise 45 à 75 mA au total, et vérifie au multimètre qu'il ne perd presque rien.",
    tips: [
      "Chaque branche : rail + → résistance → LED → bande du drain. 330 Ω donnent environ 20 mA par LED (470 Ω, c'est un peu juste).",
      "Grille : 10 kΩ depuis le +, 100 kΩ vers le −.",
      "Pour le courant total, mesure entre la source et le rail − : retire le fil de la source et mets l'ampèremètre à sa place.",
    ],
    start: [],
    tray: { resistors: [220, 330, 470, 10000, 100000], leds: ["rouge", "jaune", "vert"], transistors: ["nmos"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const n = nets(c.board);
      const inD = litLeds(c).filter((l) => q && n(l.b) === n(pins(q).d));
      return [
        { label: "Trois LED allumées sur le drain", ok: inD.length >= 3 },
        { label: "Courant total mesuré : 45 à 75 mA", ok: ammeter(c, 45, 75) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "f-m-jfet-led", level: 3, chapitre: 2, difficulty: "difficile",
    title: "LED à courant réglé par un JFET", client: "Laboratoire de photométrie",
    brief: "Fais passer 1,5 à 2,2 mA dans une LED avec un JFET autopolarisé : la LED dans le drain, RS entre la source et le rail −, la grille au rail −. Choisis RS, puis vérifie le courant à l'ampèremètre, en série avec la LED.",
    tips: [
      "Sans RS, on aurait IDSS ≈ 5 mA. RS rend la grille négative par rapport à la source : ID × RS = −VGS.",
      "Avec VP ≈ −1,5 V : 330 Ω donne environ 1,9 mA.",
      "Pour l'ampèremètre, amène le + à l'anode de la LED par un fil, puis remplace ce fil par le multimètre.",
    ],
    start: [],
    tray: { resistors: [100, 330, 1000, 4700], leds: ["rouge"], transistors: ["njfet"] },
    checks: (c) => {
      const q = fets(c, "njfet")[0];
      const n = nets(c.board);
      const led = alive(c, "led").find((p) => q && n(p.b) === n(pins(q).d));
      const i = led ? ledMA(c, led) : 0;
      return [
        { label: "LED dans le drain du JFET", ok: !!led && i > 0.5 },
        { label: "Résistance entre la source et le rail −", ok: !!q && resBetween(c, pins(q).s, "T-") },
        { label: "Courant de la LED entre 1,5 et 2,2 mA", ok: i >= 1.5 && i <= 2.2 },
        { label: "Courant vérifié à l'ampèremètre", ok: ammeter(c, 1.5, 2.2) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "f-m-cmos", level: 3, chapitre: 4, difficulty: "difficile",
    title: "Construire un inverseur CMOS", client: "Fabricant de montres",
    brief: "MOSFET P en haut (source au rail +), MOSFET N en bas (source au rail −), grilles reliées (l'entrée), drains reliés (la sortie). Mets l'entrée au rail − et mesure la sortie, puis l'entrée au rail + et mesure encore : la sortie fait toujours l'inverse.",
    tips: [
      "Un fil relie les deux grilles, un autre les deux drains.",
      "L'entrée est un fil que tu piques au rail − ou au rail + : jamais laissée en l'air.",
      "Mesure la sortie (bande des drains) par rapport au rail −. Une LED et 1 kΩ sur la sortie montrent l'état.",
    ],
    start: [],
    tray: { resistors: [1000], leds: ["vert"], transistors: ["pmos", "nmos"] },
    checks: (c) => {
      const p = fets(c, "pmos")[0], q = fets(c, "nmos")[0];
      const n = nets(c.board);
      const ok = !!p && !!q && n(pins(p).g) === n(pins(q).g) && n(pins(p).d) === n(pins(q).d) && n(pins(p).s) === n("T+") && n(pins(q).s) === n("T-");
      const vo = ok ? vTo0(c, pins(q).d) : [];
      return [
        { label: "Inverseur câblé : P au +, N au −, grilles et drains reliés", ok },
        { label: "Sortie mesurée haute (plus de 8 V)", ok: vo.some((v) => v > 8) },
        { label: "Sortie mesurée basse (moins de 0,5 V)", ok: vo.some((v) => v >= 0 && v < 0.5) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
];
