export type LedColor = "rouge" | "jaune" | "vert" | "bleu" | "blanc";

export interface LedSpec {
  name: string;
  /** Tension de seuil typique, en volts. */
  forwardVolts: number;
  /** Résistance dynamique une fois passante, en ohms. */
  seriesOhms: number;
  /** Courant nominal conseillé, en ampères. */
  nominalCurrent: number;
  /** Courant au-delà duquel la LED est détruite, en ampères. */
  maxCurrent: number;
  /** Couleur d'affichage. */
  hex: string;
}

/** Valeurs typiques de LED 5 mm standard. */
export const LEDS: Record<LedColor, LedSpec> = {
  rouge: { name: "Rouge", forwardVolts: 2.0, seriesOhms: 2, nominalCurrent: 0.02, maxCurrent: 0.03, hex: "#ff2a1a" },
  jaune: { name: "Jaune", forwardVolts: 2.1, seriesOhms: 2, nominalCurrent: 0.02, maxCurrent: 0.03, hex: "#ffc400" },
  vert: { name: "Verte", forwardVolts: 2.2, seriesOhms: 2, nominalCurrent: 0.02, maxCurrent: 0.03, hex: "#19c94a" },
  bleu: { name: "Bleue", forwardVolts: 3.0, seriesOhms: 2, nominalCurrent: 0.02, maxCurrent: 0.03, hex: "#2f6bff" },
  blanc: { name: "Blanche", forwardVolts: 3.0, seriesOhms: 2, nominalCurrent: 0.02, maxCurrent: 0.03, hex: "#fff1cf" },
};

export const LED_COLORS = Object.keys(LEDS) as LedColor[];
