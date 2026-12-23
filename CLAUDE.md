# Under the hood — project brief

## What it is
"Under the hood": a static, single-page, interactive 3D course on how a car works, using a 2017 Honda City 1.5 i-VTEC CVT (petrol) as the example car. The UI never names Honda or the City: it calls it "this car" and describes it as a 1.5-litre petrol saloon with a CVT automatic. Honda technical terms (i-VTEC, VTEC, L-series, PCM, MICU, ACE, Type 2) are kept. It's hosted on GitHub Pages at https://vijayperi.github.io/under-the-hood-3d/ (repo Vijayperi/under-the-hood-3d, pushed from `main`). There's no back end and no build step. It has 39 lessons in 7 modules and 63 clickable 3D parts. The "Transmission" menu above the 3D view switches the car between a CVT (default), a 5-speed manual (65 parts), a 6-speed automatic, a 6-speed dual-clutch and a 5-speed automated manual (AMT) (66 parts each); the lesson list keeps the same 39 slots. Each part has six levels (basics, how it works, deep dive, insights, this car, care) and a quiz question.

## Files
Deploy layout: `index.html` and `favicon.svg` at the root, scripts in `js/`, three.js in `vendor/three/`. (`under-the-bonnet-site.zip` is an older packaged copy of the site; it is not kept in sync.)
- `index.html`: page shell. The global CSS is in `<head>`; per-section `<style>` blocks sit before each section's HTML. Toolbar, drive-simulator panel, help overlay and zoom buttons are all here. It loads three.js r147 UMD from `vendor/three/` (`three.min.js`, `OrbitControls.js`, byte-identical copies of the npm 0.147.0 files, with three's MIT `LICENSE`), then `js/content.js`, `js/insights.js`, `js/gearboxes.js`, `js/scene.js` and `js/app.js` as classic scripts. Top-level `const`/functions are shared globals across the files; there are no modules.
- `js/content.js`: all course content and data, no logic. Contents:
  - `SYS` (systems with colours) and `SYS2FLOW`
  - `PARTS[]` with fields `{id,name,sys,tag,b,h,d,c,k,g:{w,m,f,s},q:{q,o[],e},internal?,carOnly?}`. `b`, `h` and `d` (Basics, How it works, Deep dive) are arrays of 2–4 paragraphs; `c` and `k` are single strings (the renderer accepts either). `g` is the "At a glance" box: where it sits, made of, what goes wrong, warning signs. Where the 3D model's placement differs from the real car, `g.w` says "in this model". The correct quiz answer is always `o[0]`; the UI shuffles the options.
  - `P` (map by id); per-part `act` buttons; extra notes appended to `c`
  - `FLOWTXT` and `SCN` (drive-simulator scenarios)
  - `LESSONS[]` with fields `{id,m,t,scene,parts?,extra?,body,levels?}`. The scene keys are `xray, run, speed, focus[], sys, labels, cam, flows (string|array), drive{v,thr,auto}, car, quiet, dummy`.
  - `MODS`, `WARN` (16 warning lights with 24×24 SVG path strings, shared by the 2D dashboard and the 3D cluster canvas), `TREES` (7 troubleshooting decision trees), `USED` (used-car checklist), `MYTHS`, `CHECKS`, `SYMPT`, `FINAL`
  - helpers `$` and `step()`
- `js/insights.js`: `INS` (per part: `y` why it's built this way, `n` a worked number, `m` a common mix-up, `c` how a mechanic checks it; attached to parts as `p.i`) and `MORE` (per lesson: `[title, html]` pairs shown as "Go deeper" collapsible sections). Uses backtick strings.
- `js/gearboxes.js`: `BOX`, one entry per transmission, and `useText(id)`. `content.js` and `insights.js` are written for the CVT car; every other type lists only what differs (`swap` part ids, `add` parts, replaced `parts`/`lessons`/`scn`/`more`, and small `edit` phrase swaps, which log an error if the phrase isn't found). After changing CVT wording, load the manual once and check the console. To add a type: add its `BOX` entry, a `make.<id>` builder with a `BX.<id>` `{dir, tick}` in `scene.js`, and, if it has `ratios`, it uses the stepped-gear simulator (`mt`, `gearState`, `gearTick` in `app.js`). The flags at the top of the file choose how it behaves: `cut` (one clutch, drive stops during a change), `twin` (two clutches, next gear preselected), `conv` and `packs` (torque converter and planetary gears), `guard` (the computer refuses unsuitable gears). `selfShift()` holds the wording shared by the types that change gear themselves. The example car wasn't necessarily sold with each type, so describe them generally ("with a manual gearbox") and call the ratios illustrative.
- `manifest.webmanifest`, `icon-180.png`: let the site be added to a phone's Home Screen and open full screen.
- `js/scene.js`: `build3D()` builds the whole model from primitives. Finishes: `std, cast, plas, steel, rub, zinc` (each call makes a new material). Shapes: `mesh, box` (bevelled), `rbox, cyl` (chamfered), `turn` (lathe profile), `ext` (extruded outline with holes), `rail` (pressed box section along a path), `tube, hex, bolts, ringT, bellows, clamps, decal, strapGeo/loop` (belts), `gearG`. Surface textures (`TX`) and the reflections (`studioEnv`) are generated in code; nothing is downloaded. `addPart` calls `fuse()`, which merges still meshes that share a material: wrap any mesh that moves, scales or hides on its own in `dyn()`, or it won't animate. `userData.ns` marks small detail that casts no shadow. `m.userData.mat` is the mesh's own material (`m.material` may temporarily be the shared `ghostM` when the part is out of focus), so animate `userData.mat`. `xs(obj)` marks a shell that ghosts in X-ray; `inn(obj)` marks internals visible only in X-ray. `addPart(id, meshes)` registers a part. Part centre and radius overrides are set near the end. `buildFlows()` makes the instanced particle flows (air, fuel, exhaust, coolant, oil, electric, brake, cabin, data) along the global path arrays `BRAKE_PATHS, FUEL_LINE, EXH_PATH, CAN_PATH, CABIN_PATHS`. Parts that differ by transmission are registered with `addPart(id, meshes, type)`; `useBox(type)` shows one set and hides the others, and builds non-CVT types the first time they're chosen. `onBox(type, mesh)` marks single meshes (paddles, clutch pedal). `gearPair()` makes helical gears whose teeth really mesh; the simulator uses the same tooth counts, so keep them in step. `layshaft(type)` builds both the manual and the AMT. The automatic's planetary angles come from its tooth counts (`BOX.auto.z`) in `BX.auto.tick` and `planetTick` (app.js); for the planets to mesh, ring = sun + 2 × planet, and every sun and ring count must divide by 3. `build3D` returns refs to every animated object.
- `js/app.js`: (when adding a new animation, add its "still moving" condition to `sceneBusy()`, or it will only update at 2 fps when the scene is otherwise idle.) State, progress (localStorage key `cityEngineCourse.v1`; the help overlay's "seen" flag is `cityCourse.help`; `cityCourse.layout` keeps the panel layout and the labels toggle; `cityCourse.box` keeps the transmission; quiz answers to a question that differs by transmission are saved under an id ending in `@type`), `applyVisual()` (focus dimming, X-ray ghosting, carOnly visibility, hover and selection highlight), camera (`flyTo`, `frame`, `frameSet`, `CAMS` presets), labels, and the course nav and lesson/part panels. Simulation:
  - engine: crank angle, pistons, valves, sparks, injector sprays
  - drive simulator: `driveState()` with ratio 2.5–0.41, final drive 4.6 and visual slow-motion `SLOW=1/40`, all illustrative
  - stepped gears: automatic changes by default, or the user's own with the gear buttons (`pickGear`); `LOWVIEW` lists the gearbox parts that are viewed from low at the front, because the battery hides them from above; `setBox(id)` changes transmission without touching the camera, X-ray or simulator
  - start sequence and warm-up/thermostat
  - steering with Ackermann angles, suspension bump, brakes and ABS pulsing
  - cabin: HVAC, lights and wipers
  - crash test, dashboard warning lights and quiz, ECU sensor panel
  - troubleshooting trees, used-car checklist, myths quiz
  - navigation (CAD-style): rotation pivots on the point under the pointer (`rotateAbout`, with a pivot marker and inertia); OrbitControls only pans (right/middle/Shift-drag, two-finger drag). Wheel and pinch zoom towards the pointer and keep travelling past `minDistance`. Arrow keys rotate while the pointer is over the view. Also double-click/tap zoom, keyboard shortcuts, view clamping, help overlay
  - phone layout: a small script in `<head>` sets `html.mob` (up to 900 px wide: text in a draggable bottom sheet with peek/half/full heights, `setSheet()`) or `html.mobl` (landscape and up to 520 px tall: text beside the model). Lessons open in a drawer (`menu()`). `updateFit()` moves the camera back for narrow or covered views and shifts the picture up above the sheet, so scene cameras in `CAMS` stay written for desktop. Desktop styles are untouched by `.mob`/`.mobl` rules.
  - labels: one "i Labels" toggle (key L), off by default and kept between visits. Off shows no labels; on shows name + one-line summary (the part's `tag`), with overlapping labels hidden. Lesson `labels:1` only makes the toggle pulse.

## 3D conventions
- Car front is +z, the car's left is +x, y is up, and the ground is at y = −1.3.
- Wheels sit at x = ±3.3. Front axle z = −0.75, rear axle z = −12.25, firewall z = −2.15.
- 1 unit ≈ 226 mm at wheel and body scale. Engine-bay parts are deliberately enlarged; the course says so.
- `THREE.ColorManagement.legacyMode=false`, sRGB output, ACES tone mapping.
- Every part keeps its own materials (the one exception is `ghostM`, used only while a part is out of focus): highlighting is per part. Never share a material between parts, or between a ghosted (`xs`) mesh and a non-ghosted one in the same part.
- carOnly parts appear only in whole-car mode (`state.car`).

## Content rules
- Plain, friendly English, for a general audience ("this car", not "your car"; never "Honda" or "the City"). Lesson text keeps British English ("bonnet", "boot", "tyres"); only the site name uses "hood".
- Never invent specs. The figures used so far (gear ratios and tooth counts are illustrative):
  - engine: 1,497 cc SOHC i-VTEC, 16 valves; bore 73 mm, stroke 89.4 mm; compression 10.3:1; 119 PS @ 6,600 rpm; 145 Nm @ 4,600 rpm
  - drivetrain and chassis: CVT with paddle shifters; electric power steering; MacPherson front, torsion-beam rear; ventilated front discs, rear drums
  - capacities: 40 L tank; ~3.6 L oil; ~4 L coolant (Type 2, blue)
  - dimensions: wheelbase 2,600 mm, length 4,440 mm, width 1,695 mm; 510 L boot; turning radius 5.3 m
- Hedge anything unverified. Mark simulated numbers as illustrative. Point maintenance intervals and grades to the owner's manual.
- In single-quoted JS strings, escape apostrophes as `\'`. A doubled `\\'` has caused syntax errors before.

## How to test
1. Run `node --check js/*.js` after every edit.
2. For visual checks, run headless Chrome with SwiftShader (`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --virtual-time-budget=4000 --screenshot`) against `index.html` (three.js is already local in `vendor/three/`). Inject a small script that clicks `[data-lesson=ID]` to reach a given lesson. An occasional blank 3D frame is a headless quirk; re-run before debugging.
3. Check the console for "Uncaught" errors.

## Known gaps and next ideas (ask me before big changes)
- Add social preview meta (Open Graph / Twitter card image and text).
- Performance: frames are drawn only while something moves (`sceneBusy()`, camera change, or for 1 s after any input; 2 fps otherwise), and `QUALITY` tiers step pixel ratio and shadows down if the frame rate stays under ~40 fps; a step that doesn't make frames at least 15% faster (e.g. a browser capped at 30 fps) is undone and sampling stops. The shadow map is redrawn only when something other than the camera moves (`shadowDirty`, `modelBusy()`), at about 20 fps. Budget to keep: about 220 draw calls and 250k triangles in the normal views, under 300 calls in X-ray. Particle counts are untouched; check on a real low-end phone.
- `content.js` is about 240 KB; consider splitting it by module.
- Possible additions: offline/PWA, translations (Hindi/Telugu), more troubleshooting trees, an EV/hybrid comparison module.
