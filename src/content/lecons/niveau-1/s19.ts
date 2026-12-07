/** Section 1.9 du livre : autres composants passifs. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

export const S19: Lecon[] = [
  {
    ref: "1.9.1",
    section: 9,
    title: "Interrupteurs et relais",
    minutes: 14,
    goal: "Reconnaître les types d'interrupteurs, câbler une logique ET / OU avec des contacts, et savoir quand utiliser un relais.",
    ecrans: [
      notion("Des composants banals mais partout", [
        "Le livre termine le chapitre 1 par un tour rapide des composants passifs « annexes » : interrupteurs, relais, connecteurs, voyants, composants variables. Banals, mais présents dans presque tous les appareils.",
        "Les interrupteurs à levier (**toggle**) existent en plusieurs configurations selon le nombre de **pôles** (circuits commandés) et de **directions** (positions) : **SPST** (unipolaire, une direction), **SPDT** (unipolaire, deux directions : un **inverseur**), **DPDT** (bipolaire, deux directions). En français on dit souvent « simple allumage », « inverseur », « double inverseur ».",
        "Ils sont toujours « **coupe avant de fermer** » (break before make) : le contact mobile ne touche jamais les deux bornes à la fois.",
      ]),
      notion("Poussoirs, rotatifs et autres", [
        "Les **poussoirs** donnent un contact **momentané** : **NO** (normalement ouvert, ferme quand on appuie) ou **NC** (normalement fermé). En électricité industrielle : forme **A** (NO), forme **B** (NC), forme **C** (inverseur).",
        "Les **commutateurs rotatifs** ont de nombreux pôles et positions. Type **court-circuitant** (ferme avant de couper) : évite qu'une entrée reste en l'air entre deux positions. Type **non court-circuitant** : indispensable si les lignes commutées ne doivent jamais se toucher.",
        "Le **codeur rotatif** ne donne pas une position mais une suite d'impulsions par cran (16 à 200 par tour). Sur les cartes, de petits **interrupteurs DIP** ou des **cavaliers** servent aux réglages « une fois pour toutes ».",
      ]),
      piege("Petits signaux : contacts dorés", [
        "Tout interrupteur a un courant et une tension maximaux (par exemple 150 V et 5 A). Les **charges inductives** raccourcissent fortement sa vie, à cause de l'**arc** à l'ouverture (souviens-toi de la diode de roue libre, 1.6.7).",
        "Rester sous les maximums est toujours permis, avec **une exception** : beaucoup d'interrupteurs comptent sur un courant important pour **nettoyer l'oxyde** de leurs contacts. Pour commuter de **faibles signaux**, prends un modèle prévu pour la « **commutation sèche** », à contacts **dorés**, sinon le contact sera bruité et intermittent.",
      ]),
      notion("Exemple du livre : l'alarme de portière", [
        "On veut un buzzer qui sonne si le conducteur est **assis** et qu'une **portière est ouverte**. Chaque porte et le siège ont un interrupteur normalement ouvert (fermé quand la porte est ouverte, ou quand on s'assoit).",
        "Solution : le **siège en série** avec les **deux portes en parallèle**. Le buzzer sonne si (porte gauche **OU** porte droite) **ET** siège.",
        "Série = **ET**, parallèle = **OU** : c'est déjà de la **logique**. On la retrouvera avec des transistors (niveaux 2 et 3) et en électronique numérique.",
      ]),
      labo("Dresse la table de vérité", "portiere", "Essaie les **8 combinaisons** des trois interrupteurs et note quand le buzzer sonne.", { but: "table" }),
      qcm("Combien de combinaisons font sonner le buzzer ?", ["1", "2", "3", "4"], 2,
        "Siège fermé, et au moins une porte : G seule, D seule, ou les deux. Trois combinaisons sur huit."),
      notion("Le va-et-vient", [
        "Circuit classique de l'électricien : allumer ou éteindre une lampe de plafond depuis **chacune des deux entrées** d'une pièce. Deux **inverseurs** (SPDT), reliés par deux fils appelés **navettes**.",
        "La lampe s'allume quand les deux inverseurs sont « du même côté ». Basculer **n'importe lequel** change donc l'état de la lampe.",
      ]),
      labo("Commande depuis les deux portes", "va-et-vient", "Allume et éteins la lampe depuis **chacun** des deux inverseurs.", { but: "deux" }),
      exemple("Exercice 1.36 : N interrupteurs", "Tout électricien sait câbler une lampe commandée par N interrupteurs. Comment ?", [
        "On garde les **deux inverseurs** (SPDT) aux extrémités, comme dans le va-et-vient.",
        "Entre eux, sur les deux navettes, on intercale **N − 2 doubles inverseurs** (DPDT) câblés en **croisement** : dans une position ils laissent passer les navettes tout droit, dans l'autre ils les **croisent**.",
        "Croiser les navettes inverse l'état de la lampe : chaque interrupteur, quel qu'il soit, la fait basculer. En France, cet interrupteur intermédiaire s'appelle un **permutateur**.",
      ]),
      notion("Les relais", [
        "Un **relais** est un interrupteur **commandé électriquement** : une bobine attire une armature qui ferme les contacts quand assez de courant passe. Il en existe des **bistables** (à verrouillage) et **pas à pas** ; bobines de 3 à 115 V, continu ou alternatif.",
        "Le **relais statique** (SSR) : un interrupteur à semi-conducteur commandé par une LED. Plus fiable, rapide, **sans rebond** de contact, il commute souvent l'alternatif intelligemment (au passage à zéro de la tension, et coupe au zéro du courant). Plus cher.",
        "Usages : commande **à distance**, commutation de **forte tension ou fort courant**, avec **isolation électrique complète** entre la commande et le circuit commandé. Pour commuter des signaux dans un circuit, on utilisera plutôt des **transistors** (niveaux 2 et 3).",
      ]),
      calcul("Une bobine de relais 12 V fait 400 Ω. Quel courant de commande demande-t-elle ?", 0.03, "A",
        "I = V / R.",
        ["I = 12 / 400 = **30 mA**.", "C'est trop pour une sortie logique : il faudra un transistor (et sa diode de roue libre)."]),
      radio("Module « Marche / arrêt »", [
        "Ta radio reçoit un **interrupteur SPST** sur l'alimentation de l'amplificateur, et un **commutateur de gamme** qui permettra plus tard de choisir entre deux bobines (PO et GO).",
      ]),
      bilan(
        "**SPST, SPDT, DPDT** ; poussoirs **NO/NC** ; rotatifs court-circuitants ou non ; codeurs.",
        "Charge inductive = arc ; petits signaux = contacts **dorés** (commutation sèche).",
        "Série = **ET**, parallèle = **OU** ; va-et-vient = deux inverseurs.",
        "**Relais** : commande à distance, forte puissance, **isolation** ; SSR sans rebond.",
      ),
    ],
  },
  {
    ref: "1.9.3",
    section: 9,
    title: "Connecteurs, voyants et composants variables",
    minutes: 14,
    goal: "Choisir un connecteur adapté, calculer la résistance d'un voyant à LED, et utiliser correctement potentiomètres et composants variables.",
    ecrans: [
      notion("Les connecteurs, maillon faible", [
        "Faire entrer et sortir les signaux, distribuer l'alimentation, rendre les cartes démontables : c'est le rôle des **connecteurs**, élément essentiel… et souvent **le moins fiable** d'un appareil. Il en existe des dizaines de milliers de modèles.",
        "**Un fil** : douilles et fiches **banane** (multimètres, alimentations), bornes à vis. **Blindés** : on transporte les signaux en **câble coaxial** pour éviter le couplage capacitif ; le roi est le **BNC**, qui se verrouille d'un quart de tour et connecte la masse et le signal en même temps (cousins : TNC, N, SMA, SMB, LEMO, MHV et SHV en haute tension).",
        "**Multibroches** : cordon secteur IEC, Sub-D, connecteurs pour câble en nappe ; **connecteurs de bord de carte** (barrettes mémoire).",
      ]),
      piege("Le hall de l'infamie", [
        "Le livre épingle quelques mauvais connecteurs. La fiche **RCA** (« phono ») de l'audio : le **signal se connecte avant la masse** quand on la branche, et les contacts sont médiocres. Tu as sûrement entendu le « ploc » qui va avec !",
        "La fiche **F** de la télévision utilise le fil central nu du coaxial comme broche. À éviter aussi : les connecteurs qui ne supportent pas une chute, ceux sans verrouillage, le chatterton, les supports de circuits intégrés bon marché, les potentiomètres bobinés de faible valeur.",
      ]),
      notion("Les voyants", [
        "Pour afficher une valeur : galvanomètre à aiguille ou afficheur numérique, et de plus en plus un **écran** (LCD, LED) qui dessine le « cadran » voulu sous la commande d'un microcontrôleur.",
        "Les voyants à lampe ont laissé la place aux **LED**. Électriquement, une LED est une diode, mais avec une chute de **1,5 à 2 V** (rouge, orange, certains verts) et environ **3,6 V** (bleu, vert brillant ; le blanc est une LED bleue avec un revêtement jaune). **2 à 10 mA** suffisent pour bien voir.",
        "Comme toute diode, une LED se commande **en courant** : il lui faut une **résistance série**. R = (V alim − Vf) / I.",
      ], { schema: "led-serie" }),
      calcul("Voyant rouge (Vf = 1,8 V) sur 5 V, à 10 mA. Quelle résistance ?", 320, "Ω",
        "R = (5 − 1,8) / 0,010.",
        ["R = 3,2 / 0,01 = **320 Ω**.", "On prend la valeur normalisée au-dessus : **330 Ω** (9,7 mA)."], { tol: 0.04 }),
      labo("Allume tes voyants", "led", "Choisis une résistance pour qu'une LED **rouge** sur **5 V** reçoive entre **5 et 10 mA**.", {
        but: "rouge",
        texte: ["Essaie aussi une LED bleue sur 3,3 V : que se passe-t-il ?"],
      }),
      labo("Le bleu sur 9 V", "led", "LED **bleue** (3,4 V) sur **9 V** : trouve une résistance qui donne entre 2 et 10 mA.", { but: "bleu" }),
      notion("Les résistances variables", [
        "**Potentiomètres** de façade (carbone, cermet, plastique ; multitours à cadran pour la précision ; « jumelés » à plusieurs pistes sur un axe) et **ajustables** sur carte, pour les réglages « une fois pour toutes ». Conseil du livre : **résiste à la tentation** d'en mettre partout, préfère une bonne conception.",
        "Il existe des **potentiomètres numériques** (jusqu'à 1 024 pas, parfois non volatils) pour régler le volume avec une télécommande.",
      ], { schema: "potentiometre" }),
      piege("Pas de potentiomètre à la place d'une résistance précise", [
        "Un potentiomètre est moins **stable** qu'une bonne résistance à 1 %, et sa **résolution** est faible : impossible de le régler finement.",
        "S'il faut une valeur précise et réglable, mets une **résistance fixe à 1 %** qui fait l'essentiel, en série avec un **petit ajustable**. Ou une série de résistances précises, la dernière (la plus petite) choisie pour tomber juste.",
      ]),
      exemple("Exemple du livre : 23,4 kΩ réglables", "Il te faut 23,4 kΩ précis et ajustable. Comment faire ?", [
        "Prends la valeur normalisée à 1 % juste en dessous : **22,6 kΩ**.",
        "Ajoute en série un ajustable de **2 kΩ** : la plage couvre 22,6 à 24,6 kΩ.",
        "L'ajustable ne porte que 1/12 de la résistance : sa dérive ne compte presque plus, et un tour de vis représente peu de chose.",
      ]),
      notion("Condensateurs, bobines et transformateurs variables", [
        "**Condensateurs variables** : petites valeurs (jusqu'à environ 1 000 pF), surtout en radio. C'est le C1 de ta radio ! Une diode en inverse sert aussi de condensateur commandé en tension : la **varicap** (varactor), clé des boucles à verrouillage de phase et du contrôle automatique de fréquence.",
        "**Bobines variables** : un noyau qu'on enfonce dans la bobine, plage d'environ 2:1. Ancêtre amusant : le **variomètre**, une bobine tournant dans une autre, de 4 fois l'inductance d'une seule jusqu'à zéro.",
        "**Autotransformateur variable** (« Variac ») : un seul enroulement à curseur, 0 à 135 V depuis 115 V (environ 0 à 260 V depuis 230 V). Parfait pour tester un appareil sous une tension secteur basse ou haute.",
      ]),
      piege("Un Variac n'isole pas", [
        "Un autotransformateur n'a **qu'un enroulement** : sa sortie **n'est pas isolée** du secteur, contrairement à un vrai transformateur. Un point « à 0 V » en sortie peut être relié à la phase.",
      ]),
      qcm("Dans un variomètre, chaque bobine vaut L. Pourquoi l'inductance totale peut-elle atteindre 4L ?", ["Les résistances s'ajoutent", "Les deux flux s'ajoutent : le couplage double le flux dans chaque bobine, et il y a deux bobines", "C'est une erreur du livre", "Le noyau de fer multiplie par 4"], 1,
        "Bobines en série parfaitement couplées et dans le même sens : L + L + 2M avec M = L, soit 4L. Dans le sens opposé, les flux s'annulent : zéro."),
      radio("Module « Façade »", [
        "Ta radio reçoit son **voyant de marche** (LED rouge et 1,5 kΩ, vu en 1.2) et le **condensateur variable** d'accord de 30 à 365 pF. Le potentiomètre de volume de 1.2 complète la façade.",
      ]),
      bilan(
        "Connecteurs : banane, **BNC** (coaxial), multibroches ; méfie-toi du RCA et du F.",
        "LED : Vf de **1,8 V** (rouge) à **3,4 V** (bleu) ; **R = (V − Vf) / I**, 2 à 10 mA.",
        "Précision réglable : **résistance 1 % + petit ajustable**, jamais un potentiomètre seul.",
        "Condensateurs variables, **varicap**, bobines à noyau, **Variac** (non isolé).",
      ),
    ],
  },
];
