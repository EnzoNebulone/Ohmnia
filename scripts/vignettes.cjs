// Les vignettes des cartes Établi 3D et Missions, rendues d'avance. Lancer `npm run dev`, puis
// `node scripts/vignettes.cjs` (tout), `node scripts/vignettes.cjs etabli [id]` `node scripts/vignettes.cjs missions` ou `node scripts/vignettes.cjs boss [1-3]`.
//   public/etabli/vignettes/<id>.jpg       le montage réussi, vu dans l'établi 3D (montré après la réussite)
//   public/etabli/vignettes/flou/<id>.jpg  la même, floutée dans l'image (montrée avant)
//   public/missions/flou/<id>.jpg          la correction de la mission, floutée dans l'image (montrée avant)
//   public/boss/vignettes/<niveau>-<section>.jpg  schéma et établi du boss séparés par un éclair (et flou/ avant la victoire)
// À relancer quand un montage, une mission ou leur corrigé change.
const { chromium } = require("playwright");
const { mkdirSync, writeFileSync } = require("node:fs");
const path = require("node:path");

const base = process.env.BASE ?? "http://localhost:3000";
const [what, only] = process.argv.slice(2);

async function run(browser, route, dir) {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
  page.on("pageerror", (e) => console.error("page:", e.message));
  await page.goto(`${base}${route}`);
  await page.waitForFunction(() => window.__shotsDone === true, null, { timeout: 600000 });
  const shots = await page.evaluate(() => window.__shots);
  for (const [id, url] of Object.entries(shots)) {
    const file = path.join(__dirname, "..", dir, `${id}.jpg`);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
  }
  console.log(`${route} : ${Object.keys(shots).length} images`);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  if (!what || what === "etabli") await run(browser, `/capture-etabli${what === "etabli" && only ? `?id=${only}` : ""}`, "public/etabli/vignettes");
  if (!what || what === "missions") await run(browser, "/capture-missions", "public/missions/flou");
  if (!what || what === "boss") await run(browser, `/capture-boss${what === "boss" && only ? `?id=${only}` : ""}`, "public/boss/vignettes");
  await browser.close();
})();
