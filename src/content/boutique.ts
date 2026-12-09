/**
 * La boutique : tout ce qui habille ton personnage et ton poste de travail dans la simu 3D.
 * Chaque article appartient à un emplacement (coupe, haut, plaque…). Les articles à 0 cr
 * sont acquis d'office. Une apparence (Look) et un poste (Setup) ne sont que des ids d'articles :
 * les bots du versus s'habillent dans le même catalogue, ce qui permet de voir leurs choix en face.
 */

export type SlotPerso =
  | "peau" | "cheveux" | "coupe" | "regard" | "expression" | "visage" | "marque"
  | "haut" | "pantalon" | "ceinture" | "chaussures" | "mains"
  | "tete" | "yeux" | "oreilles" | "cou" | "poitrine" | "poignet" | "dos" | "aura";
export type SlotPoste = "plaque" | "tapis" | "table";
export type Slot = SlotPerso | SlotPoste;
export type Rarete = "commun" | "rare" | "epique" | "legendaire";
/** Les rayons du personnage, pour ranger les emplacements dans la boutique. */
export type Groupe = "visage" | "tenue" | "accessoires";

export interface Item {
  id: string;
  slot: Slot;
  nom: string;
  prix: number;
  rarete: Rarete;
  /** Couleur principale (cheveux, vêtement, plaque, tapis…). */
  color?: string;
  /** Seconde couleur (doublure, rayures, motif, haut porté dessous). */
  color2?: string;
  /** Forme : style de coupe, de haut, de chapeau… lu par le moteur 3D. Sans style, l'emplacement reste vide. */
  style?: string;
  desc?: string;
}

/** Les réglages de la silhouette (curseurs de l'éditeur, de −1 à 1) ; voir etabli/perso/formes.json. */
export type Forme = Record<string, number>;
/** L'apparence : un article par emplacement, et la silhouette réglée dans l'éditeur. */
export type Look = Record<SlotPerso, string> & { forme?: Forme };
export interface Setup { plaque: string; tapis: string; table: string }

export const SLOTS_PERSO: { slot: SlotPerso; nom: string; groupe: Groupe }[] = [
  { slot: "coupe", nom: "Coupe", groupe: "visage" },
  { slot: "cheveux", nom: "Couleur de cheveux", groupe: "visage" },
  { slot: "peau", nom: "Teint", groupe: "visage" },
  { slot: "regard", nom: "Yeux", groupe: "visage" },
  { slot: "expression", nom: "Expression", groupe: "visage" },
  { slot: "visage", nom: "Barbe et moustache", groupe: "visage" },
  { slot: "marque", nom: "Détail du visage", groupe: "visage" },
  { slot: "haut", nom: "Vêtement", groupe: "tenue" },
  { slot: "pantalon", nom: "Pantalon", groupe: "tenue" },
  { slot: "ceinture", nom: "Ceinture", groupe: "tenue" },
  { slot: "chaussures", nom: "Chaussures", groupe: "tenue" },
  { slot: "mains", nom: "Gants", groupe: "tenue" },
  { slot: "tete", nom: "Couvre-chef", groupe: "accessoires" },
  { slot: "yeux", nom: "Lunettes", groupe: "accessoires" },
  { slot: "oreilles", nom: "Oreilles", groupe: "accessoires" },
  { slot: "cou", nom: "Cou", groupe: "accessoires" },
  { slot: "poitrine", nom: "Poitrine", groupe: "accessoires" },
  { slot: "poignet", nom: "Poignet", groupe: "accessoires" },
  { slot: "dos", nom: "Dos", groupe: "accessoires" },
  { slot: "aura", nom: "Effet", groupe: "accessoires" },
];
export const GROUPES: { groupe: Groupe; nom: string }[] = [
  { groupe: "visage", nom: "Visage" },
  { groupe: "tenue", nom: "Tenue" },
  { groupe: "accessoires", nom: "Accessoires" },
];
export const SLOTS_POSTE: { slot: SlotPoste; nom: string }[] = [
  { slot: "plaque", nom: "Breadboard" },
  { slot: "tapis", nom: "Tapis" },
  { slot: "table", nom: "Table" },
];

export const RARETES: Record<Rarete, string> = { commun: "Commun", rare: "Rare", epique: "Épique", legendaire: "Légendaire" };

const it = (slot: Slot, id: string, nom: string, prix: number, rarete: Rarete, o: Partial<Item> = {}): Item => ({ id: `${slot}-${id}`, slot, nom, prix, rarete, ...o });

export const ITEMS: Item[] = [
  // Silhouettes : les deux offertes, choisies à la création du profil et changeables à tout moment.
  // Teints : tous offerts.
  ...([["1", "Clair", "#f3d2b8"], ["2", "Rosé", "#f0c9a8"], ["3", "Doré", "#e0b08a"], ["4", "Mat", "#c48a62"], ["5", "Brun", "#a86f4c"], ["6", "Ébène", "#6e4630"]] as const)
    .map(([id, nom, color]) => it("peau", id, nom, 0, "commun", { color })),

  // Couleurs de cheveux.
  it("cheveux", "noir", "Noir", 0, "commun", { color: "#1a1410" }),
  it("cheveux", "brun", "Brun", 0, "commun", { color: "#3a2a1a" }),
  it("cheveux", "chatain", "Châtain", 0, "commun", { color: "#6b4a2a" }),
  it("cheveux", "blond", "Blond", 0, "commun", { color: "#d9b46a" }),
  it("cheveux", "roux", "Roux", 40, "commun", { color: "#b5532a" }),
  it("cheveux", "gris", "Poivre et sel", 40, "commun", { color: "#9a9aa0" }),
  it("cheveux", "blanc", "Blanc", 60, "rare", { color: "#ecebe6" }),
  it("cheveux", "jaune", "Jaune Ohmnia", 120, "rare", { color: "#ffc700" }),
  it("cheveux", "rose", "Rose", 120, "rare", { color: "#e26aa0" }),
  it("cheveux", "vert", "Vert circuit", 120, "rare", { color: "#3fae5a" }),
  it("cheveux", "violet", "Violet", 120, "rare", { color: "#8a4ec0" }),
  it("cheveux", "rouge", "Rouge vif", 120, "rare", { color: "#d8322a" }),

  // Coupes.
  it("coupe", "courte", "Courte", 0, "commun", { style: "courte" }),
  it("coupe", "rase", "Rasée", 0, "commun", { style: "rase" }),
  it("coupe", "chauve", "Crâne lisse", 0, "commun", { style: "chauve" }),
  it("coupe", "frange", "Frange", 60, "commun", { style: "frange" }),
  it("coupe", "degrade", "Dégradé", 60, "commun", { style: "degrade" }),
  it("coupe", "mi-longue", "Mi-longue", 80, "commun", { style: "mi-longue" }),
  it("coupe", "longue", "Longue", 100, "rare", { style: "longue" }),
  it("coupe", "queue", "Queue de cheval", 100, "rare", { style: "queue" }),
  it("coupe", "chignon", "Chignon", 100, "rare", { style: "chignon" }),
  it("coupe", "brosse", "En brosse", 120, "rare", { style: "brosse" }),
  it("coupe", "boucles", "Bouclée", 150, "rare", { style: "boucles" }),
  it("coupe", "afro", "Afro", 200, "epique", { style: "afro" }),
  it("coupe", "iroquoise", "Iroquoise", 250, "epique", { style: "iroquoise" }),
  it("coupe", "pics", "Électrisée", 400, "legendaire", { style: "pics", desc: "Les cheveux dressés de qui a touché le mauvais fil." }),

  // Vêtements.
  it("haut", "tshirt-noir", "T-shirt noir", 0, "commun", { style: "tshirt", color: "#2e2e33" }),
  it("haut", "tshirt-gris", "T-shirt gris", 0, "commun", { style: "tshirt", color: "#6a6a70" }),
  it("haut", "tshirt-blanc", "T-shirt blanc", 40, "commun", { style: "tshirt", color: "#e8e6e0" }),
  it("haut", "tshirt-jaune", "T-shirt jaune", 60, "commun", { style: "tshirt", color: "#ffc700" }),
  it("haut", "tshirt-rouge", "T-shirt rouge", 60, "commun", { style: "tshirt", color: "#c0392b" }),
  it("haut", "sweat-vert", "Sweat vert", 90, "commun", { style: "sweat", color: "#3f8a63" }),
  it("haut", "sweat-noir", "Sweat noir", 90, "commun", { style: "sweat", color: "#1f1f22" }),
  it("haut", "sweat-bordeaux", "Sweat bordeaux", 90, "commun", { style: "sweat", color: "#6e2433" }),
  it("haut", "sweat-jaune", "Sweat jaune", 120, "rare", { style: "sweat", color: "#ffc700" }),
  it("haut", "chemise-rouge", "Chemise rouge", 110, "rare", { style: "chemise", color: "#c0533f" }),
  it("haut", "chemise-blanche", "Chemise blanche", 110, "rare", { style: "chemise", color: "#ecebe6" }),
  it("haut", "chemise-kaki", "Chemise kaki", 110, "rare", { style: "chemise", color: "#6b6a3a" }),
  it("haut", "combi-grise", "Combinaison grise", 150, "rare", { style: "combinaison", color: "#55555c" }),
  it("haut", "combi-orange", "Combinaison orange", 150, "rare", { style: "combinaison", color: "#d9702a" }),
  it("haut", "blouse", "Blouse de labo", 200, "epique", { style: "blouse", color: "#f2f1ec", color2: "#2e2e33" }),
  it("haut", "gilet-hv", "Gilet haute visibilité", 220, "epique", { style: "gilet", color: "#d8f22a", color2: "#c8ccd2" }),
  it("haut", "veste-cuir", "Veste en cuir", 300, "epique", { style: "veste", color: "#2a1d14", color2: "#2e2e33" }),
  it("haut", "costume-or", "Bleu de chauffe doré", 600, "legendaire", { style: "combinaison", color: "#c9a227", desc: "Pour les champions du versus." }),

  // Couvre-chefs.
  it("tete", "aucun", "Rien", 0, "commun"),
  it("tete", "casquette-jaune", "Casquette jaune", 60, "commun", { style: "casquette", color: "#ffc700" }),
  it("tete", "casquette-noire", "Casquette noire", 60, "commun", { style: "casquette", color: "#1f1f22" }),
  it("tete", "casquette-rouge", "Casquette rouge", 60, "commun", { style: "casquette", color: "#c0392b" }),
  it("tete", "casquette-envers", "Casquette à l'envers", 90, "commun", { style: "envers", color: "#2e2e33" }),
  it("tete", "bonnet-gris", "Bonnet gris", 80, "commun", { style: "bonnet", color: "#6a6a70" }),
  it("tete", "bonnet-jaune", "Bonnet jaune", 100, "rare", { style: "bonnet", color: "#ffc700" }),
  it("tete", "bandeau", "Bandeau rouge", 80, "commun", { style: "bandeau", color: "#c0392b" }),
  it("tete", "chantier", "Casque de chantier", 150, "rare", { style: "chantier", color: "#ffc700" }),
  it("tete", "casque-audio", "Casque audio", 180, "rare", { style: "audio", color: "#1f1f22", color2: "#ffc700" }),
  it("tete", "chapeau", "Chapeau feutre", 220, "epique", { style: "chapeau", color: "#2a2a2e", color2: "#ffc700" }),
  it("tete", "couronne", "Couronne de la résistance", 800, "legendaire", { style: "couronne", color: "#e0b43a", desc: "Ω gravé sur le front." }),

  // Lunettes.
  it("yeux", "aucun", "Rien", 0, "commun"),
  it("yeux", "protection", "Lunettes de protection", 0, "commun", { style: "rondes", color: "#ffc700" }),
  it("yeux", "rondes", "Lunettes rondes", 70, "commun", { style: "rondes", color: "#1a1a1a" }),
  it("yeux", "carrees", "Lunettes carrées", 70, "commun", { style: "carrees", color: "#1a1a1a" }),
  it("yeux", "carrees-rouges", "Monture rouge", 90, "rare", { style: "carrees", color: "#c0392b" }),
  it("yeux", "soleil", "Lunettes de soleil", 120, "rare", { style: "soleil", color: "#1a1a1a" }),
  it("yeux", "loupe", "Loupe frontale", 200, "epique", { style: "loupe", color: "#2e2e33" }),
  it("yeux", "monocle", "Monocle", 260, "epique", { style: "monocle", color: "#e0b43a" }),

  // Barbe et moustache (prennent la couleur des cheveux).
  it("visage", "aucun", "Rasé de près", 0, "commun"),
  it("visage", "moustache", "Moustache", 60, "commun", { style: "moustache" }),
  it("visage", "bouc", "Bouc", 60, "commun", { style: "bouc" }),
  it("visage", "favoris", "Favoris", 80, "commun", { style: "favoris" }),
  it("visage", "barbe", "Barbe courte", 100, "rare", { style: "barbe" }),
  it("visage", "barbe-longue", "Grande barbe", 180, "epique", { style: "barbe-longue" }),
  it("visage", "guidon", "Moustache en guidon", 220, "epique", { style: "guidon" }),

  // Accessoires.
  it("cou", "aucun", "Rien", 0, "commun"),
  it("cou", "echarpe", "Écharpe jaune et noire", 100, "rare", { style: "echarpe", color: "#ffc700", color2: "#1a1a1c" }),
  it("cou", "noeud", "Nœud papillon", 90, "commun", { style: "noeud", color: "#c0392b" }),
  it("cou", "casque-cou", "Casque autour du cou", 150, "rare", { style: "casque-cou", color: "#1f1f22", color2: "#ffc700" }),
  it("cou", "medaille", "Médaille d'or", 500, "legendaire", { style: "medaille", color: "#e0b43a", desc: "Champion de l'établi." }),

  // Pantalons (style lu par le moteur 3D : droit, cargo, short, salopette, survet).
  it("pantalon", "noir", "Pantalon noir", 0, "commun", { style: "droit", color: "#2b2b30" }),
  it("pantalon", "gris", "Pantalon gris", 0, "commun", { style: "droit", color: "#55555c" }),
  it("pantalon", "jean-brut", "Jean brut noir", 60, "commun", { style: "droit", color: "#1c1c20", color2: "#c9a227" }),
  it("pantalon", "jean-delave", "Jean gris délavé", 60, "commun", { style: "droit", color: "#7a7a80", color2: "#c9a227" }),
  it("pantalon", "chino-beige", "Chino beige", 70, "commun", { style: "droit", color: "#b8a27a" }),
  it("pantalon", "chino-olive", "Chino olive", 70, "commun", { style: "droit", color: "#5a5a32" }),
  it("pantalon", "velours", "Velours bordeaux", 90, "commun", { style: "droit", color: "#5e2230" }),
  it("pantalon", "cargo-kaki", "Cargo kaki", 110, "rare", { style: "cargo", color: "#6b6a3a" }),
  it("pantalon", "cargo-noir", "Cargo noir", 110, "rare", { style: "cargo", color: "#1f1f22" }),
  it("pantalon", "cargo-sable", "Cargo sable", 110, "rare", { style: "cargo", color: "#a8946a" }),
  it("pantalon", "travail-gris", "Pantalon de travail gris", 140, "rare", { style: "cargo", color: "#4a4a50", color2: "#ffc700" }),
  it("pantalon", "travail-noir", "Pantalon de travail renforcé", 160, "rare", { style: "cargo", color: "#1a1a1c", color2: "#ffc700" }),
  it("pantalon", "short-noir", "Short noir", 50, "commun", { style: "short", color: "#2b2b30" }),
  it("pantalon", "short-kaki", "Short kaki", 50, "commun", { style: "short", color: "#6b6a3a" }),
  it("pantalon", "short-jaune", "Short jaune", 80, "rare", { style: "short", color: "#ffc700" }),
  it("pantalon", "survet-noir", "Survêtement noir", 90, "commun", { style: "survet", color: "#1a1a1c", color2: "#f2f2f2" }),
  it("pantalon", "survet-jaune", "Survêtement à bandes jaunes", 120, "rare", { style: "survet", color: "#1a1a1c", color2: "#ffc700" }),
  it("pantalon", "survet-rouge", "Survêtement rouge", 120, "rare", { style: "survet", color: "#8a2a24", color2: "#f2f2f2" }),
  it("pantalon", "salopette-grise", "Salopette grise", 180, "epique", { style: "salopette", color: "#55555c" }),
  it("pantalon", "salopette-jaune", "Salopette jaune", 220, "epique", { style: "salopette", color: "#ffc700" }),
  it("pantalon", "cuir", "Pantalon en cuir", 260, "epique", { style: "droit", color: "#20160f", color2: "#6b4226" }),
  it("pantalon", "or", "Pantalon doré", 650, "legendaire", { style: "droit", color: "#c9a227", desc: "Assorti au bleu de chauffe doré." }),

  // Ceintures.
  it("ceinture", "aucun", "Sans ceinture", 0, "commun"),
  it("ceinture", "noire", "Ceinture noire", 0, "commun", { style: "simple", color: "#141416", color2: "#9a9aa0" }),
  it("ceinture", "marron", "Ceinture en cuir marron", 40, "commun", { style: "simple", color: "#5a3a22", color2: "#c9a227" }),
  it("ceinture", "tressee", "Ceinture tressée", 60, "commun", { style: "simple", color: "#8a6a44", color2: "#9a9aa0" }),
  it("ceinture", "toile-jaune", "Sangle jaune", 70, "commun", { style: "simple", color: "#ffc700", color2: "#1a1a1c" }),
  it("ceinture", "toile-rouge", "Sangle rouge", 70, "commun", { style: "simple", color: "#c0392b", color2: "#1a1a1c" }),
  it("ceinture", "rayee", "Sangle rayée jaune et noir", 100, "rare", { style: "rayee", color: "#ffc700", color2: "#1a1a1c" }),
  it("ceinture", "cloutee", "Ceinture cloutée", 130, "rare", { style: "cloutee", color: "#141416", color2: "#c8ccd2" }),
  it("ceinture", "multimetre", "Étui à multimètre", 180, "rare", { style: "etui", color: "#1a1a1c", color2: "#ffc700" }),
  it("ceinture", "porte-outils", "Porte-outils d'électricien", 220, "epique", { style: "outils", color: "#6b4226", color2: "#c8ccd2" }),
  it("ceinture", "porte-outils-noir", "Porte-outils noir", 220, "epique", { style: "outils", color: "#1a1a1c", color2: "#ffc700" }),
  it("ceinture", "harnais", "Harnais de sécurité", 280, "epique", { style: "harnais", color: "#ffc700", color2: "#1a1a1c" }),
  it("ceinture", "champion", "Ceinture de champion", 700, "legendaire", { style: "champion", color: "#c9a227", color2: "#1a1a1c", desc: "Grande boucle dorée, pour les invaincus." }),

  // Chaussures (style : basket, securite, botte, ville, montante).
  it("chaussures", "basket-noire", "Baskets noires", 0, "commun", { style: "basket", color: "#141416", color2: "#3a3a40" }),
  it("chaussures", "basket-blanche", "Baskets blanches", 0, "commun", { style: "basket", color: "#e8e6e0", color2: "#c8c6c0" }),
  it("chaussures", "basket-grise", "Baskets grises", 40, "commun", { style: "basket", color: "#6a6a70", color2: "#e8e6e0" }),
  it("chaussures", "basket-jaune", "Baskets jaunes", 80, "commun", { style: "basket", color: "#ffc700", color2: "#1a1a1c" }),
  it("chaussures", "basket-rouge", "Baskets rouges", 80, "commun", { style: "basket", color: "#c0392b", color2: "#f2f2f2" }),
  it("chaussures", "securite", "Chaussures de sécurité", 100, "commun", { style: "securite", color: "#1a1a1c", color2: "#ffc700" }),
  it("chaussures", "securite-marron", "Sécurité en cuir", 120, "rare", { style: "securite", color: "#5a3a22", color2: "#2a2a2e" }),
  it("chaussures", "montante", "Montantes de chantier", 150, "rare", { style: "montante", color: "#7a5a32", color2: "#1a1a1c" }),
  it("chaussures", "montante-noire", "Montantes noires", 150, "rare", { style: "montante", color: "#1a1a1c", color2: "#ffc700" }),
  it("chaussures", "botte", "Bottes isolantes", 180, "rare", { style: "botte", color: "#1f1f22", color2: "#ffc700", desc: "Isolées jusqu'à 1000 V." }),
  it("chaussures", "botte-jaune", "Bottes jaunes", 200, "epique", { style: "botte", color: "#ffc700", color2: "#1a1a1c" }),
  it("chaussures", "ville-noire", "Chaussures de ville", 160, "rare", { style: "ville", color: "#141416", color2: "#3a2a1a" }),
  it("chaussures", "ville-marron", "Richelieus marron", 160, "rare", { style: "ville", color: "#5a3a22", color2: "#2a1a10" }),
  it("chaussures", "neon", "Baskets néon", 300, "epique", { style: "basket", color: "#1a1a1c", color2: "#ffc700" }),
  it("chaussures", "or", "Baskets dorées", 650, "legendaire", { style: "basket", color: "#c9a227", color2: "#f2f2f2" }),

  // ── Nouveautés v4.32 : le personnage refait ──
  // Coupes (la ligne des cheveux reste au-dessus des sourcils).
  it("coupe", "raie", "Raie sur le côté", 80, "commun", { style: "raie" }),
  it("coupe", "carre", "Carré", 120, "rare", { style: "carre" }),
  it("coupe", "couettes", "Couettes", 120, "rare", { style: "couettes" }),
  it("coupe", "banane", "Banane", 150, "rare", { style: "banane" }),
  it("coupe", "macarons", "Macarons", 150, "rare", { style: "macarons" }),
  it("coupe", "tresse", "Tresse", 160, "rare", { style: "tresse" }),
  it("coupe", "mulet", "Mulet", 180, "epique", { style: "mulet" }),
  it("coupe", "dreads", "Dreadlocks", 260, "epique", { style: "dreads" }),
  // Couleurs de cheveux.
  it("cheveux", "auburn", "Auburn", 60, "commun", { color: "#7a3018" }),
  it("cheveux", "cuivre", "Cuivré", 80, "commun", { color: "#b86a2a" }),
  it("cheveux", "platine", "Platine", 100, "rare", { color: "#e8e0c8" }),
  it("cheveux", "bordeaux", "Bordeaux", 120, "rare", { color: "#6e2433" }),
  it("cheveux", "sapin", "Vert sapin", 120, "rare", { color: "#1f4a2e" }),
  it("cheveux", "orange", "Orange néon", 140, "rare", { color: "#ff7a1a" }),
  it("cheveux", "or", "Or", 400, "epique", { color: "#d4a62a" }),
  // Yeux.
  it("regard", "brun", "Bruns", 0, "commun", { color: "#5a3a22" }),
  it("regard", "noir", "Noirs", 0, "commun", { color: "#1a1410" }),
  it("regard", "noisette", "Noisette", 0, "commun", { color: "#8a5a2a" }),
  it("regard", "vert", "Verts", 40, "commun", { color: "#3f7a3a" }),
  it("regard", "gris", "Gris", 40, "commun", { color: "#6a6a70" }),
  it("regard", "ambre", "Ambre", 80, "rare", { color: "#c08a2a" }),
  it("regard", "rouge", "Rouges", 150, "rare", { color: "#c0392b" }),
  it("regard", "jaune", "Jaune lumineux", 300, "epique", { color: "#ffc700", style: "lumineux" }),
  it("regard", "arc", "Arc électrique", 600, "legendaire", { color: "#fff3a0", style: "lumineux", desc: "Le regard de qui a vu l'arc de près." }),
  // Expressions.
  it("expression", "sourire", "Sourire", 0, "commun", { style: "sourire" }),
  it("expression", "neutre", "Neutre", 0, "commun", { style: "neutre" }),
  it("expression", "grand", "Grand sourire", 40, "commun", { style: "grand" }),
  it("expression", "coin", "Sourire en coin", 60, "commun", { style: "coin" }),
  it("expression", "etonne", "Étonné", 60, "commun", { style: "etonne" }),
  it("expression", "concentre", "Concentré", 80, "commun", { style: "concentre" }),
  it("expression", "langue", "Tire la langue", 100, "rare", { style: "langue" }),
  it("expression", "determine", "Déterminé", 120, "rare", { style: "determine" }),
  // Barbes.
  it("visage", "troisjours", "Barbe de trois jours", 60, "commun", { style: "troisjours" }),
  it("visage", "crayon", "Moustache fine", 70, "commun", { style: "crayon" }),
  it("visage", "collier", "Collier", 120, "rare", { style: "collier" }),
  it("visage", "mousquetaire", "Mousquetaire", 140, "rare", { style: "mousquetaire" }),
  it("visage", "viking", "Barbe de viking", 320, "epique", { style: "viking" }),
  // Détails du visage.
  it("marque", "aucun", "Rien", 0, "commun"),
  it("marque", "grain", "Grain de beauté", 30, "commun", { style: "grain", color: "#3a2418" }),
  it("marque", "rousseur", "Taches de rousseur", 40, "commun", { style: "rousseur", color: "#a8643a" }),
  it("marque", "joues", "Joues rosées", 40, "commun", { style: "joues", color: "#e26a7a" }),
  it("marque", "cambouis", "Trace de cambouis", 60, "commun", { style: "cambouis", color: "#1a1a1c" }),
  it("marque", "pansement", "Pansement", 70, "commun", { style: "pansement", color: "#e0c49a" }),
  it("marque", "cicatrice", "Cicatrice", 100, "rare", { style: "cicatrice", color: "#9a5a4a" }),
  it("marque", "guerre", "Traits jaunes", 120, "rare", { style: "guerre", color: "#ffc700" }),
  it("marque", "eclair", "Éclair peint", 200, "epique", { style: "eclair", color: "#ffc700" }),
  it("marque", "resistance", "Code couleur 1 kΩ", 250, "epique", { style: "resistance", desc: "Marron, noir, rouge, or : sauras-tu le lire ?" }),
  // Vêtements.
  it("haut", "debardeur-noir", "Débardeur noir", 40, "commun", { style: "debardeur", color: "#1f1f22" }),
  it("haut", "debardeur-blanc", "Débardeur blanc", 40, "commun", { style: "debardeur", color: "#ecebe6" }),
  it("haut", "logo-noir", "T-shirt Ω", 80, "commun", { style: "logo", color: "#1a1a1c", color2: "#ffc700" }),
  it("haut", "logo-jaune", "T-shirt Ω jaune", 80, "commun", { style: "logo", color: "#ffc700", color2: "#1a1a1c" }),
  it("haut", "polo-noir", "Polo noir", 70, "commun", { style: "polo", color: "#1f1f22" }),
  it("haut", "polo-bordeaux", "Polo bordeaux", 70, "commun", { style: "polo", color: "#6e2433" }),
  it("haut", "polo-jaune", "Polo jaune", 90, "commun", { style: "polo", color: "#ffc700" }),
  it("haut", "raye-jaune", "Marinière jaune et noire", 100, "rare", { style: "raye", color: "#1a1a1c", color2: "#ffc700" }),
  it("haut", "raye-blanc", "Marinière blanche", 100, "rare", { style: "raye", color: "#ecebe6", color2: "#1a1a1c" }),
  it("haut", "colroule-noir", "Col roulé noir", 120, "rare", { style: "colroule", color: "#141416" }),
  it("haut", "colroule-gris", "Col roulé gris", 120, "rare", { style: "colroule", color: "#6a6a70" }),
  it("haut", "zip-noir", "Sweat zippé noir", 120, "rare", { style: "zip", color: "#1f1f22", color2: "#c8ccd2" }),
  it("haut", "zip-gris", "Sweat zippé gris", 120, "rare", { style: "zip", color: "#55555c", color2: "#ffc700" }),
  it("haut", "zip-jaune", "Sweat zippé jaune", 150, "rare", { style: "zip", color: "#ffc700", color2: "#1a1a1c" }),
  it("haut", "carreaux-rouge", "Chemise à carreaux rouge", 130, "rare", { style: "carreaux", color: "#8a2a24", color2: "#1a1a1c" }),
  it("haut", "carreaux-jaune", "Chemise à carreaux jaune", 150, "rare", { style: "carreaux", color: "#c9a227", color2: "#1a1a1c" }),
  it("haut", "combi-noire", "Combinaison noire", 150, "rare", { style: "combinaison", color: "#1f1f22" }),
  it("haut", "gilet-orange", "Gilet orange", 220, "epique", { style: "gilet", color: "#ff8a1a", color2: "#c8ccd2" }),
  it("haut", "blouse-noire", "Blouse noire", 260, "epique", { style: "blouse", color: "#1f1f22", color2: "#ffc700" }),
  it("haut", "veste-toile", "Veste en toile noire", 220, "epique", { style: "veste", color: "#2b2b30", color2: "#9a9aa0" }),
  it("haut", "veste-chantier", "Veste de chantier jaune", 240, "epique", { style: "veste", color: "#ffc700", color2: "#1a1a1c" }),
  it("haut", "costume", "Veste de costume", 260, "epique", { style: "veste", color: "#1a1a1c", color2: "#ecebe6" }),
  it("haut", "doudoune-noire", "Doudoune sans manches", 200, "epique", { style: "doudoune", color: "#1a1a1c", color2: "#ffc700" }),
  it("haut", "doudoune-jaune", "Doudoune jaune", 220, "epique", { style: "doudoune", color: "#ffc700", color2: "#1a1a1c" }),
  it("haut", "tablier", "Tablier de soudeur", 260, "epique", { style: "tablier", color: "#6b4226", color2: "#2e2e33" }),
  it("haut", "maillot", "Maillot Ohmnia", 300, "epique", { style: "maillot", color: "#1a1a1c", color2: "#ffc700", desc: "Le Ω devant, le 10 dans le dos." }),
  it("haut", "veste-champion", "Veste de champion", 700, "legendaire", { style: "veste", color: "#c9a227", color2: "#1a1a1c", desc: "Brodée d'or, pour qui a tout gagné." }),
  it("haut", "doudoune-or", "Doudoune dorée", 650, "legendaire", { style: "doudoune", color: "#c9a227", color2: "#1a1a1c" }),
  // Pantalons et jupes.
  it("pantalon", "jogger", "Jogging gris", 100, "commun", { style: "survet", color: "#55555c", color2: "#ffc700" }),
  it("pantalon", "jupe-noire", "Jupe noire", 80, "commun", { style: "jupe", color: "#1f1f22" }),
  it("pantalon", "jupe-plissee", "Jupe plissée jaune et noire", 150, "rare", { style: "jupe", color: "#1a1a1c", color2: "#ffc700" }),
  it("pantalon", "kilt", "Kilt bordeaux", 180, "epique", { style: "jupe", color: "#6e2433", color2: "#1a1a1c" }),
  // Ceintures.
  it("ceinture", "cloutee-rouge", "Ceinture cloutée rouge", 140, "rare", { style: "cloutee", color: "#8a2a24", color2: "#c8ccd2" }),
  it("ceinture", "led", "Ceinture lumineuse", 300, "epique", { style: "led", color: "#1a1a1c", color2: "#ffc700" }),
  // Chaussures.
  it("chaussures", "basket-verte", "Baskets vertes", 80, "commun", { style: "basket", color: "#3f8a63", color2: "#f2f2f2" }),
  it("chaussures", "mocassins", "Mocassins", 160, "rare", { style: "ville", color: "#6b4226", color2: "#2a1a10" }),
  it("chaussures", "rangers", "Rangers", 170, "rare", { style: "montante", color: "#1a1a1c", color2: "#55555c" }),
  it("chaussures", "botte-rouge", "Bottes rouges", 200, "epique", { style: "botte", color: "#8a2a24", color2: "#1a1a1c" }),
  // Gants.
  it("mains", "aucun", "Mains nues", 0, "commun"),
  it("mains", "nitrile", "Gants nitrile noirs", 40, "commun", { style: "nitrile", color: "#1a1a1c" }),
  it("mains", "travail", "Gants de travail en cuir", 80, "commun", { style: "travail", color: "#b8945a", color2: "#6b4226" }),
  it("mains", "travail-noir", "Gants de travail noirs", 80, "commun", { style: "travail", color: "#1a1a1c", color2: "#ffc700" }),
  it("mains", "mitaines", "Mitaines noires", 70, "commun", { style: "mitaines", color: "#1a1a1c" }),
  it("mains", "mitaines-jaunes", "Mitaines jaunes", 90, "commun", { style: "mitaines", color: "#ffc700", color2: "#1a1a1c" }),
  it("mains", "soudeur", "Gants de soudeur", 180, "rare", { style: "soudeur", color: "#8a6a44", color2: "#6b4226" }),
  it("mains", "isolant-jaune", "Gants isolants classe 0", 200, "epique", { style: "isolant", color: "#ffc700", color2: "#c0392b", desc: "Testés à 5 000 V, utilisés jusqu'à 1 000 V." }),
  it("mains", "isolant-rouge", "Gants isolants rouges", 200, "epique", { style: "isolant", color: "#c0392b", color2: "#1a1a1c" }),
  it("mains", "isolant-noir", "Gants isolants noirs", 220, "epique", { style: "isolant", color: "#1a1a1c", color2: "#ffc700" }),
  it("mains", "dore", "Gants dorés", 650, "legendaire", { style: "dore", color: "#c9a227" }),
  // Couvre-chefs.
  it("tete", "casquette-bordeaux", "Casquette bordeaux", 60, "commun", { style: "casquette", color: "#6e2433" }),
  it("tete", "envers-jaune", "Casquette jaune à l'envers", 90, "commun", { style: "envers", color: "#ffc700", color2: "#1a1a1c" }),
  it("tete", "bonnet-noir", "Bonnet noir", 80, "commun", { style: "bonnet", color: "#1a1a1c", color2: "#ffc700" }),
  it("tete", "bonnet-rouge", "Bonnet rouge", 100, "rare", { style: "bonnet", color: "#a8322a" }),
  it("tete", "bandeau-jaune", "Bandeau jaune", 80, "commun", { style: "bandeau", color: "#ffc700" }),
  it("tete", "bandeau-noir", "Bandeau noir", 80, "commun", { style: "bandeau", color: "#1a1a1c" }),
  it("tete", "bandana-rouge", "Bandana rouge", 90, "commun", { style: "bandana", color: "#c0392b", color2: "#ecebe6" }),
  it("tete", "bandana-noir", "Bandana noir", 90, "commun", { style: "bandana", color: "#1a1a1c", color2: "#ffc700" }),
  it("tete", "bob-noir", "Bob noir", 120, "rare", { style: "bob", color: "#1f1f22" }),
  it("tete", "bob-kaki", "Bob kaki", 120, "rare", { style: "bob", color: "#6b6a3a" }),
  it("tete", "beret-noir", "Béret noir", 140, "rare", { style: "beret", color: "#1a1a1c" }),
  it("tete", "beret-rouge", "Béret rouge", 140, "rare", { style: "beret", color: "#8a2a24" }),
  it("tete", "chantier-blanc", "Casque de chantier blanc", 150, "rare", { style: "chantier", color: "#ecebe6" }),
  it("tete", "chantier-noir", "Casque de chantier noir", 180, "rare", { style: "chantier", color: "#1a1a1c" }),
  it("tete", "chantier-lampe", "Casque à lampe", 260, "epique", { style: "chantier", color: "#ffc700", color2: "#fff3c0" }),
  it("tete", "frontale", "Lampe frontale", 150, "rare", { style: "frontale", color: "#ffc700" }),
  it("tete", "frontale-noire", "Frontale noire", 150, "rare", { style: "frontale", color: "#1a1a1c" }),
  it("tete", "cache-oreilles", "Cache-oreilles jaunes", 120, "rare", { style: "cache-oreilles", color: "#ffc700" }),
  it("tete", "cache-oreilles-noirs", "Cache-oreilles noirs", 120, "rare", { style: "cache-oreilles", color: "#2a2a2e" }),
  it("tete", "audio-blanc", "Casque audio blanc", 180, "rare", { style: "audio", color: "#ecebe6", color2: "#1a1a1c" }),
  it("tete", "chapeau-gris", "Chapeau gris", 220, "epique", { style: "chapeau", color: "#55555c", color2: "#1a1a1c" }),
  it("tete", "soudure", "Masque de soudeur relevé", 260, "epique", { style: "soudure", color: "#1f1f22", color2: "#55555c" }),
  it("tete", "antennes", "Antennes", 350, "epique", { style: "antennes", color: "#ffc700" }),
  it("tete", "antennes-rouges", "Antennes rouges", 350, "epique", { style: "antennes", color: "#d8322a" }),
  it("tete", "haut-de-forme", "Haut-de-forme", 400, "epique", { style: "haut-de-forme", color: "#1a1a1c", color2: "#ffc700" }),
  it("tete", "helice", "Casquette à hélice", 450, "epique", { style: "helice", color: "#ffc700", color2: "#1a1a1c" }),
  // Lunettes.
  it("yeux", "demi", "Demi-lunes", 90, "commun", { style: "demi", color: "#c9a227" }),
  it("yeux", "retro", "Monture épaisse", 110, "rare", { style: "retro", color: "#1a1a1c" }),
  it("yeux", "retro-jaune", "Monture épaisse jaune", 140, "rare", { style: "retro", color: "#ffc700" }),
  it("yeux", "aviateur", "Aviateur", 160, "rare", { style: "aviateur", color: "#c9a227", color2: "#3a2a0a" }),
  it("yeux", "masque", "Lunettes-masque de soudeur", 200, "epique", { style: "masque", color: "#1a1a1c", color2: "#1d2a10" }),
  it("yeux", "visiere", "Visière jaune", 250, "epique", { style: "visiere", color: "#ffc700" }),
  it("yeux", "visiere-rouge", "Visière rouge", 250, "epique", { style: "visiere", color: "#d8322a" }),
  it("yeux", "cyber", "Lunettes à LED", 400, "epique", { style: "cyber", color: "#ffc700" }),
  it("yeux", "or", "Lunettes d'or", 500, "legendaire", { style: "rondes", color: "#e0b43a" }),
  // Oreilles.
  it("oreilles", "aucun", "Rien", 0, "commun"),
  it("oreilles", "clou-argent", "Clous argent", 50, "commun", { style: "clou", color: "#c8ccd2" }),
  it("oreilles", "clou-or", "Clous dorés", 50, "commun", { style: "clou", color: "#e0b43a" }),
  it("oreilles", "crayon", "Crayon derrière l'oreille", 60, "commun", { style: "crayon", color: "#ffc700" }),
  it("oreilles", "anneau-or", "Anneaux dorés", 80, "commun", { style: "anneau", color: "#e0b43a" }),
  it("oreilles", "ecarteur", "Écarteurs noirs", 90, "commun", { style: "ecarteur", color: "#1a1a1c" }),
  it("oreilles", "anneaux", "Doubles anneaux", 100, "rare", { style: "anneaux", color: "#c8ccd2" }),
  it("oreilles", "oreillette", "Oreillette", 120, "rare", { style: "oreillette", color: "#1a1a1c" }),
  it("oreilles", "eclair", "Pendants éclair", 150, "rare", { style: "eclair", color: "#ffc700" }),
  it("oreilles", "diode-rouge", "LED rouges", 180, "rare", { style: "diode", color: "#d8322a" }),
  it("oreilles", "diode-jaune", "LED jaunes", 180, "rare", { style: "diode", color: "#ffc700" }),
  it("oreilles", "resistance", "Résistances pendantes", 220, "epique", { style: "resistance", color: "#d8c08a" }),
  // Cou.
  it("cou", "echarpe-noire", "Écharpe noire", 100, "rare", { style: "echarpe", color: "#1a1a1c", color2: "#55555c" }),
  it("cou", "noeud-noir", "Nœud papillon noir", 90, "commun", { style: "noeud", color: "#1a1a1c" }),
  it("cou", "noeud-jaune", "Nœud papillon jaune", 90, "commun", { style: "noeud", color: "#ffc700" }),
  it("cou", "cravate-noire", "Cravate noire", 80, "commun", { style: "cravate", color: "#1a1a1c" }),
  it("cou", "cravate-bordeaux", "Cravate bordeaux", 80, "commun", { style: "cravate", color: "#6e2433" }),
  it("cou", "cravate-rayee", "Cravate rayée jaune", 120, "rare", { style: "cravate", color: "#ffc700", color2: "#1a1a1c" }),
  it("cou", "bandana-rouge", "Bandana au cou rouge", 80, "commun", { style: "bandana-cou", color: "#c0392b" }),
  it("cou", "bandana-jaune", "Bandana au cou jaune", 80, "commun", { style: "bandana-cou", color: "#ffc700" }),
  it("cou", "chaine-cuivre", "Chaîne en cuivre", 150, "rare", { style: "chaine", color: "#b87333" }),
  it("cou", "ferrite", "Collier de ferrites", 180, "rare", { style: "ferrite", color: "#2a2a2e", desc: "Ça filtre les parasites. Paraît-il." }),
  it("cou", "pendentif", "Pendentif éclair", 200, "epique", { style: "pendentif", color: "#ffc700" }),
  it("cou", "cable", "Rallonge autour du cou", 220, "epique", { style: "cable", color: "#ffc700", color2: "#1a1a1c" }),
  it("cou", "chaine-or", "Chaîne en or", 400, "epique", { style: "chaine", color: "#e0b43a" }),
  // Poitrine.
  it("poitrine", "aucun", "Rien", 0, "commun"),
  it("poitrine", "stylos", "Stylos dans la poche", 60, "commun", { style: "stylos", color: "#1a1a1c", color2: "#ffc700" }),
  it("poitrine", "badge", "Badge Ω", 60, "commun", { style: "badge", color: "#c9a227", color2: "#1a1a1c" }),
  it("poitrine", "pin", "Pin's éclair", 70, "commun", { style: "pin", color: "#ffc700" }),
  it("poitrine", "etiquette", "Étiquette OHMNIA", 70, "commun", { style: "etiquette", color: "#ecebe6", color2: "#1a1a1c" }),
  it("poitrine", "porte-badge", "Porte-badge", 90, "commun", { style: "porte-badge", color: "#ffc700", color2: "#1a1a1c" }),
  it("poitrine", "testeur", "Tournevis testeur", 120, "rare", { style: "testeur", color: "#ffc700" }),
  it("poitrine", "habilitation", "Titre d'habilitation B2V", 150, "rare", { style: "habilitation", color: "#ffc700", color2: "#1a1a1c", desc: "Chargé de travaux sous tension… en simulation." }),
  it("poitrine", "insigne", "Étoile d'or", 500, "legendaire", { style: "insigne", color: "#e0b43a" }),
  // Poignet.
  it("poignet", "aucun", "Rien", 0, "commun"),
  it("poignet", "perles", "Bracelet de perles", 70, "commun", { style: "perles", color: "#1a1a1c", color2: "#ffc700" }),
  it("poignet", "montre", "Montre", 80, "commun", { style: "montre", color: "#c8ccd2", color2: "#1a1a1c" }),
  it("poignet", "cuivre", "Joncs en cuivre", 90, "commun", { style: "cuivre", color: "#b87333" }),
  it("poignet", "antistatique", "Bracelet antistatique", 100, "commun", { style: "antistatique", color: "#1a1a1c", color2: "#ffc700", desc: "Relié à la masse, comme il se doit." }),
  it("poignet", "cloute", "Bracelet clouté", 120, "rare", { style: "cloute", color: "#c8ccd2", color2: "#1a1a1c" }),
  it("poignet", "connectee", "Montre connectée", 150, "rare", { style: "connectee", color: "#ffc700", color2: "#1a1a1c" }),
  it("poignet", "led", "Bracelet lumineux", 200, "epique", { style: "led", color: "#ffc700" }),
  it("poignet", "montre-or", "Montre en or", 300, "epique", { style: "montre", color: "#e0b43a", color2: "#5a3a22" }),
  it("poignet", "dore", "Bracelet d'or", 600, "legendaire", { style: "dore", color: "#e0b43a" }),
  // Dos.
  it("dos", "aucun", "Rien", 0, "commun"),
  it("dos", "sac-noir", "Sac à dos noir", 100, "commun", { style: "sac", color: "#1f1f22", color2: "#55555c" }),
  it("dos", "sac-jaune", "Sac à dos jaune", 140, "rare", { style: "sac", color: "#ffc700", color2: "#1a1a1c" }),
  it("dos", "enrouleur", "Enrouleur de câble", 200, "epique", { style: "enrouleur", color: "#ffc700", color2: "#1a1a1c" }),
  it("dos", "batterie", "Batterie dorsale", 220, "epique", { style: "batterie", color: "#2a2a2e", color2: "#ffc700" }),
  it("dos", "pile", "Pile 9 V géante", 260, "epique", { style: "pile", color: "#ffc700", color2: "#1a1a1c" }),
  it("dos", "solaire", "Panneau solaire", 300, "epique", { style: "solaire", color: "#141416", color2: "#c9a227" }),
  it("dos", "cape-noire", "Cape noire et jaune", 350, "epique", { style: "cape", color: "#1a1a1c", color2: "#ffc700" }),
  it("dos", "cape-rouge", "Cape rouge", 350, "epique", { style: "cape", color: "#8a2a24", color2: "#1a1a1c" }),
  it("dos", "tesla", "Bobine Tesla", 800, "legendaire", { style: "tesla", color: "#b87333", desc: "Elle crépite. Ne pas toucher." }),
  it("dos", "ailes", "Ailes de circuit imprimé", 900, "legendaire", { style: "ailes", color: "#2f5a36", color2: "#e0b43a" }),
  // Effets.
  it("aura", "aucun", "Aucun", 0, "commun"),
  it("aura", "lucioles", "Lucioles", 300, "epique", { style: "lucioles", color: "#ffc700", color2: "#fff3a0" }),
  it("aura", "etincelles", "Étincelles", 400, "epique", { style: "etincelles", color: "#ffc700", color2: "#ffffff" }),
  it("aura", "halo", "Halo", 450, "epique", { style: "halo", color: "#ffc700" }),
  it("aura", "electrons", "Orbite d'électrons", 600, "legendaire", { style: "electrons", color: "#ffc700", color2: "#c9a227" }),
  it("aura", "omega", "Ω flottant", 650, "legendaire", { style: "omega", color: "#ffc700" }),
  it("aura", "eclairs", "Éclairs", 700, "legendaire", { style: "eclairs", color: "#fff3a0" }),
  it("aura", "champ", "Champ magnétique", 750, "legendaire", { style: "champ", color: "#ffc700", color2: "#d9702a" }),

  // ── Nouveautés v4.33 : encore plus de choix ──
  it("coupe", "herisson", "Hérisson", 140, "rare", { style: "herisson" }),
  it("coupe", "chignon-bas", "Chignon bas", 110, "rare", { style: "chignon-bas" }),
  it("coupe", "queue-haute", "Queue haute", 130, "rare", { style: "queue-haute" }),
  it("coupe", "ondulee", "Longue ondulée", 160, "epique", { style: "ondulee" }),
  it("cheveux", "miel", "Miel", 60, "commun", { color: "#b8863a" }),
  it("cheveux", "acajou", "Acajou", 80, "commun", { color: "#5a2216" }),
  it("cheveux", "cendre", "Blond cendré", 80, "commun", { color: "#b8ab8a" }),
  it("cheveux", "anthracite", "Anthracite", 80, "commun", { color: "#3a3a40" }),
  it("cheveux", "corail", "Corail", 140, "rare", { color: "#e8685a" }),
  it("cheveux", "lilas", "Lilas", 140, "rare", { color: "#a888c8" }),
  it("cheveux", "menthe", "Menthe", 140, "rare", { color: "#7ac89a" }),
  it("regard", "noisette-clair", "Noisette clair", 40, "commun", { color: "#a8783a" }),
  it("regard", "olive", "Olive", 60, "commun", { color: "#6b6a3a" }),
  it("regard", "violet", "Violets", 150, "rare", { color: "#7a4aa8" }),
  it("regard", "rouge-lumineux", "Rouge lumineux", 300, "epique", { color: "#ff3a2a", style: "lumineux" }),
  it("expression", "rieur", "Rieur", 80, "commun", { style: "rieur" }),
  it("expression", "bisou", "Bisou", 80, "commun", { style: "bisou" }),
  it("expression", "boude", "Boudeur", 60, "commun", { style: "boude" }),
  it("visage", "pointe", "Barbiche", 110, "rare", { style: "pointe" }),
  it("visage", "rouflaquettes", "Rouflaquettes", 150, "rare", { style: "rouflaquettes" }),
  it("marque", "eclair-rouge", "Éclair rouge", 200, "epique", { style: "eclair", color: "#d8322a" }),
  it("marque", "guerre-noire", "Traits noirs", 100, "rare", { style: "guerre", color: "#1a1a1c" }),
  it("marque", "joues-orange", "Joues hâlées", 40, "commun", { style: "joues", color: "#d9702a" }),
  it("marque", "pansement-noir", "Pansement noir", 80, "commun", { style: "pansement", color: "#2a2a2e" }),
  it("haut", "tshirt-vert", "T-shirt vert", 60, "commun", { style: "tshirt", color: "#3f8a63" }),
  it("haut", "tshirt-orange", "T-shirt orange", 60, "commun", { style: "tshirt", color: "#d9702a" }),
  it("haut", "tshirt-bordeaux", "T-shirt bordeaux", 60, "commun", { style: "tshirt", color: "#6e2433" }),
  it("haut", "logo-rouge", "T-shirt Ω rouge", 90, "commun", { style: "logo", color: "#8a2a24", color2: "#ffc700" }),
  it("haut", "debardeur-jaune", "Débardeur jaune", 50, "commun", { style: "debardeur", color: "#ffc700" }),
  it("haut", "polo-vert", "Polo vert", 70, "commun", { style: "polo", color: "#3f8a63" }),
  it("haut", "raye-rouge", "Marinière rouge et noire", 100, "rare", { style: "raye", color: "#1a1a1c", color2: "#c0392b" }),
  it("haut", "colroule-jaune", "Col roulé jaune", 130, "rare", { style: "colroule", color: "#ffc700" }),
  it("haut", "sweat-gris", "Sweat gris chiné", 90, "commun", { style: "sweat", color: "#7a7a80" }),
  it("haut", "zip-bordeaux", "Sweat zippé bordeaux", 120, "rare", { style: "zip", color: "#6e2433", color2: "#ffc700" }),
  it("haut", "carreaux-vert", "Chemise à carreaux verte", 130, "rare", { style: "carreaux", color: "#2f5a36", color2: "#1a1a1c" }),
  it("haut", "chemise-noire", "Chemise noire", 110, "rare", { style: "chemise", color: "#1f1f22" }),
  it("haut", "veste-cuir-rouge", "Veste en cuir rouge", 300, "epique", { style: "veste", color: "#6e1a16", color2: "#1a1a1c" }),
  it("haut", "blouse-jaune", "Blouse jaune", 240, "epique", { style: "blouse", color: "#ffc700", color2: "#1a1a1c" }),
  it("haut", "doudoune-rouge", "Doudoune rouge", 220, "epique", { style: "doudoune", color: "#a8322a", color2: "#1a1a1c" }),
  it("haut", "tablier-noir", "Tablier de cuir noir", 260, "epique", { style: "tablier", color: "#1f1f22", color2: "#ffc700" }),
  it("haut", "maillot-jaune", "Maillot Ohmnia jaune", 300, "epique", { style: "maillot", color: "#ffc700", color2: "#1a1a1c" }),
  it("pantalon", "jean-jaune", "Jean noir surpiqué jaune", 80, "commun", { style: "droit", color: "#1a1a1c", color2: "#ffc700" }),
  it("pantalon", "cargo-bordeaux", "Cargo bordeaux", 110, "rare", { style: "cargo", color: "#5e2230" }),
  it("pantalon", "short-cargo", "Short gris", 50, "commun", { style: "short", color: "#55555c" }),
  it("pantalon", "survet-vert", "Survêtement vert", 120, "rare", { style: "survet", color: "#2f5a36", color2: "#ffc700" }),
  it("pantalon", "jupe-rouge", "Jupe rouge", 90, "commun", { style: "jupe", color: "#8a2a24" }),
  it("pantalon", "salopette-noire", "Salopette noire", 180, "epique", { style: "salopette", color: "#1f1f22" }),
  it("ceinture", "verte", "Sangle verte", 70, "commun", { style: "simple", color: "#3f8a63", color2: "#1a1a1c" }),
  it("ceinture", "rayee-rouge", "Sangle rayée rouge", 100, "rare", { style: "rayee", color: "#c0392b", color2: "#1a1a1c" }),
  it("ceinture", "etui-jaune", "Étui à multimètre jaune", 180, "rare", { style: "etui", color: "#1a1a1c", color2: "#ffc700" }),
  it("ceinture", "led-rouge", "Ceinture lumineuse rouge", 300, "epique", { style: "led", color: "#1a1a1c", color2: "#ff3a2a" }),
  it("chaussures", "basket-orange", "Baskets orange", 80, "commun", { style: "basket", color: "#d9702a", color2: "#1a1a1c" }),
  it("chaussures", "basket-bordeaux", "Baskets bordeaux", 80, "commun", { style: "basket", color: "#6e2433", color2: "#f2f2f2" }),
  it("chaussures", "securite-jaune", "Sécurité jaunes", 120, "rare", { style: "securite", color: "#ffc700", color2: "#1a1a1c" }),
  it("chaussures", "montante-grise", "Montantes grises", 150, "rare", { style: "montante", color: "#55555c", color2: "#ffc700" }),
  it("chaussures", "ville-bordeaux", "Derbies bordeaux", 160, "rare", { style: "ville", color: "#5e2230", color2: "#2a1a10" }),
  it("chaussures", "botte-noire", "Bottes noires", 180, "rare", { style: "botte", color: "#141416", color2: "#55555c" }),
  it("mains", "nitrile-jaune", "Gants nitrile jaunes", 40, "commun", { style: "nitrile", color: "#ffc700" }),
  it("mains", "nitrile-rouge", "Gants nitrile rouges", 40, "commun", { style: "nitrile", color: "#c0392b" }),
  it("mains", "mitaines-rouges", "Mitaines rouges", 90, "commun", { style: "mitaines", color: "#8a2a24", color2: "#1a1a1c" }),
  it("mains", "travail-gris", "Gants de travail gris", 80, "commun", { style: "travail", color: "#6a6a70", color2: "#ffc700" }),
  it("mains", "soudeur-noir", "Gants de soudeur noirs", 180, "rare", { style: "soudeur", color: "#2a2a2e", color2: "#ffc700" }),
  it("tete", "casquette-verte", "Casquette verte", 60, "commun", { style: "casquette", color: "#2f5a36" }),
  it("tete", "casquette-bicolore", "Casquette jaune et noire", 90, "commun", { style: "casquette", color: "#1a1a1c", color2: "#ffc700" }),
  it("tete", "envers-rouge", "Casquette rouge à l'envers", 90, "commun", { style: "envers", color: "#c0392b" }),
  it("tete", "bonnet-vert", "Bonnet vert", 100, "rare", { style: "bonnet", color: "#2f5a36", color2: "#ffc700" }),
  it("tete", "bandana-jaune", "Bandana jaune", 90, "commun", { style: "bandana", color: "#ffc700", color2: "#1a1a1c" }),
  it("tete", "bob-jaune", "Bob jaune", 130, "rare", { style: "bob", color: "#ffc700" }),
  it("tete", "beret-jaune", "Béret jaune", 140, "rare", { style: "beret", color: "#ffc700" }),
  it("tete", "chantier-rouge", "Casque de chantier rouge", 150, "rare", { style: "chantier", color: "#c0392b" }),
  it("tete", "chapeau-bordeaux", "Chapeau bordeaux", 220, "epique", { style: "chapeau", color: "#5e2230", color2: "#c9a227" }),
  it("tete", "haut-de-forme-or", "Haut-de-forme doré", 700, "legendaire", { style: "haut-de-forme", color: "#c9a227", color2: "#1a1a1c" }),
  it("tete", "helice-rouge", "Casquette à hélice rouge", 450, "epique", { style: "helice", color: "#c0392b", color2: "#ffc700" }),
  it("yeux", "rondes-rouges", "Lunettes rondes rouges", 90, "rare", { style: "rondes", color: "#c0392b" }),
  it("yeux", "carrees-jaunes", "Lunettes carrées jaunes", 90, "rare", { style: "carrees", color: "#ffc700" }),
  it("yeux", "soleil-or", "Solaires dorées", 200, "epique", { style: "soleil", color: "#c9a227" }),
  it("yeux", "aviateur-noir", "Aviateur noir", 160, "rare", { style: "aviateur", color: "#1a1a1c", color2: "#1a1a1c" }),
  it("yeux", "cyber-rouge", "Lunettes à LED rouges", 400, "epique", { style: "cyber", color: "#ff3a2a" }),
  it("yeux", "demi-noires", "Demi-lunes noires", 90, "commun", { style: "demi", color: "#1a1a1c" }),
  it("oreilles", "anneau-noir", "Anneaux noirs", 80, "commun", { style: "anneau", color: "#1a1a1c" }),
  it("oreilles", "clou-cuivre", "Clous cuivre", 50, "commun", { style: "clou", color: "#b87333" }),
  it("oreilles", "crayon-rouge", "Crayon rouge", 60, "commun", { style: "crayon", color: "#c0392b" }),
  it("oreilles", "eclair-or", "Pendants éclair dorés", 220, "epique", { style: "eclair", color: "#e0b43a" }),
  it("oreilles", "diode-verte", "LED vertes", 180, "rare", { style: "diode", color: "#3fc85a" }),
  it("cou", "echarpe-rouge", "Écharpe rouge et noire", 100, "rare", { style: "echarpe", color: "#c0392b", color2: "#1a1a1c" }),
  it("cou", "noeud-bordeaux", "Nœud papillon bordeaux", 90, "commun", { style: "noeud", color: "#6e2433" }),
  it("cou", "cravate-verte", "Cravate verte", 80, "commun", { style: "cravate", color: "#2f5a36" }),
  it("cou", "cravate-rouge-rayee", "Cravate rayée rouge", 120, "rare", { style: "cravate", color: "#c0392b", color2: "#1a1a1c" }),
  it("cou", "bandana-noir", "Bandana au cou noir", 80, "commun", { style: "bandana-cou", color: "#1a1a1c" }),
  it("cou", "cable-rouge", "Rallonge rouge", 220, "epique", { style: "cable", color: "#c0392b", color2: "#1a1a1c" }),
  it("cou", "medaille-argent", "Médaille d'argent", 300, "epique", { style: "medaille", color: "#c8ccd2", color2: "#1a1a1c" }),
  it("poitrine", "badge-argent", "Badge Ω argent", 60, "commun", { style: "badge", color: "#c8ccd2", color2: "#1a1a1c" }),
  it("poitrine", "pin-rouge", "Pin's éclair rouge", 70, "commun", { style: "pin", color: "#d8322a" }),
  it("poitrine", "stylos-rouges", "Stylos rouges", 60, "commun", { style: "stylos", color: "#c0392b", color2: "#ecebe6" }),
  it("poitrine", "porte-badge-noir", "Porte-badge noir", 90, "commun", { style: "porte-badge", color: "#1a1a1c", color2: "#ffc700" }),
  it("poitrine", "habilitation-br", "Titre d'habilitation BR", 150, "rare", { style: "habilitation", color: "#ecebe6", color2: "#c0392b" }),
  it("poitrine", "insigne-argent", "Étoile d'argent", 300, "epique", { style: "insigne", color: "#c8ccd2" }),
  it("poignet", "montre-noire", "Montre noire", 80, "commun", { style: "montre", color: "#2a2a2e", color2: "#ffc700" }),
  it("poignet", "connectee-rouge", "Montre connectée rouge", 150, "rare", { style: "connectee", color: "#ff3a2a" }),
  it("poignet", "perles-rouges", "Perles rouges", 70, "commun", { style: "perles", color: "#c0392b", color2: "#1a1a1c" }),
  it("poignet", "antistatique-jaune", "Bracelet antistatique jaune", 100, "commun", { style: "antistatique", color: "#ffc700", color2: "#1a1a1c" }),
  it("poignet", "led-rouge", "Bracelet lumineux rouge", 200, "epique", { style: "led", color: "#ff3a2a" }),
  it("dos", "sac-rouge", "Sac à dos rouge", 140, "rare", { style: "sac", color: "#8a2a24", color2: "#1a1a1c" }),
  it("dos", "sac-vert", "Sac à dos kaki", 120, "commun", { style: "sac", color: "#5a5a32", color2: "#1a1a1c" }),
  it("dos", "enrouleur-rouge", "Enrouleur rouge", 200, "epique", { style: "enrouleur", color: "#c0392b", color2: "#1a1a1c" }),
  it("dos", "pile-noire", "Pile 9 V noire", 260, "epique", { style: "pile", color: "#c0392b", color2: "#141416" }),
  it("dos", "cape-or", "Cape dorée", 700, "legendaire", { style: "cape", color: "#c9a227", color2: "#1a1a1c" }),
  it("dos", "ailes-or", "Ailes d'or", 900, "legendaire", { style: "ailes", color: "#8a6a1a", color2: "#ffe680" }),
  it("aura", "halo-rouge", "Halo rouge", 450, "epique", { style: "halo", color: "#ff3a2a" }),
  it("aura", "lucioles-vertes", "Lucioles vertes", 300, "epique", { style: "lucioles", color: "#7ae07a", color2: "#ffc700" }),
  it("aura", "etincelles-rouges", "Étincelles rouges", 400, "epique", { style: "etincelles", color: "#ff3a2a", color2: "#ffc700" }),
  it("aura", "champ-rouge", "Champ rouge", 750, "legendaire", { style: "champ", color: "#ff3a2a", color2: "#ffc700" }),

  // Breadboards.
  it("plaque", "blanche", "Blanche classique", 0, "commun", { color: "#f1efe8", color2: "#1b1b1e" }),
  it("plaque", "noire", "Noire mate", 150, "rare", { color: "#202024", color2: "#6a6a70" }),
  it("plaque", "jaune", "Jaune Ohmnia", 200, "rare", { color: "#ffc700", color2: "#1b1b1e" }),
  it("plaque", "rouge", "Rouge", 150, "rare", { color: "#b8322a", color2: "#1b1b1e" }),
  it("plaque", "verte", "Verte", 150, "rare", { color: "#3f8a3f", color2: "#101410" }),
  it("plaque", "fumee", "Transparente fumée", 300, "epique", { color: "#bdbdb8", color2: "#2a2a2e", style: "verre" }),
  it("plaque", "bordeaux", "Bordeaux", 150, "rare", { color: "#6e2433", color2: "#1b1b1e" }),
  it("plaque", "orange", "Orange", 150, "rare", { color: "#d9702a", color2: "#1b1b1e" }),
  it("plaque", "grise", "Gris acier", 120, "commun", { color: "#6a6a70", color2: "#1b1b1e" }),
  it("plaque", "or", "Plaquée or", 900, "legendaire", { color: "#d4a62a", color2: "#3a2a0a", style: "metal" }),

  // Tapis.
  it("tapis", "gris", "Antistatique gris", 0, "commun", { color: "#2a2a2e", color2: "#3a3a40" }),
  it("tapis", "noir", "Noir mat", 80, "commun", { color: "#151517", color2: "#222226" }),
  it("tapis", "vert", "Antistatique vert", 100, "commun", { color: "#2f5a3a", color2: "#3c6e48" }),
  it("tapis", "rouge", "Rouge", 100, "commun", { color: "#5a1f1f", color2: "#6e2a2a" }),
  it("tapis", "chantier", "Rayé jaune et noir", 200, "rare", { color: "#1a1a1c", color2: "#ffc700", style: "rayures" }),
  it("tapis", "damier", "Damier", 200, "rare", { color: "#1a1a1c", color2: "#e8e6e0", style: "damier" }),
  it("tapis", "cuivre", "Cuivre brossé", 350, "epique", { color: "#a8683a", color2: "#c07a44", style: "metal" }),
  it("tapis", "bordeaux", "Bordeaux", 100, "commun", { color: "#3a1418", color2: "#4a1c22" }),
  it("tapis", "rayures-rouges", "Rayé rouge et noir", 200, "rare", { color: "#1a1a1c", color2: "#c0392b", style: "rayures" }),
  it("tapis", "damier-jaune", "Damier jaune", 220, "rare", { color: "#1a1a1c", color2: "#ffc700", style: "damier" }),
  it("tapis", "circuit", "Circuit imprimé", 450, "epique", { color: "#1f3a24", color2: "#e0b43a", style: "pcb" }),

  // Tables.
  it("table", "chene", "Chêne", 0, "commun", { color: "#5a4632" }),
  it("table", "noyer", "Noyer", 100, "commun", { color: "#3a2a1e" }),
  it("table", "clair", "Bois clair", 100, "commun", { color: "#9a7a52" }),
  it("table", "metal", "Acier", 200, "rare", { color: "#6a6a72", style: "metal" }),
  it("table", "beton", "Béton ciré", 200, "rare", { color: "#77736c" }),
  it("table", "laque", "Laque noire", 300, "epique", { color: "#141416", style: "laque" }),
  it("table", "acajou", "Acajou", 150, "rare", { color: "#4a1e14" }),
  it("table", "laque-rouge", "Laque rouge", 300, "epique", { color: "#6e1a16", style: "laque" }),
  it("table", "cuivre", "Cuivre", 400, "epique", { color: "#a8683a", style: "metal" }),
  it("table", "jaune", "Établi jaune", 300, "epique", { color: "#d9a800", style: "laque" }),

  // Décors : le mur derrière le poste.
];

export const ITEM: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export const itemsOf = (slot: Slot) => ITEMS.filter((i) => i.slot === slot);

export const LOOK_DEFAUT: Look = {
  peau: "peau-2", cheveux: "cheveux-chatain", coupe: "coupe-courte", regard: "regard-brun", expression: "expression-sourire", visage: "visage-aucun", marque: "marque-aucun",
  haut: "haut-tshirt-noir", pantalon: "pantalon-noir", ceinture: "ceinture-noire", chaussures: "chaussures-basket-noire", mains: "mains-aucun",
  tete: "tete-aucun", yeux: "yeux-aucun", oreilles: "oreilles-aucun", cou: "cou-aucun", poitrine: "poitrine-aucun", poignet: "poignet-aucun", dos: "dos-aucun", aura: "aura-aucun",
};
export const SETUP_DEFAUT: Setup = { plaque: "plaque-blanche", tapis: "tapis-gris", table: "table-chene" };

/** Un article d'un emplacement, ou celui par défaut si l'id est inconnu (sauvegarde ancienne). */
export function itemFor(slot: Slot, id: string | undefined): Item {
  const x = id ? ITEM[id] : undefined;
  if (x && x.slot === slot) return x;
  const d = (slot in LOOK_DEFAUT ? LOOK_DEFAUT[slot as SlotPerso] : SETUP_DEFAUT[slot as SlotPoste]);
  return ITEM[d];
}

export const lookOf = (l?: Partial<Look>): Look => {
  const look = Object.fromEntries(SLOTS_PERSO.map(({ slot }) => [slot, itemFor(slot, l?.[slot]).id])) as unknown as Look;
  if (l?.forme && Object.keys(l.forme).length) look.forme = { ...l.forme };
  return look;
};
export const setupOf = (s?: Partial<Setup>): Setup => Object.fromEntries(SLOTS_POSTE.map(({ slot }) => [slot, itemFor(slot, s?.[slot]).id])) as unknown as Setup;
