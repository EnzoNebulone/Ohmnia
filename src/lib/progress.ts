/**
 * Progression de l'apprenant. Stockée dans le navigateur pour l'instant ;
 * l'interface ProgressStore permettra de brancher une base de données.
 */
export interface Progress {
  xp: number;
  read: number[];
  quiz: Record<number, number>;
  missions: Record<string, number>;
  tries: Record<string, number>;
  bestDefi: number;
  badges: string[];
  certificates: Record<string, { date: string; code: string }>;
}

export const EMPTY_PROGRESS: Progress = {
  xp: 0, read: [], quiz: {}, missions: {}, tries: {}, bestDefi: 0, badges: [], certificates: {},
};

export interface ProgressStore {
  load(): Progress;
  save(p: Progress): void;
}

const KEY = "ohmnia-progress-v1";

export const localStore: ProgressStore = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...EMPTY_PROGRESS, ...JSON.parse(raw) } : EMPTY_PROGRESS;
    } catch {
      return EMPTY_PROGRESS;
    }
  },
  save(p) {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* stockage indisponible : la progression reste en mémoire */
    }
  },
};

export const XP_PER_LEVEL = 120;
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;

export interface Badge {
  id: string;
  name: string;
  description: string;
}

export const BADGES: Badge[] = [
  { id: "lumiere", name: "Première lumière", description: "Allumer une LED" },
  { id: "grille", name: "Odeur de brûlé", description: "Griller une LED (ça arrive)" },
  { id: "serie", name: "Guirlande", description: "Allumer 3 LED en série" },
  { id: "fiches", name: "Théorie en poche", description: "Lire les 4 fiches" },
  { id: "quiz", name: "Sans faute", description: "3 sur 3 au quiz" },
  { id: "parfait", name: "Du premier coup", description: "3 étoiles sur une mission" },
  { id: "mainsure", name: "Main sûre", description: "4 missions à 2 étoiles ou plus" },
  { id: "eclair", name: "Calcul éclair", description: "8 bonnes réponses au défi" },
];

export const LEVELS = [
  "Fondamentaux",
  "Sécurité et matériel",
  "Électricité domestique",
  "Électronique analogique",
  "Électronique numérique",
  "Électrotechnique",
  "Armoire et automatisme",
];
