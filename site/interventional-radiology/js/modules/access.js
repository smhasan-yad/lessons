/* Module 3: Access and the angiogram. Lesson text, questions, flashcards and numbers for this module.
   refs: ids from js/sources.js (or this module's own sources). reviewed: "YYYY-MM" when last checked. */
IRModule({
 key:"access", num:3, track:"foundations", title:"Access and the angiogram", sub:"Femoral and radial access, complications, injection rates, reading a run", color:"#34d399",
 reviewed:"2026-11",
 intro:`<p>Two hours after a femoral angiogram the nurse calls: the groin is swollen and there is a pulsatile lump. The outcome was largely set earlier, by where the needle went in, which vessel you chose and how you closed.</p>
 <p>This module lets you pick and obtain access safely, recognise and manage the common access complications, and read the run you obtain in a systematic way.</p>`,
 sources:{
  "lee-2022-cfa": {type:"paper", short:"Lee 2022 femoral vessels", year:2022, doi:"10.3390/medicina58020325", pmid:"35208648", cite:"Lee SH, Yu DU, Kim TK, Jeon JC, Jin SC, Choi WI, et al. Analysis of the common femoral artery and vein: anatomical morphology, vessel relationship, and factors affecting vessel size. Medicina (Kaunas). 2022;58(2):325."},
  "isovue-label": {type:"web", short:"Isovue label 2026", year:2026, cite:"Bracco Diagnostics. Isovue (iopamidol) injection: US prescribing information, Table 1. US FDA NDA 018735, 2026.", url:"https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/018735s074%2C020327s028lbl.pdf"},
  "rashid-2016-rao":{type:"review", short:"Rashid 2016 RAO", year:2016, doi:"10.1161/JAHA.115.002686", pmid:"26811162",
   cite:"Rashid M, Kwok CS, Pancholy S, Chugh S, Kedev SA, Bernat I, et al. Radial artery occlusion after transradial interventions: a systematic review and meta-analysis. J Am Heart Assoc. 2016;5(1):e002686."},
  "abdelazeem-2022-nitro":{type:"review", short:"Nitroglycerin radial meta-analysis", year:2022, doi:"10.1002/clc.23906", pmid:"36335609",
   cite:"Abdelazeem B, Abuelazm MT, Swed S, Gamal M, Atef M, Al-Zeftawy MA, et al. The efficacy of nitroglycerin to prevent radial artery spasm and occlusion during and after transradial catheterization: a systematic review and meta-analysis of randomized controlled trials. Clin Cardiol. 2022;45(12):1171-1183."},
  "yaganti-2013-femoral":{type:"paper", short:"Yaganti 2013 femoral landmarks", year:2013, doi:"10.1002/ccd.24335", pmid:"23292908",
   cite:"Yaganti V, Mejevoi N, Hasan O, Cohen M, Wasty N. Pitfalls associated with the use of current recommendations for fluoroscopy-guided common femoral artery access. Catheter Cardiovasc Interv. 2013;81(4):674-679."},
  "dzijan-2014-pseudoaneurysm":{type:"paper", short:"Dzijan-Horn 2014 pseudoaneurysm", year:2014, doi:"10.1161/CIRCINTERVENTIONS.113.000836", pmid:"24692534",
   cite:"Dzijan-Horn M, Langwieser N, Groha P, Bradaric C, Linhardt M, Bottiger C, et al. Safety and efficacy of a potential treatment algorithm by using manual compression repair and ultrasound-guided thrombin injection for the management of iatrogenic femoral artery pseudoaneurysm in a large patient cohort. Circ Cardiovasc Interv. 2014;7(2):207-215."},
  "houlind-2017-falseaneurysm":{type:"review", short:"Houlind 2017 false aneurysms", year:2017, doi:"10.23736/S0021-9509.16.09836-0", pmid:"28004900",
   cite:"Houlind K, Jepsen JM, Saicu C, Vammen S, Christensen JK, Ravn H. Current management of inguinal false aneurysms. J Cardiovasc Surg (Torino). 2017;58(2):278-283."},
  "mccarthy-2016-air":{type:"review", short:"McCarthy 2016 air embolism", year:2016, doi:"10.3390/jcm5110093", pmid:"27809224",
   cite:"McCarthy CJ, Behravesh S, Naidu SG, Oklu R. Air embolism: practical tips for prevention and treatment. J Clin Med. 2016;5(11):93."},
  "mirski-2007-air":{type:"review", short:"Mirski 2007 vascular air embolism", year:2007, doi:"10.1097/00000542-200701000-00026", pmid:"17197859",
   cite:"Mirski MA, Lele AV, Fitzsimmons L, Toung TJ. Diagnosis and treatment of vascular air embolism. Anesthesiology. 2007;106(1):164-177."}
 },
 topics:[
 {id:"femoral", title:"Femoral arterial access", refs:["lee-2022-cfa","yaganti-2013-femoral","core-radiology-2e"], html:`
  <div class="widget" data-w="femoral"></div>
  <ul><li>The <b>common femoral artery</b> is the most common access. Check distal pulses and capillary refill before and after.</li>
  <li>The CFA starts below the inguinal ligament. Lateral to medial: <b>NAVL</b> (nerve, artery, vein, lymphatics).</li>
  <li><b>Target: over the femoral head, at its inferomedial margin.</b> (1) The head is a hard backstop for compression. (2) The vein still lies mostly beside the artery there; lower down the artery overlaps it more. Too low and the needle may cross the femoral vein → <b>AV fistula</b> or pseudoaneurysm. Too high (above the inguinal ligament, near the inferior epigastric origin) → <b>retroperitoneal haematoma</b>.</li>
  <li><b>Landmarks are only a guide.</b> In one prospective series of 631 patients about 12% had a low-lying inferior epigastric loop (more often with a high BMI, which lowers the inguinal ligament and predisposes to high sticks) and about 15% had a high CFA bifurcation. Confirm position with fluoroscopy or ultrasound rather than the skin crease.</li>
  <li>Angle the needle <b>about 45° cranially</b> for retrograde access (toward the aorta) or <b>caudally</b> for antegrade access (down the leg).</li></ul>`},
 {id:"radial", title:"Transradial access", refs:["barbeau-2004-oximetry","rashid-2016-rao","abdelazeem-2022-nitro","core-radiology-2e"], html:`
  <div class="widget" data-w="barbeau"></div>
  <ul><li>Widely used for coronary work; gaining ground in IR, limited by operator experience.</li>
  <li><b>Pros:</b> earlier ambulation, better haemostasis, comfort. <b>Cons:</b> vasospasm, and <b>radial artery occlusion</b> (RAO), which loses the artery for future use.</li>
  <li><b>RAO:</b> a 66-study meta-analysis found <b>7.7%</b> within 24 h, falling to <b>5.5%</b> beyond a week (range under 1% to 33%). A <b>higher heparin dose</b> reduced RAO, and shorter compression with a patent radial pulse is advised.</li>
  <li><b>Spasm:</b> a vasodilator cocktail (nitroglycerin, verapamil) with heparin is standard practice. In randomised trials <b>subcutaneous</b> nitroglycerin reduced spasm and RAO, whereas intra-arterial and topical nitroglycerin were not clearly effective.</li>
  <li><b>Barbeau test</b> (an alternative to the Allen test): pulse oximeter on the ipsilateral <b>thumb</b> plus plethysmography during radial compression. Tracings are <b>type A</b> (no damping), <b>B</b> (slight damping), <b>C</b> (loss then recovery) or <b>D</b> (no recovery within 2 min). <b>Type D</b> → do not use transradial. In 1010 patients only <b>1.5%</b> were excluded this way, versus 6.3% by the modified Allen test.</li>
  <li><b>Reverse Barbeau</b> for ulnar access: oximeter on the <b>fifth finger</b> while compressing the ulnar artery.</li></ul>`},
 {id:"accesscx", title:"Complications of vascular access", refs:["dzijan-2014-pseudoaneurysm","houlind-2017-falseaneurysm","core-radiology-2e"], html:`
  <ul><li><b>Haematoma</b>: superficial (benign course) or <b>retroperitoneal</b> (can be fatal). RP risk rises with a high puncture above the inguinal ligament.</li>
  <li><b>Pseudoaneurysm</b>: about <b>1.5%</b> of femoral artery catheterisations in a series of 29,091. Colour Doppler: swirling <b>yin-yang</b> flow with high-velocity jet at the neck. Small ones (roughly under 2–3 cm) often thrombose on their own unless the patient is anticoagulated, so repeat the duplex. <b>Ultrasound-guided thrombin injection</b> is now the accepted standard for larger or persistent ones (97% overall success in one algorithm). Manual compression is kept for small ones, those without a definable neck, those next to a vessel, or those with an AV fistula. Surgery is for rupture, infection, skin necrosis or failure.</li>
  <li><b>AV fistula</b>: usually silent, may enlarge → high-output heart failure. Risk rises with a <b>low</b> puncture, where the femoral vein runs <i>deep</i> to the artery. Doppler: arterial flow in the vein, loss of triphasic arterial waveform, increased diastolic flow proximal to the fistula.</li></ul>`},
 {id:"air", title:"Air embolism", refs:["mccarthy-2016-air","mirski-2007-air"], html:`
  <ul><li>Rare but potentially fatal, and it occurs in the IR suite as well as the operating room. The highest-risk moment of venous access is <b>putting the catheter into the peel-away sheath</b>: a large-bore peel-away can let hundreds of mL of air in within a second.</li>
  <li>Prevent it: Trendelenburg position and good hydration while placing a venous catheter, avoid insertion at peak inspiration, occlude the hub, flush every lumen.</li>
  <li>Suspect it when the patient suddenly becomes breathless, hypotensive or hypoxic at that step. A fall in oxygen saturation is a <i>late</i> sign.</li>
  <li><b>Venous air:</b> Durant manoeuvre, <b>left lateral decubitus plus head-down</b>, so the bubble leaves the right ventricular outflow tract; <b>100% oxygen</b>; aspirate through a catheter lying near the right heart if the bubble is large; ICU, and consider hyperbaric oxygen.</li>
  <li><b>Arterial air</b> (for example from a lung or arterial line event): keep the patient <b>flat supine</b>, not head-down, because head-down may worsen cerebral oedema; 100% oxygen.</li></ul>`},
 {id:"rates", title:"Injection rates", refs:["core-radiology-2e"], html:`
  <div class="widget" data-w="rates"></div>
  <p>Said as <b>"mL/s for total mL"</b>: "25 for 50" = 25 mL/s, 50 mL total. As a rough teaching guide, the vessel diameter in mm approximates the rate in mL/s; total volume depends on the vascular bed. Real protocols vary by department, catheter and injector limits, so use them as starting points.</p>`},
 {id:"reading", title:"Reading an angiogram", refs:["core-radiology-2e"], html:`
  <div class="widget" data-w="dsa"></div>
  <p>Read every run in the same order so nothing is missed.</p>
  <ul><li><b>What study?</b> Angiogram, DSA or venogram?</li>
  <li><b>Where is the catheter?</b> In which vessel? Flush catheter in a big vessel, or selective/superselective?</li>
  <li><b>When?</b> Early arterial, late arterial, parenchymal, or venous phase? A vein filling in the arterial phase means a <b>shunt</b>.</li>
  <li><b>Vessels:</b> contrast where it should not be (extravasation, neovascularity)? Contour: dissection, irregularity, stenosis, encasement?</li>
  <li><b>Interventions:</b> stents, grafts, filters, coils, clips, drains?</li>
  <li><b>Anything else:</b> e.g., a fracture pointing to trauma.</li></ul>`}
 ],
 mcq:[
  {"id":"mcq-032","t":"femoral","stem":"You are obtaining retrograde common femoral artery access for a diagnostic aortogram. Where should the needle enter the artery?","options":["Over the inguinal ligament","Below the femoral head, at the lesser trochanter","At the inferomedial margin of the femoral head","Above the inguinal ligament near the inferior epigastric origin"],"answer":2,"explain":"The femoral head gives a hard backstop for compression, and there the vein lies mostly beside the artery, not behind it. A puncture too high risks retroperitoneal haematoma; too low risks AV fistula or pseudoaneurysm.","refs":["lee-2022-cfa","yaganti-2013-femoral","core-radiology-2e"]},
  {"id":"mcq-033","t":"femoral","stem":"Using the NAVL mnemonic, what is the order of femoral structures from lateral to medial?","options":["Vein, artery, nerve, lymphatics","Artery, nerve, vein, lymphatics","Lymphatics, vein, artery, nerve","Nerve, artery, vein, lymphatics"],"answer":3,"explain":"From lateral to medial: femoral Nerve, Artery, Vein, Lymphatics.","refs":["core-radiology-2e"]},
  {"id":"mcq-034","t":"radial","stem":"Before transradial access, Barbeau testing of the right hand shows a type D plethysmography tracing (no recovery within 2 minutes of radial compression). What is the next step?","options":["Proceed with right transradial access","Do not use the right radial artery for access","Give an antispasmodic cocktail and proceed","Repeat the test after 2 hours"],"answer":1,"explain":"Type D means no recovery of the pulse tracing during radial compression, so hand collateral flow is inadequate. Types A to C are acceptable, and in the original series only 1.5% of patients were excluded.","refs":["barbeau-2004-oximetry"]},
  {"id":"mcq-035","t":"radial","stem":"You are evaluating collateral flow before ulnar artery access with the reverse Barbeau test. Where is the pulse oximeter placed?","options":["Ipsilateral thumb","Index finger","Fifth finger","Contralateral thumb"],"answer":2,"explain":"For the reverse Barbeau test (ulnar access), the oximeter goes on the fifth finger. The standard Barbeau test for radial access uses the ipsilateral thumb.","refs":["core-radiology-2e"]},
  {"id":"mcq-036","t":"radial","stem":"Radial artery occlusion after transradial access prevents re-use of the artery. Which measure was associated with less occlusion in a large meta-analysis?","options":["A higher heparin dose","A lower heparin dose","Longer compression time","Using a larger sheath"],"answer":0,"explain":"In a 66-study meta-analysis, lower heparin doses were associated with more radial artery occlusion and higher doses were the most effective measure; shorter compression times also appeared to help. Sheath size, age, sex and artery diameter were also linked to occlusion, but not consistently across studies.","refs":["rashid-2016-rao"]},
  {"id":"mcq-037","t":"accesscx","stem":"After a femoral angiogram the patient becomes hypotensive with flank pain. The puncture was noted to be high, above the inguinal ligament. What complication is most likely?","options":["Retroperitoneal haematoma","Arteriovenous fistula","Superficial subcutaneous haematoma","Femoral nerve injury"],"answer":0,"explain":"A high puncture lets bleeding track into the retroperitoneum, where it can be fatal and may not show at the groin. A low puncture predisposes to AV fistula or pseudoaneurysm.","refs":["core-radiology-2e"]},
  {"id":"mcq-038","t":"accesscx","stem":"Two days after femoral access in an anticoagulated patient, ultrasound shows a 3.5 cm pseudoaneurysm with a narrow neck and yin-yang flow. What is the preferred treatment?","options":["Watchful waiting alone","Open surgical repair","Ultrasound-guided thrombin injection","Covered stent placement"],"answer":2,"explain":"Ultrasound-guided thrombin injection is the accepted standard for iatrogenic femoral pseudoaneurysms that need treatment, and works in anticoagulated patients. Small ones often thrombose spontaneously unless anticoagulated, and surgery is reserved for rupture, infection or failure.","refs":["dzijan-2014-pseudoaneurysm","houlind-2017-falseaneurysm"]},
  {"id":"mcq-039","t":"accesscx","stem":"A low femoral puncture is made below the standard site. Weeks later Doppler shows arterial flow within the femoral vein. Why did the low puncture predispose to this?","options":["The artery and nerve are side by side there","The femoral vein often passes deep to the artery distally","There is no bony surface for compression","The puncture is above the inguinal ligament"],"answer":1,"explain":"Distal to the standard site the femoral vein often lies deep to (rather than medial to) the artery, so a low puncture can pass through both and create an AV fistula.","refs":["core-radiology-2e"]},
  {"id":"mcq-040","t":"accesscx","stem":"Which Doppler finding in the artery proximal to an iatrogenic femoral AV fistula is expected?","options":["Reversed diastolic flow","Normal triphasic waveform","Absent flow","Increased diastolic flow"],"answer":3,"explain":"With an AV fistula there is arterial flow in the vein, loss of the normal triphasic arterial waveform, and often increased diastolic flow proximal to the fistula.","refs":["core-radiology-2e"]},
  {"id":"mcq-044","t":"air","stem":"During tunnelled catheter placement, the patient becomes acutely breathless and hypoxic as the catheter is pushed into the peel-away sheath. What is the immediate next step?","options":["Place the patient right side down and give 100% oxygen","Trendelenburg with the right side up and give IV fluids","Place the patient left side down, head down, and give 100% oxygen","Remove the sheath and apply pressure"],"answer":2,"explain":"For suspected venous air embolism, the Durant manoeuvre (left lateral decubitus plus head-down) moves the bubble out of the right ventricular outflow tract and relieves the air-lock, with 100% oxygen. Aspirate through a catheter near the right heart if the bubble is large.","refs":["mccarthy-2016-air"]},
  {"id":"mcq-045","t":"air","stem":"Which step of a venous access procedure carries the highest risk of large-volume air entry?","options":["Initial needle puncture of the vein","Wire advancement into the IVC","Flushing the catheter with heparinised saline","Insertion of the catheter into the peel-away sheath"],"answer":3,"explain":"A large-bore peel-away sheath is an open conduit once the dilator is out; air can enter in a fraction of a second if the patient inspires before the catheter or a thumb occludes it.","refs":["mccarthy-2016-air"]},
  {"id":"mcq-046","t":"reading","stem":"On a selective arterial angiogram, a vein opacifies during the early arterial phase. What does this suggest?","options":["Normal parenchymal phase","Vasospasm","A shunt","Catheter-induced dissection"],"answer":2,"explain":"Opacification of veins during an arterial phase means contrast is crossing from artery to vein faster than normal, i.e. a shunt (AV fistula or hypervascular lesion).","refs":["core-radiology-2e"]},
  {"id":"mcq-access-01","t":"radial","stem":"A colleague says radial artery occlusion after transradial access is vanishingly rare. What do pooled data show?","options":["Under 1% at all time points","Around 8% within 24 hours, falling to about 5% beyond a week","About 40% at 24 hours","Never beyond a week"],"answer":1,"explain":"A meta-analysis of 66 studies (31,345 patients) found RAO in 7.7% within 24 hours and 5.5% beyond one week, with a wide range between studies (under 1% to 33%).","refs":["rashid-2016-rao"]},
  {"id":"mcq-access-02","t":"air","stem":"During a lung biopsy the patient develops focal neurological signs and air is seen in the left ventricle. Which positioning is advised for this arterial air embolism?","options":["Left lateral decubitus with head-down","Flat supine, avoiding the head-down position","Sitting upright","Prone"],"answer":1,"explain":"For arterial air embolism the patient is kept flat supine, because head-down may worsen cerebral oedema; 100% oxygen is given. The left lateral head-down Durant manoeuvre is for venous air in the right heart.","refs":["mccarthy-2016-air"]},
  {"id":"mcq-access-03","t":"femoral","stem":"A patient with a BMI of 42 needs femoral access. Why might puncturing over the femoral head still produce a high stick?","options":["High BMI lowers the inguinal ligament relative to the femoral head","High BMI moves the CFA bifurcation up","The femoral head is absent in obesity","The femoral vein lies lateral to the artery"],"answer":0,"explain":"In a series of 631 patients, high BMI was associated with a low-lying inguinal ligament (inferior epigastric loop), which predisposes to high sticks even with fluoroscopic femoral-head landmarks.","refs":["yaganti-2013-femoral"]}
 ],
 cards:[
  {"id":"fc-057","front":"Most common site for arterial access","back":"Common femoral artery","refs":["core-radiology-2e"]},
  {"id":"fc-058","front":"Femoral needle angle for retrograde vs antegrade access","back":"About 45 degrees cranially (retrograde, toward the aorta); caudally (antegrade, down the leg)","refs":["core-radiology-2e"]},
  {"id":"fc-059","front":"Two reasons to puncture at the inferomedial femoral head","back":"Hard surface for compression; vein mostly beside, not behind, the artery there (less risk of AV fistula)","refs":["lee-2022-cfa","core-radiology-2e"]},
  {"id":"fc-060","front":"Radial artery occlusion rate after transradial access","back":"About 7.7% within 24 h, 5.5% beyond one week (meta-analysis; range under 1% to 33%)","refs":["rashid-2016-rao"]},
  {"id":"fc-061","front":"Barbeau test: sensor position and timing","back":"Pulse oximeter on ipsilateral thumb with plethysmography during radial compression; tracing types A to D","refs":["barbeau-2004-oximetry","core-radiology-2e"]},
  {"id":"fc-062","front":"Barbeau type D tracing","back":"No recovery of the pulse tracing within 2 minutes: do not use the radial artery","refs":["barbeau-2004-oximetry"]},
  {"id":"fc-063","front":"Incidence of pseudoaneurysm after femoral artery catheterisation","back":"About 1.5% (432 of 29,091 in one large series)","refs":["dzijan-2014-pseudoaneurysm"]},
  {"id":"fc-064","front":"Colour Doppler sign of pseudoaneurysm","back":"Swirling yin-yang, high-velocity flow at the neck","refs":["core-radiology-2e"]},
  {"id":"fc-065","front":"Femoral pseudoaneurysm: treatment","back":"Small ones may thrombose spontaneously if not anticoagulated; ultrasound-guided thrombin injection is the accepted standard for those needing treatment; manual compression for small, neckless or AVF-associated ones","refs":["dzijan-2014-pseudoaneurysm","houlind-2017-falseaneurysm"]},
  {"id":"fc-066","front":"Iatrogenic AVF: late complication","back":"High-output cardiac failure","refs":["core-radiology-2e"]},
  {"id":"fc-067","front":"Typical starting injection: aortic arch aortogram","back":"25 mL/s for 50 mL (protocols vary)","refs":["core-radiology-2e"]},
  {"id":"fc-068","front":"Typical starting injection: abdominal aortogram","back":"15 mL/s for 30 mL (protocols vary)","refs":["core-radiology-2e"]},
  {"id":"fc-069","front":"Typical starting injection: inferior vena cavogram","back":"20 mL/s for 30 mL (protocols vary)","refs":["core-radiology-2e"]},
  {"id":"fc-070","front":"Typical starting injection: mesenteric artery","back":"5 mL/s for 25 mL (protocols vary)","refs":["core-radiology-2e"]},
  {"id":"fc-071","front":"Typical starting injection: renal artery","back":"5 mL/s for 8 to 10 mL (protocols vary)","refs":["isovue-label","core-radiology-2e"]},
  {"id":"fc-072","front":"Typical starting injection: distal artery","back":"3 mL/s for 12 mL (protocols vary)","refs":["core-radiology-2e"]},
  {"id":"fc-073","front":"Rough guide to injection rate","back":"Vessel diameter in mm approximates rate in mL/s","refs":["core-radiology-2e"]},
  {"id":"fc-074","front":"Venous air embolism management","back":"Left lateral decubitus plus head-down (Durant), 100% oxygen, aspirate via catheter near the right heart if large, ICU, consider hyperbaric oxygen","refs":["mccarthy-2016-air"]},
  {"id":"fc-075","front":"Order for reading an angiogram","back":"Study type, catheter position, phase, vessels, interventions/devices, anything else","refs":["core-radiology-2e"]},
  {"id":"fc-076","front":"Four phases of a selective renal angiogram","back":"Early arterial, late arterial, parenchymal, venous","refs":["core-radiology-2e"]},
  {"id":"fc-access-01","front":"Measures that reduce radial artery occlusion","back":"Adequate (higher) heparin dose; shorter compression with a patent radial pulse","refs":["rashid-2016-rao"]},
  {"id":"fc-access-02","front":"Arterial (not venous) air embolism: position","back":"Flat supine, not head-down; 100% oxygen","refs":["mccarthy-2016-air"]},
  {"id":"fc-access-03","front":"Why can a femoral-head landmark still give a high stick?","back":"High BMI lowers the inguinal ligament; the CFA bifurcation is also high in about 15%, so confirm with imaging","refs":["yaganti-2013-femoral"]}
 ],
 oncall:{
  title:"A swollen groin after an angiogram",
  patient:"<p>A 66-year-old woman with leg claudication has a right retrograde femoral puncture for a diagnostic angiogram. Two hours after the procedure the ward nurse calls: the groin is swollen and she can feel a pulsatile lump. She is taking an anticoagulant.</p>",
  vitals:[["BP","132/80"],["HR","88"]],
  steps:[
   {q:"Looking back, where should the needle have gone in for this retrograde puncture?",
    options:[
     {t:"Over the femoral head at its inferomedial margin, confirmed with fluoroscopy or ultrasound", ok:true, fb:"The head is a hard backstop for compression, and the vein is less often behind the artery there than lower down. Landmarks are only a guide, as the inferior epigastric loop and CFA bifurcation vary."},
     {t:"At the skin crease, which marks the artery reliably", ok:false, fb:"The skin crease is only a landmark. A high BMI lowers the inguinal ligament and predisposes to high sticks."},
     {t:"Above the inguinal ligament, to leave room to compress", ok:false, fb:"A high puncture, near the inferior epigastric origin, risks a retroperitoneal haematoma."},
     {t:"Well below the femoral head, away from the ligament", ok:false, fb:"A low puncture may cross the femoral vein and cause an AV fistula or pseudoaneurysm, and there is no bone to compress against."}],
    read:["femoral"], refs:["yaganti-2013-femoral"]},
   {q:"What is the best next investigation for a pulsatile groin lump?",
    options:[
     {t:"Colour Doppler ultrasound", ok:true, fb:"A pseudoaneurysm shows swirling yin-yang flow with a high-velocity jet at the neck. Doppler also shows an AV fistula."},
     {t:"Reassure her, because it is a superficial haematoma", ok:false, fb:"A pulsatile lump needs imaging. A pseudoaneurysm occurred in about 1.5% of femoral catheterisations in a series of 29,091."},
     {t:"Immediate surgical exploration", ok:false, fb:"Surgery is for rupture, infection, skin necrosis or failure of other treatment, not the first step."}],
    read:["accesscx"], refs:["dzijan-2014-pseudoaneurysm","core-radiology-2e"]},
   {q:"The duplex shows a large pseudoaneurysm with a clear neck. How do you treat it?",
    options:[
     {t:"Ultrasound-guided thrombin injection", ok:true, fb:"This is now the accepted standard for larger or persistent pseudoaneurysms, with 97% overall success in one algorithm."},
     {t:"Wait and repeat the duplex", ok:false, fb:"Waiting suits small ones, roughly under 2 to 3 cm, which often thrombose unless the patient is anticoagulated."},
     {t:"Manual compression as the first choice", ok:false, fb:"Compression is kept for small ones, those without a definable neck, those next to a vessel, or those with an AV fistula."},
     {t:"Open surgical repair", ok:false, fb:"Surgery is kept for rupture, infection, skin necrosis or failure."}],
    read:["accesscx"], refs:["houlind-2017-falseaneurysm","dzijan-2014-pseudoaneurysm"]},
   {q:"For her next procedure the team suggests radial access. A Barbeau test shows a type D tracing. What do you do?",
    options:[
     {t:"Do not use the radial artery on that side", ok:true, fb:"Type D means no recovery within 2 minutes, so transradial access is avoided. Only 1.5% of 1010 patients were excluded this way, versus 6.3% by the modified Allen test."},
     {t:"Proceed, and give subcutaneous nitroglycerin", ok:false, fb:"Subcutaneous nitroglycerin reduces spasm and occlusion, but it does not fix a type D result."},
     {t:"Proceed with a higher heparin dose", ok:false, fb:"A higher heparin dose lowers radial artery occlusion, but it does not make type D acceptable."}],
    read:["radial"], refs:["barbeau-2004-oximetry"]}
  ],
  debrief:[
   "Puncture over the femoral head, confirmed with imaging; too low risks AV fistula or pseudoaneurysm, too high risks retroperitoneal haematoma.",
   "A pulsatile groin lump after catheterisation needs colour Doppler.",
   "Ultrasound-guided thrombin injection is the standard for larger or persistent pseudoaneurysms; small ones may thrombose and be rechecked.",
   "Barbeau type D means no transradial access."]
 },
 numbers:[
  {"label":"Radial artery occlusion after transradial access","value":"7.7% at 24 h, 5.5% beyond one week","refs":["rashid-2016-rao"]},
  {"label":"Femoral pseudoaneurysm after catheterisation","value":"About 1.5%","refs":["dzijan-2014-pseudoaneurysm"]},
  {"label":"Patients excluded from transradial access: Barbeau vs modified Allen","value":"1.5% vs 6.3%","refs":["barbeau-2004-oximetry"]}
 ]
});
