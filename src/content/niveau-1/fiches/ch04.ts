import type { Fiche } from "../cours";
import { att, chk, ex, f, li, p, sch, tip } from "./kit";

/** Chapitre 4 · Série, parallèle, lois de Kirchhoff. */
export const CH04: Fiche[] = [
  {
    chapitre: 4, legacy: 10, title: "Le circuit série", minutes: 5,
    goal: "Calculer courant et tensions quand les composants sont les uns derrière les autres.",
    blocs: [
      p("Des composants sont **en série** quand ils sont traversés l'un après l'autre par le même courant : il n'y a **qu'un seul chemin**. Si un seul composant est coupé, plus rien ne circule."),
      sch("serie", "Deux résistances en série sur une pile : le même courant partout, la tension se partage."),
      li(
        "**Le courant est le même partout** dans la boucle.",
        "**Les tensions s'additionnent** : U = U1 + U2. La pile « distribue » sa tension entre les composants.",
        "**Les résistances s'additionnent** : Req = R1 + R2. L'ensemble freine davantage que chaque résistance seule.",
      ),
      f("Req = R1 + R2 + …"),
      chk("220 Ω et 330 Ω en série. Résistance équivalente ?", ["132 Ω", "550 Ω", "110 Ω", "726 Ω"], 1, "En série, on additionne : 220 + 330 = 550 Ω."),
      ex("1 kΩ et 2 kΩ en série sur 9 V", "Req = 1 000 + 2 000 = 3 000 Ω", "I = 9 / 3 000 = 0,003 A = 3 mA, identique partout", "U1 = 1 000 × 0,003 = 3 V ; U2 = 2 000 × 0,003 = **6 V**", "Contrôle : 3 + 6 = 9 V, on retrouve la tension de la pile"),
      chk("Dans cet exemple, quelle résistance a le plus de tension à ses bornes ?", ["Celle de 1 kΩ", "Celle de 2 kΩ", "Les deux pareil", "Aucune"], 1, "Même courant pour les deux : la plus grande résistance prend la plus grande tension (U = R × I)."),
      tip("Le contrôle final (la somme des tensions redonne celle de la pile) attrape la plupart des erreurs de calcul. Fais-le toujours."),
    ],
    retenir: ["Série : même courant, tensions qui s'additionnent.", "Req = R1 + R2.", "La plus grande résistance prend la plus grande tension."],
  },
  {
    chapitre: 4, legacy: 11, title: "Le circuit parallèle", minutes: 5,
    goal: "Calculer les courants quand les composants sont côte à côte.",
    blocs: [
      p("Des composants sont **en parallèle** quand ils sont branchés entre les **deux mêmes nœuds**. Chacun forme une branche indépendante : si une branche est coupée, les autres continuent de fonctionner. C'est ainsi que sont branchées les prises de ta maison."),
      sch("parallele", "Deux résistances en parallèle : la même tension sur chacune, les courants s'additionnent."),
      li(
        "**La tension est la même** aux bornes de chaque branche.",
        "**Les courants s'additionnent** : I = I1 + I2.",
        "La résistance équivalente est **plus petite que la plus petite** des résistances : on ouvre des chemins supplémentaires au courant.",
      ),
      f("1 / Req = 1 / R1 + 1 / R2", "pour deux résistances : Req = R1 × R2 / (R1 + R2)"),
      ex("1 kΩ et 1 kΩ en parallèle sur 9 V", "Req = 1 000 × 1 000 / 2 000 = **500 Ω**", "Chaque branche : I = 9 / 1 000 = 9 mA", "Courant total : 18 mA, et on vérifie : 9 / 500 = 18 mA"),
      chk("Deux résistances de 2,2 kΩ en parallèle. Résistance équivalente ?", ["4,4 kΩ", "2,2 kΩ", "1,1 kΩ", "0,5 kΩ"], 2, "Deux résistances égales en parallèle : la moitié, 1,1 kΩ."),
      chk("On ajoute une troisième lampe en parallèle sur une pile. Le courant fourni par la pile…", ["Baisse", "Augmente", "Ne change pas", "S'annule"], 1, "Une branche de plus = un courant de plus à fournir. La résistance équivalente baisse."),
      att("Chaque branche ajoutée demande du courant à la source. C'est ce qui fait sauter un disjoncteur quand on branche trop d'appareils sur la même ligne."),
    ],
    retenir: ["Parallèle : même tension, courants qui s'additionnent.", "Req plus petite que la plus petite résistance.", "Deux égales en parallèle : la moitié."],
  },
  {
    chapitre: 4, legacy: 12, title: "Les lois de Kirchhoff", minutes: 6,
    goal: "Utiliser les deux lois qui permettent d'analyser n'importe quel circuit.",
    blocs: [
      p("Les règles de la série et du parallèle sont des cas particuliers de deux lois générales, énoncées par Gustav Kirchhoff en 1845. Elles marchent pour **tous** les circuits, même compliqués."),
      p("**Loi des nœuds** : les charges ne s'accumulent pas dans un fil. Tout le courant qui arrive dans un nœud en ressort."),
      sch("noeud"),
      f("Σ courants entrants = Σ courants sortants"),
      chk("Dans un nœud entrent 12 mA et 8 mA. Une seule branche en sort. Quel courant ?", ["4 mA", "20 mA", "96 mA", "10 mA"], 1, "Ce qui entre ressort : 12 + 8 = 20 mA."),
      p("**Loi des mailles** : sur une boucle fermée, la somme des tensions fournies par les sources est égale à la somme des tensions consommées par les composants. Comme quand on fait le tour d'une montagne et qu'on revient au point de départ : on a autant monté que descendu."),
      sch("maille", "La pile monte de 9 V ; la résistance et la LED redescendent de 7 V et 2 V."),
      ex("Vérifier un montage LED", "Source 9 V, LED rouge 2 V, résistance 470 Ω", "Loi des mailles : UR = 9 − 2 = 7 V", "Loi d'Ohm : I = 7 / 470 ≈ 14,9 mA, le même dans la LED et la résistance (série)"),
      chk("Pile 12 V, deux composants en série. L'un a 7,5 V à ses bornes. Et l'autre ?", ["12 V", "7,5 V", "4,5 V", "19,5 V"], 2, "Loi des mailles : 12 − 7,5 = 4,5 V."),
      tip("Face à un circuit inconnu : écris la loi des nœuds à chaque jonction, la loi des mailles sur chaque boucle, et la loi d'Ohm pour chaque résistance. Tu obtiens toujours assez d'équations pour tout trouver."),
    ],
    retenir: ["Nœuds : ce qui entre ressort.", "Mailles : sur une boucle, les tensions s'équilibrent.", "Avec la loi d'Ohm, ces deux lois résolvent tout circuit."],
  },
  {
    chapitre: 4, title: "Simplifier un réseau de résistances", minutes: 5,
    goal: "Réduire pas à pas un mélange de série et de parallèle à une seule résistance.",
    blocs: [
      p("Les vrais montages mélangent série et parallèle. La méthode : repérer un groupe **simple** (deux résistances clairement en série, ou clairement en parallèle), le remplacer par son équivalent, redessiner, et recommencer."),
      sch("reseau", "On remplace d'abord les deux 2 kΩ en parallèle par 1 kΩ, puis on additionne les deux 1 kΩ en série."),
      ex("Le réseau ci-dessus", "Les deux 2 kΩ sont entre les deux mêmes nœuds : en parallèle → 2 000 / 2 = 1 kΩ", "Il reste 1 kΩ en série avec 1 kΩ", "Req = **2 kΩ**"),
      chk("100 Ω en série avec (300 Ω parallèle 600 Ω). Req ?", ["1 000 Ω", "300 Ω", "200 Ω", "400 Ω"], 1, "300 ∥ 600 = 300 × 600 / 900 = 200 Ω, puis + 100 Ω = 300 Ω."),
      li(
        "Deux résistances sont **en série** si rien d'autre ne se branche sur le point qui les relie.",
        "Deux résistances sont **en parallèle** si leurs deux bornes sont sur les deux mêmes nœuds.",
        "Certaines associations (en triangle, en pont) ne sont ni l'un ni l'autre : on revient alors aux lois de Kirchhoff.",
      ),
      att("Redessine le schéma à chaque étape. Vouloir tout faire de tête est la meilleure façon de se tromper de groupe."),
    ],
    retenir: ["Réduire groupe par groupe, en redessinant à chaque fois.", "Série : rien ne se branche entre les deux. Parallèle : mêmes deux nœuds."],
  },
];
