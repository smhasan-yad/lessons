/* Module 12: Lines, drains and tubes. Lesson text, questions, flashcards and numbers for this module.
   refs: ids from js/sources.js (or this module's own sources). reviewed: "YYYY-MM" when last checked. */
IRModule({
 key:"lines", num:12, track:"organ", title:"Lines, drains and tubes", sub:"Dialysis access, central lines and ports, PICCs, drains, gastrostomy", color:"#94a3b8",
 reviewed:"2026-11",
 intro:`<p>The ward asks for a PICC for six weeks of antibiotics in a patient with stage 4 kidney disease, the dialysis unit reports a fistula with a strong pulse and no thrill, and a cirrhotic patient with tense ascites is waiting for a tap. None of these is rare, and each hides a trap: vein preservation, which stenosis you are chasing, and how much you can safely remove.</p><p>This module lets you choose the right line for the job, localise a failing dialysis access from the exam, and set safe limits for thoracentesis, paracentesis and gastrostomy.</p>`,
 sources:{
  "kdoqi-2020-access": {type:"guideline", short:"KDOQI 2019 vascular access", cite:"Lok CE, Huber TS, Lee T, et al. KDOQI clinical practice guideline for vascular access: 2019 update. Am J Kidney Dis. 2020;75(4 Suppl 2):S1-S164.", year:2020, doi:"10.1053/j.ajkd.2019.12.001", pmid:"32778223"},
  "chopra-2015-magic": {type:"guideline", short:"MAGIC 2015 PICC", cite:"Chopra V, et al. The Michigan Appropriateness Guide for Intravenous Catheters (MAGIC): results from a multispecialty panel using the RAND/UCLA appropriateness method. Ann Intern Med. 2015;163:S1-S40.", year:2015, doi:"10.7326/M15-0744", pmid:"26369828"},
  "asciak-2023-pleuralproc": {type:"guideline", short:"BTS 2023 pleural procedures", cite:"Asciak R, Bedawi EO, Bhatnagar R, et al. British Thoracic Society clinical statement on pleural procedures. Thorax. 2023;78(Suppl 3):s43-s68.", year:2023, doi:"10.1136/thorax-2022-219371", pmid:"37433579"},
  "bernardi-2012-albumin": {type:"review", short:"Bernardi 2012 albumin meta-analysis", cite:"Bernardi M, et al. Albumin infusion in patients undergoing large-volume paracentesis: a meta-analysis of randomized trials. Hepatology. 2012;55:1172-1181.", year:2012, doi:"10.1002/hep.24786", pmid:"22095893"},
  "ags-2014-feedingtubes": {type:"guideline", short:"AGS 2014 feeding tubes", cite:"American Geriatrics Society Ethics Committee and Clinical Practice and Models of Care Committee. American Geriatrics Society feeding tubes in advanced dementia position statement. J Am Geriatr Soc. 2014;62:1590-1593.", year:2014, doi:"10.1111/jgs.12924", pmid:"25039796"},
  "sampson-2009-cochrane": {type:"review", short:"Cochrane 2009 tube feeding dementia", cite:"Sampson EL, et al. Enteral tube feeding for older people with advanced dementia. Cochrane Database Syst Rev. 2009;(2):CD007209.", year:2009, doi:"10.1002/14651858.CD007209.pub2", pmid:"19370678"}
 },
 topics:[
 {id:"dialysis", title:"Dialysis access", refs:["kdoqi-2020-access","core-radiology-2e"], html:`
  <div class="widget" data-w="dialysis"></div>
  <table class="t"><tr><th></th><th>AV fistula</th><th>PTFE graft</th></tr>
  <tr><td>Durability</td><td>Longer lasting and fewer interventions once mature, so usually preferred when the anatomy allows</td><td>Shorter-lived, more interventions</td></tr>
  <tr><td>Ready to use</td><td>Months to mature; a substantial minority never mature</td><td>Sooner</td></tr>
  <tr><td>Flow to stay open</td><td>Low once mature</td><td>Needs higher flow</td></tr>
  <tr><td>Common sites / failure</td><td>Radial→cephalic (wrist); brachial→forearm veins. Late failure: venous outflow or peri-anastomotic venous stenosis</td><td>Most often venous anastomosis or outflow stenosis</td></tr></table>
  <ul><li>Current KDOQI guidance (2019) frames access choice around an individual <b>ESKD "Life-Plan"</b> (the patient's likely course and goals) rather than a single "fistula for all" rule.</li>
  <li><b>Exam</b>: strong pulse, weak or absent thrill → <b>outflow stenosis</b>; weak pulse and thrill → <b>inflow</b> problem; no pulse, no thrill → thrombosed.</li>
  <li>Venous stenoses → angioplasty, often <b>high-pressure or cutting balloons</b> for resistant lesions. Judge success by restored thrill and flow and a good angiographic result, not by looks alone.</li>
  <li>Thrombosis: grafts are easier to declot (clot confined to graft). Treat the underlying venous stenosis. Pharmacologic or mechanical thrombectomy.</li></ul>`},
 {id:"cvc", title:"Central venous access and ports", refs:["core-radiology-2e"], html:`
  <div class="widget" data-w="linechooser"></div>
  <ul><li>Indications: poor peripheral access, frequent draws, vesicants (chemo, pressors, TPN), haemodialysis, plasmapheresis.</li>
  <li>Preferred: <b>internal jugular</b> under US (external jugular if IJ occluded). Aspirate blood to confirm, then flush per local protocol.</li>
  <li>Complications: infection, arterial puncture, bleeding, pneumothorax.</li>
  <li><b>Nontunnelled</b>: bedside/ICU, local only, up to 5 lumens, resuscitation and pressure monitoring; avoid for weeks–months (infection); easy removal.</li>
  <li><b>Tunnelled</b>: IR suite with sedation; weeks–months–years; chemo, TPN, plasmapheresis, dialysis. Contraindicated with active infection or positive cultures. The <b>cuff sits in the subcutaneous tunnel</b>, a short distance inside the skin exit so it can be freed on removal. Remove the whole cuff; send tip if infection suspected.</li>
  <li><b>Port</b>: months–years; IR uses IJ (surgeons often subclavian); sedation + antibiotics; snug pocket so it cannot flip (some suture it). Access only with a <b>Huber (non-coring) needle</b>.</li></ul>`},
 {id:"picc", title:"PICC placement", refs:["chopra-2015-magic","core-radiology-2e"], html:`
  <div class="widget" data-w="picc"></div>
  <ul><li><b>Appropriateness first (MAGIC)</b>: a PICC is rated inappropriate for peripherally compatible infusions of <b>5 days or less</b>; <b>midlines or ultrasound-guided peripheral IVs</b> are preferred for 6–14 days; in critically ill patients, a nontunnelled CVC is preferred when use is 14 days or less; in cancer patients a PICC is appropriate for <b>vesicant or irritant</b> infusion at any duration.</li>
  <li>First choice: <b>basilic vein</b> (medial, superficial to the brachial veins). Second: <b>cephalic</b> (extra curve at the axillary/subclavian junction).</li>
  <li>Brachial veins risk the <b>median nerve</b>, which lies superficial to them.</li>
  <li><b>Avoid PICCs in chronic kidney disease</b> patients who may need a fistula: arm vein stenosis and thrombosis jeopardise future access. Use a tunnelled neck-vein line.</li></ul>`},
 {id:"drain", title:"Fluid drainage", refs:["asciak-2023-pleuralproc","core-radiology-2e"], html:`
  <ul><li>Collections: sterile serous or abscess. Haematomas traditionally not drained, though aspiration may speed relief.</li>
  <li><b>Seldinger</b>: catheter over a guidewire. <b>Direct trocar</b>: for large superficial collections; catheter on stylet straight in, remove stylet, aspirate, coil and lock.</li>
  <li>Fresh sterile prep for each collection. Anticipate sepsis. Indwelling catheters can create fistulas.</li>
  <li>Unwalled acute collections: wire or catheter may meet no resistance at the far wall and perforate structures.</li>
  <li>Daily care: check catheter, connections, fixation; flush regularly; keep site clean and dry. For small-bore <b>chest drains</b>, BTS good practice is a <b>30 mL saline flush every 6–8 hours</b>, and a chest radiograph within a few hours of insertion.</li></ul>`},
 {id:"thora", title:"Thoracentesis and paracentesis", refs:["asciak-2023-pleuralproc","bernardi-2012-albumin","core-radiology-2e"], html:`
  <ul><li><b>Thoracentesis</b>: thoracic <b>ultrasound must be used</b>. Choose the level with most fluid, fluid above and below the entry. Use a small-bore needle, and a <b>catheter rather than needle alone for volumes &gt;60 mL</b>. Enter <b>just above a rib</b> (triangle of safety; avoid a posterior approach). Drain slowly by syringe or gravity; <b>do not use vacuum bottles or wall suction</b>.</li>
  <li><b>Volume limit</b>: in general no more than <b>1.5 L in one attempt</b>, and <b>stop at once</b> if chest tightness, pain, persistent cough or breathlessness develops (marker of impending re-expansion pulmonary oedema or non-expandable lung).</li>
  <li><b>Paracentesis</b>: lower quadrants; mark the <b>epigastric vessels</b> on US; watch the needle tip to avoid bowel. For <b>large-volume</b> paracentesis in cirrhosis (&gt;5 L), give <b>albumin</b> (about <b>6–8 g per litre removed</b> in AASLD-based practice); in a meta-analysis albumin reduced post-paracentesis circulatory dysfunction, hyponatremia and mortality compared with alternative volume expanders.</li></ul>`},
 {id:"gtube", title:"Percutaneous gastrostomy", refs:["ags-2014-feedingtubes","sampson-2009-cochrane","core-radiology-2e"], html:`
  <div class="widget" data-w="gtube"></div>
  <ul><li>Indications: oesophageal, head and neck, neurologic disease; decompression (malignant obstruction, prolonged ileus). <b>Not recommended for eating difficulty in advanced dementia</b>: the AGS position is careful hand feeding, and the Cochrane review found <b>no evidence of survival benefit</b> (and no evidence for better nutrition or fewer pressure ulcers).</li>
  <li><b>Absolute contraindications</b>: no window (colonic interposition), extensive gastric varices, uncorrectable coagulopathy.</li>
  <li>Steps: NG tube under fluoro, insufflate stomach → <b>T-fasteners</b> (gastropexy), contrast check after each → puncture and dilate → feeding commonly starts after about <b>24 h</b> if no peritoneal signs (local protocol).</li>
  <li>Leave the tube for about <b>1 month</b> before first change so the tract is mature.</li></ul>`}
 ],
 oncall:{
  title:"Choosing long-term access for a patient with kidney disease",
  patient:`<p>A woman with advanced chronic kidney disease needs several weeks of intravenous treatment and may later need a dialysis fistula. The ward has asked for a PICC. You are asked to pick the access and to place it safely.</p>`,
  vitals:[["Kidney disease","Advanced CKD"],["Future need","Possible fistula"],["Request","PICC"]],
  steps:[
   {q:"The ward asks for a PICC in her arm. What is the right response?",
    options:[
     {t:"Avoid a PICC and use a tunnelled neck-vein line instead",ok:true,fb:"PICCs in CKD patients who may need a fistula risk arm vein stenosis and thrombosis, which would jeopardise future access."},
     {t:"Place the PICC, since arm veins are plentiful",ok:false,fb:"Arm vein stenosis and thrombosis jeopardise future dialysis access."},
     {t:"Place a nontunnelled line for weeks of treatment",ok:false,fb:"Nontunnelled lines should be avoided for weeks to months because of infection risk."}],
    read:["picc","cvc"],refs:["chopra-2015-magic"]},
   {q:"Which vein and guidance do you use for the tunnelled line?",
    options:[
     {t:"The internal jugular under ultrasound, aspirating blood to confirm",ok:true,fb:"Preferred access is the internal jugular under ultrasound, with the external jugular if the IJ is occluded."},
     {t:"The subclavian vein by landmarks",ok:false,fb:"The IJ under ultrasound is the preferred route."},
     {t:"A brachial vein beside the artery",ok:false,fb:"Brachial veins risk the median nerve, and an arm line is what you are avoiding."}],
    read:["cvc","picc"],refs:[]},
   {q:"Her cultures return positive before the procedure. Does that change the plan?",
    options:[
     {t:"Yes: a tunnelled line is contraindicated with active infection or positive cultures",ok:true,fb:"Tunnelled lines are contraindicated with active infection or positive cultures, so treat first or choose another approach."},
     {t:"No, tunnelled lines are placed through infection",ok:false,fb:"Active infection or positive cultures contraindicates a tunnelled line."},
     {t:"Place a port instead, since it is buried",ok:false,fb:"A port is a longer-term device, and the line choice still rests on the infection."}],
    read:["cvc"],refs:[]},
   {q:"Once she is clear of infection, the team plans an implanted port instead. How is it accessed?",
    options:[
     {t:"Only with a Huber (non-coring) needle",ok:true,fb:"A port is meant for months to years, uses a snug pocket so it cannot flip, and is accessed only with a Huber needle."},
     {t:"With any standard needle",ok:false,fb:"Only a Huber (non-coring) needle should be used."},
     {t:"Through the skin exit and cuff",ok:false,fb:"The cuff belongs to a tunnelled line, not a port."}],
    read:["cvc"],refs:[]}],
  debrief:["CKD patients who may need a fistula: avoid PICCs and use a tunnelled neck-vein line.","Use the internal jugular under ultrasound.","Active infection or positive cultures contraindicates a tunnelled line.","A port is accessed only with a Huber needle."]
 },
 mcq:[
  {"id":"mcq-216","t":"dialysis","stem":"On exam, a dialysis fistula has a strong pulse with little or no thrill. What does this suggest?","options":["Arterial inflow stenosis","Venous outflow obstruction","Thrombosed fistula","Normal mature fistula"],"answer":1,"explain":"A strong, water-hammer pulse with a weak thrill means blood is blocked downstream, i.e. a venous outflow stenosis. A weak pulse and thrill point to inflow disease, and no pulse or thrill means thrombosis.","refs":["core-radiology-2e"]},
  {"id":"mcq-217","t":"dialysis","stem":"A dialysis fistula has a weak pulse and poor thrill. Where is the likely lesion?","options":["Venous outflow","Central veins","Arterial inflow","The fistula is thrombosed"],"answer":2,"explain":"Low pressure and flow within the access, with a weak pulse, suggests arterial inflow stenosis. A thrombosed fistula has no thrill or pulse at all.","refs":["core-radiology-2e"]},
  {"id":"mcq-219","t":"dialysis","stem":"Why are PTFE grafts generally simpler to declot than fistulas?","options":["Grafts have higher flow","Grafts never have venous stenosis","Grafts tolerate thrombolytics better","The thrombus is usually limited to the graft"],"answer":3,"explain":"Clot in a graft is confined to the prosthetic conduit, whereas fistula thrombus spreads into the native vein. In both, the underlying venous stenosis must still be treated.","refs":["core-radiology-2e"]},
  {"id":"mcq-221","t":"cvc","stem":"A patient is referred for a tunnelled haemodialysis catheter. Blood cultures from yesterday are positive. What should you do?","options":["Place the catheter with antibiotic prophylaxis","Defer: positive blood cultures are a contraindication","Place a port instead","Place it via the femoral vein"],"answer":1,"explain":"Ongoing infection or positive blood cultures are contraindications to a tunnelled catheter because the new device will be seeded; a temporary nontunnelled line bridges until cultures clear.","refs":["core-radiology-2e"]},
  {"id":"mcq-222","t":"cvc","stem":"Why must a subcutaneous port be accessed only with a Huber needle?","options":["It is shorter","It allows higher flow","It prevents air embolism","A regular needle removes a core of silicone with each puncture"],"answer":3,"explain":"A Huber needle has a deflected, non-coring tip that protects the silicone septum; a standard cutting needle punches out silicone cores and the port leaks.","refs":["core-radiology-2e"]},
  {"id":"mcq-223","t":"cvc","stem":"Why should prolonged use (weeks to months) of a nontunnelled central catheter be avoided?","options":["Increased risk of infection","Higher risk of air embolism","They cannot be removed at bedside","They have only one lumen"],"answer":0,"explain":"The exit site is not isolated by a tunnel or cuff, so infection risk rises with dwell time. These catheters can have up to 5 lumens and are easily removed at bedside.","refs":["core-radiology-2e"]},
  {"id":"mcq-224","t":"picc","stem":"A patient with stage 4 chronic kidney disease needs 6 weeks of IV antibiotics. What access is appropriate?","options":["Basilic vein PICC","Cephalic vein PICC","Central access via the neck veins (avoid PICC)","Brachial vein PICC"],"answer":2,"explain":"Arm veins must be preserved for a future fistula, and a PICC raises the risk of upper-limb vein stenosis or thrombosis. A tunnelled internal jugular line avoids this.","refs":["core-radiology-2e"]},
  {"id":"mcq-225","t":"picc","stem":"Which vein is the first choice for PICC placement, and which nerve is at risk if a brachial vein is used?","options":["Cephalic; radial nerve","Brachial; ulnar nerve","Basilic; radial nerve","Basilic; median nerve"],"answer":3,"explain":"The basilic vein is the first choice and the cephalic is second. The median nerve lies close to the brachial veins and can be injured by a brachial puncture.","refs":["core-radiology-2e"]},
  {"id":"mcq-226","t":"drain","stem":"While draining an acute fluid collection that is not yet walled off, what is the specific risk?","options":["Air embolism","The wire or catheter may advance beyond the collection and perforate adjacent structures","Cryoshock","Catheter cuff retention"],"answer":1,"explain":"Without a granulation tissue wall, there is no resistance at the far side, so the wire or catheter may pass through and perforate adjacent structures.","refs":["core-radiology-2e"]},
  {"id":"mcq-227","t":"drain","stem":"Which drainage technique can be performed safely for a large superficial collection, inserting the catheter directly with its inner stylet?","options":["Seldinger technique","Two-puncture technique","Direct trocar technique","Tumescent technique"],"answer":2,"explain":"The direct trocar technique suits large superficial collections you can see well on imaging. The Seldinger technique passes the catheter over a guidewire.","refs":["core-radiology-2e"]},
  {"id":"mcq-228","t":"thora","stem":"During ultrasound-guided therapeutic thoracentesis for a large effusion, the patient begins to cough and feels chest tightness after 900 mL. According to the BTS clinical statement on pleural procedures, what should you do?","options":["Continue, as the limit is 3 L","Stop the drainage now, even though the usual maximum of about 1.5 L has not been reached","Switch to wall suction to finish quickly","Remove the catheter only after draining 5 L"],"answer":1,"explain":"Chest tightness, pain, persistent cough or breathlessness can herald re-expansion pulmonary oedema or non-expandable lung, so drainage should stop at once. The general ceiling is 1.5 L per attempt, and vacuum or wall suction should not be used.","refs":["asciak-2023-pleuralproc"]},
  {"id":"mcq-229","t":"thora","stem":"A patient with cirrhosis and tense ascites has 8 L removed by paracentesis. Which measure reduces post-paracentesis circulatory dysfunction?","options":["Intravenous albumin","Fresh frozen plasma","Normal saline bolus alone","No replacement is needed after 8 L"],"answer":0,"explain":"Albumin infusion lowered post-paracentesis circulatory dysfunction, hyponatremia and mortality compared with other volume expanders in a meta-analysis of 17 randomised trials; guidance advises it for large-volume taps (above about 5 L), about 6–8 g per litre removed. Plasma and saline are inferior substitutes.","refs":["bernardi-2012-albumin","core-radiology-2e"]},
  {"id":"mcq-230","t":"thora","stem":"Which vessels must be marked or observed under ultrasound during paracentesis?","options":["Intercostal vessels","Gonadal vessels","Epigastric vessels","Femoral vessels"],"answer":2,"explain":"Paracentesis is done in the lower quadrants, and the inferior epigastric vessels run in the rectus sheath there; mark or watch them on ultrasound to avoid injury.","refs":["core-radiology-2e"]},
  {"id":"mcq-231","t":"gtube","stem":"Which is an ABSOLUTE contraindication to percutaneous gastrostomy?","options":["Head and neck cancer","Colonic interposition with no window","Prolonged ileus","Neurologic dysphagia"],"answer":1,"explain":"Absolute contraindications include lack of a safe window (e.g., colonic interposition), extensive gastric varices and uncorrectable coagulopathy. The others are indications.","refs":["core-radiology-2e"]},
  {"id":"mcq-234","t":"gtube","stem":"An 88-year-old with advanced dementia has decreased oral intake. The family asks about a gastrostomy tube. What does current guidance say?","options":["It clearly improves survival","Tube feeding is not recommended; careful hand feeding is advised and evidence shows no survival benefit","It improves quality of life but not survival","It is an absolute contraindication"],"answer":1,"explain":"The AGS position statement advises against feeding tubes in advanced dementia: hand feeding performs as well for death, aspiration pneumonia, function and comfort, and tubes bring agitation, restraints and complications. The Cochrane review found no evidence of survival benefit. It is a shared decision, not an absolute contraindication.","refs":["ags-2014-feedingtubes","sampson-2009-cochrane"]},
  {"id":"mcq-lines-01","t":"picc","stem":"A medical team asks for a PICC for a 3-day course of a peripherally compatible IV antibiotic in a patient with adequate peripheral veins. What does the MAGIC guide advise?","options":["Place a PICC","A PICC is inappropriate for 5 days or less; use a peripheral IV","Place a tunnelled haemodialysis catheter","Place an implanted port"],"answer":1,"explain":"MAGIC rated PICC use inappropriate for peripherally compatible infusions lasting 5 days or less, because PICCs carry thrombosis and infection risk. Midlines or ultrasound-guided peripheral IVs are preferred for 6–14 days.","refs":["chopra-2015-magic"]},
  {"id":"mcq-lines-02","t":"picc","stem":"A patient receiving doxorubicin-based chemotherapy will need vesicant infusions for 4 months. Which statement matches MAGIC?","options":["PICC is rated inappropriate for any vesicant","PICC is rated appropriate for irritant or vesicant infusion in patients with cancer, regardless of duration","Only a peripheral IV is acceptable","Only a femoral line is acceptable"],"answer":1,"explain":"For patients with cancer the panel rated PICCs appropriate for irritant or vesicant infusion irrespective of the expected duration; a tunnelled catheter or port is the alternative for long courses.","refs":["chopra-2015-magic"]}
 ],
 cards:[
  {"id":"fc-276","front":"Two common dialysis fistula locations","back":"Radial artery to cephalic vein at wrist; brachial artery to forearm veins","refs":["core-radiology-2e"]},
  {"id":"fc-277","front":"Mature fistula definition","back":"Veins enlarged enough for dialysis flow rates (takes several months)","refs":["core-radiology-2e"]},
  {"id":"fc-278","front":"Common causes of late fistula failure","back":"Venous outflow stenosis and peri-anastomotic venous stenosis","refs":["core-radiology-2e"]},
  {"id":"fc-279","front":"PTFE graft vs fistula","back":"Graft: usable sooner and needs higher flow, but shorter-lived and needs more interventions","refs":["core-radiology-2e"]},
  {"id":"fc-280","front":"Most common cause of graft failure","back":"Venous stenosis (venous anastomosis or outflow vein)","refs":["core-radiology-2e"]},
  {"id":"fc-281","front":"High access recirculation at dialysis suggests","back":"Venous outflow stenosis","refs":["core-radiology-2e"]},
  {"id":"fc-282","front":"Complete absence of pulse in dialysis access","back":"Arterial thrombosis (pulseless fistula = thrombosed fistula)","refs":["core-radiology-2e"]},
  {"id":"fc-283","front":"Indications for central venous access","back":"Poor peripheral access, frequent draws, chemo/pressors/TPN, haemodialysis, plasmapheresis","refs":["core-radiology-2e"]},
  {"id":"fc-284","front":"Preferred vein for centrally inserted catheters","back":"Internal jugular (external jugular if occluded), under US","refs":["core-radiology-2e"]},
  {"id":"fc-285","front":"Nontunnelled catheter maximum lumens","back":"Up to 5","refs":["core-radiology-2e"]},
  {"id":"fc-286","front":"Tunnelled catheter lifespan and sedation","back":"Weeks to months (some years); placed in IR with conscious sedation","refs":["core-radiology-2e"]},
  {"id":"fc-287","front":"Port: IR vs surgical vein of choice","back":"IR: internal jugular; surgeons: subclavian","refs":["core-radiology-2e"]},
  {"id":"fc-288","front":"Port placement requirements","back":"Conscious sedation and antibiotic prophylaxis; snug pocket","refs":["core-radiology-2e"]},
  {"id":"fc-289","front":"Second-choice PICC vein","back":"Cephalic vein (adds an extra curve)","refs":["core-radiology-2e"]},
  {"id":"fc-290","front":"Seldinger technique","back":"Catheter inserted over a guidewire","refs":["core-radiology-2e"]},
  {"id":"fc-291","front":"Small-bore chest drain flushing","back":"30 mL saline every 6–8 hours; chest radiograph within a few hours of insertion","refs":["asciak-2023-pleuralproc"]},
  {"id":"fc-293","front":"Needle entry for thoracentesis","back":"Just above the rib (triangle of safety; neurovascular bundle runs under the rib)","refs":["asciak-2023-pleuralproc"]},
  {"id":"fc-295","front":"Indications for percutaneous gastrostomy","back":"Oesophageal, head and neck, neurologic disease; long-term bowel decompression","refs":["core-radiology-2e"]},
  {"id":"fc-296","front":"How is the stomach insufflated for gastrostomy?","back":"Air via a nasogastric tube under fluoroscopy","refs":["core-radiology-2e"]},
  {"id":"fc-lines-01","front":"PICC appropriateness (MAGIC): minimum duration","back":"PICC inappropriate for peripherally compatible infusions of 5 days or less; midline or US-guided peripheral IV for 6–14 days","refs":["chopra-2015-magic"]},
  {"id":"fc-lines-02","front":"Thoracentesis safety limits (BTS 2023)","back":"Usually max 1.5 L per attempt; stop for chest tightness, pain, cough or breathlessness; no vacuum or wall suction; US mandatory","refs":["asciak-2023-pleuralproc"]},
  {"id":"fc-lines-03","front":"Feeding tubes in advanced dementia","back":"Not recommended (AGS); hand feeding equals tube feeding for key outcomes; no survival benefit shown","refs":["ags-2014-feedingtubes","sampson-2009-cochrane"]}
 ],
 numbers:[
  {"label":"Thoracentesis: usual maximum per attempt","value":"1.5 L; stop sooner for symptoms","refs":["asciak-2023-pleuralproc"]},
  {"label":"Therapeutic aspiration above which a catheter is advised","value":"more than 60 mL","refs":["asciak-2023-pleuralproc"]},
  {"label":"Small-bore chest drain flush","value":"30 mL saline every 6–8 h","refs":["asciak-2023-pleuralproc"]},
  {"label":"PICC for peripherally compatible infusion","value":"inappropriate at 5 days or less","refs":["chopra-2015-magic"]},
  {"label":"Albumin after large-volume paracentesis","value":"above about 5 L; about 6–8 g per litre removed","refs":["core-radiology-2e"]}
 ]
});
