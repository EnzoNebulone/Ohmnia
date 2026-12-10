/**
 * Niveau 2 · Transistors bipolaires : montages de l'établi 3D.
 * Le transistor (TO-92, face plate vers soi) occupe trois trous voisins : émetteur, base, collecteur.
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
const qs = (c: MontageCtx) => alive(c, "transistor");
const ic = (c: MontageCtx, p: Part) => Math.abs(c.sim.parts[p.id]?.current ?? 0) * 1000;
const ib = (c: MontageCtx, p: Part) => Math.abs(c.sim.parts[p.id]?.ib ?? 0) * 1000;
const pins = (p: Part) => ({ e: p.a, b: midHole(p), c: p.b });
const litLeds = (c: MontageCtx) => alive(c, "led").filter((p) => c.sim.parts[p.id]?.lit);
const ledMA = (c: MontageCtx, p: Part) => (c.sim.parts[p.id]?.current ?? 0) * 1000;
const noDead = (c: MontageCtx) => !c.board.parts.some((p) => p.dead);
/** Une mesure posée entre deux nœuds (sonde rouge sur `a`, noire sur `b`). */
const between = (c: MontageCtx, m: Measure, a: string, b: string) => { const n = nets(c.board); return n(m.red) === n(a) && n(m.black) === n(b); };
const ammeter = (c: MontageCtx, lo: number, hi: number) => c.log.some((m) => m.mode === "A" && m.power && m.value >= lo && m.value <= hi);

export const MONTAGES_BJT: Montage[] = [
  {
    id: "b-m-inter", level: 2, chapitre: 2, difficulty: "facile",
    title: "Premier transistor sur la breadboard", client: "Atelier du lycée",
    brief: "Un NPN commande une LED rouge : la LED et sa résistance vont du rail + au collecteur, l'émetteur au rail −, et une résistance amène 2 mA au plus dans la base. Puis mesure VCE : un transistor saturé n'a presque plus de tension entre collecteur et émetteur.",
    tips: [
      "Face plate vers toi, les pattes sont, de gauche à droite : émetteur, base, collecteur. Clique le trou de l'émetteur, puis celui du collecteur deux colonnes plus loin.",
      "Courant de base : IB = (9 − 0,6) / RB. 4,7 kΩ donne 1,8 mA, largement assez pour saturer 15 mA.",
      "Pour mesurer VCE : sonde rouge dans la bande du collecteur, noire dans celle de l'émetteur.",
    ],
    start: [],
    tray: { resistors: [470, 1000, 4700, 10000, 47000], leds: ["rouge"], transistors: ["npn"] },
    checks: (c) => {
      const q = qs(c)[0];
      const led = litLeds(c)[0];
      const n = nets(c.board);
      const inC = !!q && !!led && n(led.b) === n(pins(q).c);
      return [
        { label: "LED allumée, dans le collecteur du transistor", ok: inC },
        { label: "Courant de base de 2 mA au plus", ok: !!q && ib(c, q) > 0.05 && ib(c, q) <= 2 },
        { label: "VCE mesuré : moins de 0,3 V (saturé)", ok: !!q && c.log.some((m) => m.mode === "V" && m.power && between(c, m, pins(q).c, pins(q).e) && m.value >= 0 && m.value < 0.3) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "b-m-beta", level: 2, chapitre: 1, difficulty: "moyen",
    title: "Mesurer le gain β", client: "Laboratoire de métrologie",
    brief: "Le montage est câblé : 100 kΩ dans la base, une LED et 330 Ω dans le collecteur. Mesure le courant de base, puis le courant de collecteur, au multimètre en ampèremètre. Leur rapport, c'est β.",
    tips: [
      "Un ampèremètre se branche en série : retire le fil jaune pour IB (sonde rouge côté rail +, noire côté résistance), puis remets-le.",
      "Pour IC, retire le fil rouge qui alimente la LED et insère le multimètre à sa place.",
      "Le calibre mA affiche une décimale : 0,1 mA dans la base, une dizaine de mA dans le collecteur. β ≈ 150.",
    ],
    start: [
      { id: "q", kind: "transistor", a: "a10", b: "a12", bjt: "npn" },
      { id: "e", kind: "wire", a: "b10", b: "T-:10", wire: "#222" },
      { id: "wb", kind: "wire", a: "T+:15", b: "a15", wire: "#e8a317" },
      { id: "rb", kind: "resistor", a: "b15", b: "b11", ohms: 100000 },
      { id: "wc", kind: "wire", a: "T+:2", b: "a2", wire: "#d33" },
      { id: "rc", kind: "resistor", a: "b2", b: "b7", ohms: 330 },
      { id: "d", kind: "led", a: "c7", b: "d12", color: "rouge" },
    ],
    tray: { resistors: [100000, 330], leds: ["rouge"], transistors: ["npn"] },
    checks: (c) => [
      { label: "Courant de base mesuré (environ 0,1 mA)", ok: ammeter(c, 0.04, 0.2) },
      { label: "Courant de collecteur mesuré (8 à 20 mA)", ok: ammeter(c, 8, 20) },
      { label: "Montage rétabli : LED allumée à la fin", ok: litLeds(c).length > 0 },
    ],
    xpPerStar: 70,
  },
  {
    id: "b-m-suiveur", level: 2, chapitre: 3, difficulty: "moyen",
    title: "Le suiveur d'émetteur", client: "Club de robotique",
    brief: "Un pont de deux résistances fixe la base d'un NPN, collecteur au rail +, et 1 kΩ va de l'émetteur au rail −. Mesure la tension de la base puis celle de l'émetteur (par rapport au rail −) : l'émetteur suit la base, 0,6 V plus bas.",
    tips: [
      "Pont : 10 kΩ du rail + vers la bande de la base, 4,7 kΩ de cette bande vers le rail −. VB ≈ 2,9 V.",
      "Le collecteur va directement au rail + par un fil.",
      "Mesures : sonde rouge dans la bande de la base (puis de l'émetteur), sonde noire sur le rail −.",
    ],
    start: [],
    tray: { resistors: [1000, 4700, 10000, 22000], leds: [], transistors: ["npn"] },
    checks: (c) => {
      const q = qs(c)[0];
      const n = nets(c.board);
      const v = (node: string) => c.log.filter((m) => m.mode === "V" && m.power && n(m.red) === n(node) && n(m.black) === n("T-")).map((m) => m.value);
      const vb = q ? v(pins(q).b) : [], ve = q ? v(pins(q).e) : [];
      const ok = vb.some((b) => ve.some((e) => b - e > 0.5 && b - e < 0.8 && e > 0.5));
      return [
        { label: "Transistor en conduction (plus de 1 mA)", ok: !!q && ic(c, q) > 1 },
        { label: "Tension de base mesurée", ok: vb.length > 0 },
        { label: "Tension d'émetteur mesurée, 0,5 à 0,8 V sous la base", ok },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "b-m-source", level: 2, chapitre: 4, difficulty: "difficile",
    title: "Une source de courant pour LED", client: "Fabricant de lampes frontales",
    brief: "Fais passer 9 à 11 mA dans une LED avec une source de courant : un pont fixe la base, une résistance d'émetteur fixe le courant, la LED est dans le collecteur. Vérifie le courant à l'ampèremètre, en série avec la LED.",
    tips: [
      "IC ≈ (VB − 0,6) / RE. Avec VB ≈ 2,8 V, il faut RE ≈ 220 Ω.",
      "Pont : 4,7 kΩ du + vers la base, 2,2 kΩ de la base vers le −.",
      "Pour l'ampèremètre, amène le + à l'anode de la LED par un fil, puis remplace ce fil par le multimètre.",
    ],
    start: [],
    tray: { resistors: [100, 220, 470, 1000, 2200, 4700, 10000], leds: ["rouge", "vert"], transistors: ["npn"] },
    checks: (c) => {
      const q = qs(c)[0];
      const n = nets(c.board);
      const led = alive(c, "led").find((p) => q && n(p.b) === n(pins(q).c));
      const i = led ? ledMA(c, led) : 0;
      return [
        { label: "LED dans le collecteur du transistor", ok: !!led && i > 1 },
        { label: "Courant de la LED entre 9 et 11 mA", ok: i >= 9 && i <= 11 },
        { label: "Courant vérifié à l'ampèremètre", ok: ammeter(c, 9, 11) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "b-m-darlington", level: 2, chapitre: 7, difficulty: "moyen",
    title: "Le Darlington", client: "Capteur tactile du fablab",
    brief: "La commande ne passe que par 470 kΩ : 18 µA à peine. Un seul transistor n'allumerait la LED que faiblement. Monte deux NPN en Darlington pour qu'elle reçoive au moins 10 mA.",
    tips: [
      "L'émetteur du premier transistor va sur la base du second ; les deux collecteurs sont reliés.",
      "Le gain total vaut β1 × β2 : 18 µA × 22 500, c'est bien plus qu'il n'en faut.",
      "LED et 470 Ω du rail + vers les collecteurs, émetteur du second transistor au rail −.",
    ],
    start: [],
    tray: { resistors: [470, 470000], leds: ["rouge"], transistors: ["npn", "npn"] },
    checks: (c) => {
      const n = nets(c.board);
      const [q1, q2] = qs(c);
      const rb = alive(c, "resistor").find((r) => (r.ohms ?? 0) >= 100000 && qs(c).some((q) => [n(r.a), n(r.b)].includes(n(pins(q).b))));
      const led = litLeds(c)[0];
      return [
        { label: "Commande par la résistance de 470 kΩ", ok: !!rb },
        { label: "Deux transistors en conduction", ok: !!q1 && !!q2 && ic(c, q1) > 0.01 && ic(c, q2) > 0.01 },
        { label: "LED à 10 mA ou plus", ok: !!led && ledMA(c, led) >= 10 },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "b-m-miroir", level: 2, chapitre: 4, difficulty: "difficile",
    title: "Le miroir de courant", client: "Laboratoire de capteurs",
    brief: "Une résistance programme environ 10 mA dans un premier NPN monté en diode (collecteur relié à sa base). Un second NPN, bases et émetteurs reliés au premier, recopie ce courant dans une LED.",
    tips: [
      "Iprog = (9 − 0,6) / Rprog : 820 Ω donne environ 10 mA.",
      "Un fil relie la base et le collecteur du premier transistor, un autre relie les deux bases ; les deux émetteurs vont au rail −.",
      "La LED va du rail + au collecteur du second transistor, sans résistance : c'est le miroir qui fixe son courant.",
    ],
    start: [],
    tray: { resistors: [470, 820, 1000, 2200], leds: ["rouge"], transistors: ["npn", "npn"] },
    checks: (c) => {
      const [q1, q2] = qs(c);
      const both = !!q1 && !!q2 && ic(c, q1) > 1 && ic(c, q2) > 1;
      const led = litLeds(c)[0];
      const same = both && Math.min(ic(c, q1), ic(c, q2)) / Math.max(ic(c, q1), ic(c, q2)) > 0.9;
      return [
        { label: "Les deux transistors conduisent", ok: both },
        { label: "Même courant dans les deux (à 10 % près)", ok: same },
        { label: "LED allumée entre 8 et 12 mA", ok: !!led && ledMA(c, led) >= 8 && ledMA(c, led) <= 12 },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
];
