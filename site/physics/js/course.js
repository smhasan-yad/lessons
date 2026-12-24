// What the shell of the labs (../assets/labs/shell.js) needs to know about this course: its name, where progress is kept, the way to the MRI lesson, the start page, the syllabus, the tables of the reference.
(function () {
  'use strict';
  const LABS = window.PHY_LABS, LESSON = window.PHY_LESSON, N = window.PHY_COUNT, MRI_LABS = Object.keys(window.PHY_OUT).filter(k => k !== 'scanner');
  /** Machines of a lab have their own chapter: where can this one be taken apart? */
  const home = m => { const a = { xrcarm: 'carm', usprobe: 'probe', usstack: 'stack' }[m] || m; return Object.keys(LESSON.machines).find(k => LESSON.machines[k].models.includes(a)) || (/^mr/.test(a) ? 'scanner' : ''); };

  // ---------- the picture on the start page: six pictures of one plane, made beforehand by the lab "One body, six pictures" (img/plane/, physics-pics.mjs) ----------
  const PLANE = { from: 900, to: 1700, step: 32, names: ['X-ray', 'CT', 'Ultrasound', 'MRI', 'Gamma camera', 'PET'], to_: ['tube', 'gantry', 'probe', 'mri', 'gamma', 'pet'] }, COUNT = (PLANE.to - PLANE.from) / PLANE.step + 1;
  const WHERE = [[1690, 'the top of the brain'], [1625, 'the brain'], [1560, 'the base of the skull'], [1470, 'the neck'], [1380, 'the top of the lungs'], [1300, 'the great vessels'], [1220, 'the heart'], [1160, 'the dome of the liver'], [1100, 'the liver and spleen'], [1040, 'the kidneys'], [970, 'the lower abdomen'], [0, 'the pelvis']];
  function plane(fig, { $, still, wait }) {
    const inp = $('input', fig), cv = $('canvas', fig), g = cv.getContext('2d'), out = $('output', fig), im = [], ver = document.documentElement.dataset.v ? '?v=' + document.documentElement.dataset.v : ''; let hand = false, want = 0;
    const get = i => im[i] || (im[i] = new Promise((ok, no) => { const p = new Image(); p.onload = () => ok(p); p.onerror = no; p.src = `img/plane/${String(i).padStart(2, '0')}.webp${ver}`; }));
    const show = async v => { const i = Math.max(0, Math.min(COUNT - 1, Math.round(v))), z = PLANE.from + i * PLANE.step; want = i; out.textContent = WHERE.find(w => z >= w[0])[1]; inp.setAttribute('aria-valuetext', out.textContent); RadyTheme.ranges(fig); try { const p = await get(i); if (want === i && fig.isConnected) g.drawImage(p, 0, 0, cv.width, cv.height); } catch (e) { /* the next one will do */ } };
    inp.addEventListener('input', () => { hand = true; show(+inp.value); }); show(+inp.value).then(async () => { if (still.matches) return; await wait(900); if (!fig.isConnected || hand) return; for (let i = 0; i < COUNT; i++) get(i).catch(() => {}); await wait(700); const a = +inp.value; for (let k = 1; k <= 9 && !hand && fig.isConnected; k++) { inp.value = a - k; show(a - k); await wait(170); } });
  }

  // ---------- the syllabus ----------
  function syllabus(api, q) {
    const { main, $, esc, store, prog } = api, P = Object.fromEntries((q || '').split(/[;&]/).filter(Boolean).map(s => s.split('=')));
    main.innerHTML = '<p class="loading" role="status">Loading the syllabus</p>'; const here = location.hash;
    Promise.all([api.load('core.js'), api.load('app.js'), api.load('words.js'), api.load('syllabus.js')]).then(() => {
      if (location.hash.split('?')[0] !== here.split('?')[0]) return; api.setup(); const mine = () => store.get('syl', {}), all = PHY_SYLLABUS.flatMap(s => s.l), names = ['Open', 'Shaky', 'Sure'];
      main.innerHTML = `<div class="page msyl"><h1>The syllabus</h1><p class="lead">The topics of the First FRCR physics paper in their order. Each line opens a lab at the right place. Mark how sure you are; the marks stay in this browser.</p><p class="tally" role="status"></p>${PHY_SYLLABUS.map(s => `<section><h2>${s.n ? s.n + '&ensp;' : ''}${esc(s.t)}</h2>${s.l.map(([no, name, L, gap]) => `<div class="topic" data-no="${esc(no)}"><h3>${/^\d/.test(no) ? `<small>${esc(no)}</small> ` : ''}${esc(name)}</h3>${L.length ? `<ul>${L.map(p => `<li>${App.inline(p)}</li>`).join('')}</ul>` : ''}${gap ? `<p class="fine">${esc(gap)}</p>` : ''}<p class="sure" role="group" aria-label="How sure are you?">${names.map((n, i) => `<button type="button" data-v="${i}">${n}</button>`).join('')}</p></div>`).join('')}</section>`).join('')}<p class="fine">Numbers and names of the topics follow the <a href="https://www.rcr.ac.uk/media/4zieyhwb/rcr-advice-guidance_for_the_first_frcr_examination.pdf" target="_blank" rel="noopener">syllabus of the Royal College of Radiologists</a>. The college has no part in this course.</p><p class="edu">${api.EDU}</p></div>`;
      const paint = () => { const M = mine(); main.querySelectorAll('.topic').forEach(t => t.querySelectorAll('.sure button').forEach(b => b.setAttribute('aria-pressed', (M[t.dataset.no] || 0) === +b.dataset.v))); const n = v => all.filter(t => (M[t[0]] || 0) === v).length; $('.tally', main).textContent = `${n(2)} of ${all.length} topics sure, ${n(1)} shaky, ${n(0)} open.`; }; paint();
      $('.msyl', main).addEventListener('click', e => { const b = e.target.closest('.sure button'); if (!b) return; const M = mine(); M[b.closest('.topic').dataset.no] = +b.dataset.v; store.set('syl', M); paint(); }); if (P.at) { const t = main.querySelector(`[data-no="${CSS.escape(P.at)}"]`); if (t) t.scrollIntoView(); }
    }).catch(e => { console.error(e); main.innerHTML = '<p class="loading" role="alert">The syllabus could not be loaded. Check the connection and reload the page.</p>'; });
    return { again(q2) { const t = main.querySelector(`[data-no="${CSS.escape((String(q2).match(/at=([^;&]+)/) || [])[1] || '')}"]`); if (t) t.scrollIntoView(); } };
  }

  window.LAB_COURSE = {
    t: 'Radiology physics', long: 'Radiology physics: one patient, six machines', pre: 'PHY', dir: 'physics/', item: 'physics', key: 'radyssey:physics-labs', best: 'radyssey:physics',
    old: { home: ['patient'], quizzes: ['quiz'], ref: ['reference'], glossary: ['reference'], openxray: ['openx'] }, alias: { xrcarm: 'carm', usprobe: 'probe', usstack: 'stack' },
    out: { ...window.PHY_OUT, mri: { t: 'Inside the magnet: MRI', u: '../mri-physics/', pic: '../assets/posters/mr.webp', small: '7 models, 16 labs, 95 questions' } },
    files: id => LABS[id].x,
    setup(App) {
      App.GROUPS = LESSON.groups.map(g => ({ id: g.id, name: g.t, color: `var(--rdy-${g.room})`, items: g.id === 'mri' ? MRI_LABS : g.items.filter(i => LABS[i]) })); App.labOf = home; App.progress = () => { const S = App.store, L = Object.keys(LABS), P = L.map(i => [LABS[i].n, S.get('p.' + i, { seen: false, tries: [] })]); return { of: L.length, seen: P.filter(p => p[1].seen).length, done: P.filter(p => p[0] && p[1].tries.length >= p[0]).length, last: '' }; };
      // names of labs that are not loaded, for the practice exam and the lists
      for (const [id, l] of Object.entries(LABS)) if (!App.stations.has(id)) App.stations.set(id, { id, title: l.t, nav: l.s || l.t }); for (const id of MRI_LABS) if (!App.stations.has(id)) App.stations.set(id, { id, title: window.PHY_OUT[id].t });
    },
    tables: (W, { table, inline, esc }) => [
      ['numbers', 'Numbers to know', W.numbers.map(t => `<h3>${esc(t.t)}</h3>${t.note ? `<p class="fine">${inline(t.note)}</p>` : ''}${table(t)}`).join('')],
      ['settings', 'Usual settings', W.settings.map(t => `<h3>${esc(t.t)}</h3>${t.note ? `<p class="fine">${inline(t.note)}</p>` : ''}${table(t)}`).join('')],
      ['sizes', 'Sizes in the body', table({ head: ['Region', 'What', 'Usual'], rows: W.sizes })], ['tags', 'DICOM tags', table({ head: ['Tag', 'Meaning'], rows: W.tags })],
    ],
    pages: { syllabus: { t: 'Syllabus', show: syllabus } },
    home(api) {
      const { main, $, esc, card, store, name, prog, GROUPS, order, wait, still } = api, last = store.get('last', null), seen = order.filter(i => prog(i).seen).length;
      const on = last && LABS[last] ? `<a class="rbtn primary" href="#${last}">Carry on: ${esc(name(last))}</a><a class="rbtn" href="#patient">Scan the patient</a>` : '<a class="rbtn primary" href="#patient">Scan the patient</a><a class="rbtn" href="#atom">Start with atoms</a>';
      main.innerHTML = `<div class="page mstart physt"><header class="chead"><div><h1>Radiology physics</h1><p class="lead">One virtual patient, six machines. Take each machine apart, then run it and watch the picture change.</p><p class="go">${on}</p><p class="fine">In the order of the First FRCR syllabus: ${Object.keys(LABS).length} labs here and 16 on MRI, ${N.q} questions, ${N.tf} true or false stems. For residents, and for engineers who want to know what the pictures mean.</p></div>
        <figure class="six" aria-label="The same plane seen by six machines"><canvas width="768" height="512" role="img" aria-label="One plane of the body as X-ray, CT, ultrasound, MRI, gamma camera and PET"></canvas><div class="names">${PLANE.names.map((n, i) => `<a href="${api.href(PLANE.to_[i])}">${n}</a>`).join('')}</div><label><span>Move the plane</span><output></output><input type="range" min="0" max="${COUNT - 1}" value="15"></label></figure></header>
        <p class="jumps">${GROUPS.filter(g => g.id !== 'body').map(g => `<button type="button" class="room-${g.room}" data-to="g-${g.id}"><i></i>${esc(g.t)}</button>`).join('')}</p>
        ${GROUPS.map(g => `<section class="room-${g.room}" aria-labelledby="g-${g.id}"><div class="head"><h2 id="g-${g.id}">${esc(g.t)}</h2><p>${esc(g.w)}</p></div><ul class="mods${g.items.length === 2 ? ' two' : g.items.length === 1 ? ' one' : ''}">${g.items.map(card).join('')}</ul></section>`).join('')}
        <section aria-labelledby="g-rev"><div class="head"><h2 id="g-rev">Revise</h2><p>${seen ? `${seen} of ${order.length} chapters opened so far` : 'When you have been through it once'}</p></div><p class="go"><a class="rbtn" href="#syllabus">The syllabus, topic by topic</a><a class="rbtn" href="#quiz">${N.q} questions with reasons</a><a class="rbtn" href="#reference">Equations, numbers, ${N.w} terms</a></p></section>
        <section aria-labelledby="g-how"><h2 id="g-how">How far to trust it</h2><ul class="facts"><li><b>Computed, not painted.</b> One virtual patient made of equations is scanned with published tissue values. Noise and artefacts follow from the settings.</li><li><b>Not reviewed by a physicist.</b> An AI-assisted check compared most texts with published sources. Each lab names its sources; what is simplified stands under <a href="#reference?go=limits">Numbers and words</a>.</li><li><b>Held back.</b> MR safety, doses of contrast media, advice in pregnancy and UK radiation law are not taught here until somebody qualified has read the texts.</li></ul><p class="edu">${api.EDU}</p></section></div>`;
      main.querySelectorAll('.jumps button').forEach(b => { b.onclick = () => $('#' + b.dataset.to, main).scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); }); plane($('.six', main), { $, still, wait });
    },
  };
})();
