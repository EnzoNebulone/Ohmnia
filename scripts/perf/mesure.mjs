/**
 * Mesure le chargement de chaque page sur le build de production (npm run build && npm start).
 *   node scripts/perf/mesure.mjs [sortie.json] [url de base]
 * Chaque page est ouverte à froid (cache vide), en mode test (tout débloqué), puis une seconde fois à chaud.
 * Relevés : octets et requêtes, premier affichage (FCP), temps avant le calme (plus de réseau ni de longue tâche),
 * temps de blocage du fil principal (somme des longues tâches au-delà de 50 ms) et plus longue tâche.
 */
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

const out = process.argv[2] ?? "perf.json";
const base = process.argv[3] ?? "http://localhost:3000";
const only = process.argv[4]?.split(",");
const PAGES = [
  ["Accueil", "/"], ["Fil rouge", "/fil-rouge"], ["Cours", "/cours"], ["Missions", "/missions"], ["Défis", "/defis"],
  ["Établi 3D (liste)", "/etabli"], ["Boss", "/boss"], ["Niveau 1", "/niveau/1"], ["Niveau 1 · cours", "/niveau/1/cours"],
  ["Niveau 1 · missions", "/niveau/1/missions"], ["Niveau 1 · défis", "/niveau/1/defi"], ["Niveau 1 · boss", "/niveau/1/boss"],
  ["Établi 3D (montage)", "/niveau/1/etabli?m=__M__"], ["Versus", "/versus"], ["Boutique", "/boutique"],
  ["Personnage", "/personnage"], ["Profil", "/profil"], ["Collection", "/collection"], ["Carnet", "/carnet"], ["Révision", "/revision"],
].filter(([n, u]) => !only || only.some((o) => u.startsWith(o) && (o !== "/" || u === "/")));

const INIT = () => {
  try { localStorage.setItem("ohmnia-test-mode", "1"); } catch {}
  window.__lt = [];
  // Compteurs WebGL : programmes de shaders liés, première image dessinée dans un canevas visible, appels de dessin.
  const g = (window.__gl = { progs: 0, lastProg: 0, first: 0, draws: 0, tex: 0, raf: 0 });
  const P = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype;
  if (P) {
    const wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { f(this, a); return o.apply(this, a); }; };
    wrap("linkProgram", () => { g.progs++; g.lastProg = performance.now(); });
    const draw = (gl) => { g.draws++; if (!g.first && gl.canvas && gl.canvas.isConnected && gl.canvas.width > 300) g.first = performance.now(); };
    for (const n of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements"]) wrap(n, draw);
    for (const n of ["texImage2D", "texStorage2D"]) wrap(n, () => { g.tex++; });
  }
  const raf = window.requestAnimationFrame;
  window.requestAnimationFrame = (f) => raf.call(window, (t) => { g.raf++; f(t); });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: "longtask", buffered: true }); } catch {}
};

async function visit(ctx, url) {
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  let bytes = 0, js = 0, reqs = 0, last = Date.now(), inflight = 0;
  const types = new Map();
  cdp.on("Network.requestWillBeSent", (e) => { inflight++; last = Date.now(); types.set(e.requestId, e.type); });
  cdp.on("Network.loadingFinished", (e) => { inflight--; last = Date.now(); reqs++; bytes += e.encodedDataLength; if (types.get(e.requestId) === "Script") js += e.encodedDataLength; });
  cdp.on("Network.loadingFailed", () => { inflight--; last = Date.now(); });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  const t0 = Date.now();
  await page.goto(base + url, { waitUntil: "load", timeout: 120000 });
  // Le calme : 1,5 s sans réseau ni longue tâche (au plus 60 s).
  let quiet = 0;
  for (;;) {
    await page.waitForTimeout(250);
    const is3d = await page.evaluate(() => window.__gl.progs > 0);
    // En 3D (rendu logiciel ici), chaque image est une longue tâche : le calme se juge aux shaders et au réseau.
    const lt = await page.evaluate((is3d) => { if (is3d) return window.__gl.lastProg; const l = window.__lt; const e = l[l.length - 1]; return e ? e[0] + e[1] : 0; }, is3d);
    const now = await page.evaluate(() => performance.now());
    const lastNet = last - t0;
    quiet = Math.max(lt, lastNet);
    if ((inflight <= 0 && now - lt > 1500 && Date.now() - last > 1500) || Date.now() - t0 > 60000) break;
  }
  const m = await page.evaluate(() => {
    const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
    const l = window.__lt;
    const g = window.__gl;
    return { fcp, tbt: l.reduce((s, e) => s + Math.max(0, e[1] - 50), 0), longest: Math.max(0, ...l.map((e) => e[1])), n: l.length, canvas: document.querySelectorAll("canvas").length, gl: g, lt: l, imgs: [document.querySelectorAll(".portrait").length, document.querySelectorAll(".portrait img").length] };
  });
  // Pages 3D : le blocage est compté jusqu'au calme (après, ce sont les images du rendu logiciel).
  const until = m.gl.progs ? quiet : Infinity;
  const ltU = m.lt.filter((e) => e[0] < until);
  m.tbt = ltU.reduce((s, e) => s + Math.max(0, e[1] - 50), 0); m.longest = Math.max(0, ...ltU.map((e) => e[1]));
  await page.close();
  return { ko: Math.round(bytes / 1024), jsKo: Math.round(js / 1024), reqs, fcp: Math.round(m.fcp), calme: Math.round(quiet), tbt: Math.round(m.tbt), longest: Math.round(m.longest), taches: m.n, canvas: m.canvas, shaders: m.gl.progs, image3d: Math.round(m.gl.first), portraits: m.imgs, errors };
}

const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
const res = [];
for (const [name, url0] of PAGES) {
  let url = url0;
  if (url.includes("__M__")) url = url.replace("__M__", process.env.MONTAGE ?? "led");
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(INIT);
  const froid = await visit(ctx, url);
  const chaud = await visit(ctx, url);
  await ctx.close();
  res.push({ name, url, froid, chaud });
  console.log(name.padEnd(22), `froid: ${froid.ko} ko (JS ${froid.jsKo}) ${froid.reqs} req · FCP ${froid.fcp} · calme ${froid.calme} · bloqué ${froid.tbt} (max ${froid.longest})`, `| chaud: calme ${chaud.calme} · bloqué ${chaud.tbt} (max ${chaud.longest})`, froid.shaders ? `| 3D: ${froid.shaders} shaders, 1re image ${froid.image3d}, portraits ${froid.portraits}` : "", froid.errors.length ? froid.errors : "");
}
await browser.close();
writeFileSync(out, JSON.stringify(res, null, 1));
