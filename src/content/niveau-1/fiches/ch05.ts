import type { Fiche } from "../cours";
import { att, chk, ex, f, li, p, sch, tip } from "./kit";

/** Chapitre 5 · Diviseur de tension et théorème de Thévenin. */
export const CH05: Fiche[] = [
  {
    chapitre: 5, legacy: 13, title: "Le pont diviseur", minutes: 6,
    goal: "Obtenir une tension plus petite à partir d'une plus grande, avec deux résistances.",
    blocs: [
      p("Deux résistances en série se partagent la tension de la source **en proportion de leurs valeurs**. En prenant la sortie au point qui les relie, on obtient une fraction choisie de la tension d'entrée. C'est le **pont diviseur**, sans doute le montage le plus utilisé en électronique."),
      sch("diviseur", "Ve en entrée, la sortie Vs est prise aux bornes de R2."),
      f("Vs = Ve × R2 / (R1 + R2)"),
      p("D'où vient la formule ? Le courant dans les deux résistances est le même (série) : I = Ve / (R1 + R2). La tension aux bornes de R2 vaut R2 × I. On remplace I, et c'est fini."),
      chk("Ve = 12 V, R1 = R2 = 10 kΩ. Tension au point milieu ?", ["12 V", "6 V", "4 V", "3 V"], 1, "Deux résistances égales : chacune prend la moitié, 6 V."),
      ex("Obtenir environ 3 V depuis 9 V", "On veut Vs / Ve = 1/3, donc R2 / (R1 + R2) = 1/3, donc R1 = 2 × R2", "Avec la série E12 : R1 = 6,8 kΩ, R2 = 3,3 kΩ", "Vs = 9 × 3,3 / 10,1 ≈ **2,94 V**", "Courant du pont : 9 / 10 100 ≈ 0,9 mA"),
      chk("Ve = 9 V, R1 = 2 kΩ en haut, R2 = 1 kΩ en bas. Vs ?", ["3 V", "6 V", "4,5 V", "1 V"], 0, "9 × 1 / (2 + 1) = 3 V."),
      tip("Les valeurs absolues comptent aussi : 1 kΩ + 2 kΩ et 100 kΩ + 200 kΩ donnent le même rapport, mais le premier consomme 100 fois plus de courant. Le second se laisse en revanche bien plus perturber par ce qu'on branche dessus (fiche suivante)."),
    ],
    retenir: ["Vs = Ve × R2 / (R1 + R2).", "Seul le rapport fixe la tension ; les valeurs fixent le courant consommé."],
  },
  {
    chapitre: 5, title: "Le diviseur sous charge", minutes: 5,
    goal: "Comprendre pourquoi la tension de sortie baisse quand on branche quelque chose.",
    blocs: [
      p("La formule du pont suppose que **rien** ne tire de courant sur la sortie. Dès qu'on y branche une charge (une LED, un moteur, une autre entrée), elle se met **en parallèle sur R2**. La résistance du bas devient plus petite, et la sortie baisse."),
      sch("diviseur-charge"),
      ex("Pont 10 kΩ / 10 kΩ sur 12 V, avec une charge de 10 kΩ", "À vide : Vs = 6 V", "R2 ∥ charge = 10 k ∥ 10 k = 5 kΩ", "Vs = 12 × 5 / (10 + 5) = **4 V** au lieu de 6 V"),
      chk("Pour que la charge perturbe peu le pont, sa résistance doit être…", ["Bien plus faible que R2", "Bien plus grande que R2 (au moins 10 fois)", "Égale à R1", "Nulle"], 1, "Une résistance en parallèle très grande change à peine la valeur de R2."),
      li(
        "Règle pratique : la charge doit être **au moins 10 fois** plus résistante que R2, ou, ce qui revient au même, le courant du pont doit valoir au moins 10 fois celui de la charge.",
        "Un pont diviseur fournit une **référence** de tension, jamais de la **puissance** : on n'alimente pas un moteur avec.",
        "Pour alimenter une charge sous une tension réduite, on utilise un **régulateur** (vu au niveau 4).",
      ),
      att("C'est l'erreur classique : « 12 V → 6 V avec deux résistances » pour alimenter un appareil. Dès qu'il consomme, la tension s'effondre."),
    ],
    retenir: ["La charge se met en parallèle sur R2 et fait baisser la sortie.", "Charge ≥ 10 × R2 pour une sortie stable.", "Un pont fournit une référence, pas de la puissance."],
  },
  {
    chapitre: 5, legacy: 14, title: "Le potentiomètre", minutes: 4,
    goal: "Utiliser un potentiomètre comme diviseur réglable ou comme résistance variable.",
    blocs: [
      p("Un potentiomètre est une piste résistive avec **trois broches** : les deux extrémités de la piste, et un **curseur** qui frotte dessus. En tournant l'axe, on déplace le curseur."),
      sch("potentiometre", "Les extrémités vont à Ve et à la masse : le curseur fournit une tension réglable de 0 à Ve."),
      li(
        "**En diviseur** (trois broches branchées) : le curseur partage la piste en R1 et R2. La sortie va de 0 V à Ve. C'est un réglage de volume, de seuil, de consigne.",
        "**En résistance variable** (une extrémité et le curseur) : on obtient une résistance de 0 à la valeur nominale. On parle alors de rhéostat.",
        "La **loi** de variation est linéaire (B) ou logarithmique (A, pour l'audio, car l'oreille perçoit le volume de façon logarithmique).",
      ),
      chk("Un potentiomètre de 10 kΩ, curseur exactement au milieu, extrémités sur 5 V et 0 V. Tension sur le curseur ?", ["0 V", "2,5 V", "5 V", "10 V"], 1, "Le curseur coupe la piste en deux moitiés de 5 kΩ : la moitié de 5 V."),
      att("En résistance variable, curseur en butée, la résistance tombe à 0 Ω : ajoute toujours une **résistance fixe en série** pour limiter le courant (par exemple pour régler une LED)."),
      tip("Les petits potentiomètres réglables à la vis (« trimmers ») servent aux réglages faits une fois pour toutes, par exemple calibrer un capteur."),
    ],
    retenir: ["Trois broches : un diviseur réglable.", "Curseur + une extrémité : une résistance variable.", "Toujours une résistance de protection en série."],
  },
  {
    chapitre: 5, title: "Le théorème de Thévenin", minutes: 6,
    goal: "Remplacer n'importe quel montage par une source et une résistance, pour prévoir ce qui se passe quand on le charge.",
    blocs: [
      p("Vu de deux de ses bornes, **n'importe quel montage** fait de sources et de résistances se comporte exactement comme **une seule source Eth en série avec une seule résistance Rth**. C'est le théorème de Thévenin, l'un des outils les plus puissants de l'électronicien."),
      sch("thevenin"),
      li(
        "**Eth** = la tension qu'on mesure entre les bornes **à vide** (rien de branché).",
        "**Rth** = Eth divisée par le courant qui circulerait si l'on **court-circuitait** les bornes. Ou plus simplement : la résistance vue des bornes quand on remplace chaque source de tension par un fil.",
      ),
      ex("Le pont 10 kΩ / 10 kΩ sur 12 V", "À vide, Eth = 6 V", "Sources remplacées par un fil : R1 et R2 sont en parallèle vues de la sortie → Rth = 10 k ∥ 10 k = 5 kΩ", "Avec une charge de 10 kΩ : Vs = 6 × 10 / (5 + 10) = **4 V**, comme trouvé à la fiche précédente"),
      chk("Pont 1 kΩ / 1 kΩ sur 10 V. Que vaut Rth vu de la sortie ?", ["2 kΩ", "1 kΩ", "500 Ω", "10 V"], 2, "R1 et R2 en parallèle : 1 k ∥ 1 k = 500 Ω."),
      p("Le grand intérêt : une fois Eth et Rth connus, le montage n'est plus qu'un **diviseur** entre Rth et la charge. On voit tout de suite si la charge va « tirer » la sortie vers le bas (Rth grande devant la charge) ou non (Rth petite)."),
      tip("Retiens l'idée de **résistance de sortie** : une bonne source de tension a une Rth très faible. Un pont diviseur en a une grande. Tout l'art des montages à transistors et à amplificateurs (niveau 4) consiste à faire baisser cette Rth."),
    ],
    retenir: ["Tout montage vu de deux bornes = Eth en série avec Rth.", "Eth = tension à vide ; Rth = sources remplacées par des fils.", "Rth faible = sortie qui tient sous charge."],
  },
];
