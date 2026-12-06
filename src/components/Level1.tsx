"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bench, Readout, formatMilliamps, type MeterMode } from "./Bench";
import { useProgress } from "./ProgressProvider";
import { readBench, type BenchConfig } from "@/engine/bench";
import { E12, colorBands, formatOhms } from "@/engine/e12";
import { LEDS, LED_COLORS, type LedColor } from "@/engine/leds";
import { gradeMission, missionBench, type Grade } from "@/engine/mission";
import { checkAnswer, generateQuestion, type DefiQuestion } from "@/engine/defi";
import { FICHES, MISSIONS, QUIZ } from "@/content/niveau-1";

type Tab = "cours" | "atelier" | "missions" | "defi";
const TABS: [Tab, string][] = [["cours", "Cours"], ["atelier", "Atelier"], ["missions", "Missions"], ["defi", "Défi"]];
const isTab = (x: string | undefined): x is Tab => TABS.some(([k]) => k === x);
const SOURCES = [
  { v: 3, n: "2 piles AA · 3 V" },
  { v: 5, n: "USB · 5 V" },
  { v: 9, n: "Pile · 9 V" },
  { v: 12, n: "Bloc · 12 V" },
];
const I100 = E12.indexOf(100);
const fr = (x: number, d = 0) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });

interface AtelierState {
  volts: number;
  ledColor: LedColor;
  ledCount: 1 | 2 | 3;
  ri: number;
  noR: boolean;
  reversed: boolean;
  closed: boolean;
  mode: MeterMode;
  burnt: boolean;
  peak: number;
}

export function Level1() {
  const path = usePathname();
  const seg = path.split("/").at(-1);
  const tab: Tab = isTab(seg) ? seg : "atelier";
  const [atelier, setAtelier] = useState<AtelierState>({
    volts: 9, ledColor: "rouge", ledCount: 1, ri: E12.indexOf(470), noR: false, reversed: false, closed: true, mode: "A", burnt: false, peak: 0,
  });
  const [mi, setMi] = useState(0);
  const [msel, setMsel] = useState<Record<string, number>>({});
  const [mrev, setMrev] = useState<Record<string, boolean>>({});
  const [grade, setGrade] = useState<Grade | null>(null);

  const mission = MISSIONS[mi];
  const missionRi = msel[mission.id] ?? I100;

  const atelierConfig: BenchConfig = {
    volts: atelier.volts, ledColor: atelier.ledColor, ledCount: atelier.ledCount,
    ohms: atelier.noR ? null : E12[atelier.ri], reversed: atelier.reversed, closed: atelier.closed,
  };
  const missionConfig = missionBench(mission, { ohms: E12[missionRi], reversed: !!mrev[mission.id] }, grade !== null);

  const inMission = tab === "missions";
  const config = inMission ? missionConfig : atelierConfig;
  const reading = useMemo(() => readBench(config), [JSON.stringify(config)]); // eslint-disable-line react-hooks/exhaustive-deps
  const burnt = inMission ? !!grade && reading.burnt : atelier.burnt;
  const on = config.closed && !burnt;

  const { badge, bump, toast, progress, loaded } = useProgress();

  // Les missions s'ouvrent sur la première qui n'a pas encore 2 étoiles.
  const pickedMission = useRef(false);
  useEffect(() => {
    if (!loaded || pickedMission.current) return;
    pickedMission.current = true;
    const i = MISSIONS.findIndex((m) => (progress.missions[m.id] ?? 0) < 2);
    if (i > 0) setMi(i);
  }, [loaded, progress.missions]);

  // L'atelier réagit en direct : une LED trop alimentée grille.
  useEffect(() => {
    if (inMission || atelier.burnt || !atelier.closed) return;
    if (reading.burnt) {
      const peak = reading.current;
      setAtelier((a) => ({ ...a, burnt: true, peak }));
      toast(`La LED a grillé : ${formatMilliamps(peak)} pour 30 mA maximum`);
      badge("grille");
      bump("ledsBurnt");
    } else if (reading.lit) {
      badge("lumiere");
      if (atelier.ledCount === 3) badge("serie");
    }
  }, [reading, inMission, atelier.burnt, atelier.closed, atelier.ledCount, badge, bump, toast]);

  return (
    <>
      <div className="head">
        <div>
          <h1>Niveau 1 · Allumer une LED sans la griller</h1>
          <p className="muted">Loi d&apos;Ohm, puissance et résistance de limitation, sur un vrai banc de test.</p>
        </div>
        <nav className="tabs" aria-label="Sections du niveau 1">
          {TABS.map(([k, t]) => (
            <Link key={k} href={`/niveau/1/${k}`} aria-current={tab === k ? "page" : undefined}>{t}</Link>
          ))}
        </nav>
      </div>
      <div className="grid">
        <div className="bench">
          <Bench
            config={config}
            reading={reading}
            burnt={burnt}
            mode={inMission ? "A" : atelier.mode}
            onToggleSwitch={inMission ? undefined : () => setAtelier((a) => ({ ...a, closed: !a.closed }))}
          />
          <Readout reading={reading} on={on} />
        </div>
        <div className="side">
          {tab === "cours" && <Cours />}
          {tab === "atelier" && <Atelier s={atelier} set={setAtelier} />}
          {tab === "missions" && (
            <Missions
              mi={mi}
              setMi={(i) => { setMi(i); setGrade(null); }}
              ri={missionRi}
              setRi={(ri) => { setMsel((m) => ({ ...m, [mission.id]: ri })); setGrade(null); }}
              reversed={!!mrev[mission.id]}
              toggleRev={() => { setMrev((m) => ({ ...m, [mission.id]: !m[mission.id] })); setGrade(null); }}
              grade={grade}
              setGrade={setGrade}
            />
          )}
          {tab === "defi" && <Defi />}
        </div>
      </div>
    </>
  );
}

function Seg<T extends string | number>({ items, value, onPick }: { items: [T, string][]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="seg">
      {items.map(([v, t]) => (
        <button key={String(v)} aria-pressed={v === value} onClick={() => onPick(v)}>{t}</button>
      ))}
    </div>
  );
}

function ResistorPicker({ ri, onChange, disabled }: { ri: number; onChange: (ri: number) => void; disabled?: boolean }) {
  return (
    <div className="ctl">
      <label className="lab" htmlFor="r">Résistance (série E12, 0,25 W)</label>
      <div className="rrow">
        <input type="range" id="r" min={0} max={E12.length - 1} value={ri} disabled={disabled} onChange={(e) => onChange(+e.target.value)} />
        <span className="rval">{formatOhms(E12[ri])}</span>
      </div>
      <div className="code">{colorBands(E12[ri]).map((c, i) => <i key={i} style={{ background: c }} />)}</div>
    </div>
  );
}

function Atelier({ s, set }: { s: AtelierState; set: React.Dispatch<React.SetStateAction<AtelierState>> }) {
  const patch = (p: Partial<AtelierState>) => set((a) => ({ ...a, ...p }));
  const cfg: BenchConfig = { volts: s.volts, ledColor: s.ledColor, ledCount: s.ledCount, ohms: s.noR ? null : E12[s.ri], reversed: s.reversed, closed: true };
  const r = readBench(cfg);
  const led = LEDS[s.ledColor];
  const vf = led.forwardVolts * s.ledCount;
  const R = s.noR ? 0 : E12[s.ri];
  const ma = r.current * 1000;
  let status: [string, string];
  if (s.burnt) status = ["bad", `LED grillée (${formatMilliamps(s.peak)} au moment du claquage). Remplace-la.`];
  else if (!s.closed) status = ["warn", "Interrupteur ouvert : aucun courant."];
  else if (s.reversed) status = ["bad", "LED montée à l'envers : la jonction bloque, aucun courant."];
  else if (!r.lit) status = ["warn", `Courant trop faible : la LED reste éteinte. La source doit dépasser ${fr(vf, 1)} V.`];
  else if (r.overloaded) status = ["bad", `Résistance surchargée : ${fr(r.resistorPower * 1000)} mW pour 250 mW maximum.`];
  else if (ma > 20) status = ["warn", `${formatMilliamps(r.current)} : au-delà de 20 mA, la LED chauffe et vieillit vite.`];
  else status = ["ok", `Fonctionnement correct : ${formatMilliamps(r.current)}.`];

  return (
    <>
      <h2>Atelier libre</h2>
      <p className="muted">Tout est recalculé en direct. Essaie de faire griller la LED pour voir.</p>
      <div className="ctl"><span className="lab">Source</span><Seg items={SOURCES.map((x) => [x.v, x.n])} value={s.volts} onPick={(v) => patch({ volts: v })} /></div>
      <div className="ctl"><span className="lab">LED</span><Seg items={LED_COLORS.map((c) => [c, LEDS[c].name])} value={s.ledColor} onPick={(v) => patch({ ledColor: v })} /></div>
      <div className="ctl"><span className="lab">LED en série</span><Seg items={[[1, "1"], [2, "2"], [3, "3"]]} value={s.ledCount} onPick={(v) => patch({ ledCount: v as 1 | 2 | 3 })} /></div>
      <ResistorPicker ri={s.ri} disabled={s.noR} onChange={(ri) => patch({ ri })} />
      <div className="ctl seg">
        <button aria-pressed={s.noR} onClick={() => patch({ noR: !s.noR })}>Sans résistance</button>
        <button aria-pressed={s.reversed} onClick={() => patch({ reversed: !s.reversed })}>Retourner la LED</button>
        <button aria-pressed={s.closed} onClick={() => patch({ closed: !s.closed })}>Interrupteur {s.closed ? "fermé" : "ouvert"}</button>
        {s.burnt && <button className="btn pri" onClick={() => patch({ burnt: false, peak: 0 })}>Remplacer la LED</button>}
      </div>
      <div className="ctl"><span className="lab">Multimètre</span><Seg items={[["A", "Courant"], ["VR", "Tension R"], ["VL", "Tension LED"]]} value={s.mode} onPick={(v) => patch({ mode: v })} /></div>
      <div className="calc">
        <div>I = (U − Uf) / R = ({s.volts} − {s.ledCount > 1 ? `${s.ledCount} × ` : ""}{fr(led.forwardVolts, 1)}) / {R} ≈ <b>{formatMilliamps(Math.max(0, s.volts - vf) / Math.max(R, 1))}</b></div>
        <div>P<sub>R</sub> = R × I² = <b>{fr(r.resistorPower * 1000)} mW</b> (limite 250 mW)</div>
      </div>
      <div className={`st ${status[0]}`}>{status[1]}</div>
    </>
  );
}

const Stars = ({ n }: { n: number }) => (
  <span className="stars" aria-label={`${n} étoiles sur 3`}>{"★".repeat(n)}<s>{"★".repeat(3 - n)}</s></span>
);

function Missions(props: {
  mi: number; setMi: (i: number) => void; ri: number; setRi: (ri: number) => void;
  reversed: boolean; toggleRev: () => void; grade: Grade | null; setGrade: (g: Grade) => void;
}) {
  const { progress, update, award, badge, bump } = useProgress();
  const m = MISSIONS[props.mi];
  const led = LEDS[m.setup.ledColor];

  const test = () => {
    const tryNumber = (progress.tries[m.id] ?? 0) + 1;
    const g = gradeMission(m, { ohms: E12[props.ri], reversed: props.reversed, tryNumber });
    props.setGrade(g);
    const prev = progress.missions[m.id] ?? 0;
    const missions = { ...progress.missions, [m.id]: Math.max(prev, g.stars) };
    update((p) => ({ ...p, tries: { ...p.tries, [m.id]: tryNumber }, missions: { ...p.missions, [m.id]: Math.max(p.missions[m.id] ?? 0, g.stars) } }));
    if (g.stars > prev) award((g.stars - prev) * m.xpPerStar, `mission ${m.title}`);
    if (g.stars >= 1) badge("lumiere");
    if (g.stars === 3) badge("parfait");
    bump("missionAttempts");
    if (g.reading.burnt) {
      badge("grille");
      bump("ledsBurnt");
    }
    if (MISSIONS.every((x) => (missions[x.id] ?? 0) >= 2)) badge("mainsure");
  };

  return (
    <>
      <h2>Missions</h2>
      <div className="mlist">
        {MISSIONS.map((x, i) => (
          <button key={x.id} aria-pressed={i === props.mi} onClick={() => props.setMi(i)}>
            <span>{x.title}</span>
            <Stars n={progress.missions[x.id] ?? 0} />
          </button>
        ))}
      </div>
      <div className="brief">
        <h3>{m.title}</h3>
        <p className="muted small">Client : {m.client}</p>
        <p>{m.brief}</p>
        <dl className="spec">
          <dt>Source</dt><dd>{m.setup.volts} V</dd>
          <dt>LED</dt><dd>{m.setup.ledCount > 1 ? `${m.setup.ledCount} × ` : ""}{led.name} (Uf {fr(led.forwardVolts, 1)} V)</dd>
          <dt>Courant visé</dt><dd>{m.target.minMilliamps} à {m.target.maxMilliamps} mA</dd>
          <dt>Résistance</dt><dd>{fr(m.resistorWatts, 2)} W, série E12</dd>
        </dl>
      </div>
      <ResistorPicker ri={props.ri} onChange={props.setRi} />
      <div className="ctl seg">
        <button aria-pressed={props.reversed} onClick={props.toggleRev}>Retourner la LED</button>
        <button className="btn pri" onClick={test}>Mettre sous tension</button>
      </div>
      {props.grade ? (
        <div className={`st ${props.grade.stars >= 2 ? "ok" : props.grade.stars ? "warn" : "bad"}`}>
          <Stars n={props.grade.stars} />
          <br />
          {props.grade.message}
        </div>
      ) : (
        <div className="st warn">Calcule ta résistance, puis mets sous tension.</div>
      )}
      <p className="muted small">
        ★ ça marche · ★★ courant dans la plage et résistance non surchargée · ★★★ réussi du premier essai (essais : {progress.tries[m.id] ?? 0})
      </p>
    </>
  );
}

function Rich({ text }: { text: string }) {
  return <>{text.split("**").map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</>;
}

function Cours() {
  const { progress, update, award, badge, toast } = useProgress();
  const read = (i: number) => {
    if (progress.read.includes(i)) return;
    const next = [...progress.read, i];
    update((p) => ({ ...p, read: p.read.includes(i) ? p.read : [...p.read, i] }));
    award(10, "fiche lue");
    if (next.length >= FICHES.length) badge("fiches");
  };
  const answer = (i: number, j: number) => {
    if (progress.quiz[i] !== undefined) return;
    const quiz = { ...progress.quiz, [i]: j };
    update((p) => ({ ...p, quiz: { ...p.quiz, [i]: j } }));
    if (j === QUIZ[i].answer) award(10, "bonne réponse");
    else toast("Pas tout à fait : relis la fiche");
    if (QUIZ.every((q, k) => quiz[k] === q.answer)) badge("quiz");
  };
  return (
    <>
      <h2>Cours</h2>
      <p className="muted">Quatre fiches de 2 minutes, puis un quiz. Le banc à gauche reste utilisable pour essayer.</p>
      <div style={{ marginTop: 12 }}>
        {FICHES.map((f, i) => (
          <details key={i} open={i === 0}>
            <summary>{f.title}{progress.read.includes(i) && <span className="done">lue ✓</span>}</summary>
            <div>
              {f.body.map((p, k) => <p key={k}><Rich text={p} /></p>)}
              {!progress.read.includes(i) && <button className="btn" onClick={() => read(i)}>J&apos;ai compris · +10 XP</button>}
            </div>
          </details>
        ))}
      </div>
      <div className="quiz">
        <h3>Quiz</h3>
        {QUIZ.map((q, i) => {
          const a = progress.quiz[i];
          return (
            <div className="qq" key={i}>
              <p><b>{i + 1}.</b> {q.question}</p>
              <div className="seg">
                {q.options.map((o, j) => (
                  <button key={j} disabled={a !== undefined} onClick={() => answer(i, j)}
                    className={a === undefined ? "" : j === q.answer ? "good" : j === a ? "wrong" : ""}>{o}</button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Defi() {
  const { progress, update, award, badge } = useProgress();
  const [run, setRun] = useState(false);
  const [left, setLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [q, setQ] = useState<DefiQuestion | null>(null);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState("");
  const [last, setLast] = useState<number | null>(null);

  useEffect(() => {
    if (!run) return;
    if (left <= 0) {
      setRun(false);
      setLast(score);
      if (score > 0) award(score * 10, `défi : ${score} bonnes réponses`);
      update((p) => ({
        ...p,
        bestDefi: Math.max(p.bestDefi, score),
        stats: { ...p.stats, defiRuns: p.stats.defiRuns + 1, defiCorrect: p.stats.defiCorrect + score },
      }));
      if (score >= 8) badge("eclair");
      return;
    }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [run, left, score, award, update, badge]);

  const start = () => {
    setRun(true); setLeft(60); setScore(0); setQ(generateQuestion()); setInput(""); setFeedback("");
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q) return;
    const ok = checkAnswer(q, input);
    if (ok === null) return;
    if (ok) setScore((s) => s + 1);
    const d = q.answer >= 100 ? 0 : q.answer >= 10 ? 1 : 2;
    setFeedback(ok ? "Juste." : `Raté : la réponse était ${fr(q.answer, d)} ${q.unit}.`);
    setQ(generateQuestion());
    setInput("");
  };

  if (!run || !q) {
    return (
      <>
        <h2>Défi · Calcul éclair</h2>
        <p>60 secondes pour enchaîner un maximum de calculs : loi d&apos;Ohm, puissance, résistance de LED. Tolérance de 3 %, virgule acceptée.</p>
        <p>Record : <b>{progress.bestDefi}</b></p>
        {last !== null && <div className={`st ${last >= 6 ? "ok" : "warn"}`}>Dernière manche : {last} bonne{last > 1 ? "s" : ""} réponse{last > 1 ? "s" : ""}.</div>}
        <button className="btn pri" style={{ marginTop: 12 }} onClick={start}>Lancer le défi</button>
      </>
    );
  }
  return (
    <>
      <div className="defi-top">
        <div className="timer">{left}</div>
        <div>Score<br /><b className="score">{score}</b></div>
      </div>
      <form onSubmit={submit}>
        <p className="question">{q.text}</p>
        <div className="ansrow">
          <input autoFocus inputMode="decimal" autoComplete="off" aria-label="Réponse" value={input} onChange={(e) => setInput(e.target.value)} />
          <span>{q.unit}</span>
          <button className="btn pri" type="submit">Valider</button>
        </div>
      </form>
      <p className="muted">{feedback}</p>
    </>
  );
}
