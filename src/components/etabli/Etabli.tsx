"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { Stars } from "../niveau1/ui";
import { RAILS, canPlace, holeLabel, holesOfStrip, measure, simulate, stripOf, type Board, type HoleId, type MeterMode, type Part, type Probes } from "@/engine/breadboard";
import { E12, formatOhms } from "@/engine/e12";
import { LEDS, type LedColor } from "@/engine/leds";
import { FERRULE_MM, SECTIONS, TOOLS, gradeCrimp, type CrimpJob, type CrimpTool, type Section } from "@/engine/sertissage";
import { MONTAGES, type Measure, type Montage } from "@/content/niveau-1/montages";
import type { EtabliScene } from "./scene";

/** La liste des montages de l'établi. */
export function MontageList() {
  const { progress } = useProgress();
  const next = MONTAGES.find((m) => m.xpPerStar > 0 && !(progress.montages[m.id] > 0))?.id;
  return (
    <section className="pick">
      <header className="pick-head">
        <h2>Établi 3D</h2>
        <p className="muted">Une table, une breadboard, une pile, des fils et un multimètre. Tu câbles, tu sertis, tu contrôles, puis tu mets sous tension.</p>
      </header>
      <ul className="cards">
        {MONTAGES.map((m, i) => (
          <li key={m.id}>
            <Link href={`/niveau/1/etabli?m=${m.id}`} className={`card${m.id === next ? " hot" : ""}`}>
              <span className="card-top">
                <span className="card-num">{m.xpPerStar ? i + 1 : "∞"}</span>
                {m.id === next ? <span className="tag">À faire</span> : m.xpPerStar ? <Stars n={progress.montages[m.id] ?? 0} /> : <span className="tag ghost">Libre</span>}
              </span>
              <b className="card-title">{m.title}</b>
              <span className="muted small">{m.client}</span>
              <span className="card-meta">{m.brief}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

type Tool = "wire" | "resistor" | "led" | "probe" | "remove";
const WIRE_COLORS: [string, string][] = [["#d33", "Rouge"], ["#222", "Noir"], ["#2a5bd8", "Bleu"], ["#3f8a3f", "Vert"], ["#e8a317", "Jaune"]];
const MODES: [MeterMode, string][] = [["V", "V⎓"], ["A", "mA"], ["ohm", "Ω"], ["beep", "Continuité"]];

export function MontageView({ m }: { m: Montage }) {
  const { progress, update, award, badge, toast } = useProgress();
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<EtabliScene | null>(null);
  const [board, setBoard] = useState<Board>(() => ({ parts: m.start.map((p) => ({ ...p })), power: false, volts: 9, supply: !m.crimp }));
  const [tool, setTool] = useState<Tool>(m.crimp ? "probe" : "wire");
  const [wireColor, setWireColor] = useState(WIRE_COLORS[0][0]);
  const [ohms, setOhms] = useState(m.tray.resistors === "E12" ? 1000 : m.tray.resistors[0] ?? 1000);
  const [ledColor, setLedColor] = useState<LedColor>(m.tray.leds[0] ?? "rouge");
  const [pending, setPending] = useState<HoleId | null>(null);
  const [hover, setHover] = useState<HoleId | null>(null);
  const [probes, setProbes] = useState<Probes>({ mode: "V", red: null, black: null });
  const [fuse, setFuse] = useState(true);
  const [log, setLog] = useState<Measure[]>([]);
  const [incidents, setIncidents] = useState(0);
  const [crimped, setCrimped] = useState(0);
  const [done, setDone] = useState<number | null>(null);
  const [view, setView] = useState<"board" | "crimp">(m.crimp ? "crimp" : "board");
  const [job, setJob] = useState<CrimpJob>({ wire: 0.5, notch: null, stripMm: null, twisted: false, ferrule: null, tool: null });
  const [stripPick, setStripPick] = useState(8);
  const [msg, setMsg] = useState<string | null>(null);
  const counter = useRef(0);
  const seen = useRef(new Set<string>());

  const sim = useMemo(() => simulate(board, fuse ? probes : undefined), [board, probes, fuse]);
  const reading = useMemo(() => {
    if (!probes.red || !probes.black) return null;
    if (probes.mode === "A" && !fuse) return { value: NaN, display: "FUSE" };
    return measure(board, probes.mode, probes.red, probes.black);
  }, [board, probes, fuse]);
  const lcd = reading ? reading.display : probes.mode === "V" ? "0,00 V" : probes.mode === "A" ? (fuse ? "0,0 mA" : "FUSE") : "OL";

  // Scène 3D, chargée côté navigateur uniquement.
  const handlers = useRef({ hover: (_: HoleId | null) => {}, clickHole: (_: HoleId) => {}, clickPart: (_: string) => {}, togglePower: () => {} });
  useEffect(() => {
    let alive = true;
    let s: EtabliScene | null = null;
    import("./scene").then(({ EtabliScene }) => {
      if (!alive || !host.current) return;
      s = new EtabliScene(host.current, {
        hover: (h) => handlers.current.hover(h),
        clickHole: (h) => handlers.current.clickHole(h),
        clickPart: (id) => handlers.current.clickPart(id),
        togglePower: () => handlers.current.togglePower(),
      });
      scene.current = s;
      s.view(m.crimp ? "crimp" : "board");
      setTick((t) => t + 1);
    });
    return () => { alive = false; s?.dispose(); scene.current = null; };
  }, [m.crimp]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const s = scene.current;
    if (!s) return;
    s.setMode(probes.mode);
    s.update({
      parts: board.parts, sim, power: board.power, supply: board.supply, red: probes.red, black: probes.black, pending, lcd,
      crimp: { stripMm: job.stripMm, twisted: job.twisted, ferrule: job.ferrule !== null, crimped: job.tool !== null, leads: crimped },
    });
  }, [board, sim, probes, pending, lcd, job, crimped, tick]);

  useEffect(() => { scene.current?.view(view); }, [view]);

  const incident = useCallback((key: string, text: string) => {
    if (seen.current.has(key)) return;
    seen.current.add(key);
    setIncidents((n) => n + 1);
    toast(text);
  }, [toast]);

  // Conséquences physiques : LED grillée, résistance qui chauffe, court-circuit.
  useEffect(() => {
    if (sim.short) {
      incident(`short${counter.current}`, "Court-circuit : la pile débite plus de 1 A. Alimentation coupée.");
      setBoard((b) => ({ ...b, power: false }));
      return;
    }
    const burnt = board.parts.filter((p) => p.kind === "led" && !p.dead && sim.parts[p.id]?.burnt);
    if (burnt.length) {
      for (const p of burnt) incident(`burn${p.id}`, `La LED a grillé : ${Math.round(sim.parts[p.id].current * 1000)} mA pour 30 mA maximum.`);
      badge("grille");
      setBoard((b) => ({ ...b, parts: b.parts.map((p) => (burnt.some((x) => x.id === p.id) ? { ...p, dead: true } : p)) }));
    }
    for (const p of board.parts) if (sim.parts[p.id]?.overloaded) incident(`hot${p.id}`, `La résistance ${formatOhms(p.ohms ?? 0)} chauffe : ${Math.round(sim.parts[p.id].power * 1000)} mW pour 250 mW.`);
    if (Object.values(sim.parts).some((p) => p.lit)) badge("lumiere");
  }, [sim, board.parts, incident, badge]);

  // Fusible du multimètre, et journal des mesures (pour les contrôles).
  useEffect(() => {
    if (!reading || !probes.red || !probes.black) return;
    if ("fuseBlown" in reading && reading.fuseBlown) {
      setFuse(false);
      incident(`fuse${counter.current++}`, "Fusible du multimètre fondu : un ampèremètre se branche en série.");
      return;
    }
    if (Number.isFinite(reading.value)) {
      const entry: Measure = { mode: probes.mode, red: probes.red, black: probes.black, value: reading.value, power: board.power && board.supply };
      setLog((l) => (l.some((x) => x.mode === entry.mode && x.red === entry.red && x.black === entry.black && Math.abs(x.value - entry.value) < 1e-6 && x.power === entry.power) ? l : [...l.slice(-40), entry]));
    }
  }, [reading, probes, board.power, board.supply, incident]);

  const ctx = { board, sim, log, crimped };
  const checks = m.checks(ctx);
  const allOk = checks.length > 0 && checks.every((c) => c.ok);
  const stars = Math.max(1, 3 - incidents);

  const validate = () => {
    if (!allOk || done !== null) return;
    setDone(stars);
    const prev = progress.montages[m.id] ?? 0;
    update((p) => ({ ...p, montages: { ...p.montages, [m.id]: Math.max(p.montages[m.id] ?? 0, stars) } }));
    if (stars > prev) award((stars - prev) * m.xpPerStar, `montage ${m.title}`);
    badge("etabli");
    if (m.crimp) badge("sertisseur");
    if (stars === 3) badge("parfait");
  };

  handlers.current = {
    hover: setHover,
    togglePower: () => setBoard((b) => {
      if (!b.supply) { setMsg("La pile n'est pas encore raccordée au bornier."); return b; }
      return { ...b, power: !b.power };
    }),
    clickPart: (id) => {
      if (tool === "remove") {
        const part = board.parts.find((p) => p.id === id);
        setBoard((b) => ({ ...b, parts: b.parts.filter((p) => p.id !== id) }));
        if (part) setMsg(`${partName(part)} retiré${part.kind === "resistor" ? "e" : ""}.`);
      }
    },
    clickHole: (h) => {
      setMsg(null);
      if (!board.supply && tool !== "probe") { setMsg("Commence par raccorder la pile."); return; }
      if (tool === "remove") {
        const part = board.parts.find((p) => p.a === h || p.b === h);
        if (part) setBoard((b) => ({ ...b, parts: b.parts.filter((p) => p.id !== part.id) }));
        return;
      }
      if (tool === "probe") {
        setProbes((pr) => (!pr.red || pr.black ? { ...pr, red: h, black: null } : { ...pr, black: h }));
        return;
      }
      if (!pending) { setPending(h); return; }
      const err = canPlace(board, pending, h);
      if (err) { setMsg(err); setPending(null); return; }
      const id = `u${++counter.current}`;
      const part: Part = tool === "wire" ? { id, kind: "wire", a: pending, b: h, wire: wireColor }
        : tool === "resistor" ? { id, kind: "resistor", a: pending, b: h, ohms }
        : { id, kind: "led", a: pending, b: h, color: ledColor };
      if (part.kind !== "wire" && stripOf(part.a) === stripOf(part.b)) setMsg("Attention : les deux pattes sont dans la même bande, le composant est court-circuité.");
      setBoard((b) => ({ ...b, parts: [...b.parts, part] }));
      setPending(null);
    },
  };

  // Sertissage : une étape après l'autre, pour chacun des deux fils.
  const crimpResult = gradeCrimp(job);
  const nextLead = () => {
    const n = crimped + 1;
    setCrimped(n);
    setJob({ wire: 0.5, notch: null, stripMm: null, twisted: false, ferrule: null, tool: null });
    if (n >= 2) {
      setBoard((b) => ({ ...b, supply: true }));
      setView("board");
      setTool("probe");
      toast("Fils sertis et serrés dans le bornier. Contrôle maintenant la tension des rails.");
    }
  };
  const pull = () => {
    if (crimpResult.ok) { toast("Test de traction réussi : l'embout ne bouge pas."); nextLead(); return; }
    incident(`crimp${crimped}-${Date.now()}`, `Test de traction raté : ${crimpResult.issues[0]}`);
    setJob({ wire: 0.5, notch: null, stripMm: null, twisted: false, ferrule: null, tool: null });
  };

  const hoverInfo = hover ? `${holeLabel(hover)} · relié à ${describeStrip(hover)}` : "Survole un trou pour voir à quoi il est relié.";
  const lit = board.parts.filter((p) => sim.parts[p.id]?.lit).length;

  return (
    <div className="etabli">
      <div className="etabli-stage">
        <div className="etabli-canvas" ref={host} />
        <div className="etabli-hud">
          <span>{pending ? `Premier point : ${holeLabel(pending)}. Clique le second.` : hoverInfo}</span>
          <span className="hud-right">
            <button className="btn icon" aria-label="Zoomer" onClick={() => scene.current?.zoom(0.8)}>+</button>
            <button className="btn icon" aria-label="Dézoomer" onClick={() => scene.current?.zoom(1.25)}>−</button>
            <button className="btn" onClick={() => { scene.current?.view(view); }}>Recentrer</button>
            <button className="btn" onClick={() => setView(view === "board" ? "crimp" : "board")}>{view === "board" ? "Vue sertissage" : "Vue breadboard"}</button>
          </span>
        </div>
        {msg && <div className="etabli-msg" role="status">{msg}</div>}
      </div>

      <aside className="etabli-panel">
        <Link href="/niveau/1/etabli" className="back">← Tous les montages</Link>
        <h2>{m.title}</h2>
        <p className="muted small">{m.client}</p>
        <p>{m.brief}</p>
        <details className="tips">
          <summary>Conseils de méthode</summary>
          <ul>{m.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </details>

        {!board.supply && m.crimp ? (
          <section className="tool-block">
            <h3>Sertissage · fil {crimped === 0 ? "rouge" : "noir"} ({crimped + 1}/2)</h3>
            <p className="muted small">Fil souple de {job.wire.toLocaleString("fr-FR")} mm². Embouts de {FERRULE_MM} mm.</p>
            <span className="lab">1. Encoche de la pince à dénuder</span>
            <div className="seg">{SECTIONS.map((s) => <button key={s} aria-pressed={job.notch === s} disabled={job.stripMm !== null} onClick={() => setJob({ ...job, notch: s })}>{s.toLocaleString("fr-FR")} mm²</button>)}</div>
            <label className="lab" htmlFor="strip">2. Longueur à dénuder : {stripPick} mm</label>
            <div className="rrow">
              <input id="strip" type="range" min={4} max={14} step={1} value={stripPick} disabled={job.stripMm !== null} onChange={(e) => setStripPick(+e.target.value)} />
              <button className="btn" disabled={job.notch === null || job.stripMm !== null} onClick={() => setJob({ ...job, stripMm: stripPick })}>Dénuder</button>
            </div>
            <span className="lab">3. Préparer les brins</span>
            <button className="btn" aria-pressed={job.twisted} disabled={job.stripMm === null || job.twisted} onClick={() => setJob({ ...job, twisted: true })}>Torsader les brins</button>
            <span className="lab">4. Embout</span>
            <div className="seg">{SECTIONS.map((s) => <button key={s} aria-pressed={job.ferrule === s} disabled={job.stripMm === null || job.tool !== null} onClick={() => setJob({ ...job, ferrule: s })}>{s.toLocaleString("fr-FR")} mm²</button>)}</div>
            <span className="lab">5. Sertir avec</span>
            <div className="seg col">{(Object.keys(TOOLS) as CrimpTool[]).map((t) => <button key={t} aria-pressed={job.tool === t} disabled={job.ferrule === null || job.tool !== null} onClick={() => setJob({ ...job, tool: t })}>{TOOLS[t]}</button>)}</div>
            <button className="btn pri big" disabled={job.tool === null} onClick={pull}>6. Test de traction</button>
          </section>
        ) : (
          <section className="tool-block">
            <h3>Outils</h3>
            <div className="seg">
              {([["wire", "Fil"], ["resistor", "Résistance"], ["led", "LED"], ["probe", "Sondes"], ["remove", "Retirer"]] as [Tool, string][])
                .filter(([t]) => t === "probe" || t === "remove" || t === "wire" || (t === "resistor" ? m.tray.resistors.length !== 0 : m.tray.leds.length !== 0))
                .map(([t, n]) => <button key={t} aria-pressed={tool === t} onClick={() => { setTool(t); setPending(null); }}>{n}</button>)}
            </div>
            {tool === "wire" && <div className="seg sw">{WIRE_COLORS.map(([c, n]) => <button key={c} aria-pressed={wireColor === c} onClick={() => setWireColor(c)}><i style={{ background: c }} />{n}</button>)}</div>}
            {tool === "resistor" && (m.tray.resistors === "E12" ? (
              <div className="rrow">
                <input type="range" aria-label="Valeur" min={0} max={E12.length - 1} value={E12.indexOf(ohms)} onChange={(e) => setOhms(E12[+e.target.value])} />
                <span className="rval">{formatOhms(ohms)}</span>
              </div>
            ) : <div className="seg">{m.tray.resistors.map((r) => <button key={r} aria-pressed={ohms === r} onClick={() => setOhms(r)}>{formatOhms(r)}</button>)}</div>)}
            {tool === "led" && <div className="seg">{m.tray.leds.map((c) => <button key={c} aria-pressed={ledColor === c} onClick={() => setLedColor(c)}>{LEDS[c].name}</button>)}</div>}
            <p className="muted small">{TOOL_HELP[tool]}</p>
          </section>
        )}

        <section className="tool-block">
          <h3>Multimètre</h3>
          <div className="lcd" aria-live="polite">{lcd}</div>
          <div className="seg">{MODES.map(([k, n]) => <button key={k} aria-pressed={probes.mode === k} onClick={() => setProbes((p) => ({ ...p, mode: k }))}>{n}</button>)}</div>
          <p className="small">Rouge : {probes.red ? holeLabel(probes.red) : "—"} · Noire : {probes.black ? holeLabel(probes.black) : "—"}</p>
          {reading?.warning && <p className="st bad small">{reading.warning}</p>}
          {reading && "beep" in reading && reading.beep && <p className="st ok small">Bip : continuité.</p>}
          <div className="seg">
            <button className="btn" onClick={() => setProbes((p) => ({ ...p, red: null, black: null }))}>Ranger les sondes</button>
            {!fuse && <button className="btn" onClick={() => setFuse(true)}>Changer le fusible</button>}
          </div>
        </section>

        <section className="tool-block">
          <h3>Alimentation</h3>
          <button className={`btn big ${board.power ? "" : "pri"}`} onClick={handlers.current.togglePower}>{board.power ? "Couper la pile" : "Mettre sous tension"}</button>
          <p className="small muted">{board.supply ? `${board.power ? "Sous tension" : "Hors tension"} · pile ${board.volts} V${board.power ? ` · ${Math.round(sim.sourceCurrent * 1000)} mA débités · ${lit} LED allumée${lit > 1 ? "s" : ""}` : ""}` : "Pile non raccordée."}</p>
        </section>

        {m.xpPerStar > 0 && (
          <section className="tool-block">
            <h3>Contrôles</h3>
            <ul className="checks">{checks.map((c) => <li key={c.label} className={c.ok ? "ok" : ""}>{c.ok ? "✓" : "○"} {c.label}</li>)}</ul>
            <p className="small muted">Incidents : {incidents} · {incidents === 0 ? "3 étoiles possibles" : `${stars} étoile${stars > 1 ? "s" : ""} au mieux`}</p>
            {done === null ? (
              <button className="btn pri big" disabled={!allOk} onClick={validate}>Valider le montage</button>
            ) : (
              <div className="st ok"><Stars n={done} /> Montage validé.</div>
            )}
          </section>
        )}
      </aside>
    </div>
  );
}

const TOOL_HELP: Record<Tool, string> = {
  wire: "Clique un trou, puis un autre : le fil les relie.",
  resistor: "Clique les deux trous où planter les pattes.",
  led: "Clique d'abord le trou de l'anode (patte longue, côté +), puis celui de la cathode.",
  probe: "Premier clic : sonde rouge. Second clic : sonde noire.",
  remove: "Clique une pièce ou un trou occupé pour retirer la pièce.",
};

function partName(p: Part) {
  if (p.kind === "wire") return "Fil";
  if (p.kind === "resistor") return `Résistance ${formatOhms(p.ohms ?? 0)}`;
  return `LED ${LEDS[p.color ?? "rouge"].name.toLowerCase()}`;
}

function describeStrip(h: HoleId) {
  const s = stripOf(h);
  if ((RAILS as readonly string[]).includes(s)) return `tout le rail ${s.replace("-", "−")}`;
  const hs = holesOfStrip(s);
  return `${hs[0]} à ${hs.at(-1)}`;
}
