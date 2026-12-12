/**
 * Les illustrations des fonctionnalités, partagées par les tuiles de l'accueil et la barre latérale.
 * Leurs couleurs viennent des classes ic-* (globals.css), sous .tile-ico ou .side-ico.
 */

export function IcoFil() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-wire" d="M8 74 C 30 74, 26 40, 52 40 S 76 14, 110 16" />
      <circle className="ic-node done" cx="8" cy="74" r="7" />
      <circle className="ic-node done" cx="52" cy="40" r="7" />
      <circle className="ic-node live" cx="82" cy="22" r="8" />
      <path className="ic-flag" d="M110 30V4" /><path className="ic-star" d="M110 4h-18l4 6-4 6h18z" />
    </svg>
  );
}
export function IcoRevision() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <circle className="ic-ring" cx="60" cy="46" r="34" />
      <path className="ic-hand" d="M60 46V22M60 46l16 10" />
      <path className="ic-arrow" d="M26 20l-2 14 14-2" />
      <circle className="ic-node live" cx="60" cy="46" r="5" />
    </svg>
  );
}
export function IcoCarnet() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <rect className="ic-sheet" x="26" y="8" width="64" height="76" rx="6" />
      <path className="ic-spiral" d="M26 20h-6M26 34h-6M26 48h-6M26 62h-6M26 76h-6" />
      <path className="ic-cross" d="M42 26l14 14M56 26 42 40" />
      <path className="ic-check" d="M42 60l6 7 12-14" />
      <path className="ic-line" d="M66 33h14M68 61h12" />
    </svg>
  );
}
export function IcoCollection() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <rect className="ic-sheet c3" x="58" y="10" width="40" height="58" rx="5" transform="rotate(14 78 39)" />
      <rect className="ic-sheet c2" x="40" y="14" width="40" height="58" rx="5" />
      <rect className="ic-sheet c1" x="22" y="18" width="40" height="58" rx="5" transform="rotate(-12 42 47)" />
      <path className="ic-res" d="M28 47h6l3-6 5 12 5-12 5 12 3-6h6" transform="rotate(-12 42 47)" />
    </svg>
  );
}

export function IcoCours() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-sheet" d="M60 18C48 10 30 10 14 14v60c16-4 34-4 46 4z" />
      <path className="ic-sheet c1" d="M60 18c12-8 30-8 46-4v60c-16-4-34-4-46 4z" />
      <path className="ic-line" d="M24 28c9-2 19-2 28 1M24 40c9-2 19-2 28 1M24 52c9-2 19-2 28 1" />
      <path className="ic-hand" d="M70 30h26M70 42h20M70 54h24" />
    </svg>
  );
}
export function IcoMissions() {
  // Une feuille avec un schéma propre : pile à gauche, résistance en haut, lampe à droite.
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <rect className="ic-sheet" x="8" y="8" width="104" height="74" rx="6" />
      <g transform="translate(-3 3)">
        <path className="ic-res" d="M34 41V24h12l4-7 6 14 6-14 6 14 4-7h18v12M90 57v9H34V49" />
        <path className="ic-res" d="M25 41h18M29 49h10" />
        <circle className="ic-ring" cx="90" cy="46.5" r="10.5" />
        <path className="ic-line" d="M85.5 42l9 9M94.5 42l-9 9" />
      </g>
    </svg>
  );
}
export function IcoDefis() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <circle className="ic-ring" cx="52" cy="48" r="32" />
      <path className="ic-hand" d="M52 48V26M46 10h12M52 10v6" />
      <path className="ic-star" d="M92 8 74 46h14l-8 36 26-44H92z" />
    </svg>
  );
}
export function IcoEtabli() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-sheet" d="M10 52 60 28l50 24-50 24z" />
      <path className="ic-sheet c3" d="M10 52v8l50 24v-8zM110 52v8L60 84v-8z" />
      <path className="ic-line" d="M26 52l34-16M38 58l34-16M50 64l34-16" />
      <path className="ic-res" d="M44 40c0-16 8-22 16-22s16 6 16 22" />
      <circle className="ic-node live" cx="60" cy="18" r="6" />
    </svg>
  );
}
export function IcoBoss() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-sheet c1" d="M60 6l40 14v24c0 22-17 36-40 42-23-6-40-20-40-42V20z" />
      <path className="ic-star" d="M60 22c-12 0-20 8-20 18 0 6 3 10 7 13v8h26v-8c4-3 7-7 7-13 0-10-8-18-20-18z" />
      <circle cx="52" cy="40" r="4.5" fill="#0f0f10" />
      <circle cx="68" cy="40" r="4.5" fill="#0f0f10" />
      <path d="M55 61v-6M60 61v-6M65 61v-6" stroke="#0f0f10" strokeWidth="2.5" />
    </svg>
  );
}

export function IcoBoutique() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-sheet c1" d="M22 30h76l-6 52H28z" />
      <path className="ic-hand" d="M44 30v-6a16 16 0 0 1 32 0v6" />
      <circle className="ic-star" cx="60" cy="56" r="13" />
      <path d="M60 48v16M55 52h8a3 3 0 0 1 0 6h-6a3 3 0 0 0 0 6h8" stroke="#0f0f10" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
export function IcoJoueur() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <circle className="ic-sheet" cx="34" cy="30" r="13" />
      <path className="ic-sheet" d="M12 80c0-16 10-26 22-26s22 10 22 26z" />
      <circle className="ic-sheet" cx="86" cy="30" r="13" />
      <path className="ic-sheet" d="M64 80c0-16 10-26 22-26s22 10 22 26z" />
      <path className="ic-star" d="M64 22 54 46h8l-4 20 14-26h-8z" />
    </svg>
  );
}

export function IcoReglages() {
  // Roue dentée régulière : 8 dents calculées, moyeu évidé.
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path className="ic-gear" d="M85.8 37 94.5 39.1v11.8L85.8 53l-1.9 4.6 4.7 7.6-8.4 8.4-7.6-4.7-4.6 1.9-2.1 8.7H54.1L52 70.8l-4.6-1.9-7.6 4.7-8.4-8.4 4.7-7.6-1.9-4.6-8.7-2.1V39.1l8.7-2.1 1.9-4.6-4.7-7.6 8.4-8.4 7.6 4.7 4.6-1.9 2.1-8.7h11.8l2.1 8.7 4.6 1.9 7.6-4.7 8.4 8.4-4.7 7.6z" />
      <circle className="ic-moyeu" cx="60" cy="45" r="11" />
    </svg>
  );
}
