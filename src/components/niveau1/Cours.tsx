"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { nextStep } from "@/lib/nextStep";
import { useProgress } from "../ProgressProvider";
import { CHAPITRES, FICHES, QUIZ } from "@/content/niveau-1";
import type { Bloc } from "@/content/niveau-1/cours";
import { Rich } from "./ui";
import { access, chapterOpen } from "@/lib/parcours";
import { Lock, Locked } from "../Locked";

type View = number | { quiz: number };
const href = (f: View) => `/niveau/1/cours?f=${typeof f === "number" ? f + 1 : `quiz-${f.quiz}`}`;
const quizOf = (ch: number) => QUIZ.map((q, i) => [q, i] as const).filter(([q]) => q.chapitre === ch);

/** Le cours se lit comme un livret : sommaire à gauche, une fiche à la fois à droite. */
export function Cours() {
  const params = useSearchParams();
  const { progress } = useProgress();
  const f = params.get("f") ?? "";
  const firstUnread = FICHES.findIndex((f, i) => !progress.read.includes(i) && chapterOpen(progress, f.chapitre));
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
        <p className="toc-title">Sommaire · {progress.read.length}/{FICHES.length} fiches lues</p>
        {CHAPITRES.map((title, c) => {
          const ch = c + 1;
          const fiches = FICHES.map((x, i) => [x, i] as const).filter(([x]) => x.chapitre === ch);
          const qs = quizOf(ch);
          const ok = qs.filter(([q, i]) => progress.quiz[i] === q.answer).length;
          const allRead = fiches.every(([, i]) => progress.read.includes(i));
          if (!chapterOpen(progress, ch)) {
            return (
              <details key={ch} className="toc-ch is-locked">
                <summary aria-disabled="true"><span className="toc-chn"><Lock /></span><span>{title}</span></summary>
              </details>
            );
          }
          return (
            <details key={ch} className="toc-ch" open={fiches.some(([, i]) => isCurrent(i)) || isCurrent({ quiz: ch })}>
              <summary><span className="toc-chn">{ch}</span><span>{title}</span>{allRead && ok === qs.length && <span className="done">✓</span>}</summary>
              <ol>
                {fiches.map(([x, i]) => (
                  <li key={i}>
                    <Link href={href(i)} aria-current={isCurrent(i) ? "page" : undefined} className={progress.read.includes(i) ? "read" : ""}>
                      <span className="toc-n">{progress.read.includes(i) ? "✓" : "•"}</span>
                      <span><b>{x.title}</b><small>{x.minutes} min</small></span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href={href({ quiz: ch })} aria-current={isCurrent({ quiz: ch }) ? "page" : undefined} className={ok === qs.length ? "read" : ""}>
                    <span className="toc-n">{ok === qs.length ? "✓" : "?"}</span>
                    <span><b>Quiz du chapitre</b><small>{ok}/{qs.length} justes</small></span>
                  </Link>
                </li>
              </ol>
            </details>
          );
        })}
      </nav>
      {(() => {
        const ch = typeof view === "number" ? FICHES[view].chapitre : view.quiz;
        const a = access(progress, "cours", String(ch));
        if (!a.open) return <Locked after={a.after} what={`Le chapitre « ${CHAPITRES[ch - 1]} »`} />;
        return typeof view === "number" ? <FicheView i={view} /> : <Quiz ch={view.quiz} />;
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

function FicheView({ i }: { i: number }) {
  const { progress, update, award, badge } = useProgress();
  const router = useRouter();
  const f = FICHES[i];
  const done = progress.read.includes(i);
  const sameCh = i + 1 < FICHES.length && FICHES[i + 1].chapitre === f.chapitre;
  const next = sameCh ? href(i + 1) : href({ quiz: f.chapitre });
  const nextLabel = sameCh ? FICHES[i + 1].title : "Quiz du chapitre";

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

function Quiz({ ch }: { ch: number }) {
  const { progress, update, award, badge, toast } = useProgress();
  const items = quizOf(ch);
  const answer = (i: number, j: number) => {
    if (progress.quiz[i] !== undefined) return;
    const quiz = { ...progress.quiz, [i]: j };
    update((p) => ({ ...p, quiz: { ...p.quiz, [i]: j } }));
    if (j === QUIZ[i].answer) award(10, "bonne réponse");
    else toast("Pas tout à fait : lis l'explication");
    if (QUIZ.every((q, k) => quiz[k] === q.answer)) badge("quiz");
  };
  const answered = items.filter(([, i]) => progress.quiz[i] !== undefined).length;
  const ok = items.filter(([q, i]) => progress.quiz[i] === q.answer).length;
  // Refaire n'efface que les réponses fausses de ce chapitre : l'XP des bonnes reste acquise.
  const retry = () => update((p) => ({ ...p, quiz: Object.fromEntries(Object.entries(p.quiz).filter(([k, v]) => QUIZ[+k]?.chapitre !== ch || QUIZ[+k]?.answer === v)) }));

  return (
    <article className="fiche">
      <p className="kicker">Chapitre {ch} · Quiz · {items.length} questions</p>
      <h2>{CHAPITRES[ch - 1]}</h2>
      <p className="lead">Une seule réponse par question. L&apos;explication s&apos;affiche après ta réponse.</p>
      {items.map(([q, i], k) => {
        const a = progress.quiz[i];
        return (
          <div className="qcard" key={i}>
            <p className="qtext"><span className="qn">{k + 1}</span>{q.question}</p>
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
      {answered === items.length && (
        <div className="fiche-foot">
          <p className="qscore">{ok}/{items.length} bonnes réponses</p>
          {ok < items.length
            ? <button className="btn pri big" onClick={retry}>Refaire les questions ratées</button>
            : <Link className="btn pri big" href={nextStep(progress).href}>Étape suivante →</Link>}
        </div>
      )}
    </article>
  );
}
