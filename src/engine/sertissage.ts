/**
 * Préparation d'un fil avec un embout de câblage : dénuder, torsader, sertir, contrôler.
 * Valeurs courantes : un embout a une partie métallique de 8 mm ; on dénude à la même longueur.
 */
export const SECTIONS = [0.5, 0.75, 1, 1.5] as const;
export type Section = (typeof SECTIONS)[number];
export const FERRULE_MM = 8;

export type CrimpTool = "embout" | "plate" | "cosse";
export const TOOLS: Record<CrimpTool, string> = {
  embout: "Pince à sertir pour embouts (empreinte carrée)",
  plate: "Pince plate universelle",
  cosse: "Pince à cosses pré-isolées",
};

export interface CrimpJob {
  /** Section réelle du fil. */
  wire: Section;
  /** Encoche choisie sur la pince à dénuder. */
  notch: Section | null;
  stripMm: number | null;
  twisted: boolean;
  ferrule: Section | null;
  tool: CrimpTool | null;
}

export interface CrimpResult {
  ok: boolean;
  /** Problèmes, dans l'ordre où on les rencontrerait. */
  issues: string[];
  /** Brins de cuivre visibles après l'embout, en mm (pour l'affichage). */
  copperOut: number;
}

export function gradeCrimp(j: CrimpJob): CrimpResult {
  const issues: string[] = [];
  if (j.notch === null || j.stripMm === null) return { ok: false, issues: ["Le fil n'est pas encore dénudé."], copperOut: 0 };
  if (j.notch < j.wire) issues.push(`Encoche ${fmt(j.notch)} mm² trop petite pour un fil de ${fmt(j.wire)} mm² : des brins de cuivre ont été coupés.`);
  if (j.notch > j.wire) issues.push(`Encoche ${fmt(j.notch)} mm² trop grande : l'isolant est arraché au lieu d'être coupé net.`);
  if (j.stripMm < FERRULE_MM - 0.5) issues.push(`Dénudé à ${fmt(j.stripMm)} mm pour un embout de ${FERRULE_MM} mm : le cuivre n'arrive pas au bout, le contact sera mauvais.`);
  if (j.stripMm > FERRULE_MM + 1) issues.push(`Dénudé à ${fmt(j.stripMm)} mm : ${fmt(j.stripMm - FERRULE_MM)} mm de cuivre dépassent de l'embout.`);
  if (!j.twisted) issues.push("Brins non torsadés : certains brins ressortent à côté de l'embout.");
  if (j.ferrule === null) issues.push("Pas d'embout choisi.");
  else if (j.ferrule !== j.wire) issues.push(`Embout ${fmt(j.ferrule)} mm² sur un fil de ${fmt(j.wire)} mm² : ${j.ferrule > j.wire ? "trop large, le fil glisse" : "trop étroit, les brins n'entrent pas"}.`);
  if (j.tool === null) issues.push("Embout pas encore serti.");
  else if (j.tool !== "embout") issues.push(`${TOOLS[j.tool]} : le sertissage est écrasé à plat, il ne tient pas à la traction.`);
  return { ok: issues.length === 0, issues, copperOut: Math.max(0, j.stripMm - FERRULE_MM) };
}

const fmt = (x: number) => x.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
