/** Section 8 · Fréquence : impédance, filtres et résonance, pour accorder et nettoyer la radio. */
import { type Lecon, bilan, calcul, exemple, labo, notion, piege, qcm, radio } from "../types";

const TAU = 2 * Math.PI;

export const FREQUENCE: Lecon[] = [
  {
    ref: "8A",
    section: 8,
    title: "La réactance, une résistance qui dépend de la fréquence",
    minutes: 12,
    goal: "Calculer la réactance d'un condensateur et d'une bobine, et prévoir de tête comment ils se comportent en basse et en haute fréquence.",
    ecrans: [
      notion("Une sinusoïde dans un condensateur", [
        "Applique une sinusoïde d'amplitude U et de fréquence f à un condensateur. Comme I = C·dU/dt, le courant est lui aussi sinusoïdal, et son amplitude vaut **U × 2πfC**.",
        "Le rapport U / I vaut donc **1 / (2πfC)**. Il se mesure en ohms : c'est la **réactance** du condensateur, notée **Xc**.",
        "Plus la fréquence monte, plus Xc baisse : un condensateur est presque un **fil** en haute fréquence et presque un **circuit ouvert** en continu.",
      ], { formule: "Xc = 1 / (2πfC)" }),
      notion("Et dans une bobine", [
        "Avec U = L·dI/dt, la bobine fait l'inverse : son rapport U / I vaut **2πfL**, la réactance **XL**.",
        "XL **monte** avec la fréquence : une bobine est presque un fil en continu et presque un circuit ouvert en haute fréquence.",
        "Résistance, réactance et leur combinaison, l'**impédance** (notée Z), s'expriment toutes en ohms. On verra en 8D comment les combiner proprement.",
      ], { schema: "valeurs", formule: "XL = 2πfL" }),
      calcul("Quelle est la réactance d'un condensateur de 100 nF à 1 kHz ?", 1 / (TAU * 1e3 * 100e-9), "Ω",
        "Xc = 1 / (2πfC).",
        ["Xc = 1 / (6,28 × 1 000 × 10⁻⁷).", "Xc ≈ **1,59 kΩ**."], { tol: 0.02 }),
      calcul("Quelle est la réactance de ta self d'antenne de 240 µH à 1 MHz ?", TAU * 1e6 * 240e-6, "Ω",
        "XL = 2πfL.",
        ["XL = 6,28 × 10⁶ × 240 × 10⁻⁶.", "XL ≈ **1,51 kΩ**."], { tol: 0.02 }),
      calcul("Le condensateur de liaison de 1 µF reçoit 0,5 V efficaces de son à 200 Hz. Quel courant efficace le traverse ?", 0.5 * TAU * 200 * 1e-6, "A",
        "I = U / Xc = U × 2πfC.",
        ["Xc = 1 / (6,28 × 200 × 10⁻⁶) ≈ 796 Ω.", "I ≈ 0,5 / 796 ≈ **0,63 mA**."], { tol: 0.03 }),
      qcm("On double la fréquence. La réactance d'un condensateur…", ["Double", "Est divisée par deux", "Ne change pas", "Est divisée par quatre"], 1,
        "Xc = 1/(2πfC) : inversement proportionnelle à f."),
      piege("Un condensateur ne consomme pas de puissance", [
        "Le courant dans un condensateur (ou une bobine idéale) est **décalé d'un quart de période** par rapport à la tension. Pendant une moitié du temps il absorbe de l'énergie, pendant l'autre il la rend.",
        "En moyenne, la puissance est nulle : un condensateur parfait ne chauffe pas, quel que soit le courant qui le traverse (section 8F).",
      ]),
      bilan(
        "**Xc = 1/(2πfC)** : baisse avec f. En continu, C est un circuit ouvert.",
        "**XL = 2πfL** : monte avec f. En continu, L est un fil.",
        "Réactance et impédance s'expriment en **ohms**.",
      ),
    ],
  },
  {
    ref: "8B",
    section: 8,
    title: "Filtres RC : passe-bas et passe-haut",
    minutes: 14,
    goal: "Calculer le gain et le déphasage d'un filtre RC, placer sa fréquence de coupure, et savoir ce qu'il fait une décade plus loin.",
    ecrans: [
      notion("Un diviseur qui change avec la fréquence", [
        "Remplace la résistance du bas d'un pont diviseur par un condensateur : c'est un **passe-bas**. Aux basses fréquences, Xc est énorme et tout passe ; aux hautes, Xc s'effondre et la sortie part à la masse.",
        "Échange R et C (condensateur en série, résistance à la masse) : c'est un **passe-haut**, qui bloque le continu et laisse passer les hautes fréquences.",
        "Attention : on ne peut pas simplement additionner R et Xc. Les tensions sur R et sur C sont décalées d'un quart de période ; elles s'ajoutent comme les côtés d'un **triangle rectangle**.",
      ], { schema: "passe-bas" }),
      notion("La fréquence de coupure", [
        "Le point remarquable est celui où **Xc = R**. Il tombe à **fc = 1 / (2πRC)**.",
        "À fc, la sortie vaut **1/√2 ≈ 0,707** de l'entrée : **−3 dB**, la moitié de la puissance. Le déphasage y vaut **45°**.",
        "Pour un passe-bas : |H| = 1 / √(1 + (f/fc)²). Pour un passe-haut : |H| = (f/fc) / √(1 + (f/fc)²).",
      ], { formule: "fc = 1 / (2πRC)", sous: "|H| = 1/√(1 + (f/fc)²) pour le passe-bas" }),
      calcul("Passe-bas avec R = 4,7 kΩ et C = 10 nF. Fréquence de coupure ?", 1 / (TAU * 4700 * 10e-9), "Hz",
        "fc = 1 / (2πRC).",
        ["RC = 4 700 × 10⁻⁸ = 47 µs.", "fc = 1 / (6,28 × 47 × 10⁻⁶) ≈ **3,39 kHz**."], { tol: 0.02 }),
      labo("Place le coude à 1 kHz", "filtre-rc", "Choisis R et C pour un coude à **1 kHz** (à 5 % près).", { but: "fc1k" }),
      notion("Loin du coude", [
        "Bien au-dessus de fc, un passe-bas atténue **proportionnellement à la fréquence** : 10 fois plus haut, 10 fois moins (−20 dB) ; 2 fois plus haut, 2 fois moins (−6 dB).",
        "On dit que la pente vaut **−20 dB par décade**, ou **−6 dB par octave**. Bien en dessous de fc, il ne touche à rien.",
        "Sur des échelles logarithmiques (diagramme de **Bode**), la courbe ressemble à deux droites qui se rejoignent au coude.",
      ]),
      labo("Une décade au-dessus", "filtre-rc", "En passe-bas, place le curseur de fréquence **10 fois au-dessus du coude**. Lis le gain et la phase.", { but: "decade" }),
      calcul("Un passe-bas coupe à 3 kHz. Quel gain, en dB, à 30 kHz (environ) ?", -20, "dB",
        "Une décade au-dessus du coude.",
        ["30 kHz = 10 × fc.", "|H| ≈ 1/10, soit **−20 dB** (exactement −20,04 dB)."], { tol: 0.03 }),
      qcm("Au coude d'un filtre RC du premier ordre, le déphasage vaut :", ["0°", "45°", "90°", "180°"], 1,
        "Quand Xc = R, les deux tensions du triangle sont égales : l'angle vaut 45°."),
      radio("Atelier radio : couper le sifflement", [
        "Après le détecteur, il reste un peu de porteuse et des sifflements aigus. Un passe-bas qui coupe vers **5 kHz** garde la voix et la musique de la radio AM et adoucit le reste.",
        "Avec R = 10 kΩ, il faut C = 1 / (2π × 10⁴ × 5 000) ≈ **3,3 nF**.",
      ]),
      bilan(
        "Passe-bas : R puis C à la masse. Passe-haut : C puis R à la masse.",
        "**fc = 1/(2πRC)** : −3 dB, 45°.",
        "Loin du coude : **−20 dB/décade** = −6 dB/octave.",
      ),
    ],
  },
  {
    ref: "8C",
    section: 8,
    title: "Liaison, attaque et charge des filtres",
    minutes: 13,
    goal: "Dimensionner un condensateur de liaison, estimer l'affaissement d'une impulsion, et éviter qu'un filtre soit faussé par ce qui l'entoure.",
    ecrans: [
      notion("Le condensateur de liaison est un passe-haut", [
        "Le condensateur qui relie deux étages forme, avec la résistance d'entrée de l'étage suivant, un **passe-haut**. Il bloque le continu… et risque de couper les graves.",
        "Règle : placer fc **bien en dessous** de la plus basse fréquence utile. Pour l'audio de la radio (qui descend vers 100 Hz en AM), une coupure à quelques hertz ou dizaines de hertz.",
      ], { schema: "passe-haut" }),
      calcul("Liaison vers une entrée de 22 kΩ, coupure visée à 10 Hz. Quelle capacité ?", 1 / (TAU * 10 * 22e3), "F",
        "C = 1 / (2π × fc × R).",
        ["C = 1 / (6,28 × 10 × 22 000).", "C ≈ **0,72 µF** : on prend 1 µF."], { tol: 0.03 }),
      labo("Dimensionne la liaison", "filtre-rc", "En **passe-haut** avec **R = 10 kΩ**, choisis C pour un coude entre **3 et 5,5 Hz**.", { but: "liaison" }),
      notion("Sur des impulsions : l'affaissement", [
        "Un passe-haut laisse passer le front d'une impulsion, puis la sortie **redescend** pendant le plateau : le condensateur se charge.",
        "Si la durée de l'impulsion est petite devant τ = RC, l'affaissement relatif vaut à peu près **durée / τ**.",
      ]),
      calcul("Une impulsion de 2 ms traverse une liaison de 22 kΩ et 1 µF. Affaissement relatif, environ ?", 2e-3 / 22e-3, "",
        "Durée / τ.",
        ["τ = 22 000 × 10⁻⁶ = 22 ms.", "2 / 22 ≈ **0,09**, soit 9 %."], { tol: 0.03 }),
      notion("Ce que le filtre impose autour de lui", [
        "Un filtre n'est pas isolé : la **source** qui l'attaque a une résistance de sortie, et la **charge** qui le suit a une résistance d'entrée.",
        "La résistance de source s'**ajoute** au R du filtre ; la charge se met **en parallèle** sur sa sortie. Les deux déplacent le coude et peuvent réduire le gain.",
        "Règle du club, la même que pour les ponts : source au moins **10 fois plus faible** que l'impédance du filtre, charge au moins **10 fois plus forte**.",
      ]),
      exemple("Un passe-bas derrière le préampli", "Le préampli de la radio a 1 kΩ de résistance de sortie ; l'ampli qui suit a 47 kΩ d'entrée. Quelles valeurs pour un passe-bas à 5 kHz ?", [
        "R du filtre ≥ 10 × 1 kΩ = 10 kΩ, pour que la source compte peu.",
        "R du filtre ≤ 47 kΩ / 10 ≈ 4,7 kΩ pour que la charge compte peu… contradiction !",
        "On transige : R = 6,8 kΩ, en acceptant quelques pour cent d'erreur de chaque côté, et on inclut la source dans le calcul (R totale ≈ 7,8 kΩ).",
        "C = 1 / (2π × 7 800 × 5 000) ≈ 4,1 nF, soit **3,9 nF**. Si la précision comptait vraiment, on intercalerait un étage tampon (niveau 2).",
      ]),
      qcm("Pour qu'un second filtre RC ne charge pas le premier, son impédance doit être :", [
        "Égale à celle du premier", "Environ 10 fois plus grande", "10 fois plus petite", "Peu importe",
      ], 1, "Le second étage est la charge du premier : il doit être nettement plus « léger »."),
      bilan(
        "Liaison = **passe-haut** : fc bien sous la plus basse fréquence utile.",
        "Impulsion courte : affaissement ≈ **durée / τ**.",
        "Source ×10 plus faible, charge ×10 plus forte que le filtre ; sinon, on les compte dans le calcul.",
      ),
    ],
  },
  {
    ref: "8D",
    section: 8,
    title: "Nombres complexes et loi d'Ohm généralisée",
    minutes: 14,
    goal: "Représenter tensions et courants sinusoïdaux par des nombres complexes, et calculer n'importe quel circuit R, L, C comme un circuit de résistances.",
    ecrans: [
      notion("Une flèche qui tourne", [
        "Une sinusoïde de fréquence connue est entièrement décrite par deux nombres : son **amplitude** et sa **phase**. On la dessine comme une **flèche** (un phaseur) de longueur A et d'angle φ.",
        "Une flèche du plan, c'est un **nombre complexe** : une partie réelle et une partie imaginaire (notée j en électronique, pour ne pas confondre avec le courant i).",
        "L'énorme avantage : additionner deux sinusoïdes de même fréquence revient à **additionner deux complexes**.",
      ]),
      notion("Les impédances complexes", [
        "Résistance : **Z = R**, la tension est en phase avec le courant.",
        "Condensateur : **Z = −j / (2πfC)**, la tension est en **retard** de 90° sur le courant. Bobine : **Z = +j·2πfL**, la tension est en **avance** de 90°.",
        "Ces impédances se combinent **exactement comme des résistances** : on additionne en série, on fait produit sur somme en parallèle. C'est la **loi d'Ohm généralisée** : U = Z × I.",
      ], { formule: "U = Z·I", sous: "ZR = R · ZC = −j/(ωC) · ZL = jωL" }),
      notion("Module et phase", [
        "Pour Z = a + jb, le **module** |Z| = √(a² + b²) donne le rapport des amplitudes ; l'**argument** φ = arctan(b/a) donne le déphasage.",
        "Un R en série avec un C ne vaut donc pas R + Xc, mais **√(R² + Xc²)** en module. C'est le triangle rectangle de la leçon 8B, écrit proprement.",
      ]),
      calcul("Une résistance de 2,2 kΩ en série avec un condensateur de 100 nF, à 1 kHz. Module de l'impédance ?", Math.hypot(2200, 1 / (TAU * 1e3 * 100e-9)), "Ω",
        "Xc d'abord, puis le triangle.",
        ["Xc ≈ 1 592 Ω.", "|Z| = √(2 200² + 1 592²) ≈ **2,72 kΩ**."], { tol: 0.02 }),
      exemple("Retrouver le passe-bas", "Montre que le gain d'un passe-bas RC vaut 1 / √(1 + (f/fc)²).", [
        "C'est un diviseur : H = Zc / (R + Zc) = (−j/ωC) / (R − j/ωC).",
        "Multiplie haut et bas par jωC : H = 1 / (1 + jωRC).",
        "Module : |H| = 1 / √(1 + (ωRC)²). Or ωRC = f / fc avec fc = 1/(2πRC).",
        "D'où **|H| = 1 / √(1 + (f/fc)²)**, et la phase vaut −arctan(f/fc) : −45° au coude.",
      ]),
      calcul("Une bobine de 10 mH en série avec 470 Ω, à 5 kHz. Module de l'impédance ?", Math.hypot(470, TAU * 5e3 * 0.01), "Ω",
        "XL = 2πfL, puis le triangle.",
        ["XL = 6,28 × 5 000 × 0,01 ≈ 314 Ω.", "|Z| = √(470² + 314²) ≈ **565 Ω**."], { tol: 0.02 }),
      qcm("Une impédance vaut Z = 100 − 100j Ω. Le courant est :", [
        "En phase avec la tension", "En avance de 45° sur la tension", "En retard de 45° sur la tension", "En avance de 90°",
      ], 1, "Partie imaginaire négative : c'est un comportement capacitif, le courant est en avance. Angle : arctan(100/100) = 45°."),
      piege("Les modules ne s'additionnent pas", [
        "L'erreur la plus courante : ajouter R et X comme deux résistances. 3 kΩ de résistance et 4 kΩ de réactance en série font **5 kΩ**, pas 7.",
      ]),
      bilan(
        "Sinusoïde = **phaseur** = nombre complexe (amplitude, phase).",
        "**ZR = R, ZC = −j/(ωC), ZL = jωL** ; ils se combinent comme des résistances.",
        "Module **√(a² + b²)**, phase **arctan(b/a)** ; on n'additionne pas les modules.",
      ),
    ],
  },
  {
    ref: "8E",
    section: 8,
    title: "Bode, phaseurs et filtres en cascade",
    minutes: 13,
    goal: "Lire un diagramme de phaseurs, relier dérivateurs et intégrateurs aux filtres, et prévoir la pente d'une cascade de filtres.",
    ecrans: [
      notion("Le diagramme de phaseurs d'un RC", [
        "Dans un RC série, le courant est le même partout. La tension sur R est **dans l'axe** du courant ; celle sur C est **à 90°**. La tension d'entrée est l'**hypoténuse** du triangle.",
        "Au coude, les deux côtés sont égaux : l'angle vaut 45°, et chaque tension vaut 0,707 fois l'entrée.",
      ]),
      labo("Trouve 45°", "phaseur", "Règle le rapport Xc/R pour que le déphasage vaille **45°**. Regarde alors la tension de sortie.", { but: "45" }),
      notion("Dérivateur et intégrateur, vus en fréquence", [
        "Le dérivateur de la section 5 est un **passe-haut** utilisé bien **en dessous** de son coude, là où le gain monte comme f.",
        "L'intégrateur est un **passe-bas** utilisé bien **au-dessus** de son coude, là où le gain baisse comme 1/f.",
        "Les deux regards (temps et fréquence) décrivent le même circuit : choisis celui qui rend le problème simple.",
      ]),
      qcm("Tu veux intégrer proprement un carré de 2 kHz avec un RC. Où placer le coude ?", [
        "À 20 kHz", "À 2 kHz", "Vers 200 Hz ou moins", "Peu importe",
      ], 2, "Pour intégrer, le signal doit être bien au-dessus du coude : une décade suffit."),
      calcul("Le passe-bas anti-sifflement de la radio coupe à 5 kHz. Quel gain, en dB, sur la porteuse résiduelle de 1 MHz ?", 20 * Math.log10(1 / Math.sqrt(1 + 200 ** 2)), "dB",
        "1 MHz est 200 fois au-dessus du coude : |H| ≈ 1/200.",
        ["|H| = 1 / √(1 + 200²) ≈ 0,005.", "20 × log(0,005) ≈ **−46 dB** : la porteuse résiduelle est divisée par 200 en tension."], { tol: 0.02 }),
      labo("Vérifie : −6 dB", "filtre-rc", "Avec n'importe quel filtre, trouve la fréquence où le gain vaut **−6 dB**. Compare-la au coude.", { but: "-6" }),
      notion("Pôles et pentes", [
        "Chaque cellule RC indépendante ajoute un **pôle** : −20 dB par décade de pente supplémentaire. Deux pôles : −40 dB/décade ; trois : −60 dB/décade.",
        "Au-delà de tous les coudes, la pente totale est la somme des pentes. En dessous, chaque pôle ne compte presque pas.",
      ]),
      piege("Des cellules identiques bout à bout", [
        "Deux cellules RC **identiques** chaînées directement ne font pas un « double » filtre propre : la seconde **charge** la première. Le coude glisse et s'arrondit.",
        "Remède : impédance de la seconde cellule au moins 10 fois plus forte, ou un **étage tampon** entre les deux.",
      ]),
      calcul("Un filtre à 2 pôles a ses deux coudes à 500 Hz. Atténuation à 5 kHz, dans la zone de pente ?", -40, "dB",
        "Une décade au-dessus, deux pôles.",
        ["2 × (−20 dB) = **−40 dB**."]),
      bilan(
        "Phaseurs : tension sur R dans l'axe, sur C à 90°, entrée = hypoténuse.",
        "Dérivateur = passe-haut sous son coude ; intégrateur = passe-bas au-dessus.",
        "Loin au-dessus du coude, |H| ≈ **fc / f** : 200 fois au-dessus, −46 dB.",
        "Chaque **pôle** ajoute −20 dB/décade ; attention à la charge entre cellules.",
      ),
    ],
  },
  {
    ref: "8F",
    section: 8,
    title: "La puissance en alternatif",
    minutes: 11,
    goal: "Calculer la puissance moyenne quand tension et courant sont déphasés, et comprendre le facteur de puissance.",
    ecrans: [
      notion("Une puissance qui change de signe", [
        "À chaque instant, la puissance vaut u(t) × i(t). Avec un déphasage, il y a des moments où tension et courant sont de **signes opposés** : la puissance est négative, le composant **rend** de l'énergie à la source.",
        "Pour une résistance, jamais : tout part en chaleur. Pour un condensateur ou une bobine idéale, le rendu compense exactement le pris : **puissance moyenne nulle**.",
      ]),
      notion("La formule de la puissance moyenne", [
        "Avec des valeurs efficaces et un déphasage φ entre tension et courant : **P = Ueff × Ieff × cos φ**.",
        "**cos φ** est le **facteur de puissance**. Il vaut 1 pour une résistance, 0 pour une réactance pure.",
        "Le produit Ueff × Ieff seul s'appelle la puissance **apparente**, en voltampères (VA). C'est elle qui dimensionne les fils et les transformateurs.",
      ], { formule: "P = Ueff · Ieff · cos φ" }),
      calcul("Un moteur de ventilateur tire 0,4 A sous 230 V avec un facteur de puissance de 0,7. Puissance réellement consommée ?", 230 * 0.4 * 0.7, "W",
        "P = U × I × cos φ.",
        ["P = 230 × 0,4 × 0,7 ≈ **64 W**, pour 92 VA apparents."], { tol: 0.02 }),
      exemple("Le moteur du cadran sur son transformateur", "Le petit moteur qui fait tourner l'aiguille du cadran se modélise par 47 Ω en série avec 0,2 H. Il est alimenté en 12 V efficaces, 50 Hz. Quelle puissance moyenne ?", [
        "XL = 2π × 50 × 0,2 ≈ 62,8 Ω.",
        "|Z| = √(47² + 62,8²) ≈ 78,4 Ω ; I = 12 / 78,4 ≈ 153 mA.",
        "Seule la résistance consomme : P = R × I² = 47 × 0,153² ≈ **1,1 W**.",
        "Vérification avec cos φ = R / |Z| ≈ 0,6 : 12 × 0,153 × 0,6 ≈ 1,1 W. Le transformateur, lui, doit fournir 12 × 0,153 ≈ 1,8 VA.",
      ]),
      notion("Pourquoi le fournisseur d'électricité s'en soucie", [
        "Une installation au mauvais facteur de puissance fait circuler plus de courant pour la même puissance utile. Les câbles et transformateurs du réseau chauffent pour rien.",
        "Les grosses installations industrielles **compensent** : elles ajoutent des condensateurs qui annulent la partie inductive des moteurs.",
      ]),
      qcm("Que consomme en moyenne une bobine idéale branchée sur le secteur ?", [
        "Beaucoup, elle chauffe", "Rien : la puissance moyenne est nulle", "Autant qu'une résistance de même impédance", "Seulement à la mise sous tension",
      ], 1, "Tension et courant à 90° : cos φ = 0. Elle échange de l'énergie, sans en consommer."),
      bilan(
        "**P = Ueff·Ieff·cos φ** ; cos φ = facteur de puissance.",
        "Réactance pure : puissance moyenne **nulle** ; seule la partie résistive consomme.",
        "Puissance **apparente** U·I en VA : elle dimensionne fils et transformateurs.",
      ),
    ],
  },
  {
    ref: "8G",
    section: 8,
    title: "Résonance : le cœur du circuit d'accord",
    minutes: 15,
    goal: "Calculer la fréquence de résonance et le facteur de qualité d'un circuit LC, distinguer circuit bouchon et circuit série, et voir pourquoi un LC sélectionne bien mieux qu'un RC.",
    ecrans: [
      notion("Quand les réactances s'annulent", [
        "Une bobine et un condensateur ont des réactances de signes opposés. À une fréquence précise, elles sont **égales en grandeur** : 2πfL = 1/(2πfC).",
        "C'est la **fréquence de résonance** : **f0 = 1 / (2π√(LC))**.",
        "En **parallèle** (circuit bouchon), les deux s'annulent en une impédance très **grande** à f0. En **série**, en une impédance très **petite**.",
      ], { schema: "lc-resonance", formule: "f0 = 1 / (2π√(LC))" }),
      calcul("Ta self de 240 µH avec un condensateur de 150 pF : fréquence de résonance ?", 1 / (TAU * Math.sqrt(240e-6 * 150e-12)), "Hz",
        "f0 = 1 / (2π√(LC)).",
        ["LC = 240 × 10⁻⁶ × 150 × 10⁻¹² = 3,6 × 10⁻¹⁴.", "√(LC) ≈ 1,9 × 10⁻⁷.", "f0 ≈ **839 kHz**."], { tol: 0.02 }),
      labo("Accorde sur 1 MHz", "lc", "Règle L et C pour une résonance à **1 MHz** (à 1 % près).", { but: "1MHz" }),
      notion("Le facteur de qualité Q", [
        "Un vrai circuit a des pertes (le fil de la bobine, l'antenne, la charge). Elles émoussent le pic. On mesure sa finesse par le **facteur de qualité Q** : la fréquence de résonance divisée par la **largeur de bande à −3 dB**.",
        "**Q = f0 / Δf**. Un Q de 50 à 1 MHz donne une bande de 20 kHz : le circuit répond fort à f0 et beaucoup moins à côté.",
        "Pour un circuit bouchon attaqué à travers une résistance R : Q ≈ R / X, où X est la réactance de L (ou de C) à f0. Plus R est **grande**, plus le pic est fin.",
      ]),
      labo("Affine le pic : Q = 50", "lc", "Garde ta résonance et règle la **résistance d'attaque** pour obtenir **Q ≈ 50**. Observe la largeur du pic.", { but: "Q50" }),
      calcul("Un circuit bouchon résonne à 800 kHz avec Q = 32. Bande passante à −3 dB ?", 25e3, "Hz",
        "Δf = f0 / Q.",
        ["Δf = 800 000 / 32 = **25 kHz**."]),
      notion("Pourquoi un LC bat un RC", [
        "Un filtre RC tombe de 20 dB par décade : pour rejeter une station voisine à 9 kHz d'écart, autour de 1 MHz, il ne fait presque rien.",
        "Un circuit résonant de Q élevé, lui, passe de son maximum à une forte atténuation en quelques pourcents de fréquence. C'est la seule façon simple de **choisir une station**.",
        "Les filtres LC de plusieurs cellules (bobines et condensateurs alternés) donnent des coupures très raides : on les trouve à l'entrée de tous les récepteurs.",
      ]),
      qcm("Pour sélectionner une station AM parmi ses voisines espacées de 9 kHz, que faut-il ?", [
        "Un RC passe-bas", "Un circuit LC de Q élevé", "Une diode", "Un condensateur de liaison",
      ], 1, "Seul un circuit résonant assez sélectif sépare des porteuses aussi proches."),
      radio("Module « Accord et filtres »", [
        "Ta self de 240 µH et un condensateur variable de 30 à 365 pF forment le **circuit bouchon** de la radio. En tournant le condensateur, tu déplaces le pic sur la bande AM.",
        "Les filtres RC de cette section nettoient le son derrière le détecteur. Le module de la section 8 est installé.",
      ], { schema: "lc-accord" }),
      bilan(
        "**f0 = 1/(2π√(LC))** : les réactances s'annulent.",
        "Bouchon (parallèle) : impédance **maximale** à f0 ; série : **minimale**.",
        "**Q = f0 / Δf** : plus Q est grand, plus le pic est fin.",
        "Pour séparer des stations : un **LC de Q élevé**, pas un RC.",
      ),
    ],
  },
  {
    ref: "8H",
    section: 8,
    title: "Le condensateur à tout faire",
    minutes: 11,
    goal: "Choisir et placer un condensateur de découplage, connaître les autres rôles des condensateurs, et appliquer Thévenin aux impédances.",
    ecrans: [
      notion("Le découplage", [
        "Un circuit intégré qui commute tire des pointes de courant très brèves. Les pistes d'alimentation ont de l'inductance : chaque pointe fait trembler la tension localement.",
        "Un condensateur de **100 nF** céramique, posé **au plus près** des broches d'alimentation, fournit ces pointes sur place. Un électrolytique de quelques dizaines de µF par carte couvre les variations plus lentes.",
        "Le découplage sert aussi à « tenir » un point de polarisation : un condensateur en parallèle sur une résistance l'annule pour les signaux.",
      ]),
      calcul("On veut qu'un condensateur court-circuite une résistance de 2,2 kΩ pour les signaux au-dessus de 50 Hz, avec une réactance au plus 10 fois plus faible. Capacité minimale ?", 1 / (TAU * 50 * 220), "F",
        "Xc ≤ R / 10 à la plus basse fréquence.",
        ["Xc ≤ 220 Ω à 50 Hz.", "C ≥ 1 / (6,28 × 50 × 220) ≈ **14,5 µF** : on prend 22 µF."], { tol: 0.03 }),
      piege("Le découplage loin de la puce", [
        "Un condensateur de découplage posé à 5 cm du circuit intégré, au bout d'une longue piste, ne sert presque à rien : la piste elle-même est une bobine.",
        "Au plus près, avec un retour de masse court. La place compte plus que la valeur.",
      ]),
      notion("Les autres rôles", [
        "**Réservoir** d'énergie après un redresseur (section 6), **temporisation** avec une résistance (section 5), **mise en forme** des signaux (intégrateurs, dérivateurs), **accord** avec une bobine (8G).",
        "Le même composant, des rôles très différents : c'est le schéma autour qui décide.",
      ]),
      notion("Thévenin avec des impédances", [
        "Le théorème de Thévenin reste vrai en alternatif sinusoïdal, à une fréquence donnée : tout réseau de sources, R, L et C vu de deux bornes équivaut à une **source sinusoïdale** en série avec une **impédance** Zth.",
        "Exemple : la sortie d'un passe-bas RC, vue par l'étage suivant, est une source (la sortie à vide) en série avec R ∥ C.",
      ]),
      qcm("Un réseau RC vu de ses bornes, à une fréquence donnée, équivaut à :", [
        "Une résistance seule",
        "Une source sinusoïdale en série avec une impédance complexe",
        "Un condensateur seul",
        "Rien de simple",
      ], 1, "C'est Thévenin généralisé : Zth remplace Rth."),
      qcm("Où places-tu le 100 nF de découplage de la puce d'ampli de la radio ?", [
        "Près de la pile", "Au plus près des broches d'alimentation de la puce", "N'importe où sur la carte", "En série avec l'alimentation",
      ], 1, "Il doit fournir les pointes sur place, avec une boucle la plus courte possible."),
      bilan(
        "**Découplage** : 100 nF au plus près de chaque puce, plus un électrolytique par carte.",
        "Pour court-circuiter R aux signaux : **Xc ≤ R/10** à la plus basse fréquence.",
        "Thévenin vaut aussi en alternatif : **source + Zth**.",
      ),
    ],
  },
];
