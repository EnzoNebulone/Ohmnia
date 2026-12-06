/**
 * Dimensionner un circuit d'un logement : section, disjoncteur et différentiel.
 * Règles simplifiées de la NF C 15-100 pour un circuit monophasé 230 V en cuivre.
 */

export const U0 = 230;
/** Résistivité du cuivre retenue pour la chute de tension, en Ω·mm²/m. */
export const RHO = 0.0225;
export const SECTIONS = [1.5, 2.5, 4, 6, 10] as const;
export type Section = (typeof SECTIONS)[number];
/** Calibre maximal du disjoncteur selon la section. */
export const MAX_IN: Record<Section, number> = { 1.5: 16, 2.5: 20, 4: 25, 6: 32, 10: 40 };
export const CALIBRES = [10, 16, 20, 25, 32, 40] as const;
export const RCDS = ["30 mA type AC", "30 mA type A", "300 mA type AC", "Aucun"] as const;
export type Rcd = (typeof RCDS)[number];

export interface CircuitMission {
  id: string;
  title: string;
  client: string;
  brief: string;
  /** Ce que le circuit alimente, pour l'affichage. */
  load: string;
  /** Courant d'emploi Ib, en ampères. */
  ib: number;
  /** Comment Ib a été obtenu, montré dans la correction. */
  ibHow: string;
  /** Longueur du câble, en mètres. */
  length: number;
  usage: "eclairage" | "autre";
  /** Section imposée par la norme pour ce type de circuit. */
  minSection?: Section;
  minReason?: string;
  /** Le circuit impose un différentiel de type A. */
  typeA?: boolean;
  tips: string[];
}

export interface CircuitChoice { section: Section; calibre: number; rcd: Rcd }

export const dropLimit = (m: CircuitMission) => (m.usage === "eclairage" ? 3 : 5);
/** Chute de tension en pourcentage de 230 V. */
export const dropPct = (m: CircuitMission, s: number) => ((2 * RHO * m.length * m.ib) / s / U0) * 100;

export interface CircuitCheck { label: string; ok: boolean; why: string }

export function checkCircuit(m: CircuitMission, c: CircuitChoice): CircuitCheck[] {
  const du = dropPct(m, c.section);
  const fr = (x: number, d = 1) => x.toLocaleString("fr-FR", { maximumFractionDigits: d });
  return [
    {
      label: "Section conforme à la norme",
      ok: !m.minSection || c.section >= m.minSection,
      why: m.minSection ? `La norme impose ${fr(m.minSection)} mm² au minimum : ${m.minReason}.` : "Pas de section imposée pour ce circuit.",
    },
    {
      label: "Le disjoncteur tient le courant d'emploi (Ib ≤ In)",
      ok: c.calibre >= m.ib,
      why: c.calibre >= m.ib ? `${c.calibre} A ≥ ${fr(m.ib)} A.` : `Le circuit appelle ${fr(m.ib)} A : un disjoncteur de ${c.calibre} A saute dès la mise en route.`,
    },
    {
      label: "Le disjoncteur protège le câble (In ≤ calibre maximal)",
      ok: c.calibre <= MAX_IN[c.section],
      why: c.calibre <= MAX_IN[c.section] ? `${fr(c.section)} mm² accepte jusqu'à ${MAX_IN[c.section]} A.` : `${fr(c.section)} mm² n'est protégé que jusqu'à ${MAX_IN[c.section]} A : avec ${c.calibre} A, le câble peut chauffer sans que rien ne coupe.`,
    },
    {
      label: `Chute de tension ≤ ${dropLimit(m)} %`,
      ok: du <= dropLimit(m),
      why: `ΔU = 2 × 0,0225 × ${m.length} × ${fr(m.ib)} / ${fr(c.section)} ≈ ${fr((du * U0) / 100)} V, soit ${fr(du)} %.`,
    },
    {
      label: m.typeA ? "Différentiel 30 mA de type A" : "Différentiel 30 mA",
      ok: c.rcd.startsWith("30 mA") && (!m.typeA || c.rcd === "30 mA type A"),
      why: !c.rcd.startsWith("30 mA") ? "Dans un logement, chaque circuit doit être protégé par un différentiel 30 mA." : m.typeA && c.rcd !== "30 mA type A" ? "Ce circuit impose un différentiel de type A." : "Les personnes sont protégées.",
    },
  ];
}

/** La plus petite section qui permet un choix conforme : c'est la réponse « juste assez ». */
export function minimalSection(m: CircuitMission): Section | null {
  for (const s of SECTIONS) {
    const okIn = CALIBRES.some((In) => In >= m.ib && In <= MAX_IN[s]);
    if (okIn && (!m.minSection || s >= m.minSection) && dropPct(m, s) <= dropLimit(m)) return s;
  }
  return null;
}

/** Étoiles : 3 pour un choix conforme et sans surcoût du premier coup, une de moins par excès de section ou par essai raté. */
export function gradeCircuit(m: CircuitMission, c: CircuitChoice, failedBefore: number): { ok: boolean; stars: number; oversized: boolean } {
  const ok = checkCircuit(m, c).every((x) => x.ok);
  if (!ok) return { ok, stars: 0, oversized: false };
  const oversized = c.section !== minimalSection(m);
  return { ok, stars: Math.max(1, 3 - (oversized ? 1 : 0) - Math.min(failedBefore, 1)), oversized };
}
