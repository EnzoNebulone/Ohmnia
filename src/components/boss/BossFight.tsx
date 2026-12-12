"use client";

import Link from "next/link";
import { hubOrigine } from "@/lib/origine";
import { Stars } from "../niveau1/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { ConceptionView } from "../niveau1/Conception";
import { MontageView } from "../etabli/Etabli";
import { Lock } from "../Locked";
import { useApercuFil } from "../ApercuFil";
import { bossNode } from "@/lib/parcours";
import { COURS } from "@/content/cours";
import type { QuizQuestion } from "@/content/niveau-1/cours";
import { dayKey } from "@/lib/progress";
import { cle, qcmEcran } from "@/lib/carnet";
import {
  BOSS_LIVES, BOSS_MONTAGE_SECONDS, BOSS_QUIZ_N, BOSS_QUIZ_SECONDS, BOSS_SCHEMA_SECONDS, ROUNDS, ROUND_NAMES,
  advance, bossCount, bossOf, bossOpen, bossQuiz, bossRecord, fmtClock, hit, newFight, recordWin, type BossFight as Fight,
} from "@/lib/boss";

type Phase = "intro" | "fight" | "ko" | "won";

/** Un compte à rebours qui repart à chaque `key` ; `onZero` est appelé une fois par passage à zéro. */
function useCountdown(seconds: number, key: string, running: boolean, onZero: () => void) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(0);
  const cb = useRef(onZero);
  useEffect(() => { cb.current = onZero; });
  useEffect(() => {
    if (!running) return;
    end.current = Date.now() + seconds * 1000;
    setLeft(seconds);
    const t = setInterval(() => {
      const l = (end.current - Date.now()) / 1000;
      if (l <= 0) {
        end.current = Date.now() + seconds * 1000;
        setLeft(seconds);
        cb.current();
      } else setLeft(l);
    }, 200);
    return () => clearInterval(t);
  }, [seconds, key, running]);
  return left;
}

const Hearts = ({ n }: { n: number }) => (
  <span className="boss-hearts" aria-label={`${n} vie${n > 1 ? "s" : ""} sur ${BOSS_LIVES}`}>
    {Array.from({ length: BOSS_LIVES }, (_, i) => <i key={i} className={i < n ? "on" : ""}>♥</i>)}
  </span>
);

/**
 * Le boss de fin de chapitre : trois manches à la suite, trois vies pour tout le combat.
 * Plus de vies : le boss gagne, tout est à refaire avec un nouveau tirage.
 */
export function BossFight({ level, chapter }: { level: number; chapter: number }) {
  const { progress, update, award, badge, toast, erreur, corrige } = useProgress();
  const b = bossOf(level, chapter);
  const gate = bossOpen(progress, level, chapter);
  const rec = bossRecord(progress, level, chapter);
  const [phase, setPhase] = useState<Phase>("intro");
  const [fight, setFight] = useState<Fight>(newFight());
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [qi, setQi] = useState(0);
  const [given, setGiven] = useState<number | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [result, setResult] = useState<{ seconds: number; xp: number; lives: number } | null>(null);
  const started = useRef(0);
  const fightRef = useRef(fight);
  useEffect(() => { fightRef.current = fight; }, [fight]);
  const exit = hubOrigine("boss", level).href;
  const round = ROUNDS[fight.round];

  const start = useCallback(() => {
    if (!b) return;
    setQuiz(bossQuiz(b));
    setQi(0);
    setGiven(null);
    setFight((f) => newFight(phase === "intro" ? 1 : f.attempt + 1));
    started.current = Date.now();
    setPhase("fight");
  }, [b, phase]);

  /** Une vie perdue ; à zéro, le combat est perdu. */
  const lose = useCallback((why: string) => {
    const { fight: f, ko } = hit(fightRef.current, why);
    fightRef.current = f;
    setFight(f);
    setFlash(why);
    if (ko) setPhase("ko");
    else toast(`Une vie perdue : ${why}`);
    if (b && why !== "mauvaise réponse au quiz" && why !== "temps écoulé sur une question") {
      erreur(`boss:${level}.${chapter}`, { kind: "boss", titre: `${b.name} · boss ${level}.${chapter}`, detail: `Vie perdue : ${why}.`, href: `/niveau/${level}/boss?c=${chapter}` });
    }
  }, [toast, erreur, b, level, chapter]);

  const win = useCallback((f: Fight) => {
    if (!b) return;
    const seconds = Math.round((Date.now() - started.current) / 1000);
    const res = recordWin(progress, level, chapter, f.lives, seconds, dayKey());
    corrige(`boss:${level}.${chapter}`);
    update((p) => recordWin(p, level, chapter, f.lives, seconds, dayKey()).p);
    if (res.xp > 0) award(res.xp, `boss ${b.name}`, "boss");
    badge("boss");
    if (f.lives === BOSS_LIVES) badge("intouchable");
    const c = bossCount(res.p, level);
    if (c.beaten === c.total) badge("boss-niveau");
    setResult({ seconds, xp: res.xp, lives: f.lives });
    setPhase("won");
  }, [b, level, chapter, progress, update, award, badge, corrige]);

  const next = useCallback(() => {
    const f = advance(fightRef.current);
    fightRef.current = f;
    setFight(f);
    setFlash(null);
    if (f.won) win(f);
  }, [win]);

  // Chrono de la manche : 20 s par question, puis le temps du schéma et du montage.
  const seconds = round === "quiz" ? BOSS_QUIZ_SECONDS : round === "schema" ? BOSS_SCHEMA_SECONDS : BOSS_MONTAGE_SECONDS;
  const timerKey = `${fight.attempt}-${fight.round}-${round === "quiz" ? qi : 0}`;
  const left = useCountdown(seconds, timerKey, phase === "fight" && !(round === "quiz" && given !== null), () => {
    if (round === "quiz") { lose("temps écoulé sur une question"); setGiven(-1); }
    else lose(`temps écoulé sur la manche « ${ROUND_NAMES[round]} »`);
  });

  if (!b) return <section className="locked-screen"><h2>Pas de boss pour ce chapitre</h2><Link className="btn pri" href={exit}>Tous les boss</Link></section>;
  const chTitle = COURS[level].chapitres[chapter - 1];

  if (!gate.open) {
    return (
      <section className="locked-screen">
        <div className="locked-icon"><Lock /></div>
        <h2>{b.name} t&apos;attend au bout du chapitre {level}.{chapter}</h2>
        <p className="muted">Termine d&apos;abord les étapes exigées du chapitre « {chTitle} » : {gate.done}/{gate.total}.</p>
        <Link className="btn pri big" href={exit}>Tous les boss</Link>
      </section>
    );
  }

  const hud = (
    <div className="boss-hud" role="status">
      <b>{b.name}</b>
      <span className="boss-round">Manche {fight.round + 1}/3 · {ROUND_NAMES[round]}</span>
      <Hearts n={fight.lives} />
      <span className={`boss-clock${left < 30 && round !== "quiz" ? " low" : left < 6 ? " low" : ""}`}>⏱ {fmtClock(left)}</span>
      {progress.sandbox && <button className="btn small" onClick={() => { setQi(0); setGiven(null); next(); }} title="Mode test : la manche est comptée gagnée">Passer (test)</button>}
    </div>
  );

  if (phase === "intro" || phase === "ko") {
    return (
      <section className={`boss-intro${phase === "ko" ? " ko" : ""}`}>
        <p className="kicker">Boss du chapitre {level}.{chapter} · {chTitle}</p>
        <h2>{phase === "ko" ? `${b.name} t'a battu` : b.name}</h2>
        <p className="lead">{phase === "ko" ? "Plus de vies. Tout est à refaire, avec de nouvelles questions et de nouvelles valeurs." : b.pitch}</p>
        {phase === "ko" && <ul className="boss-hits">{fight.hits.map((h, i) => <li key={i}>✗ {h}</li>)}</ul>}
        <ol className="boss-rounds">
          <li><b>Quiz éclair</b><span>{BOSS_QUIZ_N} questions, {BOSS_QUIZ_SECONDS} s chacune. Une erreur ou le temps écoulé : une vie.</span></li>
          <li><b>Schéma</b><span>« {b.mission.title} », feuille blanche, valeurs tirées au hasard. Chaque mise sous tension ratée : une vie. {fmtClock(BOSS_SCHEMA_SECONDS)} par vie.</span></li>
          <li><b>Établi 3D</b><span>« {b.montage.title} », sans astuce. Chaque incident (LED grillée, court-circuit, fusible) : une vie. {fmtClock(BOSS_MONTAGE_SECONDS)} par vie.</span></li>
        </ol>
        <p className="boss-lives"><Hearts n={BOSS_LIVES} /> {BOSS_LIVES} vies pour les trois manches. À zéro, on repart du quiz.</p>
        {rec && <p className="muted small">Déjà battu {rec.wins} fois · meilleur temps {fmtClock(rec.best)} · {rec.lives} vie{rec.lives > 1 ? "s" : ""} gardée{rec.lives > 1 ? "s" : ""} au mieux.</p>}
        <div className="boss-actions">
          <button className="btn pri big" onClick={start}>{phase === "ko" ? "Revanche" : rec ? "Rejouer le combat" : "Lancer le combat"}</button>
          <Link className="btn big" href={exit}>Tous les boss</Link>
        </div>
      </section>
    );
  }

  if (phase === "won" && result) {
    return (
      <section className="boss-intro won">
        <p className="kicker">Boss du chapitre {level}.{chapter} · {chTitle}</p>
        <h2>{b.name} est vaincu</h2>
        <p className="boss-lives"><Hearts n={result.lives} /> {result.lives} vie{result.lives > 1 ? "s" : ""} gardée{result.lives > 1 ? "s" : ""} · {fmtClock(result.seconds)}</p>
        <p className="boss-stars"><Stars n={result.lives} /> <span className="muted small">une étoile par vie gardée</span></p>
        <p className="lead">{result.xp > 0 ? `+${result.xp} XP. Le trophée du chapitre est à toi.` : "Le trophée était déjà à toi : seul le record compte encore."}{result.lives === BOSS_LIVES ? " Sans perdre une vie : intouchable." : ""}</p>
        <div className="boss-actions">
          <Link className="btn pri big" href="/fil-rouge">Retour au chemin</Link>
          <button className="btn big" onClick={() => { setFight(newFight()); setPhase("intro"); }}>Rejouer pour le record</button>
        </div>
      </section>
    );
  }

  if (round === "quiz") {
    const q = quiz[qi];
    const answer = (j: number) => {
      if (given !== null) return;
      setGiven(j);
      if (j !== q.answer) {
        lose("mauvaise réponse au quiz");
        erreur(`bossq:${level}.${chapter}:${cle(q.question)}`, { kind: "boss", titre: `${b.name} · quiz`, detail: q.question, fix: `${q.options[q.answer]}. ${q.explain}`, href: `/niveau/${level}/boss?c=${chapter}`, ecran: qcmEcran(q) });
      }
    };
    const go = () => {
      if (qi + 1 >= quiz.length) { setQi(0); setGiven(null); next(); return; }
      setQi(qi + 1);
      setGiven(null);
    };
    return (
      <section className="boss-quiz">
        {hud}
        <div className="qdots" aria-label={`Question ${qi + 1} sur ${quiz.length}`}>
          {quiz.map((_, i) => <span key={i} className={i < qi ? "good" : i === qi ? "cur" : ""} />)}
        </div>
        <div className="qcard" key={`${fight.attempt}-${qi}`}>
          <p className="qtext"><span className="qn">{qi + 1}</span>{q.question}</p>
          <div className="qopts">
            {q.options.map((o, j) => (
              <button key={j} disabled={given !== null} onClick={() => answer(j)}
                className={given === null ? "" : j === q.answer ? "good" : j === given ? "wrong" : ""}>{o}</button>
            ))}
          </div>
          {given !== null && <p className={`qexp ${given === q.answer ? "ok" : "bad"}`}>{given === q.answer ? "Juste. " : given === -1 ? "Temps écoulé. " : "Faux. "}{q.explain}</p>}
        </div>
        {given !== null && <button className="btn pri big" onClick={go}>{qi + 1 >= quiz.length ? "Manche suivante : le schéma →" : "Question suivante →"}</button>}
      </section>
    );
  }

  if (round === "schema") {
    return (
      <>
        <ConceptionView key={`boss-${fight.attempt}`} m={b.mission} boss={{
          exit, hud,
          onPower: (pass) => { if (pass) setTimeout(next, 1600); else lose("mise sous tension ratée"); },
        }} />
        {flash && <p className="sr-only" aria-live="assertive">{flash}</p>}
      </>
    );
  }

  return (
    <MontageView key={`boss-${fight.attempt}`} m={b.montage} boss={{
      exit, hud,
      onIncident: (text) => lose(text.split(":")[0].split(".")[0].toLowerCase()),
      onDone: () => setTimeout(next, 1200),
    }} />
  );
}

/** La carte d'un boss ouvert est un lien ; verrouillée, un bouton qui montre sa place sur le fil rouge. */
function Porte({ href, onLocked, children }: { href?: string; onLocked: () => void; children: React.ReactNode }) {
  return href
    ? <Link href={href}>{children}</Link>
    : <button type="button" onClick={onLocked} aria-haspopup="dialog" title="Verrouillé : voir sa place sur le fil rouge">{children}</button>;
}

/** La carte du boss d'une section : son trophée, son record, ou ce qui reste à faire avant lui. */
export function BossCard({ level, ch, bare }: { level: number; ch: number; bare?: boolean }) {
  const { progress } = useProgress();
  const b = bossOf(level, ch);
  if (!b) return null;
  const t = COURS[level].chapitres[ch - 1];
  const g = bossOpen(progress, level, ch);
  const r = bossRecord(progress, level, ch);
  const apercu = useApercuFil();
  const meta = <span className="card-meta">{r ? `Battu · meilleur temps ${fmtClock(r.best)} · ${r.lives} vie${r.lives > 1 ? "s" : ""}` : g.open ? "Ouvert : à toi de jouer" : `${g.done}/${g.total} étapes du chapitre`}</span>;
  return (
    <li className={`card boss-card${r ? " beaten" : ""}${g.open ? "" : " is-locked"}`}>
      <Porte href={g.open ? `/niveau/${level}/boss?c=${ch}` : undefined} onLocked={() => apercu(bossNode(level, ch), `Boss · ${b.name}`)}>
        <span className="boss-trophy" aria-hidden>{g.open ? "🏆" : <Lock />}</span>
        <span>
          {!bare && <small className="muted">Chapitre {level}.{ch} · {t}</small>}
          <b>{b.name}</b>
          {r && <Stars n={r.lives} />}
          {!bare && meta}
        </span>
        {bare && (
          <span className={`card-sch boss-sch${r ? " is-done" : ""}`}>
            {/* Schéma et établi du boss séparés par un éclair (scripts/vignettes.cjs) ; floutée dans l'image avant la victoire. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={r ? "mini-3d" : "mini-flou"} src={`/boss/vignettes/${r ? "" : "flou/"}${level}-${ch}.jpg`} alt="" loading="lazy" draggable={false} />
          </span>
        )}
        {bare && meta}
      </Porte>
    </li>
  );
}

export function BossList({ level }: { level: number }) {
  const { progress } = useProgress();
  const c = bossCount(progress, level);
  return (
    <section>
      <p className="muted">Un boss garde la fin de chaque chapitre : quiz éclair, schéma, établi 3D, trois vies pour tout. Battus : {c.beaten}/{c.total}.</p>
      <ul className="cards boss-list">
        {COURS[level].chapitres.map((_, i) => <BossCard key={i} level={level} ch={i + 1} />)}
      </ul>
    </section>
  );
}
