// Radyssey home page: the injectable run in the hero. Press Inject, watch it fill, then name the phase.
(function () {
  const $ = id => document.getElementById(id);
  const cv = $('run'); if (!cv || !window.RadRun) return;
  const tt = $('tt'), ph = $('ph'), mk = $('mk'), btn = $('inject'), ask = $('ask'), opts = $('opts'), why = $('why');
  let playing = false;
  const run = RadRun.mount(cv, {
    duration: 6000,
    onFrame(t, p) { if (!playing) return; tt.textContent = (t * 12).toFixed(1) + ' s'; ph.textContent = p; mk.style.left = `calc(${(t * 100).toFixed(1)}% - 1px)`; },
    onEnd() { playing = false; quiz(); btn.textContent = 'Inject again'; btn.disabled = false; if (window.radysseyEvent) radysseyEvent('home-run-played'); }
  });
  // Quarto switches light and dark with a body class, so redraw the frame when it changes
  let last = 0.18;
  new MutationObserver(() => run.draw(last)).observe(document.body, {attributes: true, attributeFilter: ['class']});
  btn.onclick = () => { ask.classList.remove('on'); btn.disabled = true; playing = true; run.play(); };
  const WHY = {
    'Early arterial': 'Main and segmental arteries only; no blush yet.',
    'Late arterial': 'Small branches fill out to the cortex; the kidney has not blushed.',
    'Parenchymal': 'The kidney blushes evenly while the arteries wash out.',
    'Venous': 'The renal vein fills and drains toward the IVC.'
  };
  const FRAMES = [[0.12, 'Early arterial'], [0.36, 'Late arterial'], [0.52, 'Parenchymal'], [0.9, 'Venous']];
  function quiz() {
    const pick = FRAMES[Math.floor(Math.random() * FRAMES.length)];
    last = pick[0]; run.draw(pick[0]); ph.textContent = 'Which phase?'; tt.textContent = '? s'; mk.style.left = '-1px'; why.textContent = '';
    opts.innerHTML = Object.keys(WHY).map(n => `<button type="button">${n}</button>`).join('');
    opts.querySelectorAll('button').forEach(b => b.onclick = () => {
      const ok = b.textContent === pick[1];
      opts.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === pick[1]) x.classList.add('ok'); });
      if (!ok) b.classList.add('no');
      ph.textContent = pick[1];
      why.textContent = (ok ? 'Right. ' : 'It is the ' + pick[1].toLowerCase() + ' phase. ') + WHY[pick[1]];
    });
    ask.classList.add('on');
  }
})();
