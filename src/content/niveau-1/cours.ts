/** Contenu du cours du niveau 1. Dans les textes, ce qui est entre ** est mis en gras. */
import { FICHES_PLUS, QUIZ_PLUS } from "./chapitres";
import { QUIZ_1_POOL } from "../quiz/plus";
export type Bloc =
  | { kind: "p"; text: string }
  | { kind: "formule"; text: string; legende?: string }
  | { kind: "exemple"; title?: string; steps: string[] }
  | { kind: "attention"; text: string }
  | { kind: "liste"; items: string[] };

/** Les chapitres du parcours Fondamentaux, dans l'ordre. */
export const CHAPITRES = [
  "Grandeurs et loi d'Ohm",
  "Lire un schéma et câbler",
  "Mesurer au multimètre",
  "Circuits série et parallèle",
  "Diviseur de tension",
  "Énergie et sources",
  "Le condensateur",
  "Dépanner avec méthode",
];

export interface Fiche {
  /** Numéro de chapitre, à partir de 1. */
  chapitre: number;
  title: string;
  minutes: number;
  /** Une phrase : ce que la fiche apprend. */
  goal: string;
  blocs: Bloc[];
  /** Les points à retenir, affichés en fin de fiche. */
  retenir: string[];
}

const FICHES_BASE: Fiche[] = [
  {
    chapitre: 1,
    title: "Tension, courant, résistance",
    minutes: 2,
    goal: "Savoir ce que mesurent les volts, les ampères et les ohms.",
    blocs: [
      { kind: "p", text: "Trois grandeurs décrivent tout circuit simple. Pense à un circuit d'eau : une **pompe**, un **débit** et un **tuyau plus ou moins étroit**." },
      {
        kind: "liste",
        items: [
          "**Tension U**, en volts (V) : la poussée de la pompe. C'est la pile ou l'alimentation qui la fournit.",
          "**Courant I**, en ampères (A) : le débit de charges qui circule. On parle souvent en milliampères (1 A = 1 000 mA).",
          "**Résistance R**, en ohms (Ω) : le frein. Plus elle est grande, moins le courant passe.",
        ],
      },
      { kind: "attention", text: "La tension se mesure **entre deux points** (multimètre en parallèle). Le courant se mesure **à travers** le circuit (multimètre en série)." },
    ],
    retenir: ["U pousse, I circule, R freine.", "1 A = 1 000 mA ; 1 kΩ = 1 000 Ω."],
  },
  {
    chapitre: 1,
    title: "La loi d'Ohm",
    minutes: 2,
    goal: "Calculer une grandeur quand on connaît les deux autres.",
    blocs: [
      { kind: "formule", text: "U = R × I", legende: "donc I = U / R et R = U / I" },
      { kind: "p", text: "Calcule toujours en **volts, ohms et ampères**, puis convertis le résultat en mA à la fin. C'est là que se glissent la plupart des erreurs." },
      { kind: "exemple", title: "9 V sur une résistance de 1 kΩ", steps: ["R = 1 kΩ = 1 000 Ω", "I = U / R = 9 / 1 000 = 0,009 A", "0,009 A × 1 000 = **9 mA**"] },
      { kind: "exemple", title: "Quelle résistance pour 20 mA sous 12 V ?", steps: ["I = 20 mA = 0,02 A", "R = U / I = 12 / 0,02 = **600 Ω**"] },
    ],
    retenir: ["U = R × I.", "Convertis en unités de base avant de calculer."],
  },
  {
    chapitre: 1,
    title: "Puissance et échauffement",
    minutes: 2,
    goal: "Vérifier qu'un composant ne va pas chauffer jusqu'à casser.",
    blocs: [
      { kind: "formule", text: "P = U × I = R × I²", legende: "en watts (W)" },
      { kind: "p", text: "Tout composant traversé par un courant transforme une partie de l'énergie en **chaleur**. Une résistance courante est prévue pour **0,25 W** (un quart de watt)." },
      { kind: "exemple", title: "470 Ω traversée par 30 mA", steps: ["I = 0,03 A", "P = R × I² = 470 × 0,03² = 470 × 0,0009", "P ≈ **0,42 W** : trop pour une résistance de 0,25 W"] },
      { kind: "attention", text: "Au-delà de sa puissance maximale, la résistance chauffe, noircit puis se coupe. Garde une marge : vise la moitié de la puissance maximale." },
    ],
    retenir: ["P = R × I².", "Résistance standard : 0,25 W maximum, vise moins de 0,12 W."],
  },
  {
    chapitre: 1,
    title: "Brancher une LED",
    minutes: 3,
    goal: "Choisir la résistance qui protège une LED.",
    blocs: [
      { kind: "p", text: "Une LED a une **tension de seuil Uf** : en dessous, elle reste éteinte ; au-dessus, le courant grimpe très vite. Seule, elle se détruirait. On la protège par une **résistance en série**." },
      {
        kind: "liste",
        items: [
          "Uf ≈ **2 V** pour une rouge, 2,1 V pour une jaune, 2,2 V pour une verte, **3 V** pour une bleue ou une blanche.",
          "Courant de travail : **15 à 20 mA**. Elle grille au-delà d'environ **30 mA**.",
          "Elle ne conduit que dans un sens : **anode (patte longue) côté +**.",
        ],
      },
      { kind: "formule", text: "R = (U − Uf) / I", legende: "la résistance « absorbe » la tension en trop" },
      { kind: "exemple", title: "LED rouge sur 9 V, 15 mA visés", steps: ["U − Uf = 9 − 2 = 7 V", "R = 7 / 0,015 ≈ 467 Ω", "Valeur normalisée la plus proche : **470 Ω**", "P = 470 × 0,015² ≈ 0,1 W : la résistance tient"] },
      { kind: "attention", text: "Plusieurs LED en série : additionne leurs Uf. Trois rouges = 6 V à retrancher." },
    ],
    retenir: ["R = (U − Uf) / I, puis la valeur E12 juste au-dessus.", "Patte longue côté +.", "Vérifie aussi la puissance de la résistance."],
  },
];

export interface QuizQuestion {
  chapitre: number;
  question: string;
  options: string[];
  answer: number;
  /** Explication montrée après la réponse. */
  explain: string;
}

const QUIZ_BASE: QuizQuestion[] = [
  { chapitre: 1, question: "Une résistance de 100 Ω est traversée par 50 mA. Quelle tension à ses bornes ?", options: ["0,5 V", "5 V", "2 V", "50 V"], answer: 1, explain: "U = R × I = 100 × 0,05 = 5 V." },
  {
    chapitre: 1,
    question: "Pourquoi place-t-on une résistance en série avec une LED ?",
    options: ["Pour augmenter la luminosité", "Pour limiter le courant", "Pour inverser la polarité", "Elle ne sert à rien"],
    answer: 1,
    explain: "Sans elle, le courant monte jusqu'à faire griller la LED.",
  },
  { chapitre: 1, question: "Alimentation 5 V, LED rouge (Uf = 2 V), 10 mA visés. Quelle résistance ?", options: ["200 Ω", "500 Ω", "300 Ω", "3 kΩ"], answer: 2, explain: "R = (5 − 2) / 0,01 = 300 Ω." },
];

/** L'ordre des fiches compte : la progression enregistre leur position. */
export const FICHES: Fiche[] = [...FICHES_BASE, ...FICHES_PLUS];
export const QUIZ: QuizQuestion[] = [...QUIZ_BASE, ...QUIZ_PLUS, ...QUIZ_1_POOL];
