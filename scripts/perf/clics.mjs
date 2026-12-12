/**
 * Vérifie le retour visible des clics sur le build de production (npm run build && npm start).
 *   node scripts/perf/clics.mjs [url de base] [chemins séparés par des virgules]
 * 1. Liens : chaque lien interne d'une page est cliqué ; on relève si la barre jaune est partie à l'image suivante,
 *    le temps avant l'arrivée de la page, et si la barre s'est bien arrêtée.
 * 2. Boutons : chaque bouton visible est cliqué ; on relève la durée de l'interaction (clic → image suivante) et si
 *    quelque chose a changé à l'écran. Un bouton lent ou sans effet ressort dans le bilan.
 */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

const base = process.argv[2] ?? "http://localhost:3000";
const only = process.argv[3]?.split(",");
const PAGES = ["/", "/fil-rouge", "/cours", "/missions", "/defis", "/etabli", "/boss", "/niveau/1", "/niveau/1/cours", "/niveau/1/missions",
  "/niveau/1/defi", "/niveau/1/boss", "/niveau/1/etabli", "/versus", "/boutique", "/personnage", "/profil", "/reglages", "/collection", "/carnet", "/revision"]
  .filter((u) => !only || only.includes(u));
const MAX = Number(process.env.MAX ?? 14);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => { try { localStorage.setItem("ohmnia-test-mode", "1"); } catch {} });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
const ouvrir = async (u) => { await page.goto(base + u, { waitUntil: "load" }); await page.waitForTimeout(1200); };
const bilan = { liens: [], boutons: [] };

const fin = Date.now() + Number(process.env.DUREE ?? 500) * 1000;
for (const u of PAGES) {
  if (Date.now() > fin) { console.error(`arrêt avant ${u} (durée dépassée)`); break; }
  await ouvrir(u);
  // ---- liens ----
  const hrefs = await page.evaluate(() => [...new Set([...document.querySelectorAll("a[href]")]
    .filter((a) => a.offsetParent && a.origin === location.origin && (a.pathname !== location.pathname || a.search !== location.search) && !a.target)
    .map((a) => a.getAttribute("href")))]);
  for (const h of hrefs.slice(0, MAX)) {
    if (page.url() !== base + u) await ouvrir(u);
    const r = await page.evaluate((h) => new Promise((ok) => {
      const a = [...document.querySelectorAll("a[href]")].find((x) => x.getAttribute("href") === h && x.offsetParent);
      if (!a) return ok(null);
      a.scrollIntoView({ block: "center" });
      const t0 = performance.now(), avant = location.pathname + location.search;
      a.click();
      const sync = document.documentElement.hasAttribute("data-nav") && !!document.querySelector(".nav-barre.on");
      const marque = a.hasAttribute("data-en-cours");
      requestAnimationFrame(() => {
        const image = performance.now() - t0;
        const guet = () => {
          if (location.pathname + location.search !== avant && !document.documentElement.hasAttribute("data-nav")) ok({ sync, marque, image, arrivee: performance.now() - t0 });
          else if (performance.now() - t0 > 15000) ok({ sync, marque, image, arrivee: null });
          else setTimeout(guet, 16);
        };
        guet();
      });
    }), h).catch(() => "contexte perdu");
    bilan.liens.push({ page: u, vers: h, ...(typeof r === "object" ? r : { note: r }) });
  }
  // ---- boutons ----
  await ouvrir(u);
  const n = await page.evaluate(() => [...document.querySelectorAll("button,[role=button],[role=tab],summary")].filter((b) => b.offsetParent && !b.disabled && !b.classList.contains("danger")).length);
  for (let i = 0; i < Math.min(n, MAX); i++) {
    if (page.url() !== base + u) await ouvrir(u);
    const r = await page.evaluate((i) => new Promise((ok) => {
      const b = [...document.querySelectorAll("button,[role=button],[role=tab],summary")].filter((b) => b.offsetParent && !b.disabled && !b.classList.contains("danger"))[i];
      if (!b) return ok(null);
      const nom = (b.getAttribute("aria-label") || b.textContent || b.className?.baseVal || b.className || "").trim().slice(0, 40);
      let mut = 0;
      const mo = new MutationObserver((l) => { mut += l.length; });
      mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
      const t0 = performance.now();
      b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
      const synchro = performance.now() - t0;
      requestAnimationFrame(() => setTimeout(() => {
        const image = performance.now() - t0;
        setTimeout(() => { mo.disconnect(); ok({ nom, synchro, image, mut, nav: document.documentElement.hasAttribute("data-nav") }); }, 400);
      }, 0));
    }), i).catch(() => null);
    if (r) bilan.boutons.push({ page: u, ...r });
  }
  console.error(`${u} : ${hrefs.length} liens, ${n} boutons`);
}
await browser.close();

const f = (x) => (x == null ? "jamais" : `${Math.round(x)} ms`);
console.log("# Liens\n");
const lents = bilan.liens.filter((l) => l.note || !l.sync || l.arrivee == null || l.arrivee > 1000);
console.log(`${bilan.liens.length} liens cliqués, ${bilan.liens.filter((l) => l.sync).length} avec barre dès le clic, ${bilan.liens.filter((l) => l.marque).length} marqués.`);
const arr = bilan.liens.map((l) => l.arrivee).filter((x) => x != null).sort((a, b) => a - b);
console.log(`Arrivée : médiane ${f(arr[arr.length >> 1])}, pire ${f(arr.at(-1))}.`);
for (const l of lents) console.log(`- ${l.page} → ${l.vers} : barre ${l.sync ? "oui" : "NON"}, arrivée ${f(l.arrivee)} ${l.note ?? ""}`);
console.log("\n# Boutons\n");
console.log(`${bilan.boutons.length} boutons cliqués.`);
for (const b of bilan.boutons.filter((b) => b.mut === 0 || b.image > 200)) console.log(`- ${b.page} « ${b.nom} » : ${b.mut === 0 ? "AUCUN changement visible" : ""} ${b.image > 200 ? `image après ${f(b.image)} (dont ${f(b.synchro)} bloqués)` : ""}`);
if (errors.length) console.log("\n# Erreurs\n" + [...new Set(errors)].join("\n"));
