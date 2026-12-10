/** Quiz du niveau 4 · le studio de la radio, à AOP (chapitre = section 1 à 10 du niveau). */
import type { QuizQuestion } from "../niveau-1/cours";

const q = (chapitre: number, question: string, options: string[], answer: number, explain: string): QuizQuestion => ({ chapitre, question, options, answer, explain });

export const QUIZ_4: QuizQuestion[] = [
  // 1 · Démarrer : l'AOP et le voyant « À l'antenne »
  q(1, "Un AOP amplifie…", ["La différence entre ses entrées + et −", "La somme de ses entrées", "Seulement l'entrée +", "Le courant de sa sortie"], 0, "Vs = A (V+ − V−)."),
  q(1, "Ordre de grandeur du gain en boucle ouverte ?", ["100 000 à 1 000 000", "10", "1 000", "1"], 0, "Énorme, et mal défini : la contre-réaction le rend inutile à connaître."),
  q(1, "Sans contre-réaction, V+ dépasse V− de 1 mV. La sortie…", ["Bute sur le rail haut", "Vaut 1 mV", "Vaut 0 V", "Bute sur le rail bas"], 0, "1 mV × 200 000 : bien au-delà des rails."),
  q(1, "Première règle d'or, avec contre-réaction :", ["La sortie fait en sorte que V+ = V−", "La sortie vaut 0", "V+ = 2 V−", "La sortie ne fournit pas de courant"], 0, "La boucle annule la différence."),
  q(1, "Deuxième règle d'or :", ["Les entrées ne prennent pas de courant", "Les entrées prennent 1 mA", "La sortie est à la masse", "Les rails sont égaux"], 0, "Quelques pA à quelques nA."),
  q(1, "Pourquoi une hystérésis sur le comparateur du voyant ?", ["Pour qu'un niveau qui tremble ne le fasse pas papilloter", "Pour augmenter le gain", "Pour économiser la batterie", "Pour inverser le voyant"], 0, "Deux seuils : allumer plus haut qu'on n'éteint."),
  q(1, "Sur un TL071, l'entrée non inverseuse est la broche…", ["3", "2", "6", "7"], 0, "2 = −, 3 = +, 6 = sortie, 7 et 4 = rails."),
  // 2 · Préampli micro
  q(2, "Non inverseur, Rf = 47 kΩ, R1 = 1 kΩ. Gain ?", ["48", "47", "−47", "1"], 0, "1 + Rf / R1."),
  q(2, "Inverseur, Rf = 22 kΩ, R1 = 2,2 kΩ. Gain ?", ["−10", "+11", "+10", "−11"], 0, "−Rf / R1."),
  q(2, "Résistance d'entrée d'un inverseur ?", ["R1", "Infinie", "Rf", "Nulle"], 0, "L'entrée − est une masse virtuelle."),
  q(2, "Pourquoi un non inverseur pour le micro ?", ["Son entrée ne charge pas le micro", "Il inverse le signal", "Il a moins de bruit de rail", "Il n'a pas besoin d'alimentation"], 0, "Le signal arrive sur l'entrée +, à très haute impédance."),
  q(2, "Un condensateur en série avec R1 d'un non inverseur donne en continu un gain de…", ["1", "Rf / R1", "0", "Infini"], 0, "R1 disparaît en continu : il reste un suiveur."),
  q(2, "Un pont 10 kΩ / 10 kΩ chargé par 10 kΩ. Que faire pour garder la moitié exacte ?", ["Ajouter un suiveur", "Ajouter un condensateur", "Doubler la charge", "Rien"], 0, "Le suiveur isole le pont de sa charge."),
  q(2, "Liaison de 1 µF vers une entrée de 100 kΩ. Coupure basse ?", ["1,6 Hz", "16 Hz", "160 Hz", "16 kHz"], 0, "1 / (2π × 100 kΩ × 1 µF)."),
  // 3 · Mélangeur
  q(3, "Pourquoi ne pas relier deux sorties pour les mélanger ?", ["Chacune impose sa tension à l'autre", "Ça marche très bien", "Ça inverse le son", "Ça double la fréquence"], 0, "Il faut sommer des courants dans une masse virtuelle."),
  q(3, "Sommateur, Rf = 10 kΩ, R1 = R2 = 10 kΩ, V1 = 1 V, V2 = 0,5 V. Vs ?", ["−1,5 V", "1,5 V", "−0,5 V", "0,75 V"], 0, "−(1 + 0,5)."),
  q(3, "Pour donner plus de gain à une voie du mélangeur, on…", ["Diminue sa résistance d'entrée", "Augmente sa résistance d'entrée", "Augmente le rail", "Ajoute un condensateur"], 0, "Gain = −Rf / Rk."),
  q(3, "Diviser une tension par 2, c'est…", ["−6 dB", "−3 dB", "−20 dB", "−2 dB"], 0, "20 log 0,5 ≈ −6 dB."),
  q(3, "Ampli de différence, Rf = R1 : V2 = V1 = 2 V. Vs ?", ["0 V", "4 V", "2 V", "−2 V"], 0, "Le signal commun s'efface."),
  q(3, "Le retour « tout sauf l'invité » se fait avec…", ["Un ampli de différence", "Un comparateur", "Un intégrateur", "Un suiveur"], 0, "On soustrait la voix de l'invité du mélange."),
  q(3, "CNA 2 bits : bit fort sur 10 kΩ, bit faible sur…", ["20 kΩ", "10 kΩ", "5 kΩ", "40 kΩ"], 0, "Le bit faible pèse deux fois moins."),
  // 4 · Ligne symétrique
  q(4, "Sur une ligne symétrique, la voix est…", ["En opposition sur les deux fils", "La même sur les deux fils", "Sur un seul fil", "Sur le blindage"], 0, "+v et −v : mode différentiel."),
  q(4, "Le ronflement capté par un câble torsadé est…", ["En mode commun", "En mode différentiel", "Nul", "Continu"], 0, "Les deux fils captent la même chose."),
  q(4, "Gain différentiel 1, gain commun 0,01. TRMC ?", ["40 dB", "20 dB", "100 dB", "1 dB"], 0, "20 log 100."),
  q(4, "Le TRMC d'un ampli de différence dépend surtout…", ["De l'appariement des résistances", "Du rail", "De la vitesse de balayage", "Du condensateur de liaison"], 0, "C'est l'égalité des rapports qui efface le mode commun."),
  q(4, "Ampli d'instrumentation, R = 10 kΩ, RG = 200 Ω. Gain ?", ["101", "51", "50", "1"], 0, "1 + 2 × 10 000 / 200."),
  q(4, "Dans un ampli d'instrumentation, le gain se règle par…", ["Une seule résistance RG", "Les quatre résistances de sortie", "Le rail", "Un condensateur"], 0, "Le dernier étage n'est jamais touché."),
  q(4, "Quel AOP pour amplifier un signal proche de 0 V sur une seule pile ?", ["LM358", "TL071", "µA741", "Aucun"], 0, "Ses entrées fonctionnent jusqu'au rail bas."),
  // 5 · Batterie
  q(5, "Sur une seule batterie de 12 V, le signal vit autour de…", ["6 V", "0 V", "12 V", "1,5 V"], 0, "La moitié, pour monter et descendre."),
  q(5, "Pont 10 kΩ / 10 kΩ : résistance vue du point milieu ?", ["5 kΩ", "10 kΩ", "20 kΩ", "0 Ω"], 0, "Les deux en parallèle."),
  q(5, "Pourquoi un suiveur après le pont de masse virtuelle ?", ["Pour tenir 6 V quand les modules renvoient du courant", "Pour doubler la tension", "Pour filtrer les aigus", "Pour inverser la masse"], 0, "Le pont seul est trop mou."),
  q(5, "La batterie descend à 10 V. Le point milieu du pont passe à…", ["5 V", "6 V", "4 V", "10 V"], 0, "Il reste à la moitié : le studio reste centré."),
  q(5, "Régulateur : Vréf = 2,5 V, R2 / R1 = 2,6. Vs ?", ["9 V", "6,5 V", "2,5 V", "12 V"], 0, "2,5 × 3,6."),
  q(5, "Le VBE du ballast fausse-t-il la sortie du régulateur ?", ["Non, il est dans la boucle", "Oui, de 0,65 V", "Oui, de 1,3 V", "Seulement à froid"], 0, "Le retour part après le transistor."),
  q(5, "Un TL071 poussé hors de sa plage d'entrée peut…", ["Sauter au rail opposé", "Doubler son gain", "S'éteindre proprement", "Devenir rail à rail"], 0, "L'inversion de phase de certains AOP à JFET."),
  // 6 · Ampli casque
  q(6, "Courant de sortie maximal d'un AOP courant ?", ["Environ 25 mA", "Environ 2 A", "Environ 25 µA", "Illimité"], 0, "Au-delà, sa protection le limite."),
  q(6, "25 mA dans un casque de 32 Ω : crête maximale ?", ["0,8 V", "8 V", "0,08 V", "10,5 V"], 0, "32 × 0,025."),
  q(6, "Pourquoi le retour part-il de la sortie du push-pull ?", ["Pour corriger aussi le croisement des transistors", "Pour réduire le gain", "Pour limiter le courant", "Pour inverser le signal"], 0, "La boucle ne corrige que ce qui est à l'intérieur."),
  q(6, "Pente maximale d'un sinus d'amplitude A à la fréquence f ?", ["2π f A", "f A", "A / f", "2 A"], 0, "Au passage par zéro."),
  q(6, "Un sinus devient triangle en sortie : la cause probable ?", ["La vitesse de balayage", "Le décalage", "Le TRMC", "Le condensateur de liaison"], 0, "La sortie ne peut pas monter plus vite que sa pente maximale."),
  q(6, "TL071 (3 MHz) en gain 100. Bande passante ?", ["30 kHz", "3 MHz", "300 Hz", "300 kHz"], 0, "fT / G."),
  q(6, "Gain de 1 000 avec des AOP lents. Mieux vaut…", ["Deux étages de gain moyen", "Un seul étage", "Un suiveur", "Un comparateur"], 0, "La bande de chaque étage est fT / G."),
  // 7 · Tonalité
  q(7, "Pourquoi un filtre actif plutôt qu'un RC seul ?", ["Sa coupure ne dépend plus de la charge", "Il ne consomme rien", "Il n'a pas de condensateur", "Il est toujours du 4e ordre"], 0, "La sortie de l'AOP est à basse impédance."),
  q(7, "Pente d'un filtre du premier ordre ?", ["20 dB par décade", "40 dB par décade", "6 dB par décade", "Aucune"], 0, "Un pôle."),
  q(7, "Rf = 10 kΩ, C = 1,6 nF en parallèle. Coupure du passe-bas ?", ["10 kHz", "1 kHz", "100 kHz", "100 Hz"], 0, "1 / (2π × 10 kΩ × 1,6 nF)."),
  q(7, "Le Sallen-Key de Butterworth a un Q de…", ["0,707", "0,5", "1", "10"], 0, "La réponse la plus plate sans bosse."),
  q(7, "Un deuxième ordre, une décade après la coupure, a atténué de…", ["40 dB", "20 dB", "6 dB", "3 dB"], 0, "Deux pôles."),
  q(7, "Correcteur de tonalité, potentiomètres au milieu :", ["Réponse plate", "Graves coupés", "Aigus coupés", "Gain nul"], 0, "Chaque branche est équilibrée."),
  q(7, "+12 dB sur les graves, c'est leur tension multipliée par…", ["4", "12", "2", "1,2"], 0, "10^(12/20) ≈ 4."),
  // 8 · VU-mètre et limiteur
  q(8, "Une diode seule redresse-t-elle un signal de 0,2 V crête ?", ["Non, il est sous son seuil", "Oui, parfaitement", "Oui, en le doublant", "Seulement en continu"], 0, "Il faut environ 0,6 V."),
  q(8, "Dans le redresseur de précision, le seuil de la diode est…", ["Divisé par le gain de l'AOP", "Doublé", "Inchangé", "Ajouté à la sortie"], 0, "La diode est dans la boucle."),
  q(8, "Moyenne d'une alternance d'un sinus de crête A, sur une période ?", ["A / π", "A / 2", "A", "2A / π"], 0, "Simple alternance."),
  q(8, "Détecteur de crête, 1 µF et 100 kΩ. Temps de retour typique ?", ["0,1 s", "1 s", "1 ms", "10 s"], 0, "τ = R C."),
  q(8, "Pourquoi un suiveur après le condensateur de crête ?", ["Pour le lire sans le décharger", "Pour l'inverser", "Pour le doubler", "Pour filtrer"], 0, "La charge ne doit pas vider la crête."),
  q(8, "Un VU-mètre en dB a des seuils…", ["Dans un rapport constant", "Également espacés en volts", "Tous identiques", "Au hasard"], 0, "+6 dB à chaque LED, par exemple."),
  q(8, "Limiteur à zeners de 3,3 V tête-bêche sur Rf. Plafond ?", ["±3,9 V", "±3,3 V", "±0,6 V", "±6,6 V"], 0, "Une zener en inverse, l'autre en direct."),
  // 9 · Oscillateur de test
  q(9, "Intégrateur, entrée constante : la sortie est…", ["Une rampe", "Constante", "Un sinus", "Un carré"], 0, "Charge à courant constant."),
  q(9, "R = 10 kΩ, C = 100 nF, Ve = 1 V. Pente ?", ["1 V/ms", "10 V/ms", "0,1 V/ms", "1 V/s"], 0, "Ve / RC, RC = 1 ms."),
  q(9, "Trigger de Schmitt, β = 0,2, sortie ±10 V. Seuils ?", ["±2 V", "±10 V", "±0,2 V", "±5 V"], 0, "±β Vsat."),
  q(9, "Relaxation avec R1 = R2 : période ?", ["Environ 2,2 R C", "R C", "2π R C", "0,5 R C"], 0, "2 R C ln 3."),
  q(9, "On double C d'un oscillateur à relaxation. La fréquence…", ["Est divisée par deux", "Double", "Ne bouge pas", "Est multipliée par 4"], 0, "T proportionnelle à R C."),
  q(9, "Dans le générateur triangle-carré, l'amplitude du triangle est fixée par…", ["Les seuils du trigger", "R C de l'intégrateur", "La fréquence", "Le rail seul"], 0, "Le triangle va d'un seuil à l'autre."),
  q(9, "Pourquoi un TL071 plutôt qu'un LM358 pour le générateur ?", ["Ses fronts sont bien plus rapides", "Il consomme moins", "Il descend au rail bas", "Il est double"], 0, "13 V/µs contre 0,3 V/µs."),
  // 10 · Stabilité et contrôle
  q(10, "Vos = 2 mV, gain non inverseur 101, couplé en continu. Erreur ?", ["≈ 0,2 V", "2 mV", "20 mV", "2 V"], 0, "2 mV × 101."),
  q(10, "Pour réduire l'effet des courants d'entrée, on…", ["Donne la même résistance aux deux entrées", "Augmente toutes les résistances", "Retire la contre-réaction", "Ajoute du gain"], 0, "Les deux chutes se compensent."),
  q(10, "Un montage oscille quand, au gain de boucle 1, le retard atteint…", ["180°", "90°", "45°", "0°"], 0, "La correction pousse alors dans le mauvais sens."),
  q(10, "Une marge de phase confortable dépasse…", ["45°", "5°", "180°", "0°"], 0, "En dessous, la réponse sonne."),
  q(10, "Sortie 75 Ω et câble de 10 nF : second pôle vers…", ["200 kHz", "2 kHz", "20 MHz", "20 Hz"], 0, "1 / (2π × 75 × 10 nF)."),
  q(10, "La résistance d'isolement se place…", ["Après le point de retour, vers la charge", "Avant l'entrée +", "Entre les rails", "En série avec R1"], 0, "Hors de la boucle."),
  q(10, "Une sortie collée au rail sans signal indique d'abord…", ["Une boucle coupée ou une entrée hors plage", "Un AOP parfait", "Un gain correct", "Une batterie pleine"], 0, "L'AOP fonctionne en comparateur."),
];
