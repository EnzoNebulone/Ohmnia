"use client";
/**
 * Le retour visible de tout changement de page : dès le clic, une barre jaune part en haut de l'écran et l'élément
 * cliqué se met à battre ; les deux s'arrêtent quand la nouvelle page est affichée.
 * Tout passe par le DOM, sans rendu React : le retour s'affiche à l'image qui suit le clic, même si la page calcule,
 * et la barre n'avance que par transform (elle reste fluide pendant que la page suivante se prépare).
 */
import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { oublieRetourLecon } from "@/lib/origine";
import { NAV_DEBUT, changeDePage } from "@/lib/navigation";

const CLIQUABLE = "a,button,[role=button],[role=tab],[role=link],summary";
/** Sans arrivée au bout de ce délai, on rend la main (page jamais arrivée, clic annulé). */
const SECURITE = 12000;

export function BarreNavigation() {
  const path = usePathname();
  const params = useSearchParams();
  const barre = useRef<HTMLDivElement>(null);
  // Un retour « vers le schéma » ne vaut que tant qu'on reste dans les cours.
  useEffect(() => oublieRetourLecon(path), [path]);
  const etat = useRef<{ marque: Element | null; garde: number; clic: { el: Element; t: number } | null; ici: string; fin: () => void }>({ marque: null, garde: 0, clic: null, ici: "", fin: () => {} });

  useEffect(() => {
    const e = etat.current;
    const racine = document.documentElement;

    const finir = () => {
      window.clearTimeout(e.garde);
      e.marque?.removeAttribute("data-en-cours");
      e.marque = null;
      if (!racine.hasAttribute("data-nav")) return;
      racine.removeAttribute("data-nav");
      const b = barre.current;
      if (b) { b.classList.remove("on"); b.classList.add("fin"); }
    };
    e.fin = finir;

    const demarrer = (source: Element | null) => {
      window.clearTimeout(e.garde);
      e.garde = window.setTimeout(finir, SECURITE);
      if (source && source !== e.marque) {
        e.marque?.removeAttribute("data-en-cours");
        e.marque = source;
        source.setAttribute("data-en-cours", "");
      }
      racine.setAttribute("data-nav", "");
      const b = barre.current;
      if (b) {
        b.classList.remove("on", "fin");
        void b.offsetWidth; // relance l'animation si une barre tournait déjà
        b.classList.add("on");
      }
    };

    // Un clic sur un lien interne : la barre part avant même que le lien soit traité.
    const surClic = (ev: MouseEvent) => {
      const cible = ev.target instanceof Element ? ev.target : null;
      const el = cible?.closest(CLIQUABLE) ?? null;
      if (el) e.clic = { el, t: performance.now() };
      if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const a = cible?.closest("a[href]");
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      if (!changeDePage(a.href)) return;
      demarrer(a);
    };
    // Un départ décidé par le code (useNaviguer) : on marque l'élément qui vient d'être cliqué.
    const surAnnonce = () => {
      const c = e.clic && performance.now() - e.clic.t < 400 ? e.clic.el : null;
      demarrer(c);
    };
    // Retour ou avance du navigateur (un simple changement d'ancre ne charge rien).
    const surRetour = () => { if (window.location.pathname + window.location.search !== e.ici) demarrer(null); };
    // Sur iOS, :active ne s'affiche que si la page écoute le toucher.
    const rien = () => {};

    document.addEventListener("click", surClic, true);
    document.addEventListener("touchstart", rien, { passive: true });
    window.addEventListener(NAV_DEBUT, surAnnonce);
    window.addEventListener("popstate", surRetour);
    return () => {
      document.removeEventListener("click", surClic, true);
      document.removeEventListener("touchstart", rien);
      window.removeEventListener(NAV_DEBUT, surAnnonce);
      window.removeEventListener("popstate", surRetour);
      finir();
    };
  }, []);

  // La nouvelle page est là : la barre file au bout et s'efface.
  useEffect(() => {
    etat.current.ici = window.location.pathname + window.location.search;
    etat.current.fin();
  }, [path, params]);

  return <div ref={barre} className="nav-barre" aria-hidden="true"><i /></div>;
}
