/**
 * Les boss du niveau 1, un par section.
 * Questions, schémas et montages inédits : on ne les retrouve nulle part ailleurs.
 */
import { formatFarads, formatHz, measureSignal } from "@/engine/schema";
import { formatOhms } from "@/engine/e12";
import { nets } from "../niveau-1/montages";
import { simulate as simulateBoard } from "@/engine/breadboard";
import type { BossContent } from "./types";
import { GEN, V0, XP, alive, chk, fV, fW, fmA, fs, gainAt, litLeds, mA, mc, measured, near, needScope, noDead, noHot, rcPairs, scope, scopeStats, scopeTip } from "./kit";

const BANDS = ["noir", "marron", "rouge", "orange", "jaune", "vert", "bleu", "violet", "gris", "blanc"];
/** Code couleur à trois anneaux (deux chiffres et un multiplicateur). */
export function colorCode(ohms: number): string {
  const e = Math.floor(Math.log10(ohms)) - 1;
  const d = Math.round(ohms / 10 ** e);
  return [BANDS[Math.floor(d / 10)], BANDS[d % 10], BANDS[e]].join(", ");
}
/** Code à trois chiffres d'un condensateur céramique, en picofarads. */
export function capCode(farads: number): string {
  const pf = Math.round(farads * 1e12);
  const e = Math.floor(Math.log10(pf)) - 1;
  return `${Math.round(pf / 10 ** e)}${e}`;
}

export const BOSS_1: BossContent[] = [
  // ——— 1.1 Démarrer : mesurer, lire et dessiner ———
  {
    level: 1, chapter: 1, name: "Le Contrôleur", pitch: "Il ne croit que ce qu'on mesure : chaque grandeur doit être prouvée, avec le bon appareil, posé au bon endroit.",
    quiz: [
      { question: "L'ampoule reste éteinte. Le voltmètre lit 9 V sur la pile, 0 V sur l'ampoule et 9 V entre les deux bornes de l'interrupteur. Que conclus-tu ?", options: ["L'interrupteur est ouvert : la boucle est coupée à cet endroit", "La pile est vide", "L'ampoule est grillée", "Le voltmètre est en panne"], answer: 0, explain: "La pile pousse bien ses 9 V. Ils se retrouvent là où la boucle est coupée : aux bornes de l'interrupteur ouvert. Aucun courant, donc rien sur l'ampoule." },
      { question: "Un ampèremètre lit 0,35 A. En milliampères ?", options: ["350 mA", "35 mA", "3,5 mA", "3 500 mA"], answer: 0, explain: "1 A = 1 000 mA : 0,35 × 1 000 = 350 mA." },
      { question: "Il sort 200 mA par la borne + de la pile d'une lampe frontale. Combien rentre par sa borne − ?", options: ["200 mA", "0 mA : l'ampoule a tout consommé", "100 mA", "Un peu moins de 200 mA"], answer: 0, explain: "Dans une boucle, le courant est le même partout : l'ampoule prend de l'énergie, pas du courant." },
      { question: "Par erreur, l'ampèremètre est posé comme un voltmètre : une pointe sur chaque borne de l'ampoule allumée. Que se passe-t-il ?", options: ["Le courant passe par l'ampèremètre et évite l'ampoule : elle s'éteint, c'est un court-circuit", "Il lit le courant de l'ampoule", "Il lit 0 A, sans conséquence", "L'ampoule brille plus fort"], answer: 0, explain: "Un ampèremètre laisse passer le courant presque comme un fil. Posé à côté de l'ampoule, il lui vole tout le courant, et la pile débite sans limite." },
      { question: "Par erreur, le voltmètre est placé dans la boucle, entre l'interrupteur et l'ampoule. Interrupteur fermé :", options: ["L'ampoule reste éteinte : un voltmètre ne laisse presque rien passer", "L'ampoule éclaire normalement", "Le voltmètre grille", "La pile est en court-circuit"], answer: 0, explain: "Un voltmètre est fait pour être posé à côté du circuit : il ne laisse passer qu'un courant infime. Dans la boucle, il la coupe presque." },
      { question: "Sur le schéma, l'ampoule est dessinée à droite de la pile. Sur la table, elle est posée à gauche. Le montage :", options: ["Marche pareil : un schéma montre les liaisons, pas les positions", "Ne marche pas : il faut respecter le dessin", "Marche à l'envers", "Marche, mais moins fort"], answer: 0, explain: "Un schéma dit qui est relié à qui. La place des composants sur la table est libre, tant que les liaisons sont les mêmes." },
      { question: "Un voltmètre affiche 4 700 mV. En volts ?", options: ["4,7 V", "47 V", "0,47 V", "470 V"], answer: 0, explain: "1 V = 1 000 mV : 4 700 / 1 000 = 4,7 V." },
      { question: "Pointe rouge sur la borne −, pointe noire sur la borne + d'une pile de 9 V. Le voltmètre affiche :", options: ["−9 V", "9 V", "0 V", "Rien : il est détruit"], answer: 0, explain: "Le voltmètre compare la pointe rouge à la noire. Inversées, il affiche la même valeur avec un signe moins. Rien ne casse." },
      { question: "On mesure 120 mA juste avant l'ampoule. Juste après elle, dans la même boucle, on mesure :", options: ["120 mA", "0 mA", "60 mA", "Cela dépend de l'ampoule"], answer: 0, explain: "Une seule boucle, un seul courant : les charges qui entrent dans l'ampoule en ressortent toutes." },
      { question: "Pour mesurer le courant de l'ampoule, que fais-tu ?", options: ["J'ouvre la boucle et j'y insère l'ampèremètre", "Je pose une pointe sur chaque borne de l'ampoule", "Je pose une pointe sur chaque borne de la pile", "Je touche un seul fil avec la pointe rouge"], answer: 0, explain: "Le courant doit traverser l'ampèremètre : on ouvre la boucle et l'appareil prend la place du fil retiré." },
      { question: "Un courant de 2,5 µA, en milliampères ?", options: ["0,0025 mA", "0,25 mA", "2 500 mA", "0,025 mA"], answer: 0, explain: "Un microampère est mille fois plus petit qu'un milliampère : 2,5 / 1 000 = 0,0025 mA." },
      { question: "La même ampoule est branchée sur une pile de 4,5 V, puis sur une pile de 9 V. Avec 9 V :", options: ["La tension pousse plus fort : le courant est plus grand", "Le courant est le même, seule la tension change", "Le courant est plus faible", "Il ne passe plus de courant"], answer: 0, explain: "La tension est ce qui pousse les charges. Plus de tension sur la même ampoule, c'est plus de courant, et plus de lumière." },
    ],
    mission: {
      id: "boss-1-1-m", level: 1, title: "Le banc de contrôle", client: "Le Contrôleur", difficulty: "difficile", chapitre: 1,
      radio: "Le Contrôleur ne valide un circuit que s'il peut tout y lire d'un seul coup d'œil : le courant, la tension de l'ampoule, et où part la tension quand tout est éteint.",
      brief: (v) => `Sur un seul schéma, pile de ${v.volts} V : une ampoule et son interrupteur, un ampèremètre qui lit le courant de l'ampoule, un voltmètre sur l'ampoule, et un second voltmètre sur l'interrupteur.`,
      points: () => [
        "Dessine la boucle : pile, interrupteur, ampèremètre, ampoule.",
        "Pose le premier voltmètre à côté de l'ampoule, une pointe sur chacune de ses bornes.",
        "Pose le second de la même façon sur l'interrupteur.",
        "Ouvre et ferme l'interrupteur : regarde quel voltmètre récupère la tension de la pile dans chaque cas.",
      ],
      lecons: ["1B", "1C", "1D", "1F"],
      specs: (v) => ["Interrupteur fermé : l'ampoule éclaire, ouvert : elle s'éteint.", "L'ampèremètre est dans la boucle : il lit le courant de l'ampoule.", `Fermé : le voltmètre de l'ampoule lit ${v.volts} V, celui de l'interrupteur 0 V.`, `Ouvert : c'est l'inverse, les ${v.volts} V sont sur l'interrupteur.`],
      palette: { lampe: 1, inter: 1, voltmetre: 2, amperemetre: true, resistances: 0 },
      need: { lampe: 1, inter: 1, voltmetre: 2, amperemetre: 1 }, amp: "pile", logics: [(s) => ({ lampe: s[0] })],
      hint: "Un voltmètre se pose toujours à côté du composant qu'il mesure, jamais dans la boucle.",
      variants: [{ volts: 9, min: 0, max: 0 }, { volts: 12, min: 0, max: 0 }, { volts: 6, min: 0, max: 0 }],
      extra: (c) => {
        const sw = c.of("inter")[0], vms = c.of("voltmetre");
        if (!sw || vms.length < 2) return [];
        const on = c.dc({ closed: { [sw.id]: true } }).volts, off = c.dc({ closed: { [sw.id]: false } }).volts;
        const u = c.v.volts, rd = (r: Record<string, number>, id: string) => Math.abs(r[id] ?? 0);
        const surLampe = vms.find((p) => rd(on, p.id) > 0.9 * u && rd(off, p.id) < 0.1 * u);
        const surInter = vms.find((p) => rd(on, p.id) < 0.1 * u && rd(off, p.id) > 0.9 * u);
        return [
          chk(!!surLampe, `Un voltmètre lit ${fV(u)} sur l'ampoule allumée, et 0 V quand elle est éteinte.`, "Aucun voltmètre ne suit la tension de l'ampoule : pose une pointe sur chacune de ses deux bornes."),
          chk(!!surInter, `L'autre lit 0 V sur l'interrupteur fermé, et ${fV(u)} quand il est ouvert.`, "Aucun voltmètre ne suit la tension de l'interrupteur : pose une pointe sur chacune de ses deux bornes."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-1-1-e", level: 1, difficulty: "difficile", chapitre: 1,
      title: "La fiche de contrôle complète", client: "Le Contrôleur",
      radio: "La lampe d'établi est câblée, interrupteur ouvert. Le Contrôleur te tend une fiche à quatre lignes : il veut quatre mesures, chacune prise au bon endroit.",
      brief: "Remplis la fiche : tension de la pile, tension aux bornes de l'interrupteur ouvert, tension de l'ampoule allumée, puis courant de l'ampoule. Remets tout en état à la fin, ampoule allumée.",
      points: [
        "Mets sous tension et mesure la pile sur les rails, pointe rouge au +.",
        "Interrupteur ouvert, mesure la tension entre ses deux bornes.",
        "Ferme l'interrupteur et mesure la tension de l'ampoule.",
        "Ouvre la boucle pour y insérer l'ampèremètre, lis le courant, puis remets le fil.",
      ],
      lecons: ["1C", "1D"],
      tips: [],
      start: [
        { id: "s1", kind: "wire", a: "T+:3", b: "a3", wire: "#d33" },
        { id: "s5", kind: "resistor", role: "inter", closed: false, a: "b3", b: "b5" },
        { id: "s2", kind: "resistor", role: "lampe", rating: 9, ohms: 90, a: "c5", b: "c9" },
        { id: "s4", kind: "wire", a: "d9", b: "T-:9", wire: "#222" },
      ],
      tray: { resistors: [], leds: [] },
      checks: (c) => {
        const net = nets(c.board);
        const lamp = c.board.parts.find((p) => p.id === "s2"), sw = c.board.parts.find((p) => p.id === "s5");
        const ln = lamp ? [net(lamp.a), net(lamp.b)] : [], sn = sw ? [net(sw.a), net(sw.b)] : [];
        return [
          mc("Tension de la pile mesurée (8,5 à 9,2 V, rouge sur +)", measured(c, "V", (v, a, b, p) => p && a === net("T+") && b === net("T-") && v >= 8.5 && v <= 9.2)),
          mc("Tension de l'interrupteur ouvert mesurée (plus de 8 V)", measured(c, "V", (v, a, b, p) => p && sn.includes(a) && sn.includes(b) && a !== b && Math.abs(v) > 8)),
          mc("Tension de l'ampoule allumée mesurée (plus de 8 V)", measured(c, "V", (v, a, b, p) => p && ln.includes(a) && ln.includes(b) && a !== b && Math.abs(v) > 8)),
          mc("Courant de l'ampoule mesuré dans la boucle (88 à 112 mA)", measured(c, "A", (v, _a, _b, p) => p && v >= 88 && v <= 112)),
          mc("Montage remis en état, ampoule allumée", c.board.power && !!lamp && !!c.sim.parts[lamp.id]?.lit && noDead(c)),
        ];
      },
      xpPerStar: 90,
    },
  },
  // ——— 1.2 Tension, courant et résistance ———
  {
    level: 1, chapter: 2, name: "Le Diviseur", pitch: "Il découpe les tensions au dixième de volt et ne pardonne pas une pile qui débite pour rien.",
    quiz: [
      { question: "Un pont diviseur de 10 kΩ en haut et 10 kΩ en bas, sur 5 V. On remplace la résistance du haut par une 4,7 kΩ. La tension de sortie :", options: ["Monte : la part du bas grandit", "Baisse : la part du bas rétrécit", "Ne bouge pas : R2 n'a pas changé", "Dépasse 5 V"], answer: 0, explain: "Vs = Ve × R2 / (R1 + R2). Avec R1 plus petite, R2 compte pour une plus grande part : 5 × 10 / 14,7 ≈ 3,4 V au lieu de 2,5 V." },
      { question: "Un témoin de 6 V et 100 mA doit marcher sur une pile de 9 V. Quelle résistance mets-tu en série ?", options: ["30 Ω", "90 Ω", "60 Ω", "15 Ω"], answer: 0, explain: "Loi des mailles : la résistance prend 9 − 6 = 3 V. Loi d'Ohm : R = 3 / 0,1 = 30 Ω." },
      { question: "Une pile affiche 9,2 V à vide et 8,0 V quand elle débite 100 mA. Sa résistance interne :", options: ["12 Ω", "1,2 Ω", "80 Ω", "92 Ω"], answer: 0, explain: "Chute : 9,2 − 8,0 = 1,2 V pour 0,1 A. r = 1,2 / 0,1 = 12 Ω : une pile en fin de vie." },
      { question: "Trois résistances de 6 kΩ en parallèle, en série avec 1 kΩ. Résistance équivalente ?", options: ["3 kΩ", "19 kΩ", "7 kΩ", "2 kΩ"], answer: 0, explain: "6 kΩ ∥ 6 kΩ ∥ 6 kΩ = 2 kΩ, plus 1 kΩ en série : 3 kΩ." },
      { question: "Un pont 10 kΩ / 10 kΩ sur 12 V alimente une charge de 10 kΩ sur la résistance du bas. Tension de la charge ?", options: ["4 V", "6 V", "3 V", "8 V"], answer: 0, explain: "10 kΩ ∥ 10 kΩ = 5 kΩ. 12 × 5 / 15 = 4 V : la charge fait chuter le pont." },
      { question: "Une résistance de 100 Ω, un quart de watt, est branchée sur 9 V. Que se passe-t-il ?", options: ["Elle reçoit 0,81 W et brûle", "Elle reçoit 0,09 W et tient largement", "Elle reçoit 0,25 W, pile sa limite", "Elle ne chauffe pas : 100 Ω, c'est peu"], answer: 0, explain: "P = U² / R = 81 / 100 = 0,81 W, plus de trois fois sa puissance admissible." },
      { question: "Une pile de 9 V a 2 Ω de résistance interne. Courant de court-circuit ?", options: ["4,5 A", "18 A", "0,22 A", "9 A"], answer: 0, explain: "I = E / r = 9 / 2 = 4,5 A, ce qui la vide et la chauffe en quelques minutes." },
      { question: "Cette même pile (9 V, 2 Ω) débite 500 mA. Tension à ses bornes ?", options: ["8 V", "9 V", "7 V", "8,5 V"], answer: 0, explain: "U = E − r × I = 9 − 2 × 0,5 = 8 V." },
      { question: "Une pile de 2 400 mAh alimente un montage de 30 mA. Autonomie théorique ?", options: ["80 h", "72 h", "8 h", "800 h"], answer: 0, explain: "2 400 / 30 = 80 heures." },
      { question: "Dans un nœud entrent 12 mA et 5 mA ; deux branches sortent, l'une porte 9 mA. L'autre ?", options: ["8 mA", "26 mA", "2 mA", "4 mA"], answer: 0, explain: "Loi des nœuds : 12 + 5 = 9 + I, donc I = 8 mA." },
      { question: "Une résistance 0,25 W sur 12 V : quelle valeur minimale pour ne pas dépasser sa puissance ?", options: ["576 Ω", "48 Ω", "3 kΩ", "144 Ω"], answer: 0, explain: "P = U² / R ≤ 0,25 donc R ≥ 144 / 0,25 = 576 Ω." },
      { question: "Deux témoins de 2 V, 10 mA, en série avec une résistance sur 9 V. Quelle résistance ?", options: ["500 Ω", "700 Ω", "900 Ω", "250 Ω"], answer: 0, explain: "Loi des mailles : la résistance prend 9 − 2 − 2 = 5 V. R = 5 / 0,01 = 500 Ω." },
      { question: "Le transfert de puissance d'une source de résistance interne 50 Ω est maximal pour une charge de :", options: ["50 Ω", "0 Ω", "Infinie", "100 Ω"], answer: 0, explain: "La puissance dans la charge est maximale quand la charge égale la résistance interne (adaptation)." },
      { question: "Un pont 22 kΩ en haut, 10 kΩ en bas, sur 9 V. Tension au milieu (sans charge) ?", options: ["2,81 V", "6,19 V", "4,09 V", "3,6 V"], answer: 0, explain: "9 × 10 / 32 = 2,81 V." },
    ],
    mission: {
      id: "boss-1-2-m", level: 1, title: "Trois résistances, deux tensions", client: "Le Diviseur", difficulty: "difficile", chapitre: 2,
      radio: "Le Diviseur veut deux tensions de référence pour régler ses appareils, tirées de la même pile, et il compte chaque milliampère.",
      points: () => [
        "Dessine trois résistances en série sur la pile : chaque point entre deux résistances est une prise.",
        "Calcule la part de chaque résistance : les tensions se partagent comme les valeurs.",
        "Choisis l'ordre de grandeur des résistances pour tenir le courant demandé.",
        "Pose un voltmètre entre chaque prise et la borne −.",
      ],
      lecons: ["2F", "2I"],
      brief: (v) => `Une seule chaîne de trois résistances sur la pile de ${v.volts} V doit fournir deux tensions de référence : ${fV(v.p!.a)} et ${fV(v.p!.b)}, chacune lue par un voltmètre. La pile ne doit pas fournir plus de ${v.total} mA.`,
      specs: (v) => [`Un voltmètre lit ${fV(v.p!.a)}, l'autre ${fV(v.p!.b)}, à 3 % près (par rapport au −).`, `Courant de la pile : ${v.total} mA au plus.`, "Trois résistances en série : chaque prise donne une fraction de la pile."],
      palette: { resistances: 3, voltmetre: 2 },
      need: { voltmetre: 2 }, minR: 3, logics: [() => ({})], total: true,
      variants: [{ volts: 12, min: 0, max: 0, total: 2, p: { a: 8, b: 4 } }, { volts: 9, min: 0, max: 0, total: 2, p: { a: 7.1, b: 2.9 } }, { volts: 5, min: 0, max: 0, total: 1.2, p: { a: 3.4, b: 1.05 } }],
      extra: (c) => {
        const s = c.dc();
        const r = c.of("voltmetre").map((p) => Math.abs(s.volts[p.id] ?? 0)).sort((x, y) => y - x);
        const ok = r.length === 2 && near(r[0], c.v.p!.a, 0.03) && near(r[1], c.v.p!.b, 0.03);
        return [chk(ok, `Les voltmètres lisent ${r.map((x) => fV(x)).join(" et ")}.`, `Les voltmètres lisent ${r.map((x) => fV(x)).join(" et ")}, pour ${fV(c.v.p!.a)} et ${fV(c.v.p!.b)}. Chaque prise vaut U × (résistances sous la prise) / (somme des trois).`)];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-1-2-e", level: 1, difficulty: "difficile", chapitre: 2,
      title: "Le pont sans la bonne valeur", client: "Le Diviseur",
      radio: "Le Diviseur exige 3 V tout rond. Dans le bac, aucun couple de résistances ne donne ce rapport : il faudra en associer plusieurs.",
      points: [
        "Trouve le rapport qu'il faut : 3 V sur 9 V, c'est un tiers, donc le haut du pont vaut deux fois le bas.",
        "Fabrique ce rapport avec les valeurs du bac, en mettant des résistances en série ou en parallèle.",
        "Vérifie par le calcul que la pile fournit moins de 3,5 mA.",
        "Câble le pont et mesure la sortie, pointe noire sur le rail −.",
      ],
      lecons: ["2F", "2G", "2I"],
      brief: "Fabrique exactement 3 V (±0,1 V) à partir de la pile de 9 V, avec un pont de résistances. Aucun couple du bac ne tombe juste : combine-les. La pile ne doit pas fournir plus de 3,5 mA. Prouve la tension au voltmètre.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 2200, 3300, 4700], leds: [] },
      checks: (c) => {
        const net = nets(c.board);
        const i = c.sim.sourceCurrent * 1000;
        return [
          mc("3 V mesurés au point milieu (2,9 à 3,1 V)", measured(c, "V", (v, a, b, p) => p && a !== net("T+") && b === net("T-") && v >= 2.9 && v <= 3.1)),
          mc("Au moins trois résistances", alive(c, "resistor").length >= 3),
          mc("La pile fournit entre 0,5 et 3,5 mA", c.board.power && i >= 0.5 && i <= 3.5),
          mc("Rien ne chauffe", noHot(c)),
        ];
      },
      xpPerStar: 90,
    },
  },
  // ——— 1.3 Signaux ———
  {
    level: 1, chapter: 4, name: "L'Oscillateur fou", pitch: "Crête, efficace, décibels, décalage : il change de forme à chaque seconde et attend qu'on le dompte.",
    quiz: [
      { question: "Une impulsion de 2 µs revient toutes les 100 µs. Rapport cyclique ?", options: ["2 %", "20 %", "50 %", "0,2 %"], answer: 0, explain: "Rapport cyclique = durée haute / période = 2 / 100 = 2 %." },
      { question: "Une sortie logique 3,3 V attaque une entrée alimentée en 5 V qui exige au moins 3,5 V pour lire un « 1 ». Résultat ?", options: ["Le « 1 » n'est pas garanti : il faut adapter les niveaux", "Tout va bien, 3,3 V est un « 1 » partout", "L'entrée lit un « 0 » franc", "La sortie 3,3 V est détruite"], answer: 0, explain: "3,3 V reste sous le seuil haut garanti de 3,5 V : zone indéterminée. On passe par un adaptateur de niveaux." },
      { question: "Deux sinusoïdes de 50 Hz sont décalées de 5 ms. Leur phase ?", options: ["90°", "45°", "180°", "5°"], answer: 0, explain: "Période = 1 / 50 = 20 ms. 5 ms en est le quart : 360° / 4 = 90°." },
      { question: "Un sinus a 12 V crête à crête. Sa valeur efficace ?", options: ["4,24 V", "8,49 V", "6 V", "17 V"], answer: 0, explain: "Crête = 6 V ; efficace = 6 / √2 ≈ 4,24 V." },
      { question: "Un carré symétrique de ±5 V. Sa valeur efficace ?", options: ["5 V", "3,54 V", "2,5 V", "7,07 V"], answer: 0, explain: "Le carré vaut toujours ±5 V : son carré vaut 25 en permanence, l'efficace est 5 V." },
      { question: "Un triangle de 3 V crête, centré sur 0. Sa valeur efficace ?", options: ["1,73 V", "2,12 V", "3 V", "1,5 V"], answer: 0, explain: "Pour un triangle, Ueff = crête / √3 = 3 / 1,732 ≈ 1,73 V." },
      { question: "Un gain en tension de 0,1 vaut :", options: ["−20 dB", "−10 dB", "−1 dB", "−40 dB"], answer: 0, explain: "20 × log(0,1) = −20 dB." },
      { question: "Un atténuateur de −6 dB, suivi d'un ampli de +26 dB. Gain total en tension ?", options: ["×10", "×20", "×4", "×100"], answer: 0, explain: "−6 + 26 = 20 dB, soit ×10 en tension." },
      { question: "Un signal de période 250 µs a pour fréquence :", options: ["4 kHz", "250 Hz", "40 kHz", "400 Hz"], answer: 0, explain: "f = 1 / T = 1 / 0,000 25 = 4 000 Hz." },
      { question: "Un carré de 0 à 5 V a un rapport cyclique de 20 %. Sa valeur moyenne ?", options: ["1 V", "2,5 V", "4 V", "0,5 V"], answer: 0, explain: "Moyenne = 5 × 0,2 = 1 V." },
      { question: "Le générateur est réglé « 2 V crête, décalage 3 V ». Le signal va de :", options: ["1 V à 5 V", "−2 V à 2 V", "3 V à 5 V", "0 à 6 V"], answer: 0, explain: "Le décalage est le milieu : 3 − 2 = 1 V et 3 + 2 = 5 V." },
      { question: "À l'oscilloscope en couplage AC, un signal de 0 à 5 V (carré, 50 %) apparaît :", options: ["Entre −2,5 et +2,5 V", "Entre 0 et 5 V", "Plat à 2,5 V", "Entre 0 et 2,5 V"], answer: 0, explain: "Le couplage AC retire la moyenne (2,5 V) : il reste ±2,5 V." },
      { question: "Une puissance divisée par 2 correspond à :", options: ["−3 dB", "−6 dB", "−2 dB", "−10 dB"], answer: 0, explain: "10 × log(0,5) ≈ −3 dB en puissance." },
      { question: "Le GBF (50 Ω interne) affiche 1 V crête « à vide ». Chargé par 50 Ω, la crête devient :", options: ["0,5 V", "1 V", "2 V", "0,25 V"], answer: 0, explain: "Pont 50 Ω / 50 Ω : la moitié de la tension à vide." },
    ],
    mission: {
      id: "boss-1-3-m", level: 1, title: "Le triangle derrière l'atténuateur", client: "L'Oscillateur fou", difficulty: "difficile", chapitre: 4,
      radio: "L'Oscillateur fou change de forme sans prévenir. Cette fois, il exige un triangle décalé, et il a caché un atténuateur entre ton générateur et son module.",
      points: () => [
        "Pose l'atténuateur : deux résistances en pont entre le générateur et le module.",
        "Calcule ce que le pont fait au signal : il divise la crête comme le décalage.",
        "Remonte au réglage du générateur : crête et décalage avant le pont.",
        "Vérifie à l'oscilloscope le bas, le haut et la période du triangle sur le module.",
      ],
      lecons: ["2I", "4H", "4J"],
      brief: (v) => `Un module de 100 kΩ doit recevoir un triangle qui va de ${fV(v.p!.lo)} à ${fV(v.p!.hi)}, à ${formatHz(v.p!.f)}. Mais il est branché derrière un atténuateur de deux résistances que tu dois poser : règle le générateur en conséquence.`,
      specs: (v) => [`Sur le module : triangle de ${fV(v.p!.lo)} à ${fV(v.p!.hi)} (à 0,15 V près), à ${formatHz(v.p!.f)}.`, "Deux résistances en pont entre le générateur et le module : la crête du générateur doit dépasser de 80 % celle du module.", "Voie 1 de l'oscilloscope aux bornes du module."],
      palette: { gbf: true, oscillo: 1, charge: true, resistances: 2 }, need: { gbf: 1, oscillo: 1, charge: 1 }, minR: 2,
      time: (v) => ({ tEnd: 4 / v.p!.f, dt: 1 / v.p!.f / 200 }),
      variants: [{ ...V0, load: 100000, p: { lo: -1, hi: 3, f: 500 } }, { ...V0, load: 100000, p: { lo: 0.5, hi: 2.5, f: 2000 } }, { ...V0, load: 100000, p: { lo: -2, hi: 2, f: 100 } }],
      extra: (c) => {
        const g = c.of("gbf")[0];
        const m = scopeStats(c, 1);
        const want = (c.v.p!.hi - c.v.p!.lo) / 2;
        return [
          needScope(c, 1, "charge", "aux bornes du module"),
          chk(g?.wave?.shape === "triangle", "Forme triangulaire.", "Le module attend un triangle."),
          chk(!!m && Math.abs(m.min - c.v.p!.lo) <= 0.15 && Math.abs(m.max - c.v.p!.hi) <= 0.15, `Le module voit ${fV(m?.min ?? 0)} à ${fV(m?.max ?? 0)}.`, `Le module voit ${fV(m?.min ?? 0)} à ${fV(m?.max ?? 0)}. Le pont divise aussi le décalage.`),
          chk(!!m && near(m.freq, c.v.p!.f, 0.05), `Fréquence : ${formatHz(m?.freq ?? 0)}.`, `Fréquence : ${formatHz(m?.freq ?? 0)} au lieu de ${formatHz(c.v.p!.f)}.`),
          chk((g?.wave?.peak ?? 0) >= 1.8 * want, "L'atténuateur divise vraiment le signal.", "La crête du générateur est presque celle du module : l'atténuateur ne divise pas assez (au moins par 1,8)."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-1-3-e", level: 1, difficulty: "difficile", chapitre: 4,
      title: "Moins 6 dB, pas un de plus", client: "L'Oscillateur fou",
      radio: "L'Oscillateur fou envoie 4 V crête et te défie : moins 6 décibels, pas un de plus, pas un de moins.",
      points: [
        "Traduis −6 dB en rapport de tensions.",
        "Choisis deux résistances du bac qui donnent ce rapport, avec plus de 1 kΩ au total.",
        "Câble le pont entre les rails.",
        "Mesure la sortie à l'oscilloscope, pince de masse sur le rail −.",
      ],
      lecons: ["2I", "4F", "4J"],
      brief: "Le GBF sort un sinus de 4 V crête à 1 kHz. Construis un atténuateur de −6 dB : l'oscilloscope, branché sur sa sortie, doit montrer 3,8 à 4,2 V crête à crête. La résistance totale du pont doit dépasser 1 kΩ.",
      tips: [],
      start: [],
      tray: { resistors: [470, 1000, 2200, 4700, 10000], leds: [] },
      gen: GEN("sine", 4, 1000, "GBF ∿ 1 kHz · 4 V crête"),
      scope: true,
      checks: (c) => {
        const tip = scopeTip(c);
        const net = nets(c.board);
        const pp = c.scope?.stats?.pp ?? 0;
        const rs = alive(c, "resistor");
        const total = rs.filter((r) => [net(r.a), net(r.b)].includes(net("T+")) || [net(r.a), net(r.b)].includes(net("T-"))).reduce((s, r) => s + (r.ohms ?? 0), 0);
        return [
          mc("Sonde sur la sortie de l'atténuateur, masse sur T−", !!tip && tip !== net("T+") && tip !== net("T-")),
          mc("3,8 à 4,2 V crête à crête à l'écran", !!tip && c.board.power && pp >= 3.8 && pp <= 4.2),
          mc("Pont de plus de 1 kΩ", total > 1000),
        ];
      },
      xpPerStar: 90,
    },
  },
  // ——— 1.4 Condensateurs ———
  {
    level: 1, chapter: 5, name: "La Charge lente", pitch: "Elle compte en constantes de temps et en pourcentages. Une milliseconde de trop et elle te rattrape.",
    quiz: [
      { question: "Un courant constant de 1 mA charge un condensateur de 1 µF. De combien monte la tension ?", options: ["1 V par milliseconde", "1 V par seconde", "1 mV par milliseconde", "1 000 V par milliseconde"], answer: 0, explain: "Montée = I × t / C = 0,001 × 0,001 / 0,000 001 = 1 V en 1 ms. Un courant constant donne une rampe." },
      { question: "Une pastille de condensateur est marquée 473. Sa capacité ?", options: ["47 nF", "473 pF", "4,7 nF", "470 nF"], answer: 0, explain: "47 suivi de 3 zéros, en picofarads : 47 000 pF = 47 nF." },
      { question: "Un condensateur de 10 µF chargé sous 9 V stocke une énergie de :", options: ["405 µJ", "90 µJ", "810 µJ", "45 µJ"], answer: 0, explain: "E = ½ C U² = 0,5 × 10⁻⁵ × 81 = 4,05 × 10⁻⁴ J." },
      { question: "τ = 1 s, charge sous 10 V depuis 0. Tension après 2 s ?", options: ["8,6 V", "6,3 V", "9,5 V", "7,5 V"], answer: 0, explain: "2 s font 2 τ : le tableau donne 86 %. 0,86 × 10 = 8,6 V." },
      { question: "Combien de temps pour charger un condensateur à 50 % ?", options: ["0,7 τ", "0,5 τ", "1 τ", "1,4 τ"], answer: 0, explain: "Le tableau donne 50 % à 0,7 τ. À 1 τ, on est déjà à 63 %." },
      { question: "Deux condensateurs de 10 µF en série font :", options: ["5 µF", "20 µF", "10 µF", "100 µF"], answer: 0, explain: "En série, deux condensateurs égaux font la moitié d'un seul : 5 µF. C'est l'inverse des résistances." },
      { question: "Un condensateur de 100 µF se décharge dans 10 kΩ depuis 12 V. Tension après 2 s ?", options: ["1,6 V", "4,4 V", "0,16 V", "6 V"], answer: 0, explain: "τ = 1 s. Après 2 τ, il reste 13,5 % : 0,135 × 12 ≈ 1,6 V." },
      { question: "Le courant dans un condensateur de 1 µF dont la tension monte de 5 V en 1 ms vaut :", options: ["5 mA", "5 µA", "0,2 mA", "50 mA"], answer: 0, explain: "I = C × montée / t = 0,000 001 × 5 / 0,001 = 5 mA." },
      { question: "Pour atteindre les deux tiers de la tension finale au bout de 1 s, il faut τ ≈ :", options: ["0,91 s", "0,67 s", "1,5 s", "1 s"], answer: 0, explain: "Les deux tiers sont atteints à 1,1 τ. τ = 1 / 1,1 ≈ 0,91 s." },
      { question: "Un électrolytique 25 V monté à l'envers sur 12 V :", options: ["Chauffe, gonfle et peut éclater", "Fonctionne normalement", "Se comporte en circuit ouvert", "Divise la tension par deux"], answer: 0, explain: "L'électrolytique est polarisé : en inverse, son isolant se détruit et il conduit, chauffe et éclate." },
      { question: "À l'instant de la mise sous tension, un condensateur vide se comporte comme :", options: ["Un fil", "Un interrupteur ouvert", "Une pile", "Une résistance très grande"], answer: 0, explain: "Sa tension ne peut pas sauter : elle vaut encore 0 V, comme aux bornes d'un fil. Seule R limite le courant." },
      { question: "Un son posé sur 4 V continus traverse un condensateur de liaison. De l'autre côté, on trouve :", options: ["Le son seul, sans les 4 V", "Les 4 V seuls, sans le son", "Le son et les 4 V", "Rien du tout"], answer: 0, explain: "Le condensateur de liaison bloque le continu et transmet les variations." },
      { question: "Au bout de combien de constantes de temps considère-t-on une charge comme terminée ?", options: ["5", "1", "2", "100"], answer: 0, explain: "Après 5 τ, le condensateur est à 99 % de la tension finale." },
    ],
    mission: {
      id: "boss-1-4-m", level: 1, title: "Le seuil à l'heure pile", client: "La Charge lente", difficulty: "difficile", chapitre: 5,
      radio: "Ton adversaire ne te laisse aucune marge : une tension précise, à un instant précis, et pas un milliampère de trop tiré sur la pile.",
      points: () => [
        "Dessine la résistance en série et le condensateur vers la borne −.",
        "Avec le tableau de la charge, trouve combien de constantes de temps il faut pour atteindre la fraction demandée.",
        "Déduis-en la constante de temps, puis choisis R assez grande pour tenir le courant, et C en conséquence.",
        "Vérifie à l'oscilloscope la tension du condensateur à l'instant demandé.",
      ],
      lecons: ["5H", "5I"],
      brief: (v) => `Un condensateur se charge par une résistance sur la pile de ${v.volts} V. À l'instant ${fs(v.p!.t)} exactement, sa tension doit valoir ${fV(v.p!.u)}. La pile ne fournit jamais plus de ${v.total} mA.`,
      specs: (v) => [`À t = ${fs(v.p!.t)}, la tension du condensateur vaut ${fV(v.p!.u)} à 5 % près.`, `Courant maximal de la pile : ${v.total} mA.`, "Voie 1 de l'oscilloscope aux bornes du condensateur. U(t) = U × (1 − e^(−t / RC))."],
      palette: { condensateur: 1, oscillo: 1, resistances: 1 }, need: { condensateur: 1, oscillo: 1 }, minR: 1,
      time: (v) => ({ tEnd: 2 * v.p!.t, dt: v.p!.t / 200 }),
      variants: [{ volts: 9, min: 0, max: 0, total: 1, p: { u: 6, t: 1 } }, { volts: 12, min: 0, max: 0, total: 5, p: { u: 4, t: 0.05 } }, { volts: 5, min: 0, max: 0, total: 10, p: { u: 4.5, t: 0.01 } }],
      extra: (c) => {
        const sim = c.time();
        const s = sim.scopes[0];
        const k = sim.t.findIndex((t) => t >= c.v.p!.t - 1e-12);
        const u = s && k >= 0 ? Math.abs(s.v[k]) : 0;
        return [
          needScope(c, 1, "condensateur", "aux bornes du condensateur"),
          chk(near(u, c.v.p!.u, 0.05), `À ${fs(c.v.p!.t)}, le condensateur est à ${fV(u)}.`, `À ${fs(c.v.p!.t)}, le condensateur est à ${fV(u)} au lieu de ${fV(c.v.p!.u)}. RC = t / ln(U / (U − u)).`),
          chk(sim.sourceMA <= c.v.total!, `Courant maximal : ${fmA(sim.sourceMA)}.`, `Au démarrage la pile fournit ${fmA(sim.sourceMA)}, pour ${c.v.total} mA au plus : R est trop faible.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-1-4-e", level: 1, difficulty: "difficile", chapitre: 5,
      radio: "Ton adversaire envoie un carré qui passe la moitié du temps à 9 V. Il veut à la place une tension presque fixe : sa moyenne.",
      points: [
        "Place la résistance en série depuis le rail +, et le condensateur vers le rail −.",
        "Choisis une constante de temps bien plus longue que la période du carré (20 ms).",
        "Câble, puis pose l'oscilloscope sur le condensateur.",
        "Lis la moyenne et la variation crête à crête.",
      ],
      lecons: ["4G", "5H", "5L"],
      title: "Lisser un carré", client: "La Charge lente",
      brief: "Le GBF sort des créneaux de 0 à 9 V à 50 Hz. Transforme-les en tension continue avec une cellule RC : à l'oscilloscope, sur le condensateur, une moyenne entre 4 et 5 V et moins de 1 V de variation crête à crête.",
      tips: [],
      start: [],
      tray: { resistors: [100, 1000, 10000], leds: [], caps: [1e-6, 10e-6, 100e-6, 1000e-6] },
      gen: GEN("square", 4.5, 50, "GBF ⊓ 50 Hz · 0–9 V", 4.5),
      scope: true,
      checks: (c) => {
        const tip = scopeTip(c);
        const net = nets(c.board);
        const caps = alive(c, "capacitor");
        const onCap = !!tip && caps.some((k) => [net(k.a), net(k.b)].includes(tip)) && tip !== net("T+");
        const st = c.scope?.stats;
        return [
          mc("Sonde sur le condensateur, masse sur T−", onCap),
          mc("Moyenne entre 4 et 5 V", onCap && !!st && st.mean >= 4 && st.mean <= 5),
          mc("Ondulation sous 1 V crête à crête", onCap && !!st && st.pp < 1 && c.board.power),
          mc("Aucun condensateur éclaté", noDead(c) && caps.length > 0),
        ];
      },
      xpPerStar: 90,
    },
  },
  // ——— 1.5 Inductances et transformateurs ———
  {
    level: 1, chapter: 7, name: "Le Bobineur", pitch: "Il stocke l'énergie dans un champ et la recrache à la coupure. Sa constante, c'est L sur R.",
    quiz: [
      { question: "Une bobine fait 60 µH avec 40 spires. Même forme, 80 spires : quelle inductance ?", options: ["240 µH", "120 µH", "60 µH", "480 µH"], answer: 0, explain: "L'inductance varie comme le carré du nombre de spires : deux fois plus de spires, quatre fois plus d'inductance." },
      { question: "Une bobine de 100 mH et une résistance totale de 100 Ω. Constante de temps ?", options: ["1 ms", "10 s", "0,1 ms", "10 ms"], answer: 0, explain: "τ = L / R = 0,1 / 100 = 1 ms." },
      { question: "Une bobine de 10 mH voit son courant chuter de 100 mA en 1 µs. Quelle tension apparaît ?", options: ["1 000 V", "1 V", "10 V", "100 V"], answer: 0, explain: "U = L × changement de courant / durée = 0,01 × 0,1 / 0,000 001 = 1 000 V : la surtension de coupure." },
      { question: "Un transformateur 230 V / 12 V, rapport de spires primaire/secondaire ≈ :", options: ["19", "12", "230", "0,05"], answer: 0, explain: "N1/N2 = U1/U2 = 230/12 ≈ 19." },
      { question: "Ce transformateur débite 2 A au secondaire. Courant au primaire (idéal) ?", options: ["≈ 104 mA", "2 A", "38 A", "1 A"], answer: 0, explain: "Les puissances s'égalisent : 12 × 2 = 24 W ; 24 / 230 ≈ 0,104 A." },
      { question: "Le secondaire « 12 V » d'un transfo est une valeur efficace. Sa crête ?", options: ["17 V", "12 V", "8,5 V", "24 V"], answer: 0, explain: "12 × √2 ≈ 17 V." },
      { question: "Un relais sous 12 V consomme 30 mA. On le protège par une résistance de 470 Ω au lieu d'une diode. Surtension à la coupure ?", options: ["≈ 14 V", "0,7 V", "12 V", "≈ 470 V"], answer: 0, explain: "Surtension = I × R = 0,03 × 470 ≈ 14 V. Le relais relâche plus vite qu'avec une diode." },
      { question: "Pourquoi un transformateur ne fonctionne-t-il pas en continu ?", options: ["Seul un courant qui change crée une tension au secondaire", "Le fer bloque le continu", "Le cuivre fond", "Il faudrait plus de spires"], answer: 0, explain: "Le secondaire ne réagit qu'aux changements du champ magnétique. En continu, le primaire n'est plus qu'un fil." },
      { question: "La diode de roue libre sur une bobine de relais se monte :", options: ["En inverse, cathode vers le +", "En série dans le sens passant", "En direct, anode vers le +", "En série dans le sens bloquant"], answer: 0, explain: "Elle ne conduit pas en marche normale et offre un chemin au courant de la bobine à la coupure." },
      { question: "Bobine de relais de 0,5 H parcourue par 40 mA. Énergie stockée ?", options: ["0,4 mJ", "10 mJ", "20 mJ", "0,8 mJ"], answer: 0, explain: "E = ½ × L × I² = 0,5 × 0,5 × 0,04² = 0,0004 J." },
      { question: "Après une constante de temps L/R, le courant dans la bobine a atteint :", options: ["63 % de sa valeur finale", "37 %", "50 %", "100 %"], answer: 0, explain: "Même tableau que pour le condensateur : 63 % après une constante de temps." },
      { question: "Deux bobines de 10 mH en série (sans couplage) font :", options: ["20 mH", "5 mH", "10 mH", "100 mH"], answer: 0, explain: "Comme des résistances : en série, les inductances s'ajoutent." },
    ],
    mission: {
      id: "boss-1-5-m", level: 1, title: "Régler L sur R", client: "Le Bobineur", difficulty: "difficile", chapitre: 7,
      radio: "Ton adversaire veut un courant qui s'installe en une milliseconde exactement, et il a caché 50 Ω dans le fil de sa bobine.",
      points: () => [
        "Calcule la résistance totale qui donne le bon courant final.",
        "Retranche les 50 Ω du fil : c'est la résistance à poser.",
        "Calcule l'inductance qui donne la constante de temps avec cette résistance totale.",
        "Vérifie le courant final et le temps de montée.",
      ],
      lecons: ["7B", "7C"],
      brief: (v) => `Une bobine en série avec une résistance, sur la pile de ${v.volts} V. Le courant doit s'établir avec une constante de temps de ${fs(v.p!.tau)}, et se stabiliser entre ${v.p!.imin} et ${v.p!.imax} mA. Attention : le fil de la bobine fait déjà 50 Ω.`,
      specs: (v) => [`τ = L / (R + 50 Ω) = ${fs(v.p!.tau)} à 10 % près (63 % du courant final).`, `Courant final entre ${v.p!.imin} et ${v.p!.imax} mA.`, "Une bobine, une résistance."],
      palette: { bobine: 1, resistances: 1, watts: true }, need: { bobine: 1 }, minR: 1,
      time: (v) => ({ tEnd: 6 * v.p!.tau, dt: v.p!.tau / 100 }),
      variants: [{ volts: 12, min: 0, max: 0, p: { tau: 1e-3, imin: 20, imax: 30 } }, { volts: 9, min: 0, max: 0, p: { tau: 1e-4, imin: 60, imax: 100 } }, { volts: 5, min: 0, max: 0, p: { tau: 1e-2, imin: 40, imax: 60 } }],
      extra: (c) => {
        const sim = c.time();
        const l = c.of("bobine")[0];
        const i = sim.mA(l.id).map(Math.abs);
        const fin = i.at(-1) ?? 0;
        const k = i.findIndex((x) => x >= 0.632 * fin);
        const tau = k >= 0 && fin > 0.1 ? sim.t[k] : 0;
        return [
          chk(near(tau, c.v.p!.tau, 0.1), `τ mesurée : ${fs(tau)}.`, `τ mesurée : ${tau ? fs(tau) : "—"} au lieu de ${fs(c.v.p!.tau)}. N'oublie pas les 50 Ω du fil.`),
          chk(fin >= c.v.p!.imin && fin <= c.v.p!.imax, `Courant final : ${fmA(fin)}.`, `Courant final : ${fmA(fin)}, hors de ${c.v.p!.imin} à ${c.v.p!.imax} mA.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-1-5-e", level: 1, difficulty: "difficile", chapitre: 7,
      title: "Le transfo sous charge", client: "Le Bobineur",
      radio: "Le petit transformateur du boss a un fil si fin qu'il perd de la tension dès qu'on lui demande du courant.",
      points: [
        "Vois le transformateur comme une source avec 220 Ω en série.",
        "Calcule, pour chaque résistance du bac, la crête qui reste sur la charge.",
        "Câble la plus petite résistance qui garde plus de 15 V crête.",
        "Vérifie la crête à l'oscilloscope.",
      ],
      lecons: ["2K", "6A"],
      brief: "Les rails sont alimentés par le secondaire d'un petit transformateur 12 V~ (17 V crête) au fil très fin : 220 Ω de résistance de bobinage. Charge-le le plus possible (la plus petite résistance du bac) sans que la crête ne tombe sous 15 V. Vérifie à l'oscilloscope.",
      tips: [],
      start: [],
      tray: { resistors: [470, 1000, 2200, 4700], leds: [] },
      gen: GEN("sine", 17, 50, "Secondaire 12 V~ · 220 Ω", 0, 220),
      scope: true,
      checks: (c) => {
        const net = nets(c.board);
        const tip = scopeTip(c);
        const loads = alive(c, "resistor").filter((r) => new Set([net(r.a), net(r.b)]).size === 2 && [net(r.a), net(r.b)].every((n) => n === net("T+") || n === net("T-")));
        const req = loads.length ? 1 / loads.reduce((s, r) => s + 1 / (r.ohms ?? 1e9), 0) : Infinity;
        const max = c.scope?.stats?.max ?? 0;
        return [
          mc("Sonde sur T+, masse sur T−", tip === net("T+")),
          mc("Crête d'au moins 15 V à l'écran", tip === net("T+") && c.board.power && max >= 15),
          mc("Charge lourde : au moins 6 mA crête", Number.isFinite(req) && max / req >= 0.006),
          mc("Rien ne chauffe", noHot(c)),
        ];
      },
      xpPerStar: 90,
    },
  },
  // ——— 1.6 Diodes ———
  {
    level: 1, chapter: 6, name: "Le Clapet", pitch: "Un sens pour passer, l'autre pour bloquer. Il redresse, il limite, il aiguille, et il ne pardonne aucun seuil oublié.",
    quiz: [
      { question: "Un régulateur 9 V demande au moins 2 V de marge. L'alimentation brute ondule de 0,8 V crête à crête. Le creux de l'ondulation doit rester au-dessus de :", options: ["11 V", "9,8 V", "9 V", "11,8 V"], answer: 0, explain: "Le régulateur doit tenir au point le plus bas : 9 + 2 = 11 V au creux, donc une crête vers 11,8 V." },
      { question: "Une pile de 9 V et un bloc de 12 V alimentent la même charge, chacun par sa propre diode (OU à diodes). Qui débite ?", options: ["Le bloc 12 V seul : la diode de la pile est bloquée", "Les deux, à parts égales", "La pile seule", "Aucun : les diodes s'opposent"], answer: 0, explain: "La charge monte à 12 − 0,6 ≈ 11,4 V : la cathode de la diode de la pile est plus haute que son anode, elle est bloquée. Débranche le bloc, la pile prend le relais sans coupure." },
      { question: "Redressement double alternance d'un 12 V~ par pont de diodes (2 × 0,7 V). Crête en sortie ?", options: ["15,6 V", "17 V", "16,3 V", "12 V"], answer: 0, explain: "17 V crête moins deux chutes de diode : 17 − 1,4 = 15,6 V." },
      { question: "Ondulation d'un redresseur double alternance (50 Hz), 100 mA, 2 200 µF ?", options: ["≈ 0,45 V", "≈ 0,9 V", "≈ 4,5 V", "≈ 45 mV"], answer: 0, explain: "Ondulation = I × t / C = 0,1 × 0,01 / 0,0022 ≈ 0,45 V (une bosse toutes les 10 ms)." },
      { question: "Le même redresseur en simple alternance : l'ondulation devient :", options: ["Deux fois plus grande", "Deux fois plus petite", "Identique", "Nulle"], answer: 0, explain: "Le condensateur n'est rechargé que 50 fois par seconde : il se vide deux fois plus longtemps." },
      { question: "Une diode 1N4148 en inverse sous 50 V : elle laisse passer :", options: ["Un courant de fuite minuscule (nA)", "Tout le courant", "0,7 A", "La moitié du courant"], answer: 0, explain: "En inverse, sous sa tension inverse maximale, une diode est bloquée : il ne passe qu'une fuite de quelques nA." },
      { question: "Zener 5,1 V, alimentée par 12 V via 330 Ω, charge 1 kΩ. Courant dans la zener ?", options: ["≈ 15,8 mA", "≈ 20,9 mA", "≈ 5,1 mA", "≈ 36 mA"], answer: 0, explain: "I(R) = (12 − 5,1)/330 = 20,9 mA ; charge 5,1 mA ; zener 20,9 − 5,1 = 15,8 mA." },
      { question: "Un transformateur a 920 spires au primaire et 48 au secondaire, sur le secteur 230 V. Tension du secondaire ?", options: ["12 V", "24 V", "4,4 V", "48 V"], answer: 0, explain: "Us = Up × Ns / Np = 230 × 48 / 920 = 12 V." },
      { question: "Tension inverse maximale sur la diode d'un redresseur simple alternance avec condensateur, 17 V crête :", options: ["≈ 34 V", "17 V", "8,5 V", "0,7 V"], answer: 0, explain: "Le condensateur reste à +17 V pendant que le transfo descend à −17 V : la diode voit environ 34 V en inverse." },
      { question: "Deux diodes tête-bêche aux bornes d'une entrée (vers la masse) servent à :", options: ["Limiter le signal à environ ±0,7 V", "Doubler la tension", "Redresser", "Lisser le continu"], answer: 0, explain: "Chaque diode conduit dès 0,7 V dans son sens : le signal ne peut pas sortir de ±0,7 V." },
      { question: "Sur une diode, l'anneau peint repère :", options: ["La cathode : le courant sort de ce côté", "L'anode", "La patte reliée à la masse", "Le côté le plus chaud"], answer: 0, explain: "Le courant passe de l'anode vers la cathode, et l'anneau marque la cathode." },
      { question: "Une diode Schottky a, par rapport à une diode silicium :", options: ["Un seuil plus bas (≈ 0,3 V)", "Un seuil plus haut", "Aucune fuite", "Une tension zener"], answer: 0, explain: "La Schottky conduit dès 0,3 V environ, au lieu de 0,7 V : elle fait perdre moins de tension." },
      { question: "Un détecteur a un condensateur dix fois trop gros. Qu'entend-on ?", options: ["Un son étouffé : les aigus ont disparu", "Un son plus fort", "Un sifflement aigu", "Rien de changé"], answer: 0, explain: "La constante de temps est trop longue : le condensateur ne suit plus les variations rapides de l'enveloppe." },
    ],
    mission: {
      id: "boss-1-6-m", level: 1, title: "Protéger l'entrée", client: "Le Clapet", difficulty: "difficile", chapitre: 6,
      radio: "Le Clapet présente une entrée fragile et un signal bien trop grand pour elle. Il ne veut voir ni tension trop haute, ni tension négative, ni courant gaspillé.",
      points: () => [
        "Place une résistance en série avec le signal.",
        "Place la zener entre la sortie et la masse, cathode vers la sortie : elle limite le haut à sa tension, et le bas à son seuil de diode.",
        "Calcule la résistance pour tenir le courant maximal de la source à la crête.",
        "Vérifie à l'oscilloscope le maximum et le minimum de la sortie.",
      ],
      lecons: ["6C", "6I", "6J"],
      brief: (v) => `Un signal de ${fV(v.p!.peak, 0)} crête arrive sur une entrée fragile qui ne supporte que de −0,9 V à ${fV(v.p!.vz + 0.3, 1)}. Limite-le avec une résistance et une zener, sans que la source ne fournisse plus de ${v.p!.imax} mA.`,
      specs: (v) => [`Sortie (aux bornes de la zener) : maximum entre ${fV(v.p!.vz - 0.3, 1)} et ${fV(v.p!.vz + 0.3, 1)}.`, "Minimum au-dessus de −0,9 V : la zener conduit aussi comme une diode.", `Courant maximal de la source : ${v.p!.imax} mA.`, "Voie 1 de l'oscilloscope aux bornes de la zener."],
      palette: { secteur: (v) => ({ label: `Signal ${v.p!.peak} V crête`, wave: { shape: "sine", peak: v.p!.peak, freq: 1000 } }), zener: 1, oscillo: 1, resistances: 1 },
      need: { gbf: 1, zener: 1, oscillo: 1 }, minR: 1,
      time: () => ({ tEnd: 4e-3, dt: 1e-5 }),
      variants: [{ ...V0, p: { peak: 12, vz: 5.1, imax: 10 } }, { ...V0, p: { peak: 20, vz: 3.3, imax: 5 } }, { ...V0, p: { peak: 9, vz: 6.2, imax: 3 } }],
      extra: (c) => {
        const z = c.of("zener")[0];
        const sc = scope(c, 1);
        const sign = sc && sc.v.reduce((s, x) => s + x, 0) < 0 ? -1 : 1;
        const m = sc ? measureSignal(sc.t, sc.v.map((x) => x * sign)) : null;
        const sim = c.time();
        return [
          needScope(c, 1, "zener", "aux bornes de la zener"),
          chk((z.vz ?? 5.1) === c.v.p!.vz, `Zener de ${fV(z.vz ?? 5.1, 1)}.`, `Il faut une zener de ${fV(c.v.p!.vz, 1)}.`),
          chk(!!m && m.max >= c.v.p!.vz - 0.3 && m.max <= c.v.p!.vz + 0.3, `Maximum : ${fV(m?.max ?? 0)}.`, `Maximum : ${fV(m?.max ?? 0)}. La zener se monte cathode vers le signal.`),
          chk(!!m && m.min >= -0.9, `Minimum : ${fV(m?.min ?? 0)}.`, `Minimum : ${fV(m?.min ?? 0)}, l'entrée ne supporte pas moins de −0,9 V.`),
          chk(sim.sourceMA <= c.v.p!.imax, `La source fournit ${fmA(sim.sourceMA)} au plus.`, `La source fournit ${fmA(sim.sourceMA)}, pour ${c.v.p!.imax} mA au plus. Pense à l'alternance négative : la zener y conduit dès 0,7 V.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-1-6-e", level: 1, difficulty: "difficile", chapitre: 6,
      title: "Le doubleur de tension", client: "Le Clapet",
      radio: "Le Clapet ne te donne que 4 V crête et en réclame presque 7 en continu. Pas de transformateur en plus : seulement des diodes et des condensateurs, et chaque seuil de diode compte.",
      points: [
        "Choisis tes diodes : chacune retire son seuil à la tension finale, et le doubleur en traverse deux.",
        "Premier étage : un condensateur en série et une diode vers le rail − remontent le signal au-dessus de zéro.",
        "Second étage : une diode charge le condensateur de sortie sur la crête du signal remonté.",
        "Ajoute une résistance de charge sur la sortie.",
        "Mesure à l'oscilloscope la moyenne et l'ondulation de la sortie.",
      ],
      lecons: ["6D", "6E", "6G", "6L"],
      brief: "Le GBF ne donne que 4 V crête (1 kHz), et il faut au moins 6,9 V continus. Monte un doubleur : deux diodes et deux condensateurs. Le bac propose des diodes ordinaires et des Schottky : le doubleur perd deux seuils, choisis celles qui en perdent le moins. Charge-le avec une résistance et prouve à l'oscilloscope une moyenne d'au moins 6,9 V et moins de 0,6 V d'ondulation.",
      tips: [],
      start: [],
      tray: { resistors: [10000, 100000], leds: [], caps: [100e-9, 470e-9], diodes: true, extras: ["schottky"] },
      gen: GEN("sine", 4, 1000, "GBF ∿ 1 kHz · 4 V crête"),
      scope: true,
      checks: (c) => {
        const net = nets(c.board);
        const tip = scopeTip(c);
        const st = c.scope?.stats;
        const load = !!tip && alive(c, "resistor").some((r) => [net(r.a), net(r.b)].includes(tip) && [net(r.a), net(r.b)].includes(net("T-")));
        return [
          mc("Deux diodes et deux condensateurs", alive(c, "diode").length >= 2 && alive(c, "capacitor").length >= 2),
          mc("Une charge entre la sortie et T−", load),
          mc("Moyenne d'au moins 6,9 V à l'écran (deux Schottky)", load && c.board.power && !!st && st.mean >= 6.9),
          mc("Ondulation sous 0,6 V", load && !!st && st.pp < 0.6),
        ];
      },
      xpPerStar: 90,
    },
  },
  // ——— 1.7 Impédance et réactance ———
  {
    level: 1, chapter: 8, name: "La Réactance", pitch: "Sa résistance change avec la fréquence. Elle ne laisse passer qu'une bande étroite, et seulement à ceux qui calculent.",
    quiz: [
      { question: "Un circuit bouchon résonne à 1 MHz avec un facteur de qualité de 50. Largeur de bande ?", options: ["20 kHz", "50 kHz", "2 kHz", "200 kHz"], answer: 0, explain: "Largeur de bande = f0 / Q = 1 000 000 / 50 = 20 kHz." },
      { question: "Un circuit d'accord résonne à 600 kHz avec 300 pF. Quelle capacité pour 1 200 kHz ?", options: ["75 pF", "150 pF", "600 pF", "1 200 pF"], answer: 0, explain: "La capacité est sous une racine carrée : pour doubler la fréquence, on la divise par quatre." },
      { question: "Où place-t-on le condensateur de découplage de 100 nF d'un circuit intégré ?", options: ["Au plus près de ses broches d'alimentation", "Près de la pile", "N'importe où sur le rail", "En série dans le fil d'alimentation"], answer: 0, explain: "Le découplage fournit les pointes de courant sur place : le moindre centimètre de piste ajoute de l'inductance et annule son effet." },
      { question: "Un passe-bas coupe à 2 kHz. On lui envoie 1 V à 20 kHz. Que reste-t-il à la sortie ?", options: ["Environ 0,1 V", "Environ 0,7 V", "Environ 0,5 V", "1 V"], answer: 0, explain: "Bien au-dessus de la coupure, sortie ≈ entrée × fc / f : une décade plus haut, dix fois moins (−20 dB)." },
      { question: "Réactance d'un condensateur de 100 nF à 1 kHz ?", options: ["1,59 kΩ", "159 Ω", "15,9 kΩ", "628 Ω"], answer: 0, explain: "Xc = 1 / (6,28 × f × C) = 1 / (6,28 × 1 000 × 0,000 000 1) ≈ 1 592 Ω." },
      { question: "Réactance d'une bobine de 10 mH à 10 kHz ?", options: ["628 Ω", "62,8 Ω", "100 Ω", "6,28 kΩ"], answer: 0, explain: "XL = 6,28 × f × L = 6,28 × 10 000 × 0,01 = 628 Ω." },
      { question: "Un passe-bas de 1 kΩ et 1 µF. Fréquence de coupure ?", options: ["159 Hz", "1 kHz", "1,59 kHz", "15,9 Hz"], answer: 0, explain: "fc = 1 / (6,28 × R × C) = 1 / (6,28 × 0,001) ≈ 159 Hz." },
      { question: "À sa fréquence de coupure, un filtre à une résistance et un condensateur laisse passer :", options: ["0,7 fois la tension d'entrée (−3 dB)", "La moitié", "Tout", "Un dixième"], answer: 0, explain: "À fc, la réactance du condensateur égale la résistance, et la sortie vaut 0,7 fois l'entrée." },
      { question: "Un passe-bas simple, une décade au-dessus de sa coupure, atténue d'environ :", options: ["20 dB", "6 dB", "3 dB", "40 dB"], answer: 0, explain: "Fréquence multipliée par 10 : sortie divisée par 10, soit −20 dB (−6 dB par octave)." },
      { question: "Liaison de 1 µF vers une entrée de 22 kΩ. Quels sons sont affaiblis ?", options: ["Ceux en dessous de 7 Hz environ : aucun son utile", "Ceux en dessous de 700 Hz", "Ceux au-dessus de 7 kHz", "Tous"], answer: 0, explain: "C'est un passe-haut : fc = 1 / (6,28 × 22 000 × 0,000 001) ≈ 7 Hz, bien sous les sons les plus graves." },
      { question: "Self de 240 µH et condensateur variable au maximum (365 pF). La radio est réglée :", options: ["En bas de la bande, vers 540 kHz", "En haut de la bande, vers 1,9 MHz", "Au milieu, vers 1 MHz", "Hors de toute station"], answer: 0, explain: "Capacité maximale, résonance la plus basse : f0 = 1 / (6,28 × √(L × C)) ≈ 538 kHz." },
      { question: "Résonance d'une bobine de 1 mH avec un condensateur de 1 µF ?", options: ["≈ 5 kHz", "≈ 1 kHz", "≈ 50 kHz", "≈ 500 Hz"], answer: 0, explain: "L × C = 0,000 000 001 ; sa racine carrée ≈ 0,000 031 6 ; f0 = 1 / (6,28 × 0,000 031 6) ≈ 5 kHz." },
      { question: "Deux passe-bas identiques branchés directement l'un derrière l'autre. À l'ancienne coupure, la sortie vaut :", options: ["Moins de la moitié de l'entrée", "0,7 fois l'entrée", "La moitié exactement", "L'entrée"], answer: 0, explain: "Chaque filtre seul donnerait 0,7, mais le second charge le premier : il reste environ 0,38." },
      { question: "Pour qu'un second filtre ne fausse pas le premier, on lui donne une résistance :", options: ["Environ 10 fois plus grande", "Égale", "10 fois plus petite", "Nulle"], answer: 0, explain: "Règle du facteur 10 : résistance dix fois plus grande, condensateur dix fois plus petit pour garder la même coupure." },
      { question: "La réactance d'un condensateur quand la fréquence double :", options: ["Est divisée par 2", "Double", "Ne change pas", "Est divisée par 4"], answer: 0, explain: "Xc = 1 / (6,28 × f × C) : la fréquence est en bas de la fraction." },
    ],
    mission: {
      id: "boss-1-7-m", level: 1, title: "Le filtre à deux cellules", client: "La Réactance", difficulty: "difficile", chapitre: 8,
      radio: "La Réactance ne veut entendre qu'une bande étroite autour de 1 kHz, et elle sait qu'une cellule mal choisie écrase l'autre.",
      points: () => [
        "Place un passe-haut, puis un passe-bas.",
        "Choisis leurs deux coupures de part et d'autre de 1 kHz.",
        "Donne à la seconde cellule des résistances dix fois plus grandes, pour qu'elle ne charge pas la première.",
        "Vérifie trois fréquences : 50 Hz, 1 kHz, 20 kHz.",
      ],
      lecons: ["8C", "8E", "8F"],
      brief: (v) => `Ne laisse passer que ce qui est autour de ${formatHz(v.p!.f)} : une cellule passe-haut suivie d'une cellule passe-bas. Au centre, il doit passer au moins 38 % du signal, ce qui est impossible si la seconde cellule charge la première.`,
      specs: (v) => [`À ${formatHz(v.p!.f)} : au moins 38 % du signal passe.`, `À ${formatHz(v.p!.f / 20)} et à ${formatHz(v.p!.f * 20)} : au plus 10 %.`, "Voie 1 de l'oscilloscope sur la sortie (le condensateur de la cellule passe-bas)."],
      palette: { secteur: (v) => ({ label: "Source audio", wave: { shape: "sine", peak: 1, freq: v.p!.f } }), condensateur: 2, oscillo: 1, resistances: 2 },
      need: { gbf: 1, condensateur: 2, oscillo: 1 }, minR: 2,
      time: (v) => ({ tEnd: 8 / v.p!.f, dt: 1 / v.p!.f / 100 }),
      variants: [{ ...V0, p: { f: 1000 } }, { ...V0, p: { f: 300 } }, { ...V0, p: { f: 5000 } }],
      extra: (c) => {
        const f = c.v.p!.f;
        const g0 = gainAt(c, f), gl = gainAt(c, f / 20, 6), gh = gainAt(c, f * 20, 40);
        return [
          needScope(c, 1, "condensateur", "sur la sortie"),
          chk(g0 >= 0.38, `Au centre, il passe ${Math.round(g0 * 100)} %.`, `Au centre, il ne passe que ${Math.round(g0 * 100)} %. Les deux fc doivent tomber sur ${formatHz(f)}, et la seconde cellule avoir une impédance 10 fois plus grande.`),
          chk(gl <= 0.1, `En dessous, il passe ${Math.round(gl * 100)} %.`, `À ${formatHz(f / 20)}, il passe ${Math.round(gl * 100)} % : le passe-haut ne coupe pas assez.`),
          chk(gh <= 0.1, `Au-dessus, il passe ${Math.round(gh * 100)} %.`, `À ${formatHz(f * 20)}, il passe ${Math.round(gh * 100)} % : le passe-bas ne coupe pas assez.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-1-7-e", level: 1, difficulty: "difficile", chapitre: 8,
      title: "Moins 3 dB à 1 kHz", client: "La Réactance",
      radio: "La Réactance impose le condensateur. À toi de trouver la résistance qui pose la coupure pile sur 1 kHz.",
      points: [
        "Calcule la résistance : fc = 1 / (6,28 × R × C).",
        "Prends la valeur du bac la plus proche.",
        "Câble le passe-bas : résistance en série, condensateur vers le rail −.",
        "Mesure la crête à crête sur le condensateur.",
      ],
      lecons: ["8C"],
      brief: "Avec un condensateur de 100 nF et une résistance, fabrique un passe-bas dont la coupure tombe sur le 1 kHz du GBF : à l'oscilloscope, le condensateur doit montrer 6,7 à 7,5 V crête à crête pour 10 V à l'entrée.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 1200, 1500, 1800, 2200, 3300], leds: [], caps: [100e-9] },
      gen: GEN("sine", 5, 1000, "GBF ∿ 1 kHz · 5 V crête"),
      scope: true,
      checks: (c) => {
        const net = nets(c.board);
        const tip = scopeTip(c);
        const caps = alive(c, "capacitor");
        const onCap = !!tip && tip !== net("T+") && caps.some((k) => [net(k.a), net(k.b)].includes(tip) && [net(k.a), net(k.b)].includes(net("T-")));
        const series = !!tip && alive(c, "resistor").some((r) => [net(r.a), net(r.b)].includes(tip) && [net(r.a), net(r.b)].includes(net("T+")));
        const pp = c.scope?.stats?.pp ?? 0;
        return [
          mc("Résistance en série, condensateur vers T−", onCap && series),
          mc("Sonde sur le condensateur, masse sur T−", onCap),
          mc("6,7 à 7,5 V crête à crête : −3 dB", onCap && c.board.power && pp >= 6.7 && pp <= 7.5),
        ];
      },
      xpPerStar: 90,
    },
  },
  // ——— 1.8 Radio AM ———
  {
    level: 1, chapter: 9, name: "La Porteuse", pitch: "Elle cache une voix dans 20 000 oscillations par seconde. Pour l'entendre, il faut l'éplucher sans l'abîmer.",
    quiz: [
      { question: "Tu remplaces la self d'accord par une self de quatre fois plus d'inductance, sans toucher au condensateur. La fréquence d'accord :", options: ["Est divisée par 2", "Est divisée par 4", "Double", "Ne change pas"], answer: 0, explain: "f0 = 1 / (6,28 × √(L × C)) : L multipliée par 4, √L multipliée par 2, donc f divisée par 2." },
      { question: "Une porteuse de 1 MHz modulée par un son de 5 kHz occupe une bande de :", options: ["10 kHz", "5 kHz", "1 MHz", "2 MHz"], answer: 0, explain: "Deux bandes latérales, de 995 à 1 005 kHz : 10 kHz de large." },
      { question: "Une porteuse de 2 V crête modulée à 50 % varie entre :", options: ["1 et 3 V crête", "0 et 4 V", "1,5 et 2,5 V", "0 et 2 V"], answer: 0, explain: "2 × (1 ± 0,5) : de 1 à 3 V crête." },
      { question: "Au-delà de 100 % de modulation, on obtient :", options: ["Une surmodulation : l'enveloppe est déformée", "Plus de volume sans défaut", "Une modulation de fréquence", "Rien de plus"], answer: 0, explain: "L'enveloppe passe par zéro et se replie : le son détecté est distordu." },
      { question: "Le détecteur d'enveloppe (diode + RC) doit avoir τ :", options: ["Bien plus longue que la période de la porteuse, bien plus courte que celle du son", "Égale à la période de la porteuse", "Plus longue que la période du son", "Nulle"], answer: 0, explain: "Trop courte, il suit la porteuse ; trop longue, il ne suit plus le son." },
      { question: "Un circuit d'accord réglé sur 1 MHz avec une self de 250 µH demande C ≈ :", options: ["100 pF", "1 nF", "10 pF", "100 nF"], answer: 0, explain: "C = 1 / ((6,28 × f0)² × L) = 1 / (39 400 000 000 000 × 0,000 25) ≈ 101 pF." },
      { question: "Pour accorder de 530 à 1 600 kHz avec une bobine fixe, le condensateur doit varier d'un rapport :", options: ["≈ 9", "≈ 3", "≈ 1,7", "≈ 30"], answer: 0, explain: "Pour multiplier la fréquence par 3, il faut diviser la capacité par 3 × 3 : (1 600 / 530)² ≈ 9." },
      { question: "Le condensateur de liaison après le détecteur sert à :", options: ["Retirer le continu pour ne garder que le son", "Accorder la station", "Redresser", "Amplifier"], answer: 0, explain: "La sortie du détecteur est l'enveloppe, toujours positive : le passe-haut la recentre sur 0." },
      { question: "La sélectivité d'un circuit d'accord s'améliore quand :", options: ["Son facteur de qualité Q augmente", "Sa résistance série augmente", "On réduit L et C", "On ajoute une diode"], answer: 0, explain: "Largeur de bande = f0 / Q : plus Q est grand, plus la résonance est étroite." },
      { question: "Une diode au germanium est préférée dans le détecteur d'une radio simple car :", options: ["Son seuil (≈ 0,2 V) détecte les signaux faibles", "Elle supporte plus de courant", "Elle émet de la lumière", "Elle accorde la station"], answer: 0, explain: "Les signaux d'antenne font quelques centaines de mV : un seuil de 0,7 V les perdrait." },
      { question: "Porteuse 20 kHz, son 500 Hz. Une τ de détection convenable est :", options: ["0,2 ms", "5 µs", "20 ms", "2 s"], answer: 0, explain: "Il faut 50 µs ≪ τ ≪ 2 ms : 0,2 ms convient." },
      { question: "Un émetteur AM double sa puissance de porteuse. La tension reçue augmente de :", options: ["√2 (+3 dB)", "×2", "×4", "Rien"], answer: 0, explain: "La puissance va comme le carré de la tension : ×2 en puissance donne ×1,41 en tension." },
    ],
    mission: {
      id: "boss-1-8-m", level: 1, title: "Du signal d'antenne au son", client: "La Porteuse", difficulty: "difficile", chapitre: 9,
      radio: "La Porteuse cache une voix dans vingt mille oscillations par seconde. Elle veut la voir ressortir seule, centrée sur zéro.",
      points: () => [
        "Place le détecteur : diode, puis condensateur et résistance vers la masse.",
        "Règle sa constante de temps entre la période de la porteuse et celle du son.",
        "Ajoute un condensateur de liaison et une résistance de sortie pour retirer le continu.",
        "Vérifie à l'oscilloscope la fréquence, l'amplitude et la moyenne de la sortie.",
      ],
      lecons: ["6K", "8E", "9B"],
      brief: (v) => `Une porteuse de 20 kHz (3 V crête) transporte un son de 500 Hz, modulé à ${Math.round((v.p?.depth ?? 0.5) * 100)} %. Récupère le son, centré sur 0 V : détecteur à diode, puis condensateur de liaison et résistance de sortie.`,
      specs: (v) => [`Sortie centrée : moyenne entre −0,3 et +0,3 V.`, `Amplitude du son : ${fV(6 * (v.p?.depth ?? 0.5), 1)} crête à crête, à 30 % près.`, "Fréquence de sortie : 500 Hz, pas 20 kHz.", "Voie 1 de l'oscilloscope aux bornes de la résistance de sortie."],
      palette: { secteur: (v) => ({ label: "Antenne accordée", wave: { shape: "sine", peak: 3, freq: 20000, am: { freq: 500, depth: v.p?.depth ?? 0.5 } } }), diode: 1, condensateur: 2, oscillo: 1, resistances: 2 },
      need: { gbf: 1, diode: 1, condensateur: 2, oscillo: 1 }, minR: 2,
      time: () => ({ tEnd: 0.02, dt: 2.5e-6 }),
      variants: [{ ...V0, p: { depth: 0.5 } }, { ...V0, p: { depth: 0.3 } }],
      extra: (c) => {
        const sc = scope(c, 1, undefined, 0.4);
        // On lisse sur une période de porteuse (50 µs) : on juge le son, pas le résidu de 20 kHz.
        const n = 20;
        const smooth = sc ? sc.v.map((_, k) => { const w = sc.v.slice(Math.max(0, k - n + 1), k + 1); return w.reduce((a, b) => a + b, 0) / w.length; }).slice(n) : [];
        const m = sc ? measureSignal(sc.t.slice(n), smooth) : null;
        const want = 6 * (c.v.p?.depth ?? 0.5);
        return [
          needScope(c, 1, "resistance", "aux bornes de la résistance de sortie"),
          chk(!!m && Math.abs(m.mean) <= 0.3, `Moyenne : ${fV(m?.mean ?? 0)}.`, `Moyenne : ${fV(m?.mean ?? 0)}. Le condensateur de liaison doit être en série, et R × C bien plus court que la durée observée.`),
          chk(!!m && near(m.pp, want, 0.3), `Son de ${fV(m?.pp ?? 0)} crête à crête.`, `Son de ${fV(m?.pp ?? 0)} crête à crête au lieu de ${fV(want, 1)}. Vérifie τ du détecteur (entre 50 µs et 2 ms) et que la liaison laisse passer 500 Hz.`),
          chk(!!m && m.freq > 400 && m.freq < 600, `Fréquence de sortie : ${formatHz(m?.freq ?? 0)}.`, `Fréquence de sortie : ${formatHz(m?.freq ?? 0)}. C'est le son (500 Hz) qu'on veut : le détecteur doit lisser la porteuse.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-1-8-e", level: 1, difficulty: "difficile", chapitre: 9,
      title: "Le détecteur d'enveloppe", client: "La Porteuse",
      radio: "La Porteuse envoie 5 V crête à 10 kHz. Ton détecteur doit tenir la crête sans la lâcher, rester assez vif pour suivre un son, et le faire entendre dans un écouteur.",
      points: [
        "Câble la diode depuis le rail +, puis le condensateur vers le rail −.",
        "La charge, c'est l'écouteur : branche-le en parallèle du condensateur. Le bac en a deux, un seul convient.",
        "Choisis une constante de temps longue devant la période de la porteuse.",
        "Pas trop longue : il doit encore suivre un son.",
        "Mesure à l'oscilloscope la moyenne et l'ondulation.",
      ],
      lecons: ["6G", "6K"],
      brief: "Le GBF joue la porteuse : 5 V crête à 10 kHz. Monte un détecteur crête : une diode, un condensateur, et l'écouteur du poste comme charge (pas de résistance à sa place). Il doit donner au moins 3,3 V de moyenne avec moins de 0,6 V d'ondulation, mais rester assez vif pour suivre un son de 500 Hz : R × C ne doit pas dépasser 1,2 ms, R étant la résistance de l'écouteur.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 10000], leds: [], caps: [10e-9, 100e-9, 470e-9, 1e-6], extras: ["ecouteur:2000", "ecouteur:32"], diodes: true },
      gen: GEN("sine", 5, 10000, "Porteuse ∿ 10 kHz · 5 V crête"),
      scope: true,
      checks: (c) => {
        const net = nets(c.board);
        const tip = scopeTip(c);
        const st = c.scope?.stats;
        const onCap = !!tip && alive(c, "capacitor").some((k) => [net(k.a), net(k.b)].includes(tip)) && alive(c, "diode").some((d) => net(d.b) === tip);
        const taus = rcPairs(c);
        const casque = !!tip && alive(c, "resistor").some((r) => r.role === "ecouteur" && [net(r.a), net(r.b)].includes(tip) && [net(r.a), net(r.b)].includes(net("T-")));
        return [
          mc("Sonde sur la sortie du détecteur (cathode et condensateur)", onCap),
          mc("L'écouteur en charge, de la sortie au rail −", casque),
          mc("Au moins 3,3 V de moyenne", onCap && casque && c.board.power && !!st && st.mean >= 3.3),
          mc("Ondulation sous 0,6 V", onCap && !!st && st.pp < 0.6),
          mc("R × C de 1,2 ms au plus : il suivra le son", taus.length > 0 && Math.max(...taus) <= 1.2e-3),
        ];
      },
      xpPerStar: 90,
    },
  },
  // ——— 1.9 La façade : interrupteurs, relais, voyants, composants variables ———
  {
    level: 1, chapter: 3, name: "Le Commutateur", pitch: "Il garde la façade de ta radio : contacts, relais, voyants et réglages. Une erreur de logique, et la radio reste muette.",
    quiz: [
      { question: "Pourquoi les connecteurs d'alimentation sont-ils détrompés ?", options: ["Pour qu'on ne puisse pas les brancher à l'envers", "Pour tenir plus de courant", "Pour réduire les parasites", "Pour être moins chers"], answer: 0, explain: "Un détrompeur rend l'inversion de polarité mécaniquement impossible : c'est la protection la moins chère qui soit." },
      { question: "Un potentiomètre monté en résistance variable limite une LED. Curseur en butée, il tombe à 0 Ω. Que faut-il prévoir ?", options: ["Une résistance fixe en série, qui limite le courant même à 0 Ω", "Rien, un potentiomètre ne descend jamais à 0 Ω", "Un second potentiomètre en parallèle", "Un interrupteur sur le curseur"], answer: 0, explain: "En butée, il ne reste que la LED sur la pile : elle grille. Une résistance fixe en série garde un minimum de protection." },
      { question: "Un interrupteur « DPDT » commande :", options: ["Deux circuits, chacun vers deux positions", "Un circuit, deux positions", "Deux circuits, une position", "Un seul contact momentané"], answer: 0, explain: "Double Pole (deux circuits commandés ensemble), Double Throw (deux positions chacun)." },
      { question: "Un poussoir « NC » est :", options: ["Fermé au repos, ouvert quand on appuie", "Ouvert au repos, fermé quand on appuie", "Toujours fermé", "Un inverseur"], answer: 0, explain: "NC = normalement fermé : l'appui ouvre le contact." },
      { question: "Le moteur du cadran ne doit tourner que si l'interrupteur de marche ET l'inverseur « cadran auto » sont fermés. Les deux contacts se montent :", options: ["En série", "En parallèle", "L'un en série, l'autre sur la masse", "Peu importe"], answer: 0, explain: "Série = ET : le courant ne passe que si les deux sont fermés." },
      { question: "Voyant « PRÊT » : contacts antenne et secteur en série, le bouton test en parallèle sur l'ensemble. Le voyant s'allume pour :", options: ["(Antenne ET secteur) OU test", "Antenne ET (secteur OU test)", "Antenne OU secteur OU test", "Antenne ET secteur ET test"], answer: 0, explain: "Série = ET, parallèle = OU : le bouton test court-circuite toute la branche." },
      { question: "Un relais 24 V a un électroaimant de 480 Ω. Courant de commande ?", options: ["50 mA", "20 mA", "5 mA", "0,5 A"], answer: 0, explain: "I = 24 / 480 = 0,05 A." },
      { question: "Un voyant est commandé par quatre contacts. Combien de lignes compte sa table de vérité ?", options: ["16", "8", "4", "12"], answer: 0, explain: "Chaque contact a deux états : 2 × 2 × 2 × 2 = 16 combinaisons." },
      { question: "Voyant bleu (3,4 V) sur 5 V à 8 mA. Résistance ?", options: ["200 Ω", "625 Ω", "425 Ω", "68 Ω"], answer: 0, explain: "R = (5 − 3,4) / 0,008 = 200 Ω." },
      { question: "Le cadran de la radio doit être étalonné une fois, au tournevis, et ne plus bouger. Le meilleur choix :", options: ["Un ajustable sur la carte, à l'intérieur du boîtier", "Un potentiomètre de façade", "Deux résistances fixes soudées à la main", "Un interrupteur à plusieurs positions"], answer: 0, explain: "Un réglage qu'on fait une fois pour toutes se cache à l'intérieur : l'utilisateur ne peut pas le dérégler par erreur." },
      { question: "La radio s'arrête puis repart quand on bouge son fil d'alimentation. La cause la plus probable :", options: ["Un faux contact dans un connecteur", "Une résistance trop faible", "Une LED à l'envers", "Une pile trop neuve"], answer: 0, explain: "Une panne qui dépend des mouvements vient presque toujours d'une liaison qui s'ouvre et se referme." },
      { question: "Une résistance CMS porte le marquage « 331 ». Elle vaut :", options: ["330 Ω", "331 Ω", "33 kΩ", "3,3 kΩ"], answer: 0, explain: "33 suivi de 1 zéro : 330 Ω. Le troisième chiffre est un nombre de zéros." },
      { question: "Une LED rouge et sa résistance sont branchées sur 9 V : rien ne s'allume, et le voltmètre lit 9 V aux bornes de la LED. Verdict :", options: ["La LED est à l'envers : aucun courant ne passe", "La résistance est trop petite", "La pile est vide", "La LED est en court-circuit"], answer: 0, explain: "Sans courant, la résistance ne prend aucune tension : toute la pile se retrouve sur la LED, qui est branchée dans le mauvais sens." },
      { question: "Où place-t-on l'interrupteur de marche d'un appareil à pile ?", options: ["Sur le fil du +, juste après la pile", "Juste avant le voyant", "Entre le potentiomètre et le haut-parleur", "N'importe où, cela revient au même"], answer: 0, explain: "Coupé juste après la pile, plus rien n'est relié au + : aucun courant ne passe nulle part." },
    ],
    mission: {
      id: "boss-1-9-m", level: 1, title: "L'interrupteur général de la façade", client: "Le Commutateur", difficulty: "difficile", chapitre: 3,
      radio: "Le Commutateur garde la façade de ta radio. Il veut tout sur un seul schéma : une commande générale, un témoin, et un va-et-vient qui n'a le droit de marcher que si la commande générale est fermée.",
      points: () => [
        "Place l'interrupteur général juste après la pile : tout le courant doit passer par lui.",
        "Derrière lui, ajoute la branche du témoin vert et sa résistance.",
        "Sur une autre branche, dessine le va-et-vient de la lampe : deux inverseurs, deux navettes.",
        "Ouvre l'interrupteur général et bascule les inverseurs : rien ne doit s'allumer.",
      ],
      lecons: ["2G", "3A", "3B", "3D"],
      brief: (v) => `La façade de ta radio, sur ${v.volts} V : un interrupteur général S, un témoin vert « sous tension », et la lampe de cadran commandée en va-et-vient depuis deux inverseurs K1 et K2. Interrupteur général ouvert, tout est éteint, quelle que soit la position des inverseurs.`,
      specs: (v) => ["S ouvert : lampe et témoin éteints.", "S fermé : le témoin vert est allumé, et K1 ou K2 change toujours l'état de la lampe.", `Témoin entre ${v.min} et ${v.max} mA.`],
      palette: { lampe: 1, led: ["vert"], inter: 1, inverseur: 2, resistances: 2 }, need: { lampe: 1, "led:vert": 1, inter: 1, inverseur: 2 }, range: true,
      logics: [(s, k) => ({ lampe: s[0] && k[0] === k[1], "led:vert": s[0] }), (s, k) => ({ lampe: s[0] && k[0] !== k[1], "led:vert": s[0] })],
      variants: [{ volts: 12, min: 8, max: 15 }, { volts: 9, min: 6, max: 12 }, { volts: 24, min: 8, max: 15 }],
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-1-9-e", level: 1, difficulty: "difficile", chapitre: 3,
      title: "Deux voyants au même courant", client: "Le Commutateur",
      radio: "Le Commutateur pose deux LED sur la table, une rouge et une bleue. La même résistance pour les deux ? La bleue garde 3 V, la rouge 2 V : elles ne brilleraient pas pareil.",
      points: [
        "Calcule la résistance de la LED rouge pour environ 5 mA : elle reçoit 9 − 2 V.",
        "Calcule celle de la bleue pour le même courant : elle ne reçoit que 9 − 3 V.",
        "Pose le relais de 9 V : l'interrupteur, depuis le rail +, alimente son électroaimant, dont l'autre borne va au rail −.",
        "Amène le rail + sur le commun du contact. Les deux branches partent de l'autre borne du contact, chaque LED avec sa résistance, vers le rail −.",
        "Ferme l'interrupteur et mesure la tension aux bornes de la LED bleue.",
      ],
      lecons: ["2G", "3C", "3D"],
      brief: "La façade a deux voyants en parallèle sur la pile 9 V : un rouge « marche » et un bleu « cadran ». Ils doivent briller pareil : chacun entre 4,3 et 5,5 mA, avec sa propre résistance. Le bouton de marche ne les alimente pas lui-même : il commande l'électroaimant d'un relais, et c'est le contact du relais qui amène le + aux deux voyants. Choisis le relais qui tient la pile. Interrupteur fermé, prouve ensuite au voltmètre que la LED bleue a bien sa tension de seuil (2,8 à 3,3 V).",
      tips: [],
      start: [],
      tray: { resistors: [680, 1000, 1200, 1500, 2200], leds: ["rouge", "bleu"], extras: ["inter", "relais:5", "relais:9"] },
      checks: (c) => {
        const lit = litLeds(c);
        const ok = (col: string) => lit.some((p) => p.color === col && mA(c, p.id) >= 4.3 && mA(c, p.id) <= 5.5);
        const sw = alive(c, "resistor").find((p) => p.role === "inter");
        const k = alive(c, "relay")[0];
        const ouvert = sw ? simulateBoard({ ...c.board, power: true, parts: c.board.parts.map((p) => (p.id === sw.id ? { ...p, closed: false } : p)) }) : null;
        const ferme = sw ? simulateBoard({ ...c.board, power: true, parts: c.board.parts.map((p) => (p.id === sw.id ? { ...p, closed: true } : p)) }) : null;
        const leds = alive(c, "led");
        return [
          mc("Un interrupteur commande l'électroaimant du relais", !!sw && !!k && !!ferme && !!ouvert && Math.abs(ferme.parts[k.id]?.current ?? 0) > 0.01 && Math.abs(ouvert.parts[k.id]?.current ?? 0) < 0.001),
          mc("Interrupteur ouvert : les deux voyants sont éteints (ils passent par le contact)", !!ouvert && leds.length >= 2 && leds.every((p) => !ouvert.parts[p.id]?.lit)),
          mc("LED rouge entre 4,3 et 5,5 mA", ok("rouge")),
          mc("LED bleue entre 4,3 et 5,5 mA", ok("bleu")),
          mc("Tension de la LED bleue mesurée sous tension (2,8 à 3,3 V)", measured(c, "V", (v, _a, _b, p) => p && Math.abs(v) >= 2.8 && Math.abs(v) <= 3.3)),
          mc("Aucune LED grillée", lit.length > 0 && noDead(c)),
        ];
      },
      xpPerStar: 90,
    },
  },
  // ——— 1.10 Marquages ———
  {
    level: 1, chapter: 10, name: "Le Faussaire", pitch: "Ses composants n'ont plus d'étiquette, seulement des anneaux et des codes. Lis-les ou perds une vie.",
    quiz: [
      { question: "Une sonde ×10 branchée sur un oscilloscope d'entrée 1 MΩ. Quelle résistance voit le circuit mesuré ?", options: ["10 MΩ", "1 MΩ", "100 kΩ", "10 kΩ"], answer: 0, explain: "La sonde ajoute 9 MΩ en série : 10 MΩ en tout. Elle dérange dix fois moins le circuit, mais divise le signal par dix." },
      { question: "Sous la référence d'un circuit intégré, on lit « 2318 ». C'est le plus souvent :", options: ["Le code date : 18e semaine de 2023", "La tension maximale, 23,18 V", "Le nombre de pièces du lot", "Une deuxième référence équivalente"], answer: 0, explain: "Les fabricants marquent souvent l'année puis la semaine de fabrication (AASS). Rien à voir avec la fonction de la puce." },
      { question: "Une résistance CMS marquée « 472 » vaut :", options: ["4,7 kΩ", "472 Ω", "47 Ω", "47 kΩ"], answer: 0, explain: "47 suivi de 2 zéros : 4 700 Ω." },
      { question: "Une CMS marquée « 4R7 » vaut :", options: ["4,7 Ω", "47 Ω", "4,7 kΩ", "470 Ω"], answer: 0, explain: "Le R tient lieu de virgule : 4,7 Ω." },
      { question: "Un condensateur marqué « 224 » vaut :", options: ["220 nF", "22 nF", "224 pF", "2,2 µF"], answer: 0, explain: "22 suivi de 4 zéros en picofarads : 220 000 pF = 220 nF." },
      { question: "Anneaux « orange, blanc, jaune, or » :", options: ["390 kΩ ±5 %", "39 kΩ ±5 %", "3,9 MΩ ±5 %", "394 Ω ±5 %"], answer: 0, explain: "3, 9 puis 4 zéros : 390 000 Ω ; or = 5 %." },
      { question: "Une résistance 1 % (E96) a combien d'anneaux en général ?", options: ["5", "3", "4", "6"], answer: 0, explain: "Trois chiffres significatifs, le multiplicateur et la tolérance : cinq anneaux." },
      { question: "Le code CMS EIA-96 « 01C » vaut (01 = 100, C = ×100) :", options: ["10 kΩ", "100 Ω", "1 kΩ", "100 kΩ"], answer: 0, explain: "01 correspond à 100 et C à ×100 : 10 000 Ω." },
      { question: "Un boîtier CMS « 0603 » mesure environ (en impérial) :", options: ["1,6 × 0,8 mm", "6 × 3 mm", "0,6 × 0,3 mm", "16 × 8 mm"], answer: 0, explain: "0603 = 0,06 × 0,03 pouce, soit environ 1,6 × 0,8 mm." },
      { question: "Un condensateur marqué « 104K 50V » :", options: ["100 nF ±10 %, 50 V max", "104 pF, 50 V", "10 nF ±5 %, 50 V", "100 µF, 50 V"], answer: 0, explain: "104 = 100 nF ; K = ±10 % ; 50 V de tension de service." },
      { question: "Sur un électrolytique, la bande claire avec des « − » indique :", options: ["La borne négative", "La borne positive", "La tension maximale", "La date de fabrication"], answer: 0, explain: "Les « − » imprimés sur la bande marquent la borne négative, souvent la patte courte." },
      { question: "Anneaux « marron, noir, noir, rouge, marron » (5 anneaux) :", options: ["10 kΩ ±1 %", "1 kΩ ±1 %", "100 kΩ ±1 %", "100 Ω ±2 %"], answer: 0, explain: "1, 0, 0 puis ×100 : 10 000 Ω ; marron = ±1 %." },
      { question: "Sur une diode, l'anneau peint du corps marque :", options: ["La cathode", "L'anode", "La tension zener", "Le courant max"], answer: 0, explain: "Comme la barre du symbole, l'anneau est côté cathode." },
    ],
    mission: {
      id: "boss-1-10-m", level: 1, title: "Les pièces marquées", client: "Le Faussaire", difficulty: "difficile", chapitre: 10,
      radio: "Le Faussaire a arraché toutes les étiquettes. Il ne reste que des anneaux et un code à trois chiffres.",
      points: () => [
        "Décode les anneaux de la résistance.",
        "Décode le code du condensateur.",
        "Monte le passe-bas : résistance en série, condensateur vers la masse.",
        "Calcule sa coupure et vérifie-la à l'oscilloscope.",
      ],
      lecons: ["2C", "5C", "8C"],
      brief: (v) => `Monte un filtre passe-bas avec les deux pièces imposées, connues seulement par leur marquage : une résistance « ${colorCode(v.p!.r)} » et un condensateur « ${capCode(v.p!.c)} ».`,
      specs: (v) => [`Résistance « ${colorCode(v.p!.r)} » (trois anneaux, sans tolérance).`, `Condensateur « ${capCode(v.p!.c)} » (code en picofarads).`, "Passe-bas : il passe au moins 90 % à fc / 10 et au plus 15 % à 10 × fc.", "Voie 1 de l'oscilloscope aux bornes du condensateur."],
      palette: { secteur: () => ({ label: "Signal de test", wave: { shape: "sine", peak: 1, freq: 1000 } }), condensateur: 1, oscillo: 1, resistances: 1 },
      need: { gbf: 1, condensateur: 1, oscillo: 1 }, minR: 1,
      time: () => ({ tEnd: 8e-3, dt: 1e-5 }),
      variants: [{ ...V0, p: { r: 4700, c: 1e-8 } }, { ...V0, p: { r: 1500, c: 1e-7 } }, { ...V0, p: { r: 33000, c: 4.7e-9 } }],
      extra: (c) => {
        const r = c.of("resistance")[0], k = c.of("condensateur")[0];
        const fc = 1 / (2 * Math.PI * c.v.p!.r * c.v.p!.c);
        const okR = Math.abs((r.ohms ?? 0) - c.v.p!.r) < 1, okC = Math.abs((k.farads ?? 0) - c.v.p!.c) < c.v.p!.c * 0.01;
        const lo = okR && okC ? gainAt(c, fc / 10, 4) : 0, hi = okR && okC ? gainAt(c, fc * 10, 20) : 1;
        return [
          chk(okR, `Résistance de ${formatOhms(c.v.p!.r)} : bien lue.`, `La résistance « ${colorCode(c.v.p!.r)} » ne vaut pas ${formatOhms(r.ohms ?? 0)}.`),
          chk(okC, `Condensateur de ${formatFarads(c.v.p!.c)} : bien lu.`, `Le condensateur « ${capCode(c.v.p!.c)} » ne vaut pas ${formatFarads(k.farads ?? 0)}.`),
          needScope(c, 1, "condensateur", "aux bornes du condensateur"),
          chk(lo >= 0.9 && hi <= 0.15, `Passe-bas vérifié (fc ≈ ${formatHz(fc)}).`, "Ce n'est pas un passe-bas : la résistance en série, le condensateur vers la masse."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-1-10-e", level: 1, difficulty: "difficile", chapitre: 10,
      title: "Le bac de pièces anonymes", client: "Le Faussaire",
      radio: "Le Faussaire te laisse un bac de pièces anonymes, deux LED qui doivent à peine briller, et une pièce qui se fait passer pour une résistance.",
      points: [
        "Calcule la résistance de chaque LED pour 2 mA environ.",
        "Identifie les résistances du bac par leurs anneaux, ou à l'ohmmètre.",
        "Protège le montage : un fusible en tête, depuis le rail +, puis les deux branches derrière lui, chacune avec sa résistance.",
        "Démasque la thermistance : mesure-la à l'ohmmètre à froid, chauffe-la (clique dessus), mesure encore.",
        "Vérifie les deux courants.",
      ],
      lecons: ["2C", "3D", "4K"],
      brief: "Les étiquettes ont disparu. Une LED rouge et une LED verte, chacune sur sa propre branche, doivent tirer chacune entre 1,8 et 2,4 mA (un témoin très discret). Identifie les valeurs (code couleur ou ohmmètre hors tension) avant de les poser. Tout le montage passe par un fusible de 0,1 A posé en tête, depuis le rail +. Dernière pièce du bac : une thermistance, une résistance qui baisse quand elle chauffe. Pose-la à l'écart sur la plaque et prouve-le à l'ohmmètre, hors tension : plus de 8 kΩ à froid, moins de 4 kΩ à chaud.",
      tips: [],
      start: [],
      tray: { resistors: [100, 330, 1000, 3300, 10000], leds: ["rouge", "vert"], extras: ["fusible:0.1", "fusible:2", "ctn:10000"], hideValues: true },
      checks: (c) => {
        const r = litLeds(c).find((p) => p.color === "rouge"), g = litLeds(c).find((p) => p.color === "vert");
        const n = nets(c.board);
        const fus = alive(c, "resistor").find((p) => p.role === "fusible" && (p.rating ?? 9) <= 0.1 && [n(p.a), n(p.b)].includes(n("T+")));
        const ctn = alive(c, "resistor").find((p) => p.role === "ctn");
        const surCtn = (ok: (v: number) => boolean) => !!ctn && measured(c, "ohm", (v, a, b, p) => !p && ok(v) && [a, b].sort().join() === [n(ctn.a), n(ctn.b)].sort().join());
        const ok = (id?: string) => !!id && mA(c, id) >= 1.8 && mA(c, id) <= 2.4;
        return [
          mc("Une valeur identifiée à l'ohmmètre, hors tension", measured(c, "ohm", (v, _a, _b, p) => !p && Number.isFinite(v))),
          mc("LED rouge entre 1,8 et 2,4 mA", ok(r?.id)),
          mc("LED verte entre 1,8 et 2,4 mA", ok(g?.id)),
          mc("Deux résistances, une par branche", alive(c, "resistor").filter((p) => !p.role).length >= 2),
          mc("Fusible de 0,1 A en tête : le courant des deux LED le traverse", !!fus && !!r && !!g && mA(c, fus.id) >= mA(c, r.id) + mA(c, g.id) - 0.2),
          mc("Thermistance démasquée : plus de 8 kΩ à froid, moins de 4 kΩ à chaud", surCtn((v) => v > 8000) && surCtn((v) => v > 0 && v < 4000)),
        ];
      },
      xpPerStar: 90,
    },
  },
];
