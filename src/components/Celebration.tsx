"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { NODE_XP, PARCOURS, nextNode, unlockedBy } from "@/lib/parcours";
import { stepOf } from "@/lib/nextStep";
import { TITLES, titleOf, type Progress } from "@/lib/progress";

/** Ce qui se fête : une étape du fil rouge, un nouveau titre gagné avec l'XP, une certification. `from` = l'XP juste avant. */
export type Party =
  | { kind: "node"; id: string; title: string | null; from: number }
  | { kind: "level"; from: number }
  | { kind: "cert"; title: string; sub: string; href?: string; cta?: string; from: number };

/** Les étincelles qui jaillissent de l'emblème : angle, portée, délai et teinte fixés une fois pour toutes. */
const ETINCELLES = Array.from({ length: 28 }, (_, i) => ({
  a: (i * 360) / 28 + ((i * 53) % 11) - 5,
  d: 150 + ((i * 71) % 130),
  t: ((i * 37) % 9) * 0.018,
  c: ["#ffc700", "#ffe27a", "#ffffff", "#ffb300"][i % 4],
  l: i % 3 === 0,
}));

/** Les paillettes qui tombent ensuite, jaune et blanc seulement. */
export const PAILLETTES = Array.from({ length: 30 }, (_, i) => ({
  x: (i * 37) % 100,
  t: 0.35 + (i % 10) * 0.08,
  c: ["#ffc700", "#f2f2f2", "#ffe27a"][i % 3],
  r: (i * 47) % 360,
}));

const sansMouvement = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Fait défiler un nombre dans `el` de `de` à `a`, sans repasser par React à chaque image. */
function useCompteur(ref: React.RefObject<HTMLElement | null>, de: number, a: number, delai: number, duree: number, prefixe = "") {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ecrire = (v: number) => { el.textContent = prefixe + Math.round(v).toLocaleString("fr-FR"); };
    if (sansMouvement() || de === a) { ecrire(a); return; }
    ecrire(de);
    let raf = 0;
    const debut = performance.now() + delai;
    const pas = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - debut) / duree));
      ecrire(de + (a - de) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [ref, de, a, delai, duree, prefixe]);
}

export function Embleme({ kind }: { kind: Party["kind"] }) {
  return (
    <div className="fete-embleme" aria-hidden="true">
      <div className="fete-etincelles">
        {ETINCELLES.map((s, i) => (
          <i key={i} className={s.l ? "long" : undefined} style={{ "--a": `${s.a}deg`, "--d": `${s.d}px`, animationDelay: `${0.12 + s.t}s`, background: s.c, color: s.c } as CSSProperties} />
        ))}
      </div>
      <span className="fete-onde" />
      <span className="fete-onde o2" />
      <svg className="fete-couronne" viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" /></svg>
      <svg className="fete-hexa" viewBox="0 0 100 100">
        <polygon className="fond" points="50,3 91,26.5 91,73.5 50,97 9,73.5 9,26.5" />
        <polygon className="lisere" points="50,11 84,30.5 84,69.5 50,89 16,69.5 16,30.5" />
        {kind === "level" && <path className="motif" d="M31 58 50 40 69 58M31 74 50 56 69 74" />}
        {kind === "node" && <path className="motif" d="M30 51 44 65 71 36" />}
        {kind === "cert" && <path className="motif plein" d="M50 25l7.6 15.4 17 2.5-12.3 12 2.9 16.9L50 63.8l-15.2 8 2.9-16.9-12.3-12 17-2.5z" />}
      </svg>
      <span className="fete-reflet" />
    </div>
  );
}

/** La fête : étape validée, titre gagné ou certification, avec ce qui se débloque et la suite en un clic. */
export default function Celebration({ party, progress, close }: { party: Party; progress: Progress; close: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [close]);

  const total = useRef<HTMLElement>(null);
  const gain = useRef<HTMLElement>(null);
  const rang = titleOf(progress.xp);
  const ancien = TITLES[rang.index - 1];
  // Un nouveau titre se fête aussi quand il arrive avec une étape.
  const monte = party.kind === "level" || (party.kind === "node" && !!party.title);
  const gagne = Math.max(0, progress.xp - party.from);
  useCompteur(gain, 0, party.kind === "node" ? NODE_XP : party.kind === "cert" ? 200 : gagne, 350, 700, "+");
  useCompteur(total, party.from, progress.xp, 450, 1100);

  let kicker: string;
  let title: string;
  let sub = "";
  let next: { href: string; title: string; cta: string } | null = null;
  let unlocked: string[] = [];
  if (party.kind === "node") {
    unlocked = unlockedBy(progress, party.id).map((n) => n.title);
    kicker = "Étape validée";
    title = PARCOURS.find((n) => n.id === party.id)?.title ?? "Étape validée !";
    const suite = nextNode(progress);
    if (suite) {
      const st = stepOf(progress, suite);
      next = { href: st.href, title: st.title, cta: st.cta };
    }
  } else if (party.kind === "level") {
    kicker = "Niveau supérieur";
    title = rang.name;
    sub = rang.motto;
  } else {
    kicker = "Certification obtenue";
    title = party.title;
    sub = party.sub;
    if (party.href) next = { href: party.href, title: party.cta ?? "", cta: party.cta ?? "Continuer" };
  }

  return (
    <div className={`party fete-${party.kind}${monte ? " fete-monte" : ""}`} role="dialog" aria-modal="true" aria-label={`${kicker} : ${title}`} onClick={close}>
      <div className="fete-rayons" aria-hidden="true" />
      <div className="fete-eclair" aria-hidden="true" />
      <div className="confetti" aria-hidden="true">
        {PAILLETTES.map((p, i) => <i key={i} style={{ left: `${p.x}%`, animationDelay: `${p.t}s`, background: p.c, "--r": `${p.r}deg` } as CSSProperties} />)}
      </div>
      <div className="party-card" onClick={(e) => e.stopPropagation()}>
        <Embleme kind={party.kind} />
        <small className="fete-kicker fete-in" style={{ "--i": 0 } as CSSProperties}>{kicker}</small>

        {party.kind === "level" ? (
          <div className="fete-rang" aria-hidden="true">
            {ancien && <span className="fete-ancien">{ancien.name}</span>}
            <h2 className="fete-nouveau">{title}</h2>
          </div>
        ) : (
          <h2 className="fete-in" style={{ "--i": 1 } as CSSProperties}>{title}</h2>
        )}
        {party.kind === "level" && <span className="sr-only">{title}</span>}
        {sub && <p className="muted fete-in fete-devise" style={{ "--i": 2 } as CSSProperties}>{sub}</p>}

        <div className="fete-xp fete-in" style={{ "--i": 2 } as CSSProperties}>
          <b ref={gain} className="fete-gain">+0</b>
          <span>XP</span>
          <span className="fete-total"><b ref={total}>{party.from.toLocaleString("fr-FR")}</b> XP au total</span>
        </div>

        <div className={`fete-barre fete-in${monte ? " pleine" : ""}`} style={{ "--i": 3, "--r": Math.max(0.02, rang.ratio) } as CSSProperties}>
          {monte && <i className="avant" />}
          <i className="apres" />
          <small>
            {rang.next ? <>Prochain titre : <b>{rang.next.name}</b> à {rang.next.xp.toLocaleString("fr-FR")} XP</> : <b>Titre maximal atteint</b>}
          </small>
        </div>

        {party.kind === "node" && party.title && (
          <div className="fete-titre-gagne fete-in" style={{ "--i": 4 } as CSSProperties}>
            <span className="fete-chevron" aria-hidden="true">▲</span>
            Nouveau titre : <b>{party.title}</b>
          </div>
        )}

        {next && (
          <div className="party-next fete-in" style={{ "--i": 5 } as CSSProperties}>
            <small>{party.kind === "node" ? "Prochaine étape conseillée" : "Débloqué"}</small>
            <b>{next.title}</b>
            {unlocked.length > 0 && (
              <p className="small muted party-unlocked">
                {unlocked.length > 1 ? `${unlocked.length} étapes s'ouvrent` : "S'ouvre"} : {unlocked.slice(0, 4).join(" · ")}{unlocked.length > 4 ? "…" : ""}
              </p>
            )}
          </div>
        )}
        <div className="seg center fete-in" style={{ "--i": 6 } as CSSProperties}>
          {next ? <Link className="btn pri big" href={next.href} onClick={close}>{next.cta} →</Link> : <button className="btn pri big" onClick={close} autoFocus>Continuer</button>}
          {next && <button className="btn big" onClick={close}>Plus tard</button>}
        </div>
      </div>
    </div>
  );
}
