/** Questions des chapitres ajoutés en v2.2 au niveau 1 (et compléments des chapitres existants). */
import type { QuizQuestion } from "../niveau-1/cours";

const q = (chapitre: number, question: string, options: string[], answer: number, explain: string): QuizQuestion => ({ chapitre, question, options, answer, explain });

export const QUIZ_1_V22: QuizQuestion[] = [
  // 7. Les résistances en vrai
  q(7, "Bandes marron, noir, rouge. Quelle valeur ?", ["102 Ω", "1 kΩ", "10 kΩ", "120 Ω"], 1, "Marron 1, noir 0, rouge = × 100 : 10 × 100 = 1 000 Ω."),
  q(7, "Bandes jaune, violet, marron. Quelle valeur ?", ["47 Ω", "470 Ω", "4,7 kΩ", "471 Ω"], 1, "Jaune 4, violet 7, marron = × 10 : 470 Ω."),
  q(7, "Une bande or en dernière position indique…", ["Une tolérance de 5 %", "Une puissance de 1 W", "Une résistance de précision 0,1 %", "Un multiplicateur × 1000"], 0, "Or = ± 5 %, argent = ± 10 %, marron = ± 1 %."),
  q(7, "Le calcul donne 400 Ω pour une LED. Quelle valeur E12 choisir ?", ["390 Ω", "470 Ω", "330 Ω", "1 kΩ"], 1, "On prend la valeur juste au-dessus pour ne pas dépasser le courant : 470 Ω."),
  q(7, "Une résistance CMS marquée « 103 » vaut…", ["103 Ω", "10 kΩ", "1 kΩ", "100 kΩ"], 1, "Deux chiffres puis le nombre de zéros : 10 suivi de 3 zéros = 10 000 Ω."),
  q(7, "Une 1 kΩ à 5 % peut mesurer…", ["Exactement 1 000 Ω", "Entre 950 et 1 050 Ω", "Entre 900 et 1 100 Ω", "Entre 995 et 1 005 Ω"], 1, "5 % de 1 000 = 50 Ω de part et d'autre."),
  // 8. Signaux
  q(8, "Le secteur en France est à 230 V. Il s'agit de la valeur…", ["De crête", "Efficace", "Moyenne", "Crête à crête"], 1, "230 V efficaces, soit environ 325 V de crête."),
  q(8, "Quelle est la valeur moyenne d'une tension sinusoïdale ?", ["Sa valeur de crête", "Zéro", "Sa valeur efficace", "La moitié de la crête"], 1, "Elle passe autant de temps en positif qu'en négatif : la moyenne est nulle."),
  q(8, "Un gain de +20 dB en tension correspond à…", ["× 2", "× 10", "× 20", "× 100"], 1, "20 dB = × 10 en tension ; 6 dB ≈ × 2."),
  q(8, "Un signal carré à 50 % passe 1 ms en haut, 1 ms en bas. Sa fréquence ?", ["1 kHz", "500 Hz", "2 kHz", "50 Hz"], 1, "La période fait 2 ms : f = 1 / 0,002 = 500 Hz."),
  // 9. L'oscilloscope
  q(9, "Calibre 2 V/div, le signal monte de 3 divisions. Amplitude ?", ["1,5 V", "6 V", "5 V", "0,67 V"], 1, "3 divisions × 2 V = 6 V."),
  q(9, "Base de temps 1 ms/div, une période occupe 4 divisions. Fréquence ?", ["4 kHz", "250 Hz", "4 Hz", "1 kHz"], 1, "T = 4 ms, f = 1 / 0,004 = 250 Hz."),
  q(9, "L'image défile sans s'arrêter. Que régler ?", ["Le calibre vertical", "Le déclenchement (trigger)", "La sonde", "L'alimentation"], 1, "Le déclenchement fixe le point de départ de chaque balayage : l'image se stabilise."),
  q(9, "Le couplage AC sert à…", ["Mesurer le secteur", "Retirer la composante continue pour voir une petite variation", "Augmenter la précision", "Mesurer le courant"], 1, "Il bloque le continu : on peut zoomer sur une petite ondulation posée sur une grande tension continue."),
  q(9, "Une sonde ×10 affiche 0,5 V sur un oscilloscope réglé en ×1. Tension réelle ?", ["0,05 V", "5 V", "0,5 V", "50 V"], 1, "La sonde divise par 10 : il faut multiplier la lecture par 10."),
  q(9, "Où se branche la pince de masse de la sonde ?", ["Sur n'importe quel point", "Sur le 0 V du montage", "Sur le + de l'alimentation", "Sur le secteur"], 1, "Elle est reliée à la terre : ailleurs que sur la masse, c'est un court-circuit."),
  // 11. Inductances et transformateurs
  q(11, "En continu établi, une bobine se comporte comme…", ["Un circuit ouvert", "Un fil", "Un condensateur", "Une source"], 1, "Une fois le courant établi, seule sa faible résistance de fil compte."),
  q(11, "Pourquoi met-on une diode de roue libre aux bornes d'un relais ?", ["Pour l'allumer plus vite", "Pour absorber la surtension à la coupure", "Pour économiser du courant", "Pour l'inverser"], 1, "À la coupure, la bobine produit une forte surtension qui détruirait le transistor de commande."),
  q(11, "Un transformateur fonctionne…", ["En continu", "Uniquement en alternatif", "Dans les deux cas", "Uniquement sur pile"], 1, "Il faut un champ magnétique variable : en continu, il ne transmet rien."),
  q(11, "Transformateur 230 V / 12 V, le secondaire débite 2 A. Courant primaire (idéal) ?", ["2 A", "Environ 0,1 A", "38 A", "12 A"], 1, "La puissance se conserve : 12 × 2 = 24 W, soit 24 / 230 ≈ 0,1 A au primaire."),
  q(11, "L'unité de l'inductance est…", ["Le farad", "Le henry", "Le weber", "L'ohm"], 1, "L'inductance se mesure en henrys (H), souvent en mH ou µH."),
  // 12. Diodes
  q(12, "Une diode au silicium conduit à partir d'environ…", ["0,2 V", "0,6 V", "2 V", "5 V"], 1, "Environ 0,6 à 0,7 V pour une diode silicium ; 0,3 V pour une Schottky."),
  q(12, "La bague d'une diode marque…", ["L'anode", "La cathode", "La puissance", "Rien"], 1, "La bague est la cathode, comme le trait du symbole."),
  q(12, "Un redresseur simple alternance garde…", ["Les deux alternances", "Une seule alternance", "Uniquement le continu", "Rien"], 1, "La diode bloque l'alternance négative : il reste une demi-sinusoïde sur deux."),
  q(12, "Le condensateur après le redresseur sert à…", ["Augmenter la fréquence", "Lisser la tension", "Protéger la diode", "Inverser la tension"], 1, "Il se charge aux crêtes et alimente le montage entre deux crêtes : l'ondulation diminue."),
  q(12, "Une zener de 5,1 V montée en inverse avec une résistance sert à…", ["Redresser", "Fixer une tension de 5,1 V", "Amplifier", "Filtrer les aigus"], 1, "En inverse, elle maintient environ 5,1 V à ses bornes : c'est une référence de tension simple."),
  // 13. Impédance et filtres
  q(13, "En continu, un condensateur se comporte comme…", ["Un fil", "Un circuit ouvert", "Une résistance de 1 Ω", "Une bobine"], 1, "À fréquence nulle, sa réactance est infinie."),
  q(13, "Un filtre passe-haut RC est formé de…", ["R puis C vers la masse", "C puis R vers la masse", "Deux résistances", "Une diode et un condensateur"], 1, "C en série, R vers la masse : il bloque le continu et les basses fréquences."),
  q(13, "À la fréquence de coupure, la sortie d'un filtre RC vaut…", ["0 %", "50 %", "70,7 % (−3 dB)", "100 %"], 2, "fc est par définition le point à −3 dB, soit 1 / √2 de l'entrée."),
  q(13, "On multiplie C par 4 dans un circuit LC. La fréquence de résonance…", ["Est multipliée par 4", "Est divisée par 2", "Est divisée par 4", "Ne change pas"], 1, "f0 dépend de 1 / √(LC) : C × 4 → f0 ÷ 2."),
  // 14. Récepteur radio AM
  q(14, "Dans un signal AM, l'information est portée par…", ["La fréquence de la porteuse", "L'amplitude (l'enveloppe)", "La phase", "La couleur"], 1, "Modulation d'amplitude : la hauteur de la porteuse suit le son."),
  q(14, "Quel élément choisit la station ?", ["La diode", "Le circuit accordé LC", "L'écouteur", "L'antenne seule"], 1, "Le LC parallèle résonne sur une fréquence et rejette les autres."),
  q(14, "Pour monter en fréquence avec le circuit accordé, on…", ["Augmente C", "Diminue C", "Augmente la tension", "Retire la diode"], 1, "f0 = 1 / (2π√(LC)) : moins de capacité, fréquence plus haute."),
  q(14, "Le rôle de la diode dans le récepteur à diode ?", ["Amplifier", "Redresser le signal pour en extraire l'enveloppe", "Choisir la station", "Alimenter l'écouteur en continu"], 1, "Sans redressement, la moyenne du signal AM est nulle et on n'entend rien."),
  q(14, "Le condensateur du détecteur doit filtrer…", ["Le son", "La porteuse haute fréquence", "Le continu", "Rien"], 1, "Il lisse la porteuse et laisse passer l'enveloppe, plus lente."),
  q(14, "Pourquoi le récepteur à diode fonctionne-t-il sans pile ?", ["Il a une batterie cachée", "L'énergie vient de l'onde captée par l'antenne", "La diode produit de l'énergie", "Il ne fonctionne pas"], 1, "Toute l'énergie entendue est celle captée par l'antenne : il faut une grande antenne et un écouteur sensible."),
  // 15. Dépanner : compléments
  q(15, "Mode diode : 0 V dans les deux sens. La diode est…", ["Saine", "Coupée", "En court-circuit", "Montée à l'envers"], 2, "Elle se comporte comme un fil : court-circuit."),
  q(15, "Une panne apparaît et disparaît quand on tapote le montage. C'est probablement…", ["Un composant à la mauvaise valeur", "Un faux contact", "Une alimentation trop forte", "Un problème de logiciel"], 1, "Les pannes intermittentes sont presque toujours des faux contacts."),
];
