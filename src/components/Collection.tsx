"use client";

import { useEffect, useState } from "react";
import { bossCount } from "@/lib/boss";
import { IcoCollection, IcoFil } from "./icones";
import { useProgress } from "./ProgressProvider";
import { COMPOSANTS, RARETES, CARTE_XP, carteLevel, type CarteComposant, type Rarete } from "@/content/composants";
import { COURS } from "@/content/cours";
import { formatDay } from "@/lib/progress";
import { Symbol } from "./niveau1/Conception";
import { RadioVivante } from "./RadioVivante";
import { AmpliVivant } from "./AmpliVivant";
import { NomadeVivante } from "./NomadeVivante";
import { StudioVivant } from "./StudioVivant";
import type { SKind } from "@/engine/schema";

/** Les niveaux de la collection et leur fil rouge. */
const NIVEAUX: { level: number; titre: string; usage: string }[] = [
  { level: 1, titre: "Niveau 1 · la radio AM", usage: "Dans ta radio" },
  { level: 2, titre: "Niveau 2 · l'ampli de la radio", usage: "Dans ton ampli" },
  { level: 3, titre: "Niveau 3 · la radio nomade", usage: "Dans ta radio nomade" },
  { level: 4, titre: "Niveau 4 · le studio de la radio", usage: "Dans ton studio" },
];
const sym = (c: CarteComposant) => (c.sym ?? c.id) as SKind;
const secOf = (c: CarteComposant) => `${carteLevel(c)}.${c.section}`;

const RANG: Rarete[] = ["commun", "rare", "epique", "legendaire"];

/** Les éléments du fil rouge : un par niveau, monté module par module en battant ses boss. */
const ELEMENTS: { level: number; nom: string; Vue: () => React.JSX.Element | null }[] = [
  { level: 1, nom: "La radio AM", Vue: RadioVivante },
  { level: 2, nom: "L'ampli", Vue: AmpliVivant },
  { level: 3, nom: "La radio nomade", Vue: NomadeVivante },
  { level: 4, nom: "Le studio", Vue: StudioVivant },
];

type Onglet = "cartes" | "elements";

/** L'onglet ouvert se lit dans l'adresse (?onglet=elements), pour qu'un lien puisse ouvrir directement les éléments. */
function lireOnglet(): Onglet {
  if (typeof window === "undefined") return "cartes";
  return new URLSearchParams(window.location.search).get("onglet") === "elements" ? "elements" : "cartes";
}

/** La collection, en deux onglets : les cartes de composants, et les éléments montés au fil rouge (radio, ampli…). */
export function CollectionPage() {
  const { progress } = useProgress();
  const [onglet, setOnglet] = useState<Onglet>("cartes");
  useEffect(() => { setOnglet(lireOnglet()); }, []);
  const changer = (o: Onglet) => {
    setOnglet(o);
    const u = new URL(window.location.href);
    if (o === "elements") u.searchParams.set("onglet", "elements"); else u.searchParams.delete("onglet");
    window.history.replaceState(window.history.state, "", u);
  };
  const n = COMPOSANTS.filter((c) => progress.composants?.[c.id]).length;
  const modules = ELEMENTS.map((e) => (progress.sandbox ? { beaten: 10, total: 10 } : bossCount(progress, e.level)));
  const finis = modules.filter((m) => m.total && m.beaten >= m.total).length;

  return (
    <section className="collec">
      <header className="pick-head">
        <p className="kicker">Tes composants et tes montages</p>
        <h1>Collection</h1>
      </header>

      <div className="collec-tabs" role="tablist" aria-label="Collection">
        <button role="tab" id="t-cartes" aria-controls="p-cartes" aria-selected={onglet === "cartes"} className={`collec-tab${onglet === "cartes" ? " on" : ""}`} onClick={() => changer("cartes")}>
          <span className="side-ico collec-tab-ico"><IcoCollection /></span>
          <span><b>Cartes</b><small>{n}/{COMPOSANTS.length} composants</small></span>
        </button>
        <button role="tab" id="t-elements" aria-controls="p-elements" aria-selected={onglet === "elements"} className={`collec-tab${onglet === "elements" ? " on" : ""}`} onClick={() => changer("elements")}>
          <span className="side-ico collec-tab-ico"><IcoFil /></span>
          <span><b>Éléments</b><small>radio, ampli, nomade, studio · {finis}/{ELEMENTS.length} montés</small></span>
        </button>
      </div>

      {onglet === "cartes" ? <Cartes /> : <Elements modules={modules} />}
    </section>
  );
}

/** L'onglet des éléments : un sélecteur de quatre vignettes, puis l'élément choisi, vivant. */
function Elements({ modules }: { modules: { beaten: number; total: number }[] }) {
  // Par défaut : le dernier élément commencé, sinon la radio.
  const debut = Math.max(0, ...modules.map((m, i) => (m.beaten > 0 ? i : 0)));
  const [i, setI] = useState(debut);
  const { Vue } = ELEMENTS[i];
  return (
    <div id="p-elements" role="tabpanel" aria-labelledby="t-elements" className="collec-panel">
      <div className="collec-elems">
        {ELEMENTS.map((e, k) => {
          const m = modules[k], fini = m.total > 0 && m.beaten >= m.total;
          return (
            <button key={e.level} className={`collec-elem${k === i ? " on" : ""}${fini ? " fini" : ""}${m.beaten === 0 ? " vide" : ""}`} aria-pressed={k === i} onClick={() => setI(k)}>
              <small>Niveau {e.level}</small>
              <b>{e.nom}</b>
              <span className="collec-elem-mods" aria-label={`${m.beaten} modules sur ${m.total}`}>
                {Array.from({ length: m.total || 10 }, (_, j) => <i key={j} className={j < m.beaten ? "on" : ""} />)}
              </span>
              <em>{fini ? "Monté" : `${m.beaten}/${m.total || 10} modules`}</em>
            </button>
          );
        })}
      </div>
      <div className="collec-radio"><Vue /></div>
    </div>
  );
}

/** L'onglet des cartes : une carte par composant, gagnée la première fois qu'on le pose. */
function Cartes() {
  const { progress } = useProgress();
  const got = (c: CarteComposant) => progress.composants?.[c.id];
  const n = COMPOSANTS.filter(got).length;
  const [sel, setSel] = useState<string | null>(null);
  const cur = COMPOSANTS.find((c) => c.id === sel && got(c));
  const par = (r: Rarete) => COMPOSANTS.filter((c) => c.rarete === r);

  return (
    <div id="p-cartes" role="tabpanel" aria-labelledby="t-cartes" className="collec-panel">
      <p className="muted">
        Chaque composant devient une carte la première fois que tu le poses, dans un schéma ou sur l&apos;établi 3D : sa fiche, son sens de branchement,
        le piège classique et son rôle dans ton montage. Chaque carte rapporte {CARTE_XP} XP.
      </p>
      <dl className="dash-kpis">
        <div><dt>Cartes</dt><dd>{n}/{COMPOSANTS.length}</dd></div>
        {RANG.filter((r) => par(r).length).map((r) => (
          <div key={r}><dt>{RARETES[r]}</dt><dd>{par(r).filter(got).length}/{par(r).length}</dd></div>
        ))}
      </dl>
      <div className="meter collec-meter"><i style={{ width: `${(n / COMPOSANTS.length) * 100}%` }} /></div>

      <div className={`collec-body${cur ? " has-sel" : ""}`}>
        <div className="collec-levels">
          {NIVEAUX.map((lv) => {
            const cs = COMPOSANTS.filter((c) => carteLevel(c) === lv.level);
            return (
              <div key={lv.level} className="collec-level">
                <h2 className="collec-lvl">{lv.titre} <small className="muted">{cs.filter(got).length}/{cs.length}</small></h2>
                <ul className="collec-grid">
                  {cs.map((c) => {
                    const date = got(c);
                    return (
                      <li key={c.id}>
                        {date ? (
                          <button className={`ccard r-${c.rarete}${sel === c.id ? " on" : ""}`} onClick={() => setSel(sel === c.id ? null : c.id)} aria-pressed={sel === c.id}>
                            <span className="ccard-rar">{RARETES[c.rarete]}</span>
                            <svg viewBox="-34 -22 68 44" className="ccard-sym" aria-hidden="true"><Symbol kind={sym(c)} len={56} color="#FFC700" /></svg>
                            <b>{c.nom}</b>
                            <small>Section {secOf(c)}</small>
                          </button>
                        ) : (
                          <div className="ccard is-locked" aria-label={`Carte à découvrir, section ${secOf(c)}`}>
                            <span className="ccard-rar">{RARETES[c.rarete]}</span>
                            <span className="ccard-q" aria-hidden="true">?</span>
                            <b>À découvrir</b>
                            <small>Section {secOf(c)} · {COURS[lv.level]?.chapitres[c.section - 1]}</small>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
        {cur && <Fiche c={cur} date={got(cur)!} onClose={() => setSel(null)} />}
      </div>
      {!cur && n > 0 && <p className="muted small collec-hint">Clique une carte pour la retourner.</p>}
    </div>
  );
}

function Fiche({ c, date, onClose }: { c: CarteComposant; date: string; onClose: () => void }) {
  return (
    <aside className={`cfiche r-${c.rarete}`} aria-label={`Carte ${c.nom}`}>
      <button className="cfiche-x" onClick={onClose} aria-label="Fermer la carte">✕</button>
      <p className="kicker">{RARETES[c.rarete]} · section {secOf(c)} · obtenue le {formatDay(date)}</p>
      <h2>{c.nom}</h2>
      <svg viewBox="-40 -24 80 48" className="cfiche-sym" aria-hidden="true"><Symbol kind={sym(c)} len={64} color="#FFC700" /></svg>
      <dl>
        <div><dt>Rôle</dt><dd>{c.role}</dd></div>
        <div><dt>Valeurs</dt><dd>{c.valeurs}</dd></div>
        <div><dt>Sens et brochage</dt><dd>{c.sens}</dd></div>
        <div className="piege"><dt>Le piège</dt><dd>{c.piege}</dd></div>
        <div className="radio"><dt>{NIVEAUX.find((l) => l.level === carteLevel(c))?.usage ?? "Dans ta radio"}</dt><dd>{c.radio}</dd></div>
      </dl>
    </aside>
  );
}
