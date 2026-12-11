/** Section 10 · Contrôler et dépanner l'ampli. */
import { type Lecon, calcul, exemple, fin, notion, piege, qcm, radio, rappel } from "../types";

export const CONTROLE_2: Lecon[] = [
  {
    ref: "2.10A",
    section: 10,
    title: "Avant d'écouter : les tensions de repos",
    minutes: 8,
    goal: "Préparer un carnet des tensions attendues au repos, puis comparer les mesures à ce carnet.",
    ecrans: [
      rappel([
        "Le **point de repos** est l'état d'un étage sans signal (leçon 2.3F).",
        "Collecteur d'un étage de gain : **VC = Ualim − RC × IC** (leçon 2.5A).",
        "Émetteur : 0,65 V sous la base (leçon 2.3B).",
      ]),
      radio("Le moment de vérité", [
        "Tous les modules sont assemblés. Avant de brancher la radio et le haut-parleur, le club veut savoir si chaque transistor est bien là où le calcul l'a placé.",
      ]),
      notion("On mesure d'abord en silence", [
        "Sans signal, toutes les tensions sont **continues** et fixes : un simple multimètre suffit.",
        "Si une tension de repos est fausse, l'étage ne peut pas travailler correctement. Inutile alors d'écouter : on cherche d'abord pourquoi.",
      ]),
      notion("Le carnet des tensions attendues", [
        "Avant de mesurer, on **calcule** ce que l'on doit trouver, et on l'écrit. Pour l'ampli du club, sur 12 V :",
        "Alimentation : **12,0 V**. Bases de la paire d'entrée : environ **6 V**. Point milieu de la sortie : **6 V**.",
        "Une mesure à moins de 10 % de la valeur attendue est bonne. Les résistances et les transistors ne sont jamais exacts.",
      ]),
      exemple("Les émetteurs de la paire", "Les bases de la paire d'entrée sont à 6 V.", [
        "Émetteur = base − 0,65.",
        "On attend **5,35 V** sur les émetteurs.",
      ]),
      calcul("Préampli : Ualim = 12 V, RC = 5,6 kΩ, courant de repos de 0,93 mA. Quelle tension attend-on sur le collecteur ?", 12 - 5.6 * 0.93, "V",
        "VC = 12 − 5 600 × 0,000 93.",
        ["Tension sur RC : 5 600 × 0,000 93 ≈ 5,2 V.", "VC = 12 − 5,2 = **6,8 V**."], { tol: 0.03 }),
      qcm("Le point milieu de la sortie est à 11,2 V au lieu de 6 V. Que fait-on ?", [
        "On n'écoute pas : on cherche d'abord pourquoi la sortie est partie en butée",
        "On branche le haut-parleur pour voir",
        "On monte le volume",
        "On change le fusible",
      ], 0, "Un haut-parleur n'aime pas le continu, et la panne est déjà visible au multimètre."),
      radio("Dans l'ampli", [
        "Le club remplit son carnet : douze tensions attendues, une colonne vide à côté pour les mesures.",
      ]),
      fin("Et pour vérifier un courant, faut-il couper un fil ?",
        "On contrôle **au repos**, au multimètre, avant d'écouter.",
        "On calcule les tensions attendues **avant** de mesurer.",
        "Repères de l'ampli : 12 V, bases d'entrée et point milieu à 6 V.",
      ),
    ],
  },
  {
    ref: "2.10B",
    section: 10,
    title: "Mesurer un courant sans couper le fil",
    minutes: 7,
    goal: "Déduire un courant de la tension mesurée aux bornes d'une résistance connue.",
    ecrans: [
      rappel([
        "Un ampèremètre s'insère **dans** la boucle : il faut ouvrir le circuit (niveau 1, leçon 1D).",
        "Loi d'Ohm : **I = U / R** (niveau 1, leçon 2C).",
        "Les résistances de 0,47 Ω sous les émetteurs de sortie servent aussi à mesurer le courant de repos (leçon 2.7F).",
      ]),
      radio("Dessouder pour mesurer ?", [
        "Pour connaître le courant de repos de chaque étage, faudrait-il couper des pistes et insérer l'ampèremètre ? Il y a plus simple.",
      ]),
      notion("Une résistance connue est un ampèremètre", [
        "Le courant traverse déjà des résistances dont on connaît la valeur. Il suffit de mesurer la **tension à leurs bornes**, puis de diviser.",
        "On pose les deux pointes du voltmètre de part et d'autre de la résistance. Rien à dessouder.",
      ], { formule: "I = U mesurée / R" }),
      exemple("Le courant du préampli", "On mesure 5,2 V aux bornes de RC = 5,6 kΩ.", [
        "I = 5,2 / 5 600 ≈ 0,000 93 A.",
        "Le préampli travaille à **0,93 mA** : conforme au calcul.",
      ]),
      calcul("On mesure 22 mV aux bornes d'une résistance d'émetteur de 0,47 Ω. Quel courant de repos dans l'étage de sortie ?", 0.022 / 0.47, "A",
        "I = 0,022 / 0,47.",
        ["I ≈ 0,047 A, soit **47 mA**."], { tol: 0.03 }),
      calcul("On mesure 0,65 V sur la résistance de 680 Ω de la source de queue. Quel courant de queue ?", 0.65 / 680, "A",
        "I = 0,65 / 680.",
        ["I ≈ 0,000 96 A, soit **0,96 mA** : tout près du milliampère prévu."], { tol: 0.04 }),
      qcm("On mesure 0 mV aux bornes des deux résistances d'émetteur de sortie. Comment sera le son ?", [
        "Rauque à faible volume : sans courant de repos, la zone morte est revenue",
        "Parfait",
        "Trop fort",
        "Plus grave",
      ], 0, "Pas de courant de repos : les deux transistors de sortie sont bloqués au repos."),
      piege("La pointe qui glisse", [
        "Une pointe de touche qui glisse entre deux pattes d'un transistor de puissance peut le détruire en un instant.",
        "On mesure sur les **résistances**, dont les pattes sont écartées, plutôt que sur les pattes serrées d'un transistor. Et on coupe l'alimentation pour poser une pince.",
      ]),
      radio("Dans l'ampli", [
        "Préampli 0,93 mA, queue 0,96 mA, sortie 47 mA : trois courants vérifiés, sans rien dessouder.",
      ]),
      fin("Et si une mesure désigne un transistor ?",
        "**I = U mesurée / R** : toute résistance connue sert d'ampèremètre.",
        "On mesure sur les résistances, pas sur les pattes serrées.",
        "0 mV sur les résistances de sortie : pas de courant de repos.",
      ),
    ],
  },
  {
    ref: "2.10C",
    section: 10,
    title: "Tester un transistor suspect",
    minutes: 8,
    goal: "Décider si un transistor est bon, sous tension dans le montage puis hors circuit.",
    ecrans: [
      rappel([
        "Hors circuit, au test de diode : deux jonctions à 0,6 V environ depuis la base, rien dans l'autre sens, rien entre collecteur et émetteur (leçon 2.1D).",
        "Un transistor qui conduit a **0,65 V** entre base et émetteur (leçon 2.1E).",
      ]),
      radio("Un étage muet", [
        "Sur l'un des amplis, le collecteur du préampli est à 12 V au lieu de 6,8 V. Le transistor est-il mort, ou simplement privé de base ?",
      ]),
      notion("D'abord sous tension", [
        "Dans le montage, les résistances voisines faussent le test de diode. On commence donc par mesurer **sous tension**, entre base et émetteur.",
        "**0,6 à 0,7 V** : la jonction conduit, le transistor est probablement bon.",
        "**Près de 0 V** : le transistor n'est pas commandé. On cherche en amont, du côté du pont de base.",
        "**Nettement plus de 0,7 V** : la jonction est coupée. Une jonction saine ne laisse jamais monter la tension aussi haut.",
      ]),
      exemple("Trois transistors, trois verdicts", "On mesure la base puis l'émetteur de trois transistors NPN.", [
        "Base 1,84 V, émetteur 1,19 V : VBE = 0,65 V. **Il conduit.**",
        "Base 0,02 V, émetteur 0 V : VBE ≈ 0 V. **Pas commandé** : le pont de base est en cause.",
        "Base 6,0 V, émetteur 3,9 V : VBE = 2,1 V. **Jonction coupée** : transistor à remplacer.",
      ]),
      calcul("Sur le préampli muet : base à 1,80 V, émetteur à 0 V. Que vaut VBE ?", 1.8, "V",
        "VBE = tension de base − tension d'émetteur.",
        ["VBE = 1,80 − 0 = **1,8 V** : bien plus que 0,7 V. La jonction est coupée."]),
      notion("Puis hors circuit, pour confirmer", [
        "On dessoude le transistor et on refait le test de diode de la leçon 2.1D.",
        "Une jonction qui affiche 0,6 V **dans les deux sens**, ou qui n'affiche rien du tout, confirme la panne.",
      ]),
      piege("Le remplaçant au brochage différent", [
        "Deux transistors au même boîtier peuvent avoir leurs pattes dans un autre ordre.",
        "Avant de souder le remplaçant : on relit sa fiche technique, et on repère la patte de base sur le circuit.",
      ]),
      qcm("Sous tension, un transistor affiche VBE = 0,66 V, mais son collecteur reste à 12 V et aucun courant ne passe. Que soupçonne-t-on ?", [
        "Le collecteur est coupé, dans le transistor ou sur sa soudure",
        "Tout est normal",
        "Le pont de base est coupé",
        "L'alimentation est absente",
      ], 0, "La jonction base-émetteur conduit, mais rien n'arrive au collecteur."),
      radio("Dans l'ampli", [
        "VBE de 1,8 V : la jonction du transistor du préampli est coupée. Un BC547 neuf, dans le bon sens, et le collecteur revient à 6,8 V.",
      ]),
      fin("Quand rien ne désigne un composant, par où commencer ?",
        "Sous tension : **VBE ≈ 0,65 V** si le transistor conduit.",
        "VBE ≈ 0 V : pas commandé. VBE bien au-dessus de 0,7 V : jonction coupée.",
        "Hors circuit, le test de diode confirme.",
      ),
    ],
  },
  {
    ref: "2.10D",
    section: 10,
    title: "Suivre le signal, module par module",
    minutes: 8,
    goal: "Localiser une panne en suivant un signal d'essai de l'entrée vers la sortie, ou en coupant la chaîne en deux.",
    ecrans: [
      rappel([
        "La méthode du dépanneur : observer, comprendre le chemin, mesurer, conclure, réparer (niveau 1, leçon 10D).",
        "Le tampon recopie la tension ; le préampli multiplie par **19** ; l'ampli bouclé par **28** (leçons 2.3B, 2.5I et 2.8E).",
      ]),
      radio("Pas de son, tensions de repos bonnes", [
        "Un ampli reste muet. Pourtant son carnet de repos est conforme. Le défaut ne touche donc que le signal.",
      ]),
      notion("Un signal d'essai et un oscilloscope", [
        "On injecte à l'entrée un petit signal connu : une sinusoïde de 1 kHz, 10 mV crête.",
        "On regarde ensuite la **sortie de chaque module**, dans l'ordre. On sait ce que chacun doit donner.",
        "Le premier module dont l'entrée est bonne et la sortie fausse est le coupable.",
      ]),
      exemple("Ce que l'on doit voir", "Signal d'essai : 10 mV crête à l'entrée.", [
        "Sortie du tampon : 10 mV crête, la même tension.",
        "Sortie du préampli : 10 × 19 = **190 mV crête**.",
      ]),
      calcul("Le bouton de volume laisse passer 50 mV crête vers l'ampli bouclé, de gain 28. Quelle tension crête attend-on sur le haut-parleur ?", 1.4, "V",
        "Sortie = entrée × gain.",
        ["0,05 × 28 = **1,4 V crête**."]),
      notion("Couper la chaîne en deux", [
        "Sur une longue chaîne, on gagne du temps en mesurant d'abord **au milieu**.",
        "Signal bon au milieu : la panne est dans la seconde moitié. Signal absent : dans la première. On recommence sur la moitié fautive.",
      ]),
      qcm("Le signal est bon à la sortie du préampli, absent à l'entrée de l'ampli bouclé. Entre les deux : le bouton de volume et un condensateur de liaison. Que vérifie-t-on ?", [
        "Le bouton de volume et le condensateur de liaison",
        "Le push-pull",
        "L'alimentation",
        "La paire d'entrée",
      ], 0, "Le défaut est entre le dernier point bon et le premier point mauvais."),
      radio("Dans l'ampli", [
        "190 mV à la sortie du préampli, rien après le bouton de volume : une soudure sèche sur sa patte centrale. Un point de soudure, et le son revient.",
      ]),
      fin("Le club reçoit maintenant plusieurs amplis en panne. À toi de jouer.",
        "Signal d'essai connu, puis sortie de **chaque module**, dans l'ordre.",
        "Le coupable : entrée bonne, sortie fausse.",
        "Sur une longue chaîne, on commence par le milieu.",
      ),
    ],
  },
  {
    ref: "2.10E",
    section: 10,
    title: "Cas d'atelier",
    minutes: 9,
    goal: "Relier un symptôme de l'ampli à sa cause la plus probable.",
    ecrans: [
      rappel([
        "**Distorsion de croisement** : son rauque à faible volume (leçon 2.7C). **Emballement thermique** : le courant de repos monte avec la chaleur (leçon 2.7F).",
        "Sans son condensateur de découplage, le gain du préampli retombe (leçon 2.5G).",
        "Ronflement à 100 Hz : l'alimentation (leçon 2.9F). Chaleur sans musique : une oscillation (leçon 2.8G).",
      ]),
      radio("Le banc de dépannage", [
        "Cinq amplis du club reviennent avec un défaut. Pour chacun : un symptôme, parfois une mesure. Trouve le module en cause.",
      ]),
      qcm("Le son « gratte » à faible volume, puis devient propre quand on monte le son.", [
        "Distorsion de croisement : la polarisation du push-pull est en court-circuit ou mal réglée",
        "Ronflement d'alimentation",
        "Oscillation",
        "Condensateur de sortie coupé",
      ], 0, "La zone morte gêne surtout les petits signaux."),
      qcm("Après dix minutes à fort volume, l'ampli chauffe de plus en plus, puis le fusible saute.", [
        "Emballement thermique : le multiplicateur de VBE s'est décollé du radiateur",
        "Gain trop faible",
        "Câble du haut-parleur trop court",
        "Condensateur de liaison trop gros",
      ], 0, "La polarisation ne suit plus la température des transistors de sortie."),
      qcm("Le volume a nettement baissé, mais le son reste clair.", [
        "Le condensateur de découplage d'émetteur du préampli ne fait plus son travail",
        "Le relais anti-ploc est collé",
        "La zener de l'alimentation est en court-circuit",
        "Le push-pull n'a plus de courant de repos",
      ], 0, "Sans découplage, le gain du préampli retombe de 19 à 4 environ."),
      qcm("Le haut-parleur reste muet et tout le reste mesure juste. On entend un « clic » une seconde après l'allumage.", [
        "Les contacts du relais anti-ploc sont oxydés, ou le haut-parleur est débranché",
        "La zener du retard est coupée",
        "L'alimentation est absente",
        "Un transistor de sortie est saturé",
      ], 0, "Le clic prouve que le relais colle. Le défaut est après lui : ses contacts, ou le câble."),
      qcm("Le relais anti-ploc ne colle jamais. Le condensateur du retard est à 11,9 V, la base du transistor à 0 V.", [
        "La zener du retard est coupée",
        "La diode de roue libre est à l'envers",
        "Le condensateur est en court-circuit",
        "La résistance de charge est trop petite",
      ], 0, "Le condensateur est chargé, mais rien n'arrive à la base : le lien entre les deux, la zener, est ouvert."),
      radio("Dans l'ampli", [
        "Cinq pannes, cinq modules différents. À chaque fois, le symptôme désignait une leçon précise.",
      ]),
      fin("Pour remplacer un transistor, il faut savoir lire sa fiche.",
        "Grattement à faible volume : **polarisation** de la sortie.",
        "Chaleur qui s'emballe : polarisation **décollée du radiateur**.",
        "Volume en baisse : **découplage** du préampli. Ronflement : **alimentation**.",
      ),
    ],
  },
  {
    ref: "2.10F",
    section: 10,
    title: "Lire la fiche d'un transistor",
    minutes: 8,
    goal: "Trouver dans une fiche technique les limites à ne pas dépasser et la valeur de gain à utiliser.",
    ecrans: [
      rappel([
        "**VCE max** : la tension que le transistor supporte (leçon 2.2D). **IC max** : le courant qu'il supporte (leçon 2.2F).",
        "**βmin** : le plus petit gain garanti ; on calcule toujours avec lui (leçon 2.2B).",
      ]),
      radio("Remplacer le ballast", [
        "Le Darlington de l'alimentation a rendu l'âme et le modèle d'origine n'est plus en stock. Lequel prendre dans le tiroir ?",
      ]),
      notion("Les trois limites", [
        "Une fiche technique commence par un tableau des **valeurs maximales**. Trois lignes comptent d'abord.",
        "**VCE max**, souvent notée VCEO : la tension maximale entre collecteur et émetteur.",
        "**IC max** : le courant de collecteur maximal.",
        "**Ptot** : la puissance maximale que le transistor peut dissiper.",
      ]),
      notion("Le gain, sous son autre nom", [
        "Dans les fiches, β s'appelle **hFE**. Il est donné avec un **minimum** et un maximum, pour un courant précis.",
        "On calcule avec le **minimum**. La valeur « typique » est celle d'un transistor moyen : le tien peut être moins bon.",
      ]),
      exemple("Un candidat pour le ballast", "Besoin : 19 V, 0,65 A en court-circuit. Fiche du candidat : VCE max 60 V, IC max 4 A, hFE min 750.", [
        "Tension : 19 V, bien sous 60 V.",
        "Courant : 0,65 A, bien sous 4 A.",
        "Base : 0,65 / 750 ≈ 0,9 mA au pire. La résistance de 470 Ω sait les fournir.",
      ]),
      calcul("Un transistor doit commuter 0,2 A. Sa fiche donne hFE min = 40. Quel courant de base faut-il au minimum, avant toute marge ?", 0.005, "A",
        "IB = IC / hFE min.",
        ["IB = 0,2 / 40 = 0,005 A, soit **5 mA**."]),
      qcm("La fiche donne hFE : min 100, typique 200, max 400. Avec quelle valeur calcule-t-on ?", [
        "100",
        "200",
        "400",
        "La moyenne des trois",
      ], 0, "Le montage doit marcher même avec le moins bon transistor du lot."),
      radio("Dans l'ampli", [
        "60 V, 4 A, hFE min 750 : le candidat convient en tension, en courant et en gain. Reste la puissance.",
      ]),
      fin("Ptot mérite une leçon à elle seule : elle dépend de la température.",
        "Trois limites : **VCE max, IC max, Ptot**.",
        "**hFE** est le nom de β dans les fiches.",
        "On calcule avec le hFE **minimum**.",
      ),
    ],
  },
  {
    ref: "2.10G",
    section: 10,
    title: "La puissance, une limite qui fond",
    minutes: 8,
    goal: "Calculer la puissance qu'un transistor peut encore dissiper quand son boîtier est chaud.",
    ecrans: [
      rappel([
        "**Ptot** : la puissance maximale qu'un transistor peut dissiper (leçon 2.10F).",
        "En court-circuit, le ballast dissipe environ 12 W (leçon 2.9G).",
      ]),
      radio("65 W sur le papier", [
        "La fiche du candidat annonce Ptot = 65 W. Largement assez pour 12 W ? Pas si vite : une petite note précise « boîtier à 25 °C ».",
      ]),
      notion("Ptot est donnée boîtier froid", [
        "La valeur de la fiche suppose un boîtier maintenu à **25 °C**, ce qui demanderait un radiateur parfait.",
        "En réalité le boîtier chauffe, et la puissance permise **diminue** : la fiche donne de combien, en watts par degré.",
        "Sans radiateur du tout, un boîtier moyen n'évacue guère plus de 1 à 2 W.",
      ]),
      exemple("Un boîtier à 75 °C", "Ptot = 12,5 W à 25 °C, moins 0,1 W par degré au-delà.", [
        "Écart : 75 − 25 = 50 °C.",
        "Perte : 50 × 0,1 = 5 W.",
        "Il reste **7,5 W**.",
      ]),
      calcul("Même fiche : quelle puissance reste-t-il avec un boîtier à 100 °C ?", 5, "W",
        "Perte = (100 − 25) × 0,1.",
        ["Perte = 75 × 0,1 = 7,5 W.", "Il reste 12,5 − 7,5 = **5 W**."]),
      calcul("Candidat pour le ballast : 65 W à 25 °C, moins 0,5 W par degré. Que reste-t-il à 85 °C ?", 35, "W",
        "Perte = (85 − 25) × 0,5.",
        ["Perte = 60 × 0,5 = 30 W.", "Il reste **35 W** : assez pour les 12 W du court-circuit, avec un radiateur."]),
      notion("La zone de sécurité", [
        "Dernière limite : quand la tension est élevée, un transistor ne supporte pas toujours le courant que Ptot semble permettre.",
        "La fiche trace un graphique, la **zone de sécurité**, qui donne le courant permis pour chaque tension. On y vérifie le point le plus dur : ici 19 V et 0,65 A.",
      ]),
      qcm("Une fiche annonce 40 W. Le transistor est monté sans radiateur. Que peut-il dissiper en pratique ?", [
        "1 à 2 W seulement",
        "40 W",
        "20 W",
        "Rien du tout",
      ], 0, "Les 40 W supposent un boîtier tenu à 25 °C."),
      radio("Dans l'ampli", [
        "35 W permis à 85 °C, et le point 19 V, 0,65 A est dans la zone de sécurité : le candidat est retenu, sur le radiateur d'origine.",
      ]),
      fin("Tout est prêt pour la mise sous tension de l'ampli complet.",
        "Ptot est donnée pour un boîtier à **25 °C**.",
        "Elle baisse quand le boîtier chauffe : on retire tant de watts par degré.",
        "La **zone de sécurité** donne le courant permis à chaque tension.",
      ),
    ],
  },
  {
    ref: "2.10H",
    section: 10,
    title: "Projet : la mise sous tension",
    minutes: 10,
    goal: "Mettre l'ampli sous tension par étapes, régler son courant de repos et le déclarer bon pour le service.",
    ecrans: [
      rappel([
        "Carnet de repos : 12 V, bases d'entrée et point milieu à 6 V (leçon 2.10A).",
        "Courant de repos de la sortie : tension sur les résistances d'émetteur, divisée par leur valeur (leçon 2.10B).",
        "Le multiplicateur de VBE règle ce courant (leçon 2.7E).",
      ]),
      radio("Le grand jour", [
        "L'ampli est monté. On ne branche pas tout d'un coup : on avance étape par étape, pour qu'une erreur ne détruise rien.",
      ]),
      notion("Étape 1 : l'alimentation seule", [
        "On débranche l'ampli de son alimentation. On met sous tension et on mesure la sortie du régulateur : **12 V**.",
        "Si la tension est fausse, c'est le régulateur qu'il faut revoir. Aucun autre module n'a pu souffrir.",
      ]),
      notion("Étape 2 : l'ampli, sans haut-parleur ni signal", [
        "On règle le multiplicateur de VBE **au minimum** : aucun courant de repos, donc aucun risque.",
        "On relie l'ampli à l'alimentation. On vérifie le point milieu : **6 V**.",
        "Puis on augmente lentement le réglage, en surveillant la tension entre les deux émetteurs de sortie, jusqu'au courant de repos voulu.",
      ]),
      exemple("La tension à viser pour 50 mA", "Deux résistances de 0,47 Ω en série : 0,94 Ω.", [
        "U = R × I = 0,94 × 0,05.",
        "On règle jusqu'à lire **47 mV**.",
      ]),
      calcul("Le club vise 30 mA de courant de repos. Quelle tension doit-on lire aux bornes des 0,94 Ω ?", 0.0282, "V",
        "U = 0,94 × 0,03.",
        ["U = 0,028 V, soit **28 mV**."], { tol: 0.04 }),
      notion("Étape 3 : le signal, puis le haut-parleur", [
        "On injecte 10 mV à 1 kHz et on suit le signal à l'oscilloscope, module par module.",
        "Enfin on branche le haut-parleur, volume au minimum. On laisse chauffer dix minutes, puis on remesure le courant de repos : il ne doit pas avoir grimpé.",
      ]),
      qcm("Pourquoi régler le multiplicateur de VBE au minimum avant la première mise sous tension ?", [
        "Pour démarrer sans courant de repos : une erreur de câblage ne détruit pas les transistors de sortie",
        "Pour que le son soit plus fort",
        "Pour charger le condensateur de sortie",
        "Pour protéger le haut-parleur du ronflement",
      ], 0, "On part de la position sans danger, puis on monte en mesurant."),
      radio("L'ampli est terminé", [
        "12 V, point milieu à 6 V, 30 mA de repos, stables après dix minutes. La radio est branchée : la voix du présentateur remplit l'atelier.",
        "Du tampon d'entrée à l'alimentation, chaque module est passé entre tes mains.",
      ]),
      fin("Il reste à le prouver : les épreuves de la section, puis l'assemblage final de l'ampli.",
        "Mise sous tension **par étapes** : alimentation seule, ampli sans charge, signal, haut-parleur.",
        "Courant de repos réglé à 30 mA : 28 mV sur 0,94 Ω.",
        "On remesure après dix minutes de chauffe.",
      ),
    ],
  },
];
