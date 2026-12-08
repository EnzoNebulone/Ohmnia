/** Modèles des composants passifs du niveau 1, communs à l'éditeur de schéma et à l'établi 3D. */
/** Thermistance CTN : 10 kΩ à 25 °C, B = 3 950 K (sa résistance baisse quand il fait chaud). */
export const ctnOhms = (r25: number, celsius: number) => r25 * Math.exp(3950 * (1 / (celsius + 273.15) - 1 / 298.15));
/** Photorésistance : environ 10 kΩ à 100 lux, 1 MΩ dans le noir, quelques centaines d'ohms au soleil. */
export const ldrOhms = (lux: number) => Math.min(1e6, Math.max(100, 1e4 * Math.pow(Math.max(lux, 0.01) / 100, -0.7)));
/** Bobine de relais : 0,4 W sous sa tension nominale ; il colle à 70 % de cette tension. */
export const relayCoilOhms = (vn: number) => (vn * vn) / 0.4;
export const RELAY_PULL_IN = 0.7;
/** Fusible : 0,05 Ω ; il fond au-dessus de son calibre. */
export const FUSE_OHMS = 0.05;
/** Buzzer actif : environ 300 Ω, il sonne à partir de 3 V dans le bon sens. */
export const BUZZER_OHMS = 300, BUZZER_MIN_V = 3;
