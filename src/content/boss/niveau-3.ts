/**
 * Les boss du niveau 3 · la radio nomade (sections 1, 3, 5, 7, 8 et 10 ; les sections 2, 4, 6 et 9 sont dans niveau-3-nomade.ts).
 * Questions, schémas et montages inédits.
 */
import { bjtPins, measureSignal } from "@/engine/schema";
import { fetHoles, type Part } from "@/engine/breadboard";
import type { MontageCtx } from "../niveau-1/montages";
import type { BossContent } from "./types";
import { XP, alive, allClosed, chk, fV, fW, fmA, fr, groundOf, litLeds, mA, mc, measured, near, nets, noDead, pointVolt, tail } from "./kit";

/** Source, grille et drain d'un FET de la breadboard. */
const sgd = (p: Part) => fetHoles(p);
const fetsOf = (c: MontageCtx, t: Part["fet"]) => alive(c, "transistor").filter((p) => p.fet === t);
/** Une résistance d'au moins `min` ohms entre deux nœuds. */
const resBetween = (c: MontageCtx, x: string, y: string, min = 0) => {
  const n = nets(c.board);
  return alive(c, "resistor").some((r) => (r.ohms ?? 0) >= min && ((n(r.a) === n(x) && n(r.b) === n(y)) || (n(r.a) === n(y) && n(r.b) === n(x))));
};

export const BOSS_3: BossContent[] = [
  // ——— Section 1 · Démarrer (identifiants d'avant la v4.47 gardés) ———
  {
    level: 3, chapter: 1, name: "Le Seuil", pitch: "Deux volts, rien. Deux volts et demi, tout. Entre les deux, une zone étroite qu'il faut viser au millivolt.",
    quiz: [
      { question: "Un MOSFET N de VGS(th) = 2 V reçoit VGS = 1,8 V. Il est :", options: ["Bloqué (quelques µA au plus)", "Saturé", "À moitié conducteur", "Détruit"], answer: 0, explain: "Sous le seuil, le canal n'existe pas encore : seul un courant de fuite passe." },
      { question: "En régime de saturation, le courant de drain d'un MOSFET suit approximativement :", options: ["Le carré de (VGS − Vth)", "VGS linéairement", "L'exponentielle de VGS", "VDS"], answer: 0, explain: "ID ≈ (k/2)(VGS − Vth)² : la loi quadratique." },
      { question: "Avec ID = (k/2)(VGS − Vth)², passer de 0,2 V à 0,4 V au-dessus du seuil multiplie ID par :", options: ["4", "2", "8", "1,4"], answer: 0, explain: "Le courant suit le carré de la surtension de grille : (0,4/0,2)² = 4." },
      { question: "Le « VGS(th) » d'une fiche technique est défini à :", options: ["Un petit courant de drain fixé (souvent 250 µA ou 1 mA)", "Le courant maximal", "VDS = 0", "La tension de claquage"], answer: 0, explain: "C'est la tension qui fait passer un courant de référence minuscule : pas celle où le MOSFET conduit vraiment." },
      { question: "Le seuil d'un même modèle de MOSFET varie d'un exemplaire à l'autre de :", options: ["Facilement 1 V ou plus", "Quelques millivolts", "Exactement 0,1 V", "Rien"], answer: 0, explain: "Les fiches donnent souvent 1 à 3 V : impossible de régler un courant précis par la seule tension de grille." },
      { question: "La grille d'un MOSFET au repos consomme :", options: ["Pratiquement rien (des nanoampères)", "Le courant de drain divisé par β", "1 mA", "Autant que le drain"], answer: 0, explain: "La grille est isolée par l'oxyde : en continu, elle ne prend presque aucun courant." },
      { question: "Mais à chaque commutation, la grille d'un gros MOSFET demande :", options: ["Un pic de courant pour charger sa capacité", "Rien du tout", "Un courant constant", "Une tension négative"], answer: 0, explain: "La grille est un condensateur de quelques nF : la charger vite demande des centaines de mA." },
      { question: "Un JFET N a VGS(off) = −2 V. Avec VGS = 0 V, il conduit :", options: ["Son courant maximal, IDSS", "Rien", "La moitié de IDSS", "Un courant de fuite"], answer: 0, explain: "Le JFET est « normalement passant » : à VGS = 0, il conduit IDSS." },
      { question: "Le MOSFET « à appauvrissement » (depletion) se distingue parce qu'il :", options: ["Conduit déjà à VGS = 0", "Ne conduit jamais", "N'a pas de grille", "Est toujours de type P"], answer: 0, explain: "Comme un JFET, il faut une tension de grille négative (pour un canal N) pour le bloquer." },
      { question: "Un 2N7000 a un seuil de 2 V. Sa grille est à 1,5 V, sa source à la masse. Le MOSFET est :", options: ["Bloqué : aucun courant dans le drain", "Grand ouvert", "À moitié ouvert", "Détruit"], answer: 0, explain: "Sous le seuil, le canal n'existe pas : le MOSFET ne conduit pas." },
      { question: "Le seuil d'un MOSFET baisse quand la température monte d'environ :", options: ["−2 à −5 mV/°C", "+20 mV/°C", "0", "−0,2 V/°C"], answer: 0, explain: "À faible courant, un MOSFET chaud conduit plus : prudence en mode linéaire." },
    ],
    mission: {
      id: "boss-3-1-m", level: 3, title: "Le courant au millivolt près", client: "Le Seuil", difficulty: "difficile", chapitre: 1,
      radio: "Le Seuil ne veut ni d'un MOSFET fermé, ni d'un MOSFET grand ouvert : il veut un courant précis, réglé par la seule tension de la grille.",
      points: () => [
        "Place la charge dans le drain, la source à la masse.",
        "Calcule la tension de grille qui donne 15 mA, avec la loi fournie.",
        "Calcule le pont qui donne cette tension.",
        "Vérifie le courant, et qu'il reste de la tension entre drain et source.",
      ],
      lecons: ["3.1D", "3.1I"],
      brief: (v) => `Un MOSFET N, en régime de saturation, doit faire passer exactement ${fmA(v.p!.i)} dans le module de ${v.load} Ω, sur la pile de ${v.volts} V. Seul un pont de résistances règle sa grille. Seuil : 2 V, k = 0,5 A/V².`,
      specs: (v) => [`Courant du module : ${fmA(v.p!.i)} à 12 % près.`, "Le MOSFET reste en saturation (pas complètement passant).", "La grille est tenue par un pont : jamais en l'air.", "Trois résistances au plus."],
      palette: { charge: true, nmos: 1, resistances: 3 }, need: { charge: 1, nmos: 1 }, minR: 2, logics: [() => ({})],
      variants: [{ volts: 9, min: 0, max: 0, load: 220, p: { i: 15 } }, { volts: 12, min: 0, max: 0, load: 470, p: { i: 10 } }, { volts: 5, min: 0, max: 0, load: 100, p: { i: 20 } }],
      extra: (c) => {
        const s = c.dc();
        const q = s.fets[0];
        const i = q?.idMA ?? 0;
        return [
          chk(near(i, c.v.p!.i, 0.12), `Le module reçoit ${fmA(i)}.`, `Le module reçoit ${fmA(i)} au lieu de ${fmA(c.v.p!.i)}. VGS = 2 V + √(2 ID / k) : le pont doit viser ce VGS au centième de volt.`),
          chk(!!q && q.region === "saturé", "Le MOSFET est en saturation : c'est sa grille qui règle le courant.", "Le MOSFET n'est pas en saturation : il est bloqué ou complètement passant."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-3-1-e", level: 3, difficulty: "difficile", chapitre: 1,
      title: "Une LED à demi-mot", client: "Le Seuil",
      radio: "Le Seuil veut une LED qui brille à peine : une grille posée juste au-dessus du seuil, et la mesure qui le prouve.",
      points: [
        "Câble la LED et sa résistance dans le drain, la source au rail −.",
        "Règle la grille par un pont de deux résistances.",
        "Ajuste le pont jusqu'à un courant de 1 à 5 mA.",
        "Mesure la tension entre grille et source.",
      ],
      lecons: ["3.1D", "3.1I"],
      brief: "Une LED rouge et 1 kΩ dans le drain d'un MOSFET N, source au rail −. Par un pont de deux résistances sur la grille, règle VGS juste au-dessus du seuil : la LED doit recevoir entre 1 et 5 mA, et le MOSFET garder plus de 1 V entre drain et source. Mesure VGS au voltmètre.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 2200, 3300, 4700, 10000, 33000, 47000, 100000], leds: ["rouge"], transistors: ["nmos"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = fetsOf(c, "nmos")[0];
        const p = q ? sgd(q) : null;
        const led = litLeds(c)[0];
        const i = led ? mA(c, led.id) : 0;
        const vds = q ? Math.abs(c.sim.parts[q.id]?.voltage ?? 0) : 0;
        return [
          mc("Source au rail −", !!p && n(p.s) === n("T-")),
          mc("Grille tenue par un pont (vers + et vers −)", !!p && resBetween(c, p.g, "T+") && resBetween(c, p.g, "T-")),
          mc("LED entre 1 et 5 mA", i >= 1 && i <= 5),
          mc("Plus de 1 V entre drain et source", vds > 1),
          mc("VGS mesuré entre 2 et 2,4 V", !!p && measured(c, "V", (v, a, b, pw) => pw && a === n(p.g) && b === n(p.s) && v >= 2 && v <= 2.4)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 5 · Sélecteur et CAG (identifiants d'avant la v4.47 gardés) ———
  {
    level: 3, chapter: 5, name: "Le Pincement", pitch: "Une grille négative, un canal qui se resserre, une résistance qui obéit à une tension. Si tu sais où tu es sur la courbe.",
    quiz: [
      { question: "Un JFET N : IDSS = 8 mA, VP = −2 V. Courant à VGS = −1 V ?", options: ["2 mA", "4 mA", "1 mA", "6 mA"], answer: 0, explain: "ID = IDSS (1 − VGS/VP)² = 8 × (0,5)² = 2 mA." },
      { question: "Le même JFET, autopolarisé avec RS = 500 Ω. Que vaut à peu près ID ?", options: ["≈ 2 mA (VGS ≈ −1 V)", "8 mA", "≈ 4 mA", "0 mA"], answer: 0, explain: "On cherche ID tel que ID × 500 = −VGS : 2 mA donne −1 V et ID = 2 mA, cohérent." },
      { question: "À très faible VDS, un JFET se comporte comme :", options: ["Une résistance commandée par VGS", "Une source de courant", "Une diode", "Un interrupteur ouvert"], answer: 0, explain: "Dans la zone ohmique, RDS ≈ 1 / (k (VGS − VP)) : elle grandit quand on approche du pincement." },
      { question: "Pour garder un atténuateur à JFET linéaire, le signal aux bornes du canal doit rester :", options: ["Petit (quelques dizaines de mV)", "Supérieur à VP", "Négatif", "Continu"], answer: 0, explain: "Le terme en VDS² déforme le signal : on reste bien en dessous de |VP|." },
      { question: "Suiveur de source à JFET, grille à 0 V, source chargée par RS. La sortie est :", options: ["Décalée vers le haut de |VGS|", "Égale à l'entrée", "Inversée", "Nulle"], answer: 0, explain: "La source se place à −VGS au-dessus de la grille : un décalage de quelques centaines de mV." },
      { question: "Le gain d'un étage source commune vaut environ :", options: ["−gm × RD", "−RD / RS toujours", "+1", "β × RD"], answer: 0, explain: "Avec RS découplée : G ≈ −gm RD ; sans découplage : −RD / (RS + 1/gm)." },
      { question: "Pourquoi un JFET source commune donne-t-il moins de gain qu'un BJT au même courant ?", options: ["Son gm est beaucoup plus faible", "Il n'a pas de grille", "Son RD est plus petit", "Il est plus lent"], answer: 0, explain: "À 1 mA, un BJT a gm = 40 mS ; un JFET quelques mS seulement." },
      { question: "Une source de courant à JFET (grille reliée à la source, sans RS) délivre :", options: ["IDSS, tant que VDS dépasse |VP|", "Un courant réglable", "Zéro", "IDSS/2"], answer: 0, explain: "C'est la diode à courant constant la plus simple, avec la dispersion de IDSS." },
      { question: "Pour une grille négative avec une seule pile, on utilise souvent :", options: ["L'autopolarisation par RS", "Une zener", "Une LED", "Rien, c'est impossible"], answer: 0, explain: "RS remonte la source : la grille, reliée à la masse, devient négative par rapport à elle." },
      { question: "Si |VGS| dépasse |VP|, le JFET :", options: ["Est bloqué (pincé)", "Conduit IDSS", "Grille", "Devient une diode"], answer: 0, explain: "Au-delà de la tension de pincement, le canal est fermé." },
      { question: "L'impédance d'entrée d'un suiveur à JFET vient surtout de :", options: ["La résistance de polarisation de grille", "RS", "La charge", "gm"], answer: 0, explain: "La grille elle-même prend des picoampères : c'est la résistance de polarisation qui fixe l'entrée." },
    ],
    mission: {
      id: "boss-3-2-m", level: 3, title: "L'atténuateur commandé en tension", client: "Le Pincement", difficulty: "difficile", chapitre: 5,
      radio: "Le Pincement veut un volume réglé par une tension : le canal d'un JFET sert de résistance, et la grille la commande.",
      points: () => [
        "Place la résistance en série, puis le canal du JFET vers la masse.",
        "Rends la grille négative avec la pile retournée et un pont.",
        "Règle le pont pour que la sortie tombe à 30 % de l'entrée.",
        "Vérifie à l'oscilloscope, sur le drain.",
      ],
      lecons: ["3.5H", "3.5I"],
      brief: (v) => `Un signal de 50 mV crête doit ressortir à ${fr(v.p!.att * 100, 0)} % de son amplitude. Le pont diviseur : une résistance série, puis le canal d'un JFET vers la masse. Sa grille, rendue négative par une pile retournée et un pont, règle la résistance du canal.`,
      specs: (v) => [`Sortie : ${fr(v.p!.att * 100, 0)} % de l'entrée, à 10 % près.`, "Grille négative par rapport à la source, mais au-dessus de VP (−1,5 V).", "Oscilloscope sur le drain du JFET."],
      palette: { secteur: () => ({ label: "Signal 50 mV crête, 1 kHz", wave: { shape: "sine", peak: 0.05, freq: 1000 } }), piles: 1, njfet: 1, resistances: 3, oscillo: 1 },
      need: { gbf: 1, pile: 1, njfet: 1, oscillo: 1 }, minR: 2, logics: [() => ({})],
      time: () => ({ tEnd: 0.004, dt: 1e-5, dcStart: true }),
      variants: [{ volts: 9, min: 0, max: 0, p: { att: 0.3 } }, { volts: 9, min: 0, max: 0, p: { att: 0.5 } }, { volts: 6, min: 0, max: 0, p: { att: 0.2 } }],
      extra: (c) => {
        const q = c.of("njfet")[0];
        const { e } = bjtPins(q);
        const vgs = pointVolt(c.sheet, c.v, q.a, e);
        const sim = c.time();
        const s = sim.scopes[0];
        const m = s ? measureSignal(tail(sim.t, 0.5), tail(s.v, 0.5)) : null;
        const a = m ? m.pp / 0.1 : 0;
        return [
          chk(vgs < -0.05 && vgs > -1.5, `VGS = ${fV(vgs)} : canal en partie pincé.`, `VGS = ${fV(vgs)} : il faut une grille négative, entre 0 et −1,5 V.`),
          chk(near(a, c.v.p!.att, 0.1), `La sortie vaut ${fr(a * 100, 0)} % de l'entrée.`, `La sortie vaut ${fr(a * 100, 0)} % de l'entrée, pour ${fr(c.v.p!.att * 100, 0)} %. RDS ≈ 1 / (k (VGS − VP)), avec k ≈ 4,4 mA/V².`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-3-2-e", level: 3, difficulty: "difficile", chapitre: 5,
      title: "Deux LED, zéro résistance", client: "Le Pincement",
      radio: "Le Pincement retire toutes les résistances de la plaque. Seul un JFET sépare deux LED de la pile.",
      points: [
        "Câble les deux LED en série, du rail + au drain du JFET.",
        "Relie la grille du JFET à sa source, et la source au rail −.",
        "Vérifie que les LED s'allument sans griller.",
        "Mesure la tension entre drain et source.",
      ],
      lecons: ["3.3B", "3.3F"],
      brief: "Une LED rouge et une LED verte en série, du rail + au drain d'un JFET N, et aucune résistance sur la breadboard. Le JFET (grille reliée à sa source, source au rail −) fixe le courant tout seul. Prouve au voltmètre qu'il lui reste au moins 1,5 V entre drain et source.",
      tips: [],
      start: [],
      tray: { resistors: [100, 1000], leds: ["rouge", "vert"], transistors: ["njfet"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = fetsOf(c, "njfet")[0];
        const p = q ? sgd(q) : null;
        const lit = litLeds(c);
        const cur = lit.map((l) => mA(c, l.id));
        return [
          mc("Grille reliée à la source, source au rail −", !!p && n(p.g) === n(p.s) && n(p.s) === n("T-")),
          mc("Aucune résistance", alive(c, "resistor").length === 0),
          mc("Deux LED allumées en série", lit.length >= 2 && Math.max(...cur) - Math.min(...cur) < 0.2),
          mc("Courant entre 3,5 et 6,5 mA", lit.length >= 2 && cur[0] >= 3.5 && cur[0] <= 6.5),
          mc("VDS mesuré : au moins 1,5 V", !!p && measured(c, "V", (v, a, b, pw) => pw && a === n(p.d) && b === n(p.s) && v >= 1.5)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 3 · Voyant de marche (identifiants d'avant la v4.47 gardés) ———
  {
    level: 3, chapter: 3, name: "Le Jumeau", pitch: "Deux JFET du même sachet n'ont jamais le même IDSS. Il te faut le mesurer, puis viser une fraction précise.",
    quiz: [
      { question: "Pour mesurer IDSS d'un JFET N, on relie :", options: ["La grille à la source, et on mesure le courant de drain", "La grille au drain", "La source au +", "Rien, c'est écrit sur le boîtier"], answer: 0, explain: "VGS = 0 : le courant de drain est IDSS, pourvu que VDS dépasse |VP|." },
      { question: "Une façon pratique d'estimer VP :", options: ["Mettre une forte RS (100 kΩ) : la source monte presque à |VP|", "Court-circuiter le drain", "Mesurer la grille à vide", "Chauffer le JFET"], answer: 0, explain: "Avec un courant minuscule, VGS est presque au pincement : la tension de source donne |VP|." },
      { question: "Le courant vaut IDSS/4 quand VGS vaut :", options: ["VP / 2", "VP / 4", "VP", "0"], answer: 0, explain: "(1 − ½)² = ¼." },
      { question: "IDSS d'un modèle courant varie d'un exemplaire à l'autre de :", options: ["Un facteur 3 à 5", "1 %", "10 % au plus", "Rien"], answer: 0, explain: "Les fiches donnent par exemple 2 à 20 mA : il faut trier ou régler." },
      { question: "Une paire de JFET « appariée » sert surtout à :", options: ["Annuler le décalage VGS entre deux étages", "Doubler le courant", "Diviser le bruit par 10", "Supprimer la grille"], answer: 0, explain: "Deux JFET au même courant ont le même VGS : le décalage s'annule (suiveur compensé, paire différentielle)." },
      { question: "Le courant de fuite de grille d'un JFET double à peu près tous les :", options: ["10 °C", "1 °C", "50 °C", "Jamais"], answer: 0, explain: "C'est une jonction en inverse : sa fuite double environ tous les 10 °C." },
      { question: "Le JFET est réputé pour son faible bruit :", options: ["En courant, avec des sources de haute impédance", "En tension à 1 GHz", "Uniquement en continu", "Il est bruyant"], answer: 0, explain: "Presque pas de courant de grille : idéal pour les capteurs à très haute impédance (piézo, électret)." },
      { question: "Le coefficient de température de ID s'annule pour un JFET à :", options: ["Un courant particulier, sous IDSS", "IDSS exactement", "Zéro courant", "Jamais"], answer: 0, explain: "Deux effets de signe opposé se compensent autour de VGS ≈ VP + 0,63 V." },
      { question: "Le voltmètre aux bornes de RS (source vers masse, grille à la masse) lit :", options: ["|VGS|", "VDS", "La tension de la pile", "IDSS"], answer: 0, explain: "La grille est à 0 V : la source est à −VGS au-dessus d'elle." },
      { question: "La résistance de sortie d'une source de courant à JFET autopolarisée augmente quand :", options: ["On ajoute une RS (contre-réaction)", "On l'enlève", "VDS baisse", "On chauffe"], answer: 0, explain: "RS stabilise le courant face aux variations de VDS, comme la RE d'un BJT." },
      { question: "Pour faire passer IDSS/9 dans un JFET de VP = −1,5 V, VGS doit valoir :", options: ["−1 V", "−0,5 V", "−0,17 V", "−1,5 V"], answer: 0, explain: "(1 − VGS/VP)² = 1/9 donne 1 − VGS/VP = 1/3, soit VGS = 2/3 × VP = −1 V." },
    ],
    mission: {
      id: "boss-3-3-m", level: 3, title: "Une fraction exacte de IDSS", client: "Le Jumeau", difficulty: "difficile", chapitre: 3,
      radio: "Le Jumeau te donne un JFET et exige le quart de son courant maximal, pas un microampère de plus.",
      points: () => [
        "Ramène la grille à la masse, et place la résistance sous la source.",
        "Calcule la tension entre grille et source qui donne le quart du courant maximal.",
        "Déduis-en la résistance de source.",
        "Vérifie à l'ampèremètre, puis au voltmètre sur la résistance.",
      ],
      lecons: ["3.2D", "3.3C"],
      brief: (v) => `Le JFET du Jumeau a IDSS ≈ 5 mA et VP ≈ −1,5 V. Autopolarise-le (grille à la masse, RS sous la source) pour qu'il passe ${["le quart", "le neuvième", "les quatre neuvièmes"][v.p!.k]} de IDSS dans le module de ${v.load} Ω. Un ampèremètre dans le drain le prouve, un voltmètre aux bornes de RS donne |VGS|.`,
      specs: (v) => [`Courant : ${fmA(v.p!.i)} à 6 % près (lu sur l'ampèremètre).`, `Voltmètre aux bornes de RS : ${fV(v.p!.vgs)} à 8 % près.`, "Deux résistances au plus pour RS."],
      palette: { charge: true, njfet: 1, resistances: 2, amperemetre: true, voltmetre: true }, need: { charge: 1, njfet: 1, amperemetre: 1, voltmetre: 1 }, minR: 1, logics: [() => ({})],
      variants: [{ volts: 9, min: 0, max: 0, load: 1000, p: { i: 1.3, vgs: 0.75, k: 0 } }, { volts: 12, min: 0, max: 0, load: 2200, p: { i: 0.58, vgs: 1, k: 1 } }, { volts: 9, min: 0, max: 0, load: 1000, p: { i: 2.3, vgs: 0.5, k: 2 } }],
      extra: (c) => {
        const s = c.dc();
        const am = c.of("amperemetre")[0], vm = c.of("voltmetre")[0];
        const i = Math.abs(s.amps[am.id] ?? 0), u = Math.abs(s.volts[vm.id] ?? 0);
        return [
          chk(near(i, c.v.p!.i, 0.06), `L'ampèremètre lit ${fmA(i)}.`, `L'ampèremètre lit ${fmA(i)} au lieu de ${fmA(c.v.p!.i)}. Trouve VGS, puis RS = −VGS / ID.`),
          chk(near(u, c.v.p!.vgs, 0.08), `Le voltmètre lit ${fV(u)} : c'est |VGS|.`, `Le voltmètre lit ${fV(u)}, pour ${fV(c.v.p!.vgs)}. Il doit être aux bornes de RS.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-3-3-e", level: 3, difficulty: "difficile", chapitre: 3,
      title: "Mesurer IDSS puis VP", client: "Le Jumeau",
      radio: "Le Jumeau veut la fiche de ton JFET, mesurée par toi : son courant maximal, puis sa tension de pincement.",
      points: [
        "Relie grille et source au rail −, et mesure le courant du rail + au drain.",
        "Remplace le fil de source par une très grande résistance.",
        "Alimente le drain par un fil.",
        "Mesure la tension de la source : c'est presque la tension de pincement.",
      ],
      lecons: ["3.3E"],
      brief: "Caractérise le JFET : grille et source au rail −, mesure à l'ampèremètre le courant du rail + au drain (c'est IDSS). Puis remplace le fil de source par 100 kΩ, alimente le drain par un fil, et mesure la source par rapport au rail − : tu obtiens presque |VP|.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 10000, 100000], leds: [], transistors: ["njfet"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = fetsOf(c, "njfet")[0];
        const p = q ? sgd(q) : null;
        return [
          mc("Grille au rail −", !!p && n(p.g) === n("T-")),
          mc("IDSS mesuré (rail + vers drain) : 4 à 7 mA", !!p && measured(c, "A", (v, a, b, pw) => pw && a === n("T+") && b === n(p.d) && v >= 4 && v <= 7)),
          mc("100 kΩ au moins entre source et rail −", !!p && resBetween(c, p.s, "T-", 47000)),
          mc("Source mesurée : 1,2 à 1,55 V (≈ |VP|)", !!p && measured(c, "V", (v, a, b, pw) => pw && a === n(p.s) && b === n("T-") && v >= 1.2 && v <= 1.55)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 8 · Marche/veille, logique CMOS (identifiants d'avant la v4.47 gardés) ———
  {
    level: 3, chapter: 8, name: "La Porte", pitch: "Quatre MOSFET, deux entrées, une seule sortie. Et pas un microampère de gaspillé au repos.",
    quiz: [
      { question: "Une porte NON-ET CMOS a, côté +, ses deux MOSFET P :", options: ["En parallèle", "En série", "En diode", "Absents"], answer: 0, explain: "La sortie monte si A OU B est bas : deux P en parallèle. Les N sont en série." },
      { question: "Une porte NON-OU CMOS a ses deux MOSFET N :", options: ["En parallèle vers la masse", "En série", "Côté +", "En miroir"], answer: 0, explain: "Il suffit d'une entrée haute pour tirer la sortie à la masse : N en parallèle, P en série." },
      { question: "Une entrée CMOS laissée en l'air :", options: ["Peut flotter au milieu et faire conduire P et N à la fois", "Est lue comme 0", "Est lue comme 1", "Ne consomme rien"], answer: 0, explain: "Au milieu, les deux transistors conduisent un peu : courant de traversée, échauffement, oscillations." },
      { question: "La consommation d'une porte CMOS au repos est :", options: ["Quasi nulle", "Proportionnelle à la fréquence même au repos", "Égale à 1 mA", "Celle de la LED de sortie"], answer: 0, explain: "Au repos, l'un des deux chemins est toujours bloqué : seules les fuites restent." },
      { question: "La consommation dynamique d'un circuit CMOS suit :", options: ["C × V² × f", "V × I", "R × I²", "f seulement"], answer: 0, explain: "Chaque transition charge et décharge les capacités : P ≈ C V² f." },
      { question: "Un interrupteur analogique à MOSFET N seul passe mal les signaux :", options: ["Proches de la tension de grille", "Proches de 0 V", "Alternatifs", "Faibles"], answer: 0, explain: "VGS diminue quand le signal monte : la résistance du canal grimpe. On associe un P en parallèle (porte de transmission)." },
      { question: "Le « charge injection » d'un interrupteur analogique, c'est :", options: ["La charge de grille qui saute dans le signal à la commutation", "Un courant continu", "La fuite du condensateur", "Un défaut de la masse"], answer: 0, explain: "Elle crée un petit saut de tension sur le condensateur de maintien d'un échantillonneur." },
      { question: "Un MOSFET N côté bas, grille commandée en 3,3 V, seuil max 2,5 V : risque ?", options: ["Il conduit mal, RDS(on) élevée, il chauffe", "Aucun", "Il grille instantanément", "Il oscille"], answer: 0, explain: "RDS(on) n'est garantie qu'à un VGS donné (souvent 4,5 ou 10 V) : il faut un MOSFET « niveau logique »." },
      { question: "En MLI, la puissance perdue dans le MOSFET vient :", options: ["De la conduction (RDS × I²) et des commutations", "Uniquement de la grille", "De la diode seulement", "De rien"], answer: 0, explain: "Pertes de conduction plus pertes à chaque transition, proportionnelles à la fréquence." },
      { question: "Une porte de transmission CMOS associe :", options: ["Un N et un P en parallèle, grilles en opposition", "Deux N en série", "Un N et une diode", "Deux P en série"], answer: 0, explain: "Le N passe les tensions basses, le P les hautes : la résistance reste faible sur toute la plage." },
      { question: "La sortie d'un inverseur CMOS chargé par 1 kΩ vers la masse, à l'état haut, est un peu sous le + à cause de :", options: ["RDS(on) du MOSFET P", "La fuite du N", "La grille", "Rien"], answer: 0, explain: "La charge tire un courant à travers le canal du P : V = I × RDS(on)." },
    ],
    mission: {
      id: "boss-3-4-m", level: 3, title: "La porte NON-ET en quatre MOSFET", client: "La Porte", difficulty: "difficile", chapitre: 8,
      radio: "La Porte veut deux conditions réunies, quatre MOSFET, et rien de gaspillé au repos.",
      points: () => [
        "Place deux MOSFET P en parallèle entre le + et la sortie.",
        "Place deux MOSFET N en série entre la sortie et la masse.",
        "Relie chaque bouton à un P et à un N, avec sa résistance de rappel.",
        "Essaie les quatre combinaisons, et vérifie le courant de la pile.",
      ],
      lecons: ["3.8D", "3.8F"],
      brief: (v) => `Construis une porte NON-ET CMOS : deux boutons (A et B) commandent quatre MOSFET. La LED verte de sortie est éteinte seulement si A ET B sont fermés. Pile de ${v.volts} V. Au repos, la porte ne doit rien gaspiller.`,
      specs: (v) => ["LED verte éteinte seulement si A et B sont fermés.", `LED entre ${v.min} et ${v.max} mA quand elle est allumée.`, "Chaque grille a sa résistance de rappel : jamais en l'air.", "Dans chaque position, la pile ne fournit pas plus de 0,5 mA de plus que la LED."],
      palette: { led: ["vert"], inter: 2, nmos: 2, pmos: 2, resistances: 3 }, need: { "led:vert": 1, inter: 2, nmos: 2, pmos: 2 }, minR: 3, range: true,
      logics: [(s) => ({ "led:vert": !(s[0] && s[1]) })],
      hint: "Les deux P en parallèle du + à la sortie, les deux N en série de la sortie à la masse. A commande un P et un N, B l'autre paire.",
      variants: [{ volts: 9, min: 8, max: 12 }, { volts: 12, min: 5, max: 10 }, { volts: 5, min: 10, max: 15 }],
      extra: (c) => {
        const sw = c.of("inter");
        let worst = 0;
        for (let k = 0; k < 1 << sw.length; k++) {
          const closed = Object.fromEntries(sw.map((p, j) => [p.id, !!(k & (1 << j))]));
          const s = c.dc({ closed });
          worst = Math.max(worst, s.sourceMA - s.leds.reduce((a, l) => a + l.mA, 0));
        }
        return [chk(worst <= 0.5, `Hors LED, la porte consomme au plus ${fmA(worst)}.`, `Hors LED, la porte consomme jusqu'à ${fmA(worst)} : des résistances de rappel trop faibles, ou P et N qui conduisent ensemble.`)];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-3-4-e", level: 3, difficulty: "difficile", chapitre: 8,
      title: "La porte NON-OU sur la breadboard", client: "La Porte",
      radio: "La Porte retourne la question : cette fois, les P sont en série et les N en parallèle.",
      points: [
        "Pique deux MOSFET P en série, du rail + à la sortie.",
        "Pique deux MOSFET N en parallèle, de la sortie au rail −.",
        "Relie chaque entrée à un P et à un N.",
        "Mesure la sortie, entrées au rail −, puis une entrée au rail +.",
      ],
      lecons: ["3.8E"],
      brief: "Deux MOSFET P en série du rail + à la sortie, deux MOSFET N en parallèle de la sortie au rail −. L'entrée A commande un P et un N, l'entrée B l'autre paire. Mesure la sortie avec les deux entrées au rail − (haute), puis avec une entrée au rail + (basse). Aucune entrée en l'air.",
      tips: [],
      start: [],
      tray: { resistors: [1000], leds: ["vert"], transistors: ["pmos", "nmos"] },
      checks: (c) => {
        const n = nets(c.board);
        const ps = fetsOf(c, "pmos").map(sgd), ns = fetsOf(c, "nmos").map(sgd);
        const top = ps.find((p) => n(p.s) === n("T+"));
        const mid = top && ps.find((p) => p !== top && n(p.s) === n(top.d));
        const out = mid ? n(mid.d) : "";
        const nOk = ns.length >= 2 && ns.every((q) => n(q.d) === out && n(q.s) === n("T-"));
        const pairs = !!top && !!mid && ns.length >= 2 && [top, mid].every((p) => ns.some((q) => n(q.g) === n(p.g))) && n(top.g) !== n(mid.g);
        const tied = [...ps, ...ns].every((q) => [n("T+"), n("T-")].includes(n(q.g)));
        const vo = mid ? c.log.filter((m) => m.mode === "V" && m.power && n(m.red) === out && n(m.black) === n("T-")).map((m) => m.value) : [];
        return [
          mc("Deux P en série du rail + à la sortie", !!mid),
          mc("Deux N en parallèle de la sortie au rail −", nOk),
          mc("Chaque entrée commande un P et un N", pairs),
          mc("Aucune grille en l'air", tied),
          mc("Sortie mesurée haute (plus de 8 V)", vo.some((v) => v > 8)),
          mc("Sortie mesurée basse (moins de 0,5 V)", vo.some((v) => v >= 0 && v < 0.5)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 7 · Interrupteur général côté haut (identifiants d'avant la v4.47 gardés) ———
  {
    level: 3, chapter: 7, name: "Le Pilote", pitch: "Vingt-quatre volts sur la charge, mais pas plus de douze sur une grille. Il faut deux étages et de la retenue.",
    quiz: [
      { question: "La tension grille-source maximale typique d'un MOSFET de puissance est :", options: ["±20 V", "±200 V", "±2 V", "Illimitée"], answer: 0, explain: "L'oxyde de grille est très fin : au-delà de ±20 V (parfois ±12 V), il claque." },
      { question: "Un MOSFET P côté haut sur 24 V, grille tirée à la masse : VGS vaut :", options: ["−24 V : l'oxyde risque de claquer", "−10 V", "0 V", "+24 V"], answer: 0, explain: "Il faut limiter la tirée de grille par un pont ou une zener." },
      { question: "La charge de grille Qg d'un MOSFET sert à calculer :", options: ["Le courant de commande nécessaire pour commuter en un temps donné", "RDS(on)", "La tension de claquage", "La température"], answer: 0, explain: "I = Qg / t : 50 nC en 100 ns demandent 0,5 A." },
      { question: "Le « plateau de Miller » pendant la commutation correspond à :", options: ["VGS qui stagne pendant que VDS bascule", "VDS constant", "La diode qui conduit", "L'arrêt du MOSFET"], answer: 0, explain: "Le courant de grille charge alors la capacité grille-drain : VGS ne bouge plus." },
      { question: "Une diode de roue libre aux bornes d'un moteur se branche :", options: ["En inverse : cathode côté +", "En direct", "En série", "Sur la grille"], answer: 0, explain: "Au blocage, le courant du moteur continue à circuler dans la diode au lieu de créer une surtension." },
      { question: "La diode interne (body diode) d'un MOSFET N conduit :", options: ["De la source vers le drain", "Du drain vers la source", "Jamais", "Seulement par la grille"], answer: 0, explain: "C'est pourquoi un MOSFET de protection est monté « à l'envers »." },
      { question: "Pour commuter le côté haut d'une charge 24 V à partir d'un signal 5 V, on utilise souvent :", options: ["Un petit MOSFET N qui tire la grille d'un MOSFET P", "Un MOSFET P directement sur la sortie 5 V", "Une résistance seule", "Un relais obligatoirement"], answer: 0, explain: "Le N traduit le niveau logique ; le P commute la charge." },
      { question: "RDS(on) d'un MOSFET augmente avec la température, ce qui :", options: ["Répartit le courant entre MOSFET en parallèle", "Provoque un emballement", "N'a aucun effet", "Le bloque"], answer: 0, explain: "Celui qui chauffe conduit moins : la mise en parallèle est naturellement stable en commutation." },
      { question: "Un MOSFET 30 mΩ conduit 10 A en continu. Puissance dissipée ?", options: ["3 W", "0,3 W", "30 W", "0,03 W"], answer: 0, explain: "P = RDS(on) × I² = 0,03 × 100 = 3 W : il faut un dissipateur." },
      { question: "Une résistance de quelques ohms en série avec la grille sert à :", options: ["Amortir les oscillations à la commutation", "Augmenter RDS(on)", "Bloquer le MOSFET", "Rien"], answer: 0, explain: "Elle amortit le circuit résonant formé par la capacité de grille et le câblage." },
      { question: "Le pont pour limiter VGS d'un P côté haut à 10 V sur 24 V, avec R1 entre source et grille :", options: ["R1 / (R1 + R2) ≈ 0,42", "R1 = R2", "R2 / R1 = 0,42", "R1 = 0"], answer: 0, explain: "Quand le N conduit, VGS = 24 × R1 / (R1 + R2) : 10 / 24 ≈ 0,42." },
    ],
    mission: {
      id: "boss-3-5-m", level: 3, title: "Le côté haut en 24 V", client: "Le Pilote", difficulty: "difficile", chapitre: 7,
      radio: "Le Pilote monte la tension à 24 V, mais aucune grille ne supporte plus de 12 V. Il faut deux étages, et de la retenue.",
      points: () => [
        "Place le MOSFET P côté haut, le moteur dans son drain, avec sa diode de roue libre.",
        "Ramène sa grille sur sa source par une résistance.",
        "Fais tirer cette grille par le MOSFET N à travers une seconde résistance : le pont limite la tension de grille.",
        "Commande le N par le bouton, sous 12 V et sous 0,1 mA.",
      ],
      lecons: ["3.7C", "3.7F"],
      brief: (v) => `Un moteur de ${v.volts} V, relié à la masse, se commute côté + par un MOSFET P. Un bouton commande le tout par un MOSFET N. Aucune grille ne doit voir plus de 12 V, le bouton ne porte pas plus de 0,1 mA, et une diode protège le moteur.`,
      specs: (v) => ["Bouton fermé : moteur en marche. Ouvert : arrêté.", "MOSFET P : |VGS| entre 5 et 12 V quand il conduit.", "MOSFET N : grille sous 12 V.", "Bouton : 0,1 mA au plus.", `Diode de roue libre aux bornes du moteur, cathode côté +. Pile de ${v.volts} V.`],
      palette: { moteur: 1, inter: 1, nmos: 1, pmos: 1, diode: 1, resistances: 4 }, need: { moteur: 1, inter: 1, nmos: 1, pmos: 1, diode: 1 }, minR: 3,
      logics: [(s) => ({ moteur: s[0] })],
      variants: [{ volts: 24, min: 0, max: 0 }, { volts: 18, min: 0, max: 0 }, { volts: 30, min: 0, max: 0 }],
      extra: (c) => {
        const closed = allClosed(c);
        const P = c.of("pmos")[0], N = c.of("nmos")[0], g = groundOf(c)!;
        const vgsP = Math.abs(pointVolt(c.sheet, c.v, P.a, bjtPins(P).e, { closed }));
        const vgN = pointVolt(c.sheet, c.v, N.a, g, { closed });
        const s = c.dc({ closed });
        const isw = Math.max(...c.of("inter").map((p) => Math.abs(s.currents[p.id] ?? 0)));
        const m = c.of("moteur")[0], d = c.of("diode")[0];
        const vm = (pt: typeof m.a) => pointVolt(c.sheet, c.v, pt, g, { closed });
        const hiM = vm(m.a) > vm(m.b) ? m.a : m.b, loM = hiM === m.a ? m.b : m.a;
        const fly = !!d && c.node(d.b) === c.node(hiM) && c.node(d.a) === c.node(loM);
        return [
          chk(vgsP >= 5 && vgsP <= 12, `MOSFET P : |VGS| = ${fV(vgsP)}.`, `MOSFET P : |VGS| = ${fV(vgsP)}, pour 5 à 12 V. Un pont entre sa source et le drain du N.`),
          chk(vgN <= 12, `Grille du N : ${fV(vgN)}.`, `Grille du N : ${fV(vgN)}, c'est trop : un pont sur sa grille aussi.`),
          chk(isw <= 0.1, `Le bouton porte ${fmA(isw)}.`, `Le bouton porte ${fmA(isw)}, pour 0,1 mA au plus.`),
          chk(fly, "Diode de roue libre en place.", "Il faut une diode aux bornes du moteur, en inverse (cathode côté +)."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-3-5-e", level: 3, difficulty: "difficile", chapitre: 7,
      title: "Le démarrage en douceur", client: "Le Pilote",
      radio: "Le Pilote veut un allumage en douceur : une grille qui monte lentement, et l'oscilloscope pour la regarder.",
      points: [
        "Câble la LED et sa résistance dans le drain du MOSFET N.",
        "Relie la grille au rail + par une grosse résistance.",
        "Ajoute le condensateur de la grille au rail −.",
        "Regarde la grille monter à l'oscilloscope, à la mise sous tension.",
      ],
      lecons: ["3.1E", "3.7G"],
      brief: "Une LED rouge et 470 Ω dans le drain d'un MOSFET N. Sa grille monte lentement : une grosse résistance depuis le rail +, un condensateur vers le rail −. Branche l'oscilloscope sur la grille et regarde-la monter en douceur à la mise sous tension, jusqu'à ce que la LED soit pleinement allumée.",
      tips: [],
      start: [],
      tray: { resistors: [470, 1000, 10000, 100000], leds: ["rouge"], caps: [1e-6, 10e-6, 100e-6], transistors: ["nmos"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = fetsOf(c, "nmos")[0];
        const p = q ? sgd(q) : null;
        const led = litLeds(c)[0];
        const capG = !!p && alive(c, "capacitor").some((k) => (n(k.a) === n(p.g) && n(k.b) === n("T-")) || (n(k.b) === n(p.g) && n(k.a) === n("T-")));
        return [
          mc("Résistance d'au moins 47 kΩ du rail + à la grille", !!p && resBetween(c, p.g, "T+", 47000)),
          mc("Condensateur de la grille au rail −", capG),
          mc("Montée lente vue à l'oscilloscope", !!c.events?.chargeSeen),
          mc("LED rouge pleinement allumée (10 à 20 mA)", !!led && mA(c, led.id) >= 10 && mA(c, led.id) <= 20),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 10 · Chargeur, MOSFET linéaire (identifiants d'avant la v4.47 gardés) ———
  {
    level: 3, chapter: 10, name: "La Fournaise", pitch: "Un courant constant, c'est facile. Le tenir sans faire fondre le transistor, c'est autre chose.",
    quiz: [
      { question: "L'aire de sécurité (SOA) d'un MOSFET indique :", options: ["Les couples tension-courant qu'il supporte, selon la durée", "Sa tension de seuil", "Sa capacité de grille", "Sa couleur"], answer: 0, explain: "En continu, la SOA est bien plus petite qu'en impulsions : c'est elle qui limite le mode linéaire." },
      { question: "En mode linéaire, un MOSFET à faible courant peut s'emballer thermiquement car :", options: ["Sous le point de croisement, il conduit plus en chauffant", "RDS(on) augmente", "La grille fond", "Il ne peut pas"], answer: 0, explain: "À faible VGS, l'effet du seuil (qui baisse) domine : des points chauds se forment." },
      { question: "Source de courant de 100 mA, pile 12 V, charge 30 Ω, 0,6 V de mesure. Puissance du MOSFET ?", options: ["≈ 0,84 W", "≈ 0,3 W", "1,2 W", "≈ 3 W"], answer: 0, explain: "VDS = 12 − 3 − 0,6 = 8,4 V ; P = 8,4 × 0,1 = 0,84 W." },
      { question: "Pour soulager ce MOSFET, on ajoute en série :", options: ["Une résistance de ballast qui prend une partie de la tension", "Un condensateur", "Une diode en inverse", "Rien, c'est impossible"], answer: 0, explain: "La résistance dissipe à la place du MOSFET, tant qu'il lui reste assez de VDS pour réguler." },
      { question: "Limiteur à transistor : le NPN commence à tirer la grille quand la tension de Rsense atteint :", options: ["≈ 0,6 V", "≈ 2 V", "≈ 0,1 V", "La tension de grille"], answer: 0, explain: "C'est la VBE du NPN : I limite ≈ 0,6 V / Rsense." },
      { question: "Rsense = 15 Ω dans ce limiteur. Courant limite ?", options: ["≈ 44 mA", "≈ 15 mA", "≈ 150 mA", "≈ 4 mA"], answer: 0, explain: "0,66 / 15 ≈ 44 mA." },
      { question: "Le courant limite de ce montage dérive avec la température de :", options: ["≈ −0,3 %/°C (VBE baisse de 2 mV/°C)", "0", "+10 %/°C", "−50 %/°C"], answer: 0, explain: "−2 mV/°C sur 0,6 V donne environ −0,3 %/°C." },
      { question: "MOSFET ou bipolaire pour un interrupteur de 10 A commandé par un microcontrôleur ?", options: ["MOSFET : grille sans courant permanent, RDS(on) faible", "Bipolaire, toujours", "Aucun des deux", "Celui qui est le moins cher, sans condition"], answer: 0, explain: "Un bipolaire demanderait des centaines de mA de base et chuterait 0,2 à 1 V." },
      { question: "Et pour un ampli audio linéaire très simple à faible bruit, en petit signal ?", options: ["Le bipolaire, souvent : gm plus élevé à courant égal", "Le MOSFET de puissance", "Le relais", "La diode"], answer: 0, explain: "Le gm d'un BJT est imbattable à faible courant ; le JFET reste préféré pour les hautes impédances." },
      { question: "Mettre deux MOSFET en parallèle en mode linéaire (pas en commutation) demande :", options: ["Une résistance de source pour chacun", "Rien", "Une diode", "La même grille seulement"], answer: 0, explain: "Leurs seuils diffèrent : sans résistance de source, l'un prend tout le courant." },
      { question: "La résistance thermique jonction-air d'un TO-220 sans dissipateur est d'environ :", options: ["60 °C/W", "1 °C/W", "600 °C/W", "6 °C/W"], answer: 0, explain: "2 W le portent à environ 120 °C au-dessus de l'ambiante : limite atteinte." },
    ],
    mission: {
      id: "boss-3-6-m", level: 3, title: "Le courant constant qui ne fond pas", client: "La Fournaise", difficulty: "difficile", chapitre: 10,
      radio: "La Fournaise veut un courant constant, et un MOSFET qui ne fond pas : la chaleur doit partir ailleurs.",
      points: () => [
        "Place le module dans le drain, et la résistance de mesure sous la source.",
        "Fais tirer la grille par le NPN quand la résistance de mesure dépasse 0,6 V.",
        "Ajoute une résistance en série qui prend une partie de la chaleur.",
        "Vérifie le courant, et la puissance dans le MOSFET.",
      ],
      lecons: ["3.10C", "3.10D"],
      brief: (v) => `Le module de ${v.load} Ω doit recevoir ${fmA(v.p!.i)} constants, sur la pile de ${v.volts} V. Un MOSFET N règle le courant ; un NPN tire sa grille quand Rsense dépasse 0,6 V. Le MOSFET n'a pas de dissipateur : pas plus de ${fW(v.p!.pmax)}.`,
      specs: (v) => [`Courant du module : ${fmA(v.p!.i)} à 10 % près.`, `MOSFET : ${fW(v.p!.pmax)} au plus.`, "Une résistance de ballast prend le reste, avec la puissance qu'il faut.", "Le MOSFET garde assez de VDS pour réguler (il est en saturation)."],
      palette: { charge: true, nmos: 1, npn: 1, resistances: 3, watts: true }, need: { charge: 1, nmos: 1, npn: 1 }, minR: 3, logics: [() => ({})],
      variants: [{ volts: 12, min: 0, max: 0, load: 47, p: { i: 55, pmax: 0.25 } }, { volts: 15, min: 0, max: 0, load: 100, p: { i: 44, pmax: 0.25 } }, { volts: 24, min: 0, max: 0, load: 220, p: { i: 30, pmax: 0.3 } }],
      extra: (c) => {
        const s = c.dc();
        const rl = c.of("charge")[0];
        const i = Math.abs(s.currents[rl.id] ?? 0);
        const q = s.fets[0];
        const p = q ? (q.idMA / 1000) * Math.abs(q.vds) : 0;
        return [
          chk(near(i, c.v.p!.i, 0.1), `Le module reçoit ${fmA(i)}.`, `Le module reçoit ${fmA(i)} au lieu de ${fmA(c.v.p!.i)}. Rsense ≈ 0,65 V / I.`),
          chk(p <= c.v.p!.pmax, `Le MOSFET dissipe ${fW(p)}.`, `Le MOSFET dissipe ${fW(p)}, pour ${fW(c.v.p!.pmax)} au plus. Ajoute une résistance de ballast en série.`),
          chk(!!q && q.region === "saturé", "Le MOSFET régule (saturation).", "Le MOSFET est à fond : le ballast est trop gros, il ne régule plus."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-3-6-e", level: 3, difficulty: "difficile", chapitre: 10,
      title: "Commander par un mégohm", client: "La Fournaise",
      radio: "La Fournaise te défie de commander une LED à travers deux mégohms : une grille ne prend aucun courant.",
      points: [
        "Câble la LED et sa résistance dans le drain.",
        "Tiens la grille par un pont de deux résistances de 1 MΩ.",
        "Vérifie que la LED est pleinement allumée.",
        "Mesure la tension entre drain et source.",
      ],
      lecons: ["3.1B", "3.1H"],
      brief: "Prouve qu'un MOSFET se commande sans courant : sa grille n'est tenue que par un pont de deux résistances de 1 MΩ (une vers le +, une vers le −). Dans le drain, une LED rouge et 470 Ω, pleinement allumée. Mesure VDS : moins de 0,3 V, le MOSFET est un interrupteur fermé.",
      tips: [],
      start: [],
      tray: { resistors: [470, 1000, 100000, 1000000], leds: ["rouge"], transistors: ["nmos", "npn"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = fetsOf(c, "nmos")[0];
        const p = q ? sgd(q) : null;
        const led = litLeds(c)[0];
        return [
          mc("Source au rail −", !!p && n(p.s) === n("T-")),
          mc("Grille : 1 MΩ vers le + et 1 MΩ vers le −", !!p && resBetween(c, p.g, "T+", 1e6) && resBetween(c, p.g, "T-", 1e6)),
          mc("LED rouge entre 10 et 20 mA", !!led && mA(c, led.id) >= 10 && mA(c, led.id) <= 20),
          mc("VDS mesuré sous 0,3 V", !!p && measured(c, "V", (v, a, b, pw) => pw && a === n(p.d) && b === n(p.s) && v >= 0 && v < 0.3)),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
];

