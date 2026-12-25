import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sortOut, ticket, tally, headline, fromSearch, SEARCH_URL } from "../src/log.js";
import { createShop } from "../src/checkout.js";

const notes = JSON.parse(readFileSync(new URL("../data/notes.json", import.meta.url)));
const pr = (over = {}) => ({ repo: "a/b", number: 1, title: "Fix it", state: "merged", created: "2026-12-01T00:00:00Z", merged: "2026-12-02T00:00:00Z", ...over });

test("a project I haven't written about still shows, with its GitHub title", () => {
  const html = ticket(sortOut([pr({ repo: "new/thing", title: "Handle `None` input" })], notes).merged[0]);
  assert.match(html, /thing/);
  assert.match(html, /Handle None input/);
  assert.match(html, /github\.com\/new\/thing\/pull\/1/);
});

test("titles can't add HTML to the page", () => {
  const html = ticket(sortOut([pr({ title: "<img src=x onerror=alert(1)>" })], notes).merged[0]);
  assert.ok(!html.includes("<img"));
});

test("the repeated stdlib changes share one ticket but each one counts", () => {
  const title = "refactor: use `constants/float64/nan` in `stats/x`";
  const log = sortOut([1, 2, 3].map(number => pr({ repo: "stdlib-js/stdlib", number, title })), notes);
  assert.equal(log.merged.length, 1);
  assert.equal(log.mergedCount, 3);
});

test("closed pull requests are left out, newest merge comes first", () => {
  const log = sortOut([pr(), pr({ number: 2, merged: "2026-12-09T00:00:00Z" }), pr({ number: 3, state: "closed", merged: null }), pr({ number: 4, state: "open", merged: null })], notes);
  assert.deepEqual(log.merged.flat().map(p => p.number), [2, 1]);
  assert.equal(log.openCount, 1);
});

test("search answers are turned into the saved format", () => {
  const [p] = fromSearch([{ repository_url: "https://api.github.com/repos/a/b", number: 7, title: "t", state: "closed", created_at: "c", pull_request: { merged_at: "m" } }]);
  assert.deepEqual(p, { repo: "a/b", number: 7, title: "t", state: "merged", created: "c", merged: "m" });
  assert.match(decodeURIComponent(SEARCH_URL), /-user:PallavRastogi/);
});

test("tally has one stroke per merge", () => {
  for (const n of [1, 4, 5, 10, 13]) assert.equal((tally(n).match(/M/g) || []).length, n);
  assert.equal(headline({ mergedCount: 1, projectCount: 1 }), "1 fix merged into 1 project so far.");
});

const finish = (shop, o) => { while (shop.advance(o)); };

test("clicking twice gives the same order", () => {
  const shop = createShop(), a = shop.place();
  assert.equal(shop.repeat(), a);
  assert.equal(shop.orders.length, 1);
  assert.equal(shop.requests, 2);
});

test("orders wait in the outbox while the broker is down, then finish", () => {
  const shop = createShop();
  shop.plugged = false;
  const o = shop.place();
  finish(shop, o);
  assert.equal(o.at, "outbox");
  shop.plugged = true;
  finish(shop, o);
  assert.equal(o.result, "confirmed");
});

test("only the next card is declined", () => {
  const shop = createShop();
  shop.declineNext = true;
  const a = shop.place(), b = shop.place();
  finish(shop, a); finish(shop, b);
  assert.deepEqual([a.result, b.result], ["cancelled", "confirmed"]);
});
