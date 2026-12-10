/**
 * Section 1 · Démarrer : l'ampli du club et le transistor.
 * Une seule idée neuve par leçon, dans le prolongement du niveau 1.
 */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

export const DEMARRER_2: Lecon[] = [
  {
    ref: "2.1A",
    section: 1,
    title: "Le projet : faire parler la radio",
    minutes: 9,
    goal: "Comprendre pourquoi la radio ne peut pas alimenter seule un haut-parleur, et chiffrer ce qu'il faut lui fournir.",
    ecrans: [
      rappel([
        "Le **détecteur** de la radio fournit très peu : une petite tension, à travers une forte résistance (niveau 1, leçon 9E).",
        "La **puissance** reçue par une résistance vaut P = U × I, ou encore P = U² / R (niveau 1, leçon 2D).",
      ]),
      radio("Le radio-club a une nouvelle commande", [
        "Ta radio fonctionne : elle capte Radio Labo et la fait entendre dans un écouteur. Au club, tout le monde veut l'écouter en même temps, dans un **haut-parleur**.",
        "Au niveau 1, la radio se terminait par une boîte fermée appelée « amplificateur ». Le niveau 2 ouvre cette boîte.",
        "Le projet : construire, module par module, l'**ampli** qui fera sonner la radio dans un haut-parleur de 8 Ω.",
      ]),
      notion("Une image : la voix et le stade", [
        "Ta voix porte dans une pièce. Dans un stade, personne ne t'entend au-delà de dix mètres.",
        "Ce n'est pas le message qui manque, c'est la **force**. Un haut-parleur de stade demande bien plus d'énergie que tes poumons n'en donnent.",
      ]),
      notion("Ce que demande un haut-parleur", [
        "Un haut-parleur se comporte, pour le calcul, comme une résistance : ici **8 Ω**.",
        "Le club veut un son confortable dans l'atelier : **0,5 W**.",
        "Avec P = U² / R, on trouve la tension efficace nécessaire : **U = √(P × R)**.",
      ], { formule: "U = √(P × R)", sous: "tension efficace pour fournir P à une résistance R" }),
      exemple("La tension et le courant du haut-parleur", "0,5 W dans 8 Ω.", [
        "P × R = 0,5 × 8 = 4. Racine carrée : U = **2 V** efficaces.",
        "Courant : I = U / R = 2 / 8 = **0,25 A**, soit 250 mA efficaces.",
        "En crête, 1,41 fois plus : environ **2,8 V** et **0,35 A**.",
      ]),
      calcul("Quelle tension efficace faut-il pour fournir 2 W à un haut-parleur de 8 Ω ?", 4, "V",
        "U = √(P × R).",
        ["P × R = 2 × 8 = 16.", "Racine carrée : **4 V**."]),
      notion("Ce que la radio sait donner", [
        "À la sortie du détecteur, le son fait environ **0,1 V** de crête, à travers une résistance de plusieurs dizaines de kilo-ohms.",
        "Le courant disponible se compte en **microampères**. Le haut-parleur en demande des centaines de milliampères : cent mille fois plus.",
        "Brancher le haut-parleur directement, c'est demander à ta voix de remplir le stade.",
      ]),
      calcul("Le détecteur fournit au mieux 0,1 V à travers 22 kΩ. Quel courant maximal peut-il donner, sortie en court-circuit ?", 0.1 / 22000, "A",
        "I = U / R.",
        ["0,1 / 22 000 ≈ 0,000 004 5 A, soit **4,5 µA**."], { tol: 0.03 }),
      qcm("Pourquoi n'entend-on presque rien en branchant le haut-parleur sur le détecteur ?", [
        "Le haut-parleur est monté à l'envers",
        "Le détecteur ne peut fournir ni la tension ni surtout le courant demandés",
        "La station est trop loin",
        "Le haut-parleur est trop grand",
      ], 1, "Il manque à la fois de la tension (0,1 V au lieu de 2,8 V) et, surtout, du courant."),
      radio("Deux manques à combler", [
        "L'ampli devra multiplier la **tension** par 28 environ, et fournir un **courant** cent mille fois plus grand.",
        "Chaque module du niveau prend en charge une partie de ce travail.",
      ], { schema: "ampli-plan" }),
      fin("D'où viendra toute cette énergie, puisque la radio ne la fournit pas ?",
        "0,5 W dans 8 Ω : **2 V** et **0,25 A** efficaces, soit 2,8 V et 0,35 A en crête.",
        "Le détecteur donne 0,1 V et quelques microampères : il manque de la tension et surtout du courant.",
        "Le niveau 2 construit l'**ampli** qui comble l'écart, module par module.",
      ),
    ],
  },
  {
    ref: "2.1B",
    section: 1,
    title: "Amplifier, c'est doser",
    minutes: 8,
    goal: "Comprendre qu'un ampli ne crée pas d'énergie : il dose celle de son alimentation au rythme du signal.",
    ecrans: [
      rappel([
        "Le haut-parleur demande 2,8 V et 0,35 A de crête ; la radio donne 0,1 V et quelques microampères (leçon 2.1A).",
        "Un **amplificateur** multiplie un signal par son **gain** (niveau 1, leçon 4F).",
      ]),
      radio("L'énergie ne tombe pas du ciel", [
        "Un demi-watt doit arriver au haut-parleur. Le signal de la radio n'en apporte même pas un millionième.",
        "Cette énergie vient forcément d'ailleurs.",
      ]),
      notion("Une image : le robinet", [
        "Ta main tourne la poignée d'un robinet sans effort. L'eau qui jaillit ne vient pas de ta main : elle vient du réseau, sous pression.",
        "Ta main ne fait que **doser**. Un petit geste commande un grand débit.",
      ]),
      notion("Ce que fait un ampli", [
        "Un ampli est un robinet électrique. Son **alimentation** est le réseau d'eau : elle fournit toute l'énergie.",
        "Le petit signal de la radio est la main : il **commande** le débit, sans presque rien fournir.",
        "Le haut-parleur reçoit un courant pris sur l'alimentation, qui varie exactement comme le signal de la radio, en bien plus fort.",
      ]),
      qcm("D'où vient la puissance qui fait bouger la membrane du haut-parleur ?", [
        "Du signal de la radio, multiplié",
        "De l'alimentation de l'ampli",
        "De l'antenne",
        "Du condensateur de liaison",
      ], 1, "Le signal commande, l'alimentation fournit."),
      notion("Le mot exact : le transistor", [
        "Il faut donc une pièce capable de laisser passer un grand courant, plus ou moins selon un petit signal de commande.",
        "Cette pièce existe : c'est le **transistor**. Il a trois pattes : une pour la commande, deux pour le courant commandé.",
        "Résistances, condensateurs, bobines et diodes ne savent que consommer, stocker ou aiguiller. Le transistor, lui, **commande** : on dit que c'est un composant **actif**.",
      ]),
      exemple("Le gain à atteindre", "La radio donne 0,1 V de crête ; le haut-parleur en veut 2,8.", [
        "Gain = sortie / entrée = 2,8 / 0,1.",
        "Gain = **28**.",
        "Multiplier par 10 puis par 2,8 : en décibels, 20 dB plus 9 dB environ, soit **29 dB**.",
      ]),
      calcul("Un ampli reçoit 0,2 V de crête et doit en fournir 5. Quel gain lui faut-il ?", 25, "",
        "Gain = sortie / entrée.",
        ["5 / 0,2 = **25**."]),
      piege("Un ampli ne donne pas plus que son alimentation", [
        "Le robinet ne donne jamais plus de pression que le réseau. De même, la sortie d'un ampli ne dépasse pas la tension de son alimentation.",
        "Avec une alimentation de 12 V, inutile d'espérer 20 V de crête en sortie, quel que soit le gain.",
      ]),
      radio("Le héros du niveau", [
        "Chaque module de l'ampli est construit autour d'un ou plusieurs transistors. Avant de les mettre au travail, il faut faire connaissance.",
      ]),
      fin("À quoi ressemble un transistor, et comment reconnaître ses trois pattes ?",
        "Un ampli **dose** l'énergie de son alimentation au rythme du signal ; il n'en crée pas.",
        "La pièce qui dose est le **transistor**, premier composant **actif** du parcours.",
        "Gain à atteindre : environ **28** en tension. La sortie ne dépasse jamais l'alimentation.",
      ),
    ],
  },
  {
    ref: "2.1C",
    section: 1,
    title: "Le transistor : trois pattes, deux familles",
    minutes: 8,
    goal: "Nommer les trois pattes d'un transistor, distinguer un NPN d'un PNP sur un schéma, et connaître les modèles du club.",
    ecrans: [
      rappel([
        "Le **transistor** laisse passer un grand courant selon un petit signal de commande (leçon 2.1B).",
        "Une **diode** a un sens : son symbole porte une flèche qui montre le sens du courant (niveau 1, leçon 6B).",
      ]),
      radio("Le bac du club", [
        "Dans le bac, de petites pièces noires à trois pattes, toutes semblables. Certaines portent « BC547 », d'autres « BC557 ».",
        "Les confondre, ou les brancher de travers, c'est la panne assurée.",
      ]),
      notion("Les trois pattes", [
        "La **base** (B) est la patte de commande : c'est la poignée du robinet.",
        "Le **collecteur** (C) et l'**émetteur** (E) sont les deux pattes entre lesquelles passe le courant commandé : l'arrivée et la sortie d'eau.",
      ], { schema: "bjt-symbole" }),
      notion("Deux familles : NPN et PNP", [
        "Les transistors de ce niveau existent en deux familles, miroir l'une de l'autre : le **NPN** et le **PNP**.",
        "Dans un **NPN**, le courant commandé entre par le collecteur et sort par l'émetteur.",
        "Dans un **PNP**, tout est inversé : il entre par l'émetteur et sort par le collecteur. Ce qui vaut pour l'un vaut pour l'autre en inversant tensions et courants.",
      ]),
      notion("Lire le symbole", [
        "Sur le symbole, une seule patte porte une **flèche** : c'est toujours l'**émetteur**.",
        "La flèche montre le sens du courant. Elle **sort** du transistor : NPN. Elle **entre** : PNP.",
      ]),
      qcm("Sur un symbole, la flèche entre dans le transistor. C'est :", [
        "Un NPN, et la flèche est sur le collecteur",
        "Un PNP, et la flèche est sur l'émetteur",
        "Un NPN, et la flèche est sur l'émetteur",
        "Un PNP, et la flèche est sur la base",
      ], 1, "La flèche est toujours sur l'émetteur. Elle entre : c'est un PNP."),
      notion("Les modèles du bac", [
        "Pour les petits courants : le **BC547** (NPN) et le **BC557** (PNP), en petit boîtier plastique. Ils supportent une centaine de milliampères.",
        "Pour les courants forts : le **BD139** (NPN) et le **BD140** (PNP), plus gros, avec un trou pour les visser sur un radiateur. Ils supportent environ 1,5 A.",
      ]),
      qcm("Le haut-parleur demande 0,35 A de crête. Quel transistor peut fournir ce courant ?", [
        "Un BC547",
        "Un BD139",
        "Les deux conviennent",
        "Aucun des deux",
      ], 1, "Le BC547 s'arrête vers 0,1 A. Le BD139 tient 1,5 A."),
      piege("L'ordre des pattes ne se devine pas", [
        "D'un modèle à l'autre, la base n'est pas à la même place. Un BC547 et un BD139 n'ont pas leurs pattes dans le même ordre.",
        "On lit toujours l'ordre des pattes dans la **fiche technique** du composant, le document de son fabricant.",
      ]),
      radio("Tri du bac", [
        "BC547 et BC557 pour les étages qui traitent le petit signal, BD139 et BD140 pour l'étage qui pousse le haut-parleur.",
      ]),
      fin("Comment savoir si un transistor du bac est encore bon ? Le multimètre suffit.",
        "**Base** : la commande. **Collecteur** et **émetteur** : le courant commandé.",
        "La flèche est sur l'émetteur : elle sort du **NPN**, elle entre dans le **PNP**.",
        "BC547 / BC557 pour les petits courants, BD139 / BD140 pour les forts. L'ordre des pattes se lit dans la fiche technique.",
      ),
    ],
  },
  {
    ref: "2.1D",
    section: 1,
    title: "Tester un transistor au multimètre",
    minutes: 7,
    goal: "Vérifier un transistor au multimètre, reconnaître un NPN d'un PNP et repérer un transistor détruit.",
    ecrans: [
      rappel([
        "Un transistor a une **base**, un **collecteur** et un **émetteur** ; il est **NPN** ou **PNP** (leçon 2.1C).",
        "En test de diode, le multimètre affiche environ **0,6 V** dans le sens passant et rien dans l'autre (niveau 1, leçon 6C).",
      ]),
      radio("Récupérés sur une vieille carte", [
        "Le club récupère des transistors sur de vieux appareils. Certains ont souffert. Avant de les souder dans l'ampli, on les trie.",
      ]),
      notion("Ce que voit le multimètre", [
        "Vu du multimètre, un transistor se présente comme **deux diodes** qui se rejoignent à la base : l'une vers l'émetteur, l'autre vers le collecteur.",
        "Dans un NPN, les deux diodes partent **de la base**. Dans un PNP, elles **arrivent à la base**.",
      ], { schema: "bjt-diodes" }),
      notion("Le test en trois gestes", [
        "**1.** Pointe rouge sur la base, noire sur l'émetteur puis sur le collecteur. Un NPN bon affiche deux fois **0,6 à 0,7 V**.",
        "**2.** Pointes inversées : rien, le multimètre indique un circuit ouvert.",
        "**3.** Entre collecteur et émetteur : rien, dans les deux sens.",
        "Pour un PNP, les gestes 1 et 2 sont échangés.",
      ]),
      exemple("Trier trois transistors", "Trois transistors marqués BC547 (NPN).", [
        "Le premier : 0,65 V de la base vers les deux autres pattes, rien ailleurs. **Bon.**",
        "Le deuxième : 0,02 V entre collecteur et émetteur, dans les deux sens. **En court-circuit : à jeter.**",
        "Le troisième : rien entre la base et l'émetteur, dans aucun sens. **Coupé : à jeter.**",
      ]),
      qcm("Pointe noire sur la base, le multimètre lit 0,66 V vers les deux autres pattes. Que tiens-tu ?", [
        "Un NPN en bon état",
        "Un PNP en bon état",
        "Un transistor détruit",
        "Une résistance",
      ], 1, "Les deux diodes conduisent quand la base est du côté de la pointe noire : elles arrivent à la base. C'est un PNP."),
      qcm("Entre collecteur et émetteur, le multimètre lit 0,02 V dans les deux sens. Verdict ?", [
        "Tout va bien",
        "Le transistor est en court-circuit",
        "C'est normal pour un gros transistor",
        "Le multimètre est mal réglé",
      ], 1, "Hors montage, rien ne doit passer entre collecteur et émetteur."),
      piege("Deux diodes ne font pas un transistor", [
        "L'image des deux diodes ne sert qu'au test. Souder deux vraies diodes dos à dos ne donne aucun transistor.",
        "Ce qui fait tout, c'est que la base est une couche extrêmement mince, prise entre l'émetteur et le collecteur.",
      ]),
      radio("Le bac est trié", [
        "Les transistors douteux sont partis à la poubelle. Ceux qui restent sont bons pour l'ampli.",
      ]),
      fin("Un transistor bon, branché dans un montage : que se passe-t-il entre sa base et son émetteur ?",
        "Au multimètre, un transistor se présente comme **deux diodes** réunies à la base.",
        "NPN : 0,6 à 0,7 V de la base vers les deux autres pattes. PNP : l'inverse.",
        "Entre collecteur et émetteur : rien. Une lecture proche de 0 V signale un court-circuit.",
      ),
    ],
  },
  {
    ref: "2.1E",
    section: 1,
    title: "Entre base et émetteur : 0,65 V",
    minutes: 8,
    goal: "Savoir que la base d'un transistor qui conduit se tient 0,65 V au-dessus de son émetteur, et pourquoi il faut toujours une résistance de base.",
    ecrans: [
      rappel([
        "Entre la base et l'émetteur, le multimètre voit une **diode** (leçon 2.1D).",
        "Une diode passante garde environ **0,7 V** à ses bornes ; sans résistance en série, son courant s'envole (niveau 1, leçon 6C).",
      ]),
      radio("Un transistor mort en une seconde", [
        "Un débutant du club relie la base d'un BC547 directement au 9 V « pour voir ». Une petite fumée, et le transistor est bon à jeter.",
        "Il avait oublié ce qui se cache entre la base et l'émetteur.",
      ]),
      notion("La diode d'entrée", [
        "Pour qu'un NPN conduise, il faut faire passer un petit courant de sa base vers son émetteur.",
        "Ce courant traverse une diode. Comme toute diode passante, elle garde une tension presque fixe : entre 0,6 et 0,7 V.",
        "On la note **VBE** (tension entre Base et Émetteur) et l'on retient **0,65 V** pour les calculs.",
      ], { formule: "VBE ≈ 0,65 V", sous: "quand le transistor conduit" }),
      notion("L'émetteur suit la base", [
        "Conséquence directe : quand un NPN conduit, son émetteur se tient **0,65 V plus bas** que sa base.",
        "Si la base monte, l'émetteur monte avec elle. Si elle descend, il descend. Cette phrase servira dans presque tous les modules.",
      ]),
      exemple("Lire une tension d'émetteur", "La base d'un NPN qui conduit est à 3 V.", [
        "L'émetteur est une diode plus bas.",
        "3 − 0,65 = **2,35 V**.",
      ]),
      calcul("La base d'un NPN qui conduit est à 5,2 V. À quelle tension est son émetteur ?", 4.55, "V",
        "L'émetteur est 0,65 V sous la base.",
        ["5,2 − 0,65 = **4,55 V**."]),
      notion("Toujours une résistance de base", [
        "Relier la base à une tension franche, c'est brancher une diode sans résistance : le courant n'a plus de limite.",
        "On place donc toujours une **résistance de base** entre la commande et la base. Elle se calcule comme celle d'une LED : R = (U − 0,65) / I.",
      ]),
      exemple("Une résistance de base", "Commande de 5 V, courant de base voulu : 0,1 mA.", [
        "Tension sur la résistance : 5 − 0,65 = 4,35 V.",
        "R = 4,35 / 0,000 1 = 43 500 Ω.",
        "Valeur normalisée : **43 kΩ**, ou 47 kΩ pour un courant un peu plus faible.",
      ]),
      calcul("Commande de 9 V, résistance de base de 100 kΩ. Quel courant entre dans la base ?", (9 - 0.65) / 100e3, "A",
        "I = (U − 0,65) / R.",
        ["9 − 0,65 = 8,35 V.", "8,35 / 100 000 = 0,000 083 5 A, soit **83,5 µA**."], { tol: 0.02 }),
      qcm("Sous 0,5 V entre base et émetteur, que fait un transistor ?", [
        "Il conduit à moitié",
        "Il ne conduit pas : la diode d'entrée est sous son seuil",
        "Il est détruit",
        "Il conduit à fond",
      ], 1, "Comme toute diode, celle de la base ne laisse rien passer tant que son seuil n'est pas atteint."),
      radio("La règle de l'atelier", [
        "Au club, une affiche au-dessus de l'établi : « Jamais de base sans résistance. »",
      ]),
      fin("Un petit courant entre dans la base. Que se passe-t-il alors du côté du collecteur ?",
        "Quand un transistor conduit : **VBE ≈ 0,65 V**.",
        "L'**émetteur suit la base**, 0,65 V plus bas (pour un NPN).",
        "Toujours une **résistance de base** : I = (U − 0,65) / R.",
      ),
    ],
  },
  {
    ref: "2.1F",
    section: 1,
    title: "Un petit courant en commande un grand",
    minutes: 9,
    goal: "Calculer le courant de collecteur à partir du courant de base, et comprendre pourquoi on ne compte jamais sur la valeur exacte du gain en courant.",
    ecrans: [
      rappel([
        "Un courant de base traverse la diode d'entrée du transistor, sous **VBE ≈ 0,65 V** (leçon 2.1E).",
        "Le transistor est un robinet : une petite commande, un grand débit (leçon 2.1B).",
      ]),
      radio("Le robinet s'ouvre", [
        "Le courant de base est la main sur la poignée. Reste à savoir de combien le robinet s'ouvre pour un geste donné.",
      ]),
      notion("Le mot exact : le gain en courant", [
        "Quand un petit courant entre dans la base, le transistor laisse passer du collecteur vers l'émetteur un courant bien plus grand, pris sur l'alimentation.",
        "Le rapport entre les deux s'appelle le **gain en courant**, noté **β** (la lettre grecque bêta).",
        "**IC = β × IB**, où IC est le courant de collecteur et IB le courant de base. Pour un petit transistor, β vaut entre **100 et 500**.",
      ], { formule: "IC = β × IB", sous: "IC : courant de collecteur · IB : courant de base" }),
      exemple("Du courant de base au courant de collecteur", "Un BC547 de β = 200 reçoit 50 µA dans sa base.", [
        "IC = β × IB = 200 × 0,000 05.",
        "IC = 0,01 A, soit **10 mA**.",
      ]),
      calcul("Un BC547 de β = 250 reçoit 40 µA de courant de base. Quel courant de collecteur ?", 0.01, "A",
        "IC = β × IB.",
        ["250 × 0,000 04 = 0,01 A, soit **10 mA**."]),
      notion("Le courant d'émetteur", [
        "Tout ce qui entre dans le transistor en ressort par l'émetteur (loi des nœuds) : **IE = IC + IB**.",
        "Comme IB est cent fois plus petit que IC, on écrit le plus souvent **IE ≈ IC**.",
      ]),
      labo("Le robinet à courant", "bjt-regimes", "Monte doucement le courant de base et regarde le courant de collecteur suivre, β fois plus grand.", {
        but: "actif",
        texte: ["Amène le courant de collecteur entre 4 et 8 mA.", "Vérifie que IC vaut bien β fois IB."],
      }),
      notion("β n'est pas fiable", [
        "Deux BC547 du même sachet peuvent avoir β = 180 pour l'un et β = 420 pour l'autre. Et β change encore avec la température.",
        "Un montage qui exige « β = 300 exactement » fonctionnera avec un transistor et pas avec son voisin.",
        "La règle du niveau : un bon montage fonctionne **quel que soit β**, pourvu qu'il soit assez grand. Les modules à venir montrent comment.",
      ]),
      calcul("On mesure IC = 4 mA pour IB = 16 µA. Que vaut β pour ce transistor ?", 250, "",
        "β = IC / IB.",
        ["0,004 / 0,000 016 = **250**."]),
      qcm("Pourquoi ne pas concevoir un montage qui a besoin de β = 300 exactement ?", [
        "Parce que β change d'un transistor à l'autre et avec la température",
        "Parce que β vaut toujours 100",
        "Parce que β n'existe que pour les PNP",
        "Parce que IC ne dépend pas de IB",
      ], 0, "β varie du simple au triple dans un même sachet. On lui demande seulement d'être « assez grand »."),
      radio("Dans l'ampli", [
        "Avec un β de 200, 1,75 mA de courant de base suffisent à commander les 0,35 A du haut-parleur. Le robinet fait bien son travail.",
      ]),
      fin("Et si l'on ouvre la poignée plus que ce que le tuyau peut débiter ?",
        "**IC = β × IB** : β est le **gain en courant**, entre 100 et 500.",
        "**IE = IC + IB ≈ IC**.",
        "β varie beaucoup : un bon montage ne dépend pas de sa valeur exacte.",
      ),
    ],
  },
  {
    ref: "2.1G",
    section: 1,
    title: "Bloqué, actif, saturé",
    minutes: 9,
    goal: "Reconnaître au voltmètre les trois états d'un transistor, et savoir lequel chauffe.",
    ecrans: [
      rappel([
        "**IC = β × IB** : le courant de collecteur suit le courant de base (leçon 2.1F).",
        "Une pièce traversée par un courant I sous une tension U dissipe **P = U × I** (niveau 1, leçon 2D).",
      ]),
      radio("Deux façons d'employer un transistor", [
        "Dans l'ampli, certains transistors servent d'interrupteurs : ouverts ou fermés. D'autres dosent finement le courant, au rythme du son.",
        "Ce sont trois états du même composant.",
      ]),
      notion("Les trois états", [
        "**Bloqué** : pas de courant de base, donc pas de courant de collecteur. Le robinet est fermé ; toute la tension de l'alimentation se retrouve entre collecteur et émetteur.",
        "**Actif** : IC = β × IB. Le robinet est entrouvert et dose le courant. C'est l'état des étages qui amplifient le son.",
        "**Saturé** : on donne plus de courant de base qu'il n'en faut. Le robinet est grand ouvert, et c'est le reste du montage qui limite le courant. Entre collecteur et émetteur, il ne reste qu'environ **0,1 V**.",
      ]),
      notion("Le mot exact : VCE", [
        "La tension entre le collecteur et l'émetteur se note **VCE**. C'est elle qui trahit l'état du transistor.",
        "VCE proche de l'alimentation : **bloqué**. VCE de quelques volts : **actif**. VCE proche de 0,1 V : **saturé**.",
      ]),
      labo("Les trois états", "bjt-regimes", "Fais passer le transistor par les trois états, en finissant **saturé**.", {
        but: "sature",
        texte: ["Le collecteur alimente une résistance de 1 kΩ sur 12 V.", "Regarde VCE s'effondrer quand le courant de base devient surabondant."],
      }),
      exemple("Diagnostic au voltmètre", "Trois transistors d'un même montage alimenté en 12 V.", [
        "VBE = 0,05 V, VCE = 11,9 V : pas de courant de base, toute la tension sur le transistor. **Bloqué.**",
        "VBE = 0,64 V, VCE = 5,8 V : la diode d'entrée conduit, il reste quelques volts. **Actif.**",
        "VBE = 0,76 V, VCE = 0,09 V : presque plus rien entre collecteur et émetteur. **Saturé.**",
      ]),
      qcm("VBE = 0,68 V et VCE = 0,12 V. Dans quel état est ce transistor ?", [
        "Bloqué",
        "Actif",
        "Saturé",
        "Détruit",
      ], 2, "La base conduit et VCE est minuscule : le robinet est grand ouvert."),
      notion("Lequel chauffe ?", [
        "Un transistor dissipe **P = VCE × IC**.",
        "Bloqué : IC est nul, donc rien. Saturé : VCE est minuscule, donc presque rien. **Actif** : VCE et IC sont tous deux notables, le transistor chauffe.",
      ], { formule: "P = VCE × IC" }),
      exemple("Comparer deux états", "Le même transistor, actif puis saturé.", [
        "Actif, VCE = 6 V et IC = 6 mA : P = 6 × 0,006 = **36 mW**.",
        "Saturé, VCE = 0,1 V et IC = 12 mA : P = 0,1 × 0,012 = **1,2 mW**.",
        "Deux fois plus de courant, et trente fois moins de chaleur.",
      ]),
      calcul("Un transistor en état actif a VCE = 5 V et IC = 200 mA. Quelle puissance dissipe-t-il ?", 1, "W",
        "P = VCE × IC.",
        ["5 × 0,2 = **1 W** : il lui faut un radiateur."]),
      radio("Module « Plan de l'ampli »", [
        "Les transistors qui commutent (la sourdine, le relais du haut-parleur) travaillent bloqués ou saturés : ils chauffent peu.",
        "Ceux qui traitent le son restent actifs en permanence. S'ils se bloquent ou saturent au milieu d'un signal, le son est déformé.",
        "Tu connais le plan de l'ampli et son composant principal. Le premier module peut commencer.",
      ], { schema: "ampli-plan" }),
      fin("La section 2 emploie le transistor de la façon la plus simple : en interrupteur.",
        "**Bloqué** : IC nul, VCE proche de l'alimentation.",
        "**Actif** : IC = β × IB, VCE de quelques volts. C'est l'état qui amplifie, et celui qui chauffe.",
        "**Saturé** : VCE ≈ 0,1 V, le montage limite le courant.",
      ),
    ],
  },
];
