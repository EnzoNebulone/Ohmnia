/**
 * Le fil rouge du niveau 3 : la radio nomade. La radio quitte la prise et passe sur batterie 12 V,
 * module par module, grâce aux transistors à effet de champ. Chaque épreuve sert un module.
 * `radio` dit à quoi elle sert pour la radio nomade : c'est le sens de l'épreuve, affiché avec la consigne.
 */
import type { FilRouge } from "../niveau-1/fil-rouge";

/** Fil rouge des missions de schéma du niveau 3 déjà existantes (les nouvelles portent le leur). */
export const MISSIONS_NOMADE: Record<string, FilRouge> = {
  // 1 · Démarrer
  "f-commande": { title: "Le bouton qui ne débite rien", client: "Ta radio nomade · démarrer", radio: "Ton premier MOSFET : la grille ne prend aucun courant au bouton. C'est ce qui permettra de tout commander depuis de petits contacts sans vider la batterie." },
  // 2 · L'antenne active
  "f-suiveur": { title: "Le tampon de l'antenne", client: "Ta radio nomade · antenne active", radio: "Le fouet de l'antenne ne fournit presque rien : un suiveur à FET recopie sa tension sans rien lui demander, et fournit le courant au câble." },
  "f-apparie": { title: "L'antenne active sans décalage", client: "Épreuve du module · Antenne active", radio: "Deux JFET identiques empilés : le suiveur du haut recopie la grille au millivolt près, sans le décalage de VGS." },
  // 3 · Le voyant de station
  "f-jfet-led": { title: "Le voyant de station", client: "Ta radio nomade · voyant", radio: "Le voyant de la radio doit briller pareil, batterie pleine ou presque vide : un JFET seul en fait une source de courant." },
  "f-jfet-regle": { title: "Doser le voyant", client: "Ta radio nomade · voyant", radio: "Une résistance de source règle le courant du JFET : le voyant brille juste assez, et ménage la batterie." },
  // 4 · Le préampli d'antenne
  "f-ampli": { title: "Le préampli d'antenne", client: "Épreuve du module · Préampli d'antenne", radio: "Le signal de l'antenne est trop faible pour le récepteur : un JFET en source commune le multiplie, sans charger l'antenne." },
  // 5 · Le sélecteur de source
  "f-analog": { title: "Couper l'entrée sans clic", client: "Ta radio nomade · sélecteur", radio: "Un MOSFET laisse passer le signal ou le coupe, comme un interrupteur, mais sans contact qui crache : la base du sélecteur de source." },
  // 6 · L'éclairage du cadran
  "f-lampe": { title: "La lampe du cadran", client: "Ta radio nomade · cadran", radio: "La lampe du cadran est commandée côté masse par un MOSFET franchement passant : il ne chauffe pas et ne vole rien à la batterie." },
  "f-mli": { title: "Le cadran à mi-lumière", client: "Épreuve du module · Éclairage du cadran", radio: "La nuit, le cadran n'a pas besoin de toute sa lumière : la MLI la hache vite et économise la batterie." },
  // 7 · L'interrupteur général
  "f-high-side": { title: "Couper le plus de la radio", client: "Ta radio nomade · interrupteur général", radio: "La masse de la radio est reliée au boîtier : c'est le + qu'il faut couper, avec un MOSFET P côté haut." },
  "f-protection": { title: "Batterie à l'envers, rien ne casse", client: "Ta radio nomade · interrupteur général", radio: "Si on met la batterie à l'envers, la radio doit survivre. Un MOSFET P en série protège tout sans voler les 0,7 V d'une diode." },
  // 8 · Marche et veille
  "f-cmos": { title: "La porte de veille", client: "Ta radio nomade · marche et veille", radio: "En veille, la radio ne doit rien consommer : une porte CMOS ne tire aucun courant tant que son entrée est franche." },
  // 9 · L'accord motorisé
  "f-gache": { title: "Le frein de l'accord", client: "Ta radio nomade · accord motorisé", radio: "Le petit électroaimant qui bloque l'aiguille d'accord : à la coupure, sa bobine crache une surtension qu'il faut absorber." },
  "f-pont-h": { title: "L'accord dans les deux sens", client: "Épreuve du module · Accord motorisé", radio: "Le moteur de l'accord doit monter et descendre la gamme : un pont en H de quatre MOSFET l'inverse." },
  // 10 · Le chargeur
  "f-puits": { title: "Le courant de charge", client: "Épreuve du module · Chargeur", radio: "Le chargeur doit imposer son courant, quelle que soit la tension de l'adaptateur : un MOSFET en régime linéaire et une zener font un puits de courant." },
};

/** Fil rouge des montages de l'établi 3D du niveau 3. */
export const MONTAGES_NOMADE: Record<string, FilRouge> = {
  "f-m-inter": { title: "Premier MOSFET sur la plaque", client: "Ta radio nomade · démarrer", radio: "Un MOSFET passant ne laisse presque rien entre drain et source : tu le vérifies au voltmètre avant d'en mettre partout dans la radio." },
  "f-m-pluie": { title: "Le capteur d'humidité de l'étui", client: "Épreuve du module · Démarrer", radio: "Une goutte dans l'étui de la radio suffit à rendre la grille positive : un MOSFET détecte un courant de rien du tout." },
  "f-m-suiveur": { title: "Le suiveur sur la plaque", client: "Ta radio nomade · antenne active", radio: "La source suit la grille, VGS plus bas : le principe de l'antenne active, prouvé au voltmètre." },
  "f-m-idss": { title: "Mesurer l'IDSS du voyant", client: "Ta radio nomade · voyant", radio: "Chaque JFET a son IDSS : tu mesures celui qui fixera le courant du voyant de station." },
  "f-m-jfet-led": { title: "Le voyant réglé par un JFET", client: "Épreuve du module · Voyant de station", radio: "Le voyant de la radio, à courant réglé : JFET, résistance de source, et l'ampèremètre pour le prouver." },
  "f-m-bandeau": { title: "Les trois lampes du cadran", client: "Ta radio nomade · cadran", radio: "Un seul MOSFET allume tout l'éclairage du cadran : trois LED, chacune avec sa résistance." },
  "f-m-high": { title: "L'interrupteur général sur la plaque", client: "Ta radio nomade · interrupteur général", radio: "Le MOSFET P coupe le + : la masse reste commune, et la chute source-drain ne vole presque rien." },
  "f-m-cmos": { title: "La porte de veille sur la plaque", client: "Ta radio nomade · marche et veille", radio: "L'inverseur CMOS qui gère la veille : la sortie fait toujours l'inverse de l'entrée, sans consommer au repos." },
};
