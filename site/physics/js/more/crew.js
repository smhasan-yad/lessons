// People who work with radiation, for the labs: protective clothing as clickable parts, and a body to wear it.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const T3 = App.THREE, { P2 } = Kit;
  /** Apron, collar, badge and glasses in a machine kit. Millimetres, floor at y = 0, facing -z, left hand at -x. o: { frame, n: ending for a second person, wear: [...] } */
  App.crew = function (K, { frame, n = '', wear = ['apron', 'collar', 'badge', 'glasses'], color = '#2b4f80' } = {}) {
    const o = { sys: 'lab', frame, cut: false }, M = 'rubber' + color, has = k => wear.includes(k);
    if (has('apron')) K.part('lab.apron' + n, { ...o, pin: [-120, 1000, -150] }, p => { p.loft(M, [[1478, 128, 74, 2.6], [1452, 158, 100, 2.8], [1380, 166, 124, 3], [1260, 164, 136, 3], [1130, 160, 136, 2.8], [1010, 190, 148, 2.8], [820, 204, 156, 2.8], [610, 222, 168, 2.8]], { t: 7, seg: 96, steps: 60, at: [0, 0, 4] }); p.loft('rubber#1b3250', [[1118, 168, 144, 2.8], [1072, 176, 147, 2.8]], { t: 6, seg: 96, at: [0, 0, 4] }); p.box('plastic#c9d3dc', [44, 34, 8], [0, 1095, -144], { r: 4 }); p.box('rubber#24446f', [120, 130, 5], [-92, 940, -146], { r: 3, rot: [-3, 6, 0] }); });
    if (has('collar')) K.part('lab.collar' + n, { ...o, pin: [-60, 1510, -80] }, p => p.loft(M, [[1536, 74, 78, 2], [1512, 84, 86, 2], [1484, 108, 98, 2.2], [1470, 118, 102, 2.3]], { t: 6, seg: 80, at: [0, 0, 0] }));
    if (has('badge')) K.part('lab.badge' + n, { ...o, pin: [-66, 1402, -128] }, p => { p.box('plastic#ffe14d', [30, 46, 8], [-66, 1400, -124], { r: 3 }); p.box('black', [16, 16, 3], [-66, 1405, -129], { r: 1.5 }); });
    if (has('glasses')) K.part('lab.glasses' + n, { ...o, pin: [-40, 1646, -104] }, p => { for (const s of [-1, 1]) { p.ext('black', P2.round(P2.rect(60, 46), 14, 5), 6, [s * 34, 1640, -104], { b: 1.5, holes: [P2.round(P2.rect(50, 36), 11, 5)], rot: [0, s * 9, 0] }); p.ext('tint#a9c4b4', P2.round(P2.rect(50, 36), 11, 5), 4, [s * 34, 1640, -104], { b: .4, rot: [0, s * 9, 0] }); p.pipe('black', [[s * 64, 1650, -98], [s * 80, 1650, -60], [s * 82, 1648, 0], [s * 76, 1626, 22]], 3.2, { n: 24 }); p.box('acrylic#b9d0c4', [2, 34, 40], [s * 76, 1640, -76], { r: 1 }); } p.pipe('black', [[-8, 1648, -108], [0, 1652, -112], [8, 1648, -108]], 3, { n: 8 }); });
  };
  /** The body that wears them, standing. Returns a promise of the mesh; add it with sc.ride(frame, mesh). */
  App.crewBody = (step = 9, look = {}) => App.body.skin('down', step).then(g => { const m = new T3.Mesh(g, App.ghost(look.color || '#cfe3f5', { base: .4, rim: .55, solid: true, ...look })); m.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(new T3.Vector3(-1, 0, 0), new T3.Vector3(0, 0, 1), new T3.Vector3(0, 1, 0))); return m; });
})();
