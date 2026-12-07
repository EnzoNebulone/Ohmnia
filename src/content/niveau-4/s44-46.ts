import type { Fiche } from "../niveau-1/cours";
import { att, chk, ex, f, li, p, sch, tip } from "../niveau-1/fiches/kit";

/** 4.4 Le comportement réel · 4.5 Montages examinés de près · 4.6 Alimentation unique. */
export const S44: Fiche[] = [
  {
    chapitre: 4, title: "Les rails et le courant de sortie", minutes: 7,
    goal: "Savoir jusqu'où monte la sortie et combien de courant elle fournit.",
    blocs: [
      p("Un vrai AOP ne sort pas au-delà de ses alimentations, et le plus souvent il n'y arrive même pas. La **dynamique de sortie** dépend de l'étage de sortie du modèle."),
      li(
        "**TL071, µA741** : sortie limitée à environ **1,5 à 2 V** de chaque rail. En ±12 V, la sortie va de −10,5 à +10,5 V.",
        "**LM358** : descend jusqu'à **0 V** du rail bas, mais reste à 1,5 V du rail haut. Pratique en alimentation unique.",
        "**Rail à rail** (« rail-to-rail ») : s'approche des deux rails à quelques dizaines de mV.",
      ),
      p("Au-delà, la sortie **écrête** : les crêtes du signal sont coupées net, le son devient criard, la mesure est fausse. Il faut donc choisir le gain pour que la sortie reste dans la dynamique, avec une marge."),
      f("Gain max = (Vrail − marge) / Ve crête", "pour ne pas écrêter"),
      p("La sortie est aussi **limitée en courant** : 20 à 40 mA. Un court-circuit en sortie ne détruit pas un AOP moderne, mais la tension s'effondre. Pour une charge de 100 Ω, il faut un transistor de puissance (4.3)."),
      ex("Ampli de ligne, entrée 1 V crête, TL071 en ±12 V", "Sortie max : 10,5 V crête", "On vise 8 à 10 V : gain entre 8 et 10", "Non-inverseur 1 + 8,2 k / 1 k = 9,2 → 9,2 V crête", "Avec 1 + 15 k / 1 k = 16 : 16 V voulus, 10,5 V obtenus, crêtes rasées"),
      chk("TL071 en ±15 V : amplitude maximale de sortie ?", ["≈ ±13,5 V", "±15 V", "±12 V", "±7,5 V"], 0, "Environ 1,5 V sous chaque rail."),
      chk("Quel AOP choisir pour une sortie qui doit descendre à 0 V sur une seule pile ?", ["LM358 ou rail à rail", "TL071", "µA741", "N'importe lequel"], 0, "Le TL071 reste à 1,5 V du rail bas."),
    ],
    retenir: ["Sortie à 1,5 V des rails (sauf rail à rail).", "Écrêtage = signal coupé.", "Courant de sortie ≈ 20 mA."],
  },
  {
    chapitre: 4, title: "Décalage et courants d'entrée", minutes: 8,
    goal: "Estimer les erreurs en continu d'un montage à AOP.",
    blocs: [
      p("Les deux entrées d'un AOP réel ne sont pas parfaitement équilibrées. Tout se passe comme s'il y avait une petite pile **Vos** (« offset ») en série avec une entrée, et deux petites sources de courant **IB** qui sortent ou entrent dans chaque entrée."),
      li(
        "**Tension de décalage Vos** : 1 à 10 mV pour un AOP courant, moins de 50 µV pour un modèle de précision. Elle est **amplifiée par le gain non inverseur** du montage, même pour un inverseur.",
        "**Courant de polarisation IB** : quelques dizaines de nA (bipolaire) ou quelques pA (JFET, CMOS). Il traverse les résistances vues par chaque entrée et crée une tension parasite.",
        "**Dérive** : Vos varie avec la température (quelques µV/°C).",
      ),
      f("Erreur en sortie ≈ (1 + Rf / R1) × (Vos + IB × R)", "R : résistance vue par l'entrée"),
      ex("Ampli de gain 100 avec un µA741", "Vos = 2 mV → 200 mV d'erreur en sortie", "IB = 80 nA dans Rf = 100 kΩ → 8 mV", "Avec un AOP de précision (Vos = 25 µV) : 2,5 mV d'erreur"),
      att("En alternatif, un condensateur de liaison supprime l'erreur continue. En continu (thermocouple, jauge, balance), Vos fixe la précision : on choisit un AOP **de précision** ou à **zéro automatique**."),
      tip("Astuce classique pour les AOP bipolaires : donner aux deux entrées la même résistance vue (une résistance R1 ∥ Rf sur l'entrée +) pour que les erreurs de IB se compensent."),
      chk("Vos = 3 mV, non-inverseur de gain 50. Erreur en sortie ?", ["150 mV", "3 mV", "60 mV", "1,5 V"], 0, "50 × 3 mV."),
      chk("Pour un capteur de très grande résistance interne, on préfère un AOP…", ["À entrée JFET ou CMOS (IB en pA)", "Bipolaire classique", "Rail à rail quelconque", "À fort courant de sortie"], 0, "IB × R doit rester négligeable."),
    ],
    retenir: ["Vos amplifié par le gain.", "IB × R : erreur de courant.", "En continu, choisir un AOP de précision."],
  },
  {
    chapitre: 4, title: "Gain et bande passante", minutes: 9,
    goal: "Prévoir la bande passante d'un montage avec le produit gain-bande.",
    blocs: [
      p("Le gain en boucle ouverte d'un AOP n'est énorme qu'aux très basses fréquences. Un condensateur interne (la **compensation**, voir 4.9) le fait chuter de **20 dB par décade** dès quelques Hz, jusqu'à 1 à la **fréquence de transition fT**."),
      sch("aop-bode"),
      f("gain × bande ≈ fT (produit gain-bande, GBW)", "TL071 : 3 MHz · LM358 : 1 MHz · µA741 : 1 MHz"),
      p("Un montage de gain G garde son gain jusqu'à environ **fT / G**, puis suit la courbe en boucle ouverte. Pour un ampli de gain 100 avec un TL071, la bande s'arrête vers 30 kHz ; avec un gain de 10, vers 300 kHz."),
      ex("Gain 100 à 20 kHz", "Un seul étage : fc = 3 MHz / 100 = 30 kHz", "À 20 kHz, le gain réel vaut 100 / √(1 + (20/30)²) ≈ 83", "Deux étages de gain 10 : fc = 300 kHz chacun", "À 20 kHz, chaque étage garde 9,98 : total ≈ 99,6"),
      att("Le produit gain-bande s'applique au **gain de bruit** (1 + Rf / R1), y compris pour un inverseur : un inverseur de gain −1 a la bande d'un non-inverseur de gain 2."),
      chk("TL071 (3 MHz), non-inverseur de gain 30. Bande passante ?", ["≈ 100 kHz", "3 MHz", "≈ 10 kHz", "≈ 1 MHz"], 0, "3 MHz / 30."),
      chk("Pour un gain total de 1 000 jusqu'à 50 kHz avec des AOP à 3 MHz, on prend…", ["Trois étages de gain 10", "Un étage de gain 1 000", "Deux étages de gain 500", "Un suiveur"], 0, "Chaque étage de 10 garde 300 kHz."),
    ],
    retenir: ["Gain × bande ≈ fT.", "Bande d'un montage ≈ fT / gain.", "Répartir le gain sur plusieurs étages."],
  },
  {
    chapitre: 4, title: "La vitesse de balayage", minutes: 7,
    goal: "Vérifier qu'un AOP est assez rapide pour les grands signaux.",
    blocs: [
      p("La sortie d'un AOP ne peut pas varier plus vite qu'une certaine pente : la **vitesse de balayage** (« slew rate », SR), en V/µs. Elle vient du courant limité qui charge le condensateur de compensation interne."),
      sch("aop-slew"),
      f("pente max d'une sinusoïde = 2π × f × Vcrête", "il faut 2π f Vcrête < SR"),
      li(
        "**LM358** : 0,3 V/µs. **µA741** : 0,5 V/µs. **TL071** : 13 V/µs. Modèles rapides : plusieurs centaines de V/µs.",
        "Au-delà, la sinusoïde devient un **triangle** d'amplitude réduite : c'est une distorsion de grand signal, indépendante du gain.",
        "On définit la **bande en puissance** : la fréquence maximale à pleine amplitude, f = SR / (2π Vcrête).",
      ),
      ex("Sonar : 10 V crête à 50 kHz", "Pente nécessaire : 2π × 50 000 × 10 ≈ 3,1 V/µs", "LM358 (0,3 V/µs) : sortie triangulaire d'environ 1 V crête", "µA741 (0,5 V/µs) : à peine mieux", "TL071 (13 V/µs) : sinusoïde propre"),
      chk("Bande en puissance d'un µA741 (0,5 V/µs) pour 10 V crête ?", ["≈ 8 kHz", "≈ 1 MHz", "≈ 80 kHz", "≈ 800 Hz"], 0, "0,5·10⁶ / (2π × 10)."),
      chk("Une sinusoïde trop rapide pour la vitesse de balayage devient…", ["Un triangle", "Un carré", "Une sinusoïde plus grande", "Une tension continue"], 0, "La sortie monte et descend à pente constante."),
    ],
    retenir: ["SR en V/µs.", "2π f Vcrête < SR.", "Sinon : triangle déformé."],
  },
];

export const S45: Fiche[] = [
  {
    chapitre: 5, title: "Le redresseur de précision", minutes: 8,
    goal: "Redresser des signaux de quelques millivolts grâce à la contre-réaction.",
    blocs: [
      p("Une diode seule ne conduit qu'au-delà de 0,6 V : impossible de redresser un signal de 100 mV. En plaçant la diode **dans la boucle** d'un AOP, on divise son seuil par le gain en boucle ouverte : c'est la **super-diode**."),
      sch("aop-redresseur"),
      li(
        "Ve > 0 : l'AOP monte sa sortie à Ve + 0,6 V, la diode conduit et la charge reçoit **exactement Ve** (contre-réaction prise **après** la diode).",
        "Ve < 0 : l'AOP veut descendre, la diode se bloque, la boucle s'ouvre et la sortie de l'AOP part au rail bas. La charge, tirée à la masse, reste à **0 V**.",
      ),
      att("Quand l'entrée repasse positive, l'AOP doit remonter du rail bas : à cause de la vitesse de balayage, une petite « encoche » apparaît à chaque passage par zéro. Un montage à deux diodes (l'AOP ne sature jamais) corrige ce défaut aux fréquences élevées."),
      ex("Voltmètre alternatif, 0,2 V crête", "Diode seule : rien en sortie", "Super-diode : alternances positives de 0,2 V intactes", "Un filtre RC derrière donne la valeur moyenne : 0,2 / π ≈ 64 mV"),
      chk("Pourquoi la contre-réaction doit-elle partir de la cathode, côté charge ?", ["Pour que l'AOP corrige la chute de la diode", "Pour protéger l'AOP", "Pour doubler la tension", "Pour inverser le signal"], 0, "Ce qui est dans la boucle est corrigé."),
      chk("Pendant l'alternance négative, la sortie de l'AOP est…", ["Contre le rail bas", "À 0 V", "Égale à Ve", "À +0,6 V"], 0, "La boucle est ouverte."),
    ],
    retenir: ["Diode dans la boucle : seuil divisé par A.", "Contre-réaction après la diode.", "Saturation à chaque alternance négative."],
  },
  {
    chapitre: 5, title: "La source de courant de précision", minutes: 8,
    goal: "Imposer un courant exact dans une charge, quelle que soit l'alimentation.",
    blocs: [
      p("Au chapitre 2, un transistor et une résistance d'émetteur faisaient une source de courant, avec l'incertitude du VBE. L'AOP supprime cette incertitude : il ajuste la base pour que la tension aux bornes de **RE** soit exactement **Vréf**."),
      sch("aop-source-courant"),
      f("I = Vréf / RE", "à la précision de Vréf et de RE près"),
      li(
        "La référence vient d'une **zener** (ou d'une référence de précision) alimentée par une résistance : elle ne bouge pas avec la pile.",
        "Le transistor encaisse toute la tension excédentaire : il doit pouvoir dissiper (Valim − Vcharge − Vréf) × I.",
        "Le courant de base est pris sur le courant d'émetteur : erreur de 1 / β. Un MOSFET à la place du bipolaire la supprime.",
      ),
      ex("LED à 10,8 mA sur 12 à 15 V", "Zener 5,1 V alimentée par 1 kΩ", "RE = 470 Ω → I = 5,1 / 470 = 10,85 mA", "La pile passe de 12 à 15 V : le courant ne bouge pas", "LM358 en alimentation unique : sa sortie (≈ 5,8 V) reste dans sa dynamique"),
      chk("Vréf = 2,5 V, RE = 250 Ω. Courant dans la charge ?", ["10 mA", "1 mA", "100 mA", "2,5 mA"], 0, "2,5 / 250."),
      chk("Pourquoi utiliser une zener plutôt qu'un pont sur la pile pour Vréf ?", ["Le courant ne doit pas suivre la tension de la pile", "La zener est moins chère", "Le pont consomme trop", "Le pont est trop précis"], 0, "Un pont donne une fraction de la pile, qui varie avec elle."),
    ],
    retenir: ["I = Vréf / RE.", "L'AOP efface le VBE.", "Référence stable = courant stable."],
  },
  {
    chapitre: 5, title: "Les montages à AOP sous la loupe", minutes: 8,
    goal: "Repérer les détails qui font marcher, ou échouer, un montage réel.",
    blocs: [
      p("Sur le papier, les règles d'or suffisent. Sur la table, quelques détails reviennent sans cesse."),
      li(
        "**Découplage** : un condensateur de 100 nF entre chaque broche d'alimentation et la masse, au plus près de l'AOP. Sans lui, la sortie peut osciller.",
        "**Chemin continu des entrées** : chaque entrée doit avoir un chemin continu vers la masse ou la sortie, sinon le courant IB la fait dériver jusqu'au rail. Une entrée derrière un condensateur de liaison a besoin d'une résistance de polarisation.",
        "**Charge capacitive** : un câble long sur la sortie ajoute un retard qui peut rendre la boucle instable. Une petite résistance (50 à 100 Ω) en série avec la sortie, hors de la boucle, résout le problème.",
        "**Valeurs de résistances** : entre 1 kΩ et 1 MΩ. Plus bas, l'AOP doit fournir trop de courant ; plus haut, bruit, capacités parasites et erreurs de IB.",
      ),
      ex("Pont de jauge et amplificateur de différence", "Pont de 1 kΩ, déséquilibre de 0,23 V", "Ampli de différence de gain 10 avec 10 k / 100 k : il charge le pont, erreur ≈ 6 %", "Avec 100 k / 1 M : erreur ≈ 0,5 %", "Mieux encore : un amplificateur d'instrumentation, entrées infinies"),
      chk("Une entrée + reliée seulement à un condensateur de liaison…", ["Dérive jusqu'au rail faute de chemin continu", "Marche parfaitement", "Double le gain", "Oscille forcément"], 0, "IB n'a nulle part où s'écouler."),
      chk("À quoi sert le 100 nF entre alimentation et masse près de l'AOP ?", ["Découpler : fournir les pointes de courant localement", "Filtrer le signal d'entrée", "Fixer le gain", "Limiter la vitesse"], 0, "Il évite que les fils d'alimentation créent des couplages."),
    ],
    retenir: ["Découpler chaque AOP.", "Chemin continu pour chaque entrée.", "Résistances de 1 kΩ à 1 MΩ."],
  },
];

export const S46: Fiche[] = [
  {
    chapitre: 6, title: "Une seule pile : polariser à mi-tension", minutes: 9,
    goal: "Faire fonctionner un AOP sans tension négative.",
    blocs: [
      p("Beaucoup d'appareils n'ont qu'une batterie. Sans −V, la sortie ne peut pas descendre sous 0 V : un signal audio, qui oscille autour de 0, serait coupé en deux. La solution : faire travailler l'AOP **autour de la mi-tension**."),
      sch("aop-unique"),
      li(
        "Un pont de deux résistances égales place l'entrée + à **V / 2** (on le découple par un condensateur pour filtrer le bruit de l'alimentation).",
        "Un **condensateur de liaison** C1 bloque le continu de la source : le gain en continu de l'inverseur devient 1, la sortie repose à V / 2.",
        "Un second condensateur C2 en sortie rend à la charge un signal centré sur 0.",
      ),
      ex("Enceinte sur batterie de 12 V, gain 10", "Pont 10 k / 10 k : repos à 6 V", "Signal 0,3 V crête → 3 V crête autour de 6 V", "La sortie varie de 3 à 9 V : dans la dynamique du LM358 (0 à 10,5 V)", "Sans polarisation : seules les alternances positives sortiraient"),
      f("fc liaison = 1 / (2π × R × C)", "choisir C pour que fc soit bien sous la plus basse fréquence utile"),
      chk("Pourquoi la sortie d'un inverseur à condensateur de liaison repose-t-elle à V/2 ?", ["En continu, C1 est ouvert : le montage est un suiveur de V+", "Parce que Rf = R1", "Parce que l'AOP est rail à rail", "Parce que C2 la fixe"], 0, "Gain continu = 1, V+ = V/2."),
      chk("Batterie 9 V, repos à 4,5 V, LM358 (0 à 7,5 V). Amplitude max sans écrêter ?", ["≈ 3 V crête", "≈ 4,5 V crête", "≈ 7,5 V crête", "≈ 1 V crête"], 0, "Limitée par le haut : 7,5 − 4,5."),
    ],
    retenir: ["Polariser l'entrée + à V/2.", "Condensateurs de liaison en entrée et sortie.", "Vérifier la dynamique des deux côtés."],
  },
  {
    chapitre: 6, title: "Choisir l'AOP pour l'alimentation unique", minutes: 7,
    goal: "Savoir quand un AOP rail à rail est indispensable.",
    blocs: [
      p("En alimentation unique, la place est comptée : sur 5 V, perdre 1,5 V en haut et en bas laisse à peine 2 V de dynamique. Deux caractéristiques comptent : la **plage de mode commun d'entrée** (jusqu'où les entrées peuvent aller) et la **dynamique de sortie**."),
      li(
        "**Entrée incluant le rail bas** (LM358, LM324) : on peut mesurer des tensions jusqu'à 0 V.",
        "**Sortie rail à rail** : la sortie s'approche à quelques dizaines de mV des deux rails.",
        "**Entrée et sortie rail à rail** (« RRIO ») : indispensables sous 5 V, et quand le signal touche les rails.",
      ),
      ex("Suiveur à 95 % de 5 V", "Entrée + : pont 1 kΩ / 18 kΩ → 4,74 V", "LM358 : sortie bloquée à 3,5 V (5 − 1,5)", "TL071 : ni l'entrée ni la sortie ne tiennent si près des rails", "AOP rail à rail : 4,74 V en sortie"),
      att("Un TL071 dont une entrée approche trop le rail bas peut **inverser sa sortie** (« phase reversal ») : elle part brutalement au rail opposé. C'est une source classique de pannes en alimentation unique."),
      chk("Sortie à 4,9 V sur une alimentation de 5 V : quel AOP ?", ["Rail à rail", "LM358", "TL071", "µA741"], 0, "Seul un rail à rail approche 50 mV du rail."),
      chk("Le LM358 est apprécié en alimentation unique parce que…", ["Ses entrées et sa sortie descendent jusqu'à 0 V", "Il est rail à rail des deux côtés", "Il est très rapide", "Il a un Vos nul"], 0, "Mais il reste à 1,5 V du rail haut."),
    ],
    retenir: ["Mode commun d'entrée et dynamique de sortie.", "RRIO sous 5 V.", "Gare à l'inversion de phase."],
  },
  {
    chapitre: 6, title: "La masse virtuelle et le diviseur de rail", minutes: 6,
    goal: "Créer une demi-alimentation solide pour tout un montage.",
    blocs: [
      p("Quand plusieurs étages travaillent autour de V / 2, on fabrique une **masse de signal** commune : un pont de deux résistances, filtré, suivi d'un AOP en **suiveur**. La sortie du suiveur fournit et absorbe du courant à V / 2 sans que la tension bouge : c'est un **diviseur de rail** (« rail splitter »)."),
      ex("Fausse alimentation symétrique sur 9 V", "Pont 2 × 100 kΩ + 10 µF : 4,5 V très propre, mais sans courant", "Suiveur : 4,5 V capable de ±20 mA", "Les étages suivants voient ±4,5 V autour de cette masse", "Limite : le courant de sortie de l'AOP"),
      li(
        "La masse virtuelle doit être **découplée** par un condensateur, mais pas trop gros directement sur la sortie de l'AOP (charge capacitive : 4.5).",
        "Tous les signaux d'entrée et de sortie se réfèrent à elle, pas au 0 V de la pile.",
      ),
      chk("Pourquoi un suiveur derrière le pont qui fait V/2 ?", ["Pour fournir du courant sans que V/2 bouge", "Pour doubler la tension", "Pour filtrer les aigus", "Pour inverser la phase"], 0, "Le pont seul s'effondrerait sous la charge."),
    ],
    retenir: ["Masse de signal à V/2.", "Pont filtré + suiveur.", "Courant limité par l'AOP."],
  },
];
