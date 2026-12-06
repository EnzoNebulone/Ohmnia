/**
 * Questions du niveau 1 écrites avant la v2.1. Leur ordre ne doit pas changer :
 * les anciennes réponses enregistrées pointent sur leur position.
 * v2.2 : les chapitres 7 et 8 sont devenus 10 et 15 ; la question sur le sertissage a été remplacée.
 */
import type { QuizQuestion } from "./cours";

export const QUIZ_PLUS: QuizQuestion[] = [
  { chapitre: 2, question: "Sur un schéma, deux fils se croisent sans point. Sont-ils reliés ?", options: ["Oui", "Non", "Seulement en alternatif", "Ça dépend de la couleur"], answer: 1, explain: "Sans point de jonction, un croisement n'est pas une connexion." },
  { chapitre: 2, question: "Une résistance a ses pattes en b7 et e7. Que se passe-t-il ?", options: ["Elle fonctionne normalement", "Elle est court-circuitée", "Elle chauffe", "Elle double sa valeur"], answer: 1, explain: "b7 et e7 sont dans la même demi-colonne : ses deux pattes sont reliées." },
  { chapitre: 2, question: "Sur une breadboard, les deux longues lignes marquées + et − servent à…", options: ["Relier les composants entre eux", "Distribuer l'alimentation sur toute la plaque", "Fixer la plaque", "Mesurer la tension"], answer: 1, explain: "Les rails d'alimentation courent sur toute la longueur : on y branche la pile, et chaque composant vient s'y alimenter." },
  { chapitre: 3, question: "Comment branche-t-on un ampèremètre ?", options: ["En parallèle", "En série", "Entre + et − de la pile", "Hors tension"], answer: 1, explain: "Il doit être traversé par le courant : on ouvre le circuit et on l'insère en série." },
  { chapitre: 3, question: "L'ohmmètre affiche « OL » entre les deux bouts d'un fil. Le fil est…", options: ["Parfait", "Coupé", "En court-circuit", "Sous tension"], answer: 1, explain: "OL signifie résistance trop grande : il n'y a pas de continuité." },
  { chapitre: 3, question: "Pour mesurer une résistance dans un montage, il faut…", options: ["Être sous tension", "Couper l'alimentation", "Mettre le calibre A", "Inverser les sondes"], answer: 1, explain: "L'ohmmètre injecte son propre courant : le circuit doit être hors tension." },
  { chapitre: 4, question: "220 Ω et 330 Ω en série. Résistance équivalente ?", options: ["132 Ω", "550 Ω", "110 Ω", "726 Ω"], answer: 1, explain: "En série, on additionne : 220 + 330 = 550 Ω." },
  { chapitre: 4, question: "Deux résistances de 2,2 kΩ en parallèle. Résistance équivalente ?", options: ["4,4 kΩ", "2,2 kΩ", "1,1 kΩ", "0,5 kΩ"], answer: 2, explain: "Deux résistances égales en parallèle : la moitié, 1,1 kΩ." },
  { chapitre: 4, question: "Dans un nœud entrent 12 mA et 8 mA. Il sort une seule branche. Quel courant ?", options: ["4 mA", "20 mA", "96 mA", "10 mA"], answer: 1, explain: "Loi des nœuds : ce qui entre ressort, 12 + 8 = 20 mA." },
  { chapitre: 5, question: "Ve = 12 V, R1 = 10 kΩ, R2 = 10 kΩ. Tension au point milieu ?", options: ["12 V", "6 V", "4 V", "3 V"], answer: 1, explain: "Deux résistances égales : la moitié, 6 V." },
  { chapitre: 5, question: "Pourquoi ne pas alimenter un moteur avec un pont diviseur ?", options: ["Le moteur grille", "La tension chute dès qu'il consomme", "C'est interdit", "Le pont ne fonctionne qu'en alternatif"], answer: 1, explain: "Le courant tiré au point milieu fait chuter la tension : un pont fournit une référence, pas de la puissance." },
  { chapitre: 6, question: "Batterie de 2 000 mAh, montage à 100 mA. Autonomie théorique ?", options: ["2 h", "20 h", "200 h", "0,05 h"], answer: 1, explain: "2 000 / 100 = 20 h, avant marge de sécurité." },
  { chapitre: 6, question: "Quatre piles de 1,5 V en série donnent…", options: ["1,5 V", "6 V", "3 V", "0,375 V"], answer: 1, explain: "En série, les tensions s'additionnent : 4 × 1,5 = 6 V." },
  { chapitre: 10, question: "R = 1 kΩ, C = 470 µF. Constante de temps ?", options: ["0,47 s", "4,7 s", "47 ms", "470 s"], answer: 0, explain: "τ = 1 000 × 0,000 47 = 0,47 s." },
  { chapitre: 10, question: "Un condensateur électrolytique se monte…", options: ["Dans n'importe quel sens", "En respectant sa polarité", "Uniquement en alternatif", "Toujours en série"], answer: 1, explain: "Il est polarisé : la bande « − » va côté −." },
  { chapitre: 15, question: "LED éteinte. On mesure 9 V aux bornes d'un fil de liaison. Diagnostic ?", options: ["Le fil est en court-circuit", "Le fil est coupé ou mal enfoncé", "La pile est vide", "Tout est normal"], answer: 1, explain: "Un fil sain a 0 V à ses bornes. 9 V signifie qu'il est ouvert." },
  { chapitre: 15, question: "Première chose à vérifier sur un montage qui ne marche pas ?", options: ["Changer la LED", "L'alimentation", "Refaire tout le câblage", "Le multimètre"], answer: 1, explain: "Commence toujours par vérifier que le montage est bien alimenté." },
];
