// The signal chain of all six machines, computed stage by stage from the same patient.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { fmt, sig, pen } = App, { clamp, TAU, T, us, mr, rng, gaussian, id } = IL;
  // name, hardware, MB/s, job, if it fails, how to check
  const M = {
    xray: { name: 'X-ray', color: '#d8861c', xl: 'Position on the detector (cm)', st: [
      ['Photons arrive', 'Patient and grid', 0, 'About 1,000 photons per pixel behind the lung, 30 behind the spine', 'Too few photons: grain (mottle)', 'Exposure index of every picture'],
      ['Light and charge', 'Scintillator, photodiodes', 0, 'Caesium iodide turns each photon into about 1,000 electrons', 'Lag, ghost of the last picture', 'Expose twice, look for a residue'],
      ['Count the charge', 'Amplifier and 14-bit converter', 18, 'Reads one row of pixels after the other', 'A dead amplifier: missing column', 'Flat-field picture'],
      ['Correct the panel', 'FPGA in the detector', 18, 'Subtracts the dark picture, divides by the flat picture, replaces dead pixels', 'Old calibration: stripes and patches', 'Recalibrate monthly, watch the defect map'],
      ['Logarithm', 'Workstation', 18, 'Turns intensity into thickness, finds the exposed field', 'Wrong field found: picture too dark or white', 'Look at the histogram marks'],
      ['Shape the picture', 'GPU, vendor software', 18, 'Splits into scales, lifts fine detail, compresses the range', 'Halo around metal, false nodules', 'Compare with the raw picture'],
      ['File and archive', 'DICOM store', 7, 'Lossless compression to about 40 %', 'Wrong patient, lost series', 'Reconcile with the worklist'] ] },
    ct: { name: 'CT', color: '#dd5c86', xl: 'Detector channel', st: [
      ['Photons arrive', 'Patient and bowtie', 0, 'From 200,000 per channel in air down to 100 behind the hips', 'Too few: streaks across the shoulders', 'Water phantom, noise'],
      ['Light and charge', 'Ceramic, photodiode', 0, 'Must fade within microseconds, before the next view', 'Afterglow blurs around the turn', 'Decay test in the factory'],
      ['Digitise', '20-bit converter per channel', 2060, '320 rows × 900 channels × 3,600 views per second', 'One channel off: ring', 'Air scan every morning'],
      ['Across the slip ring', 'Capacitive or optical link', 2060, 'Leaves the turning part without a cable, 10 Gbit/s and more', 'Lost packets: streaks in one direction', 'Error counter of the link'],
      ['Prepare', 'FPGA and CPU', 2060, 'Air calibration, logarithm, correction for hardening and scatter', 'Cupping, dark bands', 'HU of water 0 ± 4'],
      ['Filter', 'GPU', 4120, 'Ramp and kernel, a multiplication in frequency space', 'Wrong kernel: blurred or noisy', 'Resolution phantom'],
      ['Back-project', 'GPU', 160, 'Every voxel collects a value from a thousand views', 'Geometry off by half a channel: double edges', 'Thin wire'],
      ['Clean and store', 'GPU, then DICOM', 26, 'Iterations or a network, then 512 × 512 × 16 bit', 'Plastic look, small lesions fade', 'Low-contrast phantom at low dose'] ] },
    mri: { name: 'MRI', color: '#9880ee', xl: 'Time or position', st: [
      ['Voltage in the coil', 'Receive coil', 0, 'A few microvolts at 64 or 128 MHz', 'Element dead: dark corner', 'SNR of each element'],
      ['Preamplifier', 'In the coil, low noise', 0, 'Adds under 0.5 dB of noise and isolates neighbours', 'Overload: clipped centre of k-space', 'Receiver gain check'],
      ['Digitise', '16-bit converter, 80 MHz and more', 20480, 'Directly at the coil in new systems, then light in a fibre', 'Spike: herringbone', 'Noise scan without pulses'],
      ['Mix down and thin out', 'FPGA', 256, 'Shifts to 0 Hz, keeps the bandwidth of the picture', 'Wrong centre: shifted picture', 'Prescan'],
      ['Clean the channels', 'CPU', 90, 'Removes shared noise, compresses 64 channels to 16', 'Noise enhancement', 'Noise covariance matrix'],
      ['Fill k-space', 'Memory', 90, 'Sorts, corrects echo-planar lines, regrids spirals', 'Ghost at half the field', 'Phantom ghost ratio below 2.5 %'],
      ['Transform and combine', 'GPU', 40, 'Fourier transform, unfold, combine coils, sometimes a network', 'Residual folding in the middle', 'g-factor map'],
      ['Correct and store', 'CPU, then DICOM', 6, 'Unwarps the gradients, computes maps, stores 16 bit', 'Slices of wrong length', 'Phantom with known distances'] ] },
    us: { name: 'Ultrasound', color: '#1fa08f', xl: 'Depth (cm)', st: [
      ['Echo on the crystal', 'Probe', 0, 'From 1 volt at the skin to microvolts in the depth', 'Dead crystal: dark stripe', 'Paper clip test'],
      ['Amplify with depth', 'Analogue front end', 0, 'Low-noise amplifier, then gain rising by 40 dB', 'Wrong curve: bright or dark band', 'Picture in air and in a phantom'],
      ['Digitise', '14 bit, 50 MHz, 128 channels', 11200, 'One converter per channel', 'Too few bits: deep echoes vanish', 'Penetration depth'],
      ['Shift and add', 'FPGA or GPU beamformer', 200, 'Delays for every point, weights for the edges', 'Wrong speed: blurred points', 'Wires in a phantom'],
      ['Filter to IQ', 'FPGA', 40, 'Band-pass, mix to zero, keep one sample per half pulse', 'Harmonic filter wrong: haze', 'Spectrum'],
      ['Envelope and logarithm', 'GPU', 10, 'Size of the echo, 60 dB into 256 greys', 'Range too small: details lost', 'Grey steps'],
      ['Convert to a picture', 'GPU', 35, 'From lines to pixels, 30 to 60 pictures per second', 'Stripes between lines', 'Distance measurement'],
      ['Clip and archive', 'JPEG in DICOM', 1.5, 'Burns names into the picture, compresses with loss', 'Names in pixels survive anonymising', 'Text detector'] ] },
    nm: { name: 'Gamma camera', color: '#7fa52a', xl: 'Across the back (cm)', st: [
      ['Photons arrive', 'Patient and collimator', 0, 'Only those along the holes get through, about one in 10,000', 'Dented lead: a mark that never moves', 'Even source with the collimator on'],
      ['Light', 'Sodium iodide crystal', 0, 'About 5,000 light photons per event, most within half a microsecond', 'Crack or water: a line or a yellow patch', 'Flood picture every day'],
      ['Light to charge', '59 light amplifiers (tubes)', 0, 'Each flash is shared by several tubes. The shares tell the place', 'Dead or drifting tube: round patch', 'Automatic tuning, flood picture'],
      ['Digitise', 'One converter per tube', 4700, '59 channels, 40 million samples a second, 2 bytes each', 'Overload: the peak leaves the window', 'Position of the peak, every day'],
      ['Add up: energy', 'Processor in the head', .8, 'The sum of all tubes is the energy. Only the window from 126 to 154 keV stays', 'Window beside the peak: pale picture with tube marks', 'Peak every morning and for every nuclide'],
      ['Find the place', 'Processor in the head', .4, 'Centre of the light, then a table that straightens the bends', 'Lost table: lines become waves', 'Picture of parallel bars or holes'],
      ['Correct the evenness', 'Computer', .4, 'Divides by a long flood picture', 'Old map: rings in SPECT', 'Evenness within 2 to 5 %'],
      ['Slices and file', 'Computer, DICOM', .1, 'Turns 60 to 128 views into slices, stores whole counts', 'Wrong centre of rotation: points become rings', 'Point source, every week or month'] ] },
    pet: { name: 'PET', color: '#46a88a', xl: 'Across the body (cm)', st: [
      ['Pairs leave the body', 'Patient', 0, 'Both photons must get out. In the trunk only one pair in ten to thirty does', 'Fat patient: few pairs, much noise', 'Dose and time by weight'],
      ['Light', 'Lutetium crystal, 20 mm', 0, 'About 15,000 light photons within 40 nanoseconds', 'Cracked block: gap in one place', 'Daily check with a rod or its own radiation'],
      ['Light to charge', 'Silicon photomultipliers', 0, 'Thousands of tiny switches. Each fires once and needs a pause', 'Too warm: gain falls, the peak moves', 'Temperature control'],
      ['Stamp time and size', 'Chip at each block', 800, 'Up to 100 million single flashes a second, 8 bytes each', 'Lost clock: no time of flight', 'Timing check of all blocks'],
      ['Choose by energy', 'FPGA', 400, 'Keeps 435 to 585 keV. Scatter below is thrown away', 'Peak moved: too few counts', 'Peak position, every day'],
      ['Find the pairs', 'Coincidence processor', 8, 'Two flashes within about 4 nanoseconds belong together', 'Wide window: more chance pairs', 'Share of chance pairs'],
      ['Correct', 'Computer', 8, 'Chance pairs, scatter, sensitivity, and the loss in the body from the CT', 'CT beside the PET: false cold and hot places', 'Look at the uncorrected pictures'],
      ['Reconstruct and store', 'GPU, then DICOM', 1, 'Guesses and compares, uses the time of flight, scales to SUV', 'Wrong clock or dose: wrong SUV', 'Phantom with known activity'] ] },
  };
  const FAULT = { none: 'None', bits: 'Few bits', clip: 'Overload', dead: 'Dead channel', hum: 'Interference' };
  App.station({
    id: 'chain', title: 'From echo to file', find: 'signal chain ADC analog digital converter FPGA GPU data rate bandwidth sampling Nyquist quantisation bits dynamic range slip ring beamformer reconstruction pipeline IEC 62304 510k FDA regulation SaMD PCCP cybersecurity software',
    lede: 'Between the body and the worklist lie about eight machines in a row. Break one, and see what the radiologist sees.',
    state: { m: 'us', k: 2, fault: 'none', bits: 14, over: 1 },
    build(c) {
      const { S, ui } = c; c.layout('"a a" 1.1fr "b k" 1fr / minmax(0,1.5fr) minmax(0,1fr)'); const g = c.graphic('a', { cap: 'The chain', paint: boxes, onPick: (x, y, ph) => { const i = R0.findIndex(r => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]); if (ph === 'down' && i >= 0) S.k = i; g.cv.style.cursor = i >= 0 ? 'pointer' : 'default'; } }), ch = c.chart('b', { cap: 'Signal' }), rt = c.chart('k', { cap: 'Data per second', onPick: x => { S.k = clamp(Math.round(x) - 1, 0, M[S.m].st.length - 1); } }); let R0 = [], sigs = [], src = null; const st = () => M[S.m].st;
      const load = async () => { const mk = (o, u, nx, v, ny) => ({ o, u: [u, 0, 0], v: [0, v || u, 0], w: [0, 0, 1], nx, ny: ny || 1, nz: 1 }), f = async (gd, r) => { const x = await c.run('patient.sliceLabels', { g: gd, opts: { region: r, findings: [] } }); return x.lab || x; }; const [ab, hd, ln] = await Promise.all([f(mk([-190, -140, 1112], 1.5, 256, 1.5, 200), 'trunk'), f(mk([-120, 4, 1672], .9375, 256), 'head'), f(mk([-190, -8, 1150], .1, 1900), 'trunk')]); if (!c.alive) return; src = { ab, hd, ln }; compute(); };
      /** Quantise to S.bits over +-range, with overload. */
      const adc = (y, top, both) => { const n = 2 ** (S.fault === 'bits' ? Math.min(S.bits, 6) : S.bits), k = S.fault === 'clip' ? .35 : S.over; return Float32Array.from(y, v => { const lo = both ? -top * k : 0, hi = top * k, q = (hi - lo) / n; return clamp(Math.round((v - lo) / q) * q + lo, lo, hi); }); }, peak = y => y.reduce((a, b) => Math.max(a, Math.abs(b)), 1e-12), hum = (y, a, w) => S.fault === 'hum' ? Float32Array.from(y, (v, i) => v + a * Math.sin(w * i)) : y;
      /** Tracer in the slice at the kidneys (128 rows are enough), and what weakens it at energy E. */
      function hot(agent, t, E) { const n = 256, C = IL.tracer.curve(agent, t), mu = T.map(q => IL.muTissue(q, E) * .15), a = new Float32Array(n * 200), m = new Float32Array(n * 200); for (let j = 0; j < 200; j++) for (let i = 0; i < n; i++) { const p = j * n + i, l = src.ab[p]; if (!l) continue; const q = IL.tracer.organ(l, -190 + i * 1.5, -140 + j * 1.5, 1112); a[p] = q === 255 ? 0 : C[q]; m[p] = mu[l]; } return { a, m }; }
      /** Flashes in time: few enough to see each of them. */
      const flashes = (r, n, dt, tau, rate, size) => { const y = new Float32Array(n); let t = 0; while ((t -= Math.log(1 - r()) / rate) < n * dt) { const e = size(), k = Math.ceil(t / dt); for (let i = k; i < Math.min(n, k + 9 * tau / dt); i++) y[i] += e * dt / tau * Math.exp(-(i * dt - t) / tau); } return y; };
      /** Energies as the machine measures them, with the faults of the converter. */
      const spectrum = (r, G, n, top, line, scatter, share, res) => { const h = new Float32Array(n), b = S.fault === 'bits' ? Math.min(S.bits, 6) : S.bits, k = S.fault === 'clip' ? .35 : S.over, q = top * k / 2 ** b; for (let i = 0; i < 60000; i++) { let e = r() < share ? line : scatter(); e *= 1 + res * Math.sqrt(line / Math.max(20, e)) * G(); if (S.fault === 'hum') e += line * .13 * Math.sin(TAU * r()); if (S.fault === 'dead' && r() < .1) e *= .55 + .3 * r(); e = Math.min(top * k, Math.max(0, Math.round(e / q) * q)); const p = e / top * n | 0; if (p < n) h[p]++; } return h; };
      const inside = (h, top, lo, hi) => { let s = 0; h.forEach((v, i) => { const e = (i + .5) / h.length * top; if (e >= lo && e <= hi) s += v; }); return s; };
      function counting(m, P, G, out) {
        const n = 256, r = rng(11), pois = v => Math.max(0, Math.round(v + Math.sqrt(Math.max(0, v)) * G())), cm = i => (i - 127) * .15, dead = i => S.fault === 'dead' ? Math.exp(-(((cm(i) - 4) / 2.6) ** 4)) : 0; out.x = cm; out.n = n;
        if (m === 'nm') {
          const { a, m: mu } = hot('mdp', 3, 140), top = 250, e0 = new Float32Array(n); for (let i = 0; i < n; i++) { let path = 0, s = 0; for (let j = 199; j >= 0; j--) { const p = j * n + i; s += a[p] * Math.exp(-path - mu[p] / 2); path += mu[p]; } e0[i] = s; } const see = IL.blur2(e0, n, 1, 3.6), k = 220 / peak(see); P(see.map(v => pois(v * k)), { yl: 'photons per pixel' });
          const T0 = i => i * .01, tl = 'Time (µs), events drawn closer than in life', E = () => r() < .6 ? 140 : 85 + 55 * r(), L = flashes(r, 1000, .01, .23, .55, () => E() * 38); P(L, { yl: 'light photons in 10 ns', x: T0, xl: tl }); const I = L.map(v => S.fault === 'dead' ? 0 : pois(v * .3 * .25) * .0162); P(I.map(v => v + .003 * G()), { yl: 'mA from one tube', x: T0, xl: tl }); P(adc(hum(IL.blur2(I, 1000, 1, 4), .05, .35), .32), { yl: 'counts of one tube', x: T0, xl: tl });
          const sp = () => spectrum(rng(5), gaussian(rng(6)), 250, top, 140, () => 75 + 65 * Math.sqrt(r()), .58, .04), h = sp(); P(h, { yl: 'events per keV', x: i => i, xl: 'Energy (keV)', mk: [{ x: 126, x2: 154, text: 'window', fade: .16 }] }); const f = inside(h, top, 126, 154) / 28500, tube = i => 1 + .13 * Math.cos(TAU * cm(i) / 7.6), mv = i => i + 2.6 * Math.sin(TAU * cm(i) / 7.6), wide = IL.blur2(see, n, 1, .2 + (S.fault === 'hum' ? 2.4 : 0) + 42 / 2 ** (S.fault === 'bits' ? Math.min(6, S.bits) : S.bits)), at = (y, x) => { const q = clamp(x, 0, n - 1.001), u = q | 0; return y[u] * (1 - q + u) + y[u + 1] * (q - u); }, got = i => k * Math.min(1.2, f) * (1 - .85 * dead(i)), raw = Float32Array.from(see, (v, i) => pois(at(wide, mv(i)) * tube(i) * got(i))); P(raw, { yl: 'events, uncorrected' }); const good = Float32Array.from(see, (v, i) => pois(wide[i] * tube(i) * got(i)) / tube(i)); P(good, { yl: 'events, corrected' }); P(good.map(Math.round), { yl: 'counts in the file' });
        } else {
          const { a, m: mu } = hot('fdg', 1, 511), top = 700, act = new Float32Array(n), sum = new Float32Array(n); for (let i = 0; i < n; i++) for (let j = 0; j < 200; j++) { act[i] += a[j * n + i]; sum[i] += mu[j * n + i]; } const b0 = IL.blur2(act, n, 1, 1.6), k = 900 / peak(b0), out1 = Float32Array.from(b0, (v, i) => v * k * Math.exp(-sum[i])); P(out1.map(pois), { yl: 'pairs that get out' });
          const T0 = i => i, tl = 'Time (ns), events drawn closer than in life', L = flashes(r, 1000, 1, 40, .006, () => (r() < .4 ? 511 : r() < .5 ? 150 + 190 * r() : 330 + 180 * r()) * 30); P(L, { yl: 'light photons per ns', x: T0, xl: tl }); const I = L.map(v => S.fault === 'dead' ? pois(.2) : pois(v * .5) + pois(.3)); P(I, { yl: 'switches fired per ns', x: T0, xl: tl }); P(adc(hum(I, 28, .3), 230), { yl: 'counts', x: T0, xl: tl });
          const h = spectrum(rng(5), gaussian(rng(6)), 280, top, 511, () => r() < .55 ? 340 * Math.sqrt(r()) : 300 + 210 * r(), .42, .045); P(h, { yl: 'events', x: i => i * 2.5, xl: 'Energy (keV)', mk: [{ x: 435, x2: 585, text: 'window', fade: .16 }] }); const f = Math.min(1.1, inside(h, top, 435, 585) / 29300) ** 2, bt = S.fault === 'bits' ? Math.min(6, S.bits) : S.bits, tick = 8 / 2 ** bt, D = new Float32Array(240); for (let i = 0; i < 40000 * f + 1; i++) { let d = r() < .72 ? (r() + r() - 1) * .85 + .09 * G() + (S.fault === 'hum' ? .7 * Math.sin(TAU * r()) : 0) : 12 * (r() - .5); d = Math.round(d / tick) * tick; const p = (d + 6) / .05 | 0; if (p >= 0 && p < 240) D[p]++; } P(D, { yl: 'pairs', x: i => (i + .5) * .05 - 6, xl: 'Difference of arrival (ns)', mk: [{ x: -2, x2: 2, text: 'taken as a pair', fade: .16 }] });
          const fit = Float32Array.from(out1, (v, i) => { const s = f * (1 - .8 * dead(i)), c = v > .5 ? pois(v * s) : 0; return v > .5 ? c / Math.max(.02, s > .04 ? s : 1) * Math.exp(sum[i]) / k : 0; }); P(IL.blur2(fit, n, 1, .7), { yl: 'activity along the line' }); const row = 113, no = IL.blur2(Float32Array.from({ length: n }, () => G()), n, 1, 2), sv = IL.blur2(a, n, 200, 1.9).slice(row * n, (row + 1) * n); P(sv.map((v, i) => Math.max(0, v + no[i] * .32 * Math.sqrt(v + .02) / Math.max(.25, Math.sqrt(Math.max(.001, f) * (1 - .8 * dead(i)))))), { yl: 'SUV' });
        }
      }
      function compute() {
        if (!src) return; const G = gaussian(rng(3)), out = [], P = (y, o = {}) => out.push({ y: Float32Array.from(y), ...o }), m = S.m;
        if (m === 'nm' || m === 'pet') counting(m, P, G, out);
        else if (m === 'xray' || m === 'ct') {
          const E = 65, n = 256, L = new Float32Array(n), ct = m === 'ct', mu = T.map(t => IL.muTissue(t, E)); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < 200; j++) s += mu[src.ab[j * n + i]] * .15; L[i] = s; } const N0 = ct ? 2e5 : 24000, sc = ct ? 0 : 260, pois = v => Math.max(0, v + Math.sqrt(v) * G()); let q = L.map(l => pois(N0 * Math.exp(-l) + sc)); P(q, { yl: 'photons', log: true }); const b = IL.blur2(q, n, 1, ct ? .3 : .9), e = b.map(v => v * (ct ? .02 : 1000 / 1e6)); P(e, { yl: ct ? 'nA' : 'million electrons', log: true });
          const pat = i => 1 + .035 * Math.sin(i * 1.7) + .03 * Math.sin(i * .31 + 1), off = i => peak(e) * (.0004 + .0002 * Math.sin(i * 2.3)); let a = hum(Float32Array.from(e, (v, i) => v * pat(i) + off(i)), peak(e) * .004, .5); a = adc(a, peak(e) * 1.05); if (S.fault === 'dead') a[118] = 0; P(a, { yl: 'counts', log: true }); if (ct) P(a, { yl: 'counts, after the link', log: true });
          const cor = Float32Array.from(a, (v, i) => Math.max(peak(e) * 1e-6, (v - off(i)) / pat(i))); if (!ct) { P(cor, { yl: 'corrected', log: true }); const lg = cor.map(v => -Math.log(v / peak(cor))); P(lg, { yl: 'optical thickness' }); const lo = IL.blur2(lg, n, 1, 9); P(lg.map((v, i) => 120 + 22 * (lo[i] - 5) * .6 + 60 * (v - lo[i])), { yl: 'grey value' }); P(out[5].y, { yl: 'grey value in the file' }); }
          else { const lg = cor.map(v => -Math.log(v / (N0 * .02))); P(lg, { yl: 'line integral' }); const F = 512, re = new Float64Array(F), im = new Float64Array(F); re.set(lg); IL.fft(re, im); for (let i = 0; i < F; i++) { const f = Math.min(i, F - i) / (F / 2), w = f * (.5 + .5 * Math.cos(Math.PI * f * .8)); re[i] *= w; im[i] *= w; } IL.fft(re, im, true); P(re.slice(0, n), { yl: 'filtered' }); const row = Float32Array.from({ length: n }, (_, i) => IL.huAt(T[src.ab[93 * n + i]], 70)), er = S.fault === 'dead' ? i => 260 * Math.exp(-((Math.abs(i - 128) - 10) ** 2) / 2) : S.fault === 'bits' ? i => 60 * Math.sin(i * 1.9) * Math.sin(i * .37) : S.fault === 'clip' ? i => -140 * Math.exp(-(((i - 128) / 90) ** 4)) : S.fault === 'hum' ? i => 45 * Math.sin(i * .5) : () => 0, no = row.map((v, i) => v < -900 ? v : v + 14 * G() + er(i)); P(no, { yl: 'HU', min: -200, max: 400 }); P(IL.blur2(no, n, 1, .8), { yl: 'HU', min: -200, max: 400 }); }
          out.x = i => ct ? i * 3.5 : (i - 128) * .15 * 1.1; out.n = n;
        } else if (m === 'mri') {
          const n = 256, tb = mr.table({ seq: 'SE', TR: 4000, TE: 90, B0: 1.5 }), re = new Float64Array(n), im = new Float64Array(n); for (let i = 0; i < n; i++) re[i] = Math.abs(tb.W[src.hd[i]] + tb.F[src.hd[i]]); IL.shift2 && 0; const sw = a => { const h = n / 2; for (let i = 0; i < h; i++) { const t = a[i]; a[i] = a[i + h]; a[i + h] = t; } }; sw(re); IL.fft(re, im); sw(re); sw(im); const top = Math.max(peak(re), peak(im)), nz = top * .0012; for (let i = 0; i < n; i++) { re[i] += nz * G(); im[i] += nz * G(); } const car = Float32Array.from({ length: 1024 }, (_, i) => { const k = i / 4, a = k | 0, u = k - a, r = re[a] * (1 - u) + (re[a + 1] || 0) * u, q = im[a] * (1 - u) + (im[a + 1] || 0) * u; return (r * Math.cos(i * 1.4) - q * Math.sin(i * 1.4)) / top * 12; }); P(car, { yl: 'µV', n: 1024 }); P(car.map(v => v * 30), { yl: 'mV × 0.01', n: 1024 }); let d = hum(car.map(v => v * 30), 14, 2.1); d = adc(d, 380, true); P(d, { yl: 'counts', n: 1024 });
          let R = Float32Array.from(re, v => v / top), Q = Float32Array.from(im, v => v / top); if (S.fault === 'hum') { R = R.map((v, i) => v + .02 * Math.cos(i * .9)); Q = Q.map((v, i) => v + .02 * Math.sin(i * .9)); } R = adc(R, 1.02, true); Q = adc(Q, 1.02, true); if (S.fault === 'dead') { R[150] = .5; } P(R, { yl: 'I and Q', y2: Q }); P(R, { yl: 'I and Q', y2: Q }); P(R.map((v, i) => Math.log10(1e-4 + Math.hypot(v, Q[i]))), { yl: 'log size in k-space' }); const a = Float64Array.from(R), b = Float64Array.from(Q); sw(a); sw(b); IL.fft(a, b, true); sw(a); sw(b); const mg = Float32Array.from(a, (v, i) => Math.hypot(v, b[i]) * 1000); P(mg, { yl: 'signal' }); P(mg.map(v => Math.round(v * 6)), { yl: 'stored value' }); out.x = i => i; out.n = n;
        } else {
          const n = 1900, dz = .1, f = 3.5, lam = 1.54 / f, z0 = src.ln.findIndex(v => v), y = new Float32Array(n), pr = []; for (let k = -12; k <= 12; k++) pr.push(Math.exp(-((k * dz / (lam * .55)) ** 2)) * Math.cos(TAU * 2 * k * dz / lam)); let am = 1, lp = -1; const raw = new Float32Array(n); for (let i = 0; i < n - z0; i++) { const l = src.ln[i + z0]; if (!l) break; const Z1 = lp < 0 ? us.tZ[l] : us.tZ[lp], rf = (us.tZ[l] - Z1) / (us.tZ[l] + Z1); raw[i] = am * (rf * 14 + G() * .02 * Math.pow(10, T[l].echo / 20) * 5); if (T[l].gas || T[l].key === 'lung') am *= .2; am *= Math.pow(10, -T[l].att * f * dz / 100) * (1 - Math.abs(rf)); lp = l; } for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 25; k++) s += (raw[i + k - 12] || 0) * pr[k]; y[i] = s; } const N = Float32Array.from(y, v => v + G() * 2.5e-4); P(N, { yl: 'volt at the crystal' }); const tg = i => Math.pow(10, Math.min(56, i * dz * .5 * f * 2 / 10) / 20), am2 = N.map((v, i) => v * tg(i)), top = peak(am2.slice(0, 1500)); P(am2, { yl: 'after the amplifier' }); let d = hum(am2, top * .05, 1.1); d = adc(d, top, true); P(d, { yl: 'counts' }); let bf = S.fault === 'dead' ? d.map(v => v * .86 + top * .008 * G()) : d; bf = Float32Array.from(bf, v => v); P(bf, { yl: 'sum of 64 channels' }); const I = new Float32Array(n), Q = new Float32Array(n); for (let i = 0; i < n; i++) { I[i] = 2 * bf[i] * Math.cos(TAU * 2 * i * dz / lam); Q[i] = -2 * bf[i] * Math.sin(TAU * 2 * i * dz / lam); } const a = IL.blur2(I, n, 1, 2.6), b = IL.blur2(Q, n, 1, 2.6); P(a, { yl: 'I and Q', y2: b }); const env = a.map((v, i) => clamp(60 + 20 * Math.log10(Math.hypot(v, b[i]) / top + 1e-6), 0, 60)); P(env, { yl: 'dB' }); P(env.map(v => Math.round(v / 60 * 255)), { yl: 'grey value' }); P(IL.blur2(env.map(v => v / 60 * 255), n, 1, 2), { yl: 'grey value in the file' }); out.x = i => i * dz / 10; out.n = n;
        } sigs = out; show();
      }
      function show() { const s = sigs[S.k], q = st()[S.k]; rates(); g.redraw(); if (!s) return; const n = s.y.length, step = Math.max(1, Math.round(n / 500)), pts = [], p2 = [], k = (s.n || sigs.n) / sigs.n, X = s.x || (i => sigs.x(i / k)), xl = s.xl || M[S.m].xl; for (let i = 0; i < n; i += step) { let a = i; if (step > 1) for (let j = 1; j < step; j++) if (Math.abs(s.y[i + j]) > Math.abs(s.y[a])) a = i + j; pts.push([X(i), s.log ? Math.max(s.y[a], 1e-6) : s.y[a]]); if (s.y2) p2.push([X(i), s.y2[a]]); } const v = pts.map(p => p[1]).concat(p2.map(p => p[1])).filter(z => isFinite(z)), lo = s.min !== undefined ? s.min : Math.min(...v), hi = s.max !== undefined ? s.max : Math.max(...v), pad = (hi - lo) * .06 || 1; ch.caption(q[0], q[3]); const pos = v.filter(z => z > 0); ch.set({ marks: s.mk || [], x: { label: xl, min: pts[0][0], max: pts[pts.length - 1][0], name: xl.replace(/,.*/, '') }, y: s.log ? { label: s.yl, min: Math.max(1e-3 * hi * .1, Math.min(...pos.filter(z => z > hi * 1e-5)) * .7), max: hi * 1.4, log: true } : { label: s.yl, min: lo - pad, max: hi + pad }, series: [{ name: s.y2 ? 'I' : s.yl, color: 'var(--me)', pts: pts.map(p => [p[0], clamp(p[1], s.log ? 0 : lo - pad, hi * 1.4 + pad)]) }].concat(s.y2 ? [{ name: 'Q', color: 'var(--c1)', pts: p2 }] : []), legend: !!s.y2 }); c.touch(); }
      function rates() { const L = st(); rt.caption('Data per second', 'megabytes, each step of the scale is ten times more'); rt.set({ x: { min: .4, max: L.length + .6, ticks: L.map((q, i) => [i + 1, String(i + 1)]), label: 'Stage', name: 'Stage', fmt: v => L[Math.round(v) - 1] ? L[Math.round(v) - 1][0] : '' }, y: { label: 'MB/s', min: S.m === 'nm' || S.m === 'pet' ? .05 : 1, max: 30000, log: true }, series: [{ name: 'MB/s', color: 'var(--me)', bars: true, barWidth: .62, pts: L.map((q, i) => [i + 1, q[2] || NaN]).filter(q => q[1] === q[1]) }], marks: [{ x: S.k + 1, color: '#ffe14d' }], legend: false }); }
      function boxes(G2, w, h) {
        const L = st(), n = L.length, per = w > 640 ? 4 : 2, rows = Math.ceil(n / per), gx = 16, gy = 16, bw = (w - 24 - gx * (per - 1)) / per, bh = (h - 34 - gy * (rows - 1)) / rows; R0 = []; for (let i = 0; i < n; i++) { const r = Math.floor(i / per), q = r % 2 ? per - 1 - i % per : i % per, x = 12 + q * (bw + gx), y = 28 + r * (bh + gy); R0.push([x, y, bw, bh]); }
        for (let i = 0; i < n - 1; i++) { const a = R0[i], b = R0[i + 1]; if (a[1] === b[1]) { const rt2 = b[0] > a[0]; pen.arrow(G2, rt2 ? a[0] + bw : a[0], a[1] + bh / 2, rt2 ? b[0] : b[0] + bw, b[1] + bh / 2, { color: '#7d97b1', width: 1.6, head: 6 }); } else pen.arrow(G2, a[0] + bw / 2, a[1] + bh, b[0] + bw / 2, b[1], { color: '#7d97b1', width: 1.6, head: 6 }); }
        L.forEach((q, i) => { const [x, y] = R0[i], on = i === S.k, s = sigs[i]; G2.fillStyle = on ? '#24415f' : '#13263a'; G2.strokeStyle = on ? '#ffe14d' : '#35506d'; G2.lineWidth = on ? 2 : 1; G2.beginPath(); G2.rect(x, y, bw, bh); G2.fill(); G2.stroke(); G2.save(); G2.beginPath(); G2.rect(x + 2, y, bw - 4, bh); G2.clip(); pen.text(G2, `${i + 1}  ${q[0]}`, x + 9, y + 14, { color: '#fff', size: 13, bold: true }); pen.text(G2, q[1], x + 9, y + 31, { size: 11.5, color: '#a9bed2' }); if (s && bh > 56) { const y0 = y + 42, hh = bh - 50, v = s.y, N = v.length, lg = s.log; let lo = 1e9, hi = -1e9; const at = j => lg ? Math.log(Math.max(v[j], 1e-9)) : v[j]; for (let j = 0; j < N; j++) { const a = s.min !== undefined ? clamp(at(j), s.min, s.max) : at(j); if (a < lo) lo = a; if (a > hi) hi = a; } if (lg) lo = Math.max(lo, hi - 9); G2.strokeStyle = M[S.m].color; G2.lineWidth = 1.2; G2.beginPath(); const W = Math.floor(bw - 18); for (let p = 0; p < W; p++) { const a = Math.floor(p / W * N), b = Math.max(a + 1, Math.floor((p + 1) / W * N)); let u = 1e9, d = -1e9; for (let j = a; j < b; j++) { const z = clamp(at(j), lo, hi); if (z < u) u = z; if (z > d) d = z; } const Y = z => y0 + hh - (z - lo) / (hi - lo || 1) * hh; p ? G2.lineTo(x + 9 + p, Y(u)) : G2.moveTo(x + 9 + p, Y(u)); G2.lineTo(x + 9 + p, Y(d)); } G2.stroke(); } G2.restore(); });
      }
      c.console(ui.group('Machine', ui.seg('m', null, Object.entries(M).map(([k, v]) => [k, v.name]))), ui.group('Break it', ui.seg('fault', null, Object.entries(FAULT))), ui.group('Converter', ui.slider('bits', 'Bits', 3, 20, 1), ui.slider('over', 'Range used', .3, 4, .1, { fmt: v => fmt(v, 1) + ' × signal' })), ui.group('This stage', ui.read(() => { const q = st()[S.k]; return [['Runs on', q[1]], ['If it fails', q[4]], ['How to check', q[5]]]; })), ui.group('Numbers', ui.read(() => [['Data rate', st()[S.k][2] ? (st()[S.k][2] >= 1000 ? fmt(st()[S.k][2] / 1000, 1) + ' GB/s' : fmt(st()[S.k][2], st()[S.k][2] < 10 ? 1 : 0) + ' MB/s') : S.m === 'nm' || S.m === 'pet' ? 'single events' : 'still analogue'], ['Best SNR of the converter', fmt(6.02 * S.bits + 1.76) + ' dB'], ['Steps', fmt(2 ** S.bits)]])));
      load(); return { update(d) { if (S.k >= st().length) S.k = st().length - 1; c.st && document.documentElement; if (d.first) { rates(); } if (d.first || d.has('m') || d.has('fault') || d.has('bits') || d.has('over')) compute(); else show(); }, values: () => ({ snr: fmt(6.02 * S.bits + 1.76) + ' dB' }) };
    },
  });
  const R = String.raw;
  App.text.chain = {
    read: R`
## How to use this lab
Pick a machine, click a stage, then break something. The small curves are one line through the patient, computed again at every step.
1. Choose [[ultrasound|m=us;k=5;fault=none]] and look at stage 6.
2. Give the converter [[only 6 bits|m=us;k=5;fault=bits]]. The deep echoes turn into steps.
3. [[Overload|m=mri;k=6;fault=clip]] the receiver in MRI. The centre of k-space is cut, and the whole picture loses its contrast.
4. A [[dead channel|m=ct;k=6;fault=dead]] in CT becomes a ring, seen here as two peaks beside the centre.
5. The [[gamma camera|m=nm;k=4;fault=none]] and [[PET|m=pet;k=4;fault=none]] count one photon after the other. Overload the converter, and [[the peak leaves the window|m=nm;k=4;fault=clip]]. The camera still works, but [[throws every photon away|m=nm;k=5;fault=clip]].

! Every artefact has an address. Knowing the chain means knowing whom to call: applications (settings), service (hardware) or IT (network).

## What a fault looks like at your desk
| You see | Stage | Call |
| Ring | Converter or calibration | Air scan, then service |
| Herringbone | Digitise (spike) | Service: loose bulb or screw, dry air |
| One dark stripe under the probe | Crystal or cable | Exchange the probe |
| Fine columns on every radiograph | Panel calibration | Recalibrate |
| Round pale patch in every bone scan | [[Light amplifier\|m=nm;k=5;fault=dead]] | Service, repeat the flood picture |
| Pale bone scan, tubes shine through | Energy window beside the peak | Set the peak, scan again |
| Slices missing | Network or archive | IT, compare with the machine |
| Right picture, wrong name | Worklist | **Stop, correct before reporting** |

## How big is an examination?
| Examination | Raw data | In the archive |
| Chest radiograph | 18 MB | 7 MB |
| CT of the trunk | 5 to 20 GB | 0.3 to 1 GB |
| MR of the brain | 5 to 50 GB | 0.2 to 0.5 GB |
| Ultrasound | thrown away at once | 50 to 300 MB |
| Bone scan | not kept | 1 to 5 MB |
| PET with CT | 2 to 10 GB, a list of every pair | 0.3 to 1 GB |
Raw data of CT and MR live for days only. If you want a new kernel, ask the same day. How files get smaller and travel safely: [[the digital picture|@pixels:mode=press;src=ct;how=free]].`,
    physics: R`
## Sampling
$$ f_s \ge 2 \, B $$
Only the **bandwidth** B counts, not the highest frequency. That is why 64 MHz MR signals can be stored with 50 kHz after mixing.

## Quantising
Rounding adds noise. For a sine that fills the range:
$$ SNR = 6.02 \, N + 1.76 \; \text{dB} $$
= With the present number of bits | snr
| Machine | Range needed | Bits |
| Radiograph | 1 : 10,000 | 14 |
| CT | 1 : 1,000,000 | 20 |
| MRI, 3D scan | 1 : 100,000 | 16, plus gain steps |
| Ultrasound, one channel | 1 : 10,000 after gain | 12 to 14 |
| Gamma camera, one tube | 1 : 1,000 | 10 to 12 |
| PET, one flash | 1 : 1,000, but a clock of 0.02 ns | 10 to 12 |
Adding 64 channels gains three more bits, because the noise is independent: $\sqrt{64} = 8 = 2^3$.

## The first amplifier decides
$$ F = F_1 + \frac{F_2 - 1}{G_1} + \frac{F_3 - 1}{G_1 G_2} + \dots $$
The noise of later stages is divided by the gain before them (Friis). So the best amplifier sits directly at the coil or crystal.

## Photon noise sets the lower limit
In X-ray and CT, electronics must stay below the noise of the photons themselves:
$$ \sigma^2 = g^2 N + \sigma_{el}^2 $$
Behind the hips N gets small and $\sigma_{el}$ appears as streaks. Photon counting removes this term.

## Machines that count
Gamma camera and PET do not measure a current. They take one photon at a time, measure its energy, its place and, in PET, its moment. That makes few data and allows a [[choice by energy|m=pet;k=4;fault=none]]. The price is a pause after each event: at high rates [[some get lost|@meters:mode=dead]]. A pair in PET is no hardware at all, only [[two moments that are close enough|m=pet;k=5;fault=none]]. Too few bits for the clock and [[the time of flight is lost|m=pet;k=5;fault=bits]].`,
    build: R`
## Where your software enters
${'```'}
scanner ── C-STORE ──> router ──> queue ──> inference (GPU)
                          │                     │
                        PACS <── SEG / SR / SC ─┘
                          │
                        viewer ── worklist flag (HL7 / FHIR)
${'```'}
Decide early: what happens if a slice is missing, if the series has another kernel, if two series arrive, if the answer comes after the report?

**A guard that costs twenty lines and saves a recall:**
${'```'}python
import numpy as np

def accept(series):
    """Refuse instead of guessing. series: list of pydicom datasets."""
    def need(ok, why):                       # not assert: python -O removes it
        if not ok: raise ValueError(why)
    a = series[0]
    need(a.Modality == "CT" and "LOCALIZER" not in a.ImageType, "not a CT series")
    need(len({tuple(d.ImageOrientationPatient) for d in series}) == 1, "mixed directions")
    row, col = np.array(a.ImageOrientationPatient, float).reshape(2, 3)
    n = np.cross(row, col)                   # distances count along this line, not along z
    need(abs(n[2]) > 0.9, "not axial")
    gap = np.diff(sorted(np.dot(d.ImagePositionPatient, n) for d in series))
    need(len(gap) > 0 and gap.min() > 0.1, "two slices in one place")
    need(np.ptp(gap) < 0.01, "slices missing or uneven")
    need(gap.max() <= 1.25, "too thick for vessel analysis")
    need(str(a.get("ConvolutionKernel", "")) in KERNELS_TESTED, "kernel not tested")
${'```'}

## Rules for medical software
| Topic | Document | In one line |
| Life cycle | IEC 62304 | Class A, B or C by the harm a failure can do |
| Risk | ISO 14971 | Hazard, situation, harm, control, remaining risk |
| Quality system | ISO 13485, 21 CFR 820 | Since February 2026 the US rule refers to ISO 13485 (QMSR) |
| Use | IEC 62366-1 | Test with real users, find use errors |
| Security | FD&C Act 524B, IEC 81001-5-1 | Threat model, updates, list of components (SBOM) |
| US software file | FDA guidance 2023 | "Basic" or "enhanced" documentation |
| Changes to a model | FDA PCCP guidance 2024 | Describe planned changes in advance |
| Europe | MDR rule 11, AI Act | Most diagnostic software is class IIa or higher |

## Product codes worth knowing (FDA)
| Code | Rule | Meaning |
| LLZ, QIH | 892.2050 | Picture processing, measurement, segmentation |
| QAS | 892.2080 | Triage and notification |
| MYN | 892.2070 | Marks for the reader (CADe) |
| QDQ | 892.2090 | Detection and diagnosis of suspected cancer |
A **510(k)** shows that your device is as safe and effective as one already on the market. The claim decides the evidence: "segments vessels" needs agreement with experts, "detects occlusion" needs sensitivity and specificity with confidence intervals across sites and scanners.

! This table is a map, not legal advice. Check the current text before you file.`,
    try: [['Find the stage with the most data', S => (S.m === 'us' && S.k === 2) || (S.m === 'mri' && S.k === 2)], ['Lose the deep echoes through too few bits', S => S.m === 'us' && (S.fault === 'bits' || S.bits <= 6) && S.k >= 2], ['See what a dead CT channel does to the picture', S => S.m === 'ct' && S.fault === 'dead' && S.k >= 6], ['Drive the photons of a bone scan out of the energy window', S => S.m === 'nm' && (S.fault === 'clip' || S.over <= .55) && S.k >= 4], ['Overload the MR receiver', S => S.m === 'mri' && (S.fault === 'clip' || S.over < .7)]],
  };
})();
