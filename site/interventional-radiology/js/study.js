/* Progress, MCQ practice/exam, spaced-repetition flashcards (SM-2). State lives in localStorage (per browser). */
(function(){
const KEY = "ir-atlas-v1";
let S = {learned:{}, marks:{}, mcq:{}, cards:{}, log:[]};
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch(e){}
/* progress saved before the atlas was regrouped into modules used "oldsection/topic" keys: move them to "module/topic" */
(function migrate(){ const modOf = {}; (window.IR_SECTIONS||[]).forEach(m=>m.topics.forEach(t=>modOf[t.id] = m.key)); let moved = false;
  Object.keys(S.learned).forEach(k=>{ const [sec, id] = k.split("/"); const m = modOf[id]; if (m && m !== sec) { S.learned[m+"/"+id] = S.learned[k]; delete S.learned[k]; moved = true; } });
  if (moved) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} })();
const save = ()=>{ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };
const today = ()=>Math.floor(Date.now()/86400000);
/* sources: each question and card cites its refs (js/sources.js). The private study build also shows the
   verbatim book quote and a book page link. */
const PRIV = !!window.IR_PRIVATE;
const report = (id, label) => `<a class="report" href="${window.IRReport(id, label)}">Report an error</a>`;
const srcLine = q => `${PRIV && q.quote ? `<blockquote>“${esc(q.quote)}”</blockquote>` : ""}<p class="muted small srcline">${window.IRCite(q.refs, {kind:"q", id:q.id})} ${report(q.id, "question " + q.id)}</p>`;
const secName = k => (window.IR_SECTIONS.find(s=>s.key===k)||{title:k}).title;
const esc = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

const IRStudy = window.IRStudy = {
  S, save,
  mark(k){ S.marks[k] = 1; save(); },
  logQuiz(kind, ok){ S.log.push([Date.now(), kind, ok?1:0]); if (S.log.length>2000) S.log.shift(); save(); },
  setLearned(id, v){ if (v) S.learned[id] = today(); else delete S.learned[id]; save(); },
  isLearned(id){ return !!S.learned[id]; },
  sectionProgress(sec){ const t = sec.topics.length, l = sec.topics.filter(x=>S.learned[sec.key+"/"+x.id]).length; return [l,t]; },
  mcqStats(sec){ const qs = IR_MCQ.filter(q=>!sec || q.section===sec); let seen=0, right=0; qs.forEach(q=>{ const r = S.mcq[q.id]; if (r){ seen++; if (r.last) right++; } }); return {n:qs.length, seen, right}; },
  reset(){ S.learned={}; S.marks={}; S.mcq={}; S.cards={}; S.log=[]; delete S.daily; save(); }
};


/* ---------------- helpers shared by the practice screens ---------------- */
const NEW_PER_DAY = 20;
const q$ = (el, s) => el.querySelector(s);
const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const modStats = key => { const qs = IR_MCQ.filter(q=>q.section===key && S.mcq[q.id]); const tot = qs.reduce((a,q)=>a+S.mcq[q.id].n,0), ok = qs.reduce((a,q)=>a+S.mcq[q.id].ok,0); return {seen:qs.length, pct: tot ? Math.round(ok/tot*100) : null}; };
const weakestModule = () => { const t = window.IR_SECTIONS.map(s=>({s, p:modStats(s.key).pct})).filter(x=>x.p!==null); return t.length ? t.sort((a,b)=>a.p-b.p)[0] : null; };
const mistakeCount = () => IR_MCQ.filter(q=>S.mcq[q.id] && !S.mcq[q.id].last).length;
/* a module counts as studied when a topic is marked learned, or it has quiz attempts or reviewed cards */
IRStudy.studiedModules = function(){ return window.IR_SECTIONS.filter(s=>Object.keys(S.learned).some(k=>k.startsWith(s.key+"/")) || IR_MCQ.some(q=>q.section===s.key && S.mcq[q.id]) || IR_CARDS.some(c=>c.section===s.key && S.cards[c.id])).map(s=>s.key); };
const daily = () => { const d = today(); if (!S.daily || S.daily.d !== d) S.daily = {d, newIds:[]}; return S.daily; };
/* cards due today in the given modules: every review that is due, plus new cards up to what is left of today's cap */
IRStudy.cardQueue = function(secs){ const d = today(); const inSec = c=>!secs || secs.includes(c.section);
  const reviews = IR_CARDS.filter(c=>inSec(c) && S.cards[c.id] && S.cards[c.id].due <= d);
  const left = Math.max(0, NEW_PER_DAY - daily().newIds.length);
  const fresh = IR_CARDS.filter(c=>inSec(c) && !S.cards[c.id]).slice(0, left);
  return {reviews, fresh, all: reviews.concat(fresh), left}; };
IRStudy.dueCards = secs => IRStudy.cardQueue(secs || IRStudy.studiedModules()).all;
/* SM-2: the next interval in days for a grade, from the card's saved state (same maths as grading) */
const nextIv = (c, g) => { const r = S.cards[c.id] || {ef:2.5, iv:0, reps:0}; if (g < 3) return 0; const reps = r.reps + 1; return reps===1 ? 1 : reps===2 ? 6 : Math.round(r.iv * r.ef); };
const fmtIv = d => d<=0 ? "This session" : d===1 ? "1 day" : d<14 ? d+" days" : d<60 ? Math.round(d/7)+" weeks" : Math.round(d/30)+" months";
const toTop = host => { host.scrollTop = 0; try { host.scrollTo(0, 0); } catch(e){} };
/* one document key handler at a time; it removes itself once its screen has left the page */
let keyFn = null;
function bindKeys(anchor, fn){ if (keyFn) document.removeEventListener("keydown", keyFn);
  keyFn = e=>{ if (!anchor.isConnected) { document.removeEventListener("keydown", keyFn); keyFn = null; return; } if (e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target; if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return; fn(e); };
  document.addEventListener("keydown", keyFn); }
const chipsHtml = (secs, on, counts) => secs.map(s=>`<button type="button" class="pq-chip" aria-pressed="${on.includes(s.key)}" data-m="${s.key}">${esc(s.title)}${counts?` <span class="pq-n">${counts(s)}</span>`:""}</button>`).join("");
const wireChips = (root, onChange) => { root.querySelectorAll(".pq-chip").forEach(b=>b.onclick=()=>{ b.setAttribute("aria-pressed", b.getAttribute("aria-pressed")==="true"?"false":"true"); onChange(); }); };
const chosenChips = root => [...root.querySelectorAll(".pq-chip[aria-pressed=true]")].map(b=>b.dataset.m);

/* progress backup: export / import as JSON */
IRStudy.exportFile = function(){ const blob = new Blob([JSON.stringify(S,null,1)], {type:"application/json"}); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ir-atlas-progress-" + new Date().toISOString().slice(0,10) + ".json"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 2000); };
IRStudy.importFile = function(file, done){ const r = new FileReader(); r.onload = ()=>{ try { const d = JSON.parse(r.result); ["learned","marks","mcq","cards","log","daily"].forEach(k=>{ if (d[k]) S[k] = d[k]; }); save(); done(true); } catch(e){ done(false); } }; r.readAsText(file); };

/* ---------------- numbers to know ---------------- */
IRStudy.renderNumbers = function(host){
  toTop(host);
  const secs = window.IR_SECTIONS; const has = c=>/\d/.test(c.back);
  const rowsOf = sec => IR_CARDS.filter(c=>c.section===sec.key && has(c)).map(c=>[c.front, c.back, window.IRCite(c.refs, {kind:"c", id:c.id})]).concat((window.IR_NUMBERS||[]).filter(x=>x.section===sec.key).map(x=>[x.label, x.value, window.IRCite(x.refs)]));
  const total = secs.reduce((a,s)=>a+rowsOf(s).length, 0);
  host.innerHTML = `<div class="page pq numbers"><h1>Numbers to know</h1><p class="lead">Thresholds, doses, rates, sizes and levels from every module: each flashcard with a number, plus figures from the lessons that have no card, with their sources. Filter it, or print it as a one-page review.</p>
   <div class="row pq-tools"><label class="pq-find"><span class="pq-sr">Filter numbers</span><input type="search" placeholder="Filter, for example INR, mL/s or mm" data-f></label><button class="btn ghost" type="button" onclick="window.print()">Print</button></div>
   <p class="muted small" data-count role="status" aria-live="polite">${total} figures</p>
   ${secs.map(sec=>{ const cs = rowsOf(sec); if (!cs.length) return ""; return `<section class="pq-panel" data-sec><h2>${sec.num}. ${esc(sec.title)}</h2><table class="t pq-nt"><tbody>${cs.map(([f,b,src])=>`<tr data-row><td class="pq-nq">${esc(f)}</td><td class="pq-na"><b>${esc(b)}</b></td><td class="muted small pq-ns">${src}</td></tr>`).join("")}</tbody></table></section>`; }).join("")}</div>`;
  const cnt = q$(host, "[data-count]");
  q$(host, "[data-f]").oninput = e=>{ const q = e.target.value.trim().toLowerCase(); let n = 0;
    host.querySelectorAll("[data-row]").forEach(r=>{ const hide = !!q && !r.textContent.toLowerCase().includes(q); r.hidden = hide; if (!hide) n++; });
    host.querySelectorAll("[data-sec]").forEach(sc=>sc.hidden = ![...sc.querySelectorAll("[data-row]")].some(r=>!r.hidden));
    cnt.textContent = q ? (n ? `${n} of ${total} figures match` : "Nothing matches that filter.") : `${total} figures`; };
};

/* ---------------- questions ---------------- */
function shuffle(a){ a = a.slice(); for (let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
IRStudy.renderQuiz = function(host, preset){
  toTop(host);
  const secs = window.IR_SECTIONS, weak = weakestModule(), mc = mistakeCount();
  const unseen = IR_MCQ.filter(q=>!S.mcq[q.id]).length;
  const modes = [
    ["quick", "Quick 10", "Ten mixed questions from the modules you pick, with feedback after each.", "10"],
    ["weak", "Weakest module", weak ? `Questions from ${weak.s.title}, where you score lowest.` : "Available once you have answered some questions.", weak ? weak.p + "%" : "–", !weak],
    ["mist", "Mistakes", mc ? "Questions you last got wrong. A right answer clears them." : "Nothing to review yet. Wrong answers collect here.", String(mc), !mc],
    ["new", "Unseen", "Ten questions you have not answered before.", String(unseen), !unseen],
    ["exam", "Exam 40, timed", "Forty questions in 40 minutes. No feedback until the end.", "40:00"]
  ];
  const on = preset ? [preset] : secs.map(s=>s.key);
  host.innerHTML = `<div class="page pq"><div class="pq-panel" data-start><h1>Practice questions</h1><p class="lead">${IR_MCQ.length} board-style questions. Pick a mode and your modules, then press Start. The first question opens right here.</p>
   <fieldset class="pq-fs"><legend>Mode</legend><div class="pq-modes">${modes.map((m,k)=>`<label class="pq-mode${m[4]?" off":""}"><input type="radio" name="pqmode" value="${m[0]}" ${k===0?"checked":""} ${m[4]?"disabled":""}><b>${m[1]}</b><span>${m[2]}</span><span class="pq-readout">${m[3]}</span></label>`).join("")}</div></fieldset>
   <fieldset class="pq-fs"><legend>Modules <span class="muted small">(Weakest module ignores this)</span></legend><div class="pq-chips" data-chips>${chipsHtml(secs, on, s=>IRStudy.mcqStats(s.key).n)}</div>
    <div class="row"><button type="button" class="btn ghost sm" data-all>Select all</button><button type="button" class="btn ghost sm" data-none>Clear</button></div></fieldset>
   <div class="pq-startrow"><button class="btn" type="button" data-go>Start</button></div><p class="pq-msg" role="status" data-msg></p></div>
   <div data-q></div></div>`;
  const chips = q$(host, "[data-chips]"), msg = q$(host, "[data-msg]"), box = q$(host, "[data-q]"), start = q$(host, "[data-start]");
  q$(host, "[data-all]").onclick = ()=>chips.querySelectorAll(".pq-chip").forEach(b=>b.setAttribute("aria-pressed","true"));
  q$(host, "[data-none]").onclick = ()=>chips.querySelectorAll(".pq-chip").forEach(b=>b.setAttribute("aria-pressed","false"));
  wireChips(chips, ()=>{ msg.textContent = ""; });
  const go = ()=>{
    const mode = (q$(host, "input[name=pqmode]:checked")||{}).value || "quick"; let chosen = chosenChips(chips), pool, n = 10;
    if (mode==="weak") { chosen = weak ? [weak.s.key] : []; }
    pool = IR_MCQ.filter(q=>chosen.includes(q.section));
    if (mode==="mist") { pool = pool.filter(q=>S.mcq[q.id] && !S.mcq[q.id].last); n = 20; }
    if (mode==="new") pool = pool.filter(q=>!S.mcq[q.id]);
    if (mode==="exam") n = 40;
    if (!chosen.length) { msg.textContent = "Pick at least one module."; return; }
    if (!pool.length) { msg.textContent = mode==="mist" ? "No mistakes recorded in these modules." : mode==="new" ? "You have answered every question in these modules." : "No questions match."; return; }
    const set = shuffle(pool).slice(0, n);
    start.hidden = true; box.innerHTML = "";
    runQuiz(box, set, {exam: mode==="exam", scroller: host, label: mode, restart: ()=>IRStudy.renderQuiz(host), drill: key=>IRStudy.renderQuiz(host, key)});
  };
  q$(host, "[data-go]").onclick = go;
  if (preset) go();
};
/* one question per screen. opts: exam, mini, scroller (the scrolling pane), restart(), drill(moduleKey) */
function runQuiz(box, qs, opts){
  opts = opts || {}; const exam = !!opts.exam;
  let i = 0, ans = new Array(qs.length).fill(null), checked = new Array(qs.length).fill(false), t0 = Date.now(), timer, sel = null;
  const limit = 40*60;
  const record = (q, ok)=>{ const r = S.mcq[q.id] || {n:0, ok:0}; r.n++; if (ok) r.ok++; r.last = ok?1:0; S.mcq[q.id] = r; save(); IRStudy.logQuiz("mcq", ok); };
  box.innerHTML = `<div class="pq-panel pq-quiz"><div class="pq-qhead"><span>Question <b class="pq-readout" data-qn></b> of ${qs.length}</span>${exam?'<span class="pq-timer" data-t></span>':""}</div>
    <div class="pq-bar" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${qs.length}" data-bar><i></i></div>
    <p class="pq-qmod" data-mod></p><h2 class="pq-stem" tabindex="-1" id="pqstem${Date.now()}" data-stem></h2>
    <div class="pq-opts" role="radiogroup" data-opts></div>
    <div class="pq-actions"><button class="btn ghost" type="button" data-prev>Back</button><button class="btn" type="button" data-check>${exam?"Next question":"Check answer"}</button><button class="btn" type="button" data-next hidden>Next question</button></div>
    ${exam?"":`<p class="muted small pq-hint">Press A to D to choose and Enter to check.</p>`}
    <div class="pq-fb" aria-live="polite" aria-atomic="true" data-fb></div></div>`;
  const panel = box.firstElementChild, stem = q$(panel, "[data-stem]"), optsEl = q$(panel, "[data-opts]"), fb = q$(panel, "[data-fb]");
  const bCheck = q$(panel, "[data-check]"), bNext = q$(panel, "[data-next]"), bPrev = q$(panel, "[data-prev]");
  optsEl.setAttribute("aria-labelledby", stem.id);
  bPrev.hidden = !exam;
  const done = ()=>checked[i];
  const paintSel = ()=>{ [...optsEl.children].forEach((o,k)=>{ o.setAttribute("aria-checked", String(sel===k)); o.tabIndex = (sel===k || (sel===null && k===0)) ? 0 : -1; }); bCheck.disabled = !exam && sel===null; };
  const choose = (k, focus)=>{ if (done()) return; sel = k; ans[i] = k; paintSel(); if (focus) optsEl.children[k].focus(); };
  function show(first){
    const q = qs[i]; sel = ans[i]; fb.innerHTML = ""; bNext.hidden = true; bCheck.hidden = false;
    q$(panel, "[data-qn]").textContent = i+1;
    const bar = q$(panel, "[data-bar]"); bar.setAttribute("aria-valuenow", String(i)); const pct = (i/qs.length)*100; q$(bar, "i").style.width = pct + "%"; bar.style.setProperty("--full", pct ? (10000/pct) + "%" : "100%");
    q$(panel, "[data-mod]").textContent = secName(q.section);
    stem.textContent = q.stem;
    optsEl.innerHTML = q.options.map((o,k)=>`<button type="button" class="pq-opt" role="radio" aria-checked="false" data-k="${k}"><span class="pq-l" aria-hidden="true">${"ABCD"[k]}</span><span class="pq-ot"><span class="pq-sr">Option ${"ABCD"[k]}. </span>${esc(o)}</span></button>`).join("");
    [...optsEl.children].forEach((o,k)=>o.onclick=()=>choose(k));
    bPrev.disabled = i===0;
    if (exam) bCheck.textContent = i===qs.length-1 ? "Finish exam" : "Next question";
    if (checked[i]) revealed(q, true);
    paintSel();
    if (first && opts.mini) stem.focus({preventScroll:true});
    else { stem.focus({preventScroll:true}); const sc = opts.scroller; if (sc) toTop(sc); else panel.scrollIntoView({block:"nearest", behavior: reduceMotion()?"auto":"smooth"}); }
  }
  function revealed(q, silent){
    const k = ans[i], ok = k===q.answer; checked[i] = true;
    [...optsEl.children].forEach((o,j)=>{ o.disabled = true; o.classList.toggle("right", j===q.answer); o.classList.toggle("wrong", j===k && !ok);
      if (j===q.answer || (j===k && !ok)) o.querySelector(".pq-ot").insertAdjacentHTML("beforeend", `<span class="pq-tag">${j===q.answer ? (j===k ? "Your answer, correct" : "Correct answer") : "Your answer"}</span>`); });
    fb.innerHTML = `<div class="pq-box ${ok?"ok":"no"}"><h3>${ok?"Correct":"Not quite"}</h3><p>${esc(q.explain)}</p>${srcLine(q)}</div>`;
    bCheck.hidden = true; bNext.hidden = false; bNext.textContent = i===qs.length-1 ? "See results" : "Next question";
    if (!silent) bNext.focus();
  }
  const check = ()=>{ if (sel===null || done()) return; const q = qs[i]; record(q, sel===q.answer); revealed(q); };
  const advance = ()=>{ if (i===qs.length-1) return finish(); i++; show(); };
  bCheck.onclick = ()=>{ if (exam) advance(); else check(); };
  bNext.onclick = advance;
  bPrev.onclick = ()=>{ if (i>0) { i--; show(); } };
  if (exam) { const t = q$(panel, "[data-t]"); const tick = ()=>{ const left = Math.max(0, limit - Math.round((Date.now()-t0)/1000)); t.textContent = `${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`; t.setAttribute("aria-label", `${Math.floor(left/60)} minutes left`); if (!left) { clearInterval(timer); finish(); } }; tick(); timer = setInterval(()=>{ if (!panel.isConnected) return clearInterval(timer); tick(); }, 1000); }
  bindKeys(panel, e=>{
    const k = "abcd".indexOf(e.key.toLowerCase()); const t = e.target;
    if (e.key.length===1 && k>=0 && k<qs[i].options.length && !(t && t.tagName==="A")) { if (!done()) { choose(k, true); e.preventDefault(); } return; }
    if (e.key==="ArrowDown" || e.key==="ArrowRight" || e.key==="ArrowUp" || e.key==="ArrowLeft") { if (t && t.classList && t.classList.contains("pq-opt") && !done()) { e.preventDefault(); const d = (e.key==="ArrowDown"||e.key==="ArrowRight") ? 1 : -1, n = qs[i].options.length; choose(((sel===null?0:sel)+d+n)%n, true); } return; }
    if (e.key==="Enter") { if (t && t.tagName==="BUTTON" && !t.classList.contains("pq-opt")) return; if (t && t.tagName==="A") return; e.preventDefault();
      if (exam) { if (sel!==null) advance(); } else if (done()) advance(); else if (sel!==null) check(); }
  });
  function finish(){ clearInterval(timer); if (keyFn) { document.removeEventListener("keydown", keyFn); keyFn = null; }
    if (exam) qs.forEach((qq,k)=>{ if (ans[k]!=null) record(qq, ans[k]===qq.answer); });
    const right = qs.map((q,k)=>ans[k]===q.answer), score = right.filter(Boolean).length, pct = Math.round(score/qs.length*100);
    if (window.radysseyEvent) radysseyEvent(exam ? "ir-exam-finished" : "ir-quiz-finished");
    const mins = Math.max(1, Math.round((Date.now()-t0)/60000));
    const per = {}; qs.forEach((q,k)=>{ const p = per[q.section] = per[q.section] || {n:0, ok:0}; p.n++; if (right[k]) p.ok++; });
    const rows = Object.keys(per).map(key=>({key, ...per[key], pct: Math.round(per[key].ok/per[key].n*100)})).sort((a,b)=>a.pct-b.pct || b.n-a.n);
    const wrongIdx = qs.map((q,k)=>k).filter(k=>!right[k]);
    const revItem = (k, showRight) => { const q = qs[k]; return `<li class="pq-ri"><b>${esc(q.stem)}</b><p>${right[k] ? "Correct: " : "Answer: "}${esc(q.options[q.answer])}</p>${!right[k] ? `<p class="muted">${ans[k]!=null ? "You chose " + esc(q.options[ans[k]]) + "." : "You skipped this one."}</p>` : ""}<p>${esc(q.explain)}</p>${srcLine(q)}</li>`; };
    const weakRow = !opts.mini && rows[0] && rows[0].pct<100 ? rows[0] : null;
    box.innerHTML = `<div class="pq-panel pq-debrief"><h2 tabindex="-1" data-h>${exam?"Exam finished":"Set complete"}</h2>
      <div class="pq-score"><span class="pq-big">${score}<small>/${qs.length}</small></span><span class="pq-pct">${pct}% in ${mins} min</span></div>
      ${opts.mini ? "" : `<h3>Accuracy by module</h3><ul class="pq-bars">${rows.map(r=>`<li><span>${esc(secName(r.key))}</span><span class="pq-readout">${r.ok} of ${r.n}</span><span class="pq-bar" role="img" aria-label="${r.pct} percent"><i style="width:${r.pct}%"></i></span></li>`).join("")}</ul>`}
      ${weakRow ? `<div class="pq-sugg"><p>Your weakest module in this set was <b>${esc(secName(weakRow.key))}</b> (${weakRow.ok} of ${weakRow.n}). A short drill there will help most.</p><button type="button" class="btn sm" data-drill>Drill ${esc(secName(weakRow.key))}</button></div>` : ""}
      <div class="pq-actions">${wrongIdx.length ? `<button type="button" class="btn" data-rev aria-expanded="false">Review my mistakes (${wrongIdx.length})</button>` : `<span class="good">No mistakes in this set.</span>`}${opts.mini ? `<button type="button" class="btn ghost" data-again>Three more</button>` : `<button type="button" class="btn ghost" data-new>New set</button>`}${exam ? `<button type="button" class="btn ghost" data-all>Show every question</button>` : ""}</div>
      <ol class="pq-review" data-list hidden></ol></div>`;
    const dp = box.firstElementChild, h = q$(dp, "[data-h]"), list = q$(dp, "[data-list]");
    h.focus({preventScroll:true}); if (opts.scroller) toTop(opts.scroller); else dp.scrollIntoView({block:"nearest"});
    const showList = idx=>{ list.innerHTML = idx.map(k=>revItem(k)).join(""); list.hidden = false; list.scrollIntoView({block:"nearest", behavior: reduceMotion()?"auto":"smooth"}); };
    const br = q$(dp, "[data-rev]"); if (br) br.onclick = ()=>{ const open = br.getAttribute("aria-expanded")==="true"; if (open) { list.hidden = true; br.setAttribute("aria-expanded","false"); } else { br.setAttribute("aria-expanded","true"); showList(wrongIdx); } };
    const ba = q$(dp, "[data-all]"); if (ba) ba.onclick = ()=>showList(qs.map((q,k)=>k));
    const bn = q$(dp, "[data-new]"); if (bn) bn.onclick = ()=>opts.restart && opts.restart();
    const bd = q$(dp, "[data-drill]"); if (bd) bd.onclick = ()=>{ if (opts.drill) opts.drill(weakRow.key); else location.hash = "#/quiz?s=" + weakRow.key; };
    const bm = q$(dp, "[data-again]"); if (bm) bm.onclick = ()=>opts.restart && opts.restart();
    if (opts.mini) dp.insertAdjacentHTML("beforeend", `<p class="small"><a href="#/quiz?s=${qs[0].section}">Full ${esc(secName(qs[0].section))} quiz</a></p>`);
  }
  show(true);
}
IRStudy.miniQuiz = function(host, sec, n, topic){
  const draw = ()=>{ const qs = shuffle(IR_MCQ.filter(q=>q.section===sec && (!topic || q.t===topic))).slice(0, n||3); if (topic && !qs.length) { host.innerHTML = ""; return; }
    host.innerHTML = `<div class="miniq pq">${topic ? "<h2>Quick check</h2>" : ""}<div></div></div>`;
    if (!qs.length) { q$(host, ".miniq > div").innerHTML = `<p class="muted">No questions for this module yet.</p>`; return; }
    runQuiz(q$(host, ".miniq > div"), qs, {mini:true, restart:draw}); };
  draw();
};

/* ---------------- flashcards (SM-2) ---------------- */
IRStudy.renderCards = function(host){
  toTop(host);
  const secs = window.IR_SECTIONS, studied = IRStudy.studiedModules();
  host.innerHTML = `<div class="page pq"><div class="pq-panel" data-start><h1>Flashcards</h1>
   <div class="pq-due"><span class="pq-big" data-dn>0</span><span data-dtext></span></div>
   <p class="muted" data-dsub></p>
   <div data-nostudy hidden class="pq-sugg"><p>You have not studied a module yet, so nothing is due. Start with the basics, or include every module.</p><div class="row"><button type="button" class="btn" data-safe>Start with Safe procedures</button><button type="button" class="btn ghost" data-incl>Include all modules</button></div></div>
   <fieldset class="pq-fs"><legend>Modules</legend><div class="pq-chips" data-chips>${chipsHtml(secs, studied, s=>{ const d = today(); return IR_CARDS.filter(c=>c.section===s.key && (!S.cards[c.id] || S.cards[c.id].due <= d)).length + " available"; })}</div>
    <div class="row"><button type="button" class="btn ghost sm" data-all>Include all modules</button><button type="button" class="btn ghost sm" data-studied>Only studied</button></div></fieldset>
   <div class="pq-startrow"><button class="btn" type="button" data-go>Study due cards</button><button class="btn ghost" type="button" data-cram>Practise every card in these modules</button></div><p class="pq-msg" role="status" data-msg></p>
   <p class="muted small">New cards are capped at ${NEW_PER_DAY} a day. Practising every card ignores the schedule.</p></div><div data-c></div></div>`;
  const chips = q$(host, "[data-chips]"), box = q$(host, "[data-c]"), start = q$(host, "[data-start]"), msg = q$(host, "[data-msg]");
  const update = ()=>{ const sel = chosenChips(chips), qd = IRStudy.cardQueue(sel), n = qd.all.length;
    q$(host, "[data-dn]").textContent = n;
    const all = sel.length === secs.length;
    q$(host, "[data-dtext]").textContent = n===1 ? ` card due today${all ? " (all modules)" : sel.length ? ", from the modules you chose" : ""}` : ` cards due today${all ? " (all modules)" : sel.length ? ", from the modules you chose" : ""}`;
    if (!all && sel.length && sel.length===studied.length && sel.every(k=>studied.includes(k))) q$(host, "[data-dtext]").textContent = ` ${n===1?"card":"cards"} due today, from modules you have studied`;
    q$(host, "[data-dsub]").textContent = sel.length ? `${qd.reviews.length} to review and ${qd.fresh.length} new. ${qd.left} of today's ${NEW_PER_DAY} new cards left.` : (studied.length ? "No modules chosen." : "");
    q$(host, "[data-nostudy]").hidden = !!studied.length || !!sel.length;
    q$(host, "[data-go]").disabled = !n; msg.textContent = ""; };
  wireChips(chips, update); update();
  const setSel = keys=>{ chips.querySelectorAll(".pq-chip").forEach(b=>b.setAttribute("aria-pressed", String(keys.includes(b.dataset.m)))); update(); };
  q$(host, "[data-all]").onclick = ()=>setSel(secs.map(s=>s.key));
  q$(host, "[data-incl]").onclick = ()=>setSel(secs.map(s=>s.key));
  q$(host, "[data-studied]").onclick = ()=>setSel(studied);
  q$(host, "[data-safe]").onclick = ()=>{ setSel(["safe"]); run(false); };
  q$(host, "[data-go]").onclick = ()=>run(false);
  q$(host, "[data-cram]").onclick = ()=>run(true);
  function run(cram){
    const sel = chosenChips(chips); if (!sel.length) { msg.textContent = "Pick at least one module."; return; }
    let deck = shuffle(cram ? IR_CARDS.filter(c=>sel.includes(c.section)) : IRStudy.cardQueue(sel).all);
    if (!deck.length) { msg.textContent = "Nothing due in these modules."; return; }
    start.hidden = true; let i = 0, flipped = false, reviewed = 0;
    const finish = ()=>{ if (keyFn) { document.removeEventListener("keydown", keyFn); keyFn = null; }
      const rest = IRStudy.cardQueue(sel).all.length;
      box.innerHTML = `<div class="pq-panel"><h2 tabindex="-1" data-h>Session done</h2><p>You reviewed ${reviewed} ${reviewed===1?"card":"cards"}. ${cram ? "" : rest ? `${rest} more ${rest===1?"is":"are"} due today.` : "Nothing else is due today. Come back tomorrow."}</p><div class="pq-actions"><button type="button" class="btn" data-back>Back to flashcards</button><a class="btn ghost" href="#/quiz">Practice questions</a></div></div>`;
      q$(box, "[data-h]").focus(); toTop(host); q$(box, "[data-back]").onclick = ()=>IRStudy.renderCards(host); };
    const show = ()=>{ if (i>=deck.length) return finish();
      const c = deck[i]; flipped = false; const left = deck.length - i;
      box.innerHTML = `<div class="pq-panel pq-fc"><div class="pq-qhead"><span><b class="pq-readout">${left}</b> ${left===1?"card":"cards"} left</span><span>${esc(secName(c.section))}</span></div>
        <div class="pq-bar" role="progressbar" aria-label="Session progress" aria-valuemin="0" aria-valuemax="${deck.length}" aria-valuenow="${i}"><i style="width:${i/deck.length*100}%;--full:${i?10000/(i/deck.length*100):100}%"></i></div>
        <div class="pq-card" tabindex="-1" data-card><span class="pq-side">Question</span><span class="pq-txt" data-front>${esc(c.front)}</span>
          <div class="pq-ans" aria-live="polite" data-ans></div></div>
        <div class="pq-actions" data-act><button type="button" class="btn" data-flip>Show answer</button></div>
        <p class="muted small pq-hint">Press Space to show the answer, then 1 to 4 to grade.</p><div data-src></div></div>`;
      const card = q$(box, "[data-card]"), act = q$(box, "[data-act]");
      const grade = g=>{ const r = S.cards[c.id] || {ef:2.5, iv:0, reps:0}; const isNew = !S.cards[c.id];
        if (g<3){ r.reps = 0; r.iv = 0; deck.push(c); } else { r.reps++; r.iv = r.reps===1?1:r.reps===2?6:Math.round(r.iv*r.ef); r.ef = Math.max(1.3, r.ef + 0.1 - (5-g)*(0.08+(5-g)*0.02)); }
        r.due = today() + r.iv; S.cards[c.id] = r; if (isNew) daily().newIds.push(c.id); save(); reviewed++; i++; show(); };
      const flip = ()=>{ if (flipped) return; flipped = true; card.classList.add("back"); card.querySelector(".pq-side").textContent = "Answer";
        q$(card, "[data-ans]").innerHTML = `<span class="pq-txt pq-bk">${esc(c.back)}</span>`;
        q$(box, "[data-src]").innerHTML = `<p class="muted small srcline">${window.IRCite(c.refs, {kind:"c", id:c.id})} ${report(c.id, "flashcard " + c.id)}</p>`;
        act.className = "pq-grades"; act.setAttribute("role","group"); act.setAttribute("aria-label","How well did you know it?");
        act.innerHTML = [["Again",0],["Hard",3],["Good",4],["Easy",5]].map((b,k)=>`<button type="button" class="pq-grade" data-g="${b[1]}"><b>${b[0]}</b><span>${fmtIv(nextIv(c, b[1]))}</span><kbd class="pq-sr">Key ${k+1}</kbd></button>`).join("");
        act.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>grade(+b.dataset.g));
        card.focus({preventScroll:true}); };
      q$(box, "[data-flip]").onclick = flip;
      bindKeys(card, e=>{ const t = e.target; const onCtl = t && (t.tagName==="BUTTON" || t.tagName==="A");
        if ((e.code==="Space" || e.key===" " || e.key==="Enter") && !flipped && !onCtl) { e.preventDefault(); flip(); }
        else if (flipped && /^[1-4]$/.test(e.key) && !(t && t.tagName==="A")) { e.preventDefault(); grade([0,3,4,5][+e.key-1]); } });
      q$(box, "[data-flip]").focus({preventScroll:true}); toTop(host);
    };
    show();
  }
};
})();
