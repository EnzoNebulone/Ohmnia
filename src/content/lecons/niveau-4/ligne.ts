/** Section 4 · La ligne symétrique du micro : ampli de différence, réjection du mode commun, ampli d'instrumentation, choix de l'AOP. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const LIGNE_4: Lecon[] = [
  {
    ref: "4.4A",
    section: 4,
    title: "Le micro au bout du câble",
    minutes: 9,
    goal: "Comprendre pourquoi un long câble capte du ronflement, et comment une ligne symétrique permet de l'effacer.",
    ecrans: [
      radio("Le micro du plateau", [
        "Le micro de l'invité est à **15 m** de la table, et le câble longe des prises secteur : à l'arrivée, la voix est noyée dans un **ronflement** à 50 Hz.",
        "Blinder le câble aide, mais ne suffit pas pour 20 mV de voix.",
      ]),
      notion("Deux fils, deux signaux opposés", [
        "La **ligne symétrique** envoie la voix sur deux fils, en opposition : +v sur l'un, −v sur l'autre.",
        "Le ronflement, lui, arrive **pareil** sur les deux fils, parce qu'ils sont torsadés côte à côte : c'est le **mode commun**.",
      ], { schema: "aop-ligne" }),
      exemple("Ce que voit l'ampli de différence", "Fil A : +v + r ; fil B : −v + r (r = ronflement).", [
        "Différence A − B = (v + r) − (−v + r) = **2v**.",
        "Le ronflement s'efface, et la voix est même **doublée**.",
        "Un câble simple aurait donné v + r : aucun moyen de séparer les deux.",
      ]),
      labo("La voix propre", "aop-ligne", "Passe en ligne symétrique et choisis des résistances assez précises pour que le ronflement tombe sous 1 % de la voix.", { but: "propre" }),
      qcm("Le ronflement est-il en mode commun ou en mode différentiel ?", ["Commun : le même sur les deux fils", "Différentiel : opposé sur les deux fils", "Ni l'un ni l'autre", "Les deux à la fois"], 0,
        "Les deux fils torsadés captent la même chose."),
      bilan(
        "Un long câble capte du **ronflement**.",
        "Ligne symétrique : signal **différentiel**, parasite **commun**.",
        "La différence garde le signal et efface le parasite.",
      ),
    ],
  },
  {
    ref: "4.4B",
    section: 4,
    title: "Le taux de réjection",
    minutes: 10,
    goal: "Quantifier la réjection du mode commun d'un ampli de différence et relier sa qualité à la précision des résistances.",
    ecrans: [
      notion("Le TRMC", [
        "Le **taux de réjection du mode commun** compare le gain du signal différentiel au gain (non voulu) du signal commun. On le donne en décibels.",
        "Avec des résistances parfaites, il serait infini. En pratique, il est limité par leur **appariement**.",
      ], { formule: "TRMC = 20 log(Gdiff / Gcommun)" }),
      calcul("Gain différentiel 1, gain de mode commun 0,01. TRMC ?", 40, "dB",
        "20 log(1 / 0,01).",
        ["20 × log(100).", "TRMC = **40 dB**."]),
      notion("La règle des résistances", [
        "Pour un ampli de différence de gain 1, avec des résistances à ±t près, le gain de mode commun peut atteindre environ **2t** dans le pire cas.",
        "Résistances à 1 % : environ 0,02, soit 34 dB. À 0,1 % : 0,002, soit 54 dB.",
      ]),
      calcul("Ronflement commun de 1 V, gain de mode commun 0,002. Ronflement en sortie ?", 0.002, "V",
        "Multiplie le parasite par son gain.",
        ["1 V × 0,002.", "**2 mV**, à comparer à la voix."]),
      exemple("Choisir la précision", "Voix de 0,2 V en sortie, ronflement commun de 1 V, on tolère 1 % de ronflement.", [
        "Ronflement admis : 2 mV, donc gain de mode commun ≤ 0,002.",
        "Il faut t ≤ 0,1 % : des résistances à 0,1 %, ou un réseau de résistances appariées dans un même boîtier.",
        "Avec des 5 % courantes, on garderait environ 0,1 V de ronflement : inaudible ? Non, bien audible.",
      ]),
      qcm("Pour améliorer le TRMC d'un ampli de différence, il faut surtout…", ["Des résistances mieux appariées", "Un AOP plus rapide", "Un gain plus faible", "Des condensateurs de liaison"], 0,
        "Le TRMC suit l'égalité des rapports de résistances."),
      bilan(
        "**TRMC** = gain différentiel / gain commun, en dB.",
        "Il dépend surtout de l'**appariement** des résistances.",
        "1 % → environ 34 dB ; 0,1 % → environ 54 dB.",
      ),
    ],
  },
  {
    ref: "4.4C",
    section: 4,
    title: "L'ampli d'instrumentation",
    minutes: 11,
    goal: "Assembler trois AOP en ampli d'instrumentation, régler son gain par une seule résistance et comprendre son entrée à haute impédance.",
    ecrans: [
      notion("Le défaut de l'ampli de différence", [
        "Ses deux entrées n'ont pas la même résistance, et elle est faible (quelques kΩ). Une source qui a sa propre résistance le déséquilibre, et son TRMC s'effondre.",
        "Solution : deux AOP en entrée, qui ne prennent aucun courant, devant l'ampli de différence.",
      ]),
      notion("Trois AOP", [
        "Deux non-inverseurs partagent une résistance **RG** entre leurs entrées −. Ils amplifient la différence par **1 + 2R / RG**, mais laissent passer le mode commun avec un gain de 1.",
        "Le troisième AOP, en ampli de différence de gain 1, retire ce mode commun.",
      ], { formule: "G = 1 + 2R / RG" }),
      calcul("R = 10 kΩ, RG = 400 Ω. Gain ?", 51, "",
        "1 + 2R / RG.",
        ["1 + 20 000 / 400.", "G = **51**."]),
      calcul("On veut un gain de 101 avec R = 25 kΩ. Quelle RG ?", 500, "Ω",
        "2R / RG = 100.",
        ["RG = 50 000 / 100.", "RG = **500 Ω**."]),
      exemple("Pourquoi c'est mieux", "Même ronflement commun de 1 V, même résistances de 0,1 %.", [
        "Les deux premiers AOP donnent déjà du gain au signal (51) mais pas au parasite (1).",
        "Le dernier étage efface le parasite comme avant, mais le signal est maintenant 51 fois plus grand devant lui.",
        "Le TRMC gagne environ **34 dB** : le gain de l'étage d'entrée s'ajoute à la réjection.",
      ]),
      qcm("Pour changer le gain d'un ampli d'instrumentation, on change…", ["Une seule résistance, RG", "Les quatre résistances du dernier étage", "Le rail d'alimentation", "Les condensateurs de liaison"], 0,
        "Le dernier étage, qui fait la réjection, n'est jamais touché."),
      bilan(
        "Ampli d'instrumentation : **G = 1 + 2R / RG**.",
        "Entrées à très haute impédance, réjection conservée.",
        "Le gain d'entrée **améliore le TRMC**.",
      ),
    ],
  },
  {
    ref: "4.4D",
    section: 4,
    title: "Choisir l'AOP du studio",
    minutes: 9,
    goal: "Comparer quelques AOP courants et choisir le bon pour chaque module : entrée, rails, vitesse et prix.",
    ecrans: [
      notion("Trois familles sur l'établi", [
        "**TL071** : entrée à JFET (courant d'entrée de quelques pA), rapide (3 MHz, 13 V/µs), mais sortie et entrées à 1,5 V des rails.",
        "**LM358** : double, lent (1 MHz, 0,3 V/µs), mais ses entrées et sa sortie descendent jusqu'au rail bas : idéal sur une seule pile.",
        "**AOP rail à rail** : entrées et sortie jusqu'aux deux rails, souvent pour 5 V au plus.",
      ]),
      exemple("Un AOP par module", "Le studio en a besoin de plusieurs.", [
        "Préampli micro et ligne symétrique : faible bruit et faible courant d'entrée, un **TL071** (ou mieux, un AOP audio).",
        "Voyant « À l'antenne » : un comparateur dédié ou un **LM358**, la vitesse importe peu.",
        "Masse virtuelle sur la batterie : un **LM358**, qui travaille près du rail bas.",
      ]),
      calcul("Un AOP rail à rail sur 5 V, sortie à 50 mV des rails. Excursion crête à crête maximale ?", 4.9, "V",
        "5 V moins deux fois 50 mV.",
        ["5 − 0,1.", "**4,9 V** crête à crête."]),
      piege("Le boîtier double", [
        "Un LM358 contient **deux** AOP dans le même boîtier, avec des brochages différents du TL071. Inverser les deux brochages est une erreur classique.",
        "Toujours vérifier la fiche du composant avant de câbler.",
      ]),
      qcm("Sur une seule pile de 9 V, quel AOP peut amplifier un signal proche de 0 V ?", ["LM358", "TL071", "Les deux", "Aucun"], 0,
        "Les entrées du TL071 ne fonctionnent pas à moins de 1,5 V de son rail bas."),
      bilan(
        "**TL071** : entrée JFET, rapide, loin des rails.",
        "**LM358** : double, lent, va jusqu'au rail bas.",
        "**Rail à rail** : toute la plage, en basse tension.",
      ),
    ],
  },
];
