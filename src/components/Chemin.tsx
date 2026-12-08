"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "./ProgressProvider";
import { Lock } from "./Locked";
import { nextStep, stepOf } from "@/lib/nextStep";
import { PARCOURS, currentIndex, lockReason, pathSections, pathState, type NodeKind, type NodeStatus, type PathNode } from "@/lib/parcours";
import { DIFFICULTES } from "@/engine/conceptions";
import { bossOf, bossRecord } from "@/lib/boss";

const KIND: Record<NodeKind, [string, string]> = {
  cours: ["📖", "Cours"], mission: ["✎", "Schéma"], defi: ["⚡", "Défi"], montage: ["3D", "Établi 3D"], certif: ["★", "Certification"],
};

/** Géométrie du chemin, en pixels d'un repère de 360 de large. */
const W = 400;
const ROW_H = 118;
const TOP = 56;
const SWAY = [0, 60, 0, -60];
const GAP = 112;
/** Une ligne de trois étapes reste centrée, sinon le chemin serpente. */
const rowX = (r: number, n = 1) => (n >= 3 ? W / 2 : W / 2 + SWAY[r % 4]);

type St = { status: NodeStatus; ratio: number };

/**
 * Le fil rouge façon chemin : un chapitre après l'autre, des hexagones qui serpentent,
 * reliés par une route verte là où c'est fait, et un trophée au bout de chaque chapitre.
 */
export function Chemin({ level }: { level: number }) {
  const { progress } = useProgress();
  const sections = useMemo(() => pathSections(level), [level]);
  const states = useMemo(() => new Map(pathState(progress).map((s) => [s.node.id, { status: s.status, ratio: s.ratio } as St])), [progress]);
  const step = nextStep(progress);
  const ci = currentIndex(progress);
  const nextId = ci < PARCOURS.length ? PARCOURS[ci].id : undefined;
  const [sel, setSel] = useState<string | null>(null);
  const [banner, setBanner] = useState(0);
  const [arrow, setArrow] = useState<"down" | "up" | null>(null);
  const secRefs = useRef<(HTMLElement | null)[]>([]);

  // Le bandeau suit le chapitre affiché ; la flèche ramène à l'étape en cours.
  useEffect(() => {
    const onScroll = () => {
      let k = 0;
      secRefs.current.forEach((el, i) => { if (el && el.getBoundingClientRect().top < 160) k = i; });
      setBanner(k);
      const cur = nextId ? document.getElementById(`hex-${nextId}`) : null;
      if (!cur) { setArrow(null); return; }
      const r = cur.getBoundingClientRect();
      setArrow(r.top > window.innerHeight - 40 ? "down" : r.bottom < 40 ? "up" : null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [nextId, sections]);

  useEffect(() => {
    if (!sel) return;
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest(".hex-wrap, .hex-pop")) setSel(null); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [sel]);

  const goNext = () => nextId && document.getElementById(`hex-${nextId}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  const cur = sections[banner];

  return (
    <div className="chemin">
      {cur && (
        <div className="chemin-banner">
          <div>
            <small>Niveau {level} · Chapitre {cur.chapter}</small>
            <b>{cur.title}</b>
          </div>
          <Link className="btn pri" href={step.href}>{step.cta}</Link>
        </div>
      )}
      {sections.map((sec, si) => {
        const rows = sec.rows;
        const height = TOP + rows.length * ROW_H + 120;
        const nodes = rows.flatMap((r) => r);
        const required = nodes.filter((n) => !n.optional);
        const allDone = required.every((n) => states.get(n.id)?.status === "done");
        const rowDone = rows.map((r) => r.filter((n) => !n.optional).every((n) => states.get(n.id)?.status === "done"));
        const rx = (r: number) => rowX(r, rows[r].length);
        const pos = (r: number, i: number, n: number) => ({ x: rx(r) + (i - (n - 1) / 2) * GAP, y: TOP + r * ROW_H });
        const trophyY = TOP + rows.length * ROW_H + 20;
        return (
          <section key={sec.chapter} className="chemin-sec" ref={(el) => { secRefs.current[si] = el; }}>
            <h3 className="chemin-div"><span>Chapitre {sec.chapter} · {sec.title}</span></h3>
            <div className="chemin-map" style={{ height }}>
              <svg className="chemin-road" viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="xMidYMin meet" aria-hidden>
                {rows.map((r, ri) => {
                  // Barre de la ligne (quand plusieurs étapes s'ouvrent ensemble).
                  const a = pos(ri, 0, r.length);
                  const b = pos(ri, r.length - 1, r.length);
                  const bar = r.length > 1 ? <line key={`b${ri}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={rowDone[ri] ? "on" : ""} /> : null;
                  if (ri === rows.length - 1) return bar;
                  const y1 = TOP + ri * ROW_H, y2 = y1 + ROW_H;
                  const x1 = rx(ri), x2 = rx(ri + 1);
                  return [bar, <path key={`p${ri}`} d={`M${x1},${y1} C${x1},${y1 + ROW_H * 0.55} ${x2},${y2 - ROW_H * 0.55} ${x2},${y2}`} className={rowDone[ri] ? "on" : ""} />];
                })}
                <path d={`M${rx(rows.length - 1)},${TOP + (rows.length - 1) * ROW_H} C${rx(rows.length - 1)},${trophyY - 40} ${W / 2},${trophyY - 50} ${W / 2},${trophyY}`} className={`dots${allDone ? " on" : ""}`} />
              </svg>
              {rows.map((r, ri) => r.map((n, i) => {
                const p = pos(ri, i, r.length);
                const st = states.get(n.id) ?? { status: "locked" as NodeStatus, ratio: 0 };
                return <Hex key={n.id} node={n} st={st} x={p.x} y={p.y} next={n.id === nextId} open={sel === n.id} toggle={() => setSel((s) => (s === n.id ? null : n.id))}
                  href={st.status === "current" && n.id === nextId ? step.href : stepOf(progress, n).href} reason={st.status === "locked" ? lockReason(progress, n) : ""} sandbox={!!progress.sandbox} />;
              }))}
              {(() => {
                const boss = bossOf(level, sec.chapter);
                const beaten = !!bossRecord(progress, level, sec.chapter);
                const open = allDone || !!progress.sandbox;
                const cls = `hex-wrap trophy${beaten ? " done" : open ? " open" : ""}`;
                const title = beaten ? "Boss vaincu : rejouer pour le record" : open ? "Le boss du chapitre t'attend" : `${required.filter((n) => states.get(n.id)?.status === "done").length}/${required.length} étapes exigées avant le boss`;
                if (!boss) return <div className={cls} style={{ left: "50%", top: trophyY }} title={title}><span className="hex"><span className="hex-face">🏆</span></span></div>;
                return (
                  <div className={cls} style={{ left: "50%", top: trophyY }}>
                    <Link className="hex" href={`/niveau/${level}/boss?c=${sec.chapter}`} title={title} aria-label={`Boss du chapitre ${level}.${sec.chapter} : ${boss.name}. ${title}`}>
                      <span className="hex-face">🏆</span>
                    </Link>
                    <span className="hex-label">{beaten ? `${boss.name} · vaincu` : `Boss : ${boss.name}`}</span>
                  </div>
                );
              })()}
            </div>
          </section>
        );
      })}
      {arrow && (
        <button className="chemin-fab" aria-label="Aller à l'étape en cours" onClick={goNext}>{arrow === "down" ? "↓" : "↑"}</button>
      )}
    </div>
  );
}

function Hex({ node, st, x, y, next, open, toggle, href, reason, sandbox }: {
  node: PathNode; st: St; x: number; y: number; next: boolean; open: boolean; toggle: () => void; href: string; reason: string; sandbox: boolean;
}) {
  const cls = `hex-wrap ${st.status}${next ? " hex-next" : ""}${node.optional ? " sommet" : ""}${node.module ? " module" : ""}${open ? " sel" : ""}`;
  const face = st.status === "done" ? "✓" : st.status === "locked" ? <Lock /> : KIND[node.kind][0];
  return (
    <div className={cls} id={`hex-${node.id}`} style={{ left: `${(x / W) * 100}%`, top: y }}>
      <button className="hex" onClick={toggle} aria-label={`${node.title} : ${st.status === "done" ? "fait" : st.status === "locked" ? "verrouillé" : "ouvert"}`}>
        <span className="hex-face">{face}</span>
      </button>
      <span className="hex-label">{node.module ? `Module · ${node.title}` : node.title}</span>
      {open && (
        <div className="hex-pop" role="dialog">
          <small>{KIND[node.kind][1]}{node.difficulty ? ` · ${DIFFICULTES[node.difficulty].label}` : ""}{node.optional ? " · facultatif" : ""}{node.module ? " · épreuve du module, exigée avant le boss" : ""}</small>
          <b>{node.title}</b>
          <p>{st.status === "locked" ? reason : node.goal}</p>
          {st.status === "current" && st.ratio > 0 && <span className="meter thin"><i style={{ width: `${st.ratio * 100}%` }} /></span>}
          {st.status !== "locked" || sandbox ? <Link className="btn pri" href={href}>{st.status === "done" ? "Refaire" : "Commencer"}</Link> : null}
        </div>
      )}
    </div>
  );
}
