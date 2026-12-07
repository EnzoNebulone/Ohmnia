/** Quiz du niveau 2 · Transistors bipolaires (chapitre = section 2.x). */
import type { QuizQuestion } from "../niveau-1/cours";

const q = (chapitre: number, question: string, options: string[], answer: number, explain: string): QuizQuestion => ({ chapitre, question, options, answer, explain });

export const QUIZ_BJT: QuizQuestion[] = [
  // 2.1
  q(1, "Dans un NPN en fonctionnement normal, quelle jonction est polarisée en direct ?", ["Base-émetteur", "Base-collecteur", "Les deux", "Aucune"], 0, "B-E conduit (≈ 0,6 V), B-C est bloquée."),
  q(1, "IB = 20 µA, β = 150, transistor non saturé. IC ?", ["3 mA", "150 µA", "20 mA", "0,13 mA"], 0, "IC = β IB = 150 × 20 µA."),
  q(1, "Sur le symbole d'un transistor, la flèche est sur…", ["L'émetteur", "La base", "Le collecteur", "Le boîtier"], 0, "Elle indique le sens du courant d'émetteur."),
  q(1, "Pour un PNP, le courant entre par…", ["L'émetteur", "Le collecteur", "La base", "Aucune broche"], 0, "Tout est inversé par rapport au NPN."),
  q(1, "VCE ≈ 0,1 V avec un fort courant de base : le transistor est…", ["Saturé", "Bloqué", "Linéaire", "Grillé"], 0, "Il se comporte comme un interrupteur fermé."),
  q(1, "Pourquoi ne jamais concevoir en comptant sur une valeur précise de β ?", ["Elle varie énormément d'un transistor à l'autre et avec la température", "Elle est toujours de 100", "Elle est nulle en continu", "Elle est secrète"], 0, "Un bon circuit marche pour β de 50 à 500."),
  q(1, "VBE d'un transistor silicium qui conduit ?", ["≈ 0,6 à 0,7 V", "≈ 0,1 V", "≈ 2 V", "≈ 5 V"], 0, "C'est une jonction de diode."),
  q(1, "Le collecteur d'un NPN doit être…", ["Plus positif que l'émetteur", "Plus négatif que l'émetteur", "Relié à la base", "À la masse"], 0, "Règle 1 du NPN."),
  // 2.2
  q(2, "Charge de 100 mA, β min 50. Courant de base à prévoir pour saturer franchement ?", ["≈ 10 mA (β forcé de 10)", "2 mA", "100 mA", "0,5 mA"], 0, "On prend une marge de 5 à 10 : IB ≈ IC / 10."),
  q(2, "Base d'un suiveur à 5 V. Tension d'émetteur ?", ["≈ 4,4 V", "5 V", "5,6 V", "0,6 V"], 0, "VE = VB − 0,6 V."),
  q(2, "Gain en tension d'un suiveur d'émetteur ?", ["≈ 1", "≈ β", "≈ RC / RE", "≈ 0"], 0, "La sortie suit l'entrée."),
  q(2, "Charge de 1 kΩ sur l'émetteur d'un suiveur (β = 100). Impédance vue sur la base ?", ["≈ 100 kΩ", "1 kΩ", "10 Ω", "1 MΩ"], 0, "Z = (β + 1) RE."),
  q(2, "Source de courant : base à 2,6 V, RE = 200 Ω. Courant ?", ["10 mA", "13 mA", "2,6 mA", "1 mA"], 0, "(2,6 − 0,6) / 200 = 10 mA."),
  q(2, "Émetteur commun, RC = 10 kΩ, RE = 1 kΩ. Gain ?", ["≈ −10", "≈ +10", "≈ −1", "≈ −100"], 0, "G = −RC / RE ; le signe moins traduit l'inversion."),
  q(2, "Pour la meilleure excursion, VC au repos se place…", ["À mi-chemin entre VCC et VE", "À VCC", "À la masse", "À VB"], 0, "Le signal peut monter et descendre autant."),
  q(2, "Un déphaseur RC = RE fournit…", ["Deux sorties de même amplitude, en opposition de phase", "Un gain de 10", "Une tension continue", "Un signal carré"], 0, "Sortie collecteur −1, sortie émetteur +1."),
  q(2, "Rôle de la diode de roue libre aux bornes d'un relais ?", ["Absorber la surtension à la coupure", "Allumer le relais plus vite", "Augmenter le gain", "Réduire la consommation"], 0, "Sinon L di/dt détruit le transistor."),
  // 2.3
  q(3, "re à IC = 2,5 mA ?", ["10 Ω", "25 Ω", "62,5 Ω", "2,5 Ω"], 0, "25 mV / 2,5 mA."),
  q(3, "Pour multiplier IC par 10, VBE augmente d'environ…", ["60 mV", "6 mV", "0,6 V", "10 mV"], 0, "Loi exponentielle : 60 mV par décade."),
  q(3, "Dérive de VBE avec la température ?", ["≈ −2,1 mV/°C", "≈ +2,1 mV/°C", "≈ −21 mV/°C", "Nulle"], 0, "Elle baisse quand le transistor chauffe."),
  q(3, "Transconductance gm à IC = 1 mA ?", ["40 mS", "1 mS", "25 mS", "4 S"], 0, "gm = IC / VT = 1 mA / 25 mV."),
  q(3, "RC = 4,7 kΩ, RE = 100 Ω, re = 25 Ω. Gain réel ?", ["≈ −37,6", "−47", "−188", "−4,7"], 0, "−4 700 / 125."),
  q(3, "Qu'est-ce que l'emballement thermique ?", ["Le courant fait chauffer, qui fait monter le courant…", "Un refroidissement brutal", "Une oscillation à haute fréquence", "La saturation"], 0, "Évité par RE."),
  q(3, "Effet Miller : Ccb = 3 pF, gain 99. Capacité d'entrée ?", ["300 pF", "3 pF", "297 pF", "33 pF"], 0, "3 × (1 + 99)."),
  q(3, "Que décrit la tension d'Early ?", ["La légère hausse de IC avec VCE", "La tension de saturation", "La tension de claquage", "Le seuil de VBE"], 0, "Une pente de sortie finie."),
  // 2.4
  q(4, "La distorsion de croisement apparaît dans…", ["Un push-pull non polarisé", "Un suiveur seul", "Un miroir de courant", "Une source de courant"], 0, "Zone morte de ±0,6 V."),
  q(4, "β d'un Darlington de deux transistors de β = 80 ?", ["6 400", "160", "80", "40"], 0, "Les gains se multiplient."),
  q(4, "VBE d'un Darlington ?", ["≈ 1,2 V", "≈ 0,6 V", "≈ 0,1 V", "≈ 2,4 V"], 0, "Deux jonctions en série."),
  q(4, "Une paire différentielle amplifie…", ["La différence entre ses deux entrées", "La somme des entrées", "Seulement le continu", "Rien"], 0, "Le mode commun est rejeté."),
  q(4, "CMRR désigne…", ["Le taux de réjection du mode commun", "Le courant maximal", "La résistance de charge", "Le gain du push-pull"], 0, "Rapport gain différentiel / gain de mode commun."),
  q(4, "Miroir de courant sur 15 V, Rprog = 14,4 kΩ. Courant copié ?", ["≈ 1 mA", "≈ 15 mA", "≈ 0,1 mA", "≈ 14 mA"], 0, "(15 − 0,6) / 14 400."),
  q(4, "Pourquoi apparier les transistors d'un miroir ?", ["Pour qu'à même VBE ils conduisent le même courant", "Pour le style", "Pour augmenter β", "Pour réduire la tension"], 0, "Même IS, même température."),
  q(4, "Le montage cascode sert surtout à…", ["Supprimer l'effet Miller et élargir la bande passante", "Augmenter la consommation", "Saturer plus vite", "Redresser"], 0, "Le collecteur du transistor d'entrée reste fixe."),
  // 2.5
  q(5, "A = 100 000, B = 0,1. Gain en boucle fermée ?", ["≈ 10", "≈ 100 000", "≈ 0,1", "≈ 1"], 0, "G ≈ 1 / B."),
  q(5, "La contre-réaction négative rend le gain…", ["Plus faible mais précis et stable", "Plus fort et instable", "Nul", "Négatif"], 0, "Il ne dépend plus que du réseau de retour."),
  q(5, "Avec un gain de boucle de 49, la distorsion est…", ["Divisée par 50", "Multipliée par 50", "Inchangée", "Divisée par 49²"], 0, "Facteur 1 + AB."),
  q(5, "Pont de retour R1 = 22 kΩ, R2 = 2,2 kΩ. Gain non inverseur ?", ["11", "10", "0,1", "24,2"], 0, "1 + 22 / 2,2."),
  q(5, "Une résistance d'émetteur constitue…", ["Une contre-réaction locale", "Une contre-réaction positive", "Une source de courant", "Un filtre"], 0, "Elle s'oppose aux variations de IC."),
  q(5, "Risque d'une contre-réaction mal conçue ?", ["L'oscillation", "La perte totale de gain", "Un court-circuit", "Aucun"], 0, "Les déphasages la rendent positive à haute fréquence."),
  q(5, "La bande passante en boucle fermée est…", ["Élargie du facteur 1 + AB", "Réduite de 1 + AB", "Inchangée", "Nulle"], 0, "On échange gain contre bande passante."),
  // 2.6
  q(6, "Zener de 5,1 V avec ballast NPN. Tension de sortie ?", ["≈ 4,5 V", "5,1 V", "5,7 V", "0,6 V"], 0, "VZ − 0,6 V."),
  q(6, "Ballast : 15 V entrée, 5 V sortie, 0,4 A. Puissance dissipée ?", ["4 W", "2 W", "6 W", "0,4 W"], 0, "(15 − 5) × 0,4."),
  q(6, "Limitation de courant à 300 mA par transistor de mesure. Rmesure ?", ["2 Ω", "0,2 Ω", "20 Ω", "3 Ω"], 0, "0,6 V / 0,3 A."),
  q(6, "Dans un pont en H, que ne faut-il jamais faire ?", ["Fermer les deux transistors d'une même branche", "Fermer deux transistors en diagonale", "Mettre des diodes", "Inverser le moteur"], 0, "Court-circuit franc."),
  q(6, "Quel circuit intégré regroupe sept Darlington avec diodes ?", ["ULN2003", "NE555", "LM317", "LM358"], 0, "Pratique pour relais et moteurs pas à pas."),
  q(6, "Dans un ampli audio, que fait le multiplicateur de VBE ?", ["Il polarise le push-pull de sortie", "Il fixe le gain", "Il filtre l'alimentation", "Il protège le haut-parleur"], 0, "Il règle le courant de repos (classe AB)."),
  q(6, "L'architecture paire diff. → étage de gain → push-pull, c'est…", ["Celle d'un ampli-op", "Celle d'un redresseur", "Celle d'un oscillateur à quartz", "Celle d'un relais"], 0, "On la retrouve au niveau 4."),
];
