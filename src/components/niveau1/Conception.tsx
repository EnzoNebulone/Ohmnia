"use client";

import { cartesSchema, paletteDePuissance } from "@/content/composants";
import Link from "next/link";
import { leconDe } from "@/content/cours";
import { hubOrigine, setRetourLecon, useOrigine } from "@/lib/origine";
import { Retour } from "../Retour";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { E12, formatOhms } from "@/engine/e12";
import { LEDS, type LedColor } from "@/engine/leds";
import { OP_MODELS } from "@/engine/circuit";
import { terminals, CAPS, GRID, aopPins, INDUCTANCES, SECONDARIES, WATTS, ZENERS, bjtPins, canPlace, isFet, isTri, danglingEnds, isBjt, formatFarads, formatHenries, formatHz, isElectro, junctions, ctnOhms, ldrOhms, relayCoilOhms, key, labels, measureSignal, secondaryOf, sheetOf, simulate, thirdPoint, wiperOf, type Pt, type SKind, type SPart, type Sheet, type SimState, type TimeSim } from "@/engine/schema";
import { CONCEPTIONS, DIFFICULTES, PRESET_OHMS, checkConception, gradeConception, previewTime, type Check, type ConceptionGrade, type ConceptionMission, type Variant } from "@/engine/conceptions";
import { moveParts, partsInRect, rotateParts } from "@/engine/edition";
import type { Wave } from "@/engine/circuit";
import { Stars } from "./ui";
import { access } from "@/lib/parcours";
import { FullscreenButton, useFullscreen } from "../etabli/fullscreen";
import { MissionReussie } from "./MissionReussie";
import { titleOf } from "@/lib/progress";

/** Mémorise si le cahier des charges est masqué sur la feuille. */
const BRIEF_KEY = "ohmnia-brief-open";
const STEP = 48, M = 24;
const px = (p: Pt) => [M + p[0] * STEP, M + p[1] * STEP] as const;
const INK = "#F2F2F2", MUT = "#9A9AA0", ACC = "#FFC700", LINE = "#2E2E33", OK = "#4ADE80", RED = "#FF5A4E", PAN = "#1A1A1C";

type Tool = "select" | "gomme" | SKind | `led:${LedColor}`;
const NAMES: Record<SKind, string> = {
  pile: "pile", resistance: "résistance", led: "LED", inter: "interrupteur", inverseur: "inverseur", lampe: "lampe",
  moteur: "moteur", voltmetre: "voltmètre", amperemetre: "ampèremètre", fil: "fil",
  condensateur: "condensateur", diode: "diode", zener: "diode zener", bobine: "bobine", gbf: "générateur de signaux", oscillo: "voie d'oscilloscope",
  transfo: "transformateur", charge: "module (charge)", npn: "transistor NPN", pnp: "transistor PNP",
  nmos: "MOSFET canal N", pmos: "MOSFET canal P", njfet: "JFET canal N", aop: "Amplificateur opérationnel",
  pot: "potentiomètre", ctn: "thermistance CTN", ldr: "photorésistance", relais: "relais", ecouteur: "écouteur", fusible: "fusible", schottky: "diode Schottky", buzzer: "buzzer",
};

const FIRST_HINT: Partial<Record<SKind, string>> = {
  pile: "Clique la borne + de la pile.", led: "Clique le côté anode (+) de la LED.", inverseur: "Clique le commun de l'inverseur.",
  diode: "Clique l'anode (le côté du triangle).", zener: "Clique l'anode. Une zener régule montée en inverse : anode vers le −.",
  condensateur: "Clique la première armature. Un électrolytique : d'abord la borne +.", gbf: "Clique la sortie du signal.",
  oscillo: "Clique le point à mesurer (la pointe de la sonde).", transfo: "Clique la première borne du primaire.",
  npn: "Clique où arrive la base du transistor.", pnp: "Clique où arrive la base du transistor.",
  nmos: "Clique où arrive la grille du MOSFET.", pmos: "Clique où arrive la grille du MOSFET.", njfet: "Clique où arrive la grille du JFET.",
  aop: "Clique où sort l'AOP (la pointe du triangle).",
  pot: "Clique une extrémité de la piste.", relais: "Clique la première borne de la bobine.", schottky: "Clique l'anode (le côté du triangle).", buzzer: "Clique la borne + du buzzer.",
};
const PENDING_HINT: Partial<Record<SKind, string>> = {
  pile: "Clique la borne −.", led: "Clique le côté cathode (−).", inverseur: "Clique la sortie 1. La sortie 2 sera juste à côté.",
  diode: "Clique la cathode (le côté de la barre).", zener: "Clique la cathode (le côté de la barre).", gbf: "Clique la masse du générateur.",
  oscillo: "Clique où accrocher la pince de masse.", transfo: "Clique la seconde borne du primaire, deux carreaux plus loin. Le secondaire se pose à côté.",
  npn: "Clique le carreau voisin : le collecteur sort au-dessus, l'émetteur en dessous (« Retourner » les échange).",
  pnp: "Clique le carreau voisin : le collecteur sort au-dessus, l'émetteur en dessous (« Retourner » les échange).",
  nmos: "Clique le carreau voisin : le drain sort au-dessus, la source en dessous (« Retourner » les échange).",
  pmos: "Clique le carreau voisin : le drain sort au-dessus, la source en dessous (« Retourner » les échange).",
  njfet: "Clique le carreau voisin : le drain sort au-dessus, la source en dessous (« Retourner » les échange).",
  aop: "Clique deux carreaux plus loin, côté entrées : l'entrée − se place en haut, la + en bas (on peut les échanger).",
  pot: "Clique l'autre extrémité, deux carreaux plus loin. Le curseur sort au milieu, sur le côté.",
  relais: "Clique la seconde borne de la bobine, deux carreaux plus loin. Le contact (ouvert au repos) se pose à côté.",
  schottky: "Clique la cathode (le côté de la barre).", buzzer: "Clique la borne −.",
};

const draftKey = (id: string) => `ohmnia-schema-${id}`;
const variantKey = (id: string) => `ohmnia-schema-variante-${id}`;

function loadDraft(id: string): Sheet {
  try {
    const raw = localStorage.getItem(draftKey(id));
    if (raw) {
      const s = JSON.parse(raw) as Sheet;
      if (Array.isArray(s.parts)) return s;
    }
  } catch { /* brouillon illisible : on repart d'une feuille blanche */ }
  return { parts: [] };
}

/** Le schéma de départ d'une mission (dépannage, suite) : ses pièces, numérotées. */
function startSheet(m: ConceptionMission, v: Variant): Sheet {
  return m.start ? sheetOf(m.start(v)) : { parts: [] };
}

/** Distance d'un point à un segment, pour cliquer sur un composant. */
function distSeg(p: readonly [number, number], a: readonly [number, number], b: readonly [number, number]) {
  const [x, y] = p, [x1, y1] = a, [x2, y2] = b;
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy));
}

/**
 * Une mission de conception, tout dans le rendu : la feuille occupe la scène,
 * le cahier des charges, les outils et la correction flottent par-dessus. Plein écran possible.
 */
/** Le schéma joué comme manche d'un boss : feuille blanche, valeurs tirées au hasard, rien n'est enregistré. */
export interface BossHooks {
  /** Chaque mise sous tension : réussie (toutes les exigences) ou ratée. */
  onPower: (pass: boolean) => void;
  /** Bandeau du combat (vies, chrono), affiché dans la scène. */
  hud: React.ReactNode;
  /** Où mène le bouton retour. */
  exit: string;
}

export function ConceptionView({ m, boss }: { m: ConceptionMission; boss?: BossHooks }) {
  const { progress, update, award, badge, bump, erreur, corrige, decouvre, fete, finFete } = useProgress();
  const origine = useOrigine(hubOrigine("missions", m.level ?? 1));
  const [sheet, setSheet] = useState<Sheet>({ parts: [] });
  const [history, setHistory] = useState<Sheet[]>([]);
  const [future, setFuture] = useState<Sheet[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tool, setTool] = useState<Tool>("pile");
  const [pending, setPending] = useState<Pt | null>(null);
  const [hover, setHover] = useState<Pt | null>(null);
  const [selected, setSelectedIds] = useState<string[]>([]);
  const setSelected = (id: string | null) => setSelectedIds(id ? [id] : []);
  // Un geste en cours avec l'outil de sélection : déplacer les pièces choisies, ou tirer un rectangle.
  const [drag, setDrag] = useState<{ mode: "move" | "rect"; x0: number; y0: number; x: number; y: number; moved: boolean; part: SPart | null; ids: string[]; was: boolean; add: boolean } | null>(null);
  // Le contrôle en direct du cahier des charges, recalculé peu après chaque retouche.
  const [live, setLive] = useState<Check[] | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [vi, setVi] = useState(0);
  const [run, setRun] = useState({ n: 1, tries: 0 });
  const [grade, setGrade] = useState<ConceptionGrade | null>(null);
  const [powered, setPowered] = useState(false);
  // Cahier des charges rempli sur ces valeurs : la mise sous tension se verrouille jusqu'à « Autres valeurs ».
  const [won, setWon] = useState<(ConceptionGrade & { gain: number }) | null>(null);
  const [pop, setPop] = useState(false);
  // Une seule fenêtre à la réussite : l'étape du fil rouge validée ou le titre gagné passent dans la nôtre.
  // La certification garde son écran ; la nôtre vient quand on le ferme.
  const [bonus, setBonus] = useState<{ etape: boolean; titre: string | null; from: number } | null>(null);
  useLayoutEffect(() => {
    if (boss || !won || !pop || !fete || fete.kind === "cert") return;
    setBonus((b) => ({ etape: fete.kind === "node" || !!b?.etape, titre: fete.kind === "node" ? fete.title : titleOf(progress.xp).name, from: Math.min(b?.from ?? Infinity, fete.from) }));
    finFete();
  }, [fete, won, pop, boss, finFete, progress.xp]);
  // Le cahier des charges se pose sur la feuille : on peut le masquer, et ce choix est retenu d'une mission à l'autre.
  const [briefOpen, setBriefOpen] = useState(true);
  useEffect(() => { try { if (localStorage.getItem(BRIEF_KEY) === "0") setBriefOpen(false); } catch { /* stockage indisponible */ } }, []);
  const setBrief = (open: boolean) => {
    setBriefOpen(open);
    try { localStorage.setItem(BRIEF_KEY, open ? "1" : "0"); } catch { /* stockage indisponible */ }
  };
  const svg = useRef<SVGSVGElement>(null);
  const briefRef = useRef<HTMLDivElement>(null);
  // À la mise sous tension, on remonte en haut du cahier des charges pour lire le verdict.
  useEffect(() => { if (grade) briefRef.current?.scrollTo({ top: 0 }); }, [grade]);
  const { ref: stage, full, toggle } = useFullscreen<HTMLDivElement>((w) => setMsg(w));
  const v: Variant = m.variants[vi % m.variants.length];
  const { cols: COLS, rows: ROWS } = m.grid ?? GRID;
  const W = M * 2 + (COLS - 1) * STEP, H = M * 2 + (ROWS - 1) * STEP;

  // Le brouillon se garde d'une visite à l'autre ; une mission déjà tentée commence sur d'autres valeurs.
  useEffect(() => {
    if (boss) {
      setVi(Math.floor(Math.random() * m.variants.length));
      return;
    }
    let d = loadDraft(m.id);
    // Mission « suite » : on repart de son propre schéma de la mission d'avant ; dépannage : du schéma fautif.
    if (!d.parts.length && m.suite) d = loadDraft(m.suite);
    if (!d.parts.length && m.start) d = startSheet(m, m.variants[0]);
    setSheet(d);
    // Dans le même onglet (aller lire une leçon et revenir), on garde les valeurs en cours.
    let kept: number | null = null;
    try { const raw = sessionStorage.getItem(variantKey(m.id)); kept = raw === null ? null : Number(raw); } catch { /* stockage indisponible */ }
    if (kept !== null && Number.isInteger(kept) && kept >= 0) setVi(kept);
    else if ((progress.tries[m.id] ?? 0) > 0 && m.variants.length > 1) setVi(1 + Math.floor(Math.random() * (m.variants.length - 1)));
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.id]);
  useEffect(() => { if (loaded && !boss) localStorage.setItem(draftKey(m.id), JSON.stringify(sheet)); }, [sheet, loaded, m.id, boss]);
  useEffect(() => { if (loaded && !boss) try { sessionStorage.setItem(variantKey(m.id), String(vi)); } catch { /* stockage indisponible */ } }, [vi, loaded, m.id, boss]);

  // Pendant qu'on glisse des pièces, on dessine la feuille telle qu'elle serait une fois lâchées.
  const dragDelta = drag?.mode === "move" ? [Math.round(drag.x - drag.x0), Math.round(drag.y - drag.y0)] as const : null;
  const moving = useMemo(() => (dragDelta && (dragDelta[0] || dragDelta[1]) ? moveParts(sheet, new Set(drag!.ids), dragDelta[0], dragDelta[1], m.grid) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sheet, dragDelta?.[0], dragDelta?.[1], drag?.ids, m.grid]);
  const shown = moving && "sheet" in moving ? moving.sheet : sheet;
  const lab = useMemo(() => labels(shown), [shown]);
  const sim = useMemo(() => (powered && !m.time ? simulate(sheet, v.volts, { nominal: v.nominal }) : null), [powered, sheet, v, m.time]);
  const tsim = useMemo(() => (powered && m.time ? previewTime(m, sheet, v) : null), [powered, sheet, v, m]);
  const dangling = useMemo(() => danglingEnds(shown), [shown]);
  const dots = useMemo(() => junctions(shown), [shown]);
  const dragging = !!drag;
  useEffect(() => {
    if (boss || dragging) return;
    if (!sheet.parts.length) { setLive(null); return; }
    const t = setTimeout(() => setLive(checkConception(m, sheet, v)), 300);
    return () => clearTimeout(t);
  }, [sheet, v, m, boss, dragging]);

  const edit = (next: Sheet) => {
    setHistory((h) => [...h.slice(-60), sheet]);
    setFuture([]);
    setSheet(next);
    setPowered(false);
    setGrade(null);
  };

  const pal = m.palette;
  const countOf = (k: SKind, color?: LedColor) => sheet.parts.filter((p) => p.kind === k && (!color || p.color === color)).length;
  const src = pal.gbf || pal.secteur;
  const limit = (k: SKind): number => ({
    pile: pal.piles ?? (src || m.need.pile === 0 ? 0 : 1), inter: pal.inter ?? 0, inverseur: pal.inverseur ?? 0, lampe: pal.lampe ?? 0, moteur: pal.moteur ?? 0,
    voltmetre: typeof pal.voltmetre === "number" ? pal.voltmetre : pal.voltmetre ? 1 : 0, amperemetre: pal.amperemetre ? 1 : 0, resistance: pal.resistances ?? 3, led: pal.ledMax ?? 1, fil: Infinity,
    condensateur: pal.condensateur ?? 0, diode: pal.diode ?? 0, zener: pal.zener ?? 0, bobine: pal.bobine ?? 0, gbf: src ? 1 : 0, oscillo: pal.oscillo ?? 0,
    transfo: pal.transfo ? 1 : 0, charge: pal.charge ? 1 : 0, npn: pal.npn ?? 0, pnp: pal.pnp ?? 0, nmos: pal.nmos ?? 0, pmos: pal.pmos ?? 0, njfet: pal.njfet ?? 0, aop: pal.aop ?? 0,
    pot: pal.pot ?? 0, ctn: pal.ctn ?? 0, ldr: pal.ldr ?? 0, relais: pal.relais ?? 0, ecouteur: pal.ecouteur ?? 0, fusible: pal.fusible ?? 0, schottky: pal.schottky ?? 0, buzzer: pal.buzzer ?? 0,
  }[k]);
  const preset = pal.secteur?.(v);
  const full_ = (t: Tool) => {
    if (t === "select" || t === "gomme" || t === "fil") return false;
    if (t.startsWith("led:")) return countOf("led", t.slice(4) as LedColor) >= limit("led");
    return countOf(t as SKind) >= limit(t as SKind);
  };

  const tools: { t: Tool; label: string; kind: SKind; color?: LedColor }[] = [
    ...(limit("pile") > 0 ? [{ t: "pile" as Tool, label: `Pile ${v.volts.toLocaleString("fr-FR")} V${limit("pile") > 1 ? ` (×${limit("pile")})` : ""}`, kind: "pile" as SKind }] : []),
    ...(src ? [{ t: "gbf" as Tool, label: preset?.label ?? "Générateur", kind: "gbf" as SKind }] : []),
    ...(pal.transfo ? [{ t: "transfo" as Tool, label: "Transformateur", kind: "transfo" as SKind }] : []),
    ...(pal.charge ? [{ t: "charge" as Tool, label: `Module ${formatOhms(v.load ?? 1000)}`, kind: "charge" as SKind }] : []),
    { t: "fil", label: "Fil", kind: "fil" },
    ...((pal.resistances ?? 3) > 0 ? [{ t: "resistance" as Tool, label: "Résistance", kind: "resistance" as SKind }] : []),
    ...(pal.led ?? []).map((c) => ({ t: `led:${c}` as Tool, label: `LED ${LEDS[c].name.toLowerCase()}`, kind: "led" as SKind, color: c })),
    ...((pal.lampe ?? 0) > 0 ? [{ t: "lampe" as Tool, label: "Lampe", kind: "lampe" as SKind }] : []),
    ...((pal.moteur ?? 0) > 0 ? [{ t: "moteur" as Tool, label: "Moteur", kind: "moteur" as SKind }] : []),
    ...((pal.inter ?? 0) > 0 ? [{ t: "inter" as Tool, label: "Interrupteur", kind: "inter" as SKind }] : []),
    ...((pal.inverseur ?? 0) > 0 ? [{ t: "inverseur" as Tool, label: "Inverseur", kind: "inverseur" as SKind }] : []),
    ...(pal.voltmetre ? [{ t: "voltmetre" as Tool, label: "Voltmètre", kind: "voltmetre" as SKind }] : []),
    ...(pal.amperemetre ? [{ t: "amperemetre" as Tool, label: "Ampèremètre", kind: "amperemetre" as SKind }] : []),
    ...((pal.condensateur ?? 0) > 0 ? [{ t: "condensateur" as Tool, label: "Condensateur", kind: "condensateur" as SKind }] : []),
    ...((pal.diode ?? 0) > 0 ? [{ t: "diode" as Tool, label: (pal.diode ?? 0) > 1 ? `Diode (×${pal.diode})` : "Diode", kind: "diode" as SKind }] : []),
    ...((pal.zener ?? 0) > 0 ? [{ t: "zener" as Tool, label: "Zener", kind: "zener" as SKind }] : []),
    ...((pal.bobine ?? 0) > 0 ? [{ t: "bobine" as Tool, label: "Bobine", kind: "bobine" as SKind }] : []),
    ...((pal.schottky ?? 0) > 0 ? [{ t: "schottky" as Tool, label: "Diode Schottky", kind: "schottky" as SKind }] : []),
    ...((pal.pot ?? 0) > 0 ? [{ t: "pot" as Tool, label: (pal.pot ?? 0) > 1 ? `Potentiomètre (×${pal.pot})` : "Potentiomètre", kind: "pot" as SKind }] : []),
    ...((pal.ctn ?? 0) > 0 ? [{ t: "ctn" as Tool, label: "Thermistance CTN", kind: "ctn" as SKind }] : []),
    ...((pal.ldr ?? 0) > 0 ? [{ t: "ldr" as Tool, label: "Photorésistance", kind: "ldr" as SKind }] : []),
    ...((pal.relais ?? 0) > 0 ? [{ t: "relais" as Tool, label: "Relais", kind: "relais" as SKind }] : []),
    ...((pal.fusible ?? 0) > 0 ? [{ t: "fusible" as Tool, label: "Fusible", kind: "fusible" as SKind }] : []),
    ...((pal.buzzer ?? 0) > 0 ? [{ t: "buzzer" as Tool, label: "Buzzer", kind: "buzzer" as SKind }] : []),
    ...((pal.ecouteur ?? 0) > 0 ? [{ t: "ecouteur" as Tool, label: (pal.ecouteurValues ?? [32]).every((x) => x <= 16) ? "Haut-parleur" : "Écouteur", kind: "ecouteur" as SKind }] : []),
    ...((pal.npn ?? 0) > 0 ? [{ t: "npn" as Tool, label: `${pal.npnRef ? `NPN ${pal.npnRef}` : (pal.npn ?? 0) > 1 ? "NPN" : "Transistor NPN"}${(pal.npn ?? 0) > 1 ? ` (×${pal.npn})` : ""}`, kind: "npn" as SKind }] : []),
    ...((pal.pnp ?? 0) > 0 ? [{ t: "pnp" as Tool, label: `${pal.pnpRef ? `PNP ${pal.pnpRef}` : (pal.pnp ?? 0) > 1 ? "PNP" : "Transistor PNP"}${(pal.pnp ?? 0) > 1 ? ` (×${pal.pnp})` : ""}`, kind: "pnp" as SKind }] : []),
    ...((pal.nmos ?? 0) > 0 ? [{ t: "nmos" as Tool, label: (pal.nmos ?? 0) > 1 ? `MOSFET N (×${pal.nmos})` : "MOSFET N", kind: "nmos" as SKind }] : []),
    ...((pal.pmos ?? 0) > 0 ? [{ t: "pmos" as Tool, label: (pal.pmos ?? 0) > 1 ? `MOSFET P (×${pal.pmos})` : "MOSFET P", kind: "pmos" as SKind }] : []),
    ...((pal.njfet ?? 0) > 0 ? [{ t: "njfet" as Tool, label: (pal.njfet ?? 0) > 1 ? `JFET N (×${pal.njfet})` : "JFET N", kind: "njfet" as SKind }] : []),
    ...((pal.aop ?? 0) > 0 ? [{ t: "aop" as Tool, label: (pal.aop ?? 0) > 1 ? `AOP (×${pal.aop})` : "AOP", kind: "aop" as SKind }] : []),
    ...((pal.oscillo ?? 0) > 0 ? [{ t: "oscillo" as Tool, label: (pal.oscillo ?? 0) > 1 ? "Oscilloscope (2 voies)" : "Oscilloscope", kind: "oscillo" as SKind }] : []),
  ];

  const toSvg = (e: React.PointerEvent | React.MouseEvent) => {
    const el = svg.current!;
    const pt = el.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(el.getScreenCTM()!.inverse());
    return [q.x, q.y] as const;
  };
  const pointAt = (e: React.PointerEvent | React.MouseEvent): Pt | null => {
    if (!svg.current) return null;
    const [x, y] = toSvg(e);
    const gx = Math.round((x - M) / STEP), gy = Math.round((y - M) / STEP);
    if (gx < 0 || gy < 0 || gx >= COLS || gy >= ROWS) return null;
    return [gx, gy];
  };
  const partAt = (e: React.MouseEvent): SPart | null => {
    const p = toSvg(e);
    let best: SPart | null = null, bd = 16;
    for (const part of sheet.parts) {
      let d = distSeg(p, px(part.a), px(part.b));
      if (part.kind === "inverseur") d = Math.min(d, distSeg(p, px(part.b), px(thirdPoint(part))));
      if (part.kind === "transfo" || part.kind === "relais") { const [c2, d2] = secondaryOf(part); d = Math.min(d, distSeg(p, px(c2), px(d2))); }
      if (part.kind === "pot") { const w = wiperOf(part); d = Math.min(d, distSeg(p, px(w), [(px(part.a)[0] + px(part.b)[0]) / 2, (px(part.a)[1] + px(part.b)[1]) / 2])); }
      if (isTri(part.kind)) { const { c, e } = bjtPins(part); d = Math.min(d, distSeg(p, px(part.b), px(c)), distSeg(p, px(part.b), px(e))); }
      if (part.kind === "aop") { const { inm, inp } = aopPins(part); d = Math.min(d, distSeg(p, px(inm), px(inp)), distSeg(p, px(inm), px(part.a)), distSeg(p, px(inp), px(part.a))); }
      if (d < bd) { bd = d; best = part; }
    }
    return best;
  };

  const gridAt = (e: React.PointerEvent): [number, number] => { const [x, y] = toSvg(e); return [(x - M) / STEP, (y - M) / STEP]; };

  /** Outil de sélection : appuyer sur une pièce la prend (et l'emporte si on glisse), appuyer dans le vide tire un cadre. */
  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    if (tool !== "select" || e.button !== 0) return;
    setMsg(null);
    const [x, y] = gridAt(e);
    const part = partAt(e);
    const add = e.shiftKey || e.ctrlKey || e.metaKey;
    let ids = selected;
    const was = !!part && selected.includes(part.id);
    if (part && !was) ids = add ? [...selected, part.id] : [part.id];
    if (part) setSelectedIds(ids);
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ mode: part ? "move" : "rect", x0: x, y0: y, x, y, moved: false, part, ids, was, add });
  };
  const moveDrag = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    const [x, y] = gridAt(e);
    const moved = drag.moved || (drag.mode === "move" ? Math.round(x - drag.x0) !== 0 || Math.round(y - drag.y0) !== 0 : Math.hypot(x - drag.x0, y - drag.y0) > 0.25);
    setDrag({ ...drag, x, y, moved });
  };
  const up = () => {
    if (!drag) return;
    const d = drag;
    setDrag(null);
    if (d.mode === "move") {
      if (d.moved) {
        if (moving && "error" in moving) setMsg(moving.error);
        else if (moving) edit(moving.sheet);
        return;
      }
      // Un simple clic : un interrupteur se manœuvre, Maj + clic sur une pièce choisie la retire du lot.
      if (d.part && (d.part.kind === "inter" || d.part.kind === "inverseur") && !d.add) toggleSwitch(d.part);
      if (d.part && d.was && d.add) setSelectedIds(selected.filter((id) => id !== d.part!.id));
      else if (d.part && d.was && !d.add) setSelectedIds([d.part.id]);
      return;
    }
    if (!d.moved) { if (!d.add) setSelectedIds([]); return; }
    const inRect = partsInRect(sheet, d.x0, d.y0, d.x, d.y);
    setSelectedIds(d.add ? [...new Set([...selected, ...inRect])] : inRect);
  };

  const selSet = () => new Set(selected.filter((id) => sheet.parts.some((p) => p.id === id)));
  const rotate = () => {
    if (!selected.length) return;
    const r = rotateParts(sheet, selSet(), m.grid);
    if ("error" in r) setMsg(r.error); else edit(r.sheet);
  };
  const nudge = (dx: number, dy: number) => {
    const r = moveParts(sheet, selSet(), dx, dy, m.grid);
    if ("error" in r) setMsg(r.error); else edit(r.sheet);
  };
  const removeSelected = () => {
    if (!selected.length) return;
    edit({ parts: sheet.parts.filter((p) => !selected.includes(p.id)) });
    setSelectedIds([]);
  };

  const toggleSwitch = (part: SPart) => {
    const change = part.kind === "inter" ? { closed: !part.closed } : { pos: (part.pos === 1 ? 0 : 1) as 0 | 1 };
    setSheet({ parts: sheet.parts.map((p) => (p === part ? { ...p, ...change } : p)) });
    if (!powered) setGrade(null);
  };

  const click = (e: React.MouseEvent) => {
    setMsg(null);
    if (tool === "select") return; // géré à l'appui et au relâché (down / up)
    if (tool === "gomme") {
      const part = partAt(e);
      if (part) edit({ parts: sheet.parts.filter((p) => p !== part) });
      setSelected(null);
      return;
    }
    const pt = pointAt(e);
    if (!pt) return;
    const kind: SKind = tool.startsWith("led:") ? "led" : (tool as SKind);
    if (!pending) {
      if (full_(tool)) { setMsg("Tu as déjà posé tous les composants de ce type fournis pour la mission."); return; }
      setPending(pt);
      return;
    }
    const why = canPlace(kind, pending, pt, m.grid);
    if (why) { setMsg(why); return; }
    const id = `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
    const part: SPart = { id, kind, a: pending, b: pt };
    if (kind === "resistance") { part.ohms = 1000; if (pal.watts) part.watts = 0.25; }
    if (kind === "condensateur") part.farads = 1e-5;
    if (kind === "zener") part.vz = 5.1;
    if (kind === "bobine") { part.henries = 0.1; part.ohms = 50; }
    if (kind === "gbf") { part.wave = preset?.wave ?? { shape: "sine", peak: 1, freq: 1000, offset: 0 }; if (preset) part.ohms = PRESET_OHMS; }
    if (kind === "oscillo") part.ch = countOf("oscillo") === 0 || sheet.parts.some((x) => x.kind === "oscillo" && x.ch === 2) ? 1 : 2;
    if (kind === "transfo") part.secondary = 12;
    if (kind === "pot") { part.ohms = pal.potValues?.[0] ?? 10000; part.ratio = 0.5; }
    if (kind === "ctn") { part.ohms = v.p?.ctn ?? pal.ctnValues?.[0] ?? 10000; part.temp = 25; }
    if (kind === "ldr") part.lux = 100;
    if (kind === "relais") part.rating = pal.relaisValues?.includes(v.volts) ? v.volts : pal.relaisValues?.[0] ?? v.volts;
    if (kind === "ecouteur") part.ohms = pal.ecouteurValues?.[0] ?? 32;
    if (kind === "fusible") part.rating = pal.fuseValues?.[0] ?? 0.5;
    if (kind === "charge") part.ohms = v.load ?? 1000;
    if (kind === "led") part.color = tool.slice(4) as LedColor;
    if (kind === "inter") part.closed = false;
    if (kind === "inverseur" || isTri(kind) || kind === "aop") part.pos = 0;
    if (kind === "aop") {
      part.model = pal.aopModels?.[0] ?? "tl071";
      if (pal.aopSupply === "single") part.single = true;
      else part.rails = pal.aopSupply ?? [-12, 12];
    }
    edit({ parts: [...sheet.parts, part] });
    decouvre(cartesSchema(kind, { ohms: part.ohms, npnRef: pal.npnRef, pnpRef: pal.pnpRef, puissance: paletteDePuissance(pal), aopModel: part.model }));
    if (kind === "fil") setPending(pt); // les fils s'enchaînent : chaque clic prolonge le tracé
    else {
      setPending(null);
      setSelected(id);
      if (full_(tool) || countOf(kind) + 1 >= limit(kind)) setTool("fil");
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      if (e.key === "Escape" && !document.fullscreenElement) { if (pending) setPending(null); else setSelectedIds([]); return; }
      if (mod && k === "z" && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if (mod && (k === "y" || (k === "z" && e.shiftKey))) { e.preventDefault(); redo(); return; }
      if (mod && k === "a") { e.preventDefault(); setTool("select"); setPending(null); setSelectedIds(sheet.parts.map((p) => p.id)); return; }
      if (mod || e.altKey) return;
      if ((e.key === "Delete" || e.key === "Backspace") && selected.length) { e.preventDefault(); removeSelected(); return; }
      if (k === "r" && selected.length) { e.preventDefault(); rotate(); return; }
      const arrow = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
      if (arrow && selected.length) { e.preventDefault(); nudge(...arrow); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const undo = () => {
    if (!history.length) return;
    setFuture((f) => [sheet, ...f].slice(0, 60));
    setSheet(history.at(-1)!);
    setHistory((h) => h.slice(0, -1));
    setPowered(false);
    setGrade(null);
  };
  const redo = () => {
    if (!future.length) return;
    setHistory((h) => [...h.slice(-60), sheet]);
    setSheet(future[0]);
    setFuture((f) => f.slice(1));
    setPowered(false);
    setGrade(null);
  };

  const sel = selected.length === 1 ? sheet.parts.find((p) => p.id === selected[0]) ?? null : null;
  const patch = (id: string, change: Partial<SPart>) => edit({ parts: sheet.parts.map((p) => (p.id === id ? { ...p, ...change } : p)) });

  const powerOn = () => {
    if (won && !boss) return;
    const tryNumber = run.tries + 1;
    setRun({ ...run, tries: tryNumber });
    const g = gradeConception(m, sheet, v, tryNumber);
    setGrade(g);
    setPowered(true);
    setSelected(null);
    setBriefOpen(true); // le verdict s'affiche dans le cahier des charges
    if (boss) { boss.onPower(g.stars >= 2); return; }
    const key = `mission:${m.id}`;
    if (g.stars >= 1) corrige(key);
    else {
      const fails = g.checks.filter((c) => !c.ok);
      erreur(key, {
        kind: "mission", titre: m.title,
        detail: fails.filter((c) => c.hard).map((c) => c.text).join(" ") || fails.map((c) => c.text).join(" "),
        fix: m.hint, href: `/niveau/${m.level ?? 1}/missions?m=${m.id}`,
      });
    }
    const prev = progress.missions[m.id] ?? 0;
    if (g.stars >= 2) { setBonus(null); setWon({ ...g, gain: Math.max(0, g.stars - prev) * m.xpPerStar }); setPop(true); }
    update((p) => ({ ...p, tries: { ...p.tries, [m.id]: (p.tries[m.id] ?? 0) + 1 }, missions: { ...p.missions, [m.id]: Math.max(p.missions[m.id] ?? 0, g.stars) } }));
    if (g.stars > prev) award((g.stars - prev) * m.xpPerStar, `schéma ${m.title}`, "mission");
    if (g.stars >= 1) badge("lumiere");
    if (g.stars === 3) badge("parfait");
    const missions = { ...progress.missions, [m.id]: Math.max(prev, g.stars) };
    if (CONCEPTIONS.filter((x) => (missions[x.id] ?? 0) >= 2).length >= 8) badge("mainsure");
    bump("missionAttempts");
    if (simulate(sheet, v.volts).leds.some((l) => l.burnt)) { badge("grille"); bump("ledsBurnt"); }
  };

  const replay = () => {
    setVi((i) => i + 1);
    setRun({ n: run.n + 1, tries: 0 });
    setGrade(null);
    setWon(null);
    setPop(false);
    setBonus(null);
    setPowered(false);
    setBriefOpen(true);
  };

  const same = CONCEPTIONS.filter((x) => x.difficulty === m.difficulty);
  const idx = same.findIndex((x) => x.id === m.id);
  const next = CONCEPTIONS.slice(CONCEPTIONS.indexOf(m) + 1).find((x) => (x.level ?? 1) === (m.level ?? 1) && access(progress, "mission", x.id).open && (progress.missions[x.id] ?? 0) < 2);
  const kindOf = (t: Tool): SKind => (t.startsWith("led:") ? "led" : (t as SKind));
  const hint = msg ?? (tool === "select" ? (selected.length > 1 ? `${selected.length} éléments choisis : glisse-les pour les déplacer, R pour pivoter, Suppr pour effacer.` : "Clique un élément pour le régler, glisse-le pour le déplacer. Tire un cadre dans le vide pour en prendre plusieurs (Maj pour ajouter).")
    : tool === "gomme" ? "Clique un élément pour l'effacer."
    : tool === "fil" ? (pending ? "Clique le point suivant pour prolonger le fil. Échap ou clic droit pour arrêter." : "Clique un point pour commencer un fil. Un fil se branche n'importe où le long d'un autre.")
    : pending ? (PENDING_HINT[kindOf(tool)] ?? "Clique la seconde borne, à au moins deux carreaux.")
    : (FIRST_HINT[kindOf(tool)] ?? "Clique la première borne."));

  return (
    <div className={`cstage${full ? " is-full" : ""}${briefOpen ? " brief-open" : ""}`} ref={stage}>
      <svg
        ref={svg} viewBox={`${-8} ${-8} ${W + 16} ${H + 16}`} preserveAspectRatio="xMidYMid meet" className={`cstage-svg tool-${tool.split(":")[0]}${drag?.mode === "move" && drag.moved ? " is-dragging" : ""}`} role="application"
        aria-label="Feuille de schéma : clique un point de la grille, puis un second, pour poser l'élément choisi"
        onPointerDown={down} onPointerUp={up} onPointerCancel={() => setDrag(null)}
        onPointerMove={(e) => { setHover(pointAt(e)); moveDrag(e); }} onPointerLeave={() => setHover(null)} onClick={click}
        onContextMenu={(e) => { e.preventDefault(); setPending(null); }}
      >
        <rect x={-8} y={-8} width={W + 16} height={H + 16} rx={14} fill="#141416" />
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const [x, y] = px([i % COLS, Math.floor(i / COLS)]);
          return <circle key={i} cx={x} cy={y} r={1.8} fill={LINE} />;
        })}
        {shown.parts.map((p) => <PartSvg key={p.id} p={p} label={lab[p.id]} volts={v.volts} sim={sim} tsim={tsim} selected={selected.includes(p.id)} />)}
        {dots.map((d) => { const [x, y] = px(d); return <circle key={key(d)} cx={x} cy={y} r={4.5} fill={INK} />; })}
        {dangling.map((d, i) => { const [x, y] = px(d); return <circle key={`${key(d)}-${i}`} cx={x} cy={y} r={4} fill="none" stroke={RED} strokeWidth={1.5} />; })}
        {drag?.mode === "rect" && drag.moved && (() => {
          const [x0, y0] = [M + Math.min(drag.x0, drag.x) * STEP, M + Math.min(drag.y0, drag.y) * STEP];
          return <rect x={x0} y={y0} width={Math.abs(drag.x - drag.x0) * STEP} height={Math.abs(drag.y - drag.y0) * STEP} fill={ACC} fillOpacity={0.08} stroke={ACC} strokeDasharray="6 4" strokeWidth={1.5} pointerEvents="none" />;
        })()}
        {pending && (() => { const [x, y] = px(pending); return <circle cx={x} cy={y} r={7} fill="none" stroke={ACC} strokeWidth={2} />; })()}
        {hover && pending && (() => {
          const [x1, y1] = px(pending), [x2, y2] = px(hover);
          const bad = !!canPlace(kindOf(tool), pending, hover, m.grid);
          return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={bad ? RED : ACC} strokeDasharray="6 5" strokeWidth={2} pointerEvents="none" />;
        })()}
        {hover && tool !== "select" && tool !== "gomme" && (() => { const [x, y] = px(hover); return <circle cx={x} cy={y} r={5} fill={ACC} opacity={0.6} pointerEvents="none" />; })()}
      </svg>

      {/* En-tête flottant : retour, mission, plein écran. */}
      <div className="hud hud-top">
        <Retour href={boss?.exit ?? origine.href} label={boss ? "Abandonner le combat" : `Retour : ${origine.label}`} />
        <button className="hud-title" onClick={() => setBrief(!briefOpen)} aria-expanded={briefOpen}>
          {boss ? <span className="diff diff-difficile">Boss · manche 2</span> : <span className={`diff diff-${m.difficulty}`}>{DIFFICULTES[m.difficulty].label} {idx + 1}/{same.length}</span>}
          <b>{m.title}</b>
          {!boss && <Stars n={progress.missions[m.id] ?? 0} />}
          <span className="muted small">{boss ? "" : `essai ${run.n} · `}{briefOpen ? "masquer" : "cahier des charges"}</span>
        </button>
        <FullscreenButton full={full} toggle={toggle} />
      </div>

      {briefOpen ? (
        <div className="hud hud-brief" ref={briefRef}>
          <div className="hud-brief-top">
            <p className="muted small">Client : {m.client}</p>
            <button className="hud-btn" onClick={() => setBrief(false)} aria-label="Masquer le cahier des charges" title="Masquer le cahier des charges">×</button>
          </div>
          {/* Le verdict de la mise sous tension se lit ici, au-dessus du cahier des charges : plus de fenêtre par-dessus le schéma. */}
          {grade && (
            <div className={`verdict ${grade.stars >= 2 ? "ok" : grade.stars ? "warn" : "bad"}`} role="status">
              <div className="verdict-top">
                <Stars n={grade.stars} />
                <b>{grade.stars >= 2 ? "Cahier des charges rempli" : grade.stars ? "Ça marche, mais pas tout" : "Le montage ne fait pas ce qui est demandé"}</b>
              </div>
              {sim && <p className="small muted">Pile : {sim.sourceMA.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} mA · clique les interrupteurs pour essayer</p>}
              {tsim && <p className="small muted">Simulation sur {fmtTime(tsim.t.at(-1) ?? 0)}{m.time?.(v).toggleAt !== undefined ? `, interrupteur basculé à ${fmtTime(m.time(v).toggleAt!)}` : ""}.</p>}
              {boss ? (
                grade.stars < 2 && <div className="hud-actions"><button className="btn pri" onClick={() => { setGrade(null); setPowered(false); }}>Corriger le schéma</button></div>
              ) : won ? (
                <div className="hud-actions"><button className="btn pri" onClick={() => setPop(true)}>Voir le bilan et la suite</button></div>
              ) : (
                <div className="hud-actions"><button className="btn" onClick={replay}>Changer de valeurs</button></div>
              )}
            </div>
          )}
          {!grade && won && !boss && (
            <div className="verdict ok" role="status">
              <div className="verdict-top"><Stars n={won.stars} /><b>Mission réussie sur ces valeurs</b></div>
              <p className="small muted">Tu peux retoucher le schéma pour t&apos;entraîner ; pour le remettre sous tension, passe à d&apos;autres valeurs.</p>
              <div className="hud-actions"><button className="btn pri" onClick={() => setPop(true)}>Voir le bilan et la suite</button></div>
            </div>
          )}
          {m.points && m.radio && <h4 className="sujet-h">La situation</h4>}
          {m.radio && <p className="radio-why">{m.radio}</p>}
          {m.suite && <p className="radio-why">Suite de « {CONCEPTIONS.find((x) => x.id === m.suite)?.title ?? m.suite} » : tu repars de ton schéma d'alors, à faire évoluer.</p>}
          {m.points && <h4 className="sujet-h">Ta mission</h4>}
          <p>{m.brief(v)}</p>
          {m.points && <>
            <h4 className="sujet-h">Points à traiter</h4>
            <ol className="sujet-points">{m.points(v).map((s, i) => <li key={i}>{s}</li>)}</ol>
          </>}
          <h4 className="sujet-h">Ce qui est vérifié</h4>
          <ul className="specs">{m.specs(v).map((s, i) => <li key={i}>{s}</li>)}</ul>
          {!!m.lecons?.length && <p className="sujet-lecons">Leçons utiles : {m.lecons.map(leconDe).filter((l) => !!l).map((l) => <Link key={l.ref} href={l.href} title={l.title} onClick={() => setRetourLecon({ href: `${window.location.pathname}${window.location.search}`, label: boss ? "le combat" : `ton schéma « ${m.title} »` })}>{l.ref} · {l.title}</Link>)}</p>}
          {boss && <p className="small boss-warn">Chaque mise sous tension qui ne remplit pas tout le cahier des charges coûte une vie.</p>}
          {/* Le contrôle reste en bas du cahier des charges, toujours visible pendant qu'on dessine. */}
          <div className="controle-dock">
            <h4 className="sujet-h">{grade ? "Contrôle à la mise sous tension" : boss ? "Contrôle" : "Contrôle en direct"}</h4>
            <Controle checks={grade?.checks ?? (boss ? null : live)} empty={!sheet.parts.length} boss={!!boss} />
          </div>
        </div>
      ) : (
        <button className="hud hud-brief-tab" onClick={() => setBrief(true)} aria-label="Afficher le cahier des charges">📋 Cahier des charges</button>
      )}

      {/* Boîte à outils, sur le bord gauche de la scène. */}
      <div className="hud hud-tools" role="toolbar" aria-label="Outils de dessin">
        {tools.map(({ t, label, kind, color }) => (
          <button key={t} aria-pressed={tool === t} disabled={full_(t)} title={label} onClick={() => { setTool(t); setPending(null); setSelected(null); }}>
            <ToolIcon kind={kind} color={color} /><span>{label}</span>
          </button>
        ))}
        <hr />
        <button aria-pressed={tool === "select"} onClick={() => { setTool("select"); setPending(null); }} title="Choisir, régler et déplacer (glisser, ou cadre pour en prendre plusieurs)"><span className="ico">↖</span><span>Sélection</span></button>
        <button disabled={!selected.length} onClick={rotate} title="Pivoter d'un quart de tour (R)"><span className="ico">⟳</span><span>Pivoter</span></button>
        <button disabled={!selected.length} onClick={removeSelected} title="Supprimer la sélection (Suppr)"><span className="ico">🗑</span><span>Supprimer</span></button>
        <button aria-pressed={tool === "gomme"} onClick={() => { setTool("gomme"); setPending(null); }}><span className="ico">⌫</span><span>Gomme</span></button>
        <button disabled={!history.length} onClick={undo} title="Annuler (Ctrl+Z)"><span className="ico">↶</span><span>Annuler</span></button>
        <button disabled={!future.length} onClick={redo} title="Rétablir (Ctrl+Y)"><span className="ico">↷</span><span>Rétablir</span></button>
        <button disabled={!sheet.parts.length} onClick={() => edit({ parts: [] })}><span className="ico">✕</span><span>Tout effacer</span></button>
        {m.start && !boss && <button onClick={() => edit(startSheet(m, v))}><span className="ico">⟲</span><span>Schéma de départ</span></button>}
      </div>

      {/* Réglages du composant choisi. */}
      {selected.length > 1 && !grade && (
        <div className="hud hud-prop">
          <p className="ex-title">{selected.length} éléments choisis</p>
          <p className="small muted">Glisse l&apos;un d&apos;eux pour tout déplacer ; les fils accrochés suivent. Flèches du clavier : un carreau.</p>
          <div className="hud-actions">
            <button className="btn" onClick={rotate}>⟳ Pivoter</button>
            <button className="btn" onClick={removeSelected}>Supprimer</button>
          </div>
        </div>
      )}
      {sel && sel.kind !== "fil" && !grade && (
        <div className="hud hud-prop">
          <p className="ex-title">{lab[sel.id]} · {sel.kind === "led" ? `LED ${LEDS[sel.color ?? "rouge"].name.toLowerCase()}` : NAMES[sel.kind]}</p>
          {sel.kind === "resistance" && (
            <div className="rpick">
              <button className="hud-btn" onClick={() => patch(sel.id, { ohms: E12[Math.max(0, E12.indexOf(sel.ohms ?? 1000) - 1)] })} aria-label="Valeur inférieure">−</button>
              <b>{formatOhms(sel.ohms ?? 1000)}</b>
              <button className="hud-btn" onClick={() => patch(sel.id, { ohms: E12[Math.min(E12.length - 1, E12.indexOf(sel.ohms ?? 1000) + 1)] })} aria-label="Valeur supérieure">+</button>
              <input type="range" min={0} max={E12.length - 1} value={Math.max(0, E12.indexOf(sel.ohms ?? 1000))} onChange={(e) => patch(sel.id, { ohms: E12[+e.target.value] })} aria-label="Valeur de la résistance" />
            </div>
          )}
          {(sel.kind === "inter" || sel.kind === "inverseur") && (
            <button className="btn" onClick={() => toggleSwitch(sel)}>{sel.kind === "inter" ? (sel.closed ? "Ouvrir" : "Fermer") : `Passer en position ${sel.pos === 1 ? 1 : 2}`}</button>
          )}
          {sel.kind === "resistance" && pal.watts && (
            <label className="prop-row">Puissance
              <select value={sel.watts ?? 0.25} onChange={(e) => patch(sel.id, { watts: +e.target.value })}>{WATTS.map((w) => <option key={w} value={w}>{w.toLocaleString("fr-FR")} W</option>)}</select>
            </label>
          )}
          {sel.kind === "condensateur" && (
            <div className="rpick">
              <button className="hud-btn" onClick={() => patch(sel.id, { farads: CAPS[Math.max(0, CAPS.indexOf(sel.farads ?? 1e-5) - 1)] })} aria-label="Valeur inférieure">−</button>
              <b>{formatFarads(sel.farads ?? 1e-5)}</b>
              <button className="hud-btn" onClick={() => patch(sel.id, { farads: CAPS[Math.min(CAPS.length - 1, CAPS.indexOf(sel.farads ?? 1e-5) + 1)] })} aria-label="Valeur supérieure">+</button>
              <input type="range" min={0} max={CAPS.length - 1} value={Math.max(0, CAPS.indexOf(sel.farads ?? 1e-5))} onChange={(e) => patch(sel.id, { farads: CAPS[+e.target.value] })} aria-label="Capacité" />
              <small className="muted">{isElectro(sel.farads ?? 1e-5) ? "Électrolytique : polarisé, 25 V max, + vers le +" : "Céramique : sans polarité"}</small>
            </div>
          )}
          {sel.kind === "bobine" && (
            <div className="rpick">
              <button className="hud-btn" onClick={() => patch(sel.id, { henries: INDUCTANCES[Math.max(0, INDUCTANCES.indexOf(sel.henries ?? 0.1) - 1)] })} aria-label="Valeur inférieure">−</button>
              <b>{formatHenries(sel.henries ?? 0.1)}</b>
              <button className="hud-btn" onClick={() => patch(sel.id, { henries: INDUCTANCES[Math.min(INDUCTANCES.length - 1, INDUCTANCES.indexOf(sel.henries ?? 0.1) + 1)] })} aria-label="Valeur supérieure">+</button>
              <small className="muted">Résistance du fil : {sel.ohms ?? 50} Ω</small>
            </div>
          )}
          {sel.kind === "zener" && (
            <label className="prop-row">Tension zener
              <select value={sel.vz ?? 5.1} onChange={(e) => patch(sel.id, { vz: +e.target.value })}>{ZENERS.map((z) => <option key={z} value={z}>{z.toLocaleString("fr-FR")} V</option>)}</select>
            </label>
          )}
          {sel.kind === "pot" && (
            <div className="rpick">
              <label className="prop-row">Valeur
                <select value={sel.ohms ?? 10000} onChange={(e) => patch(sel.id, { ohms: +e.target.value })}>{(pal.potValues ?? [sel.ohms ?? 10000]).map((r) => <option key={r} value={r}>{formatOhms(r)}</option>)}</select>
              </label>
              <input type="range" min={0} max={100} value={Math.round((sel.ratio ?? 0.5) * 100)} onChange={(e) => patch(sel.id, { ratio: +e.target.value / 100 })} aria-label="Position du curseur" />
              <small className="muted">Curseur à {Math.round((sel.ratio ?? 0.5) * 100)} % de la piste : {formatOhms(Math.round((sel.ohms ?? 10000) * (sel.ratio ?? 0.5)))} d&apos;un côté, {formatOhms(Math.round((sel.ohms ?? 10000) * (1 - (sel.ratio ?? 0.5))))} de l&apos;autre</small>
            </div>
          )}
          {sel.kind === "ctn" && (
            <div className="rpick">
              {(pal.ctnValues?.length ?? 0) > 1 && (
                <label className="prop-row">Valeur à 25 °C
                  <select value={sel.ohms ?? 10000} onChange={(e) => patch(sel.id, { ohms: +e.target.value })}>{pal.ctnValues!.map((r) => <option key={r} value={r}>{formatOhms(r)}</option>)}</select>
                </label>
              )}
              <input type="range" min={-10} max={80} value={sel.temp ?? 25} onChange={(e) => patch(sel.id, { temp: +e.target.value })} aria-label="Température" />
              <small className="muted">Essai à {sel.temp ?? 25} °C · {formatOhms(Math.round(ctnOhms(sel.ohms ?? 10000, sel.temp ?? 25)))} ({formatOhms(sel.ohms ?? 10000)} à 25 °C). La correction essaie les températures du client.</small>
            </div>
          )}
          {sel.kind === "ldr" && (
            <label className="prop-row">Lumière
              <select value={sel.lux ?? 100} onChange={(e) => patch(sel.id, { lux: +e.target.value })}>{LUX.map(([x, n]) => <option key={x} value={x}>{n} · {formatOhms(Math.round(ldrOhms(x)))}</option>)}</select>
            </label>
          )}
          {sel.kind === "relais" && (pal.relaisValues?.length ?? 0) > 1 && (
            <label className="prop-row">Bobine
              <select value={sel.rating ?? v.volts} onChange={(e) => patch(sel.id, { rating: +e.target.value })}>{pal.relaisValues!.map((x) => <option key={x} value={x}>{x} V</option>)}</select>
            </label>
          )}
          {sel.kind === "relais" && <p className="small muted">Bobine {(sel.rating ?? v.volts).toLocaleString("fr-FR")} V, {formatOhms(Math.round(relayCoilOhms(sel.rating ?? v.volts)))} : colle à 70 % de sa tension. Contact ouvert au repos.</p>}
          {sel.kind === "fusible" && (
            <label className="prop-row">Calibre
              <select value={sel.rating ?? 0.5} onChange={(e) => patch(sel.id, { rating: +e.target.value })}>{(pal.fuseValues ?? [sel.rating ?? 0.5]).map((x) => <option key={x} value={x}>{x >= 1 ? `${x.toLocaleString("fr-FR")} A` : `${Math.round(x * 1000)} mA`}</option>)}</select>
            </label>
          )}
          {sel.kind === "ecouteur" && (
            <label className="prop-row">Écouteur
              <select value={sel.ohms ?? 32} onChange={(e) => patch(sel.id, { ohms: +e.target.value })}>{(pal.ecouteurValues ?? [sel.ohms ?? 32]).map((x) => <option key={x} value={x}>{formatOhms(x)}{x >= 1000 ? " (haute impédance)" : x <= 16 ? " (haut-parleur)" : " (casque)"}</option>)}</select>
            </label>
          )}
          {sel.kind === "buzzer" && <p className="small muted">Buzzer actif : sonne à partir de 3 V, borne + vers le +.</p>}
          {sel.kind === "transfo" && (
            <label className="prop-row">Secondaire
              <select value={sel.secondary ?? 12} onChange={(e) => patch(sel.id, { secondary: +e.target.value })}>{SECONDARIES.map((x) => <option key={x} value={x}>230 V / {x} V</option>)}</select>
            </label>
          )}
          {sel.kind === "oscillo" && (pal.oscillo ?? 0) > 1 && (
            <button className="btn" onClick={() => patch(sel.id, { ch: sel.ch === 2 ? 1 : 2 })}>Passer sur la voie {sel.ch === 2 ? 1 : 2}</button>
          )}
          {sel.kind === "gbf" && !preset && <GbfPanel wave={sel.wave ?? { shape: "sine", peak: 1, freq: 1000 }} set={(w) => patch(sel.id, { wave: w })} />}
          {sel.kind === "gbf" && preset && <p className="small muted">Source imposée par le client : on ne la règle pas.</p>}
          {isBjt(sel.kind) && <p className="small muted">β = {sel.beta ?? 150} · B à gauche, C et E de part et d&apos;autre</p>}
          {isFet(sel.kind) && <p className="small muted">{sel.kind === "njfet" ? "Conduit à VGS = 0, se bloque vers −1,5 V" : `Seuil Vth = ${sel.vth ?? 2} V`} · G à gauche, D et S de part et d&apos;autre</p>}
          {isFet(sel.kind) && <button className="btn" onClick={() => patch(sel.id, { pos: sel.pos === 1 ? 0 : 1 })}>Retourner (drain ↔ source)</button>}
          {sel.kind === "aop" && <p className="small muted">{sel.single ? `Alimenté entre la masse et la pile (0 / ${v.volts} V)` : `Alimentation symétrique ±${(sel.rails ?? [-12, 12])[1]} V`} · sortie à la pointe</p>}
          {sel.kind === "aop" && (pal.aopModels?.length ?? 0) > 1 && (
            <label className="prop-row">Modèle
              <select value={sel.model ?? "tl071"} onChange={(e) => { patch(sel.id, { model: e.target.value as SPart["model"] }); decouvre(cartesSchema("aop", { aopModel: e.target.value })); }}>{pal.aopModels!.map((x) => <option key={x} value={x}>{OP_MODELS[x].name}</option>)}</select>
            </label>
          )}
          {sel.kind === "aop" && <button className="btn" onClick={() => patch(sel.id, { pos: sel.pos === 1 ? 0 : 1 })}>Échanger les entrées + et −</button>}
          {isBjt(sel.kind) && <button className="btn" onClick={() => patch(sel.id, { pos: sel.pos === 1 ? 0 : 1 })}>Retourner (collecteur ↔ émetteur)</button>}
          {(["led", "pile", "diode", "zener", "condensateur", "oscillo", "gbf", "schottky", "buzzer"] as SKind[]).includes(sel.kind) && <button className="btn" onClick={() => patch(sel.id, { a: sel.b, b: sel.a })}>Retourner</button>}
          <div className="hud-actions">
            <button className="btn" onClick={rotate} title="Pivoter d'un quart de tour (R)">⟳ Pivoter</button>
            <button className="btn" onClick={removeSelected} title="Supprimer (Suppr)">Supprimer</button>
          </div>
        </div>
      )}

      {tsim && tsim.scopes.length > 0 && <Scope sim={tsim} />}
      <p className={`hud hud-hint ${msg ? "bad" : ""}`} aria-live="polite">{hint}</p>
      <button className="btn pri big hud-power" disabled={!sheet.parts.length || (!!boss && !!grade) || (!boss && !!won)} onClick={powerOn}
        title={!boss && won ? "Mission réussie : passe à d'autres valeurs pour remettre sous tension" : undefined}>{!boss && won ? "✓ Mission réussie" : "⏻ Mettre sous tension"}</button>
      {boss?.hud}
      {!boss && won && pop && fete?.kind !== "cert" && (
        <MissionReussie grade={won} bonus={bonus} xp={progress.xp} mission={m} best={progress.missions[m.id] ?? won.stars} close={() => setPop(false)} replay={replay}
          next={next ? { href: `/niveau/${next.level ?? 1}/missions?m=${next.id}`, title: next.title } : null} retour={origine} />
      )}
    </div>
  );
}

/** Le contrôle du cahier des charges, critère par critère : vert quand c'est tenu, rouge sinon. */
function Controle({ checks, empty, boss }: { checks: Check[] | null; empty: boolean; boss: boolean }) {
  if (boss && !checks) return <p className="small muted">Au combat, le contrôle ne se montre qu&apos;à la mise sous tension.</p>;
  if (empty) return <p className="small muted">Pose tes premiers éléments : chaque critère passe au vert ou au rouge au fil du dessin.</p>;
  if (!checks) return <p className="small muted">Contrôle en cours…</p>;
  const cut = checks.length <= 2 && checks.some((c) => !c.ok && c.hard);
  return (
    <ul className="checks live" aria-live="polite">
      {checks.map((c, i) => <li key={i} className={c.ok ? "ok" : c.hard ? "bad" : "warn"}><span aria-hidden="true">{c.ok ? "✓" : "✗"}</span> {c.text}</li>)}
      {cut && <li className="wait"><span aria-hidden="true">…</span> La suite se vérifie dès que ce point est réglé.</li>}
    </ul>
  );
}

export function ToolIcon({ kind, color }: { kind: SKind; color?: LedColor }) {
  return (
    <svg viewBox="-22 -14 44 28" className="tool-ico" aria-hidden="true">
      <Symbol kind={kind} color={color ? LEDS[color].hex : undefined} small len={44} />
    </svg>
  );
}

/** Le symbole d'un composant, dessiné à l'horizontale autour de l'origine, borne a à gauche. */
export function Symbol({ kind, closed, pos, lit, glow, color, burnt, small, len }: { kind: SKind; closed?: boolean; pos?: 0 | 1; lit?: boolean; glow?: number; color?: string; burnt?: boolean; small?: boolean; len: number }) {
  const s = small ? 0.6 : 1;
  const sw = 2 / s;
  const g = (children: React.ReactNode) => <g transform={`scale(${s})`}>{children}</g>;
  switch (kind) {
    case "fil": return g(<line x1={-28} y1={0} x2={28} y2={0} stroke={INK} strokeWidth={sw} />);
    case "resistance": return g(<rect x={-22} y={-8} width={44} height={16} rx={2} fill={PAN} stroke={INK} strokeWidth={sw} />);
    case "pile": return g(<>
      {small && <line x1={-28} y1={0} x2={28} y2={0} stroke={INK} strokeWidth={sw} />}
      <line x1={-4} y1={-16} x2={-4} y2={16} stroke={INK} strokeWidth={2.4 / s} />
      <rect x={1} y={-8} width={6} height={16} fill={INK} />
      {!small && <text x={-14} y={-12} fill={ACC} fontSize={13} fontWeight={700} textAnchor="middle">+</text>}
    </>);
    case "led": return g(<>
      {lit && <circle r={24} fill={color} opacity={0.3} />}
      <polygon points="-11,-12 -11,12 11,0" fill={lit ? color : burnt ? "#111" : PAN} stroke={burnt ? RED : color ?? INK} strokeWidth={sw} />
      <line x1={11} y1={-12} x2={11} y2={12} stroke={burnt ? RED : color ?? INK} strokeWidth={2.4 / s} />
      {!small && <path d="M2 -14 L10 -22 M6 -22 L10 -22 L10 -18 M10 -12 L18 -20 M14 -20 L18 -20 L18 -16" stroke={lit ? color : MUT} strokeWidth={1.6} fill="none" />}
      {burnt && !small && <path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke={RED} strokeWidth={2} />}
    </>);
    case "inter": return g(<>
      <circle cx={-18} cy={0} r={3} fill={INK} />
      <circle cx={18} cy={0} r={3} fill={INK} />
      <line x1={-18} y1={0} x2={closed ? 18 : 14} y2={closed ? 0 : -14} stroke={INK} strokeWidth={2.4 / s} />
    </>);
    case "inverseur": {
      const y2 = small ? 12 : STEP;
      return g(<>
        <circle cx={-18} cy={0} r={3} fill={INK} />
        <circle cx={18} cy={0} r={3} fill={INK} />
        <circle cx={18} cy={14} r={3} fill={INK} />
        {!small && <polyline points={`18,14 ${len / 2},14 ${len / 2},${y2}`} fill="none" stroke={INK} strokeWidth={2.4} />}
        <line x1={-18} y1={0} x2={18} y2={pos === 1 ? 14 : 0} stroke={ACC} strokeWidth={2.6 / s} />
        {!small && <><text x={24} y={-6} fill={MUT} fontSize={10}>1</text><text x={24} y={28} fill={MUT} fontSize={10}>2</text></>}
      </>);
    }
    case "lampe": return g(<>
      {(glow ?? 0) > 0 && <circle r={30} fill={ACC} opacity={0.12 + 0.35 * Math.min(glow!, 1)} />}
      <circle r={15} fill={(glow ?? 0) >= 0.8 ? "#ffe680" : PAN} stroke={INK} strokeWidth={sw} />
      <path d="M-10.6 -10.6 L10.6 10.6 M10.6 -10.6 L-10.6 10.6" stroke={(glow ?? 0) >= 0.8 ? "#8a6a00" : INK} strokeWidth={sw} />
    </>);
    case "moteur": return g(<>
      <circle r={16} fill={PAN} stroke={lit ? OK : INK} strokeWidth={sw} />
      <text y={6} fill={lit ? OK : INK} fontSize={17} fontWeight={700} textAnchor="middle">M</text>
      {lit && !small && <path d="M-22 -10 A 24 24 0 0 1 10 -22" fill="none" stroke={OK} strokeWidth={2} className="spin" />}
    </>);
    case "voltmetre": return g(<>
      <circle r={16} fill={PAN} stroke={ACC} strokeWidth={sw} />
      <text y={6} fill={ACC} fontSize={17} fontWeight={700} textAnchor="middle">V</text>
    </>);
    case "condensateur": {
      return g(<>
        <line x1={-5} y1={-14} x2={-5} y2={14} stroke={INK} strokeWidth={2.6 / s} />
        {color === "polar" ? <path d="M5 -14 Q 9 0 5 14" fill="none" stroke={INK} strokeWidth={2.6 / s} /> : <line x1={5} y1={-14} x2={5} y2={14} stroke={INK} strokeWidth={2.6 / s} />}
        {color === "polar" && !small && <text x={-16} y={-10} fill={ACC} fontSize={13} fontWeight={700}>+</text>}
        {burnt && <path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke={RED} strokeWidth={2} />}
      </>);
    }
    case "diode": case "zener": return g(<>
      <polygon points="-11,-11 -11,11 9,0" fill={lit ? OK : PAN} stroke={burnt ? RED : INK} strokeWidth={sw} />
      <line x1={9} y1={-11} x2={9} y2={11} stroke={burnt ? RED : INK} strokeWidth={2.4 / s} />
      {kind === "zener" && <path d="M9 -11 L14 -15 M9 11 L4 15" stroke={INK} strokeWidth={2 / s} />}
    </>);
    case "bobine": return g(<>
      <path d="M-22 0 a5.5 5.5 0 0 1 11 0 a5.5 5.5 0 0 1 11 0 a5.5 5.5 0 0 1 11 0 a5.5 5.5 0 0 1 11 0" fill="none" stroke={INK} strokeWidth={sw} />
    </>);
    case "gbf": return g(<>
      <circle r={16} fill={PAN} stroke={ACC} strokeWidth={sw} />
      <path d="M-9 0 q4.5 -10 9 0 t9 0" fill="none" stroke={ACC} strokeWidth={2 / s} />
      {!small && <text x={-24} y={-12} fill={ACC} fontSize={12} fontWeight={700}>~</text>}
    </>);
    case "oscillo": return g(<>
      <rect x={-18} y={-13} width={36} height={26} rx={4} fill="#0b1a10" stroke={color === "ch2" ? "#4fc3ff" : ACC} strokeWidth={sw} />
      <path d="M-13 3 q4 -12 8 0 t8 0 t8 0" fill="none" stroke={color === "ch2" ? "#4fc3ff" : ACC} strokeWidth={1.6 / s} />
      {!small && <text x={-24} y={-16} fill={MUT} fontSize={10}>⏚</text>}
    </>);
    case "charge": return g(<>
      <rect x={-22} y={-11} width={44} height={22} rx={3} fill="#22303a" stroke={INK} strokeWidth={sw} />
      <text y={4} fill={INK} fontSize={10} fontWeight={700} textAnchor="middle">{small ? "RL" : "module"}</text>
    </>);
    case "transfo": {
      const coil = (y: number) => <path d={`M-22 ${y} a5.5 5.5 0 0 1 11 0 a5.5 5.5 0 0 1 11 0 a5.5 5.5 0 0 1 11 0 a5.5 5.5 0 0 1 11 0`} fill="none" stroke={INK} strokeWidth={sw} />;
      const d2 = small ? 12 : STEP * 2;
      return g(<>
        {coil(0)}
        <g transform={`translate(0 ${d2}) scale(1 -1)`}>{coil(0)}</g>
        <line x1={-20} y1={d2 / 2 - 3} x2={20} y2={d2 / 2 - 3} stroke={MUT} strokeWidth={2 / s} />
        <line x1={-20} y1={d2 / 2 + 3} x2={20} y2={d2 / 2 + 3} stroke={MUT} strokeWidth={2 / s} />
      </>);
    }
    case "amperemetre": return g(<>
      <circle r={16} fill={PAN} stroke={ACC} strokeWidth={sw} />
      <text y={6} fill={ACC} fontSize={17} fontWeight={700} textAnchor="middle">A</text>
    </>);
    case "npn": case "pnp": return g(<>
      <circle cx={4} r={15} fill={PAN} stroke={INK} strokeWidth={sw} />
      <line x1={-18} y1={0} x2={-3} y2={0} stroke={INK} strokeWidth={sw} />
      <line x1={-3} y1={-9} x2={-3} y2={9} stroke={INK} strokeWidth={2.6 / s} />
      <line x1={-3} y1={-4} x2={10} y2={-14} stroke={INK} strokeWidth={sw} />
      <line x1={-3} y1={4} x2={10} y2={14} stroke={INK} strokeWidth={sw} />
      {kind === "npn" ? <polygon points="10,14 2,12 7,7" fill={INK} /> : <polygon points="-3,4 5,6 0,11" fill={INK} />}
    </>);
    case "nmos": case "pmos": case "njfet": return g(<>
      <circle cx={2} r={15} fill={PAN} stroke={INK} strokeWidth={sw} />
      <line x1={-18} y1={kind === "njfet" ? 0 : 6} x2={kind === "njfet" ? -2 : -6} y2={kind === "njfet" ? 0 : 6} stroke={INK} strokeWidth={sw} />
      {kind !== "njfet" && <line x1={-6} y1={-8} x2={-6} y2={8} stroke={INK} strokeWidth={sw} />}
      {kind === "njfet" ? <line x1={-2} y1={-9} x2={-2} y2={9} stroke={INK} strokeWidth={2.6 / s} /> : <>{[-8, -1, 6].map((y) => <line key={y} x1={-2} y1={y} x2={-2} y2={y + 4} stroke={INK} strokeWidth={2.6 / s} />)}</>}
      <polyline points="-2,-6 8,-6 8,-14" fill="none" stroke={INK} strokeWidth={sw} />
      <polyline points="-2,8 8,8 8,14" fill="none" stroke={INK} strokeWidth={sw} />
      {kind === "pmos" ? <polygon points="7,1 1,-2 1,4" fill={INK} /> : kind === "nmos" ? <polygon points="-1,1 5,-2 5,4" fill={INK} /> : <polygon points="-3,0 -9,-3 -9,3" fill={INK} />}
    </>);
    case "pot": return g(<>
      <rect x={-22} y={-8} width={44} height={16} rx={2} fill={PAN} stroke={INK} strokeWidth={sw} />
      {!small ? <><line x1={0} y1={STEP} x2={0} y2={14} stroke={INK} strokeWidth={sw} /><polygon points="0,9 -5,17 5,17" fill={ACC} /></> : <polygon points="0,9 -5,15 5,15" fill={ACC} />}
    </>);
    case "ctn": return g(<>
      <rect x={-22} y={-8} width={44} height={16} rx={2} fill={PAN} stroke={INK} strokeWidth={sw} />
      <polyline points="-20,14 -12,14 14,-14" fill="none" stroke={ACC} strokeWidth={1.8 / s} />
      {!small && <text x={14} y={22} fill={MUT} fontSize={10}>−t°</text>}
    </>);
    case "ldr": return g(<>
      <circle r={16} fill="none" stroke={INK} strokeWidth={sw} />
      <rect x={-12} y={-5} width={24} height={10} rx={2} fill={PAN} stroke={INK} strokeWidth={sw} />
      <path d="M-14 -24 L-6 -14 M-9 -15 L-6 -14 L-6 -17 M-4 -26 L4 -16 M1 -17 L4 -16 L4 -19" stroke={lit ? ACC : MUT} strokeWidth={1.6 / s} fill="none" />
    </>);
    case "relais": {
      const d2 = small ? 12 : STEP * 2;
      return g(<>
        <rect x={-14} y={-9} width={28} height={18} fill={PAN} stroke={INK} strokeWidth={sw} />
        <line x1={-14} y1={9} x2={14} y2={-9} stroke={INK} strokeWidth={1.6 / s} />
        <circle cx={-18} cy={d2} r={3} fill={INK} />
        <circle cx={18} cy={d2} r={3} fill={INK} />
        <line x1={-18} y1={d2} x2={closed ? 18 : 14} y2={closed ? d2 : d2 - 12} stroke={closed ? OK : INK} strokeWidth={2.4 / s} />
        {!small && <line x1={0} y1={9} x2={0} y2={d2 - 6} stroke={MUT} strokeWidth={1.4} strokeDasharray="3 3" />}
      </>);
    }
    case "ecouteur": return g(<>
      <rect x={-12} y={-7} width={9} height={14} fill={PAN} stroke={INK} strokeWidth={sw} />
      <polygon points="-3,-7 9,-15 9,15 -3,7" fill={PAN} stroke={lit ? OK : INK} strokeWidth={sw} strokeLinejoin="round" />
      {lit && !small && <path d="M14 -8 Q19 0 14 8 M18 -12 Q25 0 18 12" stroke={OK} strokeWidth={1.6} fill="none" />}
    </>);
    case "fusible": return g(<>
      <rect x={-20} y={-7} width={40} height={14} rx={2} fill={PAN} stroke={burnt ? RED : INK} strokeWidth={sw} />
      {burnt ? <path d="M-20 0 L-5 0 M5 0 L20 0" stroke={RED} strokeWidth={sw} /> : <line x1={-20} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={sw} />}
    </>);
    case "schottky": return g(<>
      <polygon points="-11,-11 -11,11 9,0" fill={lit ? OK : PAN} stroke={burnt ? RED : INK} strokeWidth={sw} />
      <path d="M13 -7 L13 -11 L9 -11 L9 11 L5 11 L5 7" fill="none" stroke={burnt ? RED : INK} strokeWidth={2.4 / s} />
    </>);
    case "buzzer": return g(<>
      <path d="M-16 6 A16 16 0 0 1 16 6 Z" fill={PAN} stroke={lit ? OK : INK} strokeWidth={sw} />
      {!small && <text x={-14} y={-14} fill={ACC} fontSize={13} fontWeight={700}>+</text>}
      {lit && !small && <path d="M-10 -18 Q0 -26 10 -18 M-14 -24 Q0 -34 14 -24" stroke={OK} strokeWidth={1.6} fill="none" />}
    </>);
    case "aop": return g(<>
      <polygon points="-14,-16 -14,16 16,0" fill={PAN} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <line x1={-24} y1={-8} x2={-14} y2={-8} stroke={INK} strokeWidth={sw} />
      <line x1={-24} y1={8} x2={-14} y2={8} stroke={INK} strokeWidth={sw} />
      <line x1={16} y1={0} x2={24} y2={0} stroke={INK} strokeWidth={sw} />
      <text x={-8} y={-4} fill={INK} fontSize={11} textAnchor="middle">−</text>
      <text x={-8} y={12} fill={INK} fontSize={11} textAnchor="middle">+</text>
    </>);
  }
}

const BODY: Record<SKind, number> = {
  inter: 21, inverseur: 21, voltmetre: 16, amperemetre: 16, lampe: 15, moteur: 16, pile: 4, led: 11, resistance: 22, fil: 0,
  condensateur: 5, diode: 11, zener: 11, bobine: 22, gbf: 16, oscillo: 18, transfo: 22, charge: 22, npn: 0, pnp: 0, nmos: 0, pmos: 0, njfet: 0, aop: 0,
  pot: 22, ctn: 22, ldr: 16, relais: 14, ecouteur: 12, fusible: 20, schottky: 11, buzzer: 16,
};

/** Un transistor dessiné en vraie grandeur : la base arrive sur la barre, collecteur et émetteur en biais. */
function BjtSvg({ p, label, sim, selected }: { p: SPart; label?: string; sim: SimState | null; selected: boolean }) {
  const { c, e } = bjtPins(p);
  const [ax, ay] = px(p.a), [bx, by] = px(p.b), [cx, cy] = px(c), [ex, ey] = px(e);
  const len = Math.hypot(bx - ax, by - ay) || 1;
  const ux = (bx - ax) / len, uy = (by - ay) / len;
  const ucx = (cx - bx) / STEP, ucy = (cy - by) / STEP, uex = (ex - bx) / STEP, uey = (ey - by) / STEP;
  const st = sim?.bjts.find((x) => x.id === p.id);
  const col = selected ? ACC : st?.burnt ? RED : INK;
  const barX = bx - ux * 10, barY = by - uy * 10;
  const pt = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;
  const cKnee = [bx + ux * 8 + ucx * 20, by + uy * 8 + ucy * 20] as const;
  const eKnee = [bx + ux * 8 + uex * 20, by + uy * 8 + uey * 20] as const;
  const cBar = [barX + ucx * 6, barY + ucy * 6] as const, eBar = [barX + uex * 6, barY + uey * 6] as const;
  // Flèche de l'émetteur : vers l'extérieur pour un NPN, vers la barre pour un PNP.
  const [fx, fy] = p.kind === "npn" ? eKnee : eBar, [tx, ty] = p.kind === "npn" ? eBar : eKnee;
  const dl = Math.hypot(fx - tx, fy - ty) || 1, dx = (fx - tx) / dl, dy = (fy - ty) / dl;
  const tip = [tx + dx * dl * (p.kind === "npn" ? 0.95 : 0.75), ty + dy * dl * (p.kind === "npn" ? 0.95 : 0.75)] as const;
  const arrow = `${pt(tip[0], tip[1])} ${pt(tip[0] - dx * 9 - dy * 5, tip[1] - dy * 9 + dx * 5)} ${pt(tip[0] - dx * 9 + dy * 5, tip[1] - dy * 9 - dx * 5)}`;
  const fmt = (x: number, d = 1) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
  const sub = st ? (st.burnt ? "grillé" : `${st.region} · Ic ${fmt(st.icMA)} mA`) : `${p.kind.toUpperCase()} β ${p.beta ?? 150}`;
  const vert = Math.abs(ux) < 0.5;
  const [lx, ly] = vert ? [bx + 26, by - 30] : [bx + 18 * ux + 22, by - 6];
  return (
    <g>
      {selected && <circle cx={bx} cy={by} r={30} fill="none" stroke={ACC} strokeDasharray="4 4" />}
      <circle cx={bx} cy={by} r={22} fill={PAN} stroke={col} strokeWidth={1.4} opacity={0.9} />
      <line x1={ax} y1={ay} x2={barX} y2={barY} stroke={col} strokeWidth={2.4} />
      <line x1={barX + ucx * 13} y1={barY + ucy * 13} x2={barX + uex * 13} y2={barY + uey * 13} stroke={col} strokeWidth={3.4} />
      <polyline points={`${pt(...cBar)} ${pt(...cKnee)} ${pt(cx, cy)}`} fill="none" stroke={col} strokeWidth={2.4} />
      <polyline points={`${pt(...eBar)} ${pt(...eKnee)} ${pt(ex, ey)}`} fill="none" stroke={col} strokeWidth={2.4} />
      <polygon points={arrow} fill={col} />
      <text x={cx + 6 + ux * 6} y={cy + 4} fill={MUT} fontSize={10}>C</text>
      <text x={ex + 6 + ux * 6} y={ey + 4} fill={MUT} fontSize={10}>E</text>
      <text x={lx} y={ly} fill={selected ? ACC : INK} fontSize={13} fontWeight={700}>{label}</text>
      <text x={lx} y={ly + 14} fill={st?.burnt ? RED : st?.region === "saturé" || st?.region === "linéaire" ? OK : MUT} fontSize={11}>{sub}</text>
    </g>
  );
}

/** Un FET : grille à gauche, canal (pointillé pour un MOSFET), drain et source de part et d'autre. */
function FetSvg({ p, label, sim, selected }: { p: SPart; label?: string; sim: SimState | null; selected: boolean }) {
  const { c, e } = bjtPins(p);
  const [ax, ay] = px(p.a), [bx, by] = px(p.b), [cx, cy] = px(c), [ex, ey] = px(e);
  const len = Math.hypot(bx - ax, by - ay) || 1;
  const ux = (bx - ax) / len, uy = (by - ay) / len;
  const ucx = (cx - bx) / STEP, ucy = (cy - by) / STEP, uex = (ex - bx) / STEP, uey = (ey - by) / STEP;
  const st = sim?.fets.find((x) => x.id === p.id);
  const col = selected ? ACC : st?.burnt ? RED : INK;
  const jfet = p.kind === "njfet";
  const pt = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;
  const ch = [bx - ux * 6, by - uy * 6] as const;
  const gate = [ch[0] - ux * 7, ch[1] - uy * 7] as const;
  const at = (o: readonly [number, number], k: number, vx: number, vy: number) => [o[0] + vx * k, o[1] + vy * k] as const;
  const dCh = at(ch, 10, ucx, ucy), sCh = at(ch, 10, uex, uey);
  const dK = at(dCh, 16, ux, uy), sK = at(sCh, 16, ux, uy);
  const mid = at(ch, 16, ux, uy);
  // Grille : sur un JFET elle touche le canal, sur un MOSFET elle en est séparée par l'oxyde.
  const gEnd = jfet ? ch : gate;
  const gY = jfet ? ch : at(gate, 6, uex, uey);
  const gStart = at(gY, -(len - 13), ux, uy);
  // Flèche : JFET N sur la grille vers le canal ; MOSFET N vers le canal, P vers l'extérieur.
  const [fx, fy, tx, ty] = jfet ? [gStart[0] + ux * (len - 30), gStart[1] + uy * (len - 30), ...ch] : p.kind === "nmos" ? [...mid, ...ch] : [...ch, ...mid];
  const dl = Math.hypot(tx - fx, ty - fy) || 1, dx = (tx - fx) / dl, dy = (ty - fy) / dl;
  const tip = [fx + dx * dl * 0.85, fy + dy * dl * 0.85] as const;
  const arrow = `${pt(tip[0], tip[1])} ${pt(tip[0] - dx * 8 - dy * 4, tip[1] - dy * 8 + dx * 4)} ${pt(tip[0] - dx * 8 + dy * 4, tip[1] - dy * 8 - dx * 4)}`;
  const fmt = (x: number, d = 1) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
  const sub = st ? (st.burnt ? "grillé" : st.region === "bloqué" ? "bloqué" : `Id ${fmt(st.idMA, 0)} mA`) : jfet ? "JFET N" : `MOS ${p.kind === "nmos" ? "N" : "P"} · Vth ${fmt(p.vth ?? 2)} V`;
  const vert = Math.abs(ux) < 0.5;
  const [lx, ly] = vert ? [bx + 26, by - 30] : [bx + 18 * ux + 22, by - 6];
  return (
    <g>
      {selected && <circle cx={bx} cy={by} r={30} fill="none" stroke={ACC} strokeDasharray="4 4" />}
      <circle cx={bx} cy={by} r={22} fill={PAN} stroke={col} strokeWidth={1.4} opacity={0.9} />
      <polyline points={`${pt(ax, ay)} ${pt(gStart[0], gStart[1])} ${pt(gY[0], gY[1])}`} fill="none" stroke={col} strokeWidth={2.4} />
      {!jfet && <line x1={gate[0] + ucx * 11} y1={gate[1] + ucy * 11} x2={gate[0] + uex * 11} y2={gate[1] + uey * 11} stroke={col} strokeWidth={2.4} />}
      {jfet ? <line x1={ch[0] + ucx * 13} y1={ch[1] + ucy * 13} x2={ch[0] + uex * 13} y2={ch[1] + uey * 13} stroke={col} strokeWidth={3.4} />
        : [-13, -3, 7].map((k) => <line key={k} x1={ch[0] + ucx * -k} y1={ch[1] + ucy * -k} x2={ch[0] + ucx * -(k + 6)} y2={ch[1] + ucy * -(k + 6)} stroke={col} strokeWidth={3.4} />)}
      <polyline points={`${pt(...dCh)} ${pt(...dK)} ${pt(cx, cy)}`} fill="none" stroke={col} strokeWidth={2.4} />
      <polyline points={`${pt(...sCh)} ${pt(...sK)} ${pt(ex, ey)}`} fill="none" stroke={col} strokeWidth={2.4} />
      {!jfet && <polyline points={`${pt(...ch)} ${pt(...mid)} ${pt(...sK)}`} fill="none" stroke={col} strokeWidth={1.6} />}
      {void gEnd}
      <polygon points={arrow} fill={col} />
      <text x={cx + 6 + ux * 6} y={cy + 4} fill={MUT} fontSize={10}>D</text>
      <text x={ex + 6 + ux * 6} y={ey + 4} fill={MUT} fontSize={10}>S</text>
      <text x={lx} y={ly} fill={selected ? ACC : INK} fontSize={13} fontWeight={700}>{label}</text>
      <text x={lx} y={ly + 14} fill={st?.burnt ? RED : st && st.region !== "bloqué" ? OK : MUT} fontSize={11}>{sub}</text>
    </g>
  );
}

/** Un AOP : triangle pointé vers la sortie, entrées − et + sur le dos. */
function AopSvg({ p, label, sim, selected }: { p: SPart; label?: string; sim: SimState | null; selected: boolean }) {
  const { out, inm, inp } = aopPins(p);
  const [ox, oy] = px(out), [bx, by] = px(p.b), [mx, my] = px(inm), [qx, qy] = px(inp);
  const ux = (ox - bx) / (2 * STEP), uy = (oy - by) / (2 * STEP);
  const st = sim?.aops.find((x) => x.id === p.id);
  const col = selected ? ACC : st?.sat === "courant" ? RED : INK;
  const pt = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;
  // Dos du triangle un peu en avant du milieu, pointe un peu avant la sortie.
  const back = [bx + ux * 10, by + uy * 10] as const, tip = [ox - ux * 14, oy - uy * 14] as const;
  const h = STEP * 1.25;
  const nx = (mx - bx) / STEP, ny = (my - by) / STEP;
  const c1 = [back[0] + nx * h, back[1] + ny * h] as const, c2 = [back[0] - nx * h, back[1] - ny * h] as const;
  const legM = [back[0] + nx * STEP, back[1] + ny * STEP] as const, legP = [back[0] - nx * STEP, back[1] - ny * STEP] as const;
  const sign = (o: readonly [number, number], s: string) => <text x={o[0] + ux * 9} y={o[1] + uy * 9 + 5} fill={col} fontSize={15} fontWeight={700} textAnchor="middle">{s}</text>;
  const fmt = (x: number, d = 2) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
  const sub = st ? (st.sat === "courant" ? "sortie en limite" : `${fmt(st.vout)} V${st.sat ? ` · saturé ${st.sat}` : ""}`) : OP_MODELS[p.model ?? "tl071"].name.split(" (")[0];
  const vert = Math.abs(ux) < 0.5;
  const [lx, ly] = vert ? [bx + 2 * STEP * 0.15 + 30, (by + oy) / 2 - 6] : [(bx + ox) / 2, Math.min(my, qy) - 22];
  return (
    <g>
      {selected && <circle cx={(bx + ox) / 2} cy={(by + oy) / 2} r={STEP * 1.5} fill="none" stroke={ACC} strokeDasharray="4 4" />}
      <polygon points={`${pt(...c1)} ${pt(...c2)} ${pt(...tip)}`} fill={PAN} stroke={col} strokeWidth={2.4} strokeLinejoin="round" />
      <polyline points={`${pt(mx, my)} ${pt(...legM)}`} fill="none" stroke={col} strokeWidth={2.4} />
      <polyline points={`${pt(qx, qy)} ${pt(...legP)}`} fill="none" stroke={col} strokeWidth={2.4} />
      <line x1={tip[0]} y1={tip[1]} x2={ox} y2={oy} stroke={col} strokeWidth={2.4} />
      {sign(legM, "−")}
      {sign(legP, "+")}
      <text x={lx} y={ly} fill={selected ? ACC : INK} fontSize={13} fontWeight={700} textAnchor={vert ? "start" : "middle"}>{label}</text>
      <text x={lx} y={ly + 14} fill={st?.sat === "courant" ? RED : st?.sat ? MUT : st ? OK : MUT} fontSize={11} textAnchor={vert ? "start" : "middle"}>{sub}</text>
    </g>
  );
}

function PartSvg({ p, label, volts, sim, tsim, selected, bare }: { p: SPart; label?: string; volts: number; sim: SimState | null; tsim: TimeSim | null; selected: boolean; bare?: boolean }) {
  const [x1, y1] = px(p.a), [x2, y2] = px(p.b);
  const color = selected ? ACC : INK;
  if (p.kind === "fil") return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={selected ? ACC : INK} strokeWidth={2.4} strokeLinecap="round" />;
  if (isBjt(p.kind)) return <BjtSvg p={p} label={label} sim={sim} selected={selected} />;
  if (isFet(p.kind)) return <FetSvg p={p} label={label} sim={sim} selected={selected} />;
  if (p.kind === "aop") return <AopSvg p={p} label={label} sim={sim} selected={selected} />;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const body = BODY[p.kind];
  const led = sim?.leds.find((l) => l.id === p.id) ?? tsim?.leds.find((l) => l.id === p.id);
  const dead = !!tsim?.burnt.includes(p.id);
  const load = sim?.loads.find((l) => l.id === p.id);
  const vert = Math.abs(x2 - x1) < 1;
  const [lx, ly] = vert ? [cx + 30, cy + 4] : [cx, cy - 26];
  const fmt = (x: number, d = 1) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
  const sub = p.kind === "resistance" ? `${formatOhms(p.ohms ?? 1000)}${p.watts ? ` · ${p.watts.toLocaleString("fr-FR")} W` : ""}` : p.kind === "pile" ? `${volts} V`
    : p.kind === "led" && led ? (led.burnt ? "grillée" : led.lit ? `${fmt(led.mA)} mA` : "éteinte")
    : load ? (load.kind === "lampe" ? (load.on ? "allumée" : load.ratio > 0.3 ? "faible" : "éteinte") : load.on ? "tourne" : load.ratio > 0.3 ? "lent" : "arrêt")
    : p.kind === "voltmetre" && sim ? `${fmt(Math.abs(sim.volts[p.id] ?? 0), 2)} V`
    : p.kind === "amperemetre" && sim ? `${fmt(sim.amps[p.id] ?? 0)} mA`
    : p.kind === "inter" ? (p.closed ? "fermé" : "ouvert") : p.kind === "inverseur" ? `pos. ${(p.pos ?? 0) + 1}`
    : dead ? (p.kind === "condensateur" ? "éclaté" : "grillé")
    : p.kind === "condensateur" ? formatFarads(p.farads ?? 1e-5) : p.kind === "zener" ? `${(p.vz ?? 5.1).toLocaleString("fr-FR")} V` : p.kind === "bobine" ? formatHenries(p.henries ?? 0.1)
    : p.kind === "gbf" ? waveLabel(p.wave) : p.kind === "oscillo" ? `voie ${p.ch ?? 1}` : p.kind === "transfo" ? `230 / ${p.secondary ?? 12} V` : p.kind === "charge" ? formatOhms(p.ohms ?? 1000)
    : p.kind === "pot" ? `${formatOhms(p.ohms ?? 10000)} · ${Math.round((p.ratio ?? 0.5) * 100)} %`
    : p.kind === "ctn" ? `CTN ${p.temp ?? 25} °C`
    : p.kind === "ldr" ? (LUX.find(([x]) => x === (p.lux ?? 100))?.[1] ?? "")
    : p.kind === "relais" ? (sim ? (sim.relays[p.id] ? "collé" : "repos") : `${(p.rating ?? volts).toLocaleString("fr-FR")} V`)
    : p.kind === "fusible" ? (sim?.blown.includes(p.id) ? "fondu" : `${(p.rating ?? 0.5) >= 1 ? `${(p.rating ?? 0.5).toLocaleString("fr-FR")} A` : `${Math.round((p.rating ?? 0.5) * 1000)} mA`}`)
    : p.kind === "buzzer" ? (sim ? (sim.buzz[p.id] ? "sonne" : "muet") : "buzzer")
    : p.kind === "ecouteur" ? formatOhms(p.ohms ?? 32)
    : p.kind === "diode" && led ? "" : "";
  const shown = bare ? "" : sub;
  const over = sim?.overloaded.includes(p.id) || tsim?.overloaded.includes(p.id);
  const buzzing = !!sim?.buzz[p.id], blown = !!sim?.blown.includes(p.id), relayOn = !!sim?.relays[p.id];
  const good = led?.lit || load?.on || buzzing || relayOn;
  return (
    <g>
      <g transform={`translate(${cx} ${cy}) rotate(${ang})`}>
        <line x1={-len / 2} y1={0} x2={-body} y2={0} stroke={color} strokeWidth={2.4} />
        <line x1={body} y1={0} x2={len / 2} y2={0} stroke={color} strokeWidth={2.4} />
        {selected && <rect x={-body - 8} y={-22} width={body * 2 + 16} height={44} rx={8} fill="none" stroke={ACC} strokeDasharray="4 4" />}
        {(p.kind === "transfo" || p.kind === "relais") && <>
          <line x1={-len / 2} y1={STEP * 2} x2={-body} y2={STEP * 2} stroke={color} strokeWidth={2.4} />
          <line x1={body} y1={STEP * 2} x2={len / 2} y2={STEP * 2} stroke={color} strokeWidth={2.4} />
        </>}
        <Symbol kind={p.kind} closed={p.kind === "relais" ? relayOn : p.closed} pos={p.pos} lit={led?.lit || load?.on || buzzing || (p.kind === "ldr" && (p.lux ?? 100) >= 1000)} glow={load?.kind === "lampe" ? load.ratio : undefined} burnt={led?.burnt || dead || blown}
          color={p.kind === "led" ? LEDS[p.color ?? "rouge"].hex : p.kind === "condensateur" && isElectro(p.farads ?? 1e-5) ? "polar" : p.kind === "oscillo" && p.ch === 2 ? "ch2" : undefined} len={len} />
        {over && <circle r={26} fill={RED} opacity={0.25} />}
      </g>
      <text x={lx} y={ly} fill={selected ? ACC : INK} fontSize={13} fontWeight={700} textAnchor={vert ? "start" : "middle"}>{label}</text>
      {shown && <text x={lx} y={ly + (vert ? 16 : -14)} fill={good ? OK : led?.burnt || over || blown ? RED : MUT} fontSize={12} textAnchor={vert ? "start" : "middle"}>{sub}</text>}
    </g>
  );
}

const fmtTime = (t: number) => (t >= 1 ? `${t.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} s` : t >= 1e-3 ? `${(t * 1e3).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} ms` : `${(t * 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 0 })} µs`);
const fmtV = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`;
const LUX: [number, string][] = [[0.1, "Nuit noire"], [10, "Pénombre"], [100, "Pièce éclairée"], [1000, "Lampe de bureau"], [10000, "Plein soleil"]];
const SHAPES: [Wave["shape"], string][] = [["sine", "Sinus"], ["square", "Carré"], ["triangle", "Triangle"]];

function waveLabel(w?: Wave) {
  if (!w) return "";
  const name = SHAPES.find(([k]) => k === w.shape)?.[1] ?? "";
  return `${name} ${fmtV(w.peak)} crête · ${formatHz(w.freq)}${w.offset ? ` · +${fmtV(w.offset)}` : ""}`;
}

/** Réglages du générateur de signaux, comme ses boutons en façade. */
function GbfPanel({ wave, set }: { wave: Wave; set: (w: Wave) => void }) {
  const num = (k: "peak" | "freq" | "offset", label: string, unit: string, step: number) => (
    <label className="prop-row">{label}
      <span><input type="number" step={step} value={wave[k] ?? 0} onChange={(e) => set({ ...wave, [k]: Math.max(k === "offset" ? -50 : 0, +e.target.value || 0) })} /> {unit}</span>
    </label>
  );
  return (
    <div className="gbf-panel">
      <div className="seg">{SHAPES.map(([k, l]) => <button key={k} className={`btn${wave.shape === k ? " pri" : ""}`} onClick={() => set({ ...wave, shape: k })}>{l}</button>)}</div>
      {num("peak", "Amplitude crête", "V", 0.1)}
      {num("freq", "Fréquence", "Hz", 10)}
      {num("offset", "Décalage", "V", 0.1)}
      <small className="muted">Efficace (sinus) : {fmtV(wave.peak / Math.SQRT2)} · crête à crête : {fmtV(2 * wave.peak)}</small>
    </div>
  );
}

const NICE = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200];

/** L'écran de l'oscilloscope, dans le rendu : 10 divisions sur 8, calibres choisis automatiquement. */
function Scope({ sim }: { sim: TimeSim }) {
  const W = 300, H = 200;
  const n = sim.t.length;
  const k0 = Math.floor(n * 0.5);
  const t = sim.t.slice(k0);
  const traces = [...sim.scopes].sort((a, b) => a.ch - b.ch).map((s) => ({ ...s, v: s.v.slice(k0) }));
  const vmax = Math.max(1e-3, ...traces.flatMap((s) => s.v.map(Math.abs)));
  const vdiv = NICE.find((x) => x * 4 >= vmax) ?? 200;
  const span = (t.at(-1) ?? 0) - (t[0] ?? 0);
  const tdiv = NICE.map((x) => x / 1000).concat(NICE).find((x) => x * 10 >= span) ?? span / 10;
  const pts = (v: number[]) => v.map((y, i) => `${(((t[i] - t[0]) / (tdiv * 10)) * W).toFixed(1)},${(H / 2 - (y / (vdiv * 4)) * (H / 2)).toFixed(1)}`).join(" ");
  const COL: Record<number, string> = { 1: "#FFC700", 2: "#4fc3ff" };
  return (
    <div className="hud hud-scope" aria-label="Écran de l'oscilloscope">
      <svg viewBox={`0 0 ${W} ${H}`} className="scope-screen">
        <rect width={W} height={H} fill="#07140c" />
        {Array.from({ length: 11 }, (_, i) => <line key={`x${i}`} x1={(i * W) / 10} y1={0} x2={(i * W) / 10} y2={H} stroke="#1c3a26" strokeWidth={i === 5 ? 1.2 : 0.6} />)}
        {Array.from({ length: 9 }, (_, i) => <line key={`y${i}`} x1={0} y1={(i * H) / 8} x2={W} y2={(i * H) / 8} stroke="#1c3a26" strokeWidth={i === 4 ? 1.2 : 0.6} />)}
        {traces.map((s) => <polyline key={s.id} points={pts(s.v)} fill="none" stroke={COL[s.ch]} strokeWidth={1.6} />)}
      </svg>
      <div className="scope-meta">
        <span>{fmtV(vdiv)}/div · {fmtTime(tdiv)}/div</span>
        {traces.map((s) => {
          const m = measureSignal(t, s.v);
          return <span key={s.id} style={{ color: COL[s.ch] }}>CH{s.ch} · {fmtV(m.pp)} cc · {fmtV(m.rms)} eff · moy. {fmtV(m.mean)}{m.freq ? ` · ${formatHz(m.freq)}` : ""}</span>;
        })}
      </div>
    </div>
  );
}

/**
 * La correction d'une mission en vignette, recadrée sur le schéma. `revealed` faux : silhouette grise, sans valeurs,
 * en attendant que la mission soit réussie.
 */
export function CorrectionMini({ parts, volts, revealed }: { parts: Omit<SPart, "id">[]; volts: number; revealed: boolean }) {
  const sheet = useMemo(() => sheetOf(parts), [parts]);
  const lab = useMemo(() => labels(sheet), [sheet]);
  const dots = useMemo(() => junctions(sheet), [sheet]);
  const pts = sheet.parts.flatMap((p) => terminals(p));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [x0, y0] = px([Math.min(...xs), Math.min(...ys)]), [x1, y1] = px([Math.max(...xs), Math.max(...ys)]);
  const pad = revealed ? 44 : 30;
  return (
    <svg viewBox={`${x0 - pad} ${y0 - pad} ${x1 - x0 + 2 * pad} ${y1 - y0 + 2 * pad}`} preserveAspectRatio="xMidYMid meet" className={`mini-sch${revealed ? " is-revealed" : ""}`} aria-hidden="true">
      {sheet.parts.map((p) => <PartSvg key={p.id} p={p} label={revealed ? lab[p.id] : undefined} volts={revealed ? volts : NaN} sim={null} tsim={null} selected={false} bare={!revealed} />)}
      {dots.map((d) => { const [x, y] = px(d); return <circle key={key(d)} cx={x} cy={y} r={4.5} fill={INK} />; })}
    </svg>
  );
}
