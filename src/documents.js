// The same facts in other shapes: a printable resume, JSON Resume, JSON-LD and llms.txt.
import { esc, day, plural } from "./log.js";

const SITE = "https://pooravop.github.io/";
const EMAIL = "pooravrastogi1650@gmail.com";
const GH = "https://github.com/Pooravop";
const LINKEDIN = "https://www.linkedin.com/in/poorav-rastogi-138b72294/";
const CF = "https://codeforces.com/profile/Poorav_JIIT";
const CC = "https://www.codechef.com/users/poorav_rastogi";
const LC = "https://leetcode.com/u/Coder_For_Fun/";

const SUMMARY = "Final year B.Tech IT student at JIIT Noida, graduating June 2027. Builds backends that keep working when parts of them fail, and fixes bugs in open source scientific software.";
const LOOKING = "Internships now and full-time roles, in software engineering, backend or full stack, machine learning and data. Based in Noida, India. Remote is fine, and so is relocating within India.";

const SKILLS = {
  Languages: ["Python", "JavaScript", "TypeScript", "C++", "C", "SQL", "PHP"],
  "Web and backend": ["Node.js", "Express", "React", "MongoDB", "PostgreSQL", "Redis", "RabbitMQ", "Docker"],
  "Data and ML": ["scikit-learn", "LightGBM", "TensorFlow", "Keras", "FinBERT", "Pandas", "NumPy", "OpenCV"]
};

const PROJECTS = [
  { name: "ShopSphere", url: GH + "/Fault-tolerant-Ecommerce-application", tech: "Node.js, Express, React, MongoDB, Redis, RabbitMQ, Docker",
    text: "Fault-tolerant e-commerce platform, built with a teammate as a major project. Transactional outbox, idempotent consumers, retries with back-off, dead letter queues with replay, a fault injection panel and 58 automated tests." },
  { name: "Mandate", url: GH + "/mandate-paypal-hackathon", tech: "TypeScript, PayPal Payouts and Orders APIs, MCP",
    text: "Payment control plane for AI agents, built for the PayPal AI Hackathon on its sandbox. A 16-rule policy engine decides first, an AI check can only make the decision stricter, and every step goes into a hash-chained audit log." },
  { name: "Twiggy Genie", url: GH + "/twiggy-genie", tech: "TypeScript, Next.js, PostgreSQL, MCP",
    text: "Food ordering by chat, from its own page or any MCP client. Allergy, diet and confirmation rules are enforced in the server's code. Restaurants and deliveries are simulated. Built for India AI Open, live at https://twiggy-genie-poorav.vercel.app." },
  { name: "News sentiment and stock direction", url: GH + "/Stock-Price-Detection-Using-Real-time-News-API", tech: "Python, FinBERT, scikit-learn",
    text: "Research with Prof. Philip Treleaven, University College London, April to June 2025. Compared a price-only model with one that also read FinBERT news sentiment, which did better." },
  { name: "Masked face gender classifier", url: GH + "/Masked-Gender-Classifier", tech: "TensorFlow, Keras, MobileNetV2",
    text: "Joint project. Transfer learning on 2,400 images, trained on an 8 GB laptop, reaching 83.29% accuracy." }
];

const WORK = {
  name: "NXT Interactive Pte. Ltd.", position: "Full stack developer intern (remote)", when: "May 2026 to July 2026",
  points: [
    "Built the product catalogue page for nxtinteractive.com, homepages for the UAE and Saudi Arabia, and landing pages for Singapore.",
    "Built Node.js and Express APIs with MongoDB that feed the catalogue, with validation, error handling and pagination.",
    "Maintained regional sites for Singapore, Australia, the UAE and Saudi Arabia through the CMS."
  ]
};

const AWARDS = [
  ["Meta Hacker Cup", "Global rank 3636 in round 2"],
  ["Codeforces", "Specialist, best rating 1514", CF],
  ["CodeChef", "3 star, best rating 1793", CC],
  ["Amazon ML Challenge 2026", "Top 4% of more than 25,000 teams, on matching business records across three sources"],
  ["Coursera", "Machine Learning Specialization"]
];

const url = p => `https://github.com/${p.repo}/pull/${p.number}`;

export const jsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person", name: "Poorav Rastogi", url: SITE, email: "mailto:" + EMAIL, jobTitle: "Software engineer", description: SUMMARY,
    address: { "@type": "PostalAddress", addressLocality: "Noida", addressRegion: "Uttar Pradesh", addressCountry: "IN" },
    affiliation: { "@type": "CollegeOrUniversity", name: "Jaypee Institute of Information Technology, Noida" },
    knowsAbout: Object.values(SKILLS).flat(),
    sameAs: [GH, LINKEDIN, CF, CC, LC]
  }
});

// https://jsonresume.org/schema
export const jsonResume = log => ({
  $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
  basics: {
    name: "Poorav Rastogi", label: "Software engineer", email: EMAIL, url: SITE, summary: `${SUMMARY} Looking for: ${LOOKING}`,
    location: { city: "Noida", region: "Uttar Pradesh", countryCode: "IN" },
    profiles: [["GitHub", "Pooravop", GH], ["LinkedIn", "poorav-rastogi-138b72294", LINKEDIN], ["Codeforces", "Poorav_JIIT", CF], ["CodeChef", "poorav_rastogi", CC], ["LeetCode", "Coder_For_Fun", LC]]
      .map(([network, username, link]) => ({ network, username, url: link }))
  },
  work: [{ name: WORK.name, position: WORK.position, startDate: "2026-05", endDate: "2026-07", highlights: WORK.points }],
  volunteer: [{ organization: "Open source", position: "Contributor", url: GH, summary: plural(log.mergedCount, "pull request") + " merged",
    highlights: log.merged.flat().map(p => `${p.name} #${p.number}: ${p.title} (${url(p)})`) }],
  education: [{ institution: "Jaypee Institute of Information Technology, Noida", area: "Information Technology", studyType: "B.Tech", startDate: "2023-08", endDate: "2027-06" }],
  awards: AWARDS.map(([title, summary]) => ({ title, summary })),
  skills: Object.entries(SKILLS).map(([name, keywords]) => ({ name, keywords })),
  projects: PROJECTS.map(p => ({ name: p.name, description: p.text, url: p.url, keywords: p.tech.split(", ") }))
});

export function llmsText(log, now) {
  const row = p => `- [${p.name} #${p.number}](${url(p)}): ${p.title}. ${p.merged ? "Merged " + day(p.merged) : "Open since " + day(p.created)}`;
  return `# Poorav Rastogi

> ${SUMMARY}

- Looking for: ${LOOKING}
- Available: now
- Email: ${EMAIL}
- GitHub: ${GH}
- LinkedIn: ${LINKEDIN}
- Resume: ${SITE}resume.html (printable), ${SITE}resume.json (JSON Resume)

This is the plain text version of ${SITE}, built ${day(now)}. The pull request list comes from GitHub.

## Merged open source pull requests (${log.mergedCount})

${log.merged.flat().map(row).join("\n")}

## Open pull requests, waiting for review (${log.openCount})

${log.open.flat().map(row).join("\n")}

## Projects

${PROJECTS.map(p => `- [${p.name}](${p.url}): ${p.text} (${p.tech})`).join("\n")}

## Work

- ${WORK.position}, ${WORK.name}, ${WORK.when}
${WORK.points.map(p => "  - " + p).join("\n")}

## Education

- B.Tech Information Technology, Jaypee Institute of Information Technology (JIIT), Noida, August 2023 to June 2027

## Competitions and courses

${AWARDS.map(([a, b, c]) => `- ${a}: ${b}${c ? ` (${c})` : ""}`).join("\n")}

## Skills

${Object.entries(SKILLS).map(([k, v]) => `- ${k}: ${v.join(", ")}`).join("\n")}
`;
}

export function resumePage(log) {
  const byRepo = Map.groupBy(log.merged.flat(), p => p.repo);
  const oss = [...byRepo.values()].map(list =>
    `<li><b>${esc(list[0].name)}</b>, ${esc(list[0].about)}: ${esc([...new Set(list.map(p => p.note))].join(" "))} ${list.map(p => `<a href="${esc(url(p))}">#${p.number}</a>`).join(" ")}</li>`).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Poorav Rastogi, resume</title>
<meta name="description" content="${esc(SUMMARY)}">
<link rel="canonical" href="${SITE}resume.html">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<style>
@font-face{font-family:Khand;font-weight:700;src:url(fonts/khand-latin-700.woff2) format("woff2")}
@font-face{font-family:Mukta;font-weight:400;src:url(fonts/mukta-latin-400.woff2) format("woff2")}
@font-face{font-family:Mukta;font-weight:700;src:url(fonts/mukta-latin-700.woff2) format("woff2")}
*{box-sizing:border-box}
body{margin:0;background:#17604f;color:#1c1c22;font:400 15px/1.45 Mukta,system-ui,sans-serif}
main{max-width:820px;margin:0 auto;background:#fff;padding:clamp(1.2rem,5vw,3.2rem);min-height:100vh}
h1,h2{font-family:Khand,"Arial Narrow",sans-serif;margin:0;line-height:1}
h1{font-size:3rem}
h2{font-size:1.45rem;color:#1d3fae;border-bottom:1.5px solid #1d3fae;margin:1.1rem 0 .4rem}
p{margin:.2rem 0}ul{margin:.2rem 0;padding-left:1.1rem}li{margin:.15rem 0}
a{color:inherit;text-underline-offset:.15em}
.side{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 1rem}
.bar{display:flex;gap:1rem;align-items:center;justify-content:space-between;margin-bottom:1.6rem}
button{font:700 1.1rem/1 Khand,sans-serif;padding:.6em .9em .5em;background:#1c1c22;color:#fff;border:0;border-radius:3px;cursor:pointer}
:focus-visible{outline:3px solid #1d3fae;outline-offset:3px}
@media print{@page{size:A4;margin:11mm 13mm}body{background:#fff;font-size:9.4pt;line-height:1.3}main{padding:0;max-width:none;min-height:0}.bar{display:none}h1{font-size:24pt}h2{font-size:13pt;margin:.55rem 0 .2rem}li{margin:.05rem 0}}
</style>
</head>
<body><main>
<div class="bar"><a href="./">Back to the site</a><button type="button" onclick="print()">Print or save as PDF</button></div>
<h1>Poorav Rastogi</h1>
<p>Noida, India. <a href="mailto:${EMAIL}">${EMAIL}</a>, <a href="${GH}">github.com/Pooravop</a>, <a href="${LINKEDIN}">LinkedIn</a>, <a href="${SITE}">pooravop.github.io</a></p>
<p>${esc(SUMMARY)}</p>
<h2>Experience</h2>
<p class="side"><b>${WORK.position}, ${WORK.name}</b><span>${WORK.when}</span></p>
<ul>${WORK.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
<h2>Open source, ${plural(log.mergedCount, "pull request")} merged</h2>
<ul>${oss}</ul>
<h2>Projects and research</h2>
<ul>${PROJECTS.map(p => `<li><b><a href="${p.url}">${esc(p.name)}</a></b> (${esc(p.tech)}). ${esc(p.text)}</li>`).join("\n")}</ul>
<h2>Competitions and courses</h2>
<ul>${AWARDS.map(([a, b, c]) => `<li><b>${c ? `<a href="${c}">${a}</a>` : a}</b>: ${b}</li>`).join("")}</ul>
<h2>Education</h2>
<p class="side"><b>B.Tech Information Technology, Jaypee Institute of Information Technology (JIIT), Noida</b><span>August 2023 to June 2027</span></p>
<h2>Skills</h2>
${Object.entries(SKILLS).map(([k, v]) => `<p><b>${k}:</b> ${v.join(", ")}</p>`).join("\n")}
</main></body></html>
`;
}
