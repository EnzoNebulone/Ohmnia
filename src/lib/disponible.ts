/**
 * Les grandes parties du site (tuiles de l'accueil, barre latérale) : une partie est grisée tant que rien n'y est disponible.
 * Elle s'allume dès que le fil rouge y a ouvert un premier élément.
 */
import { PARCOURS, SECTIONS_OF, bossGate, isOpen, lockReason, type NodeKind } from "./parcours";
import type { Progress } from "./progress";

export type Partie = "cours" | "missions" | "defis" | "etabli" | "boss" | "revision" | "carnet" | "versus";
/** Ouverte, ou fermée avec ce qui l'ouvre, en une phrase courte. */
export type Dispo = { open: true } | { open: false; apres: string };

const OUI: Dispo = { open: true };
const KIND: Record<"cours" | "missions" | "defis" | "etabli", NodeKind> = { cours: "cours", missions: "mission", defis: "defi", etabli: "montage" };

/** Une partie du parcours : ouverte dès qu'une de ses étapes l'est (ou l'a été). Sinon, ce qui ouvre la première. */
function duFil(p: Progress, partie: keyof typeof KIND): Dispo {
  const nodes = PARCOURS.filter((n) => n.kind === KIND[partie]);
  if (nodes.some((n) => isOpen(p, n))) return OUI;
  return { open: false, apres: lockReason(p, nodes[0]) };
}

function boss(p: Progress): Dispo {
  for (const level of Object.keys(SECTIONS_OF).map(Number)) {
    for (const s of SECTIONS_OF[level]) if (bossGate(p, level, s.ch).open) return OUI;
  }
  const g = bossGate(p, 1, 1);
  return { open: false, apres: `Finis la section 1.1 : ${g.done}/${g.total} étapes` };
}

/**
 * L'état de chaque partie. Le versus se joue avec les pièces et les leçons acquises : `versus` vient de son moteur
 * (chargé à part, voir useDisponible) ; sans lui, on suit l'établi 3D.
 */
export function disponible(p: Progress, versus?: boolean): Record<Partie, Dispo> {
  if (p.sandbox) return { cours: OUI, missions: OUI, defis: OUI, etabli: OUI, boss: OUI, revision: OUI, carnet: OUI, versus: OUI };
  const etabli = duFil(p, "etabli");
  const vu = Object.values(p.lecons ?? {}).some((n) => n > 0) || Object.values(p.defiRecords ?? {}).some((n) => n > 0);
  // Une erreur corrigée quitte le carnet : seules les erreurs encore ouvertes comptent.
  const erreurs = Object.values(p.erreurs ?? {}).some((e) => !e.ok);
  return {
    cours: duFil(p, "cours"),
    missions: duFil(p, "missions"),
    defis: duFil(p, "defis"),
    etabli,
    boss: boss(p),
    revision: vu || erreurs ? OUI : { open: false, apres: "Après ta première leçon" },
    carnet: erreurs ? OUI : { open: false, apres: "Vide : aucune erreur à revoir" },
    versus: versus ?? etabli.open ? OUI : { open: false, apres: "Il te faut les cartes Résistance et LED" },
  };
}
