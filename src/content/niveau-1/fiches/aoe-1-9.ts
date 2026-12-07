import type { Fiche } from "../cours";
import { att, chk, ex, f, li, p, tip } from "./kit";

/** Section 1.9 · Autres composants passifs. */
export const AOE_1_9: Fiche[] = [
  {
    chapitre: 9, title: "Interrupteurs, boutons et relais", minutes: 6,
    goal: "Choisir et câbler le bon organe de commande.",
    blocs: [
      p("Un interrupteur se décrit par son nombre de **pôles** (circuits commutés en même temps) et de **directions** (positions de contact). On retrouve les sigles anglais partout dans les catalogues."),
      li(
        "**SPST** (unipolaire, une direction) : un simple marche/arrêt.",
        "**SPDT** (unipolaire, deux directions) : l'inverseur, comme dans un va-et-vient.",
        "**DPDT** : deux inverseurs commandés par la même manette, pour inverser le sens d'un moteur par exemple.",
        "**Bouton poussoir** : à impulsion, **NO** (normalement ouvert, ferme quand on appuie) ou **NC** (normalement fermé).",
      ),
      p("Un **relais** est un interrupteur commandé par un électroaimant : un petit courant dans la bobine (quelques dizaines de mA) déplace des contacts qui peuvent couper un circuit puissant, et totalement isolé de la commande. Sa bobine a une tension nominale (5 V, 12 V, 24 V) et une résistance (par exemple 400 Ω pour un relais 12 V, soit 30 mA)."),
      f("I bobine = U nominale / R bobine"),
      att("Une bobine de relais qu'on coupe produit une **surtension** de plusieurs centaines de volts : une **diode de roue libre** en inverse sur la bobine est obligatoire dès qu'un transistor la commande."),
      li(
        "Les contacts ont un **pouvoir de coupure** (par exemple 10 A sous 250 V alternatif, mais seulement 30 V en continu : l'arc électrique s'éteint moins bien en continu).",
        "Les contacts mécaniques **rebondissent** pendant quelques millisecondes : un circuit logique voit plusieurs impulsions. On filtre avec un RC ou par logiciel (anti-rebond).",
      ),
      chk("Un relais 12 V a une bobine de 240 Ω. Quel courant demande-t-il ?", ["50 mA", "2,88 A", "20 mA", "5 mA"], 0, "I = 12 / 240 = 0,05 A = 50 mA : trop pour une sortie de microcontrôleur, il faut un transistor."),
      chk("Un DPDT, c'est…", ["Deux inverseurs commandés ensemble", "Un simple marche/arrêt", "Un bouton à impulsion", "Un relais"], 0, "Double pôle, double direction."),
    ],
    retenir: ["SPST, SPDT, DPDT ; NO et NC.", "Relais : petite commande, gros contact isolé.", "Diode de roue libre sur toute bobine commandée."],
  },
  {
    chapitre: 9, title: "Fusibles, varistances et protections", minutes: 5,
    goal: "Protéger un montage contre les surintensités et les surtensions.",
    blocs: [
      p("Le **fusible** est un fil calibré qui fond au-delà de son courant nominal et ouvre le circuit. Il protège **le câblage et l'alimentation** contre le feu, pas le montage contre une mauvaise manipulation fine."),
      li(
        "**Rapide (F)** pour l'électronique sensible, **temporisé (T)** pour supporter l'appel de courant d'un moteur ou d'un transformateur à la mise sous tension.",
        "On le choisit un peu au-dessus du courant normal : environ 1,5 à 2 fois.",
        "Le **PTC réarmable** (polyfuse) devient très résistant quand il chauffe et se rétablit une fois refroidi : pratique pour les ports USB.",
      ),
      p("Contre les **surtensions** brèves (foudre, décharges), on place en parallèle sur l'entrée une **varistance** (MOV), une diode **TVS** ou une zener : au-delà de leur seuil, elles conduisent fortement et écrêtent la pointe, souvent en faisant sauter le fusible situé en amont."),
      ex("Fusible d'une alimentation", "Le montage consomme 0,8 A en régime normal", "Appel de courant au démarrage (condensateurs) : temporisé", "On choisit un fusible **T 1,6 A**"),
      chk("Pour un moteur qui appelle 5 fois son courant au démarrage, on choisit un fusible…", ["Temporisé", "Rapide", "Le plus petit possible", "Aucun"], 0, "Le temporisé laisse passer l'appel bref mais coupe une surcharge qui dure."),
      chk("Une varistance se branche…", ["En parallèle sur l'entrée à protéger", "En série dans le fil", "À la place du fusible", "Sur la sortie uniquement"], 0, "Elle court-circuite les pointes de surtension vers la masse."),
      tip("Un fusible qui saute n'est jamais « la panne » : c'est le symptôme. Cherche le court-circuit avant d'en remettre un neuf."),
    ],
    retenir: ["Fusible : contre le feu, rapide ou temporisé.", "PTC : réarmable.", "Varistance, TVS : contre les surtensions."],
  },
  {
    chapitre: 9, title: "Potentiomètres et capteurs passifs", minutes: 6,
    goal: "Connaître les résistances variables : réglage, lumière, température.",
    blocs: [
      p("Le **potentiomètre** a trois bornes : une piste résistive et un curseur. Monté en **diviseur**, il donne une tension réglable entre 0 et la tension appliquée ; monté en **résistance variable** (curseur relié à une extrémité), il règle un courant."),
      li(
        "**Linéaire (B)** pour les réglages de tension ; **logarithmique (A)** pour le volume audio, car l'oreille perçoit les rapports.",
        "La **résistance ajustable** (trimmer) se règle au tournevis, une fois pour toutes.",
        "Ne jamais faire passer un fort courant par le curseur : c'est la partie fragile.",
      ),
      p("Plusieurs résistances changent de valeur avec leur environnement : on les place dans un **pont diviseur** pour obtenir une tension qui suit la grandeur mesurée."),
      li(
        "**Photorésistance (LDR)** : quelques MΩ dans le noir, quelques centaines d'Ω au soleil.",
        "**Thermistance CTN** (NTC) : sa résistance **baisse** quand la température monte (10 kΩ à 25 °C est courant). **CTP** (PTC) : elle augmente.",
        "**Jauge de contrainte** : varie très peu quand on la déforme, d'où les ponts de Wheatstone et les amplificateurs d'instrumentation (niveau 5).",
      ),
      ex("Détecteur de nuit", "LDR en haut, 10 kΩ en bas d'un pont sur 5 V", "Au jour, LDR ≈ 1 kΩ : sortie ≈ 5 × 10 / 11 ≈ 4,5 V", "La nuit, LDR ≈ 1 MΩ : sortie ≈ 0,05 V"),
      chk("Pour un réglage de volume, on prend un potentiomètre…", ["Logarithmique", "Linéaire", "Ajustable", "CTN"], 0, "L'oreille perçoit les rapports : la loi log donne une progression régulière à l'écoute."),
      chk("Une CTN de 10 kΩ à 25 °C, à 60 °C, vaut…", ["Moins de 10 kΩ", "Plus de 10 kΩ", "Toujours 10 kΩ", "0 Ω"], 0, "CTN : coefficient de température négatif, la résistance baisse quand ça chauffe."),
    ],
    retenir: ["Potentiomètre : diviseur réglable, lin ou log.", "LDR, CTN, CTP : capteurs en pont diviseur.", "Pas de fort courant dans un curseur."],
  },
  {
    chapitre: 9, title: "Quartz, connecteurs et câbles", minutes: 5,
    goal: "Reconnaître les autres passifs d'une carte.",
    blocs: [
      p("Le **quartz** est une lame de cristal qui vibre à une fréquence très précise (par exemple 16 MHz, 32,768 kHz pour les montres). Il se comporte comme un circuit LC de très haute qualité : il fixe la fréquence des horloges de microcontrôleurs au millionième près (niveau 7). Le **résonateur céramique** est son cousin moins précis et moins cher."),
      li(
        "**Connecteurs** : chaque contact a un courant maximal et une résistance de contact. Les nappes et les borniers à vis sont faits pour les petits courants, les cosses serties pour les forts courants.",
        "**Câbles** : la résistance d'un fil n'est pas nulle. Un fil de 0,5 mm² fait environ 35 mΩ par mètre : 1 m aller-retour sous 3 A, c'est 0,2 V de perdu.",
        "**Câble coaxial** : une âme entourée d'un blindage, pour transporter un signal sans capter les parasites (sondes d'oscilloscope, antennes).",
        "**Ferrites** : une perle de ferrite sur un câble absorbe les parasites haute fréquence sans gêner le continu.",
      ),
      f("R = ρ × L / S", "ρ cuivre ≈ 0,017 Ω·mm²/m"),
      chk("Pourquoi un quartz dans un microcontrôleur ?", ["Pour une horloge très précise", "Pour stocker de l'énergie", "Pour filtrer l'alimentation", "Pour protéger l'entrée"], 0, "Il vibre à une fréquence fixée par sa taille, très stable."),
      chk("Câble de 1,5 mm², 10 m. Résistance ?", ["Environ 0,11 Ω", "Environ 11 Ω", "Environ 1,1 mΩ", "0 Ω"], 0, "R = 0,017 × 10 / 1,5 ≈ 0,11 Ω."),
      tip("Quand un montage marche sur la table mais pas au bout d'un long câble, pense à la chute de tension dans les fils et aux parasites captés."),
    ],
    retenir: ["Quartz : fréquence précise.", "Fils et contacts ont une résistance.", "Coaxial et ferrite contre les parasites."],
  },
];
