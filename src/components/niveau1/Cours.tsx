"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { nextStep } from "@/lib/nextStep";
import { useProgress } from "../ProgressProvider";
import type { Bloc, QuizQuestion } from "@/content/niveau-1/cours";
import { QUIZ_SIZE, drawQuiz } from "@/content/quiz/draw";
import { COURS, coursRef } from "@/content/cours";
import { courseOf, quizPassed, withCourse } from "@/lib/progress";
import { Rich } from "./ui";
import { access, chapterOpen } from "@/lib/parcours";
import { Lock, Locked } from "../Locked";

type View = number | { quiz: number };
const hrefOf = (level: number) => (f: View) => `/niveau/${level}/cours?f=${typeof f === "number" ? f + 1 : `quiz-${f.quiz}`}`;

/** Le cours se lit comme un livret : sommaire à gauche, une fiche à la fois à droite. */
export function Cours({ level = 1 }: { level?: number }) {
  const params = useSearchParams();
  const { progress } = useProgress();
  const { chapitres: CHAPITRES, fiches: FICHES } = COURS[level];
  const href = hrefOf(level);
  const course = courseOf(progress, level);
  const f = params.get("f") ?? "";
  const firstUnread = FICHES.findIndex((f, i) => !course.read.includes(i) && chapterOpen(progress, level, f.chapitre));
  const n = Number(f) - 1;
  const qm = /^quiz(?:-(\d+))?$/.exec(f);
  const view: View = qm ? { quiz: Math.min(Math.max(Number(qm[1] ?? 1), 1), CHAPITRES.length) }
    : n >= 0 && n < FICHES.length ? n : firstUnread >= 0 ? firstUnread : 0;
  const isCurrent = (v: View) => (typeof v === "number" ? v === view : typeof view !== "number" && view.quiz === v.quiz);
  const toc = useRef<HTMLElement>(null);
  useEffect(() => {
    toc.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [view]);

  return (
    <div className="reader">
      <nav className="toc" aria-label="Sommaire du cours" ref={toc}>
        <p className="toc-title">Sommaire · {course.read.length}/{FICHES.length} fiches lues</p>
        {CHAPITRES.map((title, c) => {
          const ch = c + 1;
          const fiches = FICHES.map((x, i) => [x, i] as const).filter(([x]) => x.chapitre === ch);
          const quizOk = quizPassed(progress, level, ch);
          const allRead = fiches.every(([, i]) => course.read.includes(i));
          if (!chapterOpen(progress, level, ch)) {
            return (
              <details key={ch} className="toc-ch is-locked">
                <summary aria-disabled="true"><span className="toc-chn"><Lock /></span><span>{title}</span></summary>
              </details>
            );
          }
          return (
            <details key={ch} className="toc-ch" open={fiches.some(([, i]) => isCurrent(i)) || isCurrent({ quiz: ch })}>
              <summary><span className="toc-chn">{ch}</span><span>{title}</span>{allRead && quizOk && <span className="done">✓</span>}</summary>
              <ol>
                {fiches.map(([x, i]) => (
                  <li key={i}>
                    <Link href={href(i)} aria-current={isCurrent(i) ? "page" : undefined} className={course.read.includes(i) ? "read" : ""}>
                      <span className="toc-n">{course.read.includes(i) ? "✓" : "•"}</span>
                      <span><b>{x.title}</b><small>{x.minutes} min</small></span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href={href({ quiz: ch })} aria-current={isCurrent({ quiz: ch }) ? "page" : undefined} className={quizOk ? "read" : ""}>
                    <span className="toc-n">{quizOk ? "✓" : "?"}</span>
                    <span><b>Quiz du chapitre</b><small>{quizOk ? "réussi sans faute" : `${QUIZ_SIZE} questions au hasard`}</small></span>
                  </Link>
                </li>
              </ol>
            </details>
          );
        })}
      </nav>
      {(() => {
        const ch = typeof view === "number" ? FICHES[view].chapitre : view.quiz;
        const a = access(progress, "cours", coursRef(level, ch));
        if (!a.open) return <Locked after={a.after} what={`Le chapitre « ${CHAPITRES[ch - 1]} »`} />;
        return typeof view === "number" ? <FicheView level={level} i={view} /> : <Quiz level={level} ch={view.quiz} />;
      })()}
    </div>
  );
}

function Block({ b }: { b: Bloc }) {
  switch (b.kind) {
    case "p":
      return <p><Rich text={b.text} /></p>;
    case "liste":
      return <ul className="fl">{b.items.map((t, k) => <li key={k}><Rich text={t} /></li>)}</ul>;
    case "formule":
      return (
        <div className="formula">
          <span>{b.text}</span>
          {b.legende && <small>{b.legende}</small>}
        </div>
      );
    case "exemple":
      return (
        <div className="example">
          <p className="ex-title">Exemple{b.title ? ` · ${b.title}` : ""}</p>
          <ol>{b.steps.map((t, k) => <li key={k}><Rich text={t} /></li>)}</ol>
        </div>
      );
    case "attention":
      return <p className="caution"><b>Attention.</b> <Rich text={b.text} /></p>;
  }
}

function FicheView({ level, i }: { level: number; i: number }) {
  const { progress, update, award, badge } = useProgress();
  const router = useRouter();
  const { chapitres: CHAPITRES, fiches: FICHES } = COURS[level];
  const href = hrefOf(level);
  const f = FICHES[i];
  const read = courseOf(progress, level).read;
  const done = read.includes(i);
  const sameCh = i + 1 < FICHES.length && FICHES[i + 1].chapitre === f.chapitre;
  const next = sameCh ? href(i + 1) : href({ quiz: f.chapitre });
  const nextLabel = sameCh ? FICHES[i + 1].title : "Quiz du chapitre";

  const markRead = () => {
    if (!done) {
      update((p) => withCourse(p, level, (c) => ({ ...c, read: c.read.includes(i) ? c.read : [...c.read, i] })));
      award(10, "fiche lue");
      if (level === 1 && read.length + 1 >= FICHES.length) badge("fiches");
    }
    router.push(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <article className="fiche">
      <p className="kicker">Chapitre {f.chapitre} · {CHAPITRES[f.chapitre - 1]} · {f.minutes} min{done && <span className="done"> · lue ✓</span>}</p>
      <h2>{f.title}</h2>
      <p className="lead">{f.goal}</p>
      {f.blocs.map((b, k) => <Block key={k} b={b} />)}
      <div className="retenir">
        <p className="ex-title">À retenir</p>
        <ul>{f.retenir.map((t, k) => <li key={k}><Rich text={t} /></li>)}</ul>
      </div>
      <div className="fiche-foot">
        {i > 0 ? <Link className="btn" href={href(i - 1)}>← {FICHES[i - 1].title}</Link> : <span />}
        <button className="btn pri big" onClick={markRead}>
          {done ? `Suivant : ${nextLabel} →` : `J'ai compris · +10 XP →`}
        </button>
      </div>
    </article>
  );
}

function Quiz({ level, ch }: { level: number; ch: number }) {
  const { progress, update, award, badge, toast } = useProgress();
  const { chapitres: CHAPITRES } = COURS[level];
  const passed = quizPassed(progress, level, ch);
  const [run, setRun] = useState<{ qs: QuizQuestion[]; given: number[]; n: number } | null>(null);
  const start = () => setRun({ qs: drawQuiz(level, ch), given: [], n: (run?.n ?? 0) + 1 });
  // Le tirage se fait côté navigateur, au premier affichage et à chaque nouvel essai.
  useEffect(() => { setRun({ qs: drawQuiz(level, ch), given: [], n: 1 }); }, [level, ch]);
  if (!run) return <article className="fiche"><p className="muted">Tirage des questions…</p></article>;

  const total = run.qs.length;
  const ok = run.qs.filter((q, i) => run.given[i] === q.answer).length;
  const finished = run.given.length === total;
  const current = run.given.length;

  const answer = (j: number) => {
    if (run.given[current] !== undefined) return;
    const given = [...run.given, j];
    setRun({ ...run, given });
    const q = run.qs[current];
    if (j === q.answer) { if (!passed) award(10, "bonne réponse"); }
    else toast("Raté : l'essai est perdu, mais lis bien l'explication");
    if (given.length === total) {
      const perfect = run.qs.every((x, i) => given[i] === x.answer);
      if (perfect && !passed) {
        update((p) => withCourse(p, level, (c) => ({ ...c, passed: [...(c.passed ?? []), ch] })));
        award(30, "quiz sans faute");
        if (level === 1 && COURS[1].chapitres.every((_, c) => c + 1 === ch || quizPassed(progress, 1, c + 1))) badge("quiz");
      }
    }
  };

  return (
    <article className="fiche">
      <p className="kicker">Chapitre {ch} · Quiz · essai {run.n}{passed ? " · déjà réussi" : ""}</p>
      <h2>{CHAPITRES[ch - 1]}</h2>
      <p className="lead">
        {total} questions tirées au hasard, valeurs nouvelles à chaque essai. Il faut un sans-faute pour valider le chapitre.
        Une erreur et l&apos;essai suivant repart de zéro, avec d&apos;autres questions.
      </p>
      <div className="qdots" aria-label={`Question ${Math.min(run.given.length + 1, total)} sur ${total}`}>
        {run.qs.map((q, i) => (
          <span key={i} className={run.given[i] === undefined ? (i === run.given.length ? "cur" : "") : run.given[i] === q.answer ? "good" : "wrong"} />
        ))}
      </div>
      {run.qs.map((q, i) => {
        if (i > run.given.length) return null;
        const a = run.given[i];
        return (
          <div className="qcard" key={`${run.n}-${i}`}>
            <p className="qtext"><span className="qn">{i + 1}</span>{q.question}</p>
            <div className="qopts">
              {q.options.map((o, j) => (
                <button key={j} disabled={a !== undefined} onClick={() => answer(j)}
                  className={a === undefined ? "" : j === q.answer ? "good" : j === a ? "wrong" : ""}>{o}</button>
              ))}
            </div>
            {a !== undefined && <p className={`qexp ${a === q.answer ? "ok" : "bad"}`}>{a === q.answer ? "Juste. " : "Faux. "}{q.explain}</p>}
          </div>
        );
      })}
      {finished && (
        <div className="fiche-foot">
          <p className="qscore">{ok}/{total} bonnes réponses{ok === total ? " · chapitre validé ✓" : ""}</p>
          {ok < total || passed
            ? <button className={ok < total ? "btn pri big" : "btn big"} onClick={start}>{ok < total ? "Nouvel essai, d'autres questions" : "Rejouer pour t'entraîner"}</button>
            : null}
          {ok === total && <Link className="btn pri big" href={nextStep(progress).href}>Étape suivante →</Link>}
        </div>
      )}
    </article>
  );
}
