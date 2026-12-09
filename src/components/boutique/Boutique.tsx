"use client";
/**
 * La boutique : on dépense ses crédits pour habiller son personnage et son poste de travail.
 * Un clic essaie l'article sur l'aperçu 3D ; on l'achète (il s'équipe aussitôt) ou on l'équipe s'il est déjà à soi.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { Apercu } from "./Apercu";
import { Portrait, type Zone } from "./Portrait";
import { GROUPES, ITEM, RARETES, SLOTS_PERSO, SLOTS_POSTE, itemsOf, type Groupe, type Item, type Look, type Setup, type Slot } from "@/content/boutique";
import { acheter, equiper, monLook, monSetup, possede, refusAchat } from "@/lib/boutique";
import { fmtCr, solde } from "@/lib/credits";
import { dayKey } from "@/lib/progress";
import { mesTrophees } from "@/lib/mur";

type Rayon = Groupe | "poste";
const RAYONS: { r: Rayon; nom: string }[] = [...GROUPES.map((g) => ({ r: g.groupe as Rayon, nom: g.nom })), { r: "poste", nom: "Poste de travail" }];
/** Où regarder l'article dans sa vignette : la tête, le buste, le dos, les mains… */
const ZONE_OF: Partial<Record<Slot, Zone>> = {
  pantalon: "jambes", ceinture: "taille", chaussures: "pieds", haut: "buste", cou: "buste", poitrine: "buste",
  dos: "dos", epaule: "epaule", mains: "mains", poignet: "poignet", aura: "aura",
};
/** Le cadrage de l'aperçu 3D selon l'emplacement choisi. */
const CADRE_OF: Partial<Record<Slot, "corps" | "dos">> = { pantalon: "corps", ceinture: "corps", chaussures: "corps", mains: "corps", poignet: "corps", aura: "corps", dos: "dos" };
const firstSlot = (r: Rayon): Slot => (r === "poste" ? "plaque" : SLOTS_PERSO.find((s) => s.groupe === r)!.slot);

const isPerso = (slot: Slot) => SLOTS_PERSO.some((s) => s.slot === slot);

export function Boutique() {
  const { progress, update, toast } = useProgress();
  const [rayon, setRayon] = useState<Rayon>("visage");
  const [slot, setSlot] = useState<Slot>("coupe");
  const [essai, setEssai] = useState<string | null>(null);
  const look = monLook(progress), setup = monSetup(progress);
  const bourse = solde(progress);

  // L'aperçu porte l'article essayé par-dessus la tenue actuelle.
  const vu = useMemo(() => {
    const x = essai ? ITEM[essai] : null;
    const l: Look = { ...look }, s: Setup = { ...setup };
    if (x) { if (isPerso(x.slot)) (l as unknown as Record<string, string>)[x.slot] = x.id; else (s as unknown as Record<string, string>)[x.slot] = x.id; }
    return { l, s };
  }, [essai, JSON.stringify(look), JSON.stringify(setup)]); // eslint-disable-line react-hooks/exhaustive-deps

  const equipe = (x: Item) => (isPerso(x.slot) ? look[x.slot as keyof Look] : setup[x.slot as keyof Setup]) === x.id;
  const achete = (x: Item) => {
    update((p) => acheter(p, x.id, dayKey()));
    toast(`${x.nom} acheté et équipé · −${fmtCr(x.prix)}`);
    setEssai(null);
  };
  const porte = (x: Item) => { update((p) => equiper(p, x.id)); setEssai(null); };
  const slots = rayon === "poste" ? SLOTS_POSTE : SLOTS_PERSO.filter((s) => s.groupe === rayon);
  const items = itemsOf(slot);
  const nbPossedes = (s: Slot) => itemsOf(s).filter((x) => possede(progress, x.id)).length;
  const essaye = essai ? ITEM[essai] : null;

  return (
    <section className="bq">
      <header className="pick-head bq-head">
        <div>
          <p className="kicker">Boutique · personnalisation</p>
          <h1>Boutique</h1>
          <p className="muted">
            Dépense tes crédits pour ton personnage et ton poste de travail. Tout ce que tu portes se voit dans la simu 3D,
            et en versus ton adversaire a lui aussi sa tenue et son établi. Clique un article pour l&apos;essayer sur l&apos;aperçu.
          </p>
        </div>
        <div className="bq-bourse"><small>Ta bourse</small><b>{fmtCr(bourse)}</b><Link href="/versus" className="small">Gagner des crédits en versus →</Link></div>
      </header>

      <div className="bq-grid">
        <div className="bq-stage">
          <Apercu look={vu.l} setup={vu.s} name={progress.profile?.name ?? "Toi"} cadre={rayon === "poste" ? "poste" : CADRE_OF[slot] ?? "perso"} trophees={JSON.stringify(mesTrophees(progress))} />
          <div className="bq-stage-bar">
            {essaye ? (
              <>
                <span>Essai : <b>{essaye.nom}</b></span>
                <button className="btn" onClick={() => setEssai(null)}>Revenir à ma tenue</button>
              </>
            ) : <span className="muted small">Fais tourner l&apos;aperçu à la souris.</span>}
          </div>
        </div>

        <div className="bq-shop">
          <div className="seg bq-rayons" role="tablist">
            {RAYONS.map(({ r, nom }) => (
              <button key={r} role="tab" aria-selected={rayon === r} className={`btn${rayon === r ? " pri" : ""}`} onClick={() => { setRayon(r); setSlot(firstSlot(r)); setEssai(null); }}>
                {nom}
              </button>
            ))}
          </div>
          <div className="bq-slots">
            {slots.map((s) => (
              <button key={s.slot} className={`chip${slot === s.slot ? " on" : ""}`} onClick={() => { setSlot(s.slot); setEssai(null); }}>
                {s.nom} <small>{nbPossedes(s.slot)}/{itemsOf(s.slot).length}</small>
              </button>
            ))}
          </div>
          <ul className="bq-items">
            {items.map((x) => {
              const own = possede(progress, x.id), on = equipe(x), manque = refusAchat(progress, x.id) === "solde";
              return (
                <li key={x.id} className={`bq-item r-${x.rarete}${essai === x.id ? " sel" : ""}${on ? " on" : ""}`}>
                  <button className="bq-try" onClick={() => setEssai(essai === x.id ? null : x.id)} aria-label={`Essayer ${x.nom}`}>
                    {isPerso(x.slot) ? <Portrait look={{ ...look, [x.slot]: x.id }} className="bq-pic" zone={ZONE_OF[x.slot] ?? "tete"} /> : <Swatch x={x} />}
                    <span className="bq-name">{x.nom}</span>
                    <small className="bq-rar">{RARETES[x.rarete]}</small>
                  </button>
                  <div className="bq-act">
                    {on ? <span className="bq-tag">Équipé</span>
                      : own ? <button className="btn" onClick={() => porte(x)}>Équiper</button>
                      : <button className="btn pri" disabled={manque} title={manque ? `Il te manque ${fmtCr(x.prix - bourse)}` : undefined} onClick={() => achete(x)}>{fmtCr(x.prix)}</button>}
                  </div>
                  {x.desc && <p className="muted small bq-desc">{x.desc}</p>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Un échantillon de couleur (et de motif) pour les articles du poste. */
function Swatch({ x }: { x: Item }) {
  const c1 = x.color ?? "#2a2a2e", c2 = x.color2 ?? c1;
  const bg = x.style === "rayures" ? `repeating-linear-gradient(45deg, ${c1} 0 8px, ${c2} 8px 16px)`
    : x.style === "damier" ? `conic-gradient(${c1} 25%, ${c2} 0 50%, ${c1} 0 75%, ${c2} 0) 0 0/20px 20px`
    : x.slot === "plaque" ? `radial-gradient(${c2} 22%, transparent 24%) 0 0/9px 9px, ${c1}`
    : x.style === "metal" ? `linear-gradient(135deg, ${c1}, ${c2}, ${c1})` : c1;
  return <span className="bq-pic bq-swatch" style={{ background: bg }} />;
}
