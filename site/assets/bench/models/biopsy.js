// Spring-loaded core biopsy gun, 18 G, with its 17 G coaxial needle, and a core taken from a tumour in the liver.
// Facts the shapes follow (no maker's drawing was used):
//   18 G needle with a 17 G coaxial needle      needle lengths 10, 13, 16, 20 cm (13 cm drawn)      throw adjustable 10 or 20 mm on semi-automatic guns, 15 or 22 mm on others (maker's brochure)
//   one maker lists a 17 mm sample notch for 18 G; drawn here 19 mm, so that a 20 mm throw opens all of it      order of use: energise (cock), safety off, fire (maker's step guide)
//   lesional liver biopsy: 18 G, INR below 2.0 (British guideline 2020)      plugging the track with gelatin slurry through the coaxial needle: 300 biopsies under CT, major bleeding 0 of 214 plugged, 2 of 86 not plugged
//   Spring rate 1.1 N/mm, 6 mm of preload, 6 g moving mass and half of the spring energy reaching the needle are round teaching values, not measurements of a product.
// The needles are drawn about 1.6 times thicker than real, so that the notch can be seen. Lengths are real.
(function () {
  'use strict';
  const { D, label: L } = Kit, { tube, rod, smooth } = IR, O = ORGAN, A = [.05, .6], B = [.18, .75], C = [.32, .88];
  // ---------- the gun: tip of the fired stylet at x = 0, nose of the housing at x = -135 ----------
  const NOSE = -135, FIRED = 20, CY = -46, SY = -70;                    // the coaxial needle and its stylet lie below the gun
  const SR = .8, CI = .84, CO = 1.04, XI = 1.08, XO = 1.3;              // radii of stylet, cannula, coaxial needle
  const NA = -25, NB = -6;                                              // the sample notch
  const K_ = 1.1, PRE = 6, MASS = .006;                                 // spring N/mm, preload mm, moving mass kg
  // ---------- the patient: transverse section of the upper abdomen, seen from the feet, probe on top ----------
  const O0 = [0, -150, 0], R = 150;
  const E = [-52, -150 + Math.sqrt(R * R - 52 * 52), 0], LES = [-10, -74, 0], RL = 11;
  const DIR = O.unit([LES[0] - E[0], LES[1] - E[1], 0]), MID = Math.hypot(LES[0] - E[0], LES[1] - E[1]), EDGE = MID - RL, FAR = MID + RL, CAPS = 33.5;
  const AIM = { short: EDGE - 18, right: EDGE, deep: EDGE + 24 };
  const turn = a => { const c = Math.cos(a * D), s = Math.sin(a * D); return [DIR[0] * c - DIR[1] * s, DIR[0] * s + DIR[1] * c, 0]; };
  const VES = O.go(E, DIR, MID + 31);
  const F = () => Kit.sdf;
  let W = null;
  const anatomy = () => {
    if (W) return W; const S = F();
    const inside = S.ball(O0, 117.6), body = S.and(5, inside, S.egg([-32, -58, 0], [84, 56, 34]), S.box([-32, -60, 0], [90, 60, 22], 3));
    const port = O.vessel([[VES[0] + 20, VES[1] + 12, 18], VES, [VES[0] - 30, VES[1] - 6, -16]], 3.6, 1.1);
    const hv = O.vessel([[26, -40, -18], [24, -66, -2], [30, -100, 14]], 4.6, .8);
    const gall = S.egg([-78, -92, -2], [13, 17, 15]);
    const holes = S.or(0, S.ball(LES, RL + .05), port.all, hv.all, S.grow(gall, .05));
    W = {
      liver: Kit.G.field(S.cut(0, body, holes), 1.7),
      lesion: Kit.G.field(S.ball(LES, RL), 1.1),
      pw: Kit.G.field(port.wall, .6), pl: Kit.G.field(port.lumen, 1), hw: Kit.G.field(hv.wall, .55), hl: Kit.G.field(hv.lumen, 1.1),
      gw: Kit.G.field(S.shell(gall, 1.5), .75), gl: Kit.G.field(S.grow(gall, -1.55), 1.2),
    };
    return W;
  };

  /** Everything that follows from the moment u and the choices s. */
  const state = (u, s) => {
    const leg = Bench.leg, T = +s.throw, depth = AIM[s.aim];
    // cocking, firing
    let ds = 0, dc = 0;
    const cock = leg(u, 1.3, 1.55); ds = -T * cock; dc = -T * cock;
    ds += T * leg(u, 2.86, 2.93); dc += T * leg(u, 3.86, 3.93);
    dc -= T * leg(u, 4.5, 4.8);                                        // drawn back again to take the core out
    dc += T * leg(u, 5.2, 5.4);
    const second_ = u > 5.45; if (second_) { ds = -T + T * leg(u, 5.82, 5.86); dc = -T + T * leg(u, 5.9, 5.94); }
    // the coaxial needle
    const coax = u < 5.45 ? -45 + (depth + 45) * leg(u, 0, 1) : depth - (depth + 45) * leg(u, 6.25, 6.95);
    const sty = leg(u, 1.02, 1.28);                                    // its stylet coming out
    // the gun: out is how far it is drawn back from the seated position
    let out = 150 * (1 - leg(u, 1.6, 2)); if (u > 4) out = (depth + FIRED + 74) * leg(u, 4.05, 4.45);
    if (second_) out = u < 6 ? (depth + FIRED + 74) * (1 - leg(u, 5.55, 5.78)) : (depth + FIRED + 150) * leg(u, 6.02, 6.3);
    const dir = turn(-6 * leg(u, 5.45, 5.55)), safe = u < 2.3 || (u > 3.95 && u < 5.3) ? 1 : 1 - leg(u, 2.2, 2.4);
    // what the notch holds
    const tipIn = coax + FIRED, from = tipIn + Math.max(NA, -T - 6), to = tipIn + NB, inL = Math.max(0, Math.min(to, FAR) - Math.max(from, EDGE)), len = Math.max(0, to - Math.max(from, CAPS));
    const E_ = .5 * K_ * ((PRE + T) ** 2 - PRE ** 2) / 1000, v = Math.sqrt(2 * .5 * E_ / MASS);
    const cocked = -ds > T * .5, core1 = u >= 2.93 && u < 5.05, core2 = u >= 5.86, pots = u >= 5.05 ? (u >= 6.6 ? 2 : 1) : 0;
    return { u, T, depth, ds, dc, coax, sty, out, dir, safe, second: second_, tipIn, inL, len, from, to, E: E_, v, cocked, core1, core2, pots, lever: Math.max(leg(u, 1.3, 1.5) * (1 - leg(u, 1.55, 1.62)), leg(u, 4.5, 4.75) * (1 - leg(u, 4.8, 4.9))), trig: Math.max(leg(u, 2.75, 2.86) * (1 - leg(u, 3, 3.1)), leg(u, 3.75, 3.86) * (1 - leg(u, 4, 4.1))), gel: leg(u, 6.35, 6.95), force: K_ * (PRE + (cocked ? T : 0)) };
  };

  // ---------- outlines of the housing ----------
  const HOUSE = [[-135, 2.6], [-135, 7], [-141, 13], [-160, 17], [-188, 17], [-286, 17], [-292, 11], [-292, -13], [-286, -18], [-222, -18], [-208, -23], [-180, -23], [-166, -18], [-141, -13], [-135, -7], [-135, -2.6], [-141, -2.6], [-142, -11], [-206, -12], [-283, -12], [-283, 12], [-200, 12], [-142, 10], [-141, 2.6]];
  const PLATE = [[-135, 7], [-141, 13], [-160, 17], [-286, 17], [-292, 11], [-292, -13], [-286, -18], [-222, -18], [-208, -23], [-180, -23], [-166, -18], [-141, -13], [-135, -7]];

  MACHINES.biopsy = {
    id: 'biopsy', unit: 1, floor: -86, ao: .014, dot: .4,
    view: { dir: [.18, .2, 1], open: [.3, .34, 1], laid: [.03, 1, .55], cut: [.05, .15, 1], list: ['front', 'back', 'stylet', 'coax', 'coaxstylet'], list2: ['front', 'back', 'stylet', 'selector', 'trigger', 'coax', 'coaxstylet', 'cocker'] },
    cut: { a: [0, 0, 1], b: [1, 0, 0], at: [-145, 0, 0], range: 14 },
    systems: [['gun', 'Gun'], ['drive', 'Springs and catches'], ['needle', 'Needle'], ['guide', 'Coaxial needle'], ['body', 'Body'], ['aid', 'Ultrasound and pot']],
    build(K) {
      const w = anatomy();
      // ---------- housing ----------
      K.part('front', { sys: 'gun', t: A, to: [0, 122, 0], shell: true, pin: [-262, 8, 12], look: [.1, .3, 1] }, p => {
        p.ext('cover#e8ecf0', HOUSE, 10, [0, 0, 5.2], { b: .7 }); p.ext('cover#e8ecf0', PLATE, 2.4, [0, 0, 11.4], { b: 1 });
        p.ext('rubber#2f6fb0', [[-276, -14], [-228, -14], [-232, -5], [-272, -5]], 1.2, [0, 0, 13], { b: .5 });
        p.decal(L.plate('Radyssey 18 G × 13 cm', ['spring biopsy gun    single use', 'throw 10 or 20 mm'], { w: 520, bg: '#ffffff', c: '#16324d' }), 44, [-206, 3, 13]);
        for (const x of [-150, -214, -280]) p.cyl('steel#9aa4ad', 2.2, 1.4, [x, -9, 12.8], { ax: 'z', b: .4 });
      });
      K.part('back', { sys: 'gun', t: A, to: [0, 0, -44], pin: [-160, -10, -10], look: [-.2, .3, -1] }, p => {
        p.ext('cover#3e5872', HOUSE, 10, [0, 0, -5.2], { b: .7 }); p.ext('cover#3e5872', PLATE, 2.4, [0, 0, -11.4], { b: 1 });
        for (const y of [8.6, -8.6]) p.box('plastic#cfd6dc', [128, 1.6, 2.4], [-212, y, -9], { r: .4 });
      });
      K.part('bulkhead', { sys: 'drive', t: B, to: [0, 36, -6], pin: [-213, -8, 6] }, p => { p.lathe('plastic#aab4be', [[1.3, -3], [11.4, -3], [11.4, 3], [1.3, 3]], [-213, 0, 0], { ax: 'x', seg: 36 }); p.box('plastic#aab4be', [6, 3, 24], [-213, -10.6, 0], { r: .8 }); });
      // ---------- the two sledges and their springs ----------
      K.part('carriage_s', { sys: 'drive', t: C, to: [-8, 30, 8], pin: [-228, 9, 6], look: [.2, .5, 1] }, p => { p.lathe('plastic#2f7fc0', [[.82, -9], [6.6, -9], [7.8, -7], [7.8, 7], [6.6, 9], [.82, 9]], [-225, 0, 0], { ax: 'x', seg: 36 }); p.box('plastic#2f7fc0', [8, 4.4, 7], [-221, 9, 0], { r: 1 }); p.box('plastic#2f7fc0', [16, 3, 3], [-225, -8.4, -6.4], { r: .6 }); p.ring('steel', 6.9, 8.2, 2.4, [-230, 0, 0], { ax: 'x', b: .3 }); });
      K.part('carriage_c', { sys: 'drive', t: C, to: [8, 30, 8], pin: [-150, 8, 6], look: [.2, .5, 1] }, p => { p.lathe('plastic#e0a13a', [[1.05, -9], [6.6, -9], [7.8, -7], [7.8, 7], [6.6, 9], [1.05, 9]], [-151, 0, 0], { ax: 'x', seg: 36 }); p.box('plastic#e0a13a', [8, 4.4, 7], [-147, 9, 0], { r: 1 }); p.box('plastic#e0a13a', [16, 3, 3], [-151, -8.4, -6.4], { r: .6 }); p.ring('steel', 6.9, 8.2, 2.4, [-156, 0, 0], { ax: 'x', b: .3 }); });
      K.part('spring_s', { sys: 'drive', t: C, to: [-22, 46, 4], pin: [-258, 7, 0], look: [.1, .3, 1] }, p => { O.spring(p, 'steel#b9c2ca', -282, -234.4, 6.2, 9, .95); });
      K.part('spring_c', { sys: 'drive', t: C, to: [0, 46, 4], pin: [-185, 7, 0], look: [.1, .3, 1] }, p => { O.spring(p, 'steel#b9c2ca', -209.8, -160.4, 6.2, 9, .95); });
      const latch = (p, x, m) => { p.ext(m, [[x - 4, 9.4], [x, 9.4], [x + .2, 12], [x + 5, 12], [x + 5, 15], [x - 4, 15]], 7, [0, 0, 0], { b: .4 }); p.cyl('steel', 1.1, 10, [x + 4, 13.5, 0], { ax: 'z', b: .2 }); };
      K.part('latch_s', { sys: 'drive', t: C, to: [-6, 62, 0], pin: [-236, 13, 4], look: [.2, .4, 1] }, p => latch(p, -236, 'plastic#c8443a'));
      K.part('latch_c', { sys: 'drive', t: C, to: [6, 62, 0], pin: [-162, 13, 4], look: [.2, .4, 1] }, p => latch(p, -162, 'plastic#c8443a'));
      // ---------- what the thumb touches ----------
      K.part('trigger', { sys: 'gun', t: A, to: [-10, 84, 0], pin: [-268, 24, 3], look: [.1, .5, 1] }, p => { p.loft('plastic#f0b429', [[17.2, 9, 6, 4], [21, 9, 6, 4], [24.5, 7.5, 5, 3]], { at: [-268, 0, 0] }); p.cyl('plastic#f0b429', 2.4, 6, [-268, 14.5, 0], { b: .3 }); for (const x of [-273, -268, -263]) p.box('plastic#c98f16', [1.2, 1, 8], [x, 24.8, 0], { r: .3 }); });
      K.part('bar', { sys: 'drive', t: B, to: [0, 80, 0], pin: [-200, 15, 2], look: [.2, .5, 1] }, p => { p.box('steel#aeb7be', [104, 1.6, 4], [-214, 15.6, 3], { r: .4 }); for (const x of [-232, -166]) p.box('steel#aeb7be', [3, 3, 4], [x, 14.4, 3], { r: .4 }); });
      K.part('safety', { sys: 'gun', t: A, to: [14, 92, 0], pin: [-250, 20, 3], look: [.1, .5, 1] }, p => { p.box('plastic#d23a2f', [11, 4.4, 12], [-250, 19, 0], { r: 1.2 }); for (const x of [-253, -250, -247]) p.box('plastic#a52a22', [1, 1, 10], [x, 21.4, 0], { r: .3 }); p.box('plastic#d23a2f', [3, 4, 3], [-250, 15, -3], { r: .4 }); p.decal(L.text('S  F', { px: 46, c: '#16324d' }), 11, [-250, 12, 13.2]); });
      K.part('cocker', { sys: 'gun', t: B, to: [0, -36, 22], pin: [-190, -28, 4], look: [.2, -.2, 1] }, p => { p.loft('plastic#2f7fc0', [[-31, 9, 8, 3], [-27, 13, 9, 3.4], [-23.6, 12, 8, 4]], { at: [-190, 0, 0] }); for (const x of [-197, -193, -189, -185]) p.box('plastic#245f92', [1.4, 1.2, 15], [x, -31, 0], { r: .3 }); p.box('plastic#2f7fc0', [8, 13, 3], [-190, -18, -6.4], { r: .6 }); p.box('steel#aeb7be', [64, 2.4, 1.6], [-190, -10.6, -6.4], { r: .4 }); });
      K.part('selector', { sys: 'gun', t: A, to: [-26, 0, 0], pin: [-297, 4, 5], look: [-1, .3, .6] }, p => { p.lathe('plastic#dfe4e9', [[0, -7], [8.4, -7], [9.2, -5.4], [9.2, 0], [0, 0]], [-292.2, 0, 0], { ax: 'x', seg: 36 }); p.in([-296, 0, 0], null, () => p.around(20, 9.2, q => q.box('plastic#c3cbd3', [6, .8, 1.4], null, { r: .3 }), { ax: 'x' })); p.box('plastic#2f7fc0', [1.4, 7, 2.2], [-299.6, 4, 0], { r: .5 }); p.decal(L.text('10  20', { px: 44, c: '#16324d' }), 13, [-280, -2, 13.2]); });
      // ---------- the needle ----------
      K.part('stylet', { sys: 'needle', cut: false, t: C, to: [52, -8, 0], pin: [-44, .8, .4], look: [.2, .35, 1] }, p => {
        rod(p, 'steel#c9d0d6', -228, NA, SR, { n: 60, seg: 20 });
        p.lathe('steel#c9d0d6', [[0, NA], [SR, NA], [SR, NB], [0, NB]], null, { ax: 'x', from: -96, arc: 192, seg: 14 });      // the notch: only the lower half is left
        rod(p, 'steel#c9d0d6', NB, 0, x => x < -3.4 ? SR : Math.max(.03, SR * -x / 3.4), { n: 24, seg: 20 });
        for (const x of [-4.6, -3.9, -28, -29.2]) p.torus('steel#7f8890', SR - .02, .09, [x, 0, 0], { ax: 'x' });
      });
      K.part('cannula', { sys: 'needle', cut: false, t: C, to: [24, -22, 0], pin: [-70, -.8, .6], look: [.2, .35, 1] }, p => {
        p.lathe('stain#b7c0c8', [[CI, -153], [CO, -153], [CO, -8], [CI + .02, -5], [CI, -5.2]], null, { ax: 'x', seg: 28 });
        for (let x = -100; x <= -20; x += 10) p.torus('dark#3a4148', CO, .1, [x, 0, 0], { ax: 'x' });
        p.lathe('plastic#e0a13a', [[CO, -149], [3.4, -149], [3.4, -144], [1.9, -138], [CO, -138]], null, { ax: 'x', seg: 28 });
      });
      // ---------- the coaxial needle and its stylet ----------
      K.part('coax', { sys: 'guide', cut: true, t: A, to: [10, -16, 0], pin: [-60, CY + 1.3, .5], look: [.2, .3, 1] }, p => p.in([0, CY, 0], null, () => {
        p.lathe('steel#aab3bb', [[XI, -126], [XO, -126], [XO, -24], [XI + .03, -20], [XI, -20.2]], null, { ax: 'x', seg: 28 });
        for (let x = -110; x <= -30; x += 10) p.torus('dark#2b3238', XO, .14, [x, 0, 0], { ax: 'x' });
        p.lathe('plastic#3f9a6a', [[XI, -135], [4.6, -135], [4.6, -131], [3.2, -130], [2.6, -122], [XO, -120], [XI, -120]], null, { ax: 'x', seg: 36 });
        for (const q of [1, -1]) p.box('plastic#3f9a6a', [3, 13, 2.4], [-133, q * 2.4 * 2, 0], { r: .8 });
      }));
      K.part('stop', { sys: 'guide', cut: false, t: A, to: [0, -34, 14], pin: [-78, CY + 5, 0], look: [.3, .3, 1] }, p => p.in([-78, CY, 0], null, () => { p.ring('plastic#f0b429', XO + .05, 4.6, 5, [0, 0, 0], { ax: 'x', b: .8 }); p.box('plastic#f0b429', [4, 4, 3], [0, 5.6, 0], { r: .8 }); }));
      K.part('coaxstylet', { sys: 'guide', cut: false, t: B, to: [48, -26, 0], pin: [-90, SY + .9, .3], look: [.2, .3, 1] }, p => p.in([0, SY, 0], null, () => {
        rod(p, 'steel#ccd3d9', -136, -18, x => x < -22 ? 1.02 : Math.max(.04, 1.02 * (-18 - x) / 4), { n: 80, seg: 20 });
        p.lathe('plastic#2b3946', [[0, -145], [4.4, -145], [4.4, -139], [3.2, -135.2], [0, -135.2]], null, { ax: 'x', seg: 36 });
      }));

      // ---------- only while it is used: the patient ----------
      const wall = (p, m, a, b) => O.layer(p, m, O0, a, b, 42, 138, 44, 70);
      K.part('skin', { sys: 'body', pin: [44, -8, 0] }, p => wall(p, 'skin', 147.2, 150));
      K.part('fat', { sys: 'body', pin: [50, -17, 0] }, p => wall(p, 'fat', 134, 147.2));
      K.part('muscle', { sys: 'body', pin: [36, -23, 0] }, p => { wall(p, 'muscle', 120, 134); wall(p, 'fascia', 118.4, 120); });
      K.part('liver', { sys: 'body', pin: [-70, -58, 0] }, p => p.put('liver', w.liver));
      K.part('lesion', { sys: 'body', pin: [LES[0] + 6, LES[1] - 6, 0] }, p => p.put('tumour', w.lesion));
      K.part('portal', { sys: 'body', pin: [VES[0], VES[1], 1] }, p => { p.put('portal', w.pw); p.put('veined', w.pl); });
      K.part('hepvein', { sys: 'body', pin: [24, -66, 0] }, p => { p.put('vein', w.hw); p.put('veined', w.hl); });
      K.part('gallbladder', { sys: 'body', pin: [-78, -92, 8] }, p => { p.put('bile', w.gw); p.put('saline#8fae4a', w.gl); });
      K.part('probe', { sys: 'aid', cut: false, film: false, pin: [2, 60, 8] }, p => O.probe(p, [-9, -.6, -8]));
      K.part('plan', { sys: 'aid', cut: false, film: false, tag: false }, p => { for (let s = -26; s < MID; s += 8) { const a = O.go(E, DIR, s), b = O.go(E, DIR, s + 4.6); p.pipe('plastic#39d0ff', [[a[0], a[1], 3], [b[0], b[1], 3]], .7, { n: 2, seg: 8 }); } });
      // tissue in the notch, built in the frame of the needle
      K.part('core', { sys: 'needle', pin: [-15, .4, 0], film: 'tumour' }, p => p.lathe('liver#d9d0c8', [[0, NA + .4], [SR - .06, NA + .7], [SR - .06, NB - .7], [0, NB - .4]], null, { ax: 'x', from: 84, arc: 192, seg: 14 }));
      K.part('gel', { sys: 'guide', cut: false, film: 'artery', pin: O.go(E, DIR, 48) }, p => p.put('fascia#f4ecd2', Kit.G.rod(IR.line(0, 1), 1.5, { n: 40, seg: 12 })));
      K.part('pot', { sys: 'aid', cut: false, film: false, pin: [-116, 14, 18] }, p => O.pot(p, [-116, 0, 6]));
      K.part('potcores', { sys: 'aid', cut: false, film: false, tag: false }, p => { for (const [x, z, a] of [[-120, 4, 8], [-112, 9, -12]]) { const c = Math.sin(a * D) * 8; p.pipe('tumour#b98a66', [[x - c, 4, z], [x, 12, z + 1], [x + c, 19, z]], .95, { n: 16, seg: 8 }); } });
    },
    monitor: { kind: 'xray', name: 'Radiograph', at: [-150, -28, 0], size: 340, plain: true, text: 'the gun on the table: two springs, two needles' },
    use: {
      off: Bn => { for (const id of ['stylet', 'cannula', 'coax', 'coaxstylet', 'stop']) Bn.by.get(id).o.film = undefined; },
      legs: 7, cut: 'half', floor: null, secs: [2.6, 3.4, 3, 2.4, 3.6, 4, 3.6],
      only: ['skin', 'fat', 'muscle', 'liver', 'lesion', 'portal', 'hepvein', 'gallbladder', 'probe', 'plan', 'core', 'gel', 'pot', 'potcores'], without: [],
      set: [{ k: 'throw', t: 'Throw', v: 20, list: [[10, '10 mm'], [20, '20 mm']] }, { k: 'aim', t: 'The coaxial needle stops', v: 'right', list: [['short', '18 mm short'], ['right', 'At the edge'], ['deep', 'Too deep']] }],
      view: { box: [[-42, -38, 0], [172, 138, 24]], dir: [.04, .1, 1] },
      look: [{ box: [[-42, -38, 0], [172, 138, 24]], dir: [.04, .1, 1] }, null, { box: [[-92, 2, 0], [300, 210, 30]], dir: [.02, .08, 1] }, { box: [[-13, -68, 0], [44, 38, 8]], dir: [.02, .06, 1] }, { box: [[-13, -68, 0], [44, 38, 8]], dir: [.02, .06, 1] }, { box: [[-92, 46, 0], [58, 48, 12]], dir: [.02, .06, 1] }, { box: [[-20, -54, 0], [104, 86, 14]], dir: [.04, .1, 1] }, { box: [[-42, -46, 0], [150, 116, 24]], dir: [.04, .1, 1] }],
      at(Bn, u, s) {
        const q = state(u, s), d = q.dir, has = u > .02;
        Bn.mist(['front'], true);
        // for the ultrasound the needles echo like a bright surface and do not swallow the beam; the radiograph on the table sees steel
        for (const id of ['stylet', 'cannula', 'coax', 'coaxstylet', 'stop']) Bn.by.get(id).o.film = 'artery';
        // the gun: everything moves with the housing, the sledges and needles move inside it
        const tip = O.go(E, d, q.coax + FIRED - q.out), gk = [tip[0].toFixed(2), tip[1].toFixed(2), d[0].toFixed(4)].join();
        const move = (ids, dx = 0, dy = 0) => { for (const id of [].concat(ids)) Bn.morph(id, O.place(tip, d, dx, dy), gk + '|' + dx.toFixed(2) + '|' + dy.toFixed(2)); };
        move(['front', 'back', 'bulkhead']); move('stylet', q.ds); move('carriage_s', q.ds); move(['cannula', 'carriage_c'], q.dc);
        move('trigger', 0, -3.4 * q.trig); move('bar', -2.5 * q.trig); move('safety', q.safe ? -0 : 6 * (1 - q.safe)); move('cocker', -q.T * q.lever); move('selector');
        move('latch_s', 20 - q.T, 3 * (u > 2.8 && !q.cocked ? 1 : 0)); move('latch_c', 20 - q.T, 3 * (q.dc > -q.T * .5 && u > 3.8 ? 1 : 0));
        const spring = (id, x0, x1, len) => Bn.morph(id, (x, y, z, o) => { const k = (len - (x1 - x0)) / (x1 - x0), X = x0 + (x - x0) * (1 + k); O.place(tip, d)(X, y, z, o); }, gk + '|' + len.toFixed(2));
        spring('spring_s', -282, -234.4, 47.6 + q.ds); spring('spring_c', -209.8, -160.4, 49.4 + q.dc);
        Bn.away(['front', 'back', 'bulkhead', 'carriage_s', 'carriage_c', 'spring_s', 'spring_c', 'latch_s', 'latch_c', 'trigger', 'bar', 'safety', 'cocker', 'selector', 'stylet', 'cannula'], u < 1.28);
        // coaxial needle: its own tip (built at x = -20, y = CY) goes to the depth it has reached
        const ct = O.go(E, d, q.coax), ck = ct[0].toFixed(2) + ct[1].toFixed(2);
        Bn.morph('coax', O.place(ct, d, 20, -CY), ck); Bn.morph('stop', O.place(ct, d, 78 - q.depth, -CY), ck + q.depth);
        const sd = 150 * q.sty; Bn.morph('coaxstylet', O.place(ct, d, 20 - sd, -SY), ck + sd.toFixed(1));
        Bn.away(['coax', 'stop'], !has || u > 6.96); Bn.away('coaxstylet', !has || u > 1.3);
        Bn.away('plan', u > .6 && !(u > 5.3 && u < 5.6));
        // the core in the notch: as long as the notch is open inside the liver
        const have = (q.core1 || q.core2) && q.len > .5; Bn.away('core', !have);
        if (have) {
          const a = Math.max(NA, -q.T - 6) + Math.max(0, CAPS - (q.tipIn + Math.max(NA, -q.T - 6))), b = NB, full = NB - NA;
          Bn.morph('core', (x, y, z, o) => { const X = a + (b - a) * (x - NA) / full; O.place(tip, d, q.ds)(X, y, z, o); }, gk + '|' + a.toFixed(2) + '|' + q.ds.toFixed(2));
          const t = new THREE.Color('#e3c193').convertSRGBToLinear(), h = new THREE.Color('#8e3b2b').convertSRGBToLinear();
          Bn.tint('core', (x, y, z, rgb) => { const depth = q.tipIn + a + (b - a) * (x - NA) / full, c = depth > EDGE && depth < FAR ? t : h; rgb[0] = c.r; rgb[1] = c.g; rgb[2] = c.b; });
        }
        // probe, pot, plug
        Bn.away(['pot', 'potcores'], q.pots === 0 || u < 5.02);
        if (q.pots) Bn.morph('potcores', (x, y, z, o) => { o[0] = x; o[1] = y; o[2] = z; if (q.pots < 2 && x > -116) o[1] = y - 400; }, 'p' + q.pots);
        const gl = q.gel * Math.max(0, q.depth - CAPS + 3); Bn.away('gel', gl < .5);
        if (gl >= .5) { const d2 = turn(-6), from = q.depth - gl; Bn.morph('gel', (x, y, z, o) => { O.place(O.go(E, d2, from), d2)(x * gl, y, z + 1.4, o); }, gl.toFixed(1) + '|' + q.depth); }
      },
      read(u, s) {
        const q = state(u, s), share = q.len ? Math.round(q.inL / q.len * 100) : 0, mg = Math.round(.47 * q.len * 1.05 * 10) / 10;
        const L_ = [['Springs', q.cocked ? `cocked, ${q.force.toFixed(0)} N each` : 'relaxed'], ['Energy per spring', `${(q.E * 1000).toFixed(0)} mJ`], ['Needle speed', `about ${q.v.toFixed(0)} m/s`], ['Coaxial tip', q.coax < 0 ? 'outside' : `${q.coax.toFixed(0)} mm deep`], ['Tumour in the notch', `${q.inL.toFixed(0)} of ${q.len.toFixed(0)} mm`, q.inL < .5 ? 'warn' : share >= 60 ? 'good' : '']];
        if (u >= 2.93) L_.push(['Core', q.len ? `about ${mg.toFixed(0)} mg` : 'none']);
        if (s.aim === 'deep' && u >= 2) L_.push(['Behind the lesion', q.depth + FIRED > MID + 26 ? 'tip in the portal branch' : 'vessel close', 'warn']);
        return L_;
      },
      rest: { kind: 'xray', name: 'Radiograph', at: [-150, -28, 0], size: 340, plain: true, text: 'the gun on the table: two springs, two needles' },
      watch: (u, s) => ({ kind: 'us', name: 'Ultrasound', at: [-9, -1.2, 0], u: [1, 0, 0], v: [0, -1, 0], radius: 56, angle: 58, depth: 114, mhz: 3.5, gain: -11, text: u < .5 ? 'the lesion and the planned way' : u > 6.9 ? 'the plugged track' : 'needle in the plane of the beam' }),
    },
  };
})();
