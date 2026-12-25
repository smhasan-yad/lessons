// The workbench of the labs: elements and controls, workers, films, charts and drawings, whole scans.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
// Small building blocks: elements, state, controls, formatted text, equations, storage.
(function () {
  'use strict';
  const App = window.App = { stations: new Map(), groups: [], text: {}, quiz: [], gloss: {}, faults: [], ref: {} };
  const NS = 'http://www.w3.org/2000/svg', { clamp } = IL;

  // ---------- elements ----------
  function fill(e, a, kids) {
    if (a !== undefined && a !== null && (typeof a !== 'object' || a.nodeType || Array.isArray(a))) { kids.unshift(a); a = null; }
    for (const k in a || {}) { const v = a[k]; if (v === null || v === undefined) continue; if (k.startsWith('aria-')) { e.setAttribute(k, String(v)); continue; } if (v === false) continue; if (k === 'html') e.innerHTML = v; else if (k === 'style' && typeof v === 'object') for (const p in v) e.style.setProperty(p, v[p]); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    for (const c of kids.flat(9)) if (c !== null && c !== undefined && c !== false) e.append(c.nodeType ? c : String(c)); return e;
  }
  const h = (spec, a, ...kids) => { const [t, ...c] = spec.split('.'), e = document.createElement(t || 'div'); if (c.length) e.className = c.join(' '); return fill(e, a, kids); };
  const s = (t, a, ...kids) => fill(document.createElementNS(NS, t), a, kids);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nf = new Map(); const fmt = (v, d = 0) => { if (!isFinite(v)) return v > 0 ? 'no limit' : '–'; let f = nf.get(d); if (!f) nf.set(d, f = new Intl.NumberFormat('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d })); return f.format(v).replace(/^-/, '−'); };
  /** Three significant figures, without exponent. */
  const sig = (v, n = 3) => { if (!v) return '0'; const a = Math.abs(v); return fmt(v, clamp(n - 1 - Math.floor(Math.log10(a)), 0, 6)); };
  const ICON = {
    search: 'M7 1.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM11 11l4 4', light: 'M8 1.5v1.6M8 13v1.5M1.5 8h1.6M13 8h1.5M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z', sound: 'M2 6v4h2.6L8 13V3L4.6 6H2ZM10.5 5.5a3.5 3.5 0 0 1 0 5M12.4 3.6a6.2 6.2 0 0 1 0 8.8', gear: 'M2 4h7M12 4h2M2 8h2M7 8h7M2 12h6M11 12h3M10.5 2.5v3M5.5 6.5v3M9.5 10.5v3',
    down: 'M2 5l6 6 6-6', menu: 'M2 4h12M2 8h12M2 12h12', close: 'M3 3l10 10M13 3L3 13', reset: 'M3 8a5 5 0 1 0 1.6-3.7M3 2.5v3.2h3.2', notes: 'M3 2h10v12H3zM5.5 5.5h5M5.5 8h5M5.5 10.5h3',
  };
  const icon = n => s('svg', { viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, s('path', { d: ICON[n] }));

  // ---------- storage ----------
  const KEY = 'radyssey:physics-labs', store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}')[k]; return v === undefined ? d : v; } catch (e) { return d; } }, set(k, v) { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); o[k] = v; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* private window: progress is simply not kept */ } } };

  // ---------- state ----------
  /** An object that tells its listeners, once per tick, which keys changed. */
  function makeState(init) {
    const raw = Object.assign({}, init), subs = new Set(); let dirty = new Set(), due = false;
    const flush = () => { due = false; const d = dirty; dirty = new Set(); if (d.size) for (const f of [...subs]) f(d); }, mark = k => { dirty.add(k); if (!due) { due = true; queueMicrotask(flush); } };
    return { S: new Proxy(raw, { set(o, k, v) { if (!Object.is(o[k], v)) { o[k] = v; mark(k); } return true; } }), init: Object.assign({}, init), on(f) { subs.add(f); return () => subs.delete(f); }, mark, /** Forget changes that nobody has to hear about. */ settle() { dirty = new Set(); }, clear() { subs.clear(); } };
  }

  // ---------- controls ----------
  /** Controls bound to a station's state. Every control updates itself when the state changes from elsewhere. */
  function controls(st, cleanup) {
    const { S } = st, byKey = {}, reads = [], whens = [], reg = (k, e, up) => { (byKey[k] = byKey[k] || []).push(e); up(); cleanup.push(st.on(d => { if (d.has(k)) up(); })); return e; };
    const cond = (e, o) => { if (o && o.when) whens.push([e, o.when]); return e; }, known = {}, range = {}, may = (k, opts) => { (known[k] = known[k] || []).push(opts); };
    const api = {
      byKey, reads,
      /** Values from a link that no button offers go back to the start value, numbers stay within their slider: an old or mistyped link still opens a working lab. */
      allow(keys) {
        for (const k in keys) {
          const v = S[k], r = range[k]; if (r && typeof v === 'number') { S[k] = clamp(v, r[0], r[1]); continue; } if (!known[k] || v === st.init[k]) continue; const L = known[k].flatMap(o => (typeof o === 'function' ? o() : o).map(q => q[0]));
          if (Array.isArray(v)) { if (v.some(x => !L.includes(x))) S[k] = v.filter(x => L.includes(x)); } else if (!L.includes(v) && L.includes(st.init[k])) S[k] = st.init[k];
        }
      },
      /** Allowed values of a key that is set by clicking into a picture and has no control of its own: a list, or a span of numbers. */
      only(k, list) { may(k, typeof list === 'function' ? () => list().map(v => [v]) : list.map(v => [v])); }, span(k, min, max) { range[k] = range[k] ? [Math.min(range[k][0], min), Math.max(range[k][1], max)] : [min, max]; },
      slider(k, label, min, max, step, o = {}) {
        range[k] = range[k] ? [Math.min(range[k][0], min), Math.max(range[k][1], max)] : [min, max]; const L = o.log, to = v => L ? Math.log(v / min) / Math.log(max / min) * 1000 : v, from = v => { if (!L) return +v; const x = min * Math.pow(max / min, v / 1000); return +(Math.round(x / step) * step).toFixed(6); }, dec = o.dec === undefined ? (String(step).split('.')[1] || '').length : o.dec, text = v => o.fmt ? o.fmt(v) : fmt(v, dec) + (o.unit ? (o.unit === '°' ? '' : ' ') + o.unit : '');
        const out = h('output'), inp = h('input', { type: 'range', min: L ? 0 : min, max: L ? 1000 : max, step: L ? 1 : step, 'aria-label': label, oninput: () => { S[k] = from(inp.value); } }), e = h('div.ctl', null, h('label', null, h('span', null, label), out), inp);
        return cond(reg(k, e, () => { const v = S[k]; inp.value = to(v); inp.style.setProperty('--p', clamp((to(v) - (L ? 0 : min)) / ((L ? 1000 : max) - (L ? 0 : min)) * 100, 0, 100) + '%'); out.textContent = text(v); inp.setAttribute('aria-valuetext', text(v)); }), o);
      },
      seg(k, label, opts, o = {}) {
        const dyn = typeof opts === 'function'; if (!o.any) may(k, opts); const box = h('div.seg', o.any || o.off ? { 'data-any': '' } : null), e = h('div.ctl', { role: 'group', 'aria-label': label || k }, label && h('div.lb', null, label), box); let L = dyn ? opts() : opts, bs = [];
        const make = () => { bs = L.map(([v, t]) => h('button', { type: 'button', onclick: () => { S[k] = o.multi ? (S[k].includes(v) ? S[k].filter(x => x !== v) : [...S[k], v]) : o.off && S[k] === v ? null : v; } }, t)); box.replaceChildren(...bs); }, sync = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', o.multi ? S[k].includes(L[i][0]) : S[k] === L[i][0])); make();
        if (dyn) cleanup.push(st.on(() => { const n = opts(); if (String(n) !== String(L)) { L = n; make(); sync(); } }));
        return cond(reg(k, e, sync), o);
      },
      toggle(k, label, o = {}) { const inp = h('input', { type: 'checkbox', role: 'switch', onchange: () => { S[k] = inp.checked; } }), e = h('div.ctl', null, h('label.sw', null, inp, h('span', null, label))); return cond(reg(k, e, () => { inp.checked = !!S[k]; }), o); },
      select(k, label, opts, o = {}) {
        const dyn = typeof opts === 'function'; may(k, opts); let L = dyn ? opts() : opts; const items = () => L.map(([v, t]) => h('option', null, t)), sel = h('select', { 'aria-label': label || k, onchange: () => { S[k] = L[sel.selectedIndex][0]; } }, items()), e = h('div.ctl', null, label && h('div.lb', null, label), sel), sync = () => { sel.selectedIndex = L.findIndex(q => q[0] === S[k]); };
        if (dyn) cleanup.push(st.on(() => { const n = opts(); if (String(n) !== String(L)) { L = n; sel.replaceChildren(...items()); sync(); } }));
        return cond(reg(k, e, sync), o);
      },
      button(label, fn, o = {}) { const b = h('button.btn' + (o.go ? '.go' : '') + (o.small ? '.sm' : ''), { type: 'button', onclick: () => fn(b) }, label); return cond(b, o); },
      row: (...k) => h('div.ctl', null, h('div.row', null, k)),
      /** Read-out table. rows(): [[label, value, 'ok'|'warn'|undefined], ...] */
      read(rows) { const e = h('dl.vals'); const up = () => { let r; try { r = rows(); } catch (x) { r = []; } e.replaceChildren(...r.filter(Boolean).map(([a, b, c]) => h('div' + (String(b).length > 22 || String(a).length + String(b).length > 33 ? '.long' : ''), null, h('dt', null, a), h('dd' + (c ? '.' + c : ''), null, b)))); }; reads.push(up); return e; },
      text: t => h('div.ctl', { style: { color: 'var(--mute)', 'line-height': 1.4 } }, t),
      group(title, ...k) { const wide = title.endsWith('!'); return h('section.cgrp' + (wide ? '.wide' : ''), null, title && h('h3', null, wide ? title.slice(0, -1) : title), k); },
      refresh() { for (const [e, f] of whens) { const off = !f(S); e.classList.toggle('off', off); for (const q of e.matches('button') ? [e] : e.querySelectorAll('input,button,select')) q.disabled = off; } for (const f of reads) f(); api.tidy(); },
      /** A heading with nothing under it goes: no control that counts now, no readings, no text. */
      tidy() { for (const g of new Set(whens.map(w => w[0].closest('.cgrp')))) if (g) g.hidden = !g.querySelector('.vals,.tgc') && ![...g.querySelectorAll('.txt')].some(e => !e.hidden && e.textContent.trim()) && ![...g.querySelectorAll('input,select,button')].some(e => !e.closest('.off')); },
      flash(k) { for (const e of byKey[k] || []) { e.animate([{ background: '#ffe14d55' }, { background: 'transparent' }], { duration: 1100, easing: 'ease-out' }); } },
    };
    return api;
  }

  // ---------- equations: a small part of TeX to MathML ----------
  const SYM = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', nu: 'ν', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω', eta: 'η', chi: 'χ', psi: 'ψ', kappa: 'κ', Delta: 'Δ', Omega: 'Ω', Phi: 'Φ', Sigma: 'Σ', Theta: 'Θ', Lambda: 'Λ', Psi: 'Ψ', Gamma: 'Γ', Pi: 'Π', varphi: 'φ', varepsilon: 'ε', zeta: 'ζ', xi: 'ξ', hbar: 'ħ', ell: 'ℓ', infty: '∞' };
  const OPS = { cdot: '·', times: '×', approx: '≈', propto: '∝', le: '≤', ge: '≥', pm: '±', partial: '∂', nabla: '∇', to: '→', ll: '≪', gg: '≫', neq: '≠', deg: '°', prime: '′', in: '∈', ldots: '…', sum: '∑', int: '∫', prod: '∏', star: '∗', div: '÷', mid: '|', leq: '≤', geq: '≥', lesssim: '≲', gtrsim: '≳', sim: '∼', equiv: '≡', cap: '∩', cup: '∪', leftarrow: '←', rightarrow: '→', Rightarrow: '⇒', dots: '…', cdots: '⋯', circ: '∘', langle: '⟨', rangle: '⟩', lVert: '‖', rVert: '‖', iint: '∬' }, FN = new Set(['ln', 'log', 'exp', 'sin', 'cos', 'tan', 'max', 'min', 'arg', 'arctan', 'arccos', 'sinc', 'rect', 'tanh', 'sinh', 'cosh', 'erf', 'median']);
  const LETTERS = { mathbf: (c, k) => String.fromCodePoint((k > 96 ? 0x1D41A - 97 : 0x1D400 - 65) + k), mathcal: (c, k) => ({ B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ' })[c] || String.fromCodePoint(0x1D49C - 65 + k) };
  const texMiss = {};   // words after a backslash that nothing below knows. The tests look here
  function tex(src, block) {
    let i = 0; const esc1 = esc, inner = t => tex(t, block).replace(/^<math[^>]*>|<\/math>$/g, '');
    const group = () => { while (src[i] === ' ') i++; if (src[i] === '{') { i++; const r = seq('}'); i++; return `<mrow>${r}</mrow>`; } return atom(); };
    const raw = () => { while (src[i] === ' ') i++; if (src[i] !== '{') return src[i++]; let d = 1, t = ''; i++; while (d && i < src.length) { if (src[i] === '{') d++; if (src[i] === '}') d--; if (d) t += src[i]; i++; } return t; };
    function atom() {
      const c = src[i];
      if (c === '{') return group(); if (/[0-9.]/.test(c)) { let t = ''; while (/[0-9.]/.test(src[i] || '')) t += src[i++]; return `<mn>${t}</mn>`; }
      if (/[a-zA-Z]/.test(c)) { i++; return `<mi>${c}</mi>`; }
      if (c === '\\') {
        i++; if (!/[a-zA-Z]/.test(src[i])) { const q = src[i++]; return q === ',' ? '<mspace width=".18em"/>' : q === ';' ? '<mspace width=".5em"/>' : q === ' ' ? '<mspace width=".28em"/>' : q === '|' ? '<mo stretchy="false">‖</mo>' : `<mo stretchy="false">${esc1(q)}</mo>`; }
        let w = ''; while (/[a-zA-Z]/.test(src[i] || '')) w += src[i++]; if (src[i] === ' ') i++;
        if (SYM[w]) return `<mi>${SYM[w]}</mi>`; if (w === 'sum' || w === 'int' || w === 'iint' || w === 'prod') return `<mo largeop="true" movablelimits="false">${OPS[w]}</mo>`; if (/^([lr]Vert|langle|rangle)$/.test(w)) return `<mo stretchy="false" form="${/^(l|langle)/.test(w) ? 'prefix' : 'postfix'}">${OPS[w]}</mo>`; if (OPS[w]) return `<mo>${OPS[w]}</mo>`; if (FN.has(w)) return `<mi mathvariant="normal">${w}</mi>`;
        if (w === 'operatorname') return `<mi mathvariant="normal">${esc1(raw())}</mi>`; if (w === 'dfrac') w = 'frac'; if (w === 'frac' || w === 'tfrac') { const a = group(), b = group(), f = `<mfrac>${a}${b}</mfrac>`; return w === 'frac' ? f : `<mstyle displaystyle="false">${f}</mstyle>`; } if (LETTERS[w]) return `<mi>${raw().replace(/[A-Za-z]/g, c => LETTERS[w](c, c.charCodeAt(0)))}</mi>`;
        if (w === 'overline') return `<mover accent="true">${group()}<mo stretchy="true">‾</mo></mover>`; if (w === 'underbrace') { const a = group(); let b = ''; if (src[i] === '_') { i++; b = group(); } return `<munder><munder>${a}<mo stretchy="true">⏟</mo></munder>${b || '<mrow/>'}</munder>`; }
        if (w === 'begin') { const n = raw(), k = src.indexOf(`\\end{${n}}`, i), body = src.slice(i, k < 0 ? src.length : k); i = k < 0 ? src.length : k + n.length + 6; const cs = n === 'cases', t = `<mtable${cs ? ' columnalign="left"' : ''}>${body.split('\\\\').map(r => `<mtr>${r.split('&').map(c => `<mtd${cs ? ' style="text-align:left"' : ''}>${inner(c)}</mtd>`).join('')}</mtr>`).join('')}</mtable>`; return cs ? `<mrow><mo stretchy="true" form="prefix">{</mo>${t}</mrow>` : t; } if (w === 'sqrt') return `<msqrt>${group()}</msqrt>`; if (w === 'text' || w === 'mathrm') return `<mtext>${esc1(raw()).replace(/ /g, '&#160;')}</mtext>`;
        if (w === 'vec' || w === 'hat' || w === 'tilde' || w === 'bar' || w === 'dot' || w === 'ddot') return `<mover accent="true">${group()}<mo stretchy="false">${{ vec: '→', hat: '^', tilde: '~', bar: '‾', dot: '˙', ddot: '¨' }[w]}</mo></mover>`; if (w === 'left') { const side = form => { let q = src[i++]; if (q === '\\') q = src[i++]; return q === '.' ? '' : `<mo stretchy="true" form="${form}">${esc1(q)}</mo>`; }, a = side('prefix'), t = seq('\\right'); i += 6; return `<mrow>${a}${t}${side('postfix')}</mrow>`; } if (w === 'quad' || w === 'qquad') return `<mspace width="${w === 'quad' ? 1.2 : 2.4}em"/>`; texMiss[w] = src; return `<mtext>${w}</mtext>`;
      }
      i++; return c === '-' ? '<mo>−</mo>' : c === '(' || c === ')' || c === '[' || c === ']' ? `<mo stretchy="false">${c}</mo>` : c === '|' ? '<mo stretchy="false" lspace="0" rspace="0">|</mo>' : `<mo>${esc1(c)}</mo>`;
    }
    function seq(end) {
      let out = ''; const stop = () => end === '\\right' ? src.startsWith(end, i) && !/[a-zA-Z]/.test(src[i + 6] || '') : src[i] === end;
      while (i < src.length && !stop()) {
        if (src[i] === ' ' || src[i] === '\n') { i++; continue; } const at = i; let a = src[i] === '^' || src[i] === '_' ? '<mrow/>' : atom(), sub = null, sup = null; const fn = /^<mi mathvariant="normal">[a-z]{2,}<\/mi>$/.test(a); for (;;) { if (src[i] === '_') { i++; sub = group(); } else if (src[i] === '^') { i++; sup = group(); } else break; }
        if (sup && /^(<mrow>)?<mo>∘<\/mo>(<\/mrow>)?$/.test(sup)) { a += '<mi mathvariant="normal">°</mi>'; sup = null; } if (sub && !sup && block && /^<mi mathvariant="normal">(min|max)</.test(a)) a = `<munder>${wrap(a)}${sub}</munder>`; else if (/^<mo largeop/.test(a) && block && (sub || sup)) a = `<munderover>${a}${sub || '<mrow/>'}${sup || '<mrow/>'}</munderover>`; else if (sub && sup) a = `<msubsup>${wrap(a)}${sub}${sup}</msubsup>`; else if (sub) a = `<msub>${wrap(a)}${sub}</msub>`; else if (sup) a = `<msup>${wrap(a)}${sup}</msup>`;
        if (fn) a = (/[a-zA-Z0-9)}\]|]\s*$/.test(src.slice(0, at)) ? '<mspace width=".17em"/>' : '') + a + (/^\s*(\(|\[|\\left|$)/.test(src.slice(i)) ? '' : '<mspace width=".17em"/>');   // y ln p, but ln(p)
        out += a;
      } return out;
    }
    const wrap = a => (a.match(/^<(\w+)[^>]*>/) && !/^<mi mathvariant/.test(a)) ? a : `<mrow>${a}</mrow>`;
    return `<math${block ? ' display="block"' : ''}><mrow>${seq(null)}</mrow></math>`;
  }

  // ---------- formatted text ----------
  // Blocks: ## and ### headings, - lists, 1. lists, | tables |, $$ equations $$, ``` code, > side note, ! key point, = live value | expression.
  // Inline: **bold**, *italic*, `code`, $tex$, {{term|text}}, [[text|key=value;...]] changes the simulator, [[text|@station:key=value]] goes there, [[text|^address]] opens another page.
  function inline(t) {
    const keep = [], put = x => { keep.push(x); return '\u0001' + (keep.length - 1) + '\u0002'; };
    t = t.replace(/`([^`]+)`/g, (_, c) => put(`<code>${esc(c)}</code>`)).replace(/\$([^$]+)\$/g, (_, c) => put(tex(c)));
    t = t.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, a, b) => put(b[0] === '^' ? `<a class="do" href="${esc(b.slice(1))}" target="_blank" rel="noopener">${inline(a)}</a>` : `<span role="button" tabindex="0" class="do" data-do="${esc(b)}">${inline(a)}</span>`)).replace(/\{\{([^|}]+)(?:\|([^}]+))?\}\}/g, (_, a, b) => put(`<span role="button" tabindex="0" class="term" data-term="${esc(a)}">${esc(b || a)}</span>`));
    t = esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^\w*])\*(\S(?:.*?\S)?)\*(?!\w)/g, '$1<em>$2</em>'); for (let k = 0; k < 3; k++) t = t.replace(/\u0001(\d+)\u0002/g, (_, n) => keep[n]); return t;
  }
  function md(src) {
    const L = src.replace(/^\n+|\s+$/g, '').split('\n').map((l, k, all) => { if (!k) all.in = -1; const f = /^( *)```/.exec(l), w = all.in; if (f) all.in = w < 0 ? f[1].length : -1; return w >= 0 && !f ? l.replace(new RegExp('^ {0,' + w + '}'), '') : l.replace(/^ {0,8}/, m => m.length > 5 ? '  ' : ''); }); let out = '', i = 0;
    const take = re => { const a = []; while (i < L.length && re.test(L[i])) a.push(L[i++].replace(re, '')); return a; };
    while (i < L.length) {
      const l = L[i]; if (!l.trim()) { i++; continue; }
      if (l.startsWith('```')) { const a = []; i++; while (i < L.length && !L[i].startsWith('```')) a.push(L[i++]); i++; out += `<pre><code>${esc(a.join('\n'))}</code></pre>`; }
      else if (l.startsWith('$$')) { let t = l.slice(2); while (!t.includes('$$') && i + 1 < L.length) t += '\n' + L[++i]; i++; out += `<div class="eq">${tex(t.replace('$$', ''), true)}</div>`; }
      else if (/^#{2,3} /.test(l)) { const n = l.indexOf(' '); out += `<h${n}>${inline(l.slice(n + 1))}</h${n}>`; i++; }
      else if (/^- /.test(l)) out += `<ul>${take(/^- /).map(x => `<li>${inline(x)}</li>`).join('')}</ul>`; else if (/^\d+\. /.test(l)) out += `<ol>${take(/^\d+\. /).map(x => `<li>${inline(x)}</li>`).join('')}</ol>`;
      else if (/^\|/.test(l)) { const rows = take(/^\| ?/).map(r => r.replace(/(\[\[|\{\{)(.*?)(\]\]|\}\})/g, (m, a, t, z) => a + t.replace(/\\?\|/g, '\u0001') + z).replace(/\s*\|\s*$/, '').split(/\s*\|\s*/).map(x => x.replace(/\u0001/g, '|'))); out += `<div class="tw" data-sideways><table><thead><tr>${rows[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
      else if (/^> /.test(l)) out += `<div class="note"><p>${take(/^> /).map(inline).join('</p><p>')}</p></div>`; else if (/^! /.test(l)) out += `<div class="key"><p>${take(/^! /).map(inline).join('</p><p>')}</p></div>`;
      else if (/^= /.test(l)) out += `<div class="live">${take(/^= /).map(x => { const k = x.lastIndexOf(' | '); return `<div>${inline(x.slice(0, k))} <b data-live="${esc(x.slice(k + 3))}"></b></div>`; }).join('')}</div>`;
      else { const a = []; while (i < L.length && L[i].trim() && !/^(- |\d+\. |\||#{2,3} |> |! |= |\$\$|```)/.test(L[i])) a.push(L[i++]); out += `<p>${inline(a.join(' '))}</p>`; }
    }
    return out;
  }
  /** Read "kVp=120;mode=soft;grid=true;find=a,b" into an object, using the types of the current state. */
  function parseSet(t, S) { const o = {}; for (const kv of t.split(';')) { const n = kv.indexOf('='); if (n < 0) continue; const k = kv.slice(0, n).trim(), v = kv.slice(n + 1).trim(), was = S[k]; o[k] = Array.isArray(was) ? v.split(',').filter(Boolean) : typeof was === 'string' ? v : typeof was === 'boolean' && (v === '1' || v === '0') ? v === '1' : typeof was === 'number' && v !== '' && !isNaN(+v) ? +v : v === 'true' ? true : v === 'false' ? false : v === 'null' ? null : v !== '' && !isNaN(+v) ? +v : v; } return o; }

  function toast(t, ms = 2600) { document.querySelectorAll('.toast').forEach(e => e.remove()); if (!t) return; const e = h('div.toast', { role: 'status' }, t); document.body.append(e); setTimeout(() => e.remove(), ms); }
  function save(name, data, type = 'application/octet-stream') { const a = h('a', { href: URL.createObjectURL(new Blob([data], { type })), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); toast('Saved ' + name + ' to your downloads folder'); }

  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  Object.assign(App, { h, s, esc, fmt, sig, icon, store, makeState, controls, tex, texMiss, md, inline, parseSet, toast, save, css, still: matchMedia('(prefers-reduced-motion: reduce)') });
})();

// Background workers. The physics core is sent to each worker as text, so everything stays in this one file.
(function () {
  'use strict';
  const { clamp } = IL, STALE = { stale: true };
  const TAIL = `
;const bufs = (v, out, d) => { if (!v || typeof v !== 'object' || d > 4) return out; if (ArrayBuffer.isView(v)) { if (v.byteLength === v.buffer.byteLength && v.byteLength > 512 && !IL.held.has(v.buffer)) out.add(v.buffer); } else for (const k in v) bufs(v[k], out, d + 1); return out; };
onmessage = e => { const { id, fn, args } = e.data; IL.progress = p => postMessage({ id, p }); try { const [a, b] = fn.split('.'), r = IL[a][b](args); postMessage({ id, r }, [...bufs(r, new Set(), 0)]); } catch (x) { postMessage({ id, err: String(x && x.stack || x) }); } };`;
  const N = clamp((navigator.hardwareConcurrency || 4) - 1, 2, 8), idle = [], queue = [], jobs = new Map(); let all = 0, url = null, seq = 0, broken = false;
  function spawn() {
    try { url = url || URL.createObjectURL(new Blob(['(' + window.IL_CORE + ')();', TAIL], { type: 'text/javascript' })); const w = new Worker(url); w.onmessage = e => done(w, e.data); w.onerror = e => { e.preventDefault(); if (w.job) done(w, { id: w.job, err: e.message || 'worker failed' }); }; all++; idle.push(w); } catch (x) { broken = true; }
  }
  function done(w, m) { const j = jobs.get(m.id); if (!j) return; if (m.p !== undefined) { if (j.o.progress) j.o.progress(m.p); return; } jobs.delete(m.id); w.job = 0; idle.push(w); if (m.err) j.rej(new Error(m.err)); else if (j.o.dead && j.o.dead()) j.rej(STALE); else j.res(m.r); pump(); }
  function pump() {
    while (queue.length) {
      if (!idle.length && all < N && !broken) spawn();
      if (broken && !all) { const j = queue.shift(); setTimeout(() => { try { const [a, b] = j.fn.split('.'); IL.progress = j.o.progress; j.res(IL[a][b](j.args)); } catch (x) { j.rej(x); } pump(); }, 0); return; }
      if (!idle.length) return; const j = queue.shift(); if (j.o.dead && j.o.dead()) { j.rej(STALE); continue; }
      const w = idle.pop(); w.job = j.id; jobs.set(j.id, j); w.postMessage({ id: j.id, fn: j.fn, args: j.args }, j.o.transfer || []);
    }
  }
  /** Run IL.<fn>(args) on a worker. o: { pri (higher first), dead(): true when nobody wants the answer, progress(p), transfer } */
  function run(fn, args, o = {}) { return new Promise((res, rej) => { const j = { id: ++seq, fn, args, res, rej, o, pri: o.pri || 0 }; let i = queue.length; while (i > 0 && queue[i - 1].pri < j.pri) i--; queue.splice(i, 0, j); pump(); }); }
  /** Split 0..n into at most k ranges. */
  const ranges = (n, k = N) => { k = Math.min(k, n); return Array.from({ length: k }, (_, i) => [Math.floor(i * n / k), Math.floor((i + 1) * n / k)]); };
  /**
   * Keep a picture live while its settings move. fn(draft, stale) runs again as soon as the last run ends if something changed,
   * first quickly (draft) and, once things rest, in full quality.
   */
  function live(fn, o = {}) {
    let busy = false, want = false, timer = 0, gone = false;
    const go = async draft => { busy = true; want = false; try { await fn(draft, () => gone || want); } catch (e) { if (e !== STALE && !gone) console.error(e); } busy = false; if (gone) return; if (want) go(!o.single); else if (draft) timer = setTimeout(() => { if (!busy && !gone) go(false); }, o.rest || 170); };
    const f = full => { clearTimeout(timer); if (busy) want = true; else go(!full && !o.single); }; f.stop = () => { gone = true; clearTimeout(timer); }; return f;
  }
  // a job that nobody waits for any more is dropped on purpose, that is not an error
  if (typeof addEventListener === 'function') addEventListener('unhandledrejection', e => { if (e.reason === STALE) e.preventDefault(); });
  App.STALE = STALE; App.pool = { run, N, ranges, live, get waiting() { return queue.length + jobs.size; } };
})();

// Films (black, windowed like a PACS viewer), charts and animated drawings.
(function () {
  'use strict';
  const { h, s, fmt, sig } = App, { clamp, rng } = IL;
  const ro = new ResizeObserver(es => { for (const e of es) if (e.target.view) e.target.view.resized(); });
  const queue = new Set(); let raf = 0; const flush = () => { raf = 0; const q = [...queue]; queue.clear(); for (const v of q) if (!v.gone) try { v.draw(); } catch (e) { if (e.name !== 'IndexSizeError' || (v.w > 260 && v.h > 200)) throw e; } };

  class View {
    constructor(cls, o = {}) { this.o = o; this.el = h('div.view.' + cls, { 'aria-label': o.label || null }); this.el.view = this; this.w = this.h = 0; this.dpr = 1; ro.observe(this.el); if (o.cap) { this.el.append(this.capEl = h('div.cap')); this.el.classList.add('capd'); } if (o.cap) this.caption(o.cap, o.sub); }
    caption(t, sub) { if (this.capEl) { this.capEl.replaceChildren(t, sub ? h('small', null, sub) : ''); this.capTop(); } return this; }
    /** Keep the side marker clear of the caption. */
    capTop() { const c = this.corners && this.corners.tl; if (c && this.capEl && this.capEl.offsetHeight) c.style.top = this.capEl.offsetHeight + 11 + 'px'; }
    resized() { const r = this.el.getBoundingClientRect(); if (!r.width || !r.height) return; this.w = r.width; this.h = r.height; this.el.classList.toggle('tight', this.h < 215); this.dpr = Math.min(devicePixelRatio || 1, 2); this.size(); this.redraw(); }
    size() {} draw() {}
    redraw() { if (!this.w) return; queue.add(this); if (!raf) raf = requestAnimationFrame(flush); }
    remove() { this.gone = true; ro.unobserve(this.el); this.el.remove(); }
    busy(p) { if (p === null || p === undefined || p >= 1) { if (this.bar) { this.bar.remove(); this.bar = null; } return; } if (!this.bar) this.el.append(this.bar = h('div.busy', null, h('i'))); this.bar.firstChild.style.width = Math.max(3, p * 100) + '%'; }
    message(t) { if (this.msgEl) this.msgEl.remove(); this.msgEl = t ? h('div.msg', null, t) : null; if (t) this.el.append(this.msgEl); }
    local(e) { const r = this.el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  }

  // ---------- wax pencil ----------
  /** Hand-drawn strokes: a ring that overshoots a little, an arrow with a loose head. */
  function ringPath(x, y, a, b, seed = 3) { const r = rng(seed * 97 + 11), n = 26, p0 = r() * 1 - 2.4, w1 = .035 * r(), w2 = r() * 6; let d = ''; for (let i = 0; i <= n + 3; i++) { const t = p0 + i / n * Math.PI * 2, k = 1 + w1 * Math.sin(2 * t + w2) + .03 * (i / n - .5); d += (i ? 'L' : 'M') + (x + a * k * Math.cos(t)).toFixed(1) + ' ' + (y + b * k * Math.sin(t)).toFixed(1); } return d.replace(/L([^L]+)L([^L]+)/g, 'Q$1 $2'); }
  function arrowPath(x0, y0, x1, y1, seed = 2) { const r = rng(seed * 31 + 7), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, b = (r() - .5) * .16 * l, mx = (x0 + x1) / 2 - dy / l * b, my = (y0 + y1) / 2 + dx / l * b, a = Math.atan2(y1 - my, x1 - mx), k = Math.min(13, l * .4); const e = t => `${(x1 - k * Math.cos(a + t)).toFixed(1)} ${(y1 - k * Math.sin(a + t)).toFixed(1)}`; return `M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}M${e(.46)}L${x1} ${y1}L${e(-.52)}`; }

  // ---------- colour maps ----------
  const lerp3 = (stops, n = 256) => { const o = new Uint8Array(n * 3); for (let i = 0; i < n; i++) { const t = i / (n - 1) * (stops.length - 1), a = Math.min(stops.length - 2, t | 0), u = t - a; for (let k = 0; k < 3; k++) o[i * 3 + k] = stops[a][k] + (stops[a + 1][k] - stops[a][k]) * u; } return o; };
  const MAPS = {
    grey: lerp3([[0, 0, 0], [255, 255, 255]]), inv: lerp3([[255, 255, 255], [0, 0, 0]]), hot: lerp3([[0, 0, 0], [122, 22, 8], [226, 92, 16], [252, 190, 60], [255, 250, 224]]), blue: lerp3([[9, 20, 36], [22, 62, 112], [48, 124, 196], [128, 190, 240], [236, 246, 255]]),
    field: lerp3([[42, 120, 214], [126, 172, 224], [222, 226, 230], [232, 162, 126], [206, 72, 44]]), flow: lerp3([[90, 236, 255], [30, 120, 230], [12, 30, 110], [0, 0, 0], [120, 12, 10], [226, 60, 24], [255, 226, 90]]), diff: lerp3([[120, 200, 255], [40, 118, 200], [16, 34, 56], [196, 104, 30], [255, 206, 130]]), stiff: lerp3([[24, 40, 150], [30, 130, 210], [70, 190, 150], [240, 210, 70], [220, 50, 30]]),
  };

  // ---------- film ----------
  /**
   * An image on a black film. Drag to change window, wheel to scroll. set({ a, w, h, wc, ww, unit, mm: pixel size or [x, y], map, rgb })
   * o: { label, cap, onPick(x, y, phase), onWheel(dir), window: false, fmt(v, x, y), fill (crop to fill) }
   */
  class Film extends View {
    constructor(o = {}) {
      super('film', o); this.cv = h('canvas'); this.el.prepend(this.cv); this.g = this.cv.getContext('2d'); this.off = document.createElement('canvas'); this.og = this.off.getContext('2d', { willReadFrequently: false }); this.im = null; this.wc = null; this.corners = {}; for (const c of ['tl', 'tr', 'bl', 'br']) this.el.append(this.corners[c] = h('div.ov.' + c)); this.wax = s('svg', { class: 'wax' }); this.el.append(this.wax); this.marks_ = [];
      let drag = null; const E = this.el; E.tabIndex = 0;
      E.addEventListener('pointerdown', e => { if (!this.im) return; const p = this.local(e), pick = o.onPick && e.button === 0 && !e.shiftKey; drag = { p, pick, wc: this.wc, ww: this.ww }; E.setPointerCapture(e.pointerId); if (pick) { const q = this.toImage(...p); o.onPick(q[0], q[1], 'down', e); } e.preventDefault(); E.focus({ preventScroll: true }); });
      E.addEventListener('pointermove', e => { const p = this.local(e); this.hover(p); if (!drag) return; if (drag.pick) { const q = this.toImage(...p); o.onPick(q[0], q[1], 'move', e); return; } if (o.window === false || this.im.rgb) return; const k = Math.max(drag.ww, 1e-6) / 220; this.wc = drag.wc + (p[1] - drag.p[1]) * k; this.ww = Math.max(drag.ww * Math.exp((p[0] - drag.p[0]) / 170), Math.abs(drag.ww) * .004); this.touched = true; this.redraw(); if (o.onWindow) o.onWindow(this.wc, this.ww); });
      const up = e => { if (drag && drag.pick) { const q = this.toImage(...this.local(e)); o.onPick(q[0], q[1], 'up', e); } drag = null; }; E.addEventListener('pointerup', up); E.addEventListener('pointercancel', () => { drag = null; }); E.addEventListener('pointerleave', () => { this.hoverText = ''; this.text(); }); E.addEventListener('contextmenu', e => e.preventDefault());
      E.addEventListener('dblclick', () => { if (this.im && o.window !== false) { this.touched = false; this.wc = this.im.wc; this.ww = this.im.ww; this.redraw(); if (o.onWindow) o.onWindow(this.wc, this.ww); } });
      if (o.onWheel) E.addEventListener('wheel', e => { e.preventDefault(); o.onWheel(Math.sign(e.deltaY), e); }, { passive: false }); E.addEventListener('keydown', e => { if (o.onWheel && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'PageUp' || e.key === 'PageDown')) { e.preventDefault(); o.onWheel(e.key.endsWith('Up') ? -1 : 1, e); } });
    }
    /** Window centre and width set from outside (a preset button). */
    window(wc, ww) { this.wc = wc; this.ww = ww; this.touched = false; if (this.im) { this.im.wc = wc; this.im.ww = ww; } this.redraw(); }
    set(im) { const first = !this.im || this.im.key !== im.key || !this.touched; this.im = im; if (first || this.wc === null) { if (im.wc === undefined && !im.rgb) { const q = IL.quantile ? [IL.quantile(im.a, .005, 7), IL.quantile(im.a, .995, 7)] : [0, 1]; im.wc = (q[0] + q[1]) / 2; im.ww = Math.max(1e-9, q[1] - q[0]); } this.wc = im.wc; this.ww = im.ww; } this.message(null); this.redraw(); return this; }
    /** No picture: black, without the labels and marks of the one before, and a line that says why. */
    blank(t) { this.set({ a: new Float32Array(4), w: 2, h: 2, mm: 1, wc: .5, ww: 1, win: false, key: 'blank' }); for (const c in this.corners) this.corner(c, ''); this.marks([]); this.message(t); return this; }
    corner(c, t) { if (this.corners[c].textContent !== t) this.corners[c].textContent = t; return this; }
    size() { this.cv.width = Math.round(this.w * this.dpr); this.cv.height = Math.round(this.h * this.dpr); }
    layout() { this.capTop(); const im = this.im, m = Array.isArray(im.mm) ? im.mm : [im.mm || 1, im.mm || 1], W = im.w * m[0], H = im.h * m[1], top = this.capEl && !this.o.fill ? this.capEl.offsetHeight + 8 : 0, k = this.o.fill ? Math.max(this.w / W, this.h / H) : Math.min(this.w / W, (this.h - top) / (H * (im.crop || 1))) * (this.o.pad || 1); this.sx = k * m[0]; this.sy = k * m[1]; this.x0 = (this.w - W * k) / 2; this.y0 = top + (this.h - top - H * k) / 2; }
    toImage(x, y) { if (!this.im) return [0, 0]; this.layout(); return [(x - this.x0) / this.sx - .5, (y - this.y0) / this.sy - .5]; }
    toScreen(x, y) { return [(x + .5) * this.sx + this.x0, (y + .5) * this.sy + this.y0]; }
    pixels() {
      const im = this.im, n = im.w * im.h; if (this.off.width !== im.w || this.off.height !== im.h) { this.off.width = im.w; this.off.height = im.h; this.data = null; } if (!this.data) this.data = this.og.createImageData(im.w, im.h); const d = this.data.data;
      if (im.rgb) { const a = im.rgb, k = a.length / n; for (let i = 0; i < n; i++) { d[i * 4] = a[i * k]; d[i * 4 + 1] = a[i * k + 1]; d[i * 4 + 2] = a[i * k + 2]; d[i * 4 + 3] = 255; } }
      else { const a = im.a, m = MAPS[im.map || 'grey'], lo = this.wc - this.ww / 2, q = 255 / this.ww, ov = im.over; for (let i = 0; i < n; i++) { if (a[i] !== a[i]) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0; d[i * 4 + 3] = 255; continue; } let v = (a[i] - lo) * q; v = v < 0 ? 0 : v > 255 ? 255 : v | 0; v *= 3; d[i * 4] = m[v]; d[i * 4 + 1] = m[v + 1]; d[i * 4 + 2] = m[v + 2]; d[i * 4 + 3] = 255; if (ov) { const w = ov.a[i * 4 + 3] / 255 * (ov.k === undefined ? 1 : ov.k); if (w > 0) for (let c = 0; c < 3; c++) d[i * 4 + c] = d[i * 4 + c] * (1 - w) + ov.a[i * 4 + c] * w; } } }
      this.og.putImageData(this.data, 0, 0);
    }
    draw() {
      const g = this.g, k = this.dpr; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, this.cv.width, this.cv.height); if (!this.im) return; this.pixels(); this.layout(); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = !this.im.sharp; g.imageSmoothingQuality = 'high';
      g.drawImage(this.off, this.x0, this.y0, this.im.w * this.sx, this.im.h * this.sy); if (this.im.frame) { g.strokeStyle = '#2a3b4e'; g.lineWidth = 1; g.strokeRect(this.x0 - .5, this.y0 - .5, this.im.w * this.sx + 1, this.im.h * this.sy + 1); } if (this.o.paint) { g.save(); this.o.paint(g, this); g.restore(); } this.text(); this.drawMarks();
    }
    hover(p) { if (!this.im || this.o.window === false && !this.o.fmt) return; const [x, y] = this.toImage(...p), i = Math.round(x), j = Math.round(y), im = this.im; if (i < 0 || j < 0 || i >= im.w || j >= im.h) this.hoverText = ''; else { const v = im.a ? im.a[j * im.w + i] : 0; this.hoverText = this.o.fmt ? this.o.fmt(v, x, y, i, j) : fmt(v, im.dec === undefined ? 0 : im.dec) + (im.unit ? ' ' + im.unit : ''); } this.text(); }
    text() { if (this.o.window !== false && this.im && !this.im.rgb && this.im.win !== false) this.corner('br', `W ${sig(this.ww)}  C ${sig(this.wc)}` + (this.hoverText ? '\n' + this.hoverText : '')); else if (this.o.window !== false && this.im && this.im.win === false || this.hoverText !== undefined && (this.o.fmt || this.hoverText)) this.corner('br', this.hoverText || ''); }
    /** Yellow pencil marks in image pixels: { ring: [x, y, rx, ry] } | { arrow: [x0, y0, x1, y1] } | { line: [[x, y], ...] } with optional text and at: [x, y]. */
    marks(list) { this.marks_ = list || []; this.redraw(); return this; }
    drawMarks() {
      this.wax.replaceChildren(...this.marks_.flatMap((m, i) => {
        const out = [], P = (x, y) => this.toScreen(x, y), col = m.color ? { style: `stroke:${m.color}` } : {}; let tx, ty; if (m.ring) { const [x, y] = P(m.ring[0], m.ring[1]), a = m.ring[2] * this.sx, b = (m.ring[3] || m.ring[2]) * this.sy; out.push(s('path', { d: m.exact ? `M${x - a} ${y}A${a} ${b} 0 1 0 ${x + a} ${y}A${a} ${b} 0 1 0 ${x - a} ${y}` : ringPath(x, y, a, b, i + 1), ...col, 'stroke-width': m.thin ? 1.3 : null })); tx = x + a * .75 + 5; ty = y - b * .75 - 5; }
        if (m.arrow) { const a = P(m.arrow[0], m.arrow[1]), b = P(m.arrow[2], m.arrow[3]); out.push(s('path', { d: arrowPath(a[0], a[1], b[0], b[1], i + 1), ...col })); tx = a[0]; ty = a[1] + (b[1] > a[1] ? -7 : 18); } if (m.line) { const q = m.line.map(p => P(...p)); out.push(s('path', { d: 'M' + q.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + (m.closed ? 'Z' : ''), ...col, style: `stroke-width:${m.width || 2};${m.color ? 'stroke:' + m.color : ''}`, 'stroke-dasharray': m.dash || null })); tx = q[0][0] + 6; ty = q[0][1] - 6; }
        if (m.text) { if (m.at) [tx, ty] = P(...m.at); const flip = tx > this.w - 90; out.push(s('text', { x: clamp(tx, 6, this.w - 6), y: clamp(ty, 16, this.h - 8), 'text-anchor': m.anchor || (flip ? 'end' : 'start'), style: m.tint ? 'fill:' + m.tint : null }, m.text)); } return out;
      }));
    }
  }

  // ---------- chart ----------
  const nice = (lo, hi, n) => { const r = hi - lo || 1, p = Math.pow(10, Math.floor(Math.log10(r / n))), e = r / n / p, st = (e < 1.5 ? 1 : e < 3 ? 2 : e < 7 ? 5 : 10) * p, t = []; for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + st * 1e-6; v += st) t.push(Math.abs(v) < st * 1e-6 ? 0 : +v.toPrecision(12)); return t; };
  const logTicks = (lo, hi) => { const t = []; for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) for (const m of [1, 2, 5]) { const v = m * Math.pow(10, e); if (v >= lo * .999 && v <= hi * 1.001) t.push([v, m === 1 || Math.log10(hi / lo) < 1.6]); } return t; };
  /**
   * Line chart. set({ x: { label, min, max, log, unit }, y: {...}, series: [{ name, color, pts: [[x, y], ...], dash, area, dots, bars }], marks: [{ x | y, text, color }] , points: [{x, y, text}] })
   */
  const pen0 = document.createElement('canvas').getContext('2d'); /** Width of a label in the font of the charts. */ function textW(t) { pen0.font = '11.6px "Inter","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif'; return pen0.measureText(t).width; }
  class Chart extends View {
    constructor(o = {}) {
      super('plot', o); this.svg = s('svg', { role: 'img', 'aria-label': o.label || o.cap || 'chart' }); this.leg = h('div.leg'); this.tip = h('div.tipbox', { hidden: true }); this.el.append(this.svg, this.leg, this.tip); this.d = null;
      this.tbtn = h('button.btn.sm', { type: 'button', style: { position: 'absolute', right: '8px', bottom: '30px', opacity: 0, 'z-index': 3, transition: 'opacity .12s' }, onclick: () => this.table(), onfocus: () => { this.tbtn.style.opacity = 1; }, onblur: () => { this.tbtn.style.opacity = 0; } }, 'Table'); this.el.append(this.tbtn);
      this.el.addEventListener('pointermove', e => { this.hover(this.local(e)); this.tbtn.style.opacity = 1; }); this.el.addEventListener('pointerleave', () => { this.tip.hidden = true; if (this.cross) this.cross.setAttribute('visibility', 'hidden'); this.tbtn.style.opacity = 0; if (this.o.onHover) this.o.onHover(null); });
      if (o.onPick) { let on = false; const f = (e, ph) => { const p = this.local(e); if (this.X) o.onPick(this.X.inv(p[0]), this.Y.inv(p[1]), ph); }; this.el.addEventListener('pointerdown', e => { if (e.target === this.tbtn) return; on = true; this.el.setPointerCapture(e.pointerId); f(e, 'down'); }); this.el.addEventListener('pointermove', e => { if (on) f(e, 'move'); }); this.el.addEventListener('pointerup', () => { on = false; }); this.el.style.cursor = 'crosshair'; }
    }
    set(d) { this.d = d; this.redraw(); return this; }
    draw() {
      const d = this.d; if (!d) return; const { w, h: H } = this, small = w < 330, cap = this.capEl ? this.capEl.offsetHeight + 9 : 8, legend = d.series.filter(q => q.name).length > 1 && d.legend !== false, R = 12, B = d.x.label ? 38 : 24; let T = Math.max(cap + (this.capEl && !legend ? 6 : 0), 10);
      if (legend) { this.leg.replaceChildren(...d.series.filter(q => q.name).map(q => h('span', { style: { color: q.color } }, h('i' + (q.dash ? '.dash' : '')), h('span', { style: { color: 'var(--soft)' } }, q.name)))); const lh = this.leg.offsetHeight || 18, lw = this.leg.offsetWidth || 0, cw = this.capEl ? this.capEl.offsetWidth : 0; if (this.capEl && lw + cw + 30 > w) { this.leg.style.top = cap + 'px'; T = cap + lh + 6; } else { this.leg.style.top = '7px'; T = Math.max(T, lh + 12); } } else this.leg.replaceChildren();
      const all = f => { let lo = Infinity, hi = -Infinity; for (const q of d.series) for (const p of q.pts) { const v = p[f]; if (isFinite(v)) { if (v < lo) lo = v; if (v > hi) hi = v; } } return [lo, hi]; };
      const axis = (c, f, a, b) => { let [lo, hi] = c.min === undefined || c.max === undefined ? all(f) : [0, 1]; if (!isFinite(lo)) { lo = 0; hi = 1; } if (c.min !== undefined) lo = c.min; else if (f === 1 && !c.log && lo > 0 && lo < hi * .6) lo = 0; if (c.max !== undefined) hi = c.max; else if (f === 1 && !c.log) hi += (hi - lo) * .06; if (hi <= lo) hi = lo + 1; if (c.log) { lo = Math.max(lo, 1e-9); const l0 = Math.log(lo), l1 = Math.log(hi); return { lo, hi, to: v => a + (Math.log(Math.max(v, 1e-12)) - l0) / (l1 - l0) * (b - a), inv: q => Math.exp(l0 + (q - a) / (b - a) * (l1 - l0)) }; } return { lo, hi, to: v => a + (v - lo) / (hi - lo) * (b - a), inv: q => lo + (q - a) / (b - a) * (hi - lo) }; };
      const tick = (c, A) => c.ticks ? c.ticks.map(v => Array.isArray(v) ? v : [v, 1]) : c.log ? logTicks(A.lo, A.hi) : nice(A.lo, A.hi, c === d.x ? (small ? 4 : Math.max(4, w / 90)) : Math.max(3, H / 52)).map(v => [v, 1]), tf = (c, v) => typeof v === 'string' ? v : c.fmt ? c.fmt(v) : Math.abs(v) >= 1e5 || (v && Math.abs(v) < .001) ? v.toExponential(0).replace('e+', 'e').replace('-', '−') : sig(v, 3).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
      // the numbers at the left need their own room beside the name of the axis
      const Y = this.Y = axis(d.y, 1, H - B, T), side = tick(d.y, Y).filter(([v, lab]) => { const y = Y.to(v); return lab && y >= T - 3 && y <= H - B + 1; }).map(([v, lab]) => typeof lab === 'string' ? lab : tf(d.y, v)), L = Math.max(46, Math.min(w * .4, (d.y.label ? 21 : 4) + 8 + Math.max(0, ...side.map(textW))));
      const X = this.X = axis(d.x, 0, L, w - R), k = [], id = 'c' + (this.id = this.id || (Math.random() * 1e6 | 0));
      k.push(s('clipPath', { id }, s('rect', { x: L, y: T - 2, width: Math.max(1, w - R - L), height: Math.max(1, H - B - T + 4) })));
      for (const [v, lab] of tick(d.y, Y)) { const y = Y.to(v); if (y < T - 3 || y > H - B + 1) continue; k.push(s('line', { class: 'gridl', x1: L, x2: w - R, y1: y, y2: y })); if (lab) k.push(s('text', { x: L - 6, y: y + 4, 'text-anchor': 'end' }, typeof lab === 'string' ? lab : tf(d.y, v))); }
      for (const [v, lab] of tick(d.x, X)) { const x = X.to(v); if (x < L - 1 || x > w - R + 1) continue; k.push(s('line', { class: 'gridl', x1: x, x2: x, y1: T, y2: H - B })); if (lab) k.push(s('text', { x: clamp(x, L + 4, w - R - 4), y: H - B + 15, 'text-anchor': 'middle' }, typeof lab === 'string' ? lab : tf(d.x, v))); }
      k.push(s('line', { class: 'axis', x1: L, x2: w - R, y1: H - B, y2: H - B })); if (d.x.label) k.push(s('text', { class: 'lab', x: (L + w - R) / 2, y: H - 6, 'text-anchor': 'middle' }, d.x.label)); if (d.y.label) { const room = H - B - T + 14, long = d.y.label.length * 6.1; k.push(s('text', { class: 'lab', transform: `translate(11 ${(T + H - B) / 2}) rotate(-90)`, 'text-anchor': 'middle', style: long > room ? `font-size:${Math.max(9, 11.6 * room / long).toFixed(1)}px` : null }, d.y.label)); }
      const G = s('g', { 'clip-path': `url(#${id})` }), y0 = Y.to(d.y.log ? Y.lo : clamp(0, Y.lo, Y.hi));
      for (const q of d.series) {
        if (q.bars) { const bw = q.barWidth ? Math.abs(X.to(X.lo + q.barWidth) - X.to(X.lo)) - 2 : Math.max(2, (w - L - R) / q.pts.length - 2); for (const p of q.pts) { const y = Y.to(p[1]); G.append(s('rect', { x: X.to(p[0]) - bw / 2, width: Math.max(1, bw), y: Math.min(y, y0), height: Math.max(0, Math.abs(y0 - y)), fill: q.color, opacity: q.fade || null })); } continue; }
        let path = '', pen = false; const n = q.pts.length, stp = Math.max(1, Math.floor(n / (2.5 * w))); for (let i = 0; i < n; i += stp) { const p = q.pts[i]; if (!isFinite(p[0]) || !isFinite(p[1])) { pen = false; continue; } path += (pen ? 'L' : 'M') + X.to(p[0]).toFixed(1) + ' ' + clamp(Y.to(p[1]), -4e3, 8e3).toFixed(1); pen = true; }
        if (q.area && n) G.append(s('path', { d: path + `L${X.to(q.pts[n - 1][0])} ${y0}L${X.to(q.pts[0][0])} ${y0}Z`, fill: q.color, opacity: q.area === true ? .16 : q.area })); if (!q.dots) G.append(s('path', { d: path, fill: 'none', stroke: q.color, 'stroke-width': q.width || 2, 'stroke-linejoin': 'round', 'stroke-dasharray': q.dash ? '5 4' : null })); else for (const p of q.pts) G.append(s('circle', { cx: X.to(p[0]), cy: Y.to(p[1]), r: q.r || 4, fill: q.color, stroke: '#142338', 'stroke-width': 1.5 }));
      }
      for (const m of d.marks || []) { if (m.x !== undefined && m.x2 !== undefined) { G.append(s('rect', { x: X.to(m.x), width: Math.max(0, X.to(m.x2) - X.to(m.x)), y: T, height: H - B - T, fill: m.color || '#ffffff', opacity: m.fade || .07 })); if (m.text) { const a = X.to(m.x), b = X.to(m.x2), tw = m.text.length * 5.6, cut = (p, q) => d.marks.some(k => k.x !== undefined && k.x2 === undefined && X.to(k.x) > p - 3 && X.to(k.x) < q + 3), end = cut(a + 5, a + 5 + tw) && b - a > tw + 10 && !cut(b - 5 - tw, b - 5); G.append(s('text', { x: end ? b - 5 : a + 5, y: T + 13, 'text-anchor': end ? 'end' : 'start' }, m.text)); } } else if (m.x !== undefined) { const x = X.to(m.x), right = x > w - R - 70; G.append(s('line', { x1: x, x2: x, y1: T, y2: H - B, stroke: m.color || 'var(--wax)', 'stroke-width': 1.4, 'stroke-dasharray': m.dash === false ? null : '4 3' })); if (m.text) G.append(s('text', { x: x + (right ? -5 : 5), y: T + 12 + (m.row || 0) * 14, 'text-anchor': right ? 'end' : 'start', style: 'fill:var(--text)' }, m.text)); } else if (m.y !== undefined) { const y = Y.to(m.y); G.append(s('line', { x1: L, x2: w - R, y1: y, y2: y, stroke: m.color || 'var(--wax)', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' })); if (m.text) G.append(s('text', { x: w - R - 4, y: y - 5, 'text-anchor': 'end', style: 'fill:var(--text)' }, m.text)); } }
      for (const p of d.points || []) { const x = X.to(p.x), y = Y.to(p.y), r = x > w - 90; if (p.bare) { G.append(s('text', { x: clamp(x, L + 12, w - R - 12), y: Math.max(T + 11, y - 6), 'text-anchor': 'middle', style: 'fill:var(--text)' }, p.text)); continue; } G.append(s('circle', { cx: x, cy: y, r: 5, fill: p.color || 'var(--wax)', stroke: '#142338', 'stroke-width': 2 })); if (p.text) G.append(s('text', { x: x + (r ? -9 : 9), y: y - 7, 'text-anchor': r ? 'end' : 'start', style: 'fill:var(--text)' }, p.text)); }
      this.cross = s('line', { y1: T, y2: H - B, stroke: '#ffffff66', visibility: 'hidden' }); k.push(G, this.cross); this.svg.setAttribute('viewBox', `0 0 ${w} ${H}`); this.svg.replaceChildren(...k); this.box = { L, R, T, B };
    }
    hover(p) {
      const d = this.d; if (!d || !this.X || !this.box) return; const { L, R, T, B } = this.box; if (p[0] < L || p[0] > this.w - R || p[1] < T || p[1] > this.h - B || d.hover === false) { this.tip.hidden = true; this.cross && this.cross.setAttribute('visibility', 'hidden'); return; }
      const x = this.X.inv(p[0]); if (this.o.onHover) this.o.onHover(x); const near = pts => { let lo = 0, hi = pts.length - 1; if (hi < 0) return null; if (pts[hi][0] < pts[0][0]) { let b = 0; pts.forEach((q, i) => { if (Math.abs(q[0] - x) < Math.abs(pts[b][0] - x)) b = i; }); return pts[b]; } while (hi - lo > 1) { const m = lo + hi >> 1; if (pts[m][0] <= x) lo = m; else hi = m; } return Math.abs(pts[lo][0] - x) < Math.abs(pts[hi][0] - x) ? pts[lo] : pts[hi]; };
      const rows = d.series.map(q => [q, near(q.pts)]).filter(q => q[1] && isFinite(q[1][1])); if (!rows.length) return; const xv = rows[0][1][0], sx = this.X.to(xv); this.cross.setAttribute('x1', sx); this.cross.setAttribute('x2', sx); this.cross.setAttribute('visibility', 'visible');
      this.tip.hidden = false; this.tip.replaceChildren(h('div', null, (d.x.name || (d.x.label || 'x').replace(/ \(.*/, '')) + ' ' + (d.x.fmt ? d.x.fmt(xv) : sig(xv)) + (d.x.unit ? ' ' + d.x.unit : '')), ...rows.slice(0, 8).map(([q, v]) => h('div', null, h('i', { style: { background: q.color } }), (q.name ? q.name + ' ' : '') + (d.y.fmt ? d.y.fmt(v[1]) : sig(v[1])) + (d.y.unit ? ' ' + d.y.unit : ''))));
      const tw = this.tip.offsetWidth, th = this.tip.offsetHeight; this.tip.style.left = clamp(sx + 12 + tw > this.w ? sx - tw - 12 : sx + 12, 2, this.w - tw - 2) + 'px'; this.tip.style.top = clamp(p[1] - th / 2, 2, this.h - th - 2) + 'px';
    }
    /** The same numbers as text, for anyone who prefers or needs them. */
    table() { const d = this.d; if (!d || !d.series[0] || !d.series[0].pts.length) return; const xs = d.series[0].pts, n = Math.min(24, xs.length), rows = Array.from({ length: n }, (_, i) => xs[Math.round(i * (xs.length - 1) / Math.max(1, n - 1))][0]), at = (q, x) => { let b = null, m = Infinity; for (const p of q.pts) { const e = Math.abs(p[0] - x); if (e < m) { m = e; b = p; } } return b ? sig(b[1], 4) : ''; };
      const close = () => o.remove(), o = h('div.pal', { onclick: e => { if (e.target === o) close(); }, onkeydown: e => { if (e.key === 'Escape') close(); } }, h('div', { style: { padding: '14px 18px', 'max-height': '78vh', overflow: 'auto' } }, h('div.row', { style: { 'justify-content': 'space-between' } }, h('strong', null, this.o.cap || this.o.label || 'Values'), h('button.btn.sm', { onclick: close }, 'Close')), h('div.page', { style: { padding: 0, overflow: 'visible' } }, h('table', null, h('thead', null, h('tr', null, h('th', null, d.x.label || 'x'), d.series.map(q => h('th', null, q.name || d.y.label || 'value')))), h('tbody', null, rows.map(x => h('tr', null, h('td', null, sig(x, 4)), d.series.map(q => h('td', null, at(q, x)))))))))); document.body.append(o); o.querySelector('button').focus(); }
  }

  // ---------- drawing ----------
  /** A canvas redrawn by paint(g, w, h, t). Animated when o.animate is set. */
  class Graphic extends View {
    constructor(o = {}) { super(o.cls || 'plot', o); this.cv = h('canvas', { role: 'img', 'aria-label': o.label || o.cap || 'diagram' }); this.el.prepend(this.cv); this.g = this.cv.getContext('2d'); if (o.onPick) { let on = false; const f = (e, ph) => { const p = this.local(e); o.onPick(p[0], p[1], ph, this); }; this.el.style.touchAction = 'none'; this.el.style.cursor = o.cursor || 'pointer'; this.el.addEventListener('pointerdown', e => { on = true; this.el.setPointerCapture(e.pointerId); f(e, 'down'); }); this.el.addEventListener('pointermove', e => { f(e, on ? 'move' : 'hover'); }); this.el.addEventListener('pointerup', e => { on = false; f(e, 'up'); }); } }
    size() { this.cv.width = Math.round(this.w * this.dpr); this.cv.height = Math.round(this.h * this.dpr); }
    draw(t) { const g = this.g; g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, this.w, this.h); g.font = '12.3px "Inter","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif'; g.lineCap = g.lineJoin = 'round'; this.o.paint(g, this.w, this.h, t === undefined ? performance.now() / 1000 : t, this); }
  }
  /** Text and arrows for drawings. */
  const pen = {
    text(g, t, x, y, o = {}) { g.save(); g.fillStyle = o.color || '#b6c8da'; if (o.size || o.bold || o.hand) g.font = `${o.bold || o.hand ? 700 : 400} ${o.size || (o.hand ? 17 : 12.3)}px ${o.hand ? '"Ink Free","Segoe Print",cursive' : '"Inter","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif'}`; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'middle'; if (o.halo) { g.strokeStyle = o.halo; g.lineWidth = 4; g.strokeText(t, x, y); } g.fillText(t, x, y); g.restore(); },
    arrow(g, x0, y0, x1, y1, o = {}) { const a = Math.atan2(y1 - y0, x1 - x0), k = o.head || 7; g.save(); g.strokeStyle = g.fillStyle = o.color || '#ffe14d'; g.lineWidth = o.width || 1.8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - k * .7 * Math.cos(a), y1 - k * .7 * Math.sin(a)); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - k * Math.cos(a + .42), y1 - k * Math.sin(a + .42)); g.lineTo(x1 - k * Math.cos(a - .42), y1 - k * Math.sin(a - .42)); g.fill(); g.restore(); },
    line(g, pts, o = {}) { g.save(); g.strokeStyle = o.color || '#93a9c0'; g.lineWidth = o.width || 1.5; if (o.dash) g.setLineDash(o.dash); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (o.close) g.closePath(); if (o.fill) { g.fillStyle = o.fill; g.fill(); } if (o.stroke !== false) g.stroke(); g.restore(); },
    /** Plain axes with a trace: box [x, y, w, h], range [x0, x1, y0, y1]. Returns the mapping. */
    frame(g, b, r, o = {}) { const X = v => b[0] + (v - r[0]) / (r[1] - r[0]) * b[2], Y = v => b[1] + b[3] - (v - r[2]) / (r[3] - r[2]) * b[3]; g.save(); g.strokeStyle = '#486789'; g.lineWidth = 1; g.beginPath(); const y0 = o.zero === false ? b[1] + b[3] : Y(clamp(0, r[2], r[3])); g.moveTo(b[0], y0); g.lineTo(b[0] + b[2], y0); g.stroke(); g.restore(); if (o.label) pen.text(g, o.label, b[0], b[1] - 8, { color: '#93a9c0' }); return { X, Y }; },
  };
  Object.assign(App, { View, Film, Chart, Graphic, pen, MAPS, ringPath, arrowPath });
})();

// Whole scans spread over the worker pool, shared by the stations.
(function () {
  'use strict';
  const { ct, xray, patient, clamp, TAU } = IL, pool = App.pool, memo = new Map();
  /** Remember the last few expensive results. */
  function once(key, make, max = 10) { if (memo.has(key)) { const v = memo.get(key); memo.delete(key); memo.set(key, v); return v; } const p = make(); memo.set(key, p); p.catch(() => memo.delete(key)); while (memo.size > max) memo.delete(memo.keys().next().value); return p; }
  const beams = new Map(), ctBeam = (kVp, tin) => { const k = kVp + '|' + (tin || 0); if (!beams.has(k)) { const b = xray.beam({ kVp, filter: tin ? { Al: 5, Cu: .1 + tin * 7 } : { Al: 5, Cu: .1 } }); beams.set(k, b); } return beams.get(k); };

  /** Basis maps of a section, made in tiles. Returns n x n x 4. */
  function ctMaps(run, o) {
    const n = o.grid || 512, k = 4, t = n / k, key = 'maps' + JSON.stringify([o.z, n, o.fov, o.cx || 0, o.cy || 0, o.opts, o.sub, o.ss, o.concKey, o.phantom]); return once(key, async () => {
      const L = []; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) L.push([i, j]); const out = new Float32Array(n * n * 4), lab = new Uint8Array(n * n), w = o.fov / k;
      await Promise.all(L.map(([i, j]) => run('ct.maps', { z: o.z, n: t, fov: w, cx: (o.cx || 0) + (i - (k - 1) / 2) * w, cy: (o.cy || 0) + (j - (k - 1) / 2) * w, ss: o.ss || 2, sub: o.sub, opts: o.opts, conc: o.conc, phantom: o.phantom, labels: true }).then(r => { for (let y = 0; y < t; y++) { out.set(r.maps.subarray(y * t * 4, (y + 1) * t * 4), ((j * t + y) * n + i * t) * 4); lab.set(r.lab.subarray(y * t, (y + 1) * t), (j * t + y) * n + i * t); } }))); return { maps: out, lab };
    });
  }
  /**
   * One axial CT section. o: { z, fov, cx, cy, opts: {findings, region}, sub, ss, conc, concKey, phantom, labels,
   *   nd, nv, arc, start, shift, shiftKey, kVp, tin, mAs, slice, bow, det, bins, noise, elec, gain, trunc, water, metal, adaptive, seed,
   *   kernel, n, rfov, rcx, rcy, mar, bone, draft, keep, zOf: view -> [z offset index], zs: offsets, pri, progress }
   * Resolves to { img (HU, n x n; an array of images for photon counting), maps, lab, geo, beta, p, n, fov }.
   */
  async function ctScan(c, o) {
    if (o.draft) o = Object.assign({}, o, { grid: 256, nd: Math.min(o.nd || 736, 368), nv: Math.min(o.nv || 600, 300), n: Math.min(o.n || 512, 256) });
    const run = (f, a, pri) => c.run(f, a, { pri: pri || o.pri || 2 }), grid = o.grid || 512, geo = ct.geom(o.nd || 736, o.nv || 600, o.qoff), nv = geo.nv, beta = ct.angles(nv, o.arc || TAU, o.start || 0), tell = p => { if (o.progress) o.progress(p); }; let steps = 0; const total = 40, tick = k => tell((steps += k) / total);
    const zs = o.zs || [0], M = await Promise.all(zs.map(dz => ctMaps(run, Object.assign({}, o, { z: o.z + dz, grid })))); tick(8);
    const pk = 'path' + JSON.stringify([o.z, zs, grid, o.fov, o.cx, o.cy, o.opts, o.sub, o.ss, o.concKey, o.phantom, geo.nd, nv, o.arc, o.start, o.shiftKey, o.qoff]), R = pool.ranges(nv, Math.max(pool.N, zs.length > 1 ? zs.length * 3 : 0));
    const path = await once(pk, () => Promise.all(R.map(async ([a, b]) => { const args = m => ({ maps: m, n: grid, px: o.fov / grid, cx: o.cx, cy: o.cy, geo, beta: beta.slice(a, b), shift: o.shift ? o.shift.slice(a * 3, b * 3) : null }); if (zs.length === 1) { const r = await run('ct.project', args(M[0].maps)); tick(12 / R.length); return r; } const by = new Map(); for (let v = a; v < b; v++) { const k = o.zOf(v); if (!by.has(k)) by.set(k, []); by.get(k).push(v); } const out = new Float32Array((b - a) * geo.nd * 4), w = geo.nd * 4; for (const [k, L] of by) { const r = await run('ct.project', Object.assign(args(M[k].maps), { beta: Float32Array.from(L, v => beta[v]) })); L.forEach((v, i) => out.set(r.subarray(i * w, (i + 1) * w), (v - a) * w)); } tick(12 / R.length); return out; })), 5);
    const spec = (o.spec || ctBeam(o.kVp || 120, o.tin).N), kernel = o.kernel || 'soft', V = await Promise.all(R.map(([a, b], i) => run('jobs.ctViews', { det: { path: path[i], ch: 4, nv: b - a, geo, spec, mAs: o.mAs || 200, views: nv, slice: o.slice || 5, bow: o.bow || 'body', det: o.det, bins: o.bins, noise: o.noise, elec: o.elec, gain: o.gain, trunc: o.trunc, seed: (o.seed || 1) * 97 + i, water: o.water, metal: o.metal, adaptive: o.adaptive }, kernel, keep: o.keep || o.iter, keepW: !!o.iter, mar: o.mar, bone: o.bone, extend: o.extend, parker: o.arc && o.arc < 6.28 ? { beta: beta.slice(a, b), start: o.start || 0 } : null }).then(r => { tick(8 / R.length); return r; })));
    const join = (get, ch) => { const a = new Float32Array(nv * geo.nd); R.forEach(([s], i) => a.set(get(V[i])[ch], s * geo.nd)); return a; }, K = V[0].q ? V[0].q.length : 1, n = o.n || 512, fov = o.rfov || o.fov, cx = o.rcx === undefined ? o.cx : o.rcx, cy = o.rcy === undefined ? o.cy : o.rcy, imgs = [];
    const out = { maps: M[M.length >> 1].maps, lab: M[M.length >> 1].lab, grid, geo, beta, n, fov, cx, cy, spec }; if (o.keep || o.iter) out.p = join(v => v.p, 0); if (o.iter) { out.w = new Float32Array(nv * geo.nd); R.forEach(([s], i) => out.w.set(V[i].w, s * geo.nd)); }
    for (let k = 0; k < K; k++) { const q = join(v => v.q, k), J = pool.ranges(n, pool.N), img = new Float32Array(n * n); await Promise.all(J.map(([j0, j1]) => run('ct.back', { q, beta, geo, n, fov, cx, cy, j0, j1, arc: o.arc }).then(r => { img.set(r, j0 * n); tick(12 / J.length / K); }))); imgs.push(ct.toHU(img)); if (o.keepQ) out.q = q; }
    if (o.iter) imgs[0] = await run('ct.iterate', { p: out.p, w: out.w, nv, geo, beta, n, fov, cx, cy, start: imgs[0], iters: o.iters || 3, subsets: 12, tv: o.tv === undefined ? 1 : o.tv }, 3);
    if (o.mar) { const g = out.maps, s = grid / o.fov; for (const im of imgs) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = ((cx || 0) - fov / 2 + (i + .5) * fov / n - (o.cx || 0) + o.fov / 2) * s | 0, y = ((cy || 0) - fov / 2 + (j + .5) * fov / n - (o.cy || 0) + o.fov / 2) * s | 0; if (x >= 0 && y >= 0 && x < grid && y < grid && g[(y * grid + x) * 4 + 3] > .4) im[j * n + i] = 3071; } }
    tell(null); out.img = K > 1 ? imgs : imgs[0]; return out;
  }
  /** Immediate look at the same section from the stored volume, for use while a slider moves. */
  function ctFast(o) { const v = App.gpu.vols[o.region || 'trunk']; if (!v || v.done < v.G.nz) return null; const n = o.n || 320, f = o.fov; return App.gpu.slab({ region: o.region, P: [(o.cx || 0) - f / 2, (o.cy || 0) - f / 2, o.z], U: [f, 0, 0], W: [0, f, 0], T: [0, 0, o.slice || 1], w: n, h: n, art: o.art, ven: o.ven }); }

  /** Whole-body scout from the two stored volumes: parallel rays from the front. Returns film brightness 0..1 with top at the vertex. */
  async function scout(o = {}) {
    const lat = !!o.lat, Z1 = 1750, Z0 = 850, W = lat ? 300 : 430, px = o.px || 1.5, w = Math.round(W / px), h = Math.round((Z1 - Z0) / px), dir = lat ? [1, 0, 0] : [0, 1, 0], ax = lat ? [0, 1, 0] : [1, 0, 0]; const opts = { findings: o.findings || [] };
    await Promise.all([App.gpu.volume('trunk', { ...opts, progress: o.progress }), App.gpu.volume('head', { ...opts })]); const one = region => App.gpu.paths({ region, S: dir, parallel: true, D0: IL.V.add(IL.V.mul(ax, -W / 2), IL.V.add(IL.V.mul(dir, 300), [0, 0, Z1])), Du: IL.V.mul(ax, W), Dv: [0, 0, Z0 - Z1], w, h }), a = one('trunk'), b = one('head'), L = new Float32Array(w * h), zc = 1500;
    for (let j = 0, p = 0; j < h; j++) { const z = Z1 - (j + .5) * px, k = clamp((z - zc) / 6 + .5, 0, 1); for (let i = 0; i < w; i++, p++) { const lw = a.Lw[p] * (1 - k) + b.Lw[p] * k, lb = a.Lb[p] * (1 - k) + b.Lb[p] * k; L[p] = lw * .19 + lb * .3; } }
    // the two volumes meet without overlap: bridge the few rows at the joint
    const j0 = Math.floor((Z1 - zc) / px - 3.4), j1 = Math.ceil((Z1 - zc) / px + 2.4); for (let j = j0 + 1; j < j1; j++) { const k = (j - j0) / (j1 - j0); for (let i = 0; i < w; i++) L[j * w + i] = L[j0 * w + i] * (1 - k) + L[j1 * w + i] * k; }
    const e = xray.wideBlur(L, w, h, 9 / px * 1.5), img = new Float32Array(w * h); for (let i = 0; i < L.length; i++) img[i] = clamp((L[i] + (L[i] - e[i]) * .55) / 7.4, 0, 1); return { img, w, h, px, Z1, Z0, W, L };
  }
  /** A finished radiograph in one call. o: { exam, find, kVp, mAs, aec (uGy, 0 = use mAs), grid, coll, cut (functions that return w x h factors), w, det, ok() } → { img, w, h, mm, P, e, beam, ei … } */
  async function film(c, o) {
    const e = App.EXAMS[o.exam], D = e.def || {}, sid = o.sid || D.sid || 115, P = App.placeExam(e, sid, 0), w = o.w || 330, h = Math.round(w * e.h / e.w); await App.gpu.volume(e.region, { findings: o.find || [], erect: e.erect, focus: e.c[2], pri: o.pri, progress: o.progress }); if (o.ok && !o.ok()) return null;
    const L = App.gpu.paths({ region: e.region, S: P.S, D0: P.D0, Du: P.Du, Dv: P.Dv, w, h }), beam = xray.beam({ kVp: o.kVp || D.kVp || 75, filter: { Al: 3 } }), r = await c.run('jobs.radiograph', { Lw: L.Lw, Lb: L.Lb, nx: w, ny: h, px: e.w / w, beam: { N: beam.N, kVp: beam.kVp, kerma: beam.kerma, mean: beam.mean }, mAs: o.mAs || 2, aec: o.aec === undefined ? D.target || 2.5 : o.aec, SID: sid, det: xray.DETECTORS[o.det || 'csi'], grid: { ratio: o.grid === undefined ? D.grid === undefined ? 12 : D.grid : o.grid }, area: e.w * e.h / 100, gap: 0, extra: o.extra || 0, blur: o.blur === undefined ? .3 : o.blur, edge: o.edge === undefined ? .7 : o.edge, film: false, coll: o.coll ? o.coll(w, h) : null, cut: o.cut ? o.cut(w, h, e.w / w, sid) : null, seed: 3, p0: .012, p1: .993 }, { pri: o.pri }); return { ...r, w, h, mm: e.w / w, P, e, beam };
  }
  /** Contrast in mg/ml per tissue label at time t after the start of the injection. */
  const kinCache = new Map(); function kinetics(o) { const k = JSON.stringify(o); if (!kinCache.has(k)) { if (kinCache.size > 20) kinCache.clear(); kinCache.set(k, IL.kin.run(o)); } return kinCache.get(k); }
  /** Save a stack of images as DICOM files in one zip. */
  function dicomZip(name, L) { App.save(name + '.zip', IL.dicom.zip(L.map((o, i) => [`${name}/IM${String(i + 1).padStart(4, '0')}.dcm`, IL.dicom.image(o)])), 'application/zip'); }
  const PRESET = App.WINDOWS = { abdomen: [50, 400], liver: [80, 160], lung: [-600, 1500], mediastinum: [40, 380], bone: [500, 2200], brain: [38, 80], stroke: [34, 32], subdural: [75, 215], angio: [250, 700] };
  /** CT-number change per mg/ml of iodine for a spectrum behind 20 cm of water. o: { pcd, lo, hi } keV window of the counter */
  function iodineK(N, o = {}) { let a = 0, b = 0; for (const q of ct.binned(N, k => 1 - Math.exp(-IL.muRho('GOS', k) * 1.1))) { if (o.pcd && (q[0] < o.lo || q[0] >= o.hi)) continue; const s = q[1] * (o.pcd ? 1 : q[0]) * Math.exp(-q[2] * (o.w || 20)); a += s * q[4]; b += s * q[2]; } return a / b; }

  /** The patient in 3D with a slice you can drag up and down. o: { organs, region, get(): z, set(z), lo, hi, s, findings, look, pose } */
  App.slicer = function (sc, o) {
    const Sh = App.shape, body = App.patient3d(sc, { pose: o.pose || 'down', organs: o.organs || ['bone', 'lung', 'art', 'liver', 'kidney', 'brain'], region: o.region || 'all', s: o.s || 3.4, findings: o.findings, look: o.look }), scr = Sh.screen(300, 300), edge = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, .95); scr.renderOrder = 4; edge.renderOrder = 10; sc.add(scr, edge); let at = [0, 0, 1100], w = 300;
    const put = () => { const [x, y, z] = at, a = w / 2; scr.place([x - a, y - a, z], [w, 0, 0], [0, w, 0]); Sh.setLine(edge, [[x - a, y - a, z], [x + a, y - a, z], [x + a, y + a, z], [x - a, y + a, z], [x - a, y - a, z]]); sc.invalidate(); };
    const start = sc.grab; sc.grab = e => { const h = sc.hit(e, scr); if (!h) return start ? start(e) : null; const p = h.point.toArray(), t0 = sc.along(e, p, [0, 0, 1]), z0 = o.get(); return { move(ev) { const t = sc.along(ev, p, [0, 0, 1]); if (t !== null) o.set(clamp(z0 + t - t0, o.lo || 860, o.hi || 1740)); }, up() {} }; };
    return { body, screen: scr, /** Move the plane at once; the picture follows. */ move(z, fov, cx, cy) { at = [cx || 0, cy || 0, z]; if (fov) w = fov; put(); },
      /** Paint a film's picture on the plane, with air see-through. */
      show(film, cut = -930) { if (!film.im) return; const n = 300, im = film.im, s = document.createElement('canvas'); s.width = im.w; s.height = im.h; const g = s.getContext('2d'), d = film.og.getImageData(0, 0, im.w, im.h); if (im.a && cut !== null) for (let i = 0; i < im.a.length; i++) if (im.a[i] < cut) d.data[i * 4 + 3] = 0; g.putImageData(d, 0, 0); scr.g.clearRect(0, 0, n, n); scr.g.drawImage(s, 0, 0, n, n); scr.flush(); sc.invalidate(); } };
  };
  // ---------- MRI ----------
  /** Pixel grid of an MR slice (256 x 256). o: { plane: 'ax'|'sag'|'cor', at, fov, cx, cy, cz } */
  function mrGrid(o) { const n = 256, d = o.fov / n, h = -o.fov / 2 + d / 2, x = o.cx || 0, y = o.cy || 0, z = o.cz || 0, e = { nx: n, ny: n, nz: 1 }; return o.plane === 'sag' ? { o: [o.at, y + h, z - h], u: [0, d, 0], v: [0, 0, -d], w: [1, 0, 0], ...e } : o.plane === 'cor' ? { o: [x + h, o.at, z - h], u: [d, 0, 0], v: [0, 0, -d], w: [0, 1, 0], ...e } : { o: [x + h, y + h, o.at], u: [d, 0, 0], v: [0, d, 0], w: [0, 0, 1], ...e }; }
  /** Noise per raw-data sample, scaled as in a real scanner: field, slice thickness, field of view, bandwidth, averages, parallel imaging. */
  const mrNoise = o => .0075 * Math.sqrt((o.bw || 130) * (o.nx || 256) / (130 * 256)) * (240 / o.fov) ** 2 * 5 / (o.thick || 5) * 1.5 / o.seq.B0 / Math.sqrt(o.nex || 1) * Math.sqrt(o.R || 1) * (o.gf || 1);
  /** One MR picture of the patient. o: grid fields plus { seq (options of mr.table), nx, ny, nex, bw, thick, findings, region, acq, rec, coil, field, deph, wantK, wantLab } */
  function mrScan(c, o) { const nx = o.nx || 256, ny = o.ny || 256; return c.run('jobs.mrScan', { g: mrGrid(o), opts: { findings: o.findings, region: o.region || 'all' }, seq: o.seq, tab: o.tab, coil: o.coil, field: o.field, deph: o.deph, texture: o.texture, noise: o.noise === undefined ? mrNoise(o) : o.noise, acq: { nx, ny, bw: o.bw || 130, seed: o.seed || 5, ...o.acq }, rec: o.rec, wantK: o.wantK, wantLab: o.wantLab, wantTab: o.wantTab }, { pri: o.pri }); }
  /** Window for an MR picture from its own bright end. */
  function mrWindow(a, q = .988) { const s = Float32Array.from(a).sort(), hi = s[Math.floor(q * (s.length - 1))] || 1; return { wc: hi * .52, ww: hi * 1.04 }; }
  /** Usual protocols, times in ms. */
  const MRP = App.MRP = {
    t1: { name: 'T1', seq: 'SE', TR: 500, TE: 12 }, t2: { name: 'T2', seq: 'SE', TR: 4000, TE: 100 }, pd: { name: 'Proton density', seq: 'SE', TR: 3000, TE: 20 }, flair: { name: 'FLAIR', seq: 'IR', TR: 9000, TE: 120, TI: 2480 }, stir: { name: 'STIR', seq: 'IR', TR: 4000, TE: 45, TI: 160 }, t2s: { name: 'T2*', seq: 'GRE', TR: 600, TE: 22, FA: 20 }, t1g: { name: 'T1 gradient echo', seq: 'GRE', TR: 150, TE: 4.6, FA: 70 }, mprage: { name: 'MPRAGE', seq: 'MPRAGE', TR: 2000, TE: 3, TI: 900, FA: 9 }, ssfp: { name: 'Balanced SSFP', seq: 'SSFP', TR: 4.2, TE: 2.1, FA: 60 },
  };
  App.sim = { mrGrid, mrNoise, mrScan, mrWindow, MRP, iodineK, once, ctScan, ctMaps, ctFast, ctBeam, scout, film, kinetics, dicomZip, PRESET };
})();
