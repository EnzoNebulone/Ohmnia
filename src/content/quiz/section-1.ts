/**
 * Quiz de la section 1 du niveau 1 (« Démarrer »), réécrit pour le débutant complet :
 * chaque question ne demande que ce que les leçons 1A à 1F ont expliqué
 * (boucle, conducteur et isolant, tension, courant, préfixes, lecture d'un schéma, plaque d'essai).
 * Ajoutées APRÈS les autres questions : la progression enregistre les questions par position.
 */
import type { QuizQuestion } from "../niveau-1/cours";

const q = (question: string, options: string[], answer: number, explain: string): QuizQuestion => ({ chapitre: 1, question, options, answer, explain });

export const QUIZ_1_S1: QuizQuestion[] = [
  // 1B · la boucle
  q("Pourquoi faut-il toujours deux fils entre une pile et une ampoule ?", ["Les charges partent par une borne et reviennent par l'autre : il faut une boucle", "Le second fil est un fil de secours", "Pour que l'ampoule brille deux fois plus", "Il n'en faut qu'un seul"], 0,
    "Un circuit est une boucle : un aller depuis une borne de la pile, un retour vers l'autre (leçon 1B)."),
  q("Lequel de ces matériaux est un isolant ?", ["Le cuivre", "Le caoutchouc", "L'aluminium", "L'or"], 1,
    "Les métaux sont conducteurs. Le caoutchouc, le plastique et le verre bloquent les charges (leçon 1B)."),
  q("Un fil est coupé à un seul endroit de la boucle. L'ampoule…", ["Brille moins fort", "Reste éteinte : le circuit est ouvert", "Brille normalement", "Brille seulement d'un côté"], 1,
    "Comme une chaîne de vélo cassée : une seule coupure suffit pour que plus rien ne circule (leçon 1B)."),
  // 1C · la tension
  q("Dans quelle unité mesure-t-on une tension ?", ["En volts (V)", "En ampères (A)", "En mètres", "En watts"], 0,
    "La tension, notée U, se mesure en volts. Le courant, lui, se mesure en ampères (leçon 1C)."),
  q("Trois piles de 1,5 V sont à la file, toutes dans le même sens. Quelle tension obtient-on ?", ["1,5 V", "3 V", "4,5 V", "9 V"], 2,
    "Dans le même sens, les tensions s'ajoutent : 1,5 + 1,5 + 1,5 = 4,5 V (leçon 1C)."),
  q("Deux piles de 1,5 V sont à la file, mais l'une est à l'envers. Quelle tension reste-t-il ?", ["3 V", "1,5 V", "0 V", "0,75 V"], 2,
    "La pile retournée pousse dans l'autre sens : 1,5 − 1,5 = 0 V (leçon 1C)."),
  // 1D · le courant
  q("Dans quelle unité mesure-t-on un courant ?", ["En volts (V)", "En ampères (A)", "En kilos", "En secondes"], 1,
    "Le courant, noté I, se mesure en ampères. C'est le débit des charges (leçon 1D)."),
  q("Une boucle n'a qu'un seul chemin. On lit 0,3 A avant l'ampoule. Combien lit-on après l'ampoule ?", ["0 A : l'ampoule a tout pris", "0,15 A", "0,3 A : le courant est le même partout", "0,6 A"], 2,
    "L'ampoule ne consomme pas de courant : ce qui entre d'un côté ressort de l'autre (leçon 1D)."),
  q("Par convention, le courant sort de la pile par…", ["La borne +", "La borne −", "Les deux bornes à la fois", "Le milieu de la pile"], 0,
    "Sens conventionnel : il sort de la borne + et revient par la borne − (leçon 1D)."),
  q("Pour lire un courant, on place l'ampèremètre…", ["Une pointe sur chaque borne, sans rien débrancher", "Dans la boucle : on l'ouvre et on l'insère sur le chemin", "Près du fil, sans le toucher", "Sur la pile seule"], 1,
    "Le courant doit traverser l'ampèremètre. C'est le voltmètre qui se pose sur deux points sans rien ouvrir (leçon 1D)."),
  // 1E · les préfixes
  q("Combien font 0,05 A en milliampères ?", ["0,5 mA", "5 mA", "50 mA", "500 mA"], 2,
    "Milli = un millième : on multiplie par 1 000. 0,05 × 1 000 = 50 mA (leçon 1E)."),
  q("Que veut dire le « k » de 2 kV ?", ["Mille : 2 kV = 2 000 V", "Un millième : 2 kV = 0,002 V", "Un million : 2 kV = 2 000 000 V", "Rien, c'est une marque"], 0,
    "Kilo veut dire mille, comme dans kilomètre (leçon 1E)."),
  q("Lequel de ces courants est le plus petit ?", ["1 A", "1 mA", "1 µA", "1 kA"], 2,
    "Micro (µ) est un millionième : mille fois plus petit que milli (leçon 1E)."),
  // 1F · lire un schéma
  q("Sur le symbole d'une pile, le trait long représente…", ["La borne +", "La borne −", "Un fil", "L'interrupteur"], 0,
    "Trait long : borne +. Trait court : borne − (leçon 1F)."),
  q("Deux traits se croisent sur un schéma, avec un gros point au croisement. Ils sont…", ["Reliés", "Isolés l'un de l'autre", "Coupés", "Reliés seulement à la masse"], 0,
    "Avec un point : les fils sont reliés. Sans point : ils passent l'un par-dessus l'autre (leçon 1F)."),
  q("Sur un schéma, on lit « ce point est à 3 V ». Cela veut dire…", ["3 V entre ce point et la masse", "3 V entre ce point et lui-même", "3 A traversent ce point", "Le point est cassé"], 0,
    "Une tension se lit entre deux points. Quand on n'en cite qu'un, l'autre est la masse (leçon 1F)."),
  q("Un fil relie directement la borne + à la borne − de la pile, sans rien entre les deux. C'est…", ["Un circuit ouvert", "Un court-circuit : le courant devient énorme", "Le fonctionnement normal", "Une masse"], 1,
    "Rien ne limite le courant : le fil et la pile chauffent. À éviter absolument (leçon 1F)."),
  q("Sur une plaque d'essai, à quoi servent les longues lignes des bords, les rails ?", ["À distribuer le + et la masse sur toute la plaque", "À tenir la plaque", "À mesurer le courant", "À rien, elles sont décoratives"], 0,
    "Les rails portent le + et la masse le long de la plaque. Les petites rangées de cinq trous servent aux pièces (leçon 1F)."),
  q("Tu plantes les deux pattes d'une ampoule dans la même rangée de cinq trous. Elle…", ["Brille normalement", "Reste éteinte : ses deux pattes sont au même nœud", "Brille deux fois plus", "Grille aussitôt"], 1,
    "Les cinq trous d'une rangée sont reliés : rien ne pousse les charges à travers l'ampoule (leçon 1F)."),
];
