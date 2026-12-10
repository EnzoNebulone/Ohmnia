/**
 * Questions de calcul générées à la volée : les valeurs changent à chaque essai,
 * il faut refaire le calcul plutôt que de se souvenir de la réponse.
 */
import { OLD_TO_SECTION, SECTION_V44, type QuizQuestion } from "../niveau-1/cours";

type Rnd = () => number;
type Gen = (rnd: Rnd) => QuizQuestion;

const pick = <T,>(rnd: Rnd, xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)];

/** Nombre à la française, 3 chiffres significatifs au plus. */
export function num(x: number): string {
  const r = Number(x.toPrecision(3));
  return r.toLocaleString("fr-FR", { maximumFractionDigits: 3 }).replace(/ /g, " ");
}

/** Valeur avec le bon préfixe : 0,02 A → 20 mA, 4 700 Ω → 4,7 kΩ. */
export function si(x: number, unit: string): string {
  const a = Math.abs(x);
  if (a >= 1000 && (unit === "Ω" || unit === "W" || unit === "Hz")) return `${num(x / 1000)} k${unit}`;
  if (a > 0 && a < 1 && ["A", "V", "s", "W"].includes(unit)) return `${num(x * 1000)} m${unit}`;
  return `${num(x)} ${unit}`.trim();
}

/** Question à réponse chiffrée : la bonne valeur d'abord, puis les erreurs classiques. */
function numQ(chapitre: number, question: string, good: number, unit: string, wrong: number[], explain: string): QuizQuestion {
  const fmt = (x: number) => si(x, unit);
  const options = [fmt(good)];
  for (const w of [...wrong, good * 10, good / 10, good * 2, good / 2, good * 3]) {
    if (options.length === 4) break;
    const s = fmt(w);
    if (w > 0 && Number.isFinite(w) && !options.includes(s)) options.push(s);
  }
  return { chapitre, question, options, answer: 0, explain };
}

const E12 = [100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700, 10000];

const RAW: Record<number, Record<number, Gen[]>> = {
  1: {
    1: [
      (r) => {
        const R = pick(r, [47, 100, 220, 330, 470, 1000]), mA = pick(r, [5, 10, 20, 25, 50]);
        const U = (R * mA) / 1000;
        return numQ(1, `Une résistance de ${si(R, "Ω")} est traversée par ${mA} mA. Tension à ses bornes ?`, U, "V", [R * mA, R / mA], `U = R × I = ${num(R)} × ${num(mA / 1000)} = ${num(U)} V. Pense à convertir les mA en A.`);
      },
      (r) => {
        const U = pick(r, [5, 9, 12, 24]), R = pick(r, [100, 220, 470, 1000, 2200]);
        const I = U / R;
        return numQ(1, `${U} V aux bornes d'une résistance de ${si(R, "Ω")}. Quel courant ?`, I, "A", [U * R, R / U], `I = U / R = ${U} / ${num(R)} = ${si(I, "A")}.`);
      },
      (r) => {
        const U = pick(r, [5, 9, 12]), [col, Uf] = pick(r, [["rouge", 2], ["verte", 2.2], ["bleue", 3]] as const), mA = pick(r, [10, 15, 20]);
        const R = (U - Uf) / (mA / 1000);
        return numQ(1, `Alimentation ${U} V, LED ${col} (Uf = ${num(Uf)} V), ${mA} mA visés. Quelle résistance ?`, R, "Ω", [U / (mA / 1000), (U + Uf) / (mA / 1000), (U - Uf) / mA], `R = (U − Uf) / I = (${U} − ${num(Uf)}) / ${num(mA / 1000)} = ${num(R)} Ω. On retire la tension de la LED avant de diviser.`);
      },
      (r) => {
        const U = pick(r, [5, 12, 24, 230]), I = pick(r, [0.1, 0.5, 2, 4]);
        return numQ(1, `Un appareil sous ${U} V consomme ${si(I, "A")}. Quelle puissance ?`, U * I, "W", [U / I, U + I], `P = U × I = ${U} × ${num(I)} = ${si(U * I, "W")}.`);
      },
    ],
    4: [
      (r) => {
        const a = pick(r, E12), b = pick(r, E12);
        return numQ(4, `${si(a, "Ω")} et ${si(b, "Ω")} en série. Résistance équivalente ?`, a + b, "Ω", [(a * b) / (a + b), Math.abs(a - b) || a / 3], `En série, on additionne : ${num(a)} + ${num(b)} = ${num(a + b)} Ω.`);
      },
      (r) => {
        const a = pick(r, E12), b = pick(r, E12);
        const p = (a * b) / (a + b);
        return numQ(4, `${si(a, "Ω")} et ${si(b, "Ω")} en parallèle. Résistance équivalente ?`, p, "Ω", [a + b, (a + b) / 2], `R = R1 × R2 / (R1 + R2) = ${num(p)} Ω, toujours plus petite que la plus petite des deux.`);
      },
    ],
    5: [
      (r) => {
        const Ve = pick(r, [5, 9, 12, 24]), R1 = pick(r, [1000, 2200, 4700, 10000]), R2 = pick(r, [1000, 2200, 4700, 10000]);
        const Vs = (Ve * R2) / (R1 + R2);
        return numQ(5, `Ve = ${Ve} V, R1 = ${si(R1, "Ω")} en haut, R2 = ${si(R2, "Ω")} en bas. Tension au point milieu ?`, Vs, "V", [(Ve * R1) / (R1 + R2), Ve / 2 === Vs ? Ve : Ve / 2, (Ve * R2) / R1], `Vs = Ve × R2 / (R1 + R2) = ${Ve} × ${num(R2)} / ${num(R1 + R2)} = ${num(Vs)} V.`);
      },
    ],
    6: [
      (r) => {
        const C = pick(r, [1000, 2000, 2500, 3000]), I = pick(r, [50, 100, 200, 250]);
        return numQ(6, `Batterie de ${num(C)} mAh, montage qui consomme ${I} mA. Autonomie théorique ?`, C / I, "h", [C * I / 1000, I / C * 100], `Autonomie = capacité / courant = ${num(C)} / ${I} = ${num(C / I)} h.`);
      },
      (r) => {
        const P = pick(r, [5, 10, 60, 100, 2000]), h = pick(r, [2, 3, 5, 8]);
        return numQ(6, `Un appareil de ${si(P, "W")} fonctionne ${h} h. Énergie consommée ?`, P * h, "Wh", [P / h, P + h], `E = P × t = ${num(P)} × ${h} = ${num(P * h)} Wh.`);
      },
    ],
    10: [
      (r) => {
        const R = pick(r, [1000, 4700, 10000, 100000]), C = pick(r, [10, 100, 220, 470, 1000]);
        const tau = R * C * 1e-6;
        return numQ(10, `R = ${si(R, "Ω")}, C = ${C} µF. Constante de temps τ ?`, tau, "s", [R * C, tau * 5], `τ = R × C = ${num(R)} × ${num(C)} × 10⁻⁶ = ${si(tau, "s")}.`);
      },
      (r) => {
        const R = pick(r, [1000, 10000]), C = pick(r, [100, 470, 1000]);
        const tau = R * C * 1e-6;
        return numQ(10, `R = ${si(R, "Ω")}, C = ${C} µF. Au bout de combien de temps le condensateur est-il pratiquement chargé ?`, 5 * tau, "s", [tau, 10 * tau], `τ = ${si(tau, "s")}, et on compte 5 τ = ${si(5 * tau, "s")}.`);
      },
    ],
    8: [
      (r) => {
        const f = pick(r, [50, 60, 100, 440, 1000, 2000]);
        const T = 1 / f;
        return numQ(8, `Un signal a une fréquence de ${num(f)} Hz. Quelle est sa période ?`, T, "s", [f / 1000, 1 / (f * 10)], `T = 1 / f = 1 / ${num(f)} = ${si(T, "s")}.`);
      },
      (r) => {
        const Ueff = pick(r, [6, 12, 24, 230]);
        const Uc = Ueff * Math.SQRT2;
        return numQ(8, `Une tension sinusoïdale vaut ${Ueff} V efficaces. Quelle est sa valeur de crête ?`, Uc, "V", [Ueff / Math.SQRT2, Ueff * 2], `Uc = Ueff × √2 = ${Ueff} × 1,41 ≈ ${num(Uc)} V.`);
      },
    ],
    11: [
      (r) => {
        const U1 = pick(r, [230, 120]), n1 = pick(r, [1000, 2000, 2300]), U2 = pick(r, [6, 9, 12, 24]);
        const n2 = Math.round((n1 * U2) / U1);
        return numQ(11, `Transformateur ${U1} V vers ${U2} V, ${num(n1)} spires au primaire. Combien de spires au secondaire ?`, n2, "spires", [Math.round((n1 * U1) / U2), Math.round(n1 / U2)], `n2 = n1 × U2 / U1 = ${num(n1)} × ${U2} / ${U1} ≈ ${num(n2)} spires.`);
      },
    ],
    12: [
      (r) => {
        const Ueff = pick(r, [6, 9, 12, 15]);
        const U = Ueff * Math.SQRT2 - 1.4;
        return numQ(12, `Transformateur de ${Ueff} V efficaces, pont de diodes, gros condensateur de lissage. Tension continue obtenue (environ) ?`, U, "V", [Ueff, Ueff * Math.SQRT2, Ueff * Math.SQRT2 + 1.4], `Uc = ${Ueff} × 1,41 ≈ ${num(Ueff * Math.SQRT2)} V, moins deux seuils de diode (1,4 V) : ≈ ${num(U)} V.`);
      },
    ],
    13: [
      (r) => {
        const R = pick(r, [1000, 1500, 2200, 4700, 10000]), C = pick(r, [10, 47, 100, 220]);
        const fc = 1 / (2 * Math.PI * R * C * 1e-9);
        return numQ(13, `Filtre RC avec R = ${si(R, "Ω")} et C = ${C} nF. Fréquence de coupure ?`, fc, "Hz", [1 / (R * C * 1e-9), fc * 1000], `fc = 1 / (2π × R × C) = 1 / (6,28 × ${num(R)} × ${C} × 10⁻⁹) ≈ ${si(fc, "Hz")}.`);
      },
      (r) => {
        const f = pick(r, [50, 1000, 10000]), C = pick(r, [100, 470, 1000]);
        const X = 1 / (2 * Math.PI * f * C * 1e-9);
        return numQ(13, `Réactance d'un condensateur de ${C} nF à ${num(f)} Hz ?`, X, "Ω", [2 * Math.PI * f * C * 1e-9, 1 / (f * C * 1e-9)], `XC = 1 / (2πfC) = 1 / (6,28 × ${num(f)} × ${C} × 10⁻⁹) ≈ ${si(X, "Ω")}.`);
      },
    ],
  },
  2: {
    1: [
      (r) => {
        const beta = pick(r, [120, 180, 250, 400]), ib = pick(r, [10, 20, 40, 50]);
        const ic = (beta * ib) / 1e6;
        return numQ(1, `Transistor en régime actif, β = ${beta}, IB = ${ib} µA. Courant de collecteur ?`, ic, "A", [ib / beta / 1e6, (beta + ib) / 1e6], `IC = β × IB = ${beta} × ${ib} µA = ${si(ic, "A")}.`);
      },
    ],
    2: [
      (r) => {
        const v = pick(r, [5, 9, 12]), rl = pick(r, [150, 240, 400]), cmd = pick(r, [3.3, 5]);
        const ic = v / rl, rb = (cmd - 0.65) / (ic / 10);
        return numQ(2, `Un transistor commute une bobine de ${si(rl, "Ω")} sous ${num(v)} V, depuis une commande de ${num(cmd)} V. Résistance de base pour IB = IC / 10 ?`, rb, "Ω", [cmd / (ic / 10), (cmd - 0.65) / ic], `IC = ${si(ic, "A")}, IB = ${si(ic / 10, "A")}, RB = (${num(cmd)} − 0,65) / IB = ${si(rb, "Ω")}.`);
      },
    ],
    3: [
      (r) => {
        const beta = pick(r, [100, 200, 300]), re = pick(r, [1000, 2200, 4700]);
        return numQ(3, `Suiveur d'émetteur, β = ${beta}, RE = ${si(re, "Ω")}. Impédance vue depuis la base ?`, (beta + 1) * re, "Ω", [re, re / (beta + 1)], `Zin ≈ (β + 1) × RE = ${beta + 1} × ${si(re, "Ω")} = ${si((beta + 1) * re, "Ω")}.`);
      },
    ],
    4: [
      (r) => {
        const vb = pick(r, [1.3, 2.65, 3.3, 5]), re = pick(r, [68, 220, 470, 1000]);
        const ic = (vb - 0.65) / re;
        return numQ(4, `Source de courant : base à ${num(vb)} V, RE = ${si(re, "Ω")}. Courant dans la charge ?`, ic, "A", [vb / re, (vb + 0.65) / re], `I ≈ (VB − 0,65) / RE = ${num(vb - 0.65)} / ${num(re)} = ${si(ic, "A")}.`);
      },
    ],
    5: [
      (r) => {
        const rc = pick(r, [3300, 4700, 5600, 10000]), re = pick(r, [150, 220, 270, 470]);
        const g = rc / (re + 25);
        return numQ(5, `Émetteur commun à IC = 1 mA, RC = ${si(rc, "Ω")}, RE = ${si(re, "Ω")}. Gain en valeur absolue (re compris) ?`, g, "", [rc / 25, re / rc], `|G| = RC / (RE + re) = ${num(rc)} / ${num(re + 25)} = ${num(g)}.`);
      },
      (r) => {
        const ic = pick(r, [0.5, 1, 2, 5, 10]);
        return numQ(5, `Résistance d'émetteur interne re à IC = ${num(ic)} mA ?`, 25 / ic, "Ω", [25 * ic, ic / 25], `re = 25 mV / IC = 25 / ${num(ic)} = ${num(25 / ic)} Ω.`);
      },
    ],
    6: [
      (r) => {
        const rc = pick(r, [4700, 10000, 15000]), ic = pick(r, [0.25, 0.5, 1]);
        const re = 25 / ic, g = rc / (2 * re);
        return numQ(6, `Paire différentielle sans résistance d'émetteur, ${num(ic)} mA par transistor, RC = ${si(rc, "Ω")}. Gain différentiel en sortie simple ?`, g, "", [rc / re, rc / (4 * re)], `re = ${num(re)} Ω ; Gdiff = RC / (2 re) = ${num(g)}.`);
      },
    ],
    7: [
      (r) => {
        const b1 = pick(r, [80, 100, 150]), b2 = pick(r, [40, 60, 100]);
        return numQ(7, `Darlington : β1 = ${b1}, β2 = ${b2}. Gain en courant total ?`, b1 * b2, "", [b1 + b2, b2 / b1], `β ≈ β1 × β2 = ${b1 * b2}.`);
      },
    ],
    8: [
      (r) => {
        const rf = pick(r, [10000, 22000, 27000, 47000]), rg = pick(r, [1000, 2200]);
        return numQ(8, `Ampli bouclé : Rf = ${si(rf, "Ω")}, Rg = ${si(rg, "Ω")}. Gain bouclé ?`, 1 + rf / rg, "", [rf / rg, rg / rf], `G = 1 + Rf / Rg = ${num(1 + rf / rg)}.`);
      },
    ],
    9: [
      (r) => {
        const vz = pick(r, [5.6, 6.8, 9.1, 12]);
        return numQ(9, `Régulateur zener + ballast NPN, zener de ${num(vz)} V. Tension de sortie ?`, vz - 0.65, "V", [vz + 0.65, vz], `Vs ≈ VZ − 0,65 V = ${num(vz - 0.65)} V.`);
      },
    ],
  },
  3: {
    1: [
      (r) => {
        const vth = pick(r, [1.5, 2, 2.5]), k = pick(r, [0.1, 0.25, 0.5]), ov = pick(r, [1, 1.5, 2]);
        const id = k * ov * ov;
        return numQ(1, `MOSFET N en saturation : Vth = ${num(vth)} V, ID = K (VGS − Vth)² avec K = ${num(k)} A/V². VGS = ${num(vth + ov)} V. Courant ?`, id, "A", [k * ov, k * (vth + ov) ** 2], `ID = ${num(k)} × (${num(vth + ov)} − ${num(vth)})² = ${num(k)} × ${num(ov * ov)} = ${si(id, "A")}.`);
      },
      (r) => {
        const cap = pick(r, [1500, 2000, 2500, 3000]), i = pick(r, [60, 80, 100, 125]);
        return numQ(1, `Batterie de ${cap} mAh, la radio tire ${i} mA. Autonomie (en heures) ?`, cap / i, "h", [i / cap * 100, cap / i / 2], `Autonomie = ${cap} / ${i} = ${num(cap / i)} h.`);
      },
    ],
    2: [
      (r) => {
        const gm = pick(r, [2, 3, 4, 5]), rs = pick(r, [470, 1000, 2200, 4700]);
        const x = (gm * rs) / 1000, g = x / (1 + x);
        return numQ(2, `Suiveur à JFET : gm = ${gm} mS, RS = ${si(rs, "Ω")}. Gain ?`, g, "", [x, 1 / (1 + x)], `G = gm RS / (1 + gm RS) = ${num(x)} / ${num(1 + x)} = ${num(g)}.`);
      },
    ],
    3: [
      (r) => {
        const idss = pick(r, [4, 6, 8, 10]), vp = pick(r, [-2, -3, -4]), frac = pick(r, [0.25, 0.5]);
        const vgs = vp * frac, id = idss * (1 - frac) ** 2;
        return numQ(3, `JFET N : IDSS = ${idss} mA, VP = ${num(vp)} V. Courant de drain à VGS = ${num(vgs)} V ?`, id / 1000, "A", [(idss * (1 - frac)) / 1000, (idss * frac) / 1000], `ID = IDSS (1 − VGS/VP)² = ${idss} × (1 − ${num(frac)})² = ${num(id)} mA.`);
      },
    ],
    4: [
      (r) => {
        const id = pick(r, [1, 2, 4, 5]), ov = pick(r, [0.5, 1, 2]);
        const gm = (2 * id) / ov;
        return numQ(4, `FET à ID = ${id} mA avec une tension d'excès VGS − Vth = ${num(ov)} V. Transconductance gm (en mS) ?`, gm, "mS", [id / ov, id / 25], `gm = 2 ID / (VGS − Vth) = 2 × ${id} mA / ${num(ov)} V = ${num(gm)} mS.`);
      },
      (r) => {
        const rd = pick(r, [2200, 3300, 4700, 10000]), gm = pick(r, [1, 2, 3, 5]);
        const g = (gm * rd) / 1000;
        return numQ(4, `Ampli source commune, RS découplée : gm = ${gm} mS, RD = ${si(rd, "Ω")}. Gain en valeur absolue ?`, g, "", [rd / 1000 / gm, gm], `|G| ≈ gm × RD = ${gm} mS × ${si(rd, "Ω")} = ${num(g)}.`);
      },
    ],
    5: [
      (r) => {
        const i = pick(r, [1, 2, 5, 10]), c = pick(r, [10, 47, 100, 470]);
        const d = (i * 1e-9) / (c * 1e-9);
        return numQ(5, `Échantillonneur : fuite de ${i} nA sur ${c} nF. Dérive (en V/s) ?`, d, "V/s", [c / i, d * 1000], `dV/dt = I / C = ${i} nA / ${c} nF = ${num(d)} V/s.`);
      },
    ],
    6: [
      (r) => {
        const v = pick(r, [5, 12, 24]), d = pick(r, [20, 25, 40, 60, 75]);
        const vm = (v * d) / 100;
        return numQ(6, `MLI sous ${v} V, rapport cyclique ${d} %. Tension moyenne sur la charge ?`, vm, "V", [v - vm, v / 2], `V moyenne = ${d} % × ${v} V = ${num(vm)} V.`);
      },
      (r) => {
        const i = pick(r, [2, 3, 5, 8]), rds = pick(r, [0.01, 0.025, 0.05, 0.1]);
        const pw = i * i * rds;
        return numQ(6, `MOSFET passant : ${i} A, RDS(on) = ${num(rds * 1000)} mΩ. Puissance perdue ?`, pw, "W", [i * rds, i * i * rds * 10], `P = I² × RDS(on) = ${i * i} × ${num(rds)} = ${si(pw, "W")}.`);
      },
    ],
    7: [
      (r) => {
        const v = pick(r, [9, 12, 14, 15]), vg = pick(r, [0, 1, 2]);
        return numQ(7, `MOSFET P côté haut, source à ${v} V, grille tirée à ${vg} V. De combien la grille est-elle sous la source (|VGS|) ?`, v - vg, "V", [v + vg, vg + 0.65], `VGS = VG − VS = ${vg} − ${v} = −${num(v - vg)} V : la grille est ${num(v - vg)} V sous la source.`);
      },
    ],
    8: [
      (r) => {
        const c = pick(r, [20, 50, 100]), f = pick(r, [1, 10, 100]), v = pick(r, [3.3, 5]);
        const pw = c * 1e-12 * v * v * f * 1000 * 1e6;
        return numQ(8, `Logique CMOS : C = ${c} pF, ${num(v)} V, ${f} kHz. Puissance dynamique (en µW) ?`, pw, "µW", [pw / v, pw * 10], `P = C V² f = ${c} pF × ${num(v * v)} × ${f} kHz = ${num(pw)} µW.`);
      },
    ],
    9: [
      (r) => {
        const qg = pick(r, [20, 40, 60, 100]), ig = pick(r, [10, 20, 100, 500]);
        const t = (qg * 1e-9) / (ig * 1e-3);
        return numQ(9, `Charge de grille Qg = ${qg} nC, courant de grille ${ig} mA. Temps de commutation ?`, t * 1e6, "µs", [(qg / ig) * 1e3 * 1e-3 * 10, ig / qg], `t = Qg / I = ${qg} nC / ${ig} mA = ${num(t * 1e6)} µs.`);
      },
    ],
    10: [
      (r) => {
        const rs = pick(r, [1, 2.2, 3.3, 4.7]);
        return numQ(10, `Chargeur : NPN de mesure sur RS = ${num(rs)} Ω. Courant de charge ?`, 0.65 / rs, "A", [rs / 0.65, 0.65 * rs], `I ≈ 0,65 V / RS = ${si(0.65 / rs, "A")}.`);
      },
      (r) => {
        const vds = pick(r, [5, 10, 15, 20]), id = pick(r, [0.5, 1, 2]);
        return numQ(10, `MOSFET en régime linéaire : VDS = ${vds} V, ID = ${num(id)} A. Puissance dissipée ?`, vds * id, "W", [id * id, vds / id], `P = VDS × ID = ${vds} × ${num(id)} = ${num(vds * id)} W.`);
      },
    ],
  },
  4: {
    1: [
      (r) => {
        const rh = pick(r, [10, 22, 47]), rb = pick(r, [2.2, 4.7, 10]);
        const v = (12 * rb) / (rh + rb);
        return numQ(1, `Voyant « À l'antenne » : seuil tiré du +12 V par ${rh} kΩ (en haut) et ${num(rb)} kΩ (en bas). Seuil ?`, v, "V", [(12 * rh) / (rh + rb), 12 * rb / rh], `Seuil = 12 × ${num(rb)} / (${rh} + ${num(rb)}) = ${num(v)} V.`);
      },
    ],
    2: [
      (r) => {
        const r1 = pick(r, [1000, 2200, 4700, 10000]), k = pick(r, [2, 4.7, 10, 22]);
        const rf = r1 * k;
        return numQ(2, `Inverseur : R1 = ${si(r1, "Ω")}, Rf = ${si(rf, "Ω")}. Gain en valeur absolue ?`, k, "", [k + 1, 1 / k], `|G| = Rf / R1 = ${num(rf)} / ${num(r1)} = ${num(k)}.`);
      },
      (r) => {
        const r1 = pick(r, [1000, 2200, 4700, 10000]), k = pick(r, [2, 4.7, 10, 22]);
        const rf = r1 * k;
        return numQ(2, `Préampli micro non inverseur : R1 = ${si(r1, "Ω")} vers la masse, Rf = ${si(rf, "Ω")}. Gain ?`, 1 + k, "", [k, k - 1 || 0.5], `G = 1 + Rf / R1 = 1 + ${num(k)} = ${num(1 + k)}.`);
      },
    ],
    3: [
      (r) => {
        const rf = pick(r, [10, 22, 47]), r1 = pick(r, [10, 22, 47]), r2 = pick(r, [10, 22, 47, 100]), v1 = pick(r, [0.2, 0.5, 1]), v2 = pick(r, [0.1, 0.5, 1]);
        const vs = rf * (v1 / r1 + v2 / r2);
        return numQ(3, `Mélangeur : Rf = ${rf} kΩ, voie 1 de ${num(v1)} V sur ${r1} kΩ, voie 2 de ${num(v2)} V sur ${r2} kΩ. |Vs| ?`, vs, "V", [v1 + v2, (rf * (v1 + v2)) / (r1 + r2)], `|Vs| = ${rf} × (${num(v1)}/${r1} + ${num(v2)}/${r2}) = ${num(vs)} V.`);
      },
    ],
    4: [
      (r) => {
        const rg = pick(r, [100, 250, 500, 1000, 5000]);
        const g = 1 + 50000 / rg;
        return numQ(4, `Ampli d'instrumentation du micro, G = 1 + 50 kΩ / RG, RG = ${si(rg, "Ω")}. Gain ?`, g, "", [50000 / rg / 2, g * 2], `G = 1 + 50 000 / ${num(rg)} = ${num(g)}.`);
      },
    ],
    5: [
      (r) => {
        const vz = pick(r, [2.5, 5.1, 6.2]), r1 = pick(r, [1000, 4700, 10000]), k = pick(r, [0.5, 1, 1.2, 2.2]);
        const vs = vz * (1 + k);
        return numQ(5, `Alimentation du studio : référence ${num(vz)} V, R1 = ${si(r1, "Ω")}, R2 = ${si(r1 * k, "Ω")}. Tension de sortie ?`, vs, "V", [vz * k, vz], `Vs = Vréf × (1 + R2 / R1) = ${num(vz)} × ${num(1 + k)} = ${num(vs)} V.`);
      },
    ],
    6: [
      (r) => {
        const ft = pick(r, [1, 3, 4, 10]), g = pick(r, [10, 20, 50, 100]);
        const bw = (ft * 1e6) / g;
        return numQ(6, `AOP de produit gain-bande ${ft} MHz monté en non-inverseur de gain ${g}. Bande passante ?`, bw, "Hz", [ft * 1e6 * g, ft * 1e6], `f ≈ GBW / G = ${ft} MHz / ${g} = ${si(bw, "Hz")}.`);
      },
      (r) => {
        const sr = pick(r, [0.3, 0.5, 13, 20]), v = pick(r, [5, 10, 12]);
        const fmax = (sr * 1e6) / (2 * Math.PI * v);
        return numQ(6, `Vitesse de balayage ${num(sr)} V/µs. Fréquence maximale d'une sinusoïde de ${v} V crête sans déformation ?`, fmax, "Hz", [fmax * 2 * Math.PI, (sr * 1e6) / v], `f = SR / (2π Vcrête) = ${num(sr)}·10⁶ / (6,28 × ${v}) ≈ ${si(fmax, "Hz")}.`);
      },
      (r) => {
        const rl = pick(r, [16, 32, 64]), i = pick(r, [20, 25, 40]);
        return numQ(6, `Sortie d'AOP limitée à ${i} mA, casque de ${rl} Ω. Crête maximale ?`, (rl * i) / 1000, "V", [(rl * i) / 100, rl / i], `U = ${rl} × ${i} mA = ${num((rl * i) / 1000)} V.`);
      },
    ],
    7: [
      (r) => {
        const rr = pick(r, [4.7, 10, 22]), c = pick(r, [1, 2.2, 4.7, 10]);
        const f = 1 / (2 * Math.PI * rr * 1e3 * c * 1e-9);
        return numQ(7, `Filtre actif du premier ordre : R = ${num(rr)} kΩ, C = ${num(c)} nF. Fréquence de coupure ?`, f, "Hz", [1 / (rr * 1e3 * c * 1e-9), f * 2 * Math.PI], `f = 1 / (2π R C) ≈ ${si(f, "Hz")}.`);
      },
    ],
    8: [
      (r) => {
        const rr = pick(r, [47, 100, 220, 470]), c = pick(r, [0.47, 1, 2.2]);
        const t = rr * 1e3 * c * 1e-6;
        return numQ(8, `VU-mètre : condensateur de crête ${num(c)} µF, décharge ${rr} kΩ. Constante de temps ?`, t, "s", [t * 10, t / 10], `τ = R C = ${rr} kΩ × ${num(c)} µF = ${si(t, "s")}.`);
      },
    ],
    9: [
      (r) => {
        const rr = pick(r, [10, 22, 47, 100]), c = pick(r, [10, 22, 47, 100]), ve = pick(r, [0.5, 1, 2]);
        const slope = ve / (rr * 1e3 * c * 1e-9) / 1000;
        return numQ(9, `Intégrateur : R = ${rr} kΩ, C = ${c} nF, entrée constante de ${num(ve)} V. Pente de la sortie (valeur absolue, en V/ms) ?`, slope, "V/ms", [slope * 10, slope / 10], `Pente = Ve / RC = ${num(ve)} / (${rr} kΩ × ${c} nF) = ${num(slope)} V/ms.`);
      },
      (r) => {
        const rr = pick(r, [10, 22, 47]), c = pick(r, [10, 47, 100]);
        const f = 1 / (2 * rr * 1e3 * c * 1e-9 * Math.log(3));
        return numQ(9, `Oscillateur de test à relaxation, R1 = R2, R = ${rr} kΩ, C = ${c} nF. Fréquence ?`, f, "Hz", [1 / (rr * 1e3 * c * 1e-9), 1 / (2 * Math.PI * rr * 1e3 * c * 1e-9)], `T = 2 RC ln 3 ≈ 2,2 RC → f ≈ ${si(f, "Hz")}.`);
      },
    ],
    10: [
      (r) => {
        const vos = pick(r, [1, 2, 3, 5]), g = pick(r, [10, 50, 100, 200]);
        return numQ(10, `Vos = ${vos} mV, montage de gain non inverseur ${g}. Erreur continue en sortie ?`, (vos * g) / 1000, "V", [vos / 1000, (vos * g) / 1e5], `Erreur = G × Vos = ${g} × ${vos} mV = ${si((vos * g) / 1000, "V")}.`);
      },
    ],
  },
};

/** Le niveau 1 suit les sections 1.1 à 1.10 : les générateurs écrits par ancien chapitre y sont rangés. */
function bySection(gens: Record<number, Gen[]>): Record<number, Gen[]> {
  const out: Record<number, Gen[]> = {};
  for (const [old, list] of Object.entries(gens)) {
    const sec = SECTION_V44[OLD_TO_SECTION[Number(old)]];
    (out[sec] ??= []).push(...list.map((g): Gen => (r) => ({ ...g(r), chapitre: sec })));
  }
  return out;
}

export const GENERATED: Record<number, Record<number, Gen[]>> = { 1: bySection(RAW[1]), 2: RAW[2], 3: RAW[3], 4: RAW[4] };
