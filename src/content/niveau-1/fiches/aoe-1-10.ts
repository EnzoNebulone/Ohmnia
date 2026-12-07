import type { Fiche } from "../cours";
import { att, chk, li, p, tip } from "./kit";

/** Section 1.10 · Marquages déroutants et composants minuscules (en plus des fiches sur les résistances). */
export const AOE_1_10: Fiche[] = [
  {
    chapitre: 10, title: "Marquages des condensateurs", minutes: 5,
    goal: "Lire la valeur, la tension et la polarité d'un condensateur.",
    blocs: [
      p("Les petits condensateurs portent un **code à trois chiffres en picofarads** : deux chiffres puis le nombre de zéros. Une lettre ajoutée donne la tolérance, un nombre seul la tension."),
      li(
        "**104** = 10 suivi de 4 zéros = 100 000 pF = **100 nF**. **103** = 10 nF, **102** = 1 nF, **105** = 1 µF.",
        "**47** tout seul = 47 pF.",
        "Lettres de tolérance : **J** = ±5 %, **K** = ±10 %, **M** = ±20 %, **Z** = −20/+80 %.",
        "Électrolytiques : la valeur est écrite en clair (**470 µF 25 V**), et une **bande avec des signes −** repère la borne négative ; la patte la plus longue est le +.",
        "Tantale : c'est au contraire la borne **+** qui est marquée (une barre ou un +).",
      ),
      att("Sur les condensateurs au tantale, l'inversion de polarité ne pardonne pas : ils peuvent s'enflammer. Vérifie deux fois le sens."),
      chk("Un condensateur est marqué « 473K ». Valeur ?", ["47 nF à ±10 %", "473 pF", "47 µF", "4,7 nF à ±5 %"], 0, "47 suivi de 3 zéros = 47 000 pF = 47 nF ; K = ±10 %."),
      chk("Sur un électrolytique, la bande de signes « − » repère…", ["La borne négative", "La borne positive", "La tension maximale", "La tolérance"], 0, "Et la patte longue est le +."),
    ],
    retenir: ["Code 3 chiffres en pF : 104 = 100 nF.", "J, K, M : 5, 10, 20 %.", "Électrolytique : bande = −, tantale : marque = +."],
  },
  {
    chapitre: 10, title: "Boîtiers minuscules et codes CMS", minutes: 6,
    goal: "Reconnaître les boîtiers CMS et se méfier des codes à deux lettres.",
    blocs: [
      p("Les composants **CMS** (montés en surface) se désignent par leur taille en centièmes de pouce : **0805** = 0,08 × 0,05 pouce, soit 2 × 1,25 mm. Les plus courants : 1206, 0805, 0603, 0402 et même 0201 (0,6 × 0,3 mm, à peine plus gros qu'un grain de sel)."),
      li(
        "Les résistances CMS portent un code chiffré (472 = 4,7 kΩ, 4R7 = 4,7 Ω) ou le code **EIA-96** (deux chiffres + une lettre, pour la série E96 à 1 %).",
        "Les condensateurs céramiques CMS **ne portent souvent aucune marque** : on les range soigneusement et on les mesure en cas de doute.",
        "Les transistors et diodes en boîtier **SOT-23** portent un code de 2 ou 3 caractères qui ne donne pas la référence directement : il faut une table de correspondance (et le même code peut désigner des composants différents selon le fabricant !).",
      ),
      p("Côté boîtiers traversants, on croise le **TO-92** (petits transistors, trois pattes en ligne), le **TO-220** (régulateurs et transistors de puissance, avec une semelle à visser sur un radiateur) et le **DIP** (circuits intégrés à deux rangées de pattes, au pas de 2,54 mm, parfait pour la breadboard)."),
      chk("Un boîtier 0603 mesure environ…", ["1,6 × 0,8 mm", "6 × 3 mm", "0,6 × 0,3 mm", "16 × 8 mm"], 0, "0,06 × 0,03 pouce ≈ 1,6 × 0,8 mm."),
      chk("Un code « 1A » sur un SOT-23 permet-il d'identifier le composant à coup sûr ?", ["Non, il faut une table, et le code dépend du fabricant", "Oui, c'est la référence", "Oui, c'est sa valeur en ohms", "Non, c'est un numéro de lot"], 0, "Les codes CMS courts sont ambigus : on se fie à la nomenclature du montage."),
      tip("Pour travailler les CMS à la main : une loupe, une pince brucelles, du flux, et commencer par le 0805, bien plus facile que le 0402."),
    ],
    retenir: ["0805 = 2 × 1,25 mm.", "CMS : codes courts et ambigus.", "TO-92, TO-220, DIP pour la breadboard."],
  },
];
