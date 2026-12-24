// Radyssey: what every page shares besides its looks. Loaded in <head> without defer, so no page flashes the wrong light.
//  1 room lights (dark or light)   2 menu on phones   3 find anything (Ctrl K)   4 folder links that also work from the disk
(function () {
  "use strict";
  var KEY = "quarto-color-scheme", root = document.documentElement, here = (document.currentScript && document.currentScript.src || "").replace(/assets\/[^\/]*$/, "");
  // The stored values are older than this design ("alternate" = dark, "default" = light) and stay, so nobody loses a choice.
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private window: the choice is not kept */ } }
  try { var old = localStorage.getItem("ir-theme"); if (old) { if (get() === null) set(old === "dark" ? "alternate" : "default"); localStorage.removeItem("ir-theme"); } } catch (e) { /* no storage */ }
  function isDark() { return get() !== "default"; }                       // no choice yet: lights off, as films want it
  function apply() {
    var dark = isDark(); root.dataset.theme = dark ? "dark" : "light";
    document.querySelectorAll(".rdy-theme").forEach(function (b) { b.setAttribute("aria-pressed", String(!dark)); b.title = dark ? "Room lights on" : "Room lights off"; b.setAttribute("aria-label", b.title); });
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.removeAttribute("media"); m.content = dark ? "#0f1c2d" : "#dbe5ee"; });
  }
  function flip() { set(isDark() ? "default" : "alternate"); apply(); window.dispatchEvent(new CustomEvent("rdy-theme", { detail: { dark: isDark() } })); }
  apply();
  window.addEventListener("storage", function (e) { if (e.key === KEY) { apply(); window.dispatchEvent(new CustomEvent("rdy-theme", { detail: { dark: isDark() } })); } });

  // ---------- find anything ----------
  var pal = null, wait = null;
  function index() { return wait || (wait = new Promise(function (ok) { if (window.RDY_INDEX) return ok(window.RDY_INDEX); var s = document.createElement("script"); s.src = here + "assets/search-index.js" + (root.dataset.v ? "?v=" + root.dataset.v : ""); s.onload = function () { ok(window.RDY_INDEX || []); }; s.onerror = function () { ok([]); }; document.head.appendChild(s); })); }
  /* small letters without accents; British and American spelling become the same word */
  var plain = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[ao]e/g, "e").replace(/ou/g, "o").replace(/ll/g, "l").replace(/([bt])re(s?)\b/g, "$1er$2").replace(/artefact/g, "artifact").replace(/grey/g, "gray").replace(/is(e|ing|ation)/g, "iz$1"); };
  function find() {
    if (pal) return; var back = document.activeElement;
    pal = document.createElement("div"); pal.className = "rdy-pal"; pal.setAttribute("role", "dialog"); pal.setAttribute("aria-modal", "true"); pal.setAttribute("aria-label", "Find anything");
    pal.innerHTML = '<div><input type="search" placeholder="A device, a part, a vessel, a topic, a case" aria-label="Find anything" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="rdy-hits"><ul id="rdy-hits" role="listbox"></ul><p></p></div>';
    var inp = pal.querySelector("input"), ul = pal.querySelector("ul"), note = pal.querySelector("p"), at = 0, L = [];
    function close() { if (!pal) return; pal.remove(); pal = null; document.removeEventListener("keydown", keys, true); if (back && back.focus) back.focus(); }
    function mark() { Array.prototype.forEach.call(ul.children, function (li, i) { li.classList.toggle("on", i === at); li.setAttribute("aria-selected", i === at); if (i === at) { li.scrollIntoView({ block: "nearest" }); inp.setAttribute("aria-activedescendant", li.id); } }); }
    function show(all) {
      var q = plain(inp.value.trim()), w = q.split(/\s+/).filter(Boolean);
      L = !w.length ? all.filter(function (r) { return r.top; }) : all.map(function (r) {
        var t = r.pt || (r.pt = plain(r.t)), k = r.pk || (r.pk = t + " " + plain((r.k || "") + " " + (r.w || ""))); if (!w.every(function (x) { return k.indexOf(x) >= 0; })) return null;
        return { r: r, s: (t === q ? 9 : t.indexOf(q) === 0 ? 6 : w.every(function (x) { return t.indexOf(x) >= 0; }) ? 4 : 1) + (r.g || 0) };
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 40).map(function (x) { return x.r; });
      at = 0; ul.replaceChildren.apply(ul, L.map(function (r, i) { var li = document.createElement("li"), a = document.createElement("a"), s = document.createElement("small"); li.id = "rdy-hit" + i; li.setAttribute("role", "option"); a.href = here + r.u; a.append(r.t); s.textContent = r.w || ""; a.append(s); li.append(a); li.onmousemove = function () { if (at !== i) { at = i; mark(); } }; return li; }));
      note.hidden = L.length > 0; note.textContent = all.length ? "Nothing matches. Try a shorter word." : "The index could not be loaded."; mark();
    }
    function keys(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (L.length) { at = (at + (e.key === "ArrowDown" ? 1 : L.length - 1)) % L.length; mark(); } }
      else if (e.key === "Enter" && ul.children[at]) { e.preventDefault(); ul.children[at].firstChild.click(); }
      else if (e.key === "Tab") { e.preventDefault(); inp.focus(); }
    }
    pal.addEventListener("click", function (e) { if (e.target === pal) close(); else if (e.target.closest("a")) setTimeout(close, 0); });
    document.addEventListener("keydown", keys, true); document.body.append(pal); inp.focus(); inp.oninput = function () { index().then(show); }; index().then(show);
  }

  // ---------- clicks shared by all pages ----------
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : e.target.parentElement, b; if (!t) return;
    if (t.closest(".rdy-theme")) return flip();
    if (t.closest(".rdy-find")) return find();
    if (t.closest(".skip")) { e.preventDefault(); b = document.querySelector("main"); if (b) { b.tabIndex = -1; b.focus({ preventScroll: true }); b.scrollIntoView(); } return; }      // not through the address: lessons keep their place there
    var hdr = document.querySelector(".rdy-hdr"), m = t.closest(".rdy-menu"); if (m) { m.setAttribute("aria-expanded", String(hdr.classList.toggle("open"))); return; }
    if (hdr && hdr.classList.contains("open") && !t.closest(".rdy-hdr nav")) { hdr.classList.remove("open"); hdr.querySelector(".rdy-menu").setAttribute("aria-expanded", "false"); }
    // opened from the disk there is no server that turns a folder into its index.html
    b = t.closest("a[href]"); if (b && location.protocol === "file:" && b.protocol === "file:" && /\/$/.test(b.pathname) && !e.defaultPrevented) { e.preventDefault(); location.href = b.href.replace(/^([^?#]*\/)/, "$1index.html"); }
  });
  document.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") { e.preventDefault(); find(); } else if (e.key === "Escape") { var h = document.querySelector(".rdy-hdr.open"); if (h) { h.classList.remove("open"); h.querySelector(".rdy-menu").focus(); } } });
  document.addEventListener("DOMContentLoaded", function () { apply(); var k = document.querySelector(".rdy-find kbd"); if (k && /Mac|iP/.test(navigator.platform || "")) k.textContent = "⌘ K"; });
  // ---------- scripts that are fetched when they are needed ----------
  var got = {}, V = root.dataset.v;
  /** Load a script by its address from the root of the site, once. */
  function load(p) { return got[p] || (got[p] = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = here + p + (V ? "?v=" + V : ""); s.async = false; s.onload = ok; s.onerror = function () { delete got[p]; s.remove(); no(new Error("Could not load " + p)); }; document.head.appendChild(s); })); }
  /** The coloured part of the sliders in el follows their thumbs, also when a script moves them. */
  function ranges(el) {
    var due = 0; function paint() { due = 0; el.querySelectorAll("input[type=range]").forEach(function (r) { var a = +r.min || 0, b = r.max === "" ? 100 : +r.max; r.style.setProperty("--p", (b > a ? (r.value - a) / (b - a) * 100 : 0) + "%"); }); }
    function soon() { if (!due) due = requestAnimationFrame(paint); } if (!el.dataset.ranges) { el.dataset.ranges = 1; ["input", "change", "click"].forEach(function (k) { el.addEventListener(k, soon); }); } paint(); soon();
  }
  window.RadyTheme = { load: load, ranges: ranges, isDark: isDark, flip: flip, find: find, plain: plain, root: here };
})();
