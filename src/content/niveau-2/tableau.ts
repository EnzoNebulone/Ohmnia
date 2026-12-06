/** Les scénarios de l'établi 3D du niveau 2 : un tableau électrique, une prise à remplacer. */
export interface TableauScenario {
  id: string;
  title: string;
  client: string;
  brief: string;
  tips: string[];
  /** Départ qui alimente réellement la prise de travail (null = pas de prise à travailler). */
  socket: string | null;
  /** Étiquettes fausses : identifiant de départ → texte affiché. */
  labels?: Record<string, string>;
  /** Plaque affichée au-dessus de la prise de travail. */
  place?: string;
  /** Départ en défaut d'isolement, et appareils ouverts au début. */
  fault?: string;
  open?: string[];
  kind: "consignation" | "panne";
  xpPerStar: number;
}

export const SCENARIOS: TableauScenario[] = [
  {
    id: "consigner",
    title: "Consigner avant de remplacer une prise",
    client: "Prise du séjour fendue",
    brief: "Remplace la prise fendue du séjour. Consigne d'abord son départ : sépare, condamne, vérifie l'absence de tension, puis seulement intervient.",
    tips: [
      "Les EPI (gants isolants et écran facial) se portent dès la VAT.",
      "Teste le VAT sur la source de test avant et après tes mesures.",
      "Trois mesures en monophasé : phase-neutre, phase-terre, neutre-terre.",
    ],
    socket: "d2",
    place: "PRISE DU SÉJOUR",
    kind: "consignation",
    xpPerStar: 60,
  },
  {
    id: "etiquette",
    title: "L'étiquette mentait",
    client: "Prise de la chambre à déplacer",
    brief: "La cliente veut déplacer la prise de la chambre. Le tableau a été modifié il y a des années… Consigne le bon départ, et prouve-le.",
    tips: [
      "Une étiquette n'est qu'un indice : seule la VAT prouve l'absence de tension.",
      "Si la VAT montre 230 V, ne touche à rien : cherche le bon départ, condamne-le, et refais la VAT complète.",
    ],
    socket: "d1",
    place: "PRISE DE LA CHAMBRE",
    kind: "consignation",
    xpPerStar: 60,
  },
  {
    id: "differentiel",
    title: "Le différentiel saute",
    client: "Dépannage : « plus rien ne marche au séjour »",
    brief: "Le différentiel 1 a déclenché et redéclenche dès qu'on le réarme. Trouve le départ en défaut, isole-le et condamne-le, puis remets tout le reste en service.",
    tips: [
      "Ouvre tous les disjoncteurs sous le différentiel, réarme-le, puis referme les départs un par un.",
      "Celui qui fait sauter le différentiel est le départ en défaut.",
      "Un départ en défaut se laisse ouvert et cadenassé, en attendant la réparation.",
    ],
    socket: null,
    fault: "d4",
    open: ["id1"],
    kind: "panne",
    xpPerStar: 60,
  },
];
