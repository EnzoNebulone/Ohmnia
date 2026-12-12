/**
 * Le personnage d'Ohmnia : le tien (boutique, accueil, établi) et celui de l'adversaire du versus, debout à son poste.
 * Il est construit en primitives (pas de modèle à charger) sur un gabarit (perso/corps.ts) : buste galbé, cou, épaules,
 * tête ovale. Chaque cosmétique de la boutique se pose sur ces surfaces (perso/tete.ts, perso/tenue.ts, perso/mains.ts).
 */
import * as THREE from "three";
import { itemFor, lookOf, SLOTS_PERSO, type Item, type Look, type SlotPerso } from "@/content/boutique";
import { FOOT_DROP, FOOT_SCALE, HEAD_Y, setForme, torsoPt, statureOf, std, type Forme } from "./perso/corps";
import { buildHead } from "./perso/tete";
import { BODY_Z, FLOOR, HIP, buildBody } from "./perso/tenue";
import { dressHand, handGeometry } from "./perso/mains";
import { stepFx, type Fx } from "./perso/fx";
import { toile } from "./perso/toile";
import { HIDDEN, addStrands, armLengths, buildMeshRig, loadPerso, mechesDe, persoReady, poseLegs, poseMeshRig, restBone, type Band, type MeshRig } from "./perso/mesh";

export { BODY_Z, FLOOR, HIP };

export interface Character {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  arms: { shoulder: THREE.Vector3; upper: THREE.Mesh; fore: THREE.Mesh; hand: THREE.Mesh; elbowOut: number; target: THREE.Vector3; cur: THREE.Vector3; vel?: THREE.Vector3 }[];
  /** Instant de l'image précédente (ressorts des mains). */
  lastT?: number;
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
const restHand = (side: number) => new THREE.Vector3(side * 13, 1.2, TABLE_EDGE - 8);
const restIn = (c: Character, side: number) => restHand(side).sub(c.body.position).divideScalar(c.body.scale.y);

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
    c.mesh = buildMeshRig(g, it, { skin, shirt: body.mats.shirt, sleeveUpper: body.sleeves.upper, sleeveFore: body.sleeves.fore, pants: body.mats.pants, shoe: body.mats.shoe, sole: body.mats.sole, pantStyle: body.mats.pantStyle, collar, bands, glove, mitaine, beard, skirt, onMeches: () => applyMeches() }, BODY_Z, forme);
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

/** Anime le personnage : respiration, regard vers la main, bras qui vont chercher la cible. */
export function animate(c: Character, t: number, mood: Mood, work: THREE.Vector3 | null) {
  setForme(c.forme);
  // Les repères extérieurs (table, pièce à poser) passent dans le repère du corps (relevé, mis à sa taille).
  const B = c.body, inB = (v: THREE.Vector3) => v.clone().sub(B.position).divideScalar(B.scale.y);
  const tableTop = (TABLE_TOP - B.position.y) / B.scale.y;
  work = work ? inB(work) : null;
  const [ARM_L1, ARM_L2] = armLengths();
  // Le pas de temps, borné : un onglet qui revient d'arrière-plan ne fait pas bondir les mains.
  const dt = c.lastT === undefined ? 1 / 60 : Math.min(0.05, Math.max(0, t - c.lastT));
  c.lastT = t;
  const breathe = Math.sin(t * 1.6) * 0.6;
  // Debout : il se penche franchement pour atteindre la plaque.
  const lean = mood === "work" ? 0.55 : mood === "think" ? 0.22 : mood === "lost" ? 0.4 : mood === "won" ? -0.12 : mood === "stand" ? 0 : 0.12;
  c.torso.rotation.x += (-lean - c.torso.rotation.x) * 0.08;
  // Couché : le buste se redresse sur le coude, côté sol (+x).
  const COUCHE = 0.8;
  c.torso.rotation.z += ((mood === "couche" ? COUCHE : 0) - c.torso.rotation.z) * 0.08;
  c.torso.position.y = HIP + breathe * 0.4 + (mood === "won" ? Math.abs(Math.sin(t * 6)) * 2.5 : 0);
  // Les épaules suivent le buste (pivot à sa base).
  const shoulderOf = (base: THREE.Vector3) => {
    const p = base.clone().sub(new THREE.Vector3(0, HIP, BODY_Z));
    p.applyEuler(c.torso.rotation);
    return p.add(c.torso.position);
  };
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
        // Le poignet se pose sur le flanc, un peu en arrière, à la surface du corps réglé : les doigts
        // reposent sur la hanche au lieu de s'enfoncer dans le ventre.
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
    else if (mood === "stand") goal = new THREE.Vector3(a.elbowOut * 18.5, HIP - 15 + Math.sin(t * 1.6 + i) * 0.6, BODY_Z - 1);
    else if (mood === "lost") goal = inB(new THREE.Vector3(a.elbowOut * 10, 1.5, TABLE_EDGE - 6));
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
    const k = mood === "couche" ? 160 : mood === "work" ? 70 : 40, damp = 2 * Math.sqrt(k);
    for (let n = 0; n < 2; n++) {
      const h = dt / 2;
      vel.addScaledVector(goal.clone().sub(a.cur), k * h).multiplyScalar(Math.max(0, 1 - damp * h));
      a.cur.addScaledVector(vel, h);
    }
    // Sur la table : la paume ne passe jamais sous le plateau, et la main se pose à plat (ou pointe vers la pièce).
    const onTable = mood !== "won" && mood !== "stand" && mood !== "couche";
    let handDir: THREE.Vector3 | null = null, palmDir: THREE.Vector3 | undefined;
    if (hipHand) { handDir = hipHand.dir; palmDir = hipHand.palm; }
    if (onTable) {
      const flat = a.cur.clone().sub(sh).setY(0).normalize();
      const working = i === worker && !!work && mood === "work";
      handDir = working ? flat.clone().multiplyScalar(0.6).add(new THREE.Vector3(0, -0.8, 0)).normalize() : flat.clone().add(new THREE.Vector3(0, -0.1, 0)).normalize();
      // Paume vers la table ; la main qui travaille tourne la paume vers lui, pouce en avant, pour pincer la pièce.
      palmDir = working ? flat.clone().negate().add(new THREE.Vector3(0, -0.6, 0)).normalize() : new THREE.Vector3(0, -1, 0);
      // Le bout des doigts (≈ 2 PALM du poignet) reste au-dessus du plateau.
      const minY = working ? tableTop + 0.6 - handDir.y * PALM : tableTop + 1.3;
      if (a.cur.y < minY) { a.cur.y = minY; if (vel.y < 0) vel.y = 0; }
    }
    // Coude : au milieu, poussé vers l'extérieur et vers le bas.
    const mid = elbow ?? sh.clone().lerp(a.cur, 0.5).add(mood === "stand" ? new THREE.Vector3(a.elbowOut * 1.5, 0, 1.5) : new THREE.Vector3(a.elbowOut * 7, -6, 4));
    if (c.mesh) {
      // Le vrai bras a ses longueurs : coude placé par cinématique inverse, plié du côté indiqué par mid.
      if (handDir) {
        // Le poignet est en retrait de la paume, le long de la main : c'est lui que vise le bras.
        const wristT = a.cur.clone().addScaledVector(handDir, -PALM);
        const e = ik(sh, wristT, ARM_L1, ARM_L2, mid);
        mid.copy(e);
        const wrist = e.clone().add(wristT.clone().sub(e).setLength(ARM_L2));
        poses.push({ shoulder: sh.clone().sub(ROOT_Z), elbow: e.clone().sub(ROOT_Z), wrist: wrist.sub(ROOT_Z), side: a.elbowOut, handDir, palmDir });
      } else {
        const e = ik(sh, a.cur, ARM_L1, ARM_L2 + PALM, mid);
        mid.copy(e);
        const wrist = e.clone().add(a.cur.clone().sub(e).setLength(ARM_L2));
        poses.push({ shoulder: sh.clone().sub(ROOT_Z), elbow: e.clone().sub(ROOT_Z), wrist: wrist.sub(ROOT_Z), side: a.elbowOut, handDir: null });
      }
    }
    between(a.upper, sh, mid);
    between(a.fore, mid, a.cur);
    a.hand.position.copy(a.cur);
    // La main suit l'avant-bras : gants et montre restent alignés sur le poignet.
    a.hand.quaternion.copy(a.fore.quaternion);
  });
  // La tête regarde la main droite, ou l'adversaire (le joueur) quand le match est fini.
  const hp = new THREE.Vector3(0, HEAD_Y, 0).applyEuler(c.torso.rotation).add(c.torso.position);
  const look = mood === "couche" ? hp.clone().add(new THREE.Vector3(0, 0, -200)) : mood === "won" || mood === "idle" || mood === "stand" ? new THREE.Vector3(0, 30, -200) : c.arms[worker].cur;
  const d = look.clone().sub(hp);
  const yaw = Math.atan2(-d.x, -d.z);
  const pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
  c.head.rotation.y += (yaw - c.head.rotation.y) * 0.1;
  const wantX = Math.max(-0.38, Math.min(0.3, pitch - c.torso.rotation.x)) - (mood === "lost" ? 0.4 : 0);
  c.head.rotation.x += (wantX - c.head.rotation.x) * 0.1;
  if (c.mesh) {
    poseMeshRig(c.mesh, c.torso, c.head, poses, HIP);
    // Allongé, il croise les jambes ; les chaussures (posées à part) suivent les pieds.
    c.cross = (c.cross ?? 0) + ((mood === "couche" ? 1 : 0) - (c.cross ?? 0)) * 0.08;
    if (c.cross < 0.002) c.cross = 0;
    poseLegs(c.mesh, c.cross);
    followFeet(c);
  }
  c.tag.position.y = 90 + Math.sin(t * 2) * 0.6;
  stepFx(c.fx, t);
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
