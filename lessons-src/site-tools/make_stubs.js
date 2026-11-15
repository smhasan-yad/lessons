// Writes small static share pages that give each IR atlas tool and simulator case its own URL, title and share card.
// Each page is a real, indexable page (title, description, a primary "Open" button and a short list of what you will do);
// it does not auto-forward. The button deep-links into the atlas (a single-page app with hash routes).
// Also writes a 1200x630 og:image per page with make_cards.py (needs Python + Pillow; skipped with a warning otherwise).
// Run from the repo root after changing the simulator cases:  node lessons-src/site-tools/make_stubs.js
const fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os");
const SITE = path.join(__dirname, "..", "..", "site"), BASE = "https://www.radyssey.com/lessons/";
const src = fs.readFileSync(path.join(SITE, "interventional-radiology", "js", "dsa_sim.js"), "utf8");
const CASES = eval(src.match(/const CASES = (\[[\s\S]*?\n\]);/)[1]); // the case list is a plain data literal
const HEADER = fs.readFileSync(path.join(__dirname, "header-snippet.html"), "utf8").replace(/<!--[\s\S]*?-->\s*/, "");
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

const PAGES = [];
PAGES.push({dir: "dsa-simulator", title: "DSA run simulator", nav: "Simulator", target: "interventional-radiology/#/dsa?m=sim", button: "Open in the simulator",
  desc: "Place the catheter, set rate, volume and C-arm angle, and acquire a digital subtraction angiogram on 3D anatomy. Contrast follows flow physics; remask, pixel shift, roadmap and time–density curves. Free, in your browser.",
  steps: ["Pick a case and read the brief.", "Place the catheter in the vessel you want to study.", "Set the injection rate, volume and C-arm angle, then acquire the run.", "Scrub through the frames, remask and shift pixels, and read the time–density curve.", "Check your run against the case goal."]});
PAGES.push({dir: "3d-vascular-anatomy", title: "3D vascular anatomy for IR", nav: "Simulator", target: "interventional-radiology/#/explorer", button: "Open the 3D anatomy",
  desc: "Rotate the arteries, veins and portal system on real segmented anatomy: guided tours, variants, cut planes, a name-that-vessel quiz and a catheter route planner. Free, in your browser.",
  steps: ["Rotate and zoom the arteries, veins and portal system.", "Follow a guided tour or switch on a normal variant.", "Use cut planes to see how vessels sit against bone and organs.", "Test yourself with the name-that-vessel quiz.", "Plan a catheter route from access to target."]});
for (const c of CASES) {
  const brief = String(c.brief || "").replace(/\s+/g, " ");
  PAGES.push({dir: "dsa-simulator/" + c.k, title: "DSA case: " + c.n, cardTitle: c.n, nav: "Simulator", target: "interventional-radiology/#/dsa?m=sim&case=" + c.k, button: "Open this case in the simulator",
    desc: brief.length > 200 ? brief.slice(0, 197).replace(/\s\S*$/, "") + "…" : brief,
    full: brief,
    steps: ["Read the brief and the goal for this case.", "Place the catheter and set the rate, volume and angle.", "Acquire the run and review the frames.", "See how your run compares with the goal, and what the case teaches."]});
}

// 1. share cards
const manifest = PAGES.map(p => ({out: path.join(SITE, p.dir, "card.png"), title: p.cardTitle || p.title, sub: "Free hands-on radiology for residents"}));
const mf = path.join(os.tmpdir(), "radyssey-cards.json");
fs.writeFileSync(mf, JSON.stringify(manifest), "utf8");
let cards = false;
for (const py of ["python", "python3"]) {
  const r = cp.spawnSync(py, [path.join(__dirname, "make_cards.py"), mf], {encoding: "utf8"});
  if (r.status === 0) { cards = true; break; }
  if (r.error) continue;
  console.warn(r.stderr || r.stdout); break;
}
if (!cards) console.warn("Share cards skipped (needs Python with Pillow); pages use the default card.");

// 2. pages
function page(p) {
  const {dir, title, desc, target, steps} = p;
  const up = "../".repeat(dir.split("/").length), url = BASE + dir + "/", to = up + target;
  const img = BASE + (cards ? dir + "/card.png" : "interventional-radiology/card.png");
  const hdr = HEADER.replace(/href="\.\.\/(?=[^"]*")/g, 'href="' + up).replace(/href="\.\.\/"/g, 'href="' + up + '"')
    .replace('<a href="' + up + 'dsa-simulator/"', '<a aria-current="page" href="' + up + 'dsa-simulator/"');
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
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}favicon.svg">
<link rel="stylesheet" href="${up}assets/radyssey.css">
<script src="${up}assets/theme.js"></script>
<style>
body{margin:0;background:var(--rdy-film);color:var(--rdy-ink);font:400 17px/1.55 var(--rdy-font)}
main{max-width:640px;margin:0 auto;padding:40px 16px 64px}
h1{font:600 clamp(2.4rem,7vw,3.4rem)/1.05 var(--rdy-font-d);margin:0 0 16px}
h2{font:600 1.5rem/1.2 var(--rdy-font-d);margin:32px 0 8px}
.lede{color:var(--rdy-slate);margin:0 0 24px}
.rbtn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 20px;border-radius:var(--rdy-r-ctl);background:var(--rdy-beam);color:var(--rdy-on-beam);font:600 16px/1 var(--rdy-font);text-decoration:none}
.rbtn:hover{filter:brightness(1.06)}
.rbtn:focus-visible,a:focus-visible{outline:3px solid var(--rdy-beam);outline-offset:2px}
ol{padding-left:1.3em;margin:0}li{margin:6px 0}
.card{display:block;width:100%;height:auto;margin:24px 0 0;border:1px solid var(--rdy-hair)}
.fine{color:var(--rdy-slate);font-size:15px;margin-top:32px}
a{color:var(--rdy-ink)}
</style>
</head>
<body>
${hdr}
<main>
<h1>${esc(title)}</h1>
<p class="lede">${esc(p.full || desc)}</p>
<p><a class="rbtn" href="${esc(to)}">${esc(p.button)}</a></p>
${cards ? `<img class="card" src="card.png" alt="" width="1200" height="630">` : ""}
<h2>What you will do</h2>
<ol>
${steps.map(s => "<li>" + esc(s) + "</li>").join("\n")}
</ol>
<p class="fine">Free, in your browser, no sign-up. For education only, not clinical advice. Part of <a href="${up}">Radyssey</a>.</p>
</main>
</body>
</html>
`;
  fs.mkdirSync(path.join(SITE, dir), {recursive: true});
  fs.writeFileSync(path.join(SITE, dir, "index.html"), html, "utf8");
  return dir;
}
console.log("wrote", PAGES.map(page).join(", "));
