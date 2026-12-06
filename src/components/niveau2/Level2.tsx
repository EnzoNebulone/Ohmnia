"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useProgress } from "../ProgressProvider";
import { Cours } from "../niveau1/Cours";
import { DefiList, DefiRun } from "../niveau1/Defis";
import { DimensionList, DimensionView } from "./Dimension";
import { TableauList, TableauView } from "../tableau/Tableau";
import { Lock, Locked } from "../Locked";
import { defisOf } from "@/engine/defi";
import { MISSIONS_2 } from "@/content/niveau-2/missions";
import { SCENARIOS } from "@/content/niveau-2/tableau";
import { PARCOURS, access } from "@/lib/parcours";
import { levelOpen, sectionOpen, sectionsOf, type Section } from "@/lib/nextStep";

/** Le niveau 2 · Sécurité et matériel : cours, missions de dimensionnement, défis, tableau 3D. */
export function Level2() {
  const path = usePathname();
  const params = useSearchParams();
  const { progress } = useProgress();
  const sections = sectionsOf(2);
  const seg = path.split("/").at(-1) as Section;
  const tab: Section = sections.some((s) => s.id === seg) ? seg : "cours";

  let body: React.ReactNode;
  if (!levelOpen(progress, 2)) {
    body = <Locked after={PARCOURS.find((n) => n.id === "certif")!} what="Le niveau 2" />;
  } else if (tab === "cours") body = <Cours level={2} />;
  else if (tab === "missions") {
    const m = MISSIONS_2.find((x) => x.id === params.get("m"));
    const a = m && access(progress, "mission", m.id);
    body = !m ? <DimensionList /> : a && !a.open ? <Locked after={a.after} reason={a.reason} what={`La mission « ${m.title} »`} /> : <DimensionView key={m.id} m={m} />;
  } else if (tab === "defi") {
    const d = defisOf(2).find((x) => x.id === params.get("d"));
    const a = d && access(progress, "defi", d.id);
    body = !d ? <DefiList level={2} /> : a && !a.open ? <Locked after={a.after} reason={a.reason} what={`Le défi « ${d.title} »`} /> : <DefiRun key={d.id} d={d} />;
  } else {
    const m = SCENARIOS.find((x) => x.id === params.get("m"));
    const a = m && access(progress, "montage", m.id);
    body = !m ? <TableauList /> : a && !a.open ? <Locked after={a.after} reason={a.reason} what={`L'intervention « ${m.title} »`} /> : <TableauView key={m.id} m={m} />;
  }

  return (
    <>
      <div className="head">
        <div>
          <p className="kicker">Niveau 2 · Sécurité et matériel</p>
          <h1 className="h-level">Travailler en sécurité</h1>
        </div>
        <nav className="tabs" aria-label="Sections du niveau 2">
          {sections.map((s) => {
            const open = sectionOpen(progress, s.id, 2);
            return (
              <Link key={s.id} href={s.href} aria-current={tab === s.id ? "page" : undefined} className={open ? "" : "is-locked"}>
                {!open && <Lock />}{s.label}
              </Link>
            );
          })}
        </nav>
      </div>
      {body}
    </>
  );
}
