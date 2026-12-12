"use client";

import Link from "next/link";
import { hubOrigine, useOrigine } from "@/lib/origine";
import { Retour } from "../Retour";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { monLook, monSetup } from "@/lib/boutique";
import { mesTrophees } from "@/lib/mur";
import { DiffGroups, type DiffItem } from "../niveau1/Missions";
import { access, nodeOf } from "@/lib/parcours";
import type { Progress } from "@/lib/progress";
import { Stars } from "../niveau1/ui";
import { neuve, PANNES, T_AIR, rthOf, peutRadiateur, type Q3, LAMPE, MOTEUR, threeLegs, BJT_PINS, BJT_TYPE, isBjtModel, isFetModel, Q3_REF, bobineOhms, Q8_INFO, RAILS, canPlace, canPlaceOpamp, canPlaceTransistor, dipHoles, relayPins, pinNames, type Q8, electro, holesOf, isFetQ, holeLabel, holesOfStrip, isLive, measure, simulate, stripOf, type Board, type BoardState, type HoleId, type MeterMode, type Part, type Probes } from "@/engine/breadboard";
import { formatOhms } from "@/engine/e12";
import { formatFarads, formatHenries } from "@/engine/schema";
import { LiveBench, type ScopeProbes } from "@/engine/live";
import { LEDS, type LedColor } from "@/engine/leds";
import { MONTAGES, type Measure, type Montage } from "@/content/niveau-1/montages";
import type { Piege } from "@/engine/versus";
import type { EtabliScene } from "./scene";
import { FullscreenButton, useFullscreen } from "./fullscreen";
import { Chargement3D } from "../Chargement3D";
import { TableauEditor } from "./Tableau";
import { loadTableau, saveTableau, type Stroke } from "@/lib/tableau";
import { carteEtabli } from "@/content/composants";
import type { OppInput, View } from "./scene";

/** Couleurs des bobines de fil (mêmes valeurs que dans la scène). */
const WIRES: [string, string][] = [["#d33", "rouge"], ["#222", "noir"], ["#2a5bd8", "bleu"], ["#3f8a3f", "vert"], ["#e8a317", "jaune"]];
const MODES: [MeterMode, string, string][] = [["V", "V⎓", "Tension : sondes de part et d'autre du composant"], ["A", "mA", "Courant : ouvre le circuit et insère le multimètre en série"], ["ohm", "Ω", "Résistance : hors tension"], ["beep", "BIP", "Continuité : bipe si c'est relié"]];

/** La liste des montages de l'établi, en trois paliers. */
export function montageItems(progress: Progress, level: number): DiffItem[] {
  return MONTAGES.filter((m) => (m.level ?? 1) === level).map((m) => {
    const a = access(progress, "montage", m.id);
    return {
      id: m.id, title: m.title, client: m.client, meta: m.radio ?? m.brief, difficulty: m.difficulty, stars: progress.montages[m.id] ?? 0,
      href: `/niveau/${level}/etabli?m=${m.id}`, lock: a.open ? { open: true } : { open: false, reason: a.reason }, node: nodeOf("montage", m.id),
    };
  });
}

export function MontageList({ level = 1 }: { level?: number }) {
  const { progress } = useProgress();
  const items = montageItems(progress, level);
  // Un montage réussi l'est dès 1 étoile : on le compte comme fait.
  const hot = items.find((x) => x.lock.open && x.stars < 1)?.id;
  return (
    <section className="pick">
      <header className="pick-head">
        <h2>Établi 3D</h2>
        <p className="muted">Une table, une breadboard, une pile, des fils et un multimètre. Tout se fait sur la table : tu prends les composants dans le bac, tu câbles, tu mesures, puis tu tamponnes la fiche.</p>
      </header>
      <DiffGroups items={items} hot={hot} doneAt={1} />
    </section>
  );
}

const E12_TRAY = [100, 220, 330, 470, 680, 1000, 2200, 3300, 4700, 6800, 10000, 22000];

/** L'établi : tout se fait dans la scène 3D. Seul un fin bandeau d'aide se superpose. */
/** Le montage joué comme manche d'un boss : chaque incident coûte une vie, rien n'est enregistré. */
export interface MontageBoss {
  onIncident: (text: string) => void;
  onDone: () => void;
  hud: React.ReactNode;
  exit: string;
}

/** Le mode versus : l'adversaire en face, et la victoire au premier montage complet. */
export interface MontageVersus {
  opp: OppInput;
  /** Un écran couvre la scène (recherche, présentation du match) : elle ne se redessine pas. */
  couvert?: boolean;
  /** Le match est fini : on ne peut plus rien poser. */
  over: boolean;
  /** Dépannage : une pièce saine vient d'être changée pour rien (pénalité de temps). */
  onPourRien?: () => void;
  /** Sabotage : la carte de l'adversaire est sur la plaque, le joueur clique la pièce à piéger et choisit sa panne. */
  piege?: { pieges: Piege[]; solution: Part[]; choisir: (pg: Piege) => void; reste: number; adversaire: string };
}

/** Pénalité du versus pour une pièce saine changée, en secondes. */
export const VS_POUR_RIEN = 8;

export function MontageView({ m, boss, versus, onReady }: { m: Montage; boss?: MontageBoss; versus?: MontageVersus; /** La scène 3D affiche sa première image. */ onReady?: () => void }) {
  const { progress, update, award, badge, toast, erreur, corrige, decouvre } = useProgress();
  const origine = useOrigine(hubOrigine("etabli", m.level ?? 1));
  const host = useRef<HTMLDivElement>(null);
  const { ref: stage, full, toggle: toggleFull } = useFullscreen<HTMLDivElement>((w) => setMsg(w));
  const [impact, setImpact] = useState(0);
  const scene = useRef<EtabliScene | null>(null);
  const [pret, setPret] = useState(false);
  const [board, setBoard] = useState<Board>(() => ({ parts: m.start.map((p) => ({ ...p })), power: false, volts: 9, supply: true, gen: m.gen, pileOhms: m.pileOhms }));
  // Le transformateur du banc (redresseurs) : sa carte se gagne en le mettant sous tension.
  useEffect(() => { if (board.power && m.gen?.label.startsWith("Transfo")) decouvre(["transfo"]); }, [board.power, m.gen, decouvre]);
  const [scopeP, setScopeP] = useState<ScopeProbes>({ tip: null, gnd: null });
  const bench = useRef(new LiveBench());
  const [liveSim, setLiveSim] = useState<BoardState | null>(null);
  const [scopeView, setScopeView] = useState<{ v: number[]; info: string; vdiv: number }>({ v: [], info: "", vdiv: 1 });
  const [tool, setTool] = useState<string>("");
  const [pending, setPending] = useState<HoleId | null>(null);
  const [hover, setHover] = useState<HoleId | null>(null);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [probes, setProbes] = useState<Probes>({ mode: "V", red: null, black: null });
  const [fuse, setFuse] = useState(true);
  const [log, setLog] = useState<Measure[]>([]);
  const [incidents, setIncidents] = useState(0);
  // Carte en panne (v4.144) : une pièce cliquée peut être changée par une neuve, on compte les mesures et les pièces changées pour rien.
  const neuves = !!m.panne || m.start.some((p) => p.panne);
  const [mesures, setMesures] = useState(0);
  const [pourRien, setPourRien] = useState(0);
  // Le mode d'emploi de la carte en panne reste affiché jusqu'au premier changement de pièce (ou un clic sur « Compris »).
  const [guide, setGuide] = useState(neuves);
  // La pièce cliquée mains libres : un bouton propose de la changer.
  const [choisie, setChoisie] = useState<string | null>(null);
  // Sabotage : la pièce de l'adversaire visée par le piège.
  const piege = versus?.piege;
  const [cible, setCible] = useState<string | null>(null);
  useEffect(() => { if (!piege) setCible(null); }, [piege]);
  const vus = useRef(new Set<string>());
  const compte = useCallback((k: string) => { if (vus.current.has(k)) return; vus.current.add(k); setMesures((n) => n + 1); }, []);
  const versusRef = useRef(versus);
  useEffect(() => { versusRef.current = versus; });
  const [done, setDone] = useState<number | null>(null);
  const [view, setView] = useState<View>("board");
  // Tableau blanc : notes gardées par montage, dessinées sur le tableau posé sur la table.
  const [notes, setNotes] = useState<Stroke[]>([]);
  const [tabOpen, setTabOpen] = useState(false);
  useEffect(() => { setNotes(loadTableau(m.id)); }, [m.id]);
  const changeNotes = (s: Stroke[]) => { setNotes(s); saveTableau(m.id, s); };
  const [msg, setMsg] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const counter = useRef(0);
  const seen = useRef(new Set<string>());
  const bossRef = useRef(boss);
  useEffect(() => { bossRef.current = boss; });

  const tray = useMemo(() => ({ ...m.tray, resistors: m.tray.resistors === "E12" ? E12_TRAY : m.tray.resistors }), [m]);

  // Circuit qui vit dans le temps (condensateurs, GBF) : on avance par petits pas, 16 images par seconde.
  const live = isLive(board);
  useEffect(() => {
    if (!live) { setLiveSim(null); return; }
    const b = bench.current;
    const run = () => {
      const s = b.tick(board, { probes: fuse ? probes : undefined, scope: scopeP });
      setLiveSim(s);
      if (m.scope) {
        const v = b.screen(board);
        const st = b.stats(board);
        const vmax = Math.max(0.05, ...v.map(Math.abs));
        const vdiv = NICE_V.find((x) => x * 4 >= vmax) ?? 50;
        const tdiv = b.window(board) / 10;
        setScopeView({ v, vdiv, info: scopeP.tip && scopeP.gnd ? `${fmtNum(vdiv)} V/div · ${fmtT(tdiv)}/div${st ? ` · ${fmtNum(st.pp)} V cc · moy. ${fmtNum(st.mean)} V` : ""}${b.events.fronts !== undefined ? ` · ${b.events.fronts} front${b.events.fronts > 1 ? "s" : ""} depuis l'appui` : ""}` : "" });
      }
    };
    run();
    const id = setInterval(run, 60);
    return () => clearInterval(id);
  }, [live, board, probes, fuse, scopeP, m.scope]);

  const dcSim = useMemo(() => simulate(board, fuse ? probes : undefined), [board, probes, fuse]);
  const sim = live && liveSim ? liveSim : dcSim;
  const reading = useMemo(() => {
    if (!probes.red || !probes.black) return null;
    if (probes.mode === "A" && !fuse) return { value: NaN, display: "FUSE" };
    if (live && liveSim && (probes.mode === "V" || probes.mode === "A")) {
      // Le multimètre affiche une moyenne : ce qu'il lit sur un signal qui bouge.
      if (probes.mode === "V") {
        const v = (liveSim.volts[stripOf(probes.red)] ?? 0) - (liveSim.volts[stripOf(probes.black)] ?? 0);
        return { value: Math.round(v * 100) / 100, display: `${fr2(v)} V` };
      }
      const i = liveSim.parts.__shunt?.current ?? 0;
      if (Math.abs(i) > 0.4) return { value: NaN, display: "FUSE", fuseBlown: true, warning: "Trop de courant à travers le multimètre : son fusible a fondu. Un ampèremètre se branche en série." };
      return { value: Math.round(i * 10000) / 10, display: `${fr1(i * 1000)} mA` };
    }
    return measure(board, probes.mode, probes.red, probes.black);
  }, [board, probes, fuse, live, liveSim]);
  const lcd = reading ? reading.display : probes.mode === "V" ? "0,00 V" : probes.mode === "A" ? (fuse ? "0,0 mA" : "FUSE") : "OL";

  // Flash rouge et secousse de la scène après un accident.
  useEffect(() => {
    if (!impact) return;
    const t = setTimeout(() => setImpact(0), 700);
    return () => clearTimeout(t);
  }, [impact]);

  // Échap pose l'outil en main (le navigateur l'utilise d'abord pour quitter le plein écran).
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.fullscreenElement) { setTool(""); setPending(null); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  // Messages éphémères.
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 4500);
    return () => clearTimeout(t);
  }, [msg]);

  // Scène 3D, chargée côté navigateur uniquement.
  const handlers = useRef({ hover: (_h: HoleId | null, _l: string | null) => {}, clickHole: (_: HoleId) => {}, clickPart: (_: string) => {}, action: (_: string) => {} });
  useEffect(() => {
    let alive = true;
    let s: EtabliScene | null = null;
    setPret(false);
    import("./scene").then(({ EtabliScene }) => {
      if (!alive || !host.current) return;
      s = new EtabliScene(host.current, {
        hover: (h, l) => handlers.current.hover(h, l),
        clickHole: (h) => handlers.current.clickHole(h),
        clickPart: (id) => handlers.current.clickPart(id),
        action: (a) => handlers.current.action(a),
      }, true);
      scene.current = s;
      setTick((t) => t + 1);
    });
    return () => { alive = false; s?.dispose(); scene.current = null; };
  }, [m.id]);

  const incident = useCallback((key: string, text: string) => {
    if (seen.current.has(key)) return;
    seen.current.add(key);
    setIncidents((n) => n + 1);
    toast(text);
    bossRef.current?.onIncident(text);
    if (!bossRef.current) erreur(`etabli:${m.id}`, { kind: "etabli", titre: m.title, detail: text, fix: m.tips[0], href: `/niveau/${m.level ?? 1}/etabli?m=${m.id}` });
  }, [toast, erreur, m.id, m.title, m.tips, m.level]);

  // Conséquences physiques : LED grillée, résistance qui chauffe, court-circuit.
  useEffect(() => {
    if (sim.short) {
      incident(`short${counter.current++}`, "Court-circuit : la pile débite plus de 1 A. Étincelles, alimentation coupée.");
      scene.current?.shortCircuit();
      setImpact(Date.now());
      setBoard((b) => ({ ...b, power: false }));
      return;
    }
    const burnt = board.parts.filter((p) => p.kind === "led" && !p.dead && sim.parts[p.id]?.burnt);
    if (burnt.length) {
      for (const p of burnt) incident(`burn${p.id}`, `La LED a grillé : ${Math.round(sim.parts[p.id].current * 1000)} mA pour 30 mA maximum. Elle est morte : retire-la à la pince et prends-en une neuve.`);
      setImpact(Date.now());
      badge("grille");
      setBoard((b) => ({ ...b, parts: b.parts.map((p) => (burnt.some((x) => x.id === p.id) ? { ...p, dead: true } : p)) }));
    }
    const popped = board.parts.filter((p) => p.kind === "capacitor" && !p.dead && sim.parts[p.id]?.burnt);
    if (popped.length) {
      for (const p of popped) incident(`pop${p.id}`, (sim.parts[p.id]?.voltage ?? 0) < 0
        ? "Le condensateur électrolytique a éclaté : il était monté à l'envers. Sa borne + (patte longue) va toujours vers le +. Retire-le à la pince."
        : "Le condensateur a éclaté : tension trop forte pour lui. Retire-le à la pince.");
      setImpact(Date.now());
      setBoard((b) => ({ ...b, parts: b.parts.map((p) => (popped.some((x) => x.id === p.id) ? { ...p, dead: true } : p)) }));
    }
    const fried = board.parts.filter((p) => p.kind === "transistor" && !p.dead && sim.parts[p.id]?.burnt);
    if (fried.length) {
      for (const p of fried) incident(`fry${p.id}`, `${p.fet ? `Le FET a claqué : ${Math.round(Math.abs(sim.parts[p.id].current) * 1000)} mA de drain, ${Math.round(Math.abs(sim.parts[p.id].power) * 1000)} mW. ${p.fetModel ? "Sans radiateur, l'IRLZ44N ne dissipe que 2 W : il doit être franchement passant (grille bien au-dessus du seuil), pas à moitié ouvert." : "Un petit MOSFET TO-92 tient 200 mA : il faut une résistance pour limiter le courant de drain, ou un MOSFET de puissance."}` : `Le transistor a claqué : ${Math.round(Math.abs(sim.parts[p.id].current) * 1000)} mA de collecteur, ${Math.round(Math.abs(sim.parts[p.id].power) * 1000)} mW. Sans résistance de base ou de collecteur, rien ne limite le courant.`} Retire-le à la pince.`);
      setImpact(Date.now());
      setBoard((b) => ({ ...b, parts: b.parts.map((p) => (fried.some((x) => x.id === p.id) ? { ...p, dead: true } : p)) }));
    }
    const chips = board.parts.filter((p) => p.kind === "opamp" && !p.dead && sim.parts[p.id]?.burnt);
    if (chips.length) {
      for (const p of chips) {
        const v = sim.parts[p.id]?.voltage ?? 0, info = Q8_INFO[p.op ?? "tl071"];
        incident(`chip${p.id}`, v < 0
          ? `Le ${info.ref} a claqué : alimenté à l'envers (${v.toFixed(1).replace(".", ",")} V entre V+ et V−). Vérifie le brochage : V+ et V− ne sont pas aux mêmes broches sur tous les AOP. Retire-le à la pince.`
          : `Le ${info.ref} a claqué : ${v.toFixed(1).replace(".", ",")} V d'alimentation pour ${info.vmax} V au plus. Retire-le à la pince et choisis un AOP qui tient la tension de la pile.`);
      }
      setImpact(Date.now());
      setBoard((b) => ({ ...b, parts: b.parts.map((p) => (chips.some((x) => x.id === p.id) ? { ...p, dead: true } : p)) }));
    }
    const coils = board.parts.filter((p) => p.kind === "relay" && !p.dead && sim.parts[p.id]?.burnt);
    if (coils.length) {
      for (const p of coils) incident(`coil${p.id}`, `La bobine du relais ${p.rating} V a grillé : ${Math.abs(sim.parts[p.id].voltage).toFixed(1).replace(".", ",")} V à ses bornes. Une bobine supporte sa tension nominale, pas beaucoup plus. Retire-le à la pince et prends un relais fait pour la pile.`);
      setImpact(Date.now());
      setBoard((b) => ({ ...b, parts: b.parts.map((p) => (coils.some((x) => x.id === p.id) ? { ...p, dead: true } : p)) }));
    }
    const bulbs = board.parts.filter((p) => p.role === "lampe" && !p.dead && sim.parts[p.id]?.burnt);
    if (bulbs.length) {
      for (const p of bulbs) incident(`bulb${p.id}`, `L'ampoule ${p.rating ?? LAMPE.volts} V a claqué : ${Math.abs(sim.parts[p.id].voltage).toFixed(1).replace(".", ",")} V à ses bornes. Le filament supporte sa tension nominale, pas 40 % de plus. Retire-la à la pince et limite la tension.`);
      setImpact(Date.now());
      setBoard((b) => ({ ...b, parts: b.parts.map((p) => (bulbs.some((x) => x.id === p.id) ? { ...p, dead: true } : p)) }));
    }
    const fuses = board.parts.filter((p) => p.role === "fusible" && !p.dead && Math.abs(sim.parts[p.id]?.current ?? 0) > (p.rating ?? 0.5));
    if (fuses.length) {
      for (const p of fuses) incident(`fuse-part${p.id}`, `Le fusible de ${fuseName(p.rating ?? 0.5)} a fondu : ${Math.round(Math.abs(sim.parts[p.id].current) * 1000)} mA l'ont traversé. Il a protégé le circuit ; trouve la cause, puis remplace-le (pince, puis un neuf du bac).`);
      setImpact(Date.now());
      setBoard((b) => ({ ...b, parts: b.parts.map((p) => (fuses.some((x) => x.id === p.id) ? { ...p, dead: true } : p)) }));
    }
    // Un transistor qui chauffe sans claquer : l'établi annonce la température de la puce, une fois par palier de 20 °C.
    for (const p of board.parts) {
      const t = p.kind === "transistor" && !p.dead && !sim.parts[p.id]?.burnt ? sim.parts[p.id]?.temp ?? 0 : 0;
      if (t < 80) continue;
      const key = `temp${p.id}:${Math.floor(t / 20)}:${+!!p.radiateur}`;
      if (seen.current.has(key)) continue;
      seen.current.add(key);
      toast(`Le ${p.fetModel || p.model ? Q3_REF[(p.fetModel ?? p.model) as Q3] : "transistor"} chauffe : ${fr2(Math.abs(sim.parts[p.id].power))} W, puce à ${Math.round(t)} °C (${p.radiateur ? "avec radiateur" : "boîtier seul"}, ${rthOf(p)} °C/W, air à ${T_AIR} °C). ${peutRadiateur(p) && !p.radiateur ? "Clique-le, mains libres, pour lui pincer un radiateur." : "Au-delà de 80 °C, il lui faut moins de watts."}`);
    }
    for (const p of board.parts) if (p.kind === "resistor" && !p.role && sim.parts[p.id]?.overloaded) incident(`hot${p.id}`, `La résistance ${formatOhms(p.ohms ?? 0)} chauffe : ${Math.round(sim.parts[p.id].power * 1000)} mW pour 250 mW.`);
    if (Object.values(sim.parts).some((p) => p.lit && !p.burnt)) badge("lumiere");
  }, [sim, board.parts, incident, badge, toast]);

  // Fusible du multimètre, et journal des mesures (pour les contrôles).
  useEffect(() => {
    if (!reading || !probes.red || !probes.black) return;
    if ("fuseBlown" in reading && reading.fuseBlown) {
      setFuse(false);
      incident(`fuse${counter.current++}`, "Fusible du multimètre fondu : un ampèremètre se branche en série. Le fusible de rechange est posé à côté de l'appareil.");
      return;
    }
    if (reading.warning) setMsg(reading.warning);
    compte(`${probes.mode}|${stripOf(probes.red)}|${stripOf(probes.black)}|${+board.power}`);
    if (Number.isFinite(reading.value)) {
      const entry: Measure = { mode: probes.mode, red: probes.red, black: probes.black, value: reading.value, power: board.power };
      setLog((l) => (l.some((x) => x.mode === entry.mode && x.red === entry.red && x.black === entry.black && Math.abs(x.value - entry.value) < 1e-6 && x.power === entry.power) ? l : [...l.slice(-40), entry]));
      if (probes.mode === "A" && board.power && entry.value > 0.001) badge("mesureur");
    }
    else if (probes.mode === "ohm" && reading.display === "OL") {
      // Un circuit ouvert est aussi un relevé : « rien dans ce sens » se note au carnet, sans valeur.
      const entry: Measure = { mode: "ohm", red: probes.red, black: probes.black, value: NaN, power: board.power };
      setLog((l) => (l.some((x) => x.mode === "ohm" && x.red === entry.red && x.black === entry.black && Number.isNaN(x.value) && x.power === entry.power) ? l : [...l.slice(-40), entry]));
    }
  }, [reading, probes, board.power, incident, badge, compte]);

  // Une sonde d'oscilloscope posée (pointe et masse) compte aussi comme une mesure.
  useEffect(() => { if (scopeP.tip && scopeP.gnd) compte(`scope|${stripOf(scopeP.tip)}|${stripOf(scopeP.gnd)}`); }, [scopeP, compte]);

  // La scène ne se reconstruit que si ce qu'on voit change (LED, surchauffe), pas à chaque pas de calcul.
  const visKey = JSON.stringify(Object.entries(sim.parts).map(([id, p]) => [id, p.lit ? Math.round(p.current * 2000) : 0, !!p.overloaded, !!p.burnt, p.voltage >= 3, !!p.closed]));
  const sceneSim = useMemo(() => sim, [visKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const ctx = { board, sim, log, events: { ...bench.current.events }, scope: { ...scopeP, stats: bench.current.stats(board) } };
  const checks = m.checks(ctx);
  const allOk = checks.length > 0 && checks.every((c) => c.ok);
  // Carte en panne : une étoile de moins au-delà du budget de mesures, une par pièce saine changée.
  const horsBudget = m.panne && mesures > m.panne.budget ? 1 : 0;
  const stars = Math.max(1, 3 - incidents - (m.panne ? pourRien + horsBudget : 0));

  const validate = () => {
    if (done !== null) return;
    if (!allOk) { setMsg("Tous les contrôles de la fiche ne sont pas encore verts."); setView("sheet"); return; }
    setDone(stars);
    if (boss) { boss.onDone(); return; }
    corrige(`etabli:${m.id}`);
    const prev = progress.montages[m.id] ?? 0;
    update((p) => ({ ...p, montages: { ...p.montages, [m.id]: Math.max(p.montages[m.id] ?? 0, stars) } }));
    if (stars > prev) award((stars - prev) * m.xpPerStar, `montage ${m.title}`, "etabli");
    badge("etabli");
    if (stars === 3) badge("parfait");
  };

  const sheet = useMemo(() => ({
    title: m.title,
    radio: m.radio,
    brief: m.brief,
    points: m.points,
    lecons: m.lecons,
    checks: m.xpPerStar > 0 ? checks : [{ label: "Montage libre : expérimente, rien à valider", ok: true }],
    footer: boss ? `Incidents : ${incidents}. Chaque incident coûte une vie.${neuves ? ` Pièces saines changées : ${pourRien}${versus ? ` (+${VS_POUR_RIEN} s chacune)` : ""}.` : ""}` : m.panne ? `Mesures : ${mesures} / ${m.panne.budget} · pièces saines changées : ${pourRien} · incidents : ${incidents} · ${stars} étoile${stars > 1 ? "s" : ""} au mieux. Astuce : ${m.tips[0] ?? ""}` : `Incidents : ${incidents} · ${incidents === 0 ? "3 étoiles possibles" : `${stars} étoile${stars > 1 ? "s" : ""} au mieux`}. Astuce : ${m.tips[0] ?? ""}`,
    canValidate: m.xpPerStar > 0 && allOk && done === null,
    done,
  }), [m, JSON.stringify(checks), incidents, stars, allOk, done, mesures, pourRien, neuves]);

  useEffect(() => {
    scene.current?.update({ vise: !!piege, parts: piege ? piege.solution : board.parts, sim: sceneSim, power: piege ? false : board.power, board: { temp: board.temp, lux: board.lux }, red: probes.red, black: probes.black, pending, lcd, mode: probes.mode, tool, fuse, tray, sheet, gen: m.gen?.label ?? null, genAt: m.gen?.at ?? null, scope: m.scope ? scopeP : null });
  }, [board, sceneSim, probes, pending, lcd, tool, fuse, tray, sheet, tick, scopeP, m, piege?.solution]);

  useEffect(() => { scene.current?.drawScope(scopeView.v, scopeView.info, scopeView.vdiv); }, [scopeView, tick]);

  useEffect(() => { scene.current?.view(view); }, [view, tick]);
  const setupKey = JSON.stringify(monSetup(progress));
  useEffect(() => { scene.current?.setSetup(JSON.parse(setupKey)); }, [setupKey, tick]);
  const tropheesKey = JSON.stringify(mesTrophees(progress));
  useEffect(() => { scene.current?.setTrophees(JSON.parse(tropheesKey)); }, [tropheesKey, tick]);
  const lookKey = JSON.stringify(monLook(progress));
  useEffect(() => { scene.current?.setLook(JSON.parse(lookKey)); }, [lookKey, tick]);
  useEffect(() => { scene.current?.setOpponent(versus?.opp ?? null); }, [versus?.opp, tick]);
  // Le tableau blanc est un objet de la table : ses notes y sont redessinées à chaque changement.
  useEffect(() => { scene.current?.setNotes(notes); }, [notes, tick]);
  useEffect(() => { scene.current?.veille(!!versus?.couvert && pret); }, [versus?.couvert, pret, tick]);
  // Tout est posé (plaque, tenue, adversaire) : la scène compile ses shaders en tâche de fond, puis s'affiche.
  const onReadyRef = useRef(onReady);
  useEffect(() => { onReadyRef.current = onReady; });
  useEffect(() => {
    const s = scene.current;
    if (!s) return;
    let alive = true;
    void s.demarrer().then(() => { if (alive && scene.current === s) { setPret(true); onReadyRef.current?.(); } });
    return () => { alive = false; };
  }, [tick]);

  const pick = (t: string) => {
    setPending(null);
    setTool((cur) => (cur === t ? "" : t));
  };

  /** Change une pièce par une neuve (carte en panne, dépannage) : hors tension, et une pièce saine changée est pénalisée. */
  const changer = (id: string) => {
    setChoisie(null);
    const part = board.parts.find((p) => p.id === id);
    if (!part) return;
    if (board.power) { setMsg("Coupe d'abord l'alimentation : on ne change pas une pièce sous tension."); return; }
    const fresh = neuve(part);
    setBoard((b) => ({ ...b, parts: b.parts.map((p) => (p.id === id ? fresh : p)) }));
    setGuide(false);
    if (part.panne) setMsg(`${partName(fresh, m.tray.hideValues)} : pièce neuve posée à la place. Remets sous tension et regarde la fiche.`);
    else {
      setPourRien((n) => n + 1);
      versusRef.current?.onPourRien?.();
      setMsg(`${partName(fresh, m.tray.hideValues)} changée… mais elle était saine : pièce changée pour rien${versusRef.current ? ` (+${VS_POUR_RIEN} s)` : m.panne ? " (une étoile de moins)" : ""}. Mesure avant de changer.`);
    }
  };

  handlers.current = {
    hover: (h, l) => {
      setHover(h);
      // Pièce visée avec la pince : on dit ce que fera le clic.
      const vise = l?.startsWith("__part:") ? (piege ? piege.solution : board.parts).find((p) => p.id === l.slice(7)) : undefined;
      setHoverLabel(vise ? `Clic : ${piege ? "piéger" : "retirer"} ${partName(vise, m.tray.hideValues)}` : l?.startsWith("__part:") ? null : l);
    },
    action: (a) => {
      // Sabotage : tant que le piège n'est pas posé, les outils restent sur la table.
      if (piege && !["sheet", "tableau", "opp"].includes(a)) { setMsg("Pose d'abord ton piège : clique une pièce de la carte de ton adversaire."); return; }
      if (a === "power") { setBoard((b) => ({ ...b, power: !b.power })); return; }
      if (a === "sheet") { setView((v) => (v === "sheet" ? "board" : "sheet")); return; }
      if (a === "validate") { validate(); return; }
      if (a === "tableau") { setTabOpen(true); return; }
      if (a === "opp") { setView("opp"); return; }
      if (a === "fuse") {
        if (fuse) setMsg("Le fusible du multimètre est intact.");
        else { setFuse(true); setMsg("Fusible remplacé. Le multimètre mesure à nouveau les courants."); }
        return;
      }
      if (a.startsWith("mode:")) { setProbes((p) => ({ ...p, mode: a.slice(5) as MeterMode })); return; }
      if (a === "probes:away") { setProbes((p) => ({ ...p, red: null, black: null })); setTool(""); return; }
      if (a === "scope:away") { setScopeP({ tip: null, gnd: null }); bench.current.clearScope(); setTool(""); return; }
      if (a.startsWith("tool:")) { setView("board"); pick(a); }
    },
    clickPart: (id) => {
      if (piege) { setCible(id); return; }
      const touched = board.parts.find((p) => p.id === id);
      // Carte en panne, mains libres : la pièce cliquée est choisie, un bouton propose de la changer.
      // Un potentiomètre ou un interrupteur garde en plus son geste (tourner, basculer).
      if (!tool && neuves && touched) setChoisie(id);
      if (!tool && touched?.role === "pot") {
        const r = Math.round(((touched.ratio ?? 0.5) + 0.1) * 10) / 10;
        const ratio = r > 1.001 ? 0 : r;
        setBoard((b) => ({ ...b, parts: b.parts.map((p) => (p.id === id ? { ...p, ratio } : p)) }));
        setMsg(`Tu tournes le curseur : ${Math.round(ratio * 100)} % de la piste depuis la patte gauche.`);
        return;
      }
      if (!tool && (touched?.role === "inter" || touched?.role === "inverseur")) {
        const closed = !touched.closed;
        setBoard((b) => ({ ...b, parts: b.parts.map((p) => (p.id === id ? { ...p, closed } : p)) }));
        setMsg(touched.role === "inter" ? (closed ? "Tu pousses la glissière : contact fermé, le courant passe." : "Tu tires la glissière : contact ouvert, plus rien ne passe.") : `Tu bascules l'inverseur : le commun (patte du milieu) rejoint maintenant la patte ${closed ? "droite" : "gauche"}.`);
        return;
      }
      if (!tool && touched && peutRadiateur(touched) && !touched.dead) {
        const radiateur = !touched.radiateur;
        setBoard((b) => ({ ...b, parts: b.parts.map((p) => (p.id === id ? { ...p, radiateur } : p)) }));
        setMsg(radiateur ? `Tu pinces un radiateur sur la semelle : ${rthOf({ ...touched, radiateur: true })} °C/W au lieu de ${rthOf({ ...touched, radiateur: false })}. Clique encore pour l'enlever.` : "Radiateur enlevé : le boîtier est de nouveau seul face à l'air.");
        return;
      }
      if (!tool && touched?.role === "ctn") {
        const hot = (board.temp ?? 25) < 40;
        setBoard((b) => ({ ...b, temp: hot ? 60 : 25 }));
        setMsg(hot ? "Tu chauffes la thermistance au sèche-cheveux : 60 °C. Clique-la encore pour la laisser refroidir." : "La thermistance revient à 25 °C.");
        return;
      }
      if (!tool && touched?.role === "ldr") {
        const dark = (board.lux ?? 100) > 10;
        setBoard((b) => ({ ...b, lux: dark ? 1 : 100 }));
        setMsg(dark ? "Tu caches la photorésistance sous ta main : presque le noir. Clique-la encore pour la découvrir." : "La photorésistance revoit la lumière de l'atelier.");
        return;
      }
      if (tool === "tool:remove") {
        const part = board.parts.find((p) => p.id === id);
        setBoard((b) => ({ ...b, parts: b.parts.filter((p) => p.id !== id) }));
        if (part) setMsg(`${partName(part, m.tray.hideValues)} retiré${part.kind === "resistor" || part.kind === "led" || part.kind === "diode" ? "e" : ""}.`);
        return;
      }
      if (tool === "tool:probe") {
        const part = board.parts.find((p) => p.id === id);
        if (part) handlers.current.clickHole(part.a);
      }
    },
    clickHole: (h) => {
      if (piege) { const part = piege.solution.find((p) => holesOf(p).includes(h)); if (part) setCible(part.id); else setMsg("Clique une pièce de la carte de ton adversaire."); return; }
      // Carte en panne : un trou occupé par une patte choisit la pièce, comme un clic sur la pièce.
      if (!tool && neuves) { const part = board.parts.find((p) => holesOf(p).includes(h)); if (part) { handlers.current.clickPart(part.id); return; } }
      if (!tool) { setMsg("Prends d'abord un outil ou un composant sur la table : bac, pince ou sondes."); return; }
      if (tool === "tool:remove") {
        const part = board.parts.find((p) => holesOf(p).includes(h));
        if (part) handlers.current.clickPart(part.id);
        return;
      }
      if (tool === "tool:probe") {
        setProbes((pr) => (!pr.red || pr.black ? { ...pr, red: h, black: null } : { ...pr, black: h }));
        return;
      }
      if (tool === "tool:scope") {
        bench.current.clearScope();
        setScopeP((sp) => (!sp.tip || sp.gnd ? { tip: h, gnd: null } : { ...sp, gnd: h }));
        return;
      }
      if (tool.startsWith("tool:opamp:")) {
        const err = canPlaceOpamp(board, h);
        if (err) { setMsg(err); return; }
        const col = Number(h.slice(1));
        const op = tool.split(":")[2] as Q8;
        setBoard((b) => ({ ...b, parts: [...b.parts, { id: `u${++counter.current}`, kind: "opamp", a: `e${col}`, b: `f${col}`, op }] }));
        setMsg(`${Q8_INFO[op].ref} posé : broche 1 en ${`e${col}`}, encoche à gauche. Survole ses broches pour voir leur rôle.`);
        decouvre([op]);
        return;
      }
      if (tool.startsWith("tool:relais:")) {
        const err = canPlaceOpamp(board, h)?.replace("Un AOP DIP-8", "Un relais").replace("la broche 1", "la première broche de bobine") ?? null;
        if (err) { setMsg(err); return; }
        const col = Number(h.slice(1));
        const rating = Number(tool.split(":")[2]);
        setBoard((b) => ({ ...b, parts: [...b.parts, { id: `u${++counter.current}`, kind: "relay", a: `e${col}`, b: `f${col}`, rating }] }));
        decouvre(["relais"]);
        setMsg(`Relais ${rating} V posé : bobine en e${col} et f${col}, contact COM en e${col + 3} et NO (travail) en f${col + 3}. Survole ses broches pour les voir.`);
        return;
      }
      if (!pending) { setPending(h); return; }
      const err = tool.startsWith("tool:transistor") || tool.startsWith("tool:pot") || tool.startsWith("tool:inverseur") ? canPlaceTransistor(board, pending, h)?.replace("Un transistor", "Un potentiomètre").replace("l'émetteur", "une patte").replace(" (collecteur)", "") ?? null : canPlace(board, pending, h);
      if (err) { setMsg(err); setPending(null); return; }
      const id = `u${++counter.current}`;
      const [, kind, value] = tool.split(":");
      const part: Part = kind === "wire" ? { id, kind: "wire", a: pending, b: h, wire: value }
        : kind === "resistor" ? { id, kind: "resistor", a: pending, b: h, ohms: Number(value) }
        : kind === "capacitor" ? { id, kind: "capacitor", a: pending, b: h, farads: Number(value) }
        : kind === "inductor" ? { id, kind: "inductor", a: pending, b: h, henries: Number(value) }
        : kind === "diode" ? { id, kind: "diode", a: pending, b: h }
        : kind === "zener" ? { id, kind: "diode", a: pending, b: h, zener: Number(value) }
        : kind === "schottky" ? { id, kind: "diode", a: pending, b: h, schottky: true }
        : kind === "pot" ? { id, kind: "resistor", a: pending, b: h, role: "pot", ohms: Number(value), ratio: 0.5 }
        : kind === "ctn" ? { id, kind: "resistor", a: pending, b: h, role: "ctn", ohms: Number(value) }
        : kind === "ldr" ? { id, kind: "resistor", a: pending, b: h, role: "ldr" }
        : kind === "inter" ? { id, kind: "resistor", a: pending, b: h, role: "inter", closed: false }
        : kind === "inverseur" ? { id, kind: "resistor", a: pending, b: h, role: "inverseur", closed: false }
        : kind === "lampe" ? { id, kind: "resistor", a: pending, b: h, role: "lampe", rating: Number(value) || LAMPE.volts, ohms: ((Number(value) || LAMPE.volts) / LAMPE.volts) * LAMPE.ohms }
        : kind === "moteur" ? { id, kind: "resistor", a: pending, b: h, role: "moteur", ohms: MOTEUR.ohms }
        : kind === "fusible" ? { id, kind: "resistor", a: pending, b: h, role: "fusible", rating: Number(value) }
        : kind === "buzzer" ? { id, kind: "resistor", a: pending, b: h, role: "buzzer" }
        : kind === "ecouteur" ? { id, kind: "resistor", a: pending, b: h, role: "ecouteur", ohms: Number(value) }
        : kind === "transistor" ? (isFetModel(value) ? { id, kind: "transistor", a: pending, b: h, fet: "nmos", fetModel: value }
          : isFetQ(value) ? { id, kind: "transistor", a: pending, b: h, fet: value }
          : isBjtModel(value) ? { id, kind: "transistor", a: pending, b: h, bjt: BJT_TYPE[value], model: value }
          : { id, kind: "transistor", a: pending, b: h, bjt: value as "npn" | "pnp" })
        : { id, kind: "led", a: pending, b: h, color: value as LedColor };
      if (part.kind !== "wire" && !threeLegs(part) && stripOf(part.a) === stripOf(part.b)) setMsg("Attention : les deux pattes sont dans la même bande, le composant est court-circuité.");
      setBoard((b) => ({ ...b, parts: [...b.parts, part] }));
      const carte = carteEtabli(part);
      if (carte) decouvre([carte]);
      setPending(null);
    },
  };

  const hint = pending ? `Premier point : ${holeLabel(pending)}. Clique le second.`
    : hoverLabel ?? (hover ? `${holeLabel(hover)}${pinInfo(board, hover)} · relié à ${describeStrip(hover)}` : toolLine(tool, probes, scopeP, m.tray.hideValues));

  return (
    <div className="etabli">
      <div className={`etabli-stage${impact ? " impact" : ""}${full ? " full" : ""}${versus ? " vs" : ""}${versus?.over ? " vs-over" : ""}`} ref={stage}>
        <div className="etabli-canvas" ref={host} />
        {!versus && <Chargement3D on={!pret} titre="Préparation de l'établi" sous="Plaque, composants et outils se mettent en place" />}
        <div className="etabli-top">
          <Retour href={boss?.exit ?? origine.href} label={boss ? "Abandonner le combat" : `Retour : ${origine.label}`} />
          <b>{m.title}</b>
          {m.panne && <span className={`etabli-compte${horsBudget ? " bad" : ""}`} title="Mesures faites, sur le nombre permis pour garder trois étoiles">Mesures {mesures}/{m.panne.budget}{pourRien ? ` · ${pourRien} pièce${pourRien > 1 ? "s" : ""} changée${pourRien > 1 ? "s" : ""} pour rien` : ""}</span>}
          {done !== null && !boss && <span className="etabli-done"><Stars n={done} /></span>}
        </div>
        {boss?.hud}
        <InHand hide={m.tray.hideValues} tool={tool} pending={pending} drop={() => { setTool(""); setPending(null); }} pick={(t) => { setPending(null); setTool(t); }} />
        {(tool === "tool:probe" || probes.red || probes.black) && (
          <div className="meter-hud" aria-label="Multimètre">
            <div className={`meter-lcd${lcd === "FUSE" ? " bad" : ""}`}>{lcd}</div>
            <div className="meter-modes">
              {MODES.map(([k, t, help]) => (
                <button key={k} aria-pressed={probes.mode === k} title={help} onClick={() => setProbes((p) => ({ ...p, mode: k }))}>{t}</button>
              ))}
            </div>
            <p className="meter-help">{MODES.find(([k]) => k === probes.mode)?.[2]}</p>
            <div className="meter-probes">
              <span className={`pr red${!probes.red || probes.black ? " next" : ""}`}>● {probes.red ? holeLabel(probes.red) : "à poser"}</span>
              <span className={`pr black${probes.red && !probes.black ? " next" : ""}`}>● {probes.black ? holeLabel(probes.black) : "à poser"}</span>
              <button className="btn small" onClick={() => { setProbes((p) => ({ ...p, red: null, black: null })); setTool(""); }}>Ranger</button>
            </div>
            {!fuse && <button className="btn small pri" onClick={() => { setFuse(true); setMsg("Fusible remplacé. Le multimètre mesure à nouveau les courants."); }}>Changer le fusible</button>}
          </div>
        )}
        {m.scope && (tool === "tool:scope" || scopeP.tip) && (
          <div className="scope-hud" aria-label="Oscilloscope">
            <ScopeTrace v={scopeView.v} vdiv={scopeView.vdiv} />
            <p className="meter-help">{scopeView.info || (scopeP.tip ? "Pose la pince de masse (sur T−)." : "Clique le point à observer : la pointe de la sonde.")}</p>
            <div className="meter-probes">
              <span className={`pr yellow${!scopeP.tip || scopeP.gnd ? " next" : ""}`}>● {scopeP.tip ? holeLabel(scopeP.tip) : "pointe à poser"}</span>
              <span className={`pr black${scopeP.tip && !scopeP.gnd ? " next" : ""}`}>⏚ {scopeP.gnd ? holeLabel(scopeP.gnd) : "masse à poser"}</span>
              <button className="btn small" onClick={() => { setScopeP({ tip: null, gnd: null }); bench.current.clearScope(); setTool(""); }}>Ranger</button>
            </div>
          </div>
        )}
        <div className="etabli-hud">
          <span>{hint}</span>
          <span className="hud-right">
            <button className="btn icon" aria-label="Zoomer" onClick={() => scene.current?.zoom(0.8)}>+</button>
            <button className="btn icon" aria-label="Dézoomer" onClick={() => scene.current?.zoom(1.25)}>−</button>
            <button className="btn icon" aria-label="Recentrer" onClick={() => { setView("board"); scene.current?.view("board"); }}>⌂</button>
            <button className="btn small" aria-pressed={view === "poste"} onClick={() => setView((v) => (v === "poste" ? "board" : "poste"))}>{view === "poste" ? "Ma plaque" : "Mon poste"}</button>
            {versus && <button className="btn small" aria-pressed={view === "opp"} onClick={() => setView((v) => (v === "opp" ? "board" : "opp"))}>{view === "opp" ? "Ma plaque" : "Regarder l'adversaire"}</button>}
            <FullscreenButton full={full} toggle={toggleFull} />
          </span>
        </div>
        {tabOpen && <TableauEditor strokes={notes} change={changeNotes} close={() => setTabOpen(false)} />}
        {view === "poste" && <Link href="/boutique" className="etabli-poste-tag">Ton poste, ta tenue : change-les en boutique →</Link>}
        {piege && (
          <div className="etabli-guide vs-piege3d" role="dialog" aria-label="Pose ton piège">
            <b>Pose ton piège dans la carte de {piege.adversaire} <span className="vs-piege-t">{piege.reste} s</span></b>
            {(() => {
              const part = cible ? piege.solution.find((p) => p.id === cible) : undefined;
              const choix = piege.pieges.filter((pg) => pg.id === cible).sort((a, b) => b.ruse - a.ruse);
              if (!part) return <p>C'est son montage, qui marche : <b>clique une pièce sur la breadboard</b>, puis choisis la panne que tu y caches. Plus elle est rusée (★), plus il cherchera longtemps.</p>;
              if (!choix.length) return <p><b>{partName(part, m.tray.hideValues)}</b> : une panne ici ne casserait rien sur la fiche. Clique une autre pièce.</p>;
              return (
                <>
                  <p>Pièce visée : <b>{partName(part, m.tray.hideValues)}</b>. Quelle panne y cacher ?</p>
                  <div className="vs-pieges">
                    {choix.map((pg) => (
                      <button key={pg.panne} className="vs-piege-btn" onClick={() => piege.choisir(pg)}>
                        <span>{PANNES[pg.panne].nom}</span>
                        <em>{"★".repeat(pg.ruse >= 1.65 ? 3 : pg.ruse >= 1.2 ? 2 : 1)}</em>
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
            <p className="muted small">{piege.pieges.length} pièges possibles sur cette carte. À la fin du temps, un piège est tiré au hasard.</p>
          </div>
        )}
        {guide && pret && !versus?.couvert && !piege && (
          <div className="etabli-guide" role="note">
            <b>{m.panne ? "Carte en panne" : m.title.startsWith("Sabotage") ? "Sabotage" : "Dépannage"} : comment réparer</b>
            <ol>
              <li><b>Mets sous tension</b> (interrupteur de la pile) et lis la <b>fiche</b> : les lignes rouges disent ce qui ne marche pas.</li>
              <li><b>Mesure</b> au multimètre ou à l'oscilloscope pour trouver la pièce coupable. Elle a l'air saine : seule la mesure la trahit.{m.panne ? ` Tu as ${m.panne.budget} mesures pour garder 3 étoiles.` : ""}</li>
              <li><b>Coupe l'alimentation</b>, clique la pièce suspecte, puis <b>Changer cette pièce</b> : elle est remplacée par une neuve.</li>
            </ol>
            <p className="muted">Une pièce saine changée pour rien {versus ? `te coûte ${VS_POUR_RIEN} s` : "coûte une étoile"}.</p>
            <button className="btn small pri" onClick={() => setGuide(false)}>Compris</button>
          </div>
        )}
        {choisie && (() => {
          const part = board.parts.find((p) => p.id === choisie);
          if (!part) return null;
          return (
            <div className="etabli-choix" role="dialog" aria-label="Pièce choisie">
              <span>Pièce choisie : <b>{partName(part, m.tray.hideValues)}</b></span>
              {board.power && <small className="muted">Coupe l'alimentation pour la changer.</small>}
              <span className="etabli-choix-btns">
                <button className="btn small pri" disabled={board.power || !!versus?.over} onClick={() => changer(part.id)}>Changer cette pièce</button>
                <button className="btn small" onClick={() => setChoisie(null)}>Annuler</button>
              </span>
            </div>
          );
        })()}
        {msg && <div className="etabli-msg" role="status">{msg}</div>}
      </div>
    </div>
  );
}

/** L'outil en main, toujours visible en haut à droite. Pour un fil, on change de couleur d'un clic. */
function InHand({ tool, pending, drop, pick, hide }: { tool: string; pending: HoleId | null; drop: () => void; pick: (t: string) => void; hide?: boolean }) {
  const [, kind, value] = tool.split(":");
  if (!kind) return <div className="inhand empty">Mains libres · prends un objet sur la table</div>;
  let icon: React.ReactNode = null;
  let name = "";
  if (kind === "wire") { icon = <span className="sw" style={{ background: value }} />; name = `Fil ${WIRES.find(([c]) => c === value)?.[1] ?? ""}`; }
  else if (kind === "resistor") { icon = <span className="sw res" />; name = hide ? "Résistance (lis ses anneaux)" : `Résistance ${formatOhms(Number(value))}`; }
  else if (kind === "capacitor") { icon = <span className="sw cap" />; name = `Condensateur ${formatFarads(Number(value))}`; }
  else if (kind === "inductor") { icon = <span className="sw dio" />; name = `Bobine ${formatHenries(Number(value))}`; }
  else if (kind === "diode") { icon = <span className="sw dio" />; name = "Diode 1N4007"; }
  else if (kind === "zener") { icon = <span className="sw dio" />; name = `Zener ${String(value).replace(".", ",")} V`; }
  else if (EXTRA_NAMES[kind]) { icon = <span className="sw dio" />; name = EXTRA_NAMES[kind](value); }
  else if (kind === "transistor") { icon = <span className="sw dio" />; name = isFetModel(value) ? `MOSFET N de puissance ${Q3_REF[value]}` : isFetQ(value) ? `${value === "njfet" ? "JFET N" : value === "nmos" ? "MOSFET N" : "MOSFET P"} ${Q3_REF[value]}` : isBjtModel(value) ? `Transistor ${BJT_TYPE[value].toUpperCase()} ${Q3_REF[value]}` : value === "pnp" ? "Transistor PNP 2N3906" : "Transistor NPN 2N3904"; }
  else if (kind === "opamp") { icon = <span className="sw dio" />; name = `AOP ${Q8_INFO[value as Q8].ref} (DIP-8)`; }
  else if (kind === "scope") { icon = <span className="sw ico">∿</span>; name = "Sonde de l'oscilloscope"; }
  else if (kind === "led") { icon = <span className="sw led" style={{ background: LEDS[value as LedColor].hex }} />; name = `LED ${LEDS[value as LedColor].name.toLowerCase()}`; }
  else if (kind === "remove") { icon = <span className="sw ico">✂</span>; name = "Pince coupante"; }
  else if (kind === "probe") { icon = <span className="sw ico">⚡</span>; name = "Sondes du multimètre"; }
  return (
    <div className="inhand" role="status">
      <span className="inhand-k">En main</span>
      {icon}<b>{name}</b>
      {pending && <span className="inhand-step">1er point : {holeLabel(pending)}</span>}
      {kind === "wire" && (
        <span className="inhand-wires" aria-label="Couleur du fil">
          {WIRES.map(([c, n]) => (
            <button key={c} aria-label={`Fil ${n}`} aria-pressed={c === value} style={{ background: c }} onClick={() => pick(`tool:wire:${c}`)} />
          ))}
        </span>
      )}
      <button className="btn small" onClick={drop} title="Poser l'outil (Échap)">Poser</button>
    </div>
  );
}

function toolLine(tool: string, probes: Probes, scope: ScopeProbes, hide?: boolean): string {
  const [, kind, value] = tool.split(":");
  if (!kind) return "Clique un objet sur la table : bobine de fil, composant du bac, pince, sondes, multimètre, alimentation ou fiche.";
  if (kind === "wire") return "Fil en main : clique un trou, puis un autre.";
  if (kind === "resistor") return `${hide ? "Résistance" : `Résistance ${formatOhms(Number(value))}`} en main : clique les deux trous.`;
  if (kind === "capacitor") return electro(Number(value)) ? `Électrolytique ${formatFarads(Number(value))} en main : d'abord la borne + (patte longue), puis la borne −.` : `Condensateur ${formatFarads(Number(value))} en main : clique les deux trous (pas de sens).`;
  if (kind === "inductor") return `Bobine ${formatHenries(Number(value))} en main : clique les deux trous (pas de sens). Son fil a ${Math.round(bobineOhms(Number(value)))} Ω de résistance.`;
  if (kind === "zener") return `Zener ${String(value).replace(".", ",")} V en main : clique l'anode, puis la cathode (bague noire). Une zener travaille en inverse : cathode côté +.`;
  if (EXTRA_LINES[kind]) return EXTRA_LINES[kind](value);
  if (kind === "diode") return "Diode en main : clique l'anode, puis la cathode (côté bague grise).";
  if (kind === "transistor" && isFetModel(value)) return `${Q3_REF[value]} en main, face marquée vers toi : clique la grille (patte gauche), puis la source deux colonnes plus loin. Au milieu : le drain, relié aussi à la semelle.`;
  if (kind === "transistor" && isFetQ(value)) return "FET en main, face plate vers toi : clique le trou de la source (patte gauche), puis celui du drain deux colonnes plus loin. La grille tombe au milieu.";
  if (kind === "transistor" && isBjtModel(value)) {
    const w: Record<string, string> = { e: "l'émetteur", b: "la base", c: "le collecteur" };
    const [first, middle, last] = BJT_PINS[value].split("").map((x) => w[x]);
    return `${Q3_REF[value]} en main, ${value.startsWith("bd") ? "face marquée" : "face plate"} vers toi : clique ${first} (patte gauche), puis ${last} deux colonnes plus loin. Au milieu : ${middle}.`;
  }
  if (kind === "transistor") return "Transistor en main, face plate vers toi : clique le trou de l'émetteur (patte gauche), puis celui du collecteur deux colonnes plus loin. La base tombe au milieu.";
  if (kind === "opamp") return `${Q8_INFO[value as Q8].ref} en main (${Q8_INFO[value as Q8].name}) : clique le trou de la broche 1, sur la rangée e. Le boîtier enjambe la tranchée vers la droite, encoche à gauche.`;
  if (kind === "scope") return scope.tip && !scope.gnd ? "Sonde posée : clique maintenant le point de masse (en général T−)." : "Sonde en main : clique le point à observer.";
  if (kind === "led") return `LED ${LEDS[value as LedColor].name.toLowerCase()} en main : anode (patte longue, côté +) puis cathode.`;
  if (kind === "remove") return "Pince en main : clique une pièce pour la retirer.";
  return `Sondes en main : ${probes.red ? (probes.black ? `${holeLabel(probes.red)} → ${holeLabel(probes.black)}` : "clique le point de la sonde noire") : "clique le point de la sonde rouge"}.`;
}

const fuseName = (a: number) => (a >= 1 ? `${String(a).replace(".", ",")} A` : `${Math.round(a * 1000)} mA`);
const EXTRA_NAMES: Record<string, (v: string) => string> = {
  schottky: () => "Diode Schottky 1N5819",
  pot: (v) => `Potentiomètre ${formatOhms(Number(v))}`,
  ctn: (v) => `Thermistance CTN ${formatOhms(Number(v))}`,
  ldr: () => "Photorésistance",
  fusible: (v) => `Fusible ${fuseName(Number(v))}`,
  buzzer: () => "Buzzer actif",
  ecouteur: (v) => `${Number(v) <= 16 ? "Haut-parleur" : "Écouteur"} ${formatOhms(Number(v))}`,
  relais: (v) => `Relais ${v} V`,
  inter: () => "Interrupteur à glissière",
  inverseur: () => "Inverseur à glissière",
  lampe: (v) => `Ampoule ${v || LAMPE.volts} V`,
  moteur: () => "Moteur 3-6 V",
};
const EXTRA_LINES: Record<string, (v: string) => string> = {
  schottky: () => "Schottky en main : clique l'anode, puis la cathode (bague claire). Seuil 0,3 V au lieu de 0,7 V.",
  pot: (v) => `Potentiomètre ${formatOhms(Number(v))} en main : trois pattes sur une même rangée. Clique la patte gauche, puis le trou deux colonnes plus loin ; le curseur tombe au milieu. Posé, clique-le mains libres pour tourner l'axe.`,
  ctn: (v) => `Thermistance ${formatOhms(Number(v))} à 25 °C en main : deux trous, pas de sens. Posée, clique-la mains libres pour la chauffer.`,
  ldr: () => "Photorésistance en main : deux trous, pas de sens. Posée, clique-la mains libres pour la cacher sous ta main.",
  inter: () => "Interrupteur en main : deux trous, pas de sens. Il arrive ouvert ; posé, clique-le mains libres pour le fermer.",
  inverseur: () => "Inverseur en main : trois pattes sur une rangée, le commun au milieu. Clique la patte gauche, puis le trou deux colonnes plus loin. Posé, clique-le mains libres pour basculer.",
  lampe: (v) => `Ampoule ${v || LAMPE.volts} V en main : deux trous, pas de sens. Elle brille pleinement à ${v || LAMPE.volts} V et claque 40 % au-delà.`,
  moteur: () => "Moteur en main : deux trous. Le sens du courant choisit le sens de rotation ; il démarre vers 1,5 V.",
  fusible: (v) => `Fusible ${fuseName(Number(v))} en main : deux trous, en série dans le fil qu'il protège.`,
  buzzer: () => "Buzzer en main : borne + (patte longue) d'abord, puis la borne −. Il sonne à partir de 3 V.",
  ecouteur: (v) => `${Number(v) <= 16 ? "Haut-parleur" : "Écouteur"} ${formatOhms(Number(v))} en main : deux trous, pas de sens.`,
  relais: (v) => `Relais ${v} V en main : clique un trou de la rangée e, il enjambe la tranchée vers la droite. Bobine sur la première colonne (e et f), contact COM et NO trois colonnes plus loin. Il colle à partir de ${String(Math.round(Number(v) * 7) / 10).replace(".", ",")} V.`,
};

function partName(p: Part, hide?: boolean) {
  if (p.kind === "wire") return "Fil";
  if (p.role === "pot") return `Potentiomètre ${formatOhms(p.ohms ?? 0)}`;
  if (p.role === "ctn") return "Thermistance";
  if (p.role === "inter") return `Interrupteur ${p.closed ? "fermé" : "ouvert"}`;
  if (p.role === "inverseur") return "Inverseur";
  if (p.role === "lampe") return `Ampoule ${p.rating ?? LAMPE.volts} V`;
  if (p.role === "moteur") return "Moteur";
  if (p.role === "ldr") return "Photorésistance";
  if (p.role === "fusible") return `Fusible ${fuseName(p.rating ?? 0.5)}`;
  if (p.role === "buzzer") return "Buzzer";
  if (p.role === "ecouteur") return (p.ohms ?? 32) <= 16 ? "Haut-parleur" : "Écouteur";
  if (p.kind === "diode" && p.schottky) return "Diode Schottky";
  if (p.kind === "resistor") return hide ? "Résistance" : `Résistance ${formatOhms(p.ohms ?? 0)}`;
  if (p.kind === "capacitor") return `Condensateur ${formatFarads(p.farads ?? 0)}`;
  if (p.kind === "inductor") return `Bobine ${formatHenries(p.henries ?? 0)}`;
  if (p.kind === "diode") return p.zener ? `Zener ${String(p.zener).replace(".", ",")} V` : "Diode";
  if (p.kind === "transistor" && p.fetModel) return `MOSFET N ${Q3_REF[p.fetModel]}`;
  if (p.kind === "transistor" && p.fet) return p.fet === "njfet" ? "JFET N" : `MOSFET ${p.fet === "nmos" ? "N" : "P"}`;
  if (p.kind === "transistor") return `Transistor ${(p.bjt ?? "npn").toUpperCase()}${p.model ? ` ${Q3_REF[p.model]}` : ""}`;
  if (p.kind === "opamp") return `AOP ${Q8_INFO[p.op ?? "tl071"].ref}`;
  if (p.kind === "relay") return `Relais ${p.rating ?? 9} V`;
  return `LED ${LEDS[p.color ?? "rouge"].name.toLowerCase()}`;
}

/** Rôle de la broche d'AOP plantée dans ce trou, s'il y en a une. */
function pinInfo(board: Board, h: HoleId) {
  const rl = board.parts.find((p) => p.kind === "relay" && dipHoles(p).includes(h));
  if (rl) {
    const q = relayPins(rl);
    const role = h === q.c1 || h === q.c2 ? "bobine" : h === q.com ? "contact COM" : h === q.no ? "contact NO (travail)" : "sans broche";
    return ` · relais ${rl.rating ?? 9} V, ${role}`;
  }
  const u = board.parts.find((p) => p.kind === "opamp" && dipHoles(p).includes(h));
  if (!u) return "";
  const k = dipHoles(u).indexOf(h);
  return ` · ${Q8_INFO[u.op ?? "tl071"].ref} broche ${k + 1} (${pinNames(u.op ?? "tl071")[k]})`;
}

function describeStrip(h: HoleId) {
  const s = stripOf(h);
  if ((RAILS as readonly string[]).includes(s)) return `tout le rail ${s.replace("-", "−")}`;
  const hs = holesOfStrip(s);
  return `${hs[0]} à ${hs.at(-1)}`;
}

const NICE_V = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
const fr2 = (x: number) => x.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fr1 = (x: number) => x.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtNum = (x: number) => x.toLocaleString("fr-FR", { maximumFractionDigits: Math.abs(x) < 1 ? 2 : 1 });
const fmtT = (s: number) => (s >= 1 ? `${fmtNum(s)} s` : s >= 1e-3 ? `${fmtNum(s * 1000)} ms` : `${fmtNum(s * 1e6)} µs`);

/** Écran de l'oscilloscope, en surimpression (le même que sur la table). */
function ScopeTrace({ v, vdiv }: { v: number[]; vdiv: number }) {
  const W = 300, H = 200;
  const pts = v.map((y, i) => `${((i / Math.max(v.length - 1, 1)) * W).toFixed(1)},${Math.max(-4, Math.min(H + 4, H / 2 - (y / (vdiv * 4)) * (H / 2))).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="scope-screen">
      <rect width={W} height={H} fill="#07140c" />
      {Array.from({ length: 11 }, (_, i) => <line key={`x${i}`} x1={(i * W) / 10} y1={0} x2={(i * W) / 10} y2={H} stroke="#1c3a26" strokeWidth={i === 5 ? 1.2 : 0.6} />)}
      {Array.from({ length: 9 }, (_, i) => <line key={`y${i}`} x1={0} y1={(i * H) / 8} x2={W} y2={(i * H) / 8} stroke="#1c3a26" strokeWidth={i === 4 ? 1.2 : 0.6} />)}
      {v.length > 1 && <polyline points={pts} fill="none" stroke="#FFC700" strokeWidth={1.8} />}
    </svg>
  );
}
