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

type Tab = "cours" | "missions" | "defi" | "etabli";
const TABS: [Tab, string][] = [["cours", "Cours"], ["missions", "Missions"], ["defi", "Défi"], ["etabli", "Établi 3D"]];
const isTab = (x: string | undefined): x is Tab => TABS.some(([k]) => k === x);

/**
 * Le niveau 1 : chaque onglet occupe toute la largeur.
 * Une mission ou un montage ouvert occupe toute la scène.
 */
export function Level1() {
  const path = usePathname();
  const params = useSearchParams();
  const seg = path.split("/").at(-1);
  const tab: Tab = isTab(seg) ? seg : "cours";

  const defi = tab === "defi" ? defisOf(1).find((d) => d.id === params.get("d")) : undefined;
  const { progress } = useProgress();

  let body: React.ReactNode;
  if (tab === "cours") body = <Cours />;
  else if (tab === "missions") {
    const concept = CONCEPTIONS.find((c) => c.id === params.get("m"));
    const ca = concept && access(progress, "mission", concept.id);
    body = !concept ? <MissionList /> : ca && !ca.open ? <Locked after={ca.after} reason={ca.reason} what={`La mission « ${concept.title} »`} /> : <ConceptionView key={concept.id} m={concept} />;
  } else if (tab === "defi") {
    const da = defi && access(progress, "defi", defi.id);
    body = !defi ? <DefiList /> : da && !da.open ? <Locked after={da.after} reason={da.reason} what={`Le défi « ${defi.title} »`} /> : <DefiRun key={defi.id} d={defi} />;
  }
  else {
    const montage = MONTAGES.find((m) => m.id === params.get("m"));
    const mo = montage && access(progress, "montage", montage.id);
    body = !montage ? <MontageList /> : mo && !mo.open ? <Locked after={mo.after} reason={mo.reason} what={`Le montage « ${montage.title} »`} /> : <MontageView key={montage.id} m={montage} />;
  }

  return (
    <>
      <div className="head">
        <div>
          <p className="kicker">Niveau 1 · Fondamentaux</p>
          <h1 className="h-level">Les fondamentaux de l&apos;électricité</h1>
        </div>
        <nav className="tabs" aria-label="Sections du niveau 1">
          {TABS.map(([k, t]) => {
            const open = sectionOpen(progress, k);
            return (
              <Link key={k} href={`/niveau/1/${k}`} aria-current={tab === k ? "page" : undefined} className={open ? "" : "is-locked"}>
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
