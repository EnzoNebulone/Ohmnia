"use client";

import { RangCarte } from "./versus/Rang";
import { rangState } from "@/lib/rang";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useProgress } from "./ProgressProvider";
import { Avatar } from "./Avatar";
import { BadgeGrid, certDate } from "./BadgeGrid";
import { CloudPanel } from "./CloudPanel";
import {
  AVATAR_COLORS, EMPTY_PROGRESS, GOALS, LEVELS, TITLES, XP_SOURCES, dayKey, formatDay, levelProgress,
  migrate, parseDay, skills, streak, titleOf, type Goal, type Profile, type Progress, type XpSource,
} from "@/lib/progress";
import { NIVEAUX_STATS, allBadges, statsOf } from "@/lib/recompenses";
import { CONCEPTIONS, DIFFICULTES } from "@/engine/conceptions";

export function ProfilePage() {
  const { progress, loaded } = useProgress();
  if (!loaded) return <main className="band"><div className="wrap"><p className="muted">Chargement du profil…</p></div></main>;
  if (!progress.profile) return <CreateProfile />;
  return <ProfileView />;
}

function ProfileForm({ initial, submitLabel, onSubmit, onCancel }: {
  initial?: Profile; submitLabel: string; onSubmit: (p: Omit<Profile, "createdAt">) => void; onCancel?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [color, setColor] = useState(initial?.color ?? AVATAR_COLORS[0]);
  const [goal, setGoal] = useState<Goal>(initial?.goal ?? "decouverte");
  const clean = name.trim().slice(0, 40);
  return (
    <form
      className="pform"
      onSubmit={(e) => {
        e.preventDefault();
        if (clean) onSubmit({ name: clean, color, goal });
      }}
    >
      <div className="pform-preview">
        <Avatar name={clean || "?"} color={color} size={88} />
        <div><b>{clean || "Ton prénom"}</b><span className="muted">{GOALS[goal]}</span></div>
      </div>
      <label className="lab" htmlFor="pname">Prénom ou pseudo</label>
      <input id="pname" className="field" value={name} maxLength={40} autoComplete="nickname" onChange={(e) => setName(e.target.value)} required />
      <span className="lab" id="pcolor-l">Couleur</span>
      <div className="swatches" role="radiogroup" aria-labelledby="pcolor-l">
        {AVATAR_COLORS.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={c === color} aria-label={`Couleur ${c}`} style={{ background: c }} onClick={() => setColor(c)} />
        ))}
      </div>
      <span className="lab" id="pgoal-l">Ton objectif</span>
      <div className="goals" role="radiogroup" aria-labelledby="pgoal-l">
        {(Object.keys(GOALS) as Goal[]).map((g) => (
          <button key={g} type="button" role="radio" aria-checked={g === goal} onClick={() => setGoal(g)}>{GOALS[g]}</button>
        ))}
      </div>
      <div className="seg" style={{ marginTop: 18 }}>
        <button className="btn pri" type="submit" disabled={!clean}>{submitLabel}</button>
        {onCancel && <button className="btn" type="button" onClick={onCancel}>Annuler</button>}
      </div>
    </form>
  );
}

function CreateProfile() {
  const { update, progress } = useProgress();
  const router = useRouter();
  const hasProgress = progress.xp > 0;
  return (
    <main className="band">
      <div className="wrap narrow">
        <h1>Crée ton profil</h1>
        <p className="muted">
          Il rassemble ton niveau, tes compétences, tes badges et tes certifications.
          {hasProgress ? ` Tes ${progress.xp} XP déjà gagnés y seront rattachés.` : ""}
        </p>
        <ProfileForm submitLabel="Créer mon profil, puis mon personnage" onSubmit={(p) => { update((s) => ({ ...s, profile: { ...p, createdAt: dayKey() } })); router.push("/personnage?debut=1"); }} />
        <div className="pform" style={{ marginTop: 16 }}>
          <CloudPanel compact />
        </div>
      </div>
    </main>
  );
}

const fr = (n: number) => n.toLocaleString("fr-FR");

function ProfileView() {
  const { progress, update } = useProgress();
  const [editing, setEditing] = useState(false);
  const [statLvl, setStatLvl] = useState(progress.certificates.niveau1 ? 2 : 1);
  const profile = progress.profile!;
  const tt = titleOf(progress.xp);
  const days = streak(progress.activeDays);
  const lp = levelProgress(progress);
  const sk = skills(progress);
  const stars = CONCEPTIONS.reduce((s, m) => s + (progress.missions[m.id] ?? 0), 0);

  return (
    <main>
      <section className="phero band">
        <div className="wrap phero-in">
          {editing ? (
            <ProfileForm
              initial={profile}
              submitLabel="Enregistrer"
              onCancel={() => setEditing(false)}
              onSubmit={(p) => {
                update((s) => ({ ...s, profile: { ...profile, ...p } }));
                setEditing(false);
              }}
            />
          ) : (
            <>
              <div className="pid">
                <Avatar name={profile.name} color={profile.color} size={104} />
                <div>
                  <h1>{profile.name}</h1>
                  <p className="prank">{tt.name}</p>
                  <p className="muted small">{titleOf(progress.xp).motto}</p>
                  <p className="muted">{GOALS[profile.goal]} · membre depuis le {formatDay(profile.createdAt)}</p>
                  <div className="seg">
                    <button className="btn" onClick={() => setEditing(true)}>Modifier le profil</button>
                    <Link className="btn" href="/personnage">Modifier mon personnage</Link>
                  </div>
                </div>
              </div>
              <div className="pxp">
                <div className="pxp-top"><span>{tt.name}</span><span>{tt.next ? `${fr(tt.next.xp - progress.xp)} XP avant ${tt.next.name}` : "Titre maximal"}</span></div>
                <div className="meter"><i style={{ width: `${tt.ratio * 100}%` }} /></div>
                <dl className="kpis">
                  <div><dt>XP total</dt><dd>{fr(progress.xp)}</dd></div>
                  <div><dt>Série</dt><dd>{days} jour{days > 1 ? "s" : ""}</dd></div>
                  <div><dt>Badges</dt><dd>{allBadges(progress).filter((b) => progress.badges.includes(b.id)).length}/{allBadges(progress).length}</dd></div>
                  <div><dt>Certifications</dt><dd>{Object.keys(progress.certificates).length}/{LEVELS.length}</dd></div>
                </dl>
                <Link href="/versus" className="prang" title="Lancer un match de versus">
                  <RangCarte points={rangState(progress).points} best={rangState(progress).best} serie={rangState(progress).serie} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="band">
        <div className="wrap pgrid">
          <div>
            <h2>Parcours</h2>
            <ol className="plevels">
              {LEVELS.map((l, i) => (
                <li key={l.name} className={i === 0 ? "" : "locked"}>
                  <span className="num">{i + 1}</span>
                  <div>
                    <div className="plrow"><b>{l.name}</b><span>{i === 0 ? `${Math.round(lp[i] * 100)} %` : "verrouillé"}</span></div>
                    <div className="meter thin"><i style={{ width: `${lp[i] * 100}%` }} /></div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2>Compétences</h2>
            <ul className="skills">
              {sk.map((s) => (
                <li key={s.name} className={s.level > 1 ? "locked" : ""}>
                  <div className="plrow"><b>{s.name}</b><span>{s.level > 1 ? `niveau ${s.level}` : `${s.value} %`}</span></div>
                  <div className="meter thin"><i style={{ width: `${s.value}%` }} /></div>
                  <small className="muted">{s.detail}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="band alt">
        <div className="wrap">
          <h2>Certifications</h2>
          <div className="certs">
            {LEVELS.map((l, i) => {
              const c = progress.certificates[`niveau${i + 1}`];
              return (
                <div key={l.name} className={`certcard${c ? " got" : ""}${i > 0 && !c ? " locked" : ""}`}>
                  <small>Niveau {i + 1}</small>
                  <b>{l.cert}</b>
                  {c ? (
                    <span>Délivré le {certDate(c.date)}<br />Code {c.code}</span>
                  ) : i === 0 ? (
                    <span>{Math.round(lp[0] * 100)} % des critères · <Link href="/niveau/1">continuer</Link></span>
                  ) : (
                    <span>Verrouillé</span>
                  )}
                </div>
              );
            })}
          </div>
          <p className="muted small">Certificats internes à Ohmnia : ils ne remplacent ni un diplôme ni une habilitation électrique.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Titres</h2>
          <TitleLadder xp={progress.xp} />
          <h2 style={{ marginTop: 28 }}>D&apos;où vient ton XP</h2>
          <XpSources p={progress} />
        </div>
      </section>

      <section className="band alt">
        <div className="wrap">
          <h2>Statistiques du niveau {statLvl}</h2>
          <div className="stat-tabs" role="tablist" aria-label="Niveau des statistiques">
            {NIVEAUX_STATS.map((l) => (
              <button key={l} role="tab" aria-selected={statLvl === l} className={`btn${statLvl === l ? " pri" : ""}`} onClick={() => setStatLvl(l)}>Niveau {l}</button>
            ))}
          </div>
          <div className="stat-groups">
            {statsOf(progress, statLvl).map((g) => (
              <div key={g.title} className="stat-group">
                <h3>{g.title}</h3>
                <dl>
                  {g.rows.map((r) => (
                    <div key={r.label}>
                      <dt>{r.label}</dt>
                      <dd>{r.value}</dd>
                      {r.ratio !== undefined && <span className="meter thin"><i style={{ width: `${Math.min(1, r.ratio) * 100}%` }} /></span>}
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Badges</h2>
          <BadgeGrid />
        </div>
      </section>

      <section className="band alt">
        <div className="wrap pgrid">
          <div>
            <h2>Missions</h2>
            <div className="scroll">
              <table className="mtable">
                <thead><tr><th>Mission</th><th>Étoiles</th><th className="num">Essais</th></tr></thead>
                <tbody>
                  {CONCEPTIONS.map((m) => {
                    const st = progress.missions[m.id] ?? 0;
                    return (
                      <tr key={m.id}>
                        <td>{m.title} <span className={`diff diff-${m.difficulty}`}>{DIFFICULTES[m.difficulty].label}</span></td>
                        <td><span className="stars" aria-label={`${st} étoiles sur 3`}>{"★".repeat(st)}<s>{"★".repeat(3 - st)}</s></span></td>
                        <td className="num">{progress.tries[m.id] ?? 0}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="muted small">{stars} étoiles sur {CONCEPTIONS.length * 3}</p>
          </div>
          <div>
            <h2>En bref</h2>
            <dl className="stats">
              <div><dt>Record au défi</dt><dd>{progress.bestDefi}</dd></div>
              <div><dt>Défis joués</dt><dd>{progress.stats.defiRuns}</dd></div>
              <div><dt>Bonnes réponses au défi</dt><dd>{progress.stats.defiCorrect}</dd></div>
              <div><dt>Essais de mission</dt><dd>{progress.stats.missionAttempts}</dd></div>
              <div><dt>LED grillées</dt><dd>{progress.stats.ledsBurnt}</dd></div>
              <div><dt>Jours d&apos;entraînement</dt><dd>{progress.activeDays.length}</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Activité</h2>
          <Activity days={progress.activeDays} />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Mode test</h2>
          <TestMode />
        </div>
      </section>

      <section className="band alt">
        <div className="wrap">
          <h2>Sauvegarde en ligne</h2>
          <CloudPanel />
          <h2 style={{ marginTop: 28 }}>Mes données</h2>
          <DataTools />
        </div>
      </section>
    </main>
  );
}

/** Interrupteur du mode test : tout ouvrir sans toucher à la vraie progression. */
function TestMode() {
  const { testMode, setTestMode } = useProgress();
  return (
    <div className="testmode">
      <p className="muted">
        Tout est débloqué et fini à 3 étoiles : cours, missions, défis, établis, boss, certificats de tous les niveaux,
        tous les badges, toute la collection, tous les articles de la boutique et 1 000 000 de crédits.
        Rien n&apos;est enregistré : en quittant le mode test, ta vraie progression revient telle quelle.
      </p>
      <button className={testMode ? "btn" : "btn pri"} onClick={() => setTestMode(!testMode)}>
        {testMode ? "Quitter le mode test" : "Activer le mode test"}
      </button>
    </div>
  );
}

const WEEKS = 16;
const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** Calendrier des 16 dernières semaines, une case par jour, lundi en haut. */
function Activity({ days }: { days: string[] }) {
  const set = new Set(days);
  const today = new Date();
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const offset = (end.getDay() + 6) % 7; // 0 = lundi
  const start = new Date(end);
  start.setDate(end.getDate() - offset - (WEEKS - 1) * 7);
  const cols = Array.from({ length: WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const x = new Date(start);
      x.setDate(start.getDate() + w * 7 + d);
      return x;
    }),
  );
  const recent = days.filter((d) => parseDay(d) >= start).length;
  return (
    <div>
      <div className="cal scroll" role="img" aria-label={`${recent} jours d'entraînement sur les ${WEEKS} dernières semaines`}>
        {cols.map((col, w) => (
          <div key={w} className="calcol">
            <span className="calm">{col[0].getDate() <= 7 ? MONTHS[col[0].getMonth()] : ""}</span>
            {col.map((d) => {
              const k = dayKey(d);
              const future = d > end;
              return <i key={k} className={future ? "fut" : set.has(k) ? "on" : ""} title={future ? undefined : `${formatDay(k)}${set.has(k) ? " · entraînement" : ""}`} />;
            })}
          </div>
        ))}
      </div>
      <p className="muted small">{recent} jour{recent > 1 ? "s" : ""} d&apos;entraînement sur les {WEEKS} dernières semaines.</p>
    </div>
  );
}

function DataTools() {
  const { progress, replace, toast } = useProgress();
  const [importing, setImporting] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ohmnia-progression-${dayKey()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const doImport = (raw: string) => {
    try {
      const p = migrate(JSON.parse(raw));
      if (!p.profile) throw new Error("profil manquant");
      replace(p);
      setImporting(false);
      setText("");
      setError("");
      toast("Progression importée");
    } catch {
      setError("Ce fichier n'est pas une sauvegarde Ohmnia valide.");
    }
  };

  return (
    <div className="data">
      <p>Ta progression est toujours gardée dans ce navigateur, et en ligne si tu es connecté. L&apos;export te donne en plus une copie dans un fichier.</p>
      <div className="seg">
        <button className="btn" onClick={exportFile}>Exporter ma progression</button>
        <button className="btn" onClick={() => setImporting((v) => !v)}>Importer une sauvegarde</button>
        <button className="btn danger" onClick={() => setConfirmReset(true)}>Tout remettre à zéro</button>
      </div>
      {importing && (
        <div className="importbox">
          <label className="lab" htmlFor="impfile">Fichier de sauvegarde (.json)</label>
          <input id="impfile" type="file" accept="application/json,.json" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) doImport(await f.text());
          }} />
          <label className="lab" htmlFor="imptext">ou colle son contenu</label>
          <textarea id="imptext" className="field" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn pri" disabled={!text.trim()} onClick={() => doImport(text)}>Importer</button>
          {error && <p className="st bad">{error}</p>}
        </div>
      )}
      {confirmReset && (
        <div className="st bad">
          Tout ton profil, ton XP, tes badges et tes certifications seront effacés de ce navigateur, et de ta sauvegarde en ligne si tu es connecté.
          <div className="seg" style={{ marginTop: 10 }}>
            <button className="btn danger" onClick={() => { replace(EMPTY_PROGRESS); setConfirmReset(false); toast("Progression remise à zéro"); }}>Oui, tout effacer</button>
            <button className="btn" onClick={() => setConfirmReset(false)}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** L'échelle des titres : ceux gagnés, le titre actuel et la distance au suivant. */
function TitleLadder({ xp }: { xp: number }) {
  const t = titleOf(xp);
  return (
    <div className="titles">
      <div className="title-now">
        <small>Titre actuel</small>
        <b>{t.name}</b>
        <p className="muted small">{t.motto}</p>
        {t.next ? (
          <>
            <span className="meter"><i style={{ width: `${t.ratio * 100}%` }} /></span>
            <p className="small">Encore {fr(t.next.xp - xp)} XP pour devenir <b>{t.next.name}</b>.</p>
          </>
        ) : <p className="small">Tu as atteint le plus haut titre.</p>}
      </div>
      <ol className="title-list">
        {TITLES.map((x, i) => (
          <li key={x.name} className={i < t.index ? "got" : i === t.index ? "now" : ""}>
            <span>{x.name}</span><em>{fr(x.xp)} XP</em>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** L'XP gagnée par famille d'épreuves (suivie depuis la v4.11). */
function XpSources({ p }: { p: Progress }) {
  const by = p.xpBy ?? {};
  const entries = (Object.keys(XP_SOURCES) as XpSource[]).map((k) => [k, by[k] ?? 0] as const).filter(([k, v]) => k !== "challenge" || v > 0);
  const tracked = entries.reduce((s, [, v]) => s + v, 0);
  const max = Math.max(1, ...entries.map(([, v]) => v));
  const before = p.xp - tracked;
  return (
    <div className="xp-src">
      {entries.map(([k, v]) => (
        <div key={k} className="xp-row">
          <span>{XP_SOURCES[k]}</span>
          <span className="meter thin"><i style={{ width: `${(v / max) * 100}%` }} /></span>
          <b>{fr(v)}</b>
        </div>
      ))}
      {before > 0 && <p className="muted small">{fr(before)} XP gagnés avant le suivi par catégorie.</p>}
    </div>
  );
}
