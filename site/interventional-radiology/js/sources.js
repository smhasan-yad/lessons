/* Reference registry for the IR atlas. Lessons, questions, cards and 3D items cite these by id in `refs`.
   Each module file may add its own entries in `sources:{}`; they merge into this registry.
   Entry: {type:"guideline"|"paper"|"trial"|"review"|"book"|"web", short:"label on chips", cite:"full citation",
           year, doi?, pmid?, url?}
   Books are further reading. Items whose facts were not yet checked against a primary source cite the
   textbook they were first written from, so the origin stays honest. */
window.IR_SOURCES = Object.assign(window.IR_SOURCES || {}, {
  "core-radiology-2e": {type:"book", short:"Core Radiology 2e", year:2021,
    cite:"Mandell JC. Core Radiology: A Visual Approach to Diagnostic Imaging. 2nd ed. Cambridge University Press; 2021."},
  "patel-2019-bleeding": {type:"guideline", short:"SIR 2019 bleeding risk", year:2019, doi:"10.1016/j.jvir.2019.04.017", pmid:"31229333",
    cite:"Patel IJ, Rahim S, Davidson JC, et al. Society of Interventional Radiology consensus guidelines for the periprocedural management of thrombotic and bleeding risk in patients undergoing percutaneous image-guided interventions. Part II: Recommendations. J Vasc Interv Radiol. 2019;30(8):1168-1184.e1."},
  "norgren-2007-tasc2": {type:"guideline", short:"TASC II 2007", year:2007, doi:"10.1016/j.jvs.2006.12.037", pmid:"17223489",
    cite:"Norgren L, Hiatt WR, Dormandy JA, et al. Inter-Society Consensus for the Management of Peripheral Arterial Disease (TASC II). J Vasc Surg. 2007;45 Suppl S:S5-67."},
  "barbeau-2004-oximetry": {type:"paper", short:"Barbeau 2004", year:2004, doi:"10.1016/j.ahj.2003.10.038", pmid:"14999199",
    cite:"Barbeau GR, Arsenault F, Dugas L, Simard S, Larivière MM. Evaluation of the ulnopalmar arterial arches with pulse oximetry and plethysmography: comparison with the Allen's test in 1010 patients. Am Heart J. 2004;147(3):489-93."},
  "chaikof-2018-aaa": {type:"guideline", short:"SVS AAA 2018", year:2018, doi:"10.1016/j.jvs.2017.10.044", pmid:"29268916",
    cite:"Chaikof EL, Dalman RL, Eskandari MK, et al. The Society for Vascular Surgery practice guidelines on the care of patients with an abdominal aortic aneurysm. J Vasc Surg. 2018;67(1):2-77.e2."},
  "walker-2012-gibleed": {type:"review", short:"Walker 2012", year:2012, doi:"10.3748/wjg.v18.i11.1191", pmid:"22468082",
    cite:"Walker TG, Salazar GM, Waltman AC. Angiographic evaluation and management of acute gastrointestinal hemorrhage. World J Gastroenterol. 2012;18(11):1191-1201."},
  "sutton-7e": {type:"book", short:"Sutton 7e", year:2003,
    cite:"Sutton D, ed. Textbook of Radiology and Imaging. 7th ed. Churchill Livingstone; 2003."}
});
