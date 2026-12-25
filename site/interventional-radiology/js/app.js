/* Router, navigation, modules, sources page, search. The private study build adds a book viewer. */
(function(){
const SECS = window.IR_SECTIONS, main = document.getElementById("main"), nav = document.getElementById("nav"), burger = document.getElementById("burger");
/* Three.js and the drawn run are fetched when a page needs them, from the site's shared folder. */
const fetchJs = f => RadyTheme.load("assets/" + f);
window.IRLibs = () => Promise.all([window.THREE ? 0 : fetchJs("bench/three.min.js"), window.THREE && THREE.OrbitControls ? 0 : fetchJs("bench/orbit.js")]);
IRLibs.run = () => window.RadRun ? Promise.resolve() : fetchJs("run.js");
const esc = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/** A number and its unit stay on one line. */
const tight = h => h.replace(/(<[^>]*>)|(\d) (?=(?:°C|cm|mm|mL|µm|kg|mg|min|mmHg|Gy|F|G|h|s|W)(?![\w]))/g, (m, tag, d) => tag || d + "\u00a0");
const strip = h => h.replace(/<[^>]+>/g," ").replace(/&(lt|gt|amp|nbsp);/g,(_,k)=>({lt:"<",gt:">",amp:"&",nbsp:" "}[k])).replace(/\s+/g," ").normalize("NFD").replace(/[̀-ͯ]/g,"");
/* The public build (radyssey.com) cites sources (js/sources.js) and has no book material. The private study build
   adds book pages, figures, real runs and page numbers (js/pages.js, js/private.js, js/dsa_figs.js). */
const PRIV = !!window.IR_PRIVATE, REAL = (window.IR_DSA||[]).length > 0;
const BOOK = [588, 649];
const PG = window.IR_PAGES || {t:{}};
const TRACKS = window.IR_TRACKS || [];
const SUT_MOD = {intro:"safe", tools:"kit", angio:"access", arterial:"bleeding", venous:"venous", lymph:"venous", hepatobiliary:"biliary", onc:"onc", gu:"gu", lines:"lines"}; /* private Sutton boxes use the old section keys */
const sutFor = key => (window.IR_SUTTON||[]).filter(x=>(SUT_MOD[x.section]||x.section)===key);
const EDU = "For education only, not clinical advice.";
const report = (id, label) => `<a class="report" href="${window.IRReport(id, label)}">Report an error</a>`;
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmtRev = r => r ? MONTHS[+r.slice(5,7)-1] + " " + r.slice(0,4) : "";
const WTITLE = window.IR_TOOLS = {npo:"Fasting check",checklist:"Pre-procedure checklist",bleedrisk:"Bleeding-risk checker",sizer:"Device size converter",wires:"Guidewire gallery",catheters:"Catheter shapes",balloon:"Balloon angioplasty bench",stent:"Stent sizing & crush test",embolic:"Embolic agent chooser",femoral:"Femoral puncture simulator",barbeau:"Barbeau test",rates:"Injection rates",dsa:"Renal DSA phases",landmarks:"Vertebral level quiz",celiac:"Coeliac axis variants",pelvic:"Internal iliac divisions",giflow:"GI bleed pathway",endoleak:"Endoleak explorer",tasc:"TASC-II classifier",tpa:"tPA infusion monitor",compress:"Venous compression syndromes",ivcfilter:"IVC filter placement",lymph:"Lymphatic map",tdesteps:"Thoracic duct embolisation",ptcsteps:"Biliary drainage steps",chole:"Cholecystostomy routes",hvpg:"Portal pressure calculator",collaterals:"Portosystemic collaterals",tips:"TIPS step by step",brto:"BRTO step by step",ablation:"Ablation zone simulator",tace:"TACE vs TARE checker",brodel:"Nephrostomy & Brödel's line",dialysis:"Dialysis access decoder",linechooser:"Venous access chooser",picc:"PICC vein picker",gtube:"Gastrostomy steps"};

/* practice that goes with each topic: real angiograms, simulator presets and guided cases */
const PRACTICE = {
  rates:[["Simulator: try different rates in the coeliac trunk","#/dsa?m=sim&c=celiac"],["Case: get a diagnostic coeliac run","#/dsa?m=sim&case=rate"]],
  reading:[["Real runs: the four renal phases","#/dsa?f=p598_0"],["Simulator: watch a renal run phase by phase","#/dsa?m=sim&c=rrenal"],["Case: fix a motion artefact","#/dsa?m=sim&case=motion"]],
  landmarks:[["Simulator: abdominal aortogram","#/dsa?m=sim&c=abd"]],
  celiac:[["Real run: coeliac axis","#/dsa?f=p599_0"],["Simulator: coeliac run","#/dsa?m=sim&c=celiac"]],
  sma:[["Real run: SMA and IMA","#/dsa?f=p601_3"],["Simulator: SMA run with portal return","#/dsa?m=sim&c=sma"],["Simulator: IMA run","#/dsa?m=sim&c=ima"]],
  pelvic:[["Real run: pelvis","#/dsa?f=p603_0"],["Simulator: pelvic run","#/dsa?m=sim&c=aortabif"],["Simulator: internal iliac run","#/dsa?m=sim&c=riia"]],
  trauma:[["Case: open the aortic arch","#/dsa?m=sim&case=arch"]],
  pelvictrauma:[["Simulator: internal iliac run with extravasation","#/dsa?m=sim&c=riia"]],
  hemoptysis:[["Simulator: bronchial artery run","#/dsa?m=sim&c=rbronch"]],
  ob:[["Simulator: internal iliac run","#/dsa?m=sim&c=riia"]],
  gibleed:[["Case: find the lower GI bleed","#/dsa?m=sim&case=bleed"],["Simulator: SMA run","#/dsa?m=sim&c=sma"]],
  mesischemia:[["Simulator: SMA run","#/dsa?m=sim&c=sma"]],
  visceral:[["Case: which renal artery is narrowed?","#/dsa?m=sim&case=ras"],["Simulator: splenic artery run","#/dsa?m=sim&c=splenic"]],
  upperlimb:[["Real runs: arm and hand","#/dsa?f=p616_0"],["Simulator: left subclavian run","#/dsa?m=sim&c=lsubcl"]],
  lowerlimb:[["Real runs: leg runoff","#/dsa?f=p618_0"],["Simulator: runoff (add an SFA stenosis, then time–density curves)","#/dsa?m=sim&c=rcfa"]],
  portal:[["Case: indirect portography","#/dsa?m=sim&case=portal"]],
  tace:[["Simulator: common hepatic artery run","#/dsa?m=sim&c=cha"]],
  tare:[["Simulator: common hepatic artery run","#/dsa?m=sim&c=cha"]],
  renalmass:[["Simulator: renal run","#/dsa?m=sim&c=rrenal"]],
  uae:[["Simulator: internal iliac run","#/dsa?m=sim&c=riia"]],
  pae:[["Simulator: internal iliac run","#/dsa?m=sim&c=riia"]]
};
function practiceRow(key, t){ const p = (PRACTICE[t.id]||[]).filter(([,h])=>REAL || !/[?&]f=/.test(h)); if (!p.length) return ""; return `<div class="practice"><b>Practise this</b>${p.map(([l,h])=>`<a class="chip" href="${h}">${esc(l)}</a>`).join("")}</div>`; }
/* ---------- nav ---------- */
const TICK = '<svg class="tk" viewBox="0 0 16 16" role="img" aria-label="learned"><path d="M3 8.5l3.2 3.2L13 5"/></svg>';
const allDone = () => SECS.reduce((a,s)=>a+IRStudy.sectionProgress(s)[0],0), allTopics = () => SECS.reduce((a,s)=>a+s.topics.length,0);
/* the menu: progress, the modules (only the current one is open), then what to practise and what to look up */
function buildNav(){
  const done = allDone(), total = allTopics(), wasOpen = (nav.querySelector(".ns[open]")||{dataset:{}}).dataset.k;
  const link = (r, href, label, more) => `<a href="${href}" data-r="${r}">${label}${more||""}</a>`;
  nav.innerHTML = `<div class="navtop"><a class="ctitle" href="#/">Interventional radiology</a>${PRIV?"<small>Study copy</small>":""}<p class="navdone">${done} of ${total} done</p><div class="pbar" aria-hidden="true"><i style="width:${(total?done/total*100:0).toFixed(1)}%"></i></div></div>
   <div class="navsecs">${SECS.map((s,i)=>{ const tr = TRACKS.find(x=>x.key===s.track); const head = tr && (i===0 || SECS[i-1].track!==s.track) ? `<div class="navhead">${tr.title}</div>` : ""; const [l,t] = IRStudy.sectionProgress(s); return head + `<details class="ns room-ir" name="chapter" data-k="${s.key}"${wasOpen===s.key?" open":""}><summary><span class="nt">${s.title}</span><span class="np${l===t?" all":""}">${l} of ${t}</span></summary><a href="#/learn/${s.key}" data-t="${s.key}">Night call and overview</a>${s.topics.map(t=>`<a href="#/learn/${s.key}/${t.id}" data-t="${s.key}/${t.id}">${t.title}${IRStudy.isLearned(s.key+"/"+t.id)?TICK:""}</a>`).join("")}</details>`; }).join("")}
    <div class="navhead">Practise</div>${link("dsa","#/dsa","Run simulator")}${link("explorer","#/explorer","3D anatomy")}${link("tools","#/tools","Tools")}${link("quiz","#/quiz","Questions")}${link("cards","#/cards","Flashcards",'<span class="badge" id="due"></span>')}
    <div class="navhead">Look up</div>${link("numbers","#/numbers","Numbers to know")}${link("sources","#/sources","Sources")}${link("search","#/search","Search the course text")}${PRIV?link("book","#/book/588","Book pages"):""}</div>`;
  const due = IRStudy.dueCards().length; document.getElementById("due").textContent = due ? due + " due" : "";
  mark();
}
/* which line of the contents belongs to this page */
/* where the reader is. Pages that show one place of the course (the simulator, a case, the 3D anatomy) name it in IR_START */
const place = () => (location.hash || window.IR_START || "#/").slice(1);
function mark(){ const parts = (place().split("?")[0]).split("/").filter(Boolean), at = parts.slice(1,3).join("/");
  nav.querySelectorAll("a[data-r], a[data-t]").forEach(a=>{ const on = a.dataset.t ? parts[0]==="learn" && a.dataset.t === at : a.dataset.r === parts[0]; a.classList.toggle("on", on); on ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current"); });
  openNav(parts[0]==="learn" ? parts[1] : ""); const on = nav.querySelector("a.on"); if (on) on.scrollIntoView({block:"nearest"}); }
/* "/" goes to the search field of the page, or to the search page */
document.addEventListener("keydown", e=>{ if (e.key!=="/" || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; e.preventDefault(); const f = main.querySelector(".page input[type=search]"); if (f) f.focus(); else location.hash = "#/search"; });

/* ---------- the bar under the header: where am I, what comes before and after (as in the physics course) ---------- */
const where = document.getElementById("where"), crumbs = document.createElement("nav"), cpos = document.createElement("nav");
crumbs.className = "crumbs"; crumbs.setAttribute("aria-label","You are here"); cpos.className = "cpos"; cpos.setAttribute("aria-label","Before and next"); where.before(crumbs); where.after(cpos);
const PLACE = {dsa:"Run simulator", explorer:"3D anatomy", quiz:"Questions", cards:"Flashcards", numbers:"Numbers to know", tools:"Tools", sources:"Sources", search:"Search", book:"Book pages"};
const lowFirst = x => /^[A-Z][a-z]/.test(x) ? x[0].toLowerCase()+x.slice(1) : x;
function setBar(parts){
  const home = ["#/", "Interventional radiology"]; let trail = [], here = home[1], pv = null, nx = null, pos = "";
  if (parts.length) { trail = [home]; here = PLACE[parts[0]] || "Not found"; }
  const s = parts[0]==="learn" && SECS.find(x=>x.key===parts[1]);
  if (s) { const k = s.topics.findIndex(x=>x.id===parts[2]);
    if (k < 0) { const i = SECS.indexOf(s), a = SECS[i-1], b = SECS[i+1]; here = s.title; if (a) pv = ["#/learn/"+a.key, a.title]; if (b) nx = ["#/learn/"+b.key, b.title]; pos = `${i+1} of ${SECS.length}`; }
    else { const all = flat(), i = all.findIndex(([,y])=>y===s.topics[k]), a = all[i-1], b = all[i+1]; trail.push(["#/learn/"+s.key, s.title]); here = s.topics[k].title; if (a) pv = [`#/learn/${a[0].key}/${a[1].id}`, a[1].title]; if (b) nx = [`#/learn/${b[0].key}/${b[1].id}`, b[1].title]; pos = `${k+1} of ${s.topics.length}`; } }
  const to = (x, c, word) => x ? `<a class="${c}" href="${x[0]}" title="${word}: ${esc(x[1])}" aria-label="${word}: ${esc(x[1])}"><span>${esc(x[1])}</span></a>` : "";
  crumbs.innerHTML = trail.map(([h,n])=>`<a href="${h}">${esc(n)}</a><i></i>`).join(""); where.textContent = here;
  cpos.innerHTML = pos ? `${to(pv,"pv","Before")}<b>${pos}</b>${to(nx,"nx","Next")}` : "";
}

function mountWidgets(root, to){
  RadyTheme.ranges(root);
  root.querySelectorAll(".widget[data-w]").forEach(el=>{ const f = IRW[el.dataset.w]; if (f) { try { f(el); RadyTheme.ranges(el); } catch(err){ el.innerHTML = `<p class="warn">Widget error: ${esc(err.message)}</p>`; console.error(err); } } else el.innerHTML = `<p class="warn">Missing widget ${el.dataset.w}</p>`; });
  root.querySelectorAll(".v3d").forEach(s=>{ s.title = "Show it in 3D"; s.tabIndex = 0; s.setAttribute("role","link"); const go = ()=>{ location.hash = to && IRStage.wide.matches && IRStage.items(to("").split("?")[0].split("/")[3]).some(x=>x.k==="vessels") ? to(s.dataset.v) : "#/explorer?v="+s.dataset.v; }; s.onclick = go; s.onkeydown = e=>{ if (e.key==="Enter") go(); }; });
}

/* ---------- pages ---------- */
const flat = () => SECS.flatMap(s => s.topics.map(t => [s, t]));
const bar = (n, of, label) => `<div class="pbar" role="img" aria-label="${esc(label)}"><i style="width:${(of ? Math.min(1, n/of)*100 : 0).toFixed(1)}%"></i></div>`;
/* the picture that stands for a topic or a module: the first device on its stage, else its vessels, else its tool */
const COVER = {safe:"closure", kit:"balloon", access:"access", anatomy:"v-landmarks", bleeding:"coils", ischemia:"evar", venous:"filter", portal:"tips", onc:"ablation", biliary:"bile", gu:"kidney", lines:"port"};
const coverOf = t => { const L = IRStage.items(t.id); return (L.find(x=>x.k==="model") || L.find(x=>x.k==="vessels") || L[0] || {}).pic; };
const img = p => p ? `<img src="${IRStage.pic(p)}" alt="" width="800" height="600" loading="lazy" onerror="this.style.visibility='hidden'">` : "";
const MARK = {done:'<svg class="mk" viewBox="0 0 20 20" role="img" aria-label="done"><circle class="f" cx="10" cy="10" r="9"/><path class="k" d="m6 10.4 2.7 2.7 5.3-5.8"/></svg>', part:'<svg class="mk" viewBox="0 0 20 20" role="img" aria-label="started"><circle class="s" cx="10" cy="10" r="8.2"/><path class="h" d="M10 1.8a8.2 8.2 0 0 1 0 16.4z"/></svg>', todo:'<svg class="mk" viewBox="0 0 20 20" role="img" aria-label="not done"><circle class="s" cx="10" cy="10" r="8.2"/></svg>'};

function home(){
  const total = allTopics(), done = allDone();
  const st = IRStudy.mcqStats(), due = IRStudy.dueCards().length;
  let lastL = null; try { lastL = JSON.parse(localStorage.getItem("ir-last")||"null"); } catch(e){}
  const cases = window.IRDSASIM ? IRDSASIM.CASES : [], cdone = window.IRDSASIM ? IRDSASIM.casesDone() : {};
  const nCase = cases.filter(c=>cdone[c.k]).length;
  const modDone = SECS.filter(s=>{ const [l,t] = IRStudy.sectionProgress(s); return t && l===t; }).length;
  const acc = st.seen ? Math.round(st.right/st.seen*100) : 0;
  const sec = k => SECS.find(s=>s.key===k);
  const modItem = (k, label) => { const s = sec(k); if (!s) return null; const [l,t] = IRStudy.sectionProgress(s); return {label, href:"#/learn/"+k, state:l===t?"done":l?"part":"todo", ty: l===t?"Module, done":`Module, ${l} of ${t} topics`}; };
  const caseItem = k => { const c = cases.find(x=>x.k===k); if (!c) return null; const d = !!cdone[k]; return {label:c.n, href:"#/dsa?m=sim&case="+k, state:d?"done":"todo", ty:d?"Simulator case, done":"Simulator case"}; };
  const qItem = (k, label) => { const s = sec(k); if (!s) return null; const q = IRStudy.mcqStats(k), need = Math.min(10, q.n); return {label, href:"#/quiz?s="+k, state:q.seen>=need?"done":q.seen?"part":"todo", ty:q.seen>=need?"Questions, done":`Questions, ${q.seen} of ${q.n} answered`}; };
  let explored = false; try { explored = !!localStorage.getItem("ir-explored"); } catch(e){}
  const DAYS = [
    ["Safe procedures and the kit", [modItem("safe","Safe procedures"), modItem("kit","The IR kit"), qItem("kit","Questions on the kit")]],
    ["Access and your first run", [modItem("access","Access and the angiogram"), caseItem("rate"), qItem("access","Questions on access")]],
    ["The anatomy you catheterise", [modItem("anatomy","Vascular anatomy for IR"), {label:"Open the 3D anatomy", href:"#/explorer", state:explored?"done":"todo", ty:explored?"3D explorer, opened":"3D explorer"}, qItem("anatomy","Questions on anatomy")]],
    ["On call: a bleeding patient", [modItem("bleeding","Bleeding"), caseItem("bleed"), qItem("bleeding","Questions on bleeding")]],
    ["Check yourself", [{label:"A 40-question exam across the course", href:"#/quiz", state:st.seen>=40?"done":st.seen?"part":"todo", ty:st.seen>=40?`Exam, ${st.seen} answered`:`Questions, ${st.seen} of 40 answered`}]]
  ].map(([title, items])=>({title, items:items.filter(Boolean)}));
  DAYS.forEach(d=>{ d.nd = d.items.filter(i=>i.state==="done").length; d.done = d.nd===d.items.length; });
  const cur = DAYS.findIndex(d=>!d.done), first = DAYS[cur] && DAYS[cur].items.find(i=>i.state!=="done");
  const reviewed = SECS.map(s=>s.reviewed).filter(Boolean).sort().pop();
  const at = (lastL && sec(lastL.key)) || SECS[0];
  const row = (s, i) => { const [l,t] = IRStudy.sectionProgress(s);
    return `<details class="chap room-ir" name="chaps" id="ch-${s.key}"${s===at?" open":""}><summary><span class="no">${i+1}</span><span class="ct"><b>${s.title}</b><small>${s.sub}</small></span><span class="cn">${l ? `${l} of ${t} done` : `${t} topics`}</span></summary>
     <div class="chin">${topicRows(s)}<p><a class="rbtn small" href="#/learn/${s.key}">Open the module and its night call</a></p></div></details>`; };
  const fold = (id, title, line, body) => `<details class="fold" id="${id}"><summary><b>${title}</b><small>${line}</small></summary><div class="fin">${body}</div></details>`;
  const tile = (href, title, line) => `<li><a href="${href}"><b>${title}</b><span>${line}</span></a></li>`;
  main.innerHTML = `<div class="page chome">
   <header class="chead"><div><h1>Interventional radiology</h1><p class="lead">Twelve modules for the first weeks of a rotation. Read a topic, work the device beside it, then test yourself.</p>
     <p class="go">${lastL ? `<a class="rbtn primary" href="#/learn/${lastL.key}${lastL.t?"/"+lastL.t:""}">Carry on: ${esc(lastL.title)}</a>` : `<a class="rbtn primary" href="${first?first.href:"#/learn/"+SECS[0].key}">Start with day 1</a>`}</p></div>
     <figure>${img("carm")}</figure></header>
   ${TRACKS.map(tr=>{ const ms = SECS.filter(s=>s.track===tr.key); if (!ms.length) return ""; return `<section class="track" aria-labelledby="tr-${tr.key}"><h2 id="tr-${tr.key}">${tr.title}</h2><div class="chaps">${ms.map(s=>row(s, SECS.indexOf(s))).join("")}</div></section>`; }).join("")}
   <section class="folds">${fold("plan", "A five-day plan", "The first week, about 40 minutes a day", `<ol class="week">${DAYS.map((d,i)=>`<li${i===cur?' class="now" aria-current="step"':""}><p class="dn">Day ${i+1}</p><h3>${d.title}</h3><ul>${d.items.map(it=>`<li>${MARK[it.state]}<a href="${it.href}">${esc(it.label)}</a><span>${esc(it.ty)}</span></li>`).join("")}</ul></li>`).join("")}</ol>`)}</section>
   <section aria-labelledby="pr"><h2 id="pr">Practise</h2><ul class="tiles">${tile("#/dsa","Run simulator","Place a catheter, acquire a run")}${tile("#/explorer","3D anatomy","Turn the vessels and name them")}${tile("#/tools","Tools",`${Object.keys(WTITLE).length} calculators and benches`)}${tile("#/quiz","Questions",`${IR_MCQ.length} questions, or a timed exam`)}${tile("#/cards","Flashcards",due?`${due} due today`:"Spaced repetition")}</ul></section>
   <section class="folds">${fold("today", "Run of the day", '<span id="streak">One question a day</span>', `<figure class="monitor"><canvas id="cv" role="img" aria-label="Simulated coeliac run"></canvas>
       <figcaption><span id="sub">Two minutes, one question</span><span id="pht">Ready</span><b id="tt">0.0 s</b></figcaption>
       <div class="phases" aria-hidden="true"><i id="mk"></i><span>Arteries</span><span>Organs</span><span>Portal vein</span></div>
       <div class="ask" aria-live="polite"><button class="rbtn" id="inj" type="button">Inject</button><div id="ask" hidden><p id="qq"></p><div class="opts" id="opts"></div><p class="why" id="why"></p></div></div></figure>`)}
    ${fold("record", "Your study record", `${done} of ${total} topics learned. Kept in this browser only`, `<dl class="rec"><div><dt>Topics learned</dt><dd>${done}<small> of ${total}</small></dd>${bar(done,total,`${done} of ${total} topics learned`)}</div><div><dt>Modules finished</dt><dd>${modDone}<small> of ${SECS.length}</small></dd>${bar(modDone,SECS.length,`${modDone} of ${SECS.length} modules finished`)}</div><div><dt>Simulator cases solved</dt><dd>${nCase}<small> of ${cases.length}</small></dd>${bar(nCase,cases.length,`${nCase} of ${cases.length} cases solved`)}</div>
       <div><dt>Questions answered</dt><dd>${st.seen}<small> of ${st.n}</small></dd>${bar(st.seen,st.n,`${st.seen} of ${st.n} questions answered`)}</div><div><dt>Right on the last try</dt><dd>${st.seen?acc+"%":"No answers yet"}</dd>${bar(st.seen?acc:0,100,st.seen?`${acc} percent correct`:"No answers yet")}</div><div><dt>Flashcards due today</dt><dd>${due}</dd></div></dl>
      <p class="row"><a class="rbtn small" href="#/cards">${due?`Review ${due} cards`:"Open the flashcards"}</a>${PRIV?`<button class="rbtn small" id="exp">Back up progress</button><label class="rbtn small">Restore backup<input type="file" accept=".json" id="imp" hidden></label>`:`<a class="rbtn small" href="../progress/">All progress, backup and reset</a>`}</p>`)}</section>
   ${searchForm("")}
   <p class="fine">Every claim cites a guideline, consensus statement or key paper, or says that it was not checked against one yet: see <a href="#/sources">Sources</a>. ${reviewed ? `Last reviewed ${fmtRev(reviewed)}. ` : ""}For education only, not clinical advice. ${PRIV?`Private study copy: book pages, figures and quotes come from your own PDF, for personal study. `:""}Bones, organs and major vessels in 3D: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan.${PRIV?"":` <a href="CREDITS.txt">Credits and licences</a>.`} ${report("atlas-home", "IR course")}</p></div>`;
  if (PRIV) { document.getElementById("exp").onclick = ()=>IRStudy.exportFile(); document.getElementById("imp").onchange = e=>{ const f = e.target.files[0]; if (f) IRStudy.importFile(f, ok=>{ alert(ok ? "Progress restored." : "That file is not a backup of this course."); buildNav(); home(); }); }; }
  wireSearch(); main.scrollTop = 0;
  // the run is fetched and drawn when its row is opened for the first time
  const today = document.getElementById("today"); today.addEventListener("toggle", ()=>{ if (today.open && !today.dataset.on) { today.dataset.on = "1"; IRLibs.run().then(dayRun).catch(e=>console.error(e)); } });
}
/* the topics of a module as numbered rows */
function topicRows(s, more){ return `<ol class="tlist">${s.topics.map((t,i)=>`<li><a href="#/learn/${s.key}/${t.id}"><span class="tn">${i+1}</span><span class="tt"><b>${t.title}</b>${more?`<small>${esc(more(t))}</small>`:""}</span>${IRStudy.isLearned(s.key+"/"+t.id)?TICK:""}</a></li>`).join("")}</ol>`; }
const searchForm = q => `<form class="find" role="search"><input type="search" name="q" value="${esc(q)}" placeholder="Search the course text" autocomplete="off" aria-label="Search the course text (press /)"><button class="rbtn" type="submit">Search</button></form>`;
function wireSearch(){ const f = main.querySelector("form.find"); if (f) f.onsubmit = e=>{ e.preventDefault(); location.hash = "#/search?q="+encodeURIComponent(f.q.value); }; }
/* Run of the day: one question about a simulated coeliac run, the same for everybody on one date. The streak counts each day once (localStorage ir-run-day). */
function dayRun(){
  const $ = id => document.getElementById(id), cv = $("cv"); if (!cv || !window.RadRun) return;
  const d = new Date(), key = d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
  const dayNo = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())/864e5);
  let seed = d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate(); const rnd = ()=>((seed = (seed*16807)%2147483647)/2147483647); rnd(); rnd();
  const PH = RadRun.QUIZ, kind = dayNo % 2 ? "phase" : "next", pick = kind==="phase" ? Math.floor(rnd()*4) : Math.floor(rnd()*3);
  const C = kind==="phase"
    ? {f:PH[pick], q:"Which phase is this frame?", ans:PH[pick][1], why:PH[pick][2]}
    : {f:PH[pick], q:"Which phase comes next after this frame?", ans:PH[pick+1][1], why:"This frame is "+PH[pick][1].toLowerCase()+". Next: "+PH[pick+1][2].charAt(0).toLowerCase()+PH[pick+1][2].slice(1)};
  let store = {date:"", streak:0}; try { const s = JSON.parse(localStorage.getItem("ir-run-day")||"null"); if (s && typeof s.streak==="number") store = s; } catch(e){}
  const dn = k => { const [y,m,dd] = k.split("-").map(Number); return Math.floor(Date.UTC(y, m-1, dd)/864e5); };
  let answered = store.date===key;
  const live = store.date && dayNo - dn(store.date) <= 1 ? store.streak : 0;
  const showStreak = n => $("streak").textContent = n ? n+(n===1?" day":" days")+" in a row" : "One question a day";
  showStreak(live); if (answered) $("sub").textContent = "Done today. Back tomorrow.";
  const run = RadRun.mount(cv, {onFrame(t){ $("tt").textContent = (t*RadRun.SEC).toFixed(1)+" s"; $("mk").style.left = (t*100).toFixed(1)+"%"; }, onEnd(){ ask(); }});
  $("inj").onclick = ()=>{ $("ask").hidden = true; $("inj").disabled = true; $("inj").textContent = "Injecting"; $("pht").textContent = "Watch the run"; run.play(); };
  function ask(){
    run.draw(C.f[0]); $("pht").textContent = "Your call"; $("inj").hidden = true;
    $("qq").textContent = C.q; $("why").textContent = "";
    $("opts").innerHTML = PH.map(p=>`<button type="button">${p[1]}</button>`).join("");
    $("opts").querySelectorAll("button").forEach(b=>b.onclick = ()=>{
      const ok = b.textContent===C.ans;
      $("opts").querySelectorAll("button").forEach(x=>{ x.disabled = true; if (x.textContent===C.ans) x.classList.add("ok"); });
      if (!ok) b.classList.add("no");
      $("pht").textContent = C.f[1];
      let msg = (ok ? "Right. " : "It is the "+C.ans.toLowerCase()+". ") + C.why;
      if (!answered) {
        answered = true; store = {date:key, streak:live+1};
        try { localStorage.setItem("ir-run-day", JSON.stringify(store)); } catch(e){}
        showStreak(store.streak); $("sub").textContent = "Done today. Back tomorrow.";
      }
      $("why").textContent = msg; $("inj").hidden = false; $("inj").disabled = false; $("inj").textContent = "Play it again";
    });
    $("ask").hidden = false;
  }
}

/* book figures assigned to topics: candidates = topics in the section whose page <= figure page; best caption/title word overlap wins */
let FIGMAP = null;
function figMap(){
  if (FIGMAP) return FIGMAP; FIGMAP = {};
  const words = s => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>3));
  (window.IR_FIGS||[]).forEach(f=>{
    const all = []; SECS.forEach(s=>s.topics.forEach(t=>{ const p = PG.t[t.id]; if (p && p <= f.page && f.page - p <= 3) all.push({sec:s, t, page:p}); }));
    if (!all.length) return; all.sort((a,b)=>a.page-b.page); const sec = all[all.length-1].sec;
    const cands = all.filter(x=>x.sec===sec).map(x=>Object.assign({}, x.t, {page:x.page}));
    const cw = words(f.cap);
    let best = cands[cands.length-1], bs = -1;
    cands.forEach(t=>{ const tw = words(t.title + " " + strip(t.html).slice(0,400)); let sc = 0; cw.forEach(w=>{ if (tw.has(w)) sc++; }); sc -= (f.page - t.page)*3; if (sc > bs) { bs = sc; best = t; } });
    (FIGMAP[sec.key+"/"+best.id] = FIGMAP[sec.key+"/"+best.id] || []).push(f);
  });
  return FIGMAP;
}
function figStrip(key, t){
  const fs = figMap()[key+"/"+t.id]; if (!fs) return "";
  return `<div class="figs" aria-label="Figures from the book">${fs.map(f=>`<figure data-fig="${f.id}"><img loading="lazy" src="book/fig/${f.id}.jpg" alt="Figure from book page ${f.page}"><figcaption>${esc(f.cap||"Book page "+f.page)}</figcaption></figure>`).join("")}</div>`;
}
function lightbox(id){
  const f = (window.IR_FIGS||[]).find(x=>x.id===id); if (!f) return;
  const dsa = (window.IR_DSA||[]).some(d=>d.id===id);
  const box = document.createElement("div"); box.className = "lightbox";
  box.innerHTML = `<div class="lb"><img src="book/fig/${id}.jpg" alt=""><p class="small">${esc(f.cap)}</p><div class="row"><label class="sw inline"><span>Book labels and arrows</span><input type="checkbox" data-l><i></i></label><span class="sp"></span>${dsa?`<a class="btn sm" href="#/dsa?f=${id}">Practise on this run</a>`:""}<a class="btn sm ghost" href="#/book/${f.page}">Book page ${f.page}</a><button class="btn sm ghost" data-x>Close</button></div></div>`;
  document.body.appendChild(box);
  const close = ()=>box.remove();
  box.addEventListener("click", e=>{ if (e.target===box || e.target.closest("[data-x]") || e.target.closest("a")) close(); });
  box.querySelector("[data-l]").onchange = e=>{ box.querySelector("img").src = `book/fig/${id}${e.target.checked?"_lab":""}.jpg`; };
  document.addEventListener("keydown", function k(e){ if (e.key==="Escape"){ close(); document.removeEventListener("keydown", k); } });
}

/* A module opens with its night call and the list of its topics; every topic has a page of its own: the stage (3D device, vessels, tool) and the text beside it. */
let here = null; // the topic page that is open: {id, stage}
function learn(key, topicId, params){
  const s = SECS.find(x=>x.key===key); if (!s) return notFound();
  const t = s.topics.find(x=>x.id===topicId); return t ? topicPage(s, t, params) : opening(s, topicId);
}
/* How the machine makes the picture, and dose, are taught in the physics course. Topics link there and do not repeat it. */
const PHYSICS = { "safe/prep": [["carm", "How a C-arm works, and where to stand"], ["protect:mode=room;src=carm;sh=apron;mx=100", "Protect yourself and others"]], "safe/consent": [["cells:mode=burn;where=skin;sk=20;wk=6;play=false", "Skin dose and skin injury"], ["dose", "Dose and its many names"]], "access/reading": [["carm:mode=dsa;inj=1", "How subtraction works"], ["carm:mode=dsa;move=2", "What motion does to it"]], "onc/tare": [["isotopes", "Where tracers come from"], ["protect:mode=shield;b=y;mat=Pb;mm=5;two=true", "Shielding the rays of Y-90"]] };
const physicsLinks = (key, t) => { const L = PHYSICS[key+"/"+t.id]; return L ? `<p class="phy">The physics behind it: ${L.map(([a, n]) => `<a href="../physics/#${a.replace(":", "?").replace(/;/g, "&")}">${n}</a>`).join(", ")}.</p>` : ""; };
function remember(s, t){ try { localStorage.setItem("radyssey:last", "\"ir\""); localStorage.setItem("ir-last", JSON.stringify({key:s.key, t: t ? t.id : null, title: `${s.title}${t ? ", " + t.title.charAt(0).toLowerCase() + t.title.slice(1) : ""}`})); } catch(e){} }
function opening(s, at){
  const key = s.key, sut = sutFor(key), idx = SECS.indexOf(s), next = SECS[idx+1], [l, n] = IRStudy.sectionProgress(s), todo = s.topics.find(t=>!IRStudy.isLearned(key+"/"+t.id));
  const doing = t => { const L = IRStage.items(t.id), m = L.filter(x=>x.k==="model").map(x=>lowFirst(x.t)), w = L.filter(x=>x.k==="tool").length, v = L.some(x=>x.k==="vessels"); const a = []; if (m.length) a.push("In 3D: "+m.join(", ")); if (v) a.push(m.length ? "vessels" : "In 3D: the vessels"); if (w) a.push(w===1 ? "a tool to try" : w+" tools to try"); const x = a.join(", "); return x.charAt(0).toUpperCase() + x.slice(1); };
  const go = todo ? [`#/learn/${key}/${todo.id}`, (l ? "Next topic: " : "First topic: ") + lowFirst(todo.title)] : next ? [`#/learn/${next.key}`, "Next module: " + lowFirst(next.title)] : ["#/quiz", "Next: questions from all modules"];
  const fold = (id, title, line, body) => `<details class="fold" id="${id}"><summary><b>${title}</b><small>${line}</small></summary><div class="fin">${body}</div></details>`;
  main.innerHTML = `<div class="page opening">
   <header class="mhead"><h1>${s.title}</h1><p class="lead">${s.sub}</p><p class="count">${l} of ${n} topics learned</p><p class="go"><a class="rbtn primary" href="${go[0]}">${go[1]}</a></p></header>
   <div class="mcols"><section class="mtopics" aria-labelledby="tl"><h2 id="tl">Topics</h2>${topicRows(s, doing)}</section>
    <div data-oncall></div></div>
   <div class="folds">
    ${s.intro?fold("t-about", "What this module is for", "Why it matters on a rotation", `<div class="scenario">${s.intro}</div>`):""}
    ${(s.numbers||[]).length?fold("t-numbers", "Numbers to know", `${s.numbers.length} figures with their sources`, `<table class="t"><tbody>${s.numbers.map(x=>`<tr><th scope="row">${esc(x.label)}</th><td><b>${esc(x.value)}</b></td><td>${window.IRCite(x.refs)}</td></tr>`).join("")}</tbody></table>`):""}
    ${sut.length?fold("t-sutton", "From Sutton: extra points", "Older textbook, paraphrased", `<p class="muted">Paraphrased from <i>Sutton, Textbook of Radiology and Imaging</i>. Older text; points marked "older practice" differ from current guidance.</p><div class="sutton">${sut.map(x=>`<details><summary><b>${esc(x.topic)}</b> <span class="muted">${esc(x.src)}</span></summary><ul>${x.points.map(p=>`<li>${esc(p)}</li>`).join("")}</ul></details>`).join("")}</div>`):""}
   </div>
   <section id="t-check"><h2>Quick check of the whole module</h2><div data-mq></div></section>
   <p class="fine">${n} topics, ${IRStudy.mcqStats(key).n} questions. ${s.reviewed?`Last reviewed ${fmtRev(s.reviewed)}.`:""}</p></div>`;
  try { if (window.IROnCall) IROnCall.render(main.querySelector("[data-oncall]"), s); } catch(err){ console.error(err); }
  IRStudy.miniQuiz(main.querySelector("[data-mq]"), key, 3); remember(s);
  const el = at && document.getElementById("t-"+at); if (el) { if (el.tagName==="DETAILS") el.open = true; setTimeout(()=>el.scrollIntoView({behavior:"instant", block:"start"}), 30); } else main.scrollTop = 0;
}
function topicPage(s, t, P){
  const key = s.key, id = key+"/"+t.id, all = flat(), k = all.findIndex(([,y])=>y===t), b = all[k+1], wide = IRStage.wide.matches, sel = P.get("s"), state = window.RdyBench ? RdyBench.parse(P.toString()) : {}; if (P.get("v")) state.v = P.get("v");
  const after = b ? [`#/learn/${b[0].key}${b[0]===s?"/"+b[1].id:""}`, "Next: " + lowFirst(b[0]===s ? b[1].title : b[0].title)] : ["#/quiz", "Next: questions from all modules"];
  const extra = practiceRow(key, t) + physicsLinks(key, t) + figStrip(key, t), has = [practiceRow(key, t) && "Simulator", physicsLinks(key, t) && "physics", figStrip(key, t) && "figures"].filter(Boolean).join(", ");
  main.innerHTML = `<div class="lab irlab"><section class="lab-stage" aria-label="On the stage" hidden></section>
   <section class="lab-text"><div class="lab-tabs" role="tablist" aria-label="Beside the stage" hidden><button type="button" role="tab" aria-selected="true" data-p="read">Read</button><button type="button" role="tab" aria-selected="false" data-p="words">Steps and parts</button></div>
    <article class="read" tabindex="0"><p class="crumb"><a href="#/learn/${key}">${s.title}</a></p><h1>${t.title}</h1><div class="lab-cards"></div><div class="tb">${tight(t.html)}</div>
     <div data-mq></div>
     ${extra?`<details class="fold more"><summary><b>More on this topic</b><small>${has.charAt(0).toUpperCase()+has.slice(1)}</small></summary><div class="fin">${extra}</div></details>`:""}
     <div class="tsrc"><span>Sources</span> ${window.IRCite(t.refs, {kind:"t", id:t.id})}${s.reviewed?`<span>Reviewed ${fmtRev(s.reviewed)}.</span>`:""} ${report(id, t.title)} <span>${EDU}</span></div></article>
    <div class="lab-words" hidden></div>
    <div class="pfoot"><label class="learned"><input type="checkbox" data-l="${id}" ${IRStudy.isLearned(id)?"checked":""}><span>Learned</span></label><a class="rbtn primary" href="${after[0]}">${after[1]}</a></div></section></div>`;
  const stageEl = main.querySelector(".lab-stage"), read = main.querySelector(".read"), words = main.querySelector(".lab-words"), tabs = main.querySelector(".lab-tabs");
  const side = p => { read.hidden = p==="words"; words.hidden = p!=="words"; tabs.querySelectorAll("button").forEach(x=>{ const on = x.dataset.p===p; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; }); };
  tabs.querySelectorAll("button").forEach(x=>x.onclick = ()=>side(x.dataset.p)); tabs.onkeydown = e=>{ if (e.key==="ArrowLeft"||e.key==="ArrowRight") { const x = [...tabs.children].find(y=>y.getAttribute("aria-selected")!=="true"); x.focus(); x.click(); } };
  // on a wide window the tools stand on the stage, each behind its tab; on a phone they stand in the text
  if (wide) { const onStage = new Set(IRStage.items(t.id).map(x=>x.w)); read.querySelectorAll(".widget[data-w]").forEach(w=>{ if (onStage.has(w.dataset.w)) w.remove(); }); }
  mountWidgets(read, v => `#/learn/${id}?s=v&v=${v}`);
  here = {id, stage: IRStage.mount(wide ? stageEl : main.querySelector(".lab-cards"), t.id, sel, state, {words, tell:()=>side("words"), pick:x=>{ history.replaceState(null, "", `#/learn/${id}?s=${x}`); here.stage.show(x); }, kind:x=>{ tabs.hidden = x!=="model"; if (x!=="model") side("read"); }})};
  if (window.IRLinks) IRLinks(read.querySelector(".tb"), id, t.id);
  read.querySelectorAll("[data-fig]").forEach(f=>f.onclick=()=>lightbox(f.dataset.fig));
  IRStudy.miniQuiz(read.querySelector("[data-mq]"), key, 3, t.id); remember(s, t);
  main.querySelectorAll("[data-l]").forEach(cb=>cb.onchange=()=>{ IRStudy.setLearned(cb.dataset.l, cb.checked); buildNav(); });
  read.querySelectorAll("[data-pg]").forEach(b=>b.onclick=e=>{ e.preventDefault(); drawer(+b.dataset.pg); });
  main.scrollTop = 0; read.scrollTop = 0;
}
IRStage.wide.addEventListener("change", ()=>{ if (here) { last = ""; here = null; IRStage.clear(); route(); } });
function openNav(key){ nav.querySelectorAll(".ns").forEach(d=>d.open = d.dataset.k===key); }

function bookImg(p){ return `book/p${p}.jpg`; }
/* a book page beside the lesson (study copy only). It lies over the 3D stage, so that the text stays in view; on a page without a stage it takes the right side */
function placeDrawer(){
  const d = document.getElementById("drawer"); if (!d || !d.classList.contains("open")) return; const st = main.querySelector(".lab-stage:not([hidden])"), r = st && st.getBoundingClientRect(), over = !!r && r.width > 320;
  d.classList.toggle("over", over); document.body.classList.toggle("drawer-side", !over); d.style.left = over ? r.left+"px" : ""; d.style.width = over ? r.width+"px" : "";
}
function closeDrawer(){ const d = document.getElementById("drawer"); if (d) d.classList.remove("open"); document.body.classList.remove("drawer-side"); }
function drawer(p){
  let d = document.getElementById("drawer"); if (!d) { d = document.createElement("aside"); d.id = "drawer"; document.body.appendChild(d); }
  const draw = ()=>{ d.innerHTML = `<div class="dhead"><button class="btn sm ghost" data-d="-1" aria-label="Previous page">‹</button><b>Book page ${p}</b><button class="btn sm ghost" data-d="1" aria-label="Next page">›</button><span class="sp"></span><a class="btn sm ghost" href="#/book/${p}">Full view</a><button class="btn sm ghost" data-x aria-label="Close the book page">✕</button></div><div class="dbody"><img src="${bookImg(p)}" alt="Core Radiology page ${p}"></div>`;
    d.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ p = Math.max(BOOK[0], Math.min(BOOK[1], p + +b.dataset.d)); draw(); });
    d.querySelector("[data-x]").onclick = closeDrawer; };
  draw(); d.classList.add("open"); placeDrawer(); d.querySelector("[data-x]").focus({preventScroll:true});
}
function book(p){
  closeDrawer();
  p = Math.max(BOOK[0], Math.min(BOOK[1], p||BOOK[0]));
  const topics = []; SECS.forEach(s=>s.topics.forEach(t=>{ if (PG.t[t.id]===p) topics.push([s,t]); }));
  let near = null; SECS.forEach(s=>s.topics.forEach(t=>{ const q = PG.t[t.id]; if (q && q <= p && (!near || q >= near[2])) near = [s,t,q]; })); const sec = near ? near[0] : SECS[0];
  main.innerHTML = `<div class="page bookpage"><div class="row bbar"><a class="btn sm ghost" href="#/book/${p-1}" aria-label="Previous page">‹</a><b>Core Radiology 2e, page ${p}</b><a class="btn sm ghost" href="#/book/${p+1}" aria-label="Next page">›</a>
   <input type="range" min="${BOOK[0]}" max="${BOOK[1]}" value="${p}" data-r style="flex:1"><button class="btn sm ghost" data-z>Zoom</button></div>
   <div class="row">${topics.length?"Lessons on this page: "+topics.map(([s,t])=>`<a class="chip" href="#/learn/${s.key}/${t.id}">${t.title}</a>`).join(""):`<a class="chip" href="#/learn/${sec.key}">${sec.num}. ${sec.title}</a>`}</div>
   <div class="bookimg"><img src="${bookImg(p)}" alt="page ${p}"></div></div>`;
  main.querySelector("[data-r]").onchange = e=>location.hash = "#/book/"+e.target.value;
  main.querySelector("[data-z]").onclick = ()=>main.querySelector(".bookimg").classList.toggle("zoom");
}
/* every tool with its picture; it opens on the stage of its topic */
function tools(){
  const seen = new Set(), by = SECS.map(m=>[m, m.topics.flatMap(t=>IRStage.items(t.id).filter(x=>x.k==="tool" && !seen.has(x.w) && seen.add(x.w)).map(x=>[x,t]))]).filter(x=>x[1].length);
  main.innerHTML = `<div class="page"><h1>Tools</h1><p class="lead">${seen.size} small tools: calculators, checkers and benches to try things on. Each opens beside the topic it belongs to.</p>
   ${by.map(([m,L])=>`<section aria-labelledby="tl-${m.key}"><h2 id="tl-${m.key}">${m.title}</h2><ul class="mods tools">${L.map(([x,t])=>`<li><a href="#/learn/${m.key}/${t.id}?s=${x.id}">${img(x.pic)}<b>${esc(x.t)}</b><span>${t.title}</span></a></li>`).join("")}</ul></section>`).join("")}</div>`;
}
function search(q){
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), P = RadyTheme.plain, terms = words.map(P), res = [];          // both spellings find the same (plain)
  if (terms.length) {
    SECS.forEach(s=>s.topics.forEach(t=>{ const raw = strip(t.html), txt = P(t.title+" "+raw); const sc = terms.reduce((a,w)=>a+(txt.split(w).length-1),0); if (terms.every(w=>txt.includes(w))) { const i = Math.max(raw.toLowerCase().indexOf(words[0]), 0); res.push({sc, s, t, snip: raw.slice(Math.max(0,i-80), i+160)}); } }));
    (PRIV?(window.IR_SUTTON||[]):[]).forEach(x=>{ const txt = P(x.topic+" "+x.points.join(" ")); if (terms.every(w=>txt.includes(w))) res.push({sc:0.5, sut:x}); });
  }
  const vs = (window.IR3D? IR3D.vessels:[]).filter(v=>terms.length && terms.every(w=>P(v.name+" "+(v.info||"")).includes(w))).slice(0,12);
  const qn = IR_MCQ.filter(m=>terms.length && terms.every(w=>P(m.stem+" "+m.explain).includes(w))).length;
  const hi = s => words.reduce((a,w)=>a.replace(new RegExp("("+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi"),"<mark>$1</mark>"), esc(s));
  main.innerHTML = `<div class="page"><h1>${q?`Search: “${esc(q)}”`:"Search the course text"}</h1>${searchForm(q)}
   ${vs.length?`<div class="row"><b>Vessels:</b> ${vs.map(v=>`<a class="chip" href="#/explorer?v=${v.id}">${esc(v.name)}</a>`).join("")}</div>`:""}
   ${qn?`<p class="muted">${qn} questions mention this.</p>`:""}
   ${res.sort((a,b)=>b.sc-a.sc).map(r=>r.sut?`<div class="sres"><span class="tag">Sutton</span> <b>${esc(r.sut.topic)}</b> <span class="muted">${esc(r.sut.src)}</span><p>${hi(r.sut.points.join(" · ").slice(0,260))}…</p><a href="#/learn/${SUT_MOD[r.sut.section]||r.sut.section}/sutton">Open</a></div>`:`<div class="sres"><a href="#/learn/${r.s.key}/${r.t.id}"><b>${r.s.num}. ${r.s.title} › ${r.t.title}</b></a> ${window.IRCite(r.t.refs)}<p>…${hi(r.snip)}…</p></div>`).join("") || (q ? "<p>No matches.</p>" : "")}</div>`;
  wireSearch(); main.scrollTop = 0; if (!q) main.querySelector("form.find input").focus({preventScroll:true});
}
function sources(focus){
  const S = window.IR_SOURCES, by = window.IRCitedBy();
  const TYPES = [["guideline","Guidelines and consensus statements"],["trial","Trials"],["paper","Papers"],["review","Reviews"],["web","Web resources"],["book","Further reading"]];
  const ids = Object.keys(S);
  const items = [...SECS.flatMap(s=>s.topics.map(t=>t.refs||[])), ...IR_MCQ.map(q=>q.refs||[]), ...IR_CARDS.map(c=>c.refs||[])];
  const prim = items.filter(r=>r.some(x=>S[x] && S[x].type!=="book")).length;
  const link = v => v.doi ? `https://doi.org/${v.doi}` : v.url ? v.url : v.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${v.pmid}/` : "";
  main.innerHTML = `<div class="page sources"><h1>Sources</h1>
   <p class="lead">Every topic, question and flashcard cites what backs it. ${prim} of ${items.length} items (${Math.round(prim/items.length*100)}%) are checked against a guideline, consensus statement, trial or paper. The rest still rest on a standard textbook and are marked "not yet checked against a primary source" until they are.</p>
   <p class="muted small">Facts are paraphrased; no text or figures are reproduced from any source. Found an error or a newer guideline? ${report("sources", "Sources page")}.</p>
   ${TYPES.map(([ty,title])=>{ const xs = ids.filter(k=>S[k].type===ty).sort((a,b)=>(S[b].year||0)-(S[a].year||0)); if (!xs.length) return ""; return `<h2>${title}</h2><ol class="srclist">${xs.map(k=>{ const v = S[k], u = link(v), c = by[k]||[]; const ts = c.filter(x=>x.t), nq = c.filter(x=>x.q).length, nc = c.filter(x=>x.c).length;
     return `<li id="src-${esc(k)}" class="${k===focus?"focus":""}"><b>${esc(v.short)}</b>. ${esc(v.cite)}${u?` <a href="${esc(u)}" target="_blank" rel="noopener">${v.doi?"doi:"+esc(v.doi):"Link"}</a>`:""}
       ${c.length?`<div class="muted small">Cited by ${ts.map(x=>`<a href="#/learn/${x.m.key}/${x.t.id}">${esc(x.t.title)}</a>`).join(", ")}${ts.length&&(nq||nc)?"; ":""}${nq?nq+" question"+(nq>1?"s":""):""}${nq&&nc?", ":""}${nc?nc+" flashcard"+(nc>1?"s":""):""}</div>`:""}</li>`; }).join("")}</ol>`; }).join("")}</div>`;
  if (focus) { const el = document.getElementById("src-"+focus); if (el) setTimeout(()=>el.scrollIntoView({block:"center"}), 30); } else main.scrollTop = 0;
}
function notFound(){ main.innerHTML = `<div class="page"><h1>Not found</h1><a href="#/">Home</a></div>`; }

/* ---------- router ---------- */
let last = "", routeTok = 0;
const TNAME = {explorer:"3D anatomy", quiz:"Questions", cards:"Flashcards", numbers:"Numbers sheet", tools:"Tools", sources:"Sources", search:"Search", book:"Book"};
function pageTitle(parts){
  const sfx = " – IR course – Radyssey";
  if (!parts.length) return "Interventional radiology course – Radyssey";
  if (parts[0]==="dsa") return "Run simulator – IR course – Radyssey";
  if (parts[0]==="learn") { const s = SECS.find(x=>x.key===parts[1]); if (s) { const t = parts[2] && s.topics.find(x=>x.id===parts[2]); return (t ? t.title+" – "+s.title : s.title) + sfx; } }
  return (TNAME[parts[0]] || "Not found") + sfx;
}
function route(){
  const h = place() || "/"; const [path, qs] = h.split("?"); const params = new URLSearchParams(qs||""); const parts = path.split("/").filter(Boolean);
  const tok = ++routeTok;
  const own = !location.hash && window.IR_START; if (!own) document.title = pageTitle(parts);
  mark(); setBar(parts);
  closeNav();
  const isExp = parts[0]==="explorer";
  const topic = parts[0]==="learn" && parts[2] ? parts.slice(1,3).join("/") : ""; if (here && here.id===topic && here.stage && document.body.classList.contains("labbed")) { const st = window.RdyBench ? RdyBench.parse(qs) : {}; if (params.get("v")) st.v = params.get("v"); if (params.get("s")) here.stage.show(params.get("s"), st); return; }
  here = null; IRStage.clear();
  if (parts[0]!=="dsa" && window.IRDSA) IRDSA.destroy();
  const onTopic = !!topic && SECS.some(s=>s.key===parts[1] && s.topics.some(t=>t.id===parts[2])), picture = parts[0]==="dsa" || isExp;
  /* where there is a picture to work with, the menu waits behind "Contents" */
  document.body.classList.toggle("explorer", isExp); document.body.classList.toggle("simpage", parts[0]==="dsa"); document.body.classList.toggle("labbed", onTopic || picture);
  last = path;
  if (!parts.length) return home();
  /* the 3D meshes load on demand: wait for them before the explorer and DSA pages, unless a newer route arrives */
  const after = fn => {
    if (!own) main.innerHTML = `<div class="page"><p class="loading" role="status">Loading the 3D anatomy</p></div>`;
    IRLibs().then(()=>IRAnat.ready()).catch(e=>console.error(e)).then(()=>{ if (tok===routeTok) fn(); });
  };
  switch(parts[0]){
    case "learn": return learn(parts[1], parts[2], params);
    case "dsa": return after(()=>{ IRDSA.destroy(); IRDSA.render(main, params); });
    case "explorer": try { localStorage.setItem("ir-explored","1"); } catch(e){}
      return after(()=>{ main.innerHTML = `<h1 class="vh">3D vascular anatomy</h1><div class="xpage"></div>`; IR3D.mount(main.lastChild, {focus: params.get("v")}); });
    case "quiz": return IRStudy.renderQuiz(main, params.get("s"));
    case "cards": return IRStudy.renderCards(main);
    case "numbers": return IRStudy.renderNumbers(main);
    case "book": return PRIV ? book(+parts[1]) : notFound();
    case "tools": return tools();
    case "sources": return sources(params.get("id"));
    case "search": return search(params.get("q")||"");
    default: return notFound();
  }
}
function closeNav(){ document.body.classList.remove("nav-open"); burger.setAttribute("aria-expanded","false"); }
const back = document.createElement("div"); back.id = "navback"; back.onclick = closeNav; document.body.appendChild(back);
document.addEventListener("keydown", e=>{ if (e.key!=="Escape") return; if (document.body.classList.contains("nav-open")) { closeNav(); burger.focus(); } else if (!document.querySelector(".lightbox")) closeDrawer(); });
burger.onclick = ()=>burger.setAttribute("aria-expanded", String(document.body.classList.toggle("nav-open")));
/* every page ends with what it is for and where to write; the topics and the 3D anatomy carry it themselves */
new MutationObserver(()=>{ const p = main.querySelector(":scope > .page"); if (!p || p.querySelector(".loading") || p.textContent.includes(EDU)) return; const f = document.createElement("p"); f.className = "edu"; f.innerHTML = EDU+" "+report((place()||"/").slice(2)||"home", document.title.split(" – ")[0]); p.append(f); }).observe(main, {childList:true});
buildNav(); window.addEventListener("hashchange", route); if (PRIV) ["hashchange","resize"].forEach(k=>window.addEventListener(k, placeDrawer)); route();
})();

/* print: what is folded away on screen is printed too */
addEventListener("beforeprint", () => document.querySelectorAll(".page details:not([open]), .irlab details:not([open])").forEach(d => { d.open = true; d.dataset.printed = 1; }));
addEventListener("afterprint", () => document.querySelectorAll("details[data-printed]").forEach(d => { d.open = false; delete d.dataset.printed; }));
