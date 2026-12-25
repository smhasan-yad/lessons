// Implanted venous port with its 8 F catheter, the Huber needle, and a drug given through it.
// Facts the shapes and numbers follow (no maker's drawing was used):
//   port body about 26 mm long and 12 mm high, septum about 13 mm, reservoir about 0.6 mL, catheter 8 F (2.7 mm) outside, 1.6 mm inside      maker's data for an intermediate port, "about"
//   power injection rated to 5 mL/s and 300 psi, only with a rated needle      BD PowerPort sheet 71768      rated needles: 19 and 20 G 5 mL/s, 22 G 2 mL/s (ICU Medical FAQ)
//   saline through the needle set by gravity: 19 G about 38, 20 G about 20, 22 G about 8 mL/min      B. Braun Surecan Safety II FAQ
//   needle straight (90 degrees) until it touches the floor of the reservoir (ICU Medical FAQ)      flush 10 mL saline push-pause, lock, clamp while injecting the last part (NHS Lanarkshire)
//   pocket about 1 cm under the skin, 8 to 12 cm from the neck puncture (PMC3036283)
//   needle inside widths, about: 19 G 0.69, 20 G 0.60, 22 G 0.41 mm      contrast 300 mgI/mL at 37 degrees: 4.7 mPa s, 1.33 g/mL
// Seen from: +y is the front of the chest, +x towards the head, +z towards the patient's left (the middle of the chest).
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth, hill } = IR;
  const A = [.05, .6], B = [.18, .75], C = [.32, .88], V3 = (x, y, z) => [x, y, z];
  const RO = 1.35, RI = .8, FLOOR = 2.6, ID = { 19: .69, 20: .6, 22: .41 }, TAB = [-14, 1, -27], TAB2 = [-14, 1, -44], CATH0 = 16, CATH1 = 118, CVP = 1100, LIMIT = 300 * 6894.76;
  const gauges = { drip: 0, power2: 2, power5: 5 };

  // ---------- the ways of the catheter through the chest ----------
  const START = [[0, 3.9, 0], [16, 3.9, 0], [32, 6, 7], [58, 9, 20], [82, 10, 31], [99, 4, 40], [106, -9, 43]], DOWN = [[98, -23, 45], [82, -33, 48], [64, -49, 55], [46, -62, 59], [20, -70, 60], [-8, -76, 60]];
  const WAYS = {
    good: [...START, ...DOWN], high: [...START, ...DOWN.slice(0, 4)], neck: [...START, [100, -21, 46], [97, -22, 49], [103, -17, 47], [118, -12, 41], [142, -12, 37]],
    kink: [...START.slice(0, 6), [107, -8, 43], [103, -9, 43], [102.5, -3, 42], [104, -15, 45], ...DOWN],
  };
  const TRACK = {}, track = k => TRACK[k] || (TRACK[k] = Kit.track(WAYS[k], { n: 260 }));

  /** Everything that follows from the moment u and the choices s. */
  const state = (u, s) => {
    const leg = Bench.leg, good = s.aim === 'straight', down = leg(u, 1.3, 2), out = leg(u, 5.62, 6), lift = 30 * (1 - down) + 30 * out;
    const tipAt = good ? [0, FLOOR, 0] : s.aim === 'slant' ? [5.6, 8.4, 0] : [-11.6, 6.6, 0], tilt = s.aim === 'slant' ? -30 : 0, open = s.tip !== 'kink' && s.aim === 'straight';
    const pull = leg(u, 2.25, 2.9), flush = LN.clamp((u - 3.1) / 1.3, 0, 1), pp = flush >= 1 ? 1 : (Math.floor(flush * 6) + smooth(flush * 6 % 1, 0, .55)) / 6, give = leg(u, 4.5, 5.1), lock = leg(u, 5.25, 5.55);
    const swell = good ? 0 : (s.aim === 'beside' ? 1 : .25) * (.45 * pp + .55 * give);
    // the syringe: how many mL are in it, and what
    const ml = u < 2.25 ? 0 : u < 3.04 ? (open ? 3 : .35) * pull : u < 4.45 ? 10 * (1 - (good ? pp : s.aim === 'beside' ? .6 * pp : 0)) : 5 * (1 - (good || s.aim === 'beside' ? lock : 0));
    const what = u < 3.04 ? (open ? 'blood' : 'air') : u < 4.45 ? 'saline' : 'heparin';
    // in the reservoir
    const inPool = !good || u < 2.3 ? 'saline' : u < 3.1 ? (open ? 'blood' : 'saline') : u < 4.5 ? 'saline' : u < 5.25 ? (s.give === 'drip' ? 'saline' : 'contrast') : 'heparin';
    // pressures and flow
    const flushing = u > 3.1 && u < 4.42, giving = u > 4.5 && u < 5.18, locking = u > 5.25 && u < 5.55, pow = gauges[s.give] > 0;
    const fluid = giving && pow ? [4.7, 1330] : [1, 1005], d = ID[s.gauge];
    const cath = Q => LN.drop(Q, 1.6, 220, fluid[0], fluid[1]) + (s.tip === 'kink' ? LN.drop(Q, .45, 4, fluid[0], fluid[1], 1.5) : 0);
    const loss = Q => LN.drop(Q, d, 25, fluid[0], fluid[1], 1.5) + LN.drop(Q, .95, 200, fluid[0], fluid[1], 1.5) + (s.aim === 'beside' ? Q * 4e4 : cath(Q) + CVP);
    let Q = 0, P = 0, Pres = CVP, limited = false;
    if (flushing || giving || locking) {
      if (giving && s.give === 'drip') { P = 10000; Q = s.aim === 'slant' ? 0 : LN.flowAt(P, loss); }
      else { const want = giving ? gauges[s.give] : locking ? .5 : 1.5, lim = giving ? LIMIT : 700000; if (s.aim === 'slant') { Q = 0; P = lim; limited = true; } else if (loss(want) > lim) { Q = LN.flowAt(lim, loss); P = lim; limited = true; } else { Q = want; P = loss(Q); } }
      Pres = s.aim === 'straight' ? cath(Q) + CVP : CVP;
    }
    const needleIn = u > 1.75 && out < .5;
    return { u, good, open, lift, tipAt, tilt, pull, flush: pp, give, lock, swell, ml, what, inPool, Q, P, Pres, limited, needleIn, flushing, giving, locking, syr: u < 4.46 || u > 5.2, clamp: leg(u, 5.45, 5.6) };
  };
  /** Where a point of the needle set (built at TAB, tip there) goes. */
  const carry = (q, from) => { const c = Math.cos(q.tilt * D), s = Math.sin(q.tilt * D), t = q.tipAt; return (x, y, z, o) => { const a = x - from[0], b = y - from[1]; o[0] = t[0] + a * c - b * s - s * q.lift; o[1] = t[1] + a * s + b * c + c * q.lift; o[2] = t[2] + z - from[2]; }; };

  // ---------- needle set, built with the tip at the origin, pointing down, the line leaving towards the feet (-x) ----------
  const HW = [[-9, 16.4, 0], [-4, 16.4, 0], [-1.2, 15.6, 0], [0, 13.2, 0], [0, 8, 0], [0, 3.4, 0], [-.22, 1.9, 0], [-.75, .55, 0]], PW = [[-9, 16.4, 0], [-4, 16.4, 0], [-1.2, 15.6, 0], [0, 13.2, 0], [0, 7, 0], [0, -.6, 0]];
  const HUBY = 16.4, EXT = [[-12, HUBY, 0], [-20, 16.8, 0], [-27, 20, -2], [-33, 25, -4], [-40, 27.5, -4], [-45, 28, -4]], SYR = [-55, 28, -4];
  const catheterPts = () => ({ n: 150, seg: 26 });

  MACHINES.port = {
    id: 'port', unit: 1, floor: -9, ao: .016, dot: .5,
    view: { dir: [.25, .55, 1], open: [.35, .55, 1], laid: [.03, 1, .6], cut: [.12, .3, 1], list: ['body', 'septum', 'huber', 'plain', 'wings', 'big1', 'big2'], list2: ['body', 'septum', 'collar', 'base', 'huber', 'big1', 'big2', 'ext'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [0, 0, 0], range: 14 },
    systems: [['port', 'Port'], ['cath', 'Catheter'], ['needle', 'Huber needle'], ['cmp', 'Needle tips compared'], ['hand', 'Hands and syringe'], ['wall', 'Chest wall'], ['chest', 'Inside the chest']],
    frames: {},
    build(K) {
      // ---------- the port ----------
      const PC = { sys: 'port', cut: true };
      K.part('base', { ...PC, t: A, to: [0, -9, 0], pin: [-9, .4, 6], look: [.3, -.5, 1] }, p => p.lathe('silicone#d9dee2', [[0, 0], [11.6, 0], [12.4, .5], [12.4, .8], [0, .8]], null, { seg: 64 }));
      K.part('mark', { sys: 'port', t: A, to: [-3, -9, 24], pin: [2.6, .5, 1], look: [.1, -1, .3] }, p => { const s = (w, d, x, z) => p.box('tungsten', [w, .45, d], [x, .42, z], { r: .1 });
        // the letters C and T, seen from the front of the chest with the head to the right
        s(6, 1.1, -1, -4.4); s(1.1, 4, 1.45, -2.4); s(1.1, 4, -3.45, -2.4); s(1.1, 6, 1.4, 3.6); s(6, 1.1, -1, 3.6); });
      K.part('body', { ...PC, t: C, to: [0, 0, 0], pin: [-11, 4, 5], look: [.1, .4, 1] }, p => {
        const ti = 'titanium';
        p.lathe(ti, [[0, .8], [12.1, .8], [13, 1.8], [12.6, 3.2], [6, 3.2], [6, 2.6], [0, 2.6]], null, { seg: 72 });
        // the middle layer is left open towards the outlet: that is the channel
        p.lathe(ti, [[6, 3.2], [12.6, 3.2], [12.2, 4.6], [6, 4.6]], null, { seg: 72, from: 6, arc: 348 });
        p.lathe(ti, [[6, 4.6], [12.2, 4.6], [11.6, 6.6], [9.9, 8], [7.1, 8], [7.1, 7.4], [6, 7.4]], null, { seg: 72 });
      });
      K.part('holes', { ...PC, t: C, to: [0, 0, 0], pin: [0, 1.6, -14.4], look: [.2, .8, -.6] }, p => { for (const a of [90, 180, 270]) p.torus('titanium', 1.45, .55, [Math.cos(a * D) * 14, 1.35, Math.sin(a * D) * 14], { ax: 'y' }); });
      K.part('septum', { ...PC, t: B, to: [0, 15, 0], pin: [-3, 12, 3], look: [.1, .8, 1] }, p => p.lathe('silicone#3f6fa8', [[0, 7.4], [6.2, 7.4], [7.05, 7.9], [7.05, 10.4], [6.35, 10.75], [6.35, 11.5], [5, 12.05], [3, 12.35], [0, 12.45]], null, { seg: 64 }));
      K.part('collar', { ...PC, t: B, to: [0, 25, 0], pin: [-8.6, 11.3, 0], look: [.1, .9, 1] }, p => { p.lathe('titanium#c8c4bd', [[7.15, 8.05], [9.85, 8.05], [9.7, 9.6], [9.1, 11], [8.2, 11.6], [6.45, 11.55], [6.45, 10.9], [7.15, 10.55], [7.15, 8.05]], null, { seg: 72 }); for (let i = 0; i < 3; i++) p.ball('titanium#c8c4bd', .75, [Math.cos((i * 120 + 60) * D) * 8, 11.55, Math.sin((i * 120 + 60) * D) * 8], { n: 10 }); });
      K.part('pool', { ...PC, t: C, to: [0, 7, 0], pin: [-2, 6, 3], look: [.1, .5, 1] }, p => p.lathe('contrast#cfe6f5', [[0, 2.65], [5.95, 2.65], [5.95, 7.35], [0, 7.35]], null, { seg: 48 }));
      K.part('outlet', { ...PC, t: C, to: [7, 0, 0], pin: [16.5, 4.8, 0], look: [.2, .4, 1] }, p => { tube(p, 'titanium#c8c4bd', 12.5, 21.5, .6, .8, { n: 6, seg: 24 }); tube(p, 'titanium#c8c4bd', 11.6, 13.2, .8, 1.9, { n: 4, seg: 24 }); for (const x of [17.2, 19]) tube(p, 'titanium#c8c4bd', x, x + 1, .8, t => .8 + .28 * (x + 1 - t), { n: 5, seg: 24 }); }, );
      // ---------- the catheter ----------
      K.part('lock', { sys: 'cath', t: B, to: [20, 10, 0], pin: [19, 6.6, 0], look: [.3, .5, 1] }, p => { tube(p, 'plastic#e8ecef', 13.4, 22, x => 1.55 + .0 * x, x => 2.75 - .5 * smooth(x, 18, 22), { n: 16, seg: 32 }); for (let i = 0; i < 4; i++) tube(p, 'plastic#e8ecef', 14.2 + i, 14.8 + i, 2.6, 2.95, { n: 2, seg: 32 }); tube(p, 'titanium', 14, 15, 1.4, 1.55, { n: 2, seg: 24 }); });
      K.part('catheter', { sys: 'cath', t: C, to: [30, 0, 0], pin: [58, 5.3, 0], look: [.2, .5, 1], film: 'titanium' }, p => p.in([0, 3.9, 0], null, () => { tube(p, 'silicone#e9e2d2', CATH0, CATH1, RI, RO, { n: 150, seg: 26 }); for (let i = 0; i < 9; i++) tube(p, 'black', 24 + i * 10, 24.6 + i * 10, RO - .02, RO + .03, { n: 2, seg: 26 }); }));
      K.part('cfill', { sys: 'cath', cut: false, tag: false, twin: 'pool' }, p => p.in([0, 3.9, 0], null, () => rod(p, 'contrast#d6e8f4', CATH0, CATH1 - .5, RI - .04, { n: 150, seg: 14 })));
      // ---------- the needle set ----------
      const set = (id, o, fn, at = TAB) => K.part(id, o, p => p.in(at, null, () => fn(p)));
      set('huber', { sys: 'needle', cut: true, t: A, to: [0, 20, -4], pin: [TAB[0], TAB[1] + 8, TAB[2] + .5], look: [-.1, .2, 1] }, p => p.put('steel#d5dbe0', LN.ground(Kit.track(HW, { n: 120 }), .3, .5, [-.55, 0, 0], [-1, -.12, 0].map(v => v / 1.0072), { n: 90, seg: 20 })));
      set('wings', { sys: 'needle', t: B, to: [0, 29, -4], pin: [TAB[0] - 3, TAB[1] + 17, TAB[2] + 8], look: [.2, .8, 1] }, p => {
        p.box('plastic#e8b92f', [7.6, 3.8, 4.2], [-3.4, 16.9, 0], { r: 1.6 }); for (const s of [-1, 1]) { p.ext('plastic#e8b92f', Kit.P2.rrect(6.4, 8.5, 2.8), .9, [-3.4, 15.55, s * 5.6], { ax: 'y', b: .3 }); for (let i = 0; i < 4; i++) p.box('plastic#c99a17', [4.6, .25, .5], [-3.4, 16.1, s * (4 + i * 1.5)], { r: .1 }); }
        p.cyl('foam#e9eef2', 3.6, 1.2, [-1.4, 14.75, 0], { b: .35 }); p.decal(L.text('20 G', { px: 70, c: '#2b2b2b' }), 5.4, [-3.4, 18.86, 0], { rot: [-90, 0, 0] });
      });
      set('ext', { sys: 'needle', t: B, to: [-14, 20, -4], pin: [TAB[0] - 22, TAB[1] + 19, TAB[2]], look: [.1, .7, 1] }, p => { p.pipe('nylon#e3eef7', EXT, 1.15, { n: 60, seg: 14 }); p.in([0, HUBY, 0], null, () => tube(p, 'plastic#eef2f5', -12, -7, .55, 1.6, { n: 3, seg: 20 })); });
      set('clamp', { sys: 'needle', t: A, to: [-14, 28, -4], pin: [TAB[0] - 27, TAB[1] + 23, TAB[2] - 2], look: [.1, .7, 1] }, p => p.in([-27, 20, -2], [0, -18, 36], () => { const m = 'plastic#3f8fd0'; p.box(m, [5, 1.1, 8], [0, -2.1, 0], { r: .5 }).box(m, [5, 1.1, 8], [0, 2.1, .6], { r: .5 }).box(m, [5, 5.3, 1.1], [0, 0, -4.1], { r: .5 }).box(m, [1.6, 1, 1.6], [0, -1.3, 0], { r: .4 }); }));
      set('luer', { sys: 'needle', t: A, to: [-28, 22, -4], pin: [TAB[0] - 50, TAB[1] + 31, TAB[2] - 4], look: [.2, .5, 1] }, p => IR.luerF(p, [-45, 28, -4], [0, 180, 0], { mat: 'plastic#e8b92f' }));
      set('plain', { sys: 'cmp', cut: true, t: A, to: [0, 20, -14], pin: [TAB2[0], TAB2[1] + 8, TAB2[2] + .5], look: [-.1, .2, 1] }, p => { p.put('steel#d5dbe0', LN.ground(Kit.track(PW, { n: 100 }), .3, .5, [0, 1.3, 0], [.94, -.34, 0].map(v => v / .9994), { n: 80, seg: 20 })); }, TAB2);
      K.part('plainhub', { sys: 'cmp', t: B, to: [0, 29, -14], pin: [TAB2[0] - 6, TAB2[1] + 17, TAB2[2]], look: [.2, .8, 1] }, p => p.in(TAB2, null, () => { p.box('plastic#2e9d8a', [6, 4, 4], [-4, 16.6, 0], { r: 1.4 }); IR.luerF(p, [-7, 16.4, 0], [0, 180, 0], { mat: 'acrylic#bfe9e2', wings: false }); }));
      // ---------- the two tips, eight times as large ----------
      const big = (id, x, huber) => K.part(id, { sys: 'cmp', t: A, to: [0, 6, huber ? 4 : 14], pin: [x, 16, 14], look: [-.3, .2, 1], film: false }, p => p.in([x, -7, 14], null, () => {
        const way = huber ? [[0, 34, 0], [0, 20, 0], [0, 15, 0], [-.7, 11, 0], [-3, 6, 0], [-5.6, 2.6, 0], [-8, 0, 0]] : [[0, 34, 0], [0, 16, 0], [0, -3, 0]];
        p.put('steel#d5dbe0', LN.ground(Kit.track(way, { n: 120 }), 2.4, 4, huber ? [-4.4, 0, 0] : [0, 9, 0], huber ? [-.993, -.118, 0] : [.94, -.341, 0], { n: 90, seg: 40 }));
        if (huber) p.decal(L.text('HUBER TIP × 5', { px: 60, c: '#eaf4ff' }), 17, [0, 38, 0]); else { p.decal(L.text('ORDINARY TIP × 5', { px: 60, c: '#ffd9d2' }), 19, [0, 38, 0]); p.in([1.2, 9.5, 0], [0, 0, 20], () => p.cyl('silicone#3f6fa8', 2.25, 4.6, null, { b: .8 })); }
      }, .62)); 
      big('big1', -42, true); big('big2', -58, false);

      // ---------- only while it is used ----------
      // chest wall over the port: skin, fat, muscle, two ribs, pleura, lung. Heights as functions, so that fat fits round the port
      const X0 = -50, X1 = 52, Z0 = -38, Z1 = 38, rr = (x, z) => Math.hypot(x, z);
      const env = (x, z) => { const r = rr(x, z); if (r < 7.1) return 12.45 - 1.05 * (r / 7.1) ** 4; if (r < 9) return 11.5; if (r < 13.2) return Math.max(.0, 11.4 - (r - 9) * 2.4); if (x > 8 && Math.abs(z - Math.max(0, x - 18) * .45) < 2.2) return 5.3; return 0; };
      const skin = (x, z) => 15.4 + 2.1 * Math.exp(-Math.pow(rr(x, z) / 12.5, 4));
      const HANDS = { cut: true, pin: [30, 16, 0] };
      K.part('skin', { sys: 'wall', film: false, ...HANDS }, p => { p.put('skin', LN.slab(X0, X1, Z0, Z1, skin, (x, z) => skin(x, z) - 2, { cell: 1.6 })); });
      K.part('fat', { sys: 'wall', film: false, cut: true, pin: [30, 7, 0] }, p => p.put('fat', LN.slab(X0, X1, Z0, Z1, (x, z) => skin(x, z) - 2.02, env, { cell: 1.2 })));
      K.part('muscle', { sys: 'wall', film: false, cut: true, pin: [30, -7, 0] }, p => { p.put('fascia', LN.slab(X0, X1, Z0, Z1, () => -.02, () => -.9, { cell: 5 })); p.put('muscle', LN.slab(X0, X1, Z0, Z1, () => -.92, () => -15, { cell: 5 })); });
      const RIBX = [-18, 23];
      K.part('rib', { sys: 'wall', film: false, cut: true, pin: [23, -18, 0] }, p => { for (const x of RIBX) { const r = (t, a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return 1 / Math.hypot(c / 4.3, s / 7); }; p.put('bone', Kit.G.rod([[x, -22.5, Z0], [x, -22.5, 0], [x, -22.5, Z1]], (t, a) => r(t, a), { n: 8, seg: 36, up: [0, 1, 0] })); p.put('spongy', Kit.G.rod([[x, -22.5, Z0 - .05], [x, -22.5, Z1 + .05]], (t, a) => r(t, a) * .62, { n: 4, seg: 24, up: [0, 1, 0] })); } });
      K.part('inter', { sys: 'wall', film: false, cut: true, pin: [2, -22, 0] }, p => { for (const [a, b] of [[X0, -25.3], [-10.7, 15.7], [30.3, X1]]) p.put('muscle#8f3d36', LN.slab(a, b, Z0, Z1, () => -15.05, () => -28, { cell: 8 })); });
      K.part('pleura', { sys: 'wall', cut: true, film: false, pin: [2, -31, 0] }, p => { p.put('fascia#cdd9df', LN.slab(X0, X1, Z0, Z1, () => -30, () => -31.2, { cell: 8 })); p.put('lung', LN.slab(X0, X1, Z0, Z1, () => -31.25, () => -44, { cell: 8 })); });
      K.part('leak', { sys: 'wall', cut: true, tag: false, pin: [-14, 9, 0] }, p => p.put('saline#8fd0ee', Kit.G.ball(1, { n: 24 })));
      // fingers in gloves, holding the port between them
      K.part('finger', { sys: 'hand', cut: false, pin: [20, 30, -6] }, p => { const f = way => { p.put('rubber#9fb9d6', Kit.G.rod(way, t => 6.4 - 1.4 * Math.max(0, t - .6) / .4 - (t > .96 ? Math.pow((t - .96) / .04, 2) * 3.4 : 0), { n: 50, seg: 30 })); }; f([[52, 56, -34], [34, 36, -22], [20, 24.5, -9], [14.6, 20.4, -4]]); f([[-2, 56, -48], [-2, 36, -30], [0, 24.5, -18], [0, 20.4, -12.6]]); });
      // the syringe on the line (10 mL)
      K.part('syringe', { sys: 'hand', cut: false, pin: [-90, 48, -4] }, p => p.in([SYR[0], SYR[1], SYR[2]], [0, 180, 0], () => {
        tube(p, 'acrylic#e9f1f6', 0, 70, 7.3, 8.1, { n: 3, seg: 48 }); tube(p, 'acrylic#e9f1f6', -4, 0, 1.1, 2.4, { n: 2, seg: 20 }); p.lathe('acrylic#e9f1f6', [[1.1, -4], [2.4, -4], [8.1, .4], [7.3, .4]], null, { ax: 'x', seg: 40 }); p.ext('acrylic#e9f1f6', Kit.P2.rrect(27, 18, 6), 2.2, [70, 0, 0], { ax: 'x', b: .6, holes: [Kit.P2.circle(7.3, 40)] });
        IR.luerM(p, [-10, 0, 0], [0, 180, 0]);
        p.decal(L.art('ml10', 900, 150, (c, w) => { c.fillStyle = '#17324c'; c.font = '600 50px Inter, Segoe UI'; c.textAlign = 'center'; for (let i = 0; i <= 20; i++) { const x = 30 + i * (w - 60) / 20; c.fillRect(x - 2.5, 0, 5, i % 2 ? 34 : 60); if (i % 4 === 0) c.fillText(i / 2, x, 120); } }), 62, [30.5, 0, 8.3]);
      }));
      K.part('plunger', { sys: 'hand', cut: false, pin: [-130, 28, -4] }, p => p.in([SYR[0], SYR[1], SYR[2]], [0, 180, 0], () => { p.cyl('rubber', 7.28, 3, [2, 0, 0], { ax: 'x', b: .9 }); for (const r of [0, 90]) p.box('plastic#e6ebef', [72, 11.4, 1.3], [39, 0, 0], { r: .4, rot: [r, 0, 0] }); p.cyl('plastic#e6ebef', 10.5, 2.6, [76, 0, 0], { ax: 'x', b: 1 }); }));
      K.part('dose', { sys: 'hand', cut: false, tag: false, twin: 'pool', film: false }, p => p.in([SYR[0], SYR[1], SYR[2]], [0, 180, 0], () => rod(p, 'contrast#d6e8f4', 0, 60, 7.2, { n: 2, seg: 40 })));
      K.part('line', { sys: 'hand', cut: false, pin: [-84, 44, -4] }, p => { p.pipe('nylon#d9ecf7', [[-55, 28, -4], [-72, 34, -4], [-92, 50, -4], [-116, 54, -6]], 1.6, { n: 40, seg: 12 }); IR.luerM(p, [-45, 28, -4], [0, 180, 0]); });
      K.part('core', { sys: 'cmp', cut: false, tag: false, film: false }, p => p.cyl('silicone#2f5f9a', .42, 1.3, null, { b: .2 }));
      // the rest of the chest, so that the catheter has somewhere to go and the radiograph something to show
      const F = Kit.sdf, CH = { sys: 'chest', cut: false };
      K.part('torso', { ...CH, tag: false, film: false }, p => { T_ = T_ || Kit.G.field(F.or(45, F.egg([-20, -78, 80], [165, 94, 188]), F.way([[60, -78, 80], [185, -60, 80]], 62)), 6); p.put('muscle#b98478', T_); });
      K.part('lungs', { ...CH, film: false, pin: [-20, -80, -40] }, p => { LU = LU || [Kit.G.field(F.rough(F.egg([-6, -100, 0], [98, 52, 52]), 1.5, 30), 4), Kit.G.field(F.rough(F.egg([-6, -100, 178], [98, 52, 52]), 1.5, 30), 4)]; for (const g of LU) p.put('lung', g); });
      K.part('bones', { ...CH, pin: [83, -3, 58] }, p => {
        const bone = (way, r, n = 30) => p.put('bone', Kit.G.rod(way, r, { n, seg: 14 }));
        bone([[88, -8, 80], [82, -4, 55], [81, -3, 30], [88, -8, 4], [96, -30, -28]], t => 5.6 + 1.2 * Math.pow(Math.abs(t - .45) * 2, 2)); bone([[88, -8, 90], [82, -4, 115], [81, -3, 140], [88, -8, 166], [96, -30, 198]], 5.8);
        bone([[-75, -9, 85], [-20, -8, 85], [40, -9, 85], [86, -11, 85]], (t, a) => 1 / Math.hypot(Math.cos(a * D) / 12, Math.sin(a * D) / 4.5));
        bone([[-150, -158, 85], [-40, -150, 85], [70, -148, 85], [175, -136, 85]], t => 15 + 3.5 * Math.pow(Math.abs(Math.sin(t * Math.PI * 13)), .5), 110);
        for (const x of [-105, -63, -20, 22, 60]) for (const side of [-1, 1]) {
          const Z = z => side < 0 ? z : 170 - z, back = [[x + 34, -150, Z(68)], [x + 22, -156, Z(25)], [x + 8, -125, Z(-52)], [x, -80, Z(-68)], [x - 2, -40, Z(-56)]];
          if (side < 0 && (x === -20 || x === 22)) { const m = x < 0 ? -18 : 23; bone([...back, [m, -22.5, -38], [m, -22.5, 0], [m, -22.5, 38], [x - 3, -18, 60], [x - 6, -12, 76]], 3.9, 90); }
          else bone([...back, [x, -24, Z(-32)], [x, -22, Z(12)], [x - 3, -20, Z(50)], [x - 8, -12, Z(76)]], 4.8, 60);
        }
      });
      K.part('veins', { ...CH, pin: [30, -60, 66] }, p => {
        if (!VT) { const T = Kit.tree([{ way: [[-32, -80, 62], [-8, -76, 60], [20, -70, 60], [46, -62, 59], [58, -55, 56]], r: 9.5, from: true }, { way: [[46, -62, 59], [64, -49, 55], [82, -33, 48], [92, -28, 46]], r: 7 }, { way: [[82, -33, 48], [97, -23, 45], [106, -12, 43], [125, -11, 39], [165, -14, 35]], r: 6 }, { way: [[82, -33, 48], [84, -34, 20], [78, -42, -22], [62, -60, -55]], r: 5.5 }, { way: [[46, -62, 59], [66, -45, 76], [80, -32, 105], [86, -30, 160]], r: 6.5 }], { wall: 1.7, blend: 5 });
          // the front of the veins is opened, so that one sees the catheter lying inside
          const up = (way, r) => F.way(way.map(a => [a[0], a[1] + r * .95, a[2]]), r * .9);
          VT = Kit.G.field(F.cut(.6, T.wall, F.or(3, up([[-34, -80, 62], [-8, -76, 60], [20, -70, 60], [46, -62, 59], [64, -49, 55], [82, -33, 48], [97, -23, 45], [106, -12, 43], [125, -11, 39], [150, -13, 36]], 8), up([[46, -62, 59], [66, -45, 76], [80, -32, 105]], 6.5))), .95); }
        p.put('veinin', VT);
      });
      K.part('heart', { ...CH, pin: [-60, -55, 100] }, p => { HT = HT || [Kit.G.field(F.rough(F.or(10, F.egg([-66, -82, 104], [34, 30, 40]), F.egg([-44, -86, 112], [28, 26, 28])), .8, 18), 3), Kit.G.field(F.rough(F.egg([-42, -82, 68], [24, 22, 24]), .6, 12), 2.2)]; p.put('muscle#8c3a38', HT[0]); p.put('blood#7a2540', HT[1]); });

      const inNeedle = [[-45, 28, -4], [-40, 27.5, -4], [-27, 22.6, -2], [-12, 19, 0], [-1, 18.2, 0], [0, 14, 0], [0, 5, 0]], along = [[6, 3.9, 0], ...WAYS.good.slice(1)];
      K.flow({ id: 'give', name: 'In', color: '#7fd3ff', until: .1, r: .5, speed: 26, parts: [], paths: [{ path: [...inNeedle, ...along] }] });
      K.flow({ id: 'draw', name: 'Blood back', color: '#ff5a4d', until: .1, r: .5, speed: 20, parts: [], paths: [{ path: [...inNeedle, ...along].reverse() }] });
    },
    monitor: { kind: 'xray', at: [6, 6, -8], size: 84, plain: true, dir: [0, 1, 0], up: [1, 0, 0], iodine: .8, text: 'port and needles on the table' },
    use: {
      legs: 6, cut: 'half', floor: null, secs: [3, 2.6, 3, 3.4, 4.6, 4.2],
      only: ['cfill', 'skin', 'fat', 'muscle', 'rib', 'inter', 'pleura', 'leak', 'finger', 'syringe', 'plunger', 'dose', 'line', 'core', 'torso', 'lungs', 'bones', 'veins', 'heart'], without: ['big1', 'big2', 'plainhub'],
      set: [
        { k: 'needle', t: 'Needle', v: 'huber', list: [['huber', 'Huber'], ['plain', 'Ordinary']] },
        { k: 'gauge', t: 'Gauge', v: '20', list: [['19', '19 G'], ['20', '20 G'], ['22', '22 G']] },
        { k: 'aim', t: 'It goes in', v: 'straight', list: [['straight', 'Straight'], ['slant', 'Slanted'], ['beside', 'Beside the septum']] },
        { k: 'tip', t: 'Catheter', v: 'good', list: [['good', 'Tip in place'], ['high', 'Tip too high'], ['neck', 'Turned up the neck'], ['kink', 'Kinked']] },
        { k: 'give', t: 'Step 6 gives', v: 'drip', list: [['drip', 'Saline drip'], ['power2', 'Contrast 2 mL/s'], ['power5', 'Contrast 5 mL/s']] },
      ],
      view: { box: [[-24, 19, -6], [112, 54, 30]], dir: [.16, .26, 1] },
      look: [{ box: [[35, -30, 30], [190, 90, 140]], dir: [.02, 1, .42] }, { box: [[0, 8, -4], [64, 50, 30]], dir: [.3, .45, 1] }, { box: [[-6, 17, 0], [46, 38, 8]], dir: [.02, .08, 1] }, { box: [[-36, 22, -4], [100, 44, 12]], dir: [.03, .16, 1] }, { box: [[-32, 20, -4], [96, 44, 12]], dir: [.14, .28, 1] }, { box: [[20, -30, 30], [170, 90, 130]], dir: [.02, 1, .5] }, { box: [[-20, 22, -4], [100, 60, 20]], dir: [.14, .24, 1] }],
      flow: (u, s) => { const q = state(u, s); return q.open && u > 2.3 && u < 3.0 ? 'draw' : q.good && s.tip === 'good' && q.Q > .05 ? 'give' : ''; },
      at(B_, u, s) {
        const q = state(u, s), plain = s.needle === 'plain', key = [q.lift.toFixed(2), q.tipAt[0], q.tilt].join();
        // the needle set
        B_.away('huber', plain); B_.away('plain', !plain);
        const H = carry(q, TAB); B_.morph(plain ? 'plain' : 'huber', plain ? carry(q, TAB2) : H, key + (plain ? 'p' : 'h'));
        for (const id of ['wings', 'ext', 'clamp', 'luer']) B_.morph(id, H, key);
        // syringe and line ride with the far end of the needle set
        const c = Math.cos(q.tilt * D), sn = Math.sin(q.tilt * D), t = q.tipAt, far = (x, y, z, o) => { o[0] = t[0] + x * c - y * sn - sn * q.lift; o[1] = t[1] + x * sn + y * c + c * q.lift; o[2] = t[2] + z; };
        const early = u < 1; B_.away(['syringe', 'plunger'], !q.syr || early); B_.away('dose', !q.syr || early || q.ml < .1 || q.what === 'air'); B_.away('line', q.syr || early);
        const len = q.ml * 5.9; B_.morph('syringe', far, key); B_.morph('line', far, key);
        B_.morph('plunger', (x, y, z, o) => far(x - len, y, z, o), key + len.toFixed(2)); B_.morph('dose', (x, y, z, o) => far(x < SYR[0] - 1 ? SYR[0] - Math.max(.1, len) : x, y, z, o), key + len.toFixed(2));
        B_.tint('dose', q.what === 'blood' ? '#8a1018' : q.what === 'heparin' ? '#e9d36b' : null, .9);
        // the clamp closes while the last of the lock goes in
        B_.morph('clamp', (x, y, z, o) => { const dy = y - (TAB[1] + 20); H(x, TAB[1] + 20 + dy * (1 - .45 * q.clamp * (Math.abs(dy) < 4 ? 1 : .2)), z, o); }, key + q.clamp.toFixed(2));
        // fingers come in step 2 and stay while the needle moves
        const fk = Math.max(1 - Bench.leg(u, .6, 1), Bench.leg(u, 2.05, 2.4) * (1 - Bench.leg(u, 5.3, 5.55))); B_.away('finger', u < .6 || (u > 2.45 && u < 5.3)); B_.morph('finger', (x, y, z, o) => { o[0] = x + fk * 9; o[1] = y + fk * 30; o[2] = z - fk * 14; }, fk.toFixed(3));
        // the catheter from the port to where its tip lies
        const T = track(s.tip), k = (T.len - CATH0) / (CATH1 - CATH0), stretch = (x, y, z, o) => { o[0] = CATH0 + (x - CATH0) * k; o[1] = y - 3.9; o[2] = z; };
        B_.thread(['catheter', 'cfill'], T, 0, { key: s.tip, pre: stretch });
        B_.tint('pool', q.inPool === 'blood' ? '#8a1018' : q.inPool === 'contrast' ? '#f1e6b8' : q.inPool === 'heparin' ? '#e9d36b' : null, .92); B_.tint('cfill', q.inPool === 'blood' ? '#8a1018' : q.inPool === 'contrast' ? '#f1e6b8' : q.inPool === 'heparin' ? '#e9d36b' : null, .92);
        // contrast shows on the radiograph only when there is contrast inside
        const dye = q.inPool === 'contrast'; for (const id of ['pool', 'cfill']) { const a = B_.by.get(id); if (a) a.o.film = dye ? undefined : false; }
        // a needle that misses the reservoir fills the tissue instead
        B_.away('leak', q.swell < .02); const w = Math.cbrt(q.swell), C0 = s.aim === 'beside' ? [-15.5, 7.5, 0] : [5.5, 12.6, 0]; B_.morph('leak', (x, y, z, o) => { o[0] = C0[0] + x * 9 * w; o[1] = C0[1] + y * (s.aim === 'beside' ? 6.5 : 2.6) * w; o[2] = C0[2] + z * 9 * w; }, q.swell.toFixed(3) + s.aim);
        const bulge = (x, y, z, o) => { const r2 = (x - C0[0]) ** 2 + (z - C0[2]) ** 2; o[0] = x; o[1] = y + q.swell * 4.5 * Math.exp(-r2 / 130); o[2] = z; }; B_.morph('skin', bulge, q.swell.toFixed(3) + s.aim);
        // the plug an ordinary needle punches out of the septum
        const cored = plain && s.aim === 'straight' && u > 1.72 && u < 4.3; B_.away('core', !cored);
        if (cored) { let at; if (u < 3.1) { const f = Bench.leg(u, 1.75, 2.6); at = [.2 - 2.6 * f, 8.4 - 5.3 * f, .3]; } else { const f = LN.clamp((u - 3.1) / 1.15, 0, 1); if (f < .25) at = [-2.4 + 14.4 * f * 4, 3.1 + .8 * f * 4, .3 - .3 * f * 4]; else { const o = T.at(12 + (T.len - 12) * (f - .25) / .75, new Array(12)); at = [o[0], o[1], o[2]]; } } B_.shift(['core'], at); }
        // the body round the port: glass on the overview, so that the whole way shows
        // on the overview the cut block is taken away, so that the whole way of the catheter shows
        const over = u < .55 || (u > 4.6 && u < 5.3); B_.mist(['torso', 'bones'], u < .55 || (u > 4.6 && u < 5.3));B_.mist('torso', true); B_.away(['skin', 'fat', 'muscle', 'inter', 'pleura', 'rib'], over);
        B_.away(['torso', 'lungs', 'bones', 'veins', 'heart'], !over && u < 4.45);
      },
      read(u, s) {
        const q = state(u, s), L_ = [];
        const tip = { good: ['cavoatrial junction', 'good'], high: ['upper vena cava', 'warn'], neck: ['up the jugular vein', 'warn'], kink: ['in place, but kinked', 'warn'] }[s.tip];
        L_.push(['Catheter tip', tip[0], tip[1]]);
        if (u > 2.25 && u < 3.04) L_.push(['Blood back', q.open ? 'yes' : 'no', q.open ? 'good' : 'warn']);
        if (q.flushing || q.giving || q.locking) {
          L_.push(['Flow', q.giving && s.give === 'drip' ? `${Math.round(q.Q * 60)} mL/min` : `${q.Q.toFixed(1)} mL/s`, q.Q < .05 || (q.limited && q.giving) ? 'warn' : '']);
          L_.push([q.giving && s.give === 'drip' ? 'Pressure of the bag' : 'At the syringe', q.limited ? `${LN.pres(q.P)}, at the limit` : LN.pres(q.P), q.limited ? 'warn' : '']);
          L_.push(['Inside the port', LN.pres(q.Pres), q.Pres > 40 * 6894.76 ? 'warn' : '']);
        }
        if (u > 1.75) L_.push(['Needle', !q.good ? (s.aim === 'slant' ? 'tip stuck in the septum' : 'beside the port, in fat') : u > 5.9 ? 'out' : 'on the floor', q.good ? 'good' : 'warn']);
        if (s.needle === 'plain' && u > 1.72) L_.push(['Septum', 'cored: a plug is loose', 'warn']);
        if (q.swell > .05) L_.push(['Skin', 'swelling', 'warn']);
        return L_.slice(0, 6);
      },
      rest: { kind: 'xray', name: 'Radiograph', at: [6, 6, -8], size: 84, plain: true, dir: [0, 1, 0], up: [1, 0, 0], iodine: .8, text: 'port and needles on the table' },
      watch: (u, s) => u > 1.55 && u < 2.5 ? { kind: 'xray', name: 'Tangential view', at: [-6, 12, 0], dir: [0, 0, 1], up: [0, 1, 0], size: 50, plain: true, gain: 1, iodine: .8, text: 'needle and port from the side' }
        : u > 2.5 && u < 4.45 ? { kind: 'xray', name: 'Radiograph', at: [0, 4, 0], dir: [0, 1, 0], up: [1, 0, 0], size: 84, plain: true, gain: 1, iodine: .8, text: 'port from the front' }
        : { kind: 'xray', name: 'Chest radiograph', at: [20, -60, 66], dir: [0, 1, 0], up: [1, 0, 0], size: 270, plain: false, iodine: 1, gain: 1, text: s.tip === 'good' ? 'catheter tip where cava meets atrium' : s.tip === 'high' ? 'catheter tip high in the cava' : s.tip === 'neck' ? 'catheter turned up into the neck' : 'sharp bend in the catheter' },
    },
  };
  let T_, LU, VT, HT;
})();
