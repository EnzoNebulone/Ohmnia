import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [url, out, ...waits] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => { try { localStorage.setItem("ohmnia-test-mode", "1"); } catch {} });
const p = await ctx.newPage();
p.on("pageerror", (e) => console.log("ERR", String(e).slice(0, 300)));
p.on("console", (m) => { if (m.type() === "error") console.log("console:", m.text().slice(0, 200)); });
await p.goto("http://localhost:3000" + url);
let i = 0;
for (const w of waits) { await p.waitForTimeout(+w); await p.screenshot({ path: `${out}-${i++}.png` }); }
await b.close();
