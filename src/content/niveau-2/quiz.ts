/** Quiz du niveau 2 · l'ampli à transistors (chapitre = section 1 à 10 du niveau). */
import type { QuizQuestion } from "../niveau-1/cours";

const q = (chapitre: number, question: string, options: string[], answer: number, explain: string): QuizQuestion => ({ chapitre, question, options, answer, explain });

export const QUIZ_2: QuizQuestion[] = [
  // 1 · Démarrer
  q(1, "D'où vient l'énergie que l'ampli envoie au haut-parleur ?", ["De l'alimentation", "Du signal de la radio", "Du transistor", "Du condensateur de liaison"], 0, "Le transistor dose l'énergie de l'alimentation au rythme du signal."),
  q(1, "Sur le symbole d'un NPN, la flèche…", ["Est sur l'émetteur et sort", "Est sur la base et entre", "Est sur le collecteur", "Est sur l'émetteur et entre"], 0, "Elle sort pour un NPN, elle entre pour un PNP."),
  q(1, "IB = 30 µA, β = 200, régime actif. IC ?", ["6 mA", "0,15 mA", "30 mA", "200 µA"], 0, "IC = β × IB = 200 × 30 µA."),
  q(1, "Base d'un NPN qui conduit à 5 V. Émetteur ?", ["≈ 4,35 V", "5 V", "5,65 V", "0,65 V"], 0, "L'émetteur se tient une jonction sous la base."),
  q(1, "VBE = 0,7 V et VCE = 0,1 V : le transistor est…", ["Saturé", "Bloqué", "En régime actif", "Claqué"], 0, "VCE minuscule avec une base passante : interrupteur fermé."),
  q(1, "Au multimètre, un transistor lit 0 V entre collecteur et émetteur dans les deux sens, hors circuit. Il est…", ["En court-circuit", "En bon état", "Un PNP", "Saturé"], 0, "Rien ne doit passer entre C et E hors circuit."),
  q(1, "0,5 W dans 8 Ω demandent une tension crête d'environ…", ["2,8 V", "0,5 V", "4 V", "8 V"], 0, "Ucrête = √(2 × 0,5 × 8) = √8."),
  // 2 · Interrupteur
  q(2, "Pour saturer franchement un transistor qui commute 50 mA, on vise un courant de base d'environ…", ["5 mA", "0,25 mA", "50 mA", "0,5 µA"], 0, "IB ≈ IC / 10 couvre les transistors au β le plus faible."),
  q(2, "Charge de 40 mA, commande 5 V, IB = IC / 10. RB ?", ["≈ 1,1 kΩ", "≈ 125 Ω", "≈ 11 kΩ", "≈ 110 kΩ"], 0, "RB = (5 − 0,65) / 4 mA ≈ 1,09 kΩ."),
  q(2, "La diode de roue libre d'un relais se place…", ["En parallèle sur la bobine, cathode au +", "En série avec la bobine", "En parallèle, anode au +", "Entre base et émetteur"], 0, "Elle ne conduit qu'à la coupure, pour laisser tourner le courant de la bobine."),
  q(2, "Pour couper le + d'une charge reliée à la masse, on utilise…", ["Un PNP, émetteur au +", "Un NPN, émetteur à la masse", "Une diode", "Un PNP, émetteur à la masse"], 0, "Côté +, c'est le PNP qui commute."),
  q(2, "Un PNP en 12 V commandé directement par une sortie 5 V…", ["Ne se bloque jamais", "Fonctionne parfaitement", "Claque immédiatement", "Ne conduit jamais"], 0, "Sa base reste 7 V sous l'émetteur : il reste passant."),
  q(2, "Dans le relais anti-ploc, la zener en série avec la base sert à…", ["Donner un seuil net de déclenchement", "Protéger le relais", "Décharger le condensateur", "Augmenter le gain"], 0, "Le transistor ne reçoit rien tant que C n'a pas dépassé Uz + 0,65 V."),
  q(2, "Saturé, un transistor qui laisse passer 100 mA sous 0,1 V dissipe…", ["10 mW", "1 W", "100 mW", "0,1 mW"], 0, "P = 0,1 × 0,1 = 10 mW."),
  // 3 · Suiveur
  q(3, "Gain en tension d'un suiveur d'émetteur ?", ["Un peu moins de 1", "β", "RC / RE", "Zéro"], 0, "La sortie recopie l'entrée, à re près."),
  q(3, "β = 150, RE = 1 kΩ. Impédance vue depuis la base ?", ["≈ 151 kΩ", "1 kΩ", "≈ 6,6 Ω", "150 Ω"], 0, "Zin = (β + 1) × RE."),
  q(3, "Source de 30 kΩ, β = 150. Impédance de sortie du suiveur (sans re) ?", ["≈ 200 Ω", "30 kΩ", "4,5 MΩ", "150 Ω"], 0, "Zout ≈ Rsource / (β + 1)."),
  q(3, "Pourquoi un tampon entre le détecteur de la radio et le volume ?", ["Le détecteur, très résistant, perdrait l'essentiel du signal dans le potentiomètre", "Pour amplifier la tension", "Pour filtrer la porteuse", "Pour inverser le signal"], 0, "47 kΩ face à 10 kΩ : il ne resterait qu'un sixième du signal."),
  q(3, "Un suiveur NPN chargé par une petite résistance écrête d'abord…", ["Le bas du signal", "Le haut du signal", "Les deux à la fois", "Jamais"], 0, "Vers le bas, il n'a que son courant de repos."),
  q(3, "La base d'un suiveur n'est reliée qu'à un condensateur. Le montage…", ["Ne peut pas se polariser", "Marche très bien", "A un gain de β", "Devient une source de courant"], 0, "Toute base a besoin d'un chemin continu."),
  q(3, "Le pont de polarisation d'un tampon doit faire passer au moins…", ["Dix fois le courant de base", "Le courant d'émetteur", "Un ampère", "La moitié du courant de base"], 0, "Au-delà, il chargerait inutilement la source."),
  // 4 · Sources
  q(4, "Source de courant : VB = 3,65 V, RE = 300 Ω. Courant ?", ["10 mA", "12,2 mA", "1 mA", "3 mA"], 0, "I = (3,65 − 0,65) / 300."),
  q(4, "Dans une source de courant à NPN, la charge se place…", ["Dans le collecteur", "Dans l'émetteur", "Dans la base", "En parallèle sur RE"], 0, "RE fixe le courant, la charge le reçoit côté collecteur."),
  q(4, "12 V, VE = 3 V. Compliance de la source ?", ["≈ 8,8 V", "12 V", "3 V", "≈ 15 V"], 0, "12 − 3 − 0,2."),
  q(4, "Pourquoi viser VE d'au moins 1 V dans une source ?", ["Pour que la dérive de VBE (2 mV/°C) compte peu", "Pour augmenter la compliance", "Pour saturer le transistor", "Pour réduire β"], 0, "La dérive relative vaut ΔVBE / VE."),
  q(4, "Dans un miroir de courant, le premier transistor est monté…", ["En diode (collecteur relié à la base)", "En suiveur", "Saturé", "Bloqué"], 0, "Sa VBE fixe le courant du jumeau."),
  q(4, "Deux transistors d'un miroir ont 1 °C d'écart. Erreur de copie typique ?", ["≈ 8 %", "≈ 0,1 %", "≈ 50 %", "Aucune"], 0, "2 mV d'écart sur 25 mV : e^0,08 ≈ 1,08."),
  q(4, "Avec une source de courant, le voyant d'une pile qui passe de 9 V à 6 V…", ["Garde son éclat", "S'éteint", "Brille deux fois plus", "Clignote"], 0, "Le courant ne dépend plus de la pile, dans la limite de la compliance."),
  // 5 · Gain
  q(5, "re d'un transistor à 2,5 mA ?", ["10 Ω", "25 Ω", "62,5 Ω", "2,5 Ω"], 0, "re = 25 mV / 2,5 mA."),
  q(5, "IC est multiplié par 10 quand VBE augmente d'environ…", ["60 mV", "0,6 V", "6 mV", "2 mV"], 0, "C'est la loi exponentielle du transistor."),
  q(5, "RC = 10 kΩ, RE = 475 Ω, IC = 1 mA. Gain ?", ["≈ 20", "≈ 400", "≈ 10", "≈ 2"], 0, "10 000 / (475 + 25) = 20."),
  q(5, "Un émetteur commun sans résistance d'émetteur…", ["A un gain énorme mais déforme et dérive", "A un gain de 1", "Ne peut pas fonctionner", "Est parfaitement linéaire"], 0, "Le gain RC / re change avec le courant, donc avec le signal."),
  q(5, "Le condensateur de découplage d'émetteur sert à…", ["Garder le gain en alternatif sans perdre la stabilité en continu", "Bloquer le continu à l'entrée", "Filtrer l'alimentation", "Supprimer le ronflement"], 0, "Il court-circuite RE2 pour le signal seulement."),
  q(5, "Au repos, le collecteur du préampli est presque à l'alimentation. Le transistor est…", ["Bloqué", "Saturé", "En régime actif normal", "En court-circuit C-E"], 0, "Aucun courant dans RC : pas de chute."),
  q(5, "VBE à courant constant varie avec la température d'environ…", ["−2 mV/°C", "+2 mV/°C", "−0,2 V/°C", "0"], 0, "C'est la dérive à compenser par la résistance d'émetteur."),
  // 6 · Différentiel
  q(6, "Une paire différentielle amplifie surtout…", ["La différence de ses deux entrées", "La somme de ses entrées", "L'alimentation", "Le courant de queue"], 0, "Le mode commun est rejeté."),
  q(6, "Courant de queue 2 mA, transistor 1 à 1,3 mA. Transistor 2 ?", ["0,7 mA", "1,3 mA", "2 mA", "3,3 mA"], 0, "La somme reste égale à la queue."),
  q(6, "RC = 10 kΩ, re = 50 Ω, pas de RE. Gain différentiel en sortie simple ?", ["100", "200", "50", "10"], 0, "RC / (2 re) = 10 000 / 100."),
  q(6, "Remplacer la résistance de queue par une source de courant améliore…", ["Le taux de réjection du mode commun", "Le gain différentiel seul", "La puissance de sortie", "Le décalage"], 0, "La queue ne bouge plus avec le mode commun."),
  q(6, "Décalage de 3 mV, gain 50. Erreur en sortie ?", ["150 mV", "3 mV", "50 mV", "17 mV"], 0, "Le décalage est amplifié comme un signal."),
  q(6, "Pour un faible décalage, la paire d'entrée doit être…", ["Appariée et à la même température", "Faite de deux transistors différents", "Saturée", "Sans courant de queue"], 0, "Même VBE, même température."),
  q(6, "Un miroir de courant en charge de la paire…", ["Augmente fortement le gain", "Supprime le gain", "Remplace la queue", "Inverse les entrées"], 0, "C'est la charge active."),
  // 7 · Sortie
  q(7, "Dans un push-pull, au repos sans polarisation…", ["Aucun transistor ne conduit", "Les deux conduisent fort", "Seul le NPN conduit", "Le haut-parleur reçoit l'alimentation"], 0, "D'où le rendement, et la zone morte."),
  q(7, "La distorsion de croisement vient…", ["De la zone morte de ±0,65 V autour de zéro", "De la saturation", "Du condensateur de sortie", "De l'alimentation"], 0, "Aucun transistor ne conduit tant que le signal reste sous un VBE."),
  q(7, "Multiplicateur de VBE : VBE = 0,65 V, R1 = 1,5 kΩ, R2 = 1 kΩ. Tension ?", ["≈ 1,63 V", "≈ 0,65 V", "≈ 1,5 V", "≈ 2,5 V"], 0, "0,65 × (1 + 1,5)."),
  q(7, "Contre l'emballement thermique du push-pull, on…", ["Colle la polarisation au radiateur et ajoute des résistances d'émetteur", "Supprime le radiateur", "Augmente le courant de repos", "Retire les diodes"], 0, "La polarisation doit suivre la température."),
  q(7, "Darlington de β1 = 100 et β2 = 30. Gain total ?", ["3 000", "130", "70", "3,3"], 0, "Les gains se multiplient."),
  q(7, "12 V, 8 Ω, alimentation unique. Dissipation au pire par transistor de sortie ?", ["≈ 0,46 W", "≈ 4,5 W", "≈ 18 W", "≈ 46 mW"], 0, "(12/2)² / (π² × 8)."),
  q(7, "Haut-parleur de 8 Ω et coupure à 40 Hz. Condensateur de sortie ?", ["≈ 500 µF", "≈ 5 µF", "≈ 50 mF", "≈ 50 nF"], 0, "C = 1 / (2π × 40 × 8)."),
  // 8 · Boucle
  q(8, "A = 5 000, B = 1/50. Gain bouclé ?", ["≈ 49,5", "5 000", "100", "1"], 0, "5 000 / (1 + 100)."),
  q(8, "Quand A B est grand, le gain bouclé tend vers…", ["1 / B", "A", "A × B", "0"], 0, "Il ne dépend plus que de la boucle."),
  q(8, "La contre-réaction divise la distorsion par…", ["1 + A B", "A", "B", "2"], 0, "La boucle corrige ce qu'elle voit."),
  q(8, "Rf = 47 kΩ, Rg = 2,2 kΩ. Gain bouclé ?", ["≈ 22", "≈ 11", "≈ 47", "≈ 2,2"], 0, "1 + 47 / 2,2 ≈ 22,4."),
  q(8, "Le condensateur en série avec Rg sert à…", ["Mettre le gain continu à 1 pour tenir le point milieu", "Augmenter le gain", "Filtrer les aigus", "Éviter le « ploc »"], 0, "En continu, la sortie recopie la base 1."),
  q(8, "Effet Miller : Ccb = 3 pF, gain 200. Capacité vue de la base ?", ["≈ 600 pF", "3 pF", "≈ 67 pF", "≈ 200 pF"], 0, "3 pF × (1 + 200)."),
  q(8, "Un ampli bouclé chauffe en silence et l'oscilloscope montre 300 kHz en sortie. C'est…", ["Une oscillation", "De la distorsion de croisement", "Un ronflement", "Normal"], 0, "Compensation ou réseau de sortie à revoir."),
  // 9 · Alimentation
  q(9, "Zener 9,1 V et ballast NPN. Sortie ?", ["≈ 8,45 V", "9,1 V", "9,75 V", "≈ 0,65 V"], 0, "Le ballast est un suiveur : VZ − 0,65."),
  q(9, "Avec un ballast, la zener ne fournit plus que…", ["Le courant de base et son propre minimum", "Tout le courant de charge", "Rien du tout", "Le courant de court-circuit"], 0, "C'est le transistor qui alimente la charge."),
  q(9, "Entrée 18 V, sortie 12 V, charge 0,3 A. Dissipation du ballast ?", ["1,8 W", "3,6 W", "5,4 W", "0,3 W"], 0, "(18 − 12) × 0,3."),
  q(9, "Limitation par Rs = 0,47 Ω et un NPN. Limite ?", ["≈ 1,4 A", "≈ 0,47 A", "≈ 0,3 A", "≈ 14 A"], 0, "0,65 / 0,47."),
  q(9, "Le ronflement de l'ampli est à 100 Hz. Origine probable ?", ["L'alimentation redressée", "Le relais", "La boucle", "Le haut-parleur"], 0, "Redressement double alternance : 100 Hz."),
  q(9, "Une zener seule doit alimenter 0,4 A. Au repos, sans charge, elle…", ["Absorbe tout le courant de la résistance et chauffe fort", "Ne consomme rien", "Se bloque", "Monte à l'entrée"], 0, "C'est pour ça qu'on ajoute un ballast."),
  q(9, "Pour filtrer l'ondulation de la sortie d'un régulateur à ballast, on peut…", ["Mettre un condensateur sur la référence", "Retirer la zener", "Augmenter Rs", "Supprimer le radiateur"], 0, "Le ballast recopie sa base : filtrer la base suffit."),
  // 10 · Contrôle
  q(10, "Au repos, le point milieu d'un push-pull sur 12 V doit être vers…", ["6 V", "12 V", "0 V", "0,65 V"], 0, "Au milieu, pour une excursion symétrique."),
  q(10, "35 mV aux bornes d'une résistance d'émetteur de 0,47 Ω. Courant ?", ["≈ 75 mA", "≈ 16 mA", "≈ 0,75 A", "≈ 7,5 mA"], 0, "I = 0,035 / 0,47."),
  q(10, "Sous tension, VBE = 1,8 V sur un transistor. Diagnostic ?", ["Jonction base-émetteur coupée", "Transistor saturé", "Normal", "Transistor en régime actif"], 0, "Une jonction saine ne dépasse pas 0,7 V environ."),
  q(10, "Son qui gratte à faible volume seulement. Panne probable ?", ["Polarisation du push-pull", "Condensateur de liaison", "Alimentation", "Relais"], 0, "Distorsion de croisement."),
  q(10, "Dans une fiche technique, on conçoit avec le hFE…", ["Minimum", "Typique", "Maximum", "Moyen des trois"], 0, "Le circuit doit marcher avec le pire transistor."),
  q(10, "Ptot = 12,5 W à 25 °C, −0,1 W/°C. À 85 °C de boîtier ?", ["6,5 W", "12,5 W", "8,5 W", "4 W"], 0, "12,5 − 60 × 0,1."),
  q(10, "Avant de remplacer un transistor par un « équivalent », on vérifie d'abord…", ["Son brochage", "Sa couleur", "Son prix", "Son poids"], 0, "Même boîtier ne veut pas dire mêmes pattes."),
];
