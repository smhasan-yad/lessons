/* A selective coeliac run, 12 seconds in 30 frames. The frames were computed by the course's own run simulator (6 mL/s for 18 mL) and stored as one picture
   (lessons-src/site-tools/course-pics.mjs film), so a page shows a real simulation without loading the simulator. The grain is added here, new in every frame.
     RadRun.mount(canvas, {onFrame(t), onEnd()}) -> {play(), draw(t)}      t runs from 0 to 1 */
window.RadRun = (function () {
  "use strict";
  const N = 30, COLS = 6, W = 448, H = 336, SEC = 12.2, HERE = (document.currentScript && document.currentScript.src || "").replace(/run\.js.*$/, ""), V = document.documentElement.dataset.v;
  /* moments worth asking about: [when, name, what is seen] */
  const QUIZ = [[0.08, "Early arterial", "Only the trunk and its main branches; no organ has blushed yet."], [0.23, "Late arterial", "Small branches fill into the organs; liver and spleen begin to blush."], [0.345, "Parenchymal", "Liver and spleen blush most while the arteries wash out."], [0.6, "Portal venous", "The splenic vein drains into the portal vein, which runs up into the liver."]];
  let film = null, tile = null;
  const load = () => film || (film = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { film = null; no(new Error("The run could not be loaded")); }; i.src = HERE + "run/celiac.webp" + (V ? "?v=" + V : ""); }));
  function grain() { if (tile) return tile; tile = document.createElement("canvas"); tile.width = tile.height = 256; const g = tile.getContext("2d"), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const x = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; d.data[i] = d.data[i + 1] = d.data[i + 2] = x < 0 ? 0 : 255; d.data[i + 3] = Math.abs(x) * 58; } g.putImageData(d, 0, 0); return tile; }
  function mount(cv, o) {
    o = o || {}; const g = cv.getContext("2d"); cv.width = W; cv.height = H; let raf = 0, pic = null, at = 0, shown = false;
    const gone = () => { if (cv.isConnected) shown = true; return shown && !cv.isConnected; };      // the page behind the film may be left while it runs
    function paint(t) {
      if (gone()) return; at = t; if (o.onFrame) o.onFrame(t); if (!pic) return;
      const x = Math.min(N - 1, Math.max(0, t * (N - 1))), i = Math.floor(x), f = x - i, put = (k, a) => { g.globalAlpha = a; g.drawImage(pic, (k % COLS) * W, Math.floor(k / COLS) * H, W, H, 0, 0, W, H); };
      put(i, 1); if (f > .02 && i < N - 1) put(i + 1, f); g.globalAlpha = 1; const a = -Math.floor(Math.random() * 256), b = -Math.floor(Math.random() * 256); for (let y = b; y < H; y += 256) for (let z = a; z < W; z += 256) g.drawImage(grain(), z, y);
    }
    const ready = load().then(i => { pic = i; paint(at); }).catch(e => { console.error(e); g.fillStyle = "#33475a"; g.font = "16px sans-serif"; g.textAlign = "center"; g.fillText("The run could not be loaded.", W / 2, H / 2); });
    function play() { cancelAnimationFrame(raf); if (matchMedia("(prefers-reduced-motion: reduce)").matches) { paint(1); if (o.onEnd) o.onEnd(); return; } ready.then(() => { const t0 = performance.now(), ms = o.duration || 7000; (function step() { if (gone()) return; const t = Math.min(1, (performance.now() - t0) / ms); paint(t); if (t < 1) raf = requestAnimationFrame(step); else if (o.onEnd) o.onEnd(); })(); }); }
    paint(o.start || 0); return { play, draw: t => { cancelAnimationFrame(raf); paint(t); } };
  }
  return { mount, QUIZ, SEC, N };
})();
