import type { QuizQuestion } from "../niveau-1/cours";
import type { Montage } from "../niveau-1/montages";
import type { ConceptionMission } from "@/engine/conceptions";

/**
 * Le boss d'un chapitre : tout ce qu'il contient est à lui. Ses questions, son schéma
 * et son montage ne servent nulle part ailleurs (ni quiz, ni missions, ni établi).
 */
export interface BossContent {
  level: number;
  chapter: number;
  /** Nom du boss, affiché sur la carte du combat. */
  name: string;
  /** Une phrase d'ambiance : ce que le boss met à l'épreuve. */
  pitch: string;
  /** Au moins 10 questions difficiles : chaque combat en tire 8. */
  quiz: Omit<QuizQuestion, "chapitre">[];
  mission: ConceptionMission;
  montage: Montage;
}
