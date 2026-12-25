// DICOM: real files, byte by byte; where a slice lies in the patient; and the messages between the systems of a department.
// From the atlas "One Patient, Six Machines" through lessons-src/site-tools/physics.mjs. Change it there, or in lessons-src/physics/edits.mjs.
(function () {
  'use strict';
  const { shape: Sh, fmt, sig, h, pen, inline } = App, { V, clamp, us } = IL, D = IL.dicom, NAME = 'PHANTOM^ONE';
  // what single elements mean in practice
  const NOTE = {
    '00020010': 'How the rest of the file is written: byte order, explicit or implicit types, and how the pixels are compressed. Read this first.', '00080008': 'ORIGINAL or DERIVED, PRIMARY or SECONDARY, then the kind: AXIAL, LOCALIZER, MPR. Software should refuse LOCALIZER and DERIVED pictures it was not tested on.', '00080016': 'Which kind of object this is. A CT slice, a report and a segmentation are different classes with different rules.', '00080018': 'The name of this one picture, unique in the world. Copy a picture unchanged: keep it. Change a pixel: give it a new one.', '00080020': 'Day of the study. Not the day of birth of the file.', '00080050': 'Number of the order. It ties the pictures to the report. If it is wrong, the archive cannot match them.', '00080060': 'CT, MR, US, DX, SEG, SR, PR and others.', '00080070': 'Manufacturer. Kernels, private elements and phase scaling depend on it.', '0008103E': 'Free text, in any language, typed by a human. Never build a rule on it alone.',
    '00100010': 'Family name^given name. This one is invented.', '00100020': 'The number of the patient, valid only together with the hospital that gave it (0010,0021).', '00180015': 'Body part, often wrong: a protocol for the head may be used for the foot.', '00180050': 'How thick the slice is. Not the distance to the next one.', '00180060': 'Tube voltage. Iodine at 80 kVp is about twice as bright as at 120 kVp.', '00180080': 'Repetition time in ms.', '00180081': 'Echo time in ms.', '00180087': 'Field strength in tesla.', '00180088': 'Meant as the distance between slice centres. Some machines write the gap instead. Compute it from the positions.', '00181164': 'Pixel size on the detector. The patient is in front of it, so everything looks larger. Do not measure organs with this number without a correction.', '00181210': 'Reconstruction kernel. Radiomics and networks change their result with it.', '00185100': 'HFS: head first, lying on the back. Already contained in the position and the orientation, so do not apply it twice.', '00186011': 'Ultrasound: which part of the screen is a picture and how many centimetres one pixel is.',
    '0020000D': 'The same for all pictures of one examination.', '0020000E': 'The same for all pictures of one series.', '00200013': 'A running number. It may start at the foot or at the head, or have gaps. Do not sort by it.', '00200032': 'Centre of the first pixel in mm: x towards the left hand, y towards the back, z towards the head. Sort slices with this.', '00200037': 'Two arrows. First three numbers: direction along a row. Last three: direction down a column. Their cross product points through the slices.', '00200052': 'Two series with the same frame of reference share one coordinate system and can be laid over each other without registration, if the patient did not move.', '00200020': 'For projections: letters for the row and the column direction, such as L\\F.', '00200062': 'L or R. The film marker is burned in, this one can be searched.',
    '00280002': '1 for grey, 3 for colour.', '00280004': 'MONOCHROME2: small numbers are black. MONOCHROME1: small numbers are white. Forget it and the film is inverted.', '00280010': 'Number of rows, that is the height.', '00280011': 'Number of columns, that is the width.', '00280030': 'First number: distance between rows. Second number: distance between columns. Mixing them up goes unnoticed as long as pixels are square.', '00280100': 'Bits set aside per pixel.', '00280101': 'Bits really used. The rest may hold old overlays.', '00280103': '0: whole numbers from zero. 1: with a minus sign. Read signed data as unsigned and air turns white.', '00280120': 'This stored number means "outside the picture". Exclude it before computing anything.', '00280301': 'YES: text is burned into the pixels. Removing the name from the header is then not enough.', '00281050': 'Suggested window centre. May hold several values.', '00281051': 'Suggested window width.', '00281052': 'Add this after multiplying. For CT mostly -1024.', '00281053': 'Multiply the stored number by this. In PET it differs from slice to slice.', '00281054': 'HU for Hounsfield units.', '00120062': 'YES: somebody has removed the name.', '7FE00010': 'The picture: rows × columns numbers, one after the other.', '00180010': 'Free text for the contrast agent. Often empty even when contrast was given.',
  };
  const SRC = { ct: 'CT, 40 slices', mr: 'MR, sagittal', dx: 'Radiograph', us: 'Ultrasound', own: 'Your file' };
  // ---------- messages of one examination ----------
  const LANE = ['EHR', 'RIS', 'Scanner', 'PACS', 'AI', 'Reader'], T0 = '20261223';
  const STEP = [
    { t: '08:15', a: 0, b: 1, n: 'Order', p: 'HL7 v2, ORM^O01', say: 'The ward asks for a CT. Placer number: ORD-4711.', m: ['MSH|^~\\&|EHR|WARD7|RIS|RAD|20261223081503||ORM^O01^ORM_O01|MSG0001|P|2.5.1', 'PID|1||ONE-PATIENT^^^HOSP^MR||PHANTOM^ONE||19800101|O', 'PV1|1|I|W7^12^A', 'ORC|NW|ORD-4711', 'OBR|1|ORD-4711||CTABD^CT abdomen with contrast^LOCAL' + '|'.repeat(27) + '^Pain in the right upper belly'], k: 'Fields are separated by |, parts of a field by ^. Field 3 of PID is the patient number, field 31 of OBR the reason.' },
    { t: '09:02', a: 2, b: 1, n: 'Who is next?', p: 'DICOM C-FIND, modality worklist', say: 'The scanner asks for its list, so that nobody has to type a name.', m: ['Affected SOP class   1.2.840.10008.5.1.4.31', '(0010,0010) PN  *', '(0010,0020) LO', '(0008,0050) SH', '(0020,000D) UI', '(0040,0100) SQ', '  (0008,0060) CS  CT', '  (0040,0001) AE  CT_1', '  (0040,0002) DA  20261223'], k: 'Filled elements are the search, empty ones are what the scanner wants back.' },
    { t: '09:02', a: 1, b: 2, n: 'One patient', p: 'C-FIND response, pending', say: 'Name, number, order and the study identifier come from one source.', m: ['Status               FF00H  pending: one match follows', '(0010,0010) PN  PHANTOM^ONE', '(0010,0020) LO  ONE-PATIENT', '(0008,0050) SH  A-20817', '(0020,000D) UI  2.25.3289…', '(0040,1003) SH  STAT', 'Status               0000H  finished'], k: 'The RIS gives the study its identifier before the first picture exists.' },
    { t: '09:10', a: 2, b: 1, n: 'Started', p: 'DICOM MPPS, N-CREATE', say: 'Modality performed procedure step: the examination has begun.', m: ['Affected SOP class   1.2.840.10008.3.1.2.3.3', '(0040,0252) CS  IN PROGRESS', '(0040,0244) DA  20261223', '(0040,0245) TM  091004', '(0040,0241) AE  CT_1'], k: 'Now the RIS can show who lies on which table.' },
    { t: '09:14', a: 2, b: 3, n: '240 pictures', p: 'DICOM association, then C-STORE', say: 'Both sides first agree on what they can send and receive.', m: ['A-ASSOCIATE-RQ   calling CT_1, called PACS', '  context 1  CT Image Storage', '    JPEG lossless SV1 | explicit little endian', 'A-ASSOCIATE-AC   context 1: accepted, JPEG lossless', 'C-STORE-RQ       instance 2.25.8821…', 'C-STORE-RSP      0000H  success', '                 … 239 more'], k: 'There is no message that says "that was the last one". Software behind the archive has to work out when a series is complete.' },
    { t: '09:16', a: 2, b: 3, n: 'Safe?', p: 'Storage commitment, N-ACTION', say: 'The scanner may delete its copy only after this answer.', m: ['Affected SOP class   1.2.840.10008.1.20.1', 'N-ACTION-RQ     240 instances listed', 'N-EVENT-REPORT  event 1: all are stored safely'], k: 'Event 2 means that some are missing, with a list.' },
    { t: '09:16', a: 2, b: 1, n: 'Done, dose', p: 'MPPS N-SET', say: 'The scan is finished. A dose report goes to the archive as its own object.', m: ['(0040,0252) CS  COMPLETED', '(0040,0340) SQ  series and number of pictures', 'X-Ray Radiation Dose SR  CTDIvol 8.1 mGy, DLP 390 mGy·cm'], k: 'The number of pictures in this message is the best way to know whether a series is complete.' },
    { t: '09:17', a: 3, b: 4, n: 'Copy to the AI', p: 'Routing rule, C-STORE', say: 'A rule decides which series the algorithm sees.', m: ['if  Modality == "CT"', 'and ImageType has "ORIGINAL"', 'and SliceThickness <= 1.25', 'and ConvolutionKernel in tested_kernels', 'then send to AI_GPU:11112'], k: 'Most "wrong" results of algorithms come from a series they should never have received.' },
    { t: '09:21', a: 4, b: 3, n: 'Result', p: 'DICOMweb, STOW-RS', say: 'Outlines as a segmentation object, numbers as a structured report.', m: ['POST /dicom-web/studies HTTP/1.1', 'Content-Type: multipart/related;', '  type="application/dicom"; boundary=x1', '', '--x1', '(SEG: labels with codes, same frame of reference)', '--x1', '(SR TID 1500: volume 14.2 ml, refers to 240 images)', '--x1--', '', 'HTTP/1.1 200 OK'], k: 'SEG and SR can be read by any viewer. A coloured screenshot cannot be measured, corrected or searched.' },
    { t: '09:21', a: 4, b: 1, n: 'Look here first', p: 'HL7 v2 ORU^R01 or FHIR', say: 'The case moves up in the list.', m: ['MSH|^~\\&|AI|RAD|RIS|RAD|20261223092107||ORU^R01^ORU_R01|MSG0140|P|2.5.1', 'PID|1||ONE-PATIENT^^^HOSP^MR||PHANTOM^ONE', 'OBR|1|ORD-4711|A-20817|CTABD^CT abdomen with contrast^LOCAL', 'OBX|1|CWE|PRIO^Suggested priority^LOCAL||HIGH^High^LOCAL||||||F'], k: 'A flag changes the order of reading, never the content of the report.' },
    { t: '09:24', a: 5, b: 3, n: 'Earlier studies?', p: 'DICOMweb, QIDO-RS', say: 'The viewer searches over the web interface of the archive.', m: ['GET /dicom-web/studies?PatientID=ONE-PATIENT', '    &ModalitiesInStudy=CT&limit=20 HTTP/1.1', 'Accept: application/dicom+json', '', '[{ "0020000D": { "vr": "UI", "Value": ["2.25.3289…"] },', '   "00080020": { "vr": "DA", "Value": ["20261223"] },', '   "00201208": { "vr": "IS", "Value": [240] } }]'], k: 'The keys are the DICOM tags without comma.' },
    { t: '09:24', a: 3, b: 5, n: 'Pictures', p: 'DICOMweb, WADO-RS', say: 'Only the slices on the screen are fetched.', m: ['GET /dicom-web/studies/2.25.3289…/series/2.25.71…', '    /instances/2.25.8821…/frames/1 HTTP/1.1', 'Accept: multipart/related;', '  type="application/octet-stream"', '', 'HTTP/1.1 200 OK', '(262,144 numbers of 16 bit)'], k: 'This is how viewers in a browser scroll through a thousand slices.' },
    { t: '09:32', a: 5, b: 1, n: 'Report signed', p: 'HL7 v2 ORU^R01', say: 'Text, status final, who signed it.', m: ['MSH|^~\\&|DICT|RAD|RIS|RAD|20261223093212||ORU^R01^ORU_R01|MSG0177|P|2.5.1', 'OBR|1|ORD-4711|A-20817|CTABD^CT abdomen with contrast^LOCAL', 'OBX|1|TX|FIND^Findings^LOCAL||Stone in the gallbladder, wall 5 mm.||||||F', 'OBX|2|TX|IMP^Impression^LOCAL||Acute cholecystitis.||||||F'], k: 'Status P is preliminary, F final, C corrected.' },
    { t: '09:32', a: 1, b: 0, n: 'To the ward', p: 'HL7 v2 or FHIR DiagnosticReport', say: 'The same content as a modern web resource.', m: ['{ "resourceType": "DiagnosticReport",', '  "status": "final",', '  "code": { "text": "CT abdomen with contrast" },', '  "subject": { "reference": "Patient/one-patient" },', '  "imagingStudy": [{ "reference": "ImagingStudy/3289" }],', '  "conclusion": "Acute cholecystitis." }'], k: 'FHIR is easier to build with. In most hospitals HL7 v2 still carries the traffic.' },
  ];
  const FAIL = {
    none: ['Everything works', -1],
    ae: ['Wrong AE title', 4, ['A-ASSOCIATE-RQ   calling CT_1, called PACS1', 'A-ASSOCIATE-RJ   result 1  rejected, permanent', '                 source 1  service user', '                 reason 7  called AE title not recognised'], 'The archive does not know the name it was called by. Compare AE title (capital letters count), address and port on both sides. Reason 3 would mean that it does not know the caller.'],
    syntax: ['No common language', 4, ['A-ASSOCIATE-RQ   context 1  CT Image Storage', '                   JPEG 2000 only', 'A-ASSOCIATE-AC   context 1  result 4', '                   transfer syntaxes not supported', 'nothing is sent'], 'The connection stands, but the archive cannot read this compression. Offer uncompressed explicit little endian as a second choice.'],
    full: ['Archive full', 4, ['C-STORE-RQ       instance 137 of 240', 'C-STORE-RSP      A700H  refused: out of resources', 'A-ABORT'], 'The scanner keeps the pictures in its queue. Do not delete them there. Free space, then send again. Double pictures do no harm: same instance UID.'],
    part: ['Three slices lost', 7, ['received          237 instances', 'MPPS says         240', 'positions         gap of 10 mm at z = 1121'], 'The algorithm must notice this and refuse, or a clot in the gap is reported as "no clot". Compare with the MPPS number and check that the slice distance is even.'],
    who: ['Wrong patient chosen', 2, ['(0010,0010) PN  PHANTOM^TWO', '(0010,0020) LO  TWO-PATIENT', 'Status               0000H'], 'Every later message says "success". No computer finds this. A person does: compare name, age and earlier pictures. Then stop, correct it in the archive by a formal patient update, tell the ward.'],
    late: ['AI too late', 8, ['09:32  report signed', '09:47  STOW-RS: finding not in the report'], 'Decide before going live who is told, how fast, and that the report gets an addendum. A result that nobody sees is a risk, not a help.'],
  };
  App.station({
    id: 'dicom', title: 'Inside a DICOM file', find: 'DICOM tag header pixel data transfer syntax rescale slope intercept orientation position spacing UID anonymise de-identify HL7 FHIR DICOMweb PACS RIS worklist MPPS C-STORE C-FIND AE title SEG SR export download viewer open file',
    lede: 'A picture is a few hundred labelled values and one long block of numbers. Read the bytes, break single steps, or open a file of your own.',
    state: { view: 'file', src: 'ct', i: 20, tag: '00281052', slope: false, sign: false, order: false, mono: false, orient: false, sort: 'pos', step: 4, fail: 'none', play: false, strip: false },
    build(c) {
      const { S, ui } = c, FILE = '"a t t" 1.08fr "e x d" 1fr / minmax(0,1fr) minmax(0,1.32fr) minmax(0,.86fr)', NET = '"n m" 1fr / minmax(0,1.5fr) minmax(0,1fr)'; c.layout(FILE);
      const fa = c.film('a', { cap: 'Decoded', onWheel: d => { S.i = clamp(S.i + d, 1, L.length); } }), fe = c.film('e', { cap: 'Cut across the stack', window: false, onPick: (x, y, ph) => { if (ph !== 'up' && L.length > 1) S.i = clamp(L.length - Math.floor(y), 1, L.length); }, paint: line }), hx = c.graphic('x', { cap: 'The same bytes', paint: bytes }), sc = c.scene('d', { eye: [-620, -760, 520], at: [0, 0, 1090], up: [0, -1, 0], min: 300, max: 3200, fov: 32, plate: false }), nt = c.graphic('n', { cap: 'One examination, fourteen messages', paint: ladder, onPick: (x, y, ph) => { const i = rows.findIndex(r => y > r[0] && y < r[1]); if (ph === 'down' && i >= 0) S.step = i; nt.cv.style.cursor = i >= 0 ? 'pointer' : 'default'; } });
      const find = h('input', { type: 'search', placeholder: 'Filter: name, tag or value', 'aria-label': 'Filter elements', oninput: () => list() }), tb = h('tbody'), note = h('p.hint2'), tp = c.panel('t', h('div.dumphead', null, find, note), h('table.dump', null, tb)), mp = c.panel('m'); mp.classList.add('msgbox');
      let sets = {}, F = [], L = [], rows = [], px = null, body = null, outl = [], own = null, seq = 0, u = 0, zoomed = ''; const scr = Sh.screen(256, 256), edge = Sh.line([[0, 0, 0], [0, 0, 1]], 0xffe14d, 1); scr.renderOrder = 4; edge.renderOrder = 9; sc.add(scr, edge);
      const wrong = () => ({ slope: S.slope, sign: S.sign, order: S.order, mono: S.mono }), cur = () => L[clamp(S.i, 1, L.length) - 1], n3 = (f, t) => f.num(t);
      // ---------- making the files ----------
      const base = (mod, desc) => ({ mod, desc, study: D.uid(), series: D.uid(), frame: D.uid(), snum: 2 });
      async function make(k) {
        if (k === 'ct') { await c.volume('trunk', { progress: p => fa.busy(p) }); const o = base('CT', 'Abdomen 6 mm portal'), n = 256, f = 380, N = 40, R = IL.gaussian(IL.rng(4)), q = []; for (let i = 0; i < N; i++) { const z = 1000 + i * 6, a = App.gpu.slab({ region: 'trunk', P: [-f / 2, -f / 2, z - 2.5], U: [f, 0, 0], W: [0, f, 0], T: [0, 0, 5], w: n, h: n, art: 90, ven: 130 }), b = IL.blur2(Float32Array.from(a, v => v > -900 ? v + 26 * R() : v), n, n, .55); for (let y = 0, p = 0; y < n; y++) for (let x = 0; x < n; x++, p++) if ((x - 127.5) ** 2 + (y - 127.5) ** 2 > 128 * 128) b[p] = -3024; q.push(D.image({ ...o, img: b, rows: n, cols: n, spacing: [f / n, f / n], pos: [-f / 2 + f / n / 2, -f / 2 + f / n / 2, z], row: [1, 0, 0], col: [0, 1, 0], thick: 5, slope: 1, inter: -1024, wc: 40, ww: 400, num: N - i, extra: { '00080050': 'A-20817', '00180015': 'ABDOMEN', '00180060': 120, '00181210': 'SOFT', '00180088': 6, '00280120': -2000, '00280301': 'NO', '00180010': 'IODINE 350' } })); if (i % 10 === 9) await new Promise(r => setTimeout(r)); } return q; }
        if (k === 'mr') { const o = base('MR', 'T2 TSE sagittal'), f = 270, d = f / 256, z0 = 1085, y0 = 22, N = 9; fa.busy(.2); const A = await Promise.all(Array.from({ length: N }, (_, i) => App.sim.mrScan(c, { plane: 'sag', at: (i - 4) * 5, fov: f, cy: y0, cz: z0, seq: { seq: 'SE', TR: 3500, TE: 100, B0: 1.5 }, thick: 4, nex: 2, coil: .3, seed: 5 + i }))); const top = App.sim.mrWindow(A[4].img, .985); return A.map((r, i) => D.image({ ...o, img: r.img.map(v => v / top.ww * 1200), rows: 256, cols: 256, spacing: [d, d], pos: [(i - 4) * 5, y0 - f / 2 + d / 2, z0 + f / 2 - d / 2], row: [0, 1, 0], col: [0, 0, -1], thick: 4, slope: 1.37, wc: 600, ww: 1200, num: i + 1, extra: { '00080050': 'A-20818', '00180015': 'LSPINE', '00180020': 'SE', '00180021': 'SK', '00180023': '2D', '00180080': 3500, '00180081': 100, '00180087': 1.5, '00180088': 5, '00281052': 0, '00281053': 1.37 } })); }
        if (k === 'dx') { fa.busy(.2); const s = await App.sim.scout({ px: 1, progress: p => fa.busy(p) }), y0 = 260, H = 320, img = new Float32Array(s.w * H); for (let i = 0; i < img.length; i++) img[i] = 4095 * (1 - s.img[y0 * s.w + i]); return [D.image({ ...base('DX', 'Chest PA'), img, rows: H, cols: s.w, wc: 2047, ww: 3900, num: 1, extra: { '00080008': ['ORIGINAL', 'PRIMARY'], '00080050': 'A-20819', '00180015': 'CHEST', '00180060': 125, '00181164': [1, 1], '00185101': 'PA', '00200020': ['L', 'F'], '00280004': 'MONOCHROME1', '00280101': 12, '00280102': 11 } })]; }
        fa.busy(.3); const s = us.skinAt([-52, -300, 1106], [-52, 0, 1106], IL.patient.skinWhole('up')), r = await c.run('us.bmode', { probe: us.PROBES.curved, depth: 130, f: 4, focus: 70, pose: us.poseOn(s.p, [0, -1, 0], 0, 0, 0), opts: { erect: false, region: 'all', findings: ['gallstone'] }, gain: 0, dr: 60, tgc: [0, 0, 0, 0, 0, 0, 0, 0], W: 420, H: 420, noise: .5, seed: 3 }), W = 560, H = 480, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(420, 420); r.img.forEach((v, i) => { const q = v === v ? clamp(v, 0, 255) : 0; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = q; im.data[i * 4 + 3] = 255; }); g.fillRect(0, 0, W, H); g.putImageData(im, 70, 48); g.fillStyle = '#dfe8f0'; g.font = '600 17px "Inter","Segoe UI",sans-serif'; g.fillText('PHANTOM, ONE', 14, 24); g.fillText('ID ONE-PATIENT', 200, 24); g.fillText('01 Jan 1980', 400, 24); const px = g.getImageData(0, 0, W, H).data, b = new Uint8Array(W * H * 3); for (let i = 0; i < W * H; i++) { b[i * 3] = px[i * 4]; b[i * 3 + 1] = px[i * 4 + 1]; b[i * 3 + 2] = px[i * 4 + 2]; } const dx = r.view.mm / 10, o = base('US', 'Gallbladder'), one = D.open(D.image({ ...o, img: new Float32Array(4), rows: 2, cols: 2, wc: 128, ww: 256 })), set = {}; for (const e of one.els) if (!e.tag.startsWith('0002') && e.tag !== '7FE00010') set[e.tag] = e.vr === 'US' ? +e.text : e.text.includes('\\') ? e.text.split('\\') : e.text;
        delete set['00180050']; delete set['00185100']; delete set['00200052']; return [D.file(Object.assign(set, { '00080008': ['ORIGINAL', 'PRIMARY'], '00080050': 'A-20820', '00180015': 'ABDOMEN', '00186011': D.seq([{ '00186012': 1, '00186014': 1, '00186016': 0, '00186018': 70, '0018601A': 48, '0018601C': 489, '0018601E': 467, '00186024': 3, '00186026': 3, '0018602C': dx, '0018602E': dx }]), '00280002': 3, '00280004': 'RGB', '00280006': 0, '00280010': H, '00280011': W, '00280100': 8, '00280101': 8, '00280102': 7, '00280103': 0, '00280301': 'YES', '7FE00010': b }))];
      }
      // ---------- loading, sorting ----------
      async function load() {
        const me = ++seq, k = S.src; if (k === 'own') { if (!own) { fa.blank('Choose DICOM files with the button below, or drop them here. They stay on this computer.'); fe.blank(''); F = []; L = []; px = null; list(); hx.redraw(); stack(); c.touch(); return; } F = own; } else { fe.message(null); try { F = sets[k] || (sets[k] = (await make(k)).map((b, i) => ({ name: `IM${String(1 + (i * 17 + 5) % 97).padStart(4, '0')}`, f: D.open(b) }))); } catch (e) { if (e === App.STALE || (e && e.stale) || !c.alive) return; throw e; } } if (!c.alive || me !== seq) return; fa.busy(null); sort(); if (k !== zoomed) { zoomed = k; S.i = L.length > 1 ? Math.ceil(L.length / 2) : 1; } stack(); show(); list(); across(); place();
      }
      const along = f => { const p = n3(f, '00200032'), o = n3(f, '00200037'); return p && o && o.length === 6 ? V.dot(p, V.cross(o.slice(0, 3), o.slice(3))) : 0; };
      function sort() { L = F.slice(); if (S.sort === 'pos') L.sort((a, b) => along(a.f) - along(b.f)); else if (S.sort === 'num') L.sort((a, b) => (n3(a.f, '00200013') || [0])[0] - (n3(b.f, '00200013') || [0])[0]); else L.sort((a, b) => a.name < b.name ? -1 : 1); }
      const spacing = f => n3(f, '00280030') || n3(f, '00181164') || (n3(f, '0018602C') ? [n3(f, '0018602E')[0] * 10, n3(f, '0018602C')[0] * 10] : null), dist = () => { if (L.length < 2) return null; const z = L.map(q => along(q.f)).sort((a, b) => a - b), g = z.slice(1).map((v, i) => v - z[i]); g.sort((a, b) => a - b); return { med: g[g.length >> 1], min: g[0], max: g[g.length - 1] }; };
      let lastKey = '';
      async function show() {
        const q = cur(); if (!q) return; const f = q.f, me = seq, names = () => { fa.corner('tl', (f.get('00100010') || '').replace('^', ', ')); fa.corner('tr', L.length > 1 ? `${S.i} of ${L.length}` : ''); fa.corner('bl', f.get('0008103E') || f.get('00080060') || ''); }, none = t => { px = null; fa.blank(t); names(); c.touch(); }; let r; try { r = D.pixels(f, 0, wrong()); } catch (e) { none(e.message); return; }
        if (r.frags) { const jpg = /4\.50$/.test(f.ts); if (!jpg) { none(`Compressed: ${f.syntax}. The labels can be read here. The picture needs a decoder, for example pylibjpeg.`); return; } try { const g = r.frags.slice(1), bm = await createImageBitmap(new Blob(g.map(([o, n]) => f.bytes.slice(o, o + n)), { type: 'image/jpeg' })), cv = document.createElement('canvas'); cv.width = r.cols; cv.height = r.rows; const x = cv.getContext('2d'); x.drawImage(bm, 0, 0); r = { rows: r.rows, cols: r.cols, rgb: x.getImageData(0, 0, r.cols, r.rows).data }; } catch (e) { none('The JPEG inside could not be decoded.'); return; } if (me !== seq || !c.alive) return; }
        px = r; const mm = spacing(f), wc = n3(f, '00281050'), ww = n3(f, '00281051'), unit = f.get('00281054') || (f.get('00080060') === 'CT' && !S.slope ? 'HU' : ''), key = S.src + (wc || '') + (f.get('0020000E') || ''); if (r.rgb && S.strip) for (let i = 0; i < r.cols * Math.round(r.rows * .085) * 4; i++) r.rgb[i] = i % 4 === 3 ? 255 : 0;
        fa.set({ a: r.a, rgb: r.rgb, w: r.cols, h: r.rows, mm: mm ? [mm[1], mm[0]] : 1, wc: wc ? wc[0] : undefined, ww: ww ? ww[0] : undefined, unit: S.slope ? 'stored' : unit, dec: 0, key, frame: true }); names(); fa.caption('Decoded', S.slope || S.sign || S.order || S.mono ? 'with a step left out' : 'number, then window'); setTimeout(place, 30); c.touch();
      }
      // ---------- cut across the stack ----------
      async function across() {
        const me = seq; if (L.length < 3) { fe.blank(S.src === 'own' && !L.length ? '' : `${L.length === 1 ? 'One picture alone' : 'Two pictures'} cannot be cut across.`); return; } const f0 = L[0].f, w = (n3(f0, '00280011') || [0])[0], N = L.length, a = new Float32Array(w * N), q = wrong(); try { for (let k = 0; k < N; k++) { const r = D.pixels(L[k].f, 0, q); if (!r.a || r.cols !== w) { fe.blank(r.a ? 'These pictures differ in size.' : 'Colour or compressed pictures are not cut across here.'); return; } a.set(r.a.subarray((r.rows >> 1) * w, (r.rows >> 1) * w + w), (N - 1 - k) * w); } } catch (e) { fe.blank(e.message); return; }
        if (me !== seq) return; const d = dist(), mm = spacing(f0) || [1, 1], wc = n3(f0, '00281050') || [], ww = n3(f0, '00281051') || []; fe.set({ a, w, h: N, mm: [mm[1], Math.max(.2, d ? d.med || 1 : 1)], wc: wc[0], ww: ww[0], win: false, key: 'x' + S.src }); fe.caption('Cut across the stack', { pos: 'sorted by position', num: 'sorted by instance number', file: 'in the order of the file names' }[S.sort]);
      }
      function line() { if (!fe.im || L.length < 3) { fe.marks([]); return; } const y = L.length - S.i + .5; fe.marks([{ line: [[0, y], [fe.im.w, y]], width: 1.6, exact: true }]); }
      // ---------- the list of elements ----------
      const tagText = t => `(${t.slice(0, 4)},${t.slice(4)})`;
      function list() {
        const q = cur(); if (!q) { tb.replaceChildren(); note.textContent = ''; return; } const w = find.value.trim().toLowerCase().replace(/[(),\s]/g, ''), E = q.f.els.filter(e => !w || (e.tag + e.name + e.text + e.vr).toLowerCase().replace(/[(),\s]/g, '').includes(w)); if (!q.f.els.some(e => e.tag === S.tag)) S.tag = '00100010';
        tb.replaceChildren(...E.slice(0, 700).map(e => { const r = h('tr' + (NOTE[e.tag] ? '.key' : ''), { 'aria-selected': e.tag === S.tag, tabindex: -1, onclick: () => { S.tag = e.tag; } }, h('td', { style: { 'padding-left': 8 + e.depth * 14 + 'px' } }, tagText(e.tag)), h('td', null, e.vr), h('td', null, e.name), h('td', null, e.text.length > 90 ? e.text.slice(0, 88) + '…' : e.text)); r.tag = e.tag; return r; })); pick();
      }
      function pick() { let row = null; for (const r of tb.children) { const on = r.tag === S.tag && !row; r.setAttribute('aria-selected', on); if (on) row = r; } if (row) { const a = row.offsetTop - 84, b = row.offsetTop - tp.clientHeight + 60; if (tp.scrollTop > a || tp.scrollTop < b) tp.scrollTop = Math.max(0, row.offsetTop - tp.clientHeight / 2); } const say = NOTE[S.tag] || ''; note.textContent = (S.src === 'own' ? say.replace(' This one is invented.', '') : say) || 'Yellow names have an explanation. Click one.'; hx.redraw(); }
      // ---------- the bytes ----------
      function bytes(g, w, hh) {
        const q = cur(); if (!q) return; const f = q.f, e = f.els.find(x => x.tag === S.tag); if (!e) return; const per = w < 430 ? 8 : 12, fs = clamp(w / (per * 2.02 + 4.6), 8.5, 13), cw = fs * .55 * 2.62, x0 = 12 + fs * 3.4, x1 = x0 + per * cw + 10, lh = fs * 1.52, y0 = 40, n = Math.floor((hh - y0 - 26) / lh), start = Math.max(0, Math.floor(e.off / per) - 1) * per, C = (i) => i < e.off || i >= e.off + e.head + Math.min(e.len, 1e9) ? '#5f7a95' : i < e.off + 4 ? '#6db4f2' : i < e.off + 6 && e.head > 6 && f.ts !== '1.2.840.10008.1.2' ? '#f0a848' : i < e.off + e.head ? '#46c9b8' : '#ffffff'; g.font = `${fs}px "Cascadia Mono",Consolas,monospace`; g.textBaseline = 'middle';
        for (let r = 0; r < n; r++) { const o = start + r * per, y = y0 + r * lh; if (o >= f.bytes.length) break; g.fillStyle = '#5f7a95'; g.fillText(o.toString(16).toUpperCase().padStart(5, '0'), 10, y); for (let k = 0; k < per && o + k < f.bytes.length; k++) { const b = f.bytes[o + k]; g.fillStyle = C(o + k); g.fillText(b.toString(16).toUpperCase().padStart(2, '0'), x0 + k * cw, y); g.fillText(b > 31 && b < 127 ? String.fromCharCode(b) : '.', x1 + k * fs * .58, y); } }
        const y = hh - 13; let x = 10; for (const [t, col] of [['tag', '#6db4f2'], ['type', '#f0a848'], ['length', '#46c9b8'], ['value', '#ffffff']]) { g.fillStyle = col; g.fillRect(x, y - 4, 9, 9); pen.text(g, t, x + 14, y, { size: 12 }); x += 24 + t.length * 7; }
      }
      // ---------- position in the patient ----------
      function stack() {
        for (const o of outl) o.parent.remove(o); outl = []; const real = S.src !== 'own', f0 = F[0] && F[0].f, pose = f0 && n3(f0, '00200032'); if (real && !body) { body = App.patient3d(sc, { pose: 'down', organs: ['bone', 'liver', 'kidney'], region: 'all', s: 3.4 }); } if (body) body.visible = real; sc.message(!f0 ? '' : pose ? null : S.src === 'us' ? 'An ultrasound picture does not know where in the body it was taken.' : S.src === 'dx' ? 'A projection has no position: it is the sum of everything along the beam.' : 'This file gives no position.'); if (body && !pose) body.visible = false;
        scr.visible = edge.visible = !!pose; if (!pose) { sc.invalidate(); return; } const step = Math.max(1, Math.round(F.length / 14)); F.forEach((q, i) => { if (i % step) return; const e = Sh.line(corners(q.f), 0x7fb2e6, .45); outl.push(e); sc.add(e); }); if (!real) { const P = F.map(q => corners(q.f)[0]).concat(F.map(q => corners(q.f)[2])), lo = [0, 1, 2].map(k => Math.min(...P.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max(...P.map(p => p[k]))), m = V.mul(V.add(lo, hi), .5), r = V.len(V.sub(hi, lo)); sc.look(V.add(m, V.mul(V.norm([-.62, -.76, .5]), r * 1.9)), m); } else sc.look(S.src === 'mr' ? [-420, -560, 1420] : [-460, -600, 1450], [0, 0, S.src === 'mr' ? 1070 : 1115]);
      }
      function axes(f) { const p = n3(f, '00200032'), o = n3(f, '00200037'), s = n3(f, '00280030') || [1, 1], r = (n3(f, '00280010') || [1])[0], q = (n3(f, '00280011') || [1])[0]; if (!p || !o) return null; const X = S.orient ? [1, 0, 0] : o.slice(0, 3), Y = S.orient ? [0, 1, 0] : o.slice(3); return { P: V.sub(V.sub(p, V.mul(X, s[1] / 2)), V.mul(Y, s[0] / 2)), U: V.mul(X, s[1] * q), W: V.mul(Y, s[0] * r) }; }
      function corners(f) { const a = axes(f); if (!a) return [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; return [a.P, V.add(a.P, a.U), V.add(V.add(a.P, a.U), a.W), V.add(a.P, a.W), a.P]; }
      function place() { const q = cur(); if (!q) return; const a = axes(q.f); if (!a) return; scr.place(a.P, a.U, a.W); Sh.setLine(edge, corners(q.f)); if (fa.im && fa.off.width > 1) { scr.g.clearRect(0, 0, 256, 256); scr.g.drawImage(fa.off, 0, 0, 256, 256); scr.flush(); } sc.invalidate(); }
      // ---------- the messages ----------
      const stop = () => { const x = FAIL[S.fail]; return x[1] >= 0 && ['ae', 'syntax', 'full'].includes(S.fail) ? x[1] : 99; };
      function ladder(g, w, hh, t) {
        const n = STEP.length, X = i => 54 + (i + .5) * (w - 64) / LANE.length, y0 = 58, dy = (hh - y0 - 12) / n; rows = []; LANE.forEach((t2, i) => { g.strokeStyle = '#35506d'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(i), 50); g.lineTo(X(i), hh - 8); g.stroke(); pen.text(g, t2, X(i), 38, { align: 'center', bold: true, size: 13, color: '#e8f1fa' }); });
        STEP.forEach((s, i) => { const y = y0 + (i + .62) * dy, on = i === S.step, dead = i > stop(), bad = FAIL[S.fail][1] === i, col = bad ? '#ff8f7a' : on ? '#ffe14d' : dead ? '#3f5871' : '#8fb0cf', a = X(s.a), b = X(s.b), d = Math.sign(b - a); rows.push([y - dy * .62, y + dy * .38]); if (on) { g.fillStyle = '#24415f'; g.fillRect(4, y - dy * .6, w - 8, dy * .96); } pen.text(g, S.fail === 'late' && i === 8 ? '09:47' : s.t, 10, y - 4, { size: 11.5, color: '#93a9c0' }); if (dead) g.setLineDash([3, 4]); pen.arrow(g, a, y, b - d * 2, y, { color: col, width: on ? 2.4 : 1.6 }); g.setLineDash([]); pen.text(g, s.n, (a + b) / 2, y - 8, { align: 'center', size: 12.3, color: dead ? '#6f879f' : '#fff', halo: on ? '#24415f' : '#132438' }); if (on && S.play && !App.still.matches) { const k = u % 1; g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(a + (b - a) * k, y, 5, 0, 7); g.fill(); } if (bad) { g.strokeStyle = '#ff8f7a'; g.lineWidth = 2.4; const m = a + (b - a) * .82; g.beginPath(); g.moveTo(m - 5, y - 5); g.lineTo(m + 5, y + 5); g.moveTo(m + 5, y - 5); g.lineTo(m - 5, y + 5); g.stroke(); } });
      }
      function message() { const s = STEP[S.step], x = FAIL[S.fail], bad = x[1] === S.step, dead = S.step > stop(); mp.replaceChildren(h('h3', null, `${s.t}  ${LANE[s.a]} to ${LANE[s.b]}: ${s.n}`), h('p', null, s.say), h('p.proto', null, s.p), h('pre', null, (bad ? x[2] : dead ? ['never sent'] : s.m).join('\n')), h('p', null, bad ? x[3] : dead ? 'The chain broke earlier.' : s.k)); nt.redraw(); }
      // ---------- own files ----------
      const input = h('input', { type: 'file', multiple: true, hidden: true, onchange: () => { take([...input.files]); input.value = ''; } });
      async function take(files) { if (!files.length) return; fa.busy(.2); const got = [], bad = []; for (const x of files.slice(0, 1200)) { try { got.push({ name: x.name, f: D.open(new Uint8Array(await x.arrayBuffer())) }); } catch (e) { bad.push(e.message); } } if (!c.alive) return; fa.busy(null); if (!got.length) { App.toast(bad[0] || 'No DICOM file found'); if (S.src === 'own' && !own) fa.message(bad[0] || 'No DICOM file found.'); return; } const by = new Map(); for (const q of got) { const k = q.f.get('0020000E') || '?'; if (!by.has(k)) by.set(k, []); by.get(k).push(q); } own = [...by.values()].sort((a, b) => b.length - a.length)[0]; zoomed = ''; App.toast(`${own.length} ${own.length === 1 ? 'picture' : 'pictures'} opened${by.size > 1 ? `, the largest of ${by.size} series` : ''}`); S.view = 'file'; if (S.src === 'own') load(); else S.src = 'own'; }
      const stage = fa.el.parentNode; stage.addEventListener('dragover', e => { e.preventDefault(); }); stage.addEventListener('drop', e => { e.preventDefault(); take([...e.dataTransfer.files]); });
      const stamp = () => (cur().f.get('00080060') || 'dcm').toLowerCase(), saveOne = () => { const q = cur(); if (q) App.save(`${stamp()}_${String(S.i).padStart(4, '0')}.dcm`, q.f.bytes, 'application/dicom'); }, saveAll = () => { if (L.length) App.save(`${S.src === 'own' ? 'series' : 'one_patient_' + S.src}.zip`, D.zip(L.map((q, i) => [`IM${String(i + 1).padStart(4, '0')}.dcm`, q.f.bytes])), 'application/zip'); };
      function saveClean() { if (!L.length) return; const map = new Map(), days = -(20 + Math.floor(Math.random() * 300)), sum = {}; const Z = L.map((q, i) => { const r = D.clean(q.f, { map, days }); for (const k in r.log) sum[k] = Math.max(sum[k] || 0, r.log[k]); return [`ANON_${String(i + 1).padStart(4, '0')}.dcm`, r.bytes]; }); App.save('anonymous.zip', D.zip(Z), 'application/zip'); const burn = cur().f.get('00280301') === 'YES' || cur().f.get('00080060') === 'US'; App.toast(`Per file: ${sum.removed + sum.emptied} personal, ${sum.priv} private elements and ${sum.seq} sequences removed.` + (burn ? ' Text inside the pixels is still there.' : '')); }
      const single = f => ({ el: f, on: v => { f.style.display = v ? '' : 'none'; } }), P1 = [fa.el, fe.el, hx.el, sc.el, tp].map(single), P2 = [nt.el, mp].map(single), file = () => S.view === 'file';
      function views() { const f = file(); c.layout(f ? FILE : NET); P1.forEach(p => p.on(f)); P2.forEach(p => p.on(!f)); for (const v of c.views) v.resized(); if (!f) message(); }
      c.console(ui.group('Show', ui.seg('view', null, [['file', 'The file'], ['net', 'The network']]), ui.seg('src', null, () => Object.entries(SRC), { when: file }), ui.slider('i', 'Slice', 1, 40, 1, { when: s => file() && L.length > 1 && L.length <= 40 }), input),
        ui.group('Forget a step', ui.toggle('slope', 'Slope and intercept', { when: file }), ui.toggle('sign', 'The minus sign', { when: file }), ui.toggle('order', 'The byte order', { when: file }), ui.toggle('mono', 'MONOCHROME1', { when: file }), ui.toggle('orient', 'The orientation', { when: file })),
        ui.group('Order of slices', ui.seg('sort', null, [['pos', 'Position'], ['num', 'Instance number'], ['file', 'File name']], { when: file })),
        ui.group('What goes wrong', ui.seg('fail', null, Object.entries(FAIL).map(([k, v]) => [k, v[0]]), { when: () => !file() })), ui.group('Time', ui.slider('step', 'Message', 0, STEP.length - 1, 1, { when: () => !file(), fmt: v => String(v + 1) }), ui.toggle('play', 'Play', { when: () => !file() })),
        ui.group('Numbers', ui.read(() => { if (!file()) return [['Messages', String(STEP.length)], ['Fault', FAIL[S.fail][0]]]; const q = cur(); if (!q) return [['Files', 'none yet']]; const f = q.f, d = dist(), m = spacing(f), who = D.personal(f); return [['Written as', f.syntax], ['Elements', String(f.els.length)], ['Size', fmt(f.bytes.length / 1024) + ' KB'], m ? ['Pixel', `${sig(m[0], 3)} × ${sig(m[1], 3)} mm`] : ['Pixel', 'not given', 'warn'], d ? ['Slice distance', d.max - d.min > .02 ? `uneven, ${fmt(d.min, 2)} to ${fmt(d.max, 2)} mm` : fmt(d.med, 2) + ' mm', d.max - d.min > .02 ? 'warn' : 'ok'] : null, ['Personal elements', String(who.length), who.length ? 'warn' : 'ok']]; })),
        ui.group('Files!', ui.row(ui.button('Open files…', () => input.click(), { small: true, when: file }), ui.button('Save this one', saveOne, { small: true, when: file }), ui.button('Save series', saveAll, { small: true, when: file }), ui.button('Save without names', saveClean, { small: true, when: file })), ui.toggle('strip', 'Black out the top strip', { when: () => file() && S.src === 'us' })));
      views(); return {
        update(d) { if (d.has('view')) views(); if (d.has('step') || d.has('fail')) { if (d.has('fail') && !d.first && FAIL[S.fail][1] >= 0 && !d.has('step')) S.step = FAIL[S.fail][1]; message(); } if (d.first || d.has('src')) { load(); return; } if (d.has('sort')) { const q = cur(); sort(); S.i = Math.max(1, L.indexOf(q) + 1); across(); show(); list(); } if (S.i > L.length && L.length) S.i = L.length; const w = ['slope', 'sign', 'order', 'mono'].some(k => d.has(k)); if (w) across(); if (w || d.has('i') || d.has('strip')) { show(); place(); fe.redraw(); if (d.has('i')) list(); } if (d.has('orient')) { stack(); place(); } if (d.has('tag')) pick(); },
        frame(t, dt) { if (file() || !S.play) return; u += clamp(dt, 0, .05) * .7; if (u > 1.5) { u = 0; S.step = (S.step + 1) % STEP.length; } nt.redraw(); },
        actions: { open: () => input.click() }, values: () => ({ n: L.length, hu: px && px.a ? px.a[0] : 0 }),
      };
    },
  });
  const R = String.raw;
  App.text.dicom = {
    read: R`
## How to use this lab
The files are real. They were written a moment ago from the virtual patient, and any viewer can open them.
1. Click an element in the list. Its bytes light up below: {{tag}}, type, length, value.
2. [[Forget slope and intercept|src=ct;slope=true;sign=false;order=false]]. Every number is 1024 too high and the picture turns white.
3. [[Forget the minus sign|src=ct;slope=false;sign=true;order=false]]. The corners outside the scan circle turn white.
4. [[Swap the bytes|src=ct;slope=false;sign=false;order=true]]. Snow.
5. Sort by [[instance number|src=ct;order=false;sort=num]]: the body stands on its head. By [[file name|sort=file]]: scrambled. By [[position|sort=pos]]: right.
6. [[Forget the orientation|src=mr;orient=true]]. The sagittal spine lies flat in the patient.

> Files you open here stay on this computer. The page talks to no server.

## Four levels
| Level | Example | Identifier |
| Patient | One Patient | (0010,0020) with its issuer |
| Study | CT of today | (0020,000D) |
| Series | 6 mm, soft kernel | (0020,000E) |
| Instance | One slice | (0008,0018) |

## Ten elements to check before you trust a measurement
| Element | Tag | Question |
| [[Pixel spacing|src=ct;tag=00280030]] | (0028,0030) | In the patient, or only on the [[detector|src=dx;tag=00181164]] (0018,1164)? |
| [[Slice thickness|src=ct;tag=00180050]] | (0018,0050) | Below a third of the lesion? |
| [[Position|src=ct;tag=00200032]] | (0020,0032) | Even steps? No slice missing? |
| [[Kernel|src=ct;tag=00181210]] | (0018,1210) | Same as in the earlier study? |
| [[Tube voltage|src=ct;tag=00180060]] | (0018,0060) | Same, before comparing iodine? |
| [[Contrast|src=ct;tag=00180010]] | (0018,0010) | Empty does not mean "without" |
| [[Rescale|src=ct;tag=00281053]] | (0028,1053) | Applied? In MR it has no unit |
| [[Image type|src=ct;tag=00080008]] | (0008,0008) | Original or derived? |
| Laterality of the series, of the image | (0020,0060), (0020,0062) | Fits the marker on the film? Many files carry only one of the two |
| [[Burned-in text|src=us;tag=00280301]] | (0028,0301) | Name in the pixels? |

## Removing the name is not enough
A person can be recognised by
- **Text in the pixels**: [[ultrasound|src=us;strip=false]], secondary captures, scanned forms, dose sheets
- **Private elements**: some machines repeat the name there
- **Dates**: move all of one patient by the same number of days, so that intervals stay right
- **The face**: a thin head CT or MR can be rendered and recognised. Remove the face for sharing
- **File names, comments, reports** beside the pictures
The button "Save without names" follows the basic profile of the standard in a shortened form. It is made for learning. Use the tool of your hospital for real data.

## From order to report
[[Fourteen messages|view=net;step=0;fail=none]] carry one examination. Choose a fault and see where the chain breaks: [[wrong AE title|view=net;fail=ae]], [[no common compression|view=net;fail=syntax]], [[three slices lost|view=net;fail=part]], [[wrong patient|view=net;fail=who]].

! The most dangerous fault is the one where every message says "success".`,
    physics: R`
## From pixel to millimetre
$$ \vec P(r, c) = \vec S + c \, \Delta_c \, \vec X + r \, \Delta_r \, \vec Y $$
- $\vec S$: position (0020,0032), centre of the first pixel
- $\vec X, \vec Y$: orientation (0020,0037), first three and last three numbers
- $\Delta_r, \Delta_c$: pixel spacing (0028,0030), **rows first**
Coordinates grow to the patient's **left**, **posterior** and **superior** (LPS).

## Through the stack
$$ \vec n = \vec X \times \vec Y \qquad d = \vec S \cdot \vec n $$
Sort by d. The step in d is the true slice distance. For a tilted head scan the z value alone gives a wrong distance by the cosine of the tilt.

## From stored number to meaning
$$ HU = slope \cdot v + intercept $$
$$ y = \left( \frac{x - (c - 0.5)}{w - 1} + 0.5 \right) \cdot 255 $$
The second line is the window of the standard with centre c and width w. Values below 0 become black, above 255 white.

## PET: activity per body weight
$$ SUV = \frac{A \; [\text{Bq/ml}]}{D \; [\text{Bq}] \, / \, W \; [\text{g}]} $$
D is the injected dose, corrected for decay to the time the scanner used. Which time that was, *Decay Correction* (0054,1102) says as a code: START is the start of the scan, ADMIN the injection. The two need different formulas. This is the most frequent error in home-made PET viewers.

## Two worlds of coordinates
| World | x | y | z | Used by |
| LPS | left | back | head | DICOM, ITK, SimpleITK |
| RAS | right | front | head | NIfTI, FreeSurfer, 3D Slicer inside |
$$ x_{RAS} = -x_{LPS} \qquad y_{RAS} = -y_{LPS} $$
Forget it and the liver is on the left.

## Compression
| Kind | Factor | Note |
| Lossless (JPEG lossless, JPEG-LS, JPEG 2000) | 2 to 3 | Bit for bit the same |
| Lossy | 5 to 15 | Must be marked (0028,2110). Noise is lost first, then texture |
Networks are sensitive to lossy compression even where eyes see nothing.`,
    build: R`
## Load a series properly
${'```'}python
import numpy as np, pydicom
from pathlib import Path

def load(folder):
    ds = [pydicom.dcmread(p) for p in Path(folder).rglob("*") if p.is_file()]
    uid = max({d.SeriesInstanceUID for d in ds},
              key=lambda u: sum(d.SeriesInstanceUID == u for d in ds))
    ds = [d for d in ds if d.SeriesInstanceUID == uid]
    X, Y = np.array(ds[0].ImageOrientationPatient, float).reshape(2, 3)
    n = np.cross(X, Y)
    pos = lambda d: float(np.dot(d.ImagePositionPatient, n))
    ds.sort(key=pos)
    step = np.diff([pos(d) for d in ds])
    if step.min() <= 0 or np.ptp(step) > 0.01:
        raise ValueError(f"uneven slices: {step.min():.2f} to {step.max():.2f} mm")
    vol = np.stack([d.pixel_array * float(d.RescaleSlope) + float(d.RescaleIntercept)
                    for d in ds]).astype(np.float32)      # not int16: PET has fractions
    dr, dc = map(float, ds[0].PixelSpacing)
    first, last = (np.array(d.ImagePositionPatient, float) for d in (ds[0], ds[-1]))
    lps = np.eye(4)                      # voxel (column, row, slice) to mm
    lps[:3, 0], lps[:3, 1] = X * dc, Y * dr
    lps[:3, 2] = (last - first) / (len(ds) - 1)           # right for a tilted gantry too
    lps[:3, 3] = first
    return vol, lps                      # vol[slice, row, column]
${'```'}
NIfTI counts the column first and points to the left as minus, so two things change:
${'```'}python
import nibabel as nib
nii = nib.Nifti1Image(vol.transpose(2, 1, 0), np.diag([-1, -1, 1, 1]) @ lps)
nii.to_filename("ct.nii.gz")
${'```'}

## A receiver in twenty lines
${'```'}python
from pynetdicom import (AE, evt, AllStoragePresentationContexts,
                        ALL_TRANSFER_SYNTAXES)
from pynetdicom.sop_class import Verification

def on_store(event):
    ds = event.dataset
    ds.file_meta = event.file_meta
    ds.save_as(f"in/{ds.SOPInstanceUID}.dcm", enforce_file_format=True)
    return 0x0000                         # success

ae = AE(ae_title="AI_GPU")
ae.add_supported_context(Verification)     # answers the "ping", C-ECHO
for c in AllStoragePresentationContexts:   # compressed pictures are welcome too
    ae.add_supported_context(c.abstract_syntax, ALL_TRANSFER_SYNTAXES)
ae.start_server(("0.0.0.0", 11112), evt_handlers=[(evt.EVT_C_STORE, on_store)])
${'```'}
Still missing for real use: a check of the calling title, a limit on size, free disk space, a queue, and a rule for "series complete": no new slice for some time, and the number of pictures if somebody tells you (MPPS, or a query to the archive).

## Search and fetch over the web
${'```'}python
import requests
q = {"PatientID": "ONE-PATIENT", "ModalitiesInStudy": "CT", "limit": 20}
r = requests.get(f"{BASE}/studies", params=q,
                 headers={"Accept": "application/dicom+json"}, timeout=10)
for s in r.json():
    print(s["0020000D"]["Value"][0], s.get("00081030", {}).get("Value"))
${'```'}

## Give results back so that others can use them
| Object | For | Library |
| Segmentation (SEG) | Outlines, label by label | highdicom |
| Structured report, template 1500 | Measurements with reference to the slices | highdicom |
| Parametric map | ADC, FA, CBF as real numbers | highdicom |
| Presentation state | Window, arrows, zoom, no copy of the pixels | pydicom |
| Secondary capture | Last resort | pydicom |

## Test data that always bites
- Tilted gantry, missing slice, two slices at one position
- Slope that differs from slice to slice (PET)
- Pixels that are not square, 64 slices in one enhanced file
- Padding value outside the circle: here -3024 HU
- Big-endian and compressed files, empty strings instead of numbers
- Names with accents or in another script, set by (0008,0005)`,
    try: [['Make the CT turn white without touching the window', S => S.src === 'ct' && S.slope], ['Scramble the patient by sorting wrongly', S => S.sort === 'file' && S.src === 'ct'], ['Find the name burned into the ultrasound and black it out', S => S.src === 'us' && S.strip], ['Find the message in which three slices were lost', S => S.view === 'net' && S.fail === 'part' && S.step === 7], ['Lay the sagittal spine flat', S => S.src === 'mr' && S.orient]],
  };
})();
