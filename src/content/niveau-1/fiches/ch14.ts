import type { Fiche } from "../cours";
import { chk, ex, li, p, sch, tip } from "./kit";

/** Chapitre 14 · Tout assembler : un récepteur radio AM. */
export const CH14: Fiche[] = [
  {
    chapitre: 14, title: "La modulation d'amplitude", minutes: 5,
    goal: "Comprendre comment un son voyage sur une onde radio.",
    blocs: [
      p("Un son va de 20 Hz à 20 kHz. Une onde à ces fréquences ne se propage pas bien par antenne. On utilise donc une **porteuse** à haute fréquence (par exemple 1 MHz), et on fait varier son **amplitude** au rythme du son : c'est la **modulation d'amplitude** (AM)."),
      sch("am-signal", "La porteuse oscille très vite ; sa hauteur, l'enveloppe, reproduit le son."),
      li(
        "La **porteuse** fixe la station : chaque émetteur a sa fréquence.",
        "L'**enveloppe** (la courbe qui relie les sommets) porte l'information : c'est elle qu'il faut récupérer.",
        "La radio AM utilise les grandes ondes (150 à 280 kHz) et les ondes moyennes (530 kHz à 1,6 MHz).",
      ),
      chk("Dans un signal AM, où se trouve le son ?", ["Dans la fréquence de la porteuse", "Dans l'enveloppe, c'est-à-dire l'amplitude", "Dans la phase", "Nulle part"], 1, "Modulation d'amplitude : c'est la hauteur de la porteuse qui suit le son."),
      p("Pour écouter, il faudra donc trois choses : **choisir** une station parmi toutes celles captées par l'antenne, **redresser** le signal, et **garder l'enveloppe** en retirant la porteuse. Trois choses que tu sais déjà faire."),
    ],
    retenir: ["AM : la hauteur d'une porteuse HF suit le son.", "L'information est dans l'enveloppe."],
  },
  {
    chapitre: 14, title: "Choisir la station : le circuit accordé", minutes: 4,
    goal: "Appliquer la résonance LC pour sélectionner un émetteur.",
    blocs: [
      p("L'antenne capte toutes les stations à la fois, plus le bruit. Un **circuit LC parallèle** branché entre l'antenne et la masse présente une grande impédance à sa fréquence de résonance, et une faible impédance ailleurs : seule la station accordée produit une tension notable à ses bornes."),
      ex("Couvrir les ondes moyennes", "Bobine de 250 µH", "Condensateur variable de 30 à 300 pF", "f0 va d'environ **580 kHz** (300 pF) à **1,8 MHz** (30 pF)"),
      chk("Pour écouter une station de fréquence plus élevée, on doit…", ["Augmenter C", "Diminuer C", "Retirer la bobine", "Augmenter la tension"], 1, "f0 = 1 / (2π√(LC)) : diminuer C fait monter f0."),
      tip("La **sélectivité** (capacité à séparer deux stations voisines) dépend de la qualité de la bobine. Une bobine en fil épais sur un bâtonnet de ferrite donne un circuit bien « pointu »."),
    ],
    retenir: ["Le LC parallèle choisit la station.", "Diminuer C pour monter en fréquence."],
  },
  {
    chapitre: 14, title: "Détecter et écouter", minutes: 5,
    goal: "Récupérer le son avec une diode et un filtre RC, et voir tout le cours d'un coup.",
    blocs: [
      sch("am-recepteur", "Le récepteur à diode complet : antenne, circuit accordé, diode, filtre RC, écouteur."),
      li(
        "**La diode** redresse le signal choisi : il ne reste que les alternances positives de la porteuse (chapitre 12).",
        "**Le condensateur et la résistance** forment un filtre passe-bas (chapitre 13) : leur constante de temps est longue devant la période de la porteuse (1 µs), mais courte devant celle du son (50 µs à 50 ms). Le condensateur se charge à chaque crête de porteuse et suit l'enveloppe.",
        "**L'écouteur** à haute impédance transforme cette tension en son.",
      ),
      ex("Choisir R et C du détecteur", "Porteuse 1 MHz : période 1 µs. Son aigu 5 kHz : période 200 µs", "On vise τ = R × C ≈ 20 µs, entre les deux", "Par exemple R = 47 kΩ et C = 470 pF : τ ≈ 22 µs"),
      chk("Pourquoi la constante de temps du détecteur doit-elle être longue devant la période de la porteuse ?", ["Pour que le condensateur lisse la porteuse et ne garde que l'enveloppe", "Pour augmenter le volume", "Pour choisir la station", "Elle doit être courte"], 0, "Il lisse les oscillations rapides de la porteuse, tout en suivant les variations lentes du son."),
      p("Ce petit récepteur, qui fonctionne **sans pile**, réunit presque tout le niveau : la résonance LC, la diode, le filtre RC, la constante de temps, les signaux et leurs fréquences. Pour l'amplifier et en faire un vrai poste, il faudra des transistors : c'est le début du niveau 4."),
      chk("Quel composant du récepteur joue le rôle du filtre passe-bas ?", ["La bobine de l'antenne", "La diode", "Le condensateur et la résistance après la diode", "L'écouteur"], 2, "R et C après la diode lissent la porteuse et laissent passer le son."),
    ],
    retenir: ["Récepteur AM = choisir (LC) + redresser (diode) + lisser (RC).", "τ du détecteur : entre la période de la porteuse et celle du son."],
  },
];
