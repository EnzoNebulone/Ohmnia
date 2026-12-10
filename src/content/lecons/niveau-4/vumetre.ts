/** Section 8 · Le VU-mètre et le limiteur : redresseur de précision, détecteur de crête, échelle de comparateurs, limiteur. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const VUMETRE_4: Lecon[] = [
  {
    ref: "4.8A",
    section: 8,
    title: "Redresser un petit signal",
    minutes: 10,
    goal: "Comprendre pourquoi une diode seule ne redresse pas les petits signaux, et placer la diode dans la boucle d'un AOP pour effacer son seuil.",
    ecrans: [
      radio("Le VU-mètre", [
        "Le studio veut voir son niveau : une rangée de LED qui monte avec le son, le **VU-mètre**. Il faut d'abord transformer le signal alternatif en une tension continue proportionnelle à son niveau.",
        "Les passages calmes ne font que **0,1 à 0,2 V** crête.",
      ]),
      notion("La diode seule ne voit rien", [
        "Une diode ne conduit qu'au-dessus de **0,6 V** environ. Un signal de 0,2 V crête ne la franchit jamais : le VU-mètre resterait éteint.",
        "Même pour un signal plus grand, les 0,6 V sont retranchés : la mesure est fausse.",
      ]),
      notion("La diode dans la boucle", [
        "On met la diode entre la sortie de l'AOP et le point de retour. Quand le signal est positif, l'AOP monte sa sortie **de 0,6 V de plus** pour que la cathode suive exactement l'entrée.",
        "Le seuil de la diode est **divisé par le gain en boucle ouverte** : quelques microvolts.",
      ], { schema: "aop-redresseur" }),
      labo("La mesure juste", "aop-vumetre", "Passe au redresseur de précision, et vérifie qu'un signal de 0,2 V crête ou moins est mesuré à moins de 2 % près.", { but: "juste" }),
      calcul("Sinus de 0,2 V crête redressé en simple alternance, parfaitement. Valeur moyenne ?", 0.2 / Math.PI, "V",
        "Moyenne d'une alternance positive sur une période : crête / π.",
        ["0,2 / 3,14.", "≈ **64 mV**."], { tol: 0.03 }),
      qcm("Avec une diode seule, un sinus de 0,4 V crête donne en sortie…", ["Rien", "La moitié", "Le signal entier", "0,6 V continu"], 0,
        "0,4 V ne franchit pas le seuil de 0,6 V."),
      bilan(
        "Diode seule : seuil de **0,6 V**, petits signaux perdus.",
        "Diode **dans la boucle** : seuil divisé par le gain de l'AOP.",
        "Moyenne d'une alternance : **crête / π**.",
      ),
    ],
  },
  {
    ref: "4.8B",
    section: 8,
    title: "La crête qui reste affichée",
    minutes: 10,
    goal: "Construire un détecteur de crête à AOP et choisir la décharge qui donne au VU-mètre un temps de retour lisible.",
    ecrans: [
      notion("Le détecteur de crête", [
        "Après le redresseur de précision, un condensateur se charge jusqu'à la **crête** du signal, et une résistance le décharge lentement.",
        "Le VU-mètre monte vite sur un éclat de voix et redescend calmement : l'œil a le temps de lire.",
      ], { schema: "aop-vumetre" }),
      calcul("C = 1 µF, résistance de décharge 100 kΩ. Constante de temps ?", 0.1, "s",
        "τ = R C.",
        ["100 kΩ × 1 µF.", "τ = **0,1 s** : la barre redescend en quelques dixièmes de seconde."]),
      calcul("Combien de temps pour que la tension tombe à 37 % de la crête ?", 0.1, "s",
        "C'est la définition de τ.",
        ["Après une constante de temps, il reste e⁻¹ ≈ 37 %.", "**0,1 s**."]),
      piege("Le suiveur indispensable", [
        "Le condensateur ne doit être déchargé que par sa résistance. Si l'échelle de LED le charge directement, la crête fond.",
        "Un **suiveur** après le condensateur lit sa tension sans la toucher.",
      ]),
      exemple("Le maintien de crête", "Pour un indicateur de crête qui reste allumé longtemps.", [
        "On supprime presque la résistance de décharge : le condensateur garde la crête.",
        "Un interrupteur (un MOSFET) le remet à zéro sur commande, comme au niveau 3.",
        "Il faut un AOP à entrée JFET : son courant d'entrée ne vide pas le condensateur.",
      ]),
      qcm("On double la résistance de décharge. Le VU-mètre…", ["Redescend deux fois plus lentement", "Monte deux fois plus vite", "Ne change pas", "Ne descend plus"], 0,
        "τ = R C double."),
      bilan(
        "Détecteur de crête : redresseur + **condensateur** + décharge.",
        "Retour du VU-mètre : **τ = R C**.",
        "Un **suiveur** lit le condensateur sans le vider.",
      ),
    ],
  },
  {
    ref: "4.8C",
    section: 8,
    title: "L'échelle de comparateurs",
    minutes: 10,
    goal: "Allumer une rangée de LED avec une échelle de comparateurs et des seuils répartis par un diviseur.",
    ecrans: [
      notion("Une LED par seuil", [
        "Chaque LED a son **comparateur**. La tension mesurée va sur toutes les entrées +, et un pont de résistances en série donne un seuil différent à chaque entrée −.",
        "Plus le niveau monte, plus de comparateurs basculent : la barre de LED s'allonge.",
      ]),
      exemple("Quatre seuils", "Référence de 1 V en haut d'une chaîne de résistances : 4 kΩ, 3 kΩ, 2 kΩ, 1 kΩ, de haut en bas (total 10 kΩ).", [
        "Bas de la chaîne : 1 kΩ sur 10 kΩ → **0,1 V**.",
        "Puis (1 + 2) / 10 → **0,3 V**, et (1 + 2 + 3) / 10 → **0,6 V**.",
        "Le haut est à **1 V**. Seuils 0,1 / 0,3 / 0,6 / 1 V : vert, vert, jaune, rouge.",
      ]),
      calcul("Même chaîne, mais une référence de 2,5 V. Seuil de la deuxième LED ?", 2.5 * 0.3, "V",
        "Elle est aux 3/10 de la chaîne.",
        ["2,5 × 0,3.", "**0,75 V**."]),
      notion("Linéaire ou en décibels", [
        "Des seuils réguliers donnent une barre **linéaire**. Mais l'oreille entend en décibels : un VU-mètre de studio écarte ses seuils dans un rapport constant (par exemple ×2, soit 6 dB).",
        "0,125 / 0,25 / 0,5 / 1 V : chaque LED, c'est +6 dB.",
      ]),
      qcm("Un VU-mètre en dB a des seuils…", ["Dans un rapport constant", "Également espacés en volts", "Tous égaux", "Au hasard"], 0,
        "Un écart de dB constant est un rapport de tension constant."),
      calcul("Seuils en rapport 2. Après 1 V, quel est le seuil de la LED suivante ?", 2, "V",
        "Multiplie par 2.",
        ["1 × 2.", "**2 V**, soit +6 dB."]),
      bilan(
        "Échelle : **un comparateur par LED**, seuils par un pont.",
        "Seuils réguliers : barre linéaire.",
        "Seuils en **rapport constant** : barre en dB.",
      ),
    ],
  },
  {
    ref: "4.8D",
    section: 8,
    title: "Le limiteur qui protège l'émetteur",
    minutes: 10,
    goal: "Empêcher qu'un cri sature l'émetteur en écrêtant proprement le signal avec des diodes dans la boucle d'un AOP.",
    ecrans: [
      radio("Le cri dans le micro", [
        "Un invité éclate de rire près du micro : le niveau triple, l'émetteur sature et l'antenne crache un son déchiré.",
        "Le studio doit **limiter** la sortie à un niveau maximal, quoi qu'il arrive.",
      ]),
      notion("Des zeners dans la boucle", [
        "Deux zeners tête-bêche en parallèle sur Rf d'un inverseur : tant que la sortie reste sous Vz + 0,6 V, elles ne conduisent pas, le gain est normal.",
        "Au-delà, elles conduisent et court-circuitent Rf : le gain s'effondre, la sortie est **plafonnée**.",
      ], { formule: "plafond ≈ ±(Vz + 0,6 V)" }),
      calcul("Zeners de 3,3 V tête-bêche. Plafond de la sortie ?", 3.9, "V",
        "Une zener en inverse plus l'autre en direct.",
        ["3,3 + 0,6.", "Plafond ≈ **±3,9 V**."]),
      calcul("L'émetteur sature à 3 V crête. Quelle zener choisir (parmi 2,4 / 3,3 / 4,7 V) ?", 2.4, "V",
        "Il faut Vz + 0,6 ≤ 3 V.",
        ["2,4 + 0,6 = 3 V.", "Zener de **2,4 V**."]),
      piege("Le limiteur abîme le son", [
        "Un écrêtage, même propre, ajoute de la distorsion. Il protège l'émetteur, il ne remplace pas un bon réglage du niveau.",
        "Le VU-mètre sert justement à rester sous le plafond.",
      ]),
      qcm("Sous le plafond, le limiteur à zeners…", ["Ne change rien au signal", "Divise le gain par deux", "Coupe les graves", "Inverse le signal deux fois"], 0,
        "Les zeners ne conduisent pas : seul Rf agit."),
      bilan(
        "Limiteur : **zeners tête-bêche** en parallèle sur Rf.",
        "Plafond ≈ **±(Vz + 0,6 V)**.",
        "Il protège l'émetteur ; le VU-mètre aide à rester dessous.",
      ),
    ],
  },
];
