export interface Fiche {
  title: string;
  /** Paragraphes ; le texte entre ** est mis en gras. */
  body: string[];
}

export const FICHES: Fiche[] = [
  {
    title: "Tension, courant, résistance",
    body: [
      "La **tension U** (en volts, V) pousse les charges. Le **courant I** (en ampères, A) est leur débit. La **résistance R** (en ohms, Ω) freine ce débit.",
      "Image utile : une pompe (la pile), un débit d'eau (le courant) et un tuyau étroit (la résistance).",
    ],
  },
  {
    title: "La loi d'Ohm",
    body: [
      "**U = R × I**, donc I = U / R et R = U / I.",
      "Exemple : 9 V sur 1 000 Ω donnent I = 9 / 1 000 = 0,009 A, soit 9 mA. Travaille en volts, ohms et ampères, puis convertis (1 A = 1 000 mA).",
    ],
  },
  {
    title: "Puissance et échauffement",
    body: [
      "**P = U × I = R × I²**, en watts.",
      "Une résistance courante est prévue pour 0,25 W. Au-delà, elle chauffe, noircit puis se coupe. Vérifie toujours la puissance qu'elle dissipe.",
    ],
  },
  {
    title: "Brancher une LED",
    body: [
      "Une LED a une tension de seuil Uf : environ 2 V pour une rouge, 3 V pour une bleue ou une blanche. Elle fonctionne bien vers 15 à 20 mA et grille au-delà d'environ 30 mA.",
      "On la protège par une résistance en série : **R = (U − Uf) / I**. Elle ne conduit que dans un sens : anode (patte longue) côté +.",
    ],
  },
];

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
}

export const QUIZ: QuizQuestion[] = [
  { question: "Une résistance de 100 Ω est traversée par 50 mA. Quelle tension à ses bornes ?", options: ["0,5 V", "5 V", "2 V", "50 V"], answer: 1 },
  {
    question: "Pourquoi place-t-on une résistance en série avec une LED ?",
    options: ["Pour augmenter la luminosité", "Pour limiter le courant", "Pour inverser la polarité", "Elle ne sert à rien"],
    answer: 1,
  },
  { question: "Alimentation 5 V, LED rouge (Uf = 2 V), 10 mA visés. Quelle résistance ?", options: ["200 Ω", "500 Ω", "300 Ω", "3 kΩ"], answer: 2 },
];
