/**
 * La boutique : tout ce qui habille ton personnage et ton poste de travail dans la simu 3D.
 * Chaque article appartient à un emplacement (coupe, haut, plaque…). Les articles à 0 cr
 * sont acquis d'office. Une apparence (Look) et un poste (Setup) ne sont que des ids d'articles :
 * les bots du versus s'habillent dans le même catalogue, ce qui permet de voir leurs choix en face.
 */

export type SlotPerso = "peau" | "cheveux" | "coupe" | "haut" | "tete" | "yeux" | "visage" | "cou";
export type SlotPoste = "plaque" | "tapis" | "table" | "decor";
export type Slot = SlotPerso | SlotPoste;
export type Rarete = "commun" | "rare" | "epique" | "legendaire";

export interface Item {
  id: string;
  slot: Slot;
  nom: string;
  prix: number;
  rarete: Rarete;
  /** Couleur principale (cheveux, vêtement, plaque, tapis…). */
  color?: string;
  /** Seconde couleur (trous de la plaque, rayures, motif). */
  color2?: string;
  /** Forme : style de coupe, de haut, de chapeau… lu par le moteur 3D. */
  style?: string;
  desc?: string;
}

export interface Look { peau: string; cheveux: string; coupe: string; haut: string; tete: string; yeux: string; visage: string; cou: string }
export interface Setup { plaque: string; tapis: string; table: string; decor: string }

export const SLOTS_PERSO: { slot: SlotPerso; nom: string }[] = [
  { slot: "coupe", nom: "Coupe" },
  { slot: "cheveux", nom: "Couleur de cheveux" },
  { slot: "peau", nom: "Teint" },
  { slot: "haut", nom: "Vêtement" },
  { slot: "tete", nom: "Couvre-chef" },
  { slot: "yeux", nom: "Lunettes" },
  { slot: "visage", nom: "Barbe et moustache" },
  { slot: "cou", nom: "Accessoire" },
];
export const SLOTS_POSTE: { slot: SlotPoste; nom: string }[] = [
  { slot: "plaque", nom: "Breadboard" },
  { slot: "tapis", nom: "Tapis" },
  { slot: "table", nom: "Table" },
  { slot: "decor", nom: "Décor" },
];

export const RARETES: Record<Rarete, string> = { commun: "Commun", rare: "Rare", epique: "Épique", legendaire: "Légendaire" };

const it = (slot: Slot, id: string, nom: string, prix: number, rarete: Rarete, o: Partial<Item> = {}): Item => ({ id: `${slot}-${id}`, slot, nom, prix, rarete, ...o });

export const ITEMS: Item[] = [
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
  it("haut", "blouse", "Blouse de labo", 200, "epique", { style: "blouse", color: "#f2f1ec" }),
  it("haut", "gilet-hv", "Gilet haute visibilité", 220, "epique", { style: "gilet", color: "#d8f22a", color2: "#c8ccd2" }),
  it("haut", "veste-cuir", "Veste en cuir", 300, "epique", { style: "chemise", color: "#2a1d14" }),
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
  it("cou", "tablier-noir", "Tablier d'atelier", 0, "commun", { style: "tablier", color: "#1a1a1c" }),
  it("cou", "tablier-cuir", "Tablier en cuir", 120, "rare", { style: "tablier", color: "#6b4226" }),
  it("cou", "tablier-jaune", "Tablier jaune", 120, "rare", { style: "tablier", color: "#ffc700" }),
  it("cou", "echarpe", "Écharpe jaune et noire", 100, "rare", { style: "echarpe", color: "#ffc700", color2: "#1a1a1c" }),
  it("cou", "noeud", "Nœud papillon", 90, "commun", { style: "noeud", color: "#c0392b" }),
  it("cou", "casque-cou", "Casque autour du cou", 150, "rare", { style: "casque-cou", color: "#1f1f22", color2: "#ffc700" }),
  it("cou", "medaille", "Médaille d'or", 500, "legendaire", { style: "medaille", color: "#e0b43a", desc: "Champion de l'établi." }),

  // Breadboards.
  it("plaque", "blanche", "Blanche classique", 0, "commun", { color: "#f1efe8", color2: "#1b1b1e" }),
  it("plaque", "noire", "Noire mate", 150, "rare", { color: "#202024", color2: "#6a6a70" }),
  it("plaque", "jaune", "Jaune Ohmnia", 200, "rare", { color: "#ffc700", color2: "#1b1b1e" }),
  it("plaque", "rouge", "Rouge", 150, "rare", { color: "#b8322a", color2: "#1b1b1e" }),
  it("plaque", "verte", "Verte", 150, "rare", { color: "#3f8a3f", color2: "#101410" }),
  it("plaque", "fumee", "Transparente fumée", 300, "epique", { color: "#bdbdb8", color2: "#2a2a2e", style: "verre" }),
  it("plaque", "or", "Plaquée or", 900, "legendaire", { color: "#d4a62a", color2: "#3a2a0a", style: "metal" }),

  // Tapis.
  it("tapis", "gris", "Antistatique gris", 0, "commun", { color: "#2a2a2e", color2: "#3a3a40" }),
  it("tapis", "noir", "Noir mat", 80, "commun", { color: "#151517", color2: "#222226" }),
  it("tapis", "vert", "Antistatique vert", 100, "commun", { color: "#2f5a3a", color2: "#3c6e48" }),
  it("tapis", "rouge", "Rouge", 100, "commun", { color: "#5a1f1f", color2: "#6e2a2a" }),
  it("tapis", "chantier", "Rayé jaune et noir", 200, "rare", { color: "#1a1a1c", color2: "#ffc700", style: "rayures" }),
  it("tapis", "damier", "Damier", 200, "rare", { color: "#1a1a1c", color2: "#e8e6e0", style: "damier" }),
  it("tapis", "cuivre", "Cuivre brossé", 350, "epique", { color: "#a8683a", color2: "#c07a44", style: "metal" }),
  it("tapis", "circuit", "Circuit imprimé", 450, "epique", { color: "#1f3a24", color2: "#e0b43a", style: "pcb" }),

  // Tables.
  it("table", "chene", "Chêne", 0, "commun", { color: "#5a4632" }),
  it("table", "noyer", "Noyer", 100, "commun", { color: "#3a2a1e" }),
  it("table", "clair", "Bois clair", 100, "commun", { color: "#9a7a52" }),
  it("table", "metal", "Acier", 200, "rare", { color: "#6a6a72", style: "metal" }),
  it("table", "beton", "Béton ciré", 200, "rare", { color: "#77736c" }),
  it("table", "laque", "Laque noire", 300, "epique", { color: "#141416", style: "laque" }),
  it("table", "jaune", "Établi jaune", 300, "epique", { color: "#d9a800", style: "laque" }),

  // Décors : le mur derrière le poste.
  it("decor", "atelier", "Atelier sombre", 0, "commun", { color: "#1c1c1f", style: "atelier" }),
  it("decor", "garage", "Garage", 250, "rare", { color: "#2a241c", style: "garage" }),
  it("decor", "labo", "Laboratoire", 300, "rare", { color: "#cfcfc8", style: "labo" }),
  it("decor", "chantier", "Chantier", 300, "rare", { color: "#55534e", style: "chantier" }),
  it("decor", "studio", "Studio radio", 400, "epique", { color: "#1e1e21", style: "studio" }),
  it("decor", "neon", "Néons", 500, "epique", { color: "#0c0c0e", style: "neon" }),
  it("decor", "centrale", "Centrale électrique", 900, "legendaire", { color: "#16161a", style: "centrale", desc: "Arcs électriques et transformateurs." }),
];

export const ITEM: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export const itemsOf = (slot: Slot) => ITEMS.filter((i) => i.slot === slot);

export const LOOK_DEFAUT: Look = { peau: "peau-2", cheveux: "cheveux-chatain", coupe: "coupe-courte", haut: "haut-tshirt-noir", tete: "tete-aucun", yeux: "yeux-aucun", visage: "visage-aucun", cou: "cou-tablier-noir" };
export const SETUP_DEFAUT: Setup = { plaque: "plaque-blanche", tapis: "tapis-gris", table: "table-chene", decor: "decor-atelier" };

/** Un article d'un emplacement, ou celui par défaut si l'id est inconnu (sauvegarde ancienne). */
export function itemFor(slot: Slot, id: string | undefined): Item {
  const x = id ? ITEM[id] : undefined;
  if (x && x.slot === slot) return x;
  const d = (slot in LOOK_DEFAUT ? LOOK_DEFAUT[slot as SlotPerso] : SETUP_DEFAUT[slot as SlotPoste]);
  return ITEM[d];
}

export const lookOf = (l?: Partial<Look>): Look => Object.fromEntries(SLOTS_PERSO.map(({ slot }) => [slot, itemFor(slot, l?.[slot]).id])) as unknown as Look;
export const setupOf = (s?: Partial<Setup>): Setup => Object.fromEntries(SLOTS_POSTE.map(({ slot }) => [slot, itemFor(slot, s?.[slot]).id])) as unknown as Setup;
