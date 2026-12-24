// What belongs to this lesson alone: its order, the chapter on the scanner, the sets of questions. Texts of the labs: labs/. Sources: sources.js.
// Format of the texts as in the labs: ## heading, - list, [[words|key=value;key=value]] sets the model or the lab, [[words|@lab:key=value]] goes to a lab, {{term}} explains a word.
window.MRI_LESSON = {
  groups: [
    { id: 'machine', t: 'The machine', w: 'Seven models to take apart, and the field around them.', items: ['scanner', 'magnet'] },
    { id: 'signal', t: 'The signal', w: 'Where it comes from, and why tissues differ.', items: ['spins', 'contrast'] },
    { id: 'picture', t: 'The picture', w: 'From a listening coil to rows of pixels.', items: ['place', 'sequence', 'kspace', 'steady', 'protocol'] },
    { id: 'faults', t: 'What goes wrong', w: 'Make each artefact yourself, then remove it.', items: ['mrartifacts', 'moving'] },
    { id: 'beyond', t: 'Beyond anatomy', w: 'Movement, fibres, function, perfusion and chemistry.', items: ['flow', 'diffusion', 'fmri', 'special', 'mrperf', 'mrs'] },
  ],
  /** One line for the card of each chapter. */
  line: {
    scanner: 'Covers off, layer by layer, down to one thread of wire. Every part answers a click.', magnet: 'The stray field, the gradients, a quench, and a steel cylinder that flies.',
    spins: 'Tip the magnetisation, let it relax, call it back as an echo.', contrast: 'Two waiting times decide which tissue is bright.',
    place: 'Slice, phase, frequency: how a hum becomes a place.', sequence: 'The score of pulses and gradients, and what each note does.', kspace: 'Paint out the middle or the edge of the raw data and see what is lost.', steady: 'Stimulated echoes, the gradient echo families and the dark bands.', protocol: 'Sharper, quicker or less noisy: pay for one with the others.',
    mrartifacts: 'Ghosts, wrap, Gibbs, metal, spikes. The cure is in the console.', moving: 'Breathing, heartbeat, bowel: triggers, navigators and radial scans.',
    flow: 'Why blood is black, why it is bright, and how fast it runs.', diffusion: 'Water that wanders: ADC, tensor and tracts from your own seed.', fmri: 'A task, a slow answer of the blood, and a lot of statistics.', special: 'Double inversion, magnetisation transfer, driven equilibrium.', mrperf: 'Perfusion without contrast, leaky vessels, scars in the heart.', mrs: 'The chemistry of one box of tissue.',
  },
  /** The scanner chapter: models of ../assets/bench on the stage, one after the other. */
  scanner: {
    t: 'Inside the scanner', w: 'A vacuum flask with a magnet in it that never sleeps. Take it apart from the plastic shell down to a thread thinner than a hair.',
    models: ['mr', 'mrwind', 'mrwire', 'mrcold', 'mrgrad', 'mrcoil', 'mrroom'], names: { mr: 'The scanner', mrwind: 'Windings', mrwire: 'One wire', mrcold: 'Cold head', mrgrad: 'Gradients', mrcoil: 'Head coil', mrroom: 'The rooms' },
    text: {
      mr: `## From outside in
Drag the slider under the model from closed to laid out, or go layer by layer:
1. [[The plastic shell|open=0.3]] holds nothing. Behind it stands a steel drum of about five tonnes.
2. [[The body coil|part=birdcage]], a cage of copper rods, sends the radio pulses. [[A thin copper screen|part=rfshield]] keeps them from reaching further out.
3. [[The gradient coil|part=gradient]] makes the field a little stronger at one end. It says where a signal comes from, and it is what you hear.
4. [[The flask|part=mli]]: a vacuum, a blanket of foil and [[a cold aluminium shell|part=shield]] keep the heat of the room out.
5. [[The main coils|part=main]] sit in [[liquid helium|part=helium]] at 4.2 K, which is −269 °C. Their current was put in once and has been running ever since.
6. [[The shielding coils|part=active]] carry the same current the other way round and pull the stray field back in.

! Two kinds of coil that beginners mix up: the magnet is always on and silent. The gradients are switched all the time and make the noise.

## Follow something through it
[[The main field|open=0;flow=field;cut=quarter]], [[a radio pulse|open=0;flow=rf;cut=quarter]], [[the signal on its way out|open=0;flow=signal]], [[the cooling water|open=0;flow=water]], [[the helium in a quench|open=0;flow=quench]].

## Then use it
What the field does to steel, what one gradient changes and how much energy waits in the magnet is in the next chapter: [[The field|@magnet]].`,
      mrwind: `## The magnet without its flask
Eight coils on an aluminium skeleton, joined into [[one circuit|open=0;flow=current]] of 54 km of wire. Every turn carries the same 499 amperes.

The coils were not placed by eye. In a short magnet the field sags towards the ends, so [[the end coils|part=end]] are large and lift it again. [[The outer pair|part=outer]] runs backwards and shrinks the stray field.

## How the current got in
A power supply feeds [[the contacts|part=leads]] for about an hour while [[a short piece of the wire is kept warm|part=pswitch]], so that it has resistance and the current has to take the way through the coils. Then the piece is cooled. The loop closes, and the supply goes home. [[Watch it|open=0;flow=ramp]].

## How it ends
One warm spot is enough: it warms its neighbours, and [[the quench spreads|open=0;flow=quench]]. [[Heaters|part=heaters]] help it to spread on purpose, because five megajoules in one place would melt the wire.`,
      mrwire: `## A wire that is mostly safety
The current runs only in [[54 threads of niobium–titanium|part=threads]], together about one fifteenth of the metal. [[There it has no resistance|open=0;flow=super]]: no heat, no voltage.

All the [[copper around them|part=channel]] waits for a fault. If a thread warms up, it conducts badly at once, and [[the current moves over into the copper|open=0;flow=copper]]. If the spot cools down again, nothing has happened. If it does not, the magnet quenches.

[[Peel the layers back|open=1]]: threads, copper, solder, channel, insulation, resin. Each has one job.

## Why it stops at some field
Superconductors lose their gift above a certain temperature, current or field. At 4.2 K this alloy manages roughly 10 tesla. Magnets of 3 T run it with a margin, and research magnets above 10 T need a colder bath or another alloy.`,
      mrcold: `## From +20 °C to −269 °C in thirty centimetres
Heat finds its way in [[as radiation and along every neck and strap|open=0;cut=half;flow=heat]]. The aluminium shell catches most of it half way. The rest boils a little helium.

[[The cold head|open=0;cut=half;flow=gas;run=1]] is a refrigerator with two stages. Helium gas at high pressure enters, expands and gets colder about once a second: the chirping you hear in the empty room. At its lower end [[the gas turns back into liquid|open=0;cut=half;flow=boil;run=1]] and drips down. Nothing is lost, which is why such a magnet is called zero boil-off.

If the cold head fails, the helium starts to leave. New sealed magnets hold a few litres instead of 1,500, so they have less to lose but also warm up sooner.

## The other openings
[[Current leads|part=leadsp]], [[the level probe|part=probe]], and [[the disc that breaks|part=burst]] when the pressure rises in a quench.`,
      mrgrad: `## Three windings in one tube of resin
[[X|part=gx;open=1]] and [[Y|part=gy;open=1]] look like fingerprints: four spirals each, turned by 90°. [[Z|part=gz;open=1]] is simpler: rings with the current in one direction at the head end and in the other at the foot end.

Follow the current: [[X|open=0;flow=x]], [[Y|open=0;flow=y]], [[Z|open=0;flow=z]]. For an axial slice Z is on while the radio pulse is sent. X and Y then code the place within the slice.

## Noise, heat and a second set
Hundreds of amperes in a strong field push the copper with tonnes of force, hundreds of times a second. The tube works like a loudspeaker. [[Water|open=0;flow=water]] carries the heat away.

[[A second set of coils|part=sx]] outside the first keeps the changing field away from the cold magnet. Without it currents would run in the cold metal: they warm the helium and bend the gradient.

! What limits a gradient is mostly the patient: a field that changes too fast makes nerves fire.`,
      mrcoil: `## Many small ears
[[Twenty loops|part=loopst;open=1]], each about the size of a palm, each with [[its own amplifier|part=preamp]]. A small loop hears less of the body and therefore less noise, but it also hears less deep. That is why the cortex is brighter than the middle of the brain before the computer corrects it.

Neighbours would disturb each other. [[If they overlap by the right amount|part=loopsb;open=1]], what one sends through the other cancels.

## Deaf at the right moment
The transmit pulse is far stronger than the signal. [[Diodes on each loop|open=0;flow=detune;part=tune]] break its resonance while the pulse is sent.

## Why more loops mean shorter scans
Each loop sees the head from its own side. The computer can use these views to fill in lines of {{k-space}} that were never measured: [[parallel imaging|@kspace:under=reg]].`,
      mrroom: `## A box of copper
The signal of a patient is weaker than any radio station. So the scanner stands in [[a closed copper cage|part=cage]], and everything that enters goes through [[a filter|part=filter]]. [[A door that does not close|part=door]] is the first thing to check when bright lines cross every picture.

## Three rooms
One that radio waves cannot enter, one full of cabinets that make [[current|open=0;flow=grad]], [[cold|open=0;flow=helium]] and [[pictures|open=0;flow=data]], and one for the people.

[[The line on the floor|part=zone]] marks where the stray field has fallen to 0.5 mT. Next door runs a [[compressor|part=compressor]] day and night for the cold head, and [[a pipe through the roof|part=quenchp]] waits for the helium of a quench.

! This lesson explains the physics and the hardware. It does not teach the safety rules of an MR unit. These come from the trained staff of your department and from guidance such as that of the [[MHRA|^https://assets.publishing.service.gov.uk/media/6abcc48b386b60b8c599ea05/MHRA_MRI_Guidance_v5-0-04.pdf]] or the [[ACR|^https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Radiology-Safety/MR-Safety]].`,
    },
  },
  /** Sets of questions: name, chapters. The first edition of this lesson kept its best results under other names; they stay. */
  sets: [['mixed', 'All chapters', null], ['machine', 'The machine', ['magnet']], ['signal', 'The signal', ['spins', 'contrast']], ['picture', 'The picture', ['place', 'sequence', 'kspace', 'steady', 'protocol']], ['faults', 'What goes wrong', ['mrartifacts', 'moving']], ['beyond', 'Beyond anatomy', ['flow', 'diffusion', 'fmri', 'special', 'mrperf', 'mrs']]],
};
