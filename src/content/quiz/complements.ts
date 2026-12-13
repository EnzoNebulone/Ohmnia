/** Questions complémentaires des sections 1, 9 et 10 du niveau 1. */
import type { QuizQuestion } from "../niveau-1/cours";

const q = (chapitre: number, question: string, options: string[], answer: number, explain: string): QuizQuestion => ({ chapitre, question, options, answer, explain });

export const QUIZ_1_COMPLEMENTS: QuizQuestion[] = [
  q(3, "Un relais 5 V a une bobine de 100 Ω. Courant de commande ?", ["50 mA", "500 mA", "5 mA", "20 mA"], 0, "I = 5 / 100 = 0,05 A."),
  q(3, "Que signifie NO pour un bouton poussoir ?", ["Normalement ouvert : il ferme quand on appuie", "Normalement fermé", "Non opérationnel", "Non orienté"], 0, "NO = normally open."),
  q(3, "Pourquoi un fusible temporisé sur un transformateur ?", ["Pour supporter l'appel de courant à la mise sous tension", "Pour couper plus vite", "Pour réduire la tension", "Pour protéger contre la foudre"], 0, "Le transformateur et les condensateurs appellent un fort courant bref au démarrage."),
  q(3, "Une CTN chauffe. Sa résistance…", ["Baisse", "Monte", "Ne change pas", "Devient infinie"], 0, "Coefficient de température négatif."),
  q(3, "Un potentiomètre de 10 kΩ en diviseur sur 10 V, curseur au quart côté masse. Tension de sortie ?", ["2,5 V", "7,5 V", "5 V", "0 V"], 0, "Le curseur prend la fraction de la tension correspondant à sa position : 10 × 1/4."),
  q(3, "Un quartz sert à…", ["Fixer une fréquence très précise", "Stocker de l'énergie", "Redresser le courant", "Protéger contre les surtensions"], 0, "C'est un résonateur mécanique d'une très grande stabilité."),
  q(3, "Les contacts d'un bouton rebondissent. Conséquence pour un compteur logique ?", ["Il compte plusieurs appuis au lieu d'un", "Rien", "Il s'arrête", "Il compte à l'envers"], 0, "D'où l'anti-rebond, par RC ou logiciel."),
  q(10, "« 222 » sur un condensateur céramique ?", ["2,2 nF", "222 pF", "22 nF", "2,2 µF"], 0, "22 suivi de 2 zéros = 2 200 pF = 2,2 nF."),
  q(10, "« 105J » sur un condensateur film ?", ["1 µF à ±5 %", "105 pF à ±5 %", "10 nF à ±10 %", "1 nF"], 0, "10 suivi de 5 zéros = 1 000 000 pF = 1 µF ; J = ±5 %."),
  q(10, "Taille d'un boîtier CMS 1206 ?", ["Environ 3,2 × 1,6 mm", "12 × 6 mm", "1,2 × 0,6 mm", "0,12 × 0,06 mm"], 0, "0,12 × 0,06 pouce."),
  q(10, "Quel boîtier se monte sur un radiateur avec une vis ?", ["TO-220", "TO-92", "SOT-23", "0805"], 0, "Sa semelle métallique évacue la chaleur."),
  q(10, "Sur un condensateur au tantale, la marque repère…", ["La borne +", "La borne −", "La tension", "La date"], 0, "C'est l'inverse des électrolytiques aluminium : prudence."),
  q(1, "Quel est le fil rouge du niveau 1 ?", ["Un poste de radio, monté module par module", "Une console de jeux", "Un robot", "Il n'y en a pas"], 0, "Chaque section apporte un module ; la certification assemble la radio."),
  q(1, "Avant de faire confiance à un résultat, on vérifie d'abord…", ["L'ordre de grandeur : est-il plausible ?", "La troisième décimale", "La couleur des fils", "Le prix des pièces"], 0, "Une estimation rapide attrape les erreurs de préfixe avant tout calcul détaillé (leçon 1E)."),
];
