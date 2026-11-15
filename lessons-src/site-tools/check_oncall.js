/* Validates module `oncall` data.
   Usage: node check_oncall.js <path-to-js-dir> [moduleKey ...]   (no keys = every module that has oncall)
   Exit code 1 on any error. Warnings (reader-facing wording) also fail so authors fix them. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const dir = path.resolve(process.argv[2] || "."), keys = process.argv.slice(3);
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f });
load(path.join(dir, "sources.js")); load(path.join(dir, "content.js"));
fs.readdirSync(path.join(dir, "modules")).filter(f => f.endsWith(".js")).forEach(f => load(path.join(dir, "modules", f)));
const S = ctx.IR_SOURCES, mods = ctx.IR_SECTIONS;
const BAN = [/\bchapters?\b/i, /\bthe book\b/i, /core radiology/i, /sutton/i, /\bp\.\s*\d+/i];
let errs = 0, checked = 0;
const bad = (k, m) => { errs++; console.error("  FAIL [" + k + "] " + m); };
const strip = h => String(h || "").replace(/<[^>]+>/g, " ");
for (const m of mods) {
  if (keys.length && !keys.includes(m.key)) continue;
  const o = m.oncall;
  if (!o) { if (keys.length) bad(m.key, "no oncall object"); continue; }
  checked++;
  const tid = new Set((m.topics || []).map(t => t.id)), texts = [];
  if (!o.title) bad(m.key, "missing title");
  if (!o.patient) bad(m.key, "missing patient");
  if (o.vitals && !(Array.isArray(o.vitals) && o.vitals.every(v => Array.isArray(v) && v.length === 2))) bad(m.key, "vitals must be [[label,value],...]");
  if (!Array.isArray(o.steps) || o.steps.length < 2) bad(m.key, "need at least 2 steps");
  (o.steps || []).forEach((s, i) => {
    const k = m.key + " step " + (i + 1);
    if (!s.q) bad(k, "missing q");
    const op = s.options || [];
    if (op.length < 3 || op.length > 4) bad(k, "needs 3-4 options, has " + op.length);
    const nok = op.filter(x => x.ok === true).length;
    if (nok !== 1) bad(k, "needs exactly one ok option, has " + nok);
    op.forEach((x, j) => { if (!x.t) bad(k, "option " + (j + 1) + " has no t"); if (!x.fb) bad(k, "option " + (j + 1) + " has no fb"); texts.push(x.t, x.fb); });
    if (!Array.isArray(s.read) || !s.read.length) bad(k, "read must list at least one topic id");
    (s.read || []).forEach(r => { if (!tid.has(r)) bad(k, "read id not in module topics: " + r); });
    (s.refs || []).forEach(r => { if (!S[r]) bad(k, "ref not in IR_SOURCES: " + r); });
    texts.push(s.q);
  });
  if (!Array.isArray(o.debrief) || o.debrief.length < 3 || o.debrief.length > 5) bad(m.key, "debrief needs 3-5 points");
  texts.push(o.title, strip(o.patient), ...(o.debrief || []), ...(o.vitals || []).flat());
  texts.forEach(t => BAN.forEach(re => { if (t && re.test(t)) bad(m.key, "book wording " + re + " in: " + String(t).slice(0, 70)); }));
  console.log("  ok   " + m.key + " (" + (o.steps || []).length + " steps)");
}
keys.forEach(k => { if (!mods.some(m => m.key === k)) bad(k, "module not found"); });
console.log(errs ? errs + " problem(s)" : "oncall check passed (" + checked + " module(s))");
process.exit(errs ? 1 : 0);
