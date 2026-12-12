/**
 * Le personnage d'Ohmnia : le tien (boutique, accueil, établi) et celui de l'adversaire du versus, debout à son poste.
 * Il est construit en primitives (pas de modèle à charger) sur un gabarit (perso/corps.ts) : buste galbé, cou, épaules,
 * tête ovale. Chaque cosmétique de la boutique se pose sur ces surfaces (perso/tete.ts, perso/tenue.ts, perso/mains.ts).
 */
import * as THREE from "three";
import { itemFor, lookOf, SLOTS_PERSO, type Item, type Look, type SlotPerso } from "@/content/boutique";
import { BONES, FOOT_DROP, FOOT_SCALE, HEAD_Y, setForme, torsoPt, statureOf, std, type Forme } from "./perso/corps";
import { buildHead } from "./perso/tete";
import { BODY_Z, FLOOR, HIP, buildBody, plierCape } from "./perso/tenue";
import { HAND_R, dressHand, handGeometry } from "./perso/mains";
import { stepFx, type Fx } from "./perso/fx";
import { toile } from "./perso/toile";
import { COLS } from "@/engine/breadboard";
import { HIDDEN, addStrands, armLengths, buildMeshRig, loadPerso, mechesDe, persoReady, orienterBras, poseLegs, poseMeshRig, rayonEnv, restBone, type Band, type MeshRig } from "./perso/mesh";

export { BODY_Z, FLOOR, HIP };

export interface Character {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  arms: {
    shoulder: THREE.Vector3; upper: THREE.Mesh; fore: THREE.Mesh; hand: THREE.Mesh; elbowOut: number; target: THREE.Vector3; cur: THREE.Vector3; vel?: THREE.Vector3;
    /** Lissés d'une image à l'autre : le point vers lequel plie le coude, l'axe de la main, sa paume et le poids de celle-ci. */
    pole?: THREE.Vector3; hors?: THREE.Vector3; hd?: THREE.Vector3; pd?: THREE.Vector3; pw?: number;
  }[];
  /** L'état de ce qui dépend de la pose allongée (voir allonger). */
  pose?: { couche: boolean; roll: number; capes: THREE.Mesh[]; pret: boolean };
  /** L'état des ressorts du corps (buste, tête, jambes croisées, joie). */
  anim?: Record<"lean" | "vLean" | "roll" | "vRoll" | "yaw" | "vYaw" | "pitch" | "vPitch" | "joie" | "vJoie" | "cross" | "vCross", number>;
  /** Instant de l'image précédente (ressorts des mains). */
  lastT?: number;
  /** Devant la table : la hauteur du marchepied et le recul du corps (avec leurs élans). */
  sol?: { haut: number; vHaut: number; recul: number; vRecul: number; veutRecul: number };
  tag: THREE.Sprite;
  /** Les cosmétiques animés (hélice, étincelles, drone…). */
  fx: Fx[];
  /** Le vrai modèle (maillage articulé), une fois chargé ; sinon le personnage de secours en primitives. */
  mesh: MeshRig | null;
  /** Jambes croisées (0 à 1) et chaussures séparées par pied, qui suivent les os des pieds. */
  cross?: number;
  feet?: { side: "L" | "R"; g: THREE.Group; rest: THREE.Matrix4 | null }[];
  /** La silhouette : masculine (h) ou féminine (f). */
  /** Les réglages de la silhouette. */
  forme: Forme;
  /** Le corps dans le repère du personnage : relevé (jambes) et mis à sa taille ; root reste le repère des appelants. */
  body: THREE.Group;
  /** Se résout quand le personnage a son vrai modèle (ou tout de suite s'il ne peut pas l'avoir). */
  ready: Promise<void>;
  /** Les mèches qu'il porte (coiffure, barbe, sourcils), chargées à la demande. */
  meches: string[];
}

/** Distance du poignet au creux de la main (la main en primitives est placée par son centre). */
const PALM = 4;

/**
 * Repères du personnage, dans son repère local (échelle CHAR_SCALE dans la scène) : la plaque est vers −z,
 * la table s'arrête à TABLE_EDGE, le sol est à FLOOR. Il se tient debout derrière la table.
 */
export const TABLE_EDGE = 72;
/** Le dessus de la table, à hauteur du repère (les mains s'y posent). */
const TABLE_TOP = 0;
/** Longueur du bras tendu, de l'épaule à la main. */
const REACH = 58;
/** Mains au repos : posées sur le bord de la table, devant lui. */
const restHand = (side: number) => new THREE.Vector3(side * 13, -3, TABLE_EDGE - 8);
const restIn = (c: Character, side: number) => restHand(side).sub(c.body.position).divideScalar(c.body.scale.y);

/**
 * La hauteur du poste au point (x, z), dans le repère du personnage : la plaque d'essai, le tapis, puis le bois.
 * Au-delà du bord (côté personnage), il n'y a plus de table. Mêmes mesures que poste.ts, à l'échelle du personnage.
 */
const POSTE_K = 1 / 0.62;
function plateau(x: number, z: number): number {
  if (z > TABLE_EDGE + 0.4 || Math.abs(x) > 75 * POSTE_K) return -Infinity;
  const ax = Math.abs(x) / POSTE_K, sz = z / POSTE_K;
  if (ax < (COLS + 2) / 2 + 0.3 && Math.abs(sz) < 10.8) return TABLE_TOP;
  if (ax < 42 + (COLS - 30) / 2 + 0.3 && sz > -19.3 && sz < 37.3) return -1.3 * POSTE_K;
  return -1.6 * POSTE_K;
}
/** Le dessous du bois : entre lui et le plateau, c'est la table. */
const SOUS_TABLE = -3.6 * POSTE_K;

/** Sous cette hauteur de hanches (repère du poste), les bras ne passent plus au-dessus du plateau : il lui faut un marchepied. */
const HANCHE_MIN = 2.5;

/** De combien reculer pour que rien du corps (ventre, hanches, jupe) ne dépasse le bord de la table, dans son épaisseur. */
function reculTable(c: Character): number {
  const env = c.mesh!.env, B = c.body, s = B.scale.y;
  const q = _qe.setFromEuler(c.torso.rotation);
  let need = 0;
  for (let y = -16; y <= HIP + 26; y += 2) for (let phi = -1.35; phi <= 1.351; phi += 0.15) {
    const r = rayonEnv(env, phi, y) + 2.2;
    if (r < 3) continue;
    _e.set(r * Math.sin(phi), y, -r * Math.cos(phi));
    if (y > HIP) _e.setY(y - HIP).applyQuaternion(q).setY(_e.y + c.torso.position.y);
    const yr = _e.y * s + B.position.y;
    if (yr < SOUS_TABLE - 0.2 || yr > -1.6 * POSTE_K + 0.2) continue;
    need = Math.max(need, TABLE_EDGE + 0.5 - (_e.z + BODY_Z) * s);
  }
  return need;
}

/** Le marchepied des petits gabarits : une caisse sombre sous les pieds, de la hauteur dont il est monté. */
function marchepied(c: Character, haut: number) {
  let m = c.root.getObjectByName("marchepied") as THREE.Mesh | undefined;
  if (haut < 0.3) { if (m) m.visible = false; return; }
  if (!m) {
    m = new THREE.Mesh(new THREE.BoxGeometry(46, 1, 30), std("#26262a", { roughness: 0.8 }));
    m.name = "marchepied";
    m.castShadow = m.receiveShadow = true;
    c.root.add(m);
  }
  m.visible = true;
  m.scale.y = haut;
  m.position.set(0, FLOOR + haut / 2, BODY_Z + c.body.position.z + 2);
}

const _e = new THREE.Vector3(), _qe = new THREE.Quaternion();
/**
 * De combien le point p (repère du modèle) est entré dans le corps (jupe et vêtements compris), et par où en sortir
 * (dans out). Le buste est comparé dans son repère (il se penche), le bassin et les cuisses dans celui du corps.
 */
function dansCorps(c: Character, p: THREE.Vector3, out: THREE.Vector3): number {
  const env = c.mesh!.env, MARGE = 0.9;
  let best = 0;
  // Bassin et cuisses.
  if (p.y < HIP + 3) {
    const d = rayonEnv(env, Math.atan2(p.x, -p.z), p.y) + MARGE - Math.hypot(p.x, p.z);
    if (d > best) { best = d; out.set(p.x, 0, p.z).normalize(); }
  }
  // Buste : jusque sous les aisselles (plus haut, ce sont les épaules, d'où part le bras).
  _qe.setFromEuler(c.torso.rotation);
  _e.copy(p).sub(_v0.set(0, c.torso.position.y, 0)).applyQuaternion(_qe.clone().invert());
  if (_e.y > -1 && (_e.y < 30 || _e.y > HEAD_Y - 9)) {
    const d = rayonEnv(env, Math.atan2(_e.x, -_e.z), _e.y + HIP) + (_e.y < 30 ? MARGE : 0.2) - Math.hypot(_e.x, _e.z);
    if (d > best) { best = d; out.set(_e.x, 0, _e.z).normalize().applyQuaternion(_qe); }
  }
  return best;
}
const _v0 = new THREE.Vector3();

/** Une étiquette au-dessus de la tête : nom et titre. */
export function nameTag(name: string, sub: string): THREE.Sprite {
  // Sans nom (vignettes, aperçus), pas d'étiquette à dessiner.
  const t = name || sub ? toile(512, 160) : null;
  if (!t) return new THREE.Sprite();
  const { cv, c } = t;
  c.fillStyle = "rgba(15,15,16,.85)";
  c.beginPath(); c.roundRect(8, 8, 496, 144, 28); c.fill();
  c.strokeStyle = "#ffc700"; c.lineWidth = 6; c.stroke();
  c.fillStyle = "#ffc700"; c.font = "bold 62px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(name, 256, 62);
  c.fillStyle = "#f2f2f2"; c.font = "600 40px sans-serif";
  c.fillText(sub, 256, 118);
  const tex = new THREE.CanvasTexture(cv);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(32, 10, 1);
  return s;
}

/** Les articles portés, emplacement par emplacement (un id inconnu retombe sur l'article par défaut). */
export function lookItems(lookIds: Partial<Look> | undefined): Record<SlotPerso, Item> {
  const look = lookOf(lookIds);
  return Object.fromEntries(SLOTS_PERSO.map(({ slot }) => [slot, itemFor(slot, look[slot])])) as Record<SlotPerso, Item>;
}

/**
 * Le personnage, dans le repère de son établi : la plaque est à l'origine, il est debout côté +z,
 * face à elle. Unités de la scène (un pas de plaque = 1). L'apparence vient de la boutique.
 */
export function buildCharacter(lookIds: Partial<Look> | undefined, name: string, sub: string): Character {
  const it = lookItems(lookIds);
  const forme: Forme = { ...(lookIds?.forme ?? {}) };
  setForme(forme);
  const skin = std(it.peau.color!, { roughness: 0.6 });
  const body = buildBody(it, skin);
  const { torso } = body;
  // La stature (autour du sol) et la longueur des jambes (les pieds restent au sol) : un groupe intérieur.
  const inner = body.root, root = new THREE.Group();
  const s = statureOf(forme);
  inner.scale.setScalar(s);
  inner.position.y = FLOOR - s * (FLOOR + FOOT_DROP);
  root.add(inner);
  const shoes = inner.getObjectByName("slot-chaussures");
  let feet: Character["feet"];
  if (shoes) {
    // Les chaussures suivent le pied : plus bas (jambes longues) et plus grandes ou plus petites, autour du talon.
    const k = FOOT_SCALE, pivot = new THREE.Vector3(0, FLOOR, BODY_Z);
    shoes.scale.setScalar(k);
    shoes.position.copy(pivot.multiplyScalar(1 - k)).add(new THREE.Vector3(0, FOOT_DROP, 0));
    // Une chaussure par pied, pour qu'elle suive l'os du pied quand la jambe bouge (jambes croisées).
    feet = (["L", "R"] as const).map((side) => { const g = new THREE.Group(); g.name = `chaussure-${side}`; return { side, g, rest: null }; });
    for (const ch of [...shoes.children]) {
      const b = new THREE.Box3().setFromObject(ch), cx = (b.min.x + b.max.x) / 2;
      feet[cx < 0 ? 0 : 1].g.add(ch);
    }
    for (const f of feet) shoes.add(f.g);
  }
  const h = buildHead(it, skin);
  torso.add(h.head);
  torso.add(h.torsoHair);
  const fx = [...body.fx, ...h.fx];

  // Les bras : épaule fixe sur le buste, main qui va chercher la plaque.
  const arms: Character["arms"] = [];
  for (const side of [-1, 1]) {
    // Bras galbés : deltoïde et biceps, puis l'avant-bras qui s'affine jusqu'au poignet.
    const shortSleeve = body.sleeves.upper !== skin && body.sleeves.fore === skin;
    const loose = (m: THREE.Material) => (m === skin ? 1 : 1.1);
    const upper = new THREE.Mesh(lathe(UPPER_ARM, loose(shortSleeve ? skin : body.sleeves.upper)), shortSleeve ? skin : body.sleeves.upper);
    if (shortSleeve) {
      // La manche courte couvre le haut du bras.
      const sl = new THREE.Mesh(lathe([[3.95, -0.52], [4.1, -0.3], [3.9, -0.05], [3.85, 0]], 1), body.sleeves.upper);
      upper.add(sl);
    }
    const fore = new THREE.Mesh(lathe(FOREARM, loose(body.sleeves.fore)), body.sleeves.fore);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(2.85 * loose(body.sleeves.fore), 12, 10), body.sleeves.fore);
    elbow.name = "joint";
    upper.add(elbow);
    elbow.position.y = 0.5;
    const hand = new THREE.Mesh(handGeometry(side), skin);
    dressHand(hand, side, skin, it.mains, it.poignet);
    upper.castShadow = fore.castShadow = hand.castShadow = true;
    for (const m of [upper, fore, elbow, hand, ...upper.children]) m.userData.base = true;
    inner.add(upper, fore, hand);
    const rest = restHand(side);
    arms.push({ shoulder: new THREE.Vector3(side * 15.9, HIP + 38.6, BODY_Z), upper, fore, hand, elbowOut: side, target: rest.clone(), cur: rest.clone() });
  }

  const tag = nameTag(name, sub);
  tag.position.set(0, HIP + 92, BODY_Z);
  tag.visible = !!name;
  inner.add(tag);
  root.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true; });
  const c: Character = { root, torso, head: h.head, arms, tag, fx, mesh: null, forme, body: inner, feet, ready: Promise.resolve(), meches: mechesDe(it) };
  const upgrade = () => {
    const g = persoReady();
    setForme(forme);
    if (!g || c.mesh) return;
    let glove: THREE.Material | null = null, mitaine: THREE.Material | null = null, collar: { m: THREE.Material; h: number } | null = null, beard: THREE.Material | null = null, skirt: { m: THREE.Material; hem: THREE.Material | null } | null = null;
    const bands: Band[] = [];
    root.traverse((o) => {
      if (o instanceof THREE.Mesh && !o.userData.base && o.visible && o.geometry.userData.band) {
        bands.push({ m: o.material as THREE.Material, ...o.geometry.userData.band });
        o.userData.base = "band";
      }
      if (o.userData.base === "collar") collar = { m: (o as THREE.Mesh).material as THREE.Material, h: o.userData.h };
      if (o.userData.base === "glove") glove = (o as THREE.Mesh).material as THREE.Material;
      if (o.userData.base === "mitaine") mitaine = (o as THREE.Mesh).material as THREE.Material;
      if (o.userData.base === "barbe") beard = (o as THREE.Mesh).material as THREE.Material;
      if (o.userData.base === "jupe") skirt = { m: (o as THREE.Mesh).material as THREE.Material, hem: skirt?.hem ?? null };
      if (o.userData.base === "jupe-ourlet") skirt = { m: skirt?.m ?? body.mats.pants, hem: (o as THREE.Mesh).material as THREE.Material };
    });
    // Le personnage de secours s'efface : ses parties de base (peau, haut, manches, pantalon, chaussures) sont
    // remplacées par le modèle ; les cosmétiques qui y sont accrochés restent.
    const hide = (o: THREE.Object3D) => {
      if (o instanceof THREE.Mesh && o.children.length) o.material = HIDDEN;
      else o.visible = false;
    };
    root.traverse((o) => {
      if (o.userData.base) hide(o);
      if (o.name === "slot-pantalon") for (const m of o.children) if (!m.userData.keep) hide(m);
    });
    c.mesh = buildMeshRig(g, it, { skin, shirt: body.mats.shirt, sleeveUpper: body.sleeves.upper, sleeveFore: body.sleeves.fore, pants: body.mats.pants, shoe: body.mats.shoe, sole: body.mats.sole, pantStyle: body.mats.pantStyle, collar, bands, glove, mitaine, beard, skirt, onMeches: () => applyMeches(), press: h.press }, BODY_Z, forme);
    inner.add(c.mesh.scene);
    // Coiffure, barbe et sourcils en mèches (chargées à la demande) : les formes sculptées correspondantes s'effacent.
    const applyMeches = () => {
      if (!c.mesh) return;
      let hair = false, brows = false, beardM = false;
      c.mesh.scene.traverse((o) => { if (o.userData.meche === "hair") hair = true; if (o.userData.meche === "eyebrows") brows = true; if (o.userData.meche === "beard") beardM = true; });
      // La barbe taillée couvre la lèvre supérieure : la moustache sculptée ferait double.
      const fullBeard = ["barbe", "barbe-longue", "viking"].includes(it.visage?.style ?? "");
      const poils: THREE.Mesh[] = [];
      root.traverse((o) => {
        if (hair && (o.name === "slot-coupe" || o.name === "slot-coupe-dos")) o.visible = false;
        if (brows && o.userData.sourcil) o.visible = false;
        if ((fullBeard || beardM) && o.userData.stache) o.visible = false;
        if (beardM && (o.userData.barbeLongue || o.userData.barbeSculptee)) o.visible = false;
        if (o instanceof THREE.Mesh && o.userData.poil && !o.userData.calotte && o.visible) poils.push(o);
      });
      // Les poils sculptés qui restent (mèches en volume, moustaches) reçoivent des brins.
      for (const m of poils) { let vis = true; m.traverseAncestors((a) => { if (!a.visible) vis = false; }); if (vis) addStrands(m); }
    };
    applyMeches();
    for (const a of arms) a.shoulder.copy(restBone(a.elbowOut < 0 ? "upperarm.L" : "upperarm.R", BODY_Z));
  };
  if (persoReady()) upgrade();
  else c.ready = loadPerso().then(upgrade);
  return c;
}

/**
 * Libère la mémoire vidéo d'un personnage retiré de la scène : ses géométries, ses matières et ses textures propres
 * (yeux, motifs, étiquette). Les textures communes à tous (mèches, brins) restent. Sans ça, chaque essai en
 * boutique et chaque match laissaient un personnage entier dans la carte graphique.
 */
export function disposeCharacter(c: Character, garderShaders = false) {
  const mats = new Set<THREE.Material>();
  c.root.traverse((o) => {
    const m = o as THREE.Mesh | THREE.Sprite;
    if (!(m as THREE.Mesh).isMesh && !(m as THREE.Sprite).isSprite) return;
    (m as THREE.Mesh).geometry?.dispose();
    for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (mt && mt !== HIDDEN) mats.add(mt);
  });
  for (const mt of mats) {
    for (const v of Object.values(mt)) if (v instanceof THREE.Texture && !v.userData.partage) v.dispose();
    // Libérer une matière libère son shader s'il n'a plus d'autre usage : les vignettes, rendues une à une, le
    // recompileraient à chaque fois. Elles gardent donc leurs shaders (garderShaders).
    if (!garderShaders) mt.dispose();
  }
  c.root.removeFromParent();
}

/** Profils (rayon, position le long du segment de −0.5 à 0.5) du bras et de l'avant-bras. */
const UPPER_ARM: [number, number][] = [[3.5, -0.5], [3.75, -0.36], [3.6, -0.12], [3.25, 0.18], [2.9, 0.42], [2.8, 0.5]];
const FOREARM: [number, number][] = [[2.75, -0.5], [3.05, -0.3], [2.85, -0.05], [2.4, 0.3], [2.1, 0.5]];
function lathe(prof: [number, number][], k: number): THREE.BufferGeometry {
  return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * k, y)), 16);
}

const UP = new THREE.Vector3(0, 1, 0);
/** Place un segment de bras (cylindre de hauteur 1) entre deux points. */
function between(m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) {
  const d = b.clone().sub(a);
  const len = Math.max(0.5, d.length());
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  m.scale.set(1, len, 1);
  // Le coude (enfant) ne doit pas s'étirer avec le segment ; la manche, si.
  for (const c of m.children) if (c.name === "joint") c.scale.set(1, 1 / len, 1);
}

const ROOT_Z = new THREE.Vector3(0, 0, BODY_Z);
/** Coude d'un bras à deux segments (l1, l2) de l'épaule s à la main w, plié vers le point pole. */
function ik(s: THREE.Vector3, w: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3): THREE.Vector3 {
  const d = w.clone().sub(s);
  const len = Math.min(Math.max(d.length(), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const dir = d.normalize();
  const a = (l1 * l1 - l2 * l2 + len * len) / (2 * len);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone().sub(s);
  const perp = p.sub(dir.clone().multiplyScalar(p.dot(dir)));
  if (perp.lengthSq() < 1e-6) perp.set(0, -1, 0);
  return s.clone().addScaledVector(dir, a).addScaledVector(perp.normalize(), h);
}

/** « stand » : debout, bras le long du corps (accueil, sans table). */
/** couche : allongé sur le côté (+x au sol, une fois la racine tournée de −90° autour de z), accoudé, la tête dans la main. */
export type Mood = "work" | "think" | "won" | "lost" | "idle" | "stand" | "couche";

/** Ce que l'appelant peut imposer à l'animation. */
export interface AnimOpts {
  /** Où regarde la tête (radians), à la place du regard de l'humeur : l'accueil y met la souris. */
  regard?: { yaw: number; pitch: number };
}

/**
 * Un ressort à amortissement critique, résolu exactement : la valeur part en douceur, ralentit en arrivant et ne
 * dépasse jamais, quel que soit le pas de temps. Les anciens « x += (cible − x) × 0,08 » par image allaient deux fois
 * plus vite sur un écran 120 Hz, et par à-coups quand une image tardait.
 */
function ressort(x: number, v: number, cible: number, w: number, dt: number): [number, number] {
  const d = x - cible, k = (v + w * d) * dt, e = Math.exp(-w * dt);
  return [cible + (d + k) * e, (v - w * k) * e];
}
const _d = new THREE.Vector3(), _k = new THREE.Vector3();
/** Le même ressort sur un point (x et v sont modifiés). */
function ressort3(x: THREE.Vector3, v: THREE.Vector3, cible: THREE.Vector3, w: number, dt: number) {
  const e = Math.exp(-w * dt);
  _d.copy(x).sub(cible);
  _k.copy(v).addScaledVector(_d, w).multiplyScalar(dt);
  x.copy(cible).add(_d.add(_k).multiplyScalar(e));
  v.addScaledVector(_k, -w).multiplyScalar(e);
}

/** Anime le personnage : respiration, regard vers la main, bras qui vont chercher la cible. */
export function animate(c: Character, t: number, mood: Mood, work: THREE.Vector3 | null, opts?: AnimOpts) {
  setForme(c.forme);
  // Le pas de temps, borné : un onglet qui revient d'arrière-plan ne fait pas bondir les mains.
  const dt = c.lastT === undefined ? 1 / 60 : Math.min(0.05, Math.max(0, t - c.lastT));
  c.lastT = t;
  // Devant la table, le corps ne la traverse pas : il recule de ce que son ventre, ses hanches ou sa jupe dépassent
  // du bord, et monte sur un marchepied s'il est trop petit pour que ses bras passent au-dessus du plateau.
  const B = c.body, sol = (c.sol ??= { haut: 0, vHaut: 0, recul: 0, vRecul: 0, veutRecul: 0 });
  const aTable = mood !== "stand" && mood !== "couche";
  const pied = FLOOR - B.scale.y * (FLOOR + FOOT_DROP);
  [sol.haut, sol.vHaut] = ressort(sol.haut, sol.vHaut, aTable && c.mesh ? Math.max(0, HANCHE_MIN - (pied + B.scale.y * HIP)) : 0, 6, dt);
  [sol.recul, sol.vRecul] = ressort(sol.recul, sol.vRecul, aTable ? sol.veutRecul : 0, 6, dt);
  B.position.y = pied + sol.haut;
  B.position.z = sol.recul;
  marchepied(c, sol.haut);
  // Les repères extérieurs (table, pièce à poser) passent dans le repère du corps (relevé, mis à sa taille).
  const inB = (v: THREE.Vector3) => v.clone().sub(B.position).divideScalar(B.scale.y);
  const tableTop = (TABLE_TOP - B.position.y) / B.scale.y;
  work = work ? inB(work) : null;
  const [ARM_L1, ARM_L2] = armLengths();
  const an = (c.anim ??= { lean: c.torso.rotation.x, vLean: 0, roll: c.torso.rotation.z, vRoll: 0, yaw: c.head.rotation.y, vYaw: 0, pitch: c.head.rotation.x, vPitch: 0, joie: 0, vJoie: 0, cross: 0, vCross: 0 });
  const ease = (rate: number) => 1 - Math.exp(-rate * dt);
  // La respiration : le buste monte et s'ouvre un peu, les épaules suivent ; un souffle lent, jamais mécanique.
  const souffle = Math.sin(t * 1.6) * 0.6 + Math.sin(t * 0.7 + 1.3) * 0.12;
  // Debout : il se penche franchement pour atteindre la plaque.
  const lean = mood === "work" ? 0.55 : mood === "think" ? 0.22 : mood === "lost" ? 0.4 : mood === "won" ? -0.12 : mood === "stand" ? 0 : 0.12;
  // Au repos, le corps n'est jamais figé : un léger balancement du buste, d'un pied sur l'autre.
  const vivant = mood === "stand" || mood === "idle" || mood === "think" ? 1 : mood === "couche" ? 0.35 : 0.5;
  [an.lean, an.vLean] = ressort(an.lean, an.vLean, -lean - souffle * 0.006 + Math.sin(t * 0.43) * 0.008 * vivant, 5.5, dt);
  // Couché : le buste se redresse sur le coude, côté sol (+x).
  const COUCHE = 0.8;
  [an.roll, an.vRoll] = ressort(an.roll, an.vRoll, (mood === "couche" ? COUCHE : 0) + Math.sin(t * 0.31 + 0.7) * 0.012 * vivant, 5.5, dt);
  c.torso.rotation.x = an.lean;
  c.torso.rotation.z = an.roll;
  // La joie de la victoire arrive et repart en douceur : des petits sauts, sans cassure au sol.
  [an.joie, an.vJoie] = ressort(an.joie, an.vJoie, mood === "won" ? 1 : 0, 7, dt);
  c.torso.position.y = HIP + souffle * 0.4 + an.joie * Math.sin(t * 6) ** 2 * 2.5;
  if (c.mesh && aTable) sol.veutRecul = reculTable(c);
  // Les épaules suivent le buste (pivot à sa base).
  const shoulderOf = (base: THREE.Vector3) => {
    const p = base.clone().sub(new THREE.Vector3(0, HIP, BODY_Z));
    p.applyEuler(c.torso.rotation);
    return p.add(c.torso.position);
  };
  // Bras le long du corps : les mains pendent à côté des cuisses, quelle que soit la largeur des hanches réglée
  // (hanches larges : elles s'enfonçaient dans les cuisses) ou des épaules.
  const flanc = Math.max(18.5, Math.abs(BONES["upperleg.L"][0]) + 8, torsoPt(Math.PI / 2, -3).x + 2.3, Math.abs(BONES["upperarm.L"][0]) - 6);
  // La main la plus proche de la pièce à poser travaille ; l'autre reste posée.
  const worker = work && work.x < 0 ? 0 : 1;
  const poses: Parameters<typeof poseMeshRig>[3] = [];
  c.arms.forEach((a, i) => {
    let hipHand: { dir: THREE.Vector3; palm: THREE.Vector3 } | null = null;
    const sh = shoulderOf(a.shoulder);
    let goal: THREE.Vector3;
    let elbow: THREE.Vector3 | null = null;
    if (mood === "couche") {
      const inTorso = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyEuler(c.torso.rotation).add(c.torso.position);
      if (a.elbowOut > 0) {
        // Le coude au sol, sous l'épaule ; la main soutient la joue.
        goal = inTorso(9.5, HEAD_Y - 7.5 + Math.sin(t * 1.6) * 0.4, -6.5);
        elbow = new THREE.Vector3(12, sh.y + 4, sh.z - 8);
      } else {
        // L'autre main sur la hanche, le coude bien sorti : la pose.
        // La paume se pose à plat sur le flanc (le côté du dessus), doigts vers l'avant : le flanc s'arrondit
        // vers le ventre, les doigts restent donc hors du corps, quel que soit le réglage de la silhouette.
        const phi = -Math.PI / 2 + 0.12, y = 7;
        const p = torsoPt(phi, y, 2.6), n = torsoPt(phi, y, 1).sub(torsoPt(phi, y));
        const fwd = torsoPt(phi + 0.05, y).sub(torsoPt(phi - 0.05, y)).normalize();
        goal = inTorso(p.x, p.y, p.z);
        hipHand = { dir: fwd.applyEuler(c.torso.rotation), palm: n.negate().normalize().applyEuler(c.torso.rotation) };
        elbow = sh.clone().lerp(goal, 0.5).add(new THREE.Vector3(-15, -2, 2));
      }
    } else if (mood === "won") goal = new THREE.Vector3(a.elbowOut * 24, HIP + 74 + Math.sin(t * 6 + i) * 3, BODY_Z - 6);
    // Bras le long du corps : ils se balancent à peine, chacun à son rythme, et suivent le souffle.
    else if (mood === "stand") goal = new THREE.Vector3(a.elbowOut * flanc + Math.sin(t * 0.43) * 0.5, HIP - 15 + Math.sin(t * 1.6 + i) * 0.6, BODY_Z - 1 + Math.sin(t * 0.52 + i * 2.1) * 1.1);
    else if (mood === "lost") goal = inB(new THREE.Vector3(a.elbowOut * 10, -3, TABLE_EDGE - 6));
    else if (i === worker && work) {
      // Le geste de câblage : la main descend poser, se relève un peu, ajuste ; un rythme lent et irrégulier.
      const press = Math.pow(Math.max(0, Math.sin(t * 2.1 + Math.sin(t * 0.9) * 0.8)), 3);
      goal = work.clone().add(new THREE.Vector3(Math.sin(t * 1.3) * 0.7, 3.2 - press * 1.6 + Math.sin(t * 0.8) * 0.4, Math.cos(t * 1.1) * 0.6));
    } else goal = restIn(c, a.elbowOut).add(new THREE.Vector3(Math.sin(t * 0.35 + i * 2) * 1.2, 0, Math.sin(t * 0.27 + i) * 0.8));
    // Un bras a une longueur : au-delà, la main s'arrête au bout du bras tendu (il se penche déjà au maximum).
    const reach = goal.clone().sub(sh);
    if (reach.length() > REACH) goal = sh.clone().add(reach.setLength(REACH));
    // La main suit un ressort amorti : elle accélère, puis ralentit en arrivant, sans à-coup ni rebond.
    const vel = (a.vel ??= new THREE.Vector3());
    ressort3(a.cur, vel, goal, mood === "couche" ? 12.6 : mood === "work" ? 8.4 : 6.3, dt);
    // Sur la table : la paume ne passe jamais sous le plateau, et la main se pose à plat (ou pointe vers la pièce).
    const onTable = mood !== "won" && mood !== "stand" && mood !== "couche";
    let handDir: THREE.Vector3 | null = null, palmDir: THREE.Vector3 | undefined;
    if (hipHand) { handDir = hipHand.dir; palmDir = hipHand.palm; }
    if (onTable) {
      const flat = a.cur.clone().sub(sh).setY(0).normalize();
      const working = i === worker && !!work && mood === "work";
      // Posée, la main repose sur le talon de la paume et le bout des doigts : ils se relèvent de ce qu'il faut.
      const assise = c.mesh ? c.mesh.assise[a.elbowOut < 0 ? "L" : "R"] : -0.1;
      handDir = working ? flat.clone().multiplyScalar(0.6).add(new THREE.Vector3(0, -0.8, 0)).normalize() : flat.clone().multiplyScalar(Math.cos(assise)).add(new THREE.Vector3(0, Math.sin(assise), 0)).normalize();
      // Paume vers la table ; la main qui travaille tourne la paume vers lui, pouce en avant, pour pincer la pièce.
      palmDir = working ? flat.clone().negate().add(new THREE.Vector3(0, -0.6, 0)).normalize() : new THREE.Vector3(0, -1, 0);
      // Le bout des doigts (≈ 2 PALM du poignet) reste au-dessus du plateau.
      const minY = working ? tableTop + 0.6 - handDir.y * PALM : tableTop - 4;
      if (a.cur.y < minY) { a.cur.y = minY; if (vel.y < 0) vel.y = 0; }
    }
    // Coude : au milieu, poussé vers l'extérieur et vers le bas. Il glisse d'une pose à l'autre au lieu de sauter.
    const pole = elbow ?? sh.clone().lerp(a.cur, 0.5).add(mood === "stand" ? new THREE.Vector3(a.elbowOut * 1.5, 0, 1.5) : new THREE.Vector3(a.elbowOut * 7, -6, 4));
    if (a.pole) a.pole.lerp(pole, ease(9)); else a.pole = pole.clone();
    const mid = a.pole.clone();
    // L'orientation de la main (posée à plat, tournée vers la pièce, ou dans l'axe de l'avant-bras) change en douceur
    // d'un geste à l'autre : avant, la main pivotait d'un coup quand il quittait la table.
    const e0 = ik(sh, a.cur, ARM_L1, ARM_L2 + PALM, mid);
    const libre = a.cur.clone().sub(e0).normalize();
    const hd = (a.hd ??= (handDir ?? libre).clone());
    hd.lerp(handDir ?? libre, ease(10)).normalize();
    if (palmDir) { if (a.pd) a.pd.lerp(palmDir, ease(10)).normalize(); else a.pd = palmDir.clone(); }
    a.pw = (a.pw ?? (palmDir ? 1 : 0)) + ((palmDir ? 1 : 0) - (a.pw ?? (palmDir ? 1 : 0))) * ease(8);
    // Où est la main, une fois écartée de ce qu'elle traverserait (corps, jupe, table).
    const main = a.cur.clone();
    if (c.mesh) {
      // Le vrai bras a ses longueurs : coude placé par cinématique inverse, plié du côté indiqué par mid.
      // Le poignet est en retrait de la paume, le long de la main : c'est lui que vise le bras.
      const rig = c.mesh, s = a.elbowOut < 0 ? "L" : "R";
      const resoudre = () => {
        const wristT = main.clone().addScaledVector(hd, -PALM);
        const e = ik(sh, wristT, ARM_L1, ARM_L2, a.pole!);
        const wrist = e.clone().add(wristT.clone().sub(e).setLength(ARM_L2));
        return { shoulder: sh.clone().sub(ROOT_Z), elbow: e.sub(ROOT_Z), wrist: wrist.sub(ROOT_Z), side: a.elbowOut, handDir: hd, palmDir: a.pd && (a.pw ?? 0) > 0.001 ? a.pd : undefined, palmK: a.pw };
      };
      // Un gant, une montre ou un bracelet épaissit la main : elle se pose un peu plus haut.
      const jeu = a.hand.children.length ? 1.3 : 0.3;
      let pose = resoudre();
      // Rien ne traverse : chaque point du pourtour de la main et de l'avant-bras est comparé au plateau et à
      // l'enveloppe du corps ; la main recule de ce qu'il faut, et le bras est recalculé (quelques passes suffisent).
      const p = new THREE.Vector3(), pousse = new THREE.Vector3();
      for (let passe = 0; passe < 4; passe++) {
        const { QF, QH } = orienterBras(rig, pose);
        let haut = 0, corps = 0;
        pousse.set(0, 0, 0);
        const voir = (k: number) => {
          if (onTable) {
            const d = (plateau(p.x * B.scale.x + B.position.x, (p.z + BODY_Z) * B.scale.z + B.position.z) - B.position.y) / B.scale.y + jeu - p.y;
            if (d * k > haut) haut = d * k;
          }
          const d = dansCorps(c, p, pousse);
          if (d * k > corps) { corps = d * k; a.hors = (a.hors ?? new THREE.Vector3()).copy(pousse); }
        };
        for (const q of rig.contact[s].hand) { p.copy(q).applyQuaternion(QH).add(pose.wrist); voir(1); }
        for (const q of rig.contact[s].fore) { p.copy(q.p).applyQuaternion(QF).add(pose.elbow); voir(1 / q.t); }
        if (haut < 1e-3 && corps < 1e-3) break;
        main.y += Math.min(haut, 12);
        if (corps > 1e-3 && a.hors) main.add(a.hors.clone().setLength(Math.min(corps, 12)));
        pose = resoudre();
      }
      mid.copy(pose.elbow).add(ROOT_Z);
      poses.push(pose);
    }
    between(a.upper, sh, mid);
    between(a.fore, mid, main);
    a.hand.position.copy(main);
    // La main suit l'avant-bras : gants et montre restent alignés sur le poignet.
    a.hand.quaternion.copy(a.fore.quaternion);
  });
  // La tête regarde la main droite, ou l'adversaire (le joueur) quand le match est fini. Elle ne reste jamais
  // tout à fait immobile : un regard qui flotte un peu, comme quelqu'un qui attend.
  const hp = new THREE.Vector3(0, HEAD_Y, 0).applyEuler(c.torso.rotation).add(c.torso.position);
  const look = mood === "couche" ? hp.clone().add(new THREE.Vector3(0, 0, -200)) : mood === "won" || mood === "idle" || mood === "stand" ? new THREE.Vector3(0, 30, -200) : c.arms[worker].cur;
  const d = look.clone().sub(hp);
  const flotte = mood === "work" ? 0.3 : 1;
  let yaw = Math.atan2(-d.x, -d.z) + (Math.sin(t * 0.53) * 0.035 + Math.sin(t * 0.21 + 2) * 0.025) * flotte;
  let wantX = Math.max(-0.38, Math.min(0.3, Math.atan2(d.y, Math.hypot(d.x, d.z)) - c.torso.rotation.x)) - (mood === "lost" ? 0.4 : 0) + Math.sin(t * 0.37 + 1) * 0.015 * flotte;
  if (opts?.regard) { yaw = opts.regard.yaw; wantX = opts.regard.pitch; }
  [an.yaw, an.vYaw] = ressort(an.yaw, an.vYaw, yaw, 7, dt);
  [an.pitch, an.vPitch] = ressort(an.pitch, an.vPitch, wantX, 7, dt);
  c.head.rotation.y = an.yaw;
  c.head.rotation.x = an.pitch;
  if (c.mesh) {
    poseMeshRig(c.mesh, c.torso, c.head, poses, HIP);
    // Gants, montre et bracelets s'accrochent au vrai poignet et tournent avec le vrai avant-bras : la main en
    // primitives, elle, ne suit ni la longueur du bras ni la main posée à plat, et ils glissaient sur le dos de la main.
    c.arms.forEach((a, i) => {
      const p = poses[i], s = a.elbowOut < 0 ? "L" : "R";
      a.hand.quaternion.copy(c.mesh!.fore[s]).multiply(c.mesh!.wristRest[s]);
      a.hand.position.copy(p.wrist).sub(p.elbow).setLength(HAND_R).add(p.wrist).add(ROOT_Z);
    });
    // Allongé, il croise les jambes ; les chaussures (posées à part) suivent les pieds.
    [an.cross, an.vCross] = ressort(an.cross, an.vCross, mood === "couche" ? 1 : 0, 5, dt);
    c.cross = an.cross < 0.002 && mood !== "couche" ? 0 : an.cross;
    poseLegs(c.mesh, c.cross);
    followFeet(c);
  }
  c.tag.position.y = 90 + Math.sin(t * 2) * 0.6;
  stepFx(c.fx, t);
  allonger(c, mood === "couche", an.roll);
}

/**
 * Ce qui change quand il est allongé sur le flanc (accueil) : ce qui pend ou touche le sol debout ne peut pas rester
 * tel quel. L'anneau de champ au sol s'efface (il se dresserait à la verticale, au bout des pieds), l'étui et la
 * sacoche de ceinture du côté du sol passent ou restent sur la hanche du dessus, et la cape se plie au bassin.
 */
function allonger(c: Character, couche: boolean, roll: number) {
  const st = (c.pose ??= { couche: false, roll: 0, capes: [] as THREE.Mesh[], pret: false });
  if (!st.pret) {
    st.pret = true;
    c.root.traverse((o) => { if (o.userData.cape) st.capes.push(o as THREE.Mesh); });
  }
  if (st.capes.length && Math.abs(roll - st.roll) > 0.004) { st.roll = roll; for (const m of st.capes) plierCape(m, roll); }
  if (couche === st.couche) return;
  st.couche = couche;
  const sol = c.root.getObjectByName("aura-sol");
  if (sol) sol.visible = !couche;
  // Le flanc +x est au sol : une pièce de ceinture portée de ce côté passe sur l'autre hanche si elle y est seule,
  // sinon elle s'efface (sa jumelle est déjà sur la hanche du dessus).
  const flanc = (c.root.getObjectByName("slot-ceinture")?.children ?? []).filter((o) => Math.abs(o.userData.x0 ?? o.position.x) > 10);
  for (const o of flanc) {
    const x0 = (o.userData.x0 ??= o.position.x) as number;
    if (!couche) { o.position.x = x0; o.visible = true; continue; }
    if (x0 < 0) continue;
    if (flanc.some((p) => p !== o && Math.abs((p.userData.x0 ?? p.position.x) + x0) < 3)) o.visible = false;
    else o.position.x = -x0;
  }
}

/**
 * Met le personnage d'emblée dans la pose de son humeur (sans la jouer) : il n'apparaît pas debout, bras tendus,
 * pour se coucher ensuite sous les yeux du joueur.
 */
export function poser(c: Character, mood: Mood, t = 0) {
  c.lastT = undefined;
  for (let i = 240; i >= 0; i--) animate(c, t - i / 30, mood, null);
}

/**
 * Le nouveau personnage reprend le geste de l'ancien là où il en était (essai d'un article, curseur de silhouette) :
 * même pose, mêmes élans. Sans ça, chaque changement le remettait bras tendus vers la table avant qu'il se replace.
 */
export function continuer(c: Character, avant: Character) {
  c.lastT = avant.lastT;
  if (avant.anim) c.anim = { ...avant.anim };
  c.torso.rotation.copy(avant.torso.rotation);
  c.head.rotation.copy(avant.head.rotation);
  c.arms.forEach((a, i) => {
    const b = avant.arms[i];
    if (!b) return;
    a.cur.copy(b.cur);
    a.vel = b.vel?.clone(); a.pole = b.pole?.clone(); a.hd = b.hd?.clone(); a.pd = b.pd?.clone(); a.pw = b.pw;
  });
}

/** Les chaussures suivent les os des pieds (repère du groupe des chaussures), par rapport à la pose debout. */
function followFeet(c: Character) {
  const rig = c.mesh;
  if (!rig || !c.feet) return;
  const shoes = c.feet[0].g.parent;
  if (!shoes) return;
  const at = (side: "L" | "R") => {
    const b = rig.bones[`foot.${side}`];
    b.updateWorldMatrix(true, false);
    return shoes.matrixWorld.clone().invert().multiply(b.matrixWorld);
  };
  shoes.updateWorldMatrix(true, false);
  if (c.feet.some((f) => !f.rest)) {
    poseLegs(rig, 0);
    for (const f of c.feet) f.rest = at(f.side).invert();
    poseLegs(rig, c.cross ?? 0);
  }
  for (const f of c.feet) {
    f.g.matrixAutoUpdate = false;
    f.g.matrix.copy(at(f.side).multiply(f.rest!));
    f.g.matrixWorldNeedsUpdate = true;
  }
}
