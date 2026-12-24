// Self-expanding nitinol stent in its pull-back delivery system with a thumbwheel handle, and how it lines a long narrowing of the thigh artery.
// Facts the shapes follow (no maker's drawing was used):
//   delivery through a 6 F sheath over a 0.035 in wire; an outer sheath constrains the stent, a pusher stop behind it holds it while the sheath is pulled back      (FDA IFU P070014 LifeStent, P120002 S.M.A.R.T.)
//   a safety lock is removed just before release, slack is taken out first, the stent cannot be caught again once it is partly out; a balloon afterwards, not wider than the stent   (P070014)
//   stent 1 to 2 mm wider than the artery: 4 to 5 mm artery 6 mm stent, 5 to 6 mm: 7 mm, 6 to 7 mm: 8 mm                                                               (P120002 sizing table)
//   woven stents are the exception: sized 1 : 1, never more than 1 mm over (P120020 Supera); bending segments can break stents (P070014)
//   chronic outward force grows with the oversizing, radial resistive force is higher (hysteresis of nitinol)                                                             (PMC5729260)
// The force values, strut size, shortening, the jump with a slack shaft and the lesion are round teaching values, not measurements of a product.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth, hill } = IR, TAU = 2 * Math.PI;
  const CR = 1.55, LEN = 80, ART = 5, LEAD = -10;
  const DES = { open: 3, closed: 1, covered: 2 };
  const make = (dia, link) => MESH.stent({ rings: 24, crowns: 6, len: LEN, dia, crimp: CR, short: .05, w: .12, t: .14, link });
  const MEMO = {}; const design = (over, kind) => MEMO[over + kind] || (MEMO[over + kind] = make(ART + over, DES[kind]));
  const FULL = make(6, 1);
  const tableShape = { D: () => CR, x: LEAD };
  const CRIMPED = FULL.layout(tableShape).total, END = LEAD - CRIMPED;
  // ---------- the handle: x of its parts, rear end at -345 ----------
  const HF = -205, HB = -345, WX = -238, WY = 7.5, RP = 3.2;
  // ---------- the thigh artery ----------
  const way = Kit.track([[-330, 40, 0], [-200, 40, 0], [-135, 38, 0], [-105, 27, 0], [-82, 9, 0], [-58, 0, 0], [0, -.6, 0], [60, 1.4, 0], [130, -3, 0]], { n: 420 });
  const SX = (() => { const q = new Array(12), T = []; for (let i = 0; i <= 420; i++) { const s = i / 420 * way.len; way.at(s, q); T.push([q[0], s]); } return x => { let i = 1; while (i < 420 && T[i][0] < x) i++; const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); }; })();
  const S0 = SX(-62), S1 = SX(125), LES = SX(30), HALF = 34, DIST = SX(70);
  const env = s => Math.pow(hill(s, LES, HALF + 5, .45), 1) * (1 - .16 * hill(s, LES - 9, 11, 1) - .12 * hill(s, LES + 16, 9, 1));
  const DMIN = 1.8;
  /** Lumen width before treatment, thicker plaque on one side. */
  const free = s => ART - (ART - DMIN) * Math.min(1, env(s));
  /** Forces of the model, newton per millimetre of stent: out = what the stent keeps pushing with when it is x mm narrower than its free width */
  const COF = x => x <= 0 ? 0 : .11 * x / (x + .7);
  const RRF = x => COF(x) + .28 * .5 / (.5 + .35);
  const mmHg = (f, d) => f / (Math.PI * d) * 7500.6;

  const state = (u, s) => {
    const leg = Bench.leg, over = s.over, kind = s.kind, M = design(over, kind), Dn = ART + over, slack = s.shaft === 'slack';
    const dep = u < 2 ? 0 : u < 3 ? .18 * leg(u, 2.15, 2.9) : .18 + .82 * leg(u, 3.05, 4);
    const jump = slack ? 9 * smooth(dep, .04, .17) : 0;
    const bal = u < 5 ? 0 : leg(u, 5.35, 5.75) * (1 - leg(u, 5.8, 6)), dil = u >= 5.72, rec = dil ? 1 : 0;
    // width of the open channel at s once the stent has let go
    const held = st => { const f = free(st), pushed = f + (ART - f) * .5 * (1 + over * .12); return pushed; };
    const after = st => Math.min(Dn, ART + over * .12 - (ART + over * .12 - held(st)) * (dil ? .2 : 1) );
    const balW = bal * ART;
    const lumen = st => Math.min(Dn, Math.max(u >= 2 ? after(st) : free(st), balW ? Math.min(balW, ART + .15) : 0));
    const sys = u < 1 ? SX(-55) + (DIST + 10 - SX(-55)) * leg(u, .15, 1) : DIST + 10;
    const sysNow = u < 4.1 ? sys : DIST + 10 - (DIST + 10 - SX(-70)) * leg(u, 4.15, 4.9);
    const rel = dep * (M.layout({ D: () => Dn }).total);
    const nar = Math.max(0, 1 - Math.min(...[LES - 20, LES - 9, LES, LES + 8, LES + 16].map(st => dep >= 1 || dil ? after(st) : free(st))) / ART);
    const x = Math.max(0, Dn - (ART + over * .1));
    return { u, over, kind, M, Dn, slack, dep, jump, bal, dil, after, lumen, sys: sysNow, rel, nar, cof: COF(x), rrf: RRF(x), lead: DIST + jump };
  };

  MACHINES.selfstent = {
    id: 'selfstent', unit: 1, floor: -30, ao: .012, dot: .4,
    view: { dir: [.06, .3, 1], open: [.2, .5, 1], laid: [.03, 1, .6], cut: [.05, .24, 1], list: ['coverf', 'coverb', 'stab', 'tip', 'sheathm', 'wheel'], list2: ['coverf', 'coverb', 'rack', 'wheel', 'stab', 'stent', 'tip', 'sopen', 'sclosed'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [-150, 0, 0], range: 6 },
    systems: [['stent', 'Stent'], ['sys', 'Delivery catheter'], ['handle', 'Handle'], ['other', 'Wire and balloon'], ['body', 'Thigh']],
    build(K) {
      // ---------- stent and the three designs ----------
      K.part('stent', { sys: 'stent', film: 'gold', t: [.3, .95], to: [0, 15, 0], pin: [-40, .9, 0], look: [.2, .35, 1] }, p => p.put('nitinol', FULL.geo(tableShape, 3)));
      K.part('smarks', { sys: 'stent', t: [.3, .95], to: [0, 15, 0], pin: [LEAD, .9, 0], look: [.2, .35, 1] }, p => { p.put('platinum', FULL.tabs(tableShape, 0, 3, 1.4, .34, .16)); p.put('platinum', FULL.tabs(tableShape, 1, 3, 1.4, .34, .16)); });
      const sample = (id, x, link, y) => K.part(id, { sys: 'stent', aside: true, t: [.25, .9], to: [0, -6, 0], pin: [x - 8, y + 3, 1], look: [.1, .2, 1] }, p => p.in([0, y, 0], null, () => p.put('nitinol', MESH.stent({ rings: 8, crowns: 6, len: 26, dia: 6, crimp: CR, short: .05, w: .24, t: .24, link }).geo({ D: () => 6, x }))));
      sample('sopen', -14, 3, -19); sample('sclosed', -48, 1, -19);
      K.part('cover', { sys: 'stent', aside: true, t: [.25, .9], to: [0, -13, 0], pin: [-92, -16, 2], look: [.1, .2, 1] }, p => p.in([0, -19, 0], null, () => { const S = { D: () => 6, x: -82 }; p.put('eptfe', MESH.sleeve(S, 13, 26, .14, .18, { ns: 24, nt: 40 })); p.put('nitinol', MESH.stent({ rings: 8, crowns: 6, len: 26, dia: 6, crimp: CR, short: .05, w: .24, t: .24, link: 2 }).geo(S)); }));
      K.part('gcover', { sys: 'stent', t: [.25, .9], to: [0, 15, 0], pin: [-50, 1, 2] }, p => p.put('eptfe', MESH.sleeve(tableShape, 0, CRIMPED, .02, .03, { ns: 24, nt: 40 })));
      // ---------- delivery catheter ----------
      K.part('tip', { sys: 'sys', t: [.2, .75], to: [14, 0, 0], pin: [-3, .7, 0], look: [.4, .3, 1] }, p => tube(p, 'pebax#8b8f96', LEAD - .1, 0, .475, x => 1.02 - .5 * smooth(x, LEAD + 1.5, 0), { n: 24, seg: 30 }));
      K.part('inner', { sys: 'sys', t: [.3, .9], to: [0, -9, 0], pin: [-60, -.6, .3], look: [.2, .3, 1] }, p => tube(p, 'pebax#d98a2b', HB - 6, LEAD, .475, .66, { n: 100, seg: 16 }));
      K.part('pusher', { sys: 'sys', t: [.3, .9], to: [0, -9, 0], pin: [END - 3, -.9, .3], look: [.2, .3, 1] }, p => { tube(p, 'pebax#d98a2b', END - 9, END - 3, .66, .86, { n: 4, seg: 28 }); tube(p, 'platinum', END - 3, END - .2, .66, .86, { n: 3, seg: 28 }); });
      K.part('sheath', { sys: 'sys', t: [.2, .8], to: [0, 7, 0], pin: [-130, 1, 0], look: [.2, .3, 1] }, p => tube(p, 'nylon#b9c9da', HF - 45, LEAD + .6, .9, 1.04, { n: 110, seg: 26 }));
      K.part('sheathm', { sys: 'sys', t: [.2, .8], to: [0, 7, 0], pin: [LEAD - .5, 1.1, 0], look: [.3, .3, 1] }, p => tube(p, 'platinum', LEAD - 1.4, LEAD + .4, 1.045, 1.11, { n: 3, seg: 32 }));
      K.part('stab', { sys: 'sys', t: [.1, .7], to: [0, 13, 0], pin: [HF + 30, 1.6, 0], look: [.2, .3, 1] }, p => { tube(p, 'pebax#2e6da4', HF - 2, HF + 48, 1.12, 1.4, { n: 40, seg: 30 }); tube(p, 'rubber#1f4d7e', HF - 2, HF + 12, 1.4, x => 3.4 - 1.9 * smooth(x, HF, HF + 12) + (Math.sin((x - HF) * 2.6) > 0 ? .2 : 0), { n: 50, seg: 30 }); });
      // ---------- handle ----------
      const HL = HF - HB, HC = (HF + HB) / 2, shellOut = () => K.P2.rrect(HL, 30, 11);
      const shell = (p, mat) => p.dish(mat, shellOut(), { d: 9.5, t: 1.5, r: 4 }, null);
      K.part('coverb', { sys: 'handle', t: [.05, .55], to: [0, 0, -18], pin: [HC - 40, -11, -6], look: [.2, .3, 1] }, p => { p.in([HC, 0, 0], [0, 180, 0], () => shell(p, 'cover#c9d4de')); for (const x of [HB + 24, HB + 70, HF - 14]) p.cyl('plastic#aab7c2', 2.2, 7.6, [x, -11, -4], { ax: 'z', b: .4 }); });
      K.part('coverf', { sys: 'handle', t: [.05, .55], to: [0, 0, 30], pin: [HC + 30, -10, 9], look: [.2, .3, 1] }, p => { p.in([HC, 0, 0], null, () => shell(p, 'cover#e9eef2')); p.decal(L.plate('Radyssey Self 6', ['6 × 80 mm   0.035 in   6 F', 'turn to release'], { w: 520, bg: '#24425f', c: '#ffffff' }), 46, [HB + 45, -4, 9.75]); p.decal(L.text('▶  RELEASE  ▶', { px: 40, c: '#24425f' }), 24, [WX, -10.5, 9.75]); for (const x of [HB + 24, HB + 70, HF - 14]) p.hex(3, [[x, -11, 9.6]], { ax: 'z' }); });
      K.part('wheel', { sys: 'handle', t: [.25, .8], to: [0, 20, 0], pin: [WX, WY + 11, 1], look: [.1, .4, 1] }, p => { p.in([WX, WY, 0], null, () => { p.cyl('plastic#3f8fd0', 11, 5, null, { ax: 'z', b: .7 }); p.around(34, 11.1, q => q.box('plastic#2d6fa8', [1.1, 1.2, 5.4], null, { r: .25 }), { ax: 'z' }); p.cyl('steel', 1.4, 13, null, { ax: 'z', b: .3 }); p.cyl('plastic#e9edf0', RP - .35, 3.4, [0, 0, -4.4], { ax: 'z', b: .3 }); p.in([0, 0, -4.4], null, () => p.around(14, RP - .1, q => q.box('plastic#e9edf0', [.8, .7, 3.2], null, { r: .15 }), { ax: 'z' })); p.decal(L.text('➤', { px: 60, c: '#ffffff' }), 5, [0, 5.6, 2.75]); }); });
      K.part('rack', { sys: 'handle', t: [.3, .9], to: [0, -20, 0], pin: [WX + 8, WY - RP - 2, -4], look: [.2, .3, 1] }, p => {
        const y = WY - RP - 1.55; p.box('plastic#dfe5ea', [100, 2, 3], [WX - 4, y - .2, -4.4], { r: .4 }); for (let x = WX - 52; x <= WX + 44; x += TAU * RP / 14) p.box('plastic#dfe5ea', [.75, .9, 3], [x, y + 1.15, -4.4], { r: .15 });
        p.box('plastic#e8a13a', [9, 6, 6], [HF - 45, y - 1.5, -2.2], { r: 1.2 }); p.cyl('plastic#e8a13a', 2.3, 10, [HF - 45, 0, 0], { ax: 'x', b: .6 }); p.box('plastic#e8a13a', [6, 3.6, 3], [HF - 45, 2.4, -2.4], { r: .8 });
      });
      K.part('lock', { sys: 'handle', t: [0, .5], to: [0, 30, 8], pin: [WX + 14, WY + 9, 2], look: [.2, .3, 1] }, p => { p.box('plastic#c23b34', [3.4, 15, 3], [WX + 13.6, WY + 5, 0], { r: .8 }); p.box('plastic#c23b34', [8, 3, 3], [WX + 11.4, WY + 1.2, 0], { r: .8 }); p.torus('plastic#c23b34', 4.2, 1.1, [WX + 13.6, WY + 16.6, 0], { ax: 'z' }); });
      K.part('hub', { sys: 'handle', t: [.1, .6], to: [-20, 0, 0], pin: [HB - 8, 3, 1], look: [-.3, .3, 1] }, p => { IR.luerF(p, [HB, 0, 0], [0, 180, 0], { mat: 'plastic#f2f5f7' }); p.decal(L.text('WIRE', { px: 40, c: '#24425f' }), 5.4, [HB - 3.6, 0, 1.4]); });
      // ---------- wire, access sheath, afterdilation balloon ----------
      K.part('wire', { sys: 'other', t: [.05, .6], to: [0, 25, 0], pin: [12, .4, 0], look: [.3, .3, 1] }, p => p.in([34, 0, 0], null, () => IR.wire(p, 440, .889, { floppy: 32, n: 130 })));

      // ---------- only while it is used ----------
      const access = IR.line(0, 0);
      K.part('intro', { sys: 'other', cut: false, pin: [-118, 36, 2] }, p => { tube(p, 'pebax#5d6b78', -68, 0, 1.12, 1.38, { n: 60, seg: 28 }); tube(p, 'plastic#d9e2e8', -82, -68, 1.12, 3.8, { n: 4, seg: 30 }); p.cyl('plastic#3f9b6a', 1.8, 8, [-75, 5.6, 0], { b: .4 }); });
      K.part('post', { sys: 'other', cut: false, pin: [20, 3, 0] }, p => { tube(p, 'nylon#dff0fa', -76, -6, .7, .76, { n: 60, seg: 36 }); tube(p, 'contrast', -74, -8, .5, .68, { n: 40, seg: 30 }); tube(p, 'pebax#2c5f98', -400, -6, .46, .5, { n: 120, seg: 12 }); tube(p, 'platinum', -75, -73.6, .5, .7, { n: 3, seg: 24 }); tube(p, 'platinum', -8.4, -7, .5, .7, { n: 3, seg: 24 }); });
      const sleeve = (m, a, b, o) => MESH.sleeve({ D: () => ART, x: S1, place: MESH.along(way, 0) }, 0, S1 - S0, a, b, Object.assign({ ns: 64, nt: 28 }, o));
      K.part('artery', { sys: 'body', pin: [95, 1, 0] }, p => { p.put('intima', sleeve('intima', 0, .14)); p.put('artery', sleeve('artery', .14, .62)); p.put('fascia#d9bfa6', sleeve('fascia', .76, .4)); });
      K.part('plaque', { sys: 'body', pin: [24, -2.4, 0] }, p => p.put('plaque', sleeve('plaque', -1, .9)));
      K.part('dye', { sys: 'body', cut: false, tag: false }, p => p.put('contrast', sleeve('contrast', -2.3, .9)));
      K.part('thigh', { sys: 'body', pin: [-70, 24, 0], film: false }, p => { p.box('fat', [66, 15, 24], [-103, 14.5, -12.5], { r: 2 }); p.box('skin', [66, 3, 24], [-103, 23.5, -12.5], { r: 1.2 }); p.box('muscle', [190, 13, 16], [30, -13, -10], { r: 3 }); });
      K.flow({ id: 'blood', name: 'Blood', color: '#ff5a4d', until: .1, r: .36, speed: 40, parts: [], paths: [[0, 0], [.7, .4], [-.7, -.3], [.2, -.7]].map(([y, z]) => ({ path: Array.from({ length: 40 }, (_, i) => { const st = S0 + i / 39 * (S1 - S0), q = way.at(st, new Array(12)), k = .6; return [q[0] + q[3] * y * k, q[1] + q[4] * y * k, q[2] + z * k]; }) })) });
    },
    monitor: { kind: 'xray', at: [-20, 0, 0], size: 90, plain: true, iodine: .5, text: 'the stent inside its sheath, on the table' },
    use: {
      legs: 7, cut: 'half', floor: null, only: ['gcover', 'intro', 'post', 'artery', 'plaque', 'dye', 'thigh'], without: ['coverf', 'sopen', 'sclosed', 'cover'], secs: [3.4, 2.4, 3.2, 4.5, 3, 4, 2.4],
      set: [{ k: 'over', t: 'Stent wider than the artery by', v: 1, list: [[0, '0 mm'], [1, '1 mm'], [2, '2 mm']] }, { k: 'kind', t: 'Cells', v: 'open', list: [['open', 'Open'], ['closed', 'Closed'], ['covered', 'Covered']] }, { k: 'shaft', t: 'Shaft during release', v: 'straight', list: [['straight', 'Straight and still'], ['slack', 'With slack']] }],
      view: { box: [[34, 0, 0], [110, 30, 16]], dir: [.03, .06, 1] },
      look: [{ box: [[30, -7, 0], [130, 34, 16]], dir: [.03, .08, 1] }, { box: [[-122, 14, 0], [380, 110, 30]], dir: [.02, .06, 1] }, { box: [[58, -5, 0], [44, 18, 12]], dir: [-.12, .22, 1] }, { box: [[34, -6, 0], [100, 26, 14]], dir: [-.05, .14, 1] }, { box: [[-200, 30, 0], [260, 90, 30]], dir: [.06, .12, 1] }, { box: [[30, -7, 0], [110, 26, 14]], dir: [.02, .08, 1] }, { box: [[30, -7, 0], [100, 24, 14]], dir: [.05, .16, 1] }, { box: [[30, -7, 0], [150, 34, 16]], dir: [.02, .08, 1] }],
      flow: u => u < .9 || u > 6.5 ? 'blood' : '',
      at(B, u, s) {
        const q = state(u, s), M = q.M, Dn = q.Dn, leg = Bench.leg;
        // where the stent is: in the sheath it travels with the catheter, once the release begins it belongs to the artery
        const lead = u < 2 ? q.sys - 10 : q.lead;
        const total0 = M.layout({ D: () => Dn }).total;
        const released = st => q.dep >= 1 ? 1 : st >= q.rel ? 0 : smooth((q.rel - st) / 7, 0, 1);
        const dia = st => { if (!q.dep) return CR; const sEnd = q.lead - st, target = Math.min(Dn, (q.dil || q.bal ? q.lumen(sEnd) : q.after(sEnd)) + .16), open = q.dep >= 1 ? 1 : st >= q.rel ? 0 : smooth((q.rel - st) / 7, 0, 1); const flower = q.dep < .3 ? (Dn - target) * .7 * hill(st, 0, 5) : 0; return CR + (target + flower - CR) * open; };
        const shape = { D: dia, x: lead, place: MESH.along(way, 0) };
        const key = [s.over, s.kind, lead.toFixed(1), q.rel.toFixed(2), q.dil, q.bal.toFixed(3)].join();
        if (B.sk_ !== key || B.by.get('stent').key_ !== 'u') {
          B.sk_ = key; MESH.write(B, 'stent', { nitinol: [M.geo(shape, 3)] }); B.by.get('stent').key_ = 'u';
          MESH.write(B, 'smarks', { platinum: [M.tabs(shape, 0, 3, 1.4, .34, .16), M.tabs(shape, 1, 3, 1.4, .34, .16)] });
          if (s.kind === 'covered') MESH.write(B, 'gcover', { eptfe: [MESH.sleeve(shape, 0, M.layout(shape).total, .14, .18, { ns: 24, nt: 40 })] });
        }
        B.away('gcover', s.kind !== 'covered');
        // lumen: the plaque is what lies between the lumen and the wall
        const touched = st => { const p = q.lead - st; return p >= -2 && p <= total0 + 2 && q.dep > 0 ? released(p) : 0; };
        const lum = st => { const f = free(st), t = touched(st), v = Math.max(f + (q.after(st) - f) * t, q.bal ? Math.min(q.bal * ART, ART + .1) : 0); return Math.min(Dn, q.dil && u >= 5.75 ? q.after(st) : v); };
        const stretch = st => { const t = touched(st); return t * Math.max(0, (q.over * .12) + .25 * Math.min(1, env(st))) + (q.bal ? .25 * q.bal * Math.min(1, env(st)) : 0); };
        const akey = [q.dep.toFixed(3), q.over, q.bal.toFixed(3), q.dil, q.jump.toFixed(1)].join();
        if (B.ak_ !== akey || B.by.get('plaque').key_ !== 'u') {
          B.ak_ = akey; B.by.get('plaque').key_ = 'u';
          const wide = st => ART + stretch(st), sl = (a, b, o) => MESH.sleeve({ D: wide, x: S1, place: MESH.along(way, 0) }, 0, S1 - S0, a, b, Object.assign({ ns: 64, nt: 28 }, o));
          // here D is given from the far end: turn it round
          const W = v => wide(S1 - v), S_ = { D: W, x: S1, place: MESH.along(way, 0) }, one = (a, b) => MESH.sleeve(S_, 0, S1 - S0, a, b, { ns: 64, nt: 28 });
          MESH.write(B, 'artery', { intima: [one(0, .14)], artery: [one(.14, .62)], fascia: [one(.76, .4)] });
          const inner = (v, th) => { const st = S1 - v; return Math.min(wide(st) - .06, lum(st) * (1 + .12 * Math.min(1, env(st)) * Math.cos(th - 1.3) * (ART - lum(st)) / (ART - DMIN))); };
          MESH.write(B, 'plaque', { plaque: [MESH.sleeve({ D: inner, x: S1, place: MESH.along(way, 0) }, 0, S1 - S0, 0, (v, th) => Math.max(.03, (W(v) - inner(v, th)) / 2), { ns: 64, nt: 28 })] });
          B.lum_ = inner;
        }
        const dsa = u < .5 || u > 6.45; B.away('dye', !dsa);
        if (dsa && (B.dk_ !== akey || B.by.get('dye').key_ !== akey)) { B.dk_ = akey; MESH.write(B, 'dye', { contrast: [MESH.sleeve({ D: () => .05, x: S1, place: MESH.along(way, 0) }, 0, S1 - S0, 0, (v, th) => Math.max(.1, B.lum_(v, th) / 2 - .06), { ns: 64, nt: 28 })] }); B.by.get('dye').key_ = akey; }
        // the delivery system
        const gone = u > 4.92; B.away(['tip', 'inner', 'pusher', 'sheath', 'sheathm', 'stab', 'coverb', 'wheel', 'rack', 'lock', 'hub'], gone); B.away('stent', u > 4.95 ? false : false);
        const travel = q.dep * (CRIMPED + 4), sys = q.sys, k = sys.toFixed(1);
        // slack: the shaft outside the body bows, and springs straight when the first cells hold
        const slack = q.slack && u >= 1 && u < 4.1 ? 1 - smooth(q.dep, .04, .17) : 0;
        const bow = x => slack * 17 * hill(sys + x, way.len - (way.len - SX(-165)), 50);
        const tk = k + '|' + slack.toFixed(3);
        B.thread(['tip', 'inner', 'pusher'], way, sys, { key: tk, pre: (x, y, z, o) => { o[0] = x; o[1] = y + bow(x); o[2] = z; } });
        B.thread(['sheath', 'sheathm'], way, sys, { key: tk + travel.toFixed(2), pre: (x, y, z, o) => { o[0] = x - travel; o[1] = y + bow(x - travel); o[2] = z; } });
        B.thread('stab', way, sys, { key: tk, pre: (x, y, z, o) => { o[0] = x; o[1] = y + bow(x); o[2] = z; } });
        B.thread(['coverb', 'coverf', 'hub'], way, sys, { key: k, rigid: HF });
        B.thread('rack', way, sys, { key: k + travel.toFixed(2), rigid: HF, pre: (x, y, z, o) => { o[0] = x - travel; o[1] = y; o[2] = z; } });
        const a = -travel / RP, c = Math.cos(a), sn = Math.sin(a);
        B.thread('wheel', way, sys, { key: k + a.toFixed(3), rigid: HF, pre: (x, y, z, o) => { const dx = x - WX, dy = y - WY; o[0] = WX + dx * c - dy * sn; o[1] = WY + dx * sn + dy * c; o[2] = z; } });
        const unlock = leg(u, 1.45, 1.9);
        B.thread('lock', way, sys, { key: k + unlock.toFixed(3), rigid: HF, pre: (x, y, z, o) => { o[0] = x + 8 * unlock; o[1] = y + 30 * unlock; o[2] = z; } }); if (u > 1.97) B.away('lock', true);
        const wire = SX(-40) + (S1 - 8 - SX(-40)) * leg(u, 0, .6);
        B.thread('wire', way, wire - 34, { key: wire.toFixed(1) });
        // the balloon afterwards
        const on = u > 4.9 && u < 6.25; B.away('post', !on);
        if (on) { const bt = SX(-55) + (DIST - SX(-55)) * leg(u, 4.95, 5.3) - (u > 6 ? (DIST - SX(-55)) * leg(u, 6, 6.25) : 0), w = 1.3 + 3.7 * q.bal, bk = bt.toFixed(1) + '|' + w.toFixed(2); B.thread('post', way, bt + 4, { key: bk, pre: (x, y, z, o) => { const r = Math.hypot(y, z) || 1e-6, e = smooth(x, -76, -70) * (1 - smooth(x, -12, -6)), big = x > -76 && x < -6 && r > .52, k = big ? (r + (w / 2 - .75) * e * (r - .5) / .26 * (r > .69 ? 1 : .9)) / r : 1; o[0] = x; o[1] = y * k; o[2] = z * k; } }); }
        B.thread('intro', way, SX(-62), { key: 'fixed' });
      },
      read(u, s) {
        const q = state(u, s), M = q.M, len = M.layout({ D: st => q.dep >= 1 ? Math.min(q.Dn, q.after(q.lead - st)) : CR }).total;
        const out = [['Released', q.dep <= 0 ? 'nothing yet' : q.dep >= 1 ? 'all' : `${Math.round(q.dep * 100)} %`], ['Stent', `${q.Dn} mm in a ${ART} mm artery`, q.over === 0 ? 'warn' : 'good'], ['Outward force', q.over === 0 ? 'none: not held' : `${q.cof.toFixed(2)} N per mm`, q.over === 0 ? 'warn' : ''], ['Pressure on the wall', `${Math.round(mmHg(q.cof, ART))} mm Hg`], ['Resists squeezing with', `${q.rrf.toFixed(2)} N per mm`], ['Narrowing', `${Math.round(q.nar * 100)} %`, q.u > 6 ? q.nar < .3 ? 'good' : 'warn' : '']];
        if (q.slack && q.dep > .12) out[0] = ['Stent landed', `${q.jump.toFixed(0)} mm too far`, 'warn'];
        return out;
      },
      rest: { kind: 'xray', name: 'Fluoroscopy', at: [-20, 0, 0], size: 90, plain: true, iodine: .5, text: 'the stent inside its sheath, on the table' },
      watch: u => u < .5 || u > 6.45 ? { kind: 'dsa', name: 'DSA', at: [30, 0, 0], size: 150, iodine: .9, gain: 1.15, text: 'contrast in the superficial femoral artery' } : { kind: 'xray', name: 'Fluoroscopy', at: [u > 1.9 && u < 3 ? 58 : 30, 0, 0], size: u > 1.9 && u < 3 ? 55 : 105, plain: false, iodine: .5, text: 'markers and stent mesh' },
    },
  };
})();
