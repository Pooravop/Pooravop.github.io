import { SEARCH_URL, fromSearch, sortOut, ticket, benchRow, tally, headline } from "./log.js";
import { createShop } from "./checkout.js";

const $ = s => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Drag the letters around ---------- */
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let top = 1;
  document.querySelectorAll(".cut").forEach(el => {
    let x = 0, y = 0, from = null;
    el.addEventListener("pointerdown", e => {
      from = { x: e.clientX - x, y: e.clientY - y };
      el.setPointerCapture(e.pointerId);
      el.style.animation = "none";
      el.style.position = "relative";
      el.style.zIndex = ++top;
      e.preventDefault();
    });
    el.addEventListener("pointermove", e => {
      if (!from) return;
      x = e.clientX - from.x;
      y = e.clientY - from.y;
      el.style.left = x + "px";
      el.style.top = y + "px";
    });
    const drop = () => { from = null; };
    el.addEventListener("pointerup", drop);
    el.addEventListener("pointercancel", drop);
  });
}

/* ---------- Stamps land when you reach them ---------- */
const stamper = !calm && "IntersectionObserver" in window
  ? new IntersectionObserver(seen => seen.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.remove("wait");
      stamper.unobserve(e.target);
    }), { threshold: 0.6 })
  : null;

function armStamps() {
  if (!stamper) return;
  document.querySelectorAll(".stamp").forEach(s => {
    if (s.getBoundingClientRect().top < innerHeight) return;
    s.classList.add("wait");
    stamper.observe(s);
  });
}
armStamps();

/* ---------- Keep the repair log fresh ----------
   The page ships with a saved list. Then it reads the same file my GitHub
   profile tracker writes, and last it asks GitHub directly. */
const TRACKER = "https://raw.githubusercontent.com/Pooravop/Pooravop/output/prs.json";
const KEEP = 5 * 60 * 1000;
let notes, shown = "", askedAt = 0;

const getJson = async url => {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(res.status);
  return res.json();
};

function show(prs) {
  if (!Array.isArray(prs) || !prs.length) throw new Error("empty list");
  const log = sortOut(prs, notes);
  const next = [log.merged.map(ticket).join(""), log.open.map(benchRow).join(""), headline(log)];
  if (next.join() === shown) return;
  const first = !shown;
  shown = next.join();
  // Don't redraw if the page already says the same thing.
  const same = first && $("#tickets").querySelectorAll(".ticket-no a").length === log.mergedCount
    && $("#bench").querySelectorAll(".ticket-no a").length === log.openCount;
  if (same) return;
  $("#tickets").innerHTML = next[0];
  $("#bench").innerHTML = next[1];
  $("#headline").textContent = next[2];
  $("#tally").innerHTML = tally(log.mergedCount);
  armStamps();
}

async function refresh() {
  if (Date.now() - askedAt < KEEP) return;
  askedAt = Date.now();
  notes ??= await getJson("notes.json");

  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem("prs")); } catch {}
  if (saved && Date.now() - saved.at < KEEP) {
    show(saved.prs);
    $("#fresh").textContent = "Checked with GitHub a moment ago.";
    return;
  }
  try {
    const answer = await getJson(SEARCH_URL);
    if (answer.incomplete_results) throw new Error("incomplete");
    const prs = fromSearch(answer.items);
    show(prs);
    $("#fresh").textContent = "Checked with GitHub just now.";
    try { sessionStorage.setItem("prs", JSON.stringify({ at: Date.now(), prs })); } catch {}
  } catch {
    // GitHub limits how often one address can ask, so fall back to my tracker's file.
    show(await getJson(TRACKER));
    $("#fresh").textContent = "Read from my GitHub tracker, which updates every six hours.";
  }
}
const tryRefresh = () => refresh().catch(() => {});
tryRefresh();
document.addEventListener("visibilitychange", () => { if (!document.hidden) tryRefresh(); });

/* ---------- Try to break my checkout ---------- */
const rig = $("#rig");
if (rig) {
  const shop = createShop();
  const slips = new Map();
  const wait = ms => new Promise(r => setTimeout(r, calm ? ms / 3 : ms));
  const say = text => { $("#readout").textContent = text; };

  function place(el, station, slot) {
    const box = rig.getBoundingClientRect();
    const at = rig.querySelector(`[data-at=${station}]`).getBoundingClientRect();
    const stacked = at.width > rig.clientWidth * 0.8;
    const x = stacked ? at.right - box.left - 70 - (slot % 2) * 64 : at.left - box.left + 12 + (slot % 2) * 66;
    const y = stacked ? at.top - box.top + 14 : at.bottom - box.top - 46 - Math.floor(slot / 2) * 40;
    el.style.transform = `translate(${x}px, ${y}px) rotate(${(slot % 3) * 3 - 3}deg)`;
  }

  function slip(label, extra = "") {
    const el = document.createElement("div");
    el.className = "slip " + extra;
    el.textContent = label;
    el.setAttribute("aria-hidden", "true");
    rig.append(el);
    return el;
  }

  // Each station has room for four slips; older ones tuck away.
  function layout() {
    for (const station of ["lock", "outbox", "broker", "work", "done"]) {
      const here = shop.orders.filter(o => o.at === station);
      const room = innerWidth > 760 ? 4 : 2;
      here.forEach((o, i) => {
        const el = slips.get(o.id);
        const slot = i - Math.max(0, here.length - room);
        el.style.opacity = slot < 0 ? 0 : 1;
        place(el, station, Math.max(0, slot));
        el.classList.toggle("good", o.result === "confirmed");
        el.classList.toggle("bad", o.result === "cancelled");
      });
    }
  }

  const orders = n => `${n} order${n === 1 ? "" : "s"}`;
  function sum() {
    const parts = [`${shop.requests} click${shop.requests === 1 ? "" : "s"}, ${orders(shop.orders.length)}`];
    if (shop.count("confirmed")) parts.push(`${shop.count("confirmed")} confirmed`);
    if (shop.count("cancelled")) parts.push(`${shop.count("cancelled")} cancelled`);
    return parts.join(", ") + ".";
  }

  async function run(order) {
    while (order.at !== "done") {
      await wait(750);
      if (!shop.advance(order)) {
        if (!order.stuck) {
          order.stuck = true;
          say(`Order ${order.id} is waiting in the outbox. The broker is down, but the order is already saved.`);
        }
        continue;
      }
      layout();
    }
    say(order.result === "confirmed"
      ? `Order ${order.id} is confirmed. ${sum()}`
      : `The card for order ${order.id} was declined, so it's cancelled and the stock went back. ${sum()}`);
  }

  const button = name => rig.querySelector(`[data-do=${name}]`);
  const press = (name, on) => button(name).setAttribute("aria-pressed", on);

  rig.addEventListener("click", async e => {
    const what = e.target.dataset.do;
    if (what === "order") {
      const order = shop.place();
      slips.set(order.id, slip(order.id));
      press("decline", false);
      layout();
      say(`Order ${order.id} is in.`);
      run(order);
    }
    if (what === "again") {
      const order = shop.repeat();
      if (!order) return say("Place an order first, then click again.");
      const ghost = slip(order.id, "repeat");
      place(ghost, "lock", 1);
      say(`That's order ${order.id} again. Same request key, so you get the same order back. ${sum()}`);
      await wait(900);
      ghost.style.opacity = 0;
      setTimeout(() => ghost.remove(), 450);
    }
    if (what === "decline") {
      shop.declineNext = !shop.declineNext;
      press("decline", shop.declineNext);
      say(shop.declineNext ? "The next card will be declined. Now place an order." : "Back to working cards.");
    }
    if (what === "plug") {
      shop.plugged = !shop.plugged;
      press("plug", !shop.plugged);
      button("plug").textContent = shop.plugged ? "Unplug RabbitMQ" : "Plug RabbitMQ back in";
      rig.querySelector("[data-at=broker]").classList.toggle("off", !shop.plugged);
      const n = shop.waiting();
      say(shop.plugged
        ? n ? `Broker's back. ${orders(n)} picked up from the outbox, none lost.` : "Broker's back."
        : "RabbitMQ is unplugged. Go on, place an order.");
    }
  });
  addEventListener("resize", layout);
}

/* ---------- Small things ---------- */
const copy = $("#copy");
if (navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText("pooravrastogi1650@gmail.com");
    copy.textContent = "Copied";
    setTimeout(() => { copy.textContent = "Copy"; }, 2500);
  });
}

const links = [...document.querySelectorAll(".ruler nav a")];
const spots = links.map(a => $(a.hash));
let queued = false;
function mark() {
  queued = false;
  let now = -1;
  spots.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) now = i; });
  links.forEach((a, i) => i === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
}
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
mark();
