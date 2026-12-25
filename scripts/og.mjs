// Writes dist/og.html, the page that static/og.png is a screenshot of (1200 x 630).
import { readFileSync, writeFileSync } from "node:fs";
import { firstName, lastName } from "../src/letters.js";
const root = new URL("../", import.meta.url);
writeFileSync(new URL("dist/og.html", root), readFileSync(new URL("src/og.html", root), "utf8").replace("{{first}}", firstName).replace("{{last}}", lastName));
