// The code lab: write the algorithm yourself, run it on data of the virtual patient, compare with the goal.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { h, pen, fmt, MAPS, store, inline, toast } = App, { clamp } = IL;
  // ---------- what runs beside the physics core inside the sandbox worker ----------
  const RUNNER = `
;(function () {
  const { TAU } = IL;
  const H = {
    labels(o) { const n = o.n || 256, f = o.fov || 380, d = f / n, r = IL.patient.sliceLabels({ g: { o: [-f / 2 + d / 2, -f / 2 + d / 2, o.z], u: [d, 0, 0], v: [0, d, 0], w: [0, 0, 1], nx: n, ny: n, nz: 1 }, opts: { region: o.region || 'trunk', findings: o.findings || [] } }); return Uint8Array.from(r.lab || r); },
    hu(l, sd, seed) { const g = IL.gaussian(IL.rng(seed || 3)), t = IL.T.map(q => IL.huAt(q, 70)), n = Math.sqrt(l.length), a = Float32Array.from(l, v => t[v]), b = IL.blur2(a, n, n, .6); return b.map(v => v < -950 ? v : v + sd * g()); },
    fft2(re, im, n, inv) { const sh = a => { const m = n / 2; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const p = y * n + x, q = (y + m) * n + (x + m) % n, t = a[p]; a[p] = a[q]; a[q] = t; } }; sh(re); sh(im); IL.fft2(re, im, n, n, !!inv); sh(re); sh(im); },
    back({ sino, nv, nd, ds, theta, n, px }) { const out = new Float32Array(n * n); for (let v = 0; v < nv; v++) { const c = Math.cos(theta[v]), s = Math.sin(theta[v]); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const ch = ((i - (n - 1) / 2) * px * c + (j - (n - 1) / 2) * px * s) / ds + (nd - 1) / 2, a = Math.floor(ch), w = ch - a; if (a >= 0 && a < nd - 1) out[j * n + i] += (sino[v * nd + a] * (1 - w) + sino[v * nd + a + 1] * w) * Math.PI / nv; } } return out; },
    sino() { const n0 = 256, f = 380, l = H.labels({ z: 1120, n: n0, fov: f, findings: ['cyst'] }), mu = IL.T.map(t => IL.muTissue(t, 65) / 10), nv = 180, nd = 192, ds = 2, theta = Float32Array.from({ length: nv }, (_, v) => v * Math.PI / nv), sino = new Float32Array(nv * nd), d = f / n0, g = IL.gaussian(IL.rng(4)); for (let v = 0; v < nv; v++) { const c = Math.cos(theta[v]), s = Math.sin(theta[v]); for (let k = 0; k < nd; k++) { const q = (k - (nd - 1) / 2) * ds; let a = 0; for (let t = -190; t < 190; t += 1.5) { const x = q * c - t * s, y = q * s + t * c, i = Math.floor((x + f / 2) / d), j = Math.floor((y + f / 2) / d); if (i >= 0 && j >= 0 && i < n0 && j < n0) a += mu[l[j * n0 + i]] * 1.5; } sino[v * nd + k] = a + .012 * g(); } } const N = 512, filt = new Float32Array(nv * nd); for (let v = 0; v < nv; v++) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < nd; i++) re[i] = sino[v * nd + i]; IL.fft(re, im); for (let k = 0; k < N; k++) { const w = Math.min(k, N - k) / (N * ds); re[k] *= w; im[k] *= w; } IL.fft(re, im, true); for (let i = 0; i < nd; i++) filt[v * nd + i] = re[i]; } return { sino, filt, nv, nd, ds, theta, n: 180, px: 2 }; },
    same(t, a, b, tol, rel) { if (!a || a.length !== b.length) return [t, false, a ? 'length ' + a.length + ' instead of ' + b.length : 'nothing returned']; let m = 0, at = 0, bad = 0; for (let i = 0; i < b.length; i++) { const e = rel ? 100 * Math.abs(a[i] - b[i]) / (Math.abs(b[i]) + 1e-9) : Math.abs(a[i] - b[i]); if (!(e <= tol)) bad++; if (!(e <= m)) { m = e; at = i; } } return [t, bad === 0, bad ? bad + ' of ' + b.length + ' differ, first look at index ' + at : '']; },
    alike(t, a, b) { if (!a || a.length !== b.length) return [t, false, a ? 'length ' + a.length + ' instead of ' + b.length : 'nothing returned']; let x = 0, y = 0; const n = b.length; for (let i = 0; i < n; i++) { x += a[i]; y += b[i]; } x /= n; y /= n; let p = 0, q = 0, r = 0; for (let i = 0; i < n; i++) { p += (a[i] - x) * (b[i] - y); q += (a[i] - x) ** 2; r += (b[i] - y) ** 2; } const c = q && r ? p / Math.sqrt(q * r) : 0; return [t, c > .995, 'agreement ' + (100 * Math.max(0, c || 0)).toFixed(1) + ' %']; },
  };
  const copy = v => v && typeof v === 'object' ? (ArrayBuffer.isView(v) ? v.slice() : Array.isArray(v) ? v.map(copy) : Object.fromEntries(Object.entries(v).map(([k, q]) => [k, copy(q)]))) : v;
  const word = v => typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(+v.toPrecision(6))) : typeof v === 'string' ? v : ArrayBuffer.isView(v) ? v.constructor.name + '(' + v.length + ') [' + Array.from(v.subarray(0, 8), q => +(+q).toPrecision(4)).join(', ') + (v.length > 8 ? ', …' : '') + ']' : v === undefined ? 'undefined' : JSON.stringify(v);
  let memo = {};
  onmessage = e => {
    const { id, lab, code, sol, extra } = e.data, log = [], shows = [], plots = [], print = (...a) => { if (log.length < 200) log.push(a.map(word).join(' ')); }; let L, inp;
    const env = { IL, print, console: { log: print, warn: print, error: print }, show: (a, w, h, cap, lo, hi, map) => { shows.push({ a: Float32Array.from(a), w, h, cap: cap || '', lo, hi, map }); }, plot: (y, cap) => { plots.push({ cap: cap || '', series: [{ name: '', y: Float32Array.from(y) }] }); }, slice: z => H.labels({ z: z || 1120, region: z > 1500 ? 'head' : 'trunk', fov: z > 1500 ? 230 : 380 }), fft: (re, im) => IL.fft(re, im), ifft: (re, im) => IL.fft(re, im, true), fft2: (re, im, n) => H.fft2(re, im, n), ifft2: (re, im, n) => H.fft2(re, im, n, true) };
    const quiet = Object.assign({}, env, { print() {}, show() {}, plot() {}, console: { log() {}, warn() {}, error() {} } });
    const make = (src, v) => new Function(...Object.keys(v), '"use strict";' + src + '\\n;return solve;')(...Object.values(v));
    try {
      if (!memo[id]) { L = (0, eval)('(' + lab + ')')(IL, H); inp = L.input(extra); const run = L.run || ((f, i) => f(i)); memo = { [id]: { L, inp, ref: sol ? run(make(sol, quiet), copy(inp)) : null } }; }
      ({ L, inp } = memo[id]); const ref = memo[id].ref; postMessage({ ready: true });
      const t0 = performance.now(), f = make(code, env); let out = L.out === undefined ? undefined : (L.run || ((g, i) => g(i)))(f, copy(inp)); const ms = performance.now() - t0;
      if (sol && (out === undefined || out === null)) throw new Error('solve() returned nothing. Is the "return" missing?');
      postMessage({ done: true, ms, log, shows, plots, tests: sol ? L.tests(out, inp, ref) : [], view: sol ? L.view(out, inp, ref) : {}, inp: e.data.want ? { inp, ref, dims: L.dims, out: L.out, main: L.main, hide: L.hide || [], rename: L.rename || {}, text: L.text } : null });
    } catch (x) { const m = /<anonymous>:(\\d+):(\\d+)/.exec(x && x.stack || ''); postMessage({ done: true, log, shows, plots, tests: [], view: {}, err: String(x && x.message || x), kind: x && x.name, line: m ? +m[1] - 2 : 0 }); }
  };
})();`;
  let worker = null, url = null;
  const spawn = () => { url = url || URL.createObjectURL(new Blob(['(' + window.IL_CORE + ')();', RUNNER], { type: 'text/javascript' })); return new Worker(url); };
  /** Run code in a separate thread. It is stopped after a few seconds, so an endless loop cannot freeze the page. */
  function sandbox(job, limit = 8000) {
    return new Promise((res, rej) => {
      const w = worker || spawn(); worker = null; let timer = setTimeout(stop, 40000); function stop() { w.terminate(); rej(new Error('late')); }
      w.onmessage = e => { if (e.data.ready) { clearTimeout(timer); timer = setTimeout(stop, limit); return; } if (e.data.done) { clearTimeout(timer); if (worker) w.terminate(); else worker = w; res(e.data); } }; w.onerror = e => { clearTimeout(timer); w.terminate(); rej(new Error(e.message || 'The sandbox could not start.')); }; w.postMessage(job);
    });
  }
  App.sandbox = sandbox;
  // ---------- colours for code ----------
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), RX = { js: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*")|\b(function|const|let|var|for|while|do|if|else|return|break|continue|new|of|in|class|this|typeof|null|undefined|true|false|throw|try|catch)\b|\b(\d+(?:\.\d+)?(?:e[+-]?\d+)?|0x[\da-fA-F]+)\b|\b([A-Za-z_$][\w$]*)(?=\()/g, py: /(#[^\n]*)|("""[\s\S]*?"""|'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")|\b(def|for|while|if|elif|else|return|break|continue|import|from|as|in|not|and|or|is|with|lambda|None|True|False|class|raise|try|except|assert|yield)\b|\b(\d+(?:\.\d+)?(?:e[+-]?\d+)?|0x[\da-fA-F]+)\b|\b([A-Za-z_]\w*)(?=\()/g };
  const paintCode = (t, l) => { let o = '', p = 0; for (const m of t.matchAll(RX[l])) { o += esc(t.slice(p, m.index)); const k = m[1] !== undefined ? /TODO/.test(m[1]) ? 'td' : 'cm' : m[2] !== undefined ? 'st' : m[3] ? 'kw' : m[4] ? 'nu' : 'fn'; o += `<i class="${k}">${esc(m[0])}</i>`; p = m.index + m[0].length; } return o + esc(t.slice(p)) + '\n'; };
  App.paintCode = paintCode;

  // ---------- Jupyter notebook ----------
  const b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, NPT = { Float32Array: '<f4', Float64Array: '<f8', Uint8Array: 'u1', Int16Array: '<i2', Uint8ClampedArray: 'u1', Int32Array: '<i4' };
  function pyValue(v, shape) { if (ArrayBuffer.isView(v)) return `arr("${b64(v)}", "${NPT[v.constructor.name]}"${shape ? `, (${shape.join(', ')}${shape.length === 1 ? ',' : ''})` : ''})`; if (Array.isArray(v)) return '[' + v.map(q => pyValue(q)).join(', ') + ']'; if (typeof v === 'string') return JSON.stringify(v); if (v && typeof v === 'object') return '{' + Object.entries(v).map(([k, q]) => JSON.stringify(k) + ': ' + pyValue(q)).join(', ') + '}'; return String(v); }
  function notebook(x, q) {
    const { inp, ref, dims, out, hide, rename, main } = q, D = s => s && s.map(k => typeof k === 'string' ? inp[k] : k), keys = Object.keys(inp).filter(k => !hide.includes(k)), py = k => rename[k] || k, good = main ? ref[main] : ref, single = !Array.isArray(ref) || !Array.isArray(ref[0]) && !q.text;
    const args = keys.map(py).join(', '), cell = (type, src) => ({ cell_type: type, metadata: {}, source: src.split(/(?<=\n)/), ...(type === 'code' ? { execution_count: null, outputs: [] } : {}), id: 'c' + Math.random().toString(36).slice(2, 10) }), test = x.id === 'tags' ? `for (g, e, name), want in zip([(0x28, 0x10, "Rows"), (0x28, 0x11, "Columns"), (0x28, 0x1052, "Intercept"), (0x10, 0x10, "Name"), (0x20, 0x32, "Position")], expected):\n    got = solve(data["bytes"], g, e)\n    print("ok " if got == want else "NO ", name, repr(got), "expected", repr(want))` : x.id === 'wilson' ? 'for (tp, fn), want in zip([(46, 4), (92, 8), (460, 40), (50, 0)], expected):\n    got = solve(tp, fn)\n    print("ok " if np.allclose(got, want, atol=1e-3) else "NO ", tp, fn, np.round(got, 3), "expected", np.round(want, 3))' : 'got = solve(**{k: (v.copy() if hasattr(v, "copy") else v) for k, v in data.items()})\ncheck(got, expected)', pic = out && out.length === 2 && x.id !== 'das' ? '\n\nimport matplotlib.pyplot as plt\nfig, ax = plt.subplots(1, 2, figsize=(11, 5))\nfor a, im, t in zip(ax, (got, expected), ("yours", "goal")):\n    a.imshow(im, cmap="gray"); a.set_title(t); a.axis("off")\nplt.show()' : '';
    const shape = main ? D(out) : D(out), cells = [cell('markdown', `# ${x.name}\n\n${x.task}\n\n*Hint:* ${x.hint}\n\nData: simulated by "One Patient, Six Machines". No real patient.`), cell('code', `import base64\nimport numpy as np\n\ndef arr(text, dtype, shape=None):\n    a = np.frombuffer(base64.b64decode(text), dtype=dtype).copy()\n    return a if shape is None else a.reshape(shape)\n\ndef check(got, want, tol=2e-3):\n    """Compare numbers, lists, dicts or arrays."""\n    if isinstance(want, dict):\n        for k in want:\n            print("ok " if abs(got[k] - want[k]) <= tol * max(1, abs(want[k])) * 5 else "NO ", k, got[k], "expected", want[k])\n        return\n    got, want = np.asarray(got, float), np.asarray(want, float)\n    if got.shape != want.shape:\n        print("NO  shape", got.shape, "expected", want.shape); return\n    err = np.abs(got - want).max() / (np.abs(want).max() + 1e-12)\n    print("ok " if err < tol else "NO ", f"largest error {100 * err:.3f} % of the maximum")`), cell('code', 'data = dict(\n' + keys.map(k => `    ${py(k)}=${pyValue(inp[k], D(dims[k]))},`).join('\n') + '\n)\nexpected = ' + pyValue(good, shape) + '\nfor k, v in data.items():\n    print(k, getattr(v, "shape", v))'), cell('code', `import numpy as np\n\ndef solve(${args}):\n    # TODO: your turn\n    raise NotImplementedError`), cell('code', test + pic), cell('markdown', '## Solution\nTry it yourself first. Then run this cell and the test above again.'), cell('code', x.py)];
    void single; return JSON.stringify({ cells, metadata: { kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' }, language_info: { name: 'python' } }, nbformat: 4, nbformat_minor: 5 });
  }
  App.exerciseNotebook = notebook;

  App.station({
    id: 'code', title: 'Write it yourself', find: 'code lab program python javascript exercise algorithm window MIP back-projection ramp filter k-space ADC T2 map delay and sum Kasai Dice Hausdorff connected components DICOM parser volume rendering Wilson logistic regression jupyter notebook numpy',
    lede: 'Sixteen algorithms behind the pictures you read every day. Fill the gap, run it on the virtual patient, compare with the goal.',
    state: { ex: 'window', lang: 'js' },
    build(c) {
      const { S, ui } = c; c.layout('"e o" 1.35fr "e p" 1fr / minmax(0,1.55fr) minmax(0,1fr)'); const X = () => App.exercises.find(e => e.id === S.ex) || App.exercises[0], EX = App.exercises;
      const ta = h('textarea', { spellcheck: false, autocapitalize: 'off', autocomplete: 'off', wrap: 'off', 'aria-label': 'Code' }), hi = h('pre', { 'aria-hidden': true }), num = h('div.nums', { 'aria-hidden': true }), box = h('div.codebox', null, num, h('div.codepad', null, hi, ta)), task = h('div.task'), tabs = h('div.codetabs'), pan = c.panel('e', task, tabs, box); pan.classList.add('codepane');
      const og = c.graphic('o', { cap: 'Result', paint: draw }), rp = c.panel('p'); rp.classList.add('testbox'); let busy = false, last = null, hint = false, wantRun = false, auto = 0; const done = () => new Set(store.get('code.done', []));
      const saved = () => store.get('code.' + S.ex, null), text = () => S.lang === 'js' ? (saved() || X().start) : X().py || '# Free play is for JavaScript only';
      function colour() { hi.innerHTML = paintCode(ta.value, S.lang); const n = ta.value.split('\n').length; if (num.childElementCount !== n) num.replaceChildren(...Array.from({ length: n }, (_, i) => h('span', null, String(i + 1)))); }
      function load() { ta.value = text(); ta.readOnly = S.lang !== 'js'; colour(); ta.scrollTop = 0; sync(); const x = X(), lv = ['', 'Warm-up', 'Core', 'Hard'][x.lv]; task.innerHTML = `<h3>${x.name}</h3><p>${inline(x.task)}</p>` + (hint ? `<p class="hintp">${inline(x.hint)}</p>` : ''); task.title = lv; bar(); }
      const sync = () => { hi.style.transform = `translate(${-ta.scrollLeft}px,${-ta.scrollTop}px)`; num.style.transform = `translateY(${-ta.scrollTop}px)`; };
      function bar() { const b = (t, f, k = '') => h('button.btn.sm' + k, { type: 'button', onclick: f }, t), js = S.lang === 'js', L = (k, t) => h('button.ltab', { type: 'button', 'aria-selected': S.lang === k, onclick: () => { S.lang = k; } }, t); tabs.replaceChildren(L('js', 'JavaScript'), L('py', 'Python'), h('span.sp'), ...(js ? [b(busy ? 'Running…' : 'Run', go, '.go'), b(hint ? 'Hide hint' : 'Hint', () => { hint = !hint; load(); }), X().sol ? b('Solution', () => { ta.value = X().sol; keep(); go(); }) : '', b('Start again', () => { store.set('code.' + S.ex, null); load(); go(); })] : [b('Copy', () => { (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(() => toast('Copied'), () => { ta.select(); document.execCommand('copy'); toast('Copied'); }); }), b('Save as notebook', book)])); }
      const keep = () => { if (S.lang === 'js') store.set('code.' + S.ex, ta.value === X().start ? null : ta.value); colour(); };
      ta.addEventListener('input', keep); ta.addEventListener('scroll', sync); ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); return; } if (ta.readOnly) return; const put = t => { e.preventDefault(); ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); keep(); }; if (e.key === 'Tab' && !e.shiftKey) put('  '); else if (e.key === 'Enter') { const l = ta.value.slice(0, ta.selectionStart).split('\n').pop(), ind = /^\s*/.exec(l)[0]; put('\n' + ind + (/[{([]\s*$/.test(l) ? '  ' : '')); } else if (e.key === 'Escape') ta.blur(); });
      let volume = null; async function extra(x) { if (x.prep !== 'volume') return null; if (volume) return volume; og.busy(.05); const v = await c.volume('trunk', { progress: p => og.busy(p) }), G = v.G, t = IL.T.map(q => IL.huAt(q, 70)); t[IL.id.bart] = 380; t[IL.id.bven] = 130; t[IL.id.bpor] = 150; t[IL.id.kcor] = 190; const k0 = Math.round((960 - G.o[2]) / G.s), k1 = Math.min(G.nz - 2, Math.round((1330 - G.o[2]) / G.s)), nx = G.nx >> 1, ny = G.ny >> 1, nz = k1 - k0 >> 1, a = new Int16Array(nx * ny * nz), r = IL.gaussian(IL.rng(4)); for (let z = 0, p = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let q = 0; q < nx; q++, p++) { let s = 0; for (let i = 0; i < 8; i++) s += t[v.lab[((k0 + z * 2 + (i >> 2)) * G.ny + y * 2 + (i >> 1 & 1)) * G.nx + q * 2 + (i & 1)]]; a[p] = s / 8 + 12 * r(); } return volume = { vol: a, nx, ny, nz, y0: Math.round((-90 - G.o[1]) / G.s / 2), y1: Math.round((22 - G.o[1]) / G.s / 2) }; }
      async function go() {
        if (busy) { wantRun = true; return; } busy = true; bar(); const x = X(), code = saved() || x.start; let r; try { const ex = await extra(x); if (!c.alive) return; og.busy(.5); r = await sandbox({ id: x.id, lab: x.lab.toString(), code, sol: x.sol, extra: ex }); } catch (e) { if (e && e.stale) return; r = { err: e.message === 'late' ? 'Stopped after 8 seconds. Does a loop never end?' : e.message, tests: [], log: [], shows: [], plots: [], view: {} }; }
        if (!c.alive) return; busy = false; og.busy(null); if (x === X()) { last = r; if (r.tests.length && r.tests.every(t => t[1])) { const d = done(); if (!d.has(x.id)) { d.add(x.id); store.set('code.done', [...d]); toast('Solved: ' + x.name); c.st.mark('ex'); } } report(); og.redraw(); c.touch(); } bar(); if (wantRun) { wantRun = false; go(); }
      }
      function report() { const r = last; if (!r) { rp.replaceChildren(); return; } const ok = r.tests.filter(t => t[1]).length; rp.replaceChildren(r.err ? h('p.bad', null, (r.kind && r.kind !== 'Error' ? r.kind + ': ' : '') + r.err + (r.line > 0 ? ` (line ${r.line})` : '')) : r.tests.length ? h('p', null, h('strong', null, ok === r.tests.length ? 'All tests passed' : `${ok} of ${r.tests.length} tests passed`), ` in ${fmt(r.ms, r.ms < 10 ? 1 : 0)} ms`) : h('p', null, `Ran in ${fmt(r.ms || 0, 0)} ms`), r.tests.length ? h('ul.tests', null, r.tests.map(t => h('li' + (t[1] ? '.ok' : '.no'), null, t[0], t[2] ? h('span', null, ' ' + t[2]) : ''))) : '', r.log.length ? h('pre', null, r.log.join('\n')) : ''); if (r.line > 0) [...num.children].forEach((e, i) => e.classList.toggle('err', i + 1 === r.line)); else for (const e of num.children) e.classList.remove('err'); }
      const cache = new WeakMap(); function image(q) { if (cache.has(q)) return cache.get(q); const cv = document.createElement('canvas'); cv.width = q.w; cv.height = q.h; const g = cv.getContext('2d'), d = g.createImageData(q.w, q.h), M = q.map && MAPS[q.map]; let lo = q.lo, hi2 = q.hi; if (lo === undefined || hi2 === undefined) { const s = Float32Array.from(q.a).filter(isFinite).sort(); lo = lo === undefined ? s[Math.floor(s.length * .01)] || 0 : lo; hi2 = hi2 === undefined ? s[Math.floor(s.length * .995)] || 1 : hi2; } for (let i = 0; i < q.w * q.h; i++) { const v = q.a[i], u = v === v ? clamp((v - lo) / (hi2 - lo || 1), 0, 1) * 255 | 0 : 0; if (M) { d.data[i * 4] = M[u * 3]; d.data[i * 4 + 1] = M[u * 3 + 1]; d.data[i * 4 + 2] = M[u * 3 + 2]; } else d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = u; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); cache.set(q, cv); return cv; }
      function draw(g, w, hh) {
        const r = last; if (!r) return; const I = [...(r.view.show || []), ...r.shows].slice(-4), Pl = [...(r.view.plot || []), ...r.plots].slice(-2), top = 26, ph = Pl.length ? (I.length ? Math.min(hh * .4, 150) : hh - top - 6) : 0, ih = hh - top - ph - (Pl.length && I.length ? 6 : 0); let cols = 1, rows = 1, best = -1; for (let k = 1; k <= I.length; k++) { const r2 = Math.ceil(I.length / k), cw = w / k - 12, ch = ih / r2 - 24; let s = 0; for (const q of I) { const ar = q.ar || (q.stretch ? cw / ch : q.w / q.h), H = Math.max(0, Math.min(ch, cw / ar)); s += H * H * ar; } if (s > best) { best = s; cols = k; rows = r2; } }
        I.forEach((q, i) => { const cw = w / cols, ch = ih / rows, x = (i % cols) * cw + 6, y = top + Math.floor(i / cols) * ch, ar = q.ar || (q.stretch ? (cw - 12) / (ch - 24) : q.w / q.h), H = Math.min(ch - 24, (cw - 12) / ar), W = H * ar, x0 = x + (cw - 12 - W) / 2; pen.text(g, q.cap, x0, y + 8, { size: 12.4, color: '#cfdeeb' }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.fillStyle = '#000'; g.fillRect(x0, y + 18, W, H); g.drawImage(image(q), x0, y + 18, W, H); });
        const C = ['#ffe14d', '#3e97ea']; Pl.forEach((q, i) => { const pw = w / Pl.length, x0 = i * pw + 46, y0 = hh - ph + 22, W = pw - 60, H = ph - 44, L = v => q.log ? Math.log10(Math.max(v, 1e-6)) : v, V2 = q.series.flatMap(s => Array.from(s.y)).filter(isFinite).map(L); let lo = Math.min(...V2), hi2 = Math.max(...V2); if (!(hi2 > lo)) hi2 = lo + 1; const show = v => { const u = q.log ? 10 ** v : v; return Math.abs(u) >= 100 ? fmt(u) : String(+u.toPrecision(2)); }; pen.text(g, q.cap, x0 - 38, hh - ph + 8, { size: 12.4, color: '#cfdeeb' }); g.strokeStyle = '#35506d'; g.lineWidth = 1; g.strokeRect(x0, y0, W, H); pen.text(g, show(hi2), x0 - 6, y0 + 5, { align: 'right', size: 11.5 }); pen.text(g, show(lo), x0 - 6, y0 + H - 4, { align: 'right', size: 11.5 }); q.series.forEach((s, k) => { const n = s.y.length; g.strokeStyle = C[k % 2]; g.lineWidth = k ? 1.6 : 2.6; g.beginPath(); for (let j = 0; j < n; j++) { const X2 = x0 + j / (n - 1) * W, Y2 = y0 + H - (clamp(L(s.y[j]), lo, hi2) - lo) / (hi2 - lo) * H; j ? g.lineTo(X2, Y2) : g.moveTo(X2, Y2); } g.stroke(); if (s.name && q.series.length > 1) { g.fillStyle = C[k % 2]; g.fillRect(x0 + W - 62, y0 + 9 + k * 16, 12, 3); pen.text(g, s.name, x0 + W - 45, y0 + 11 + k * 16, { size: 11.8, color: '#cfdeeb' }); } }); if (q.x0 !== undefined) { pen.text(g, String(q.x0), x0, y0 + H + 11, { size: 11.5 }); pen.text(g, String(q.x0 + q.dx * (q.series[0].y.length - 1)), x0 + W, y0 + H + 11, { size: 11.5, align: 'right' }); } });
      }
      async function book() { const x = X(); if (!x.sol) { toast('Free play has no notebook'); return; } try { const ex = await extra(x), r = await sandbox({ id: x.id, lab: x.lab.toString(), code: x.sol, sol: x.sol, extra: ex, want: true }); og.busy(null); if (r.inp) App.save(`exercise_${x.id}.ipynb`, notebook(x, r.inp), 'application/x-ipynb+json'); } catch (e) { toast('The notebook could not be made: ' + e.message); } }
      const list = h('div.exlist'); function names() { const d = done(); list.replaceChildren(...[1, 2, 3, 0].map(l => h('div', null, h('h4', null, ['Free', 'Warm-up', 'Core', 'Hard'][l]), EX.filter(e => e.lv === l).map(e => h('button.exb', { type: 'button', 'aria-pressed': e.id === S.ex, onclick: () => { S.ex = e.id; } }, h('i' + (d.has(e.id) ? '.on' : '')), e.name))))); }
      const g0 = ui.group('Exercises!'); g0.append(list); c.console(g0); load(); names(); c.onclose(() => { clearTimeout(auto); });
      return { update(d) { if (d.has('ex') && !d.first) hint = false; if (d.has('ex') || d.has('lang')) { load(); names(); } if (d.first || d.has('ex')) { last = null; report(); og.redraw(); clearTimeout(auto); auto = setTimeout(go, 60); } }, values: () => ({ n: done().size, done: done() }), actions: { run: go, solution: () => { if (X().sol) { S.lang = 'js'; ta.value = X().sol; keep(); go(); } } } };
    },
  });
  const R = String.raw;
  App.text.code = {
    read: R`
## How to use this lab
1. Read the task. Look at the goal picture.
2. Replace the lines marked **TODO**.
3. Press **Run** or Ctrl + Enter. The tests tell you what is still wrong.
4. Stuck? **Hint** first, then **Solution**. Compare it with yours line by line.
5. Open the tab **Python**: the same algorithm in numpy, usually in a third of the lines.
6. **Save as notebook** gives you the exercise for Jupyter: data, empty function, tests, solution.

Your code runs in its own thread inside this page. An endless loop is stopped after 8 seconds. What you write is kept in this browser.

## A path through the exercises
| Step | Exercise | Where you see it in a machine |
| 1 | [[Window and level|ex=window]] | [[CT numbers and windows|@hu]] |
| 2 | [[Maximum projection|ex=mip]] | [[The volume|@volume:mode=mip]] |
| 3 | [[What reaches the detector|ex=beer]] | [[Photons in matter|@photons]] |
| 4 | [[Back-projection|ex=backproject]], [[ramp filter|ex=ramp]] | [[Reconstruction|@recon]] |
| 5 | [[k-space|ex=kspace]], [[ADC|ex=adc]], [[T2 map|ex=t2map]] | [[k-space|@kspace]], [[diffusion|@diffusion]] |
| 6 | [[Delay and sum|ex=das]], [[colour Doppler|ex=kasai]] | [[The wave tank|@wave]], [[Doppler|@doppler]] |
| 7 | [[Dice|ex=dice]], [[lesion size|ex=blob]], [[uncertainty|ex=wilson]] | [[The AI station|@ai]] |
| 8 | [[Classifier|ex=logistic]], [[volume rendering|ex=render]] | [[The AI station|@ai]], [[the volume|@volume]] |
| 9 | [[DICOM reader|ex=tags]] | [[Inside a DICOM file|@dicom]] |
| 10 | [[Free play|ex=free]] | Everything |

! You do not understand an algorithm because you can explain it. You understand it when your own twelve lines give the same picture.`,
    physics: R`
## Arrays: how a picture lies in memory
A picture with **nx** columns and **ny** rows is one long list, row after row:
$$ p = y \cdot n_x + x $$
A volume adds the slice number:
$$ p = (z \cdot n_y + y) \cdot n_x + x $$
numpy writes the same as ${'`'}vol[z, y, x]${'`'}: the axis that changes fastest comes last.

## How long does it take?
| Algorithm | Operations | For a clinical size |
| Window | $N$ | 0.26 million per slice |
| Ramp filter with FFT | $N_v N_d \log_2 N_d$ | 10 million per slice |
| Back-projection | $N_v N^2$ | 260 million per slice |
| Delay and sum | $N_{el} N_{px}$ | 20 million per picture, 2,000 pictures per second in ultrafast imaging |
| 2D Fourier transform | $N^2 \log_2 N^2$ | 5 million per slice |
| Convolution, 3 × 3 × 3, 32 to 32 channels | $27 \cdot 32^2 N^3$ | 460 billion for 256³ |
Back-projection and networks need a GPU. The Fourier transform does not.

## The fast Fourier transform
$$ F_k = \sum_n f_n \, e^{-2\pi i k n / N} $$
Written as two loops: $N^2$ steps. Split into even and odd samples, again and again: $N \log_2 N$. For N = 512 that is 57 times faster.

## Numbers with a limit
| Type | Range | Trap |
| uint8 | 0 to 255 | 250 + 10 = 4 |
| int16 | -32,768 to 32,767 | CT fits, sums of slices do not |
| float32 | 7 digits | Adding a million small numbers loses the last ones |
| float64 | 16 digits | Twice the memory, slow on a GPU |`,
    build: R`
## Python in five minutes, for people who read JavaScript
${'```'}python
import numpy as np

a = np.zeros((256, 256), np.float32)     # rows, columns
a[10, 20] = 5                            # row 10, column 20
a[a < 0] = 0                             # all negative pixels at once
b = a[::-1]                              # upside down
c = a[50:100, 80:160]                    # part of the picture, no copy!
m = a.mean(axis=0)                       # mean of every column
d = np.where(a > 3, a, 0)                # keep or replace
vol = np.stack([a, b])                   # shape (2, 256, 256)
${'```'}
Rule: if you write a loop over pixels in Python, look for the numpy way. It is about 50 times faster.

## Set up a clean project (with uv)
${'```'}powershell
uv venv C:\venvs\imaging
C:\venvs\imaging\Scripts\Activate.ps1
uv pip install numpy scipy matplotlib pydicom SimpleITK jupyterlab
jupyter lab
${'```'}

## Test like an engineer
${'```'}python
import numpy as np
from window import solve

def test_edges():
    hu = np.array([-1000, 40 - 175, 40, 40 + 175, 3000.0])   # DICOM's LINEAR_EXACT
    assert np.allclose(solve(hu, 40, 350), [0, 0, 127.5, 255, 255])

def test_input_is_not_changed():
    hu = np.random.normal(0, 50, (8, 8)); keep = hu.copy()
    solve(hu, 40, 350)
    assert (hu == keep).all()
${'```'}
Good first tests: an empty picture, a single bright pixel, a known phantom, the same input twice, a turned input that must give a turned output.

## Five habits that save weeks
- Look at the data before you compute: shape, type, smallest, largest, a picture.
- Keep spacing and orientation **with** the array, never in your head.
- One function, one job, no hidden global variables.
- Fix the random seed and write down library versions.
- Commit small steps. The message says why, the code says what.`,
    try: [['Solve your first exercise', (S, v) => v.n >= 1], ['Solve five', (S, v) => v.n >= 5], ['Reconstruct a CT slice with your own code', (S, v) => v.done && v.done.has('backproject') && v.done.has('ramp')], ['Solve all sixteen', (S, v) => v.n >= 16]],
  };
})();
