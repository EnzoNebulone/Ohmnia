/**
 * Défis du niveau 4 · le studio de la radio, à amplificateurs opérationnels.
 * Mêmes règles que les autres défis : trois paliers, plusieurs modèles par famille.
 */
import { avec, choice, fr, numq, type DefiDef, type Tpl } from "./defi";
import { formatOhms as om } from "./e12";

export type AopKind = "o-antenne" | "o-gain" | "o-montage" | "o-ligne" | "o-unique" | "o-reel" | "o-tonalite" | "o-precis" | "o-typique" | "o-stab";

const TOUS: AopKind[] = ["o-antenne", "o-gain", "o-montage", "o-ligne", "o-unique", "o-reel", "o-tonalite", "o-precis", "o-typique", "o-stab"];

export const DEFIS_AOP: DefiDef[] = [
  { id: "o-antenne", level: 4, title: "Le voyant « À l'antenne »", pitch: "Module 1 : règles d'or, comparateur, seuil, hystérésis. Le voyant du studio s'allume au bon moment, sans trembler.", kinds: ["o-antenne"], mode: "serie" },
  { id: "o-gain", level: 4, title: "Le préampli micro", pitch: "Module 2 : non-inverseur, inverseur, suiveur, sortie en butée. Prévoir la sortie du préampli d'un coup d'œil.", kinds: ["o-gain"], mode: "serie" },
  { id: "o-montage", level: 4, title: "Le mélangeur", pitch: "Module 3 : sommateur, poids des voies, voie retournée, ampli de différence. Doser la voix et la musique.", kinds: ["o-montage"], mode: "serie" },
  { id: "o-ligne", level: 4, title: "La ligne symétrique", pitch: "Module 4 : ampli de différence, mode commun, appariement des résistances, ampli d'instrumentation.", kinds: ["o-ligne"], mode: "serie" },
  { id: "o-unique", level: 4, title: "Le studio sur batterie", pitch: "Module 5 : masse du signal, liaisons, rail à rail, régulateur. Faire tenir le signal entre 0 et 12 V.", kinds: ["o-unique"], mode: "serie" },
  { id: "o-reel", level: 4, title: "L'ampli casque", pitch: "Module 6 : courant du casque, course de sortie, bande passante, vitesse de balayage. Les limites qui font échouer un montage.", kinds: ["o-reel"], mode: "serie" },
  { id: "o-tonalite", level: 4, title: "Le correcteur de tonalité", pitch: "Module 7 : filtres actifs, fréquence de coupure, pente, graves et aigus. Sculpter la voix sans la détruire.", kinds: ["o-tonalite"], mode: "serie" },
  { id: "o-precis", level: 4, title: "Le VU-mètre", pitch: "Module 8 : redresser sans seuil, détecteur de crête, échelle de LED, limiteur. Mesurer le niveau juste.", kinds: ["o-precis"], mode: "serie" },
  { id: "o-typique", level: 4, title: "L'oscillateur de test", pitch: "Module 9 : trigger de Schmitt, oscillateur à relaxation, intégrateur, triangle et carré. Calculer la tonalité de test.", kinds: ["o-typique"], mode: "serie" },
  { id: "o-stab", level: 4, title: "Stabilité et dépannage", pitch: "Module 10 : tension de décalage, courant d'entrée, marge de phase, charge capacitive, découplage. Pourquoi un montage oscille et comment le calmer.", kinds: ["o-stab"], mode: "serie" },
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
      return avec({ t: "aop", m: "comp", ve: `bouton ${fr(v)} V`, ve2: `seuil ${fr(s)} V`, vs: "sortie ?" }, choice(c, `Voyant « À l'antenne » : comparateur sans contre-réaction, seuil ${fr(s)} V sur l'entrée −, tension du bouton ${fr(v)} V sur l'entrée +. Sortie (±12 V) ?`, haut ? "En butée haute : voyant allumé" : "En butée basse : voyant éteint", [haut ? "En butée basse : voyant éteint" : "En butée haute : voyant allumé", `${fr(v)} V`, "0 V"], haut ? `${fr(v)} V > ${fr(s)} V : la sortie part au rail haut.` : `${fr(v)} V < ${fr(s)} V : la sortie part au rail bas.`));
    } },
    { id: "oa-seuil", palier: 1, make: ({ pick }) => {
      const v = 12, r1 = pick([10, 22, 47]), r2 = pick([2.2, 4.7, 10]);
      return avec({ t: "diviseur", u: `${v} V`, r1: `${r1} kΩ`, r2: `${fr(r2)} kΩ`, vs: "seuil ?" }, numq(`Le seuil du voyant vient d'un pont : ${r1} kΩ du +${v} V vers l'entrée −, ${fr(r2)} kΩ de l'entrée − vers la masse. Seuil ?`, "V", (v * r2) / (r1 + r2), `Vseuil = ${v} × ${fr(r2)} / (${r1} + ${fr(r2)}) = ${fr((v * r2) / (r1 + r2))} V.`));
    } },
    { id: "oa-led", palier: 2, make: ({ pick }) => {
      const vs = pick([10, 10.5, 11]), i = pick([5, 8, 10]);
      const r = (vs - 2) / (i / 1000);
      return avec({ t: "led", u: `${fr(vs)} V`, r: "R ?", leds: ["rouge"], i: `${i} mA` }, numq(`La sortie du comparateur monte à ${fr(vs)} V. LED rouge du voyant (≈ 2 V) à ${i} mA. Résistance série, en Ω ?`, "Ω", r, `R = (${fr(vs)} − 2) / ${i} mA = ${fr(r, 0)} Ω.`));
    } },
    { id: "oa-hyst", palier: 2, make: ({ pick }) => {
      const vs = pick([10, 11]), r1 = pick([10, 4.7]), r2 = pick([100, 220, 470]);
      const h = (2 * vs * r1) / (r1 + r2);
      return numq(`Pour que le voyant ne papillote pas, on ajoute une réaction positive : ${r1} kΩ vers l'entrée +, ${r2} kΩ de la sortie (±${vs} V) vers l'entrée +. Largeur de l'hystérésis ?`, "V", h, `Chaque basculement déplace le seuil de ±${vs} × ${r1} / ${fr(r1 + r2)} : écart total ${fr(h)} V.`);
    } },
    { id: "oa-bruit", palier: 2, make: (c) => choice(c, "Le voyant « À l'antenne » clignote très vite quand la commande traîne près du seuil. Remède ?", "Ajouter de l'hystérésis (réaction positive)", ["Ajouter une contre-réaction sur l'entrée −", "Doubler la résistance de la LED", "Retirer le pont du seuil"], "Avec deux seuils écartés, le moindre bruit ne suffit plus à faire rebasculer la sortie.") },
    { id: "oa-sens", palier: 3, make: (c) => avec({ t: "aop", m: "comp", ve: "seuil", ve2: "bouton", vs: "voyant" }, choice(c, "On inverse les deux entrées du comparateur du voyant. Que se passe-t-il ?", "Le voyant s'allume quand il devrait être éteint", ["Rien, c'est symétrique", "L'AOP grille", "Le seuil double"], "La sortie suit le signe de V+ − V− : échanger les entrées inverse la logique.")) },
    { id: "oa-pente", palier: 3, make: ({ pick }) => {
      const a = pick([100, 200]), dv = pick([20, 50, 100]);
      return numq(`Un AOP de gain propre ${a} 000 a sa sortie à 10 V. Écart entre ses entrées, en µV ?`, "µV", (10 / (a * 1000)) * 1e6, `Ve = Vs / A = 10 / ${a} 000 = ${fr((10 / (a * 1000)) * 1e6)} µV : pratiquement V+ = V−. (À ${dv} mV d'écart, sa sortie serait en butée.)`);
    } },
  ],
  "o-ligne": [
    { id: "ol-diff", palier: 1, make: ({ pick }) => {
      const k = pick([1, 2, 4.7, 10]), d = pick([0.1, 0.2, 0.5]);
      return avec({ t: "aop", m: "diff", ve: "fil froid", ve2: "fil chaud", r1: "R", rf: `${fr(k)} × R`, vs: "Vs ?" }, numq(`Récepteur de ligne : ampli de différence de gain ${fr(k)}. Le fil chaud porte +${fr(d / 2)} V, le fil froid −${fr(d / 2)} V. Sortie ?`, "V", k * d, `Vs = ${fr(k)} × (V+ − V−) = ${fr(k)} × ${fr(d)} = ${fr(k * d)} V.`));
    } },
    { id: "ol-mc", palier: 1, make: (c) => avec({ t: "aop", m: "diff", ve: "fil froid", ve2: "fil chaud", r1: "R", rf: "R" }, choice(c, "Un ronflement de 50 Hz arrive pareil sur les deux fils de la ligne symétrique. À la sortie de l'ampli de différence…", "Il disparaît presque entièrement", ["Il est doublé", "Il passe tel quel", "Il est inversé et doublé"], "C'est du mode commun : l'ampli ne garde que la différence entre les deux fils.")) },
    { id: "ol-pourquoi", palier: 1, make: (c) => choice(c, "Pourquoi envoyer le micro du studio sur une ligne symétrique plutôt que sur un seul fil ?", "Les parasites captés en chemin s'annulent à l'arrivée", ["Le signal va deux fois plus vite", "Le câble consomme moins", "On peut se passer de masse"], "Les deux fils captent le même parasite ; seule la différence, le vrai signal, est amplifiée.") },
    { id: "ol-cmrr", palier: 2, make: ({ pick }) => {
      const db = pick([40, 60, 80]), vmc = pick([1, 2, 5]);
      const r = (vmc / Math.pow(10, db / 20)) * 1000;
      return numq(`Le récepteur a un taux de réjection du mode commun (TRMC) de ${db} dB (gain différentiel 1). ${vmc} V de ronflement en mode commun : combien en sortie, en mV ?`, "mV", r, `${db} dB = ×${fr(Math.pow(10, db / 20), 0)} : ${vmc} V / ${fr(Math.pow(10, db / 20), 0)} = ${fr(r, 3)} mV.`);
    } },
    { id: "ol-apparie", palier: 2, make: (c) => avec({ t: "aop", m: "diff", ve: "fil froid", ve2: "fil chaud", r1: "R à 5 %", rf: "R à 5 %" }, choice(c, "Ampli de différence monté avec des résistances à 5 %. La réjection du ronflement est décevante. Cause la plus probable ?", "Les quatre résistances ne sont pas assez appariées", ["L'AOP est trop rapide", "La ligne est trop courte", "Le gain est trop faible"], "La réjection repose sur des rapports identiques des deux côtés : 1 % d'écart suffit à laisser passer le mode commun.")) },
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
      return avec({ t: "cellule", src: "ac", serie: ["r", `${fr(r)} kΩ`], shunt: ["c", `${c} nF`], vs: "vers l'AOP" }, numq(`Filtre passe-bas actif du premier ordre : R = ${fr(r)} kΩ, C = ${c} nF. Fréquence de coupure, en Hz ?`, "Hz", f, `fc = 1 / (6,28 × R × C) = 1 / (6,28 × ${fr(r)} kΩ × ${c} nF) ≈ ${fr(f, 0)} Hz.`));
    } },
    { id: "ot2-type", palier: 1, make: (c) => choice(c, "Pour retirer le souffle aigu du micro sans toucher à la voix, on prend…", "Un passe-bas vers 10 kHz", ["Un passe-haut vers 10 kHz", "Un passe-bas vers 100 Hz", "Un comparateur"], "La voix est sous quelques kilohertz ; le souffle est au-dessus.") },
    { id: "ot2-pente", palier: 1, make: (c) => {
      const n = c.pick([1, 2, 4]);
      return choice(c, `Filtre actif d'ordre ${n}. Pente au-delà de la coupure ?`, `${20 * n} dB par décade`, [`${10 * n} dB par décade`, `${40 * n + 20} dB par décade`, "0 dB par décade"], `Chaque ordre ajoute 20 dB par décade : ${n} × 20 = ${20 * n}.`);
    } },
    { id: "ot2-gain", palier: 2, make: ({ pick }) => {
      const r1 = pick([10, 22]), rf = pick([47, 100, 220]);
      return avec({ t: "aop", m: "inv", ve: "son", r1: `${r1} kΩ`, rf: `${rf} kΩ`, vs: "gain ?" }, numq(`Correcteur de graves : inverseur avec R1 = ${r1} kΩ et Rf = ${rf} kΩ, le condensateur en parallèle sur Rf n'agit qu'en haut du spectre. Gain en tension (valeur absolue) dans les graves ?`, "", rf / r1, `Dans les graves, C est un circuit ouvert : |G| = Rf / R1 = ${rf} / ${r1} = ${fr(rf / r1)}.`));
    } },
    { id: "ot2-db", palier: 2, make: ({ pick }) => {
      const [g, db, how] = pick<[number, number, string]>([[2, 6, "× 2 = 6 dB"], [4, 12, "× 4, c'est deux fois × 2 : 6 + 6 = 12 dB"], [10, 20, "× 10 = 20 dB"], [20, 26, "× 20, c'est × 10 puis × 2 : 20 + 6 = 26 dB"]]);
      return numq(`Le bouton d'aigus multiplie la tension par ${g} à 10 kHz. Accentuation en dB ?`, "dB", db, `${how}.`);
    } },
    { id: "ot2-sk", palier: 2, make: ({ pick }) => {
      const r = pick([10, 15, 22]), c = pick([10, 22]);
      const f = 1 / (2 * Math.PI * r * 1e3 * c * 1e-9);
      return numq(`Sallen et Key passe-haut, résistances et condensateurs égaux : R = ${r} kΩ, C = ${c} nF. Fréquence de coupure, en Hz ?`, "Hz", f, `fc = 1 / (6,28 × R × C) ≈ ${fr(f, 0)} Hz : sous cette fréquence, le grondement est atténué de 40 dB par décade.`);
    } },
    { id: "ot2-plat", palier: 3, make: (c) => choice(c, "Les deux boutons du correcteur de tonalité sont au milieu. La réponse est…", "Plate : gain 1 partout", ["Coupée dans les aigus", "Accentuée dans les graves", "Nulle"], "Au milieu, chaque potentiomètre donne autant de chaque côté : le correcteur ne colore rien.") },
    { id: "ot2-pourquoi", palier: 3, make: (c) => choice(c, "Pourquoi un filtre actif plutôt qu'un simple RC pour le correcteur de tonalité ?", "On peut accentuer, pas seulement couper, sans charger l'étage d'avant", ["Il n'a pas besoin de condensateur", "Il ne déphase pas", "Il ne consomme rien"], "Un RC passif ne fait qu'atténuer ; l'AOP donne du gain et isole les étages.") },
    { id: "ot2-c", palier: 3, make: ({ pick }) => {
      const f = pick([100, 200, 3000]), r = pick([10, 22]);
      const cn = 1 / (2 * Math.PI * f * r * 1e3) * 1e9;
      return avec({ t: "cellule", src: "ac", serie: ["r", `${r} kΩ`], shunt: ["c", "C ?"], vs: "vers l'AOP" }, numq(`Coupure voulue à ${f} Hz avec R = ${r} kΩ. Valeur de C, en nF ?`, "nF", cn, `C = 1 / (6,28 × f × R) = 1 / (6,28 × ${f} × ${r} kΩ) ≈ ${fr(cn, 1)} nF.`));
    } },
    { id: "ot-sallen", palier: 2, make: ({ pick }) => {
      const r = pick([4.7, 10, 22]), c = pick([10, 15, 22]);
      const f = 1 / (2 * Math.PI * r * 1e3 * c * 1e-9);
      return numq(`Sallen et Key, R = ${fr(r)} kΩ et C = ${c} nF partout. Fréquence de coupure ?`, "Hz", f, `fc = 1 / (6,28 × R × C) ≈ ${fr(f)} Hz.`);
    } },
    { id: "ot-pente", palier: 3, make: ({ pick }) => {
      const n = pick([2, 4]), dec = pick([1, 2]);
      return numq(`Filtre actif d'ordre ${n}. Atténuation ${dec} décade${dec > 1 ? "s" : ""} au-delà de la coupure, en dB ?`, "dB", 20 * n * dec, `${20 * n} dB par décade × ${dec} = ${20 * n * dec} dB.`);
    } },
    { id: "ot-cf", palier: 1, make: ({ pick }) => {
      const rf = pick([10, 22, 100]), c = pick([1, 4.7, 15]);
      const f = 1 / (2 * Math.PI * rf * 1e3 * c * 1e-9);
      return avec({ t: "aop", m: "inv", ve: "son", r1: "R1", rf: `${rf} kΩ et C` }, numq(`Inverseur avec C = ${fr(c)} nF en parallèle sur Rf = ${rf} kΩ. Fréquence de coupure ?`, "Hz", f, `fc = 1 / (6,28 × Rf × C) ≈ ${fr(f)} Hz.`));
    } },
  ],
  "o-gain": [
    { id: "og-inv", palier: 1, make: ({ pick }) => {
      const r1 = pick(RS), k = pick(K), ve = pick([0.1, 0.2, 0.5]);
      return avec({ t: "aop", m: "inv", ve: `${fr(ve)} V`, r1: om(r1), rf: om(r1 * k), vs: "Vs ?" }, numq(`Inverseur : R1 = ${om(r1)}, Rf = ${om(r1 * k)}, entrée ${fr(ve)} V. Sortie (valeur absolue) ?`, "V", k * ve, `Vs = −(Rf / R1) × Ve = −${fr(k)} × ${fr(ve)} = −${fr(k * ve)} V.`));
    } },
    { id: "og-noninv", palier: 1, make: ({ pick }) => {
      const r1 = pick(RS), k = pick(K), ve = pick([0.1, 0.2, 0.5]);
      return avec({ t: "aop", m: "noninv", ve: `${fr(ve)} V`, r1: om(r1), rf: om(r1 * k), vs: "Vs ?" }, numq(`Non-inverseur : R1 = ${om(r1)} vers la masse, Rf = ${om(r1 * k)}, entrée ${fr(ve)} V. Sortie ?`, "V", (1 + k) * ve, `Vs = (1 + Rf / R1) × Ve = ${fr(1 + k)} × ${fr(ve)} = ${fr((1 + k) * ve)} V.`));
    } },
    { id: "og-suiveur", palier: 1, make: (c) => {
      const v = c.pick([1.5, 3.3, 4.2]);
      return avec({ t: "aop", m: "suiveur", ve: `${fr(v)} V`, vs: "Vs ?" }, choice(c, `Suiveur alimenté en ±12 V, entrée ${fr(v)} V. Sortie ?`, `${fr(v)} V`, [`${fr(2 * v)} V`, `−${fr(v)} V`, "12 V"], "Sortie reliée à l'entrée − : V− = V+ = Ve, gain 1."));
    } },
    { id: "og-rf", palier: 2, make: ({ pick }) => {
      const r1 = pick([1000, 2200, 4700, 10000]), g = pick([5, 10, 22, 47]);
      return avec({ t: "aop", m: "noninv", ve: "micro", r1: om(r1), rf: "Rf ?", vs: `gain ${g}` }, numq(`Non-inverseur de gain ${g} avec R1 = ${om(r1)}. Valeur de Rf ?`, "Ω", r1 * (g - 1), `G = 1 + Rf/R1 → Rf = (G − 1) × R1 = ${g - 1} × ${om(r1)} = ${om(r1 * (g - 1))}.`));
    } },
    { id: "og-sat", palier: 2, make: (c) => {
      const g = c.pick([20, 47, 100]), ve = c.pick([0.2, 0.3, 0.5]);
      const want = g * ve;
      return choice(c, `Non-inverseur de gain ${g} en ±12 V (sortie max ≈ ±10,5 V), entrée ${fr(ve)} V continue. Sortie ?`, want > 10.5 ? "≈ 10,5 V : en butée" : `${fr(want)} V`, [want > 10.5 ? `${fr(want)} V` : "≈ 10,5 V : en butée", "0 V", `−${fr(want)} V`], want > 10.5 ? `${fr(want)} V voulus, impossible : la sortie reste en butée.` : `${g} × ${fr(ve)} = ${fr(want)} V, dans la dynamique.`);
    } },
    { id: "og-zin", palier: 2, make: (c) => {
      const r1 = c.pick(RS);
      return avec({ t: "aop", m: "inv", ve: "source", r1: om(r1), rf: om(r1 * 10) }, choice(c, `Inverseur avec R1 = ${om(r1)} et Rf = ${om(r1 * 10)}. Résistance d'entrée vue par la source ?`, om(r1), [om(r1 * 10), "Infinie", "Nulle"], "L'entrée − est une masse virtuelle : la source voit R1."));
    } },
    { id: "og-boucle", palier: 3, make: (c) => choice(c, "On a câblé Rf vers l'entrée + au lieu de l'entrée −. La sortie…", "Part en butée et y reste", ["Est inversée mais correcte", "Vaut 0 V", "Est divisée par deux"], "Réaction positive : toute petite différence est amplifiée jusqu'à la butée.") },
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
      const [fort, faible] = pick<[number, number]>([[1, 0], [0, 1], [1, 1]]);
      const v = fort + faible / 2;
      return numq(`Sommateur pondéré à 2 bits : Rf = 10 kΩ, le bit fort entre par 10 kΩ, le bit faible par 20 kΩ. Un bit à 1 vaut 1 V. Bit fort = ${fort}, bit faible = ${faible}. Sortie (valeur absolue) ?`, "V", v, `Sortie = Rf × (bit fort / R + bit faible / 2R) × 1 V = ${fort} + ${faible} / 2 = ${fr(v)} V.`);
    } },
    { id: "om-diff", palier: 2, make: ({ pick }) => {
      const r = pick([10000, 22000]), k = pick([2, 4.7, 10]), va = pick([2, 2.5, 3]), d = pick([0.1, 0.2, 0.5]);
      return avec({ t: "aop", m: "diff", ve: "V−", ve2: "V+", r1: om(r), rf: om(r * k), vs: "Vs ?" }, numq(`Ampli de différence : R = ${om(r)}, Rf = ${om(r * k)}. V+ = ${fr(va + d)} V, V− = ${fr(va)} V. Sortie ?`, "V", k * d, `Vs = (Rf / R) × (V+ − V−) = ${fr(k)} × ${fr(d)} = ${fr(k * d)} V ; les ${fr(va)} V communs disparaissent.`));
    } },
    { id: "om-transimp", palier: 1, make: ({ pick }) => {
      const r = pick([10, 22, 47]), v = pick([0.25, 0.5, 1]);
      return avec({ t: "aop", m: "inv", ve: `${fr(v)} V`, r1: `${r} kΩ`, rf: `${r} kΩ`, vs: "Vs ?" }, numq(`Voie retournée : inverseur à deux résistances égales de ${r} kΩ, entrée ${fr(v)} V. Sortie (valeur absolue) ?`, "V", v, `Gain −1 : la sortie vaut −${fr(v)} V. Même taille, signe retourné.`));
    } },
    { id: "om-quel", palier: 3, make: (c) => {
      const [what, good] = c.pick([
        ["Additionner la voix et la musique sans qu'une voie perturbe l'autre", "Sommateur inverseur"],
        ["Ne garder que l'écart entre les deux fils du retour de l'invité", "Amplificateur de différence"],
        ["Remettre à l'endroit un signal que le mélangeur a retourné", "Inverseur de gain −1"],
      ] as const);
      return choice(c, `${what} : quel montage ?`, good, ["Sommateur inverseur", "Amplificateur de différence", "Inverseur de gain −1", "Comparateur"].filter((x) => x !== good), `C'est le rôle du montage « ${good.toLowerCase()} ».`);
    } },
    { id: "om-voies", palier: 2, make: ({ pick }) => {
      const rf = 22, r1 = pick([22, 10]), r2 = pick([10, 22, 47]), v1 = pick([0.5, 1]), v2 = pick([0.25, 0.5]);
      const vs = rf * (v1 / r1 + v2 / r2);
      return avec({ t: "aop", m: "somme", ve: `${fr(v1)} V`, ve2: `${fr(v2)} V`, r1: `${r1} kΩ`, r2: `${r2} kΩ`, rf: "22 kΩ", vs: "Vs ?" }, numq(`Mélangeur : la voix (${fr(v1)} V) entre par ${r1} kΩ, la musique (${fr(v2)} V) par ${r2} kΩ, Rf = 22 kΩ. Sortie (valeur absolue) ?`, "V", vs, `Vs = −Rf × (V1 / R1 + V2 / R2) = −22 × (${fr(v1)} / ${r1} + ${fr(v2)} / ${r2}) = −${fr(vs)} V.`));
    } },
    { id: "om-doser", palier: 3, make: ({ pick }) => {
      const g = pick([0.5, 1, 2.2]);
      return numq(`Dans le mélangeur, Rf = 22 kΩ. Quelle résistance d'entrée donne à une voie un gain de ${fr(g)} ?`, "kΩ", 22 / g, `Gain d'une voie = Rf / R : R = 22 / ${fr(g)} = ${fr(22 / g)} kΩ. Plus la résistance d'entrée est petite, plus la voie est forte.`);
    } },
    { id: "om-pourquoi", palier: 3, make: (c) => choice(c, "Pourquoi les voies du mélangeur ne se perturbent-elles pas entre elles ?", "Elles arrivent toutes sur la masse virtuelle de l'entrée −, qui ne bouge pas", ["Elles passent chacune par un condensateur", "L'AOP a un gain de 1", "Elles sont en série"], "L'entrée − reste à 0 V : chaque voie ne voit que sa propre résistance, comme si elle était seule."),
    },
  ],
  "o-reel": [
    { id: "or-rail", palier: 1, make: ({ pick }) => {
      const v = pick([9, 12, 15]);
      return numq(`TL071 en ±${v} V, sortie à environ 1,5 V des rails. Sortie maximale ?`, "V", v - 1.5, `${v} − 1,5 = ${fr(v - 1.5)} V.`);
    } },
    { id: "or-gbw", palier: 1, make: ({ pick }) => {
      const ft = pick([1, 3, 10]), g = pick([10, 20, 50, 100]);
      return avec({ t: "aop", m: "noninv", ve: "signal", r1: "R1", rf: "Rf", vs: `gain ${g}` }, numq(`AOP de fT = ${ft} MHz, monté avec un gain de ${g}. Bande passante ?`, "kHz", (ft * 1000) / g, `Bande passante = fT / G = ${ft} MHz / ${g} = ${fr((ft * 1000) / g)} kHz.`));
    } },
    { id: "or-slew", palier: 2, make: ({ pick }) => {
      const sr = pick([0.3, 0.5, 13]), v = pick([5, 10]);
      const f = (sr * 1e6) / (2 * Math.PI * v) / 1000;
      return numq(`Vitesse de balayage ${fr(sr)} V/µs, sinusoïde de ${v} V crête. Fréquence maximale sans déformation ?`, "kHz", f, `f = pente max / (6,28 × crête) = ${fr(sr)}·10⁶ / (6,28 × ${v}) ≈ ${fr(f)} kHz.`);
    } },
    { id: "or-sr-need", palier: 2, make: ({ pick }) => {
      const f = pick([20, 50, 100]), v = pick([5, 10]);
      return numq(`Quelle vitesse de balayage minimale pour ${v} V crête à ${f} kHz ?`, "V/µs", (2 * Math.PI * f * 1000 * v) / 1e6, `Pente max = 6,28 × f × crête = 6,28 × ${f} kHz × ${v} V = ${fr((2 * Math.PI * f * 1000 * v) / 1e6)} V/µs.`);
    } },
    { id: "or-etages", palier: 3, make: ({ pick }) => {
      const ft = pick([1, 3]), g = pick([100, 1000]);
      const n = g === 100 ? 2 : 3, gi = g === 100 ? 10 : 10;
      return avec({ t: "blocs", entree: "micro", blocs: Array.from({ length: n }, () => `× ${gi}`), sortie: `× ${g}` }, numq(`Gain total ${g} avec des AOP de fT = ${ft} MHz, en étages de gain ${gi}. Bande de chaque étage, en kHz ?`, "kHz", (ft * 1000) / gi, `${n} étages de ${gi} : chacun garde ${ft} MHz / ${gi} = ${fr((ft * 1000) / gi)} kHz (un seul étage n'aurait que ${fr((ft * 1000) / g)} kHz).`));
    } },
    { id: "or-triangle", palier: 3, make: (c) => choice(c, "À l'oscilloscope, la sortie d'un ampli de gain 2 est un triangle alors que l'entrée est une sinusoïde de 5 V crête à 40 kHz. Cause ?", "Vitesse de balayage insuffisante", ["Bande passante trop étroite", "Tension de décalage", "Alimentation trop forte"], "Le gain est faible, mais la pente demandée (6,28 × 40 kHz × 10 V ≈ 2,5 V/µs) dépasse ce que l'AOP sait faire.") },
    { id: "or-casque", palier: 1, make: ({ pick }) => {
      const v = pick([1, 2, 3.2]);
      return avec({ t: "pushpull", haut: "12 V", bas: "masse", charge: "32 Ω", diodes: true, q: "I crête ?" }, numq(`Casque de 32 Ω, ${fr(v)} V crête. Courant de crête ?`, "mA", v / 32 * 1000, `I crête = U crête / R = ${fr(v)} / 32 = ${fr(v / 32 * 1000)} mA.`));
    } },
    { id: "or-25ma", palier: 2, make: ({ pick }) => {
      const r = pick([32, 100, 600]);
      return numq(`Un AOP ne fournit guère plus de 25 mA. Tension de crête maximale qu'il tient sur une charge de ${r} Ω ?`, "V", 0.025 * r, `Crête max = 25 mA × R = 0,025 × ${r} = ${fr(0.025 * r)} V.`);
    } },
    { id: "or-boucle", palier: 3, make: (c) => avec({ t: "pushpull", haut: "12 V", bas: "masse", charge: "casque", diodes: true }, choice(c, "Pour le casque, on ajoute un push-pull BD139 / BD140 derrière l'AOP. Où prend-on la contre-réaction ?", "À la sortie du push-pull : la boucle corrige aussi ses défauts", ["À la sortie de l'AOP", "Sur l'alimentation", "Nulle part"], "Le push-pull est dans la boucle : sa zone morte est rattrapée par l'AOP, qui ne fournit plus que le courant du casque divisé par β.")),
    },
  ],
  "o-precis": [
    { id: "op-superdiode", palier: 1, make: (c) => {
      const v = c.pick([0.1, 0.2, 0.3]);
      return choice(c, `Redresseur sans seuil (diode dans la boucle de l'AOP), entrée −${fr(v)} V. Tension sur la charge ?`, "0 V", [`−${fr(v)} V`, `${fr(v)} V`, "−0,7 V"], "Diode bloquée, la charge est tirée à la masse.");
    } },
    { id: "op-superdiode-pos", palier: 1, make: (c) => {
      const v = c.pick([0.1, 0.2, 0.3]);
      return choice(c, `Redresseur sans seuil (diode dans la boucle de l'AOP), entrée +${fr(v)} V. Tension sur la charge ?`, `${fr(v)} V`, ["0 V", `${fr(v + 0.7)} V`, `${fr(v * 2)} V`], "La boucle corrige la chute de la diode : la charge reçoit exactement Ve.");
    } },
    { id: "op-source", palier: 1, make: ({ pick }) => {
      const r = pick([47, 100, 220]), c = pick([4.7, 10]);
      return numq(`Détecteur de crête : condensateur de ${fr(c)} µF, vidé par ${r} kΩ. Temps de retour de l'aiguille, τ ?`, "s", r * c / 1000, `τ = R × C = ${r} kΩ × ${fr(c)} µF = ${fr(r * c / 1000)} s.`);
    } },
    { id: "op-re", palier: 2, make: ({ pick }) => {
      const cr = pick([0.5, 1, 1.5]);
      return avec({ t: "blocs", entree: "son", blocs: ["redresseur × 2,7", "crête"], sortie: "niveau ?" }, numq(`Le redresseur du VU-mètre a un gain de 2,7 (27 kΩ / 10 kΩ). Le son fait ${fr(cr)} V crête. Tension de niveau ?`, "V", 2.7 * cr, `Niveau = 2,7 × crête = 2,7 × ${fr(cr)} = ${fr(2.7 * cr)} V.`));
    } },
    { id: "op-ina", palier: 2, make: ({ pick }) => {
      const v = pick([0.7, 1.4, 2.5, 4.3]);
      const n = [0.5, 1, 2, 4].filter((s) => v > s).length;
      return avec({ t: "blocs", entree: "niveau", blocs: ["4 seuils", "4 LED"] }, numq(`Échelle du VU-mètre : quatre comparateurs, seuils à 0,5 V, 1 V, 2 V et 4 V. Le niveau vaut ${fr(v)} V. Combien de LED sont allumées ?`, "", n, `Chaque comparateur dont le seuil est dépassé allume sa LED : ${n} seuil${n > 1 ? "s" : ""} sous ${fr(v)} V.`));
    } },
    { id: "op-rg", palier: 3, make: ({ pick }) => {
      const uz = pick([2.7, 3.3, 4.7]);
      return numq(`Limiteur : deux zeners de ${fr(uz)} V tête-bêche en parallèle sur Rf. À quelle tension la sortie est-elle plafonnée ?`, "V", uz + 0.7, `Plafond = Uz + 0,7 V = ${fr(uz)} + 0,7 = ${fr(uz + 0.7)} V : une zener en inverse, l'autre en direct.`);
    } },
    { id: "op-comp", palier: 2, make: (c) => choice(c, "Pourquoi une diode seule ne suffit-elle pas à redresser un son de 0,3 V crête ?", "Elle ne conduit qu'au-delà de 0,7 V environ : rien ne passe", ["Elle est trop lente", "Elle inverse le signal", "Elle double la tension"], "Placée dans la boucle d'un AOP, la diode voit son seuil rattrapé : on redresse sans seuil."),
    },
    { id: "op-detail", palier: 3, make: (c) => {
      const [sym, good] = c.pick([
        ["L'aiguille du VU-mètre retombe trop vite entre deux syllabes.", "Augmenter la résistance qui vide le condensateur de crête"],
        ["Les LED de l'échelle tremblent quand le niveau traîne près d'un seuil.", "Ajouter un peu d'hystérésis aux comparateurs"],
        ["L'émetteur sature sur les éclats de voix.", "Placer un limiteur à zeners avant l'émetteur"],
      ] as const);
      return avec({ t: "blocs", entree: "son", blocs: ["redresseur", "crête", "échelle"] }, choice(c, `${sym} Remède ?`, good, ["Augmenter la résistance qui vide le condensateur de crête", "Ajouter un peu d'hystérésis aux comparateurs", "Placer un limiteur à zeners avant l'émetteur", "Augmenter le gain du préampli"].filter((x) => x !== good), "Chaque défaut du VU-mètre a son réglage."));
    } },
  ],
  "o-unique": [
    { id: "ou-repos", palier: 1, make: ({ pick }) => {
      const v = pick([5, 9, 12, 24]);
      return avec({ t: "diviseur", u: `${v} V`, r1: "R", r2: "R", vs: "repos ?" }, numq(`Étage audio sur une seule alimentation de ${v} V ; la masse du signal vient d'un pont de deux résistances égales. Tension de repos de la sortie ?`, "V", v / 2, `La masse du signal est à mi-tension : ${fr(v / 2)} V.`));
    } },
    { id: "ou-gaincont", palier: 1, make: (c) => choice(c, "Inverseur sur batterie, avec un condensateur en série avec R1. Gain pour le continu ?", "1", ["0", "−Rf / R1", "Infini"], "Le condensateur bloque le continu : la sortie se pose sur la masse du signal, à mi-tension.") },
    { id: "ou-ampl", palier: 2, make: ({ pick }) => {
      const v = pick([9, 12]), hi = v - 1.5;
      return numq(`LM358 (sortie de 0 à V − 1,5 V) sur ${v} V, repos à ${fr(v / 2)} V. Amplitude crête maximale sans écrêter ?`, "V", hi - v / 2, `Côté haut : ${fr(hi)} − ${fr(v / 2)} = ${fr(hi - v / 2)} V (côté bas il y aurait ${fr(v / 2)} V) : c'est le plus petit qui compte.`);
    } },
    { id: "ou-choix", palier: 1, make: (c) => {
      const v = c.pick([3.3, 5]);
      return choice(c, `Alimentation de ${fr(v)} V, la sortie doit monter jusqu'à ${fr(v - 0.1)} V. Quel AOP ?`, "Un modèle rail à rail", ["Un LM358", "Un TL071", "N'importe lequel"], "Seul un AOP rail à rail approche l'alimentation à 0,1 V près.");
    } },
    { id: "ou-fc", palier: 2, make: ({ pick }) => {
      const r = pick([10, 22, 47]), c = pick([1, 2.2, 4.7]);
      const fc = 1 / (2 * Math.PI * r * 1000 * c * 1e-6);
      return avec({ t: "cellule", src: "ac", serie: ["c", `${fr(c)} µF`], shunt: ["r", `${r} kΩ`], vs: "entrée" }, numq(`Condensateur de liaison ${fr(c)} µF devant une entrée de ${r} kΩ. Fréquence de coupure basse ?`, "Hz", fc, `fc = 1 / (6,28 × R × C) = 1 / (6,28 × ${r} kΩ × ${fr(c)} µF) ≈ ${fr(fc)} Hz.`));
    } },
    { id: "ou-split", palier: 2, make: (c) => choice(c, "Pour créer une masse du signal à mi-tension capable de fournir 20 mA, on prend…", "Un pont filtré suivi d'un AOP suiveur", ["Un pont de deux résistances seul", "Une diode", "Un condensateur de 1 F"], "Le suiveur tient la tension malgré la charge.") },
    { id: "ou-suiveur", palier: 3, make: ({ pick }) => {
      const v = pick([5, 12]), frac = pick([0.9, 0.95]);
      const vin = v * frac, lm = Math.min(vin, v - 1.5);
      return avec({ t: "aop", m: "suiveur", ve: `${fr(vin)} V`, vs: "Vs ?" }, numq(`LM358 en suiveur sur ${v} V (sortie max V − 1,5 V), entrée ${fr(vin)} V. Sortie ?`, "V", lm, vin > v - 1.5 ? `Elle plafonne à ${fr(v - 1.5)} V : il faudrait un AOP rail à rail.` : `${fr(vin)} V : c'est dans sa course.`));
    } },
    { id: "ou-phase", palier: 3, make: (c) => choice(c, "Sur la batterie seule, l'entrée d'un TL071 descend à 0,5 V du 0 V et la sortie fait n'importe quoi. Pourquoi ?", "L'entrée est sortie de sa plage d'entrée", ["La batterie est trop faible", "Il manque un condensateur de liaison", "Le gain est trop fort"], "Un TL071 a besoin de quelques volts de marge sur ses entrées ; près du 0 V, il faut un LM358 ou un rail à rail.") },
    { id: "ot-alim", palier: 1, make: ({ pick }) => {
      const uz = 5.1, [ra, rb] = pick<[number, number]>([[10, 7.5], [10, 10], [10, 4.7]]);
      return avec({ t: "aop", m: "noninv", ve: "zener 5,1 V", r1: `${ra} kΩ`, rf: `${fr(rb)} kΩ`, vs: "Vs ?" }, numq(`Régulateur du studio : une zener de 5,1 V sur l'entrée +, R1 = ${ra} kΩ vers la masse, R2 = ${fr(rb)} kΩ vers la sortie. Tension de sortie ?`, "V", uz * (1 + rb / ra), `Vs = Uz × (1 + R2 / R1) = 5,1 × ${fr(1 + rb / ra)} = ${fr(uz * (1 + rb / ra))} V.`));
    } },
    { id: "ot-r2", palier: 2, make: ({ pick }) => {
      const vs = pick([7.65, 8.9, 10.2]), r1 = 10;
      const r2 = r1 * (vs / 5.1 - 1);
      return numq(`Régulateur à zener de 5,1 V : on veut ${fr(vs)} V en sortie avec R1 = 10 kΩ. Valeur de R2 ?`, "kΩ", r2, `Vs = Uz × (1 + R2 / R1), donc R2 = R1 × (Vs / Uz − 1) = 10 × ${fr(vs / 5.1 - 1)} = ${fr(r2)} kΩ.`);
    } },
    { id: "ot-ballast", palier: 3, make: ({ pick }) => {
      const mah = 2000, i = pick([29, 45, 80]);
      return numq(`Le studio tire ${i} mA sur la batterie de 12 V, 2 000 mAh. Autonomie ?`, "h", mah / i, `Autonomie = réserve / courant = 2 000 / ${i} = ${fr(mah / i)} h.`);
    } },
  ],
  "o-typique": [
    { id: "ot-osc", palier: 2, make: ({ pick }) => {
      const r = pick([10, 22, 47]), c = pick([10, 47, 100]);
      const f = 1 / (2.2 * r * 1e3 * c * 1e-9);
      return numq(`Oscillateur à relaxation, R1 = R2, R = ${r} kΩ, C = ${c} nF. Fréquence ?`, "Hz", f, `T ≈ 2,2 × R × C = 2,2 × ${r} kΩ × ${c} nF, donc f = 1 / T ≈ ${fr(f)} Hz.`);
    } },
    { id: "ot-osc1", palier: 3, make: ({ pick }) => {
      const f = pick([500, 1000, 2000]), c = pick([10, 47, 100]);
      const r = 1 / (2.2 * f * c * 1e-9);
      return numq(`Oscillateur à relaxation (R1 = R2, T ≈ 2,2 × R × C). C = ${c} nF, on veut ${f} Hz. Valeur de R ?`, "Ω", r, `R = 1 / (2,2 × f × C) = 1 / (2,2 × ${f} × ${c} nF) ≈ ${om(r)}.`);
    } },
    { id: "om-integ", palier: 1, make: ({ pick }) => {
      const r = pick([10, 22, 100]), c = pick([10, 47, 100]), ve = pick([0.5, 1, 2]);
      const pente = ve / (r * c * 1e-6);
      return avec({ t: "aop", m: "integ", ve: `${fr(ve)} V`, r1: `${r} kΩ`, rf: `${c} nF`, vs: "pente ?" }, numq(`Intégrateur : R = ${r} kΩ, C = ${c} nF, entrée constante ${fr(ve)} V. Pente de la sortie, en V/ms (valeur absolue) ?`, "V/ms", pente, `Pente = Ve / (R × C) = ${fr(ve)} / (${r} kΩ × ${c} nF) = ${fr(pente)} V/ms.`));
    } },
    { id: "om-schmitt", palier: 2, make: ({ pick }) => {
      const cs = pick([4.5, 10.5]), r1 = pick([10, 22]), r2 = pick([10, 47, 100]);
      const s = (cs * r1) / (r1 + r2);
      return avec({ t: "aop", m: "hyst", ve: "entrée", r1: `${r1} kΩ`, rf: `${r2} kΩ`, vs: `±${fr(cs)} V`, q: "seuil ?" }, numq(`Trigger de Schmitt : la sortie bascule entre +${fr(cs)} V et −${fr(cs)} V ; sur l'entrée +, R1 = ${r1} kΩ vers la masse et R2 = ${r2} kΩ vers la sortie. Seuil haut ?`, "V", s, `Seuil = ± course × R1 / (R1 + R2) = ${fr(cs)} × ${r1} / ${r1 + r2} = ${fr(s)} V.`));
    } },
    { id: "ot-forme", palier: 1, make: (c) => avec({ t: "aop", m: "integ", ve: "carré", r1: "R", rf: "C", vs: "?" }, choice(c, "On envoie un signal carré dans un intégrateur. Que voit-on à sa sortie ?", "Un triangle", ["Un carré plus grand", "Une sinusoïde parfaite", "Une tension fixe"], "Entrée constante, sortie en rampe : à chaque demi-période la rampe change de sens, et l'on obtient un triangle.")),
    },
    { id: "ot-periode", palier: 1, make: ({ pick }) => {
      const f = pick([500, 1000, 2000]);
      return numq(`La tonalité de test est à ${f} Hz. Sa période ?`, "ms", 1000 / f, `T = 1 / f = 1 / ${f} = ${fr(1000 / f)} ms.`);
    } },
    { id: "ot-schmitt", palier: 1, make: (c) => choice(c, "Qu'apporte un trigger de Schmitt par rapport à un simple comparateur ?", "Deux seuils écartés : la sortie ne bascule qu'une fois, franchement", ["Un gain réglable", "Une sortie en triangle", "Une consommation nulle"], "L'écart entre les deux seuils est l'hystérésis : un signal lent ou bruité ne fait plus trembler la sortie."),
    },
    { id: "ot-boucle", palier: 3, make: (c) => avec({ t: "blocs", blocs: ["trigger", "intégrateur"], sortie: "triangle" }, choice(c, "Générateur de triangle et de carré : comment relie-t-on le trigger de Schmitt et l'intégrateur ?", "En boucle : le carré du trigger entre dans l'intégrateur, dont le triangle revient au trigger", ["En parallèle sur la même entrée", "Par un transformateur", "Ils ne sont pas reliés"], "Le triangle monte jusqu'au seuil, le trigger bascule, la rampe repart dans l'autre sens : le montage s'entretient tout seul.")),
    },
  ],
  "o-stab": [
    { id: "os-180", palier: 1, make: (c) => choice(c, "Une boucle de contre-réaction oscille si, là où le gain de boucle vaut 1, le retard atteint…", "180°", ["90°", "45°", "360° seulement"], "Le signal renvoyé est alors en phase : réaction positive.") },
    { id: "os-marge", palier: 1, make: ({ pick }) => {
      const ret = pick([110, 120, 135, 150, 160]);
      return numq(`Retard total de ${ret}° là où le gain de boucle vaut 1. Marge de phase ?`, "°", 180 - ret, `180 − ${ret} = ${180 - ret}°.`);
    } },
    { id: "os-poles", palier: 2, make: ({ pick }) => {
      const r = pick([47, 75, 100]), c = pick([4.7, 10, 22]);
      const fc = 1 / (6.28 * r * c * 1e-9) / 1000;
      return avec({ t: "cellule", src: "ac", serie: ["r", `${r} Ω`], shunt: ["c", `${fr(c)} nF`], vs: "câble" }, numq(`Un câble de ${fr(c)} nF est branché sur une sortie qui présente ${r} Ω. À quelle fréquence ce filtre involontaire commence-t-il à retarder le signal ?`, "kHz", fc, `fc = 1 / (6,28 × R × C) = 1 / (6,28 × ${r} Ω × ${fr(c)} nF) ≈ ${fr(fc)} kHz : ce retard s'ajoute à celui de l'AOP.`));
    } },
    { id: "os-sr", palier: 2, make: (c) => avec({ t: "blocs", blocs: ["suiveur", "47 Ω ?"], sortie: "câble" }, choice(c, "Un suiveur oscille dès qu'on branche 15 m de câble sur sa sortie. Remède classique ?", "Une résistance d'isolement de 47 Ω en série avec la sortie", ["Un câble plus long", "Un gain plus fort", "Retirer le découplage"], "La résistance sépare l'AOP du condensateur que forme le câble : le retard ajouté diminue, la marge de phase revient.")),
    },
    { id: "os-suiveur", palier: 1, make: (c) => choice(c, "Le montage le plus exigeant pour la stabilité d'un AOP est…", "Le suiveur", ["L'ampli de gain 1 000", "Le comparateur", "L'AOP sans alimentation"], "Tout le signal de sortie revient à l'entrée : le gain de boucle est le plus grand, la marge de phase la plus mince.") },
    { id: "os-decomp", palier: 2, make: (c) => choice(c, "Où place-t-on les condensateurs de découplage de 100 nF ?", "Au plus près des pattes d'alimentation de chaque AOP", ["En série avec la sortie", "Entre les deux entrées", "N'importe où sur la plaque"], "Ils fournissent sur place les appels de courant ; loin de l'AOP, les fils d'alimentation suffisent à le faire siffler."),
    },
    { id: "os-remede", palier: 3, make: (c) => {
      const [sym, good] = c.pick([
        ["Oscillation dès qu'on branche 15 m de câble en sortie", "Une résistance d'isolement de 47 Ω en série avec la sortie"],
        ["La sortie sonne sur les fronts, avec Rf = 1 MΩ et de longs fils sur l'entrée −", "Quelques pF en parallèle sur Rf"],
        ["Sifflement aigu, aucun condensateur près de l'AOP", "100 nF de découplage près de l'AOP"],
      ] as const);
      return choice(c, `${sym}. Remède ?`, good, ["Une résistance d'isolement de 47 Ω en série avec la sortie", "Quelques pF en parallèle sur Rf", "100 nF de découplage près de l'AOP", "Augmenter le gain de boucle"].filter((x) => x !== good).slice(0, 3), "Chaque cause de retard a son remède.");
    } },
    { id: "os-depas", palier: 3, make: (c) => {
      const m = c.pick([20, 30, 70]);
      return choice(c, `Marge de phase de ${m}°. Réponse à un signal carré ?`, m >= 60 ? "Propre : les fronts sont nets" : "Les fronts sonnent avant de se calmer", [m >= 60 ? "Les fronts sonnent avant de se calmer" : "Propre : les fronts sont nets", "Oscillation permanente", "Aucune sortie"], "On vise plus de 45° de marge ; en dessous, la réponse sonne.");
    } },
    { id: "or-vos", palier: 1, make: ({ pick }) => {
      const vos = pick([1, 2, 3, 5]), g = pick([10, 50, 100, 200]);
      return avec({ t: "aop", m: "noninv", ve: "0 V", r1: "R1", rf: "Rf", vs: "erreur ?" }, numq(`Tension de décalage de ${vos} mV, gain en continu de ${g}. Erreur en sortie ?`, "mV", vos * g, `Erreur = décalage × gain continu = ${vos} mV × ${g} = ${vos * g} mV.`));
    } },
    { id: "or-ib", palier: 2, make: ({ pick }) => {
      const ib = pick([50, 80, 200]), r = pick([100, 470, 1000]);
      return numq(`Courant d'entrée de ${ib} nA, qui traverse une résistance de ${r} kΩ. Tension d'erreur ?`, "mV", (ib * r) / 1000, `Erreur = courant d'entrée × résistance = ${ib} nA × ${r} kΩ = ${fr((ib * r) / 1000)} mV.`);
    } },
    { id: "om-derive", palier: 3, make: (c) => avec({ t: "aop", m: "integ", ve: "0 V", r1: "R", rf: "C", vs: "?" }, choice(c, "Un intégrateur sans résistance en parallèle sur C, entrée à 0 V. Au bout d'une minute, la sortie…", "Est en butée", ["Reste à 0 V", "Oscille à 50 Hz", "Vaut 3 mV"], "La petite tension de décalage est intégrée sans fin : la sortie dérive jusqu'à la butée.")) },
  ],
};
