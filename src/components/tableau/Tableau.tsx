"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { Stars } from "../niveau1/ui";
import { LockedNote } from "../Locked";
import { SCENARIOS, type TableauScenario } from "@/content/niveau-2/tableau";
import { ALL_PAIRS, DEVICES, TERMINAL_NAMES, allClosed, ancestors, device, isLive, pairKey, toggle, vatReading, type PanelState, type Terminal } from "@/engine/tableau";
import { access } from "@/lib/parcours";
import type { TableauScene } from "./scene";
import { FullscreenButton, useFullscreen } from "../etabli/fullscreen";

/** La liste des interventions sur le tableau. */
export function TableauList() {
  const { progress } = useProgress();
  const next = SCENARIOS.find((m) => !(progress.montages[m.id] > 0) && access(progress, "montage", m.id).open)?.id;
  return (
    <section className="pick">
      <header className="pick-head">
        <h2>Établi 3D · Tableau électrique</h2>
        <p className="muted">Un vrai tableau, une prise, tes EPI et tes outils. Consigne, vérifie l&apos;absence de tension, dépanne : tout se fait en cliquant dans la scène.</p>
      </header>
      <ul className="cards">
        {SCENARIOS.map((m, i) => {
          const a = access(progress, "montage", m.id);
          if (!a.open) return (
            <li key={m.id}>
              <div className="card is-locked" aria-disabled="true">
                <span className="card-top"><span className="card-num">{i + 1}</span></span>
                <b className="card-title">{m.title}</b>
                <span className="muted small">{m.client}</span>
                <LockedNote after={a.after} reason={a.reason} />
              </div>
            </li>
          );
          return (
            <li key={m.id}>
              <Link href={`/niveau/2/etabli?m=${m.id}`} className={`card${m.id === next ? " hot" : ""}`}>
                <span className="card-top">
                  <span className="card-num">{i + 1}</span>
                  {m.id === next ? <span className="tag">À faire</span> : <Stars n={progress.montages[m.id] ?? 0} />}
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

interface Vat { tested: boolean; measures: Record<string, number>; retested: boolean; probe: Terminal | null; lcd: string }
const FRESH_VAT: Vat = { tested: false, measures: {}, retested: false, probe: null, lcd: "---" };

export function TableauView({ m }: { m: TableauScenario }) {
  const { progress, update, award, badge, toast } = useProgress();
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<TableauScene | null>(null);
  const [panel, setPanel] = useState<PanelState>(() => ({
    closed: { ...allClosed(), ...Object.fromEntries((m.open ?? []).map((id) => [id, false])) },
    lock: null,
    fault: m.fault ?? null,
  }));
  const [tripped, setTripped] = useState<string | null>(m.open?.[0] ?? null);
  const [trips, setTrips] = useState(0);
  const [faultSeen, setFaultSeen] = useState(false);
  const [tool, setTool] = useState("");
  const { ref: stage, full, toggle: toggleFull } = useFullscreen<HTMLDivElement>((w) => setMsg(w));
  const [ppe, setPpe] = useState({ gants: false, ecran: false });
  const [vat, setVat] = useState<Vat>(FRESH_VAT);
  const [replaced, setReplaced] = useState(false);
  const [incidents, setIncidents] = useState(0);
  const [done, setDone] = useState<number | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [view, setView] = useState<"all" | "tableau" | "sheet">("all");
  const [tick, setTick] = useState(0);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 5000);
    return () => clearTimeout(t);
  }, [msg]);

  const handlers = useRef({ hover: (_: string | null) => {}, action: (_: string) => {} });
  useEffect(() => {
    let alive = true;
    let s: TableauScene | null = null;
    import("./scene").then(({ TableauScene }) => {
      if (!alive || !host.current) return;
      s = new TableauScene(host.current, { hover: (l) => handlers.current.hover(l), action: (a) => handlers.current.action(a) });
      scene.current = s;
      setTick((t) => t + 1);
    });
    return () => { alive = false; s?.dispose(); scene.current = null; };
  }, [m.id]);

  const incident = (key: string, text: string) => {
    if (seen.current.has(key)) { toast(text); return; }
    seen.current.add(key);
    setIncidents((n) => n + 1);
    toast(text);
  };

  const socketLive = m.socket ? isLive(panel, m.socket) : false;
  const vatProven = vat.tested && vat.retested && ALL_PAIRS.every((k) => vat.measures[k] === 0);
  const lockOk = !!m.socket && panel.lock !== null && !panel.closed[panel.lock] && ancestors(m.socket).includes(panel.lock);

  const checks = useMemo(() => {
    if (m.kind === "panne") {
      const healthy = DEVICES.filter((d) => d.kind === "dj" && d.id !== m.fault).map((d) => d.id);
      return [
        { label: "Départ en défaut trouvé (il fait sauter le différentiel)", ok: faultSeen },
        { label: "Départ en défaut ouvert et cadenassé", ok: !!m.fault && panel.lock === m.fault && !panel.closed[m.fault] },
        { label: "Différentiel réarmé", ok: DEVICES.filter((d) => d.kind !== "dj").every((d) => panel.closed[d.id]) },
        { label: "Tous les autres départs remis en service", ok: healthy.every((id) => isLive(panel, id)) },
      ];
    }
    const measured = ALL_PAIRS.filter((k) => k in vat.measures).length;
    return [
      { label: "EPI portés pour la VAT (gants et écran)", ok: ppe.gants && ppe.ecran },
      { label: "Départ de la prise séparé", ok: !socketLive },
      { label: "Séparation condamnée par cadenas", ok: lockOk },
      { label: "VAT testé sur la source avant les mesures", ok: vat.tested },
      { label: `Absence de tension : Ph-N, Ph-PE, N-PE (${measured}/3)`, ok: ALL_PAIRS.every((k) => vat.measures[k] === 0) },
      { label: "VAT retesté après les mesures", ok: vat.retested },
      { label: "Prise remplacée", ok: replaced },
    ];
  }, [m, faultSeen, panel, vat, ppe, socketLive, lockOk, replaced]);
  const allOk = checks.every((c) => c.ok);
  const stars = Math.max(1, 3 - incidents);

  const validate = () => {
    if (done !== null) return;
    if (!allOk) { setMsg("Tous les contrôles de la fiche ne sont pas encore verts."); setView("sheet"); return; }
    setDone(stars);
    const prev = progress.montages[m.id] ?? 0;
    update((p) => ({ ...p, montages: { ...p.montages, [m.id]: Math.max(p.montages[m.id] ?? 0, stars) } }));
    if (stars > prev) award((stars - prev) * m.xpPerStar, `intervention ${m.title}`);
    badge(m.kind === "panne" ? "depanneur" : "consigne");
    if (stars === 3) badge("parfait");
  };

  const labels = useMemo(() => Object.fromEntries(DEVICES.map((d) => [d.id, m.labels?.[d.id] ?? d.label])), [m]);
  const sheet = useMemo(() => ({
    title: m.title,
    brief: m.brief,
    checks,
    footer: `Incidents : ${incidents} · ${incidents === 0 ? "3 étoiles possibles" : `${stars} étoile${stars > 1 ? "s" : ""} au mieux`}. ${m.tips[0]}`,
    canValidate: allOk && done === null,
    done,
  }), [m, checks, incidents, stars, allOk, done]);

  useEffect(() => {
    scene.current?.update({
      closed: panel.closed, lock: panel.lock, labels, tripped, tool, ppe, probe: vat.probe, vatLcd: vat.lcd,
      socket: m.socket !== null, place: m.place ?? "", replaced, sheet,
    });
  }, [panel, labels, tripped, tool, ppe, vat, m.socket, replaced, sheet, tick]);
  useEffect(() => { scene.current?.view(view); }, [view, tick]);

  /** Toute manœuvre du tableau rend caduque la VAT déjà faite. */
  const manoeuvre = (id: string) => {
    const r = toggle(panel, id);
    if (!r.ok) { setMsg(r.why); return; }
    setPanel(r.s);
    setVat((v) => ({ ...FRESH_VAT, lcd: v.lcd }));
    setTripped(r.tripped);
    const d = device(id);
    if (r.tripped) {
      setTrips((n) => n + 1);
      if (!r.s.closed[id] && d.kind === "id") setMsg(`Clac ! ${device(r.tripped).label} redéclenche aussitôt : un départ en aval est en défaut.`);
      else {
        setMsg(`Clac ! En refermant « ${labels[id]} », ${device(r.tripped).label.toLowerCase()} a déclenché : ce départ est en défaut.`);
        if (id === m.fault) setFaultSeen(true);
      }
      if (trips + 1 > 3) incident(`trips${trips}`, "Réarmer en boucle use le différentiel et ne trouve rien : isole les départs un par un.");
    } else setMsg(`${d.kind === "dj" ? `« ${labels[id]} »` : d.label} ${r.s.closed[id] ? "fermé" : "ouvert"}.`);
  };

  const measure = (t: Terminal) => {
    if (!vat.probe) { setVat((v) => ({ ...v, probe: t })); setMsg(`Première pointe sur la borne de ${TERMINAL_NAMES[t]}. Clique la seconde borne.`); return; }
    if (vat.probe === t) { setVat((v) => ({ ...v, probe: null })); return; }
    const a = vat.probe;
    if (!ppe.gants || !ppe.ecran) incident("ppe", "VAT sans gants isolants ni écran facial : en cas d'arc ou de tension, tu es exposé.");
    const v = vatReading(socketLive, a, t);
    const key = pairKey(a, t);
    // Une mesure faite avec un VAT non testé ne compte pas.
    setVat((s) => ({ ...s, probe: null, lcd: v ? "230 V" : "0 V", measures: s.tested ? { ...s.measures, [key]: v } : s.measures, retested: false }));
    if (!vat.tested) setMsg(`${key.replace("L", "Ph")} : ${v} V. Mais le VAT n'a pas été testé avant : cette mesure ne prouve rien.`);
    else if (v) {
      setMsg(`${key.replace("L", "Ph")} : 230 V ! Tension présente : ne touche à rien, cherche le bon départ.`);
      if (m.id === "etiquette") badge("vat");
    } else setMsg(`${key.replace("L", "Ph")} : 0 V.`);
  };

  handlers.current = {
    hover: setHover,
    action: (a) => {
      if (a === "view:tableau") { setView((v) => (v === "tableau" ? "all" : "tableau")); return; }
      if (a === "sheet") { setView((v) => (v === "sheet" ? "all" : "sheet")); return; }
      if (a === "validate") { validate(); return; }
      if (a === "ppe:gants" || a === "ppe:ecran") {
        setPpe((p) => ({ ...p, [a.slice(4)]: true }));
        setMsg(a === "ppe:gants" ? "Gants isolants enfilés (vérifiés par gonflage)." : "Écran facial en place.");
        return;
      }
      if (a.startsWith("tool:")) { setTool((t) => (t === a ? "" : a)); setVat((v) => ({ ...v, probe: null })); return; }
      if (a === "testsrc") {
        if (tool !== "tool:vat") { setMsg("Prends d'abord le VAT sur le plan de travail."); return; }
        const measured = ALL_PAIRS.every((k) => k in vat.measures);
        setVat((v) => (!v.tested ? { ...v, tested: true, lcd: "230 V" } : measured ? { ...v, retested: true, lcd: "230 V" } : { ...v, lcd: "230 V" }));
        setMsg(measured && vat.tested ? "Source de test : 230 V. Le VAT fonctionnait encore après tes mesures : elles sont prouvées." : "Source de test : 230 V. Le VAT fonctionne : tu peux mesurer.");
        return;
      }
      if (a.startsWith("term:")) {
        const t = a.slice(5) as Terminal;
        if (tool === "tool:vat") { measure(t); return; }
        if (tool === "tool:screw") { handlers.current.action("socket"); return; }
        setMsg("Pour mesurer, prends le VAT ; pour démonter, le tournevis.");
        return;
      }
      if (a === "socket") {
        if (tool !== "tool:screw") { setMsg(tool === "tool:vat" ? "Avec le VAT, clique les bornes une à une." : "Prends le tournevis isolé pour remplacer la prise."); return; }
        if (socketLive) { incident(`shock${Date.now()}`, "Électrisation ! La prise était sous tension. Sans VAT, tu ne pouvais pas le savoir."); return; }
        if (!vatProven || !lockOk) {
          incident("novat", !lockOk ? "Tu interviens sans avoir condamné la séparation : quelqu'un pourrait remettre sous tension." : "Tu interviens sans VAT complète : rien ne prouvait l'absence de tension.");
        }
        setReplaced(true);
        setTool("");
        setMsg("Prise remplacée. Il reste à valider la fiche de contrôle.");
        return;
      }
      if (a.startsWith("dev:")) {
        const id = a.slice(4);
        if (tool === "tool:lock") {
          if (panel.lock === id) { setPanel((p) => ({ ...p, lock: null })); setTool(""); setMsg("Cadenas retiré."); return; }
          if (panel.closed[id]) { setMsg("On ne condamne qu'un appareil ouvert : ouvre-le d'abord."); return; }
          setPanel((p) => ({ ...p, lock: id }));
          setTool("");
          setMsg(`Cadenas et pancarte posés sur « ${device(id).kind === "dj" ? labels[id] : device(id).label} ».`);
          return;
        }
        if (tool === "tool:vat" || tool === "tool:screw") setTool("");
        manoeuvre(id);
      }
    },
  };

  const toolLine = tool === "tool:vat" ? (vat.probe ? `VAT : clique la seconde borne.` : "VAT en main : teste-le sur la source, puis clique deux bornes de la prise.")
    : tool === "tool:lock" ? "Cadenas en main : clique l'appareil ouvert à condamner."
    : tool === "tool:screw" ? "Tournevis en main : clique la prise pour la remplacer."
    : "Clique un objet : appareils du tableau, EPI, VAT, cadenas, tournevis, source de test ou fiche.";
  const ppeLine = m.kind === "consignation" ? ` · EPI : ${ppe.gants ? "gants ✓" : "gants ✗"} ${ppe.ecran ? "écran ✓" : "écran ✗"}` : "";

  return (
    <div className="etabli">
      <div className={`etabli-stage${full ? " full" : ""}`} ref={stage}>
        <div className="etabli-canvas" ref={host} />
        <div className="etabli-top">
          <Link href="/niveau/2/etabli" className="etabli-back" aria-label="Toutes les interventions">←</Link>
          <b>{m.title}</b>
          {done !== null && <span className="etabli-done"><Stars n={done} /></span>}
        </div>
        {tool ? (
          <div className="inhand" role="status">
            <span className="inhand-k">En main</span>
            <span className="sw ico">{tool === "tool:vat" ? "⚡" : tool === "tool:lock" ? "🔒" : "🪛"}</span>
            <b>{tool === "tool:vat" ? "VAT" : tool === "tool:lock" ? "Cadenas" : tool === "tool:screw" ? "Tournevis isolé" : tool.slice(5)}</b>
            <button className="btn small" onClick={() => setTool("")} title="Poser l'outil">Poser</button>
          </div>
        ) : <div className="inhand empty">Mains libres · prends un objet sur le plan de travail</div>}
        <div className="etabli-hud">
          <span>{hover ?? `${toolLine}${ppeLine}`}</span>
          <span className="hud-right">
            <button className="btn icon" aria-label="Zoomer" onClick={() => scene.current?.zoom(0.8)}>+</button>
            <button className="btn icon" aria-label="Dézoomer" onClick={() => scene.current?.zoom(1.25)}>−</button>
            <button className="btn icon" aria-label="Recentrer" onClick={() => { setView("all"); scene.current?.view("all"); }}>⌂</button>
            <FullscreenButton full={full} toggle={toggleFull} />
          </span>
        </div>
        {msg && <div className="etabli-msg" role="status">{msg}</div>}
      </div>
    </div>
  );
}
