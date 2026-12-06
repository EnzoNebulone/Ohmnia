/**
 * Défis de calcul. Une série de 10 questions monte en trois paliers :
 * échauffement (la formule directe), application (formule retournée, conversions, valeurs normalisées)
 * et situation (plusieurs étapes, cas concrets). Chaque famille a plusieurs modèles de questions,
 * et une série n'utilise jamais deux fois le même modèle tant qu'il en reste d'autres.
 */
import { LEDS, type LedColor } from "./leds";
import { BAND_COLORS, E12, colorBands, formatOhms, nearestE12 } from "./e12";

export type DefiKind = "courant" | "resistance" | "tension" | "led" | "puissance" | "couleurs" | "serie" | "parallele" | "diviseur" | "autonomie" | "rc"
  | "signal" | "oscillo" | "filtre" | "alim" | "depannage"
  | "corps" | "regles" | "ib" | "chute" | "terre" | "contact";

export type Palier = 1 | 2 | 3;
export const PALIERS: Record<Palier, string> = { 1: "Échauffement", 2: "Application", 3: "Situation" };

export interface DefiQuestion {
  text: string;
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

const ALL_1: DefiKind[] = ["courant", "resistance", "tension", "led", "puissance", "couleurs", "serie", "parallele", "diviseur", "autonomie", "rc", "signal", "oscillo", "filtre", "alim", "depannage"];

export const DEFIS: DefiDef[] = [
  { id: "eclair", title: "Calcul éclair", pitch: "Loi d'Ohm, LED et puissance mélangées, 60 secondes chrono. C'est le défi qui compte pour la certification.", kinds: ["courant", "resistance", "tension", "led", "puissance"], mode: "chrono" },
  { id: "courant", title: "Trouver le courant", pitch: "De I = U / R jusqu'au courant d'une LED ou de deux résistances en série.", kinds: ["courant"], mode: "serie" },
  { id: "resistance", title: "Trouver la résistance", pitch: "R = U / I, puis la valeur normalisée et la résistance qui ne chauffe pas.", kinds: ["resistance"], mode: "serie" },
  { id: "tension", title: "Trouver la tension", pitch: "U = R × I, puis les tensions dans un circuit complet.", kinds: ["tension"], mode: "serie" },
  { id: "led", title: "Résistance de LED", pitch: "Une LED, puis plusieurs en série, puis le bon choix de résistance.", kinds: ["led"], mode: "serie" },
  { id: "puissance", title: "Puissance", pitch: "Combien de watts, et la résistance va-t-elle tenir ?", kinds: ["puissance"], mode: "serie" },
  { id: "assoc", title: "Série et parallèle", pitch: "De deux résistances jusqu'aux réseaux mixtes.", kinds: ["serie", "parallele"], mode: "serie" },
  { id: "diviseur", title: "Pont diviseur", pitch: "La tension de sortie, la résistance à choisir, puis le pont sous charge.", kinds: ["diviseur"], mode: "serie" },
  { id: "autonomie", title: "Autonomie", pitch: "Combien d'heures, puis combien de jours tient la pile ?", kinds: ["autonomie"], mode: "serie" },
  { id: "couleurs", title: "Code couleur", pitch: "Lire les anneaux, les retrouver à partir d'une valeur, et tenir compte de la tolérance.", kinds: ["couleurs"], mode: "serie" },
  { id: "signaux", title: "Signaux et oscilloscope", pitch: "Période, fréquence, crête et efficace, puis lire un écran d'oscilloscope.", kinds: ["signal", "oscillo"], mode: "serie" },
  { id: "rc", title: "Constante de temps", pitch: "τ = R × C, le temps de charge, puis la résistance qui donne la bonne temporisation.", kinds: ["rc"], mode: "serie" },
  { id: "alim", title: "Alimentation", pitch: "Transformateur, pont de diodes, condensateur de lissage.", kinds: ["alim"], mode: "serie" },
  { id: "filtres", title: "Filtres", pitch: "Fréquence de coupure, réactance, et le bon filtre pour le bon problème.", kinds: ["filtre"], mode: "serie" },
  { id: "depannage", title: "Dépannage", pitch: "Une mesure, un symptôme : trouve la panne.", kinds: ["depannage"], mode: "serie" },
  { id: "expert", title: "Fondamentaux complets", pitch: "Tout le niveau 1 mélangé, 60 secondes chrono. Pour viser plus haut que le Calcul éclair.", kinds: ALL_1, mode: "chrono" },
  // ——— Niveau 2 ———
  { id: "corps", level: 2, title: "Courant dans le corps", pitch: "I = U / R corps : quel courant traverse la personne, et est-ce dangereux ?", kinds: ["corps"], mode: "serie" },
  { id: "regles", level: 2, title: "Les règles du métier", pitch: "Domaines de tension, habilitations, couleurs, consignation : réponds vite et juste.", kinds: ["regles"], mode: "serie" },
  { id: "ib", level: 2, title: "Courant d'emploi", pitch: "Ib = P / U en 230 V, puis le bon calibre pour la section.", kinds: ["ib"], mode: "serie" },
  { id: "chute", level: 2, title: "Chute de tension", pitch: "ΔU = 2 × 0,0225 × L × I / S, en pourcentage de 230 V.", kinds: ["chute"], mode: "serie" },
  { id: "terre", level: 2, title: "Terre et défaut", pitch: "Tension de contact et valeur maximale de la prise de terre en schéma TT.", kinds: ["terre", "contact"], mode: "serie" },
  { id: "securite", level: 2, title: "Prévention éclair", pitch: "Tout le niveau 2 mélangé, 60 secondes chrono. C'est le défi qui compte pour la certification.", kinds: ["corps", "regles", "ib", "chute", "terre", "contact"], mode: "chrono" },
];

/** Questions à choix sur les règles du niveau 2. La bonne réponse est toujours la première ; elles sont mélangées à l'affichage. */
const REGLES: [string, string[]][] = [
  ["Le 230 V d'un logement est dans quel domaine de tension ?", ["BT", "TBT", "HTA", "HTB"]],
  ["Une alimentation de 24 V continu est dans quel domaine ?", ["TBT", "BT", "HTA", "HTB"]],
  ["Une ligne de distribution de 20 000 V est dans quel domaine ?", ["HTA", "BT", "HTB", "TBT"]],
  ["Plafond de la basse tension (BT) en alternatif ?", ["1 000 V", "50 V", "400 V", "50 000 V"]],
  ["Symbole d'habilitation d'un peintre dans un local électrique ?", ["B0", "BC", "BR", "B2V"]],
  ["Symbole d'habilitation pour consigner en basse tension ?", ["BC", "B0", "BS", "H1"]],
  ["Symbole d'habilitation du dépanneur qui intervient et mesure ?", ["BR", "B0", "BC", "HC"]],
  ["Remplacer une prise à l'identique relève de l'habilitation…", ["BS", "B0", "H2", "BC"]],
  ["Que signifie la lettre V dans B1V ?", ["Voisinage des pièces nues sous tension", "Vérification", "Vision", "Voltmètre"]],
  ["Couleur réservée au conducteur de protection ?", ["Vert et jaune", "Bleu", "Rouge", "Noir"]],
  ["Couleur du neutre ?", ["Bleu clair", "Vert et jaune", "Marron", "Noir"]],
  ["Première étape de la consignation ?", ["Séparer", "Vérifier l'absence de tension", "Condamner", "Mettre à la terre"]],
  ["Étape qui suit la séparation ?", ["Condamner", "Identifier", "VAT", "Travailler"]],
  ["Avant la VAT, on teste le VAT…", ["Sur une source connue sous tension", "Sur le circuit coupé", "On ne le teste pas", "Avec un multimètre"]],
  ["En monophasé, combien de mesures pour la VAT ?", ["3", "1", "2", "4"]],
  ["Sensibilité du différentiel qui protège les personnes ?", ["30 mA", "300 mA", "500 mA", "16 A"]],
  ["Différentiel imposé pour une plaque de cuisson ?", ["Type A", "Type AC", "300 mA", "Aucun"]],
  ["Le déclencheur magnétique d'un disjoncteur coupe…", ["Les courts-circuits", "Les surcharges lentes", "Les fuites à la terre", "Les surtensions"]],
  ["Le déclencheur thermique d'un disjoncteur coupe…", ["Les surcharges", "Les fuites à la terre", "Les courts-circuits seulement", "Rien"]],
  ["Calibre maximal sur du 1,5 mm² ?", ["16 A", "20 A", "10 A", "32 A"]],
  ["Calibre maximal sur du 2,5 mm² ?", ["20 A", "16 A", "25 A", "32 A"]],
  ["Section pour une plaque de cuisson ?", ["6 mm²", "2,5 mm²", "1,5 mm²", "4 mm²"]],
  ["Chute de tension maximale pour l'éclairage ?", ["3 %", "5 %", "1 %", "10 %"]],
  ["Seuil où l'on ne peut plus lâcher une pièce sous tension ?", ["10 mA", "0,5 mA", "1 A", "100 mA"]],
  ["Tension limite de contact en local sec (alternatif) ?", ["50 V", "25 V", "12 V", "230 V"]],
  ["Gants isolants de classe 0 : jusqu'à…", ["1 000 V", "500 V", "50 V", "20 000 V"]],
  ["Un appareil à double isolation est de classe…", ["II", "I", "0", "III"]],
];

export const SERIE_LENGTH = 10;
/** Palier de chaque question d'une série. */
export const SERIE_PALIERS: Palier[] = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3];
export const COLOR_NAMES = ["noir", "marron", "rouge", "orange", "jaune", "vert", "bleu", "violet", "gris", "blanc"];
export const colorName = (hex: string) => COLOR_NAMES[BAND_COLORS.indexOf(hex)] ?? "or";

const fr = (x: number, d = 2) => Number(x.toPrecision(3)).toLocaleString("fr-FR", { maximumFractionDigits: d });
const om = formatOhms;

type Rand = () => number;
interface Ctx { pick: <T>(a: readonly T[]) => T; rand: Rand }
interface Tpl { id: string; palier: Palier; make: (c: Ctx) => DefiQuestion }

function shuffle<T>(a: readonly T[], rand: Rand): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Question à choix : la bonne réponse d'abord, mélangée à l'affichage. */
function choice(c: Ctx, text: string, good: string, wrong: string[], explain: string): DefiQuestion {
  const opts = [good, ...wrong.filter((w, i, a) => w !== good && a.indexOf(w) === i)].slice(0, 4);
  const order = shuffle(opts.map((_, i) => i), c.rand);
  return { text, unit: "", answer: order.indexOf(0), options: order.map((k) => opts[k]), explain };
}
const numq = (text: string, unit: string, answer: number, explain: string): DefiQuestion => ({ text, unit, answer, explain });

const LED3: LedColor[] = ["rouge", "vert", "bleu"];
const ledOf = (color: LedColor) => ({ name: LEDS[color].name.toLowerCase(), uf: LEDS[color].forwardVolts });
const E12_UP = (r: number) => E12.find((x) => x >= r * 0.999) ?? E12[E12.length - 1];

const T: Record<DefiKind, Tpl[]> = {
  courant: [
    { id: "i-ampere", palier: 1, make: ({ pick }) => {
      const [u, r] = pick([[12, 4], [12, 6], [24, 8], [6, 3], [230, 46]]);
      return numq(`Une lampe de ${r} Ω est alimentée en ${u} V. Quel courant, en ampères ?`, "A", u / r, `I = U / R = ${u} / ${r} = ${fr(u / r)} A.`);
    } },
    { id: "i-pu", palier: 2, make: ({ pick }) => {
      const [p, u] = pick([[21, 12], [5, 12], [60, 230], [10, 5], [36, 24]]);
      return numq(`Une ampoule ${u} V de ${p} W. Quel courant consomme-t-elle ?`, "A", p / u, `P = U × I, donc I = P / U = ${p} / ${u} = ${fr(p / u)} A.`);
    } },
    { id: "i-direct", palier: 1, make: ({ pick }) => {
      const u = pick([5, 9, 12, 24]), r = pick([100, 220, 470, 1000, 2200]);
      return numq(`Une résistance de ${om(r)} est branchée sur ${u} V. Quel courant la traverse ?`, "mA", (u / r) * 1000, `I = U / R = ${u} / ${r} = ${fr(u / r * 1000)} mA.`);
    } },
    { id: "i-kohm", palier: 2, make: ({ pick }) => {
      const u = pick([3.3, 4.5, 6, 15]), r = pick([1.5, 2.2, 3.3, 4.7, 6.8]);
      return numq(`Un voltmètre lit ${fr(u)} V aux bornes d'une résistance de ${fr(r)} kΩ. Quel courant la traverse ?`, "mA", u / r, `Astuce : des volts divisés par des kilo-ohms donnent directement des milliampères. ${fr(u)} / ${fr(r)} = ${fr(u / r)} mA.`);
    } },
    { id: "i-serie", palier: 3, make: ({ pick }) => {
      const u = pick([9, 12]), a = pick([220, 330, 470]), b = pick([680, 1000, 1500]);
      return numq(`Pile de ${u} V, ${om(a)} et ${om(b)} en série. Quel courant circule ?`, "mA", (u / (a + b)) * 1000, `En série, on additionne d'abord : ${a + b} Ω. Puis I = ${u} / ${a + b} = ${fr(u / (a + b) * 1000)} mA.`);
    } },
    { id: "i-led", palier: 3, make: ({ pick }) => {
      const u = pick([5, 9, 12]), col = pick(LED3), r = pick([220, 330, 470, 680]);
      const { name, uf } = ledOf(col);
      return numq(`LED ${name} (Uf ${fr(uf)} V) et résistance de ${om(r)} sur ${u} V. Courant dans la LED ?`, "mA", ((u - uf) / r) * 1000, `La résistance ne voit que U − Uf = ${fr(u - uf)} V. I = ${fr(u - uf)} / ${r} = ${fr((u - uf) / r * 1000)} mA.`);
    } },
  ],
  resistance: [
    { id: "r-lampe", palier: 1, make: ({ pick }) => {
      const [u, i] = pick([[12, 0.5], [12, 2], [6, 0.3], [24, 1.5]]);
      return numq(`Une lampe ${u} V absorbe ${fr(i)} A. Quelle est sa résistance à chaud ?`, "Ω", u / i, `R = U / I = ${u} / ${fr(i)} = ${fr(u / i)} Ω.`);
    } },
    { id: "r-manque", palier: 3, make: ({ pick }) => {
      const u = pick([9, 12]), i = pick([2, 3, 4]), r1 = pick([470, 1000, 1500]);
      return numq(`${u} V, ${i} mA voulus, déjà ${om(r1)} en série. Quelle résistance ajouter en série ?`, "Ω", u / (i / 1000) - r1, `Il faut ${fr(u / (i / 1000))} Ω au total : ${fr(u / (i / 1000))} − ${r1} = ${fr(u / (i / 1000) - r1)} Ω.`);
    } },
    { id: "r-kohm", palier: 2, make: ({ pick }) => {
      const u = pick([5, 9, 12]), i = pick([0.5, 1, 2, 4]);
      return numq(`${u} V, ${fr(i)} mA. Quelle résistance ? (tu peux répondre avec « k »)`, "Ω", u / (i / 1000), `Des volts divisés par des mA donnent des kΩ : ${u} / ${fr(i)} = ${fr(u / i)} kΩ.`);
    } },
    { id: "r-direct", palier: 1, make: ({ pick }) => {
      const u = pick([5, 9, 12, 24]), i = pick([5, 10, 20, 40, 50]);
      return numq(`Sous ${u} V, on mesure ${i} mA. Quelle est la résistance ?`, "Ω", u / (i / 1000), `R = U / I = ${u} / ${fr(i / 1000, 3)} = ${fr(u / (i / 1000))} Ω. Convertis les mA en A avant de diviser.`);
    } },
    { id: "r-e12", palier: 2, make: (c) => {
      const u = c.pick([5, 9, 12, 24]), i = c.pick([7, 15, 25, 35]);
      const r = u / (i / 1000), up = E12_UP(r);
      const near = E12.filter((x) => x !== up).sort((x, y) => Math.abs(x - r) - Math.abs(y - r)).slice(0, 3);
      return choice(c, `Il faut limiter le courant à ${i} mA sous ${u} V. Quelle valeur E12 choisir ?`, om(up), near.map(om), `R = ${u} / ${fr(i / 1000, 3)} = ${fr(r)} Ω. On prend la valeur E12 juste au-dessus pour ne pas dépasser le courant : ${om(up)}.`);
    } },
    { id: "r-puissance", palier: 3, make: ({ pick }) => {
      const u = pick([5, 9, 12]), p = pick([0.25, 0.5]);
      return numq(`Une résistance de ${fr(p)} W est branchée directement sur ${u} V. Quelle valeur minimale pour qu'elle ne dépasse pas sa puissance ?`, "Ω", (u * u) / p, `P = U² / R, donc R = U² / P = ${u * u} / ${fr(p)} = ${fr(u * u / p)} Ω.`);
    } },
  ],
  tension: [
    { id: "u-ampere", palier: 1, make: ({ pick }) => {
      const r = pick([2, 4, 6, 10]), i = pick([0.5, 1, 1.5, 2]);
      return numq(`Un courant de ${fr(i)} A traverse un élément chauffant de ${r} Ω. Tension à ses bornes ?`, "V", r * i, `U = R × I = ${r} × ${fr(i)} = ${fr(r * i)} V.`);
    } },
    { id: "u-pmax", palier: 2, make: ({ pick }) => {
      const r = pick([100, 470, 1000, 2200]), p = 0.25;
      return numq(`Résistance de ${om(r)}, 0,25 W. Tension maximale qu'on peut lui appliquer ?`, "V", Math.sqrt(p * r), `P = U² / R, donc U = √(P × R) = √(${fr(p)} × ${r}) = ${fr(Math.sqrt(p * r))} V.`);
    } },
    { id: "u-direct", palier: 1, make: ({ pick }) => {
      const r = pick([10, 47, 100, 220]), i = pick([10, 20, 50, 100]);
      return numq(`Un courant de ${i} mA traverse ${r} Ω. Quelle tension à ses bornes ?`, "V", (r * i) / 1000, `U = R × I = ${r} × ${fr(i / 1000, 3)} = ${fr(r * i / 1000)} V.`);
    } },
    { id: "u-kohm", palier: 2, make: ({ pick }) => {
      const r = pick([1.2, 2.2, 4.7, 10]), i = pick([0.5, 1, 1.5, 2]);
      return numq(`${fr(i)} mA traversent une résistance de ${fr(r)} kΩ. Tension à ses bornes ?`, "V", r * i, `Des kΩ multipliés par des mA donnent des volts : ${fr(r)} × ${fr(i)} = ${fr(r * i)} V.`);
    } },
    { id: "u-led", palier: 3, make: ({ pick }) => {
      const u = pick([5, 9, 12]), col = pick(LED3);
      const { name, uf } = ledOf(col);
      return numq(`Pile de ${u} V, LED ${name} allumée (Uf ${fr(uf)} V) et sa résistance. Quelle tension aux bornes de la résistance ?`, "V", u - uf, `Loi des mailles : la tension de la pile se partage. ${u} − ${fr(uf)} = ${fr(u - uf)} V pour la résistance.`);
    } },
    { id: "u-serie", palier: 3, make: ({ pick }) => {
      const u = pick([9, 12, 24]), [a, b] = pick([[1000, 2000], [1000, 3000], [2200, 2200], [1000, 4000]]);
      return numq(`${om(a)} puis ${om(b)} en série sur ${u} V. Tension aux bornes de la ${om(b)} ?`, "V", (u * b) / (a + b), `I = ${u} / ${a + b} ; U = ${b} × I = ${fr(u * b / (a + b))} V. La plus grande résistance prend la plus grande part.`);
    } },
  ],
  led: [
    { id: "led-ur", palier: 1, make: ({ pick }) => {
      const u = pick([5, 9, 12]), col = pick(LED3), i = pick([10, 20]);
      const { name, uf } = ledOf(col);
      return numq(`LED ${name} (Uf ${fr(uf)} V) sur ${u} V avec sa résistance, ${i} mA. Quelle tension la résistance doit-elle absorber ?`, "V", u - uf, `La résistance prend ce que la LED ne prend pas : ${u} − ${fr(uf)} = ${fr(u - uf)} V. Le courant n'intervient pas ici.`);
    } },
    { id: "led-uf", palier: 2, make: ({ pick }) => {
      const u = pick([5, 9]), col = pick(LED3), r = pick([150, 220, 330]);
      const uf = LEDS[col].forwardVolts, i = (u - uf) / r;
      return numq(`Sur ${u} V, une LED et une résistance de ${r} Ω laissent passer ${fr(i * 1000)} mA. Quelle est la tension de la LED ?`, "V", uf, `Tension sur la résistance : ${r} × ${fr(i, 3)} = ${fr(r * i)} V. LED : ${u} − ${fr(r * i)} = ${fr(uf)} V.`);
    } },
    { id: "led-1", palier: 1, make: ({ pick }) => {
      const u = pick([5, 9, 12]), col = pick(LED3), i = pick([10, 15, 20]);
      const { name, uf } = ledOf(col);
      return numq(`Alimentation ${u} V, LED ${name} (Uf ${fr(uf)} V), ${i} mA visés. Quelle résistance de limitation ?`, "Ω", (u - uf) / (i / 1000), `R = (U − Uf) / I = ${fr(u - uf)} / ${fr(i / 1000, 3)} = ${fr((u - uf) / (i / 1000))} Ω.`);
    } },
    { id: "led-n", palier: 2, make: ({ pick }) => {
      const n = pick([2, 3]), u = 12, col = pick<LedColor>(["rouge", "vert"]), i = pick([10, 15, 20]);
      const { name, uf } = ledOf(col);
      return numq(`${n} LED ${name}s en série (Uf ${fr(uf)} V chacune) sur ${u} V, ${i} mA visés. Quelle résistance ?`, "Ω", (u - n * uf) / (i / 1000), `On retranche toutes les LED : ${u} − ${n} × ${fr(uf)} = ${fr(u - n * uf)} V. R = ${fr(u - n * uf)} / ${fr(i / 1000, 3)} = ${fr((u - n * uf) / (i / 1000))} Ω.`);
    } },
    { id: "led-e12", palier: 3, make: (c) => {
      const u = c.pick([5, 9, 12]), col = c.pick(LED3), i = c.pick([12, 18, 25]);
      const { name, uf } = ledOf(col);
      const r = (u - uf) / (i / 1000), up = E12_UP(r), down = [...E12].reverse().find((x) => x < up) ?? E12[0];
      return choice(c, `LED ${name} (Uf ${fr(uf)} V) sur ${u} V, au plus ${i} mA. Quelle résistance E12 monter ?`, om(up), [om(down), om(nearestE12(u / (i / 1000))), om(E12_UP(r * 2.2)), om(E12_UP(r / 3))], `R = (${u} − ${fr(uf)}) / ${fr(i / 1000, 3)} = ${fr(r)} Ω, puis la valeur E12 juste au-dessus : ${om(up)}. En dessous, le courant dépasserait ${i} mA.`);
    } },
    { id: "led-pr", palier: 3, make: ({ pick }) => {
      const u = pick([9, 12]), col = pick(LED3), i = pick([15, 20]);
      const { name, uf } = ledOf(col);
      return numq(`LED ${name} (Uf ${fr(uf)} V) sur ${u} V à ${i} mA. Quelle puissance dissipe la résistance ?`, "mW", (u - uf) * i, `P = (U − Uf) × I = ${fr(u - uf)} × ${i} mA = ${fr((u - uf) * i)} mW. Une résistance de 250 mW ${((u - uf) * i) < 125 ? "tient largement" : "est à la limite : prends 0,5 W"}.`);
    } },
  ],
  puissance: [
    { id: "p-lampe", palier: 1, make: ({ pick }) => {
      const u = pick([12, 230]), i = pick([0.5, 1, 2]);
      return numq(`Un appareil ${u} V absorbe ${fr(i)} A. Puissance ?`, "W", u * i, `P = U × I = ${u} × ${fr(i)} = ${fr(u * i)} W.`);
    } },
    { id: "p-u2r", palier: 2, make: ({ pick }) => {
      const u = pick([5, 9, 12]), r = pick([330, 470, 1000, 2200]);
      return numq(`Résistance de ${om(r)} directement sur ${u} V. Puissance dissipée ?`, "mW", (u * u) / r * 1000, `P = U² / R = ${u * u} / ${r} = ${fr(u * u / r * 1000)} mW.`);
    } },
    { id: "p-ui", palier: 1, make: ({ pick }) => {
      const u = pick([5, 12, 24]), i = pick([100, 250, 500, 2000]);
      return numq(`Un appareil consomme ${i} mA sous ${u} V. Quelle puissance ?`, "W", (u * i) / 1000, `P = U × I = ${u} × ${fr(i / 1000, 3)} = ${fr(u * i / 1000)} W.`);
    } },
    { id: "p-ri2", palier: 2, make: ({ pick }) => {
      const r = pick([47, 100, 220, 470]), i = pick([10, 20, 30, 50]);
      return numq(`${i} mA traversent une résistance de ${r} Ω. Puissance dissipée ?`, "mW", r * (i / 1000) ** 2 * 1000, `P = R × I² = ${r} × ${fr(i / 1000, 3)}² = ${fr(r * (i / 1000) ** 2 * 1000)} mW.`);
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
      return numq(`${om(a)} et ${om(b)} en série. Résistance équivalente ?`, "Ω", a + b, `En série, on additionne : ${a} + ${b} = ${a + b} Ω.`);
    } },
    { id: "s-3", palier: 2, make: ({ pick }) => {
      const a = pick([1, 2.2, 4.7]), b = pick([1.5, 3.3]), c2 = pick([470, 680, 820]);
      const t = a * 1000 + b * 1000 + c2;
      return numq(`${fr(a)} kΩ, ${fr(b)} kΩ et ${c2} Ω en série. Résistance équivalente ?`, "Ω", t, `Tout en ohms puis on additionne : ${a * 1000} + ${b * 1000} + ${c2} = ${t} Ω.`);
    } },
    { id: "s-mixte", palier: 3, make: ({ pick }) => {
      const a = pick([100, 220, 470]), b = pick([1000, 2200, 4700]);
      return numq(`${om(a)} en série avec deux ${om(b)} montées en parallèle. Résistance équivalente ?`, "Ω", a + b / 2, `D'abord le parallèle : deux ${om(b)} égales = ${fr(b / 2)} Ω. Puis la série : ${a} + ${fr(b / 2)} = ${fr(a + b / 2)} Ω.`);
    } },
  ],
  parallele: [
    { id: "par-2", palier: 1, make: ({ pick }) => {
      const [a, b] = pick([[100, 100], [220, 220], [1000, 1000], [300, 600], [1000, 4000], [2200, 2200], [600, 1200]]);
      return numq(`${om(a)} et ${om(b)} en parallèle. Résistance équivalente ?`, "Ω", (a * b) / (a + b), `Produit sur somme : ${a} × ${b} / ${a + b} = ${fr(a * b / (a + b))} Ω.`);
    } },
    { id: "par-n", palier: 2, make: ({ pick }) => {
      const n = pick([3, 4, 5]), r = pick([1000, 2200, 4700, 10000]);
      return numq(`${n} résistances de ${om(r)} en parallèle. Résistance équivalente ?`, "Ω", r / n, `${n} résistances égales en parallèle : ${r} / ${n} = ${fr(r / n)} Ω.`);
    } },
    { id: "par-courant", palier: 3, make: ({ pick }) => {
      const u = pick([5, 9, 12]), a = pick([100, 220, 470]), b = pick([1000, 2200]);
      const i = (u / a + u / b) * 1000;
      return numq(`${om(a)} et ${om(b)} en parallèle sur ${u} V. Courant total fourni par la pile ?`, "mA", i, `Chaque branche a ${u} V : ${fr(u / a * 1000)} mA + ${fr(u / b * 1000)} mA = ${fr(i)} mA (loi des nœuds).`);
    } },
  ],
  diviseur: [
    { id: "d-ur1", palier: 1, make: ({ pick }) => {
      const ve = pick([9, 12]), [r1, r2] = pick([[1000, 2000], [2000, 1000], [3300, 6600], [1000, 3000]]);
      return numq(`Pont diviseur sur ${ve} V, R1 = ${om(r1)} côté +, R2 = ${om(r2)}. Tension aux bornes de R1 ?`, "V", (ve * r1) / (r1 + r2), `UR1 = Ve × R1 / (R1 + R2) = ${ve} × ${r1} / ${r1 + r2} = ${fr(ve * r1 / (r1 + r2))} V.`);
    } },
    { id: "d-i", palier: 2, make: ({ pick }) => {
      const ve = pick([5, 12]), [r1, r2] = pick([[1000, 1000], [4700, 3300], [10000, 10000]]);
      return numq(`Pont de ${om(r1)} et ${om(r2)} sur ${ve} V. Courant qui traverse le pont ?`, "mA", (ve / (r1 + r2)) * 1000, `I = Ve / (R1 + R2) = ${ve} / ${r1 + r2} = ${fr(ve / (r1 + r2) * 1000)} mA. Ce courant est perdu en permanence.`);
    } },
    { id: "d-pot", palier: 3, make: ({ pick }) => {
      const ve = pick([5, 9, 12]), pct = pick([20, 25, 40, 75]);
      return numq(`Potentiomètre de 10 kΩ sur ${ve} V, curseur aux ${pct} % de la course en partant de la masse. Tension au curseur ?`, "V", (ve * pct) / 100, `Le curseur divise la piste : ${pct} % de ${ve} V = ${fr(ve * pct / 100)} V.`);
    } },
    { id: "d-vs", palier: 1, make: ({ pick }) => {
      const ve = pick([5, 9, 12, 24]), [r1, r2] = pick([[1000, 1000], [2200, 1000], [10000, 4700], [6800, 3300], [4700, 4700], [3300, 1000]]);
      return numq(`Pont diviseur sur ${ve} V : R1 = ${om(r1)} côté +, R2 = ${om(r2)} côté −. Tension au point milieu ?`, "V", (ve * r2) / (r1 + r2), `Vs = Ve × R2 / (R1 + R2) = ${ve} × ${r2} / ${r1 + r2} = ${fr(ve * r2 / (r1 + r2))} V.`);
    } },
    { id: "d-r2", palier: 2, make: ({ pick }) => {
      const [ve, vs] = pick([[12, 4], [9, 3], [12, 6], [10, 2], [15, 5]]), r1 = pick([1000, 2000, 10000]);
      return numq(`On veut ${vs} V à partir de ${ve} V avec R1 = ${om(r1)} côté +. Quelle valeur pour R2 ?`, "Ω", (r1 * vs) / (ve - vs), `R1 prend ${ve - vs} V et R2 ${vs} V : les tensions sont dans le rapport des résistances. R2 = ${r1} × ${vs} / ${ve - vs} = ${fr(r1 * vs / (ve - vs))} Ω.`);
    } },
    { id: "d-charge", palier: 3, make: ({ pick }) => {
      const ve = pick([12, 9]), r = pick([1000, 10000]), rl = r;
      const vs = (ve * (r / 2)) / (r + r / 2);
      return numq(`Pont de deux ${om(r)} sur ${ve} V. On branche une charge de ${om(rl)} sur la sortie. Nouvelle tension de sortie ?`, "V", vs, `R2 et la charge en parallèle : ${fr(r / 2)} Ω. Vs = ${ve} × ${fr(r / 2)} / ${fr(r * 1.5)} = ${fr(vs)} V au lieu de ${fr(ve / 2)} V : le pont s'écroule sous la charge.`);
    } },
  ],
  autonomie: [
    { id: "a-cap", palier: 1, make: ({ pick }) => {
      const i = pick([20, 50, 100]), h = pick([10, 20, 30]);
      return numq(`Un montage de ${i} mA doit tenir ${h} h. Capacité minimale de la batterie ?`, "mAh", i * h, `Capacité = I × t = ${i} × ${h} = ${i * h} mAh.`);
    } },
    { id: "a-imax", palier: 2, make: ({ pick }) => {
      const cap = pick([1000, 2000, 2600]), h = pick([10, 20, 50]);
      return numq(`Batterie de ${cap} mAh, elle doit tenir ${h} h. Courant maximal du montage ?`, "mA", cap / h, `I = capacité / t = ${cap} / ${h} = ${fr(cap / h)} mA.`);
    } },
    { id: "a-marge", palier: 3, make: ({ pick }) => {
      const cap = pick([2000, 2500, 3000]), i = pick([100, 200, 250]);
      return numq(`Batterie de ${cap} mAh dont on n'utilise que 80 % pour la préserver. Montage de ${i} mA. Autonomie réelle ?`, "h", (cap * 0.8) / i, `Capacité utile : ${cap} × 0,8 = ${cap * 0.8} mAh. ${cap * 0.8} / ${i} = ${fr(cap * 0.8 / i)} h.`);
    } },
    { id: "a-h", palier: 1, make: ({ pick }) => {
      const cap = pick([500, 1000, 2000, 2500, 3000]), i = pick([10, 20, 50, 100, 250]);
      return numq(`Batterie de ${cap} mAh, montage qui consomme ${i} mA. Autonomie théorique ?`, "h", cap / i, `t = capacité / courant = ${cap} / ${i} = ${fr(cap / i)} h.`);
    } },
    { id: "a-ah", palier: 2, make: ({ pick }) => {
      const cap = pick([1.2, 2.4, 7, 12]), i = pick([150, 300, 600]);
      return numq(`Batterie de ${fr(cap)} Ah, consommation ${i} mA. Autonomie ?`, "h", (cap * 1000) / i, `${fr(cap)} Ah = ${cap * 1000} mAh. ${cap * 1000} / ${i} = ${fr(cap * 1000 / i)} h.`);
    } },
    { id: "a-jours", palier: 3, make: ({ pick }) => {
      const cap = pick([1200, 2000, 2500]), i = pick([20, 40, 60]), h = pick([2, 4, 6]);
      const j = cap / (i * h);
      return numq(`Une veilleuse consomme ${i} mA et reste allumée ${h} h par nuit. Pile de ${cap} mAh. Combien de nuits ?`, "nuits", j, `Chaque nuit : ${i} × ${h} = ${i * h} mAh. ${cap} / ${i * h} = ${fr(j)} nuits.`);
    } },
  ],
  rc: [
    { id: "rc-ks", palier: 1, make: ({ pick }) => {
      const r = pick([10, 47, 100]), c = pick([10, 22, 100]);
      return numq(`R = ${r} kΩ, C = ${c} µF. Constante de temps, en secondes ?`, "s", (r * c) / 1000, `kΩ × µF donne des ms : ${r} × ${c} = ${r * c} ms = ${fr(r * c / 1000)} s.`);
    } },
    { id: "rc-63", palier: 2, make: ({ pick }) => {
      const u = pick([5, 9, 12]);
      return numq(`Un condensateur se charge sous ${u} V à travers une résistance. Tension à ses bornes au bout d'une constante de temps ?`, "V", u * 0.63, `À 1 τ, il est chargé à 63 % : ${u} × 0,63 = ${fr(u * 0.63)} V.`);
    } },
    { id: "rc-c", palier: 3, make: ({ pick }) => {
      const tau = pick([0.5, 1, 2]), r = pick([10000, 47000, 100000]);
      return numq(`On veut τ = ${fr(tau)} s avec R = ${om(r)}. Quelle capacité, en µF ?`, "µF", (tau / r) * 1e6, `C = τ / R = ${fr(tau)} / ${r} = ${fr(tau / r * 1e6)} µF.`);
    } },
    { id: "rc-tau", palier: 1, make: ({ pick }) => {
      const r = pick([1000, 4700, 10000, 47000, 100000]), c = pick([1, 10, 47, 100, 470]);
      return numq(`R = ${om(r)}, C = ${c} µF. Constante de temps τ en millisecondes ?`, "ms", (r * c) / 1000, `τ = R × C = ${r} × ${c} µF = ${fr(r * c / 1000)} ms.`);
    } },
    { id: "rc-5tau", palier: 2, make: ({ pick }) => {
      const r = pick([10000, 47000, 100000]), c = pick([10, 47, 100]);
      return numq(`R = ${om(r)}, C = ${c} µF. Au bout de combien de secondes le condensateur est-il pratiquement chargé ?`, "s", (5 * r * c) / 1e6, `τ = ${fr(r * c / 1e6)} s, et on compte 5 τ = ${fr(5 * r * c / 1e6)} s.`);
    } },
    { id: "rc-r", palier: 3, make: ({ pick }) => {
      const tau = pick([0.1, 0.5, 1, 2]), c = pick([10, 100, 470]);
      return numq(`On veut une temporisation τ = ${fr(tau)} s avec un condensateur de ${c} µF. Quelle résistance ?`, "Ω", tau / (c * 1e-6), `R = τ / C = ${fr(tau)} / ${fr(c * 1e-6, 6)} = ${fr(tau / (c * 1e-6))} Ω.`);
    } },
  ],
  signal: [
    { id: "sig-t", palier: 1, make: ({ pick }) => {
      const f = pick([50, 100, 250, 500, 1000]);
      return numq(`Un signal a une fréquence de ${f} Hz. Quelle est sa période ?`, "ms", 1000 / f, `T = 1 / f = 1 / ${f} = ${fr(1000 / f)} ms.`);
    } },
    { id: "sig-f", palier: 1, make: ({ pick }) => {
      const t = pick([0.5, 1, 2, 4, 20]);
      return numq(`Un signal se répète toutes les ${fr(t)} ms. Quelle est sa fréquence ?`, "Hz", 1000 / t, `f = 1 / T = 1 / ${fr(t / 1000, 4)} s = ${fr(1000 / t)} Hz.`);
    } },
    { id: "sig-crete", palier: 2, make: ({ pick }) => {
      const u = pick([6, 12, 24, 230]);
      return numq(`Tension sinusoïdale de ${u} V efficaces. Valeur de crête ?`, "V", u * Math.SQRT2, `Uc = Ueff × √2 = ${u} × 1,414 = ${fr(u * Math.SQRT2)} V.`);
    } },
    { id: "sig-cc", palier: 2, make: ({ pick }) => {
      const cc = pick([4, 10, 20, 34]);
      return numq(`Sinusoïde de ${cc} V crête à crête. Valeur efficace ?`, "V", cc / 2 / Math.SQRT2, `Crête = ${cc} / 2 = ${fr(cc / 2)} V ; efficace = crête / √2 = ${fr(cc / 2 / Math.SQRT2)} V.`);
    } },
    { id: "sig-db", palier: 3, make: (c) => {
      const [k, db] = c.pick([[10, "+20 dB"], [100, "+40 dB"], [0.1, "−20 dB"], [2, "+6 dB"], [0.5, "−6 dB"]] as const);
      return choice(c, `Un étage multiplie la tension par ${fr(k)}. Gain en décibels ?`, db, ["+20 dB", "+40 dB", "−20 dB", "+6 dB", "−6 dB", "+10 dB"].filter((x) => x !== db).slice(0, 3), `Gain = 20 × log(${fr(k)}) = ${db}. Retiens : × 2 = 6 dB, × 10 = 20 dB, ÷ 10 = −20 dB.`);
    } },
  ],
  oscillo: [
    { id: "o-amp", palier: 1, make: ({ pick }) => {
      const div = pick([2, 2.5, 3, 4]), vd = pick([0.5, 1, 2, 5]);
      return numq(`Calibre ${fr(vd)} V/div. Le sommet du signal est ${fr(div)} divisions au-dessus du zéro. Tension de crête ?`, "V", div * vd, `${fr(div)} div × ${fr(vd)} V/div = ${fr(div * vd)} V.`);
    } },
    { id: "o-f", palier: 2, make: ({ pick }) => {
      const div = pick([2, 4, 5, 8]), td = pick([0.1, 0.5, 1, 2]);
      return numq(`Base de temps ${fr(td)} ms/div. Une période occupe ${div} divisions. Fréquence ?`, "Hz", 1000 / (div * td), `T = ${div} × ${fr(td)} = ${fr(div * td)} ms, donc f = ${fr(1000 / (div * td))} Hz.`);
    } },
    { id: "o-sonde", palier: 3, make: ({ pick }) => {
      const div = pick([2, 3, 4]), vd = pick([0.2, 0.5, 1]);
      return numq(`Sonde réglée sur ×10, oscilloscope réglé sur ×1, calibre ${fr(vd)} V/div. Le signal monte de ${div} divisions. Tension réelle ?`, "V", div * vd * 10, `L'écran indique ${fr(div * vd)} V, mais la sonde divise par 10 : ${fr(div * vd * 10)} V en réalité.`);
    } },
  ],
  filtre: [
    { id: "f-quel", palier: 1, make: (c) => {
      const hb = c.rand() < 0.5;
      return choice(c, hb ? "R en série, puis C vers la masse. Quel filtre ?" : "C en série, puis R vers la masse. Quel filtre ?", hb ? "Passe-bas" : "Passe-haut", [hb ? "Passe-haut" : "Passe-bas", "Coupe-bande", "Aucun, c'est un pont diviseur fixe"], hb ? "Aux hautes fréquences, C court-circuite la sortie : il ne reste que les basses." : "C bloque le continu et les basses fréquences : il ne passe que les hautes.");
    } },
    { id: "f-xl", palier: 2, make: ({ pick }) => {
      const f = pick([1000, 10000, 100000]), l = pick([1, 10, 100]);
      return numq(`Réactance d'une bobine de ${l} mH à ${f} Hz ?`, "Ω", 2 * Math.PI * f * l / 1000, `XL = 2π f L = 6,28 × ${f} × ${fr(l / 1000, 3)} = ${fr(2 * Math.PI * f * l / 1000)} Ω.`);
    } },
    { id: "f-fc", palier: 1, make: ({ pick }) => {
      const r = pick([1000, 1500, 4700, 10000]), c = pick([10, 47, 100]);
      const fc = 1 / (2 * Math.PI * r * c * 1e-9);
      return numq(`Filtre RC : R = ${om(r)}, C = ${c} nF. Fréquence de coupure ?`, "Hz", fc, `fc = 1 / (2π R C) = 1 / (6,28 × ${r} × ${c} × 10⁻⁹) = ${fr(fc)} Hz.`);
    } },
    { id: "f-xc", palier: 2, make: ({ pick }) => {
      const f = pick([50, 1000, 10000]), c = pick([100, 470, 1000]);
      const x = 1 / (2 * Math.PI * f * c * 1e-9);
      return numq(`Réactance d'un condensateur de ${c} nF à ${f} Hz ?`, "Ω", x, `XC = 1 / (2π f C) = 1 / (6,28 × ${f} × ${c} × 10⁻⁹) = ${fr(x)} Ω.`);
    } },
    { id: "f-c", palier: 3, make: ({ pick }) => {
      const fc = pick([100, 1000, 3000]), r = pick([1000, 10000]);
      const c = (1 / (2 * Math.PI * r * fc)) * 1e9;
      return numq(`On veut couper à ${fc} Hz avec R = ${om(r)}. Quelle capacité, en nF ?`, "nF", c, `C = 1 / (2π R fc) = 1 / (6,28 × ${r} × ${fc}) = ${fr(c)} nF.`);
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
  alim: [
    { id: "al-n2", palier: 1, make: ({ pick }) => {
      const n1 = pick([1150, 2300]), u2 = pick([6, 12, 24]);
      return numq(`Transformateur 230 V vers ${u2} V, ${n1} spires au primaire. Combien de spires au secondaire ?`, "spires", (n1 * u2) / 230, `n2 = n1 × U2 / U1 = ${n1} × ${u2} / 230 = ${fr(n1 * u2 / 230)} spires.`);
    } },
    { id: "al-simple", palier: 2, make: ({ pick }) => {
      const u = pick([6, 9, 12]);
      return numq(`Secondaire ${u} V efficaces, une seule diode, condensateur. Tension continue à vide ?`, "V", u * Math.SQRT2 - 0.7, `Crête ${fr(u * Math.SQRT2)} V, moins une seule diode (0,7 V) : ${fr(u * Math.SQRT2 - 0.7)} V.`);
    } },
    { id: "al-transfo", palier: 1, make: ({ pick }) => {
      const n1 = pick([1000, 2000]), n2 = pick([52, 104, 120]);
      return numq(`Transformateur : ${n1} spires au primaire sous 230 V, ${n2} spires au secondaire. Tension au secondaire ?`, "V", (230 * n2) / n1, `U2 = U1 × n2 / n1 = 230 × ${n2} / ${n1} = ${fr(230 * n2 / n1)} V.`);
    } },
    { id: "al-pont", palier: 2, make: ({ pick }) => {
      const u = pick([6, 9, 12, 15]);
      return numq(`Secondaire ${u} V efficaces, pont de diodes, gros condensateur. Tension continue à vide ?`, "V", u * Math.SQRT2 - 1.4, `Crête = ${u} × 1,414 = ${fr(u * Math.SQRT2)} V, moins deux diodes (1,4 V) : ${fr(u * Math.SQRT2 - 1.4)} V.`);
    } },
    { id: "al-ond", palier: 3, make: ({ pick }) => {
      const i = pick([100, 200, 500]), c = pick([1000, 2200, 4700]);
      const du = (i / 1000) / (100 * c * 1e-6);
      return numq(`Pont de diodes sur le 50 Hz (100 recharges par seconde), ${i} mA consommés, condensateur de ${c} µF. Ondulation ?`, "V", du, `ΔU = I / (f × C) = ${fr(i / 1000, 3)} / (100 × ${fr(c * 1e-6, 6)}) = ${fr(du)} V.`);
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
    { id: "dp-fil", palier: 1, make: (c) => choice(c, "LED éteinte, pile à 9 V. On mesure 9 V aux bornes d'un fil de liaison. Diagnostic ?", "Le fil est coupé ou mal enfoncé", ["Le fil est en court-circuit", "La pile est vide", "Tout est normal"], "Un fil sain a 0 V à ses bornes. Toute la tension apparaît aux bornes d'une coupure.") },
    { id: "dp-ordre", palier: 1, make: (c) => choice(c, "Un montage ne marche pas. Première mesure à faire ?", "La tension d'alimentation, au plus près du montage", ["La valeur de chaque résistance", "Le courant de la LED", "La continuité de tous les fils"], "Sans alimentation, rien d'autre ne compte : on part toujours de la source.") },
    { id: "dp-court", palier: 2, make: (c) => choice(c, "Pile neuve : sa tension tombe à 0,4 V dès qu'on branche le montage, et un fil chauffe. Diagnostic ?", "Un court-circuit", ["Une LED grillée", "Un fil coupé", "Une résistance trop forte"], "Un court-circuit tire un courant énorme qui écroule la pile. Débranche, puis cherche hors tension.") },
    { id: "dp-diode", palier: 2, make: (c) => choice(c, "Mode diode : 0,6 V dans un sens, OL dans l'autre. La diode est…", "Saine", ["Coupée", "En court-circuit", "Montée à l'envers"], "C'est le comportement normal : elle conduit dans un sens, bloque dans l'autre.") },
    { id: "dp-pont", palier: 3, make: (c) => choice(c, "Pont de deux 10 kΩ sur 12 V. On mesure 12 V au point milieu. Cause probable ?", "La résistance côté masse est coupée", ["La résistance côté + est coupée", "Les deux résistances sont bonnes", "La pile est trop forte"], "Si R2 est ouverte, aucun courant ne passe : R1 ne fait plus chuter de tension et le milieu monte à 12 V.") },
    { id: "dp-led", palier: 3, make: (c) => choice(c, "LED éteinte. Aux bornes de la LED : 9 V. Aux bornes de la résistance : 0 V. Diagnostic ?", "La LED est coupée (grillée) ou montée à l'envers", ["La résistance est coupée", "Il n'y a pas d'alimentation", "Un fil de masse est coupé"], "Aucun courant (0 V sur la résistance) et toute la tension sur la LED : c'est elle qui bloque.") },
    { id: "dp-inter", palier: 3, make: (c) => choice(c, "Une panne apparaît et disparaît quand on tapote la plaque. Cause probable ?", "Un faux contact", ["Une valeur de résistance fausse", "Une pile trop forte", "Une LED trop puissante"], "Les pannes intermittentes sont presque toujours des contacts : fil mal enfoncé, soudure sèche.") },
  ],
  // ——— Niveau 2 : une famille par type de calcul, paliers progressifs ———
  corps: [
    { id: "co-u", palier: 1, make: ({ pick }) => {
      const r = pick([1000, 2000, 5000]), i = pick([10, 30]);
      return numq(`Corps de ${om(r)}. Quelle tension fait passer ${i} mA ?`, "V", (r * i) / 1000, `U = R × I = ${r} × ${fr(i / 1000, 3)} = ${fr(r * i / 1000)} V.`);
    } },
    { id: "co-limite", palier: 2, make: (c) => {
      const wet = c.rand() < 0.5;
      return choice(c, wet ? "Tension limite conventionnelle de contact en local mouillé (alternatif) ?" : "Tension limite conventionnelle de contact en local sec (alternatif) ?", wet ? "25 V" : "50 V", wet ? ["50 V", "12 V", "120 V"] : ["25 V", "120 V", "230 V"], wet ? "La peau mouillée conduit mieux : on descend à 25 V." : "En local sec, la limite est 50 V en alternatif.");
    } },
    { id: "co-i", palier: 1, make: ({ pick }) => {
      const u = pick([24, 50, 120, 230, 400]), r = pick([1000, 1500, 2000, 5000]);
      return numq(`Contact main-main sous ${u} V, résistance du corps ${om(r)}. Quel courant traverse la personne ?`, "mA", (u / r) * 1000, `I = U / R = ${u} / ${r} = ${fr(u / r * 1000)} mA.`);
    } },
    { id: "co-danger", palier: 2, make: (c) => {
      const u = c.pick([24, 50, 230]), r = c.pick([1000, 2000]);
      const i = (u / r) * 1000;
      const good = i < 0.5 ? "Imperceptible" : i < 10 ? "Désagréable, on peut encore lâcher" : i < 30 ? "Tétanisation : on ne peut plus lâcher" : "Risque de fibrillation cardiaque";
      return choice(c, `${u} V, corps de ${om(r)}. Quel effet ?`, good, ["Imperceptible", "Désagréable, on peut encore lâcher", "Tétanisation : on ne peut plus lâcher", "Risque de fibrillation cardiaque"], `I = ${fr(i)} mA. Repères : 0,5 mA perception, 10 mA non-lâcher, 30 mA paralysie respiratoire, au-delà fibrillation.`);
    } },
    { id: "co-mouille", palier: 3, make: ({ pick }) => {
      const r = pick([500, 1000]);
      return numq(`Mains mouillées : résistance du corps ${om(r)}. Quelle tension suffit pour atteindre 30 mA ?`, "V", r * 0.03, `U = R × I = ${r} × 0,03 = ${fr(r * 0.03)} V. C'est pourquoi la limite tombe à 25 V en milieu humide.`);
    } },
  ],
  regles: [
    { id: "rg", palier: 1, make: (c) => {
      const [text, opts] = c.pick(REGLES);
      return choice(c, text, opts[0], opts.slice(1), `Réponse : ${opts[0]}.`);
    } },
  ],
  ib: [
    { id: "ib-p", palier: 1, make: ({ pick }) => {
      const i = pick([4, 8, 10, 13]);
      return numq(`Un appareil absorbe ${i} A en 230 V. Quelle est sa puissance ?`, "W", 230 * i, `P = U × I = 230 × ${i} = ${230 * i} W.`);
    } },
    { id: "ib-section", palier: 2, make: (c) => {
      const [cal, sec] = c.pick([["16 A", "1,5 mm²"], ["20 A", "2,5 mm²"], ["32 A", "6 mm²"], ["10 A", "1,5 mm²"]] as const);
      return choice(c, `Section minimale de cuivre pour un disjoncteur de ${cal} ?`, sec, ["1,5 mm²", "2,5 mm²", "4 mm²", "6 mm²"].filter((x) => x !== sec).slice(0, 3), `Repères NF C 15-100 : 1,5 mm² jusqu'à 16 A, 2,5 mm² jusqu'à 20 A, 6 mm² pour 32 A.`);
    } },
    { id: "ib-1", palier: 1, make: ({ pick }) => {
      const [w, what] = pick<[number, string]>([[1000, "un radiateur de 1 000 W"], [1500, "un sèche-serviettes de 1 500 W"], [2000, "un radiateur de 2 000 W"], [2300, "un lave-linge de 2 300 W"], [3000, "un chauffe-eau de 3 000 W"], [3500, "un four de 3 500 W"], [4600, "une pompe à chaleur de 4 600 W"], [7200, "une plaque de 7 200 W"]]);
      return numq(`En 230 V, ${what}. Courant d'emploi Ib ?`, "A", w / 230, `Ib = P / U = ${w} / 230 = ${fr(w / 230)} A.`);
    } },
    { id: "ib-cal", palier: 2, make: (c) => {
      const w = c.pick([1500, 2000, 3000, 3500, 4000]);
      const ib = w / 230, cal = [10, 16, 20, 25, 32].find((x) => x >= ib)!;
      return choice(c, `${w} W en 230 V. Plus petit calibre de disjoncteur qui convient ?`, `${cal} A`, ["10 A", "16 A", "20 A", "25 A", "32 A"].filter((x) => x !== `${cal} A`).slice(0, 3), `Ib = ${fr(ib)} A : le calibre doit être au moins égal, soit ${cal} A.`);
    } },
    { id: "ib-somme", palier: 3, make: ({ pick }) => {
      const a = pick([1000, 1500]), b = pick([2000, 2500]);
      return numq(`Un radiateur de ${a} W et un autre de ${b} W sur le même circuit 230 V. Courant total ?`, "A", (a + b) / 230, `Les puissances s'additionnent : ${a + b} W, donc Ib = ${a + b} / 230 = ${fr((a + b) / 230)} A.`);
    } },
  ],
  chute: [
    { id: "ch-pct", palier: 1, make: ({ pick }) => {
      const du = pick([2.3, 4.6, 6.9, 9.2, 11.5]);
      return numq(`On mesure ${fr(du)} V de chute sur un circuit 230 V. Combien de pour cent ?`, "%", (du / 230) * 100, `${fr(du)} / 230 × 100 = ${fr(du / 230 * 100)} %.`);
    } },
    { id: "ch-ok", palier: 2, make: (c) => {
      const du = c.pick([4.6, 6.9, 9.2]), what = c.pick(["éclairage", "prises"] as const);
      const pct = (du / 230) * 100, max = what === "éclairage" ? 3 : 5;
      return choice(c, `Circuit ${what} : ${fr(du)} V de chute sur 230 V. Conforme ?`, pct <= max ? "Oui" : "Non, il faut une plus grosse section", ["Oui", "Non, il faut une plus grosse section", "Seulement la nuit"], `${fr(pct)} % pour ${max} % maximum en ${what}.`);
    } },
    { id: "ch-1", palier: 1, make: ({ pick }) => {
      const [w, l, sec] = pick<[number, number, number]>([[2000, 30, 1.5], [2000, 50, 2.5], [3000, 25, 2.5], [1500, 40, 1.5], [3680, 20, 2.5], [7200, 15, 6], [1000, 60, 1.5], [2300, 35, 2.5]]);
      const i = w / 230, p = ((2 * 0.0225 * l * i) / sec / 230) * 100;
      return numq(`${fr(w, 0)} W en 230 V, ${l} m de câble cuivre en ${fr(sec)} mm². Chute de tension en % ? (ρ = 0,0225)`, "%", p, `I = ${fr(i)} A ; ΔU = 2 × 0,0225 × ${l} × ${fr(i)} / ${fr(sec)} = ${fr(p * 2.3)} V, soit ${fr(p)} %.`);
    } },
    { id: "ch-v", palier: 2, make: ({ pick }) => {
      const l = pick([20, 30, 40]), i = pick([10, 16]), sec = pick([1.5, 2.5]);
      const du = (2 * 0.0225 * l * i) / sec;
      return numq(`${i} A dans ${l} m de câble en ${fr(sec)} mm². Chute de tension en volts ? (ρ = 0,0225)`, "V", du, `ΔU = 2 × ρ × L × I / S = 2 × 0,0225 × ${l} × ${i} / ${fr(sec)} = ${fr(du)} V. Le 2 compte l'aller et le retour.`);
    } },
    { id: "ch-lmax", palier: 3, make: ({ pick }) => {
      const i = pick([10, 16]), sec = pick([1.5, 2.5]);
      const lmax = (0.05 * 230 * sec) / (2 * 0.0225 * i);
      return numq(`Prises, ${i} A, câble de ${fr(sec)} mm². Longueur maximale pour rester sous 5 % de chute ? (ρ = 0,0225)`, "m", lmax, `5 % de 230 V = 11,5 V. L = ΔU × S / (2 × ρ × I) = 11,5 × ${fr(sec)} / (2 × 0,0225 × ${i}) = ${fr(lmax)} m.`);
    } },
  ],
  terre: [
    { id: "te-ra", palier: 1, make: ({ pick }) => {
      const ul = pick([50, 25]), idn = pick([30, 300, 500]);
      return numq(`UL = ${ul} V, différentiel ${idn} mA. Valeur maximale de la prise de terre RA ?`, "Ω", ul / (idn / 1000), `RA ≤ UL / IΔn = ${ul} / ${fr(idn / 1000, 3)} = ${fr(ul / (idn / 1000))} Ω.`);
    } },
    { id: "te-ok", palier: 3, make: (c) => {
      const ra = c.pick([30, 80, 150, 200]), idn = c.pick([300, 500]);
      const max = 50 / (idn / 1000);
      return choice(c, `Terre mesurée à ${ra} Ω, différentiel ${idn} mA, local sec. L'installation est-elle protégée ?`, ra <= max ? "Oui" : "Non, il faut une meilleure terre ou un différentiel plus sensible", ["Oui", "Non, il faut une meilleure terre ou un différentiel plus sensible", "Impossible à savoir"], `RA max = 50 / ${fr(idn / 1000, 3)} = ${fr(max)} Ω. ${ra} Ω ${ra <= max ? "convient" : "est trop élevé"}.`);
    } },
  ],
  contact: [
    { id: "ct-uc", palier: 2, make: ({ pick }) => {
      const ra = pick([10, 20, 30, 50, 100]), rb = pick([10, 20]);
      return numq(`Schéma TT, défaut franc phase-carcasse. RA = ${ra} Ω, RB = ${rb} Ω, U0 = 230 V. Tension de contact Uc ?`, "V", (230 * ra) / (ra + rb), `Uc = U0 × RA / (RA + RB) = 230 × ${ra} / ${ra + rb} = ${fr(230 * ra / (ra + rb))} V.`);
    } },
  ],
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
