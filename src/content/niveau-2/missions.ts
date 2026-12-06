/** Missions du niveau 2 : dimensionner un vrai circuit, comme sur un chantier. */
import type { CircuitMission } from "@/engine/circuitDim";

const ib = (w: number) => Math.round((w / 230) * 100) / 100;

export const MISSIONS_2: CircuitMission[] = [
  {
    id: "garage",
    title: "Éclairage du garage",
    client: "M. Garnier, maison individuelle",
    brief: "Six réglettes LED de 36 W au plafond du garage, à 18 m du tableau. Choisis le câble, le disjoncteur et le différentiel.",
    load: "6 réglettes LED × 36 W = 216 W",
    ib: ib(216), ibHow: "Ib = 216 / 230 ≈ 0,94 A",
    length: 18, usage: "eclairage",
    tips: ["Commence par Ib = P / U.", "Pour l'éclairage, la chute de tension doit rester sous 3 %.", "Le calibre doit être au moins égal à Ib et au plus égal au maximum de la section."],
  },
  {
    id: "prises-atelier",
    title: "Prises de l'atelier",
    client: "Mme Roche, atelier au fond du jardin",
    brief: "Un circuit de 6 prises 16 A dans l'atelier, à 32 m du tableau. On dimensionne un circuit de prises pour 16 A.",
    load: "6 prises 16 A",
    ib: 16, ibHow: "Un circuit de prises se dimensionne pour 16 A",
    length: 32, usage: "autre",
    tips: ["Avec Ib = 16 A, seul un disjoncteur d'au moins 16 A tiendra.", "32 m, c'est long : calcule la chute de tension avant de choisir la section."],
  },
  {
    id: "plaque",
    title: "Plaque de cuisson",
    client: "Famille Benali, cuisine rénovée",
    brief: "Une plaque à induction de 7 200 W, à 12 m du tableau. C'est un circuit spécialisé.",
    load: "Plaque à induction 7 200 W",
    ib: ib(7200), ibHow: "Ib = 7 200 / 230 ≈ 31,3 A",
    length: 12, usage: "autre",
    minSection: 6, minReason: "circuit de plaque de cuisson", typeA: true,
    tips: ["Une plaque de cuisson a son propre circuit, avec une section imposée.", "L'électronique de puissance d'une plaque à induction impose un type de différentiel particulier."],
  },
  {
    id: "chauffe-eau",
    title: "Chauffe-eau électrique",
    client: "M. Lefèvre, salle de bain à l'étage",
    brief: "Un chauffe-eau de 3 000 W, à 22 m du tableau, sur son propre circuit.",
    load: "Chauffe-eau 3 000 W",
    ib: ib(3000), ibHow: "Ib = 3 000 / 230 ≈ 13 A",
    length: 22, usage: "autre",
    minSection: 2.5, minReason: "circuit spécialisé de chauffe-eau",
    tips: ["Le calcul seul permettrait 1,5 mm²… mais la norme en décide autrement pour un circuit spécialisé."],
  },
  {
    id: "abri",
    title: "Radiateur de l'abri de jardin",
    client: "Mme Durand, abri chauffé au fond du terrain",
    brief: "Un radiateur de 2 000 W dans l'abri, à 55 m du tableau, par un câble enterré.",
    load: "Radiateur 2 000 W",
    ib: ib(2000), ibHow: "Ib = 2 000 / 230 ≈ 8,7 A",
    length: 55, usage: "autre",
    tips: ["Le courant est modeste, mais la longueur est grande : c'est la chute de tension qui décide."],
  },
];
