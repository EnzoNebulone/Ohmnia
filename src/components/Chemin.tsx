"use client";

import Link from "next/link";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "./ProgressProvider";
import { Lock } from "./Locked";
import { nextStep, stepOf, levelOpen } from "@/lib/nextStep";
import { LAST_LEVEL, PARCOURS, currentIndex, lockReason, nodeDone, pathSections, pathState, type NodeKind, type NodeStatus, type PathNode, type PathSection } from "@/lib/parcours";
import { DIFFICULTES } from "@/engine/conceptions";
import { bossOf, bossRecord } from "@/lib/boss";
import { LEVELS, levelProgress } from "@/lib/progress";

const KIND: Record<NodeKind, [string, string]> = {
  cours: ["📖", "Cours"], mission: ["✎", "Schéma"], defi: ["ϟ", "Défi"], montage: ["3D", "Établi 3D"], certif: ["★", "Certification"],
};

/** Géométrie d'un tronçon, en pixels d'un repère de 600 de large (le chemin ne dépasse pas 600 px). */
const W = 600;
const ROW_H = 168;
const TOP = 150;
const SWAY = [0, 96, 0, -96];
const GAP = 172;
/** Une ligne de trois étapes reste centrée, sinon le chemin serpente. */
const rowX = (r: number, n = 1) => (n >= 3 ? W / 2 : W / 2 + SWAY[r % 4]);

type St = { status: NodeStatus; ratio: number };

/** Une portion de route en relief : ombre portée, flanc, chaussée, marquage. */
function Road({ d, cls = "" }: { d: string; cls?: string }) {
  return (
    <g className={`rib ${cls}`}>
      <path d={d} className="r-sh" />
      <path d={d} className="r-side" />
      <path d={d} className="r-top" />
      <path d={d} className="r-mark" />
    </g>
  );
}

/**
 * Le grand fil rouge : tous les niveaux à la suite, chapitre après chapitre, sur une seule route.
 * Chaque chapitre se termine par son boss, chaque niveau par sa certification, puis la porte du niveau suivant.
 */
export function Chemin({ levels }: { levels: number[] }) {
  const { progress, loaded } = useProgress();
  const blocks = useMemo(() => levels.map((level) => ({ level, sections: pathSections(level) })), [levels]);
  const flat = useMemo(() => blocks.flatMap((b) => b.sections), [blocks]);
  const all = useMemo(() => pathState(progress), [progress]);
  const states = useMemo(() => new Map(all.map((s) => [s.node.id, { status: s.status, ratio: s.ratio } as St])), [all]);
  const lp = levelProgress(progress);
  const step = nextStep(progress);
  const ci = currentIndex(progress);
  const nextId = ci < PARCOURS.length ? PARCOURS[ci].id : undefined;
  const [sel, setSel] = useState<string | null>(null);
  const [banner, setBanner] = useState(0);
  const [arrow, setArrow] = useState<"down" | "up" | null>(null);
  const secRefs = useRef<(HTMLElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);

  // Le bandeau suit le chapitre affiché ; la flèche ramène à l'étape en cours.
  useEffect(() => {
    const onScroll = () => {
      let k = 0;
      secRefs.current.forEach((el, i) => { if (el && el.getBoundingClientRect().top < 260) k = i; });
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
  }, [nextId, flat]);

  // On arrive sur le chemin à l'endroit où l'on en est.
  const landed = useRef(false);
  useEffect(() => {
    if (landed.current || !nextId || !loaded) return;
    landed.current = true;
    const el = document.getElementById(`hex-${nextId}`);
    if (el && el.getBoundingClientRect().top > window.innerHeight * 0.9) el.scrollIntoView({ block: "center" });
  }, [nextId, loaded]);

  // Les tronçons se déplient en relief quand ils entrent à l'écran (un attribut, que React ne réécrit pas).
  useEffect(() => {
    const els = root.current?.querySelectorAll(".troncon, .porte-wrap, .sommet-wrap") ?? [];
    if (typeof IntersectionObserver === "undefined") { els.forEach((e) => e.setAttribute("data-vu", "")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.setAttribute("data-vu", ""); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [flat]);

  useEffect(() => {
    if (!sel) return;
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest(".hex-wrap, .hex-pop")) setSel(null); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [sel]);

  const goNext = () => nextId && document.getElementById(`hex-${nextId}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  const cur = flat[banner];
  let k = -1;

  return (
    <div className="chemin" ref={root}>
      {cur && (
        <div className="chemin-banner">
          <div>
            <small>Niveau {cur.level} · Chapitre {cur.level}.{cur.chapter}</small>
            <b>{cur.title}</b>
          </div>
          <Link className="btn" href={step.href}>{step.cta}</Link>
        </div>
      )}
      {blocks.map(({ level, sections }) => {
        const certif = all.find((s) => s.node.level === level && s.node.kind === "certif");
        const req = certif ? all.filter((s) => certif.node.after.includes(s.node.id)) : [];
        return (
          <Fragment key={level}>
            <Porte level={level} open={levelOpen(progress, level)} pct={lp[level - 1]} certified={!!progress.certificates[`niveau${level}`]} first={level === levels[0]} />
            {sections.map((sec) => {
              k++;
              const i = k;
              return (
                <Troncon key={`${level}.${sec.chapter}`} sec={sec} states={states} nextId={nextId} sel={sel} setSel={setSel} refCb={(el) => { secRefs.current[i] = el; }} />
              );
            })}
            {certif && (
              <div className={`sommet-wrap ${certif.status}`}>
                <div className={`hex-wrap sommet-final ${certif.status}${certif.node.id === nextId ? " hex-next" : ""}`} id={`hex-${certif.node.id}`}>
                  <Link className="hex" href={certif.status === "locked" && !progress.sandbox ? "#" : certif.node.href} aria-disabled={certif.status === "locked"} onClick={(e) => { if (certif.status === "locked" && !progress.sandbox) e.preventDefault(); }}>
                    <span className="hex-face">{level === 1 ? "📻" : "★"}</span>
                  </Link>
                  <i className="gnd" aria-hidden />
                  <span className="sommet-tag">
                    <small>Certification du niveau {level}</small>
                    <b>{certif.node.title.replace(/^Certification · /, "")}</b>
                    <em>{certif.status === "done" ? "Obtenue ✓" : `${req.filter((s) => s.status === "done").length}/${req.length} étapes exigées${level === 1 ? " · 10 boss = 10 modules" : ""}`}</em>
                  </span>
                </div>
              </div>
            )}
          </Fragment>
        );
      })}
      {LEVELS.slice(LAST_LEVEL).map((l, i) => (
        <Porte key={l.name} level={LAST_LEVEL + i + 1} open={false} pct={0} certified={false} soon />
      ))}
      <div className="chemin-fin" aria-hidden />
      {arrow && (
        <button className="chemin-fab" aria-label="Aller à l'étape en cours" onClick={goNext}>{arrow === "down" ? "↓" : "↑"}</button>
      )}
    </div>
  );
}

/** La porte d'un niveau, posée en travers de la route. */
function Porte({ level, open, pct, certified, soon, first }: { level: number; open: boolean; pct: number; certified: boolean; soon?: boolean; first?: boolean }) {
  const l = LEVELS[level - 1];
  const cls = `porte-wrap${soon ? " soon" : open ? " open" : " locked"}${certified ? " certified" : ""}${first ? " first" : ""}`;
  return (
    <div className={cls}>
      <div className="porte">
        <span className="porte-num">{level}</span>
        <div className="porte-txt">
          <small>Niveau {level}{certified ? " · certifié ✓" : ""}</small>
          <b>{l.name}</b>
          {soon ? <em><Lock /> Bientôt</em> : open ? (
            <span className="porte-meter"><span className="meter thin"><i style={{ width: `${pct * 100}%` }} /></span><em>{Math.round(pct * 100)} %</em></span>
          ) : <em><Lock /> Après la certification du niveau {level - 1}</em>}
        </div>
        {open && !soon && <Link className="btn" href={`/niveau/${level}/cours`}>Entrer</Link>}
      </div>
    </div>
  );
}

/** Un chapitre : ses étapes en lignes qui serpentent, puis son boss. */
function Troncon({ sec, states, nextId, sel, setSel, refCb }: {
  sec: PathSection; states: Map<string, St>; nextId?: string; sel: string | null; setSel: (f: (s: string | null) => string | null) => void; refCb: (el: HTMLElement | null) => void;
}) {
  const { progress } = useProgress();
  const step = nextStep(progress);
  const { level, rows } = sec;
  const stOf = (n: PathNode) => states.get(n.id) ?? { status: "locked" as NodeStatus, ratio: 0 };
  const trophyY = TOP + rows.length * ROW_H + 10;
  const height = trophyY + 170;
  const nodes = rows.flat();
  const required = nodes.filter((n) => !n.optional);
  const allDone = required.length > 0 && required.every((n) => stOf(n).status === "done");
  // Une ligne est faite quand ses étapes exigées le sont ; une ligne de sommets facultatifs, quand tous sont faits.
  const rowDone = rows.map((r) => {
    const req = r.filter((n) => !n.optional);
    return (req.length ? req : r).every((n) => stOf(n).status === "done");
  });
  const rowLive = rows.map((r) => r.some((n) => stOf(n).status !== "locked"));
  const rx = (r: number) => rowX(r, rows[r].length);
  const pos = (r: number, i: number, n: number) => ({ x: rx(r) + (i - (n - 1) / 2) * GAP, y: TOP + r * ROW_H });
  const seg = (done: boolean, live: boolean) => (done ? "on" : live ? "live" : "");
  const boss = bossOf(level, sec.chapter);
  const beaten = !!bossRecord(progress, level, sec.chapter);
  const bossOpenNow = allDone || !!progress.sandbox;
  const last = rows.length - 1;

  return (
    <section className="troncon" ref={refCb}>
      <div className="chemin-map" style={{ height }}>
        <svg className="chemin-road" viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" aria-hidden>
          {/* Entrée du tronçon, depuis le chapitre précédent. */}
          <Road d={`M${W / 2},0 L${W / 2},40 C${W / 2},${TOP - 50} ${rx(0)},${TOP - 60} ${rx(0)},${TOP}`} cls={seg(rowDone[0], rowLive[0])} />
          {rows.map((r, ri) => {
            if (ri === last) return null;
            const y1 = TOP + ri * ROW_H, y2 = y1 + ROW_H;
            const x1 = rx(ri), x2 = rx(ri + 1);
            return <Road key={`p${ri}`} d={`M${x1},${y1} C${x1},${y1 + ROW_H * 0.6} ${x2},${y2 - ROW_H * 0.6} ${x2},${y2}`} cls={seg(rowDone[ri], rowLive[ri + 1])} />;
          })}
          <Road d={`M${rx(last)},${TOP + last * ROW_H} C${rx(last)},${trophyY - 50} ${W / 2},${trophyY - 70} ${W / 2},${trophyY}`} cls={`${seg(allDone, bossOpenNow)} boss-way`} />
          <Road d={`M${W / 2},${trophyY} L${W / 2},${height}`} cls={seg(beaten, beaten)} />
          {/* Les embranchements : plusieurs étapes s'ouvrent ensemble sur la même ligne. */}
          {rows.map((r, ri) => r.length > 1 && (() => {
            const a = pos(ri, 0, r.length), b = pos(ri, r.length - 1, r.length);
            return <Road key={`b${ri}`} d={`M${a.x},${a.y} L${b.x},${b.y}`} cls={`spur ${seg(rowDone[ri], rowLive[ri])}`} />;
          })())}
        </svg>
        <div className="troncon-plate" style={{ top: 18 }}>
          <small>Chapitre {level}.{sec.chapter}</small>
          <b>{sec.title}</b>
        </div>
        {rows.map((r, ri) => r.map((n, i) => {
          const p = pos(ri, i, r.length);
          const st = stOf(n);
          const early = st.status === "locked" && nodeDone(progress, n);
          return <Hex key={n.id} node={n} st={st} x={p.x} y={p.y} next={n.id === nextId} open={sel === n.id} early={early} toggle={() => setSel((s) => (s === n.id ? null : n.id))}
            href={st.status === "current" && n.id === nextId ? step.href : stepOf(progress, n).href} reason={st.status === "locked" ? lockReason(progress, n) : ""} sandbox={!!progress.sandbox} />;
        }))}
        {(() => {
          const cls = `hex-wrap trophy${beaten ? " done" : bossOpenNow ? " open" : ""}`;
          const title = beaten ? "Boss vaincu : rejouer pour le record" : bossOpenNow ? "Le boss du chapitre t'attend" : `${required.filter((n) => stOf(n).status === "done").length}/${required.length} étapes exigées avant le boss`;
          const face = <span className="hex-face">{beaten ? "🏆" : bossOpenNow ? "⚔" : <Lock />}</span>;
          return (
            <div className={cls} style={{ left: "50%", top: trophyY }}>
              {boss ? (
                <Link className="hex" href={`/niveau/${level}/boss?c=${sec.chapter}`} title={title} aria-label={`Boss du chapitre ${level}.${sec.chapter} : ${boss.name}. ${title}`}>{face}</Link>
              ) : <span className="hex" title={title}>{face}</span>}
              <i className="gnd" aria-hidden />
              <span className="boss-tag">
                <small>{beaten ? "Boss vaincu" : "Boss"}</small>
                <b>{boss?.name ?? "Fin du chapitre"}</b>
              </span>
            </div>
          );
        })()}
      </div>
    </section>
  );
}

function Hex({ node, st, x, y, next, open, early, toggle, href, reason, sandbox }: {
  node: PathNode; st: St; x: number; y: number; next: boolean; open: boolean; early: boolean; toggle: () => void; href: string; reason: string; sandbox: boolean;
}) {
  const cls = `hex-wrap ${st.status}${next ? " hex-next" : ""}${node.optional ? " sommet" : ""}${node.module ? " module" : ""}${open ? " sel" : ""}`;
  const face = st.status === "done" ? "✓" : st.status === "locked" ? <Lock /> : KIND[node.kind][0];
  return (
    <div className={cls} id={`hex-${node.id}`} style={{ left: `${(x / W) * 100}%`, top: y }}>
      <button className="hex" onClick={toggle} aria-label={`${node.title} : ${st.status === "done" ? "fait" : st.status === "locked" ? "verrouillé" : "ouvert"}`}>
        <span className="hex-face">{face}</span>
      </button>
      <i className="gnd" aria-hidden />
      <span className="hex-label">{node.module && <small>Module</small>}{node.title}</span>
      {open && (
        <div className="hex-pop" role="dialog">
          <small>{KIND[node.kind][1]}{node.difficulty ? ` · ${DIFFICULTES[node.difficulty].label}` : ""}{node.optional ? " · facultatif" : ""}{node.module ? " · épreuve du module, exigée avant le boss" : ""}</small>
          <b>{node.title}</b>
          <p>{st.status === "locked" ? reason : node.goal}</p>
          {early && <p className="early">Déjà réussie une fois : elle s&apos;allumera quand le fil arrivera ici.</p>}
          {st.status === "current" && st.ratio > 0 && <span className="meter thin"><i style={{ width: `${st.ratio * 100}%` }} /></span>}
          {st.status !== "locked" || sandbox || early ? <Link className="btn pri" href={href}>{st.status === "done" || early ? "Refaire" : "Commencer"}</Link> : null}
        </div>
      )}
    </div>
  );
}
