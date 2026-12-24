/* Module 1: Safe procedures. Lesson text, questions, flashcards and numbers for this module.
   refs: ids from js/sources.js (or this module's own sources). reviewed: "YYYY-MM" when last checked. */
IRModule({
 key:"safe", num:1, track:"foundations", title:"Safe procedures", sub:"Sedation, fasting, consent, bleeding risk, haemostasis", color:"#7dd3fc",
 reviewed:"2026-11",
 intro:`<p>Your morning list has three patients: one on rivaroxaban booked for a nephrostomy, one who ate toast an hour ago and is booked for a port under sedation, and one with cirrhosis, an INR of 2.2 and a platelet count of 45 before a TIPS.</p>
 <p>This module gives you a way to decide, for each patient, whether to proceed, wait, correct or reverse, and what belongs in the consent conversation.</p>`,
 sources:{
  "asa-2017-fasting":{type:"guideline", short:"ASA 2017 fasting", year:2017, doi:"10.1097/ALN.0000000000001452", pmid:"28045707",
   cite:"American Society of Anesthesiologists Task Force on Preoperative Fasting. Practice Guidelines for Preoperative Fasting and the Use of Pharmacologic Agents to Reduce the Risk of Pulmonary Aspiration: Application to Healthy Patients Undergoing Elective Procedures: An Updated Report. Anesthesiology. 2017;126(3):376-393."},
  "joshi-2023-fasting":{type:"guideline", short:"ASA 2023 fasting update", year:2023, doi:"10.1097/ALN.0000000000004381", pmid:"36629465",
   cite:"Joshi GP, Abdelmalak BB, Weigel WA, Harbell MW, Kuo CI, Soriano SG, et al. 2023 American Society of Anesthesiologists Practice Guidelines for Preoperative Fasting: Carbohydrate-containing Clear Liquids with or without Protein, Chewing Gum, and Pediatric Fasting Duration. Anesthesiology. 2023;138(2):132-151."},
  "flumazenil-label":{type:"web", short:"Flumazenil label (FDA)", year:2007, url:"https://www.accessdata.fda.gov/drugsatfda_docs/label/2007/020073s016lbl.pdf",
   cite:"Romazicon (flumazenil) injection, prescribing information. NDA 20-073/S-016. US Food and Drug Administration; 2007."},
  "naloxone-label":{type:"web", short:"Naloxone label (DailyMed)", year:2024, url:"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=bd65e3fe-cd7a-4855-8f55-8cc3a0921ccc",
   cite:"Naloxone hydrochloride injection USP 1 mg/mL, prescribing information. International Medication Systems; DailyMed, National Library of Medicine."},
  "andexxa-2025-withdrawal":{type:"web", short:"Andexxa US withdrawal 2025", year:2025, url:"https://pharmaphorum.com/news/andexxa-reaches-end-line-us",
   cite:"Taylor P. Andexxa reaches the end of the line in the US. pharmaphorum. 22 December 2025."},
  "robertson-2016-closure":{type:"review", short:"Cochrane closure devices", year:2016, doi:"10.1002/14651858.CD009541.pub2", pmid:"26948236",
   cite:"Robertson L, Andras A, Colgan F, Jackson R. Vascular closure devices for femoral arterial puncture site haemostasis. Cochrane Database Syst Rev. 2016;(3):CD009541."}
 },
 topics:[
 {id:"prep", title:"Pre-procedure preparation", refs:["asa-2017-fasting","joshi-2023-fasting","flumazenil-label","naloxone-label","core-radiology-2e"], html:`
  <p>Every IR procedure starts with a <b>consultation</b>: directed history and examination, discussion of risks and benefits, <b>formal signed consent</b>, and any safety concerns.</p>
  <h4>Anaesthesia: three levels</h4>
  <table class="t"><tr><th>Level</th><th>What</th><th>Who / reversal</th></tr>
  <tr><td>Local</td><td>Lidocaine injection, or lidocaine cream/gel</td><td>Operator</td></tr>
  <tr><td>Moderate sedation</td><td>IV <b>midazolam + fentanyl</b> is the usual pairing</td><td>Non-anaesthesiologist staff with continuous monitoring. Reversal: <b>naloxone</b> (opioid; IV onset within about 2 min, but it can wear off before the opioid, so watch for re-sedation), <b>flumazenil</b> (benzodiazepine; peak effect <b>6–10 min</b>)</td></tr>
  <tr><td>Anaesthesiology</td><td>MAC (deep sedation) or general endotracheal anaesthesia</td><td>Anaesthesia team</td></tr></table>
  <p>The choice depends on patient factors, patient preference and how invasive the procedure is.</p>
  <h4>Fasting (ASA)</h4>
  <div class="widget" data-w="npo"></div>
  <p>For <b>healthy patients having elective procedures</b> with general, regional or procedural sedation: <b>8 h or more</b> after a meal with fried or fatty food or meat · <b>6 h</b> after a light meal (toast + clear liquids) · <b>2 h</b> for clear liquids (water, pulp-free juice, black coffee or tea).</p>
  <ul><li>The ASA intervals are <b>not meant for local anaesthesia alone</b> when airway reflexes are intact and there are no aspiration risk factors.</li>
  <li>They may need <b>modifying</b> for diabetes, obesity, reflux or hiatal hernia, pregnancy, ileus or obstruction, and emergencies: ask the anaesthesia team.</li>
  <li>The <b>2023 ASA update</b> added guidance for carbohydrate-containing clear liquids, chewing gum and children; check it for those cases.</li></ul>
  <h4>Contrast allergy</h4>
  <p>Most IR procedures use iodinated contrast, so screen for a previous reaction and premedicate when indicated, following your local protocol. Alternatives below the diaphragm include <b>CO₂</b> (also used during TIPS); gadolinium is an off-label substitute with limited dose. <b>Barium</b> is a bowel contrast and is not an intravascular alternative.</p>
  <h4>Prophylactic antibiotics</h4>
  <p>The evidence for prophylaxis in percutaneous endovascular work is weak, so the classes below are a working guide; follow your department protocol.</p>
  <table class="t"><tr><th>Class</th><th>Examples</th><th>Antibiotics</th></tr>
  <tr><td>Clean</td><td>Line/port, angiography/angioplasty, IVC filter, stent</td><td>Generally not needed</td></tr>
  <tr><td>Clean-contaminated</td><td>Solid organ necrosis (embolisation, ablation), TIPS</td><td>Consider</td></tr>
  <tr><td>Dirty</td><td>Traverses GI, biliary or urinary tract; known infection (abscess)</td><td>Recommended</td></tr></table>`},
 {id:"consent", title:"Procedural consent risks", refs:["core-radiology-2e"], html:`
  <p>Not exhaustive, but these are the main risks to cover in consent, from general to procedure-specific. Use the checklist builder to pull up the ones for a given procedure.</p>
  <div class="widget" data-w="checklist"></div>
  <ul class="cols">
  <li><b>Any procedure:</b> bleeding, infection, injury to the target organ</li>
  <li><b>Sedation:</b> allergy, depressed breathing and circulation</li>
  <li><b>Angiography:</b> contrast reactions; access-vessel injury (haematoma, dissection, pseudoaneurysm, thrombosis)</li>
  <li><b>Ablation:</b> abscess, biliary stricture, collateral injury (bowel above all)</li>
  <li><b>Biliary drainage:</b> bile leak, biliary sepsis</li>
  <li><b>Biopsy:</b> a nondiagnostic sample</li>
  <li><b>Embolisation (any):</b> post-embolisation syndrome, nontarget embolisation</li>
  <li><b>Gastrostomy:</b> bowel injury, tube placed in the colon or peritoneum</li>
  <li><b>GI embolization:</b> bowel infarction</li>
  <li><b>GU procedures:</b> urosepsis</li>
  <li><b>IVC filter:</b> caval thrombosis, filter migration or perforation</li>
  <li><b>Lung procedures:</b> systemic air embolism, pneumothorax</li>
  <li><b>Pelvic embolisation:</b> bladder or rectal ischaemia, buttock claudication, impotence</li>
  <li><b>TACE:</b> biloma or abscess, liver failure</li>
  <li><b>Thrombolysis:</b> major bleeding including intracranial, distal emboli, reperfusion syndrome</li>
  <li><b>TIPS:</b> encephalopathy, liver failure, death</li>
  <li><b>Transjugular liver biopsy:</b> capsule perforation with major bleeding</li>
  <li><b>Uterine fibroid embolisation:</b> expulsion of a submucosal fibroid, lower fertility, early menopause</li></ul>`},
 {id:"bleed", title:"Bleeding risk (SIR 2019)", refs:["patel-2019-bleeding","andexxa-2025-withdrawal","core-radiology-2e"], html:`
  <p>The SIR consensus guidelines (2019, endorsed by CAIR and CIRSE) split procedures into <b>low</b> and <b>high</b> bleeding risk. Decide the procedure's category first, then the patient's drugs and labs.</p>
  <div class="widget" data-w="bleedrisk"></div>
  <table class="t"><tr><th></th><th>Low bleeding risk</th><th>High bleeding risk</th></tr>
  <tr><td>Screening labs</td><td>PT/INR, platelets, Hb <b>not routinely</b> recommended</td><td><b>Routinely</b> recommended</td></tr>
  <tr><td>Thresholds</td><td>Correcting INR is generally not needed unless it exceeds about <b>2.0–3.0</b>; transfuse platelets if <b>&lt;20</b> ×10⁹/L</td><td>Correct INR to about <b>1.5–1.8</b> or lower; transfuse platelets if <b>&lt;50</b> ×10⁹/L</td></tr>
  <tr><td>Procedures</td><td>Diagnostic arteriography and arterial interventions with <b>&lt;6 Fr</b> sheath · venography and selected venous interventions · dialysis access · IVC filter placement and removal · venous access incl. ports and PICC · catheter exchanges · lumbar puncture · thoracentesis/paracentesis · superficial abscess drainage/biopsy · <b>transjugular liver biopsy</b></td><td>Arterial interventions with <b>&gt;7 Fr</b> sheath (aortic, pelvic, mesenteric, CNS) · catheter-directed thrombolysis · complex IVC filter removal · portal vein interventions · <b>TIPS</b> · ablations · biliary interventions incl. cholecystostomy · deep abscess drainage · solid-organ biopsy · gastrostomy · nephrostomy and other urinary tract interventions</td></tr></table>
  <p><b>Chronic liver disease</b> has its own thresholds, because low platelets and a high INR do not predict bleeding the way they do elsewhere: low risk, no INR target and platelets <b>&gt;20</b>; high risk, INR <b>&lt;2.5</b> and platelets <b>&gt;30</b>; fibrinogen <b>&gt;100 mg/dL</b> in both.</p>
  <h4>Anticoagulants, antiplatelets and reversal</h4>
  <ul><li><b>Low-risk procedure:</b> most anticoagulants and antiplatelets can be continued.</li>
  <li><b>High-risk procedure:</b> stop the drug in advance or reverse it. Examples: <b>warfarin</b> stopped <b>5 days</b> to reach INR ≤1.8; <b>aspirin</b> 3–5 days; <b>clopidogrel</b> 5 days; <b>prasugrel</b> 7 days. Resume once haemostasis is secure: heparin about 6–8 h, enoxaparin 12 h, warfarin and antiplatelets the next day.</li>
  <li><b>Heparin / enoxaparin</b> → protamine sulfate</li>
  <li><b>Warfarin</b> (vitamin K antagonist) → IV vitamin K (takes at least 6–12 h) plus FFP or prothrombin complex concentrate (Kcentra)</li>
  <li><b>Dabigatran</b> → idarucizumab. <b>Apixaban, rivaroxaban</b> (factor Xa) → the guideline lists andexanet alfa, but it was <b>withdrawn from the US market in December 2025</b> after FDA safety concerns; check local protocol (many centres use four-factor PCC).</li>
  <li>Very high thrombosis-risk patients (for example a recent coronary stent) need a plan made with the prescribing team. Options include <b>bridging</b> with heparin for anticoagulants and <b>cangrelor</b> (a short-acting IV P2Y12 inhibitor) for antiplatelets; an emergent procedure on cangrelor is done about 1 h after stopping it.</li></ul>
  <div class="pearl"><b>Trap:</b> transjugular liver biopsy is <i>low</i> risk (the needle stays inside the vein and liver), while TIPS is <i>high</i> risk.</div>`},
 {id:"hemostasis", title:"Achieving haemostasis", refs:["robertson-2016-closure","core-radiology-2e"], html:`
  <ul><li><b>Manual compression</b> is the standard of care.</li>
  <li><b>Arterial puncture:</b> firm continuous pressure for <b>at least 15 min</b>. For the first minutes press almost hard enough to stop the flow, then ease off until you feel the pulse under your fingers. The arteriotomy lies <b>at least 1 cm above</b> (cranial to) the skin nick, so press there. Release slowly so the platelet plug is not dislodged. If oozing continues, re-apply pressure and do not keep releasing to check.</li>
  <li><b>Venous puncture:</b> usually 5–10 min, depending on venotomy size and clotting status.</li>
  <li><b>Closure devices:</b> shorten time to haemostasis and mobilisation, but a Cochrane review found no robust evidence that they lower puncture-site complications compared with manual or mechanical compression.</li>
  <li><b>Radial access:</b> wrist compression band, usually removed <b>1–2 h</b> after the procedure with earlier ambulation. Keep compression as short as bleeding allows, with the radial pulse preserved (patent haemostasis), to limit radial occlusion.</li></ul>`}
 ],
 mcq:[
  {"id":"mcq-001","t":"prep","stem":"A healthy outpatient is booked for a port insertion under moderate sedation. He ate toast with clear liquids for breakfast. By ASA guidance, what is the minimum fasting interval after this light meal?","options":["2 hours","8 hours","6 hours","No fasting is needed"],"answer":2,"explain":"The ASA guideline allows a light meal (toast and clear liquids) up to 6 hours before elective procedures needing general, regional or procedural sedation. Eight hours or more applies after fried, fatty or meat-containing meals, and 2 hours applies to clear liquids alone.","refs":["asa-2017-fasting"]},
  {"id":"mcq-002","t":"prep","stem":"A healthy patient will have an elective port placement with moderate sedation. He had fried chicken for lunch. How long should he fast after this meal?","options":["8 or more hours","2 hours","4 hours","6 hours"],"answer":0,"explain":"Fried foods, fatty foods and meat prolong gastric emptying, so the ASA task force advises 8 hours or more. Six hours is for light meals and 2 hours for clear liquids.","refs":["asa-2017-fasting"]},
  {"id":"mcq-003","t":"prep","stem":"A healthy patient will have a minor procedure under lidocaine only, with no sedation. Which statement about the ASA fasting guideline is correct?","options":["Clear liquids must stop 2 hours before","Light meals must stop 6 hours before","Full meals must stop 8 hours before","The guideline's intervals are not intended for local anaesthesia alone when airway reflexes are intact"],"answer":3,"explain":"The ASA fasting guideline covers elective procedures needing general anaesthesia, regional anaesthesia or procedural sedation. It excludes patients having no anaesthesia or local anaesthesia only, when upper airway reflexes are intact and no aspiration risk factors are present.","refs":["asa-2017-fasting"]},
  {"id":"mcq-004","t":"prep","stem":"During moderate sedation with midazolam and fentanyl, a patient becomes oversedated and you give flumazenil. Roughly when is its effect at a maximum?","options":["1–2 minutes","6–10 minutes","15 minutes","1–2 hours"],"answer":1,"explain":"The flumazenil label gives a peak effect at 6 to 10 minutes after the dose, with most of the response within 3 minutes. It reverses the benzodiazepine only; the opioid needs naloxone.","refs":["flumazenil-label"]},
  {"id":"mcq-005","t":"prep","stem":"For which procedure is antibiotic prophylaxis RECOMMENDED (a 'dirty' procedure) rather than optional or unnecessary?","options":["IVC filter placement","Percutaneous drainage of a known abscess","Tunnelled port placement","Angioplasty of a femoral stenosis"],"answer":1,"explain":"Procedures that traverse the GI, biliary or urinary tract, or that treat known infection such as an abscess, warrant antibiotics. Line or port placement, angioplasty and IVC filter placement are clean procedures where prophylaxis is generally not needed.","refs":["core-radiology-2e"]},
  {"id":"mcq-007","t":"bleed","stem":"Under the 2019 SIR consensus guidelines, a patient on no anticoagulant is booked for a paracentesis. Which bleeding thresholds apply?","options":["INR correction generally not needed unless above about 2.0–3.0; platelets transfused if <20 x 10⁹/L","INR corrected to about 1.5–1.8 or lower; platelets transfused if <50 x 10⁹/L","INR corrected to <1.2; platelets transfused if <100 x 10⁹/L","No thresholds; paracentesis is never deferred"],"answer":0,"explain":"Paracentesis and thoracentesis are low bleeding risk: routine screening labs are not recommended, and INR correction is generally not needed unless it exceeds about 2.0–3.0, and platelets are transfused only if <20 x 10⁹/L. The 1.5–1.8 and 50 thresholds are for high-risk procedures.","refs":["patel-2019-bleeding"]},
  {"id":"mcq-008","t":"bleed","stem":"A patient with an infected obstructing stone needs a percutaneous nephrostomy. Under the SIR 2019 guidelines, what are the bleeding thresholds?","options":["INR correction generally not needed unless above about 2.0–3.0; platelets transfused if <20 x 10⁹/L","INR corrected to <3.0; platelets transfused if <10 x 10⁹/L","INR corrected to about 1.5–1.8 or lower; platelets transfused if <50 x 10⁹/L","Screening labs not recommended"],"answer":2,"explain":"Urinary tract interventions including nephrostomy are high bleeding risk. Labs are routinely recommended and INR is corrected to about 1.5–1.8 or lower and platelets are transfused if <50 x 10⁹/L.","refs":["patel-2019-bleeding"]},
  {"id":"mcq-009","t":"bleed","stem":"Which of the following is classified as LOW bleeding risk in the SIR 2019 guidelines?","options":["Transjugular intrahepatic portosystemic shunt","Catheter directed thrombolysis","Gastrostomy tube placement","Transjugular liver biopsy"],"answer":3,"explain":"Transjugular liver biopsy is low risk, as the needle stays within the venous system and liver. TIPS, catheter-directed thrombolysis and gastrostomy are high risk.","refs":["patel-2019-bleeding"]},
  {"id":"mcq-010","t":"bleed","stem":"A patient on dabigatran needs an emergent high-bleeding-risk procedure and cannot wait for the drug to wear off. Which reversal agent does the SIR 2019 guideline list?","options":["Protamine sulfate","Andexanet alfa","Idarucizumab","IV vitamin K"],"answer":2,"explain":"Idarucizumab is the specific reversal agent for dabigatran. Andexanet alfa was listed for the factor Xa inhibitors (apixaban, rivaroxaban, edoxaban) and has since been withdrawn from the US market. Protamine reverses heparin, and vitamin K acts slowly on vitamin K antagonists.","refs":["patel-2019-bleeding","andexxa-2025-withdrawal"]},
  {"id":"mcq-011","t":"bleed","stem":"A patient on warfarin has an INR of 3.4 and must have a TIPS within hours. IV vitamin K is given alongside FFP or prothrombin complex concentrate. Why is vitamin K not enough by itself?","options":["It acts within 15 minutes but is short-lived","It needs about 6–12 hours to take effect","It only works orally","It needs 48–72 hours and cannot be used"],"answer":1,"explain":"IV vitamin K needs roughly 6–12 hours to restore clotting factor synthesis, so it is paired with FFP or PCC when the procedure cannot wait.","refs":["core-radiology-2e"]},
  {"id":"mcq-012","t":"bleed","stem":"A patient with a recent coronary stent is on a P2Y12 inhibitor that must be held before a high-bleeding-risk procedure. Which short-acting IV agent can be used to bridge antiplatelet cover, after discussion with cardiology?","options":["Cangrelor","Heparin","Protamine","Flumazenil"],"answer":0,"explain":"Cangrelor is a short-acting IV P2Y12 inhibitor used for bridging antiplatelet therapy. Heparin is the bridging agent for anticoagulants, not antiplatelets.","refs":["core-radiology-2e"]},
  {"id":"mcq-013","t":"hemostasis","stem":"You remove a 5 Fr femoral arterial sheath. Which haemostasis technique is correct?","options":["Firm pressure for at least 15 minutes, with gradual release","Light pressure for 5 minutes, then check every minute","Pressure directly over the skin nick only, for 5–10 minutes","Release and check every few minutes until oozing stops"],"answer":0,"explain":"Arterial puncture needs firm continuous pressure for at least 15 minutes, released gradually. The arteriotomy is usually at least 1 cm above the skin nick, so press cranial to it. Five to ten minutes is for venous puncture, and repeated checking dislodges the platelet plug.","refs":["core-radiology-2e"]},
  {"id":"mcq-014","t":"hemostasis","stem":"After a transradial procedure, haemostasis is obtained with a wrist compression device. When is it typically taken off?","options":["15 minutes after the procedure","6–12 hours after the procedure","1–2 hours after the procedure","The next morning"],"answer":2,"explain":"A radial compression band usually comes off 1–2 hours after the procedure. Shorter compression with the radial pulse preserved is associated with less radial artery occlusion.","refs":["core-radiology-2e"]},
  {"id":"mcq-safe-01","t":"bleed","stem":"A man with cirrhosis (INR 2.2, platelets 45 x 10⁹/L, fibrinogen 180 mg/dL) is booked for an elective TIPS. What does the SIR 2019 guideline suggest?","options":["Give FFP to reach an INR below 1.5 first","Transfuse platelets to above 50 x 10⁹/L first","Proceed without correcting the INR or platelets, since the chronic liver disease thresholds are INR <2.5, platelets >30 and fibrinogen >100","Cancel, because TIPS needs an INR below 1.0"],"answer":2,"explain":"TIPS is high risk, but patients with chronic liver disease have their own thresholds: INR corrected to below 2.5, platelets above 30 x 10⁹/L and fibrinogen above 100 mg/dL. His values already meet them.","refs":["patel-2019-bleeding"]},
  {"id":"mcq-safe-02","t":"bleed","stem":"A patient on warfarin for atrial fibrillation (INR 2.6) is booked for a nephrostomy in 5 days. What does the SIR 2019 guideline advise?","options":["Continue warfarin unchanged","Stop warfarin about 5 days before, aiming for an INR of 1.8 or less, and bridge only if thrombotic risk is high","Stop warfarin on the morning of the procedure","Give protamine at the start of the procedure"],"answer":1,"explain":"Nephrostomy is a high-bleeding-risk procedure. The guideline advises withholding warfarin for 5 days to reach an INR of 1.8 or less, with bridging considered in high thrombosis-risk patients. Protamine reverses heparin, not warfarin.","refs":["patel-2019-bleeding"]},
  {"id":"mcq-safe-03","t":"prep","stem":"A 58-year-old with poorly controlled diabetes and reflux is having an elective embolisation under moderate sedation. He fasted by the standard ASA intervals. Which statement is right?","options":["The ASA intervals apply unchanged to every patient","The ASA guideline is written for healthy patients, so intervals may need adjusting for diabetes or reflux with the anaesthesia team","Diabetic patients never need to fast","Reflux means the procedure must be cancelled"],"answer":1,"explain":"The ASA fasting guideline is limited to healthy patients having elective procedures and says it may not apply, or may need modifying, in conditions that affect gastric emptying such as diabetes, obesity, reflux and pregnancy.","refs":["asa-2017-fasting"]}
 ],
 cards:[
  {"id":"fc-001","front":"Three main categories of procedural anaesthesia","back":"Local anaesthetic; moderate procedural sedation (midazolam + fentanyl IV); anaesthesiology consultation (MAC or general endotracheal)","refs":["core-radiology-2e"]},
  {"id":"fc-002","front":"Drugs used for moderate procedural sedation","back":"Midazolam and fentanyl IV, given by non-anaesthesiologist staff under continuous monitoring","refs":["core-radiology-2e"]},
  {"id":"fc-003","front":"Naloxone: onset and caveat","back":"IV onset within about 2 minutes; its effect can wear off before the opioid, so re-sedation can follow and repeat doses may be needed","refs":["naloxone-label"]},
  {"id":"fc-004","front":"Flumazenil peak effect","back":"6–10 minutes (benzodiazepine antagonist)","refs":["flumazenil-label"]},
  {"id":"fc-005","front":"ASA fasting: meal with fried or fatty food or meat","back":"8 or more hours","refs":["asa-2017-fasting"]},
  {"id":"fc-006","front":"ASA fasting: light meal (toast and clear liquids)","back":"6 hours","refs":["asa-2017-fasting"]},
  {"id":"fc-007","front":"ASA fasting: clear liquids (water, pulp-free juice, black coffee)","back":"2 hours","refs":["asa-2017-fasting"]},
  {"id":"fc-008","front":"Alternatives to iodinated contrast in a patient with a prior reaction","back":"CO₂ below the diaphragm; gadolinium off-label at limited dose; premedicate if iodinated contrast is still needed. Barium is a GI agent, not intravascular","refs":["core-radiology-2e"]},
  {"id":"fc-009","front":"Antibiotics for 'clean' procedures (lines/ports, angioplasty, IVC filter, stents)?","back":"Generally not needed","refs":["core-radiology-2e"]},
  {"id":"fc-010","front":"Antibiotics for 'dirty' procedures (traverse GI, biliary or urinary tract, or abscess)?","back":"Recommended","refs":["core-radiology-2e"]},
  {"id":"fc-011","front":"Specific consent risks for lung procedures","back":"Pneumothorax, systemic air embolism","refs":["core-radiology-2e"]},
  {"id":"fc-012","front":"Specific consent risks for pelvic embolisation","back":"Buttock claudication, rectal/bladder ischaemia, impotence","refs":["core-radiology-2e"]},
  {"id":"fc-013","front":"Specific consent risks for uterine fibroid embolisation","back":"Fibroid expulsion (submucosal), early menopause, reduced fertility","refs":["core-radiology-2e"]},
  {"id":"fc-014","front":"Specific consent risks for IVC filter","back":"Migration, perforation, IVC thrombosis","refs":["core-radiology-2e"]},
  {"id":"fc-015","front":"SIR 2019 low bleeding risk thresholds","back":"INR correction generally not needed unless above about 2.0–3.0; platelets transfused if <20 x 10⁹/L (screening labs not routinely recommended)","refs":["patel-2019-bleeding"]},
  {"id":"fc-016","front":"SIR 2019 high bleeding risk thresholds","back":"INR corrected to about 1.5–1.8 or lower; platelets transfused if <50 x 10⁹/L (screening routinely recommended)","refs":["patel-2019-bleeding"]},
  {"id":"fc-017","front":"Sheath size cutoffs in SIR bleeding categories","back":"Arterial interventions with <6 Fr sheath = low risk; arterial interventions with >7 Fr sheath (aortic, pelvic, mesenteric, CNS) = high risk","refs":["patel-2019-bleeding"]},
  {"id":"fc-018","front":"Reversal agent for heparin/enoxaparin","back":"Protamine sulfate","refs":["core-radiology-2e"]},
  {"id":"fc-019","front":"Warfarin reversal","back":"IV vitamin K (minimum 6–12 hours) plus FFP or prothrombin complex concentrate (e.g., Kcentra)","refs":["core-radiology-2e"]},
  {"id":"fc-020","front":"Reversal agents for factor Xa inhibitors and for dabigatran","back":"Xa inhibitors: andexanet alfa (listed by SIR 2019; withdrawn from the US market Dec 2025; check local alternatives such as 4F-PCC). Dabigatran: idarucizumab","refs":["patel-2019-bleeding","andexxa-2025-withdrawal"]},
  {"id":"fc-021","front":"Bridging agents in high thrombosis risk patients","back":"Heparin for anticoagulants; cangrelor (short-acting IV P2Y12 inhibitor) for antiplatelet agents, planned with cardiology","refs":["core-radiology-2e"]},
  {"id":"fc-022","front":"Manual compression for arterial puncture: duration","back":"At least 15 minutes of firm continuous pressure, then gradual release","refs":["core-radiology-2e"]},
  {"id":"fc-023","front":"Arteriotomy position relative to skin access site","back":"At least 1 cm higher than the skin puncture, as a rule","refs":["core-radiology-2e"]},
  {"id":"fc-024","front":"Manual compression for venous puncture: duration","back":"Usually 5–10 minutes","refs":["core-radiology-2e"]},
  {"id":"fc-025","front":"Radial wrist compression device removal","back":"Typically 1–2 hours after the procedure; shorter compression with a preserved radial pulse lowers occlusion risk","refs":["core-radiology-2e"]},
  {"id":"fc-safe-01","front":"SIR 2019 thresholds in chronic liver disease","back":"Low risk: no INR target, platelets >20. High risk: INR <2.5, platelets >30. Fibrinogen >100 mg/dL in both","refs":["patel-2019-bleeding"]},
  {"id":"fc-safe-02","front":"Warfarin before a high-bleeding-risk procedure (SIR 2019)","back":"Stop 5 days before, target INR 1.8 or less; consider bridging only in high thrombosis-risk patients","refs":["patel-2019-bleeding"]},
  {"id":"fc-safe-03","front":"Scope of the ASA fasting guideline","back":"Healthy patients, elective procedures needing general, regional or procedural sedation; not local-only with intact airway reflexes; modify for diabetes, obesity, reflux, pregnancy, emergencies","refs":["asa-2017-fasting"]}
 ],
 oncall:{
  title:"An anticoagulated patient who needs a nephrostomy tonight",
  patient:"<p>A 71-year-old man with atrial fibrillation takes rivaroxaban. He has flank pain, fever and an obstructing stone on CT, and the urology team wants a percutaneous nephrostomy tonight. He ate toast an hour ago. You are the IR resident on call and have to decide how to make this safe.</p>",
  vitals:[["Temp","38.9 °C"],["HR","108"],["Drug","Rivaroxaban"]],
  steps:[
   {q:"First, which SIR 2019 bleeding-risk category does a nephrostomy fall into?",
    options:[
     {t:"High bleeding risk", ok:true, fb:"Nephrostomy and other urinary tract interventions are high risk. Screening labs are routinely recommended and the correction thresholds are the stricter ones."},
     {t:"Low bleeding risk, like a paracentesis", ok:false, fb:"Paracentesis and thoracentesis are low risk, but urinary tract interventions are not. Decide the category from the procedure first."},
     {t:"Low risk, because the needle stays small", ok:false, fb:"The category follows the procedure type, not the needle. Nephrostomy sits with the high-risk group."}],
    read:["bleed"], refs:["patel-2019-bleeding"]},
   {q:"He cannot wait for the drug to wear off. What is the right approach to the rivaroxaban?",
    options:[
     {t:"Reverse it using your local protocol", ok:true, fb:"For a high-risk procedure the drug is stopped in advance or reversed. The guideline lists andexanet alfa for factor Xa inhibitors, but it was withdrawn from the US market in December 2025, so follow local protocol; many centres use four-factor PCC."},
     {t:"Give idarucizumab", ok:false, fb:"Idarucizumab reverses dabigatran, not a factor Xa inhibitor."},
     {t:"Give protamine sulfate", ok:false, fb:"Protamine reverses heparin and enoxaparin."},
     {t:"Give IV vitamin K and wait 6 to 12 hours", ok:false, fb:"Vitamin K acts on vitamin K antagonists such as warfarin and takes at least 6 to 12 hours. It is not the answer for rivaroxaban."}],
    read:["bleed"], refs:["patel-2019-bleeding","andexxa-2025-withdrawal"]},
   {q:"He ate toast an hour ago and you plan moderate sedation. What do you do about fasting?",
    options:[
     {t:"Discuss it with the anaesthesia team, because the ASA intervals may need modifying in an emergency", ok:true, fb:"The ASA intervals were written for healthy patients having elective procedures. Emergencies are one of the situations where they may need modifying, so ask anaesthesia."},
     {t:"Treat the toast as a clear liquid and wait 2 hours", ok:false, fb:"Toast is a light meal, not a clear liquid. The elective interval for it is 6 hours, and an emergency needs a joint decision."},
     {t:"Ignore fasting, because sedation is moderate", ok:false, fb:"The intervals apply to procedural sedation. They are not meant for local anaesthesia alone with intact airway reflexes, which is a different situation."},
     {t:"Apply the 8-hour interval and postpone the case", ok:false, fb:"Eight hours or more is for fried or fatty food or meat, and postponing may not suit an infected, obstructed kidney."}],
    read:["prep"], refs:["asa-2017-fasting"]},
   {q:"What about antibiotics for this procedure?",
    options:[
     {t:"Recommended, because it traverses the urinary tract and the kidney is infected", ok:true, fb:"Procedures that cross the GI, biliary or urinary tract, or treat known infection, are the dirty class, where antibiotics are recommended."},
     {t:"Not needed, as for a line or port", ok:false, fb:"Clean procedures such as lines, ports, angioplasty and IVC filters generally need none. A nephrostomy is not in that class."},
     {t:"Only if he becomes more unwell afterwards", ok:false, fb:"For a dirty procedure, prophylaxis is recommended, not reserved for later deterioration."}],
    read:["prep","consent"], refs:["core-radiology-2e"]}
  ],
  debrief:[
   "Decide the procedure's bleeding category first; nephrostomy and the other urinary tract interventions are high risk.",
   "For a high-risk procedure the anticoagulant is stopped or reversed, and the agent depends on the drug. Rivaroxaban reversal follows local protocol now that andexanet alfa has left the US market.",
   "The ASA fasting intervals are for healthy elective patients, so emergencies need a conversation with anaesthesia.",
   "A procedure that crosses the urinary tract is dirty: give antibiotics, and consent for urosepsis."]
 },
 numbers:[
  {"label":"ASA fasting before sedation (healthy, elective)","value":"Clear liquids 2 h · light meal 6 h · fried/fatty food or meat 8 h or more","refs":["asa-2017-fasting"]},
  {"label":"SIR 2019 low-risk thresholds","value":"INR correction generally not needed unless above about 2.0–3.0; transfuse platelets if <20 x 10⁹/L","refs":["patel-2019-bleeding"]},
  {"label":"SIR 2019 high-risk thresholds","value":"INR corrected to about 1.5–1.8 or lower; transfuse platelets if <50 x 10⁹/L","refs":["patel-2019-bleeding"]},
  {"label":"SIR 2019 chronic liver disease, high risk","value":"INR <2.5; platelets >30 x 10⁹/L; fibrinogen >100 mg/dL","refs":["patel-2019-bleeding"]},
  {"label":"Flumazenil peak effect","value":"6–10 minutes","refs":["flumazenil-label"]},
  {"label":"Warfarin hold before high-risk procedure","value":"5 days, to INR 1.8 or less","refs":["patel-2019-bleeding"]}
 ]
});
