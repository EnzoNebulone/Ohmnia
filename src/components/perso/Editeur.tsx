"use client";
/**
 * L'éditeur de personnage : la silhouette se règle de la tête aux pieds, curseur par curseur, sans jamais demander
 * de genre. Chacun peut aller vers des traits plus fins ou plus marqués, à son goût. La coupe, la couleur des
 * cheveux, la teinte de peau et la couleur des yeux se choisissent parmi les articles gratuits ou déjà achetés.
 */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useNaviguer } from "@/lib/navigation";
import { useMemo, useState } from "react";
import { useProgress } from "../ProgressProvider";
import { Avatar } from "../Avatar";
import { AVATAR_COLORS, GOALS, dayKey, type Goal } from "@/lib/progress";
import { CloudPanel } from "../CloudPanel";
import dynamic from "next/dynamic";
import { Chargement3D } from "../Chargement3D";
import type { Plan } from "./Studio";

// L'aperçu 3D (three.js) est chargé à la demande : les réglages s'affichent tout de suite.
const Studio = dynamic(() => import("./Studio").then((m) => m.Studio), { ssr: false });
import { FORMES, FORME_GROUPES } from "../etabli/perso/corps";
import { itemsOf, type Forme, type Look, type SlotPerso } from "@/content/boutique";
import { equiper, monLook, possede, reglerForme } from "@/lib/boutique";

type Onglet = "profil" | "visage" | "corps" | "style";
const ONGLETS: { id: Onglet; nom: string; groupes: string[]; plan: Plan }[] = [
  { id: "profil", nom: "Profil", groupes: [], plan: "visage" },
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
  const router = useNaviguer();
  const params = useSearchParams();
  const debut = params.get("debut") === "1";
  const depart = useMemo(() => monLook(progress), [progress]);
  const [forme, setForme] = useState<Forme>(() => ({ ...(depart.forme ?? {}) }));
  const [style, setStyle] = useState<Partial<Record<SlotPerso, string>>>(() => Object.fromEntries(STYLE.map(({ slot }) => [slot, depart[slot]])));
  const [onglet, setOnglet] = useState<Onglet>(() => (ONGLETS.some((o) => o.id === params.get("onglet")) ? (params.get("onglet") as Onglet) : debut || !progress.profile ? "profil" : "visage"));
  // Le profil (pseudo, couleur, objectif) se règle ici aussi : un seul endroit, un seul « Enregistrer ».
  const prof = progress.profile;
  const [nom, setNom] = useState(prof?.name ?? "");
  const [couleur, setCouleur] = useState(prof?.color ?? AVATAR_COLORS[0]);
  const [but, setBut] = useState<Goal>(prof?.goal ?? "decouverte");
  const nomPropre = nom.trim().slice(0, 40);
  const nouveau = debut || !prof;
  const [essai, setEssai] = useState(false);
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
    if (!nomPropre) { setOnglet("profil"); setEssai(true); return; }
    update((p) => {
      let q = reglerForme(p, forme);
      // Premier passage : le profil naît ici, avec le personnage.
      q = { ...q, profile: { ...(q.profile ?? { createdAt: dayKey() }), name: nomPropre, color: couleur, goal: but } };
      for (const id of Object.values(style)) if (id) q = equiper(q, id);
      return q;
    });
    router.push(nouveau ? "/" : "/profil");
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
          <p className="eyebrow">{nouveau ? "Bienvenue dans Ohmnia" : "Mon profil"}</p>
          <h1>{nouveau ? "Crée ton profil" : "Toi et ton personnage"}</h1>
          <p className="muted small">Ton pseudo, puis ton personnage, réglé partie par partie à ton goût. Tu pourras y revenir à tout moment depuis ton profil.</p>
        </header>
        <nav className="ed-onglets" role="tablist">
          {ONGLETS.map((o) => (
            <button key={o.id} role="tab" aria-selected={o.id === onglet} onClick={() => setOnglet(o.id)}>{o.nom}</button>
          ))}
        </nav>
        <div className="ed-liste">
          {onglet === "profil" ? (
            <section className="ed-groupe ed-profil">
              <div className="ed-profil-carte">
                <Avatar name={nomPropre || "?"} color={couleur} size={64} />
                <div><b>{nomPropre || "Ton pseudo"}</b><span className="muted">{GOALS[but]}</span></div>
              </div>
              <label className="lab" htmlFor="ed-nom">Pseudo</label>
              <input id="ed-nom" className="field" value={nom} maxLength={40} autoComplete="nickname" onChange={(e) => setNom(e.target.value)} aria-invalid={!nomPropre} />
              {!nomPropre && (!nouveau || essai) && <p className="st bad">Il te faut un pseudo pour enregistrer.</p>}
              <span className="lab" id="ed-couleur">Ta couleur (le contour de ta pastille)</span>
              <div className="swatches" role="radiogroup" aria-labelledby="ed-couleur">
                {AVATAR_COLORS.map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={c === couleur} aria-label={`Couleur ${c}`} style={{ background: c }} onClick={() => setCouleur(c)} />
                ))}
              </div>
              <span className="lab" id="ed-but">Ton objectif</span>
              <div className="goals" role="radiogroup" aria-labelledby="ed-but">
                {(Object.keys(GOALS) as Goal[]).map((g) => (
                  <button key={g} type="button" role="radio" aria-checked={g === but} onClick={() => setBut(g)}>{GOALS[g]}</button>
                ))}
              </div>
              {!prof && (
                <div className="ed-reprise">
                  <p className="muted small">Déjà un profil sur un autre appareil ? Récupère ta sauvegarde au lieu d'en créer un.</p>
                  <CloudPanel compact />
                </div>
              )}
            </section>
          ) : onglet === "style"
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
          {onglet !== "profil" && <>
            <button className="btn" onClick={hasard}>Au hasard</button>
            <button className="btn" onClick={() => setForme({})}>Tout au milieu</button>
          </>}
          <span className="sp" />
          {!nouveau && <Link className="btn" href="/profil">Annuler</Link>}
          <button className="btn pri" onClick={enregistrer}>{nouveau ? "C'est moi, on y va" : "Enregistrer"}</button>
        </footer>
      </aside>
    </div>
  );
}
