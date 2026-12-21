'use strict';
/* Course content: systems, parts, lessons. */
const $=s=>document.querySelector(s);
/* ---------------- Systems ---------------- */
const SYS={
  core:{n:'Engine core',c:'#c9ced6'},
  air:{n:'Air intake',c:'#5fb4ff'},
  fuel:{n:'Fuel',c:'#ffb347'},
  ignition:{n:'Ignition',c:'#ffe14d'},
  cooling:{n:'Cooling',c:'#3fd1c7'},
  oil:{n:'Lubrication',c:'#e0a84a'},
  exhaust:{n:'Exhaust',c:'#ff6b4a'},
  electrical:{n:'Electrical',c:'#b58cff'},
  drivetrain:{n:'Drivetrain',c:'#7bd66b'},
  chassis:{n:'Brakes & chassis',c:'#ff7aa8'},
  comfort:{n:'Comfort',c:'#8fa3ff'},
  sensors:{n:'Sensors',c:'#f472d0'},
  safety:{n:'Safety',c:'#a3e635'}
};
const SYS2FLOW={air:'air',fuel:'fuel',exhaust:'exhaust',cooling:'coolant',oil:'oil',electrical:'electric',chassis:'brake',comfort:'cabin'};

/* ---------------- Part content ---------------- */
const PARTS=[
{id:'engineBlock',name:'Engine block',sys:'core',tag:'The engine\'s backbone: a solid metal casting that holds the cylinders.',
b:'The block is the big, heavy metal chunk at the heart of the engine. Inside it are four round tubes called cylinders, where fuel is burned. Almost everything else in the engine bolts onto it.',
h:'Each cylinder is a precisely machined bore that a piston slides up and down in. Below the cylinders, the crankshaft spins in bearings in the lower part of the block. Passages cast into the metal carry coolant around the cylinders (the "water jacket") and oil to the bearings, so the block is also plumbing for two fluids that must never mix.',
d:'L-series blocks like this one are aluminium alloy, which is light and spreads heat well, with harder iron liners in the cylinders to resist wear. The block has to survive combustion pressure trying to lift the head off and push the crankshaft out of the bottom, thousands of times a minute, while staying true to within hundredths of a millimetre.',
c:'This car\'s block has 4 cylinders in a line. Each is 73 mm across (the bore) and each piston travels 89.4 mm (the stroke). Four cylinders × about 374 cc each = 1,497 cc, which is where "1.5 litre" comes from.',
k:'The block itself rarely fails. What you watch is its seals: oil spots under the car, or a thick milky "mayonnaise" under the oil cap together with coolant loss, which can mean coolant is getting into the oil (often a failed head gasket).',
q:{q:'What does "1.5 litre" on this car\'s engine actually measure?',o:['The total volume swept by all four pistons','How much oil the engine holds','How much fuel it burns per 10 km'],e:'Displacement is the volume each piston sweeps from bottom to top, added across all cylinders: 4 × ~374 cc ≈ 1,497 cc. (This car\'s engine holds about 3.6 L of oil, a coincidence.)'}},

{id:'cylinderHead',name:'Cylinder head',sys:'core',tag:'The lid on top of the cylinders, where breathing and burning happen.',
b:'The cylinder head sits on top of the block like a lid. It closes off the top of each cylinder and contains the "doors" (valves) that let air in and exhaust out.',
h:'Each cylinder\'s combustion chamber is shaped into the underside of the head. Air comes in through intake ports on one side, exhaust leaves through ports on the other. The valves, the camshaft that opens them and the spark plugs all live in the head. A thin multi-layer head gasket seals the joint between head and block against combustion pressure, coolant and oil.',
d:'Head design decides how well an engine breathes. Port shape, valve size and chamber shape control how the air swirls and how fast the flame spreads. Quick, even burning lets the engine use a higher compression ratio without "knock" (the mixture exploding on its own instead of burning smoothly), and higher compression is where efficiency comes from.',
c:'This car has a 16-valve head: 4 valves per cylinder (2 intake, 2 exhaust), all worked by a single camshaft (SOHC). The compression ratio is 10.3:1: the mixture is squeezed to about a tenth of its volume before the spark.',
k:'Overheating is the head\'s worst enemy. It can warp the aluminium so the head gasket no longer seals. Warning signs: white, sweet-smelling exhaust smoke, coolant vanishing with no visible leak, or overheating that keeps coming back.',
q:{q:'Why does a badly overheated engine often need head-gasket work?',o:['Heat can warp the head so the gasket no longer seals','Heat melts the spark plugs','The camshaft expands and jams'],e:'Aluminium expands and can distort when it gets too hot. Once the head isn\'t perfectly flat, the gasket can\'t seal combustion gas, coolant and oil apart.'}},

{id:'valveCover',name:'Valve cover',sys:'core',tag:'The top lid that keeps oil in and dirt out.',
b:'The valve cover (some makers call it the head cover) is the top of the engine and the first thing you see when you open the bonnet. It\'s a lid over the camshaft and valve gear.',
h:'Underneath, the valve gear is constantly sprayed with oil, and the cover seals it in with a rubber gasket. It also carries the oil filler cap, and the ignition coils plug down through it into the spark plugs. A breather system (PCV) draws oily vapour out from in here and feeds it back into the intake to be burned, instead of venting it to the air.',
d:'PCV means positive crankcase ventilation. A little combustion gas always slips past the piston rings into the crankcase ("blow-by"). Left there, it would build pressure that pushes oil out of the seals, and its acids would degrade the oil. Intake vacuum pulls it through a one-way PCV valve back into the intake manifold.',
c:'On this car, this is the long cover on top of the engine with the i-VTEC branding. The four ignition coils sit in a row along its centre.',
k:'An oily film around the edges means the gasket is seeping. It\'s a cheap fix, but oil dripping onto the hot exhaust can smell burnt and smoke.',
q:{q:'What is "blow-by"?',o:['Combustion gas that slips past the piston rings','Air blowing through the radiator','Fuel leaking from an injector'],e:'Piston rings seal very well but not perfectly. The gas that escapes past them into the crankcase is blow-by, and the PCV system routes it back into the intake.'}},

{id:'timingChain',name:'Timing chain & cover',sys:'core',tag:'Keeps the valves in perfect step with the pistons.',
b:'The timing chain links the crankshaft at the bottom of the engine to the camshaft at the top, so the valves open and close at exactly the right moment relative to the pistons.',
h:'A sprocket on the crankshaft drives a larger sprocket on the camshaft through a chain, like a bicycle chain. The cam sprocket has twice as many teeth, so the camshaft turns once for every two crankshaft turns. That\'s exactly right for the four-stroke cycle, where each valve opens once every two revolutions. A tensioner (pushed by oil pressure) and guides keep the chain tight and quiet.',
d:'If the timing slips even one tooth, the engine runs badly. In many engines the valves and pistons use the same space at different moments, so a broken chain can make them collide. Chains run in oil behind a cover and normally last far longer than rubber timing belts, which need scheduled replacement.',
c:'This car\'s L-series engine uses a chain, not a belt, so there\'s no timing-belt replacement on its schedule. It sits behind the metal cover at the same end as the drive belt. Turn on X-ray to see it.',
k:'A rattle for a second or two right after a cold start can point to a worn chain tensioner. Regular oil changes keep the chain and tensioner healthy.',
q:{q:'How far does the camshaft turn for each full turn of the crankshaft?',o:['Half a turn','One full turn','Two full turns'],e:'Each valve opens once per four-stroke cycle, and the cycle takes two crankshaft revolutions, so the camshaft runs at half crank speed.'}},

{id:'accessoryBelt',name:'Drive belt & pulleys',sys:'core',tag:'One rubber belt that drives the alternator, water pump and AC.',
b:'The drive belt (also called the serpentine belt) is a ribbed rubber belt on the end of the engine. The spinning crankshaft drives it, and it turns the alternator, the water pump and the AC compressor.',
h:'A pulley on the nose of the crankshaft pulls the belt around. Each accessory has its own pulley, and a smaller pulley spins faster. A spring-loaded tensioner keeps the belt tight without manual adjustment, and the ribs give lots of grip so it doesn\'t slip under load.',
d:'Every accessory takes some engine power. The AC compressor takes the most, which is why a small engine feels a little slower with the AC on, and why the engine idles slightly higher when the AC kicks in.',
c:'Press "Run engine" and watch the pulleys: the alternator\'s small pulley spins much faster than the big crankshaft pulley driving it.',
k:'A squeal on cold starts or when you switch the AC on usually means a worn or loose belt. Cracks across the ribs mean it\'s time to replace it. If it snaps, the battery light comes on and the engine can overheat, because the water pump stops too.',
q:{q:'The battery light comes on and the temperature gauge starts climbing. What single part could cause both?',o:['A snapped drive belt','A blown headlight fuse','A dirty air filter'],e:'The belt drives both the alternator (charging) and the water pump (coolant flow). Lose the belt and you lose both at once.'}},

{id:'pistons',name:'Pistons & connecting rods',sys:'core',internal:true,tag:'Turn the force of burning fuel into motion.',
b:'A piston is a metal plug that slides up and down inside a cylinder. When the fuel-air mixture burns above it, the pressure shoves it down hard. A connecting rod links each piston to the crankshaft.',
h:'Rings around each piston seal it against the cylinder wall. The top rings hold in combustion pressure, and the bottom ring scrapes oil off the wall so it isn\'t burned. The connecting rod pivots on a pin inside the piston and wraps around the crankshaft at the bottom, turning the straight push into rotation, just like your leg pushing a bicycle pedal round.',
d:'At this car\'s peak power (6,600 rpm), each piston stops and reverses 220 times a second, averaging nearly 20 metres per second. That\'s why pistons are made of light aluminium alloy. This car has a long-stroke engine (89.4 mm stroke vs 73 mm bore), which favours strong low- and mid-range pull over very high revs.',
c:'Watch the four pistons in X-ray mode: pistons 1 and 4 always move together, and so do 2 and 3, but each pair is on a different stroke.',
k:'Worn rings show up as blue-grey exhaust smoke and the engine using oil between services. Gentle driving until warm and on-time oil changes keep rings and cylinder walls healthy.',
q:{q:'What does the bottom piston ring mainly do?',o:['Scrapes oil off the cylinder wall','Holds the spark plug in place','Pumps coolant around the cylinder'],e:'The lowest ring is the oil-control ring. It leaves just a thin film for lubrication and scrapes the rest back down, so oil isn\'t burned in the chamber.'}},

{id:'crankshaft',name:'Crankshaft',sys:'core',internal:true,tag:'Turns up-and-down motion into rotation.',
b:'The crankshaft runs along the bottom of the engine. Its offset sections ("throws") are pushed around by the connecting rods, turning the pistons\' up-and-down motion into a spinning shaft. That spin is the engine\'s output.',
h:'Each throw is offset from the shaft\'s centre by half the stroke. Heavy counterweights opposite each throw balance the spinning mass. One end drives the timing chain and the drive belt. The other end has a flywheel (or flexplate) that connects to the transmission.',
d:'In an inline-four, throws 1 and 4 point one way and 2 and 3 point the other. With the firing order 1-3-4-2, a cylinder fires every half-turn, giving evenly spaced power pulses. The shaft spins on oil-film bearings: when healthy, the metal rides on a thin layer of pressurised oil and never actually touches.',
c:'This car\'s crank throws are offset 44.7 mm from its centre, half of the 89.4 mm stroke.',
k:'A deep knock that speeds up with engine rpm ("rod knock") means bearing wear, usually from running short of oil. It\'s serious: stop driving and get it checked.',
q:{q:'In this car\'s four-cylinder engine, how often does one of the cylinders fire?',o:['Every half-turn of the crankshaft','Every full turn','Every four turns'],e:'Each cylinder fires once every two turns. With four cylinders evenly staggered (1-3-4-2), that gives a power stroke every half-turn.'}},

{id:'valves',name:'Valves',sys:'core',internal:true,tag:'The doors that let air in and exhaust out.',
b:'Valves are mushroom-shaped metal doors in the cylinder head. Intake valves open to let fresh air and fuel in. Exhaust valves open to let burned gas out. Springs snap them shut.',
h:'Each valve\'s head seals against a hardened seat. Lobes on the camshaft push the valves open (through rocker arms on this car\'s engine), and strong springs close them. They follow a precise rhythm: intake opens for the intake stroke, both stay shut for compression and power, and exhaust opens for the exhaust stroke.',
d:'Exhaust valves run red-hot and are cooled mainly through their seats and stems. Around the top of the exhaust stroke, engineers let the intake and exhaust valves overlap briefly: the outgoing exhaust helps pull the fresh charge in. Changing that timing is exactly what systems like VTEC exploit.',
c:'16 valves in total: each cylinder has 2 intake valves (blue in the X-ray) and 2 exhaust valves (orange).',
k:'Engines like this one have valve clearances that need checking or adjusting at intervals. A light ticking from the top of the engine can mean it\'s due. The service schedule in the owner\'s manual has the interval.',
q:{q:'During which two strokes are all the valves closed?',o:['Compression and power','Intake and exhaust','Exhaust and intake'],e:'The chamber has to be sealed to squeeze the mixture and to use the burning gas\'s pressure, so both valves stay shut for compression and power.'}},

{id:'camshaft',name:'Camshaft & i-VTEC',sys:'core',internal:true,tag:'The shaft that times every valve, plus the trick that gives this engine two personalities.',
b:'The camshaft runs along the top of the engine. It has egg-shaped bumps called lobes. As it turns, each lobe pushes a valve open and then lets it close. This car\'s engine has one camshaft (SOHC) working all 16 valves through rocker arms.',
h:'The timing chain drives the cam at half crankshaft speed. Each lobe\'s shape sets how far a valve opens (lift), how long it stays open (duration) and when. One fixed shape is always a compromise: gentle profiles suit low-speed economy, aggressive ones suit high-rpm power.',
d:'VTEC (Variable valve Timing and lift Electronic Control) gets around that compromise. The camshaft carries extra lobes for the intake valves. At low engine speed the rocker arms follow mild lobes for smooth, efficient running; on SOHC engines like this one, one of each cylinder\'s two intake valves typically barely opens, which swirls the mixture so it burns well. When the ECU wants more power, it sends oil pressure to slide small pins that lock the rocker arms together, so the valves follow the bigger profile and the engine breathes deeper.',
c:'The i-VTEC badge on this car\'s engine refers to this system. The "i" means it\'s integrated with the ECU\'s intelligent control.',
k:'VTEC is switched by oil pressure, so it depends on clean oil at the right level. Another reason on-time oil changes matter on this engine.',
q:{q:'What physically switches VTEC on?',o:['Oil pressure locks the rocker arms together','A second, smaller engine starts','A turbocharger spins up'],e:'The ECU opens a solenoid that sends oil pressure to small pins in the rocker arms. The pins slide across and lock the arms together onto the bigger cam lobe.'}},

{id:'airBox',name:'Air filter box',sys:'air',tag:'Cleans every breath of air before it enters the engine.',
b:'The engine needs huge amounts of air. The air filter box holds a paper filter that catches dust and grit before they can get inside and scratch the cylinders.',
h:'Air is drawn in through a snorkel near the front of the car, passes through a pleated paper element in the box, then goes on to the throttle body. The pleats pack a large surface area into a small space, so the filter traps fine dust without choking the airflow.',
d:'Petrol burns completely with about 14.7 kg of air for every 1 kg of fuel. Because air is so light, that works out to roughly 9,000 litres of air for every litre of petrol, about the volume of a small room. Any dust in that air would act like sandpaper inside the engine.',
c:'On this car the box sits above the transmission side of the engine bay. Indian roads are dusty, so this filter clogs faster than in cleaner climates.',
k:'Have it checked at every service and replaced when it\'s grey and clogged, sooner if you drive on dusty roads (the service booklet has the interval). A choked filter dulls acceleration.',
q:{q:'Roughly how much air does it take to burn one litre of petrol?',o:['About 9,000 litres','About 15 litres','About 100 litres'],e:'The ideal ratio is about 14.7:1 by weight. Air is so much lighter than petrol that by volume it\'s around 9,000 litres per litre of fuel.'}},

{id:'throttleBody',name:'Throttle body',sys:'air',tag:'The engine\'s air valve, controlled by the accelerator pedal.',
b:'The throttle body is a tube with a round flap (a butterfly valve) inside. Pressing the accelerator opens the flap and lets more air in. More air lets the engine burn more fuel, which means more power.',
h:'This is a key idea: in a petrol engine you don\'t directly control the fuel, you control the air. The ECU measures how much air is going in and adds the matching amount of fuel. On many modern cars the pedal isn\'t linked by a cable at all: a sensor reads the pedal and an electric motor moves the flap ("drive-by-wire").',
d:'When the flap is nearly closed, the pistons suck against a restriction, which creates vacuum in the intake manifold. That vacuum is useful (the brake booster runs on it), but pumping against it wastes energy, one reason petrol engines are least efficient at light loads. The ECU also manages idle speed here, nudging the airflow to keep the engine ticking over steadily.',
c:'Find it where the big rubber air duct from the filter box meets the intake manifold.',
k:'Carbon build-up on the flap can cause a rough or "hunting" idle. Cleaning the throttle body is a routine service job.',
q:{q:'In a petrol engine, what does the accelerator pedal directly control?',o:['How much air goes in','How much fuel is injected','How fast the crankshaft spins'],e:'The pedal controls airflow through the throttle. The ECU then injects the right amount of fuel to match that air.'}},

{id:'intakeManifold',name:'Intake manifold',sys:'air',tag:'Shares the incoming air evenly between the four cylinders.',
b:'The intake manifold is a set of pipes (runners) branching from one chamber to each cylinder\'s intake port, like a tree with four branches.',
h:'Air from the throttle body fills a central chamber called the plenum. Each runner then carries air to one cylinder. Equal runner lengths help every cylinder get the same amount of air, so all four make the same power.',
d:'Air has inertia. Runner length can be tuned so pressure waves bouncing in the pipe arrive at the valve just as it opens, packing in a little extra air at certain rpm. Many modern manifolds are moulded plastic: lighter than metal, and cooler, which keeps the incoming air dense. A pressure sensor on the manifold helps the ECU work out how much air is going in.',
c:'On this car the fuel injectors sit at the ends of these runners, spraying fuel just before the intake valves (multi-point injection).',
k:'A cracked hose or leaking gasket lets in air the ECU didn\'t measure. Expect a rough idle, a hissing sound and possibly a check-engine light.',
q:{q:'Why does an air leak after the throttle cause a rough idle?',o:['The ECU didn\'t measure that air, so the mixture runs lean','Leaking air shuts off the fuel pump','It overcools the spark plugs'],e:'The ECU adds fuel for the air it can measure. Extra, unmeasured air means too little fuel for the air present, a lean mixture, so the engine stumbles.'}},

{id:'fuelRail',name:'Fuel rail & injectors',sys:'fuel',tag:'Delivers precise squirts of petrol into each cylinder\'s air.',
b:'Petrol is pumped from the tank at the back of the car to a metal pipe on the engine called the fuel rail. Four injectors, tiny electrically controlled nozzles, spray a fine mist of fuel into the air entering each cylinder.',
h:'An injector is an electric valve. When the ECU sends a pulse of current, it snaps open for a few thousandths of a second. The longer the pulse, the more fuel. The ECU recalculates that pulse for every single intake stroke, based on airflow, temperature, throttle and oxygen-sensor feedback.',
d:'Fuel pressure in the rail is held steady, so open-time alone sets the amount. The fine spray matters: small droplets evaporate quickly and mix evenly with the air, giving clean, complete burning. Direct-injection engines spray straight into the cylinder at much higher pressure; this car sprays into the intake port instead, a simpler design that also keeps the intake valves washed clean.',
c:'This car has multi-point injection: one injector per cylinder, spraying into the intake port. The fuel pump sits inside the 40-litre fuel tank at the rear.',
k:'Injector trouble shows up as misfires, a rough idle or a fuel smell. The faint hum from the back for a couple of seconds when you switch on the ignition is the fuel pump priming, which is normal.',
q:{q:'How does the ECU make an injector deliver more fuel?',o:['It holds the injector open longer','It raises the battery voltage','It spins the fuel pump faster'],e:'With rail pressure held steady, the amount of fuel depends on how long the injector is open, called the pulse width.'}},

{id:'ignitionCoils',name:'Ignition coils & spark plugs',sys:'ignition',tag:'Turn 12 volts into a spark strong enough to light the mixture.',
b:'Each cylinder has a spark plug screwed into the head, with an ignition coil sitting on top of it. At exactly the right moment, the coil fires a spark across the plug\'s tip to light the compressed fuel-air mixture.',
h:'A coil is a transformer: a few hundred turns of thick wire wrapped around tens of thousands of turns of thin wire. The ECU switches 12 V through the thick winding to build a magnetic field, then cuts it suddenly. The collapsing field induces tens of thousands of volts in the thin winding, enough to jump the tiny gap at the plug\'s tip.',
d:'The flame takes time to spread, so the spark fires slightly before the piston reaches the top ("ignition advance"), with more advance at higher rpm. Too early and the mixture can detonate violently ("knock"); a knock sensor on the block listens for it and the ECU backs the timing off. At 3,000 rpm each cylinder fires 25 times a second, 100 sparks a second across all four.',
c:'This car uses coil-on-plug ignition: four separate coils in a row on top of the engine, with no distributor or plug leads. Turn on X-ray to see the plugs and their sparks.',
k:'A misfiring cylinder feels like a shudder or stumble, often with a flashing check-engine light. Get it seen promptly: unburned fuel can overheat the catalytic converter. Replace plugs at the interval in the owner\'s manual.',
q:{q:'Why does the spark fire slightly before the piston reaches the top?',o:['The flame needs time to spread','To push the piston down faster on the way up','To cool the cylinder walls'],e:'Burning isn\'t instant. Firing a little early means peak pressure arrives just after the top, right when it can push the piston down most effectively.'}},

{id:'radiator',name:'Radiator',sys:'cooling',tag:'Dumps engine heat into the air flowing through the grille.',
b:'Only around a quarter to a third of petrol\'s energy ends up moving the car; most of the rest becomes heat. The radiator gets rid of it. Hot coolant from the engine flows through thin tubes, and air passing between them carries the heat away.',
h:'Coolant travels through dozens of flat tubes lined with thin aluminium fins, entering hot and leaving cooler. The fins massively increase the surface touching the air. At speed, air rushes in through the grille; in traffic, electric fans pull it through.',
d:'The radiator cap keeps the system under pressure, which raises the coolant\'s boiling point well above 100 °C, so the engine can run at its efficient temperature (around 90 °C) without boiling. In front of the radiator sits a similar-looking unit, the AC condenser, which dumps heat taken out of the cabin.',
c:'This car uses a blue, pre-mixed Type 2 coolant. The whole system holds about 4 litres.',
k:'Never open the radiator cap when the engine is hot: pressurised coolant can spray out and scald you. If the temperature gauge climbs toward H, pull over safely and switch off. Bugs and debris packed into the fins reduce cooling.',
q:{q:'Why is the cooling system kept under pressure?',o:['Pressure raises the coolant\'s boiling point','It pushes coolant to the heater faster','It keeps air out of the fuel tank'],e:'Like a pressure cooker, higher pressure means a higher boiling point. That lets the engine run hot enough to be efficient without the coolant boiling.'}},

{id:'fans',name:'Cooling fans',sys:'cooling',tag:'Pull air through the radiator when the car is slow or stopped.',
b:'Behind the radiator are electric fans. When you\'re stuck in traffic with no air rushing through the grille, they switch on to keep the engine cool.',
h:'The ECU watches coolant temperature. Past a set point, it switches the fans on through a relay; when things cool down, it switches them off. They also run when the AC is on, because the AC condenser needs airflow too.',
d:'Older cars drove a fan from the engine all the time, wasting power. Electric fans run only when needed, which saves fuel and lets a cold engine warm up faster.',
c:'This car has two fans side by side. Press "Run engine" to see them spin.',
k:'If the temperature climbs only in traffic but is fine on the highway, suspect the fans, their fuse or relay, or the temperature sensor.',
q:{q:'An engine overheats in traffic but is fine on the highway. Most likely culprit?',o:['The cooling fans aren\'t switching on','A clogged fuel filter','Worn brake pads'],e:'On the highway, air rams through the radiator on its own. In traffic, only the fans move air, so a fan fault shows up there first.'}},

{id:'coolantTank',name:'Coolant reservoir',sys:'cooling',tag:'The overflow bottle where you check and top up coolant.',
b:'This see-through plastic bottle holds extra coolant. It has MIN and MAX marks so you can see at a glance whether the level is right.',
h:'As coolant heats up it expands, and the extra flows out of the radiator into this bottle. As the engine cools and the coolant shrinks, it\'s drawn back in. So the radiator stays completely full, and the level you see moves up and down with temperature.',
d:'Coolant isn\'t just water. It\'s water mixed with glycol (antifreeze) plus corrosion inhibitors. Glycol raises the boiling point and lowers the freezing point; the inhibitors protect the aluminium engine and radiator from corrosion and scale. Plain water would boil sooner and slowly corrode the engine from inside.',
c:'Check it with the engine cold and the car on level ground. Top up with the coolant the maker specifies, not plain water. In this model, yellow marks the things you can check yourself.',
k:'Needing to top up repeatedly means there\'s a leak. Look for crusty blue or white residue on hoses, puddles, or a sweet smell after driving.',
q:{q:'When should you check the coolant reservoir level?',o:['Engine cold, car on level ground','Straight after a long drive','With the engine revving'],e:'Hot coolant has expanded, so the level reads high. Cold and level gives a true reading, and it keeps you away from hot, pressurised parts.'}},

{id:'hoses',name:'Water pump, thermostat & hoses',sys:'cooling',tag:'The pump and plumbing that keep coolant moving.',
b:'Coolant has to keep moving. A water pump pushes it around the engine, rubber hoses connect the engine to the radiator, and a thermostat acts like a valve deciding when coolant should go to the radiator.',
h:'The pump has a small impeller spun by the drive belt. When the engine is cold, the thermostat stays closed, so coolant circulates only inside the engine and warms it quickly. At around 80 to 90 °C a wax pellet in the thermostat melts and expands, opening the valve and sending hot coolant to the radiator.',
d:'A cold engine wears faster and burns fuel less efficiently, so warming up quickly matters. The cabin heater is a small radiator too: hot coolant flows through it and the blower pushes air across it, which is why the heater only blows hot once the engine has warmed up.',
c:'The upper hose carries hot coolant from the engine to the radiator; the lower hose returns cooled coolant to the pump.',
k:'Squeeze hoses when the engine is cold: they should feel firm, not soft, cracked or swollen. A thermostat stuck shut causes overheating; stuck open, the gauge stays low and mileage drops.',
q:{q:'What does the thermostat do when the engine is cold?',o:['Stays closed so the engine warms up quickly','Opens fully to cool the engine','Switches on the cooling fans'],e:'Closed, it keeps coolant inside the engine so it reaches working temperature fast. It only opens the path to the radiator once the engine is warm.'}},

{id:'oilPan',name:'Oil pan (sump)',sys:'oil',tag:'The oil reservoir at the bottom of the engine.',
b:'The oil pan, or sump, bolts to the bottom of the block and holds the engine oil. A drain plug at the bottom lets the old oil out at service time.',
h:'An oil pump draws oil from the pan through a mesh strainer and pushes it under pressure through passages to the crankshaft bearings, camshaft, valve gear and timing chain. The oil then drains back down into the pan to go round again, a continuous loop.',
d:'Oil does more than make things slippery. It holds moving metal parts apart on a microscopic film so they never actually touch, carries heat away from pistons and bearings, carries dirt and soot to the filter, and helps seal the piston rings. Without oil pressure, the bearings would be destroyed within moments.',
c:'This car holds about 3.6 litres of oil including the filter. Use the grade given in the owner\'s manual.',
k:'If the red oil-can warning light comes on while driving, stop safely and switch off as soon as you can: it means low oil pressure, and driving on can wreck the engine. Also watch for oil drips under the car.',
q:{q:'The red oil-can light comes on while you\'re driving. What should you do?',o:['Stop safely and switch off as soon as possible','Keep driving until the next service','Top up the coolant'],e:'That light means oil pressure has dropped. Without pressure the bearings lose their oil film, so every extra minute risks serious damage.'}},

{id:'oilFilter',name:'Oil filter',sys:'oil',tag:'Catches the dirt the oil picks up.',
b:'The oil filter is a small canister screwed onto the engine. All the oil passes through it to have metal particles, soot and dirt removed.',
h:'Inside is a pleated paper element. Oil flows in around the edge, through the paper and out through the centre. A bypass valve lets oil skip the filter if it ever clogs (dirty oil beats no oil), and a one-way valve keeps oil in the filter when the engine is off so pressure builds instantly at start-up.',
d:'Most engine wear happens in the first seconds after a cold start, before oil has fully circulated. That\'s why that one-way valve matters, and why it\'s better to drive gently for the first few minutes than to rev a cold engine.',
c:'It\'s replaced at every oil change on this car.',
k:'Change it with every oil change, using a genuine or good-quality equivalent. A cheap filter with weak valves can cost more in wear than it saves.',
q:{q:'Why does an oil filter have a bypass valve?',o:['So oil still flows if the filter clogs','To let water escape the engine','To switch between oil grades'],e:'If the element were completely blocked, the bypass opens so the engine still gets oil. Unfiltered oil is far less harmful than none.'}},

{id:'dipstick',name:'Oil dipstick',sys:'oil',tag:'How you check the engine oil, no tools needed.',
b:'The dipstick is a long, thin metal strip with a brightly coloured handle. Pull it out and it shows how much oil is in the sump.',
h:'Park on level ground and switch off for a few minutes so the oil drains back down. Pull the dipstick out, wipe it clean, push it fully back in, then pull it out again. The oil should sit between the two marks. Below the lower mark, top up through the filler cap a little at a time.',
d:'The colour tells a story. Fresh oil is amber; dark brown to black is normal after use. Milky or frothy oil can mean coolant contamination. Gritty oil is overdue for a change. Too much oil is also bad: the spinning crankshaft can whip it into foam.',
c:'On this car it\'s at the front of the engine with a brightly coloured loop handle (yellow in this model).',
k:'Check it every couple of weeks and before long trips. Needing frequent top-ups means the engine is burning or leaking oil.',
q:{q:'What\'s the right way to read the dipstick?',o:['Engine off a few minutes, level ground, wipe and re-dip','Engine running at idle','Straight after switching off, parked on a slope'],e:'Waiting lets the oil drain back to the sump, and level ground stops it pooling to one side. Wiping and re-dipping gives a clean, true line.'}},

{id:'oilCap',name:'Oil filler cap',sys:'oil',tag:'Where new oil goes in.',
b:'The oil filler cap on top of the valve cover is where you pour in engine oil. It usually has an oil-can symbol on it.',
h:'Oil poured in here runs down through the valve gear into the sump. Pour slowly, a little at a time, then wait and re-check the dipstick, because overfilling is easy.',
d:'Glance under the cap when you open it. A little light-brown residue can be normal with lots of very short trips (condensation), but thick, milky residue together with coolant loss can be a sign of head gasket failure.',
c:'On this car it sits on top of the head cover. Don\'t confuse it with the coolant or brake fluid caps: always read the symbol.',
k:'Make sure it\'s screwed back on firmly. A missing cap sprays oil around the engine bay.',
q:{q:'Where does oil go after you pour it into the filler?',o:['Down through the valve gear into the sump','Straight into the cylinders','Into the transmission'],e:'The filler opens into the top of the engine. Oil trickles down past the valve gear and collects in the sump, where the pump picks it up.'}},

{id:'exhaustManifold',name:'Exhaust manifold & heat shield',sys:'exhaust',tag:'Collects the hot exhaust gas from all four cylinders.',
b:'After burning, the gas has to leave. The exhaust manifold collects it from each cylinder\'s exhaust port and merges it into one pipe. It\'s covered by a shiny metal heat shield because it gets extremely hot.',
h:'When an exhaust valve opens, a pulse of gas at several hundred degrees rushes out. The manifold merges these pulses, in firing order 1-3-4-2, so they flow smoothly instead of fighting each other. An oxygen sensor just downstream measures the leftover oxygen, telling the ECU whether the mixture is rich or lean.',
d:'Under heavy load an exhaust manifold can glow red. The heat shield protects nearby hoses, wiring and plastics. Getting the catalytic converter hot quickly after a cold start is crucial for low emissions, so modern cars place the converter as close to the manifold as possible.',
c:'Positions in this model are simplified; on the real car, look for the ribbed metal shield on one face of the engine.',
k:'Never touch it after driving. A ticking that fades as the engine warms can be a cracked manifold or leaking gasket. A rattling heat shield is common and usually just needs a new clip or bolt.',
q:{q:'What does the oxygen sensor tell the ECU?',o:['Whether the mixture is rich or lean','How fast the car is going','The coolant temperature'],e:'Leftover oxygen in the exhaust shows whether there was too much air (lean) or too much fuel (rich). The ECU adjusts the injectors in real time.'}},

{id:'catConverter',name:'Catalytic converter',sys:'exhaust',tag:'A chemical filter that cleans up the exhaust.',
b:'The catalytic converter is a metal can in the exhaust. Inside is a honeycomb coated with precious metals that turn the most harmful exhaust gases into much less harmful ones.',
h:'Its "three-way" catalyst does three jobs at once: carbon monoxide becomes carbon dioxide, unburned fuel becomes carbon dioxide and water, and nitrogen oxides become plain nitrogen. A catalyst speeds up a reaction without being used up, so it keeps working for years.',
d:'It only works properly when hot (a few hundred degrees) and when the mixture is kept very close to the ideal 14.7:1, which is why the ECU constantly nudges the mixture slightly rich and slightly lean using oxygen-sensor feedback. A second oxygen sensor after the converter checks it\'s doing its job. The coating uses platinum, palladium and rhodium.',
c:'On this car it sits close to the exhaust manifold, so it heats up quickly after a cold start.',
k:'A rotten-egg smell, rattling from underneath or a loss of power can point to a failing converter. The main killer is misfires: unburned fuel ignites inside the converter and overheats it, so fix misfires quickly.',
q:{q:'What usually destroys a catalytic converter?',o:['Unburned fuel from misfires overheating it','Driving through heavy rain','Using the AC a lot'],e:'Raw fuel from a misfiring cylinder burns inside the honeycomb and can melt it. That\'s why a flashing check-engine light needs prompt attention.'}},

{id:'battery',name:'Battery',sys:'electrical',tag:'Stores electricity to start the engine and run electronics when it\'s off.',
b:'The battery is a 12-volt box that stores electrical energy. Its main job is to power the starter motor to start the engine. Once the engine is running, the alternator takes over powering the car and recharges the battery.',
h:'Inside are six cells of about 2.1 V each, made of lead plates in diluted sulphuric acid. Discharging turns the plates into lead sulphate and releases electricity; charging reverses it. The positive (+, red) and negative (−, black) terminals connect it to the car. The negative is bolted to the car\'s metal body, which acts as the return path for every circuit.',
d:'Starting takes a huge burst of current, well over 100 amps for a second or two. Age, deep discharges and heat all reduce a battery\'s ability to deliver it. In hot climates, heat is a bigger battery killer than cold, because it speeds up internal corrosion. Most car batteries last a few years.',
c:'This car\'s battery sits at the front of the engine bay, on the side opposite the engine, next to the fuse box.',
k:'Signs of a weak battery: slow cranking, clicking when you try to start, dim lights at start-up. Keep the terminals clean and tight; white or green crust can be cleaned off. Follow the owner\'s manual if you ever jump-start.',
q:{q:'Once the engine is running, what powers the car\'s electrics?',o:['The alternator','The battery alone','The starter motor'],e:'The belt-driven alternator supplies everything while the engine runs and tops the battery back up.'}},

{id:'alternator',name:'Alternator',sys:'electrical',tag:'The car\'s generator: charges the battery while the engine runs.',
b:'The alternator is a small generator driven by the drive belt. While the engine runs, it produces electricity for the lights, AC blower, infotainment and ECU, and recharges the battery.',
h:'Inside, a spinning electromagnet (the rotor) sweeps past fixed copper windings (the stator), producing alternating current. Diodes convert it to the direct current the car uses, and a regulator holds the output around 13.5 to 14.5 V, enough to charge a 12 V battery without overcharging it.',
d:'Electricity isn\'t free: the more you draw, the harder the alternator is to turn and the more fuel the engine burns. Many modern cars vary alternator output, charging harder when you lift off the throttle and easing off when you accelerate, to save fuel.',
c:'On this car it\'s driven by the belt at the end of the engine. In "Run engine" mode, see how its small pulley spins faster than the crankshaft pulley.',
k:'A battery-shaped warning light while driving means the alternator isn\'t charging, and you\'re running on battery alone. Head somewhere safe soon. A whine that rises with engine speed can be failing alternator bearings.',
q:{q:'The battery light comes on while you\'re driving. What does it usually mean?',o:['The alternator isn\'t charging','The battery is overcharged','The headlights are on'],e:'The light watches the charging system. It means the alternator (or its belt) has stopped supplying power, so the battery is draining.'}},

{id:'starter',name:'Starter motor',sys:'electrical',tag:'A powerful electric motor that cranks the engine to life.',
b:'An engine can\'t start itself; it has to be turning before combustion can take over. The starter motor spins it when you press the start button or turn the key.',
h:'When you start the car, a solenoid on the starter does two things: it pushes a small gear (the pinion) out to mesh with the big toothed ring on the engine\'s flywheel, and it closes a heavy switch that sends battery power to the motor. The motor spins the engine at a few hundred rpm until it fires, then the pinion pulls back.',
d:'It\'s one of the highest-current devices in the car, drawing well over 100 amps, which is why its cable is so thick. In an automatic like this car\'s CVT, the starter only works in P or N, so the car can\'t lurch forward as it starts.',
c:'It\'s mounted low, where the engine and transmission join, so it\'s hard to see from above.',
k:'A single click and no cranking usually means a weak battery or a bad connection, sometimes the starter solenoid. A grinding noise means the pinion isn\'t meshing cleanly. Don\'t crank for more than about 10 seconds at a time.',
q:{q:'Why will this CVT car only start in P or N?',o:['For safety, so it can\'t lurch forward','The starter is weaker in Drive','To save fuel'],e:'A safety switch blocks the starter in any drive position, so the car can\'t jump forward or backward the moment the engine fires.'}},

{id:'fuseBox',name:'Fuse & relay box',sys:'electrical',tag:'Protects every circuit from overloads.',
b:'The fuse box holds fuses and relays. A fuse is a deliberately weak link: if too much current flows, such as in a short circuit, it melts and cuts the power before the wiring overheats.',
h:'Each circuit (headlights, fans, fuel pump, horn) has its own fuse rated in amps. Relays are electrically operated switches: a small current from a switch or the ECU controls a much bigger current to a heavy load like the cooling fan. There\'s usually a second fuse box inside the cabin, under the dashboard.',
d:'Blade fuses are colour-coded by rating (10 A red, 15 A blue, 20 A yellow, for example). Always replace a blown fuse with the same rating. A bigger one can let a wire overheat. A fuse that blows again straight away means there\'s a fault to find.',
c:'The lid usually has a diagram showing what each fuse protects; the owner\'s manual has the full list.',
k:'If one electrical thing suddenly stops working (horn, power socket, a light), check its fuse first. Adding aftermarket electronics, like a new screen or camera? Make sure they\'re wired through a correctly rated fuse.',
q:{q:'A fuse keeps blowing as soon as you replace it. What should you do?',o:['Find the fault, and never fit a bigger fuse','Fit a higher-amp fuse','Wrap the fuse in foil'],e:'The fuse is doing its job: something is drawing too much current. A bigger fuse just moves the failure to the wiring, which can cause a fire.'}},

{id:'ecu',name:'ECU (engine computer)',sys:'electrical',tag:'The engine\'s brain: reads sensors, controls fuel, spark and more.',
b:'The ECU (engine control unit; some makers call it the PCM) is a small computer. It reads dozens of sensors many times per second and decides how much fuel to inject, when to fire each spark plug, when to switch VTEC, when to run the fans and more.',
h:'Inputs include crankshaft and camshaft position, manifold pressure, throttle and pedal position, coolant and air temperature, oxygen sensors and the knock sensor. Outputs include the injectors, ignition coils, idle control, VTEC solenoid, fans and fuel pump. It looks up "maps", tables that say "at this rpm and this load, use this much fuel and this much spark advance", then corrects them in real time from sensor feedback.',
d:'When a sensor reading goes out of range, the ECU stores a trouble code and lights the check-engine lamp. A mechanic reads it by plugging a scanner into the diagnostic (OBD) port under the dashboard. In a CVT car the ECU also works with the transmission controller so engine and gearbox act as one.',
c:'In this model it\'s shown near the firewall; on the real car it\'s often tucked out of sight, and its location varies.',
k:'A steady check-engine light: get it scanned soon. A flashing one: a serious misfire, so ease off and get it checked right away. Inexpensive Bluetooth OBD readers let you read codes yourself with a phone app.',
q:{q:'What does a flashing (not steady) check-engine light usually mean?',o:['A serious misfire that can damage the catalytic converter','It\'s time for an oil change','The fuel cap is slightly loose'],e:'Flashing is the ECU\'s urgent warning, usually for misfires bad enough to overheat the catalytic converter. A loose fuel cap gives a steady light.'}},

{id:'transmission',name:'CVT transmission',sys:'drivetrain',tag:'Matches engine speed to wheel speed, with no fixed gears.',
b:'An engine only makes useful power within a range of speeds, roughly 1,000 to 6,500 rpm, but the wheels must turn at anything from zero to highway speed. The transmission bridges that gap. This car\'s CVT (continuously variable transmission) does it smoothly, without gear steps.',
h:'A CVT has two pulleys joined by a steel push-belt. Each pulley is a pair of cones that can slide closer together or further apart, changing the diameter the belt rides on. A small engine-side pulley driving a big wheel-side pulley is like 1st gear: strong pull from rest. Big driving small is like top gear: relaxed cruising. Anything in between is possible, so the engine can stay at its most efficient or most powerful speed.',
d:'Because the engine speed can be held steady while the car speeds up, CVTs can feel like a "rubber band": revs rise first, then speed catches up. This car\'s CVT starts off through a torque converter for smoothness, and uses shift logic that imitates stepped gears when you accelerate hard. The differential, which lets the two front wheels turn at different speeds in corners, sits inside the same case.',
c:'This car\'s CVT has paddle shifters behind the steering wheel. They select preset ratios that act like gears, handy for engine braking downhill. Turn on X-ray to see the torque converter, pulleys, belt and final drive inside the case.',
k:'CVTs need the correct CVT fluid from the maker, changed on schedule; overdue fluid is the most common cause of CVT trouble. Warning signs: judder when pulling away, whining, or slipping (revs rise but the car doesn\'t speed up).',
q:{q:'How does a CVT change its ratio?',o:['Pulley halves slide to change where the belt rides','It switches between six fixed gears','Its clutch slips more or less'],e:'Squeezing a pulley\'s cones together pushes the belt outward (bigger diameter); spreading them lets it sink in. One pulley grows as the other shrinks.'}},

{id:'torqueConverter',name:'Torque converter',sys:'drivetrain',internal:true,tag:'An oil-filled coupling that lets the engine keep running while the wheels stand still.',
b:'With a manual gearbox you press a clutch pedal to disconnect the engine when you stop. This car\'s CVT does that job automatically with a torque converter: a sealed, oil-filled doughnut bolted to the end of the crankshaft. It\'s why you can wait at a red light in D without stalling.',
h:'Inside are two fan-like wheels facing each other in oil. The impeller (orange in X-ray) is bolted to the engine through a thin flexplate and spins at engine speed, flinging oil outward. That oil strikes the blades of the turbine (yellow) and makes it turn, and the turbine drives the CVT\'s input shaft. At idle the oil flow is too weak to move the car much (that gentle creep you feel in D); press the accelerator and the flow becomes strong enough to pull the car along.',
d:'Between the two sits the stator, a small finned wheel on a one-way clutch. It redirects the oil coming back from the turbine so it helps the impeller instead of fighting it, which multiplies torque while the turbine is much slower than the impeller, exactly when you pull away. An oil coupling always slips a little and wastes that energy as heat, so once you\'re moving, a lock-up clutch inside clamps the impeller and turbine together for a direct, efficient link.',
c:'This car\'s CVT starts off through a torque converter, which is why it pulls away smoothly and creeps in D. In the Drive simulator, watch the "Converter" readout change from slipping to locked as you pull away.',
k:'It shares the CVT fluid, so on-time CVT fluid changes look after it too. A judder at low speed under light throttle can point to the lock-up clutch. On a slope, hold the car with the brake, not the accelerator: holding it on the throttle overheats the fluid.',
q:{q:'Why doesn\'t this car stall when you stop in D?',o:['The torque converter lets the engine spin while the wheels stay still','The engine switches itself off','The CVT shifts into neutral by itself'],e:'The impeller keeps turning with the engine, but the oil coupling slips, so the turbine and wheels can stay still without stalling the engine.'}},

{id:'cvtPulleys',name:'CVT pulleys & steel belt',sys:'drivetrain',internal:true,tag:'Two variable-size pulleys and a steel belt: the heart of the CVT.',
b:'Inside the CVT case are two pulleys joined by a belt. The one turned by the engine is the primary (drive) pulley; the one that passes power on toward the wheels is the secondary (driven) pulley. By changing their effective sizes, the CVT changes its ratio smoothly, with no steps.',
h:'Each pulley is two cone-shaped halves (sheaves) facing each other to form a V. Push the halves together and the belt is squeezed outward onto a bigger circle; pull them apart and it sinks inward onto a smaller one. The belt\'s length is fixed, so when the primary gets bigger the secondary must get smaller. Small primary with big secondary gives a low ratio for pulling away; big primary with small secondary gives overdrive for cruising.',
d:'The belt isn\'t rubber. It\'s hundreds of thin steel elements threaded onto bands of thin steel rings, and it transmits power by pushing rather than pulling, which is why it\'s called a push belt. Oil pressure, set by the transmission computer, moves the sheaves and clamps the belt just hard enough to stop it slipping: too little and it slips, too much and it wastes energy. The pulleys can sit anywhere between their limits, so the engine can be held at whatever speed the computer chooses.',
c:'Open the Drive simulator and press "Accelerate to 100". Watch the belt climb up the orange primary pulley while it sinks down the green secondary one.',
k:'The fluid lubricates, cools and provides the clamping pressure, so use only the CVT fluid the maker specifies and change it on schedule. A whine that rises with road speed, or slipping (revs flare but the car doesn\'t respond), needs a specialist to check it.',
q:{q:'When the CVT shifts to a taller ratio for cruising, what happens to the pulleys?',o:['The primary gets bigger and the secondary gets smaller','Both pulleys get bigger','The belt jumps to a different pair of pulleys'],e:'The belt length is fixed, so the pulleys always change in opposite directions. A big primary driving a small secondary turns the output faster than the engine.'}},

{id:'finalDrive',name:'Final drive & differential',sys:'drivetrain',internal:true,tag:'One last gear reduction, plus a clever gearset that lets the wheels turn at different speeds.',
b:'Power leaving the CVT still spins too fast for the wheels. A small gear on the CVT\'s output (the pinion) turns a much bigger ring gear, the final drive, which slows it down and multiplies the force. The ring gear carries the differential, which sends power out to both driveshafts.',
h:'Driving straight, both front wheels turn at the same speed, so the differential simply rotates as one piece with the ring gear. In a corner the outer wheel has further to travel than the inner one. Small bevel gears inside the differential (spider gears) let one wheel speed up while the other slows down, so neither tyre gets dragged or scrubbed.',
d:'The catch is that an open differential gives both wheels equal torque. If one front wheel is on mud and spins, the other gets almost nothing. Traction and stability control systems fix this by braking the spinning wheel, pushing torque across to the one with grip. The overall gearing from engine to wheels is the CVT ratio multiplied by the final-drive ratio.',
c:'In a front-wheel-drive car like this one, the final drive and differential live in the same case as the CVT. Together they\'re called a transaxle.',
k:'In this layout it shares the gearbox fluid, so there\'s nothing separate to service. A clunk when moving off, or a whine that changes with road speed, can point to final-drive wear.',
q:{q:'Why does a car need a differential?',o:['In a turn, the outer wheel must spin faster than the inner one','To change the CVT ratio','To cool the transmission fluid'],e:'The outer wheel travels a longer path through a corner. The differential lets the two wheels turn at different speeds while both are driven.'}},

{id:'driveshafts',name:'Driveshafts',sys:'drivetrain',tag:'Carry power from the transmission to the front wheels.',
b:'This car is front-wheel drive: the engine powers only the front wheels. Two driveshafts run from the transmission out to each front wheel.',
h:'Each driveshaft has a flexible constant-velocity (CV) joint at each end. These let the wheel move up and down over bumps and turn for steering while still getting smooth, steady power. Rubber boots filled with grease protect the joints.',
d:'Because the engine sits sideways and off-centre, the two shafts would naturally be different lengths, and unequal shafts tug the steering under hard acceleration ("torque steer"). Many front-drive cars add an intermediate shaft on one side to even out the lengths.',
c:'Engine sideways (transverse) plus front-wheel drive makes a compact package that leaves more room for people and luggage, part of why this car has a 510-litre boot.',
k:'A clicking noise when turning sharply at low speed is the classic sign of a worn outer CV joint. A torn boot flings grease onto the inside of the wheel; caught early, only the boot needs replacing.',
q:{q:'Clicking when you make tight, slow turns usually points to…',o:['A worn CV joint','A weak battery','Low coolant'],e:'The outer CV joint works hardest at full steering lock. Wear shows up as a rhythmic click exactly then.'}},

{id:'wheels',name:'Wheels, tyres & front brakes',sys:'chassis',tag:'Where all the engine\'s work finally meets the road.',
b:'Each tyre touches the road over a patch roughly the size of your palm, and those four patches are the car\'s only contact with the ground. Behind each front wheel is a disc brake that slows the car by squeezing a spinning disc.',
h:'When you press the brake pedal, hydraulic fluid pushes pistons in the brake caliper, which clamp pads against the spinning disc. Friction turns the car\'s motion into heat. This car\'s front discs are ventilated (two plates with cooling vanes between them) to shed that heat; the rear brakes are drums.',
d:'Under hard braking the car\'s weight shifts forward, so the front brakes do most of the work, which is why they\'re the bigger, ventilated ones. ABS watches each wheel\'s speed and rapidly releases and reapplies the brake if a wheel is about to lock, so you can still steer while braking hard.',
c:'The correct tyre pressures for this car are on a sticker on the driver\'s door frame. Check them with the tyres cold.',
k:'Squealing when braking means the pads are near their wear indicator; grinding means metal on metal, so get it fixed right away. Check tyre pressures monthly: under-inflated tyres waste fuel and wear out at the edges.',
q:{q:'Why are the front brakes bigger than the rear ones?',o:['Weight shifts forward when you brake','Front wheels spin faster than rear wheels','Rear wheels don\'t need to stop'],e:'Braking throws weight onto the front tyres, so they can deliver most of the stopping force and need brakes big enough to handle the heat.'}},

{id:'strut',name:'Suspension struts',sys:'chassis',tag:'Hold the car up and smooth out bumps.',
b:'The round domes on each side of the engine bay are the tops of the front suspension struts. A strut combines a coil spring, which absorbs bumps, and a shock absorber, which stops the car bouncing.',
h:'When you hit a bump, the spring compresses to soak up the impact. Without damping it would keep bouncing, so the shock absorber forces oil through small holes, turning that bouncing energy into heat. The strut also acts as the pivot the wheel steers around.',
d:'The strut\'s top mount includes a bearing, so the whole strut rotates as you steer. This MacPherson design is compact, leaving room for the engine and driveshafts between the struts, which is why it suits front-drive cars so well.',
c:'This car uses MacPherson struts with coil springs at the front and a simpler torsion beam at the rear.',
k:'A car that keeps bouncing after a bump, knocks over potholes or dives hard under braking may need new shock absorbers. Oily streaks on the strut body mean it\'s leaking.',
q:{q:'What does a shock absorber do?',o:['Stops the spring from bouncing','Carries the car\'s weight','Steers the wheels'],e:'The spring holds the car up; the shock absorber controls the spring\'s motion so the car settles after a bump instead of bouncing.'}},

{id:'brakeBooster',name:'Brake booster, master cylinder & fluid',sys:'chassis',tag:'Multiplies your foot\'s force and turns it into hydraulic pressure.',
b:'The big round drum on the firewall is the brake booster. The master cylinder is bolted to its front, with the brake fluid reservoir on top. Together they turn a gentle press of the pedal into strong braking at all four wheels.',
h:'The booster has a large diaphragm with engine vacuum on one side and air pressure on the other, which adds force to your push. The master cylinder turns that push into hydraulic pressure in the brake fluid. Fluid can\'t be squashed, so the pressure travels instantly through the brake lines to every wheel.',
d:'The system is split into two separate circuits, so a leak in one still leaves braking on the other. Brake fluid absorbs moisture from the air over time; water lowers its boiling point, and boiling fluid forms vapour bubbles that make the pedal go soft. That\'s why brake fluid is replaced every few years even if it looks fine.',
c:'On this right-hand-drive car it\'s on the driver\'s (right) side of the firewall, in line with the pedal. The reservoir cap shows which fluid type to use.',
k:'The fluid level drops slowly as the pads wear, but a sudden drop means a leak: get it checked before driving. A hard pedal with the engine off is normal (no vacuum); a soft or spongy pedal is not.',
q:{q:'Why does brake fluid need replacing even if it looks clean?',o:['It absorbs water, which lowers its boiling point','It slowly turns into oil','It evaporates away'],e:'Brake fluid draws moisture from the air. Wet fluid can boil under hard braking, forming bubbles that make the pedal sink.'}},

{id:'acCompressor',name:'AC compressor & condenser',sys:'comfort',tag:'The heart of the air conditioning.',
b:'The AC compressor is a pump driven by the drive belt. It squeezes the refrigerant gas, the first step in moving heat from inside the cabin to outside. The condenser is the thin radiator-like panel in front of the main radiator.',
h:'The AC is a heat-moving loop. The compressor squeezes refrigerant into a hot, high-pressure gas; the condenser cools it into a liquid; an expansion valve drops its pressure so it turns very cold; the evaporator behind the dashboard soaks up cabin heat as the refrigerant boils; then it returns to the compressor. Your fridge works the same way.',
d:'Many compressors use an electromagnetic clutch on the pulley so they only work when needed; you may hear a click and feel the engine note change when the AC engages. On a small engine the compressor\'s load is noticeable, so the ECU raises the idle slightly with the AC on.',
c:'On this car it\'s mounted low on the engine, on the same belt as the alternator.',
k:'Weak cooling usually means low refrigerant from a slow leak, so ask for a leak test rather than just a regas. Running the AC regularly keeps its seals lubricated.',
q:{q:'What does the condenser in front of the radiator do?',o:['Releases the cabin\'s heat to the outside air','Cools the engine oil','Filters the incoming air'],e:'The refrigerant arrives hot from the compressor carrying the cabin\'s heat. The condenser lets the outside air carry that heat away.'}},

{id:'washerTank',name:'Washer fluid tank',sys:'comfort',tag:'Holds windscreen washer fluid.',
b:'An easy one: the cap with a windscreen symbol is the washer fluid filler. Below it is a plastic tank and a small electric pump that sprays the windscreen.',
h:'Pull the wiper stalk and the pump pushes fluid through thin tubes to the nozzles on the bonnet.',
d:'Plain water works but can leave streaks and grow algae; washer concentrate cuts grime and squashed bugs. Avoid dishwashing liquid, which can smear and leave residue.',
c:'On this car, look for the blue cap with the windscreen-and-spray symbol near the front corner.',
k:'Top it up whenever it\'s low. It\'s the only fluid in the bay you can top up with plain water in a pinch.',
q:{q:'Which of these can you safely top up with plain water in a pinch?',o:['Washer fluid','Brake fluid','Engine oil'],e:'Water in brake fluid lowers its boiling point and water in engine oil ruins lubrication. The washer tank is the only safe one.'}},
{id:'oilPump',name:'Oil pump',sys:'oil',internal:true,tag:'Pushes oil under pressure to every moving part.',
b:'The oil pump is the heart of the lubrication system. Driven by the crankshaft, it sucks oil up from the sump through a strainer and pushes it under pressure through passages to the bearings, camshaft, valve gear, timing chain and VTEC mechanism.',
h:'Many modern engines use a rotor (gerotor) pump: an inner rotor with lobes turns inside an outer ring that has one more lobe. As they turn, the pockets between them grow, sucking oil in from the pickup, then shrink, squeezing it out under pressure. A relief valve bleeds off the excess so pressure doesn\'t climb too high at high rpm.',
d:'The pump makes flow; pressure comes from the resistance of the tiny bearing clearances. That\'s why worn bearings show up as low oil pressure: oil escapes through the widened gaps too easily. A pressure switch lights the red oil-can warning if pressure falls below a safe minimum. Cold, thick oil gives higher pressure but flows more slowly at start-up.',
c:'On engines like this one the pump sits at the timing-chain end and is driven from the crankshaft. In X-ray, the amber rotors turn with the engine; switch on Flows with Lubrication selected to follow the oil.',
k:'The pump itself rarely fails. Low oil level, or sludge from overdue oil changes blocking the pickup strainer, starves it. That\'s why the oil-can light means stop now.',
q:{q:'What does the red oil-can warning light actually measure?',o:['Oil pressure','The oil level in the sump','Oil temperature'],e:'It\'s fed by a pressure switch. The light means pressure is too low to protect the bearings, whatever the cause.'}},

{id:'crankSensor',name:'Crankshaft position sensor',sys:'sensors',tag:'Tells the ECU exactly where the crankshaft is and how fast it\'s spinning.',
b:'This small sensor watches a toothed wheel on the crankshaft. Every passing tooth makes a pulse, so the ECU knows the engine speed and the exact position of every piston. It\'s the most important input of all: without it, the engine won\'t run.',
h:'The toothed wheel (the reluctor, pink in X-ray) has evenly spaced teeth with a gap where a couple are missing. Each tooth passing the sensor tip makes an electrical pulse. Counting pulses gives rpm; the gap marks a reference point so the ECU knows when piston 1 is near the top. It uses this to time every spark and every injection.',
d:'Sensors are either magnetic (a coil that generates a voltage as steel teeth pass) or Hall-effect (a chip that switches on and off as the magnetic field changes). The ECU also watches tiny speed changes between teeth: a misfiring cylinder fails to speed the crankshaft up on its power stroke, which is how misfire detection works.',
c:'In this model it\'s on the back of the block reading a wheel on the crankshaft; on real engines the location varies.',
k:'A failing crank sensor can cause stalling, a no-start (cranks but won\'t fire) or a check-engine light, often worse when hot.',
q:{q:'How does the ECU detect a misfire?',o:['The crankshaft briefly fails to speed up on that cylinder\'s power stroke','A microphone listens for it','The spark plug reports back'],e:'Each power stroke gives the crank a small kick. A cylinder that doesn\'t fire produces no kick, and the crank sensor sees the tiny slowdown.'}},

{id:'camSensor',name:'Camshaft position sensor',sys:'sensors',tag:'Tells the ECU which stroke each cylinder is on.',
b:'The crank sensor tells the ECU where the pistons are, but not which stroke they\'re on: piston 1 reaches the top twice per cycle, once on compression and once on exhaust. The cam sensor watches the camshaft, which turns at half speed, to settle which it is.',
h:'A marker on the camshaft or its sprocket passes the sensor once per camshaft turn, every two crankshaft turns. Combined with the crank signal, the ECU knows exactly where each cylinder is in its four-stroke cycle, so it fires the right spark plug and the right injector.',
d:'Comparing the cam and crank signals also lets the ECU check the timing chain hasn\'t stretched or jumped a tooth. A mismatch sets a "correlation" fault code.',
c:'In this model it sits on the cylinder head at the timing-chain end.',
k:'Faults cause hard starting, rough running or a check-engine light. Many engines can still run on the crank signal alone, less smoothly.',
q:{q:'Why does the ECU need a cam sensor as well as a crank sensor?',o:['To tell the compression stroke from the exhaust stroke','To measure oil pressure','To hear knock'],e:'The crank turns twice per cycle, so its position alone is ambiguous. The cam turns once per cycle, which settles it.'}},

{id:'mapSensor',name:'MAP sensor',sys:'sensors',tag:'Measures the pressure inside the intake manifold: how hard the engine is breathing.',
b:'The MAP (manifold absolute pressure) sensor measures the air pressure inside the intake manifold. That tells the ECU how hard the engine is working and, combined with rpm and air temperature, how much air each cylinder is taking in.',
h:'At idle, with the throttle nearly shut, the pistons suck the manifold down to roughly a third of outside pressure (strong vacuum). Open the throttle wide and manifold pressure rises almost to outside air pressure. Knowing pressure, temperature and rpm, the ECU works out the mass of air per intake stroke and injects fuel to match (the "speed-density" method).',
d:'Some engines use a mass airflow (MAF) sensor instead, which measures airflow directly with a heated wire, and many use both. The reading also reflects altitude: up in the hills, thinner air means lower pressure even at full throttle, and the ECU adjusts fuel automatically.',
c:'In this model it sits on the intake plenum. Watch its value in the live ECU panel (Sensors lesson) as you change the throttle in Drive mode.',
k:'A cracked vacuum hose or failing MAP sensor gives a rough idle, poor mileage or black smoke from rich running.',
q:{q:'What happens to manifold pressure when you open the throttle wide?',o:['It rises toward outside air pressure','It falls to a strong vacuum','It stays the same'],e:'With the throttle open, nothing restricts the air, so the manifold fills almost to atmospheric pressure. Vacuum is strongest at idle.'}},

{id:'o2Sensors',name:'Oxygen sensors',sys:'sensors',tag:'Report whether the mixture was rich or lean, and whether the converter is working.',
b:'Oxygen sensors screw into the exhaust and measure how much oxygen is left after burning. They\'re the ECU\'s report card: was that mixture rich (too much fuel) or lean (too much air)?',
h:'The upstream sensor, before the catalytic converter, switches rapidly between about 0.1 V (lean) and 0.9 V (rich). The ECU uses it in a constant loop, trimming injector time so the mixture swings tightly around the ideal 14.7:1. The downstream sensor, after the converter, should give a much steadier reading. If it starts copying the upstream one, the converter has stopped storing oxygen: it\'s worn out.',
d:'The sensing element is a ceramic that only works when hot (around 300 °C or more), so sensors have built-in heaters to start working soon after a cold start. Until then the ECU runs "open loop" on its stored maps. Some engines use a wideband air-fuel sensor upstream, which measures the exact ratio rather than just rich or lean.',
c:'This model has one before and one after the catalytic converter. In the live ECU panel, watch the upstream voltage swing while the downstream stays steady.',
k:'A lazy oxygen sensor quietly hurts fuel economy and can trigger a check-engine light. They wear with age and contamination (burnt oil or coolant).',
q:{q:'What does it mean if the downstream sensor starts switching just like the upstream one?',o:['The catalytic converter is wearing out','The engine is perfectly healthy','The fuel tank is nearly empty'],e:'A healthy converter stores and releases oxygen, smoothing the downstream signal. When it mirrors the upstream one, the converter has stopped doing that.'}},

{id:'knockSensor',name:'Knock sensor',sys:'sensors',tag:'A microphone on the block that listens for harmful "pinging".',
b:'A small microphone bolted to the block that listens for knock (pinging): the sharp metallic rattle of fuel exploding uncontrollably instead of burning smoothly.',
h:'Inside is a piezoelectric crystal that produces a voltage when shaken. Knock causes a distinctive high-frequency vibration. When the ECU hears it, it delays (retards) the spark on the following cycles until it stops, then gradually advances again. This lets the engine run close to the knock limit for efficiency without damage.',
d:'Knock is more likely with low-octane fuel, high engine temperature, carbon deposits and heavy load at low rpm. Sustained heavy knock can crack pistons, so this protection matters. The ECU listens only in a short window after each spark, when knock can actually happen.',
c:'In this model it sits on the back of the block, between the cylinders.',
k:'If you hear pinging under load, try the recommended fuel first. A faulty knock sensor can set a check-engine light and leave the engine a little sluggish, because the ECU plays safe with retarded timing.',
q:{q:'What does the ECU do when it detects knock?',o:['Retards (delays) the spark timing','Adds more fuel pressure','Switches off the cooling fans'],e:'Firing the spark a little later lowers peak cylinder pressure and temperature, which stops the uncontrolled explosion.'}},

{id:'ectSensor',name:'Coolant temperature sensor',sys:'sensors',tag:'Tells the ECU how warm the engine is, which changes almost everything.',
b:'A temperature probe sitting in the coolant. It tells the ECU how warm the engine is, which changes the fuel, idle speed, spark timing and when the cooling fans run. It also drives the temperature gauge or warning light.',
h:'It\'s a thermistor: its electrical resistance drops as it gets hotter. The ECU sends a small voltage through it and reads the result. A cold engine needs a richer mixture (fuel condenses on cold metal) and a slightly higher idle; as it warms, both ease back.',
d:'If this sensor fails and reports "cold" all the time, the ECU over-fuels: poor mileage, black smoke and fans that may never come on. If it reports "hot", the fans may run constantly. One cheap sensor has a big effect on how the engine behaves.',
c:'In this model it sits by the thermostat housing. Press "Cold start" in the Sensors or Cooling lesson and watch its reading climb.',
k:'A temperature gauge that never reaches normal, or fans that behave oddly, can point to this sensor or the thermostat.',
q:{q:'How does a cold engine change the fuelling?',o:['The ECU adds extra fuel','The ECU cuts fuel completely','Nothing changes'],e:'Fuel condenses on cold cylinder walls and doesn\'t all burn, so the ECU adds extra until the engine warms up.'}},
{id:'frontSuspension',name:'Subframe, control arms & anti-roll bar',sys:'chassis',tag:'The lower half of the front suspension: it locates each wheel and keeps the car flatter in corners.',
b:'Under the engine is a strong steel frame, the subframe. Each front wheel hangs from it on a lower control arm, while the strut holds the top. An anti-roll bar, a springy steel rod, links the two sides.',
h:'Each control arm pivots on rubber bushes at the subframe and on a ball joint at the wheel, so the wheel can move up and down and steer, but can\'t shift forward or back. The anti-roll bar twists when one side of the car rises more than the other, as it does in a corner, and pushes back to reduce body roll. On a bump that hits both wheels equally, it simply rotates and does nothing.',
d:'The positions of these pivots set the wheel alignment angles: camber (the wheel\'s tilt in or out), caster (the backward lean of the steering axis, which makes the steering self-centre) and toe (whether the wheels point slightly in or out). Potholes can knock these out, which is why alignment is checked after a hard hit or when tyres wear unevenly.',
c:'This car uses MacPherson struts with lower control arms at the front. On many cars the subframe also carries some of the engine and gearbox mounts.',
k:'Clunks over bumps can mean worn control-arm bushes, ball joints or anti-roll bar links (the links are a common, inexpensive wear item). Uneven tyre wear, or a car that pulls to one side, calls for a wheel alignment.',
q:{q:'What does the anti-roll bar do?',o:['Resists body roll when one side compresses more than the other','Absorbs bumps that hit both wheels equally','Turns the front wheels'],e:'It\'s a torsion spring linking both sides. It only twists, and so only pushes back, when the two sides move differently, as in a corner.'}},

{id:'rearSuspension',name:'Rear torsion beam suspension',sys:'chassis',tag:'A simple, compact rear suspension: a beam that twists.',
b:'This car\'s rear wheels sit on a torsion beam: a steel beam joining two trailing arms. Each arm pivots on a rubber bush at its front end, and a coil spring and a shock absorber control each side.',
h:'When both rear wheels hit a bump, the whole beam swings up on its pivots. When only one wheel rises, the beam twists, acting like a built-in anti-roll bar. The coil springs carry the weight; the shock absorbers stop the bouncing.',
d:'Torsion beams are cheap, light and take very little space, leaving room for a flat boot floor and the fuel tank. That\'s a big reason small front-drive cars use them. The trade-off is that the two rear wheels aren\'t fully independent, so a bump on one side slightly affects the other. Fully independent multi-link rear suspension rides and handles a little better but costs more and takes more space.',
c:'Press the bump buttons in the suspension lesson to see one rear wheel rise and the beam twist.',
k:'Rear clunks over bumps can be worn beam bushes or shock mounts. A car that sags at the back, or keeps bouncing after bumps, may need new shocks or springs.',
q:{q:'What happens when only one rear wheel hits a bump?',o:['The beam twists, resisting body roll','Nothing moves','Both rear wheels lift equally'],e:'The beam joins the two sides. One side rising twists it, and that twisting acts like an anti-roll bar.'}},

{id:'rearWheels',name:'Rear wheels & drum brakes',sys:'chassis',tag:'The rear wheels just roll; their drum brakes help stop the car and hold it when parked.',
b:'This car is front-wheel drive, so the rear wheels aren\'t driven: they roll freely on bearings. Each has a drum brake: a metal drum that turns with the wheel, with two curved brake shoes inside.',
h:'When you brake, hydraulic pressure pushes a small wheel cylinder that forces the two shoes outward against the inside of the drum. Friction slows the wheel, and springs pull the shoes back when you let go. The parking brake uses a cable to push the same shoes out mechanically.',
d:'Drums are cheaper and make a simple, strong parking brake, but they shed heat less well than discs. That\'s acceptable at the rear because weight shifts forward under braking and the rear does less of the work. Brake-force distribution limits the rear pressure so the lighter rear wheels don\'t lock first.',
c:'This car has drum brakes at the rear. In X-ray, the pink shoes expand when you brake in the brake-system lesson.',
k:'A parking brake that needs more and more lever travel means the shoes need adjusting or replacing. Grinding from the rear when braking can mean worn shoes.',
q:{q:'Why are drum brakes acceptable at the rear?',o:['The rear does less of the braking','Rear wheels spin faster than the front','Drums shed heat better than discs'],e:'Weight shifts forward under braking, so the front brakes do most of the work. The rear brakes need less heat capacity.'}},

{id:'steeringColumn',name:'Steering wheel, column & EPS motor',sys:'chassis',tag:'Sends your hands\' movement down to the steering rack, with electric help.',
b:'The steering wheel turns a shaft, the steering column, that runs through the dashboard and firewall down to the steering rack. An electric motor adds force so turning the wheel takes little effort, especially when parking.',
h:'A torque sensor in the column measures how hard you\'re twisting the wheel. The power-steering computer then tells the electric motor how much help to add, through a small worm gear. It adds lots of help at parking speeds and less at highway speeds, so the steering feels light in town and steady at speed.',
d:'Older cars used a hydraulic pump driven by the engine\'s belt, which took power all the time. Electric power steering (EPS) only draws power when you steer, saving fuel, and it makes features like lane-keeping assist possible, because a computer can add steering force. Depending on the car, the motor sits on the column or on the steering rack; in this model it\'s shown on the column. The column is also designed to collapse in a crash to protect the driver.',
c:'This car has electric power steering, which is why there\'s no steering fluid to check. On a right-hand-drive car like this one, the column comes through the firewall on the right.',
k:'If the steering suddenly turns heavy and a power-steering warning light comes on, the assistance has failed. You can still steer, just with much more effort: get it checked. A weak battery can also affect EPS.',
q:{q:'How does electric power steering know how much help to give?',o:['A torque sensor measures how hard you twist the wheel','It only looks at engine rpm','It always adds the same amount'],e:'The torque sensor in the column reads your effort. Road speed is also used to reduce the help as you go faster.'}},

{id:'steeringRack',name:'Steering rack & tie rods',sys:'chassis',tag:'Turns the column\'s rotation into a sideways push that steers the wheels.',
b:'At the bottom of the column, a small gear (the pinion) meshes with a toothed bar (the rack). Turning the pinion slides the rack left or right, and tie rods at each end push and pull the front wheels to steer them.',
h:'This is rack-and-pinion steering, used on almost all modern cars. The tie rods connect to steering arms on each wheel\'s hub, which pivots around the strut at the top and the ball joint at the bottom. Rubber boots keep dirt out of the rack.',
d:'In a turn, the inner wheel follows a tighter circle than the outer one, so it has to turn more sharply. The steering arms are angled so this happens automatically (the Ackermann principle). Watch the two front wheels in the steering lesson: the inner one turns further. How many turns of the steering wheel it takes from full left to full right sets how quick the steering feels.',
c:'This car\'s minimum turning radius is 5.3 metres.',
k:'Play or a knock in the steering, uneven tyre wear or a car that wanders can mean worn tie-rod ends. A torn rack boot lets in dirt and should be replaced early.',
q:{q:'Why does the inner front wheel turn more than the outer one in a corner?',o:['It follows a tighter circle','To scrub the tyre on purpose','The rack is slightly bent'],e:'Both wheels turn around the same centre point. The inner wheel is closer to it, so it needs a sharper angle. That\'s the Ackermann principle.'}},

{id:'absUnit',name:'Brake lines & ABS unit',sys:'chassis',tag:'Carries brake pressure to all four wheels, and stops them locking.',
b:'Steel brake lines carry fluid from the master cylinder to all four wheels. On the way, the fluid passes through the ABS unit: a block of electric valves with a small pump and its own computer. A speed sensor at each wheel (pink in the model) reports to it.',
h:'In normal braking, ABS lets the pressure straight through. If a wheel slows much faster than the car, meaning it\'s about to lock and skid, ABS closes that wheel\'s valve, releases a little pressure, then reapplies it, many times a second. You feel it as a rapid pulsing in the pedal. Because the wheels keep turning, you can still steer while braking hard.',
d:'The same hardware does more. EBD (electronic brake-force distribution) balances pressure between front and rear depending on load. On cars that have them, stability control brakes individual wheels to stop a skid, and traction control brakes a spinning wheel. The wheel speed sensors often feed the speedometer too.',
c:'This car has ABS. Try the panic stop in the brake-system lesson to watch ABS pulse the pads.',
k:'An amber ABS light means ABS is off but normal brakes still work; get it checked. A red brake warning light is more serious. In an emergency stop with ABS, press hard, keep pressing and steer: don\'t pump the pedal.',
q:{q:'What should you do when you feel ABS pulsing in an emergency stop?',o:['Keep pressing hard and steer','Pump the pedal yourself','Lift off the brake'],e:'ABS is already doing the pumping, much faster than you could. Keep firm pressure on the pedal and steer around the hazard.'}},

{id:'fuelTank',name:'Fuel tank & pump',sys:'fuel',tag:'Stores the petrol and pushes it forward to the engine.',
b:'The fuel tank sits under the rear seat, ahead of the rear axle, where it\'s well protected in a crash. Inside is an electric pump module with a filter and a fuel-level sender, and a filler pipe runs up to the fuel cap.',
h:'The pump pushes fuel through a steel line along the underside of the car to the engine\'s fuel rail. A float on an arm (yellow in X-ray) moves a variable resistor to drive the fuel gauge. Fuel vapour isn\'t vented to the air: it\'s caught in a charcoal canister (the EVAP system) and burned in the engine later.',
d:'The pump is cooled and lubricated by the fuel around it, one reason regularly running close to empty isn\'t kind to it. Fuel gauges often read non-linearly, staying near full for a while and dropping faster near empty, and the low-fuel light normally leaves a few litres in reserve.',
c:'This car\'s tank holds 40 litres. The tank, filler and canister positions in this model are approximate.',
k:'A loose or damaged fuel cap can trigger a check-engine light, because the EVAP system detects a vapour leak. A whining pump, or sputtering under load, can mean a weak pump or a clogged filter.',
q:{q:'Why can a loose fuel cap turn on the check-engine light?',o:['The EVAP system detects a vapour leak','The engine runs out of fuel','The pump overheats immediately'],e:'The EVAP system checks itself for leaks. An open or poorly sealed cap looks like a leak, so the ECU sets a fault code.'}},

{id:'exhaustSystem',name:'Resonator, silencer & tailpipe',sys:'exhaust',tag:'Quietens the exhaust and carries it safely to the back of the car.',
b:'After the catalytic converter, the exhaust pipe runs under the car through a resonator in the middle and a large silencer (muffler) at the back, ending at the tailpipe. Rubber hangers hold it, so engine vibration isn\'t passed into the body.',
h:'Each exhaust valve opening sends a pressure pulse down the pipe; together they make a loud, harsh noise. The silencer bounces these pulses through chambers and perforated tubes (visible in X-ray) so they cancel out and lose energy. The resonator is tuned to cancel one particular droning frequency, often noticeable at highway cruising speeds.',
d:'Silencing creates back pressure, which costs a little power, so designers balance quietness against efficiency. Burning fuel produces water vapour, which condenses in a cold exhaust: that\'s why you may see drips from the tailpipe on a cold morning, and why exhausts on cars used for short trips tend to rust from the inside.',
c:'Positions in this model are approximate, following the usual layout for small front-drive saloons.',
k:'A suddenly louder exhaust, or rattling underneath, means a leak or a broken hanger. Exhaust leaks under the cabin are dangerous because of carbon monoxide, so get them fixed promptly.',
q:{q:'Why might water drip from the tailpipe on a cold morning?',o:['Burning fuel makes water vapour, which condenses in the cold pipe','Coolant is leaking into the exhaust','The engine is flooded with petrol'],e:'Water is a normal product of combustion. In a cold exhaust it condenses and drips out until the system warms up.'}},
{id:'instrumentCluster',name:'Instrument cluster',sys:'electrical',carOnly:true,tag:'The car\'s way of talking to you: dials, gauges and warning lights.',
b:'The instrument cluster behind the steering wheel shows road speed, engine rpm, fuel level and gear, plus warning lights that come on when something needs attention.',
h:'It\'s a small computer that receives its information over the car\'s data network from the engine computer, ABS, airbag unit and others, and drives the dials and lights. When you switch on the ignition, most warning lights come on for a few seconds as a self-test ("bulb check"), then go out once each system reports that it\'s healthy.',
d:'Colour tells you how urgent a light is: red means stop or act now, amber means get it checked soon, and green or blue are just information (lights on, indicators). A light that stays on after the bulb check, or comes on while driving, is a system reporting a fault.',
c:'Open the "Reading the dashboard" lesson to try every warning light, with what it means and what to do. Exact symbols vary slightly between cars; the owner\'s manual has the full list for this car.',
k:'Never ignore a red light. If a warning light doesn\'t come on at all during the bulb check, the bulb or its circuit may have failed, so you\'d miss a real warning.',
q:{q:'What does an amber warning light usually mean?',o:['Get it checked soon','Stop immediately','Everything is fine'],e:'Amber means a fault that needs attention soon but isn\'t an immediate danger. Red means stop or act now.'}},

{id:'hvacUnit',name:'Climate control unit (heater & AC)',sys:'comfort',carOnly:true,tag:'The box behind the dashboard that heats, cools and cleans the air you breathe.',
b:'Behind the dashboard is a box containing a fan (the blower), a cabin air filter, a cold radiator called the evaporator (from the AC), a hot one called the heater core (from the engine coolant), and flaps that steer the air to the vents.',
h:'The blower pulls in air, either fresh from outside (through the vent below the windscreen) or recirculated from inside the car. The air passes through the filter, then the evaporator. A blend door then sends some or all of it through the heater core: turn the temperature up and more air passes the hot core. Other flaps choose face, feet or windscreen vents.',
d:'The AC cools by letting refrigerant boil inside the evaporator, which absorbs heat from the air. Cold air holds less moisture, so water condenses on the evaporator fins and drips out under the car, which is why the AC also demists windows, even in winter. Heat is free (it\'s the engine\'s waste heat); AC costs a little fuel because the compressor loads the engine.',
c:'Whether the controls are knobs or automatic climate control, the unit behind the dashboard works the same way. Try the controls in the climate lesson, with X-ray on.',
k:'Change the cabin filter regularly: a clogged one weakens airflow and can smell musty. If the AC blows warm, it\'s usually low refrigerant from a slow leak. A small puddle of water under the car after using the AC is normal condensation.',
q:{q:'Why does running the AC clear a foggy windscreen?',o:['The evaporator removes moisture from the air','The AC heats the glass','The compressor blows hot air onto it'],e:'Moisture condenses on the cold evaporator and drains away, so the air reaching the glass is dry.'}},

{id:'lights',name:'Lights & indicators',sys:'electrical',carOnly:true,tag:'Seeing and being seen.',
b:'Headlights light the road; tail lights, brake lights and indicators tell other drivers where you are and what you\'re doing. Brake lights switch on automatically whenever you press the brake pedal.',
h:'Low beam is aimed down and to the left side of the road (in India) so it doesn\'t dazzle oncoming drivers; high beam points straight ahead for maximum reach. A switch on the brake pedal powers the brake lights. The indicators are switched by a flasher relay or the body control module, which also watches the current: if a bulb fails, the indicator blinks about twice as fast to warn you.',
d:'Most modern lamps are halogen or LED. LEDs use less power and last longer but need careful heat management. Headlight aim matters: the low beam has a sharp cut-off line, and a misaimed lamp either dazzles others or leaves you short of light.',
c:'Use the light, indicator and brake controls in the lights lesson to see each one in the whole-car view.',
k:'Walk around the car regularly with the lights on (ask someone to press the brake). A fast-blinking indicator means a bulb has failed on that side. Cloudy headlight lenses reduce light a lot and can be restored.',
q:{q:'An indicator suddenly blinks twice as fast. What does it usually mean?',o:['A bulb on that side has failed','The battery is overcharged','The hazard lights are on'],e:'The flasher circuit senses the lower current of a missing bulb and speeds up the blink to warn you.'}},

{id:'wipers',name:'Wipers & washers',sys:'electrical',carOnly:true,tag:'Keep the windscreen clear in rain and dust.',
b:'An electric motor under the windscreen drives the wiper arms through a linkage. The washer pump sprays fluid from the washer tank onto the glass.',
h:'The motor turns continuously one way; a crank and linkage convert that into the arms\' back-and-forth sweep. A park switch inside the motor makes sure the arms stop at the bottom when you switch off. The intermittent setting pauses between sweeps.',
d:'Some cars add a rain sensor on the windscreen that measures light reflecting inside the glass: rain drops scatter it, and the wipers speed up automatically. Wiper blade rubber hardens in sun and heat, which is why blades start to streak and chatter.',
c:'Use the wiper buttons in the lights lesson to watch both arms sweep.',
k:'Replace the blades when they streak, smear or chatter, often yearly in hot climates. Never run the wipers on a dry, dusty windscreen: spray washer fluid first to avoid scratching the glass.',
q:{q:'Why shouldn\'t you run wipers on a dry, dusty windscreen?',o:['The dust can scratch the glass','It drains the battery','It overheats the engine'],e:'Dry grit dragged across the glass by the blades acts like sandpaper. Wet it with washer fluid first.'}},

{id:'canBus',name:'Data network (CAN bus)',sys:'electrical',tag:'How the car\'s computers talk to each other.',
b:'A modern car has many small computers: the engine ECU, ABS, airbag unit, power steering, instrument cluster and a body control unit that runs the lights, locks and wipers. Instead of a separate wire for every message, they share a two-wire data network called CAN (controller area network).',
h:'Each computer broadcasts short messages, such as engine speed, road speed or "brake pressed", hundreds of times a second, and any unit that needs that information listens. That\'s how the speedometer gets road speed from the ABS wheel sensors, and how the engine computer knows the AC has been switched on.',
d:'The two wires are twisted together and carry mirror-image signals, which makes the network very resistant to electrical noise. Messages have priorities, so a safety-critical message always wins. The diagnostic port under the dashboard connects to this network, which is how a scanner can talk to every computer in the car.',
c:'Like most cars of its era, this car uses CAN. Some makers call the body control unit the MICU. Cyan dots show messages travelling between the units in the lights lesson.',
k:'Network faults are rare but can make several unrelated warning lights come on at once. Badly installed aftermarket electronics spliced into the wrong wires are a common cause, so have accessories fitted properly.',
q:{q:'How does the speedometer usually get the road speed in a modern car?',o:['As a message on the data network, from the wheel speed sensors','From a cable spinning in the dashboard','From the fuel gauge'],e:'Wheel speed sensors feed the ABS unit, which broadcasts road speed on the CAN network for the cluster and other units to use.'}},

{id:'pedals',name:'Pedals',sys:'chassis',carOnly:true,tag:'Your feet\'s connection to the car: brake and accelerator.',
b:'This CVT car has two pedals: the accelerator on the right and the brake to its left. There\'s no clutch pedal, because the torque converter does that job.',
h:'The brake pedal pushes a rod through the firewall into the brake booster and master cylinder. The accelerator tells the engine how much air to let in; on many modern cars it\'s a sensor rather than a cable, and the engine computer moves the throttle. A switch on the brake pedal turns on the brake lights.',
d:'Pedal feel tells you a lot. A brake pedal that sinks slowly, feels spongy or travels further than usual means something is wrong in the hydraulics. Many modern cars also have brake override: press both pedals together and the engine computer cuts the power.',
c:'In the brake-system lesson, the pedal moves as you brake. In Drive mode, the accelerator moves with the throttle.',
k:'Keep the footwell clear: a loose mat or bottle can jam under a pedal. Use your right foot for both pedals in an automatic.',
q:{q:'Why does this CVT car have no clutch pedal?',o:['The torque converter does that job automatically','The engine never needs disconnecting','The brake pedal works as the clutch'],e:'The torque converter lets the engine keep turning while the car is stopped, so no clutch pedal is needed.'}},

{id:'bodyStructure',name:'Body structure & crumple zones',sys:'safety',carOnly:true,tag:'A strong cage for the people, with soft ends that absorb a crash.',
b:'The car\'s body is designed in zones. The front and rear (yellow) are crumple zones, built to fold in a controlled way. The middle (red) is a stiff safety cage around the passengers, made from high-strength steel.',
h:'In a crash, the car has to lose all its speed. If the whole car were rigid, that would happen almost instantly and the forces on the people inside would be huge. Crumple zones stretch the stop over a longer time and distance by folding, absorbing the energy, while the cage keeps its shape so there\'s room for the occupants and the doors can still open.',
d:'Front rails are designed with folds and weak points so they collapse like a concertina, not by bending sideways. Pillars, sills and roof rails use the strongest steels. This car\'s maker calls its frontal-crash structure ACE (Advanced Compatibility Engineering): it spreads crash forces across more of the front so they\'re absorbed better, including in collisions with larger or smaller vehicles.',
c:'Watch the yellow front crumple zone fold in the slow-motion crash test in the safety lesson.',
k:'After any crash, have the structure inspected properly: a car can look fine but have a bent rail. Rust in sills and floor weakens the cage, so deal with it early.',
q:{q:'Why is it good that the front of the car crumples?',o:['It spreads the stop over more time, reducing the force on the occupants','It makes the car cheaper to repair','It stops the engine from overheating'],e:'The same speed lost over a longer time and distance means much lower forces on the people inside.'}},

{id:'airbags',name:'Airbags & SRS unit',sys:'safety',carOnly:true,tag:'Inflate in a few hundredths of a second to cushion you in a crash.',
b:'Airbags are fabric bags folded inside the steering wheel and the dashboard. In a serious crash they inflate in a fraction of a second, so your head and chest hit a cushion instead of the wheel or dashboard. They\'re called a supplemental restraint system (SRS) because they work together with the seatbelts, not instead of them.',
h:'Crash sensors at the front of the car and in the SRS control unit (green, under the centre console) measure deceleration. If the unit decides the crash is serious enough, it fires a small pyrotechnic charge that produces gas, mostly nitrogen, inflating the bag in roughly 30 milliseconds. The bag then vents through small holes, so it cushions you rather than bouncing you back.',
d:'Timing is everything: the bag must be fully inflated before the occupant moves forward into it, and the belt pretensioners fire even earlier. The unit stores enough energy to fire even if the battery is disconnected in the crash. Many cars also have side airbags in the seats and curtain airbags along the roof line.',
c:'This car has front airbags for the driver and front passenger; some versions add side and curtain airbags. Watch them inflate in the slow-motion crash test.',
k:'An SRS warning light that stays on means the airbags may not deploy: get it fixed promptly. Never put a rear-facing child seat in front of an active passenger airbag. Sit back from the wheel (at least about 25 cm) and keep nothing on the airbag cover.',
q:{q:'Why are airbags called a "supplemental" restraint system?',o:['They work together with seatbelts, not instead of them','They are optional extras','They only work at night'],e:'Airbags are designed assuming you\'re wearing a seatbelt. Without one, you can be thrown into the bag out of position, which is dangerous.'}},

{id:'seatbelts',name:'Seatbelts & pretensioners',sys:'safety',carOnly:true,tag:'The most important safety feature in the car.',
b:'A seatbelt holds you in your seat so you slow down with the car instead of flying into the dashboard or out of the car. The three-point belt spreads the force across the strongest parts of your body: hips, chest and shoulder.',
h:'The belt reel (retractor) lets the belt move freely in normal driving but locks instantly when the car decelerates sharply or the belt is pulled fast. In a crash, a pretensioner (often pyrotechnic) fires within milliseconds to pull out slack, holding you firmly before you start moving forward.',
d:'A load limiter then lets the belt pay out a little in a controlled way once the force on your chest reaches a set level, so the belt itself doesn\'t injure you; the airbag catches you as the belt gives. That\'s why belts and airbags are designed as one system.',
c:'Watch the belts tighten (they glow green) a moment before the airbags inflate in the crash test. Rear passengers need belts too: an unbelted rear passenger can be thrown forward into the front seats.',
k:'Wear the lap part low across your hips and the shoulder part across your chest, never under your arm. Replace belts after a serious crash, since pretensioners fire only once. A belt that won\'t retract smoothly needs checking.',
q:{q:'What does a seatbelt pretensioner do?',o:['Pulls out slack in the first milliseconds of a crash','Stops the belt from locking','Inflates the airbag'],e:'By tightening the belt before you start moving, it couples you to the car\'s deceleration earlier, reducing how far you move forward.'}}
];
const P={};PARTS.forEach(p=>P[p.id]=p);
[['starter','In X-ray, press "Watch a start" to see the pinion slide into the flywheel\'s ring gear while the armature spins.'],
['alternator','Turn on X-ray to see the spinning rotor inside the copper stator.'],
['throttleBody','In X-ray you can see the yellow butterfly flap; in Drive mode it opens with the throttle.'],
['fuelRail','In X-ray, each injector shows its spray just before its cylinder\'s intake stroke.'],
['hoses','In X-ray you can see the water pump impeller and the thermostat valve. Press "Cold start" to watch it open as the engine warms.'],
['battery','Turn on X-ray to see the six cells and their lead plates.'],
['catConverter','In X-ray you can see the honeycomb, which glows as it heats up.'],
['brakeBooster','In X-ray, use Drive mode\'s Brake button to see the diaphragm and master-cylinder piston move.'],
['wheels','In X-ray, press Brake in Drive mode to watch the pink pads clamp the disc.'],
['strut','Turn on X-ray to see the damper piston and its oil.'],
['acCompressor','In X-ray you can see the tilted swash plate driving the small pistons.']].forEach(([id,t])=>{P[id].c+=' '+t});
P.starter.act=[['start','▶ Watch a start']];P.crankSensor.act=[['start','▶ Watch a start']];P.hoses.act=[['coldstart','▶ Cold start']];P.ectSensor.act=[['coldstart','▶ Cold start']];
const FLOWTXT={
air:'the light-blue dots are air, from the snorkel through the filter, past the throttle and down each runner into a cylinder.',
fuel:'orange dots are petrol, travelling from the tank line along the rail to each injector. With X-ray on, each injector sprays just before its intake stroke.',
coolant:'the dots are coolant, changing from blue to red as the engine warms. Until the thermostat opens, coolant only circles inside the engine. Press "Cold start" below to watch the radiator loop join in.',
oil:'amber dots are oil: sucked from the sump by the pump, through the filter, along the main gallery to the crankshaft, up to the camshaft, then draining back down.',
exhaust:'the dots are exhaust gas leaving each cylinder, merging in the manifold and passing through the catalytic converter toward the tailpipe.',
electric:'yellow dots show current: the alternator charging the battery, and the battery feeding the fuse box and ECU. In the "Starting the engine" lesson, watch current rush to the starter.'};

/* ---------------- Lessons ---------------- */

/* Warning lights: 24x24 SVG paths (stroke), shared by the 2D dashboard and the 3D cluster. */
const PAR='M4 5a10 10 0 0 0 0 14 M20 5a10 10 0 0 1 0 14';
const WARN=[
{id:'battery',n:'Charging system',col:'red',p:'M3 7h18v12H3z M7 4h3v3H7z M14 4h3v3h-3z M6 13h4 M15 13h4 M17 11v4',what:'The alternator isn\'t charging the battery. The car is running on battery power alone.',act:'Switch off non-essential electrics and get to a workshop soon; the engine will stop when the battery runs flat. If the temperature light also comes on, the drive belt may have snapped: stop.',part:'alternator'},
{id:'oil',n:'Low oil pressure',col:'red',p:'M3 10h5l2-2h5l2 2 5-3v2l-5 6H6l-3-2z M20 16c0 1 1 1.6 1 2.4a1 1 0 0 1-2 0c0-.8 1-1.4 1-2.4',what:'Oil pressure has dropped too low to protect the engine\'s bearings.',act:'Stop safely and switch off as soon as you can. Check the oil level once it\'s cool, and don\'t drive until the cause is fixed.',part:'oilPump'},
{id:'temp',n:'Engine overheating',col:'red',p:'M11 3h2v10h-2z M12 13a3 3 0 1 0 .01 0 M14 6h3 M14 9h3 M3 21c2-1.4 4 1.4 6 0s4 1.4 6 0 4 1.4 6 0',what:'The coolant is too hot. (On some cars a blue version of this light means the engine is still cold.)',act:'Pull over safely, switch off and let it cool. Never open the radiator cap while hot. Check the coolant level when cold.',part:'radiator'},
{id:'mil',n:'Check engine',col:'amber',p:'M4 9h3V7h7v2h2l2 2h2v5h-2l-2 2H8l-2-2H4z M1 11v4 M8 4h5 M10 4v3',what:'The engine computer has found a fault in the engine or emissions system. Flashing means a severe misfire.',act:'Steady: get it scanned soon. Flashing: reduce speed, avoid hard acceleration and get it checked right away, as unburned fuel can overheat the catalytic converter.',part:'ecu'},
{id:'abs',n:'ABS fault',col:'amber',p:PAR,txt:'ABS',what:'The anti-lock braking system has switched itself off because of a fault.',act:'The normal brakes still work, but the wheels can lock in an emergency stop. Brake gently, leave extra distance and get it checked.',part:'absUnit'},
{id:'brake',n:'Brake system warning',col:'red',p:PAR+' M12 5.5a6.5 6.5 0 1 0 .01 0 M12 8.5v4.5 M12 15.5v.5',what:'The parking brake is on, or there\'s a fault such as low brake fluid.',act:'Release the parking brake fully. If it stays on, stop safely and check the brake fluid; don\'t drive if the pedal feels soft or low.',part:'brakeBooster'},
{id:'park',n:'Parking brake on',col:'red',p:PAR+' M12 5.5a6.5 6.5 0 1 0 .01 0',txt:'P',what:'The parking brake is applied. (Many cars combine this with the brake warning light.)',act:'Release it before driving away; driving with it on overheats and wears the rear brakes.',part:'rearWheels'},
{id:'srs',n:'Airbag (SRS) fault',col:'red',p:'M7 3.5a2 2 0 1 0 .01 0 M7 7v6h5l3 6 M7 10h4 M17 8a4 4 0 1 0 .01 0',what:'The airbag system has found a fault. It goes out a few seconds after you switch on if all is well.',act:'The airbags or belt pretensioners may not work in a crash. Get it checked promptly.',part:'airbags'},
{id:'belt',n:'Seatbelt reminder',col:'red',p:'M12 2.5a2 2 0 1 0 .01 0 M7 21v-8a5 5 0 0 1 10 0v8 M8.5 9.5l8 9',what:'A front seatbelt isn\'t fastened.',act:'Fasten it, and make sure everyone else does too.',part:'seatbelts'},
{id:'eps',n:'Power steering fault',col:'amber',p:'M10 5a7 7 0 1 0 .01 0 M3 12h14 M10 12v7 M21 7v6 M21 16v1',what:'The electric power steering has a fault and may have stopped assisting.',act:'You can still steer, but it will be much heavier. Drive carefully to a workshop.',part:'steeringColumn'},
{id:'fuel',n:'Low fuel',col:'amber',p:'M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16 M3 21h12 M7 6h4v4H7z M14 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V8l-3-3',what:'The tank is getting low; a few litres usually remain.',act:'Refuel soon. Running very low regularly isn\'t kind to the fuel pump, which is cooled by the fuel around it.',part:'fuelTank'},
{id:'door',n:'Door or boot open',col:'red',p:'M8 3h8l2 4v14H6V7z M6 11l-4 4',what:'A door or the boot isn\'t fully closed.',act:'Stop and close it properly before driving on.',part:'bodyStructure'},
{id:'key',n:'Immobilizer',col:'green',p:'M7 8a4 4 0 1 0 .01 0 M11 12h10 M18 12v3 M21 12v2',what:'The car checks a chip in the key before allowing fuel and spark. This light flashes if it doesn\'t recognise the key.',act:'Use the correct key. If it keeps flashing and the engine won\'t start, the key or system needs checking.',part:'ecu'},
{id:'head',n:'Headlights on',col:'green',p:'M11 5c-5 0-7 3.5-7 7s2 7 7 7z M14 8l7 2 M14 12l7 2 M14 16l7 2',what:'The headlights or parking lights are switched on.',act:'Information only.',part:'lights'},
{id:'high',n:'High beam on',col:'blue',p:'M11 5c-5 0-7 3.5-7 7s2 7 7 7z M14 7h8 M14 12h8 M14 17h8',what:'High beam is on.',act:'Dip to low beam for oncoming traffic and when following another car.',part:'lights'},
{id:'turn',n:'Indicators',col:'green',fill:true,p:'M2 12l6-6v4h3v4H8v4z M22 12l-6-6v4h-3v4h3v4z',what:'An indicator or the hazard lights are flashing.',act:'If it blinks about twice as fast as normal, a bulb has failed on that side.',part:'lights'}];
const WCOL={red:'#ff3b30',amber:'#ffb000',green:'#34c759',blue:'#3b82f6'};
const WMEAN={red:'Red: stop or act now',amber:'Amber: get it checked soon',green:'Green: information',blue:'Blue: information'};
const MODS=['The big picture','How the engine makes power','Systems that keep it alive','From engine to road','The whole car','Cabin, electrics & safety','Owner\'s toolkit'];
const step=(n,t,s,c)=>`<div class="step" style="--c:${c||'var(--red)'}"><b class="n">${n}</b><div><strong>${t}</strong><span>${s}</span></div></div>`;
const SCN={
gentle:[{v:0,thr:0.35,auto:{to:60}},'<b>Gentle start.</b> The converter slips for a moment, then locks. The CVT holds the engine at around 1,800 rpm and keeps raising the ratio, so the revs stay low while the speed climbs. Best for fuel economy.'],
hard:[{v:0,thr:1,auto:{to:100}},'<b>Floor it.</b> The engine jumps toward its power peak (above 6,000 rpm) and stays there while the CVT keeps changing ratio underneath it. That\'s the "rubber band" feel: revs rise first, then speed catches up. Watch the belt move steadily across both pulleys.'],
cruise:[{v:80,thr:0.25},'<b>Cruising at 80 km/h.</b> With a light foot, the belt sits high on the primary pulley and low on the secondary (near overdrive), and the engine ticks over at about 1,500 rpm.'],
coast:[{v:80,thr:0,auto:{to:15,rate:3}},'<b>Lift off.</b> The ECU cuts fuel while the wheels keep turning the engine (engine braking). The converter stays locked and the CVT lowers the ratio as you slow, ready to pull again.'],
stop:[{v:0,thr:0},'<b>Stopped in D, foot on the brake.</b> The engine idles and the orange impeller spins, but the turbine and everything after it stay still. The converter is slipping completely, which is why the car creeps forward when you release the brake.']};
const LESSONS=[
{id:'l1',m:0,t:'How a car moves',scene:{focus:['engineBlock','cylinderHead','valveCover','transmission','driveshafts','wheels'],labels:1,run:1,speed:30},
body:`<p class="tag">Every car does one basic job: it turns the energy stored in fuel into motion. In the car this course uses as its example, a 1.5-litre petrol saloon with a CVT automatic, that happens in a chain of five links.</p>
<div class="steps">
${step(1,'Fuel tank','Petrol stores chemical energy. This car\'s tank holds 40 litres, at the back of the car.','#ffb347')}
${step(2,'Engine','Burns tiny amounts of fuel with air, thousands of times a minute. Each burn pushes a piston, and the pistons spin a crankshaft.','#c9ced6')}
${step(3,'CVT transmission','Converts the engine\'s fast spin into the right wheel speed, from pulling away to highway cruising.','#7bd66b')}
${step(4,'Driveshafts','Carry that spin to the two front wheels.','#7bd66b')}
${step(5,'Tyres','Push against the road, and the car moves.','#ff7aa8')}
</div>
<p>Everything else under the bonnet exists to keep that chain working: air and fuel to feed the engine, a spark to light it, coolant and oil to stop it overheating or seizing, an exhaust to clear it out, and electrics to start it and run the computer that coordinates it all. You'll meet each of them.</p>
<div class="try"><b>Try it:</b> drag to rotate the model, scroll or pinch to zoom, right-drag (two fingers on touch) to pan. Click any part to learn about it. The highlighted parts are the five links above.</div>`},
{id:'l2',m:0,t:'Opening the bonnet: a map',scene:{labels:1,cam:'reset'},
body:`<p class="tag">Stand in front of the car with the bonnet up. Here's how to read what you see.</p>
<div class="steps">
${step('F','Front: radiator and fans','Right behind the grille, where they get the most air.','#3fd1c7')}
${step('B','Back: the firewall','A steel wall between the engine bay and the cabin. The brake booster is mounted on it, in line with the brake pedal.','#ff7aa8')}
${step('M','Middle: engine + CVT','The engine sits sideways ("transverse") with the CVT bolted to its end, driving the front wheels. Almost every small car uses this compact layout.','#c9ced6')}
${step('S','Sides: strut towers','The round domes on each side are the tops of the front suspension.','#ff7aa8')}
</div>
<p>Some caps are meant for you: the oil filler, the dipstick, the coolant bottle, the brake fluid and the washer fluid. In this model, <b>yellow marks what you can check yourself</b>. Most other things are best left to a mechanic.</p>
<p class="note">The model is a simplified layout of this car's 1.5 i-VTEC engine bay. Shapes are stylised and positions are approximate so that every part is easy to see and click.</p>`},
{id:'l3',m:1,t:'The big idea: suck, squeeze, bang, blow',scene:{xray:1,run:1,speed:16,cam:'engine',focus:['engineBlock','cylinderHead','valveCover','pistons','crankshaft','valves','camshaft','ignitionCoils','timingChain','oilPan']},
body:`<p class="tag">An engine is an air pump that sets fire to what it pumps. Each of the four cylinders repeats four steps, over and over.</p>
<div class="steps">
${step(1,'Suck: intake','The piston moves down, the intake valves open, and air with a mist of fuel is drawn in.','#4da3ff')}
${step(2,'Squeeze: compression','Valves shut. The piston rises and squeezes the mixture to about a tenth of its volume.','#a877ff')}
${step(3,'Bang: power','The spark plug fires. The burning gas expands and shoves the piston down hard. This is the only step that makes power.','#ff8a1e')}
${step(4,'Blow: exhaust','The exhaust valves open and the rising piston pushes the burned gas out.','#8a9099')}
</div>
<p>X-ray mode is on. Watch the colour inside each cylinder: <b style="color:#4da3ff">blue</b> is fresh mixture, <b style="color:#a877ff">purple</b> is being squeezed, <b style="color:#ff8a1e">orange</b> is burning, <b style="color:#8a9099">grey</b> is exhaust. Look for the yellow flash of each spark.</p>`},
{id:'l4',m:1,t:'The four-stroke cycle, step by step',scene:{xray:1,run:0,cam:'engine',focus:['engineBlock','cylinderHead','valveCover','pistons','crankshaft','valves','camshaft','ignitionCoils','timingChain','oilPan']},
body:`<p class="tag">Step through the cycle half a crankshaft turn at a time. Each stroke is half a revolution, so one full cycle takes two revolutions.</p>
<div class="ctl"><button class="btn pri" data-act="step">Step one stroke →</button><button class="btn" data-act="play">▶ Play / pause</button></div>
<p>Keep an eye on the panel at the top left of the 3D view: it shows which stroke each cylinder is on.</p>
<h4>Why four cylinders?</h4>
<p>Only one stroke in four makes power. With four cylinders staggered in the firing order 1-3-4-2, some cylinder is always on its power stroke, so the crankshaft gets a push every half-turn. That's what makes the engine smooth.</p>
<h4>This engine in numbers</h4>
<p>Each cylinder sweeps about 374 cc. At 3,000 rpm, each cylinder completes 1,500 cycles a minute. Across all four, that's 100 combustions every second. At its 6,600 rpm power peak, the engine makes 119 PS (about 118 bhp); its maximum pulling force, 145 Nm of torque, arrives at 4,600 rpm.</p>`},
{id:'st',m:1,t:'Starting the engine',scene:{xray:1,run:0,cam:'starter',quiet:1,flows:'electric',focus:['starter','battery','crankshaft','torqueConverter','crankSensor','camSensor','ignitionCoils','fuelRail','pistons','engineBlock','cylinderHead','valveCover','transmission']},parts:['starter','battery','crankSensor','camSensor'],extra:'start',
body:`<p class="tag">Everything that happens in the couple of seconds after you press START.</p>
<div class="steps">
${step(0,'Ignition on','The ECU wakes up and the fuel pump hums for a moment to pressurise the fuel rail.','#ffb347')}
${step(1,'Starter engages','The solenoid pushes the starter\'s pinion gear into the big ring gear on the flexplate and switches battery power to the motor.','#b58cff')}
${step(2,'Cranking','The starter spins the engine at a few hundred rpm. The crank and cam sensors tell the ECU exactly where each piston is.','#f472d0')}
${step(3,'Fuel and spark','The ECU fires the right injectors and spark plugs in firing order 1-3-4-2, with extra fuel if the engine is cold.','#ffe14d')}
${step(4,'It catches','Combustion takes over, the pinion springs back, and idle settles (a little higher when cold). The alternator starts recharging the battery.','#7bd66b')}
</div>`},
{id:'l5',m:1,t:'Bottom end: block, pistons, crankshaft',scene:{xray:1,run:1,speed:14,cam:'engine',focus:['engineBlock','pistons','crankshaft','oilPan']},parts:['engineBlock','pistons','crankshaft','oilPan'],
body:`<p class="tag">The "bottom end" is the heavy, rotating core.</p>
<p>The block holds everything. The pistons take the hit of each combustion. Connecting rods pass that push down to the crankshaft, which turns it into rotation. The oil pan underneath holds the oil that keeps it all from grinding itself apart.</p>
<p>Open each part below and work your way down through its levels, from basics to deep dive.</p>`},
{id:'l6',m:1,t:'Top end: head, valves, camshaft, i-VTEC',scene:{xray:1,run:1,speed:14,cam:'head',focus:['cylinderHead','valves','camshaft','valveCover','timingChain']},parts:['cylinderHead','valves','camshaft','valveCover','timingChain'],
body:`<p class="tag">The "top end" controls how the engine breathes.</p>
<p>Air can only enter and leave a cylinder when its valves allow it, and the camshaft decides exactly when, driven by the timing chain from the crankshaft. The famous i-VTEC system lives up here, giving the engine a gentle profile for economy and an aggressive one for power.</p>
<p>In the X-ray view, watch the blue intake valves and orange exhaust valves take turns to open.</p>`},
{id:'l7',m:2,t:'Breathing in: the air intake',scene:{sys:'air',run:1,speed:22,flows:'air'},parts:['airBox','throttleBody','intakeManifold'],
body:`<p class="tag">Follow the air: snorkel → air filter → throttle body → intake manifold → intake valves.</p>
<p>A 1.5-litre engine at 3,000 rpm swallows somewhere around 2,000 litres of air a minute. Every litre has to be cleaned, measured and shared out evenly between the four cylinders. The throttle is the single most important control on the engine: it's what your right foot is really operating.</p>`},
{id:'l8',m:2,t:'Feeding it: the fuel system',scene:{sys:'fuel',run:1,speed:16,flows:'fuel',xray:1},parts:['fuelRail'],
body:`<p class="tag">Petrol starts in the 40-litre tank at the back of the car.</p>
<p>An electric pump inside the tank pushes it forward through a steel line to the fuel rail on the engine. From there, four injectors spray it into the intake ports, measured and timed by the ECU for every single intake stroke.</p>
<p>The target is about 14.7 kg of air for every 1 kg of petrol, the ratio at which all the fuel and all the oxygen can be used up. The ECU keeps the mixture hovering around that point almost all the time.</p>`},
{id:'l9',m:2,t:'Lighting it: the ignition system',scene:{sys:'ignition',xray:1,run:1,speed:14},parts:['ignitionCoils'],
body:`<p class="tag">A spark of tens of thousands of volts, timed to a fraction of a millisecond.</p>
<p>Each of the four coils sits directly on its spark plug. The ECU decides exactly when each one fires, based on engine speed, load and whether the knock sensor hears trouble. X-ray mode is on so you can see the plugs flash in the order 1-3-4-2.</p>`},
{id:'l10',m:2,t:'Keeping cool: the cooling system',scene:{sys:'cooling',run:1,speed:30,flows:'coolant',xray:1},extra:'cool',parts:['radiator','fans','coolantTank','hoses','ectSensor'],
body:`<p class="tag">Follow the coolant: water pump → passages around the cylinders → thermostat → upper hose → radiator → lower hose → back to the pump.</p>
<p>The engine wants to run at about 90 °C: hot enough to be efficient, cool enough to be safe. The thermostat keeps coolant inside the engine until it's warm, the radiator sheds heat, the fans help when you're slow, and the reservoir handles the expansion as the coolant heats up.</p>
<p class="note"><b>Safety:</b> never open the radiator cap or coolant reservoir cap while the engine is hot.</p>`},
{id:'l11',m:2,t:'Staying slippery: lubrication',scene:{sys:'oil',run:1,speed:22,flows:'oil',xray:1},parts:['oilPump','oilPan','oilFilter','dipstick','oilCap'],
body:`<p class="tag">Oil is the engine's lifeblood.</p>
<p>The pump (inside the engine; see it in X-ray) pulls oil from the sump, pushes it through the filter, then to the bearings, camshaft, valve gear, timing chain and VTEC mechanism. It drains back down and goes round again, many times a minute. You check it with the dipstick and top it up through the filler cap.</p>`},
{id:'l12',m:2,t:'Breathing out: the exhaust',scene:{sys:'exhaust',run:1,speed:22,flows:'exhaust',xray:1},parts:['exhaustManifold','catConverter','o2Sensors'],
body:`<p class="tag">Getting rid of burned gas, and cleaning it on the way out.</p>
<p>The exhaust manifold gathers gas from all four cylinders. Oxygen sensors report back to the ECU, the catalytic converter cleans up the harmful gases, and the pipe carries what's left under the car to the silencers and out the back.</p>`},
{id:'l13',m:2,t:'Electrics and the brain',scene:{sys:'electrical',run:1,speed:30,flows:'electric',xray:1},parts:['battery','alternator','starter','fuseBox','ecu','accessoryBelt'],
body:`<p class="tag">The battery starts the car; the alternator runs it; the ECU thinks for it.</p>
<p>Starting: battery → starter motor → spins the engine. Running: the drive belt spins the alternator, which powers everything and recharges the battery. Fuses protect each circuit. The ECU reads sensors and controls fuel, spark, VTEC and the fans hundreds of times a second.</p>`},
{id:'t1',m:3,t:'Where the engine meets the gearbox',scene:{xray:1,run:1,speed:22,cam:'joint',focus:['crankshaft','torqueConverter','transmission','cvtPulleys','engineBlock']},parts:['torqueConverter','crankshaft','cvtPulleys'],
body:`<p class="tag">The crankshaft has to hand its spin to the gearbox, but the engine must keep running even when the wheels are stopped.</p>
<div class="steps">
${step(1,'Crankshaft & flexplate','The back end of the crankshaft carries a thin steel disc, the flexplate, with the starter\'s ring gear around its edge.','#ff8a3d')}
${step(2,'Torque converter','Bolted to the flexplate. Its impeller spins with the engine and drives the turbine through oil, not metal.','#ffc94a')}
${step(3,'Input shaft','The turbine turns the CVT\'s input shaft, which carries the primary pulley.','#ff8a3d')}
</div>
<p>A manual car does this with a clutch pedal. This car's CVT does it automatically, which is why you can stop in D without stalling, and why the car creeps when you lift off the brake.</p>
<div class="try"><b>Look closely:</b> X-ray is on, and the car is stopped in D with the engine running. The orange impeller spins with the engine while the yellow turbine and everything after it stay still. Press <b>Drive</b> in the toolbar, then "Accelerate to 100", to see the turbine catch up.</div>`},
{id:'sn',m:2,t:'Sensors: how the ECU sees',scene:{sys:'sensors',run:1,speed:22,labels:1},parts:['crankSensor','camSensor','mapSensor','o2Sensors','knockSensor','ectSensor','ecu'],extra:'ecu',
body:`<p class="tag">The ECU never sees the engine. It only knows what a handful of sensors tell it, many times a second.</p>
<p>Below is a live view of what the ECU is reading and deciding in this simulator. Try the experiments, then open each sensor for the details.</p>`},
{id:'l14',m:3,t:'The CVT: no gears, infinite ratios',scene:{xray:1,cam:'cvt',focus:['transmission','torqueConverter','cvtPulleys','finalDrive'],drive:{v:0,thr:0.6,auto:{to:100}}},parts:['transmission','cvtPulleys'],extra:'cvt',
body:`<p class="tag">Why does a car need a transmission at all?</p>
<p>The engine likes to spin between about 1,000 and 6,500 rpm. The wheels need anything from zero to over 1,000 rpm on the highway. And pulling away needs lots of turning force. The transmission solves all three by trading speed for force, the way low gears on a bicycle do.</p>
<div class="try"><b>In the 3D view:</b> X-ray is on and the car is accelerating to 100 km/h. Watch the steel belt climb the orange primary pulley while it sinks on the green secondary one. Use the drive panel to replay it, or pick "Floor it" first.</div>
<h4>Play with a CVT</h4>`},
{id:'t2',m:3,t:'Final drive and differential',scene:{xray:1,cam:'diff',focus:['finalDrive','cvtPulleys','driveshafts','wheels','transmission'],drive:{v:40,thr:0.35}},parts:['finalDrive','driveshafts'],
body:`<p class="tag">The last gears inside the gearbox, and the reason the wheels can take corners smoothly.</p>
<p>The CVT's secondary shaft carries a small pinion gear that drives a much bigger ring gear, slowing the spin and multiplying the force once more. The ring gear carries the differential, which feeds the two driveshafts.</p>
<p>Together, the CVT and the final drive set the overall gearing: <b>engine speed = wheel speed × CVT ratio × final-drive ratio.</b></p>
<div class="try"><b>In the 3D view:</b> the car is cruising at 40 km/h. Compare the small green pinion with the big ring gear it drives, and notice that the ring gear and the wheels turn together.</div>
<p class="note">Gear sizes and the gear layout in the model are simplified.</p>`},
{id:'t3',m:3,t:'Engine and CVT working together',scene:{xray:1,cam:'drivetrain',quiet:1,focus:['engineBlock','cylinderHead','valveCover','pistons','crankshaft','camshaft','valves','timingChain','oilPan','torqueConverter','transmission','cvtPulleys','finalDrive','driveshafts','wheels'],drive:{v:0,thr:0.35,auto:{to:60}}},
body:`<p class="tag">The engine makes the power; the CVT decides at what engine speed. Here's how they cooperate, from the simple idea down to the computer control.</p>
<h4>Try a scenario</h4>
<div class="ctl" id="scBtns">${[['gentle','Gentle start'],['hard','Floor it'],['cruise','Cruise at 80'],['coast','Lift off'],['stop','Stopped in D']].map(([k,t])=>`<button class="btn${k==='gentle'?' pri':''}" data-act="sc" data-sc="${k}">${t}</button>`).join('')}</div>
<p class="note" id="scTxt">${SCN.gentle[1]}</p>
<h4>Go deeper</h4>`,
levels:[
{t:'1 · Simple picture',h:`<p>Think of the engine as a cyclist. It has a narrow range of pedalling speeds where it's strong and efficient, and it can't go from standstill to 100 km/h in one gear. The CVT is like a bike with infinitely many gears that shifts itself, all the time.</p>
<p>Press the accelerator gently and the CVT keeps the engine relaxed while speed builds. Press hard and it lets the engine rev to where it makes the most power, then holds it there while the car catches up.</p>
<p>So the engine decides <b>how much</b> power is available; the CVT decides <b>at what engine speed</b> you get it.</p>`},
{t:'2 · Mechanics',h:`<div class="steps">
${step(1,'Crankshaft','Engine speed, from about 750 rpm at idle to 6,600 rpm at peak power.','#ff8a3d')}
${step(2,'Torque converter','Slips so you can stop, multiplies torque as you pull away, then locks for a direct link.','#ffc94a')}
${step(3,'Primary pulley','Turns with the input shaft. Its sheaves move to set the belt\'s radius.','#ff8a3d')}
${step(4,'Steel push belt','Carries the power across at whatever radius the pulleys set.','#c9ced6')}
${step(5,'Secondary pulley','Turns slower or faster than the primary by the CVT ratio: about 2.5:1 down to 0.4:1 in this simulator.','#6fd46a')}
${step(6,'Final drive','A fixed gear reduction: pinion to ring gear.','#6fd46a')}
${step(7,'Differential & driveshafts','Splits the drive between the two front wheels and lets them turn at different speeds in corners.','#6fd46a')}
${step(8,'Wheels','Turn the force into motion on the road.','#ff7aa8')}
</div>
<p>Every reduction trades speed for force. Pulling away, the low CVT ratio and the final drive multiply the engine's 145 Nm many times over at the wheels (roughly engine torque × CVT ratio × final-drive ratio, before losses). At cruising speed the CVT moves into overdrive and the engine turns slowly for economy.</p>`},
{t:'3 · Computer control',h:`<p>Two computers share the job: the engine ECU and the transmission control unit. They constantly exchange pedal position, engine speed, road speed and load, and each adjusts to the other.</p>
<div class="steps">
${step('a','Light throttle','Aim for a low engine speed (around 1,500 to 2,000 rpm) and raise the ratio quickly. Best fuel economy.','#4da3ff')}
${step('b','Heavy throttle','Let the engine jump toward peak power and hold it there while the ratio changes. Fastest acceleration, with the "rubber band" feel. This car\'s CVT also imitates stepped gear changes under hard acceleration so it feels more natural.','#ff8a1e')}
${step('c','Lock-up','As soon as it\'s smooth to do so, the converter\'s lock-up clutch engages so no energy is wasted as slip.','#ffc94a')}
${step('d','Lifting off','The ECU cuts fuel while the wheels turn the engine (engine braking). The paddles or S mode hold lower ratios for stronger engine braking downhill.','#8a9099')}
${step('e','Belt clamping','Oil pressure on the pulleys is set from engine torque: just enough to stop the belt slipping.','#c9ced6')}
</div>
<p class="note">The drive simulator uses simplified rules and illustrative numbers to show these behaviours. It isn't this car's actual calibration.</p>`}]},
{id:'l15',m:3,t:'Driveshafts, wheels and suspension',scene:{focus:['driveshafts','wheels','strut','transmission'],labels:1},parts:['driveshafts','wheels','strut'],
body:`<p class="tag">The last links in the chain.</p>
<p>Power leaves the CVT through two driveshafts with flexible joints at each end, so the wheels can steer and ride over bumps while still being driven. The struts hold the car up and keep the tyres pressed onto the road.</p>`},
{id:'l16',m:3,t:'Stopping and steering',scene:{focus:['brakeBooster','wheels'],labels:1},parts:['brakeBooster','wheels'],
body:`<p class="tag">Brakes turn motion into heat; steering points the front wheels.</p>
<p>Your foot pushes the pedal, the booster multiplies the force, the master cylinder turns it into fluid pressure, and the calipers clamp the discs. ABS steps in if a wheel is about to lock.</p>
<p>Steering on this car is electric (EPS): an electric motor assists you, so there's no power-steering pump, belt or fluid in the engine bay. One less thing to check.</p>`},
{id:'l17',m:3,t:'Extras: AC and washers',scene:{sys:'comfort',run:1,speed:30},parts:['acCompressor','washerTank'],
body:`<p class="tag">Not needed to drive, but very much needed in hot-weather traffic.</p>
<p>The AC compressor rides on the same belt as the alternator and moves heat from the cabin out through the condenser at the front. The washer tank is simple, but it's one of the fluids you're expected to keep topped up.</p>`},
{id:'c1',m:4,t:'Zoom out: the whole car',scene:{car:1,cam:'carHome',run:1,speed:22},parts:['steeringColumn','frontSuspension','rearSuspension','fuelTank','exhaustSystem','absUnit'],
body:`<p class="tag">Time to step back from the engine bay and see how everything fits into the whole car.</p>
<div class="steps">
${step('F','Front: engine bay','Engine, CVT, radiator and battery, plus the front suspension and steering rack.','#c9ced6')}
${step('C','Middle: cabin','Steering wheel and pedals up front, seats behind. Under the floor run the brake lines, the fuel line and the exhaust.','#8fa3ff')}
${step('T','Under the rear seat: fuel tank','The tank sits ahead of the rear axle, where a crash is least likely to reach it.','#ffb347')}
${step('B','Back: rear axle and boot','The torsion-beam rear suspension, drum brakes and the exhaust silencer, under the 510-litre boot.','#ff7aa8')}
</div>
<p>This car is 4,440 mm long and 1,695 mm wide, with 2,600 mm between the front and rear wheels (the wheelbase). Everything that makes it go sits at the front; the rear wheels aren't driven and just roll.</p>
<p class="note">The body is see-through in this view. Use <b>Whole car</b> in the toolbar any time to switch between this view and the close-up engine bay. Wheels are to scale; engine-bay parts are drawn larger so they're easy to click.</p>`},
{id:'c2',m:4,t:'Steering: from your hands to the wheels',scene:{car:1,cam:'steering',focus:['steeringColumn','steeringRack','wheels','frontSuspension','strut'],labels:1},parts:['steeringColumn','steeringRack'],extra:'steer',
body:`<p class="tag">A full turn of the steering wheel moves the front wheels only a little: steering is a gearbox too.</p>
<div class="steps">
${step(1,'Steering wheel & column','A torque sensor in the column measures how hard you\'re turning.','#ff7aa8')}
${step(2,'EPS motor','Adds force through a small worm gear: lots when parking, less at speed.','#ff7aa8')}
${step(3,'Pinion & rack','The pinion at the bottom of the column slides the toothed rack sideways.','#ff7aa8')}
${step(4,'Tie rods & wheels','Tie rods push and pull the steering arms, and each wheel pivots around its strut and lower ball joint.','#ff7aa8')}
</div>
<div class="try"><b>Try it:</b> drag the slider and watch the steering wheel, the rack and the two front wheels. The inner wheel turns more than the outer one.</div>`},
{id:'c3',m:4,t:'Suspension: front and rear',scene:{car:1,cam:'susp',focus:['rearSuspension','rearWheels','frontSuspension','strut','wheels'],labels:1},parts:['frontSuspension','strut','rearSuspension'],extra:'bump',
body:`<p class="tag">Suspension does two jobs at once: it keeps the tyres pressed onto the road, and keeps the bumps away from you.</p>
<p>Springs carry the car's weight and absorb bumps; shock absorbers (dampers) stop the springs bouncing. At the front, MacPherson struts and lower control arms let the wheels steer as well as move up and down. At the back, a torsion beam joins the two wheels.</p>
<div class="try"><b>Try it:</b> one rear wheel hitting a bump twists the beam; both together lift it evenly. Watch the coil spring compress.</div>`},
{id:'c4',m:4,t:'The complete brake system',scene:{car:1,xray:1,cam:'brakes',focus:['brakeBooster','absUnit','wheels','rearWheels'],flows:'brake',labels:1,drive:{v:60,thr:0.3}},parts:['brakeBooster','absUnit','wheels','rearWheels'],extra:'brakes',
body:`<p class="tag">From your foot to four wheels in a fraction of a second.</p>
<div class="steps">
${step(1,'Pedal & booster','Engine vacuum multiplies the force of your foot.','#ff7aa8')}
${step(2,'Master cylinder','Turns that force into fluid pressure, in two separate circuits for safety.','#ff7aa8')}
${step(3,'ABS unit','Passes pressure through, or pulses it if a wheel starts to lock.','#ff7aa8')}
${step(4,'Front discs','Calipers clamp pads onto ventilated discs; they do most of the work.','#ff7aa8')}
${step(5,'Rear drums','Shoes press outward inside the drums; they also serve the parking brake.','#ff7aa8')}
</div>
<div class="try"><b>Try it:</b> press "Normal stop", then "Panic stop". Pink dots show the brake fluid. In the panic stop, watch the pads pulse as ABS stops the wheels locking.</div>`},
{id:'c5',m:4,t:'From fuel tank to tailpipe',scene:{car:1,xray:1,cam:'under',focus:['fuelTank','fuelRail','intakeManifold','exhaustManifold','catConverter','exhaustSystem','o2Sensors'],flows:['fuel','exhaust'],run:1,speed:22,labels:1},parts:['fuelTank','exhaustSystem','catConverter'],
body:`<p class="tag">Follow the petrol in and the exhaust out, along the whole length of the car.</p>
<p>Fuel (orange dots) leaves the pump in the tank and runs forward under the floor to the fuel rail and injectors. Exhaust (tan dots) leaves the manifold, passes through the catalytic converter, the resonator in the middle and the silencer at the back, and exits from the tailpipe.</p>
<p>Both run under the floor, protected by heat shields and held on rubber hangers. X-ray is on so you can see the pump and fuel level inside the tank and the baffles inside the silencer.</p>`},
{id:'e1',m:5,t:'Inside the cabin',scene:{car:1,cam:'cabin',focus:['instrumentCluster','steeringColumn','pedals','hvacUnit','airbags','seatbelts','canBus'],labels:1},parts:['instrumentCluster','pedals','hvacUnit','canBus'],
body:`<p class="tag">Everything you touch and see from the driver's seat connects to a system you've already met.</p>
<div class="steps">
${step(1,'Instrument cluster','Dials and warning lights, fed by the car\'s data network.','#b58cff')}
${step(2,'Steering wheel & pedals','Steering, brake and accelerator: your direct controls.','#ff7aa8')}
${step(3,'Climate control unit','Behind the dashboard: a fan, filter, AC evaporator and heater core.','#8fa3ff')}
${step(4,'Airbags & seatbelts','Folded into the wheel and dashboard, and anchored to the pillars and floor.','#a3e635')}
${step(5,'Body control unit','Under the dashboard: runs the lights, locks, wipers and indicators.','#22d3ee')}
</div>`},
{id:'e2',m:5,t:'Reading the dashboard',scene:{car:1,cam:'cluster'},extra:'dash',
body:`<p class="tag">Warning lights are the car's way of telling you what's wrong, and how urgent it is.</p>
<p>The colour tells you how urgent it is: <b style="color:#ff3b30">red</b> means stop or act now, <b style="color:#c98a00">amber</b> means get it checked soon, and <b style="color:#1f9d55">green</b> or <b style="color:#3b82f6">blue</b> are just information. Click any light to learn what it means. The cluster in the 3D view lights up too.</p>`},
{id:'e3',m:5,t:'Climate control: heating and AC',scene:{car:1,xray:1,cam:'hvac',focus:['hvacUnit','acCompressor','instrumentCluster'],flows:'cabin',run:1,speed:22,labels:1},parts:['hvacUnit','acCompressor'],extra:'hvac',
body:`<p class="tag">Cooling uses the AC; heating uses free heat from the engine coolant.</p>
<p>Air is pulled in by the blower, cleaned by the cabin filter, cooled by the evaporator, then the yellow blend door decides how much of it passes the hot heater core before it reaches the vents. The dots show the air: blue when cold, orange when warm.</p>`},
{id:'e4',m:5,t:'Lights, wipers and the car\'s network',scene:{car:1,cam:'carFront',flows:'data',run:1,speed:22,focus:['lights','wipers','canBus','instrumentCluster','ecu','absUnit','fuseBox','battery'],labels:1},parts:['lights','wipers','canBus','fuseBox'],extra:'lights',
body:`<p class="tag">Many small computers, one shared network.</p>
<p>The cyan dots are messages on the data network, travelling between the engine computer, ABS unit, body control unit, instrument cluster, power steering and airbag unit. Flip the switches below and watch the lights and wipers respond.</p>`},
{id:'e5',m:5,t:'Safety: crumple zones, belts and airbags',scene:{car:1,cam:'crash',focus:['bodyStructure','airbags','seatbelts','steeringColumn'],labels:1,dummy:1},parts:['bodyStructure','seatbelts','airbags'],extra:'crash',
body:`<p class="tag">A crash is over in about a tenth of a second. Everything here is designed to work inside that window.</p>
<div class="steps">
${step('0','Impact (0 ms)','The yellow crumple zone starts folding, absorbing energy.','#facc15')}
${step('15','Decision (≈15 ms)','Crash sensors and the airbag unit decide whether to deploy.','#a3e635')}
${step('20','Belts tighten (≈20 ms)','Pretensioners pull the slack out of the seatbelts.','#a3e635')}
${step('30','Airbags full (≈30 ms)','The bags inflate before the occupant reaches them.','#f5f5f0')}
${step('60','Occupant caught (≈60 ms on)','The belt gives a little (load limiter) as the person moves into the bag; the bag vents and the red cage keeps its shape.','#ef4444')}
</div>
<p style="font-size:14px;color:var(--muted)">Timings are typical round figures; the animation runs hundreds of times slower than reality.</p>`},
{id:'l18',m:6,t:'Your five-minute bonnet check',scene:{focus:['dipstick','oilCap','coolantTank','brakeBooster','washerTank','battery','wheels'],labels:1},extra:'check',
body:`<p class="tag">Do this every couple of weeks and before long trips. Car parked on level ground, engine off and cool.</p>`},
{id:'l19',m:6,t:'Sounds, smells and warning lights',scene:{cam:'reset'},extra:'symptoms',
body:`<p class="tag">A car usually tells you when something's wrong. Click a symptom to see the part involved.</p>`},
{id:'o1',m:6,t:'Troubleshooting, step by step',scene:{cam:'reset'},extra:'trouble',
body:`<p class="tag">Pick a problem and answer a few questions. Each answer narrows down the likely cause and links to the parts involved.</p>
<p class="note">These guides point to likely causes; they aren't a diagnosis. If in doubt, especially with brakes, steering, overheating or oil pressure, stop and get professional help.</p>`},
{id:'o2',m:6,t:'Buying a used car: inspection checklist',scene:{car:1,cam:'carHome'},extra:'used',
body:`<p class="tag">A walk-around you can do in half an hour, before paying for a professional inspection.</p>
<p>Tick items off as you go; your ticks are saved in this browser. Each check links to the part in the 3D model, so you know what you're looking at.</p>`},
{id:'o3',m:6,t:'Driving a CVT well',scene:{xray:1,cam:'drivetrain',quiet:1,focus:['engineBlock','cylinderHead','valveCover','pistons','crankshaft','torqueConverter','transmission','cvtPulleys','finalDrive','driveshafts','wheels'],drive:{v:0,thr:0.35}},parts:['transmission','torqueConverter','cvtPulleys'],
body:`<p class="tag">A CVT rewards a smooth right foot. Try the difference in the simulator, then read the habits that keep it healthy.</p>
<div class="ctl" id="scBtns">${[['gentle','Gentle start'],['hard','Floor it'],['coast','Lift off']].map(([k,t])=>`<button class="btn${k==='gentle'?' pri':''}" data-act="sc" data-sc="${k}">${t}</button>`).join('')}</div>
<p class="note" id="scTxt">Press a button to compare. Watch the engine rpm and the CVT ratio in the drive panel.</p>
<div class="steps">
${step(1,'Squeeze, don\'t stab','Smooth, progressive throttle lets the CVT keep revs low. Flooring it makes the revs flare (the "rubber band" feel) for little extra pace.','#ff8a3d')}
${step(2,'Use the brake on hills, not the throttle','Holding the car still on a slope with the accelerator overheats the fluid. Use the brake or parking brake.','#ff7aa8')}
${step(3,'Stop fully before changing direction','Only move between D, R and P with the car stationary and your foot on the brake.','#7bd66b')}
${step(4,'Don\'t coast in neutral','You lose engine braking and some control, and in gear the engine already cuts fuel when you lift off.','#8a9099')}
${step(5,'Engine-brake on long descents','Use the paddles or a lower mode so the brakes don\'t overheat.','#ffc94a')}
${step(6,'Flooded roads','Don\'t drive through water deep enough to reach the bottom of the doors. If the engine stalls in water, don\'t restart it: water in the cylinders can wreck the engine.','#4da3ff')}
${step(7,'Towing','Many automatics and CVTs shouldn\'t be towed with the driven wheels on the ground. Check the owner\'s manual; use a flatbed if in doubt.','#c9ced6')}
${step(8,'Fluid on schedule','CVT fluid changes at the specified interval are the best thing you can do for its life.','#6fd46a')}
</div>`},
{id:'o4',m:6,t:'Car myths: true or false?',scene:{cam:'reset'},extra:'myths',
body:`<p class="tag">Twelve things people often say about cars. Which are true?</p>`},
{id:'l20',m:6,t:'Final quiz',scene:{cam:'reset'},extra:'final',
body:`<p class="tag">Eight questions across the whole course. Answer them all to finish.</p>`}
];
const L={};LESSONS.forEach((l,i)=>{l.i=i;L[l.id]=l});


/* ---------------- Stage 4: owner's toolkit ---------------- */
const URG={stop:['Stop: don\'t drive on until it\'s checked','#ff3b30'],soon:['Get it checked soon','#c98a00'],ok:['Not urgent','#1f9d55']};
const TREES={
nostart:{t:'Car won\'t start',root:'a',n:{
 a:{q:'What happens when you press START or turn the key?',o:[['Nothing at all: no lights, no sounds','L1'],['Dashboard lights come on, but just a click or rapid clicking','b'],['The engine turns over normally but won\'t fire','c'],['It starts, then dies straight away','L6']]},
 L1:{u:'soon',c:'The battery is completely flat, or a battery terminal is loose or corroded.',d:'Check that the battery terminals are tight and clean. Try a jump-start, following the owner\'s manual, or call roadside assistance. If it starts on a jump but goes flat again, have the battery and charging system tested.',p:['battery','fuseBox']},
 b:{q:'Do the dashboard lights dim a lot when you try to start?',o:[['Yes, they dim or go out','L2'],['No, they stay bright','L3']]},
 L2:{u:'soon',c:'A weak battery: enough charge for the lights, but not for the starter motor.',d:'Jump-start it or charge the battery, then have it tested. A battery that keeps going flat points to a charging fault or something draining it while parked.',p:['battery','alternator']},
 L3:{u:'soon',c:'A starter motor or solenoid fault, or a poor connection to it. On an automatic it can also be the selector not fully in P.',d:'Make sure the selector is fully in P, or try starting in N. If you still hear one click with bright lights, the starter or its wiring needs a mechanic.',p:['starter','battery']},
 c:{q:'Is the key (immobilizer) light flashing?',o:[['Yes','L4'],['No, or I can\'t tell','d']]},
 L4:{u:'soon',c:'The immobilizer doesn\'t recognise the key, so the engine computer won\'t allow fuel and spark.',d:'Try the spare key. If the spare works, the first key\'s chip may be the problem. If neither works, the system needs checking.',p:['ecu']},
 d:{q:'When you switch on the ignition, do you hear the fuel pump hum for a moment at the back, and is there fuel in the tank?',o:[['No hum, or the tank might be empty','L5'],['Yes, and there\'s fuel','L7']]},
 L5:{u:'soon',c:'No fuel reaching the engine: an empty tank, or a fuel pump, fuse or relay problem.',d:'Add fuel first: fuel gauges can mislead near empty. If there\'s fuel and no pump hum, check the fuel pump fuse; otherwise the pump or its relay needs a mechanic.',p:['fuelTank','fuseBox']},
 L7:{u:'soon',c:'An ignition or sensor fault (for example the crankshaft position sensor), or a flooded engine.',d:'Don\'t crank for more than about 10 seconds at a time, and wait between tries. Get the fault codes read; a failed crank sensor is a common cause of "cranks but won\'t start".',p:['crankSensor','ignitionCoils','ecu']},
 L6:{u:'soon',c:'Often the immobilizer (if its light flashes), a dirty throttle body upsetting idle control, low fuel pressure or a sensor fault.',d:'Note whether the key light flashes. Have the fault codes read; a throttle-body clean fixes many stalling-at-idle problems.',p:['throttleBody','fuelRail','ecu']}}},
overheat:{t:'Engine overheating',root:'a',note:'Safety first: pull over somewhere safe and switch off. Never open the radiator or coolant cap while the engine is hot.',n:{
 a:{q:'Can you see steam from under the bonnet, or smell something sweet?',o:[['Yes','L1'],['No','b']]},
 L1:{u:'stop',c:'A coolant leak: a split hose, the radiator, the water pump or a loose clamp.',d:'Let the engine cool completely (at least 30 minutes). Look for wet spots and crusty residue. Don\'t keep driving while it\'s overheating: it can warp the cylinder head.',p:['hoses','radiator','coolantTank']},
 b:{q:'Did the battery warning light come on at the same time?',o:[['Yes','L2'],['No','c']]},
 L2:{u:'stop',c:'A snapped drive belt. It turns both the water pump and the alternator, so cooling and charging stop together.',d:'Don\'t drive on: without the water pump the engine overheats quickly. Get the belt replaced.',p:['accessoryBelt','alternator']},
 c:{q:'When does it overheat?',o:[['Only in slow traffic; it\'s fine on the highway','L3'],['On the highway or under load too','d']]},
 L3:{u:'soon',c:'The cooling fans aren\'t switching on: a fan motor, its fuse or relay, or the coolant temperature sensor.',d:'With the engine warm and idling, check whether the fans run, and check the fan fuses. Avoid long idling in traffic until it\'s fixed.',p:['fans','fuseBox','ectSensor']},
 d:{q:'With the engine cold, is the coolant below MIN in the reservoir?',o:[['Yes, it\'s low','L4'],['No, it\'s fine','L5']]},
 L4:{u:'stop',c:'Coolant is being lost: an external leak, or (with no visible leak and white, sweet-smelling exhaust smoke) a head gasket problem.',d:'Top up with the correct coolant only when cold, and get the leak found. Watch the temperature warning closely.',p:['coolantTank','hoses','cylinderHead']},
 L5:{u:'soon',c:'A thermostat stuck closed, a worn water pump, or a radiator clogged inside or blocked outside by debris.',d:'Check the front of the radiator for packed dirt or leaves. A mechanic can test the thermostat and pump.',p:['hoses','radiator']}}},
warning:{t:'A warning light is on',root:'a',n:{
 a:{q:'What colour is the light?',o:[['Red','L1'],['Amber or yellow','L2'],['Green or blue','L3'],['The check-engine light is flashing','L4']]},
 L1:{u:'stop',c:'Red means stop or act now. The most urgent are oil pressure and engine temperature (stop as soon as it\'s safe), the brake warning (check the brake fluid) and charging (head to a workshop).',d:'Find the exact light in "Reading the dashboard" to see what it means and what to do.',p:['oilPump','radiator','brakeBooster','alternator'],l:'e2'},
 L2:{u:'soon',c:'Amber means a system has found a fault that needs checking soon: engine, ABS, power steering or low fuel, for example.',d:'It\'s usually safe to keep driving carefully, but get it checked. A scanner reads the fault code from the diagnostic port.',p:['ecu','absUnit'],l:'e2'},
 L3:{u:'ok',c:'Green and blue lights are information: headlights, high beam, indicators.',d:'Nothing is wrong. Dip your high beam for other drivers.',p:['lights'],l:'e2'},
 L4:{u:'stop',c:'A severe misfire. Unburned fuel can overheat and destroy the catalytic converter.',d:'Reduce speed, avoid hard acceleration and get it checked right away. A failed ignition coil or spark plug is a common cause.',p:['ignitionCoils','catConverter','ecu']}}},
noise:{t:'A strange noise',root:'a',n:{
 a:{q:'What kind of noise, and when?',o:[['Squeal at start-up or when the AC switches on','L1'],['Squeal or grinding when braking','L2'],['Clicking when turning sharply at low speed','L3'],['Clunk over bumps','L4'],['Rattle from underneath, especially at idle','L5'],['Rattle for a second or two after a cold start','L6'],['Deep knock that gets faster with engine speed','L7'],['Whine or hum that rises with road speed','L8']]},
 L1:{u:'soon',c:'A worn or loose drive belt slipping on its pulleys.',d:'Have the belt and tensioner checked: a belt that snaps takes out the alternator and water pump.',p:['accessoryBelt']},
 L2:{u:'soon',c:'Brake pads near the end of their life (a squeal from the wear indicator), or worn right through (grinding: metal on metal).',d:'Squealing: book the brakes in soon. Grinding: get them fixed right away, as braking is reduced and the discs are being damaged.',p:['wheels','rearWheels']},
 L3:{u:'soon',c:'A worn outer CV joint on a driveshaft.',d:'Check the rubber boots for tears and flung grease. Caught early, a boot is cheap; a failed joint can break.',p:['driveshafts']},
 L4:{u:'soon',c:'Worn suspension parts: anti-roll bar links, bushes, ball joints or strut mounts.',d:'Have the suspension inspected; worn ball joints and links affect steering and safety.',p:['frontSuspension','strut','rearSuspension']},
 L5:{u:'ok',c:'Usually a loose exhaust heat shield or a broken exhaust hanger.',d:'Often a simple clip or bolt fixes it. If the exhaust itself is loose or leaking, get it fixed promptly because of the fumes.',p:['exhaustSystem','catConverter']},
 L6:{u:'soon',c:'Often the timing chain tensioner taking a moment to pump up with oil.',d:'Mention it at the next service and keep oil changes on time, since the tensioner relies on oil pressure.',p:['timingChain','oilPump']},
 L7:{u:'stop',c:'Possibly a worn crankshaft (rod) bearing, usually from oil starvation.',d:'Stop driving and check the oil level. Get it inspected before driving further: a failing bearing can destroy the engine.',p:['crankshaft','oilPan','dipstick']},
 L8:{u:'soon',c:'A worn wheel bearing, the final drive, or the CVT.',d:'Notice whether it changes when you turn left or right (wheel bearings do). Have it checked; CVT noises need a specialist.',p:['wheels','finalDrive','cvtPulleys']}}},
pull:{t:'Pulling, shaking or vibration',root:'a',n:{
 a:{q:'When does it happen?',o:[['The car pulls to one side while driving straight','L1'],['It pulls to one side only when braking','L2'],['The steering wheel shakes at highway speed','L3'],['It shakes or pulses when braking','L4'],['The engine shakes at idle','L5']]},
 L1:{u:'soon',c:'Uneven tyre pressures, worn tyres, or wheel alignment knocked out by a pothole.',d:'Check all four tyre pressures first. If they\'re right, get the alignment checked.',p:['wheels','frontSuspension','steeringRack']},
 L2:{u:'soon',c:'A sticking brake caliper, or uneven pads on one side.',d:'Have the brakes checked soon; a sticking brake also overheats and wastes fuel.',p:['wheels','absUnit']},
 L3:{u:'soon',c:'Wheels out of balance, or a damaged or bulging tyre.',d:'Inspect the tyres for bulges (dangerous: replace the tyre). Otherwise get the wheels balanced.',p:['wheels']},
 L4:{u:'soon',c:'Brake discs worn unevenly. (In an emergency stop, a fast pulsing is just ABS working.)',d:'Have the discs and pads inspected, and replaced or resurfaced as needed.',p:['wheels','absUnit']},
 L5:{u:'soon',c:'A misfire (coil, spark plug or injector) or a worn engine mount.',d:'If the check-engine light is on, get the codes read. Worn mounts often also cause a clunk when shifting between D and R.',p:['ignitionCoils','fuelRail','engineBlock']}}},
ac:{t:'AC not cooling',root:'a',n:{
 a:{q:'Is air coming out of the vents strongly?',o:[['Weak or no airflow','L1'],['Good airflow, but it\'s warm','b']]},
 L1:{u:'ok',c:'A clogged cabin filter, or a blower fault, fuse or speed resistor.',d:'Replace the cabin filter first: it\'s cheap and often the cause. If the fan only works at some speeds, its resistor or controller has failed.',p:['hvacUnit','fuseBox']},
 b:{q:'Is it only warm while stopped in traffic, and better when moving?',o:[['Yes','L2'],['No, it\'s warm all the time','L3']]},
 L2:{u:'ok',c:'Not enough airflow over the AC condenser: the cooling fan isn\'t running, or the condenser is blocked with dirt.',d:'Check that the radiator fans run when the AC is on, and clean debris from the front of the condenser.',p:['fans','acCompressor']},
 L3:{u:'ok',c:'Most often low refrigerant from a slow leak; sometimes the compressor isn\'t engaging, or a flap is stuck on hot.',d:'Ask for a leak test rather than just a regas, and check the temperature is set fully cold.',p:['acCompressor','hvacUnit']}}},
mileage:{t:'Poor fuel economy',root:'a',n:{
 a:{q:'Is the check-engine light on?',o:[['Yes','L1'],['No','b']]},
 L1:{u:'soon',c:'A sensor fault, often an oxygen sensor or the coolant temperature sensor, making the engine run rich.',d:'Get the fault codes read. A coolant temperature sensor stuck reporting "cold" can cause heavy fuel use on its own.',p:['o2Sensors','ectSensor','ecu']},
 b:{q:'Are the tyre pressures correct (checked cold)?',o:[['Not sure, or they\'re low','L2'],['Yes, they\'re correct','L3']]},
 L2:{u:'ok',c:'Under-inflated tyres increase rolling resistance and wear the edges.',d:'Set them to the pressures on the door-frame sticker, with the tyres cold.',p:['wheels']},
 L3:{u:'ok',c:'Usually driving conditions: short trips, heavy traffic, long idling and hard acceleration. Mechanical causes include a dragging brake, a clogged air filter or an overdue service.',d:'Look at how the car is being used first. Then check that the wheels spin freely, and that the air filter and servicing are up to date.',p:['airBox','wheels','o2Sensors']}}}};
const USED=[
['Paperwork',[['Registration papers match the seller, and the chassis and engine numbers on the car','A mismatch can mean a stolen or rebuilt car.'],['Any car loan is closed: hypothecation removed from the registration, with the lender\'s no-objection letter','Otherwise the lender still has a claim on the car.'],['Valid insurance, and you\'ve asked about past claims','Large claims hint at past accidents.'],['Service history with odometer readings','Gaps, or readings that go backwards, are red flags.'],['Valid pollution (PUC) certificate','']]],
['Outside',[['Even panel gaps and matching paint shades','Uneven gaps or a slightly different shade mean accident repair.','bodyStructure'],['No rust or bubbling at the wheel arches, sills and door bottoms','Rust in the sills weakens the safety structure.','bodyStructure'],['Tyres wear evenly and aren\'t too old','Uneven wear points to alignment or suspension problems. The four-digit date code on the sidewall (week, then year) shows the tyre\'s age.','wheels'],['All lights work, lenses are clear, no cracks in the windscreen','','lights'],['Boot floor dry, spare wheel and tools present','A damp boot can mean leaking seals or flood damage.']]],
['Under the bonnet (engine cold)',[['Oil level correct, not black and gritty; no milky residue under the filler cap','Milky residue can mean coolant getting into the oil.','oilCap'],['Coolant between MIN and MAX and clean in colour','Brown or oily coolant is a bad sign.','coolantTank'],['Drive belt free of cracks and glazing','','accessoryBelt'],['No oil leaks or wet patches around the engine','','valveCover'],['Battery terminals clean; note the battery\'s date','','battery'],['No signs of repair on the front structure: fresh paint, disturbed bolts on the wings, wrinkled metal','These suggest a front-end crash.','bodyStructure']]],
['Inside',[['Warning lights all come on at ignition, then go out once the engine starts','A light that never comes on may have been disconnected to hide a fault.','instrumentCluster'],['AC blows cold within a minute or two','','hvacUnit'],['Windows, locks, mirrors, wipers, horn and infotainment all work','','canBus'],['Wear on the steering wheel, selector and pedals matches the kilometres','Heavy wear on a "low-kilometre" car suggests the odometer has been altered.','pedals'],['No musty smell or damp carpets','Signs of flood damage.']]],
['Cold start and test drive',[['Start from cold: no long rattle, and no blue or white smoke','Blue smoke means burning oil; white, sweet-smelling smoke means coolant.','timingChain'],['Smooth idle, no shaking','','engineBlock'],['The CVT pulls away smoothly, without judder or whine','','transmission'],['On gentle acceleration the revs don\'t flare without the car speeding up (slipping)','','cvtPulleys'],['Brakes stop straight, with no pulsing or noise','','wheels'],['Steering is centred, the car tracks straight, no clunks over bumps','','frontSuspension'],['No warning lights come on during or after the drive','','instrumentCluster']]],
['Finally',[['No fresh drips under the car after the test drive','','oilPan'],['Have a mechanic inspect it and read the fault codes before you pay','A pre-purchase inspection costs little compared with hidden repairs.','ecu']]]];
const MYTHS=[
['You should warm up a modern engine for several minutes before driving.',false,'Modern fuel-injected engines need only a moment after starting. Driving gently for the first few minutes warms the engine and gearbox faster than idling, and wastes less fuel.'],
['Revving a cold engine helps it warm up.',false,'It adds wear while the oil is still thick and hasn\'t reached every part. Drive gently instead.'],
['Higher-octane petrol gives more power in any car.',false,'It only helps engines designed or tuned for it. An engine designed for regular fuel gains nothing.'],
['Coasting downhill in neutral saves fuel.',false,'In gear, modern engines cut fuel completely while coasting. In neutral the engine has to idle, using fuel, and you lose engine braking and some control.'],
['ABS always shortens your stopping distance.',false,'Its main job is letting you steer while braking hard. On loose gravel or snow, stopping distances can even be slightly longer.'],
['Brake fluid should be replaced even if it looks clean.',true,'It absorbs water from the air over time, which lowers its boiling point. That\'s why it\'s changed on a time schedule.'],
['A CVT never needs its fluid changed.',false,'CVT fluid wears, and its friction properties matter for the belt and pulleys. Follow the scheduled changes.'],
['Tyres can be too old to be safe even with plenty of tread left.',true,'Rubber hardens and cracks with age. Check the date code and have older tyres inspected.'],
['Using the AC always uses more fuel than opening the windows.',false,'At low speeds open windows usually win, but at highway speeds the drag of open windows can cost as much as the AC, or more.'],
['A rear-facing child seat is fine in the front if you drive carefully.',false,'An inflating front airbag can seriously injure a child in a rear-facing seat. Use the back seat, or follow the manual on switching off the passenger airbag if the car allows it.'],
['A warning light that goes off by itself can be ignored.',false,'Many faults come and go. The computer stores a fault code, so get it read: it may be an early warning.'],
['Filling up early in the morning gets you more fuel for your money.',false,'Fuel is stored in underground tanks where the temperature barely changes, so the difference is negligible.']];
const CHECKS=[
['dipstick','Engine oil','Engine off 5+ minutes. Wipe, re-dip, read between the marks.'],
['coolantTank','Coolant','Engine cold. Level between MIN and MAX on the bottle.'],
['brakeBooster','Brake fluid','Between MIN and MAX. A sudden drop means get it checked before driving.'],
['washerTank','Washer fluid','Top up any time.'],
['battery','Battery','Terminals tight, no white or green crust. Slow cranking means get it tested.'],
['wheels','Tyres','Pressure (cold) per the door-frame sticker. Look for cuts, bulges and uneven wear.']];
const SYMPT=[
['Squeal at start-up or when the AC switches on','accessoryBelt'],
['A click but no cranking when you try to start','battery'],
['Battery warning light while driving','alternator'],
['Temperature gauge rising in traffic','fans'],
['Sweet smell, steam, or the coolant level keeps dropping','hoses'],
['Red oil-can light: stop safely and switch off','oilPan'],
['Flashing check-engine light with shuddering','ignitionCoils'],
['Rotten-egg smell from the exhaust','catConverter'],
['Clicking from the front on tight, slow turns','driveshafts'],
['Squeal or grinding when braking','wheels'],
['Judder pulling away, or revs flare without speeding up','transmission'],
['Car keeps bouncing after bumps','strut'],
['Steering suddenly heavy, with a warning light','steeringColumn'],
['AC blowing warm air, or windows fogging up','hvacUnit'],
['Indicator blinking twice as fast as usual','lights']];
const FINAL=['throttleBody','pistons','transmission','radiator','alternator','camshaft','oilPan','ecu','absUnit','steeringRack','airbags','hvacUnit'];

