"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useProgress } from "./ProgressProvider";
import { defisOf } from "@/engine/defi";
import { Cours } from "./niveau1/Cours";
import { MissionList } from "./niveau1/Missions";
import { ConceptionView } from "./niveau1/Conception";
import { CONCEPTIONS } from "@/engine/conceptions";
import { DefiList, DefiRun } from "./niveau1/Defis";
import { MontageList, MontageView } from "./etabli/Etabli";
import { MONTAGES } from "@/content/niveau-1/montages";
import { Lock, Locked } from "./Locked";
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

  let body: React.ReactNode;
  if (tab === "cours") body = <Cours level={level} />;
  else if (tab === "missions") {
    const concept = CONCEPTIONS.find((c) => c.id === params.get("m") && (c.level ?? 1) === level);
    const ca = concept && access(progress, "mission", concept.id);
    body = !concept ? <MissionList level={level} /> : ca && !ca.open ? <Locked after={ca.after} reason={ca.reason} what={`La mission « ${concept.title} »`} /> : <ConceptionView key={concept.id} m={concept} />;
  } else if (tab === "defi") {
    const da = defi && access(progress, "defi", defi.id);
    body = !defi ? <DefiList level={level} /> : da && !da.open ? <Locked after={da.after} reason={da.reason} what={`Le défi « ${defi.title} »`} /> : <DefiRun key={defi.id} d={defi} />;
  }
  else if (tab === "boss") {
    const ch = Number(params.get("c"));
    body = ch >= 1 ? <BossFight key={`${level}.${ch}`} level={level} chapter={ch} /> : <BossList level={level} />;
  }
  else {
    const montage = MONTAGES.find((m) => m.id === params.get("m") && (m.level ?? 1) === level);
    const mo = montage && access(progress, "montage", montage.id);
    body = !montage ? <MontageList level={level} /> : mo && !mo.open ? <Locked after={mo.after} reason={mo.reason} what={`Le montage « ${montage.title} »`} /> : <MontageView key={montage.id} m={montage} />;
  }

  return (
    <>
      <div className="head">
        <div>
          <p className="kicker">Niveau {level} · chapitre {level} de The Art of Electronics</p>
          <h1 className="h-level">{LEVELS[level - 1].name}</h1>
          <p className="muted small">{COURS[level].chapitres.map((c, i) => `${level}.${i + 1} ${c}`).join(" · ")}</p>
        </div>
        <nav className="tabs" aria-label={`Sections du niveau ${level}`}>
          {TABS.map(([k, t]) => {
            const open = k === "boss" ? true : sectionOpen(progress, k, level);
            return (
              <Link key={k} href={`/niveau/${level}/${k}`} aria-current={tab === k ? "page" : undefined} className={open ? "" : "is-locked"}>
                {!open && <Lock />}{t}
              </Link>
            );
          })}
        </nav>
      </div>
      {body}
    </>
  );
}
