/**
 * Niveau 2 · L'ampli de la radio : montages de l'établi 3D.
 * Un transistor occupe trois trous voisins. Le 2N3904 / 2N3906 : émetteur, base, collecteur ;
 * le BC547 / BC557 : collecteur, base, émetteur ; le BD139 / BD140 : émetteur, collecteur, base (bjtHoles).
 */
import type { Board, HoleId, Part } from "@/engine/breadboard";
import { bjtHoles, midHole, relayPins, simulate, stripOf } from "@/engine/breadboard";
import { MONTAGES_AMPLI } from "./fil-rouge";
import { SUJETS_MONTAGES } from "../sujets";
import { CARTES_2, cartesPanne } from "../cartes-panne";
import type { Measure, Montage, MontageCtx } from "../niveau-1/montages";
import { Plaque } from "@/engine/plaque";

const BC547 = { kind: "transistor", bjt: "npn", model: "bc547" } as const;
/** Le transistor à trier, seul sur la plaque. */
const TRI_START = new Plaque("tr").tri(BC547, 12, "L").parts;
/** Un BD139 dont l'écart base-émetteur est fixé par une diode : collecteur au rail +, émetteur encore en l'air. */
const EMBALLE_START = new Plaque("em").tri({ kind: "transistor", bjt: "npn", model: "bd139" }, 10, "L").wire("L11", "T+").r(1000, "T+", "L12").add({ kind: "diode" }, "L12", "T-").parts;
/** La paire différentielle déjà câblée : émetteurs reliés, queue de 1 kΩ, bases reliées au curseur d'un potentiomètre. */
const COMMUN_START = new Plaque("cm").tri(BC547, 10, "L").tri(BC547, 16, "L").wire("L12", "L18").r(1000, "L12", "T-").r(2200, "T+", "L10").r(2200, "T+", "L16").wire("L11", "L17")
  .r(10000, "T+", "L24").tri({ kind: "resistor", role: "pot", ohms: 10000, ratio: 0.5 }, 24, "L").r(10000, "L26", "T-").wire("L25", "L11").parts;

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
const pins = (p: Part) => bjtHoles(p);
const litLeds = (c: MontageCtx) => alive(c, "led").filter((p) => c.sim.parts[p.id]?.lit);
const ledMA = (c: MontageCtx, p: Part) => (c.sim.parts[p.id]?.current ?? 0) * 1000;
const noDead = (c: MontageCtx) => !c.board.parts.some((p) => p.dead);
/** Une mesure posée entre deux nœuds (sonde rouge sur `a`, noire sur `b`). */
const between = (c: MontageCtx, m: Measure, a: string, b: string) => { const n = nets(c.board); return n(m.red) === n(a) && n(m.black) === n(b); };
const ammeter = (c: MontageCtx, lo: number, hi: number) => c.log.some((m) => m.mode === "A" && m.power && m.value >= lo && m.value <= hi);

/** Les transistors d'un modèle donné. */
const qOf = (c: MontageCtx, model: NonNullable<Part["model"]>) => qs(c).filter((q) => q.model === model);
/** Une résistance (ou une pièce à deux pattes) relie-t-elle ces deux nœuds ? */
const linked = (c: MontageCtx, p: Part, x: string, y: string) => { const n = nets(c.board); const a = n(p.a), b = n(p.b); return (a === n(x) && b === n(y)) || (a === n(y) && b === n(x)); };
/** La sonde de l'oscilloscope est sur ce nœud, la pince sur le rail −. */
const scopeOn = (c: MontageCtx, node: string) => { const n = nets(c.board); return !!c.scope?.tip && n(c.scope.tip) === n(node) && !!c.scope.gnd && n(c.scope.gnd) === n("T-"); };
/** Le signal à l'écran n'est pas écrêté : il monte autant qu'il descend autour de sa moyenne. */
const unclipped = (st: { max: number; min: number; mean: number } | null | undefined) => {
  if (!st) return false;
  const up = st.max - st.mean, down = st.mean - st.min;
  return up > 0 && down > 0 && Math.min(up, down) / Math.max(up, down) > 0.75;
};
/** Le préampli à émetteur commun : transistor, RC vers le +, RE vers le −. */
function ecChecks(c: MontageCtx, vin: number): { label: string; ok: boolean }[] {
  const q = qOf(c, "bc547")[0];
  const st = c.scope?.stats;
  const g = st ? st.pp / (2 * vin) : 0;
  const onC = !!q && scopeOn(c, pins(q).c);
  return [
    { label: "BC547 en conduction (collecteur, base, émetteur dans le bon ordre)", ok: !!q && ic(c, q) > 0.2 && ic(c, q) < 5 },
    { label: "Oscilloscope sur le collecteur, pince sur le rail −", ok: onC },
    { label: `Gain entre 8 et 12 (sortie de ${(1.6 * vin * 10).toLocaleString("fr-FR")} à ${(2.4 * vin * 10).toLocaleString("fr-FR")} V crête à crête)`, ok: onC && g >= 8 && g <= 12 },
    { label: "Sortie non écrêtée", ok: onC && unclipped(st) },
    { label: "Aucun composant détruit", ok: noDead(c) },
  ];
}

export const MONTAGES_BJT: Montage[] = [
  {
    id: "a-m-emballement", level: 2, chapitre: 7, difficulty: "difficile",
    title: "Le transistor qui s'emballe", client: "Pour aller plus loin · facultatif",
    radio: "Un transistor de sortie qui chauffe conduit davantage, donc chauffe encore. Sur l'établi, la puce a maintenant une température : tu vas voir ce cercle vicieux de près, et le casser avec une simple résistance d'émetteur.",
    brief: "Un BD139 est posé (face marquée vers toi : émetteur, collecteur, base). Son collecteur est au rail +, et une diode, loin de lui, fixe l'écart base-émetteur. Son émetteur est en l'air. Si tu le relies au rail − par un fil, rien ne freine le courant : il chauffe, conduit plus, et claque. Relie-le par une petite résistance d'émetteur, mets sous tension, et mesure la tension à ses bornes.",
    points: [
      "Choisis la résistance d'émetteur : 10 Ω ou 22 Ω, entre l'émetteur et le rail −. Pas de fil direct.",
      "Mets sous tension : le transistor reste tiède. Quand le courant monte, la tension de la résistance monte aussi et réduit l'écart base-émetteur.",
      "Mesure la tension aux bornes de la résistance d'émetteur : courant de repos = cette tension / la résistance.",
      "Seconde protection, à essayer : clique le BD139, mains libres, pour lui pincer un radiateur. La puce chauffe trois fois moins.",
    ],
    lecons: ["2.7F", "2.7H"],
    tips: [
      "Une puce chaude conduit davantage : à courant égal, VBE perd environ 2 mV par degré.",
      "La résistance d'émetteur agit comme un frein : plus de courant, moins d'écart base-émetteur.",
      "1 kΩ freine trop : il ne passe presque plus rien.",
    ],
    start: EMBALLE_START,
    tray: { resistors: [10, 22, 1000], leds: [] },
    checks: (c) => {
      const q = qOf(c, "bd139")[0], n = nets(c.board);
      const re = q ? c.board.parts.find((p) => p.kind === "resistor" && !p.role && !p.dead && (p.ohms ?? 0) >= 5 && (p.ohms ?? 0) <= 22 && ((n(p.a) === n(pins(q).e) && n(p.b) === n("T-")) || (n(p.b) === n(pins(q).e) && n(p.a) === n("T-")))) : undefined;
      const lu = q ? c.log.filter((m) => m.mode === "V" && m.power && (between(c, m, pins(q).e, "T-") || between(c, m, "T-", pins(q).e))).map((m) => Math.abs(m.value)) : [];
      return [
        { label: "Résistance d'émetteur de 10 ou 22 Ω entre l'émetteur et le rail −", ok: !!re && n(pins(q!).e) !== n("T-") },
        { label: "Sous tension, le BD139 est intact et sa puce reste sous 60 °C", ok: !!re && c.board.power && noDead(c) && (c.sim.parts[q!.id]?.temp ?? 999) < 60 && Math.abs(c.sim.parts[q!.id]?.current ?? 0) > 0.001 },
        { label: "Tension mesurée aux bornes de la résistance d'émetteur", ok: !!re && lu.some((v) => v >= 0.003 && v <= 0.2) },
      ];
    },
    xpPerStar: 110,
  },
  {
    id: "a-m-tri", level: 2, chapitre: 1, difficulty: "facile",
    title: "Trier un transistor de récupération", client: "L'ampli de la radio · avant de commencer",
    radio: "Le club récupère des transistors sur de vieux appareils. Avant d'en mettre un dans l'ampli, tu le contrôles au multimètre : vu de l'appareil, un transistor se présente comme deux diodes qui se rejoignent à la base.",
    brief: "Un BC547 est posé seul sur la plaque (face plate vers toi : collecteur, base, émetteur). Le multimètre de l'établi n'a pas de test de diode : sers-toi de l'ohmmètre, pile coupée. Dans le sens passant, il affiche une valeur ; dans l'autre, il affiche OL, le circuit ouvert. Fais les trois gestes de la leçon.",
    points: [
      "Pointe rouge sur la base, noire sur l'émetteur : l'ohmmètre affiche une valeur.",
      "Pointe rouge sur la base, noire sur le collecteur : une valeur aussi. Les deux diodes partent de la base : c'est un NPN.",
      "Pointes inversées, rouge sur l'émetteur et noire sur la base : rien, OL.",
      "Entre collecteur et émetteur : rien non plus. Le transistor est bon.",
    ],
    lecons: ["2.1C", "2.1D"],
    tips: [
      "La pile reste coupée : un ohmmètre ne se pose jamais sur un montage sous tension.",
      "Une valeur dans les deux sens entre collecteur et émetteur : transistor en court-circuit, à jeter.",
      "OL partout depuis la base : transistor coupé, à jeter.",
    ],
    start: TRI_START,
    tray: { resistors: [], leds: [] },
    checks: (c) => {
      const q = qOf(c, "bc547")[0];
      const ohm = c.log.filter((m) => m.mode === "ohm");
      const lu = (x: string, y: string) => !!q && ohm.some((m) => between(c, m, x, y) && Number.isFinite(m.value) && m.value > 0);
      const rien = (x: string, y: string) => !!q && ohm.some((m) => between(c, m, x, y) && !Number.isFinite(m.value));
      const p = q ? pins(q) : { e: "", b: "", c: "" };
      return [
        { label: "Base vers émetteur (rouge sur la base) : l'ohmmètre affiche une valeur", ok: lu(p.b, p.e) },
        { label: "Base vers collecteur (rouge sur la base) : une valeur aussi", ok: lu(p.b, p.c) },
        { label: "Pointes inversées sur une des deux diodes : OL", ok: rien(p.e, p.b) || rien(p.c, p.b) },
        { label: "Entre collecteur et émetteur : OL", ok: rien(p.c, p.e) || rien(p.e, p.c) },
      ];
    },
    xpPerStar: 50,
  },
  {
    id: "a-m-commun", level: 2, chapitre: 6, difficulty: "moyen",
    title: "Ce que la paire a en commun", client: "L'ampli de la radio · étage d'entrée",
    radio: "Le parasite du câble arrive pareil sur les deux fils. Avant de câbler l'entrée de l'ampli, tu vérifies sur une paire toute faite ce qu'elle fait d'une tension commune à ses deux bases.",
    brief: "La paire est câblée : deux BC547, émetteurs reliés, une résistance de queue de 1 kΩ, 2,2 kΩ sur chaque collecteur. Les deux bases sont reliées ensemble au curseur du potentiomètre : tout ce que tu règles est du mode commun. Mesure un collecteur, tourne le potentiomètre (clique-le, mains libres), mesure de nouveau : il a bougé. Mesure ensuite entre les deux collecteurs : l'écart, lui, reste nul.",
    points: [
      "Mets sous tension et mesure le collecteur du premier transistor, pointe noire sur le rail −.",
      "Tourne le potentiomètre et mesure de nouveau : avec une résistance comme queue, le mode commun passe un peu.",
      "Mesure entre les deux collecteurs : presque 0 V, quelle que soit la position du potentiomètre.",
      "Conclus : la sortie utile de la paire est l'écart entre ses collecteurs, pas un collecteur seul.",
    ],
    lecons: ["2.6C", "2.6E"],
    tips: [
      "Gain de mode commun sur un collecteur : RC / (2 × Rq), soit 2,2 / 2 ici, environ 1.",
      "Les deux collecteurs descendent ou montent ensemble : leur écart ne voit pas le mode commun.",
      "Avec une source de courant à la place de la queue, même un collecteur seul ne bougerait presque plus.",
    ],
    start: COMMUN_START,
    tray: { resistors: [], leds: [] },
    checks: (c) => {
      const [q1, q2] = qOf(c, "bc547");
      const n = nets(c.board);
      const sur = (q?: Part) => (q ? c.log.filter((m) => m.mode === "V" && m.power && n(m.red) === n(pins(q).c) && n(m.black) === n("T-")).map((m) => m.value) : []);
      const v = [...sur(q1), ...(sur(q1).length ? [] : sur(q2))];
      const ecart = !!q1 && !!q2 && c.log.some((m) => m.mode === "V" && m.power && Math.abs(m.value) < 0.1 && (between(c, m, pins(q1).c, pins(q2).c) || between(c, m, pins(q2).c, pins(q1).c)));
      return [
        { label: "Un collecteur mesuré, pointe noire sur le rail −", ok: v.length > 0 && noDead(c) },
        { label: "Potentiomètre tourné : le même collecteur a bougé d'au moins 0,5 V", ok: v.length > 1 && Math.max(...v) - Math.min(...v) >= 0.5 },
        { label: "Entre les deux collecteurs : moins de 0,1 V", ok: ecart },
      ];
    },
    xpPerStar: 70,
  },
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
  // ——— Les montages de l'ampli ———
  {
    id: "a-m-brochage", level: 2, chapitre: 1, difficulty: "facile",
    title: "Le BC547 et son brochage", client: "Ton ampli · démarrer",
    brief: "Le bac de l'ampli contient des BC547. Attention au brochage : face plate vers toi, ses pattes sont collecteur, base, émetteur de gauche à droite. Monte le voyant « ampli en marche » : une résistance et la LED rouge du rail + au collecteur, l'émetteur au rail −, et une résistance du rail + à la base.",
    tips: [
      "Prends le BC547 dans le bac : clique d'abord le trou du collecteur, puis celui de l'émetteur deux colonnes plus loin. La base tombe au milieu.",
      "Résistance de base : 4,7 kΩ donne environ 1,8 mA, de quoi saturer les 15 mA de la LED.",
      "Cathode de la LED (patte courte) dans la bande du collecteur.",
    ],
    start: [],
    tray: { resistors: [470, 1000, 4700, 47000], leds: ["rouge"], transistors: ["bc547"] },
    checks: (c) => {
      const q = qOf(c, "bc547")[0];
      const led = litLeds(c)[0];
      const n = nets(c.board);
      return [
        { label: "Un BC547 sur la plaque", ok: !!q },
        { label: "LED allumée, cathode dans la bande du collecteur", ok: !!q && !!led && n(led.b) === n(pins(q).c) },
        { label: "Courant de base de 2 mA au plus", ok: !!q && ib(c, q) > 0.05 && ib(c, q) <= 2 },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 50,
  },
  {
    id: "a-m-sourdine", level: 2, chapitre: 2, difficulty: "moyen",
    title: "Le PNP de la sourdine", client: "Ton ampli · sourdine",
    brief: "Le voyant vert « préampli alimenté » s'allume quand le PNP conduit : un BC557 côté +, émetteur au rail +. Une résistance de 4,7 kΩ tire la base vers le rail −, une de 10 kΩ relie la base à l'émetteur. Une résistance et la LED vont du collecteur au rail −. Puis mesure la tension entre émetteur et collecteur : saturé, il n'en reste presque rien.",
    tips: [
      "BC557, face plate vers toi : collecteur, base, émetteur. L'émetteur va au rail + par un fil.",
      "La 10 kΩ entre base et émetteur bloque le PNP si la commande lâche : la sourdine se met d'elle-même.",
      "Mesure : sonde rouge dans la bande de l'émetteur, noire dans celle du collecteur.",
    ],
    start: [],
    tray: { resistors: [470, 1000, 4700, 10000], leds: ["vert"], transistors: ["bc557"] },
    checks: (c) => {
      const q = qOf(c, "bc557")[0];
      const n = nets(c.board);
      const led = litLeds(c)[0];
      const pu = !!q && alive(c, "resistor").some((r) => (r.ohms ?? 0) >= 4700 && linked(c, r, pins(q).b, pins(q).e));
      return [
        { label: "BC557 avec l'émetteur au rail +", ok: !!q && n(pins(q).e) === n("T+") },
        { label: "Une résistance entre base et émetteur", ok: pu },
        { label: "LED verte allumée, entre 5 et 20 mA", ok: !!led && ledMA(c, led) >= 5 && ledMA(c, led) <= 20 && !!q && ic(c, q) > 4 },
        { label: "Tension émetteur-collecteur mesurée : moins de 0,3 V (saturé)", ok: !!q && c.log.some((m) => m.mode === "V" && m.power && between(c, m, pins(q).e, pins(q).c) && m.value >= 0 && m.value < 0.3) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "a-m-relais", level: 2, chapitre: 2, difficulty: "difficile",
    title: "Le relais du haut-parleur", client: "Ton ampli · anti-ploc",
    brief: "Le relais qui branche le haut-parleur est commandé par un BC547 : bobine du rail + au collecteur, émetteur au rail −, une résistance du rail + à la base. Une diode de roue libre aux bornes de la bobine, cathode côté +. Le contact travail du relais allume le voyant vert « haut-parleur branché ».",
    tips: [
      "Le relais enjambe la tranchée : bobine en e et f de la première colonne, contact commun en e et contact travail en f trois colonnes plus loin.",
      "Bobine de 9 V : environ 20 à 40 mA. 4,7 kΩ dans la base suffit à saturer le BC547.",
      "Diode : anode du côté du collecteur, cathode (bague) du côté du rail +.",
    ],
    start: [],
    tray: { resistors: [470, 1000, 4700], leds: ["vert"], transistors: ["bc547"], diodes: true, extras: ["relais:5", "relais:9", "relais:24"] },
    checks: (c) => {
      const q = qOf(c, "bc547")[0];
      const k = alive(c, "relay")[0];
      const n = nets(c.board);
      const coil = k ? relayPins(k) : null;
      const inC = !!q && !!coil && (n(coil.c1) === n(pins(q).c) || n(coil.c2) === n(pins(q).c));
      const d = coil ? alive(c, "diode").find((x) => !x.zener && linked(c, x, coil.c1, coil.c2)) : undefined;
      const dOk = !!d && n(d.b) === n("T+");
      return [
        { label: "Bobine du relais dans le collecteur du BC547", ok: inC },
        { label: "Relais collé", ok: !!k && !!c.sim.parts[k.id]?.closed },
        { label: "Diode de roue libre aux bornes de la bobine, cathode côté +", ok: dOk },
        { label: "Voyant vert allumé par le contact du relais", ok: litLeds(c).length > 0 },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "a-m-tampon", level: 2, chapitre: 3, difficulty: "difficile",
    title: "Le tampon et le volume", client: "Ton ampli · tampon d'entrée",
    gen: { wave: { shape: "sine", peak: 0.5, freq: 1000 }, ohms: 50, label: "Détecteur · 0,5 V · 1 kHz", at: "j3" },
    scope: true,
    brief: "Le câble jaune du générateur joue le détecteur de la radio : 0,5 V crête sur la bande de l'ENTRÉE, la pile reste sur les rails. Il passe par un condensateur vers la base d'un BC547 en suiveur, tenue à mi-pile par un pont. Dans l'émetteur, le potentiomètre de volume de 10 kΩ, vers le rail −. Oscilloscope sur le curseur : au milieu de sa course, la moitié du signal.",
    tips: [
      "Pont de base : deux 22 kΩ, du rail + et du rail −. Assez grand pour ne pas charger le détecteur.",
      "Condensateur de 10 µF : borne + du côté de la base (elle est à 4,5 V), borne − du côté du générateur.",
      "Potentiomètre : une patte dans la bande de l'émetteur, l'autre au rail −, le curseur au milieu. Sonde sur le curseur, pince sur le rail −.",
    ],
    start: [],
    tray: { resistors: [1000, 4700, 22000, 100000], leds: [], caps: [1e-7, 1e-5], transistors: ["bc547"], extras: ["pot:10000"] },
    checks: (c) => {
      const q = qOf(c, "bc547")[0];
      const pot = c.board.parts.find((p) => p.role === "pot");
      const n = nets(c.board);
      const ends = !!q && !!pot && [n(pot.a), n(pot.b)].includes(n(pins(q).e)) && [n(pot.a), n(pot.b)].includes(n("T-"));
      const onW = !!pot && scopeOn(c, midHole(pot));
      const st = c.scope?.stats;
      const cap = alive(c, "capacitor").find((x) => !!q && linked(c, x, "j3", pins(q).b));
      return [
        { label: "BC547 en suiveur : collecteur au +, en conduction", ok: !!q && n(pins(q).c) === n("T+") && ic(c, q) > 0.05 },
        { label: "Liaison par condensateur entre l'entrée et la base", ok: !!cap },
        { label: "Potentiomètre de volume entre l'émetteur et le rail −", ok: ends },
        { label: "Oscilloscope sur le curseur : 0,35 à 0,95 V crête à crête, non écrêté", ok: onW && !!st && st.pp >= 0.35 && st.pp <= 0.95 && unclipped(st) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "a-m-preampli", level: 2, chapitre: 5, difficulty: "moyen",
    title: "Le préampli sur la plaque", client: "Ton ampli · préampli",
    gen: { wave: { shape: "sine", peak: 0.05, freq: 1000 }, ohms: 50, label: "Radio · 50 mV · 1 kHz", at: "j3" },
    scope: true,
    brief: "Le signal de la radio (50 mV crête) arrive sur la bande de l'ENTRÉE. Monte un émetteur commun avec un BC547 : pont de base, RC vers le rail +, RE vers le rail −, liaison par condensateur. À l'oscilloscope, sur le collecteur, le signal doit être environ dix fois plus grand, sans écrêtage.",
    tips: [
      "G ≈ RC / RE : 4,7 kΩ et 470 Ω donnent environ 10.",
      "Pour un collecteur vers 4,5 V, il faut environ 1 mA : VE ≈ 0,47 V, donc VB ≈ 1,1 V. Pont : 47 kΩ en haut, 6,8 kΩ en bas.",
      "Condensateur de 10 µF : borne + côté base.",
    ],
    start: [],
    tray: { resistors: [470, 1000, 4700, 6800, 47000], leds: [], caps: [1e-5], transistors: ["bc547"] },
    checks: (c) => ecChecks(c, 0.05),
    xpPerStar: 70,
  },
  {
    id: "a-m-paire", level: 2, chapitre: 6, difficulty: "moyen",
    title: "La paire équilibrée", client: "Ton ampli · entrée différentielle",
    brief: "Deux BC547 côte à côte, bases reliées à mi-pile par un pont, émetteurs reliés et une résistance de queue vers le rail −. Dans chaque collecteur, une résistance et une LED rouge vers le rail +. Les deux LED doivent briller pareil. Puis mesure le courant de queue à l'ampèremètre.",
    tips: [
      "Pont de base : deux 10 kΩ. Les émetteurs sont alors vers 3,9 V.",
      "Queue de 1 kΩ : environ 3,9 mA, partagés en deux.",
      "Pour l'ampèremètre, fais passer la queue par un fil vers le rail −, puis remplace ce fil par le multimètre.",
    ],
    start: [],
    tray: { resistors: [1000, 2200, 10000], leds: ["rouge"], transistors: ["bc547", "bc547"] },
    checks: (c) => {
      const [q1, q2] = qOf(c, "bc547");
      const n = nets(c.board);
      const both = !!q1 && !!q2 && ic(c, q1) > 1 && ic(c, q2) > 1;
      const tied = both && n(pins(q1).e) === n(pins(q2).e) && n(pins(q1).b) === n(pins(q2).b);
      const same = both && Math.min(ic(c, q1), ic(c, q2)) / Math.max(ic(c, q1), ic(c, q2)) > 0.9;
      return [
        { label: "Deux BC547, bases reliées et émetteurs reliés", ok: tied },
        { label: "Les deux LED allumées, même courant à 10 % près", ok: same && litLeds(c).length >= 2 },
        { label: "Courant de queue mesuré (3 à 8 mA)", ok: ammeter(c, 3, 8) },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "a-m-sortie", level: 2, chapitre: 7, difficulty: "difficile",
    title: "Le push-pull et le haut-parleur", client: "Épreuve du module · Push-pull",
    gen: { wave: { shape: "sine", peak: 1, freq: 1000 }, ohms: 50, label: "Préampli · 1 V · 1 kHz", at: "j3" },
    scope: true,
    brief: "L'étage de sortie, pour de vrai : un BD139 pousse, un BD140 tire, émetteurs reliés. Leurs bases sont séparées par deux diodes, alimentées par une résistance depuis le rail + et une autre vers le rail −. Le signal entre au milieu des diodes par un condensateur. Le point milieu attaque le haut-parleur de 8 Ω à travers un gros condensateur. Un fusible de 0,5 A protège l'alimentation du BD139.",
    tips: [
      "BD139 et BD140, face marquée vers toi : émetteur, collecteur, base. Clique l'émetteur, puis la base.",
      "Chaîne de polarisation : 1 kΩ, diode, diode, 1 kΩ. Base du BD139 en haut de la première diode, base du BD140 en bas de la seconde.",
      "Condensateur de sortie de 470 µF, + côté émetteurs (4,5 V). Oscilloscope aux bornes du haut-parleur.",
    ],
    start: [],
    tray: { resistors: [100, 1000, 10000], leds: [], caps: [1e-5, 4.7e-4], diodes: true, transistors: ["bd139", "bd140"], extras: ["ecouteur:8", "fusible:0.05", "fusible:0.5"] },
    checks: (c) => {
      const qn = qOf(c, "bd139")[0], qp = qOf(c, "bd140")[0];
      const n = nets(c.board);
      const hp = c.board.parts.find((p) => p.role === "ecouteur" && (p.ohms ?? 32) <= 16);
      const fuse = c.board.parts.find((p) => p.role === "fusible" && !p.dead && (p.rating ?? 0) >= 0.2);
      const push = !!qn && !!qp && n(pins(qn).e) === n(pins(qp).e);
      const onHp = !!hp && (scopeOn(c, hp.a) || scopeOn(c, hp.b));
      const st = c.scope?.stats;
      const diodes = alive(c, "diode").filter((d) => !d.zener).length >= 2;
      return [
        { label: "BD139 et BD140, émetteurs reliés", ok: push },
        { label: "Deux diodes de polarisation entre les bases", ok: diodes && !!qn && !!qp && n(pins(qn).b) !== n(pins(qp).b) },
        { label: "Fusible de calibre adapté sur l'alimentation, intact", ok: !!fuse && [n(fuse.a), n(fuse.b)].includes(n("T+")) },
        { label: "Oscilloscope aux bornes du haut-parleur de 8 Ω", ok: onHp },
        { label: "Au moins 1,5 V crête à crête dans le haut-parleur, sans écrêtage", ok: onHp && !!st && st.pp >= 1.5 && unclipped(st) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "a-m-boucle", level: 2, chapitre: 8, difficulty: "moyen",
    title: "Le repos qui se corrige", client: "Ton ampli · contre-réaction",
    brief: "Un BC547, une résistance de 4,7 kΩ du rail + au collecteur, l'émetteur au rail −. La base ne reçoit son courant que par une grande résistance tirée du collecteur : si le collecteur monte, la base reçoit plus et le ramène. Mesure la tension du collecteur : elle doit tomber entre 2,7 et 7,2 V.",
    tips: [
      "Résistance de retour de 680 kΩ entre la bande du collecteur et celle de la base.",
      "Aucune autre résistance ne va du rail + à la base.",
      "Mesure : sonde rouge dans la bande du collecteur, noire sur le rail −.",
    ],
    start: [],
    tray: { resistors: [4700, 100000, 680000, 4700000], leds: [], transistors: ["bc547"] },
    checks: (c) => {
      const q = qOf(c, "bc547")[0];
      const n = nets(c.board);
      const fb = !!q && alive(c, "resistor").some((r) => linked(c, r, pins(q).c, pins(q).b));
      const fixed = !!q && alive(c, "resistor").some((r) => linked(c, r, "T+", pins(q).b));
      const vc = !!q && c.log.some((m) => m.mode === "V" && m.power && n(m.red) === n(pins(q).c) && n(m.black) === n("T-") && m.value >= 2.7 && m.value <= 7.2);
      return [
        { label: "Résistance de retour entre collecteur et base", ok: fb },
        { label: "Pas de résistance du rail + vers la base", ok: !!q && !fixed },
        { label: "Collecteur mesuré entre 2,7 et 7,2 V", ok: vc },
      ];
    },
    xpPerStar: 70,
  },
  {
    id: "a-m-regul", level: 2, chapitre: 9, difficulty: "difficile",
    title: "Écraser l'ondulation", client: "Épreuve du module · Alimentation régulée",
    gen: { wave: { shape: "sine", peak: 1, freq: 100, offset: 12 }, ohms: 1, label: "Redresseur · 12 V · ondulé" },
    scope: true,
    brief: "Les rails reçoivent la sortie du redresseur : 12 V avec 2 V d'ondulation à 100 Hz. Monte le régulateur de l'ampli : une zener tient la base d'un BD139 ballast, la charge de 220 Ω est sur l'émetteur, un fusible de 0,5 A protège le collecteur. À l'oscilloscope, sur la charge : environ 6 V, et presque plus d'ondulation.",
    tips: [
      "BD139, face marquée vers toi : émetteur, collecteur, base.",
      "Zener de 6,8 V, cathode (bague) côté base, alimentée par 470 Ω depuis le rail +. Sortie ≈ 6,8 − 0,7 = 6,1 V.",
      "Sonde sur l'émetteur, pince sur le rail −. Avant, l'ondulation fait 2 V crête à crête.",
    ],
    start: [],
    tray: { resistors: [220, 470, 4700], leds: [], zeners: [5.1, 6.8, 9.1], transistors: ["bd139"], extras: ["fusible:0.05", "fusible:0.5"] },
    checks: (c) => {
      const q = qOf(c, "bd139")[0];
      const n = nets(c.board);
      const z = alive(c, "diode").find((d) => !!d.zener && !!q && n(d.b) === n(pins(q).b));
      const fuse = c.board.parts.find((p) => p.role === "fusible" && !p.dead && (p.rating ?? 0) >= 0.2);
      const st = c.scope?.stats;
      const onE = !!q && scopeOn(c, pins(q).e);
      return [
        { label: "Zener sur la base du BD139, cathode côté base", ok: !!z },
        { label: "Fusible intact entre le rail + et le collecteur", ok: !!fuse && !!q && linked(c, fuse, "T+", pins(q).c) },
        { label: "Oscilloscope sur l'émetteur : entre 5,6 et 6,6 V en moyenne", ok: onE && !!st && st.mean >= 5.6 && st.mean <= 6.6 },
        { label: "Ondulation de sortie sous 0,2 V crête à crête", ok: onE && !!st && st.pp <= 0.2 },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "a-m-panne", level: 2, chapitre: 10, difficulty: "difficile",
    title: "Le préampli qui ne marche pas", client: "Épreuve du module · Contrôle et dépannage",
    gen: { wave: { shape: "sine", peak: 0.05, freq: 1000 }, ohms: 50, label: "Radio · 50 mV · 1 kHz", at: "j3" },
    scope: true,
    brief: "Un membre du club a monté le préampli, mais il ne sort rien de propre. Trois erreurs se cachent sur la plaque : une de brochage, une dans le pont de base, une dans l'émetteur. Mesure les tensions de repos, trouve-les, corrige, puis prouve un gain d'environ 10 à l'oscilloscope.",
    tips: [
      "Commence hors signal : VB, VE, VC au voltmètre. Un transistor sain a VBE ≈ 0,65 V.",
      "Le BC547 se pique collecteur, base, émetteur : s'il a été posé comme un 2N3904, ses pattes extérieures sont inversées.",
      "G ≈ RC / RE. Pont prévu : 47 kΩ en haut, 6,8 kΩ en bas. RC = 4,7 kΩ, RE = 470 Ω.",
    ],
    start: [
      { id: "q", kind: "transistor", a: "f7", b: "f5", bjt: "npn", model: "bc547" },
      { id: "ci", kind: "capacitor", a: "i6", b: "i3", farads: 1e-5 },
      { id: "r1", kind: "resistor", a: "T+:5", b: "g6", ohms: 47000 },
      { id: "r2", kind: "resistor", a: "h6", b: "T-:7", ohms: 680 },
      { id: "rc", kind: "resistor", a: "T+:4", b: "g5", ohms: 4700 },
      { id: "re", kind: "resistor", a: "g7", b: "T-:8", ohms: 47 },
    ],
    tray: { resistors: [47, 470, 680, 4700, 6800, 47000], leds: [], caps: [1e-5], transistors: ["bc547"] },
    checks: (c) => ecChecks(c, 0.05),
    xpPerStar: 100,
  },
  {
    id: "a-m-moteur", level: 2, chapitre: 2, difficulty: "moyen",
    title: "Le ventilateur du radiateur", client: "Ton ampli · refroidissement",
    brief: "Le radiateur de l'étage de sortie a son petit ventilateur. Un transistor le commande depuis un interrupteur : moteur du rail + au collecteur, émetteur au rail −, l'interrupteur et une résistance du rail + vers la base, et une diode de roue libre aux bornes du moteur, cathode côté +. Le moteur tire plus d'un demi-ampère : choisis le transistor qui tient ce courant.",
    tips: [
      "Un BC547 supporte 100 mA : le moteur le grillerait. Le BD139 tient 1,5 A ; face imprimée vers toi : émetteur, collecteur, base.",
      "Pour saturer le BD139, il faut au moins 5 à 10 mA dans sa base. Avec 4,7 kΩ il n'en passe pas 2 mA : il reste à moitié ouvert et chauffe.",
      "Le moteur est une bobine : à la coupure, sa surtension doit passer dans la diode et non dans le transistor.",
    ],
    start: [],
    tray: { resistors: [100, 470, 4700], leds: [], transistors: ["bc547", "bd139"], diodes: true, extras: ["inter", "moteur"] },
    checks: (c) => {
      const q = qs(c).find((x) => x.bjt !== "pnp");
      const mot = c.board.parts.find((p) => p.role === "moteur");
      const sw = c.board.parts.find((p) => p.role === "inter");
      const n = nets(c.board);
      const spin = (s: typeof c.sim) => !!mot && Math.abs(s.parts[mot.id]?.voltage ?? 0) >= 1.5;
      const off = sw ? simulate({ ...c.board, power: true, parts: c.board.parts.map((p) => (p.id === sw.id ? { ...p, closed: !p.closed } : p)) }) : null;
      const vce = q ? Math.abs((c.sim.volts[stripOf(pins(q).c)] ?? 0) - (c.sim.volts[stripOf(pins(q).e)] ?? 0)) : 99;
      const fly = !!mot && alive(c, "diode").some((d) => !d.zener && linked(c, d, mot.a, mot.b) && n(d.b) === n("T+"));
      return [
        { label: "Interrupteur fermé : le ventilateur tourne", ok: c.board.power && !!sw?.closed && spin(c.sim) },
        { label: "Interrupteur ouvert : il s'arrête", ok: c.board.power && !!sw?.closed && spin(c.sim) && !!off && !spin(off) },
        { label: "Transistor saturé (moins de 1 V entre collecteur et émetteur)", ok: !!q && c.board.power && spin(c.sim) && vce < 1 },
        { label: "Diode de roue libre aux bornes du moteur, cathode côté +", ok: fly },
        { label: "Aucun transistor grillé", ok: noDead(c) },
      ];
    },
    xpPerStar: 70,
  },
  // ——— Épreuves ajoutées pour compléter l'échelle des sections courtes ———
  {
    id: "a-m-regimes", level: 2, chapitre: 1, difficulty: "difficile",
    title: "Bloqué, actif, saturé : la preuve", client: "Pour aller plus loin · facultatif",
    radio: "Le cours annonce trois régimes pour un transistor. Sur la plaque, tu les obtiens l'un après l'autre avec le même montage, en ne changeant que la résistance de base, et tu les reconnais au voltmètre.",
    brief: "Une LED rouge et sa résistance dans le collecteur d'un NPN, émetteur au rail −. Mesure la tension entre collecteur et émetteur dans les trois régimes : sans courant de base (bloqué, plus de 7 V), avec un courant de base très faible (actif, entre 1 et 6,5 V), puis avec un courant de base franc (saturé, moins de 0,4 V).",
    points: [
      "Câble la LED et sa résistance du rail + au collecteur, l'émetteur au rail −.",
      "Sans résistance de base, mesure la tension entre collecteur et émetteur : le transistor est bloqué.",
      "Choisis dans le bac la résistance de base qui laisse le transistor en régime actif, et mesure.",
      "Choisis celle qui le sature, et mesure encore.",
    ],
    lecons: ["2.1F", "2.1G"],
    tips: [
      "Le courant du collecteur vaut le courant de base multiplié par le gain en courant, tant que la LED et sa résistance le permettent.",
      "Mesure : sonde rouge dans la bande du collecteur, noire dans celle de l'émetteur.",
    ],
    start: [],
    tray: { resistors: [470, 4700, 47000, 470000], leds: ["rouge"], transistors: ["npn"] },
    checks: (c) => {
      const q = qs(c)[0];
      const v = q ? c.log.filter((m) => m.mode === "V" && m.power && between(c, m, pins(q).c, pins(q).e)).map((m) => m.value) : [];
      return [
        { label: "Une LED et sa résistance dans le collecteur, émetteur au rail −", ok: !!q && alive(c, "led").length > 0 && nets(c.board)(pins(q).e) === nets(c.board)("T-") },
        { label: "Bloqué : plus de 7 V mesurés entre collecteur et émetteur", ok: v.some((x) => x > 7) },
        { label: "Actif : entre 1 et 6,5 V mesurés", ok: v.some((x) => x >= 1 && x <= 6.5) },
        { label: "Saturé : moins de 0,4 V mesurés", ok: v.some((x) => x >= 0 && x < 0.4) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "a-m-re-deux", level: 2, chapitre: 5, difficulty: "difficile",
    title: "Le préampli ×20", client: "Pour aller plus loin · facultatif",
    gen: { wave: { shape: "sine", peak: 0.05, freq: 1000 }, ohms: 50, label: "Radio · 50 mV · 1 kHz", at: "j3" },
    scope: true,
    radio: "Pour doubler le gain du préampli sans toucher à son point de repos, le cours coupe la résistance d'émetteur en deux morceaux : le signal n'en voit qu'un, grâce à un condensateur posé sur l'autre.",
    brief: "Le signal de la radio (50 mV crête) arrive sur la bande de l'ENTRÉE. Monte le préampli avec la résistance d'émetteur en deux morceaux, le second court-circuité pour le signal par un gros condensateur. À l'oscilloscope, sur le collecteur : un gain de 15 à 24, sans écrêtage.",
    points: [
      "Câble le pont de base et la résistance de collecteur, comme pour le préampli ×10.",
      "Mets deux résistances en série de l'émetteur au rail − : ensemble, elles gardent le même point de repos.",
      "Pose le gros condensateur aux bornes de la seconde, borne + vers l'émetteur.",
      "Fais entrer le signal par le condensateur de liaison, et mesure le gain sur le collecteur.",
    ],
    lecons: ["2.5C", "2.5G", "2.5I"],
    tips: [
      "Le gain vaut la résistance de collecteur divisée par ce que le signal voit dans l'émetteur : le premier morceau, plus la petite résistance cachée (25 / IC en mA).",
      "Pont prévu : 47 kΩ en haut, 6,8 kΩ en bas. Environ 1 mA au repos avec 440 Ω en tout dans l'émetteur.",
    ],
    start: [],
    tray: { resistors: [220, 470, 4700, 6800, 47000], leds: [], caps: [1e-5, 1e-4], transistors: ["bc547"] },
    checks: (c) => {
      const q = qOf(c, "bc547")[0];
      const st = c.scope?.stats;
      const g = st ? st.pp / 0.1 : 0;
      const onC = !!q && scopeOn(c, pins(q).c);
      const n = nets(c.board);
      const rs = alive(c, "resistor");
      const decouple = !!q && alive(c, "capacitor").some((k) => {
        const x = n(k.a) === n("T-") ? n(k.b) : n(k.b) === n("T-") ? n(k.a) : null;
        return !!x && x !== n(pins(q).e) && rs.some((r) => linked(c, r, pins(q).e, x)) && rs.some((r) => linked(c, r, x, "T-"));
      });
      return [
        { label: "BC547 en conduction", ok: !!q && ic(c, q) > 0.2 && ic(c, q) < 5 },
        { label: "Résistance d'émetteur en deux morceaux, le second sous un condensateur", ok: decouple },
        { label: "Oscilloscope sur le collecteur, pince sur le rail −", ok: onC },
        { label: "Gain entre 15 et 24 (1,5 à 2,4 V crête à crête)", ok: onC && g >= 15 && g <= 24 },
        { label: "Sortie non écrêtée", ok: onC && unclipped(st) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "a-m-penche", level: 2, chapitre: 6, difficulty: "difficile",
    title: "Faire pencher la balance", client: "Pour aller plus loin · facultatif",
    radio: "Une paire différentielle ne regarde que l'écart entre ses deux bases. Quelques dixièmes de volt suffisent à faire passer tout le courant d'un seul côté : tu le montres avec deux LED.",
    brief: "Deux BC547, émetteurs reliés, une résistance de queue vers le rail −, une résistance et une LED rouge dans chaque collecteur. Cette fois, chaque base a son propre pont. Choisis les ponts pour qu'une seule LED s'allume, puis mesure l'écart entre les deux bases : il doit rester sous 1,5 V.",
    points: [
      "Câble la paire : émetteurs reliés, queue vers le rail −, une résistance et une LED par collecteur.",
      "Tiens la première base à mi-pile par un pont de deux résistances égales.",
      "Donne à la seconde base un pont légèrement différent.",
      "Mesure la tension entre les deux bases, et regarde laquelle des deux LED reste allumée.",
    ],
    lecons: ["2.6B", "2.6C", "2.6D"],
    tips: [
      "La base la plus haute gagne : son transistor prend tout le courant de queue.",
      "Mesure : une sonde dans la bande de chaque base.",
    ],
    start: [],
    tray: { resistors: [1000, 8200, 10000], leds: ["rouge"], transistors: ["bc547"] },
    checks: (c) => {
      const [q1, q2] = qOf(c, "bc547");
      const n = nets(c.board);
      const paire = !!q1 && !!q2 && n(pins(q1).e) === n(pins(q2).e) && n(pins(q1).b) !== n(pins(q2).b);
      const ma = alive(c, "led").map((p) => ledMA(c, p));
      const ecart = paire && c.log.some((m) => m.mode === "V" && m.power && (between(c, m, pins(q1).b, pins(q2).b) || between(c, m, pins(q2).b, pins(q1).b)) && Math.abs(m.value) >= 0.1 && Math.abs(m.value) <= 1.5);
      return [
        { label: "Deux BC547, émetteurs reliés, une base chacun son pont", ok: paire },
        { label: "Une LED allumée (plus de 2 mA), l'autre éteinte", ok: ma.length === 2 && Math.max(...ma) > 2 && Math.min(...ma) < 0.2 },
        { label: "Écart entre les deux bases mesuré : 0,1 à 1,5 V", ok: ecart },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "a-m-retour", level: 2, chapitre: 8, difficulty: "moyen",
    title: "Deux résistances fixent le gain", client: "Ton ampli · contre-réaction",
    gen: { wave: { shape: "sine", peak: 0.05, freq: 1000 }, ohms: 50, label: "Radio · 50 mV · 1 kHz", at: "j3" },
    scope: true,
    radio: "Dans un ampli bouclé, le gain ne dépend presque plus du transistor : deux résistances le fixent. Tu le vérifies avec un seul BC547, une résistance d'entrée et une résistance de retour.",
    brief: "Le signal de la radio (50 mV crête) arrive sur la bande de l'ENTRÉE. Un BC547, émetteur au rail −, une résistance de collecteur. La base ne reçoit que deux choses : le signal, par un condensateur puis une résistance d'entrée, et le retour du collecteur par une résistance dix fois plus grande. À l'oscilloscope, sur le collecteur : un gain de 6 à 11.",
    points: [
      "Câble la résistance de collecteur depuis le rail +, l'émetteur au rail −.",
      "Relie le collecteur à la base par la résistance de retour.",
      "Fais entrer le signal par le condensateur, puis la résistance d'entrée, jusqu'à la base.",
      "Mesure le gain sur le collecteur, et compare-le au rapport des deux résistances.",
    ],
    lecons: ["2.8B", "2.8E", "2.8F"],
    tips: [
      "Gain ≈ résistance de retour / résistance d'entrée : 220 kΩ et 22 kΩ donnent environ 10.",
      "La résistance de retour règle aussi le point de repos : c'est la boucle du montage précédent.",
    ],
    start: [],
    tray: { resistors: [4700, 22000, 220000], leds: [], caps: [1e-5], transistors: ["bc547"] },
    checks: (c) => {
      const q = qOf(c, "bc547")[0];
      const st = c.scope?.stats;
      const g = st ? st.pp / 0.1 : 0;
      const onC = !!q && scopeOn(c, pins(q).c);
      return [
        { label: "BC547 en conduction", ok: !!q && ic(c, q) > 0.2 && ic(c, q) < 5 },
        { label: "Une résistance de retour du collecteur à la base", ok: !!q && alive(c, "resistor").some((r) => linked(c, r, pins(q).c, pins(q).b)) },
        { label: "Oscilloscope sur le collecteur, pince sur le rail −", ok: onC },
        { label: "Gain entre 6 et 11 (0,6 à 1,1 V crête à crête)", ok: onC && g >= 6 && g <= 11 },
        { label: "Sortie non écrêtée", ok: onC && unclipped(st) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 80,
  },
  {
    id: "a-m-zener", level: 2, chapitre: 9, difficulty: "facile",
    title: "La zener, référence de tension", client: "Ton ampli · alimentation",
    radio: "Avant de construire le régulateur de ton ampli, fais connaissance avec sa référence : une diode zener, montée à l'envers, qui garde presque la même tension quel que soit le courant.",
    brief: "Une résistance depuis le rail +, puis la zener de 6,8 V vers le rail −, bague côté résistance. Mesure la tension aux bornes de la zener : entre 6,4 et 7,2 V, avec moins de 20 mA dans la zener.",
    points: [
      "Câble la résistance du rail + vers une bande libre.",
      "Pique la zener de cette bande au rail −, bague (cathode) côté résistance.",
      "Calcule le courant : ce que la résistance porte, divisé par sa valeur.",
      "Mesure la tension aux bornes de la zener.",
    ],
    lecons: ["2.9A", "2.9B"],
    tips: [
      "La résistance porte 9 − 6,8 = 2,2 V : avec 470 Ω, il passe moins de 5 mA.",
      "Mesure : sonde rouge dans la bande de la bague, noire sur le rail −.",
    ],
    start: [],
    tray: { resistors: [47, 470, 1000], leds: [], zeners: [6.8] },
    checks: (c) => {
      const z = alive(c, "diode").find((d) => d.zener);
      const i = z ? Math.abs(c.sim.parts[z.id]?.current ?? 0) * 1000 : 0;
      return [
        { label: "Zener en service, bague côté résistance (elle conduit à l'envers)", ok: !!z && i > 0.5 },
        { label: "Moins de 20 mA dans la zener", ok: !!z && i > 0.5 && i < 20 },
        { label: "Tension de la zener mesurée : 6,4 à 7,2 V", ok: !!z && c.log.some((m) => m.mode === "V" && m.power && between(c, m, z.b, z.a) && m.value >= 6.4 && m.value <= 7.2) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "a-m-carnet", level: 2, chapitre: 10, difficulty: "facile",
    title: "Le carnet des tensions de repos", client: "Ton ampli · contrôle",
    radio: "Avant d'écouter un ampli, on le contrôle sans signal. Ce préampli est bon : relève ses trois tensions de repos, tu sauras à quoi ressemble un étage en bonne santé le jour où il faudra en dépanner un.",
    brief: "Le préampli est déjà câblé et il marche. Mets sous tension, puis mesure par rapport au rail − la tension de la base, celle de l'émetteur et celle du collecteur. La base doit être 0,55 à 0,75 V au-dessus de l'émetteur, et le collecteur entre 2 et 7 V.",
    points: [
      "Mets sous tension, sans toucher au montage.",
      "Mesure la tension de la base, sonde noire sur le rail −.",
      "Mesure la tension de l'émetteur, puis celle du collecteur.",
      "Compare : la base est-elle environ 0,65 V au-dessus de l'émetteur ?",
    ],
    lecons: ["2.10A"],
    tips: [
      "Le BC547 se pique collecteur, base, émetteur, face plate vers toi.",
      "Un transistor qui conduit normalement a toujours 0,65 V environ entre base et émetteur.",
    ],
    start: [
      { id: "q", kind: "transistor", a: "f5", b: "f7", bjt: "npn", model: "bc547" },
      { id: "r1", kind: "resistor", a: "T+:5", b: "g6", ohms: 47000 },
      { id: "r2", kind: "resistor", a: "h6", b: "T-:7", ohms: 6800 },
      { id: "rc", kind: "resistor", a: "T+:4", b: "g5", ohms: 4700 },
      { id: "re", kind: "resistor", a: "g7", b: "T-:8", ohms: 470 },
    ],
    tray: { resistors: [], leds: [] },
    checks: (c) => {
      const q = qOf(c, "bc547")[0];
      const n = nets(c.board);
      const v = (node: string) => c.log.filter((m) => m.mode === "V" && m.power && n(m.red) === n(node) && n(m.black) === n("T-")).map((m) => m.value);
      const vb = q ? v(pins(q).b) : [], ve = q ? v(pins(q).e) : [], vc = q ? v(pins(q).c) : [];
      return [
        { label: "Tension de la base mesurée", ok: vb.length > 0 },
        { label: "Tension de l'émetteur mesurée, 0,55 à 0,75 V sous la base", ok: vb.some((b) => ve.some((e) => b - e >= 0.55 && b - e <= 0.75)) },
        { label: "Tension du collecteur mesurée, entre 2 et 7 V", ok: vc.some((x) => x >= 2 && x <= 7) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 60,
  },
  {
    id: "a-m-gain5", level: 2, chapitre: 8, difficulty: "difficile",
    title: "Un gain de 5, sans la recette", client: "Pour aller plus loin · facultatif",
    gen: { wave: { shape: "sine", peak: 0.05, freq: 1000 }, ohms: 50, label: "Radio · 50 mV · 1 kHz", at: "j3" },
    scope: true,
    radio: "Le même montage bouclé, mais cette fois personne ne te donne les valeurs. La résistance de retour fixe à la fois le gain et le point de repos : il faut trouver le couple qui réussit les deux.",
    brief: "Le signal de la radio (50 mV crête) arrive sur la bande de l'ENTRÉE. Un BC547, émetteur au rail −, 4,7 kΩ dans le collecteur, une résistance d'entrée derrière le condensateur et une résistance de retour du collecteur à la base. Il faut un gain de 3,5 à 6, et un collecteur au repos entre 2 et 6 V, mesuré au voltmètre.",
    points: [
      "Choisis le rapport des deux résistances pour un gain proche de 5.",
      "Vérifie le point de repos : une résistance de retour trop faible colle le collecteur près du rail −.",
      "Câble le montage, et mesure la tension de repos du collecteur.",
      "Mesure le gain à l'oscilloscope, sur le collecteur.",
    ],
    lecons: ["2.8B", "2.8E", "2.8F"],
    tips: [
      "Au repos, le courant de base passe par la résistance de retour : plus elle est grande, plus le collecteur remonte.",
      "Le gain réel est un peu plus petit que le rapport des deux résistances : le gain propre d'un seul transistor n'est pas infini.",
    ],
    start: [],
    tray: { resistors: [4700, 10000, 22000, 47000, 100000, 220000, 470000], leds: [], caps: [1e-5], transistors: ["bc547"] },
    checks: (c) => {
      const q = qOf(c, "bc547")[0];
      const st = c.scope?.stats;
      const g = st ? st.pp / 0.1 : 0;
      const onC = !!q && scopeOn(c, pins(q).c);
      const n = nets(c.board);
      return [
        { label: "Une résistance de retour du collecteur à la base", ok: !!q && alive(c, "resistor").some((r) => linked(c, r, pins(q).c, pins(q).b)) },
        { label: "Collecteur au repos mesuré : entre 2 et 6 V", ok: !!q && c.log.some((m) => m.mode === "V" && m.power && n(m.red) === n(pins(q).c) && n(m.black) === n("T-") && m.value >= 2 && m.value <= 6) },
        { label: "Oscilloscope sur le collecteur, pince sur le rail −", ok: onC },
        { label: "Gain entre 3,5 et 6 (0,35 à 0,6 V crête à crête)", ok: onC && g >= 3.5 && g <= 6 },
        { label: "Sortie non écrêtée", ok: onC && unclipped(st) },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
  {
    id: "a-m-panne2", level: 2, chapitre: 10, difficulty: "difficile",
    title: "Le préampli sans indice", client: "Pour aller plus loin · facultatif",
    gen: { wave: { shape: "sine", peak: 0.05, freq: 1000 }, ohms: 50, label: "Radio · 50 mV · 1 kHz", at: "j3" },
    scope: true,
    radio: "Un autre préampli du club, une autre panne, et cette fois personne ne te dit où chercher. Tu connais le montage sain et ses tensions de repos : à toi de comparer.",
    brief: "Ce préampli devrait amplifier dix fois le signal de la radio (50 mV crête). Il ne sort rien. Trouve les défauts avec le voltmètre et l'oscilloscope, corrige-les, puis prouve un gain d'environ 10 sur le collecteur, sans écrêtage.",
    points: [
      "Sans signal, relève la base, l'émetteur et le collecteur, et compare au préampli sain.",
      "Suis le signal à l'oscilloscope, de l'entrée vers le collecteur : où se perd-il ?",
      "Corrige un défaut à la fois, et mesure de nouveau.",
      "Prouve le gain à l'oscilloscope.",
    ],
    lecons: ["2.10A", "2.10D", "2.10E"],
    tips: [
      "Préampli sain : pont de 47 kΩ et 6,8 kΩ, 4,7 kΩ dans le collecteur, 470 Ω dans l'émetteur, signal sur la base par 10 µF.",
    ],
    start: [
      { id: "q", kind: "transistor", a: "f5", b: "f7", bjt: "npn", model: "bc547" },
      { id: "ci", kind: "capacitor", a: "i7", b: "i3", farads: 1e-5 },
      { id: "r1", kind: "resistor", a: "T+:5", b: "g6", ohms: 4700 },
      { id: "r2", kind: "resistor", a: "h6", b: "T-:7", ohms: 6800 },
      { id: "rc", kind: "resistor", a: "T+:4", b: "g5", ohms: 4700 },
      { id: "re", kind: "resistor", a: "g7", b: "T-:8", ohms: 4700 },
    ],
    tray: { resistors: [470, 4700, 6800, 47000], leds: [], caps: [1e-5], transistors: ["bc547"] },
    checks: (c) => ecChecks(c, 0.05),
    xpPerStar: 110,
  },
  {
    id: "a-m-miroir-double", level: 2, chapitre: 4, difficulty: "difficile",
    title: "Le miroir à deux sorties", client: "Pour aller plus loin · facultatif",
    radio: "Ton ampli a deux voyants qui doivent briller exactement pareil, sans une résistance par LED. Un seul courant de référence, recopié deux fois.",
    brief: "Trois NPN : le premier, monté en diode, reçoit un courant de référence par une seule résistance ; les deux autres le recopient. Une LED rouge et une LED verte, sans résistance, chacune dans un collecteur de sortie. Les deux courants : 8 à 14 mA, égaux à 10 % près.",
    points: [
      "Monte le premier transistor en diode (base reliée au collecteur) et programme son courant par une résistance depuis le rail +.",
      "Relie les trois bases, et les trois émetteurs au rail −.",
      "Mets une LED dans chacun des deux collecteurs de sortie, depuis le rail +.",
      "Compare les deux courants.",
    ],
    lecons: ["2.4F", "2.4G"],
    tips: [
      "Courant de référence ≈ (9 − 0,65) / R : 820 Ω donnent environ 10 mA.",
      "Les trois transistors ont la même tension base-émetteur : ils conduisent le même courant.",
      "Les LED n'ont pas de résistance : c'est le transistor de sortie qui fixe leur courant.",
    ],
    start: [],
    tray: { resistors: [470, 820, 1000, 2200], leds: ["rouge", "vert"], transistors: ["npn"] },
    checks: (c) => {
      const n = nets(c.board);
      const ts = qs(c).filter((p) => p.bjt === "npn");
      const r = litLeds(c).find((p) => p.color === "rouge"), g = litLeds(c).find((p) => p.color === "vert");
      const ir = r ? Math.abs(ledMA(c, r)) : 0, ig = g ? Math.abs(ledMA(c, g)) : 0;
      const ref = ts.find((q) => n(pins(q).b) === n(pins(q).c));
      const inCollector = (d?: Part) => !!d && ts.some((q) => q !== ref && n(pins(q).c) === n(d.b));
      return [
        { label: "Trois transistors, dont un monté en diode", ok: ts.length >= 3 && !!ref },
        { label: "Chaque LED dans un collecteur de sortie", ok: inCollector(r) && inCollector(g) },
        { label: "Courants entre 8 et 14 mA", ok: ir >= 8 && ir <= 14 && ig >= 8 && ig <= 14 },
        { label: "Courants égaux à 10 % près", ok: ir > 0 && ig > 0 && Math.abs(ir - ig) / Math.max(ir, ig) <= 0.1 },
        { label: "Aucun composant détruit", ok: noDead(c) },
      ];
    },
    xpPerStar: 100,
  },
];

for (const m of MONTAGES_BJT) { const f = MONTAGES_AMPLI[m.id]; if (f) Object.assign(m, f); Object.assign(m, SUJETS_MONTAGES[m.id]); }
// Cartes en panne (v4.144) : des montages réussis du niveau, livrés avec des pièces fautives.
MONTAGES_BJT.push(...cartesPanne(CARTES_2, MONTAGES_BJT));
