// Reads what every lesson keeps in this browser and shows it on one page. Nothing is sent anywhere.
(function () {
  "use strict";
  var F = JSON.parse(document.getElementById("facts").textContent.replace(/<!--[\s\S]*?-->/g, "") || "{}"), box = document.querySelector(".lessons"), next = document.querySelector(".next"), msg = document.getElementById("msg");
  // every address in localStorage that belongs to a lesson
  var KEYS = /^(ir-atlas-v1|ir-last|ir-explored|ir-run-day|ir-oncall|ir-simcases|ir-simlab|radyssey:.+)$/, TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>';
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch (e) { return {}; } }
  function all() { var o = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (KEYS.test(k)) o[k] = localStorage.getItem(k); } } catch (e) { /* storage is off */ } return o; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n(x, one, many) { return x + " " + (x === 1 ? one : many || one + "s"); }
  function chips(L) { return '<ul class="chips">' + L.map(function (c) { return '<li><a href="../' + c[0] + '"' + (c[2] ? ' class="on"' : "") + ">" + (c[2] ? TICK : "") + "<span>" + esc(c[1]) + (c[3] ? ", " + esc(c[3]) : "") + (c[2] ? '<span class="vh"> done</span>' : "") + "</span></a></li>"; }).join("") + "</ul>"; }
  /** A closed row: its name, how far it is, and the details behind it. */
  function row(key, name, count, html) { return '<details data-row="' + key + '"><summary><span>' + esc(name) + "</span><small>" + count + "</small></summary><div>" + html + "</div></details>"; }
  function course(room, u, t, a, b, rows) { return '<section class="room-' + room + '"><h2><a href="../' + u + '">' + t + '</a></h2><p class="count"><span>' + a + " of " + b + ' done</span></p><span class="bar" role="img" aria-label="' + a + " of " + b + ' done"><i style="width:' + (b ? a / b * 100 : 0) + '%"></i></span><div class="rows">' + rows + "</div></section>"; }
  /** A lab is done when all its tasks are ticked; a machine, or a lab without any, once it has been opened. */
  function done(m, O) { var p = O["p." + m[0]] || {}; return !!p.seen && (p.tries || []).length >= m[2]; }
  function labs(L, O, u) { return chips(L.map(function (m) { var p = O["p." + m[0]] || {}, k = (p.tries || []).length; return [u + "#" + m[0], m[1], done(m, O), p.seen && m[2] ? k + " of " + m[2] + " tried" : ""]; })); }
  function count(L, O) { return L.filter(function (m) { return done(m, O); }).length; }
  function sets(u, B, pass) { var k = Object.keys(B).filter(function (q) { return typeof B[q] === "number"; }); return k.length ? chips(k.map(function (q) { return [u + "#quiz", q, B[q] >= pass, B[q] + "%"]; })) : ""; }

  function draw() {
    var S = get("ir-atlas-v1"), L = S.learned || {}, Q = S.mcq || {}, C = S.cards || {}, cases = get("ir-simcases"), calls = get("ir-oncall"), B = get("radyssey:bench"), G = get("radyssey:graf"), M = get("radyssey:mri-physics"), ML = get("radyssey:mri-labs"), P = get("radyssey:physics"), PL = get("radyssey:physics-labs"), last = get("ir-last"), today = Math.floor(Date.now() / 864e5), h = "", any = Object.keys(all()).filter(function (k) { return k !== "radyssey:last"; }).length;
    var open = [].map.call(box.querySelectorAll("details[open]"), function (d) { return d.dataset.row; });
    var due = Object.keys(C).filter(function (k) { return C[k].due <= today; }).length, wrong = Object.keys(Q).filter(function (k) { return !Q[k].last; }).length;
    var ph = F.physics || [], mr = F.mri || [], find = function (list, id) { return list.filter(function (m) { return m[0] === id; })[0]; };
    // what to do next: one thing. Each course notes that it was used last.
    var back = {}, at = find(ph, PL.last), am = find(mr, ML.last);
    if (at) back.ph = [at[1], "physics/#" + at[0]]; if (am) back.mr = [am[1], "mri-physics/#" + am[0]]; if (last.key) back.ir = [last.title || "Interventional radiology", "interventional-radiology/#/learn/" + last.key + (last.t ? "/" + last.t : "")];
    var go = back[get("radyssey:last")] || back.ph || back.mr || back.ir;
    var one = function (text, url, label) { return "<p>" + text + '</p><a class="rbtn primary" href="../' + url + '">' + label + "</a>"; };
    next.innerHTML = due ? one(n(due, "flashcard") + (due === 1 ? " is" : " are") + " due today.", "interventional-radiology/#/cards", "Review " + n(due, "flashcard"))
      : go ? one("Where you were last.", go[1], "Carry on: " + esc(go[0]))
      : wrong ? one(n(wrong, "question") + " to go over again.", "interventional-radiology/#/quiz", "Practise questions")
      : one(any ? "Nothing is waiting." : "Nothing here yet. Open a lab, learn a topic or answer a question, and it appears on this page.", "physics/", "Start Radiology physics") + (any ? "" : '<a href="../interventional-radiology/">Interventional radiology</a>');

    // physics, by chapter; MRI is a chapter with its own count
    var rows = (F.chapters || []).map(function (c) {
      if (c[1].indexOf("mri") >= 0) return row("mri", "MRI", count(mr, ML) + " of " + mr.length + " done", labs(mr, ML, "mri-physics/"));
      var list = c[1].map(function (id) { return find(ph, id); }).filter(Boolean); return list.length ? row("ph-" + list[0][0], c[0], count(list, PL) + " of " + list.length + " done", labs(list, PL, "physics/")) : "";
    }).join("");
    var pq = sets("physics/", P, 80), mq = sets("mri-physics/", M, 100);
    if (pq || mq) rows += row("ph-quiz", "Question results", "best score in each set", (pq ? "<h3>Radiology physics</h3>" + pq : "") + (mq ? "<h3>MRI</h3>" + mq : ""));
    h += course("ph", "physics/", "Radiology physics", count(ph, PL), ph.length, rows);

    // interventional radiology, by module
    var total = 0, got = 0; rows = (F.modules || []).map(function (m) {
      var d = m.topics.filter(function (t) { return L[m.key + "/" + t]; }).length, qs = m.q.filter(function (q) { return Q[q]; }), ok = qs.filter(function (q) { return Q[q].last; }).length, c = calls[m.key]; total += m.topics.length; got += d;
      var facts = [qs.length ? ok + " right of " + qs.length + " questions answered" : "No questions answered yet", c && c.total ? "night call " + c.right + " of " + c.total : ""].filter(Boolean).join(", ");
      return row("ir-" + m.key, m.title, d + " of " + m.topics.length + " done", "<p>" + facts + ".</p>" + chips(m.topics.map(function (t, i) { return ["interventional-radiology/#/learn/" + m.key + "/" + t, m.names[i], L[m.key + "/" + t]]; })));
    }).join("");
    var solved = (F.cases || []).filter(function (c) { return cases[c[0]]; }).length;
    rows += row("sim", "Run simulator", solved + " of " + (F.cases || []).length + " cases solved", chips((F.cases || []).map(function (c) { return ["dsa-simulator/" + c[0] + "/", c[1], cases[c[0]]]; })));
    h += course("ir", "interventional-radiology/", "Interventional radiology", got, total, rows);

    // what belongs to neither count
    var seen = (F.models || []).filter(function (m) { return B["seen:" + m[0]]; }).length;
    var hip = [G.answered ? G.score + " of " + G.answered + " answers right" + (G.answered < G.total ? ", " + (G.total - G.answered) + " still open" : "") + "." : "", G.babies && G.babies.n ? n(G.babies.n, "unknown hip", "unknown hips") + " measured, " + G.babies.ok + " typed correctly." : "", !G.answered && G.step ? "You are at step " + (G.step + 1) + " of the reading." : ""].filter(Boolean).join(" ");
    h += '<section class="also"><h2>Also</h2><div class="rows">'
      + row("models", "3D models", seen + " of " + (F.models || []).length + " opened", "<p>The number behind a name is your best score in its quiz.</p>" + chips((F.models || []).map(function (m) { var b = B["best:" + m[0]]; return ["take-apart/#" + m[0], m[1], B["seen:" + m[0]], b ? b + " right" : ""]; })))
      + row("hip", "Hip ultrasound", hip ? "started" : "not started", "<p>" + (hip || "Nothing kept yet.") + '</p><p><a href="../graf-hip-ultrasound/">Open the lesson</a></p>') + "</div></section>";
    box.innerHTML = h; open.forEach(function (k) { var d = box.querySelector('[data-row="' + k + '"]'); if (d) d.open = true; });
  }
  function say(t) { msg.textContent = t; }
  document.getElementById("save").onclick = function () { var d = all(); if (!Object.keys(d).length) return say("There is no progress to save yet."); var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "radyssey", v: 1, saved: new Date().toISOString(), data: d }, null, 1)], { type: "application/json" })); a.download = "radyssey-progress-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); say("Saved. Load this file on the other computer."); };
  document.getElementById("load").onchange = function (e) { var f = e.target.files[0]; if (!f) return; f.text().then(function (t) { var d = JSON.parse(t), put = {}; if (d.app === "radyssey" && d.data) Object.keys(d.data).forEach(function (k) { if (KEYS.test(k) && typeof d.data[k] === "string") { JSON.parse(d.data[k].replace(/^(?![\[{"\d])[\s\S]*$/, "0")); put[k] = d.data[k]; } }); else if (d.learned && d.mcq) put["ir-atlas-v1"] = JSON.stringify(d); if (!Object.keys(put).length) throw 0; Object.keys(put).forEach(function (k) { localStorage.setItem(k, put[k]); }); draw(); say("Loaded."); }).catch(function () { say("That file is not a Radyssey progress file. Nothing was changed."); }); e.target.value = ""; };
  document.getElementById("wipe").onclick = function (e) { var b = e.target; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Press again to delete everything"; return void setTimeout(function () { delete b.dataset.sure; b.textContent = "Delete my progress"; }, 5000); } Object.keys(all()).forEach(function (k) { localStorage.removeItem(k); }); delete b.dataset.sure; b.textContent = "Delete my progress"; draw(); say("Deleted."); };
  draw(); addEventListener("storage", draw); addEventListener("pageshow", function (e) { if (e.persisted) draw(); });
})();
