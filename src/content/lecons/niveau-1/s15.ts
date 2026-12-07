/** Section 1.5 du livre : bobines et transformateurs. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const S15: Lecon[] = [
  {
    ref: "1.5.1",
    section: 5,
    title: "Les bobines",
    minutes: 15,
    goal: "Comprendre V = L dI/dt, l'énergie stockée dans le champ magnétique, ce qui fixe l'inductance d'une bobine, et les tours de magie qu'elle permet.",
    ecrans: [
      notion("Le frère inversé du condensateur", [
        "Si tu as compris le condensateur, la **bobine** (ou inductance) ne te posera pas de problème. Dans un condensateur, la vitesse de variation de la **tension** est proportionnelle au **courant**. Dans une bobine, c'est l'inverse : la vitesse de variation du **courant** est proportionnelle à la **tension** appliquée.",
        "Sa loi : **V = L × dI/dt**. L est l'**inductance**, en **henrys** (H), ou mH, µH, nH.",
        "Une tension **constante** aux bornes d'une bobine fait monter le courant **en rampe** (un condensateur, lui, fait une rampe de tension sous courant constant). **1 V aux bornes de 1 H** : le courant augmente de **1 A par seconde**.",
      ], { schema: "bobine", formule: "V = L × dI/dt" }),
      calcul("On applique 5 V à une bobine de 10 mH. À quelle vitesse monte le courant ?", 500, "A/s",
        "dI/dt = V / L.",
        ["dI/dt = 5 / 0,01 = **500 A/s**, soit 0,5 A par milliseconde."]),
      notion("L'énergie magnétique", [
        "Comme pour le condensateur, l'énergie dépensée pour établir le courant est **stockée**, ici dans le **champ magnétique** : **U = ½ L I²**, en joules pour L en henrys et I en ampères.",
        "Ce résultat est au cœur de la **conversion d'énergie à découpage**, celle des petits blocs secteur qui alimentent tous nos appareils (chapitre 9).",
        "Et comme pour le condensateur, la puissance V × I n'est pas changée en chaleur : on la **récupère** quand on interrompt le courant. Parfois brutalement !",
      ], { formule: "U = ½ L I²" }),
      labo("Le courant met L/R à s'établir", "bobine", "Une bobine en série avec une résistance sur 10 V : le courant monte en exponentielle de constante **L/R**. Place le curseur à **t = L/R**.", {
        but: "tau",
        texte: ["Même allure que la charge d'un RC, mais pour le courant."],
      }),
      notion("D'où vient l'inductance", [
        "Le symbole ressemble à un enroulement de fil : dans sa forme la plus simple, c'est exactement ça. Deux choses se passent. Le courant dans la bobine crée un **champ magnétique** le long de son axe. Et toute **variation** de ce champ crée une tension (la **force contre-électromotrice**) qui s'oppose à cette variation : c'est la **loi de Lenz**.",
        "L'inductance est le rapport entre le **flux magnétique** qui traverse la bobine et le courant qui le produit. Elle dépend de la **géométrie** et du **noyau** magnétique éventuel.",
        "Exercice 1.19 du livre : pourquoi **L ∝ n²** ? Doubler les spires double le champ pour un même courant, **et** chaque spire de plus récolte ce flux : deux fois deux, quatre fois plus.",
      ]),
      notion("La formule de Wheeler", [
        "Pour une bobine à air de diamètre d et de longueur l, avec n spires : **L ≈ 0,395 × d² × n² / (18d + 40l)** µH, dimensions en centimètres.",
        "Elle est précise à **1 %** tant que **l > 0,4 d**. Remarque le **n²** bien visible.",
        "Pour multiplier l'inductance d'une bobine donnée, on l'enroule sur un **noyau** de fer (tôles, poudre) ou de **ferrite** (une céramique magnétique grise et cassante) : barreau, **tore** (un beignet), ou « pot ».",
      ], { formule: "L ≈ 0,395 d² n² / (18d + 40l)  µH", sous: "d et l en cm, valable si l > 0,4 d" }),
      calcul("Une bobine a 30 µH avec 20 spires. Même forme, 40 spires : quelle inductance ?", 120e-6, "H",
        "L est proportionnelle au carré du nombre de spires.",
        ["Deux fois plus de spires : 2² = 4 fois plus d'inductance.", "L = 4 × 30 = **120 µH**."]),
      labo("Bobine la self d'antenne de ta radio", "wheeler", "Ta radio a besoin d'une bobine de **240 µH** (entre 230 et 250) pour s'accorder vers 1 MHz avec un condensateur de 100 pF. Choisis spires, diamètre et longueur.", {
        but: "240",
        texte: ["Reste dans le domaine de validité : longueur supérieure à 0,4 fois le diamètre."],
      }),
      notion("Un coup d'œil en avant : la magie des bobines", [
        "Dans un **abaisseur à découpage** (buck), on relie l'entrée de la bobine tantôt à Vin, tantôt à la masse, très vite, moitié du temps chacun. Or V = L dI/dt impose que la **tension moyenne** aux bornes d'une bobine soit **nulle**, sinon son courant grandirait sans limite. C'est le **bilan volt-seconde**.",
        "Conséquence : la sortie vaut en moyenne **Vin / 2**. Un diviseur ferait pareil… mais en gaspillant de l'énergie. Ici, aux défauts près, le rendement est de **100 %**.",
        "Retourne le montage (élévateur, boost) : le même bilan donne **2 × Vin**. Ça, aucun diviseur ne sait le faire !",
      ]),
      labo("Double une tension", "decoupage", "Avec l'**élévateur**, règle le rapport cyclique pour obtenir **24 V à partir de 12 V**.", { but: "boost2" }),
      piege("Pourquoi les condensateurs sont plus courants", [
        "La bobine est l'**opposé** du condensateur, mais on l'utilise bien moins. Les vraies bobines s'écartent beaucoup de l'idéal : **résistance du fil**, **pertes dans le noyau**, **capacité entre spires**.",
        "Les condensateurs réels, eux, sont presque parfaits. Les bobines restent indispensables dans les **convertisseurs à découpage** et les **circuits accordés LC** de la radiofréquence, où elles servent aussi de « selfs de choc » pour bloquer la HF.",
      ]),
      bilan(
        "**V = L dI/dt** : une tension constante fait monter le courant en rampe (1 V sur 1 H → 1 A/s).",
        "Énergie **½ L I²**, stockée dans le champ magnétique ; constante de temps **L/R**.",
        "**L ∝ n²** ; Wheeler : 0,395 d²n² / (18d + 40l) µH.",
        "Bilan volt-seconde : tension moyenne nulle sur une bobine → convertisseurs **buck** et **boost**.",
      ),
    ],
  },
  {
    ref: "1.5.2",
    section: 5,
    title: "Les transformateurs",
    minutes: 13,
    goal: "Calculer tensions, courants et impédance ramenée d'un transformateur, et connaître ses usages et ses défauts.",
    ecrans: [
      notion("Deux bobines couplées", [
        "Un **transformateur**, ce sont deux bobines très étroitement couplées : le **primaire** et le **secondaire**. Une tension alternative appliquée au primaire réapparaît au secondaire, **multipliée par le rapport des spires**.",
        "Le courant, lui, est multiplié par l'**inverse** de ce rapport. La puissance se **conserve** : un transformateur est très efficace, la puissance de sortie est presque égale à celle d'entrée.",
        "Un élévateur donne donc plus de tension, mais moins de courant.",
      ], { schema: "transfo", formule: "Vs / Vp = Ns / Np   ·   Is / Ip = Np / Ns" }),
      calcul("Un transformateur 230 V → 12 V débite 2 A au secondaire. Quel courant au primaire (idéal) ?", (12 * 2) / 230, "A",
        "La puissance se conserve : Vp × Ip = Vs × Is.",
        ["Puissance : 12 × 2 = 24 W.", "Ip = 24 / 230 ≈ **0,104 A**, une centaine de milliampères."], { tol: 0.03 }),
      labo("Fabrique un 12 V", "transfo", "Choisis les nombres de spires pour obtenir **12 V** au secondaire à partir du secteur 230 V.", { but: "12V" }),
      notion("L'impédance multipliée par n²", [
        "En anticipant un peu : un transformateur de rapport n **multiplie l'impédance par n²**. Vue du primaire, une charge R au secondaire ressemble à R × (Np/Ns)².",
        "Si le secondaire n'est **pas chargé**, le primaire ne tire presque aucun courant.",
        "On s'en sert pour **adapter** des impédances : un haut-parleur de 8 Ω vu comme plusieurs kilohms par un étage qui le préfère.",
      ]),
      calcul("Un haut-parleur de 8 Ω est branché au secondaire d'un transformateur de rapport Np/Ns = 10. Quelle résistance voit-on au primaire ?", 800, "Ω",
        "Impédance ramenée = R × (Np/Ns)².",
        ["8 × 10² = **800 Ω**."]),
      notion("Le transformateur d'alimentation", [
        "Dans un appareil, le transformateur secteur a **deux rôles** : **abaisser** la tension du secteur à une valeur utile, et **isoler** l'électronique du secteur, car ses enroulements sont électriquement séparés.",
        "Il en existe de toutes sortes : de 1 V à plusieurs milliers de volts, de quelques mA à des centaines d'ampères. Pour un instrument, typiquement **10 à 50 V** et **0,1 à 5 A**.",
        "Une autre famille sert à la **conversion à découpage** : beaucoup de puissance, mais en impulsions, à **50 kHz – 1 MHz**. Il y a aussi des transformateurs audio, radio (parfois **accordés**), et des transformateurs « à ligne de transmission ».",
      ]),
      qcm("Pourquoi ne peut-on pas utiliser un gros transformateur secteur 50 Hz à 500 kHz, ni l'inverse ?", ["Ils ont la même fréquence de travail", "Les noyaux sont faits pour des fréquences différentes : tôles lourdes en basse fréquence, matériaux à faibles pertes en haute fréquence", "Seule la tension compte", "Le secteur est continu"], 1,
        "Basse fréquence : noyaux gros et lourds. Haute fréquence : matériaux spéciaux pour limiter les pertes. Ils ne sont pas interchangeables."),
      piege("Pas de transformateur continu", [
        "Le symbole du transformateur suggère des **inductances** cachées. L'**inductance magnétisante** (en parallèle) fait circuler un courant au primaire même sans charge. Surtout, elle interdit le **transformateur continu** : en continu, le primaire n'est qu'un court-circuit, et rien ne passe au secondaire.",
        "L'**inductance de fuite** (en série) fait chuter la tension avec le courant de charge et déforme les fronts rapides.",
        "S'y ajoutent la résistance des fils, les pertes du noyau, les capacités, le couplage magnétique avec l'extérieur. Contrairement aux condensateurs, ces défauts comptent dans les vrais circuits.",
      ]),
      qcm("On branche le primaire d'un transformateur 230 V / 12 V sur une batterie de 12 V. Que se passe-t-il ?", ["On obtient 0,6 V continu au secondaire", "Rien au secondaire, et un fort courant dans le primaire, limité par sa seule résistance", "On obtient 230 V", "Le transformateur fonctionne normalement"], 1,
        "En continu, dI/dt = 0 après l'établissement : aucune tension induite au secondaire, et le primaire n'est plus qu'un fil."),
      radio("Atelier radio : alimentation secteur et bobine d'antenne", [
        "Pour écouter sans user de piles, ta radio aura une **alimentation secteur** : un petit transformateur **230 V → 9 V efficaces**, 0,2 A, qui abaisse la tension et t'**isole** du secteur. On le redressera en section 1.6.",
        "Côté antenne, la bobine de **240 µH** que tu as dimensionnée est souvent bobinée sur un **barreau de ferrite** : la ferrite multiplie l'inductance, et le barreau capte lui-même le champ magnétique de l'onde. C'est l'antenne des petits postes AM.",
      ], { schema: "lc-accord" }),
      bilan(
        "**Vs/Vp = Ns/Np**, **Is/Ip = Np/Ns** : la puissance se conserve.",
        "L'impédance est ramenée avec le **carré** du rapport : 8 Ω × 10² = 800 Ω.",
        "Transformateur secteur : **abaisser** et **isoler**.",
        "Inductances magnétisante et de fuite : **pas de transformateur continu**.",
      ),
    ],
  },
];
