"use client";

import { Fig } from "../schemas/td";
import { DefiVisual } from "../CardFigure";
import Link from "next/link";
import { hubOrigine, useOrigine } from "@/lib/origine";
import { Retour } from "../Retour";
import { useCallback, useEffect, useRef, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { PALIERS, SERIE_LENGTH, checkAnswer, colorName, defisOf, generateQuestion, generateSerie, type DefiDef, type DefiQuestion } from "@/engine/defi";
import { Stars, fr } from "./ui";
import { DEFI_STAR_XP, defiThresholds, starsForScore } from "@/lib/recompenses";
import { PARCOURS, access, defiPass, horsFil, nodeOf } from "@/lib/parcours";
import { CarteVerrouillee } from "../ApercuFil";

const CHRONO = 60;
const recordOf = (d: DefiDef, rec: Record<string, number>, best: number) => (d.id === "eclair" ? Math.max(best, rec.eclair ?? 0) : rec[d.id] ?? 0);

/** La carte d'un défi : verrouillée, ou un lien qui le lance. */
export function DefiCard({ d }: { d: DefiDef }) {
  const { progress } = useProgress();
  const level = d.level ?? 1;
  const rec = recordOf(d, progress.defiRecords, progress.bestDefi);
  const a = access(progress, "defi", d.id);
  if (!a.open) {
    return (
      <CarteVerrouillee node={nodeOf("defi", d.id) ?? horsFil("defi", d.id, d.title, level, a.after)}>
        <span className="card-top"><span className="tag ghost">{d.mode === "chrono" ? `${CHRONO} s chrono` : `${SERIE_LENGTH} questions`}</span></span>
        <b className="card-title">{d.title}</b>
        <DefiVisual d={d} />
      </CarteVerrouillee>
    );
  }
  const goal = PARCOURS.some((n) => n.kind === "defi" && n.ref === d.id) ? defiPass(d.id) : null;
  const cert = d.mode === "chrono" && goal !== null;
  return (
    <Link href={`/niveau/${level}/defi?d=${d.id}`} className={`card${cert ? " hot" : ""}`}>
      <span className="card-top">
        <span className="tag ghost">{d.mode === "chrono" ? `${CHRONO} s chrono` : `${SERIE_LENGTH} questions`}</span>
        {cert && <span className="tag">Certification</span>}
      </span>
      <b className="card-title" title={d.pitch}>{d.title}</b>
      <DefiVisual d={d} />
      <span className="card-meta"><Stars n={starsForScore(d, rec)} /> Record : {rec}{d.mode === "serie" ? `/${SERIE_LENGTH}` : ""}{goal !== null && (rec >= goal ? " · validé ✓" : ` · objectif ${goal}`)}</span>
    </Link>
  );
}

/** La liste des défis : un clic lance le défi choisi. */
export function DefiList({ level = 1 }: { level?: number }) {
  const { progress } = useProgress();
  const chronoNote = `${defisOf(level).find((d) => d.mode === "chrono")?.title ?? "le défi éclair"} mélange tout, chrono en main`;
  return (
    <section className="pick">
      <header className="pick-head">
        <h2>Défis</h2>
        <p className="muted">Choisis un défi. Les séries de 10 questions entraînent un calcul précis ; {chronoNote}.</p>
      </header>
      <ul className="cards">
        {defisOf(level).map((d) => <li key={d.id}><DefiCard d={d} /></li>)}
      </ul>
    </section>
  );
}

type Phase = "count" | "run" | "end";

/** Un défi en plein écran : décompte, questions, puis bilan. */
export function DefiRun({ d }: { d: DefiDef }) {
  const { progress, update, award, badge, erreur, corrige } = useProgress();
  const [phase, setPhase] = useState<Phase>("count");
  const origine = useOrigine(hubOrigine("defi", d.level ?? 1));
  const [count, setCount] = useState(3);
  const [left, setLeft] = useState(CHRONO);
  const [asked, setAsked] = useState(0);
  const [score, setScore] = useState(0);
  // Série : les 10 questions sont tirées d'avance, en trois paliers. Chrono : une question à la fois.
  const [serie, setSerie] = useState<DefiQuestion[]>(() => generateSerie(d.kinds));
  const [q, setQ] = useState<DefiQuestion>(() => serie[0]);
  const recent = useRef<string[]>([]);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string; explain?: string } | null>(null);
  /** Série : la réponse est donnée, on lit l'explication avant de passer à la suite. */
  const [waiting, setWaiting] = useState(false);
  const [prevRecord, setPrevRecord] = useState(0);
  const [combo, setCombo] = useState(0);
  const finished = useRef(false);
  const field = useRef<HTMLInputElement>(null);
  const target = PARCOURS.some((n) => n.kind === "defi" && n.ref === d.id) ? defiPass(d.id) : null;
  const level = d.level ?? 1;

  const start = useCallback(() => {
    finished.current = false;
    setPhase("count"); setCount(3); setLeft(CHRONO); setAsked(0); setScore(0);
    const s = generateSerie(d.kinds);
    setSerie(s); recent.current = [];
    setQ(d.mode === "serie" ? s[0] : generateQuestion(Math.random, d.kinds)); setInput(""); setFeedback(null); setCombo(0); setWaiting(false);
  }, [d]);

  useEffect(() => { start(); }, [start]);

  const finish = useCallback((final: number) => {
    if (finished.current) return;
    finished.current = true;
    setPhase("end");
    const before = recordOf(d, progress.defiRecords, progress.bestDefi);
    setPrevRecord(before);
    if (final > 0) award(final * (d.mode === "chrono" ? 10 : 5), `défi ${d.title} : ${final} bonnes réponses`, "defi");
    // Chaque étoile gagnée pour la première fois rapporte un bonus.
    const gained = starsForScore(d, final) - starsForScore(d, before);
    if (gained > 0) setTimeout(() => award(gained * DEFI_STAR_XP, `${gained} étoile${gained > 1 ? "s" : ""} au défi ${d.title}`, "defi"), 1400);
    update((p) => ({
      ...p,
      bestDefi: d.id === "eclair" ? Math.max(p.bestDefi, final) : p.bestDefi,
      defiRecords: { ...p.defiRecords, [d.id]: Math.max(p.defiRecords[d.id] ?? 0, final) },
      stats: { ...p.stats, defiRuns: p.stats.defiRuns + 1, defiCorrect: p.stats.defiCorrect + final },
    }));
    if (d.id === "eclair" && final >= 8) badge("eclair");
  }, [d, progress.defiRecords, progress.bestDefi, award, update, badge]);

  // Décompte 3, 2, 1 avant de lancer.
  useEffect(() => {
    if (phase !== "count") return;
    if (count <= 0) { setPhase("run"); return; }
    const t = setTimeout(() => setCount((c) => c - 1), 600);
    return () => clearTimeout(t);
  }, [phase, count]);

  useEffect(() => { if (phase === "run") field.current?.focus(); }, [phase]);

  // Chrono.
  useEffect(() => {
    if (phase !== "run" || d.mode !== "chrono") return;
    if (left <= 0) { finish(score); return; }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left, score, d.mode, finish]);

  const nextQuestion = (n: number) => {
    if (d.mode === "serie") setQ(serie[n]);
    else {
      recent.current = [...recent.current, q.tpl ?? ""].slice(-6);
      setQ(generateQuestion(Math.random, d.kinds, { avoid: recent.current }));
    }
    setInput("");
  };

  const goOn = () => {
    setWaiting(false);
    setFeedback(null);
    if (asked >= SERIE_LENGTH) { finish(score); return; }
    nextQuestion(asked);
    setTimeout(() => field.current?.focus(), 0);
  };

  const submit = (e: React.FormEvent | null, choice?: number) => {
    e?.preventDefault();
    if (waiting) { goOn(); return; }
    const ok = checkAnswer(q, choice !== undefined ? String(choice) : input);
    if (ok === null) return;
    const nextScore = score + (ok ? 1 : 0);
    setScore(nextScore);
    const digits = Math.abs(q.answer) >= 100 ? 0 : Math.abs(q.answer) >= 10 ? 1 : 2;
    const c = ok ? combo + 1 : 0;
    setCombo(c);
    const right = q.options ? q.options[q.answer] : `${fr(q.answer, digits)} ${q.unit}`;
    const text = ok ? (c >= 3 ? `Juste · combo ×${c} !` : "Juste.") : `Raté : c'était ${right}.`;
    // Le carnet d'erreurs : un modèle raté y entre ; réussi plus tard, il en sort.
    if (q.tpl) {
      const key = `defi:${q.tpl}`;
      if (ok) corrige(key);
      else erreur(key, { kind: "defi", titre: d.title, detail: q.text, fix: `C'était ${right}.${q.explain ? ` ${q.explain}` : ""}`, href: `/niveau/${level}/defi?d=${d.id}`, tpl: q.tpl });
    }
    const n = asked + 1;
    setAsked(n);
    if (d.mode === "serie") {
      // On s'arrête sur la correction : le calcul complet, juste ou faux.
      setFeedback({ ok, text, explain: q.explain });
      setWaiting(true);
      return;
    }
    setFeedback({ ok, text, explain: ok ? undefined : q.explain });
    nextQuestion(n);
  };

  const vis = phase === "run" && (!!q.fig || !!q.bands);
  return (
    <section className={`arena defi-run${vis ? " a-vis" : ""}`}>
      <div className="arena-bar">
        <Retour href={origine.href} label={`Retour : ${origine.label}`} />
        <b className="arena-titre">{d.title}</b>
        {phase === "run" && (
          <div className="defi-top">
            <div>
              <small className="muted">{d.mode === "chrono" ? "Temps" : "Question"}</small>
              <div className="timer">{d.mode === "chrono" ? left : `${waiting ? asked : asked + 1}/${SERIE_LENGTH}`}</div>
            </div>
            <div><small className="muted">Score</small><div className="timer">{score}</div></div>
          </div>
        )}
      </div>

      {phase === "count" && <div className="arena-count" aria-live="polite">{count || "Go"}</div>}

      {phase === "run" && (
        <>
          {d.mode === "chrono" && <div className="meter thin"><i style={{ width: `${(left / CHRONO) * 100}%` }} /></div>}
          <form onSubmit={submit} className="arena-q">
            {vis && (
              <div className="arena-vis">
                {q.bands && (
                  <div className="bigres" aria-hidden="true">
                    {q.bands.map((c, i) => <span key={i} style={{ background: c }} title={colorName(c)} />)}
                  </div>
                )}
                {q.fig && <Fig fig={q.fig} />}
              </div>
            )}
            <div className="arena-txt">
              {d.mode === "serie" && q.palier && <p className="palier">Palier {q.palier} · {PALIERS[q.palier]}</p>}
              <p className="question">{q.text}</p>
              {q.options ? (
                <div className="qopts choice">
                  {q.options.map((o, k) => (
                    <button key={`${q.text}-${k}`} type="button" disabled={waiting} onClick={() => submit(null, k)}
                      className={waiting ? (k === q.answer ? "good" : "") : ""}>{o}</button>
                  ))}
                </div>
              ) : (
                <div className="ansrow">
                  <input ref={field} inputMode="decimal" autoComplete="off" aria-label="Réponse" value={input} readOnly={waiting} onChange={(e) => setInput(e.target.value)} />
                  <span>{q.unit}</span>
                  {!waiting && <button className="btn pri big" type="submit">Valider</button>}
                </div>
              )}
              <p className={`fb ${feedback ? (feedback.ok ? "ok" : "bad") : ""}`} aria-live="polite">{feedback?.text ?? (q.options ? "Clique la bonne réponse." : "Virgule acceptée, et « k » pour les kilo-ohms (2,2k).")}</p>
              {feedback?.explain && <p className="fb-explain">{feedback.explain}</p>}
              {waiting && (
                <button className="btn pri big" type="submit" autoFocus>
                  {asked >= SERIE_LENGTH ? "Voir le bilan →" : "Question suivante →"}
                </button>
              )}
            </div>
          </form>
        </>
      )}

      {phase === "end" && (
        <div className="arena-end">
          <p className="kicker">Bilan</p>
          <div className="timer">{score}{d.mode === "serie" ? `/${SERIE_LENGTH}` : ""}</div>
          <Stars n={starsForScore(d, score)} />
          <p>{score > prevRecord ? "Nouveau record !" : `Record : ${prevRecord}${d.mode === "serie" ? `/${SERIE_LENGTH}` : ""}`}</p>
          <p className="muted small">Étoiles : {defiThresholds(d).map((x, i) => `${"★".repeat(i + 1)} ${x}`).join(" · ")} bonnes réponses</p>
          {target !== null && <p className={`st ${score >= target ? "ok" : "warn"}`}>{score >= target ? "Objectif de l'étape atteint." : `Objectif de l'étape : ${target}. Encore ${target - score} bonne${target - score > 1 ? "s" : ""} réponse${target - score > 1 ? "s" : ""}.`}</p>}
          <div className="seg center">
            <button className="btn pri big" onClick={start}>Rejouer</button>
            <Link className="btn big" href={hubOrigine("defi", level).href}>Choisir un autre défi</Link>
          </div>
        </div>
      )}
    </section>
  );
}
