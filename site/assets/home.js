// The home page: the machine that opens (a film of still pictures, no 3D is loaded), own progress, and the way back to where a visitor left off.
(function () {
  "use strict";
  var $ = function (q, el) { return (el || document).querySelector(q); }, R = window.RadyTheme.root, still = matchMedia("(prefers-reduced-motion: reduce)").matches, V = document.documentElement.dataset.v, get = function (k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };

  // ---------- the machine that opens ----------
  var FILMS = [["carm", "C-arm", "ir"], ["us", "Ultrasound machine", "us"], ["mr", "MRI scanner", "mr"]], N = 29, hero = $(".hero"), cv = $("canvas", hero), g = cv.getContext("2d"), range = $("input", hero), pick = $(".pick", hero), link = $(".ends a", hero), small = matchMedia("(max-width: 760px)"), sets = {}, now = FILMS[0][0], at = 0, want = 0, anim = 0;
  function film(id) { var w = small.matches ? 640 : 1600, step = small.matches ? 2 : 1, k = id + w; if (sets[k]) return sets[k]; var s = sets[k] = { img: [], n: 0, all: 0 }; for (var i = 0; i < N; i += step) { var m = new Image(); s.all++; m.decoding = "async"; m.onload = function () { s.n++; if (s === film(now)) draw(); }; m.src = R + "assets/posters/film/" + id + "-" + w + "/" + String(i).padStart(2, "0") + ".webp" + (V ? "?v=" + V : ""); s.img[i] = m; } return s; }
  function draw() {
    var s = film(now), x = at * (N - 1), i = Math.round(x), m = null; for (var d = 0; d < N && !m; d++) { if (s.img[i - d] && s.img[i - d].complete && s.img[i - d].naturalWidth) m = s.img[i - d]; else if (s.img[i + d] && s.img[i + d].complete && s.img[i + d].naturalWidth) m = s.img[i + d]; } if (!m) return;
    if (cv.width !== m.naturalWidth) { cv.width = m.naturalWidth; cv.height = m.naturalHeight; } g.clearRect(0, 0, cv.width, cv.height); g.drawImage(m, 0, 0); hero.classList.add("on");
  }
  function show(v) { at = Math.min(1, Math.max(0, v)); range.value = at * 1000; range.style.setProperty("--p", at * 100 + "%"); range.setAttribute("aria-valuetext", at < .08 ? "Closed" : at < .4 ? "Covers off" : at < .75 ? "Exploded" : "Laid out"); draw(); }
  function glide(to, ms) { cancelAnimationFrame(anim); var from = at, t0 = performance.now(); if (still) return show(to); (function f(t) { var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; show(from + (to - from) * e); if (k < 1) anim = requestAnimationFrame(f); })(t0); }
  FILMS.forEach(function (q) { var b = document.createElement("button"); b.type = "button"; b.className = "room-" + q[2]; b.textContent = q[1]; b.setAttribute("aria-pressed", q[0] === now); b.onclick = function () { now = q[0]; Array.prototype.forEach.call(pick.children, function (c) { c.setAttribute("aria-pressed", c === b); }); link.href = R + "take-apart/#" + now; film(now); show(0); wait(function () { glide(.5, 2600); }); }; pick.append(b); });
  range.oninput = function () { cancelAnimationFrame(anim); show(range.value / 1000); };
  /** Runs f as soon as enough of the film is there to move without jumping. */
  function wait(f) { var s = film(now), id = now, t = setInterval(function () { if (id !== now) return clearInterval(t); if (s.n >= s.all * .8) { clearInterval(t); f(); } }, 120); }
  function begin() { film(now); wait(function () { if (at === 0 && !document.hidden) glide(.5, 3200); }); }
  if (document.readyState === "complete") setTimeout(begin, 300); else addEventListener("load", function () { setTimeout(begin, 300); });
  small.addEventListener("change", function () { film(now); draw(); });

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
