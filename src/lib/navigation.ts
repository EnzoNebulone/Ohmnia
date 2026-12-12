"use client";
/**
 * Le signal « une page se charge ». Tout changement de page l'envoie dès le clic, pour que la barre jaune du haut
 * (components/BarreNavigation.tsx) parte tout de suite. Les liens l'envoient tout seuls ; le code qui change de page
 * lui-même passe par useNaviguer() à la place de useRouter().
 */
import { useMemo } from "react";
import { useRouter } from "next/navigation";

export const NAV_DEBUT = "ohmnia:nav-debut";

/** Vrai si l'adresse mène ailleurs que la page affichée (même page, même paramètres : rien ne chargera). */
export function changeDePage(href: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const u = new URL(href, window.location.href);
    if (u.origin !== window.location.origin) return false;
    return u.pathname !== window.location.pathname || u.search !== window.location.search;
  } catch {
    return false;
  }
}

/** Annonce un départ vers `href` : la barre de chargement démarre. */
export function annoncerNavigation(href: string) {
  if (!changeDePage(href)) return;
  window.dispatchEvent(new CustomEvent(NAV_DEBUT, { detail: { href } }));
}

/** Comme useRouter(), mais push et replace annoncent le départ : l'utilisateur voit que la page charge. */
export function useNaviguer() {
  const router = useRouter();
  return useMemo(() => ({
    push: (href: string) => { annoncerNavigation(href); router.push(href); },
    replace: (href: string) => { annoncerNavigation(href); router.replace(href); },
    prefetch: (href: string) => router.prefetch(href),
    back: () => router.back(),
  }), [router]);
}
