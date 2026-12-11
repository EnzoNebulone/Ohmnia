/**
 * Les fiches de sujet des épreuves (missions de schéma et montages de l'établi 3D).
 * Chaque sujet suit le même déroulé : la situation (dans le fil rouge du niveau), la mission,
 * les points à traiter dans l'ordre, puis les leçons utiles. Un sujet n'emploie que des mots
 * déjà expliqués par les leçons de sa section (voir sujets.test.ts).
 */
import type { Variant } from "@/engine/conceptions";

export interface SujetMission {
  title: string;
  client: string;
  /** La situation : le problème concret, dans le fil rouge. */
  radio: string;
  /** Ta mission : le résultat attendu, sans dicter le schéma. */
  brief: (v: Variant) => string;
  /** Les points à traiter, dans l'ordre. */
  points: (v: Variant) => string[];
  /** Repères des leçons utiles. */
  lecons: string[];
  /** Ce qui est vérifié, si la formulation d'origine ne convient plus. */
  specs?: (v: Variant) => string[];
  hint?: string;
}

export interface SujetMontage {
  title: string;
  client: string;
  radio: string;
  brief: string;
  points: string[];
  lecons: string[];
  /** Conseils de méthode, s'ils changent avec le sujet. */
  tips?: string[];
}

export const SUJETS_MISSIONS: Record<string, SujetMission> = {
  // ——— Niveau 1 · section 1 : la boucle, la tension, le courant, le schéma ———
  "sch-torche": {
    title: "La lampe frontale du club", client: "Radio-club · installation",
    radio: "Ce soir, le club travaille sur le toit. Il te faut une lampe frontale : une pile, une ampoule, et de quoi l'éteindre pour ne pas vider la pile.",
    brief: (v) => `Dessine le circuit de la lampe frontale sur sa pile de ${v.volts} V : l'ampoule s'allume et s'éteint avec l'interrupteur.`,
    points: () => [
      "Pose l'ampoule et l'interrupteur sur la feuille.",
      "Relie-les par des fils pour former une seule boucle, de la borne + de la pile à sa borne −.",
      "Mets sous tension, puis ouvre et ferme l'interrupteur pour vérifier.",
    ],
    lecons: ["1B", "1F"],
  },
  "sch-tension": {
    title: "La tension de l'ampoule", client: "Radio-club · contrôle",
    radio: "La lampe frontale éclaire mal. Pile fatiguée ou ampoule usée ? Au club, on ne devine pas : on mesure la tension que l'ampoule reçoit vraiment.",
    brief: (v) => `Sur le schéma de la lampe frontale (pile de ${v.volts} V), ajoute le voltmètre qui lit la tension de l'ampoule, et elle seule.`,
    points: () => [
      "Redessine la boucle : pile, interrupteur, ampoule.",
      "Pose le voltmètre à côté de la boucle, pas dedans : une pointe sur chaque borne de l'ampoule.",
      "Ferme l'interrupteur et lis la tension. Ouvre-le : le voltmètre doit retomber à 0 V.",
    ],
    lecons: ["1C", "1F"],
  },
  "sch-deux-boucles": {
    title: "Deux ampoules, deux interrupteurs", client: "Pour aller plus loin · facultatif",
    radio: "Sur le toit, il faut deux éclairages : un sur le mât, un sur la boîte à outils. Une seule pile, et pas question d'allumer les deux quand un seul suffit.",
    brief: (v) => `Dessine les deux éclairages sur la même pile de ${v.volts} V : chaque ampoule a son interrupteur. Un ampèremètre montre tout le courant que la pile fournit.`,
    points: () => [
      "Dessine une première boucle complète : pile, interrupteur, ampoule.",
      "Ajoute la seconde ampoule et son interrupteur sur une autre boucle, qui repart des deux mêmes bornes de la pile.",
      "Place l'ampèremètre là où passe le courant des deux boucles à la fois.",
      "Essaie les quatre positions des interrupteurs, et compare le courant avec une ampoule puis avec deux.",
    ],
    lecons: ["1B", "1D", "1F"],
  },
  "sch-plan-club": {
    title: "Le plan faux du club", client: "Épreuve du module · Le plan",
    radio: "Un ancien du club a dessiné le plan de la lampe d'établi avec ses deux appareils de mesure. Monté tel quel, rien ne s'allume. Sans plan juste, pas de radio : à toi de le corriger.",
    brief: (v) => `Corrige le plan : sur ${v.volts} V, l'ampoule s'allume avec l'interrupteur, l'ampèremètre lit son courant et le voltmètre sa tension. Quatre erreurs s'y cachent.`,
    points: () => [
      "Suis le chemin du courant, de la borne + à la borne − : la boucle est-elle fermée ?",
      "Vérifie que l'interrupteur commande vraiment l'ampoule, sans fil qui le contourne.",
      "Place l'ampèremètre dans la boucle : tout le courant de l'ampoule doit le traverser.",
      "Place le voltmètre à côté : une pointe sur chaque borne de l'ampoule.",
    ],
    lecons: ["1B", "1C", "1D", "1F"],
  },
  // ——— Niveau 1 · section 2 : résistance, loi d'Ohm, série, parallèle, pont diviseur ———
  "sch-courant-voulu": {
    title: "Un courant sur commande", client: "Ta radio · cadran",
    radio: "Le plan de ta radio dit seulement : « ici, il doit passer tant de milliampères ». La valeur de la résistance n'est pas écrite. C'est toi qui la trouves, et l'ampèremètre te dira si tu as raison.",
    brief: (v) => `Sur la pile de ${v.volts} V, fais passer entre ${String(v.min).replace(".", ",")} et ${String(v.max).replace(".", ",")} mA dans une résistance, et prouve-le à l'ampèremètre.`,
    points: () => [
      "Calcule la résistance qu'il faut : R = U / I. Attention aux milliampères.",
      "Choisis dans le tiroir la valeur normalisée la plus proche de ton calcul.",
      "Dessine la boucle : pile, résistance, et l'ampèremètre dans la boucle.",
      "Mets sous tension et compare la lecture à ton calcul.",
    ],
    lecons: ["2A", "2B", "2C"],
  },
  "deux-lampes": {
    title: "L'éclairage de l'établi", client: "Radio-club · installation",
    radio: "L'établi du club est long : une ampoule ne suffit pas. Le premier essai, deux ampoules à la suite dans la même boucle, n'a donné que deux lueurs orange.",
    brief: (v) => `Éclaire l'établi avec deux ampoules ${v.volts} V sur la pile de ${v.volts} V : un seul interrupteur commande les deux, et chacune brille à pleine puissance.`,
    points: () => [
      "Demande-toi quelle tension reçoit chaque ampoule quand elles sont en série.",
      "Monte-les en parallèle : chaque ampoule a sa branche, entre les deux mêmes nœuds.",
      "Place l'interrupteur là où passe le courant des deux branches.",
      "Vérifie : fermé, les deux éclairent ; ouvert, les deux s'éteignent.",
    ],
    lecons: ["2F", "2G"],
    hint: "En série, les deux ampoules se partagent la tension et éclairent peu : chacune doit recevoir toute la tension, en parallèle.",
  },
  "reglage-volume": {
    title: "Le bouton de volume", client: "Ta radio · volume",
    radio: "Le bouton de volume de ta radio est un potentiomètre : un pont diviseur dont le point milieu se déplace. Mais l'étage qui suit ne supporte pas toute la tension de la pile.",
    brief: (v) => `Sur la pile de ${v.volts} V, le curseur doit donner de 0 V (en bas) à ${String(v.target).replace(".", ",")} V (en haut), pas plus. Le voltmètre lit la tension du curseur.`,
    points: () => [
      "Pose le potentiomètre : le bas de la piste à la borne −, le curseur vers le voltmètre.",
      "Seul, il monterait jusqu'à la tension de la pile. Ajoute une résistance en série au-dessus de la piste pour retenir les volts en trop.",
      "Calcule cette résistance : elle forme un pont diviseur avec toute la piste.",
      "Pousse le curseur en haut, puis en bas, et lis les deux tensions.",
    ],
    lecons: ["2I", "2J"],
  },
  "diviseur-charge": {
    title: "Le pont qui s'écroule", client: "Ta radio · cadran",
    radio: "Tu as calculé un pont diviseur pour alimenter le cadran lumineux de la radio. À vide, la tension est parfaite. Dès que le cadran est branché, elle s'écroule : il tire du courant sur le pont.",
    brief: (v) => `Le cadran se comporte comme une résistance de ${String(v.load! / 1000).replace(".", ",")} kΩ et veut ${String(v.p!.target).replace(".", ",")} V. Fabrique cette tension à partir de la pile de ${v.volts} V, cadran branché, sans que la pile fournisse plus de ${v.total} mA.`,
    points: () => [
      "Dessine le pont : deux résistances en série sur la pile.",
      "Branche le cadran (la charge) en parallèle sur la résistance du bas, et le voltmètre sur le cadran.",
      "Recalcule la résistance du bas avec le cadran en parallèle, ou applique la règle du dix.",
      "Vérifie la tension du cadran et le courant total de la pile.",
    ],
    lecons: ["2G", "2I", "2J"],
    specs: (v) => [`Tension aux bornes du cadran : ${String(v.p!.target).replace(".", ",")} V à 5 % près, cadran branché.`, `La pile fournit ${v.total} mA au plus.`],
    hint: "Le cadran se branche en parallèle sur la résistance du bas. Un pont dont les résistances sont dix fois plus faibles que la charge se laisse peu influencer.",
  },
  "sch-valeur-introuvable": {
    title: "La valeur qui n'existe pas", client: "Pour aller plus loin · facultatif",
    radio: "Le plan d'un appareil de mesure du club exige un courant précis, à 1,5 % près. Tu fais le calcul : la résistance qu'il faut n'existe pas dans le tiroir. Un ancien sourit : « Deux résistances, et tu l'as. »",
    brief: (v) => `Sous ${v.volts} V, fais passer exactement ${String(v.target).replace(".", ",")} mA (à 1,5 % près) avec deux résistances du tiroir. L'ampèremètre lit tout le courant de la pile.`,
    points: () => [
      "Calcule la résistance totale qu'il faut : R = U / I.",
      "Repère la valeur normalisée la plus proche, et l'écart qui reste.",
      "Comble l'écart : une petite résistance en série ajoute des ohms, une grande en parallèle en retire.",
      "Vérifie le courant à l'ampèremètre.",
    ],
    lecons: ["2C", "2F", "2G"],
  },
  "pont-mesure": {
    title: "La référence contrôlée", client: "Épreuve du module · Le volume",
    radio: "Le module de volume de ta radio a besoin d'une tension de référence, plus basse que la pile et économe. Au club, un montage n'est accepté que s'il est prouvé : une tension, un courant, deux appareils.",
    brief: (v) => `À partir de ${v.volts} V, fabrique ${String(v.target).replace(".", ",")} V avec un pont diviseur qui consomme moins de ${v.total} mA. Prouve la tension au voltmètre et le courant à l'ampèremètre.`,
    points: () => [
      "Choisis le rapport des deux résistances pour obtenir la bonne fraction de la pile.",
      "Choisis leur ordre de grandeur pour tenir le courant : R1 + R2 = U / I au minimum.",
      "Pose le voltmètre en parallèle sur la résistance du bas : c'est la sortie.",
      "Pose l'ampèremètre en série avec la pile : il voit tout le courant.",
    ],
    lecons: ["2I", "1C", "1D"],
  },
};

export const SUJETS_MONTAGES: Record<string, SujetMontage> = {
  // ——— Niveau 1 · section 1 ———
  "mesure-pile": {
    title: "Contrôler la pile de la radio", client: "Radio-club · contrôle",
    radio: "Première règle de l'atelier : avant de câbler quoi que ce soit, on vérifie la source. Une pile usée ferait croire que tout le montage est en panne.",
    brief: "Mesure la tension de la pile de 9 V sur les deux rails du haut de la plaque d'essai.",
    points: [
      "Tourne le bouton de l'appareil de mesure sur V : il devient voltmètre.",
      "Pose la pointe rouge sur le rail +, la pointe noire sur le rail −, et lis la tension.",
      "Inverse les deux pointes : note ce que devient le signe.",
    ],
    lecons: ["1C"],
    tips: [
      "Tourne le bouton de l'appareil sur V⎓, puis pose les pointes dans deux trous des rails T+ et T−.",
      "Une pile de 9 V neuve affiche un peu plus de 9 V ; usée, elle descend sous 8 V.",
      "Pointes inversées, l'appareil affiche la même valeur avec un signe moins : rien ne casse.",
    ],
  },
  "torche-etabli": {
    title: "Choisir la bonne ampoule", client: "Radio-club · installation",
    radio: "Le tiroir du club contient deux ampoules : une faite pour 6 V, une pour 9 V. Sur la pile de 9 V, la mauvaise claque en une seconde.",
    brief: "Monte la lampe frontale sur la plaque d'essai avec l'ampoule faite pour la pile de 9 V, puis prouve la tension qu'elle reçoit.",
    points: [
      "Choisis l'ampoule dont la tension nominale est celle de la pile.",
      "Câble l'interrupteur et l'ampoule en une seule boucle, du rail + au rail −.",
      "Ferme l'interrupteur : l'ampoule s'allume. Ouvre-le : elle s'éteint.",
      "Ampoule allumée, mesure la tension entre ses deux bornes.",
    ],
    lecons: ["1B", "1C", "1F"],
    tips: [
      "Une ampoule a une tension nominale : en dessous elle rougeoie, à 40 % au-dessus son filament claque.",
      "L'interrupteur arrive ouvert. Posé, clique-le mains libres pour le fermer.",
      "Une seule boucle : le courant traverse l'interrupteur puis l'ampoule, par un seul chemin.",
    ],
  },
  courant: {
    title: "Combien consomme la lampe ?", client: "Radio-club · contrôle",
    radio: "La lampe frontale vide ses piles en une soirée. Avant d'en racheter, le club veut un chiffre : le courant qu'elle fait passer.",
    brief: "La lampe est déjà câblée sur la plaque. Mesure le courant qui traverse l'ampoule, sans faire fondre le fusible de l'appareil.",
    points: [
      "Tourne le bouton de l'appareil de mesure sur A : il devient ampèremètre.",
      "Retire le fil noir qui ramène l'ampoule au rail − : la boucle est ouverte.",
      "Referme la boucle à travers l'appareil : pointe rouge côté ampoule, pointe noire sur le rail −.",
      "Lis le courant, en milliampères.",
    ],
    lecons: ["1D", "1E"],
    tips: [
      "Un ampèremètre se place dans la boucle : il faut l'ouvrir et faire passer le courant à travers l'appareil.",
      "Retire le fil noir, puis pose la pointe rouge sur la bande de l'ampoule et la noire sur le rail −.",
      "Posé directement sur les deux rails de la pile, l'ampèremètre fait un court-circuit : son fusible fond.",
    ],
  },
  // ——— Niveau 1 · section 2 ———
  mailles: {
    title: "Qui prend combien de volts ?", client: "Radio-club · contrôle",
    radio: "Deux résistances en série sont déjà câblées sur la plaque. La pile donne 9 V : comment se les partagent-elles ? Avant de calculer un seul pont diviseur, va le constater au voltmètre.",
    brief: "Mesure la tension de la pile, puis celle de chaque résistance (1 kΩ et 2,2 kΩ). Les deux tensions doivent s'ajouter pour redonner celle de la pile.",
    points: [
      "Mets sous tension et mesure la pile sur les rails.",
      "Mesure la tension de la résistance de 1 kΩ : une pointe de chaque côté.",
      "Mesure celle de la 2,2 kΩ. Laquelle prend la plus grande part ?",
      "Additionne les deux : tu viens de vérifier la loi des mailles.",
    ],
    lecons: ["2F", "2H"],
    tips: [
      "Le voltmètre se pose en parallèle : une pointe de chaque côté du composant, sans rien débrancher.",
      "Pointe rouge du côté du +, pour lire une valeur positive.",
      "Le même courant traverse les deux résistances : la plus grande prend la plus grande tension.",
    ],
  },
  diviseur: {
    title: "Le pont du bouton de volume", client: "Ta radio · volume",
    radio: "L'étage de volume de ta radio ne supporte pas plus de 3,2 V, et la pile en donne 9. Sur la plaque, deux résistances vont lui fabriquer sa tension.",
    brief: "Avec deux résistances du bac, fabrique une tension entre 2,8 et 3,2 V à partir de la pile 9 V, sans que le pont consomme plus de 3 mA. Mesure la sortie au voltmètre.",
    points: [
      "Calcule le rapport : il faut environ un tiers de 9 V, donc R1 ≈ 2 × R2.",
      "Choisis deux valeurs normalisées en kilo-ohms, pour rester sous 3 mA.",
      "Câble R1 du rail + au point milieu, R2 du point milieu au rail −.",
      "Mesure la sortie : pointe rouge au point milieu, pointe noire sur le rail −.",
    ],
    lecons: ["2I", "2C"],
    tips: [
      "Vs = U × R2 / (R1 + R2), où R2 est la résistance côté −.",
      "Le courant du pont vaut U / (R1 + R2) : avec des kilo-ohms, il reste en milliampères.",
      "Les deux résistances doivent se rejoindre dans la même demi-colonne : c'est le point milieu.",
    ],
  },
  noeuds: {
    title: "Où passe le courant de la pile ?", client: "Radio-club · contrôle",
    radio: "Deux résistances sont câblées en parallèle sur la pile, comme deux modules de la radio sur la même alimentation. La pile fournit un courant : comment se partage-t-il entre les deux branches ?",
    brief: "Mesure le courant total fourni par la pile, puis celui d'une branche. Le total doit être la somme des deux branches. Remets le montage en état à la fin.",
    points: [
      "Prévois les deux courants de branche avec la loi d'Ohm (470 Ω et 1 kΩ sous 9 V).",
      "Mesure le total : retire le fil rouge du rail + et fais passer le courant par l'ampèremètre.",
      "Remets le fil, puis ouvre une seule branche pour mesurer son courant.",
      "Remets tout en état et compare : total = branche 1 + branche 2, c'est la loi des nœuds.",
    ],
    lecons: ["1D", "2G", "2H"],
    tips: [
      "Un ampèremètre se branche en série : on ouvre le circuit et le courant traverse l'appareil.",
      "Pour une branche, retire le fil noir qui la ramène au rail −, et pose les pointes à sa place.",
      "Ne pose jamais l'ampèremètre aux bornes de la pile : son fusible fond.",
    ],
  },
  "ctn-etabli": {
    title: "Le thermomètre de l'émetteur", client: "Pour aller plus loin · facultatif",
    radio: "L'émetteur du club chauffe quand il travaille longtemps. Dans le bac, un composant nouveau : la thermistance CTN, une résistance qui diminue quand elle chauffe (10 kΩ à 25 °C, environ 2,5 kΩ à 60 °C). Dans un pont diviseur, elle transforme une température en tension.",
    brief: "Monte un pont avec la CTN et une résistance du bac, sur la pile 9 V. La sortie doit monter quand il fait chaud : au moins 1,5 V d'écart entre 25 °C et 60 °C. Mesure-la au voltmètre.",
    points: [
      "Décide de la place de la CTN : pour que la sortie monte quand sa résistance baisse, va-t-elle côté + ou côté − ?",
      "Choisis la résistance fixe : calcule la sortie à 25 °C et à 60 °C pour deux valeurs du bac, et garde le plus grand écart.",
      "Câble le pont et mesure la sortie, pointe noire sur le rail −.",
      "Clique la CTN, mains libres, pour la chauffer, et regarde la tension monter.",
    ],
    lecons: ["2I", "2J"],
    tips: [
      "Vs = U × R du bas / (R du haut + R du bas) : refais le calcul avec 10 kΩ, puis avec 2,5 kΩ.",
      "Une résistance fixe proche de celle de la CTN donne le plus grand écart.",
    ],
  },
};
