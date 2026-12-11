import { readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
const route = process.argv[2];
const html = await (await fetch("http://localhost:3000" + route)).text();
const js = [...new Set([...html.matchAll(/\/_next\/static\/chunks\/([\w\-.~]+\.js)/g)].map((m) => m[1]))];
let tot = 0;
for (const f of js) {
  const s = readFileSync(".next/static/chunks/" + f); const gz = gzipSync(s).length; tot += gz;
  const t = s.toString();
  const tags = [];
  if (/WebGLRenderer/.test(t)) tags.push("three");
  if (/supabase/.test(t)) tags.push("supabase");
  if (/react-dom/.test(t)) tags.push("react-dom");
  const src = [...new Set([...t.matchAll(/\[project\]\/(src\/[\w\-\/.\[\]]+)/g)].map((m) => m[1]))];
  console.log(String(Math.round(gz / 1024)).padStart(5), "ko", f, tags.join(","), src.length, src.slice(0, 6).join(" "));
}
console.log(route, "JS initial:", Math.round(tot / 1024), "ko gzip,", js.length, "fichiers");
