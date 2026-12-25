// Saves my pull requests to data/prs.json. Keeps the old file if GitHub gives a bad answer.
import { readFileSync, writeFileSync } from "node:fs";
import { SEARCH_URL, fromSearch } from "../src/log.js";

const file = new URL("../data/prs.json", import.meta.url);
const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build" };
if (process.env.GH_TOKEN) headers.Authorization = "Bearer " + process.env.GH_TOKEN;

try {
  const items = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`${SEARCH_URL}&page=${page}`, { headers });
    const body = await res.json();
    if (!res.ok || body.incomplete_results) throw new Error(`${res.status} ${body.message || "incomplete answer"}`);
    items.push(...body.items);
    if (!body.items.length || items.length >= body.total_count) break;
  }
  if (!items.length) throw new Error("no pull requests returned");
  const text = JSON.stringify(fromSearch(items), null, 2) + "\n";
  writeFileSync(file, text);
  console.log(`${items.length} pull requests saved`);
} catch (err) {
  console.warn(`Keeping the saved list: ${err.message}`);
  readFileSync(file);
}
