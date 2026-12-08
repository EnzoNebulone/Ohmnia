/**
 * Le mur des trophées, accroché au décor du fond : les certificats obtenus (niveau 1, 2… N),
 * puis tous les badges, en or quand ils sont gagnés et en gris sinon.
 */
import * as THREE from "three";

export interface Trophees {
  certs: { n: number; nom: string; date: string }[];
  badges: { nom: string; ok: boolean }[];
  /** Étoiles gagnées en tout. */
  etoiles: number;
  /** Le nom affiché en haut du panneau (« Michel », « Lucas »…). */
  nom?: string;
}

/** Largeur et hauteur du panneau, en unités de la scène. */
export const TROPHEES_W = 150;
export const TROPHEES_H = 64;

const fmtDate = (d: string) => d.split("-").reverse().join("/");

function wrap(c: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    const t = line ? `${line} ${w}` : w;
    if (c.measureText(t).width > max && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

export function buildTrophees(t: Trophees): THREE.Group {
  const W = 2400, H = Math.round((W * TROPHEES_H) / TROPHEES_W);
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!;
  const font = (px: number, w = 700) => `${w} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`;

  // Le panneau : liège sombre, liseré jaune et noir.
  c.fillStyle = "#151517"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#ffc700"; c.fillRect(0, 0, W, 14);
  for (let x = -40; x < W; x += 56) { c.fillStyle = "#0f0f10"; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 28, 0); c.lineTo(x + 14, 14); c.lineTo(x - 14, 14); c.fill(); }

  // En haut à droite : le nom et le total d'étoiles.
  c.textBaseline = "top"; c.textAlign = "right";
  c.fillStyle = "#ffc700"; c.font = font(64);
  c.fillText(`★ ${t.etoiles.toLocaleString("fr-FR")} étoiles`, W - 40, 34);
  if (t.nom) { c.fillStyle = "#e8e8ea"; c.font = font(40, 600); c.fillText(`Le mur de ${t.nom}`, W - 40, 108); }
  c.textAlign = "left";

  // Certificats : un cadre par niveau certifié.
  c.fillStyle = "#ffc700"; c.font = font(54); c.textBaseline = "top";
  c.fillText(`MES CERTIFICATS · ${t.certs.length}`, 40, 40);
  const cw = 360, ch = 250, gap = 28, y0 = 112;
  if (!t.certs.length) {
    c.fillStyle = "#6a6a70"; c.font = font(40, 600);
    c.fillText("Aucun pour l'instant : la certification du niveau 1 t'attend.", 40, y0 + 90);
  }
  t.certs.slice(0, 6).forEach((cert, i) => {
    const x = 40 + i * (cw + gap);
    c.fillStyle = "#5a4632"; c.fillRect(x, y0, cw, ch); // cadre bois
    c.fillStyle = "#f4efe2"; c.fillRect(x + 16, y0 + 16, cw - 32, ch - 32);
    c.strokeStyle = "#c9a227"; c.lineWidth = 4; c.strokeRect(x + 28, y0 + 28, cw - 56, ch - 56);
    c.textAlign = "center"; c.fillStyle = "#8a6d12"; c.font = font(26);
    c.fillText("CERTIFICAT OHMNIA", x + cw / 2, y0 + 44);
    c.fillStyle = "#1a1a1c"; c.font = font(46);
    c.fillText(`Niveau ${cert.n}`, x + cw / 2, y0 + 78);
    c.font = font(28, 600);
    wrap(c, cert.nom, cw - 80).slice(0, 2).forEach((l, k) => c.fillText(l, x + cw / 2, y0 + 132 + k * 30));
    c.fillStyle = "#6a5a3a"; c.font = font(22, 600);
    c.fillText(fmtDate(cert.date), x + cw / 2, y0 + 198);
    // Sceau.
    c.fillStyle = "#ffc700"; c.beginPath(); c.arc(x + cw - 52, y0 + ch - 52, 24, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#0f0f10"; c.font = font(28); c.fillText("Ω", x + cw - 52, y0 + ch - 66);
    c.textAlign = "left";
  });

  // Badges : tous, gagnés en or, à gagner en gris.
  const got = t.badges.filter((b) => b.ok).length;
  const by = y0 + ch + 44;
  c.fillStyle = "#ffc700"; c.font = font(54); c.textBaseline = "top";
  c.fillText(`MES BADGES · ${got}/${t.badges.length}`, 40, by);
  const cols = 22, cell = (W - 80) / cols, r = cell * 0.3;
  t.badges.forEach((b, i) => {
    const cx = 40 + (i % cols) * cell + cell / 2;
    const cy = by + 90 + Math.floor(i / cols) * (cell * 0.95) + r;
    c.fillStyle = b.ok ? "#ffc700" : "#2a2a2e";
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = b.ok ? "#8a6d12" : "#3a3a40"; c.lineWidth = 5; c.stroke();
    c.fillStyle = b.ok ? "#0f0f10" : "#4a4a50"; c.font = font(r * 1.1); c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(b.ok ? "ϟ" : "?", cx, cy + 2);
    c.fillStyle = b.ok ? "#e8e8ea" : "#55555a"; c.font = font(17, 600); c.textBaseline = "top";
    wrap(c, b.nom, cell - 8).slice(0, 2).forEach((l, k) => c.fillText(l, cx, cy + r + 6 + k * 18));
    c.textAlign = "left";
  });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.PlaneGeometry(TROPHEES_W, TROPHEES_H), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  const back = new THREE.Mesh(new THREE.BoxGeometry(TROPHEES_W + 3, TROPHEES_H + 3, 1.2), new THREE.MeshStandardMaterial({ color: 0x0f0f10, roughness: 0.6 }));
  back.position.z = -0.7;
  board.position.z = 0.01;
  g.add(back, board);
  g.name = "trophees";
  return g;
}
