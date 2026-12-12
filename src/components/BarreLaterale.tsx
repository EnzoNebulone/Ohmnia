"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useProgress } from "./ProgressProvider";
import { monRang } from "@/lib/rang";
import { aFaire, bulle } from "@/lib/quotidien";
import { RangEmblem } from "./versus/Rang";
import { IcoBoss, IcoBoutique, IcoCarnet, IcoCollection, IcoCours, IcoDefis, IcoEtabli, IcoFil, IcoMissions, IcoReglages, IcoRevision } from "./icones";

interface Lien { href: string; nom: string; icone: ReactNode; /** Autres débuts d'adresse qui allument ce lien. */ aussi?: RegExp; /** Nombre d'éléments qui attendent aujourd'hui (bulle), et ce que c'est. */ bulle?: number; quoi?: string }

/** Le type d'épreuve d'une page de niveau (/niveau/2/missions/…) allume le lien de son type. */
const DU_NIVEAU = (type: string) => new RegExp(`^/niveau/\\d+/${type}(/|$)`);

/**
 * La barre latérale : les fonctionnalités de l'accueil, avec leurs illustrations, pour passer d'une page à l'autre.
 * Présente partout, accueil compris (c'est là qu'on trouve les Réglages) ; cachée par le cours en plein écran (règle CSS sur .cours-full).
 */
export function BarreLaterale() {
  const path = usePathname() ?? "/";
  const { progress, loaded } = useProgress();
  const jour = loaded ? aFaire(progress) : null;

  const groupes: Lien[][] = [
    [
      { href: "/fil-rouge", nom: "Fil rouge", icone: <IcoFil />, aussi: /^\/niveau\/\d+\/?$/ },
      { href: "/cours", nom: "Cours", icone: <IcoCours />, aussi: DU_NIVEAU("cours") },
      { href: "/missions", nom: "Missions", icone: <IcoMissions />, aussi: DU_NIVEAU("missions") },
      { href: "/defis", nom: "Défis", icone: <IcoDefis />, aussi: DU_NIVEAU("defi") },
      { href: "/etabli", nom: "Établi 3D", icone: <IcoEtabli />, aussi: DU_NIVEAU("etabli") },
      { href: "/boss", nom: "Boss", icone: <IcoBoss />, aussi: DU_NIVEAU("boss") },
    ],
    [{ href: "/versus", nom: "Versus", icone: <RangEmblem rang={monRang(progress)} size={30} /> }],
    [
      { href: "/revision", nom: "Révision", icone: <IcoRevision />, bulle: jour?.revision, quoi: "questions à réviser aujourd'hui" },
      { href: "/carnet", nom: "Carnet", icone: <IcoCarnet />, bulle: jour?.carnet, quoi: "erreurs à revoir" },
    ],
    [
      { href: "/collection", nom: "Collection", icone: <IcoCollection /> },
      { href: "/boutique", nom: "Boutique", icone: <IcoBoutique /> },
    ],
    [{ href: "/reglages", nom: "Réglages", icone: <IcoReglages /> }],
  ];
  const actif = (l: Lien) => (path === l.href || path.startsWith(`${l.href}/`) || !!l.aussi?.test(path));

  return (
    <nav className="side-barre" aria-label="Navigation">
      {groupes.map((g, k) => (
        <ul key={k} className={`side-groupe${k === groupes.length - 1 ? " side-bas" : ""}`}>
          {g.map((l) => {
            const on = actif(l);
            return (
              <li key={l.href}>
                <Link href={l.href} className={`side-lien${on ? " on" : ""}`} aria-current={on ? "page" : undefined} title={l.bulle ? `${l.nom} : ${l.bulle} ${l.quoi}` : l.nom}>
                  <span className="side-ico">
                    {l.icone}
                    {!!l.bulle && <span className="side-bulle" aria-label={`${l.bulle} ${l.quoi}`}>{bulle(l.bulle)}</span>}
                  </span>
                  <span className="side-nom">{l.nom}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
    </nav>
  );
}
