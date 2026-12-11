/**
 * Les fiches de sujet des épreuves (missions de schéma et montages de l'établi 3D).
 * Chaque sujet suit le même déroulé : la situation (dans le fil rouge du niveau), la mission,
 * les points à traiter dans l'ordre, puis les leçons utiles. Un sujet n'emploie que des mots
 * déjà expliqués par les leçons de sa section (voir sujets.test.ts).
 */
import type { Variant } from "@/engine/conceptions";

export interface SujetMission {
  title: string;
  client: string;
  /** La situation : le problème concret, dans le fil rouge. */
  radio: string;
  /** Ta mission : le résultat attendu, sans dicter le schéma (celle d'origine si elle convient). */
  brief?: (v: Variant) => string;
  /** Palier dans la section, s'il change. */
  difficulty?: "facile" | "moyen" | "difficile";
  /** Les points à traiter, dans l'ordre. */
  points: (v: Variant) => string[];
  /** Repères des leçons utiles. */
  lecons: string[];
  /** Ce qui est vérifié, si la formulation d'origine ne convient plus. */
  specs?: (v: Variant) => string[];
  hint?: string;
}

export interface SujetMontage {
  title: string;
  client: string;
  radio: string;
  brief?: string;
  difficulty?: "facile" | "moyen" | "difficile";
  points: string[];
  lecons: string[];
  /** Conseils de méthode, s'ils changent avec le sujet. */
  tips?: string[];
}

export const SUJETS_MISSIONS: Record<string, SujetMission> = {
  // ——— Niveau 1 · section 1 : la boucle, la tension, le courant, le schéma ———
  "sch-torche": {
    title: "La lampe frontale du club", client: "Radio-club · installation",
    radio: "Ce soir, le club travaille sur le toit. Il te faut une lampe frontale : une pile, une ampoule, et de quoi l'éteindre pour ne pas vider la pile.",
    brief: (v) => `Dessine le circuit de la lampe frontale sur sa pile de ${v.volts} V : l'ampoule s'allume et s'éteint avec l'interrupteur.`,
    points: () => [
      "Pose l'ampoule et l'interrupteur sur la feuille.",
      "Relie-les par des fils pour former une seule boucle, de la borne + de la pile à sa borne −.",
      "Mets sous tension, puis ouvre et ferme l'interrupteur pour vérifier.",
    ],
    lecons: ["1B", "1F"],
  },
  "sch-tension": {
    title: "La tension de l'ampoule", client: "Radio-club · contrôle",
    radio: "La lampe frontale éclaire mal. Pile fatiguée ou ampoule usée ? Au club, on ne devine pas : on mesure la tension que l'ampoule reçoit vraiment.",
    brief: (v) => `Sur le schéma de la lampe frontale (pile de ${v.volts} V), ajoute le voltmètre qui lit la tension de l'ampoule, et elle seule.`,
    points: () => [
      "Redessine la boucle : pile, interrupteur, ampoule.",
      "Pose le voltmètre à côté de la boucle, pas dedans : une pointe sur chaque borne de l'ampoule.",
      "Ferme l'interrupteur et lis la tension. Ouvre-le : le voltmètre doit retomber à 0 V.",
    ],
    lecons: ["1C", "1F"],
  },
  "sch-deux-boucles": {
    title: "Deux ampoules, deux interrupteurs", client: "Pour aller plus loin · facultatif",
    radio: "Sur le toit, il faut deux éclairages : un sur le mât, un sur la boîte à outils. Une seule pile, et pas question d'allumer les deux quand un seul suffit.",
    brief: (v) => `Dessine les deux éclairages sur la même pile de ${v.volts} V : chaque ampoule a son interrupteur. Un ampèremètre montre tout le courant que la pile fournit.`,
    points: () => [
      "Dessine une première boucle complète : pile, interrupteur, ampoule.",
      "Ajoute la seconde ampoule et son interrupteur sur une autre boucle, qui repart des deux mêmes bornes de la pile.",
      "Place l'ampèremètre là où passe le courant des deux boucles à la fois.",
      "Essaie les quatre positions des interrupteurs, et compare le courant avec une ampoule puis avec deux.",
    ],
    lecons: ["1B", "1D", "1F"],
  },
  "sch-plan-club": {
    title: "Le plan faux du club", client: "Épreuve du module · Le plan",
    radio: "Un ancien du club a dessiné le plan de la lampe d'établi avec ses deux appareils de mesure. Monté tel quel, rien ne s'allume. Sans plan juste, pas de radio : à toi de le corriger.",
    brief: (v) => `Corrige le plan : sur ${v.volts} V, l'ampoule s'allume avec l'interrupteur, l'ampèremètre lit son courant et le voltmètre sa tension. Quatre erreurs s'y cachent.`,
    points: () => [
      "Suis le chemin du courant, de la borne + à la borne − : la boucle est-elle fermée ?",
      "Vérifie que l'interrupteur commande vraiment l'ampoule, sans fil qui le contourne.",
      "Place l'ampèremètre dans la boucle : tout le courant de l'ampoule doit le traverser.",
      "Place le voltmètre à côté : une pointe sur chaque borne de l'ampoule.",
    ],
    lecons: ["1B", "1C", "1D", "1F"],
  },
  // ——— Niveau 1 · section 2 : résistance, loi d'Ohm, série, parallèle, pont diviseur ———
  "sch-courant-voulu": {
    title: "Un courant sur commande", client: "Ta radio · cadran",
    radio: "Le plan de ta radio dit seulement : « ici, il doit passer tant de milliampères ». La valeur de la résistance n'est pas écrite. C'est toi qui la trouves, et l'ampèremètre te dira si tu as raison.",
    brief: (v) => `Sur la pile de ${v.volts} V, fais passer entre ${String(v.min).replace(".", ",")} et ${String(v.max).replace(".", ",")} mA dans une résistance, et prouve-le à l'ampèremètre.`,
    points: () => [
      "Calcule la résistance qu'il faut : R = U / I. Attention aux milliampères.",
      "Choisis dans le tiroir la valeur normalisée la plus proche de ton calcul.",
      "Dessine la boucle : pile, résistance, et l'ampèremètre dans la boucle.",
      "Mets sous tension et compare la lecture à ton calcul.",
    ],
    lecons: ["2A", "2B", "2C"],
  },
  "deux-lampes": {
    title: "L'éclairage de l'établi", client: "Radio-club · installation",
    radio: "L'établi du club est long : une ampoule ne suffit pas. Le premier essai, deux ampoules à la suite dans la même boucle, n'a donné que deux lueurs orange.",
    brief: (v) => `Éclaire l'établi avec deux ampoules ${v.volts} V sur la pile de ${v.volts} V : un seul interrupteur commande les deux, et chacune brille à pleine puissance.`,
    points: () => [
      "Demande-toi quelle tension reçoit chaque ampoule quand elles sont en série.",
      "Monte-les en parallèle : chaque ampoule a sa branche, entre les deux mêmes nœuds.",
      "Place l'interrupteur là où passe le courant des deux branches.",
      "Vérifie : fermé, les deux éclairent ; ouvert, les deux s'éteignent.",
    ],
    lecons: ["2F", "2G"],
    hint: "En série, les deux ampoules se partagent la tension et éclairent peu : chacune doit recevoir toute la tension, en parallèle.",
  },
  "reglage-volume": {
    title: "Le bouton de volume", client: "Ta radio · volume",
    radio: "Le bouton de volume de ta radio est un potentiomètre : un pont diviseur dont le point milieu se déplace. Mais l'étage qui suit ne supporte pas toute la tension de la pile.",
    brief: (v) => `Sur la pile de ${v.volts} V, le curseur doit donner de 0 V (en bas) à ${String(v.target).replace(".", ",")} V (en haut), pas plus. Le voltmètre lit la tension du curseur.`,
    points: () => [
      "Pose le potentiomètre : le bas de la piste à la borne −, le curseur vers le voltmètre.",
      "Seul, il monterait jusqu'à la tension de la pile. Ajoute une résistance en série au-dessus de la piste pour retenir les volts en trop.",
      "Calcule cette résistance : elle forme un pont diviseur avec toute la piste.",
      "Pousse le curseur en haut, puis en bas, et lis les deux tensions.",
    ],
    lecons: ["2I", "2J"],
  },
  "diviseur-charge": {
    title: "Le pont qui s'écroule", client: "Ta radio · cadran",
    radio: "Tu as calculé un pont diviseur pour alimenter le cadran lumineux de la radio. À vide, la tension est parfaite. Dès que le cadran est branché, elle s'écroule : il tire du courant sur le pont.",
    brief: (v) => `Le cadran se comporte comme une résistance de ${String(v.load! / 1000).replace(".", ",")} kΩ et veut ${String(v.p!.target).replace(".", ",")} V. Fabrique cette tension à partir de la pile de ${v.volts} V, cadran branché, sans que la pile fournisse plus de ${v.total} mA.`,
    points: () => [
      "Dessine le pont : deux résistances en série sur la pile.",
      "Branche le cadran (la charge) en parallèle sur la résistance du bas, et le voltmètre sur le cadran.",
      "Recalcule la résistance du bas avec le cadran en parallèle, ou applique la règle du dix.",
      "Vérifie la tension du cadran et le courant total de la pile.",
    ],
    lecons: ["2G", "2I", "2J"],
    specs: (v) => [`Tension aux bornes du cadran : ${String(v.p!.target).replace(".", ",")} V à 5 % près, cadran branché.`, `La pile fournit ${v.total} mA au plus.`],
    hint: "Le cadran se branche en parallèle sur la résistance du bas. Un pont dont les résistances sont dix fois plus faibles que la charge se laisse peu influencer.",
  },
  "sch-valeur-introuvable": {
    title: "La valeur qui n'existe pas", client: "Pour aller plus loin · facultatif",
    radio: "Le plan d'un appareil de mesure du club exige un courant précis, à 1,5 % près. Tu fais le calcul : la résistance qu'il faut n'existe pas dans le tiroir. Un ancien sourit : « Deux résistances, et tu l'as. »",
    brief: (v) => `Sous ${v.volts} V, fais passer exactement ${String(v.target).replace(".", ",")} mA (à 1,5 % près) avec deux résistances du tiroir. L'ampèremètre lit tout le courant de la pile.`,
    points: () => [
      "Calcule la résistance totale qu'il faut : R = U / I.",
      "Repère la valeur normalisée la plus proche, et l'écart qui reste.",
      "Comble l'écart : une petite résistance en série ajoute des ohms, une grande en parallèle en retire.",
      "Vérifie le courant à l'ampèremètre.",
    ],
    lecons: ["2C", "2F", "2G"],
  },
  "pont-mesure": {
    title: "La référence contrôlée", client: "Épreuve du module · Le volume",
    radio: "Le module de volume de ta radio a besoin d'une tension de référence, plus basse que la pile et économe. Au club, un montage n'est accepté que s'il est prouvé : une tension, un courant, deux appareils.",
    brief: (v) => `À partir de ${v.volts} V, fabrique ${String(v.target).replace(".", ",")} V avec un pont diviseur qui consomme moins de ${v.total} mA. Prouve la tension au voltmètre et le courant à l'ampèremètre.`,
    points: () => [
      "Choisis le rapport des deux résistances pour obtenir la bonne fraction de la pile.",
      "Choisis leur ordre de grandeur pour tenir le courant : R1 + R2 = U / I au minimum.",
      "Pose le voltmètre en parallèle sur la résistance du bas : c'est la sortie.",
      "Pose l'ampèremètre en série avec la pile : il voit tout le courant.",
    ],
    lecons: ["2I", "1C", "1D"],
  },
  // ——— Niveau 1 · section 3 : interrupteurs, logique des contacts, LED, potentiomètre ———
  veilleuse: {
    title: "Dépanne le voyant de veille", client: "Ta radio · dépannage",
    radio: "Le voyant de veille de ta radio, câblé par un débutant, reste noir. Deux erreurs sur son schéma : une LED n'a qu'un sens, et elle ne supporte pas n'importe quel courant.",
    brief: (v) => `Répare le schéma sur la pile de ${v.volts} V : la LED rouge doit s'allumer, entre ${v.min} et ${v.max} mA.`,
    points: () => [
      "Vérifie le sens de la LED : sur le schéma, son triangle pointe dans le sens du courant, du + vers le −.",
      "Regarde la résistance : quel courant laisse-t-elle passer ?",
      "Calcule la bonne valeur : la LED rouge garde environ 2 V, la résistance prend le reste. Choisis une valeur normalisée.",
      "Mets sous tension et vérifie le courant.",
    ],
    lecons: ["3D", "2C"],
    specs: (v) => [`La LED rouge s'allume, entre ${v.min} et ${v.max} mA.`, "Rien ne grille, rien ne chauffe."],
  },
  "voyant-radio": {
    title: "Le voyant de marche", client: "Ta radio · façade",
    radio: "La façade de ta radio reçoit ses deux premières pièces : l'interrupteur de marche et son voyant rouge. Un voyant n'a pas besoin de briller fort : quelques milliampères suffisent, et la pile dure plus longtemps.",
    brief: (v) => `Dessine l'interrupteur de marche et le voyant rouge sur la pile de ${v.volts} V : la LED s'allume quand la radio est en marche, entre ${v.min} et ${v.max} mA.`,
    points: () => [
      "Place l'interrupteur de marche dans la boucle.",
      "Ajoute la LED dans le bon sens, et sa résistance en série.",
      "Calcule la résistance : la LED rouge garde environ 2 V, la résistance prend le reste.",
      "Essaie les deux positions de l'interrupteur.",
    ],
    lecons: ["3A", "3D"],
    hint: "Pile, interrupteur, résistance et LED dans la même boucle. La résistance prend la tension de la pile moins les 2 V de la LED.",
  },
  "alarme-portiere": {
    title: "Le voyant « PRÊT » du banc", client: "Banc d'essai · logique de contacts",
    radio: "Le banc d'essai du club ne doit donner le feu vert que si tout est en place. Un bouton de test permet quand même de vérifier que le voyant n'est pas grillé.",
    brief: (v) => `Sur ${v.volts} V, le voyant rouge « PRÊT » s'allume si le capot est fermé ET le câble branché, OU si l'on appuie sur le bouton test. Trois contacts : capot, câble, test. LED entre ${v.min} et ${v.max} mA.`,
    points: () => [
      "Dresse la table de vérité : trois contacts, huit lignes.",
      "Un ET se câble avec deux contacts en série, un OU avec deux contacts en parallèle.",
      "Assemble : capot et câble en série, le bouton test en parallèle sur cet ensemble.",
      "Ajoute la LED et sa résistance, puis essaie les combinaisons de ta table.",
    ],
    lecons: ["3B", "3D"],
    specs: (v) => ["Capot ET câble fermés : le voyant s'allume.", "Bouton test fermé : le voyant s'allume, quels que soient les deux autres.", "Un seul des contacts capot ou câble, sans test : voyant éteint.", `Courant de la LED entre ${v.min} et ${v.max} mA.`],
    hint: "Série = ET, parallèle = OU : capot et câble en série, le bouton test en parallèle sur cet ensemble.",
  },
  "va-et-vient": {
    title: "Le va-et-vient du local", client: "Radio-club · installation",
    radio: "Le local du club a deux portes. Entrer par l'une et devoir traverser dans le noir pour éteindre à l'autre : pas question.",
    brief: (v) => `Une lampe ${v.volts} V commandée depuis les deux portes : basculer l'un ou l'autre des deux inverseurs change toujours son état.`,
    points: () => [
      "Pose deux inverseurs : chacun a un commun et deux sorties.",
      "Relie les deux sorties de l'un aux deux sorties de l'autre : ce sont les navettes.",
      "Relie le commun du premier à la borne +, et le commun du second à la lampe.",
      "Essaie les quatre positions : chaque bascule doit changer l'état de la lampe.",
    ],
    lecons: ["3A", "3B"],
  },
  "couloir-temoin": {
    title: "Va-et-vient avec témoin", client: "Pour aller plus loin · facultatif",
    radio: "Le va-et-vient du local fonctionne. Le club veut en plus un témoin vert, toujours allumé, qui montre que le tableau est sous tension même quand la lampe est éteinte.",
    brief: (v) => `Sur ${v.volts} V : la lampe en va-et-vient depuis deux inverseurs, plus une LED verte toujours allumée, entre ${v.min} et ${v.max} mA.`,
    points: () => [
      "Redessine le va-et-vient : deux inverseurs, deux navettes.",
      "Ajoute une branche pour la LED verte et sa résistance. Où la brancher pour qu'elle ne dépende d'aucun inverseur ?",
      "Calcule sa résistance : la LED verte garde environ 2,2 V.",
      "Essaie les quatre positions : la LED ne doit jamais s'éteindre.",
    ],
    lecons: ["2G", "3B", "3D"],
  },
  "sch-guirlande": {
    title: "La barre de niveau", client: "Pour aller plus loin · facultatif",
    radio: "Ta radio aura une barre de trois LED rouges. L'alimentation est comptée : si chaque LED a sa propre branche, tu paies le courant trois fois. Il y a plus malin.",
    brief: (v) => `Allume trois LED rouges sur ${v.volts} V, chacune avec au moins 8 mA, sans que l'alimentation fournisse plus de ${v.total} mA en tout.`,
    points: () => [
      "Compte le courant total si chaque LED a sa branche : tient-il dans le budget ?",
      "Essaie en série : le même courant traverse les trois LED, et leurs tensions s'ajoutent (3 × 2 V).",
      "Calcule la résistance avec la tension qui reste.",
      "Vérifie le courant de chaque LED et le courant total.",
    ],
    lecons: ["2F", "2H", "3D"],
  },
  "trois-postes": {
    title: "Trois postes d'écoute", client: "Épreuve du module · La façade",
    radio: "Le club installe trois postes d'écoute. Chacun a son interrupteur et son voyant (rouge, jaune, vert), sur la même alimentation, qui ne peut pas tout donner.",
    brief: (v) => `Sur ${v.volts} V : trois LED, une par poste, chacune avec son interrupteur et entre ${v.min} et ${v.max} mA. Les trois allumées, l'alimentation fournit ${v.total} mA au plus.`,
    points: () => [
      "Dessine trois branches en parallèle : dans chacune, un interrupteur, une résistance et une LED.",
      "Calcule une résistance par couleur : rouge 2 V, jaune 2,1 V, vert 2,2 V.",
      "Additionne les trois courants (loi des nœuds) et compare au budget.",
      "Essaie chaque interrupteur seul, puis les trois ensemble.",
    ],
    lecons: ["2G", "2H", "3A", "3D"],
  },
  "sch-relais-lampe": {
    title: "La grosse lampe du banc", client: "Radio-club · banc d'essai",
    radio: "La grosse lampe du banc d'essai consomme beaucoup. Le petit interrupteur du pupitre, lui, est fait pour de faibles courants : il noircirait en quelques semaines. Il lui faut un intermédiaire.",
    brief: (v) => `Sur ${v.volts} V : l'interrupteur du pupitre commande un relais, et le contact du relais allume la lampe. Le courant de la lampe ne passe jamais par l'interrupteur.`,
    points: () => [
      "Dessine la boucle de commande : pile, interrupteur, électroaimant du relais.",
      "Dessine la boucle commandée : pile, contact du relais, lampe.",
      "Vérifie que les deux boucles ne partagent que la pile.",
      "Ferme l'interrupteur : le relais colle, la lampe s'allume.",
    ],
    lecons: ["3A", "3C"],
  },
  // ——— Niveau 1 · section 4 : signaux, décibels, niveaux logiques, banc de test ———
  "gbf-efficace": {
    title: "Le signal de test audio", client: "Radio-club · banc d'essai",
    radio: "Pour régler la partie audio de ta radio, il faut lui envoyer un signal parfaitement connu. Le cahier du club le donne en valeur efficace ; le générateur, lui, se règle en crête.",
    brief: (v) => `Règle le générateur pour envoyer une sinusoïde de ${String(v.p!.rms).replace(".", ",")} V efficaces à ${v.p!.f} Hz dans un module de 10 kΩ, et contrôle-la à l'oscilloscope.`,
    points: () => [
      "Convertis la valeur efficace en crête : crête = efficace × 1,41.",
      "Règle le générateur : forme, fréquence, amplitude.",
      "Relie le générateur au module, et pose la voie 1 de l'oscilloscope sur le module.",
      "Lis la crête et la période sur l'écran, et compare à tes calculs.",
    ],
    lecons: ["4C", "4E", "4J"],
  },
  "horloge-carre": {
    title: "Le signal carré de contrôle", client: "Radio-club · banc d'essai",
    radio: "Le compteur du banc avance d'un pas à chaque carré qu'il reçoit. Il veut un signal franc entre 0 V et son niveau haut. Une tension négative l'abîmerait.",
    brief: (v) => `Règle le générateur pour un carré qui va de 0 V à ${String(v.p!.high).replace(".", ",")} V, à ${v.p!.f} Hz, et contrôle-le à l'oscilloscope. Jamais négatif.`,
    points: () => [
      "Un générateur dessine son signal de part et d'autre de son décalage : quelle crête et quel décalage donnent un carré de 0 V au niveau haut ?",
      "Règle la forme, la fréquence, l'amplitude et le décalage.",
      "Pose la voie 1 de l'oscilloscope sur le compteur.",
      "Vérifie à l'écran le niveau bas, le niveau haut et la période.",
    ],
    lecons: ["4B", "4G", "4J"],
    specs: (v) => [`Carré : bas à 0 V, haut à ${String(v.p!.high).replace(".", ",")} V (à 0,2 V près).`, `Fréquence ${v.p!.f} Hz.`, "Voie 1 de l'oscilloscope aux bornes du compteur."],
  },
  "oscillo-deux-voies": {
    title: "Diviser un signal, preuve à l'appui", client: "Ta radio · entrée",
    radio: "Un signal trop fort déforme le son dès l'entrée de ta radio. Deux résistances suffisent à le réduire, mais au club on ne croit un atténuateur que lorsqu'on voit l'entrée et la sortie sur le même écran.",
    brief: (v) => `Fabrique un atténuateur qui divise le signal par ${v.p!.k}, et prouve-le à l'oscilloscope : voie 1 sur l'entrée, voie 2 sur la sortie.`,
    points: () => [
      "Un atténuateur est un pont diviseur : choisis le rapport des deux résistances.",
      "Relie le générateur au pont.",
      "Pose la voie 1 sur la sortie du générateur, la voie 2 sur la résistance du bas.",
      "Compare les deux crêtes à l'écran : leur rapport est le gain.",
    ],
    lecons: ["2I", "4F", "4J"],
    specs: (v) => [`Sortie = entrée ÷ ${v.p!.k}, à 5 % près.`, "Voie 1 : sortie du générateur. Voie 2 : sortie de l'atténuateur."],
  },
  "seuil-logique": {
    title: "Un « 1 » qui ne dépasse pas", client: "Ta radio · façade",
    radio: "Le module d'affichage de ta radio envoie ses « 1 » sous une tension trop haute pour l'entrée logique qui les lit. Il faut les abaisser, sans les faire tomber dans la zone où rien n'est garanti.",
    brief: (v) => `Le module sort un niveau haut de ${v.volts} V ; l'entrée n'accepte que ${String(v.target).replace(".", ",")} V au plus. Ramène le niveau haut à ${String(v.target).replace(".", ",")} V avec deux résistances, sans tirer plus de ${String(v.total).replace(".", ",")} mA, et prouve-le au voltmètre.`,
    points: () => [
      "Calcule le rapport du pont diviseur : tension voulue sur tension de départ.",
      "Choisis l'ordre de grandeur des résistances pour tenir le courant.",
      "Pose le voltmètre à la place de l'entrée : entre le point milieu et la borne −.",
      "Vérifie que la tension obtenue compte bien pour un « 1 ».",
    ],
    lecons: ["2I", "4I"],
    specs: (v) => [`Le voltmètre lit ${String(v.target).replace(".", ",")} V à 5 % près.`, `Courant tiré sur la sortie : ${String(v.total).replace(".", ",")} mA au plus.`, "Le voltmètre remplace l'entrée : entre le point milieu et le −."],
  },
  "niveau-ligne": {
    title: "L'atténuateur en décibels", client: "Épreuve du module · Le signal",
    radio: "Le signal de test du club est bien trop fort pour l'entrée de ta radio. Le cahier donne l'atténuation en décibels, comme sur tous les appareils audio. À toi de la traduire en résistances.",
    brief: (v) => `Le signal de test fait ${String(v.p!.vin).replace(".", ",")} V crête. L'entrée de ta radio le veut atténué de ${Math.abs(v.p!.db)} dB. Fabrique l'atténuateur avec deux résistances, sans tirer plus de ${String(v.p!.imax).replace(".", ",")} mA crête sur le générateur.`,
    points: () => [
      "Traduis les décibels en rapport de tensions : −20 dB divise par 10, −6 dB divise par 2.",
      "Choisis deux résistances qui donnent ce rapport en pont diviseur.",
      "Vérifie le courant crête tiré sur le générateur : crête / (R1 + R2).",
      "Mesure la sortie à l'oscilloscope, voie 1 sur la résistance du bas.",
    ],
    lecons: ["2I", "4F", "4J"],
  },
  // ——— Niveau 1 · section 5 : condensateur, constante de temps, pointes et lissage ———
  "rc-tau": {
    title: "La mise sous tension en douceur", client: "Ta radio · alimentation", difficulty: "facile",
    radio: "À l'allumage, la tension arrive d'un coup sur l'étage audio de ta radio, et le haut-parleur fait « ploc ». Une résistance et un condensateur la font monter en douceur.",
    points: () => [
      "Dessine la résistance en série, puis le condensateur vers la borne −.",
      "Choisis R et C pour que leur produit donne la constante de temps demandée.",
      "Pose la voie 1 de l'oscilloscope sur le condensateur.",
      "Mets sous tension : au bout d'une constante de temps, la tension doit être à 63 % de la pile.",
    ],
    lecons: ["5B", "5H", "5I"],
  },
  "retard-logique": {
    title: "Le retard de mise en route", client: "Ta radio · alimentation",
    radio: "Dans ta radio, l'étage audio ne doit démarrer qu'un instant après l'alimentation. Le signal de mise en marche passe donc par un RC : il n'atteint le seuil du module suivant qu'avec du retard.",
    points: () => [
      "Place la résistance en série et le condensateur vers la masse.",
      "Le seuil est à la moitié de la tension : il est franchi au bout de 0,7 × R × C. Calcule le produit R × C qu'il te faut.",
      "Choisis une résistance et un condensateur qui donnent ce produit.",
      "Mesure le retard à l'oscilloscope, voie 1 sur le condensateur.",
    ],
    lecons: ["4I", "5H", "5I", "5J"],
  },
  derivateur: {
    title: "Un top à chaque front", client: "Radio-club · banc d'essai",
    radio: "Le banc du club veut un top bref à chaque fois que son signal carré change d'état. Un condensateur en série ne laisse passer que les changements : c'est exactement ce qu'il faut.",
    points: () => [
      "Place le condensateur en série et la résistance vers la masse.",
      "Choisis une constante de temps bien plus courte que la demi-période du carré.",
      "Pose la voie 1 sur la résistance.",
      "Vérifie à l'écran : une pointe à chaque front, puis retour à zéro avant le front suivant.",
    ],
    lecons: ["5E", "5H", "5K"],
  },
  integrateur: {
    title: "Du carré au triangle", client: "Pour aller plus loin · facultatif",
    radio: "Avec le condensateur à la masse, un RC lisse un carré. Et si la constante de temps est bien plus longue que la période, le condensateur n'a le temps que de commencer sa charge : le carré devient un triangle.",
    points: () => [
      "Place la résistance en série et le condensateur vers la masse.",
      "Choisis une constante de temps bien plus longue que la période du carré.",
      "Trop longue, le triangle devient minuscule : vise la fourchette demandée.",
      "Mesure le triangle à l'oscilloscope, voie 1 sur le condensateur.",
    ],
    lecons: ["4H", "5D", "5L"],
  },
  minuterie: {
    title: "Le voyant qui s'efface", client: "Épreuve du module · La liaison RC",
    radio: "Quand tu coupes ta radio, son voyant rouge doit rester allumé quelques secondes, le temps de montrer que l'arrêt est bien pris en compte, puis s'éteindre tout seul. Un condensateur fera le réservoir.",
    points: () => [
      "Dessine le voyant : interrupteur, résistance, LED.",
      "Ajoute le condensateur de réserve : il se charge quand l'interrupteur est fermé, et se vide dans la LED quand il s'ouvre.",
      "Respecte le sens du condensateur polarisé.",
      "Règle R et C pour la durée demandée, sans dépasser le courant de la LED en marche.",
    ],
    lecons: ["3D", "5E", "5G", "5I"],
  },
  // ——— Niveau 1 · section 6 : transformateur, diodes, redressement, zener ———
  "transfo-lampe": {
    title: "Le transformateur secteur", client: "Ta radio · alimentation secteur",
    radio: "Ta radio doit pouvoir se brancher sur le secteur. Pas question d'y faire entrer 230 V : un transformateur abaisse la tension et isole l'appareil de la prise. Premier essai sur une simple lampe.",
    brief: (v) => `Alimente une lampe ${v.nominal} V depuis le secteur 230 V, à travers un transformateur. Choisis le bon rapport.`,
    points: () => [
      "Relie le secteur au primaire du transformateur.",
      "Calcule le rapport de transformation qui donne la tension de la lampe.",
      "Relie la lampe au secondaire : aucun fil ne doit relier les deux côtés.",
      "Mets sous tension et vérifie que la lampe éclaire normalement.",
    ],
    lecons: ["4E", "6A"],
  },
  redresseur: {
    title: "Du transformateur au continu", client: "Ta radio · alimentation secteur",
    radio: "Le transformateur de ta radio donne 12 V alternatifs, soit 17 V crête. Ses modules, eux, veulent du continu : il faut couper l'alternance négative, puis combler les creux.",
    brief: (v) => `Le module (${v.load} Ω) veut du continu à partir du transformateur 12 V : redresse avec une diode et lisse avec un condensateur, pour une ondulation de ${String(v.p!.ripple).replace(".", ",")} V au plus.`,
    points: () => [
      "Place la diode en série : elle ne laisse passer que l'alternance positive.",
      "Ajoute le condensateur réservoir en parallèle sur le module, dans le bon sens.",
      "Choisis sa capacité : plus elle est grande, moins la tension redescend entre deux crêtes.",
      "Mesure l'ondulation à l'oscilloscope sur le module.",
    ],
    lecons: ["6B", "6E", "6G"],
  },
  "zener-5v": {
    title: "La tension stable du préampli", client: "Ta radio · préampli",
    radio: "Le préampli de ta radio veut une tension qui ne bouge pas, même quand la pile s'use. Une diode zener, montée à l'envers, garde la même tension à ses bornes tant qu'un peu de courant la traverse.",
    brief: (v) => `Le préampli (${v.load} Ω) veut ${String(v.p!.vz).replace(".", ",")} V stables à partir de la pile de ${v.volts} V. Une zener et sa résistance en série.`,
    points: () => [
      "Place la zener en parallèle sur le préampli, cathode vers le +.",
      "La résistance en série prend la différence entre la pile et la zener.",
      "Calcule-la pour le courant du préampli plus quelques milliampères dans la zener.",
      "Vérifie la tension du préampli et le courant de la zener.",
    ],
    lecons: ["2H", "6I"],
    specs: (v) => [`Tension du préampli : ${String(v.p!.vz).replace(".", ",")} V à 6 % près.`, "La zener garde au moins 2 mA, et au plus 40 mA.", "La zener se monte en inverse : cathode vers le +, en parallèle sur le préampli."],
  },
  "secours-schottky": {
    title: "La protection qui ne coûte rien", client: "Ta radio · alimentation",
    radio: "Une alimentation branchée à l'envers, et un module de ta radio est détruit. Une diode en série l'en protège, mais elle prélève son péage de tension. Toutes les diodes ne prélèvent pas le même.",
    points: () => [
      "Place une diode en série avec le module, dans le sens passant.",
      "Calcule la tension qui reste au module avec une diode ordinaire, puis avec une Schottky.",
      "Garde celle qui laisse assez de tension.",
      "Vérifie les deux cas : alimentation à l'endroit, puis à l'envers.",
    ],
    lecons: ["6B", "6C", "6D"],
  },
  "restauration-continu": {
    title: "Recentrer le signal", client: "Pour aller plus loin · facultatif",
    radio: "Un signal qui oscille autour de 0 V passe la moitié de son temps en négatif, et le module suivant ne le supporte pas. Un condensateur en série et une diode vers la masse le remontent tout entier au-dessus de zéro.",
    points: () => [
      "Place le condensateur en série avec le signal.",
      "Ajoute la diode entre la sortie et la masse : dans quel sens, pour qu'elle conduise quand la sortie veut descendre sous zéro ?",
      "Ajoute une résistance de charge entre la sortie et la masse.",
      "Vérifie à l'oscilloscope : le bas du signal est posé près de 0 V.",
    ],
    lecons: ["5E", "6B", "6J"],
  },
  "pont-graetz": {
    title: "Le pont de diodes", client: "Épreuve du module · L'alimentation",
    radio: "Avec une seule diode, l'alimentation de ta radio ne se recharge que 50 fois par seconde, et un ronflement s'entend dans le son. Quatre diodes redressent les deux alternances : deux fois plus de recharges, deux fois moins de creux.",
    points: () => [
      "Dessine le pont : quatre diodes, deux entrées pour le transformateur, une sortie + et une sortie −.",
      "Suis le courant pour chaque alternance : il traverse toujours deux diodes et sort du même côté.",
      "Ajoute le condensateur réservoir sur le module, dans le bon sens.",
      "Mesure l'ondulation à l'oscilloscope : elle bat à 100 Hz.",
    ],
    lecons: ["6F", "6G"],
  },
  doubleur: {
    title: "Le doubleur de tension", client: "Pour aller plus loin · facultatif",
    radio: "Le transformateur du banc ne donne que 6 V crête, et il en faudrait presque le double. Deux diodes et deux condensateurs y parviennent, sans changer de transformateur.",
    points: () => [
      "Premier étage : un condensateur en série et une diode vers la masse remontent le signal au-dessus de zéro.",
      "Second étage : une diode charge le condensateur de sortie sur la crête du signal remonté.",
      "Respecte le sens des diodes et des condensateurs.",
      "Mesure la tension continue de sortie et son ondulation, voie 1 sur le condensateur de sortie.",
    ],
    lecons: ["6E", "6G", "6L"],
  },
  // ——— Niveau 1 · sections 7 à 10 ———
  "roue-libre": {
    title: "Le relais de mise en marche", client: "Ta radio · alimentation secteur", difficulty: "facile",
    radio: "Le relais qui met ta radio en marche fait une étincelle à chaque coupure, et son interrupteur de commande s'use à vue d'œil. La bobine du relais refuse que son courant s'arrête d'un coup : il faut lui offrir un autre chemin.",
    points: () => [
      "Dessine la boucle de commande : pile, interrupteur, bobine du relais.",
      "Ajoute une diode aux bornes de la bobine : c'est la diode de roue libre.",
      "Choisis son sens : en marche normale, elle ne doit pas conduire.",
      "Ouvre l'interrupteur et vérifie que la tension à ses bornes reste dans la limite.",
    ],
    lecons: ["7D", "7E"],
  },
  "relais-moteur": {
    title: "Le relais du moteur d'antenne", client: "Radio-club · antenne",
    radio: "Le moteur qui oriente l'antenne du club tire trop de courant pour le petit interrupteur du pupitre. Un relais fait l'intermédiaire, et sa bobine doit être protégée à la coupure.",
    points: () => [
      "Dessine la boucle de commande : pile, interrupteur, bobine du relais.",
      "Dessine la boucle commandée : pile, contact du relais, moteur.",
      "Ajoute la diode de roue libre aux bornes de la bobine, cathode côté +.",
      "Ferme puis ouvre l'interrupteur : le moteur suit.",
    ],
    lecons: ["3C", "7E"],
  },
  "rl-tau": {
    title: "Le temps de réponse de la bobine", client: "Épreuve du module · La bobine d'antenne",
    radio: "Dans une bobine, le courant ne s'installe pas d'un coup : il lui faut quelques constantes de temps. Avant de bobiner la self d'antenne de ta radio, apprends à régler ce délai.",
    points: () => [
      "Place la bobine en série avec une résistance sur le générateur.",
      "Calcule la résistance qui donne la constante de temps demandée : L / R, en comptant le fil de la bobine.",
      "Pose la voie 1 sur la résistance : sa tension est l'image du courant.",
      "Vérifie que le courant atteint son palier avant le front suivant.",
    ],
    lecons: ["7B", "7C"],
  },
  "rl-passe-bas": {
    title: "Le filtre à bobine", client: "Ta radio · alimentation",
    radio: "Une bobine s'oppose d'autant plus à un signal qu'il est rapide. En série sur le trajet du son, elle laisse passer les graves et freine un sifflement aigu.",
    points: () => [
      "Place la bobine en série et la résistance vers la masse.",
      "Calcule la réactance de la bobine à 300 Hz, puis à 10 kHz.",
      "Choisis la résistance pour que la coupure tombe entre les deux.",
      "Compare à l'oscilloscope ce qui passe aux deux fréquences.",
    ],
    lecons: ["8B", "8C"],
  },
  "passe-bas": {
    title: "Chasser le sifflement", client: "Ta radio · audio", difficulty: "facile",
    radio: "Un sifflement aigu, à 10 kHz, pollue la voix de ta radio, qui se tient autour de 300 Hz. Un filtre passe-bas laisse la voix et retient le sifflement.",
    points: () => [
      "Place la résistance en série et le condensateur vers la masse.",
      "Choisis une fréquence de coupure entre la voix et le sifflement.",
      "Calcule R et C : fc = 1 / (6,28 × R × C).",
      "Vérifie à l'oscilloscope ce qui reste de la voix, puis du sifflement.",
    ],
    lecons: ["8A", "8C", "8D"],
  },
  "passe-haut": {
    title: "Le condensateur de liaison", client: "Ta radio · audio",
    radio: "Le son sort du préampli de ta radio posé sur 5 V de continu. L'étage suivant ne veut que le son. Un condensateur en série bloque le continu, à condition de ne pas couper aussi les graves.",
    points: () => [
      "Place le condensateur en série et la résistance vers la masse.",
      "Choisis une fréquence de coupure bien en dessous du son à garder.",
      "Calcule le condensateur pour cette coupure.",
      "Vérifie à l'oscilloscope : plus de continu, et le son presque entier.",
    ],
    lecons: ["5E", "8E"],
  },
  "passe-bande": {
    title: "Une seule fréquence passe", client: "Ta radio · filtres",
    radio: "Une bobine et un condensateur en série s'annulent à une seule fréquence : leur résonance. C'est le principe de l'accord de ta radio, essayé ici sur une tonalité de test.",
    points: () => [
      "Place la bobine et le condensateur en série depuis le générateur, la résistance vers la masse.",
      "Calcule L et C pour que la résonance tombe sur la tonalité.",
      "Vérifie à l'oscilloscope qu'elle passe presque entière.",
      "Change la fréquence du générateur : loin de la résonance, presque rien ne passe.",
    ],
    lecons: ["8G", "8H"],
  },
  rejecteur: {
    title: "Le piège à sifflement", client: "Épreuve du module · Accord et filtres",
    radio: "Un sifflement à une fréquence précise gâche l'écoute. Un filtre passe-bas enlèverait aussi les aigus de la musique. Il faut un piège qui n'avale que cette fréquence.",
    points: () => [
      "Place une résistance en série depuis la source.",
      "Ajoute une bobine et un condensateur en série vers la masse : à leur résonance, ils forment presque un fil.",
      "Calcule L et C pour que la résonance tombe sur le sifflement.",
      "Vérifie à l'oscilloscope : le sifflement disparaît, le reste passe.",
    ],
    lecons: ["8G", "8H"],
  },
  "circuit-accorde": {
    title: "Le circuit d'accord", client: "Ta radio · accord", difficulty: "facile",
    radio: "Toutes les stations arrivent en même temps sur l'antenne de ta radio. Une bobine et un condensateur en parallèle n'en retiennent qu'une : celle dont la fréquence est leur résonance.",
    points: () => [
      "Place la bobine et le condensateur en parallèle.",
      "Calcule la capacité qui fait résonner la bobine sur la fréquence demandée.",
      "Choisis la valeur la plus proche et vérifie la fréquence obtenue.",
    ],
    lecons: ["8G", "9D"],
  },
  "detecteur-am": {
    title: "Le détecteur d'enveloppe", client: "Ta radio · détecteur", difficulty: "moyen",
    radio: "La station est choisie, mais le son est encore caché dans la porteuse, bien trop rapide pour un haut-parleur. Une diode, un condensateur et une résistance suivent ses crêtes et rendent le son.",
    points: () => [
      "Place la diode en série, puis le condensateur et la résistance en parallèle vers la masse.",
      "Choisis une constante de temps bien plus longue que la période de la porteuse.",
      "Mais bien plus courte que celle du son, pour pouvoir le suivre.",
      "Vérifie à l'oscilloscope : la sortie dessine le son, sans les dents de la porteuse.",
    ],
    lecons: ["6K", "9B"],
  },
  "ecoute-casque": {
    title: "Écouter au casque", client: "Ta radio · écoute",
    radio: "Ton détecteur rend le son. Reste à l'entendre : un écouteur peut servir lui-même de résistance du détecteur, s'il ne lui prend pas trop de courant.",
    points: () => [
      "Place la diode, le condensateur, et l'écouteur à la place de la résistance.",
      "Choisis l'écouteur : sa résistance doit être assez grande pour le détecteur.",
      "Recalcule le condensateur avec cette résistance.",
      "Vérifie le son à l'oscilloscope.",
    ],
    lecons: ["6K", "9E"],
  },
  "cable-accord": {
    title: "Le cadran à étalonner", client: "Ta radio · accord",
    radio: "Le câblage du cadran ajoute sa propre capacité au circuit d'accord, et les stations ne tombent plus en face de leurs graduations. Un condensateur d'étalonnage rattrape l'écart.",
    points: () => [
      "Repère sur le schéma la capacité déjà présente, en parallèle sur la bobine.",
      "Calcule la capacité totale qui donne la fréquence voulue.",
      "Ajoute en parallèle le condensateur qui manque : les capacités en parallèle s'additionnent.",
      "Vérifie la fréquence d'accord.",
    ],
    lecons: ["5F", "9D", "9F"],
  },
  selectivite: {
    title: "Une seule station à la fois", client: "Épreuve du module · Le récepteur",
    radio: "L'antenne de ta radio capte deux stations à la fois. Ton circuit d'accord doit garder l'une et écarter l'autre : il lui faut la bonne fréquence, et un pic assez fin.",
    points: () => [
      "Branche la résistance d'antenne, puis le circuit d'accord vers la masse.",
      "Accorde-le sur la station demandée : calcule le condensateur.",
      "Choisis la résistance d'antenne : trop faible, elle écrase le pic et les deux stations passent.",
      "Compare à l'oscilloscope le niveau des deux stations.",
    ],
    lecons: ["8H", "9C", "9D"],
  },
  "marquages-filtre": {
    title: "Le filtre du kit muet", client: "Ta radio · kit", difficulty: "facile",
    radio: "Le schéma d'usine de ta radio ne donne aucune valeur, seulement les marquages lus sur la carte. À toi de les décoder avant de remonter le filtre.",
    points: () => [
      "Décode les anneaux de la résistance.",
      "Décode le code à trois chiffres du condensateur.",
      "Remonte le passe-bas avec ces deux valeurs.",
      "Calcule sa fréquence de coupure et vérifie-la.",
    ],
    lecons: ["2C", "5C", "8C"],
  },
  "fusible-protection": {
    title: "Le fusible du module", client: "Ta radio · alimentation",
    radio: "Si un module de ta radio se met en court-circuit, la pile débite sans limite et tout chauffe. Un fusible coupe avant. Encore faut-il qu'il tienne en marche normale.",
    points: () => [
      "Calcule le courant normal du module.",
      "Choisis un calibre entre 1,5 et 3 fois ce courant.",
      "Place le fusible en série, côté +.",
      "Vérifie les deux cas : marche normale, puis court-circuit.",
    ],
    lecons: ["2B", "10E"],
  },
  "anti-ronflement": {
    title: "Le petit haut-parleur", client: "Ta radio · audio",
    radio: "Le haut-parleur de 5 cm de ta radio ne sait pas rendre les graves : en dessous de 200 Hz, il grésille et gaspille la pile. Autant écarter ces graves avant l'ampli.",
    points: () => [
      "Place un passe-haut : condensateur en série, résistance vers la masse.",
      "Règle sa coupure vers 200 Hz.",
      "Vérifie que la voix passe presque entière.",
      "Vérifie que les graves sont nettement réduits.",
    ],
    lecons: ["8E", "10F"],
  },
  "alarme-chaud": {
    title: "Le relais thermique", client: "Pour aller plus loin · facultatif",
    radio: "Un relais peut surveiller une température à lui seul, ou presque. Il lui faut une thermistance CTN, cette résistance qui diminue quand elle chauffe : à chaud, elle laisse passer assez de courant pour le faire coller.",
    points: () => [
      "Place la CTN en série avec la bobine du relais.",
      "Calcule le courant de la bobine à 25 °C, puis à chaud : le relais ne doit coller qu'à chaud.",
      "Fais commander le buzzer par le contact du relais.",
      "Essaie les deux températures.",
    ],
    lecons: ["2I", "3C"],
  },
  "passe-bande-rc": {
    title: "Le mode « parole »", client: "Pour aller plus loin · facultatif",
    radio: "Pour suivre un bulletin dans le bruit, ta radio a un mode « parole » : elle ne garde que les fréquences de la voix, de 300 Hz à 4 kHz environ.",
    points: () => [
      "Place un passe-haut dont la coupure est vers 300 Hz.",
      "Fais-le suivre d'un passe-bas dont la coupure est vers 4 kHz.",
      "Applique la règle du facteur 10 pour que le second ne charge pas le premier.",
      "Vérifie trois fréquences : un grave, une voix, un aigu.",
    ],
    lecons: ["8C", "8E", "8F"],
  },
  // ——— Niveau 2 · l'ampli de la radio ———
  "b-commande": {
    title: "Le voyant « ampli en marche »", client: "Ton ampli · démarrer",
    radio: "Ton premier transistor. Le bouton de façade est minuscule et ne supporte que 2 mA, alors que le voyant en demande dix fois plus : un petit courant dans la base va commander le grand courant du collecteur.",
    points: () => [
      "Place le transistor NPN, émetteur à la masse.",
      "Mets la LED et sa résistance dans le collecteur, et calcule cette résistance pour le courant demandé.",
      "Relie le bouton à la base par une résistance, calculée pour rester sous 2 mA.",
      "Ferme puis ouvre le bouton : le voyant suit.",
    ],
    lecons: ["2.1C", "2.1F", "2.1G"],
  },
  "b-lampe": {
    title: "La lampe de l'établi d'écoute", client: "Radio-club · établi",
    radio: "Le petit interrupteur du pupitre ne peut pas porter le courant de la lampe de l'établi. Un transistor le fait à sa place, à condition de saturer franchement : à moitié ouvert, il chauffe.",
    points: () => [
      "Place la lampe dans le collecteur du transistor, émetteur à la masse.",
      "Calcule le courant de la lampe.",
      "Prévois un courant de base d'un dixième de ce courant, et calcule la résistance de base.",
      "Vérifie que le transistor est saturé : presque plus de tension entre collecteur et émetteur.",
    ],
    lecons: ["2.2A", "2.2B", "2.2C"],
  },
  "b-relais": {
    title: "Le relais du haut-parleur", client: "Ton ampli · sourdine",
    radio: "Un relais branchera le haut-parleur de ton ampli. Sa bobine est commandée par un transistor, et une bobine qu'on coupe produit une surtension : sans protection, le transistor claque à la première coupure.",
    points: () => [
      "Place la bobine du relais dans le collecteur du transistor.",
      "Calcule la résistance de base pour saturer franchement.",
      "Ajoute la diode de roue libre aux bornes de la bobine, cathode côté +.",
      "Ferme puis ouvre l'interrupteur, et vérifie la tension du collecteur à la coupure.",
    ],
    lecons: ["2.2C", "2.2D"],
  },
  "b-jour": {
    title: "Le voyant de jour", client: "Ton ampli · façade",
    radio: "La façade de ton ampli a un voyant qui gêne quand tu écoutes dans le noir. Il doit s'allumer à la lumière et s'éteindre seul quand la pièce s'assombrit. Une photorésistance mesure la lumière : sa résistance est faible au jour, très forte dans le noir.",
    points: () => [
      "Place la LED et sa résistance dans le collecteur du transistor, l'émetteur à la masse.",
      "Relie la photorésistance du + à la base : à la lumière, elle fournit le courant de base.",
      "Ajoute une résistance entre la base et l'émetteur : elle bloque le transistor dans le noir.",
      "Calcule la résistance de la LED pour le courant demandé, transistor saturé.",
    ],
    lecons: ["2.2A", "2.2B", "2.2C"],
  },
  "a-sourdine": {
    title: "Le bouton marche du préampli", client: "Ton ampli · sourdine",
    radio: "Le préampli ne doit être alimenté que lorsque tu appuies sur « marche ». Sa masse est commune à tout l'ampli : c'est donc le fil du + qu'il faut couper, avec un transistor PNP.",
    points: () => [
      "Place le PNP côté + : émetteur au +, le préampli dans son collecteur.",
      "Relie la base au bouton par une résistance, calculée pour saturer sans dépasser le courant du bouton.",
      "Ajoute une résistance entre la base et l'émetteur : elle bloque le PNP quand le bouton est ouvert.",
      "Vérifie les deux états : bouton fermé, puis ouvert.",
    ],
    lecons: ["2.2C", "2.2G"],
  },
  "a-anti-ploc": {
    title: "Le relais anti-ploc", client: "Épreuve du module · Sourdine et anti-ploc",
    radio: "À la mise sous tension, ton ampli fait « ploc » dans le haut-parleur. Le relais qui branche le haut-parleur doit attendre que tout soit stable : il lui faut un retard.",
    points: () => [
      "Place la bobine du relais dans le collecteur du NPN, avec sa diode de roue libre.",
      "Fabrique le retard : une résistance vers le +, un condensateur vers la masse.",
      "Relie ce retard à la base par une résistance, calculée pour saturer une fois le condensateur chargé.",
      "Vérifie les deux instants : relais au repos juste après la mise sous tension, collé une demi-seconde plus tard.",
    ],
    lecons: ["2.2D", "2.2H", "2.2I"],
  },
  "b-suiveur": {
    title: "Le pont qui ne s'écroule pas", client: "Ton ampli · tampon",
    radio: "Un pont diviseur donne la bonne tension à vide, mais il s'écroule dès qu'on lui branche une charge lourde. Le suiveur règle le problème : le pont ne fixe plus que la tension d'une base, et le transistor fournit le courant.",
    points: () => [
      "Place le transistor en suiveur : collecteur au +, la charge dans l'émetteur.",
      "Calcule la tension de base : celle de la charge, plus 0,65 V.",
      "Calcule le pont de base qui donne cette tension sans gaspiller la pile.",
      "Vérifie la tension sur la charge.",
    ],
    lecons: ["2.3B", "2.3C", "2.3G"],
  },
  "a-tampon": {
    title: "Le tampon entre la radio et l'ampli", client: "Épreuve du module · Tampon d'entrée",
    radio: "Le détecteur de ta radio ne fournit presque pas de courant. Un suiveur le relaie sans le charger et attaque l'étage suivant à sa place.",
    points: () => [
      "Place le suiveur : collecteur au +, l'étage suivant dans l'émetteur.",
      "Tiens la base par un pont, émetteur au repos vers le milieu de la pile.",
      "Choisis un pont assez léger pour que la source débite à peine.",
      "Fais entrer le signal par un condensateur, et vérifie à l'oscilloscope qu'il arrive presque entier.",
    ],
    lecons: ["2.3D", "2.3F", "2.3G", "2.3H"],
  },
  "b-source": {
    title: "Le voyant qui ignore la pile", client: "Ton ampli · sources de courant", difficulty: "moyen",
    radio: "Avec une simple résistance, le voyant de ton ampli faiblit quand la pile se vide. Une source de courant lui garde la même lumière, pile neuve ou fatiguée.",
    points: () => [
      "Place la LED dans le collecteur du transistor et une résistance dans l'émetteur.",
      "Tiens la base à une tension fixe, qui ne dépend pas de la pile.",
      "Calcule la résistance d'émetteur : c'est elle qui fixe le courant.",
      "Vérifie le courant sur 12 V, puis sur 15 V.",
    ],
    lecons: ["2.4B", "2.4C", "2.4D"],
  },
  "b-miroir": {
    title: "Recopier un courant", client: "Épreuve du module · Sources et miroirs",
    radio: "Un miroir de courant recopie un courant de référence dans une autre branche. C'est lui qui nourrira la paire d'entrée de ton ampli. Tu l'essaies ici sur un voyant.",
    points: () => [
      "Monte le premier transistor en diode : collecteur relié à sa base.",
      "Programme son courant avec une seule résistance vers le +.",
      "Relie la base et l'émetteur du second transistor à ceux du premier.",
      "Mets la LED dans le collecteur du second, et compare les deux courants.",
    ],
    lecons: ["2.4F", "2.4G"],
  },
  "b-ec": {
    title: "Le préampli de la radio", client: "Ton ampli · préampli", difficulty: "moyen",
    radio: "Le signal du détecteur est trop faible pour l'étage de sortie. Un émetteur commun le multiplie : son gain est le rapport de deux résistances.",
    points: () => [
      "Place le transistor en émetteur commun : une résistance dans le collecteur, une dans l'émetteur.",
      "Choisis ces deux résistances : leur rapport fixe le gain.",
      "Tiens la base par un pont, pour un collecteur au repos vers le milieu de sa plage.",
      "Fais entrer le signal par un condensateur de liaison, et mesure le gain à l'oscilloscope.",
    ],
    lecons: ["2.5B", "2.5D", "2.5E", "2.5F"],
  },
  "b-ec-stable": {
    title: "Un gain qui ne dépend pas du transistor", client: "Épreuve du module · Préampli",
    radio: "Les BC547 d'un même sachet n'ont pas tous le même gain en courant. Ton préampli doit pourtant donner le même gain en tension avec n'importe lequel : c'est la résistance d'émetteur qui garde la main.",
    points: () => [
      "Garde la résistance d'émetteur entière, grande devant la petite résistance cachée dans l'émetteur.",
      "Choisis le rapport des résistances de collecteur et d'émetteur pour le gain demandé.",
      "Calcule un pont de base assez raide pour le transistor le plus faible.",
      "Vérifie le gain avec les deux transistors extrêmes.",
    ],
    lecons: ["2.5C", "2.5D", "2.5F"],
  },
  "a-diff-repos": {
    title: "La paire au repos", client: "Ton ampli · entrée",
    radio: "L'entrée de ton ampli comparera le signal de la radio à ce qui sort de l'ampli. Avant tout signal, la paire doit être à l'équilibre : un seul courant, partagé à égalité.",
    points: () => [
      "Relie les deux émetteurs, et place la résistance de queue vers la masse.",
      "Tiens chaque base à mi-pile par son pont.",
      "Calcule la résistance de queue pour le courant demandé : les émetteurs sont 0,65 V sous les bases.",
      "Calcule les résistances de collecteur, et vérifie le partage.",
    ],
    lecons: ["2.6B", "2.6C"],
  },
  "a-diff": {
    title: "L'entrée différentielle", client: "Épreuve du module · Entrée différentielle",
    radio: "Le signal de la radio entre d'un côté de la paire. L'autre côté recevra plus tard le retour de l'ampli : ici, il ne reçoit que son pont.",
    points: () => [
      "Reprends la paire au repos : queue, ponts, résistances de collecteur.",
      "Ajoute une petite résistance dans chaque émetteur, pour élargir la plage sans déformation.",
      "Fais entrer le signal sur la base de gauche par un condensateur.",
      "Mesure le gain sur le collecteur de droite, et vérifie qu'il sort dans le même sens que l'entrée.",
    ],
    lecons: ["2.6B", "2.6D", "2.6H"],
  },
  "b-darlington": {
    title: "Le moteur d'antenne du club", client: "Ton ampli · étage de sortie", difficulty: "moyen",
    radio: "Le contact du pupitre ne fournit que 0,2 mA, bien trop peu pour le moteur d'antenne du club. Deux transistors en cascade multiplient leurs gains : c'est le montage qui pilotera aussi ton haut-parleur.",
    points: () => [
      "Place le moteur dans les collecteurs, reliés ensemble.",
      "Relie l'émetteur du premier transistor à la base du second.",
      "Calcule la résistance de base du premier pour rester sous le courant du contact.",
      "Ferme puis ouvre le contact : le moteur suit.",
    ],
    lecons: ["2.7G"],
  },
  "b-pushpull": {
    title: "Le push-pull sur deux piles", client: "Pour aller plus loin · facultatif",
    radio: "Le cours alimente l'étage de sortie avec une seule pile et un gros condensateur. Avec deux piles et la masse au milieu, on se passe du condensateur. Un NPN pousse, un PNP tire, et deux diodes effacent la zone morte.",
    points: () => [
      "Place le NPN côté + et le PNP côté −, émetteurs reliés sur le haut-parleur.",
      "Sépare les deux bases par deux diodes.",
      "Alimente la chaîne des diodes par deux résistances, depuis +V et −V.",
      "Vérifie à l'oscilloscope que le signal passe sans marche au passage par zéro.",
    ],
    lecons: ["2.7B", "2.7C", "2.7D"],
  },
  "a-boucle": {
    title: "Un repos qui se tient tout seul", client: "Épreuve du module · Contre-réaction",
    radio: "Ton préampli doit marcher avec n'importe quel transistor du sachet. Une résistance qui ramène le collecteur sur la base corrige toute seule le point de repos : c'est une boucle.",
    points: () => [
      "Place le transistor et sa résistance de collecteur.",
      "Relie le collecteur à la base par la résistance de retour : rien d'autre ne tient la base.",
      "Calcule cette résistance pour un collecteur vers le milieu de la pile.",
      "Vérifie avec le transistor le plus faible, puis avec le plus fort.",
    ],
    lecons: ["2.8A", "2.8D", "2.8F"],
  },
  "b-regul": {
    title: "L'alimentation régulée de l'ampli", client: "Ton ampli · alimentation",
    radio: "La pile s'use et sa tension baisse, mais ton ampli veut une tension qui ne bouge pas. Une zener donne la référence, un transistor ballast fournit le courant.",
    points: () => [
      "Alimente la zener par une résistance depuis le +.",
      "Relie la zener à la base du ballast, collecteur au +.",
      "Prends la sortie sur l'émetteur : la tension de la zener, moins 0,7 V.",
      "Vérifie la sortie sur 12 V, puis sur 15 V.",
    ],
    lecons: ["2.9C", "2.9D"],
  },
  "a-limite": {
    title: "L'alimentation qui survit au court-circuit", client: "Pour aller plus loin · facultatif",
    radio: "Un fil du haut-parleur qui touche la masse ne doit rien détruire. Une petite résistance mesure le courant de sortie, et un second transistor retire sa commande au ballast dès qu'il dépasse la limite.",
    points: () => [
      "Monte le régulateur : zener sur la base du ballast, sortie sur l'émetteur.",
      "Ajoute la résistance de mesure en série dans la sortie.",
      "Calcule-la : la limite est atteinte quand elle porte 0,65 V.",
      "Branche le second transistor à ses bornes, puis essaie la charge normale et le court-circuit.",
    ],
    lecons: ["2.9D", "2.9G"],
  },
  "a-panne": {
    title: "Le préampli muet", client: "Ton ampli · contrôle",
    radio: "Un membre du club a dessiné ce préampli, et il ne sort rien. Trois erreurs se cachent dans le schéma. Avant de toucher au signal, un dépanneur regarde les tensions de repos.",
    points: () => [
      "Contrôle le point de repos : la base, l'émetteur, le collecteur.",
      "Corrige la polarisation pour un collecteur vers le milieu de sa plage.",
      "Corrige le gain : le rapport des résistances de collecteur et d'émetteur.",
      "Vérifie le branchement de l'oscilloscope, puis mesure le gain.",
    ],
    lecons: ["2.10A", "2.10D", "2.10E"],
  },
  // ——— Niveau 3 · la radio nomade ———
  "f-commande": {
    title: "Le bouton qui ne débite rien", client: "Ta radio nomade · démarrer",
    radio: "Sur batterie, chaque milliampère compte. Le bouton de ta radio nomade est une simple piste de carbone qui ne supporte presque aucun courant : il lui faut un transistor dont la commande ne coûte rien.",
    points: () => [
      "Place le MOSFET N, source à la masse.",
      "Mets la LED et sa résistance dans le drain, et calcule cette résistance.",
      "Relie le bouton à la grille : elle ne prend aucun courant.",
      "Ajoute une résistance de la grille à la masse, pour qu'elle ne reste jamais en l'air.",
    ],
    lecons: ["3.1B", "3.1C", "3.1D"],
  },
  "f-suiveur": {
    title: "Le tampon de l'antenne", client: "Ta radio nomade · antenne active", difficulty: "moyen",
    radio: "Le fouet qui remplace le grand fil d'antenne ne fournit presque rien. Un suiveur à MOSFET recopie une tension sans rien lui demander, et fournit lui-même le courant.",
    points: () => [
      "Place le MOSFET en suiveur : drain au +, la charge entre la source et la masse.",
      "Calcule la tension de grille : celle de la charge, plus la tension entre grille et source.",
      "Fixe la grille par un pont de très grandes résistances.",
      "Vérifie la tension sur la charge, et ce que débite le pont.",
    ],
    lecons: ["3.2B", "3.2F"],
  },
  "f-apparie": {
    title: "L'antenne active sans décalage", client: "Épreuve du module · Antenne active",
    radio: "Un suiveur à JFET recopie sa grille avec un décalage. Deux JFET identiques l'un sur l'autre l'annulent : celui du bas impose son courant, celui du haut le porte, grille et source à la même tension.",
    points: () => [
      "Place le JFET du haut en suiveur, drain au +.",
      "Mets le second JFET à la place de la résistance de source, grille reliée à sa source.",
      "Fixe la grille du haut par un pont de deux résistances.",
      "Vérifie au voltmètre que la sortie recopie la grille.",
    ],
    lecons: ["3.2E", "3.2F", "3.2H", "3.2I"],
  },
  "f-jfet-led": {
    title: "Le voyant de station", client: "Ta radio nomade · voyant",
    radio: "Avec une simple résistance, le voyant de ta radio pâlit quand la batterie se vide. Un JFET seul, grille reliée à sa source, lui garde le même courant.",
    points: () => [
      "Place le JFET, la LED dans son drain.",
      "Relie sa grille directement à sa source.",
      "Mesure le courant de la LED.",
      "Monte la tension d'alimentation, et vérifie qu'il ne bouge presque pas.",
    ],
    lecons: ["3.3A", "3.3B"],
  },
  "f-jfet-regle": {
    title: "Doser le voyant", client: "Ta radio nomade · voyant",
    radio: "Le courant maximal du JFET est plus qu'il n'en faut au voyant. Une résistance sous la source rend la grille négative et réduit ce courant : le voyant ménage la batterie.",
    points: () => [
      "Place la résistance entre la source et la masse, et ramène la grille à la masse.",
      "Calcule la tension entre grille et source qui donne le courant voulu.",
      "Déduis-en la résistance de source.",
      "Vérifie le courant sur 12 V, puis sur 15 V.",
    ],
    lecons: ["3.2D", "3.3C"],
  },
  "n-repos": {
    title: "Le préampli au repos", client: "Ta radio nomade · préampli d'antenne",
    radio: "Avant d'amplifier quoi que ce soit, le JFET du préampli doit être posé au bon courant, avec assez de marge sur le drain pour que le signal monte et descende.",
    points: () => [
      "Tiens la grille à la masse par une très grande résistance.",
      "Calcule la résistance de source pour le courant de repos demandé.",
      "Calcule la résistance de drain pour une sortie vers le milieu de la batterie.",
      "Vérifie le courant et la tension du drain.",
    ],
    lecons: ["3.4B", "3.4D"],
  },
  "f-ampli": {
    title: "Le préampli d'antenne", client: "Épreuve du module · Préampli d'antenne",
    radio: "Le signal du fouet est trop faible pour le récepteur, et l'antenne ne supporte aucune charge. Un JFET en source commune le multiplie sans rien lui prendre.",
    points: () => [
      "Tiens la grille par une très grande résistance : c'est tout ce que voit l'antenne.",
      "Pose le point de repos avec la résistance de source.",
      "Choisis la résistance de drain pour le gain demandé.",
      "Mesure le gain sur le drain, à l'oscilloscope.",
    ],
    lecons: ["3.4B", "3.4C", "3.4D", "3.4H"],
  },
  "f-analog": {
    title: "Couper l'entrée sans clic", client: "Ta radio nomade · sélecteur",
    radio: "Un MOSFET peut laisser passer un signal ou le couper, comme un interrupteur, sans contact qui crache. C'est la brique du sélecteur d'entrée.",
    points: () => [
      "Place le MOSFET en série entre la source du signal et la charge.",
      "Commande la grille par le bouton, depuis la pile.",
      "Tire la grille à la masse par une résistance, pour le bouton ouvert.",
      "Vérifie à l'oscilloscope ce qui passe, bouton fermé puis ouvert.",
    ],
    lecons: ["3.5A", "3.5B"],
  },
  "n-selecteur": {
    title: "Antenne ou entrée auxiliaire", client: "Épreuve du module · Sélecteur d'entrée",
    radio: "Ta radio nomade a deux entrées : l'antenne et une prise auxiliaire. Un inverseur choisit laquelle va au préampli, à travers deux MOSFET : un seul fermé à la fois.",
    points: () => [
      "Place un MOSFET entre chaque source et le préampli.",
      "Envoie le + sur une grille ou sur l'autre avec l'inverseur.",
      "Tire chaque grille à la masse par sa résistance.",
      "Vérifie les deux positions : le préampli reçoit la bonne source.",
    ],
    lecons: ["3.5A", "3.5D", "3.5J"],
  },
  "f-lampe": {
    title: "La lampe du cadran", client: "Ta radio nomade · cadran",
    radio: "La lampe du cadran se commande côté masse par un MOSFET. Grand ouvert, il n'est plus qu'une petite résistance : il ne chauffe pas et ne vole rien à la batterie.",
    points: () => [
      "Place la lampe entre le + et le drain, la source à la masse.",
      "Commande la grille par l'interrupteur, avec une tension bien au-dessus du seuil.",
      "Ajoute la résistance qui tient la grille à la masse, interrupteur ouvert.",
      "Vérifie la puissance perdue dans le MOSFET.",
    ],
    lecons: ["3.1H", "3.6B", "3.6C"],
  },
  "f-mli": {
    title: "Le cadran à mi-lumière", client: "Épreuve du module · Éclairage du cadran",
    radio: "La nuit, le cadran n'a pas besoin de toute sa lumière. Plutôt que de gaspiller dans une résistance, on hache le courant très vite : la moyenne baisse, et le MOSFET ne chauffe pas.",
    points: () => [
      "Place la charge dans le drain du MOSFET, source à la masse.",
      "Amène le signal carré sur la grille par une petite résistance.",
      "Ajoute la résistance entre grille et source.",
      "Vérifie la tension moyenne de la charge, et la puissance perdue dans le MOSFET.",
    ],
    lecons: ["3.6E", "3.6F", "3.6G"],
  },
  "f-high-side": {
    title: "Couper le plus de la radio", client: "Ta radio nomade · interrupteur général",
    radio: "La masse de ta radio est reliée à son boîtier : impossible de la couper. C'est donc le fil du + qu'il faut ouvrir, avec un MOSFET P.",
    points: () => [
      "Place le MOSFET P, source au +, la charge entre le drain et la masse.",
      "Ramène la grille au + par une résistance : au repos, il est bloqué.",
      "Fais tirer la grille vers la masse par l'interrupteur.",
      "Vérifie les deux états.",
    ],
    lecons: ["3.1G", "3.7A"],
  },
  "f-protection": {
    title: "Batterie à l'envers, rien ne casse", client: "Ta radio nomade · interrupteur général",
    radio: "Un jour, quelqu'un branchera la batterie à l'envers. Une diode en série protégerait la radio, mais elle volerait 0,7 V en permanence. Un MOSFET P fait le même travail sans presque rien perdre.",
    points: () => [
      "Place le MOSFET P en série entre le + de la batterie et la radio.",
      "Relie sa grille à la masse.",
      "Vérifie la tension reçue par la radio, batterie dans le bon sens.",
      "Retourne la batterie, et vérifie que plus rien ne passe.",
    ],
    lecons: ["3.7D", "3.7E"],
  },
  "n-general": {
    title: "L'interrupteur général commandé", client: "Épreuve du module · Interrupteur général",
    radio: "Le bouton de ta radio nomade est un petit contact qui ne supporte presque aucun courant. Il commande un MOSFET N, qui commande à son tour le MOSFET P qui coupe le + de toute la radio.",
    points: () => [
      "Place le MOSFET P côté haut : source au +, la radio dans le drain.",
      "Ramène sa grille sur sa source par une résistance.",
      "Fais tirer cette grille vers la masse par le MOSFET N.",
      "Commande la grille du N par le bouton, avec sa résistance vers la masse.",
    ],
    lecons: ["3.7A", "3.7C", "3.7H"],
  },
  "f-cmos": {
    title: "La porte de veille", client: "Ta radio nomade · marche et veille", difficulty: "moyen",
    radio: "En veille, ta radio ne doit presque rien consommer. Un MOSFET P en haut, un N en bas : l'un des deux est toujours bloqué, et il ne passe aucun courant au repos.",
    points: () => [
      "Place le MOSFET P, source au +, et le MOSFET N, source à la masse.",
      "Relie les deux grilles : c'est l'entrée.",
      "Relie les deux drains : c'est la sortie.",
      "Branche le voyant sur la sortie, et vérifie les deux états de l'entrée.",
    ],
    lecons: ["3.8A", "3.8B"],
  },
  "n-nand": {
    title: "La veille à deux conditions", client: "Épreuve du module · Marche et veille",
    radio: "Le voyant « veille » ne s'éteint que si le bouton marche est enfoncé et si la batterie est assez chargée. Deux conditions, quatre MOSFET, et toujours rien de consommé au repos.",
    points: () => [
      "Place deux MOSFET P en parallèle entre le + et la sortie.",
      "Place deux MOSFET N en série entre la sortie et la masse.",
      "Relie chaque entrée à un P et à un N, et tire-la à la masse par une résistance.",
      "Essaie les quatre combinaisons des deux interrupteurs.",
    ],
    lecons: ["3.8D", "3.8I"],
  },
  "f-gache": {
    title: "Le frein de l'accord", client: "Ta radio nomade · accord motorisé",
    radio: "Un petit électroaimant bloque l'aiguille d'accord sur la station. Sa bobine, commandée par un MOSFET, produit une surtension à la coupure : il faut lui laisser un chemin.",
    points: () => [
      "Place la bobine entre le + et le drain, la source à la masse.",
      "Commande la grille par l'interrupteur, avec sa résistance vers la masse.",
      "Ajoute la diode de roue libre aux bornes de la bobine, cathode côté +.",
      "Ferme puis ouvre l'interrupteur, et vérifie la tension du drain à la coupure.",
    ],
    lecons: ["3.9A", "3.9D"],
  },
  "f-pont-h": {
    title: "L'accord dans les deux sens", client: "Épreuve du module · Accord motorisé",
    radio: "Le moteur d'accord doit monter et descendre la gamme. Quatre MOSFET autour de lui inversent le sens du courant, à condition de ne jamais court-circuiter la batterie.",
    points: () => [
      "De chaque côté du moteur, place un MOSFET P en haut et un N en bas, drains reliés.",
      "Relie les deux grilles de chaque côté.",
      "Commande chaque côté par son inverseur, vers le + ou vers la masse.",
      "Essaie les quatre positions : deux sens de marche, et le frein.",
    ],
    lecons: ["3.9B", "3.9C", "3.9G"],
  },
  "n-panne": {
    title: "La radio qui ne s'allume plus", client: "Ta radio nomade · contrôle",
    radio: "Un membre du club a recâblé l'interrupteur général de sa radio nomade. Elle ne s'allume plus, et sa batterie se vide en veille. Trois erreurs se cachent dans le schéma.",
    points: () => [
      "Vérifie le sens du MOSFET P : sa source doit être au +.",
      "Vérifie la résistance qui ramène sa grille sur sa source.",
      "Vérifie la commande : le MOSFET N et son bouton.",
      "Essaie le bouton fermé, puis ouvert.",
    ],
    lecons: ["3.7C", "3.7H", "3.10I"],
  },
  "f-puits": {
    title: "Le courant de charge", client: "Épreuve du module · Chargeur",
    radio: "Pour recharger la batterie sans l'abîmer, le chargeur doit imposer son courant, quelle que soit la tension de l'adaptateur. Un MOSFET à moitié ouvert, une zener sur sa grille et une résistance sous sa source y suffisent.",
    points: () => [
      "Alimente la zener par une résistance, et relie-la à la grille.",
      "Place la charge dans le drain, et une résistance entre la source et la masse.",
      "Calcule cette résistance : la tension de la zener, moins celle entre grille et source, divisée par le courant.",
      "Vérifie le courant sur 12 V, puis sur 15 V.",
    ],
    lecons: ["3.1I", "3.10A", "3.10B"],
  },
  // ——— Niveau 4 · le studio de la radio ———
  "a-suiveur": {
    title: "Recopier sans rien prendre", client: "Ton studio · démarrer",
    radio: "Dans le studio, une tension de commande sort d'un pont de grandes résistances : elle s'écroule dès qu'on lui demande du courant. Un AOP bouclé la recopie et fournit le courant à sa place.",
    points: () => [
      "Fabrique la commande : un pont de deux grandes résistances égales sur la pile.",
      "Relie le milieu du pont à l'entrée +.",
      "Relie la sortie à l'entrée − : la boucle est fermée.",
      "Branche le module sur la sortie et vérifie sa tension.",
    ],
    lecons: ["4.1B", "4.1I"],
  },
  "a-comparateur": {
    title: "Le voyant « À l'antenne »", client: "Ton studio · voyant",
    radio: "Quand l'animateur ouvre le micro, le voyant rouge de la porte doit s'allumer franchement. Un AOP sans boucle compare la commande à un seuil : sa sortie part en butée, d'un côté ou de l'autre.",
    points: () => [
      "Fabrique le seuil : un pont de deux résistances égales sur l'entrée −.",
      "Amène le bouton sur l'entrée +, avec une résistance qui la ramène à 0 V bouton ouvert.",
      "Câble la LED et sa résistance entre la sortie et la masse.",
      "Calcule la résistance de la LED à partir de la tension de sortie de l'AOP.",
    ],
    lecons: ["4.1E", "4.1F"],
  },
  "a-noninv": {
    title: "Le préampli en phase", client: "Ton studio · préampli micro",
    radio: "Le micro du studio ne donne que quelques dixièmes de volt et ne supporte aucune charge. Il attaque l'entrée + d'un amplificateur non inverseur : la voix ressort plus forte, dans le même sens.",
    points: () => [
      "Relie le micro à l'entrée +.",
      "Place Rf de la sortie à l'entrée −, et R1 de l'entrée − à la masse.",
      "Calcule Rf / R1 : le gain, moins 1.",
      "Vérifie la sortie à l'oscilloscope : même sens que l'entrée, sans écrêtage.",
    ],
    lecons: ["4.2B", "4.2C"],
  },
  "a-inverseur": {
    title: "Le préampli inverseur", client: "Ton studio · préampli micro", difficulty: "moyen",
    radio: "Autre façon d'amplifier le micro : l'inverseur. Son entrée − reste à 0 V, c'est une masse virtuelle, et le micro ne voit que R1 : elle ne doit pas être trop faible.",
    points: () => [
      "Mets l'entrée + à la masse.",
      "Place R1 entre le micro et l'entrée −, Rf entre l'entrée − et la sortie.",
      "Choisis R1 d'au moins 10 kΩ : c'est ce que voit le micro.",
      "Calcule Rf pour le gain, et vérifie que la sortie est inversée.",
    ],
    lecons: ["4.2D", "4.2E"],
  },
  "st-micro": {
    title: "Le préampli à deux gains", client: "Épreuve du module · Préampli micro",
    radio: "L'animateur parle tantôt fort, tantôt tout bas. Un bouton de la console change le gain du préampli, sans jamais inverser la voix ni charger le micro.",
    points: () => [
      "Câble le non-inverseur, le micro sur l'entrée +.",
      "Calcule R1 et Rf pour le gain faible, interrupteur ouvert.",
      "Ajoute l'interrupteur et une seconde résistance, en parallèle sur R1.",
      "Calcule cette résistance pour le gain fort, et vérifie les deux positions.",
    ],
    lecons: ["4.2B", "4.2C", "4.2I"],
  },
  "a-cna": {
    title: "Le volume des jingles en deux interrupteurs", client: "Ton studio · mélangeur",
    radio: "Le volume des jingles se règle avec deux interrupteurs : l'un pèse 1, l'autre pèse 2. Un sommateur additionne leurs courants et donne quatre niveaux réguliers.",
    points: () => [
      "Fais arriver chaque interrupteur sur l'entrée −, par sa propre résistance.",
      "Mets l'entrée + à la masse, et Rf de la sortie à l'entrée −.",
      "Donne une résistance R à l'interrupteur de poids fort, 2R à l'autre.",
      "Calcule Rf pour le pas demandé, et vérifie les quatre combinaisons.",
    ],
    lecons: ["4.3B", "4.3C", "4.3G"],
  },
  "st-mixage": {
    title: "La console à deux voies", client: "Épreuve du module · Mélangeur",
    radio: "Le mélangeur du studio additionne la voix et la musique, chacune avec son dosage. Couper une voie ne doit pas changer le niveau de l'autre, et le mélange doit ressortir à l'endroit.",
    points: () => [
      "Amène chaque voie sur l'entrée − du premier AOP, par sa résistance.",
      "Calcule chaque résistance : Rf divisée par le poids de la voie.",
      "Ajoute un inverseur de gain −1 pour remettre le mélange à l'endroit.",
      "Vérifie chaque voie seule, puis les deux ensemble.",
    ],
    lecons: ["4.3B", "4.3C", "4.3D", "4.3H"],
  },
  "a-difference": {
    title: "Le pont d'essai de la ligne", client: "Ton studio · ligne symétrique",
    radio: "Avant de brancher le long câble du micro, le club essaie son récepteur sur un pont de résistances : deux tensions presque égales, dont seul l'écart compte.",
    points: () => [
      "Monte le pont sur la pile : deux branches, le module dans l'une.",
      "Relie chaque milieu du pont à une entrée de l'ampli de différence, par R.",
      "Place 10R de l'entrée − à la sortie, et 10R de l'entrée + à la masse.",
      "Choisis R assez grande pour ne pas charger le pont, et lis la sortie.",
    ],
    lecons: ["4.3E", "4.3F", "4.4B"],
  },
  "st-ligne": {
    title: "Le récepteur de ligne", client: "Épreuve du module · Ligne symétrique",
    radio: "Le micro de l'invité arrive à la console par une longue ligne à deux fils. Les deux fils portent le même décalage : il faut le rejeter, sans perdre la voix.",
    points: () => [
      "Représente le décalage : la pile entre la masse et le fil froid.",
      "Amène le fil chaud sur l'entrée + par R, avec g × R vers la masse.",
      "Amène le fil froid sur l'entrée − par R, avec g × R vers la sortie.",
      "Vérifie le gain sur la voix, et qu'il ne reste pas de continu en sortie.",
    ],
    lecons: ["4.4B", "4.4C", "4.4H"],
  },
  "a-rail": {
    title: "La référence jusqu'au rail", client: "Ton studio · studio sur batterie", difficulty: "facile",
    radio: "Sur une seule batterie, chaque volt compte. Une référence collée au + ne se recopie qu'avec un AOP dont la sortie monte jusque-là.",
    points: () => [
      "Fabrique la référence : un pont qui donne 95 % de la pile.",
      "Monte l'AOP en suiveur, alimenté par la pile seule.",
      "Choisis l'AOP dont la sortie monte assez près du +.",
      "Vérifie que la sortie recopie l'entrée.",
    ],
    lecons: ["4.1C", "4.5F"],
  },
  "a-unique": {
    title: "Le préampli sur batterie", client: "Épreuve du module · Studio sur batterie",
    radio: "Le studio part en reportage sur une seule batterie : plus de tension négative. Le préampli travaille autour de la moitié de la batterie, et des condensateurs de liaison arrêtent le continu.",
    points: () => [
      "Polarise l'entrée + à la moitié de la batterie, par un pont.",
      "Fais entrer le signal par un condensateur de liaison.",
      "Règle le gain à 10 : seul le signal doit être amplifié, pas les volts de la polarisation.",
      "Sors vers le module par un second condensateur.",
    ],
    lecons: ["4.5B", "4.5C", "4.5H"],
  },
  "a-alim-labo": {
    title: "L'alimentation stabilisée du studio", client: "Pour aller plus loin · facultatif",
    radio: "La batterie baisse en se vidant, mais les modules du studio veulent une tension fixe. Une zener donne la référence, un AOP la multiplie, un transistor fournit le courant.",
    points: () => [
      "Alimente la zener par une résistance : c'est la référence.",
      "Monte l'AOP en non-inverseur sur cette référence.",
      "Fais passer le courant par le NPN, et reprends la boucle sur son émetteur.",
      "Calcule Rf et R1 pour la tension de sortie, et vérifie la puissance du NPN.",
    ],
    lecons: ["2.9D", "4.5G"],
  },
  "a-sature": {
    title: "Le casque au plus fort", client: "Ton studio · ampli casque",
    radio: "Le casque de l'animateur doit sonner fort, mais jamais écrêté : le gain s'arrête juste avant les butées de la sortie.",
    points: () => [
      "Lis la limite : la sortie du TL071 ne dépasse pas ±10,5 V.",
      "Calcule le gain qui donne entre 8 et 10 V crête.",
      "Choisis inverseur ou non-inverseur, et ses deux résistances.",
      "Vérifie à l'oscilloscope que la sortie n'est pas écrêtée.",
    ],
    lecons: ["4.1C", "4.2C", "4.6A"],
  },
  "a-slew": {
    title: "Les aigus du casque", client: "Ton studio · ampli casque", difficulty: "moyen",
    radio: "Un signal ample et aigu demande une sortie rapide. La vitesse de balayage de l'AOP décide si le casque reçoit une sinusoïde ou un triangle.",
    points: () => [
      "Calcule la pente que demande le signal : 6,28 × fréquence × crête.",
      "Compare-la à la vitesse de balayage de chaque AOP.",
      "Choisis l'AOP assez rapide.",
      "Câble le non-inverseur et vérifie la forme à l'oscilloscope.",
    ],
    lecons: ["4.6E"],
  },
  "a-booster": {
    title: "Le casque qui demande du courant", client: "Épreuve du module · Ampli casque",
    radio: "Le casque demande plus de courant que l'AOP n'en donne. Un transistor le fournit, et la boucle, reprise après lui, efface ce qu'il perd.",
    points: () => [
      "Fixe la consigne par un pont sur l'entrée +.",
      "Relie la sortie de l'AOP à la base du NPN, collecteur au +.",
      "Branche le module sur l'émetteur, et ramène l'émetteur sur l'entrée −.",
      "Vérifie la tension du module, et le courant que fournit l'AOP.",
    ],
    lecons: ["4.6B", "4.6C", "4.6D"],
  },
  "a-source-courant": {
    title: "Le témoin de casque à courant constant", client: "Pour aller plus loin · facultatif",
    radio: "Le témoin de la prise casque doit garder la même lumière quand la batterie baisse. L'AOP impose une tension fixe sur une résistance : le courant ne peut plus bouger.",
    points: () => [
      "Alimente la zener par une résistance : c'est la référence.",
      "Relie-la à l'entrée +, et la sortie de l'AOP à la base du NPN.",
      "Ramène l'émetteur sur l'entrée −, avec RE vers la masse.",
      "Calcule RE : la référence divisée par le courant voulu.",
    ],
    lecons: ["2.4B", "4.6D"],
  },
  "a-bande": {
    title: "Le gain 100 jusque dans l'aigu", client: "Pour aller plus loin · facultatif",
    radio: "Le gain propre d'un AOP baisse quand la fréquence monte : un seul étage ne tient pas un gain de 100 jusque dans l'aigu. Deux étages qui se partagent le travail, si.",
    points: () => [
      "Calcule la bande passante d'un seul étage de gain 100.",
      "Partage le gain entre deux étages.",
      "Calcule la bande passante de chaque étage.",
      "Câble les deux étages à la suite et vérifie la sortie.",
    ],
    lecons: ["4.6F", "4.6G"],
  },
  "a-filtre": {
    title: "Le bouton d'aigus", client: "Ton studio · correcteur de tonalité",
    radio: "Un condensateur en parallèle sur Rf fait tomber le gain dans l'aigu : c'est la moitié du correcteur de tonalité, et de quoi calmer le souffle.",
    points: () => [
      "Câble l'inverseur et règle son gain avec R1 et Rf.",
      "Place le condensateur en parallèle sur Rf.",
      "Calcule C pour la coupure : 1 / (6,28 × Rf × fc).",
      "Vérifie le gain aux trois fréquences.",
    ],
    lecons: ["4.7B"],
  },
  "st-grondement": {
    title: "Le filtre anti-grondement", client: "Épreuve du module · Correcteur de tonalité",
    radio: "Les pas sur le plancher et le ronflement de la ventilation passent dans le micro. Un condensateur en série avec R1 les coupe sous la voix, et l'ampli garde son gain au-dessus.",
    points: () => [
      "Câble l'inverseur et règle son gain.",
      "Place le condensateur en série avec R1.",
      "Calcule C pour la coupure : 1 / (6,28 × R1 × fc).",
      "Vérifie le gain aux trois fréquences.",
    ],
    lecons: ["4.2H", "4.7B", "4.7G"],
  },
  "a-redresseur": {
    title: "Le redresseur du VU-mètre", client: "Épreuve du module · VU-mètre",
    radio: "Le VU-mètre doit lire des signaux de quelques dixièmes de volt : une diode seule les avalerait. Placée dans la boucle d'un AOP, elle redresse sans seuil.",
    points: () => [
      "Amène le signal sur l'entrée +.",
      "Place la diode entre la sortie de l'AOP et le module.",
      "Reprends la boucle après la diode, sur le module, vers l'entrée −.",
      "Vérifie à l'oscilloscope : alternances positives entières, rien sous zéro.",
    ],
    lecons: ["4.8A", "4.8B"],
  },
  "a-schmitt": {
    title: "Le déclencheur qui ne tremble pas", client: "Ton studio · oscillateur de test",
    radio: "Deux seuils écartés : le trigger de Schmitt bascule franchement, même sur un signal qui traîne. C'est la première moitié de l'oscillateur de test.",
    points: () => [
      "Amène le signal sur l'entrée −.",
      "Ramène une partie de la sortie sur l'entrée +, par un pont de deux résistances.",
      "Calcule le pont pour les seuils demandés.",
      "Vérifie à l'oscilloscope que la sortie bascule d'une butée à l'autre.",
    ],
    lecons: ["4.1G", "4.9B"],
  },
  "a-integrateur": {
    title: "La rampe du générateur de test", client: "Ton studio · oscillateur de test",
    radio: "L'intégrateur transforme un carré en rampes : c'est la seconde moitié de l'oscillateur de test.",
    points: () => [
      "Place R entre le carré et l'entrée −, C entre l'entrée − et la sortie.",
      "Mets l'entrée + à la masse.",
      "Calcule R × C pour l'amplitude du triangle.",
      "Ajoute une grande résistance en parallèle sur C, pour que la sortie reste centrée.",
    ],
    lecons: ["4.9D"],
  },
  "a-oscillateur": {
    title: "La tonalité de test", client: "Épreuve du module · Oscillateur de test",
    radio: "Avant chaque émission, le studio envoie une tonalité de référence. Un seul AOP, un condensateur et quatre résistances la fabriquent, sans aucun générateur.",
    points: () => [
      "Place les seuils à 1/3 et 2/3 de la pile : trois résistances égales sur l'entrée +.",
      "Relie la sortie à l'entrée − par R, et l'entrée − à la masse par C.",
      "Calcule R × C pour la fréquence demandée.",
      "Vérifie la fréquence à l'oscilloscope.",
    ],
    lecons: ["4.9B", "4.9C", "4.9H"],
  },
  "st-panne": {
    title: "Le préampli qui crache", client: "Épreuve du module · Contrôle du studio",
    radio: "Un camarade a câblé le préampli de son micro : au lieu de la voix, le casque crache un signal carré. Deux erreurs se cachent dans le schéma, et c'est toi qui contrôles.",
    points: () => [
      "Regarde sur quelle entrée revient la boucle : elle doit revenir sur l'entrée −.",
      "Vérifie que le micro attaque l'entrée +.",
      "Recalcule le gain avec les valeurs du schéma.",
      "Corrige la valeur fautive, et vérifie la sortie.",
    ],
    lecons: ["4.1G", "4.2B", "4.10H"],
  },
  // ——— Épreuves finales : elles valent certification ———
  "radio-complete": {
    title: "Assemble ta radio AM", client: "Certification · Fondements",
    radio: "Tous les modules de ta radio réunis sur une seule feuille : l'antenne, le circuit d'accord, le détecteur et le voyant. Deux stations arrivent ensemble, et tu ne dois en entendre qu'une : c'est ta certification.",
    points: () => [
      "Amène l'antenne par une résistance sur le circuit d'accord : bobine et condensateur en parallèle, vers la masse.",
      "Calcule la bobine et le condensateur pour résonner sur la porteuse de Radio Labo.",
      "Ajoute le détecteur : la diode, puis Rd et Cd en parallèle, choisis entre la période de la porteuse et celle du son.",
      "Câble le voyant de marche sur la pile : interrupteur, LED et sa résistance.",
      "Vérifie à l'oscilloscope que Radio Labo domine, sans reste de porteuse.",
    ],
    lecons: ["3D", "6K", "8G", "8I", "9D", "9G"],
  },
  "ampli-complet": {
    title: "Assemble ton ampli", client: "Certification · L'ampli de la radio",
    radio: "Tous les modules de l'ampli réunis : le préampli, les deux diodes qui écartent les bases, l'étage de sortie et le haut-parleur. La radio doit enfin sonner dans la pièce : c'est ta certification.",
    points: () => [
      "Monte le préampli : pont de base, résistance d'émetteur, et dans le collecteur une résistance et deux diodes en série depuis le +.",
      "Branche le push-pull : base du BD139 en haut des diodes, base du BD140 en bas, émetteurs reliés.",
      "Règle le repos : le point milieu doit rester vers la moitié de la pile.",
      "Relie le haut-parleur par un gros condensateur de sortie.",
      "Vérifie à l'oscilloscope : assez de signal, sans écrêtage.",
    ],
    lecons: ["2.5B", "2.5E", "2.7B", "2.7D", "2.7I", "2.10A"],
  },
  "nomade-complete": {
    title: "Assemble ta radio nomade", client: "Certification · La radio nomade",
    radio: "Tous les modules de la radio nomade réunis : la protection contre la batterie à l'envers, l'interrupteur général, le voyant à courant constant. La radio quitte la prise pour de bon : c'est ta certification.",
    points: () => [
      "Place le MOSFET P de protection en série dans le fil du +, grille à la masse.",
      "Ajoute le MOSFET P d'interrupteur général : une résistance rappelle sa grille sur sa source, le bouton la tire vers la masse.",
      "Branche la radio derrière lui.",
      "Règle le voyant par un JFET, grille reliée à la source.",
      "Vérifie les trois cas : bouton fermé, bouton ouvert, batterie à l'envers.",
    ],
    lecons: ["3.3B", "3.7A", "3.7D", "3.7E", "3.7H", "3.10I"],
  },
  "studio-complet": {
    title: "Assemble ton studio", client: "Certification · Le studio de la radio",
    radio: "Tous les modules du studio réunis sur la batterie de la radio : la masse du signal tenue par un AOP, le préampli du micro, la liaison vers le casque. La voix doit sortir propre, sans continu dans le casque : c'est ta certification.",
    points: () => [
      "Fabrique la masse du signal : un pont de deux résistances égales, recopié par un AOP en suiveur.",
      "Fais entrer le micro par un condensateur de liaison, sur l'entrée + du préampli.",
      "Polarise cette entrée à la masse du signal, par une grande résistance.",
      "Règle le gain du préampli non inverseur à 11.",
      "Sors vers le casque par un second condensateur, et vérifie qu'il ne reçoit aucun continu.",
    ],
    lecons: ["4.2B", "4.2H", "4.5D", "4.5E", "4.5H", "4.10H"],
  },
};

export const SUJETS_MONTAGES: Record<string, SujetMontage> = {
  // ——— Niveau 1 · section 1 ———
  "mesure-pile": {
    title: "Contrôler la pile de la radio", client: "Radio-club · contrôle",
    radio: "Première règle de l'atelier : avant de câbler quoi que ce soit, on vérifie la source. Une pile usée ferait croire que tout le montage est en panne.",
    brief: "Mesure la tension de la pile de 9 V sur les deux rails du haut de la plaque d'essai.",
    points: [
      "Tourne le bouton de l'appareil de mesure sur V : il devient voltmètre.",
      "Pose la pointe rouge sur le rail +, la pointe noire sur le rail −, et lis la tension.",
      "Inverse les deux pointes : note ce que devient le signe.",
    ],
    lecons: ["1C"],
    tips: [
      "Tourne le bouton de l'appareil sur V⎓, puis pose les pointes dans deux trous des rails T+ et T−.",
      "Une pile de 9 V neuve affiche un peu plus de 9 V ; usée, elle descend sous 8 V.",
      "Pointes inversées, l'appareil affiche la même valeur avec un signe moins : rien ne casse.",
    ],
  },
  "torche-etabli": {
    title: "Choisir la bonne ampoule", client: "Radio-club · installation",
    radio: "Le tiroir du club contient deux ampoules : une faite pour 6 V, une pour 9 V. Sur la pile de 9 V, la mauvaise claque en une seconde.",
    brief: "Monte la lampe frontale sur la plaque d'essai avec l'ampoule faite pour la pile de 9 V, puis prouve la tension qu'elle reçoit.",
    points: [
      "Choisis l'ampoule dont la tension nominale est celle de la pile.",
      "Câble l'interrupteur et l'ampoule en une seule boucle, du rail + au rail −.",
      "Ferme l'interrupteur : l'ampoule s'allume. Ouvre-le : elle s'éteint.",
      "Ampoule allumée, mesure la tension entre ses deux bornes.",
    ],
    lecons: ["1B", "1C", "1F"],
    tips: [
      "Une ampoule a une tension nominale : en dessous elle rougeoie, à 40 % au-dessus son filament claque.",
      "L'interrupteur arrive ouvert. Posé, clique-le mains libres pour le fermer.",
      "Une seule boucle : le courant traverse l'interrupteur puis l'ampoule, par un seul chemin.",
    ],
  },
  courant: {
    title: "Combien consomme la lampe ?", client: "Radio-club · contrôle",
    radio: "La lampe frontale vide ses piles en une soirée. Avant d'en racheter, le club veut un chiffre : le courant qu'elle fait passer.",
    brief: "La lampe est déjà câblée sur la plaque. Mesure le courant qui traverse l'ampoule, sans faire fondre le fusible de l'appareil.",
    points: [
      "Tourne le bouton de l'appareil de mesure sur A : il devient ampèremètre.",
      "Retire le fil noir qui ramène l'ampoule au rail − : la boucle est ouverte.",
      "Referme la boucle à travers l'appareil : pointe rouge côté ampoule, pointe noire sur le rail −.",
      "Lis le courant, en milliampères.",
    ],
    lecons: ["1D", "1E"],
    tips: [
      "Un ampèremètre se place dans la boucle : il faut l'ouvrir et faire passer le courant à travers l'appareil.",
      "Retire le fil noir, puis pose la pointe rouge sur la bande de l'ampoule et la noire sur le rail −.",
      "Posé directement sur les deux rails de la pile, l'ampèremètre fait un court-circuit : son fusible fond.",
    ],
  },
  // ——— Niveau 1 · section 2 ———
  mailles: {
    title: "Qui prend combien de volts ?", client: "Radio-club · contrôle",
    radio: "Deux résistances en série sont déjà câblées sur la plaque. La pile donne 9 V : comment se les partagent-elles ? Avant de calculer un seul pont diviseur, va le constater au voltmètre.",
    brief: "Mesure la tension de la pile, puis celle de chaque résistance (1 kΩ et 2,2 kΩ). Les deux tensions doivent s'ajouter pour redonner celle de la pile.",
    points: [
      "Mets sous tension et mesure la pile sur les rails.",
      "Mesure la tension de la résistance de 1 kΩ : une pointe de chaque côté.",
      "Mesure celle de la 2,2 kΩ. Laquelle prend la plus grande part ?",
      "Additionne les deux : tu viens de vérifier la loi des mailles.",
    ],
    lecons: ["2F", "2H"],
    tips: [
      "Le voltmètre se pose en parallèle : une pointe de chaque côté du composant, sans rien débrancher.",
      "Pointe rouge du côté du +, pour lire une valeur positive.",
      "Le même courant traverse les deux résistances : la plus grande prend la plus grande tension.",
    ],
  },
  diviseur: {
    title: "Le pont du bouton de volume", client: "Ta radio · volume",
    radio: "L'étage de volume de ta radio ne supporte pas plus de 3,2 V, et la pile en donne 9. Sur la plaque, deux résistances vont lui fabriquer sa tension.",
    brief: "Avec deux résistances du bac, fabrique une tension entre 2,8 et 3,2 V à partir de la pile 9 V, sans que le pont consomme plus de 3 mA. Mesure la sortie au voltmètre.",
    points: [
      "Calcule le rapport : il faut environ un tiers de 9 V, donc R1 ≈ 2 × R2.",
      "Choisis deux valeurs normalisées en kilo-ohms, pour rester sous 3 mA.",
      "Câble R1 du rail + au point milieu, R2 du point milieu au rail −.",
      "Mesure la sortie : pointe rouge au point milieu, pointe noire sur le rail −.",
    ],
    lecons: ["2I", "2C"],
    tips: [
      "Vs = U × R2 / (R1 + R2), où R2 est la résistance côté −.",
      "Le courant du pont vaut U / (R1 + R2) : avec des kilo-ohms, il reste en milliampères.",
      "Les deux résistances doivent se rejoindre dans la même demi-colonne : c'est le point milieu.",
    ],
  },
  noeuds: {
    title: "Où passe le courant de la pile ?", client: "Radio-club · contrôle",
    radio: "Deux résistances sont câblées en parallèle sur la pile, comme deux modules de la radio sur la même alimentation. La pile fournit un courant : comment se partage-t-il entre les deux branches ?",
    brief: "Mesure le courant total fourni par la pile, puis celui d'une branche. Le total doit être la somme des deux branches. Remets le montage en état à la fin.",
    points: [
      "Prévois les deux courants de branche avec la loi d'Ohm (470 Ω et 1 kΩ sous 9 V).",
      "Mesure le total : retire le fil rouge du rail + et fais passer le courant par l'ampèremètre.",
      "Remets le fil, puis ouvre une seule branche pour mesurer son courant.",
      "Remets tout en état et compare : total = branche 1 + branche 2, c'est la loi des nœuds.",
    ],
    lecons: ["1D", "2G", "2H"],
    tips: [
      "Un ampèremètre se branche en série : on ouvre le circuit et le courant traverse l'appareil.",
      "Pour une branche, retire le fil noir qui la ramène au rail −, et pose les pointes à sa place.",
      "Ne pose jamais l'ampèremètre aux bornes de la pile : son fusible fond.",
    ],
  },
  "ctn-etabli": {
    title: "Le thermomètre de l'émetteur", client: "Pour aller plus loin · facultatif",
    radio: "L'émetteur du club chauffe quand il travaille longtemps. Dans le bac, un composant nouveau : la thermistance CTN, une résistance qui diminue quand elle chauffe (10 kΩ à 25 °C, environ 2,5 kΩ à 60 °C). Dans un pont diviseur, elle transforme une température en tension.",
    brief: "Monte un pont avec la CTN et une résistance du bac, sur la pile 9 V. La sortie doit monter quand il fait chaud : au moins 1,5 V d'écart entre 25 °C et 60 °C. Mesure-la au voltmètre.",
    points: [
      "Décide de la place de la CTN : pour que la sortie monte quand sa résistance baisse, va-t-elle côté + ou côté − ?",
      "Choisis la résistance fixe : calcule la sortie à 25 °C et à 60 °C pour deux valeurs du bac, et garde le plus grand écart.",
      "Câble le pont et mesure la sortie, pointe noire sur le rail −.",
      "Clique la CTN, mains libres, pour la chauffer, et regarde la tension monter.",
    ],
    lecons: ["2I", "2J"],
    tips: [
      "Vs = U × R du bas / (R du haut + R du bas) : refais le calcul avec 10 kΩ, puis avec 2,5 kΩ.",
      "Une résistance fixe proche de celle de la CTN donne le plus grand écart.",
    ],
  },
  // ——— Niveau 1 · section 3 ———
  "voyant-radio": {
    title: "Le voyant de ta radio", client: "Ta radio · façade",
    radio: "Le voyant de marche de ta radio passe du schéma à la plaque d'essai. Sur pile, chaque milliampère compte : un voyant trop gourmand, et tu changes de pile deux fois plus souvent.",
    brief: "Câble une LED rouge et sa résistance sur la pile 9 V : entre 3 et 8 mA, pas plus.",
    points: [
      "Calcule la résistance pour 3 mA, puis pour 8 mA : tu obtiens la fourchette des valeurs possibles.",
      "Choisis dans le bac une valeur de cette fourchette. Les autres sont des pièges.",
      "Câble dans l'ordre : rail +, résistance, LED (patte longue côté +), rail −.",
      "Mets sous tension : la fiche affiche le courant.",
    ],
    lecons: ["3D", "2C"],
    tips: [
      "La LED rouge garde environ 2 V : la résistance reçoit 9 − 2 = 7 V.",
      "Les 5 trous d'une demi-colonne sont reliés entre eux. Une résistance posée dans une seule demi-colonne est court-circuitée.",
      "Une LED a un sens : la patte longue va vers le +.",
    ],
  },
  "led-verte": {
    title: "Le voyant vert « accord »", client: "Ta radio · façade",
    radio: "Le voyant vert « accord » doit consommer 10 mA. Problème : le bac est en vrac, et plus aucune résistance n'a son étiquette.",
    brief: "Câble une LED verte qui consomme entre 9 et 11 mA. Lis les anneaux de couleur pour trouver la bonne résistance, puis prouve le courant à l'ampèremètre.",
    points: [
      "Calcule la résistance : la LED verte garde environ 2,2 V.",
      "Traduis cette valeur en anneaux de couleur, et trouve-la dans le bac.",
      "Câble le voyant, patte longue de la LED côté +.",
      "Ouvre la boucle et mesure le courant à l'ampèremètre, puis remets le fil.",
    ],
    lecons: ["2C", "3D", "3G"],
    tips: [
      "Pour 10 mA : (9 − 2,2) / 0,010 ≈ 680 Ω, soit bleu, gris, marron.",
      "L'ampèremètre se branche en série : il prend la place d'un fil de la boucle.",
    ],
  },
  "led-bleue": {
    title: "L'éclairage du cadran", client: "Ta radio · façade",
    radio: "Derrière le cadran, une LED bleue bien vive. Elle garde environ 3 V, plus qu'une rouge, et le calcul donne une résistance que le bac ne propose pas.",
    brief: "Fais briller la LED bleue entre 17 et 22 mA, sans qu'aucune résistance dépasse 0,25 W.",
    points: [
      "Calcule la résistance : (9 − 3) / 0,020 = 300 Ω.",
      "Cherche dans le bac : une valeur seule peut-elle convenir ? Sinon, associes-en deux, en série ou en parallèle.",
      "Vérifie la puissance de chaque résistance : P = U × I.",
      "Câble et mets sous tension.",
    ],
    lecons: ["2E", "2F", "2G", "3D"],
    tips: [
      "Deux résistances en série s'additionnent ; deux résistances égales en parallèle valent la moitié.",
      "La patte longue de la LED va côté +.",
    ],
  },
  "pot-etabli": {
    title: "Le variateur du voyant", client: "Ta radio · façade",
    radio: "La façade veut un voyant rouge dont on règle la lumière. Un potentiomètre seul est un piège : en bout de course il ne vaut plus rien, et la LED reçoit toute la pile.",
    brief: "Avec un potentiomètre monté en résistance variable et une résistance de butée : jamais plus de 20 mA, au moins 12 mA au plus fort, et moins de 3 mA au plus faible.",
    points: [
      "Monte le potentiomètre en résistance variable : une extrémité et le curseur.",
      "Calcule la résistance de butée : entre (9 − 2) / 0,020 et (9 − 2) / 0,012.",
      "Vérifie le plus faible : butée et potentiomètre ensemble doivent dépasser (9 − 2) / 0,003.",
      "Clique le potentiomètre, mains libres, pour tourner l'axe d'un bout à l'autre.",
    ],
    lecons: ["3D", "3E"],
    tips: [
      "En bout de course, le potentiomètre ne vaut plus rien : seule la résistance fixe protège la LED.",
      "Au plus faible, il faut au moins 2,3 kΩ en tout : un potentiomètre de 1 kΩ ne suffit pas.",
    ],
  },
  "ventilo-etabli": {
    title: "Ventilateur ou lumière", client: "Radio-club · la baie",
    radio: "Dans la baie du club, la pile ne peut pas tout alimenter à la fois : c'est le ventilateur ou la lampe, jamais les deux. Un seul bouton doit choisir.",
    brief: "Câble un inverseur qui envoie la pile soit vers le moteur, soit vers l'ampoule 9 V. Puis mesure le courant de l'ampoule.",
    points: [
      "Pose l'inverseur et repère son commun : la patte du milieu.",
      "Relie le commun au rail +, une sortie au moteur, l'autre à l'ampoule.",
      "Ramène le moteur et l'ampoule au rail −.",
      "Bascule l'inverseur, puis ouvre le fil de retour de l'ampoule pour y mesurer son courant.",
    ],
    lecons: ["1D", "3A"],
    tips: [
      "L'inverseur a trois pattes sur une rangée : clique la patte gauche, puis le trou deux colonnes plus loin. Le commun tombe au milieu.",
      "Chaque patte est dans sa propre bande : relie la bande du milieu au rail +.",
      "Ne mesure pas le courant du moteur : il est trop fort pour l'ampèremètre.",
    ],
  },
  "va-et-vient-etabli": {
    title: "Le va-et-vient, pour de vrai", client: "Pour aller plus loin · facultatif",
    radio: "Tu as dessiné le va-et-vient du local. Reste à le câbler : six pattes, deux navettes, et sur la plaque un fil mal placé ne pardonne pas.",
    brief: "Câble un va-et-vient avec deux inverseurs et l'ampoule 9 V. Quelle que soit la position de l'un, basculer l'autre doit changer l'état de la lampe.",
    points: [
      "Pose les deux inverseurs, assez loin l'un de l'autre pour passer les fils.",
      "Tire les deux navettes : chaque sortie du premier va à une sortie du second.",
      "Relie le commun du premier au rail +, le commun du second à l'ampoule, et l'ampoule au rail −.",
      "Essaie les quatre positions.",
    ],
    lecons: ["3A", "3B"],
    tips: [
      "Le commun d'un inverseur est sa patte du milieu.",
      "La lampe doit changer d'état à chaque bascule, de l'un comme de l'autre.",
    ],
  },
  // ——— Niveau 1 · section 4 ———
  ohmmetre: {
    title: "Trier les résistances du kit", client: "Radio-club · contrôle",
    radio: "Le kit de ta radio est arrivé en vrac. Avant de souder quoi que ce soit, on vérifie chaque résistance : les anneaux disent une valeur, le multimètre dit la vraie.",
    brief: "Deux résistances sont plantées sur la plaque, hors tension. Mesure chacune à l'ohmmètre et compare à ses anneaux.",
    points: [
      "Laisse la pile coupée : l'ohmmètre envoie son propre courant.",
      "Tourne le multimètre sur Ω.",
      "Pose une pointe dans la demi-colonne de chaque patte de la première résistance, et lis.",
      "Recommence sur la seconde. Les valeurs tombent-elles dans la tolérance ?",
    ],
    lecons: ["2C", "4K"],
    tips: [
      "Sous tension, la mesure d'une résistance est fausse.",
      "La tolérance est de 5 % : 4,7 kΩ peut afficher entre 4,47 et 4,94 kΩ.",
    ],
  },
  "gbf-oscillo": {
    title: "Premier signal à l'oscilloscope", client: "Radio-club · banc d'essai",
    radio: "Sur le banc, le générateur remplace la pile : il fournit une tension qui bouge mille fois par seconde. Le multimètre n'y voit rien. Il te faut l'oscilloscope.",
    brief: "Le générateur sort une sinusoïde de 5 V crête à 1 kHz. Charge-le avec une résistance d'au moins 1 kΩ entre les rails du haut, puis regarde la tension à l'oscilloscope.",
    points: [
      "Pose une résistance d'au moins 1 kΩ entre le rail + et le rail −.",
      "Pose la pince de masse de l'oscilloscope sur le rail −, et sa pointe sur le rail +.",
      "Mets sous tension et laisse le signal défiler.",
      "Lis sur l'écran la crête et la période : retrouves-tu 5 V et 1 ms ?",
    ],
    lecons: ["4A", "4B", "4C", "4J"],
    tips: [
      "Une sinusoïde de 5 V crête va de +5 V à −5 V : 10 V crête à crête.",
      "Le multimètre en continu affiche presque 0 : c'est la moyenne du signal.",
    ],
  },
  "led-clignote": {
    title: "Le voyant d'émission", client: "Ta radio · façade",
    radio: "Le voyant d'émission de ta radio doit clignoter. Pas besoin d'un doigt sur un interrupteur : un signal carré lent fait le travail tout seul.",
    brief: "Le générateur sort un carré de 0 à 9 V, deux fois par seconde. Branche une LED rouge et sa résistance pour qu'elle clignote, entre 5 et 20 mA quand elle est allumée.",
    points: [
      "Au niveau haut, le générateur donne 9 V, comme la pile : calcule la résistance de la LED.",
      "Câble la résistance et la LED entre les deux rails, patte longue côté +.",
      "Mets sous tension et laisse tourner : la fiche compte les allumages.",
    ],
    lecons: ["3D", "4B", "4G"],
    tips: [
      "Un carré, c'est une pile qu'on allume et qu'on éteint.",
      "La LED rouge garde environ 2 V : la résistance reçoit 7 V.",
    ],
  },
  "attenuateur-oscillo": {
    title: "Atténuer avant l'entrée", client: "Ta radio · entrée",
    radio: "Le générateur sort 10 V crête à crête : cinq fois trop pour l'entrée de ta radio. Sur la plaque, deux résistances vont ramener le signal à la bonne taille.",
    brief: "Divise le signal par 5 (−14 dB) avec deux résistances : entre 1,9 et 2,2 V crête à crête à l'oscilloscope. Le générateur ne doit pas fournir plus de 1 mA crête.",
    points: [
      "Calcule le rapport : la résistance du haut vaut quatre fois celle du bas.",
      "Choisis des valeurs dont la somme dépasse 5 kΩ, pour tenir le courant.",
      "Câble le pont entre les rails.",
      "Pose la pointe de l'oscilloscope sur le point milieu, la pince de masse sur le rail −, et lis la crête à crête.",
    ],
    lecons: ["2I", "4C", "4F", "4J"],
    tips: [
      "Sortie / entrée = R2 / (R1 + R2) = 1 / 5.",
      "Diviser par 5, c'est −14 dB : −20 dB pour le dixième, +6 dB pour le double.",
    ],
  },
  "ldr-etabli": {
    title: "Le capteur de lumière", client: "Pour aller plus loin · facultatif",
    radio: "Ta radio pourrait s'allumer seule à la nuit tombée. Dans le bac, un composant nouveau : la photorésistance, une résistance qui grandit dans le noir (environ 10 kΩ à la lumière de l'atelier, 250 kΩ sous ta main). Dans un pont diviseur, elle transforme la lumière en niveau logique.",
    brief: "Monte un pont avec la photorésistance et une résistance du bac sur la pile 9 V : au moins 6 V dans le noir (un « 1 » franc), 3 V au plus à la lumière (un « 0 » franc). Mesure la sortie au voltmètre.",
    points: [
      "Décide de la place de la photorésistance : pour que la sortie monte dans le noir, va-t-elle côté + ou côté − ?",
      "Calcule la sortie à la lumière et dans le noir pour deux valeurs du bac, et garde celle qui respecte les deux niveaux.",
      "Câble le pont et mesure la sortie, pointe noire sur le rail −.",
      "Cache la photorésistance sous ta main et regarde la tension monter.",
    ],
    lecons: ["2I", "4I"],
    tips: [
      "Trop faible, la résistance fixe ne laisse pas la sortie descendre à la lumière ; trop forte, elle l'empêche de monter dans le noir.",
    ],
  },
  // ——— Niveau 1 · section 5 ———
  "condo-remanence": {
    title: "L'extinction en douceur", client: "Ta radio · façade", difficulty: "facile",
    radio: "Quand on coupe la pile, le voyant de ta radio s'éteint net. Avec un condensateur de réserve à côté de lui, il s'efface doucement.",
    points: [
      "Câble le voyant : résistance et LED entre les rails.",
      "Ajoute le condensateur électrolytique entre les deux rails, patte longue côté +.",
      "Mets sous tension, puis coupe la pile et regarde la LED s'éteindre peu à peu.",
    ],
    lecons: ["5A", "5E", "5G"],
  },
  "derivateur-oscillo": {
    title: "Les fronts à l'oscilloscope", client: "Radio-club · banc d'essai",
    radio: "Tu as dessiné le montage qui repère les fronts. Sur le banc, il faut trouver dans le bac la résistance et le condensateur qui donnent des pointes bien nettes.",
    points: [
      "Calcule le produit R × C qu'il te faut, entre 0,05 et 0,2 ms.",
      "Choisis une résistance et un condensateur du bac qui le donnent.",
      "Câble le condensateur depuis le rail +, puis la résistance vers le rail −.",
      "Regarde la tension de la résistance à l'oscilloscope : une pointe à chaque front.",
    ],
    lecons: ["5C", "5H", "5K"],
  },
  "rc-oscillo": {
    title: "Voir la charge d'un condensateur", client: "Radio-club · banc d'essai", difficulty: "moyen",
    radio: "La courbe de charge, tu l'as vue dans le cours. Sur le banc, tu peux la regarder se dessiner pour de vrai, à condition de choisir une constante de temps assez lente pour l'œil.",
    points: [
      "Choisis R et C pour une constante de temps entre 0,5 et 3 s.",
      "Câble la résistance depuis le rail +, puis le condensateur vers le rail −, dans le bon sens.",
      "Pose l'oscilloscope sur le condensateur.",
      "Mets sous tension et regarde la tension monter : vite d'abord, puis de plus en plus lentement.",
    ],
    lecons: ["5H", "5I"],
  },
  // ——— Niveau 1 · section 6 ———
  "zener-etabli": {
    title: "La tension de référence", client: "Ta radio · alimentation",
    radio: "Le préampli de ta radio veut 5 V stables, tirés de la pile 9 V. Dans le bac, plusieurs zeners se ressemblent, et une diode ordinaire s'y est glissée.",
    points: [
      "Repère dans le bac la zener de la bonne tension.",
      "Calcule la résistance en série pour un courant de 5 à 20 mA dans la zener.",
      "Câble la résistance depuis le rail +, puis la zener vers le rail −, cathode côté +.",
      "Mesure la tension aux bornes de la zener.",
    ],
    lecons: ["6D", "6I"],
  },
  "redresseur-oscillo": {
    title: "Redresser et lisser", client: "Ta radio · alimentation secteur",
    radio: "L'alimentation secteur de ta radio prend forme sur la plaque : le transformateur est branché sur les rails, il reste à fabriquer du continu.",
    points: [
      "Place la diode en série depuis le rail +.",
      "Ajoute la charge de 1 kΩ vers le rail −.",
      "Ajoute le condensateur de lissage en parallèle sur la charge, dans le bon sens.",
      "Regarde à l'oscilloscope : plus d'alternance négative, et une ondulation sous 1 V.",
    ],
    lecons: ["6E", "6G"],
  },
  "ecreteur-etabli": {
    title: "Protéger l'entrée", client: "Pour aller plus loin · facultatif",
    brief: "Le générateur sort une sinusoïde de 10 V crête à crête à 1 kHz : trop fort pour l'entrée de la radio. Limite-la à environ ± 0,7 V avec une résistance en série et deux diodes tête-bêche vers le rail −. À l'écran : entre 1,1 et 1,8 V crête à crête, centré sur 0, sans griller de diode (30 mA au plus).",
    radio: "Un signal dix fois trop fort arrive sur l'entrée de ta radio. Deux diodes montées tête-bêche vers la masse coupent tout ce qui dépasse leur seuil, dans les deux sens.",
    points: [
      "Place une résistance en série avec le signal : c'est elle qui encaisse la tension en trop.",
      "Ajoute deux diodes entre la sortie et le rail −, l'une dans un sens, l'autre dans l'autre.",
      "Vérifie le courant des diodes : 30 mA au plus.",
      "Regarde à l'oscilloscope le signal aplati des deux côtés.",
    ],
    lecons: ["6C", "6J"],
  },
  // ——— Niveau 1 · sections 7 à 10 ———
  "bobine-continu": {
    title: "La bobine en continu", client: "Ta radio · bobine d'antenne",
    radio: "Avant de l'utiliser, on fait connaissance avec la bobine : en continu, ce n'est qu'un long fil enroulé, avec la résistance de son fil.",
    points: [
      "Mesure la résistance de la bobine à l'ohmmètre, pile coupée.",
      "Calcule la résistance du voyant en retranchant celle du fil de la bobine.",
      "Câble la bobine, la résistance et la LED en série.",
      "Mets sous tension et vérifie le courant.",
    ],
    lecons: ["3D", "4K", "7A"],
  },
  "bobine-oscillo": {
    title: "La bobine freine le courant", client: "Ta radio · bobine d'antenne",
    radio: "Dans le cours, le courant d'une bobine monte en douceur. Sur le banc, tu vas le voir monter, et régler sa constante de temps.",
    points: [
      "Calcule la résistance totale pour la constante de temps demandée : L / R.",
      "Retranche la résistance du fil de la bobine, et choisis la valeur du bac.",
      "Câble la bobine depuis le rail +, la résistance vers le rail −.",
      "Regarde la tension de la résistance à l'oscilloscope : c'est l'image du courant.",
    ],
    lecons: ["7B", "7C"],
  },
  "relais-etabli": {
    title: "La sirène du mât", client: "Radio-club · antenne",
    radio: "Le club veut une sirène commandée par un relais. Sur la plaque, la bobine d'un côté, le contact de l'autre, et la diode de roue libre pour protéger la commande.",
    points: [
      "Prends dans le bac le relais fait pour 9 V et pose-le à cheval sur la plaque.",
      "Alimente sa bobine depuis les rails.",
      "Fais passer le courant du buzzer par le contact du relais.",
      "Ajoute la diode de roue libre aux bornes de la bobine, cathode côté +.",
    ],
    lecons: ["3C", "7E"],
  },
  "bobine-filtre": {
    title: "La bobine qui lisse", client: "Pour aller plus loin · facultatif",
    radio: "Une bobine en série freine tout ce qui change vite. Devant un carré rapide, elle ne laisse passer qu'un courant presque régulier.",
    points: [
      "Câble la bobine en série depuis le rail +, puis la résistance vers le rail −.",
      "Choisis la résistance : plus la constante de temps L / R est longue devant la période, plus le courant est lisse.",
      "Mais trop faible, elle fait baisser la moyenne : vise les deux limites.",
      "Mesure à l'oscilloscope la moyenne et l'ondulation sur la résistance.",
    ],
    lecons: ["7C", "6G"],
  },
  "passe-haut-oscillo": {
    title: "Bloquer le continu", client: "Ta radio · audio",
    radio: "Le son du préampli arrive posé sur 5 V de continu. Sur la plaque, un condensateur de liaison va le ramener autour de zéro.",
    points: [
      "Choisis le condensateur et la résistance pour une coupure bien en dessous de 1 kHz.",
      "Câble le condensateur en série depuis le rail +, la résistance vers le rail −.",
      "Regarde la tension de la résistance à l'oscilloscope.",
      "Vérifie la moyenne et la crête à crête.",
    ],
    lecons: ["5E", "8E"],
  },
  "passe-bas-oscillo": {
    title: "Adoucir un carré", client: "Ta radio · audio", difficulty: "moyen",
    radio: "Un carré contient des fronts très rapides. Un passe-bas les arrondit : plus sa coupure est basse, plus le signal est adouci.",
    points: [
      "Choisis R et C : coupure autour de la fréquence du carré ou en dessous.",
      "Câble la résistance depuis le rail +, le condensateur vers le rail −.",
      "Regarde la tension du condensateur à l'oscilloscope.",
      "Ajuste pour rester dans la fourchette demandée.",
    ],
    lecons: ["5L", "8C"],
  },
  "coude-3db": {
    title: "Trouver le coude à −3 dB", client: "Pour aller plus loin · facultatif",
    radio: "À sa fréquence de coupure, un passe-bas laisse passer 70 % du signal : c'est le point à −3 dB. Le calculer est une chose. Le faire tomber pile sur 1 kHz avec les pièces du bac en est une autre.",
    points: [
      "Calcule le produit R × C qui met la coupure à 1 kHz.",
      "Trouve dans le bac le couple qui s'en approche le plus.",
      "Câble le filtre et mesure la crête à crête sur le condensateur.",
      "Compare à 70 % de l'entrée, et change une valeur si besoin.",
    ],
    lecons: ["4F", "8C"],
  },
  "accord-etabli": {
    title: "Accorder la radio sur l'établi", client: "Ta radio · accord", difficulty: "moyen",
    radio: "Le générateur joue l'antenne et envoie deux stations à la fois. Sur la plaque, ton circuit d'accord doit en faire ressortir une seule.",
    points: [
      "Câble la résistance d'antenne depuis le rail +.",
      "Câble la bobine et un condensateur en parallèle vers le rail −.",
      "Calcule le condensateur qui accorde la bobine sur la station demandée.",
      "Regarde à l'oscilloscope laquelle des deux stations domine.",
    ],
    lecons: ["8G", "9D"],
  },
  "detecteur-etabli": {
    title: "Le détecteur sur la plaque", client: "Pour aller plus loin · facultatif",
    radio: "Le générateur joue une station déjà accordée : une porteuse rapide dont l'amplitude suit un son lent. À toi d'en tirer le son avec trois composants du bac.",
    points: [
      "Câble la diode depuis le rail +.",
      "Câble la résistance et le condensateur en parallèle vers le rail −.",
      "Choisis-les : constante de temps longue devant la porteuse, courte devant le son.",
      "Regarde la sortie à l'oscilloscope : elle doit dessiner le son.",
    ],
    lecons: ["6K", "9B"],
  },
  "code-couleur": {
    title: "Lire le code couleur", client: "Ta radio · kit",
    radio: "Les étiquettes du bac se sont décollées. Il ne reste que les anneaux pour retrouver la résistance du voyant de ta radio.",
    points: [
      "Calcule la résistance pour le courant demandé.",
      "Traduis-la en anneaux de couleur.",
      "Trouve-la dans le bac et câble le voyant.",
    ],
    lecons: ["2C", "3D"],
  },
  "fusible-etabli": {
    title: "Protéger l'alarme", client: "Radio-club · local",
    radio: "L'alarme du local, un buzzer et un voyant, reste branchée jour et nuit. Un fusible doit la protéger sans fondre pour rien.",
    points: [
      "Câble le buzzer et le voyant en parallèle.",
      "Mesure ou calcule le courant normal de l'ensemble.",
      "Choisis un fusible entre 1,5 et 3 fois ce courant.",
      "Place-le en série depuis le rail +, là où passe tout le courant.",
    ],
    lecons: ["2G", "10E"],
  },
  "alarme-chaud-etabli": {
    title: "L'alarme de surchauffe", client: "Pour aller plus loin · facultatif",
    radio: "L'émetteur du club chauffe trop. Avec une thermistance CTN, qui laisse passer plus de courant à chaud, et un relais, tu peux le faire sonner avec trois pièces du bac.",
    points: [
      "Câble la CTN en série avec la bobine du relais.",
      "Fais passer le courant du buzzer par le contact du relais.",
      "Ajoute la diode de roue libre aux bornes de la bobine.",
      "Chauffe la CTN : l'alarme doit se taire à 25 °C et sonner à 60 °C.",
    ],
    lecons: ["3C", "7E"],
  },
  "resistance-court": {
    title: "Contrôle avant mise sous tension", client: "Ta radio · dépannage", difficulty: "moyen",
    radio: "Un apprenti a câblé ce voyant. Avant d'allumer quoi que ce soit, un dépanneur contrôle : un défaut de câblage grillerait la LED à la première seconde.",
    points: [
      "Laisse la pile coupée.",
      "Mesure à l'ohmmètre la résistance du montage : est-elle celle que tu attends ?",
      "Trouve le défaut et corrige-le.",
      "Mets sous tension seulement ensuite.",
    ],
    lecons: ["4K", "10D"],
  },
  "led-inversee": {
    title: "Dépannage : le voyant muet", client: "Ta radio · dépannage", difficulty: "moyen",
    radio: "Ce voyant reste éteint alors que la pile est bonne. Pas de pièce changée au hasard : on suit la tension, de la pile jusqu'à la panne.",
    points: [
      "Vérifie d'abord l'alimentation : la tension sur les rails.",
      "Suis la tension le long du montage, composant après composant.",
      "Repère l'endroit où elle n'est plus celle que tu attends.",
      "Répare, sans rien griller.",
    ],
    lecons: ["3D", "10D"],
  },
  panne: {
    title: "Dépannage : une LED reste éteinte", client: "Épreuve du module · Le contrôle",
    radio: "Deux LED devaient s'allumer, chacune sur sa branche. La verte reste éteinte. C'est l'épreuve du dépanneur : observer, vérifier l'alimentation, suivre la tension, puis réparer.",
    points: [
      "Observe : qu'est-ce qui marche, qu'est-ce qui ne marche pas ?",
      "Vérifie la tension sur les rails.",
      "Compare la branche qui marche à celle qui ne marche pas, au multimètre.",
      "Répare et vérifie que les deux LED s'allument.",
    ],
    lecons: ["10D", "10F"],
  },
  // ——— Niveau 2 · l'ampli de la radio ———
  "a-m-brochage": {
    title: "Le BC547 et son brochage", client: "Ton ampli · démarrer",
    radio: "Avant tout calcul, il faut savoir piquer un transistor sur la plaque. Le BC547 a trois pattes, et une erreur de brochage suffit à rendre un montage muet.",
    points: [
      "Repère les pattes : face plate vers toi, collecteur, base, émetteur.",
      "Pique le transistor, puis la LED et sa résistance du rail + au collecteur.",
      "Relie l'émetteur au rail −.",
      "Amène un petit courant dans la base par une résistance, et regarde le voyant.",
    ],
    lecons: ["2.1C", "2.1F"],
  },
  "b-m-beta": {
    title: "Mesurer le gain en courant", client: "Épreuve du module · Démarrer", difficulty: "moyen",
    radio: "Avant de construire ton ampli, tu mesures ce que vaut vraiment ton transistor : combien de fois le courant du collecteur dépasse celui de la base.",
    points: [
      "Mesure le courant de base : l'ampèremètre prend la place d'un fil, en série.",
      "Remets le fil, puis mesure le courant du collecteur de la même façon.",
      "Divise le second par le premier : c'est le gain en courant.",
      "Compare-le à la plage annoncée pour un BC547.",
    ],
    lecons: ["2.1F", "2.1G"],
  },
  "b-m-inter": {
    title: "Premier interrupteur sur la plaque", client: "Ton ampli · sourdine",
    radio: "Un transistor saturé se comporte comme un interrupteur fermé. Tu le prouves au voltmètre : entre collecteur et émetteur, il ne reste presque rien.",
    points: [
      "Câble la LED et sa résistance du rail + au collecteur, l'émetteur au rail −.",
      "Amène 2 mA au plus dans la base par une résistance.",
      "Mesure la tension entre collecteur et émetteur.",
      "Compare-la à celle d'un transistor saturé.",
    ],
    lecons: ["2.2A", "2.2B", "2.2C"],
  },
  "a-m-relais": {
    title: "Le relais du haut-parleur", client: "Ton ampli · anti-ploc", difficulty: "moyen",
    radio: "Le relais qui branchera le haut-parleur, pour de vrai : la bobine dans le collecteur d'un BC547, sa diode de roue libre, et un voyant sur le contact.",
    points: [
      "Pose le relais à cheval sur la tranchée de la plaque.",
      "Câble sa bobine du rail + au collecteur, l'émetteur au rail −.",
      "Ajoute la résistance de base, puis la diode de roue libre, cathode côté +.",
      "Fais passer le courant du voyant vert par le contact du relais.",
    ],
    lecons: ["2.2C", "2.2D"],
  },
  "a-m-sourdine": {
    title: "Le PNP de la sourdine", client: "Ton ampli · sourdine",
    radio: "Sur la plaque, le transistor qui coupe le fil du + : un BC557 côté +. Un voyant vert dit si le préampli est alimenté.",
    points: [
      "Pique le BC557, émetteur relié au rail +.",
      "Tire la base vers le rail − par la résistance de commande.",
      "Ajoute la résistance entre base et émetteur, qui le bloque si la commande lâche.",
      "Câble le voyant du collecteur au rail −, puis mesure la tension entre émetteur et collecteur.",
    ],
    lecons: ["2.2G"],
  },
  "a-m-moteur": {
    title: "Le ventilateur du radiateur", client: "Pour aller plus loin · facultatif", difficulty: "difficile",
    radio: "L'étage de sortie de ton ampli chauffera : son radiateur aura un petit ventilateur. Le moteur tire plus d'un demi-ampère, bien plus qu'un BC547 n'en supporte. À toi de choisir le transistor, et de le saturer pour de bon.",
    points: [
      "Choisis dans le bac le transistor qui tient le courant du moteur.",
      "Câble le moteur du rail + au collecteur, l'émetteur au rail −.",
      "Calcule la résistance de base : il faut un dixième du courant du moteur.",
      "Ajoute la diode de roue libre aux bornes du moteur, cathode côté +.",
    ],
    lecons: ["2.2B", "2.2C", "2.2D"],
  },
  "b-m-suiveur": {
    title: "Le suiveur sur la plaque", client: "Ton ampli · tampon",
    radio: "L'émetteur suit la base, 0,65 V plus bas. C'est tout le principe du tampon d'entrée, et tu le prouves au voltmètre.",
    points: [
      "Câble le pont qui tient la base.",
      "Relie le collecteur au rail +, et l'émetteur au rail − par sa résistance.",
      "Mesure la tension de la base, puis celle de l'émetteur.",
      "Compare l'écart à 0,65 V.",
    ],
    lecons: ["2.3B", "2.3G"],
  },
  "a-m-tampon": {
    title: "Le tampon et le volume", client: "Pour aller plus loin · facultatif",
    radio: "Le tampon d'entrée complet, avec un vrai signal : le générateur joue le détecteur de ta radio, et le potentiomètre de volume prend place dans l'émetteur.",
    points: [
      "Tiens la base à mi-pile par un pont assez grand pour ne pas charger le détecteur.",
      "Fais entrer le signal par un condensateur, borne + côté base.",
      "Câble le potentiomètre de volume de l'émetteur au rail −.",
      "Regarde le curseur à l'oscilloscope : à mi-course, la moitié du signal.",
    ],
    lecons: ["2.3F", "2.3G", "2.3H"],
  },
  "b-m-source": {
    title: "Une source de courant pour le voyant", client: "Ton ampli · sources de courant", difficulty: "facile",
    radio: "Dans une source de courant, ce n'est plus la LED qui décide du courant : c'est la tension de la base et la résistance d'émetteur.",
    points: [
      "Câble le pont qui tient la base.",
      "Câble la résistance d'émetteur vers le rail −.",
      "Mets la LED dans le collecteur, depuis le rail +.",
      "Mesure le courant de la LED à l'ampèremètre, en série.",
    ],
    lecons: ["2.4B", "2.4D"],
  },
  "b-m-miroir": {
    title: "Le miroir de courant", client: "Pour aller plus loin · facultatif",
    radio: "Deux transistors identiques, les bases reliées : le second recopie le courant du premier, sans aucune résistance dans sa branche.",
    points: [
      "Monte le premier NPN en diode : un fil entre sa base et son collecteur.",
      "Programme son courant par une résistance depuis le rail +.",
      "Relie les deux bases, et les deux émetteurs au rail −.",
      "Mets la LED dans le collecteur du second, et mesure son courant.",
    ],
    lecons: ["2.4F", "2.4G"],
  },
  "a-m-preampli": {
    title: "Le préampli sur la plaque", client: "Ton ampli · préampli", difficulty: "facile",
    radio: "Le préampli du cours, monté pièce par pièce : le signal de la radio entre par un condensateur et ressort dix fois plus grand sur le collecteur.",
    points: [
      "Câble le pont de base.",
      "Câble la résistance de collecteur vers le rail +, celle d'émetteur vers le rail −.",
      "Fais entrer le signal par le condensateur de liaison, borne + côté base.",
      "Mesure le gain à l'oscilloscope, sur le collecteur.",
    ],
    lecons: ["2.5B", "2.5E", "2.5I"],
  },
  "a-m-paire": {
    title: "La paire équilibrée", client: "Ton ampli · entrée différentielle", difficulty: "facile",
    radio: "Deux BC547 côte à côte se partagent un seul courant. Deux LED te montrent le partage : à l'équilibre, elles brillent pareil.",
    points: [
      "Câble le pont qui tient les deux bases à mi-pile.",
      "Relie les deux émetteurs, puis la résistance de queue vers le rail −.",
      "Mets une résistance et une LED dans chaque collecteur.",
      "Mesure le courant de queue à l'ampèremètre.",
    ],
    lecons: ["2.6B", "2.6C"],
  },
  "b-m-darlington": {
    title: "Deux transistors en cascade", client: "Ton ampli · étage de sortie", difficulty: "facile",
    radio: "La commande ne passe que par 470 kΩ : quelques microampères. Un seul transistor allumerait à peine la LED. Deux en cascade multiplient leurs gains.",
    points: [
      "Relie l'émetteur du premier transistor à la base du second.",
      "Relie les deux collecteurs.",
      "Câble la LED et sa résistance du rail + vers les collecteurs.",
      "Amène la commande sur la base du premier, et regarde la LED.",
    ],
    lecons: ["2.7G"],
  },
  "a-m-sortie": {
    title: "Le push-pull et le haut-parleur", client: "Épreuve du module · Étage de sortie",
    radio: "L'étage de sortie de ton ampli, pour de vrai : un BD139 pousse, un BD140 tire, deux diodes entre les bases, et le haut-parleur de 8 Ω derrière un gros condensateur.",
    points: [
      "Pique le BD139 et le BD140, émetteurs reliés.",
      "Câble la chaîne entre les bases : résistance, diode, diode, résistance.",
      "Fais entrer le signal au milieu des diodes par un condensateur.",
      "Relie le point milieu au haut-parleur par le gros condensateur, et protège l'alimentation par le fusible.",
    ],
    lecons: ["2.7B", "2.7D", "2.7I"],
  },
  "a-m-boucle": {
    title: "Le repos qui se corrige", client: "Ton ampli · contre-réaction", difficulty: "facile",
    radio: "Une seule grande résistance, du collecteur à la base : si le collecteur monte, la base reçoit plus de courant et le ramène. Tu le vérifies au voltmètre.",
    points: [
      "Câble la résistance de collecteur depuis le rail +, l'émetteur au rail −.",
      "Relie le collecteur à la base par la grande résistance de retour.",
      "Vérifie que rien d'autre ne va à la base.",
      "Mesure la tension du collecteur.",
    ],
    lecons: ["2.8A", "2.8F"],
  },
  "a-m-regul": {
    title: "Chasser le ronflement", client: "Épreuve du module · Alimentation régulée",
    radio: "Les rails reçoivent la sortie du redresseur : 12 V qui ondulent cent fois par seconde. Ton ampli en ferait un ronflement. Le régulateur doit le chasser.",
    points: [
      "Alimente la zener par sa résistance, cathode côté base.",
      "Pique le BD139 en ballast, collecteur protégé par le fusible.",
      "Branche la charge sur l'émetteur.",
      "Compare à l'oscilloscope ce qui ondule avant et après le régulateur.",
    ],
    lecons: ["2.9C", "2.9D", "2.9F"],
  },
  "a-m-panne": {
    title: "Le préampli qui ne marche pas", client: "Épreuve du module · Contrôle et dépannage",
    radio: "Un membre du club a monté le préampli, et il ne sort rien de propre. Trois erreurs se cachent sur la plaque. La méthode du dépanneur : les tensions de repos d'abord, le signal ensuite.",
    points: [
      "Sans signal, mesure la base, l'émetteur et le collecteur.",
      "Compare chaque tension à celle que tu attends, et trouve les trois erreurs.",
      "Corrige-les une par une.",
      "Prouve le gain à l'oscilloscope.",
    ],
    lecons: ["2.10A", "2.10C", "2.10D"],
  },
  // ——— Niveau 3 · la radio nomade ———
  "f-m-inter": {
    title: "Premier MOSFET sur la plaque", client: "Ta radio nomade · démarrer",
    radio: "Un MOSFET grand ouvert ne laisse presque rien entre drain et source. Tu le vérifies au voltmètre avant d'en mettre partout dans ta radio.",
    points: [
      "Pique le 2N7000 : source, grille, drain, face plate vers toi.",
      "Câble la LED et sa résistance du rail + au drain, la source au rail −.",
      "Amène le + sur la grille, et tire-la vers le rail − par une grande résistance.",
      "Mesure la tension entre drain et source.",
    ],
    lecons: ["3.1C", "3.1D", "3.1H"],
  },
  "f-m-pluie": {
    title: "Le capteur d'humidité de l'étui", client: "Épreuve du module · Démarrer",
    radio: "Une goutte d'eau entre deux pistes laisse passer un courant minuscule. Aucun bipolaire ne s'en contenterait, mais une grille de MOSFET ne demande rien : elle réagit à la tension seule.",
    points: [
      "Câble la LED et sa résistance dans le drain, la source au rail −.",
      "Relie la « pluie » du rail + à la grille, et une très grande résistance de la grille au rail −.",
      "Mesure la tension de la grille sous la pluie.",
      "Retire la pluie, et mesure de nouveau.",
    ],
    lecons: ["3.1B", "3.1D", "3.1E"],
  },
  "f-m-suiveur": {
    title: "Le suiveur sur la plaque", client: "Ta radio nomade · antenne active", difficulty: "facile",
    radio: "La source suit la grille, plus bas de la tension entre grille et source. C'est le principe de l'antenne active, et tu le prouves au voltmètre.",
    points: [
      "Câble le pont de deux grandes résistances qui tient la grille.",
      "Relie le drain au rail +, et la source au rail − par sa résistance.",
      "Mesure la tension de la grille, puis celle de la source.",
      "Compare l'écart à celui d'un bipolaire.",
    ],
    lecons: ["3.2B", "3.2F"],
  },
  "f-m-idss": {
    title: "Mesurer le courant maximal du JFET", client: "Ta radio nomade · voyant",
    radio: "Deux JFET du même sachet n'ont jamais le même courant maximal. Avant de régler ton voyant, tu mesures celui du tien.",
    points: [
      "Pique le J113 : source, grille, drain, face plate vers toi.",
      "Relie la grille à la source, et la source au rail −.",
      "Branche l'ampèremètre en série, du rail + au drain.",
      "Note le courant : c'est le courant maximal de ce JFET.",
    ],
    lecons: ["3.2E", "3.3E"],
  },
  "f-m-jfet-led": {
    title: "Le voyant réglé par un JFET", client: "Épreuve du module · Voyant de marche",
    radio: "Le voyant de marche de ta radio, à courant réglé : un JFET, une résistance sous sa source, et l'ampèremètre pour le prouver.",
    points: [
      "Câble la LED dans le drain du JFET.",
      "Relie la grille au rail −, et la source au rail − par une résistance.",
      "Choisis cette résistance dans le bac pour le courant demandé.",
      "Vérifie le courant à l'ampèremètre, en série avec la LED.",
    ],
    lecons: ["3.3C", "3.3D", "3.3G"],
  },
  "n-m-repos": {
    title: "Le préampli d'antenne au repos", client: "Ta radio nomade · préampli d'antenne", difficulty: "facile",
    radio: "Le JFET du préampli, posé au bon courant sur la plaque. Attention au bac : il contient aussi un MOSFET, qui ne conduirait pas avec une grille à 0 V.",
    points: [
      "Choisis le JFET dans le bac, et pique-le.",
      "Tiens sa grille au rail − par une très grande résistance.",
      "Câble la résistance de source et la résistance de drain.",
      "Mesure la tension du drain : elle doit rester loin des deux rails.",
    ],
    lecons: ["3.4B", "3.4D"],
  },
  "n-m-selecteur": {
    title: "L'interrupteur analogique", client: "Ta radio nomade · sélecteur d'entrée", difficulty: "facile",
    radio: "Un MOSFET entre une source et le préampli : grille haute, il recopie la tension, grille basse, il la coupe. Deux comme lui feront le sélecteur.",
    points: [
      "Câble le pont qui joue la source.",
      "Relie le drain au pont, et la source du MOSFET au « préampli ».",
      "Commande la grille par l'interrupteur, avec sa résistance vers le rail −.",
      "Interrupteur fermé, mesure la sortie : elle recopie le pont.",
    ],
    lecons: ["3.5A", "3.5B"],
  },
  "f-m-bandeau": {
    title: "Les trois lampes du cadran", client: "Ta radio nomade · cadran",
    radio: "Un seul MOSFET allume tout l'éclairage du cadran : trois LED, chacune avec sa résistance. Il supporte 200 mA, à toi de rester dessous.",
    points: [
      "Câble les trois branches : rail +, résistance, LED, drain.",
      "Choisis les résistances pour le courant total demandé.",
      "Commande la grille, avec sa résistance vers le rail −.",
      "Mesure le courant total à l'ampèremètre.",
    ],
    lecons: ["3.6B", "3.6C"],
  },
  "f-m-high": {
    title: "L'interrupteur général sur la plaque", client: "Ta radio nomade · interrupteur général", difficulty: "facile",
    radio: "Sur la plaque, le MOSFET P qui coupe le fil du +. La masse reste commune, et il ne vole presque rien quand il conduit.",
    points: [
      "Pique le BS250, source reliée au rail +.",
      "Ramène la grille au rail + par une grande résistance : il est bloqué.",
      "Tire la grille au rail − par un fil : il conduit.",
      "Mesure la tension entre source et drain.",
    ],
    lecons: ["3.1G", "3.7A"],
  },
  "f-m-cmos": {
    title: "La porte de veille sur la plaque", client: "Ta radio nomade · marche et veille", difficulty: "facile",
    radio: "L'inverseur logique de la leçon, sur la plaque : un P en haut, un N en bas. La sortie fait toujours le contraire de l'entrée.",
    points: [
      "Pique le MOSFET P, source au rail +, et le MOSFET N, source au rail −.",
      "Relie les deux grilles, puis les deux drains.",
      "Mets l'entrée au rail −, et mesure la sortie.",
      "Mets l'entrée au rail +, et mesure encore.",
    ],
    lecons: ["3.8B"],
  },
  "n-m-accord": {
    title: "Le relais du moteur d'accord", client: "Pour aller plus loin · facultatif",
    radio: "Le moteur d'accord tire trois fois ce que supporte un 2N7000. Le MOSFET commande donc un relais, et c'est le contact du relais qui alimente le moteur.",
    points: [
      "Pose le relais, sa bobine entre le rail + et le drain du MOSFET.",
      "Ajoute la diode de roue libre aux bornes de la bobine, cathode côté +.",
      "Fais passer le courant du moteur par le contact du relais.",
      "Commande la grille par l'interrupteur, avec sa résistance vers le rail −.",
    ],
    lecons: ["3.6C", "3.9A", "3.9D"],
  },
  "n-m-puits": {
    title: "Le courant de charge constant", client: "Ta radio nomade · chargeur", difficulty: "moyen",
    radio: "Le chargeur impose son courant à la batterie. Ici, une LED blanche joue la batterie : son courant ne doit pas bouger.",
    points: [
      "Alimente la zener par sa résistance, bague côté résistance, et relie-la à la grille.",
      "Câble la LED dans le drain.",
      "Choisis la résistance entre la source et le rail −.",
      "Vérifie le courant à l'ampèremètre, en série avec la LED.",
    ],
    lecons: ["3.10A", "3.10B"],
  },
  // ——— Niveau 4 · le studio de la radio ———
  "o-m-suiveur": {
    title: "Premier AOP sur la plaque", client: "Ton studio · démarrer",
    radio: "Avant de construire le studio, tu poses ton premier AOP : alimenté par deux broches, bouclé de la sortie vers l'entrée −, il recopie la tension qu'on lui montre.",
    points: [
      "Pose le LM358 à cheval sur la tranchée, encoche à gauche.",
      "Alimente-le : broche 8 au rail +, broche 4 au rail −.",
      "Donne 4,5 V à l'entrée + par un pont de deux 10 kΩ.",
      "Relie la sortie à l'entrée −, et mesure la sortie.",
    ],
    lecons: ["4.1B", "4.1D", "4.1I"],
  },
  "o-m-comparateur": {
    title: "Le voyant « À l'antenne » sur la plaque", client: "Épreuve du module · Le voyant", difficulty: "moyen",
    radio: "Le voyant de la porte du studio, sur la plaque : sans boucle, la sortie part en butée et la LED s'allume franchement.",
    brief: "La commande du voyant est jouée par un pont 10 kΩ (haut) / 22 kΩ (bas) : environ 6,2 V. Compare-la au seuil de 4,5 V (pont de deux 10 kΩ) avec un LM358 sans contre-réaction : commande sur l'entrée +, seuil sur l'entrée −. La sortie allume une LED rouge (avec 470 Ω) vers le rail −. Mesure la sortie.",
    points: [
      "Pose et alimente le LM358.",
      "Câble le pont du niveau sur l'entrée +, celui du seuil sur l'entrée −.",
      "Câble la LED et sa résistance de la sortie au rail −.",
      "Mesure la sortie : elle est en butée haute.",
    ],
    lecons: ["4.1E", "4.1F", "4.1J"],
  },
  "o-m-noninv": {
    title: "Le préampli micro sur la plaque", client: "Ton studio · préampli micro",
    radio: "Un gain de 3 sur la pile de 9 V, et le bon AOP à choisir dans le tiroir : l'un des deux ne supporte pas 9 V.",
    brief: "Le micro est joué par un pont 22 kΩ / 3,3 kΩ sur la pile : environ 1,2 V. Amplifie-le par 3 (±10 %) avec un non-inverseur : R1 de l'entrée − au rail −, Rf de la sortie à l'entrée −. Mesure l'entrée + puis la sortie. Attention au tiroir : lis bien les références avant de piquer un AOP sur la pile 9 V.",
    points: [
      "Choisis l'AOP qui supporte la pile de 9 V.",
      "Câble le pont qui joue le micro, sur l'entrée +.",
      "Place R1 de l'entrée − au rail −, Rf de la sortie à l'entrée −.",
      "Mesure l'entrée +, puis la sortie.",
    ],
    lecons: ["4.1D", "4.2B"],
    tips: [
      "Gain = 1 + Rf / R1 : pour 3, il faut Rf = 2 × R1. Ici 22 kΩ et 10 kΩ donnent 3,2.",
      "Le MCP6002 ne supporte que 6 V : sur la pile 9 V, il claque.",
      "Deux mesures : sonde rouge sur l'entrée + puis sur la sortie, noire sur le rail −.",
    ],
  },
  "st-m-mixage": {
    title: "Le bus de mixage", client: "Ton studio · mélangeur",
    radio: "Le bus du mélangeur, sur la pile : les voies se rejoignent sur une masse virtuelle, chacune avec son poids, sans se gêner.",
    points: [
      "Polarise l'entrée + à 4,5 V par deux 10 kΩ.",
      "Amène la voie A du rail + par 22 kΩ et la voie B du rail − par 10 kΩ, sur l'entrée −.",
      "Place Rf de 10 kΩ de la sortie à l'entrée −.",
      "Mesure l'entrée −, puis la sortie.",
    ],
    lecons: ["4.3B", "4.3C"],
  },
  "st-m-ligne": {
    title: "Le récepteur de ligne", client: "Ton studio · ligne symétrique", difficulty: "moyen",
    radio: "Le micro de l'invité arrive sur deux fils qui portent le même décalage. L'ampli de différence ne garde que leur écart, si ses deux rapports sont égaux.",
    points: [
      "Câble les deux ponts qui jouent le fil chaud et le fil froid.",
      "Amène le froid sur l'entrée − par 10 kΩ, avec 22 kΩ vers la sortie.",
      "Amène le chaud sur l'entrée + par 10 kΩ, avec 22 kΩ vers le rail −.",
      "Mesure la sortie : 2,2 fois l'écart entre les deux fils.",
    ],
    lecons: ["4.4B", "4.4C"],
  },
  "o-m-inverseur": {
    title: "Le préampli autour de la mi-tension", client: "Ton studio · studio sur batterie",
    radio: "Sur la pile, tout tourne autour de 4,5 V : c'est l'écart à cette mi-tension qui est amplifié et inversé.",
    points: [
      "Polarise l'entrée + à 4,5 V par deux 10 kΩ.",
      "Câble le pont du signal, à part.",
      "Place R1 du signal à l'entrée −, et choisis Rf pour un gain de −2.",
      "Mesure l'entrée +, puis la sortie.",
    ],
    lecons: ["4.5B", "4.5C"],
  },
  "o-m-alim": {
    title: "L'alimentation du studio", client: "Pour aller plus loin · facultatif",
    radio: "Le studio veut 5,5 V fixes. Une référence, un AOP, un transistor qui fournit le courant, et la boucle reprise après le transistor.",
    points: [
      "Câble la référence : pont 22 kΩ / 10 kΩ sur l'entrée +.",
      "Relie la sortie de l'AOP à la base du NPN, collecteur au rail +.",
      "Reprends la boucle sur l'émetteur, par un pont de deux 10 kΩ vers l'entrée −.",
      "Branche la charge de 220 Ω et mesure la sortie.",
    ],
    lecons: ["2.9D", "4.5G"],
  },
  "o-m-dynamique": {
    title: "Le casque sans écrêtage", client: "Ton studio · ampli casque", difficulty: "facile",
    radio: "Le plus de gain possible pour le casque, sans toucher le plafond du LM358 : en butée, l'AOP ne suit plus les règles d'or.",
    points: [
      "Câble le pont qui donne 0,6 V sur l'entrée +.",
      "Calcule le gain qui amène la sortie vers 6 V.",
      "Choisis Rf et R1, et câble le non-inverseur.",
      "Mesure la sortie : elle ne doit pas toucher le plafond.",
    ],
    lecons: ["4.1C", "4.2C"],
  },
  "o-m-source": {
    title: "Le témoin à courant exact", client: "Ton studio · ampli casque",
    radio: "Le témoin de la prise casque, à courant fixé par l'AOP et une seule résistance : le transistor fournit, la boucle corrige.",
    points: [
      "Fabrique la référence de 1,6 V sur l'entrée +.",
      "Relie la sortie de l'AOP à la base du NPN, et l'émetteur à l'entrée −.",
      "Place RE de l'émetteur au rail −, la LED du rail + au collecteur.",
      "Mesure la tension aux bornes de RE, et calcule le courant.",
    ],
    lecons: ["4.6C", "4.6D"],
  },
  "st-m-tonalite": {
    title: "Le filtre anti-souffle", client: "Ton studio · correcteur de tonalité", difficulty: "facile",
    radio: "Le micro souffle dans l'aigu. Une résistance et un condensateur gardent la voix et divisent le souffle ; le suiveur empêche la suite de la chaîne de déranger le filtre.",
    points: [
      "Place la résistance entre l'entrée et l'entrée + de l'AOP.",
      "Place le condensateur de l'entrée + au rail −.",
      "Monte l'AOP en suiveur.",
      "Choisis R et C pour couper entre la voix et le souffle, et regarde la sortie à l'oscilloscope.",
    ],
    lecons: ["4.7A"],
    tips: [
      "fc = 1 / (6,28 × R × C) : 10 kΩ et 10 nF coupent vers 1,6 kHz. La voix passe presque entière, le souffle est divisé par cinq.",
      "Avec 100 nF, la coupure tombe à 160 Hz : la voix est étouffée elle aussi.",
      "Le suiveur isole le filtre : le casque ou l'étage suivant ne déplacent pas la coupure.",
    ],
  },
  "st-m-vumetre": {
    title: "Le VU-mètre à deux LED", client: "Ton studio · VU-mètre",
    radio: "Deux comparateurs et une échelle de seuils : vert, le niveau est bon ; rouge, il faut baisser avant que ça sature.",
    points: [
      "Câble l'échelle de trois 10 kΩ : seuils à 3 V et à 6 V.",
      "Amène le niveau sur les deux entrées +.",
      "Relie chaque seuil à l'entrée − de son comparateur.",
      "Câble les deux LED, et mesure le niveau.",
    ],
    lecons: ["4.1H", "4.8E"],
  },
  "o-m-oscillateur": {
    title: "Le clignotant « Enregistrement »", client: "Ton studio · oscillateur de test", difficulty: "moyen",
    radio: "Le voyant d'enregistrement clignote tout seul : un trigger de Schmitt qui charge et décharge un condensateur, sans autre puce que l'AOP.",
    points: [
      "Place les seuils : trois 100 kΩ sur l'entrée +, vers le rail +, le rail − et la sortie.",
      "Relie la sortie à l'entrée − par 100 kΩ.",
      "Place le 10 µF de l'entrée − au rail −, dans le bon sens.",
      "Câble la LED sur la sortie et laisse tourner.",
    ],
    lecons: ["4.9B", "4.9C"],
  },
  "o-m-triangle": {
    title: "Le générateur de test", client: "Pour aller plus loin · facultatif",
    radio: "Un intégrateur et un trigger de Schmitt qui se renvoient la balle : le studio a son générateur de triangles pour régler toute la chaîne.",
    points: [
      "Tiens les entrées de référence à 4,5 V par un pont.",
      "Monte l'AOP A en intégrateur : 1 MΩ en entrée, 470 nF dans la boucle.",
      "Monte l'AOP B en trigger de Schmitt : 10 kΩ depuis A, 22 kΩ depuis sa propre sortie.",
      "Renvoie B sur A, et regarde le triangle à l'oscilloscope.",
    ],
    lecons: ["4.9D", "4.9E"],
  },
  "o-m-tl071": {
    title: "Le brochage qui change", client: "Ton studio · contrôle du studio", difficulty: "facile",
    radio: "Le studio travaille avec des TL071. Même suiveur que ton premier AOP, autre boîtier : les broches ne sont pas aux mêmes places, et un contrôle commence par la fiche.",
    brief: "Refais le suiveur de 4,5 V avec un TL071. Son brochage n'est pas celui du LM358 : sortie broche 6, alimentation + broche 7, entrées 2 et 3, alimentation − broche 4. Mesure la sortie.",
    points: [
      "Repère l'encoche et la broche 1.",
      "Alimente : broche 7 au rail +, broche 4 au rail −.",
      "Câble le pont de deux 10 kΩ sur l'entrée +, broche 3.",
      "Relie la sortie, broche 6, à l'entrée −, broche 2, et mesure.",
    ],
    lecons: ["4.1D", "4.10H"],
    tips: [
      "Un TL071 ne contient qu'un seul AOP : les broches 1, 5 et 8 ne servent pas ici.",
      "Sur 9 V, sa sortie reste à 1,5 V des rails : 4,5 V est bien dans sa plage.",
      "Si la sortie reste collée en bas, vérifie que la broche 7 (et non la 8) va au rail +.",
    ],
  },
};
