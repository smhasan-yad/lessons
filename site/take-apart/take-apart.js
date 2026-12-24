// The gallery and the full-page bench on one address: #balloon?use=2 opens a model, no hash shows the gallery.
(function () {
  "use strict";
  var root = document.documentElement, view = document.querySelector(".view"), rail = document.querySelector(".rail"), rooms = document.querySelector(".rooms"), title = document.title, M = null, v = null, turn = 0, seen = function () { try { return JSON.parse(localStorage.getItem("radyssey:bench") || "{}"); } catch (e) { return {}; } };
  document.querySelectorAll(".gallery section").forEach(function (s) { var a = document.createElement("a"); a.href = "#" + s.id; a.textContent = s.querySelector("h2").textContent; a.onclick = function (e) { e.preventDefault(); s.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }; rooms.append(a); });
  function list() {
    var S = seen(), all = document.createElement("a"); all.className = "all"; all.href = "#"; all.textContent = "All models"; all.onclick = function (e) { e.preventDefault(); history.pushState(null, "", location.pathname + location.search); route(); };
    rail.replaceChildren(all); M.groups.forEach(function (g) { var ids = Object.keys(M.list).filter(function (k) { return M.list[k].g === g[0]; }); if (!ids.length) return; var h = document.createElement("h2"); h.className = "room-" + (g[0] === "us" || g[0] === "mr" ? g[0] : "ir"); h.textContent = g[1]; rail.append(h); ids.forEach(function (id) { var a = document.createElement("a"); a.href = "#" + id; a.dataset.id = id; a.textContent = M.list[id].t; if (S["seen:" + id]) a.insertAdjacentHTML("beforeend", '<svg class="done" viewBox="0 0 16 16" aria-label="opened before"><path d="M3 8.5l3.2 3.2L13 5"/></svg>'); rail.append(a); }); });
  }
  function mark(id) { rail.querySelectorAll("a[data-id]").forEach(function (a) { var on = a.dataset.id === id; if (on) { a.setAttribute("aria-current", "page"); a.scrollIntoView({ block: "nearest", inline: "center" }); } else a.removeAttribute("aria-current"); }); }
  async function route() {
    var h = location.hash.slice(1), id = h.split("?")[0], my = ++turn;
    if (!id || /^room-|^main$/.test(id)) { root.classList.remove("benched"); document.title = title; RdyBench.close(); v = null; if (id && id !== "main") { var s = document.getElementById(id); if (s) s.scrollIntoView(); } return; }
    if (!M) { try { await RdyBench.index(); } catch (e) { return fail(e); } M = window.RDY_MODELS; } if (my !== turn) return;
    if (!M.list[id]) { history.replaceState(null, "", location.pathname); return route(); }
    root.classList.add("benched"); list(); mark(id); document.title = M.list[id].t + " in 3D, Radyssey"; window.scrollTo(0, 0);
    try { var state = RdyBench.parse(h.split("?")[1]), q = v ? (await v.swap(id, state), v) : await RdyBench.open(view, Object.assign({ id: id, page: true, onState: function (S) { if (M.list[S.m] && !document.title.startsWith(M.list[S.m].t)) { document.title = M.list[S.m].t + " in 3D, Radyssey"; mark(S.m); } } }, state)); if (my === turn) v = q; } catch (e) { fail(e); }
  }
  function fail(e) { console.error(e); view.innerHTML = '<p style="padding:40px 24px">The model could not be loaded. Check the connection and reload the page.</p>'; root.classList.add("benched"); }
  addEventListener("hashchange", route); addEventListener("popstate", function () { if (!location.hash) route(); }); route();
})();
