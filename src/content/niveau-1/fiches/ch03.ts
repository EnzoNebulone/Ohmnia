import type { Fiche } from "../cours";
import { att, chk, ex, li, p, sch, tip } from "./kit";

/** Chapitre 3 · Mesurer au multimètre. */
export const CH03: Fiche[] = [
  {
    chapitre: 3, legacy: 7, title: "Mesurer une tension", minutes: 5,
    goal: "Utiliser le voltmètre sans risque et interpréter ce qu'il affiche.",
    blocs: [
      p("Le multimètre est l'instrument de base. En position voltmètre, il mesure la **différence de potentiel entre ses deux sondes**. Il se branche donc **en parallèle** sur ce qu'on veut mesurer, sans rien débrancher."),
      sch("voltmetre", "Les deux sondes de part et d'autre de la résistance : on lit la tension à ses bornes."),
      li(
        "Cordon noir dans la borne **COM**, cordon rouge dans la borne **V**.",
        "Sélecteur sur **V⎓** (continu : piles, alimentations) ou **V~** (alternatif : secteur, transformateur).",
        "Sonde noire sur la référence (souvent la masse), sonde rouge sur le point à mesurer.",
      ),
      p("Le voltmètre a une **résistance interne très grande** (environ 10 MΩ) : il ne prélève presque aucun courant et ne perturbe pas le circuit."),
      chk("Pour mesurer la tension aux bornes d'une LED allumée, il faut…", ["Débrancher la LED", "Poser les sondes de part et d'autre de la LED, circuit en marche", "Mettre le multimètre en série", "Couper l'alimentation"], 1, "Une tension se lit entre deux points, circuit sous tension, sans rien démonter."),
      ex("Lire le signe", "Rouge sur le +, noire sur le − d'une pile 9 V : l'écran affiche **9,0 V**.", "Sondes inversées : **−9,0 V**. Rien n'est cassé, la valeur est juste, seul le sens est inversé."),
      att("Pour mesurer une tension, le circuit doit être **sous tension**. Hors tension, tu liras 0 V partout, ce qui ne prouve rien."),
    ],
    retenir: ["Voltmètre en parallèle, circuit sous tension.", "Un signe moins indique seulement des sondes inversées."],
  },
  {
    chapitre: 3, legacy: 8, title: "Mesurer un courant", minutes: 6,
    goal: "Insérer l'ampèremètre en série sans faire fondre son fusible.",
    blocs: [
      p("L'ampèremètre mesure ce qui le **traverse**. Pour qu'il voie le courant, celui-ci doit passer **par** l'appareil : on **ouvre le circuit** à un endroit et on referme la boucle à travers le multimètre. Il est **en série**."),
      sch("amperemetre", "Le circuit est ouvert entre la pile et la résistance, et l'ampèremètre referme la boucle."),
      p("À l'intérieur, l'ampèremètre est presque un fil : quelques centièmes d'ohm, pour ne pas freiner le courant qu'il mesure. C'est justement ce qui le rend dangereux s'il est mal branché."),
      chk("Que se passe-t-il si l'on pose un ampèremètre directement aux bornes d'une pile ?", ["Il affiche la tension", "Il crée un court-circuit : le fusible du multimètre fond", "Rien du tout", "Il mesure la capacité de la pile"], 1, "C'est presque un fil : posé sur la pile, il la court-circuite. Le courant explose et le fusible interne fond pour protéger l'appareil."),
      ex("Mesurer le courant d'une LED",
        "Couper l'alimentation.",
        "Retirer le fil qui relie la cathode au −.",
        "Cordon rouge dans la borne **mA**, sélecteur sur **mA**.",
        "Sonde rouge côté LED, sonde noire côté −.",
        "Remettre sous tension et lire, puis couper, retirer le multimètre et remettre le fil.",
      ),
      tip("Commence toujours par le calibre le plus élevé (borne 10 A) si tu ne connais pas l'ordre de grandeur, puis descends vers mA pour gagner en précision."),
      att("Après une mesure de courant, **remets le cordon rouge dans la borne V**. Sinon, la prochaine mesure de tension sera un court-circuit."),
    ],
    retenir: ["Ampèremètre en série, jamais en parallèle.", "On ouvre le circuit pour l'insérer.", "Cordon rouge remis en V après la mesure."],
  },
  {
    chapitre: 3, legacy: 9, title: "Résistance et continuité", minutes: 5,
    goal: "Vérifier un composant ou une liaison, toujours hors tension.",
    blocs: [
      p("En position ohmmètre, le multimètre **envoie lui-même** un petit courant connu et mesure la tension qui en résulte : il en déduit la résistance. Le composant doit donc être **hors tension**, sinon une autre source fausse la mesure."),
      sch("ohmmetre"),
      li(
        "**OL** (over limit) : résistance trop grande pour le calibre. Sur un fil, cela veut dire qu'il est coupé.",
        "Le mode **continuité** bipe quand la résistance est très faible : idéal pour vérifier un fil, une piste, un fusible, un interrupteur fermé.",
        "Une résistance encore montée dans un circuit se mesure **en parallèle avec le reste** : la valeur lue est souvent trop faible. Lève une patte pour une mesure juste.",
      ),
      chk("L'ohmmètre affiche « OL » entre les deux bouts d'un fil. Le fil est…", ["Parfait", "Coupé", "En court-circuit", "Sous tension"], 1, "OL : résistance trop grande pour être mesurée, donc pas de continuité."),
      chk("Pourquoi faut-il couper l'alimentation avant de mesurer une résistance ?", ["Pour économiser la pile", "Parce que l'ohmmètre fournit lui-même le courant de mesure", "Ce n'est pas nécessaire", "Pour que l'écran s'allume"], 1, "Une autre source dans le circuit s'ajouterait au courant de l'appareil et fausserait tout."),
      att("Sur les installations, on vérifie aussi la **catégorie** du multimètre (CAT II, III, IV) : elle indique sur quel réseau il peut être utilisé sans danger. Elle est détaillée au niveau 2."),
    ],
    retenir: ["Ohmmètre et continuité : hors tension.", "OL = circuit ouvert ou résistance très grande.", "Un composant monté se mesure avec ses voisins."],
  },
  {
    chapitre: 3, title: "Calibres, précision et limites", minutes: 5,
    goal: "Lire un multimètre avec le bon nombre de chiffres et savoir quand ne pas lui faire confiance.",
    blocs: [
      p("Un multimètre n'est pas parfait. Pour bien l'utiliser, il faut connaître trois notions : le calibre, la résolution et la précision."),
      li(
        "**Calibre** : la plus grande valeur mesurable dans une position. Sur un calibre 20 V, on lit jusqu'à 19,99 V. Beaucoup d'appareils choisissent seuls (« autorange »).",
        "**Résolution** : le plus petit écart affiché. Sur 20 V avec 4 chiffres, c'est 0,01 V.",
        "**Précision** : l'erreur possible, donnée par le fabricant, par exemple « ± 0,5 % + 2 digits ».",
      ),
      ex("Que vaut vraiment 9,00 V ?", "Précision ± 0,5 % + 2 digits, résolution 0,01 V", "0,5 % de 9 V = 0,045 V ; 2 digits = 0,02 V", "La vraie tension est entre **8,94 V et 9,07 V**"),
      chk("Sur le calibre 2 V, que se passe-t-il si l'on mesure une pile de 9 V ?", ["L'appareil affiche 2 V", "L'écran indique un dépassement (OL ou 1. clignotant)", "Le fusible fond", "Il affiche 0,9 V"], 1, "La valeur dépasse le calibre : l'appareil le signale. On passe au calibre supérieur."),
      p("Le voltmètre ajoute aussi sa propre résistance (10 MΩ) en parallèle sur ce qu'il mesure. C'est négligeable sur une résistance de 1 kΩ, mais pas sur un circuit à très forte résistance (plusieurs MΩ) : la mesure fait alors baisser la tension qu'elle mesure."),
      tip("Pour une mesure « sérieuse », note toujours la valeur **et** le calibre utilisé. Une tension de 3,3 V lue sur le calibre 200 V (résolution 0,1 V) ne vaut pas la même mesure sur le calibre 20 V."),
    ],
    retenir: ["Calibre = plafond ; résolution = plus petit pas ; précision = erreur possible.", "Choisir le plus petit calibre qui contient la valeur."],
  },
];
