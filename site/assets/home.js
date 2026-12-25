// The home page: the machine that opens (a sharp still first, then the real 3D model in the same place; on phones a small film of pictures), own progress, and the way back to where a visitor left off.
(function () {
  "use strict";
  var $ = function (q, el) { return (el || document).querySelector(q); }, R = window.RadyTheme.root, still = matchMedia("(prefers-reduced-motion: reduce)").matches, get = function (k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };

  // ---------- the machine that opens ----------
  // The place in the film goes from 0 (closed) over .5 (exploded) to 1 (laid out); the 3D engine counts the same from 0 to 2.
  var FILMS = [["carm", "C-arm", "ir"], ["us", "Ultrasound machine", "us"], ["mr", "MRI scanner", "mr"]], N = 29, HALF = 14, hero = $(".hero"), img = $(".still img", hero), box = $(".live", hero), cv = $(".film", hero), g = cv.getContext("2d"), range = $("input", hero), pick = $(".pick", hero), link = $(".ends a", hero), small = matchMedia("(max-width: 760px)");
  var sets = {}, now = FILMS[0][0], at = 0, anim = 0, own = false, B = null, shown = null, no3d = false, turn = 0;

  // stills: closed, exploded, laid out, drawn by posters.mjs --hero in the same frame as the live model
  var still_ = function (id, v) { return R + "assets/posters/hero/" + id + "-" + (v < .25 ? 0 : v < .75 ? 1 : 2) + ".webp"; };
  function picture() { var u = still_(now, at); if (!small.matches && img.src !== u) img.src = u; }

  // the live model
  var words = function (id) { return (window.WORDS && WORDS[now] && WORDS[now].p) || {}; }, name = function (id) { var a = B && B.by.get(id), t = a && a.o.twin && a.o.twin !== true ? a.o.twin : id; return [t, (words()[t] || { n: t }).n]; };
  function frame() { if (!B) return; var w = box.clientWidth, h = box.clientHeight; B.inset({ l: w * .2, r: w * .08, t: h * .03, b: h * .04 }, true); if (B.auto && B.def) B.home(0); }
  function live() {
    if (small.matches || no3d) return; var id = now, my = ++turn; box.classList.remove("on"); shown = null;
    // the engine all at once; it runs in this order. RdyBench.model then finds it there and fetches the model
    ["viewer", "models", "three.min", "orbit", "kit", "tissue", "bench", "flesh", "acts", "monitor"].forEach(function (x) { RadyTheme.load("assets/bench/" + x + ".js").catch(function () {}); });
    RadyTheme.load("assets/bench/viewer.js").then(function () { return RdyBench.model(id); }).then(function () {
      if (my !== turn) return;
      if (!B) {
        B = new Bench(box, { name: function (i) { return name(i)[1]; }, onPick: function (i) { if (i) { link.href = R + "take-apart/#" + now + "?part=" + encodeURIComponent(name(i)[0]); link.click(); } } });
        if (!B.r || !B.rest) { no3d = true; B.dispose(); B = null; return begin(); }   // no graphics card: the stills do
        B.ctl.enableZoom = B.ctl.enablePan = false; B.cv.style.touchAction = "pan-y"; new ResizeObserver(frame).observe(box);
      }
      B.S.open = at * 2; B.S.hover = null; frame(); B.load(MACHINES[id]); B.t = at * 2; B.pose(); frame(); return B.warm();
    }).then(function () {
      if (my !== turn || !B) return; if (B.S.open !== at * 2) B.set({ open: at * 2 }, true);
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (my !== turn) return; shown = id; box.classList.add("on"); setTimeout(begin, 260); }); });
    }).catch(function (e) { console.error(e); if (my === turn) { no3d = true; begin(); } });
  }

  // the film for phones: the pictures up to the opened machine come first, the others when those are there
  function film(id) {
    if (sets[id]) return sets[id]; var s = sets[id] = { img: [] }, left = 0;
    function load(i) { var m = new Image(); m.decoding = "async"; m.onload = m.onerror = function () { if (s === film(now)) draw(); if (i <= HALF && !--left) for (var j = HALF + 2; j < N; j += 2) load(j); }; m.src = R + "assets/posters/film/" + id + "-640/" + String(i).padStart(2, "0") + ".webp"; s.img[i] = m; }
    for (var i = 0; i <= HALF; i += 2) left++; for (i = 0; i <= HALF; i += 2) load(i); return s;
  }
  function draw() {
    if (!small.matches) return; var s = film(now), i = Math.round(at * (N - 1)), m = null, ok = function (x) { return x && x.complete && x.naturalWidth; }; for (var d = 0; d < N && !m; d++) m = ok(s.img[i - d]) ? s.img[i - d] : ok(s.img[i + d]) ? s.img[i + d] : null; if (!m) return;
    if (cv.width !== m.naturalWidth) { cv.width = m.naturalWidth; cv.height = m.naturalHeight; } g.clearRect(0, 0, cv.width, cv.height); g.drawImage(m, 0, 0); hero.classList.add("on");
  }
  function ready(v) { if (!small.matches) return true; var s = film(now), n = Math.ceil(v * (N - 1)); for (var i = 0; i <= n; i++) if (s.img[i] && !s.img[i].complete) return false; return true; }

  /** exact: the model stands there in this very picture. Otherwise it follows the hand softly. */
  function show(v, exact) { at = Math.min(1, Math.max(0, v)); range.value = at * 1000; range.style.setProperty("--p", at * 100 + "%"); range.setAttribute("aria-valuetext", at < .08 ? "Closed" : at < .4 ? "Covers off" : at < .75 ? "Exploded" : "Laid out"); if (small.matches) draw(); else if (B && shown === now) B.set({ open: at * 2 }, !!exact); else picture(); }
  function glide(to, ms) { cancelAnimationFrame(anim); var from = at, run = 0, last = 0; if (still || !small.matches && shown !== now) return show(to, true); anim = requestAnimationFrame(function f(t) { var d = last ? Math.min(40, t - last) : 0, k = Math.min(1, (run + d) / ms), v = from + (to - from) * k * k * (3 - 2 * k); last = t; if (ready(v)) { run += d; show(v, true); } if (run < ms) anim = requestAnimationFrame(f); }); }
  // it opens as soon as it can be seen, and not under the hand of a reader who has already moved it
  function begin() { if (own || document.hidden || !small.matches && shown !== now && !no3d) return; own = true; glide(.5, 1500); }
  function choose(id, b) { if (id === now) return; cancelAnimationFrame(anim); now = id; Array.prototype.forEach.call(pick.children, function (c) { c.setAttribute("aria-pressed", c === b); }); link.href = R + "take-apart/#" + now; own = false; shown = null; show(0); if (small.matches) begin(); else if (no3d) begin(); else live(); }
  FILMS.forEach(function (q) { var b = document.createElement("button"); b.type = "button"; b.className = "room-" + q[2]; b.textContent = q[1]; b.setAttribute("aria-pressed", q[0] === now); b.onclick = function () { choose(q[0], b); }; pick.append(b); });
  range.oninput = function () { own = true; cancelAnimationFrame(anim); show(range.value / 1000); };
  function start() { if (small.matches) { film(now); begin(); } else if (B) { shown = null; live(); } else live(); }
  start(); document.addEventListener("visibilitychange", begin); small.addEventListener("change", function () { show(at); start(); });

  // ---------- own progress, and the way back to where this browser left off ----------
  (function () {
    var T; try { T = JSON.parse($("#tally").textContent.replace(/<!--[\s\S]*?-->/g, "")); } catch (e) { return; }
    var P = get("radyssey:physics-labs") || {}, M = get("radyssey:mri-labs") || {}, ir = get("ir-last") || {}, L = (get("ir-atlas-v1") || {}).learned || {};
    var done = function (list, S) { return list.filter(function (l) { var p = S["p." + l[0]]; return p && p.seen && (p.tries || []).length >= l[2]; }).length; };
    var own = function (k, a, b, more) { var e = $('[data-own="' + k + '"]'); if (!e) return; e.innerHTML = "<span>" + a + " of " + b + " done" + (more || "") + '</span><i><i style="width:' + (b ? a / b * 100 : 0) + '%"></i></i>'; e.hidden = false; };
    own("ph", done(T.ph, P), T.ph.length, ". MRI: " + done(T.mr, M) + " of " + T.mr.length);
    own("ir", T.ir.filter(function (t) { return L[t]; }).length, T.ir.length);

    // each course writes down its place, and that it was the one used last (radyssey:last)
    var title = function (list, id) { var l = list.filter(function (x) { return x[0] === id; })[0]; return l && l[1]; };
    var at = { ph: title(T.ph, P.last) && { title: title(T.ph, P.last), url: "physics/#" + P.last, key: P.last }, mr: title(T.mr, M.last) && { title: title(T.mr, M.last), url: "mri-physics/#" + M.last, key: M.last },
      ir: ir.key && { title: ir.title || "Interventional radiology", url: "interventional-radiology/#/learn/" + ir.key + (ir.t ? "/" + ir.t : ""), key: ir.key + "/" + (ir.t || "") } };
    var order = ["ph", "mr", "ir"].filter(function (k) { return at[k]; }), latest = get("radyssey:last"); if (!order.length) return; if (!at[latest]) latest = order[0];
    var a = $("#go"); a.href = R + at[latest].url; a.textContent = "Carry on: " + at[latest].title;
  })();
})();
