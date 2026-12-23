/* Transmission types, loaded after insights.js. content.js and insights.js describe the CVT car; every other type here lists
   only what changes. useText(id) rebuilds PARTS, LESSONS, SCN, MORE, TREES, USED, MYTHS and SYMPT for that type.
   BOX[id]:
     n, hdr      name in the menu, and in the page header ("petrol saloon with …")
     fluid       sentence at the end of the five-minute check
     fd, ratios  gearing for the simulator (illustrative). They come from the tooth counts, which the 3D gears share
     teeth, fdT  [engine side, wheel side] per gear, and for the final drive
     cut         one clutch, so the drive stops during a change; twin = two clutches; conv = torque converter
     guard       a gearbox computer refuses unsuitable gears; gate = lever positions [parked, driving]; off, mark = cluster text
     sh, sleeve  seconds per change [normal, hard]; [sleeve, side] that selects each gear
     packs, carrier, z, tr  automatic only: packs on per gear, carrier speed per gear, planetary and transfer teeth
     swap        CVT-only part ids -> the part ids that replace them, wherever a lesson, checklist or guide lists them
     back        the reverse, used when switching away while such a part is open
     add         extra parts, in full (same fields as PARTS, plus i = insights)
     parts       replaced fields of shared parts
     lessons     replaced fields of lessons
     scn, more   replaced simulator captions and "Go deeper" sections
     edit        small wording changes: [where, from, to]. A phrase that isn't found is reported in the console. */
const BOX={
cvt:{n:'CVT automatic',hdr:'a CVT',fluid:'CVT fluid is checked and changed by the service centre.'},
manual:{n:'5-speed manual',hdr:'a 5-speed manual gearbox',
fluid:'Gearbox oil is checked and changed at a workshop. If the clutch is hydraulic, its fluid needs a look too: on many cars it shares the brake fluid bottle.',
teeth:[null,[11,35],[16,30],[20,26],[23,23],[26,20]],fdT:[10,41],cut:true,sh:[0.85,0.6],sleeve:[null,[0,-1],[0,1],[1,-1],[1,1],[2,-1]],fd:4.1,ratios:[0,35/11,30/16,26/20,1,20/26],
gearTxt:[null,'A small gear turning a big one: the strongest pull, for moving off.','Still a big step down in speed: brisk pull for town and hills.','A gentle step down: the all-round gear for town roads.','Equal gears: the output turns as fast as the engine.','A big gear turning a small one: the output turns faster than the engine, for quiet, economical cruising.'],
swap:{torqueConverter:['clutch'],cvtPulleys:['gearShafts','synchros']},
back:{clutch:['torqueConverter'],gearShafts:['cvtPulleys'],synchros:['cvtPulleys']},

add:[
{id:'clutch',name:'Clutch',sys:'drivetrain',internal:true,tag:'A disc squeezed between two spinning faces: it connects the engine to the gearbox, or lets go.',
b:[`The engine has to keep turning even when the car is standing still, and gears can only be changed cleanly when no power is flowing through them. The clutch handles both. Pedal up, the engine and gearbox are joined. Pedal down, they're separate.`,`The clever part is what happens in between. By letting the pedal up gradually, you let the clutch slip for a second or two, so a stationary car can be joined smoothly to a spinning engine. That moment of slipping is the whole skill of pulling away.`],
h:[`Bolted to the crankshaft is a heavy steel flywheel. Next to it sits the clutch disc (yellow in X-ray), which slides on the gearbox's input shaft and is faced with friction material on both sides. A pressure plate (orange), pushed by a strong spring, squeezes the disc against the flywheel. Squeezed together, all three turn as one.`,`Pressing the pedal sends hydraulic pressure, or pulls a cable, to a fork that pushes the release bearing against the fingers of the spring. The spring works like a seesaw: push the fingers in at the centre and its outer edge pulls the pressure plate back. The disc is free, and the engine can spin without turning the gearbox.`],
d:[`The spring is a slotted cone of spring steel called a diaphragm spring. It has a useful quirk: past a certain point it gets easier to hold, not harder, so your left foot isn't fighting its full force in traffic. It also keeps its clamping force fairly steady as the disc wears thinner.`,`Look at the centre of the disc and you'll see small coil springs (blue). An engine delivers its torque as a series of punches, one per power stroke. These damper springs soak up that twitching before it reaches the gears, which would otherwise rattle. Many cars go further and split the flywheel itself in two with springs between, called a dual-mass flywheel.`],
c:`In the Drive simulator, watch the "Clutch" readout and the X-ray view as the car pulls away or changes gear: the pressure plate moves back, the yellow disc lets go, then they grip again. The movement is exaggerated here. On a real car it's only a millimetre or two.`,
k:`A clutch is a wearing part, and driving style decides how long it lasts. Keep your foot off the pedal except when changing gear, don't hold the car on a hill by slipping it, and pull away in 1st. If revs rise without the car speeding up in a high gear, it's slipping and due for replacement.`,
g:{w:'Inside the bell housing, squeezed between the engine and the gearbox. Turn on X-ray to see it.',m:'A cast or steel flywheel, a steel disc with friction linings, and a pressure plate with a diaphragm spring in a pressed-steel cover.',f:'Worn friction linings, a noisy release bearing, oil contamination, or a leaking hydraulic cylinder.',s:'Revs that rise without extra speed, a burning smell, judder when pulling away, a pedal that bites very high or sinks to the floor, or gears that crunch.'},
i:{y:`Why friction and not a solid lock? Because at the moment of pulling away one side is spinning and the other isn't. A solid lock would stall the engine or break something. Friction lets the two speeds meet gradually, and pays for it with a little heat and a little wear each time.`,
n:`Suppose the spring clamps with about 4,500 newtons, the friction coefficient is 0.3 and the average radius of the lining is 9 cm. With two rubbing faces the disc can hold 2 × 0.3 × 4,500 × 0.09, about 243 Nm. That's comfortably more than this engine's 145 Nm, and the margin is there for wear. The clamp force and sizes are typical values, not this car's.`,
m:`"Holding the pedal down at the lights is kind to the car." It wears the release bearing, which is only meant to work for a moment at a time. Neutral with the pedal up is better for a long wait.`,
c:`With a simple test drive: in a high gear at modest speed, press the accelerator firmly. If the revs jump but the car doesn't, the clutch is slipping. A clutch that won't fully release shows up instead as a crunch when selecting reverse.`},
q:{q:'What does pressing the clutch pedal do?',o:['It separates the engine from the gearbox','It slows the engine down','It moves the gears into place'],e:'The pedal pulls the pressure plate away from the disc. The engine keeps spinning, but nothing reaches the gearbox until you let the pedal up.'}},
{id:'gearShafts',name:'Gears & shafts',sys:'drivetrain',internal:true,tag:'Two shafts and five pairs of gears, always turning together. Only one pair carries the power.',
b:[`Inside the gearbox are two parallel shafts. The input shaft is turned by the clutch; the output shaft turns the wheels through the final drive. Between them sit five pairs of gears, one pair for each forward gear, each with a different size combination.`,`A small gear turning a big one slows the spin and multiplies the force: that's 1st. A big one turning a small one does the opposite: that's 5th. Choosing a gear simply means choosing which pair does the work.`],
h:[`Here's the surprise: the gears never slide in and out of mesh. All five pairs are meshed and turning all the time, which is why it's called a constant-mesh gearbox. In each pair, one gear is fixed to its shaft and the other spins freely on its shaft, doing nothing.`,`Selecting a gear locks that free gear to its shaft. Now that one pair carries all the power, while the other four keep spinning idly. In X-ray the working pair lights up, orange on the engine side and green on the wheel side.`],
d:[`The teeth are cut at an angle, which makes them helical gears. Each tooth rolls into contact gradually along its length, and more than one tooth shares the load at any moment, so they run quietly. The price is a sideways push along the shaft, which the bearings have to take.`,`Reverse needs an extra gear. Two meshing gears turn in opposite directions, so putting a third one, the idler, between them flips the output. On many gearboxes reverse uses simple straight-cut teeth and a sliding idler (the purple gears here), which is why reversing has that distinctive whine, and why it crunches if the car is still rolling.`],
c:`Open the Drive simulator and press "Accelerate to 100", then watch the lit pair move along the shafts as the gears change. Or take over with the 1 to 5 buttons. The order of the gears along the shafts is simplified in this model.`,
k:`Gears run for the life of the car if they have clean oil of the right grade at the right level. Many gearboxes have a change interval, so check the owner's manual. A leak at a driveshaft seal can slowly empty the box without any warning light.`,
g:{w:'Inside the gearbox case, on two shafts side by side. Turn on X-ray to see them.',m:'Hardened alloy-steel gears on steel shafts, carried by ball and roller bearings and splashed with gear oil.',f:'Worn bearings, or chipped teeth after low oil or rough changes.',s:'A whine or rumble that changes with the gear you choose, or metal flakes in the oil.'},
i:{y:`Why keep every gear spinning when only one is used? Because sliding two gears into mesh at different speeds grinds their teeth, which is what very old gearboxes did. Keeping them meshed moves the difficult job to a small, strong coupling that can be made to match speeds first.`,
n:`In this simulator 1st has 11 teeth driving 35, so 35 ÷ 11 = 3.18: the engine turns just over three times for each turn of the output shaft. 5th has 26 driving 20, or 0.77. The tooth counts are illustrative.`,
m:`"Changing gear slides the gears together." The lever only moves a sleeve that locks a gear to its shaft. The teeth you'd imagine crashing together have been meshed all along.`,
c:`By listening in each gear in turn. A noise in just one gear points to that pair. A noise in every gear, or one in neutral that stops when the clutch goes down, points to a bearing instead.`},
q:{q:'In a modern manual gearbox, which pairs of gears are in mesh?',o:['All of them, all the time','Only the pair you selected','None until the clutch is released'],e:'Every forward pair is always meshed and turning. Choosing a gear locks one free-spinning gear to its shaft, so that pair starts carrying the power.'}},
{id:'synchros',name:'Synchros & selector forks',sys:'drivetrain',internal:true,tag:'They match speeds, then lock one gear to its shaft, so changes are quick and silent.',
b:[`When you move the gear lever, it's these yellow sleeves that move. Each one sits between two gears, fixed to turn with its shaft. Slide it one way and it locks one gear; slide it the other way and it locks its neighbour; leave it in the middle and neither is engaged.`,`Before it can lock, the gear and the shaft have to be turning at the same speed. The synchroniser does that job in a fraction of a second, using a small ring that works like a miniature clutch.`],
h:[`A selector fork (light grey) hugs a groove in each sleeve. The lever slides the fork, and the fork slides the sleeve. As it moves, the sleeve first pushes a bronze ring against a cone on the side of the gear. Friction between ring and cone drags the gear to the same speed as the shaft.`,`Once the speeds match, the sleeve's inner teeth slip through the ring and over small teeth on the side of the gear, called dog teeth. The gear is now locked to the shaft. There's no friction involved in carrying the power: the lock is solid metal.`],
d:[`The ring has a clever safety trick. While speeds differ, friction twists it slightly so that its teeth stand in the way of the sleeve. Only when the speeds match does that twisting force vanish and let the sleeve through. That's why a healthy gearbox seems to "refuse" for an instant, then accept the gear.`,`Synchros do more work the bigger the speed difference they have to remove, which is why the lower gears often use double or triple cones. Forcing the lever makes the ring work harder and wear faster. A light, steady push is quicker in the end.`],
c:`There are three sleeves in this model: one for 1st and 2nd, one for 3rd and 4th, and one for 5th. Press the gear buttons in the Drive simulator and watch which one moves. An interlock on real gearboxes stops two forks moving at once.`,
k:`Press the clutch fully, and pause for a moment in neutral if a change feels stiff, especially when the oil is cold. If one particular gear crunches even with the clutch fully down, its synchro ring is probably worn. Using the wrong gear oil can cause the same thing.`,
g:{w:'On the gearbox shafts, between the gears they lock. Turn on X-ray to see them.',m:'Steel hubs and sleeves, bronze or lined synchro rings, and forks of steel, iron or aluminium on sliding rails.',f:'Worn synchro rings, rounded dog teeth or a bent fork, mostly from rushed or half-clutched changes.',s:'A crunch going into one gear, a lever that\'s hard to move, or a gear that jumps out when you lift off.'},
i:{y:`The synchro lets the gears stay on the job while something small and replaceable does the rubbing. The bronze ring is softer than the steel cone on purpose. It's the part designed to wear, so the gear itself doesn't.`,
n:`Change from 2nd to 3rd at 40 km/h in this simulator and the input shaft has to drop from about 2,700 to 1,900 rpm. That's 800 rpm taken out of a spinning shaft and disc in roughly a quarter of a second, by a ring you could hold between finger and thumb.`,
m:`"You need to double-declutch for a smooth change." That was true before synchros were common. Today the ring does it for you. Matching the revs on a down-change is still kinder to the clutch, though it isn't required.`,
c:`By comparing gears. If only one crunches, suspect its synchro. If they all do, suspect the clutch isn't releasing fully, which is often a cheaper repair. Checking the oil comes before either.`},
q:{q:'What does a synchro do before a gear engages?',o:['Brings the gear and shaft to the same speed','Disconnects the engine','Changes the size of the gear'],e:'A small friction ring drags the free gear to the shaft\'s speed. Only then can the sleeve slide across and lock them together without crunching.'}},
{id:'gearLever',name:'Gear lever & cables',sys:'drivetrain',carOnly:true,tag:'Your hand\'s connection to the gearbox: two cables carry every movement.',
b:[`The gear lever is how you choose a gear. Moving it left or right picks a pair of gears, and moving it forward or back picks one of that pair. The familiar H pattern on the knob is a map of what's happening inside the box.`,`There's no motor or computer involved. Your hand moves the lever, the lever moves two cables, and the cables move the selector forks. That direct link is why a manual gearbox gives you so much feel.`],
h:[`The lever pivots near its base. One cable carries the forward-and-back movement, the other the side-to-side movement. Both run forward under the dashboard, through the firewall and over to two small arms on top of the gearbox.`,`Inside the gearbox, side-to-side movement turns a finger to line up with one of the selector rails. Forward-and-back movement then pushes that rail, its fork and the synchro sleeve. Springs centre the lever between 3rd and 4th, which is where it goes when you let go in neutral.`],
d:[`Because the engine rocks on its rubber mounts, a stiff rod between lever and gearbox would shake the lever and pass on vibration. Cables bend, so they let the engine move while the lever stays still. Some cars do use rods, with joints and dampers to do the same job.`,`Small spring-loaded balls drop into notches on the selector rails. Those are the clicks you feel as each gear engages, and they stop the box drifting out of gear. A separate block, often a collar to lift or a stiff spring, keeps you from selecting reverse by accident.`],
c:`Turn on "Whole car" and open the Drive simulator, then change gear: the lever, the cables' arms and the clutch pedal all follow. The layout shown is the common one, with reverse at the back on the right. Some cars put it elsewhere, so look at the knob.`,
k:`Don't rest your hand on the lever as you drive. It presses the fork lightly against the spinning sleeve and wears both. If the lever becomes sloppy, or a gear is suddenly hard to find, a worn cable end or bush is a common and fairly simple cause.`,
g:{w:'Between the front seats, with two cables running forward to the top of the gearbox.',m:'A steel lever on a pivot in a plastic housing, with two sheathed steel cables.',f:'Worn plastic bushes, a stretched or seized cable, or a cable end that has popped off.',s:'A loose, vague lever, gears that are hard to find, or a lever that moves without selecting anything.'},
i:{y:`Why an H and not a straight line? Each forward-back slot belongs to one sleeve, which can only lock one of its two gears. The shape of the gate makes it impossible to ask for two gears at once, and lets you skip gears: from 5th straight to 3rd, for example.`,
n:`If your hand moves the knob 12 cm and the sleeve moves 1 cm, the lever system multiplies your push about 12 times. A light 30-newton push, the weight of a 3 kg bag, becomes some 360 newtons at the sleeve. Those distances are round, typical figures.`,
m:`"If the lever won't go in, push harder." A gear that resists is usually waiting for speeds to match. If 1st won't go in when you're stopped, let the clutch up for a moment in neutral and try again, so the teeth come to rest in a different position.`,
c:`With a helper moving the lever while the mechanic watches the arms on the gearbox. If the arms move fully and the gear still won't engage, the fault is inside. If they don't, it's the cables or bushes, and the gearbox can stay where it is.`},
q:{q:'What does moving the lever from side to side do?',o:['Chooses which pair of gears you can select','Presses the clutch','Matches the engine speed'],e:'Side to side picks a selector rail (1st and 2nd, 3rd and 4th, or 5th). Forward or back then moves that rail\'s sleeve to one gear or the other.'}}
],

parts:{
transmission:{name:'Manual gearbox',tag:'Five gears you choose yourself, to match engine speed to wheel speed.',
b:[`An engine only makes useful power within a range of speeds, roughly 1,000 to 6,500 rpm, but the wheels must turn at anything from zero to highway speed. The gearbox bridges that gap. A manual gives you five fixed steps, plus reverse, and leaves the choice to you.`,`Low gears trade speed for pulling force, to get the car moving or climb a hill. High gears do the opposite, so the engine can turn slowly while the car goes fast. Between them you press the clutch, move the lever and let the clutch up again.`],
h:[`Power enters from the clutch on the input shaft and leaves on the output shaft, through one of five pairs of gears. All the pairs are always in mesh, but in each pair one gear spins loosely on its shaft. Selecting a gear locks that loose one in place, so its pair starts carrying the power.`,`The lever moves two cables, which slide a fork inside the box. The fork pushes a sleeve sideways, a synchro ring matches the speeds, and the sleeve locks the gear to the shaft. The output shaft's small pinion then turns the final drive, which sits in the same case.`],
d:[`Fixed steps mean the engine can't always sit at its ideal speed. Each change up drops the revs by a set amount, and you climb back until the next one. Designers choose the steps so that the engine lands where it still pulls well: big jumps between the low gears, smaller ones higher up.`,`What a manual gives back is efficiency and simplicity. Once the clutch is up, everything is solid metal: there's no oil coupling to slip and no pump to feed. Good gear teeth lose only a per cent or two each time they mesh. That's also why a manual can be push-started and an automatic generally can't.`],
c:`Turn on X-ray to see the clutch, gears, synchro sleeves and final drive inside the case. The simulator's five ratios are illustrative round figures, chosen to behave like a typical small petrol car, not a particular model's data.`,
k:`Use the grade of gearbox oil in the owner's manual and have it changed if an interval is given. Press the clutch fully for every change, and stop completely before selecting reverse. Crunching, whining or a gear that jumps out all deserve a visit to the workshop.`,
g:{w:'Bolted to one end of the engine, sitting low in the engine bay and driving both front wheels.',m:'An aluminium case holding two steel shafts, five pairs of gears plus reverse, the synchros, the final drive and the differential, all splashed with gear oil.',f:'Worn synchros or bearings, leaking driveshaft seals, or low or wrong oil. A worn clutch is often mistaken for a gearbox fault.',s:'Crunching into gear, a whine that changes with the gear, a gear that jumps out, or oil spots under the car.'},
i:{y:`Why five gears and not three or ten? Each extra gear lets the engine stay closer to its best speed, but adds length, weight and cost, and gives you more changes to make. For a small petrol car driven by hand, five or six is where the trade-off settles.`,
n:`In this simulator the ratios run from 3.18 down to 0.77, so 1st is about four times shorter than 5th. At 3,000 rpm that means roughly 26 km/h in 1st and 109 km/h in 5th.`,
m:`"Changing down to slow the car saves the brakes." Engine braking is useful on long hills, but brake pads are much cheaper than a clutch. In everyday driving, slow with the brakes and change down when you need the lower gear.`,
c:`By finding out what changes the noise. With the car stopped in neutral, a rumble that disappears when the clutch is pressed points to the input bearing. One that appears only when the pedal is pressed points to the clutch's release bearing.`},
q:{q:'What happens inside when you select a gear?',o:['A sleeve locks one gear to its shaft','Two gears slide into mesh','A belt moves to another pulley'],e:'The gears are always in mesh. The sleeve locks a free-spinning gear to its shaft, and that pair starts carrying the power.'}},
finalDrive:{
c:`In a front-wheel-drive car like this one, the final drive and differential live in the same case as the gearbox. Together they're called a transaxle.`,
i:{y:`One large reduction at the very end lets everything before it spin fast with little torque, so the clutch, shafts and gears can be smaller and lighter. Only the last gears and the driveshafts have to be built for the full twist.`,
n:`With this simulator's illustrative ratios, 145 Nm × 3.18 × 4.1 comes to about 1,890 Nm at the front wheels in 1st gear, before losses. On a tyre of 30 cm radius that's a push of some 6,300 newtons, more than half a tonne of thrust. In 5th the same sum gives about a quarter of that.`}},
pedals:{tag:'Your feet\'s connection to the car: clutch, brake and accelerator.',
b:[`With a manual gearbox there are three pedals. From left to right: clutch, brake, accelerator. Your left foot works only the clutch; your right foot moves between the other two.`,`They're the main way you tell the car to go and to stop. Their feel matters too: a clutch that bites at the same point every time, a firm brake pedal and a smooth accelerator make smooth driving easy.`],
c:`In the Drive simulator the clutch pedal goes down for each gear change and the accelerator lifts at the same moment, just as a driver's feet would. In the brake-system lesson, the brake pedal moves as you brake.`,
k:`Keep the footwell clear: a loose mat or bottle can jam under a pedal. Don't rest your left foot on the clutch as you drive, because even light pressure wears the release bearing and can let the clutch slip.`,
g:{w:'In the driver\'s footwell: clutch on the left, brake in the middle, accelerator on the right.',m:'Steel or plastic pedal arms on pivots, with an electronic sensor on the accelerator, a switch on the brake and a hydraulic cylinder or cable on the clutch.',f:'A faulty brake-light switch, a worn pedal pivot, a leaking clutch cylinder, or an accelerator sensor fault.',s:'Brake lights not working, a clutch pedal that sinks or feels spongy, a sticky accelerator, or a squeaky pedal.'},
q:{q:'Why does a manual car need a clutch pedal?',o:['To disconnect the engine when stopping or changing gear','To help the brakes','To start the engine'],e:'The engine must keep turning while the car is stopped, and gears engage cleanly only when no power is flowing. The clutch gives you that break in the drive.'}}
},

scn:{
gentle:[{v:0,thr:0.35,auto:{to:60}},'<b>Gentle start.</b> The clutch slips for a moment, then grips. Each gear pulls to a little over 2,200 rpm before the change up, and the car is in 4th before 60. Changing up early keeps the engine slow and saves fuel.'],
hard:[{v:0,thr:1,auto:{to:100}},'<b>Floor it.</b> Each gear runs to about 6,300 rpm, near the engine\'s power peak, before the change. The revs climb, drop and climb again. For a moment during each change nothing drives the wheels, and the car stops accelerating.'],
cruise:[{v:80,thr:0.25},'<b>Cruising at 80 km/h.</b> In 5th, the output shaft turns faster than the engine, which runs at about 2,200 rpm. The clutch is fully engaged, so the drive is solid metal from crankshaft to wheels.'],
coast:[{v:80,thr:0,auto:{to:15,rate:3}},'<b>Lift off in gear.</b> The ECU cuts fuel while the wheels keep turning the engine (engine braking). As the car slows, the driver changes down before the engine turns too slowly.'],
stop:[{v:0,thr:0},'<b>Stopped in 1st, clutch pedal down.</b> The engine idles and the orange flywheel and clutch cover spin, but the yellow disc and everything after it stay still. Let the pedal up without any accelerator and the engine would stall.']},

lessons:{
t1:{scene:{xray:1,run:1,speed:22,cam:'joint',focus:['crankshaft','clutch','transmission','gearShafts','synchros','engineBlock']},parts:['clutch','crankshaft','gearShafts','pedals'],
body:`<p class="tag">The crankshaft has to hand its spin to the gearbox, but the engine must keep running even when the wheels are stopped.</p>
<div class="steps">
${step(1,'Crankshaft & flywheel','The back end of the crankshaft carries a heavy steel disc, the flywheel. It smooths the engine\'s pulses and has the starter\'s ring gear around its edge.','#ff8a3d')}
${step(2,'Clutch','A pressure plate squeezes a friction disc against the flywheel. Press the pedal and the squeeze is released.','#ffc94a')}
${step(3,'Input shaft','The disc turns the gearbox\'s input shaft, which carries the engine-side gears.','#ff8a3d')}
</div>
<p>An automatic makes this connection for you. In a manual it's your left foot's job, which is why you can stall the engine by letting the pedal up too quickly, and why you can feel exactly how the car takes up the drive.</p>
<div class="try"><b>Look closely:</b> X-ray is on, the engine is running and the clutch pedal is down. The orange flywheel, cover and pressure plate spin with the engine while the yellow disc and everything after it stay still. Press <b>Drive</b> in the toolbar, then "Accelerate to 100", to see the plate close up and the disc join in.</div>`},
l14:{t:'The manual gearbox: five gears, your choice',extra:'gears',parts:['transmission','gearShafts','synchros','gearLever'],
scene:{xray:1,cam:'gears',focus:['transmission','clutch','gearShafts','synchros','finalDrive'],drive:{v:0,thr:0.6,auto:{to:100}}},
body:`<p class="tag">Why does a car need a transmission at all?</p>
<p>The engine likes to spin between about 1,000 and 6,500 rpm. The wheels need anything from zero to over 1,000 rpm on the highway. And pulling away needs lots of turning force. The gearbox solves all three by trading speed for force, the way low gears on a bicycle do. A manual does it in five fixed steps.</p>
<div class="steps">
${step(1,'Clutch down','The engine lets go of the gearbox, so no force is holding the gears together.','#ffc94a')}
${step(2,'Sleeve out','The lever pulls the old gear\'s sleeve back to the middle. For an instant the box is in neutral.','#f2c01c')}
${step(3,'Speeds match','A synchro ring brings the new gear and its shaft to the same speed.','#b87333')}
${step(4,'Sleeve in, clutch up','The sleeve locks the new gear, the clutch grips, and that pair carries the power.','#6fd46a')}
</div>
<div class="try"><b>In the 3D view:</b> X-ray is on and the car is accelerating to 100 km/h. Watch the lit pair of gears change and the yellow sleeves slide. All five pairs turn all the time, but only one carries the power. Then use the 1 to 5 buttons in the drive panel to change gear yourself, or press <b>Auto</b> to hand it back.</div>
<h4>Compare the five gears</h4>`},
t3:{t:'Engine and gearbox working together',
body:`<p class="tag">The engine makes the power; your choice of gear decides at what engine speed. Here's how they cooperate, from the simple idea down to a single gear change.</p>
<h4>Try a scenario</h4>
<div class="ctl" id="scBtns">${[['gentle','Gentle start'],['hard','Floor it'],['cruise','Cruise at 80'],['coast','Lift off'],['stop','Stopped, clutch down']].map(([k,t])=>`<button class="btn${k==='gentle'?' pri':''}" data-act="sc" data-sc="${k}">${t}</button>`).join('')}</div>
<p class="note" id="scTxt">@gentle</p>
<h4>Go deeper</h4>`,
levels:[
{t:'1 · Simple picture',h:`<p>Think of the engine as a cyclist. It has a narrow range of pedalling speeds where it's strong and efficient, and it can't go from standstill to 100 km/h in one gear. The gearbox is a bike with five gears and you do the shifting.</p>
<p>In a low gear the engine spins fast for little road speed, and pulls hard. As the car speeds up the engine runs out of revs, so you change up: the engine drops back to a comfortable speed and starts climbing again.</p>
<p>So the engine decides <b>how much</b> power is available; the gear you choose decides <b>at what engine speed</b> you get it.</p>`},
{t:'2 · Mechanics',h:`<div class="steps">
${step(1,'Crankshaft & flywheel','Engine speed, from about 750 rpm at idle to 6,600 rpm at peak power.','#ff8a3d')}
${step(2,'Clutch','Slips for a moment as you pull away, then grips for a direct link.','#ffc94a')}
${step(3,'Input shaft','Turns at engine speed and carries the engine-side gears.','#ff8a3d')}
${step(4,'The selected pair','Sets the ratio: from 3.18:1 in 1st to 0.77:1 in 5th in this simulator.','#f2c01c')}
${step(5,'Output shaft','Turns slower than the engine in 1st to 3rd, at the same speed in 4th and faster in 5th.','#6fd46a')}
${step(6,'Final drive','A fixed gear reduction: pinion to ring gear.','#6fd46a')}
${step(7,'Differential & driveshafts','Splits the drive between the two front wheels and lets them turn at different speeds in corners.','#6fd46a')}
${step(8,'Wheels','Turn the force into motion on the road.','#ff7aa8')}
</div>
<p>Every reduction trades speed for force. In 1st, the gear and the final drive multiply the engine's 145 Nm about 13 times at the wheels in this simulator (3.18 × 4.1, before losses). In 5th it's only about three times, but the engine turns slowly for economy.</p>`},
{t:'3 · Inside one gear change',h:`<p>A change from 2nd to 3rd takes a practised driver well under a second. In that time:</p>
<div class="steps">
${step('a','Throttle off, clutch down','Your feet move together. Lifting off stops the engine racing once it has nothing to push.','#4da3ff')}
${step('b','Out of 2nd','With no force on the teeth, the 1st and 2nd sleeve slides back to the middle easily.','#f2c01c')}
${step('c','Synchro','3rd needs the input shaft to turn more slowly at the same road speed. The bronze ring slows it.','#b87333')}
${step('d','Into 3rd','The 3rd and 4th sleeve slides over the dog teeth. The gear is locked before the clutch comes up.','#f2c01c')}
${step('e','Clutch up, throttle on','The engine is still falling to its new speed. If the two match, you feel nothing. If not, the clutch slips briefly and the car nudges.','#6fd46a')}
</div>
<p>Changing down is the reverse: the engine has to speed <b>up</b>. Pressing the accelerator briefly while the clutch is down, called rev-matching, makes it smooth.</p>
<p class="note">The drive simulator uses simplified rules and illustrative numbers to show these behaviours. Its changes are slower than a real driver's so you can follow them.</p>`}]},
o3:{t:'Driving a manual well',parts:['transmission','clutch','synchros','pedals'],
body:`<p class="tag">Most clutch and gearbox trouble comes from habits, not faults. Compare the scenarios, then read the habits that keep it healthy.</p>
<div class="ctl" id="scBtns">${[['gentle','Gentle start'],['hard','Floor it'],['coast','Lift off']].map(([k,t])=>`<button class="btn${k==='gentle'?' pri':''}" data-act="sc" data-sc="${k}">${t}</button>`).join('')}</div>
<p class="note" id="scTxt">Press a button to compare. Watch the engine rpm, gear and clutch in the drive panel, or change gear yourself.</p>
<div class="steps">
${step(1,'Find the bite, then be decisive','Let the clutch up to where the car starts to pull, add a little throttle, then lift your foot smoothly all the way.','#ff8a3d')}
${step(2,'Don\'t hold a hill with the clutch','Balancing the car on a slope with a slipping clutch can overheat it in under a minute. Use the brake or parking brake.','#ff7aa8')}
${step(3,'Foot off the pedal','Resting your foot on the clutch wears the release bearing and can make the clutch slip.','#ffc94a')}
${step(4,'Change up early, but don\'t labour','In gentle driving, changing at around 2,000 to 2,500 rpm suits many small petrol engines. If the engine shudders or won\'t pull, change down.','#7bd66b')}
${step(5,'Stop before selecting reverse','Reverse often has no synchro. Come to a complete stop, pause with the clutch down, then select it.','#f472d0')}
${step(6,'Stay in gear downhill','On a long descent use the gear you\'d use to climb it. The engine holds the car back so the brakes stay cool.','#8a9099')}
${step(7,'Flooded roads','Don\'t drive through water deep enough to reach the bottom of the doors. If the engine stalls in water, don\'t restart it: water in the cylinders can wreck the engine.','#4da3ff')}
${step(8,'Parking on a slope','Use the parking brake and leave the car in gear, so the engine helps hold the wheels. Check it\'s in neutral before you start again.','#c9ced6')}
</div>`}
},

more:{
t1:[['Where the bite point comes from',`<p>As you lift the pedal, the pressure plate moves towards the disc. Nothing happens until it touches; that's the free travel at the bottom. Then clamping force builds quickly over a couple of centimetres of pedal. That short zone is the bite point.</p><p>As the disc wears thinner the plate has to travel further, so the bite point usually creeps higher over the years. A bite right at the top of the pedal is a sign the disc is nearly finished.</p>`],['Three ways to connect an engine',`<p>A manual's dry clutch is simple and wastes little once engaged, but it wears each time it slips. A twin-clutch gearbox automates that and shifts very quickly, but can be jerky at a crawl. A torque converter has no friction surface to wear while pulling away and is the smoothest in traffic, at the cost of some slip until it locks.</p>`]],
l14:[['Why cars need gears at all',`<p>An engine makes almost no torque at a standstill and stalls if you slow it too much. An electric motor makes full torque from zero, which is why most electric cars manage with a single gear. The gearbox is really a fix for the petrol engine's narrow comfort zone.</p>`],['Why the gaps between gears aren\'t equal',`<p>In this simulator 1st to 2nd is a big step (3.18 to 1.88), while 3rd to 4th is smaller (1.30 to 1.00). At higher speeds air resistance leaves less spare power, so a big drop in revs would leave the engine struggling. Closer steps keep it nearer its best speed.</p><p>In 1st and 2nd there's power to spare, so wide steps are fine, and they save you from changing gear every few metres.</p>`]],
o3:[['What really wears a clutch',`<p>Only slipping wears it. Fully up or fully down, the faces either grip or don't touch. Pulling away gently at 1,500 rpm might slip for a second. Creeping in traffic on the pedal can slip for minutes. The same clutch can last a very long time with one driver and wear out quickly with another.</p><p>In a queue, leave a gap, then move off in 1st and let the clutch right up. Several short rolls beat one long creep.</p>`],['Drive ahead of the car',`<p>Each time you brake, you throw away energy you paid for. Look further ahead, lift off early and let the engine slow the car: in gear, with your foot off, it generally uses no fuel at all until it's nearly down to idle speed. Drivers who learn this one habit often save more than any gadget promises.</p>`]]
},

edit:[
['P.throttleBody','coordinates the flap with the CVT, the traction','coordinates the flap with the traction'],
['P.starter','In an automatic like this car\'s CVT, the starter only works in P or N, so the car can\'t lurch forward as it starts.','With a manual gearbox, many cars have a switch on the clutch pedal, so the starter only works with the pedal pressed and the car can\'t lurch forward as it starts.'],
['P.starter','Why will this CVT car only start in P or N?','Why do many manual cars only start with the clutch pedal pressed?'],
['P.starter','The starter is weaker in Drive','The starter is weaker in gear'],
['P.starter','A safety switch blocks the starter in any drive position, so the car can\'t jump forward or backward the moment the engine fires.','If the car were left in gear with the clutch engaged, the starter would turn the wheels too. Pressing the pedal disconnects them, and a switch checks that you have.'],
['P.ecu','how the CVT controller knows the throttle position, and how','how the ABS unit can ask for less engine power, and how'],
['P.ecu','In a CVT car the ECU also works with the transmission controller so engine and gearbox act as one.','With a manual gearbox the ECU doesn\'t choose the gear, but it can compare engine speed with road speed to work out which one you\'re in.'],
['P.finalDrive','Power leaving the CVT still spins too fast for the wheels. A small gear on the CVT\'s output (the pinion)','Power leaving the gearbox still spins too fast for the wheels. A small gear on the output shaft (the pinion)'],
['P.finalDrive','the CVT ratio multiplied by','the selected gear\'s ratio multiplied by'],
['P.finalDrive','Inside the CVT case','Inside the gearbox case'],
['P.finalDrive','running in the transmission fluid','running in the gearbox oil'],
['P.finalDrive','shares the gearbox fluid','shares the gearbox oil'],
['P.finalDrive','fluid leaking where','oil leaking where'],
['P.finalDrive','To change the CVT ratio','To change gear'],
['P.finalDrive','To cool the transmission fluid','To cool the gearbox oil'],
['P.driveshafts','running from the CVT out','running from the gearbox out'],
['L.l1','with a CVT automatic, that','with a 5-speed manual gearbox, that'],
['L.l1','CVT transmission','Manual gearbox'],
['L.l2','engine + CVT','engine + gearbox'],['L.l2','with the CVT bolted','with the gearbox bolted'],
['L.t2','The CVT\'s secondary shaft carries','The gearbox\'s output shaft carries'],
['L.t2','Together, the CVT and','Together, the selected gear and'],['L.t2','wheel speed × CVT ratio ×','wheel speed × gear ratio ×'],
['L.t2','is cruising at 40 km/h.','is cruising at 40 km/h in 4th.'],
['L.l15','leaves the CVT through','leaves the gearbox through'],
['L.c1','Engine, CVT, radiator','Engine, gearbox, radiator'],
['MORE.st','starter, selector in P.','starter, clutch pedal switch.'],
['MORE.l19','revving in P will','revving in neutral will'],
['TREES','On an automatic it can also be the selector not fully in P.','On many manual cars the clutch pedal switch can also be at fault.'],
['TREES','Make sure the selector is fully in P, or try starting in N.','Press the clutch pedal all the way down and check the car is in neutral.'],
['TREES','the final drive, or the CVT.','the final drive, or the gearbox.'],
['TREES','CVT noises need a specialist.','if the noise changes with the gear you choose, suspect the gearbox.'],
['USED','selector and pedals matches','gear knob and pedals matches'],
['USED','The CVT pulls away smoothly, without judder or whine','The clutch bites cleanly, without judder, and every gear goes in without a crunch'],
['USED','On gentle acceleration the revs don\'t flare without the car speeding up (slipping)','Accelerating hard in a high gear, the revs don\'t rise without the car speeding up (a slipping clutch)'],
['MYTHS','A CVT never needs its fluid changed.','A manual gearbox never needs an oil change.'],
['MYTHS','CVT fluid wears, and its friction properties matter for the belt and pulleys. Follow the scheduled changes.','Gear oil ages and collects fine metal from the synchros. Some makers give a change interval and some only an inspection, so follow the owner\'s manual.']
]}
};

/* ---- Types that change gear themselves: shared pieces ---- */
const scRow=rows=>`<div class="ctl" id="scBtns">${rows.map(([k,t])=>`<button class="btn${k==='gentle'?' pri':''}" data-act="sc" data-sc="${k}">${t}</button>`).join('')}</div>`;
const T3TOP=(line,last)=>`<p class="tag">${line}</p>
<h4>Try a scenario</h4>
${scRow([['gentle','Gentle start'],['hard','Floor it'],['cruise','Cruise at 80'],['coast','Lift off'],['stop',last]])}
<p class="note" id="scTxt">@gentle</p>
<h4>Go deeper</h4>`;
const O3TOP=(line,watch)=>`<p class="tag">${line}</p>
${scRow([['gentle','Gentle start'],['hard','Floor it'],['coast','Lift off']])}
<p class="note" id="scTxt">Press a button to compare. Watch the ${watch} in the drive panel, or change gear yourself.</p>`;
const SIMNOTE=`<p class="note">The drive simulator uses simplified rules and illustrative numbers to show these behaviours. Its gear changes are slowed down so you can follow them.</p>`;
const FLOOD=step(6,'Flooded roads','Don\'t drive through water deep enough to reach the bottom of the doors. If the engine stalls in water, don\'t restart it: water in the cylinders can wreck the engine.','#4da3ff');
/* Wording that changes the same way for all of them. a = "a 6-speed automatic gearbox", N = the gearbox part's name. */
const selfShift=(a,N,oil)=>[
['P.throttleBody','with the CVT, the traction','with the gearbox, the traction'],
['P.ecu','how the CVT controller knows','how the gearbox computer knows'],
['P.ecu','In a CVT car the ECU also works with the transmission controller so engine and gearbox act as one.','With this kind of gearbox the ECU also works with the gearbox computer: it trims the engine\'s torque for a moment during each gear change.'],
['P.finalDrive','Power leaving the CVT still','Power leaving the gearbox still'],['P.finalDrive','on the CVT\'s output (the pinion)','on the gearbox\'s output shaft (the pinion)'],
['P.finalDrive','the CVT ratio multiplied by','the selected gear\'s ratio multiplied by'],['P.finalDrive','Inside the CVT case','Inside the gearbox case'],
['P.finalDrive','To change the CVT ratio','To change gear'],['P.finalDrive','running in the transmission fluid',`running in the ${oil}`],['P.finalDrive','To cool the transmission fluid',`To cool the ${oil}`],['P.finalDrive','shares the gearbox fluid',`shares the ${oil}`],
['P.driveshafts','running from the CVT out','running from the gearbox out'],
['P.pedals','This CVT car has two pedals','With this gearbox there are two pedals'],['P.pedals','Why does this CVT car have no clutch pedal?','Why is there no clutch pedal with this gearbox?'],
['L.l1','with a CVT automatic, that',`with ${a}, that`],['L.l1','CVT transmission',N],
['L.l2','engine + CVT','engine + gearbox'],['L.l2','with the CVT bolted','with the gearbox bolted'],
['L.t2','The CVT\'s secondary shaft carries','The gearbox\'s output shaft carries'],['L.t2','Together, the CVT and','Together, the selected gear and'],['L.t2','wheel speed × CVT ratio ×','wheel speed × gear ratio ×'],
['L.l15','leaves the CVT through','leaves the gearbox through'],['L.c1','Engine, CVT, radiator','Engine, gearbox, radiator'],
['TREES','the final drive, or the CVT.','the final drive, or the gearbox.'],['TREES','CVT noises need a specialist.','gearbox noises need a specialist.']];
const FDC=`In a front-wheel-drive car like this one, the final drive and differential live in the same case as the gearbox. Together they're called a transaxle.`;
const FDY=`One large reduction at the very end lets everything before it spin fast with little torque, so the shafts and gears can be smaller and lighter. Only the last gears and the driveshafts have to be built for the full twist.`;
/* The cabin lever, which is an electrical or cable request rather than a direct link to the gears. */
const selectorPart=(o)=>Object.assign({id:'gearSelector',name:'Gear selector',sys:'drivetrain',carOnly:true},o);

/* ---- 6-speed automatic. z = teeth: front ring, fixed sun, planets; small sun, large sun, long and short planets, ring. tr = transfer gears. ---- */
BOX.auto={n:'6-speed automatic',hdr:'a 6-speed automatic gearbox',conv:true,guard:true,off:'P',mark:'D',sh:[0.9,0.6],gate:[[0,1],[0,-1]],
fluid:'Automatic transmission fluid is usually checked and changed at a workshop.',
z:{fr:36,fs:18,fp:9,s1:15,s2:18,lp:12,sp:12,r:42},tr:[33,31],fdT:[10,37],fd:3.7*31/33,
ratios:[0,1.5*42/15,1.5*2.2/(1+18/42),1.5,1/(1-15/42/3),1/(1+18/42/3),1/(1+18/42)],
carrier:[0,0,1/1.5/2.2,2/3,1,1,1],packs:[[],[0,4],[0,3],[0,1],[0,2],[1,2],[2,3]],
gearTxt:[null,'Clutch A drives the small sun and brake 2 holds the carrier still: the strongest pull.','Brake 2 lets go and brake 1 stops the large sun instead, so the planets walk around it.','Both suns turn at the same speed, so the whole double set spins as one block. Only the front set slows things down.','Clutch C feeds full input speed to the carrier while clutch A drives the small sun more slowly. The output lands between the two.','The carrier turns at full input speed and the large sun more slowly, which pushes the ring faster than the engine side.','The carrier turns at full input speed around a stopped large sun: the longest gear, for quiet cruising.'],
swap:{cvtPulleys:['planetary','clutchPacks']},back:{planetary:['cvtPulleys'],clutchPacks:['cvtPulleys'],valveBody:['cvtPulleys'],gearSelector:['transmission']},
add:[
{id:'planetary',name:'Planetary gears',sys:'drivetrain',internal:true,tag:'Gears that orbit other gears. Hold or drive different members and you get different ratios.',
b:[`A manual gearbox has a separate pair of gears for each speed. An automatic gets all six from a compact cluster called a planetary set, named because small gears circle a central one like planets round a sun.`,`The clever part is that nothing ever moves in or out of mesh. The gearbox changes ratio only by choosing which member is driven and which is held still.`],
h:[`A simple set has three members: a sun gear in the middle, planet gears held in a carrier, and a ring gear with teeth on the inside. Drive one, hold another, and the third turns at a new speed. In X-ray the first set does exactly this. The engine side turns its ring (yellow), its sun is fixed to the case, and its carrier (teal) comes out slower.`,`Behind it sits a double set with two suns, pink and blue, sharing one purple carrier and one green ring. The ring is always the output. Feeding the suns and carrier at different speeds, or stopping one of them, produces the six gears.`],
d:[`The double set is a Ravigneaux gearset: long planets touch the large sun and the ring, and short planets link the small sun to the long ones. Putting a simple set in front of it to supply a second, slower speed is known as a Lepelletier arrangement, and it's a common way to get six speeds from few parts.`,`Because several planets share the load, a planetary set can carry a lot of torque in a small space, and the forces on the central shaft balance out. All the members sit on one centre line too, which suits a short gearbox squeezed in beside a sideways engine.`],
c:`In the Drive simulator, watch the purple carrier: it stands still in 1st, creeps in 2nd and turns at full input speed from 4th. The tooth counts are illustrative, but the motion you see is worked out from them.`,
k:`There's nothing to adjust. Clean fluid of the right type at the right level is what keeps these gears and their small needle bearings alive. A whine that changes from gear to gear is worth having checked early.`,
g:{w:'On the main centre line of the gearbox, behind the torque converter. Turn on X-ray to see it.',m:'Hardened steel gears with planets on needle bearings in a steel or aluminium carrier.',f:'Worn planet bearings or damaged teeth, usually after running low on fluid.',s:'A whine or grinding that appears only in certain gears, or metal in the fluid.'},
i:{y:`Why orbiting gears instead of pairs on two shafts? Because the ratio can be changed by gripping something, without waiting for parts to line up. That allows a gear change while power keeps flowing.`,
n:`The front set here has a 36-tooth ring and an 18-tooth fixed sun. Its carrier turns 36 ÷ (36 + 18), or two thirds, as fast as the ring. In 1st the double set adds 42 ÷ 15 = 2.8, so the total is 1.5 × 2.8 = 4.2 to 1. The tooth counts are illustrative.`,
m:`"Six gears means six sets of gears." These two sets give six forward gears and reverse. Each extra ratio comes from a new combination of the same parts.`,
c:`By noting which gears make the noise. Different members are loaded or standing still in each gear, so a noise in 1st and 2nd but not 6th narrows down the culprit before anything is opened.`},
q:{q:'How does a planetary set change ratio?',o:['By driving or holding different members','By sliding gears in and out of mesh','By stretching a belt'],e:'The gears stay in mesh all the time. Clutches and brakes decide which of the sun, carrier and ring is driven and which is held.'}},
{id:'clutchPacks',name:'Clutch & brake packs',sys:'drivetrain',internal:true,tag:'Five oil-squeezed grips. Any two of them together select a gear.',
b:[`These stacks of thin discs decide what each planetary member does. A clutch joins two spinning parts so they turn together. A brake joins a spinning part to the gearbox case so it stops.`,`There are five here: three clutches and two brakes. Exactly two are on in every forward gear, and changing to the next gear means swapping just one of them for another.`],
h:[`Each pack alternates friction-faced discs with plain steel ones. One kind is splined to the inner part, the other to the outer part. With no pressure they slip past each other in oil. When fluid pushes on a piston, the stack is squeezed and locks. In X-ray, the packs that are on close up and glow.`,`During a change one pack lets go just as the next takes hold. For a moment both are slipping and sharing the load. This overlap is why a good automatic hardly interrupts the pull.`],
d:[`Timing is everything. If the old pack releases too early, the engine flares. If the new one grips too early, the two fight and you feel a thump. The gearbox computer watches the shaft speeds during every change and trims the pressures, learning as the discs wear.`,`Because the discs run in oil, the heat of each change is carried away and wear is slow. The fluid's friction properties are part of the design, which is why each maker specifies its own type.`],
c:`The colours show which member each pack controls: pink for the small sun, blue for the large sun and purple for the carrier. The gap and movement are exaggerated; real packs move only a millimetre or two.`,
k:`Smooth driving and fresh fluid keep the packs healthy. After having the fluid changed or the battery disconnected, some cars need a short relearning drive before changes feel right again.`,
g:{w:'Around the planetary gears inside the gearbox. Turn on X-ray to see them.',m:'Steel plates and paper-based friction discs, with aluminium pistons, rubber seals and return springs.',f:'Burnt or worn friction linings, hardened piston seals, or low fluid pressure.',s:'Revs that flare between gears, a thump or delay when changing, or dark fluid with a burnt smell.'},
i:{y:`Many thin discs do the work of one big one. Each extra rubbing surface adds the same grip again, so a pack small enough to fit around a gearset can hold the full torque.`,
n:`A clutch with three friction discs has six rubbing faces. With the same squeeze and radius, that holds three times as much torque as a single disc with two faces.`,
m:`"Automatics have one clutch, in the torque converter." The converter is a fluid coupling with its own lock-up clutch. Changing gear is done by these separate packs.`,
c:`By reading the pressures and slip times recorded by the gearbox computer. A pack that takes longer and longer to grip is wearing, or its seal is leaking, often long before the driver notices.`},
q:{q:'How many clutch or brake packs are on in each forward gear here?',o:['Two','All five','One'],e:'Two in every forward gear. To change to the next gear, one lets go and another takes its place.'}},
{id:'valveBody',name:'Valve body & solenoids',sys:'drivetrain',internal:true,tag:'The hydraulic control centre: it sends oil pressure to the right clutch at the right moment.',
b:[`The clutches and brakes are worked by oil pressure. The valve body is the part that directs it: a metal casting full of channels and small sliding valves, sitting in the bottom of the gearbox.`,`The gearbox computer decides which gear to use. The valve body carries out the order.`],
h:[`A pump driven by the engine supplies the pressure. Electric solenoid valves (pink) open and close small oil passages, which move larger sliding valves, which feed the clutch and brake pistons.`,`The computer looks at the accelerator, road speed, engine load and fluid temperature. It then ramps the pressure in one pack down and another up over a fraction of a second.`],
d:[`Older automatics had no computer. Springs, throttle pressure and a spinning governor did the deciding, all in oil. Today's solenoids can vary pressure finely, which lets the gearbox shape every change and adapt as it ages.`,`If the electronics fail, many gearboxes fall back to a "limp" mode that holds one middle gear. It's slow, but it gets you home, and it's a sign to have the fault codes read.`],
c:`It's shown in the oil pan under the gears, a common place for it. Turn on X-ray to see it.`,
k:`Dirt is the enemy: a speck can hold a valve open. Fluid changes and a clean filter are the best protection. If you notice harsh changes with a warning light, have the codes read before anyone suggests a new gearbox.`,
g:{w:'In the oil pan at the bottom of the gearbox. Turn on X-ray to see it.',m:'A cast-aluminium block with steel or aluminium spool valves and electric solenoids.',f:'Sticking valves, a failed solenoid, worn valve bores or a clogged filter.',s:'Harsh or late changes, a missing gear, a delay when selecting D or R, or limp mode.'},
i:{y:`Oil is used because it multiplies force easily and can be shaped smoothly. A tiny electric valve steers a flow that ends up pressing a piston with the weight of a small car.`,
n:`Pressure of 10 bar on a piston of 60 square centimetres pushes with 6,000 newtons, about the weight of 600 kg. These are round, typical figures.`,
m:`"Harsh changes mean the gearbox is finished." Often it's a solenoid, old fluid or software. Those are worth ruling out first.`,
c:`With a scan tool that commands each solenoid in turn while watching pressure and shaft speeds. An electrical fault, a sticking valve and a worn clutch each leave a different pattern.`},
q:{q:'What does the valve body do?',o:['Sends oil pressure to the clutches and brakes','Lets air into the engine','Cools the brakes'],e:'It steers pressurised fluid to the packs that are needed for each gear, following the gearbox computer\'s orders.'}},
selectorPart({tag:'P, R, N, D: you choose the direction, the gearbox chooses the gear.',
b:[`With an automatic you don't pick individual gears. The selector says what you want: park, reverse, neutral or drive. The gearbox does the rest.`,`P does something the others don't. It drops a metal pawl into a toothed wheel on the output, so the wheels can't roll.`],
h:[`In many cars the lever pulls a cable to a small arm on the gearbox, as shown here. That moves a valve and a position switch. In others it's purely electrical, and a dial or button does the same job.`,`A shift lock keeps the lever in P until you press the brake, so the car can't move off unexpectedly.`],
d:[`Many selectors have a manual or sport position, or paddles behind the wheel, to ask for a certain gear. It's a request: the computer refuses if the engine would over-rev or labour.`,`The parking pawl is small and holds the whole car. On a slope, put the parking brake on first and then select P, so the brake takes the weight and the pawl isn't jammed.`],
c:`Turn on "Whole car" and open the Drive simulator: the lever moves from P to D when you drive. Use the 1 to 6 buttons to request gears, as paddles would.`,
k:`Stop completely before moving between D, R and P. If the car won't leave P, check that the brake lights work: the same switch often releases the shift lock.`,
g:{w:'Between the front seats, with a cable running to the gearbox.',m:'A lever in a plastic housing with position switches, a shift-lock solenoid and a steel cable.',f:'A worn cable bush, a stuck shift lock or a faulty position switch.',s:'A lever stuck in P, a gear display that doesn\'t match the lever, or an engine that starts only in N.'},
i:{y:`The order P-R-N-D is no accident. Neutral sits between reverse and drive, so moving between them always passes through a position with no drive.`,
n:`A 1,100 kg car on a 10 per cent slope is pulled downhill with about 1,100 newtons. If the parking brake isn't on, that all rests on the pawl.`,
m:`"Put it in N at every red light." With your foot on the brake, D is fine for a normal stop. Shifting back and forth gains little.`,
c:`By comparing the lever with what the gearbox computer reports. If they disagree, the cable or its position switch needs adjusting.`},
q:{q:'What does P do that N doesn\'t?',o:['Locks the gearbox output so the wheels can\'t roll','Switches off the engine','Applies the brake pads'],e:'A pawl drops into a toothed wheel on the output. N simply disconnects the drive, so the car can still roll.'}})
],
parts:{
transmission:{name:'Automatic gearbox',tag:'Six gears that change by themselves, with hardly a break in the pull.',
b:[`An engine only makes useful power between roughly 1,000 and 6,500 rpm, but the wheels must turn at anything from zero to highway speed. The gearbox bridges that gap. A conventional automatic has fixed gears, six here, and changes between them for you.`,`A torque converter takes the place of the clutch, so the car can stop in D without stalling and pull away smoothly. You choose the direction, and the gearbox chooses the gear.`],
h:[`Power passes through the torque converter to a set of planetary gears. Around them are three clutches and two brakes, squeezed by oil pressure. Each gear uses two of them. Letting go of one while gripping another changes the ratio.`,`A gearbox computer picks the gear from your right foot, the road speed and the engine load, and the valve body sends the oil where it's needed. Finally a pair of transfer gears passes the drive down to the output shaft and the final drive.`],
d:[`Older automatics had three or four gears and a converter that slipped much of the time, which earned them a name for thirst. More gears and early lock-up have closed most of that gap: once the converter is locked, the drive from engine to wheels is mechanical.`,`The remaining cost is the oil pump, which the engine has to turn all the time, and some drag from the packs that aren't gripping. In return you get smooth starts, strong pull from rest and a gearbox that copes well with heavy loads.`],
c:`Turn on X-ray to see the converter, planetary gears, clutch packs and final drive. The layout is a common type of six-speed, simplified. The ratios are illustrative, not a particular model's data.`,
k:`Use only the fluid type in the owner's manual. Some makers call it "lifetime" fluid, yet many workshops advise changing it, especially after hot or heavy use, so ask about the exact gearbox. Have harsh changes, flaring revs or delays looked at early.`,
g:{w:'Bolted to one end of the engine, sitting low in the engine bay and driving both front wheels.',m:'An aluminium case holding the torque converter, planetary gears, clutch and brake packs, valve body, final drive and differential, all in transmission fluid.',f:'Old or low fluid, worn clutch packs, sticking valves or solenoids, or a leaking cooler or seal.',s:'Thumps or flaring revs between gears, a delay when selecting D or R, shudder at steady speed, or a transmission warning light.'},
i:{y:`Why six gears when there used to be four? More steps let the engine stay nearer its best speed, and a longer top gear keeps cruising quiet. Each extra gear also adds control complexity, so the gains shrink as the number climbs.`,
n:`In this simulator the ratios run from 4.2 down to 0.7, a spread of six to one. At 3,000 rpm that means roughly 24 km/h in 1st and 141 km/h in 6th.`,
m:`"An automatic always uses more fuel than a manual." That was fair for old designs. With lock-up and more gears the difference is often small, and depends more on the car and the driver.`,
c:`By checking the fluid's level, colour and smell, reading the gearbox computer's codes, then driving it warm and noting which change misbehaves. That points to the pack involved.`},
q:{q:'How does this gearbox change gear?',o:['One clutch or brake pack lets go as another grips','The driver presses a clutch pedal','A belt moves on two pulleys'],e:'The planetary gears stay in mesh. Swapping one oil-squeezed pack for another changes which members are driven or held, and so the ratio.'}},
torqueConverter:{c:`An automatic starts off through its torque converter, which is why it pulls away smoothly and creeps in D. In the Drive simulator, watch the "Converter" readout change from slipping to locked as you pull away.`,
k:`It shares the gearbox's fluid, so fluid changes look after it too. A shudder at steady speed under light throttle can point to the lock-up clutch. On a slope, hold the car with the brake, not the accelerator: holding it on the throttle overheats the fluid.`,
g:{w:'Inside the gearbox case, right where the engine meets the gearbox. Turn on X-ray to see it.',m:'Steel impeller, turbine and stator wheels in a sealed, welded steel housing, filled with transmission fluid.',f:'Overheating, a worn lock-up clutch, or old fluid.',s:'Shudder at low speed, the engine revving higher than expected when cruising, or unusual noises when pulling away.'}},
finalDrive:{c:FDC,i:{y:FDY,n:`With this simulator's illustrative ratios, 145 Nm × 4.2 × 3.48 comes to about 2,120 Nm at the front wheels in 1st gear, before losses and before any help from the torque converter. In 6th the same sum gives a sixth of that.`}}
},
scn:{
gentle:[{v:0,thr:0.35,auto:{to:60}},'<b>Gentle start.</b> The converter slips, then locks. Each gear pulls to a little over 2,200 rpm before the change up. Watch the clutch packs swap one at a time while the drive keeps flowing.'],
hard:[{v:0,thr:1,auto:{to:100}},'<b>Floor it.</b> Each gear runs to about 6,300 rpm, near the engine\'s power peak. The revs drop at each change, but the car keeps pulling because one pack takes over as the other lets go.'],
cruise:[{v:80,thr:0.25},'<b>Cruising at 80 km/h.</b> In 6th the engine runs at about 1,700 rpm. The converter is locked, clutch C drives the carrier and brake 1 holds the large sun still.'],
coast:[{v:80,thr:0,auto:{to:15,rate:3}},'<b>Lift off.</b> The ECU cuts fuel while the wheels keep turning the engine (engine braking). The gearbox changes down by itself as the car slows, ready to pull again.'],
stop:[{v:0,thr:0},'<b>Stopped in D, foot on the brake.</b> The engine idles and the orange impeller spins, but the turbine and all the gears stay still. The converter is slipping completely, which is why the car creeps when you release the brake.']},
lessons:{
l14:{t:'The automatic: six gears from two gearsets',extra:'gears',parts:['transmission','planetary','clutchPacks','valveBody','gearSelector'],
scene:{xray:1,cam:'gears',focus:['transmission','torqueConverter','planetary','clutchPacks','valveBody','finalDrive'],drive:{v:0,thr:0.6,auto:{to:100}}},
body:`<p class="tag">Why does a car need a transmission at all?</p>
<p>The engine likes to spin between about 1,000 and 6,500 rpm. The wheels need anything from zero to over 1,000 rpm on the highway. And pulling away needs lots of turning force. The gearbox solves all three by trading speed for force, the way low gears on a bicycle do. An automatic does it in fixed steps and picks them for you.</p>
<div class="steps">
${step(1,'Decide','The computer reads your right foot, the road speed and the engine load, and chooses a gear.','#4da3ff')}
${step(2,'Let go','Oil pressure drains from one clutch or brake pack.','#ff7aa8')}
${step(3,'Take hold','At the same moment another pack is squeezed. For an instant both slip and share the load.','#b58cff')}
${step(4,'New ratio','A different planetary member is now driven or held, so the green output ring turns at a new speed.','#6fd46a')}
</div>
<div class="try"><b>In the 3D view:</b> X-ray is on and the car is accelerating to 100 km/h. The glowing packs are the ones that are gripping. Use the 1 to 6 buttons in the drive panel to ask for a gear yourself, or press <b>Auto</b> to hand it back.</div>
<h4>What's on in each gear</h4>`},
t3:{t:'Engine and gearbox working together',body:T3TOP('The engine makes the power; the gearbox decides at what engine speed. Here\'s how they cooperate, from the simple idea down to the computer control.','Stopped in D'),
levels:[
{t:'1 · Simple picture',h:`<p>Think of the engine as a cyclist. It has a narrow range of pedalling speeds where it's strong and efficient, and it can't go from standstill to 100 km/h in one gear. The automatic is a bike with six gears and a coach who changes them for you.</p>
<p>Press gently and it changes up early to keep the engine relaxed. Press hard and it holds each gear longer, or drops down one or two, to let the engine reach its power.</p>
<p>So the engine decides <b>how much</b> power is available; the gearbox decides <b>at what engine speed</b> you get it.</p>`},
{t:'2 · Mechanics',h:`<div class="steps">
${step(1,'Crankshaft','Engine speed, from about 750 rpm at idle to 6,600 rpm at peak power.','#ff8a3d')}
${step(2,'Torque converter','Slips so you can stop, multiplies torque as you pull away, then locks for a direct link.','#ffc94a')}
${step(3,'Front planetary set','Always gives a second, slower speed: two thirds of the input here.','#22c7c0')}
${step(4,'Clutch & brake packs','Two at a time choose what the double set\'s suns and carrier do.','#b58cff')}
${step(5,'Double planetary set','Turns those speeds into one of six ratios, from 4.2:1 to 0.7:1 in this simulator.','#6fd46a')}
${step(6,'Transfer gears & final drive','Pass the drive to the output shaft, then slow it once more.','#6fd46a')}
${step(7,'Differential & driveshafts','Splits the drive between the two front wheels and lets them turn at different speeds in corners.','#6fd46a')}
${step(8,'Wheels','Turn the force into motion on the road.','#ff7aa8')}
</div>
<p>Every reduction trades speed for force. In 1st the gears multiply the engine's 145 Nm about 15 times at the wheels in this simulator, before losses. In 6th it's only about two and a half times, but the engine turns slowly for economy.</p>`},
{t:'3 · Computer control',h:`<p>The engine ECU and the gearbox computer constantly exchange pedal position, engine speed, road speed and load.</p>
<div class="steps">
${step('a','Light throttle','Change up early and lock the converter soon. Best fuel economy.','#4da3ff')}
${step('b','Heavy throttle','Hold each gear towards the power peak. Press suddenly while cruising and it drops down one or more gears, called kickdown.','#ff8a1e')}
${step('c','During a change','The ECU trims engine torque for a moment, so the packs have less to absorb and you feel less.','#ffc94a')}
${step('d','Lifting off','Fuel is cut while the wheels turn the engine. The gearbox steps down as the car slows.','#8a9099')}
${step('e','Learning','It times each change and adjusts the pressures as the discs wear.','#c9ced6')}
</div>${SIMNOTE}`}]},
o3:{t:'Driving an automatic well',parts:['transmission','torqueConverter','clutchPacks','gearSelector'],
body:O3TOP('An automatic does the hard part. A few habits keep it smooth and long-lived.','engine rpm, gear and converter')+`
<div class="steps">
${step(1,'Squeeze, don\'t stab','Smooth throttle lets it change up early. A sudden stab makes it drop gears and rev.','#ff8a3d')}
${step(2,'Use the brake on hills, not the throttle','Holding the car still with the accelerator keeps the converter slipping and overheats the fluid.','#ff7aa8')}
${step(3,'Stop fully before changing direction','Only move between D, R and P with the car stationary and your foot on the brake.','#7bd66b')}
${step(4,'Parking brake first, then P','On a slope let the parking brake take the weight, not the small pawl inside the gearbox.','#ffc94a')}
${step(5,'Engine-brake on long descents','Ask for a lower gear with the paddles or manual mode so the brakes don\'t overheat.','#8a9099')}
${FLOOD}
${step(7,'Towing','Many automatics shouldn\'t be towed with the driven wheels on the ground. Check the owner\'s manual; use a flatbed if in doubt.','#c9ced6')}
${step(8,'Take fluid seriously','Ask about the right type and interval, and have leaks seen to quickly.','#6fd46a')}
</div>`}
},
more:{
l14:[['Why cars need gears at all',`<p>An engine makes almost no torque at a standstill and stalls if you slow it too much. An electric motor makes full torque from zero, which is why most electric cars manage with a single gear. The gearbox is really a fix for the petrol engine's narrow comfort zone.</p>`],['Where reverse comes from',`<p>Drive the large sun through clutch B, hold the carrier with brake 2, and the ring turns backwards. No extra gear is needed: it's one more combination of the same five packs.</p>`]],
o3:[['Why heat is the enemy',`<p>Transmission fluid lubricates, cools, works the pistons and provides the right friction. Heat breaks it down. Worn fluid lets the packs slip longer, which makes more heat. Hill-holding on the throttle and heavy towing feed that loop; fresh fluid and a clean cooler break it.</p>`],['Drive ahead of the car',`<p>Each time you brake, you throw away energy you paid for. Look further ahead, lift off early and let the engine slow the car: in gear, with your foot off, it generally uses no fuel at all until it's nearly down to idle speed.</p>`]]},
edit:[...selfShift('a 6-speed automatic gearbox','Automatic gearbox','transmission fluid'),
['P.torqueConverter','This car\'s CVT does that job automatically','An automatic does that job for you'],['P.torqueConverter','drives the CVT\'s input shaft','drives the gearbox\'s input shaft'],['P.torqueConverter','The CVT shifts into neutral by itself','The gearbox shifts into neutral by itself'],
['P.starter','In an automatic like this car\'s CVT, the starter','With an automatic gearbox, the starter'],['P.starter','Why will this CVT car only start in P or N?','Why will an automatic only start in P or N?'],
['L.t1','the CVT\'s input shaft, which carries the primary pulley','the gearbox\'s input shaft, which drives the first planetary set'],['L.t1','This car\'s CVT does it automatically','An automatic does it for you'],
['USED','The CVT pulls away smoothly, without judder or whine','The gearbox pulls away smoothly and changes gear without a thump or a flare in revs'],
['MYTHS','A CVT never needs its fluid changed.','An automatic never needs its fluid changed.'],['MYTHS','CVT fluid wears, and its friction properties matter for the belt and pulleys. Follow the scheduled changes.','Transmission fluid ages, and its friction properties matter for the clutch packs. Some makers call it lifetime fluid, so check the owner\'s manual and ask a workshop that knows the gearbox.']]
};

/* ---- 6-speed dual-clutch ---- */
BOX.dct={n:'6-speed dual-clutch',hdr:'a 6-speed dual-clutch gearbox',twin:true,guard:true,off:'P',mark:'D',sh:[0.7,0.45],gate:[[0,1],[0,-1]],
fluid:'Dual-clutch gearbox oil is checked and changed at a workshop, where the design calls for it.',
teeth:[null,[11,38],[18,35],[22,29],[30,29],[32,25],[34,22]],fdT:[10,41],fd:4.1,ratios:[0,38/11,35/18,29/22,29/30,25/32,22/34],
sleeve:[null,[2,-1],[0,-1],[2,1],[0,1],[3,-1],[1,-1]],
gearTxt:[null,'On the odd shaft. A small gear turning a big one: the strongest pull, for moving off.','On the even shaft, usually preselected while you\'re still in 1st.','On the odd shaft: the all-round gear for town roads.','On the even shaft. Almost equal gears: the output turns about as fast as the engine.','On the odd shaft. The output now turns faster than the engine.','On the even shaft: the longest gear, for quiet, economical cruising.'],
swap:{torqueConverter:['twinClutch'],cvtPulleys:['dctGears','dctSynchros']},
back:{twinClutch:['torqueConverter'],dctGears:['cvtPulleys'],dctSynchros:['cvtPulleys'],mechatronics:['transmission'],gearSelector:['transmission']},
add:[
{id:'twinClutch',name:'Twin clutch',sys:'drivetrain',internal:true,tag:'Two clutches side by side: one for the odd gears, one for the even gears.',
b:[`A manual gearbox has one clutch, so the drive stops for a moment at every gear change. A dual-clutch gearbox has two. One serves 1st, 3rd and 5th; the other serves 2nd, 4th and 6th.`,`While one clutch is driving the car, the next gear is already waiting behind the other. Changing gear is just a handover: one clutch opens as the other closes. There's no clutch pedal, because actuators work both.`],
h:[`Both clutches share one housing that spins with the engine (orange). Between them is a centre plate that spins with the housing. The yellow disc drives the inner shaft with the odd gears, and the blue disc drives the outer shaft with the even gears. A pressure plate squeezes each disc on command.`,`During a change, one plate releases while the other clamps. The torque moves smoothly from the first disc to the second, so the car keeps pulling throughout.`],
d:[`There are two families. Dry twin clutches, like the one modelled here, use friction linings in air. They're light and waste little. Wet ones are packs of discs running in oil, which carries heat away, so they suit stronger engines and heavier use.`,`At a crawl a dual-clutch has to slip one of its clutches, just as a driver would. Long, slow creeping is its hardest work, especially for the dry type. If it gets too hot, many cars show a warning and may reduce power until it cools.`],
c:`Watch the "Clutches" readout in the Drive simulator. It tells you which clutch is carrying the drive and which gear is ready on the other one. The movement of the plates is exaggerated here.`,
k:`Leave a gap in slow traffic and move off in short, clear steps instead of creeping. Hold the car on hills with the brake. A judder when pulling away is the usual sign of a worn or overheated clutch.`,
g:{w:'Inside the bell housing, between the engine and the gearbox. Turn on X-ray to see it.',m:'Two friction discs, a cast-iron centre plate and two pressure plates in one housing, or two oil-cooled disc packs in the wet type.',f:'Worn or overheated linings, worn release bearings or an actuator fault.',s:'Judder when pulling away, a burning smell, jerky crawling, or a gearbox temperature warning.'},
i:{y:`Why two? Because the slow part of a gear change is selecting the gear, not swapping clutches. With two clutches the slow part can be done in advance, while the car is still pulling in the old gear.`,
n:`If a handover takes 0.2 seconds at 100 km/h, the car covers about 5.5 metres while it happens, still under power. A manual change of 0.6 seconds covers nearly 17 metres with no drive. The times are round, typical figures.`,
m:`"It's an automatic, so it creeps like one." Many are programmed to creep, but they do it by slipping a clutch. A torque converter does it through oil, with nothing rubbing.`,
c:`By reading the clutch temperatures, wear estimates and bite points stored by the gearbox computer. Many judders improve after a relearning procedure, so that's tried before parts are replaced.`},
q:{q:'Why does a dual-clutch gearbox have two clutches?',o:['One handles odd gears and the other even gears','One is a spare','One is for each front wheel'],e:'With odd and even gears on separate clutches, the next gear can be selected in advance. The change is then a quick handover.'}},
{id:'dctGears',name:'Twin input shafts & gears',sys:'drivetrain',internal:true,tag:'One shaft runs inside another: odd gears on the inner one, even gears on the outer one.',
b:[`This is really two gearboxes sharing one case. The odd gears (yellow) sit on one input shaft and the even gears (blue) on another. The outer shaft is hollow, and the inner one runs through the middle of it.`,`Each shaft has its own clutch. That's why one can be driving the car while the other gets the next gear ready.`],
h:[`Each input gear is meshed all the time with a green partner on the output shaft. The green gears spin freely until a sleeve locks one to the shaft. Up to two are locked at once: the one in use, and the one that's preselected.`,`The two locked gears try to turn their input shafts at different speeds. That's fine, because only one clutch is closed; the other shaft simply spins along unloaded.`],
d:[`In X-ray the working pair glows brightly and the preselected pair faintly. Look closely at the input shafts and you'll see yellow and blue turning at different speeds, one inside the other.`,`Most real dual-clutch gearboxes for sideways engines use two output shafts, which makes the box shorter. This model shows one, so the gears are easier to follow. Reverse is left out here; a real box has an extra gear for it.`],
c:`The order of the gears along the shafts is simplified. The tooth counts are illustrative, and the simulator uses the same ones.`,
k:`The gears themselves are long-lived when the oil is clean and at the right level. Some designs use separate oil for the gears and the hydraulics, so the right type matters.`,
g:{w:'Inside the gearbox case, in line with the crankshaft. Turn on X-ray to see them.',m:'Hardened steel helical gears on a solid shaft inside a hollow one, carried by ball and needle bearings.',f:'Worn bearings, particularly between the two shafts, or damage from low or wrong oil.',s:'A whine or rumble that changes with the gear, or metal in the oil.'},
i:{y:`A shaft inside a shaft looks complicated, but it lets both clutches sit side by side on the engine and feed two gearboxes in the space of one.`,
n:`At 50 km/h in 3rd this simulator's odd shaft turns at about 2,360 rpm. With 4th preselected the even shaft is already turning at about 1,730 rpm, exactly the speed the engine will drop to.`,
m:`"Only one gear can ever be engaged at once." That's true in a manual. Here two are often locked at the same time, and the clutches keep them from fighting.`,
c:`By checking whether a noise follows the odd or the even gears. A noise in 2nd, 4th and 6th only points to the outer shaft and its bearings.`},
q:{q:'What\'s on the hollow outer input shaft here?',o:['The even gears','The odd gears','The reverse lights switch'],e:'2nd, 4th and 6th sit on the outer shaft (blue). 1st, 3rd and 5th are on the inner shaft (yellow), which runs through it.'}},
{id:'dctSynchros',name:'Synchros & selector forks',sys:'drivetrain',internal:true,tag:'They lock the next gear in place before it\'s needed.',
b:[`These yellow sleeves do the same job as in a manual gearbox: slide one across and it locks a free-spinning gear to its shaft. The difference is who moves them. Here it's hydraulic or electric actuators, not your hand.`,`They also work ahead of time. While you're accelerating in 2nd, the sleeve for 3rd has already moved.`],
h:[`Each fork moves a sleeve along the output shaft. A bronze synchro ring first drags the gear and its input shaft to the right speed, then the sleeve slides over small teeth and locks it.`,`Because that shaft's clutch is open, no power is flowing through it. The synchro can take its time, and you feel nothing.`],
d:[`The computer has to guess which gear comes next. Accelerating suggests the next one up; slowing suggests the one below. When it guesses wrong, say you floor it just after lifting off, it has to swap the preselected gear first and the change takes longer.`,`Skipping gears can be slower too. Going from 6th to 4th means both are on the same shaft, so the box may pass through 5th on the other shaft to keep the drive flowing.`],
c:`In the Drive simulator two sleeves are usually off-centre at once. One holds the current gear and the other holds the one that's ready.`,
k:`There's nothing to adjust. Correct oil protects the synchro rings. A missing set of gears, only odd or only even, usually points to an actuator or sensor.`,
g:{w:'On the output shaft, between the gears they lock. Turn on X-ray to see them.',m:'Steel hubs and sleeves, bronze or lined synchro rings, and forks moved by actuators.',f:'Worn synchro rings, a sticking fork or a faulty position sensor.',s:'A clunk as a gear is preselected, missing odd or even gears, or a transmission warning light.'},
i:{y:`Preselecting turns a rushed job into a relaxed one. The synchros can work gently, because the change you feel happens at the clutches.`,
n:`In this simulator a gentle run in 2nd up to 2,250 rpm takes several seconds. Selecting a gear takes well under half a second, so 3rd is ready long before it's needed.`,
m:`"Preselected means it's in two gears." Both are locked to the output shaft, but only one is connected to the engine.`,
c:`With a scan tool that moves each fork and reports its travel. A fork that stops short points to a mechanical problem; one that doesn't move at all points to its valve or motor.`},
q:{q:'When is the next gear usually selected?',o:['Before the change, while the car is still pulling','After the driver presses a pedal','Only when the car stops'],e:'The unused shaft has no load, so its next gear can be locked in advance. The change itself is only a swap of clutches.'}},
{id:'mechatronics',name:'Gearbox control unit',sys:'drivetrain',tag:'The computer, sensors and valves that work the clutches and forks.',
b:[`Nobody presses a clutch or moves a lever here, so something has to. This unit combines a computer with the actuators that move both clutches and all the forks. It's often called the mechatronic unit.`,`It decides which gear you need, prepares it, and carries out the handover between the clutches.`],
h:[`Sensors report the speed of each input shaft, the position of every fork, the temperature and the clutch pressure. The computer combines those with the accelerator and road speed from the car's network.`,`Solenoid valves (pink) then send pressurised oil to the right piston. Some designs use electric motors instead of oil for part or all of the work.`],
d:[`The handover is a balancing act. The computer lowers the torque of one clutch at the same rate as it raises the other's, while the engine ECU matches the engine to the new speed. A small error is felt as a jerk.`,`It keeps learning the exact point at which each clutch starts to bite, because this changes with wear and temperature. That's why a dual-clutch car can feel clumsy just after its battery has been disconnected.`],
c:`It's shown on the front of the gearbox case with its cover on. The position varies between designs.`,
k:`Keep the software up to date at services, as makers sometimes improve the shift behaviour. Don't ignore a flashing gear display. Have the codes read early.`,
g:{w:'On the front face of the gearbox in this model, with a wiring plug to the car.',m:'A circuit board and sensors on an aluminium valve block with solenoids and an oil pump or electric motors.',f:'Failed solenoids, sensors or pump, internal leaks, or heat damage to the electronics.',s:'A flashing gear display, missing gears, no drive, or jerky changes.'},
i:{y:`Putting the computer on the gearbox shortens the wiring and lets it be calibrated together with its own valves. The price is a hard life close to heat and vibration.`,
n:`If the unit checks its sensors every 10 milliseconds, a common sort of rate, it makes about 20 corrections during a 0.2-second change.`,
m:`"A jerky dual-clutch needs a new gearbox." It may need new software, a relearning drive or a single valve. Diagnosis comes first.`,
c:`With the maker's scan tool, which can show clutch pressure, slip and fork positions live. Comparing what was asked for with what happened separates an electronic fault from a mechanical one.`},
q:{q:'What does the gearbox control unit do?',o:['Works the clutches and forks for you','Charges the battery','Steers the front wheels'],e:'It chooses the gear, moves the forks and hands over between the two clutches, using sensors and electrically controlled actuators.'}},
selectorPart({tag:'P, R, N, D: you choose the direction, the gearbox chooses the gear.',
b:[`From the driver's seat a dual-clutch looks like any automatic. The selector offers park, reverse, neutral and drive, and the gearbox does the rest.`,`There's no clutch pedal and no H pattern, even though the inside is much closer to a manual gearbox.`],
h:[`The lever sends your request to the gearbox computer, usually by wire. A cable to the gearbox is often kept for the parking lock, as shown here.`,`Most also offer a manual mode or paddles. A tap asks for the next gear up or down, and if it's already preselected the answer is almost instant.`],
d:[`The computer has the final say. It refuses a gear that would over-rev the engine, and changes down by itself if you slow too much in a high gear.`,`With the engine off, the clutches in many designs open, so leaving the car in gear doesn't hold it. That's why P has its own mechanical lock.`],
c:`Turn on "Whole car" and open the Drive simulator: the lever moves from P to D when you drive. Use the 1 to 6 buttons to request gears, as paddles would.`,
k:`Stop completely before moving between D, R and P. On a slope put the parking brake on before selecting P.`,
g:{w:'Between the front seats, wired to the gearbox, with a cable for the parking lock.',m:'A lever in a plastic housing with position sensors, a shift-lock solenoid and a steel cable.',f:'A stuck shift lock, a worn cable bush or a faulty position sensor.',s:'A lever stuck in P, or a gear display that flashes or doesn\'t match the lever.'},
i:{y:`Drivers already know P-R-N-D, so makers kept it. The familiar lever hides a very different machine.`,
n:`A 1,100 kg car on a 10 per cent slope is pulled downhill with about 1,100 newtons. If the parking brake isn't on, that all rests on the small parking lock.`,
m:`"Select N at every red light to save the clutches." Most open the clutch when you hold the brake at a standstill, so D is fine for a normal stop.`,
c:`By comparing the lever position with what the gearbox computer reports. If they disagree, the sensor or cable comes first.`},
q:{q:'What happens when you tap a paddle?',o:['You ask the gearbox computer for a gear','You move a fork by hand','You press the clutch'],e:'It\'s a request. The computer checks that the engine speed would be safe, then makes the change.'}})
],
parts:{
transmission:{name:'Dual-clutch gearbox',tag:'Two manual gearboxes in one case, changed by a computer without a break in the pull.',
b:[`An engine only makes useful power between roughly 1,000 and 6,500 rpm, but the wheels must turn at anything from zero to highway speed. The gearbox bridges that gap. A dual-clutch (DCT, or DSG as one maker calls it) has six fixed gears and changes them itself.`,`Inside it's built like a manual gearbox, but with two clutches. One has the odd gears and the other the even gears. The next gear is always prepared in advance, which makes changes very quick.`],
h:[`Power enters through one of two clutches and turns one of two input shafts. Each shaft has its own gears, always in mesh with partners on the output shaft. Sleeves lock the chosen gear, just as in a manual.`,`To change from 2nd to 3rd, the box first locks 3rd on the odd shaft while 2nd is still driving. Then the even clutch opens as the odd one closes. The final drive sits in the same case.`],
d:[`Because the drive goes through solid gears and closed clutches, little energy is lost. There's no torque converter to slip. That combination of efficiency and quick changes is its main attraction.`,`Its weak spot is slow traffic. Without a fluid coupling, every crawl means slipping a clutch, and the computer must judge the bite as neatly as a good driver. Some feel hesitant at walking pace for this reason.`],
c:`Turn on X-ray to see the clutches, shafts, sleeves and final drive. The layout is simplified and the ratios are illustrative, not a particular model's data.`,
k:`Find out whether the gearbox has a wet or dry clutch. Wet types usually have an oil and filter interval; for dry types, follow the owner's manual. Avoid long creeping, and take overheating warnings seriously.`,
g:{w:'Bolted to one end of the engine, sitting low in the engine bay and driving both front wheels.',m:'An aluminium case holding the twin clutch, two input shafts, gears, synchros, forks, final drive and differential, with a control unit attached.',f:'Worn clutches, control-unit faults, worn fork or shaft bearings, or overheating.',s:'Judder when pulling away, missing odd or even gears, a flashing gear display, or a temperature warning.'},
i:{y:`The idea is to keep a manual's efficiency and lose its pause. Two clutches cost extra weight and a clever controller, but the gears themselves are ordinary ones.`,
n:`In this simulator the ratios run from 3.45 down to 0.65. At 3,000 rpm that means roughly 24 km/h in 1st and 130 km/h in 6th.`,
m:`"A dual-clutch is just another automatic." You drive it like one, but it has no torque converter and no planetary gears. Mechanically it's a pair of automated manuals.`,
c:`By asking which gears misbehave. Trouble only in 1st, 3rd and 5th points to the odd clutch or shaft. Trouble everywhere points to the control unit or its oil supply.`},
q:{q:'What makes a dual-clutch change gear so quickly?',o:['The next gear is already selected on the other shaft','It has no gears','The engine stops for a moment'],e:'With the next gear waiting, the change is only a handover: one clutch opens as the other closes.'}},
finalDrive:{c:FDC,i:{y:FDY,n:`With this simulator's illustrative ratios, 145 Nm × 3.45 × 4.1 comes to about 2,050 Nm at the front wheels in 1st gear, before losses. In 6th the same sum gives less than a fifth of that.`}}
},
scn:{
gentle:[{v:0,thr:0.35,auto:{to:60}},'<b>Gentle start.</b> The odd clutch slips for a moment, then grips in 1st while 2nd is prepared on the other shaft. Each change is a handover between the yellow and blue discs, at a little over 2,200 rpm.'],
hard:[{v:0,thr:1,auto:{to:100}},'<b>Floor it.</b> Each gear runs to about 6,300 rpm, near the engine\'s power peak. The next gear is already waiting, so the car keeps pulling through every change.'],
cruise:[{v:80,thr:0.25},'<b>Cruising at 80 km/h.</b> In 6th the engine runs at about 1,850 rpm. The even clutch is closed, and the odd shaft spins unloaded with 5th ready.'],
coast:[{v:80,thr:0,auto:{to:15,rate:3}},'<b>Lift off.</b> The ECU cuts fuel while the wheels keep turning the engine (engine braking). The box now prepares the next gear down each time.'],
stop:[{v:0,thr:0},'<b>Stopped in D, foot on the brake.</b> The engine idles and the orange clutch housing spins, but both clutches are open, so the yellow and blue discs stay still. 1st is already selected, ready to go.']},
lessons:{
t1:{parts:['twinClutch','crankshaft','dctGears'],body:`<p class="tag">The crankshaft has to hand its spin to the gearbox, but the engine must keep running even when the wheels are stopped.</p>
<div class="steps">
${step(1,'Crankshaft & flywheel','The back end of the crankshaft carries a heavy steel disc with the starter\'s ring gear around its edge.','#ff8a3d')}
${step(2,'Odd clutch','Squeezes the yellow disc, which turns the inner shaft with 1st, 3rd and 5th.','#ffc94a')}
${step(3,'Even clutch','Squeezes the blue disc, which turns the hollow outer shaft with 2nd, 4th and 6th.','#4d9dff')}
</div>
<p>A manual car has one clutch and a pedal. Here there are two clutches and no pedal: actuators close whichever one is needed. With both open, the engine can idle while the car stands still.</p>
<div class="try"><b>Look closely:</b> X-ray is on, the engine is running and both clutches are open. The orange housing spins while the yellow and blue discs stay still. Press <b>Drive</b> in the toolbar, then "Accelerate to 100", to see them take turns.</div>`},
l14:{t:'The dual-clutch: the next gear is already waiting',extra:'gears',parts:['transmission','twinClutch','dctGears','dctSynchros','mechatronics','gearSelector'],
scene:{xray:1,cam:'gears',focus:['transmission','twinClutch','dctGears','dctSynchros','finalDrive'],drive:{v:0,thr:0.6,auto:{to:100}}},
body:`<p class="tag">Why does a car need a transmission at all?</p>
<p>The engine likes to spin between about 1,000 and 6,500 rpm. The wheels need anything from zero to over 1,000 rpm on the highway. And pulling away needs lots of turning force. The gearbox solves all three by trading speed for force, the way low gears on a bicycle do. A dual-clutch does it in six fixed steps, with almost no pause between them.</p>
<div class="steps">
${step(1,'Driving in 2nd','The even clutch (blue) is closed and carries all the power.','#4d9dff')}
${step(2,'3rd gets ready','On the unloaded odd shaft, a sleeve locks 3rd in place. You feel nothing.','#f2c01c')}
${step(3,'Handover','The blue clutch opens as the yellow one closes. The pull never stops.','#ffc94a')}
${step(4,'Driving in 3rd','The even shaft is free again, so 4th can be prepared.','#6fd46a')}
</div>
<div class="try"><b>In the 3D view:</b> X-ray is on and the car is accelerating to 100 km/h. The bright pair is driving and the faint pair is waiting. Use the 1 to 6 buttons in the drive panel to ask for a gear yourself, or press <b>Auto</b> to hand it back.</div>
<h4>Compare the six gears</h4>`},
t3:{t:'Engine and gearbox working together',body:T3TOP('The engine makes the power; the gearbox decides at what engine speed. Here\'s how they cooperate, from the simple idea down to the computer control.','Stopped in D'),
levels:[
{t:'1 · Simple picture',h:`<p>Think of the engine as a cyclist. It has a narrow range of pedalling speeds where it's strong and efficient, and it can't go from standstill to 100 km/h in one gear.</p>
<p>A dual-clutch is like having two bikes side by side. While you pedal one, a helper puts the other in the next gear. When it's time, you step across without missing a beat.</p>
<p>So the engine decides <b>how much</b> power is available; the gearbox decides <b>at what engine speed</b> you get it.</p>`},
{t:'2 · Mechanics',h:`<div class="steps">
${step(1,'Crankshaft & flywheel','Engine speed, from about 750 rpm at idle to 6,600 rpm at peak power.','#ff8a3d')}
${step(2,'Twin clutch','One clutch slips as you pull away, then grips. They swap at each change.','#ffc94a')}
${step(3,'Two input shafts','Yellow for odd gears, blue for even gears. One drives, the other waits.','#4d9dff')}
${step(4,'The selected pair','Sets the ratio: from 3.45:1 in 1st to 0.65:1 in 6th in this simulator.','#f2c01c')}
${step(5,'Output shaft','Turns slower than the engine in 1st to 3rd, slightly faster in 4th and faster again in 5th and 6th.','#6fd46a')}
${step(6,'Final drive','A fixed gear reduction: pinion to ring gear.','#6fd46a')}
${step(7,'Differential & driveshafts','Splits the drive between the two front wheels and lets them turn at different speeds in corners.','#6fd46a')}
${step(8,'Wheels','Turn the force into motion on the road.','#ff7aa8')}
</div>
<p>Every reduction trades speed for force. In 1st, the gear and the final drive multiply the engine's 145 Nm about 14 times at the wheels in this simulator, before losses. In 6th it's less than three times, but the engine turns slowly for economy.</p>`},
{t:'3 · Computer control',h:`<p>The engine ECU and the gearbox computer constantly exchange pedal position, engine speed, road speed and load.</p>
<div class="steps">
${step('a','Guess','Are you speeding up or slowing down? The computer prepares the gear above or below.','#4da3ff')}
${step('b','Hand over','One clutch\'s grip fades as the other\'s builds, at matching rates.','#ffc94a')}
${step('c','Match the engine','The ECU trims torque so the engine drops to its new speed smoothly. On a down-change it blips the revs up.','#ff8a1e')}
${step('d','Protect','If the clutches get hot from creeping, it warns you and may cut power.','#ff7aa8')}
${step('e','Learn','It keeps adjusting the bite point of each clutch as it wears.','#c9ced6')}
</div>${SIMNOTE}`}]},
o3:{t:'Driving a dual-clutch well',parts:['transmission','twinClutch','dctSynchros','mechatronics'],
body:O3TOP('It drives like an automatic, but there are real clutches inside. Treat slow traffic the way a careful manual driver would.','engine rpm, gear and clutches')+`
<div class="steps">
${step(1,'Don\'t creep, roll','In a queue, wait for a gap and then move off clearly, so the clutch closes fully instead of slipping.','#ff8a3d')}
${step(2,'Hold hills with the brake','Balancing the car on the throttle slips a clutch and overheats it quickly.','#ff7aa8')}
${step(3,'Pull away gently, then press','Let the clutch grip before asking for full power.','#ffc94a')}
${step(4,'Stop fully before changing direction','Only move between D, R and P with the car stationary and your foot on the brake.','#7bd66b')}
${step(5,'Heed heat warnings','If a gearbox temperature message appears, stop somewhere safe, select P and let it cool as the owner\'s manual describes.','#f472d0')}
${FLOOD}
${step(7,'Engine-brake on long descents','Ask for a lower gear with the paddles or manual mode so the brakes stay cool.','#8a9099')}
${step(8,'Know your clutch','Ask whether it\'s wet or dry, and whether its oil has a change interval.','#6fd46a')}
</div>`}
},
more:{
t1:[['Wet or dry?',`<p>A dry clutch cools in air. It wastes little energy, but heat builds up quickly when it slips. A wet clutch runs in oil that carries the heat away, at the cost of some drag and an oil change now and then. Makers tend to use dry ones with smaller engines and wet ones where there's more torque.</p>`],['Three ways to connect an engine',`<p>A manual's dry clutch is simple and wastes little once engaged, but it wears each time it slips. A twin-clutch gearbox automates that and shifts very quickly, but can be jerky at a crawl. A torque converter has no friction surface to wear while pulling away and is the smoothest in traffic, at the cost of some slip until it locks.</p>`]],
l14:[['Why cars need gears at all',`<p>An engine makes almost no torque at a standstill and stalls if you slow it too much. An electric motor makes full torque from zero, which is why most electric cars manage with a single gear. The gearbox is really a fix for the petrol engine's narrow comfort zone.</p>`],['When it guesses wrong',`<p>Suppose you're braking gently in 4th, so 3rd is preselected on the odd shaft, and then you speed up again. Now the box wants 5th, which is also on the odd shaft. It has to release 3rd and select 5th before it can change. You feel a short delay. It's the one moment when the trick doesn't help.</p>`]],
o3:[['What wears the clutches',`<p>Only slipping does. A closed clutch doesn't wear, and neither does an open one. Each start slips for a second or so, but crawling in traffic can keep one half-closed for minutes. The computer opens it fully when you brake to a stop, so a clear stop is kinder than an endless creep.</p>`],['Drive ahead of the car',`<p>Each time you brake, you throw away energy you paid for. Look further ahead, lift off early and let the engine slow the car: in gear, with your foot off, it generally uses no fuel at all until it's nearly down to idle speed.</p>`]]},
edit:[...selfShift('a 6-speed dual-clutch gearbox','Dual-clutch gearbox','gearbox oil'),
['P.pedals','because the torque converter does that job','because actuators work the two clutches'],['P.pedals','The torque converter does that job automatically','The gearbox works its two clutches itself'],['P.pedals','The torque converter lets the engine keep turning while the car is stopped, so no clutch pedal is needed.','Actuators open and close both clutches, so the engine can keep turning while the car is stopped without a pedal.'],
['P.starter','In an automatic like this car\'s CVT, the starter','With a dual-clutch gearbox, the starter usually'],['P.starter','Why will this CVT car only start in P or N?','Why will a dual-clutch car usually only start in P or N?'],
['USED','The CVT pulls away smoothly, without judder or whine','The gearbox pulls away smoothly, without judder, and finds every gear, odd and even'],
['USED','On gentle acceleration the revs don\'t flare without the car speeding up (slipping)','On firm acceleration the revs don\'t rise without the car speeding up (a slipping clutch)'],
['MYTHS','A CVT never needs its fluid changed.','A dual-clutch gearbox never needs an oil change.'],['MYTHS','CVT fluid wears, and its friction properties matter for the belt and pulleys. Follow the scheduled changes.','It depends on the design. Wet-clutch types usually have an oil and filter interval, because the oil also cools the clutches. Follow the owner\'s manual.']]
};

/* ---- Automated manual (AMT): the manual's gears, clutch and synchros, worked by actuators ---- */
{const M=BOX.manual,from=(id,o)=>{const p=M.add.find(x=>x.id===id);return Object.assign({},p,o,{g:Object.assign({},p.g,o.g),i:Object.assign({},p.i,o.i)})};
BOX.amt={n:'5-speed AMT',hdr:'a 5-speed automated manual gearbox (AMT)',cut:true,guard:true,off:'N',mark:'',sh:[1.15,0.85],gate:[[0,0.33],[0,-0.33]],
fluid:'Gearbox oil and the actuator\'s hydraulic fluid, where fitted, are checked at a workshop.',
teeth:M.teeth,fdT:M.fdT,fd:M.fd,ratios:M.ratios,sleeve:M.sleeve,gearTxt:M.gearTxt,
swap:M.swap,back:Object.assign({},M.back,{amtActuator:['transmission'],gearSelector:['transmission']}),
add:[
from('clutch',{b:[`The engine has to keep turning even when the car is standing still, and gears can only be changed cleanly when no power is flowing through them. The clutch handles both. Closed, the engine and gearbox are joined. Open, they're separate.`,`In an automated manual this is an ordinary manual-gearbox clutch. The difference is that an actuator works it, not your left foot. When you pull away, the computer lets it slip for a second or two until the car is moving.`],
h:[`Bolted to the crankshaft is a heavy steel flywheel. Next to it sits the clutch disc (yellow in X-ray), which slides on the gearbox's input shaft and is faced with friction material on both sides. A pressure plate (orange), pushed by a strong spring, squeezes the disc against the flywheel. Squeezed together, all three turn as one.`,`To open it, the actuator pushes the release bearing against the fingers of the spring. The spring works like a seesaw: push the fingers in at the centre and its outer edge pulls the pressure plate back. The disc is free, and the engine can spin without turning the gearbox.`],
d:[`The spring is a slotted cone of spring steel called a diaphragm spring. It keeps its clamping force fairly steady as the disc wears thinner. The computer learns the point at which the clutch starts to bite and keeps updating it.`,M.add[0].d[1]],
k:`It's a wearing part, and slow traffic is what wears it. Don't hold the car on a hill with the accelerator, and avoid long creeping. If revs rise without the car speeding up, or it judders when pulling away, have the clutch checked.`,
g:{s:'Revs that rise without extra speed, a burning smell, judder when pulling away, or a gearbox warning light.'},
i:{m:`"No clutch pedal means no clutch to wear out." There's a full-size clutch in there, and it wears just as a manual's does. The computer simply works it more consistently than some drivers.`,c:`By reading the clutch wear and bite point from the gearbox computer, then a firm pull in a high gear. If the revs jump but the car doesn't, it's slipping.`},
q:{q:'What works the clutch in an automated manual?',o:['An actuator controlled by a computer','Your left foot','The brake pedal'],e:'It\'s the same kind of clutch as in a manual, but a hydraulic or electric actuator opens and closes it.'}}),
from('gearShafts',{i:{m:`"Changing gear slides the gears together." The actuator only moves a sleeve that locks a gear to its shaft. The teeth you'd imagine crashing together have been meshed all along.`}}),
from('synchros',{b:[`These yellow sleeves select the gears. Each one sits between two gears, fixed to turn with its shaft. Slide it one way and it locks one gear; slide it the other way and it locks its neighbour; leave it in the middle and neither is engaged.`,M.add[2].b[1]],
h:[`A selector fork (light grey) hugs a groove in each sleeve. The actuator slides the fork, and the fork slides the sleeve. As it moves, the sleeve first pushes a bronze ring against a cone on the side of the gear. Friction between ring and cone drags the gear to the same speed as the shaft.`,M.add[2].h[1]],
d:[M.add[2].d[0],`Synchros do more work the bigger the speed difference they have to remove, which is why the lower gears often use double or triple cones. The actuator senses the resistance and pushes with a measured force, so an automated box can be kinder to its synchros than a hurried hand.`],
k:`There's nothing for the driver to do except keep the right gearbox oil in it. A crunch, or a gear that takes several tries, can mean a worn synchro, a clutch that isn't releasing fully or an actuator that needs recalibrating.`,
g:{f:'Worn synchro rings, rounded dog teeth or a bent fork.',s:'A crunch going into one gear, a gear the box refuses to select, or a gear that jumps out.'},
i:{m:`"The computer makes synchros unnecessary." It could match speeds using the engine alone, but the rings are quicker and simpler, so these gearboxes keep them.`,c:`By comparing gears and checking the clutch first. If only one gear crunches, suspect its synchro. If they all do, suspect the clutch isn't releasing fully.`}}),
{id:'amtActuator',name:'AMT actuator',sys:'drivetrain',tag:'A robot hand and foot: it works the clutch and moves the gears for you.',
b:[`This is what turns a manual gearbox into one that drives itself. It does the two jobs a driver would do: one part presses the clutch, and another moves the selector forks.`,`Because the rest is an ordinary manual gearbox, it costs much less than other automatics. That's why it's popular in small, affordable cars.`],
h:[`In the type modelled here an electric pump builds up hydraulic pressure and stores it in a small round accumulator. Solenoid valves then feed that pressure to pistons (pink), which push the clutch release and turn the selector shaft.`,`Other designs use electric motors and gears instead of oil. Either way a computer gives the orders, using the accelerator, road speed, engine speed and sensors that report the clutch and gear positions.`],
d:[`A change goes in strict order: ease the engine's torque, open the clutch, pull out the old gear, select the new one, close the clutch, bring the torque back. Nothing can overlap much, because there's only one clutch. That's where the pause comes from.`,`The computer can hurry the parts you don't feel, and slow down the clutch to keep things smooth. It also learns the bite point as the clutch wears. A fresh calibration can transform a jerky one.`],
c:`It sits on top of the gearbox case in this model. In the Drive simulator, watch the clutch open and the sleeves move just as they do in the manual, only without a pedal or a hand.`,
k:`Hydraulic types have their own small fluid reservoir, which should be checked at services. A pump that runs often can mean a slow leak. After a clutch replacement the system must be recalibrated.`,
g:{w:'On top of the gearbox case in this model, next to the clutch housing.',m:'An electric pump or motors, solenoid valves, small pistons, position sensors and an aluminium body.',f:'A worn pump or motor, leaking seals, a faulty position sensor or lost calibration.',s:'A warning light, the car stuck in neutral or one gear, jerky changes, or a pump that buzzes too often.'},
i:{y:`Automating a proven manual gearbox needs few new parts. The maker keeps its efficiency and low cost, and gives up some smoothness.`,
n:`A pressure of 40 bar on a piston of 5 square centimetres pushes with 2,000 newtons, about the weight of 200 kg. That's plenty to open a small clutch. These are round, illustrative figures.`,
m:`"It's a slow automatic." It's a manual with a robot driver. The pause you feel is the same one you'd make with a clutch pedal, but you notice it more because you didn't choose the moment.`,
c:`With a scan tool that commands the clutch and each gear in turn with the engine off, while checking travel and pressure. That separates an actuator fault from a worn clutch or gearbox.`},
q:{q:'What does the AMT actuator replace?',o:['The driver\'s left foot and gear-changing hand','The gears','The engine\'s flywheel'],e:'The gears, synchros and clutch are the same kind as in a manual. The actuator works them so the driver doesn\'t have to.'}},
selectorPart({tag:'R, N, A and M: automatic changes, or ask for each gear yourself.',
b:[`The selector looks like an automatic's, but the letters are often different. R is reverse, N is neutral, A changes gear for you and M lets you ask for each change. Some cars use D in place of A.`,`Many have no P position. You park with the parking brake on, and the owner's manual says whether to leave it in gear.`],
h:[`The lever isn't connected to the gears. It sends a request to the gearbox computer, which works the actuator. In M a push or pull asks for the next gear up or down.`,`The computer checks each request. It refuses a gear that would over-rev the engine, and changes down by itself if you slow too much.`],
d:[`Starting usually needs N and a foot on the brake, so the computer knows the car is held before it does anything with the clutch.`,`Whether it creeps with your foot off the brake depends on the car. Some are programmed to slip the clutch gently in traffic. Others stay still until you press the accelerator, and can roll back on a hill.`],
c:`Turn on "Whole car" and open the Drive simulator: the lever moves from N to A when you drive. The 1 to 5 buttons work like M mode.`,
k:`Stop completely before selecting R. Always use the parking brake when you park, because there may be no P to lock the wheels.`,
g:{w:'Between the front seats, wired to the gearbox computer.',m:'A lever in a plastic housing with position sensors.',f:'A faulty position sensor or connector.',s:'A flashing gear display, or a gear display that doesn\'t match the lever.'},
i:{y:`With no direct link to the gears, the H pattern isn't needed. A simple back-and-forth lever is easier to use and can't select a wrong gear.`,
n:`A 1,100 kg car on a 10 per cent slope is pulled downhill with about 1,100 newtons. Without a P position the parking brake has to hold all of that.`,
m:`"In M I control the gearbox." You control the timing. The computer still works the clutch and has the last word on which gear is safe.`,
c:`By comparing the lever position with what the gearbox computer reports. If they disagree, the sensor or its plug comes first.`},
q:{q:'What does the A position do?',o:['Lets the computer change gear for you','Applies the parking brake','Turns on the AC'],e:'A is for automatic. The computer chooses the gears and tells the actuator when to change. In M you ask for each gear.'}})
],
parts:{
transmission:Object.assign({},M.parts.transmission,{name:'Automated manual gearbox',tag:'A five-speed manual gearbox with a robot to work the clutch and gears.',
b:[`An engine only makes useful power between roughly 1,000 and 6,500 rpm, but the wheels must turn at anything from zero to highway speed. The gearbox bridges that gap. An automated manual (AMT) does it with the same five gears and clutch as a manual.`,`What's different is who changes gear. There's no clutch pedal; an actuator opens the clutch and moves the gears when the computer decides, or when you ask.`],
h:[M.parts.transmission.h[0],`The actuator on top slides a fork inside the box. The fork pushes a sleeve sideways, a synchro ring matches the speeds, and the sleeve locks the gear to the shaft. The output shaft's small pinion then turns the final drive, which sits in the same case.`],
d:[`With one clutch, the drive has to stop during each change. You feel it as a pause, and heads can nod forward if you keep your foot down. Lifting off slightly as it changes, as you would in a manual, makes it much smoother.`,`What you get in return is economy and low cost. Once the clutch is closed the drive is solid metal, with no fluid coupling, so an AMT's fuel use is usually close to the manual's.`],
c:`Turn on X-ray to see the clutch, gears, synchro sleeves and final drive. The inside is the same as the manual gearbox in this course. The ratios are illustrative, not a particular model's data.`,
k:`Service it like a manual gearbox, plus the actuator. Use the oil grade in the owner's manual, have the actuator fluid checked where fitted, and expect the clutch to wear out one day as a manual's would.`,
g:Object.assign({},M.parts.transmission.g,{f:'A worn clutch, an actuator fault or lost calibration, worn synchros or bearings, or leaking seals.',s:'Judder when pulling away, long or jerky changes, a gear it won\'t select, or a gearbox warning light.'}),
i:{y:`It answers a simple question: how do you give a small, affordable car two pedals without the cost of a full automatic? Keep the manual gearbox and automate the driver's part.`,n:M.parts.transmission.i.n,
m:`"The pause means it's faulty." A short pause is how the design works. A fault shows up as judder, crunching, a missing gear or a warning light.`,
c:`By testing the actuator and clutch before suspecting the gears. The gears are the sturdy, simple part. Calibration, sensors and clutch wear cause many complaints.`},
q:{q:'Why do you feel a pause when an AMT changes gear?',o:['Its single clutch must open, so the drive stops for a moment','The engine switches off','The belt changes pulleys'],e:'As in a manual, the one clutch opens while the gear is changed. No power reaches the wheels until it closes again.'}}),
finalDrive:M.parts.finalDrive
},
scn:{
gentle:[{v:0,thr:0.35,auto:{to:60}},'<b>Gentle start.</b> The actuator slips the clutch for a moment, then closes it. Each gear pulls to a little over 2,200 rpm. At every change the clutch opens and the drive pauses, just as in a manual.'],
hard:[{v:0,thr:1,auto:{to:100}},'<b>Floor it.</b> Each gear runs to about 6,300 rpm. With one clutch, the car stops accelerating during each change, and at full throttle the pause is easy to feel.'],
cruise:M.scn.cruise,
coast:[{v:80,thr:0,auto:{to:15,rate:3}},'<b>Lift off.</b> The ECU cuts fuel while the wheels keep turning the engine (engine braking). The computer changes down as the car slows, before the engine turns too slowly.'],
stop:[{v:0,thr:0},'<b>Stopped, foot on the brake.</b> The computer holds the clutch open. The engine idles and the orange flywheel and clutch cover spin, but the yellow disc and everything after it stay still.']},
lessons:{
t1:{scene:M.lessons.t1.scene,parts:['clutch','crankshaft','amtActuator'],body:`<p class="tag">The crankshaft has to hand its spin to the gearbox, but the engine must keep running even when the wheels are stopped.</p>
<div class="steps">
${step(1,'Crankshaft & flywheel','The back end of the crankshaft carries a heavy steel disc, the flywheel. It smooths the engine\'s pulses and has the starter\'s ring gear around its edge.','#ff8a3d')}
${step(2,'Clutch','A pressure plate squeezes a friction disc against the flywheel. The actuator releases the squeeze.','#ffc94a')}
${step(3,'Input shaft','The disc turns the gearbox\'s input shaft, which carries the engine-side gears.','#ff8a3d')}
</div>
<p>This is a manual car's clutch without the pedal. The computer has to find the bite point and let the clutch in smoothly, which is the same skill a learner driver practises.</p>
<div class="try"><b>Look closely:</b> X-ray is on, the engine is running and the clutch is open. The orange flywheel, cover and pressure plate spin with the engine while the yellow disc and everything after it stay still. Press <b>Drive</b> in the toolbar, then "Accelerate to 100", to see the plate close up and the disc join in.</div>`},
l14:{t:'The automated manual: a robot changes the gears',extra:'gears',parts:['transmission','amtActuator','gearShafts','synchros','gearSelector'],
scene:{xray:1,cam:'gears',focus:['transmission','amtActuator','clutch','gearShafts','synchros','finalDrive'],drive:{v:0,thr:0.6,auto:{to:100}}},
body:`<p class="tag">Why does a car need a transmission at all?</p>
<p>The engine likes to spin between about 1,000 and 6,500 rpm. The wheels need anything from zero to over 1,000 rpm on the highway. And pulling away needs lots of turning force. The gearbox solves all three by trading speed for force, the way low gears on a bicycle do. An AMT uses a manual's five fixed steps and changes them for you.</p>
<div class="steps">
${step(1,'Torque eased, clutch open','The ECU trims the engine\'s torque and the actuator opens the clutch. The pull stops.','#ffc94a')}
${step(2,'Sleeve out','The actuator pulls the old gear\'s sleeve back to the middle.','#f2c01c')}
${step(3,'Speeds match','A synchro ring brings the new gear and its shaft to the same speed.','#b87333')}
${step(4,'Sleeve in, clutch closed','The sleeve locks the new gear, the clutch grips and the pull returns.','#6fd46a')}
</div>
<div class="try"><b>In the 3D view:</b> X-ray is on and the car is accelerating to 100 km/h. Watch the clutch open and the yellow sleeves slide with nobody touching them. Use the 1 to 5 buttons in the drive panel to ask for a gear yourself, or press <b>Auto</b> to hand it back.</div>
<h4>Compare the five gears</h4>`},
t3:{t:'Engine and gearbox working together',body:T3TOP('The engine makes the power; the gearbox decides at what engine speed. Here\'s how they cooperate, from the simple idea down to a single gear change.','Stopped in A'),
levels:[
{t:'1 · Simple picture',h:`<p>Think of the engine as a cyclist. It has a narrow range of pedalling speeds where it's strong and efficient, and it can't go from standstill to 100 km/h in one gear. An AMT is a bike with five gears and an electronic shifter.</p>
<p>As on a bike, you have to stop pushing for a moment while the gear changes. Other automatics hide that moment. This one doesn't.</p>
<p>So the engine decides <b>how much</b> power is available; the gearbox decides <b>at what engine speed</b> you get it.</p>`},
{t:'2 · Mechanics',h:M.lessons.t3.levels[1].h},
{t:'3 · Inside one gear change',h:`<p>A change from 2nd to 3rd follows a fixed order, all run by the computer:</p>
<div class="steps">
${step('a','Ease the engine','The ECU closes the throttle, even if your foot stays down.','#4da3ff')}
${step('b','Open the clutch','The actuator pushes the release bearing. The drive stops here.','#ffc94a')}
${step('c','Out of 2nd, into 3rd','The fork moves one sleeve to the middle and another across. The synchro ring matches the speeds.','#b87333')}
${step('d','Close the clutch','Quickly to the bite point, then gently through it. This step decides how smooth it feels.','#f2c01c')}
${step('e','Bring the torque back','The ECU opens the throttle again and the car pulls in 3rd.','#6fd46a')}
</div>${SIMNOTE}`}]},
o3:{t:'Driving an AMT well',parts:['transmission','clutch','amtActuator','gearSelector'],
body:O3TOP('Drive it like a manual without the pedal, and it becomes a lot smoother.','engine rpm, gear and clutch')+`
<div class="steps">
${step(1,'Ease off as it changes','A slight lift at each up-change hides the pause and stops the nod.','#ff8a3d')}
${step(2,'Don\'t hold a hill with the throttle','It slips the clutch and overheats it. Use the brake or parking brake, then pull away decisively.','#ff7aa8')}
${step(3,'Expect some roll-back','Without a hill-hold feature the car may roll back slightly on a slope. Use the parking brake to start.','#ffc94a')}
${step(4,'Plan your overtakes','Select a lower gear in M before you pull out, so the change doesn\'t come halfway past.','#7bd66b')}
${step(5,'Stop before selecting reverse','Come to a complete stop with your foot on the brake, and wait for R to show on the display.','#f472d0')}
${FLOOD}
${step(7,'Engine-brake downhill','Use M to hold a lower gear on a long descent so the brakes stay cool.','#8a9099')}
${step(8,'Parking','There may be no P. Put the parking brake on fully and follow the owner\'s manual on leaving it in gear.','#c9ced6')}
</div>`}
},
more:{t1:[['Teaching a computer to use a clutch',`<p>A driver feels the bite point through foot and seat. The computer compares engine speed with input-shaft speed many times a second and adjusts the clutch until they meet. It stores the position where the grip begins and updates it as the disc wears.</p>`],M.more.t1[1]],l14:M.more.l14,
o3:[['Why it nods and others don\'t',`<p>During the pause the car is coasting. If it was accelerating hard, that push disappears suddenly and you lean forward, then back when it returns. At light throttle there's little push to lose, so there's little to feel. That's why easing off helps so much.</p>`],M.more.o3[1]]},
edit:[...selfShift('a 5-speed automated manual gearbox','Automated manual gearbox','gearbox oil'),
['P.pedals','because the torque converter does that job','because an actuator works the clutch'],['P.pedals','The torque converter does that job automatically','An actuator works the clutch automatically'],['P.pedals','The torque converter lets the engine keep turning while the car is stopped, so no clutch pedal is needed.','There is still a clutch, but an actuator opens it when the car stops and at every gear change.'],['P.pedals','in an automatic.','in a two-pedal car.'],
['P.starter','In an automatic like this car\'s CVT, the starter only works in P or N, so the car can\'t lurch forward as it starts.','With an automated manual, the starter usually works only in N with the brake pressed, so the car can\'t lurch forward as it starts.'],['P.starter','Why will this CVT car only start in P or N?','Why will an automated manual usually start only in N?'],
['MORE.st','selector in P.','selector in N.'],['MORE.l19','revving in P will','revving in neutral will'],
['TREES','On an automatic it can also be the selector not fully in P.','With an automated manual it can also be the selector not in N, or the brake not pressed.'],['TREES','Make sure the selector is fully in P, or try starting in N.','Select N, press the brake pedal firmly and try again.'],
['USED','The CVT pulls away smoothly, without judder or whine','The gearbox pulls away without judder and selects every gear without a crunch or a warning light'],
['USED','On gentle acceleration the revs don\'t flare without the car speeding up (slipping)','Accelerating hard in a high gear, the revs don\'t rise without the car speeding up (a slipping clutch)'],
M.edit.find(e=>e[1]==='A CVT never needs its fluid changed.').map((x,i)=>i===2?'An automated manual gearbox never needs an oil change.':x),M.edit.find(e=>e[1].startsWith('CVT fluid wears'))]
}}

/* The CVT text as written, copied before anything is changed. */
const BASE=JSON.stringify({PARTS,LESSONS,SCN,MORE,TREES,USED,MYTHS,SYMPT});
function useText(id){
  const B=BOX[id],C=JSON.parse(BASE),D=JSON.parse(BASE),TOPS={P:Object.fromEntries(C.PARTS.map(p=>[p.id,p])),L:Object.fromEntries(C.LESSONS.map(l=>[l.id,l])),MORE:C.MORE,TREES:C,USED:C,MYTHS:C};
  /* part ids of another transmission, wherever they're listed */
  const ids=o=>{if(Array.isArray(o)){for(let i=o.length-1;i>=0;i--){const s=B.swap[o[i]];if(typeof o[i]==='string'&&s)o.splice(i,1,...s);else ids(o[i])}}else if(o&&typeof o==='object')for(const k in o)ids(o[k])};
  const one=rows=>rows.forEach(r=>{if(B.swap[r[r.length-1]])r[r.length-1]=B.swap[r[r.length-1]][0]});
  const put=(o,k,a,b)=>{let n=0;const w=(o,k)=>{const v=o[k];if(typeof v==='string'){if(v.includes(a)){o[k]=v.split(a).join(b);n++}}else if(v&&typeof v==='object')for(const j in v)w(v,j)};w(o,k);return n};
  if(B.swap){one(C.SYMPT);C.USED.forEach(([,r])=>one(r));ids(C.TREES);C.LESSONS.forEach(l=>{ids(l.scene);ids(l.parts)})}
  for(const [w,a,b] of B.edit||[]){const [t,k]=w.split('.'),n=k?put(TOPS[t],k,a,b):put(C,t,a,b);if(!n)console.error('gearboxes.js: "'+a+'" not found in '+w)}
  for(const k in B.parts||{})Object.assign(TOPS.P[k],B.parts[k],B.parts[k].i?{i:Object.assign({},TOPS.P[k].i,B.parts[k].i)}:{});
  for(const k in B.lessons||{})Object.assign(TOPS.L[k],JSON.parse(JSON.stringify(B.lessons[k])));
  Object.assign(C.SCN,B.scn);Object.assign(C.MORE,B.more);
  if(B.lessons)C.LESSONS.forEach(l=>{l.body=l.body.replace('@gentle',C.SCN.gentle[1])});
  /* Questions that changed keep their own saved answers, so one car's answer never shows on the other's question. */
  const J=JSON.stringify,tag='@'+id;D.PARTS.forEach(p=>{if(J(p.q)!==J(TOPS.P[p.id].q))TOPS.P[p.id].qk=tag});
  C.MYTHS.forEach((m,i)=>{if(J(m)!==J(D.MYTHS[i]))m[3]=tag});C.USED.forEach(([,r],s)=>r.forEach((x,i)=>{if(x[0]!==D.USED[s][1][i][0])x[3]=tag}));
  const list=[];C.PARTS.forEach(p=>{if(B.swap&&B.swap[p.id])return;list.push(p);if(p.id==='transmission')list.push(...(B.add?JSON.parse(J(B.add)).map(a=>Object.assign(a,{qk:tag})):[]))});
  PARTS.length=0;PARTS.push(...list);for(const k in P)delete P[k];PARTS.forEach(p=>{P[p.id]=p});
  const fill=(o,n)=>{if(Array.isArray(o)){o.length=0;o.push(...n)}else{for(const k in o)delete o[k];Object.assign(o,n)}};
  fill(SCN,C.SCN);fill(MORE,C.MORE);fill(TREES,C.TREES);fill(USED,C.USED);fill(MYTHS,C.MYTHS);fill(SYMPT,C.SYMPT);
  LESSONS.forEach((l,i)=>fill(l,C.LESSONS[i]))}
