// What the public course "Radiology physics" says or does differently from the atlas "One Patient, Six Machines". Used by lessons-src/site-tools/physics.mjs.
//   file: [[text or /pattern/ in the atlas, text here], …]     each must be found exactly once, or the build stops: then the atlas has changed
//         [{ from, to }, text here]                            everything from one text up to (not including) another
// Held back until somebody qualified has read them: MR safety, doses and risks of contrast media, advice on pregnancy and breast-feeding, UK radiation law.
// Those labs are not built at all (HELD in physics.mjs). Questions, table rows and words that touch these subjects are left out by the pattern ASK; the finished files are searched once more with GUARD.
export const ASK = /pregnan|breast-?fe|unborn|\bf(o)?etus|\bf(o)?etal|\bwomb|before birth|conception|nursing mother|\bIRR ?(17|20)|IR\(ME\)R|Ionising Radiation(s)? |employer|metformin|\beGFR|mmol\/kg|mmol per kg|ml\/kg|gadolinium agent with|carers? and comforters?|MR conditional|pacemaker|MHRA|legal person/i;
export const GUARD = /pregnan|breast-?fe|unborn|before birth|\bfoetus|\bfoetal|\bfetal|\bfetus|\bwomb|nursing mother|\bIRR ?(17|20)|IR\(ME\)R|metformin: |\*\*Metformin|\beGFR|mmol\/kg|ml\/kg|your viewer|My Drive/i;
/** Where the words of GUARD may stand: a probe for obstetrics, a heart seen in M-mode and the like describe a machine, not advice. */
export const ALLOWED = [/movement, children, pregnancy/, /the face of a fetus/, /the heart of a fetus/, /makes a fetus seem a week older/, /Abdomen, pregnancy, deep lung/, /Lining of the womb after menopause/];

export const LINKS = { quiz: 'exam', ref: 'reference', home: 'patient', openmr: 'scanner' };
/** Machines whose names differ in the library of the site. */
export const ALIAS = { xrcarm: 'carm', usprobe: 'probe', usstack: 'stack' };

const DOSE = "'dose limit'";
export const EDITS = {
  // The opening demonstration must not pull a reader out of the view they chose in the first second
  'stations/06_atom.js': [['if (c.alive && !ev) { fire();', "if (c.alive && !ev && is('shell') && S.look === 'orbit') { fire();"]],
  'app/01_ui.js': [
    ["h('dl.read')", "h('dl.vals')"], ["g.querySelector('.read,.tgc')", "g.querySelector('.vals,.tgc')"],
    [{ from: '  const store = { get(k, d)', to: '\n\n  // ---------- state ----------' }, "  const KEY = 'radyssey:physics-labs', store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}')[k]; return v === undefined ? d : v; } catch (e) { return d; } }, set(k, v) { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); o[k] = v; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* private window: progress is simply not kept */ } } };"],
  ],
  'app/02_pool.js': [["document.getElementById('core').textContent", "'(' + window.IL_CORE + ')();'"]],
  'app/05_stage3d.js': [['let y = t.y; for (let n = 0; n < 6; n++)', 'const Y = v => clamp(v, 14, Math.max(14, this.h - 14)); let y = Y(t.y); for (let n = 0; n < 6; n++)'], ['y = o[1] + (t.y >= o[1] ? 21 : -21); }', 'y = o[1] + (t.y >= o[1] || o[1] < 36 ? 21 : -21); } y = Y(y);']],
  'app/12_work.js': [["App.go(lab, `asm=${m};open=1;part=${p}`)", "App.go(lab, `m=${App.siteId(m)}&open=1&part=${p}`)"], [{ from: '  /** The lab in which a machine can be taken apart. */', to: '\n\n  App.WorkView' }, '  // App.labOf: the chapter in which a machine can be taken apart, given by js/course.js']],

  'stations/05_home.js': [
    ["id: 'home', title: 'The patient'", "id: 'patient', title: 'One body, six pictures'"], ['App.text.home = {', 'App.text.patient = {'], ['\nThe tests are in the folder ${T}test${T} beside this page and can be run again at any time.', ''], [{ from: '    build: R`\n## One file, no server', to: "    try: [['Move the plane" }, ''], ["pr = App.progress(), last = pr.last && pr.last !== 'home' && App.stations.get(pr.last)", 'pr = App.progress(), last = null'],
    [{ from: '## Five ways through', to: '`,' }, `## Where to go from here
- Which test first? [[Compare the machines|@compare]] with 18 findings.
- Look inside: [[the X-ray room|@openx]], [[CT|@openct]], [[ultrasound|@openus]], [[MRI|@openmr]], [[the gamma camera|@opengc]], [[PET/CT|@openpet]].
- What went wrong with this picture? [[Find the fault|@faults]].
- [[The syllabus|@syllabus]] lists the topics of the First FRCR physics paper and opens each at the right spot.
`],
  ],
  'stations/10_tube.js': [["S.anode === 12 || S.anode === 13 ? S.plot === 'focus' : false","S.anode === 13 && S.plot === 'focus'"]],
  'stations/05_pixels.js': [["Compress the CT with the largest ratio of the UK value for CT","Compress the CT as far as the UK value for CT allows"]],
  'stations/21_recon.js': [['if (!R) return; const o = R.o, v', 'if (!R || !pic) return; const o = R.o, v']],
  'stations/11_photons.js': [['Your viewer may call this a *virtual grid*.', 'On the console it may be called a *virtual grid*.']],
  'stations/26_volume.js': [['## Test your viewer with a patient you know', '## Test any viewer with a patient you know'], ['open it in your own viewer.', 'open it in another viewer.']],
  'content/30_glossary.js': [['For the abdomen and in pregnancy.', 'For the abdomen.'], ['valves, the heart of the fetus, sliding of the lung', 'valves, sliding of the lung']],
  'stations/05_syllabus.js': [["t[2].join(' ').match(/@[a-z]+/g).map", "(t[2].join(' ').match(/@[a-z]+/g) || []).map"]],
  'stations/13_carm.js': [["Math.abs(S.sy) + Math.abs(S.sx) >= 6","Math.abs(S.sy) + Math.abs(S.sx) >= 5"], ["\n| Unborn child of a worker | 1 mSv for the rest of the pregnancy |", '']],
  'stations/25_bolus.js': [[{ from: '\n\n## Safety, in brief', to: '`,\n    physics' }, '\n\n## Not taught here\nWho may have a contrast medium, how much of it, and what to do about kidneys, thyroid and allergy are decisions of your department. This lab explains only where the contrast goes and when.']],
  'stations/27_ctdose.js': [[{ from: '\n## Pregnancy\n', to: '\n## Skin\n' }, '']],
  'stations/44_stiff.js': [[{ from: '| Fetus, first trimester |', to: '\nPushes and pulsed Doppler' }, '']],
  'stations/45_bubble.js': [[{ from: '\n## Do not use\n', to: '`,\n    physics' }, '\n## Not taught here\nWho may have the agent, and in which dose, stands on its label and in the rules of your department.'], ['- 1 to 2.4 ml, flush with 10 ml saline, clock on, needle not thinner than 20 G.', '- Inject, flush with saline, clock on. A thin needle breaks bubbles.']],
  'stations/60_compare.js': [["['All eighteen'","['Choose it for all eighteen'"], ['In pregnancy and in children start with ultrasound.', 'In children start with ultrasound.'], ['| Ultrasound in pregnancy and children |', '| Ultrasound in children |']],
  'stations/86_petimg.js': [],
  'stations/90_cells.js': [
    [{ from: '\n\n## Children before birth\n', to: '`,\n    build:' }, ''], [", child: child() ? '1 in ' + fmt(+(1e4 / child()).toPrecision(2)) : 'very small'", ''],
    [", ['womb', 'Before birth']]", ']'], [' latency pregnancy fetus embryo', ' latency'], [", ten thousand people, a pregnancy.", ', ten thousand people.'], ["cap: 'Weeks of pregnancy and dose to the child'", "cap: ''"],
    [{ from: '\n\n## Before birth\n', to: '`,\n    physics' }, ''],
    [{ from: ", wom = c.graphic('a', {", to: ';\n      const cb = c.chart' }, ''], [" else if (is('womb')) S.fd = clamp(x, .001, 1000);", ''], [{ from: '      const W0 = 40, FD', to: '      function charts() {' }, ''], [" vis(sc, m !== 'womb'); vis(wom, m === 'womb');", ''], [/\n {8}if \(m === 'womb'\) \{ wom\.redraw\(\);[^\n]*/, ''], [" if (k === 'womb') return;", ''], [/return \[\['Harm to form or mind', fate\(\)[^\n]*?\]\]; \}/, 'return []; }'],
    [/ ui\.slider\('week', 'Weeks after conception'[^\n]*?k_\('womb'\) \}\), ui\.slider\('fd', [^\n]*?k_\('womb'\) \}\)/, ''], [`c.layout(is('womb') ? '"a a" 1.25fr "b c" 1fr / 1fr 1fr' : wide)`, 'c.layout(wide)'], [{ from: ", ['Place the exposure where the brain is most at risk'", to: '],\n  };' }, ''],
  ],
  'stations/91_dose.js': [["...(s ? [['To the uterus', s[4] === null ? 'not listed' : sig(s[4] * S.fac, 2) + ' mGy'], ['Breast-feeding', s[5] || 'see ARSAC']] : [])", '']],
  'stations/92_meters.js': [["'A pregnant colleague wants to know every day'", "'A colleague in the angiography room wants to know every day'"], ['in addition to the badge that counts legally', 'in addition to the badge that is sent in']],
  'app/03_views.js': [
    ['for (const v of q) if (!v.gone) v.draw(); };', "for (const v of q) if (!v.gone) try { v.draw(); } catch (e) { if (e.name !== 'IndexSizeError' || (v.w > 260 && v.h > 200)) throw e; } };"],      // a circle that does not fit into a box that is being folded away
    ['table() { const d = this.d; if (!d) return;', 'table() { const d = this.d; if (!d || !d.series[0] || !d.series[0].pts.length) return;'],      // nothing measured yet
  ],
  'stations/93_protect.js': [
    ['function paintFloor(g, w, H) { if (!act) return;', 'function paintFloor(g, w, H) { if (!act || w < 90 || H < 90) return;'],      // a box that is being folded away
    [', a spill to clean, and people who ask for advice.', ' and a spill to clean.'], [", ['people', 'People ask']]", ']'], [/\[150, 'classified', 0\], \[500, 'legal limit', 1\]\] : S\.who === 'staff' \? \[\[6, 'classified', 0\], \[20, 'legal limit', 1\]\] : \[\[\.3, 'design aim', 0\], \[1, 'legal limit', 1\]\]/, `[150, 'closer watch', 0], [500, ${DOSE}, 1]] : S.who === 'staff' ? [[6, 'closer watch', 0], [20, ${DOSE}, 1]] : [[.3, 'design aim', 0], [1, ${DOSE}, 1]]`],
    ["'Above the legal limit for the hands.'", "'Above the dose limit for the hands.'"], ["'Above 150 mSv: this person must be classified.'", "'Above 150 mSv: this person is watched more closely.'"], ["'Above the legal limit for staff.'", "'Above the dose limit for staff.'"], ["'Above 6 mSv: this person must be classified.'", "'Above 6 mSv: this person is watched more closely.'"], ["'Above the legal limit for the public.'", "'Above the dose limit for the public.'"], ["'Legal, but above the usual aim of 0.3 mSv.'", "'Below the limit, but above the usual aim of 0.3 mSv.'"],
    [{ from: '## Pregnancy, breast-feeding, families', to: 'This lab shows how the choices compare.' }, ''],
    [{ from: "    ['She is breast-feeding and needs a bone scan.'", to: "    ['An FDG patient wants to hug" }, ''],
  ],
  'stations/94_testing.js': [['falses: J ? J[S.rule].falses : 9', 'falses: J ? Math.round(J[S.rule].falses * 10) / 10 : 9'], ['days: J ? J[S.rule].days : 99', 'days: J ? Math.round(J[S.rule].days * 10) / 10 : 99'], 
    ['The medical physics expert must contribute to the technical specification: IR(ME)R 2017, regulation 14.', 'The medical physics expert contributes to the technical specification.'], ['Fetal age, tumour response and nuchal translucency depend on them.', 'Follow-up of tumours and aneurysms depends on them.'], ['Duty of the installer, with a radiation protection adviser consulted: IRR17, regulation 32.', 'Done by the installer, with advice from a radiation protection expert.'], ['Testing before first use on a patient: IR(ME)R 2017, regulation 15.', 'Done before the first patient.'], ['Adequate training, with a record for each person: IR(ME)R 2017, regulation 17.', 'Training, with a record for each person.'], ['Performance tests at regular intervals, with written limits and written actions: IR(ME)R 2017, regulation 15.', 'Tests at regular intervals, with written limits and written actions.'], ['Tests after maintenance that can affect performance: IR(ME)R 2017, regulation 15. Since October 2024 software counts as equipment and its version is in the inventory.', 'Tests after any work that can affect performance. Keep the version of the software in the inventory.'],
    ['Too much dose through a fault is an incident like any other: see the law lab. Faulty devices are also reported to the MHRA (Yellow Card).', 'Too much dose through a fault is an incident like any other and is reported by the rules of your department.'],
  ],
  'stations/52_code.js': [["document.getElementById('core').textContent", "'(' + window.IL_CORE + ')();'"]],
  'stations/62_quiz.js': [["id: 'quiz', title: 'Question bank'", "id: 'exam', title: 'Practice exam'"], ['App.text.quiz = {', 'App.text.exam = {']],
};
/** Topics of the syllabus that are not in the public course, and why. */
export const GAP = { '5.2': 'Radiation law is held back until somebody qualified has read our text.' };
