import type { Fiche } from "../cours";
import { att, chk, ex, li, p, sch, tip } from "./kit";

/** Chapitre 9 · L'oscilloscope. */
export const CH09: Fiche[] = [
  {
    chapitre: 9, title: "Ce que montre un oscilloscope", minutes: 5,
    goal: "Lire une tension sur l'écran d'un oscilloscope.",
    blocs: [
      p("Le multimètre donne **un nombre**. L'oscilloscope donne **une image** : la tension en fonction du temps. C'est l'outil indispensable dès que les signaux varient, car il montre leur forme, leur fréquence, leurs défauts."),
      sch("oscillo-ecran", "L'écran est quadrillé : chaque carreau est une « division ». Les réglages disent combien vaut une division."),
      li(
        "**Axe vertical** : la tension. Le réglage **V/div** dit combien de volts vaut une division verticale.",
        "**Axe horizontal** : le temps. Le réglage **s/div** (ou ms/div, µs/div) dit combien de temps vaut une division horizontale.",
      ),
      ex("Lire l'écran ci-dessus", "Réglages : 2 V/div et 1 ms/div", "La crête monte à 3 divisions au-dessus du centre : Û = 3 × 2 = **6 V**", "Une période occupe 4 divisions : T = 4 × 1 ms = **4 ms**", "Fréquence : f = 1 / 0,004 = **250 Hz**"),
      chk("Réglage 5 V/div. Le signal fait 4 divisions de crête à crête. Son amplitude (crête) ?", ["20 V", "10 V", "5 V", "4 V"], 1, "Crête à crête = 4 × 5 = 20 V, donc la crête vaut 10 V."),
      chk("Réglage 0,5 ms/div. Une période occupe 2 divisions. Fréquence ?", ["1 kHz", "500 Hz", "2 kHz", "250 Hz"], 0, "T = 2 × 0,5 ms = 1 ms, donc f = 1 kHz."),
      tip("Les oscilloscopes numériques affichent aussi ces valeurs automatiquement (fonction « Measure »). Sache les lire toi-même : c'est le seul moyen de repérer une mesure automatique absurde."),
    ],
    retenir: ["Vertical : volts par division. Horizontal : temps par division.", "Lire la crête à crête, en déduire la crête ; lire la période, en déduire la fréquence."],
  },
  {
    chapitre: 9, title: "Régler l'image : déclenchement et couplage", minutes: 5,
    goal: "Obtenir une image stable et choisir ce qu'on veut voir.",
    blocs: [
      p("L'oscilloscope trace la courbe de gauche à droite, encore et encore. Si chaque tracé démarrait à un moment quelconque du signal, les images se superposeraient en bouillie. Le **déclenchement** (trigger) fait repartir chaque tracé **au même point du signal**."),
      sch("declenchement", "Le tracé démarre quand le signal croise le niveau choisi, en montant."),
      li(
        "**Niveau** (level) : la tension à laquelle on déclenche. Il doit être compris dans l'amplitude du signal, sinon l'image défile.",
        "**Front** : montant ou descendant.",
        "**Source** : la voie sur laquelle on déclenche, si l'appareil en a plusieurs.",
      ),
      chk("L'image défile sans arrêt de gauche à droite. Que régler en premier ?", ["Le V/div", "Le niveau de déclenchement", "La luminosité", "La sonde"], 1, "Une image qui défile, c'est presque toujours un niveau de déclenchement en dehors du signal."),
      li(
        "**Couplage DC** : on voit tout, y compris la composante continue.",
        "**Couplage AC** : un condensateur interne supprime le continu. Idéal pour regarder une petite ondulation de quelques millivolts posée sur une alimentation de 12 V.",
      ),
      ex("Voir l'ondulation d'une alimentation 12 V", "En DC à 5 V/div : une ligne plate à 12 V, l'ondulation est invisible", "En AC à 20 mV/div : la composante continue disparaît et l'ondulation remplit l'écran"),
      tip("Face à un écran vide ou illisible, la touche **Auto** (Autoset) trouve des réglages de départ. Affine ensuite à la main."),
    ],
    retenir: ["Le déclenchement stabilise l'image.", "Couplage AC : on retire le continu pour voir les petites variations."],
  },
  {
    chapitre: 9, title: "Les sondes et la masse", minutes: 5,
    goal: "Brancher l'oscilloscope sans fausser la mesure ni créer de court-circuit.",
    blocs: [
      p("Une sonde d'oscilloscope a deux contacts : la **pointe**, qui va sur le point à mesurer, et une **pince de masse**. Sur un oscilloscope de table, cette pince est reliée à la **terre** par le cordon secteur."),
      sch("sonde-masse"),
      att("La pince de masse ne se pose **que sur la masse** du montage. Posée sur un autre point, elle le relie à la terre : si ce point est à une autre tension (montage relié au secteur, par exemple), c'est un court-circuit, des étincelles et parfois une sonde détruite."),
      chk("Où pose-t-on la pince de masse de la sonde ?", ["Sur n'importe quel point", "Sur la masse (0 V) du montage", "Sur le + de l'alimentation", "Nulle part"], 1, "Elle est reliée à la terre : elle ne va que sur le 0 V du montage."),
      li(
        "Les sondes **× 10** divisent le signal par dix et chargent beaucoup moins le circuit (10 MΩ au lieu de 1 MΩ). Pense à régler l'oscilloscope sur × 10 pour que l'affichage soit juste.",
        "Une sonde × 10 se **compense** : on la branche sur le signal carré de test de l'appareil et on règle la petite vis jusqu'à obtenir des créneaux bien carrés.",
        "Pour les signaux rapides, utilise le petit ressort de masse à la place du long fil à pince : le fil crée des oscillations parasites.",
      ),
      chk("La sonde est sur × 10 mais l'oscilloscope est réglé sur × 1. Une tension de 5 V s'affichera…", ["5 V", "50 V", "0,5 V", "Rien"], 2, "La sonde divise par 10 et l'appareil ne le compense pas : il affiche 0,5 V."),
      tip("Pour mesurer entre deux points dont aucun n'est la masse, utilise **deux voies** et la fonction de soustraction (A − B), ou une sonde différentielle. Jamais la pince de masse sur un point chaud."),
    ],
    retenir: ["Pince de masse = terre : uniquement sur le 0 V.", "Sonde × 10 : régler l'appareil en × 10 et la compenser."],
  },
];
