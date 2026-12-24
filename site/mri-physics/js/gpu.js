// Volumes of the patient on the graphics card, for projections of vessels.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/mri.mjs. Change it there, or in lessons-src/mri/edits.mjs.
// The stored patient on the graphics card (WebGL2): X-ray path lengths, reformats, projections, volume rendering, path tracing.
(function () {
  'use strict';
  const { patient, clamp, V: Q } = IL, cv = document.createElement('canvas'); let gl = null, failed = null; const progs = {}, vols = {}; let quad, tfTex = null, tfKey = '', acc = null;
  const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2D;
uniform sampler3D V; uniform vec3 O, N; uniform float s;
vec3 tc(vec3 p) { return ((p - O) / s + .5) / N; }
bool box(vec3 a, vec3 d, vec3 lo, vec3 hi, out float t0, out float t1) { vec3 i = 1. / d, x = (lo - a) * i, y = (hi - a) * i, m = min(x, y), M = max(x, y); t0 = max(max(m.x, m.y), max(m.z, 0.)); t1 = min(M.x, min(M.y, M.z)); return t1 > t0; }
`;
  // CT number at 70 keV from the stored densities plus contrast in arteries and veins
  const HU = `
uniform vec3 K; float hu(vec4 q) { float w = q.r * 1.59375, b = max(0., (q.g * 255. - 8.) / 120.); if (q.g > .985) b = 5.; if (K.z > .5 && b > .04) return -400.; return 1000. * (w + 1.355 * b - 1.) + q.b * K.x + q.a * K.y; }
`;
  const SRC = {
    vert: `#version 300 es
in vec2 p; out vec2 uv; void main() { uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`,
    paths: HEAD + `
in vec2 uv; out vec4 c; uniform vec3 S, D0, Du, Dv; uniform float par, tm, vel, dur; uniform int ang; uniform sampler3D A;
void main() {
  vec3 d = D0 + uv.x * Du + uv.y * Dv, a = S, r; if (par > .5) { r = normalize(S); a = d - r * 2000.; } else r = normalize(d - S); float t0, t1; vec3 lo = O, hi = O + (N - 1.) * s; c = vec4(0.); if (!box(a, r, lo, hi, t0, t1)) return; if (par < .5) t1 = min(t1, length(d - S)); int n = int(ceil((t1 - t0) / (s * .95))); if (n < 1) return; float h = (t1 - t0) / float(n); vec4 q, k = vec4(0.);
  for (int i = 0; i < n; i++) { vec3 x = tc(a + r * (t0 + (float(i) + .5) * h)); q = texture(V, x); float art = q.b; if (ang == 1 && q.b > .02) { float dist = texture(A, x).r * 1020.; if (dist < 1.) art = 0.; else { float u = tm - dist / vel; art *= smoothstep(-.12, .22, u) * (1. - smoothstep(dur, dur + .9, u)); } } k += vec4(q.r * 1.59375, q.g > .985 ? 7. : max(0., (q.g * 255. - 8.) / 120.), art, q.a); }
  c = k * h * .1;
}`,
    slab: HEAD + HU + `
in vec2 uv; out vec4 c; uniform vec3 P, U, W, T; uniform int mode, cnt;
void main() { vec3 p = P + uv.x * U + uv.y * W; float a = mode == 1 ? -1e4 : mode == 2 ? 1e4 : 0.; for (int i = 0; i < cnt; i++) { vec3 x = tc(p + T * ((float(i) + .5) / float(cnt) - .5)); float v = any(lessThan(x, vec3(0.))) || any(greaterThan(x, vec3(1.))) ? -1000. : hu(texture(V, x)); if (mode == 1) a = max(a, v); else if (mode == 2) a = min(a, v); else a += v / float(cnt); } c = vec4(a, 0., 0., 1.); }`,
    vr: HEAD + HU + `
in vec2 uv; out vec4 c; uniform vec3 E, R, Up, F, Lg, clo, chi, bg; uniform float asp, fov, sd, spec, stepf; uniform sampler2D TF; uniform int mode;
float rnd(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233)) + sd) * 43758.5453); }
float H(vec3 p) { return hu(texture(V, tc(p))); }
vec4 tf(float h) { return texture(TF, vec2((h + 1024.) / 4096., .5)); }
void main() {
  vec2 q = (uv * 2. - 1.) * vec2(asp, 1.) * fov; vec3 d = normalize(F + q.x * R + q.y * Up); float t0, t1; vec3 col = bg * (1. - .35 * length(uv - .5)); c = vec4(col, 1.); if (!box(E, d, clo, chi, t0, t1)) return;
  float h = s * stepf, t = t0 + h * rnd(gl_FragCoord.xy); if (mode > 0) { float m = mode == 1 ? -1e4 : 1e4; for (; t < t1; t += h) { float v = H(E + d * t); m = mode == 1 ? max(m, v) : min(m, v); } c = vec4(vec3(clamp((m - spec) / sd, 0., 1.)), 1.); return; }
  vec4 a = vec4(0.); for (int i = 0; i < 1400 && t < t1 && a.a < .985; i++, t += h) { vec3 p = E + d * t; float v = H(p); vec4 k = tf(v); if (k.a < .003) continue; float al = 1. - pow(1. - k.a, h / 1.5); float e = s * 1.7; vec3 g = vec3(H(p + vec3(e, 0, 0)) - H(p - vec3(e, 0, 0)), H(p + vec3(0, e, 0)) - H(p - vec3(0, e, 0)), H(p + vec3(0, 0, e)) - H(p - vec3(0, 0, e))); float glo = length(g); vec3 n = glo > 1e-3 ? -g / glo : -d; if (dot(n, d) > 0.) n = -n; float w = smoothstep(30., 260., glo), df = max(0., dot(n, Lg)), hl = pow(max(0., dot(n, normalize(Lg - d))), 28.); vec3 cc = k.rgb * mix(.85, .26 + .86 * df + .16 * max(0., dot(n, -d)), w) + spec * hl * w; a.rgb += (1. - a.a) * al * cc; a.a += (1. - a.a) * al; }
  c = vec4(mix(col, a.rgb / max(a.a, 1e-4), a.a), 1.);
}`,
    // one random light path per pixel and frame; frames are averaged
    cine: HEAD + HU + `
in vec2 uv; out vec4 c; uniform vec3 E, R, Up, F, Lg, clo, chi, bg; uniform float asp, fov, sd, dens, ap, foc; uniform sampler2D TF, prev; uniform float cnt; uvec2 z;
float rnd() { z = z * uvec2(1664525u, 22695477u) + uvec2(1013904223u, 1u); uint x = z.x ^ (z.y >> 13) ^ (z.x << 7); x ^= x >> 17; x *= 0xed5ad4bbu; x ^= x >> 11; return float(x >> 8) / 16777216.; }
float H(vec3 p) { return hu(texture(V, tc(p))); }
vec4 tf(float h) { return texture(TF, vec2((h + 1024.) / 4096., .5)); }
vec3 sky(vec3 d) { float up = dot(d, normalize(Lg)); return mix(vec3(.17, .21, .28), vec3(.78, .84, .95), smoothstep(-.6, 1., up)) * .85 + vec3(1.0, .93, .82) * 9. * smoothstep(.93, .985, up); }
bool hit(vec3 a, vec3 d, float tm, out float t) { t = 0.; for (int i = 0; i < 700; i++) { t += -log(1. - rnd()) / dens; if (t > tm) return false; if (rnd() < tf(H(a + d * t)).a) return true; } return false; }
vec3 cosine(vec3 n) { float a = 6.2831853 * rnd(), u = 2. * rnd() - 1., q = sqrt(1. - u * u); return normalize(n + vec3(q * cos(a), q * sin(a), u) * .999); }
vec3 ball() { float a = 6.2831853 * rnd(), u = 2. * rnd() - 1., q = sqrt(1. - u * u); return vec3(q * cos(a), q * sin(a), u); }
void main() {
  z = uvec2(gl_FragCoord.xy) * uvec2(1973u, 9277u) + uvec2(uint(cnt) * 26699u + 1u, uint(cnt) * 7919u + 3u); rnd(); rnd();
  vec2 q = ((gl_FragCoord.xy + vec2(rnd(), rnd()) - .5) / vec2(textureSize(prev, 0)) * 2. - 1.) * vec2(asp, 1.) * fov; vec3 d = normalize(F + q.x * R + q.y * Up), a = E; if (ap > 0.) { float r = ap * sqrt(rnd()), w = 6.2831853 * rnd(); vec3 fp = E + d * foc; a += (R * cos(w) + Up * sin(w)) * r; d = normalize(fp - a); }
  vec3 T = vec3(1.), L = vec3(0.); bool any_ = false;
  for (int b = 0; b < 5; b++) {
    float t0, t1, t; if (!box(a, d, clo, chi, t0, t1) || !hit(a + d * t0, d, t1 - t0, t)) { L += b == 0 ? bg * (1. - .35 * length(uv - .5)) : T * sky(d); break; }
    any_ = true; vec3 p = a + d * (t0 + t); float v = H(p); vec3 k = tf(v).rgb, e_ = vec3(s * 1.7), g = vec3(H(p + vec3(e_.x, 0, 0)) - H(p - vec3(e_.x, 0, 0)), H(p + vec3(0, e_.x, 0)) - H(p - vec3(0, e_.x, 0)), H(p + vec3(0, 0, e_.x)) - H(p - vec3(0, 0, e_.x))); float m = length(g); vec3 n = m > 1e-3 ? -g / m : -d; if (dot(n, d) > 0.) n = -n; bool surf = rnd() < smoothstep(40., 240., m);
    if (surf) { float fr = .04 + .96 * pow(1. - max(0., dot(n, -d)), 5.); if (rnd() < fr) { d = normalize(reflect(d, n) + ball() * .22); a = p + n * s * .9; continue; } d = cosine(n); a = p + n * s * .7; } else { d = ball(); a = p; } T *= k * k * .97;
    float w = max(T.r, max(T.g, T.b)); if (b > 1) { if (rnd() > w) break; T /= max(w, 1e-3); }
  }
  L = min(L, vec3(12.)); c = vec4(mix(texture(prev, uv).rgb, L, 1. / (cnt + 1.)), 1.);
}`,
    show: `#version 300 es
precision highp float; in vec2 uv; out vec4 c; uniform sampler2D T; void main() { vec3 x = texture(T, uv).rgb * 1.05; x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); c = vec4(pow(clamp(x, 0., 1.), vec3(1. / 2.2)), 1.); }`,
  };
  function init() {
    if (gl || failed) return !!gl; gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); if (!gl) { failed = 'This browser has no WebGL2, which the volume views need.'; return false; }
    if (!gl.getExtension('EXT_color_buffer_float')) { failed = 'This graphics card cannot render to floating-point images, which the X-ray and volume views need.'; gl = null; return false; } gl.getExtension('OES_texture_float_linear');
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); }); cv.addEventListener('webglcontextrestored', () => { gl = null; tfTex = null; tfKey = ''; acc = null; for (const k in progs) delete progs[k]; for (const k in vols) delete vols[k]; init(); if (App.onGpuReset) App.onGpuReset(); }); return true;
  }
  function prog(n) {
    if (progs[n]) return progs[n]; const p = gl.createProgram(); for (const [t, src] of [[gl.VERTEX_SHADER, SRC.vert], [gl.FRAGMENT_SHADER, SRC[n]]]) { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('Shader ' + n + ': ' + gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Program ' + n + ': ' + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; } return progs[n] = { p, u };
  }
  /** Set uniforms by name: numbers, vectors, and textures as { tex, dim }. */
  function use(n, o) { const P = prog(n); gl.useProgram(P.p); let unit = 0; for (const k in P.u) { const [l, t] = P.u[k], v = o[k]; if (v === undefined) continue; if (t === gl.FLOAT) gl.uniform1f(l, v); else if (t === gl.INT) gl.uniform1i(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(t === gl.SAMPLER_3D ? gl.TEXTURE_3D : gl.TEXTURE_2D, v); gl.uniform1i(l, unit++); } } }
  const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  function target(w, h, linear) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h, free() { gl.deleteTexture(t); gl.deleteFramebuffer(f); } }; }
  function tex3(n, fmt) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_3D, t); gl.texStorage3D(gl.TEXTURE_3D, 1, fmt, ...n); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, v); return t; }

  /**
   * Make sure the stored volume of a region holds this patient. Resolves when complete; onSlab is called as parts arrive.
   * o: { findings, erect, focus: z to build first, progress(p), onSlab() }
   */
  function volume(region, o = {}) {
    if (!init()) return Promise.reject(new Error(failed)); const opts = { findings: (o.findings || []).slice().sort(), erect: !!o.erect, region }, key = JSON.stringify(opts), G = patient.GRID[region]; let v = vols[region]; if (v && v.key === key) { v.subs.push(o); return v.ready; }
    if (!v) { v = vols[region] = { G, tex: tex3([G.nx, G.ny, G.nz], gl.RGBA8), lab: new Uint8Array(G.nx * G.ny * G.nz) }; } v.key = key; v.version = (v.version || 0) + 1; v.subs = [o]; v.arrival = null; v.done = 0; const me = v.version, dead = () => vols[region] !== v || v.version !== me;
    const step = region === 'trunk' ? 12 : 14, S = []; for (let k = 0; k < G.nz; k += step) S.push([k, Math.min(step, G.nz - k)]); const f = o.focus === undefined ? null : (o.focus - G.o[2]) / G.s; if (f !== null) S.sort((a, b) => Math.abs(a[0] + a[1] / 2 - f) - Math.abs(b[0] + b[1] / 2 - f));
    v.ready = Promise.all(S.map(([k0, nz]) => App.pool.run('patient.slab', { region, k0, nz, opts }, { pri: o.pri || -1, dead }).then(r => { if (!gl || dead()) throw App.STALE; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_3D, v.tex); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, k0, G.nx, G.ny, nz, gl.RGBA, gl.UNSIGNED_BYTE, r.rgba); v.lab.set(r.lab, k0 * G.nx * G.ny); v.done += nz; for (const q of v.subs) { if (q.progress) q.progress(v.done / G.nz); if (q.onSlab) q.onSlab(v.done / G.nz); } }))).then(() => v); return v.ready;
  }
  const base = v => ({ V: v.tex, O: v.G.o, N: [v.G.nx, v.G.ny, v.G.nz], s: v.G.s });
  function read(w, h, draw) { const T = target(w, h); gl.viewport(0, 0, w, h); draw(); const a = new Float32Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, a); T.free(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return a; }
  /**
   * Path lengths for every detector pixel: { Lw, Lb (g/cm2), La, Lv (cm of arterial and venous blood) }.
   * o: { region, S: source, D0: detector corner, Du, Dv: detector edges (all mm), w, h, angio: { t, vel, dur } }
   */
  function paths(o) {
    const v = vols[o.region || 'trunk'], n = o.w * o.h, g = o.angio, q = read(o.w, o.h, () => { use('paths', Object.assign(base(v), { S: o.S, D0: o.D0, Du: o.Du, Dv: o.Dv, par: o.parallel ? 1 : 0, ang: g ? 1 : 0, tm: g ? g.t : 0, vel: g ? g.vel : 1, dur: g ? g.dur : 1, A: v.arrival || v.tex })); tri(); });
    const out = { Lw: new Float32Array(n), Lb: new Float32Array(n), La: new Float32Array(n), Lv: new Float32Array(n) }; for (let i = 0; i < n; i++) { out.Lw[i] = q[i * 4]; out.Lb[i] = q[i * 4 + 1]; out.La[i] = q[i * 4 + 2]; out.Lv[i] = q[i * 4 + 3]; } return out;
  }
  /** Reformat: CT numbers on a plane, averaged, maximum or minimum over a thickness. o: { region, P: corner, U, W: edges, T: thickness vector, mode: 'mean'|'max'|'min', w, h, art, ven (HU) } */
  function slab(o) { const v = vols[o.region || 'trunk'], T = o.T || [0, 0, 0], L = Q.len(T), q = read(o.w, o.h, () => { use('slab', Object.assign(base(v), { P: o.P, U: o.U, W: o.W, T, K: [o.art || 0, o.ven || 0, o.nobone ? 1 : 0], mode: { mean: 0, max: 1, min: 2 }[o.mode || 'mean'], cnt: Math.max(1, Math.min(400, Math.ceil(L / v.G.s * 1.4))) })); tri(); }), out = new Float32Array(o.w * o.h); for (let i = 0; i < out.length; i++) out[i] = q[i * 4]; return out; }
  /** Distance along the arteries from a starting point, stored for contrast arrival. */
  async function arrival(region, seed, block) { const v = vols[region], key = seed.join() + JSON.stringify(block || 0); if (v.arrival && v.arrKey === key) return; const G = v.G, r = await App.pool.run('jobs.arrival', { lab: v.lab, nx: G.nx, ny: G.ny, nz: G.nz, s: G.s, seed: seed.map((x, i) => Math.round((x - G.o[i]) / G.s)), block: block && block.map(q => q.map((x, i) => Math.round((x - G.o[i >> 1]) / G.s))) }, { pri: 2 }); if (vols[region] !== v) return; if (!v.arrTex) v.arrTex = tex3([G.nx, G.ny, G.nz], gl.R8); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_3D, v.arrTex); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, G.nx, G.ny, G.nz, gl.RED, gl.UNSIGNED_BYTE, r); v.arrival = v.arrTex; v.arrKey = key; }

  /** Transfer function from points [[HU, r, g, b, opacity], ...], all 0..1 (opacity per 1.5 mm). */
  function transfer(points) { const key = JSON.stringify(points); if (key === tfKey) return; tfKey = key; const n = 1024, a = new Uint8Array(n * 4), p = points.slice().sort((x, y) => x[0] - y[0]); for (let i = 0; i < n; i++) { const hu = i / (n - 1) * 4096 - 1024; let j = 0; while (j < p.length - 2 && p[j + 1][0] < hu) j++; const u = clamp((hu - p[j][0]) / (p[j + 1][0] - p[j][0] || 1), 0, 1); for (let c = 0; c < 4; c++) a[i * 4 + c] = clamp((p[j][c + 1] + (p[j + 1][c + 1] - p[j][c + 1]) * u) * 255, 0, 255); } if (!tfTex) { tfTex = gl.createTexture(); } gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, tfTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, a); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
  /**
   * Draw a 3D view into the hidden canvas and copy it to g (2D context) at w x h device pixels.
   * o: { region, eye, at, up, fov (deg), tf, mode: 'vr'|'mip'|'minip'|'cine', art, ven, light, clip: [lo, hi], bg, wc, ww, step, spec, frame (0 restarts the average), density }
   */
  function view(g, w, h, o) {
    const v = vols[o.region || 'trunk'], G = v.G, F = Q.norm(Q.sub(o.at, o.eye)), R = Q.norm(Q.cross(F, o.up || [0, 0, 1])), Up = Q.cross(R, F), lo = G.o, hi = [0, 1, 2].map(i => G.o[i] + (([G.nx, G.ny, G.nz])[i] - 1) * G.s); if (o.tf) transfer(o.tf);
    const lg = o.light || [-.45, .75, .55], L = Q.norm(Q.add(Q.add(Q.mul(R, lg[0]), Q.mul(Up, lg[1])), Q.mul(F, -lg[2]))), u = Object.assign(base(v), { E: o.eye, R, Up, F, Lg: L, clo: o.clip ? o.clip[0].map((x, i) => Math.max(x, lo[i])) : lo, chi: o.clip ? o.clip[1].map((x, i) => Math.min(x, hi[i])) : hi, bg: o.bg || [.055, .11, .17], asp: w / h, fov: Math.tan((o.fov || 28) * Math.PI / 360), K: [o.art || 0, o.ven || 0, o.nobone ? 1 : 0], TF: tfTex });
    if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
    if (o.mode === 'cine') {
      if (!acc || acc[0].w !== w || acc[0].h !== h) { if (acc) acc.forEach(t => t.free()); acc = [target(w, h), target(w, h)]; } const [a, b] = acc; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, w, h); use('cine', Object.assign(u, { prev: a.t, cnt: o.frame, sd: o.frame, dens: o.density || .9, ap: o.aperture || 0, foc: Q.len(Q.sub(o.at, o.eye)) })); tri(); acc.reverse(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, cv.height - h, w, h); use('show', { T: b.t }); tri();
    } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, cv.height - h, w, h); const m = o.mode === 'mip' ? 1 : o.mode === 'minip' ? 2 : 0; use('vr', Object.assign(u, { sd: m ? o.ww : (o.seed || 0), spec: m ? o.wc - o.ww / 2 : (o.spec === undefined ? .22 : o.spec), stepf: o.step || .8, mode: m })); tri(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0, w, h, 0, 0, w, h);
  }
  App.gpu = { init, get error() { return init() ? null : failed; }, volume, vols, paths, slab, arrival, view, get gl() { return gl; }, info() { init(); if (!gl) return 'none'; const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; } };
})();
