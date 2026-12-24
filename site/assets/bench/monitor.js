// The monitor beside the bench: what fluoroscopy, DSA, CT or ultrasound shows of the very model that stands on the bench.
// Nothing is drawn by hand. Every solid of the kit is closed, so its faces can be counted:
//   X-ray   along each ray, distance to the back faces minus distance to the front faces = millimetres of material. Times attenuation, summed, exp(-x), then blur, scatter and noise.
//   Section for each point of a plane, back faces minus front faces beyond it = 1 inside a solid, 0 outside. This gives a map of tissues, from which CT numbers or echoes are made.
// Attenuation is for 55 keV, worked out from the NIST tables (XrayMassCoef) and the density of each material.
//   own     a picture that the model computes by itself: S.draw(context, width, height, seed, bench). It must depend on what stands on the bench only.
//   const M = new Monitor(bench, element, { kind: 'xray', dir: [0, 0, 1], at: [0, 0, 0], size: 120 })      M.tick(now) in every frame, M.set({...}), M.dispose()
(function () {
  'use strict';
  const T3 = window.THREE, S = Kit.surfaces, V = (a = [0, 0, 0]) => new T3.Vector3(...a);

  // ---------- what the materials are ----------
  // tissue classes, the first that applies wins:   CT number, noise-free echo strength, impedance (MRayl), attenuation (dB/cm/MHz)
  const CLS = { none: [-1000, 0, 1.5, .02], metal: [3000, .5, 8, 30], gas: [-900, .0, .05, 40], bone: [900, .35, 5.2, 12], calcium: [600, .5, 3.4, 8], plastic: [180, .3, 2.3, 4], cartilage: [90, .035, 1.7, .9], wall: [55, 1.25, 1.72, .8], fluid: [18, .004, 1.6, .05], clot: [62, .3, 1.63, .3], lesion: [48, .26, 1.655, .6], organ: [58, .5, 1.65, .5], medulla: [34, .2, 1.635, .45], muscle: [55, .34, 1.68, .75], fat: [-100, .62, 1.42, .5], skin: [40, 1.0, 1.72, .9] };
  const ORDER = Object.keys(CLS);
  // surface: [attenuation per mm at 55 keV, tissue class, water-soluble contrast?]    lung and air lie inside a body, so they count as what is missing there
  const M = Kit.physics = {
    skin: [.0228, 'skin'], fat: [.0194, 'fat'], muscle: [.0229, 'muscle'], fascia: [.0232, 'wall'], artery: [.0228, 'wall'], intima: [.0228, 'wall'], vein: [.0228, 'wall'], veinin: [.0228, 'wall'], portal: [.0228, 'wall'], bone: [.0697, 'bone'], spongy: [.0315, 'bone'], cartilage: [.0236, 'cartilage'], marrow: [.0215, 'fat'], liver: [.0229, 'organ'], kidney: [.0227, 'organ'], medulla: [.0226, 'medulla'], bowel: [.0226, 'wall'], mucosa: [.0227, 'wall'], bile: [.0224, 'wall'], lung: [-.0165, 'gas'], air: [-.0224, 'gas'], blooded: [.0226, 'fluid'], veined: [.0226, 'fluid'], nerve: [.0225, 'wall'], brown: [.0205, 'fat'], stone: [.075, 'calcium'],
    plaque: [.0232, 'clot'], calcium: [.062, 'calcium'], clot: [.0231, 'clot'], tumour: [.0228, 'lesion'], pus: [.0225, 'lesion'], blood: [.0226, 'fluid'], contrast: [.309, 'fluid', 1], saline: [.0217, 'fluid'], urine: [.0218, 'fluid'],
    nitinol: [.960, 'metal'], cobalt: [1.856, 'metal'], platinum: [11.66, 'metal'], steel: [1.188, 'metal'], stain: [1.188, 'metal'], stainz: [1.188, 'metal'], dark: [1.188, 'metal'], chrome: [1.188, 'metal'], zinc: [1.7, 'metal'], turned: [1.188, 'metal'], turnedx: [1.188, 'metal'], turnedz: [1.188, 'metal'], cast: [.0858, 'metal'], alu: [.0858, 'metal'], alux: [.0858, 'metal'], aluz: [.0858, 'metal'], anod: [.0858, 'metal'], tungsten: [8.974, 'metal'], tungstenx: [8.974, 'metal'], tzm: [3.2, 'metal'], tzmx: [3.2, 'metal'], lead: [7.1, 'metal'], copper: [1.808, 'metal'], copperb: [1.808, 'metal'], brass: [1.75, 'metal'], gold: [10.94, 'metal'], silver: [7.66, 'metal'], solder: [5, 'metal'], wirex: [1.3, 'metal'], wirey: [1.3, 'metal'], wirez: [1.3, 'metal'], scz: [1.2, 'metal'],
    ptfe: [.0439, 'plastic'], eptfe: [.018, 'plastic'], nylon: [.0223, 'plastic'], pebax: [.18, 'plastic'], hydro: [.35, 'plastic'], dacron: [.024, 'plastic'], silicone: [.045, 'plastic'], pvc: [.05, 'plastic'], rubber: [.03, 'plastic'], ceramic: [.11, 'bone'], glass: [.06, 'plastic'], leadglass: [.9, 'plastic'], graphite: [.032, 'plastic'], titanium: [.430, 'metal'], phosphor: [.6, 'plastic'], crystal: [.8, 'plastic'], pzt: [3, 'metal'], gel: [.0217, 'fluid'], oil: [.02, 'fluid'], helium: [0, 'gas'], acrylic: [.025, 'plastic'],
  };
  if (!S.titanium) S.titanium = ['#a9a7a3', .34, 1, 'grain', 1.4, .18, .008];
  const phys = n => M[n] || [.0225, 'plastic'];

  // ---------- shaders ----------
  const COUNT = `varying vec3 vW;void main(){vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`;
  const add = o => new T3.ShaderMaterial(Object.assign({ vertexShader: COUNT, side: T3.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: T3.CustomBlending, blendEquation: T3.AddEquation, blendSrc: T3.OneFactor, blendDst: T3.OneFactor, blendSrcAlpha: T3.OneFactor, blendDstAlpha: T3.OneFactor }, o));
  const rayMat = () => add({ uniforms: { mu: { value: 0 }, src: { value: V() }, d0: { value: 0 }, ch: { value: new T3.Vector4(1, 0, 0, 0) } }, fragmentShader: `uniform float mu,d0;uniform vec3 src;uniform vec4 ch;varying vec3 vW;void main(){float d=distance(vW,src)-d0;gl_FragColor=ch*(gl_FrontFacing?-d:d)*mu;}` });
  const secMat = () => add({ uniforms: { w: { value: new T3.Vector4() } }, fragmentShader: `uniform vec4 w;varying vec3 vW;void main(){gl_FragColor=gl_FrontFacing?-w:w;}` });
  const quad = new T3.Mesh(new T3.PlaneGeometry(2, 2)), qs = new T3.Scene(), qc = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
  const RND = `float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec2 gauss2(vec3 p){float a=sqrt(-2.*log(max(h13(p),1e-4))),b=6.2832*h13(p+vec3(17.1,5.3,29.7));return a*vec2(cos(b),sin(b));}`;
  const pass = (fs, u) => new T3.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), vertexShader: 'varying vec2 uv_;void main(){uv_=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 uv_;' + RND + fs, depthTest: false, depthWrite: false });
  // the class map packs four classes into each channel, in steps of 6
  const wOf = c => { const i = ORDER.indexOf(c), w = [0, 0, 0, 0]; w[i >> 2] = Math.pow(6, i & 3); return new T3.Vector4(...w); };
  const DECODE = `int cls(vec4 t){for(int k=0;k<4;k++){float v=floor((k==0?t.x:k==1?t.y:k==2?t.z:t.w)+.5);for(int j=0;j<4;j++){float d=mod(v,6.);v=floor(v/6.);if(d>.5)return k*4+j;}}return 0;}`;
  const PASS = {
    // t.x devices and tissue, t.y iodine
    ray: pass(`uniform sampler2D tx,mask;uniform vec2 px;uniform float sig,veil,noise,seed,sub,gain,flip,patient;
vec2 T(vec2 q){q.x=mix(q.x,1.-q.x,flip);vec4 t=texture2D(tx,q);return max(t.xy,0.);}
void main(){vec2 s=vec2(0.);float w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float k=exp(-float(i*i+j*j)/(2.*sig*sig));vec2 t=T(uv_+vec2(float(i),float(j))*px);s+=k*vec2(exp(-t.x-t.y),exp(-t.x));w+=k;}s/=w;
float I=(s.x+veil)/(1.+veil),I0=(s.y+veil)/(1.+veil);vec2 g=gauss2(vec3(floor(gl_FragCoord.xy*.72),seed)),g2=gauss2(vec3(gl_FragCoord.xy,seed+7.));float n=(g.x*.75+g2.x*.45)*noise;
float broad=.5+.5*sin(uv_.x*3.1+.6)*cos(uv_.y*2.3-.4);float base=mix(1.,.86+.2*broad,patient);
float v=sub>.5?clamp(.80+gain*log((I+1e-4)/(I0+1e-4))*.62+n*1.1/sqrt(max(I,.08)),0.,1.):clamp(pow(max(I,1e-4),gain)*.80*base+n/sqrt(max(I,.05))*max(I,.12),0.,1.);
gl_FragColor=vec4(vec3(v),1.);}`, { tx: null, mask: null, px: new T3.Vector2(), sig: .8, veil: .35, noise: .035, seed: 0, sub: 0, gain: 1, flip: 1, patient: 1 }),
    ct: pass(`uniform sampler2D tx;uniform vec2 px;uniform float sig,noise,seed,wl,ww;uniform float hu[16];${DECODE}
float H(vec2 q){return hu[cls(texture2D(tx,vec2(q.x,q.y)))];}
void main(){float s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float k=exp(-float(i*i+j*j)/(2.*sig*sig));s+=k*H(uv_+vec2(float(i),float(j))*px);w+=k;}s/=w;vec2 g=gauss2(vec3(floor(gl_FragCoord.xy*.55),3.+seed)),e=gauss2(vec3(floor(gl_FragCoord.xy*.9),9.+seed));s+=(g.x*.8+e.x*.5)*noise*step(-900.,s);float v=clamp((s-wl)/ww+.5,0.,1.);gl_FragColor=vec4(vec3(v),1.);}`, { tx: null, px: new T3.Vector2(), sig: 1.1, noise: 11, seed: 0, wl: 40, ww: 400, hu: ORDER.map(k => CLS[k][0]) }),
    // ultrasound in beam space: x is the beam, y the depth.   tissue properties at each sample: impedance, echo strength, attenuation, hard interface
    prop: pass(`uniform sampler2D tx;uniform vec4 fan;uniform vec2 fov;uniform float ec[16],im[16],at[16];${DECODE}
vec2 where(vec2 b){float r=b.y*fov.y;if(fan.x>0.){float a=(b.x-.5)*fan.y,R=fan.x+r;return vec2(sin(a)*R,cos(a)*R-fan.x);}return vec2((b.x-.5)*fan.z+r*fan.w,r);}
void main(){vec2 p=where(uv_),q=vec2(p.x/fov.x+.5,p.y/fov.y);if(q.x<0.||q.x>1.||q.y>1.){gl_FragColor=vec4(1.5,0.,0.,0.);return;}int c=cls(texture2D(tx,q));gl_FragColor=vec4(im[c],ec[c],at[c],(c==1||c==2||c==3)?1.:c==4||c==5?.55:0.);}`, { tx: null, fan: new T3.Vector4(), fov: new T3.Vector2(), ec: ORDER.map(k => CLS[k][1]), im: ORDER.map(k => CLS[k][2]), at: ORDER.map(k => CLS[k][3]) }),
    // echoes: scatterers fixed to the tissue give speckle, steps in impedance give interfaces
    echo: pass(`uniform sampler2D tp;uniform vec2 n;uniform vec4 fan;uniform vec2 fov;uniform mat4 toW;uniform float cell;
vec2 where(vec2 b){float r=b.y*fov.y;if(fan.x>0.){float a=(b.x-.5)*fan.y,R=fan.x+r;return vec2(sin(a)*R,cos(a)*R-fan.x);}return vec2((b.x-.5)*fan.z+r*fan.w,r);}
void main(){vec4 c=texture2D(tp,uv_);float dy=1./n.y,dx=1./n.x;float zu=texture2D(tp,uv_-vec2(0.,dy*1.5)).x,zd=texture2D(tp,uv_+vec2(0.,dy*1.5)).x,zl=texture2D(tp,uv_-vec2(dx*1.5,dy*0.)).x,zr=texture2D(tp,uv_+vec2(dx*1.5,0.)).x;
float gy=abs(zd-zu)/(zd+zu),gx=abs(zr-zl)/(zr+zl);float perp=gy/(gy+gx*.7+1e-4);float spec=gy*pow(perp,2.5)*9.;vec3 w=(toW*vec4(where(uv_),0.,1.)).xyz/cell;vec2 g=gauss2(floor(w))*.75+gauss2(floor(w*1.9+7.))*.5;
gl_FragColor=vec4(g*c.y+vec2(spec,0.)*(1.+.25*g.x),c.z,c.w);}`, { tp: null, n: new T3.Vector2(), fan: new T3.Vector4(), fov: new T3.Vector2(), toW: new T3.Matrix4(), cell: .16 }),
    // running sum of attenuation and shadow down each beam, doubling the reach every time
    sum: pass(`uniform sampler2D tx;uniform float step_;void main(){vec4 a=texture2D(tx,uv_);vec2 q=uv_-vec2(0.,step_);if(q.y>0.)a.zw+=texture2D(tx,q).zw;gl_FragColor=a;}`, { tx: null, step_: 0 }),
    psf: pass(`uniform sampler2D tx;uniform vec2 dir;uniform float wide,focus;void main(){vec2 s=vec2(0.);float w=0.,b=dir.x>0.?wide*(.55+1.9*abs(uv_.y-focus)):wide;vec4 c=texture2D(tx,uv_);for(int i=-6;i<=6;i++){float x=float(i)/3.,k=exp(-x*x*.5);s+=k*texture2D(tx,uv_+dir*x*b).xy;w+=k;}gl_FragColor=vec4(s/w*(dir.x>0.?1.:1.),c.zw);}`, { tx: null, dir: new T3.Vector2(), wide: 1, focus: .45 }),
    show: pass(`uniform sampler2D tx,sum_;uniform vec4 fan;uniform vec2 fov,view;uniform float mhz,dr,gain,seed,cm,tgc;
void main(){vec2 p=vec2((uv_.x-.5)*view.x,(1.-uv_.y)*view.y);vec2 b;if(fan.x>0.){vec2 q=vec2(p.x,p.y+fan.x);float R=length(q),a=atan(q.x,q.y);b=vec2(a/fan.y+.5,(R-fan.x)/fov.y);}else b=vec2((p.x-p.y*fan.w)/fan.z+.5,p.y/fov.y);
if(b.x<0.||b.x>1.||b.y<0.||b.y>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
vec4 e=texture2D(tx,b);vec4 s=texture2D(sum_,b);float A=length(e.xy);float depth=b.y*fov.y*cm;float loss=2.*mhz*s.z*(fov.y*cm)-2.*mhz*tgc*depth;loss=max(loss,-14.);float shade=exp(-s.w*.55);
float db=20.*log(A*shade+3e-4)/2.302585-loss*.5+gain;float g=gauss2(vec3(floor(gl_FragCoord.xy*.8),seed)).x;db=max(db,-dr*.93+gain*.2+g*2.4+b.y*4.);float v=clamp((db+dr-9.)/dr,0.,1.);v=pow(v,1.12);
float rim=smoothstep(0.,.012,b.y);gl_FragColor=vec4(vec3(v*mix(1.25,1.,rim)),1.);}`, { tx: null, sum_: null, fan: new T3.Vector4(), fov: new T3.Vector2(), view: new T3.Vector2(), mhz: 9, dr: 58, gain: 0, seed: 0, cm: .1, tgc: .55 }),
  };

  // ---------- the monitor ----------
  const DEF = { xray: { name: 'Fluoroscopy', size: 120, sod: 700, dir: [0, 0, 1], up: [0, 1, 0], at: [0, 0, 0], noise: .035, fps: 8, gain: 1, ratio: 1 }, dsa: { name: 'DSA', size: 120, sod: 700, dir: [0, 0, 1], up: [0, 1, 0], at: [0, 0, 0], noise: .016, fps: 4, gain: 1, ratio: 1 }, ct: { name: 'CT', size: 200, at: [0, 0, 0], u: [1, 0, 0], v: [0, 0, -1], level: 40, width: 400, noise: 11, fps: 0, ratio: 1 }, us: { name: 'Ultrasound', at: [0, 0, 0], u: [1, 0, 0], v: [0, -1, 0], wide: 38, depth: 40, mhz: 10, radius: 0, angle: 60, steer: 0, gain: 0, fps: 10, ratio: 1 }, own: { name: 'Picture', fps: 0, ratio: 1 } };
  class Monitor {
    constructor(bench, el, spec) {
      this.B = bench; this.el = el; this.r = bench.r; this.cv = document.createElement('canvas'); this.cv.setAttribute('role', 'img'); this.g = this.cv.getContext('2d'); el.prepend(this.cv); this.N = 384; this.rt = {}; this.seed = 1; this.last = 0; this.scene = new T3.Scene(); this.scene.autoUpdate = false; this.list = []; this.set(spec || { kind: 'xray' });
    }
    set(o) { const k = o.kind || this.S.kind; this.S = this.S && this.S.kind === k ? Object.assign(this.S, o) : Object.assign({ kind: k }, DEF[k], o); this.cv.setAttribute('aria-label', this.S.name + ', computed from the model'); this.fresh = true; return this; }
    target(k, w, h, float) { const q = this.rt[k]; if (q && q.width === w && q.height === h) return q; if (q) q.dispose(); const gl = this.r.getContext(), full = float === 2 && gl.getExtension('EXT_float_blend') && gl.getExtension('OES_texture_float_linear'); return this.rt[k] = new T3.WebGLRenderTarget(w, h, { type: float ? full ? T3.FloatType : T3.HalfFloatType : T3.UnsignedByteType, format: T3.RGBAFormat, minFilter: float === 3 ? T3.NearestFilter : T3.LinearFilter, magFilter: float === 3 ? T3.NearestFilter : T3.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }); }
    /** Shadow copies of all solids: same geometry, own material. */
    collect(sec) {
      const L = []; for (const a of this.B.parts) { if (a.state === 'hidden' || a.o.film === false) continue; for (const m of a.meshes) { if (m.userData.print || !m.geometry || m.isInstancedMesh) continue; const n = m.userData.mat ? m.userData.mat.name : ''; L.push([m, a.o.film && a.o.film !== true ? a.o.film : n]); } }
      while (this.list.length < L.length) { const q = new T3.Mesh(undefined, rayMat()); q.ray = q.material; q.sec = secMat(); q.matrixAutoUpdate = false; q.frustumCulled = false; this.scene.add(q); this.list.push(q); }
      this.list.forEach((q, i) => { const e = L[i]; q.visible = !!e; if (!e) return; const [m, n] = e, p = phys(n); q.geometry = m.geometry; m.updateWorldMatrix(true, false); q.matrixWorld.copy(m.matrixWorld); if (sec) { q.material = q.sec; q.sec.uniforms.w.value.copy(wOf(p[1])); } else { q.material = q.ray; q.phys = p; } });
    }
    draw(m, to) { quad.material = m; this.r.setRenderTarget(to || null); this.r.render(qs, qc); }
    /** Material in millimetres times attenuation along every ray from the tube. */
    project(w, h) {
      const S = this.S, un = this.B.def.unit || 1, d = V(S.dir).normalize(), at = V(S.at), sod = S.sod / un, c = this.cam || (this.cam = new T3.PerspectiveCamera()), src = at.clone().addScaledVector(d, -sod); c.fov = 2 * Math.atan(S.size / S.ratio / 2 / sod) * 180 / Math.PI; c.aspect = w / h; c.near = sod * .02; c.far = sod * 2.4; c.up.set(...S.up); c.position.copy(src); c.lookAt(at); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
      this.collect(false); for (const q of this.list) if (q.visible) { const u = q.ray.uniforms, x = q.phys[2]; u.mu.value = q.phys[0] * un * (x ? S.iodine === undefined ? 1 : S.iodine : 1); u.src.value.copy(src); u.d0.value = sod; u.ch.value.set(x ? 0 : 1, x ? 1 : 0, 0, 0); }
      const t = this.target('ray', w, h, 2); this.r.setRenderTarget(t); this.r.setClearColor(0, 0); this.r.clear(); this.r.render(this.scene, c); return t;
    }
    /** Which tissue lies at each point of a plane. at: middle of the upper edge, u: to the right, v: downwards (both unit vectors) */
    section(w, h, wide, deep) {
      const S = this.S, u = V(S.u).normalize(), v = V(S.v).normalize(), n = V().crossVectors(u, v), c = this.ortho || (this.ortho = new T3.OrthographicCamera()), R = this.B.size * 4; c.left = -wide / 2; c.right = wide / 2; c.top = 0; c.bottom = -deep; c.near = 0; c.far = R; const m = new T3.Matrix4().makeBasis(u, v.clone().negate(), n.clone().negate()); m.setPosition(V(S.at)); c.matrixAutoUpdate = false; c.matrix.copy(m); c.matrixWorld.copy(m); c.matrixWorldInverse.copy(m).invert(); c.updateProjectionMatrix(); const up = c.updateMatrixWorld; c.updateMatrixWorld = () => {};
      this.collect(true); const t = this.target('sec', w, h, 3); this.r.setRenderTarget(t); this.r.setClearColor(0, 0); this.r.clear(); this.r.render(this.scene, c); c.updateMatrixWorld = up; return t;
    }
    tick(now) {
      const S = this.S, B = this.B; if (!this.r || !B.def || this.off) return; const live = S.fps && !matchMedia('(prefers-reduced-motion: reduce)').matches && now - this.last > 1 / S.fps, moved = this.rev !== B.rev; if (!this.fresh && !moved && !live) return; const r = this.r, geo = this.fresh || moved; this.fresh = false; this.rev = B.rev; this.last = now; this.seed = (this.seed + 1) % 997;
      if (S.kind === 'own') { const n = this.N, q = Math.round(n / S.ratio); if (this.cv.width !== n || this.cv.height !== q) { this.cv.width = n; this.cv.height = q; } S.draw(this.g, n, q, this.seed, B, this); this.buf = null; if (this.onDraw) this.onDraw(this); return; }
      const w = this.N, h = Math.round(w / S.ratio), tone = r.toneMapping, auto = r.autoClear, pr = r.getPixelRatio(); r.toneMapping = T3.NoToneMapping; r.autoClear = false; const sh = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; if (geo) B.root.updateMatrixWorld(true); const out = this.target('out', w, h, 0);
      if (S.kind === 'xray' || S.kind === 'dsa') { if (geo) this.proj = this.project(w * 2 > 1024 ? 1024 : w * 2, (w * 2 > 1024 ? 1024 : w * 2) / S.ratio); const u = PASS.ray.uniforms; u.tx.value = this.proj.texture; u.px.value.set(1 / w, 1 / h); u.sub.value = S.kind === 'dsa' ? 1 : 0; u.noise.value = S.noise; u.seed.value = this.seed; u.gain.value = S.gain; u.veil.value = S.kind === 'dsa' ? .2 : .35; u.patient.value = S.plain ? 0 : 1; this.draw(PASS.ray, out); }
      else if (S.kind === 'ct') { if (geo) this.sec_ = this.section(w, h, S.size, S.size / S.ratio); const u = PASS.ct.uniforms; u.tx.value = this.sec_.texture; u.px.value.set(1 / w, 1 / h); u.noise.value = S.noise; u.wl.value = S.level; u.ww.value = S.width; this.draw(PASS.ct, out); }
      else this.sono(w, h, geo, out);
      if (!this.buf || this.buf.length !== w * h * 4) { this.buf = new Uint8Array(w * h * 4); this.cv.width = w; this.cv.height = h; this.img = this.g.createImageData(w, h); }
      r.readRenderTargetPixels(out, 0, 0, w, h, this.buf); const a = this.img.data, b = this.buf; for (let y = 0; y < h; y++) { const s = (h - 1 - y) * w * 4; a.set(b.subarray(s, s + w * 4), y * w * 4); } this.g.putImageData(this.img, 0, 0); r.setRenderTarget(null); r.toneMapping = tone; r.autoClear = auto; r.shadowMap.needsUpdate = sh; if (this.onDraw) this.onDraw(this);
    }
    sono(w, h, geo, out) {
      const S = this.S, un = this.B.def.unit || 1, D = Math.PI / 180, curved = S.radius > 0, R = S.radius / un, A = S.angle * D, dep = S.depth / un, wide = curved ? 2 * Math.sin(A / 2) * (R + dep) : (S.wide / un + 2 * dep * Math.abs(Math.tan(S.steer * D))), vw = Math.max(wide, dep * S.ratio) * 1.02, vh = vw / S.ratio, fan = [curved ? R : 0, A, S.wide / un, Math.tan(S.steer * D)], nb = 256, ns = 512, mm = 1;
      if (geo) {
        const sec = this.section(512, 512, wide, dep), P = PASS, put = (m, o) => { for (const k in o) { const u = m.uniforms[k]; Array.isArray(o[k]) && u.value.set ? u.value.set(...o[k]) : u.value = o[k]; } }, a = this.target('a', nb, ns, 1), b = this.target('b', nb, ns, 1), pr = this.target('p', nb, ns, 1), sa = this.target('sa', nb, ns, 1), sb = this.target('sb', nb, ns, 1);
        put(P.prop, { tx: sec.texture, fan, fov: [wide, dep] }); this.draw(P.prop, pr); const toW = new T3.Matrix4().makeBasis(V(S.u).normalize(), V(S.v).normalize(), V().crossVectors(V(S.u).normalize(), V(S.v).normalize())); toW.setPosition(V(S.at)); P.echo.uniforms.toW.value.copy(toW); put(P.echo, { tp: pr.texture, n: [nb, ns], fan, fov: [wide, dep], cell: S.depth / un / 230 }); this.draw(P.echo, a);
        // running sums: attenuation in dB per cm and MHz as a mean over the whole depth, shadows as a count of hard samples
        let x = sa, y = sb; quad.material = P.sum; P.sum.uniforms.tx.value = a.texture; P.sum.uniforms.step_.value = 2; this.draw(P.sum, x); for (let k = 0; k < 9; k++) { P.sum.uniforms.tx.value = x.texture; P.sum.uniforms.step_.value = Math.pow(2, k) / ns; this.draw(P.sum, y);[x, y] = [y, x]; } this.sumd = x;
        put(P.psf, { tx: a.texture, dir: [0, 1 / ns], wide: .9 * ns / dep * (.75 / S.mhz) / un * .5 }); this.draw(P.psf, b); const lat = curved ? A * (R + dep * .5) : S.wide / un; put(P.psf, { tx: b.texture, dir: [1 / nb, 0], wide: nb / lat * (4.4 / S.mhz) / un * .5, focus: S.focus || .5 }); this.draw(P.psf, a); this.bm = a;
      }
      const u = PASS.show.uniforms; u.tx.value = this.bm.texture; u.sum_.value = this.sumd.texture; u.fan.value.set(...fan); u.fov.value.set(wide, dep); u.view.value.set(vw, vh); u.mhz.value = S.mhz / 512; u.tgc.value = .55 * 512; u.cm.value = un / 10; u.gain.value = 14 + S.gain; u.seed.value = this.seed; this.draw(PASS.show, out); this.geom = { vw, vh, fan, dep, wide };
    }
    /** Point of the picture (0 to 1 from the left and the top) to a point of the model, for sections. */
    where(x, y) { const S = this.S, g = this.geom, w = S.kind === 'us' ? g.vw : S.size, h = S.kind === 'us' ? g.vh : S.size / S.ratio; return V(S.at).addScaledVector(V(S.u).normalize(), (x - .5) * w).addScaledVector(V(S.v).normalize(), y * h); }
    size(n) { if (n === this.N) return; this.N = n; this.fresh = true; }
    dispose() { for (const k in this.rt) this.rt[k].dispose(); this.list.forEach(q => { q.ray.dispose(); q.sec.dispose(); }); this.cv.remove(); this.off = true; }
  }
  Monitor.CLS = CLS; window.Monitor = Monitor;
})();
