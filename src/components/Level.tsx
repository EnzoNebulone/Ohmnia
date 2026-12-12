"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { HUB_OF, hubOrigine, useOrigine } from "@/lib/origine";
import { Retour } from "./Retour";
import { useProgress } from "./ProgressProvider";
import { defisOf } from "@/engine/defi";
import { Cours } from "./niveau1/Cours";
import { ConceptionView } from "./niveau1/Conception";
import { CONCEPTIONS } from "@/engine/conceptions";
import { DefiRun } from "./niveau1/Defis";
import { MontageView } from "./etabli/Etabli";
import { MONTAGES } from "@/content/niveau-1/montages";
import { Introuvable, Lock, Locked } from "./Locked";
import { access } from "@/lib/parcours";
import { sectionOpen } from "@/lib/nextStep";
import { LEVELS } from "@/lib/progress";
import { COURS } from "@/content/cours";
import { BossFight, BossList } from "./boss/BossFight";

type Tab = "cours" | "missions" | "defi" | "etabli" | "boss";
const TABS: [Tab, string][] = [["cours", "Cours"], ["missions", "Missions"], ["defi", "Défi"], ["etabli", "Établi 3D"], ["boss", "Boss"]];
const isTab = (x: string | undefined): x is Tab => TABS.some(([k]) => k === x);

/**
 * Un niveau : chaque onglet occupe toute la largeur.
 * Une mission ou un montage ouvert occupe toute la scène.
 */
export function Level({ level }: { level: number }) {
  const path = usePathname();
  const params = useSearchParams();
  const seg = path.split("/").at(-1);
  const tab: Tab = isTab(seg) ? seg : "cours";

  const defi = tab === "defi" ? defisOf(level).find((d) => d.id === params.get("d")) : undefined;
  const { progress } = useProgress();

  const router = useRouter();
  const hasItem = tab === "cours" || (tab === "boss" ? Number(params.get("c")) >= 1 : tab === "defi" ? !!params.get("d") : !!params.get("m"));
  // Les listes d'un niveau vivent désormais dans les pages globales (/missions, /defis…).
  useEffect(() => { if (!hasItem) router.replace(hubOrigine(tab, level).href); }, [hasItem, tab, level, router]);
  if (!hasItem) return null;

  let body: React.ReactNode;
  if (tab === "cours") body = <Cours level={level} />;
  else if (tab === "missions") {
    const concept = CONCEPTIONS.find((c) => c.id === params.get("m") && (c.level ?? 1) === level);
    const ca = concept && access(progress, "mission", concept.id);
    body = !concept ? <Introuvable what={`Mission « ${params.get("m")} »`} /> : ca && !ca.open ? <Locked after={ca.after} reason={ca.reason} what={`Mission · ${concept.title}`} /> : <ConceptionView key={concept.id} m={concept} />;
  } else if (tab === "defi") {
    const da = defi && access(progress, "defi", defi.id);
    body = !defi ? <Introuvable what={`Défi « ${params.get("d")} »`} /> : da && !da.open ? <Locked after={da.after} reason={da.reason} what={`Défi · ${defi.title}`} /> : <DefiRun key={defi.id} d={defi} />;
  }
  else if (tab === "boss") {
    const ch = Number(params.get("c"));
    body = ch >= 1 ? <BossFight key={`${level}.${ch}`} level={level} chapter={ch} /> : <BossList level={level} />;
  }
  else {
    const montage = MONTAGES.find((m) => m.id === params.get("m") && (m.level ?? 1) === level);
    const mo = montage && access(progress, "montage", montage.id);
    body = !montage ? <Introuvable what={`Montage « ${params.get("m")} »`} /> : mo && !mo.open ? <Locked after={mo.after} reason={mo.reason} what={`Établi 3D · ${montage.title}`} /> : <MontageView key={montage.id} m={montage} />;
  }

  return (
    <>
      {tab === "boss" && <BackArrow level={level} section={tab} />}
      {body}
    </>
  );
}

/** La flèche retour : vers le fil rouge ou la page globale, selon d'où l'élément a été lancé. */
export function BackArrow({ level, section }: { level: number; section: keyof typeof HUB_OF }) {
  const o = useOrigine(hubOrigine(section, level));
  return <div className="retour-ligne"><Retour href={o.href} label={`Retour : ${o.label}`} /></div>;
}
