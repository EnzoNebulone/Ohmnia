"use client";

import { useEffect, useState } from "react";

/** La flèche jaune en bas à droite : elle remonte tout en haut de la page, dès qu'on a un peu défilé. Posée dans la coque : toutes les pages qui défilent l'ont. */
export function EnHaut() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const f = () => setOn(window.scrollY > 400);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <button type="button" className={`en-haut${on ? " is-on" : ""}`} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Remonter tout en haut" title="Remonter tout en haut" tabIndex={on ? 0 : -1}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
}
