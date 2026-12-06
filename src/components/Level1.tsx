"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Bench, Readout } from "./Bench";
import { useProgress } from "./ProgressProvider";
import { readBench } from "@/engine/bench";
import { E12 } from "@/engine/e12";
import { missionBench, type Grade, type Mission } from "@/engine/mission";
import { ledVariant } from "@/engine/variant";
import { defisOf } from "@/engine/defi";
import { MISSIONS } from "@/content/niveau-1";
import { Cours } from "./niveau1/Cours";
import { MissionList, MissionPanel } from "./niveau1/Missions";
import { ConceptionView } from "./niveau1/Conception";
import { CONCEPTIONS } from "@/engine/schema";
import { DefiList, DefiRun } from "./niveau1/Defis";
import { MontageList, MontageView } from "./etabli/Etabli";
import { MONTAGES } from "@/content/niveau-1/montages";
import { Lock, Locked } from "./Locked";
import { access } from "@/lib/parcours";
import { sectionOpen } from "@/lib/nextStep";

type Tab = "cours" | "missions" | "defi" | "etabli";
const TABS: [Tab, string][] = [["cours", "Cours"], ["missions", "Missions"], ["defi", "Défi"], ["etabli", "Établi 3D"]];
const isTab = (x: string | undefined): x is Tab => TABS.some(([k]) => k === x);
const I100 = E12.indexOf(100);

/**
 * Le niveau 1 : chaque onglet occupe toute la largeur.
 * Le banc n'apparaît que dans une mission ouverte.
 */
export function Level1() {
  const path = usePathname();
  const params = useSearchParams();
  const seg = path.split("/").at(-1);
  const tab: Tab = isTab(seg) ? seg : "cours";

  const [msel, setMsel] = useState<Record<string, number>>({});
  const [mrev, setMrev] = useState<Record<string, boolean>>({});
  const [grades, setGrades] = useState<Record<string, Grade | null>>({});
  /** Essai en cours de chaque mission : ses valeurs et ses tentatives. Un nouvel essai repart de zéro. */
  const [runs, setRuns] = useState<Record<string, { m: Mission; tries: number; n: number }>>({});

  const mission = tab === "missions" ? MISSIONS.find((m) => m.id === params.get("m")) : undefined;
  const defi = tab === "defi" ? defisOf(1).find((d) => d.id === params.get("d")) : undefined;

  const { progress, loaded } = useProgress();
  const mid = mission?.id;
  // Une mission déjà tentée se rejoue avec d'autres valeurs : la 3e étoile ne s'obtient pas de mémoire.
  useEffect(() => {
    if (!loaded || !mid) return;
    const base = MISSIONS.find((x) => x.id === mid)!;
    setRuns((r) => (r[mid] ? r : { ...r, [mid]: { m: (progress.tries[mid] ?? 0) > 0 ? ledVariant(base) : base, tries: 0, n: 1 } }));
  }, [loaded, mid, progress.tries]);

  let body: React.ReactNode;
  if (tab === "cours") body = <Cours />;
  else if (tab === "missions") {
    const ma = mission && access(progress, "mission", mission.id);
    const concept = CONCEPTIONS.find((c) => c.id === params.get("m"));
    const ca = concept && access(progress, "mission", concept.id);
    if (concept) body = ca && !ca.open ? <Locked after={ca.after} what={`La mission « ${concept.title} »`} /> : <ConceptionView key={concept.id} m={concept} />;
    else if (!mission) body = <MissionList />;
    else if (ma && !ma.open) body = <Locked after={ma.after} what={`La mission « ${mission.title} »`} />;
    else {
      const id = mission.id;
      const run = runs[id] ?? { m: mission, tries: 0, n: 1 };
      const ri = msel[id] ?? I100;
      const grade = grades[id] ?? null;
      const config = missionBench(run.m, { ohms: E12[ri], reversed: !!mrev[id] }, grade !== null);
      const reading = readBench(config);
      const burnt = !!grade && reading.burnt;
      body = (
        <div className="grid">
          <div className="bench">
            <Bench config={config} reading={reading} burnt={burnt} mode="A" />
            <Readout reading={reading} on={config.closed && !burnt} />
          </div>
          <div className="side">
            <MissionPanel
              key={`${id}-${run.n}`}
              m={run.m}
              run={run}
              onTry={() => setRuns((r) => ({ ...r, [id]: { ...run, tries: run.tries + 1 } }))}
              onReplay={() => {
                setRuns((r) => ({ ...r, [id]: { m: ledVariant(mission), tries: 0, n: run.n + 1 } }));
                setGrades((g) => ({ ...g, [id]: null }));
                setMrev((s) => ({ ...s, [id]: false }));
              }}
              ri={ri}
              setRi={(v) => { setMsel((s) => ({ ...s, [id]: v })); setGrades((g) => ({ ...g, [id]: null })); }}
              reversed={!!mrev[id]}
              toggleRev={() => { setMrev((s) => ({ ...s, [id]: !s[id] })); setGrades((g) => ({ ...g, [id]: null })); }}
              grade={grade}
              setGrade={(g) => setGrades((s) => ({ ...s, [id]: g }))}
            />
          </div>
        </div>
      );
    }
  } else if (tab === "defi") {
    const da = defi && access(progress, "defi", defi.id);
    body = !defi ? <DefiList /> : da && !da.open ? <Locked after={da.after} what={`Le défi « ${defi.title} »`} /> : <DefiRun key={defi.id} d={defi} />;
  }
  else {
    const montage = MONTAGES.find((m) => m.id === params.get("m"));
    const mo = montage && access(progress, "montage", montage.id);
    body = !montage ? <MontageList /> : mo && !mo.open ? <Locked after={mo.after} what={`Le montage « ${montage.title} »`} /> : <MontageView key={montage.id} m={montage} />;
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
