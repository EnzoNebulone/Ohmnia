/** Section 1.8 du livre : tout assembler, une radio AM. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const S18: Lecon[] = [
  {
    ref: "1.8 A",
    section: 8,
    title: "La radio AM : le signal et l'accord",
    minutes: 14,
    goal: "Comprendre ce qu'émet une station AM, et accorder le circuit LC de ta radio sur la station voulue.",
    ecrans: [
      notion("Tout le chapitre dans un seul montage", [
        "Le livre conclut le chapitre 1 en assemblant ce qu'on a vu : diviseurs, condensateurs, diodes, circuits résonants. Le résultat est la **radio AM la plus simple qui soit**, le « poste à galène » d'autrefois.",
        "C'est le fil rouge de ton niveau : chaque section t'a donné un module. Ici, on les branche ensemble.",
      ], { schema: "radio-plan" }),
      notion("Ce qu'émet une station AM", [
        "Une station émet une **sinusoïde à sa fréquence**, la **porteuse**, dans la bande AM : **520 à 1 720 kHz**. Son amplitude varie (elle est **modulée**) au rythme du son.",
        "Un son décrit par f(t) est émis sous la forme **[A + f(t)] sin 2πfc·t**. fc est la fréquence porteuse ; la constante A est ajoutée pour que le coefficient [A + f(t)] ne devienne **jamais négatif**.",
        "La forme qui suit les sommets de la porteuse, l'**enveloppe**, est exactement le son (de 20 Hz à environ 5 kHz). Le travail du récepteur : **choisir une station** parmi toutes, puis **extraire l'enveloppe**.",
      ], { schema: "am-signal", formule: "signal = [A + f(t)] · sin(2π fc t)" }),
      qcm("Pourquoi ajoute-t-on la constante A au signal audio avant de moduler ?", ["Pour augmenter la puissance", "Pour que l'enveloppe ne passe jamais par zéro et garde la forme du son", "Pour changer de station", "Pour filtrer le 50 Hz"], 1,
        "Si [A + f(t)] devenait négatif, l'enveloppe se replierait et le son serait déformé à la détection. C'est la surmodulation."),
      calcul("La porteuse est à 1 MHz et la plus haute fréquence audio à 5 kHz. Combien de périodes de porteuse dans une période audio ?", 200, "",
        "Compare les périodes : 1 µs et 200 µs.",
        ["Période porteuse : 1 / 10⁶ = 1 µs.", "Période audio : 1 / 5 000 = 200 µs.", "Rapport : **200**. Cette grande séparation rend la détection simple."]),
      notion("L'accord : un circuit bouchon", [
        "L'antenne est reliée à un **LC parallèle** vers la masse, accordé sur la station par le **condensateur variable C1** (1.7.14).",
        "Effet n°1 : à basse fréquence, le LC a une **très faible impédance**. Les parasites du secteur (50 Hz, captés en masse par l'antenne nue) **disparaissent**.",
        "Effet n°2, plus étonnant : la station choisie devient **bien plus grande** qu'avec l'antenne seule. Le circuit résonant, de **Q élevé**, accumule l'énergie du signal sur **de nombreux cycles**.",
      ], { schema: "lc-accord" }),
      calcul("Ta bobine fait 240 µH. Quelle valeur de C1 pour écouter Radio Labo, à 1 MHz ?", 1 / ((2 * Math.PI * 1e6) ** 2 * 240e-6), "F",
        "C = 1 / ((2πf)² L).",
        ["(2π × 10⁶)² ≈ 3,95 × 10¹³.", "C = 1 / (3,95 × 10¹³ × 240 × 10⁻⁶) ≈ **105 pF**."], { tol: 0.03 }),
      exemple("Couvre-t-on toute la bande ?", "C1 est un condensateur variable de 30 à 365 pF, avec ta bobine de 240 µH. Quelles fréquences extrêmes ?", [
        "C1 = 365 pF : f = 1 / (2π √(240 µH × 365 pF)) ≈ **537 kHz**.",
        "C1 = 30 pF : f = 1 / (2π √(240 µH × 30 pF)) ≈ **1,88 MHz**.",
        "La bande AM, de 520 à 1 720 kHz, est presque entièrement couverte. La fréquence varie comme 1/√C : il faut un rapport 11 en capacité pour un rapport 3,5 en fréquence.",
      ]),
      labo("Trouve Radio Labo", "poste", "Tourne C1 jusqu'à capter **Radio Labo** (1 MHz), sans rien brancher sur le point X.", { but: "labo" }),
      radio("Module « Accord » installé", [
        "Ta bobine de **240 µH** (bobinée en 1.5) et ton condensateur variable forment maintenant le **circuit d'accord**. Le reste de la radio ne verra plus qu'une seule station.",
      ]),
      bilan(
        "AM : porteuse **520 à 1 720 kHz**, amplitude modulée par le son ; signal **[A + f(t)] sin 2πfc·t**.",
        "Le son est l'**enveloppe** ; A empêche qu'elle passe par zéro.",
        "Accord : **LC parallèle** avec C1 variable ; 240 µH et 105 pF → 1 MHz.",
        "Le LC élimine le 50 Hz et **amplifie** la station par résonance (Q élevé).",
      ),
    ],
  },
  {
    ref: "1.8 B",
    section: 8,
    title: "La radio AM : détection, écoute et un câble qui traduit",
    minutes: 15,
    goal: "Extraire le son avec une diode et un RC bien dimensionné, et comprendre pourquoi une capacité parasite change de station.",
    ecrans: [
      notion("La diode : un redresseur simple alternance", [
        "Après l'accord vient la **diode D**, un redresseur simple alternance (1.6.2). Idéale, elle ne laisse passer que les **demi-alternances positives** de la porteuse modulée.",
        "**R1** fournit une **charge légère** : sans elle, la sortie ne redescendrait jamais. Avec R1 seule, la sortie suit chaque demi-alternance jusqu'à zéro : on voit une suite d'arches à 1 MHz, dont les sommets dessinent le son.",
      ], { schema: "am-recepteur" }),
      notion("C2 : garder l'enveloppe, oublier la porteuse", [
        "On ajoute un petit **condensateur C2** en parallèle sur R1. C'est un condensateur de **stockage** (1.7.16) : il empêche la sortie de suivre les demi-alternances rapides.",
        "Le choix de **R1·C2** est tout l'art du détecteur : **long devant la période porteuse (~1 µs)**, pour lisser la porteuse ; mais **court devant la période audio la plus rapide (~200 µs)**, pour suivre l'enveloppe quand elle redescend.",
        "Trop court : il reste de la porteuse. Trop long : la sortie ne redescend pas assez vite, les aigus sont écrasés et le son est déformé.",
      ], { formule: "1 µs ≪ R1·C2 ≪ 200 µs" }),
      labo("Détecte l'enveloppe", "am", "Passe par les trois étages. Puis, après la diode et le RC, règle **R·C** pour retrouver proprement l'enveloppe.", {
        but: "detecte",
        texte: ["Essaie aussi un taux de modulation au-delà de 100 % : l'enveloppe se replie."],
      }),
      calcul("Tu prends R1 = 10 kΩ. Quelle valeur de C2 pour un R1·C2 de 15 µs, au milieu (en échelle log) de 1 µs et 200 µs ?", 1.5e-9, "F",
        "C2 = τ / R1.",
        ["C2 = 15 × 10⁻⁶ / 10 000.", "C2 = **1,5 nF**."], { tol: 0.05 }),
      qcm("Avec R1·C2 = 1 ms, qu'entends-tu ?", ["Un son parfait", "Un son étouffé et déformé : la sortie ne suit plus les variations rapides de l'enveloppe", "La porteuse à 1 MHz", "Rien, la diode est bloquée"], 1,
        "1 ms est bien plus long que 200 µs : la sortie redescend trop lentement, les aigus et les passages rapides disparaissent."),
      notion("Le haut-parleur, plus tard", [
        "Le son détecté est **faible** : il faut un **amplificateur audio** pour faire sonner un haut-parleur. On n'est pas encore prêt : tu en construiras un au **niveau 2** avec des transistors, puis au **niveau 4** avec des amplificateurs opérationnels.",
        "En attendant, un écouteur à haute impédance (cristal) suffit : c'est le poste à galène des débuts de la radio, sans pile.",
      ]),
      notion("Le câble qui traduit", [
        "Anecdote du livre. En cours, on sonde le point X avec un **câble coaxial BNC** relié à l'oscilloscope. Sa capacité, **environ 30 pF par pied** (30 cm), s'ajoute à C1.",
        "La fréquence d'accord **baisse**, et la radio passe sur une autre station. Bien choisi, ça **change de langue**, de l'anglais à l'espagnol : un composant électronique traducteur !",
        "Avec une sonde ordinaire, d'environ **10 pF**, rien ne change.",
      ]),
      calcul("Accordé sur 1 MHz avec C1 = 105 pF, on ajoute les 30 pF du câble. Quelle est la nouvelle fréquence d'accord ?", 1e6 * Math.sqrt(105 / 135), "Hz",
        "f varie comme 1/√C : f' = f × √(C / C').",
        ["C' = 105 + 30 = 135 pF.", "f' = 1 MHz × √(105 / 135) ≈ **882 kHz**.", "Pile sur Radio Lingua."], { tol: 0.02 }),
      labo("Change de langue", "poste", "Reste accordé sur Radio Labo, puis branche le **câble coaxial** sur le point X. Quelle station entends-tu ?", {
        but: "langue",
        texte: ["Essaie aussi la sonde de 10 pF : la station reste la même."],
      }),
      piege("Mesurer, c'est perturber", [
        "Tout instrument branché sur un circuit le **modifie** : un voltmètre charge un diviseur (1.2.5), une sonde ajoute sa capacité à un circuit accordé.",
        "Sur un circuit sensible (haute impédance, haute fréquence), choisis la sonde qui perturbe le moins : sonde **×10** plutôt que câble nu.",
      ]),
      radio("Ta radio reçoit !", [
        "Accord LC, diode, R1 et C2 : ton récepteur extrait le son de Radio Labo. Il ne manque que l'**amplificateur audio**, qui t'attend au niveau 2.",
      ]),
      bilan(
        "Détection : **diode** (demi-alternances) + **R1** (charge légère) + **C2** (lissage).",
        "**1 µs ≪ R1·C2 ≪ 200 µs** ; par exemple 10 kΩ et 1,5 nF.",
        "Un câble BNC (≈ 30 pF/pied) **désaccorde** la radio ; une sonde de 10 pF, presque pas.",
        "Le son détecté est faible : l'amplificateur viendra au niveau 2.",
      ),
    ],
  },
];
