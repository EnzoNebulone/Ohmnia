/** Section 10 · Contrôler et dépanner l'ampli. */
import { type Lecon, bilan, calcul, exemple, notion, piege, qcm, radio } from "../types";

export const CONTROLE_2: Lecon[] = [
  {
    ref: "2.10A",
    section: 10,
    title: "Les tensions de repos",
    minutes: 11,
    goal: "Vérifier un ampli à transistors sans signal, en comparant ses tensions continues à celles attendues.",
    ecrans: [
      notion("Le premier contrôle : en silence", [
        "Avant d'écouter, on mesure **au repos**, entrée court-circuitée, volume à zéro. Chaque transistor doit être dans le régime prévu, et chaque tension proche de sa valeur de conception.",
        "Pour chaque transistor : VBE (0,6 à 0,7 V s'il conduit), VCE (quelques volts en régime actif), et le courant, déduit de la tension aux bornes d'une résistance connue.",
      ]),
      exemple("Le carnet de mesures de l'ampli du club", "Valeurs attendues sur 12 V.", [
        "Alimentation régulée : **12,0 V**.",
        "Bases de la paire d'entrée : environ **6 V**. Émetteurs communs : environ **5,35 V**.",
        "Point milieu de sortie : **6 V** (à quelques dixièmes près).",
        "Aux bornes de chaque 0,47 Ω de sortie : **10 à 25 mV**, soit 20 à 50 mA de repos.",
      ]),
      calcul("On mesure 22 mV aux bornes d'une résistance d'émetteur de 0,47 Ω. Quel courant de repos ?", 0.022 / 0.47, "A",
        "Loi d'Ohm : I = U / R.",
        ["I = 0,022 / 0,47.", "I ≈ **47 mA**."], { tol: 0.03 }),
      qcm("Le point milieu est à 11,2 V au lieu de 6 V. Où chercher d'abord ?", ["Dans la boucle de contre-réaction et l'étage de gain : la sortie est partie en butée haute", "Dans le haut-parleur", "Dans le condensateur de sortie", "Dans l'adaptateur secteur"], 0,
        "La boucle tient le point milieu. S'il est en butée, la boucle est ouverte ou un étage est bloqué ou saturé."),
      piege("Mesurer sans faire de court-circuit", [
        "Une pointe de touche qui glisse entre deux pattes d'un transistor de puissance peut le détruire instantanément.",
        "On mesure sur les **résistances** ou les points de test plutôt que sur les pattes serrées, et on éteint pour poser une pince.",
      ]),
      qcm("Tu mesures 0 mV aux bornes des deux résistances d'émetteur de sortie. Le son sera…", ["Parfait", "Affecté de distorsion de croisement : les transistors de sortie ne sont pas polarisés", "Trop fort", "Muet"], 1,
        "Aucun courant de repos : la zone morte est revenue."),
      bilan(
        "On contrôle **au repos** avant d'écouter.",
        "Repères : 12 V, bases d'entrée vers 6 V, point milieu à 6 V, 20 à 50 mA dans la sortie.",
        "Courant = tension sur une résistance connue.",
      ),
    ],
  },
  {
    ref: "2.10B",
    section: 10,
    title: "Tester un transistor suspect",
    minutes: 10,
    goal: "Décider si un transistor est bon, en circuit et hors circuit, sans se faire piéger par les composants voisins.",
    ecrans: [
      notion("Hors circuit", [
        "Au test de diode : deux jonctions à 0,5 à 0,7 V vers la base, rien en inverse, **rien** entre collecteur et émetteur.",
        "Beaucoup de multimètres ont une prise **hFE** : elle donne un ordre de grandeur de β, à un courant qui n'est pas forcément celui du montage.",
      ]),
      qcm("Au test de diode, B-E lit 0,64 V dans un sens et 0,64 V dans l'autre. Verdict ?", ["Bon transistor", "Jonction B-E claquée (court-circuit partiel)", "C'est un PNP", "Pile du multimètre faible"], 1,
        "Une jonction saine ne conduit que dans un sens."),
      notion("En circuit", [
        "Les résistances voisines **shuntent** les jonctions : une base reliée à l'émetteur par 470 Ω fausse la mesure inverse.",
        "Mieux vaut mesurer **sous tension** : VBE autour de 0,65 V pour un transistor qui conduit. Une VBE de 1,5 V aux bornes d'une jonction signifie qu'elle est **ouverte** : le courant ne passe plus.",
      ]),
      qcm("Sous tension, un transistor de l'étage de gain affiche VBE = 2,1 V et son collecteur est à 12 V. Diagnostic ?", ["Jonction base-émetteur coupée", "Fonctionnement normal", "Transistor saturé", "Base en court-circuit à la masse"], 0,
        "Une jonction saine ne laisse jamais plus de 0,7 V environ : au-delà, elle ne conduit plus du tout."),
      piege("Le remplacement qui n'a pas le même brochage", [
        "Remplacer un transistor par un « équivalent » sans relire le brochage est une panne classique : même boîtier, pattes dans un autre ordre.",
        "Avant de souder : fiche technique, et repérage de la patte de base sur le circuit.",
      ]),
      bilan(
        "Hors circuit : deux jonctions à 0,5–0,7 V, rien en inverse ni entre C et E.",
        "En circuit, préférer les mesures **sous tension** : VBE ≈ 0,65 V si le transistor conduit.",
        "VBE nettement au-dessus de 0,7 V : jonction coupée.",
      ),
    ],
  },
  {
    ref: "2.10C",
    section: 10,
    title: "Cas d'atelier",
    minutes: 13,
    goal: "Relier un symptôme de l'ampli à la panne la plus probable, en remontant les modules.",
    ecrans: [
      radio("Le banc de dépannage", [
        "Plusieurs amplis du club reviennent avec un défaut. Pour chacun : un symptôme, une mesure, une cause. Remonte le chemin module par module, comme au niveau 1.",
      ]),
      qcm("Le son « gratte » à faible volume mais devient propre à fort volume.", ["Distorsion de croisement : polarisation du push-pull court-circuitée ou mal réglée", "Ronflement d'alimentation", "Oscillation", "Condensateur de sortie coupé"], 0,
        "Une marche au passage par zéro gêne surtout les petits signaux."),
      qcm("Après dix minutes à fort volume, l'ampli chauffe de plus en plus et le fusible saute.", ["Emballement thermique : multiplicateur de VBE décollé du radiateur", "Gain trop faible", "Câble du haut-parleur trop court", "Pile neuve"], 0,
        "La polarisation ne suit plus la température des transistors de sortie."),
      qcm("Le volume a nettement baissé, le son est clair.", ["Le condensateur de découplage d'émetteur du préampli a séché", "Le relais anti-ploc est collé", "La zener a claqué en court-circuit", "La paire d'entrée est appariée"], 0,
        "Sans découplage, le gain du préampli retombe de 19 à environ 4,5."),
      qcm("Le haut-parleur reste muet, mais tout le reste mesure juste ; on entend un léger « clic » une seconde après l'allumage, puis rien.", ["Contacts du relais oxydés ou haut-parleur débranché", "Zener du retard coupée", "Alimentation absente", "Transistor de sortie saturé"], 0,
        "Le clic prouve que le relais colle. Le défaut est en aval : ses contacts ou le câble."),
      qcm("Le relais ne colle jamais, le transistor du retard a sa base à 0 V et le condensateur est à 11,9 V.", ["La zener du retard est coupée", "La diode de roue libre est inversée", "Le condensateur est en court-circuit", "La résistance de charge est trop petite"], 0,
        "Le condensateur est chargé, mais rien n'arrive à la base : le lien, la zener, est ouvert."),
      bilan(
        "Grattement à faible volume : **polarisation** de sortie.",
        "Échauffement qui s'emballe : polarisation **décollée du radiateur**.",
        "Volume en baisse : **découplage** d'émetteur sec.",
        "Ronflement 100 Hz : **alimentation** ; sifflement ou chaleur sans son : **oscillation**.",
      ),
    ],
  },
  {
    ref: "2.10D",
    section: 10,
    title: "Lire la fiche d'un transistor",
    minutes: 11,
    goal: "Trouver dans une fiche technique les limites qui comptent pour choisir ou remplacer un transistor.",
    ecrans: [
      notion("Les quatre limites à ne jamais dépasser", [
        "**VCEO** : la tension collecteur-émetteur maximale, base ouverte.",
        "**IC max** : le courant de collecteur maximal, en continu.",
        "**Ptot** : la puissance dissipable, souvent donnée avec le boîtier à 25 °C, donc avec un radiateur parfait.",
        "La **zone de sécurité** (SOA) : à forte tension, on ne peut pas tirer tout le courant, même en dessous de Ptot.",
      ]),
      notion("Les valeurs qui servent au calcul", [
        "**hFE** est donné en minimum et maximum, à un courant et une tension précis. On conçoit avec le **minimum**.",
        "**VCE(sat)** donne la chute en saturation, utile pour les interrupteurs.",
        "**fT** indique jusqu'où le transistor garde du gain en fréquence.",
      ]),
      exemple("Ptot et température", "Une fiche annonce Ptot = 12,5 W à 25 °C de boîtier, avec une réduction de 0,1 W par degré au-delà.", [
        "À 75 °C de boîtier, on perd 50 × 0,1 = 5 W.",
        "Il ne reste que **7,5 W** dissipables.",
        "Sans radiateur, la vraie limite est bien plus basse : de l'ordre du watt pour un boîtier TO-126.",
      ]),
      calcul("Même fiche : quelle Ptot reste-t-il à 100 °C de boîtier ?", 12.5 - 7.5, "W",
        "Perte = (100 − 25) × 0,1 W.",
        ["Perte = 7,5 W.", "Ptot = 12,5 − 7,5 = **5 W**."]),
      qcm("Pour le ballast de l'alimentation (19 V, 0,65 A en court-circuit), quel critère regarder en premier, en plus de Ptot ?", ["La zone de sécurité (SOA) à 19 V", "fT", "La couleur du boîtier", "hFE maximum"], 0,
        "À 19 V, tout le courant n'est pas permis même sous Ptot : la SOA le dit."),
      piege("Concevoir avec le hFE typique", [
        "La valeur « typique » est celle d'un transistor moyen. Le tien peut être au minimum : un interrupteur calculé avec le typique risque de ne pas saturer.",
      ]),
      bilan(
        "Limites : **VCEO, IC max, Ptot, SOA**.",
        "Ptot baisse avec la température du boîtier.",
        "On calcule avec le **hFE minimum**.",
      ),
    ],
  },
];
