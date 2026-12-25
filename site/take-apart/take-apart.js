// The gallery and the full-page bench on one address: #balloon?use=2 opens a model, no hash shows the gallery.
(function () {
  "use strict";
  var root = document.documentElement, view = document.querySelector(".view"), rail = document.querySelector(".rail"), rooms = document.querySelector(".rooms"), title = document.title, M = null, v = null, turn = 0, seen = function () { try { return JSON.parse(localStorage.getItem("radyssey:bench") || "{}"); } catch (e) { return {}; } };
  // the filter row and the search field; without scripts the page is the plain list of all of them
  var sections = [].slice.call(document.querySelectorAll(".gallery section")), box = document.querySelector(".filter"), field = box.querySelector("input"), none = document.querySelector(".gallery .none"), only = "";
  function sift() {
    var words = field.value.toLowerCase().split(/\s+/).filter(Boolean), any = false;
    sections.forEach(function (s) { var n = 0; [].forEach.call(s.querySelectorAll("li"), function (li) { var t = li.firstElementChild.dataset.find, ok = words.every(function (w) { return t.indexOf(w) >= 0; }); li.hidden = !ok; if (ok) n++; }); s.hidden = !n || !!only && s.id !== only; s.querySelector("h2 small").textContent = n; if (!s.hidden) any = true; });
    none.textContent = any ? "" : "No model matches. Try another word, or press All.";
  }
  [["", "All"]].concat(sections.map(function (s) { return [s.id, s.dataset.name]; })).forEach(function (q) { var b = document.createElement("button"); b.type = "button"; b.textContent = q[1]; b.setAttribute("aria-pressed", q[0] === only); b.onclick = function () { only = q[0]; [].forEach.call(rooms.children, function (c) { c.setAttribute("aria-pressed", c === b); }); sift(); }; rooms.append(b); });
  field.addEventListener("input", sift); box.hidden = false;
  /** An address of a family or a group: nothing filtered, and there. */
  function show(id) { var e = document.getElementById(id); if (!e) return; only = ""; field.value = ""; [].forEach.call(rooms.children, function (c, i) { c.setAttribute("aria-pressed", !i); }); sift(); e.scrollIntoView(); }
  function list() {
    var S = seen(), all = document.createElement("a"); all.className = "all"; all.href = "#"; all.textContent = "All models"; all.onclick = function (e) { e.preventDefault(); history.pushState(null, "", location.pathname + location.search); route(); };
    rail.replaceChildren(all); M.groups.forEach(function (g) { var ids = Object.keys(M.list).filter(function (k) { return M.list[k].g === g[0]; }); if (!ids.length) return; var h = document.createElement("h2"); h.className = "room-" + (g[0] === "us" || g[0] === "mr" ? g[0] : "ir"); h.textContent = g[1]; rail.append(h); ids.forEach(function (id) { var a = document.createElement("a"); a.href = "#" + id; a.dataset.id = id; a.textContent = M.list[id].t; if (S["seen:" + id]) a.insertAdjacentHTML("beforeend", '<svg class="done" viewBox="0 0 16 16" aria-label="opened before"><path d="M3 8.5l3.2 3.2L13 5"/></svg>'); rail.append(a); }); });
  }
  function mark(id) { rail.querySelectorAll("a[data-id]").forEach(function (a) { var on = a.dataset.id === id; if (on) { a.setAttribute("aria-current", "page"); a.scrollIntoView({ block: "nearest", inline: "center" }); } else a.removeAttribute("aria-current"); }); }
  async function route() {
    var h = location.hash.slice(1), id = h.split("?")[0], my = ++turn;
    if (!id || /^room-|^main$/.test(id)) { root.classList.remove("benched"); document.title = title; RdyBench.close(); v = null; if (id && id !== "main") show(id); return; }
    if (!M) { try { await RdyBench.index(); } catch (e) { return fail(e); } M = window.RDY_MODELS; } if (my !== turn) return;
    if (!M.list[id]) { history.replaceState(null, "", location.pathname); return route(); }
    root.classList.add("benched"); list(); mark(id); document.title = M.list[id].t + " in 3D, Radyssey"; window.scrollTo(0, 0);
    try { var state = RdyBench.parse(h.split("?")[1]), q = v ? (await v.swap(id, state), v) : await RdyBench.open(view, Object.assign({ id: id, page: true, onState: function (S) { if (M.list[S.m] && !document.title.startsWith(M.list[S.m].t)) { document.title = M.list[S.m].t + " in 3D, Radyssey"; mark(S.m); } } }, state)); if (my === turn) v = q; } catch (e) { fail(e); }
  }
  function fail(e) { console.error(e); view.innerHTML = '<p style="padding:40px 24px">The model could not be loaded. Check the connection and reload the page.</p>'; root.classList.add("benched"); }
  addEventListener("hashchange", route); addEventListener("popstate", function () { if (!location.hash) route(); }); route();
})();
