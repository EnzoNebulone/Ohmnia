/**
 * La collection de composants : une carte par composant des niveaux 1 à 4, débloquée la première fois
 * qu'on le pose dans un schéma ou sur l'établi (ou qu'on réussit une mission qui l'utilise).
 */
import type { SKind } from "@/engine/schema";

export type Rarete = "commun" | "rare" | "epique" | "legendaire";
export const RARETES: Record<Rarete, string> = { commun: "Commun", rare: "Rare", epique: "Épique", legendaire: "Légendaire" };

export interface CarteComposant {
  /** Le composant du schéma (niveau 1), ou un modèle précis (bc547, bd139, hp8…). */
  id: string;
  /** Symbole dessiné sur la carte, s'il diffère de l'id. */
  sym?: SKind;
  /** Niveau où il entre en scène (1 par défaut). */
  level?: number;
  nom: string;
  /** Section de son niveau où il entre en scène. */
  section: number;
  rarete: Rarete;
  role: string;
  valeurs: string;
  /** Sens de branchement, brochage, repère. */
  sens: string;
  piege: string;
  /** À quoi il sert dans ta radio AM (niveau 1), ton ampli (niveau 2), ta radio nomade (niveau 3) ou ton studio (niveau 4). */
  radio: string;
}

export const COMPOSANTS: CarteComposant[] = [
  { id: "pile", nom: "Pile", section: 1, rarete: "commun", role: "La source : elle impose une tension entre ses bornes et fournit le courant que le circuit demande.", valeurs: "1,5 V (AA), 9 V (6LR61), 4,5 V. Une pile 9 V tient environ 500 mAh.", sens: "Le grand trait du symbole est le +. Sur la pile 9 V, la borne la plus petite est le +.", piege: "Elle n'est pas parfaite : sa résistance interne fait chuter la tension quand on tire du courant, et elle s'use.", radio: "Elle alimente le voyant et le module audio." },
  { id: "resistance", nom: "Résistance", section: 1, rarete: "commun", role: "Elle limite le courant et crée une chute de tension : U = R × I.", valeurs: "Série E12 : 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 × 10ⁿ Ω. Puissance courante 0,25 W.", sens: "Aucun sens. Les anneaux donnent la valeur, le doré ou l'argenté se lit à droite.", piege: "Sa puissance P = U × I doit rester sous sa limite, sinon elle chauffe et noircit.", radio: "Partout : limitation des LED, ponts diviseurs, résistance d'antenne, charge du détecteur." },
  { id: "led", nom: "LED", section: 1, rarete: "commun", role: "Une diode qui éclaire quand le courant la traverse dans le bon sens.", valeurs: "Seuil de 1,8 V (rouge) à 3 V (bleue, blanche). 5 à 20 mA suffisent.", sens: "Patte longue = anode (+). Côté plat du boîtier = cathode (−).", piege: "Jamais sans résistance en série : sans limitation, le courant monte et elle grille.", radio: "Le voyant de marche de la façade." },
  { id: "inter", nom: "Interrupteur", section: 1, rarete: "commun", role: "Il ouvre ou ferme un circuit : fermé, il laisse passer ; ouvert, plus rien ne circule.", valeurs: "Calibre en courant et en tension, par exemple 2 A sous 250 V.", sens: "Aucun sens pour un interrupteur simple.", piege: "Monté en parallèle sur la charge, il la court-circuite au lieu de l'allumer.", radio: "La mise en marche de la radio." },
  { id: "inverseur", nom: "Inverseur", section: 1, rarete: "rare", role: "Un interrupteur à trois bornes : le commun bascule d'une sortie à l'autre.", valeurs: "Même calibre qu'un interrupteur ; on le dit SPDT.", sens: "La borne du milieu est le commun.", piege: "Deux inverseurs reliés par deux fils font le va-et-vient : se tromper de borne commune casse tout.", radio: "Le choix entre deux sources ou deux voyants." },
  { id: "lampe", nom: "Lampe", section: 1, rarete: "commun", role: "Un filament qui chauffe et éclaire ; il se comporte à peu près comme une résistance.", valeurs: "Repérée par sa tension et sa puissance : 6 V 0,3 A, 12 V 5 W.", sens: "Aucun sens.", piege: "Froide, sa résistance est bien plus faible : le courant d'allumage est un pic.", radio: "La lampe frontale du club, pour travailler la nuit." },
  { id: "moteur", nom: "Moteur", section: 1, rarete: "commun", role: "Il transforme le courant en rotation ; inverser le courant inverse le sens.", valeurs: "Tension nominale et courant à vide ou bloqué.", sens: "Le sens de branchement choisit le sens de rotation.", piege: "C'est une bobine : à la coupure, il renvoie une surtension. Prévois une diode de roue libre.", radio: "Le ventilateur de la baie et le moteur d'antenne." },
  { id: "voltmetre", nom: "Voltmètre", section: 1, rarete: "commun", role: "Il mesure la tension entre deux points.", valeurs: "Très grande résistance d'entrée, 10 MΩ sur un multimètre.", sens: "En parallèle, aux bornes de ce qu'on mesure. Fil rouge côté +.", piege: "En série, il coupe le circuit : sa résistance énorme bloque le courant.", radio: "Contrôler chaque tension du montage." },
  { id: "amperemetre", nom: "Ampèremètre", section: 1, rarete: "commun", role: "Il mesure le courant qui le traverse.", valeurs: "Résistance presque nulle, protégé par un fusible interne.", sens: "En série : on ouvre le circuit pour le faire passer par l'appareil.", piege: "En parallèle sur la pile, il fait un court-circuit et grille son fusible.", radio: "Prouver la consommation de chaque module." },
  { id: "condensateur", nom: "Condensateur", section: 4, rarete: "rare", role: "Un réservoir de charges : il stocke de l'énergie et s'oppose aux variations rapides de tension.", valeurs: "Du pF au mF. Q = C × U ; constante de temps τ = R × C.", sens: "Céramique : aucun sens. Électrolytique : la bande indique le −.", piege: "Un électrolytique à l'envers ou au-delà de sa tension gonfle, voire éclate.", radio: "Liaison, filtrage, lissage de l'alimentation et charge du détecteur." },
  { id: "diode", nom: "Diode", section: 6, rarete: "rare", role: "Un clapet : elle laisse passer le courant dans un seul sens.", valeurs: "Seuil d'environ 0,6 V (1N4148, 1N4007).", sens: "La bague marque la cathode, la pointe du symbole.", piege: "Elle mange toujours environ 0,6 V de tension.", radio: "Le détecteur AM qui récupère le son." },
  { id: "zener", nom: "Diode zener", section: 6, rarete: "epique", role: "Montée à l'envers, elle tient une tension fixe : c'est une référence simple.", valeurs: "3,3 V, 5,1 V, 9,1 V… avec une résistance série qui limite son courant.", sens: "Cathode (bague) côté +, contrairement à une diode normale.", piege: "Sans résistance série, rien ne limite son courant et elle grille.", radio: "Une tension stable pour le module audio." },
  { id: "schottky", nom: "Diode Schottky", section: 6, rarete: "epique", role: "Une diode rapide au seuil bas, environ 0,3 V.", valeurs: "1N5819 : 1 A, 40 V.", sens: "Comme une diode : la bague marque la cathode.", piege: "Elle fuit plus qu'une diode normale en inverse, surtout à chaud.", radio: "La protection contre l'inversion de pile, sans perdre de tension." },
  { id: "bobine", nom: "Bobine", section: 5, rarete: "rare", role: "Elle stocke l'énergie dans un champ magnétique et s'oppose aux variations du courant.", valeurs: "Du µH au H. τ = L / R ; son fil a une petite résistance.", sens: "Aucun sens.", piege: "Couper brusquement son courant crée une surtension énorme.", radio: "La bobine d'antenne du circuit d'accord LC." },
  { id: "transfo", nom: "Transformateur", section: 5, rarete: "epique", role: "Deux bobines couplées : il abaisse ou élève une tension alternative.", valeurs: "Rapport de transformation, par exemple 230 V vers 12 V.", sens: "Primaire côté secteur, secondaire côté montage.", piege: "Il ne marche qu'en alternatif : en continu, le primaire n'est qu'un fil qui chauffe.", radio: "L'alimentation sur secteur de la radio." },
  { id: "gbf", nom: "Générateur de fonctions", section: 3, rarete: "rare", role: "Il produit un signal : sinus, carré ou triangle, à la fréquence et à l'amplitude choisies.", valeurs: "Du Hz au MHz, quelques volts crête, sortie 50 Ω.", sens: "La masse du GBF est reliée à celle du montage.", piege: "Amplitude crête ou crête à crête : un facteur 2 d'écart selon l'affichage.", radio: "Il simule l'antenne et les stations pendant les essais." },
  { id: "oscillo", nom: "Oscilloscope", section: 3, rarete: "epique", role: "Il trace la tension en fonction du temps : on voit enfin le signal.", valeurs: "Calibres en volts par division et en temps par division.", sens: "La pince de masse va sur la masse du montage, toujours.", piege: "Masse mal placée : on court-circuite une partie du montage par la terre.", radio: "Vérifier l'accord, le détecteur et la porteuse lissée." },
  { id: "pot", nom: "Potentiomètre", section: 9, rarete: "rare", role: "Une résistance à curseur : c'est un pont diviseur réglable.", valeurs: "1 kΩ à 1 MΩ, linéaire (B) ou logarithmique (A) pour le volume.", sens: "Patte du milieu = curseur.", piege: "Monté en résistance variable sans butée, il peut laisser passer trop de courant en bout de course.", radio: "Le bouton de volume." },
  { id: "ctn", nom: "Thermistance CTN", section: 9, rarete: "rare", role: "Sa résistance baisse quand la température monte.", valeurs: "10 kΩ à 25 °C ; environ 2,5 kΩ à 60 °C.", sens: "Aucun sens.", piege: "Elle n'est pas linéaire : la loi est exponentielle.", radio: "L'alarme de surchauffe du module." },
  { id: "ldr", nom: "Photorésistance", section: 9, rarete: "rare", role: "Sa résistance chute à la lumière.", valeurs: "Environ 1 MΩ dans le noir, quelques centaines d'ohms en plein soleil.", sens: "Aucun sens.", piege: "Elle est lente à réagir, de l'ordre de 100 ms.", radio: "La radio qui s'allume à la nuit tombée." },
  { id: "relais", nom: "Relais", section: 5, rarete: "epique", role: "Une bobine qui actionne un contact : un petit courant commande un gros circuit, isolé.", valeurs: "Tension de bobine : 5, 9, 12 ou 24 V. Il colle vers 70 % et relâche sous 30 %.", sens: "Bobine sur deux broches, contact COM, NO et NC sur les autres.", piege: "Sans diode de roue libre sur la bobine, la coupure crée un pic qui détruit ce qui la commande.", radio: "Le moteur d'antenne et l'alarme." },
  { id: "ecouteur", nom: "Écouteur", section: 8, rarete: "rare", role: "Il transforme le courant audio en son.", valeurs: "32 Ω (casque courant) ou 2 kΩ (écouteur cristal à haute impédance).", sens: "Aucun sens pour le son.", piege: "Un écouteur de 32 Ω écrase la sortie d'un détecteur de radio à galène : il faut une haute impédance.", radio: "Écouter la station." },
  { id: "fusible", nom: "Fusible", section: 10, rarete: "rare", role: "Il fond et coupe le circuit quand le courant dépasse son calibre.", valeurs: "100 mA, 500 mA, 1 A… rapide (F) ou temporisé (T).", sens: "Toujours côté +, au plus près de la source.", piege: "Un fusible trop gros ne protège rien ; trop petit, il fond en marche normale.", radio: "La protection du module d'alimentation." },
  { id: "buzzer", nom: "Buzzer", section: 9, rarete: "commun", role: "Un sonneur actif : sous tension, il sonne tout seul.", valeurs: "3 à 12 V, quelques dizaines de mA.", sens: "Polarisé : patte longue ou repère + côté +.", piege: "Un buzzer passif, lui, ne sonne pas en continu : il lui faut un signal.", radio: "L'alarme de la valise et l'alarme de surchauffe." },
  // ——— Niveau 2 · l'ampli de la radio ———
  { id: "bc547", sym: "npn", level: 2, nom: "Transistor NPN BC547", section: 1, rarete: "rare", role: "Un petit courant de base pilote un courant de collecteur environ 200 fois plus grand : c'est un robinet commandé.", valeurs: "45 V, 100 mA, 0,5 W. Gain de 110 à 800 selon le suffixe A, B ou C.", sens: "Méplat face à toi, pattes en bas : collecteur, base, émetteur de gauche à droite.", piege: "Le 2N3904 a l'ordre inverse (émetteur à gauche) : un transistor échangé sans relire le brochage ne conduit pas.", radio: "Le préampli, le tampon d'entrée, la paire différentielle et la sourdine." },
  { id: "bc557", sym: "pnp", level: 2, nom: "Transistor PNP BC557", section: 2, rarete: "rare", role: "Le jumeau inversé du BC547 : il conduit quand sa base descend 0,65 V sous son émetteur.", valeurs: "−45 V, −100 mA, 0,5 W. Même brochage que le BC547.", sens: "Émetteur côté +, la flèche du symbole rentre vers la base.", piege: "Monté comme un NPN (émetteur à la masse), il reste bloqué ou fait passer le courant à l'envers.", radio: "La coupure côté + de la sourdine et le miroir de courant." },
  { id: "bd139", sym: "npn", level: 2, nom: "Transistor de puissance BD139", section: 7, rarete: "epique", role: "Un NPN taillé pour le courant : il pousse l'ampère dans le haut-parleur.", valeurs: "80 V, 1,5 A ; 1,25 W à l'air libre, plus de 10 W sur un radiateur. Gain de 40 à 250.", sens: "Boîtier TO-126, face imprimée vers toi : émetteur, collecteur, base. La semelle métallique est reliée au collecteur.", piege: "Deux BD vissés sur le même radiateur sans isolant mettent leurs collecteurs en court-circuit.", radio: "La moitié haute du push-pull et le ballast du régulateur 12 V." },
  { id: "bd140", sym: "pnp", level: 2, nom: "Transistor de puissance BD140", section: 7, rarete: "epique", role: "Le complément PNP du BD139 : il tire le haut-parleur vers le bas.", valeurs: "−80 V, −1,5 A, même boîtier et mêmes limites que le BD139.", sens: "TO-126, face imprimée vers toi : émetteur, collecteur, base. Son émetteur rejoint celui du BD139 au point milieu.", piege: "Sans les deux diodes entre les bases, la paire BD139/BD140 laisse un trou au passage par zéro : le son grésille.", radio: "La moitié basse du push-pull." },
  { id: "hp8", sym: "ecouteur", level: 2, nom: "Haut-parleur 8 Ω", section: 7, rarete: "rare", role: "Une bobine mobile collée à une membrane : le courant audio fait vibrer l'air de toute la pièce.", valeurs: "4 ou 8 Ω, de 0,5 à quelques watts. Il demande des centaines de milliampères.", sens: "Les bornes + et − ne servent qu'à mettre deux haut-parleurs en phase.", piege: "Du continu dans la bobine la chauffe et décentre la membrane : on le relie par un gros condensateur.", radio: "La sortie : enfin la radio sonne dans la pièce." },
  // ——— Niveau 3 · la radio nomade ———
  { id: "2n7000", sym: "nmos", level: 3, nom: "MOSFET N 2N7000", section: 1, rarete: "rare", role: "Un interrupteur commandé en tension : la grille ne prend aucun courant, quelques volts suffisent à ouvrir le canal.", valeurs: "60 V, 200 mA, 0,4 W. Seuil de 0,8 à 3 V ; RDS(on) de quelques ohms.", sens: "TO-92, face plate vers toi : source, grille, drain de gauche à droite.", piege: "Une grille en l'air garde sa charge : sans résistance de tirage, le MOSFET peut rester allumé après qu'on a lâché la commande.", radio: "Les commandes de la radio nomade : bouton marche, sélecteur de source, porte de veille." },
  { id: "j113", sym: "njfet", level: 3, nom: "JFET N J113", section: 2, rarete: "rare", role: "Un canal qui conduit tout seul, grille à la source, et qu'une grille négative pince peu à peu.", valeurs: "IDSS de 2 à 20 mA selon l'exemplaire (environ 5 mA ici), pincement de −0,5 à −3 V.", sens: "TO-92, face plate vers toi : source, grille, drain. Drain et source sont presque interchangeables.", piege: "Deux J113 du même sachet n'ont pas le même IDSS : on mesure, ou on règle par une résistance de source.", radio: "L'antenne active, le voyant à courant constant et le préampli d'antenne." },
  { id: "bs250", sym: "pmos", level: 3, nom: "MOSFET P BS250", section: 7, rarete: "rare", role: "Le jumeau P du 2N7000 : source au +, il conduit quand sa grille descend sous la source.", valeurs: "−45 V, −250 mA, 0,8 W. Seuil de −1 à −3,5 V.", sens: "TO-92, face plate vers toi : source, grille, drain. La source va au + de la batterie.", piege: "Monté comme un N (source à la masse), il ne s'ouvre jamais ; et sa diode interne conduit si on l'insère à l'envers.", radio: "L'interrupteur général côté + et la protection contre la batterie inversée." },
  { id: "irlz44n", sym: "nmos", level: 3, nom: "MOSFET de puissance IRLZ44N", section: 6, rarete: "epique", role: "Un MOSFET N « niveau logique » taillé pour le courant : 5 V sur la grille suffisent à le rendre franchement passant.", valeurs: "55 V, 47 A sur radiateur ; RDS(on) d'environ 25 mΩ à VGS = 5 V. Sans radiateur, 2 W au plus.", sens: "TO-220, face marquée vers toi : grille, drain, source de gauche à droite. La semelle est reliée au drain.", piege: "À moitié ouvert (grille trop basse), il dissipe V × I et chauffe vite : en commutation, il doit être bloqué ou franchement passant.", radio: "L'éclairage du cadran en MLI et le moteur de l'accord." },
  // ——— Niveau 4 · le studio de la radio ———
  { id: "lm358", sym: "aop", level: 4, nom: "Double AOP LM358", section: 1, rarete: "rare", role: "Deux amplificateurs opérationnels dans un boîtier : un gain énorme entre deux entrées, que la contre-réaction dompte.", valeurs: "3 à 32 V sur une seule alimentation. Sa sortie descend jusqu'à 0 V mais reste à 1,5 V sous le +. Environ 1 MHz de produit gain-bande.", sens: "DIP-8, encoche à gauche : broche 1 en bas à gauche (sortie A), on tourne jusqu'à la 8 en haut à gauche (V+). La 4 est le V−.", piege: "Sur la pile, son plafond est à 1,5 V sous le + : un signal qui veut monter plus haut est écrêté.", radio: "Le voyant « À l'antenne », le bus de mixage et le VU-mètre du studio, sur la pile." },
  { id: "tl071", sym: "aop", level: 4, nom: "AOP TL071", section: 2, rarete: "rare", role: "Un AOP à entrées JFET : il ne prend presque aucun courant au micro et reste rapide.", valeurs: "±4 à ±18 V. Courant d'entrée de quelques picoampères, 3 MHz de produit gain-bande, 13 V/µs.", sens: "DIP-8 simple : entrées − et + broches 2 et 3, sortie broche 6, V+ broche 7, V− broche 4. Les broches 1 et 5 règlent le décalage.", piege: "Sa sortie reste à 1,5 V des deux rails, et ses entrées détestent approcher le rail bas : c'est un AOP d'alimentation symétrique.", radio: "Le préampli micro, la console et le récepteur de ligne, en ±12 V." },
  { id: "mcp6002", sym: "aop", level: 4, nom: "Double AOP rail à rail MCP6002", section: 5, rarete: "epique", role: "Un AOP qui va d'un rail à l'autre, en entrée comme en sortie : chaque volt de la batterie sert.", valeurs: "1,8 à 6 V seulement. Sortie à quelques dizaines de millivolts des rails, 1 MHz de produit gain-bande.", sens: "Même brochage que le LM358 : sorties 1 et 7, V− en 4, V+ en 8.", piege: "Au-delà de 6 V, il claque : sur la pile 9 V, il ne survit pas.", radio: "Les références qui collent au rail et le studio sur basse tension." },
  { id: "ua741", sym: "aop", level: 4, nom: "AOP µA741", section: 10, rarete: "rare", role: "L'ancêtre des AOP : compensé en interne pour être stable même en suiveur, au prix de la vitesse.", valeurs: "±5 à ±18 V. 1 MHz de produit gain-bande, 0,5 V/µs seulement.", sens: "Même brochage que le TL071 : sortie 6, entrées 2 et 3, V+ 7, V− 4.", piege: "Sa vitesse de balayage est lente : un signal ample et aigu ressort en triangle.", radio: "Le vieux pupitre qu'on dépanne, et la leçon de la vitesse de balayage." },
];

/** Composants de l'éditeur de schéma qui comptent pour la collection. */
export const COLLECTION_IDS = new Set<string>(COMPOSANTS.map((c) => c.id));
export const carteLevel = (c: CarteComposant) => c.level ?? 1;
export const cartesDuNiveau = (level: number) => COMPOSANTS.filter((c) => carteLevel(c) === level);

/** Le haut-parleur est un écouteur de 16 Ω au plus. */
export const estHautParleur = (ohms?: number) => ohms !== undefined && ohms <= 16;

/**
 * Les cartes d'une pièce posée dans un schéma. Un NPN compte comme BC547 ; si la mission annonce
 * un BD139 (ou un BD140) dans sa palette, il donne aussi la carte du transistor de puissance.
 */
export function cartesSchema(kind: string, opts: { ohms?: number; npnRef?: string; pnpRef?: string; puissance?: boolean; aopModel?: string } = {}): string[] {
  // Un AOP donne la carte de son modèle (le rail à rail de l'éditeur est le MCP6002).
  if (kind === "aop") return [AOP_CARTES[opts.aopModel ?? "tl071"] ?? "tl071"];
  // Un MOSFET N qui commande une lampe, un moteur ou une bobine annonce le MOSFET de puissance.
  if (kind === "nmos") return ["2n7000", ...(opts.puissance ? ["irlz44n"] : [])];
  if (kind === "pmos") return ["bs250"];
  if (kind === "njfet") return ["j113"];
  if (kind === "npn") return ["bc547", ...(/BD139/.test(opts.npnRef ?? "") ? ["bd139"] : [])];
  if (kind === "pnp") return ["bc557", ...(/BD140/.test(opts.pnpRef ?? "") ? ["bd140"] : [])];
  if (kind === "ecouteur" && estHautParleur(opts.ohms)) return ["hp8"];
  return [kind];
}

/** Carte de chaque modèle d'AOP de l'éditeur de schéma. */
export const AOP_CARTES: Record<string, string> = { tl071: "tl071", lm358: "lm358", rrio: "mcp6002", ua741: "ua741" };

/** Une palette de mission qui fait commuter une charge de puissance (lampe, moteur, bobine). */
export const paletteDePuissance = (pal: object) => ["lampe", "moteur", "bobine"].some((k) => !!(pal as Record<string, unknown>)[k]);

/** Composant de la collection d'une pièce de l'établi 3D. */
export function carteEtabli(p: { kind: string; role?: string; zener?: number; schottky?: boolean; ohms?: number; bjt?: string; model?: string; fet?: string; fetModel?: string; op?: string }): string | null {
  switch (p.kind) {
    case "resistor": return p.role === "inter" || p.role === "inverseur" || p.role === "lampe" || p.role === "moteur" ? p.role : p.role === "pot" ? "pot" : p.role === "ctn" ? "ctn" : p.role === "ldr" ? "ldr" : p.role === "fusible" ? "fusible" : p.role === "buzzer" ? "buzzer" : p.role === "ecouteur" ? (estHautParleur(p.ohms) ? "hp8" : "ecouteur") : "resistance";
    case "transistor": return p.fetModel ? p.fetModel : p.fet === "nmos" ? "2n7000" : p.fet === "pmos" ? "bs250" : p.fet === "njfet" ? "j113" : p.model === "bd139" || p.model === "bd140" ? p.model : p.bjt === "pnp" ? "bc557" : p.bjt === "npn" ? "bc547" : null;
    case "led": return "led";
    case "capacitor": return "condensateur";
    case "inductor": return "bobine";
    case "diode": return p.zener ? "zener" : p.schottky ? "schottky" : "diode";
    case "relay": return "relais";
    case "opamp": return p.op ?? "tl071";
    default: return null;
  }
}

/** XP de chaque carte découverte. */
export const CARTE_XP = 25;
