/**
 * Les leçons interactives : une leçon = une notion du niveau, découpée en écrans.
 * Chaque écran tient sur la hauteur de l'écran, sans défilement. Ce qui est entre ** est mis en gras.
 */
export type Ecran =
  /** Une notion : quelques paragraphes courts, avec un schéma ou une formule à côté. */
  | { k: "notion"; titre: string; texte: string[]; schema?: string; legende?: string; formule?: string; sous?: string; rappel?: boolean }
  /** Une erreur classique, mise en avant. */
  | { k: "piege"; titre: string; texte: string[]; schema?: string; legende?: string }
  /** Une question à choix : on avance quand on a trouvé. Chaque mauvaise réponse compte une erreur. */
  | { k: "qcm"; titre?: string; question: string; options: string[]; answer: number; explain: string; schema?: string; legende?: string }
  /**
   * Un calcul : on tape la valeur, l'unité est donnée. Les préfixes k, M, m, µ (ou u), n, p sont acceptés.
   * tol = écart relatif accepté (2 % par défaut). L'indice s'ouvre après une erreur, la solution après deux.
   */
  | { k: "calcul"; titre?: string; enonce: string; unite: string; reponse: number; tol?: number; aide: string; solution: string[]; schema?: string; legende?: string }
  /** Un exemple résolu pas à pas : chaque clic dévoile l'étape suivante. */
  | { k: "exemple"; titre: string; enonce: string; etapes: string[]; schema?: string; legende?: string }
  /** Un mini-labo : un circuit vivant à régler. S'il a un but, on avance quand il est atteint. */
  | { k: "labo"; titre: string; consigne: string; labo: string; but?: string; texte?: string[] }
  /** Le fil rouge : l'étape de la radio que l'on construit dans cette leçon. */
  | { k: "radio"; titre: string; texte: string[]; schema?: string; legende?: string }
  /** Le bilan de la leçon, ce qu'il faut retenir. */
  | { k: "bilan"; points: string[]; suite?: string };

export interface Lecon {
  /** Repère de la leçon : la section puis une lettre, par exemple « 2F ». */
  ref: string;
  /** Section du niveau (1 à 10). */
  section: number;
  title: string;
  minutes: number;
  /** Ce que la leçon apprend, en une phrase. */
  goal: string;
  /** Leçon « Pour aller plus loin » : conseillée, mais pas exigée pour valider la section. */
  plus?: boolean;
  ecrans: Ecran[];
}

/** Petits constructeurs pour écrire les leçons sans répéter la structure. */
export const notion = (titre: string, texte: string[], o: { schema?: string; legende?: string; formule?: string; sous?: string } = {}): Ecran => ({ k: "notion", titre, texte, ...o });
export const piege = (titre: string, texte: string[], o: { schema?: string; legende?: string } = {}): Ecran => ({ k: "piege", titre, texte, ...o });
export const qcm = (question: string, options: string[], answer: number, explain: string, o: { titre?: string; schema?: string; legende?: string } = {}): Ecran => ({ k: "qcm", question, options, answer, explain, ...o });
export const calcul = (enonce: string, reponse: number, unite: string, aide: string, solution: string[], o: { titre?: string; tol?: number; schema?: string; legende?: string } = {}): Ecran => ({ k: "calcul", enonce, reponse, unite, aide, solution, ...o });
export const exemple = (titre: string, enonce: string, etapes: string[], o: { schema?: string; legende?: string } = {}): Ecran => ({ k: "exemple", titre, enonce, etapes, ...o });
export const labo = (titre: string, labo: string, consigne: string, o: { but?: string; texte?: string[] } = {}): Ecran => ({ k: "labo", titre, labo, consigne, ...o });
export const radio = (titre: string, texte: string[], o: { schema?: string; legende?: string } = {}): Ecran => ({ k: "radio", titre, texte, ...o });
export const bilan = (...points: string[]): Ecran => ({ k: "bilan", points });
/** Ouverture d'une leçon : ce que l'on sait déjà, avant d'ajouter une idée. */
export const rappel = (texte: string[], o: { schema?: string; legende?: string } = {}): Ecran => ({ k: "notion", titre: "D'où l'on vient", texte, rappel: true, ...o });
/** Bilan qui annonce la leçon suivante : « suite » dit la question qu'elle traite. */
export const fin = (suite: string, ...points: string[]): Ecran => ({ k: "bilan", points, suite });

/** Lit une valeur tapée : « 4,7k », « 4.7 k », « 4k7 », « 0,33 », « 2e-3 », « 470µ ». */
export function parseValeur(s: string): number | null {
  const t = s.trim().replace(/\s+/g, "").replace(",", ".").replace("Ω", "").replace(/ohms?$/i, "");
  if (!t) return null;
  const mult: Record<string, number> = { G: 1e9, M: 1e6, k: 1e3, K: 1e3, m: 1e-3, u: 1e-6, "µ": 1e-6, "μ": 1e-6, n: 1e-9, p: 1e-12 };
  // Notation « 4k7 » : le préfixe tient lieu de virgule.
  const mid = /^(-?\d+)([GMkKmuµμnpR])(\d+)$/.exec(t);
  if (mid) return Number(`${mid[1]}.${mid[3]}`) * (mid[2] === "R" ? 1 : mult[mid[2]]);
  const m = /^(-?\d*\.?\d+(?:e-?\d+)?)([GMkKmuµμnp]?)$/.exec(t);
  if (!m) return null;
  const v = Number(m[1]) * (m[2] ? mult[m[2]] : 1);
  return Number.isFinite(v) ? v : null;
}

/** Une réponse est juste si elle tombe dans la tolérance relative (ou absolue pour une réponse nulle). */
export function juste(v: number, attendu: number, tol = 0.02): boolean {
  if (attendu === 0) return Math.abs(v) <= tol;
  return Math.abs(v - attendu) <= Math.abs(attendu) * tol;
}

/** Étoiles d'une leçon selon le nombre d'erreurs. */
export const etoiles = (erreurs: number) => (erreurs === 0 ? 3 : erreurs <= 2 ? 2 : 1);
