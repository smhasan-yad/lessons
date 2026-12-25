/* The angiography room of the run simulator, in 3D: the C-arm stands where the sliders put it, the patient of the 3D anatomy lies on the table,
   the injected contrast lights up in the vessels while the run plays, and the screen in the room shows the run itself.
   Uses the C-arm of assets/bench (models/carm.js). Room: millimetres, floor y = 0, head of the table at -x, viewer at +z.
   Patient (3D anatomy): centimetres, x to the patient's left, y to the head, z to the front; lying on the back that is room -z, -x and +y. */
(function(){
"use strict";
const ISO = 1030, SRC = -780, IMG = 346, BACK = 916;     // isocentre above the floor, focus and detector on the axis of the beam, top of the mattress
const SKIP = new Set(["racks","doors","chill","shield","skirt"]), RIDE = ["mattress","top","tcarr","tctl"];   // left out; parts of the table that float with the patient
const D = Math.PI/180, esc = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/** sim: { segs, tube, conc(t, out), film: canvas, axis(): unit vector from the patient to the detector, field(): centre of the field, aim(lao, cranial), state(): {t, clock, f, F, fps, playing, lao, cra, rate, vol, hr ...} } */
function mount(host, sim){
  let B = null, dead = false, G = null, last = {}, glow = null, out = null, cv = null, tex = null, wall = null, card = null, shown = "";
  host.innerHTML = `<img class="rm-pic" src="../assets/posters/carm.webp" alt="" width="800" height="600"><p class="rm-msg" role="status">Loading the room…</p>`;
  const api = {angle, field, frame, close, ready:false, get bench(){ return B; }, get wall(){ return cv; }};

  (async ()=>{
    try {
      await RdyBench.engine(); await RdyBench.model("carm"); if (dead) return; RdyBench.close && RdyBench.close();
      const base = MACHINES.carm, def = {...base, id:"room", unit:1, view:{dir:[.62,.3,1], fill:1.02, list:["carm","table"]}, cut:null, flows:[],
        build(K){ const k = Object.create(K); k.part = (id, o, fn)=>SKIP.has(id) ? null : K.part(id, id === "rails" ? {...o, frame:"gan"} : o, fn); base.build.call({...base, cran:0, ends:base.ends}, k); }};
      host.innerHTML = `<div class="rm-bench" role="application" tabindex="0" aria-label="The angiography room in 3D. Drag to turn, scroll to zoom, press a part for its name."></div><div class="rm-pad" aria-hidden="true" title="Drag to swing the C-arm"><i class="t">Cranial</i><i class="b">Caudal</i><i class="l">RAO</i><i class="r">LAO</i><b></b><span></span></div><div class="rm-card" hidden></div>`; stick(host.querySelector(".rm-pad"));
      const el = host.querySelector(".rm-bench"); card = host.querySelector(".rm-card");
      B = new Bench(el, {name:id=>nameOf(id), onPick:pick, tick});
      if (!B.r) { host.innerHTML = `<img class="rm-pic" src="../assets/posters/carm.webp" alt="" width="800" height="600"><p class="rm-msg">The room needs WebGL. The simulator works without it.</p>`; B = null; return; }
      Bench.theme({accent:"#ffe14d", hover:"#dce8f3", floor:getComputedStyle(host).getPropertyValue("--floor").trim() || "#6f8aa6"});
      B.load(def); patient(); screen(); last = {}; cur = null; angle(); api.ready = true;
    } catch(e) { console.error(e); host.innerHTML = `<p class="rm-msg">The room did not load: ${esc(e.message)}</p>`; }
  })();

  const words = id => (window.WORDS && WORDS.carm && WORDS.carm.p[id]) || null, twin = id => { const a = B && B.by.get(id); return a && a.o.twin && a.o.twin !== true ? a.o.twin : id; };
  const nameOf = id => (words(twin(id)) || {n:id}).n;
  function pick(id){ const w = id && words(twin(id)); B.set({sel: w ? id : null}); card.hidden = !w; if (!w) return;
    card.innerHTML = `<b>${esc(w.n)}</b><p>${esc(String(w.w || "").replace(/\*\*|\[\[|\]\]/g, "").replace(/\|[^ ]*/g, ""))}</p><p class="row"><a href="../take-apart/#carm?part=${encodeURIComponent(twin(id))}">See it in the C-arm</a><button type="button" aria-label="Close">Close</button></p>`; card.querySelector("button").onclick = ()=>pick(null); }

  /* ---------- the patient ---------- */
  const at = (p, o)=>o.set(-p[1]*10, p[2]*10 + 113, -p[0]*10);      // anatomy to room, back at 0
  function turn(geo){ const q = geo.attributes.position, v = new THREE.Vector3(); for (let i=0;i<q.count;i++){ at([q.getX(i), q.getY(i), q.getZ(i)], v); q.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; }
  function patient(){
    G = new THREE.Group(); G.position.y = BACK; B.root.add(G); const F = Kit.sdf, W = (L, r)=>F.way(L.map(([x,y,z])=>{ const v = at([x,y,z], new THREE.Vector3()); return [v.x,v.y,v.z]; }), r);
    /* skin round the bones: trunk of two rounded columns, arms at the sides, legs, neck and head */
    const lerp = (...a)=>s=>{ const u = s*(a.length-1), i = Math.min(a.length-2, Math.floor(u)), f = u-i, e = f*f*(3-2*f); return 10*(a[i] + (a[i+1]-a[i])*e); }, both = f=>[f(1), f(-1)];
    const L = [...both(s=>W([[s*5.2,43,0],[s*6.2,30,1],[s*5.4,14,1.2],[s*6.2,0,.4],[s*7,-10,.2]], lerp(8.4,11.2,11,10.6,10.4,10.2))),
      ...both(s=>W([[s*7.6,-8,0],[s*9.4,-28,.4],[s*8,-50,-.4],[s*7.9,-66,-1.6],[s*8,-88,-2.2]], lerp(10,9.2,7.2,6,6.2,4.2,3.8))), ...both(s=>W([[s*8,-90,-3.4],[s*8.4,-92.5,4],[s*9.2,-94,12.5]], lerp(4.2,4.2,3.2,2.2))),
      ...both(s=>W([[s*13.6,42,-.8],[s*19,27,-.6],[s*22.4,13,-.2],[s*24.6,0,.4],[s*26,-11,.6],[s*26.8,-19,1.4],[s*27.2,-26,2.2]], lerp(5.8,5.4,5,4.9,4.2,3.4,3.8,3.4,2)))];
    const skin = Kit.geometry(Kit.G.field(F.or(34, ...L, W([[0,40,0],[0,52,1.4]], lerp(7.2,6.4)), W([[0,56,2.2],[0,64,2],[0,68,1.6]], lerp(6.6,8.6,8.4,7.6))), 17));
    const shell = new THREE.Mesh(skin, IR3D.ghost(0xc4d8ea, .62)); shell.renderOrder = 8; G.add(shell);
    const shade = new THREE.Mesh(skin, new THREE.MeshBasicMaterial({colorWrite:false, depthWrite:false})); shade.castShadow = true; G.add(shade);
    if (window.IR_ANAT) { const add = (g, m, o)=>{ const list = IR_ANAT.meshes.filter(q=>q.g === g).map(q=>turn(IR3D.decodeMesh(q))); if (!list.length) return; const x = new THREE.Mesh(join(list), m); x.renderOrder = o; G.add(x); }; add("bone", IR3D.ghost(0xf2ead9, .5), 5); add("organ", IR3D.ghost(0xd99a7a, .2), 4); }
    /* vessels: one solid for all of them; a second one, a little wider, holds only light and is painted from the concentration */
    const {segs} = sim, n = 7, P = [], I = [], C = [], own = []; const a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Vector3(), Y = new THREE.Vector3(0,1,0), X = new THREE.Vector3(1,0,0);
    segs.forEach((s, i)=>{ if (s.skip) return; at([s.a.x,s.a.y,s.a.z], a); at([s.b.x,s.b.y,s.b.z], b); t.subVectors(b, a); if (t.lengthSq() < 1e-6) return; t.normalize(); u.crossVectors(t, Math.abs(t.y) > .9 ? X : Y).normalize(); w.crossVectors(t, u); const r = Math.max(s.arb ? .55 : 1.1, s.r*10), k0 = P.length/3, col = s.v.sys === "art" ? [.42,.045,.05] : s.v.sys === "portal" ? [.2,.07,.4] : [.05,.12,.42];
      for (const c of [a, b]) for (let j=0;j<n;j++){ const f = j/n*2*Math.PI; q.copy(c).addScaledVector(u, Math.cos(f)*r).addScaledVector(w, Math.sin(f)*r); P.push(q.x, q.y, q.z); C.push(...col); own.push(i); }
      for (let j=0;j<n;j++){ const j1 = (j+1)%n; I.push(k0+j, k0+n+j, k0+j1, k0+j1, k0+n+j, k0+n+j1); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals();
    const tree = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({vertexColors:true, roughness:.45, metalness:0, side:THREE.DoubleSide, envMapIntensity:.7})); tree.renderOrder = 1; G.add(tree);
    const g2 = new THREE.BufferGeometry(), wide = new Float32Array(P.length), N = geo.attributes.normal.array; for (let i=0;i<P.length;i++) wide[i] = P[i] + N[i]*.7; g2.setAttribute("position", new THREE.BufferAttribute(wide, 3)); g2.setAttribute("color", new THREE.BufferAttribute(new Float32Array(P.length), 3)); g2.setIndex(geo.index);
    glow = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({vertexColors:true, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, depthTest:false})); glow.renderOrder = 9; glow.visible = false; glow.userData.own = own; G.add(glow); out = new Float32Array(segs.length);
    /* arm boards */
    const board = new THREE.Mesh(new THREE.BoxGeometry(620, 9, 640), Kit.mat ? Kit.mat("carbon") : new THREE.MeshStandardMaterial({color:0x20262c, roughness:.5})); board.position.set(-60, -52, 0); board.castShadow = board.receiveShadow = true; G.add(board);
  }
  function join(list){ let n = 0, m = 0; list.forEach(g=>{ n += g.attributes.position.count; m += g.index.count; }); const P = new Float32Array(n*3), N = new Float32Array(n*3), I = new Uint32Array(m); let a = 0, b = 0;
    list.forEach(g=>{ P.set(g.attributes.position.array, a*3); N.set(g.attributes.normal.array, a*3); const x = g.index.array; for (let i=0;i<x.length;i++) I[b+i] = x[i] + a; a += g.attributes.position.count; b += x.length; g.dispose(); });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; }

  /* ---------- the screen in the room shows the film ---------- */
  function screen(){
    const m = B.by.get("monitor").meshes.find(x=>x.material.map); if (!m) return; const uv = m.geometry.attributes.uv; let a = 1, b = 0, c = 1, d = 0; for (let i=0;i<uv.count;i++){ a = Math.min(a, uv.getX(i)); b = Math.max(b, uv.getX(i)); c = Math.min(c, uv.getY(i)); d = Math.max(d, uv.getY(i)); }
    for (let i=0;i<uv.count;i++) uv.setXY(i, (uv.getX(i)-a)/(b-a), (uv.getY(i)-c)/(d-c)); uv.needsUpdate = true;
    cv = document.createElement("canvas"); cv.width = 1240; cv.height = 700; tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({map:tex}); m.material = mat; m.userData.mat = mat; m.onBeforeRender = ()=>{}; frame(true); }
  function frame(force){
    if (!cv) return; const s = sim.state(), g = cv.getContext("2d"), key = [s.f, s.name, s.lao, s.cra, s.runs, s.view].join(); if (!force && key === shown) return; shown = key;
    g.fillStyle = "#05080c"; g.fillRect(0, 0, 1240, 700); g.drawImage(sim.film, 12, 44, 640, 640); if (!wall || s.f === s.peak) { wall = wall || document.createElement("canvas"); wall.width = wall.height = 300; wall.getContext("2d").drawImage(sim.film, 0, 0, 300, 300); } g.drawImage(wall, 668, 44, 300, 300); g.fillStyle = "#0d1620"; g.fillRect(668, 360, 300, 324); g.fillRect(984, 44, 244, 640);
    g.fillStyle = "#dce8f3"; g.font = "600 20px Inter, Segoe UI, sans-serif"; g.fillText("Live", 16, 30); g.fillText("Reference", 672, 30); g.fillText("Run", 990, 30);
    [["Injection", s.rate, "mL/s"], ["Volume", s.vol, "mL"], ["Time", s.t.toFixed(1), "s"], ["Pictures", s.f + 1, "of " + s.F]].forEach(([a, b, c], i)=>{ const y = 92 + i*146; g.fillStyle = "#93a9c0"; g.font = "500 22px Inter, Segoe UI, sans-serif"; g.fillText(a, 998, y); g.fillStyle = "#fff"; g.font = "700 46px Inter, Segoe UI, sans-serif"; g.fillText(String(b), 998, y + 52); g.fillStyle = "#93a9c0"; g.font = "500 22px Inter, Segoe UI, sans-serif"; g.fillText(c, 1118, y + 52); });
    g.fillStyle = "#93a9c0"; g.font = "500 22px Inter, Segoe UI, sans-serif"; g.fillText("View", 684, 400); g.fillStyle = "#fff"; g.font = "700 38px Inter, Segoe UI, sans-serif"; g.fillText(tilt(s.lao, "LAO", "RAO", "AP"), 684, 446); g.fillText(tilt(s.cra, "Cranial", "Caudal", "No tilt"), 684, 496); g.fillStyle = "#93a9c0"; g.font = "500 22px Inter, Segoe UI, sans-serif"; g.fillText("Patient, " + s.hr + " per minute", 684, 560);
    g.strokeStyle = "#54d98c"; g.lineWidth = 3; g.beginPath(); for (let i=0;i<=270;i++){ const p = (i/90)%1, z = (m, w, h)=>h*Math.exp(-(((p-m)/w)**2)), y = 640 - (z(.16,.03,7) - z(.27,.012,8) + z(.3,.014,52) - z(.335,.012,14) + z(.56,.05,12)); i ? g.lineTo(684+i, y) : g.moveTo(684, y); } g.stroke();
    tex.needsUpdate = true; if (B) B.touch(); }
  const tilt = (v, p, n, o)=>v ? `${v > 0 ? p : n} ${Math.abs(v)}°` : o;

  /* ---------- placing: the gantry turns, the table floats so that the field lies in the beam ---------- */
  let cur = null, goal = null, side = 0;
  function field(){ angle(); }
  function angle(){
    const s = sim.state(), d = host.querySelector(".rm-pad"); if (d) { d.querySelector("b").style.transform = `translate(${s.lao/45*46}px, ${-s.cra/35*34}px)`; d.querySelector("span").textContent = [tilt(s.lao, "LAO", "RAO", "AP"), s.cra ? tilt(s.cra, "cranial", "caudal", "") : ""].filter(Boolean).join(", "); }
    if (!B || !G) return; const f = sim.field(), sd = f.y < -14 ? -90 : 0;
    /* direction of the detector in the room, split into the turn of the pivot and the slide of the C. The stand is at the head, or at the patient's left for pelvis and legs. */
    const z = sim.axis(), v = new THREE.Vector3(-z.y, z.z, -z.x).applyAxisAngle(new THREE.Vector3(0,1,0), -sd*D);
    goal = {roll: Math.atan2(v.z, v.y), slide: Math.asin(Math.max(-1, Math.min(1, -v.x))), x: f.y*10, z: f.x*10};
    if (sd !== side || !cur) { side = sd; cur = {...goal}; stand(); cables(); view(); } else if (matchMedia("(prefers-reduced-motion: reduce)").matches) { cur = {...goal}; stand(); cables(); }
    B.dirty = true; frame(true); }
  function stand(){
    const F = B.frames, Q = (x, y, z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "YXZ")), t = side*D; F.gan.g.quaternion.copy(Q(0, t, 0)); F.arm.g.quaternion.copy(Q(cur.roll, t, 0)); F.c.g.quaternion.copy(Q(cur.roll, t, cur.slide));
    G.position.set(cur.x, BACK, cur.z); B.shift(RIDE, [cur.x - 150, 0, cur.z]); B.touch(true); }
  function cables(){ const cran = Math.round(cur.slide/D); if (last.cran === cran) return; last.cran = cran; B.rebuild(["cables"], k=>MACHINES.carm.build.call({...MACHINES.carm, cran}, k)); }
  function glide(dt){ if (!goal || !cur) return 0; let far = 0; const k = 1 - Math.exp(-dt*6); for (const n in goal) { const d = goal[n] - cur[n], e = n === "x" || n === "z" ? .5 : .002; if (Math.abs(d) < e) { if (d) { cur[n] = goal[n]; far = Math.max(far, 1); } } else { cur[n] += d*k; far = 2; } } if (!far) return 0; stand(); if (far < 2) cables(); return 2; }
  /** Where the camera stands: only at the start and when the stand moves to the other side; after that the reader turns the room. */
  function view(){ const c = new THREE.Vector3(side ? 60 : 130, 1080, side ? -160 : -60), dir = new THREE.Vector3(...(side ? [.75,.42,1] : [.62,.3,1])).normalize(), d = 1180/Math.tan(B.cam.fov*D/2)/Math.min(1, B.cam.aspect/1.2);
    B.auto = false; B.ctl.maxDistance = 9000; B.ctl.target.copy(c); B.cam.position.copy(c).addScaledVector(dir, d); B.dirty = true; }
  /** The small pad: both angles at once, laid out like the film (patient's left at the right). */
  function stick(el){ const put = e=>{ const r = el.getBoundingClientRect(), q = (v, m)=>{ v = Math.round(Math.max(-1, Math.min(1, v))*m); return Math.abs(v) < 3 ? 0 : v; }; sim.aim(q(((e.clientX - r.left)/r.width*2 - 1)*1.18, 45), q((1 - (e.clientY - r.top)/r.height*2)*1.3, 35)); };
    el.onpointerdown = e=>{ el.setPointerCapture(e.pointerId); el.classList.add("on"); put(e); e.preventDefault(); }; el.onpointermove = e=>{ if (el.hasPointerCapture(e.pointerId)) put(e); }; el.onpointerup = el.onpointercancel = ()=>el.classList.remove("on"); }

  /* ---------- while the run plays ---------- */
  let was = -1;
  function tick(now, dt){
    if (!glow) return 0; const moved = glide(dt), s = sim.state(), on = s.playing || s.f > 0; for (const b of B.beams) b.m.visible = b.o.run && s.playing && (s.t*s.fps)%1 < .45; const t = s.clock; if (t === was) return moved; was = t; glow.visible = on; if (!on) return moved || 1;
    sim.conc(t, out); const c = glow.geometry.attributes.color, own = glow.userData.own, A = c.array; for (let i=0;i<own.length;i++){ const k = Math.min(1, out[own[i]]*1.5), v = k*k*(3-2*k); A[3*i] = v*1.5; A[3*i+1] = v*1.12; A[3*i+2] = v*.42; } c.needsUpdate = true; return moved || 1; }
  function close(){ dead = true; if (tex) tex.dispose(); if (B) { B.dispose(); B = null; } host.innerHTML = ""; }
  return api;
}
window.IRRoom = {mount};
})();
