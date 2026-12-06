import type { Fiche } from "../cours";
import { att, chk, ex, f, li, p, sch, tip } from "./kit";

/** Chapitre 6 · Sources et énergie. */
export const CH06: Fiche[] = [
  {
    chapitre: 6, legacy: 15, title: "Énergie et autonomie", minutes: 5,
    goal: "Estimer combien de temps une pile ou une batterie fera fonctionner un montage.",
    blocs: [
      p("La **puissance** (en watts) dit à quel rythme on consomme. L'**énergie** dit combien on a consommé au total : c'est la puissance multipliée par la durée."),
      f("E = P × t", "en wattheures (Wh) si t est en heures ; 1 kWh = 1 000 Wh"),
      p("Les piles et batteries indiquent leur **capacité** en milliampères-heures (mAh) : la quantité de charge qu'elles peuvent fournir. 2 000 mAh, c'est 2 000 mA pendant 1 h, ou 100 mA pendant 20 h."),
      f("t ≈ capacité / courant", "mAh divisés par mA donnent des heures"),
      ex("Veilleuse sur pile 9 V", "Pile alcaline 9 V : environ 500 mAh", "LED à 8 mA : t ≈ 500 / 8 ≈ 62 h", "Soit environ 6 nuits de 10 h"),
      chk("Batterie de 2 000 mAh, montage à 100 mA. Autonomie théorique ?", ["2 h", "20 h", "200 h", "0,05 h"], 1, "2 000 / 100 = 20 h."),
      li(
        "En pratique, compte **70 à 80 %** de l'autonomie théorique : la capacité baisse avec le froid, les forts courants et l'âge.",
        "L'énergie stockée en Wh vaut capacité × tension : 2 000 mAh sous 3,7 V = 7,4 Wh.",
      ),
      chk("Une lampe de 10 W reste allumée 5 h. Énergie consommée ?", ["2 Wh", "50 Wh", "15 Wh", "500 Wh"], 1, "E = P × t = 10 × 5 = 50 Wh."),
    ],
    retenir: ["E = P × t.", "Autonomie ≈ capacité (mAh) / courant (mA).", "Garder 20 à 30 % de marge."],
  },
  {
    chapitre: 6, legacy: 16, title: "Résistance interne", minutes: 5,
    goal: "Comprendre pourquoi la tension d'une pile baisse quand on tire du courant.",
    blocs: [
      p("Une vraie pile n'est pas une source parfaite. On la modélise par une **source idéale E** (sa tension à vide) en série avec une petite **résistance interne r**. Tu reconnais le modèle de Thévenin du chapitre précédent."),
      sch("resistance-interne"),
      f("U = E − r × I"),
      ex("Pile 9 V, r = 1,5 Ω", "À 15 mA : U = 9 − 1,5 × 0,015 ≈ 8,98 V, la chute est négligeable", "À 1 A : U = 9 − 1,5 = 7,5 V", "En court-circuit : I = 9 / 1,5 = **6 A**, la pile chauffe dangereusement"),
      chk("Une pile affiche 9 V à vide mais tombe à 6 V dès qu'on branche le montage. La cause la plus probable ?", ["Le multimètre est faux", "Sa résistance interne a beaucoup augmenté : elle est usée", "Le montage est mal câblé à l'envers", "C'est normal pour toute pile"], 1, "En s'usant, une pile garde sa tension à vide mais sa résistance interne grimpe : la tension s'écroule en charge."),
      tip("Pour tester une pile, mesure sa tension **pendant** qu'elle débite, pas à vide. Une pile usée peut afficher une tension normale à vide."),
      att("Une batterie lithium a une résistance interne très faible (quelques centièmes d'ohm) : en court-circuit, le courant peut atteindre des dizaines d'ampères et provoquer un incendie."),
    ],
    retenir: ["Vraie pile = E en série avec r.", "U = E − r × I : la tension baisse en charge.", "On teste une pile en charge."],
  },
  {
    chapitre: 6, title: "Associer des piles, choisir une source", minutes: 5,
    goal: "Obtenir la tension et l'autonomie voulues, et choisir entre pile, accumulateur et alimentation.",
    blocs: [
      sch("piles-assoc"),
      li(
        "**En série**, les tensions s'additionnent, la capacité reste celle d'un élément : 4 × 1,5 V = 6 V.",
        "**En parallèle**, la tension reste la même et les capacités s'additionnent. À éviter avec des éléments différents : le plus chargé se décharge dans l'autre.",
      ),
      chk("Quatre piles de 1,5 V en série donnent…", ["1,5 V", "6 V", "3 V", "0,375 V"], 1, "En série, les tensions s'additionnent : 4 × 1,5 = 6 V."),
      li(
        "**Pile alcaline** (1,5 V) : bon marché, jetable, se décharge peu au repos.",
        "**Accumulateur NiMH** (1,2 V) : rechargeable, remplace souvent une pile AA.",
        "**Lithium-ion** (3,7 V nominal, 4,2 V chargé) : très bonne énergie pour son poids. Exige un circuit de protection et un chargeur adapté.",
        "**Alimentation de laboratoire** : tension réglable et **limitation de courant** réglable. C'est l'outil idéal pour mettre au point un montage : en cas d'erreur, elle limite le courant au lieu de tout griller.",
      ),
      ex("Alimenter un montage 5 V à 200 mA pendant 10 h", "Énergie : 5 × 0,2 × 10 = 10 Wh", "Accumulateur Li-ion 3,7 V : 10 / 3,7 ≈ 2,7 Ah, soit 2 700 mAh, plus la marge et le rendement d'un convertisseur"),
      chk("Pourquoi régler la limitation de courant d'une alimentation de labo avant un premier essai ?", ["Pour économiser l'électricité", "Pour qu'une erreur de câblage ne détruise rien", "Pour augmenter la tension", "Ce n'est pas utile"], 1, "Si le montage est en court-circuit, l'alimentation plafonne le courant au lieu de laisser tout chauffer."),
    ],
    retenir: ["Série : tensions additionnées. Parallèle : capacités additionnées.", "Alimentation de labo : régler la limite de courant avant d'essayer."],
  },
];
