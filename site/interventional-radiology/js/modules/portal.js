/* Module 8: Portal hypertension. Lesson text, questions, flashcards and numbers for this module.
   refs: ids from js/sources.js (or this module's own sources). reviewed: "YYYY-MM" when last checked. */
IRModule({
 key:"portal", num:8, track:"vascular", title:"Portal hypertension", sub:"Portal pressure, collaterals, TIPS, BRTO", color:"#4ade80",
 reviewed:"2026-11",
 intro:`<p>A man with alcohol-related cirrhosis arrives with a variceal bleed. Endoscopy has banded the oesophageal varices, but he is Child-Pugh class C and the hepatology team asks whether you can place a TIPS today. A few beds away, another patient with huge gastric fundal varices has no obvious shunt on CT.</p>
  <p>This module lets you read a hepatic pressure gradient, match each collateral pathway to its varix, decide who qualifies for early (pre-emptive) TIPS, and recognise when BRTO is, and is not, possible.</p>`,
 sources:{
  "defranchis-2022-baveno7": {type:"guideline", short:"Baveno VII 2022", year:2022, cite:"de Franchis R, Bosch J, Garcia-Tsao G, Reiberger T, Ripoll C; Baveno VII Faculty. Baveno VII - renewing consensus in portal hypertension. J Hepatol. 2022;76(4):959-974.", doi:"10.1016/j.jhep.2021.12.022", pmid:"35120736"},
  "garciapagan-2010-earlytips": {type:"trial", short:"Early TIPS trial 2010", year:2010, cite:"Garcia-Pagan JC, Caca K, Bureau C, Laleman W, Appenrodt B, Luca A, et al. Early use of TIPS in patients with cirrhosis and variceal bleeding. N Engl J Med. 2010;362(25):2370-2379.", doi:"10.1056/NEJMoa0910102", pmid:"20573925"},
  "nicoara-2021-ptips-ipd": {type:"paper", short:"Pre-emptive TIPS IPD meta-analysis 2021", year:2021, cite:"Nicoara-Farcau O, Han G, Rudler M, Angrisani D, Monescillo A, Torres F, et al. Effects of early placement of transjugular portosystemic shunts in patients with high-risk acute variceal bleeding: a meta-analysis of individual patient data. Gastroenterology. 2021;160(1):193-205.e10.", doi:"10.1053/j.gastro.2020.09.026", pmid:"32980344"},
  "escorsell-2023-gastricptips": {type:"trial", short:"Pre-emptive TIPS gastric varices 2023", year:2023, cite:"Escorsell A, Garcia-Pagan JC, Alvarado-Tapia E, Aracil C, Masnou H, Villanueva C, et al. Pre-emptive TIPS for the treatment of bleeding from gastric fundal varices: results of a randomised controlled trial. JHEP Rep. 2023;5(6):100717.", doi:"10.1016/j.jhepr.2023.100717", pmid:"37284139"},
  "wang-2020-tipsbrto": {type:"review", short:"TIPS vs BRTO meta-analysis 2020", year:2020, cite:"Wang ZW, Liu JC, Zhao F, Zhang WG, Duan XH, Chen PF, et al. Comparison of the effects of TIPS versus BRTO on bleeding gastric varices: a meta-analysis. Can J Gastroenterol Hepatol. 2020;2020:5143013.", doi:"10.1155/2020/5143013", pmid:"32104670"}
 },
 topics:[
 {id:"portal", title:"Portal pressure and collaterals", refs:["defranchis-2022-baveno7","core-radiology-2e"], html:`
  <div class="widget" data-w="hvpg"></div>
  <ul><li>Direct portal pressure needs a liver puncture, so we use <b>wedged hepatic vein pressure</b> from a jugular catheter (a measure of sinusoidal pressure). An end-hole balloon-occlusion catheter is preferred; confirm the wedge with a small contrast injection and record the wedged pressure for at least a minute.</li>
  <li><b>Hepatic venous pressure gradient (HVPG) = wedged − free hepatic vein pressure</b> (free pressure taken within 2–3 cm of the IVC; this gradient predicts outcome better than wedged minus right atrial pressure). HVPG <b>&gt;5 mmHg</b> = sinusoidal portal hypertension. <b>≥10 mmHg = clinically significant portal hypertension (CSPH)</b>, the level at which varices and decompensation appear in viral or alcohol-related cirrhosis.</li>
  <li>HVPG underestimates portal pressure when part of the block is pre-sinusoidal (e.g., PBC, porto-sinusoidal vascular disorder).</li></ul>
  <div class="widget" data-w="collaterals"></div>
  <ul><li>Oesophageal varices: <b>coronary (left gastric) vein</b> → azygos/hemiazygos</li>
  <li>Gastric fundal varices: short/posterior gastric veins (from the splenic vein) → <b>gastrorenal shunt</b> (left adrenal/inferior phrenic) → left renal vein; the shunt is the route used in BRTO. Often misdrawn as splenic vein → azygos.</li>
  <li>Spontaneous splenorenal shunt: splenic vein → <b>left renal vein</b></li>
  <li>Mesenteric varices: SMV/IMV → iliac veins</li>
  <li>Caput medusae: <b>umbilical (paraumbilical) vein</b> → epigastric veins</li>
  <li>Haemorrhoids: IMV → inferior haemorrhoidal veins</li></ul>`},
 {id:"tips", title:"TIPS", refs:["defranchis-2022-baveno7","garciapagan-2010-earlytips","nicoara-2021-ptips-ipd","escorsell-2023-gastricptips","core-radiology-2e"], html:`
  <div class="widget" data-w="tips"></div>
  <ul><li>Connects <b>portal vein to hepatic vein</b> to drop portal pressure.</li>
  <li>Indications: <b>variceal bleeding</b> (pre-emptive, or rescue when drugs plus endoscopy fail), <b>recurrent or refractory ascites</b>; also Budd-Chiari, hepatic hydrothorax.</li>
  <li><b>Pre-emptive (early) TIPS</b> with a <b>PTFE-covered stent within 72 h (ideally &lt;24 h)</b> is indicated by Baveno VII for bleeding oesophageal or gastro-oesophageal varices (types 1 and 2) when the patient is <b>Child-Pugh C &lt;14</b>, or <b>Child-Pugh B &gt;7 with active bleeding at endoscopy</b>, or has <b>HVPG &gt;20 mmHg</b> at the bleed. In the first randomised trial, 1-year survival was 86% vs 61% and bleeding-free survival 97% vs 50%; an individual-patient meta-analysis confirmed better 1-year survival (HR 0.44) without more encephalopathy.</li>
  <li><b>Recurrent ascites</b> (≥3 large-volume paracenteses in a year): TIPS should be considered.</li>
  <li>TIPS may be <b>futile</b> if Child-Pugh ≥14, or MELD &gt;30 with lactate &gt;12 mmol/L, unless transplant is imminent.</li>
  <li>Assess with <b>Child-Pugh</b> (INR, bilirubin, albumin + ascites, encephalopathy) or <b>MELD</b> (INR, bilirubin, creatinine). Higher MELD = higher post-TIPS mortality.</li>
  <li><b>Absolute contraindications</b>: right heart failure, severe active hepatic failure, severe hepatic encephalopathy.</li>
  <li>Confirm <b>portal vein patency</b> beforehand.</li>
  <li>Usual route: <span class="v3d" data-v="rhv">right hepatic vein</span> → <span class="v3d" data-v="rpv">right portal vein</span>, <b>covered stent</b>.</li>
  <li><b>Wedged balloon CO₂ venography</b> fills the portal vein retrogradely; CO₂ is <b>400× less viscous</b> than iodinated contrast so it crosses sinusoids.</li>
  <li>Hardest step: <b>getting into the portal vein</b>. Dilate tract, deploy covered stent, aim for a portosystemic gradient <b>&lt;12 mmHg</b> in variceal bleeding (near-complete protection from rebleeding); a fall of at least 50% from baseline is a useful alternative. Embolise varices on the completion venogram if needed. Re-measure the gradient if Doppler or symptoms suggest TIPS dysfunction.</li></ul>`},
 {id:"brto", title:"BRTO", refs:["defranchis-2022-baveno7","escorsell-2023-gastricptips","wang-2020-tipsbrto","core-radiology-2e"], html:`
  <div class="widget" data-w="brto"></div>
  <ul><li>Balloon-occluded retrograde transvenous obliteration of <b>gastric varices</b>. Common in Asia. For bleeding gastric fundal varices the usual first treatment is a vasoactive drug plus <b>endoscopic cyanoacrylate injection</b>, with <b>TIPS</b> as rescue (or pre-emptive in Child-Pugh B/C, per a small randomised trial). Baveno VII lists BRTO as an alternative to endoscopy or TIPS for GOV2 and type 1 isolated gastric varices when the shunt type and diameter allow and expertise is available.</li>
  <li>Needs a <b>gastrorenal or gastrocaval shunt</b>; without one, BRTO is impossible. Baveno VII sees no indication for BRTO or TIPS as primary prophylaxis in compensated patients.</li>
  <li>Femoral (usual) or jugular access → left renal vein → shunt; inflate balloon at the outflow; venogram; inject sclerosant upstream; leave balloon for hours (often quoted <b>4–24 h</b>, protocol-dependent).</li>
  <li>Closing the shunt <b>raises portal pressure</b>: better liver function and less encephalopathy, but may worsen <b>ascites and oesophageal varices</b>.</li>
  <li>In a 2020 meta-analysis of nine studies BRTO had higher overall survival and lower rebleeding than TIPS for bleeding gastric varices, but BRTO is only offered to patients with a suitable shunt, so the groups are not equivalent. Variants use coils or plugs (e.g., PARTO) for shorter procedures.</li>
  <li>Complications: haematuria, worse oesophageal varices, ascites, hydrothorax, SBP, portal vein thrombosis.</li></ul>`}
 ],
 oncall:{
  title:"A bleeding cirrhotic and a decision about early TIPS",
  patient:`<p>Overnight you are called about a man with alcohol-related cirrhosis who vomited blood. He has had a vasoactive drug and endoscopic band ligation of oesophageal varices. His score sheet gives Child-Pugh C, 11 points. Hepatology asks whether a shunt can be placed within the day.</p>`,
  vitals:[["Child-Pugh","C, 11 points"],["Bleeding source","Oesophageal varices"],["Treated so far","Drug plus banding"]],
  steps:[
   {q:"Banding and the drug have been given. What is the best next step in his care?",
    options:[
     {t:"Pre-emptive TIPS with a PTFE-covered stent, within 72 hours and ideally under 24 hours",ok:true,fb:"Child-Pugh C below 14 points meets the Baveno VII criteria for pre-emptive TIPS. In the first randomised trial, 1-year survival was 86% vs 61%."},
     {t:"Continue the drug and repeat banding only, and consider TIPS if he rebleeds",ok:false,fb:"Waiting for rebleeding gives up the survival benefit seen with early TIPS in high-risk patients."},
     {t:"Surgical devascularisation",ok:false,fb:"This is not the pathway for variceal bleeding in this module. TIPS is the shunt option offered to high-risk patients."},
     {t:"BRTO through a gastrorenal shunt",ok:false,fb:"BRTO treats gastric varices and needs a gastrorenal or gastrocaval shunt. This patient has oesophageal varices."}],
    read:["tips"],refs:["defranchis-2022-baveno7","garciapagan-2010-earlytips"]},
   {q:"Before you commit, which finding would make TIPS likely futile?",
    options:[
     {t:"Child-Pugh of 14 or more, unless a transplant is imminent",ok:true,fb:"TIPS may be futile at Child-Pugh 14 or more, or with MELD above 30 and lactate above 12 mmol/L, unless transplant is near."},
     {t:"Recurrent ascites in the last year",ok:false,fb:"Recurrent ascites is an indication for TIPS, not a reason to avoid it."},
     {t:"Child-Pugh C at 11 points",ok:false,fb:"Child-Pugh C below 14 is exactly the group that qualifies for early TIPS."},
     {t:"Oesophageal varices as the bleeding source",ok:false,fb:"Oesophageal and gastro-oesophageal varices (types 1 and 2) are the Baveno VII target for pre-emptive TIPS."}],
    read:["tips"],refs:["defranchis-2022-baveno7"]},
   {q:"Which finding is an absolute contraindication and must be excluded before the procedure?",
    options:[
     {t:"Right-sided heart failure",ok:true,fb:"Absolute contraindications are right heart failure, severe active hepatic failure and severe hepatic encephalopathy."},
     {t:"Hepatic hydrothorax",ok:false,fb:"Hepatic hydrothorax is one of the indications for TIPS."},
     {t:"Budd-Chiari syndrome",ok:false,fb:"Budd-Chiari is an indication for TIPS."},
     {t:"Refractory ascites",ok:false,fb:"Refractory ascites is an indication for TIPS."}],
    read:["tips"],refs:[]},
   {q:"The tract is dilated and the covered stent is deployed. What gradient do you aim for?",
    options:[
     {t:"A portosystemic gradient below 12 mmHg",ok:true,fb:"Below 12 mmHg gives near-complete protection from rebleeding. A fall of at least 50% from baseline is a useful alternative."},
     {t:"Below 5 mmHg",ok:false,fb:"Over-reducing the gradient raises the risk of encephalopathy."},
     {t:"Below 30 mmHg",ok:false,fb:"This does not reach the protective target for variceal bleeding."}],
    read:["tips"],refs:["defranchis-2022-baveno7"]}],
  debrief:["Oesophageal varices bleeding in Child-Pugh C below 14 points: think pre-emptive TIPS with a covered stent within 72 hours.","Check for futility (Child-Pugh 14 or more) and for absolute contraindications before you commit.","The hardest step is entering the portal vein; aim for a gradient below 12 mmHg.","BRTO is for gastric varices with a gastrorenal or gastrocaval shunt, not for this patient."]
 },
 mcq:[
  {"id":"mcq-164","t":"portal","stem":"Wedged hepatic vein pressure is 22 mm Hg and free hepatic vein pressure is 8 mm Hg. What is the HVPG and what does it mean?","options":["14 mm Hg: clinically significant portal hypertension (≥10)","14 mm Hg: portal hypertension but not clinically significant","30 mm Hg: clinically significant portal hypertension","8 mm Hg: normal"],"answer":0,"explain":"HVPG = wedged − free = 14 mm Hg. Above 5 mm Hg indicates sinusoidal portal hypertension, and ≥10 mm Hg defines clinically significant portal hypertension (Baveno VII). Adding the two pressures (30) or using free pressure alone (8) is wrong.","refs":["defranchis-2022-baveno7"]},
  {"id":"mcq-165","t":"portal","stem":"Oesophageal varices in portal hypertension are fed by which portal-to-systemic pathway?","options":["Splenic vein to azygos veins","IMV to inferior haemorrhoidal veins","Umbilical vein to epigastric veins","Coronary vein to azygos/hemiazygos veins"],"answer":3,"explain":"Oesophageal varices: coronary (left gastric) vein to azygos/hemiazygos. Caput medusae: umbilical to epigastric. Rectal varices: IMV to inferior haemorrhoidal. Gastric fundal varices drain mainly through a gastrorenal shunt.","refs":["core-radiology-2e"]},
  {"id":"mcq-166","t":"tips","stem":"Which of the following is an ABSOLUTE contraindication to TIPS?","options":["Refractory ascites","Budd-Chiari syndrome","Right-sided heart failure","Hepatic hydrothorax"],"answer":2,"explain":"Absolute contraindications: right-sided heart failure, severe active hepatic failure, severe hepatic encephalopathy. Refractory ascites, Budd-Chiari and hepatic hydrothorax are indications.","refs":["core-radiology-2e"]},
  {"id":"mcq-167","t":"tips","stem":"Which variables make up the MELD score?","options":["INR, bilirubin, and creatinine","INR, bilirubin, albumin, ascites, encephalopathy","Bilirubin, AST, and platelets","Albumin, creatinine, and sodium only"],"answer":0,"explain":"MELD combines INR, bilirubin and creatinine (newer versions add sodium and other terms); higher MELD means higher post-TIPS mortality. Child-Pugh uses INR, bilirubin, albumin, ascites and encephalopathy.","refs":["core-radiology-2e"]},
  {"id":"mcq-168","t":"tips","stem":"Why is CO2 the preferred contrast for wedged hepatic venography during TIPS?","options":["It is radiopaque on CT","It flows far more easily than iodinated contrast and so crosses the sinusoids","It causes vasodilation of the portal vein","It is cheaper"],"answer":1,"explain":"The viscosity of CO2 is about 1/400 of that of iodinated contrast. It crosses the sinusoids backwards and shows the portal vein.","refs":["core-radiology-2e"]},
  {"id":"mcq-169","t":"tips","stem":"In a patient with variceal bleeding undergoing TIPS, what is the preferred haemodynamic target after the shunt is dilated?","options":["Portosystemic gradient <5 mm Hg","Portosystemic gradient <20 mm Hg","Portosystemic gradient <12 mm Hg","Portosystemic gradient <30 mm Hg"],"answer":2,"explain":"Reducing the gradient below 12 mm Hg gives near-complete protection from variceal rebleeding and is the preferred target (Baveno VII). A fall of at least 50% from baseline is a useful alternative. Over-reducing the gradient raises the risk of encephalopathy.","refs":["defranchis-2022-baveno7"]},
  {"id":"mcq-170","t":"tips","stem":"During TIPS, which step is the most challenging portion of the procedure?","options":["Direct cannulation of the portal vein through the liver","Internal jugular access","Wedged CO2 venography","Completion portal venogram"],"answer":0,"explain":"Direct cannulation of the portal vein (usually the right) through the parenchyma is the hardest step, guided by indirect CO2 venography or ultrasound.","refs":["core-radiology-2e"]},
  {"id":"mcq-172","t":"brto","stem":"A patient with bleeding gastric varices has no spontaneous gastrorenal or gastrocaval shunt. Which treatment is NOT an option?","options":["TIPS","BRTO","Endoscopic therapy","Variceal embolisation at TIPS"],"answer":1,"explain":"BRTO needs a gastrorenal or gastrocaval shunt for the sclerosant route; without one it is not feasible (Baveno VII lists shunt type and diameter as conditions).","refs":["defranchis-2022-baveno7"]},
  {"id":"mcq-173","t":"brto","stem":"After BRTO of a large gastrorenal shunt, which complication is expected because portal venous pressure increases?","options":["Worsened hepatic encephalopathy","Worsened ascites and oesophageal varices","Right heart failure","Lower liver function"],"answer":1,"explain":"Obstructing the shunt raises portal pressure, improving liver function and lowering encephalopathy, but it can worsen ascites and oesophageal varices.","refs":["core-radiology-2e"]},
  {"id":"mcq-175","t":"brto","stem":"A patient with cirrhosis has acute bleeding from gastric fundal varices (GOV2 or isolated type 1). What is the standard first-line treatment?","options":["Vasoactive drug plus endoscopic cyanoacrylate injection","Emergency surgical portacaval shunt","BRTO in every patient","Splenectomy"],"answer":0,"explain":"First-line treatment is pharmacological therapy plus endoscopic glue obliteration; TIPS is the main rescue, and pre-emptive TIPS is being studied for Child-Pugh B/C. BRTO is an alternative when the shunt allows it and expertise exists.","refs":["escorsell-2023-gastricptips","defranchis-2022-baveno7"]},
  {"id":"mcq-portal-01","t":"tips","stem":"A man with cirrhosis (Child-Pugh C, 11 points) has acute oesophageal variceal bleeding, already treated with a vasoactive drug and band ligation. What does Baveno VII recommend next?","options":["Continue drug and repeat banding only","Pre-emptive TIPS with a PTFE-covered stent within 72 hours (ideally <24 h)","Wait for rebleeding before considering TIPS","Surgical devascularisation"],"answer":1,"explain":"Pre-emptive TIPS is indicated for Child-Pugh C below 14 points (or B above 7 with active bleeding, or HVPG above 20). In the first randomised trial, 1-year survival was 86% vs 61% and rebleeding or failure to control bleeding occurred in 1 of 32 early-TIPS patients vs 14 of 31 controls.","refs":["defranchis-2022-baveno7","garciapagan-2010-earlytips"]},
  {"id":"mcq-portal-02","t":"tips","stem":"A patient with cirrhosis needs a large-volume paracentesis every 2 weeks despite diuretics. Which statement matches Baveno VII?","options":["TIPS should be considered once ≥3 large-volume paracenteses are needed in 1 year","TIPS is contraindicated in any patient with ascites","TIPS is only for ascites if varices have bled","Only liver transplantation is appropriate"],"answer":0,"explain":"Baveno VII advises considering TIPS for recurrent ascites (≥3 large-volume paracenteses in 1 year), whether or not there is a history of variceal bleeding.","refs":["defranchis-2022-baveno7"]},
  {"id":"mcq-portal-03","t":"portal","stem":"At HVPG measurement, which reference pressure should be subtracted from the wedged hepatic vein pressure?","options":["Right atrial pressure","Free hepatic vein pressure","IVC pressure at the renal veins","Pulmonary artery wedge pressure"],"answer":1,"explain":"The wedged-to-free hepatic vein gradient is the standard reference and predicts outcome better than wedged minus right atrial pressure; the free pressure is taken within 2–3 cm of the IVC.","refs":["defranchis-2022-baveno7"]},
  {"id":"mcq-portal-04","t":"tips","stem":"A patient with Child-Pugh C cirrhosis scoring 14 points is bleeding from oesophageal varices. Why might pre-emptive TIPS be inappropriate?","options":["TIPS is never used in cirrhosis","Child-Pugh ≥14 (or MELD >30 with lactate >12) may make TIPS futile unless transplant is near","Child-Pugh C always needs BRTO","Pre-emptive TIPS only works in Child-Pugh A"],"answer":1,"explain":"Baveno VII notes that TIPS may be futile when Child-Pugh is 14 or more, or MELD exceeds 30 with lactate above 12 mmol/L, unless liver transplantation is expected soon; decisions are case by case.","refs":["defranchis-2022-baveno7"]}
 ],
 cards:[
  {"id":"fc-213","front":"How is portal pressure routinely estimated?","back":"Wedged hepatic vein pressure via internal jugular catheter (balloon-occlusion catheter); HVPG = wedged − free","refs":["defranchis-2022-baveno7"]},
  {"id":"fc-214","front":"Hepatic venous pressure gradient (HVPG) formula","back":"Wedged hepatic vein pressure minus free hepatic vein pressure (free pressure within 2–3 cm of the IVC)","refs":["defranchis-2022-baveno7"]},
  {"id":"fc-215","front":"HVPG thresholds","back":">5 mm Hg sinusoidal portal hypertension; ≥10 mm Hg clinically significant portal hypertension","refs":["defranchis-2022-baveno7"]},
  {"id":"fc-216","front":"Gastric fundal varices pathway","back":"Short/posterior gastric veins to a gastrorenal shunt (inferior phrenic/adrenal) to the left renal vein; the BRTO route","refs":["defranchis-2022-baveno7","core-radiology-2e"]},
  {"id":"fc-217","front":"Splenorenal shunt pathway","back":"Splenic or short gastric to left adrenal/inferior phrenic to left renal vein","refs":["core-radiology-2e"]},
  {"id":"fc-218","front":"Caput medusa pathway","back":"Umbilical vein to epigastric veins","refs":["core-radiology-2e"]},
  {"id":"fc-219","front":"Portal hypertensive haemorrhoids pathway","back":"IMV to inferior haemorrhoidal veins","refs":["core-radiology-2e"]},
  {"id":"fc-220","front":"Mesenteric varices pathway","back":"SMV or IMV to iliac veins","refs":["core-radiology-2e"]},
  {"id":"fc-221","front":"Main indications for TIPS","back":"Variceal bleeding (pre-emptive in high-risk patients, rescue if bleeding uncontrolled); recurrent or refractory ascites","refs":["defranchis-2022-baveno7","core-radiology-2e"]},
  {"id":"fc-222","front":"Other TIPS indications","back":"Budd-Chiari and hepatic hydrothorax","refs":["core-radiology-2e"]},
  {"id":"fc-223","front":"Child-Pugh components","back":"INR, bilirubin, albumin, ascites, hepatic encephalopathy","refs":["core-radiology-2e"]},
  {"id":"fc-224","front":"Absolute contraindications to TIPS","back":"Right heart failure, severe active hepatic failure, severe hepatic encephalopathy","refs":["core-radiology-2e"]},
  {"id":"fc-225","front":"Usual TIPS connection","back":"Right hepatic vein to right portal vein via a covered stent","refs":["core-radiology-2e"]},
  {"id":"fc-226","front":"TIPS dysfunction work-up","back":"Doppler ultrasound surveillance; re-measure the portosystemic gradient if dysfunction is suspected","refs":["defranchis-2022-baveno7"]},
  {"id":"fc-227","front":"Type of stent-graft for TIPS","back":"PTFE-covered (usually self-expanding)","refs":["defranchis-2022-baveno7","core-radiology-2e"]},
  {"id":"fc-228","front":"BRTO mechanism","back":"Sclerosant into gastric varix via gastrorenal/gastrocaval shunt with balloon occluding outflow","refs":["core-radiology-2e"]},
  {"id":"fc-229","front":"BRTO vs TIPS outcomes","back":"Meta-analysis of 9 studies: BRTO had higher overall survival and lower rebleeding than TIPS; groups differ (BRTO needs a shunt)","refs":["wang-2020-tipsbrto"]},
  {"id":"fc-230","front":"BRTO access route","back":"Femoral vein (most common) or jugular, then gastrorenal shunt via left renal vein","refs":["core-radiology-2e"]},
  {"id":"fc-231","front":"BRTO complications","back":"Haematuria, worse oesophageal varices, ascites, hydrothorax, SBP, portal vein thrombosis","refs":["core-radiology-2e"]},
  {"id":"fc-232","front":"BRTO variants","back":"Shunt occlusion by coiling or vascular plug (shorter procedure)","refs":["core-radiology-2e"]},
  {"id":"fc-portal-01","front":"Pre-emptive TIPS criteria (Baveno VII)","back":"Within 72 h (ideally <24 h) with PTFE-covered stent: Child-Pugh C <14, or Child-Pugh B >7 with active bleeding, or HVPG >20 mm Hg at the bleed","refs":["defranchis-2022-baveno7"]},
  {"id":"fc-portal-02","front":"TIPS in recurrent ascites","back":"Consider when ≥3 large-volume paracenteses are needed in 1 year","refs":["defranchis-2022-baveno7"]},
  {"id":"fc-portal-03","front":"When TIPS may be futile","back":"Child-Pugh ≥14, or MELD >30 with lactate >12 mmol/L, unless transplant is imminent","refs":["defranchis-2022-baveno7"]},
  {"id":"fc-portal-04","front":"First-line treatment of bleeding gastric fundal varices","back":"Vasoactive drug plus endoscopic cyanoacrylate injection; TIPS is rescue","refs":["escorsell-2023-gastricptips"]}
 ],
 numbers:[
  {"label":"HVPG defining sinusoidal portal hypertension","value":"above 5 mmHg","refs":["defranchis-2022-baveno7"]},
  {"label":"HVPG defining clinically significant portal hypertension","value":"10 mmHg or more","refs":["defranchis-2022-baveno7"]},
  {"label":"TIPS target portosystemic gradient (variceal bleeding)","value":"below 12 mmHg","refs":["defranchis-2022-baveno7"]},
  {"label":"Pre-emptive TIPS window","value":"within 72 h (ideally under 24 h)","refs":["defranchis-2022-baveno7"]},
  {"label":"1-year survival, early TIPS vs drugs plus endoscopy","value":"86% vs 61%","refs":["garciapagan-2010-earlytips"]},
  {"label":"BRTO occlusion balloon left in place","value":"hours, often 4–24 h (protocol-dependent)","refs":["core-radiology-2e"]}
 ]
});
