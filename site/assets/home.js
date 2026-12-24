// The home page: the machine that opens (a film of still pictures, no 3D is loaded), the run, and the way back to where a visitor left off.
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

  // ---------- press inject ----------
  (function () {
    var box = $(".runbox"), cv = $("#run-cv"), btn = $("#inject"), clock = $("#run-t"), bar = $(".phases i", box), ask = $(".ask", box), h = $("h3", ask), p = $("p", ask), opts = $(".opts", ask), why = $(".why", ask), run = null, order = [], right = 0, asked = 0;
    function ready() { return ready.p || (ready.p = window.RadyTheme.load("assets/run.js").then(function () { run = RadRun.mount(cv, { start: 0, onFrame: function (t) { bar.style.left = t * 100 + "%"; clock.textContent = (t * RadRun.SEC).toFixed(1) + " s"; }, onEnd: function () { btn.disabled = false; btn.textContent = "Play it again"; if (!order.length) deal(); question(); } }); clock.textContent = "Ready"; })); }
    function deal() { order = RadRun.QUIZ.map(function (q, i) { return [Math.random(), i]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); right = asked = 0; }
    function question() {
      var q = RadRun.QUIZ[order[asked]]; run.draw(q[0]); clock.textContent = "Frame " + (asked + 1) + " of 4"; h.textContent = "Which phase is this frame?"; p.hidden = true; why.textContent = "";
      opts.replaceChildren.apply(opts, RadRun.QUIZ.map(function (o) { var b = document.createElement("button"); b.type = "button"; b.textContent = o[1]; b.onclick = function () { answer(b, q); }; return b; }));
    }
    function answer(b, q) {
      var ok = b.textContent === q[1], next = document.createElement("button"); asked++; if (ok) right++; Array.prototype.forEach.call(opts.children, function (x) { x.disabled = true; if (x.textContent === q[1]) x.classList.add("ok"); }); if (!ok) b.classList.add("no");
      why.textContent = (ok ? "Right. " : q[1] + ". ") + q[2] + " "; next.type = "button"; next.className = "rbtn small"; next.textContent = asked < 4 ? "Next frame" : "Start over"; if (asked === 4) why.append(right + " of 4 right. "); why.append(next); next.focus({ preventScroll: true });
      next.onclick = function () { if (asked === 4) deal(); question(); opts.firstChild.focus({ preventScroll: true }); };
    }
    btn.onclick = function () { btn.disabled = true; btn.textContent = "Injecting"; h.textContent = "Watch where the contrast goes"; p.hidden = false; opts.replaceChildren(); why.textContent = ""; order = []; ready().then(function () { run.play(); }).catch(function () { btn.disabled = false; btn.textContent = "Try again"; clock.textContent = "Not loaded"; ready.p = null; }); };
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); ready().catch(function () { ready.p = null; }); } }, { rootMargin: "300px" }).observe(box); else ready();
  })();

  // ---------- carry on ----------
  (function () {
    var last = get("ir-last"), box = $(".carry"); if (!last || !last.key || !box) return;
    var p = document.createElement("p"), a = document.createElement("a"), b = document.createElement("b"); a.className = "rbtn small"; a.href = R + "interventional-radiology/#/learn/" + last.key + (last.t ? "/" + last.t : ""); a.textContent = "Carry on"; b.textContent = last.title || "the IR course"; p.append("Last time you were at ", b, a); box.append(p); box.hidden = false;
  })();
})();
