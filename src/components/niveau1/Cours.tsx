"use client";

import { RADIO_MODULES } from "@/content/lecons/niveau-1/radio";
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
import { hubOrigine, useOrigine } from "@/lib/origine";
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
  const isCurrent = (v: View) => (typeof v === "number" ? v === view : typeof view !== "number" && view.quiz === v.quiz);
  const toc = useRef<HTMLElement>(null);
  const origine = useOrigine(hubOrigine("cours", level));
  useEffect(() => {
    toc.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [view]);

  return (
    <div className="reader cours-full">
      <nav className="toc" aria-label="Sommaire du cours" ref={toc}>
        <Link href={origine.href} className="back-arrow"><span aria-hidden>←</span> {origine.label}</Link>
        <p className="toc-level">Niveau {level} · cours</p>
        <p className="toc-title">Suivi · {course.read.length}/{FICHES.length} fiches lues</p>
        <span className="meter thin toc-meter"><i style={{ width: `${(course.read.length / FICHES.length) * 100}%` }} /></span>
        {CHAPITRES.map((title, c) => {
          const ch = c + 1;
          const fiches = ORDER.map((i) => [FICHES[i], i] as const).filter(([x]) => x.chapitre === ch);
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
                      <span><b>{x.ref ? `${x.ref} · ${x.title}` : x.title}</b><small>{x.minutes} min{x.ref && progress.lecons?.[x.ref] ? ` · ${"★".repeat(progress.lecons[x.ref])}` : ""}</small></span>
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
        const ch = typeof view === "number" ? FICHES[view].chapitre : view.quiz;
        const a = access(progress, "cours", coursRef(level, ch));
        if (!a.open) return <Locked after={a.after} reason={a.reason} what={`Le chapitre « ${CHAPITRES[ch - 1]} »`} />;
        if (typeof view !== "number") return <Quiz level={level} ch={view.quiz} />;
        return FICHES[view].ecrans ? <LeconView key={view} level={level} i={view} auto /> : <FicheView key={view} level={level} i={view} />;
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

/** Une leçon interactive : sa carte de présentation, et le lecteur plein écran quand on la lance. */
function LeconView({ level, i, auto }: { level: number; i: number; auto: boolean }) {
  const { progress, update, award, badge } = useProgress();
  const router = useRouter();
  const { chapitres: CHAPITRES, fiches: FICHES, order: ORDER } = COURS[level];
  const href = hrefOf(level);
  const f = FICHES[i];
  const ecrans = f.ecrans ?? [];
  const ref = f.ref ?? String(i);
  const [open, setOpen] = useState(auto);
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
    : { label: "Quiz de la section", go: () => { setOpen(false); router.push(href({ quiz: f.chapitre })); } };

  return (
    <div className="lecon-col">
    {level === 1 && <RadioPanel />}
    <article className="fiche lecon-card">
      <p className="kicker">Section {f.chapitre} · {CHAPITRES[f.chapitre - 1]} · {f.minutes} min{done && <span className="done"> · faite ✓</span>}</p>
      <h2><span className="lp-ref">{ref}</span> {f.title}</h2>
      <p className="lead">{f.goal}</p>
      <div className="lr" style={{ margin: "18px 0" }}>
        <div><span>Écrans</span><b>{ecrans.length}</b></div>
        <div><span>Exercices</span><b>{exos}</b></div>
        <div><span>Mini-labos</span><b>{count("labo")}</b></div>
        <div><span>Meilleur score</span><b>{best ? <Stars n={best} /> : "—"}</b></div>
      </div>
      <ul className="fl">
        {ecrans.filter((e) => e.k === "notion" || e.k === "labo" || e.k === "radio").map((e, k) => (
          <li key={k}>{e.k === "labo" ? "Labo · " : e.k === "radio" ? "Radio · " : ""}{"titre" in e ? e.titre : ""}</li>
        ))}
      </ul>
      <div className="fiche-foot">
        {prev !== undefined ? <Link className="btn" href={href(prev)}>← {FICHES[prev].ref} {FICHES[prev].title}</Link> : <span />}
        <button className="btn pri big" onClick={() => setOpen(true)}>{done ? "Refaire la leçon" : "Commencer la leçon"} · plein écran</button>
      </div>
      {done && <p className="muted" style={{ textAlign: "right" }}><Link href={sameCh ? href(after) : href({ quiz: f.chapitre })}>{sameCh ? `Passer à ${FICHES[after].ref} ${FICHES[after].title}` : "Passer au quiz de la section"} →</Link></p>}
      {open && <Player key={i} lecon={{ ref, section: f.chapitre, title: f.title, minutes: f.minutes, goal: f.goal, ecrans }} onClose={() => setOpen(false)} onFinish={finish} next={next} libre={!!progress.sandbox} href={href(i)} />}
    </article>
    </div>
  );
}

/** Fil rouge du niveau 1 : battre le boss d'une section installe un module de la radio AM ; les dix réunis ouvrent la certification. */
function RadioPanel() {
  const { progress } = useProgress();
  const fait = (s: number) => !!progress.bosses?.[`1.${s}`];
  const n = RADIO_MODULES.filter((m) => fait(m.section)).length;
  const certif = !!progress.certificates.niveau1;
  return (
    <section className="radio-panel" aria-label="Ta radio AM">
      <div className="radio-head">
        <h3>Ta radio AM <span>{n}/{RADIO_MODULES.length} modules</span></h3>
        <p className="muted small">Bats le boss d'une section pour installer son module. Les dix réunis ouvrent la certification : assembler la radio complète.</p>
      </div>
      <div className="radio-mods">
        {RADIO_MODULES.map((m) => <Link key={m.section} href={`/niveau/1/boss?c=${m.section}`} className={fait(m.section) ? "on" : undefined}><b>{m.section}</b>{m.nom}</Link>)}
      </div>
      <Link className={`btn${n === RADIO_MODULES.length && !certif ? " pri" : ""}`} href="/niveau/1/missions?m=radio-complete">
        {certif ? "Radio assemblée · niveau 1 certifié ✓" : n === RADIO_MODULES.length ? "Assembler ta radio · certification" : `Certification : encore ${RADIO_MODULES.length - n} module${RADIO_MODULES.length - n > 1 ? "s" : ""}`}
      </Link>
    </section>
  );
}

function FicheView({ level, i }: { level: number; i: number }) {
  const { progress, update, award, badge } = useProgress();
  const router = useRouter();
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

function Quiz({ level, ch }: { level: number; ch: number }) {
  const { progress, update, award, badge, toast, erreur, corrige } = useProgress();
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
