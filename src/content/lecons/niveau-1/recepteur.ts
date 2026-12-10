/** Section 8 · Le récepteur AM : la modulation, l'accord, la détection et l'écoute. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

const TAU = 2 * Math.PI;

export const RECEPTEUR: Lecon[] = [
  {
    ref: "8A",
    section: 8,
    title: "Ce qu'émet une station AM",
    minutes: 12,
    goal: "Comprendre la modulation d'amplitude : la porteuse, l'enveloppe, le taux de modulation et la place qu'occupe une station dans la bande.",
    ecrans: [
      radio("Tout ce que tu as appris, dans un seul poste", [
        "Diviseurs, condensateurs, bobines, résonance, diodes, filtres : le récepteur AM les fait tous travailler ensemble. Cette section assemble les modules gagnés jusqu'ici.",
        "Commençons par la question de départ : **qu'est-ce que l'antenne reçoit, exactement ?**",
      ], { schema: "am-recepteur" }),
      notion("La porteuse et son enveloppe", [
        "Un son de quelques centaines de hertz ne se propage pas loin sous forme d'onde radio. On se sert donc d'une sinusoïde **haute fréquence**, la **porteuse** (entre 530 kHz et 1,7 MHz en grandes ondes et ondes moyennes), comme véhicule.",
        "En **AM** (modulation d'amplitude), on fait varier **l'amplitude** de la porteuse au rythme du son. Si on relie les crêtes, on retrouve la forme du son : c'est l'**enveloppe**.",
        "Formule : v(t) = A·[1 + m·s(t)]·sin(2πf₀t), où s(t) est le son (entre −1 et +1) et **m** le **taux de modulation**.",
      ], { schema: "am-signal", formule: "v(t) = A·[1 + m·s(t)]·sin(2πf₀t)" }),
      qcm("Pourquoi le « 1 + » dans la formule, et pourquoi m ne doit-il pas dépasser 1 ?", [
        "Pour augmenter la puissance",
        "Pour que l'amplitude ne devienne jamais négative : au-delà de m = 1, l'enveloppe se retourne et le son est déformé",
        "Pour que la porteuse change de fréquence",
        "C'est une convention sans effet",
      ], 1, "L'amplitude doit rester positive. Au-delà de 100 %, on parle de surmodulation : l'enveloppe ne reproduit plus le son."),
      calcul("Une porteuse de 4 V crête est modulée à 60 %. Quelle est l'amplitude maximale de l'enveloppe ?", 6.4, "V",
        "A × (1 + m).",
        ["4 × (1 + 0,6) = **6,4 V**, et le minimum vaut 4 × 0,4 = 1,6 V."]),
      notion("La place d'une station", [
        "Moduler une porteuse f₀ par un son de fréquence fa fait apparaître deux nouvelles fréquences : **f₀ − fa** et **f₀ + fa**, les bandes latérales.",
        "Une station qui transmet des sons jusqu'à 4,5 kHz occupe donc **9 kHz** de bande. C'est pour ça qu'en Europe, les stations AM sont espacées de **9 kHz**.",
        "Pour ton récepteur, la conséquence est double : le circuit d'accord doit laisser passer ces 9 kHz… sans laisser entrer la voisine.",
      ]),
      calcul("Porteuse à 900 kHz, son le plus aigu à 4,5 kHz. Combien de périodes de porteuse dans une période de ce son ?", 200, "",
        "Rapport des fréquences.",
        ["900 000 / 4 500 = **200** : la porteuse oscille 200 fois pendant une seule période du son le plus aigu."]),
      calcul("Une station émet à 1 080 kHz avec des sons jusqu'à 4,5 kHz. Quelle est la plus haute fréquence qu'elle occupe ?", 1084.5e3, "Hz",
        "La bande latérale supérieure.",
        ["1 080 + 4,5 = **1 084,5 kHz**."]),
      bilan(
        "AM : l'**amplitude** de la porteuse suit le son ; l'**enveloppe** est le son.",
        "**m ≤ 1** sinon surmodulation.",
        "Une station occupe **2 × la plus haute fréquence audio** ; espacement de 9 kHz en Europe.",
      ),
    ],
  },
  {
    ref: "8B",
    section: 8,
    title: "Accorder le poste",
    minutes: 13,
    goal: "Choisir les valeurs du circuit d'accord pour couvrir la bande AM, et accorder la radio sur une station donnée.",
    ecrans: [
      notion("Le circuit bouchon entre l'antenne et la masse", [
        "L'antenne et la masse sont reliées par un **circuit bouchon** : ta self de 240 µH en parallèle avec un **condensateur variable**.",
        "À la fréquence de résonance, son impédance est très grande : le signal de cette station se développe à ses bornes. Aux autres fréquences, il est court-circuité vers la masse.",
        "Tourner le bouton d'accord, c'est faire varier C, donc f₀ : c'est choisir la station.",
      ], { schema: "lc-accord" }),
      calcul("Quelle valeur de C faut-il, avec 240 µH, pour écouter Radio Labo à 1 MHz ?", 1 / ((TAU * 1e6) ** 2 * 240e-6), "F",
        "C = 1 / ((2πf)² × L).",
        ["(2π × 10⁶)² ≈ 3,95 × 10¹³.", "C = 1 / (3,95 × 10¹³ × 240 × 10⁻⁶) ≈ **106 pF**."], { tol: 0.02 }),
      exemple("Couvre-t-on toute la bande ?", "Le condensateur variable va de 30 à 365 pF, avec la self de 240 µH. Quelles fréquences extrêmes ?", [
        "C maximal (365 pF) donne la fréquence la plus **basse** : f = 1 / (2π√(240 × 10⁻⁶ × 365 × 10⁻¹²)) ≈ **538 kHz**.",
        "C minimal (30 pF) donne la plus **haute** : ≈ **1,88 MHz**.",
        "La bande AM européenne (531 à 1 602 kHz) est presque entièrement couverte ; le bas tout juste. Quelques spires de plus sur la self, et c'est bon.",
        "Le rapport de fréquences vaut √(365/30) ≈ 3,5 : un condensateur variable doit varier du **carré** du rapport de fréquences voulu.",
      ]),
      labo("Trouve Radio Labo", "poste", "Tourne CV jusqu'à capter **Radio Labo** (1 MHz), les mains loin du poste.", { but: "labo" }),
      qcm("Pour monter en fréquence avec le circuit d'accord, tu :", [
        "Augmentes C", "Diminues C", "Ajoutes une résistance en série", "Inverses la diode",
      ], 1, "f₀ = 1/(2π√(LC)) : moins de capacité, fréquence plus haute."),
      notion("La sélectivité réelle", [
        "Un poste à diode sans amplification a une sélectivité modeste : l'antenne et le détecteur **chargent** le circuit bouchon et abaissent son Q.",
        "Astuce des bricoleurs : relier l'antenne et le détecteur à une **prise** sur la bobine (quelques spires du côté masse) au lieu du sommet. Le circuit est moins chargé, le Q remonte, les stations se séparent mieux.",
      ]),
      calcul("Le circuit d'accord a un Q de 20 à 1 MHz. Bande passante à −3 dB ?", 50e3, "Hz",
        "Δf = f₀ / Q.",
        ["Δf = 1 000 000 / 20 = **50 kHz** : plusieurs stations voisines passent encore un peu."]),
      radio("Module « Accord » installé", [
        "Le condensateur variable et la self de 240 µH couvrent la bande AM. Ta radio sait choisir une station.",
      ]),
      bilan(
        "Circuit **bouchon** antenne-masse : la station voulue se développe à ses bornes.",
        "**C = 1/((2πf)²L)** ; 240 µH et 30–365 pF couvrent ≈ 540 kHz – 1,9 MHz.",
        "C varie comme le **carré** du rapport de fréquences voulu.",
        "Charger le circuit baisse Q : les **prises** sur la bobine aident.",
      ),
    ],
  },
  {
    ref: "8C",
    section: 8,
    title: "Détecter, écouter… sans toucher",
    minutes: 15,
    goal: "Extraire le son avec une diode et un RC bien dimensionné, l'envoyer vers l'écouteur ou l'ampli, et comprendre pourquoi une main ou un couvercle désaccordent le poste.",
    ecrans: [
      notion("La diode garde une moitié", [
        "Le signal à la sortie de l'accord oscille autour de zéro : sa moyenne est nulle, un écouteur n'entendrait rien. La diode en série ne garde que les alternances **positives**.",
        "Il reste des arches de porteuse dont la hauteur suit le son. Il faut maintenant gommer la porteuse.",
      ]),
      notion("Le RC du détecteur : suivre l'enveloppe, ignorer la porteuse", [
        "Un condensateur Cd se charge à chaque crête ; une résistance Rd en parallèle le vide entre deux. Si τ = Rd·Cd est **long devant la porteuse**, la tension ne retombe presque pas entre deux crêtes : la porteuse disparaît.",
        "Mais si τ est **trop long**, la sortie ne suit plus les descentes rapides de l'enveloppe : les aigus s'écrasent et le son se déforme.",
        "Il faut donc 1/f₀ ≪ τ ≪ 1/fa(max). Pour Radio Labo, porteuse à 1 MHz (1 µs), avec des sons jusqu'à 4,5 kHz (222 µs), un τ de **10 à 20 µs** convient.",
      ]),
      labo("Détecte l'enveloppe", "am", "Passe par les trois étages. Puis, après la diode et le RC, règle **R·C** pour retrouver proprement l'enveloppe.", { but: "detecte" }),
      calcul("Avec Rd = 22 kΩ, quelle valeur de Cd donne τ ≈ 15 µs ?", 15e-6 / 22e3, "F",
        "C = τ / R.",
        ["C = 15 × 10⁻⁶ / 22 000 ≈ **0,68 nF** : 680 pF, une valeur E12."], { tol: 0.03 }),
      qcm("Avec Rd·Cd = 2 ms, qu'entends-tu ?", [
        "Un son parfait",
        "Un son étouffé et déformé : la sortie ne suit plus les variations rapides de l'enveloppe",
        "Uniquement la porteuse",
        "Rien du tout",
      ], 1, "τ dépasse largement la période des aigus : le condensateur n'a pas le temps de redescendre."),
      notion("L'écoute", [
        "Le poste le plus simple attaque directement un **écouteur à haute impédance** (cristal, plusieurs kΩ) : il ne charge presque pas le détecteur et se contente des microwatts reçus.",
        "Un écouteur moderne de 32 Ω chargerait trop le détecteur : il faut un **transformateur** d'adaptation (section 5) ou un **ampli**.",
        "Dans ta radio, un condensateur de **liaison** envoie le son vers le potentiomètre de volume puis l'ampli, en bloquant le continu laissé par la détection.",
      ]),
      notion("La main qui désaccorde", [
        "Approche la main du condensateur d'accord : la station glisse, une autre apparaît. Ton corps forme avec le circuit un petit **condensateur** de quelques dizaines de picofarads, qui s'ajoute à CV.",
        "Tout ce qui s'approche du circuit d'accord **en fait partie** : un doigt, un tournevis, une plaque de métal.",
        "Les postes du commerce blindent l'accord, l'éloignent de la façade, et relient l'axe du bouton à la masse.",
      ]),
      calcul("Accordé sur 1 MHz avec CV = 106 pF, ta main ajoute 25 pF. Nouvelle fréquence d'accord ?", 1e6 * Math.sqrt(106 / 131), "Hz",
        "f est proportionnelle à 1/√C.",
        ["f' = 1 MHz × √(106 / 131).", "f' ≈ **900 kHz** : tu tombes sur Radio Ondine."], { tol: 0.02 }),
      labo("La main sur le poste", "poste", "Accorde sur Radio Labo, puis **pose la main** près de CV. Quelle station entends-tu ?", { but: "main" }),
      piege("Régler avec le boîtier fermé", [
        "Le boîtier de la radio a un couvercle métallique. Fermé, il se retrouve à quelques millimètres de la bobine et du condensateur d'accord : il ajoute lui aussi quelques picofarads.",
        "Un cadran gradué boîtier ouvert sera donc faux une fois le boîtier refermé. On fait le réglage final **dans la configuration d'usage**, couvercle en place, avec un tournevis isolé passé par un trou.",
      ]),
      radio("Ta radio reçoit !", [
        "Accord, détection, liaison, volume : le récepteur complet est installé. Il te reste la façade (section 9) et le contrôle final (section 10).",
      ]),
      bilan(
        "La **diode** garde une moitié ; le **RC** suit l'enveloppe et gomme la porteuse.",
        "**1/f₀ ≪ τ ≪ 1/fa** : 10 à 20 µs pour 1 MHz et 4,5 kHz.",
        "Écouteur à haute impédance, ou transformateur, ou ampli derrière une liaison.",
        "Main, outil, couvercle : tout ce qui approche l'accord **le désaccorde** ; on règle boîtier fermé.",
      ),
    ],
  },
];
