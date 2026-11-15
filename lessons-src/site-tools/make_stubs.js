// Writes small static pages that give each IR atlas tool and simulator case its own URL, title and share card.
// Each page forwards to the matching deep link inside the atlas (a single-page app with hash routes).
// Run from the repo root after changing the simulator cases:  node lessons-src/site-tools/make_stubs.js
const fs = require("fs"), path = require("path");
const SITE = path.join(__dirname, "..", "..", "site"), BASE = "https://www.radyssey.com/lessons/";
const src = fs.readFileSync(path.join(SITE, "interventional-radiology", "js", "dsa_sim.js"), "utf8");
const CASES = eval(src.match(/const CASES = (\[[\s\S]*?\n\]);/)[1]); // the case list is a plain data literal
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function page(dir, {title, desc, target, image}) {
  const depth = dir.split("/").length, up = "../".repeat(depth), url = BASE + dir + "/";
  const to = up + target, img = BASE + (image || "interventional-radiology/card.png");
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} – Radyssey</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}favicon.svg">
<meta http-equiv="refresh" content="0; url=${esc(to)}">
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 16px;color:#1b1b1f;background:#fbf8ff}@media(prefers-color-scheme:dark){body{color:#e4e1e9;background:#131318}a{color:#bdc2ff}}</style>
</head>
<body>
<h1>${esc(title)}</h1>
<p>${esc(desc)}</p>
<p><a href="${esc(to)}">Open it in the Radyssey IR atlas</a></p>
<script>location.replace(${JSON.stringify(to)});</script>
</body>
</html>
`;
  fs.mkdirSync(path.join(SITE, dir), {recursive: true});
  fs.writeFileSync(path.join(SITE, dir, "index.html"), html, "utf8");
  return dir;
}

const made = [];
made.push(page("dsa-simulator", {title: "DSA run simulator", target: "interventional-radiology/#/dsa?m=sim",
  desc: "Place the catheter, set rate, volume and C-arm angle, and acquire a digital subtraction angiogram on 3D anatomy. Contrast follows flow physics; remask, pixel shift, roadmap and time–density curves. Free, in your browser."}));
made.push(page("3d-vascular-anatomy", {title: "3D vascular anatomy for IR", target: "interventional-radiology/#/explorer",
  desc: "Rotate the arteries, veins and portal system on real segmented anatomy: guided tours, variants, cut planes, a name-that-vessel quiz and a catheter route planner. Free, in your browser."}));
for (const c of CASES) {
  const brief = String(c.brief || "").replace(/\s+/g, " ");
  made.push(page("dsa-simulator/" + c.k, {title: "DSA case: " + c.n, target: "interventional-radiology/#/dsa?m=sim&case=" + c.k,
    desc: brief.length > 200 ? brief.slice(0, 197).replace(/\s\S*$/, "") + "…" : brief}));
}
console.log("wrote", made.join(", "));
