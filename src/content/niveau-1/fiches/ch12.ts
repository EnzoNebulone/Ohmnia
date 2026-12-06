import type { Fiche } from "../cours";
import { att, chk, ex, f, li, p, sch, tip } from "./kit";

/** Chapitre 12 · Diodes : redresser, lisser, protéger. */
export const CH12: Fiche[] = [
  {
    chapitre: 12, title: "La diode, un clapet anti-retour", minutes: 5,
    goal: "Comprendre le fonctionnement d'une diode et lire sa caractéristique.",
    blocs: [
      p("Une diode laisse passer le courant **dans un seul sens**, de l'anode vers la cathode, comme un clapet anti-retour sur un tuyau. Dans l'autre sens, elle bloque."),
      sch("diode-carac", "Rien ne passe en inverse ; en direct, le courant démarre vers 0,6 V puis grimpe très vite."),
      li(
        "**Sens direct** (anode plus positive que la cathode) : elle conduit dès qu'on dépasse sa **tension de seuil**, environ **0,6 à 0,7 V** pour une diode silicium courante (1N4148, 1N4007), 0,2 à 0,4 V pour une diode Schottky.",
        "**Sens inverse** : elle bloque, jusqu'à sa **tension inverse maximale** (1 000 V pour une 1N4007). Au-delà, elle claque.",
        "La cathode est repérée par une **bague** sur le boîtier.",
      ),
      chk("Une diode silicium conduit. Quelle tension à peu près à ses bornes ?", ["0 V", "0,65 V", "5 V", "La tension d'alimentation"], 1, "Une diode silicium passante a environ 0,6 à 0,7 V à ses bornes, presque quel que soit le courant."),
      p("Une LED est une diode, avec une tension de seuil plus élevée (2 à 3 V) parce que son matériau est différent. Tout ce que tu as appris sur les LED vaut donc pour les diodes, et inversement."),
      ex("Protection contre l'inversion de polarité", "Une diode en série dans le fil + d'un montage", "Pile bien branchée : la diode conduit, on perd 0,7 V", "Pile à l'envers : la diode bloque, rien n'est abîmé"),
      chk("Côté bague d'une diode, on trouve…", ["L'anode", "La cathode", "La masse", "Rien de particulier"], 1, "La bague marque la cathode, comme le trait du symbole."),
    ],
    retenir: ["Un seul sens : anode → cathode.", "Seuil silicium ≈ 0,65 V ; Schottky ≈ 0,3 V.", "Bague = cathode."],
  },
  {
    chapitre: 12, title: "Redresser l'alternatif", minutes: 6,
    goal: "Transformer une tension alternative en tension de même signe.",
    blocs: [
      p("Pour alimenter de l'électronique depuis le secteur, il faut du continu. La première étape est de **redresser** : ne garder que des alternances d'un même signe."),
      sch("redresseur", "Une seule diode : les alternances négatives sont bloquées."),
      p("Avec une diode, on obtient le **redressement simple alternance** : la moitié du temps, il n'y a rien. C'est simple mais peu efficace."),
      sch("pont", "Quatre diodes en pont : à chaque alternance, deux diodes conduisent et le courant traverse la charge toujours dans le même sens."),
      li(
        "Le **pont de diodes** (pont de Graetz) redresse les **deux alternances** : c'est la solution standard.",
        "À chaque instant, **deux diodes** conduisent : on perd deux seuils, environ 1,4 V.",
        "La fréquence des bosses double : 100 Hz après un pont sur du 50 Hz.",
      ),
      chk("Combien de diodes conduisent en même temps dans un pont ?", ["Une", "Deux", "Trois", "Quatre"], 1, "Deux diodes en série avec la charge à chaque alternance, d'où une chute d'environ 1,4 V."),
      ex("Transformateur 12 V efficaces et pont", "Crête du secondaire : 12 × √2 ≈ 17 V", "Moins deux seuils de diodes : 17 − 1,4 ≈ **15,6 V crête** en sortie du pont"),
      chk("Secondaire de 9 V efficaces, pont de diodes. Tension crête en sortie, environ ?", ["9 V", "11,3 V", "12,7 V", "7,6 V"], 1, "9 × 1,414 ≈ 12,7 V, moins 1,4 V de diodes ≈ 11,3 V."),
    ],
    retenir: ["Une diode : simple alternance. Pont : double alternance.", "Pont : deux seuils perdus (≈ 1,4 V).", "Crête = efficace × √2."],
  },
  {
    chapitre: 12, title: "Lisser avec un condensateur", minutes: 5,
    goal: "Passer de bosses redressées à une tension presque continue.",
    blocs: [
      p("Après le pont, la tension est toujours positive mais fait des bosses. Un **condensateur réservoir** en parallèle sur la sortie se charge à chaque crête, puis fournit le courant à la charge pendant le creux. La tension ne descend plus qu'un peu : il reste une petite **ondulation**."),
      sch("lissage", "En pointillé, les bosses du pont ; en trait plein, la tension lissée par le condensateur."),
      f("ΔU ≈ I / (f × C)", "l'ondulation, avec f la fréquence des bosses (100 Hz après un pont sur 50 Hz)"),
      ex("Alimenter 0,5 A avec moins de 1 V d'ondulation", "C ≈ I / (f × ΔU) = 0,5 / (100 × 1)", "C ≈ 0,005 F = **5 000 µF**, on prendra 4 700 µF ou plus"),
      chk("On double le courant consommé sans changer le condensateur. L'ondulation…", ["Est divisée par deux", "Double", "Ne change pas", "Disparaît"], 1, "ΔU ≈ I / (f × C) : proportionnelle au courant."),
      li(
        "Un condensateur plus gros réduit l'ondulation, mais demande de fortes pointes de courant à la mise sous tension.",
        "Pour une tension vraiment stable, on ajoute un **régulateur** après le lissage (niveau 4).",
      ),
      att("Le condensateur réservoir se charge à la **crête** : choisis sa tension de service avec une bonne marge au-dessus (25 V pour une sortie de 15,6 V crête)."),
    ],
    retenir: ["Condensateur réservoir : il se charge aux crêtes et comble les creux.", "Ondulation ≈ I / (f × C).", "Un régulateur finit le travail."],
  },
  {
    chapitre: 12, title: "Protéger, écrêter, stabiliser", minutes: 5,
    goal: "Utiliser les diodes pour limiter une tension et la diode zener pour la tenir fixe.",
    blocs: [
      li(
        "**Écrêtage** : deux diodes tête-bêche en parallèle sur un signal le limitent à environ ± 0,7 V. On protège ainsi une entrée sensible.",
        "**Protection d'entrée** : deux diodes, l'une vers le +, l'autre vers la masse, empêchent une entrée de sortir des rails d'alimentation. Les circuits intégrés en ont à l'intérieur.",
        "**Roue libre** : vue au chapitre 11, aux bornes des bobines.",
      ),
      p("La **diode zener** est faite pour fonctionner **en inverse**. Au-delà de sa tension de zener (par exemple 5,1 V), elle se met à conduire et maintient cette tension à ses bornes. Avec une résistance en série, elle fournit une **tension de référence**."),
      sch("zener", "La résistance absorbe l'écart entre 12 V et 5,1 V ; la zener tient 5,1 V."),
      ex("Calculer la résistance", "Courant voulu dans la zener : 10 mA", "R = (12 − 5,1) / 0,01 = **690 Ω**, on prendra 680 Ω", "Puissance dans la zener : 5,1 × 0,01 ≈ 0,05 W"),
      chk("Comment se monte une diode zener pour stabiliser une tension ?", ["En direct, sans résistance", "En inverse, avec une résistance en série", "En série dans le fil +", "En parallèle sur la pile, sans résistance"], 1, "En inverse (cathode côté +), avec une résistance qui limite le courant."),
      att("Comme la LED, une zener sans résistance série se détruit. Et une zener ne fournit qu'un faible courant : c'est une **référence**, pas une alimentation."),
      tip("Les régulateurs intégrés (7805, LM317…) qu'on verra au niveau 4 contiennent une référence de ce type, suivie d'un amplificateur qui fournit le courant."),
    ],
    retenir: ["Diodes tête-bêche : écrêtage à ± 0,7 V.", "Zener : en inverse, avec résistance, tension fixe.", "Une référence, pas une alimentation."],
  },
];
