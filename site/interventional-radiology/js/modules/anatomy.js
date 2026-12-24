/* Module 4: Vascular anatomy for IR. Lesson text, questions, flashcards and numbers for this module.
   refs: ids from js/sources.js (or this module's own sources). reviewed: "YYYY-MM" when last checked. */
IRModule({
 key:"anatomy", num:4, track:"foundations", title:"Vascular anatomy for IR", sub:"Aortic landmarks, coeliac axis and its variants, SMA, IMA, iliac branches", color:"#2dd4bf",
 reviewed:"2026-11",
 intro:`<p>A patient with torrential lower GI bleeding comes to angiography. You have to find the origin of the inferior mesenteric artery, know which segment each branch feeds, and be ready for a hepatic artery that does not leave the coeliac axis where the textbook says it should.</p>
 <p>This module gives you the aortic landmarks and the branching patterns you need to select vessels, and the collateral routes and variants that change what you embolise or avoid.</p>`,
 sources:{
  "hiatt-1994-hepatic":{type:"paper", short:"Hiatt 1994 hepatic arteries", year:1994, doi:"10.1097/00000658-199407000-00008", pmid:"8024358",
   cite:"Hiatt JR, Gabbay J, Busuttil RW. Surgical anatomy of the hepatic arteries in 1000 cases. Ann Surg. 1994;220(1):50-52."},
  "goyal-2020-landmarks":{type:"paper", short:"Goyal 2020 CT landmarks", year:2020, doi:"10.1007/s00276-019-02326-4", pmid:"31511961",
   cite:"Goyal R, Aggarwal A, Gupta T, Gulati A, Jaggi S, Mirjalili SA, et al. Reappraisal of the classical abdominal anatomical landmarks using in vivo computerized tomography imaging. Surg Radiol Anat. 2020;42(4):417-428."},
  "noussios-2020-corona":{type:"review", short:"Noussios 2020 corona mortis", year:2020, doi:"10.14740/jocmr4062", pmid:"32095180",
   cite:"Noussios G, Galanis N, Chatzis I, Konstantinidis S, Filo E, Karavasilis G, et al. The anatomical characteristics of corona mortis: a systematic review of the literature and its clinical importance in hernia repair. J Clin Med Res. 2020;12(2):108-114."},
  "fisher-1987-collateral":{type:"review", short:"Fisher 1987 mesenteric collaterals", year:1987, pmid:"3554567",
   cite:"Fisher DF Jr, Fry WJ. Collateral mesenteric circulation. Surg Gynecol Obstet. 1987;164(5):487-492.",
   url:"https://pubmed.ncbi.nlm.nih.gov/3554567/"}
 },
 topics:[
 {id:"landmarks", title:"Abdominal arterial landmarks", refs:["goyal-2020-landmarks","core-radiology-2e"], html:`
  <div class="widget" data-w="landmarks"></div>
  <p>Classic levels, as taught:</p>
  <ul><li><span class="v3d" data-v="celiac">Coeliac</span>: <b>T12</b> body</li>
  <li><span class="v3d" data-v="sma">SMA</span>: <b>T12–L1</b> disc</li>
  <li><span class="v3d" data-v="lrenal">Renal arteries</span>: <b>L1–L2</b> disc</li>
  <li><span class="v3d" data-v="ima">IMA</span>: <b>L3</b>, left of midline</li></ul>
  <p>These are averages. In 100 CT scans of living adults the coeliac origin ranged from T11 to the L1/2 disc, the SMA from T12 to L2, the renal arteries from T12 to L2 and the IMA from L2 to L4, so confirm the level on your own aortogram.</p>`},
 {id:"celiac", title:"Coeliac axis and hepatic variants", refs:["hiatt-1994-hepatic","core-radiology-2e"], html:`
  <div class="widget" data-w="celiac"></div>
  <ul><li>Classic anatomy in about <b>75%</b> (76% of 1000 donor livers): <span class="v3d" data-v="lga">left gastric</span>, <span class="v3d" data-v="cha">common hepatic</span>, <span class="v3d" data-v="splenic">splenic</span>. The left gastric can bleed in a <b>Mallory-Weiss</b> tear.</li>
  <li>CHA → <span class="v3d" data-v="gda">GDA</span> → continues as <span class="v3d" data-v="pha">proper hepatic</span> → right and left hepatic. <span class="v3d" data-v="cystic">Cystic artery</span> from the right hepatic.</li>
  <li><span class="v3d" data-v="lgea">Left gastroepiploic</span> (from splenic) meets the <span class="v3d" data-v="rgea">right gastroepiploic</span> (from GDA) along the greater curvature.</li>
  <li><b>Replaced right hepatic (RRHA):</b> RHA arises from the SMA and the normal origin is absent. In the 1000-donor series a replaced <i>or</i> accessory right hepatic from the SMA was the commonest variant (<b>about 11%</b>), the left equivalent from the left gastric was about <b>10%</b>, both together about 2%, the entire CHA from the SMA 1.5% and from the aorta 0.2%. The RRHA matters for laparoscopic cholecystectomy (arterial injury), SMA disease, and transplant: good in a <i>living right-lobe donor</i> (longer, larger artery), more arterial complications in a <i>recipient</i> (smaller CHA). Right-lobe ischaemia from SMA stenosis is rarely relevant (collaterals + portal supply).</li>
  <li><b>Replaced left hepatic (RLHA):</b> LHA arises from the left gastric. Matters for <b>gastrectomy</b>.</li>
  <li><b>Accessory</b> hepatic artery = extra artery while the normal one is also present: accessory right from SMA; accessory left from left gastric.</li>
  <li>Surgeons and radiologists label these patterns with the <b>Michels</b> classification; the Hiatt series groups them into six types.</li></ul>`},
 {id:"sma", title:"SMA and IMA", refs:["fisher-1987-collateral","core-radiology-2e"], html:`
  <ul><li><span class="v3d" data-v="sma">SMA</span> (anterior aorta, T12–L1) supplies the distal duodenum, all small bowel, and colon from caecum to <b>mid-transverse</b>.</li>
  <li>First branch: <span class="v3d" data-v="ipda">inferior pancreaticoduodenal</span>, which collateralises with the coeliac (via superior PDA).</li>
  <li><span class="v3d" data-v="midcolic">Middle colic</span> → transverse colon. Its connections to the IMA territory are the <b>marginal artery of Drummond</b> (along the colon wall) and a more central channel (the meandering mesenteric artery, often called the <b>arc of Riolan</b>). The historical terms are used inconsistently, so describe the vessel you see. The central channel enlarges when the SMA or IMA origin is occluded.</li>
  <li><span class="v3d" data-v="rcolic">Right colic</span> (retroperitoneal) → right colon and hepatic flexure. Terminal branch: <span class="v3d" data-v="ileocolic">ileocolic</span> → terminal ileum, caecum, appendix.</li>
  <li><span class="v3d" data-v="ima">IMA</span> (left anterior aorta, L3) → <span class="v3d" data-v="lcolic">left colic</span> (descending colon), <span class="v3d" data-v="sigmoid">sigmoid arteries</span> (variable number), terminates as the <span class="v3d" data-v="suprectal">superior rectal</span> (upper rectum).</li></ul>`},
 {id:"pelvic", title:"Iliac branches", refs:["noussios-2020-corona","core-radiology-2e"], html:`
  <div class="widget" data-w="pelvic"></div>
  <ul><li><b>External iliac:</b> <span class="v3d" data-v="rinfepi">inferior epigastric</span> (anastomoses with the superior epigastric); <b>deep circumflex iliac</b> (anastomoses with the internal iliac via the iliolumbar); continues past the inguinal ligament as the femoral artery.</li>
  <li><b>Internal iliac, anterior division</b> → most pelvic viscera: <b>inferior gluteal, obturator, internal pudendal</b>; variable origins for prostatic or uterine/vaginal, superior/inferior vesical and middle/inferior rectal arteries (identify by territory on selective runs).</li>
  <li><b>Posterior division</b> → pelvic and gluteal muscles: <b>lateral sacral, iliolumbar, superior gluteal</b>. Memory aid: "I Love Sitting" (Iliolumbar, Lateral sacral, Superior gluteal).</li>
  <li><b>Pathway of Winslow</b>: subclavian → internal mammary → superior epigastric → inferior epigastric → external iliac.</li>
  <li>Internal iliac arcades link the superior and middle rectal arteries.</li>
  <li><b>Corona mortis</b> ("crown of death"): a vessel crossing the <b>superior pubic ramus</b> that links the obturator system with the external iliac system, and can bleed heavily if torn in pelvic fracture or retropubic surgery. A systematic review found it in about <b>46%</b> of hemipelves, venous (42%) more often than arterial (25%). The arterial form is often described as an obturator artery arising from the external iliac system.</li></ul>`}
 ],
 mcq:[
  {"id":"mcq-047","t":"landmarks","stem":"On a lateral aortogram, at what level does the superior mesenteric artery classically arise?","options":["T12–L1 disc space","T12 vertebral body","L1–L2 disc space","L3 vertebral body"],"answer":0,"explain":"Classic teaching: coeliac T12; SMA T12–L1 disc; renal arteries L1–L2 disc; IMA L3, left of midline. In living adults the SMA origin ranges from T12 to L2, so use the lateral run rather than a fixed level.","refs":["goyal-2020-landmarks","core-radiology-2e"]},
  {"id":"mcq-048","t":"landmarks","stem":"A patient with lower GI bleeding is on the table and you cannot find the inferior mesenteric artery origin on the flush aortogram. Where do you look first?","options":["Right of midline at T12","Left of midline at about L3","Midline at L1–L2","Left of midline at L5"],"answer":1,"explain":"The IMA classically arises from the left anterior aorta at about L3. In CT of living adults its origin ranged from L2 to L4, so scan a little above and below L3.","refs":["goyal-2020-landmarks","core-radiology-2e"]},
  {"id":"mcq-049","t":"celiac","stem":"A patient with retching has haematemesis from a Mallory-Weiss tear refractory to endoscopy. Which artery may be the bleeding source?","options":["Gastroduodenal artery","Right gastroepiploic artery","Left gastric artery","Splenic artery"],"answer":2,"explain":"The left gastric artery supplies the gastrooesophageal junction and is the usual angiographic target for a Mallory-Weiss tear.","refs":["core-radiology-2e"]},
  {"id":"mcq-050","t":"celiac","stem":"In a series of 1000 donor livers, after normal anatomy (about three quarters), which hepatic arterial variant was the most common?","options":["Replaced or accessory right hepatic artery from the SMA","Replaced or accessory left hepatic artery from the left gastric","Entire common hepatic artery from the SMA","Common hepatic artery from the aorta"],"answer":0,"explain":"Hiatt and colleagues found a replaced or accessory right hepatic artery from the SMA in about 11%, a left hepatic from the left gastric in about 10%, the whole CHA from the SMA in 1.5% and from the aorta in 0.2%.","refs":["hiatt-1994-hepatic"]},
  {"id":"mcq-051","t":"celiac","stem":"Angiography shows a normal right hepatic artery from the proper hepatic artery, plus a second artery from the SMA supplying the right lobe. What is this variant?","options":["Replaced right hepatic artery","Replaced common hepatic artery","Accessory left hepatic artery","Accessory right hepatic artery"],"answer":3,"explain":"An accessory right hepatic artery arises from the SMA while a normal right hepatic artery is also present. 'Replaced' means the normal vessel is absent and the lobe is supplied entirely by the aberrant artery.","refs":["hiatt-1994-hepatic","core-radiology-2e"]},
  {"id":"mcq-052","t":"celiac","stem":"From which artery does the right gastroepiploic artery arise?","options":["Splenic artery","Gastroduodenal artery","Left gastric artery","Proper hepatic artery"],"answer":1,"explain":"The right gastroepiploic arises from the GDA; the left gastroepiploic arises from the splenic artery; they anastomose along the greater curvature.","refs":["core-radiology-2e"]},
  {"id":"mcq-053","t":"celiac","stem":"Before a gastrectomy, CT angiography shows the left lateral liver supplied by a vessel from the left gastric artery with no other left hepatic supply. Why does this matter?","options":["It affects laparoscopic cholecystectomy","Dividing the left gastric artery could devascularise the left lobe","It means the right lobe will fail","It excludes living donation"],"answer":1,"explain":"A replaced left hepatic artery arises from the left gastric artery. Ligating the left gastric artery during gastrectomy can cause left-lobe ischaemia. The replaced right hepatic artery is the variant relevant to cholecystectomy.","refs":["hiatt-1994-hepatic","core-radiology-2e"]},
  {"id":"mcq-054","t":"sma","stem":"What is the first branch of the superior mesenteric artery?","options":["Middle colic artery","Ileocolic artery","Right colic artery","Inferior pancreaticoduodenal artery"],"answer":3,"explain":"The inferior pancreaticoduodenal artery is the first SMA branch and forms collaterals with the coeliac artery. The ileocolic is the terminal branch.","refs":["core-radiology-2e"]},
  {"id":"mcq-055","t":"sma","stem":"A patient with proximal IMA occlusion has an SMA angiogram that fills the IMA territory. Which collateral routes connect the middle colic artery to the IMA territory?","options":["Marginal artery of Drummond and the meandering mesenteric channel (arc of Riolan)","Pathway of Winslow","Pancreaticoduodenal arcades","Iliolumbar artery"],"answer":0,"explain":"The SMA and IMA territories connect through the marginal artery along the colon wall and a more central meandering mesenteric channel, which enlarges in occlusive disease. The older names are used inconsistently, so describe what you see.","refs":["fisher-1987-collateral"]},
  {"id":"mcq-056","t":"sma","stem":"The inferior mesenteric artery terminates as which vessel?","options":["Left colic artery","Sigmoid artery","Superior rectal (haemorrhoidal) artery","Middle rectal artery"],"answer":2,"explain":"The IMA terminates as the superior rectal artery, supplying the upper rectum. The left colic artery is an earlier branch to the descending colon.","refs":["core-radiology-2e"]},
  {"id":"mcq-057","t":"pelvic","stem":"During pelvic trauma embolisation, an angiogram shows a vessel crossing the superior pubic ramus linking the obturator and external iliac systems. What is this called?","options":["Pathway of Winslow","Arc of Riolan","Persistent sciatic artery","Corona mortis"],"answer":3,"explain":"The corona mortis ('crown of death') crosses the superior pubic ramus between the obturator and external iliac systems. It is present in roughly half of hemipelves, more often venous than arterial, and can bleed heavily after pelvic fracture.","refs":["noussios-2020-corona"]},
  {"id":"mcq-058","t":"pelvic","stem":"Which artery is a branch of the POSTERIOR division of the internal iliac artery?","options":["Inferior gluteal artery","Superior gluteal artery","Obturator artery","Internal pudendal artery"],"answer":1,"explain":"Posterior division: lateral sacral, iliolumbar and superior gluteal arteries. Inferior gluteal, obturator and internal pudendal are anterior division branches.","refs":["core-radiology-2e"]},
  {"id":"mcq-059","t":"pelvic","stem":"Which collateral route runs from the subclavian artery through the internal mammary and both epigastric arteries to the external iliac artery?","options":["Arc of Riolan","Marginal artery of Drummond","Pathway of Winslow","Corona mortis"],"answer":2,"explain":"The pathway of Winslow runs from subclavian and internal mammary through the superior and inferior epigastric arteries into the external iliac artery, a collateral route in aortoiliac occlusion.","refs":["core-radiology-2e"]},
  {"id":"mcq-060","t":"pelvic","stem":"The deep circumflex iliac artery (an external iliac branch) anastomoses with the internal iliac system via which artery?","options":["Iliolumbar artery","Superior gluteal artery","Obturator artery","Inferior epigastric artery"],"answer":0,"explain":"The deep circumflex iliac artery anastomoses with the internal iliac system via the iliolumbar artery (a posterior division branch).","refs":["core-radiology-2e"]},
  {"id":"mcq-anatomy-01","t":"celiac","stem":"In a review of 1000 donor livers, roughly what proportion had the classic hepatic arterial pattern (CHA from coeliac, giving GDA and proper hepatic, then right and left)?","options":["About 25%","About 50%","About 76%","About 95%"],"answer":2,"explain":"757 of 1000 donor livers had this normal pattern; the remaining quarter had one of five variant types, so variants are common enough to expect on every coeliac run.","refs":["hiatt-1994-hepatic"]},
  {"id":"mcq-anatomy-02","t":"landmarks","stem":"A trainee says the coeliac artery always arises at T12 and the IMA at L3. Which response is most accurate?","options":["Correct; levels are fixed","In living adults the levels vary (for example coeliac T11 to L1/2 and IMA L2 to L4), so confirm on the aortogram","Only the IMA varies","Only the renal arteries vary"],"answer":1,"explain":"CT of 100 living adults showed coeliac origin from T11 to the L1/2 disc, SMA T12 to L2, renal arteries T12 to L2 and IMA L2 to L4. Classic levels are a starting guide only.","refs":["goyal-2020-landmarks"]},
  {"id":"mcq-anatomy-03","t":"pelvic","stem":"What is true of the corona mortis according to a systematic review of anatomical studies?","options":["It is always arterial","It is present in about half of hemipelves, and the venous form is more common than the arterial form","It is found in under 1% of people","It arises only from the internal iliac artery"],"answer":1,"explain":"Pooled data showed a corona mortis in about 46% of hemipelves, with venous types (42%) more common than arterial (25%).","refs":["noussios-2020-corona"]}
 ],
 cards:[
  {"id":"fc-077","front":"Classic vertebral level: coeliac artery","back":"T12 vertebral body (range T11 to L1/2 on CT)","refs":["goyal-2020-landmarks","core-radiology-2e"]},
  {"id":"fc-078","front":"Classic vertebral level: SMA","back":"T12–L1 disc space (range T12 to L2 on CT)","refs":["goyal-2020-landmarks","core-radiology-2e"]},
  {"id":"fc-079","front":"Classic vertebral level: renal arteries","back":"L1–L2 disc space (range T12 to L2 on CT)","refs":["goyal-2020-landmarks","core-radiology-2e"]},
  {"id":"fc-080","front":"Classic vertebral level: IMA","back":"L3 vertebral body, left of midline (range L2 to L4 on CT)","refs":["goyal-2020-landmarks","core-radiology-2e"]},
  {"id":"fc-081","front":"Classic coeliac branching: frequency and branches","back":"About 75%: left gastric, common hepatic, splenic","refs":["core-radiology-2e"]},
  {"id":"fc-082","front":"Classic hepatic arterial pattern: frequency","back":"About 76% (757 of 1000 donor livers)","refs":["hiatt-1994-hepatic"]},
  {"id":"fc-083","front":"Origin of the cystic artery","back":"Right hepatic artery","refs":["core-radiology-2e"]},
  {"id":"fc-084","front":"Replaced or accessory right hepatic artery: origin and prevalence","back":"SMA; about 11% (most common hepatic variant)","refs":["hiatt-1994-hepatic"]},
  {"id":"fc-085","front":"RRHA in living right lobe donor","back":"Beneficial: longer and larger than a regular RHA, better anastomosis","refs":["core-radiology-2e"]},
  {"id":"fc-086","front":"Accessory left hepatic artery","back":"Arises from left gastric; supplies left lobe with a normal LHA present","refs":["core-radiology-2e"]},
  {"id":"fc-087","front":"Replaced or accessory left hepatic artery: origin and prevalence","back":"Left gastric artery; about 10%","refs":["hiatt-1994-hepatic"]},
  {"id":"fc-088","front":"SMA territory","back":"Distal duodenum, entire small bowel, colon from caecum to mid-transverse","refs":["core-radiology-2e"]},
  {"id":"fc-089","front":"Terminal branch of the SMA","back":"Ileocolic artery (terminal ileum, caecum, appendix)","refs":["core-radiology-2e"]},
  {"id":"fc-090","front":"Right colic artery course and supply","back":"Retroperitoneal; right colon and hepatic flexure","refs":["core-radiology-2e"]},
  {"id":"fc-091","front":"IMA branch to descending colon","back":"Left colic artery","refs":["core-radiology-2e"]},
  {"id":"fc-092","front":"Inferior epigastric artery anastomoses with","back":"Superior epigastric artery","refs":["core-radiology-2e"]},
  {"id":"fc-093","front":"Anterior division of internal iliac: major branches","back":"Inferior gluteal, obturator, internal pudendal (supplies most pelvic viscera)","refs":["core-radiology-2e"]},
  {"id":"fc-094","front":"Posterior division of internal iliac: branches","back":"Lateral sacral, iliolumbar, superior gluteal (pelvic and gluteal muscles)","refs":["core-radiology-2e"]},
  {"id":"fc-095","front":"Corona mortis","back":"Vessel crossing the superior pubic ramus linking obturator and external iliac systems; in about 46% of hemipelves, venous (42%) more than arterial (25%); arterial form often an obturator artery from the external iliac system","refs":["noussios-2020-corona"]},
  {"id":"fc-anatomy-01","front":"SMA to IMA collateral routes","back":"Marginal artery of Drummond along the colon; central meandering mesenteric channel (arc of Riolan); terms used inconsistently","refs":["fisher-1987-collateral"]}
 ],
 oncall:{
  title:"Lower GI bleeding and an unusual hepatic artery",
  patient:"<p>A 69-year-old man has torrential lower GI bleeding. CT angiography shows a blush in the descending colon, and you take him to angiography. While you are working, you notice anatomy that does not match the textbook.</p>",
  vitals:[["BP","88/52"],["HR","122"]],
  steps:[
   {q:"You need the IMA origin on the aortogram. Where do you expect it first?",
    options:[
     {t:"Around L3, on the left anterior aorta", ok:true, fb:"That is the classic level, but in 100 CT scans of living adults the IMA ranged from L2 to L4, so confirm it on your own aortogram."},
     {t:"At T12, with the coeliac axis", ok:false, fb:"T12 is the classic level of the coeliac."},
     {t:"At the L1-L2 disc, with the renal arteries", ok:false, fb:"The renal arteries sit near L1-L2. The IMA is lower."}],
    read:["landmarks","sma"], refs:["goyal-2020-landmarks","core-radiology-2e"]},
   {q:"The blush is in the descending colon. Which branch do you select?",
    options:[
     {t:"Left colic artery from the IMA", ok:true, fb:"The IMA supplies the descending colon through the left colic, then the sigmoid arteries, ending as the superior rectal."},
     {t:"Middle colic artery from the SMA", ok:false, fb:"The middle colic supplies the transverse colon."},
     {t:"Right colic artery from the SMA", ok:false, fb:"The right colic supplies the right colon and hepatic flexure."},
     {t:"Ileocolic artery from the SMA", ok:false, fb:"The ileocolic supplies the terminal ileum, caecum and appendix."}],
    read:["sma"], refs:["fisher-1987-collateral","core-radiology-2e"]},
   {q:"On the coeliac run you cannot see a right hepatic artery. Where do you look?",
    options:[
     {t:"The SMA, for a replaced or accessory right hepatic artery", ok:true, fb:"In the 1000-donor series this was the commonest variant, about 11%. A replaced right hepatic arises from the SMA with the normal origin absent."},
     {t:"The aorta, for the entire common hepatic artery", ok:false, fb:"The whole CHA from the aorta was only 0.2%, so look at the commoner option first."},
     {t:"The left gastric artery, for a right hepatic", ok:false, fb:"The left gastric gives the replaced or accessory left hepatic, about 10%, not the right."}],
    read:["celiac"], refs:["hiatt-1994-hepatic","core-radiology-2e"]},
   {q:"Later the SMA run shows a large central channel to the IMA territory. What is it called?",
    options:[
     {t:"The meandering mesenteric artery, often called the arc of Riolan", ok:true, fb:"This central channel enlarges when the SMA or IMA origin is occluded. The historical names are used inconsistently, so describe the vessel you see."},
     {t:"The corona mortis", ok:false, fb:"The corona mortis is a pelvic vessel crossing the superior pubic ramus."},
     {t:"The pathway of Winslow", ok:false, fb:"Winslow links the subclavian to the external iliac through the epigastric arteries."},
     {t:"The marginal artery of Drummond, deep in the mesentery", ok:false, fb:"The marginal artery of Drummond runs along the colon wall; the central channel is the meandering mesenteric artery."}],
    read:["sma"], refs:["fisher-1987-collateral"]}
  ],
  debrief:[
   "Classic levels are averages; confirm the IMA, SMA and renal origins on your own aortogram.",
   "Know the territory: the IMA gives the left colic, sigmoid and superior rectal arteries.",
   "A missing right hepatic on the coeliac run points to a replaced or accessory right hepatic from the SMA.",
   "The marginal artery of Drummond and the central channel connect the SMA and IMA territories; describe what you see."]
 },
 numbers:[
  {"label":"Classic hepatic arterial anatomy","value":"76% of 1000 donor livers","refs":["hiatt-1994-hepatic"]},
  {"label":"Replaced or accessory right hepatic artery (from SMA)","value":"About 11%","refs":["hiatt-1994-hepatic"]},
  {"label":"Replaced or accessory left hepatic artery (from left gastric)","value":"About 10%","refs":["hiatt-1994-hepatic"]},
  {"label":"Corona mortis prevalence","value":"About 46% of hemipelves (venous 42%, arterial 25%)","refs":["noussios-2020-corona"]}
 ]
});
