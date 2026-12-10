/**
 * Le lexique du cours : chaque mot technique, sa définition courte et la leçon qui l'introduit.
 * Règle du cours : un mot n'apparaît dans aucune leçon avant celle qui l'explique (voir lexique.test.ts).
 * « ref: null » = mot réservé à une leçon qui n'est pas encore réécrite : interdit d'ici là.
 */
import type { Lecon } from "./types";

export interface Terme {
  mot: string;
  def: string;
  niveau: number;
  /** Repère de la leçon qui introduit le mot. */
  ref: string | null;
  /** Ce qui trahit l'emploi du mot dans un texte. Absent : le mot n'est pas contrôlé (trop courant). */
  motif?: RegExp;
}

/** Motif sur des mots entiers, lettres accentuées comprises (\\b ne les connaît pas). */
const re = (src: string, souple = true) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${src})(?![\\p{L}\\p{N}])`, souple ? "iu" : "u");
const t = (ref: string | null, mot: string, def: string, motif?: RegExp): Terme => ({ mot, def, niveau: 1, ref, motif });
const t2 = (ref: string, mot: string, def: string, motif?: RegExp): Terme => ({ mot, def, niveau: 2, ref, motif });

export const LEXIQUE: Terme[] = [
  t("1B", "charge électrique", "Grain d'électricité contenu dans la matière. Ce sont les charges qui circulent dans un fil.", re("charges? électriques?")),
  t("1B", "électron", "Charge libre de se déplacer dans un métal.", re("électrons?")),
  t("1B", "conducteur", "Matériau qui laisse circuler les charges : les métaux.", re("conducteurs?")),
  t("1B", "isolant", "Matériau qui bloque les charges : plastique, verre, air sec.", re("isolants?")),
  t("1B", "pile", "Source qui met les charges en mouvement. Elle a deux bornes, + et −.", re("piles?")),
  t("1B", "borne", "Chacune des deux sorties d'une pile ou d'une pièce.", re("bornes?")),
  t("1B", "circuit", "Boucle de conducteurs qui part d'une borne de la pile et revient à l'autre. Fermé : ça circule. Ouvert : tout s'arrête.", re("circuits?")),
  t("1B", "énergie", "Ce qui permet d'éclairer, de chauffer, de faire du son. C'est ce que l'appareil reçoit de la pile.", re("énergies?")),
  t("1C", "tension", "Poussée exercée sur les charges entre deux points. Notée U, en volts.", re("tensions?")),
  t("1C", "volt (V)", "Unité de la tension.", re("volts?")),
  t("1C", "voltmètre", "Appareil qui mesure une tension. Il se pose sur les deux points, sans rien débrancher.", re("voltmètres?")),
  t("1C", "secteur", "La prise de la maison : 230 V, dangereux.", re("secteur")),
  t("1D", "courant", "Débit des charges : la quantité qui passe chaque seconde. Noté I, en ampères.", re("courants?")),
  t("1D", "ampère (A)", "Unité du courant.", re("ampères?")),
  t("1D", "ampèremètre", "Appareil qui mesure un courant. Il s'insère dans la boucle.", re("ampèremètres?")),
  t("1E", "préfixe", "Lettre collée à l'unité : µ (millionième), m (millième), k (mille), M (million).", re("préfixes?")),
  t("1E", "ordre de grandeur", "Taille approximative d'une valeur, estimée avant le calcul pour repérer les erreurs.", re("ordres? de grandeur")),
  t("1F", "schéma", "Dessin codé d'un montage : il montre quels points sont reliés.", re("schémas?")),
  t("1F", "nœud", "Ensemble de points reliés par des fils : un seul point électrique.", re("nœuds?")),
  t("1F", "masse", "Point de référence des tensions, le plus souvent la borne − de la pile.", re("masses?")),
  t("1F", "court-circuit", "Chemin direct du + au −, sans appareil : le courant devient énorme.", re("courts?-circuits?")),
  t("1F", "plaque d'essai", "Planche à trous pour monter un circuit sans souder. Un nœud = une rangée.", re("plaques? d'essai")),
  t("2A", "résistance", "Freinage opposé au courant, et pièce qui le produit. Notée R, en ohms.", re("résistances?")),
  t("2A", "ohm (Ω)", "Unité de la résistance.", re("ohms?|Ω", false)),
  t("2A", "loi d'Ohm", "I = U / R, ou U = R × I, ou R = U / I.", re("loi d'Ohm")),
  t("2B", "linéaire", "Se dit d'une pièce dont le courant double quand la tension double : son graphique est une droite.", re("linéaires?")),
  t("2C", "valeur normalisée", "Valeur de la liste officielle des résistances. La série E12 en compte douze par décade.", re("normalisées?|E12")),
  t("2C", "tolérance", "Écart garanti entre la vraie valeur d'une pièce et sa valeur marquée (±5 %, ±1 %).", re("tolérances?")),
  t("2D", "puissance", "Énergie échangée chaque seconde. P = U × I, en watts.", re("puissances?")),
  t("2D", "watt (W)", "Unité de la puissance.", re("watts?")),
  t("2D", "mAh", "Milliampère-heure : la réserve d'une pile. Autonomie = réserve / courant.", re("mAh", false)),
  t("2E", "effet Joule", "Transformation en chaleur de la puissance reçue par une résistance.", re("effet Joule")),
  t("2E", "puissance admissible", "Puissance qu'une résistance peut évacuer sans s'abîmer (souvent 1/4 W).", re("puissances? admissibles?")),
  t("2E", "alimentation", "Boîtier branché sur le secteur qui remplace la pile.", re("alimentations?")),
  t("2F", "en série", "À la file sur un seul chemin : même courant, les résistances s'ajoutent.", re("en série")),
  t("2F", "résistance équivalente", "Résistance unique qui se comporte comme tout un groupe de résistances.", re("équivalentes?")),
  t("2G", "en parallèle", "Entre les deux mêmes nœuds : même tension, les courants s'ajoutent.", re("en parallèle")),
  t("2H", "loi des nœuds", "En un nœud, les courants qui arrivent égalent ceux qui repartent.", re("loi des nœuds")),
  t("2H", "loi des mailles", "Sur un tour de circuit, la somme des tensions des pièces égale celle de la pile.", re("mailles?")),
  t("2I", "pont diviseur", "Deux résistances en série : Vs = Ve × R2 / (R1 + R2).", re("ponts? diviseurs?")),
  t("2J", "potentiomètre", "Résistance à curseur : un pont diviseur réglable.", re("potentiomètres?")),
  t("2J", "curseur", "Contact mobile du potentiomètre.", re("curseurs?")),
  t("2J", "charge", "Ce que l'on branche sur une sortie et qui lui prend du courant."),
  t("2J", "à vide", "Sans rien de branché sur la sortie.", re("à vide")),
  t("2K", "résistance interne", "Petite résistance cachée dans une pile : U = E − r × I.", re("résistances? internes?")),
  t("2M", "source de courant", "Source qui impose un courant ; sa tension s'adapte.", re("sources? de courant")),
  t("2M", "compliance", "Tension maximale que peut fournir une source de courant.", re("compliance")),
  t("2N", "théorème de Thévenin", "Tout montage de piles et de résistances, vu de deux bornes, vaut une source Eth et une résistance Rth en série.", re("Thévenin|Rth|Eth", false)),
  t("3A", "inverseur", "Contact à trois pattes : la patte commune est reliée à l'une ou à l'autre de deux sorties.", re("inverseurs?")),
  t("3A", "pôle", "Chaque contact d'un interrupteur multiple. Deux pôles = deux circuits commandés d'un seul geste.", re("pôles?")),
  t("2L", "poussoir", "Contact qui revient au repos quand on le relâche. NO : ouvert au repos. NC : fermé au repos.", re("poussoirs?")),
  t("3B", "antenne", "Fil qui capte les ondes radio.", re("antennes?")),
  t("3B", "ET, OU", "ET : contacts en série, tous fermés. OU : contacts en parallèle, un seul suffit."),
  t("3B", "table de vérité", "Tableau de toutes les combinaisons de contacts, avec le résultat de chacune.", re("tables? de vérité")),
  t("3B", "va-et-vient", "Deux inverseurs reliés par deux fils : une lampe commandée de deux endroits.", re("va-et-vient")),
  t("3C", "relais", "Contact fermé par un électroaimant : un petit courant en commande un grand, sans liaison entre les deux.", re("relais")),
  t("3C", "électroaimant", "Fil enroulé autour d'un morceau de fer : il devient aimant quand un courant le traverse.", re("électroaimants?")),
  t("3D", "LED", "Petite pièce qui éclaire quand un courant la traverse, dans un seul sens. Toujours avec une résistance en série.", re("LED", false)),
  t("3D", "tension de seuil", "Tension presque fixe aux bornes d'une LED allumée : 1,8 V en rouge, 3,4 V en bleu.", re("tensions? de seuil")),
  t("3E", "résistance variable", "Potentiomètre utilisé par deux pattes pour régler un courant.", re("résistances? variables?")),
  t("3E", "ajustable", "Petit potentiomètre réglé une fois au tournevis, à l'intérieur de l'appareil.", re("ajustables?")),
  t("3F", "connecteur", "Prise démontable, dont les contacts se touchent par pression.", re("connecteurs?")),
  t("3F", "faux contact", "Liaison qui s'ouvre et se referme au hasard.", re("faux contacts?")),
  t("3F", "polarité", "Sens de branchement du + et du −.", re("polarités?")),
  t("3F", "détrompé", "Se dit d'un connecteur qui ne s'enfiche que dans un seul sens.", re("détromp\\p{L}*")),
  t("3G", "CMS", "Composant monté en surface : soudé à plat, marqué par un code à chiffres.", re("CMS", false)),
  t("4A", "signal", "Tension qui change au fil du temps et transporte une information.", re("signal|signaux")),
  t("4A", "oscilloscope", "Appareil qui trace la courbe d'un signal : le temps de gauche à droite, la tension de bas en haut.", re("oscilloscopes?")),
  t("4A", "continu", "Se dit d'une tension qui garde toujours le même sens, comme celle d'une pile."),
  t("4A", "alternatif", "Se dit d'une tension qui change de sens régulièrement, comme celle du secteur.", re("alternati\\p{L}*")),
  t("4B", "période (T)", "Durée d'un motif d'un signal qui se répète, en secondes.", re("périodes?")),
  t("4B", "fréquence (f)", "Nombre de motifs par seconde. f = 1 / T.", re("fréquences?")),
  t("4B", "hertz (Hz)", "Unité de la fréquence : un motif par seconde.", re("hertz|[kM]?Hz", false)),
  t("4C", "sinusoïde", "Vague lisse et symétrique, celle d'une balançoire : la forme alternative la plus simple.", re("sinus\\p{L}*")),
  t("4C", "amplitude (crête)", "Hauteur du sommet d'un signal, comptée à partir du zéro. Notée Û.", re("amplitudes?")),
  t("4C", "crête à crête", "Hauteur totale d'un signal, du creux au sommet : deux fois la crête.", re("crête à crête")),
  t("4D", "phase", "Décalage entre deux sinusoïdes de même fréquence, en degrés. Une période = 360°.", re("phases?|déphas\\p{L}*")),
  t("4D", "en opposition", "Décalés de 180° : quand l'un est au sommet, l'autre est au creux.", re("en opposition")),
  t("4E", "valeur efficace", "Tension continue qui chaufferait autant une résistance. Sinusoïde : 0,707 × crête.", re("efficaces?")),
  t("4F", "gain", "Nombre par lequel un montage multiplie le signal : sortie / entrée.", re("gains?")),
  t("4F", "amplificateur (ampli)", "Montage qui grossit un signal : gain supérieur à 1.", re("amplis?|amplifi\\p{L}*")),
  t("4F", "préampli", "Premier amplificateur de la chaîne, celui qui reçoit le signal le plus faible.", re("préamplis?|préamplifi\\p{L}*")),
  t("4F", "atténuateur", "Montage qui réduit un signal : gain inférieur à 1.", re("atténu\\p{L}*")),
  t("4F", "décibel (dB)", "Autre écriture d'un gain, qui s'additionne. En tension : × 2 = +6 dB, × 10 = +20 dB.", re("décibels?|dB", false)),
  t("4G", "signal carré", "Signal qui n'a que deux niveaux, haut et bas."),
  t("4G", "impulsion", "Bref passage au niveau haut.", re("impulsions?")),
  t("4G", "rapport cyclique", "Part de la période passée au niveau haut, en pour cent.", re("rapports? cycliques?")),
  t("4G", "valeur moyenne", "Pour un signal de 0 au niveau haut : rapport cyclique × niveau haut.", re("valeurs? moyennes?")),
  t("4H", "rampe, dent de scie, triangle", "Rampe : montée à vitesse constante. Dent de scie : rampe qui retombe d'un coup. Triangle : montée et descente égales.", re("dents? de scie")),
  t("4H", "bruit", "Signal au hasard, présent dans tous les composants. C'est le souffle d'un récepteur."),
  t("4I", "niveau logique", "Tension qui ne compte que par son état : HAUT (1) ou BAS (0).", re("niveaux? logiques?")),
  t("4I", "seuils VIL et VIH", "BAS garanti sous VIL, HAUT garanti au-dessus de VIH ; entre les deux, la zone interdite.", re("VIL|VIH", false)),
  t("4I", "marge", "Écart entre ce qu'une sortie logique garantit et ce que l'entrée exige."),
  t("4C", "générateur", "Appareil qui fabrique un signal à la demande : forme, fréquence, amplitude, décalage.", re("générateurs?")),
  t("4J", "décalage", "Tension continue ajoutée à tout un signal : le milieu de la courbe."),
  t("4J", "division", "Carreau de l'écran de l'oscilloscope. On compte les divisions, puis on multiplie par le réglage.", re("divisions?")),
  t("4J", "couplage alternatif", "Réglage de l'oscilloscope qui retire la moyenne du signal.", re("couplages?")),
  t("4K", "multimètre", "Appareil qui réunit voltmètre, ampèremètre et ohmmètre."),
  t("4K", "ohmmètre", "Appareil qui mesure une résistance, toujours hors tension.", re("ohmmètres?")),
  t("4K", "calibre", "Plus grande valeur qu'un appareil de mesure peut afficher dans une position.", re("calibres?")),
  t("4K", "résistance d'entrée", "Résistance que présente un voltmètre au montage. Plus elle est grande, moins il fausse la mesure.", re("résistances? d'entrée")),
  t("5A", "condensateur", "Deux plaques conductrices séparées par un isolant : un réservoir de charges, dont la tension ne saute jamais.", re("condensateurs?")),
  t("5A", "armature", "Chacune des deux plaques d'un condensateur.", re("armatures?")),
  t("5B", "capacité (C)", "Taille d'un condensateur : les charges qu'il faut pour gagner 1 volt. Charges stockées = C × U.", re("capacités?")),
  t("5B", "farad (F)", "Unité de la capacité. En pratique : µF, nF (mille fois moins), pF (encore mille fois moins).", re("farads?|microfarads?|nanofarads?|picofarads?|[µnp]F", false)),
  t("5C", "tension maximale", "Tension que l'isolant d'un condensateur supporte. On prend au moins une fois et demie celle du montage."),
  t("5E", "liaison", "Condensateur en série sur le signal : il bloque le continu et transmet les variations.", re("condensateurs? de liaison")),
  t("5E", "découplage", "Condensateur entre + et masse, près d'un étage : il calme l'alimentation.", re("découplages?")),
  t("5G", "céramique, film, électrolytique", "Trois familles de condensateurs : petit et rapide, précis, grosse capacité.", re("électrolytiques?")),
  t("5G", "polarisé", "Se dit d'un condensateur qui a un + et un − : l'électrolytique. Jamais à l'envers.", re("polarisés?")),
  t("5G", "joule (J)", "Unité de l'énergie. Dans un condensateur : E = ½ × C × U².", re("joules?", false)),
  t("5H", "constante de temps (τ)", "τ = R × C, en secondes. Après 1 τ : 63 % de la charge. Après 5 τ : terminé.", re("constantes? de temps|τ")),
  t("5K", "dérivateur", "Condensateur en série, résistance à la masse, τ très petit : une pointe à chaque front.", re("dérivateurs?")),
  t("5L", "intégrateur", "Résistance en série, condensateur à la masse, τ très grand : la sortie reste à la valeur moyenne.", re("intégrateurs?")),
  t("6A", "transformateur", "Deux enroulements sur un noyau de fer : il change une tension alternative et isole du secteur. Us = Up × Ns / Np.", re("transformateurs?|transfos?")),
  t("6A", "enroulement, spire", "Enroulement : fil enroulé autour du noyau. Spire : un tour de fil.", re("enroulements?|spires?")),
  t("6A", "primaire, secondaire", "Primaire : l'enroulement branché sur le secteur. Secondaire : celui qui alimente le montage.", re("primaires?|secondaires?")),
  t("6B", "diode", "Pièce qui ne laisse passer le courant que dans un sens, de l'anode vers la cathode.", re("diodes?")),
  t("6B", "anode, cathode", "Les deux pattes d'une diode. La cathode est repérée par un anneau.", re("anodes?|cathodes?")),
  t("6B", "passante, bloquée", "Passante (sens direct) : l'anode est plus haute, la diode conduit. Bloquée (sens inverse) : rien ne passe."),
  t("6B", "tension inverse maximale", "Tension qu'une diode bloquée supporte sans se détruire.", re("tensions? inverses? maximales?")),
  t("6D", "Schottky", "Diode à seuil bas, environ 0,3 V.", re("Schottky", false)),
  t("6D", "germanium", "Diode à seuil très bas (0,2 à 0,3 V), pour les petits signaux.", re("germanium")),
  t("6E", "redresser", "Rendre une tension alternative à sens unique. Simple alternance : une diode. Double alternance : un pont.", re("redress\\p{L}*")),
  t("6E", "alternance", "Chaque moitié, positive ou négative, d'un motif alternatif.", re("alternances?")),
  t("6F", "pont de diodes", "Quatre diodes qui redressent les deux alternances. La crête perd 1,4 V.", re("ponts? de diodes")),
  t("6G", "condensateur réservoir", "Gros condensateur derrière le redresseur : il se charge aux crêtes et alimente pendant les creux.", re("condensateurs? réservoirs?")),
  t("6G", "ondulation", "Petite variation qui reste sur une tension lissée. Ondulation = I × t / C.", re("ondulations?")),
  t("6H", "régulateur", "Composant à trois pattes qui fournit une tension fixe à partir d'une tension plus haute.", re("régulateurs?")),
  t("6H", "chute minimale", "Écart que l'entrée d'un régulateur doit garder au-dessus de sa sortie, souvent 2 V.", re("chutes? minimales?")),
  t("6H", "radiateur", "Plaque de métal qui évacue la chaleur d'un composant."),
  t("6I", "diode zener", "Diode faite pour conduire en inverse à une tension précise, Uz, qu'elle garde ensuite.", re("zeners?|Uz")),
  t("6J", "limiteur", "Deux diodes tête-bêche et une résistance : la tension est retenue vers ±0,7 V.", re("limiteurs?")),
  t("6K", "enveloppe", "Contour qui relie les crêtes d'un signal. Dans une station, c'est elle qui porte le son."),
  t("6K", "détecteur", "Diode, condensateur et résistance qui suivent l'enveloppe d'un signal.", re("détecteurs?")),
  t("7A", "bobine", "Fil enroulé en spires. Son courant ne peut pas changer d'un coup. On dit aussi une self.", re("bobin[\\p{L}]*|selfs?")),
  t("7A", "champ magnétique", "Zone d'influence d'un aimant ou d'une bobine parcourue par un courant.", re("champs? magnétiques?")),
  t("7B", "inductance", "Taille d'une bobine : à quel point elle s'oppose aux changements de courant. Notée L, en henrys.", re("inductances?")),
  t("7B", "henry", "Unité d'inductance, notée H. En pratique : microhenrys (µH) et millihenrys (mH).", re("henrys?|microhenrys?|millihenrys?|[µm]H")),
  t("7C", "constante de temps d'une bobine", "τ = L / R : durée au bout de laquelle le courant atteint 63 % de sa valeur finale."),
  t("7D", "surtension", "Tension très élevée qui apparaît quand on coupe d'un coup le courant d'une bobine.", re("surtensions?")),
  t("7E", "diode de roue libre", "Diode en parallèle sur une bobine, cathode vers le + : elle laisse le courant s'éteindre à la coupure.", re("roues? libres?")),
  t("7F", "ferrite", "Céramique noire magnétique : glissée dans une bobine, elle multiplie son inductance.", re("ferrites?")),
  t("7H", "alimentation à découpage", "Alimentation qui hache la tension et la lisse avec une bobine : très peu de pertes.", re("découpages?")),
  t("8A", "réactance", "Opposition d'un condensateur ou d'une bobine à un signal, en ohms. Elle dépend de la fréquence.", re("réactances?")),
  t("8B", "impédance (Z)", "Mot général pour toute opposition au courant, en ohms : résistance ou réactance.", re("impédances?")),
  t("8C", "filtre", "Montage qui trie les signaux selon leur fréquence.", re("filtr[\\p{L}]*")),
  t("8C", "passe-bas", "Filtre qui laisse passer les basses fréquences : R, puis C vers la masse.", re("passe-bas")),
  t("8C", "fréquence de coupure (fc)", "Frontière d'un filtre : fc = 1 / (6,28 × R × C). La sortie y vaut 0,7 fois l'entrée.", re("fréquences? de coupure")),
  t("8D", "décade, octave", "Décade : fréquence multipliée par 10. Octave : fréquence doublée.", re("octaves?")),
  t("8E", "passe-haut", "Filtre qui laisse passer les hautes fréquences : C en série, R vers la masse.", re("passe-haut")),
  t("8G", "résonance", "Rythme propre d'une bobine et d'un condensateur associés : f0 = 1 / (6,28 × √(L × C)).", re("résonances?|résonn[\\p{L}]*")),
  t("8G", "racine carrée (√)", "Nombre qui, multiplié par lui-même, redonne le nombre de départ. √9 = 3.", re("racines? carrées?")),
  t("8G", "circuit bouchon", "Bobine et condensateur en parallèle : impédance très grande à la résonance.", re("circuits? bouchons?")),
  t("8H", "largeur de bande", "Largeur du pic de résonance, mesurée à 0,7 fois le maximum.", re("largeurs? de bande")),
  t("8H", "facteur de qualité (Q)", "Finesse d'une résonance : Q = f0 / largeur de bande.", re("facteurs? de qualité")),
  t("8I", "condensateur variable", "Condensateur à lames tournantes, réglé par le bouton d'accord.", re("condensateurs? variables?")),
  t("8J", "facteur de puissance", "Nombre entre 0 et 1 : part de U × I réellement consommée.", re("facteurs? de puissance")),
  t("9A", "onde radio", "Ce qu'émet l'antenne d'une station : elle fait naître une petite tension dans l'antenne qui la reçoit.", re("ondes? radio")),
  t("9A", "porteuse", "Sinusoïde de fréquence élevée propre à une station, qui transporte le son.", re("porteuses?")),
  t("9B", "modulation d'amplitude (AM)", "L'amplitude de la porteuse varie au rythme du son.", re("modulations?|modulée?s?|moduler|modulent")),
  t("9B", "taux de modulation", "De combien l'amplitude de la porteuse s'écarte de sa valeur de repos, en pourcentage."),
  t("9B", "surmodulation", "Taux de modulation au-delà de 100 % : l'enveloppe se replie, le son est déformé.", re("surmodulations?")),
  t("9C", "bandes latérales", "Fréquences occupées de part et d'autre de la porteuse par une station modulée.", re("bandes? latérales?")),
  t("9D", "sélectivité", "Capacité d'une radio à isoler une station de ses voisines.", re("sélectivités?")),
  t("9D", "prise", "Fil soudé à quelques spires d'une bobine, pour s'y brancher sans trop la charger."),
  t("9E", "haute impédance", "Se dit d'un écouteur ou d'une entrée qui prélève très peu de courant.", re("hautes? impédances?")),
  t("9F", "blindage", "Boîte métallique reliée à la masse, qui protège un circuit de ce qui l'entoure.", re("blind[\\p{L}]*")),
  t("10B", "sonde ×10", "Câble à pointe qui divise le signal par 10 et dérange dix fois moins le circuit mesuré.", re("sondes?")),
  t("10C", "compensation", "Réglage d'une sonde ×10 : R × C de la pointe = R × C de l'entrée.", re("compens[\\p{L}]*")),
  t("10D", "dépannage", "Recherche méthodique d'une panne : observer, alimentation d'abord, suivre le signal, une hypothèse à la fois."),
  // Niveau 2 : l'ampli de la radio.
  t2("2.1A", "haut-parleur", "Pièce qui transforme un courant en son. Pour le calcul : une résistance, souvent 8 Ω."),
  t2("2.1B", "transistor", "Pièce à trois pattes qui laisse passer un grand courant selon un petit signal de commande.", re("transistors?")),
  t2("2.1B", "composant actif", "Composant qui commande un courant pris sur l'alimentation, comme le transistor."),
  t2("2.1C", "base, collecteur, émetteur", "Les trois pattes du transistor : la base commande, le courant passe entre collecteur et émetteur.", re("collecteurs?")),
  t2("2.1C", "NPN, PNP", "Les deux familles de transistors, miroir l'une de l'autre. La flèche de l'émetteur sort du NPN, entre dans le PNP.", re("NPN|PNP", false)),
  t2("2.1C", "fiche technique", "Document du fabricant d'un composant : ordre des pattes, limites, valeurs garanties.", re("fiches? techniques?")),
  t2("2.1E", "VBE", "Tension entre base et émetteur : environ 0,65 V quand le transistor conduit.", re("VBE", false)),
  t2("2.1E", "résistance de base", "Résistance placée entre la commande et la base, pour limiter le courant de base.", re("résistances? de base")),
  t2("2.1F", "gain en courant (β)", "Rapport entre courant de collecteur et courant de base : IC = β × IB. Entre 100 et 500.", re("β|gains? en courant")),
  t2("2.1G", "bloqué, actif, saturé", "Les trois états d'un transistor : robinet fermé, entrouvert, grand ouvert.", re("satur[\\p{L}]*")),
  t2("2.1G", "VCE", "Tension entre collecteur et émetteur : elle trahit l'état du transistor.", re("VCE", false)),
  t2("2.2A", "commuter", "Faire passer une charge d'éteinte à allumée, ou l'inverse, avec un transistor bloqué ou saturé."),
  t2("2.2A", "tout ou rien", "Façon d'employer un transistor en interrupteur : bloqué ou saturé, jamais entre les deux."),
  t2("2.2B", "βmin", "Le plus petit gain en courant garanti par la fiche technique (110 pour un BC547).", re("βmin", false)),
  t2("2.2D", "VCE max", "Tension la plus haute qu'un transistor supporte entre collecteur et émetteur (45 V pour un BC547).", re("VCE max", false)),
  t2("2.2F", "appel de courant", "Pointe de courant au démarrage d'une charge : dix fois le courant normal pour une lampe froide.", re("appels? de courant")),
  t2("2.2F", "IC max", "Le plus grand courant de collecteur qu'un transistor supporte (100 mA pour un BC547).", re("IC max", false)),
  t2("2.2G", "résistance de rappel", "Résistance qui ramène une base à un niveau sûr quand plus rien ne la commande.", re("résistances? de rappel")),
  t2("2.2H", "NPN intermédiaire", "Petit NPN placé entre une commande basse tension et la base d'un PNP relié au +."),
  t2("2.3A", "tampon", "Montage qui recopie une tension sans fatiguer la source, et la fournit à la charge avec le courant qu'il faut.", re("tampons?")),
  t2("2.3B", "suiveur d'émetteur", "Transistor dont la sortie, prise sur l'émetteur, recopie la base 0,65 V plus bas. Gain en tension : 1.", re("suiveurs?")),
  t2("2.3E", "résistance de sortie", "Résistance interne que présente un montage à sa charge. Pour un suiveur : Rsource / β."),
  t2("2.3F", "point de repos", "Les tensions et les courants d'un montage quand il ne reçoit aucun signal.", re("points? de repos")),
  t2("2.3F", "polariser, polarisation", "Régler le point de repos d'un transistor avec des résistances.", re("polarisations?|polariser|polarise")),
  t2("2.3G", "pont de base", "Pont diviseur qui fixe la tension de base. Son courant vaut dix fois le courant de base.", re("ponts? de base")),
  t2("2.3I", "écrêter", "Raboter le sommet ou le creux d'un signal, quand le montage arrive au bout de sa course.", re("écrêt[\\p{L}]*")),
  t2("2.4E", "dérive", "Changement lent et involontaire d'un courant ou d'une tension, souvent dû à la température."),
  t2("2.4E", "effet Early", "Petit défaut du transistor : son courant monte légèrement quand VCE augmente.", re("Early", false)),
  t2("2.4F", "monté en diode", "Transistor dont le collecteur est relié à la base : il se comporte comme une diode.", re("monté en diode")),
  t2("2.4F", "courant de programmation", "Courant imposé au premier transistor d'un miroir, par une résistance.", re("courants? de programmation")),
  t2("2.4F", "miroir de courant", "Deux transistors identiques soumis à la même VBE : le second recopie le courant du premier.", re("miroirs? de courant")),
  t2("2.4G", "appariés", "Se dit de deux transistors triés ou fabriqués ensemble pour avoir la même VBE.", re("appari[\\p{L}]*")),
  t2("2.5A", "résistance de collecteur (RC)", "Résistance entre le + et le collecteur : elle transforme les variations de courant en variations de tension."),
  t2("2.5B", "émetteur commun", "Étage qui agrandit la tension : entrée sur la base, sortie sur le collecteur, gain RC / RE, sortie inversée.", re("émetteurs? communs?")),
  t2("2.5C", "re", "Petite résistance interne de l'émetteur : 25 / IC ohms, avec IC en milliampères."),
  t2("2.5D", "distorsion", "Déformation d'un signal : la sortie n'a plus la forme de l'entrée.", re("distorsions?")),
  t2("2.5G", "condensateur de découplage", "Condensateur qui offre au signal un chemin facile vers la masse, sans toucher au continu."),
  t2("2.5J", "exponentielle", "Croissance qui multiplie à chaque pas au lieu d'ajouter."),
  // Mots réservés aux sections suivantes : interdits tant que leur leçon n'est pas passée.
  ...(["conductance", "siemens", "logarithmique", "Norton"] as const)
    .map((m) => t(null, m, "", re(`${m}[\\p{L}]*`))),
];

/** Rang de lecture d'une leçon dans son niveau : section, puis lettre. */
export const rangLecon = (ref: string, section: number) => section * 100 + ref.charCodeAt(ref.length - 1);
/** Rang d'un repère : « 3B » au niveau 1, « 2.3B » aux niveaux suivants. */
export const rangRef = (ref: string) => rangLecon(ref, Number(ref.replace(/^\d+\./, "").slice(0, -1)));

/** Tout le texte qu'un joueur lit dans une leçon, hors annonce de la leçon suivante. */
export function texteLecon(l: Lecon): string {
  const out: string[] = [l.title, l.goal];
  for (const e of l.ecrans) {
    for (const [k, v] of Object.entries(e)) {
      if (k === "k" || k === "schema" || k === "labo" || k === "but" || k === "suite") continue;
      if (typeof v === "string") out.push(v);
      else if (Array.isArray(v)) out.push(...v.filter((x): x is string => typeof x === "string"));
    }
  }
  return out.join("\n");
}

/** Les mots déjà expliqués quand on lit cette leçon, du plus récent au plus ancien. */
export function lexiqueJusqua(niveau: number, l: Lecon): Terme[] {
  const r = rangLecon(l.ref, l.section);
  return LEXIQUE.filter((x) => x.ref && x.def && (x.niveau < niveau || (x.niveau === niveau && rangRef(x.ref) <= r)))
    .sort((a, b) => b.niveau - a.niveau || rangRef(b.ref!) - rangRef(a.ref!));
}
