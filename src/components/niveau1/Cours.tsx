"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useProgress } from "../ProgressProvider";
import { FICHES, QUIZ } from "@/content/niveau-1";
import type { Bloc } from "@/content/niveau-1/cours";
import { Rich } from "./ui";

const href = (f: number | "quiz") => `/niveau/1/cours?f=${f === "quiz" ? "quiz" : f + 1}`;

/** Le cours se lit comme un livret : sommaire à gauche, une fiche à la fois à droite. */
export function Cours() {
  const params = useSearchParams();
  const { progress } = useProgress();
  const f = params.get("f");
  const firstUnread = FICHES.findIndex((_, i) => !progress.read.includes(i));
  const n = f ? Number(f) - 1 : NaN;
  const view: number | "quiz" = f === "quiz" ? "quiz" : n >= 0 && n < FICHES.length ? n : firstUnread >= 0 ? firstUnread : 0;
  const quizOk = QUIZ.filter((q, i) => progress.quiz[i] === q.answer).length;
  // Sur mobile, le sommaire défile à l'horizontale : on y garde la fiche ouverte visible.
  const toc = useRef<HTMLElement>(null);
  useEffect(() => {
    toc.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [view]);

  return (
    <div className="reader">
      <nav className="toc" aria-label="Sommaire du cours" ref={toc}>
        <p className="toc-title">Sommaire</p>
        <ol>
          {FICHES.map((x, i) => (
            <li key={i}>
              <Link href={href(i)} aria-current={view === i ? "page" : undefined} className={progress.read.includes(i) ? "read" : ""}>
                <span className="toc-n">{progress.read.includes(i) ? "✓" : i + 1}</span>
                <span><b>{x.title}</b><small>{x.minutes} min</small></span>
              </Link>
            </li>
          ))}
          <li>
            <Link href={href("quiz")} aria-current={view === "quiz" ? "page" : undefined} className={quizOk === QUIZ.length ? "read" : ""}>
              <span className="toc-n">{quizOk === QUIZ.length ? "✓" : "?"}</span>
              <span><b>Quiz</b><small>{quizOk}/{QUIZ.length} justes</small></span>
            </Link>
          </li>
        </ol>
      </nav>
      {view === "quiz" ? <Quiz /> : <FicheView i={view} />}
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

function FicheView({ i }: { i: number }) {
  const { progress, update, award, badge } = useProgress();
  const router = useRouter();
  const f = FICHES[i];
  const done = progress.read.includes(i);
  const next = i + 1 < FICHES.length ? href(i + 1) : href("quiz");
  const nextLabel = i + 1 < FICHES.length ? FICHES[i + 1].title : "Quiz";

  const markRead = () => {
    if (!done) {
      update((p) => ({ ...p, read: p.read.includes(i) ? p.read : [...p.read, i] }));
      award(10, "fiche lue");
      if (progress.read.length + 1 >= FICHES.length) badge("fiches");
    }
    router.push(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <article className="fiche">
      <p className="kicker">Fiche {i + 1} sur {FICHES.length} · {f.minutes} min de lecture{done && <span className="done"> · lue ✓</span>}</p>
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

function Quiz() {
  const { progress, update, award, badge, toast } = useProgress();
  const answer = (i: number, j: number) => {
    if (progress.quiz[i] !== undefined) return;
    const quiz = { ...progress.quiz, [i]: j };
    update((p) => ({ ...p, quiz: { ...p.quiz, [i]: j } }));
    if (j === QUIZ[i].answer) award(10, "bonne réponse");
    else toast("Pas tout à fait : lis l'explication");
    if (QUIZ.every((q, k) => quiz[k] === q.answer)) badge("quiz");
  };
  const answered = QUIZ.filter((_, i) => progress.quiz[i] !== undefined).length;
  const ok = QUIZ.filter((q, i) => progress.quiz[i] === q.answer).length;
  // Recommencer n'efface que les réponses fausses : l'XP des bonnes reste acquise.
  const retry = () => update((p) => ({ ...p, quiz: Object.fromEntries(Object.entries(p.quiz).filter(([k, v]) => QUIZ[+k]?.answer === v)) }));

  return (
    <article className="fiche">
      <p className="kicker">Quiz · {QUIZ.length} questions</p>
      <h2>Vérifie tes bases</h2>
      <p className="lead">Une seule réponse par question. L&apos;explication s&apos;affiche après ta réponse.</p>
      {QUIZ.map((q, i) => {
        const a = progress.quiz[i];
        return (
          <div className="qcard" key={i}>
            <p className="qtext"><span className="qn">{i + 1}</span>{q.question}</p>
            <div className="qopts">
              {q.options.map((o, j) => (
                <button key={j} disabled={a !== undefined} onClick={() => answer(i, j)}
                  className={a === undefined ? "" : j === q.answer ? "good" : j === a ? "wrong" : ""}>{o}</button>
              ))}
            </div>
            {a !== undefined && <p className={`qexp ${a === q.answer ? "ok" : "bad"}`}>{a === q.answer ? "Juste. " : "Faux. "}{q.explain}</p>}
          </div>
        );
      })}
      {answered === QUIZ.length && (
        <div className="fiche-foot">
          <p className="qscore">{ok}/{QUIZ.length} bonnes réponses</p>
          {ok < QUIZ.length
            ? <button className="btn pri big" onClick={retry}>Refaire les questions ratées</button>
            : <Link className="btn pri big" href="/niveau/1/atelier">Passer à l&apos;atelier →</Link>}
        </div>
      )}
    </article>
  );
}
