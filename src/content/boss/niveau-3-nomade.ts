/**
 * Les boss du niveau 3 ajoutés avec la refonte « radio nomade » (v4.47) : sections 2, 4, 6 et 9.
 * Questions, schémas et montages inédits, propres à chaque boss.
 */
import { bjtPins, type Sheet } from "@/engine/schema";
import { fetHoles, type Part } from "@/engine/breadboard";
import type { MontageCtx } from "../niveau-1/montages";
import type { BossContent } from "./types";
import { XP, alive, allClosed, chk, fV, fmA, litLeds, mA, mc, measured, near, nets, noDead, pointVolt } from "./kit";

const sgd = (p: Part) => fetHoles(p);
const fetsOf = (c: MontageCtx, t: Part["fet"]) => alive(c, "transistor").filter((p) => p.fet === t);
const resBetween = (c: MontageCtx, x: string, y: string, min = 0) => {
  const n = nets(c.board);
  return alive(c, "resistor").some((r) => (r.ohms ?? 0) >= min && ((n(r.a) === n(x) && n(r.b) === n(y)) || (n(r.a) === n(y) && n(r.b) === n(x))));
};
/** Le même schéma avec un autre JFET (tension de pincement différente, donc un autre IDSS). */
const withVp = (sheet: Sheet, vth: number): Sheet => ({ parts: sheet.parts.map((p) => (p.kind === "njfet" ? { ...p, vth } : p)) });

export const BOSS_3_NOMADE: BossContent[] = [
  // ——— Section 2 · L'antenne active ———
  {
    level: 3, chapter: 2, name: "L'Écho", pitch: "Il répète la grille sans un millivolt d'écart et sans lui prendre un électron. Deux JFET jumeaux, ou rien.",
    quiz: [
      { question: "L'Écho branche son fouet de 6 pF sur une entrée de 1 kΩ. À 1 MHz, le fouet vaut environ :", options: ["26 kΩ : l'entrée n'en garde presque rien", "6 Ω : tout passe", "1 kΩ : moitié-moitié", "6 MΩ : rien ne passe"], answer: 0, explain: "Xc = 1 / (2π × 10⁶ × 6 pF) ≈ 26 kΩ, face à 1 kΩ : il reste moins de 4 % du signal." },
      { question: "Un suiveur à JFET, grille à 2 V, VGS = −0,6 V au repos. La source est à :", options: ["2,6 V", "1,4 V", "2 V", "0,6 V"], answer: 0, explain: "VS = VG − VGS = 2 − (−0,6)." },
      { question: "gm = 5 mS et RS = 2 kΩ. Gain du suiveur ?", options: ["≈ 0,91", "10", "≈ 0,09", "1 exactement"], answer: 0, explain: "gm RS = 10 : 10 / 11." },
      { question: "Le même suiveur, à 5 mS, a une impédance de sortie d'environ :", options: ["200 Ω", "5 Ω", "2 kΩ", "20 kΩ"], answer: 0, explain: "Zout ≈ 1 / gm." },
      { question: "J2, grille reliée à sa source, sert de charge à J1. Vu du signal, J2 se comporte comme :", options: ["Une résistance très grande (source de courant)", "Un court-circuit", "Une diode passante", "Un condensateur"], answer: 0, explain: "Son courant ne dépend presque pas de sa tension : sa résistance dynamique est énorme." },
      { question: "J1 et J2 appariés : J1 fait passer le IDSS de J2. Son VGS vaut donc :", options: ["0 V", "VP", "−0,65 V", "VP / 2"], answer: 0, explain: "Même IDSS : J1 le passe avec la grille à sa source." },
      { question: "J2 a un IDSS de 3 mA, J1 de 6 mA, VP = −2 V pour les deux. L'écart source-grille de J1 vaut :", options: ["≈ 0,59 V", "0 V", "2 V", "≈ 1,41 V"], answer: 0, explain: "(1 − VGS/VP)² = 0,5 : 1 − VGS/VP ≈ 0,707, VGS ≈ −0,59 V, la source est 0,59 V au-dessus." },
      { question: "La résistance de grille de 10 MΩ et un fouet de 5 pF coupent sous :", options: ["≈ 3,2 kHz", "≈ 3,2 MHz", "≈ 32 Hz", "≈ 320 kHz"], answer: 0, explain: "1 / (2π × 10⁷ × 5 × 10⁻¹²) ≈ 3,2 kHz, loin sous les ondes moyennes." },
      { question: "Pourquoi pas un MOSFET à la place de J1 ?", options: ["Son seuil impose une polarisation de grille, et son oxyde craint les décharges du fouet", "Il ne conduit pas en alternatif", "Il amplifie trop", "Il ne supporte pas 12 V"], answer: 0, explain: "Le JFET conduit dès VGS = 0 : grille simplement à la masse. Et sa jonction encaisse mieux l'électricité statique." },
      { question: "Le module d'antenne tire 4 mA sur la batterie de 2 000 mAh, seul. Combien d'heures ?", options: ["500 h", "50 h", "8 000 h", "5 h"], answer: 0, explain: "2 000 / 4." },
      { question: "Pour protéger la grille du fouet, on ajoute :", options: ["Une petite résistance série et deux diodes vers les rails", "Un condensateur de 1 F", "Une zener de 50 V en série", "Rien, la grille est solide"], answer: 0, explain: "Les diodes écoulent les décharges, la résistance limite leur courant." },
    ],
    mission: {
      id: "boss-3-a2-m", level: 3, title: "Le suiveur sans décalage", client: "L'Écho", difficulty: "difficile", chapitre: 2,
      radio: "L'Écho veut une copie sans décalage, et sans rien prendre à la grille : deux JFET jumeaux, l'un sur l'autre.",
      points: () => [
        "Tiens la grille de J1 par un pont de très grandes résistances.",
        "Place J1 en suiveur, drain au +.",
        "Mets J2 sous sa source, grille reliée à sa source.",
        "Vérifie que la source de J1 recopie sa grille.",
      ],
      lecons: ["3.2C", "3.2F", "3.2H"],
      brief: (v) => `La grille du suiveur est tenue par un pont à très haute impédance, vers ${fV(v.p!.vg, 1)} sur la pile de ${v.volts} V. Sa source doit recopier la grille à 0,1 V près, sans résistance de source : la charge de J1 est un second JFET, grille reliée à sa source.`,
      specs: (v) => [`Grille de J1 à ${fV(v.p!.vg, 1)}, à 6 % près.`, "Source de J1 à moins de 0,1 V de sa grille.", "Les résistances du pont font 100 kΩ ou plus.", "Les deux JFET conduisent (en saturation)."],
      palette: { njfet: 2, resistances: 2 }, need: { njfet: 2 }, minR: 2, logics: [() => ({})],
      variants: [{ volts: 9, min: 0, max: 0, p: { vg: 4.5 } }, { volts: 12, min: 0, max: 0, p: { vg: 6 } }, { volts: 12, min: 0, max: 0, p: { vg: 4 } }],
      extra: (c) => {
        const js = c.of("njfet");
        const g = c.of("pile")[0];
        const gnd = g ? g.b : null;
        // J1 : celui dont le drain est au +.
        const hi = g ? c.node(g.a) : -1;
        const j1 = js.find((q) => c.node(bjtPins(q).c) === hi);
        if (!j1 || !gnd) return [chk(false, "", "Il faut un JFET dont le drain est au + : c'est le suiveur J1.")];
        const vg = pointVolt(c.sheet, c.v, j1.a, gnd);
        const vs = pointVolt(c.sheet, c.v, bjtPins(j1).e, gnd);
        const rs = c.of("resistance");
        const s = c.dc();
        return [
          chk(near(vg, c.v.p!.vg, 0.06), `Grille de J1 à ${fV(vg)}.`, `Grille de J1 à ${fV(vg)}, pour ${fV(c.v.p!.vg, 1)}.`),
          chk(Math.abs(vs - vg) <= 0.1, `La source recopie la grille : écart ${fV(Math.abs(vs - vg))}.`, `La source est à ${fV(vs)}, la grille à ${fV(vg)} : écart de ${fV(Math.abs(vs - vg))}. La charge de J1 doit être un JFET jumeau, grille sur sa source.`),
          chk(rs.length > 0 && rs.every((r) => (r.ohms ?? 0) >= 1e5), "Pont à haute impédance : 100 kΩ ou plus.", "Les résistances du pont doivent faire 100 kΩ ou plus : le fouet ne supporte rien."),
          chk(s.fets.length === 2 && s.fets.every((f) => f.region === "saturé"), "Les deux JFET sont en saturation.", "Un des JFET n'est pas en saturation : vérifie les tensions drain-source."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-3-a2-e", level: 3, difficulty: "difficile", chapitre: 2,
      title: "Les jumeaux de l'antenne", client: "L'Écho",
      radio: "L'Écho veut voir les jumeaux sur la plaque, et l'écart entre grille et source mesuré.",
      points: [
        "Pique J1, drain au rail +, grille tenue par deux résistances de 1 MΩ.",
        "Pique J2 sous la source de J1, grille et source au rail −.",
        "Mesure la tension de la grille de J1, puis celle de sa source.",
        "Compare-les.",
      ],
      lecons: ["3.2F", "3.2H"],
      brief: "Monte le suiveur compensé : J1, drain au rail +, grille tenue par deux résistances de 1 MΩ (une vers chaque rail). Sa source va au drain de J2, dont la grille et la source sont au rail −. Prouve au voltmètre que la source de J1 est à moins de 0,1 V de sa grille, et qu'elle se tient entre 4 et 5 V.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 10000, 100000, 1000000], leds: [], transistors: ["njfet", "njfet", "nmos"] },
      checks: (c) => {
        const n = nets(c.board);
        const js = fetsOf(c, "njfet").map(sgd);
        const j1 = js.find((p) => n(p.d) === n("T+"));
        const j2 = j1 ? js.find((p) => p !== j1 && n(p.d) === n(j1.s)) : undefined;
        return [
          mc("J1 : drain au rail +", !!j1),
          mc("Grille de J1 tenue par 1 MΩ vers chaque rail", !!j1 && resBetween(c, j1.g, "T+", 1e6) && resBetween(c, j1.g, "T-", 1e6)),
          mc("J2 sous J1, grille et source au rail −", !!j2 && n(j2.g) === n("T-") && n(j2.s) === n("T-")),
          mc("Écart source-grille de J1 mesuré : moins de 0,1 V", !!j1 && measured(c, "V", (v, a, b, pw) => pw && [a, b].includes(n(j1.s)) && [a, b].includes(n(j1.g)) && Math.abs(v) < 0.1)),
          mc("Source de J1 mesurée entre 4 et 5 V", !!j1 && measured(c, "V", (v, a, b, pw) => pw && a === n(j1.s) && b === n("T-") && v >= 4 && v <= 5)),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 4 · Le préampli d'antenne ———
  {
    level: 3, chapter: 4, name: "La Pente", pitch: "Il t'envoie trois JFET de la même référence, un faible, un moyen, un fort. Ton préampli doit marcher avec les trois.",
    quiz: [
      { question: "La Pente compare : bipolaire à 2 mA contre JFET à 2 mA (IDSS = 8 mA, VP = −2 V). Rapport des transconductances ?", options: ["≈ 20 en faveur du bipolaire", "≈ 2", "Égalité", "≈ 20 en faveur du JFET"], answer: 0, explain: "Bipolaire : 80 mS. JFET : 2 √(16) mA / 2 V = 4 mS." },
      { question: "MOSFET à ID = 10 mA, VGS − Vth = 0,5 V. gm ?", options: ["40 mS", "20 mS", "5 mS", "400 mS"], answer: 0, explain: "2 ID / (VGS − Vth) = 20 mA / 0,5 V." },
      { question: "Ampli source commune, RS entièrement découplée, gm = 4 mS, RD = 3,3 kΩ. Gain ?", options: ["≈ −13", "≈ −0,8", "≈ +13", "≈ −3,3"], answer: 0, explain: "−gm RD = −13,2 : sortie inversée." },
      { question: "Même ampli, mais 680 Ω de RS non découplés (1/gm = 250 Ω). Gain ?", options: ["≈ −3,5", "≈ −13", "≈ −4,9", "≈ −1"], answer: 0, explain: "RD / (RS + 1/gm) = 3 300 / 930." },
      { question: "Le drain d'un préampli à JFET est à 1,1 V sur 12 V, source à 0,9 V. Le JFET est probablement :", options: ["Sorti de la saturation : trop de courant pour RD", "Bloqué", "Parfaitement polarisé", "En avalanche"], answer: 0, explain: "VDS = 0,2 V : région ohmique, le gain s'effondre." },
      { question: "Cgd = 4 pF, gain −10. Capacité vue par la grille (effet Miller) ?", options: ["44 pF", "4 pF", "40 pF", "0,4 pF"], answer: 0, explain: "Cgd × (1 + |G|)." },
      { question: "Pourquoi relier la grille à la masse par 1 MΩ plutôt que par 1 kΩ ?", options: ["Pour ne pas charger la source du signal", "Pour polariser plus fort", "Pour augmenter gm", "Pour réduire le courant de drain"], answer: 0, explain: "La grille ne consomme rien : la seule charge vue par le signal est cette résistance." },
      { question: "Un JFET plus « fort » (IDSS plus grand) dans le même montage autopolarisé fait :", options: ["Plus de courant, donc un drain plus bas", "Moins de courant", "Exactement le même courant", "Un gain négatif devenu positif"], answer: 0, explain: "RS freine la hausse, sans l'annuler." },
      { question: "Pour placer le drain au repos, on vise en général :", options: ["Un peu au-dessus de la moitié de l'alimentation", "Le + exactement", "La masse", "0,65 V"], answer: 0, explain: "Il faut de la marge vers le haut et vers le bas, et le JFET doit garder |VP| entre drain et source." },
      { question: "Mettre deux étages de gain 5 à la suite plutôt qu'un de 25 permet :", options: ["De mieux garder les aigus (moins d'effet Miller par étage)", "De consommer moins", "D'éviter toute inversion", "De supprimer les condensateurs"], answer: 0, explain: "Chaque étage ne multiplie son Cgd que par 6, pas par 26." },
      { question: "Un étage source commune suivi d'un suiveur : la sortie totale est…", options: ["Inversée, à basse impédance", "En phase, à haute impédance", "Inversée deux fois", "Nulle"], answer: 0, explain: "Le suiveur ne réinverse pas : il ne fait que baisser l'impédance." },
    ],
    mission: {
      id: "boss-3-a4-m", level: 3, title: "Le préampli qui encaisse la dispersion", client: "La Pente", difficulty: "difficile", chapitre: 4,
      radio: "La Pente t'envoie trois JFET de la même référence : un faible, un moyen, un fort. Ton préampli doit marcher avec les trois.",
      points: () => [
        "Tiens la grille à la masse par une très grande résistance.",
        "Pose le point de repos du JFET moyen avec la résistance de source.",
        "Calcule la résistance de drain pour 7 V.",
        "Vérifie le montage avec le JFET faible, puis avec le fort.",
      ],
      lecons: ["3.4D", "3.4E"],
      brief: (v) => `Polarise un JFET en source commune sur ${v.volts} V : grille à la masse par une grande résistance, RS dans la source, RD dans le drain. Avec le JFET moyen (VP = −1,5 V), le drain doit se placer vers ${fV(v.p!.vd, 1)}. La Pente remplacera ensuite le JFET par un faible (VP = −1 V) puis un fort (VP = −2,5 V) : ton préampli doit rester en saturation avec les trois.`,
      specs: (v) => [`JFET moyen : drain à ${fV(v.p!.vd, 1)}, à 10 % près.`, "JFET faible et JFET fort : toujours en saturation.", "Grille à la masse par 1 MΩ ou plus.", "Trois résistances."],
      palette: { njfet: 1, resistances: 3 }, need: { njfet: 1 }, minR: 3, logics: [() => ({})],
      variants: [{ volts: 12, min: 0, max: 0, p: { vd: 7 } }, { volts: 9, min: 0, max: 0, p: { vd: 5.5 } }, { volts: 15, min: 0, max: 0, p: { vd: 9 } }],
      extra: (c) => {
        const q = c.of("njfet")[0];
        const gnd = c.of("pile")[0]?.b;
        if (!q || !gnd) return [];
        const vd = pointVolt(c.sheet, c.v, bjtPins(q).c, gnd);
        const reg = (vth: number) => {
          const s = c.dc();
          if (vth === -1.5) return s.fets[0]?.region;
          const sh = withVp(c.sheet, vth);
          // Simulation avec un autre exemplaire de JFET : on passe par le voltmètre virtuel pour le drain et la source.
          const d = pointVolt(sh, c.v, bjtPins(q).c, gnd), so = pointVolt(sh, c.v, bjtPins(q).e, gnd), g = pointVolt(sh, c.v, q.a, gnd);
          return d - so >= g - so - vth ? "saturé" : "ohmique";
        };
        const rg = c.of("resistance").some((r) => (r.ohms ?? 0) >= 1e6 && [c.node(r.a), c.node(r.b)].includes(c.node(q.a)));
        const faible = reg(-1), fort = reg(-2.5);
        return [
          chk(near(vd, c.v.p!.vd, 0.1), `JFET moyen : drain à ${fV(vd)}.`, `JFET moyen : drain à ${fV(vd)}, pour ${fV(c.v.p!.vd, 1)}. RS fixe le courant, RD place le drain.`),
          chk(faible === "saturé", "JFET faible : toujours en saturation.", "JFET faible : il sort de la saturation."),
          chk(fort === "saturé", "JFET fort : toujours en saturation.", "JFET fort : il sort de la saturation. Son courant est plus grand : RD le fait tomber trop bas. Augmente RS ou baisse RD."),
          chk(rg, "Grille à la masse par 1 MΩ ou plus.", "La grille doit aller à la masse par 1 MΩ ou plus."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-3-a4-e", level: 3, difficulty: "difficile", chapitre: 4,
      title: "Le point de repos du préampli", client: "La Pente",
      radio: "La Pente veut le point de repos de ton préampli, relevé sur la plaque.",
      points: [
        "Tiens la grille au rail − par 1 MΩ.",
        "Câble la résistance de source et celle de drain.",
        "Mesure la tension du drain.",
        "Mesure la tension entre source et grille.",
      ],
      lecons: ["3.4B", "3.4D"],
      brief: "Monte un JFET N en source commune : grille au rail − par 1 MΩ, une résistance de la source au rail −, une résistance du rail + au drain. Le drain doit se placer entre 4 et 6,5 V (mesure-le), et prouve au voltmètre que la source est entre 0,4 et 1,2 V au-dessus de la grille.",
      tips: [],
      start: [],
      tray: { resistors: [220, 470, 820, 1000, 2200, 4700, 10000, 1000000], leds: [], transistors: ["njfet", "nmos"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = fetsOf(c, "njfet")[0];
        const p = q ? sgd(q) : null;
        return [
          mc("Grille au rail − par 1 MΩ", !!p && resBetween(c, p.g, "T-", 1e6)),
          mc("Résistance de la source au rail −", !!p && resBetween(c, p.s, "T-", 100) && n(p.s) !== n("T-")),
          mc("Résistance du rail + au drain", !!p && resBetween(c, p.d, "T+", 100)),
          mc("Drain mesuré entre 4 et 6,5 V", !!p && measured(c, "V", (v, a, b, pw) => pw && a === n(p.d) && b === n("T-") && v >= 4 && v <= 6.5)),
          mc("Source 0,4 à 1,2 V au-dessus de la grille (mesuré)", !!p && measured(c, "V", (v, a, b, pw) => pw && a === n(p.s) && b === n(p.g) && v >= 0.4 && v <= 1.2)),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 6 · L'éclairage du cadran ———
  {
    level: 3, chapter: 6, name: "Le Cadran", pitch: "Une logique qui ne sort que quelques volts, une lampe qui veut tout. Entre les deux, un MOSFET qui doit s'ouvrir en grand, ou griller lentement.",
    quiz: [
      { question: "Le Cadran annonce un MOSFET « VGS(th) = 1,5 V ». À 1,8 V de grille, il est :", options: ["À peine entrouvert", "Grand ouvert", "Bloqué net", "Détruit"], answer: 0, explain: "Le seuil est mesuré à quelques centaines de µA : 0,3 V au-dessus, il conduit encore très peu." },
      { question: "RDS(on) = 25 mΩ à 4,5 V, rien n'est garanti à 2,5 V. Ta logique sort 3,3 V :", options: ["Il faut un modèle garanti à 2,5 V ou vérifier la courbe", "Aucun problème, 25 mΩ", "Il sera bloqué", "Il faut une grille négative"], answer: 0, explain: "Entre les points garantis, seule la courbe typique renseigne, sans promesse." },
      { question: "Lampe de 2 W sur 12 V, MOSFET de 1,5 Ω mal ouvert. Pertes dans le MOSFET ?", options: ["≈ 42 mW", "≈ 2 W", "≈ 0,25 W", "≈ 4 mW"], answer: 0, explain: "I ≈ 0,167 A ; P = 0,028 × 1,5 ≈ 42 mW." },
      { question: "Avec RDS(on) qui gagne 50 % à chaud, 2 A et 20 mΩ à froid, les pertes à chaud valent :", options: ["0,12 W", "0,08 W", "0,04 W", "0,8 W"], answer: 0, explain: "4 × 0,03 = 0,12 W." },
      { question: "MLI à 25 %, lampe de 160 mA. Courant moyen ?", options: ["40 mA", "120 mA", "160 mA", "25 mA"], answer: 0, explain: "D × I." },
      { question: "Qg = 15 nC, la grille reçoit 5 mA. Durée d'un front ?", options: ["3 µs", "75 µs", "0,33 µs", "15 µs"], answer: 0, explain: "Qg / Ig." },
      { question: "12 V, 0,5 A, fronts de 3 µs, MLI à 10 kHz. Pertes de commutation ?", options: ["≈ 0,18 W", "≈ 18 mW", "≈ 1,8 W", "≈ 0,018 mW"], answer: 0, explain: "V × I × t × f = 12 × 0,5 × 3 µs × 10 000." },
      { question: "La 100 Ω en série dans la grille :", options: ["Limite la pointe de courant et calme les oscillations", "Bloque le MOSFET au repos", "Règle le courant de la lampe", "Protège la lampe"], answer: 0, explain: "La résistance de rappel, elle, est la 100 kΩ vers la source." },
      { question: "Le cadran scintille quand on bouge la tête. La MLI tourne à 80 Hz. On :", options: ["Monte la fréquence à quelques kHz", "Baisse le rapport cyclique", "Ajoute une résistance de rappel", "Prend un MOSFET P"], answer: 0, explain: "L'œil en mouvement voit le hachage sous quelques centaines de Hz." },
      { question: "Une diode interne entre drain et source d'un MOSFET N conduit quand :", options: ["Le drain passe sous la source", "La grille dépasse le seuil", "Le courant dépasse ID max", "Jamais"], answer: 0, explain: "Elle est en inverse en fonctionnement normal, en direct si le drain descend sous la source." },
      { question: "Le cadran à 30 % fait gagner combien d'heures, radio à 80 mA, cadran à 160 mA, batterie 2 000 mAh ?", options: ["≈ 7,5 h", "≈ 1 h", "≈ 25 h", "Rien"], answer: 0, explain: "2 000 / 128 ≈ 15,6 h contre 2 000 / 240 ≈ 8,3 h." },
    ],
    mission: {
      id: "boss-3-a6-m", level: 3, title: "La lampe du cadran, à tension logique", client: "Le Cadran", difficulty: "difficile", chapitre: 6,
      radio: "Le Cadran n'a que quelques volts de commande, comme une logique. Ton MOSFET doit pourtant s'ouvrir en grand, ou il grillera lentement.",
      points: () => [
        "Place la lampe dans le drain, la source à la masse.",
        "Calcule le pont qui donne 3 à 5 V à la grille, bouton fermé.",
        "Ajoute la résistance qui tient la grille à la masse, bouton ouvert.",
        "Vérifie la tension entre drain et source, lampe allumée.",
      ],
      lecons: ["3.6B", "3.6C"],
      brief: (v) => `La lampe du cadran (${v.volts} V) se commute côté bas par un MOSFET N. Un bouton, alimenté par la pile de ${v.volts} V, imite la sortie logique : par un pont, il doit donner à la grille entre 3 et 5 V, pas plus. Quand il est relâché, une résistance de rappel tient la grille à la masse.`,
      specs: () => ["Bouton fermé : lampe allumée. Ouvert : éteinte.", "Bouton fermé : VGS entre 3 et 5 V.", "MOSFET grand ouvert : moins de 0,3 V entre drain et source.", "Une résistance de 47 kΩ au moins entre grille et source.", "Le bouton porte 0,2 mA au plus."],
      palette: { lampe: 1, inter: 1, nmos: 1, resistances: 3 }, need: { lampe: 1, inter: 1, nmos: 1 }, minR: 2,
      logics: [(s) => ({ lampe: s[0] })],
      variants: [{ volts: 12, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }, { volts: 15, min: 0, max: 0 }],
      extra: (c) => {
        const closed = allClosed(c);
        const N = c.of("nmos")[0];
        if (!N) return [];
        const { c: d, e: s } = bjtPins(N);
        const vgs = pointVolt(c.sheet, c.v, N.a, s, { closed });
        const vds = Math.abs(pointVolt(c.sheet, c.v, d, s, { closed }));
        const st = c.dc({ closed });
        const isw = Math.max(0, ...c.of("inter").map((p) => Math.abs(st.currents[p.id] ?? 0)));
        const rappel = c.of("resistance").some((r) => (r.ohms ?? 0) >= 47000 && [c.node(r.a), c.node(r.b)].includes(c.node(N.a)) && [c.node(r.a), c.node(r.b)].includes(c.node(s)));
        return [
          chk(vgs >= 3 && vgs <= 5, `Bouton fermé : VGS = ${fV(vgs)}.`, `Bouton fermé : VGS = ${fV(vgs)}, pour 3 à 5 V. Un pont entre le bouton et la grille.`),
          chk(vds < 0.3, `MOSFET grand ouvert : VDS = ${fV(vds)}.`, `VDS = ${fV(vds)} : le MOSFET n'est pas assez ouvert.`),
          chk(rappel, "Résistance de rappel entre grille et source.", "Il faut une résistance de 47 kΩ au moins entre grille et source : bouton relâché, la grille ne doit pas flotter."),
          chk(isw <= 0.2, `Le bouton porte ${fmA(isw)}.`, `Le bouton porte ${fmA(isw)}, pour 0,2 mA au plus.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-3-a6-e", level: 3, difficulty: "difficile", chapitre: 6,
      title: "Grand ouvert à quatre volts", client: "Le Cadran",
      radio: "Le Cadran veut la preuve sur la plaque : quatre volts sur la grille, et presque rien entre drain et source.",
      points: [
        "Câble la LED et sa résistance dans le drain.",
        "Donne 3 à 5 V à la grille par un pont depuis le rail +.",
        "Ajoute la résistance entre grille et source.",
        "Mesure la tension entre grille et source, puis entre drain et source.",
      ],
      lecons: ["3.6B", "3.6C"],
      brief: "Une LED rouge et 470 Ω dans le drain d'un MOSFET N, source au rail −. Sa grille reçoit entre 3 et 5 V par un pont depuis le rail + (comme une sortie logique), et une résistance de 47 kΩ au moins la relie à la source. Mesure VGS (3 à 5 V) et VDS (moins de 0,2 V) : le MOSFET est grand ouvert.",
      tips: [],
      start: [],
      tray: { resistors: [470, 1000, 4700, 10000, 22000, 47000, 100000], leds: ["rouge"], transistors: ["nmos", "pmos"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = fetsOf(c, "nmos")[0];
        const p = q ? sgd(q) : null;
        const led = litLeds(c)[0];
        return [
          mc("Source au rail −", !!p && n(p.s) === n("T-")),
          mc("Résistance du rail + à la grille", !!p && resBetween(c, p.g, "T+", 100)),
          mc("Rappel de 47 kΩ au moins entre grille et source", !!p && resBetween(c, p.g, p.s, 47000)),
          mc("LED rouge allumée (10 à 20 mA)", !!led && mA(c, led.id) >= 10 && mA(c, led.id) <= 20),
          mc("VGS mesuré entre 3 et 5 V", !!p && measured(c, "V", (v, a, b, pw) => pw && a === n(p.g) && b === n(p.s) && v >= 3 && v <= 5)),
          mc("VDS mesuré sous 0,2 V", !!p && measured(c, "V", (v, a, b, pw) => pw && a === n(p.d) && b === n(p.s) && v >= 0 && v < 0.2)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 9 · L'accord motorisé ———
  {
    level: 3, chapter: 9, name: "Le Frein", pitch: "Lancer un moteur, tout le monde sait. L'arrêter net sur la station, sans jamais court-circuiter la batterie, c'est son métier.",
    quiz: [
      { question: "Le Frein coupe en 0,5 µs un moteur de 3 mH à 0,2 A. Surtension ?", options: ["1 200 V", "6 V", "120 V", "0,3 V"], answer: 0, explain: "L di/dt = 3 mH × 0,2 / 0,5 µs." },
      { question: "Énergie stockée dans 3 mH à 0,2 A ?", options: ["60 µJ", "0,6 mJ", "6 µJ", "0,3 mJ"], answer: 0, explain: "½ L I² = 0,5 × 0,003 × 0,04." },
      { question: "Dans un demi-pont P en haut, N en bas, grilles reliées, grille au + :", options: ["N passant, P bloqué : sortie à la masse", "P passant : sortie au +", "Les deux passants", "Les deux bloqués"], answer: 0, explain: "C'est un inverseur CMOS de puissance." },
      { question: "Moteur entre la sortie d'un demi-pont et la masse. Sortie à la masse, moteur lancé :", options: ["Il est court-circuité par le N : il freine", "Il accélère", "Il continue en roue libre sans freiner", "La batterie est en court-circuit"], answer: 0, explain: "Ses deux bornes sont reliées : sa propre tension fait circuler un courant qui le freine." },
      { question: "Le moteur lancé produit 9 V ; bobinage de 6 Ω. Courant de freinage initial ?", options: ["1,5 A", "54 A", "0,67 A", "15 A"], answer: 0, explain: "E / R." },
      { question: "Le P met 150 ns à se bloquer, le N 40 ns à s'ouvrir. Temps mort minimal ?", options: ["110 ns", "190 ns", "40 ns", "0"], answer: 0, explain: "Il faut que le P soit bloqué avant que le N conduise." },
      { question: "Driver de 12 V, Rg = 4,7 Ω. Pointe de courant de grille ?", options: ["≈ 2,6 A", "≈ 0,39 A", "≈ 56 A", "≈ 26 mA"], answer: 0, explain: "12 / 4,7." },
      { question: "Qg = 45 nC, courant moyen de grille 1,5 A. Durée d'une commutation ?", options: ["30 ns", "3 µs", "67 ns", "300 ns"], answer: 0, explain: "45 nC / 1,5 A." },
      { question: "Les quatre MOSFET d'un pont bloqués, moteur lancé : le courant du moteur passe par…", options: ["Les diodes internes, vers la batterie", "Nulle part, il s'arrête net", "Les grilles", "Le driver"], answer: 0, explain: "C'est la roue libre : les diodes internes rendent l'énergie à l'alimentation." },
      { question: "La conduction croisée se reconnaît à :", options: ["Un MOSFET qui chauffe surtout pendant les changements de sens", "Un moteur qui tourne à l'envers", "Une grille à 0 V", "Une batterie qui charge"], answer: 0, explain: "Le haut et le bas d'une branche se chevauchent à chaque commutation." },
      { question: "Pourquoi une résistance de rappel sur les grilles reliées du demi-pont ?", options: ["Pour imposer un état sûr (moteur freiné) si la commande est débranchée", "Pour accélérer le moteur", "Pour limiter le courant du moteur", "Pour charger la batterie"], answer: 0, explain: "Des grilles en l'air pourraient entrouvrir P et N en même temps." },
    ],
    mission: {
      id: "boss-3-a9-m", level: 3, title: "Le demi-pont qui freine", client: "Le Frein", difficulty: "difficile", chapitre: 9,
      radio: "Le Frein ne veut pas seulement lancer le moteur : il veut l'arrêter net, sans jamais court-circuiter la batterie.",
      points: () => [
        "Place le MOSFET P en haut et le N en bas, drains reliés sur le moteur.",
        "Relie les deux grilles, et tire-les au + par une résistance.",
        "Fais tirer les grilles à la masse par le bouton.",
        "Vérifie les deux états : marche, puis frein.",
      ],
      lecons: ["3.9C", "3.9G"],
      brief: (v) => `Le moteur d'accord (${v.volts} V) va de la sortie d'un demi-pont à la masse : un MOSFET P en haut, un N en bas, drains reliés, grilles reliées. Une résistance tire les grilles au + : le N conduit et court-circuite le moteur, qui freine. Le bouton tire les grilles à la masse : le P conduit, le moteur tourne.`,
      specs: (v) => ["Bouton fermé : moteur en marche. Ouvert : moteur freiné.", "Bouton ouvert : le N est grand ouvert (VGS ≥ 80 % de la pile), le P bloqué.", "Jamais de court-circuit de la pile.", `Le bouton porte 0,2 mA au plus. Pile de ${v.volts} V.`],
      palette: { moteur: 1, inter: 1, nmos: 1, pmos: 1, resistances: 2 }, need: { moteur: 1, inter: 1, nmos: 1, pmos: 1 }, minR: 1,
      logics: [(s) => ({ moteur: s[0] })],
      variants: [{ volts: 12, min: 0, max: 0 }, { volts: 9, min: 0, max: 0 }, { volts: 15, min: 0, max: 0 }],
      extra: (c) => {
        const P = c.of("pmos")[0], N = c.of("nmos")[0], sw = c.of("inter")[0];
        if (!P || !N || !sw) return [];
        const open = { [sw.id]: false }, closed = { [sw.id]: true };
        const vgsN = pointVolt(c.sheet, c.v, N.a, bjtPins(N).e, { closed: open });
        const vgsP = Math.abs(pointVolt(c.sheet, c.v, P.a, bjtPins(P).e, { closed: open }));
        const sOpen = c.dc({ closed: open }), sClosed = c.dc({ closed });
        const isw = Math.abs(sClosed.currents[sw.id] ?? 0);
        return [
          chk(vgsN >= 0.8 * c.v.volts, `Bouton ouvert : VGS du N = ${fV(vgsN)}, il freine.`, `Bouton ouvert : VGS du N = ${fV(vgsN)}. Les grilles doivent être tirées au + pour freiner.`),
          chk(vgsP <= 1, "Bouton ouvert : le P est bloqué.", `Bouton ouvert : le P a |VGS| = ${fV(vgsP)}, il conduit encore.`),
          chk(!sOpen.short && !sClosed.short, "Aucun court-circuit, dans aucune position.", "La pile est en court-circuit dans une position : P et N conduisent ensemble."),
          chk(isw <= 0.2, `Le bouton porte ${fmA(isw)}.`, `Le bouton porte ${fmA(isw)}, pour 0,2 mA au plus : une plus grande résistance de rappel.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-3-a9-e", level: 3, difficulty: "difficile", chapitre: 9,
      title: "Le demi-pont CMOS", client: "Le Frein",
      radio: "Le Frein veut le demi-pont sur la plaque, et sa sortie mesurée dans les deux états.",
      points: [
        "Pique le MOSFET P, source au rail +, et le N, source au rail −.",
        "Relie les drains, relie les grilles, et tire les grilles au rail +.",
        "Branche la LED et sa résistance de la sortie au rail −.",
        "Mesure la sortie, grilles au rail −, puis fil retiré.",
      ],
      lecons: ["3.9B", "3.9C"],
      brief: "Monte un demi-pont : MOSFET P, source au rail + ; MOSFET N, source au rail − ; drains reliés (la sortie), grilles reliées et tirées au rail + par 47 kΩ au moins. Une LED rouge et 470 Ω de la sortie au rail − jouent le moteur. Grilles reliées au rail − par un fil : mesure la sortie (plus de 8 V). Retire ce fil : mesure-la de nouveau (moins de 0,3 V).",
      tips: [],
      start: [],
      tray: { resistors: [470, 1000, 10000, 47000, 100000], leds: ["rouge"], transistors: ["pmos", "nmos", "njfet"] },
      checks: (c) => {
        const n = nets(c.board);
        const P = fetsOf(c, "pmos")[0], N = fetsOf(c, "nmos")[0];
        const p = P ? sgd(P) : null, q = N ? sgd(N) : null;
        const out = p && q && n(p.d) === n(q.d) ? n(p.d) : null;
        return [
          mc("P : source au rail +", !!p && n(p.s) === n("T+")),
          mc("N : source au rail −", !!q && n(q.s) === n("T-")),
          mc("Drains reliés, grilles reliées", !!out && !!p && !!q && n(p.g) === n(q.g)),
          mc("Grilles tirées au rail + par 47 kΩ au moins", !!p && resBetween(c, p.g, "T+", 47000)),
          mc("Sortie haute mesurée (plus de 8 V)", !!out && measured(c, "V", (v, a, b, pw) => pw && a === out && b === n("T-") && v > 8)),
          mc("Sortie basse mesurée (moins de 0,3 V)", !!out && measured(c, "V", (v, a, b, pw) => pw && a === out && b === n("T-") && v >= 0 && v < 0.3)),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
];
