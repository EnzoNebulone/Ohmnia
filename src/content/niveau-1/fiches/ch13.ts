import type { Fiche } from "../cours";
import { att, chk, ex, f, li, p, sch, tip } from "./kit";

/** Chapitre 13 · Impédance, réactance et filtres simples. */
export const CH13: Fiche[] = [
  {
    chapitre: 13, title: "Réactance : la « résistance » qui dépend de la fréquence", minutes: 6,
    goal: "Calculer comment un condensateur et une bobine freinent un signal alternatif.",
    blocs: [
      p("En alternatif, le condensateur et la bobine laissent passer un courant, mais plus ou moins facilement selon la **fréquence**. On mesure ce freinage par la **réactance X**, en ohms, comme une résistance."),
      f("XC = 1 / (2π × f × C)", "condensateur : plus la fréquence monte, plus il laisse passer"),
      f("XL = 2π × f × L", "bobine : plus la fréquence monte, plus elle freine"),
      sch("reactance"),
      li(
        "À fréquence nulle (continu), le condensateur est un **circuit ouvert** (XC infinie) et la bobine un **fil** (XL = 0). On retrouve ce qu'on a vu aux chapitres 10 et 11.",
        "À très haute fréquence, c'est l'inverse : le condensateur devient un fil, la bobine un circuit ouvert.",
      ),
      ex("Condensateur de 100 nF", "À 50 Hz : XC = 1 / (6,28 × 50 × 0,000 000 1) ≈ **32 kΩ**", "À 10 kHz : XC ≈ **160 Ω**", "Il laisse passer 200 fois plus facilement le 10 kHz que le 50 Hz"),
      chk("Que devient la réactance d'un condensateur si la fréquence double ?", ["Elle double", "Elle est divisée par deux", "Elle ne change pas", "Elle devient nulle"], 1, "XC = 1 / (2πfC) : f double, XC est divisée par deux."),
      p("L'**impédance Z** généralise résistance et réactance : c'est le rapport entre la tension et le courant alternatifs dans un composant ou un montage. Une subtilité : dans un condensateur ou une bobine, le courant et la tension sont **décalés** d'un quart de période. C'est pourquoi on ne peut pas simplement additionner une résistance et une réactance en série : Z = √(R² + X²)."),
      chk("Résistance de 300 Ω en série avec une réactance de 400 Ω. Impédance ?", ["700 Ω", "500 Ω", "100 Ω", "350 Ω"], 1, "Z = √(300² + 400²) = √250 000 = 500 Ω."),
    ],
    retenir: ["XC = 1 / (2πfC) baisse avec f ; XL = 2πfL monte avec f.", "Continu : C = circuit ouvert, L = fil.", "En série : Z = √(R² + X²)."],
  },
  {
    chapitre: 13, title: "Les filtres RC passe-bas et passe-haut", minutes: 6,
    goal: "Construire un filtre avec une résistance et un condensateur, et calculer sa fréquence de coupure.",
    blocs: [
      p("Un **filtre** laisse passer certaines fréquences et en atténue d'autres. Le plus simple se fait avec une résistance et un condensateur : c'est un **pont diviseur** dont l'une des deux « résistances » dépend de la fréquence."),
      sch("passe-bas", "Passe-bas : aux basses fréquences le condensateur est presque ouvert, la sortie suit l'entrée ; aux hautes fréquences il court-circuite la sortie."),
      f("fc = 1 / (2π × R × C)", "la fréquence de coupure, où la sortie vaut 70,7 % de l'entrée (−3 dB)"),
      li(
        "**Passe-bas** (R puis C vers la masse) : garde les graves, atténue les aigus. Au-delà de fc, la sortie est divisée par 10 chaque fois que la fréquence est multipliée par 10 (−20 dB par décade).",
        "**Passe-haut** (C puis R vers la masse) : l'inverse. Il bloque aussi le continu : c'est le **condensateur de liaison** entre deux étages audio.",
      ),
      sch("passe-haut"),
      ex("Couper au-dessus de 1 kHz", "On choisit C = 100 nF", "R = 1 / (2π × 1 000 × 0,000 000 1) ≈ **1,6 kΩ**", "Avec 1,5 kΩ (E12), fc ≈ 1,06 kHz"),
      chk("R = 10 kΩ, C = 10 nF. Fréquence de coupure ?", ["160 Hz", "1,6 kHz", "16 kHz", "100 kHz"], 1, "fc = 1 / (6,28 × 10 000 × 0,000 000 01) ≈ 1 590 Hz."),
      chk("Pour supprimer un souffle aigu sur un signal audio, on utilise un…", ["Passe-haut", "Passe-bas", "Pont de diodes", "Transformateur"], 1, "Le souffle est dans les aigus : un passe-bas les atténue."),
      att("Un filtre RC simple est doux : il atténue progressivement, pas brutalement. Pour des coupures franches, on enchaîne plusieurs cellules ou on utilise des filtres actifs à amplificateurs opérationnels (niveau 4)."),
    ],
    retenir: ["fc = 1 / (2πRC), où la sortie vaut −3 dB.", "Passe-bas : R puis C. Passe-haut : C puis R.", "Passe-haut = bloque aussi le continu."],
  },
  {
    chapitre: 13, title: "Le circuit accordé LC", minutes: 5,
    goal: "Comprendre la résonance et pourquoi elle permet de choisir une fréquence.",
    blocs: [
      p("Associons une bobine et un condensateur. À basse fréquence, la bobine a une petite réactance ; à haute fréquence, c'est le condensateur. Il existe une fréquence où **les deux réactances sont égales** : c'est la **fréquence de résonance**."),
      f("f0 = 1 / (2π × √(L × C))"),
      sch("lc-resonance", "Un circuit LC parallèle répond très fortement à f0 et presque pas ailleurs."),
      li(
        "À la résonance, l'énergie fait l'aller-retour entre le champ électrique du condensateur et le champ magnétique de la bobine, comme une balançoire.",
        "Un circuit LC **parallèle** présente une impédance très **grande** à f0 : il « sélectionne » cette fréquence.",
        "Un circuit LC **série** présente une impédance très **faible** à f0.",
      ),
      ex("Accorder sur 1 MHz", "L = 250 µH", "C = 1 / ((2π × 1 000 000)² × 0,000 25) ≈ **100 pF**", "Un condensateur variable de 30 à 300 pF couvre à peu près 600 kHz à 1,8 MHz"),
      chk("On multiplie C par 4. La fréquence de résonance…", ["Est multipliée par 4", "Est divisée par 2", "Est divisée par 4", "Ne change pas"], 1, "f0 dépend de 1 / √C : C × 4 → f0 ÷ 2."),
      tip("C'est exactement ce que fait le bouton d'un vieux poste de radio : il tourne un condensateur variable pour accorder le circuit LC sur la station voulue. C'est l'objet du chapitre suivant."),
    ],
    retenir: ["f0 = 1 / (2π√(LC)).", "LC parallèle : impédance maximale à f0, il sélectionne une fréquence.", "C × 4 → f0 ÷ 2."],
  },
];
