/**
 * Défis du niveau 3 · Transistors à effet de champ (chapitre 3 de The Art of Electronics).
 * Mêmes règles que les autres défis : trois paliers, plusieurs modèles par famille.
 */
import { choice, fr, numq, type DefiDef, type Tpl } from "./defi";
import { formatOhms as om } from "./e12";

export type FetKind = "f-mos" | "f-jfet" | "f-lin" | "f-com" | "f-puiss" | "f-soa";

export const DEFIS_FET: DefiDef[] = [
  { id: "f-mos", level: 3, title: "Loi du MOSFET", pitch: "Seuil, loi quadratique, région ohmique ou saturation : lire un MOSFET.", kinds: ["f-mos"], mode: "serie" },
  { id: "f-jfet", level: 3, title: "JFET et sources de courant", pitch: "IDSS, pincement, autopolarisation : régler un courant avec deux composants.", kinds: ["f-jfet"], mode: "serie" },
  { id: "f-lin", level: 3, title: "Suiveur et ampli à FET", pitch: "VS = VG − VGS, transconductance, gain −gm RD et polarisation.", kinds: ["f-lin"], mode: "serie" },
  { id: "f-com", level: 3, title: "Commutation", pitch: "Côté bas, côté haut, CMOS et MLI : allumer, couper, doser.", kinds: ["f-com"], mode: "serie" },
  { id: "f-puiss", level: 3, title: "MOSFET de puissance", pitch: "RDS(on), charge de grille, pertes, pont en H : choisir et commander.", kinds: ["f-puiss"], mode: "serie" },
  { id: "f-soa", level: 3, title: "Régime linéaire", pitch: "Puits de courant, puissance dissipée, radiateur et aire de sécurité.", kinds: ["f-soa"], mode: "serie" },
  { id: "f-eclair", level: 3, title: "FET éclair", pitch: "Tout le chapitre mélangé, 60 secondes chrono. C'est le défi qui compte pour la certification du niveau 3.", kinds: ["f-mos", "f-jfet", "f-lin", "f-com", "f-puiss", "f-soa"], mode: "chrono" },
];

export const T_FET: Record<FetKind, Tpl[]> = {
  "f-mos": [
    { id: "fm-sat", palier: 1, make: ({ pick }) => {
      const k = pick([0.1, 0.2, 0.5]), vth = pick([1.5, 2, 2.5]), ov = pick([1, 2, 3]);
      return numq(`MOSFET N en saturation : ID = k (VGS − Vth)², k = ${fr(k)} A/V², Vth = ${fr(vth)} V, VGS = ${fr(vth + ov)} V. Courant ?`, "mA", k * ov * ov * 1000, `ID = ${fr(k)} × ${ov}² = ${fr(k * ov * ov * 1000)} mA.`);
    } },
    { id: "fm-bloque", palier: 1, make: (c) => {
      const vth = c.pick([1.5, 2, 3]), vgs = c.pick([0, 1, 1.2]);
      return choice(c, `MOSFET N, Vth = ${fr(vth)} V, VGS = ${fr(vgs)} V. Il est…`, "Bloqué", ["Passant en région ohmique", "En saturation", "Détruit"], `VGS < Vth : pas de canal, ID ≈ 0.`);
    } },
    { id: "fm-ratio", palier: 1, make: ({ pick }) => {
      const m = pick([2, 3]);
      return numq(`En saturation, on multiplie la tension d'excès VGS − Vth par ${m}. Le courant est multiplié par…`, "", m * m, `Loi quadratique : ${m}² = ${m * m}.`);
    } },
    { id: "fm-region", palier: 2, make: (c) => {
      const vth = 2, vgs = c.pick([3, 4, 5]), vds = c.pick([0.2, 0.5, 6, 10]);
      const ohm = vds < vgs - vth;
      return choice(c, `MOSFET N, Vth = 2 V, VGS = ${vgs} V, VDS = ${fr(vds)} V. Région ?`, ohm ? "Ohmique" : "Saturation", ["Ohmique", "Saturation", "Bloqué"], `Limite : VDS = VGS − Vth = ${vgs - vth} V. Ici VDS ${ohm ? "<" : ">"} ${vgs - vth} V.`);
    } },
    { id: "fm-vgs", palier: 2, make: ({ pick }) => {
      const k = pick([0.25, 0.5]), vth = pick([1.5, 2]), id = pick([0.25, 0.5, 1]);
      const vgs = vth + Math.sqrt(id / k);
      return numq(`MOSFET N, k = ${fr(k)} A/V², Vth = ${fr(vth)} V. Quel VGS pour ID = ${fr(id * 1000)} mA en saturation ?`, "V", vgs, `VGS = Vth + √(ID / k) = ${fr(vth)} + √${fr(id / k)} = ${fr(vgs)} V.`);
    } },
    { id: "fm-rds", palier: 3, make: ({ pick }) => {
      const k = pick([0.25, 0.5, 1]), ov = pick([2, 3, 5]);
      const r = 1 / (2 * k * ov);
      return numq(`Région ohmique, petits VDS : RDS ≈ 1 / (2k (VGS − Vth)). k = ${fr(k)} A/V², VGS − Vth = ${ov} V. RDS ?`, "Ω", r, `RDS = 1 / (2 × ${fr(k)} × ${ov}) = ${fr(r, 3)} Ω.`);
    } },
    { id: "fm-jfet-vs-mos", palier: 3, make: (c) => choice(c, "Un transistor conduit avec la grille reliée à la source, et se bloque quand la grille devient négative. C'est…", "Un JFET canal N", ["Un MOSFET N à enrichissement", "Un MOSFET P", "Un NPN"], "À VGS = 0 le JFET conduit IDSS ; il se pince pour VGS négatif.") },
  ],
  "f-jfet": [
    { id: "fj-idss", palier: 1, make: (c) => choice(c, "JFET N, grille reliée à la source, VDS = 10 V. Le courant vaut…", "IDSS", ["Zéro", "VP / RD", "Le courant de grille"], "VGS = 0 : c'est la définition de IDSS.") },
    { id: "fj-auto", palier: 1, make: ({ pick }) => {
      const id = pick([1, 2, 3]), rs = pick([220, 330, 470, 680]);
      return numq(`JFET autopolarisé : ID = ${id} mA, RS = ${om(rs)}. Tension VGS ?`, "V", (id * rs) / 1000, `VGS = −ID × RS = −${fr(id * rs / 1000)} V (on répond en valeur absolue).`);
    } },
    { id: "fj-loi", palier: 2, make: ({ pick }) => {
      const idss = pick([4, 6, 8, 10]), vp = pick([-2, -3, -4]), frac = pick([0.25, 0.5, 0.75]);
      const id = idss * (1 - frac) ** 2;
      return numq(`JFET N : IDSS = ${idss} mA, VP = ${vp} V. ID à VGS = ${fr(vp * frac)} V ?`, "mA", id, `ID = IDSS (1 − VGS/VP)² = ${idss} × ${fr(1 - frac)}² = ${fr(id)} mA.`);
    } },
    { id: "fj-rs", palier: 2, make: ({ pick }) => {
      const idss = pick([5, 8, 10]), vp = pick([-2, -3]), id = pick([1, 2]);
      const vgs = vp * (1 - Math.sqrt(id / idss));
      const rs = (-vgs / id) * 1000;
      return numq(`JFET IDSS = ${idss} mA, VP = ${vp} V. On veut ${id} mA. Résistance de source ?`, "Ω", rs, `VGS = VP (1 − √(ID/IDSS)) = ${fr(vgs)} V ; RS = |VGS| / ID = ${fr(rs)} Ω.`);
    } },
    { id: "fj-vdsmin", palier: 2, make: ({ pick }) => {
      const vdd = pick([9, 12, 15]), vled = pick([1.8, 2, 3]), vp = pick([1.5, 2, 3]);
      return numq(`Source de courant JFET (|VP| = ${fr(vp)} V) qui alimente une LED de ${fr(vled)} V. Il faut garder VDS > |VP|. Tension d'alimentation minimale ?`, "V", vled + vp, `Vmin ≈ VLED + |VP| = ${fr(vled + vp)} V (sans compter RS). Avec ${vdd} V, il y a de la marge.`);
    } },
    { id: "fj-stable", palier: 3, make: (c) => choice(c, "Source de courant JFET + LED : on passe l'alimentation de 12 à 18 V. Le courant de la LED…", "Reste presque le même", ["Augmente de 50 %", "Double", "S'annule"], "En saturation, ID ne dépend presque plus de VDS : c'est une source de courant.") },
    { id: "fj-fuite", palier: 3, make: ({ pick }) => {
      const i0 = pick([1, 2, 5]), dt = pick([20, 30, 40]);
      return numq(`Fuite de grille d'un JFET : ${i0} pA à 25 °C, doublement tous les 10 °C. Fuite à ${25 + dt} °C ?`, "pA", i0 * 2 ** (dt / 10), `${dt / 10} doublements : ${i0} × ${2 ** (dt / 10)} = ${i0 * 2 ** (dt / 10)} pA.`);
    } },
  ],
  "f-lin": [
    { id: "fl-vs", palier: 1, make: ({ pick }) => {
      const vg = pick([5, 6, 8, 10]), vgs = pick([1.8, 2.2, 2.5, 3]);
      return numq(`Suiveur de source : VG = ${vg} V, VGS = ${fr(vgs)} V. Tension de source ?`, "V", vg - vgs, `VS = VG − VGS = ${fr(vg - vgs)} V.`);
    } },
    { id: "fl-gm", palier: 1, make: ({ pick }) => {
      const id = pick([1, 2, 5]), ov = pick([0.5, 1, 2]);
      return numq(`FET : ID = ${id} mA, VGS − Vth = ${fr(ov)} V. gm (en mS) ?`, "mS", (2 * id) / ov, `gm = 2 ID / (VGS − Vth) = ${fr(2 * id / ov)} mS.`);
    } },
    { id: "fl-gain", palier: 2, make: ({ pick }) => {
      const gm = pick([2, 3, 5]), rd = pick([2200, 3300, 4700]);
      return numq(`Source commune, RS découplée : gm = ${gm} mS, RD = ${om(rd)}. Gain (valeur absolue) ?`, "", (gm * rd) / 1000, `|G| = gm × RD = ${fr(gm * rd / 1000)}.`);
    } },
    { id: "fl-gain-rs", palier: 2, make: ({ pick }) => {
      const gm = pick([2, 4]), rd = pick([4700, 10000]), rs = pick([470, 1000]);
      const g = rd / (rs + 1000 / gm);
      return numq(`Source commune, RS non découplée : gm = ${gm} mS, RD = ${om(rd)}, RS = ${om(rs)}. Gain (valeur absolue) ?`, "", g, `|G| = RD / (RS + 1/gm) = ${rd} / (${rs} + ${fr(1000 / gm)}) = ${fr(g)}.`);
    } },
    { id: "fl-vd", palier: 2, make: ({ pick }) => {
      const vdd = pick([12, 15, 18]), id = pick([1, 2]), rd = pick([2200, 3300]);
      return numq(`Ampli à JFET : VDD = ${vdd} V, ID = ${id} mA, RD = ${om(rd)}. Tension de drain au repos ?`, "V", vdd - (id * rd) / 1000, `VD = VDD − ID × RD = ${vdd} − ${fr(id * rd / 1000)} = ${fr(vdd - id * rd / 1000)} V.`);
    } },
    { id: "fl-cmp", palier: 3, make: (c) => choice(c, "À 1 mA, qui a la plus grande transconductance ?", "Le bipolaire (≈ 40 mS)", ["Le JFET (≈ 40 mS)", "Le MOSFET (≈ 400 mS)", "Ils sont égaux"], "gm bipolaire = IC / 25 mV ; un FET à 1 mA reste autour de quelques mS.") },
    { id: "fl-apparie", palier: 3, make: (c) => choice(c, "Suiveur JFET dont la résistance de source est remplacée par un JFET apparié, grille à sa source. VS vaut…", "VG", ["VG − 0,6 V", "VG + VP", "0 V"], "Même courant dans les deux, donc même VGS = 0.") },
  ],
  "f-com": [
    { id: "fc-mli", palier: 1, make: ({ pick }) => {
      const v = pick([5, 12, 24]), d = pick([20, 25, 50, 75]);
      return numq(`MLI sous ${v} V, rapport cyclique ${d} %. Tension moyenne ?`, "V", (v * d) / 100, `${d} % × ${v} = ${fr(v * d / 100)} V.`);
    } },
    { id: "fc-pull", palier: 1, make: (c) => choice(c, "À quoi sert la résistance de 100 kΩ entre grille et source d'un MOSFET de commande ?", "À le garder bloqué quand la commande flotte", ["À limiter le courant de la charge", "À le rendre plus rapide", "À protéger la LED"], "Une grille en l'air garde n'importe quelle charge : le MOSFET peut rester allumé.") },
    { id: "fc-cmos", palier: 1, make: (c) => {
      const hi = c.pick([true, false]);
      return choice(c, `Inverseur CMOS, entrée ${hi ? "haute" : "basse"}. Sortie ?`, hi ? "Basse" : "Haute", ["Haute", "Basse", "Flottante"], hi ? "Le N conduit, le P est bloqué." : "Le P conduit, le N est bloqué.");
    } },
    { id: "fc-dc", palier: 2, make: ({ pick }) => {
      const v = pick([12, 24]), want = pick([3, 6, 9]);
      return numq(`Moteur ${v} V : quel rapport cyclique (en %) pour une tension moyenne de ${want} V ?`, "%", (want / v) * 100, `${want} / ${v} = ${fr(want / v * 100)} %.`);
    } },
    { id: "fc-hs", palier: 2, make: (c) => choice(c, "Côté haut, MOSFET P source au +12 V. Pour l'allumer, la grille doit être…", "Tirée vers 0 V", ["Tirée au +12 V", "Laissée en l'air", "Reliée au drain"], "VGS doit être négatif d'au moins |Vth|.") },
    { id: "fc-logic", palier: 2, make: (c) => choice(c, "MOSFET standard (RDS(on) donnée à VGS = 10 V) commandé par un microcontrôleur 3,3 V. Risque ?", "Il conduit mal et chauffe", ["Aucun", "La grille consomme trop", "Il s'inverse"], "Il faut un MOSFET « niveau logique » ou un driver.") },
    { id: "fc-pcmos", palier: 3, make: ({ pick }) => {
      const c = pick([10, 20, 50]), v = pick([3.3, 5]), f = pick([1, 10, 100]);
      const p = c * 1e-12 * v * v * f * 1e6;
      return numq(`Porte CMOS : charge de ${c} pF sous ${fr(v)} V, commutée à ${f} MHz. Puissance (P = C V² f) en mW ?`, "mW", p * 1000, `P = ${c} pF × ${fr(v * v)} × ${f} MHz = ${fr(p * 1000)} mW.`);
    } },
    { id: "fc-flot", palier: 3, make: (c) => choice(c, "Une LED commandée par un MOSFET reste allumée après avoir touché le fil de grille débranché. Cause ?", "La grille flottante garde sa charge", ["Le MOSFET est grillé", "La LED est montée à l'envers", "La pile est trop forte"], "Sans résistance de tirage, rien ne décharge la capacité de grille.") },
  ],
  "f-puiss": [
    { id: "fp-p", palier: 1, make: ({ pick }) => {
      const i = pick([2, 3, 5, 10]), r = pick([10, 25, 50]);
      return numq(`MOSFET passant : ${i} A, RDS(on) = ${r} mΩ. Puissance perdue ?`, "W", (i * i * r) / 1000, `P = I² × RDS(on) = ${i * i} × ${r / 1000} = ${fr(i * i * r / 1000)} W.`);
    } },
    { id: "fp-vds", palier: 1, make: ({ pick }) => {
      const i = pick([2, 4, 8]), r = pick([20, 35, 50]);
      return numq(`MOSFET passant : ${i} A, RDS(on) = ${r} mΩ. Tension VDS (en mV) ?`, "mV", i * r, `VDS = I × RDS(on) = ${i} × ${r} mΩ = ${i * r} mV.`);
    } },
    { id: "fp-qg", palier: 2, make: ({ pick }) => {
      const qg = pick([20, 40, 60, 100]), ig = pick([10, 20, 100]);
      return numq(`Qg = ${qg} nC, courant de grille ${ig} mA. Durée de commutation (en µs) ?`, "µs", qg / ig, `t = Qg / I = ${qg} nC / ${ig} mA = ${fr(qg / ig)} µs.`);
    } },
    { id: "fp-vmax", palier: 2, make: (c) => choice(c, "Circuit 24 V avec moteur. Tension VDS(max) raisonnable pour le MOSFET ?", "40 à 60 V", ["24 V tout juste", "12 V", "5 V"], "Marge de 1,5 à 2 pour les surtensions inductives.") },
    { id: "fp-h", palier: 2, make: (c) => choice(c, "Pont en H : combinaison qui court-circuite l'alimentation ?", "Haut et bas du même côté", ["Haut gauche et bas droite", "Les deux du bas", "Tout ouvert"], "Le shoot-through détruit les MOSFET en une fraction de seconde.") },
    { id: "fp-sw", palier: 3, make: ({ pick }) => {
      const v = pick([12, 24]), i = pick([2, 5]), t = pick([0.1, 1]), f = pick([10, 20]);
      const p = v * i * t * 1e-6 * f * 1e3;
      return numq(`Commutation : ${v} V, ${i} A, transitions de ${fr(t)} µs, ${f} kHz. Pertes ≈ V × I × t × f (deux demi-transitions par période) en W ?`, "W", p, `P ≈ ${v} × ${i} × ${fr(t)} µs × ${f} kHz = ${fr(p)} W.`);
    } },
    { id: "fp-chaud", palier: 3, make: (c) => choice(c, "RDS(on) augmente quand le MOSFET chauffe. Conséquence pour des MOSFET en parallèle, en commutation ?", "Le courant se répartit tout seul", ["Un seul MOSFET prend tout le courant", "Ils oscillent", "Ils se bloquent"], "Le plus chaud conduit moins : équilibrage naturel.") },
  ],
  "f-soa": [
    { id: "fs-p", palier: 1, make: ({ pick }) => {
      const vds = pick([5, 10, 15]), id = pick([0.5, 1, 2]);
      return numq(`MOSFET en régime linéaire : VDS = ${vds} V, ID = ${fr(id)} A. Puissance ?`, "W", vds * id, `P = VDS × ID = ${fr(vds * id)} W.`);
    } },
    { id: "fs-i", palier: 1, make: ({ pick }) => {
      const vg = pick([3.3, 4, 5]), vgs = pick([2, 2.3]), rs = pick([1, 2.2, 4.7, 10]);
      return numq(`Puits de courant : VG = ${fr(vg)} V, VGS ≈ ${fr(vgs)} V, RS = ${fr(rs)} Ω. Courant (en mA) ?`, "mA", ((vg - vgs) / rs) * 1000, `I = (VG − VGS) / RS = ${fr(vg - vgs)} / ${fr(rs)} = ${fr((vg - vgs) / rs * 1000)} mA.`);
    } },
    { id: "fs-rs", palier: 2, make: ({ pick }) => {
      const v = pick([0.5, 1, 2]), i = pick([0.1, 0.25, 0.5]);
      return numq(`Puits de courant asservi : on impose VS = ${fr(v)} V et on veut ${fr(i * 1000)} mA. RS ?`, "Ω", v / i, `RS = VS / I = ${fr(v / i)} Ω.`);
    } },
    { id: "fs-led", palier: 2, make: ({ pick }) => {
      const vdd = pick([12, 15]), vled = pick([3, 6, 9]), vs = 1, i = pick([0.2, 0.35]);
      const p = (vdd - vled - vs) * i;
      return numq(`Driver de LED : ${vdd} V, LED de ${vled} V, VS = 1 V, ${fr(i * 1000)} mA. Puissance dans le MOSFET ?`, "W", p, `VDS = ${vdd} − ${vled} − 1 = ${vdd - vled - 1} V ; P = ${vdd - vled - 1} × ${fr(i)} = ${fr(p)} W.`);
    } },
    { id: "fs-rth", palier: 3, make: ({ pick }) => {
      const p = pick([2, 5, 10]), rth = pick([3, 5, 8]);
      return numq(`MOSFET dissipant ${p} W, résistance thermique totale jonction-air ${rth} °C/W, air à 25 °C. Température de jonction ?`, "°C", 25 + p * rth, `Tj = 25 + ${p} × ${rth} = ${25 + p * rth} °C.`);
    } },
    { id: "fs-par", palier: 3, make: (c) => choice(c, "Deux MOSFET en parallèle en régime linéaire. Que faut-il ajouter ?", "Une résistance de source sur chacun", ["Rien, ils s'équilibrent seuls", "Une diode sur la grille", "Un condensateur de 1 µF"], "En linéaire à faible courant, le plus chaud conduit davantage : il faut une contre-réaction locale.") },
    { id: "fs-soa", palier: 3, make: (c) => choice(c, "Un MOSFET « 50 A » grille dans une charge électronique à 2 A sous 30 V. Pourquoi ?", "60 W en continu dépasse son aire de sécurité DC", ["2 A dépasse son RDS(on)", "Sa grille a fui", "La diode interne a conduit"], "En linéaire, c'est V × I et la SOA en continu qui comptent.") },
  ],
};
