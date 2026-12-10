/** Section 1 · Démarrer : le radio-club, le projet de radio et la lecture d'un schéma. */
import { type Lecon, bilan, exemple, notion, piege, qcm, radio } from "../types";

export const DEMARRER: Lecon[] = [
  {
    ref: "1A",
    section: 1,
    title: "Bienvenue au radio-club",
    minutes: 8,
    goal: "Découvrir le projet du niveau (un récepteur AM construit module par module), la façon de travailler du club et le réflexe de l'ordre de grandeur.",
    ecrans: [
      radio("Le projet : un récepteur qui marche sans prise", [
        "Le radio-club d'Ohmnia te confie un projet : monter, pièce après pièce, un **récepteur AM**. Une antenne, un circuit d'accord, une diode, un écouteur… puis un petit amplificateur, une façade et une alimentation.",
        "Chaque section du niveau t'apporte un **module** de ce poste. Tu ne l'auras pas d'un coup : tu le mérites en battant le boss de chaque section.",
        "À la fin, la certification te demande d'assembler le tout. Si chaque module est juste, la radio parle.",
      ], { schema: "radio-plan", legende: "Le poste du club, de l'antenne au haut-parleur. Chaque bloc est un module à gagner." }),
      notion("Pourquoi commencer par une radio ?", [
        "Un poste AM fait travailler **presque tout** ce qu'un électronicien manipule au quotidien : résistances, condensateurs, bobines, diodes, signaux qui varient, filtres, mesures.",
        "Surtout, il donne une **raison** à chaque formule. Une résonance n'est plus un exercice : c'est la station que tu entends ou que tu rates.",
        "Le récepteur à diode a aussi une belle histoire : au début de la radio, des amateurs écoutaient des émissions avec un cristal, une aiguille et un fil tendu dans le jardin. Ton poste est un descendant de ces montages.",
      ]),
      qcm("Qu'est-ce qui rend un poste AM intéressant pour apprendre ?", [
        "Il ne contient qu'un seul type de composant",
        "Il mobilise presque toutes les bases, et chaque valeur a une conséquence audible",
        "Il se monte sans aucun calcul",
        "Il fonctionne uniquement sur le secteur",
      ], 1, "Accord, détection, filtrage, alimentation, mesure : tout y passe, et une erreur s'entend tout de suite."),
      notion("Le réflexe du club : l'ordre de grandeur d'abord", [
        "Au club, on ne sort pas la calculatrice avant d'avoir une **estimation**. « 9 V dans 1 kΩ ? Une dizaine de milliampères. » Si le calcul précis donne 900 mA, tu sais qu'il y a une erreur quelque part.",
        "Les composants courants ne sont pas précis au millième : une résistance ordinaire est garantie à **±5 %** ou **±1 %**, un condensateur souvent à **±10 %** ou **±20 %**.",
        "Un montage bien pensé **tolère** ces écarts. Vise la valeur normalisée la plus proche, et vérifie que le circuit marche encore aux deux bouts de la tolérance.",
      ]),
      qcm("Ton calcul donne 2 186 Ω pour une résistance de voyant. Que fais-tu ?", [
        "Je cherche une résistance de 2 186 Ω exactement",
        "Je prends 2,2 kΩ, la valeur normalisée voisine, et je vérifie que le courant reste correct",
        "J'assemble quatre résistances pour tomber pile",
        "Je recommence le calcul avec plus de décimales",
      ], 1, "2,2 kΩ est à moins de 1 % de la cible, bien moins que la tolérance de la résistance elle-même."),
      piege("Le piège des unités", [
        "La moitié des erreurs de débutant ne sont pas des erreurs de physique, mais d'**unités** : des kilo-ohms pris pour des ohms, des milliampères pour des ampères.",
        "Habitude du club : écris toujours l'unité **à côté du nombre**, et convertis tout en unités de base (V, A, Ω, F, H, s) avant de calculer.",
        "Attention à la casse : **m** (milli, 10⁻³) n'a rien à voir avec **M** (méga, 10⁶).",
      ]),
      exemple("Comment se joue une leçon", "Les écrans que tu vas rencontrer, et ce qu'ils attendent de toi.", [
        "**Notion** : une idée, souvent avec un schéma. Lis, regarde, continue.",
        "**Question** et **Calcul** : il faut trouver pour avancer. Chaque erreur coûte une étoile en fin de leçon ; l'indice s'ouvre après une erreur, la solution après deux.",
        "**Exemple guidé** : un problème du club résolu étape par étape. Essaie de deviner l'étape suivante avant de cliquer.",
        "**Labo** : un petit circuit vivant. Tourne les réglages jusqu'à atteindre le but.",
        "**Fil rouge** : ce que la leçon apporte à ta radio.",
      ]),
      bilan(
        "Le fil rouge du niveau : un **récepteur AM**, un module par section, assemblé à la certification.",
        "**Estimer avant de calculer** : l'ordre de grandeur détecte les erreurs grossières.",
        "Les composants ont une **tolérance** (1 %, 5 %, 10 %…) : un bon montage la supporte.",
        "Toujours l'**unité** à côté du nombre ; m ≠ M.",
      ),
    ],
  },
  {
    ref: "1B",
    section: 1,
    title: "Lire et dessiner un schéma",
    minutes: 10,
    goal: "Lire un schéma sans contresens : nœuds, croisements, masse, sens de lecture, et passer du schéma à la plaque d'essai.",
    ecrans: [
      notion("Un schéma dit qui est relié à qui", [
        "Un schéma n'est pas une photo du montage : il indique seulement **quels points sont reliés**. La longueur et la forme des traits ne comptent pas.",
        "Tout ce qui est relié par des traits, sans composant entre eux, forme un **nœud** : un seul point électrique, à une seule tension.",
        "Croisement **avec un point** : les fils sont reliés. Croisement **sans point** : ils se passent par-dessus sans se toucher.",
      ], { schema: "schema-regles" }),
      qcm("Deux traits se croisent sur un schéma, sans point au croisement. Ils sont :", [
        "Reliés",
        "Isolés l'un de l'autre",
        "Reliés seulement si le trait est épais",
        "En court-circuit",
      ], 1, "Sans point, pas de contact. Beaucoup de dessinateurs évitent même les croisements en « + » pour lever le doute."),
      notion("La masse, référence de toutes les tensions", [
        "Une tension se mesure toujours **entre deux points**. Pour simplifier, on choisit un point commun à tout le circuit, la **masse** (symbole en râteau ou en triangle), et on donne les tensions par rapport à elle.",
        "Quand on dit « le point B est à 3 V », on sous-entend : **3 V entre B et la masse**.",
        "Les symboles de masse dessinés à plusieurs endroits sont tous **reliés entre eux**, même si aucun fil n'est tracé. Pareil pour deux étiquettes « +9V ».",
      ], { schema: "symboles" }),
      qcm("Sur le schéma de la radio, trois symboles de masse apparaissent à trois endroits. Ils sont :", [
        "Trois points indépendants",
        "Un seul et même nœud",
        "Reliés seulement à la pile",
        "Reliés seulement s'il y a un fil dessiné",
      ], 1, "Un symbole de masse, c'est une façon d'éviter de tirer le même fil partout : tous les symboles sont un seul nœud."),
      notion("Le sens de lecture", [
        "Par habitude, un schéma se lit **de gauche à droite** : le signal arrive à gauche (l'antenne de ta radio), il ressort à droite (le haut-parleur). Les tensions d'alimentation sont en haut, la masse en bas.",
        "On nomme souvent **Ve** (ou Vin) le signal que l'on **applique** à l'entrée, et **Vs** (ou Vout) celui que le circuit **produit** en sortie.",
        "Ce n'est qu'une convention, mais elle rend un schéma lisible en un coup d'œil.",
      ]),
      qcm("Sur un schéma de préampli, Ve est à gauche et Vs à droite. Laquelle est imposée de l'extérieur ?", [
        "Vs",
        "Ve",
        "Les deux",
        "Aucune",
      ], 1, "On applique Ve ; Vs est la réponse du circuit."),
      notion("Du schéma à la plaque d'essai", [
        "La **plaque d'essai** permet de monter un circuit sans souder. Dans chaque demi-colonne de cinq trous, les trous sont reliés ; les longues lignes des bords servent de **rails** d'alimentation.",
        "La règle de traduction : **un nœud du schéma = une rangée de la plaque** (ou un rail). Toutes les pattes qui touchent ce nœud vont dans la même rangée.",
        "Le piège classique : une résistance posée avec ses deux pattes dans **la même rangée** est court-circuitée, elle ne sert à rien.",
      ], { schema: "breadboard" }),
      qcm("Tu poses une résistance avec ses deux pattes dans la même rangée de cinq trous. Résultat ?", [
        "Elle fonctionne normalement",
        "Elle est court-circuitée : ses deux bornes sont au même nœud",
        "Elle chauffe deux fois plus",
        "Elle devient un condensateur",
      ], 1, "Les trous de la rangée sont reliés entre eux : les deux pattes sont au même potentiel, aucun courant ne la traverse."),
      bilan(
        "Un schéma montre les **liaisons**, pas la forme du montage. Un **nœud** = un seul point électrique.",
        "Croisement **avec point** : relié. **Sans point** : isolé.",
        "« Tension en un point » = **par rapport à la masse** ; toutes les masses sont un seul nœud.",
        "Plaque d'essai : **un nœud = une rangée**. Deux pattes dans la même rangée = court-circuit.",
      ),
    ],
  },
];
