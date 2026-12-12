/**
 * Le mur des trophées, accroché au décor du fond : un cadre par niveau (certificat obtenu, ou « ? » à gagner),
 * puis tous les badges, à la couleur de leur rareté quand ils sont gagnés et en gris sinon, et les étoiles gagnées sur le total.
 */
import * as THREE from "three";
import { RARETES_BADGE, grilleMur, type RareteBadge } from "@/lib/rarete";

export interface Trophees {
  /** Un cadre par niveau ; sans date, le certificat reste à gagner. */
  certs: { n: number; nom: string; date?: string }[];
  badges: { nom: string; ok: boolean; rarete?: RareteBadge }[];
  /** Étoiles gagnées en tout. */
  etoiles: number;
  /** Toutes les étoiles à gagner sur la plateforme. */
  etoilesMax?: number;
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
  const nb = (n: number) => n.toLocaleString("fr-FR");
  const stars = `★ ${nb(t.etoiles)}${t.etoilesMax ? ` / ${nb(t.etoilesMax)}` : ""} étoiles`;
  c.fillText(stars, W - 40, 34);
  // Le nom, sur la même ligne, à gauche des étoiles (la rangée des certificats occupe toute la largeur dessous).
  const sw = c.measureText(stars).width;
  if (t.nom) { c.fillStyle = "#e8e8ea"; c.font = font(40, 600); const nm = `Le mur de ${t.nom}  ·`; c.fillText(nm, W - 40 - sw - 16, 48); }
  c.textAlign = "left";

  // Certificats : un cadre par niveau, garni s'il est obtenu, vide avec un « ? » sinon.
  const gotCerts = t.certs.filter((x) => x.date).length;
  c.fillStyle = "#ffc700"; c.font = font(54); c.textBaseline = "top";
  c.fillText(`MES CERTIFICATS · ${gotCerts}/${t.certs.length}`, 40, 40);
  const n = Math.max(1, t.certs.length), gap = 12, y0 = 116, ch = 232;
  const cw = Math.min(360, (W - 80 - (n - 1) * gap) / n);
  t.certs.forEach((cert, i) => {
    const x = 40 + i * (cw + gap), mx = x + cw / 2;
    c.textAlign = "center"; c.textBaseline = "top";
    if (!cert.date) {
      c.fillStyle = "#1f1f22"; c.fillRect(x, y0, cw, ch);
      c.strokeStyle = "#3a3a40"; c.lineWidth = 4; c.setLineDash([12, 8]); c.strokeRect(x + 10, y0 + 10, cw - 20, ch - 20); c.setLineDash([]);
      c.fillStyle = "#2a2a2e"; c.beginPath(); c.arc(mx, y0 + 92, 40, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#3a3a40"; c.lineWidth = 5; c.stroke();
      c.fillStyle = "#4a4a50"; c.font = font(52); c.textBaseline = "middle"; c.fillText("?", mx, y0 + 94);
      c.fillStyle = "#55555a"; c.font = font(30); c.textBaseline = "top"; c.fillText(`Niveau ${cert.n}`, mx, y0 + 156);
      c.textAlign = "left";
      return;
    }
    c.fillStyle = "#5a4632"; c.fillRect(x, y0, cw, ch); // cadre bois
    c.fillStyle = "#f4efe2"; c.fillRect(x + 10, y0 + 10, cw - 20, ch - 20);
    c.strokeStyle = "#c9a227"; c.lineWidth = 3; c.strokeRect(x + 18, y0 + 18, cw - 36, ch - 36);
    c.fillStyle = "#8a6d12"; c.font = font(17);
    c.fillText("CERTIFICAT", mx, y0 + 28);
    c.fillStyle = "#1a1a1c"; c.font = font(34);
    c.fillText(`Niveau ${cert.n}`, mx, y0 + 50);
    c.font = font(19, 600);
    wrap(c, cert.nom, cw - 40).slice(0, 3).forEach((l, k) => c.fillText(l, mx, y0 + 92 + k * 21));
    c.fillStyle = "#6a5a3a"; c.font = font(17, 600);
    c.fillText(fmtDate(cert.date), mx, y0 + 162);
    // Sceau.
    c.fillStyle = "#ffc700"; c.beginPath(); c.arc(mx, y0 + ch - 34, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#0f0f10"; c.font = font(20); c.textBaseline = "middle"; c.fillText("Ω", mx, y0 + ch - 33);
    c.textAlign = "left"; c.textBaseline = "top";
  });

  // Badges : tous, gagnés à la couleur de leur rareté, à gagner en gris. La grille se calcule sur la place qui reste :
  // on peut ajouter des badges sans qu'ils sortent du panneau (les médaillons rapetissent, puis les noms tombent).
  const got = t.badges.filter((b) => b.ok).length;
  const by = y0 + ch + 44;
  c.fillStyle = "#ffc700"; c.font = font(54); c.textBaseline = "top";
  c.fillText(`MES BADGES · ${got}/${t.badges.length}`, 40, by);
  // La légende des raretés, à droite du titre.
  let lx = W - 40;
  c.font = font(30, 600); c.textBaseline = "middle";
  for (const k of ["legendaire", "epique", "rare", "commun"] as RareteBadge[]) {
    const ra = RARETES_BADGE[k], nb = t.badges.filter((b) => b.ok && (b.rarete ?? "epique") === k).length;
    const txt = `${ra.nom} · ${nb}`;
    c.textAlign = "right"; c.fillStyle = "#c8c8cc"; c.fillText(txt, lx, by + 30);
    lx -= c.measureText(txt).width + 26;
    c.fillStyle = ra.color; c.beginPath(); c.arc(lx + 8, by + 28, 12, 0, Math.PI * 2); c.fill();
    lx -= 40;
  }
  c.textAlign = "left"; c.textBaseline = "top";
  const top = by + 84, g0 = grilleMur(t.badges.length, W - 80, H - top - 22);
  const { cols, cell, pas, noms } = g0, r = cell * (noms ? 0.3 : 0.36);
  t.badges.forEach((b, i) => {
    const ra = RARETES_BADGE[b.rarete ?? "epique"];
    const cx = 40 + (i % cols) * cell + cell / 2;
    const cy = top + Math.floor(i / cols) * pas + (noms ? r + 4 : pas / 2);
    if (b.ok && b.rarete === "legendaire") { const h = c.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 1.45); h.addColorStop(0, ra.color + "aa"); h.addColorStop(1, ra.color + "00"); c.fillStyle = h; c.fillRect(cx - r * 1.5, cy - r * 1.5, r * 3, r * 3); }
    c.fillStyle = b.ok ? ra.color : "#2a2a2e";
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = b.ok ? ra.dark : "#3a3a40"; c.lineWidth = Math.max(2, r * 0.16); c.stroke();
    c.fillStyle = b.ok ? ra.ink : "#4a4a50"; c.font = font(r * 1.1); c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(b.ok ? "ϟ" : "?", cx, cy + 2);
    if (noms) {
      c.fillStyle = b.ok ? "#e8e8ea" : "#55555a"; c.font = font(17, 600); c.textBaseline = "top";
      wrap(c, b.nom, cell - 8).slice(0, 2).forEach((l, k) => c.fillText(l, cx, cy + r + 6 + k * 18));
    }
    c.textAlign = "left";
  });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16; // plafonné par la carte graphique
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.PlaneGeometry(TROPHEES_W, TROPHEES_H), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  const back = new THREE.Mesh(new THREE.BoxGeometry(TROPHEES_W + 3, TROPHEES_H + 3, 1.2), new THREE.MeshStandardMaterial({ color: 0x0f0f10, roughness: 0.6 }));
  back.position.z = -0.7;
  board.position.z = 0.01;
  g.add(back, board);
  g.name = "trophees";
  return g;
}
