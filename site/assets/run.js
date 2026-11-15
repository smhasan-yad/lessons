/* A light, schematic selective renal DSA run for the home page: press Inject and contrast fills the
   arterial tree, blushes the kidney, then drains through the renal vein. No mesh data, no libraries. */
window.RadRun = (function () {
  function tree(seed) {
    let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const segs = [];
    (function br(x, y, a, len, w, d) {
      if (d > 7) return;
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      segs.push({x, y, x2, y2, w, d});
      br(x2, y2, a - 0.38 - rnd() * 0.22, len * 0.74, w * 0.7, d + 1);
      br(x2, y2, a + 0.34 + rnd() * 0.22, len * 0.74, w * 0.7, d + 1);
    })(70, 250, -0.05, 92, 9, 0);
    return segs;
  }
  const PHASES = [[0, "Early arterial"], [0.3, "Late arterial"], [0.42, "Parenchymal"], [0.66, "Venous"]];
  function phaseAt(t) { let p = PHASES[0][1]; PHASES.forEach(([k, n]) => { if (t >= k) p = n; }); return p; }

  function mount(cv, opt) {
    opt = opt || {};
    const g = cv.getContext("2d"), W = 640, H = 480; cv.width = W * 2; cv.height = H * 2; g.scale(2, 2);
    const segs = tree(7), vs = segs.map(s => ({x: s.x2 + 9, y: s.y2 + 12, x2: s.x + 9, y2: s.y + 12, w: s.w * 1.15, d: s.d}));
    const css = n => getComputedStyle(cv).getPropertyValue(n).trim();
    let raf = 0, lastT = 0;
    function draw(t) {
      lastT = t;
      const ink = css("--rdy-vessel") || "#152029", bg = css("--rdy-screen") || "#F7F9F8";
      g.setTransform(2, 0, 0, 2, 0, 0); g.globalAlpha = 1; g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.translate(48, -4); // centre the tree and keep the kidney blush on the screen
      const art = Math.min(1, t / 0.33), par = Math.max(0, Math.min(1, (t - 0.38) / 0.22)), ven = Math.max(0, Math.min(1, (t - 0.62) / 0.25)), wash = Math.max(0, (t - 0.5) / 0.5);
      g.save(); g.globalAlpha = 0.3 * par * (1 - Math.max(0, (t - 0.88) * 4)); g.fillStyle = ink; g.beginPath(); g.ellipse(330, 250, 205, 160, -0.08, 0, 7); g.fill(); g.restore();
      g.strokeStyle = ink; g.lineCap = "round";
      segs.forEach(s => { const k = Math.min(1, art * 8 - s.d); if (k <= 0) return; g.globalAlpha = 1 - wash * 0.88; g.lineWidth = s.w; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x + (s.x2 - s.x) * k, s.y + (s.y2 - s.y) * k); g.stroke(); });
      vs.forEach(s => { const k = Math.min(1, ven * 8 - (7 - s.d)); if (k <= 0) return; g.globalAlpha = .75; g.lineWidth = s.w; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x + (s.x2 - s.x) * k, s.y + (s.y2 - s.y) * k); g.stroke(); });
      if (ven > 0.85) { g.globalAlpha = .75; g.lineWidth = 18; g.beginPath(); g.moveTo(79, 262); g.lineTo(-90, 262); g.stroke(); }
      g.globalAlpha = .55; g.lineWidth = 4; g.beginPath(); g.moveTo(-90, 250); g.lineTo(70, 250); g.stroke(); // catheter
      g.globalAlpha = 1;
      if (opt.onFrame) opt.onFrame(t, phaseAt(t));
    }
    function play() {
      cancelAnimationFrame(raf);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { draw(0.5); if (opt.onEnd) opt.onEnd(); return; }
      const t0 = performance.now(), DUR = opt.duration || 6000;
      (function f() { const t = Math.min(1, (performance.now() - t0) / DUR); draw(t); if (t < 1) raf = requestAnimationFrame(f); else if (opt.onEnd) opt.onEnd(); })();
    }
    draw(opt.start == null ? 0.18 : opt.start); // a still frame before the first injection
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => draw(lastT));
    return {play, draw};
  }
  return {mount, PHASES, phaseAt};
})();
