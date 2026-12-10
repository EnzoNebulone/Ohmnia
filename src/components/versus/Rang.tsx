"use client";
/** L'emblème du rang classé (un hexagone de métal frappé d'un éclair), et la carte de rang du profil et de l'accueil. */
import { useId } from "react";
import { rangOf, LEGENDE, type Rang } from "@/lib/rang";

const HEX = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i - Math.PI / 2; return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`; }).join(" ");
const BOLT = "M54 22 L36 53 L49 53 L44 78 L65 44 L52 44 Z";

/** Nombre de crans sous l'emblème : III = 1, II = 2, I = 3. */
export const crans = (r: Rang) => (r.div === "III" ? 1 : r.div === "II" ? 2 : r.div === "I" ? 3 : 0);

export function RangEmblem({ rang, size = 56, className = "" }: { rang: Rang; size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const { palier, index } = rang;
  const n = crans(rang);
  const legende = palier.id === "legende";
  return (
    <svg className={`rang-emb r-${palier.id} ${className}`} width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`Rang ${rang.nom}`}>
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palier.light} />
          <stop offset=".55" stopColor={palier.color} />
          <stop offset="1" stopColor="#2a2118" />
        </linearGradient>
        <radialGradient id={`g${id}`} cx=".5" cy=".5" r=".5">
          <stop offset=".55" stopColor={palier.color} stopOpacity=".55" />
          <stop offset="1" stopColor={palier.color} stopOpacity="0" />
        </radialGradient>
      </defs>
      {index >= 4 && <circle cx="50" cy="50" r="50" fill={`url(#g${id})`} className={legende ? "rang-pulse" : undefined} />}
      {/* Ailes à partir de l'Or. */}
      {index >= 3 && (
        <g fill={`url(#m${id})`} stroke="#0f0f10" strokeWidth="2">
          <path d="M14 36 L2 30 L8 50 L2 70 L16 62 Z" />
          <path d="M86 36 L98 30 L92 50 L98 70 L84 62 Z" />
        </g>
      )}
      {/* Couronne à partir du Diamant. */}
      {index >= 5 && <path d="M34 12 L40 2 L46 9 L50 0 L54 9 L60 2 L66 12 Z" fill={`url(#m${id})`} stroke="#0f0f10" strokeWidth="2" />}
      <polygon points={HEX(50, 50, 40)} fill={`url(#m${id})`} stroke="#0f0f10" strokeWidth="3" />
      <polygon points={HEX(50, 50, 30)} fill="#151517" stroke={palier.light} strokeOpacity=".35" strokeWidth="1.5" />
      <path d={BOLT} fill={`url(#m${id})`} stroke="#0f0f10" strokeWidth="1.5" strokeLinejoin="round" />
      {n > 0 && (
        <g fill={palier.color} stroke="#0f0f10" strokeWidth="1.5">
          {Array.from({ length: n }, (_, i) => { const x = 50 + (i - (n - 1) / 2) * 13; return <path key={i} d={`M${x - 5} 88 L${x} 94 L${x + 5} 88 L${x + 5} 84 L${x} 90 L${x - 5} 84 Z`} />; })}
        </g>
      )}
    </svg>
  );
}

/** La carte de rang : l'emblème, le nom, la barre de la division et ce qu'il manque. */
export function RangCarte({ points, best, serie, compact }: { points: number; best?: number; serie?: number; compact?: boolean }) {
  const r = rangOf(points);
  const legende = r.palier.id === "legende";
  return (
    <div className={`rang-carte${compact ? " compact" : ""}`} style={{ ["--rc" as string]: r.palier.color }}>
      <RangEmblem rang={r} size={compact ? 64 : 96} />
      <div className="rang-txt">
        <small>Rang versus</small>
        <b>{r.nom}</b>
        <div className="rang-bar" aria-hidden="true"><i style={{ width: `${(legende ? 1 : r.ratio) * 100}%` }} /></div>
        <span className="muted small">
          {legende ? `${(points - LEGENDE).toLocaleString("fr-FR")} pts au-dessus du seuil de Légende` : `${r.points % 100}/100 pts · ${r.manque} pts avant ${r.suivant}`}
          {serie && serie >= 2 ? ` · série de ${serie} victoires` : ""}
          {best !== undefined && best > points ? ` · record ${rangOf(best).nom}` : ""}
        </span>
      </div>
    </div>
  );
}
