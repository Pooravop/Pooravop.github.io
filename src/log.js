// The repair log. Used twice: by scripts/build.mjs to write the page,
// and by the browser to redraw it with fresh data from GitHub.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const USER = "Pooravop";
// My own and family repos don't count.
export const SKIP_OWNERS = ["Pooravop", "PallavRastogi", "Pallav-Rastogi"];
export const SEARCH_URL =
  "https://api.github.com/search/issues?per_page=100&sort=created&q=" +
  encodeURIComponent(["is:pr", "is:public", "author:" + USER, ...SKIP_OWNERS.map(o => "-user:" + o)].join(" "));

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export function day(iso) {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

export function fromSearch(items) {
  return items.map(i => ({
    repo: i.repository_url.split("/repos/")[1],
    number: i.number,
    title: i.title,
    state: i.pull_request.merged_at ? "merged" : i.state,
    created: i.created_at,
    merged: i.pull_request.merged_at || null
  }));
}

const linkTo = p => `https://github.com/${p.repo}/pull/${p.number}`;

function describe(pr, notes) {
  const rule = notes.rules.find(r =>
    r.pr ? r.pr === `${pr.repo}#${pr.number}` : r.repo === pr.repo && pr.title.startsWith(r.title));
  const known = notes.repos[pr.repo];
  return {
    ...pr,
    name: known ? known.name : pr.repo.split("/")[1],
    about: known ? known.about : pr.repo,
    icon: known ? known.icon : "wrench",
    // A pull request I haven't written about yet still shows up, with its GitHub title.
    note: rule ? rule.note : pr.title.replace(/`/g, ""),
    group: rule && rule.group ? rule.group : `${pr.repo}#${pr.number}`
  };
}

export function sortOut(prs, notes) {
  const pick = (state, when) => {
    const groups = new Map();
    prs.filter(p => p.state === state)
      .sort((a, b) => b[when].localeCompare(a[when]))
      .map(p => describe(p, notes))
      .forEach(p => groups.has(p.group) ? groups.get(p.group).push(p) : groups.set(p.group, [p]));
    return [...groups.values()];
  };
  const merged = pick("merged", "merged"), open = pick("open", "created");
  return {
    merged, open,
    mergedCount: merged.flat().length,
    openCount: open.flat().length,
    projectCount: new Set(merged.flat().map(p => p.repo)).size
  };
}

const icon = id => `<svg class="doodle" aria-hidden="true"><use href="#i-${id}"/></svg>`;

const numbers = group => group
  .map(p => `<a href="${esc(linkTo(p))}">#${p.number}</a>`).join(" ");

export function ticket(group) {
  const p = group[0];
  return `<li class="ticket${group.length > 1 ? " stapled" : ""}">
<div class="ticket-top">${icon(p.icon)}<div><h3>${esc(p.name)}</h3><p>${esc(p.about)}</p></div></div>
<p class="fault">${esc(p.note)}</p>
<p class="ticket-no">${group.length > 1 ? `${group.length} pull requests: ` : "Pull request "}${numbers(group)}</p>
<p class="stamp"><b>Merged</b> <time datetime="${esc(p.merged)}">${day(p.merged)}</time></p>
</li>`;
}

export function benchRow(group) {
  const p = group[0];
  return `<li>${icon(p.icon)}<div><h4>${esc(p.name)}</h4><p>${esc(p.note)}</p></div>
<p class="ticket-no">${numbers(group)} <br>since ${day(group[group.length - 1].created)}</p></li>`;
}

// Tally marks: four strokes and a slash. Each stroke leans a little, like a real one.
export function tally(n) {
  let out = "";
  for (let i = 0; i < Math.ceil(n / 5); i++) {
    const inGroup = Math.min(5, n - i * 5);
    let d = "";
    for (let s = 0; s < Math.min(4, inGroup); s++) {
      const x = 8 + s * 13, lean = ((i * 7 + s * 5) % 5) - 2;
      d += `M${x + lean} ${6 + (s % 2) * 2}L${x - lean} ${50 - ((i + s) % 3)}`;
    }
    if (inGroup === 5) d += "M1 42L56 13";
    out += `<svg viewBox="0 0 58 56" aria-hidden="true"><path d="${d}"/></svg>`;
  }
  return out;
}

export function headline(log) {
  return `${plural(log.mergedCount, "fix", "fixes")} merged into ${plural(log.projectCount, "project")} so far.`;
}
