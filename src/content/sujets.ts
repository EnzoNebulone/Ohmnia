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
};
