"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useProgress } from "./ProgressProvider";
import { Lock } from "./Locked";
import { setFilAt } from "@/lib/origine";
import { nextStep, stepOf } from "@/lib/nextStep";
import { isBossNode, placeOf, type NodeStatus, type PathNode } from "@/lib/parcours";
import { COURS } from "@/content/cours";
import { DIFFICULTES } from "@/engine/conceptions";

/** Ce qu'on montre : l'étape du fil, et le nom à afficher quand il diffère (le nom d'un boss, par exemple). */
interface Cible { node: PathNode; nom?: string }

const Ctx = createContext<(node: PathNode, nom?: string) => void>(() => {});

/** Ouvre l'aperçu « place sur le fil rouge » d'un élément verrouillé. */
export const useApercuFil = () => useContext(Ctx);

const ICONE = { cours: "📖", mission: "✎", defi: "ϟ", montage: "3D", certif: "★" } as const;
const TYPE = { cours: "Leçon", mission: "Mission", defi: "Défi", montage: "Établi 3D", certif: "Certification" } as const;
const icone = (n: PathNode) => (isBossNode(n) ? "⚔" : ICONE[n.kind]);
const typeDe = (n: PathNode) => (isBossNode(n) ? "Boss" : TYPE[n.kind]);
const ETAT: Record<NodeStatus, string> = { done: "fait", current: "ouvert", locked: "verrouillé" };

/** Les paliers d'une section, dans l'ordre où le fil les ouvre. */
const PALIERS = ["Leçon", "Défis", "Faciles", "Moyennes", "Difficiles", "Boss"] as const;
const palierDe = (n: PathNode) => (isBossNode(n) ? 5 : n.kind === "cours" ? 0 : n.kind === "defi" ? 1 : n.difficulty === "facile" ? 2 : n.difficulty === "moyen" ? 3 : 4);

/**
 * L'aperçu d'un élément verrouillé : où il se trouve sur le fil rouge, et ce qu'il faut finir avant.
 * Une seule fenêtre pour tout le site ; les cartes verrouillées l'ouvrent au clic, sans changer de page.
 */
export function ApercuFilProvider({ children }: { children: ReactNode }) {
  const [cible, setCible] = useState<Cible | null>(null);
  const ouvrir = useCallback((node: PathNode, nom?: string) => setCible({ node, nom }), []);
  return (
    <Ctx.Provider value={ouvrir}>
      {children}
      {cible && <Apercu cible={cible} fermer={() => setCible(null)} />}
    </Ctx.Provider>
  );
}

function Apercu({ cible, fermer }: { cible: Cible; fermer: () => void }) {
  const { progress } = useProgress();
  const ref = useRef<HTMLDialogElement>(null);
  const { node } = cible;
  const place = useMemo(() => placeOf(progress, node), [progress, node]);
  const suite = nextStep(progress);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  const titre = cible.nom ?? node.title;
  const section = node.ch ? COURS[node.level]?.chapitres[node.ch - 1] : undefined;
  const lignes = PALIERS.map((nom, k) => ({ nom, etapes: place.section.filter((s) => palierDe(s.node) === k) })).filter((l) => l.etapes.length);
  // Si rien de ce qu'elle attend n'est encore ouvert, on montre aussi par où commencer.
  const loin = !place.avant.some((a) => a.open) && place.maintenant.length > 0;
  const montres = place.avant.slice(0, loin ? 2 : 4);
  const autres = place.avant.length - montres.length;
  const debut = loin ? place.maintenant.slice(0, 2) : [];
  const liens = new Set([...montres.filter((a) => a.open).map((a) => stepOf(progress, a.node).href), ...debut.map((n) => stepOf(progress, n).href)]);
  const ligne = (n: PathNode, open: boolean) => {
    const corps = <><span className="apf-ico">{icone(n)}</span><span className="apf-nom"><small>{typeDe(n)}</small>{n.title}</span></>;
    return (
      <li key={n.id}>
        {open
          ? <Link href={stepOf(progress, n).href} className="apf-lien" onClick={() => ref.current?.close()}>{corps}<span className="apf-go">Y aller →</span></Link>
          : <span className="apf-lien is-locked">{corps}<span className="apf-go"><Lock /></span></span>}
      </li>
    );
  };

  return (
    <dialog ref={ref} className="apf" aria-labelledby="apf-titre" onClose={fermer} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
      <div className="apf-corps">
        <button type="button" className="apf-fermer" onClick={() => ref.current?.close()} aria-label="Fermer">✕</button>
        <p className="kicker"><Lock /> Verrouillé · sa place sur le fil rouge</p>
        <h2 id="apf-titre">{titre}</h2>
        <p className="muted apf-type">
          {typeDe(node)}{node.difficulty ? ` · ${DIFFICULTES[node.difficulty].label.toLowerCase()}` : ""}{node.module ? " · épreuve du module" : node.optional ? " · facultatif" : ""}
          {" · "}niveau {node.level}{section ? `, section ${node.level}.${node.ch} « ${section} »` : ", épreuve finale"}
        </p>

        {place.sections.length > 0 && (
          <ol className="apf-sections" aria-label={`Les sections du niveau ${node.level}`}>
            {place.sections.map((s) => (
              <li key={s.ch} data-etat={s.status} data-ici={s.ici ? "" : undefined} title={`Section ${node.level}.${s.ch} : ${s.status === "done" ? "finie" : s.status === "current" ? "en cours" : "verrouillée"}${s.ici ? " (c'est ici)" : ""}`}>
                {s.status === "done" ? "✓" : s.ch}
              </li>
            ))}
            {!node.ch && <li data-etat="locked" data-ici="" title="L'épreuve finale du niveau (c'est ici)">★</li>}
          </ol>
        )}

        {lignes.length > 0 && (
          <div className="apf-section" aria-label="Les étapes de la section, dans l'ordre">
            {lignes.map((l) => (
              <div key={l.nom} className="apf-palier" data-ici={l.etapes.some((e) => e.ici) ? "" : undefined}>
                <span className="apf-palier-nom">{l.nom}</span>
                <span className="apf-etapes">
                  {l.etapes.map((e) => (
                    <span key={e.node.id} className="apf-etape" data-etat={e.status} data-ici={e.ici ? "" : undefined} data-facultatif={e.node.optional ? "" : undefined} title={`${typeDe(e.node)} · ${e.node.title} : ${ETAT[e.status]}${e.node.optional ? " (facultatif)" : ""}`}>
                      {e.status === "done" ? "✓" : icone(e.node)}
                      {e.ici && <em>ici</em>}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="apf-avant">
          <h3>À finir avant</h3>
          <ul>
            {montres.map(({ node: n, open }) => ligne(n, open))}
          </ul>
          <p className="muted small">
            {autres > 0 && `Et ${autres} autre${autres > 1 ? "s" : ""}. `}
            {place.reste > place.avant.length
              ? `En tout, encore ${place.reste} étapes à finir sur le fil avant celle-ci.`
              : place.reste === 1 ? "C'est la dernière étape avant celle-ci." : `Ce sont les ${place.reste} dernières étapes avant celle-ci.`}
          </p>
          {debut.length > 0 && (
            <>
              <h3>Par où commencer</h3>
              <ul>{debut.map((n) => ligne(n, true))}</ul>
            </>
          )}
        </div>

        <div className="apf-actions">
          {!liens.has(suite.href) && <Link className="btn pri" href={suite.href} onClick={() => ref.current?.close()}>Reprendre : {suite.title} →</Link>}
          <Link className="btn" href="/fil-rouge" onClick={() => { setFilAt(node.ch ? node.id : node.level === 1 ? "certif" : `n${node.level}-certif`); ref.current?.close(); }}>Voir sur le fil rouge</Link>
        </div>
      </div>
    </dialog>
  );
}

/** Une carte verrouillée : un bouton qui ouvre l'aperçu, jamais un lien. */
export function CarteVerrouillee({ node, nom, className = "", children }: { node?: PathNode; nom?: string; className?: string; children: ReactNode }) {
  const ouvrir = useApercuFil();
  if (!node) return <div className={`card is-locked ${className}`} aria-disabled="true">{children}</div>;
  return (
    <button type="button" className={`card is-locked ${className}`} onClick={() => ouvrir(node, nom)} aria-haspopup="dialog" title="Verrouillé : voir sa place sur le fil rouge">
      {children}
      <span className="card-place" aria-hidden="true">Voir sa place sur le fil rouge</span>
    </button>
  );
}
