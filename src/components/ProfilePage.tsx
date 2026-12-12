"use client";

import { RangEmblem } from "./versus/Rang";
import { rangOf, rangState } from "@/lib/rang";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useProgress } from "./ProgressProvider";
import { Avatar } from "./Avatar";
import { BadgeGrid, BadgeIcon, certDate } from "./BadgeGrid";
import { Portrait } from "./boutique/Portrait";
import { IcoBoss, IcoCours, IcoDefis, IcoEtabli, IcoMissions } from "./icones";
import { bossCount } from "@/lib/boss";
import { LAST_LEVEL, currentLevel } from "@/lib/parcours";
import { CloudPanel } from "./CloudPanel";
import {
  AVATAR_COLORS, EMPTY_PROGRESS, GOALS, LEVELS, TITLES, XP_SOURCES, dayKey, formatDay, levelProgress,
  migrate, parseDay, skills, streak, titleOf, type Goal, type Profile, type Progress, type XpSource,
} from "@/lib/progress";
import { NIVEAUX_STATS, allBadges, etoilesTotales, statsOf } from "@/lib/recompenses";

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

/** Un anneau de progression : la part faite en jaune, le reste en gris, le contenu au centre. */
function Anneau({ ratio, size = 96, trait = 9, children, label }: { ratio: number; size?: number; trait?: number; children?: ReactNode; label: string }) {
  const r = (size - trait) / 2, c = 2 * Math.PI * r, part = Math.max(0, Math.min(1, ratio));
  return (
    <span className="pf-anneau" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#2e2e33" strokeWidth={trait} />
        {part > 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ffc700" strokeWidth={trait} strokeLinecap="round" strokeDasharray={`${c * part} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />}
      </svg>
      <span className="pf-anneau-in">{children}</span>
    </span>
  );
}

/** Les pictogrammes des quatre chiffres clés. */
const PICTO = {
  serie: <path d="M12 2c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .2 2 1 3 2 3 0-3-1-5 1-9z" />,
  etoile: <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" />,
  badge: <path d="M12 2l8 4.5v9L12 20l-8-4.5v-9zM13 6l-4 7h3l-1 5 4.5-7.5h-3z" fillRule="evenodd" />,
  boss: <path d="M12 2C7 2 4 5.5 4 10c0 2.6 1.2 4.4 3 5.6V19h10v-3.4c1.8-1.2 3-3 3-5.6C20 5.5 17 2 12 2zM9 12.5a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" fillRule="evenodd" />,
};

function Chiffre({ picto, valeur, sur, nom }: { picto: keyof typeof PICTO; valeur: string; sur?: string; nom: string }) {
  return (
    <div className="pf-chiffre">
      <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="#ffc700">{PICTO[picto]}</svg>
      <b>{valeur}{sur && <em>/{sur}</em>}</b>
      <span>{nom}</span>
    </div>
  );
}

const ICONE_DE: Record<string, ReactNode> = {
  "Cours": <IcoCours />, "Missions de schéma": <IcoMissions />, "Établi 3D": <IcoEtabli />, "Défis": <IcoDefis />, "Boss": <IcoBoss />,
};
const NOM_COURT: Record<string, string> = { "Missions de schéma": "Missions" };

function ProfileView() {
  const { progress, update } = useProgress();
  const [editing, setEditing] = useState(false);
  const niveau = currentLevel(progress);
  const [lvl, setLvl] = useState(Math.min(niveau, LAST_LEVEL));
  const profile = progress.profile!;
  const tt = titleOf(progress.xp);
  const days = streak(progress.activeDays);
  const lp = levelProgress(progress);
  const badges = allBadges(progress);
  const eus = badges.filter((b) => progress.badges.includes(b.id));
  const recents = [...eus].sort((x, y) => (progress.badgeDates[y.id] ?? "").localeCompare(progress.badgeDates[x.id] ?? "")).slice(0, 6);
  const boss = NIVEAUX_STATS.reduce((s, l) => { const b = bossCount(progress, l); return { beaten: s.beaten + b.beaten, total: s.total + b.total }; }, { beaten: 0, total: 0 });
  const groupes = statsOf(progress, lvl);
  const jauges = groupes.filter((g) => ICONE_DE[g.title]).map((g) => ({ titre: g.title, ...g.rows.find((r) => r.ratio !== undefined)! }));
  const competences = skills(progress).filter((s) => s.level === lvl);
  const rs = rangState(progress);

  return (
    <main className="band pf">
      <div className="wrap">
        {/* --- L'identité : qui tu es, ton titre, ton rang. --- */}
        <section className="pf-hero">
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
              <Link href="/personnage" className="pf-portrait" title="Modifier mon personnage">
                {progress.avatar?.look ? <Portrait look={progress.avatar.look} /> : <Avatar name={profile.name} color={profile.color} size={132} />}
              </Link>
              <div className="pf-id">
                <small>{GOALS[profile.goal]}</small>
                <h1>{profile.name}</h1>
                <p className="pf-titre">{tt.name}</p>
                <p className="muted">{tt.motto}</p>
                <div className="seg">
                  <button className="btn" onClick={() => setEditing(true)}>Modifier le profil</button>
                  <Link className="btn" href="/personnage">Mon personnage</Link>
                </div>
              </div>
              <div className="pf-xp">
                <Anneau ratio={tt.ratio} size={148} trait={12} label={`${fr(progress.xp)} XP, ${Math.round(tt.ratio * 100)} % vers le titre suivant`}>
                  <b>{fr(progress.xp)}</b><span>XP</span>
                </Anneau>
                <p>{tt.next ? <>Encore <b>{fr(tt.next.xp - progress.xp)} XP</b><br />avant « {tt.next.name} »</> : "Titre maximal atteint"}</p>
              </div>
              <Link href="/versus" className="pf-rang" title="Lancer un match de versus">
                <RangEmblem rang={rangOf(rs.points)} size={92} />
                <b>{rangOf(rs.points).nom}</b>
                <span>{fr(rs.points)} pts{rs.serie > 1 ? ` · série de ${rs.serie}` : ""}</span>
              </Link>
            </>
          )}
        </section>

        {/* --- Quatre chiffres, pas plus. --- */}
        <section className="pf-chiffres" aria-label="Chiffres clés">
          <Chiffre picto="serie" valeur={String(days)} nom={`jour${days > 1 ? "s" : ""} de suite`} />
          <Chiffre picto="etoile" valeur={fr(etoilesTotales(progress))} nom="étoiles gagnées" />
          <Chiffre picto="badge" valeur={String(eus.length)} sur={String(badges.length)} nom="badges" />
          <Chiffre picto="boss" valeur={String(boss.beaten)} sur={String(boss.total)} nom="boss battus" />
        </section>

        {/* --- Le parcours : un anneau par niveau, le détail du niveau choisi dessous. --- */}
        <section className="pf-bloc">
          <h2>Parcours</h2>
          <div className="pf-niveaux" role="tablist" aria-label="Niveau affiché">
            {NIVEAUX_STATS.map((l) => {
              const cert = progress.certificates[`niveau${l}`];
              return (
                <button key={l} role="tab" aria-selected={lvl === l} className={`pf-niveau${lvl === l ? " on" : ""}${cert ? " cert" : ""}`} onClick={() => setLvl(l)} title={cert ? `Certifié le ${certDate(cert.date)} · code ${cert.code}` : undefined}>
                  <Anneau ratio={lp[l - 1]} size={84} trait={8} label={`Niveau ${l} : ${Math.round(lp[l - 1] * 100)} %`}>
                    {cert ? <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#ffc700" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg> : <b>{Math.round(lp[l - 1] * 100)}<em>%</em></b>}
                  </Anneau>
                  <small>Niveau {l}</small>
                  <span>{LEVELS[l - 1].name}</span>
                  {cert && <em className="pf-cert">Certifié</em>}
                </button>
              );
            })}
          </div>
          <div className="pf-detail" role="tabpanel">
            <div className="pf-jauges">
              {jauges.map((j) => (
                <div key={j.titre} className="pf-jauge" title={`${j.titre} : ${j.label.toLowerCase()} ${j.value}`}>
                  <span className="side-ico pf-jauge-ico">{ICONE_DE[j.titre]}</span>
                  <b>{NOM_COURT[j.titre] ?? j.titre}</b>
                  <span className="meter thin"><i style={{ width: `${Math.min(1, j.ratio ?? 0) * 100}%` }} /></span>
                  <em>{j.value}</em>
                </div>
              ))}
            </div>
            {competences.length > 0 && (
              <ul className="pf-skills" aria-label={`Compétences du niveau ${lvl}`}>
                {competences.map((s) => (
                  <li key={s.name} title={s.detail}>
                    <span>{s.name}</span>
                    <span className="meter thin"><i style={{ width: `${s.value}%` }} /></span>
                    <em>{s.value} %</em>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* --- Régularité et origine de l'XP, côte à côte. --- */}
        <div className="pf-duo">
          <section className="pf-bloc">
            <h2>Activité</h2>
            <Activity days={progress.activeDays} />
          </section>
          <section className="pf-bloc">
            <h2>D&apos;où vient ton XP</h2>
            <XpSources p={progress} />
          </section>
        </div>

        {/* --- Les derniers badges ; la collection entière se déplie. --- */}
        <section className="pf-bloc">
          <h2>Badges <small>{eus.length}/{badges.length}</small></h2>
          {recents.length > 0 ? (
            <div className="pf-badges">
              {recents.map((b) => (
                <div key={b.id} className="pf-badge" title={b.description}>
                  <BadgeIcon on />
                  <span>{b.name}</span>
                </div>
              ))}
            </div>
          ) : <p className="muted">Ton premier badge arrive avec ta première leçon.</p>}
          <details className="pf-plus"><summary>Voir tous les badges</summary><BadgeGrid /></details>
        </section>

        {/* --- Le reste, replié : rien n'est perdu, rien n'encombre. --- */}
        <section className="pf-replis">
          <details className="pf-plus">
            <summary>Statistiques détaillées du niveau {lvl}</summary>
            <div className="stat-groups">
              {groupes.map((g) => (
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
          </details>
          <details className="pf-plus">
            <summary>Titres</summary>
            <TitleLadder xp={progress.xp} />
          </details>
          <details className="pf-plus">
            <summary>Réglages, sauvegarde et données</summary>
            <p className="muted small">Membre depuis le {formatDay(profile.createdAt)}. Certificats internes à Ohmnia : ils ne remplacent ni un diplôme ni une habilitation électrique.</p>
            <h3>Mode test</h3>
            <TestMode />
            <h3>Sauvegarde en ligne</h3>
            <CloudPanel />
            <h3>Mes données</h3>
            <DataTools />
          </details>
        </section>
      </div>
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
  // Les sources qui ont rapporté, de la plus grosse à la plus petite : six lignes au plus.
  const entries = (Object.keys(XP_SOURCES) as XpSource[]).map((k) => [k, by[k] ?? 0] as const).filter(([, v]) => v > 0).sort((x, y) => y[1] - x[1]).slice(0, 6);
  if (!entries.length) return <p className="muted">Ta première leçon lancera le compteur.</p>;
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
