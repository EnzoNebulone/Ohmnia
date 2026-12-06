import type { Fiche } from "../cours";
import { att, chk, ex, f, li, p, sch, tip } from "./kit";

/** Chapitre 8 · Signaux : fréquence, valeurs crête et efficace, décibels. */
export const CH08: Fiche[] = [
  {
    chapitre: 8, title: "Continu, alternatif, signal", minutes: 5,
    goal: "Décrire une tension qui varie : période, fréquence, amplitude.",
    blocs: [
      p("Jusqu'ici, les tensions étaient **continues** : une pile fournit 9 V, toujours dans le même sens. Mais la plupart des tensions intéressantes **varient** dans le temps : le secteur, un son capté par un micro, une onde radio. On les appelle des **signaux**."),
      p("Le signal de référence est la **sinusoïde** : une oscillation régulière et douce, celle du secteur et des oscillateurs."),
      sch("sinus", "Une sinusoïde : elle monte jusqu'à Û (l'amplitude), redescend, devient négative, et recommence après une période T."),
      li(
        "**Période T** (en secondes) : la durée d'une oscillation complète.",
        "**Fréquence f** (en hertz, Hz) : le nombre d'oscillations par seconde.",
        "**Amplitude Û** : la valeur maximale atteinte, mesurée depuis zéro.",
      ),
      f("f = 1 / T"),
      chk("Le secteur français est à 50 Hz. Quelle est sa période ?", ["50 s", "0,5 s", "20 ms", "2 ms"], 2, "T = 1 / 50 = 0,02 s = 20 ms."),
      ex("Quelques fréquences", "Secteur : **50 Hz**", "La note la (diapason) : **440 Hz**", "Oreille humaine : de **20 Hz à 20 kHz**", "Radio AM (grandes ondes, ondes moyennes) : de **150 kHz à 1,6 MHz**", "Wi-Fi : **2,4 GHz**"),
      chk("Un signal fait 1 000 oscillations par seconde. Sa fréquence ?", ["1 Hz", "1 kHz", "1 MHz", "1 ms"], 1, "1 000 oscillations par seconde = 1 000 Hz = 1 kHz (et sa période est 1 ms)."),
    ],
    retenir: ["f = 1 / T, en hertz.", "Secteur : 50 Hz, période 20 ms.", "Audio : 20 Hz à 20 kHz."],
  },
  {
    chapitre: 8, title: "Valeur crête, crête à crête, efficace", minutes: 6,
    goal: "Savoir ce que veut dire « 230 V » pour une tension qui change sans cesse.",
    blocs: [
      p("Une tension alternative passe son temps à changer. Pour la décrire par un seul nombre, on a le choix entre plusieurs valeurs, et il faut savoir laquelle on lit."),
      sch("valeurs", "La crête Û, la crête à crête 2Û, et la valeur efficace Û/√2."),
      li(
        "**Valeur crête Û** : le maximum.",
        "**Crête à crête** : du minimum au maximum, soit 2Û pour une sinusoïde. C'est ce qu'on lit le plus facilement à l'oscilloscope.",
        "**Valeur efficace** (Ueff, ou « RMS ») : la tension continue qui chaufferait **autant** une résistance. C'est la valeur qui compte pour la puissance.",
      ),
      f("Ueff = Û / √2 ≈ 0,707 × Û", "uniquement pour une sinusoïde"),
      ex("Le secteur", "« 230 V » est une valeur **efficace**", "Crête : 230 × √2 ≈ **325 V**", "Crête à crête : **650 V**"),
      chk("Une sinusoïde a une amplitude de 10 V. Valeur efficace ?", ["10 V", "14,1 V", "7,07 V", "20 V"], 2, "10 / √2 ≈ 7,07 V."),
      p("La valeur **moyenne** d'une sinusoïde est nulle : elle passe autant de temps en positif qu'en négatif. C'est pourquoi un voltmètre en position continue (V⎓) affiche 0 V sur le secteur. Il faut le mettre en V~, qui affiche la valeur efficace."),
      att("Beaucoup de multimètres bon marché calculent la valeur efficace en supposant une sinusoïde parfaite. Sur un signal carré ou déformé, ils se trompent. Les modèles marqués « True RMS » mesurent la vraie valeur."),
      chk("Pourquoi un condensateur branché sur le secteur doit-il supporter bien plus que 230 V ?", ["Parce que la crête atteint 325 V", "Parce que le secteur est en continu", "Ce n'est pas nécessaire", "À cause de la fréquence"], 0, "Le composant voit la tension instantanée, donc la crête de 325 V, sans compter les surtensions."),
    ],
    retenir: ["230 V secteur = valeur efficace ; crête 325 V.", "Ueff = Û / √2 pour une sinusoïde.", "Valeur moyenne d'une sinusoïde = 0."],
  },
  {
    chapitre: 8, title: "Les décibels", minutes: 5,
    goal: "Lire et calculer des gains et des atténuations en dB.",
    blocs: [
      p("En électronique, on compare souvent deux signaux : la sortie d'un amplificateur et son entrée, la sortie d'un filtre et son entrée. Ces rapports vont de 1/1 000 000 à 1 000 000. Le **décibel** (dB) les rend maniables en les transformant en additions."),
      f("G (dB) = 20 × log10(U2 / U1)", "pour des tensions ; pour des puissances : 10 × log10(P2 / P1)"),
      li(
        "**× 2** en tension ≈ **+6 dB** ; **÷ 2** ≈ **−6 dB**.",
        "**× 10** en tension = **+20 dB** ; **× 100** = +40 dB ; **÷ 10** = −20 dB.",
        "**÷ √2** (0,707) ≈ **−3 dB**. C'est le seuil qui définit la fréquence de coupure d'un filtre (chapitre 13).",
        "0 dB : la sortie égale l'entrée.",
      ),
      ex("Additionner des étages", "Un préamplificateur gagne × 10 (+20 dB)", "Un amplificateur gagne × 20 (+26 dB)", "Ensemble : +46 dB, soit × 200 (10 × 20)"),
      chk("Un filtre divise la tension par 10. Son atténuation ?", ["−10 dB", "−20 dB", "−3 dB", "+20 dB"], 1, "20 × log10(0,1) = 20 × (−1) = −20 dB."),
      chk("Gain de +6 dB en tension, à peu près ?", ["× 6", "× 2", "× 10", "× 1,4"], 1, "+6 dB ≈ × 2 en tension."),
      tip("Les dB permettent de chaîner les étages par simple addition : c'est pour ça que toutes les fiches techniques d'amplificateurs et de filtres les utilisent."),
    ],
    retenir: ["× 2 ≈ +6 dB · × 10 = +20 dB · ÷ √2 ≈ −3 dB.", "Les gains en dB s'additionnent."],
  },
  {
    chapitre: 8, title: "Carrés, triangles, impulsions", minutes: 4,
    goal: "Reconnaître les formes de signaux courantes et leurs usages.",
    blocs: [
      sch("formes"),
      li(
        "**Signal carré** : bascule entre deux niveaux. C'est le langage des circuits numériques et des horloges. Son **rapport cyclique** est la part du temps passée au niveau haut (50 % pour un carré symétrique).",
        "**Triangle et dent de scie** : montent et descendent en ligne droite. On les trouve dans les générateurs de balayage et la modulation de largeur d'impulsion.",
        "**Impulsions** : brèves, espacées. Rapport cyclique faible. Un servomoteur, par exemple, se commande par une impulsion de 1 à 2 ms toutes les 20 ms.",
      ),
      ex("La modulation de largeur d'impulsion (MLI ou PWM)", "Un signal carré 0/5 V très rapide alimente une LED", "Rapport cyclique 25 % : la LED est allumée un quart du temps", "L'œil voit une luminosité moyenne de 25 %, sans aucune perte dans une résistance"),
      chk("Un signal carré 0/5 V a un rapport cyclique de 50 %. Sa valeur moyenne ?", ["0 V", "2,5 V", "5 V", "3,5 V"], 1, "Moitié du temps à 5 V, moitié à 0 V : en moyenne 2,5 V."),
      att("Un signal carré contient en réalité beaucoup de fréquences : sa fréquence de base et des multiples impairs (les harmoniques). C'est pourquoi des fronts très raides peuvent créer des parasites dans un montage."),
    ],
    retenir: ["Carré : deux niveaux, rapport cyclique.", "Moyenne d'un carré 0/U = U × rapport cyclique.", "PWM : régler une puissance en jouant sur le rapport cyclique."],
  },
];
