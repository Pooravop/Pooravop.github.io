// Puts the site together in dist/. No packages needed: node scripts/build.mjs
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { sortOut, ticket, benchRow, tally, headline, day } from "../src/log.js";
import { firstName, lastName } from "../src/letters.js";
import { jsonLd, jsonResume, llmsText, resumePage } from "../src/documents.js";

const root = new URL("../", import.meta.url);
const read = p => readFileSync(new URL(p, root), "utf8");
const write = (p, text) => writeFileSync(new URL("dist/" + p, root), text);

const prs = JSON.parse(read("data/prs.json"));
const notes = JSON.parse(read("data/notes.json"));
const log = sortOut(prs, notes);
const today = new Date().toISOString();

const parts = {
  jsonld: JSON.stringify(jsonLd()).replace(/</g, "\\u003c"),
  sprite: read("src/sprite.svg").trim(),
  first: firstName,
  last: lastName,
  headline: headline(log),
  tally: tally(log.mergedCount),
  tickets: log.merged.map(ticket).join("\n"),
  bench: log.open.map(benchRow).join("\n"),
  fresh: `As of ${day(today)}.`
};

// Empty dist/ rather than delete it, so a local server can keep running in it.
mkdirSync(new URL("dist/", root), { recursive: true });
for (const f of readdirSync(new URL("dist/", root))) rmSync(new URL("dist/" + f, root), { recursive: true });
cpSync(new URL("static/", root), new URL("dist/", root), { recursive: true });
for (const f of ["main.js", "log.js", "checkout.js", "style.css"]) write(f, read("src/" + f));

write("index.html", read("src/index.html").replace(/\{\{(\w+)\}\}/g, (_, key) => {
  if (!(key in parts)) throw new Error(`Nothing to put in {{${key}}}`);
  return parts[key];
}));
write("resume.html", resumePage(log));
write("resume.json", JSON.stringify(jsonResume(log), null, 2));
write("llms.txt", llmsText(log, today));
write("prs.json", JSON.stringify(prs, null, 2));
write("notes.json", JSON.stringify(notes));
write("robots.txt", "User-agent: *\nAllow: /\n\nSitemap: https://pooravop.github.io/sitemap.xml\n");
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["", "resume.html", "llms.txt"].map(p => `<url><loc>https://pooravop.github.io/${p}</loc><lastmod>${today.slice(0, 10)}</lastmod></url>`).join("\n")}
</urlset>
`);
console.log(`Built with ${log.mergedCount} merged and ${log.openCount} open pull requests`);
