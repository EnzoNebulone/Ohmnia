/**
 * Défis du niveau 2 · Transistors bipolaires (chapitre 2 de The Art of Electronics).
 * Mêmes règles que les autres défis : trois paliers, plusieurs modèles par famille.
 */
import { choice, fr, numq, type DefiDef, type Tpl } from "./defi";
import { E12, formatOhms as om } from "./e12";

export type BjtKind = "b-inter" | "b-suiveur" | "b-source" | "b-ec" | "b-em" | "b-cr" | "b-etage";

const E12_DOWN = (r: number) => [...E12].reverse().find((x) => x <= r * 1.001) ?? E12[0];

export const DEFIS_BJT: DefiDef[] = [
  { id: "b-inter", level: 2, title: "Transistor en interrupteur", pitch: "Courant de collecteur, courant de base, résistance de base pour saturer franchement.", kinds: ["b-inter"], mode: "serie" },
  { id: "b-suiveur", level: 2, title: "Suiveur d'émetteur", pitch: "Vs = Ve − 0,6 V, courant d'émetteur, impédances d'entrée et de sortie.", kinds: ["b-suiveur"], mode: "serie" },
  { id: "b-source", level: 2, title: "Source de courant", pitch: "IC = (VB − 0,6) / RE, la plage de tension utile et le miroir de courant.", kinds: ["b-source"], mode: "serie" },
  { id: "b-ec", level: 2, title: "Amplificateur à émetteur commun", pitch: "Gain −RC/RE, polarisation au milieu de l'alimentation, condensateurs de liaison.", kinds: ["b-ec"], mode: "serie" },
  { id: "b-em", level: 2, title: "Ebers et Moll", pitch: "re = 25 mV / IC, transconductance, 60 mV par décade, dérive en température.", kinds: ["b-em"], mode: "serie" },
  { id: "b-cr", level: 2, title: "Contre-réaction", pitch: "Gain en boucle fermée G = A / (1 + AB), désensibilisation, diviseurs de retour.", kinds: ["b-cr"], mode: "serie" },
  { id: "b-eclair", level: 2, title: "Transistors éclair", pitch: "Tout le chapitre mélangé, 60 secondes chrono. C'est le défi qui compte pour la certification du niveau 2.", kinds: ["b-inter", "b-suiveur", "b-source", "b-ec", "b-em", "b-cr"], mode: "chrono" },
];

export const T_BJT: Record<BjtKind, Tpl[]> = {
  "b-inter": [
    { id: "bi-ic", palier: 1, make: ({ pick }) => {
      const v = pick([5, 9, 12]), r = pick([100, 220, 470, 1000]);
      return numq(`Un transistor saturé commande une charge de ${om(r)} sur ${v} V. Courant de collecteur ? (VCE(sat) ≈ 0)`, "mA", (v / r) * 1000, `Saturé, le transistor est un interrupteur fermé : IC = ${v} / ${r} = ${fr(v / r * 1000)} mA.`);
    } },
    { id: "bi-ib", palier: 1, make: ({ pick }) => {
      const ic = pick([10, 20, 50, 100]), beta = pick([100, 150, 200]);
      return numq(`IC = ${ic} mA, β = ${beta}. Courant de base minimal pour y arriver ?`, "mA", ic / beta, `IB = IC / β = ${ic} / ${beta} = ${fr(ic / beta, 3)} mA. En pratique on en met 5 à 10 fois plus pour saturer franchement.`);
    } },
    { id: "bi-rb", palier: 2, make: ({ pick }) => {
      const vin = pick([3.3, 5]), ic = pick([20, 50, 100]);
      const ib = ic / 10; const rb = (vin - 0.6) / (ib / 1000);
      return numq(`Sortie logique ${fr(vin)} V, IC = ${ic} mA. On veut IB = IC / 10 (saturation franche). Résistance de base ?`, "Ω", rb, `IB = ${fr(ib)} mA ; RB = (${fr(vin)} − 0,6) / ${fr(ib / 1000, 4)} = ${fr(rb)} Ω. On prend la valeur E12 juste en dessous : ${om(E12_DOWN(rb))}.`);
    } },
    { id: "bi-sat", palier: 2, make: (c) => {
      const rb = c.pick([1000, 10000, 100000]);
      const ib = (5 - 0.6) / rb * 1000, ic = 9 / 470 * 1000, need = ic / 100;
      const ok = ib >= need;
      return choice(c, `5 V sur la base par ${om(rb)}, charge de 470 Ω sur 9 V, β = 100. Le transistor est-il saturé ?`, ok ? "Oui" : "Non, il reste en régime linéaire", ["Oui", "Non, il reste en régime linéaire", "Il est bloqué"], `IB = 4,4 V / ${om(rb)} = ${fr(ib, 3)} mA. Il faudrait au moins IC / β = ${fr(ic)} / 100 = ${fr(need, 3)} mA.`);
    } },
    { id: "bi-diode", palier: 3, make: (c) => choice(c, "Un transistor commande un relais. Il claque au bout de quelques coupures. Pourquoi ?", "Il manque la diode de roue libre aux bornes de la bobine", ["La résistance de base est trop faible", "Le relais consomme trop de courant", "Le transistor est monté en PNP"], "À la coupure, la bobine produit une surtension de plusieurs centaines de volts : la diode lui offre un chemin."),
    },
    { id: "bi-p", palier: 3, make: ({ pick }) => {
      const ic = pick([0.1, 0.2, 0.5]), vsat = pick([0.1, 0.2, 0.3]);
      return numq(`Saturé, le transistor conduit ${fr(ic * 1000)} mA avec VCE(sat) = ${fr(vsat)} V. Puissance dissipée ?`, "mW", ic * vsat * 1000, `P = VCE × IC = ${fr(vsat)} × ${fr(ic)} = ${fr(ic * vsat * 1000)} mW. C'est l'intérêt de la saturation : très peu de chaleur.`);
    } },
    { id: "bi-pnp", palier: 3, make: (c) => choice(c, "Pour commuter le + d'une charge (côté haut) avec un transistor bipolaire, on prend…", "Un PNP, émetteur au +", ["Un NPN, émetteur au +", "Un PNP, émetteur à la masse", "Deux NPN en série"], "Le PNP côté haut a son émetteur au + ; on le sature en tirant sa base vers le bas."),
    },
  ],
  "b-suiveur": [
    { id: "bs-v", palier: 1, make: ({ pick }) => {
      const vb = pick([2, 3.3, 5, 7.5]);
      return numq(`Suiveur NPN : base à ${fr(vb)} V. Tension d'émetteur ?`, "V", vb - 0.6, `VE = VB − 0,6 = ${fr(vb - 0.6)} V.`);
    } },
    { id: "bs-ie", palier: 1, make: ({ pick }) => {
      const vb = pick([3, 5, 6]), re = pick([470, 1000, 2200]);
      return numq(`Suiveur : base à ${vb} V, RE = ${om(re)} vers la masse. Courant d'émetteur ?`, "mA", ((vb - 0.6) / re) * 1000, `IE = (${vb} − 0,6) / ${re} = ${fr((vb - 0.6) / re * 1000)} mA.`);
    } },
    { id: "bs-zin", palier: 2, make: ({ pick }) => {
      const beta = pick([100, 150, 200]), re = pick([1000, 2200, 4700]);
      return numq(`Suiveur, β = ${beta}, RE = ${om(re)}. Impédance vue depuis la base ?`, "kΩ", (beta + 1) * re / 1000, `Rin ≈ (β + 1) × RE = ${beta + 1} × ${re} = ${fr((beta + 1) * re / 1000)} kΩ. Le suiveur rehausse l'impédance.`);
    } },
    { id: "bs-zout", palier: 2, make: ({ pick }) => {
      const beta = pick([100, 200]), rs = pick([1000, 10000, 47000]);
      return numq(`Source de ${om(rs)} qui attaque un suiveur (β = ${beta}). Impédance de sortie (sans re) ?`, "Ω", rs / (beta + 1), `Rout ≈ Rsource / (β + 1) = ${rs} / ${beta + 1} = ${fr(rs / (beta + 1))} Ω.`);
    } },
    { id: "bs-gain", palier: 2, make: (c) => choice(c, "Quel est le gain en tension d'un suiveur d'émetteur ?", "Presque 1", ["β", "−RC/RE", "0,6"], "La sortie recopie l'entrée moins 0,6 V : gain ≈ 1. Le suiveur gagne en courant, pas en tension."),
    },
    { id: "bs-ac", palier: 3, make: ({ pick }) => {
      const vcc = pick([10, 15, 20]);
      return numq(`Suiveur polarisé pour une sortie au repos à VCC / 2, VCC = ${vcc} V. Tension de base au repos ?`, "V", vcc / 2 + 0.6, `VE = ${vcc / 2} V, donc VB = ${vcc / 2} + 0,6 = ${fr(vcc / 2 + 0.6)} V : le pont de base vise cette valeur.`);
    } },
    { id: "bs-pushpull", palier: 3, make: (c) => choice(c, "Un push-pull NPN/PNP simple déforme les petits signaux autour de 0 V. Comment s'appelle ce défaut ?", "La distorsion de croisement", ["L'effet Early", "La saturation", "L'effet Miller"], "Entre −0,6 et +0,6 V, aucun des deux transistors ne conduit : il faut polariser les bases avec deux diodes."),
    },
  ],
  "b-source": [
    { id: "bc-ic", palier: 1, make: ({ pick }) => {
      const vb = pick([1.6, 2.6, 3.6, 5.6]), re = pick([100, 220, 470, 1000]);
      return numq(`Source de courant : base fixée à ${fr(vb)} V, RE = ${om(re)}. Courant dans la charge ?`, "mA", ((vb - 0.6) / re) * 1000, `IC ≈ IE = (VB − 0,6) / RE = ${fr(vb - 0.6)} / ${re} = ${fr((vb - 0.6) / re * 1000)} mA, quelle que soit la charge.`);
    } },
    { id: "bc-re", palier: 2, make: ({ pick }) => {
      const vb = pick([2.6, 3.6, 5.6]), ma = pick([5, 10, 20]);
      const re = (vb - 0.6) / (ma / 1000);
      return numq(`Base fixée à ${fr(vb)} V. Quelle RE pour ${ma} mA ?`, "Ω", re, `RE = (${fr(vb)} − 0,6) / ${fr(ma / 1000, 3)} = ${fr(re)} Ω.`);
    } },
    { id: "bc-comp", palier: 2, make: ({ pick }) => {
      const vcc = pick([12, 15]), vb = pick([2.6, 3.6]);
      return numq(`Source de courant sur ${vcc} V, base à ${fr(vb)} V. Tension maximale aux bornes de la charge (compliance), VCE(sat) ≈ 0,2 V ?`, "V", vcc - (vb - 0.6) - 0.2, `La charge dispose de VCC − VE − VCE(sat) = ${vcc} − ${fr(vb - 0.6)} − 0,2 = ${fr(vcc - vb + 0.6 - 0.2)} V.`);
    } },
    { id: "bc-mir", palier: 3, make: ({ pick }) => {
      const vcc = pick([12, 15]), r = pick([10000, 4700, 22000]);
      const i = (vcc - 0.6) / r;
      return numq(`Miroir de courant sur ${vcc} V, résistance de programmation ${om(r)}. Courant recopié ?`, "mA", i * 1000, `Iprog = (${vcc} − 0,6) / ${r} = ${fr(i * 1000)} mA ; le second transistor recopie ce courant.`);
    } },
    { id: "bc-early", palier: 3, make: (c) => choice(c, "Dans un miroir simple, le courant recopié augmente un peu avec la tension de sortie. Pourquoi ?", "L'effet Early : IC dépend légèrement de VCE", ["La température baisse", "β diminue", "La résistance de programmation chauffe"], "On l'atténue avec des résistances d'émetteur ou un miroir de Wilson."),
    },
    { id: "bc-led", palier: 3, make: (c) => choice(c, "Pourquoi alimenter une chaîne de LED par une source de courant plutôt que par une résistance ?", "Le courant reste le même quel que soit le nombre de LED ou la tension", ["C'est moins cher", "Les LED éclairent moins", "Il n'y a plus besoin d'alimentation"], "La source impose le courant : la luminosité ne dépend plus de la tension ni des seuils."),
    },
  ],
  "b-ec": [
    { id: "be-g", palier: 1, make: ({ pick }) => {
      const rc = pick([4700, 10000, 22000]), re = pick([470, 1000, 2200]);
      return numq(`Émetteur commun : RC = ${om(rc)}, RE = ${om(re)}. Gain en tension (en valeur absolue) ?`, "", rc / re, `G ≈ −RC / RE = −${fr(rc / re)}. Le signe − : la sortie est inversée.`);
    } },
    { id: "be-vc", palier: 1, make: ({ pick }) => {
      const [vcc, rc, ic] = pick<[number, number, number]>([[10, 4700, 1], [15, 10000, 0.5], [20, 10000, 1], [15, 4700, 2], [12, 4700, 1]]);
      return numq(`VCC = ${vcc} V, RC = ${om(rc)}, IC = ${ic} mA au repos. Tension de collecteur ?`, "V", vcc - rc * ic / 1000, `VC = VCC − RC × IC = ${vcc} − ${fr(rc * ic / 1000)} = ${fr(vcc - rc * ic / 1000)} V.`);
    } },
    { id: "be-rc", palier: 2, make: ({ pick }) => {
      const vcc = pick([10, 15, 20]), ic = pick([0.5, 1, 2]);
      const rc = (vcc / 2) / (ic / 1000);
      return numq(`On veut le collecteur au repos à VCC / 2 avec VCC = ${vcc} V et IC = ${ic} mA. RC ?`, "Ω", rc, `RC = (VCC / 2) / IC = ${vcc / 2} / ${fr(ic / 1000, 4)} = ${fr(rc)} Ω.`);
    } },
    { id: "be-re", palier: 2, make: ({ pick }) => {
      const rc = pick([10000, 4700]), g = pick([5, 10, 20]);
      return numq(`RC = ${om(rc)}, gain voulu ${g}. RE ?`, "Ω", rc / g, `RE = RC / G = ${rc} / ${g} = ${fr(rc / g)} Ω.`);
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
  ],
  "b-em": [
    { id: "bm-re", palier: 1, make: ({ pick }) => {
      const ic = pick([0.1, 0.5, 1, 2.5, 10]);
      return numq(`IC = ${fr(ic)} mA. Résistance intrinsèque d'émetteur re ?`, "Ω", 25 / ic, `re = 25 mV / IC = 25 / ${fr(ic)} = ${fr(25 / ic)} Ω (à température ambiante).`);
    } },
    { id: "bm-gm", palier: 1, make: ({ pick }) => {
      const ic = pick([0.5, 1, 2, 5]);
      return numq(`IC = ${ic} mA. Transconductance gm (en mA/V) ?`, "mA/V", ic / 0.025, `gm = IC / VT = ${ic} / 0,025 = ${fr(ic / 0.025)} mA/V.`);
    } },
    { id: "bm-dec", palier: 2, make: ({ pick }) => {
      const k = pick([10, 100, 1000]);
      return numq(`De combien VBE augmente-t-elle quand IC est multiplié par ${k} ?`, "mV", 60 * Math.log10(k), `Environ 60 mV par décade : ${Math.log10(k)} décade(s), soit ${fr(60 * Math.log10(k))} mV.`);
    } },
    { id: "bm-temp", palier: 2, make: ({ pick }) => {
      const dt = pick([10, 25, 50]);
      return numq(`À courant constant, VBE baisse d'environ 2,1 mV/°C. De combien baisse-t-elle pour +${dt} °C ?`, "mV", 2.1 * dt, `ΔVBE ≈ −2,1 × ${dt} = −${fr(2.1 * dt)} mV. D'où l'emballement thermique sans résistance d'émetteur.`);
    } },
    { id: "bm-ratio", palier: 3, make: ({ pick }) => {
      const dv = pick([18, 36, 60, 120]);
      return numq(`Deux transistors identiques, VBE différent de ${dv} mV. Rapport des courants de collecteur ?`, "", Math.pow(10, dv / 60), `IC1 / IC2 = 10^(ΔV / 60 mV) = 10^(${dv} / 60) = ${fr(Math.pow(10, dv / 60))}.`);
    } },
    { id: "bm-ge", palier: 3, make: ({ pick }) => {
      const ic = pick([1, 2]), re = pick([100, 220, 470]), rc = 10000;
      const r = 25 / ic;
      return numq(`RC = 10 kΩ, RE = ${re} Ω non découplée, IC = ${ic} mA. Gain précis en tenant compte de re ?`, "", rc / (re + r), `G = RC / (RE + re) = 10 000 / (${re} + ${fr(r)}) = ${fr(rc / (re + r))}.`);
    } },
    { id: "bm-why", palier: 3, make: (c) => choice(c, "Pourquoi ajoute-t-on une résistance d'émetteur à un étage à émetteur commun ?", "Pour stabiliser le gain et la polarisation malgré β, la température et re", ["Pour augmenter le gain", "Pour saturer le transistor", "Pour supprimer le condensateur de liaison"], "C'est de la contre-réaction locale : le gain ne dépend plus que de RC / RE."),
    },
  ],
  "b-cr": [
    { id: "bf-g", palier: 1, make: ({ pick }) => {
      const b = pick([0.1, 0.01, 0.05]);
      return numq(`Gain en boucle ouverte très grand, fraction de retour B = ${fr(b, 3)}. Gain en boucle fermée ?`, "", 1 / b, `G ≈ 1 / B = ${fr(1 / b)}.`);
    } },
    { id: "bf-exact", palier: 2, make: ({ pick }) => {
      const a = pick([100, 1000, 10000]), b = pick([0.1, 0.01]);
      return numq(`A = ${a}, B = ${fr(b, 3)}. Gain exact G = A / (1 + AB) ?`, "", a / (1 + a * b), `G = ${a} / (1 + ${fr(a * b)}) = ${fr(a / (1 + a * b))}.`);
    } },
    { id: "bf-div", palier: 2, make: ({ pick }) => {
      const r1 = pick([9000, 4700, 10000]), r2 = pick([1000, 1000, 2200]);
      return numq(`Retour par un diviseur ${om(r1)} (vers la sortie) et ${om(r2)} (vers la masse). Gain en boucle fermée (A très grand) ?`, "", 1 + r1 / r2, `B = ${r2} / (${r1} + ${r2}), donc G = 1 + R1 / R2 = ${fr(1 + r1 / r2)}.`);
    } },
    { id: "bf-desens", palier: 3, make: ({ pick }) => {
      const b = 0.01, a1 = pick([1000, 10000]);
      const g1 = a1 / (1 + a1 * b), g2 = (a1 / 2) / (1 + (a1 / 2) * b);
      return numq(`B = 0,01. A passe de ${a1} à ${a1 / 2} (transistor changé). Variation du gain en boucle fermée en % ?`, "%", (g1 - g2) / g1 * 100, `G passe de ${fr(g1)} à ${fr(g2)} : ${fr((g1 - g2) / g1 * 100)} % seulement, pour 50 % de variation de A.`);
    } },
    { id: "bf-why", palier: 1, make: (c) => choice(c, "Qu'apporte la contre-réaction négative ?", "Un gain stable, prévisible et plus linéaire", ["Plus de gain", "Une oscillation", "Moins de bande passante uniquement"], "On sacrifie du gain contre la précision : le résultat ne dépend plus que des résistances de retour."),
    },
    { id: "bf-zout", palier: 3, make: ({ pick }) => {
      const z = pick([1000, 5000]), ab = pick([100, 1000]);
      return numq(`Sortie de ${om(z)} en boucle ouverte, gain de boucle AB = ${ab}. Impédance de sortie en boucle fermée ?`, "Ω", z / (1 + ab), `Zout = Z / (1 + AB) = ${z} / ${1 + ab} = ${fr(z / (1 + ab))} Ω.`);
    } },
  ],
  "b-etage": [],
};
