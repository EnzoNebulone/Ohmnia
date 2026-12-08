/**
 * Effets physiques de l'établi : éclair et fumée d'une LED qui grille,
 * résistance qui chauffe, étincelles d'un court-circuit. Tout est temporaire.
 */
import * as THREE from "three";

interface Particle {
  obj: THREE.Object3D;
  born: number;
  life: number;
  vel?: THREE.Vector3;
  grow?: number;
  fade: number;
  gravity?: number;
}

function softDot(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export class Fx {
  private group = new THREE.Group();
  private items: Particle[] = [];
  /**
   * Deux lumières d'éclair, créées une fois pour toutes et éteintes au repos. Ajouter ou retirer une lumière
   * forcerait three.js à recompiler les shaders de tous les matériaux : un gel net à chaque LED grillée.
   */
  private lights: { light: THREE.PointLight; born: number; life: number; peak: number }[] = [];
  private emitters: { pos: THREE.Vector3; until: number; every: number; last: number; dark: boolean }[] = [];
  private tex = softDot();
  private audio: AudioContext | null = null;
  private last = performance.now();

  constructor(scene: THREE.Scene) {
    scene.add(this.group);
    for (let i = 0; i < 2; i++) {
      const light = new THREE.PointLight(0xffffff, 0, 40, 1.6);
      this.group.add(light);
      this.lights.push({ light, born: 0, life: 1, peak: 0 });
    }
  }

  private sprite(pos: THREE.Vector3, color: number, opacity: number, size: number, additive = false) {
    const m = new THREE.SpriteMaterial({ map: this.tex, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: !additive });
    const s = new THREE.Sprite(m);
    s.position.copy(pos);
    s.scale.setScalar(size);
    this.group.add(s);
    return s;
  }

  private flash(pos: THREE.Vector3, color: number, peak: number, life: number) {
    // La lumière libre, sinon celle qui s'éteint le plus tôt.
    const now = performance.now();
    const slot = this.lights.reduce((a, b) => (a.born + a.life - now < b.born + b.life - now ? a : b));
    slot.light.color.setHex(color);
    slot.light.position.copy(pos);
    Object.assign(slot, { born: now, life, peak });
  }

  /** Petit « pop » sec, synthétisé : pas de fichier son à charger. */
  pop(strength = 1) {
    try {
      this.audio ??= new AudioContext();
      const a = this.audio;
      const len = Math.floor(a.sampleRate * 0.18);
      const buf = a.createBuffer(1, len, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.12));
      const src = a.createBufferSource();
      src.buffer = buf;
      const bp = a.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1800;
      const gain = a.createGain();
      gain.gain.value = 0.35 * strength;
      src.connect(bp).connect(gain).connect(a.destination);
      src.start();
    } catch { /* pas de son disponible */ }
  }

  /** Une LED grille : éclair de sa couleur, gerbe d'étincelles, puis de la fumée qui monte quelques secondes. */
  burst(pos: THREE.Vector3, color: number) {
    const now = performance.now();
    this.flash(pos.clone().setY(pos.y + 1), 0xffffff, 300, 450);
    this.flash(pos.clone().setY(pos.y + 0.5), color, 150, 1000);
    const core = this.sprite(pos.clone().setY(pos.y + 0.6), 0xfff4d0, 1, 2, true);
    this.items.push({ obj: core, born: now, life: 450, grow: 5, fade: 1 });
    for (let i = 0; i < 18; i++) {
      const s = this.sprite(pos.clone().setY(pos.y + 0.6), i % 3 ? 0xffb347 : 0xfff2a8, 1, 0.22, true);
      const a = Math.random() * Math.PI * 2;
      const v = 4 + Math.random() * 6;
      this.items.push({ obj: s, born: now, life: 500 + Math.random() * 400, vel: new THREE.Vector3(Math.cos(a) * v, 6 + Math.random() * 6, Math.sin(a) * v), gravity: 30, fade: 1 });
    }
    this.emitters.push({ pos: pos.clone().setY(pos.y + 0.9), until: now + 6000, every: 70, last: 0, dark: true });
    this.pop(1);
  }

  /** Court-circuit : étincelles bleutées et claquement. */
  spark(pos: THREE.Vector3) {
    const now = performance.now();
    this.flash(pos.clone().setY(pos.y + 1), 0xbfe0ff, 220, 220);
    for (let i = 0; i < 24; i++) {
      const s = this.sprite(pos.clone(), i % 2 ? 0xbfe0ff : 0xffffff, 1, 0.2, true);
      const a = Math.random() * Math.PI * 2;
      const v = 5 + Math.random() * 8;
      this.items.push({ obj: s, born: now, life: 350 + Math.random() * 300, vel: new THREE.Vector3(Math.cos(a) * v, 5 + Math.random() * 8, Math.sin(a) * v), gravity: 35, fade: 1 });
    }
    this.emitters.push({ pos: pos.clone().setY(pos.y + 0.5), until: now + 1500, every: 120, last: 0, dark: true });
    this.pop(1.4);
  }

  /** Une pièce qui chauffe trop dégage un filet de fumée claire tant qu'elle est sous tension. */
  heat(pos: THREE.Vector3) {
    const now = performance.now();
    const e = this.emitters.find((x) => x.pos.distanceTo(pos) < 0.1 && !x.dark);
    if (e) e.until = now + 400;
    else this.emitters.push({ pos: pos.clone(), until: now + 400, every: 220, last: 0, dark: false });
  }

  tick() {
    const now = performance.now();
    for (const e of this.emitters) {
      if (now - e.last < e.every) continue;
      e.last = now;
      const p = e.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4));
      const s = this.sprite(p, e.dark ? 0x6a6a6a : 0xc8c8c8, e.dark ? 0.8 : 0.35, e.dark ? 1.2 : 0.7);
      this.items.push({ obj: s, born: now, life: 3000, vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, 2.6 + Math.random() * 1.2, (Math.random() - 0.5) * 0.8), grow: 0.9, fade: e.dark ? 0.8 : 0.35 });
    }
    this.emitters = this.emitters.filter((e) => e.until > now);
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    this.items = this.items.filter((p) => {
      const k = (now - p.born) / p.life;
      if (k >= 1) {
        this.group.remove(p.obj);
        ((p.obj as THREE.Sprite).material as THREE.Material).dispose();
        return false;
      }
      if (p.vel) {
        if (p.gravity) p.vel.y -= p.gravity * dt;
        p.obj.position.addScaledVector(p.vel, dt);
        if (p.obj.position.y < -1.2) { p.obj.position.y = -1.2; p.vel.multiplyScalar(0.3); }
      }
      if (p.grow) p.obj.scale.multiplyScalar(1 + p.grow * dt);
      ((p.obj as THREE.Sprite).material as THREE.SpriteMaterial).opacity = p.fade * (1 - k);
      return true;
    });
    for (const l of this.lights) {
      const k = Math.min(1, (now - l.born) / l.life);
      l.light.intensity = l.peak * (1 - k) * (1 - k);
    }
  }

  dispose() {
    this.tex.dispose();
    this.audio?.close().catch(() => {});
  }
}
