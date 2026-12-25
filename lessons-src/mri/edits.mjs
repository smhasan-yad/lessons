// What the public MRI lesson says or does differently from the atlas "One Patient, Six Machines". Used by lessons-src/site-tools/mri.mjs.
//   file: [[text in the atlas, text here], …]        a text must be found exactly once, or the build of the lesson stops: then the atlas has changed
//         [{ from, to }, text here]                  everything from one text up to (not including) another
// Left out on purpose until somebody qualified has read them: MR safety rules, doses and risks of contrast media. Also left out: notes about the author's own work projects.
const SAFE = `## This is not a safety course
The lab shows the physics behind the rules, not the rules. Who and what may come near a magnet is decided by the trained staff of your department and by the guidance they follow, such as the [[MHRA guidelines|^https://assets.publishing.service.gov.uk/media/6abcc48b386b60b8c599ea05/MHRA_MRI_Guidance_v5-0-04.pdf]] in Britain or the [[ACR manual|^https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Radiology-Safety/MR-Safety]] in America.\`,`;

export const EDITS = {
  // ---------- the framework ----------
  'app/01_ui.js': [
    ["h('dl.read')", "h('dl.vals')"], ["g.querySelector('.read,.tgc')", "g.querySelector('.vals,.tgc')"],
    [{ from: "  const store = { get(k, d)", to: '\n\n  // ---------- state ----------' }, "  const KEY = 'radyssey:mri-labs', store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}')[k]; return v === undefined ? d : v; } catch (e) { return d; } }, set(k, v) { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); o[k] = v; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* private window: progress is simply not kept */ } } };"],
  ],
  'app/02_pool.js': [["document.getElementById('core').textContent", "'(' + window.IL_CORE + ')();'"]],
  // a name stays inside its picture, also at the top and the bottom
  'app/05_stage3d.js': [['let y = t.y; for (let n = 0; n < 6; n++)', 'const Y = v => clamp(v, 14, Math.max(14, this.h - 14)); let y = Y(t.y); for (let n = 0; n < 6; n++)'], ['y = o[1] + (t.y >= o[1] ? 21 : -21); }', 'y = o[1] + (t.y >= o[1] || o[1] < 36 ? 21 : -21); } y = Y(y);']],
  'app/11_teardown.js': [], 'app/12_work.js': [["lab ? h('button.btn.sm', { type: 'button', onclick: () => App.go(lab, `asm=${m};open=1;part=${p}`) }, 'Take it apart') : null", "lab ? h('button.btn.sm', { type: 'button', onclick: () => App.go('scanner', `m=${m}&open=1&part=${p}`) }, 'Take it apart') : null"], [{ from: '  /** The lab in which a machine can be taken apart. */', to: '\n\n  App.WorkView' }, '  App.labOf = m => (window.RDY_MODELS && RDY_MODELS.list[m] ? m : null);']],

  // ---------- the labs ----------
  'stations/30_magnet.js': [
    ["hint: 'Click a part to read about it. Drag to turn, scroll to zoom'", "top: matchMedia('(pointer: coarse)').matches ? 60 : 32, hint: matchMedia('(pointer: coarse)').matches ? 'Tap a part to read about it. Drag to turn, pinch to zoom' : 'Click a part to read about it. Drag to turn, scroll to zoom'"],
    ['Thirty thousand times the field of the Earth, always on. Take the scanner apart, walk through its fringe field, and see why nobody brings an oxygen cylinder.', 'Thirty thousand times the field of the Earth, always on. Switch its layers on and off, measure the field around it, and see what it does to a steel cylinder.'],
    ["title: 'The MR scanner'", "title: 'The field'"], ['fringe field 5 gauss line projectile missile safety zones implant pacemaker SAR PNS noise', 'fringe field stray field 5 gauss line 0.5 mT projectile gradient noise energy'],
    [", ['pump', 'Infusion pump', 20, 2.6, -1.4], ['vent', 'MR ventilator', 50, -3.7, 1.75]]", ']'],
    ["w: 'Comfort, and distance: skin that touches a coil, a cable or the wall of the bore can burn.', d: [['Rule', 'at least 1 to 2 cm of padding everywhere']]", "w: 'Foam. It keeps the patient comfortable and away from the wall of the bore.'"],
    [{ from: '## Safety: four different dangers', to: "    physics: R`\n## Why protons" }, `## What the field does to steel
! Press *Let go*. At 2.2 m nothing seems to pull. One step closer the cylinder flies: the force grows with field **times** its change over distance, so there is no gentle warning.

[[The 0.5 mT line|zone=true]] has long been the mark on plans of the room. The current standard for scanners uses 0.9 mT, and the rules of the site decide which one counts. It is still ten times the field of the Earth. Drag the objects in the plan to read the field where they stand.

## What else a scanner does
[[Gradients|grad=x;slew=200]] change the field so fast that they knock loudly and can make nerves fire. Radio waves warm the body, which is why every scanner estimates {{SAR}}. If the wire warms up, the magnet {{quench|quenches}}: watch the helium leave through its pipe.

${SAFE}
`],
    ["['Bring the pacemaker into a field above 0.5 mT'", "['Drag the pacemaker to where the field passes 0.5 mT'"], ["'Show how shielding shrinks the danger zone'", "'Show how far the 0.5 mT surface reaches without shielding'"],
  ],
  'stations/32_contrast.js': [["Enhance the tumour to twice the signal of white matter","Enhance the tumour to one and a half times the signal of white matter"], ['Relaxivity r1 of most agents is 3.5 to 5 per mM per second, and they are given at 0.1 mmol/kg. **The dose belongs to the agent:** gadopiclenol has an r1 of about 12 and needs only 0.05 mmol/kg, gadoxetate for the liver 0.025 mmol/kg. Read the label. At these doses T1 wins. In very high concentration', 'Relaxivity r1 of most agents is 3.5 to 5 per mM per second. An agent with a higher r1, such as gadopiclenol with about 12, does the same with less. How much is given, and to whom, stands on the label of each agent and is not part of this lesson. In tissue T1 wins. In very high concentration']],
  'stations/32_place.js': [['exactly as in [[CT|@recon]]', 'exactly as in CT']],
  'stations/36_diffusion.js': [["z: 1672, x: -44, y: 6, r: 6","z: 1672, x: 44, y: 6, r: 6"], [{ from: '## Your project\nIn **', to: ' the [[correction|view=tracts;seed=af' }, '## Test the claim\nMethods that remove free water promise to bring such fibres back. Here you can test the promise: switch']],
  'stations/37_flow.js': [['const hi = Math.max(.1, D.tofSignal(20, S.v, S.TR', 'const hi = Math.max(.1, D.tofSignal(20, Math.max(40, S.v), S.TR'], ["v.ratio > 1.8]","v.ratio > 1.5]"], ['For your vessel viewer: the MIP', 'In a vessel viewer the MIP'], ["ui.slider('dose', 'Dose', .05, .2, .01, { unit: 'mmol/kg',", "ui.slider('dose', 'Amount of contrast', .05, .2, .01, { fmt: v => fmt(v / .1, 1) + ' × usual',"]],
  'stations/38_mrs.js': [[{ from: '## Your project\nFor **', to: ' these checks belong before any result is shown:' }, '## Checks before a result is shown\nSoftware that reports a spectrum needs these before anything else:'], [' these checks belong before any result is shown:', ''], ['This station is a test bench', 'This lab is a test bench']],
  'stations/39_mrperf.js': [['\nThe T2* passage has its own lab: [[brain perfusion|@perf]].', '']],
  'stations/39_protocol.js': [["if (stale() && draft) return; W = r;","if (stale() && draft) return; W = r; W.ex = stale() ? '' : S.ex;"], ["clean: !!W && W.wrap < .004","clean: !!W && W.ex === S.ex && W.wrap < .004"]],
  'stations/33_sequence.js': [["Scan 256 lines in under a minute with TR 4000 ms","With a turbo spin echo, scan 256 lines in under a minute at TR 4000 ms"]],

  // ---------- words ----------
  'content/30_glossary.js': [
    ['m | 5 gauss line; 0.5 mT line; 9 gauss line; 0.9 mT line | Border of the field that is safe for everybody, also for people with a pacemaker. The standard for scanners moved it from 0.5 mT to 0.9 mT (9 gauss) in 2022. | @mrsafety', 'm | 5 gauss line; 0.5 mT line | Where the stray field of the magnet has fallen to 0.5 mT, ten times the field of the Earth. The usual mark on plans of scanner rooms. The standard of 2022 uses 0.9 mT. | @magnet:zone=true'],
    [' Gas must leave through the quench pipe. If it enters the room: open the door, everybody out. | @magnet', ' The gas leaves through the quench pipe. | @magnet'],
  ],
};
export const SKIP = ['A patient arrests inside the MR scanner', 'An implant labelled "MR conditional"'];
/** Words of the glossary that stay in the atlas. */
export const NOWORD = ['Nephrogenic systemic fibrosis', 'MR conditional', 'MR Controlled Access Area', 'MR Environment', 'MR Responsible Person', 'MR Safety Expert', 'Off-label (implant)', 'B1+rms'];
/** Links to things of the atlas that have another place here. */
export const LINKS = { openmr: 'scanner' };
/** Questions of the first edition of this lesson (2026) that the atlas does not have. The first answer is the right one. */
export const MORE = [
  { st: 'place', q: 'How far apart are the frequencies of water and fat at 1.5 T?', a: ['About 220 Hz', 'About 3.5 Hz', 'About 440 Hz', 'About 64 MHz'], why: '3.5 ppm of 63.9 MHz are 224 Hz. At 3 T it is twice that.', see: '@mrartifacts:a=shift' },
  { st: 'magnet', q: 'What happens in a quench?', a: ['A piece of wire becomes resistive, warms its neighbours, and the energy of the field boils the helium', 'The gradient amplifiers switch off after an overload', 'The vacuum pump lowers the field for a service', 'The radio amplifier stops because of too much SAR'], why: 'The normal zone spreads by its own heat. Several megajoules end up in the helium, which leaves as gas through a pipe.', see: '@magnet:lay=helium,coils' },
  { st: 'spins', q: 'Spoiled gradient echo, TR 10 ms, tissue with a T1 of 1,000 ms. Which flip angle gives the most signal?', a: ['About 8°', 'About 30°', 'About 60°', '90°'], why: 'cos α = exp(−TR/T1) = 0.990, so α is 8°. Larger angles saturate the tissue.', see: '@sequence:kind=gre' },
];
