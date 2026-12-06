/** Générateur de questions pour les défis de calcul. */
import { LEDS, type LedColor } from "./leds";
import { BAND_COLORS, E12, colorBands, formatOhms } from "./e12";

export type DefiKind = "courant" | "resistance" | "tension" | "led" | "puissance" | "couleurs" | "serie" | "parallele" | "diviseur" | "autonomie" | "rc"
  | "corps" | "regles" | "ib" | "chute" | "terre" | "contact";

export interface DefiQuestion {
  text: string;
  unit: "mA" | "Ω" | "V" | "W" | "h" | "ms" | "A" | "%" | "";
  /** Réponse numérique, ou indice de la bonne option pour une question à choix. */
  answer: number;
  /** Question à choix : les propositions, dans l'ordre affiché. */
  options?: string[];
  /** Anneaux à afficher pour les questions de code couleur. */
  bands?: string[];
}

export interface DefiDef {
  id: string;
  title: string;
  pitch: string;
  /** Questions tirées dans ces familles. */
  kinds: DefiKind[];
  /** « chrono » : 60 s pour un maximum de réponses. « serie » : 10 questions sans chrono. */
  mode: "chrono" | "serie";
  /** Niveau du parcours (1 par défaut). */
  level?: number;
}

export const DEFIS: DefiDef[] = [
  { id: "eclair", title: "Calcul éclair", pitch: "Tout le niveau 1 mélangé, 60 secondes chrono. C'est le défi qui compte pour la certification.", kinds: ["courant", "resistance", "tension", "led", "puissance"], mode: "chrono" },
  { id: "courant", title: "Trouver le courant", pitch: "I = U / R, dix fois de suite, sans chrono.", kinds: ["courant"], mode: "serie" },
  { id: "resistance", title: "Trouver la résistance", pitch: "R = U / I, avec des courants en milliampères.", kinds: ["resistance"], mode: "serie" },
  { id: "tension", title: "Trouver la tension", pitch: "U = R × I aux bornes d'une résistance.", kinds: ["tension"], mode: "serie" },
  { id: "led", title: "Résistance de LED", pitch: "R = (U − Uf) / I pour protéger une LED.", kinds: ["led"], mode: "serie" },
  { id: "puissance", title: "Puissance", pitch: "P = U × I : combien de watts consomme l'appareil ?", kinds: ["puissance"], mode: "serie" },
  { id: "assoc", title: "Série et parallèle", pitch: "Résistances équivalentes : on additionne, ou on fait produit sur somme.", kinds: ["serie", "parallele"], mode: "serie" },
  { id: "diviseur", title: "Pont diviseur", pitch: "Vs = Ve × R2 / (R1 + R2), sur des valeurs E12.", kinds: ["diviseur"], mode: "serie" },
  { id: "autonomie", title: "Autonomie", pitch: "Combien d'heures tient la pile ? Capacité en mAh divisée par le courant.", kinds: ["autonomie"], mode: "serie" },
  { id: "rc", title: "Constante de temps", pitch: "τ = R × C : attention aux microfarads.", kinds: ["rc"], mode: "serie" },
  { id: "expert", title: "Fondamentaux complets", pitch: "Tout le parcours mélangé, 60 secondes chrono. Pour viser plus haut que le Calcul éclair.", kinds: ["courant", "resistance", "tension", "led", "puissance", "serie", "parallele", "diviseur", "autonomie", "rc"], mode: "chrono" },
  { id: "couleurs", title: "Code couleur", pitch: "Lis les anneaux d'une résistance et donne sa valeur en ohms.", kinds: ["couleurs"], mode: "serie" },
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
export const COLOR_NAMES = ["noir", "marron", "rouge", "orange", "jaune", "vert", "bleu", "violet", "gris", "blanc"];
export const colorName = (hex: string) => COLOR_NAMES[BAND_COLORS.indexOf(hex)] ?? "or";

const fr = (x: number) => x.toLocaleString("fr-FR", { maximumFractionDigits: 2 });

function make(kind: DefiKind, rand: () => number): DefiQuestion {
  const pick = <T,>(a: T[]): T => a[Math.floor(rand() * a.length)];
  switch (kind) {
    case "courant": {
      const u = pick([5, 9, 12, 24]);
      const r = pick([100, 220, 470, 1000, 2200]);
      return { text: `Une résistance de ${formatOhms(r)} est branchée sur ${u} V. Quel courant la traverse ?`, unit: "mA", answer: (u / r) * 1000 };
    }
    case "resistance": {
      const u = pick([5, 9, 12, 24]);
      const i = pick([5, 10, 20, 40, 50]);
      return { text: `Sous ${u} V, on mesure ${i} mA. Quelle est la résistance ?`, unit: "Ω", answer: u / (i / 1000) };
    }
    case "tension": {
      const r = pick([10, 47, 100, 220]);
      const i = pick([10, 20, 50, 100]);
      return { text: `Un courant de ${i} mA traverse ${r} Ω. Quelle tension à ses bornes ?`, unit: "V", answer: (r * i) / 1000 };
    }
    case "led": {
      const u = pick([5, 9, 12]);
      const color = pick<LedColor>(["rouge", "vert", "bleu"]);
      const led = LEDS[color];
      const i = pick([10, 15, 20]);
      return {
        text: `Alimentation ${u} V, LED ${led.name.toLowerCase()} (Uf ${fr(led.forwardVolts)} V), ${i} mA visés. Quelle résistance de limitation ?`,
        unit: "Ω",
        answer: (u - led.forwardVolts) / (i / 1000),
      };
    }
    case "puissance": {
      const u = pick([5, 12, 24]);
      const i = pick([100, 250, 500, 2000]);
      return { text: `Un appareil consomme ${i} mA sous ${u} V. Quelle puissance ?`, unit: "W", answer: (u * i) / 1000 };
    }
    case "serie": {
      const a = pick([100, 220, 330, 470, 1000]);
      const b = pick([150, 220, 680, 1000, 2200]);
      return { text: `${formatOhms(a)} et ${formatOhms(b)} en série. Résistance équivalente ?`, unit: "Ω", answer: a + b };
    }
    case "parallele": {
      const [a, b] = pick([[100, 100], [220, 220], [1000, 1000], [300, 600], [1000, 4000], [2200, 2200], [600, 1200]]);
      return { text: `${formatOhms(a)} et ${formatOhms(b)} en parallèle. Résistance équivalente ?`, unit: "Ω", answer: (a * b) / (a + b) };
    }
    case "diviseur": {
      const ve = pick([5, 9, 12, 24]);
      const [r1, r2] = pick([[1000, 1000], [2200, 1000], [10000, 4700], [6800, 3300], [4700, 4700], [3300, 1000]]);
      return { text: `Pont diviseur sur ${ve} V : R1 = ${formatOhms(r1)} côté +, R2 = ${formatOhms(r2)} côté −. Tension au point milieu ?`, unit: "V", answer: (ve * r2) / (r1 + r2) };
    }
    case "autonomie": {
      const cap = pick([500, 1000, 2000, 2500, 3000]);
      const i = pick([10, 20, 50, 100, 250]);
      return { text: `Batterie de ${cap} mAh, montage qui consomme ${i} mA. Autonomie théorique ?`, unit: "h", answer: cap / i };
    }
    case "rc": {
      const r = pick([1000, 4700, 10000, 47000, 100000]);
      const c = pick([1, 10, 47, 100, 470]);
      return { text: `R = ${formatOhms(r)}, C = ${c} µF. Constante de temps τ en millisecondes ?`, unit: "ms", answer: (r * c) / 1000 };
    }
    case "corps": {
      const u = pick([24, 50, 120, 230, 400]);
      const r = pick([1000, 1500, 2000, 5000]);
      return { text: `Contact main-main sous ${u} V, résistance du corps ${formatOhms(r)}. Quel courant traverse la personne ?`, unit: "mA", answer: (u / r) * 1000 };
    }
    case "regles": {
      const [text, opts] = pick(REGLES);
      const order = shuffle([0, 1, 2, 3], rand);
      return { text, unit: "", answer: order.indexOf(0), options: order.map((k) => opts[k]) };
    }
    case "ib": {
      const [w, what] = pick<[number, string]>([[1000, "un radiateur de 1 000 W"], [1500, "un sèche-serviettes de 1 500 W"], [2000, "un radiateur de 2 000 W"], [2300, "un lave-linge de 2 300 W"], [3000, "un chauffe-eau de 3 000 W"], [3500, "un four de 3 500 W"], [4600, "une pompe à chaleur de 4 600 W"], [7200, "une plaque de 7 200 W"]]);
      return { text: `En 230 V, ${what}. Courant d'emploi Ib ?`, unit: "A", answer: w / 230 };
    }
    case "chute": {
      const [w, l, sec] = pick<[number, number, number]>([[2000, 30, 1.5], [2000, 50, 2.5], [3000, 25, 2.5], [1500, 40, 1.5], [3680, 20, 2.5], [7200, 15, 6], [1000, 60, 1.5], [2300, 35, 2.5]]);
      const i = w / 230;
      return { text: `${fr(w)} W en 230 V, ${l} m de câble cuivre en ${fr(sec)} mm². Chute de tension en % ? (ρ = 0,0225)`, unit: "%", answer: ((2 * 0.0225 * l * i) / sec / 230) * 100 };
    }
    case "terre": {
      const ul = pick([50, 25]);
      const idn = pick([30, 300, 500]);
      return { text: `UL = ${ul} V, différentiel ${idn} mA. Valeur maximale de la prise de terre RA ?`, unit: "Ω", answer: ul / (idn / 1000) };
    }
    case "contact": {
      const ra = pick([10, 20, 30, 50, 100]);
      const rb = pick([10, 20]);
      return { text: `Schéma TT, défaut franc phase-carcasse. RA = ${ra} Ω, RB = ${rb} Ω, U0 = 230 V. Tension de contact Uc ?`, unit: "V", answer: (230 * ra) / (ra + rb) };
    }
    case "couleurs": {
      const r = pick(E12.slice(0, -1));
      const bands = colorBands(r);
      return { text: `Anneaux : ${bands.map(colorName).join(", ")}. Quelle valeur ?`, unit: "Ω", answer: r, bands };
    }
  }
}

function shuffle<T>(a: T[], rand: () => number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export const defisOf = (level: number) => DEFIS.filter((d) => (d.level ?? 1) === level);

export function generateQuestion(rand: () => number = Math.random, kinds: DefiKind[] = DEFIS[0].kinds): DefiQuestion {
  return make(kinds[Math.floor(rand() * kinds.length)], rand);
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
