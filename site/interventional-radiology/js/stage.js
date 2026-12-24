/* What stands on the stage beside each topic: a device in 3D (../assets/bench), the vessels in 3D (anatomy3d.js) or a tool (widgets*.js).
   Written per topic as a list, the first one opens by itself:
     "balloon"            a device from assets/bench/models
     "#npo"               a tool from widgets1.js or widgets2.js
     ["Name", "sma ima"]  vessels, walked through one by one
   A link sets the stage: #/learn/kit/pta?s=balloon&use=3 opens step 4 of the balloon, ?s=v shows the vessels. */
(function(){
"use strict";
const MAP = {
  prep:["#npo","carm"], consent:["#checklist"], bleed:["#bleedrisk"], hemostasis:["closure",["Groin vessels","rcfa rpfa rsfa rcfv rinfepi"]],
  sizing:["access","#sizer"], wires:["wires","#wires"], catheters:["catheters","#catheters"], pta:["balloon","#balloon"], stents:["stent","selfstent","#stent"], embolics:["coils","beads","micro","#embolic"],
  femoral:["access","#femoral",["Groin vessels","reia rinfepi rcfa rpfa rsfa rcfv rfnerve"]], radial:["#barbeau",["Arm arteries","lsubcl laxill lbrach lradial lulnar"],"access"], accesscx:["closure",["Groin vessels","rcfa rcfv rpfa rinfepi reia"]], air:["port",["Central veins","rij rbrv svc"]], rates:["injector","#rates"], reading:["carm","#dsa"],
  landmarks:[["Aortic landmarks","aorta_ab coeliac sma rrenal lrenal ima rcia"],"#landmarks"], celiac:[["Coeliac trunk","coeliac lga splenic dpanc pmagna lgea cha gda spda rgea pha rha cystic lha"],"#celiac"], sma:[["SMA and IMA","sma ipda midcolic riolan midcolicL rcolic ileocolic ima lcolic sigmoid suprectal"]], pelvic:[["Iliac branches","rcia riia rpdiv riliolumb rlatsac rsglut radiv riglut robt ripud ruterine reia rinfepi rdcia"],"#pelvic"],
  gibleed:["micro",["Bowel arteries","coeliac gda sma midcolic rcolic ileocolic ima lcolic sigmoid suprectal"],"#giflow"], trauma:[["Aorta and kidneys","aorta_th lsubcl aorta_ab rrenal lrenal splenic"],"coils"], pelvictrauma:[["Pelvic arteries","riia rpdiv rsglut rlatsac riliolumb radiv robt ripud rcorona"],"coils","beads"], hemoptysis:[["Bronchial arteries","aorta_th rbronch lbronch rima lima"],"beads"], ob:[["Uterine arteries","riia radiv ruterine luterine ripud"],"beads"], pulm:["coils",["Way to the lungs","rcfv rciv ivc svc"]],
  lowerlimb:["clot","balloon","selfstent",["Leg arteries","rcfa rpfa rsfa rpop rata rdp rtpt rper rpta"],"#tasc","#tpa"], upperlimb:[["Arm arteries","lsubcl lvert lima laxill lbrach lradial lulnar"]], mesischemia:[["SMA and collaterals","coeliac gda ipda sma midcolic riolan ima"],"clot","stent"], aneurysm:["evar","#endoleak",["Aorta and branches","aorta_ab rlumb0 rlumb1 ima rcia riia"]], visceral:[["Visceral arteries","splenic cha gda rrenal lrenal sma"],"coils","stent"],
  ivc:["filter","#ivcfilter",["Vena cava","ivc rrv lrv rciv lciv lrv_retro livc"]], pcd:["clot",["Leg veins","rcfv reiv rciv lciv ivc"],"filter"], compression:["#compress",["Compressed veins","lciv rcia lrv sma aorta_ab"],"selfstent"], svc:[["Superior vena cava","svc rbrv lbrv rij azygos"],"selfstent"], insuff:[["Deep veins","rcfv reiv rciv ivc rgonv lgonv lrv"]], lymphanat:[["Lymphatics","rlumbtrunk llumbtrunk cchyli tduct lsubv lij"],"#lymph"], tde:["#tdesteps","micro",["Thoracic duct","cchyli tduct lsubv"]],
  portal:[["Portal system","pv smv splv imv rpv lpv coronary paraumb grshunt"],"#hvpg","#collaterals"], tips:["tips","#tips",["Tract of a TIPS","rij svc rhv rpv pv splv"]], brto:["#brto",["Gastrorenal shunt","coronary grshunt lrv ivc splv"],"coils"],
  ablation:["ablation","#ablation"], abcompare:["ablation"], tace:["beads","micro","#tace",["Liver arteries","coeliac cha gda pha rha lha cystic rrha rlha"]], tare:["beads",["Liver arteries","coeliac cha gda pha rha lha cystic"]], pve:[["Portal branches","pv rpv lpv"],"coils"], renalmass:["ablation",["Kidney vessels","rrenal rrv ivc"],"biopsy"],
  liver:["biopsy",["Way through the veins","rij svc ivc rhv mhv lhv"]], ptc:["bile","#ptcsteps"], psc:["bile"], chole:["drain","#chole"],
  pcn:["kidney","#brodel"], uae:[["Uterine arteries","rcfa riia radiv ruterine luterine"],"beads"], pae:[["Prostatic arteries","riia radiv ruterine ripud robt"],"beads"], avs:[["Adrenal veins","ivc rrv lrv lgonv"]],
  dialysis:["dialysis","#dialysis",["Arm vessels","lbrach lradial lceph lbasilic laxv lsubv svc"]], cvc:["port","#linechooser",["Central veins","rij rsubv rbrv svc"]], picc:["#picc",["Arm veins","rbasilic rceph raxv rsubv rbrv svc"],"port"], drain:["drain"], thora:["drain"], gtube:["gtube","#gtube"]
};
const models = () => (window.RDY_MODELS || {}).list || {}, up = "../assets/", ver = document.documentElement.dataset.v ? "?v=" + document.documentElement.dataset.v : "";
const wide = matchMedia("(min-width: 1000px)");
/** The things on the stage of a topic: {id, k: model|tool|vessels, t: name, pic} */
function items(topic){
  return (MAP[topic] || []).map(x => Array.isArray(x) ? {id:"v", k:"vessels", t:x[0], ids:x[1].split(" "), pic:"v-" + topic}
    : x[0] === "#" ? {id:x.slice(1), k:"tool", t:(window.IR_TOOLS || {})[x.slice(1)] || x.slice(1), pic:"w-" + x.slice(1), w:x.slice(1)}
    : models()[x] ? {id:x, k:"model", t:models()[x].t, pic:x} : null).filter(Boolean).map((x, i, L) => L.findIndex(y => y.id === x.id) === i ? x : {...x, id:"t-" + x.id});
}
const pic = p => up + "posters/" + p + ".webp" + ver;
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

let turn = 0, sheet = null, now = null, ctx = {};
function shut(){ if (window.RdyBench) RdyBench.close(); if (window.IR3D) IR3D.destroy(); }
function clear(){ turn++; shut(); if (sheet) { sheet.remove(); sheet = null; document.body.classList.remove("sheeted"); } now = null; ctx = {}; }
/** Three.js and the bodies are fetched when they are first needed. */
const bodies = () => IRLibs().then(() => IRAnat.ready());
const sorry = (el, what) => { el.innerHTML = `<p class="st-msg">${what} could not be loaded. Check the connection and try again.</p>`; };

async function fill(el, it, state){
  const my = ++turn, st = {...state}; now = it.id; if (ctx.kind) ctx.kind(it.k);
  if (it.k !== "model" && window.RdyBench) RdyBench.close(); if (it.k !== "vessels" && window.IR3D) IR3D.destroy(); el.className = "st-body " + it.k;
  if (it.k === "tool") { el.innerHTML = `<div class="widget" data-w="${it.w}"></div>`; try { IRW[it.w](el.firstChild); RadyTheme.ranges(el.firstChild); } catch(e){ console.error(e); el.innerHTML = '<p class="st-msg">This tool could not be opened.</p>'; } return; }
  if (it.k === "vessels") {
    if (el.firstChild && el.firstChild.dataset && el.firstChild.dataset.v && IR3D._state()) { if (st.v) IR3D.focus(st.v); return; }
    el.innerHTML = '<p class="st-msg" role="status">Loading the 3D anatomy</p>'; try { await bodies(); } catch(e){ console.error(e); if (my === turn) sorry(el, "The 3D anatomy"); return; }
    if (my !== turn || !el.isConnected) return; el.innerHTML = '<div class="st-3d" data-v="1"></div>'; IR3D.mount(el.firstChild, {walk:{t:it.t, ids:it.ids}, focus:st.v}); return;
  }
  delete st.v; if (!el.querySelector(".rdy-view")) el.innerHTML = '<div class="st-3d"></div>';
  try { await RdyBench.open(el.firstChild, {id:it.id, words:ctx.words, onWords:ctx.tell, ...st}); if (my !== turn && (!el.isConnected || now === null)) RdyBench.close(); } catch(e){ console.error(e); if (my === turn) sorry(el, "The model"); }
}
/** Phones: the model gets the whole screen, and a button to go back to the text. */
function open(it, state){
  clear(); const d = document.createElement("div"); d.className = "st-sheet"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", it.t);
  d.innerHTML = `<div class="st-top"><b>${esc(it.t)}</b><button type="button" class="rbtn small">Back to the text</button></div><div class="st-body"></div>`; document.body.append(d); document.body.classList.add("sheeted"); sheet = d;
  const back = document.activeElement, end = () => { clear(); document.removeEventListener("keydown", key); if (back && back.isConnected) back.focus({preventScroll:true}); }, key = e => { if (e.key === "Escape" && !e.defaultPrevented) end(); };
  d.querySelector("button").onclick = end; document.addEventListener("keydown", key); d.querySelector("button").focus({preventScroll:true}); fill(d.querySelector(".st-body"), it, state);
}
/** Build the stage of a topic in host. sel: the thing that is open; state: how a device stands (use, open, part, ...) or which vessel (v).
    o: words (element for the descriptions), tell() when they are wanted, pick(id) when a tab is pressed, kind(k) what stands on the stage now. */
function mount(host, topic, sel, state, o){
  const L = items(topic), at = id => L.find(x => x.id === id); ctx = {}; if (!L.length) { host.hidden = true; return {show(){}}; } host.hidden = false;
  if (!wide.matches) {                                                                                 // one picture per thing; the tools stand in the text
    const C = L.filter(x => x.k !== "tool"), tool = x => { const w = document.querySelector(`.read .widget[data-w="${x.w}"]`); if (w) w.scrollIntoView({block:"start"}); };
    host.innerHTML = C.length ? `<ul class="st-cards">${C.map(x => `<li><button type="button" data-s="${x.id}"><img src="${pic(x.pic)}" alt="" width="800" height="600" loading="lazy"><b>${esc(x.t)}</b><span>${x.k === "model" ? "Open it in 3D" : "See them in 3D"}</span></button></li>`).join("")}</ul>` : ""; host.hidden = !C.length;
    host.querySelectorAll("[data-s]").forEach(b => b.onclick = () => open(at(b.dataset.s))); const show = (id, st) => { const x = at(id); if (x) x.k === "tool" ? tool(x) : open(x, st); }; if (sel) setTimeout(() => show(sel, state), 40); return {show};
  }
  ctx = {words:o.words, tell:o.tell, kind:o.kind};
  host.innerHTML = `<div class="st-tabs" role="tablist" aria-label="On the stage">${L.map(x => `<button type="button" role="tab" data-s="${x.id}">${esc(x.t)}</button>`).join("")}</div><div class="st-body"></div>`;
  const body = host.querySelector(".st-body"), tabs = [...host.querySelectorAll("[role=tab]")];
  const show = (id, st) => { const x = at(id) || L[0]; tabs.forEach(b => { const on = b.dataset.s === x.id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; }); document.querySelectorAll(".totool").forEach(a => { a.hidden = a.dataset.s === x.id; }); if (now === x.id && !(st && Object.keys(st).length)) return; fill(body, x, st); };
  tabs.forEach((b, i) => { b.onclick = () => o.pick(b.dataset.s); b.onkeydown = e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click(); }; });
  now = null; show(sel, state); return {show};
}
window.IRStage = {items, mount, clear, open, pic, wide, MAP};
})();
