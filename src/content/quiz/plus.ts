/**
 * Questions ajoutées en v2.1 pour que chaque essai de quiz tire des questions différentes.
 * Elles sont ajoutées APRÈS les anciennes : la progression enregistre les questions par position.
 */
import type { QuizQuestion } from "../niveau-1/cours";

export const QUIZ_1_POOL: QuizQuestion[] = [
  // 1. Grandeurs et loi d'Ohm
  { chapitre: 1, question: "Quelle est l'unité de la résistance ?", options: ["Le volt", "L'ampère", "L'ohm", "Le watt"], answer: 2, explain: "La résistance se mesure en ohms (Ω), la tension en volts, le courant en ampères." },
  { chapitre: 1, question: "Une lampe 12 V consomme 2 A. Quelle puissance ?", options: ["6 W", "24 W", "14 W", "0,17 W"], answer: 1, explain: "P = U × I = 12 × 2 = 24 W." },
  { chapitre: 1, question: "On double la tension aux bornes d'une même résistance. Le courant…", options: ["Reste le même", "Double", "Est divisé par deux", "Est multiplié par quatre"], answer: 1, explain: "I = U / R : à résistance égale, le courant suit la tension." },
  { chapitre: 1, question: "Une résistance 1/4 W de 100 Ω est traversée par 100 mA. Que se passe-t-il ?", options: ["Rien, tout va bien", "Elle dissipe 1 W, quatre fois trop : elle brûle", "Elle dissipe 0,01 W", "Le courant s'inverse"], answer: 1, explain: "P = R × I² = 100 × 0,1² = 1 W, alors qu'elle est prévue pour 0,25 W." },
  // 2. Lire un schéma et câbler
  { chapitre: 2, question: "Sur une breadboard, les trous a5, b5, c5, d5 et e5 sont…", options: ["Reliés entre eux", "Isolés les uns des autres", "Reliés au rail +", "Reliés à f5 … j5"], answer: 0, explain: "Les 5 trous d'une demi-colonne forment un seul nœud. La rainure centrale sépare a–e de f–j." },
  { chapitre: 2, question: "Sur un schéma, un point noir à l'intersection de deux fils signifie…", options: ["Une connexion", "Un croisement sans contact", "Une masse", "Un fusible"], answer: 0, explain: "Le point de jonction indique que les fils sont reliés." },
  { chapitre: 2, question: "La patte la plus longue d'une LED est…", options: ["La cathode (−)", "L'anode (+)", "Indifférente", "Toujours reliée à la masse"], answer: 1, explain: "Patte longue = anode, côté +. La cathode est la patte courte, côté méplat." },
  { chapitre: 2, question: "Sur un schéma, une LED se reconnaît à…", options: ["Un triangle contre une barre, avec deux flèches sortantes", "Un rectangle", "Un cercle barré d'une croix", "Deux traits parallèles"], answer: 0, explain: "Le triangle-barre est une diode ; les flèches sortantes disent qu'elle émet de la lumière. Le cercle à croix est une lampe, les deux traits un condensateur." },
  // 3. Mesurer au multimètre
  { chapitre: 3, question: "Comment branche-t-on un voltmètre ?", options: ["En série", "En parallèle, aux bornes du composant", "Hors tension uniquement", "À la place du composant"], answer: 1, explain: "Une tension est une différence entre deux points : on pose les sondes de part et d'autre du composant." },
  { chapitre: 3, question: "Pour mesurer un courant, la sonde rouge va dans la borne…", options: ["COM", "V/Ω", "A (ou mA)", "N'importe laquelle"], answer: 2, explain: "La noire reste en COM, la rouge passe dans la borne A ou mA." },
  { chapitre: 3, question: "Le multimètre affiche −4,98 V. Que signifie le signe moins ?", options: ["La pile est vide", "Les sondes sont inversées", "L'appareil est en panne", "C'est de l'alternatif"], answer: 1, explain: "La valeur est bonne, seule la polarité est inversée : rouge côté −, noire côté +." },
  { chapitre: 3, question: "On mesure une tension en laissant la sonde rouge dans la borne A. Risque ?", options: ["Aucun", "Court-circuit à travers l'ampèremètre : le fusible fond", "Une lecture plus précise", "La pile se recharge"], answer: 1, explain: "En borne A, le multimètre est presque un fil : posé en parallèle, il court-circuite la source." },
  // 4. Circuits série et parallèle
  { chapitre: 4, question: "Dans un circuit série, le courant…", options: ["Est le même partout", "Se partage entre les composants", "Double à chaque composant", "Est nul"], answer: 0, explain: "Il n'y a qu'un chemin : le même courant traverse tout." },
  { chapitre: 4, question: "Deux lampes en parallèle sur 12 V. Tension aux bornes de chacune ?", options: ["6 V", "12 V", "24 V", "0 V"], answer: 1, explain: "En parallèle, chaque branche a la tension de la source." },
  { chapitre: 4, question: "Trois lampes en série. L'une grille. Les autres…", options: ["Brillent plus fort", "S'éteignent toutes", "Ne changent pas", "Clignotent"], answer: 1, explain: "Le seul chemin est coupé : plus aucun courant ne circule." },
  { chapitre: 4, question: "Ajouter une résistance en parallèle fait… la résistance équivalente.", options: ["Augmenter", "Diminuer", "Rester identique", "Devenir infinie"], answer: 1, explain: "On ouvre un chemin de plus au courant : l'ensemble résiste moins." },
  // 5. Diviseur de tension
  { chapitre: 5, question: "Formule du pont diviseur, sortie prise aux bornes de R2 ?", options: ["Vs = Ve × R2 / (R1 + R2)", "Vs = Ve × R1 / R2", "Vs = Ve × (R1 + R2) / R2", "Vs = Ve / (R1 × R2)"], answer: 0, explain: "La tension se partage en proportion des résistances." },
  { chapitre: 5, question: "Ve = 9 V, R1 = 2 kΩ, R2 = 1 kΩ. Tension aux bornes de R2 ?", options: ["3 V", "6 V", "4,5 V", "1 V"], answer: 0, explain: "9 × 1 / (2 + 1) = 3 V." },
  { chapitre: 5, question: "Pour qu'un pont reste stable quand on branche une charge, on choisit des résistances…", options: ["Bien plus faibles que la charge", "Bien plus fortes que la charge", "Égales à la charge", "Peu importe"], answer: 0, explain: "Règle pratique : le courant du pont doit valoir au moins 10 fois celui de la charge." },
  { chapitre: 5, question: "Un potentiomètre utilisé avec son curseur forme…", options: ["Un diviseur réglable", "Un condensateur", "Un fusible", "Un interrupteur"], answer: 0, explain: "Le curseur partage la piste en R1 et R2 : on règle la sortie en tournant." },
  // 6. Énergie et sources
  { chapitre: 6, question: "Deux piles de 1,5 V montées en parallèle donnent…", options: ["3 V", "1,5 V, avec deux fois plus d'autonomie", "0,75 V", "1,5 V, avec moitié moins d'autonomie"], answer: 1, explain: "En parallèle, la tension reste la même et les capacités s'additionnent." },
  { chapitre: 6, question: "Quelle unité d'énergie lit-on sur une facture d'électricité ?", options: ["Le watt", "Le kilowattheure", "L'ampère", "Le volt"], answer: 1, explain: "Énergie = puissance × durée : 1 kWh, c'est 1 000 W pendant une heure." },
  { chapitre: 6, question: "Une lampe de 10 W reste allumée 5 h. Énergie consommée ?", options: ["2 Wh", "50 Wh", "15 Wh", "500 Wh"], answer: 1, explain: "E = P × t = 10 × 5 = 50 Wh." },
  { chapitre: 6, question: "Pourquoi ne jamais court-circuiter une batterie lithium ?", options: ["Courant énorme, échauffement, risque d'incendie", "Elle se recharge trop vite", "Elle perd sa couleur", "Rien ne se passe"], answer: 0, explain: "Sa résistance interne est très faible : le courant de court-circuit peut atteindre des dizaines d'ampères." },
  // 10. Condensateur et circuit RC
  { chapitre: 10, question: "Quelle est l'unité de la capacité ?", options: ["Le henry", "Le farad", "L'ohm", "Le coulomb"], answer: 1, explain: "La capacité se mesure en farads ; en pratique en µF ou nF." },
  { chapitre: 10, question: "Au bout de combien de constantes de temps considère-t-on un condensateur chargé ?", options: ["1 τ", "5 τ", "10 τ", "100 τ"], answer: 1, explain: "À 5 τ, il est chargé à plus de 99 %." },
  { chapitre: 10, question: "En continu, une fois chargé, un condensateur…", options: ["Laisse passer le courant", "Bloque le courant", "Court-circuite le montage", "Amplifie la tension"], answer: 1, explain: "Chargé, il se comporte comme un circuit ouvert en continu." },
  { chapitre: 10, question: "Un condensateur marqué 16 V dans un montage en 24 V…", options: ["Fonctionne normalement", "Risque de gonfler ou d'éclater", "Se charge plus vite", "Ne se charge pas"], answer: 1, explain: "Toujours choisir une tension de service supérieure à celle du montage, avec de la marge." },
  // 15. Dépanner avec méthode
  { chapitre: 15, question: "Une LED montée à l'envers dans un montage 5 V…", options: ["Grille aussitôt", "Reste éteinte", "Brille moins", "Clignote"], answer: 1, explain: "Polarisée en inverse, elle bloque le courant. Elle n'est pas abîmée : retourne-la." },
  { chapitre: 15, question: "Quelle est la bonne méthode de dépannage ?", options: ["Vérifier l'alimentation, puis suivre le circuit point par point en mesurant", "Changer les composants au hasard", "Tout recâbler d'emblée", "Augmenter la tension"], answer: 0, explain: "On part de la source et on avance nœud par nœud : la panne est là où la mesure cesse d'être normale." },
  { chapitre: 15, question: "Pile neuve : sa tension tombe à 0,3 V dès qu'on branche le montage, et un fil chauffe. Diagnostic ?", options: ["Un court-circuit", "La LED est grillée", "Un fil est coupé", "Tout est normal"], answer: 0, explain: "Un court-circuit tire un courant énorme qui écroule la pile et chauffe le fil. Débranche tout de suite." },
  { chapitre: 15, question: "Pour tester une LED au multimètre, on utilise le mode…", options: ["Test diode", "Ampèremètre", "Voltmètre alternatif", "Fréquencemètre"], answer: 0, explain: "En test diode, une LED saine s'allume faiblement et affiche sa tension de seuil dans le bon sens." },
];
