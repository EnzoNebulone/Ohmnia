"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { E12, formatOhms } from "@/engine/e12";
import { LEDS, type LedColor } from "@/engine/leds";
import {
  CONCEPTIONS, canPlace, danglingEnds, gradeConception, junctions, key, labels, simulate,
  type ConceptionGrade, type ConceptionMission, type Pt, type SKind, type SPart, type Sheet, type Variant,
} from "@/engine/schema";
import { ResistorPicker, Stars } from "./ui";
import { access } from "@/lib/parcours";

const COLS = 15, ROWS = 9, STEP = 48, M = 24;
const W = M * 2 + (COLS - 1) * STEP, H = M * 2 + (ROWS - 1) * STEP;
const px = (p: Pt) => [M + p[0] * STEP, M + p[1] * STEP] as const;
const INK = "#F2F2F2", MUT = "#9A9AA0", ACC = "#FFC700", LINE = "#2E2E33", OK = "#4ADE80", RED = "#FF5A4E";

type Tool = "select" | "gomme" | SKind | `led:${LedColor}`;

const draftKey = (id: string) => `ohmnia-schema-${id}`;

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

/** Distance d'un point à un segment, pour cliquer sur un composant. */
function distSeg(p: readonly [number, number], a: readonly [number, number], b: readonly [number, number]) {
  const [x, y] = p, [x1, y1] = a, [x2, y2] = b;
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy));
}

/** Une mission de conception : le cahier des charges, la feuille de dessin, la correction. */
export function ConceptionView({ m }: { m: ConceptionMission }) {
  const { progress, update, award, badge, bump } = useProgress();
  const [sheet, setSheet] = useState<Sheet>({ parts: [] });
  const [history, setHistory] = useState<Sheet[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tool, setTool] = useState<Tool>("fil");
  const [pending, setPending] = useState<Pt | null>(null);
  const [hover, setHover] = useState<Pt | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [vi, setVi] = useState(0);
  const [run, setRun] = useState({ n: 1, tries: 0 });
  const [grade, setGrade] = useState<ConceptionGrade | null>(null);
  const [powered, setPowered] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const v: Variant = m.variants[vi % m.variants.length];

  // Le brouillon se garde d'une visite à l'autre ; une mission déjà tentée commence sur d'autres valeurs.
  useEffect(() => {
    setSheet(loadDraft(m.id));
    if ((progress.tries[m.id] ?? 0) > 0) setVi(1 + Math.floor(Math.random() * (m.variants.length - 1)));
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.id]);
  useEffect(() => { if (loaded) localStorage.setItem(draftKey(m.id), JSON.stringify(sheet)); }, [sheet, loaded, m.id]);

  const lab = useMemo(() => labels(sheet), [sheet]);
  const sim = useMemo(() => (powered ? simulate(sheet, v.volts) : null), [powered, sheet, v.volts]);
  const dangling = useMemo(() => danglingEnds(sheet), [sheet]);
  const dots = useMemo(() => junctions(sheet), [sheet]);

  const edit = (next: Sheet) => {
    setHistory((h) => [...h.slice(-40), sheet]);
    setSheet(next);
    setPowered(false);
    setGrade(null);
  };

  const countOf = (k: SKind) => sheet.parts.filter((p) => p.kind === k).length;
  const limits: Partial<Record<SKind, number>> = { pile: 1, inter: m.palette.inter ?? 0, voltmetre: m.palette.voltmetre ? 1 : 0, resistance: m.palette.maxResistances ?? 3, led: 3 };
  const full = (k: SKind) => limits[k] !== undefined && countOf(k) >= limits[k]!;

  const tools: { t: Tool; label: string; kind: SKind }[] = [
    { t: "fil", label: "Fil", kind: "fil" },
    { t: "pile", label: "Pile", kind: "pile" },
    { t: "resistance", label: "Résistance", kind: "resistance" },
    ...(m.palette.led ?? []).map((c) => ({ t: `led:${c}` as Tool, label: `LED ${LEDS[c].name.toLowerCase()}`, kind: "led" as SKind })),
    ...((m.palette.inter ?? 0) > 0 ? [{ t: "inter" as Tool, label: "Interrupteur", kind: "inter" as SKind }] : []),
    ...(m.palette.voltmetre ? [{ t: "voltmetre" as Tool, label: "Voltmètre", kind: "voltmetre" as SKind }] : []),
  ];

  const pointAt = (e: React.PointerEvent | React.MouseEvent): Pt | null => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return null;
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
    const gx = Math.round((x - M) / STEP), gy = Math.round((y - M) / STEP);
    if (gx < 0 || gy < 0 || gx >= COLS || gy >= ROWS) return null;
    return [gx, gy];
  };
  const partAt = (e: React.MouseEvent): SPart | null => {
    const r = svg.current!.getBoundingClientRect();
    const p = [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H] as const;
    let best: SPart | null = null, bd = 14;
    for (const part of sheet.parts) {
      const d = distSeg(p, px(part.a), px(part.b));
      if (d < bd) { bd = d; best = part; }
    }
    return best;
  };

  const click = (e: React.MouseEvent) => {
    setMsg(null);
    if (tool === "select" || tool === "gomme") {
      const part = partAt(e);
      if (!part) { setSelected(null); return; }
      if (tool === "gomme") { edit({ parts: sheet.parts.filter((p) => p !== part) }); setSelected(null); return; }
      if (part.kind === "inter") {
        // Un interrupteur se manœuvre d'un clic, sous tension ou non.
        setSheet({ parts: sheet.parts.map((p) => (p === part ? { ...p, closed: !p.closed } : p)) });
        if (!powered) setGrade(null);
      }
      setSelected(part.id);
      return;
    }
    const pt = pointAt(e);
    if (!pt) return;
    const kind: SKind = tool.startsWith("led:") ? "led" : (tool as SKind);
    if (!pending) {
      if (kind !== "fil" && full(kind)) { setMsg("Tu as déjà posé tous les composants de ce type fournis pour la mission."); return; }
      setPending(pt);
      return;
    }
    const why = canPlace(kind, pending, pt);
    if (why) { setMsg(why); return; }
    const id = `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
    const part: SPart = { id, kind, a: pending, b: pt };
    if (kind === "resistance") part.ohms = 1000;
    if (kind === "led") part.color = tool.slice(4) as LedColor;
    if (kind === "inter") part.closed = false;
    edit({ parts: [...sheet.parts, part] });
    if (kind === "fil") setPending(pt); // les fils s'enchaînent : chaque clic prolonge le tracé
    else { setPending(null); setSelected(id); }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPending(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const sel = sheet.parts.find((p) => p.id === selected) ?? null;
  const patch = (id: string, change: Partial<SPart>) => edit({ parts: sheet.parts.map((p) => (p.id === id ? { ...p, ...change } : p)) });

  const powerOn = () => {
    const tryNumber = run.tries + 1;
    setRun({ ...run, tries: tryNumber });
    const g = gradeConception(m, sheet, v, tryNumber);
    setGrade(g);
    setPowered(true);
    const prev = progress.missions[m.id] ?? 0;
    update((p) => ({ ...p, tries: { ...p.tries, [m.id]: (p.tries[m.id] ?? 0) + 1 }, missions: { ...p.missions, [m.id]: Math.max(p.missions[m.id] ?? 0, g.stars) } }));
    if (g.stars > prev) award((g.stars - prev) * m.xpPerStar, `schéma ${m.title}`);
    if (g.stars === 3) badge("parfait");
    bump("missionAttempts");
    if (simulate(sheet, v.volts).leds.some((l) => l.burnt)) { badge("grille"); bump("ledsBurnt"); }
  };

  const replay = () => {
    setVi((i) => i + 1);
    setRun({ n: run.n + 1, tries: 0 });
    setGrade(null);
    setPowered(false);
  };

  const idx = CONCEPTIONS.findIndex((x) => x.id === m.id);
  const next = CONCEPTIONS[idx + 1];
  const preview = pending && hover ? hover : null;

  return (
    <div className="concept">
      <div className="concept-head">
        <Link href="/niveau/1/missions" className="back">← Toutes les missions</Link>
        <p className="kicker">Concevoir le schéma · {idx + 1} sur {CONCEPTIONS.length} · essai {run.n} · record <Stars n={progress.missions[m.id] ?? 0} /></p>
        <h2>{m.title}</h2>
        <p className="muted small">Client : {m.client}</p>
        <p>{m.brief(v)}</p>
        <ul className="specs">{m.specs(v).map((s, i) => <li key={i}>{s}</li>)}</ul>
      </div>

      <div className="concept-tools" role="toolbar" aria-label="Outils de dessin">
        <button aria-pressed={tool === "select"} onClick={() => { setTool("select"); setPending(null); }}>Sélection</button>
        {tools.map(({ t, label, kind }) => (
          <button key={t} aria-pressed={tool === t} disabled={kind !== "fil" && full(kind)} onClick={() => { setTool(t); setPending(null); setSelected(null); }}>
            <ToolIcon kind={kind} color={t.startsWith("led:") ? (t.slice(4) as LedColor) : undefined} />{label}
          </button>
        ))}
        <button aria-pressed={tool === "gomme"} onClick={() => { setTool("gomme"); setPending(null); }}>Gomme</button>
        <span className="sep" />
        <button disabled={!history.length} onClick={() => { setSheet(history.at(-1)!); setHistory((h) => h.slice(0, -1)); setPowered(false); setGrade(null); }}>Annuler</button>
        <button disabled={!sheet.parts.length} onClick={() => edit({ parts: [] })}>Tout effacer</button>
      </div>

      <div className="concept-main">
        <div className="sheet">
          <svg
            ref={svg} viewBox={`0 0 ${W} ${H}`} className={`sheet-svg tool-${tool.split(":")[0]}`} role="application"
            aria-label="Feuille de schéma : clique un point de la grille, puis un second, pour poser l'élément choisi"
            onPointerMove={(e) => setHover(pointAt(e))} onPointerLeave={() => setHover(null)} onClick={click}
            onContextMenu={(e) => { e.preventDefault(); setPending(null); }}
          >
            {Array.from({ length: COLS * ROWS }, (_, i) => {
              const [x, y] = px([i % COLS, Math.floor(i / COLS)]);
              return <circle key={i} cx={x} cy={y} r={1.6} fill={LINE} />;
            })}
            {sheet.parts.map((p) => <PartSvg key={p.id} p={p} label={lab[p.id]} volts={v.volts} sim={sim} selected={p.id === selected} />)}
            {dots.map((d) => { const [x, y] = px(d); return <circle key={key(d)} cx={x} cy={y} r={4.5} fill={INK} />; })}
            {dangling.map((d, i) => { const [x, y] = px(d); return <circle key={`${key(d)}-${i}`} cx={x} cy={y} r={4} fill="none" stroke={RED} strokeWidth={1.5} />; })}
            {pending && (() => {
              const [x, y] = px(pending);
              return <circle cx={x} cy={y} r={7} fill="none" stroke={ACC} strokeWidth={2} />;
            })()}
            {preview && pending && (() => {
              const [x1, y1] = px(pending), [x2, y2] = px(preview);
              const kind: SKind = tool.startsWith("led:") ? "led" : (tool as SKind);
              const bad = !!canPlace(kind, pending, preview);
              return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={bad ? RED : ACC} strokeDasharray="6 5" strokeWidth={2} pointerEvents="none" />;
            })()}
            {hover && tool !== "select" && tool !== "gomme" && (() => { const [x, y] = px(hover); return <circle cx={x} cy={y} r={5} fill={ACC} opacity={0.6} pointerEvents="none" />; })()}
          </svg>
          <p className={`sheet-hint ${msg ? "bad" : ""}`} aria-live="polite">
            {msg ?? (tool === "select" ? "Clique un composant pour le régler. Clique un interrupteur pour l'ouvrir ou le fermer."
              : tool === "gomme" ? "Clique un élément pour l'effacer."
              : tool === "fil" ? (pending ? "Clique le point suivant pour prolonger le fil. Échap ou clic droit pour arrêter." : "Clique un point pour commencer un fil.")
              : pending ? (tool === "pile" ? "Clique la borne −." : tool.startsWith("led") ? "Clique le côté cathode (−)." : "Clique la seconde borne, à au moins deux carreaux.")
              : tool === "pile" ? "Clique la borne + de la pile." : tool.startsWith("led") ? "Clique le côté anode (+) de la LED." : "Clique la première borne.")}
          </p>
        </div>

        <aside className="concept-side">
          {sel && sel.kind !== "fil" ? (
            <div className="prop">
              <p className="ex-title">{lab[sel.id]} · {sel.kind === "resistance" ? "résistance" : sel.kind === "led" ? `LED ${LEDS[sel.color ?? "rouge"].name.toLowerCase()}` : sel.kind === "inter" ? "interrupteur" : sel.kind === "pile" ? `pile ${v.volts} V` : "voltmètre"}</p>
              {sel.kind === "resistance" && (
                <ResistorPicker ri={Math.max(0, E12.indexOf(sel.ohms ?? 1000))} onChange={(ri) => patch(sel.id, { ohms: E12[ri] })} />
              )}
              {sel.kind === "inter" && (
                <button className="btn" onClick={() => setSheet({ parts: sheet.parts.map((p) => (p.id === sel.id ? { ...p, closed: !p.closed } : p)) })}>
                  {sel.closed ? "Ouvrir" : "Fermer"} {lab[sel.id]}
                </button>
              )}
              {(sel.kind === "led" || sel.kind === "pile") && (
                <button className="btn" onClick={() => patch(sel.id, { a: sel.b, b: sel.a })}>Retourner {sel.kind === "led" ? "la LED" : "la pile"}</button>
              )}
              <button className="btn" onClick={() => { edit({ parts: sheet.parts.filter((p) => p.id !== sel.id) }); setSelected(null); }}>Supprimer</button>
            </div>
          ) : (
            <div className="prop muted small">
              <p>Pose d&apos;abord la pile, puis les composants, puis relie-les par des fils. Un fil se branche n&apos;importe où le long d&apos;un autre fil.</p>
              <p>Les cercles rouges signalent une borne reliée à rien.</p>
            </div>
          )}

          <button className="btn pri big" disabled={!sheet.parts.length} onClick={powerOn}>Mettre sous tension</button>
          {sim && (
            <p className="small muted">
              Pile : {sim.sourceMA.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} mA
              {Object.entries(sim.volts).map(([id, u]) => ` · ${lab[id]} : ${Math.abs(u).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`)}
            </p>
          )}
          {grade && (
            <div className={`st ${grade.stars >= 2 ? "ok" : grade.stars ? "warn" : "bad"}`}>
              <Stars n={grade.stars} />
              <ul className="checks">
                {grade.checks.map((c, i) => <li key={i} className={c.ok ? "ok" : "bad"}>{c.ok ? "✓" : "✗"} {c.text}</li>)}
              </ul>
            </div>
          )}
          {grade && (
            <button className={`btn big${grade.stars < 3 ? " pri" : ""}`} onClick={replay}>
              {grade.stars < 3 ? "Rejouer avec d'autres valeurs, pour les 3 étoiles" : "Rejouer avec d'autres valeurs"}
            </button>
          )}
          {grade && grade.stars >= 2 && next && access(progress, "mission", next.id).open && (
            <Link className="btn pri big" href={`/niveau/1/missions?m=${next.id}`}>Schéma suivant : {next.title} →</Link>
          )}
          <p className="muted small">★ ça marche · ★★ tout le cahier des charges · ★★★ du premier coup. Chaque nouvel essai change les valeurs.</p>
        </aside>
      </div>
    </div>
  );
}

function ToolIcon({ kind, color }: { kind: SKind; color?: LedColor }) {
  return (
    <svg viewBox="-20 -12 40 24" className="tool-ico" aria-hidden="true">
      <Symbol kind={kind} closed={false} lit={false} color={color ? LEDS[color].hex : undefined} small />
    </svg>
  );
}

/** Le symbole d'un composant, dessiné à l'horizontale autour de l'origine, borne a à gauche. */
function Symbol({ kind, closed, lit, color, burnt, small }: { kind: SKind; closed?: boolean; lit?: boolean; color?: string; burnt?: boolean; small?: boolean }) {
  const s = small ? 0.62 : 1;
  const st = { stroke: INK, strokeWidth: 2 / s, fill: "none" } as const;
  const g = (children: React.ReactNode) => <g transform={`scale(${s})`}>{children}</g>;
  switch (kind) {
    case "fil": return g(<line x1={-24} y1={0} x2={24} y2={0} {...st} />);
    case "resistance": return g(<rect x={-22} y={-8} width={44} height={16} rx={2} fill="#1A1A1C" stroke={INK} strokeWidth={2 / s} />);
    case "pile": return g(<>
      <line x1={-4} y1={-16} x2={-4} y2={16} stroke={INK} strokeWidth={2.4 / s} />
      <line x1={4} y1={-8} x2={4} y2={8} stroke={INK} strokeWidth={5 / s} />
      {!small && <text x={-14} y={-12} fill={ACC} fontSize={13} fontWeight={700} textAnchor="middle">+</text>}
    </>);
    case "led": return g(<>
      {lit && <circle r={22} fill={color} opacity={0.28} />}
      <polygon points="-11,-12 -11,12 11,0" fill={lit ? color : burnt ? "#111" : "#1A1A1C"} stroke={burnt ? RED : color ?? INK} strokeWidth={2 / s} />
      <line x1={11} y1={-12} x2={11} y2={12} stroke={burnt ? RED : color ?? INK} strokeWidth={2.4 / s} />
      {!small && <path d="M2 -14 L10 -22 M6 -22 L10 -22 L10 -18 M10 -12 L18 -20 M14 -20 L18 -20 L18 -16" stroke={lit ? color : MUT} strokeWidth={1.6} fill="none" />}
      {burnt && !small && <path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke={RED} strokeWidth={2} />}
    </>);
    case "inter": return g(<>
      <circle cx={-18} cy={0} r={3} fill={INK} />
      <circle cx={18} cy={0} r={3} fill={INK} />
      <line x1={-18} y1={0} x2={closed ? 18 : 14} y2={closed ? 0 : -14} {...st} strokeWidth={2.4 / s} />
    </>);
    case "voltmetre": return g(<>
      <circle r={16} fill="#1A1A1C" stroke={ACC} strokeWidth={2 / s} />
      <text y={6} fill={ACC} fontSize={17} fontWeight={700} textAnchor="middle">V</text>
    </>);
  }
}

function PartSvg({ p, label, volts, sim, selected }: { p: SPart; label?: string; volts: number; sim: ReturnType<typeof simulate> | null; selected: boolean }) {
  const [x1, y1] = px(p.a), [x2, y2] = px(p.b);
  const color = selected ? ACC : INK;
  if (p.kind === "fil") {
    const hot = sim && (sim.currents[p.id] ?? 0) > 0;
    return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={selected ? ACC : hot ? INK : INK} strokeWidth={2.4} strokeLinecap="round" />;
  }
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const body = p.kind === "inter" ? 21 : p.kind === "voltmetre" ? 16 : p.kind === "pile" ? 5 : p.kind === "led" ? 11 : 22;
  const led = sim?.leds.find((l) => l.id === p.id);
  const vert = Math.abs(x2 - x1) < 1;
  const [lx, ly] = vert ? [cx + 30, cy + 4] : [cx, cy - 24];
  const sub = p.kind === "resistance" ? formatOhms(p.ohms ?? 1000) : p.kind === "pile" ? `${volts} V`
    : p.kind === "led" && led ? (led.burnt ? "grillée" : led.lit ? `${led.mA.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} mA` : "éteinte")
    : p.kind === "voltmetre" && sim ? `${Math.abs(sim.volts[p.id] ?? 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} V`
    : p.kind === "inter" ? (p.closed ? "fermé" : "ouvert") : "";
  const over = sim?.overloaded.includes(p.id);
  return (
    <g>
      <g transform={`translate(${cx} ${cy}) rotate(${ang})`}>
        <line x1={-len / 2} y1={0} x2={-body} y2={0} stroke={color} strokeWidth={2.4} />
        <line x1={body} y1={0} x2={len / 2} y2={0} stroke={color} strokeWidth={2.4} />
        {selected && <rect x={-body - 8} y={-20} width={body * 2 + 16} height={40} rx={8} fill="none" stroke={ACC} strokeDasharray="4 4" />}
        <Symbol kind={p.kind} closed={p.closed} lit={led?.lit} burnt={led?.burnt} color={p.kind === "led" ? LEDS[p.color ?? "rouge"].hex : undefined} />
        {over && <circle r={26} fill={RED} opacity={0.25} />}
      </g>
      <text x={lx} y={ly} fill={selected ? ACC : INK} fontSize={13} fontWeight={700} textAnchor={vert ? "start" : "middle"}>{label}</text>
      {sub && <text x={lx} y={ly + (vert ? 16 : -14)} fill={led?.lit ? OK : led?.burnt || over ? RED : MUT} fontSize={12} textAnchor={vert ? "start" : "middle"}>{sub}</text>}
    </g>
  );
}
