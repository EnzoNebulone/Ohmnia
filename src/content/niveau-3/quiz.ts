/** Quiz du niveau 3 · Transistors à effet de champ (chapitre = section 3.x). */
import type { QuizQuestion } from "../niveau-1/cours";

const q = (chapitre: number, question: string, options: string[], answer: number, explain: string): QuizQuestion => ({ chapitre, question, options, answer, explain });

export const QUIZ_FET: QuizQuestion[] = [
  // 3.1
  q(1, "Qu'est-ce qui commande un FET ?", ["La tension grille-source", "Le courant de grille", "Le courant de drain", "La température du boîtier"], 0, "C'est un composant commandé en tension."),
  q(1, "Courant continu dans la grille d'un MOSFET ?", ["Quasi nul", "≈ ID / 100", "≈ ID", "Environ 1 mA"], 0, "La grille est isolée par un oxyde."),
  q(1, "Un MOSFET N à enrichissement avec VGS = 0 est…", ["Bloqué", "Passant", "Détruit", "En région ohmique"], 0, "Il faut dépasser Vth."),
  q(1, "Un JFET N avec VGS = 0 conduit…", ["IDSS", "Rien", "Un courant infini", "Seulement si VDS < 0"], 0, "C'est un composant à appauvrissement."),
  q(1, "Pour bloquer un JFET N, la grille doit être…", ["Plus négative que la source, au-delà de VP", "Plus positive que le drain", "En l'air", "Reliée au drain"], 0, "VGS < VP (négatif)."),
  q(1, "Vth = 2 V, ID = 0,1 A à VGS = 3 V (saturation). À VGS = 4 V ?", ["0,4 A", "0,2 A", "0,1 A", "0,8 A"], 0, "(VGS − Vth)² passe de 1 à 4."),
  q(1, "En région ohmique, le FET se comporte comme…", ["Une résistance commandée par VGS", "Une source de courant", "Un circuit ouvert", "Une diode"], 0, "VDS petit : canal résistif."),
  q(1, "En saturation, le courant de drain dépend surtout de…", ["VGS", "VDS", "La charge", "Le courant de grille"], 0, "Source de courant commandée."),
  // 3.2
  q(2, "Pourquoi un circuit à FET doit-il tolérer de grosses variations de Vth ?", ["Vth varie du simple au double entre exemplaires", "Vth est toujours de 0,6 V", "Vth n'existe que pour les JFET", "Pour économiser du courant"], 0, "Ex. 2N7000 : 0,8 à 3 V."),
  q(2, "gm d'un FET à ID = 2 mA avec VGS − Vth = 1 V ?", ["4 mS", "80 mS", "2 mS", "0,5 mS"], 0, "gm = 2 ID / (VGS − Vth)."),
  q(2, "Source de courant JFET, grille reliée à la source sans résistance. Courant ?", ["IDSS", "Zéro", "VP / R", "Dépend de la charge"], 0, "VGS = 0."),
  q(2, "On ajoute RS dans une source de courant à JFET : le courant…", ["Baisse", "Monte", "Devient IDSS", "S'annule"], 0, "Autopolarisation : VGS = −ID RS."),
  q(2, "Suiveur de source : VG = 7 V, VGS = 2,2 V. VS ?", ["4,8 V", "9,2 V", "7 V", "6,4 V"], 0, "VS = VG − VGS."),
  q(2, "Gain d'un ampli source commune avec RD = 4,7 kΩ, gm = 2 mS, RS découplée ?", ["≈ −9,4", "≈ +9,4", "≈ −2,35", "≈ −94"], 0, "−gm × RD."),
  q(2, "Rôle de la résistance de 1 MΩ grille-masse dans un ampli à JFET ?", ["Référencer la grille à 0 V sans charger l'entrée", "Limiter ID", "Augmenter le gain", "Découpler l'alimentation"], 0, "Le courant de grille étant nul, VG = 0 en continu."),
  q(2, "Pour un gain élevé avec une entrée haute impédance, on combine…", ["Un FET en entrée puis un bipolaire", "Deux JFET en parallèle", "Un MOSFET de puissance seul", "Une diode et un FET"], 0, "Chacun dans son domaine."),
  q(2, "Un FET peut servir de résistance variable à condition que…", ["VDS reste petit", "VDS soit maximal", "La grille soit en l'air", "Il soit bloqué"], 0, "Région ohmique."),
  // 3.3
  q(3, "Comment mesure-t-on IDSS ?", ["Grille à la source, quelques volts sur le drain", "Grille au +", "Drain en l'air", "Source au drain"], 0, "VGS = 0."),
  q(3, "IDSS = 6 mA, VP = −2 V. ID à VGS = −1 V ?", ["1,5 mA", "3 mA", "6 mA", "0 mA"], 0, "6 × (1 − 0,5)² = 1,5 mA."),
  q(3, "Fuite de grille d'un JFET quand la température monte de 20 °C ?", ["Multipliée par ≈ 4", "Inchangée", "Divisée par 2", "Multipliée par 20"], 0, "Doublement tous les 10 °C."),
  q(3, "Pourquoi garde-t-on VDS modeste dans un étage d'entrée JFET de précision ?", ["Au-delà, la fuite de grille augmente fortement", "Pour augmenter IDSS", "Pour bloquer le JFET", "Pour économiser la pile"], 0, "Ionisation par impact."),
  q(3, "Avantage du JFET face au bipolaire pour un micro piézo ?", ["Pas de courant de base qui charge la source", "Gain plus élevé", "VBE stable", "Il supporte plus de courant"], 0, "Impédance d'entrée énorme."),
  q(3, "Une diode régulatrice de courant (CRD) est…", ["Un JFET dont grille et source sont reliées", "Une Zener", "Un MOSFET P", "Une LED"], 0, "Source de courant en un boîtier."),
  q(3, "Que se passe-t-il si on polarise la grille d'un JFET N à +1 V par rapport à la source ?", ["La jonction conduit, l'entrée n'est plus haute impédance", "Le JFET se bloque", "Rien", "IDSS double sans risque"], 0, "La grille est une diode."),
  q(3, "Pour viser un courant précis avec un JFET, on…", ["Mesure le transistor ou ajuste RS", "Lit IDSS typique et on lui fait confiance", "Supprime RS", "Met la grille au drain"], 0, "IDSS est trop dispersé."),
  // 3.4
  q(4, "Interrupteur côté bas : où est la source du MOSFET N ?", ["À la masse", "Au +", "Sur la charge, côté +", "En l'air"], 0, "VGS = tension de commande."),
  q(4, "À quoi sert la résistance de 100 kΩ grille-source ?", ["Bloquer le MOSFET quand la commande flotte", "Limiter le courant de charge", "Faire une source de courant", "Accélérer la commutation"], 0, "Une grille en l'air peut garder une charge."),
  q(4, "Un MOSFET P côté haut est passant quand sa grille est…", ["Bien plus basse que sa source", "Au même potentiel que la source", "Plus haute que sa source", "En l'air"], 0, "VGS négatif."),
  q(4, "Inverseur CMOS, entrée haute. Sortie ?", ["Basse", "Haute", "Flottante", "Mi-tension"], 0, "Le N conduit, le P est bloqué."),
  q(4, "Consommation au repos d'une porte CMOS ?", ["Quasi nulle", "≈ 1 mA", "Proportionnelle à VDD", "Celle d'une LED"], 0, "Un seul transistor conduit à la fois."),
  q(4, "MLI à 40 % sous 12 V. Tension moyenne ?", ["4,8 V", "7,2 V", "12 V", "0,4 V"], 0, "0,4 × 12."),
  q(4, "Pourquoi un FET peut-il commuter un signal alternatif ?", ["Son canal conduit dans les deux sens", "Il redresse", "Il amplifie", "Il ne conduit qu'en continu"], 0, "Canal symétrique."),
  q(4, "Charge mémorisée 1 nF, fuite 5 pA. Dérive ?", ["5 mV/s", "0,5 mV/s", "5 V/s", "50 mV/s"], 0, "I / C."),
  // 3.5
  q(5, "MOSFET passant, 4 A, RDS(on) = 25 mΩ. Puissance ?", ["0,4 W", "0,1 W", "4 W", "1 W"], 0, "16 × 0,025."),
  q(5, "VGS(th) indique…", ["La tension où le MOSFET commence à peine à conduire", "La tension pour RDS(on) minimale", "La tension de claquage", "La tension drain-source max"], 0, "Défini à ≈ 250 µA."),
  q(5, "Qg = 60 nC, courant de grille 20 mA. Durée de charge ?", ["3 µs", "300 ns", "30 µs", "1,2 µs"], 0, "60 nC / 20 mA."),
  q(5, "Pont en H : quelle combinaison court-circuite l'alimentation ?", ["Haut et bas du même côté", "Diagonale gauche-droite", "Les deux du bas", "Tout ouvert"], 0, "Shoot-through."),
  q(5, "Quel rôle jouent les diodes internes des MOSFET dans un pont en H ?", ["La roue libre du moteur pendant les temps morts", "Elles augmentent la vitesse", "Elles bloquent le courant inverse", "Aucun"], 0, "Le courant du moteur continue de circuler."),
  q(5, "VGS maximum typique d'un MOSFET ?", ["±20 V", "±2 V", "±200 V", "±0,6 V"], 0, "L'oxyde est fragile."),
  q(5, "Protection contre l'inversion : le MOSFET P a sa grille…", ["À la masse", "Au + de la pile", "En l'air", "Sur la source"], 0, "VGS devient négatif seulement si la pile est dans le bon sens."),
  q(5, "RDS(on) quand le MOSFET chauffe ?", ["Augmente", "Diminue", "Reste constante", "S'annule"], 0, "≈ × 1,5 à 100 °C."),
  // 3.6
  q(6, "En régime linéaire, la puissance du MOSFET vaut…", ["VDS × ID", "ID² × RDS(on)", "VGS × ID", "Zéro"], 0, "Il absorbe la tension restante."),
  q(6, "Puits de courant : VG = 4 V, VGS ≈ 2,5 V, RS = 5 Ω. Courant ?", ["300 mA", "800 mA", "500 mA", "30 mA"], 0, "1,5 / 5."),
  q(6, "Où lit-on la limite de puissance en régime linéaire continu ?", ["Courbe DC de l'aire de sécurité (SOA)", "RDS(on)", "Qg", "IDSS"], 0, "Bien plus restrictive."),
  q(6, "Pourquoi une résistance de source par MOSFET en parallèle en linéaire ?", ["Répartir le courant", "Réduire Qg", "Bloquer la diode interne", "Baisser Vth"], 0, "Sinon un seul MOSFET prend tout."),
  q(6, "Quel transistor pour une référence de tension stable ?", ["Bipolaire", "MOSFET de puissance", "JFET", "Aucun"], 0, "VBE prévisible."),
  q(6, "Pour commuter 10 A sous 24 V depuis une logique 5 V ?", ["MOSFET N niveau logique", "2N3904", "JFET", "Darlington sans résistance"], 0, "Commande en tension, faibles pertes."),
  q(6, "Un IGBT associe…", ["Une entrée MOSFET et une sortie bipolaire", "Deux JFET", "Une diode et un relais", "Un AOP et un MOSFET"], 0, "Pour les hautes tensions."),
  q(6, "Le point chaud d'un MOSFET en linéaire vient de…", ["Vth qui baisse quand une cellule chauffe", "RDS(on) qui monte", "La grille qui fuit", "Le bruit"], 0, "Coefficient en température négatif à faible courant."),
];
