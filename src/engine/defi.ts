/**
 * Défis de calcul. Une série de 10 questions monte en trois paliers :
 * échauffement (la formule directe), application (formule retournée, conversions, valeurs normalisées)
 * et situation (plusieurs étapes, cas concrets). Chaque famille a plusieurs modèles de questions,
 * et une série n'utilise jamais deux fois le même modèle tant qu'il en reste d'autres.
 */
import { LEDS, type LedColor } from "./leds";
import { BAND_COLORS, E12, colorBands, formatOhms, nearestE12 } from "./e12";
import { DEFIS_BJT, T_BJT, type BjtKind } from "./defi-bjt";
import { DEFIS_FET, T_FET, type FetKind } from "./defi-fet";
import { DEFIS_AOP, T_AOP, type AopKind } from "./defi-aop";

export type DefiKind = "courant" | "resistance" | "tension" | "led" | "puissance" | "couleurs" | "serie" | "parallele" | "diviseur" | "autonomie" | "rc"
  | "signal" | "oscillo" | "filtre" | "alim" | "depannage" | "radio" | "bobine" | "passifs"
  | "unites" | "decibels" | "condos" | "impedance" | "accord" | "schemas" | "magnetisme"
  | BjtKind | FetKind | AopKind;

export type Palier = 1 | 2 | 3;
export const PALIERS: Record<Palier, string> = { 1: "Échauffement", 2: "Application", 3: "Situation" };

/** Le schéma d'une question, façon travaux dirigés : dessiné par components/schemas/td.tsx. */
export type DefiFig = { q?: string; legende?: string } & (
  /** Une pile, une charge, et au besoin un interrupteur et un appareil de mesure. */
  | { t: "boucle"; u: string; charge: "lampe" | "r"; nom?: string; on?: boolean; sw?: "ouvert" | "ferme"; app?: "v-charge" | "v-pile" | "v-inter" | "a" | "a-court"; i?: string }
  | { t: "serie"; u: string; r: string[]; i?: string; fleche?: 0 | 1 }
  | { t: "parallele"; u: string; r: string[]; i?: string; branches?: boolean }
  | { t: "diviseur"; u: string; r1: string; r2: string; charge?: string; vs?: string }
  | { t: "mixte"; u: string; r1: string; r2: string; r3: string }
  /** Une pile, une résistance et une à trois LED en série. */
  | { t: "led"; u: string; r: string; leds: string[]; i?: string }
  /** Une source, un composant en série, un autre vers la masse : RC, CR, RL, filtres. */
  | { t: "cellule"; src: "pile" | "ac" | "carre"; u?: string; serie: ["r" | "c" | "l", string]; shunt: ["r" | "c" | "l", string]; vs?: string }
  /** Un écran d'oscilloscope : amplitude et période en divisions. */
  | { t: "ecran"; forme: "sinus" | "carre"; amp: number; per: number; vdiv?: string; tdiv?: string }
  /** Un signal coté : crête, crête à crête, période. */
  | { t: "onde"; forme: "sinus" | "carre"; crete?: string; cc?: string; periode?: string }
  /** Un circuit d'accord : bobine et condensateur en parallèle, résistance d'antenne au besoin. */
  | { t: "lc"; l: string; c: string; c2?: string; r?: string }
  | { t: "redresseur"; u: string; pont?: boolean; c?: string; charge?: string; vs?: string }
  | { t: "transfo"; u1: string; u2: string; n1?: string; n2?: string; charge?: string }
  /** Une pile, un interrupteur, la bobine d'un relais, et au besoin sa diode. */
  | { t: "relais"; u: string; nom?: string; sw: "ouvert" | "ferme"; diode?: boolean; i?: string }
  | { t: "condos"; mode: "serie" | "parallele" | "seul"; u?: string; c: string[] }
  | { t: "pot"; u: string; nom?: string; vs?: string }
  | { t: "blocs"; entree?: string; blocs: string[]; sortie?: string }
  | { t: "contacts"; mode: "serie" | "parallele" }
  /** Un étage à transistor : ce qui est en haut (collecteur ou drain), en bas (émetteur ou source), et ce qui tient la base ou la grille. */
  | { t: "etage"; q3?: "npn" | "nmos" | "njfet"; vcc: string; haut?: ["r" | "lampe" | "relais" | "led", string]; bas?: string; entree?: string; rb?: string; pont?: [string, string]; zener?: boolean; masse?: boolean; sortie?: "haut" | "bas"; vs?: string; nom?: string }
  /** Une paire différentielle : deux résistances de collecteur, une queue commune. */
  | { t: "paire"; vcc: string; rc: string; queue: string; source?: boolean; vee?: string }
  /** Un étage de sortie : un NPN qui pousse, un PNP qui tire, la charge au milieu. */
  | { t: "pushpull"; haut: string; bas: string; charge: string; diodes?: boolean }
  /** Un ampli bouclé : le bloc A, et le retour B qui ramène une part de la sortie. */
  | { t: "retour"; a: string; b: string; entree?: string; sortie?: string }
  /** Un MOSFET P sur le fil du + : sa résistance de rappel, et la commande qui tire la grille vers la masse. */
  | { t: "cotehaut"; u: string; charge: string; rappel?: string; ferme?: boolean }
  /** Un inverseur logique CMOS : un MOSFET P en haut, un N en bas, grilles réunies. */
  | { t: "cmos"; u: string; entree: string; sortie?: string }
  /** Un montage à AOP : inverseur, non-inverseur, suiveur, comparateur, sommateur, différence, intégrateur, comparateur à hystérésis. */
  | { t: "aop"; m: "inv" | "noninv" | "suiveur" | "comp" | "somme" | "diff" | "integ" | "hyst"; ve?: string; ve2?: string; r1?: string; r2?: string; rf?: string; vs?: string }
);

export interface DefiQuestion {
  text: string;
  /** Schéma affiché au-dessus de la question. */
  fig?: DefiFig;
  /** Unité de la réponse attendue (vide pour une question à choix). */
  unit: string;
  /** Réponse numérique, ou indice de la bonne option pour une question à choix. */
  answer: number;
  /** Question à choix : les propositions, dans l'ordre affiché. */
  options?: string[];
  /** Anneaux à afficher pour les questions de code couleur. */
  bands?: string[];
  /** Le calcul ou le raisonnement, montré après la réponse. */
  explain?: string;
  palier?: Palier;
  /** Modèle de question, pour ne pas le reposer dans la même série. */
  tpl?: string;
}

export interface DefiDef {
  id: string;
  title: string;
  pitch: string;
  /** Questions tirées dans ces familles. */
  kinds: DefiKind[];
  /** « chrono » : 60 s pour un maximum de réponses. « serie » : 10 questions sans chrono, en trois paliers. */
  mode: "chrono" | "serie";
  /** Niveau du parcours (1 par défaut). */
  level?: number;
}

const ALL_1: DefiKind[] = ["courant", "resistance", "tension", "led", "puissance", "couleurs", "serie", "parallele", "diviseur", "autonomie", "rc", "signal", "oscillo", "filtre", "alim", "depannage", "radio", "bobine", "passifs", "unites", "decibels", "condos", "impedance", "accord", "schemas", "magnetisme"];

export const DEFIS: DefiDef[] = [
  { id: "eclair", title: "Calcul éclair", pitch: "Loi d'Ohm, LED et puissance mélangées, 60 secondes chrono. C'est le défi qui compte pour la certification.", kinds: ["courant", "resistance", "tension", "led", "puissance"], mode: "chrono" },
  { id: "led", title: "Résistance de LED", pitch: "Une LED, puis plusieurs en série, puis le bon choix de résistance.", kinds: ["led"], mode: "serie" },
  { id: "assoc", title: "Série et parallèle", pitch: "De deux résistances jusqu'aux réseaux mixtes.", kinds: ["serie", "parallele"], mode: "serie" },
  { id: "diviseur", title: "Pont diviseur", pitch: "La tension de sortie, la résistance à choisir, puis le pont sous charge.", kinds: ["diviseur"], mode: "serie" },
  { id: "autonomie", title: "Autonomie", pitch: "Combien d'heures, puis combien de jours tient la pile ?", kinds: ["autonomie"], mode: "serie" },
  { id: "couleurs", title: "Code couleur", pitch: "Lire les anneaux, les retrouver à partir d'une valeur, et tenir compte de la tolérance.", kinds: ["couleurs"], mode: "serie" },
  { id: "signaux", title: "Signaux et oscilloscope", pitch: "Période, fréquence, crête et efficace, puis lire un écran d'oscilloscope.", kinds: ["signal", "oscillo"], mode: "serie" },
  { id: "rc", title: "Constante de temps", pitch: "τ = R × C, le temps de charge, puis la résistance qui donne la bonne temporisation.", kinds: ["rc"], mode: "serie" },
  { id: "alim", title: "Alimentation", pitch: "Transformateur, pont de diodes, condensateur de lissage.", kinds: ["alim"], mode: "serie" },
  { id: "filtres", title: "Filtres", pitch: "Fréquence de coupure, réactance, et le bon filtre pour le bon problème.", kinds: ["filtre"], mode: "serie" },
  { id: "depannage", title: "Dépannage", pitch: "Une mesure, un symptôme : trouve la panne.", kinds: ["depannage"], mode: "serie" },
  { id: "ohm", title: "Loi d'Ohm et puissance", pitch: "Courant, résistance, tension, puissance : U = R × I et P = U × I retournées dans tous les sens, jusqu'à la résistance qui doit tenir.", kinds: ["courant", "resistance", "tension", "puissance"], mode: "serie" },
  { id: "schemas", title: "Lire un schéma", pitch: "Nœuds, croisements, masse, sens des flèches : les conventions que personne ne t'explique, avant de câbler.", kinds: ["schemas"], mode: "serie" },
  { id: "magnetisme", title: "Énergie magnétique", pitch: "Énergie stockée, continuité du courant, élévateur de tension, impédance ramenée au primaire.", kinds: ["magnetisme"], mode: "serie" },
  { id: "unites", title: "Unités et notations", pitch: "Milli, micro, kilo, méga ; 4k7 et 2R2 ; chiffres significatifs : la langue des schémas.", kinds: ["unites"], mode: "serie" },
  { id: "decibels", title: "Décibels et amplitudes", pitch: "Crête, crête à crête, efficace, puis les décibels : gains, atténuations et dBV de l'entrée de ta radio.", kinds: ["decibels"], mode: "serie" },
  { id: "condos", title: "Condensateurs", pitch: "Q = CV, I = C dV/dt, énergie, associations, dérivateur et intégrateur.", kinds: ["condos"], mode: "serie" },
  { id: "impedance", title: "Impédance et réactance", pitch: "Réactances, impédances complexes, point à −3 dB, puissance en alternatif.", kinds: ["impedance"], mode: "serie" },
  { id: "accord", title: "Accord et sélectivité", pitch: "Fréquence de résonance, facteur Q, bande passante : choisir sa station.", kinds: ["accord"], mode: "serie" },
  { id: "bobines", title: "Bobines et transformateurs", pitch: "Constante L/R, réactance, rapport de transformation, découpage : de la bobine d'antenne au transfo d'alimentation de ta radio.", kinds: ["bobine"], mode: "serie" },
  { id: "passifs", title: "Interrupteurs, relais et voyants", pitch: "Logique de contacts, bobines de relais, voyants à LED, potentiomètres et ajustables : la façade de ta radio.", kinds: ["passifs"], mode: "serie" },
  { id: "radio", title: "Atelier radio AM", pitch: "Le fil rouge du niveau : accord LC, détecteur, voyant, câble qui désaccorde. Toute la radio en calculs.", kinds: ["radio"], mode: "serie" },
  { id: "expert", title: "Fondamentaux complets", pitch: "Tout le niveau 1 mélangé, 60 secondes chrono. Pour viser plus haut que le Calcul éclair.", kinds: ALL_1, mode: "chrono" },
  ...DEFIS_BJT,
  ...DEFIS_FET,
  ...DEFIS_AOP,
];

export const SERIE_LENGTH = 10;
/** Palier de chaque question d'une série. */
export const SERIE_PALIERS: Palier[] = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3];
export const COLOR_NAMES = ["noir", "marron", "rouge", "orange", "jaune", "vert", "bleu", "violet", "gris", "blanc"];
export const colorName = (hex: string) => COLOR_NAMES[BAND_COLORS.indexOf(hex)] ?? "or";

export const fr = (x: number, d = 2) => Number(x.toPrecision(3)).toLocaleString("fr-FR", { maximumFractionDigits: d });
const om = formatOhms;

export type Rand = () => number;
export interface Ctx { pick: <T>(a: readonly T[]) => T; rand: Rand }
export interface Tpl { id: string; palier: Palier; make: (c: Ctx) => DefiQuestion }

function shuffle<T>(a: readonly T[], rand: Rand): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Question à choix : la bonne réponse d'abord, mélangée à l'affichage. */
export function choice(c: Ctx, text: string, good: string, wrong: string[], explain: string): DefiQuestion {
  const opts = [good, ...wrong.filter((w, i, a) => w !== good && a.indexOf(w) === i)].slice(0, 4);
  const order = shuffle(opts.map((_, i) => i), c.rand);
  return { text, unit: "", answer: order.indexOf(0), options: order.map((k) => opts[k]), explain };
}
export const numq = (text: string, unit: string, answer: number, explain: string): DefiQuestion => ({ text, unit, answer, explain });
/** La même question, avec son schéma. */
export const avec = (fig: DefiFig, q: DefiQuestion): DefiQuestion => ({ ...q, fig });

const LED3: LedColor[] = ["rouge", "vert", "bleu"];
const ledOf = (color: LedColor) => ({ name: LEDS[color].name.toLowerCase(), uf: LEDS[color].forwardVolts });
const E12_UP = (r: number) => E12.find((x) => x >= r * 0.999) ?? E12[E12.length - 1];

const T: Record<DefiKind, Tpl[]> = {
  courant: [
    { id: "i-ampere", palier: 1, make: ({ pick }) => {
      const [u, r] = pick([[12, 4], [12, 6], [24, 8], [6, 3], [230, 46]]);
      return avec({ t: "boucle", u: `${u} V`, charge: "lampe", on: true, nom: `${r} Ω`, app: "a", q: "A = ?" }, numq(`Une lampe de ${r} Ω est alimentée en ${u} V. Quel courant, en ampères ?`, "A", u / r, `I = U / R = ${u} / ${r} = ${fr(u / r)} A.`));
    } },
    { id: "i-pu", palier: 2, make: ({ pick }) => {
      const [p, u] = pick([[21, 12], [5, 12], [60, 230], [10, 5], [36, 24]]);
      return avec({ t: "boucle", u: `${u} V`, charge: "lampe", on: true, nom: `${p} W`, app: "a", q: "A = ?" }, numq(`Une ampoule ${u} V de ${p} W. Quel courant consomme-t-elle ?`, "A", p / u, `P = U × I, donc I = P / U = ${p} / ${u} = ${fr(p / u)} A.`));
    } },
    { id: "i-direct", palier: 1, make: ({ pick }) => {
      const u = pick([5, 9, 12, 24]), r = pick([100, 220, 470, 1000, 2200]);
      return avec({ t: "boucle", u: `${u} V`, charge: "r", nom: om(r), app: "a", q: "A = ?" }, numq(`Une résistance de ${om(r)} est branchée sur ${u} V. Quel courant la traverse ?`, "mA", (u / r) * 1000, `I = U / R = ${u} / ${r} = ${fr(u / r * 1000)} mA.`));
    } },
    { id: "i-kohm", palier: 2, make: ({ pick }) => {
      const u = pick([3.3, 4.5, 6, 15]), r = pick([1.5, 2.2, 3.3, 4.7, 6.8]);
      return avec({ t: "boucle", u: "pile", charge: "r", nom: `${fr(r)} kΩ`, app: "v-charge", q: `V lit ${fr(u)} V` }, numq(`Un voltmètre lit ${fr(u)} V aux bornes d'une résistance de ${fr(r)} kΩ. Quel courant la traverse ?`, "mA", u / r, `Astuce : des volts divisés par des kilo-ohms donnent directement des milliampères. ${fr(u)} / ${fr(r)} = ${fr(u / r)} mA.`));
    } },
    { id: "i-serie", palier: 3, make: ({ pick }) => {
      const u = pick([9, 12]), a = pick([220, 330, 470]), b = pick([680, 1000, 1500]);
      return avec({ t: "serie", u: `${u} V`, r: [om(a), om(b)], q: "I = ?" }, numq(`Pile de ${u} V, ${om(a)} et ${om(b)} en série. Quel courant circule ?`, "mA", (u / (a + b)) * 1000, `En série, on additionne d'abord : ${a + b} Ω. Puis I = ${u} / ${a + b} = ${fr(u / (a + b) * 1000)} mA.`));
    } },
    { id: "i-led", palier: 3, make: ({ pick }) => {
      const u = pick([5, 9, 12]), col = pick(LED3), r = pick([220, 330, 470, 680]);
      const { name, uf } = ledOf(col);
      return numq(`LED ${name} (Uf ${fr(uf)} V) et résistance de ${om(r)} sur ${u} V. Courant dans la LED ?`, "mA", ((u - uf) / r) * 1000, `La résistance ne voit que U − Uf = ${fr(u - uf)} V. I = ${fr(u - uf)} / ${r} = ${fr((u - uf) / r * 1000)} mA.`);
    } },
  ],
  resistance: [
    { id: "un-k", palier: 1, make: ({ pick }) => {
      const [code, v] = pick([["4k7", 4700], ["2k2", 2200], ["1M5", 1500000], ["470R", 470]] as const);
      return numq(`Que vaut une résistance marquée « ${code} », en Ω ?`, "Ω", v, `La lettre remplace la virgule et donne le multiplicateur : ${code} = ${fr(v)} Ω.`);
    } },
    { id: "un-r", palier: 1, make: ({ pick }) => {
      const [code, v] = pick([["2R2", 2.2], ["4R7", 4.7], ["0R5", 0.5]] as const);
      return numq(`Que vaut une résistance marquée « ${code} », en Ω ?`, "Ω", v, `R tient la place de la virgule, sans multiplicateur : ${code} = ${fr(v)} Ω.`);
    } },
    { id: "un-sig", palier: 2, make: (c) => choice(c, "Ta calculatrice donne 4 683,27 Ω pour une résistance. Que retiens-tu pour choisir le composant ?", "Environ 4,7 kΩ : deux ou trois chiffres significatifs suffisent", ["4 683,27 Ω exactement", "4 683 Ω, à l'ohm près", "5 kΩ, on arrondit toujours au millier"], "Les composants ont des tolérances de 1 à 10 % : on vise la valeur normalisée la plus proche, 4,7 kΩ.") },
    { id: "sc-m", palier: 2, make: ({ pick }) => {
      const [code, k] = pick([["1M5", 1500], ["2M2", 2200], ["3M3", 3300]] as const);
      return numq(`Une résistance est notée « ${code} » sur le schéma. Sa valeur en kΩ ?`, "kΩ", k, `M tient la place de la virgule et vaut un million : ${code} = ${fr(k / 1000)} MΩ = ${k} kΩ.`);
    } },
    { id: "r-lampe", palier: 1, make: ({ pick }) => {
      const [u, i] = pick([[12, 0.5], [12, 2], [6, 0.3], [24, 1.5]]);
      return avec({ t: "boucle", u: `${u} V`, charge: "lampe", on: true, nom: "R = ?", i: `${fr(i)} A` }, numq(`Une lampe ${u} V absorbe ${fr(i)} A. Quelle est sa résistance à chaud ?`, "Ω", u / i, `R = U / I = ${u} / ${fr(i)} = ${fr(u / i)} Ω.`));
    } },
    { id: "r-manque", palier: 3, make: ({ pick }) => {
      const u = pick([9, 12]), i = pick([2, 3, 4]), r1 = pick([470, 1000, 1500]);
      return avec({ t: "serie", u: `${u} V`, r: [om(r1), "R = ?"], i: `${i} mA` }, numq(`${u} V, ${i} mA voulus, déjà ${om(r1)} en série. Quelle résistance ajouter en série ?`, "Ω", u / (i / 1000) - r1, `Il faut ${fr(u / (i / 1000))} Ω au total : ${fr(u / (i / 1000))} − ${r1} = ${fr(u / (i / 1000) - r1)} Ω.`));
    } },
    { id: "r-kohm", palier: 2, make: ({ pick }) => {
      const u = pick([5, 9, 12]), i = pick([0.5, 1, 2, 4]);
      return avec({ t: "boucle", u: `${u} V`, charge: "r", nom: "R = ?", i: `${fr(i)} mA` }, numq(`${u} V, ${fr(i)} mA. Quelle résistance ? (tu peux répondre avec « k »)`, "Ω", u / (i / 1000), `Des volts divisés par des mA donnent des kΩ : ${u} / ${fr(i)} = ${fr(u / i)} kΩ.`));
    } },
    { id: "r-direct", palier: 1, make: ({ pick }) => {
      const u = pick([5, 9, 12, 24]), i = pick([5, 10, 20, 40, 50]);
      return avec({ t: "boucle", u: `${u} V`, charge: "r", nom: "R = ?", app: "a", q: `A lit ${i} mA` }, numq(`Sous ${u} V, on mesure ${i} mA. Quelle est la résistance ?`, "Ω", u / (i / 1000), `R = U / I = ${u} / ${fr(i / 1000, 3)} = ${fr(u / (i / 1000))} Ω. Convertis les mA en A avant de diviser.`));
    } },
    { id: "r-e12", palier: 2, make: (c) => {
      const u = c.pick([5, 9, 12, 24]), i = c.pick([7, 15, 25, 35]);
      const r = u / (i / 1000), up = E12_UP(r);
      const near = E12.filter((x) => x !== up).sort((x, y) => Math.abs(x - r) - Math.abs(y - r)).slice(0, 3);
      return choice(c, `Il faut limiter le courant à ${i} mA sous ${u} V. Quelle valeur E12 choisir ?`, om(up), near.map(om), `R = ${u} / ${fr(i / 1000, 3)} = ${fr(r)} Ω. On prend la valeur E12 juste au-dessus pour ne pas dépasser le courant : ${om(up)}.`);
    } },
    { id: "r-puissance", palier: 3, make: ({ pick }) => {
      const u = pick([5, 9, 12]), p = pick([0.25, 0.5]);
      return avec({ t: "boucle", u: `${u} V`, charge: "r", nom: "R = ?", q: `${fr(p)} W au plus` }, numq(`Une résistance de ${fr(p)} W est branchée directement sur ${u} V. Quelle valeur minimale pour qu'elle ne dépasse pas sa puissance ?`, "Ω", (u * u) / p, `P = U² / R, donc R = U² / P = ${u * u} / ${fr(p)} = ${fr(u * u / p)} Ω.`));
    } },
  ],
  tension: [
    { id: "sc-fleche", palier: 2, make: (c) => choice(c, "Une flèche de tension notée U1 pointe vers le haut de la résistance. Le voltmètre doit avoir :", "Sa borne rouge (V) en haut, la COM en bas", ["Sa borne COM en haut", "Une borne de chaque côté de la pile", "Ses deux bornes au même point"], "La pointe de la flèche indique le point le plus positif quand U1 est positive : c'est là que va la borne V.") },
    { id: "u-ampere", palier: 1, make: ({ pick }) => {
      const r = pick([2, 4, 6, 10]), i = pick([0.5, 1, 1.5, 2]);
      return avec({ t: "boucle", u: "pile", charge: "r", nom: `${r} Ω`, app: "v-charge", i: `${fr(i)} A`, q: "V = ?" }, numq(`Un courant de ${fr(i)} A traverse un élément chauffant de ${r} Ω. Tension à ses bornes ?`, "V", r * i, `U = R × I = ${r} × ${fr(i)} = ${fr(r * i)} V.`));
    } },
    { id: "u-pmax", palier: 2, make: ({ pick }) => {
      const r = pick([100, 470, 1000, 2200]), p = 0.25;
      return avec({ t: "boucle", u: "U max = ?", charge: "r", nom: om(r), q: "0,25 W au plus" }, numq(`Résistance de ${om(r)}, 0,25 W. Tension maximale qu'on peut lui appliquer ?`, "V", Math.sqrt(p * r), `P = U² / R, donc U = √(P × R) = √(${fr(p)} × ${r}) = ${fr(Math.sqrt(p * r))} V.`));
    } },
    { id: "u-direct", palier: 1, make: ({ pick }) => {
      const r = pick([10, 47, 100, 220]), i = pick([10, 20, 50, 100]);
      return avec({ t: "boucle", u: "pile", charge: "r", nom: `${r} Ω`, app: "v-charge", i: `${i} mA`, q: "V = ?" }, numq(`Un courant de ${i} mA traverse ${r} Ω. Quelle tension à ses bornes ?`, "V", (r * i) / 1000, `U = R × I = ${r} × ${fr(i / 1000, 3)} = ${fr(r * i / 1000)} V.`));
    } },
    { id: "u-kohm", palier: 2, make: ({ pick }) => {
      const r = pick([1.2, 2.2, 4.7, 10]), i = pick([0.5, 1, 1.5, 2]);
      return avec({ t: "boucle", u: "pile", charge: "r", nom: `${fr(r)} kΩ`, app: "v-charge", i: `${fr(i)} mA`, q: "V = ?" }, numq(`${fr(i)} mA traversent une résistance de ${fr(r)} kΩ. Tension à ses bornes ?`, "V", r * i, `Des kΩ multipliés par des mA donnent des volts : ${fr(r)} × ${fr(i)} = ${fr(r * i)} V.`));
    } },
    { id: "u-led", palier: 3, make: ({ pick }) => {
      const u = pick([5, 9, 12]), col = pick(LED3);
      const { name, uf } = ledOf(col);
      return numq(`Pile de ${u} V, LED ${name} allumée (Uf ${fr(uf)} V) et sa résistance. Quelle tension aux bornes de la résistance ?`, "V", u - uf, `Loi des mailles : la tension de la pile se partage. ${u} − ${fr(uf)} = ${fr(u - uf)} V pour la résistance.`);
    } },
    { id: "u-serie", palier: 3, make: ({ pick }) => {
      const u = pick([9, 12, 24]), [a, b] = pick([[1000, 2000], [1000, 3000], [2200, 2200], [1000, 4000]]);
      return avec({ t: "serie", u: `${u} V`, r: [om(a), om(b)], fleche: 1, q: "U = ?" }, numq(`${om(a)} puis ${om(b)} en série sur ${u} V. Tension aux bornes de la ${om(b)} ?`, "V", (u * b) / (a + b), `I = ${u} / ${a + b} ; U = ${b} × I = ${fr(u * b / (a + b))} V. La plus grande résistance prend la plus grande part.`));
    } },
  ],
  led: [
    { id: "led-ur", palier: 1, make: ({ pick }) => {
      const u = pick([5, 9, 12]), col = pick(LED3), i = pick([10, 20]);
      const { name, uf } = ledOf(col);
      return avec({ t: "led", u: `${u} V`, r: "UR = ?", leds: [`${fr(uf)} V`], i: `${i} mA` }, numq(`LED ${name} (Uf ${fr(uf)} V) sur ${u} V avec sa résistance, ${i} mA. Quelle tension la résistance doit-elle absorber ?`, "V", u - uf, `La résistance prend ce que la LED ne prend pas : ${u} − ${fr(uf)} = ${fr(u - uf)} V. Le courant n'intervient pas ici.`));
    } },
    { id: "led-uf", palier: 2, make: ({ pick }) => {
      const u = pick([5, 9]), col = pick(LED3), r = pick([150, 220, 330]);
      const uf = LEDS[col].forwardVolts, i = (u - uf) / r;
      return avec({ t: "led", u: `${u} V`, r: `${r} Ω`, leds: ["Uf = ?"], i: `${fr(i * 1000)} mA` }, numq(`Sur ${u} V, une LED et une résistance de ${r} Ω laissent passer ${fr(i * 1000)} mA. Quelle est la tension de la LED ?`, "V", uf, `Tension sur la résistance : ${r} × ${fr(i, 3)} = ${fr(r * i)} V. LED : ${u} − ${fr(r * i)} = ${fr(uf)} V.`));
    } },
    { id: "led-1", palier: 1, make: ({ pick }) => {
      const u = pick([5, 9, 12]), col = pick(LED3), i = pick([10, 15, 20]);
      const { name, uf } = ledOf(col);
      return avec({ t: "led", u: `${u} V`, r: "R = ?", leds: [`${fr(uf)} V`], i: `${i} mA` }, numq(`Alimentation ${u} V, LED ${name} (Uf ${fr(uf)} V), ${i} mA visés. Quelle résistance de limitation ?`, "Ω", (u - uf) / (i / 1000), `R = (U − Uf) / I = ${fr(u - uf)} / ${fr(i / 1000, 3)} = ${fr((u - uf) / (i / 1000))} Ω.`));
    } },
    { id: "led-n", palier: 2, make: ({ pick }) => {
      const n = pick([2, 3]), u = 12, col = pick<LedColor>(["rouge", "vert"]), i = pick([10, 15, 20]);
      const { name, uf } = ledOf(col);
      return avec({ t: "led", u: `${u} V`, r: "R = ?", leds: Array(n).fill(`${fr(uf)} V`), i: `${i} mA` }, numq(`${n} LED ${name}s en série (Uf ${fr(uf)} V chacune) sur ${u} V, ${i} mA visés. Quelle résistance ?`, "Ω", (u - n * uf) / (i / 1000), `On retranche toutes les LED : ${u} − ${n} × ${fr(uf)} = ${fr(u - n * uf)} V. R = ${fr(u - n * uf)} / ${fr(i / 1000, 3)} = ${fr((u - n * uf) / (i / 1000))} Ω.`));
    } },
    { id: "led-e12", palier: 3, make: (c) => {
      const u = c.pick([5, 9, 12]), col = c.pick(LED3), i = c.pick([12, 18, 25]);
      const { name, uf } = ledOf(col);
      const r = (u - uf) / (i / 1000), up = E12_UP(r), down = [...E12].reverse().find((x) => x < up) ?? E12[0];
      return avec({ t: "led", u: `${u} V`, r: "R = ?", leds: [`${fr(uf)} V`], i: `${i} mA au plus` }, choice(c, `LED ${name} (Uf ${fr(uf)} V) sur ${u} V, au plus ${i} mA. Quelle résistance E12 monter ?`, om(up), [om(down), om(nearestE12(u / (i / 1000))), om(E12_UP(r * 2.2)), om(E12_UP(r / 3))], `R = (${u} − ${fr(uf)}) / ${fr(i / 1000, 3)} = ${fr(r)} Ω, puis la valeur E12 juste au-dessus : ${om(up)}. En dessous, le courant dépasserait ${i} mA.`));
    } },
    { id: "led-pr", palier: 3, make: ({ pick }) => {
      const u = pick([9, 12]), col = pick(LED3), i = pick([15, 20]);
      const { name, uf } = ledOf(col);
      return avec({ t: "led", u: `${u} V`, r: "P = ?", leds: [`${fr(uf)} V`], i: `${i} mA` }, numq(`LED ${name} (Uf ${fr(uf)} V) sur ${u} V à ${i} mA. Quelle puissance dissipe la résistance ?`, "mW", (u - uf) * i, `P = (U − Uf) × I = ${fr(u - uf)} × ${i} mA = ${fr((u - uf) * i)} mW. Une résistance de 250 mW ${((u - uf) * i) < 125 ? "tient largement" : "est à la limite : prends 0,5 W"}.`));
    } },
  ],
  puissance: [
    { id: "un-mw", palier: 2, make: ({ pick }) => {
      const u = pick([5, 9, 12]), i = pick([10, 20, 40]);
      return avec({ t: "boucle", u: `${u} V`, charge: "r", nom: "module", i: `${i} mA`, q: "P = ?" }, numq(`Un module consomme ${i} mA sous ${u} V. Puissance, en mW ?`, "mW", u * i, `P = U × I = ${u} × ${fr(i / 1000, 3)} = ${fr(u * i / 1000, 3)} W = ${u * i} mW.`));
    } },
    { id: "p-lampe", palier: 1, make: ({ pick }) => {
      const u = pick([12, 230]), i = pick([0.5, 1, 2]);
      return avec({ t: "boucle", u: `${u} V`, charge: "r", nom: "appareil", i: `${fr(i)} A`, q: "P = ?" }, numq(`Un appareil ${u} V absorbe ${fr(i)} A. Puissance ?`, "W", u * i, `P = U × I = ${u} × ${fr(i)} = ${fr(u * i)} W.`));
    } },
    { id: "p-u2r", palier: 2, make: ({ pick }) => {
      const u = pick([5, 9, 12]), r = pick([330, 470, 1000, 2200]);
      return avec({ t: "boucle", u: `${u} V`, charge: "r", nom: om(r), q: "P = ?" }, numq(`Résistance de ${om(r)} directement sur ${u} V. Puissance dissipée ?`, "mW", (u * u) / r * 1000, `P = U² / R = ${u * u} / ${r} = ${fr(u * u / r * 1000)} mW.`));
    } },
    { id: "p-ui", palier: 1, make: ({ pick }) => {
      const u = pick([5, 12, 24]), i = pick([100, 250, 500, 2000]);
      return avec({ t: "boucle", u: `${u} V`, charge: "r", nom: "appareil", i: `${i} mA`, q: "P = ?" }, numq(`Un appareil consomme ${i} mA sous ${u} V. Quelle puissance ?`, "W", (u * i) / 1000, `P = U × I = ${u} × ${fr(i / 1000, 3)} = ${fr(u * i / 1000)} W.`));
    } },
    { id: "p-ri2", palier: 2, make: ({ pick }) => {
      const r = pick([47, 100, 220, 470]), i = pick([10, 20, 30, 50]);
      return avec({ t: "boucle", u: "pile", charge: "r", nom: `${r} Ω`, i: `${i} mA`, q: "P = ?" }, numq(`${i} mA traversent une résistance de ${r} Ω. Puissance dissipée ?`, "mW", r * (i / 1000) ** 2 * 1000, `P = R × I² = ${r} × ${fr(i / 1000, 3)}² = ${fr(r * (i / 1000) ** 2 * 1000)} mW.`));
    } },
    { id: "p-tient", palier: 3, make: (c) => {
      const u = c.pick([5, 9, 12]), r = c.pick([47, 100, 220, 470, 1000, 2200]);
      const p = (u * u) / r;
      const good = p <= 0.125 ? "Oui, avec de la marge" : p <= 0.25 ? "Oui, mais elle sera chaude : prends 0,5 W" : "Non, elle va surchauffer";
      return choice(c, `Une résistance de ${om(r)}, 0,25 W, est branchée directement sur ${u} V. Tient-elle ?`, good, ["Oui, avec de la marge", "Oui, mais elle sera chaude : prends 0,5 W", "Non, elle va surchauffer", "Impossible à savoir sans le courant"], `P = U² / R = ${u * u} / ${r} = ${fr(p * 1000)} mW. On vise moins de la moitié de la puissance nominale (125 mW).`);
    } },
    { id: "p-energie", palier: 3, make: ({ pick }) => {
      const p = pick([5, 10, 60]), h = pick([4, 8, 24]);
      return numq(`Une lampe de ${p} W reste allumée ${h} h. Quelle énergie consomme-t-elle ?`, "Wh", p * h, `E = P × t = ${p} × ${h} = ${p * h} Wh.`);
    } },
  ],
  couleurs: [
    { id: "c-mult", palier: 1, make: (c) => {
      const r = c.pick(E12.slice(0, -1)), b = colorBands(r), good = colorName(b[2]);
      return choice(c, `Quelle est la couleur du troisième anneau (le multiplicateur) d'une résistance de ${om(r)} ?`, good, COLOR_NAMES.slice(0, 5).filter((x) => x !== good).slice(0, 3), `${om(r)} = ${String(r).slice(0, 2)} suivi de ${String(r).length - 2} zéro(s) : ${good}.`);
    } },
    { id: "c-cms", palier: 2, make: ({ pick }) => {
      const r = pick([100, 220, 470, 1000, 2200, 4700, 10000, 47000]);
      const s = String(r), code = s.slice(0, 2) + (s.length - 2);
      return numq(`Une résistance CMS est marquée « ${code} ». Sa valeur ?`, "Ω", r, `Deux chiffres puis le nombre de zéros : ${s.slice(0, 2)} et ${s.length - 2} zéro(s) = ${om(r)}.`);
    } },
    { id: "c-mesure", palier: 3, make: (c) => {
      const r = c.pick(E12.slice(6, -1)), b = colorBands(r), k = c.pick([0.92, 0.97, 1.02, 1.08]);
      const ok = Math.abs(k - 1) <= 0.05;
      return { ...choice(c, `Anneaux ${b.map(colorName).join(", ")}. L'ohmmètre affiche ${fr(r * k)} Ω. La résistance est-elle bonne ?`, ok ? "Oui, dans la tolérance de 5 %" : "Non, hors tolérance", ["Oui, dans la tolérance de 5 %", "Non, hors tolérance", "Impossible à dire"], `${om(r)} ± 5 % : de ${fr(r * 0.95)} à ${fr(r * 1.05)} Ω. ${fr(r * k)} Ω ${ok ? "est dedans" : "est en dehors"}.`), bands: b };
    } },
    { id: "c-lire", palier: 1, make: ({ pick }) => {
      const r = pick(E12.slice(0, -1)), bands = colorBands(r);
      return { text: `Anneaux : ${bands.map(colorName).join(", ")}. Quelle valeur ?`, unit: "Ω", answer: r, bands, explain: `${bands.slice(0, 2).map(colorName).join(" et ")} donnent les chiffres, ${colorName(bands[2])} le nombre de zéros : ${om(r)}.` };
    } },
    { id: "c-ecrire", palier: 2, make: (c) => {
      const r = c.pick(E12.slice(3, -1)), names = (x: number) => colorBands(x).slice(0, 3).map(colorName).join(", ");
      const s = String(r), swap = Number(s[1] + s[0] + s.slice(2));
      const wrong = [r * 10, r / 10, swap, r * 100].filter((x) => Number.isInteger(x) && x >= 10 && x !== r).map(names).filter((n, i, a) => n !== names(r) && a.indexOf(n) === i);
      return choice(c, `Quels sont les trois premiers anneaux d'une résistance de ${om(r)} ?`, names(r), wrong, `Deux chiffres (${s.slice(0, 2)}) puis le nombre de zéros (${s.length - 2}) : ${names(r)}.`);
    } },
    { id: "c-tol", palier: 3, make: ({ pick }) => {
      const r = pick(E12.slice(6, -1)), bands = colorBands(r);
      return { text: `Anneaux : ${bands.map(colorName).join(", ")}. Valeur minimale qu'elle peut mesurer ?`, unit: "Ω", answer: r * 0.95, bands, explain: `${om(r)} avec l'anneau or : ± 5 %. ${om(r)} × 0,95 = ${fr(r * 0.95)} Ω.` };
    } },
  ],
  serie: [
    { id: "s-2", palier: 1, make: ({ pick }) => {
      const a = pick([100, 220, 330, 470, 1000]), b = pick([150, 220, 680, 1000, 2200]);
      return avec({ t: "serie", u: "9 V", r: [om(a), om(b)], q: "Req = ?" }, numq(`${om(a)} et ${om(b)} en série. Résistance équivalente ?`, "Ω", a + b, `En série, on additionne : ${a} + ${b} = ${a + b} Ω.`));
    } },
    { id: "s-3", palier: 2, make: ({ pick }) => {
      const a = pick([1, 2.2, 4.7]), b = pick([1.5, 3.3]), c2 = pick([470, 680, 820]);
      const t = a * 1000 + b * 1000 + c2;
      return avec({ t: "serie", u: "9 V", r: [`${fr(a)} kΩ`, `${fr(b)} kΩ`, `${c2} Ω`], q: "Req = ?" }, numq(`${fr(a)} kΩ, ${fr(b)} kΩ et ${c2} Ω en série. Résistance équivalente ?`, "Ω", t, `Tout en ohms puis on additionne : ${a * 1000} + ${b * 1000} + ${c2} = ${t} Ω.`));
    } },
    { id: "s-mixte", palier: 3, make: ({ pick }) => {
      const a = pick([100, 220, 470]), b = pick([1000, 2200, 4700]);
      return avec({ t: "mixte", u: "9 V", r1: om(a), r2: om(b), r3: om(b), q: "Req = ?" }, numq(`${om(a)} en série avec deux ${om(b)} montées en parallèle. Résistance équivalente ?`, "Ω", a + b / 2, `D'abord le parallèle : deux ${om(b)} égales = ${fr(b / 2)} Ω. Puis la série : ${a} + ${fr(b / 2)} = ${fr(a + b / 2)} Ω.`));
    } },
  ],
  parallele: [
    { id: "par-2", palier: 1, make: ({ pick }) => {
      const [a, b] = pick([[100, 100], [220, 220], [1000, 1000], [300, 600], [1000, 4000], [2200, 2200], [600, 1200]]);
      return avec({ t: "parallele", u: "9 V", r: [om(a), om(b)], q: "Req = ?" }, numq(`${om(a)} et ${om(b)} en parallèle. Résistance équivalente ?`, "Ω", (a * b) / (a + b), `Produit sur somme : ${a} × ${b} / ${a + b} = ${fr(a * b / (a + b))} Ω.`));
    } },
    { id: "par-n", palier: 2, make: ({ pick }) => {
      const n = pick([3, 4, 5]), r = pick([1000, 2200, 4700, 10000]);
      return numq(`${n} résistances de ${om(r)} en parallèle. Résistance équivalente ?`, "Ω", r / n, `${n} résistances égales en parallèle : ${r} / ${n} = ${fr(r / n)} Ω.`);
    } },
    { id: "par-courant", palier: 3, make: ({ pick }) => {
      const u = pick([5, 9, 12]), a = pick([100, 220, 470]), b = pick([1000, 2200]);
      const i = (u / a + u / b) * 1000;
      return avec({ t: "parallele", u: `${u} V`, r: [om(a), om(b)], branches: true, q: "I total = ?" }, numq(`${om(a)} et ${om(b)} en parallèle sur ${u} V. Courant total fourni par la pile ?`, "mA", i, `Chaque branche a ${u} V : ${fr(u / a * 1000)} mA + ${fr(u / b * 1000)} mA = ${fr(i)} mA (loi des nœuds).`));
    } },
  ],
  diviseur: [
    { id: "d-ur1", palier: 1, make: ({ pick }) => {
      const ve = pick([9, 12]), [r1, r2] = pick([[1000, 2000], [2000, 1000], [3300, 6600], [1000, 3000]]);
      return avec({ t: "diviseur", u: `${ve} V`, r1: om(r1), r2: om(r2), q: "UR1 = ?" }, numq(`Pont diviseur sur ${ve} V, R1 = ${om(r1)} côté +, R2 = ${om(r2)}. Tension aux bornes de R1 ?`, "V", (ve * r1) / (r1 + r2), `UR1 = Ve × R1 / (R1 + R2) = ${ve} × ${r1} / ${r1 + r2} = ${fr(ve * r1 / (r1 + r2))} V.`));
    } },
    { id: "d-i", palier: 2, make: ({ pick }) => {
      const ve = pick([5, 12]), [r1, r2] = pick([[1000, 1000], [4700, 3300], [10000, 10000]]);
      return avec({ t: "diviseur", u: `${ve} V`, r1: om(r1), r2: om(r2), q: "I = ?" }, numq(`Pont de ${om(r1)} et ${om(r2)} sur ${ve} V. Courant qui traverse le pont ?`, "mA", (ve / (r1 + r2)) * 1000, `I = Ve / (R1 + R2) = ${ve} / ${r1 + r2} = ${fr(ve / (r1 + r2) * 1000)} mA. Ce courant est perdu en permanence.`));
    } },
    { id: "d-pot", palier: 3, make: ({ pick }) => {
      const ve = pick([5, 9, 12]), pct = pick([20, 25, 40, 75]);
      return numq(`Potentiomètre de 10 kΩ sur ${ve} V, curseur aux ${pct} % de la course en partant de la masse. Tension au curseur ?`, "V", (ve * pct) / 100, `Le curseur divise la piste : ${pct} % de ${ve} V = ${fr(ve * pct / 100)} V.`);
    } },
    { id: "d-vs", palier: 1, make: ({ pick }) => {
      const ve = pick([5, 9, 12, 24]), [r1, r2] = pick([[1000, 1000], [2200, 1000], [10000, 4700], [6800, 3300], [4700, 4700], [3300, 1000]]);
      return avec({ t: "diviseur", u: `${ve} V`, r1: om(r1), r2: om(r2), vs: "Vs = ?" }, numq(`Pont diviseur sur ${ve} V : R1 = ${om(r1)} côté +, R2 = ${om(r2)} côté −. Tension au point milieu ?`, "V", (ve * r2) / (r1 + r2), `Vs = Ve × R2 / (R1 + R2) = ${ve} × ${r2} / ${r1 + r2} = ${fr(ve * r2 / (r1 + r2))} V.`));
    } },
    { id: "d-r2", palier: 2, make: ({ pick }) => {
      const [ve, vs] = pick([[12, 4], [9, 3], [12, 6], [10, 2], [15, 5]]), r1 = pick([1000, 2000, 10000]);
      return avec({ t: "diviseur", u: `${ve} V`, r1: om(r1), r2: "R2 = ?", vs: `${vs} V` }, numq(`On veut ${vs} V à partir de ${ve} V avec R1 = ${om(r1)} côté +. Quelle valeur pour R2 ?`, "Ω", (r1 * vs) / (ve - vs), `R1 prend ${ve - vs} V et R2 ${vs} V : les tensions sont dans le rapport des résistances. R2 = ${r1} × ${vs} / ${ve - vs} = ${fr(r1 * vs / (ve - vs))} Ω.`));
    } },
    { id: "d-charge", palier: 3, make: ({ pick }) => {
      const ve = pick([12, 9]), r = pick([1000, 10000]), rl = r;
      const vs = (ve * (r / 2)) / (r + r / 2);
      return avec({ t: "diviseur", u: `${ve} V`, r1: om(r), r2: om(r), charge: om(rl), vs: "Vs = ?" }, numq(`Pont de deux ${om(r)} sur ${ve} V. On branche une charge de ${om(rl)} sur la sortie. Nouvelle tension de sortie ?`, "V", vs, `R2 et la charge en parallèle : ${fr(r / 2)} Ω. Vs = ${ve} × ${fr(r / 2)} / ${fr(r * 1.5)} = ${fr(vs)} V au lieu de ${fr(ve / 2)} V : le pont s'écroule sous la charge.`));
    } },
  ],
  autonomie: [
    { id: "a-cap", palier: 1, make: ({ pick }) => {
      const i = pick([20, 50, 100]), h = pick([10, 20, 30]);
      return avec({ t: "boucle", u: "? mAh", charge: "r", nom: `${i} mA`, q: `pendant ${h} h` }, numq(`Un montage de ${i} mA doit tenir ${h} h. Capacité minimale de la batterie ?`, "mAh", i * h, `Capacité = I × t = ${i} × ${h} = ${i * h} mAh.`));
    } },
    { id: "a-imax", palier: 2, make: ({ pick }) => {
      const cap = pick([1000, 2000, 2600]), h = pick([10, 20, 50]);
      return avec({ t: "boucle", u: `${cap} mAh`, charge: "r", nom: "I max = ?", q: `pendant ${h} h` }, numq(`Batterie de ${cap} mAh, elle doit tenir ${h} h. Courant maximal du montage ?`, "mA", cap / h, `I = capacité / t = ${cap} / ${h} = ${fr(cap / h)} mA.`));
    } },
    { id: "a-marge", palier: 3, make: ({ pick }) => {
      const cap = pick([2000, 2500, 3000]), i = pick([100, 200, 250]);
      return avec({ t: "boucle", u: `${cap} mAh`, charge: "r", nom: `${i} mA`, q: "80 % utilisables" }, numq(`Batterie de ${cap} mAh dont on n'utilise que 80 % pour la préserver. Montage de ${i} mA. Autonomie réelle ?`, "h", (cap * 0.8) / i, `Capacité utile : ${cap} × 0,8 = ${cap * 0.8} mAh. ${cap * 0.8} / ${i} = ${fr(cap * 0.8 / i)} h.`));
    } },
    { id: "a-h", palier: 1, make: ({ pick }) => {
      const cap = pick([500, 1000, 2000, 2500, 3000]), i = pick([10, 20, 50, 100, 250]);
      return avec({ t: "boucle", u: `${cap} mAh`, charge: "r", nom: `${i} mA`, q: "Autonomie = ?" }, numq(`Batterie de ${cap} mAh, montage qui consomme ${i} mA. Autonomie théorique ?`, "h", cap / i, `t = capacité / courant = ${cap} / ${i} = ${fr(cap / i)} h.`));
    } },
    { id: "a-ah", palier: 2, make: ({ pick }) => {
      const cap = pick([1.2, 2.4, 7, 12]), i = pick([150, 300, 600]);
      return avec({ t: "boucle", u: `${fr(cap)} Ah`, charge: "r", nom: `${i} mA`, q: "Autonomie = ?" }, numq(`Batterie de ${fr(cap)} Ah, consommation ${i} mA. Autonomie ?`, "h", (cap * 1000) / i, `${fr(cap)} Ah = ${cap * 1000} mAh. ${cap * 1000} / ${i} = ${fr(cap * 1000 / i)} h.`));
    } },
    { id: "a-jours", palier: 3, make: ({ pick }) => {
      const cap = pick([1200, 2000, 2500]), i = pick([20, 40, 60]), h = pick([2, 4, 6]);
      const j = cap / (i * h);
      return avec({ t: "boucle", u: `${cap} mAh`, charge: "r", nom: `${i} mA`, q: `${h} h par nuit` }, numq(`Une veilleuse consomme ${i} mA et reste allumée ${h} h par nuit. Pile de ${cap} mAh. Combien de nuits ?`, "nuits", j, `Chaque nuit : ${i} × ${h} = ${i * h} mAh. ${cap} / ${i * h} = ${fr(j)} nuits.`));
    } },
  ],
  rc: [
    { id: "rc-ks", palier: 1, make: ({ pick }) => {
      const r = pick([10, 47, 100]), c = pick([10, 22, 100]);
      return avec({ t: "cellule", src: "pile", serie: ["r", `${r} kΩ`], shunt: ["c", `${c} µF`], q: "τ = ?" }, numq(`R = ${r} kΩ, C = ${c} µF. Constante de temps, en secondes ?`, "s", (r * c) / 1000, `kΩ × µF donne des ms : ${r} × ${c} = ${r * c} ms = ${fr(r * c / 1000)} s.`));
    } },
    { id: "rc-63", palier: 2, make: ({ pick }) => {
      const u = pick([5, 9, 12]);
      return avec({ t: "cellule", src: "pile", u: `${u} V`, serie: ["r", "R"], shunt: ["c", "C"], vs: "Uc = ?", q: "après 1 τ" }, numq(`Un condensateur se charge sous ${u} V à travers une résistance. Tension à ses bornes au bout d'une constante de temps ?`, "V", u * 0.63, `À 1 τ, il est chargé à 63 % : ${u} × 0,63 = ${fr(u * 0.63)} V.`));
    } },
    { id: "rc-c", palier: 3, make: ({ pick }) => {
      const tau = pick([0.5, 1, 2]), r = pick([10000, 47000, 100000]);
      return avec({ t: "cellule", src: "pile", serie: ["r", om(r)], shunt: ["c", "C = ?"], q: `τ = ${fr(tau)} s` }, numq(`On veut τ = ${fr(tau)} s avec R = ${om(r)}. Quelle capacité, en µF ?`, "µF", (tau / r) * 1e6, `C = τ / R = ${fr(tau)} / ${r} = ${fr(tau / r * 1e6)} µF.`));
    } },
    { id: "rc-tau", palier: 1, make: ({ pick }) => {
      const r = pick([1000, 4700, 10000, 47000, 100000]), c = pick([1, 10, 47, 100, 470]);
      return avec({ t: "cellule", src: "pile", serie: ["r", om(r)], shunt: ["c", `${c} µF`], q: "τ = ?" }, numq(`R = ${om(r)}, C = ${c} µF. Constante de temps τ en millisecondes ?`, "ms", (r * c) / 1000, `τ = R × C = ${r} × ${c} µF = ${fr(r * c / 1000)} ms.`));
    } },
    { id: "rc-5tau", palier: 2, make: ({ pick }) => {
      const r = pick([10000, 47000, 100000]), c = pick([10, 47, 100]);
      return avec({ t: "cellule", src: "pile", serie: ["r", om(r)], shunt: ["c", `${c} µF`], q: "chargé en ?" }, numq(`R = ${om(r)}, C = ${c} µF. Au bout de combien de secondes le condensateur est-il pratiquement chargé ?`, "s", (5 * r * c) / 1e6, `τ = ${fr(r * c / 1e6)} s, et on compte 5 τ = ${fr(5 * r * c / 1e6)} s.`));
    } },
    { id: "rc-r", palier: 3, make: ({ pick }) => {
      const tau = pick([0.1, 0.5, 1, 2]), c = pick([10, 100, 470]);
      return avec({ t: "cellule", src: "pile", serie: ["r", "R = ?"], shunt: ["c", `${c} µF`], q: `τ = ${fr(tau)} s` }, numq(`On veut une temporisation τ = ${fr(tau)} s avec un condensateur de ${c} µF. Quelle résistance ?`, "Ω", tau / (c * 1e-6), `R = τ / C = ${fr(tau)} / ${fr(c * 1e-6, 6)} = ${fr(tau / (c * 1e-6))} Ω.`));
    } },
  ],
  signal: [
    { id: "un-khz", palier: 3, make: ({ pick }) => {
      const f = pick([10700, 19300, 1500000]);
      return numq(`Une station émet à ${fr(f, 0)} Hz. En kHz ?`, "kHz", f / 1000, `1 kHz = 1 000 Hz : ${fr(f / 1000)} kHz.`);
    } },
    { id: "sc-sens-lecture", palier: 3, make: (c) => choice(c, "Sur un schéma bien dessiné, où chercher l'entrée du signal ?", "À gauche, la sortie à droite", ["À droite, la sortie à gauche", "En bas, près de la masse", "N'importe où, il n'y a pas de règle"], "Convention : le signal circule de gauche à droite, les tensions les plus hautes en haut, la masse en bas.") },
    { id: "sig-t", palier: 1, make: ({ pick }) => {
      const f = pick([50, 100, 250, 500, 1000]);
      return avec({ t: "onde", forme: "sinus", periode: "T = ?", q: `f = ${f} Hz` }, numq(`Un signal a une fréquence de ${f} Hz. Quelle est sa période ?`, "ms", 1000 / f, `T = 1 / f = 1 / ${f} = ${fr(1000 / f)} ms.`));
    } },
    { id: "sig-f", palier: 1, make: ({ pick }) => {
      const t = pick([0.5, 1, 2, 4, 20]);
      return avec({ t: "onde", forme: "sinus", periode: `${fr(t)} ms`, q: "f = ?" }, numq(`Un signal se répète toutes les ${fr(t)} ms. Quelle est sa fréquence ?`, "Hz", 1000 / t, `f = 1 / T = 1 / ${fr(t / 1000, 4)} s = ${fr(1000 / t)} Hz.`));
    } },
    { id: "sig-crete", palier: 2, make: ({ pick }) => {
      const u = pick([6, 12, 24, 230]);
      return avec({ t: "onde", forme: "sinus", crete: "crête = ?", q: `${u} V efficaces` }, numq(`Tension sinusoïdale de ${u} V efficaces. Valeur de crête ?`, "V", u * Math.SQRT2, `Uc = Ueff × √2 = ${u} × 1,414 = ${fr(u * Math.SQRT2)} V.`));
    } },
    { id: "sig-cc", palier: 2, make: ({ pick }) => {
      const cc = pick([4, 10, 20, 34]);
      return avec({ t: "onde", forme: "sinus", cc: `${cc} V`, q: "Ueff = ?" }, numq(`Sinusoïde de ${cc} V crête à crête. Valeur efficace ?`, "V", cc / 2 / Math.SQRT2, `Crête = ${cc} / 2 = ${fr(cc / 2)} V ; efficace = crête / √2 = ${fr(cc / 2 / Math.SQRT2)} V.`));
    } },
    { id: "sig-db", palier: 3, make: (c) => {
      const [k, db] = c.pick([[10, "+20 dB"], [100, "+40 dB"], [0.1, "−20 dB"], [2, "+6 dB"], [0.5, "−6 dB"]] as const);
      return avec({ t: "blocs", entree: "Ue", blocs: [`× ${fr(k)}`], sortie: "Us", q: "Gain en dB ?" }, choice(c, `Un étage multiplie la tension par ${fr(k)}. Gain en décibels ?`, db, ["+20 dB", "+40 dB", "−20 dB", "+6 dB", "−6 dB", "+10 dB"].filter((x) => x !== db).slice(0, 3), `Gain = 20 × log(${fr(k)}) = ${db}. Retiens : × 2 = 6 dB, × 10 = 20 dB, ÷ 10 = −20 dB.`));
    } },
  ],
  oscillo: [
    { id: "o-amp", palier: 1, make: ({ pick }) => {
      const div = pick([2, 2.5, 3, 4]), vd = pick([0.5, 1, 2, 5]);
      return avec({ t: "ecran", forme: "sinus", amp: div, per: 4, vdiv: `${fr(vd)} V/div` }, numq(`Calibre ${fr(vd)} V/div. Le sommet du signal est ${fr(div)} divisions au-dessus du zéro. Tension de crête ?`, "V", div * vd, `${fr(div)} div × ${fr(vd)} V/div = ${fr(div * vd)} V.`));
    } },
    { id: "o-f", palier: 2, make: ({ pick }) => {
      const div = pick([2, 4, 5, 8]), td = pick([0.1, 0.5, 1, 2]);
      return avec({ t: "ecran", forme: "sinus", amp: 2, per: div, tdiv: `${fr(td)} ms/div` }, numq(`Base de temps ${fr(td)} ms/div. Une période occupe ${div} divisions. Fréquence ?`, "Hz", 1000 / (div * td), `T = ${div} × ${fr(td)} = ${fr(div * td)} ms, donc f = ${fr(1000 / (div * td))} Hz.`));
    } },
    { id: "o-sonde", palier: 3, make: ({ pick }) => {
      const div = pick([2, 3, 4]), vd = pick([0.2, 0.5, 1]);
      return avec({ t: "ecran", forme: "sinus", amp: div, per: 4, vdiv: `${fr(vd)} V/div`, q: "Sonde sur ×10" }, numq(`Sonde réglée sur ×10, oscilloscope réglé sur ×1, calibre ${fr(vd)} V/div. Le signal monte de ${div} divisions. Tension réelle ?`, "V", div * vd * 10, `L'écran indique ${fr(div * vd)} V, mais la sonde divise par 10 : ${fr(div * vd * 10)} V en réalité.`));
    } },
  ],
  filtre: [
    { id: "f-quel", palier: 1, make: (c) => {
      const hb = c.rand() < 0.5;
      return avec({ t: "cellule", src: "ac", serie: [hb ? "r" : "c", hb ? "R" : "C"], shunt: [hb ? "c" : "r", hb ? "C" : "R"], vs: "Vs" }, choice(c, hb ? "R en série, puis C vers la masse. Quel filtre ?" : "C en série, puis R vers la masse. Quel filtre ?", hb ? "Passe-bas" : "Passe-haut", [hb ? "Passe-haut" : "Passe-bas", "Coupe-bande", "Aucun, c'est un pont diviseur fixe"], hb ? "Aux hautes fréquences, C court-circuite la sortie : il ne reste que les basses." : "C bloque le continu et les basses fréquences : il ne passe que les hautes."));
    } },
    { id: "f-xl", palier: 2, make: ({ pick }) => {
      const f = pick([1000, 10000, 100000]), l = pick([1, 10, 100]);
      return avec({ t: "cellule", src: "ac", u: `${f} Hz`, serie: ["l", `${l} mH`], shunt: ["r", "R"], q: "XL = ?" }, numq(`Réactance d'une bobine de ${l} mH à ${f} Hz ?`, "Ω", 2 * Math.PI * f * l / 1000, `XL = 2π f L = 6,28 × ${f} × ${fr(l / 1000, 3)} = ${fr(2 * Math.PI * f * l / 1000)} Ω.`));
    } },
    { id: "f-fc", palier: 1, make: ({ pick }) => {
      const r = pick([1000, 1500, 4700, 10000]), c = pick([10, 47, 100]);
      const fc = 1 / (2 * Math.PI * r * c * 1e-9);
      return avec({ t: "cellule", src: "ac", serie: ["r", om(r)], shunt: ["c", `${c} nF`], vs: "Vs", q: "fc = ?" }, numq(`Filtre RC : R = ${om(r)}, C = ${c} nF. Fréquence de coupure ?`, "Hz", fc, `fc = 1 / (2π R C) = 1 / (6,28 × ${r} × ${c} × 10⁻⁹) = ${fr(fc)} Hz.`));
    } },
    { id: "f-xc", palier: 2, make: ({ pick }) => {
      const f = pick([50, 1000, 10000]), c = pick([100, 470, 1000]);
      const x = 1 / (2 * Math.PI * f * c * 1e-9);
      return avec({ t: "cellule", src: "ac", u: `${f} Hz`, serie: ["r", "R"], shunt: ["c", `${c} nF`], q: "XC = ?" }, numq(`Réactance d'un condensateur de ${c} nF à ${f} Hz ?`, "Ω", x, `XC = 1 / (2π f C) = 1 / (6,28 × ${f} × ${c} × 10⁻⁹) = ${fr(x)} Ω.`));
    } },
    { id: "f-c", palier: 3, make: ({ pick }) => {
      const fc = pick([100, 1000, 3000]), r = pick([1000, 10000]);
      const c = (1 / (2 * Math.PI * r * fc)) * 1e9;
      return avec({ t: "cellule", src: "ac", serie: ["r", om(r)], shunt: ["c", "C = ?"], vs: "Vs", q: `fc = ${fc} Hz` }, numq(`On veut couper à ${fc} Hz avec R = ${om(r)}. Quelle capacité, en nF ?`, "nF", c, `C = 1 / (2π R fc) = 1 / (6,28 × ${r} × ${fc}) = ${fr(c)} nF.`));
    } },
    { id: "f-type", palier: 3, make: (c) => {
      const [ask, good, why] = c.pick([
        ["Supprimer un souffle aigu sur un signal audio", "Un passe-bas", "le souffle est dans les aigus"],
        ["Retirer la tension continue entre deux étages audio", "Un condensateur de liaison (passe-haut)", "un condensateur en série bloque le continu"],
        ["Éliminer un ronflement à 50 Hz sous un signal de 5 kHz", "Un passe-haut", "le 50 Hz est bien plus bas que le signal utile"],
        ["Lisser une tension PWM pour obtenir une tension continue", "Un passe-bas", "on garde la moyenne, on retire les créneaux rapides"],
      ] as const);
      return choice(c, `${ask} : quel filtre ?`, good, ["Un passe-bas", "Un passe-haut", "Un condensateur de liaison (passe-haut)", "Un pont de diodes"].filter((x) => x !== good).slice(0, 3), `${good} : ${why}.`);
    } },
  ],
  radio: [
    { id: "ra-f0", palier: 1, make: ({ pick }) => {
      const l = pick([200, 240, 330]), c = pick([47, 100, 220]);
      const f = 1 / (2 * Math.PI * Math.sqrt(l * 1e-6 * c * 1e-12)) / 1000;
      return avec({ t: "lc", l: `${l} µH`, c: `${c} pF`, q: "f0 = ?" }, numq(`Circuit d'accord : L = ${l} µH, C = ${c} pF. Fréquence de résonance, en kHz ?`, "kHz", f, `f0 = 1 / (2π √(LC)) = 1 / (6,28 × √(${l} × 10⁻⁶ × ${c} × 10⁻¹²)) = ${fr(f)} kHz.`));
    } },
    { id: "ra-periode", palier: 1, make: ({ pick }) => {
      const f = pick([600, 800, 1000, 1500]);
      return avec({ t: "onde", forme: "sinus", periode: "T = ?", q: `f = ${f} kHz` }, numq(`Une station émet à ${f} kHz. Période de la porteuse, en µs ?`, "µs", 1000 / f, `T = 1 / f = 1 / (${f} × 10³) = ${fr(1000 / f)} µs.`));
    } },
    { id: "ra-bande", palier: 1, make: (c) => choice(c, "Dans quelle plage se trouve la bande AM (petites ondes) ?", "520 à 1 720 kHz", ["20 Hz à 20 kHz", "88 à 108 MHz", "2,4 GHz"], "La radio AM petites ondes occupe environ 520 à 1 720 kHz ; 88-108 MHz, c'est la FM.") },
    { id: "ra-c", palier: 2, make: ({ pick }) => {
      const l = pick([240, 330]), f = pick([700, 1000, 1400]);
      const c = 1 / ((2 * Math.PI * f * 1000) ** 2 * l * 1e-6) * 1e12;
      return avec({ t: "lc", l: `${l} µH`, c: "C = ?", q: `${f} kHz` }, numq(`Bobine de ${l} µH. Quelle capacité, en pF, pour écouter ${f} kHz ?`, "pF", c, `C = 1 / ((2π f)² L) = 1 / ((6,28 × ${f} × 10³)² × ${l} × 10⁻⁶) = ${fr(c)} pF.`));
    } },
    { id: "ra-q", palier: 2, make: ({ pick }) => {
      const f = pick([600, 1000, 1200]), q = pick([20, 40, 60]);
      return numq(`Circuit accordé sur ${f} kHz avec Q = ${q}. Bande passante à −3 dB, en kHz ?`, "kHz", f / q, `Δf = f0 / Q = ${f} / ${q} = ${fr(f / q)} kHz.`);
    } },
    { id: "ra-c2", palier: 2, make: ({ pick }) => {
      const r = pick([4.7, 10, 22]), tau = pick([10, 15, 22]);
      const c = (tau * 1e-6) / (r * 1000) * 1e9;
      return numq(`Détecteur AM : Rd = ${r} kΩ, on vise Rd·Cd = ${tau} µs. Quelle valeur de Cd, en nF ?`, "nF", c, `Cd = τ / Rd = ${tau} × 10⁻⁶ / ${fr(r * 1000)} = ${fr(c)} nF. Il faut 1 µs ≪ τ ≪ 222 µs.`);
    } },
    { id: "ra-cable", palier: 3, make: ({ pick }) => {
      const c = pick([100, 150]), add = pick([10, 30, 60]);
      const f0 = 1000, f1 = f0 * Math.sqrt(c / (c + add));
      return avec({ t: "lc", l: "L", c: `${c} pF`, c2: `+ ${add} pF` }, numq(`Ta radio est accordée sur ${f0} kHz avec CV = ${c} pF. Tu rabats le couvercle métallique du boîtier, qui ajoute ${add} pF au circuit d'accord. Nouvelle fréquence d'accord, en kHz ?`, "kHz", f1, `f varie comme 1/√C : f' = ${f0} × √(${c} / ${c + add}) = ${fr(f1)} kHz.`));
    } },
    { id: "ra-tau", palier: 3, make: (c) => {
      const [tau, good, why] = c.pick([
        ["0,2 µs", "Il reste de la porteuse dans le son", "τ est plus court que la période de la porteuse (1 µs) : Cd se décharge entre deux alternances"],
        ["1 ms", "Les aigus disparaissent, le son est étouffé", "τ dépasse la période audio la plus courte (222 µs) : la sortie ne suit plus l'enveloppe"],
        ["15 µs", "Le son est propre", "1 µs ≪ 15 µs ≪ 222 µs : la porteuse est lissée et l'enveloppe suivie"],
      ] as const);
      return choice(c, `Détecteur AM sur 1 MHz, son jusqu'à 4,5 kHz : Rd·Cd = ${tau}. Qu'entends-tu ?`, good, ["Il reste de la porteuse dans le son", "Les aigus disparaissent, le son est étouffé", "Le son est propre", "Rien du tout"], `${good} : ${why}.`);
    } },
    { id: "ra-gamme", palier: 3, make: ({ pick }) => {
      const cmin = pick([20, 30]), cmax = pick([365, 500]);
      const r = Math.sqrt(cmax / cmin);
      return numq(`Condensateur variable de ${cmin} à ${cmax} pF. Rapport entre la plus haute et la plus basse fréquence d'accord ?`, "", r, `f varie comme 1/√C : rapport = √(${cmax} / ${cmin}) = ${fr(r)}.`);
    } },
  ],
  // Section 1 du niveau 1 : volts, ampères et préfixes (leçons 1C à 1E), façon travaux dirigés.
  unites: [
    { id: "un-ma", palier: 1, make: ({ pick }) => {
      const x = pick([0.0047, 0.022, 0.15]);
      return numq(`Combien font ${fr(x, 4)} A, en mA ?`, "mA", x * 1000, `1 A = 1 000 mA : ${fr(x, 4)} × 1 000 = ${fr(x * 1000)} mA.`);
    } },
    { id: "un-kv", palier: 1, make: ({ pick }) => {
      const x = pick([20, 63, 0.4]);
      return numq(`Une ligne électrique est à ${fr(x)} kV. Combien cela fait-il en volts ?`, "V", x * 1000, `Kilo veut dire mille : ${fr(x)} × 1 000 = ${fr(x * 1000, 0)} V.`);
    } },
    { id: "un-mv", palier: 1, make: ({ pick }) => {
      const x = pick([0.3, 0.045, 1.5]);
      return numq(`Un voltmètre lit ${fr(x, 3)} V. Écris cette tension en millivolts.`, "mV", x * 1000, `1 V = 1 000 mV : on décale la virgule de trois rangs vers la droite, ${fr(x * 1000)} mV.`);
    } },
    { id: "un-a", palier: 1, make: ({ pick }) => {
      const x = pick([300, 25, 1500]);
      return numq(`L'ampoule fait passer ${fr(x, 0)} mA. Combien cela fait-il en ampères ?`, "A", x / 1000, `1 mA = 0,001 A : on décale la virgule de trois rangs vers la gauche, ${fr(x / 1000, 3)} A.`);
    } },
    { id: "un-uv", palier: 2, make: ({ pick }) => {
      const x = pick([0.00035, 0.0012, 0.000047]);
      return numq(`L'antenne du club fournit ${fr(x, 6)} V. En µV ?`, "µV", x * 1e6, `1 V = 1 000 000 µV : ${fr(x * 1e6)} µV.`);
    } },
    { id: "un-ua", palier: 2, make: ({ pick }) => {
      const x = pick([150, 2500, 40]);
      return numq(`En veille, la radio fait passer ${fr(x, 0)} µA. Combien cela fait-il en milliampères ?`, "mA", x / 1000, `Micro est mille fois plus petit que milli : ${fr(x, 0)} µA = ${fr(x / 1000, 3)} mA.`);
    } },
    { id: "un-comp", palier: 2, make: (c) => {
      const [good, ...wrong] = c.pick([["0,5 A", "50 mA", "5 000 µA", "0,05 A"], ["2 A", "200 mA", "20 000 µA", "0,02 A"], ["0,3 A", "30 mA", "300 µA", "0,03 A"]] as const);
      return choice(c, "Quatre ampèremètres, quatre lectures. Laquelle est le plus grand courant ?", good, [...wrong], "Ramène tout à la même unité, par exemple en milliampères, puis compare les nombres.");
    } },
    { id: "un-pile", palier: 2, make: (c) => {
      const u = c.pick([9, 4.5, 12]);
      return choice(c, `Au dos d'un appareil, l'étiquette indique ${fr(u)} V. Quelle pile lui convient ?`, `Une pile de ${fr(u)} V`, ["Une pile de 1,5 V : plus petite, donc sans danger", `Une pile de ${fr(u * 2)} V : il marchera mieux`, "N'importe laquelle : seule la taille compte"], "La tension de la pile doit être celle prévue pour l'appareil : trop faible, il ne marche pas ; trop forte, il peut être détruit.");
    } },
    { id: "un-point", palier: 3, make: (c) => choice(c, "Sur un schéma, « le point A est à 5 V » veut dire :", "A est à 5 V au-dessus de la masse", ["Il passe 5 A au point A", "A est relié à la borne − de la pile", "5 charges passent en A chaque seconde"], "Une tension se mesure toujours entre deux points ; sans autre précision, le second est la masse.") },
    { id: "un-meme-i", palier: 3, make: ({ pick }) => {
      const i = pick([300, 250, 120]);
      return avec({ t: "boucle", u: "9 V", charge: "lampe", on: true, sw: "ferme", app: "a", q: `A lit ${i} mA` },
        numq(`L'ampèremètre, placé avant l'ampoule, lit ${i} mA. On le déplace après l'ampoule, sur le fil de retour. Que lit-il alors, en ampères ?`, "A", i / 1000, `Le courant est le même tout le long d'une boucle : ${i} mA, soit ${fr(i / 1000, 3)} A. L'ampoule ne « consomme » pas de charges.`));
    } },
    { id: "un-ordre", palier: 3, make: (c) => choice(c, "Ton calcul annonce 250 A pour l'ampoule d'une lampe de poche. Que faut-il en penser ?", "C'est mille fois trop : il s'agit sûrement de 250 mA", ["C'est normal pour une ampoule", "Il faut changer de pile", "L'ampoule est en court-circuit"], "Une lampe de poche fait passer quelques dixièmes d'ampère. Vérifier l'ordre de grandeur rattrape une erreur de préfixe.") },
  ],
  // Section 1 du niveau 1 : lire un schéma (leçons 1B à 1F), chaque question sur un schéma dessiné.
  schemas: [
    { id: "sc-croise", palier: 1, make: (c) => choice(c, "Deux fils se croisent sur le schéma, sans point au croisement. Ils sont :", "Isolés l'un de l'autre", ["Reliés", "Reliés seulement si le trait est épais", "En court-circuit"], "Sans point, les fils se croisent sans contact. Une connexion se marque toujours d'un point.") },
    { id: "sc-noeud", palier: 1, make: (c) => choice(c, "Sur un schéma, trois fils se rejoignent en un gros point noir. Que dit ce point ?", "Les trois fils sont reliés : ils forment un seul nœud", ["Les fils se croisent sans se toucher", "Il y a une pièce cachée à cet endroit", "Le courant s'arrête là"], "Un gros point marque une liaison. Tous les fils qui s'y rejoignent forment un seul et même point électrique : un nœud.") },
    { id: "sc-masse", palier: 1, make: (c) => choice(c, "Le petit symbole en râteau en bas du schéma, c'est :", "La masse, référence des 0 V", ["Une antenne", "Un interrupteur", "La borne + de la pile"], "La masse est la référence commune : les tensions du schéma se lisent par rapport à elle.") },
    { id: "sc-ouvert", palier: 1, make: (c) => avec({ t: "boucle", u: "9 V", charge: "lampe", sw: "ouvert" },
      choice(c, "Lis ce schéma : l'interrupteur K est dessiné ouvert. L'ampoule est :", "Éteinte : la boucle est coupée", ["Allumée faiblement", "Allumée normalement", "En court-circuit"], "Une boucle ouverte en un seul point ne laisse passer aucun courant.")) },
    { id: "sc-symbole", palier: 1, make: (c) => avec({ t: "boucle", u: "9 V", charge: "lampe", on: true, sw: "ferme" },
      choice(c, "Sur ce schéma, quel symbole est la pile ?", "Le trait long et le trait court, à gauche", ["Le cercle barré d'une croix", "Le petit pont marqué K", "Le fil du bas"], "La pile se dessine avec un trait long (la borne +) et un trait court (la borne −). Le cercle barré est l'ampoule, K l'interrupteur.")) },
    { id: "sc-sens", palier: 2, make: (c) => choice(c, "Hors de la pile, le courant conventionnel circule :", "De la borne + vers la borne −", ["De la borne − vers la borne +", "Dans les deux sens à la fois", "Seulement dans la masse"], "Par convention, le courant sort du + et revient au −. Les électrons vont en sens inverse, mais les schémas suivent la convention.") },
    { id: "sc-vm", palier: 2, make: (c) => {
      const u = c.pick([9, 6, 12]);
      return avec({ t: "boucle", u: `${u} V`, charge: "lampe", on: true, sw: "ferme", app: "v-charge", q: "V = ?" },
        numq("L'interrupteur est fermé, l'ampoule brille. Que lit le voltmètre, en volts ?", "V", u, `Le voltmètre a une pointe sur chaque borne de l'ampoule. Boucle fermée, l'ampoule reçoit toute la tension de la pile : ${u} V.`));
    } },
    { id: "sc-vm-ouvert", palier: 2, make: (c) => {
      const u = c.pick([9, 6, 12]);
      return avec({ t: "boucle", u: `${u} V`, charge: "lampe", sw: "ouvert", app: "v-charge", q: "V = ?" },
        choice(c, "L'interrupteur est ouvert. Que lit le voltmètre posé sur l'ampoule ?", "0 V", [`${u} V`, `${fr(u / 2)} V`, "Une valeur négative"], "Boucle ouverte : aucun courant, l'ampoule ne reçoit rien. Le voltmètre lit 0 V."));
    } },
    { id: "sc-am", palier: 2, make: (c) => avec({ t: "boucle", u: "9 V", charge: "lampe", on: true, sw: "ferme", app: "a" },
      choice(c, "Sur ce schéma, que mesure l'appareil marqué A ?", "Le courant qui traverse l'ampoule", ["La tension de la pile", "La tension de l'ampoule", "Rien : il coupe la boucle"], "L'ampèremètre est dans la boucle : tout le courant de l'ampoule le traverse.")) },
    { id: "sc-plan", palier: 3, make: (c) => choice(c, "Deux composants dessinés côte à côte sur le schéma doivent-ils l'être sur la plaque d'essai ?", "Non, seules les liaisons comptent", ["Oui, toujours", "Oui, sinon le circuit change de fonction", "Seulement s'ils sont dans le même nœud"], "Un schéma dit QUI est relié à QUI, pas OÙ poser les pièces. Le plan de câblage, c'est autre chose.") },
    { id: "sc-zero", palier: 3, make: ({ pick }) => {
      const u = pick([5, 9, 12]);
      return numq(`Un fil relie la borne + (${u} V) à un point A, puis un voltmètre mesure entre A et la masse. Il affiche, en V ?`, "V", u, `Un fil (supposé parfait) ne fait chuter aucune tension : A est au même potentiel que le +, soit ${u} V.`);
    } },
    { id: "sc-court", palier: 3, make: (c) => avec({ t: "boucle", u: "9 V", charge: "lampe", sw: "ferme", app: "a-court" },
      choice(c, "Un débutant a posé l'ampèremètre sur les deux bornes de l'ampoule, comme un voltmètre. Que se passe-t-il ?", "Un court-circuit : le courant passe par l'appareil au lieu de l'ampoule", ["Il lit le courant de l'ampoule", "Il lit 0 A", "L'ampoule brille plus fort"], "Un ampèremètre laisse passer le courant comme un fil. Posé sur les bornes de l'ampoule, il offre un raccourci : court-circuit.")) },
    { id: "sc-vpile", palier: 3, make: (c) => {
      const u = c.pick([9, 4.5, 12]);
      return avec({ t: "boucle", u: `${fr(u)} V`, charge: "lampe", sw: "ouvert", app: "v-pile", q: "V = ?" },
        numq("L'interrupteur est ouvert, l'ampoule est éteinte. Que lit le voltmètre posé sur la pile, en volts ?", "V", u, `La tension existe entre les bornes de la pile même si rien ne circule : ${fr(u)} V.`));
    } },
  ],
  magnetisme: [
    { id: "ma-energie", palier: 1, make: ({ pick }) => {
      const l = pick([10, 20, 50]), i = pick([1, 2]);
      return avec({ t: "relais", u: "", sw: "ferme", nom: `${l} mH`, i: `${i} A`, q: "E = ?" }, numq(`Bobine de ${l} mH traversée par ${i} A. Énergie stockée, en mJ ?`, "mJ", 0.5 * l * i * i, `E = ½ L I² = 0,5 × ${fr(l / 1000, 3)} × ${i}² = ${fr(0.5 * l * i * i)} mJ.`));
    } },
    { id: "ma-continu", palier: 1, make: (c) => choice(c, "Pourquoi un transformateur ne transmet-il rien en continu ?", "Il faut un flux qui varie pour induire une tension", ["Le continu brûle le primaire tout de suite", "Le fer bloque le courant continu", "Il transmet, mais à l'envers"], "Le secondaire voit V = N dΦ/dt : flux constant, aucune tension induite.") },
    { id: "ma-saut", palier: 1, make: (c) => avec({ t: "relais", u: "9 V", sw: "ferme", nom: "bobine" }, choice(c, "Dans une bobine, qu'est-ce qui ne peut pas changer d'un coup ?", "Le courant", ["La tension", "La résistance du fil", "Rien, tout peut sauter"], "V = L dI/dt : un saut de courant demanderait une tension infinie. C'est le cousin du condensateur, dont la tension ne saute pas.")) },
    { id: "ma-boost", palier: 2, make: ({ pick }) => {
      const vin = pick([3, 5, 6]), d = pick([0.5, 0.25, 0.75]);
      return numq(`Élévateur (boost) idéal : ${vin} V en entrée, rapport cyclique ${fr(d * 100)} %. Tension de sortie, en V ?`, "V", vin / (1 - d), `Vout = Vin / (1 − D) = ${vin} / ${fr(1 - d)} = ${fr(vin / (1 - d))} V. La bobine relâche son énergie par-dessus l'entrée.`);
    } },
    { id: "ma-z", palier: 2, make: ({ pick }) => {
      const z = pick([4, 8, 16]), n = pick([5, 10, 20]);
      return avec({ t: "transfo", u1: "Z = ?", u2: `${n} : 1`, charge: `${z} Ω` }, numq(`Transformateur abaisseur ${n}:1 qui alimente un haut-parleur de ${z} Ω. Impédance vue au primaire, en Ω ?`, "Ω", z * n * n, `L'impédance se ramène au primaire multipliée par n² : ${z} × ${n}² = ${z * n * n} Ω.`));
    } },
    { id: "ma-didt", palier: 2, make: ({ pick }) => {
      const u = pick([5, 12, 24]), l = pick([10, 50, 100]);
      return avec({ t: "relais", u: `${u} V`, sw: "ferme", nom: `${l} mH`, i: "? A/s" }, numq(`On applique ${u} V sur une bobine parfaite de ${l} mH. De combien le courant monte-t-il chaque seconde, en A/s ?`, "A/s", u / (l / 1000), `dI/dt = V / L = ${u} / ${fr(l / 1000, 3)} = ${fr(u / (l / 1000))} A/s.`));
    } },
    { id: "ma-d", palier: 3, make: ({ pick }) => {
      const [vin, vout] = pick([[5, 12], [3, 5], [12, 48]] as const);
      return numq(`Élévateur idéal de ${vin} V vers ${vout} V. Rapport cyclique, en % ?`, "%", (1 - vin / vout) * 100, `D = 1 − Vin / Vout = 1 − ${vin}/${vout} = ${fr((1 - vin / vout) * 100)} %.`);
    } },
    { id: "ma-rendement", palier: 3, make: ({ pick }) => {
      const u = pick([12, 24]), i = pick([1, 2]), r = pick([0.8, 0.9]);
      return avec({ t: "transfo", u1: "230 V", u2: `${u} V`, charge: `${i} A`, q: `rendement ${fr(r * 100)} %` }, numq(`Le secondaire d'un transformateur fournit ${u} V sous ${i} A, rendement ${fr(r * 100)} %. Puissance prise au secteur, en W ?`, "W", (u * i) / r, `P1 = P2 / η = ${u * i} / ${fr(r)} = ${fr((u * i) / r)} W. La différence chauffe le fer et le cuivre.`));
    } },
    { id: "ma-ferrite", palier: 3, make: (c) => choice(c, "On glisse un bâtonnet de ferrite dans ta bobine d'antenne. L'inductance :", "Augmente fortement", ["Diminue", "Ne change pas", "Devient nulle"], "La ferrite canalise le flux (perméabilité élevée) : même nombre de spires, bien plus d'inductance. C'est le cadre ferrite des radios AM.") },
  ],
  decibels: [
    { id: "db-cc", palier: 1, make: ({ pick }) => {
      const a = pick([1, 2.5, 5]);
      return avec({ t: "onde", forme: "sinus", crete: `${fr(a)} V`, cc: "?" }, numq(`Un sinus fait ${fr(a)} V crête. Combien crête à crête ?`, "V", 2 * a, `Crête à crête = 2 × crête = ${fr(2 * a)} V.`));
    } },
    { id: "db-eff", palier: 1, make: ({ pick }) => {
      const a = pick([10, 14.1, 325]);
      return avec({ t: "onde", forme: "sinus", crete: `${fr(a)} V`, q: "Ueff = ?" }, numq(`Un sinus fait ${fr(a)} V crête. Valeur efficace ?`, "V", a / Math.SQRT2, `Ueff = Ucrête / √2 = ${fr(a / Math.SQRT2)} V.`));
    } },
    { id: "db-x10", palier: 1, make: ({ pick }) => {
      const k = pick([10, 100, 1000]);
      return avec({ t: "blocs", entree: "Ue", blocs: [`× ${k}`], sortie: "Us", q: "Gain en dB ?" }, numq(`Une tension multipliée par ${k}, en dB ?`, "dB", 20 * Math.log10(k), `20 × log(${k}) = ${fr(20 * Math.log10(k))} dB.`));
    } },
    { id: "db-moitie", palier: 2, make: (c) => choice(c, "Une tension divisée par deux, c'est :", "−6 dB", ["−3 dB", "−2 dB", "−10 dB"], "20 × log(0,5) ≈ −6 dB. −3 dB, c'est une puissance divisée par deux (tension × 0,707).") },
    { id: "db-ratio", palier: 2, make: ({ pick }) => {
      const db = pick([-20, -40, 20]);
      return numq(`Un gain de ${db} dB, c'est quel rapport de tensions ?`, "", 10 ** (db / 20), `10^(${db} / 20) = ${fr(10 ** (db / 20), 4)}.`);
    } },
    { id: "db-chaine", palier: 2, make: ({ pick }) => {
      const a = pick([20, 26, 40]), b = pick([-6, -14]);
      return avec({ t: "blocs", entree: "Ue", blocs: [`${a} dB`, `${b} dB`], sortie: "Us", q: "Gain total ?" }, numq(`Un ampli de ${a} dB suivi d'un atténuateur de ${b} dB. Gain total, en dB ?`, "dB", a + b, `Les dB s'additionnent : ${a} + (${b}) = ${a + b} dB.`));
    } },
    { id: "db-dbv", palier: 3, make: ({ pick }) => {
      const u = pick([2, 5, 10]);
      return numq(`Un signal de ${fr(u)} V eff., en dBV (0 dBV = 1 V eff.) ?`, "dBV", 20 * Math.log10(u), `20 × log(${fr(u)} / 1) = ${fr(20 * Math.log10(u))} dBV.`);
    } },
    { id: "db-carre", palier: 3, make: ({ pick }) => {
      const a = pick([5, 3.3, 12]);
      return avec({ t: "onde", forme: "carre", crete: `${fr(a)} V`, q: "Ueff = ?" }, numq(`Un carré de ± ${fr(a)} V : valeur efficace ?`, "V", a, `Un carré symétrique vaut toujours ± ${fr(a)} V : sa valeur efficace est ${fr(a)} V (pas de √2 ici).`));
    } },
    { id: "db-att", palier: 3, make: ({ pick }) => {
      const db = pick([-20, -14, -6]);
      const g = 10 ** (db / 20);
      return avec({ t: "diviseur", u: "Ue", r1: "R1 = ?", r2: "1 kΩ", vs: `${db} dB` }, numq(`Atténuateur à ${db} dB avec R2 = 1 kΩ en bas. Que vaut R1 en haut, en kΩ ?`, "kΩ", (1 - g) / g, `R2 / (R1 + R2) = ${fr(g, 3)}, donc R1 = R2 × (1 − g) / g = ${fr((1 - g) / g)} kΩ.`));
    } },
  ],
  condos: [
    { id: "un-nf", palier: 3, make: ({ pick }) => {
      const x = pick([0.000000047, 0.0000022, 0.00000000033]);
      return numq(`Un condensateur vaut ${x.toExponential(1).replace(".", ",")} F. En nF ?`, "nF", x * 1e9, `1 F = 10⁹ nF : ${fr(x * 1e9)} nF.`);
    } },
    { id: "co-q", palier: 1, make: ({ pick }) => {
      const c = pick([1, 10, 100]), u = pick([5, 9, 12]);
      return avec({ t: "condos", mode: "seul", u: `${u} V`, c: [`${c} µF`], q: "Q = ?" }, numq(`Condensateur de ${c} µF chargé sous ${u} V. Charge stockée, en µC ?`, "µC", c * u, `Q = C × U = ${c} µF × ${u} V = ${c * u} µC.`));
    } },
    { id: "co-par", palier: 1, make: ({ pick }) => {
      const a = pick([10, 47, 100]), b = pick([22, 100, 220]);
      return avec({ t: "condos", mode: "parallele", c: [`${a} nF`, `${b} nF`], q: "C totale = ?" }, numq(`${a} nF et ${b} nF en parallèle. Capacité totale, en nF ?`, "nF", a + b, `En parallèle, les capacités s'ajoutent : ${a + b} nF.`));
    } },
    { id: "co-ser", palier: 1, make: ({ pick }) => {
      const a = pick([100, 220, 470]);
      return avec({ t: "condos", mode: "serie", c: [`${a} nF`, `${a} nF`], q: "C équivalente = ?" }, numq(`Deux condensateurs de ${a} nF en série. Capacité équivalente, en nF ?`, "nF", a / 2, `En série, c'est l'inverse des résistances : C = C1 × C2 / (C1 + C2) = ${fr(a / 2)} nF.`));
    } },
    { id: "co-idt", palier: 2, make: ({ pick }) => {
      const c = pick([1, 10, 100]), dv = pick([1, 5, 10]), dt = pick([1, 10]);
      return numq(`Pour faire monter un ${c} µF de ${dv} V en ${dt} ms, quel courant constant, en mA ?`, "mA", (c * dv) / dt, `I = C dV/dt = ${c} µF × ${dv} V / ${dt} ms = ${fr((c * dv) / dt)} mA.`);
    } },
    { id: "co-w", palier: 2, make: ({ pick }) => {
      const c = pick([100, 1000, 4700]), u = pick([5, 12, 25]);
      return avec({ t: "condos", mode: "seul", u: `${u} V`, c: [`${c} µF`], q: "E = ?" }, numq(`Énergie stockée dans ${c} µF sous ${u} V, en mJ ?`, "mJ", 0.5 * c * 1e-6 * u * u * 1000, `E = ½ C U² = 0,5 × ${c} µF × ${u}² = ${fr(0.5 * c * 1e-6 * u * u * 1000)} mJ.`));
    } },
    { id: "co-50", palier: 2, make: ({ pick }) => {
      const r = pick([10, 15, 47]), c = pick([1, 10]);
      return avec({ t: "cellule", src: "carre", serie: ["r", `${r} kΩ`], shunt: ["c", `${c} nF`], vs: "50 %" }, numq(`Un RC de ${r} kΩ et ${c} nF atteint 50 % au bout de 0,7 RC. En µs ?`, "µs", 0.693 * r * c, `0,7 × ${r} kΩ × ${c} nF = ${fr(0.693 * r * c)} µs.`));
    } },
    { id: "co-deriv", palier: 3, make: (c) => avec({ t: "cellule", src: "carre", serie: ["c", "C"], shunt: ["r", "R"], vs: "sortie" }, choice(c, "Un créneau entre dans un RC dont τ est très court devant la période, sortie sur R. On voit :", "Des pics à chaque front : c'est un dérivateur", ["Un triangle : c'est un intégrateur", "Le même créneau, à peine arrondi", "Rien du tout"], "Sortie sur R et τ court : le condensateur se recharge vite, il ne reste qu'un pic à chaque variation.")) },
    { id: "co-integ", palier: 3, make: (c) => avec({ t: "cellule", src: "carre", serie: ["r", "R"], shunt: ["c", "C"], vs: "sortie" }, choice(c, "Un créneau entre dans un RC dont τ est très long devant la période, sortie sur C. On voit :", "Un petit triangle : c'est un intégrateur", ["Des pics : c'est un dérivateur", "Le créneau intact", "Une tension continue à la crête"], "τ long : le condensateur se charge presque à courant constant, sa tension monte et descend en rampes.")) },
    { id: "co-90", palier: 3, make: ({ pick }) => {
      const t = pick([1, 2.2, 10]);
      return numq(`Un RC de τ = ${fr(t)} ms. Combien de temps pour passer de 10 % à 90 % (temps de montée), en ms ?`, "ms", 2.2 * t, `Temps de montée = 2,2 × τ = ${fr(2.2 * t)} ms.`);
    } },
  ],
  impedance: [
    { id: "im-xc", palier: 1, make: ({ pick }) => {
      const c = pick([0.1, 1, 10]), f = pick([50, 1000]);
      const x = 1 / (2 * Math.PI * f * c * 1e-6);
      return avec({ t: "cellule", src: "ac", u: `${f} Hz`, serie: ["r", "R"], shunt: ["c", `${fr(c)} µF`], q: "XC = ?" }, numq(`Réactance d'un condensateur de ${fr(c)} µF à ${f} Hz, en Ω ?`, "Ω", x, `XC = 1 / (2π f C) = ${fr(x)} Ω.`));
    } },
    { id: "im-fc", palier: 1, make: ({ pick }) => {
      const r = pick([1, 10]), c = pick([10, 100]);
      const f = 1 / (2 * Math.PI * r * 1000 * c * 1e-9);
      return avec({ t: "cellule", src: "ac", serie: ["r", `${r} kΩ`], shunt: ["c", `${c} nF`], vs: "Vs", q: "fc = ?" }, numq(`Passe-bas RC de ${r} kΩ et ${c} nF. Fréquence de coupure, en Hz ?`, "Hz", f, `fc = 1 / (2π R C) = ${fr(f)} Hz.`));
    } },
    { id: "im-3db", palier: 1, make: (c) => avec({ t: "cellule", src: "ac", serie: ["r", "R"], shunt: ["c", "C"], vs: "Vs = ?", q: "à la coupure" }, choice(c, "À la fréquence de coupure d'un filtre RC, la tension de sortie vaut :", "70,7 % de l'entrée (−3 dB)", ["50 % de l'entrée", "100 % de l'entrée", "10 % de l'entrée"], "1 / √2 ≈ 0,707 : la puissance est divisée par deux, d'où −3 dB.")) },
    { id: "im-mod", palier: 2, make: ({ pick }) => {
      const r = pick([30, 60, 50]), x = pick([40, 80, 50]);
      return numq(`Impédance Z = ${r} + ${x}j Ω. Module |Z|, en Ω ?`, "Ω", Math.hypot(r, x), `|Z| = √(${r}² + ${x}²) = ${fr(Math.hypot(r, x))} Ω.`);
    } },
    { id: "im-pente", palier: 2, make: (c) => avec({ t: "cellule", src: "ac", serie: ["r", "R"], shunt: ["c", "C"], vs: "Vs" }, choice(c, "Au-dessus de sa coupure, un passe-bas RC simple tombe de :", "6 dB par octave (20 dB par décade)", ["3 dB par octave", "12 dB par octave", "40 dB par décade"], "Un pôle : la sortie est divisée par deux à chaque doublement de fréquence.")) },
    { id: "im-c-liaison", palier: 2, make: ({ pick }) => {
      const f = pick([5, 20, 50]), r = pick([10, 100]);
      const cc = 1 / (2 * Math.PI * f * r * 1000) * 1e9;
      return avec({ t: "cellule", src: "ac", serie: ["c", "C = ?"], shunt: ["r", `${r} kΩ`], vs: "Vs", q: `coude à ${f} Hz` }, numq(`Liaison vers une entrée de ${r} kΩ, coude visé à ${f} Hz. Capacité, en nF ?`, "nF", cc, `C = 1 / (2π f R) = ${fr(cc)} nF.`));
    } },
    { id: "im-pmoy", palier: 3, make: (c) => choice(c, "Une bobine idéale branchée sur le secteur consomme en moyenne :", "Rien : elle rend l'énergie qu'elle reçoit", ["U × I", "U² / XL", "La moitié de U × I"], "Courant et tension sont déphasés de 90° : cos φ = 0, puissance moyenne nulle.") },
    { id: "im-phase", palier: 3, make: (c) => avec({ t: "cellule", src: "ac", serie: ["r", "R"], shunt: ["c", "C"], vs: "Vs", q: "à la coupure" }, choice(c, "À la coupure d'un passe-bas RC, la sortie est déphasée de :", "−45°", ["−90°", "0°", "−180°"], "À fc, XC = R : la phase vaut arctan(1) = 45°, en retard.")) },
    { id: "im-cosphi", palier: 3, make: ({ pick }) => {
      const r = pick([100, 200]), x = pick([100, 200]);
      const z = Math.hypot(r, x), u = 230, i = u / z;
      return numq(`R = ${r} Ω en série avec XC = ${x} Ω, sur 230 V eff. Puissance moyenne, en W ?`, "W", i * i * r, `I = 230 / ${fr(z)} = ${fr(i, 3)} A ; seule R consomme : P = R I² = ${fr(i * i * r)} W.`);
    } },
  ],
  accord: [
    { id: "ac-f0", palier: 1, make: ({ pick }) => {
      const l = pick([10, 1]), c = pick([22, 6.8, 100]);
      const f = 1 / (2 * Math.PI * Math.sqrt(l * 1e-3 * c * 1e-9));
      return avec({ t: "lc", l: `${l} mH`, c: `${fr(c)} nF`, q: "f0 = ?" }, numq(`Bobine de ${l} mH, condensateur de ${fr(c)} nF. Fréquence de résonance, en kHz ?`, "kHz", f / 1000, `f0 = 1 / (2π √(L C)) = ${fr(f / 1000)} kHz.`));
    } },
    { id: "ac-c", palier: 1, make: ({ pick }) => {
      const f = pick([10.7, 19.3, 100]), l = pick([10, 1]);
      const c = 1 / ((2 * Math.PI * f * 1000) ** 2 * l * 1e-3) * 1e9;
      return avec({ t: "lc", l: `${l} mH`, c: "C = ?", q: `${fr(f)} kHz` }, numq(`Pour accorder ${l} mH sur ${fr(f)} kHz, quel condensateur, en nF ?`, "nF", c, `C = 1 / ((2π f)² L) = ${fr(c)} nF.`));
    } },
    { id: "ac-bouchon", palier: 1, make: (c) => avec({ t: "lc", l: "L", c: "C" }, choice(c, "À sa résonance, un LC parallèle (circuit bouchon) présente :", "Une impédance très grande", ["Une impédance nulle", "Une impédance de 50 Ω", "Une impédance négative"], "Les courants dans L et C se compensent : vu de l'extérieur, presque rien ne passe, l'impédance est maximale.")) },
    { id: "ac-bp", palier: 2, make: ({ pick }) => {
      const f = pick([1000, 10700, 455]), q = pick([10, 50]);
      return numq(`Circuit accordé sur ${fr(f)} kHz, Q = ${q}. Bande passante, en kHz ?`, "kHz", f / q, `B = f0 / Q = ${fr(f / q)} kHz.`);
    } },
    { id: "ac-q", palier: 2, make: ({ pick }) => {
      const r = pick([10, 47]), l = pick([10]), c = pick([22]);
      const q = r * 1000 / Math.sqrt(l * 1e-3 / (c * 1e-9));
      return avec({ t: "lc", l: `${l} mH`, c: `${c} nF`, r: `${r} kΩ`, q: "Q = ?" }, numq(`LC parallèle de ${l} mH et ${c} nF, chargé par ${r} kΩ. Q = R / √(L/C) ?`, "", q, `√(L/C) = ${fr(Math.sqrt(l * 1e-3 / (c * 1e-9)))} Ω ; Q = ${r} kΩ / ${fr(Math.sqrt(l * 1e-3 / (c * 1e-9)))} = ${fr(q)}.`));
    } },
    { id: "ac-x4", palier: 2, make: (c) => choice(c, "Pour diviser par deux la fréquence d'accord, il faut multiplier C par :", "4", ["2", "√2", "8"], "f0 varie comme 1 / √C : diviser f par 2 demande 4 fois plus de capacité.") },
    { id: "ac-trop", palier: 3, make: (c) => choice(c, "Un accord trop sélectif (Q énorme) sur une station AM :", "Coupe les bandes latérales : le son devient sourd", ["Améliore toujours le son", "Laisse passer toutes les stations", "Supprime la porteuse"], "La modulation occupe ± la fréquence du son autour de la porteuse : la bande passante doit la contenir.") },
    { id: "ac-bande", palier: 3, make: ({ pick }) => {
      const r = pick([4, 9]);
      return numq(`Un condensateur variable couvre un rapport de capacité de ${r}. Quel rapport de fréquences couvre l'accord ?`, "", Math.sqrt(r), `f varie comme 1 / √C : rapport √${r} = ${fr(Math.sqrt(r))}.`);
    } },
    { id: "ac-rant", palier: 3, make: (c) => avec({ t: "lc", l: "L", c: "C", r: "R antenne" }, choice(c, "L'autre station passe encore dans ta radio. Le meilleur geste :", "Augmenter la résistance d'antenne pour affiner le pic", ["Diminuer la résistance d'antenne", "Retirer le condensateur d'accord", "Mettre une deuxième diode"], "Une antenne qui charge peu le circuit garde un Q élevé : le pic est plus fin, l'autre station est rejetée.")) },
  ],
  bobine: [
    { id: "bo-tau", palier: 1, make: ({ pick }) => {
      const l = pick([10, 47, 100]), r = pick([10, 47, 100]);
      return avec({ t: "cellule", src: "pile", serie: ["l", `${l} mH`], shunt: ["r", `${r} Ω`], q: "τ = L / R = ?" }, numq(`Bobine de ${l} mH en série avec ${r} Ω. Constante de temps L/R, en ms ?`, "ms", l / r, `τ = L / R = ${fr(l / 1000, 3)} / ${r} = ${fr(l / r)} ms.`));
    } },
    { id: "bo-xl", palier: 1, make: ({ pick }) => {
      const l = pick([1, 10, 100]), f = pick([50, 1000, 10000]);
      const x = 2 * Math.PI * f * l / 1000;
      return avec({ t: "cellule", src: "ac", u: `${f} Hz`, serie: ["l", `${l} mH`], shunt: ["r", "R"], q: "XL = ?" }, numq(`Réactance d'une bobine de ${l} mH à ${f} Hz ?`, "Ω", x, `XL = 2π f L = 6,28 × ${f} × ${fr(l / 1000, 3)} = ${fr(x)} Ω.`));
    } },
    { id: "bo-n2", palier: 1, make: ({ pick }) => {
      const u2 = pick([6, 9, 12, 24]);
      return avec({ t: "transfo", u1: "230 V", u2: `${u2} V`, q: "n2 / n1 = ?" }, numq(`Transformateur 230 V vers ${u2} V. Rapport de transformation n2/n1 ?`, "", u2 / 230, `m = U2 / U1 = ${u2} / 230 = ${fr(u2 / 230, 3)}.`));
    } },
    { id: "bo-i1", palier: 2, make: ({ pick }) => {
      const u2 = pick([12, 24]), i2 = pick([1, 2, 5]);
      const i1 = (u2 * i2) / 230;
      return avec({ t: "transfo", u1: "230 V", u2: `${u2} V`, charge: `${i2} A`, q: "I1 = ?" }, numq(`Transformateur parfait 230 V / ${u2} V, le secondaire débite ${i2} A. Courant au primaire, en mA ?`, "mA", i1 * 1000, `La puissance se conserve : I1 = U2 × I2 / U1 = ${u2} × ${i2} / 230 = ${fr(i1 * 1000)} mA.`));
    } },
    { id: "bo-coupure", palier: 2, make: (c) => avec({ t: "relais", u: "12 V", sw: "ouvert", nom: "relais" }, choice(c, "On ouvre brusquement l'interrupteur qui alimente une bobine de relais. Que se passe-t-il ?", "Une surtension de plusieurs centaines de volts aux bornes du contact", ["Rien, le courant s'arrête net", "La bobine se décharge comme un condensateur, en douceur", "La tension s'inverse à −12 V exactement"], "Une bobine s'oppose à toute variation brusque du courant : V = L dI/dt devient énorme. D'où la diode de roue libre.")) },
    { id: "bo-wheeler", palier: 2, make: ({ pick }) => {
      const d = pick([2, 3]), n = pick([50, 80, 100]), l = pick([4, 5]);
      const L = (0.395 * d * d * n * n) / (18 * d + 40 * l);
      return numq(`Bobine à air : diamètre ${d} cm, longueur ${l} cm, ${n} spires. Inductance par la formule de Wheeler, en µH ? (L = 0,395 d² n² / (18 d + 40 l), cm)`, "µH", L, `L = 0,395 × ${d}² × ${n}² / (18 × ${d} + 40 × ${l}) = ${fr(L)} µH.`);
    } },
    { id: "bo-spires", palier: 3, make: ({ pick }) => {
      const n1 = pick([100, 150]), facteur = pick([2, 3]);
      return numq(`Ta bobine d'antenne a ${n1} spires. Combien de spires pour multiplier son inductance par ${facteur} (même forme) ?`, "spires", n1 * Math.sqrt(facteur), `L varie comme n² : n = ${n1} × √${facteur} = ${fr(n1 * Math.sqrt(facteur))} spires.`);
    } },
    { id: "bo-buck", palier: 3, make: ({ pick }) => {
      const vin = pick([9, 12, 24]), vout = pick([3.3, 5]);
      return numq(`Convertisseur abaisseur (buck) idéal de ${vin} V vers ${fr(vout)} V. Rapport cyclique, en % ?`, "%", (100 * vout) / vin, `D = Vout / Vin = ${fr(vout)} / ${vin} = ${fr((100 * vout) / vin)} %.`);
    } },
    { id: "bo-diode", palier: 3, make: ({ pick }) => {
      const i = pick([50, 100, 200]);
      return avec({ t: "relais", u: "12 V", sw: "ouvert", nom: "relais", diode: true, q: `${i} mA avant la coupure` }, numq(`Relais 12 V, bobine traversée par ${i} mA, avec une diode de roue libre. Juste après la coupure, quel courant passe dans la diode, en mA ?`, "mA", i, `Le courant de la bobine ne peut pas changer instantanément : il continue dans la diode, ${i} mA, puis décroît.`));
    } },
  ],
  passifs: [
    { id: "pa-relais", palier: 1, make: ({ pick }) => {
      const v = pick([5, 12, 24]), r = pick([70, 120, 400]);
      return avec({ t: "relais", u: `${v} V`, nom: `${r} Ω`, sw: "ferme", i: "I = ?" }, numq(`Bobine de relais ${v} V de ${r} Ω. Courant de commande, en mA ?`, "mA", (1000 * v) / r, `I = U / R = ${v} / ${r} = ${fr((1000 * v) / r)} mA.`));
    } },
    { id: "pa-logique", palier: 1, make: (c) => {
      const [q, good, why] = c.pick([
        ["Deux interrupteurs en série commandent une lampe. Elle s'allume si :", "A ET B sont fermés", "en série, le courant doit traverser les deux"],
        ["Deux interrupteurs en parallèle commandent une lampe. Elle s'allume si :", "A OU B est fermé", "en parallèle, un seul chemin suffit"],
      ] as const);
      return avec({ t: "contacts", mode: q.includes("série") ? "serie" : "parallele" }, choice(c, q, good, ["A ET B sont fermés", "A OU B est fermé", "A est fermé et B ouvert", "Jamais"], `${good} : ${why}.`));
    } },
    { id: "pa-led", palier: 1, make: ({ pick }) => {
      const v = pick([5, 9, 12]), i = pick([5, 10]);
      return avec({ t: "led", u: `${v} V`, r: "R = ?", leds: ["1,8 V"], i: `${i} mA` }, numq(`Voyant rouge (1,8 V) sur ${v} V, à ${i} mA. Résistance série, en Ω ?`, "Ω", (v - 1.8) / (i / 1000), `R = (${v} − 1,8) / ${fr(i / 1000, 3)} = ${fr((v - 1.8) / (i / 1000))} Ω.`));
    } },
    { id: "pa-spdt", palier: 2, make: (c) => choice(c, "Pour allumer une lampe depuis deux portes d'une pièce, il faut :", "Deux inverseurs (SPDT) reliés par deux navettes", ["Deux interrupteurs simples en série", "Deux interrupteurs simples en parallèle", "Un relais et une diode"], "C'est le va-et-vient : la lampe s'allume quand les deux inverseurs sont du même côté.") },
    { id: "pa-trim", palier: 2, make: ({ pick }) => {
      const [cible, fixe] = pick([[23.4, 22.6], [10.5, 10], [4.9, 4.75]] as const);
      return numq(`Il te faut ${fr(cible)} kΩ réglables. Tu mets ${fr(fixe)} kΩ à 1 % en série avec un ajustable. Quelle valeur l'ajustable doit-il au moins atteindre, en kΩ ?`, "kΩ", cible - fixe, `${fr(cible)} − ${fr(fixe)} = ${fr(cible - fixe)} kΩ : on prend l'ajustable normalisé au-dessus, qui couvre la plage.`);
    } },
    { id: "pa-pot", palier: 2, make: ({ pick }) => {
      const v = pick([5, 9, 12]), x = pick([0.25, 0.4, 0.75]);
      return avec({ t: "pot", u: `${v} V`, nom: `${fr(x * 100)} %`, vs: "U = ?" }, numq(`Potentiomètre de volume sur ${v} V, curseur aux ${fr(x * 100)} % de la piste (sans charge). Tension au curseur ?`, "V", v * x, `Le curseur prend une part de la piste : ${v} × ${fr(x)} = ${fr(v * x)} V.`));
    } },
    { id: "pa-dore", palier: 3, make: (c) => choice(c, "Ton interrupteur commute un signal de quelques millivolts et devient capricieux. Pourquoi ?", "Ses contacts ont besoin de courant pour se nettoyer : il faut un modèle à contacts dorés", ["Il est sous-dimensionné en courant", "Un signal faible use les contacts", "Il faut un relais statique"], "Pour la « commutation sèche » de faibles signaux, on choisit des contacts dorés.") },
    { id: "pa-majorite", palier: 3, make: (c) => choice(c, "Trois interrupteurs A, B, C. Le voyant doit s'allumer si au moins deux sont fermés. Quel câblage ?", "Trois branches en parallèle : A–B, B–C et A–C, chacune en série", ["A, B et C en série", "A, B et C en parallèle", "A en série avec (B ou C)"], "Chaque paire en série donne un ET, les trois paires en parallèle donnent le OU : c'est la fonction majorité.") },
    { id: "pa-variac", palier: 3, make: (c) => choice(c, "Pourquoi ne faut-il pas toucher la sortie « 0 V » d'un autotransformateur variable ?", "Il n'a qu'un enroulement : sa sortie n'est pas isolée du secteur", ["Elle est trop chaude", "Elle est à 135 V en permanence", "Elle stocke une charge comme un condensateur"], "Un Variac n'isole pas : un point de sa sortie peut être relié à la phase.") },
  ],
  alim: [
    { id: "al-n2", palier: 1, make: ({ pick }) => {
      const n1 = pick([1150, 2300]), u2 = pick([6, 12, 24]);
      return avec({ t: "transfo", u1: "230 V", u2: `${u2} V`, n1: `${n1} spires`, n2: "n2 = ?" }, numq(`Transformateur 230 V vers ${u2} V, ${n1} spires au primaire. Combien de spires au secondaire ?`, "spires", (n1 * u2) / 230, `n2 = n1 × U2 / U1 = ${n1} × ${u2} / 230 = ${fr(n1 * u2 / 230)} spires.`));
    } },
    { id: "al-simple", palier: 2, make: ({ pick }) => {
      const u = pick([6, 9, 12]);
      return avec({ t: "redresseur", u: `${u} V eff.`, c: "C", vs: "U = ?" }, numq(`Secondaire ${u} V efficaces, une seule diode, condensateur. Tension continue à vide ?`, "V", u * Math.SQRT2 - 0.7, `Crête ${fr(u * Math.SQRT2)} V, moins une seule diode (0,7 V) : ${fr(u * Math.SQRT2 - 0.7)} V.`));
    } },
    { id: "al-transfo", palier: 1, make: ({ pick }) => {
      const n1 = pick([1000, 2000]), n2 = pick([52, 104, 120]);
      return avec({ t: "transfo", u1: "230 V", u2: "U2 = ?", n1: `${n1} spires`, n2: `${n2} spires` }, numq(`Transformateur : ${n1} spires au primaire sous 230 V, ${n2} spires au secondaire. Tension au secondaire ?`, "V", (230 * n2) / n1, `U2 = U1 × n2 / n1 = 230 × ${n2} / ${n1} = ${fr(230 * n2 / n1)} V.`));
    } },
    { id: "al-pont", palier: 2, make: ({ pick }) => {
      const u = pick([6, 9, 12, 15]);
      return avec({ t: "redresseur", pont: true, u: `${u} V eff.`, c: "C", vs: "U = ?" }, numq(`Secondaire ${u} V efficaces, pont de diodes, gros condensateur. Tension continue à vide ?`, "V", u * Math.SQRT2 - 1.4, `Crête = ${u} × 1,414 = ${fr(u * Math.SQRT2)} V, moins deux diodes (1,4 V) : ${fr(u * Math.SQRT2 - 1.4)} V.`));
    } },
    { id: "al-ond", palier: 3, make: ({ pick }) => {
      const i = pick([100, 200, 500]), c = pick([1000, 2200, 4700]);
      const du = (i / 1000) / (100 * c * 1e-6);
      return avec({ t: "redresseur", pont: true, u: "50 Hz", c: `${c} µF`, charge: `${i} mA`, vs: "ΔU = ?" }, numq(`Pont de diodes sur le 50 Hz (100 recharges par seconde), ${i} mA consommés, condensateur de ${c} µF. Ondulation ?`, "V", du, `ΔU = I / (f × C) = ${fr(i / 1000, 3)} / (100 × ${fr(c * 1e-6, 6)}) = ${fr(du)} V.`));
    } },
    { id: "al-diode", palier: 3, make: (c) => {
      const [ask, good, why] = c.pick([
        ["Un redresseur à une seule diode garde…", "Une alternance sur deux", "la diode bloque l'alternance négative"],
        ["À quoi sert la diode en inverse sur la bobine d'un relais ?", "Absorber la surtension à la coupure", "la bobine produit une pointe de tension quand on coupe son courant"],
        ["Une zener 5,1 V avec sa résistance sert à…", "Fixer une tension de référence", "en inverse elle maintient sa tension"],
      ] as const);
      return choice(c, ask, good, ["Une alternance sur deux", "Absorber la surtension à la coupure", "Fixer une tension de référence", "Doubler la tension"].filter((x) => x !== good).slice(0, 3), `${good} : ${why}.`);
    } },
  ],
  depannage: [
    { id: "dp-fil", palier: 1, make: (c) => avec({ t: "led", u: "9 V", r: "R", leds: ["éteinte"], q: "9 V mesurés sur un fil" }, choice(c, "LED éteinte, pile à 9 V. On mesure 9 V aux bornes d'un fil de liaison. Diagnostic ?", "Le fil est coupé ou mal enfoncé", ["Le fil est en court-circuit", "La pile est vide", "Tout est normal"], "Un fil sain a 0 V à ses bornes. Toute la tension apparaît aux bornes d'une coupure.")) },
    { id: "dp-ordre", palier: 1, make: (c) => choice(c, "Un montage ne marche pas. Première mesure à faire ?", "La tension d'alimentation, au plus près du montage", ["La valeur de chaque résistance", "Le courant de la LED", "La continuité de tous les fils"], "Sans alimentation, rien d'autre ne compte : on part toujours de la source.") },
    { id: "dp-court", palier: 2, make: (c) => avec({ t: "boucle", u: "0,4 V", charge: "r", nom: "montage", app: "v-pile" }, choice(c, "Pile neuve : sa tension tombe à 0,4 V dès qu'on branche le montage, et un fil chauffe. Diagnostic ?", "Un court-circuit", ["Une LED grillée", "Un fil coupé", "Une résistance trop forte"], "Un court-circuit tire un courant énorme qui écroule la pile. Débranche, puis cherche hors tension.")) },
    { id: "dp-diode", palier: 2, make: (c) => choice(c, "Mode diode : 0,6 V dans un sens, OL dans l'autre. La diode est…", "Saine", ["Coupée", "En court-circuit", "Montée à l'envers"], "C'est le comportement normal : elle conduit dans un sens, bloque dans l'autre.") },
    { id: "dp-pont", palier: 3, make: (c) => avec({ t: "diviseur", u: "12 V", r1: "10 kΩ", r2: "10 kΩ", vs: "12 V mesurés" }, choice(c, "Pont de deux 10 kΩ sur 12 V. On mesure 12 V au point milieu. Cause probable ?", "La résistance côté masse est coupée", ["La résistance côté + est coupée", "Les deux résistances sont bonnes", "La pile est trop forte"], "Si R2 est ouverte, aucun courant ne passe : R1 ne fait plus chuter de tension et le milieu monte à 12 V.")) },
    { id: "dp-led", palier: 3, make: (c) => avec({ t: "led", u: "9 V", r: "0 V mesuré", leds: ["9 V mesurés"] }, choice(c, "LED éteinte. Aux bornes de la LED : 9 V. Aux bornes de la résistance : 0 V. Diagnostic ?", "La LED est coupée (grillée) ou montée à l'envers", ["La résistance est coupée", "Il n'y a pas d'alimentation", "Un fil de masse est coupé"], "Aucun courant (0 V sur la résistance) et toute la tension sur la LED : c'est elle qui bloque.")) },
    { id: "dp-inter", palier: 3, make: (c) => choice(c, "Une panne apparaît et disparaît quand on tapote la plaque. Cause probable ?", "Un faux contact", ["Une valeur de résistance fausse", "Une pile trop forte", "Une LED trop puissante"], "Les pannes intermittentes sont presque toujours des contacts : fil mal enfoncé, soudure sèche.") },
  ],
  // ——— Niveau 2 : une famille par type de calcul, paliers progressifs ———
  ...T_BJT,
  // ——— Niveau 3 ———
  ...T_FET,
  ...T_AOP,
};

/** Modèles disponibles pour un palier, en redescendant si une famille n'en a pas à ce palier. */
function tplsAt(kind: DefiKind, palier: Palier): Tpl[] {
  for (let p = palier; p >= 1; p--) {
    const t = T[kind].filter((x) => x.palier === p);
    if (t.length) return t;
  }
  return T[kind];
}

function ctxOf(rand: Rand): Ctx {
  return { rand, pick: (a) => a[Math.floor(rand() * a.length)] };
}

function build(t: Tpl, rand: Rand): DefiQuestion {
  return { ...t.make(ctxOf(rand)), palier: t.palier, tpl: t.id };
}

/** Une nouvelle variante d'un modèle de question (carnet d'erreurs : rejouer une erreur avec d'autres valeurs). */
export function questionFromTpl(tpl: string, rand: Rand = Math.random): DefiQuestion | null {
  for (const list of Object.values(T) as Tpl[][]) {
    const t = list.find((x) => x.id === tpl);
    if (t) return build(t, rand);
  }
  return null;
}

/** Les modèles de question des familles données (révision du jour). */
export function tplIdsOf(kinds: DefiKind[]): string[] {
  return kinds.flatMap((k) => T[k].map((t) => t.id));
}

export const defisOf = (level: number) => DEFIS.filter((d) => (d.level ?? 1) === level);

/**
 * Une question tirée dans les familles données. Sans palier précisé : échauffement ou application
 * (c'est le rythme du chrono). `avoid` écarte les modèles déjà posés quand c'est possible.
 */
export function generateQuestion(rand: Rand = Math.random, kinds: DefiKind[] = DEFIS[0].kinds, opts: { palier?: Palier; avoid?: string[] } = {}): DefiQuestion {
  const kind = kinds[Math.floor(rand() * kinds.length)];
  const palier = opts.palier ?? (rand() < 0.6 ? 1 : 2);
  const all = tplsAt(kind, palier);
  // Les modèles les moins posés jusqu'ici d'abord.
  const uses = (t: Tpl) => opts.avoid?.filter((x) => x === t.id).length ?? 0;
  const least = Math.min(...all.map(uses));
  const pool = all.filter((t) => uses(t) === least);
  return build(pool[Math.floor(rand() * pool.length)], rand);
}

/**
 * Une série complète de 10 questions en trois paliers. Les familles tournent, et un modèle
 * n'est reposé que lorsque tous les autres du même palier ont servi.
 */
export function generateSerie(kinds: DefiKind[], rand: Rand = Math.random): DefiQuestion[] {
  const used: string[] = [];
  const texts = new Set<string>();
  return SERIE_PALIERS.map((palier) => {
    // Tous les modèles du palier, toutes familles confondues : on prend parmi les moins posés.
    const all = kinds.flatMap((k) => tplsAt(k, palier));
    const uses = (t: Tpl) => used.filter((x) => x === t.id).length;
    const least = Math.min(...all.map(uses));
    const pool = all.filter((t) => uses(t) === least);
    let q = build(pool[Math.floor(rand() * pool.length)], rand);
    for (let k = 0; k < 8 && texts.has(q.text); k++) q = build(pool[Math.floor(rand() * pool.length)], rand);
    used.push(q.tpl!);
    texts.add(q.text);
    return q;
  });
}

/** Accepte la virgule, les espaces et le suffixe k (2,2k = 2 200) ; tolérance de 3 %. */
export function checkAnswer(q: DefiQuestion, input: string): boolean | null {
  if (q.options) {
    const k = Number(input);
    return Number.isInteger(k) && k >= 0 && k < q.options.length ? k === q.answer : null;
  }
  const s = input.replace(/\s/g, "").replace(",", ".").toLowerCase();
  const k = s.endsWith("k");
  const v = parseFloat(k ? s.slice(0, -1) : s) * (k ? 1000 : 1);
  if (Number.isNaN(v)) return null;
  return Math.abs(v - q.answer) <= Math.max(0.03 * Math.abs(q.answer), 0.01);
}
