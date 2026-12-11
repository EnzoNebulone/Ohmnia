/**
 * Les boss du niveau 2 ajoutés avec la refonte « ampli » (v4.45) : sections 1, 3, 6 et 10.
 * Questions, schémas et montages inédits, propres à chaque boss.
 */
import { bjtPins, simulate } from "@/engine/schema";
import { midHole } from "@/engine/breadboard";
import { nets } from "../niveau-1/montages";
import type { BossContent } from "./types";
import { XP, alive, chk, fV, fmA, groundOf, litLeds, mA, mc, measured, near, noDead, pointVolt, withBeta, withLoad } from "./kit";

const pins = (p: { a: string; b: string }) => ({ e: p.a, b: midHole(p), c: p.b });

export const BOSS_2_AMPLI: BossContent[] = [
  // ——— Section 1 · Démarrer : le transistor ———
  {
    level: 2, chapter: 1, name: "Le Doseur", pitch: "Ni bloqué, ni saturé : il veut un transistor qui dose, et il le vérifie au voltmètre.",
    quiz: [
      { question: "Le Doseur tient un transistor dont la flèche entre dans le symbole. Pour le faire conduire, sa base doit être :", options: ["Environ 0,65 V sous l'émetteur", "Environ 0,65 V au-dessus de l'émetteur", "Au même potentiel que le collecteur", "Reliée directement au +"], answer: 0, explain: "Flèche entrante : c'est un PNP. Il conduit quand sa base descend une jonction sous l'émetteur." },
      { question: "Un NPN conduit 4 mA avec IB = 16 µA. Son β vaut :", options: ["250", "64", "4 000", "0,25"], answer: 0, explain: "β = IC / IB = 4 mA / 16 µA = 250." },
      { question: "Le même NPN, base reliée au + par 470 kΩ sur 12 V, β = 250. Courant de collecteur, s'il reste actif ?", options: ["≈ 6 mA", "≈ 25 µA", "≈ 60 mA", "≈ 0,6 mA"], answer: 0, explain: "IB = (12 − 0,65) / 470 k ≈ 24 µA ; IC = 250 × 24 µA ≈ 6 mA." },
      { question: "On change ce transistor pour un autre de β = 500, sans rien toucher d'autre. Le courant de collecteur :", options: ["Double, s'il ne sature pas", "Ne change pas", "Est divisé par deux", "S'annule"], answer: 0, explain: "La base reçoit le même courant : IC suit β. Un courant réglé par la base seule dépend donc du transistor." },
      { question: "Hors circuit, au test de diode, pointe rouge sur le collecteur et noire sur la base d'un NPN sain :", options: ["Rien (OL)", "0,65 V", "0 V", "Un bip continu"], answer: 0, explain: "La jonction base-collecteur est alors polarisée en inverse : rien ne passe." },
      { question: "VBE = 0,66 V, VCE = 4,2 V, collecteur chargé par 1 kΩ sur 9 V. IC ?", options: ["≈ 4,8 mA", "≈ 4,2 mA", "≈ 9 mA", "≈ 0,66 mA"], answer: 0, explain: "La résistance porte 9 − 4,2 = 4,8 V : 4,8 mA." },
      { question: "Le même transistor (VCE = 4,2 V, IC = 4,8 mA) dissipe :", options: ["≈ 20 mW", "≈ 3 mW", "≈ 43 mW", "≈ 0,2 W"], answer: 0, explain: "P = 4,2 × 4,8 mA ≈ 20 mW." },
      { question: "IE = 5,02 mA et IC = 5,00 mA. Le courant de base vaut :", options: ["20 µA", "5 mA", "10 mA", "0,2 µA"], answer: 0, explain: "IB = IE − IC." },
      { question: "Le BD139 du bac et le BC547 se distinguent surtout par :", options: ["Le courant et la puissance qu'ils supportent", "La polarité", "Le nombre de pattes", "Le sens de la flèche"], answer: 0, explain: "Même type NPN, mais le BD139 est fait pour la puissance, avec une semelle pour radiateur." },
      { question: "Un transistor est en régime actif si :", options: ["Sa jonction BE conduit et VCE dépasse quelques dixièmes de volt", "VCE ≈ 0,1 V", "VBE ≈ 0 V", "Le collecteur est à la masse"], answer: 0, explain: "Actif : la base conduit, et le collecteur garde de la marge." },
      { question: "Pourquoi ne pas alimenter la base directement en 5 V, sans résistance ?", options: ["La jonction BE laisserait passer un courant énorme", "Le transistor resterait bloqué", "β deviendrait nul", "Le collecteur s'inverserait"], answer: 0, explain: "C'est une diode : au-delà de 0,7 V, son courant s'envole." },
    ],
    mission: {
      id: "boss-2-a1-m", level: 2, title: "Le voyant dosé par la base", client: "Le Doseur", difficulty: "difficile", chapitre: 1,
      radio: "Le Doseur ne veut ni d'un transistor bloqué, ni d'un transistor saturé : le courant du voyant doit être dosé par la base, et par elle seule.",
      points: () => [
        "Place la LED et sa résistance dans le collecteur.",
        "Calcule le courant de base : celui de la LED, divisé par le gain en courant.",
        "Calcule la résistance de base, reliée au +.",
        "Vérifie qu'il reste au moins 1 V entre collecteur et émetteur.",
      ],
      lecons: ["2.1F", "2.1G"],
      brief: (v) => `Une LED rouge est dans le collecteur d'un NPN, avec sa résistance, sur ${v.volts} V. Une seule résistance de base, reliée au +, doit doser son courant entre ${v.min} et ${v.max} mA. Le Doseur refuse la saturation : le transistor doit rester en régime actif, avec au moins 1 V entre collecteur et émetteur.`,
      specs: (v) => [`LED entre ${v.min} et ${v.max} mA (transistor de β = 150).`, "Transistor en régime actif, VCE ≥ 1 V.", "Une seule résistance sur la base, reliée au +."],
      palette: { led: ["rouge"], npn: 1, resistances: 2 }, need: { "led:rouge": 1, npn: 1 }, minR: 2,
      logics: [() => ({ "led:rouge": true })], range: true,
      hint: "IB = IC / β : choisis d'abord le courant de LED, déduis IB, puis RB = (V − 0,65) / IB. La résistance de la LED doit rester petite pour laisser de la marge à VCE.",
      variants: [{ volts: 9, min: 8, max: 12 }, { volts: 12, min: 5, max: 8 }, { volts: 6, min: 10, max: 15 }],
      extra: (c) => {
        const q = c.dc().bjts[0];
        return [
          chk(!!q && q.region === "linéaire", "Le transistor dose : régime actif.", `Le transistor est ${q?.region ?? "absent"} : le Doseur veut le régime actif.`),
          chk(!!q && q.vce >= 1, `VCE = ${fV(q?.vce ?? 0)}.`, `VCE = ${fV(q?.vce ?? 0)} : il faut au moins 1 V. Réduis la résistance de la LED.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-2-a1-e", level: 2, difficulty: "difficile", chapitre: 1,
      title: "La LED dosée au voltmètre", client: "Le Doseur",
      radio: "Le Doseur veut des preuves : le régime actif se lit au voltmètre, sur la plaque.",
      points: [
        "Câble la LED et sa résistance dans le collecteur, l'émetteur au rail −.",
        "Choisis la résistance de base pour un courant de LED dans la fourchette.",
        "Mesure la tension entre base et émetteur.",
        "Mesure la tension entre collecteur et émetteur : plus de 1 V.",
      ],
      lecons: ["2.1E", "2.1G"],
      brief: "Sur la plaque, une LED rouge et sa résistance dans le collecteur d'un NPN, émetteur au rail −, une seule résistance de base vers le rail +. La LED doit recevoir 2,5 à 6,5 mA, le transistor doit rester en régime actif : prouve-le en mesurant VBE (0,55 à 0,8 V) et VCE (plus de 1 V).",
      tips: [],
      start: [],
      tray: { resistors: [100, 220, 470, 4700, 47000, 220000, 470000, 1000000], leds: ["rouge"], transistors: ["npn"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = alive(c, "transistor").find((p) => p.bjt === "npn");
        const pe = q ? pins(q) : null;
        const led = litLeds(c)[0];
        const rs = alive(c, "resistor");
        const seule = !!pe && rs.filter((r) => [n(r.a), n(r.b)].includes(n(pe.b))).length === 1 && rs.some((r) => { const s = [n(r.a), n(r.b)]; return s.includes(n(pe.b)) && s.includes(n("T+")); });
        return [
          mc("Émetteur au rail −", !!pe && n(pe.e) === n("T-")),
          mc("Une seule résistance de base, vers le rail +", seule),
          mc("LED rouge entre 2,5 et 6,5 mA", !!led && mA(c, led.id) >= 2.5 && mA(c, led.id) <= 6.5),
          mc("VBE mesuré entre 0,55 et 0,8 V", !!pe && measured(c, "V", (v, a, b, p) => p && a === n(pe.b) && b === n(pe.e) && v >= 0.55 && v <= 0.8)),
          mc("VCE mesuré : plus de 1 V (régime actif)", !!pe && measured(c, "V", (v, a, b, p) => p && a === n(pe.c) && b === n(pe.e) && v > 1)),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 3 · Le suiveur ———
  {
    level: 2, chapter: 3, name: "Le Tampon", pitch: "Il encaisse les charges les plus lourdes sans que sa tension bouge, et il ne demande presque rien à ce qui le commande.",
    quiz: [
      { question: "Le Tampon reçoit 2 V sur sa base. Charge de 680 Ω sur l'émetteur. Courant fourni à la charge ?", options: ["≈ 2 mA", "≈ 2,9 mA", "≈ 0,95 mA", "≈ 20 mA"], answer: 0, explain: "VE = 2 − 0,65 = 1,35 V ; 1,35 / 680 ≈ 2 mA." },
      { question: "Avec β = 300, la charge de 680 Ω paraît depuis la base valoir environ :", options: ["≈ 205 kΩ", "680 Ω", "≈ 2,3 Ω", "≈ 300 Ω"], answer: 0, explain: "(β + 1) × 680 Ω ≈ 205 kΩ." },
      { question: "Le pont de base fait 22 kΩ ∥ 22 kΩ. Impédance de sortie du tampon (β = 200), sans re ?", options: ["≈ 55 Ω", "≈ 11 kΩ", "≈ 110 Ω", "≈ 2,2 MΩ"], answer: 0, explain: "La source vue par la base vaut 11 kΩ : 11 k / 201 ≈ 55 Ω." },
      { question: "À 4 mA de courant d'émetteur, re vaut :", options: ["≈ 6,3 Ω", "≈ 25 Ω", "≈ 100 Ω", "≈ 0,16 Ω"], answer: 0, explain: "re = 25 mV / 4 mA." },
      { question: "Gain d'un suiveur à 4 mA sur une charge de 50 Ω ?", options: ["≈ 0,89", "1 exactement", "≈ 0,5", "≈ 8"], answer: 0, explain: "50 / (50 + 6,3) ≈ 0,89 : sur une petite charge, re ne se néglige plus." },
      { question: "Le Tampon sort 1,5 V crête par un condensateur vers 2,2 kΩ ; RE = 4,7 kΩ, IE = 0,5 mA. Que voit-on ?", options: ["Le bas du signal est écrêté", "Le haut est écrêté", "Une sortie parfaite", "Une sortie doublée"], answer: 0, explain: "Vers le bas, il ne peut donner que 0,5 mA × (4,7 k ∥ 2,2 k) ≈ 0,75 V." },
      { question: "Pour un tampon sur alimentation unique, l'émetteur au repos se place :", options: ["Vers la moitié de l'alimentation", "À la masse", "Au +", "À 0,65 V"], answer: 0, explain: "Pour laisser autant de marge vers le haut que vers le bas." },
      { question: "Le pont du tampon doit faire passer :", options: ["Au moins dix fois le courant de base, sans plus", "Le courant d'émetteur", "Le moins possible, même sous le courant de base", "Cent fois le courant de collecteur"], answer: 0, explain: "Assez pour que β ne compte pas, pas trop pour ne pas charger la source." },
      { question: "La source à 47 kΩ attaque directement 4,7 kΩ. Part du signal conservée ?", options: ["≈ 9 %", "≈ 50 %", "≈ 91 %", "100 %"], answer: 0, explain: "4,7 / (47 + 4,7) ≈ 0,09." },
      { question: "Le gain en puissance d'un suiveur vient :", options: ["Du courant, fourni par l'alimentation", "De la tension", "Du condensateur de liaison", "De la base"], answer: 0, explain: "Même tension, mais β fois plus de courant." },
      { question: "Pour qu'un suiveur PNP tire la sortie vers le bas, son collecteur va :", options: ["Au − (ou à la masse)", "Au +", "À la base", "À la charge"], answer: 0, explain: "Le PNP est le miroir du NPN : il absorbe le courant de la charge vers le bas." },
    ],
    mission: {
      id: "boss-2-a3-m", level: 2, title: "Le tampon qui ne plie pas", client: "Le Tampon", difficulty: "difficile", chapitre: 3,
      radio: "Le Tampon va doubler la charge sans prévenir. Ta tension ne doit presque pas bouger, et ton pont ne doit presque rien coûter à la pile.",
      points: () => [
        "Place le suiveur : collecteur au +, le module dans l'émetteur.",
        "Calcule la tension de base : 5 V plus 0,65 V.",
        "Choisis un pont assez raide pour tenir la base, sans dépasser 2 mA.",
        "Vérifie la tension avec le module, puis avec la charge doublée.",
      ],
      lecons: ["2.3C", "2.3E", "2.3G"],
      brief: (v) => `Le module de ${v.load} Ω doit recevoir ${fV(v.p!.vout, 1)} sur la pile de ${v.volts} V, à travers un suiveur NPN dont la base est tenue par un pont. Le Tampon va diviser la charge par deux : la tension ne doit pas baisser de plus de 5 %. Et le pont ne doit pas tirer plus de ${fmA(v.p!.ipont)} à la pile.`,
      specs: (v) => [`Module à ${fV(v.p!.vout, 1)} à 5 % près.`, `Module à ${v.load! / 2} Ω : moins de 5 % de baisse.`, `Courant du pont : ${fmA(v.p!.ipont)} au plus.`, "Collecteur au +, module dans l'émetteur."],
      palette: { charge: true, npn: 1, resistances: 2 }, need: { charge: 1, npn: 1 }, minR: 2, logics: [() => ({})],
      variants: [{ volts: 12, min: 0, max: 0, load: 470, p: { vout: 5, ipont: 2 } }, { volts: 9, min: 0, max: 0, load: 330, p: { vout: 3.3, ipont: 2 } }, { volts: 15, min: 0, max: 0, load: 680, p: { vout: 6, ipont: 1.5 } }],
      extra: (c) => {
        const rl = c.of("charge")[0];
        const g = groundOf(c);
        if (!rl || !g) return [];
        const vOf = (sheet: typeof c.sheet) => Math.abs(pointVolt(sheet, c.v, rl.a, g) - pointVolt(sheet, c.v, rl.b, g));
        const v0 = vOf(c.sheet), v1 = vOf(withLoad(c.sheet, c.v.load! / 2));
        const s = c.dc();
        const q = c.of("npn")[0];
        const pile = Math.abs(s.currents[c.of("pile")[0]?.id ?? ""] ?? 0);
        const ipont = pile - (s.bjts[0]?.icMA ?? 0);
        return [
          chk(near(v0, c.v.p!.vout, 0.05), `Le module reçoit ${fV(v0)}.`, `Le module reçoit ${fV(v0)} au lieu de ${fV(c.v.p!.vout, 1)}. Vs = VB − 0,65.`),
          chk(v1 >= v0 * 0.95, `Charge divisée par deux : ${fV(v1)}, ça tient.`, `Charge divisée par deux : ${fV(v1)}. Le pont est trop mou : la base ne tient pas sous le courant de base.`),
          chk(!!q && ipont <= c.v.p!.ipont + 0.01, `Le pont tire ${fmA(Math.max(0, ipont))}.`, `Le pont tire ${fmA(Math.max(0, ipont))} : trop pour le Tampon.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-2-a3-e", level: 2, difficulty: "difficile", chapitre: 3,
      title: "Le tampon sous charge", client: "Le Tampon",
      radio: "Le Tampon pose une charge lourde sur ta plaque et regarde si l'émetteur tient.",
      points: [
        "Tiens la base par le curseur d'un potentiomètre branché entre les deux rails. Choisis celui dont chaque moitié de piste gardera au moins 10 kΩ.",
        "Relie le collecteur au rail +, et la charge de l'émetteur au rail −.",
        "Tourne le potentiomètre (clique dessus) jusqu'à lire entre 3 et 4 V sur l'émetteur.",
        "Calcule le courant fourni à la charge.",
      ],
      lecons: ["2.3B", "2.3G"],
      brief: "Un NPN en suiveur, collecteur au rail +, et une charge lourde de 470 Ω de l'émetteur au rail −. La base est tenue par le curseur d'un potentiomètre branché entre les deux rails : c'est un pont réglable, et chacune de ses deux moitiés doit garder au moins 10 kΩ pour ne pas gaspiller la pile. Règle-le, puis mesure l'émetteur : il doit être entre 3 et 4 V, et le transistor doit fournir plus de 6 mA.",
      tips: [],
      start: [],
      tray: { resistors: [470, 1000, 4700, 10000], leds: [], transistors: ["npn"], extras: ["pot:10000", "pot:100000"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = alive(c, "transistor").find((p) => p.bjt === "npn");
        const pe = q ? pins(q) : null;
        const rs = alive(c, "resistor");
        const at = (node: string) => rs.filter((r) => [n(r.a), n(r.b)].includes(n(node)));
        const charge = !!pe && at(pe.e).some((r) => r.ohms === 470 && [n(r.a), n(r.b)].includes(n("T-")));
        const pot = pe ? alive(c, "resistor").find((r) => r.role === "pot" && n(midHole(r)) === n(pe.b) && [n(r.a), n(r.b)].sort().join() === [n("T+"), n("T-")].sort().join()) : undefined;
        const pont = !!pot && Math.min(pot.ratio ?? 0.5, 1 - (pot.ratio ?? 0.5)) * (pot.ohms ?? 0) >= 10000;
        const ic = q ? Math.abs(c.sim.parts[q.id]?.current ?? 0) * 1000 : 0;
        return [
          mc("Collecteur au rail +", !!pe && n(pe.c) === n("T+")),
          mc("470 Ω de l'émetteur au rail −", charge),
          mc("Base sur le curseur d'un potentiomètre branché entre les rails", !!pot),
          mc("Chaque moitié de la piste garde au moins 10 kΩ", pont),
          mc("Le transistor fournit plus de 6 mA", ic > 6),
          mc("Émetteur mesuré entre 3 et 4 V", !!pe && measured(c, "V", (v, a, b, p) => p && a === n(pe.e) && b === n("T-") && v >= 3 && v <= 4)),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 6 · Le différentiel ———
  {
    level: 2, chapter: 6, name: "La Balance", pitch: "Deux plateaux, un seul courant à partager. Au moindre déséquilibre, elle penche, et elle le crie.",
    quiz: [
      { question: "La Balance tire 3 mA par sa queue. Un transistor en prend 1,9 mA. L'autre ?", options: ["1,1 mA", "1,9 mA", "3 mA", "4,9 mA"], answer: 0, explain: "La somme reste égale au courant de queue." },
      { question: "Ses deux entrées montent ensemble de 2 V, queue à source de courant. Ses sorties :", options: ["Bougent à peine", "Montent de 2 V", "S'inversent", "Saturent"], answer: 0, explain: "C'est du mode commun : le partage ne change pas." },
      { question: "0,25 mA par transistor : re vaut :", options: ["100 Ω", "25 Ω", "6,25 Ω", "250 Ω"], answer: 0, explain: "25 mV / 0,25 mA." },
      { question: "RC = 15 kΩ, 0,25 mA par transistor, pas de RE. Gain différentiel en sortie simple ?", options: ["75", "150", "37,5", "15"], answer: 0, explain: "RC / (2 re) = 15 000 / 200." },
      { question: "Même paire avec 100 Ω d'émetteur par branche. Gain ?", options: ["37,5", "75", "150", "7,5"], answer: 0, explain: "15 000 / (2 × 200)." },
      { question: "Queue de 15 kΩ, RC = 15 kΩ. Gain de mode commun ?", options: ["≈ 0,5", "≈ 1", "≈ 75", "≈ 0,01"], answer: 0, explain: "RC / (2 Rq) = 15 k / 30 k." },
      { question: "Gdiff = 75, Gcommun = 0,5. TRMC ?", options: ["150, soit ≈ 43,5 dB", "37,5", "75,5", "0,0067"], answer: 0, explain: "75 / 0,5 = 150 ; 20 log 150 ≈ 43,5 dB." },
      { question: "Les deux transistors de la Balance ont 1,5 mV d'écart de VBE. Avec un gain de 75, l'erreur en sortie vaut :", options: ["≈ 0,11 V", "≈ 1,5 mV", "≈ 75 mV", "≈ 1,1 V"], answer: 0, explain: "75 × 1,5 mV ≈ 0,11 V." },
      { question: "Pourquoi la Balance déteste-t-elle les courants d'air sur un seul transistor ?", options: ["Un écart de température crée un écart de VBE, donc un décalage", "Le vent change β", "L'air est conducteur", "Elle aime ça"], answer: 0, explain: "−2 mV/°C sur un seul transistor : la balance penche." },
      { question: "Remplacer les deux résistances de collecteur par un miroir de courant :", options: ["Augmente fortement le gain", "Supprime la queue", "Rend la paire insensible au signal", "Inverse la sortie seulement"], answer: 0, explain: "C'est la charge active : les deux branches contribuent à la sortie." },
      { question: "Dans l'ampli, la base 2 de la Balance reçoit :", options: ["Une fraction de la sortie, ramenée par l'ampli", "Le signal de la radio", "Le + de l'alimentation", "La masse directement"], answer: 0, explain: "La paire compare l'entrée et la sortie ramenée." },
    ],
    mission: {
      id: "boss-2-a6-m", level: 2, title: "La paire bien équilibrée", client: "La Balance", difficulty: "difficile", chapitre: 6,
      radio: "La Balance changera tes deux transistors. Tes collecteurs ne doivent pas bouger, et ses deux plateaux doivent rester à la même hauteur.",
      points: () => [
        "Relie les deux émetteurs à une seule résistance de queue.",
        "Tiens les deux bases au même potentiel par un pont.",
        "Calcule la queue pour le courant demandé, puis les résistances de collecteur pour 8 V.",
        "Vérifie avec les deux jeux de transistors.",
      ],
      lecons: ["2.6B", "2.6C", "2.6F"],
      brief: (v) => `Deux NPN, émetteurs reliés à une même résistance de queue vers la masse, chacun avec sa résistance de collecteur vers le +, bases au même potentiel fixé par un pont. Sur ${v.volts} V, chaque collecteur doit se tenir à ${fV(v.p!.vc, 1)} avec ${v.p!.imin} à ${v.p!.imax} mA par transistor. La Balance changera les deux transistors (β = 100 puis 300) : les collecteurs ne doivent pas bouger de plus de 10 %.`,
      specs: (v) => [`Chaque collecteur à ${fV(v.p!.vc, 1)} à 10 % près, pour β = 100 et β = 300.`, `${v.p!.imin} à ${v.p!.imax} mA par transistor.`, "Les deux collecteurs à moins de 2 % l'un de l'autre.", "Une seule résistance de queue sous les deux émetteurs."],
      palette: { npn: 2, resistances: 7 }, need: { npn: 2 }, minR: 5, logics: [() => ({})],
      variants: [{ volts: 12, min: 0, max: 0, p: { vc: 8, imin: 0.4, imax: 1 } }, { volts: 9, min: 0, max: 0, p: { vc: 6, imin: 0.3, imax: 0.8 } }, { volts: 15, min: 0, max: 0, p: { vc: 10, imin: 0.5, imax: 1.5 } }],
      extra: (c) => {
        const qs = c.of("npn");
        const g = groundOf(c);
        if (qs.length < 2 || !g) return [];
        const vcs = (beta: number) => qs.map((q) => pointVolt(withBeta(c.sheet, beta), c.v, bjtPins(q).c, g));
        const a = vcs(100), b = vcs(300);
        const ics = (beta: number) => simulate(withBeta(c.sheet, beta), c.v.volts).bjts.map((x) => x.icMA);
        const i1 = ics(100), i3 = ics(300);
        const okV = [...a, ...b].every((x) => near(x, c.v.p!.vc, 0.1));
        const okI = [...i1, ...i3].length === 4 && [...i1, ...i3].every((x) => x >= c.v.p!.imin && x <= c.v.p!.imax);
        const eq = Math.abs(a[0] - a[1]) <= 0.02 * c.v.p!.vc && Math.abs(b[0] - b[1]) <= 0.02 * c.v.p!.vc;
        const e1 = c.node(bjtPins(qs[0]).e), e2 = c.node(bjtPins(qs[1]).e);
        return [
          chk(e1 === e2, "Les deux émetteurs partagent la queue.", "Les émetteurs doivent être reliés ensemble, sur une même résistance de queue."),
          chk(okV, `Collecteurs : ${a.map((x) => fV(x)).join(" / ")} (β = 100), ${b.map((x) => fV(x)).join(" / ")} (β = 300).`, `Collecteurs : ${a.map((x) => fV(x)).join(" / ")} (β = 100), ${b.map((x) => fV(x)).join(" / ")} (β = 300), pour ${fV(c.v.p!.vc, 1)}.`),
          chk(okI, `Courants : ${i1.map((x) => fmA(x)).join(" / ")} et ${i3.map((x) => fmA(x)).join(" / ")}.`, `Courants : ${i1.map((x) => fmA(x)).join(" / ")} et ${i3.map((x) => fmA(x)).join(" / ")}, hors de ${c.v.p!.imin} à ${c.v.p!.imax} mA.`),
          chk(eq, "La balance est d'aplomb.", "Les deux collecteurs ne sont pas au même niveau : mêmes résistances, mêmes bases."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-2-a6-e", level: 2, difficulty: "difficile", chapitre: 6,
      title: "La balance sur la plaque", client: "La Balance",
      radio: "La Balance veut la preuve de l'équilibre : presque rien entre les deux collecteurs.",
      points: [
        "Câble le pont commun aux deux bases.",
        "Relie les émetteurs à la résistance de queue, vers le rail −.",
        "Câble une résistance dans chaque collecteur.",
        "Mesure la tension entre les deux collecteurs.",
      ],
      lecons: ["2.6B", "2.6C"],
      brief: "Deux NPN : leurs émetteurs sont reliés entre eux et à une seule résistance de queue vers le rail −, chaque collecteur a sa résistance vers le rail +, et les deux bases sont reliées au même pont. Chaque transistor doit conduire entre 0,3 et 1 mA, à 10 % l'un de l'autre. Prouve l'équilibre : mesure moins de 0,2 V entre les deux collecteurs.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 2200, 4700, 10000, 22000], leds: [], transistors: ["npn"] },
      checks: (c) => {
        const n = nets(c.board);
        const qs = alive(c, "transistor").filter((p) => p.bjt === "npn");
        const ps = qs.map(pins);
        const ic = qs.map((q) => Math.abs(c.sim.parts[q.id]?.current ?? 0) * 1000);
        const deux = qs.length >= 2;
        const queue = deux && n(ps[0].e) === n(ps[1].e) && n(ps[0].e) !== n("T-");
        const bases = deux && n(ps[0].b) === n(ps[1].b);
        const okI = deux && ic.slice(0, 2).every((x) => x >= 0.3 && x <= 1) && Math.abs(ic[0] - ic[1]) <= 0.1 * Math.max(ic[0], ic[1]);
        return [
          mc("Émetteurs reliés, sur une résistance de queue", queue),
          mc("Bases reliées au même point", bases),
          mc("0,3 à 1 mA par transistor, à 10 % près", okI),
          mc("Moins de 0,2 V mesuré entre les collecteurs", deux && measured(c, "V", (v, a, b, p) => p && ((a === n(ps[0].c) && b === n(ps[1].c)) || (a === n(ps[1].c) && b === n(ps[0].c))) && Math.abs(v) < 0.2)),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 10 · Contrôler et dépanner ———
  {
    level: 2, chapter: 10, name: "Le Diagnostiqueur", pitch: "Il apporte un ampli en panne et ne dit rien. À toi de mesurer, de comprendre et de réparer.",
    quiz: [
      { question: "Le Diagnostiqueur mesure le point milieu d'un push-pull à 0,4 V au lieu de 6 V. La sortie est :", options: ["Partie en butée basse", "Parfaitement centrée", "En butée haute", "En oscillation certaine"], answer: 0, explain: "Le point milieu touche presque la masse : un étage tire tout vers le bas." },
      { question: "Collecteur du préampli à 12 V, VBE = 0,1 V. Panne probable ?", options: ["Base non polarisée (résistance du pont coupée côté +)", "Transistor saturé", "Condensateur de découplage sec", "Haut-parleur ouvert"], answer: 0, explain: "Pas de tension de base : le transistor est bloqué." },
      { question: "Sur 0,47 Ω de sortie, 180 mV au repos. Verdict ?", options: ["≈ 380 mA de repos : polarisation bien trop forte", "≈ 38 mA, normal", "Rien ne passe", "Le haut-parleur est débranché"], answer: 0, explain: "0,18 / 0,47 ≈ 0,38 A : le push-pull chauffe pour rien et risque l'emballement." },
      { question: "Un transistor mesure 0,64 V entre B et E et 0,64 V entre B et C en test de diode, rien entre C et E. Il est :", options: ["Sain", "Claqué", "Un PNP", "Saturé"], answer: 0, explain: "Deux jonctions normales, rien entre C et E : bon NPN." },
      { question: "L'ampli marche, mais le son est faible et clair. Gain mesuré : 4,5 au lieu de 19. Coupable ?", options: ["Le condensateur de découplage d'émetteur", "La zener d'alimentation", "Le relais", "La diode de roue libre"], answer: 0, explain: "Sans découplage, le gain retombe à RC / (RE1 + RE2)." },
      { question: "Ronflement à 100 Hz, plus fort quand on pousse le volume. Première mesure ?", options: ["L'ondulation de l'alimentation régulée", "Le gain du tampon", "Le temps du relais", "La valeur de Rf"], answer: 0, explain: "100 Hz signe un redressement double alternance mal filtré." },
      { question: "Le relais anti-ploc colle tout de suite à la mise sous tension. Pièce suspecte ?", options: ["La zener du retard en court-circuit", "La diode de roue libre", "Le haut-parleur", "Le condensateur de sortie"], answer: 0, explain: "Sans seuil, le transistor conduit dès que C dépasse 0,65 V." },
      { question: "À l'oscilloscope, une marche au passage par zéro du signal de sortie. Panne ?", options: ["Polarisation du push-pull absente", "Gain trop fort", "Alimentation trop haute", "Condensateur de liaison trop gros"], answer: 0, explain: "C'est la signature de la distorsion de croisement." },
      { question: "Le ballast de l'alimentation est brûlant, l'ampli silencieux tire 0,6 A. Que soupçonner ?", options: ["Un court-circuit en aval, limité par la protection", "Un ampli normal", "Une zener trop basse", "Un manque d'ondulation"], answer: 0, explain: "Le courant est bloqué à la limite : quelque chose court-circuite la sortie." },
      { question: "Un BC547 remplacé par un « équivalent » ne marche plus. Avant tout :", options: ["Comparer les brochages", "Changer l'alimentation", "Augmenter le gain", "Retirer le radiateur"], answer: 0, explain: "Même boîtier, pattes parfois dans un autre ordre." },
      { question: "Le préampli sature dès qu'on monte un peu le volume, collecteur au repos à 2 V sur 12 V. Correction ?", options: ["Ramener le collecteur vers le milieu en réduisant le courant de repos", "Augmenter le gain", "Retirer RE", "Inverser le transistor"], answer: 0, explain: "Un collecteur trop bas n'a plus de marge vers le bas." },
    ],
    mission: {
      id: "boss-2-a10-m", level: 2, title: "Le préampli en panne", client: "Le Diagnostiqueur", difficulty: "difficile", chapitre: 10,
      radio: "Le Diagnostiqueur pose un préampli saturé sur l'établi et ne dit rien. À toi de retrouver les valeurs fautives.",
      points: () => [
        "Calcule le point de repos du montage tel qu'il est.",
        "Corrige la résistance d'émetteur : au moins 1 V à ses bornes.",
        "Corrige la résistance de collecteur pour 6,5 V au repos.",
        "Rends le pont assez raide, et vérifie avec les deux transistors.",
      ],
      lecons: ["2.5E", "2.5F", "2.10A"],
      brief: (v) => `Le Diagnostiqueur apporte le préampli d'un ampli du club : sur ${v.volts} V, il sature. Garde le montage (un NPN, un pont, RC, RE) et change les valeurs fautives. Il faut un collecteur au repos à ${fV(v.p!.vc, 1)}, ${v.p!.imin} à ${v.p!.imax} mA, au moins 1 V sur l'émetteur, et un point de repos qui ne bouge pas de plus de 8 % avec β = 100 ou β = 300.`,
      specs: (v) => [`Collecteur à ${fV(v.p!.vc, 1)} à 8 % près, pour β = 100 et β = 300.`, `IC entre ${v.p!.imin} et ${v.p!.imax} mA.`, "Émetteur à 1 V au moins.", "Transistor en régime actif."],
      palette: { npn: 1, resistances: 4 }, need: { npn: 1 }, minR: 4, logics: [() => ({})],
      variants: [{ volts: 12, min: 0, max: 0, p: { vc: 6.5, imin: 0.8, imax: 1.5 } }, { volts: 9, min: 0, max: 0, p: { vc: 5, imin: 0.5, imax: 1.2 } }, { volts: 15, min: 0, max: 0, p: { vc: 8, imin: 1, imax: 2 } }],
      start: () => [
        { kind: "pile", a: [0, 2], b: [0, 6] }, { kind: "fil", a: [0, 0], b: [0, 2] }, { kind: "fil", a: [0, 6], b: [0, 8] },
        { kind: "fil", a: [0, 0], b: [8, 0] }, { kind: "fil", a: [0, 8], b: [8, 8] },
        { kind: "resistance", ohms: 18000, a: [4, 0], b: [4, 2] }, { kind: "fil", a: [4, 2], b: [4, 4] },
        { kind: "resistance", ohms: 100000, a: [4, 4], b: [4, 6] }, { kind: "fil", a: [4, 6], b: [4, 8] },
        { kind: "fil", a: [4, 4], b: [5, 4] }, { kind: "npn", a: [5, 4], b: [6, 4] },
        { kind: "resistance", ohms: 5600, a: [6, 0], b: [6, 2] }, { kind: "fil", a: [6, 2], b: [6, 3] },
        { kind: "fil", a: [6, 5], b: [6, 6] }, { kind: "resistance", ohms: 220, a: [6, 6], b: [6, 8] },
      ],
      extra: (c) => {
        const q = c.of("npn")[0];
        const g = groundOf(c);
        if (!q || !g) return [];
        const { c: col, e } = bjtPins(q);
        const vc1 = pointVolt(withBeta(c.sheet, 100), c.v, col, g), vc3 = pointVolt(withBeta(c.sheet, 300), c.v, col, g);
        const ve = pointVolt(c.sheet, c.v, e, g);
        const s1 = simulate(withBeta(c.sheet, 100), c.v.volts).bjts[0], s3 = simulate(withBeta(c.sheet, 300), c.v.volts).bjts[0];
        const ok = (x: number) => near(x, c.v.p!.vc, 0.08);
        const icOk = (x?: number) => x !== undefined && x >= c.v.p!.imin && x <= c.v.p!.imax;
        return [
          chk(ok(vc1) && ok(vc3), `VC = ${fV(vc1)} (β = 100) et ${fV(vc3)} (β = 300).`, `VC = ${fV(vc1)} (β = 100) et ${fV(vc3)} (β = 300), pour ${fV(c.v.p!.vc, 1)}.`),
          chk(icOk(s1?.icMA) && icOk(s3?.icMA), `IC = ${fmA(s1?.icMA ?? 0)} et ${fmA(s3?.icMA ?? 0)}.`, `IC = ${fmA(s1?.icMA ?? 0)} et ${fmA(s3?.icMA ?? 0)}, hors de ${c.v.p!.imin} à ${c.v.p!.imax} mA.`),
          chk(ve >= 1, `Émetteur à ${fV(ve)}.`, `Émetteur à ${fV(ve)} : moins de 1 V, le point de repos dérivera avec la température.`),
          chk(s1?.region === "linéaire" && s3?.region === "linéaire", "Régime actif dans les deux cas.", "Le transistor n'est pas en régime actif dans tous les cas."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-2-a10-e", level: 2, difficulty: "difficile", chapitre: 10,
      title: "Le point de repos au carnet", client: "Le Diagnostiqueur",
      radio: "Le Diagnostiqueur veut ton carnet de mesures rempli : deux tensions de repos, dans la fourchette.",
      points: [
        "Câble le pont de base.",
        "Câble la résistance de collecteur et celle d'émetteur.",
        "Mesure la tension de l'émetteur.",
        "Mesure la tension du collecteur, et ajuste une valeur si besoin.",
      ],
      lecons: ["2.5E", "2.10A"],
      brief: "Monte un étage à émetteur commun : un pont sur la base, une résistance de collecteur vers le rail +, une résistance d'émetteur vers le rail −. Remplis le carnet du Diagnostiqueur : émetteur mesuré entre 1 et 2 V, collecteur mesuré entre 4 et 5,5 V (par rapport au rail −).",
      tips: [],
      start: [],
      tray: { resistors: [470, 1000, 2200, 3300, 10000, 33000, 100000], leds: [], transistors: ["npn"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = alive(c, "transistor").find((p) => p.bjt === "npn");
        const pe = q ? pins(q) : null;
        const rs = alive(c, "resistor");
        const at = (node: string) => rs.filter((r) => [n(r.a), n(r.b)].includes(n(node)));
        return [
          mc("Pont de deux résistances sur la base", !!pe && at(pe.b).length >= 2),
          mc("Résistance de collecteur vers le rail +", !!pe && at(pe.c).some((r) => [n(r.a), n(r.b)].includes(n("T+")))),
          mc("Résistance d'émetteur vers le rail −", !!pe && n(pe.e) !== n("T-") && at(pe.e).some((r) => [n(r.a), n(r.b)].includes(n("T-")))),
          mc("Émetteur mesuré entre 1 et 2 V", !!pe && measured(c, "V", (v, a, b, p) => p && a === n(pe.e) && b === n("T-") && v >= 1 && v <= 2)),
          mc("Collecteur mesuré entre 4 et 5,5 V", !!pe && measured(c, "V", (v, a, b, p) => p && a === n(pe.c) && b === n("T-") && v >= 4 && v <= 5.5)),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
];
