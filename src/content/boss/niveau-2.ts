/**
 * Les boss du niveau 2 · l'ampli à transistors (sections 2, 4, 5, 7, 8 et 9 ; les sections 1, 3, 6 et 10 sont dans niveau-2-ampli.ts).
 * Questions, schémas et montages inédits.
 */
import { bjtPins, measureSignal, simulate } from "@/engine/schema";
import { bjtHoles, midHole, simulate as simulateBoard } from "@/engine/breadboard";
import { nets } from "../niveau-1/montages";
import type { BossContent } from "./types";
import { XP, alive, allClosed, chk, fV, fmA, fr, groundOf, litLeds, mA, mc, measured, near, noDead, pointVolt, tail, withBeta, withLoad } from "./kit";

const pins = (p: { a: string; b: string }) => ({ e: p.a, b: midHole(p), c: p.b });

export const BOSS_2: BossContent[] = [
  // ——— Section 2 · L'interrupteur (identifiants d'avant la v4.45 gardés) ———
  {
    level: 2, chapter: 2, name: "Le Commutateur", pitch: "Bloqué ou saturé, jamais entre les deux. Et il commute du côté du +, là où les débutants se trompent.",
    quiz: [
      { question: "Un NPN de β = 100 doit saturer avec IC = 50 mA. Quel courant de base viser, avec la règle de prudence ?", options: ["≈ 5 mA (IB ≈ IC / 10)", "0,5 mA", "50 mA", "0,05 mA"], answer: 0, explain: "IC/β = 0,5 mA suffit tout juste ; on force la saturation avec IB ≈ IC/10 = 5 mA, quel que soit le β réel." },
      { question: "Un NPN saturé : quelle tension entre collecteur et émetteur ?", options: ["≈ 0,1 à 0,2 V", "≈ 0,6 V", "La moitié de l'alimentation", "L'alimentation entière"], answer: 0, explain: "Saturé, le transistor se comporte presque comme un interrupteur fermé : VCE(sat) de 0,1 à 0,2 V." },
      { question: "Pour commuter une charge côté + (« high side ») avec un PNP, l'émetteur va :", options: ["Au +", "À la masse", "À la charge", "À la base du NPN"], answer: 0, explain: "Un PNP conduit quand sa base est plus basse que son émetteur d'environ 0,6 V : l'émetteur va au +." },
      { question: "Une base de NPN laissée en l'air (non reliée) :", options: ["Peut ramasser des parasites : on ajoute une résistance vers l'émetteur", "Bloque toujours parfaitement", "Sature le transistor", "Détruit le transistor"], answer: 0, explain: "Une base flottante capte du bruit et des fuites : une résistance de rappel la tient bloquée." },
      { question: "Un NPN commande une lampe de 12 V · 3 W. Puissance dans le transistor saturé (VCE = 0,2 V) ?", options: ["50 mW", "3 W", "0,6 W", "12 mW"], answer: 0, explain: "I = 3/12 = 0,25 A ; P = 0,2 × 0,25 = 0,05 W." },
      { question: "Le même transistor reste à moitié conduit : 6 V entre C et E, 0,25 A. Il dissipe :", options: ["1,5 W : il grille (un TO-92 tient ≈ 0,6 W)", "50 mW", "3 W", "Rien"], answer: 0, explain: "P = 6 × 0,25 = 1,5 W, bien au-delà d'un boîtier TO-92." },
      { question: "La flèche du symbole d'un transistor indique :", options: ["L'émetteur, dans le sens du courant conventionnel", "Le collecteur", "La base", "Le sens des électrons"], answer: 0, explain: "La flèche est sur l'émetteur : sortante pour un NPN, entrante pour un PNP." },
      { question: "Un microcontrôleur 3,3 V commande un NPN dont la base est reliée par 1 kΩ. IB ?", options: ["≈ 2,7 mA", "3,3 mA", "0,6 mA", "27 mA"], answer: 0, explain: "IB = (3,3 − 0,6) / 1 000 ≈ 2,7 mA." },
      { question: "Pourquoi ne pas commander un PNP high-side alimenté en 12 V directement par une sortie 5 V ?", options: ["La sortie à 5 V laisse la base 7 V sous l'émetteur : le PNP ne se bloque jamais", "Le PNP grille", "La sortie fournit trop de courant", "Ça marche très bien"], answer: 0, explain: "Pour bloquer le PNP, sa base doit remonter à 12 V : une sortie 5 V n'y arrive pas. On intercale un NPN." },
      { question: "Le β d'un même modèle de transistor varie d'un exemplaire à l'autre de :", options: ["Facilement un facteur 3", "1 % au plus", "Exactement ±10 %", "Rien"], answer: 0, explain: "Les fiches donnent souvent β de 100 à 300 : un bon montage ne doit pas en dépendre." },
      { question: "Dans un NPN, IE vaut :", options: ["IC + IB", "IC − IB", "IB", "IC × β"], answer: 0, explain: "Tout ce qui entre (collecteur et base) sort par l'émetteur." },
    ],
    mission: {
      id: "boss-2-1-m", level: 2, title: "L'interrupteur côté plus", client: "Le Commutateur", difficulty: "difficile", chapitre: 2,
      radio: "Le Commutateur impose son côté : la LED reste à la masse, et c'est le fil du + que tu coupes.",
      points: () => [
        "Place le PNP côté + : émetteur au +, la LED et sa résistance dans le collecteur.",
        "Calcule la résistance de la LED.",
        "Calcule la résistance de base pour saturer sans dépasser le courant du bouton.",
        "Vérifie les deux états du bouton.",
      ],
      lecons: ["2.2C", "2.2G"],
      brief: (v) => `La LED rouge doit rester reliée à la masse : c'est son côté + qu'on commute, avec un transistor PNP. Un bouton qui ne supporte que ${fr(v.p!.ib, 1)} mA commande le tout, sur la pile de ${v.volts} V.`,
      specs: (v) => ["Bouton fermé : LED allumée. Ouvert : éteinte.", `LED entre ${v.min} et ${v.max} mA.`, `Le bouton ne porte pas plus de ${fr(v.p!.ib, 1)} mA.`, "Le PNP est saturé quand la LED est allumée (il ne chauffe pas)."],
      palette: { led: ["rouge"], inter: 1, pnp: 1, resistances: 2 }, need: { "led:rouge": 1, inter: 1, pnp: 1 }, minR: 2,
      logics: [(s) => ({ "led:rouge": s[0] })], range: true,
      hint: "L'émetteur du PNP va au +, la LED et sa résistance du collecteur à la masse ; le bouton tire la base vers la masse à travers une résistance.",
      variants: [{ volts: 9, min: 12, max: 18, p: { ib: 0.5 } }, { volts: 12, min: 8, max: 12, p: { ib: 0.5 } }, { volts: 5, min: 10, max: 15, p: { ib: 0.5 } }],
      extra: (c) => {
        const s = c.dc({ closed: allClosed(c) });
        const ib = Math.max(...c.of("inter").map((p) => Math.abs(s.currents[p.id] ?? 0)));
        const q = s.bjts[0];
        return [
          chk(ib <= c.v.p!.ib, `Le bouton porte ${fmA(ib)}.`, `Le bouton porte ${fmA(ib)} : augmente la résistance de base.`),
          chk(!!q && q.region === "saturé", `PNP saturé (VCE = ${fV(Math.abs(q?.vce ?? 0))}).`, `Le PNP n'est pas saturé : il chauffe. ${q && q.region === "bloqué" ? "Il est même bloqué : vérifie son sens (émetteur au +)." : "Donne-lui plus de courant de base."}`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-2-1-e", level: 2, difficulty: "difficile", chapitre: 2,
      title: "Le PNP côté plus", client: "Le Commutateur",
      radio: "Le Commutateur veut un PNP qui alimente un voyant et un buzzer par le côté +, que la lumière commande, et il veut la mesure qui prouve la saturation.",
      points: [
        "Pique le PNP, émetteur au rail +.",
        "Câble la LED et sa résistance du collecteur vers le rail −, puis le buzzer du collecteur vers le rail −.",
        "La photorésistance tire la base vers le rail − : à la lumière, sous 1 mA.",
        "Une résistance entre base et émetteur bloque le PNP dans le noir.",
        "Mesure la tension entre émetteur et collecteur, puis cache la photorésistance : tout doit s'éteindre.",
      ],
      lecons: ["2.2B", "2.2C", "2.2G"],
      brief: "Sur la breadboard, un PNP alimente par le côté + une LED rouge et un buzzer : émetteur au rail +, la LED et sa résistance du collecteur vers le −, le buzzer du collecteur vers le −. C'est une photorésistance (10 kΩ environ à la lumière, 250 kΩ dans le noir) qui tire la base vers le − ; une résistance entre base et émetteur bloque le PNP dans le noir. À la lumière : LED entre 10 et 20 mA, buzzer sous au moins 6 V, courant de base sous 1 mA, et prouve au voltmètre que le PNP est saturé. Dans le noir : LED éteinte, buzzer muet.",
      tips: [],
      start: [],
      tray: { resistors: [330, 470, 1000, 10000, 47000], leds: ["rouge"], transistors: ["pnp"], extras: ["ldr", "buzzer"] },
      checks: (c) => {
        const q = alive(c, "transistor").find((p) => p.bjt === "pnp");
        const n = nets(c.board);
        const led = litLeds(c)[0];
        const ib = q ? Math.abs(c.sim.parts[q.id]?.ib ?? 0) * 1000 : 0;
        const pe = q ? pins(q) : null;
        const ldr = alive(c, "resistor").find((p) => p.role === "ldr");
        const bz = alive(c, "resistor").find((p) => p.role === "buzzer");
        const nuit = simulateBoard({ ...c.board, power: true, lux: 1 });
        const uneLed = alive(c, "led")[0];
        return [
          mc("Émetteur du PNP au rail +", !!pe && n(pe.e) === n("T+")),
          mc("Photorésistance entre la base et le rail −", !!pe && !!ldr && [n(ldr.a), n(ldr.b)].includes(n(pe.b)) && [n(ldr.a), n(ldr.b)].includes(n("T-"))),
          mc("LED rouge entre 10 et 20 mA", !!led && mA(c, led.id) >= 10 && mA(c, led.id) <= 20),
          mc("Buzzer alimenté par le collecteur : au moins 6 V", !!pe && !!bz && [n(bz.a), n(bz.b)].includes(n(pe.c)) && Math.abs(c.sim.parts[bz.id]?.voltage ?? 0) >= 6),
          mc("Dans le noir : LED éteinte, buzzer muet", !!ldr && !!bz && !!uneLed && !nuit.parts[uneLed.id]?.lit && Math.abs(nuit.parts[bz.id]?.voltage ?? 0) < 1),
          mc("Courant de base entre 0,05 et 1 mA", ib > 0.05 && ib <= 1),
          mc("VEC mesuré : moins de 0,3 V (saturé)", !!pe && measured(c, "V", (v, a, b, p) => p && a === n(pe.e) && b === n(pe.c) && v >= 0 && v < 0.3)),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 4 · Sources de courant ———
  {
    level: 2, chapter: 4, name: "La Source", pitch: "Elle impose son courant, quelle que soit la charge. Change la résistance, elle ne bronche pas.",
    quiz: [
      { question: "Suiveur d'émetteur : base à 5 V. Tension d'émetteur ?", options: ["≈ 4,4 V", "5 V", "5,6 V", "0,6 V"], answer: 0, explain: "VE = VB − VBE ≈ 5 − 0,6 = 4,4 V." },
      { question: "Un suiveur de β = 100 charge 1 kΩ dans l'émetteur. Impédance vue depuis la base ?", options: ["≈ 100 kΩ", "1 kΩ", "10 Ω", "≈ 10 kΩ"], answer: 0, explain: "Rin ≈ β × RE = 100 × 1 kΩ." },
      { question: "Source de courant NPN : base fixée à 3,3 V, RE = 270 Ω. Courant de collecteur ?", options: ["≈ 10 mA", "≈ 12 mA", "≈ 2,7 mA", "≈ 1 mA"], answer: 0, explain: "IC ≈ (3,3 − 0,6) / 270 = 10 mA." },
      { question: "La « compliance » d'une source de courant, c'est :", options: ["La plage de tension de charge où le courant reste constant", "Son courant maximal", "Sa résistance interne", "Sa puissance"], answer: 0, explain: "Au-delà, le transistor sature et le courant chute." },
      { question: "Source de courant : la base est tenue à 2,65 V et la résistance d'émetteur vaut 1 kΩ. Courant de collecteur ?", options: ["≈ 2 mA", "≈ 2,65 mA", "≈ 0,65 mA", "≈ 20 mA"], answer: 0, explain: "L'émetteur est 0,65 V sous la base : (2,65 − 0,65) / 1 kΩ = 2 mA." },
      { question: "Le suiveur d'émetteur a un gain en tension de :", options: ["≈ 1", "β", "RC / RE", "0,5"], answer: 0, explain: "L'émetteur suit la base à 0,6 V près : gain ≈ 1, mais gain en courant ≈ β." },
      { question: "Pour une source de courant PNP qui alimente une charge reliée à la masse, l'émetteur est relié :", options: ["Au + par la résistance d'émetteur", "À la masse", "À la charge", "À la base"], answer: 0, explain: "Le PNP « tire » le courant depuis le + ; la charge est entre son collecteur et la masse." },
      { question: "Base d'un PNP à 12 V − 5,1 V (zener). RE vers le +, quel courant avec RE = 220 Ω ?", options: ["≈ 20 mA", "≈ 23 mA", "≈ 55 mA", "≈ 2 mA"], answer: 0, explain: "La tension aux bornes de RE vaut 5,1 − 0,6 = 4,5 V ; 4,5 / 220 ≈ 20 mA." },
      { question: "Dans une source de courant, on remplace la LED du collecteur par deux LED en série. Le courant :", options: ["Ne change presque pas, tant que le transistor ne sature pas", "Est divisé par deux", "Double", "S'annule"], answer: 0, explain: "Le courant est fixé par la base et la résistance d'émetteur, pas par ce qu'on met dans le collecteur." },
      { question: "Le condensateur de liaison d'entrée d'un ampli sert à :", options: ["Laisser passer le signal sans déplacer la polarisation", "Augmenter le gain", "Filtrer l'alimentation", "Protéger la base"], answer: 0, explain: "Il bloque le continu de la source : le pont de base garde son point de repos." },
      { question: "Le gain d'un suiveur chargé par 100 Ω avec re = 2,5 Ω vaut :", options: ["≈ 0,976", "1 exactement", "0,5", "40"], answer: 0, explain: "G = RE / (RE + re) = 100 / 102,5 ≈ 0,976." },
    ],
    mission: {
      id: "boss-2-2-m", level: 2, title: "La source PNP qui ignore la charge", client: "La Source", difficulty: "difficile", chapitre: 4,
      radio: "La Source retourne le montage : la charge est à la masse, et c'est un PNP qui doit lui imposer son courant.",
      points: () => [
        "Place le PNP : résistance d'émetteur vers le +, la charge dans le collecteur.",
        "Tiens la base à une tension fixe sous le +.",
        "Calcule la résistance d'émetteur pour le courant demandé.",
        "Vérifie le courant avec les trois charges.",
      ],
      lecons: ["2.4B", "2.4C", "2.4D"],
      brief: (v) => `Le module de ${v.load} Ω est relié à la masse : un PNP doit lui fournir ${fmA(v.p!.i)}, et ce courant ne doit pas bouger si on divise le module par deux ou si on l'augmente de 30 %. Pile de ${v.volts} V.`,
      specs: (v) => [`Courant du module : ${fmA(v.p!.i)} à 8 % près.`, `Module à ${v.load! / 2} Ω ou à ${Math.round(v.load! * 1.3)} Ω : le courant varie de moins de 5 %.`, "Une zener fixe la base du PNP par rapport au + ; RE fixe le courant."],
      palette: { charge: true, pnp: 1, zener: 1, resistances: 3 }, need: { charge: 1, pnp: 1, zener: 1 }, minR: 2, logics: [() => ({})],
      variants: [{ volts: 12, min: 0, max: 0, load: 1000, p: { i: 5 } }, { volts: 9, min: 0, max: 0, load: 1500, p: { i: 2 } }, { volts: 15, min: 0, max: 0, load: 470, p: { i: 10 } }],
      extra: (c) => {
        const rl = c.of("charge")[0];
        const cur = (sheet: typeof c.sheet) => Math.abs(simulate(sheet, c.v.volts).currents[rl.id] ?? 0);
        const i0 = cur(c.sheet), i1 = cur(withLoad(c.sheet, c.v.load! / 2)), i2 = cur(withLoad(c.sheet, c.v.load! * 1.3));
        const d = i0 > 0 ? Math.max(Math.abs(i1 - i0), Math.abs(i2 - i0)) / i0 : 1;
        return [
          chk(near(i0, c.v.p!.i, 0.08), `Le module reçoit ${fmA(i0)}.`, `Le module reçoit ${fmA(i0)} au lieu de ${fmA(c.v.p!.i)}. I = (Uz − 0,6) / RE.`),
          chk(d < 0.05, `Charge modifiée : ${fmA(i1)} et ${fmA(i2)}, le courant tient.`, `Charge modifiée : ${fmA(i1)} et ${fmA(i2)} (${fr(d * 100, 0)} %). Le PNP sature : il lui faut plus de marge (zener plus petite ou alimentation mieux répartie).`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-2-2-e", level: 2, difficulty: "difficile", chapitre: 4,
      title: "Trois LED sur une source de courant", client: "La Source",
      radio: "La Source met trois LED en série, sans aucune résistance pour les protéger. Seule ta source de courant les sépare de la pile.",
      points: [
        "Tiens la base par deux diodes en série vers le rail −.",
        "Calcule la résistance d'émetteur : il reste environ 0,65 V à ses bornes.",
        "Câble les trois LED en série dans le collecteur.",
        "Mesure le courant.",
      ],
      lecons: ["2.4B", "2.4D"],
      brief: "Trois LED (rouge, jaune, verte) en série dans le collecteur d'un NPN monté en source de courant, sans résistance en série avec elles. La base est tenue par deux diodes en série vers le −, l'émetteur passe par une résistance. Courant de 8 à 12 mA.",
      tips: [],
      start: [],
      tray: { resistors: [47, 68, 100, 1000, 4700], leds: ["rouge", "jaune", "vert"], diodes: true, transistors: ["npn"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = alive(c, "transistor").find((p) => p.bjt === "npn");
        const lit = litLeds(c);
        const cur = lit.map((p) => mA(c, p.id));
        const series = lit.length >= 3 && Math.max(...cur) - Math.min(...cur) < 0.3;
        const pe = q ? pins(q) : null;
        return [
          mc("Trois LED allumées, en série (même courant)", series),
          mc("Courant entre 8 et 12 mA", series && cur[0] >= 8 && cur[0] <= 12),
          mc("Résistance d'émetteur (l'émetteur n'est pas sur T−)", !!pe && n(pe.e) !== n("T-") && alive(c, "resistor").some((r) => [n(r.a), n(r.b)].includes(n(pe.e)))),
          mc("Base tenue par deux diodes", alive(c, "diode").length >= 2 && !!pe && alive(c, "diode").some((d) => n(d.a) === n(pe.b))),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 5 · L'étage de gain ———
  {
    level: 2, chapter: 5, name: "L'Exponentielle", pitch: "Soixante millivolts par décade, vingt-cinq millivolts sur IC : elle a ses lois, et elle les applique.",
    quiz: [
      { question: "D'après Ebers et Moll, multiplier IC par 10 augmente VBE de :", options: ["≈ 60 mV", "≈ 0,6 V", "≈ 6 mV", "Rien"], answer: 0, explain: "VBE = VT ln(IC/IS) : × 10 donne VT × ln 10 ≈ 25,9 × 2,3 ≈ 60 mV." },
      { question: "La résistance intrinsèque d'émetteur re à IC = 1 mA vaut :", options: ["≈ 25 Ω", "≈ 2,5 Ω", "≈ 250 Ω", "≈ 1 kΩ"], answer: 0, explain: "re = VT / IC ≈ 25 mV / 1 mA = 25 Ω." },
      { question: "Émetteur commun, RE découplée, RC = 5 kΩ, IC = 2 mA. Gain ?", options: ["≈ −400", "≈ −5", "≈ −40", "≈ −2 000"], answer: 0, explain: "G ≈ −RC / re = −RC × IC / VT = −5 000 × 0,002 / 0,025 = −400." },
      { question: "Pourquoi le gain d'un étage à RE totalement découplée est-il instable ?", options: ["Il dépend de IC et donc de la température", "Il dépend de RC seulement", "Il dépend de la pile", "Il ne l'est pas"], answer: 0, explain: "G = RC / re et re = VT / IC : IC et VT varient avec la température." },
      { question: "À courant constant, VBE varie avec la température d'environ :", options: ["−2,1 mV/°C", "+2,1 mV/°C", "−21 mV/°C", "0"], answer: 0, explain: "C'est la dérive classique d'une jonction silicium." },
      { question: "Un étage avec RE = 220 Ω non découplée et re = 25 Ω : le gain vaut RC divisé par :", options: ["245 Ω", "220 Ω", "25 Ω", "195 Ω"], answer: 0, explain: "G = RC / (RE + re) : re s'ajoute à la résistance d'émetteur." },
      { question: "L'effet Early se traduit par :", options: ["Un IC qui augmente un peu avec VCE", "Un β nul", "Un VBE constant", "La saturation"], answer: 0, explain: "La largeur effective de base diminue quand VCE monte : IC croît légèrement." },
      { question: "À IC = 2,5 mA, la petite résistance cachée dans l'émetteur vaut environ :", options: ["10 Ω", "25 Ω", "100 Ω", "2,5 Ω"], answer: 0, explain: "re = 25 / IC, avec IC en milliampères : 25 / 2,5 = 10 Ω." },
      { question: "Un transistor monté en diode (base reliée au collecteur) se comporte comme :", options: ["Une diode qui suit exactement la loi de VBE du transistor", "Un fil", "Une résistance fixe", "Une zener"], answer: 0, explain: "C'est la base des miroirs de courant : sa tension suit la même exponentielle." },
      { question: "Pour un gain de −100 avec RC = 4,7 kΩ (RE découplée), quel IC viser ?", options: ["≈ 0,55 mA", "≈ 5,5 mA", "≈ 55 µA", "≈ 2 mA"], answer: 0, explain: "IC = G × VT / RC = 100 × 0,026 / 4 700 ≈ 0,55 mA." },
      { question: "Pourquoi un fort gain à RE découplée déforme-t-il les grands signaux ?", options: ["re change avec IC pendant l'alternance", "Le condensateur sature", "Le β change", "La pile baisse"], answer: 0, explain: "Le gain RC/re suit le courant instantané : il est plus fort sur une alternance que sur l'autre." },
    ],
    mission: {
      id: "boss-2-3-m", level: 2, title: "Le gain par le courant de repos", client: "L'Exponentielle", difficulty: "difficile", chapitre: 5,
      radio: "L'Exponentielle supprime ta résistance d'émetteur pour le signal : il ne reste que la petite résistance cachée dans l'émetteur, et elle dépend du courant de repos.",
      points: () => [
        "Calcule la petite résistance d'émetteur qu'il te faut pour le gain demandé.",
        "Déduis-en le courant de repos : 25 divisé par cette résistance, en milliampères.",
        "Polarise l'étage pour ce courant, collecteur vers le milieu de sa plage.",
        "Ajoute le condensateur sur la résistance d'émetteur, et mesure le gain.",
      ],
      lecons: ["2.5C", "2.5F", "2.5G"],
      brief: (v) => `Un signal minuscule (${fr(v.p!.vin * 1000, 0)} mV crête) doit être amplifié ${v.p!.gain} fois par un seul NPN en émetteur commun, sur la pile de ${v.volts} V. RE est découplée par un condensateur : c'est le courant de repos qui fixe le gain.`,
      specs: (v) => [`Gain mesuré : ${v.p!.gain} à 25 % près. G ≈ RC / re = RC × IC / 25 mV.`, "Un condensateur en parallèle sur la résistance d'émetteur.", "Pont de base raide, condensateur de liaison à l'entrée.", "Oscilloscope : pointe sur le collecteur, pince à la masse."],
      palette: { secteur: (v) => ({ label: `Capteur ${fr(v.p!.vin * 1000, 0)} mV crête, 1 kHz`, wave: { shape: "sine", peak: v.p!.vin, freq: 1000 } }), piles: 1, npn: 1, resistances: 4, condensateur: 2, oscillo: 1 },
      need: { pile: 1, gbf: 1, npn: 1, condensateur: 2, oscillo: 1 }, minR: 4,
      time: () => ({ tEnd: 0.004, dt: 1e-5, dcStart: true }),
      variants: [{ volts: 12, min: 0, max: 0, p: { vin: 0.005, gain: 100 } }, { volts: 9, min: 0, max: 0, p: { vin: 0.01, gain: 50 } }, { volts: 12, min: 0, max: 0, p: { vin: 0.002, gain: 200 } }],
      extra: (c) => {
        const q = c.of("npn")[0];
        const e = bjtPins(q).e;
        const bypass = c.of("condensateur").some((k) => c.node(k.a) === c.node(e) || c.node(k.b) === c.node(e)) && c.node(e) !== c.node(groundOf(c)!);
        const sim = c.time();
        const s = sim.scopes[0];
        const m = s ? measureSignal(tail(sim.t, 0.5), tail(s.v, 0.5)) : null;
        const g = m ? m.pp / (2 * c.v.p!.vin) : 0;
        return [
          chk(bypass, "Résistance d'émetteur découplée par un condensateur.", "Il faut une résistance d'émetteur (pour la polarisation) et un condensateur à ses bornes (pour le gain)."),
          chk(near(g, c.v.p!.gain, 0.25), `Gain mesuré : ${fr(g, 0)}.`, `Gain mesuré : ${fr(g, 0)} au lieu de ${c.v.p!.gain}. Règle IC : IC = G × 25 mV / RC.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-2-3-e", level: 2, difficulty: "difficile", chapitre: 5,
      title: "Soixante millivolts par décade", client: "L'Exponentielle",
      radio: "L'Exponentielle affirme que dix fois plus de courant ne déplacent la tension entre base et émetteur que de quelques dizaines de millivolts. Vérifie.",
      points: [
        "Monte le NPN en diode : base reliée au collecteur, émetteur au rail −.",
        "Alimente-le par une résistance et mesure la tension entre base et émetteur.",
        "Change la résistance pour un courant dix fois différent.",
        "Mesure de nouveau, et note l'écart.",
      ],
      lecons: ["2.1E", "2.5J"],
      brief: "Monte un NPN en diode (base reliée au collecteur, émetteur au −), alimenté par une résistance depuis le +. Mesure VBE, puis change la résistance pour un courant dix fois plus grand ou plus petit, et mesure de nouveau : l'écart doit tomber entre 50 et 75 mV.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 10000, 100000], leds: [], transistors: ["npn"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = alive(c, "transistor").find((p) => p.bjt === "npn");
        const pe = q ? pins(q) : null;
        const reads = pe ? c.log.filter((m) => m.mode === "V" && m.power && n(m.red) === n(pe.b) && n(m.black) === n(pe.e) && m.value > 0.5 && m.value < 0.85).map((m) => m.value) : [];
        const spread = reads.length >= 2 ? Math.max(...reads) - Math.min(...reads) : 0;
        return [
          mc("Transistor monté en diode (base sur le collecteur)", !!pe && n(pe.b) === n(pe.c)),
          mc("Émetteur au rail −", !!pe && n(pe.e) === n("T-")),
          mc("Deux mesures de VBE (rouge sur la base)", reads.length >= 2),
          mc("Écart de 50 à 75 mV entre les deux", spread >= 0.05 && spread <= 0.075),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 7 · Deux transistors qui se partagent le travail ———
  {
    level: 2, chapter: 7, name: "Le Tandem", pitch: "Deux transistors qui travaillent ensemble : l'un commande, l'autre encaisse. Un courant de plume pour une lampe entière.",
    quiz: [
      { question: "Un Darlington de deux transistors de β = 100 a un gain en courant d'environ :", options: ["10 000", "200", "100", "1 000 000"], answer: 0, explain: "Les gains se multiplient : β1 × β2 ≈ 10⁴." },
      { question: "Un Darlington saturé a un VCE(sat) d'au moins :", options: ["≈ 0,7 V", "≈ 0,1 V", "0 V", "≈ 2 V"], answer: 0, explain: "Le transistor de sortie ne peut pas descendre sous VBE + VCE(sat) du premier : ≈ 0,7 V, donc il chauffe plus." },
      { question: "Dans un miroir de courant simple, le transistor de référence est monté :", options: ["En diode (base reliée au collecteur)", "En suiveur", "En émetteur commun", "Bloqué"], answer: 0, explain: "Sa VBE, imposée par le courant de référence, est recopiée sur la base du second." },
      { question: "Miroir simple, IREF = 1 mA, β = 100. Courant de sortie ?", options: ["≈ 0,98 mA", "1 mA exactement", "100 mA", "0,5 mA"], answer: 0, explain: "IOUT = IREF / (1 + 2/β) ≈ 0,98 mA : les deux courants de base sont pris sur la référence." },
      { question: "Un push-pull de classe B sans polarisation produit :", options: ["Une distorsion de croisement autour de 0 V", "Un signal parfait", "Un gain de 10", "Une oscillation"], answer: 0, explain: "Entre −0,6 et +0,6 V, aucun transistor ne conduit : un palier apparaît au passage par zéro." },
      { question: "La paire différentielle amplifie surtout :", options: ["La différence entre ses deux entrées", "La somme des entrées", "Le continu de l'alimentation", "Le bruit"], answer: 0, explain: "Le mode commun est rejeté ; la différence est amplifiée par RC / (2 re)." },
      { question: "Dans un push-pull, les deux diodes entre les bases servent à :", options: ["Effacer la zone morte autour de zéro", "Doubler le gain en courant", "Protéger le haut-parleur", "Redresser le signal"], answer: 0, explain: "Elles tiennent les deux transistors au bord de la conduction : le signal passe par zéro sans marche." },
      { question: "Un pilote high-side « NPN puis PNP » : le NPN tire sur la base du PNP. Quand le NPN est bloqué, le PNP est :", options: ["Bloqué (sa base n'est plus tirée)", "Saturé", "Détruit", "Linéaire"], answer: 0, explain: "Sans courant de base, le PNP ne conduit pas. Une résistance base-émetteur l'aide à bien se bloquer." },
      { question: "Ce pilote commande 250 mA avec un PNP forcé à IB = IC/10 et un NPN de β = 100. Courant de commande minimal ?", options: ["≈ 0,25 mA", "25 mA", "2,5 mA", "2,5 µA"], answer: 0, explain: "IB(PNP) = 25 mA tiré par le NPN ; il lui faut au moins 25 / 100 = 0,25 mA." },
      { question: "Un transistor de sortie de push-pull doit dissiper au pire, en classe B, environ :", options: ["0,2 × la puissance de sortie maximale", "La puissance de sortie entière", "Rien", "10 fois la puissance de sortie"], answer: 0, explain: "Le pire cas est à environ 2/π de l'amplitude max : ≈ 0,2 × Pmax par transistor." },
      { question: "Pour égaliser deux sorties d'un miroir alimentant des LED de couleurs différentes :", options: ["Rien de spécial : chaque sortie impose son courant", "Il faut une résistance par LED", "Il faut le même Vf", "C'est impossible"], answer: 0, explain: "Le collecteur d'un miroir est une source de courant : le Vf de la LED ne change presque rien." },
    ],
    mission: {
      id: "boss-2-4-m", level: 2, title: "Le pilote en deux étages", client: "Le Tandem", difficulty: "difficile", chapitre: 7,
      radio: "Le Tandem veut deux transistors qui se passent le relais : un NPN amplifie le courant du bouton, un PNP coupe le fil du +.",
      points: () => [
        "Place le PNP côté +, la lampe dans son collecteur.",
        "Calcule le courant de base du PNP pour le saturer.",
        "Fais tirer cette base vers la masse par le NPN, à travers une résistance.",
        "Calcule la résistance de base du NPN, sous le courant du bouton.",
      ],
      lecons: ["2.2C", "2.2G", "2.7G"],
      brief: (v) => `Une lampe de ${v.volts} V · 2 W, reliée à la masse, doit être commutée côté + par un PNP. Le bouton de commande ne supporte que ${fr(v.p!.ib, 1)} mA : un NPN amplifie d'abord ce courant et tire la base du PNP.`,
      specs: (v) => ["Bouton fermé : lampe allumée. Ouvert : éteinte.", `Le bouton porte ${fr(v.p!.ib, 1)} mA au plus.`, "Le PNP de sortie est saturé : il ne chauffe pas.", "Une résistance limite le courant de base du PNP."],
      palette: { lampe: 1, inter: 1, npn: 1, pnp: 1, resistances: 3 }, need: { lampe: 1, inter: 1, npn: 1, pnp: 1 }, minR: 2,
      logics: [(s) => ({ lampe: s[0] })],
      hint: "NPN : émetteur à la masse, sa base par le bouton et une résistance, son collecteur vers la base du PNP par une résistance.",
      variants: [{ volts: 9, min: 0, max: 0, p: { ib: 0.2 } }, { volts: 12, min: 0, max: 0, p: { ib: 0.2 } }, { volts: 6, min: 0, max: 0, p: { ib: 0.2 } }],
      extra: (c) => {
        const s = c.dc({ closed: allClosed(c) });
        const ib = Math.max(...c.of("inter").map((p) => Math.abs(s.currents[p.id] ?? 0)));
        const out = s.bjts.find((q) => c.of("pnp").some((p) => p.id === q.id));
        return [
          chk(ib <= c.v.p!.ib, `Le bouton porte ${fmA(ib)}.`, `Le bouton porte ${fmA(ib)}, pour ${fr(c.v.p!.ib, 1)} mA au plus.`),
          chk(!!out && out.region === "saturé", `PNP saturé (VCE = ${fV(Math.abs(out?.vce ?? 0))}).`, "Le PNP n'est pas saturé : il chauffe. Plus de courant dans sa base."),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-2-4-e", level: 2, difficulty: "difficile", chapitre: 7,
      title: "Le push-pull au repos", client: "Le Tandem",
      radio: "Le Tandem veut l'étage de sortie de ton ampli sur la plaque : deux transistors de puissance qui se relaient, un haut-parleur derrière son condensateur, et rien qui chauffe tant qu'aucun son ne passe.",
      points: [
        "Pose le BD139 (NPN) et le BD140 (PNP) : collecteur du premier au rail +, collecteur du second au rail −.",
        "Relie les deux émetteurs : c'est la sortie. Relie les deux bases et tiens-les à mi-tension par un pont de deux résistances égales.",
        "Branche le haut-parleur de 8 Ω entre la sortie et le rail −, à travers le condensateur de liaison.",
        "Mesure la sortie par rapport au rail − : elle doit rester à mi-tension, et les transistors ne rien consommer.",
      ],
      lecons: ["2.7B", "2.7C"],
      brief: "Monte l'étage de sortie de l'ampli. Un BD139 et un BD140 : collecteur du BD139 au rail +, collecteur du BD140 au rail −, les deux émetteurs reliés (la sortie), les deux bases reliées et tenues à mi-tension par un pont de deux résistances égales. Le haut-parleur de 8 Ω va de la sortie au rail − à travers un condensateur de liaison : sans lui, le continu traverserait la bobine. Mesure la sortie au repos (3,7 à 5,3 V) ; chaque transistor doit consommer moins de 1 mA.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 10000], leds: [], caps: [100e-9, 220e-6], transistors: ["bd139", "bd140", "npn"], extras: ["ecouteur:8", "ecouteur:2000"] },
      checks: (c) => {
        const n = nets(c.board);
        const qn = alive(c, "transistor").find((p) => p.model === "bd139"), qp = alive(c, "transistor").find((p) => p.model === "bd140");
        const a = qn ? bjtHoles(qn) : null, b = qp ? bjtHoles(qp) : null;
        const out = a ? n(a.e) : "";
        const rs = alive(c, "resistor").filter((r) => !r.role);
        const pont = !!a && !!b && n(a.b) === n(b.b) && rs.some((r) => [n(r.a), n(r.b)].includes(n(a.b)) && [n(r.a), n(r.b)].includes(n("T+"))) && rs.some((r) => [n(r.a), n(r.b)].includes(n(a.b)) && [n(r.a), n(r.b)].includes(n("T-")));
        const hp = alive(c, "resistor").find((r) => r.role === "ecouteur" && (r.ohms ?? 99) <= 16);
        const autre = (p: { a: string; b: string }, x: string) => (n(p.a) === x ? n(p.b) : n(p.b) === x ? n(p.a) : null);
        const liaison = !!hp && !!out && alive(c, "capacitor").some((k) => { const x = autre(k, out); return !!x && x !== n("T-") && autre(hp, x) === n("T-"); });
        const i = (q?: { id: string }) => (q ? Math.abs(c.sim.parts[q.id]?.current ?? 0) * 1000 : 99);
        return [
          mc("Un BD139 et un BD140 sur la plaque", !!qn && !!qp),
          mc("Collecteur du BD139 au rail +, collecteur du BD140 au rail −", !!a && !!b && n(a.c) === n("T+") && n(b.c) === n("T-")),
          mc("Émetteurs reliés (la sortie), bases reliées et tenues par un pont", !!a && !!b && n(a.e) === n(b.e) && pont),
          mc("Haut-parleur de 8 Ω de la sortie au rail −, derrière un condensateur", liaison),
          mc("Sortie mesurée au repos : entre 3,7 et 5,3 V", !!a && measured(c, "V", (v, x, y, p) => p && x === out && y === n("T-") && v >= 3.7 && v <= 5.3)),
          mc("Au repos, moins de 1 mA dans chaque transistor", c.board.power && i(qn) < 1 && i(qp) < 1),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 8 · La contre-réaction ———
  {
    level: 2, chapter: 8, name: "Le Stabilisateur", pitch: "Il se moque du β : quoi qu'on mette comme transistor, son point de repos ne bouge pas.",
    quiz: [
      { question: "Avec une contre-réaction de taux B et un gain en boucle ouverte A très grand, le gain vaut :", options: ["≈ 1 / B", "A", "A × B", "B"], answer: 0, explain: "G = A / (1 + AB) → 1/B quand AB ≫ 1 : le gain ne dépend plus de A." },
      { question: "A = 1 000, B = 0,1. Gain en boucle fermée exact ?", options: ["≈ 9,9", "10", "100", "1 000"], answer: 0, explain: "1 000 / (1 + 100) ≈ 9,90." },
      { question: "Si A chute de moitié (500), le gain précédent (B = 0,1) devient :", options: ["≈ 9,8", "5", "4,95", "10"], answer: 0, explain: "500 / 51 ≈ 9,80 : une chute de 50 % de A ne change le gain que de 1 %." },
      { question: "La résistance d'émetteur non découplée réalise une contre-réaction :", options: ["Série en courant (locale)", "Parallèle en tension", "Positive", "Aucune"], answer: 0, explain: "La tension aux bornes de RE se retranche de l'entrée : c'est une contre-réaction locale." },
      { question: "La polarisation par résistance collecteur-base est stable car :", options: ["Si IC monte, VC baisse et réduit le courant de base", "La base est fixée par une zener", "Le β est fixe", "Elle ne l'est pas"], answer: 0, explain: "Le collecteur « ramène » la base : une contre-réaction en tension." },
      { question: "Avec une polarisation fixe (une seule résistance de base vers le +), si β double :", options: ["IC double", "IC ne change pas", "IC est divisé par 2", "VC double"], answer: 0, explain: "IB est fixé par la résistance : IC = β × IB suit β. D'où l'instabilité." },
      { question: "La contre-réaction négative améliore toujours :", options: ["La linéarité et la stabilité du gain, au prix du gain", "Le gain", "Le bruit seulement", "La puissance"], answer: 0, explain: "On échange du gain contre de la précision, de la linéarité et de la fidélité." },
      { question: "La contre-réaction série en entrée fait monter l'impédance d'entrée d'un facteur :", options: ["1 + AB", "AB", "1 / B", "Rien"], answer: 0, explain: "Le signal d'erreur est réduit de 1 + AB : le courant d'entrée aussi." },
      { question: "Un ampli bouclé a un gain propre de 2 000 et un gain bouclé de 20. Si le gain propre tombe à 1 000, le gain bouclé :", options: ["Ne bouge presque pas", "Tombe à 10", "Double", "S'annule"], answer: 0, explain: "Tant que le gain de boucle reste grand, ce sont les deux résistances du retour qui fixent le gain." },
      { question: "Un pont de base « raide » est un pont dont le courant vaut environ :", options: ["10 fois le courant de base", "Le courant de base", "Le courant de collecteur", "Zéro"], answer: 0, explain: "Ainsi la base ne charge presque pas le pont : VB ne dépend plus du β." },
      { question: "Étage à RE = 1 kΩ, VB = 2,6 V, RC = 3,3 kΩ, 12 V. VC au repos ?", options: ["≈ 5,4 V", "≈ 8,7 V", "≈ 2 V", "12 V"], answer: 0, explain: "IE = (2,6 − 0,6) / 1 000 = 2 mA ; VC = 12 − 3,3 × 2 = 5,4 V." },
    ],
    mission: {
      id: "boss-2-5-m", level: 2, title: "Un point de repos qui ignore le β", client: "Le Stabilisateur", difficulty: "difficile", chapitre: 8,
      radio: "Le Stabilisateur changera ton transistor pour un autre trois fois plus fort. Ton collecteur ne doit presque pas bouger.",
      points: () => [
        "Choisis une résistance d'émetteur qui porte au moins 1 V.",
        "Calcule la résistance de collecteur pour la tension demandée.",
        "Calcule un pont de base raide : dix fois le courant de base du transistor le plus faible.",
        "Vérifie le collecteur avec les deux transistors.",
      ],
      lecons: ["2.5E", "2.5F", "2.8D"],
      brief: (v) => `Polarise un NPN pour que son collecteur se tienne à ${fV(v.p!.vc, 1)} sur la pile de ${v.volts} V, avec un courant de collecteur entre ${v.p!.imin} et ${v.p!.imax} mA. Le Stabilisateur va changer le transistor : β = 100 puis β = 300. Le collecteur ne doit pas bouger de plus de 8 %.`,
      specs: (v) => [`VC = ${fV(v.p!.vc, 1)} à 8 % près, pour β = 100 et pour β = 300.`, `IC entre ${v.p!.imin} et ${v.p!.imax} mA.`, "Quatre résistances au plus. Pense contre-réaction : résistance d'émetteur, pont raide, ou collecteur-base."],
      palette: { npn: 1, resistances: 4 }, need: { npn: 1 }, minR: 2, logics: [() => ({})],
      variants: [{ volts: 12, min: 0, max: 0, p: { vc: 7, imin: 1, imax: 2 } }, { volts: 9, min: 0, max: 0, p: { vc: 5, imin: 0.5, imax: 1.5 } }, { volts: 15, min: 0, max: 0, p: { vc: 8, imin: 2, imax: 4 } }],
      extra: (c) => {
        const q = c.of("npn")[0];
        const g = groundOf(c);
        if (!g) return [];
        const col = bjtPins(q).c;
        const vc1 = pointVolt(withBeta(c.sheet, 100), c.v, col, g), vc3 = pointVolt(withBeta(c.sheet, 300), c.v, col, g);
        const s1 = simulate(withBeta(c.sheet, 100), c.v.volts).bjts[0], s3 = simulate(withBeta(c.sheet, 300), c.v.volts).bjts[0];
        const ok = (x: number) => near(x, c.v.p!.vc, 0.08);
        const icOk = (x?: number) => x !== undefined && x >= c.v.p!.imin && x <= c.v.p!.imax;
        return [
          chk(ok(vc1) && ok(vc3), `VC = ${fV(vc1)} (β = 100) et ${fV(vc3)} (β = 300).`, `VC = ${fV(vc1)} (β = 100) et ${fV(vc3)} (β = 300), pour ${fV(c.v.p!.vc, 1)}. Sans contre-réaction, le point de repos suit le β.`),
          chk(icOk(s1?.icMA) && icOk(s3?.icMA), `IC = ${fmA(s1?.icMA ?? 0)} et ${fmA(s3?.icMA ?? 0)}.`, `IC = ${fmA(s1?.icMA ?? 0)} et ${fmA(s3?.icMA ?? 0)}, hors de ${c.v.p!.imin} à ${c.v.p!.imax} mA.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-2-5-e", level: 2, difficulty: "difficile", chapitre: 8,
      title: "La base qui écoute le collecteur", client: "Le Stabilisateur",
      radio: "Le Stabilisateur ne te laisse qu'une résistance pour tenir la base : celle qui revient du collecteur.",
      points: [
        "Câble la résistance de collecteur depuis le rail +, l'émetteur au rail −.",
        "Relie le collecteur à la base par la résistance de retour.",
        "Calcule-la pour un collecteur vers le milieu de la pile.",
        "Mesure la tension entre collecteur et émetteur.",
      ],
      lecons: ["2.8A", "2.8F"],
      brief: "Polarise un NPN par contre-réaction collecteur-base : une résistance du + au collecteur, une seule résistance du collecteur à la base, émetteur au −. Rien d'autre sur la base. Mesure VCE : il doit tomber entre 3,5 et 5,5 V.",
      tips: [],
      start: [],
      tray: { resistors: [1000, 4700, 47000, 100000, 470000, 1000000], leds: [], transistors: ["npn"] },
      checks: (c) => {
        const n = nets(c.board);
        const q = alive(c, "transistor").find((p) => p.bjt === "npn");
        const pe = q ? pins(q) : null;
        const rs = alive(c, "resistor");
        const fb = !!pe && rs.some((r) => { const s = [n(r.a), n(r.b)]; return s.includes(n(pe.b)) && s.includes(n(pe.c)); });
        const onlyFb = !!pe && rs.filter((r) => [n(r.a), n(r.b)].includes(n(pe.b))).length === 1;
        return [
          mc("Émetteur au rail −", !!pe && n(pe.e) === n("T-")),
          mc("Une seule résistance sur la base, reliée au collecteur", fb && onlyFb),
          mc("Une résistance du + au collecteur", !!pe && rs.some((r) => { const s = [n(r.a), n(r.b)]; return s.includes(n(pe.c)) && s.includes(n("T+")); })),
          mc("VCE mesuré entre 3,5 et 5,5 V", !!pe && measured(c, "V", (v, a, b, p) => p && a === n(pe.c) && b === n(pe.e) && v >= 3.5 && v <= 5.5)),
        ];
      },
      xpPerStar: 100,
    },
  },
  // ——— Section 9 · L'alimentation régulée ———
  {
    level: 2, chapter: 9, name: "Le Régulateur", pitch: "Une tension qui ne bouge pas, et un court-circuit qui ne casse rien. Ou alors c'est lui qui gagne.",
    quiz: [
      { question: "Régulateur zener + ballast NPN : zener 6,2 V. Tension de sortie ?", options: ["≈ 5,6 V", "6,2 V", "6,8 V", "≈ 0,6 V"], answer: 0, explain: "La sortie est l'émetteur : Vz − VBE ≈ 6,2 − 0,6 = 5,6 V." },
      { question: "Limiteur de courant à transistor : Rsense = 12 Ω. Courant maximal ?", options: ["≈ 50 mA", "≈ 12 mA", "≈ 500 mA", "≈ 5 mA"], answer: 0, explain: "Le transistor limiteur conduit quand Rsense × I ≈ 0,6 V : I ≈ 0,6 / 12 = 50 mA." },
      { question: "En court-circuit, ce régulateur (entrée 12 V, limite 50 mA) dissipe dans le ballast :", options: ["≈ 0,6 W", "0 W", "≈ 6 W", "≈ 60 mW"], answer: 0, explain: "Presque toute la tension d'entrée est aux bornes du ballast : 12 × 0,05 = 0,6 W." },
      { question: "Le multivibrateur astable à deux transistors a une demi-période de :", options: ["≈ 0,69 × RB × C", "RB × C", "2 × RB × C", "RC × RB"], answer: 0, explain: "La base remonte de −V à +0,6 V à travers RB : ≈ ln 2 × RB × C." },
      { question: "RB = 47 kΩ, C = 10 µF dans un astable symétrique. Fréquence ?", options: ["≈ 1,5 Hz", "≈ 15 Hz", "≈ 0,15 Hz", "≈ 150 Hz"], answer: 0, explain: "T = 2 × 0,69 × 47 000 × 10⁻⁵ ≈ 0,65 s ; f ≈ 1,5 Hz." },
      { question: "Pourquoi un ballast plutôt qu'une zener seule pour alimenter 200 mA ?", options: ["La zener ne passe que le courant de base : elle ne chauffe plus", "La zener ne tient pas la tension", "Le ballast régule mieux la température", "Pour baisser la tension"], answer: 0, explain: "Le transistor fournit le courant ; la zener n'en voit que 1/β." },
      { question: "Régulateur : entrée 12 V, sortie 5 V, 100 mA. Puissance du ballast ?", options: ["0,7 W", "0,5 W", "1,2 W", "70 mW"], answer: 0, explain: "(12 − 5) × 0,1 = 0,7 W : un TO-92 ne suffit plus." },
      { question: "La « limitation repliée » (foldback) consiste à :", options: ["Réduire encore le courant limite quand la sortie s'effondre", "Augmenter la tension de sortie", "Couper définitivement", "Inverser la sortie"], answer: 0, explain: "En court-circuit, le courant est plus bas que la limite normale : le ballast dissipe moins." },
      { question: "Dans un astable, si l'un des condensateurs est électrolytique monté à l'envers :", options: ["Il reçoit une tension inverse et peut se détruire", "La fréquence double", "Rien", "L'astable s'arrête proprement"], answer: 0, explain: "Le côté collecteur est le plus positif : le + de l'électrolytique doit y aller." },
      { question: "Un astable parfaitement symétrique en simulation peut ne pas démarrer car :", options: ["Les deux transistors restent dans le même état d'équilibre", "Les condensateurs sont trop gros", "Le β est trop faible", "Il démarre toujours"], answer: 0, explain: "Sans dissymétrie ni bruit, l'équilibre instable peut tenir : un écart de valeurs suffit à le rompre." },
      { question: "Une LED de collecteur dans un astable sert à :", options: ["Montrer l'état du transistor (allumée = saturé)", "Fixer la fréquence", "Protéger la base", "Rien"], answer: 0, explain: "Le collecteur passe de 0,1 V (saturé, LED allumée) à presque +V (bloqué, éteinte)." },
    ],
    mission: {
      id: "boss-2-6-m", level: 2, title: "Le régulateur qui survit au court-circuit", client: "Le Régulateur", difficulty: "difficile", chapitre: 9,
      radio: "Le Régulateur mettra ta sortie en court-circuit. Ton alimentation doit tenir sa tension en marche normale, et limiter son courant ce jour-là.",
      points: () => [
        "Alimente la zener, et relie-la à la base du ballast.",
        "Choisis la zener : la tension de sortie, plus 0,7 V.",
        "Calcule la résistance de mesure : 0,65 V à la limite de courant.",
        "Branche le second NPN à ses bornes, et essaie le court-circuit.",
      ],
      lecons: ["2.9D", "2.9G"],
      brief: (v) => `Fabrique une alimentation de ${fV(v.p!.vout, 1)} pour un module de ${v.load} Ω, à partir de la pile de ${v.volts} V : zener, ballast NPN, et un second NPN qui limite le courant à ${v.p!.ilim} mA si la sortie est court-circuitée.`,
      specs: (v) => [`Sortie sur le module : ${fV(v.p!.vout, 1)} à 6 % près.`, `Module remplacé par 1 Ω (court-circuit) : courant de sortie de ${v.p!.ilim} mA au plus, et au moins ${Math.round(v.p!.ilim / 2)} mA.`, "Le limiteur : sa base au début de Rsense, son émetteur à la fin, son collecteur sur la base du ballast."],
      palette: { charge: true, npn: 2, zener: 1, resistances: 3 }, need: { charge: 1, npn: 2, zener: 1 }, minR: 2, logics: [() => ({})],
      variants: [{ volts: 12, min: 0, max: 0, load: 220, p: { vout: 5.3, ilim: 60 } }, { volts: 9, min: 0, max: 0, load: 470, p: { vout: 3.9, ilim: 40 } }, { volts: 15, min: 0, max: 0, load: 470, p: { vout: 8.3, ilim: 60 } }],
      extra: (c) => {
        const rl = c.of("charge")[0];
        const u = Math.abs(pointVolt(c.sheet, c.v, rl.a, rl.b));
        const short = simulate(withLoad(c.sheet, 1), c.v.volts);
        const isc = Math.abs(short.currents[rl.id] ?? 0);
        const burnt = short.bjts.some((q) => q.burnt);
        return [
          chk(near(u, c.v.p!.vout, 0.06), `Le module reçoit ${fV(u)}.`, `Le module reçoit ${fV(u)} au lieu de ${fV(c.v.p!.vout, 1)}. Sortie ≈ Uz − 0,6 V − la chute dans Rsense.`),
          chk(isc <= c.v.p!.ilim && isc >= c.v.p!.ilim / 2 && !burnt, `En court-circuit : ${fmA(isc)}, rien ne grille.`, burnt ? "En court-circuit, le ballast grille : la limitation ne fonctionne pas." : `En court-circuit : ${fmA(isc)}, pour ${Math.round(c.v.p!.ilim / 2)} à ${c.v.p!.ilim} mA. Rsense ≈ 0,6 V / Ilim.`),
        ];
      },
      xpPerStar: XP.difficile,
    },
    montage: {
      id: "boss-2-6-e", level: 2, difficulty: "difficile", chapitre: 9,
      title: "La LED sans résistance", client: "Le Régulateur",
      radio: "Le Régulateur branche une LED sans aucune résistance et pousse la base à fond. Seule ta limitation de courant la sauvera.",
      points: [
        "Ajoute la résistance de mesure sous l'émetteur.",
        "Calcule-la pour la fourchette de courant demandée.",
        "Branche le second NPN : sa base sur la résistance de mesure, son collecteur sur la base du premier.",
        "Mesure la tension aux bornes de la résistance de mesure.",
      ],
      lecons: ["2.9G"],
      brief: "Une LED rouge branchée directement du rail + au collecteur d'un NPN, sans aucune résistance en série. La base reçoit beaucoup trop de courant par 1 kΩ : sans protection, la LED grille. Ajoute une résistance de mesure sous l'émetteur et un second NPN qui vole le courant de base quand elle dépasse 0,6 V. La LED doit tenir entre 15 et 25 mA, et tu mesures la tension aux bornes de la résistance de mesure.",
      tips: [],
      start: [],
      tray: { resistors: [10, 22, 33, 47, 1000], leds: ["rouge"], transistors: ["npn"] },
      checks: (c) => {
        const n = nets(c.board);
        const qs = alive(c, "transistor").filter((p) => p.bjt === "npn");
        const led = alive(c, "led").find((p) => p.color === "rouge");
        const main = qs.find((q) => !!led && n(led.a) === n("T+") && n(led.b) === n(pins(q).c));
        const lim = main && qs.find((q) => q !== main && n(pins(q).c) === n(pins(main).b) && n(pins(q).b) === n(pins(main).e) && n(pins(q).e) === n("T-"));
        const i = led && litLeds(c).includes(led) ? mA(c, led.id) : 0;
        return [
          mc("LED rouge du rail + au collecteur, sans résistance", !!main),
          mc("Second NPN : base sur l'émetteur du premier, collecteur sur sa base", !!lim),
          mc("LED entre 15 et 25 mA", i >= 15 && i <= 25),
          mc("Tension de la résistance de mesure : 0,5 à 0,8 V", !!main && measured(c, "V", (v, a, b, p) => p && a === n(pins(main).e) && b === n("T-") && v >= 0.5 && v <= 0.8)),
          mc("Aucun composant détruit", noDead(c)),
        ];
      },
      xpPerStar: 100,
    },
  },
];
