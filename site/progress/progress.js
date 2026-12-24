// Reads what every lesson keeps in this browser and shows it on one page. Nothing is sent anywhere.
(function () {
  "use strict";
  var F = JSON.parse(document.getElementById("facts").textContent.replace(/<!--[\s\S]*?-->/g, "") || "{}"), box = document.querySelector(".lessons"), next = document.querySelector(".next"), msg = document.getElementById("msg");
  // every address in localStorage that belongs to a lesson
  var KEYS = /^(ir-atlas-v1|ir-last|ir-explored|ir-run-day|ir-oncall|ir-simcases|ir-simlab|radyssey:.+)$/, TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>';
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch (e) { return {}; } }
  function all() { var o = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (KEYS.test(k)) o[k] = localStorage.getItem(k); } } catch (e) { /* storage is off */ } return o; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function bar(a, b) { return '<span class="bar" role="img" aria-label="' + a + " of " + b + '"><i style="width:' + (b ? Math.round(a / b * 100) : 0) + '%"></i></span>' + a + " of " + b; }
  function sec(room, u, t, p, html) { return '<section class="room-' + room + '"><h2><a href="../' + u + '">' + t + "</a></h2>" + (p ? "<p>" + p + "</p>" : "") + html + "</section>"; }
  function chips(L) { return '<ul class="chips">' + L.map(function (c) { return '<li><a href="../' + c[0] + '"' + (c[2] ? ' class="on"' : "") + ">" + (c[2] ? TICK : "") + "<span>" + esc(c[1]) + (c[3] ? ", " + esc(c[3]) : "") + (c[2] ? '<span class="vh"> done</span>' : "") + "</span></a></li>"; }).join("") + "</ul>"; }
  function lab(id) { return (F.mri || []).filter(function (m) { return m[0] === id; })[0]; }
  function n(x, one, many) { return x + " " + (x === 1 ? one : many || one + "s"); }

  function draw() {
    var S = get("ir-atlas-v1"), L = S.learned || {}, Q = S.mcq || {}, C = S.cards || {}, cases = get("ir-simcases"), calls = get("ir-oncall"), B = get("radyssey:bench"), G = get("radyssey:graf"), M = get("radyssey:mri-physics"), ML = get("radyssey:mri-labs"), last = get("ir-last"), today = Math.floor(Date.now() / 864e5), h = "", any = Object.keys(all()).length;
    var due = Object.keys(C).filter(function (k) { return C[k].due <= today; }).length, wrong = Object.keys(Q).filter(function (k) { return !Q[k].last; }).length;
    // what to do next: one thing
    next.innerHTML = !any ? "<p>Nothing here yet. Mark a topic as learned, answer a question or open a model, and it appears on this page.</p><a class=\"rbtn primary\" href=\"../interventional-radiology/#/learn/safe\">Start IR week 1</a>"
      : due ? "<p><b>" + n(due, "flashcard") + "</b> " + (due === 1 ? "is" : "are") + ' due today.</p><a class="rbtn primary" href="../interventional-radiology/#/cards">Review ' + (due === 1 ? "it" : "them") + "</a>"
      : wrong ? "<p><b>" + n(wrong, "question") + '</b> to go over again.</p><a class="rbtn primary" href="../interventional-radiology/#/quiz">Practise</a>'
      : last.key ? "<p>You were last at <b>" + esc(last.title || "the IR course") + '</b>.</p><a class="rbtn primary" href="../interventional-radiology/#/learn/' + esc(last.key) + (last.t ? "/" + esc(last.t) : "") + '">Carry on</a>' : lab(ML.last) ? "<p>You were last at <b>" + esc(lab(ML.last)[1]) + '</b> in Inside the magnet.</p><a class="rbtn primary" href="../mri-physics/#' + esc(ML.last) + '">Carry on</a>' : "";
    h += sec("ir", "interventional-radiology/", "Interventional radiology", "", '<table class="mods"><thead><tr><th>Module</th><th>Topics learned</th><th>Questions right</th><th>Night call</th></tr></thead><tbody>' + (F.modules || []).map(function (m) {
      var done = m.topics.filter(function (t) { return L[m.key + "/" + t]; }).length, qs = m.q.filter(function (q) { return Q[q]; }), ok = qs.filter(function (q) { return Q[q].last; }).length, c = calls[m.key];
      return '<tr><td><a href="../interventional-radiology/#/learn/' + m.key + '">' + esc(m.title) + "</a></td><td>" + bar(done, m.topics.length) + "</td><td>" + (qs.length ? ok + " of " + qs.length + " answered" : "") + "</td><td>" + (c && c.total ? c.right + " of " + c.total : "") + "</td></tr>"; }).join("") + "</tbody></table>");
    h += sec("ir", "dsa-simulator/", "Run simulator", Object.keys(cases).length ? "" : "No case solved yet.", chips((F.cases || []).map(function (c) { return ["dsa-simulator/" + c[0] + "/", c[1], cases[c[0]]]; })));
    var seen = (F.models || []).filter(function (m) { return B["seen:" + m[0]]; }).length;
    h += sec("ir", "take-apart/", "Models taken apart", seen + " of " + (F.models || []).length + " opened. The number behind a name is your best score in its quiz.", chips((F.models || []).map(function (m) { var b = B["best:" + m[0]]; return ["take-apart/#" + m[0], m[1], B["seen:" + m[0]], b ? b + " right" : ""]; })));
    h += sec("us", "graf-hip-ultrasound/", "Graf hip ultrasound", [G.answered ? G.score + " of " + G.answered + " answers right" + (G.answered < G.total ? ", " + (G.total - G.answered) + " still open" : "") + "." : "", G.babies && G.babies.n ? n(G.babies.n, "unknown hip", "unknown hips") + " measured, " + G.babies.ok + " typed correctly." : "", !G.answered && G.step ? "You are at step " + (G.step + 1) + " of the reading." : ""].filter(Boolean).join(" ") || "Not started.", "");
    var sets = Object.keys(M).filter(function (k) { return typeof M[k] === "number"; });
    var open = (F.mri || []).filter(function (m) { return (ML["p." + m[0]] || {}).seen; }).length;
    h += sec("mr", "mri-physics/", "Inside the magnet", open + " of " + (F.mri || []).length + " chapters opened. A tick means that everything to try in it is done." + (sets.length ? " Below them your best score in each set of questions." : ""), chips((F.mri || []).map(function (m) { var p = ML["p." + m[0]] || {}, t = (p.tries || []).length; return ["mri-physics/#" + m[0], m[1], p.seen && t >= m[2], p.seen && m[2] ? t + " of " + m[2] + " tried" : ""]; })) + (sets.length ? chips(sets.map(function (k) { return ["mri-physics/#quiz", k, M[k] >= 100, M[k] + "%"]; })) : ""));
    box.innerHTML = h;
  }
  function say(t) { msg.textContent = t; }
  document.getElementById("save").onclick = function () { var d = all(); if (!Object.keys(d).length) return say("There is no progress to save yet."); var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "radyssey", v: 1, saved: new Date().toISOString(), data: d }, null, 1)], { type: "application/json" })); a.download = "radyssey-progress-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); say("Saved. Load this file on the other computer."); };
  document.getElementById("load").onchange = function (e) { var f = e.target.files[0]; if (!f) return; f.text().then(function (t) { var d = JSON.parse(t), put = {}; if (d.app === "radyssey" && d.data) Object.keys(d.data).forEach(function (k) { if (KEYS.test(k) && typeof d.data[k] === "string") { JSON.parse(d.data[k].replace(/^(?![\[{"\d])[\s\S]*$/, "0")); put[k] = d.data[k]; } }); else if (d.learned && d.mcq) put["ir-atlas-v1"] = JSON.stringify(d); if (!Object.keys(put).length) throw 0; Object.keys(put).forEach(function (k) { localStorage.setItem(k, put[k]); }); draw(); say("Loaded."); }).catch(function () { say("That file is not a Radyssey progress file. Nothing was changed."); }); e.target.value = ""; };
  document.getElementById("wipe").onclick = function (e) { var b = e.target; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Press again to delete everything"; return void setTimeout(function () { delete b.dataset.sure; b.textContent = "Delete my progress"; }, 5000); } Object.keys(all()).forEach(function (k) { localStorage.removeItem(k); }); delete b.dataset.sure; b.textContent = "Delete my progress"; draw(); say("Deleted."); };
  draw(); addEventListener("storage", draw); addEventListener("pageshow", function (e) { if (e.persisted) draw(); });
})();
