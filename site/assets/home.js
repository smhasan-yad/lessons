// The home page: the machine that opens (a film of still pictures, no 3D is loaded), own progress, and the way back to where a visitor left off.
(function () {
  "use strict";
  var $ = function (q, el) { return (el || document).querySelector(q); }, R = window.RadyTheme.root, still = matchMedia("(prefers-reduced-motion: reduce)").matches, get = function (k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };

  // ---------- the machine that opens ----------
  var FILMS = [["carm", "C-arm", "ir"], ["us", "Ultrasound machine", "us"], ["mr", "MRI scanner", "mr"]], N = 29, HALF = 14, hero = $(".hero"), cv = $("canvas", hero), g = cv.getContext("2d"), range = $("input", hero), pick = $(".pick", hero), link = $(".ends a", hero), small = matchMedia("(max-width: 760px)"), sets = {}, now = FILMS[0][0], at = 0, want = 0, anim = 0, own = false;
  /** The pictures up to the opened machine come first, the others when those are there. */
  function film(id) {
    var w = small.matches ? 640 : 1600, step = small.matches ? 2 : 1, k = id + w; if (sets[k]) return sets[k]; var s = sets[k] = { img: [] }, left = 0;
    function load(i) { var m = new Image(); m.decoding = "async"; m.onload = m.onerror = function () { if (s === film(now)) draw(); if (i <= HALF && !--left) for (var j = HALF + step; j < N; j += step) load(j); }; m.src = R + "assets/posters/film/" + id + "-" + w + "/" + String(i).padStart(2, "0") + ".webp"; s.img[i] = m; }
    for (var i = 0; i <= HALF; i += step) left++; for (i = 0; i <= HALF; i += step) load(i); return s;
  }
  /** Has every picture up to this place of the film arrived (or failed)? */
  function ready(v) { var s = film(now), n = Math.ceil(v * (N - 1)); for (var i = 0; i <= n; i++) if ((i in s.img) && !s.img[i].complete) return false; return true; }
  function draw() {
    var s = film(now), x = at * (N - 1), i = Math.round(x), m = null; for (var d = 0; d < N && !m; d++) { if (s.img[i - d] && s.img[i - d].complete && s.img[i - d].naturalWidth) m = s.img[i - d]; else if (s.img[i + d] && s.img[i + d].complete && s.img[i + d].naturalWidth) m = s.img[i + d]; } if (!m) return;
    if (cv.width !== m.naturalWidth) { cv.width = m.naturalWidth; cv.height = m.naturalHeight; } g.clearRect(0, 0, cv.width, cv.height); g.drawImage(m, 0, 0); hero.classList.add("on");
  }
  function show(v) { at = Math.min(1, Math.max(0, v)); range.value = at * 1000; range.style.setProperty("--p", at * 100 + "%"); range.setAttribute("aria-valuetext", at < .08 ? "Closed" : at < .4 ? "Covers off" : at < .75 ? "Exploded" : "Laid out"); draw(); }
  /** Opens at once and slows down; waits in place for a picture that has not arrived. */
  function glide(to, ms) { cancelAnimationFrame(anim); var from = at, run = 0, last = 0; if (still) return show(to); anim = requestAnimationFrame(function f(t) { var d = last ? Math.min(40, t - last) : 0, k = Math.min(1, (run + d) / ms), v = from + (to - from) * (1 - Math.pow(1 - k, 3)); last = t; if (ready(v)) { run += d; show(v); } if (run < ms) anim = requestAnimationFrame(f); }); }
  FILMS.forEach(function (q) { var b = document.createElement("button"); b.type = "button"; b.className = "room-" + q[2]; b.textContent = q[1]; b.setAttribute("aria-pressed", q[0] === now); b.onclick = function () { now = q[0]; Array.prototype.forEach.call(pick.children, function (c) { c.setAttribute("aria-pressed", c === b); }); link.href = R + "take-apart/#" + now; own = true; film(now); show(0); glide(.5, 1400); }; pick.append(b); });
  range.oninput = function () { own = true; cancelAnimationFrame(anim); show(range.value / 1000); };
  // it opens as soon as the page can be seen, and not under the hand of a reader who has already moved it
  function begin() { if (!own && !document.hidden) { own = true; glide(.5, 1400); } }
  film(now); begin(); document.addEventListener("visibilitychange", begin);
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
