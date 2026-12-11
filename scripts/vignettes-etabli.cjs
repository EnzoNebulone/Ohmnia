// Rend chaque montage réussi de l'établi dans la scène 3D et l'enregistre en vignette :
// public/etabli/vignettes/<id>.jpg. Lancer `npm run dev` puis `node scripts/vignettes-etabli.cjs [id]`.
const { chromium } = require("playwright");
const { mkdirSync, writeFileSync } = require("node:fs");
const path = require("node:path");

const base = process.env.BASE ?? "http://localhost:3000";
const only = process.argv[2];
const out = path.join(__dirname, "../public/etabli/vignettes");
mkdirSync(out, { recursive: true });
(async () => {
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
page.on("pageerror", (e) => console.error("page:", e.message));
await page.goto(`${base}/capture-etabli${only ? `?id=${only}` : ""}`);
await page.waitForFunction(() => window.__shotsDone === true, null, { timeout: 600000 });
const shots = await page.evaluate(() => window.__shots);
for (const [id, url] of Object.entries(shots)) writeFileSync(path.join(out, `${id}.jpg`), Buffer.from(url.split(",")[1], "base64"));
console.log(`${Object.keys(shots).length} vignettes`);
await browser.close();
})();
