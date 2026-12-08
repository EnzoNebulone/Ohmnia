/**
 * Les challenges : de gros cahiers des charges, multi-niveaux, à résoudre en deux phases.
 * 1. Le schéma, sur une grande feuille, avec toutes les pièces connues à ce niveau.
 * 2. Le câblage sur l'établi 3D, plaque vide, bac complet.
 * Aucun corrigé imposé : la correction vérifie le comportement (engine/challenge.ts).
 */
import { boardRig, gradeChallenge, sheetRig, starsOf, type Challenge, type Env } from "@/engine/challenge";
import type { ConceptionMission, Palette } from "@/engine/conceptions";
import type { Board, Q3, Q8 } from "@/engine/breadboard";
import type { Montage } from "@/content/niveau-1/montages";

const FROID_CHAUD: Env[] = [{ hot: false, dark: false }, { hot: true, dark: false }];
/** Pile neuve (9,6 V) et pile usée (7,5 V) : le montage doit tenir sur toute la vie de la pile. */
const PILES: Env[] = [{ hot: false, dark: false, volts: 9.6 }, { hot: false, dark: false, volts: 7.5 }];
const PILES_CHAUD: Env[] = PILES.flatMap((e) => [e, { ...e, hot: true }]);

/** Niveau 1 seulement pour le moment : ni transistor, ni AOP. La thermistance, le relais, la zener et la loi d'Ohm font tout. */
export const CHALLENGES: Challenge[] = [
  {
    id: "guirlande", level: 1,
    title: "La guirlande du marché de Noël", client: "Comité des fêtes de Saint-Aubin",
    pitch: "Treize LED, une seule pile, un budget de courant serré : il va falloir mettre des LED en série.",
    story: "Le comité veut une guirlande sur pile pour le sapin de la place : douze LED de couleur et une étoile blanche au sommet. Elle doit briller pareil avec une pile neuve (9,6 V) et en fin de vie (7,5 V), sans vider la pile en une soirée. Douze LED chacune sur sa résistance, c'est trop gourmand : à toi de trouver mieux.",
    specs: [
      "4 LED rouges, 4 jaunes, 4 vertes et 1 LED blanche (l'étoile), toutes allumées.",
      "Chaque LED reçoit entre 5 et 20 mA, avec la pile neuve (9,6 V) comme avec la pile usée (7,5 V).",
      "La pile ne fournit jamais plus de 70 mA.",
      "Tout le courant de la pile passe par un fusible.",
    ],
    outputs: [{ key: "led:rouge", count: 4, name: "LED rouges" }, { key: "led:jaune", count: 4, name: "LED jaunes" }, { key: "led:vert", count: 4, name: "LED vertes" }, { key: "led:blanc", count: 1, name: "LED blanche" }],
    envs: PILES,
    want: () => ({ "led:rouge": true, "led:jaune": true, "led:vert": true, "led:blanc": true }),
    led: [5, 20], maxMA: 70, fuse: true, needs: { fusible: 1 },
    size: { parts: 22, wires: 24 },
    tips: [
      "Une LED rouge seule sur 1 kΩ consomme déjà 7 mA avec la pile neuve. Treize comme ça dépassent le budget.",
      "Deux LED en série partagent le même courant : un seul courant pour deux lumières. Calcule R avec la somme de leurs tensions de seuil.",
      "Vérifie les deux piles : la résistance doit laisser au moins 5 mA à 7,5 V, et au plus 20 mA à 9,6 V.",
    ],
    xpPerStar: 100,
  },
  {
    id: "local-radio", level: 1,
    title: "L'alarme du local radio", client: "Radio-club de la vallée",
    pitch: "Une thermistance, un relais et un seul contact : surveiller la chaleur sans le moindre transistor.",
    story: "Le local de l'émetteur chauffe l'été. Le club veut un boîtier d'alarme autonome sur une pile de 9 V, sans aucun transistor : la thermistance décide, le relais exécute. Personne ne te donne le schéma : à toi de choisir les pièces et de tout câbler.",
    specs: [
      "Un voyant jaune « sous tension », allumé en permanence.",
      "À 25 °C : un voyant vert « tout va bien » allumé, la sirène muette, le gyrophare éteint.",
      "À 60 °C : le voyant vert s'éteint, le gyrophare (3 LED rouges, chacune sur sa propre branche) s'allume et le buzzer sonne.",
      "Chaque LED allumée reçoit entre 5 et 20 mA.",
      "Tout le courant de la pile passe par un fusible.",
      "La bobine du relais a sa diode de roue libre.",
      "La pile ne fournit jamais plus de 150 mA.",
    ],
    outputs: [{ key: "led:jaune", count: 1, name: "LED jaune" }, { key: "led:vert", count: 1, name: "LED verte" }, { key: "led:rouge", count: 3, name: "LED rouges" }, { key: "buzzer", count: 1, name: "buzzer" }],
    envs: FROID_CHAUD,
    want: (e) => ({ "led:jaune": true, "led:vert": !e.hot, "led:rouge": e.hot, buzzer: e.hot }),
    led: [5, 20], maxMA: 150, fuse: true, flyback: true, independent: ["led:rouge"], needs: { relais: 1, ctn: 1 },
    size: { parts: 17, wires: 22 },
    tips: [
      "Une CTN de 10 kΩ ne laisse presque rien passer dans une bobine de 200 Ω. Cherche une CTN du même ordre que la bobine, et calcule la tension qui reste à la bobine à 25 °C et à 60 °C.",
      "Le relais n'a qu'un contact, ouvert au repos. Branché entre la masse et le retour commun du gyrophare et du buzzer, il ne leur donne la masse que quand il colle. Reste à éteindre le vert à ce moment-là : une diode peut tirer son anode vers ce retour.",
      "La diode de roue libre se monte en inverse aux bornes de la bobine : cathode côté +.",
    ],
    xpPerStar: 130,
  },
  {
    id: "voilier", level: 1,
    title: "Le tableau de bord du voilier", client: "Yann, skipper de L'Albatros",
    pitch: "Détecter une batterie faible avec une zener et un relais : un comparateur de tension sans électronique active.",
    story: "Sur le voilier, une batterie à plat en pleine nuit, c'est le danger. Yann veut un petit tableau sur pile : les feux de navigation, et deux voyants qui disent si la batterie est pleine (9,6 V) ou faible (7,5 V). Une diode zener ne conduit en inverse qu'au-delà de sa tension : c'est elle qui fera le seuil.",
    specs: [
      "Pile pleine (9,6 V) : le voyant vert « batterie OK » allumé, le voyant rouge « batterie faible » éteint.",
      "Pile faible (7,5 V) : le voyant rouge allumé, le vert éteint.",
      "4 LED blanches de feux de navigation, chacune sur sa propre branche, allumées dans les deux cas.",
      "Chaque LED allumée reçoit entre 5 et 20 mA.",
      "Au moins un relais et une diode zener, et la diode de roue libre sur chaque bobine.",
      "Tout le courant de la pile passe par un fusible. La pile ne fournit jamais plus de 150 mA.",
    ],
    outputs: [{ key: "led:vert", count: 1, name: "LED verte" }, { key: "led:rouge", count: 1, name: "LED rouge" }, { key: "led:blanc", count: 4, name: "LED blanches" }],
    envs: PILES,
    want: (e) => ({ "led:vert": (e.volts ?? 9) > 9, "led:rouge": (e.volts ?? 9) < 9, "led:blanc": true }),
    led: [5, 20], maxMA: 150, fuse: true, flyback: true, independent: ["led:blanc"], needs: { relais: 1, zener: 1 },
    size: { parts: 20, wires: 24 },
    tips: [
      "Une zener en série avec la bobine retranche sa tension : la bobine ne reçoit que ce qui dépasse. Cherche le couple zener et relais qui colle à 9,6 V mais pas à 7,5 V.",
      "Un relais 5 V colle dès 3,5 V et sa bobine fait environ 62 Ω. Il grille au-delà d'une fois et demie sa tension.",
      "Le voyant rouge doit s'éteindre quand le relais colle : son contact peut court-circuiter la LED. Le voyant vert, lui, peut passer par le contact… ou avoir son propre seuil zener.",
    ],
    xpPerStar: 150,
  },
  {
    id: "couveuse", level: 1,
    title: "La couveuse", client: "Ferme pédagogique des Trois Chênes",
    pitch: "Un thermostat qui doit tenir avec une pile neuve comme usée : le réglage du relais devient un vrai calcul.",
    story: "Les œufs doivent rester au chaud, mais jamais cuire. La couveuse de démonstration tourne sur pile : le chauffage (figuré par trois LED rouges) marche tant qu'il fait frais et se coupe quand la thermistance atteint 60 °C. Le piège : une pile neuve donne 9,6 V, une pile usée 7,5 V, et le thermostat doit basculer au bon moment dans les deux cas.",
    specs: [
      "Un voyant jaune « sous tension », allumé en permanence.",
      "À 25 °C : le chauffage (3 LED rouges, chacune sur sa propre branche) est allumé, le voyant vert éteint, le buzzer muet.",
      "À 60 °C : le chauffage s'éteint, le voyant vert « température atteinte » s'allume et le buzzer sonne.",
      "Tout cela avec la pile neuve (9,6 V) et avec la pile usée (7,5 V).",
      "Chaque LED allumée reçoit entre 5 et 20 mA, et aucune résistance ne chauffe au-delà de 0,25 W.",
      "Tout le courant de la pile passe par un fusible, la bobine a sa diode de roue libre, et la pile ne fournit jamais plus de 200 mA.",
    ],
    outputs: [{ key: "led:jaune", count: 1, name: "LED jaune" }, { key: "led:rouge", count: 3, name: "LED rouges" }, { key: "led:vert", count: 1, name: "LED verte" }, { key: "buzzer", count: 1, name: "buzzer" }],
    envs: PILES_CHAUD,
    want: (e) => ({ "led:jaune": true, "led:rouge": !e.hot, "led:vert": e.hot, buzzer: e.hot }),
    led: [5, 20], maxMA: 200, fuse: true, flyback: true, independent: ["led:rouge"], needs: { relais: 1, ctn: 1 },
    size: { parts: 22, wires: 28 },
    tips: [
      "Avec une CTN de 100 Ω et une bobine de 9 V, le relais colle déjà à 25 °C quand la pile est neuve. Il faut une bobine plus petite et une résistance en série pour placer le seuil.",
      "Écris les deux conditions : à 25 °C et 9,6 V la bobine reste sous son seuil ; à 60 °C et 7,5 V elle le dépasse. La résistance série se trouve entre les deux.",
      "Le contact, fermé, peut court-circuiter le point qui alimente les trois LED rouges. La résistance qui alimente ce point reçoit alors toute la tension de la pile : U²/R doit rester sous 0,25 W. Deux résistances en série se partagent la chaleur.",
    ],
    xpPerStar: 180,
  },
];

export const challengeById = (id: string) => CHALLENGES.find((c) => c.id === id);
export const schemaId = (c: Challenge) => `ch-${c.id}`;
export const etabliId = (c: Challenge) => `ch-${c.id}-etabli`;

/** Toutes les pièces connues à ce niveau, sur la feuille de schéma. */
export function sandboxPalette(level: number): Palette {
  return {
    led: ["rouge", "jaune", "vert", "blanc"], ledMax: 13, resistances: 40, voltmetre: 2, amperemetre: true,
    condensateur: 4, diode: 4, zener: 3, schottky: 2, pot: 2, potValues: [1000, 10000, 100000], ctn: 2, ctnValues: [10000, 100],
    ldr: 2, relais: 2, relaisValues: [5, 9, 24], fusible: 1, fuseValues: [0.1, 0.25, 0.5, 1], buzzer: 1,
    ...(level >= 2 ? { npn: 6, pnp: 4 } : {}),
    ...(level >= 3 ? { nmos: 6, pmos: 4, njfet: 2 } : {}),
    ...(level >= 4 ? { aop: 4, aopModels: ["lm358", "tl071", "rrio"], aopSupply: "single" as const } : {}),
  };
}

/** Le bac de l'établi : de quoi tout faire, et des leurres. */
export function sandboxTray(level: number): Montage["tray"] {
  const transistors: Q3[] = [...(level >= 2 ? (["npn", "pnp"] as Q3[]) : []), ...(level >= 3 ? (["nmos", "pmos"] as Q3[]) : [])];
  const opamps: Q8[] = level >= 4 ? ["lm358", "tl071"] : [];
  return {
    resistors: [22, 33, 47, 100, 150, 220, 330, 470, 560, 680, 820, 1000, 2200, 4700, 10000],
    leds: ["rouge", "jaune", "vert", "blanc"],
    diodes: true,
    zeners: [3.3, 4.7, 6.2],
    extras: ["ctn:100", "ctn:10000", "fusible:0.5", "buzzer", "relais:5", "relais:9"],
    transistors: transistors.length ? transistors : undefined,
    opamps: opamps.length ? opamps : undefined,
  };
}

/** Phase 1 : le schéma, sur l'éditeur. */
export function challengeSchema(c: Challenge): ConceptionMission {
  return {
    id: schemaId(c), level: c.level, title: c.title, client: c.client, difficulty: "difficile",
    brief: () => c.story,
    specs: () => c.specs,
    palette: sandboxPalette(c.level),
    variants: [{ volts: 9, min: c.led[0], max: c.led[1] }],
    need: {},
    logics: [],
    extra: (x) => gradeChallenge(c, sheetRig(x.sheet, 9, x.lab)),
    grid: { cols: 28, rows: 16 },
    xpPerStar: c.xpPerStar,
  };
}

// La correction de l'établi repasse à chaque image : on garde le dernier résultat tant que la plaque ne change pas.
const memo = new Map<string, { key: string; checks: { label: string; ok: boolean }[] }>();
export function boardChecks(c: Challenge, board: Board) {
  const key = JSON.stringify([board.parts, board.supply]);
  const hit = memo.get(c.id);
  if (hit && hit.key === key) return hit.checks;
  const checks = !board.parts.some((p) => p.kind !== "wire")
    ? [{ label: "Plaque vide : câble ton schéma", ok: false }]
    : gradeChallenge(c, boardRig(board)).map((x) => ({ label: x.text, ok: x.ok }));
  memo.set(c.id, { key, checks });
  return checks;
}

/** Phase 2 : le câblage, sur l'établi 3D. */
export function challengeMontage(c: Challenge): Montage {
  return {
    id: etabliId(c), level: c.level, difficulty: "difficile", title: c.title, client: c.client,
    brief: `${c.story} Cahier des charges : ${c.specs.join(" ")} La fiche essaie elle-même chaque situation du client (thermistance à 25 et 60 °C, pile neuve et usée).`,
    tips: c.tips,
    start: [],
    tray: sandboxTray(c.level),
    checks: (x) => boardChecks(c, x.board),
    xpPerStar: c.xpPerStar,
  };
}

/** Un challenge est relevé quand ses deux phases ont au moins 2 étoiles (schéma) et 1 étoile (câblage). */
export const phaseStars = (c: Challenge, p: { missions: Record<string, number>; montages: Record<string, number> }) => ({
  schema: p.missions[schemaId(c)] ?? 0,
  etabli: p.montages[etabliId(c)] ?? 0,
});

export { starsOf };
