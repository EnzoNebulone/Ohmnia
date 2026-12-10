/** Section 7 · Le push-pull : l'étage de sortie qui fait bouger le haut-parleur. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const SORTIE_2: Lecon[] = [
  {
    ref: "2.7A",
    section: 7,
    title: "Le gaspillage du suiveur seul",
    minutes: 10,
    goal: "Chiffrer ce que coûte un suiveur simple sur un haut-parleur, pour comprendre pourquoi on en monte deux.",
    ecrans: [
      notion("Un courant de repos aussi grand que la crête", [
        "Un suiveur NPN ne tire la sortie vers le bas que grâce à son **courant de repos** (section 3).",
        "Pour sortir 0,35 A crête vers le bas dans le haut-parleur, il faudrait donc **0,35 A en permanence**, même pendant les silences.",
      ]),
      calcul("Sur 12 V, combien de watts ce courant de repos de 0,35 A gaspille-t-il ?", 12 * 0.35, "W",
        "Puissance = tension × courant, tout part en chaleur au repos.",
        ["P = 12 × 0,35.", "P = **4,2 W** en chaleur, pour 0,5 W de son."]),
      calcul("Quel rendement au mieux, si le haut-parleur reçoit 0,5 W pour 4,2 W pris à l'alimentation ?", 100 * 0.5 / 4.2, "%",
        "Rendement = puissance utile / puissance absorbée.",
        ["η = 0,5 / 4,2.", "η ≈ **12 %**."], { tol: 0.04 }),
      qcm("Où part l'essentiel de ces 4,2 W ?", ["Dans le haut-parleur", "En chaleur dans le transistor et la résistance d'émetteur", "Dans le condensateur de sortie", "Dans la radio"], 1,
        "Le courant de repos traverse en permanence le transistor et la résistance : tout finit en chaleur."),
      notion("L'idée : se partager le travail", [
        "Plutôt qu'un seul transistor qui pousse et une résistance qui tire, on monte **deux transistors** : un NPN pour pousser, un PNP pour tirer.",
        "Au repos, aucun ne conduit (ou presque). Chacun ne travaille que pendant **son** alternance. C'est le **push-pull**.",
      ]),
      bilan(
        "Un suiveur seul doit garder un courant de repos égal au courant crête : **4,2 W** perdus ici.",
        "Rendement d'environ 12 % : inacceptable sur pile, et un gros radiateur.",
        "Solution : un NPN qui pousse, un PNP qui tire.",
      ),
    ],
  },
  {
    ref: "2.7B",
    section: 7,
    title: "Un qui pousse, un qui tire",
    minutes: 11,
    goal: "Comprendre le push-pull complémentaire et la distorsion de croisement qu'il crée sans polarisation.",
    ecrans: [
      notion("Le montage complémentaire", [
        "Un NPN en haut, un PNP en bas, émetteurs reliés à la sortie, bases reliées ensemble au signal.",
        "Alternance positive : le NPN suit et **pousse** le courant dans le haut-parleur. Alternance négative : le PNP suit et **tire**.",
        "Au repos, les deux sont bloqués : **aucun courant** perdu.",
      ], { schema: "bjt-pushpull" }),
      notion("La zone morte", [
        "Un transistor ne conduit qu'au-delà de 0,65 V de VBE. Tant que le signal reste entre −0,65 V et +0,65 V, **aucun des deux** ne conduit : la sortie reste à zéro.",
        "Chaque passage par zéro est donc coupé : c'est la **distorsion de croisement**, très audible sur les sons faibles.",
      ]),
      labo("Le push-pull", "pushpull", "Compare la sortie sans polarisation, avec une diode, puis avec deux diodes entre les bases.", { but: "propre", texte: ["Trouve la polarisation qui supprime la marche au passage par zéro."] }),
      qcm("Pourquoi la distorsion de croisement s'entend-elle surtout à faible volume ?", ["Parce que la zone morte de ±0,65 V pèse plus lourd sur un petit signal", "Parce que le haut-parleur est moins efficace", "Parce que les transistors refroidissent", "Elle ne s'entend jamais"], 0,
        "Sur un signal de 1 V crête, ±0,65 V de zone morte, c'est presque tout. Sur 10 V crête, c'est une petite marche."),
      calcul("Un signal de 1 V crête attaque un push-pull sans polarisation. Quelle crête reste-t-il en sortie ?", 0.35, "V",
        "Chaque transistor garde sa jonction de 0,65 V.",
        ["Sortie crête ≈ 1 − 0,65.", "Il reste **0,35 V** crête, très déformés."]),
      bilan(
        "Push-pull : **NPN pousse, PNP tire**, aucun courant au repos.",
        "Sans polarisation, une zone morte de ±0,65 V : **distorsion de croisement**.",
      ),
    ],
  },
  {
    ref: "2.7C",
    section: 7,
    title: "Polariser sans s'emballer",
    minutes: 13,
    goal: "Supprimer la zone morte avec une petite tension entre les bases, et éviter l'emballement thermique.",
    ecrans: [
      notion("Ouvrir un peu les deux robinets", [
        "On place entre les deux bases une tension d'environ **deux VBE** : deux diodes en série, ou un « multiplicateur de VBE ».",
        "Les deux transistors sont alors **juste au seuil** de conduction : un petit **courant de repos** passe (quelques dizaines de mA), et le relais entre eux se fait sans marche.",
      ]),
      notion("Le multiplicateur de VBE", [
        "Un transistor avec un pont R1 / R2 entre collecteur, base et émetteur maintient entre collecteur et émetteur une tension **VBE × (1 + R1 / R2)**.",
        "Avec une résistance réglable, on ajuste précisément le courant de repos. Et monté sur le radiateur, il suit la température des transistors de sortie.",
      ], { schema: "bjt-vbe-mult", formule: "V = VBE × (1 + R1 / R2)" }),
      calcul("VBE = 0,65 V, R1 = 1,2 kΩ, R2 = 1 kΩ. Quelle tension entre les bases ?", 0.65 * 2.2, "V",
        "V = VBE × (1 + R1 / R2).",
        ["V = 0,65 × 2,2.", "V ≈ **1,43 V**."], { tol: 0.02 }),
      notion("L'emballement thermique", [
        "Les transistors de sortie chauffent. Leur VBE baisse, donc à tension de base fixe, leur courant **monte**… ce qui les chauffe encore plus.",
        "Deux parades, à cumuler : une petite **résistance d'émetteur** (0,22 à 1 Ω) sous chaque transistor, et la **tension de polarisation** qui suit la température (diodes ou multiplicateur collés au radiateur).",
      ], { schema: "bjt-temp" }),
      calcul("Deux résistances d'émetteur de 0,47 Ω sont en série entre les émetteurs. La polarisation laisse 47 mV de trop à leurs bornes. Quel courant de repos ?", 0.047 / 0.94, "A",
        "I = 47 mV / (2 × 0,47 Ω).",
        ["I = 0,047 / 0,94.", "I = **50 mA** de repos."], { tol: 0.03 }),
      qcm("Les diodes de polarisation sont montées loin du radiateur, sur le circuit. Risque ?", ["Aucun", "Emballement thermique : quand les transistors chauffent, leur polarisation ne baisse pas", "Plus de distorsion de croisement à chaud", "Le haut-parleur grésille à froid seulement"], 1,
        "La polarisation doit suivre la température des transistors de sortie, sinon le courant de repos grimpe avec la chaleur."),
      bilan(
        "Environ **2 VBE** entre les bases : la zone morte disparaît.",
        "Multiplicateur de VBE : **V = VBE (1 + R1/R2)**, réglable.",
        "Contre l'emballement : résistances d'émetteur + polarisation collée au radiateur.",
      ),
    ],
  },
  {
    ref: "2.7D",
    section: 7,
    title: "Plus de courant : Darlington et radiateur",
    minutes: 12,
    goal: "Fournir le courant de base des transistors de sortie, et vérifier qu'ils ne chauffent pas trop.",
    ecrans: [
      notion("Le courant de base devient gênant", [
        "Un transistor de puissance n'a souvent qu'un β de 40 à 100. Pour 0,35 A dans le haut-parleur, il demande plusieurs milliampères de base, que l'étage précédent doit fournir.",
        "Le **Darlington** chaîne deux transistors : le premier fournit la base du second. Les gains **se multiplient**.",
      ], { schema: "bjt-darlington", formule: "β ≈ β1 × β2" }),
      calcul("β1 = 100 et β2 = 50. Quel courant de base pour 0,35 A en sortie ?", 0.35 / 5000, "A",
        "β total ≈ β1 × β2.",
        ["β ≈ 5 000.", "IB = 0,35 / 5 000 = **70 µA**."]),
      piege("Le prix du Darlington", [
        "Deux jonctions en série : un Darlington demande environ **1,3 V** entre base et émetteur, et ne descend pas sous 0,7 à 1 V de VCE saturé.",
        "Sur une petite alimentation, ce sont des volts perdus pour l'excursion du haut-parleur.",
      ]),
      notion("Combien chauffe un push-pull", [
        "Les transistors d'un push-pull chauffent le plus **à mi-puissance**, pas au maximum. Sur alimentation unique de Valim, chaque transistor dissipe au pire environ **(Valim / 2)² / (π² R)**.",
        "On compare cette valeur à ce que le boîtier supporte. Un **BD139** sans radiateur tient environ 1 W ; avec un bon radiateur, bien plus.",
      ], { formule: "Pmax par transistor ≈ (Valim / 2)² / (π² R)" }),
      calcul("Valim = 12 V, haut-parleur de 8 Ω. Quelle dissipation au pire, par transistor ?", 36 / (Math.PI ** 2 * 8), "W",
        "(12 / 2)² / (π² × 8).",
        ["36 / (9,87 × 8).", "P ≈ **0,46 W** par transistor."], { tol: 0.03 }),
      qcm("Pour cette dissipation, que monter ?", ["Des BC547 sans radiateur", "Des BD139 / BD140, avec un petit radiateur par sécurité", "Des transistors de 100 W", "Un seul transistor suffit"], 1,
        "0,46 W tue un BC547 (environ 0,5 W au maximum, sans marge). Un BD139 / BD140 avec un petit radiateur est à l'aise."),
      bilan(
        "Darlington : **β1 × β2**, mais 1,3 V de VBE.",
        "Dissipation au pire : **(Valim/2)² / (π² R)** par transistor, environ 0,46 W ici.",
        "BD139 / BD140 et un petit radiateur pour l'ampli du club.",
      ),
    ],
  },
  {
    ref: "2.7E",
    section: 7,
    title: "Projet : l'étage de sortie de l'ampli",
    minutes: 12,
    goal: "Assembler l'étage de sortie sur alimentation unique, avec son point milieu, son condensateur de sortie et sa puissance maximale.",
    ecrans: [
      radio("Le module de puissance", [
        "Dernier maillon avant le haut-parleur : un push-pull **BD139 / BD140**, polarisé par un multiplicateur de VBE collé au radiateur, avec deux résistances d'émetteur de 0,47 Ω.",
        "Sur une alimentation unique de 12 V, la sortie se tient au repos au **point milieu**, 6 V. Un gros condensateur bloque ce continu avant le haut-parleur.",
      ]),
      calcul("Le condensateur de sortie et le haut-parleur de 8 Ω forment un passe-haut. Quelle capacité pour une coupure à 30 Hz ?", 1 / (2 * Math.PI * 30 * 8), "F",
        "C = 1 / (2π f R).",
        ["C = 1 / (2π × 30 × 8).", "C ≈ **663 µF** : on monte un 1 000 µF, 16 V ou plus."], { tol: 0.04 }),
      exemple("Jusqu'où la sortie peut-elle monter ?", "Le point milieu est à 6 V. Il faut retirer ce que perdent les transistors et leurs résistances.", [
        "Côté haut, la sortie s'arrête environ 1,5 V sous le + (jonctions, résistance d'émetteur, marge du driver).",
        "Même chose côté bas. Excursion crête possible : environ **6 − 1,5 = 4,5 V**.",
        "Puissance maximale sans écrêtage : P = 4,5² / (2 × 8).",
      ]),
      calcul("Quelle puissance maximale avec 4,5 V crête dans 8 Ω ?", 4.5 ** 2 / 16, "W",
        "P = Ucrête² / (2 R).",
        ["P = 20,25 / 16.", "P ≈ **1,27 W** : les 0,5 W du cahier des charges sont tenus avec de la réserve."], { tol: 0.03 }),
      qcm("Au repos, la sortie (avant le condensateur) est à 9 V au lieu de 6 V. Conséquence ?", ["Aucune, le condensateur bloque le continu", "L'écrêtage arrive bien plus tôt en haut : il ne reste que 1,5 V de marge de ce côté", "Le haut-parleur reçoit 9 V continus", "Le gain double"], 1,
        "Le point milieu décentré mange la marge d'un côté : la puissance sans écrêtage chute fortement."),
      bilan(
        "Sortie au **point milieu** (6 V sur 12 V), haut-parleur par **1 000 µF**.",
        "Excursion ≈ 4,5 V crête : environ **1,3 W** sans écrêtage dans 8 Ω.",
        "Un point milieu décentré fait écrêter d'un seul côté.",
      ),
    ],
  },
];
