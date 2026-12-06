"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Bench, Readout, formatMilliamps } from "./Bench";
import { useProgress } from "./ProgressProvider";
import { readBench, type BenchConfig } from "@/engine/bench";
import { E12 } from "@/engine/e12";
import { missionBench, type Grade } from "@/engine/mission";
import { defisOf } from "@/engine/defi";
import { MISSIONS } from "@/content/niveau-1";
import { Atelier, type AtelierState } from "./niveau1/Atelier";
import { Cours } from "./niveau1/Cours";
import { MissionList, MissionPanel } from "./niveau1/Missions";
import { DefiList, DefiRun } from "./niveau1/Defis";
import { MontageList, MontageView } from "./etabli/Etabli";
import { MONTAGES } from "@/content/niveau-1/montages";
import { Lock, Locked } from "./Locked";
import { access } from "@/lib/parcours";
import { sectionOpen } from "@/lib/nextStep";

type Tab = "cours" | "atelier" | "missions" | "defi" | "etabli";
const TABS: [Tab, string][] = [["cours", "Cours"], ["atelier", "Atelier"], ["missions", "Missions"], ["defi", "Défi"], ["etabli", "Établi 3D"]];
const isTab = (x: string | undefined): x is Tab => TABS.some(([k]) => k === x);
const I100 = E12.indexOf(100);

/**
 * Le niveau 1 : chaque onglet occupe toute la largeur.
 * Le banc n'apparaît que là où il sert (atelier et mission ouverte).
 */
export function Level1() {
  const path = usePathname();
  const params = useSearchParams();
  const seg = path.split("/").at(-1);
  const tab: Tab = isTab(seg) ? seg : "atelier";

  const [atelier, setAtelier] = useState<AtelierState>({
    volts: 9, ledColor: "rouge", ledCount: 1, ri: E12.indexOf(470), noR: false, reversed: false, closed: true, mode: "A", burnt: false, peak: 0,
  });
  const [msel, setMsel] = useState<Record<string, number>>({});
  const [mrev, setMrev] = useState<Record<string, boolean>>({});
  const [grades, setGrades] = useState<Record<string, Grade | null>>({});

  const mission = tab === "missions" ? MISSIONS.find((m) => m.id === params.get("m")) : undefined;
  const defi = tab === "defi" ? defisOf(1).find((d) => d.id === params.get("d")) : undefined;

  const { badge, bump, toast, progress } = useProgress();
  const atelierAccess = access(progress, "atelier", "atelier");

  // L'atelier réagit en direct : une LED trop alimentée grille.
  const atelierConfig: BenchConfig = {
    volts: atelier.volts, ledColor: atelier.ledColor, ledCount: atelier.ledCount,
    ohms: atelier.noR ? null : E12[atelier.ri], reversed: atelier.reversed, closed: atelier.closed,
  };
  const atelierReading = useMemo(() => readBench(atelierConfig), [JSON.stringify(atelierConfig)]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (tab !== "atelier" || !atelierAccess.open || atelier.burnt || !atelier.closed) return;
    if (atelierReading.burnt) {
      const peak = atelierReading.current;
      setAtelier((a) => ({ ...a, burnt: true, peak }));
      toast(`La LED a grillé : ${formatMilliamps(peak)} pour 30 mA maximum`);
      badge("grille");
      bump("ledsBurnt");
    } else if (atelierReading.lit) {
      badge("lumiere");
      if (atelier.ledCount === 3) badge("serie");
    }
  }, [tab, atelierAccess.open, atelierReading, atelier.burnt, atelier.closed, atelier.ledCount, badge, bump, toast]);

  let body: React.ReactNode;
  if (tab === "cours") body = <Cours />;
  else if (tab === "atelier" && !atelierAccess.open) body = <Locked after={atelierAccess.after} what="L'atelier" />;
  else if (tab === "atelier") {
    const on = atelier.closed && !atelier.burnt;
    body = (
      <div className="grid">
        <div className="bench">
          <Bench config={atelierConfig} reading={atelierReading} burnt={atelier.burnt} mode={atelier.mode}
            onToggleSwitch={() => setAtelier((a) => ({ ...a, closed: !a.closed }))} />
          <Readout reading={atelierReading} on={on} />
        </div>
        <div className="side"><Atelier s={atelier} set={setAtelier} /></div>
      </div>
    );
  } else if (tab === "missions") {
    const ma = mission && access(progress, "mission", mission.id);
    if (!mission) body = <MissionList />;
    else if (ma && !ma.open) body = <Locked after={ma.after} what={`La mission « ${mission.title} »`} />;
    else {
      const id = mission.id;
      const ri = msel[id] ?? I100;
      const grade = grades[id] ?? null;
      const config = missionBench(mission, { ohms: E12[ri], reversed: !!mrev[id] }, grade !== null);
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
              m={mission}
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
            const open = sectionOpen(progress, k === "defi" ? "defi" : k);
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
