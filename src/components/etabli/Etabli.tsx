"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { LockedNote } from "../Locked";
import { access } from "@/lib/parcours";
import { Stars } from "../niveau1/ui";
import { RAILS, canPlace, holeLabel, holesOfStrip, measure, simulate, stripOf, type Board, type HoleId, type MeterMode, type Part, type Probes } from "@/engine/breadboard";
import { formatOhms } from "@/engine/e12";
import { LEDS, type LedColor } from "@/engine/leds";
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
        <p className="muted">Une table, une breadboard, une pile, des fils et un multimètre. Tout se fait sur la table : tu prends les composants dans le bac, tu câbles, tu mesures, puis tu tamponnes la fiche.</p>
      </header>
      <ul className="cards">
        {MONTAGES.map((m, i) => {
          const a = access(progress, "montage", m.id);
          if (!a.open) return (
            <li key={m.id}>
              <div className="card is-locked" aria-disabled="true">
                <span className="card-top"><span className="card-num">{m.xpPerStar ? i + 1 : "∞"}</span></span>
                <b className="card-title">{m.title}</b>
                <span className="muted small">{m.client}</span>
                <LockedNote after={a.after} />
              </div>
            </li>
          );
          return (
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
          );
        })}
      </ul>
    </section>
  );
}

const E12_TRAY = [100, 220, 330, 470, 680, 1000, 2200, 3300, 4700, 6800, 10000, 22000];

/** L'établi : tout se fait dans la scène 3D. Seul un fin bandeau d'aide se superpose. */
export function MontageView({ m }: { m: Montage }) {
  const { progress, update, award, badge, toast } = useProgress();
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<EtabliScene | null>(null);
  const [board, setBoard] = useState<Board>(() => ({ parts: m.start.map((p) => ({ ...p })), power: false, volts: 9, supply: true }));
  const [tool, setTool] = useState<string>("");
  const [pending, setPending] = useState<HoleId | null>(null);
  const [hover, setHover] = useState<HoleId | null>(null);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [probes, setProbes] = useState<Probes>({ mode: "V", red: null, black: null });
  const [fuse, setFuse] = useState(true);
  const [log, setLog] = useState<Measure[]>([]);
  const [incidents, setIncidents] = useState(0);
  const [done, setDone] = useState<number | null>(null);
  const [view, setView] = useState<"board" | "sheet">("board");
  const [msg, setMsg] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const counter = useRef(0);
  const seen = useRef(new Set<string>());

  const tray = useMemo(() => ({ resistors: m.tray.resistors === "E12" ? E12_TRAY : m.tray.resistors, leds: m.tray.leds }), [m]);

  const sim = useMemo(() => simulate(board, fuse ? probes : undefined), [board, probes, fuse]);
  const reading = useMemo(() => {
    if (!probes.red || !probes.black) return null;
    if (probes.mode === "A" && !fuse) return { value: NaN, display: "FUSE" };
    return measure(board, probes.mode, probes.red, probes.black);
  }, [board, probes, fuse]);
  const lcd = reading ? reading.display : probes.mode === "V" ? "0,00 V" : probes.mode === "A" ? (fuse ? "0,0 mA" : "FUSE") : "OL";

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
    import("./scene").then(({ EtabliScene }) => {
      if (!alive || !host.current) return;
      s = new EtabliScene(host.current, {
        hover: (h, l) => handlers.current.hover(h, l),
        clickHole: (h) => handlers.current.clickHole(h),
        clickPart: (id) => handlers.current.clickPart(id),
        action: (a) => handlers.current.action(a),
      });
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
      incident(`fuse${counter.current++}`, "Fusible du multimètre fondu : un ampèremètre se branche en série. Le fusible de rechange est posé à côté de l'appareil.");
      return;
    }
    if (reading.warning) setMsg(reading.warning);
    if (Number.isFinite(reading.value)) {
      const entry: Measure = { mode: probes.mode, red: probes.red, black: probes.black, value: reading.value, power: board.power };
      setLog((l) => (l.some((x) => x.mode === entry.mode && x.red === entry.red && x.black === entry.black && Math.abs(x.value - entry.value) < 1e-6 && x.power === entry.power) ? l : [...l.slice(-40), entry]));
      if (probes.mode === "A" && board.power && entry.value > 0.001) badge("mesureur");
    }
  }, [reading, probes, board.power, incident, badge]);

  const ctx = { board, sim, log };
  const checks = m.checks(ctx);
  const allOk = checks.length > 0 && checks.every((c) => c.ok);
  const stars = Math.max(1, 3 - incidents);

  const validate = () => {
    if (done !== null) return;
    if (!allOk) { setMsg("Tous les contrôles de la fiche ne sont pas encore verts."); setView("sheet"); return; }
    setDone(stars);
    const prev = progress.montages[m.id] ?? 0;
    update((p) => ({ ...p, montages: { ...p.montages, [m.id]: Math.max(p.montages[m.id] ?? 0, stars) } }));
    if (stars > prev) award((stars - prev) * m.xpPerStar, `montage ${m.title}`);
    badge("etabli");
    if (stars === 3) badge("parfait");
  };

  const sheet = useMemo(() => ({
    title: m.title,
    brief: m.brief,
    checks: m.xpPerStar > 0 ? checks : [{ label: "Montage libre : expérimente, rien à valider", ok: true }],
    footer: `Incidents : ${incidents} · ${incidents === 0 ? "3 étoiles possibles" : `${stars} étoile${stars > 1 ? "s" : ""} au mieux`}. Astuce : ${m.tips[0] ?? ""}`,
    canValidate: m.xpPerStar > 0 && allOk && done === null,
    done,
  }), [m, JSON.stringify(checks), incidents, stars, allOk, done]);

  useEffect(() => {
    scene.current?.update({ parts: board.parts, sim, power: board.power, red: probes.red, black: probes.black, pending, lcd, mode: probes.mode, tool, fuse, tray, sheet });
  }, [board, sim, probes, pending, lcd, tool, fuse, tray, sheet, tick]);

  useEffect(() => { scene.current?.view(view); }, [view, tick]);

  const pick = (t: string) => {
    setPending(null);
    setTool((cur) => (cur === t ? "" : t));
  };

  handlers.current = {
    hover: (h, l) => { setHover(h); setHoverLabel(l); },
    action: (a) => {
      if (a === "power") { setBoard((b) => ({ ...b, power: !b.power })); return; }
      if (a === "sheet") { setView((v) => (v === "sheet" ? "board" : "sheet")); return; }
      if (a === "validate") { validate(); return; }
      if (a === "fuse") {
        if (fuse) setMsg("Le fusible du multimètre est intact.");
        else { setFuse(true); setMsg("Fusible remplacé. Le multimètre mesure à nouveau les courants."); }
        return;
      }
      if (a.startsWith("mode:")) { setProbes((p) => ({ ...p, mode: a.slice(5) as MeterMode })); return; }
      if (a === "probes:away") { setProbes((p) => ({ ...p, red: null, black: null })); setTool(""); return; }
      if (a.startsWith("tool:")) { setView("board"); pick(a); }
    },
    clickPart: (id) => {
      if (tool === "tool:remove") {
        const part = board.parts.find((p) => p.id === id);
        setBoard((b) => ({ ...b, parts: b.parts.filter((p) => p.id !== id) }));
        if (part) setMsg(`${partName(part)} retiré${part.kind === "resistor" || part.kind === "led" ? "e" : ""}.`);
        return;
      }
      if (tool === "tool:probe") {
        const part = board.parts.find((p) => p.id === id);
        if (part) handlers.current.clickHole(part.a);
      }
    },
    clickHole: (h) => {
      if (!tool) { setMsg("Prends d'abord un outil ou un composant sur la table : bac, pince ou sondes."); return; }
      if (tool === "tool:remove") {
        const part = board.parts.find((p) => p.a === h || p.b === h);
        if (part) handlers.current.clickPart(part.id);
        return;
      }
      if (tool === "tool:probe") {
        setProbes((pr) => (!pr.red || pr.black ? { ...pr, red: h, black: null } : { ...pr, black: h }));
        return;
      }
      if (!pending) { setPending(h); return; }
      const err = canPlace(board, pending, h);
      if (err) { setMsg(err); setPending(null); return; }
      const id = `u${++counter.current}`;
      const [, kind, value] = tool.split(":");
      const part: Part = kind === "wire" ? { id, kind: "wire", a: pending, b: h, wire: value }
        : kind === "resistor" ? { id, kind: "resistor", a: pending, b: h, ohms: Number(value) }
        : { id, kind: "led", a: pending, b: h, color: value as LedColor };
      if (part.kind !== "wire" && stripOf(part.a) === stripOf(part.b)) setMsg("Attention : les deux pattes sont dans la même bande, le composant est court-circuité.");
      setBoard((b) => ({ ...b, parts: [...b.parts, part] }));
      setPending(null);
    },
  };

  const hint = pending ? `Premier point : ${holeLabel(pending)}. Clique le second.`
    : hoverLabel ?? (hover ? `${holeLabel(hover)} · relié à ${describeStrip(hover)}` : toolLine(tool, probes));

  return (
    <div className="etabli">
      <div className="etabli-stage">
        <div className="etabli-canvas" ref={host} />
        <div className="etabli-top">
          <Link href="/niveau/1/etabli" className="etabli-back" aria-label="Tous les montages">←</Link>
          <b>{m.title}</b>
          {done !== null && <span className="etabli-done"><Stars n={done} /></span>}
        </div>
        <div className="etabli-hud">
          <span>{hint}</span>
          <span className="hud-right">
            <button className="btn icon" aria-label="Zoomer" onClick={() => scene.current?.zoom(0.8)}>+</button>
            <button className="btn icon" aria-label="Dézoomer" onClick={() => scene.current?.zoom(1.25)}>−</button>
            <button className="btn icon" aria-label="Recentrer" onClick={() => { setView("board"); scene.current?.view("board"); }}>⌂</button>
          </span>
        </div>
        {msg && <div className="etabli-msg" role="status">{msg}</div>}
      </div>
    </div>
  );
}

function toolLine(tool: string, probes: Probes): string {
  const [, kind, value] = tool.split(":");
  if (!kind) return "Clique un objet sur la table : bobine de fil, résistance, LED, pince, sondes, multimètre, pile ou fiche.";
  if (kind === "wire") return "Fil en main : clique un trou, puis un autre.";
  if (kind === "resistor") return `Résistance ${formatOhms(Number(value))} en main : clique les deux trous.`;
  if (kind === "led") return `LED ${LEDS[value as LedColor].name.toLowerCase()} en main : anode (patte longue, côté +) puis cathode.`;
  if (kind === "remove") return "Pince en main : clique une pièce pour la retirer.";
  return `Sondes en main : ${probes.red ? (probes.black ? `${holeLabel(probes.red)} → ${holeLabel(probes.black)}` : "clique le point de la sonde noire") : "clique le point de la sonde rouge"}.`;
}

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
