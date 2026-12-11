/**
 * Le boss du niveau 4 ajouté avec la refonte « studio de la radio » (v4.50) : section 9, l'oscillateur de test.
 * Questions, schéma et montage inédits, propres au boss.
 */
import { measureSignal } from "@/engine/schema";
import { opPins } from "@/engine/breadboard";
import type { MontageCtx } from "../niveau-1/montages";
import type { BossContent } from "./types";
import { XP, alive, chk, fr, mc, nets, noDead, tail } from "./kit";

const fHz = (f: number) => (f >= 1000 ? `${fr(f / 1000, 2)} kHz` : `${fr(f, 0)} Hz`);
const amp = (c: MontageCtx) => { const u = alive(c, "opamp")[0]; return u ? { u, q: opPins(u) } : null; };
const powered = (c: MontageCtx, a: ReturnType<typeof amp>) => { const n = nets(c.board); return !!a && n(a.q.vp) === n("T+") && n(a.q.vn) === n("T-"); };
const resBetween = (c: MontageCtx, x: string, y: string) => {
  const n = nets(c.board);
  return alive(c, "resistor").filter((r) => (n(r.a) === n(x) && n(r.b) === n(y)) || (n(r.a) === n(y) && n(r.b) === n(x)));
};

export const BOSS_4_STUDIO: BossContent[] = [
  // ——— Section 9 · L'oscillateur de test ———
  {
    level: 4, chapter: 9, name: "Le Métronome", pitch: "Pas de générateur sur sa table : deux AOP qui se renvoient la balle, une rampe qui monte, une rampe qui descend, au hertz près.",
    quiz: [
      { question: "Le Métronome intègre un carré de ±10 V avec R = 10 kΩ et C = 100 nF. Pente de la rampe ?", options: ["10 V/ms", "1 V/ms", "100 V/ms", "0,1 V/ms"], answer: 0, explain: "10 V / (10 kΩ × 100 nF) = 10 V / 1 ms." },
      { question: "Dans son générateur, le trigger reçoit le triangle par R1 et sa propre sortie par R2. L'amplitude du triangle vaut :", options: ["Vsat × R1 / R2", "Vsat × R2 / R1", "Vsat", "Vsat / 2 toujours"], answer: 0, explain: "Le trigger bascule quand R1 et R2 se compensent sur l'entrée + : Vtri = Vsat R1 / R2." },
      { question: "R1 = 10 kΩ, R2 = 22 kΩ, sortie ±10,5 V. Crête du triangle ?", options: ["≈ 4,8 V", "≈ 23 V", "10,5 V", "≈ 2,2 V"], answer: 0, explain: "10,5 × 10 / 22." },
      { question: "La fréquence du générateur triangle-carré vaut :", options: ["R2 / (4 R C R1)", "1 / (6,28 × R × C)", "1 / (2,2 R C)", "R1 / (R2 R C)"], answer: 0, explain: "Demi-période : la rampe parcourt 2 Vsat R1/R2 à la pente Vsat / RC." },
      { question: "On double R2 seulement. Que devient le triangle ?", options: ["Deux fois plus petit et deux fois plus rapide", "Deux fois plus grand", "Inchangé", "Deux fois plus lent"], answer: 0, explain: "Amplitude en R1/R2, fréquence en R2/R1." },
      { question: "Pourquoi le triangle est-il fait de droites, et non d'arcs comme dans un oscillateur à relaxation ?", options: ["L'intégrateur charge son condensateur à courant constant", "Le trigger est plus rapide", "La résistance est plus grande", "L'AOP sature"], answer: 0, explain: "La masse virtuelle fixe le courant à Vsat / R." },
      { question: "Le carré du trigger bascule de 21 V. Avec un AOP à 0,5 V/µs, chaque front dure :", options: ["42 µs", "4,2 µs", "0,42 ms", "21 µs"], answer: 0, explain: "21 V / 0,5 V/µs." },
      { question: "Si l'on inverse les entrées du trigger, le générateur :", options: ["Se bloque, sortie collée à un rail", "Oscille deux fois plus vite", "Donne un sinus", "Ne change pas"], answer: 0, explain: "La boucle devient une contre-réaction : plus de basculement, la rampe va au rail." },
      { question: "Pour régler la fréquence sans changer l'amplitude, le Métronome touche :", options: ["R ou C de l'intégrateur", "R1 du trigger", "R2 du trigger", "Les rails"], answer: 0, explain: "Le rapport R1 / R2 fixe l'amplitude." },
      { question: "Pour un son de test à 1 kHz avec R2 / R1 = 2, il faut R C = :", options: ["0,5 ms", "1 ms", "0,25 ms", "2 ms"], answer: 0, explain: "f = R2 / (4 R C R1) = 2 / (4 R C) : R C = 0,5 ms." },
      { question: "Le relaxation à un AOP charge son condensateur par une résistance depuis la sortie. Sa tension suit :", options: ["Des arcs d'exponentielle", "Des droites", "Un sinus pur", "Un escalier"], answer: 0, explain: "Le courant baisse à mesure que le condensateur approche la sortie." },
    ],
    mission: {
      id: "boss-4-a9-m", level: 4, title: "Le générateur du son de test", client: "Le Métronome", difficulty: "difficile", chapitre: 9,
      radio: "Le Métronome n'a pas de générateur : deux AOP se renvoient la balle. L'un fait la rampe, l'autre décide quand elle fait demi-tour.",
      points: () => [
        "Monte le premier AOP en intégrateur.",
        "Monte le second en trigger de Schmitt non inverseur, attaqué par le triangle.",
        "Renvoie le carré du trigger sur l'intégrateur.",
        "Calcule le pont du trigger pour l'amplitude, puis R et C pour la fréquence.",
      ],
      lecons: ["4.9B", "4.9D", "4.9E"],
      brief: (v) => `Pas de générateur : deux TL071 en ±12 V. Le premier intègre, le second est un trigger de Schmitt non inverseur qui reçoit le triangle et renvoie sa sortie carrée sur l'intégrateur. Le triangle doit battre à ${fHz(v.p!.f)}, avec une crête fixée par le trigger. La pile ne sert que de référence de masse.`,
      specs: (v) => [`Triangle à ${fHz(v.p!.f)}, à 10 % près, mesuré à l'oscilloscope sur la sortie de l'intégrateur.`, "Crête à crête du triangle entre 6 et 14 V.", "Fréquence : f = R2 / (4 × R × C × R1), amplitude : tension de sortie du trigger × R1 / R2."],
      palette: { piles: 1, aop: 2, resistances: 3, condensateur: 1, oscillo: 1 },
      need: { pile: 1, aop: 2, condensateur: 1, oscillo: 1 }, minR: 3, logics: [() => ({})],
      time: (v) => ({ tEnd: 10 / v.p!.f, dt: 1 / (v.p!.f * 250) }),
      variants: [{ volts: 9, min: 0, max: 0, p: { f: 1000 } }, { volts: 9, min: 0, max: 0, p: { f: 500 } }, { volts: 9, min: 0, max: 0, p: { f: 2000 } }],
      extra: (c) => {
        if (!c.of("oscillo").length) return [chk(false, "", "Branche l'oscilloscope sur la sortie de l'intégrateur, pince à la masse.")];
        const sim = c.time();
        const y = (sim.scopes.find((s) => s.ch === 1) ?? sim.scopes[0])?.v;
        if (!y) return [chk(false, "", "L'oscilloscope ne voit rien : pointe sur la sortie de l'intégrateur.")];
        const m = measureSignal(tail(sim.t, 0.6), tail(y, 0.6));
        const f = c.v.p!.f;
        return [
          chk(m.freq > 0 && m.pp > 2, "Ça oscille.", "Rien n'oscille : le trigger doit recevoir le triangle sur son entrée +, et sa sortie doit revenir sur l'intégrateur par R."),
          chk(Math.abs(m.freq - f) <= 0.1 * f, `Triangle à ${fHz(m.freq)}.`, `Triangle à ${m.freq ? fHz(m.freq) : "aucune fréquence"} au lieu de ${fHz(f)} : f = R2 / (4 R C R1).`),
          chk(m.pp >= 6 && m.pp <= 14, `Crête à crête : ${fr(m.pp, 1)} V.`, `Crête à crête : ${fr(m.pp, 1)} V, pour 6 à 14 V : l'amplitude vaut 2 × 10,5 × R1 / R2.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-4-a9-e", level: 4, difficulty: "difficile", chapitre: 9,
      title: "Le métronome bicolore", client: "Le Métronome",
      radio: "Le Métronome veut un battement qu'on voit : deux LED qui s'allument à tour de rôle, sans personne pour les commander.",
      points: [
        "Place les seuils à 3 V et 6 V : trois 100 kΩ sur l'entrée +.",
        "Relie la sortie à l'entrée − par 100 kΩ, et l'entrée − au rail − par le 10 µF.",
        "Câble la LED verte de la sortie au rail −, la rouge du rail + à la sortie.",
        "Laisse battre : les deux LED s'allument à tour de rôle.",
      ],
      lecons: ["4.9C"],
      brief: "Oscillateur à relaxation sur le LM358, seuils à 3 et 6 V (trois 100 kΩ sur l'entrée + : vers le +, vers le −, vers la sortie), 100 kΩ de la sortie à l'entrée −, 10 µF de l'entrée − au rail −. Deux LED avec chacune 1 kΩ : la verte de la sortie au rail −, la rouge du rail + à la sortie. Elles doivent battre en alternance, au moins quatre éclats en tout.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 10000, 100000], leds: ["rouge", "vert"], caps: [10e-6, 100e-9], opamps: ["lm358" as const] },
      checks: (c) => {
        const a = amp(c), n = nets(c.board);
        const q = a?.q;
        const leds = alive(c, "led");
        const versMoins = !!q && leds.some((l) => (n(l.a) === n(q.out) || resBetween(c, q.out, l.a).length > 0) && n(l.b) === n("T-"));
        const versPlus = !!q && leds.some((l) => (n(l.a) === n("T+") || resBetween(c, "T+", l.a).length > 0) && (n(l.b) === n(q.out) || resBetween(c, l.b, q.out).length > 0));
        return [
          mc("LM358 alimenté", powered(c, a)),
          mc("Réaction positive : résistance de la sortie à l'entrée +", !!q && resBetween(c, q.out, q.inp).length > 0),
          mc("Condensateur sur l'entrée −", !!q && alive(c, "capacitor").some((k) => [n(k.a), n(k.b)].includes(n(q.inm)))),
          mc("Une LED de la sortie vers le rail −, une du rail + vers la sortie", versMoins && versPlus),
          mc("Au moins quatre éclats", (c.events?.blinks ?? 0) >= 4),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
];
