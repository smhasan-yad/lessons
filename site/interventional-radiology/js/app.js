/* Router, navigation, modules, sources page, search. The private study build adds a book viewer. */
(function(){
const SECS = window.IR_SECTIONS, main = document.getElementById("main"), nav = document.getElementById("nav"), burger = document.getElementById("burger");
const esc = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const strip = h => h.replace(/<[^>]+>/g," ").replace(/\s+/g," ").normalize("NFD").replace(/[̀-ͯ]/g,"");
/* The public build (radyssey.com) cites sources (js/sources.js) and has no book material. The private study build
   adds book pages, figures, real runs and page numbers (js/pages.js, js/private.js, js/dsa_figs.js). */
const PRIV = !!window.IR_PRIVATE, REAL = (window.IR_DSA||[]).length > 0;
const BOOK = [588, 649];
const PG = window.IR_PAGES || {t:{}};
const TRACKS = window.IR_TRACKS || [];
const SUT_MOD = {intro:"safe", tools:"kit", angio:"access", arterial:"bleeding", venous:"venous", lymph:"venous", hepatobiliary:"biliary", onc:"onc", gu:"gu", lines:"lines"}; /* private Sutton boxes use the old section keys */
const sutFor = key => (window.IR_SUTTON||[]).filter(x=>(SUT_MOD[x.section]||x.section)===key);
const report = (id, label) => `<a class="report" href="${window.IRReport(id, label)}">Report an error</a>`;
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmtRev = r => r ? MONTHS[+r.slice(5,7)-1] + " " + r.slice(0,4) : "";
const WTITLE = {npo:"Fasting check",checklist:"Pre-procedure checklist",bleedrisk:"Bleeding-risk checker",sizer:"Device size converter",wires:"Guidewire gallery",catheters:"Catheter shapes",balloon:"Balloon angioplasty bench",stent:"Stent sizing & crush test",embolic:"Embolic agent chooser",femoral:"Femoral puncture simulator",barbeau:"Barbeau test",rates:"Injection rates",dsa:"Renal DSA phases",landmarks:"Vertebral level quiz",celiac:"Celiac axis variants",pelvic:"Internal iliac divisions",giflow:"GI bleed pathway",endoleak:"Endoleak explorer",tasc:"TASC-II classifier",tpa:"tPA infusion monitor",compress:"Venous compression syndromes",ivcfilter:"IVC filter placement",lymph:"Lymphatic map",tdesteps:"Thoracic duct embolization",ptcsteps:"Biliary drainage steps",chole:"Cholecystostomy routes",hvpg:"Portal pressure calculator",collaterals:"Portosystemic collaterals",tips:"TIPS step by step",brto:"BRTO step by step",ablation:"Ablation zone simulator",tace:"TACE vs TARE checker",brodel:"Nephrostomy & Brödel's line",dialysis:"Dialysis access decoder",linechooser:"Venous access chooser",picc:"PICC vein picker",gtube:"Gastrostomy steps"};

/* practice that goes with each topic: real angiograms, simulator presets and guided cases */
const PRACTICE = {
  rates:[["Simulator: try different rates in the celiac trunk","#/dsa?m=sim&c=celiac"],["Case: get a diagnostic celiac run","#/dsa?m=sim&case=rate"]],
  reading:[["Real runs: the four renal phases","#/dsa?f=p598_0"],["Simulator: watch a renal run phase by phase","#/dsa?m=sim&c=rrenal"],["Case: fix a motion artefact","#/dsa?m=sim&case=motion"]],
  landmarks:[["Simulator: abdominal aortogram","#/dsa?m=sim&c=abd"]],
  celiac:[["Real run: celiac axis","#/dsa?f=p599_0"],["Simulator: celiac run","#/dsa?m=sim&c=celiac"]],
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
const IC = {
  home:'<svg viewBox="0 0 20 20"><path d="M3 9.5 10 4l7 5.5V16a1 1 0 0 1-1 1h-3.5v-4.5h-5V17H4a1 1 0 0 1-1-1z"/></svg>',
  cube:'<svg viewBox="0 0 20 20"><path d="m10 2.8 6.5 3.7v7L10 17.2l-6.5-3.7v-7z"/><path d="M3.5 6.5 10 10l6.5-3.5M10 10v7.2"/></svg>',
  tools:'<svg viewBox="0 0 20 20"><path d="M12.5 3.5a3.5 3.5 0 0 0-3.3 4.6L3.8 13.5a1.6 1.6 0 0 0 2.3 2.3l5.4-5.4a3.5 3.5 0 0 0 4.6-3.3l-2 2-2.2-.5-.5-2.2z"/></svg>',
  quiz:'<svg viewBox="0 0 20 20"><rect x="3.5" y="3" width="13" height="14" rx="2"/><path d="m6.5 9 1.6 1.6L11 7.7M6.5 13.5h7"/></svg>',
  cards:'<svg viewBox="0 0 20 20"><rect x="5.5" y="5" width="11" height="12" rx="2"/><path d="M3.5 14V5a2 2 0 0 1 2-2h7"/></svg>',
  book:'<svg viewBox="0 0 20 20"><path d="M10 5.5C8.5 4.3 6 4 3.5 4.3v11c2.5-.3 5 0 6.5 1.2 1.5-1.2 4-1.5 6.5-1.2v-11C14 4 11.5 4.3 10 5.5zM10 5.5v11"/></svg>',
  dsa:'<svg viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" rx="3"/><path d="M6 14c2-1 2.5-3 4-4.5S13 8 14 6M10 9.5c.5 1.5 1.8 2.5 3.5 3"/></svg>',
  logo:'<svg viewBox="0 0 24 24"><path d="M12 3v18M12 9 6.5 13.5M12 9l5.5 4.5M12 15l-4 4.5M12 15l4 4.5"/></svg>'
};
function buildNav(){
  nav.innerHTML = `<div class="navtop"><div class="ctitle">Interventional radiology${PRIV?"<small>Study copy</small>":""}</div>
   <input id="q" type="search" placeholder="Search the atlas" autocomplete="off" aria-label="Search the atlas (press /)"></div>
   <div class="navlinks"><a href="#/" data-r="home">${IC.home}Overview</a><a href="#/explorer" data-r="explorer">${IC.cube}3D anatomy</a><a href="#/dsa" data-r="dsa">${IC.dsa}DSA runs</a><a href="#/tools" data-r="tools">${IC.tools}Tools<span class="badge">${Object.keys(WTITLE).length}</span></a><a href="#/quiz" data-r="quiz">${IC.quiz}Questions<span class="badge">${IR_MCQ.length}</span></a><a href="#/cards" data-r="cards">${IC.cards}Flashcards<span class="badge" id="due"></span></a><a href="#/numbers" data-r="numbers">${IC.quiz}Numbers to know</a><a href="#/sources" data-r="sources">${IC.book}Sources</a>${PRIV?`<a href="#/book/588" data-r="book">${IC.book}Book pages</a>`:""}</div>
   <div class="navsecs">${SECS.map((s,i)=>{ const tr = TRACKS.find(x=>x.key===s.track); const head = tr && (i===0 || SECS[i-1].track!==s.track) ? `<div class="navhead">${tr.title}</div>` : ""; const [l,t] = IRStudy.sectionProgress(s); return head + `<details class="ns" data-k="${s.key}"><summary><span class="num">${s.num}</span><span class="nt">${s.title}</span><span class="np">${l}/${t}</span></summary>${s.topics.map(t=>`<a href="#/learn/${s.key}/${t.id}" data-t="${s.key}/${t.id}"><span class="tick">${IRStudy.isLearned(s.key+"/"+t.id)?"✓":""}</span>${t.title}</a>`).join("")}</details>`; }).join("")}</div>
   <div class="navfoot"><button id="theme" class="btn sm ghost" style="white-space:nowrap">Appearance</button><span>Progress saves in this browser</span></div>`;
  const due = IRStudy.dueCards().length; document.getElementById("due").textContent = due;
  document.getElementById("q").addEventListener("keydown", e=>{ if (e.key==="Enter") location.hash = "#/search?q="+encodeURIComponent(e.target.value); });
  document.getElementById("theme").onclick = ()=>{ const r = document.documentElement; const cur = r.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"); r.dataset.theme = cur==="dark"?"light":"dark"; try{localStorage.setItem("ir-theme", r.dataset.theme);}catch(e){} };
}
try { const t = localStorage.getItem("ir-theme"); if (t) document.documentElement.dataset.theme = t; } catch(e){}
document.addEventListener("keydown", e=>{ if (e.key==="/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); document.getElementById("q").focus(); } });

function mountWidgets(root){
  root.querySelectorAll(".widget[data-w]").forEach(el=>{ const f = IRW[el.dataset.w]; if (f) { try { f(el); } catch(err){ el.innerHTML = `<p class="warn">Widget error: ${esc(err.message)}</p>`; console.error(err); } } else el.innerHTML = `<p class="warn">Missing widget ${el.dataset.w}</p>`; });
  root.querySelectorAll(".v3d").forEach(s=>{ s.title = "Show in 3D explorer"; s.onclick = ()=>{ location.hash = "#/explorer?v="+s.dataset.v; }; });
}

/* ---------- pages ---------- */
function home(){
  const total = SECS.reduce((a,s)=>a+s.topics.length,0), done = SECS.reduce((a,s)=>a+IRStudy.sectionProgress(s)[0],0);
  const st = IRStudy.mcqStats(), due = IRStudy.dueCards().length;
  let lastL = null; try { lastL = JSON.parse(localStorage.getItem("ir-last")||"null"); } catch(e){}
  const cases = window.IRDSASIM ? IRDSASIM.CASES : [], cdone = window.IRDSASIM ? IRDSASIM.casesDone() : {};
  const nCase = cases.filter(c=>cdone[c.k]).length;
  const modDone = SECS.filter(s=>{ const [l,t] = IRStudy.sectionProgress(s); return t && l===t; }).length;
  const acc = st.seen ? Math.round(st.right/st.seen*100) : 0;
  const bar = (n, of, label) => { const f = of ? Math.min(1, n/of) : 0; return `<div class="ttp-bar" role="img" aria-label="${esc(label)}"><i style="width:${(f*100).toFixed(1)}%;--full:${f?(100/f).toFixed(0):100}%"></i></div>`; };
  const IDONE = '<svg class="ic" aria-hidden="true"><use href="#i-done"/></svg>', ITODO = '<svg class="ic" aria-hidden="true"><use href="#i-todo"/></svg>', IPART = '<svg class="ic" aria-hidden="true"><use href="#i-part"/></svg>';
  const sec = k => SECS.find(s=>s.key===k);
  const modItem = (k, label) => { const s = sec(k); if (!s) return null; const [l,t] = IRStudy.sectionProgress(s); return {label, href:"#/learn/"+k, state:l===t?"done":l?"part":"todo", ty: l===t?"Lesson, done":`Lesson, ${l} of ${t} topics`}; };
  const caseItem = k => { const c = cases.find(x=>x.k===k); if (!c) return null; const d = !!cdone[k]; return {label:c.n, href:"#/dsa?m=sim&case="+k, state:d?"done":"todo", ty:d?"Simulator case, done":"Simulator case"}; };
  const qItem = (k, label) => { const s = sec(k); if (!s) return null; const q = IRStudy.mcqStats(k), need = Math.min(10, q.n); return {label, href:"#/quiz?s="+k, state:q.seen>=need?"done":q.seen?"part":"todo", ty:q.seen>=need?"Questions, done":`Questions, ${q.seen} of ${q.n} answered`}; };
  let explored = false; try { explored = !!localStorage.getItem("ir-explored"); } catch(e){}
  const DAYS = [
    ["Safe procedures and the kit", [modItem("safe","Safe procedures"), modItem("kit","The IR kit"), qItem("kit","Questions on the kit")]],
    ["Access and your first run", [modItem("access","Access and the angiogram"), caseItem("rate"), qItem("access","Questions on access")]],
    ["The anatomy you catheterise", [modItem("anatomy","Vascular anatomy for IR"), {label:"Open the 3D anatomy explorer", href:"#/explorer", state:explored?"done":"todo", ty:explored?"3D explorer, opened":"3D explorer"}, qItem("anatomy","Questions on anatomy")]],
    ["On call: a bleeding patient", [modItem("bleeding","Bleeding"), caseItem("bleed"), qItem("bleeding","Questions on bleeding")]],
    ["Check yourself", [{label:"A 40-question exam across the atlas", href:"#/quiz", state:st.seen>=40?"done":st.seen?"part":"todo", ty:st.seen>=40?`Exam, ${st.seen} answered`:`Questions, ${st.seen} of 40 answered`}]]
  ].map(([title, items])=>({title, items:items.filter(Boolean)}));
  DAYS.forEach(d=>{ d.nd = d.items.filter(i=>i.state==="done").length; d.done = d.nd===d.items.length; });
  const cur = DAYS.findIndex(d=>!d.done);
  const ICON = {done:IDONE, part:IPART, todo:ITODO};
  const pathHtml = DAYS.map((d,i)=>`<li class="${d.done?"done":i===cur?"current":""}"${i===cur?' aria-current="step"':""}>
     <span class="dn" aria-hidden="true">${i+1}</span>
     <div><div class="dh"><h3><span class="vh">Day ${i+1}. </span>${d.title}</h3><span class="stat">${d.done?"Done":i===cur?`Today, ${d.nd} of ${d.items.length} done`:`${d.nd} of ${d.items.length} done`}</span></div>
     <ul>${d.items.map(it=>`<li>${ICON[it.state]}<a href="${it.href}">${esc(it.label)}</a><span class="ty">${esc(it.ty)}</span></li>`).join("")}</ul></div></li>`).join("");
  const first = DAYS[cur] && DAYS[cur].items.find(i=>i.state!=="done");
  const tracksHtml = TRACKS.map(tr=>{ const ms = SECS.filter(s=>s.track===tr.key); if (!ms.length) return "";
    const fin = ms.filter(s=>{ const [l,t] = IRStudy.sectionProgress(s); return l===t; }).length;
    return `<div class="trk"><div class="trk-h"><h3>${tr.title}</h3><span>${fin} of ${ms.length} finished</span></div>${ms.map(s=>{ const [l,t] = IRStudy.sectionProgress(s);
      return `<a class="mod" href="#/learn/${s.key}"><div><b>${s.num}. ${s.title}</b><span class="meta">${s.topics.length} topics, ${IRStudy.mcqStats(s.key).n} questions.${s.reviewed?` Last reviewed ${fmtRev(s.reviewed)}.`:""}</span></div>
      <div class="pg"><span class="readout">${l}</span> of ${t} topics${bar(l,t,`${l} of ${t} topics learned`)}</div></a>`; }).join("")}</div>`; }).join("");
  main.innerHTML = `<div class="page home dash">
   <svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="i-done" viewBox="0 0 24 24"><circle class="ic-f" cx="12" cy="12" r="10"/><path class="ic-k" d="m7.5 12.5 3 3 6-6.5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol><symbol id="i-todo" viewBox="0 0 24 24"><circle class="ic-s" cx="12" cy="12" r="9.2" stroke-width="1.8"/></symbol><symbol id="i-part" viewBox="0 0 24 24"><circle class="ic-s" cx="12" cy="12" r="9.2" stroke-width="1.8"/><path d="M12 2.8a9.2 9.2 0 0 1 0 18.4z" class="ic-h"/></symbol></svg>
   <section class="strip" aria-label="Course"><div><h1>Interventional radiology</h1><p class="promise">Rotation-ready in a week</p></div>
    <div class="go">${lastL ? `<a class="btn" href="#/learn/${lastL.key}${lastL.t?"/"+lastL.t:""}">Continue: ${esc(lastL.title)}</a><span>Picks up where you left off.</span>` : `<a class="btn" href="${first?first.href:"#/learn/"+SECS[0].key}">Start with day 1</a><span>${done} of ${total} topics learned.</span>`}</div></section>
   <div class="layout">
    <div class="left">
     <section id="path" aria-labelledby="pt"><div class="head"><h2 id="pt">The IR week 1 path</h2><p>About 40 minutes a day</p></div><ol class="path">${pathHtml}</ol></section>
     <section id="mods" aria-labelledby="md"><div class="head"><h2 id="md">All ${SECS.length} modules</h2><p>${total} topics, ${st.n} questions</p></div>${tracksHtml}</section>
    </div>
    <div class="aside">
     <section id="run" aria-labelledby="rd"><div class="head"><h2 id="rd">Run of the day</h2><span class="streak" id="streak"></span></div>
      <figure class="monitor"><div class="screen"><canvas id="cv" role="img" aria-label="Schematic selective DSA run"></canvas>
        <div class="ovl"><div><b>Today's case</b><span id="sub">2 minutes, one question</span></div><div class="r"><b id="tt">0.0 s</b><span id="ph"><i class="live" id="lv"></i><span id="pht">Ready</span></span></div></div></div>
       <div class="rbar"><div class="phases" aria-hidden="true"><div class="st"></div><div class="mk" id="mk"></div><div class="nm"><span>Arterial</span><span>Parenchymal</span><span>Venous</span></div></div><button class="btn" id="inj" type="button">Inject</button></div>
       <div class="ask" id="ask" aria-live="polite"><p id="q"></p><div class="opts" id="opts"></div><p class="why" id="why"></p></div></figure></section>
     <section id="rec" class="rec" aria-labelledby="sr"><h2 id="sr">Study record</h2><p class="note">A study record kept in this browser for your own tracking. It is not a certificate.</p>
      <dl><div class="m"><dt>Modules finished</dt><dd><span class="readout big">${modDone}<small>of ${SECS.length}</small></span>${bar(modDone,SECS.length,`${modDone} of ${SECS.length} modules finished`)}</dd></div>
       <div class="m"><dt>Simulator cases solved</dt><dd><span class="readout big">${nCase}<small>of ${cases.length}</small></span>${bar(nCase,cases.length,`${nCase} of ${cases.length} cases solved`)}</dd></div>
       <div class="m"><dt>Questions answered</dt><dd><span class="readout big">${st.seen}<small>of ${st.n}</small></span>${bar(st.seen,st.n,`${st.seen} of ${st.n} questions answered`)}</dd></div>
       <div class="m"><dt>Accuracy on the last try</dt><dd><span class="readout big">${st.seen?acc+"%":"No answers yet"}</span>${bar(st.seen?acc:0,100,st.seen?`${acc} percent correct`:"No answers yet")}</dd></div></dl>
      <div class="due"><div><span class="readout big">${due}</span> <span class="muted small">flashcards due today</span></div>${due?`<a class="btn ghost" href="#/cards">Review ${due} cards</a>`:`<a class="btn ghost" href="#/cards">Open flashcards</a>`}</div></section>
    </div>
   </div>
   <p class="quiet muted small">Every claim cites a guideline, consensus statement or key paper: see <a href="#/sources">Sources</a>. ${(()=>{ const r = SECS.map(s=>s.reviewed).filter(Boolean).sort(); return r.length ? `Last reviewed ${fmtRev(r[r.length-1])}. ` : ""; })()}For education only, not clinical advice. ${report("atlas-home", "IR atlas")}. ${PRIV?`Private study copy: book page images, figures and quotes are rendered from your own PDF for personal study. `:""}Bones, organs and major vessels in 3D: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan.${PRIV?"":` <a href="CREDITS.txt">Credits and licences</a>.`} <button class="linkbtn" id="exp">Back up progress</button> · <label class="linkbtn">Restore backup<input type="file" accept=".json" id="imp" hidden></label> · <button class="linkbtn" id="reset">Reset progress</button></p></div>`;
  document.getElementById("reset").onclick = ()=>{ if (confirm("Clear all progress, quiz history and card schedules in this browser?")) { IRStudy.reset(); try { localStorage.removeItem("ir-oncall"); localStorage.removeItem("ir-explored"); } catch(e){} buildNav(); home(); } };
  document.getElementById("exp").onclick = ()=>IRStudy.exportFile();
  document.getElementById("imp").onchange = e=>{ const f = e.target.files[0]; if (f) IRStudy.importFile(f, ok=>{ alert(ok ? "Progress restored." : "That file is not an IR Atlas backup."); buildNav(); home(); }); };
  main.scrollTop = 0;
  dayRun();
}
/* Run of the day: a date-seeded question about a schematic renal run; the streak counts each day once (localStorage ir-run-day). */
function dayRun(){
  const $ = id => document.getElementById(id), cv = $("cv"); if (!cv || !window.RadRun) return;
  const d = new Date(), key = d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
  const dayNo = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())/864e5);
  let seed = d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate(); const rnd = ()=>((seed = (seed*16807)%2147483647)/2147483647); rnd(); rnd();
  const PH = [[0.12,"Early arterial","Main and segmental arteries only; no blush yet."],[0.36,"Late arterial","Small branches fill to the cortex; the organ has not blushed."],[0.52,"Parenchymal","The organ blushes evenly while the arteries wash out."],[0.9,"Venous","The vein fills and drains toward the IVC."]];
  const kind = dayNo % 2 ? "phase" : "next", pick = kind==="phase" ? Math.floor(rnd()*4) : Math.floor(rnd()*3);
  const C = kind==="phase"
    ? {f:PH[pick], q:"Which phase is this frame?", ans:PH[pick][1], why:PH[pick][2]}
    : {f:PH[pick], q:"Which phase comes next after this frame?", ans:PH[pick+1][1], why:"This frame is "+PH[pick][1].toLowerCase()+". Next: "+PH[pick+1][2].charAt(0).toLowerCase()+PH[pick+1][2].slice(1)};
  let store = {date:"", streak:0}; try { const s = JSON.parse(localStorage.getItem("ir-run-day")||"null"); if (s && typeof s.streak==="number") store = s; } catch(e){}
  const dn = k => { const [y,m,dd] = k.split("-").map(Number); return Math.floor(Date.UTC(y, m-1, dd)/864e5); };
  let answered = store.date===key;
  const live = store.date && dayNo - dn(store.date) <= 1 ? store.streak : 0;
  const showStreak = n => $("streak").textContent = n ? n+"-day streak" : "No streak yet";
  showStreak(live);
  if (answered) $("sub").textContent = "Done today. Back tomorrow.";
  const run = RadRun.mount(cv, {duration:5000,
    onFrame(t){ $("tt").textContent = (t*12).toFixed(1)+" s"; $("mk").style.left = `calc(${(t*100).toFixed(1)}% - 1px)`; },
    onEnd(){ $("lv").classList.remove("on"); ask(); }});
  $("tt").textContent = "0.0 s"; $("mk").style.left = "-1px";
  $("inj").onclick = ()=>{ $("ask").classList.remove("on"); $("mk").classList.add("on"); $("inj").disabled = true; $("inj").textContent = "Injecting"; $("lv").classList.add("on"); $("pht").textContent = "Watch the run"; run.play(); };
  function ask(){
    run.draw(C.f[0]); $("mk").classList.remove("on"); $("pht").textContent = "Your call";
    $("q").textContent = C.q; $("why").textContent = "";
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
        showStreak(store.streak); msg += " Streak: "+store.streak+(store.streak===1?" day.":" days."); $("sub").textContent = "Done today. Back tomorrow.";
      }
      $("why").textContent = msg; $("mk").classList.add("on"); $("inj").disabled = false; $("inj").textContent = "Replay run";
    });
    $("ask").classList.add("on");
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

function learn(key, topicId){
  const s = SECS.find(x=>x.key===key); if (!s) return notFound();
  const sut = sutFor(key);
  const idx = SECS.indexOf(s), prev = SECS[idx-1], next = SECS[idx+1];
  main.innerHTML = `<div class="page lesson" style="--c:${s.color}">
   <header class="lhead"><span class="num">${s.num}</span><div><h1>${s.title}</h1><p class="lmeta">${s.sub}.${s.reviewed?` Last reviewed ${fmtRev(s.reviewed)}.`:""}</p></div></header>
   <nav class="toc">${s.topics.map(t=>`<a href="#/learn/${key}/${t.id}">${IRStudy.isLearned(key+"/"+t.id)?"✓ ":""}${t.title}</a>`).join("")}${sut.length?`<a href="#/learn/${key}/sutton">From Sutton</a>`:""}<a href="#/learn/${key}/check">Quick check</a></nav>
   <div data-oncall></div>
   ${s.intro?`<aside class="scenario"><b>Scenario</b>${s.intro}</aside>`:""}
   ${s.topics.map(t=>`<article class="topic" id="t-${t.id}"><div class="th"><h2>${t.title}</h2></div><div class="tb">${t.html}</div>${practiceRow(key, t)}${figStrip(key, t)}
     <div class="tsrc"><span class="muted small">Sources</span> ${window.IRCite(t.refs, {kind:"t", id:t.id})} ${report(key+"/"+t.id, t.title)}</div>
     <label class="learned"><input type="checkbox" data-l="${key}/${t.id}" ${IRStudy.isLearned(key+"/"+t.id)?"checked":""}> I've learned this</label></article>`).join("")}
   ${sut.length?`<article class="topic sutton" id="t-sutton"><div class="th"><h2>From Sutton: extra points</h2></div><p class="muted">Paraphrased from <i>Sutton, Textbook of Radiology and Imaging</i>. Older text; points marked "older practice" differ from current guidance.</p>${sut.map(x=>`<details><summary><b>${esc(x.topic)}</b> <span class="muted">${esc(x.src)}</span></summary><ul>${x.points.map(p=>`<li>${esc(p)}</li>`).join("")}</ul></details>`).join("")}</article>`:""}
   <article class="topic" id="t-check"><div data-mq></div></article>
   <div class="pn">${prev?`<a class="btn ghost" href="#/learn/${prev.key}">Previous: ${prev.title}</a>`:"<span></span>"}${next?`<a class="btn" href="#/learn/${next.key}">Next: ${next.title}</a>`:`<a class="btn" href="#/quiz">Mixed quiz, all modules</a>`}</div></div>`;
  mountWidgets(main);
  try { if (window.IROnCall) IROnCall.render(main.querySelector("[data-oncall]"), s); } catch(err){ console.error(err); }
  try { const tt = topicId && s.topics.find(x=>x.id===topicId); localStorage.setItem("ir-last", JSON.stringify({key, t: tt ? tt.id : null, title: `${s.num}. ${s.title}${tt ? " › " + tt.title : ""}`})); } catch(e){}
  main.querySelectorAll("[data-fig]").forEach(f=>f.onclick=()=>lightbox(f.dataset.fig));
  IRStudy.miniQuiz(main.querySelector("[data-mq]"), key, 3);
  main.querySelectorAll("[data-l]").forEach(cb=>cb.onchange=()=>{ IRStudy.setLearned(cb.dataset.l, cb.checked); buildNav(); openNav(key); });
  main.querySelectorAll("[data-pg]").forEach(b=>b.onclick=e=>{ e.preventDefault(); drawer(+b.dataset.pg); });
  if (topicId) { const el = document.getElementById("t-"+topicId); if (el) setTimeout(()=>el.scrollIntoView({behavior:"instant", block:"start"}), 30); } else main.scrollTop = 0;
  openNav(key);
}
function openNav(key){ nav.querySelectorAll(".ns").forEach(d=>d.open = d.dataset.k===key); }

function bookImg(p){ return `book/p${p}.jpg`; }
function drawer(p){
  let d = document.getElementById("drawer"); if (!d) { d = document.createElement("aside"); d.id = "drawer"; document.body.appendChild(d); }
  const draw = ()=>{ d.innerHTML = `<div class="dhead"><button class="btn sm ghost" data-d="-1" aria-label="Previous page">‹</button><b>Book page ${p}</b><button class="btn sm ghost" data-d="1" aria-label="Next page">›</button><span class="sp"></span><a class="btn sm ghost" href="#/book/${p}">Full view</a><button class="btn sm ghost" data-x>✕</button></div><div class="dbody"><img src="${bookImg(p)}" alt="Core Radiology page ${p}"></div>`;
    d.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ p = Math.max(BOOK[0], Math.min(BOOK[1], p + +b.dataset.d)); draw(); });
    d.querySelector("[data-x]").onclick = ()=>{ d.classList.remove("open"); document.body.classList.remove("drawer-open"); }; };
  draw(); d.classList.add("open"); document.body.classList.add("drawer-open");
}
function book(p){
  p = Math.max(BOOK[0], Math.min(BOOK[1], p||BOOK[0]));
  const topics = []; SECS.forEach(s=>s.topics.forEach(t=>{ if (PG.t[t.id]===p) topics.push([s,t]); }));
  let near = null; SECS.forEach(s=>s.topics.forEach(t=>{ const q = PG.t[t.id]; if (q && q <= p && (!near || q >= near[2])) near = [s,t,q]; })); const sec = near ? near[0] : SECS[0];
  main.innerHTML = `<div class="page bookpage"><div class="row bar"><a class="btn sm ghost" href="#/book/${p-1}" aria-label="Previous page">‹</a><b>Core Radiology 2e, page ${p}</b><a class="btn sm ghost" href="#/book/${p+1}" aria-label="Next page">›</a>
   <input type="range" min="${BOOK[0]}" max="${BOOK[1]}" value="${p}" data-r style="flex:1"><button class="btn sm ghost" data-z>Zoom</button></div>
   <div class="row">${topics.length?"Lessons on this page: "+topics.map(([s,t])=>`<a class="chip" href="#/learn/${s.key}/${t.id}">${t.title}</a>`).join(""):`<a class="chip" href="#/learn/${sec.key}">${sec.num}. ${sec.title}</a>`}</div>
   <div class="bookimg"><img src="${bookImg(p)}" alt="page ${p}"></div></div>`;
  main.querySelector("[data-r]").onchange = e=>location.hash = "#/book/"+e.target.value;
  main.querySelector("[data-z]").onclick = ()=>main.querySelector(".bookimg").classList.toggle("zoom");
}
function tools(){
  const by = SECS.map(s=>({s, ws:[...new Set([...s.topics.map(t=>t.html).join("").matchAll(/data-w="(\w+)"/g)].map(m=>m[1]))]}));
  main.innerHTML = `<div class="page"><h1>Tool bench</h1><p class="lead">Every interactive tool in one place, grouped by module. Open one to use it.</p>
   ${by.map(({s,ws})=>`<h2 style="--c:${s.color}" class="tsec"><span class="num">${s.num}</span>${s.title}</h2><div class="toolgrid">${ws.map(w=>`<details class="tool"><summary>${WTITLE[w]||w}</summary><div class="widget" data-w="${w}" data-lazy></div></details>`).join("")}</div>`).join("")}</div>`;
  main.querySelectorAll("details.tool").forEach(d=>d.addEventListener("toggle", ()=>{ const w = d.querySelector("[data-lazy]"); if (d.open && w) { w.removeAttribute("data-lazy"); IRW[w.dataset.w](w); } }));
}
function search(q){
  const terms = q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").split(/\s+/).filter(Boolean); const res = [];
  if (terms.length) {
    SECS.forEach(s=>s.topics.forEach(t=>{ const txt = (t.title+" "+strip(t.html)).toLowerCase(); const sc = terms.reduce((a,w)=>a+(txt.split(w).length-1),0); if (terms.every(w=>txt.includes(w))) { const i = txt.indexOf(terms[0]); res.push({sc, s, t, snip: strip(t.html).slice(Math.max(0,i-80), i+160)}); } }));
    (PRIV?(window.IR_SUTTON||[]):[]).forEach(x=>{ const txt = (x.topic+" "+x.points.join(" ")).toLowerCase(); if (terms.every(w=>txt.includes(w))) res.push({sc:0.5, sut:x}); });
  }
  const vs = (window.IR3D? IR3D.vessels:[]).filter(v=>terms.length && terms.every(w=>(v.name+" "+(v.info||"")).toLowerCase().includes(w))).slice(0,12);
  const qn = IR_MCQ.filter(m=>terms.length && terms.every(w=>(m.stem+" "+m.explain).toLowerCase().includes(w))).length;
  const hi = s => terms.reduce((a,w)=>a.replace(new RegExp("("+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi"),"<mark>$1</mark>"), esc(s));
  main.innerHTML = `<div class="page"><h1>Search: “${esc(q)}”</h1>
   ${vs.length?`<div class="row"><b>Vessels:</b> ${vs.map(v=>`<a class="chip" href="#/explorer?v=${v.id}">${esc(v.name)}</a>`).join("")}</div>`:""}
   ${qn?`<p class="muted">${qn} questions mention this.</p>`:""}
   ${res.sort((a,b)=>b.sc-a.sc).map(r=>r.sut?`<div class="sres"><span class="tag">Sutton</span> <b>${esc(r.sut.topic)}</b> <span class="muted">${esc(r.sut.src)}</span><p>${hi(r.sut.points.join(" · ").slice(0,260))}…</p><a href="#/learn/${SUT_MOD[r.sut.section]||r.sut.section}/sutton">Open</a></div>`:`<div class="sres"><a href="#/learn/${r.s.key}/${r.t.id}"><b>${r.s.num}. ${r.s.title} › ${r.t.title}</b></a> ${window.IRCite(r.t.refs)}<p>…${hi(r.snip)}…</p></div>`).join("") || "<p>No matches.</p>"}</div>`;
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
  if (parts[0]==="dsa") return "DSA simulator – Radyssey";
  if (parts[0]==="learn") { const s = SECS.find(x=>x.key===parts[1]); if (s) { const t = parts[2] && s.topics.find(x=>x.id===parts[2]); return (t ? t.title+" – "+s.title : s.title) + sfx; } }
  return (TNAME[parts[0]] || "Not found") + sfx;
}
function route(){
  const h = location.hash.slice(1) || "/"; const [path, qs] = h.split("?"); const params = new URLSearchParams(qs||""); const parts = path.split("/").filter(Boolean);
  const tok = ++routeTok;
  document.title = pageTitle(parts);
  nav.querySelectorAll(".navlinks a").forEach(a=>a.classList.toggle("on", a.dataset.r === (parts[0]||"home")));
  nav.querySelectorAll("[data-t]").forEach(a=>a.classList.toggle("on", a.dataset.t === parts.slice(1,3).join("/")));
  closeNav();
  const hs = document.getElementById("hsim"); if (hs) { if (parts[0]==="dsa") hs.setAttribute("aria-current","page"); else hs.removeAttribute("aria-current"); }
  const isExp = parts[0]==="explorer";
  if (!isExp && window.IR3D) IR3D.destroy();
  if (parts[0]!=="dsa" && window.IRDSA) IRDSA.destroy();
  document.body.classList.toggle("explorer", isExp);
  const same = last.split("/")[1]===parts[0] && last.split("/")[2]===parts[1] && parts[0]==="learn";
  last = path;
  if (same && parts[2]) { const el = document.getElementById("t-"+parts[2]); if (el) { el.scrollIntoView({behavior:"smooth"}); return; } }
  if (!parts.length) return home();
  /* the 3D meshes load on demand: wait for them before the explorer and DSA pages, unless a newer route arrives */
  const after = fn => {
    if (!window.IRAnat || !IRAnat.ready) return fn();
    main.innerHTML = `<div class="page"><p class="loading" role="status">Loading 3D anatomy…</p></div>`;
    Promise.resolve(IRAnat.ready()).catch(e=>console.error(e)).then(()=>{ if (tok===routeTok) fn(); });
  };
  switch(parts[0]){
    case "learn": return learn(parts[1], parts[2]);
    case "dsa": return after(()=>{ IRDSA.destroy(); IRDSA.render(main, params); });
    case "explorer": try { localStorage.setItem("ir-explored","1"); } catch(e){}
      return after(()=>{ main.innerHTML = `<div class="xpage"></div>`; IR3D.mount(main.firstChild, {focus: params.get("v")}); });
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
document.addEventListener("keydown", e=>{ if (e.key==="Escape" && document.body.classList.contains("nav-open")) { closeNav(); burger.focus(); } });
burger.onclick = ()=>burger.setAttribute("aria-expanded", String(document.body.classList.toggle("nav-open")));
buildNav(); window.addEventListener("hashchange", route); route();
})();
