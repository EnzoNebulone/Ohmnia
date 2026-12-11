/** Section 7 · Le push-pull : l'étage de sortie qui fait bouger le haut-parleur. */
import { type Lecon, calcul, exemple, fin, labo, notion, piege, qcm, radio, rappel } from "../types";

export const SORTIE_2: Lecon[] = [
  {
    ref: "2.7A",
    section: 7,
    title: "Le gaspillage du suiveur seul",
    minutes: 8,
    goal: "Chiffrer ce que coûte un suiveur simple branché sur un haut-parleur.",
    ecrans: [
      rappel([
        "Un suiveur NPN pousse ; vers le bas, c'est sa résistance d'émetteur qui tire, grâce au **courant de repos** (leçon 2.3I).",
        "Puissance : **P = U × I** (niveau 1, leçon 2D).",
      ]),
      radio("Le signal a la bonne taille, pas la force", [
        "À la sortie du préampli, le signal fait 2 V crête. Mais le préampli ne sait fournir qu'un milliampère. Le haut-parleur de 8 Ω en réclame **0,35 A** crête.",
        "Il faut un dernier étage, qui donne du courant. Le suiveur sait faire cela. Voyons ce qu'il en coûterait.",
      ]),
      notion("Un courant de repos aussi grand que la crête", [
        "Pour tirer 0,35 A vers le bas, un suiveur doit avoir **0,35 A de courant de repos**.",
        "Ce courant passe **en permanence**, même pendant les silences. Il traverse le transistor et la résistance d'émetteur, et tout finit en chaleur.",
      ]),
      exemple("Un petit suiveur", "Suiveur sur 12 V, courant de repos de 0,1 A.", [
        "P = 12 × 0,1 = **1,2 W**.",
        "1,2 W pris à l'alimentation en permanence, musique ou pas.",
      ]),
      calcul("Sur 12 V, combien de watts un courant de repos de 0,35 A prend-il à l'alimentation ?", 4.2, "W",
        "P = U × I.",
        ["P = 12 × 0,35 = **4,2 W**, en permanence."]),
      notion("Le mot exact : le rendement", [
        "Le **rendement** d'un ampli est la part de la puissance prise à l'alimentation qui arrive vraiment au haut-parleur.",
        "**Rendement = puissance utile / puissance prise à l'alimentation**. On le donne en pour cent.",
      ], { formule: "rendement = P utile / P prise" }),
      calcul("Le haut-parleur reçoit 0,5 W, pour 4,2 W pris à l'alimentation. Quel est le rendement ?", 100 * 0.5 / 4.2, "%",
        "0,5 / 4,2, puis multiplie par 100.",
        ["0,5 / 4,2 ≈ 0,12.", "Rendement ≈ **12 %** : 88 % de l'énergie part en chaleur."], { tol: 0.04 }),
      qcm("Où part l'essentiel de ces 4,2 W ?", [
        "En chaleur, dans le transistor et la résistance d'émetteur",
        "Dans le haut-parleur",
        "Dans le condensateur de sortie",
        "Dans la radio",
      ], 0, "Le courant de repos les traverse en permanence."),
      radio("Dans l'ampli", [
        "Sur pile, 12 % de rendement est inacceptable. Et il faudrait un gros radiateur. Le club cherche une autre idée.",
      ]),
      fin("Et si un second transistor remplaçait la résistance qui tire ?",
        "Un suiveur seul doit garder un courant de repos égal au courant crête.",
        "Ici : **4,2 W** pris en permanence pour 0,5 W de son.",
        "**Rendement** = puissance utile / puissance prise : 12 %.",
      ),
    ],
  },
  {
    ref: "2.7B",
    section: 7,
    title: "Un qui pousse, un qui tire",
    minutes: 8,
    goal: "Reconnaître un étage de sortie à deux transistors complémentaires et dire lequel travaille à chaque moment.",
    ecrans: [
      rappel([
        "Le **PNP** est le miroir du NPN : il conduit quand sa base est 0,65 V **sous** son émetteur (leçon 2.2G).",
        "Un suiveur NPN sait pousser, pas tirer (leçon 2.3I).",
      ]),
      radio("Se partager le travail", [
        "Le NPN sait pousser du courant dans le haut-parleur. Le PNP, son miroir, sait en tirer. Il suffit de les associer.",
      ]),
      notion("Le montage", [
        "Un **NPN** en haut, collecteur au +. Un **PNP** en bas, collecteur à la masse.",
        "Leurs **émetteurs** sont reliés : c'est la sortie. Leurs **bases** sont reliées : c'est l'entrée.",
        "Chacun est un suiveur. Deux transistors ainsi faits pour travailler ensemble, un NPN et un PNP, sont dits **complémentaires**.",
      ], { schema: "bjt-pushpull-simple" }),
      notion("Chacun son tour", [
        "Quand le signal **monte**, le NPN suit : il **pousse** du courant vers le haut-parleur. Le PNP est bloqué.",
        "Quand le signal **descend**, le PNP suit : il **tire** le courant. Le NPN est bloqué.",
        "Sans signal, aucun des deux ne conduit : **pas de courant de repos**, pas de chaleur perdue.",
      ]),
      notion("Le mot exact : le push-pull", [
        "Ce montage s'appelle un **push-pull**, de l'anglais « pousser-tirer ».",
        "C'est comme une scie à deux poignées : un bûcheron pousse, l'autre tire, chacun la moitié du temps.",
      ]),
      qcm("Dans un push-pull, quel transistor conduit quand le signal descend sous son niveau de repos ?", [
        "Le PNP : il tire le courant",
        "Le NPN : il pousse le courant",
        "Les deux à la fois",
        "Aucun",
      ], 0, "Le PNP conduit quand sa base passe sous son émetteur."),
      qcm("Sans aucun signal, que consomme un push-pull dont les bases sont simplement reliées ?", [
        "Rien : les deux transistors sont bloqués",
        "0,35 A en permanence",
        "La moitié du courant crête",
        "Tout le courant de l'alimentation",
      ], 0, "C'est tout l'intérêt par rapport au suiveur seul."),
      radio("Dans l'ampli", [
        "Deux transistors, plus de courant de repos : le rendement fait un bond. Le club monte l'étage, branche le haut-parleur… et le son est rauque, surtout à faible volume.",
      ]),
      fin("D'où vient ce son rauque ?",
        "**Push-pull** : un NPN qui pousse, un PNP qui tire, émetteurs reliés à la sortie.",
        "Deux transistors **complémentaires**, chacun actif la moitié du temps.",
        "Au repos, aucun courant perdu.",
      ),
    ],
  },
  {
    ref: "2.7C",
    section: 7,
    title: "La zone morte",
    minutes: 8,
    goal: "Expliquer la distorsion de croisement d'un push-pull dont les bases sont reliées, et chiffrer ce qu'elle retire au signal.",
    ecrans: [
      rappel([
        "Un transistor ne conduit que si sa base est à 0,65 V de son émetteur (leçon 2.1E).",
        "Push-pull : le NPN travaille quand le signal monte, le PNP quand il descend (leçon 2.7B).",
      ]),
      radio("Un son rauque à faible volume", [
        "À fort volume, le push-pull sonne à peu près bien. À faible volume, le son est haché, presque inaudible.",
      ]),
      notion("Ni l'un ni l'autre", [
        "Pour que le NPN conduise, le signal doit dépasser la sortie de **0,65 V**. Pour le PNP, il doit passer **0,65 V en dessous**.",
        "Entre les deux, sur une bande de 1,3 V de large, **aucun transistor ne conduit**. La sortie ne bouge pas.",
        "Chaque fois que le signal traverse son niveau de repos, il y a un trou. On l'appelle la **zone morte**.",
      ]),
      notion("Le mot exact : la distorsion de croisement", [
        "La déformation qui en résulte s'appelle la **distorsion de croisement** : elle se produit au moment où les deux transistors se passent le relais.",
        "Elle retire 0,65 V à chaque crête : **sortie crête = entrée crête − 0,65 V**.",
      ], { formule: "sortie crête = entrée crête − 0,65" }),
      exemple("Un signal fort", "Signal de 3 V crête.", [
        "Sortie crête = 3 − 0,65 = **2,35 V**.",
        "Il reste près de 80 % du signal : la marche se voit, mais le son passe.",
      ]),
      calcul("Un signal de 1 V crête attaque un push-pull aux bases reliées. Quelle crête reste-t-il en sortie ?", 0.35, "V",
        "Sortie crête = entrée crête − 0,65.",
        ["1 − 0,65 = **0,35 V** : il ne reste qu'un tiers du signal, très déformé."]),
      labo("Voir la zone morte", "pushpull", "Garde les bases reliées et baisse le signal sous **0,8 V crête** : regarde ce qu'il reste en sortie.", {
        but: "croisement",
        texte: ["Le trait pointillé est l'entrée, le trait plein la sortie.", "Sous 0,65 V crête, la sortie disparaît complètement."],
      }),
      qcm("Pourquoi la distorsion de croisement s'entend-elle surtout à faible volume ?", [
        "La zone morte pèse plus lourd sur un petit signal",
        "Le haut-parleur est moins sensible",
        "Les transistors refroidissent",
        "Le condensateur de sortie se vide",
      ], 0, "0,65 V retirés à 1 V, c'est énorme. Retirés à 4 V, c'est une petite marche."),
      radio("Dans l'ampli", [
        "La radio est souvent écoutée doucement : cette zone morte n'est pas acceptable. Il faut la refermer.",
      ]),
      fin("Comment faire disparaître la zone morte ?",
        "Bases reliées : une **zone morte** de 0,65 V de chaque côté.",
        "**Distorsion de croisement** : le signal est troué à chaque passage par son niveau de repos.",
        "Sortie crête = entrée crête − 0,65 V.",
      ),
    ],
  },
  {
    ref: "2.7D",
    section: 7,
    title: "Deux diodes entre les bases",
    minutes: 8,
    goal: "Supprimer la zone morte d'un push-pull en écartant ses deux bases d'environ 1,3 V.",
    ecrans: [
      rappel([
        "La zone morte vient des 0,65 V qu'il faut à chaque transistor pour conduire (leçon 2.7C).",
        "Une diode qui conduit garde environ 0,65 V (leçon 2.4D).",
      ]),
      radio("Préparer les deux transistors", [
        "Si chaque transistor avait déjà ses 0,65 V au repos, il serait prêt à conduire au moindre signal. Il n'y aurait plus de trou.",
      ]),
      notion("Écarter les bases", [
        "Au lieu de relier les deux bases, on place entre elles **deux diodes en série**, parcourues par un petit courant.",
        "La base du NPN se retrouve 0,65 V **au-dessus** de la sortie, celle du PNP 0,65 V **au-dessous**.",
        "Chaque transistor est juste au bord de la conduction. Le relais se fait sans trou.",
      ], { schema: "bjt-pushpull" }),
      notion("Un petit courant de repos", [
        "Au bord de la conduction, les deux transistors laissent passer un petit courant, du + vers la masse, même sans signal : quelques dizaines de milliampères.",
        "C'est le **courant de repos** du push-pull. Il coûte un peu de rendement, mais bien moins que les 0,35 A du suiveur seul.",
      ]),
      exemple("Ce que coûte le repos", "Courant de repos de 30 mA sur 12 V.", [
        "P = 12 × 0,03 = **0,36 W**.",
        "Contre 4,2 W pour le suiveur seul : plus de dix fois moins.",
      ]),
      calcul("Un push-pull sur 12 V a un courant de repos de 50 mA. Quelle puissance prend-il sans signal ?", 0.6, "W",
        "P = U × I.",
        ["P = 12 × 0,05 = **0,6 W**."]),
      labo("Refermer la zone morte", "pushpull", "Compare la sortie avec les bases reliées, avec une diode, puis avec deux. Trouve le montage qui supprime la marche.", {
        but: "propre",
        texte: ["Regarde la largeur de la zone morte dans chaque cas.", "Essaie avec un petit signal : c'est là que la différence s'entend."],
      }),
      qcm("Pourquoi faut-il deux diodes, et non une seule ?", [
        "Il y a deux jonctions à compenser : celle du NPN et celle du PNP",
        "Une diode chauffe trop",
        "Pour doubler le gain",
        "Pour protéger le haut-parleur",
      ], 0, "Chaque transistor a besoin de ses 0,65 V."),
      radio("Dans l'ampli", [
        "Avec deux diodes, le son est propre même à faible volume. Mais le courant de repos dépend beaucoup de ces diodes : le club voudrait pouvoir le régler.",
      ]),
      fin("Peut-on régler précisément l'écart entre les bases ?",
        "Environ **1,3 V** entre les bases : la zone morte disparaît.",
        "Deux diodes en série font l'affaire.",
        "Un petit **courant de repos** traverse alors les deux transistors.",
      ),
    ],
  },
  {
    ref: "2.7E",
    section: 7,
    title: "Un écart réglable",
    minutes: 7,
    goal: "Calculer la tension fournie par un multiplicateur de VBE et comprendre son intérêt pour régler le courant de repos.",
    ecrans: [
      rappel([
        "Il faut environ 1,3 V entre les bases du push-pull (leçon 2.7D).",
        "Pont diviseur : Us = Ue × R2 / (R1 + R2) (niveau 1, leçon 2I).",
      ]),
      radio("Trop ou trop peu", [
        "Deux diodes donnent à peu près 1,3 V. Selon les pièces, le courant de repos vaut 5 mA ou 80 mA. Impossible de le régler.",
      ]),
      notion("Un transistor qui fabrique sa tension", [
        "On remplace les deux diodes par **un transistor et deux résistances**. R1 va du collecteur à la base, R2 de la base à l'émetteur.",
        "Le transistor conduit juste assez pour garder 0,65 V sur R2. Le pont diviseur impose alors, entre collecteur et émetteur, une tension plus grande : **V = VBE × (1 + R1 / R2)**.",
        "Ce montage s'appelle un **multiplicateur de VBE**.",
      ], { schema: "bjt-vbe-mult", formule: "V = VBE × (1 + R1 / R2)" }),
      exemple("Deux résistances égales", "VBE = 0,65 V, R1 = R2 = 1 kΩ.", [
        "V = 0,65 × (1 + 1) = **1,3 V**.",
        "Exactement ce que donnaient deux diodes.",
      ]),
      calcul("VBE = 0,65 V, R1 = 1,2 kΩ, R2 = 1 kΩ. Quelle tension entre les bases ?", 1.43, "V",
        "V = 0,65 × (1 + 1,2).",
        ["1 + 1,2 / 1 = 2,2.", "V = 0,65 × 2,2 = **1,43 V**."], { tol: 0.02 }),
      notion("L'intérêt : un réglage", [
        "En remplaçant R1 par une résistance réglable, on ajuste la tension au centième de volt près.",
        "On règle ainsi le courant de repos une fois pour toutes, à la mise au point, en le mesurant.",
      ]),
      qcm("Que fait-on pour augmenter un peu le courant de repos avec un multiplicateur de VBE ?", [
        "On augmente R1 : la tension entre les bases monte",
        "On diminue R1",
        "On retire R2",
        "On baisse l'alimentation",
      ], 0, "V = VBE × (1 + R1 / R2) : plus R1 est grande, plus les bases sont écartées."),
      radio("Dans l'ampli", [
        "Un petit transistor et une résistance réglable remplaceront les deux diodes. Il reste à s'assurer que ce réglage tient quand l'ampli chauffe.",
      ]),
      fin("Que devient le courant de repos quand les transistors chauffent ?",
        "**Multiplicateur de VBE** : un transistor, R1 du collecteur à la base, R2 de la base à l'émetteur.",
        "**V = VBE × (1 + R1 / R2)**.",
        "Une résistance réglable permet d'ajuster le courant de repos.",
      ),
    ],
  },
  {
    ref: "2.7F",
    section: 7,
    title: "Un ampli qui s'emballe",
    minutes: 9,
    goal: "Expliquer l'emballement thermique d'un étage de sortie et les deux protections qui l'empêchent.",
    ecrans: [
      rappel([
        "VBE baisse de **2 mV par degré** : à tension de base fixe, le courant monte quand le transistor chauffe (leçon 2.4E).",
        "Une résistance d'émetteur limite cette dérive (leçon 2.4E).",
      ]),
      radio("Un transistor brûlant, sans musique", [
        "L'ampli tourne depuis une heure, à volume moyen. On coupe la musique : les transistors de sortie continuent de chauffer, de plus en plus. L'un d'eux finit par rendre l'âme.",
      ]),
      notion("Un cercle vicieux", [
        "Les transistors de sortie chauffent en travaillant. Leur VBE baisse.",
        "L'écart entre les bases, lui, est resté le même. Les transistors conduisent donc **plus** : le courant de repos monte.",
        "Plus de courant, plus de chaleur. Plus de chaleur, plus de courant. Rien n'arrête la course.",
      ], { schema: "bjt-temp" }),
      notion("Le mot exact : l'emballement thermique", [
        "Ce cercle vicieux s'appelle l'**emballement thermique**. Il peut détruire un étage de sortie en quelques minutes.",
        "Deux protections, que l'on cumule toujours.",
      ]),
      notion("Protection 1 : une résistance sous chaque émetteur", [
        "On place une toute petite résistance, **0,22 à 1 Ω**, entre chaque émetteur et la sortie.",
        "Si le courant de repos monte, la tension sur ces résistances monte, ce qui réduit d'autant la tension laissée aux transistors. Le courant est freiné.",
        "Elles permettent aussi de mesurer le courant de repos : **I = tension mesurée / résistance**.",
      ]),
      exemple("Mesurer le courant de repos", "Deux résistances de 0,47 Ω en série entre les deux émetteurs. On mesure 28 mV aux bornes de l'ensemble.", [
        "Résistance totale : 2 × 0,47 = 0,94 Ω.",
        "I = 0,028 / 0,94 ≈ **30 mA**.",
      ]),
      calcul("Mêmes résistances (0,94 Ω en tout). On mesure 47 mV. Quel est le courant de repos ?", 0.05, "A",
        "I = 0,047 / 0,94.",
        ["I = 0,047 / 0,94 = 0,05 A, soit **50 mA**."], { tol: 0.03 }),
      notion("Protection 2 : une polarisation qui chauffe avec eux", [
        "On fixe le multiplicateur de VBE (ou les diodes) **sur le radiateur** des transistors de sortie.",
        "Quand ils chauffent, lui aussi : sa tension baisse, l'écart entre les bases se resserre, et le courant de repos reste sage.",
      ]),
      qcm("Les diodes qui écartent les bases sont montées loin du radiateur. Quel est le risque ?", [
        "L'emballement thermique : l'écart ne baisse pas quand les transistors chauffent",
        "Aucun",
        "Une zone morte à chaud",
        "Un ronflement à froid",
      ], 0, "La polarisation doit suivre la température des transistors de sortie."),
      radio("Dans l'ampli", [
        "Deux résistances de 0,47 Ω, et le multiplicateur de VBE vissé sur le radiateur : l'ampli peut chauffer sans s'emballer.",
      ]),
      fin("Les transistors de sortie demandent beaucoup de courant de base. Qui le leur fournit ?",
        "**Emballement thermique** : chaleur, courant de repos en hausse, encore plus de chaleur.",
        "Une petite résistance (0,22 à 1 Ω) sous chaque émetteur freine le courant.",
        "La polarisation se fixe sur le radiateur, pour chauffer avec les transistors.",
      ),
    ],
  },
  {
    ref: "2.7G",
    section: 7,
    title: "Deux transistors en cascade",
    minutes: 7,
    goal: "Calculer le gain en courant d'un montage Darlington et connaître ce qu'il coûte en tension.",
    ecrans: [
      rappel([
        "**IB = IC / β** : la base demande β fois moins que le collecteur (leçon 2.1F).",
        "Le préampli travaille avec un courant de repos d'environ 1 mA (leçon 2.5I).",
      ]),
      radio("Une base trop gourmande", [
        "Un transistor de puissance comme le BD139 a un β modeste, souvent 50. Pour 0,35 A dans le haut-parleur, sa base réclame 7 mA. Le préampli n'en a qu'un.",
      ]),
      notion("Le premier nourrit le second", [
        "On place un petit transistor devant le gros : son **émetteur** est relié à la **base** du gros, et les deux collecteurs sont réunis.",
        "Le courant d'émetteur du premier devient le courant de base du second. Les deux gains **se multiplient** : **β = β1 × β2**.",
        "Ce montage s'appelle un **Darlington**, du nom de son inventeur.",
      ], { schema: "bjt-darlington", formule: "β = β1 × β2" }),
      exemple("Un Darlington de 5 000", "β1 = 100 pour le petit, β2 = 50 pour le gros. Sortie : 0,35 A.", [
        "β = 100 × 50 = 5 000.",
        "IB = 0,35 / 5 000 = 0,000 07 A.",
        "La base ne demande plus que **70 µA**.",
      ]),
      calcul("β1 = 200 et β2 = 40. Quel courant de base faut-il pour 0,4 A en sortie ?", 0.00005, "A",
        "β = β1 × β2 ; IB = IC / β.",
        ["β = 200 × 40 = 8 000.", "IB = 0,4 / 8 000 = 0,000 05 A, soit **50 µA**."]),
      piege("Le prix du Darlington", [
        "Il y a deux jonctions en série entre la base et l'émetteur : il faut **1,3 V** au lieu de 0,65 V pour le faire conduire.",
        "Et il ne sature pas franchement : il garde environ 0,8 V entre collecteur et émetteur.",
        "Sur une alimentation de 12 V, ce sont des volts en moins pour le haut-parleur.",
      ]),
      qcm("Un Darlington est fait de β1 = 100 et β2 = 30. Quel est son gain en courant ?", [
        "3 000",
        "130",
        "70",
        "3,3",
      ], 0, "Les gains se multiplient."),
      radio("Dans l'ampli", [
        "Pour ses 0,35 A, l'ampli du club se contentera de BD139 et BD140 simples, commandés par un étage qui sait fournir quelques milliampères. Le Darlington servira aux amplis plus puissants.",
      ]),
      fin("Reste une question avant d'assembler : combien les transistors de sortie chauffent-ils ?",
        "**Darlington** : l'émetteur du premier nourrit la base du second.",
        "**β = β1 × β2**.",
        "Prix : 1,3 V entre base et émetteur, et une saturation moins franche.",
      ),
    ],
  },
  {
    ref: "2.7H",
    section: 7,
    title: "Combien ça chauffe",
    minutes: 8,
    goal: "Estimer la puissance dissipée par chaque transistor d'un push-pull et choisir un transistor qui la supporte.",
    ecrans: [
      rappel([
        "Un transistor dissipe **P = VCE × IC** : il chauffe surtout quand il a à la fois de la tension et du courant (leçon 2.1G).",
        "Un **radiateur** évacue la chaleur d'un composant (niveau 1, leçon 6H).",
      ]),
      radio("Choisir les transistors de sortie", [
        "Un BC547 coûte trois fois rien, mais supporte-t-il le travail ? Il faut savoir combien de watts chaque transistor de sortie devra évacuer.",
      ]),
      notion("Le pire n'est pas à plein volume", [
        "À plein volume, le transistor laisse passer beaucoup de courant, mais il garde peu de tension : il chauffe modérément.",
        "À très faible volume, il garde beaucoup de tension, mais peu de courant : il chauffe peu.",
        "Le pire est **entre les deux**, vers les deux tiers du volume maximal.",
      ]),
      notion("La formule du pire cas", [
        "Sur une alimentation unique Ualim et un haut-parleur de résistance R, chaque transistor dissipe au pire environ :",
        "**P = (Ualim / 2)² / (9,87 × R)**.",
        "Le 9,87 vient de la forme en vague du signal : on l'admet ici.",
      ], { formule: "P = (Ualim / 2)² / (9,87 × R)" }),
      exemple("Un ampli sur 24 V", "Ualim = 24 V, haut-parleur de 8 Ω.", [
        "Ualim / 2 = 12 V ; 12² = 144.",
        "P = 144 / (9,87 × 8) = 144 / 79.",
        "P ≈ **1,8 W** par transistor.",
      ]),
      calcul("Ampli du club : Ualim = 12 V, haut-parleur de 8 Ω. Quelle dissipation au pire, par transistor ?", 36 / (9.87 * 8), "W",
        "(12 / 2)² / (9,87 × 8).",
        ["6² = 36.", "P = 36 / 79 ≈ **0,46 W** par transistor."], { tol: 0.04 }),
      notion("Choisir le boîtier", [
        "Un **BC547** supporte 0,5 W au grand maximum : à 0,46 W, il serait à la limite en permanence.",
        "Un **BD139** (NPN) et son complémentaire le **BD140** (PNP) supportent environ 1 W sans radiateur, et bien plus avec.",
      ]),
      qcm("Pour 0,46 W par transistor, que monte-t-on ?", [
        "Des BD139 et BD140, avec un petit radiateur par sécurité",
        "Des BC547 sans radiateur",
        "Un seul transistor",
        "Des transistors de 100 W",
      ], 0, "Le BC547 serait à sa limite ; le BD139 et le BD140 sont à l'aise."),
      radio("Dans l'ampli", [
        "BD139 et BD140, un petit radiateur commun, et le multiplicateur de VBE vissé dessus. Toutes les pièces de l'étage de sortie sont choisies.",
      ]),
      fin("Il reste à assembler l'étage et à calculer la puissance qu'il peut donner.",
        "Un push-pull chauffe le plus à volume moyen.",
        "**P = (Ualim / 2)² / (9,87 × R)** par transistor : 0,46 W ici.",
        "BD139 et BD140, avec un petit radiateur.",
      ),
    ],
  },
  {
    ref: "2.7I",
    section: 7,
    title: "Projet : l'étage de sortie de l'ampli",
    minutes: 10,
    goal: "Assembler l'étage de sortie sur une alimentation unique et calculer la puissance qu'il donne au haut-parleur.",
    ecrans: [
      rappel([
        "Sur une alimentation unique, on place la sortie au repos **au milieu** de l'alimentation (leçon 2.3F).",
        "Un condensateur de liaison bloque le continu : **C = 1 / (6,28 × fc × R)** (leçon 2.3H).",
        "Valeur efficace d'une sinusoïde : 0,707 × crête (niveau 1, leçon 4E).",
      ]),
      radio("Le module « Étage de sortie »", [
        "Un push-pull BD139 et BD140, écarté par un multiplicateur de VBE vissé au radiateur, avec deux résistances d'émetteur de 0,47 Ω.",
      ], { schema: "bjt-sortie" }),
      notion("Le point milieu et le condensateur de sortie", [
        "L'ampli n'a qu'une alimentation de 12 V. Au repos, la sortie du push-pull se tient à **6 V** : c'est le **point milieu**.",
        "Un haut-parleur ne supporte pas 6 V en continu. On place donc un **gros condensateur** entre la sortie et le haut-parleur : il laisse passer la musique et bloque les 6 V.",
      ]),
      exemple("Un haut-parleur de 4 Ω", "Coupure voulue à 30 Hz, haut-parleur de 4 Ω.", [
        "C = 1 / (6,28 × 30 × 4) = 1 / 754.",
        "C ≈ 0,001 33 F, soit **1 330 µF** : on monte 2 200 µF.",
      ]),
      calcul("Ampli du club : haut-parleur de 8 Ω, coupure à 30 Hz. Quel condensateur de sortie ?", 1 / (6.28 * 30 * 8), "F",
        "C = 1 / (6,28 × 30 × 8).",
        ["6,28 × 30 × 8 ≈ 1 507.", "C ≈ 0,000 66 F, soit **660 µF** : on monte 1 000 µF."], { tol: 0.04 }),
      notion("Jusqu'où la sortie peut bouger", [
        "Partant de 6 V, la sortie ne peut pas atteindre 12 V ni 0 V : les transistors et leurs résistances gardent environ **1,5 V** de chaque côté.",
        "Il reste **6 − 1,5 = 4,5 V crête** dans chaque sens.",
        "La puissance dans le haut-parleur se calcule avec la valeur efficace : cela revient à **P = Ucrête² / (2 × R)**.",
      ], { formule: "P = Ucrête² / (2 × R)" }),
      calcul("Quelle puissance maximale avec 4,5 V crête dans 8 Ω ?", 4.5 ** 2 / 16, "W",
        "P = 4,5² / (2 × 8).",
        ["4,5² = 20,25.", "P = 20,25 / 16 ≈ **1,27 W** : plus du double des 0,5 W demandés."], { tol: 0.03 }),
      qcm("Au repos, la sortie est à 9 V au lieu de 6 V. Quelle est la conséquence ?", [
        "Le haut des ondes écrête bien plus tôt : il ne reste que 1,5 V de marge de ce côté",
        "Aucune, le condensateur bloque le continu",
        "Le haut-parleur reçoit 9 V en continu",
        "Le gain double",
      ], 0, "Un point milieu décentré mange la marge d'un côté : la puissance sans écrêter chute."),
      radio("Module « Étage de sortie » terminé", [
        "BD139 et BD140, 2 × 0,47 Ω, 1 000 µF vers le haut-parleur : l'étage donne plus d'un watt, sans zone morte et sans s'emballer.",
        "Toutes les pièces de l'ampli existent. Il reste à les réunir en un seul montage qui se surveille lui-même.",
      ]),
      fin("La section 8 relie la sortie à l'entrée : l'ampli va se corriger tout seul.",
        "Sortie au **point milieu** (6 V sur 12 V), haut-parleur derrière **1 000 µF**.",
        "4,5 V crête possibles : **P = Ucrête² / (2 × R)** ≈ 1,3 W dans 8 Ω.",
        "Un point milieu décentré fait écrêter d'un seul côté.",
      ),
    ],
  },
];
