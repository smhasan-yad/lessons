/* Module 10: Liver biopsy and bile ducts. Lesson text, questions, flashcards and numbers for this module.
   refs: ids from js/sources.js (or this module's own sources). reviewed: "YYYY-MM" when last checked. */
IRModule({
 key:"biliary", num:10, track:"organ", title:"Liver biopsy and bile ducts", sub:"Transjugular biopsy, biliary drainage, strictures, cholecystostomy", color:"#a3e635",
 reviewed:"2026-11",
 intro:`<p>You are paged for three liver and bile-duct problems in one shift: a jaundiced cirrhotic with ascites and an INR of 2 who needs a tissue diagnosis, a febrile patient with an obstructed bile duct, and an ICU patient with acute cholecystitis who is too sick for surgery.</p>
  <p>This module lets you choose the safe route for liver biopsy, plan a percutaneous biliary drain and know what to expect from it, and decide whether a cholecystostomy tube is a bridge or a destination.</p>`,
 sources:{
  "kalambokis-2007-tjlb": {type:"review", short:"Transjugular biopsy review 2007", year:2007, cite:"Kalambokis G, Manousou P, Vibhakorn S, Marelli L, Cholongitas E, Senzolo M, et al. Transjugular liver biopsy: indications, adequacy, quality of specimens, and complications. A systematic review. J Hepatol. 2007;47(2):284-294.", doi:"10.1016/j.jhep.2007.05.001", pmid:"17561303"},
  "smith-2003-tjlb": {type:"paper", short:"Smith 2003 transjugular biopsy", year:2003, cite:"Smith TP, Presson TL, Heneghan MA, Ryan JM. Transjugular biopsy of the liver in pediatric and adult patients using an 18-gauge automated core biopsy needle: a retrospective review of 410 consecutive procedures. AJR Am J Roentgenol. 2003;180(1):167-172.", doi:"10.2214/ajr.180.1.1800167", pmid:"12490497"},
  "miura-2018-tg18-cholangitis": {type:"guideline", short:"TG18 cholangitis", year:2018, cite:"Miura F, Okamoto K, Takada T, Strasberg SM, Asbun HJ, Pitt HA, et al. Tokyo Guidelines 2018: initial management of acute biliary infection and flowchart for acute cholangitis. J Hepatobiliary Pancreat Sci. 2018;25(1):31-40.", doi:"10.1002/jhbp.509", pmid:"28941329"},
  "okamoto-2018-tg18-cholecystitis": {type:"guideline", short:"TG18 cholecystitis", year:2018, cite:"Okamoto K, Suzuki K, Takada T, Strasberg SM, Asbun HJ, Endo I, et al. Tokyo Guidelines 2018: flowchart for the management of acute cholecystitis. J Hepatobiliary Pancreat Sci. 2018;25(1):55-72.", doi:"10.1002/jhbp.516", pmid:"29045062"},
  "loozen-2018-chocolate": {type:"trial", short:"CHOCOLATE 2018", year:2018, cite:"Loozen CS, van Santvoort HC, van Duijvendijk P, Besselink MG, Gouma DJ, Nieuwenhuijzen GA, et al. Laparoscopic cholecystectomy versus percutaneous catheter drainage for acute cholecystitis in high risk patients (CHOCOLATE): multicentre randomised clinical trial. BMJ. 2018;363:k3965.", doi:"10.1136/bmj.k3965", pmid:"30297544"}
 },
 topics:[
 {id:"liver", title:"Cirrhosis and liver biopsy", refs:["kalambokis-2007-tjlb","smith-2003-tjlb","core-radiology-2e"], html:`
  <ul><li>Angiographic sign of cirrhosis: <b>corkscrew hepatic artery branches</b>. A hypervascular mass in a cirrhotic liver may be <b>HCC</b>.</li>
  <li>Parenchymal biopsy grades fibrosis (cirrhosis, hepatitis, NAFLD, PBC); guides treatment and relapse prediction.</li>
  <li>US-guided, <b>peripheral</b> left or right lobe, avoiding large vessels, dilated ducts and the gallbladder.</li>
  <li><b>Transjugular liver biopsy</b> is the route when a percutaneous biopsy is unsafe, mainly <b>coagulopathy and/or ascites</b>. A systematic review of 7649 procedures found a success rate of 96.8%, a histological diagnosis in 96.1%, major complications in 0.56% and mortality of 0.09% in adults; a 410-procedure series with an 18 G automated core needle reached a diagnosis in 98% (2.4% complications, including three intraperitoneal hemorrhages and one death).</li>
  <li>Specimen quality: about 6 complete portal tracts are needed for a diagnosis of chronic liver disease and about 11 to stage and grade reliably; specimens are often fragmented, but fragmentation did not reduce diagnostic adequacy. The authors suggest that a ≥18 G Tru-Cut core needle and more than 3 passes could improve specimens.</li></ul>`},
 {id:"ptc", title:"Percutaneous transhepatic cholangiography and drainage", refs:["miura-2018-tg18-cholangitis","core-radiology-2e"], html:`
  <div class="widget" data-w="ptcsteps"></div>
  <ul><li>Indications: relieve <b>biliary obstruction</b>; <b>divert bile</b> after duct injury. Less often: stones, pre-surgical catheter to sew around. In <b>acute cholangitis</b>, Tokyo Guidelines 2018 call for early endoscopic or percutaneous transhepatic drainage in moderate disease, and drainage as soon as the patient is resuscitated in severe disease; mild cholangitis usually settles on antibiotics alone.</li>
  <li><b>Antibiotics</b> (gram-negative, e.g., levofloxacin): stasis breeds bacteria.</li>
  <li><b>Right system</b>: midaxillary, two punctures, needle <b>over the rib</b> (neurovascular bundle runs under each rib). Peripheral duct opacification with a fine needle, then a second puncture as low as possible; 0.018″ wire → 5–6 Fr sheath → hydrophilic wire to small bowel → stiff wire (Amplatz) → drain. Cut extra sideholes if needed.</li>
  <li><b>Left system</b>: subxiphoid; US often shows the ducts so one puncture is enough.</li>
  <li><b>Never aspirate a biliary drain</b> (pulls bowel content in → cholangitis). Flushing is debated. Routine exchange about every <b>3 months</b>.</li>
  <li><b>Metal stents</b> for life expectancy <b>&lt;6 months</b> (mostly permanent, patency 6–8 months; covered ones are removable). Plastic stents (endoscopic) can be exchanged. Internal/external drain = alternative, less comfortable.</li>
  <li>Contraindications mostly relative (avoid crossing tumor; drain ascites first).</li>
  <li>Complications: sepsis, hemorrhage, bile leak, <b>hemobilia</b> (arterio-biliary fistula), abscess.</li>
  <li><b>Bile duct injury</b>: mostly <b>laparoscopic cholecystectomy</b>, sometimes liver transplant → divert to a bag so the leak heals.</li></ul>`},
 {id:"psc", title:"Sclerosing cholangitis and malignant obstruction", refs:["core-radiology-2e"], html:`
  <ul><li><b>PSC</b>: multifocal intra- and extrahepatic strictures; presents with obstructive jaundice, malaise and abdominal pain; men; <b>ulcerative colitis</b>; leads to biliary cirrhosis and <b>cholangiocarcinoma</b>. Cure = transplant; drains palliate jaundice.</li>
  <li>DDx multifocal strictures: PSC, IgG4-related sclerosing cholangitis, secondary sclerosing cholangitis (e.g., after critical illness or ischemia), multifocal cholangiocarcinoma, chronic bacterial or recurrent pyogenic cholangitis, <b>AIDS cholangitis</b> (with papillary stenosis). Primary biliary cholangitis (formerly "cirrhosis") affects small ducts and does not typically cause visible large-duct strictures.</li>
  <li><b>Unilateral</b> obstruction (metastasis, duct tumor): usually only the affected side needs drainage.</li>
  <li><b>Hilar obstruction</b> (Klatskin): usually <b>two drains</b> (right and left), unless anatomy (right duct into left) allows one. MRCP helps plan. Cholangiogram: "shouldering" at the hilum.</li></ul>`},
 {id:"chole", title:"Percutaneous cholecystostomy", refs:["loozen-2018-chocolate","okamoto-2018-tg18-cholecystitis","core-radiology-2e"], html:`
  <div class="widget" data-w="chole"></div>
  <ul><li>For acute calculous or acalculous cholecystitis in <b>non-surgical</b> patients. Temporizing for calculous; may <b>cure acalculous</b>. Cultures negative in 40%. Antibiotics.</li>
  <li><b>Not an alternative to surgery for patients who can have it.</b> In the CHOCOLATE trial of high-risk patients (APACHE II ≥7) with acute calculous cholecystitis, laparoscopic cholecystectomy cut major complications from 65% to 12% compared with percutaneous drainage, with no difference in 1-year mortality; drainage patients needed reintervention in 66% and had more recurrent biliary disease (53% vs 5%). Tokyo Guidelines 2018 reserve early or urgent gallbladder drainage, with delayed cholecystectomy once the patient recovers, for patients who are not suitable for early surgery.</li>
  <li><b>Transhepatic</b> (more common): midaxillary entry, intercostal or subcostal, under ultrasound, through the liver to the bare area; less bile leak, more liver laceration risk.</li>
  <li><b>Transperitoneal</b>: subcostal under the liver edge into the <b>fundus</b> (most mobile part); spares liver, more bile leak and incomplete tract.</li>
  <li>Remove only when: patient better · cystic and common ducts patent on cholangiogram · <b>≥6 weeks</b> for a mature tract (either route).</li></ul>`}
 ],
 oncall:{
  title:"Obstructed bile duct with moderate cholangitis",
  patient:`<p>A man with a known malignant biliary stricture comes in with fever, jaundice and right upper quadrant pain. Imaging shows dilated ducts. He is sick but responding to fluids, and the team classes the cholangitis as moderate. The endoscopic route has not been possible.</p>`,
  vitals:[["Illness","Moderate cholangitis"],["Imaging","Dilated bile ducts"],["Cause","Malignant stricture"]],
  steps:[
   {q:"Antibiotics have been started. What else does the Tokyo Guidelines 2018 advise for moderate cholangitis?",
    options:[
     {t:"Early endoscopic or percutaneous transhepatic biliary drainage",ok:true,fb:"Moderate disease calls for early drainage by either route. Severe disease needs drainage as soon as the patient is resuscitated."},
     {t:"Antibiotics alone, since this will settle",ok:false,fb:"Antibiotics alone are usually enough only for mild cholangitis."},
     {t:"Wait for the stricture to be stented later in the week",ok:false,fb:"The infected, obstructed system needs early drainage rather than delay."}],
    read:["ptc"],refs:["miura-2018-tg18-cholangitis"]},
   {q:"You go ahead with percutaneous drainage. What should be given before and how do you plan the puncture on the right side?",
    options:[
     {t:"Gram-negative antibiotic cover, then a midaxillary puncture with the needle passing over the top of the rib",ok:true,fb:"Stasis breeds bacteria, so antibiotics come first. The neurovascular bundle runs under each rib, hence entry over the rib."},
     {t:"No antibiotics, to avoid masking the cultures",ok:false,fb:"Stasis breeds bacteria; antibiotic cover is part of the procedure."},
     {t:"Aspirate bile from the duct, then fill the system with contrast",ok:false,fb:"Overfilling an infected system is the opposite of what you want."}],
    read:["ptc"],refs:[]},
   {q:"The cholangiogram shows tumour at the hilum, right and left ducts both obstructed. How many drains will you usually need?",
    options:[
     {t:"Usually two drains, one right and one left, unless the anatomy lets one drain serve both",ok:true,fb:"Hilar obstruction (Klatskin) usually needs both sides drained. MRCP helps plan."},
     {t:"One drain on the side that was easiest to puncture, in all cases",ok:false,fb:"Only unilateral obstruction usually needs just the affected side drained."},
     {t:"A metal stent placed at once across the tumour",ok:false,fb:"With infection the priority is drainage. Crossing the tumour is generally avoided and metal stents are for expected survival under 6 months, as a later step."}],
    read:["psc","ptc"],refs:[]},
   {q:"The next morning the drain output has stopped. The nurse wants to aspirate the drain. What is your instruction?",
    options:[
     {t:"Do not aspirate: it can pull bowel content in and cause cholangitis",ok:true,fb:"Never aspirate a biliary drain. Flushing is debated; routine exchange is about every 3 months."},
     {t:"Aspirate firmly to clear the clot",ok:false,fb:"Aspiration pulls bowel content into the system and risks cholangitis."},
     {t:"Remove the drain at once",ok:false,fb:"The drain is still relieving an obstructed, infected system."}],
    read:["ptc"],refs:[]}],
  debrief:["Moderate cholangitis: antibiotics plus early drainage, endoscopic or percutaneous.","Give gram-negative antibiotic cover first and enter on the rib's upper edge.","Hilar obstruction usually needs two drains, one for each side.","Never aspirate a biliary drain."]
 },
 mcq:[
  {"id":"mcq-148","stem":"What is the classic angiographic finding of liver cirrhosis?","options":["Spokewheel pattern","Corkscrew appearance of the hepatic artery branches","Sunburst pattern","Bizarre neovascularity"],"answer":1,"explain":"Corkscrew hepatic artery branches are classic for cirrhosis. A hypervascular mass in a cirrhotic liver may represent HCC.","refs":["core-radiology-2e"]},
  {"id":"mcq-149","stem":"Before PTC for obstructive jaundice, which antibiotic coverage is needed?","options":["Gram-positive coverage with vancomycin","Gram-negative coverage, typically levofloxacin","Anaerobic coverage only","None; PTC is a clean procedure"],"answer":1,"explain":"Biliary stasis predisposes to bacterial overgrowth; gram-negative coverage, typically levofloxacin, is given.","refs":["core-radiology-2e"]},
  {"id":"mcq-150","stem":"During right-sided PTC via the midaxillary line, where relative to the rib should the needle be inserted?","options":["Directly under the rib","Through the rib","Below the costal margin only","Directly over the rib"],"answer":3,"explain":"The needle should be inserted directly over the ribs because the neurovascular bundle runs underneath each rib.","refs":["core-radiology-2e"]},
  {"id":"mcq-152","stem":"A nurse asks whether to aspirate a sluggish internal/external biliary drain. What is the correct answer?","options":["Aspirate daily","Aspirate only if febrile","Never aspirate, because bowel contents could be drawn into the biliary tree causing cholangitis","Aspirate then flush with 50 mL"],"answer":2,"explain":"A biliary drain should not be aspirated; aspiration could draw bowel contents into the biliary system and cause cholangitis. Flushing practice varies.","refs":["core-radiology-2e"]},
  {"id":"mcq-154","stem":"A patient with unresectable pancreatic cancer and a life expectancy of 4 months has a distal biliary stricture. Which stent is appropriate?","options":["Plastic stent placed percutaneously","Metallic stent","No stent; external drain only forever","Covered TIPS stent"],"answer":1,"explain":"A metallic stent is usually placed when life expectancy is less than six months; most cannot be removed and have median patency of 6–8 months.","refs":["core-radiology-2e"]},
  {"id":"mcq-155","stem":"A patient with a percutaneous biliary drain develops bleeding through the drain. Which complication is due to an arterial-biliary fistula?","options":["Biloma","Cholangitis","Hemobilia","Bile leak"],"answer":2,"explain":"Complications of biliary drainage include sepsis, hemorrhage, bile leak, hemobilia (due to arterial-biliary fistula), and abscess.","refs":["core-radiology-2e"]},
  {"id":"mcq-156","stem":"A patient needing PTC has large-volume ascites. What is the best first step?","options":["Perform therapeutic paracentesis first","PTC is absolutely contraindicated","Use a transperitoneal approach to the gallbladder instead","Place a TIPS first"],"answer":0,"explain":"Most PTC contraindications are relative. Ascites makes puncture and drain stability harder, so drain the ascites first and then proceed.","refs":["core-radiology-2e"]},
  {"id":"mcq-157","stem":"What is the most common cause of bile duct injury, and the treatment?","options":["Laparoscopic cholecystectomy; biliary diversion to a drainage bag","Orthotopic liver transplant; stenting","Blunt trauma; surgery","ERCP; observation"],"answer":0,"explain":"Most bile duct injury is iatrogenic from laparoscopic cholecystectomy; initial treatment is biliary diversion to a drainage bag to let the leak heal.","refs":["core-radiology-2e"]},
  {"id":"mcq-158","stem":"A man with ulcerative colitis has jaundice; cholangiogram shows multifocal intra- and extrahepatic strictures. What is the definitive treatment?","options":["Biliary stent placement","Cholecystectomy","Liver transplant","Thoracic duct embolization"],"answer":2,"explain":"Primary sclerosing cholangitis is cured only by liver transplant; percutaneous drainage palliates obstructive jaundice. It raises cholangiocarcinoma risk.","refs":["core-radiology-2e"]},
  {"id":"mcq-159","stem":"Which cause of multifocal biliary strictures is usually associated with papillary stenosis?","options":["Primary biliary cholangitis","AIDS cholangitis","Chronic bacterial cholangitis","Multifocal cholangiocarcinoma"],"answer":1,"explain":"In the differential of multifocal biliary strictures, AIDS cholangitis is usually associated with papillary stenosis.","refs":["core-radiology-2e"]},
  {"id":"mcq-160","stem":"Cholangiography shows bilateral dilated right and left hepatic ducts with shouldering at the hilum. How many biliary drains does this usually require?","options":["One, in the common bile duct","None; endoscopic stent only","Three","Two, one each in the right and left ducts"],"answer":3,"explain":"Hilar obstruction, most commonly a Klatskin tumor, most often requires two drains (right and left), unless an anatomic anomaly allows a single drain.","refs":["core-radiology-2e"]},
  {"id":"mcq-161","stem":"An ICU patient who is not a surgical candidate has acute calculous cholecystitis. Which percutaneous approach is more commonly performed, and why?","options":["Transperitoneal, less liver laceration risk","Transhepatic, decreased risk of peritoneal bile leak","Transperitoneal, faster tract maturation","Transgastric, avoids both liver and peritoneum"],"answer":1,"explain":"Transhepatic cholecystostomy (through the bare area) is more common and lowers peritoneal bile leak risk, at higher risk of liver laceration.","refs":["core-radiology-2e"]},
  {"id":"mcq-162","stem":"Two weeks after cholecystostomy, the patient is well and the cystic duct is patent. Can the tube be removed?","options":["No; at least 6 weeks must pass for a fibrous tract to form","Yes, any time once clinically improved","Yes, if the approach was transhepatic","No; tubes are permanent"],"answer":0,"explain":"Removal requires clinical improvement, patent cystic and common bile ducts on cholangiogram, and about 6 weeks for a mature tract, regardless of approach.","refs":["core-radiology-2e"]},
  {"id":"mcq-163","stem":"Which form of cholecystitis may be cured by cholecystostomy without surgery?","options":["Acute calculous cholecystitis","Gallbladder carcinoma","Chronic cholecystitis with stones","Acalculous cholecystitis"],"answer":3,"explain":"Cholecystostomy is a temporizing measure before cholecystectomy for calculous disease, but may cure acalculous cholecystitis.","refs":["core-radiology-2e"]},
  {"id":"mcq-biliary-01","stem":"A cirrhotic patient with ascites and an INR of 2.1 needs a liver biopsy to explain unexplained decompensation. Which route is appropriate?","options":["Percutaneous biopsy after FFP only","Transjugular liver biopsy","Surgical wedge biopsy","No biopsy is ever possible"],"answer":1,"explain":"Coagulopathy and ascites are the main indications for transjugular biopsy. In a systematic review of 7649 procedures it gave a histological diagnosis in 96% with 0.56% major complications.","refs":["kalambokis-2007-tjlb","smith-2003-tjlb"]},
  {"id":"mcq-biliary-02","stem":"A 78-year-old has acute calculous cholecystitis with APACHE II 9, but he is fit enough for laparoscopic cholecystectomy at an experienced centre. Based on the CHOCOLATE trial, which is better?","options":["Percutaneous catheter drainage, because it has fewer major complications","Laparoscopic cholecystectomy, which had fewer major complications and reinterventions","Both are equivalent in complications","Antibiotics alone"],"answer":1,"explain":"In high-risk patients, major complications were 12% with cholecystectomy and 65% with drainage; reintervention 12% vs 66%. Mortality at one year did not differ. Drainage is for patients unsuitable for surgery.","refs":["loozen-2018-chocolate"]},
  {"id":"mcq-biliary-03","stem":"A patient with obstructive jaundice has fever, hypotension and confusion (severe cholangitis). After initial resuscitation, what do the Tokyo Guidelines 2018 advise?","options":["Antibiotics alone for two weeks","Biliary drainage as soon as possible after the patient is stabilized","Elective surgery next month","Observation"],"answer":1,"explain":"For severe acute cholangitis, drainage should be performed as soon as the patient's general condition has improved with resuscitation. Moderate disease needs early endoscopic or percutaneous transhepatic drainage; mild disease may settle on antibiotics.","refs":["miura-2018-tg18-cholangitis"]}
 ],
 cards:[
  {"id":"fc-196","front":"Hypervascular mass in a cirrhotic liver","back":"May represent hepatocellular carcinoma","refs":["core-radiology-2e"]},
  {"id":"fc-197","front":"Percutaneous liver biopsy site","back":"Most peripheral left or right lobe under US, avoiding vessels, ducts, gallbladder","refs":["core-radiology-2e"]},
  {"id":"fc-198","front":"Two most common indications for PTC","back":"Relief of biliary obstruction; biliary diversion for ductal injury","refs":["core-radiology-2e"]},
  {"id":"fc-199","front":"Right PTC approach","back":"Right midaxillary two-puncture approach, needle over the rib","refs":["core-radiology-2e"]},
  {"id":"fc-200","front":"Left PTC approach","back":"Left subxiphoid; US often allows a single puncture","refs":["core-radiology-2e"]},
  {"id":"fc-201","front":"Wire sequence in right PTC","back":"0.018 inch wire, 5 or 6 Fr sheath, hydrophilic wire to bowel, stiff (Amplatz) wire, drain","refs":["core-radiology-2e"]},
  {"id":"fc-202","front":"Median patency of metallic biliary stents","back":"6–8 months","refs":["core-radiology-2e"]},
  {"id":"fc-203","front":"Biliary stent that allows regular exchange","back":"Plastic stents (placed endoscopically)","refs":["core-radiology-2e"]},
  {"id":"fc-204","front":"Complications of percutaneous biliary drainage","back":"Sepsis, hemorrhage, bile leak, hemobilia, abscess","refs":["core-radiology-2e"]},
  {"id":"fc-205","front":"Less common cause of bile duct injury","back":"Orthotopic liver transplant","refs":["core-radiology-2e"]},
  {"id":"fc-206","front":"Sclerosing cholangitis: sex and association","back":"More common in men; associated with ulcerative colitis","refs":["core-radiology-2e"]},
  {"id":"fc-207","front":"Differential of multifocal biliary strictures","back":"PSC, IgG4-related and secondary sclerosing cholangitis, multifocal cholangiocarcinoma, chronic bacterial/pyogenic cholangitis, AIDS cholangitis","refs":["core-radiology-2e"]},
  {"id":"fc-208","front":"Unilateral biliary obstruction: what needs drainage?","back":"Usually only the affected biliary system","refs":["core-radiology-2e"]},
  {"id":"fc-209","front":"Cholecystostomy indication","back":"Acute calculous or acalculous cholecystitis in non-surgical candidates","refs":["okamoto-2018-tg18-cholecystitis","core-radiology-2e"]},
  {"id":"fc-210","front":"Culture-negative rate in acute cholecystitis","back":"40%","refs":["core-radiology-2e"]},
  {"id":"fc-211","front":"Transperitoneal cholecystostomy drawbacks","back":"Higher peritoneal bile leak risk; fundus puncture (most mobile part); incomplete tract formation","refs":["core-radiology-2e"]},
  {"id":"fc-212","front":"Cholecystostomy tube removal criteria","back":"Clinically improved; patent cystic and common bile duct; about 6 weeks","refs":["core-radiology-2e"]},
  {"id":"fc-biliary-01","front":"Transjugular liver biopsy: when and how safe","back":"For coagulopathy/ascites; diagnosis in about 96%, major complications 0.56%, mortality 0.09% in adults (systematic review of 7649 procedures)","refs":["kalambokis-2007-tjlb"]},
  {"id":"fc-biliary-02","front":"Portal tracts needed on a liver core","back":"About 6 for a diagnosis, about 11 to stage and grade reliably","refs":["kalambokis-2007-tjlb"]},
  {"id":"fc-biliary-03","front":"CHOCOLATE trial result","back":"High-risk acute cholecystitis: lap cholecystectomy 12% vs percutaneous drainage 65% major complications; no mortality difference","refs":["loozen-2018-chocolate"]},
  {"id":"fc-biliary-04","front":"Tokyo 2018: cholangitis drainage timing","back":"Mild: antibiotics; moderate: early endoscopic or percutaneous drainage; severe: drain once resuscitated","refs":["miura-2018-tg18-cholangitis"]}
 ],
 numbers:[
  {"label":"Transjugular liver biopsy: major complications","value":"0.56% (adult mortality 0.09%)","refs":["kalambokis-2007-tjlb"]},
  {"label":"Portal tracts for reliable staging and grading","value":"about 11 (6 for diagnosis)","refs":["kalambokis-2007-tjlb"]},
  {"label":"Major complications, lap cholecystectomy vs drainage (CHOCOLATE)","value":"12% vs 65%","refs":["loozen-2018-chocolate"]},
  {"label":"Cholecystostomy tube: minimum time before removal","value":"about 6 weeks","refs":["core-radiology-2e"]}
 ]
});
