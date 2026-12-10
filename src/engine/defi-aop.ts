/**
 * Défis du niveau 4 · le studio de la radio, à amplificateurs opérationnels.
 * Mêmes règles que les autres défis : trois paliers, plusieurs modèles par famille.
 */
import { choice, fr, numq, type DefiDef, type Tpl } from "./defi";
import { formatOhms as om } from "./e12";

export type AopKind = "o-antenne" | "o-gain" | "o-montage" | "o-ligne" | "o-unique" | "o-reel" | "o-tonalite" | "o-precis" | "o-typique" | "o-stab";

const TOUS: AopKind[] = ["o-antenne", "o-gain", "o-montage", "o-ligne", "o-unique", "o-reel", "o-tonalite", "o-precis", "o-typique", "o-stab"];

export const DEFIS_AOP: DefiDef[] = [
  { id: "o-antenne", level: 4, title: "Le voyant « À l'antenne »", pitch: "Module 1 : règles d'or, comparateur, seuil, hystérésis. Le voyant du studio s'allume au bon moment, sans trembler.", kinds: ["o-antenne"], mode: "serie" },
  { id: "o-gain", level: 4, title: "Le préampli micro", pitch: "Module 2 : inverseur, non-inverseur, suiveur, saturation. Prévoir la sortie du préampli d'un coup d'œil.", kinds: ["o-gain"], mode: "serie" },
  { id: "o-montage", level: 4, title: "Le mélangeur", pitch: "Module 3 : sommateur, poids des voies, différence, intégrateur, transimpédance. Chaque montage a sa formule.", kinds: ["o-montage"], mode: "serie" },
  { id: "o-ligne", level: 4, title: "La ligne symétrique", pitch: "Module 4 : ampli de différence, mode commun, appariement des résistances, ampli d'instrumentation.", kinds: ["o-ligne"], mode: "serie" },
  { id: "o-unique", level: 4, title: "Le studio sur batterie", pitch: "Module 5 : masse virtuelle, liaisons, rail à rail. Faire tenir le signal entre 0 et 12 V.", kinds: ["o-unique"], mode: "serie" },
  { id: "o-reel", level: 4, title: "L'ampli casque", pitch: "Module 6 : courant de sortie, rails, produit gain-bande, vitesse de balayage. Les limites qui font échouer un montage.", kinds: ["o-reel"], mode: "serie" },
  { id: "o-tonalite", level: 4, title: "Le correcteur de tonalité", pitch: "Module 7 : filtres actifs, fréquence de coupure, pente, graves et aigus. Sculpter la voix sans la détruire.", kinds: ["o-tonalite"], mode: "serie" },
  { id: "o-precis", level: 4, title: "Le VU-mètre", pitch: "Module 8 : super-diode, détecteur de crête, comparateurs en échelle. Mesurer le niveau juste.", kinds: ["o-precis"], mode: "serie" },
  { id: "o-typique", level: 4, title: "L'oscillateur de test", pitch: "Module 9 : relaxation, intégrateur, Schmitt, alimentation stabilisée. Calculer la tonalité de test.", kinds: ["o-typique"], mode: "serie" },
  { id: "o-stab", level: 4, title: "Stabilité et dépannage", pitch: "Module 10 : marge de phase, pôle dominant, charge capacitive. Pourquoi un montage oscille et comment le calmer.", kinds: ["o-stab"], mode: "serie" },
  { id: "o-eclair", level: 4, title: "Le studio éclair", pitch: "Tous les modules du studio mélangés, 60 secondes chrono. C'est le défi qui compte pour la certification du niveau 4.", kinds: TOUS, mode: "chrono" },
];

const RS = [1000, 2200, 4700, 10000, 22000];
const K = [2, 3.3, 4.7, 10];

export const T_AOP: Record<AopKind, Tpl[]> = {
  "o-antenne": [
    { id: "oa-regles", palier: 1, make: (c) => choice(c, "Un AOP avec contre-réaction sur l'entrée − fonctionne normalement. Que valent ses entrées ?", "V+ = V− et aucun courant n'y entre", ["V+ = 0 et V− = 0", "La sortie vaut V+ + V−", "Un courant de 1 mA entre par V−"], "Les deux règles d'or : la sortie fait tout pour égaliser les entrées, et les entrées ne prennent rien.") },
    { id: "oa-comp", palier: 1, make: (c) => {
      const s = c.pick([2, 2.5, 3, 4]), v = c.pick([1.2, 1.8, 3.4, 4.6]);
      const haut = v > s;
      return choice(c, `Voyant « À l'antenne » : comparateur sans contre-réaction, seuil ${fr(s)} V sur l'entrée −, tension du bouton ${fr(v)} V sur l'entrée +. Sortie (±12 V) ?`, haut ? "Au rail haut : voyant allumé" : "Au rail bas : voyant éteint", [haut ? "Au rail bas : voyant éteint" : "Au rail haut : voyant allumé", `${fr(v)} V`, "0 V"], haut ? `${fr(v)} V > ${fr(s)} V : la sortie part au rail haut.` : `${fr(v)} V < ${fr(s)} V : la sortie part au rail bas.`);
    } },
    { id: "oa-seuil", palier: 1, make: ({ pick }) => {
      const v = pick([12, 9, 5]), r1 = pick([10, 22, 47]), r2 = pick([10, 22, 47]);
      return numq(`Le seuil du voyant vient d'un pont : ${r1} kΩ du +${v} V vers l'entrée −, ${r2} kΩ de l'entrée − vers la masse. Seuil ?`, "V", (v * r2) / (r1 + r2), `Vseuil = ${v} × ${r2} / (${r1} + ${r2}) = ${fr((v * r2) / (r1 + r2))} V.`);
    } },
    { id: "oa-led", palier: 2, make: ({ pick }) => {
      const vs = pick([10, 10.5, 11]), i = pick([5, 8, 10]);
      const r = (vs - 2) / (i / 1000);
      return numq(`La sortie du comparateur monte à ${fr(vs)} V. LED rouge du voyant (≈ 2 V) à ${i} mA. Résistance série, en Ω ?`, "Ω", r, `R = (${fr(vs)} − 2) / ${i} mA = ${fr(r, 0)} Ω.`);
    } },
    { id: "oa-hyst", palier: 2, make: ({ pick }) => {
      const vs = pick([10, 11]), r1 = pick([10, 4.7]), r2 = pick([100, 220, 470]);
      const h = (2 * vs * r1) / (r1 + r2);
      return numq(`Pour que le voyant ne papillote pas, on ajoute une réaction positive : ${r1} kΩ vers l'entrée +, ${r2} kΩ de la sortie (±${vs} V) vers l'entrée +. Largeur de l'hystérésis ?`, "V", h, `Chaque basculement déplace le seuil de ±${vs} × ${r1} / ${fr(r1 + r2)} : écart total ${fr(h)} V.`);
    } },
    { id: "oa-bruit", palier: 2, make: (c) => choice(c, "Le voyant « À l'antenne » clignote très vite quand la commande traîne près du seuil. Remède ?", "Ajouter de l'hystérésis (réaction positive)", ["Ajouter une contre-réaction sur l'entrée −", "Doubler la résistance de la LED", "Retirer le pont du seuil"], "Avec deux seuils écartés, le moindre bruit ne suffit plus à faire rebasculer la sortie.") },
    { id: "oa-sens", palier: 3, make: (c) => choice(c, "On inverse les deux entrées du comparateur du voyant. Que se passe-t-il ?", "Le voyant s'allume quand il devrait être éteint", ["Rien, c'est symétrique", "L'AOP grille", "Le seuil double"], "La sortie suit le signe de V+ − V− : échanger les entrées inverse la logique.") },
    { id: "oa-pente", palier: 3, make: ({ pick }) => {
      const a = pick([100, 200]), dv = pick([20, 50, 100]);
      return numq(`Un AOP de gain en boucle ouverte ${a} 000 a sa sortie à 10 V. Écart entre ses entrées, en µV ?`, "µV", (10 / (a * 1000)) * 1e6, `Ve = Vs / A = 10 / ${a} 000 = ${fr((10 / (a * 1000)) * 1e6)} µV : pratiquement V+ = V−. (À ${dv} mV d'écart, il serait saturé.)`);
    } },
  ],
  "o-ligne": [
    { id: "ol-diff", palier: 1, make: ({ pick }) => {
      const k = pick([1, 2, 4.7, 10]), d = pick([0.1, 0.2, 0.5]);
      return numq(`Récepteur de ligne : ampli de différence de gain ${fr(k)}. Le fil chaud porte +${fr(d / 2)} V, le fil froid −${fr(d / 2)} V. Sortie ?`, "V", k * d, `Vs = ${fr(k)} × (V+ − V−) = ${fr(k)} × ${fr(d)} = ${fr(k * d)} V.`);
    } },
    { id: "ol-mc", palier: 1, make: (c) => choice(c, "Un ronflement de 50 Hz arrive pareil sur les deux fils de la ligne symétrique. À la sortie de l'ampli de différence…", "Il disparaît presque entièrement", ["Il est doublé", "Il passe tel quel", "Il est inversé et doublé"], "C'est du mode commun : l'ampli ne garde que la différence entre les deux fils.") },
    { id: "ol-pourquoi", palier: 1, make: (c) => choice(c, "Pourquoi envoyer le micro du studio sur une ligne symétrique plutôt que sur un seul fil ?", "Les parasites captés en chemin s'annulent à l'arrivée", ["Le signal va deux fois plus vite", "Le câble consomme moins", "On peut se passer de masse"], "Les deux fils captent le même parasite ; seule la différence, le vrai signal, est amplifiée.") },
    { id: "ol-cmrr", palier: 2, make: ({ pick }) => {
      const db = pick([40, 60, 80]), vmc = pick([1, 2, 5]);
      const r = (vmc / Math.pow(10, db / 20)) * 1000;
      return numq(`Le récepteur a un taux de réjection de mode commun de ${db} dB (gain différentiel 1). ${vmc} V de ronflement en mode commun : combien en sortie, en mV ?`, "mV", r, `${db} dB = ×${fr(Math.pow(10, db / 20), 0)} : ${vmc} V / ${fr(Math.pow(10, db / 20), 0)} = ${fr(r, 3)} mV.`);
    } },
    { id: "ol-apparie", palier: 2, make: (c) => choice(c, "Ampli de différence monté avec des résistances à 5 %. La réjection du ronflement est décevante. Cause la plus probable ?", "Les quatre résistances ne sont pas assez appariées", ["L'AOP est trop rapide", "La ligne est trop courte", "Le gain est trop faible"], "La réjection repose sur des rapports identiques des deux côtés : 1 % d'écart suffit à laisser passer le mode commun.") },
    { id: "ol-ina", palier: 2, make: ({ pick }) => {
      const r = pick([10, 22, 47]), rg = pick([1, 2.2, 4.7]);
      return numq(`Ampli d'instrumentation à trois AOP : résistances d'étage d'entrée R = ${r} kΩ, résistance de gain RG = ${fr(rg)} kΩ, étage de différence de gain 1. Gain total ?`, "", 1 + (2 * r) / rg, `G = 1 + 2R / RG = 1 + ${2 * r} / ${fr(rg)} = ${fr(1 + (2 * r) / rg)}.`);
    } },
    { id: "ol-zin", palier: 3, make: (c) => choice(c, "Le simple ampli de différence charge un micro à forte impédance. Que gagne-t-on avec l'ampli d'instrumentation ?", "Des entrées sur des suiveurs, à très forte impédance", ["Un gain négatif", "Une sortie symétrique", "Moins de composants"], "Les deux AOP d'entrée sont des non-inverseurs : le micro ne voit que leurs entrées +, qui ne prennent rien.") },
    { id: "ol-rg", palier: 3, make: ({ pick }) => {
      const r = pick([10, 25, 49.4]), g = pick([10, 50, 100]);
      const rg = (2 * r) / (g - 1);
      return numq(`Ampli d'instrumentation avec R = ${fr(r)} kΩ. Quelle RG pour un gain de ${g}, en kΩ ?`, "kΩ", rg, `G = 1 + 2R / RG → RG = 2 × ${fr(r)} / ${g - 1} = ${fr(rg, 3)} kΩ.`);
    } },
  ],
  "o-tonalite": [
    { id: "ot2-fc", palier: 1, make: ({ pick }) => {
      const r = pick([4.7, 10, 22]), c = pick([10, 22, 47]);
      const f = 1 / (2 * Math.PI * r * 1e3 * c * 1e-9);
      return numq(`Filtre passe-bas actif du premier ordre : R = ${fr(r)} kΩ, C = ${c} nF. Fréquence de coupure, en Hz ?`, "Hz", f, `f = 1 / (2π R C) = 1 / (2π × ${fr(r)} kΩ × ${c} nF) ≈ ${fr(f, 0)} Hz.`);
    } },
    { id: "ot2-type", palier: 1, make: (c) => choice(c, "Pour retirer le souffle aigu du micro sans toucher à la voix, on prend…", "Un passe-bas vers 10 kHz", ["Un passe-haut vers 10 kHz", "Un passe-bas vers 100 Hz", "Un comparateur"], "La voix est sous quelques kilohertz ; le souffle est au-dessus.") },
    { id: "ot2-pente", palier: 1, make: (c) => {
      const n = c.pick([1, 2, 4]);
      return choice(c, `Filtre actif d'ordre ${n}. Pente au-delà de la coupure ?`, `${20 * n} dB par décade`, [`${10 * n} dB par décade`, `${40 * n + 20} dB par décade`, "0 dB par décade"], `Chaque ordre ajoute 20 dB par décade (6 dB par octave) : ${n} × 20 = ${20 * n}.`);
    } },
    { id: "ot2-gain", palier: 2, make: ({ pick }) => {
      const r1 = pick([10, 22]), rf = pick([47, 100, 220]);
      return numq(`Correcteur de graves : inverseur avec R1 = ${r1} kΩ et Rf = ${rf} kΩ, le condensateur en parallèle sur Rf n'agit qu'en haut du spectre. Gain en tension (valeur absolue) dans les graves ?`, "", rf / r1, `Dans les graves, C est un circuit ouvert : |G| = Rf / R1 = ${rf} / ${r1} = ${fr(rf / r1)}.`);
    } },
    { id: "ot2-db", palier: 2, make: ({ pick }) => {
      const g = pick([2, 4, 10]);
      return numq(`Le bouton d'aigus multiplie la tension par ${g} à 10 kHz. Accentuation en dB ?`, "dB", 20 * Math.log10(g), `20 log(${g}) ≈ ${fr(20 * Math.log10(g), 1)} dB.`);
    } },
    { id: "ot2-sk", palier: 2, make: ({ pick }) => {
      const r = pick([10, 15, 22]), c = pick([10, 22]);
      const f = 1 / (2 * Math.PI * r * 1e3 * c * 1e-9);
      return numq(`Sallen-Key passe-haut à composants égaux : R = ${r} kΩ, C = ${c} nF. Fréquence de coupure, en Hz ?`, "Hz", f, `f = 1 / (2π R C) ≈ ${fr(f, 0)} Hz : sous cette fréquence, le grondement est atténué de 40 dB par décade.`);
    } },
    { id: "ot2-plat", palier: 3, make: (c) => choice(c, "Les deux boutons du correcteur Baxandall sont au milieu. La réponse est…", "Plate : gain 1 partout", ["Coupée dans les aigus", "Accentuée dans les graves", "Nulle"], "Au milieu, les deux réseaux sont symétriques : le correcteur ne colore rien.") },
    { id: "ot2-pourquoi", palier: 3, make: (c) => choice(c, "Pourquoi un filtre actif plutôt qu'un simple RC pour le correcteur de tonalité ?", "On peut accentuer, pas seulement couper, sans charger l'étage d'avant", ["Il n'a pas besoin de condensateur", "Il ne déphase pas", "Il ne consomme rien"], "Un RC passif ne fait qu'atténuer ; l'AOP donne du gain et isole les étages.") },
    { id: "ot2-c", palier: 3, make: ({ pick }) => {
      const f = pick([100, 200, 3000]), r = pick([10, 22]);
      const cn = 1 / (2 * Math.PI * f * r * 1e3) * 1e9;
      return numq(`Coupure voulue à ${f} Hz avec R = ${r} kΩ. Valeur de C, en nF ?`, "nF", cn, `C = 1 / (2π f R) = 1 / (2π × ${f} × ${r} kΩ) ≈ ${fr(cn, 1)} nF.`);
    } },
  ],
  "o-gain": [
    { id: "og-inv", palier: 1, make: ({ pick }) => {
      const r1 = pick(RS), k = pick(K), ve = pick([0.1, 0.2, 0.5]);
      return numq(`Inverseur : R1 = ${om(r1)}, Rf = ${om(r1 * k)}, entrée ${fr(ve)} V. Sortie (valeur absolue) ?`, "V", k * ve, `Vs = −(Rf / R1) × Ve = −${fr(k)} × ${fr(ve)} = −${fr(k * ve)} V.`);
    } },
    { id: "og-noninv", palier: 1, make: ({ pick }) => {
      const r1 = pick(RS), k = pick(K), ve = pick([0.1, 0.2, 0.5]);
      return numq(`Non-inverseur : R1 = ${om(r1)} vers la masse, Rf = ${om(r1 * k)}, entrée ${fr(ve)} V. Sortie ?`, "V", (1 + k) * ve, `Vs = (1 + Rf / R1) × Ve = ${fr(1 + k)} × ${fr(ve)} = ${fr((1 + k) * ve)} V.`);
    } },
    { id: "og-suiveur", palier: 1, make: (c) => {
      const v = c.pick([1.5, 3.3, 4.2]);
      return choice(c, `Suiveur alimenté en ±12 V, entrée ${fr(v)} V. Sortie ?`, `${fr(v)} V`, [`${fr(2 * v)} V`, `−${fr(v)} V`, "12 V"], "Sortie reliée à l'entrée − : V− = V+ = Ve, gain 1.");
    } },
    { id: "og-rf", palier: 2, make: ({ pick }) => {
      const r1 = pick([1000, 2200, 4700, 10000]), g = pick([5, 10, 22, 47]);
      return numq(`Non-inverseur de gain ${g} avec R1 = ${om(r1)}. Valeur de Rf ?`, "Ω", r1 * (g - 1), `G = 1 + Rf/R1 → Rf = (G − 1) × R1 = ${g - 1} × ${om(r1)} = ${om(r1 * (g - 1))}.`);
    } },
    { id: "og-sat", palier: 2, make: (c) => {
      const g = c.pick([20, 47, 100]), ve = c.pick([0.2, 0.3, 0.5]);
      const want = g * ve;
      return choice(c, `Non-inverseur de gain ${g} en ±12 V (sortie max ≈ ±10,5 V), entrée ${fr(ve)} V continue. Sortie ?`, want > 10.5 ? "≈ 10,5 V : saturée" : `${fr(want)} V`, [want > 10.5 ? `${fr(want)} V` : "≈ 10,5 V : saturée", "0 V", `−${fr(want)} V`], want > 10.5 ? `${fr(want)} V voulus, impossible : la sortie reste collée au rail.` : `${g} × ${fr(ve)} = ${fr(want)} V, dans la dynamique.`);
    } },
    { id: "og-zin", palier: 2, make: (c) => {
      const r1 = c.pick(RS);
      return choice(c, `Inverseur avec R1 = ${om(r1)} et Rf = ${om(r1 * 10)}. Impédance vue par la source ?`, om(r1), [om(r1 * 10), "Infinie", "Nulle"], "L'entrée − est une masse virtuelle : la source voit R1.");
    } },
    { id: "og-boucle", palier: 3, make: (c) => choice(c, "On a câblé Rf vers l'entrée + au lieu de l'entrée −. La sortie…", "Part contre un rail et y reste", ["Est inversée mais correcte", "Vaut 0 V", "Est divisée par deux"], "Réaction positive : toute petite différence est amplifiée jusqu'au rail.") },
    { id: "og-cascade", palier: 3, make: ({ pick }) => {
      const a = pick([-2, -4.7, -10]), b = pick([2, 3, 5.7]), ve = pick([0.05, 0.1]);
      return numq(`Un inverseur de gain ${fr(a)} suivi d'un non-inverseur de gain ${fr(b)}. Entrée ${fr(ve * 1000)} mV. Sortie (valeur absolue) ?`, "V", Math.abs(a * b * ve), `Les gains se multiplient : ${fr(a)} × ${fr(b)} × ${fr(ve)} = ${fr(a * b * ve)} V.`);
    } },
  ],
  "o-montage": [
    { id: "om-somme", palier: 1, make: ({ pick }) => {
      const v1 = pick([0.5, 1, 1.5]), v2 = pick([0.2, 0.7, 2]), v3 = pick([0, 0.3, 1]);
      return numq(`Sommateur inverseur, toutes les résistances égales. Entrées ${fr(v1)}, ${fr(v2)} et ${fr(v3)} V. Sortie (valeur absolue) ?`, "V", v1 + v2 + v3, `Vs = −(V1 + V2 + V3) = −${fr(v1 + v2 + v3)} V.`);
    } },
    { id: "om-poids", palier: 2, make: ({ pick }) => {
      const rf = 10000, b = pick([1, 0, 1]), a = pick([1, 0]), cc = 1;
      const v = 5 * (a * (rf / 10000) + b * (rf / 20000) + cc * (rf / 40000));
      return numq(`CNA 3 bits : Rf = 10 kΩ, entrées de 10 k, 20 k et 40 kΩ recevant ${a * 5}, ${b * 5} et 5 V. Sortie (valeur absolue) ?`, "V", v, `|Vs| = 5 × (${a} + ${b}/2 + 1/4) = ${fr(v)} V.`);
    } },
    { id: "om-diff", palier: 2, make: ({ pick }) => {
      const r = pick([10000, 22000]), k = pick([2, 4.7, 10]), va = pick([2, 2.5, 3]), d = pick([0.1, 0.2, 0.5]);
      return numq(`Ampli de différence : R = ${om(r)}, Rf = ${om(r * k)}. V+ = ${fr(va + d)} V, V− = ${fr(va)} V. Sortie ?`, "V", k * d, `Vs = (Rf / R) × (V+ − V−) = ${fr(k)} × ${fr(d)} = ${fr(k * d)} V ; les ${fr(va)} V communs disparaissent.`);
    } },
    { id: "om-integ", palier: 1, make: ({ pick }) => {
      const r = pick([10, 22, 100]), c = pick([10, 47, 100]), ve = pick([0.5, 1, 2]);
      const pente = ve / (r * c * 1e-6);
      return numq(`Intégrateur : R = ${r} kΩ, C = ${c} nF, entrée constante ${fr(ve)} V. Pente de la sortie, en V/ms (valeur absolue) ?`, "V/ms", pente, `Pente = Ve / RC = ${fr(ve)} / (${r} kΩ × ${c} nF) = ${fr(pente)} V/ms.`);
    } },
    { id: "om-schmitt", palier: 2, make: ({ pick }) => {
      const vs = pick([10, 12]), r1 = pick([10, 22]), r2 = pick([47, 100, 220]);
      const s = (vs * r1) / (r1 + r2);
      return numq(`Trigger de Schmitt inverseur, sortie ±${vs} V, pont R1 = ${r1} kΩ (vers la masse) et R2 = ${r2} kΩ (vers la sortie) sur l'entrée +. Seuil haut ?`, "V", s, `Seuil = Vsat × R1 / (R1 + R2) = ${vs} × ${r1} / ${r1 + r2} = ${fr(s)} V.`);
    } },
    { id: "om-transimp", palier: 1, make: ({ pick }) => {
      const i = pick([1, 2, 5, 10]), rf = pick([100, 470, 1000]);
      return numq(`Transimpédance : photodiode de ${i} µA, Rf = ${rf} kΩ. Sortie (valeur absolue) ?`, "V", (i * rf) / 1000, `Vs = −I × Rf = ${i} µA × ${rf} kΩ = ${fr((i * rf) / 1000)} V.`);
    } },
    { id: "om-quel", palier: 3, make: (c) => {
      const [what, good] = c.pick([
        ["Transformer un courant de photodiode en tension", "Transimpédance"],
        ["Mélanger trois micros sur une sortie", "Sommateur inverseur"],
        ["Mesurer un pont de jauge à 2,5 V de mode commun", "Amplificateur de différence"],
        ["Changer un créneau en rampe", "Intégrateur"],
        ["Nettoyer un signal bruité avant un compteur", "Trigger de Schmitt"],
      ] as const);
      return choice(c, `${what} : quel montage ?`, good, ["Transimpédance", "Sommateur inverseur", "Amplificateur de différence", "Intégrateur", "Trigger de Schmitt"].filter((x) => x !== good).slice(0, 3), `C'est le rôle du ${good.toLowerCase()}.`);
    } },
    { id: "om-derive", palier: 3, make: (c) => choice(c, "Un intégrateur sans résistance en parallèle sur C, entrée à 0 V. Au bout d'une minute, la sortie…", "Est collée à un rail", ["Reste à 0 V", "Oscille à 50 Hz", "Vaut Vos"], "Le petit décalage est intégré sans fin : la sortie dérive jusqu'au rail.") },
  ],
  "o-reel": [
    { id: "or-rail", palier: 1, make: ({ pick }) => {
      const v = pick([9, 12, 15]);
      return numq(`TL071 en ±${v} V, sortie à environ 1,5 V des rails. Sortie maximale ?`, "V", v - 1.5, `${v} − 1,5 = ${fr(v - 1.5)} V.`);
    } },
    { id: "or-vos", palier: 1, make: ({ pick }) => {
      const vos = pick([1, 2, 3, 5]), g = pick([10, 50, 100, 200]);
      return numq(`Vos = ${vos} mV, gain non inverseur ${g}. Erreur continue en sortie ?`, "mV", vos * g, `${g} × ${vos} mV = ${vos * g} mV.`);
    } },
    { id: "or-gbw", palier: 1, make: ({ pick }) => {
      const ft = pick([1, 3, 10]), g = pick([10, 20, 50, 100]);
      return numq(`Produit gain-bande ${ft} MHz, montage de gain ${g}. Bande passante ?`, "kHz", (ft * 1000) / g, `f ≈ ${ft} MHz / ${g} = ${fr((ft * 1000) / g)} kHz.`);
    } },
    { id: "or-slew", palier: 2, make: ({ pick }) => {
      const sr = pick([0.3, 0.5, 13]), v = pick([5, 10]);
      const f = (sr * 1e6) / (2 * Math.PI * v) / 1000;
      return numq(`Vitesse de balayage ${fr(sr)} V/µs, sinusoïde de ${v} V crête. Fréquence maximale sans déformation ?`, "kHz", f, `f = SR / (2π V) = ${fr(sr)}·10⁶ / (6,28 × ${v}) ≈ ${fr(f)} kHz.`);
    } },
    { id: "or-sr-need", palier: 2, make: ({ pick }) => {
      const f = pick([20, 50, 100]), v = pick([5, 10]);
      return numq(`Quelle vitesse de balayage minimale pour ${v} V crête à ${f} kHz ?`, "V/µs", (2 * Math.PI * f * 1000 * v) / 1e6, `SR > 2π f V = 6,28 × ${f} kHz × ${v} V = ${fr((2 * Math.PI * f * 1000 * v) / 1e6)} V/µs.`);
    } },
    { id: "or-ib", palier: 2, make: ({ pick }) => {
      const ib = pick([50, 80, 200]), r = pick([100, 470, 1000]);
      return numq(`Courant de polarisation ${ib} nA traversant ${r} kΩ. Tension d'erreur ?`, "mV", (ib * r) / 1000, `IB × R = ${ib} nA × ${r} kΩ = ${fr((ib * r) / 1000)} mV.`);
    } },
    { id: "or-etages", palier: 3, make: ({ pick }) => {
      const ft = pick([1, 3]), g = pick([100, 1000]);
      const n = g === 100 ? 2 : 3, gi = g === 100 ? 10 : 10;
      return numq(`Gain total ${g} avec des AOP à ${ft} MHz, en étages de gain ${gi}. Bande de chaque étage, en kHz ?`, "kHz", (ft * 1000) / gi, `${n} étages de ${gi} : chacun garde ${ft} MHz / ${gi} = ${fr((ft * 1000) / gi)} kHz (un seul étage n'aurait que ${fr((ft * 1000) / g)} kHz).`);
    } },
    { id: "or-triangle", palier: 3, make: (c) => choice(c, "À l'oscilloscope, la sortie d'un ampli de gain 2 est un triangle alors que l'entrée est une sinusoïde de 5 V crête à 40 kHz. Cause ?", "Vitesse de balayage insuffisante", ["Produit gain-bande trop faible", "Décalage Vos", "Alimentation trop forte"], "Le gain est faible, mais la pente demandée (2π × 40 kHz × 10 V ≈ 2,5 V/µs) dépasse ce que l'AOP sait faire.") },
  ],
  "o-precis": [
    { id: "op-superdiode", palier: 1, make: (c) => {
      const v = c.pick([0.1, 0.2, 0.3]);
      return choice(c, `Super-diode (diode dans la boucle), entrée −${fr(v)} V. Tension sur la charge ?`, "0 V", [`−${fr(v)} V`, `${fr(v)} V`, "−0,6 V"], "Diode bloquée, la charge est tirée à la masse.");
    } },
    { id: "op-superdiode-pos", palier: 1, make: (c) => {
      const v = c.pick([0.1, 0.2, 0.3]);
      return choice(c, `Super-diode, entrée +${fr(v)} V. Tension sur la charge ?`, `${fr(v)} V`, ["0 V", `${fr(v + 0.6)} V`, `${fr(Math.max(v - 0.6, 0))} V`], "La boucle corrige la chute de la diode : la charge reçoit exactement Ve.");
    } },
    { id: "op-source", palier: 1, make: ({ pick }) => {
      const v = pick([1.25, 2.5, 5.1]), re = pick([100, 220, 470]);
      return numq(`Source de courant AOP + transistor : Vréf = ${fr(v)} V, RE = ${om(re)}. Courant ?`, "mA", (v / re) * 1000, `I = Vréf / RE = ${fr(v)} / ${re} = ${fr((v / re) * 1000)} mA.`);
    } },
    { id: "op-re", palier: 2, make: ({ pick }) => {
      const v = pick([2.5, 5.1]), i = pick([5, 10, 20]);
      return numq(`Source de courant AOP : Vréf = ${fr(v)} V, on veut ${i} mA. Valeur de RE ?`, "Ω", (v / i) * 1000, `RE = Vréf / I = ${fr(v)} / ${i} mA = ${fr((v / i) * 1000)} Ω.`);
    } },
    { id: "op-ina", palier: 2, make: ({ pick }) => {
      const rg = pick([100, 500, 1000, 5000]);
      return numq(`Ampli d'instrumentation : G = 1 + 50 kΩ / RG, RG = ${om(rg)}. Gain ?`, "", 1 + 50000 / rg, `1 + 50 000 / ${rg} = ${fr(1 + 50000 / rg)}.`);
    } },
    { id: "op-rg", palier: 3, make: ({ pick }) => {
      const g = pick([11, 51, 101, 501]);
      return numq(`Ampli d'instrumentation G = 1 + 50 kΩ / RG. Quelle RG pour un gain de ${g} ?`, "Ω", 50000 / (g - 1), `RG = 50 kΩ / (G − 1) = 50 000 / ${g - 1} = ${fr(50000 / (g - 1))} Ω.`);
    } },
    { id: "op-comp", palier: 2, make: (c) => choice(c, "La sortie d'un comparateur LM393 reste à 0 V ou « en l'air », jamais à 5 V. Il manque…", "Une résistance de tirage vers le +5 V", ["Une contre-réaction", "Un condensateur de liaison", "Une zener"], "Sortie à collecteur ouvert : le niveau haut vient de la résistance de tirage.") },
    { id: "op-detail", palier: 3, make: (c) => {
      const [sym, good] = c.pick([
        ["La sortie dérive lentement jusqu'au rail ; l'entrée + n'est reliée qu'à un condensateur de liaison.", "Ajouter une résistance de polarisation à la masse"],
        ["L'AOP oscille à 2 MHz dès qu'on le touche ; pas de condensateur près des broches d'alimentation.", "Ajouter 100 nF de découplage sur chaque rail"],
        ["La mesure du pont de 1 kΩ est fausse de 5 % ; ampli de différence en 10 k / 100 k.", "Prendre des résistances 100 fois plus grandes ou un ampli d'instrumentation"],
      ] as const);
      return choice(c, `${sym} Remède ?`, good, ["Ajouter une résistance de polarisation à la masse", "Ajouter 100 nF de découplage sur chaque rail", "Prendre des résistances 100 fois plus grandes ou un ampli d'instrumentation", "Augmenter le gain"].filter((x) => x !== good).slice(0, 3), "Le détail qui fait marcher le montage réel.");
    } },
  ],
  "o-unique": [
    { id: "ou-repos", palier: 1, make: ({ pick }) => {
      const v = pick([5, 9, 12, 24]);
      return numq(`Ampli audio sur une seule pile de ${v} V, polarisé par deux résistances égales. Tension de repos de la sortie ?`, "V", v / 2, `Mi-tension : ${fr(v / 2)} V.`);
    } },
    { id: "ou-gaincont", palier: 1, make: (c) => choice(c, "Inverseur sur pile avec un condensateur en série avec R1. Gain en continu ?", "1", ["0", "−Rf / R1", "Infini"], "C1 bloque le continu : l'AOP suit V+ = V/2.") },
    { id: "ou-ampl", palier: 2, make: ({ pick }) => {
      const v = pick([9, 12]), hi = v - 1.5;
      return numq(`LM358 (sortie de 0 à V − 1,5 V) sur ${v} V, repos à ${fr(v / 2)} V. Amplitude crête maximale sans écrêter ?`, "V", hi - v / 2, `Côté haut : ${fr(hi)} − ${fr(v / 2)} = ${fr(hi - v / 2)} V (côté bas il y aurait ${fr(v / 2)} V) : c'est le plus petit qui compte.`);
    } },
    { id: "ou-choix", palier: 1, make: (c) => {
      const v = c.pick([3.3, 5]);
      return choice(c, `Pile de ${fr(v)} V, la sortie doit aller jusqu'à ${fr(v - 0.1)} V. Quel AOP ?`, "Rail à rail", ["LM358", "TL071", "µA741"], "Seul un AOP rail à rail approche le rail haut à 0,1 V.");
    } },
    { id: "ou-fc", palier: 2, make: ({ pick }) => {
      const r = pick([10, 22, 47]), c = pick([1, 2.2, 4.7]);
      const fc = 1 / (2 * Math.PI * r * 1000 * c * 1e-6);
      return numq(`Condensateur de liaison ${fr(c)} µF devant une entrée de ${r} kΩ. Fréquence de coupure basse ?`, "Hz", fc, `fc = 1 / (2π R C) = 1 / (6,28 × ${r} kΩ × ${fr(c)} µF) ≈ ${fr(fc)} Hz.`);
    } },
    { id: "ou-split", palier: 2, make: (c) => choice(c, "Pour créer une masse de signal à V/2 capable de fournir 20 mA, on prend…", "Un pont filtré suivi d'un AOP suiveur", ["Un pont de deux résistances seul", "Une diode", "Un condensateur de 1 F"], "Le suiveur tient la tension malgré la charge.") },
    { id: "ou-suiveur", palier: 3, make: ({ pick }) => {
      const v = pick([5, 12]), frac = pick([0.9, 0.95]);
      const vin = v * frac, lm = Math.min(vin, v - 1.5);
      return numq(`LM358 en suiveur sur ${v} V (sortie max V − 1,5 V), entrée ${fr(vin)} V. Sortie ?`, "V", lm, vin > v - 1.5 ? `Elle plafonne à ${fr(v - 1.5)} V : il faudrait un AOP rail à rail.` : `${fr(vin)} V, c'est dans la dynamique.`);
    } },
    { id: "ou-phase", palier: 3, make: (c) => choice(c, "Sur une seule alimentation, l'entrée d'un TL071 descend près du rail bas et la sortie saute brusquement au rail haut. C'est…", "L'inversion de phase", ["Le slew rate", "La compensation", "Le découplage"], "L'entrée est sortie de sa plage de mode commun.") },
  ],
  "o-typique": [
    { id: "ot-alim", palier: 1, make: ({ pick }) => {
      const vz = pick([2.5, 5.1, 6.2]), k = pick([0.5, 1, 1.2, 2]);
      return numq(`Alimentation stabilisée : référence ${fr(vz)} V, non-inverseur de gain ${fr(1 + k)}. Tension de sortie ?`, "V", vz * (1 + k), `Vs = ${fr(vz)} × ${fr(1 + k)} = ${fr(vz * (1 + k))} V.`);
    } },
    { id: "ot-r2", palier: 2, make: ({ pick }) => {
      const vz = pick([2.5, 5]), vs = pick([9, 12, 15]), r1 = pick([1000, 10000]);
      const r2 = r1 * (vs / vz - 1);
      return numq(`Référence ${fr(vz)} V, on veut ${vs} V en sortie avec R1 = ${om(r1)}. Valeur de R2 ?`, "Ω", r2, `R2 = R1 × (Vs / VZ − 1) = ${om(r1)} × ${fr(vs / vz - 1)} = ${om(r2)}.`);
    } },
    { id: "ot-ballast", palier: 1, make: ({ pick }) => {
      const ve = pick([15, 18, 24]), vs = pick([5, 9, 12]), i = pick([0.1, 0.2, 0.5]);
      return numq(`Ballast : entrée ${ve} V, sortie ${vs} V, ${fr(i * 1000)} mA. Puissance dissipée ?`, "W", (ve - vs) * i, `(${ve} − ${vs}) × ${fr(i)} = ${fr((ve - vs) * i)} W.`);
    } },
    { id: "ot-osc", palier: 2, make: ({ pick }) => {
      const r = pick([10, 22, 47]), c = pick([10, 47, 100]);
      const f = 1 / (2 * r * 1e3 * c * 1e-9 * Math.log(3));
      return numq(`Oscillateur à relaxation symétrique (R1 = R2), R = ${r} kΩ, C = ${c} nF. Fréquence ?`, "Hz", f, `T = 2 RC ln 3 ≈ 2,2 × ${r} kΩ × ${c} nF → f ≈ ${fr(f)} Hz.`);
    } },
    { id: "ot-osc1", palier: 3, make: ({ pick }) => {
      const f = pick([500, 1000, 2000]), c = pick([10, 47, 100]);
      const r = 1 / (2 * Math.log(2) * f * c * 1e-9);
      return numq(`Oscillateur sur pile, seuils à 1/3 et 2/3 (T = 2 RC ln 2). C = ${c} nF, on veut ${f} Hz. Valeur de R ?`, "Ω", r, `R = 1 / (1,39 × f × C) = 1 / (1,39 × ${f} × ${c} nF) ≈ ${om(r)}.`);
    } },
    { id: "ot-sallen", palier: 2, make: ({ pick }) => {
      const r = pick([4.7, 10, 22]), c = pick([10, 15, 22]);
      const f = 1 / (2 * Math.PI * r * 1e3 * c * 1e-9);
      return numq(`Sallen et Key, R = ${r} kΩ et C = ${c} nF partout. Fréquence de coupure ?`, "Hz", f, `fc = 1 / (2π R C) ≈ ${fr(f)} Hz.`);
    } },
    { id: "ot-pente", palier: 3, make: ({ pick }) => {
      const n = pick([2, 4]), dec = pick([1, 2]);
      return numq(`Filtre actif d'ordre ${n}. Atténuation ${dec} décade${dec > 1 ? "s" : ""} au-delà de la coupure, en dB ?`, "dB", 20 * n * dec, `${20 * n} dB par décade × ${dec} = ${20 * n * dec} dB.`);
    } },
    { id: "ot-cf", palier: 1, make: ({ pick }) => {
      const rf = pick([10, 22, 100]), c = pick([1, 4.7, 15]);
      const f = 1 / (2 * Math.PI * rf * 1e3 * c * 1e-9);
      return numq(`Inverseur avec Cf = ${fr(c)} nF en parallèle sur Rf = ${rf} kΩ. Fréquence de coupure ?`, "Hz", f, `fc = 1 / (2π Rf Cf) ≈ ${fr(f)} Hz.`);
    } },
  ],
  "o-stab": [
    { id: "os-180", palier: 1, make: (c) => choice(c, "Une boucle de contre-réaction oscille si, là où le gain de boucle vaut 1, le retard atteint…", "180°", ["90°", "45°", "360° seulement"], "Le signal renvoyé est alors en phase : réaction positive.") },
    { id: "os-marge", palier: 1, make: ({ pick }) => {
      const ret = pick([110, 120, 135, 150, 160]);
      return numq(`Retard total de ${ret}° là où le gain de boucle vaut 1. Marge de phase ?`, "°", 180 - ret, `180 − ${ret} = ${180 - ret}°.`);
    } },
    { id: "os-poles", palier: 2, make: ({ pick }) => {
      const n = pick([1, 2, 3]);
      return numq(`Retard maximal apporté par ${n} pôle${n > 1 ? "s" : ""} ?`, "°", 90 * n, `90° par pôle : ${90 * n}°.`);
    } },
    { id: "os-sr", palier: 2, make: ({ pick }) => {
      const i = pick([10, 15, 20]), cc = pick([20, 30]);
      return numq(`Condensateur de compensation ${cc} pF chargé par ${i} µA. Vitesse de balayage ?`, "V/µs", i / cc, `SR = I / C = ${i} µA / ${cc} pF = ${fr(i / cc)} V/µs.`);
    } },
    { id: "os-suiveur", palier: 1, make: (c) => choice(c, "Le montage le plus exigeant pour la stabilité d'un AOP est…", "Le suiveur", ["L'ampli de gain 1 000", "Le comparateur", "L'AOP sans alimentation"], "B = 1 : le gain de boucle est maximal.") },
    { id: "os-decomp", palier: 2, make: (c) => choice(c, "Un AOP « stable pour G ≥ 5 » monté en suiveur…", "Risque d'osciller", ["Est parfaitement stable", "A un gain de 5", "Ne s'allume pas"], "Il est décompensé : sous le gain minimal, la marge de phase manque.") },
    { id: "os-remede", palier: 3, make: (c) => {
      const [sym, good] = c.pick([
        ["Oscillation dès qu'on branche 10 m de câble coaxial en sortie", "Une résistance de 50 à 100 Ω en série avec la sortie"],
        ["Rebonds sur les fronts, Rf = 1 MΩ avec des pistes longues sur l'entrée −", "Quelques pF en parallèle sur Rf"],
        ["Oscillation à haute fréquence, aucun condensateur près de l'AOP", "100 nF de découplage sur chaque rail"],
      ] as const);
      return choice(c, `${sym}. Remède ?`, good, ["Une résistance de 50 à 100 Ω en série avec la sortie", "Quelques pF en parallèle sur Rf", "100 nF de découplage sur chaque rail", "Augmenter le gain de boucle"].filter((x) => x !== good).slice(0, 3), "Chaque cause de retard a son remède.");
    } },
    { id: "os-depas", palier: 3, make: (c) => {
      const m = c.pick([20, 30, 70]);
      return choice(c, `Marge de phase de ${m}°. Réponse à un signal carré ?`, m >= 60 ? "Propre, sans dépassement notable" : "Dépassement et rebonds amortis", [m >= 60 ? "Dépassement et rebonds amortis" : "Propre, sans dépassement notable", "Oscillation permanente", "Aucune sortie"], "On vise 45 à 60° ; moins, la réponse sonne.");
    } },
  ],
};
