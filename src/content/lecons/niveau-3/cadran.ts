/** Section 6 · L'éclairage du cadran : le MOSFET côté bas et la MLI. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const CADRAN_3: Lecon[] = [
  {
    ref: "3.6A",
    section: 6,
    title: "Allumer le cadran",
    minutes: 10,
    goal: "Commander une charge depuis une logique 3,3 V avec un MOSFET N côté bas, et choisir un modèle qui s'ouvre vraiment.",
    ecrans: [
      radio("Le cadran éclairé", [
        "Derrière le cadran de la radio, une **bande de LED 12 V** consomme **150 mA**. La logique de la façade, alimentée en **3,3 V**, doit l'allumer et l'éteindre.",
        "Un MOSFET N, source à la masse, drain sous la bande de LED : c'est le montage **côté bas**.",
      ], { schema: "fet-inter" }),
      notion("Seuil n'est pas pleine conduction", [
        "Le **VGS(th)** d'une fiche technique est mesuré à un courant ridicule, souvent **250 µA**. À cette tension, le MOSFET commence à peine à conduire.",
        "Ce qui compte, c'est le **RDS(on)** garanti à une tension de grille donnée. Un MOSFET **« niveau logique »** a un RDS(on) garanti à 4,5 V, parfois à 2,5 V. Un modèle standard ne le garantit qu'à 10 V.",
      ], { schema: "fet-niveau-logique" }),
      calcul("À 3,3 V de grille, un petit MOSFET présente 4 Ω. Puissance perdue avec 150 mA ?", 0.15 * 0.15 * 4, "W",
        "P = I² × RDS.",
        ["0,15² × 4.", "P = **90 mW** : il tiédit, sans danger pour un TO-92."]),
      calcul("Un MOSFET niveau logique de 30 mΩ, même courant. Puissance ?", 0.15 * 0.15 * 0.03, "W",
        "Même formule.",
        ["0,0225 × 0,03.", "P ≈ **0,68 mW** : il reste froid."], { tol: 0.03 }),
      notion("Les deux résistances de grille", [
        "**100 kΩ** entre grille et source : la bande reste éteinte si la logique est éteinte ou en reset.",
        "**100 Ω** en série dans la grille : elle limite la pointe de courant qui charge la grille et calme les oscillations dans les fils.",
      ]),
      qcm("Un MOSFET annoncé VGS(th) = 2 V, RDS(on) = 0,02 Ω à VGS = 10 V. À 3,3 V de grille, il…", ["N'est pas garanti : il peut rester à moitié ouvert et chauffer", "Fait 0,02 Ω", "Est bloqué", "Fait 0,02 × 3 = 0,06 Ω"], 0,
        "La fiche ne promet rien à 3,3 V. Il faut un modèle niveau logique, garanti à cette tension ou en dessous."),
      bilan(
        "Côté bas : **source à la masse**, charge entre le + et le drain.",
        "VGS(th) = début de conduction ; lis le **RDS(on) à ta tension de grille**.",
        "Pertes : **P = I² × RDS(on)**. 100 kΩ de rappel, 100 Ω série.",
      ),
    ],
  },
  {
    ref: "3.6B",
    section: 6,
    title: "Lire une fiche de MOSFET",
    minutes: 9,
    goal: "Repérer dans une fiche technique les valeurs qui décident du choix d'un MOSFET de commutation.",
    ecrans: [
      notion("Les limites à ne jamais dépasser", [
        "**VDS max** : la tension drain-source qu'il bloque. On garde de la marge : au moins 1,5 fois la tension de service, plus encore avec une charge inductive.",
        "**VGS max** : souvent ±20 V. Au-delà, l'oxyde de grille claque, sans prévenir.",
        "**ID** : le courant annoncé l'est souvent avec un boîtier maintenu à 25 °C, ce qu'on n'atteint jamais. On s'en sert comme d'un plafond lointain.",
      ]),
      notion("Les valeurs de conduite", [
        "**RDS(on)** à une ou deux tensions de grille : c'est lui qui fixe les pertes. Il augmente d'environ 50 % quand la puce passe de 25 à 100 °C.",
        "**Qg** : la charge totale de grille, qui dit combien de temps il faut pour commuter.",
        "La **diode interne** entre source et drain, toujours présente : elle conduit si le drain passe sous la source (pour un N).",
      ]),
      qcm("Pour commuter une bande de LED de 12 V, quel VDS max choisir au minimum ?", ["20 V ou plus", "12 V tout juste", "5 V", "100 V obligatoirement"], 0,
        "Une marge d'au moins 1,5 fois : 20 V ou 30 V conviennent."),
      calcul("RDS(on) = 40 mΩ à 25 °C. Combien à chaud (+50 %) ?", 0.06, "Ω",
        "Multiplie par 1,5.",
        ["40 mΩ × 1,5.", "**60 mΩ** : c'est cette valeur qui sert au calcul des pertes."]),
      qcm("Une fiche indique « VGS(th) : 1,0 à 2,5 V ». Que garantit-elle ?", ["Qu'à moins de 1 V il est bloqué, et qu'au-delà de 2,5 V il conduit au moins 250 µA", "Qu'à 2,5 V il est grand ouvert", "Qu'il ne supporte pas plus de 2,5 V", "Qu'il conduit 1 A à 1 V"], 0,
        "Le seuil est défini à un tout petit courant : il dit où la conduction commence, pas où elle est complète."),
      piege("La diode interne oubliée", [
        "Un MOSFET N n'est un interrupteur que dans un sens. Si le drain descend sous la source (batterie à l'envers, charge inductive qui renvoie du courant), la diode interne conduit, **quelle que soit la grille**.",
        "On s'en sert parfois (pont en H, protection), mais il ne faut jamais l'oublier.",
      ]),
      bilan(
        "Limites : **VDS max** avec marge, **VGS max** ±20 V, ID comme plafond lointain.",
        "Conduite : **RDS(on) à ta tension de grille**, +50 % à chaud ; **Qg** pour la vitesse.",
        "La **diode interne** conduit toujours en inverse.",
      ),
    ],
  },
  {
    ref: "3.6C",
    section: 6,
    title: "Doser la lumière : la MLI",
    minutes: 10,
    goal: "Régler l'éclat du cadran en hachant le courant, et choisir le rapport cyclique et la fréquence.",
    ecrans: [
      notion("Tout ou rien, très vite", [
        "Pour baisser l'éclat sans chauffer, on n'entrouvre pas le MOSFET : on l'allume et on l'éteint très vite. C'est la **modulation de largeur d'impulsion** (MLI).",
        "La part du temps où il conduit est le **rapport cyclique** D. Le courant moyen vaut **D × I**, et le MOSFET reste toujours soit bloqué, soit grand ouvert.",
      ], { schema: "fet-pwm", formule: "Imoyen = D × I" }),
      calcul("Cadran à 150 mA, rapport cyclique de 30 %. Courant moyen ?", 0.045, "A",
        "Imoyen = D × I.",
        ["0,30 × 150 mA.", "**45 mA**."]),
      calcul("La radio consomme 80 mA. Cadran à plein (150 mA) ou à 30 % (45 mA) : combien d'heures gagne-t-on avec 2 000 mAh ?", 2000 / 125 - 2000 / 230, "h",
        "Calcule les deux autonomies et fais la différence.",
        ["2 000 / 230 ≈ 8,7 h ; 2 000 / 125 = 16 h.", "On gagne **≈ 7,3 h** d'écoute."], { tol: 0.03 }),
      labo("Le variateur du cadran", "fet-mli", "Règle le rapport cyclique et la fréquence. L'œil voit un scintillement si la fréquence est trop basse.", { but: "doux", texte: ["Trouve un éclat entre 20 et 40 % sans scintillement visible."] }),
      piege("Une MLI trop lente", [
        "Sous **100 à 200 Hz**, l'œil (surtout en mouvement) voit les LED clignoter. Pour un cadran, on vise **quelques kHz**.",
        "Plus vite encore, ce sont les pertes de commutation qui grimpent : c'est la leçon suivante.",
      ]),
      qcm("Pourquoi ne pas baisser l'éclat en laissant le MOSFET à moitié ouvert ?", ["Il dissiperait beaucoup : il porterait à la fois tension et courant", "Ce serait impossible", "Les LED ne fonctionnent qu'en MLI", "La batterie serait inversée"], 0,
        "À moitié ouvert, VDS × ID est grand. En MLI, l'un des deux est toujours presque nul."),
      bilan(
        "MLI : **Imoyen = D × I**, le MOSFET reste bloqué ou ouvert.",
        "Au-dessus de **quelques centaines de Hz**, pas de scintillement visible.",
        "Baisser l'éclat économise réellement la batterie.",
      ),
    ],
  },
  {
    ref: "3.6D",
    section: 6,
    title: "Ce que coûte une commutation",
    minutes: 10,
    goal: "Estimer le temps de commutation d'un MOSFET à partir de sa charge de grille, et les pertes qui en découlent.",
    ecrans: [
      notion("La grille se remplit", [
        "Pour passer de bloqué à ouvert, il faut apporter à la grille sa charge **Qg**. Avec un courant de grille Ig, cela prend **t = Qg / Ig**.",
        "Pendant ce temps, le MOSFET porte à la fois de la tension et du courant : il dissipe.",
      ], { schema: "fet-grille", formule: "t = Qg / Ig" }),
      calcul("Qg = 6 nC, la logique fournit environ 3 mA à travers sa résistance. Temps de commutation ?", 6e-9 / 3e-3, "s",
        "t = Qg / Ig.",
        ["6 nC / 3 mA.", "t = **2 µs**."]),
      notion("Les pertes de commutation", [
        "À chaque front, l'énergie perdue vaut environ **½ × V × I × t**. Deux fronts par période, f périodes par seconde.",
        "Puissance de commutation : **P ≈ V × I × t × f**.",
      ], { formule: "Pcom ≈ V × I × t × f" }),
      calcul("12 V, 150 mA, t = 2 µs, MLI à 2 kHz. Pertes de commutation ?", 12 * 0.15 * 2e-6 * 2000, "W",
        "Multiplie les quatre.",
        ["12 × 0,15 × 2 × 10⁻⁶ × 2 000.", "P ≈ **7,2 mW** : négligeable à cette fréquence."]),
      exemple("Et à 200 kHz ?", "Même MOSFET, même commande, mais une MLI cent fois plus rapide.", [
        "P ≈ 12 × 0,15 × 2 µs × 200 000 = **0,72 W**.",
        "C'est plus que les pertes en conduction, et assez pour chauffer un petit boîtier.",
        "Pour aller vite, il faut un **driver de grille** qui fournit des centaines de mA : on le verra avec le moteur, section 9.",
      ]),
      qcm("Pour réduire les pertes de commutation sans changer la fréquence, on…", ["Charge la grille plus vite, avec un courant de grille plus fort", "Augmente la résistance de grille", "Baisse le rapport cyclique", "Ajoute une résistance de 100 kΩ de rappel"], 0,
        "t = Qg / Ig : plus de courant de grille, fronts plus courts, moins de pertes."),
      bilan(
        "Temps de commutation : **t = Qg / Ig**.",
        "Pertes de commutation : **≈ V × I × t × f**.",
        "Basse fréquence : négligeables. Haute fréquence : il faut un driver.",
      ),
    ],
  },
];
