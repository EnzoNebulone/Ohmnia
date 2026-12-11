"use client";
/**
 * L'éditeur de personnage : la silhouette se règle de la tête aux pieds, curseur par curseur, sans jamais demander
 * de genre. Chacun peut aller vers des traits plus fins ou plus marqués, à son goût. La coupe, la couleur des
 * cheveux, la teinte de peau et la couleur des yeux se choisissent parmi les articles gratuits ou déjà achetés.
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useProgress } from "../ProgressProvider";
import dynamic from "next/dynamic";
import { Chargement3D } from "../Chargement3D";
import type { Plan } from "./Studio";

// L'aperçu 3D (three.js) est chargé à la demande : les réglages s'affichent tout de suite.
const Studio = dynamic(() => import("./Studio").then((m) => m.Studio), { ssr: false });
import { FORMES, FORME_GROUPES } from "../etabli/perso/corps";
import { itemsOf, type Forme, type Look, type SlotPerso } from "@/content/boutique";
import { equiper, monLook, possede, reglerForme } from "@/lib/boutique";

type Onglet = "visage" | "corps" | "style";
const ONGLETS: { id: Onglet; nom: string; groupes: string[]; plan: Plan }[] = [
  { id: "visage", nom: "Visage", groupes: ["tete", "yeux", "nez", "bouche", "oreilles", "cou"], plan: "visage" },
  { id: "corps", nom: "Corps", groupes: ["corps", "buste", "jambes"], plan: "corps" },
  { id: "style", nom: "Style", groupes: [], plan: "visage" },
];
const STYLE: { slot: SlotPerso; nom: string }[] = [
  { slot: "peau", nom: "Teinte de peau" },
  { slot: "coupe", nom: "Coupe" },
  { slot: "cheveux", nom: "Couleur des cheveux et des sourcils" },
  { slot: "regard", nom: "Couleur des yeux" },
];
/** La stature n'est pas une cible du modèle : elle s'ajoute aux curseurs du corps. */
const TAILLE = { id: "taille", nom: "Taille", groupe: "corps", gauche: "Petite", droite: "Grande" };

export function Editeur() {
  const { progress, update } = useProgress();
  const router = useRouter();
  const debut = useSearchParams().get("debut") === "1";
  const depart = useMemo(() => monLook(progress), [progress]);
  const [forme, setForme] = useState<Forme>(() => ({ ...(depart.forme ?? {}) }));
  const [style, setStyle] = useState<Partial<Record<SlotPerso, string>>>(() => Object.fromEntries(STYLE.map(({ slot }) => [slot, depart[slot]])));
  const [onglet, setOnglet] = useState<Onglet>("visage");
  const [pret, setPret] = useState(false);
  const look: Look = useMemo(() => ({ ...depart, ...style, forme }), [depart, style, forme]);
  const tab = ONGLETS.find((o) => o.id === onglet)!;
  const regle = (id: string, v: number) => setForme((f) => ({ ...f, [id]: v }));
  const hasard = () => {
    const f: Forme = {};
    for (const x of [...FORMES, TAILLE]) f[x.id] = Math.round((Math.random() * 2 - 1) * (x.id === "silhouette" ? 90 : 55)) / 100;
    setForme(f);
  };
  const enregistrer = () => {
    update((p) => {
      let q = reglerForme(p, forme);
      for (const id of Object.values(style)) if (id) q = equiper(q, id);
      return q;
    });
    router.push(debut ? "/" : "/profil");
  };

  return (
    <div className="ed">
      <div className="ed-vue">
        <Studio look={look} plan={tab.plan} onReady={() => setPret(true)} />
        <Chargement3D on={!pret} titre="Ton personnage arrive" sous="Silhouette, tenue et coiffure se mettent en place" />
        <p className="ed-aide">Fais-le tourner à la souris, approche avec la molette.</p>
      </div>
      <aside className="ed-panneau">
        <header>
          <p className="eyebrow">{debut ? "Étape 2 sur 2" : "Mon personnage"}</p>
          <h1>{debut ? "Crée ton personnage" : "Ton personnage"}</h1>
          <p className="muted small">Règle chaque partie à ton goût, des traits les plus fins aux plus marqués. Tu pourras y revenir à tout moment depuis ton profil.</p>
        </header>
        <nav className="ed-onglets" role="tablist">
          {ONGLETS.map((o) => (
            <button key={o.id} role="tab" aria-selected={o.id === onglet} onClick={() => setOnglet(o.id)}>{o.nom}</button>
          ))}
        </nav>
        <div className="ed-liste">
          {onglet === "style"
            ? STYLE.map(({ slot, nom }) => (
                <section key={slot} className="ed-groupe">
                  <h2>{nom}</h2>
                  <div className={slot === "coupe" ? "ed-puces" : "ed-teintes"}>
                    {itemsOf(slot).filter((x) => possede(progress, x.id)).map((x) => (
                      <button key={x.id} aria-pressed={style[slot] === x.id} title={x.nom} onClick={() => setStyle((s) => ({ ...s, [slot]: x.id }))}
                        style={slot === "coupe" ? undefined : { background: x.color }}>
                        {slot === "coupe" ? x.nom : <span className="sr">{x.nom}</span>}
                      </button>
                    ))}
                  </div>
                </section>
              ))
            : tab.groupes.map((g) => (
                <section key={g} className="ed-groupe">
                  <h2>{FORME_GROUPES[g]}</h2>
                  {[...FORMES, ...(g === "corps" ? [TAILLE] : [])].filter((x) => x.groupe === g).map((x) => {
                    const v = forme[x.id] ?? 0;
                    return (
                      <label key={x.id} className="ed-curseur">
                        <span className="ed-nom">{x.nom}</span>
                        <input type="range" min={-100} max={100} step={1} value={Math.round(v * 100)} onChange={(e) => regle(x.id, Number(e.target.value) / 100)} onDoubleClick={() => regle(x.id, 0)} />
                        <span className="ed-bornes"><span>{x.gauche}</span><span>{x.droite}</span></span>
                      </label>
                    );
                  })}
                </section>
              ))}
        </div>
        <footer className="ed-actions">
          <button className="btn" onClick={hasard}>Au hasard</button>
          <button className="btn" onClick={() => setForme({})}>Tout au milieu</button>
          <span className="sp" />
          {!debut && <Link className="btn" href="/profil">Annuler</Link>}
          <button className="btn pri" onClick={enregistrer}>{debut ? "C'est moi, on y va" : "Enregistrer"}</button>
        </footer>
      </aside>
    </div>
  );
}
