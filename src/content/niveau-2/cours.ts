/**
 * Cours du niveau 2 · Sécurité et matériel.
 * Sources : INRS (effets du courant, risque électrique), norme NF C 18-510 (opérations et habilitation),
 * norme NF C 15-100 (installations basse tension, guides Legrand et Nexans pour les sections et calibres).
 * Les valeurs sont celles qu'on retient en formation ; la norme fait foi pour un chantier réel.
 */
import type { Fiche, QuizQuestion } from "../niveau-1/cours";
import { QUIZ_2_POOL } from "../quiz/plus";

export const CHAPITRES_2 = [
  "Le courant et le corps humain",
  "Domaines de tension et habilitation",
  "Consigner et vérifier l'absence de tension",
  "Protéger les circuits et les personnes",
  "Câbles et chute de tension",
  "La terre et le schéma TT",
];

export const FICHES_2: Fiche[] = [
  // ——— 1. Le courant et le corps humain ———
  {
    chapitre: 1,
    title: "C'est le courant qui blesse",
    minutes: 3,
    goal: "Comprendre pourquoi une tension « ordinaire » peut tuer.",
    blocs: [
      { kind: "p", text: "Quand on touche une pièce sous tension, le corps devient une **résistance** dans le circuit. La tension pousse un courant à travers lui, et c'est **ce courant** qui contracte les muscles, bloque la respiration ou désorganise le cœur." },
      { kind: "formule", text: "I = U / R corps", legende: "la loi d'Ohm s'applique aussi au corps humain" },
      {
        kind: "liste",
        items: [
          "La résistance du corps n'est pas fixe : **plusieurs milliers d'ohms** peau sèche, **autour de 1 000 Ω** peau mouillée ou grande surface de contact.",
          "Plus la tension est élevée, plus la peau « claque » et plus la résistance baisse : le danger augmente plus vite que la tension.",
          "Le trajet compte : main-main ou main-pieds traverse la cage thoracique, donc le cœur.",
          "La **durée** compte autant que l'intensité : quelques centaines de millisecondes peuvent suffire.",
        ],
      },
      { kind: "exemple", title: "Contact franc avec le 230 V, mains mouillées", steps: ["R corps ≈ 1 000 Ω", "I = 230 / 1 000 = 0,23 A", "**230 mA** : bien au-delà du seuil de fibrillation cardiaque"] },
      { kind: "attention", text: "Un appareil débranché n'est pas forcément sans danger : un **condensateur** peut rester chargé plusieurs minutes (alimentations, variateurs, micro-ondes)." },
    ],
    retenir: ["I = U / R corps ; R corps ≈ 1 000 Ω dans les cas défavorables.", "Intensité, trajet et durée font la gravité."],
  },
  {
    chapitre: 1,
    title: "Les seuils du courant alternatif",
    minutes: 3,
    goal: "Connaître ce que provoque chaque intensité, du picotement à l'arrêt cardiaque.",
    blocs: [
      { kind: "p", text: "Pour un courant alternatif de 50 Hz traversant le corps, l'INRS retient ces seuils :" },
      {
        kind: "liste",
        items: [
          "**0,5 mA** : perception cutanée, un picotement.",
          "**5 mA** : secousse électrique. Le danger commence ici.",
          "**10 mA** : contraction des muscles, **impossible de lâcher** la pièce.",
          "**25 mA** : tétanisation des muscles respiratoires, asphyxie au-delà de 3 minutes.",
          "**40 mA pendant 5 s** ou **50 mA pendant 1 s** : fibrillation ventriculaire, le cœur ne pompe plus.",
          "**2 A** : inhibition des centres nerveux.",
        ],
      },
      { kind: "p", text: "À cela s'ajoutent les **brûlures** : internes le long du trajet du courant, et externes par **arc électrique** (projection de métal en fusion, rayonnement UV)." },
      { kind: "attention", text: "C'est pour rester sous le seuil de non-lâcher et de tétanisation que les dispositifs différentiels qui protègent les personnes sont réglés à **30 mA**." },
    ],
    retenir: ["0,5 mA on sent, 10 mA on ne lâche plus, 25 mA on étouffe, 40 à 50 mA le cœur fibrille.", "30 mA : le réglage des différentiels « protection des personnes »."],
  },
  {
    chapitre: 1,
    title: "Contact direct, contact indirect",
    minutes: 3,
    goal: "Distinguer les deux façons de s'électriser et la tension limite de sécurité.",
    blocs: [
      {
        kind: "liste",
        items: [
          "**Contact direct** : on touche une **partie active** (normalement sous tension) : un fil dénudé, une borne, un conducteur d'une prise ouverte.",
          "**Contact indirect** : on touche une **masse** (la carcasse métallique d'un appareil) mise accidentellement sous tension par un **défaut d'isolement**.",
        ],
      },
      { kind: "p", text: "Contre le contact direct : isolation, enveloppes, éloignement, et le différentiel 30 mA en complément. Contre le contact indirect : la **mise à la terre** des masses associée à un **dispositif différentiel** qui coupe vite." },
      { kind: "formule", text: "UL = 50 V en local sec · 25 V en local mouillé", legende: "tension limite conventionnelle de contact, en alternatif (120 V et 60 V en continu)" },
      { kind: "p", text: "Une tension de contact qui reste sous **UL** est jugée supportable sans limite de durée. Au-dessus, la protection doit couper d'autant plus vite que la tension est élevée." },
    ],
    retenir: ["Direct : partie active. Indirect : masse en défaut.", "UL = 50 V au sec, 25 V au mouillé (alternatif)."],
  },

  // ——— 2. Domaines de tension et habilitation ———
  {
    chapitre: 2,
    title: "Les domaines de tension",
    minutes: 3,
    goal: "Classer une installation dans le bon domaine de tension.",
    blocs: [
      { kind: "p", text: "La réglementation range les tensions en domaines. Les règles de travail, les habilitations et les équipements de protection en dépendent." },
      {
        kind: "liste",
        items: [
          "**TBT**, très basse tension : jusqu'à **50 V** alternatif ou **120 V** continu.",
          "**BT**, basse tension : de 50 à **1 000 V** alternatif, de 120 à **1 500 V** continu.",
          "**HTA** : de 1 000 V à **50 000 V** alternatif (de 1 500 à 75 000 V continu).",
          "**HTB** : au-delà de 50 000 V alternatif (75 000 V continu).",
        ],
      },
      { kind: "exemple", title: "Où se situent les installations courantes ?", steps: ["Une pile de 9 V ou une alimentation 24 V : **TBT**", "Le 230 V d'une maison ou le 400 V triphasé d'un atelier : **BT**", "La batterie d'une voiture électrique, autour de 400 V continu : **BT**", "Une ligne de distribution de 20 000 V : **HTA**"] },
      { kind: "attention", text: "Les anciens textes coupaient la BT en BTA et BTB. La norme NF C 18-510 parle aujourd'hui simplement de **BT**." },
    ],
    retenir: ["TBT ≤ 50 V ~ ; BT ≤ 1 000 V ~ ; HTA ≤ 50 kV ~ ; HTB au-delà.", "Le 230/400 V est de la BT."],
  },
  {
    chapitre: 2,
    title: "L'habilitation électrique",
    minutes: 4,
    goal: "Lire un symbole d'habilitation et savoir ce qu'il autorise.",
    blocs: [
      { kind: "p", text: "En entreprise, toute personne qui travaille sur ou près d'une installation électrique doit être **habilitée** par son employeur, après une formation (Code du travail et norme NF C 18-510). L'habilitation reconnaît une capacité à travailler en sécurité, pas un diplôme." },
      {
        kind: "liste",
        items: [
          "1ʳᵉ lettre, le domaine : **B** pour la TBT et la BT, **H** pour la HTA et la HTB.",
          "**0** : non-électricien, travaux non électriques dans un environnement électrique (B0, H0).",
          "**1** : exécutant de travaux électriques ; **2** : chargé de travaux (B1, B2).",
          "**V** : travaux au voisinage des pièces nues sous tension (B1V, B2V).",
          "**C** : chargé de consignation (BC). **R** : intervention générale de dépannage (BR). **S** : intervention élémentaire, comme remplacer une prise ou un fusible (BS).",
          "**E** : opérations spécifiques : essai, mesurage, vérification, manœuvre (BE Mesurage, BE Manœuvre…).",
        ],
      },
      { kind: "exemple", title: "Qui fait quoi ?", steps: ["Un peintre dans un local technique : **B0**", "Un électricien qui consigne un départ avant les travaux : **BC**", "Un technicien de maintenance qui dépanne et mesure : **BR**", "Un agent qui réarme un disjoncteur : **BE Manœuvre**"] },
      { kind: "attention", text: "Chez soi, un particulier n'a pas d'habilitation à présenter, mais le risque est le même : applique les mêmes gestes (couper, condamner, vérifier l'absence de tension)." },
    ],
    retenir: ["B = BT et TBT, H = haute tension.", "0 non-électricien, 1 exécutant, 2 chargé de travaux, C consignation, R dépannage, S élémentaire, E opérations spécifiques, V voisinage."],
  },
  {
    chapitre: 2,
    title: "Équipements de protection et outillage",
    minutes: 3,
    goal: "Choisir et vérifier son équipement avant d'intervenir.",
    blocs: [
      {
        kind: "liste",
        items: [
          "**Gants isolants** : classe **00** jusqu'à 500 V, classe **0** jusqu'à 1 000 V. On les gonfle avant chaque usage pour repérer un trou.",
          "**Écran facial** anti-UV : contre l'arc électrique, lors d'une VAT ou d'une manœuvre.",
          "**Vêtements** couvrants, sans pièce métallique, non propagateurs de la flamme. Pas de bijou, pas de montre.",
          "**Outils isolés 1 000 V**, marqués du double triangle.",
          "**VAT** conforme à la norme NF EN 61243-3, et **cadenas de consignation** personnels.",
        ],
      },
      { kind: "attention", text: "Un multimètre n'est **pas** un vérificateur d'absence de tension : un mauvais calibre ou une pile vide afficheront 0 V sur un circuit sous tension." },
    ],
    retenir: ["Gants classe 0 pour 1 000 V, vérifiés par gonflage.", "Écran facial pour la VAT, outils isolés 1 000 V.", "VAT ≠ multimètre."],
  },

  // ——— 3. Consigner et vérifier l'absence de tension ———
  {
    chapitre: 3,
    title: "Les cinq étapes de la consignation",
    minutes: 4,
    goal: "Mettre un circuit en sécurité avant de travailler dessus.",
    blocs: [
      { kind: "p", text: "Consigner, c'est mettre un ouvrage **hors tension** et faire en sorte qu'il **le reste** pendant toute l'intervention. La norme NF C 18-510 impose cet ordre :" },
      {
        kind: "liste",
        items: [
          "**1. Séparer** : ouvrir l'organe de séparation (disjoncteur ou sectionneur apte au sectionnement) de toutes les sources.",
          "**2. Condamner** : bloquer cet organe en position ouverte, avec un **cadenas personnel** et une **pancarte** « Ne pas manœuvrer ».",
          "**3. Identifier** : sur le lieu de travail, s'assurer que l'ouvrage devant soi est bien celui qui a été séparé.",
          "**4. Vérifier l'absence de tension (VAT)** sur tous les conducteurs, au plus près du lieu de travail.",
          "**5. Mettre à la terre et en court-circuit (MALT-CC)** : en BT, obligatoire s'il y a un risque de tension induite, de réalimentation ou de charge résiduelle.",
        ],
      },
      { kind: "p", text: "Pour remettre en service (**déconsigner**), on fait l'inverse : retirer la MALT-CC, ranger les outils et faire sortir tout le monde, retirer le cadenas, puis refermer." },
      { kind: "attention", text: "Tant que la VAT n'a pas été faite, l'ouvrage est considéré comme **sous tension**." },
    ],
    retenir: ["Séparer, condamner, identifier, VAT, MALT-CC.", "Sans VAT, c'est sous tension."],
  },
  {
    chapitre: 3,
    title: "La VAT pas à pas",
    minutes: 3,
    goal: "Faire une vérification d'absence de tension qui prouve vraiment quelque chose.",
    blocs: [
      { kind: "p", text: "La VAT se fait avec un **vérificateur d'absence de tension**, gants et écran facial portés. Elle a trois temps :" },
      {
        kind: "exemple",
        title: "En monophasé",
        steps: [
          "**Avant** : tester le VAT sur une **source connue** sous tension (ou son dispositif de test intégré). Il doit indiquer la présence de tension.",
          "**Mesurer** entre **phase et neutre**, **phase et terre (PE)**, puis **neutre et terre**.",
          "**Après** : retester le VAT sur la source connue, pour prouver qu'il n'est pas tombé en panne pendant les mesures.",
        ],
      },
      { kind: "p", text: "En triphasé, on vérifie **entre toutes les phases**, puis entre chaque phase et le neutre, et entre chaque conducteur et la terre." },
      { kind: "attention", text: "Un VAT qui n'a pas été testé avant et après ne prouve rien : un appareil en panne affiche « pas de tension » partout." },
    ],
    retenir: ["Tester le VAT, mesurer tous les couples de conducteurs, retester le VAT.", "Ph-N, Ph-PE, N-PE en monophasé."],
  },
  {
    chapitre: 3,
    title: "Pourquoi l'étiquette ne suffit pas",
    minutes: 2,
    goal: "Comprendre le rôle de l'identification et de la VAT.",
    blocs: [
      { kind: "p", text: "Les repères d'un tableau sont souvent faux : circuits modifiés, étiquettes échangées, deux disjoncteurs pour une même pièce. Couper le disjoncteur « Prises salon » ne garantit pas que la prise du salon est hors tension." },
      {
        kind: "liste",
        items: [
          "Une installation peut avoir **plusieurs sources** : panneaux solaires, onduleur, groupe électrogène, circuit de secours.",
          "Un neutre peut être **partagé** entre deux circuits, ou mal raccordé.",
          "Un condensateur peut garder une **charge** après la coupure.",
        ],
      },
      { kind: "exemple", title: "La bonne réaction", steps: ["La VAT montre 230 V entre phase et neutre après la coupure", "Ne pas toucher : refermer le boîtier", "Chercher le bon départ, le séparer et le condamner, puis **refaire la VAT**"] },
    ],
    retenir: ["Le tableau peut mentir, la VAT non (si elle est bien faite).", "Tension présente : on cherche la bonne source et on recommence."],
  },

  // ——— 4. Protéger les circuits et les personnes ———
  {
    chapitre: 4,
    title: "Surcharge et court-circuit",
    minutes: 3,
    goal: "Distinguer les deux défauts dont on protège les câbles.",
    blocs: [
      {
        kind: "liste",
        items: [
          "**Surcharge** : un courant **un peu trop fort, longtemps**. Trop d'appareils sur une multiprise : le câble chauffe lentement, l'isolant vieillit et peut prendre feu.",
          "**Court-circuit** : la phase touche le neutre presque sans résistance. Le courant devient **énorme**, en quelques millisecondes : arc, fusion du métal.",
        ],
      },
      { kind: "p", text: "Le **fusible** protège contre les deux : un fil calibré fond et ouvre le circuit. Il se remplace par un fusible **du même calibre**, jamais plus gros." },
      { kind: "attention", text: "Remplacer un fusible de 10 A par un de 20 A, c'est laisser le câble chauffer sans protection : c'est le câble qu'on protège, pas l'appareil." },
    ],
    retenir: ["Surcharge : un peu trop, longtemps. Court-circuit : énorme, instantané.", "Un fusible se remplace par le même calibre."],
  },
  {
    chapitre: 4,
    title: "Le disjoncteur",
    minutes: 4,
    goal: "Comprendre les deux déclencheurs, les courbes, et choisir un calibre.",
    blocs: [
      {
        kind: "liste",
        items: [
          "Déclencheur **thermique** (un bilame qui se tord en chauffant) : il coupe une **surcharge**, d'autant plus vite qu'elle est forte.",
          "Déclencheur **magnétique** (une bobine) : il coupe un **court-circuit** instantanément.",
          "Courbe **B** : magnétique entre 3 et 5 × In (grandes longueurs de câble). Courbe **C** : entre 5 et 10 × In (usage courant). Courbe **D** : entre 10 et 20 × In (moteurs, transformateurs).",
        ],
      },
      { kind: "formule", text: "Ib ≤ In ≤ Iz", legende: "courant d'emploi du circuit ≤ calibre du disjoncteur ≤ courant admissible du câble" },
      { kind: "exemple", title: "Un radiateur de 2 000 W en 230 V", steps: ["Ib = P / U = 2 000 / 230 ≈ 8,7 A", "Un disjoncteur 16 A ne saute pas en service (8,7 ≤ 16)", "Il doit protéger un câble qui supporte au moins 16 A : **1,5 mm²** minimum"] },
      { kind: "attention", text: "Le calibre se choisit d'abord pour **protéger le câble**. Augmenter le calibre parce que « ça saute », c'est retirer la protection." },
    ],
    retenir: ["Thermique = surcharge, magnétique = court-circuit.", "Ib ≤ In ≤ Iz.", "Ib = P / U."],
  },
  {
    chapitre: 4,
    title: "Le dispositif différentiel",
    minutes: 4,
    goal: "Savoir ce que protège un différentiel, et ce qu'il ne protège pas.",
    blocs: [
      { kind: "p", text: "Le différentiel compare le courant qui part par la phase et celui qui revient par le neutre. S'ils diffèrent de plus de **IΔn**, c'est qu'une partie du courant fuit ailleurs (par la terre, ou par une personne) : il coupe." },
      {
        kind: "liste",
        items: [
          "**30 mA** : haute sensibilité, **protection des personnes**. Obligatoire sur tous les circuits d'un logement (NF C 15-100).",
          "**300 mA** ou **500 mA** : protection contre l'incendie ; c'est souvent le réglage du disjoncteur de branchement.",
          "**Type AC** : courants de fuite alternatifs. **Type A** : détecte aussi les fuites des appareils électroniques ; imposé notamment pour les plaques de cuisson et le lave-linge.",
          "Bouton **Test** : à presser régulièrement, le différentiel doit déclencher.",
        ],
      },
      { kind: "attention", text: "Si on touche **la phase et le neutre** en même temps sans toucher la terre, le courant aller égale le courant retour : le différentiel **ne voit rien**. Il ne remplace pas la consignation." },
    ],
    retenir: ["Différentiel = compare aller et retour.", "30 mA pour les personnes, 300/500 mA contre l'incendie.", "Il ne protège pas d'un contact phase-neutre."],
  },

  // ——— 5. Câbles et chute de tension ———
  {
    chapitre: 5,
    title: "Couleurs et types de conducteurs",
    minutes: 3,
    goal: "Reconnaître un conducteur à sa couleur et choisir le bon type de fil.",
    blocs: [
      {
        kind: "liste",
        items: [
          "**Vert et jaune** : conducteur de protection (PE), la terre. Cette couleur lui est **réservée**.",
          "**Bleu clair** : neutre.",
          "**Phase** : toute autre couleur, de préférence **rouge, marron ou noir**.",
        ],
      },
      {
        kind: "liste",
        items: [
          "Fil **rigide** (H07V-U ou R) : dans les gaines encastrées, se serre directement dans les bornes.",
          "Fil **souple** (H07V-K) : pour les liaisons qui bougent et le câblage de tableau, avec un embout de câblage.",
          "**Câble** (R2V, par exemple) : plusieurs conducteurs sous une gaine, pour les passages apparents ou enterrés.",
        ],
      },
      { kind: "attention", text: "Ne jamais utiliser un fil vert et jaune comme phase ou neutre, même « pour dépanner » : le suivant croira toucher la terre." },
    ],
    retenir: ["Vert-jaune = terre, bleu = neutre, rouge/marron/noir = phase.", "Rigide dans les gaines, souple avec embout."],
  },
  {
    chapitre: 5,
    title: "Section et calibre : le tableau à connaître",
    minutes: 4,
    goal: "Associer chaque circuit d'un logement à sa section et à son disjoncteur.",
    blocs: [
      { kind: "p", text: "La norme NF C 15-100 fixe, pour chaque type de circuit, une section minimale et un calibre **maximal** de disjoncteur :" },
      {
        kind: "liste",
        items: [
          "**1,5 mm² → 16 A** : éclairage (8 points maximum), prises (8 maximum), volets roulants.",
          "**2,5 mm² → 20 A** : prises (12 maximum), prises de cuisine, circuits spécialisés (lave-linge, lave-vaisselle, four, chauffe-eau, appareils jusqu'à 4,5 kW).",
          "**6 mm² → 32 A** : plaques de cuisson ou cuisinière.",
          "**10 mm² → 40 A** : par exemple une borne de recharge de voiture.",
        ],
      },
      { kind: "p", text: "Pour un circuit, on part du **besoin** (Ib), on prend la **section** imposée ou suffisante, puis un **calibre** entre les deux : Ib ≤ In ≤ calibre maximal de la section." },
      { kind: "attention", text: "Un circuit spécialisé (four, chauffe-eau…) demande **2,5 mm²** même si le calcul semble permettre 1,5 mm² : la norme impose la section." },
    ],
    retenir: ["1,5 mm² → 16 A ; 2,5 mm² → 20 A ; 6 mm² → 32 A ; 10 mm² → 40 A.", "Circuits spécialisés : 2,5 mm² minimum."],
  },
  {
    chapitre: 5,
    title: "La chute de tension",
    minutes: 4,
    goal: "Vérifier qu'un câble long n'affaiblit pas trop la tension.",
    blocs: [
      { kind: "p", text: "Un câble a une petite résistance. Sur une grande longueur, elle « mange » une partie de la tension : la lampe éclaire moins, le moteur peine et chauffe." },
      { kind: "formule", text: "ΔU = 2 × ρ × L × I / S", legende: "monophasé : aller et retour, d'où le 2 · ρ cuivre ≈ 0,0225 Ω·mm²/m · L en m · S en mm²" },
      { kind: "p", text: "On l'exprime en pourcentage de 230 V. La norme fixe le maximum à **3 %** pour l'éclairage et **5 %** pour les autres usages." },
      { kind: "exemple", title: "Radiateur 2 000 W au bout de 40 m de 1,5 mm²", steps: ["I = 2 000 / 230 ≈ 8,7 A", "ΔU = 2 × 0,0225 × 40 × 8,7 / 1,5 ≈ 10,4 V", "10,4 / 230 ≈ **4,5 %** : sous 5 %, ça passe tout juste", "À 50 m, on dépasserait 5 % : passer en 2,5 mm²"] },
    ],
    retenir: ["ΔU = 2ρLI/S, ρ = 0,0225.", "3 % éclairage, 5 % autres usages.", "Câble long : augmenter la section."],
  },

  // ——— 6. La terre et le schéma TT ———
  {
    chapitre: 6,
    title: "Prise de terre et liaisons équipotentielles",
    minutes: 3,
    goal: "Suivre le chemin de la terre, du piquet jusqu'aux appareils.",
    blocs: [
      {
        kind: "liste",
        items: [
          "**Prise de terre** : un piquet ou une boucle en fond de fouille, enterré sous le bâtiment.",
          "**Conducteur de terre** jusqu'à la **barrette de mesure**, puis la **borne principale de terre**.",
          "**Conducteurs de protection (PE)**, vert et jaune, jusqu'à chaque prise et chaque appareil métallique.",
          "**Liaison équipotentielle** : les canalisations métalliques (eau, gaz, chauffage) sont reliées à la terre ; dans la salle de bain, une liaison supplémentaire relie les éléments métalliques entre eux.",
        ],
      },
      {
        kind: "liste",
        items: [
          "**Classe I** : masse métallique reliée au PE (lave-linge, four).",
          "**Classe II** : double isolation, pas de borne de terre, symbole d'un carré dans un carré.",
          "**Classe III** : alimenté en très basse tension de sécurité.",
        ],
      },
    ],
    retenir: ["Piquet, conducteur de terre, barrette, borne principale, PE.", "Classe I = à la terre, classe II = double isolation."],
  },
  {
    chapitre: 6,
    title: "Le défaut d'isolement en schéma TT",
    minutes: 4,
    goal: "Calculer le courant de défaut et la tension de contact.",
    blocs: [
      { kind: "p", text: "En France, les logements sont en **schéma TT** : le neutre du transformateur du réseau est relié à **sa** terre (résistance **RB**), et les masses de l'installation à **la terre du bâtiment** (résistance **RA**)." },
      { kind: "p", text: "Si une phase touche la carcasse d'un appareil, un courant de défaut circule : phase, carcasse, PE, terre du bâtiment, sol, terre du réseau, neutre." },
      { kind: "formule", text: "Id = U0 / (RA + RB) · Uc = RA × Id", legende: "U0 = 230 V ; Uc = tension de contact entre la carcasse et le sol" },
      { kind: "exemple", title: "RA = 30 Ω, RB = 20 Ω", steps: ["Id = 230 / (30 + 20) = 4,6 A", "Uc = 30 × 4,6 = **138 V** : bien au-dessus de 50 V", "Le disjoncteur 16 A ne voit qu'une petite surcharge : seul le **différentiel** coupera vite"] },
    ],
    retenir: ["Id = 230 / (RA + RB).", "Uc = RA × Id.", "En TT, c'est le différentiel qui protège du défaut d'isolement."],
  },
  {
    chapitre: 6,
    title: "Quelle valeur pour la prise de terre ?",
    minutes: 3,
    goal: "Vérifier qu'une prise de terre est assez bonne pour le différentiel installé.",
    blocs: [
      { kind: "p", text: "Le différentiel déclenche dès que le courant de fuite atteint IΔn. À ce moment, la tension de contact vaut RA × IΔn. Elle doit rester sous la tension limite UL :" },
      { kind: "formule", text: "RA × IΔn ≤ UL  →  RA ≤ UL / IΔn", legende: "UL = 50 V en local sec" },
      { kind: "exemple", title: "Deux réglages de différentiel", steps: ["Avec 30 mA : RA ≤ 50 / 0,03 ≈ **1 667 Ω**", "Avec 500 mA (disjoncteur de branchement) : RA ≤ 50 / 0,5 = **100 Ω**"] },
      { kind: "p", text: "C'est pourquoi on vise en pratique une prise de terre de **100 Ω au plus** dans une maison. On la mesure au **telluromètre**, ou avec un contrôleur d'installation." },
    ],
    retenir: ["RA ≤ UL / IΔn.", "En pratique, RA ≤ 100 Ω dans un logement."],
  },
];

const QUIZ_2_BASE: QuizQuestion[] = [
  // 1
  { chapitre: 1, question: "À partir de quel courant devient-il impossible de lâcher une pièce sous tension ?", options: ["0,5 mA", "10 mA", "500 mA", "2 A"], answer: 1, explain: "Vers 10 mA, les muscles se contractent : la main se referme sur la pièce." },
  { chapitre: 1, question: "Mains mouillées (R corps ≈ 1 000 Ω), contact avec le 230 V. Quel courant ?", options: ["2,3 mA", "23 mA", "230 mA", "2,3 A"], answer: 2, explain: "I = 230 / 1 000 = 0,23 A = 230 mA : danger de mort." },
  { chapitre: 1, question: "On touche la carcasse d'un lave-linge mise sous tension par un défaut. C'est un contact…", options: ["Direct", "Indirect", "Sans danger, c'est une masse", "De voisinage"], answer: 1, explain: "Une masse mise sous tension par un défaut d'isolement : contact indirect." },
  // 2
  { chapitre: 2, question: "Dans quel domaine de tension se trouve le 400 V triphasé d'un atelier ?", options: ["TBT", "BT", "HTA", "HTB"], answer: 1, explain: "La BT va de 50 à 1 000 V en alternatif." },
  { chapitre: 2, question: "Quel symbole d'habilitation pour la personne qui consigne un départ en basse tension ?", options: ["B0", "BS", "BC", "H2"], answer: 2, explain: "C comme consignation, B pour la basse tension." },
  { chapitre: 2, question: "Pourquoi ne pas vérifier l'absence de tension avec un multimètre ?", options: ["Il est trop précis", "Un mauvais calibre ou une pile vide peuvent afficher 0 V sur un circuit sous tension", "Il est interdit de mesurer du 230 V", "Il ne mesure que le courant continu"], answer: 1, explain: "Seul un VAT conforme, testé avant et après, prouve l'absence de tension." },
  // 3
  { chapitre: 3, question: "Quelle est la bonne suite pour consigner ?", options: ["VAT, séparer, condamner, identifier", "Séparer, condamner, identifier, VAT, MALT-CC", "Condamner, séparer, VAT, identifier", "Identifier, VAT, séparer"], answer: 1, explain: "On sépare, on condamne, on identifie sur place, on vérifie l'absence de tension, puis MALT-CC si nécessaire." },
  { chapitre: 3, question: "En monophasé, entre quels conducteurs fait-on la VAT ?", options: ["Phase et neutre seulement", "Phase et terre seulement", "Phase-neutre, phase-terre et neutre-terre", "Il suffit de toucher la phase"], answer: 2, explain: "On vérifie tous les couples : Ph-N, Ph-PE et N-PE." },
  { chapitre: 3, question: "Après avoir coupé « Prises salon », le VAT indique 230 V sur la prise. Que faire ?", options: ["Travailler avec des gants", "Couper le différentiel et se lancer", "Ne pas toucher, chercher le bon départ, le condamner et refaire la VAT", "Retester plus tard"], answer: 2, explain: "L'étiquette mentait : on identifie le bon départ et on reprend la consignation." },
  // 4
  { chapitre: 4, question: "Quel déclencheur du disjoncteur coupe un court-circuit instantanément ?", options: ["Le thermique (bilame)", "Le magnétique (bobine)", "Le différentiel", "Aucun"], answer: 1, explain: "La bobine attire le contact dès que le courant devient très fort." },
  { chapitre: 4, question: "Un disjoncteur 16 A saute souvent sur un circuit en 1,5 mm². La bonne réaction ?", options: ["Le remplacer par un 20 A", "Le remplacer par un 32 A", "Répartir les appareils ou tirer un circuit adapté", "Le shunter"], answer: 2, explain: "Le calibre protège le câble : 1,5 mm² ne supporte pas plus de 16 A." },
  { chapitre: 4, question: "Quelle sensibilité de différentiel protège les personnes ?", options: ["10 A", "500 mA", "300 mA", "30 mA"], answer: 3, explain: "30 mA reste sous les seuils de tétanisation respiratoire." },
  // 5
  { chapitre: 5, question: "Quelle est la couleur du conducteur de protection ?", options: ["Bleu", "Rouge", "Vert et jaune", "Noir"], answer: 2, explain: "Le vert-jaune est réservé à la terre (PE)." },
  { chapitre: 5, question: "Quel disjoncteur au maximum pour un circuit en 2,5 mm² ?", options: ["10 A", "16 A", "20 A", "32 A"], answer: 2, explain: "2,5 mm² : 20 A au maximum." },
  { chapitre: 5, question: "Limite de chute de tension pour un circuit d'éclairage ?", options: ["1 %", "3 %", "5 %", "10 %"], answer: 1, explain: "3 % pour l'éclairage, 5 % pour les autres usages." },
  // 6
  { chapitre: 6, question: "En schéma TT, qui protège efficacement contre un défaut d'isolement ?", options: ["Le disjoncteur divisionnaire seul", "Le dispositif différentiel", "Le fusible", "Le compteur"], answer: 1, explain: "Le courant de défaut, quelques ampères, est trop faible pour faire sauter vite le disjoncteur : c'est le différentiel qui coupe." },
  { chapitre: 6, question: "RA = 40 Ω et courant de défaut 5 A. Tension de contact ?", options: ["8 V", "45 V", "200 V", "230 V"], answer: 2, explain: "Uc = RA × Id = 40 × 5 = 200 V." },
  { chapitre: 6, question: "Valeur maximale de RA avec un différentiel de 500 mA (UL = 50 V) ?", options: ["10 Ω", "100 Ω", "1 667 Ω", "500 Ω"], answer: 1, explain: "RA ≤ 50 / 0,5 = 100 Ω." },
];

/** Les nouvelles questions viennent après les anciennes : la progression enregistre leur position. */
export const QUIZ_2: QuizQuestion[] = [...QUIZ_2_BASE, ...QUIZ_2_POOL];
