"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useNaviguer } from "@/lib/navigation";
import { nextStep } from "@/lib/nextStep";
import { useProgress } from "../ProgressProvider";
import type { Bloc, QuizQuestion } from "@/content/niveau-1/cours";
import { QUIZ_SIZE, drawQuiz } from "@/content/quiz/draw";
import { COURS, coursRef } from "@/content/cours";
import { courseOf, quizPassed, withCourse } from "@/lib/progress";
import { Rich } from "./ui";
import { access, chapterOpen } from "@/lib/parcours";
import { Introuvable, Lock, Locked } from "../Locked";
import { hubOrigine, useOrigineCours } from "@/lib/origine";
import { Schema } from "../schemas";
import { Player, type Resultat } from "../lecons/Player";
import { cle, qcmEcran } from "@/lib/carnet";
import { Stars } from "./ui";

type View = number | { quiz: number };
const hrefOf = (level: number) => (f: View) => `/niveau/${level}/cours?f=${typeof f === "number" ? f + 1 : `quiz-${f.quiz}`}`;

/** Le cours se lit comme un livret : sommaire à gauche, une fiche à la fois à droite. */
export function Cours({ level = 1 }: { level?: number }) {
  const params = useSearchParams();
  const { progress } = useProgress();
  const { chapitres: CHAPITRES, fiches: FICHES, order: ORDER } = COURS[level];
  const href = hrefOf(level);
  const course = courseOf(progress, level);
  const f = params.get("f") ?? "";
  const firstUnread = ORDER.find((i) => !course.read.includes(i) && chapterOpen(progress, level, FICHES[i].chapitre)) ?? -1;
  const n = Number(f) - 1;
  const qm = /^quiz(?:-(\d+))?$/.exec(f);
  const view: View = qm ? { quiz: Math.min(Math.max(Number(qm[1] ?? 1), 1), CHAPITRES.length) }
    : n >= 0 && n < FICHES.length ? n : firstUnread >= 0 ? firstUnread : ORDER[0];
  const chVue = typeof view === "number" ? FICHES[view].chapitre : view.quiz;
  const isCurrent = (v: View) => (typeof v === "number" ? v === view : typeof view !== "number" && view.quiz === v.quiz);
  const toc = useRef<HTMLElement>(null);
  const origine = useOrigineCours(hubOrigine("cours", level));
  const router = useNaviguer();
  useEffect(() => {
    toc.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [view]);

  return (
    <div className="reader cours-full">
      <nav className="toc" aria-label="Sommaire du cours" ref={toc}>
        {(() => {
          const lues = ORDER.filter((i) => FICHES[i].chapitre === chVue && !FICHES[i].plus);
          const faites = lues.filter((i) => course.read.includes(i)).length;
          return <>
            <p className="toc-level">Niveau {level} · section {level}.{chVue}</p>
            <p className="toc-title">{faites}/{lues.length} fiches lues</p>
            <span className="meter thin toc-meter"><i style={{ width: `${lues.length ? (faites / lues.length) * 100 : 0}%` }} /></span>
          </>;
        })()}
        {/* Seulement la section ouverte : les autres se choisissent depuis la page Cours. */}
        {CHAPITRES.map((title, c) => {
          const ch = c + 1;
          if (ch !== chVue) return null;
          const fiches = ORDER.map((i) => [FICHES[i], i] as const).filter(([x]) => x.chapitre === ch);
          const quizOk = quizPassed(progress, level, ch);
          const allRead = fiches.every(([x, i]) => x.plus || course.read.includes(i));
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
                      <span><b>{x.ref ? `${x.ref} · ${x.title}` : x.title}</b><small>{x.plus ? "facultatif · " : ""}{x.minutes} min{x.ref && progress.lecons?.[x.ref] ? ` · ${"★".repeat(progress.lecons[x.ref])}` : ""}</small></span>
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
      <div className="cours-main">{(() => {
        // Une adresse qui ne désigne ni une fiche ni le quiz d'une section existante.
        const inconnue = f !== "" && !(n >= 0 && n < FICHES.length) && !(qm && Number(qm[1] ?? 1) >= 1 && Number(qm[1] ?? 1) <= CHAPITRES.length);
        if (inconnue) return <Introuvable what={`Fiche « ${f} »`} />;
        const ch = typeof view === "number" ? FICHES[view].chapitre : view.quiz;
        const a = access(progress, "cours", coursRef(level, ch));
        if (!a.open) return <Locked after={a.after} reason={a.reason} what={`Cours · ${CHAPITRES[ch - 1]}`} />;
        if (typeof view !== "number") return <Quiz key={view.quiz} level={level} ch={view.quiz} onExit={() => router.push(origine.href)} />;
        return FICHES[view].ecrans ? <LeconView key={view} level={level} i={view} onExit={() => router.push(origine.href)} exitLabel={origine.lecon ? `Retour à ${origine.label}` : undefined} /> : <FicheView key={view} level={level} i={view} />;
      })()}</div>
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
    case "astuce":
      return <p className="tip"><b>Astuce.</b> <Rich text={b.text} /></p>;
    case "schema":
      return <Schema id={b.id} legende={b.legende} />;
    case "check":
      return null;
  }
}

/** Question de contrôle au fil de la fiche : on peut se tromper et réessayer, la suite s'ouvre à la bonne réponse. */
function Check({ b, solved, onSolved }: { b: Extract<Bloc, { kind: "check" }>; solved: boolean; onSolved: () => void }) {
  const [tried, setTried] = useState<number[]>([]);
  const pick = (j: number) => {
    if (solved || tried.includes(j)) return;
    setTried([...tried, j]);
    if (j === b.answer) onSolved();
  };
  const wrong = tried.length > 0 && tried[tried.length - 1] !== b.answer && !solved;
  return (
    <div className={`check${solved ? " is-solved" : ""}`}>
      <p className="check-title">Vérifie que tu as compris</p>
      <p className="qtext"><Rich text={b.question} /></p>
      <div className="qopts">
        {b.options.map((o, j) => (
          <button key={j} disabled={solved || tried.includes(j)} onClick={() => pick(j)}
            className={solved && j === b.answer ? "good" : tried.includes(j) && j !== b.answer ? "wrong" : ""}>{o}</button>
        ))}
      </div>
      {wrong && <p className="qexp bad">Pas tout à fait. Relis le passage au-dessus et essaie une autre réponse.</p>}
      {solved && <p className="qexp ok">Juste. <Rich text={b.explain} /></p>}
    </div>
  );
}

/** Une leçon interactive : le lecteur plein écran, ouvert d'office. */
function LeconView({ level, i, onExit, exitLabel }: { level: number; i: number; onExit: () => void; exitLabel?: string }) {
  const { progress, update, award, badge } = useProgress();
  const router = useNaviguer();
  const { chapitres: CHAPITRES, fiches: FICHES, order: ORDER } = COURS[level];
  const href = hrefOf(level);
  const f = FICHES[i];
  const ecrans = f.ecrans ?? [];
  const ref = f.ref ?? String(i);
  const read = courseOf(progress, level).read;
  const done = read.includes(i);
  const best = progress.lecons?.[ref] ?? 0;
  const pos = ORDER.indexOf(i);
  const after = ORDER[pos + 1];
  const prev = pos > 0 ? ORDER[pos - 1] : undefined;
  const sameCh = after !== undefined && FICHES[after].chapitre === f.chapitre;
  const count = (k: string) => ecrans.filter((e) => e.k === k).length;
  const exos = count("qcm") + count("calcul");

  const finish = (r: Resultat) => {
    update((p) => {
      const q = withCourse(p, level, (c) => ({ ...c, read: c.read.includes(i) ? c.read : [...c.read, i] }));
      return { ...q, lecons: { ...(q.lecons ?? {}), [ref]: Math.max(q.lecons?.[ref] ?? 0, r.etoiles) } };
    });
    if (!done) award(15 + 5 * r.etoiles, `leçon ${ref}`, "cours");
    else if (r.etoiles > best) award(5 * (r.etoiles - best), `leçon ${ref} améliorée`, "cours");
    if (!done && level === 1 && read.length + 1 >= FICHES.length) badge("fiches");
  };
  const next = sameCh
    ? { label: `Leçon suivante : ${FICHES[after].ref ?? ""} ${FICHES[after].title}`, go: () => router.push(href(after)) }
    : { label: "Quiz de la section", go: () => router.push(href({ quiz: f.chapitre })) };

  // Plus de fiche de présentation : la leçon s'ouvre directement, en plein écran. Fermer ramène d'où l'on vient.
  return <Player key={i} lecon={{ ref, section: f.chapitre, title: f.title, minutes: f.minutes, goal: f.goal, ecrans }} onClose={onExit} closeLabel={exitLabel} onFinish={finish} next={next} libre={!!progress.sandbox} href={href(i)} />;
}

function FicheView({ level, i }: { level: number; i: number }) {
  const { progress, update, award, badge } = useProgress();
  const router = useNaviguer();
  const { chapitres: CHAPITRES, fiches: FICHES, order: ORDER } = COURS[level];
  const href = hrefOf(level);
  const f = FICHES[i];
  const read = courseOf(progress, level).read;
  const done = read.includes(i);
  const pos = ORDER.indexOf(i);
  const prev = pos > 0 ? ORDER[pos - 1] : undefined;
  const after = ORDER[pos + 1];
  const sameCh = after !== undefined && FICHES[after].chapitre === f.chapitre;
  const next = sameCh ? href(after) : href({ quiz: f.chapitre });
  const nextLabel = sameCh ? FICHES[after].title : "Quiz du chapitre";
  // Questions de contrôle : la fiche se dévoile au fur et à mesure. Une fiche déjà lue s'affiche en entier.
  const checks = f.blocs.flatMap((b, k) => (b.kind === "check" ? [k] : []));
  const [solved, setSolved] = useState(0);
  const allSolved = done || solved >= checks.length;
  const shown = allSolved ? f.blocs.length : checks[solved] + 1;

  const markRead = () => {
    if (!done) {
      update((p) => withCourse(p, level, (c) => ({ ...c, read: c.read.includes(i) ? c.read : [...c.read, i] })));
      award(10, "fiche lue", "cours");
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
      {f.blocs.slice(0, shown).map((b, k) =>
        b.kind === "check"
          ? <Check key={k} b={b} solved={done || checks.indexOf(k) < solved} onSolved={() => setSolved((n) => n + 1)} />
          : <Block key={k} b={b} />)}
      {allSolved ? (
        <>
          <div className="retenir">
            <p className="ex-title">À retenir</p>
            <ul>{f.retenir.map((t, k) => <li key={k}><Rich text={t} /></li>)}</ul>
          </div>
          <div className="fiche-foot">
            {prev !== undefined ? <Link className="btn" href={href(prev)}>← {FICHES[prev].title}</Link> : <span />}
            <button className="btn pri big" onClick={markRead}>
              {done ? `Suivant : ${nextLabel} →` : `J'ai compris · +10 XP →`}
            </button>
          </div>
        </>
      ) : (
        <p className="check-more muted">La suite de la fiche s&apos;ouvre quand tu as trouvé la bonne réponse · {solved}/{checks.length}</p>
      )}
    </article>
  );
}

/**
 * Le quiz du chapitre, au format des leçons : plein écran, une question par écran, sans défilement.
 * Une seule réponse par question ; il faut un sans-faute pour valider le chapitre.
 */
function Quiz({ level, ch, onExit }: { level: number; ch: number; onExit: () => void }) {
  const { progress, update, award, badge, toast, erreur, corrige } = useProgress();
  const { chapitres: CHAPITRES } = COURS[level];
  const passed = quizPassed(progress, level, ch);
  const [run, setRun] = useState<{ qs: QuizQuestion[]; given: number[]; n: number; idx: number; started: boolean } | null>(null);
  const start = () => setRun({ qs: drawQuiz(level, ch), given: [], n: (run?.n ?? 0) + 1, idx: 0, started: true });
  // Le tirage se fait côté navigateur, au premier affichage et à chaque nouvel essai.
  useEffect(() => { setRun({ qs: drawQuiz(level, ch), given: [], n: 1, idx: 0, started: false }); }, [level, ch]);
  const top = useRef<HTMLDivElement>(null);

  const total = run?.qs.length ?? 0;
  const idx = run?.idx ?? 0;
  const finished = !!run && run.started && run.idx >= total;
  const q = run && !finished ? run.qs[idx] : undefined;
  const a = run?.given[idx];
  const ok = run ? run.qs.filter((x, i) => run.given[i] === x.answer).length : 0;
  const fautes = run ? run.given.filter((g, i) => g !== run.qs[i].answer).length : 0;

  const answer = (j: number) => {
    if (!run || !q || a !== undefined || j < 0 || j >= q.options.length) return;
    const given = [...run.given, j];
    setRun({ ...run, given });
    const key = `quiz:${level}.${ch}:${cle(q.question)}`;
    if (j === q.answer) { if (!passed) award(10, "bonne réponse", "cours"); corrige(key); }
    else {
      toast("Raté : l'essai est perdu, mais lis bien l'explication");
      erreur(key, { kind: "lecon", titre: `Quiz ${level}.${ch} · ${CHAPITRES[ch - 1]}`, detail: q.question, fix: `${q.options[q.answer]}. ${q.explain}`, href: hrefOf(level)({ quiz: ch }), ecran: qcmEcran(q) });
    }
    if (given.length === total) {
      const perfect = run.qs.every((x, i) => given[i] === x.answer);
      if (perfect && !passed) {
        update((p) => withCourse(p, level, (c) => ({ ...c, passed: [...(c.passed ?? []), ch] })));
        award(30, "quiz sans faute", "cours");
        if (level === 1 && COURS[1].chapitres.every((_, c) => c + 1 === ch || quizPassed(progress, 1, c + 1))) badge("quiz");
      }
    }
  };
  const go = () => {
    if (!run) return;
    if (!run.started) { setRun({ ...run, started: true }); return; }
    if (a === undefined || finished) return;
    setRun({ ...run, idx: run.idx + 1 });
  };

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") { onExit(); return; }
      const t = ev.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      if (t && t.tagName === "BUTTON" && ev.key === "Enter") return;
      if (ev.key === "ArrowRight" || ev.key === "Enter") { ev.preventDefault(); go(); return; }
      // Touches 1 à 4 (ou A à D) : choisir une réponse.
      const k = /^[1-9]$/.test(ev.key) ? Number(ev.key) - 1 : /^[a-d]$/i.test(ev.key) ? ev.key.toLowerCase().charCodeAt(0) - 97 : -1;
      if (k >= 0 && run?.started) answer(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);
  useEffect(() => { top.current?.scrollTo({ top: 0 }); top.current?.focus({ preventScroll: true }); }, [idx, run?.n, run?.started]);

  const ref = `${level}.${ch}`;
  return (
    <div className="lp lp-quiz" role="dialog" aria-modal="true" aria-label={`Quiz ${ref} · ${CHAPITRES[ch - 1]}`}>
      <header className="lp-top">
        <span className="lp-ref">Quiz {ref}</span>
        <b className="lp-title">{CHAPITRES[ch - 1]}</b>
        <div className="lp-seg" aria-label={run ? `Question ${Math.min(idx + 1, total)} sur ${total}` : undefined}>
          {run?.qs.map((x, i) => (
            <i key={i} className={run.given[i] === undefined ? (run.started && i === idx ? "cur" : "") : run.given[i] === x.answer ? "good" : "wrong"} />
          ))}
        </div>
        <span className="lp-err" title="Essai en cours">essai {run?.n ?? 1} · {fautes === 0 ? "sans faute" : `${fautes} erreur${fautes > 1 ? "s" : ""}`}</span>
        <button className="lp-x" onClick={onExit} aria-label="Fermer le quiz"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" /></svg></button>
      </header>

      <div className="lp-body" ref={top} tabIndex={-1}>
        {!run ? <p className="muted">Tirage des questions…</p>
          : !run.started ? (
            <div className="lp-fin">
              <p className="lp-chip k-qcm">Quiz du chapitre {ref}{passed ? " · déjà réussi" : ""}</p>
              <h2>{CHAPITRES[ch - 1]}</h2>
              <p className="lp-q">{total} questions tirées au hasard, valeurs nouvelles à chaque essai.</p>
              <ul className="lp-bilan">
                <li>Une seule réponse par question : pas de seconde chance.</li>
                <li>Il faut un <b>sans-faute</b> pour valider le chapitre.</li>
                <li>Une erreur et l&apos;essai suivant repart de zéro, avec d&apos;autres questions.</li>
              </ul>
              <div className="lp-fin-act"><button className="btn pri big" onClick={go} autoFocus>Commencer le quiz →</button></div>
            </div>
          ) : finished ? (
            <div className="lp-fin">
              <p className="lp-chip k-bilan">Quiz {ref} terminé</p>
              <h2>{CHAPITRES[ch - 1]}</h2>
              <p className={`lp-score${ok === total ? " ok" : ""}`}>{ok}/{total}</p>
              <p className="muted">
                {ok === total ? (passed ? "Sans faute. Chapitre validé ✓" : "Sans faute. Chapitre validé ✓ · +30 XP")
                  : `${total - ok} erreur${total - ok > 1 ? "s" : ""}. Il faut un sans-faute : relance un essai, les questions changent.`}
              </p>
              {ok < total && (
                <ul className="lp-bilan">
                  {run.qs.map((x, i) => run.given[i] !== x.answer && <li key={i}><Rich text={x.question} /> <b>{x.options[x.answer]}</b></li>)}
                </ul>
              )}
              <div className="lp-fin-act">
                {(ok < total || passed) && <button className={ok < total ? "btn pri big" : "btn big"} onClick={start} autoFocus={ok < total}>{ok < total ? "Nouvel essai, d'autres questions" : "Rejouer pour t'entraîner"}</button>}
                {ok === total && <Link className="btn pri big" href={nextStep(progress).href} autoFocus>Étape suivante →</Link>}
              </div>
            </div>
          ) : q && (
            <section className="lp-screen" key={`${run.n}-${idx}`}>
              <div className="lp-txt">
                <p className="lp-chip k-qcm">Question {idx + 1}/{total}</p>
                <p className="lp-q"><Rich text={q.question} /></p>
                <div className="qopts lp-opts">
                  {q.options.map((o, j) => (
                    <button key={j} disabled={a !== undefined} onClick={() => answer(j)}
                      className={a === undefined ? "" : j === q.answer ? "good" : j === a ? "wrong" : ""}><Rich text={o} /></button>
                  ))}
                </div>
                {a !== undefined && <p className={`qexp ${a === q.answer ? "ok" : "bad"}`}><b>{a === q.answer ? "Juste." : "Faux."}</b> <Rich text={q.explain} /></p>}
              </div>
            </section>
          )}
      </div>

      {run?.started && !finished && (
        <footer className="lp-foot">
          <span className="lp-kind">Quiz · {passed ? "déjà réussi" : "sans-faute exigé"}</span>
          <span className="lp-kind">{idx + 1}/{total}</span>
          <button className="btn pri big" onClick={go} disabled={a === undefined}>
            {a === undefined ? "Choisis une réponse" : idx === total - 1 ? "Voir le résultat ✓" : "Question suivante →"}
          </button>
        </footer>
      )}
    </div>
  );
}
