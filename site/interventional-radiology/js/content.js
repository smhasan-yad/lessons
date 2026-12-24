/* Module registry for the IR atlas. Each file in js/modules/ calls IRModule({...}) once.
   Modules are grouped by clinical problem, not by any textbook's chapter order.
   <div class="widget" data-w="name"></div> embeds an interactive tool from widgets*.js.
   <span class="v3d" data-v="id">text</span> links to a vessel in the 3D explorer. */
window.IR_TRACKS = [
  {key:"foundations", title:"Foundations", sub:"Start here: safety, the kit, access, reading a run and the anatomy you catheterise."},
  {key:"vascular", title:"Vascular problems", sub:"Bleeding, ischaemia, veins and portal hypertension, worked as clinical problems."},
  {key:"organ", title:"Oncology and non-vascular", sub:"Tumour therapies, bile ducts, kidney and pelvis, lines, drains and tubes."}
];
window.IR_SECTIONS = []; window.IR_MCQ = []; window.IR_CARDS = []; window.IR_NUMBERS = [];
window.IR_SOURCES = window.IR_SOURCES || {};
window.IRModule = function(m){
  Object.assign(window.IR_SOURCES, m.sources || {});
  (m.mcq || []).forEach(q => { q.section = m.key; window.IR_MCQ.push(q); });
  (m.cards || []).forEach(c => { c.section = m.key; window.IR_CARDS.push(c); });
  (m.numbers || []).forEach(n => { n.section = m.key; window.IR_NUMBERS.push(n); });
  window.IR_SECTIONS.push(m);
  window.IR_SECTIONS.sort((a, b) => a.num - b.num);
};

/* Where "Report an error" goes. One place to change it. The item id and page are filled in. */
window.IR_REPORT_URL = "mailto:smhasan.yad@gmail.com";
window.IRReport = function(id, label){
  const title = "Error report: " + (label || id), body = "Item: " + id + "\nPage: " + location.href + "\n\nWhat is wrong, and what is the right fact (with a source if you have one)?\n";
  const u = window.IR_REPORT_URL;
  return /^mailto:/.test(u) ? u + "?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body)
                            : u + (u.includes("?") ? "&" : "?") + "title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
};
/* Citation chips for an item's refs. Primary sources first; a textbook-only item says it is not yet checked
   against a primary source. The private study build adds a book page link from window.IR_PAGES. */
window.IRCite = function(refs, opt){
  opt = opt || {}; const S = window.IR_SOURCES || {}, esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const rs = (refs || []).filter(r => S[r]); const prim = rs.filter(r => S[r].type !== "book"), books = rs.filter(r => S[r].type === "book");
  const chip = r => `<a class="ref${S[r].type === "book" ? " book" : ""}" href="#/sources?id=${encodeURIComponent(r)}" title="${esc(S[r].cite)}">${esc(S[r].short)}</a>`;
  let h = prim.map(chip).join("");
  if (!prim.length && books.length) h += books.map(chip).join("") + `<span class="refnote" title="This item has not yet been checked against a guideline or paper.">not yet checked against a primary source</span>`;
  if (window.IR_PRIVATE && window.IR_PAGES && opt.kind && opt.id) { const p = (window.IR_PAGES[opt.kind] || {})[opt.id]; if (p) h += `<a class="ref book" href="#/book/${p}" data-pg="${p}">Book p. ${p}</a>`; }
  return h ? `<span class="refs">${h}</span>` : "";
};
/* Which items cite each source, for the Sources page. */
window.IRCitedBy = function(){
  const by = {}; const add = (r, what) => (by[r] = by[r] || []).push(what);
  window.IR_SECTIONS.forEach(m => m.topics.forEach(t => (t.refs || []).forEach(r => add(r, {m, t}))));
  window.IR_MCQ.forEach(q => (q.refs || []).forEach(r => add(r, {q})));
  window.IR_CARDS.forEach(c => (c.refs || []).forEach(r => add(r, {c})));
  return by;
};
