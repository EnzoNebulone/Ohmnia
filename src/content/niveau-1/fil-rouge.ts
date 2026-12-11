/**
 * Le fil rouge du niveau 1 : tu rejoins le radio-club et tu construis une radio AM, section après section.
 * Chaque épreuve (mission de schéma, montage 3D) sert un module de la radio ou l'atelier où tu la montes.
 * `radio` dit à quoi elle sert pour la radio : c'est le sens de l'épreuve, affiché avec la consigne.
 */
export interface FilRouge { title: string; client: string; radio: string }

/** Les missions de schéma du niveau 1. */
export const MISSIONS_RADIO: Record<string, FilRouge> = {
  // 1.1 · Installer l'atelier
  "sch-torche": { title: "La lampe frontale du club", client: "Radio-club · installation", radio: "Ton premier circuit complet : une source, un interrupteur, une charge. Toute la radio est faite de boucles comme celle-ci." },
  cabane: { title: "Éclairer le local radio", client: "Radio-club · installation", radio: "Le local où tu monteras ta radio n'a pas d'éclairage : une batterie, une lampe, un interrupteur." },
  ventilo: { title: "Ventiler la baie de montage", client: "Radio-club · installation", radio: "Le fer à souder chauffe la petite pièce : un moteur, une source, une commande." },
  "sch-plan-club": { title: "Le schéma faux du club", client: "Épreuve du module · Plan de la radio", radio: "Le plan d'un ancien est faux : quatre erreurs à trouver. Sans plan juste, pas de radio." },
  "mesure-courant": { title: "Mesurer la consommation", client: "Radio-club · contrôle", radio: "Avant d'alimenter quoi que ce soit, on apprend à prouver un courant à l'ampèremètre : tu le feras sur chaque module." },
  // 1.2 · Alimentation, voyants, volume
  veilleuse: { title: "Dépanne le voyant de veille", client: "Ta radio · dépannage", radio: "Le voyant de veille câblé par un débutant reste noir : trouve les deux erreurs, puis la loi d'Ohm fixe son courant." },
  temoin: { title: "Le témoin d'alimentation", client: "Ta radio · alimentation", radio: "Le témoin qui prouve que la pile alimente bien la radio." },
  "piles-serie": { title: "Trois piles pour la radio", client: "Ta radio · alimentation", radio: "La radio veut plus de tension qu'une pile : on les associe en série." },
  "deux-lampes": { title: "L'éclairage de l'établi", client: "Radio-club · installation", radio: "Deux charges sur la même source, chacune à pleine tension : le parallèle." },
  "sch-deux-voyants": { title: "Deux voyants indépendants", client: "Ta radio · façade", radio: "Marche et accord : si un voyant grille, l'autre doit rester allumé. Chaque branche a son chemin." },
  "sch-reference": { title: "La tension de référence", client: "Ta radio · préampli", radio: "Le préampli veut une tension plus basse que la pile : un pont diviseur, sans vider la pile." },
  "diviseur-charge": { title: "Le diviseur sous charge", client: "Ta radio · préampli", radio: "Le préampli charge le pont et fait chuter sa tension : il faut en tenir compte, avec la règle du dix." },
  "piles-parallele": { title: "Écouter toute la nuit", client: "Ta radio · alimentation", radio: "Même tension, deux fois plus d'autonomie : les piles en parallèle." },
  "resistance-puissance": { title: "La charge de test", client: "Radio-club · banc d'essai", radio: "Pour tester l'alimentation de la radio, une résistance qui dissipe sans brûler : la puissance compte autant que la valeur." },
  "pont-mesure": { title: "La référence contrôlée", client: "Épreuve du module · Volume, voyant, alarme", radio: "Le diviseur du préampli, mesuré au voltmètre et à l'ampèremètre : tu prouves qu'il fait ce que tu as calculé." },
  "sch-guirlande": { title: "La barre de niveau", client: "Ta radio · façade", radio: "Trois LED pour un indicateur de signal, avec un budget de courant serré." },
  // 1.3 · Signaux
  "gbf-efficace": { title: "Le signal de test audio", client: "Radio-club · banc d'essai", radio: "Pour régler la partie audio, un signal connu : crête, efficace, fréquence." },
  "horloge-carre": { title: "Le signal carré de contrôle", client: "Radio-club · banc d'essai", radio: "Un carré bien défini sert à vérifier les filtres et la sonde de l'oscilloscope." },
  "oscillo-deux-voies": { title: "L'atténuateur d'entrée", client: "Ta radio · entrée", radio: "Un signal trop fort sature : un atténuateur, vérifié en entrée et en sortie à l'oscilloscope." },
  // 1.4 · Condensateurs
  "rc-tau": { title: "La mise sous tension en douceur", client: "Ta radio · alimentation", radio: "Une constante de temps RC évite le « ploc » dans le haut-parleur à l'allumage." },
  minuterie: { title: "Le voyant qui s'efface", client: "Épreuve du module · Liaison RC", radio: "À l'arrêt, le voyant reste allumé quelques secondes : un condensateur sert de réservoir de temps." },
  // 1.5 · Bobines
  "transfo-lampe": { title: "Le transformateur secteur", client: "Ta radio · alimentation secteur", radio: "Pour brancher la radio au secteur, un transformateur abaisse le 230 V." },
  "roue-libre": { title: "Le relais de mise en marche", client: "Ta radio · alimentation secteur", radio: "Le relais qui allume la radio claque son contact à chaque coupure : une diode de roue libre le protège." },
  // 1.6 · Diodes
  "anti-inversion": { title: "La diode détrompeuse", client: "Ta radio · alimentation", radio: "Une pile montée à l'envers ne doit rien détruire : une diode bloque la tension inverse." },
  "zener-5v": { title: "Le 5 V stabilisé du préampli", client: "Ta radio · préampli", radio: "Le préampli veut une tension stable même quand la pile s'use : une zener." },
  redresseur: { title: "Du transfo au continu", client: "Ta radio · alimentation secteur", radio: "Après le transformateur : redresser et lisser pour obtenir le continu de la radio." },
  "pont-graetz": { title: "Le pont de diodes", client: "Épreuve du module · Alimentation, détecteur", radio: "Les deux alternances redressées : moins d'ondulation, moins de ronflement à 100 Hz dans le son." },
  // 1.7 · Filtres
  "passe-bas": { title: "Chasser le sifflement", client: "Ta radio · audio", radio: "Un passe-bas après le détecteur retire les restes de porteuse et les sifflements aigus." },
  "passe-haut": { title: "Le condensateur de liaison", client: "Ta radio · audio", radio: "Entre le détecteur et l'ampli, on garde le son et on bloque le continu." },
  // 1.8 · La radio AM
  "circuit-accorde": { title: "Le circuit d'accord", client: "Ta radio · accord", radio: "Le cœur de la radio : un LC qui résonne sur la station. Garde ce schéma : la mission « Une seule station à la fois » repart de lui." },
  "detecteur-am": { title: "Le détecteur d'enveloppe", client: "Ta radio · détecteur", radio: "La diode et le RC qui extraient le son de la porteuse modulée." },
  // 1.9 · Façade : interrupteurs, relais, voyants
  "voyant-radio": { title: "Le voyant de marche", client: "Ta radio · façade", radio: "Le voyant de la façade : un interrupteur, une résistance bien calculée, une LED rouge." },
  usb: { title: "La lampe de cadran", client: "Ta radio · façade", radio: "Deux LED, bleue et blanche, éclairent le cadran de façon égale : deux branches, deux calculs, peu de marge." },
  "alarme-portiere": { title: "Le voyant « PRÊT » du banc", client: "Banc d'essai · logique de contacts", radio: "Série = ET, parallèle = OU : antenne et secteur en série, le bouton test en parallèle, et le voyant dit si le banc est prêt." },
  escalier: { title: "L'aiguille lumineuse", client: "Ta radio · façade", radio: "Trois LED en série éclairent l'aiguille du cadran : une seule résistance pour les trois." },
  "sch-deux-mains": { title: "La sécurité du banc", client: "Radio-club · banc d'essai", radio: "Le banc haute tension ne s'allume qu'avec deux boutons appuyés : un ET de contacts." },
  "sch-sonnette": { title: "L'appel de l'atelier", client: "Radio-club · installation", radio: "Un voyant qui s'allume depuis deux postes : un OU de contacts." },
  "deux-commandes": { title: "Antenne et prêt", client: "Ta radio · façade", radio: "Deux voyants, deux commandes : « Antenne » et « Prêt », indépendants." },
  "moteur-temoin": { title: "Le moteur du cadran", client: "Ta radio · façade", radio: "Un petit moteur fait tourner l'aiguille du cadran, avec son témoin de fonctionnement." },
  "marche-arret": { title: "Écoute ou veille", client: "Ta radio · façade", radio: "Un inverseur choisit : la radio fonctionne, ou elle est en veille avec un voyant rouge." },
  "va-et-vient": { title: "Le va-et-vient du local", client: "Radio-club · installation", radio: "Le grand classique de l'électricien : une lampe commandée depuis les deux portes du local." },
  "couloir-temoin": { title: "Va-et-vient avec témoin", client: "Radio-club · installation", radio: "Le va-et-vient du local, plus un témoin de présence secteur toujours allumé." },
  "feu-bicolore": { title: "Le voyant d'antenne", client: "Ta radio · façade", radio: "En service, un voyant rouge ou vert selon l'antenne choisie : un interrupteur et un inverseur." },
  "presse-pret": { title: "Le banc prêt et marche", client: "Radio-club · banc d'essai", radio: "Un voyant « sous tension » permanent et un voyant « marche » à deux boutons." },
  "trois-postes": { title: "Trois postes d'écoute", client: "Épreuve du module · Façade", radio: "Trois voyants indépendants sur une alimentation au budget limité." },
  "led-24v": { title: "Le voyant du banc 24 V", client: "Radio-club · banc d'essai", radio: "Sur 24 V, une seule résistance chaufferait : il faut répartir la puissance." },
  // v4.4 · épreuves de module et missions qui prolongent la radio
  "niveau-ligne": { title: "L'atténuateur d'entrée", client: "Épreuve du module · Signal AM", radio: "L'entrée de la radio veut un niveau précis en décibels : un diviseur calculé, mesuré à l'oscilloscope." },
  "rl-tau": { title: "Le temps de réponse de la bobine", client: "Épreuve du module · Bobine d'antenne", radio: "La bobine de l'antenne freine le courant : règle sa constante de temps, mesurée à l'oscilloscope." },
  "passe-bande": { title: "Le passe-bande RLC", client: "Ta radio · filtres", radio: "Un RLC série ne laisse passer qu'une bande autour de sa résonance : le principe même de l'accord." },
  rejecteur: { title: "Le piège à sifflement", client: "Épreuve du module · Accord et filtres", radio: "Un LC série vers la masse avale une seule fréquence : le piège qui chasse un sifflement de la radio." },
  selectivite: { title: "Une seule station à la fois", client: "Épreuve du module · Récepteur", radio: "Ton circuit d'accord reçoit l'antenne : la résistance d'antenne règle la finesse du pic. Une station, pas deux." },
  // v4.5 · sections équilibrées
  "seuil-logique": { title: "Le seuil du voyant d'émission", client: "Ta radio · façade", radio: "Une entrée logique lit « 1 » au-dessus d'un seuil : un diviseur place le signal du bon côté." },
  derivateur: { title: "Le détecteur de fronts", client: "Radio-club · banc d'essai", radio: "Un CR qui ne garde que les fronts : chaque top d'horloge devient une impulsion brève." },
  integrateur: { title: "Le moyenneur", client: "Ta radio · audio", radio: "Un RC très lent qui ne garde que la moyenne des créneaux : un intégrateur, cousin du filtre du détecteur." },
  "retard-logique": { title: "Le retard de mise en route", client: "Ta radio · alimentation", radio: "Le module audio démarre après l'alimentation : un RC retarde le passage du seuil." },
  "rl-passe-bas": { title: "Le filtre à bobine", client: "Ta radio · alimentation", radio: "Une bobine en série laisse passer le continu et freine les parasites : un passe-bas RL." },
  "restauration-continu": { title: "Recentrer le signal", client: "Ta radio · entrée", radio: "Un condensateur et une diode remontent un signal alternatif au-dessus de zéro : la restauration du continu." },
  doubleur: { title: "Le doubleur de tension", client: "Radio-club · banc d'essai", radio: "Deux diodes et deux condensateurs tirent du transformateur près du double de sa crête." },
  "anti-ronflement": { title: "Le petit haut-parleur qui sature", client: "Ta radio · audio", radio: "Le petit haut-parleur ne rend pas les graves : un passe-haut les écarte avant l'ampli et épargne la pile." },
  "passe-bande-rc": { title: "Le mode « météo marine »", client: "Ta radio · audio", radio: "Un passe-haut puis un passe-bas RC : ne garder que la voix pour écouter le bulletin dans le bruit." },
  "cable-accord": { title: "Le cadran à étalonner", client: "Ta radio · accord", radio: "Le cadran a sa propre capacité cachée : compte-la, et un condensateur d'étalonnage remet la graduation juste." },
  "reglage-volume": { title: "Le réglage de volume", client: "Ta radio · préampli", radio: "Le bouton de volume de ta radio : un potentiomètre en diviseur, borné pour ne pas saturer le préampli." },
  "capteur-lumiere": { title: "La radio qui s'allume à la nuit", client: "Ta radio · façade", radio: "Une photorésistance en diviseur donne un niveau logique franc : HAUT dans le noir, BAS à la lumière." },
  "relais-moteur": { title: "Le relais du moteur d'antenne", client: "Radio-club · antenne", radio: "Le petit interrupteur du pupitre commande un relais, le relais commande le moteur. La diode de roue libre protège tout." },
  "secours-schottky": { title: "La protection qui ne coûte rien", client: "Ta radio · alimentation", radio: "Une diode série protège contre l'inversion ; une Schottky le fait sans manger la tension du module." },
  "ecoute-casque": { title: "Écouter au casque", client: "Ta radio · écoute", radio: "L'écouteur est la charge du détecteur : haute impédance, il laisse le son passer ; 32 Ω, il l'écrase." },
  "alarme-chaud": { title: "Le relais thermique", client: "Radio-club · émetteur", radio: "Une CTN, un relais, un buzzer : l'émetteur qui chauffe trop se signale tout seul." },
  "fusible-protection": { title: "Le fusible du module", client: "Ta radio · alimentation", radio: "Un fusible bien calibré tient en marche et fond au premier court-circuit. Côté +, toujours." },
  "marquages-filtre": { title: "Le filtre du kit muet", client: "Ta radio · kit", radio: "Les composants du filtre ne sont repérés que par leurs anneaux et leurs codes : lis-les, puis câble." },
  // Certification
  "radio-complete": { title: "Assemble ta radio AM", client: "Certification · Fondements", radio: "Tous les modules réunis : accord, détecteur, voyant. La radio doit capter la bonne station : c'est ta certification." },
};

/** Les montages de l'établi 3D du niveau 1. */
export const MONTAGES_RADIO: Record<string, FilRouge> = {
  "mesure-pile": { title: "Contrôler la pile de la radio", client: "Radio-club · contrôle", radio: "Première règle de l'atelier : on mesure la source avant de monter quoi que ce soit." },
  ohmmetre: { title: "Trier les résistances du kit", client: "Radio-club · contrôle", radio: "Le kit de la radio est en vrac : l'ohmmètre identifie chaque résistance." },
  courant: { title: "Mesurer le courant d'un voyant", client: "Radio-club · contrôle", radio: "L'ampèremètre en série : tu vérifieras ainsi la consommation de chaque module." },
  "premiere-led": { title: "Le premier voyant sur la plaque", client: "Ta radio · alimentation", radio: "Ta première LED sur la plaque d'essai : la base de tous les voyants de la radio." },
  "rails-bas": { title: "Alimenter toute la plaque", client: "Ta radio · alimentation", radio: "La radio occupera toute la plaque : les rails du bas doivent être alimentés aussi." },
  mailles: { title: "Les tensions de la façade", client: "Radio-club · contrôle", radio: "Loi des mailles sur un circuit de voyants : les tensions s'additionnent jusqu'à la pile." },
  "deux-serie": { title: "Deux LED, une résistance", client: "Ta radio · façade", radio: "Deux voyants en série partagent leur courant : un seul calcul pour les deux." },
  parallele: { title: "Deux voyants en parallèle", client: "Ta radio · façade", radio: "Chaque voyant de la façade a sa branche et sa résistance." },
  diviseur: { title: "Le diviseur du préampli", client: "Ta radio · préampli", radio: "Sur la plaque, le pont qui fournit la tension réduite du préampli." },
  noeuds: { title: "Les courants de l'alimentation", client: "Radio-club · contrôle", radio: "Loi des nœuds : le courant de la pile se partage entre les modules." },
  "gbf-oscillo": { title: "Premier signal à l'oscilloscope", client: "Radio-club · banc d'essai", radio: "Le générateur remplace l'antenne : tu apprends à voir un signal, comme la porteuse plus tard." },
  "led-clignote": { title: "Le voyant d'émission", client: "Ta radio · façade", radio: "Une LED qui suit un signal lent : tu vois l'alternance à l'œil et à l'oscilloscope." },
  "condo-remanence": { title: "L'extinction en douceur", client: "Ta radio · façade", radio: "Un condensateur garde le voyant allumé un instant après l'arrêt." },
  "rc-oscillo": { title: "Voir la charge RC", client: "Radio-club · banc d'essai", radio: "La constante de temps du détecteur, mesurée à l'oscilloscope." },
  "redresseur-oscillo": { title: "Redresser et lisser", client: "Ta radio · alimentation secteur", radio: "L'alimentation secteur de la radio : redressement et condensateur de lissage." },
  "passe-bas-oscillo": { title: "Adoucir des créneaux", client: "Ta radio · audio", radio: "Le passe-bas après le détecteur, observé à l'oscilloscope." },
  "voyant-radio": { title: "Le voyant de ta radio", client: "Ta radio · façade", radio: "Le voyant de marche monté pour de vrai, au courant juste pour ménager la pile." },
  "led-verte": { title: "Le voyant vert « accord »", client: "Ta radio · façade", radio: "Un voyant vert à 10 mA, avec des résistances sans étiquette : lis les anneaux, puis prouve le courant." },
  "led-bleue": { title: "L'éclairage du cadran", client: "Ta radio · façade", radio: "Une LED bleue bien vive derrière le cadran : aucune valeur du bac ne tombe juste, associe-les." },
  "bobine-oscillo": { title: "La bobine freine le courant", client: "Ta radio · bobine d'antenne", radio: "Première bobine sur l'établi : le courant monte en douceur, τ = L / R à l'oscilloscope." },
  "accord-etabli": { title: "Accorder la radio sur l'établi", client: "Ta radio · accord", radio: "Bobine, condensateur et résistance d'antenne sur la plaque : une station sort, l'autre s'efface." },
  "trois-led": { title: "L'indicateur de signal", client: "Ta radio · façade", radio: "Trois voyants rouge, jaune, vert pour indiquer la force du signal." },
  "blanches-serie": { title: "Deux LED blanches sur 9 V", client: "Ta radio · façade", radio: "L'éclairage du cadran en série sur la pile : le calcul doit être juste." },
  "led-inversee": { title: "Dépannage : le voyant muet", client: "Ta radio · dépannage", radio: "Un voyant de la radio reste éteint : trouve pourquoi." },
  "code-couleur": { title: "Lire le code couleur", client: "Ta radio · kit", radio: "Les sachets du kit ont perdu leurs étiquettes : seul le code couleur dit la valeur." },
  panne: { title: "Dépannage : une LED reste éteinte", client: "Épreuve du module · Sonde ×10, contrôle", radio: "Une radio qui ne marche pas du premier coup, c'est normal : méthode de recherche de panne." },
  // v4.5 · sections équilibrées
  "attenuateur-oscillo": { title: "Atténuer avant l'entrée", client: "Ta radio · entrée", radio: "Le générateur sort trop fort pour l'entrée de la radio : un diviseur par cinq, vérifié à l'oscilloscope." },
  "derivateur-oscillo": { title: "Les fronts à l'oscilloscope", client: "Radio-club · banc d'essai", radio: "Un CR rapide transforme des créneaux en pointes : choisis R et C dans le bac pour la bonne constante de temps." },
  "bobine-continu": { title: "La bobine en continu", client: "Ta radio · bobine d'antenne", radio: "En continu, une bobine n'est qu'un fil résistant : mesure-la, puis fais passer le courant d'un voyant." },
  "bobine-filtre": { title: "La bobine qui lisse", client: "Ta radio · alimentation", radio: "Une bobine en série et un condensateur arrêtent l'ondulation rapide : il ne reste que le continu." },
  "zener-etabli": { title: "La tension de référence", client: "Ta radio · alimentation", radio: "Une zener garde 5 V quoi que fasse la pile : trouve la bonne dans le bac, et la bonne résistance." },
  "ecreteur-etabli": { title: "Protéger l'entrée", client: "Ta radio · entrée", radio: "Deux diodes tête-bêche coupent tout ce qui dépasse 0,6 V : l'entrée de la radio ne craint plus rien." },
  "passe-haut-oscillo": { title: "Bloquer le continu", client: "Ta radio · audio", radio: "Un condensateur de liaison ne laisse passer que l'alternatif : le signal repart centré sur zéro." },
  "coude-3db": { title: "Trouver le coude à −3 dB", client: "Ta radio · filtres", radio: "Règle le filtre pour que le signal tombe juste à 70 % : la fréquence de coupure, mesurée pour de vrai." },
  "detecteur-etabli": { title: "Le détecteur AM sur la plaque", client: "Ta radio · détecteur", radio: "Diode, condensateur et résistance : la porteuse s'efface, le son reste. Le cœur de ta radio, monté pour de vrai." },
  "ctn-etabli": { title: "Le thermomètre de l'émetteur", client: "Radio-club · émetteur", radio: "Une CTN en diviseur : la tension monte quand l'émetteur chauffe. Chauffe-la pour voir." },
  "ldr-etabli": { title: "Le capteur de lumière", client: "Ta radio · façade", radio: "Une photorésistance donne un HAUT dans le noir, un BAS à la lumière : cache-la sous ta main." },
  "pot-etabli": { title: "Le variateur du voyant", client: "Ta radio · façade", radio: "Un potentiomètre règle le voyant ; une résistance de butée le protège même axe à fond." },
  "fusible-etabli": { title: "Protéger l'alarme", client: "Radio-club · local", radio: "Le buzzer et le voyant de l'alarme derrière un fusible bien calibré." },
  "relais-etabli": { title: "Le relais du moteur d'antenne", client: "Radio-club · antenne", radio: "La bobine d'un côté, le contact de l'autre : la pile fait coller le relais, le relais fait sonner la sirène du mât. La diode de roue libre veille." },
  "alarme-chaud-etabli": { title: "L'alarme de surchauffe", client: "Radio-club · émetteur", radio: "La CTN chauffe, la bobine reçoit assez de tension, le relais colle et l'alarme hurle. Sans un seul transistor." },
  "resistance-court": { title: "Contrôle avant mise sous tension", client: "Ta radio · dépannage", radio: "Avant d'alimenter la radio terminée, on cherche les courts-circuits à l'ohmmètre." },
};

/**
 * v4.5 : épreuves retirées du niveau 1 pour équilibrer les sections (doublons, ou fondues dans d'autres).
 * Elles ne sont plus proposées ; leur contenu est repris ailleurs.
 */
export const RETIRES = {
  missions: ["ventilo", "mesure-courant", "sch-deux-voyants", "capteur-lumiere", "cabane", "temoin", "sch-reference", "resistance-puissance", "piles-serie", "piles-parallele", "anti-inversion", "usb", "escalier", "sch-deux-mains", "sch-sonnette", "deux-commandes", "moteur-temoin", "marche-arret", "feu-bicolore", "presse-pret", "led-24v"],
  montages: ["rails-bas", "deux-serie", "blanches-serie", "parallele", "premiere-led", "trois-led"],
  /** Fondus dans « La loi d'Ohm dans tous les sens ». */
  defis: ["courant", "resistance", "tension", "puissance"],
};
