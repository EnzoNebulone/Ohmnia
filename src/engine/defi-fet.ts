/**
 * Défis du niveau 3 · La radio nomade : un défi par module de la radio sur batterie, plus le défi éclair.
 * Mêmes règles que les autres défis : trois paliers, plusieurs modèles par famille.
 */
import { avec, choice, fr, numq, type DefiDef, type Tpl } from "./defi";
import { formatOhms as om } from "./e12";

export type FetKind = "f-mos" | "f-antenne" | "f-jfet" | "f-lin" | "f-select" | "f-com" | "f-general" | "f-veille" | "f-puiss" | "f-soa";

const TOUS: FetKind[] = ["f-mos", "f-antenne", "f-jfet", "f-lin", "f-select", "f-com", "f-general", "f-veille", "f-puiss", "f-soa"];

export const DEFIS_FET: DefiDef[] = [
  { id: "f-mos", level: 3, title: "Le FET en chiffres", pitch: "Module 1 de la radio nomade : seuil, courant au carré du dépassement, région ohmique ou saturation, JFET ou MOSFET.", kinds: ["f-mos"], mode: "serie" },
  { id: "f-antenne", level: 3, title: "L'antenne active", pitch: "Module 2 : suiveur JFET derrière le fouet, tension de source, gain proche de 1, résistances d'entrée et de sortie.", kinds: ["f-antenne"], mode: "serie" },
  { id: "f-jfet", level: 3, title: "Le voyant de station", pitch: "Module 3 : IDSS, pincement, autopolarisation, une LED à courant réglé avec deux composants.", kinds: ["f-jfet"], mode: "serie" },
  { id: "f-lin", level: 3, title: "Le préampli d'antenne", pitch: "Module 4 : pente gm, gain gm × RD, point de repos du drain, FET contre bipolaire.", kinds: ["f-lin"], mode: "serie" },
  { id: "f-select", level: 3, title: "Le sélecteur de source", pitch: "Module 5 : interrupteur analogique, résistance RDS du canal, JFET en résistance réglable.", kinds: ["f-select"], mode: "serie" },
  { id: "f-com", level: 3, title: "L'éclairage du cadran", pitch: "Module 6 : MOSFET côté bas, résistance de rappel de grille, MLI et tension moyenne.", kinds: ["f-com"], mode: "serie" },
  { id: "f-general", level: 3, title: "L'interrupteur général", pitch: "Module 7 : MOSFET P côté haut, rappel de grille, protection contre la pile inversée.", kinds: ["f-general"], mode: "serie" },
  { id: "f-veille", level: 3, title: "Marche et veille", pitch: "Module 8 : portes CMOS, consommation au repos, autonomie de la batterie, entrées jamais en l'air.", kinds: ["f-veille"], mode: "serie" },
  { id: "f-puiss", level: 3, title: "L'accord motorisé", pitch: "Module 9 : RDS, temps de commutation, pertes, pont en H : choisir et commander.", kinds: ["f-puiss"], mode: "serie" },
  { id: "f-soa", level: 3, title: "Le chargeur", pitch: "Module 10 : MOSFET à moitié ouvert, courant réglé, puissance dissipée, radiateur et zone de sécurité.", kinds: ["f-soa"], mode: "serie" },
  { id: "f-eclair", level: 3, title: "La radio nomade éclair", pitch: "Tous les modules de la radio nomade mélangés, 60 secondes chrono. C'est le défi qui compte pour la certification du niveau 3.", kinds: TOUS, mode: "chrono" },
];

export const T_FET: Record<FetKind, Tpl[]> = {
  "f-mos": [
    { id: "fm-sat", palier: 1, make: ({ pick }) => {
      const k = pick([0.1, 0.2, 0.5]), vth = pick([1.5, 2, 2.5]), ov = pick([1, 2, 3]);
      return avec({ t: "etage", q3: "nmos", vcc: "12 V", haut: ["r", "charge"], entree: `${fr(vth + ov)} V`, q: "ID ?" }, numq(`MOSFET N en saturation : ID = K × (VGS − Vth)², K = ${fr(k)} A/V², Vth = ${fr(vth)} V, VGS = ${fr(vth + ov)} V. Courant ?`, "mA", k * ov * ov * 1000, `ID = ${fr(k)} × ${ov}² = ${fr(k * ov * ov * 1000)} mA.`));
    } },
    { id: "fm-bloque", palier: 1, make: (c) => {
      const vth = c.pick([1.5, 2, 3]), vgs = c.pick([0, 1, 1.2]);
      return avec({ t: "etage", q3: "nmos", vcc: "12 V", haut: ["lampe", "lampe"], entree: `${fr(vgs)} V` }, choice(c, `MOSFET N, Vth = ${fr(vth)} V, VGS = ${fr(vgs)} V. Il est…`, "Bloqué", ["Passant en région ohmique", "En saturation", "Détruit"], `VGS < Vth : pas de canal, ID ≈ 0.`));
    } },
    { id: "fm-ratio", palier: 1, make: ({ pick }) => {
      const m = pick([2, 3]);
      return numq(`En saturation, on multiplie par ${m} le dépassement VGS − Vth. Le courant est multiplié par…`, "", m * m, `Le courant suit le carré du dépassement : ${m}² = ${m * m}.`);
    } },
    { id: "fm-region", palier: 2, make: (c) => {
      const vth = 2, vgs = c.pick([3, 4, 5]), vds = c.pick([0.2, 0.5, 6, 10]);
      const ohm = vds < vgs - vth;
      return avec({ t: "etage", q3: "nmos", vcc: "12 V", haut: ["r", "charge"], entree: `${vgs} V`, sortie: "haut", vs: `VDS = ${fr(vds)} V` }, choice(c, `MOSFET N, Vth = 2 V, VGS = ${vgs} V, VDS = ${fr(vds)} V. Région ?`, ohm ? "Ohmique" : "Saturation", ["Ohmique", "Saturation", "Bloqué"], `Limite : VDS = VGS − Vth = ${vgs - vth} V. Ici VDS ${ohm ? "<" : ">"} ${vgs - vth} V.`));
    } },
    { id: "fm-vgs", palier: 2, make: ({ pick }) => {
      const k = pick([0.25, 0.5]), vth = pick([1.5, 2]), id = pick([0.25, 0.5, 1]);
      const vgs = vth + Math.sqrt(id / k);
      return numq(`MOSFET N, K = ${fr(k)} A/V², Vth = ${fr(vth)} V. Quel VGS pour ID = ${fr(id * 1000)} mA en saturation ?`, "V", vgs, `VGS = Vth + √(ID / K) = ${fr(vth)} + √${fr(id / k)} = ${fr(vgs)} V.`);
    } },
    { id: "fm-rds", palier: 3, make: ({ pick }) => {
      const k = pick([0.25, 0.5, 1]), ov = pick([2, 3, 5]);
      const r = 1 / (2 * k * ov);
      return numq(`Région ohmique, petits VDS : RDS ≈ 1 / (2 × K × (VGS − Vth)). K = ${fr(k)} A/V², VGS − Vth = ${ov} V. RDS ?`, "Ω", r, `RDS = 1 / (2 × ${fr(k)} × ${ov}) = ${fr(r, 3)} Ω.`);
    } },
    { id: "fm-jfet-vs-mos", palier: 3, make: (c) => choice(c, "Un transistor conduit avec la grille reliée à la source, et se bloque quand la grille devient négative. C'est…", "Un JFET canal N", ["Un MOSFET N à enrichissement", "Un MOSFET P", "Un NPN"], "À VGS = 0 le JFET conduit IDSS ; il se pince pour VGS négatif.") },
  ],
  "f-jfet": [
    { id: "fj-idss", palier: 1, make: (c) => avec({ t: "etage", q3: "njfet", vcc: "10 V", masse: true, q: "ID ?" }, choice(c, "JFET N, grille reliée à la source, VDS = 10 V. Le courant vaut…", "IDSS", ["Zéro", "Vp / RD", "Le courant de grille"], "VGS = 0 : c'est la définition de IDSS.")) },
    { id: "fj-auto", palier: 1, make: ({ pick }) => {
      const id = pick([1, 2, 3]), rs = pick([220, 330, 470, 680]);
      return avec({ t: "etage", q3: "njfet", vcc: "12 V", haut: ["led", "voyant"], masse: true, bas: `${rs} Ω`, q: "VGS ?" }, numq(`JFET autopolarisé : ID = ${id} mA, RS = ${om(rs)}. Tension VGS ?`, "V", (id * rs) / 1000, `VGS = −ID × RS = −${fr(id * rs / 1000)} V (on répond en valeur absolue).`));
    } },
    { id: "fj-loi", palier: 2, make: ({ pick }) => {
      const idss = pick([4, 6, 8, 10]), vp = pick([-2, -3, -4]), frac = pick([0.25, 0.5, 0.75]);
      const id = idss * (1 - frac) ** 2;
      return numq(`JFET N : IDSS = ${idss} mA, Vp = ${vp} V. ID à VGS = ${fr(vp * frac)} V ?`, "mA", id, `ID = IDSS × (1 − VGS / Vp)² = ${idss} × ${fr(1 - frac)}² = ${fr(id)} mA.`);
    } },
    { id: "fj-rs", palier: 2, make: ({ pick }) => {
      const idss = pick([5, 8, 10]), vp = pick([-2, -3]), id = pick([1, 2]);
      const vgs = vp * (1 - Math.sqrt(id / idss));
      const rs = (-vgs / id) * 1000;
      return avec({ t: "etage", q3: "njfet", vcc: "12 V", haut: ["led", `${id} mA`], masse: true, bas: "RS ?" }, numq(`JFET IDSS = ${idss} mA, Vp = ${vp} V. On veut ${id} mA. Résistance de source ?`, "Ω", rs, `VGS = Vp × (1 − √(ID/IDSS)) = ${fr(vgs)} V ; RS = |VGS| / ID = ${fr(rs)} Ω.`));
    } },
    { id: "fj-vdsmin", palier: 2, make: ({ pick }) => {
      const vdd = pick([9, 12, 15]), vled = pick([1.8, 2, 3]), vp = pick([1.5, 2, 3]);
      return numq(`Source de courant JFET (|Vp| = ${fr(vp)} V) qui alimente une LED de ${fr(vled)} V. Il faut garder VDS > |Vp|. Tension d'alimentation minimale ?`, "V", vled + vp, `Vmin ≈ VLED + |Vp| = ${fr(vled + vp)} V (sans compter RS). Avec ${vdd} V, il y a de la marge.`);
    } },
    { id: "fj-stable", palier: 3, make: (c) => avec({ t: "etage", q3: "njfet", vcc: "12 puis 18 V", haut: ["led", "voyant"], masse: true, bas: "RS" }, choice(c, "Source de courant JFET + LED : on passe l'alimentation de 12 à 18 V. Le courant de la LED…", "Reste presque le même", ["Augmente de 50 %", "Double", "S'annule"], "En saturation, ID ne dépend presque plus de VDS : c'est une source de courant.")) },
    { id: "fj-fuite", palier: 3, make: ({ pick }) => {
      const i0 = pick([1, 2, 5]), dt = pick([20, 30, 40]);
      return numq(`Fuite de grille d'un JFET : ${i0} pA à 25 °C, doublement tous les 10 °C. Fuite à ${25 + dt} °C ?`, "pA", i0 * 2 ** (dt / 10), `${dt / 10} doublements : ${i0} × ${2 ** (dt / 10)} = ${i0 * 2 ** (dt / 10)} pA.`);
    } },
  ],
  "f-lin": [
    { id: "fl-vs", palier: 1, make: ({ pick }) => {
      const vg = pick([5, 6, 8, 10]), vgs = pick([1.8, 2.2, 2.5, 3]);
      return avec({ t: "etage", q3: "nmos", vcc: "12 V", entree: `${vg} V`, bas: "RS", sortie: "bas", vs: "VS ?" }, numq(`Suiveur de source : VG = ${vg} V, VGS = ${fr(vgs)} V. Tension de source ?`, "V", vg - vgs, `VS = VG − VGS = ${fr(vg - vgs)} V.`));
    } },
    { id: "fl-gm", palier: 1, make: ({ pick }) => {
      const id = pick([1, 2, 5]), ov = pick([0.5, 1, 2]);
      return numq(`FET : ID = ${id} mA, VGS − Vth = ${fr(ov)} V. Pente gm, en mA/V ?`, "mA/V", (2 * id) / ov, `gm = 2 ID / (VGS − Vth) = ${fr(2 * id / ov)} mA/V.`);
    } },
    { id: "fl-gain", palier: 2, make: ({ pick }) => {
      const gm = pick([2, 3, 5]), rd = pick([2200, 3300, 4700]);
      return avec({ t: "etage", q3: "njfet", vcc: "12 V", haut: ["r", om(rd)], pont: ["", "1 MΩ"], entree: "signal", sortie: "haut", q: "gain ?" }, numq(`Source commune, RS découplée : gm = ${gm} mA/V, RD = ${om(rd)}. Gain (valeur absolue) ?`, "", (gm * rd) / 1000, `|G| = gm × RD = ${fr(gm * rd / 1000)}.`));
    } },
    { id: "fl-gain-rs", palier: 2, make: ({ pick }) => {
      const gm = pick([2, 4]), rd = pick([4700, 10000]), rs = pick([470, 1000]);
      const g = rd / (rs + 1000 / gm);
      return avec({ t: "etage", q3: "njfet", vcc: "12 V", haut: ["r", om(rd)], pont: ["", "1 MΩ"], entree: "signal", bas: om(rs), sortie: "haut", q: "gain ?" }, numq(`Source commune, RS non découplée : gm = ${gm} mA/V, RD = ${om(rd)}, RS = ${om(rs)}. Gain (valeur absolue) ?`, "", g, `|G| = RD / (RS + 1/gm) = ${rd} / (${rs} + ${fr(1000 / gm)}) = ${fr(g)}.`));
    } },
    { id: "fl-vd", palier: 2, make: ({ pick }) => {
      const vdd = pick([12, 15, 18]), id = pick([1, 2]), rd = pick([2200, 3300]);
      return avec({ t: "etage", q3: "njfet", vcc: `${vdd} V`, haut: ["r", om(rd)], pont: ["", "1 MΩ"], bas: "RS", sortie: "haut", vs: "VD ?" }, numq(`Ampli à JFET : VDD = ${vdd} V, ID = ${id} mA, RD = ${om(rd)}. Tension de drain au repos ?`, "V", vdd - (id * rd) / 1000, `VD = VDD − ID × RD = ${vdd} − ${fr(id * rd / 1000)} = ${fr(vdd - id * rd / 1000)} V.`));
    } },
    { id: "fl-cmp", palier: 3, make: (c) => choice(c, "À 1 mA, qui a la plus grande pente gm ?", "Le bipolaire (≈ 40 mA/V)", ["Le JFET (≈ 40 mA/V)", "Le MOSFET (≈ 400 mA/V)", "Ils sont égaux"], "Pente du bipolaire = 40 × IC ; un FET à 1 mA reste autour de quelques mA/V.") },
    { id: "fl-apparie", palier: 3, make: (c) => choice(c, "Suiveur JFET dont la résistance de source est remplacée par un JFET apparié, grille à sa source. VS vaut…", "VG", ["VG − 0,6 V", "VG + Vp", "0 V"], "Même courant dans les deux, donc même VGS = 0.") },
  ],
  "f-com": [
    { id: "fc-mli", palier: 1, make: ({ pick }) => {
      const v = pick([5, 12, 24]), d = pick([20, 25, 50, 75]);
      return numq(`MLI sous ${v} V, rapport cyclique ${d} %. Tension moyenne ?`, "V", (v * d) / 100, `${d} % × ${v} = ${fr(v * d / 100)} V.`);
    } },
    { id: "fc-pull", palier: 1, make: (c) => avec({ t: "etage", q3: "nmos", vcc: "12 V", haut: ["lampe", "cadran"], pont: ["", "100 kΩ"], entree: "commande", rb: " " }, choice(c, "À quoi sert la résistance de 100 kΩ entre grille et source d'un MOSFET de commande ?", "À le garder bloqué quand la commande est en l'air", ["À limiter le courant de la charge", "À le rendre plus rapide", "À protéger la LED"], "Une grille en l'air garde n'importe quelle charge : le MOSFET peut rester allumé.")) },
    { id: "fc-dc", palier: 2, make: ({ pick }) => {
      const v = pick([12, 24]), want = pick([3, 6, 9]);
      return numq(`Moteur ${v} V : quel rapport cyclique (en %) pour une tension moyenne de ${want} V ?`, "%", (want / v) * 100, `${want} / ${v} = ${fr(want / v * 100)} %.`);
    } },
    { id: "fc-logic", palier: 2, make: (c) => choice(c, "La fiche de ce MOSFET ne donne sa RDS que pour VGS = 10 V. La façade le commande en 5 V. Risque ?", "Il s'ouvre mal, sa RDS reste forte et il chauffe", ["Aucun", "La grille consomme trop", "Il s'inverse"], "Dépasser le seuil ne suffit pas : il faut un MOSFET « niveau logique », dont la fiche donne la RDS à 4,5 V.") },
    { id: "fc-flot", palier: 3, make: (c) => avec({ t: "etage", q3: "nmos", vcc: "9 V", haut: ["led", "LED"], entree: "en l'air" }, choice(c, "Une LED commandée par un MOSFET reste allumée après avoir touché le fil de grille débranché. Cause ?", "La grille en l'air garde sa charge", ["Le MOSFET est grillé", "La LED est montée à l'envers", "La pile est trop forte"], "Sans résistance de rappel, rien ne décharge le petit condensateur de la grille.")) },
    { id: "fc-lampe", palier: 1, make: ({ pick }) => {
      const v = pick([6, 9, 12]), p = pick([1, 2, 3]);
      return avec({ t: "etage", q3: "nmos", vcc: `${v} V`, haut: ["lampe", `${p} W`], entree: "5 V", q: "ID ?" }, numq(`Lampe du cadran : ${v} V · ${p} W, commandée par un MOSFET côté bas. Courant dans le drain, en mA ?`, "mA", (p / v) * 1000, `I = P / U = ${p} / ${v} = ${fr(p / v * 1000)} mA.`));
    } },
    { id: "fc-moy", palier: 2, make: ({ pick }) => {
      const p = pick([1, 2, 3]), d = pick([20, 30, 40, 60]);
      return numq(`Lampe de cadran de ${p} W hachée en MLI à ${d} %. Puissance moyenne, en W ?`, "W", (p * d) / 100, `À pleine tension pendant ${d} % du temps : ${p} × ${d / 100} = ${fr(p * d / 100)} W.`);
    } },
    { id: "fc-freq", palier: 3, make: (c) => choice(c, "Pourquoi hacher l'éclairage du cadran à plusieurs centaines de hertz plutôt qu'à 20 Hz ?", "Pour que l'œil ne voie pas de scintillement", ["Pour que le MOSFET chauffe moins", "Pour augmenter la luminosité", "Pour économiser la grille"], "À 20 Hz, la lampe clignote visiblement ; au-delà de 200 Hz environ, l'œil ne voit plus que la moyenne.") },
  ],
  "f-antenne": [
    { id: "fa-vs", palier: 1, make: ({ pick }) => {
      const vgs = pick([0.6, 0.8, 1.1]), id = pick([0.5, 1, 1.5]);
      return avec({ t: "etage", q3: "njfet", vcc: "12 V", masse: true, bas: "RS", sortie: "bas", vs: "VS ?" }, numq(`Antenne active : suiveur JFET, grille tenue à 0 V, RS vers la masse. Il conduit ${fr(id)} mA avec VGS = −${fr(vgs)} V. Tension de la source ?`, "V", vgs, `VS = VG − VGS = 0 − (−${fr(vgs)}) = ${fr(vgs)} V : la source se place au-dessus de la grille.`));
    } },
    { id: "fa-pourquoi", palier: 1, make: (c) => choice(c, "Pourquoi placer un suiveur JFET juste derrière le fouet de l'antenne ?", "Son entrée ne charge presque pas l'antenne", ["Il multiplie le signal par 10", "Il redresse le signal", "Il fixe la fréquence de réception"], "Le fouet est une source très faible et très capacitive : la grille du JFET ne lui demande rien, la source fournit le courant au câble.") },
    { id: "fa-gain", palier: 1, make: (c) => choice(c, "Gain en tension d'un suiveur de source ?", "Un peu moins de 1", ["Exactement 10", "−gm × RD", "Zéro"], "La source recopie la grille, moins une petite perte : G = gm RS / (1 + gm RS).") },
    { id: "fa-zout", palier: 2, make: ({ pick }) => {
      const gm = pick([2, 4, 5, 8]);
      return numq(`Suiveur JFET avec gm = ${gm} mA/V. Résistance de sortie (≈ 1 / gm), en Ω ?`, "Ω", 1000 / gm, `Rsortie ≈ 1 / gm = 1 / ${gm} mA/V = ${fr(1000 / gm)} Ω.`);
    } },
    { id: "fa-g", palier: 2, make: ({ pick }) => {
      const gm = pick([2, 4, 5]), rs = pick([1000, 2200, 4700]);
      const x = (gm * rs) / 1000;
      return numq(`Suiveur JFET : gm = ${gm} mA/V, RS = ${om(rs)}. Gain = gm × RS / (1 + gm × RS) ?`, "", x / (1 + x), `gm × RS = ${fr(x)} ; G = ${fr(x)} / ${fr(1 + x)} = ${fr(x / (1 + x), 3)}.`);
    } },
    { id: "fa-rin", palier: 3, make: ({ pick }) => {
      const r1 = pick([1, 2.2, 4.7]), r2 = pick([1, 2.2]);
      const rin = (r1 * r2) / (r1 + r2) * 1000;
      return avec({ t: "etage", q3: "njfet", vcc: "12 V", pont: [`${fr(r1)} MΩ`, `${fr(r2)} MΩ`], entree: "fouet", bas: "RS", sortie: "bas", vs: "sortie" }, numq(`La grille de l'antenne active est tenue par un pont de ${fr(r1)} MΩ et ${fr(r2)} MΩ. Résistance d'entrée vue par le fouet, en kΩ ?`, "kΩ", rin, `Les deux résistances sont en parallèle pour le signal : ${fr(r1)} × ${fr(r2)} / ${fr(r1 + r2)} = ${fr(rin)} kΩ.`));
    } },
    { id: "fa-fc", palier: 3, make: ({ pick }) => {
      const r = pick([1, 2.2]), cn = pick([10, 22, 47]);
      const f = 1 / (2 * Math.PI * r * 1e6 * cn * 1e-9);
      return avec({ t: "cellule", src: "ac", serie: ["c", `${cn} nF`], shunt: ["r", `${fr(r)} MΩ`], vs: "grille" }, numq(`Condensateur de liaison de ${cn} nF devant une grille tenue par ${fr(r)} MΩ. Fréquence de coupure basse, en Hz ?`, "Hz", f, `fc = 1 / (6,28 × R × C) = 1 / (6,28 × ${fr(r)} MΩ × ${cn} nF) ≈ ${fr(f, 1)} Hz : toutes les stations passent.`));
    } },
  ],
  "f-select": [
    { id: "fx-ron", palier: 1, make: ({ pick }) => {
      const ron = pick([20, 50, 100]), rl = pick([4700, 10000, 47000]);
      return avec({ t: "diviseur", u: "signal", r1: `RDS ${ron} Ω`, r2: om(rl), vs: "part ?" }, numq(`Interrupteur analogique à MOSFET : RDS = ${ron} Ω, le module derrière fait ${om(rl)}. Part du signal qui arrive, en % ?`, "%", (rl / (rl + ron)) * 100, `Diviseur : ${rl} / (${rl} + ${ron}) = ${fr(rl / (rl + ron) * 100)} %.`));
    } },
    { id: "fx-grille", palier: 1, make: ({ pick }) => {
      const vs = pick([1, 1.5, 2]), vth = pick([1.5, 2, 2.5]);
      return numq(`Sélecteur à MOSFET N, Vth = ${fr(vth)} V. Le signal monte jusqu'à +${fr(vs)} V. Tension de grille minimale pour qu'il passe encore à son sommet ?`, "V", vs + vth, `La grille doit dépasser la source d'au moins Vth : ${fr(vs)} + ${fr(vth)} = ${fr(vs + vth)} V (on prend de la marge en pratique).`);
    } },
    { id: "fx-repos", palier: 1, make: (c) => choice(c, "Sélecteur de source : pourquoi tirer la grille du MOSFET vers le bas au repos ?", "Pour bloquer le canal et couper cette source", ["Pour laisser passer le signal", "Pour charger la batterie", "Pour réduire RDS"], "Grille basse : pas de canal, la source non choisie est coupée.") },
    { id: "fx-vcr", palier: 2, make: ({ pick }) => {
      const r0 = pick([150, 200, 300]), vp = pick([-2, -3]), f = pick([0.25, 0.5]);
      const vgs = vp * f;
      return avec({ t: "diviseur", u: "signal", r1: "10 kΩ", r2: "RDS ?" }, numq(`JFET en résistance réglable, petits signaux : RDS = RDS0 / (1 − VGS / Vp), RDS0 = ${r0} Ω, Vp = ${vp} V, VGS = ${fr(vgs)} V. R ?`, "Ω", r0 / (1 - f), `R = ${r0} / (1 − ${fr(f)}) = ${fr(r0 / (1 - f))} Ω : plus la grille est négative, plus le canal résiste.`));
    } },
    { id: "fx-att", palier: 2, make: ({ pick }) => {
      const r = pick([4700, 10000]), rf = pick([300, 600, 1000]);
      return avec({ t: "diviseur", u: "signal", r1: om(r), r2: `JFET ${om(rf)}`, vs: "part ?" }, numq(`Atténuateur : ${om(r)} en série, puis un FET de ${rf} Ω vers la masse. Part du signal en sortie, en % ?`, "%", (rf / (r + rf)) * 100, `${rf} / (${r} + ${rf}) = ${fr(rf / (r + rf) * 100)} %.`));
    } },
    { id: "fx-deux", palier: 3, make: (c) => choice(c, "Sélecteur à deux MOSFET : par erreur, les deux grilles sont hautes en même temps. Conséquence ?", "Les deux sources se retrouvent reliées entre elles", ["Le signal double", "Rien, l'un des deux gagne", "Les MOSFET se bloquent"], "Les deux canaux conduisent : l'antenne et l'entrée auxiliaire se mélangent et se chargent l'une l'autre.") },
    { id: "fx-vds", palier: 3, make: (c) => choice(c, "Pourquoi un JFET en résistance réglable doit-il garder un VDS de quelques centaines de mV au plus ?", "Au-delà, il quitte la région ohmique et déforme le signal", ["Sinon sa grille consomme", "Sinon il chauffe à blanc", "Sinon il s'inverse"], "La résistance du canal n'est à peu près constante que pour de petits VDS.") },
  ],
  "f-general": [
    { id: "fg-chute", palier: 1, make: ({ pick }) => {
      const r = pick([20, 40, 80]), i = pick([0.25, 0.5, 1]);
      return avec({ t: "cotehaut", u: "+12 V", charge: "radio", rappel: "100 kΩ", ferme: true, q: "chute ?" }, numq(`Interrupteur général : MOSFET P, RDS = ${r} mΩ, la radio tire ${fr(i)} A. Chute de tension, en mV ?`, "mV", r * i, `U = R × I = ${r} mΩ × ${fr(i)} A = ${fr(r * i)} mV.`));
    } },
    { id: "fg-diode", palier: 1, make: ({ pick }) => {
      const v = pick([6, 9, 12]);
      return numq(`Une diode série de 0,7 V protège une batterie de ${v} V contre l'inversion. Part de la tension perdue, en % ?`, "%", (0.7 / v) * 100, `0,7 / ${v} = ${fr(0.7 / v * 100)} % : un MOSFET P ne perdrait que quelques millivolts.`);
    } },
    { id: "fg-repos", palier: 1, make: (c) => avec({ t: "cotehaut", u: "+12 V", charge: "radio", rappel: "100 kΩ" }, choice(c, "Côté haut, MOSFET P source au +, grille rappelée au + par 100 kΩ. Commande débranchée, il est…", "Bloqué", ["Passant", "En saturation", "Détruit"], "Grille au potentiel de la source : VGS = 0, pas de canal.")) },
    { id: "fg-pull", palier: 2, make: ({ pick }) => {
      const v = pick([9, 12, 15]), r = pick([47, 100, 220]);
      return avec({ t: "cotehaut", u: `+${v} V`, charge: "radio", rappel: `${r} kΩ`, ferme: true, q: "I ?" }, numq(`Radio allumée : un petit MOSFET N tire à la masse la grille du MOSFET P, rappelée au + (${v} V) par ${r} kΩ. Courant perdu dans le rappel, en mA ?`, "mA", v / r, `I = ${v} / ${r} kΩ = ${fr(v / r, 3)} mA.`));
    } },
    { id: "fg-vgs", palier: 2, make: ({ pick }) => {
      const v = pick([12, 18, 24]), r1 = pick([47, 100]), r2 = pick([47, 100]);
      const vgs = (v * r1) / (r1 + r2);
      return numq(`MOSFET P côté haut sur ${v} V : ${r1} kΩ entre source et grille, ${r2} kΩ de la grille au MOSFET N de commande (passant). |VGS| ?`, "V", vgs, `Pont : ${v} × ${r1} / (${r1} + ${r2}) = ${fr(vgs)} V.`);
    } },
    { id: "fg-sens", palier: 3, make: (c) => choice(c, "Protection contre la pile inversée par MOSFET P : pourquoi le drain va-t-il côté pile ?", "Pour que sa diode interne bloque quand la pile est à l'envers", ["Pour réduire RDS", "Pour que la grille reste froide", "Ça n'a aucune importance"], "Monté ainsi, la diode interne conduit d'abord dans le bon sens, puis le canal la court-circuite ; pile inversée, tout est bloqué.") },
    { id: "fg-vgsmax", palier: 3, make: (c) => choice(c, "Batterie de 24 V, MOSFET P dont la grille est tirée à 0 V. Son VGS maximal est ±20 V. Que faut-il ajouter ?", "Une zener ou un pont qui limite VGS", ["Rien, 24 V passent", "Une diode en série dans le drain", "Un condensateur de 1 F"], "−24 V sur la grille claquerait l'oxyde : on limite VGS à 10 ou 12 V.") },
  ],
  "f-veille": [
    { id: "fv-cmos", palier: 1, make: (c) => {
      const hi = c.pick([true, false]);
      return avec({ t: "cmos", u: "5 V", entree: hi ? "haute" : "basse" }, choice(c, `Inverseur logique CMOS, entrée ${hi ? "haute" : "basse"}. Sortie ?`, hi ? "Basse" : "Haute", ["Haute", "Basse", "Flottante"], hi ? "Le N conduit, le P est bloqué." : "Le P conduit, le N est bloqué."));
    } },
    { id: "fv-repos", palier: 1, make: (c) => avec({ t: "cmos", u: "5 V", entree: "haute ou basse", sortie: "sortie" }, choice(c, "Porte CMOS au repos, entrée franchement haute ou basse. Courant d'alimentation ?", "Presque nul, quelques fuites", ["Quelques milliampères", "Le courant de la LED", "IDSS"], "Un seul des deux MOSFET conduit à la fois : aucun chemin du + vers la masse.")) },
    { id: "fv-nand", palier: 1, make: (c) => {
      const a = c.pick([true, false]), b = c.pick([true, false]);
      const out = !(a && b);
      return choice(c, `Porte NON-ET CMOS, entrées ${a ? "haute" : "basse"} et ${b ? "haute" : "basse"}. Sortie ?`, out ? "Haute" : "Basse", ["Haute", "Basse", "Flottante"], out ? "Une entrée basse suffit : un des MOSFET P en parallèle conduit." : "Les deux N en série conduisent, les deux P sont bloqués.");
    } },
    { id: "fv-pcmos", palier: 2, make: ({ pick }) => {
      const c = pick([10, 20, 50]), v = pick([3.3, 5]), f = pick([1, 10, 100]);
      const p = c * 1e-12 * v * v * f * 1e6;
      return numq(`Porte CMOS : charge de ${c} pF sous ${fr(v)} V, commutée à ${f} MHz. Puissance (P = C V² f) en mW ?`, "mW", p * 1000, `P = ${c} pF × ${fr(v * v)} × ${f} MHz = ${fr(p * 1000)} mW.`);
    } },
    { id: "fv-auto", palier: 2, make: ({ pick }) => {
      const ua = pick([20, 50, 100, 200]);
      const j = 2000 / (ua / 1000) / 24;
      return numq(`En veille, la radio nomade ne tire que ${ua} µA sur sa batterie de 2 000 mAh. Autonomie en veille, en jours ?`, "j", j, `2 000 mAh / ${fr(ua / 1000, 3)} mA = ${fr(2000 / (ua / 1000), 0)} h, soit ${fr(j, 0)} jours.`);
    } },
    { id: "fv-air", palier: 3, make: (c) => avec({ t: "cmos", u: "5 V", entree: "en l'air", sortie: "sortie" }, choice(c, "Une entrée CMOS est laissée en l'air. Risque ?", "Elle flotte à mi-tension, les deux MOSFET conduisent et la porte consomme", ["Aucun, elle reste basse", "La porte grille aussitôt", "Elle devient une sortie"], "À mi-tension, P et N sont tous deux à moitié passants : courant permanent et sortie indécise.")) },
    { id: "fv-hyst", palier: 3, make: (c) => choice(c, "Pourquoi lire le bouton de veille avec une porte à hystérésis ?", "Pour qu'un signal lent ou bruité ne la fasse pas battre", ["Pour inverser le signal", "Pour consommer plus", "Pour remplacer la résistance de rappel"], "Deux seuils distincts : la sortie bascule une seule fois, même si l'entrée hésite.") },
  ],
  "f-puiss": [
    { id: "fp-p", palier: 1, make: ({ pick }) => {
      const i = pick([2, 3, 5, 10]), r = pick([10, 25, 50]);
      return avec({ t: "etage", q3: "nmos", vcc: "12 V", haut: ["r", "moteur"], entree: "10 V", q: "P ?" }, numq(`MOSFET passant : ${i} A, RDS = ${r} mΩ. Puissance perdue ?`, "W", (i * i * r) / 1000, `P = I² × RDS = ${i * i} × ${r / 1000} = ${fr(i * i * r / 1000)} W.`));
    } },
    { id: "fp-vds", palier: 1, make: ({ pick }) => {
      const i = pick([2, 4, 8]), r = pick([20, 35, 50]);
      return avec({ t: "etage", q3: "nmos", vcc: "12 V", haut: ["r", "moteur"], entree: "10 V", sortie: "haut", vs: "VDS ?" }, numq(`MOSFET passant : ${i} A, RDS = ${r} mΩ. Tension VDS (en mV) ?`, "mV", i * r, `VDS = I × RDS = ${i} × ${r} mΩ = ${i * r} mV.`));
    } },
    { id: "fp-qg", palier: 2, make: ({ pick }) => {
      const qg = pick([20, 40, 60, 100]), ig = pick([10, 20, 100]);
      return numq(`La grille se comporte comme un condensateur de ${qg / 10} nF à charger de 10 V, avec un courant de ${ig} mA. Temps de commutation, en µs ?`, "µs", qg / ig, `t = C × U / I = ${qg / 10} nF × 10 V / ${ig} mA = ${fr(qg / ig)} µs.`);
    } },
    { id: "fp-vmax", palier: 2, make: (c) => avec({ t: "etage", q3: "nmos", vcc: "24 V", haut: ["relais", "moteur"], entree: "commande" }, choice(c, "Circuit 24 V avec moteur. Tension VDS(max) raisonnable pour le MOSFET ?", "40 à 60 V", ["24 V tout juste", "12 V", "5 V"], "Marge de 1,5 à 2 pour les surtensions inductives.")) },
    { id: "fp-h", palier: 2, make: (c) => choice(c, "Pont en H : combinaison qui court-circuite l'alimentation ?", "Haut et bas du même côté", ["Haut gauche et bas droite", "Les deux du bas", "Tout ouvert"], "Les deux MOSFET en série mettent la batterie en court-circuit : d'où le temps mort entre deux commandes.") },
    { id: "fp-sw", palier: 3, make: ({ pick }) => {
      const v = pick([12, 24]), i = pick([2, 5]), t = pick([0.1, 1]), f = pick([10, 20]);
      const p = v * i * t * 1e-6 * f * 1e3;
      return numq(`Commutation : ${v} V, ${i} A, transitions de ${fr(t)} µs, ${f} kHz. Pertes ≈ V × I × t × f (deux demi-transitions par période) en W ?`, "W", p, `P ≈ ${v} × ${i} × ${fr(t)} µs × ${f} kHz = ${fr(p)} W.`);
    } },
    { id: "fp-chaud", palier: 3, make: (c) => choice(c, "RDS augmente quand le MOSFET chauffe. Conséquence pour des MOSFET en parallèle, en commutation ?", "Le courant se répartit tout seul", ["Un seul MOSFET prend tout le courant", "Ils oscillent", "Ils se bloquent"], "Le plus chaud conduit moins : équilibrage naturel.") },
  ],
  "f-soa": [
    { id: "fs-p", palier: 1, make: ({ pick }) => {
      const vds = pick([5, 10, 15]), id = pick([0.5, 1, 2]);
      return numq(`MOSFET à moitié ouvert, qui règle un courant : VDS = ${vds} V, ID = ${fr(id)} A. Puissance ?`, "W", vds * id, `P = VDS × ID = ${fr(vds * id)} W.`);
    } },
    { id: "fs-i", palier: 1, make: ({ pick }) => {
      const vg = pick([3.3, 4, 5]), vgs = pick([2, 2.3]), rs = pick([1, 2.2, 4.7, 10]);
      return avec({ t: "etage", q3: "nmos", vcc: "18 V", haut: ["r", "batterie"], entree: `${fr(vg)} V`, bas: `${fr(rs)} Ω`, q: "I ?" }, numq(`Source de courant à MOSFET : VG = ${fr(vg)} V, VGS ≈ ${fr(vgs)} V, RS = ${fr(rs)} Ω. Courant (en mA) ?`, "mA", ((vg - vgs) / rs) * 1000, `I = (VG − VGS) / RS = ${fr(vg - vgs)} / ${fr(rs)} = ${fr((vg - vgs) / rs * 1000)} mA.`));
    } },
    { id: "fs-rs", palier: 2, make: ({ pick }) => {
      const v = pick([0.5, 1, 2]), i = pick([0.1, 0.25, 0.5]);
      return avec({ t: "etage", q3: "nmos", vcc: "18 V", haut: ["r", "batterie"], entree: "VG", bas: "RS ?", sortie: "bas", vs: `${fr(v)} V` }, numq(`Courant de charge réglé : on tient VS = ${fr(v)} V et on veut ${fr(i * 1000)} mA. RS ?`, "Ω", v / i, `RS = VS / I = ${fr(v / i)} Ω.`));
    } },
    { id: "fs-led", palier: 2, make: ({ pick }) => {
      const vdd = pick([12, 15]), vled = pick([3, 6, 9]), vs = 1, i = pick([0.2, 0.35]);
      const p = (vdd - vled - vs) * i;
      return avec({ t: "etage", q3: "nmos", vcc: `${vdd} V`, haut: ["led", `${vled} V`], entree: "VG", bas: "RS", sortie: "bas", vs: "1 V", q: "P ?" }, numq(`Source de courant pour une LED : ${vdd} V, LED de ${vled} V, VS = 1 V, ${fr(i * 1000)} mA. Puissance dans le MOSFET ?`, "W", p, `VDS = ${vdd} − ${vled} − 1 = ${vdd - vled - 1} V ; P = ${vdd - vled - 1} × ${fr(i)} = ${fr(p)} W.`));
    } },
    { id: "fs-rth", palier: 3, make: ({ pick }) => {
      const p = pick([2, 5, 10]), rth = pick([3, 5, 8]);
      return numq(`MOSFET dissipant ${p} W, résistance thermique totale jonction-air ${rth} °C/W, air à 25 °C. Température de jonction ?`, "°C", 25 + p * rth, `Tj = 25 + ${p} × ${rth} = ${25 + p * rth} °C.`);
    } },
    { id: "fs-par", palier: 3, make: (c) => choice(c, "Deux MOSFET en parallèle, à moitié ouverts pour régler un courant. Que faut-il ajouter ?", "Une résistance de source sur chacun", ["Rien, ils s'équilibrent seuls", "Une diode sur la grille", "Un condensateur de 1 µF"], "À moitié ouvert et à faible courant, le plus chaud conduit davantage : la résistance de source le freine.") },
    { id: "fs-soa", palier: 3, make: (c) => choice(c, "Un MOSFET annoncé « 50 A » grille en réglant 2 A sous 15 V. Pourquoi ?", "30 W en continu sortent de sa zone de sécurité", ["2 A dépassent sa RDS", "Sa grille a fui", "La diode interne a conduit"], "À moitié ouvert, c'est P = VDS × I et la ligne « continu » de la zone de sécurité qui comptent, pas le courant maximal.") },
  ],
};
