/**
 * Défis du niveau 2 · L'ampli de la radio : un défi par module de l'ampli, plus le défi éclair.
 * Mêmes règles que les autres défis : trois paliers, plusieurs modèles par famille. VBE ≈ 0,65 V.
 */
import { avec, choice, fr, numq, type DefiDef, type Tpl } from "./defi";
import { E12, formatOhms as om } from "./e12";

export type BjtKind = "b-inter" | "b-suiveur" | "b-source" | "b-ec" | "b-em" | "b-cr" | "b-etage" | "b-diff" | "b-push" | "b-alim" | "b-panne";

const E12_DOWN = (r: number) => [...E12].reverse().find((x) => x <= r * 1.001) ?? E12[0];
const VBE = 0.65;

export const DEFIS_BJT: DefiDef[] = [
  { id: "b-em", level: 2, title: "Le transistor en chiffres", pitch: "Module 1 de l'ampli : les trois pattes, 0,65 V entre base et émetteur, IC = β × IB, et les trois états du transistor.", kinds: ["b-em"], mode: "serie" },
  { id: "b-inter", level: 2, title: "Sourdine et relais", pitch: "Module 2 : courant de collecteur, courant de base pour saturer franchement, PNP sur le fil du +, diode de roue libre du relais anti-ploc.", kinds: ["b-inter"], mode: "serie" },
  { id: "b-suiveur", level: 2, title: "Le tampon d'entrée", pitch: "Module 3 : VE = VB − 0,65 V, courant d'émetteur, ce que voit la source, ce que voit la charge, pont de base.", kinds: ["b-suiveur"], mode: "serie" },
  { id: "b-source", level: 2, title: "Sources et miroirs", pitch: "Module 4 : IC = (VB − 0,65) / RE, compliance, miroir de courant et effet Early.", kinds: ["b-source"], mode: "serie" },
  { id: "b-ec", level: 2, title: "Le préampli", pitch: "Module 5 : gain RC / RE, la petite résistance re = 25 mV / IC, collecteur au milieu de sa plage, liaison et découplage.", kinds: ["b-ec"], mode: "serie" },
  { id: "b-diff", level: 2, title: "L'entrée différentielle", pitch: "Module 6 : courant de queue partagé, gain différentiel, mode commun, décalage.", kinds: ["b-diff"], mode: "serie" },
  { id: "b-push", level: 2, title: "L'étage de sortie", pitch: "Module 7 : puissance dans 8 Ω, tension de crête, polarisation par diodes, Darlington, dissipation et radiateur.", kinds: ["b-push"], mode: "serie" },
  { id: "b-cr", level: 2, title: "Boucler l'ampli", pitch: "Module 8 : gain propre et gain bouclé, gain de boucle, diviseur de retour, ce que la boucle achète.", kinds: ["b-cr"], mode: "serie" },
  { id: "b-alim", level: 2, title: "L'alimentation régulée", pitch: "Module 9 : ballast, zener, ondulation, limitation de courant par résistance de mesure.", kinds: ["b-alim"], mode: "serie" },
  { id: "b-panne", level: 2, title: "Contrôler et dépanner", pitch: "Module 10 : tensions de repos, transistor bloqué, saturé ou claqué, mesures au multimètre.", kinds: ["b-panne"], mode: "serie" },
  { id: "b-eclair", level: 2, title: "L'ampli éclair", pitch: "Tous les modules de l'ampli mélangés, 60 secondes chrono. C'est le défi qui compte pour la certification du niveau 2.", kinds: ["b-em", "b-inter", "b-suiveur", "b-source", "b-ec", "b-diff", "b-push", "b-cr", "b-alim", "b-panne"], mode: "chrono" },
];

export const T_BJT: Record<BjtKind, Tpl[]> = {
  "b-inter": [
    { id: "bi-ic", palier: 1, make: ({ pick }) => {
      const v = pick([5, 9, 12]), r = pick([100, 220, 470, 1000]);
      return avec({ t: "etage", vcc: `${v} V`, haut: ["r", om(r)], entree: "commande", rb: "RB", q: "IC ?" }, numq(`Le transistor est saturé : il se comporte comme un interrupteur fermé (VCE ≈ 0). Il commande une charge de ${om(r)} sur ${v} V. Courant de collecteur ?`, "mA", (v / r) * 1000, `Saturé, c'est la charge qui fixe le courant : IC = ${v} / ${r} = ${fr(v / r * 1000)} mA.`));
    } },
    { id: "bi-ib", palier: 1, make: ({ pick }) => {
      const ic = pick([10, 20, 50, 100]), beta = pick([100, 150, 200]);
      return numq(`IC = ${ic} mA, β = ${beta}. Courant de base minimal pour y arriver ?`, "mA", ic / beta, `IB = IC / β = ${ic} / ${beta} = ${fr(ic / beta, 3)} mA. En pratique on en met 5 à 10 fois plus pour saturer franchement.`);
    } },
    { id: "bi-rb", palier: 2, make: ({ pick }) => {
      const vin = pick([5, 9]), ic = pick([20, 50, 100]);
      const ib = ic / 10; const rb = (vin - VBE) / (ib / 1000);
      return avec({ t: "etage", vcc: "12 V", haut: ["lampe", `${ic} mA`], entree: `${fr(vin)} V`, rb: "RB ?" }, numq(`La commande donne ${fr(vin)} V, la lampe demande ${ic} mA. Pour saturer franchement, on prend IB = IC / 10. Résistance de base ?`, "Ω", rb, `IB = ${fr(ib)} mA ; RB = (${fr(vin)} − 0,65) / ${fr(ib / 1000, 4)} = ${fr(rb)} Ω. On prend la valeur normalisée juste en dessous : ${om(E12_DOWN(rb))}.`));
    } },
    { id: "bi-sat", palier: 2, make: (c) => {
      const rb = c.pick([1000, 10000, 100000]);
      const ib = (5 - VBE) / rb * 1000, ic = 9 / 470 * 1000, need = ic / 100;
      const ok = ib >= need;
      return avec({ t: "etage", vcc: "9 V", haut: ["r", "470 Ω"], entree: "5 V", rb: om(rb), q: "saturé ?" }, choice(c, `5 V sur la base par ${om(rb)}, charge de 470 Ω sur 9 V, β = 100. Le transistor est-il saturé ?`, ok ? "Oui" : "Non, il reste actif", ["Oui", "Non, il reste actif", "Il est bloqué"], `IB = 4,35 V / ${om(rb)} = ${fr(ib, 3)} mA. Il faudrait au moins IC / β = ${fr(ic)} / 100 = ${fr(need, 3)} mA.`));
    } },
    { id: "bi-diode", palier: 3, make: (c) => avec({ t: "etage", vcc: "12 V", haut: ["relais", "relais"], entree: "commande", rb: "RB" }, choice(c, "Un transistor commande un relais, câblé comme sur ce schéma. Il claque au bout de quelques coupures. Pourquoi ?", "Il manque la diode de roue libre aux bornes de la bobine", ["La résistance de base est trop faible", "Le relais consomme trop de courant", "Le transistor est monté en PNP"], "À la coupure, la bobine produit une surtension de plusieurs centaines de volts : la diode lui offre un chemin.")),
    },
    { id: "bi-p", palier: 3, make: ({ pick }) => {
      const ic = pick([0.1, 0.2, 0.5]), vsat = pick([0.1, 0.2, 0.3]);
      return numq(`Saturé, le transistor conduit ${fr(ic * 1000)} mA et il reste VCE = ${fr(vsat)} V entre collecteur et émetteur. Puissance dissipée ?`, "mW", ic * vsat * 1000, `P = VCE × IC = ${fr(vsat)} × ${fr(ic)} = ${fr(ic * vsat * 1000)} mW. C'est l'intérêt de la saturation : très peu de chaleur.`);
    } },
    { id: "bi-pnp", palier: 3, make: (c) => choice(c, "La charge doit rester reliée à la masse : c'est le fil du + qu'il faut couper. Quel transistor, et comment ?", "Un PNP, émetteur au +", ["Un NPN, émetteur au +", "Un PNP, émetteur à la masse", "Deux NPN en série"], "Le PNP a son émetteur au + ; on le sature en tirant sa base vers le bas, à travers une résistance."),
    },
  ],
  "b-suiveur": [
    { id: "bs-v", palier: 1, make: ({ pick }) => {
      const vb = pick([2, 3.3, 5, 7.5]);
      return avec({ t: "etage", vcc: "9 V", entree: `${fr(vb)} V`, bas: "RE", sortie: "bas", vs: "VE ?" }, numq(`Suiveur NPN : base à ${fr(vb)} V. Tension d'émetteur ?`, "V", vb - VBE, `L'émetteur suit la base, 0,65 V plus bas : VE = ${fr(vb)} − 0,65 = ${fr(vb - VBE)} V.`));
    } },
    { id: "bs-ie", palier: 1, make: ({ pick }) => {
      const vb = pick([3, 5, 6]), re = pick([470, 1000, 2200]);
      return avec({ t: "etage", vcc: "9 V", entree: `${vb} V`, bas: om(re), q: "IE ?" }, numq(`Suiveur : base à ${vb} V, RE = ${om(re)} vers la masse. Courant d'émetteur ?`, "mA", ((vb - VBE) / re) * 1000, `VE = ${vb} − 0,65 = ${fr(vb - VBE)} V, puis IE = ${fr(vb - VBE)} / ${re} = ${fr((vb - VBE) / re * 1000)} mA.`));
    } },
    { id: "bs-zin", palier: 2, make: ({ pick }) => {
      const beta = pick([100, 150, 200]), re = pick([1000, 2200, 4700]);
      return numq(`Suiveur, β = ${beta}, RE = ${om(re)}. Résistance que voit la source en regardant la base ?`, "kΩ", (beta + 1) * re / 1000, `La source voit (β + 1) × RE = ${beta + 1} × ${re} = ${fr((beta + 1) * re / 1000)} kΩ : le suiveur ne lui demande presque rien.`);
    } },
    { id: "bs-zout", palier: 2, make: ({ pick }) => {
      const beta = pick([100, 200]), rs = pick([1000, 10000, 47000]);
      return numq(`Source de ${om(rs)} qui attaque un suiveur (β = ${beta}). Résistance de sortie du suiveur ?`, "Ω", rs / (beta + 1), `La charge voit Rsource / (β + 1) = ${rs} / ${beta + 1} = ${fr(rs / (beta + 1))} Ω.`);
    } },
    { id: "bs-gain", palier: 2, make: (c) => choice(c, "Quel est le gain en tension d'un suiveur d'émetteur ?", "Presque 1", ["β", "−RC/RE", "0,65"], "La sortie recopie l'entrée moins 0,65 V : gain ≈ 1. Le suiveur gagne en courant, pas en tension."),
    },
    { id: "bs-ac", palier: 3, make: ({ pick }) => {
      const vcc = pick([10, 15, 20]);
      return avec({ t: "etage", vcc: `${vcc} V`, pont: ["R1", "R2"], entree: "signal", bas: "RE", sortie: "bas", vs: `${vcc / 2} V`, q: "VB ?" }, numq(`On veut le point de repos du suiveur au milieu : émetteur à ${vcc / 2} V sur une alimentation de ${vcc} V. Quelle tension le pont de base doit-il donner ?`, "V", vcc / 2 + VBE, `VE = ${vcc / 2} V, donc VB = ${vcc / 2} + 0,65 = ${fr(vcc / 2 + VBE)} V : le pont de base vise cette valeur.`));
    } },
    { id: "bs-pont", palier: 3, make: ({ pick }) => {
      const [r1, r2] = pick<[number, number]>([[10000, 10000], [22000, 10000], [10000, 22000], [47000, 22000]]), vcc = pick([9, 12]);
      const vb = vcc * r2 / (r1 + r2);
      return avec({ t: "etage", vcc: `${vcc} V`, pont: [om(r1), om(r2)], entree: "signal", bas: "RE", sortie: "bas", vs: "VE ?" }, numq(`Pont de base : ${om(r1)} vers le + (${vcc} V), ${om(r2)} vers la masse. On néglige le courant de base. Tension d'émetteur au repos ?`, "V", vb - VBE, `Le pont donne VB = ${vcc} × ${r2} / ${r1 + r2} = ${fr(vb)} V ; l'émetteur est 0,65 V plus bas : ${fr(vb - VBE)} V.`));
    } },
  ],
  "b-source": [
    { id: "bc-ic", palier: 1, make: ({ pick }) => {
      const vb = pick([1.6, 2.6, 3.6, 5.6]), re = pick([100, 220, 470, 1000]);
      return avec({ t: "etage", vcc: "12 V", haut: ["r", "charge"], entree: `${fr(vb)} V`, bas: om(re), q: "I ?" }, numq(`Source de courant : base tenue à ${fr(vb)} V, RE = ${om(re)}. Courant dans la charge ?`, "mA", ((vb - VBE) / re) * 1000, `IC ≈ IE = (VB − 0,65) / RE = ${fr(vb - VBE)} / ${re} = ${fr((vb - VBE) / re * 1000)} mA, quelle que soit la charge.`));
    } },
    { id: "bc-re", palier: 2, make: ({ pick }) => {
      const vb = pick([2.6, 3.6, 5.6]), ma = pick([5, 10, 20]);
      const re = (vb - VBE) / (ma / 1000);
      return numq(`Base fixée à ${fr(vb)} V. Quelle RE pour ${ma} mA ?`, "Ω", re, `RE = (${fr(vb)} − 0,65) / ${fr(ma / 1000, 3)} = ${fr(re)} Ω.`);
    } },
    { id: "bc-comp", palier: 2, make: ({ pick }) => {
      const vcc = pick([12, 15]), vb = pick([2.6, 3.6]);
      return numq(`Source de courant sur ${vcc} V, base à ${fr(vb)} V. Le transistor doit garder 0,2 V. Tension maximale que la source peut laisser à la charge (sa compliance) ?`, "V", vcc - (vb - VBE) - 0.2, `Compliance = Ualim − VE − 0,2 = ${vcc} − ${fr(vb - VBE)} − 0,2 = ${fr(vcc - vb + VBE - 0.2)} V.`);
    } },
    { id: "bc-mir", palier: 3, make: ({ pick }) => {
      const vcc = pick([12, 15]), r = pick([10000, 4700, 22000]);
      const i = (vcc - VBE) / r;
      return numq(`Miroir de courant sur ${vcc} V, résistance de programmation ${om(r)}. Courant recopié ?`, "mA", i * 1000, `Iprog = (${vcc} − 0,65) / ${r} = ${fr(i * 1000)} mA ; le second transistor recopie ce courant.`);
    } },
    { id: "bc-early", palier: 3, make: (c) => choice(c, "Dans un miroir simple, le courant recopié augmente un peu avec la tension de sortie. Pourquoi ?", "L'effet Early : IC dépend légèrement de VCE", ["La température baisse", "β diminue", "La résistance de programmation chauffe"], "On l'atténue en ajoutant une résistance dans chaque émetteur."),
    },
    { id: "bc-led", palier: 3, make: (c) => avec({ t: "etage", vcc: "9 à 12 V", haut: ["led", "voyant"], entree: "VB fixe", bas: "RE" }, choice(c, "Pourquoi alimenter le voyant par une source de courant plutôt que par une simple résistance ?", "Le courant reste le même quand la tension de la pile baisse", ["C'est moins cher", "Les LED éclairent moins", "Il n'y a plus besoin d'alimentation"], "La source impose le courant : la luminosité ne dépend plus de la tension ni des seuils.")),
    },
  ],
  "b-ec": [
    { id: "be-g", palier: 1, make: ({ pick }) => {
      const rc = pick([4700, 10000, 22000]), re = pick([470, 1000, 2200]);
      return avec({ t: "etage", vcc: "12 V", haut: ["r", om(rc)], pont: ["R1", "R2"], entree: "signal", bas: om(re), sortie: "haut", q: "gain ?" }, numq(`Émetteur commun : RC = ${om(rc)}, RE = ${om(re)}. Gain en tension (en valeur absolue) ?`, "", rc / re, `G ≈ −RC / RE = −${fr(rc / re)}. Le signe − : la sortie est inversée.`));
    } },
    { id: "be-vc", palier: 1, make: ({ pick }) => {
      const [vcc, rc, ic] = pick<[number, number, number]>([[10, 4700, 1], [15, 10000, 0.5], [20, 10000, 1], [15, 4700, 2], [12, 4700, 1]]);
      return avec({ t: "etage", vcc: `${vcc} V`, haut: ["r", om(rc)], pont: ["R1", "R2"], bas: "RE", sortie: "haut", vs: "VC ?" }, numq(`Alimentation ${vcc} V, RC = ${om(rc)}, IC = ${ic} mA au repos. Tension de collecteur ?`, "V", vcc - rc * ic / 1000, `VC = Ualim − RC × IC = ${vcc} − ${fr(rc * ic / 1000)} = ${fr(vcc - rc * ic / 1000)} V.`));
    } },
    { id: "be-rc", palier: 2, make: ({ pick }) => {
      const vcc = pick([10, 15, 20]), ic = pick([0.5, 1, 2]);
      const rc = (vcc / 2) / (ic / 1000);
      return avec({ t: "etage", vcc: `${vcc} V`, haut: ["r", "RC ?"], pont: ["R1", "R2"], bas: "RE", sortie: "haut", vs: `${vcc / 2} V` }, numq(`On veut le collecteur au repos à VCC / 2 avec VCC = ${vcc} V et IC = ${ic} mA. RC ?`, "Ω", rc, `RC = (VCC / 2) / IC = ${vcc / 2} / ${fr(ic / 1000, 4)} = ${fr(rc)} Ω.`));
    } },
    { id: "be-re", palier: 2, make: ({ pick }) => {
      const rc = pick([10000, 4700]), g = pick([5, 10, 20]);
      return avec({ t: "etage", vcc: "12 V", haut: ["r", om(rc)], pont: ["R1", "R2"], entree: "signal", bas: "RE ?", sortie: "haut" }, numq(`RC = ${om(rc)}, gain voulu ${g}. RE ?`, "Ω", rc / g, `RE = RC / G = ${rc} / ${g} = ${fr(rc / g)} Ω.`));
    } },
    { id: "be-fc", palier: 2, make: ({ pick }) => {
      const r = pick([10000, 22000, 47000]), c = pick([0.1e-6, 1e-6]);
      const f = 1 / (2 * Math.PI * r * c);
      return numq(`Condensateur de liaison de ${c >= 1e-6 ? "1 µF" : "100 nF"} vers une entrée de ${om(r)}. Fréquence de coupure basse ?`, "Hz", f, `fc = 1 / (2π R C) = ${fr(f)} Hz : en dessous, le signal est atténué.`);
    } },
    { id: "be-bypass", palier: 3, make: ({ pick }) => {
      const ic = pick([0.5, 1, 2]), rc = 10000;
      const re = 25 / ic;
      return numq(`RE découplée par un gros condensateur, IC = ${ic} mA, RC = 10 kΩ. Gain en tension ?`, "", rc / re, `Il ne reste que re = 25 mV / IC = ${fr(re)} Ω : G = RC / re = ${fr(rc / re)}. Gain élevé, mais instable et non linéaire.`);
    } },
    { id: "be-swing", palier: 3, make: (c) => choice(c, "Pourquoi place-t-on le collecteur au repos vers VCC / 2 ?", "Pour laisser la même marge de variation vers le haut et vers le bas", ["Pour réduire la consommation", "Pour augmenter β", "Pour supprimer les condensateurs"], "La sortie peut alors monter jusqu'à VCC et descendre presque jusqu'à VE sans écrêter."),
    },
    { id: "bm-re", palier: 1, make: ({ pick }) => {
      const ic = pick([0.1, 0.5, 1, 2.5, 10]);
      return numq(`IC = ${fr(ic)} mA. La petite résistance cachée dans l'émetteur, re ?`, "Ω", 25 / ic, `re = 25 mV / IC = 25 / ${fr(ic)} = ${fr(25 / ic)} Ω (à température ambiante).`);
    } },
    { id: "bm-gm", palier: 2, make: ({ pick }) => {
      const ic = pick([0.5, 1, 2, 5]);
      return numq(`IC = ${fr(ic)} mA au repos, émetteur à la masse. Un signal de 1 mV sur la base fait varier IC de combien ?`, "µA", ic / 25 * 1000, `re = 25 mV / IC = ${fr(25 / ic)} Ω ; la variation vaut 1 mV / re = ${fr(ic / 25 * 1000)} µA.`);
    } },
    { id: "bm-dec", palier: 2, make: ({ pick }) => {
      const k = pick([10, 100, 1000]);
      return numq(`De combien VBE augmente-t-elle quand IC est multiplié par ${k} ?`, "mV", 60 * Math.log10(k), `Environ 60 mV par décade : ${Math.log10(k)} décade(s), soit ${fr(60 * Math.log10(k))} mV.`);
    } },
    { id: "bm-temp", palier: 2, make: ({ pick }) => {
      const dt = pick([10, 25, 50]);
      return numq(`À courant constant, VBE baisse d'environ 2,1 mV/°C. De combien baisse-t-elle pour +${dt} °C ?`, "mV", 2.1 * dt, `ΔVBE ≈ −2,1 × ${dt} = −${fr(2.1 * dt)} mV. D'où l'intérêt de RE, qui tient le courant de repos.`);
    } },
    { id: "bm-ratio", palier: 3, make: ({ pick }) => {
      const dv = pick([18, 36, 60, 120]);
      return numq(`Deux transistors identiques, VBE différent de ${dv} mV. Rapport des courants de collecteur ?`, "", Math.pow(10, dv / 60), `IC1 / IC2 = 10^(ΔV / 60 mV) = 10^(${dv} / 60) = ${fr(Math.pow(10, dv / 60))}.`);
    } },
    { id: "bm-ge", palier: 3, make: ({ pick }) => {
      const ic = pick([1, 2]), re = pick([100, 220, 470]), rc = 10000;
      const r = 25 / ic;
      return avec({ t: "etage", vcc: "12 V", haut: ["r", "10 kΩ"], pont: ["R1", "R2"], entree: "signal", bas: `${re} Ω`, sortie: "haut", q: "gain ?" }, numq(`RC = 10 kΩ, RE = ${re} Ω non découplée, IC = ${ic} mA. Gain précis en tenant compte de re ?`, "", rc / (re + r), `G = RC / (RE + re) = 10 000 / (${re} + ${fr(r)}) = ${fr(rc / (re + r))}.`));
    } },
    { id: "bm-why", palier: 3, make: (c) => choice(c, "Pourquoi garde-t-on une résistance RE dans l'émetteur d'un émetteur commun ?", "Pour que le gain et le point de repos ne dépendent plus de β, de la température ni de re", ["Pour augmenter le gain", "Pour saturer le transistor", "Pour supprimer le condensateur de liaison"], "Avec RE, le gain vaut à peu près RC / RE : deux résistances le fixent, plus le transistor."),
    },
  ],
  "b-em": [
    { id: "b1-ic", palier: 1, make: ({ pick }) => {
      const ib = pick([10, 20, 40, 50]), beta = pick([100, 200, 250]);
      return avec({ t: "etage", vcc: "9 V", haut: ["r", "charge"], entree: `${ib} µA`, q: "IC ?" }, numq(`Dans la base d'un BC547 entrent ${ib} µA. Son gain en courant β vaut ${beta}. Courant de collecteur ?`, "mA", ib * beta / 1000, `IC = β × IB = ${beta} × ${ib} µA = ${fr(ib * beta / 1000)} mA.`));
    } },
    { id: "b1-patte", palier: 1, make: (c) => choice(c, "Sur le symbole d'un transistor, une seule patte porte une flèche. Laquelle ?", "L'émetteur", ["La base", "Le collecteur", "Celle du +"], "La flèche est toujours sur l'émetteur : elle sort d'un NPN, elle entre dans un PNP."),
    },
    { id: "b1-ve", palier: 1, make: ({ pick }) => {
      const vb = pick([2, 3, 5.2, 6]);
      return numq(`Un NPN conduit, sa base est à ${fr(vb)} V. À quelle tension se tient son émetteur ?`, "V", vb - VBE, `Quand un NPN conduit, VBE ≈ 0,65 V : l'émetteur est à ${fr(vb)} − 0,65 = ${fr(vb - VBE)} V.`);
    } },
    { id: "b1-ib", palier: 2, make: ({ pick }) => {
      const u = pick([5, 9]), rb = pick([47000, 100000, 220000]);
      return avec({ t: "etage", vcc: "9 V", haut: ["r", "charge"], entree: `${u} V`, rb: om(rb), q: "IB ?" }, numq(`Une commande de ${u} V attaque la base à travers ${om(rb)}. Courant de base ?`, "µA", (u - VBE) / rb * 1e6, `Comme pour une LED : IB = (U − 0,65) / RB = ${fr(u - VBE)} / ${rb} = ${fr((u - VBE) / rb * 1e6)} µA.`));
    } },
    { id: "b1-beta", palier: 2, make: ({ pick }) => {
      const [ib, ic] = pick<[number, number]>([[16, 4], [20, 3], [50, 10], [25, 10]]);
      return numq(`On mesure IB = ${ib} µA et IC = ${ic} mA sur un transistor actif. Son gain en courant β ?`, "", ic * 1000 / ib, `β = IC / IB = ${ic} mA / ${ib} µA = ${fr(ic * 1000 / ib)}.`);
    } },
    { id: "b1-etat", palier: 2, make: (c) => {
      const [vce, bon] = c.pick<[string, string]>([["11,9 V", "Bloqué"], ["5,8 V", "Actif"], ["0,1 V", "Saturé"]]);
      return avec({ t: "etage", vcc: "12 V", haut: ["r", "charge"], entree: "commande", rb: "RB", sortie: "haut", vs: `VCE = ${vce}` }, choice(c, `Transistor alimenté en 12 V : on mesure VCE = ${vce}. Dans quel état est-il ?`, bon, ["Bloqué", "Actif", "Saturé"].filter((x) => x !== bon), "VCE proche de l'alimentation : bloqué. Quelques volts : actif. Environ 0,1 V : saturé."));
    } },
    { id: "b1-chaine", palier: 3, make: ({ pick }) => {
      const rb = pick([100000, 220000]), beta = pick([100, 200]);
      const ib = (9 - VBE) / rb;
      return avec({ t: "etage", vcc: "9 V", haut: ["r", "charge"], entree: "9 V", rb: om(rb), q: "IC ?" }, numq(`La base est reliée au + 9 V par ${om(rb)}, β = ${beta}, le transistor reste actif. Courant de collecteur ?`, "mA", ib * beta * 1000, `IB = (9 − 0,65) / ${rb} = ${fr(ib * 1e6)} µA ; IC = ${beta} × IB = ${fr(ib * beta * 1000)} mA.`));
    } },
    { id: "b1-test", palier: 3, make: (c) => {
      const [mesure, bon] = c.pick<[string, string]>([["0,65 V de la base vers l'émetteur et vers le collecteur, pointe rouge sur la base, et rien ailleurs", "Un NPN en bon état"], ["0,02 V entre collecteur et émetteur, dans les deux sens", "Un transistor en court-circuit, à jeter"], ["rien entre la base et l'émetteur, dans aucun sens", "Un transistor coupé, à jeter"]]);
      return choice(c, `Multimètre en test de diode sur un transistor : ${mesure}. Verdict ?`, bon, ["Un NPN en bon état", "Un transistor en court-circuit, à jeter", "Un transistor coupé, à jeter", "Une résistance"].filter((x) => x !== bon), "Un transistor se teste comme deux diodes réunies à la base ; entre collecteur et émetteur, il ne doit rien passer.");
    } },
    { id: "b1-p", palier: 3, make: ({ pick }) => {
      const vce = pick([4, 6, 8]), ic = pick([10, 20, 50]);
      return numq(`Transistor actif : VCE = ${vce} V, IC = ${ic} mA. Puissance qu'il dissipe ?`, "mW", vce * ic, `P = VCE × IC = ${vce} × ${ic} mA = ${vce * ic} mW. Saturé (0,1 V), il ne chaufferait presque pas.`);
    } },
  ],
  "b-cr": [
    { id: "bf-g", palier: 1, make: ({ pick }) => {
      const b = pick([0.1, 0.01, 0.05]);
      return avec({ t: "retour", a: "A très grand", b: `B = ${fr(b, 3)}`, q: "gain bouclé ?" }, numq(`Le gain propre A est très grand ; le retour ramène à l'entrée la fraction B = ${fr(b, 3)} de la sortie. Gain de l'ampli bouclé ?`, "", 1 / b, `G ≈ 1 / B = ${fr(1 / b)} : seul le retour compte.`));
    } },
    { id: "bf-exact", palier: 2, make: ({ pick }) => {
      const a = pick([100, 1000, 10000]), b = pick([0.1, 0.01]);
      return avec({ t: "retour", a: `A = ${a}`, b: `B = ${fr(b, 3)}`, q: "gain bouclé ?" }, numq(`Gain propre A = ${a}, retour B = ${fr(b, 3)}. Gain bouclé exact, G = A / (1 + A × B) ?`, "", a / (1 + a * b), `G = ${a} / (1 + ${fr(a * b)}) = ${fr(a / (1 + a * b))}.`));
    } },
    { id: "bf-div", palier: 2, make: ({ pick }) => {
      const r1 = pick([9000, 4700, 10000]), r2 = pick([1000, 1000, 2200]);
      return avec({ t: "retour", a: "A très grand", b: "R2 / (R1 + R2)", q: "gain bouclé ?" }, numq(`Retour par un diviseur ${om(r1)} (vers la sortie) et ${om(r2)} (vers la masse). Gain bouclé, avec un gain propre très grand ?`, "", 1 + r1 / r2, `B = ${r2} / (${r1} + ${r2}), donc G = 1 + R1 / R2 = ${fr(1 + r1 / r2)}.`));
    } },
    { id: "bf-desens", palier: 3, make: ({ pick }) => {
      const b = 0.01, a1 = pick([1000, 10000]);
      const g1 = a1 / (1 + a1 * b), g2 = (a1 / 2) / (1 + (a1 / 2) * b);
      return numq(`Retour B = 0,01. Le gain propre A passe de ${a1} à ${a1 / 2} (transistor changé). De combien le gain bouclé varie-t-il, en % ?`, "%", (g1 - g2) / g1 * 100, `G passe de ${fr(g1)} à ${fr(g2)} : ${fr((g1 - g2) / g1 * 100)} % seulement, alors que A a perdu la moitié.`);
    } },
    { id: "bf-why", palier: 1, make: (c) => choice(c, "Qu'achète-t-on en bouclant un ampli par une contre-réaction ?", "Un gain stable, prévisible, et moins de distorsion", ["Plus de gain", "Un sifflement", "Une alimentation plus petite"], "On sacrifie du gain contre la précision : le résultat ne dépend plus que des résistances de retour."),
    },
    { id: "bf-zout", palier: 3, make: ({ pick }) => {
      const z = pick([1000, 5000]), ab = pick([100, 1000]);
      return numq(`Sans la boucle, la sortie de l'ampli présente ${om(z)}. Gain de boucle A × B = ${ab}. Résistance de sortie de l'ampli bouclé ?`, "Ω", z / (1 + ab), `La boucle la divise par (1 + A × B) : Rs = R / (1 + AB) = ${z} / ${1 + ab} = ${fr(z / (1 + ab))} Ω.`);
    } },
  ],
  "b-etage": [],
  "b-diff": [
    { id: "bd-tail", palier: 1, make: ({ pick }) => {
      const it = pick([0.5, 1, 2, 4]);
      return avec({ t: "paire", vcc: "+12 V", rc: "RC", queue: `${fr(it)} mA`, source: true, vee: "−12 V" }, numq(`Paire différentielle, courant de queue de ${fr(it)} mA, les deux entrées à la même tension. Courant de collecteur de chaque transistor ?`, "mA", it / 2, `À l'équilibre, la queue se partage en deux : ${fr(it)} / 2 = ${fr(it / 2)} mA par transistor.`));
    } },
    { id: "bd-rtail", palier: 1, make: ({ pick }) => {
      const v = pick([9, 12, 15]), it = pick([1, 2]);
      return avec({ t: "paire", vcc: `+${v} V`, rc: "RC", queue: "R ?", vee: `−${v} V` }, numq(`Bases à 0 V, émetteurs reliés, résistance de queue vers −${v} V. Quelle résistance pour ${it} mA de queue ?`, "Ω", (v - VBE) / (it / 1000), `Les émetteurs sont à −0,65 V : R = (${v} − 0,65) / ${fr(it / 1000, 4)} = ${fr((v - VBE) / (it / 1000))} Ω.`));
    } },
    { id: "bd-vc", palier: 2, make: ({ pick }) => {
      const [v, rc, it] = pick<[number, number, number]>([[9, 8200, 1], [12, 10000, 1], [15, 10000, 1.5], [12, 4700, 2]]);
      const vc = v - rc * (it / 2) / 1000;
      return avec({ t: "paire", vcc: `+${v} V`, rc: om(rc), queue: `${fr(it)} mA`, source: true, vee: `−${v} V`, q: "VC ?" }, numq(`+${v} V, RC = ${om(rc)} sur chaque collecteur, queue de ${fr(it)} mA. Tension de repos des collecteurs ?`, "V", vc, `Chaque transistor prend ${fr(it / 2)} mA : VC = ${v} − ${om(rc)} × ${fr(it / 2)} mA = ${fr(vc)} V.`));
    } },
    { id: "bd-gain", palier: 2, make: ({ pick }) => {
      const it = pick([1, 2]), rc = pick([4700, 8200, 10000]);
      const re = 25 / (it / 2);
      return numq(`Queue de ${it} mA, RC = ${om(rc)}, sortie prise sur un seul collecteur, sans résistance d'émetteur. Gain différentiel ?`, "", rc / (2 * re), `Chaque transistor a re = 25 mV / ${fr(it / 2)} mA = ${fr(re)} Ω. Sortie sur un collecteur : G = RC / (2 re) = ${fr(rc / (2 * re))}.`);
    } },
    { id: "bd-degen", palier: 3, make: ({ pick }) => {
      const re = pick([100, 220, 470]), rc = pick([4700, 10000]);
      const r = 50;
      return numq(`Queue de 1 mA (re = 50 Ω par transistor), RE = ${om(re)} dans chaque émetteur, RC = ${om(rc)}, sortie sur un collecteur. Gain ?`, "", rc / (2 * (re + r)), `G = RC / (2 (RE + re)) = ${rc} / (2 × ${re + r}) = ${fr(rc / (2 * (re + r)))}. Moins de gain, mais plus de plage linéaire.`);
    } },
    { id: "bd-cm", palier: 1, make: (c) => choice(c, "Les deux entrées de la paire montent ensemble de 1 V. Que fait la sortie ?", "Presque rien : c'est le mode commun, rejeté", ["Elle monte de 1 V", "Elle monte de G × 1 V", "Elle sature"], "La queue impose la somme des courants : tant que les entrées bougent ensemble, le partage ne change pas."),
    },
    { id: "bd-src", palier: 3, make: (c) => choice(c, "Pourquoi remplacer la résistance de queue par une source de courant ?", "Pour améliorer encore la réjection du mode commun", ["Pour augmenter le décalage", "Pour réduire le gain différentiel", "Pour supprimer l'alimentation négative"], "Une source de courant presque idéale ne laisse pas varier la queue quand les deux entrées bougent ensemble."),
    },
    { id: "bd-off", palier: 3, make: ({ pick }) => {
      const dv = pick([2, 3, 5]), g = pick([20, 40]);
      return numq(`Les VBE de la paire diffèrent de ${dv} mV. Gain différentiel ${g}. Tension de décalage en sortie, entrées reliées ?`, "mV", dv * g, `Le décalage d'entrée est amplifié comme un vrai signal : ${dv} × ${g} = ${dv * g} mV. D'où l'intérêt de deux transistors appariés.`);
    } },
  ],
  "b-push": [
    { id: "bp-vpk", palier: 1, make: ({ pick }) => {
      const p = pick([0.25, 0.5, 1, 2]), r = pick([4, 8]);
      const v = Math.sqrt(2 * p * r);
      return numq(`${fr(p)} W efficaces dans un haut-parleur de ${r} Ω (sinus). Tension de crête ?`, "V", v, `P = V² / (2R) en crête : V = √(2 × ${fr(p)} × ${r}) = ${fr(v)} V.`);
    } },
    { id: "bp-ipk", palier: 1, make: ({ pick }) => {
      const v = pick([2, 2.83, 4, 5.66]), r = pick([4, 8]);
      return avec({ t: "pushpull", haut: "+9 V", bas: "−9 V", charge: `${r} Ω`, diodes: true, q: "I crête ?" }, numq(`${fr(v)} V crête sur un haut-parleur de ${r} Ω. Courant de crête ?`, "mA", v / r * 1000, `I = V / R = ${fr(v)} / ${r} = ${fr(v / r * 1000)} mA. C'est ce que les transistors de sortie doivent fournir.`));
    } },
    { id: "bp-ib", palier: 2, make: ({ pick }) => {
      const ipk = pick([350, 500, 700]), beta = pick([40, 60, 100]);
      return numq(`Le BD139 de sortie fournit ${ipk} mA crête, β = ${beta}. Courant de base de crête ?`, "mA", ipk / beta, `IB = ${ipk} / ${beta} = ${fr(ipk / beta)} mA. Trop pour l'étage précédent ? Un Darlington divise encore par β.`);
    } },
    { id: "bp-dar", palier: 2, make: ({ pick }) => {
      const b1 = pick([100, 150, 250]), b2 = pick([40, 60]);
      return numq(`Darlington : β1 = ${b1}, β2 = ${b2}. Gain en courant total ?`, "", b1 * b2, `β ≈ β1 × β2 = ${b1 * b2}. Mais il faut 2 × 0,65 V entre base et émetteur.`);
    } },
    { id: "bp-diss", palier: 3, make: ({ pick }) => {
      const v = pick([6, 9, 12]), r = 8;
      const pmax = (v * v) / (Math.PI * Math.PI * r);
      return numq(`Push-pull sur ±${v} V, haut-parleur de 8 Ω. Pire dissipation de chaque transistor ≈ V² / (π² R) ?`, "W", pmax, `P ≈ ${v}² / (9,87 × 8) = ${fr(pmax)} W par transistor, atteinte vers 2/3 de la pleine puissance.`);
    } },
    { id: "bp-cross", palier: 1, make: (c) => avec({ t: "pushpull", haut: "+9 V", bas: "−9 V", charge: "8 Ω" }, choice(c, "Avec cet étage de sortie, le son grésille à faible volume, pas à fort volume. Coupable ?", "La distorsion de croisement du push-pull", ["Le condensateur de liaison", "La résistance de queue", "Le haut-parleur de 8 Ω"], "Autour de zéro, aucun transistor ne conduit tant que le signal n'a pas franchi 0,65 V : deux diodes ou un multiplicateur de VBE pré-polarisent les bases.")),
    },
    { id: "bp-re", palier: 3, make: (c) => choice(c, "Pourquoi deux petites résistances (0,47 Ω) dans les émetteurs du push-pull ?", "Pour stabiliser le courant de repos et éviter l'emballement thermique", ["Pour augmenter la puissance", "Pour protéger le haut-parleur du continu", "Pour régler le volume"], "Quand un transistor chauffe, son VBE baisse ; la petite résistance d'émetteur freine la montée du courant de repos."),
    },
    { id: "bp-rad", palier: 2, make: (c) => choice(c, "Le BD139 de sortie devient brûlant à mi-volume. Que faire d'abord ?", "Le visser sur un radiateur, avec isolant si la semelle est reliée au collecteur", ["Le remplacer par un BC547", "Supprimer les résistances d'émetteur", "Baisser l'impédance du haut-parleur"], "Le TO-126 dissipe environ 1 W à l'air libre : au-delà, un radiateur évacue la chaleur."),
    },
    { id: "bs-pushpull", palier: 3, make: (c) => avec({ t: "pushpull", haut: "+9 V", bas: "−9 V", charge: "8 Ω", diodes: true }, choice(c, "À quoi servent les deux diodes placées entre les bases du push-pull ?", "À garder les deux transistors au bord de la conduction, pour effacer la zone morte", ["À protéger le haut-parleur", "À doubler la puissance", "À redresser le signal"], "Chaque diode apporte environ 0,65 V : les deux transistors sont prêts à conduire dès que le signal quitte zéro.")),
    },
  ],
  "b-alim": [
    { id: "ba-vs", palier: 1, make: ({ pick }) => {
      const vz = pick([5.6, 6.8, 8.2, 10, 12]);
      return avec({ t: "etage", vcc: "15 V", pont: ["R", `${fr(vz)} V`], zener: true, bas: "charge", sortie: "bas", vs: "VS ?" }, numq(`Ballast NPN, base tenue par une zener de ${fr(vz)} V. Tension de sortie sur l'émetteur ?`, "V", vz - VBE, `VS = VZ − VBE = ${fr(vz)} − 0,65 = ${fr(vz - VBE)} V.`));
    } },
    { id: "ba-rz", palier: 2, make: ({ pick }) => {
      const vin = pick([15, 18, 20]), vz = pick([6.8, 10, 12]), iz = pick([5, 10]);
      const r = (vin - vz) / (iz / 1000);
      return avec({ t: "etage", vcc: `${vin} V`, pont: ["R ?", `${fr(vz)} V`], zener: true, bas: "charge", sortie: "bas", vs: "sortie" }, numq(`Entrée ${vin} V, zener de ${fr(vz)} V. On veut ${iz} mA dans la zener (le courant de base est négligeable). Résistance ?`, "Ω", r, `R = (${vin} − ${fr(vz)}) / ${fr(iz / 1000, 3)} = ${fr(r)} Ω ; on prend ${om(E12_DOWN(r))}.`));
    } },
    { id: "ba-pd", palier: 2, make: ({ pick }) => {
      const vin = pick([15, 18]), vs = pick([9.35, 11.35]), i = pick([0.2, 0.5]);
      return avec({ t: "etage", vcc: `${vin} V`, pont: ["R", "zener"], zener: true, bas: "charge", sortie: "bas", vs: `${fr(vs)} V`, q: "P ?" }, numq(`Entrée ${vin} V, sortie ${fr(vs)} V, ${fr(i * 1000)} mA dans la charge. Dissipation du ballast ?`, "W", (vin - vs) * i, `P = (Ve − Vs) × I = ${fr(vin - vs)} × ${fr(i)} = ${fr((vin - vs) * i)} W : le ballast chauffe, il lui faut un radiateur.`));
    } },
    { id: "ba-lim", palier: 2, make: ({ pick }) => {
      const rs = pick([1, 1.5, 2.2, 3.3]);
      return numq(`Limitation par résistance de mesure de ${fr(rs)} Ω et un transistor qui conduit vers 0,65 V. Courant maximal ?`, "mA", VBE / rs * 1000, `Imax = 0,65 / ${fr(rs)} = ${fr(VBE / rs * 1000)} mA. Au-delà, le petit transistor vole le courant de base du ballast.`);
    } },
    { id: "ba-rs", palier: 3, make: ({ pick }) => {
      const imax = pick([300, 500, 650, 1000]);
      return numq(`On veut limiter l'alimentation de l'ampli à ${imax} mA. Résistance de mesure ?`, "Ω", VBE / (imax / 1000), `Rs = 0,65 / ${fr(imax / 1000, 3)} = ${fr(VBE / (imax / 1000))} Ω.`);
    } },
    { id: "ba-rip", palier: 1, make: (c) => choice(c, "Après le pont de diodes et le condensateur, il reste une ondulation à 100 Hz. Que fait le régulateur à ballast ?", "Il l'écrase : la sortie suit la zener, pas l'entrée", ["Il la double", "Il la laisse passer telle quelle", "Il la transforme en 50 Hz"], "Tant que l'entrée reste au-dessus de la sortie + 2 V environ, la zener fixe la sortie."),
    },
    { id: "ba-cz", palier: 3, make: (c) => choice(c, "Pourquoi un condensateur en parallèle sur la zener de référence ?", "Pour filtrer le bruit de la zener et ce qui reste d'ondulation", ["Pour augmenter la tension de sortie", "Pour limiter le courant de court-circuit", "Pour démarrer plus vite"], "La référence propre donne une sortie propre : le ballast la recopie, bruit compris."),
    },
    { id: "ba-dar", palier: 3, make: ({ pick }) => {
      const i = pick([0.5, 1]), b = pick([2000, 5000]);
      return numq(`Ballast Darlington (β = ${b}), ${fr(i * 1000)} mA en sortie. Courant de base demandé à la zener ?`, "mA", i / b * 1000, `IB = ${fr(i * 1000)} / ${b} = ${fr(i / b * 1000, 3)} mA : la zener garde presque tout son courant, la sortie reste stable.`);
    } },
  ],
  "b-panne": [
    { id: "bx-sat", palier: 1, make: (c) => avec({ t: "etage", vcc: "12 V", haut: ["r", "RC"], pont: ["R1", "R2"], bas: "RE", sortie: "haut", vs: "VCE = 0,1 V" }, choice(c, "Préampli : VCE = 0,1 V au repos, alors que le collecteur devrait être à mi-alimentation. Verdict ?", "Le transistor est saturé : pont de base trop haut ou RE court-circuitée", ["Le transistor est bloqué", "Tout va bien", "Le condensateur de liaison est ouvert"], "Saturé, le transistor ne peut plus amplifier : le signal est écrasé.")),
    },
    { id: "bx-off", palier: 1, make: (c) => avec({ t: "etage", vcc: "12 V", haut: ["r", "RC"], pont: ["R1", "R2"], bas: "RE", sortie: "haut", vs: "12 V" }, choice(c, "Préampli : collecteur à la tension d'alimentation, émetteur à 0 V. Verdict ?", "Le transistor est bloqué : pas de courant de base", ["Le transistor est saturé", "RC est en court-circuit", "La zener est inversée"], "Aucun courant de collecteur, donc aucune chute dans RC : le pont de base est coupé, ou la base est à la masse.")),
    },
    { id: "bx-ve", palier: 2, make: ({ pick }) => {
      const vb = pick([1.6, 2.2, 2.85, 3.3]), re = pick([470, 1000]);
      const ve = vb - VBE;
      return avec({ t: "etage", vcc: "12 V", haut: ["r", "RC"], pont: ["R1", "R2"], bas: om(re), q: "VE ?" }, numq(`Préampli : on mesure VB = ${fr(vb)} V. Quelle tension doit-on lire sur l'émetteur si le transistor est sain ?`, "V", ve, `VE = VB − 0,65 = ${fr(ve)} V, soit ${fr(ve / re * 1000)} mA dans RE = ${om(re)}.`));
    } },
    { id: "bx-ic", palier: 2, make: ({ pick }) => {
      const v = pick([9, 12]), rc = pick([4700, 10000]), vc = pick([4.5, 5.5, 6]);
      return avec({ t: "etage", vcc: `${v} V`, haut: ["r", om(rc)], pont: ["R1", "R2"], bas: "RE", sortie: "haut", vs: `${fr(vc)} V`, q: "IC ?" }, numq(`Alimentation ${v} V, RC = ${om(rc)}, on lit ${fr(vc)} V sur le collecteur. Courant de collecteur ?`, "mA", (v - vc) / rc * 1000, `IC = (${v} − ${fr(vc)}) / ${om(rc)} = ${fr((v - vc) / rc * 1000)} mA. Le multimètre en voltmètre suffit, pas besoin de couper le circuit.`));
    } },
    { id: "bx-diode", palier: 3, make: (c) => choice(c, "Transistor dessoudé, multimètre en test diode : B→E 0,68 V, B→C 0,67 V, C→E rien dans les deux sens. Verdict ?", "Un NPN sain", ["Un PNP sain", "Un NPN claqué", "Une diode zener"], "Deux jonctions qui conduisent de la base vers l'extérieur : NPN. Et rien entre collecteur et émetteur : pas de court-circuit."),
    },
    { id: "bx-short", palier: 3, make: (c) => choice(c, "Après un court-circuit sur la sortie haut-parleur, le BD139 lit 0,02 V entre C et E dans les deux sens. Verdict ?", "Il est claqué : jonction collecteur-émetteur fondue", ["Il est saturé, c'est normal", "Il est bloqué", "C'est un PNP"], "Un transistor sain ne conduit jamais de C à E hors tension. Remplace-le et vérifie la limitation de courant."),
    },
    { id: "bx-mid", palier: 3, make: ({ pick }) => {
      const v = pick([12, 18, 24]), mid = pick([0.6, 0.7, 0.85]);
      return numq(`Ampli à alimentation unique de ${v} V : on lit ${fr(v * mid)} V au point milieu du push-pull. De combien est-il trop haut ?`, "V", v * mid - v / 2, `L'idéal est ${fr(v / 2)} V (mi-alimentation). Écart : ${fr(v * mid - v / 2)} V : l'écrêtage arrivera en haut bien avant le bas.`);
    } },
    { id: "bx-ordre", palier: 2, make: (c) => choice(c, "L'ampli ne fait aucun son. Par où commencer ?", "Vérifier l'alimentation, puis les tensions de repos module par module", ["Changer tous les transistors", "Augmenter le volume au maximum", "Remplacer le haut-parleur"], "Méthode : d'abord l'alimentation, puis le continu étage par étage, et seulement ensuite le signal à l'oscilloscope."),
    },
  ],
};
