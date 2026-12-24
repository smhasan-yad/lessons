/* Module 2: The IR kit. Lesson text, questions, flashcards and numbers for this module.
   refs: ids from js/sources.js (or this module's own sources). reviewed: "YYYY-MM" when last checked. */
IRModule({
 key:"kit", num:2, track:"foundations", title:"The IR kit", sub:"Needles, wires, catheters, balloons, stents, embolics", color:"#a78bfa",
 reviewed:"2026-11",
 intro:`<p>A trauma patient with a splenic laceration is on the table and the attending asks you to call out the kit: needle, wire, sheath, catheter and embolic. Each choice follows from the vessel size, the target and whether the occlusion should be permanent.</p>
 <p>This module lets you size equipment, match wire and catheter to the job, and choose an embolic agent for a given clinical problem.</p>`,
 sources:{
  "zilver-flex-ifu": {type:"web", short:"Zilver Flex 35 instructions", year:2025, cite:"Cook Medical. Zilver Flex 35 vascular self-expanding stent: instructions for use. US FDA P050017/S024.", url:"https://www.accessdata.fda.gov/cdrh_docs/pdf5/P050017S024D.pdf"},
  "gore-vbx-ifu": {type:"web", short:"Viabahn VBX instructions", year:2017, cite:"W. L. Gore. GORE VIABAHN VBX balloon expandable endoprosthesis: instructions for use. US FDA P160021.", url:"https://www.accessdata.fda.gov/cdrh_docs/pdf16/P160021C.pdf"},
  "vaidya-2008-embolic":{type:"review", short:"Embolic agents review", year:2008, doi:"10.1055/s-0028-1085930", pmid:"21326511",
   cite:"Vaidya S, Tozer KR, Chen J. An overview of embolic agents. Semin Intervent Radiol. 2008;25(3):204-215."}
 },
 topics:[
 {id:"sizing", title:"Needles, wires and sizing", refs:["core-radiology-2e"], html:`
  <div class="widget" data-w="sizer"></div>
  <ul><li><b>Needles: gauge.</b> Bigger number = smaller needle. <b>21–22 G</b>: first access, fine-needle aspiration, small abscesses, small vessels. <b>18 G</b>: large abscesses, large easy vessels, core biopsy.</li>
  <li><b>Wires: diameter in inches.</b> Standard <b>0.035″</b>; microwire <b>0.018″</b>. An 0.018″ wire passes a <b>22 G</b> needle (or bigger); an 0.035″ wire needs an <b>18 G</b> needle (or bigger).</li>
  <li><b>Catheters: outer size in French.</b> 1 Fr = 0.33 mm, so 6 Fr = 2 mm outer diameter (lumen slightly smaller).</li>
  <li><b>Sheaths: inner size in French.</b> A 6 Fr sheath accepts a 6 Fr catheter but is 7–8 Fr on the outside.</li></ul>`},
 {id:"wires", title:"Wire types", refs:["core-radiology-2e"], html:`
  <div class="widget" data-w="wires"></div>
  <table class="t"><tr><th>Type</th><th>Examples</th><th>Use</th></tr>
  <tr><td>Standard floppy / J-tip</td><td><b>Bentson</b> (long floppy tip; standard or stiff shaft), <b>Rosen</b> (stiff shaft, short floppy tip, tight 1.5 mm J)</td><td>Safe blind insertion (then follow on fluoro)</td></tr>
  <tr><td>Hydrophilic</td><td><b>Glidewire</b> (Terumo), <b>Roadrunner</b> (Cook)</td><td>Crossing a stenosis; first cannulation of an indwelling device (check-and-change)</td></tr>
  <tr><td>Stiff</td><td><b>Amplatz</b> (Boston Sci), <b>Lunderquist</b> (Cook)</td><td>Rigidity: advancing anything that dilates soft tissue (sheath, biliary drain, nephrostomy)</td></tr></table>`},
 {id:"catheters", title:"Catheters and sheaths", refs:["core-radiology-2e"], html:`
  <div class="widget" data-w="catheters"></div>
  <ul><li><b>High-flow (flush)</b>: multiple sideholes; coiled (pigtail, OmniFlush), curved or straight. For large vessels (aorta, IVC) and to go up-and-over into the contralateral iliac.</li>
  <li><b>Selective / superselective</b>: single end hole; tip shape suits the task.
   <ul><li><b>C2, SOS</b>: reverse-curve, basic visceral selection</li>
   <li><b>Mickelson</b>: difficult origins (bronchial, intercostal, lumbar); it has to regain its shape in a wide artery first</li>
   <li><b>Simmons</b>: excellent stability for hard selections; must be reformed</li>
   <li><b>Berenstein, Kumpe, MPA</b>: angled tips</li></ul></li>
  <li><b>Sheaths</b> stabilise access during the procedure; a <b>peel-away sheath</b> holds access while a catheter is placed.</li></ul>`},
 {id:"pta", title:"Balloon angioplasty (PTA)", refs:["core-radiology-2e"], html:`
  <div class="widget" data-w="balloon"></div>
  <ul><li>PTA is <b>first-line</b> for a stenosis: a balloon makes a controlled stretch injury that enlarges the lumen. In atherosclerosis the intima ruptures and plaque extends into the media.</li>
  <li><b>Non-compliant</b> balloons (most): fixed diameter regardless of pressure, burst above rated pressure. A stenosis shows as a <b>"waist"</b>. <b>Cutting balloons</b> are non-compliant with microblades for tight strictures.</li>
  <li><b>Compliant</b> balloons inflate by volume and conform to the vessel: occlusion, or moulding a stent-graft to the wall.</li>
  <li>Match the balloon to the normal vessel next to the lesion; a quoted rule of thumb allows <b>10–20% larger</b>, but avoid oversizing small or diseased vessels and check the device label. Size = diameter (mm) × length (cm): "10 × 6" is 10 mm by 6 cm.</li>
  <li>Risks: distal emboli, rupture, dissection. Usually give <b>heparin</b>.</li></ul>`},
 {id:"stents", title:"Stents", refs:["core-radiology-2e"], html:`
  <div class="widget" data-w="stent"></div>
  <table class="t"><tr><th></th><th>Balloon-expandable</th><th>Self-expanding</th></tr>
  <tr><td>Radial force</td><td>Higher</td><td>Lower</td></tr>
  <tr><td>If crushed</td><td>Stays deformed</td><td>Springs back</td></tr>
  <tr><td>Best for</td><td>Sites with no external compression, where high radial force is wanted</td><td>Tortuous route; sites of external compression (joints, adductor canal)</td></tr></table>
  <ul><li><b>Bare metal</b>: scaffold; blood flows through the struts. <b>Covered (stent-graft)</b>: impervious new conduit for aneurysm, pseudoaneurysm, rupture, dissection and <b>TIPS</b>.</li>
  <li><b>Drug-eluting</b> stents release antiproliferative drug against in-stent stenosis.</li>
  <li>Length: cover the <b>whole lesion with a margin</b> at both ends. Diameter: a <b>self-expanding</b> stent is chosen <b>1–2 mm wider</b> than the normal lumen, so that it keeps pressing on the wall; a <b>balloon-expandable</b> stent is <b>matched</b> to the normal lumen, because oversizing it can tear the vessel. For self-expanding stents about 10% oversize in arteries and 20% in veins is commonly quoted; follow the device label.</li></ul>`},
 {id:"embolics", title:"Principles of embolisation", refs:["vaidya-2008-embolic","core-radiology-2e"], html:`
  <div class="widget" data-w="embolic"></div>
  <table class="t"><tr><th>Agent</th><th>Permanence</th><th>Key points</th></tr>
  <tr><td><b>Coils</b></td><td>Permanent</td><td>Thrombosis through stasis. Precise, quick, no distal embolisation. Size the coil <b>20–30% larger</b> than the vessel to prevent migration. Downside: no re-access distally. For a lesion, coil <b>distal first, then proximal</b> (closes the back door against retrograde collaterals).</td></tr>
  <tr><td><b>Plugs</b></td><td>Permanent</td><td>Cylinder baskets for larger, high-flow vessels: splenic trauma, PARTO for gastric varices.</td></tr>
  <tr><td><b>Particles</b></td><td>Permanent</td><td>Microns; trisacryl gelatin microspheres or PVA; lodge in small vessels. Tumours, organs. Particle size sets how deep they go, so watch for nontarget ischaemia (the colon is unforgiving).</td></tr>
  <tr><td><b>Liquid (glue)</b></td><td>Permanent</td><td>Cyanoacrylate (NBCA) polymerises on contact with blood and works instantly, but can reflux or trap the catheter. Ethylene vinyl alcohol (Onyx) sets as its DMSO solvent diffuses away.</td></tr>
  <tr><td><b>Sclerosants</b></td><td>Permanent</td><td>Sodium tetradecyl sulfate, polidocanol, ethanol: endothelial damage, vessel shrinks over weeks. Lymphovascular malformations, varices, varicose veins.</td></tr>
  <tr><td><b>Gelatin sponge</b> (Gelfoam)</td><td>Temporary, recanalises over weeks (often quoted as 2–6)</td><td>Common temporary agent; useful in emergent trauma bleeding and haemoptysis. Post-procedure CT shows gas locules that mimic abscess.</td></tr>
  <tr><td><b>Autologous clot</b></td><td>Temporary</td><td>Recanalisation can occur within hours to days, so it is rarely used now.</td></tr></table>
  <h4>Complications</h4>
  <ul><li><b>Post-embolisation syndrome</b>: within the first day; pain, cramping, fever, nausea/vomiting from inflammatory mediators released by infarcted tissue. Treat with NSAIDs, opioids if needed, IV fluids.</li>
  <li><b>Nontarget embolisation</b>: ovaries in fibroid embolisation; brain (stroke) and spinal arteries (paralysis) in bronchial artery embolisation.</li></ul>`}
 ],
 mcq:[
  {"id":"mcq-015","t":"sizing","stem":"You need a standard 0.035 inch wire for a first arterial puncture. What is the smallest needle that will accept it?","options":["22 gauge","21 gauge","18 gauge","25 gauge"],"answer":2,"explain":"A 0.035 inch wire needs an 18 gauge (or larger) needle. A 0.018 inch wire passes a 21–22 gauge needle. A bigger gauge number means a smaller needle.","refs":["core-radiology-2e"]},
  {"id":"mcq-016","t":"sizing","stem":"You puncture a peripheral bile duct with a 22 gauge needle. Which wire can be advanced through it?","options":["0.035 inch standard wire","Amplatz super stiff wire","Bentson 0.035 inch wire","0.018 inch microwire"],"answer":3,"explain":"A 0.018 inch microwire fits through a 22 gauge needle. 0.035 inch wires need an 18 gauge needle or larger, so you would exchange over a microwire system first.","refs":["core-radiology-2e"]},
  {"id":"mcq-018","t":"wires","stem":"You are placing a nephrostomy tube, which must dilate the soft-tissue tract. Over which type of wire is it best advanced?","options":["Amplatz-type stiff wire","Glidewire","Roadrunner","Bentson"],"answer":0,"explain":"Anything that dilates soft tissue (sheath, biliary drain, nephrostomy tube) needs a stiff wire such as Amplatz or Lunderquist for support. Glidewire and Roadrunner are hydrophilic wires for crossing stenoses and cannulating devices.","refs":["core-radiology-2e"]},
  {"id":"mcq-019","t":"wires","stem":"At a routine check and change of an indwelling biliary drain you must first re-cannulate the old tube. Which wire is best for this?","options":["Stiff wire (Lunderquist)","Rosen wire","Microwire 0.014 inch","Hydrophilic wire (Glidewire)"],"answer":3,"explain":"Hydrophilic wires slide through narrow or tortuous tracts, so they are used to cross a stenosis or to cannulate an indwelling device. A stiff wire is exchanged in afterwards for support.","refs":["core-radiology-2e"]},
  {"id":"mcq-020","t":"sizing","stem":"A 6 Fr catheter is passed over a wire. What is its approximate outer diameter?","options":["0.33 mm","1 mm","2 mm","6 mm"],"answer":2,"explain":"1 Fr = 0.33 mm, so a 6 Fr catheter is about 2 mm across. French size refers to the outside of a catheter.","refs":["core-radiology-2e"]},
  {"id":"mcq-021","t":"sizing","stem":"A 6 Fr sheath is placed in the femoral artery for a pelvic embolisation. What is its approximate outer diameter?","options":["5 Fr","6 Fr","10 Fr","7 or 8 Fr"],"answer":3,"explain":"Sheaths are sized by inner diameter, so a 6 Fr sheath takes a 6 Fr catheter but measures about 7–8 Fr outside. Catheters are sized by outer diameter.","refs":["core-radiology-2e"]},
  {"id":"mcq-022","t":"catheters","stem":"You must select a bronchial artery for embolisation in a patient with haemoptysis. Which catheter tip is a common choice for small side branches such as this one, and has to regain its shape in a wide artery first?","options":["C2","Berenstein","Mickelson","Pigtail"],"answer":2,"explain":"A Mickelson-type catheter is used for difficult selections such as bronchial, intercostal and lumbar arteries. C2 and SOS suit basic visceral selection, and a pigtail is a flush catheter with sideholes.","refs":["core-radiology-2e"]},
  {"id":"mcq-024","t":"stents","stem":"A tortuous superficial femoral artery stenosis crossing the adductor canal needs a stent. Which stent type is favoured?","options":["Balloon-expandable bare metal stent","Self-expanding stent","Balloon-expandable covered stent","Drug-eluting balloon-expandable stent"],"answer":1,"explain":"Balloon-expandable stents have high radial force but stay deformed if crushed, so they are poor choices where external compression or flexion occurs (joints, adductor canal). Self-expanding stents spring back.","refs":["core-radiology-2e"]},
  {"id":"mcq-026","t":"pta","stem":"Which balloon type is inflated by volume and conforms to the vessel, and so is used to mould a stent-graft against the wall or to occlude a vessel temporarily?","options":["Compliant balloon","Non-compliant balloon","Cutting balloon","High-pressure balloon"],"answer":0,"explain":"Compliant balloons expand with volume to fit the vessel. Non-compliant and cutting balloons keep a fixed diameter and are used to dilate stenoses.","refs":["core-radiology-2e"]},
  {"id":"mcq-027","t":"embolics","stem":"You plan to coil a bleeding pseudoaneurysm of a branch artery. What is the general coiling sequence, and why?","options":["Proximal only, to preserve distal access","Proximal first, then distal, to stop inflow quickly","Directly into the sac only","Distal first, then proximal, to prevent bleeding from retrograde collaterals"],"answer":3,"explain":"The usual teaching is to coil distal to the lesion first, then proximal, so retrograde collateral flow cannot keep feeding the bleeding point (closing the back door).","refs":["core-radiology-2e"]},
  {"id":"mcq-028","t":"embolics","stem":"Two days after gelatin sponge embolisation of a splenic laceration, CT shows numerous gas locules in the spleen. The patient is afebrile and improving. What is the most likely explanation?","options":["Splenic abscess requiring drainage","Expected finding after gelatin sponge embolisation","Gas-forming infection from nontarget embolisation","Bowel perforation"],"answer":1,"explain":"Gas locules in an organ treated with gelatin sponge are an expected finding and can mimic abscess. The clinical picture (afebrile, improving) tells you which it is.","refs":["core-radiology-2e"]},
  {"id":"mcq-029","t":"embolics","stem":"For a patient with trauma bleeding you want an embolic that occludes the artery but allows recanalisation in a few weeks. Which agent fits?","options":["Absorbable gelatin sponge","Coils","N-butyl cyanoacrylate","Polyvinyl alcohol particles"],"answer":0,"explain":"Gelatin sponge gives temporary occlusion and recanalises over weeks, an advantage in trauma or haemoptysis. Coils, glue and PVA particles are permanent.","refs":["vaidya-2008-embolic","core-radiology-2e"]},
  {"id":"mcq-030","t":"embolics","stem":"The day after uterine fibroid embolisation, a patient has pelvic cramping, low-grade fever and nausea; examination and labs show no sign of infection. Which management fits post-embolisation syndrome?","options":["IV antibiotics and drain placement","Emergent hysterectomy","Repeat angiography","NSAIDs, opioids when needed, and IV fluids"],"answer":3,"explain":"Post-embolisation syndrome (pain, cramping, fever, nausea and vomiting within the first day) comes from inflammatory mediators released by infarcted tissue and is treated symptomatically with NSAIDs, opioids when needed and IV fluids.","refs":["core-radiology-2e"]},
  {"id":"mcq-031","t":"embolics","stem":"You need to occlude a large, high-flow splenic artery branch in trauma, and coils would be slow and need many units. Which device is a cylinder-shaped mesh used for larger, high-flow vessels?","options":["Vascular plug","Microcoil","Particles","Gelatin sponge"],"answer":0,"explain":"Vascular plugs (nitinol mesh cylinders) act like coils but occlude larger, higher-flow vessels with a single device, for example in splenic trauma or plug-assisted gastric variceal embolisation (PARTO).","refs":["vaidya-2008-embolic","core-radiology-2e"]},
  {"id":"mcq-kit-01","t":"embolics","stem":"An operator is considering a liquid embolic that works instantly, is permanent, and polymerises on contact with blood. Which drawback must he plan for?","options":["It recanalises within days","The catheter can become entrapped and polymerisation can reflux or spread distally","It cannot be used in arteries","It dissolves in contrast"],"answer":1,"explain":"N-butyl-2 cyanoacrylate polymerises on exposure to blood and occludes at once, but needs expertise: the catheter can be glued in, and polymerisation can reflux proximally or spread distally.","refs":["vaidya-2008-embolic"]},
  {"id":"mcq-kit-02","t":"embolics","stem":"Which embolic agent is the least durable, with recanalisation possible within hours to days because of the body's own clot lysis?","options":["Autologous blood clot","Gelatin sponge","Polyvinyl alcohol particles","Detachable coils"],"answer":0,"explain":"Autologous clot was the first embolic used; natural lysis limits its durability to hours or days. Gelatin sponge lasts weeks, and particles and coils are permanent.","refs":["vaidya-2008-embolic"]},
  {"id":"mcq-kit-03","t":"embolics","stem":"You are choosing a coil for a 6 mm artery. Which sizing avoids distal migration?","options":["A coil about 20–30% larger than the measured vessel","A coil 50% smaller than the vessel","A coil exactly 1 mm smaller than the vessel","Any coil, because it will self-centre"],"answer":0,"explain":"Coils are generally sized 20–30% larger than the vessel measured on the pre-deployment angiogram. An undersized coil risks distal embolisation; an oversized one may not form its shape.","refs":["vaidya-2008-embolic"]}
 ],
 cards:[
  {"id":"fc-026","front":"Needle gauge: bigger number means?","back":"Smaller needle","refs":["core-radiology-2e"]},
  {"id":"fc-027","front":"Uses of small needles (22 and 21 gauge)","back":"Initial access, fine needle aspiration, small abscesses, small vessels","refs":["core-radiology-2e"]},
  {"id":"fc-028","front":"Uses of larger needles (18 gauge)","back":"Large abscesses, larger accessible vessels, core needle biopsies","refs":["core-radiology-2e"]},
  {"id":"fc-029","front":"Standard wire and microwire diameters","back":"Standard 0.035 inch; microwire 0.018 inch","refs":["core-radiology-2e"]},
  {"id":"fc-030","front":"Smallest needle for a 0.018 inch wire / a 0.035 inch wire","back":"22 gauge / 18 gauge","refs":["core-radiology-2e"]},
  {"id":"fc-031","front":"Bentson wire","back":"Long floppy tip, standard or stiff shaft; safe for blind insertion","refs":["core-radiology-2e"]},
  {"id":"fc-032","front":"Rosen wire","back":"Stiff shaft, short flexible tip, tight 1.5 mm J-curve","refs":["core-radiology-2e"]},
  {"id":"fc-033","front":"Examples of hydrophilic wires","back":"Roadrunner (Cook) and Glidewire (Terumo)","refs":["core-radiology-2e"]},
  {"id":"fc-034","front":"Examples of stiff wires","back":"Amplatz (Boston Scientific) and Lunderquist (Cook Medical)","refs":["core-radiology-2e"]},
  {"id":"fc-035","front":"1 French equals","back":"0.33 mm (catheters sized by outer size; 6 Fr = 2 mm)","refs":["core-radiology-2e"]},
  {"id":"fc-036","front":"High-flow (flush) catheter features and uses","back":"Multiple sideholes (pigtail/OmniFlush); aorta, vena cava, contralateral iliac selection","refs":["core-radiology-2e"]},
  {"id":"fc-037","front":"C2 and SOS catheters","back":"Reverse curved-tip catheters, best for basic visceral selection","refs":["core-radiology-2e"]},
  {"id":"fc-038","front":"Simmons catheter","back":"Excellent stability for difficult selections; must be reformed","refs":["core-radiology-2e"]},
  {"id":"fc-039","front":"Angled-tip catheters","back":"Berenstein, Kumpe and MPA","refs":["core-radiology-2e"]},
  {"id":"fc-040","front":"Sheaths are sized by","back":"Inner French size (a 6 Fr sheath is 7 or 8 Fr externally)","refs":["core-radiology-2e"]},
  {"id":"fc-041","front":"First-line technique for treating a stenosis","back":"Percutaneous transluminal angioplasty (PTA)","refs":["core-radiology-2e"]},
  {"id":"fc-042","front":"Mechanism of angioplasty in atherosclerotic plaque","back":"Disruption of the intima and extension of plaque into the media","refs":["core-radiology-2e"]},
  {"id":"fc-043","front":"Cutting balloon","back":"Non-compliant balloon with microsurgical blades for tight strictures","refs":["core-radiology-2e"]},
  {"id":"fc-044","front":"Meaning of a '10 x 6' balloon","back":"10 mm diameter, 6 cm length","refs":["core-radiology-2e"]},
  {"id":"fc-045","front":"Risks of angioplasty","back":"Distal emboli, vessel rupture, dissection (use anticoagulation, typically heparin)","refs":["core-radiology-2e"]},
  {"id":"fc-046","front":"Balloon-expandable stent: strength and weakness","back":"Higher radial force but stays deformed if crushed","refs":["core-radiology-2e"]},
  {"id":"fc-047","front":"Uses of covered stents (stent grafts)","back":"Aneurysms, pseudoaneurysms, ruptures, dissections, TIPS","refs":["core-radiology-2e"]},
  {"id":"fc-048","front":"Stent sizing rule of thumb","back":"Cover the whole lesion with a margin. Self-expanding: 1–2 mm wider than the normal lumen. Balloon-expandable: matched to the normal lumen (check the device label)","refs":["zilver-flex-ifu","gore-vbx-ifu"]},
  {"id":"fc-049","front":"Permanent vs temporary embolic agents","back":"Permanent: coils, plugs, particles, glue, sclerosant. Temporary: gelatin sponge (weeks), autologous clot (hours to days)","refs":["vaidya-2008-embolic","core-radiology-2e"]},
  {"id":"fc-050","front":"Main disadvantage of coils","back":"Sacrifice of distal access; vessel cannot be re-accessed","refs":["core-radiology-2e"]},
  {"id":"fc-051","front":"Particle materials","back":"Trisacryl gelatin microspheres or polyvinyl alcohol (PVA)","refs":["vaidya-2008-embolic"]},
  {"id":"fc-052","front":"Examples of liquid embolic (glue)","back":"Cyanoacrylate (NBCA, polymerises in blood) and ethylene vinyl alcohol (Onyx, DMSO solvent diffuses away)","refs":["vaidya-2008-embolic"]},
  {"id":"fc-053","front":"Examples of sclerosants","back":"Sodium tetradecyl sulfate, polidocanol, ethanol","refs":["core-radiology-2e"]},
  {"id":"fc-054","front":"Gelatin sponge duration","back":"Temporary: recanalises over weeks (often quoted 2–6 weeks)","refs":["vaidya-2008-embolic","core-radiology-2e"]},
  {"id":"fc-055","front":"Post-embolisation syndrome: timing and symptoms","back":"Usually within the first day; pain, cramping, fever, nausea/vomiting","refs":["core-radiology-2e"]},
  {"id":"fc-056","front":"Nontarget embolisation risk in bronchial artery embolisation","back":"Brain (stroke) and spinal arteries (paralysis)","refs":["core-radiology-2e"]},
  {"id":"fc-kit-01","front":"Coil sizing to prevent migration","back":"20–30% larger than the vessel measured on angiography","refs":["vaidya-2008-embolic"]},
  {"id":"fc-kit-02","front":"Disadvantages of NBCA glue","back":"Needs expertise; catheter can be entrapped; polymerisation can reflux proximally or spread distally","refs":["vaidya-2008-embolic"]}
 ],
 oncall:{
  title:"A splenic laceration on the table",
  patient:"<p>A young driver arrives after a crash with a splenic laceration and active bleeding on CT. The attending is gowned and asks you to call out the kit for splenic artery embolisation, one item at a time.</p>",
  vitals:[["BP","92/58"],["HR","118"]],
  steps:[
   {q:"You plan a standard 0.035-inch wire for the first access. Which needle do you open?",
    options:[
     {t:"18 G", ok:true, fb:"A 0.035-inch wire needs an 18 G needle or bigger. Remember that a bigger gauge number means a smaller needle."},
     {t:"22 G", ok:false, fb:"A 22 G needle passes an 0.018-inch microwire, not a standard 0.035-inch wire."},
     {t:"21 G", ok:false, fb:"21 to 22 G needles suit a first access in small vessels, with a microwire, not a 0.035-inch wire."}],
    read:["sizing"], refs:["core-radiology-2e"]},
   {q:"You need to select the splenic artery from the aorta. Which catheter shape is a basic visceral selector?",
    options:[
     {t:"C2 or SOS reverse-curve catheter", ok:true, fb:"C2 and SOS are the reverse-curve catheters for basic visceral selection, with a single end hole."},
     {t:"Pigtail flush catheter", ok:false, fb:"A flush catheter has multiple sideholes and is for large vessels such as the aorta, not for selecting a branch."},
     {t:"Mickelson catheter", ok:false, fb:"Mickelson suits difficult origins such as lumbar, intercostal or bronchial arteries, and has to regain its shape in a wide artery first."}],
    read:["catheters"], refs:["core-radiology-2e"]},
   {q:"The bleeding is from a large, high-flow splenic artery branch and you want a permanent occlusion. Which agent fits best?",
    options:[
     {t:"A vascular plug", ok:true, fb:"Plugs are cylinder baskets for larger, high-flow vessels, and splenic trauma is a listed use."},
     {t:"Autologous clot", ok:false, fb:"Clot is temporary, can recanalise within hours to days and is rarely used now."},
     {t:"Particles", ok:false, fb:"Particles lodge in small vessels, and their size sets how deep they go. That risks nontarget ischaemia, which is the wrong trade here."},
     {t:"A sclerosant", ok:false, fb:"Sclerosants are for lymphovascular malformations, varices and varicose veins, with the vessel shrinking over weeks."}],
    read:["embolics"], refs:["vaidya-2008-embolic","core-radiology-2e"]},
   {q:"A second small feeder needs coils. How do you size and place them?",
    options:[
     {t:"Coils 20 to 30% larger than the vessel, distal first and then proximal", ok:true, fb:"Oversizing prevents migration, and coiling distal first closes the back door against retrograde collaterals."},
     {t:"Coils smaller than the vessel, proximal first", ok:false, fb:"An undersized coil can migrate, and a proximal-first order leaves the back door open to retrograde filling."},
     {t:"Coils the same size as the vessel, in any order", ok:false, fb:"Size should be 20 to 30% larger, and the order matters: distal first."}],
    read:["embolics"], refs:["core-radiology-2e"]}
  ],
  debrief:[
   "Wire diameter sets the needle: 0.035-inch needs 18 G or bigger, 0.018-inch passes a 22 G.",
   "A flush catheter is for big vessels; a single-end-hole reverse curve such as C2 or SOS selects a visceral branch.",
   "Match the embolic to the vessel and the permanence you want: plugs for large high-flow vessels, particles for small ones with a nontarget risk.",
   "Size coils 20 to 30% over the vessel and go distal first, then proximal.",
   "Expect post-embolisation syndrome in the first day: pain, fever and nausea."]
 },
 numbers:[
  {"label":"Needle for 0.035 inch wire / 0.018 inch wire","value":"18 G / 22 G","refs":["core-radiology-2e"]},
  {"label":"1 French","value":"0.33 mm outer diameter","refs":["core-radiology-2e"]},
  {"label":"Balloon oversizing quoted for angioplasty","value":"Up to about 10–20% over the vessel (use device label; avoid in small diseased vessels)","refs":["core-radiology-2e"]},
  {"label":"Coil sizing","value":"20–30% larger than the vessel","refs":["vaidya-2008-embolic"]}
 ]
});
