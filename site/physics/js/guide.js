// What the steps of each lab need beyond its own texts. Fields: guide() in ../../assets/labs/shell.js. Written by hand.
window.PHY_GUIDE = {
  radiograph: { first: ['exam', 'kVp', 'aec', 'grid', 'field'], tasks: [
    { keys: ['aec', 'mAs', 'kVp'], watch: ['di', 'mas'], start: 'exam=chestpa;aec=false', hint: 'Set the mAs by hand. A deviation index below zero means too little dose at the detector: raise the mAs.', show: 'exam=chestpa;aec=false;kVp=120;mAs=3.2', why: 'Is the exposure right?' },
    { keys: ['exam', 'sid', 'gap'], watch: ['mag'], hint: 'The heart grows when it is further from the detector, or when the tube comes closer.', show: 'gap=40;sid=120', why: 'Magnification and geometric blur' },
    { keys: ['field', 'kVp', 'grid', 'target'], watch: ['dap', 'di'], start: 'exam=abdomen', why: 'Typical adult doses' },
    { keys: ['find', 'two', 'marks'], start: 'exam=chestpa;find=nodule', why: 'Two energies, two pictures' },
    { keys: ['det', 'aec', 'mAs'], watch: ['ei', 'di'], start: 'exam=chestpa', why: 'Set up an exposure in five decisions' },
  ] },
};
