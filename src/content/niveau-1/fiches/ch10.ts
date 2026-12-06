import type { Fiche } from "../cours";
import { att, chk, ex, f, li, p, sch, tip } from "./kit";

/** Chapitre 10 · Le condensateur et le circuit RC. */
export const CH10: Fiche[] = [
  {
    chapitre: 10, legacy: 17, title: "Stocker des charges", minutes: 5,
    goal: "Comprendre ce qu'est un condensateur et ce que mesure sa capacité.",
    blocs: [
      p("Un condensateur, ce sont **deux plaques conductrices séparées par un isolant**. Le courant ne peut pas traverser l'isolant. Mais quand on applique une tension, des charges s'accumulent : positives sur une plaque, négatives sur l'autre. Le condensateur **stocke** ces charges, et l'énergie qui va avec."),
      sch("condensateur"),
      f("Q = C × U", "la charge stockée (en coulombs) vaut la capacité (en farads) fois la tension"),
      li(
        "La **capacité C** se mesure en farads (F). Le farad est énorme : en pratique on parle de **µF**, **nF** et **pF**.",
        "**Céramique** : petites valeurs (pF à quelques µF), non polarisé, parfait pour le découplage et les hautes fréquences.",
        "**Électrolytique** : grandes valeurs (1 µF à plusieurs milliers de µF), **polarisé** : la bande marquée « − » va côté −.",
        "**Film** : valeurs moyennes, stable et précis, pour l'audio et les filtres.",
      ),
      chk("Un condensateur électrolytique se monte…", ["Dans n'importe quel sens", "En respectant sa polarité", "Uniquement en alternatif", "Toujours en série"], 1, "Il est polarisé : la bande « − » va côté −."),
      att("Un électrolytique monté à l'envers ou soumis à une tension supérieure à celle inscrite sur son boîtier **chauffe, gonfle et peut éclater**. Toujours une marge : un condensateur 16 V pour un montage en 12 V au minimum, 25 V c'est mieux."),
      chk("Un condensateur est marqué « 104 ». Sa valeur ?", ["104 pF", "100 nF", "10 nF", "1 µF"], 1, "Même code que les CMS, en picofarads : 10 suivi de 4 zéros = 100 000 pF = 100 nF."),
      tip("Un condensateur chargé garde sa charge après débranchement. Ceux des alimentations secteur peuvent rester dangereux longtemps : on les décharge à travers une résistance avant de toucher."),
    ],
    retenir: ["Deux plaques, un isolant : il stocke des charges.", "Q = C × U ; µF, nF, pF.", "Électrolytique : polarisé, marge de tension."],
  },
  {
    chapitre: 10, legacy: 18, title: "Charge RC et constante de temps", minutes: 6,
    goal: "Prévoir combien de temps met un condensateur à se charger à travers une résistance.",
    blocs: [
      p("Chargé à travers une résistance, un condensateur ne se remplit pas d'un coup. Au début, il est vide : toute la tension est aux bornes de la résistance, le courant est fort et le condensateur se charge vite. Plus il se charge, moins il reste de tension pour pousser le courant, et plus la charge ralentit."),
      sch("rc-charge", "La tension monte vite au début puis s'approche lentement de E."),
      f("τ = R × C", "la constante de temps, en secondes (ohms × farads)"),
      li(
        "Après **1 τ**, le condensateur est chargé à **63 %**.",
        "Après **3 τ**, à 95 %.",
        "Après **5 τ**, à plus de **99 %** : on le considère chargé.",
      ),
      ex("10 kΩ et 100 µF", "τ = 10 000 × 0,000 1 = **1 s**", "Chargé à 63 % au bout de 1 s", "Pratiquement plein au bout de 5 s"),
      chk("R = 1 kΩ, C = 470 µF. Constante de temps ?", ["0,47 s", "4,7 s", "47 ms", "470 s"], 0, "τ = 1 000 × 0,000 47 = 0,47 s."),
      chk("Au bout de combien de τ considère-t-on le condensateur chargé ?", ["1", "2", "5", "100"], 2, "À 5 τ, il est chargé à plus de 99 %."),
      p("Une fois chargé, plus aucun courant ne circule : **en continu, un condensateur chargé se comporte comme un circuit ouvert**. C'est une propriété essentielle, qu'on exploitera avec les signaux alternatifs (chapitre 13)."),
    ],
    retenir: ["τ = R × C.", "63 % à 1 τ, chargé à 5 τ.", "Chargé, il bloque le continu."],
  },
  {
    chapitre: 10, title: "Décharge, temporisation, filtrage", minutes: 5,
    goal: "Utiliser le circuit RC pour retarder, temporiser et lisser.",
    blocs: [
      p("La décharge suit la même loi à l'envers : à travers une résistance R, un condensateur perd **63 % de sa tension en τ** et est pratiquement vide au bout de 5 τ."),
      li(
        "**Temporisation** : la tension d'un condensateur qui se charge met un temps prévisible à atteindre un seuil. C'est le principe des minuteries, de l'anti-rebond d'un bouton, et du célèbre circuit 555 (niveau 4).",
        "**Réservoir** : un gros condensateur près d'un montage fournit les pointes de courant que l'alimentation ne suit pas assez vite.",
        "**Découplage** : un condensateur de 100 nF au plus près de chaque circuit intégré, entre son + et sa masse, absorbe les parasites rapides. C'est une règle quasi absolue.",
        "**Lissage** : derrière un redresseur, il comble les creux de la tension (chapitre 12).",
      ),
      ex("Une veilleuse qui s'éteint doucement", "Condensateur de 1 000 µF chargé, LED et résistance de 1 kΩ", "τ ≈ 1 000 × 0,001 = 1 s", "La lumière décroît en quelques secondes au lieu de s'éteindre net"),
      chk("Pourquoi place-t-on un condensateur de 100 nF à côté de chaque circuit intégré ?", ["Pour augmenter la tension", "Pour absorber les parasites rapides sur l'alimentation", "Pour le temporiser", "Pour le protéger de l'inversion"], 1, "C'est le découplage : il fournit localement les pointes de courant et filtre les parasites."),
      sch("c-assoc"),
      chk("Deux condensateurs de 10 µF en parallèle donnent…", ["5 µF", "10 µF", "20 µF", "100 µF"], 2, "En parallèle, les capacités s'additionnent : c'est l'inverse des résistances."),
      tip("Retiens que les condensateurs s'associent « à l'envers » des résistances : parallèle = addition, série = formule du produit sur la somme."),
    ],
    retenir: ["Décharge : même τ = R × C.", "100 nF de découplage près de chaque circuit intégré.", "Condensateurs en parallèle : on additionne."],
  },
];
