/**
 * Niveau 3 · Transistors à effet de champ : montages de l'établi 3D.
 * Le FET (TO-92, face plate vers soi) occupe trois trous voisins : source, grille, drain.
 */
import type { Board, HoleId, Part } from "@/engine/breadboard";
import { bjtHoles, fetHoles, simulate, stripOf } from "@/engine/breadboard";
import type { Measure, Montage, MontageCtx } from "../niveau-1/montages";
import { MONTAGES_NOMADE } from "./fil-rouge";
import { SUJETS_MONTAGES } from "../sujets";
import { CARTES_3, cartesPanne } from "../cartes-panne";
import { Plaque } from "@/engine/plaque";

/** Une ligne à 3,3 V (zener) et un potentiomètre entre cette ligne et le rail − : de quoi rendre une grille négative par rapport à une source posée sur la ligne. */
/** L'IRLZ44N en suiveur sur le moteur : drain au rail +, grille sur le curseur d'un potentiomètre entre les rails. */
const CHALEUR_START = new Plaque("ch").tri({ kind: "transistor", fet: "nmos", fetModel: "irlz44n" }, 10, "L").wire("L11", "T+").add({ kind: "resistor", role: "moteur", ohms: 15 }, "H12", "T-").wire("H12", "L12")
  .tri({ kind: "resistor", role: "pot", ohms: 10000, ratio: 1 }, 20, "L").wire("L20", "T-").wire("L22", "T+").wire("L21", "L10").parts;
/** Le signal à figer : le curseur d'un potentiomètre entre les rails (colonne 4, rangée du bas). */
const MEMOIRE_START = new Plaque("me").tri({ kind: "resistor", role: "pot", ohms: 10000, ratio: 0.4 }, 3, "L").wire("L3", "T-").wire("L5", "T+").parts;
/** Le vieil interrupteur du club, entre le rail + et la colonne 8, avec sa résistance de rappel : ses contacts rebondissent. */
const REBONDS_START = new Plaque("rb").add({ kind: "resistor", role: "inter", closed: false, rebondit: true }, "T+", "L8").r(10000, "L8", "T-").parts;
const REGLABLE_START = new Plaque("rg").r(470, "T+", "L6").add({ kind: "diode", zener: 3.3 }, "T-", "L6").tri({ kind: "resistor", role: "pot", ohms: 10000, ratio: 0.5 }, 20, "L").wire("L20", "T-").wire("L22", "L6").parts;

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
const pins = (p: Part) => fetHoles(p);
const litLeds = (c: MontageCtx) => alive(c, "led").filter((p) => c.sim.parts[p.id]?.lit);
const ledMA = (c: MontageCtx, p: Part) => (c.sim.parts[p.id]?.current ?? 0) * 1000;
const noDead = (c: MontageCtx) => !c.board.parts.some((p) => p.dead);
const between = (c: MontageCtx, m: Measure, a: string, b: string) => { const n = nets(c.board); return n(m.red) === n(a) && n(m.black) === n(b); };
const ammeter = (c: MontageCtx, lo: number, hi: number) => c.log.some((m) => m.mode === "A" && m.power && m.value >= lo && m.value <= hi);
/** Tensions mesurées entre un nœud et le rail −. */
const vTo0 = (c: MontageCtx, node: string) => { const n = nets(c.board); return c.log.filter((m) => m.mode === "V" && m.power && n(m.red) === n(node) && n(m.black) === n("T-")).map((m) => m.value); };
/** Une résistance d'au moins `min` ohms entre deux nœuds. */
const resBetween = (c: MontageCtx, x: string, y: string, min = 0) => { const n = nets(c.board); return alive(c, "resistor").some((r) => (r.ohms ?? 0) >= min && ((n(r.a) === n(x) && n(r.b) === n(y)) || (n(r.a) === n(y) && n(r.b) === n(x)))); };

const FAC = "Pour aller plus loin · facultatif";
const linked = (c: MontageCtx, p: Part, x: string, y: string) => { const n = nets(c.board); const a = n(p.a), b = n(p.b); return (a === n(x) && b === n(y)) || (a === n(y) && b === n(x)); };
const volt = (c: MontageCtx, h: string, sim = c.sim) => sim.volts[stripOf(h)] ?? 0;
/** La plaque avec l'interrupteur basculé : ce que ferait le montage dans l'autre position. */
const flipped = (c: MontageCtx) => { const sw = c.board.parts.find((p) => p.role === "inter"); return sw ? simulate({ ...c.board, parts: c.board.parts.map((p) => (p.id === sw.id ? { ...p, closed: !p.closed } : p)) }) : null; };

export const MONTAGES_FET: Montage[] = [
  {
    id: "n-m-rebonds", level: 3, chapitre: 8, difficulty: "moyen",
    title: "Un appui, quatre fronts", client: "La radio nomade · le bouton de veille",
    radio: "Une fois sur deux, la radio ne réagit pas à l'appui. La bascule est très rapide : si le bouton rebondit, elle compte plusieurs appuis. Tu regardes ce que fait vraiment ce vieil interrupteur, puis tu le filtres.",
    brief: "L'interrupteur du club est posé entre le rail + et la colonne 8, avec une résistance de rappel de 10 kΩ vers le rail −. Pose l'oscilloscope sur la colonne 8 et ferme l'interrupteur (clique-le, mains libres) : l'écran se fige sur l'appui et compte les fronts. Ajoute ensuite le filtre, une résistance de 47 kΩ puis un condensateur vers le rail −, et regarde après le filtre.",
    points: [
      "Mets sous tension, sonde de l'oscilloscope sur la colonne 8, pince de masse au rail −. Ferme l'interrupteur : plusieurs fronts pour un seul appui.",
      "Ouvre l'interrupteur. Pose 47 kΩ de la colonne 8 à une colonne libre, et un condensateur de cette colonne au rail −.",
      "Choisis le condensateur : la constante de temps R × C doit être plus longue que les rebonds, qui durent 2 à 5 ms.",
      "Sonde après le filtre, ferme l'interrupteur : un seul front, d'un seul mouvement.",
    ],
    lecons: ["3.8G", "3.8H"],
    tips: [
      "47 kΩ × 220 nF ≈ 10 ms : deux à cinq fois la durée des rebonds.",
      "47 kΩ × 10 nF ≈ 0,5 ms : plus court que les rebonds, il les laisse passer.",
      "Dans la radio, une porte à hystérésis suit le filtre : elle refait un front bien raide à partir de cette montée lente.",
    ],
    scope: true,
    start: REBONDS_START,
    tray: { resistors: [10000, 47000], leds: [], caps: [220e-9, 10e-9] },
    checks: (c) => {
      const n = nets(c.board);
      const sw = c.board.parts.find((p) => p.rebondit && !p.dead);
      const a = sw ? (n(sw.a) === n("T+") ? sw.b : sw.a) : "";
      const r = sw ? alive(c, "resistor").find((x) => !x.role && (x.ohms ?? 0) >= 22000 && (n(x.a) === n(a) || n(x.b) === n(a)) && n(x.a) !== n("T-") && n(x.b) !== n("T-")) : undefined;
      const b = r ? (n(r.a) === n(a) ? r.b : r.a) : "";
      const condo = !!b && alive(c, "capacitor").some((k) => (n(k.a) === n(b) && n(k.b) === n("T-")) || (n(k.b) === n(b) && n(k.a) === n("T-")));
      const apres = !!b && !!c.scope?.tip && n(c.scope.tip) === n(b) && !!c.scope.gnd && n(c.scope.gnd) === n("T-");
      return [
        { label: "Rebonds vus à l'oscilloscope : plusieurs fronts pour un seul appui", ok: !!c.events?.rebonds && noDead(c) },
        { label: "Filtre posé : une résistance depuis l'interrupteur, puis un condensateur vers le rail −", ok: !!r && condo },
        { label: "Sonde après le filtre, interrupteur fermé : un appui, un seul front", ok: !!r && condo && apres && !!sw?.closed && c.board.power && c.events?.fronts === 1 },
      ];
    },
    xpPerStar: 90,
  },
  {
    id: "n-m-memoire", level: 3, chapitre: 5, difficulty: "difficile",
    title: "Figer une tension", client: FAC,
    radio: "L'indicateur de force du signal bouge sans cesse. Le club veut le figer le temps de noter la valeur : un interrupteur à MOSFET, un condensateur qui garde la tension, un suiveur à JFET qui la lit sans la vider.",
    brief: "Le potentiomètre joue le signal (clique-le, mains libres, pour le faire bouger). Monte l'échantillonneur-bloqueur. Un 2N7000 en interrupteur : source sur le curseur, drain sur un condensateur de 1 µF relié au rail − ; sa grille va au rail + par l'interrupteur à glissière, et au rail − par 10 kΩ. Un J113 en suiveur : grille sur le condensateur, drain au rail +, source au rail − par 10 kΩ. Glissière fermée, le condensateur suit. Ouvre-la, puis bouge le potentiomètre : le condensateur garde l'ancienne tension.",
    points: [
      "Interrupteur : 2N7000, source sur le curseur du potentiomètre, drain sur le condensateur de 1 µF (l'autre patte au rail −).",
      "Commande : la glissière entre le rail + et la grille, 10 kΩ de la grille au rail − pour la bloquer franchement.",
      "Lecture : J113, grille sur le condensateur, drain au rail +, 10 kΩ de la source au rail −.",
      "Ferme la glissière et mets sous tension, puis ouvre-la et tourne le potentiomètre d'au moins trois crans : le condensateur n'a pas bougé.",
    ],
    lecons: ["3.3F", "3.5A", "3.5G"],
    tips: [
      "Glissière fermée : la grille est à 9 V, le MOSFET est passant, le condensateur se charge en moins d'une milliseconde.",
      "Glissière ouverte : la 10 kΩ ramène la grille à 0 V, le MOSFET est bloqué, plus rien ne charge ni ne vide le condensateur.",
      "La grille du J113 ne prend presque rien : c'est pour cela qu'on lit à travers lui.",
    ],
    start: MEMOIRE_START,
    tray: { resistors: [10000, 100000], leds: [], caps: [1e-6, 10e-9], extras: ["inter"], transistors: ["nmos", "njfet"] },
    checks: (c) => {
      const n = nets(c.board), v = (h: string) => { const k = Object.keys(c.sim.volts).find((s) => n(s) === n(h)); return k ? c.sim.volts[k] : 0; };
      const m = fets(c, "nmos")[0], j = fets(c, "njfet")[0];
      const sw = c.board.parts.find((p) => p.role === "inter" && !p.dead);
      const curseur = "f4";
      const condo = m ? c.board.parts.find((p) => p.kind === "capacitor" && !p.dead && ((n(p.a) === n(pins(m).d) && n(p.b) === n("T-")) || (n(p.b) === n(pins(m).d) && n(p.a) === n("T-")))) : undefined;
      const inter = !!m && n(pins(m).s) === n(curseur) && !!condo && n(pins(m).d) !== n(curseur);
      const commande = !!m && !!sw && [sw.a, sw.b].some((h) => n(h) === n("T+")) && [sw.a, sw.b].some((h) => n(h) === n(pins(m).g)) && resBetween(c, pins(m).g, "T-", 1000);
      const lecture = !!m && !!j && n(pins(j).g) === n(pins(m).d) && n(pins(j).d) === n("T+") && resBetween(c, pins(j).s, "T-", 1000);
      const garde = inter && commande && c.board.power && !sw!.closed && v(pins(m!).d) > 1 && Math.abs(v(pins(m!).d) - v(curseur)) > 1.5;
      return [
        { label: "2N7000 entre le curseur et un condensateur relié au rail −", ok: inter && noDead(c) },
        { label: "Grille commandée par la glissière, rappelée au rail − par une résistance", ok: commande },
        { label: "J113 en suiveur : grille sur le condensateur, drain au rail +, résistance de source", ok: lecture },
        { label: "Glissière ouverte, potentiomètre tourné : le condensateur garde sa tension (plus de 1,5 V d'écart avec le curseur)", ok: garde },
        { label: "La source du J113 recopie le condensateur, un peu au-dessus", ok: garde && lecture && v(pins(j!).s) > v(pins(m!).d) && v(pins(j!).s) - v(pins(m!).d) < 2.5 },
      ];
    },
    xpPerStar: 130,
  },
  {
    id: "n-m-chaleur", level: 3, chapitre: 10, difficulty: "moyen",
    title: "Le pire est à mi-course", client: "La radio nomade · le chargeur",
    radio: "Le MOSFET du chargeur travaille à moitié ouvert, et c'est là qu'il chauffe. Avant de choisir un radiateur, tu cherches sur la plaque à quel réglage la puce est la plus chaude. L'établi t'annonce sa température dès qu'elle passe 80 °C.",
    brief: "Un IRLZ44N dose la tension du moteur : drain au rail +, moteur entre la source et le rail −, grille sur le curseur du potentiomètre (clique-le, mains libres). Mesure la tension entre drain et source à trois réglages : potentiomètre à fond, à mi-course, presque fermé. À chaque fois, la puissance du MOSFET vaut cette tension multipliée par le courant du moteur (sa tension divisée par 15 Ω).",
    points: [
      "Potentiomètre à fond : mesure la tension drain-source. Elle est faible, le moteur a presque toute la pile.",
      "Potentiomètre à mi-course : mesure de nouveau, environ la moitié de la pile. C'est là que l'établi annonce la puce la plus chaude.",
      "Potentiomètre presque fermé : la tension drain-source est grande, mais le courant est petit.",
      "Calcule P = VDS × I aux trois réglages, puis Tpuce = 30 + P × 62 : le pire est au milieu.",
      "Reviens vers la mi-course et clique le MOSFET, mains libres : tu lui pinces un radiateur. 20 °C/W au lieu de 62, la puce redescend sous 80 °C.",
    ],
    lecons: ["3.10D", "3.10E"],
    tips: [
      "Courant du moteur = tension à ses bornes / 15 Ω. Sa tension, c'est 9 V moins la tension drain-source.",
      "Boîtier TO-220 monté seul : 62 °C/W. Avec un petit radiateur : 20 °C/W.",
      "Grand ouvert ou presque fermé, un transistor chauffe peu : c'est entre les deux qu'il dissipe.",
    ],
    start: CHALEUR_START,
    tray: { resistors: [], leds: [] },
    checks: (c) => {
      const q = c.board.parts.find((p) => p.kind === "transistor" && !p.dead && p.fetModel === "irlz44n");
      const vds = q ? c.log.filter((m) => m.mode === "V" && m.power && between(c, m, pins(q).d, pins(q).s)).map((m) => m.value) : [];
      return [
        { label: "Potentiomètre à fond : tension drain-source mesurée sous 2,5 V", ok: vds.some((v) => v > 0 && v < 2.5) && noDead(c) },
        { label: "À mi-course : tension drain-source mesurée entre 3,5 et 6,2 V", ok: vds.some((v) => v >= 3.5 && v <= 6.2) },
        { label: "Presque fermé : tension drain-source mesurée au-dessus de 6,5 V", ok: vds.some((v) => v > 6.5) },
        { label: "Radiateur pincé sur l'IRLZ44N, potentiomètre revenu vers la mi-course : la puce reste sous 80 °C", ok: !!q?.radiateur && (c.sim.parts[q.id]?.power ?? 0) > 0.9 && (c.sim.parts[q.id]?.temp ?? 999) < 80 },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "n-m-reglable", level: 3, chapitre: 5, difficulty: "difficile",
    title: "Une résistance réglée par une tension", client: FAC,
    radio: "Près d'un émetteur puissant, la radio sature. Il lui faudrait une résistance qu'une simple tension règle. Le canal d'un JFET en est une : 150 Ω grille à 0 V, infinie au pincement. Tu le vérifies avant d'en faire un volume automatique.",
    brief: "Sur la plaque, une ligne à 3,3 V (une zener) et un potentiomètre entre cette ligne et le rail −. Pose le J113 : source sur la ligne à 3,3 V, grille sur le curseur. La grille peut ainsi descendre sous la source, sans alimentation négative. Relie le drain au rail + par 10 kΩ. Mesure la tension entre drain et source aux deux butées du potentiomètre (clique-le, mains libres).",
    points: [
      "Pose le J113 (source, grille, drain) : source sur la ligne à 3,3 V, grille sur le curseur du potentiomètre.",
      "Relie le drain au rail + par 10 kΩ : environ 0,5 mA traverse le canal quand il conduit.",
      "Curseur côté ligne (VGS = 0) : mesure la tension drain-source. Elle est toute petite : le canal vaut environ 150 Ω.",
      "Curseur côté rail − (VGS = −3,3 V) : mesure de nouveau. Le canal est pincé, toute la tension est sur le JFET.",
    ],
    lecons: ["3.1F", "3.5H"],
    tips: [
      "Résistance du canal = tension drain-source / courant. Le courant, c'est ce qui traverse la résistance de 10 kΩ.",
      "RDS = RDS0 / (1 − VGS / Vp) : 150 Ω à VGS = 0, infinie à Vp = −1,5 V.",
      "La formule ne vaut que pour une petite tension drain-source, moins de 0,1 V.",
    ],
    start: REGLABLE_START,
    tray: { resistors: [10000], leds: [], transistors: ["njfet"] },
    checks: (c) => {
      const j = fets(c, "njfet")[0], n = nets(c.board);
      const pose = !!j && n(pins(j).s) === n("f6") && n(pins(j).g) === n("f21");
      const vds = j ? c.log.filter((m) => m.mode === "V" && m.power && between(c, m, pins(j).d, pins(j).s)).map((m) => m.value) : [];
      return [
        { label: "J113 posé : source sur la ligne à 3,3 V, grille sur le curseur", ok: pose && noDead(c) },
        { label: "Drain relié au rail + par 10 kΩ", ok: pose && resBetween(c, "T+", pins(j).d, 5000) },
        { label: "Canal ouvert : tension drain-source mesurée sous 0,3 V", ok: pose && vds.some((v) => v > 0 && v < 0.3) },
        { label: "Canal pincé : tension drain-source mesurée au-dessus de 4 V", ok: pose && vds.some((v) => v > 4) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "n-m-grille", level: 3, chapitre: 7, difficulty: "moyen",
    title: "Une zener sur la grille", client: "Ta radio nomade · interrupteur général",
    radio: "Sur la radio, la ligne + peut monter au-delà de ce que la grille supporte quand le chargeur est mal branché. Avant de toucher à la radio, tu t'entraînes sur la pile de 9 V : une zener de 6,2 V doit tenir la grille, quoi que fasse la ligne.",
    brief: "Un 2N7000 allume une LED rouge : résistance de 470 Ω et LED du rail + au drain, source au rail −. Sa grille est reliée au rail + par 10 kΩ. Place la zener de 6,2 V entre la grille et la source, bague du côté de la grille, puis mesure la tension entre grille et source : elle ne doit plus dépasser 6,2 V environ.",
    points: [
      "Câble le MOSFET et sa LED : la LED s'allume, la grille est à 9 V.",
      "Place la zener de 6,2 V entre la grille et la source, bague du côté de la grille.",
      "Garde la résistance de 10 kΩ entre le rail + et la grille : c'est elle qui limite le courant de la zener.",
      "Mesure la tension entre grille et source : environ 6,2 V, et la LED reste allumée.",
    ],
    lecons: ["3.1E", "3.7F"],
    tips: [
      "Sans la résistance, la zener serait branchée directement sur la pile : elle grillerait.",
      "Courant de la zener : (9 − 6,2) / 10 000, moins de 0,3 mA.",
      "6,2 V suffisent largement à ouvrir un 2N7000, dont le seuil est à 2 V.",
    ],
    start: [],
    tray: { resistors: [470, 10000], leds: ["rouge"], zeners: [3.3, 6.2], transistors: ["nmos"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0], n = nets(c.board);
      const z = alive(c, "diode").find((d) => d.zener && !!q && n(d.b) === n(pins(q).g) && n(d.a) === n(pins(q).s));
      const vgs = q ? volt(c, pins(q).g) - volt(c, pins(q).s) : 0;
      const led = litLeds(c)[0];
      return [
        { label: "LED allumée par le MOSFET, entre 5 et 20 mA", ok: !!q && !!led && noDead(c) && ledMA(c, led) >= 5 && ledMA(c, led) <= 20 && idMA(c, q) >= 5 },
        { label: "Résistance d'au moins 1 kΩ entre le rail + et la grille", ok: !!q && resBetween(c, "T+", pins(q).g, 1000) && n(pins(q).g) !== n("T+") },
        { label: "Zener entre grille et source, bague du côté de la grille", ok: !!z },
        { label: "Tension grille-source mesurée : entre 5,6 et 6,6 V", ok: !!q && !!z && vgs >= 5.6 && vgs <= 6.6 && c.log.some((m) => m.mode === "V" && m.power && between(c, m, pins(q).g, pins(q).s) && m.value >= 5.6 && m.value <= 6.6) },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "n-m-logique", level: 3, chapitre: 9, difficulty: "moyen",
    title: "Le MOSFET du moteur", client: "Ta radio nomade · accord motorisé",
    radio: "Le moteur d'accord appelle plus d'un demi-ampère au démarrage : le 2N7000 et ses 200 mA ne conviennent pas. Dans le bac, le MOSFET N niveau logique de la leçon : un IRLZ44N, gros boîtier, pattes dans l'ordre grille, drain, source.",
    brief: "Commande le moteur avec l'IRLZ44N : moteur entre le rail + et le drain, source au rail −. L'interrupteur va du rail + à la grille, et une résistance de 10 kΩ ramène la grille au rail −. Ajoute la diode de roue libre en parallèle sur le moteur, bague vers le rail +. Mesure enfin la tension entre drain et source, moteur en marche : elle doit rester toute petite.",
    points: [
      "Pose l'IRLZ44N : grille, drain, source, dans cet ordre.",
      "Câble le moteur côté drain, la source au rail −.",
      "Commande la grille : interrupteur vers le rail +, 10 kΩ vers le rail −.",
      "Place la diode de roue libre sur le moteur, bague vers le rail +.",
      "Mesure la tension drain-source, moteur en marche : moins de 0,5 V.",
    ],
    lecons: ["3.6C", "3.9A"],
    tips: [
      "Le brochage n'est pas celui du 2N7000 : la grille est la première patte.",
      "Tension drain-source toute petite : le MOSFET ne chauffe presque pas, tout part dans le moteur.",
      "La diode ne conduit qu'à la coupure, le temps que le courant du bobinage s'éteigne.",
    ],
    start: [],
    tray: { resistors: [10000], leds: [], diodes: true, extras: ["inter", "moteur"], transistors: ["nmos", "irlz44n"] },
    checks: (c) => {
      const q = fets(c, "nmos").find((p) => p.fetModel === "irlz44n"), n = nets(c.board);
      const mot = c.board.parts.find((p) => p.role === "moteur");
      const sw = c.board.parts.find((p) => p.role === "inter");
      const spin = (s: typeof c.sim) => !!mot && Math.abs(s.parts[mot.id]?.voltage ?? 0) >= 4;
      const off = flipped(c);
      const diode = !!q && !!mot && alive(c, "diode").some((d) => !d.zener && n(d.b) === n("T+") && n(d.a) === n(pins(q).d)) && linked(c, mot, "T+", pins(q).d);
      const vds = q ? volt(c, pins(q).d) - volt(c, pins(q).s) : 9;
      return [
        { label: "IRLZ44N en place, source au rail −", ok: !!q && n(pins(q).s) === n("T-") },
        { label: "Interrupteur fermé : le moteur tourne", ok: !!q && c.board.power && !!sw?.closed && spin(c.sim) && noDead(c) },
        { label: "Interrupteur ouvert : il s'arrête", ok: !!q && c.board.power && !!sw?.closed && spin(c.sim) && !!off && !spin(off) },
        { label: "Diode de roue libre sur le moteur, bague vers le rail +", ok: diode },
        { label: "Tension drain-source mesurée, moteur en marche : moins de 0,5 V", ok: !!q && !!sw?.closed && spin(c.sim) && vds < 0.5 && c.log.some((m) => m.mode === "V" && m.power && Math.abs(m.value) < 0.5 && (between(c, m, pins(q).d, pins(q).s) || between(c, m, pins(q).s, pins(q).d))) },
      ];
    },
    xpPerStar: 90,
  },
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
    id: "f-m-high", level: 3, chapitre: 7, difficulty: "moyen",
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
    id: "f-m-bandeau", level: 3, chapitre: 6, difficulty: "moyen",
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
    id: "f-m-jfet-led", level: 3, chapitre: 3, difficulty: "difficile",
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
    id: "f-m-cmos", level: 3, chapitre: 8, difficulty: "difficile",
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
  {
    id: "n-m-repos", level: 3, chapitre: 4, difficulty: "moyen",
    title: "Le préampli d'antenne au repos", client: "Ta radio nomade · préampli d'antenne",
    radio: "Le JFET du préampli, posé au bon courant : la grille tenue à 0 V par une grande résistance, RS qui autopolarise, RD qui place le drain au milieu.",
    brief: "Monte un JFET en source commune, sans signal : RS entre la source et le rail −, RD entre le rail + et le drain, et une grande résistance qui tient la grille au rail −. Vise environ 2 mA, puis mesure le drain : il doit rester assez loin des deux rails pour que le signal ait de la place.",
    tips: [
      "J113 face plate vers toi : source, grille, drain. Attention, le bac contient aussi un MOSFET : il ne conduirait pas avec une grille à 0 V.",
      "RS = 330 Ω donne environ 1,8 mA. RD = (9 − VD) / ID : vise un drain vers 5 V.",
      "La grille ne prend aucun courant : 1 MΩ la tient à 0 V sans rien charger.",
    ],
    start: [],
    tray: { resistors: [150, 330, 1000, 2200, 4700, 1000000], leds: [], transistors: ["njfet", "nmos"] },
    checks: (c) => {
      const q = fets(c, "njfet")[0];
      const vd = q ? vTo0(c, pins(q).d) : [];
      return [
        { label: "JFET : résistance entre la source et le rail −", ok: !!q && resBetween(c, pins(q).s, "T-") },
        { label: "Grille tenue au rail − par 470 kΩ au moins", ok: !!q && resBetween(c, pins(q).g, "T-", 470000) },
        { label: "Courant de drain entre 1,2 et 2,6 mA", ok: !!q && idMA(c, q) >= 1.2 && idMA(c, q) <= 2.6 },
        { label: "Drain mesuré entre 3,5 et 6,5 V", ok: vd.some((v) => v >= 3.5 && v <= 6.5) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "n-m-selecteur", level: 3, chapitre: 5, difficulty: "moyen",
    title: "L'interrupteur analogique", client: "Ta radio nomade · sélecteur de source",
    radio: "Un MOSFET entre une source et le préampli : grille haute, il recopie la tension ; grille basse, il la coupe. Deux comme lui feront le sélecteur.",
    brief: "Un pont de deux 10 kΩ joue la source (environ 4,5 V). Un MOSFET N la relie au « préampli », une résistance de 100 kΩ vers le rail − : drain sur le pont, source sur le préampli. Un interrupteur amène le + sur la grille par 10 kΩ, une 100 kΩ la tire au rail −. Interrupteur fermé, mesure la sortie : elle doit recopier le pont.",
    tips: [
      "Grille à 8 V, source à 4 V : VGS = 4 V, bien au-dessus du seuil, le canal est une toute petite résistance.",
      "Sans la 100 kΩ de tirage, la grille resterait chargée après l'ouverture : la source ne serait jamais coupée.",
      "Mesure : sonde rouge dans la bande de la source du MOSFET, noire sur le rail −.",
    ],
    start: [],
    tray: { resistors: [1000, 10000, 100000], leds: [], transistors: ["nmos", "pmos"], extras: ["inter"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const sw = c.board.parts.find((p) => p.role === "inter");
      const off = flipped(c);
      const vin = q ? volt(c, pins(q).d) : 0, vout = q ? volt(c, pins(q).s) : 0;
      const outOff = q && off ? volt(c, pins(q).s, off) : 99;
      return [
        { label: "Interrupteur fermé : la sortie recopie la source (écart < 0,1 V)", ok: c.board.power && !!sw?.closed && !!q && vout > 1 && Math.abs(vin - vout) < 0.1 },
        { label: "Interrupteur ouvert : la sortie tombe sous 0,5 V", ok: c.board.power && !!sw?.closed && !!q && vout > 1 && outOff < 0.5 },
        { label: "Grille tirée au rail − par 47 kΩ au moins", ok: !!q && resBetween(c, pins(q).g, "T-", 47000) },
        { label: "Sortie mesurée au voltmètre", ok: !!q && vTo0(c, pins(q).s).some((v) => v > 1) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "n-m-accord", level: 3, chapitre: 9, difficulty: "difficile",
    title: "Le relais du moteur d'accord", client: "Ta radio nomade · accord motorisé",
    radio: "Le moteur d'accord tire plus que ne tiendrait un petit 2N7000 : le MOSFET commande un relais, et c'est le contact du relais qui alimente le moteur.",
    brief: "Le moteur de l'accord tire environ 600 mA : trois fois ce que supporte le 2N7000. Le MOSFET N commande donc la bobine d'un relais (source au rail −, bobine entre le rail + et le drain, diode de roue libre aux bornes de la bobine, cathode côté +). Le contact du relais relie le moteur au rail +. Un interrupteur amène le + sur la grille par 10 kΩ, une 100 kΩ la tire au rail −.",
    tips: [
      "Relais : la bobine est entre les rangées e et f de sa première colonne ; le commun est en rangée e trois colonnes plus loin, le contact travail juste en face, rangée f.",
      "Le moteur directement dans le drain grillerait le 2N7000 (200 mA au plus).",
      "Sans diode, la bobine crache une surtension à chaque coupure : c'est le MOSFET qui la prendrait.",
    ],
    start: [],
    tray: { resistors: [10000, 100000], leds: [], transistors: ["nmos", "pmos"], diodes: true, extras: ["inter", "moteur", "relais:9"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const mot = c.board.parts.find((p) => p.role === "moteur");
      const coil = alive(c, "relay")[0];
      const n = nets(c.board);
      const spin = (s: typeof c.sim) => !!mot && Math.abs(s.parts[mot.id]?.voltage ?? 0) >= 4;
      const off = flipped(c);
      const sw = c.board.parts.find((p) => p.role === "inter");
      const fly = !!coil && alive(c, "diode").some((d) => !d.zener && linked(c, d, coil.a, coil.b) && n(d.b) === n("T+"));
      return [
        { label: "Interrupteur fermé : le moteur tourne", ok: c.board.power && !!sw?.closed && spin(c.sim) },
        { label: "Interrupteur ouvert : il s'arrête", ok: c.board.power && !!sw?.closed && spin(c.sim) && !!off && !spin(off) },
        { label: "Le moteur ne passe pas par le MOSFET (moins de 200 mA dans le drain)", ok: !!q && c.board.power && spin(c.sim) && idMA(c, q) < 200 },
        { label: "Diode de roue libre aux bornes de la bobine, cathode côté +", ok: fly },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "n-m-puits", level: 3, chapitre: 10, difficulty: "difficile",
    title: "Le courant de charge constant", client: "Ta radio nomade · chargeur",
    radio: "Le chargeur impose son courant à la batterie, quelle que soit la tension de l'adaptateur. Ici, une LED blanche joue la batterie : son courant ne doit pas bouger.",
    brief: "Puits de courant : une zener de 5,1 V (alimentée par 1 kΩ depuis le rail +) fixe la grille d'un MOSFET N ; RS entre la source et le rail −. La LED blanche, dans le drain, doit recevoir 12 à 20 mA. Choisis RS, puis vérifie le courant à l'ampèremètre, en série avec la LED.",
    tips: [
      "I ≈ (VZ − VGS) / RS, avec VGS ≈ 2,2 V à ces courants : 180 Ω donnent environ 16 mA.",
      "La zener se monte cathode (bague) côté résistance, anode au rail −.",
      "Pour l'ampèremètre, amène le + à l'anode de la LED par un fil, puis remplace ce fil par le multimètre.",
    ],
    start: [],
    tray: { resistors: [100, 180, 330, 1000], leds: ["blanc"], transistors: ["nmos", "njfet"], zeners: [3.3, 5.1] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const n = nets(c.board);
      const led = alive(c, "led").find((p) => q && n(p.b) === n(pins(q).d));
      const i = led ? ledMA(c, led) : 0;
      const z = alive(c, "diode").some((d) => !!d.zener && q && n(d.b) === n(pins(q).g) && n(d.a) === n("T-"));
      const hi = led ? (simulate({ ...c.board, volts: c.board.volts + 3 }).parts[led.id]?.current ?? 0) * 1000 : 0;
      return [
        { label: "Zener sur la grille, anode au rail −", ok: z },
        { label: "LED dans le drain : 12 à 20 mA", ok: i >= 12 && i <= 20 },
        { label: "Courant vérifié à l'ampèremètre", ok: ammeter(c, 12, 20) },
        { label: "Avec 3 V de plus, le courant change de moins de 5 %", ok: i > 0 && Math.abs(hi - i) / i < 0.05 },
      ];
    },
    xpPerStar: 100,
  },
  // Échelle complète : un sujet facultatif par section, une épreuve facile aux sections 9 et 10.
  {
    id: "f-m-seuil", level: 3, chapitre: 1, difficulty: "difficile",
    title: "Trouver le seuil du 2N7000", client: FAC,
    radio: "La fiche du 2N7000 annonce un seuil vers 2 V. Avant de lui confier ta radio, tu vérifies toi-même à quelle tension de grille il s'ouvre.",
    brief: "Une LED rouge et sa 470 Ω dans le drain d'un 2N7000, la source au rail −. Un pont de deux résistances fixe la grille : 100 kΩ depuis le rail +, et une résistance vers le rail − que tu choisis. Trouve un pont qui laisse la LED éteinte et mesure la grille, puis un pont qui l'allume et mesure encore : le seuil est entre les deux.",
    points: [
      "Câble la LED et sa résistance du rail + au drain, la source au rail −.",
      "Fixe la grille par un pont : 100 kΩ en haut, 22 kΩ en bas. Mesure la grille, regarde la LED.",
      "Change la résistance du bas pour faire monter la grille, et mesure de nouveau.",
      "Encadre le seuil : une mesure LED éteinte, une mesure LED allumée.",
    ],
    lecons: ["3.1C", "3.1D"],
    tips: [
      "Grille = 9 × Rbas / (100 kΩ + Rbas) : 22 kΩ donnent 1,6 V, 47 kΩ donnent 2,9 V.",
      "La grille ne prend aucun courant : le pont donne exactement la tension calculée.",
      "Mesure : sonde rouge dans la bande de la grille, noire sur le rail −.",
    ],
    start: [],
    tray: { resistors: [470, 22000, 47000, 100000], leds: ["rouge"], transistors: ["nmos"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const vg = q ? vTo0(c, pins(q).g) : [];
      const n = nets(c.board);
      const led = litLeds(c)[0];
      return [
        { label: "Grille fixée par un pont de deux résistances", ok: !!q && resBetween(c, pins(q).g, "T-", 10000) && resBetween(c, pins(q).g, "T+", 10000) },
        { label: "Sous le seuil : grille mesurée à moins de 1,9 V", ok: vg.some((v) => v > 0.5 && v < 1.9) },
        { label: "Au-dessus du seuil : grille mesurée à plus de 2,5 V", ok: vg.some((v) => v > 2.5) },
        { label: "LED allumée à la fin, dans le drain", ok: !!q && !!led && n(led.b) === n(pins(q).d) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "f-m-deux-jfet", level: 3, chapitre: 2, difficulty: "difficile",
    title: "Un second JFET à la place de RS", client: FAC,
    radio: "Le suiveur de l'antenne active recopie mieux quand un second JFET remplace sa résistance de source : il tire un courant fixe, et la source se cale sur la grille.",
    brief: "Un pont de deux 100 kΩ fixe la grille du JFET du haut à 4,5 V ; son drain va au rail +. Sous sa source, pas de résistance : un second JFET, grille et source au rail −, drain sur la source du premier. Mesure la grille du haut, puis sa source : l'écart doit rester sous 0,3 V.",
    points: [
      "Pose le JFET du haut : drain au rail +, grille sur le pont de deux 100 kΩ.",
      "Pose le JFET du bas : grille et source au rail −, drain sur la source du premier.",
      "Mesure la grille du JFET du haut, puis sa source.",
      "Vérifie que la source recopie la grille à moins de 0,3 V près.",
    ],
    lecons: ["3.2D", "3.2F", "3.2H"],
    tips: [
      "J113 face plate vers toi : source, grille, drain.",
      "Le JFET du bas, grille à la source, laisse passer IDSS. Le JFET du haut, pareil au premier, passe ce même courant avec VGS = 0 : sa source est à la tension de sa grille.",
      "Mesures : sonde rouge dans la bande de la grille (puis de la source), noire sur le rail −.",
    ],
    start: [],
    tray: { resistors: [1000, 100000], leds: [], transistors: ["njfet", "nmos"] },
    checks: (c) => {
      const js = fets(c, "njfet");
      const n = nets(c.board);
      const bas = js.find((q) => n(pins(q).s) === n("T-") && n(pins(q).g) === n("T-"));
      const haut = js.find((q) => q !== bas && n(pins(q).d) === n("T+"));
      const vg = haut ? vTo0(c, pins(haut).g) : [], vs = haut ? vTo0(c, pins(haut).s) : [];
      return [
        { label: "JFET du bas : grille et source au rail −", ok: !!bas },
        { label: "Son drain est sur la source du JFET du haut", ok: !!bas && !!haut && n(pins(bas).d) === n(pins(haut).s) },
        { label: "Grille du haut mesurée (3,5 à 5,5 V)", ok: vg.some((v) => v > 3.5 && v < 5.5) },
        { label: "Source mesurée à moins de 0,3 V de la grille", ok: !!bas && vg.some((g) => g > 3.5 && vs.some((s) => Math.abs(g - s) < 0.3)) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "f-m-vp", level: 3, chapitre: 3, difficulty: "difficile",
    title: "Mesurer la tension de pincement", client: FAC,
    radio: "Deux J113 du même sachet n'ont pas la même tension de pincement. Pour calculer la résistance du voyant, il faut celle du tien, mesurée.",
    brief: "Grille au rail −, drain au rail +, et une très grande résistance entre la source et le rail −. Le JFET ne laisse alors passer presque rien : il se pince tout seul, et sa source monte jusqu'à la valeur de Vp. Mesure la source.",
    points: [
      "Relie la grille au rail − et le drain au rail +.",
      "Choisis la résistance de source qui laisse passer le moins de courant.",
      "Mesure la tension de la source : c'est Vp, au signe près.",
      "Compare avec la fiche du J113 : −1,5 V environ.",
    ],
    lecons: ["3.3C", "3.3E"],
    tips: [
      "Avec 1 MΩ, il passe à peine plus d'un microampère : le JFET est au bord du blocage, donc VGS ≈ Vp.",
      "Avec 330 Ω, il passerait près de 2 mA et la source ne monterait qu'à 0,6 V : ce n'est pas Vp.",
      "Mesure : sonde rouge dans la bande de la source, noire sur le rail −.",
    ],
    start: [],
    tray: { resistors: [330, 10000, 1000000], leds: [], transistors: ["njfet"] },
    checks: (c) => {
      const q = fets(c, "njfet")[0];
      const n = nets(c.board);
      return [
        { label: "Grille au rail −, drain au rail +", ok: !!q && n(pins(q).g) === n("T-") && n(pins(q).d) === n("T+") },
        { label: "Au moins 470 kΩ entre la source et le rail −", ok: !!q && resBetween(c, pins(q).s, "T-", 470000) },
        { label: "Source mesurée : 1,2 à 1,7 V", ok: !!q && resBetween(c, pins(q).s, "T-", 470000) && vTo0(c, pins(q).s).some((v) => v >= 1.2 && v <= 1.7) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "n-m-deux-etages", level: 3, chapitre: 4, difficulty: "difficile",
    title: "Un suiveur derrière le préampli", client: FAC,
    radio: "Le drain du préampli ne supporte pas d'être chargé. Un second JFET, monté en suiveur, prend sa tension sans rien lui demander et la tient à la disposition du reste de la radio.",
    brief: "Premier étage, le préampli au repos : RS de 330 Ω, RD de 2,2 kΩ, grille tenue au rail − par 1 MΩ. Second étage : un JFET dont la grille est sur le drain du premier, le drain au rail +, et 2,2 kΩ entre la source et le rail −. Mesure le drain du premier étage, puis la source du second.",
    points: [
      "Monte le préampli au repos et mesure son drain.",
      "Ajoute le suiveur : grille sur le drain du premier JFET, drain au rail +.",
      "Place la résistance de source du suiveur.",
      "Mesure la source du suiveur, et vérifie que le drain du préampli n'a pas bougé.",
    ],
    lecons: ["3.2F", "3.4B", "3.4D", "3.4G"],
    tips: [
      "La grille du suiveur ne prend aucun courant : le drain du préampli reste où il était.",
      "La source d'un JFET suiveur se place un peu au-dessus de sa grille, de moins de 1,5 V.",
      "Mesures : sonde rouge dans la bande du drain (puis de la source du suiveur), noire sur le rail −.",
    ],
    start: [],
    tray: { resistors: [330, 2200, 10000, 1000000], leds: [], transistors: ["njfet", "nmos"] },
    checks: (c) => {
      const js = fets(c, "njfet");
      const n = nets(c.board);
      const q2 = js.find((q) => n(pins(q).d) === n("T+") && js.some((x) => x !== q && n(pins(x).d) === n(pins(q).g)));
      const q1 = q2 ? js.find((x) => x !== q2 && n(pins(x).d) === n(pins(q2).g)) : undefined;
      const vd = q1 ? vTo0(c, pins(q1).d) : [], vs = q2 ? vTo0(c, pins(q2).s) : [];
      return [
        { label: "Préampli : RS, RD, et la grille tenue au rail −", ok: !!q1 && resBetween(c, pins(q1).s, "T-") && resBetween(c, pins(q1).d, "T+") && resBetween(c, pins(q1).g, "T-", 470000) },
        { label: "Suiveur : grille sur le drain du préampli, drain au rail +", ok: !!q2 && resBetween(c, pins(q2).s, "T-") },
        { label: "Drain du préampli mesuré entre 3,5 et 6,5 V", ok: vd.some((v) => v >= 3.5 && v <= 6.5) },
        { label: "Source du suiveur mesurée, moins de 1,5 V au-dessus", ok: vd.some((d) => d >= 3.5 && d <= 6.5 && vs.some((v) => v - d > 0 && v - d < 1.5)) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "n-m-voie-haute", level: 3, chapitre: 5, difficulty: "difficile",
    title: "Laisser passer une tension haute", client: FAC,
    radio: "Une source du sélecteur monte presque jusqu'au + de la batterie. Un MOSFET N seul la raboterait : il lui faut un canal P.",
    brief: "Un pont 1 kΩ / 10 kΩ joue la source : environ 8,2 V. Fais-la passer vers le « préampli » (100 kΩ vers le rail −) par un MOSFET, commandé par un interrupteur. Le bac contient un canal N et un canal P : un seul recopie une tension aussi haute. Interrupteur fermé, la sortie recopie la source ; ouvert, elle tombe à zéro.",
    points: [
      "Fabrique la source : 1 kΩ depuis le rail +, 10 kΩ vers le rail −.",
      "Choisis le MOSFET qui reste grand ouvert pour une tension proche du +.",
      "Câble sa grille : une résistance la rappelle du côté où il est bloqué, l'interrupteur l'amène de l'autre.",
      "Mesure la sortie, interrupteur fermé.",
    ],
    lecons: ["3.5A", "3.5B", "3.5C"],
    tips: [
      "Un canal N s'ouvre si sa grille dépasse sa source de 2 V : avec 9 V sur la grille, il ne recopie rien au-dessus de 7 V.",
      "Un canal P s'ouvre quand sa grille est plus basse que sa source : grille au rail −, il passe 8,2 V sans rien perdre.",
      "BS250 : source sur le pont, drain vers le préampli. 100 kΩ rappellent la grille au rail +, l'interrupteur la met au rail −.",
    ],
    start: [],
    tray: { resistors: [1000, 10000, 100000], leds: [], transistors: ["nmos", "pmos"], extras: ["inter"] },
    checks: (c) => {
      const q = fets(c)[0];
      const sw = c.board.parts.find((p) => p.role === "inter");
      const off = flipped(c);
      const a = q ? volt(c, pins(q).s) : 0, b = q ? volt(c, pins(q).d) : 0;
      const vin = Math.max(a, b), vout = Math.min(a, b);
      const out = q ? (a > b ? pins(q).d : pins(q).s) : "";
      const outOff = q && off ? volt(c, out, off) : 99;
      const on = c.board.power && !!sw?.closed && !!q && vin > 7.5;
      return [
        { label: "Source à plus de 7,5 V sur le MOSFET", ok: c.board.power && !!q && vin > 7.5 },
        { label: "Interrupteur fermé : la sortie recopie la source (écart < 0,1 V)", ok: on && vin - vout < 0.1 },
        { label: "Interrupteur ouvert : la sortie tombe sous 0,5 V", ok: on && vin - vout < 0.1 && outOff < 0.5 },
        { label: "Sortie mesurée au voltmètre (plus de 7,5 V)", ok: !!q && vTo0(c, out).some((v) => v > 7.5) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "f-m-grille-faible", level: 3, chapitre: 6, difficulty: "difficile",
    title: "Le seuil ne suffit pas", client: FAC,
    radio: "Juste au-dessus de son seuil, le MOSFET du cadran laisse passer un peu de courant, mais il garde des volts pour lui : le cadran pâlit et le MOSFET chauffe. Tu le constates au voltmètre.",
    brief: "Deux LED, chacune avec sa 330 Ω, sur le drain d'un 2N7000. Commande d'abord la grille juste au-dessus du seuil (pont 100 kΩ en haut, 33 kΩ en bas) et mesure VDS. Puis commande-la franchement (10 kΩ en haut, 100 kΩ en bas) et mesure encore : VDS doit tomber sous 0,3 V.",
    points: [
      "Câble les deux LED et leurs résistances du rail + au drain, la source au rail −.",
      "Grille à 2,2 V environ : mesure la tension entre drain et source.",
      "Refais le pont pour amener la grille vers 8 V, et mesure de nouveau.",
      "Compare : c'est la tension perdue dans le MOSFET, donc sa chaleur.",
    ],
    lecons: ["3.1D", "3.1H", "3.6B", "3.6C"],
    tips: [
      "Grille = 9 × Rbas / (Rhaut + Rbas) : 100 kΩ / 33 kΩ donnent 2,2 V ; 10 kΩ / 100 kΩ donnent 8,2 V.",
      "Puissance perdue = VDS × courant. Grand ouvert, le MOSFET ne garde que quelques centièmes de volt.",
      "Pour VDS : sonde rouge dans la bande du drain, noire dans celle de la source.",
    ],
    start: [],
    tray: { resistors: [330, 10000, 33000, 100000], leds: ["rouge", "jaune"], transistors: ["nmos"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const n = nets(c.board);
      const inD = litLeds(c).filter((l) => q && n(l.b) === n(pins(q).d));
      const vds = q ? c.log.filter((m) => m.mode === "V" && m.power && between(c, m, pins(q).d, pins(q).s)).map((m) => m.value) : [];
      return [
        { label: "Grille trop juste : VDS mesuré à plus de 1 V", ok: vds.some((v) => v > 1 && v < 8) },
        { label: "Grille franche : VDS mesuré sous 0,3 V", ok: vds.some((v) => v >= 0 && v < 0.3) },
        { label: "Deux LED allumées sur le drain à la fin", ok: inD.length >= 2 && !!q && idMA(c, q) > 30 },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "n-m-np", level: 3, chapitre: 7, difficulty: "difficile",
    title: "Un petit N pour commander le P", client: FAC,
    radio: "L'interrupteur général coupe le fil du + avec un MOSFET P. Sa grille doit descendre au rail − pour l'ouvrir : c'est un petit MOSFET N, commandé par le bouton, qui s'en charge.",
    brief: "La LED verte et sa 470 Ω jouent la radio, cathode au rail −. Un MOSFET P coupe leur + : source au rail +, grille rappelée au + par 100 kΩ. Un MOSFET N tire cette grille vers le rail − : son drain sur la grille du P, sa source au rail −. L'interrupteur amène le + sur la grille du N par 10 kΩ ; une 100 kΩ la tire au rail −.",
    points: [
      "Câble le MOSFET P en haut : source au rail +, la LED et sa résistance entre le drain et le rail −.",
      "Rappelle sa grille au rail + par 100 kΩ : au repos, la radio est éteinte.",
      "Ajoute le MOSFET N : drain sur la grille du P, source au rail −.",
      "Commande la grille du N par l'interrupteur, avec sa résistance vers le rail −.",
    ],
    lecons: ["3.7A", "3.7B", "3.7C"],
    tips: [
      "BS250 et 2N7000, face plate vers toi : source, grille, drain.",
      "Interrupteur fermé : le N conduit, la grille du P tombe à 0 V, le P s'ouvre. Interrupteur ouvert : la 100 kΩ remonte la grille du P au +, il se bloque.",
      "Sans la résistance vers le rail −, la grille du N resterait chargée et la radio ne s'éteindrait plus.",
    ],
    start: [],
    tray: { resistors: [470, 10000, 100000], leds: ["vert"], transistors: ["nmos", "pmos"], extras: ["inter"] },
    checks: (c) => {
      const p = fets(c, "pmos")[0], q = fets(c, "nmos")[0];
      const n = nets(c.board);
      const sw = c.board.parts.find((x) => x.role === "inter");
      const off = flipped(c);
      const led = litLeds(c)[0];
      const on = c.board.power && !!sw?.closed && !!led && n(led.b) === n("T-");
      return [
        { label: "Interrupteur fermé : LED allumée, cathode au rail −", ok: on },
        { label: "Interrupteur ouvert : elle s'éteint", ok: on && !!off && !off.parts[led!.id]?.lit },
        { label: "MOSFET P : source au rail +, grille rappelée au + par une résistance", ok: !!p && n(pins(p).s) === n("T+") && resBetween(c, pins(p).g, "T+", 10000) },
        { label: "MOSFET N : drain sur la grille du P, source au rail −", ok: !!p && !!q && n(pins(q).d) === n(pins(p).g) && n(pins(q).s) === n("T-") },
        { label: "Grille du N tirée au rail − par une résistance", ok: !!q && resBetween(c, pins(q).g, "T-", 10000) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "f-m-nand", level: 3, chapitre: 8, difficulty: "difficile",
    title: "Une porte NON-ET en quatre MOSFET", client: FAC,
    radio: "La veille de la radio ne s'arrête que si deux conditions sont réunies. Une porte NON-ET le dit avec quatre MOSFET, et tu la construis pièce par pièce.",
    brief: "Deux MOSFET P en parallèle en haut : sources au rail +, drains reliés, c'est la sortie. Deux MOSFET N en série en bas : le premier a son drain sur la sortie, le second sa source au rail −. Chaque entrée commande un P et un N. Mets les deux entrées au rail + et mesure la sortie, puis une entrée au rail − et mesure encore.",
    points: [
      "Pose les deux MOSFET P : sources au rail +, drains reliés ensemble.",
      "Pose les deux MOSFET N en série entre la sortie et le rail −.",
      "Relie chaque entrée à la grille d'un P et à la grille d'un N.",
      "Mesure la sortie pour deux entrées au +, puis avec une entrée au rail −.",
    ],
    lecons: ["3.8B", "3.8D"],
    tips: [
      "La sortie ne tombe à 0 V que si les deux N conduisent, donc si les deux entrées sont au +.",
      "Une entrée ne reste jamais en l'air : un fil la pique au rail + ou au rail −.",
      "Mesure la sortie (bande des drains des P) par rapport au rail −.",
    ],
    start: [],
    tray: { resistors: [1000], leds: ["vert"], transistors: ["pmos", "nmos"] },
    checks: (c) => {
      const ps = fets(c, "pmos"), ns = fets(c, "nmos");
      const n = nets(c.board);
      const g = (x: Part) => n(pins(x).g);
      const out = ps[0] ? n(pins(ps[0]).d) : "";
      const haut = ps.length >= 2 && ps.slice(0, 2).every((p) => n(pins(p).s) === n("T+") && n(pins(p).d) === out);
      const top = ns.find((q) => n(pins(q).d) === out), bot = ns.find((q) => q !== top && n(pins(q).s) === n("T-"));
      const bas = !!top && !!bot && n(pins(top).s) === n(pins(bot).d);
      const paires = haut && bas && g(top!) !== g(bot!) && [g(ps[0]), g(ps[1])].sort().join() === [g(top!), g(bot!)].sort().join();
      const vo = paires ? vTo0(c, pins(ps[0]).d) : [];
      return [
        { label: "Deux MOSFET P en parallèle entre le rail + et la sortie", ok: haut },
        { label: "Deux MOSFET N en série entre la sortie et le rail −", ok: bas },
        { label: "Chaque entrée commande un P et un N", ok: paires },
        { label: "Deux entrées au + : sortie mesurée sous 0,5 V", ok: vo.some((v) => v >= 0 && v < 0.5) },
        { label: "Une entrée au rail − : sortie mesurée à plus de 8 V", ok: vo.some((v) => v > 8) },
      ];
    },
    xpPerStar: 110,
  },
  {
    id: "n-m-moteur", level: 3, chapitre: 9, difficulty: "facile",
    title: "L'appel du moteur au démarrage", client: "Ta radio nomade · accord motorisé",
    radio: "Avant de choisir le transistor du moteur d'accord, il faut savoir ce que ce moteur appelle au démarrage. Tu le trouves avec l'ohmmètre et une division.",
    brief: "Pose le moteur seul sur la plaque et mesure son bobinage à l'ohmmètre. Branche-le ensuite sur la pile, à travers l'interrupteur, et mesure sa tension. Tension divisée par résistance : c'est le courant qu'il appelle au démarrage. Compare avec les 200 mA que supporte un 2N7000.",
    points: [
      "Mesure la résistance du bobinage à l'ohmmètre, moteur seul, pile coupée.",
      "Câble la boucle : rail +, interrupteur, moteur, rail −.",
      "Mesure la tension aux bornes du moteur qui tourne.",
      "Calcule le courant de démarrage, et compare-le aux 200 mA d'un 2N7000.",
    ],
    lecons: ["3.6C", "3.9A"],
    tips: [
      "L'ohmmètre se pose aux deux bornes du moteur, avant de le relier à quoi que ce soit.",
      "Courant de démarrage = tension / résistance du bobinage. Ici, plus d'un demi-ampère.",
      "N'essaie pas l'ampèremètre dans cette boucle : son fusible fond à 0,4 A.",
    ],
    start: [],
    tray: { resistors: [], leds: [], extras: ["inter", "moteur"] },
    checks: (c) => {
      const mot = c.board.parts.find((p) => p.role === "moteur");
      const sw = c.board.parts.find((p) => p.role === "inter");
      const spin = (s: typeof c.sim) => !!mot && Math.abs(s.parts[mot.id]?.voltage ?? 0) >= 4;
      const off = flipped(c);
      return [
        { label: "Bobinage mesuré à l'ohmmètre : 10 à 20 Ω", ok: c.log.some((m) => m.mode === "ohm" && m.value >= 10 && m.value <= 20) },
        { label: "Interrupteur fermé : le moteur tourne", ok: c.board.power && !!sw?.closed && spin(c.sim) },
        { label: "Interrupteur ouvert : il s'arrête", ok: c.board.power && !!sw?.closed && spin(c.sim) && !!off && !spin(off) },
        { label: "Tension du moteur mesurée (plus de 7 V)", ok: !!mot && c.log.some((m) => m.mode === "V" && m.power && Math.abs(m.value) > 7 && (between(c, m, mot.a, mot.b) || between(c, m, mot.b, mot.a))) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "n-m-controle", level: 3, chapitre: 10, difficulty: "facile",
    title: "Contrôler le courant de charge", client: "Ta radio nomade · chargeur",
    radio: "Le chargeur est déjà câblé : une LED blanche joue la batterie. Avant de le brancher sur une vraie batterie, tu contrôles ce qu'il débite et ce que son MOSFET doit dissiper.",
    brief: "Le montage est fait : zener sur la grille, résistance de 180 Ω sous la source, LED dans le drain. Mesure la tension aux bornes de la résistance de source et déduis-en le courant. Vérifie-le à l'ampèremètre, en série avec la LED. Mesure enfin la tension entre drain et source : multipliée par le courant, c'est la chaleur du MOSFET.",
    points: [
      "Mesure la tension aux bornes de la résistance de source.",
      "Calcule le courant : cette tension divisée par 180 Ω.",
      "Vérifie à l'ampèremètre, à la place du fil qui amène le + à la LED, puis remets le fil.",
      "Mesure la tension entre drain et source, et calcule la puissance perdue dans le MOSFET.",
    ],
    lecons: ["3.10A", "3.10B", "3.10D"],
    tips: [
      "Résistance de source : sonde rouge dans la bande de la source, noire sur le rail −.",
      "Le fil rouge, colonne 15, amène le + à la LED : retire-le à la pince et pique l'ampèremètre à sa place.",
      "Puissance = tension entre drain et source × courant. Ici, quelques dizaines de milliwatts.",
    ],
    start: [
      { id: "rz", kind: "resistor", a: "T+:2", b: "a2", ohms: 1000 },
      { id: "z", kind: "diode", a: "T-:3", b: "b2", zener: 5.1 },
      { id: "q", kind: "transistor", a: "a10", b: "a12", fet: "nmos" },
      { id: "g", kind: "wire", a: "c2", b: "b11", wire: "#d9a400" },
      { id: "rs", kind: "resistor", a: "b10", b: "T-:10", ohms: 180 },
      { id: "d", kind: "led", a: "b15", b: "c12", color: "blanc" },
      { id: "w", kind: "wire", a: "T+:15", b: "a15", wire: "#d33" },
    ],
    tray: { resistors: [], leds: [] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const led = litLeds(c)[0];
      const vrs = q ? vTo0(c, pins(q).s) : [];
      return [
        { label: "Tension de la résistance de source mesurée (2 à 4 V)", ok: vrs.some((v) => v >= 2 && v <= 4) },
        { label: "Courant de charge mesuré : 12 à 20 mA", ok: ammeter(c, 12, 20) },
        { label: "Tension entre drain et source mesurée", ok: !!q && c.log.some((m) => m.mode === "V" && m.power && between(c, m, pins(q).d, pins(q).s) && m.value > 0.3) },
        { label: "Fil remis : la LED est allumée à la fin", ok: !!led },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "n-m-limite", level: 3, chapitre: 10, difficulty: "difficile",
    title: "Le MOSFET dosé par un NPN", client: FAC,
    radio: "Autre façon de fixer le courant de charge : un NPN surveille la résistance de mesure. Dès qu'elle atteint 0,65 V, il retient la grille du MOSFET.",
    brief: "La LED blanche joue la batterie, dans le drain d'un MOSFET N. Sa grille reçoit le + par 10 kΩ. Entre la source et le rail −, une résistance de mesure. Un NPN a sa base sur la source, son émetteur au rail −, son collecteur sur la grille. Choisis la résistance de mesure pour un courant de 10 à 18 mA, et vérifie-le à l'ampèremètre.",
    points: [
      "Câble la LED dans le drain, et amène le + sur la grille par 10 kΩ.",
      "Place la résistance de mesure entre la source et le rail −.",
      "Branche le NPN : base sur la source, émetteur au rail −, collecteur sur la grille.",
      "Choisis la résistance pour 10 à 18 mA, et vérifie à l'ampèremètre, en série avec la LED.",
    ],
    lecons: ["3.10B", "3.10C"],
    tips: [
      "Le courant se règle tout seul à 0,65 V / R : 47 Ω donnent environ 14 mA.",
      "2N3904 face plate vers toi : émetteur, base, collecteur.",
      "Pour l'ampèremètre, amène le + à l'anode de la LED par un fil, puis remplace ce fil par le multimètre.",
    ],
    start: [],
    tray: { resistors: [22, 47, 150, 10000], leds: ["blanc"], transistors: ["nmos", "npn"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const t = alive(c, "transistor").find((p) => !p.fet);
      const n = nets(c.board);
      const led = alive(c, "led").find((p) => q && n(p.b) === n(pins(q).d));
      const i = led ? ledMA(c, led) : 0;
      const b = t ? bjtHoles(t) : null;
      const hi = led ? (simulate({ ...c.board, volts: c.board.volts + 3 }).parts[led.id]?.current ?? 0) * 1000 : 0;
      return [
        { label: "NPN : base sur la source, collecteur sur la grille, émetteur au rail −", ok: !!q && !!b && n(b.b) === n(pins(q).s) && n(b.c) === n(pins(q).g) && n(b.e) === n("T-") },
        { label: "LED dans le drain : 10 à 18 mA", ok: i >= 10 && i <= 18 },
        { label: "Courant vérifié à l'ampèremètre", ok: ammeter(c, 10, 18) },
        { label: "Avec 3 V de plus, le courant change de moins de 5 %", ok: i > 0 && Math.abs(hi - i) / i < 0.05 },
      ];
    },
    xpPerStar: 110,
  },
  {
    id: "n-m-jour", level: 3, chapitre: 1, difficulty: "moyen",
    title: "Le voyant de plein jour", client: "Radio nomade",
    radio: "En balade, l'écran de ta radio se lit mal au soleil. Un voyant doit s'allumer en plein jour, et s'éteindre tout seul quand la lumière baisse pour ne pas vider la batterie.",
    brief: "Une photorésistance et une résistance forment un pont sur la grille d'un 2N7000 : au jour, la grille monte et le MOSFET allume une LED rouge par sa 470 Ω ; dans le noir, elle retombe et la LED s'éteint. Mesure la grille en plein jour. Cache la photorésistance sous ta main pour essayer.",
    points: [
      "Pont de lumière : la photorésistance du rail + vers la grille, une résistance de la grille au rail −.",
      "Pose le 2N7000 : source au rail −, grille sur le point milieu du pont.",
      "La LED rouge et sa 470 Ω vont du rail + au drain.",
      "Mesure la grille en plein jour, puis cache la photorésistance : la LED doit s'éteindre.",
    ],
    lecons: ["3.1D", "3.1E"],
    tips: [
      "La photorésistance fait environ 10 kΩ à la lumière de l'atelier, 250 kΩ sous ta main.",
      "Avec 10 kΩ vers le rail −, la grille passe de 4,5 V au jour à 0,3 V dans le noir. Avec 100 kΩ, elle resterait au-dessus du seuil même dans le noir.",
      "2N7000, face plate vers toi : source, grille, drain.",
    ],
    start: [],
    tray: { resistors: [470, 10000, 100000], leds: ["rouge"], transistors: ["nmos"], extras: ["ldr"] },
    checks: (c) => {
      const q = fets(c, "nmos")[0];
      const ldr = c.board.parts.find((p) => p.role === "ldr" && !p.dead);
      const led = alive(c, "led")[0];
      const at = (lux: number) => simulate({ ...c.board, power: true, lux });
      const jour = at(100), nuit = at(1);
      const mA = led ? Math.abs(jour.parts[led.id]?.current ?? 0) * 1000 : 0;
      return [
        { label: "Photorésistance entre le rail + et la grille", ok: !!q && !!ldr && linked(c, ldr, "T+", pins(q).g) },
        { label: "Une résistance de la grille au rail −", ok: !!q && resBetween(c, pins(q).g, "T-", 1000) },
        { label: "En plein jour : LED allumée, entre 5 et 20 mA", ok: !!q && !!led && !!jour.parts[led.id]?.lit && mA >= 5 && mA <= 20 },
        { label: "Dans le noir : LED éteinte", ok: !!q && !!led && !!ldr && !nuit.parts[led.id]?.lit },
        { label: "Grille mesurée en plein jour : plus de 2,5 V", ok: !!q && vTo0(c, pins(q).g).some((v) => v > 2.5) },
        { label: "Aucun composant détruit", ok: !c.board.parts.some((p) => p.dead) },
      ];
    },
    xpPerStar: 90,
  },
];

for (const m of MONTAGES_FET) { const f = MONTAGES_NOMADE[m.id]; if (f) Object.assign(m, f); Object.assign(m, SUJETS_MONTAGES[m.id]); }
// Cartes en panne (v4.144) : des montages réussis du niveau, livrés avec des pièces fautives.
MONTAGES_FET.push(...cartesPanne(CARTES_3, MONTAGES_FET));
