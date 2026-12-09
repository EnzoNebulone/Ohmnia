/** Les petites animations des cosmétiques : hélice qui tourne, antennes qui oscillent, étincelles qui clignotent. */
import * as THREE from "three";

export interface Fx {
  o: THREE.Object3D;
  /** Vitesse de rotation (rad/s) autour de chaque axe local. */
  spin?: [number, number, number];
  /** Amplitude d'un flottement vertical. */
  bob?: number;
  /** Fréquence d'un clignotement (visible / caché). */
  flicker?: number;
  /** Amplitude d'un balancement autour de z (antennes). */
  sway?: number;
  /** Décalage de phase, pour que deux effets ne battent pas ensemble. */
  phase?: number;
  base?: THREE.Vector3;
}

export function stepFx(list: Fx[], t: number) {
  for (const f of list) {
    const ph = f.phase ?? 0;
    if (f.spin) { f.o.rotation.x = f.spin[0] * t; f.o.rotation.y = f.spin[1] * t + ph; f.o.rotation.z = f.spin[2] * t; }
    if (f.bob) { f.base ??= f.o.position.clone(); f.o.position.y = f.base.y + Math.sin(t * 2.2 + ph) * f.bob; }
    if (f.sway) f.o.rotation.z = Math.sin(t * 3 + ph) * f.sway;
    if (f.flicker) f.o.visible = Math.sin(t * f.flicker + ph * 7) > -0.2;
  }
}
