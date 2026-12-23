'use strict';
/* App logic: state, visuals, simulation, UI. */
/* ---------------- Progress ---------------- */
const KEY='cityEngineCourse.v1';
function blank(){return {done:{},seen:{},quiz:{},check:{},fq:{},used:{},myth:{},last:null}}
let prog=blank();
try{prog=Object.assign(blank(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){}updateProgress()}
function updateProgress(){
  const d=LESSONS.filter(l=>prog.done[l.id]).length, s=PARTS.filter(p=>prog.seen[p.id]).length;
  $('#progTxt').textContent=`${d} of ${LESSONS.length} lessons · ${s} of ${PARTS.length} parts`;
  $('#progBar').style.width=((d/LESSONS.length)*60+(s/PARTS.length)*40)+'%';
}
function shuffled(id,n){let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---------------- State ---------------- */
const state={lesson:'l1',view:null,sel:null,hover:null,xray:false,focus:null,sys:null,labels:(()=>{try{return JSON.parse(localStorage.getItem('cityCourse.layout')||'{}').labels===true}catch(e){return false}})()};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

let three=null,shadowDirty=true;
/* ---------------- Visual state ---------------- */
const SHELL=new Set(['engineBlock','cylinderHead','valveCover','timingChain','oilPan','exhaustManifold','intakeManifold','transmission']);
function activeSet(){return state.sys?new Set(PARTS.filter(p=>p.sys===state.sys).map(p=>p.id)):state.focus}
function applyVisual(){
  if(!three)return;needDraw();const T=three;T.pick.length=0;const fs=activeSet();
  for(const p of PARTS){const o=T.partObj[p.id];if(!o)continue;
    const inF=!fs||fs.has(p.id);let f=inF?1:0.05;
    if(state.xray&&SHELL.has(p.id))f=inF?0.16:0.05;
    const sel=state.sel===p.id,hov=state.hover===p.id;
    for(const m of o.meshes){const intl=p.internal||m.userData.internal;m.visible=(intl?state.xray&&inF:true)&&(!p.carOnly||state.car)&&(!m.userData.box||m.userData.box.split(' ').includes(box));
      const mf=(state.xray&&m.userData.xshell)?(inF?0.16:0.05):f,b=m.userData.base,mt=m.userData.mat,op=b.op*mf,tr=b.tr||op<0.999;
      m.material=mf<=0.05?T.ghostM:mt; // parts out of focus: one cheap shared outline material
      mt.opacity=op;if(mt.transparent!==tr){mt.transparent=tr;mt.needsUpdate=true}mt.depthWrite=op>0.5;m.castShadow=op>0.5&&!mt.isMeshBasicMaterial&&!m.userData.ns;m.receiveShadow=op>0.5;
      if(mt.emissive){if(sel){mt.emissive.setHex(0xff3a12);mt.emissiveIntensity=0.32}else if(hov){mt.emissive.setHex(0x5f9bff);mt.emissiveIntensity=0.4}else{mt.emissive.copy(b.em);mt.emissiveIntensity=b.ei}}
      if(m.visible&&mf>=0.5&&!m.userData.nopick)T.pick.push(m)}}
  const bay=(fs||state.sel||state.xray)?0.16:1; // the frame never hides what you're looking at
  for(const m of T.bayM){m.receiveShadow=bay===1;const mt=m.material,tr=bay<1;mt.opacity=bay;if(mt.transparent!==tr){mt.transparent=tr;mt.needsUpdate=true}mt.depthWrite=!tr;m.castShadow=!tr}
  shadowDirty=true;T.fx.visible=state.xray&&(!fs||fs.has('pistons')||fs.has('engineBlock')||fs.has('valves')||fs.has('camshaft'));
  $('#hud').style.display=state.xray&&!state.car?'block':'none';
  syncToolbar();rebuildLabels();
}

/* ---------------- Camera ---------------- */
let tween=null;
/* The stock camera distances suit a roughly square view. fit.k moves the camera back when the view is narrow or partly
   covered by the phone's text sheet; fit.y is how far (px) the picture is shifted up so the subject sits in the clear part. */
const fit={k:1,v:1,h:1,y:0,yT:0};
function updateFit(follow){if(!three)return;const v=$('#view'),w=v.clientWidth||1,h=v.clientHeight||1,cover=Math.min(sheetPx()+(isPhone()?$('#drive').offsetHeight:0),h*0.6),ph=isPhone(),top=ph&&!layout.full?44:0,clear=Math.max(120,h-cover-top-(ph?50:0));
  const k0=fit.k;fit.v=ph&&(isMob()||cover)?h/clear*0.92:1;fit.h=isMob()?0.9*h/w:Math.min(1.5,0.8*h/w);fit.k=fitK(1);fit.yT=ph?(cover+50-top)/2:0;limits();
  if(follow&&Math.abs(fit.k/k0-1)>0.02){const T=three,base=tween?[tween.tt,tween.tp]:[T.controls.target,T.camera.position];flyTo(base[0].clone(),base[1].clone().sub(base[0]).multiplyScalar(fit.k/k0).add(base[0]),340,true)}needDraw()}
function fitK(m){return Math.max(1,fit.v,fit.h*m)} // m: how wide the subject is (1 = one part, 1.3 = engine bay, 1.5 = whole car)
function limits(){const T=three;T.scene.fog.near=(state.car?32:14)*fit.k;T.scene.fog.far=(state.car?85:30)*fit.k;T.controls.maxDistance=(state.car?45:16)*fitK(1.5);T.camera.far=80*fit.k}
function slideView(dt){const d=fit.yT-fit.y,cam=three.camera,w=$('#view').clientWidth,h=$('#view').clientHeight;if(Math.abs(d)<0.5&&fit.vw===w&&fit.vh===h&&fit.y===fit.yT)return;
  fit.y=Math.abs(d)<0.5?fit.yT:fit.y+d*Math.min(1,dt*11);fit.vw=w;fit.vh=h;if(fit.y)cam.setViewOffset(w,h,0,fit.y,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();needDraw(200)}
function flyTo(t,p,dur=900,raw,m){if(!three)return;stopSpin();if(!raw){const k=fitK(isMob()?m||(state.car?1.5:1.3):1);if(k!==1)p=p.clone().sub(t).multiplyScalar(k).add(t)}tween={fp:three.camera.position.clone(),ft:three.controls.target.clone(),tp:p,tt:t,t0:performance.now(),dur}}
function frame(c,dist){const T=three;const dir=T.camera.position.clone().sub(T.controls.target).normalize();if(dir.y<0.35){dir.y=0.35;dir.normalize()}flyTo(c.clone(),c.clone().add(dir.multiplyScalar(dist)),900,false,1.05)}
/* Gearbox parts sit under the battery, so they're viewed from low at the front, which looks past it. */
const LOWVIEW=new Set(['transmission','torqueConverter','cvtPulleys','clutch','gearShafts','synchros','planetary','clutchPacks','valveBody','twinClutch','dctGears','dctSynchros','mechatronics']);
function focusPart(id){if(!three)return;const o=three.partObj[id];if(LOWVIEW.has(id)){flyTo(o.c.clone(),o.c.clone().add(new THREE.Vector3(0.8,0.05,1).setLength(Math.min(9,Math.max(2.1,o.r*2.6)))),900,false,1.05);return}frame(o.c,Math.min(9,Math.max(2.4,o.r*2.6)))}
function frameSet(ids){if(!three||!ids.length)return;const b=new THREE.Box3();ids.forEach(id=>{const o=three.partObj[id];if(o){b.expandByPoint(o.c.clone().addScalar(o.r*0.6));b.expandByPoint(o.c.clone().addScalar(-o.r*0.6))}});const c=new THREE.Vector3(),s=new THREE.Vector3();b.getCenter(c);b.getSize(s);frame(c,Math.min(state.car?34:12,Math.max(3,s.length()*1.55)))}
function resetView(){if(!three)return;if(state.car)flyTo(new THREE.Vector3(...CAMS.carHome[0]),new THREE.Vector3(...CAMS.carHome[1]));else flyTo(three.HOME.t.clone(),three.HOME.p.clone())}
function setCar(on){state.car=!!on;if(!three)return;const T=three;T.carBody.visible=state.car;limits();
  const c=T.sun.shadow.camera,b=state.car?13:5;c.left=-b;c.right=b;c.top=b;c.bottom=-b;c.far=state.car?60:25;c.updateProjectionMatrix();
  T.sun.position.set(4,state.car?16:9,state.car?-1:5);T.sun.target.position.set(0,0,state.car?-7:0);T.sun.target.updateMatrixWorld();syncToolbar()}
function setSteer(v){sim.steerT=Math.max(-1,Math.min(1,v));const a=$('#steerIn');if(a)a.value=Math.round(sim.steerT*100);const b=document.getElementById('steerL');if(b)b.value=Math.round(sim.steerT*100)}
const CAMS={cabin:[[-0.6,2.3,-4.0],[2.6,4.6,-10.0]],cluster:[[-1.7,2.95,-3.62],[-1.6,4.9,-7.0]],hvac:[[0.4,2.0,-2.9],[4.2,4.4,-6.8]],carFront:[[0,1.6,-2.5],[9,6.5,11]],crash:[[0,1.5,-4.0],[17,7,5]],carHome:[[0,1.2,-6.8],[18,10,4]],steering:[[-0.6,0.6,-2.6],[2.5,8.5,4.5]],susp:[[0,0.1,-11.6],[9.5,4.0,-17.5]],brakes:[[0,0.3,-6.5],[13,12,3]],under:[[0,-0.4,-8.5],[12,6,-2]],starter:[[0.6,0.3,-0.45],[0.95,2.15,-1.9]],engine:[[-0.55,0.6,0],[1.6,2.6,4.6]],head:[[-0.55,1.15,0],[0.9,2.6,3.2]],transmission:[[1.2,0.3,-0.3],[4.6,3.0,3.6]],joint:[[0.9,0.2,0],[0.2,1.5,2.6]],cvt:[[1.35,0.2,-0.25],[2.9,1.9,1.9]],gears:[[1.75,0.2,-0.55],[4.3,2.5,2.9]],diff:[[1.6,0.05,-0.7],[3.2,1.5,1.6]],drivetrain:[[1.9,0.2,-0.4],[0.5,3.5,5.0]]};

/* ---------------- Engine simulation ---------------- */
const sim={theta:0,running:false,speed:0.3,step:null,steer:0,steerT:0,absOn:false,hL:0,hR:0,bump:null,start:null,fire:true,temp:88,brake:0,pin:0,arm:0,acA:0,tAng:0,wAng:0,ratio:2.5,ds:null,drive:{on:false,v:0,thr:0.35,auto:null}};
const TYRE=1.91,FD=4.6,/* CVT; the geared types have their own fd in gearboxes.js */IMIN=0.41,IMAX=2.5,IDLE=750,SLOW=1/40;
function driveState(v,thr){if(BOX[box].ratios)return gearState(v,thr);const wr=v*1000/60/TYRE,out=wr*FD,coast=thr<=0.02,target=coast?1100:1200+thr*thr*5000;
  const i=out>1?Math.min(IMAX,Math.max(IMIN,target/out)):IMAX,tur=out*i;let eng=tur;
  if(v<0.5)eng=coast?IDLE:IDLE+thr*1600;
  else if(!coast&&i>=IMAX&&tur<target)eng=Math.max(tur,Math.min(target,IDLE+thr*1800));
  else if(tur<IDLE)eng=IDLE;
  return {wr,i,tur,eng,lock:v>=0.5&&eng-tur<25}}
/* Stepped gearboxes. mt: g = gear selected, at = gear engaged right now (0 while the sleeves move), clu = clutch pedal (0 up, 1 down; the AMT's actuator does the same),
   sh = shift in progress, man = the user is choosing the gears, sl = sleeve positions, lx/lz = lever position.
   Dual-clutch: grip and a = clamp and angle of the [odd, even] clutch and shaft, ready = the preselected gear.
   Automatic: pk = how hard each clutch or brake pack grips, c and s = angles of the double set's carrier and large sun. */
const mt=sim.mt={g:1,at:0,clu:1,sh:null,man:false,msg:'',msgT:0,sl:[0,0,0,0],lx:0,lz:0,grip:[0,0],a:[0,0],ar:[0,0],ready:0,pk:[0,0,0,0,0],c:0,s:0};
const OVER=6600,ORD=['N','1st','2nd','3rd','4th','5th','6th'],topG=()=>BOX[box].ratios.length-1,GATE=[[0,0],[1,1],[1,-1],[0,1],[0,-1],[-1,1]];
const ramp=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
const inRpm=(v,g)=>v*1000/60/TYRE*BOX[box].fd*BOX[box].ratios[g];
const upAt=thr=>thr<=0.02?OVER:1700+4600*thr*thr,downAt=thr=>thr<=0.02?1100:1050+1900*thr*thr;
function bestGear(v,thr){for(let g=topG();g>1;g--)if(inRpm(v,g)>=downAt(thr))return g;return 1}
function gearState(v,thr){const B=BOX[box],wr=v*1000/60/TYRE,sh=mt.sh,launch=Math.min(3000,IDLE+350+thr*1700);let g=mt.g,tur=inRpm(v,g),eng=tur,clu=0,at=g;
  if(sh){const k=sh.t/sh.d,a=inRpm(v,sh.from),b=inRpm(v,sh.to);if(!B.cut){g=at=k<0.5?sh.from:sh.to;tur=a+(b-a)*ramp(0.15,0.9,k);eng=Math.max(IDLE,sh.e0+(b-sh.e0)*ramp(0.15,0.95,k))}else{clu=ramp(0,0.22,k)*(1-ramp(0.72,1,k));at=k<0.3?sh.from:k<0.62?0:sh.to;g=k<0.5?sh.from:sh.to;tur=a+(b-a)*ramp(0.3,0.62,k);eng=Math.max(IDLE,sh.e0+(b-sh.e0)*ramp(0.2,0.95,k))}}
  else if(B.conv){if(v<0.5){tur=0;eng=thr<=0.02?IDLE:IDLE+thr*1600}else if(tur<IDLE)eng=IDLE;else if(thr>0.02&&g===1&&tur<IDLE+thr*1900)eng=Math.max(tur,IDLE+thr*1900)}
  else if(v<0.5){tur=0;clu=thr<=0.02?1:0.55;eng=thr<=0.02?IDLE:launch}
  else if(thr<=0.02){if(tur<900){clu=1;eng=IDLE}}
  else{const lim=g===1?launch:Math.max(900,launch*(1-v/25));if(tur<lim){eng=lim;clu=0.5*(1-tur/lim)}} // above 1st it only slips at a crawl
  return{wr,i:B.ratios[g],tur,eng,g,at,clu,lock:clu<0.02&&Math.abs(eng-tur)<25}}
function shiftTo(g){const d=sim.drive;if(g===mt.g&&!mt.sh)return;const e0=(sim.ds||gearState(d.v,d.thr)).eng;if(!sim.running||d.v<0.5){mt.sh=null;mt.g=g;return}mt.sh={from:mt.g,to:g,t:0,d:BOX[box].sh[d.thr>0.8?1:0],e0};mt.g=g}
function gearMsg(t){mt.msg=t;mt.msgT=t?performance.now():0}
/* The user picks a gear: allowed unless it would spin the engine past its limit. */
function pickGear(g){mt.man=true;const d=sim.drive,n=Math.round(inRpm(d.v,g)/100)*100;gearMsg('');
  if(n>OVER+300&&BOX[box].guard)gearMsg(`<b>The gearbox computer refuses ${ORD[g]}.</b> It would need about ${n.toLocaleString('en-IN')} rpm at this speed.`);
  else if(BOX[box].guard&&g>1&&n<1000)gearMsg(`<b>The gearbox computer refuses ${ORD[g]} for now.</b> The car is too slow for it, and the engine would struggle.`);
  else if(n>OVER+300)gearMsg(`<b>${ORD[g]} would need about ${n.toLocaleString('en-IN')} rpm at this speed.</b> Forcing it could wreck the engine, so this simulator won't. Slow down first.`);else shiftTo(g);readouts()}
function gearTick(dt,d){if(mt.sh){mt.sh.t+=dt;if(mt.sh.t>=mt.sh.d)mt.sh=null}
  if(!mt.sh&&!mt.man){const n=inRpm(d.v,mt.g);
    if(n>upAt(d.thr)&&mt.g<topG()){let g=mt.g+1;while(g<topG()&&inRpm(d.v,g)>upAt(d.thr))g++;shiftTo(g)}
    else if(n<downAt(d.thr)&&mt.g>1){let g=bestGear(d.v,d.thr);while(g<mt.g&&d.thr>0.02&&inRpm(d.v,g)>upAt(d.thr)*0.93)g++;if(g<mt.g)shiftTo(g)}}
  if(mt.man){const n=inRpm(d.v,mt.g),pull=d.auto&&d.auto.to>d.v;let m='';
    if(BOX[box].guard&&mt.g>1&&!mt.sh&&n<950){shiftTo(bestGear(d.v,d.thr));m='<b>It changed down by itself.</b> The gearbox computer won\'t let the engine run too slowly.'}
    else if(n>=OVER-60&&pull&&mt.g<topG())m='<b>Rev limiter.</b> The engine can\'t spin any faster. Change up.';
    else if(d.thr>0.02&&mt.g>1&&d.v<5&&!mt.sh)m=`<b>Slipping the clutch in ${ORD[mt.g]}.</b> A real car would judder or stall, and the clutch would overheat. Use 1st to pull away.`;
    else if(d.thr>0.02&&mt.g>1&&n<1150&&!mt.sh)m='<b>Labouring.</b> The engine is turning too slowly to pull well. Change down.';
    if(m){if(mt.msg!==m)gearMsg(m);mt.msgT=performance.now()}else if(mt.msg&&performance.now()-mt.msgT>3500)gearMsg('')}}
/* Dual-clutch only: both gears are on one shaft, so its clutch has to open and the drive pauses. */
const sameShaft=()=>!!(BOX[box].twin&&mt.sh&&mt.sh.from%2===mt.sh.to%2);
/* How hard the car pulls compared with the CVT's steady rate: more in low gears, nothing while changing. */
function pullK(d){if(!BOX[box].ratios)return 1;if(mt.sh)return BOX[box].cut||sameShaft()?0:[0,1.3,1,0.8,0.62,0.5,0.45][mt.g];const n=inRpm(d.v,mt.g);if(n>=OVER)return 0;return [0,1.5,1.15,0.85,0.68,0.55,0.47][mt.g]*(mt.g>1&&n<1150?0.35:1)}
/* Sleeves, lever and pedal glide to where the gear says they should be. Runs in every mode: with the simulator off, the box is in neutral. */
function gearPose(dt){const B=BOX[box],on=sim.drive.on,s=on?sim.ds:null,at=s?s.at||0:0,k=Math.min(1,dt*16),ease=(a,t,q)=>t.forEach((v,j)=>{a[j]+=(v-a[j])*q});mt.at=at;
  const sl=[0,0,0,0],put=g=>{const q=B.sleeve&&B.sleeve[g];if(q)sl[q[0]]=q[1]};
  if(B.twin){const d=sim.drive,sh=mt.sh,up=d.auto?d.auto.to>d.v:d.thr>0.02;let pre=0;
    if(on&&s){if(sh)pre=(sh.from+sh.to)%2?sh.from:0;else pre=up&&mt.g<topG()?mt.g+1:mt.g-1;put(sameShaft()&&sh.t/sh.d<0.35?sh.from:mt.g);if(pre>0)put(pre)}mt.ready=pre;
    const g=[0,0];if(on&&s){const hold=1-s.clu;if(sameShaft())g[sh.to%2?0:1]=1-ramp(0.05,0.25,sh.t/sh.d)*(1-ramp(0.7,0.95,sh.t/sh.d));else if(sh){const q=ramp(0.1,0.85,sh.t/sh.d);g[sh.from%2?0:1]+=1-q;g[sh.to%2?0:1]+=q}else g[mt.g%2?0:1]=hold}ease(mt.grip,g,Math.min(1,dt*22));
    const R=j=>{const q=[mt.g,pre].find(x=>x>0&&x%2===1-j);return on&&s&&sim.running&&q?s.wr*B.fd*B.ratios[q]:0};ease(mt.ar,[R(0),R(1)],Math.min(1,dt*12));mt.a.forEach((v,j)=>{mt.a[j]+=mt.ar[j]*SLOW*2*Math.PI*dt/60})}
  else if(at)put(at);
  if(B.packs)ease(mt.pk,[0,1,2,3,4].map(j=>on&&B.packs[mt.g].includes(j)?1:0),Math.min(1,dt*9));
  ease(mt.sl,sl,k);const L=B.gate?(on?B.gate[1]:B.gate[0]):on?GATE[at]:GATE[0];mt.lx+=(L[0]-mt.lx)*k;mt.lz+=(L[1]-mt.lz)*k;
  mt.clu+=((s?s.clu||0:(sim.running||sim.start?1:0))-mt.clu)*Math.min(1,dt*22);
  const z=[...mt.sl,...mt.grip,...mt.pk,mt.lx,mt.lz,mt.clu];mt.moving=!!mt.z&&z.some((v,i)=>Math.abs(v-mt.z[i])>2e-4);mt.z=z}
/* Automatic: turn the double planetary set. The carrier's share of input speed is known for each gear; the output is tied to the wheels, which fixes the rest. */
function planetTick(s,k){const B=BOX[box],Z=B.z,sh=mt.sh,C=g=>B.carrier[g],q=sh?ramp(0.15,0.9,sh.t/sh.d):1,c=s.tur*(sh?C(sh.from)+(C(sh.to)-C(sh.from))*q:C(mt.g)),R=s.wr*B.fd;mt.c+=c*k;mt.s+=(c*(Z.r+Z.s2)-R*Z.r)/Z.s2*k}
const footThr=()=>{const d=sim.drive;if(!d.on)return 0;return mt.sh&&BOX[box].cut?d.thr*(1-ramp(0,0.2,mt.sh.t/mt.sh.d)*(1-ramp(0.75,1,mt.sh.t/mt.sh.d))):d.thr}; // the driver lifts off to change gear
function setDrive(on,o){const d=sim.drive;d.on=!!on;if(o){if('v' in o)d.v=o.v;if('thr' in o)d.thr=o.thr;d.auto=o.auto?Object.assign({},o.auto):null}
  if(on){sim.running=!reduce;sim.step=null;mt.sh=null;mt.man=false;gearMsg('');if(BOX[box].ratios)mt.g=bestGear(d.v,d.thr);sim.ds=driveState(d.v,d.thr)}
  document.body.classList.toggle('drv',d.on);$('#drive').style.display=d.on?'block':'none';if(isPhone()&&three){if(isMob()&&d.on&&sheet.at!=='peek'){setSheet('peek');sheet.auto=true}else if(!d.on&&sheet.auto)setSheet('half');else updateFit(true)}syncToolbar();syncDrive();readouts()}
function syncDrive(){document.querySelectorAll('#thrBtns button').forEach(b=>b.classList.toggle('on',Math.abs(+b.dataset.thr-sim.drive.thr)<1e-6))}
function readouts(){const d=sim.drive;if(!d.on)return;let s=sim.ds||driveState(d.v,d.thr);const geared=!!BOX[box].ratios;if(geared&&!sim.running)s=sim.ds=driveState(d.v,d.thr);
  $('#rEng').textContent=(Math.round(s.eng/10)*10).toLocaleString('en-IN')+' rpm';const bar=$('#rEngBar');bar.style.width=Math.min(100,s.eng/7000*100)+'%';bar.style.background=s.eng>6000?'#ff5a4c':'#ff8a3d';
  $('#lRat').textContent=geared?'Gear':'CVT ratio';$('#lTc').textContent=BOX[box].twin?'Clutches':geared&&!BOX[box].conv?'Clutch':'Converter';
  $('#rRat').textContent=geared?(mt.sh?`${ORD[mt.sh.from]} → ${ORD[mt.sh.to]}`:`${ORD[s.g]} · ${s.i.toFixed(2)}`):s.i.toFixed(2)+' : 1';
  const half=mt.g%2?'Odd':'Even';$('#rTc').textContent=BOX[box].twin?(mt.sh?'Swapping':s.clu>0.9?'Both open':s.clu>0.02?half+' slipping':half+(mt.ready>0?` · ${ORD[mt.ready]} ready`:'')):geared&&!BOX[box].conv?(s.clu>0.9?(BOX[box].guard?'Open':'Pressed'):s.clu>0.02||!s.lock?'Slipping':'Engaged'):s.lock?'Locked':(d.v<0.5?'Slipping (held)':'Slipping');
  if(geared){document.querySelectorAll('#gearBtns button').forEach(b=>{const g=+b.dataset.g;b.classList.toggle('on',g===mt.g);b.classList.toggle('auto',!g&&!mt.man)});const m=$('#gbMsg');if(m._t!==mt.msg){m._t=mt.msg;m.innerHTML=mt.msg;m.hidden=!mt.msg;if(isPhone())updateFit(true)}}$('#rWh').textContent=Math.round(s.wr)+' rpm';
  $('#dv').value=Math.round(d.v);$('#dvTxt').textContent=Math.round(d.v)+' km/h'}
$('#drive').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=sim.drive;
  if(b.dataset.thr!==undefined){d.thr=+b.dataset.thr;syncDrive();return}
  if(b.dataset.g!==undefined){const g=+b.dataset.g;if(g)pickGear(g);else{mt.man=false;gearMsg('')}readouts();return}
  const r=b.dataset.dr;if(r==='go'){if(d.thr<=0.02)d.thr=0.6;d.auto={to:100}}else if(r==='lift'){d.thr=0;d.auto={to:0,rate:3}}else if(r==='stop'){d.thr=0;d.auto={to:0,rate:11}}
  sim.running=true;syncDrive();syncToolbar()});
$('#dv').addEventListener('input',e=>{let v=+e.target.value;if(BOX[box].ratios&&mt.man&&inRpm(v,mt.g)>OVER){v=sim.drive.v=Math.floor(OVER/inRpm(1,mt.g));gearMsg(`<b>That's as fast as ${ORD[mt.g]} can go.</b> The engine is at its limit. Change up.`)}sim.drive.v=v;sim.drive.auto=null;readouts()});
function runScenario(k){const sc=SCN[k];if(!sc)return;sim.lastSc=k;if(!state.xray){state.xray=true;applyVisual()}setDrive(true,sc[0]);
  const el=$('#scTxt');if(el)el.innerHTML=sc[1];document.querySelectorAll('#scBtns .btn').forEach(b=>b.classList.toggle('pri',b.dataset.sc===k))}
const FIRE=[0,540,180,360];
const cyc=(i,deg)=>(((deg-FIRE[i])%720)+720)%720;
const STROKES=[['Power','#ff8a1e'],['Exhaust','#8a9099'],['Intake','#4da3ff'],['Compress','#a877ff']];
let upV=null,tmpV=null,colA=null,colB=null;
const glowing=id=>state.sel===id||state.hover===id; // selected or hovered parts keep their highlight glow
function updateEngine(){
  const T=three,deg=sim.theta*180/Math.PI,th=sim.theta*T.box.dir; // dir: which way the crank turns with this transmission
  T.crankG.rotation.x=-th;T.camG.rotation.x=-th/2;
  for(let i=0;i<4;i++){const ph=sim.theta+T.OFF[i],s=Math.sin(ph),c=Math.cos(ph);
    const py=T.YC+T.R*c+Math.sqrt(T.LR*T.LR-(T.R*s)**2);T.pistons[i].position.y=py;
    const pinY=T.YC+T.R*c,pinZ=-T.R*s*T.box.dir,rd=T.rods[i];
    tmpV.set(0,py-pinY,-pinZ);const len=tmpV.length();rd.position.set(T.CX[i],(py+pinY)/2,pinZ/2);rd.scale.y=len;rd.quaternion.setFromUnitVectors(upV,tmpV.normalize());
    const top=py+0.09,ch=T.chambers[i];ch.position.y=(top+T.HB)/2;ch.scale.y=Math.max(0.001,T.HB-top);
    const k=cyc(i,deg),st=Math.floor(k/180),u=(k%180)/180,mt=ch.material;
    if(st===0){colA.setHex(0xffb03a);colB.setHex(0xc2410c);mt.color.copy(colA).lerp(colB,u);mt.opacity=0.85-0.45*u;mt.emissiveIntensity=1.1-0.8*u}
    else if(st===1){mt.color.setHex(0x8a9099);mt.opacity=0.38-0.2*u;mt.emissiveIntensity=0.15}
    else if(st===2){mt.color.setHex(0x4da3ff);mt.opacity=0.2+0.25*u;mt.emissiveIntensity=0.45}
    else{colA.setHex(0x8f6cff);colB.setHex(0xc39bff);mt.color.copy(colA).lerp(colB,u);mt.opacity=0.45+0.25*u;mt.emissiveIntensity=0.5+0.3*u}
    mt.emissive.copy(mt.color);
    const on=(k>=708||k<14),go=sim.running||!!sim.start;T.sparks[i].visible=state.xray&&on&&sim.fire;T.sprays[i].visible=state.xray&&go&&sim.fire&&k>=300&&k<420;
  }
  for(const v of T.valves){const k=cyc(v.i,deg);let lift=0;
    if(v.t==='i'&&k>=360&&k<=540)lift=Math.sin((k-360)/180*Math.PI);if(v.t==='e'&&k>=180&&k<=360)lift=Math.sin((k-180)/180*Math.PI);
    v.g.position.y=T.HB-0.01-lift*0.055}
  for(const p of T.pulleys)p.m.rotation.x=-th*(0.2/p.r);
  sim.partLit=glowing('clutchPacks');T.box.tick(sim,!glowing('gearShafts')&&!glowing('dctGears'));
  for(const g of T.wheelGs)g.rotation.x=sim.wAng;
  T.altRot.rotation.x=-th*2;T.wpImp.rotation.x=-th*(0.2/0.11);T.opIn.rotation.x=-th;T.opOut.rotation.x=-th*0.8;
  if(cab.ac)cab.acA0=-th*(0.2/0.14);const acA=cab.acA0||0;T.acRot.rotation.x=acA;for(const p of T.acPist)p.position.x=-1.66+0.025*Math.sin(acA+p.userData.an);
  const thr=footThr(),go=sim.running||!!sim.start;T.tDisc.rotation.z=go?0.12+thr*1.25:0.05;
  T.stArm.rotation.x=-sim.arm;T.pinion.position.x=0.7+0.085*sim.pin;T.pinion.rotation.x=sim.pin>0.9?th*(0.55/0.06):-sim.arm*0.3;
  const op=thermoOpen();T.tValve.position.z=0.39-0.05*op;
  const be=sim.brake*(sim.absOn&&sim.drive.v>3?(Math.sin(performance.now()/1000*2*Math.PI*7)>0?1:0.35):1);
  for(const p of T.pads)p.position.x=p.userData.bx+p.userData.side*(0.08-0.035*be);
  for(const sh of T.shoes)sh.scale.setScalar(1+0.07*be);
  const sv=sim.steer,dl=sv*0.6;
  for(const f of T.frontPiv){const inner=(sv>0&&f.sd>0)||(sv<0&&f.sd<0);f.g.rotation.y=dl*(inner?1.15:0.87)}
  T.swRot.rotation.z=sv*8;T.rackBar.position.x=-sv*0.25;
  for(const tr of T.tieRods){const f=T.frontPiv.find(p=>p.sd===tr.sd),a=f.g.rotation.y,ox=-0.3*tr.sd,oz=-0.55;
    const ax=f.g.position.x+ox*Math.cos(a)+oz*Math.sin(a),az=f.g.position.z-ox*Math.sin(a)+oz*Math.cos(a),ay=-0.2,rx=2.2*tr.sd-sv*0.25,ry=-0.25,rz=-1.55;
    tmpV.set(ax-rx,ay-ry,az-rz);const len=tmpV.length();tr.m.position.set((ax+rx)/2,(ay+ry)/2,(az+rz)/2);tr.m.scale.y=len;tr.m.quaternion.setFromUnitVectors(upV,tmpV.normalize())}
  const hL=sim.hL||0,hR=sim.hR||0;
  T.rearGs.forEach((g,i)=>{g.rotation.x=sim.wAng;g.position.y=i?hL:hR});
  T.rSprings.forEach(sp=>{const h=sp.sd>0?hL:hR;sp.m.position.y=-0.05+h;sp.m.scale.y=1.25-h});
  T.beamG.rotation.z=(hL-hR)/5.6;T.beamG.position.y=-0.2+(hL+hR)/2;
  T.bDia.position.z=-1.9+0.07*sim.brake;T.mcPis.position.z=-1.6+0.08*sim.brake;
  if(!glowing('catConverter')){const cm=T.catCore.userData.mat;cm.emissive.setHex(0xff5a00);cm.emissiveIntensity=go?Math.max(0,Math.min(0.55,(sim.temp-35)/90)):0}
}
function updateHUD(){
  const deg=sim.theta*180/Math.PI;let h='';
  for(let i=0;i<4;i++){const s=STROKES[Math.floor(cyc(i,deg)/180)];h+=`<div class="cy" style="--c:${s[1]}"><b>${i+1}</b>${s[0]}</div>`}
  const el=$('#cyls');if(el._h!==h){el.innerHTML=h;el._h=h}
  $('#ringPos').style.left=(cyc(0,deg)/720*100)+'%';
}
function setRunning(on){sim.running=!!on;if(on)sim.step=null;syncToolbar()}
function speedFromSlider(v){return 0.04+Math.pow(v/100,2)*5}
function setSpeed(v){$('#spd').value=v;sim.speed=speedFromSlider(+v);$('#spdTxt').textContent='≈'+Math.round(sim.speed*60)+' rpm'}
function stepStroke(){const deg=sim.theta*180/Math.PI;const to=(Math.floor(deg/180+1e-6)+1)*180*Math.PI/180;sim.running=false;sim.step={from:sim.theta,to,t0:performance.now(),dur:reduce?1:750};if(!state.xray){state.xray=true;applyVisual()}syncToolbar()}

/* ---------------- Transmission choice ----------------
   gearboxes.js swaps the text (useText), scene.js swaps the 3D parts (useBox). The camera, X-ray, simulator and lesson stay as they were. */
let box='cvt';try{const b=localStorage.getItem('cityCourse.box');if(b&&BOX[b])box=b}catch(e){}
useText(box);
function setBox(id){if(!BOX[id]||id===box)return;const old=box;box=id;try{localStorage.setItem('cityCourse.box',id)}catch(e){}
  useText(id);const to=i=>{if(P[i])return i;const c=(BOX[old].back&&BOX[old].back[i]||[i])[0];return P[c]?c:(BOX[id].swap&&BOX[id].swap[c]||['transmission'])[0]},many=i=>P[i]?[i]:BOX[id].swap&&BOX[id].swap[i]||[to(i)];
  if(state.focus){const l=state.view&&state.view.type==='lesson'&&L[state.lesson].scene;state.focus=l&&l.focus?new Set(l.focus):new Set([...state.focus].flatMap(many))}
  if(state.sel)state.sel=to(state.sel);state.hover=null;
  for(const k in lblEls){lblEls[k].remove();delete lblEls[k]}
  if(three)three.box=three.useBox(id);
  sim.lastSc=sim.lastSc&&SCN[sim.lastSc]?sim.lastSc:null;const d=sim.drive;mt.sh=null;mt.man=false;gearMsg('');if(BOX[id].ratios)mt.g=bestGear(d.v,d.thr);sim.ds=d.on?driveState(d.v,d.thr):null;
  boxUI();applyVisual();
  const v=state.view;if(v&&v.type==='part'){v.id=to(v.id);if(P[v.id].carOnly&&!state.car)setCar(true);renderPart();renderNav()}else{state.ltab=0;relesson()}
  updateProgress();needDraw()}
function boxUI(){$('#hdrBox').textContent=BOX[box].hdr;$('#gearBtns').hidden=!BOX[box].ratios;if(BOX[box].ratios)$('#gearBtns').innerHTML='<button data-g="0" title="Let the simulator change gear">Auto</button>'+BOX[box].ratios.slice(1).map((q,i)=>`<button data-g="${i+1}">${i+1}</button>`).join('');$('#gbMsg').hidden=true;$('#gbMsg')._t='';readouts();const s=$('#boxSel');if(s)s.value=box}
$('#sysChips').addEventListener('change',e=>{if(e.target.id==='boxSel'){setBox(e.target.value);e.target.blur()}});

/* ---------------- Labels ---------------- */
/* One toolbar toggle ("i Labels", key L), kept between visits. Off: no labels at all, for a clear view.
   On: each label shows the part name (click it to open the part) and its one-line summary (the part's tag),
   for the parts in focus, or every visible part when nothing is in focus. Overlapping and off-screen labels are hidden in placeLabels. */
const lblEls={};let lblIds=[];
function visiblePart(p){return (!p.internal||state.xray)&&(!p.carOnly||state.car)}
function rebuildLabels(){
  let ids=[];const fs=activeSet();
  if(state.labels){ids=fs?[...fs]:PARTS.map(p=>p.id);if(state.sel&&!ids.includes(state.sel))ids.push(state.sel)}
  ids=ids.filter(id=>P[id]&&visiblePart(P[id]));
  for(const id in lblEls){lblEls[id].style.display='none';lblEls[id].classList.toggle('sel',id===state.sel)}
  ids.forEach(id=>{if(!lblEls[id])lblEls[id]=makeLabel(id);lblEls[id].classList.toggle('sel',id===state.sel)});
  lblIds=ids;orientEls.forEach(el=>el.style.display=state.labels?'':'none');
}
function makeLabel(id){const p=P[id],d=document.createElement('div');d.className='lbl';d.style.setProperty('--c',SYS[p.sys].c);
  const n=document.createElement('button');n.type='button';n.className='ln';n.textContent=p.name;n.title='Open '+p.name;
  const t=document.createElement('span');t.className='lt';t.textContent=p.tag;
  d.append(n,t);n.addEventListener('click',()=>openPart(id));
  $('#labels').appendChild(d);return d}
const ORIENT=[['Front of car (grille)',[0,0.05,2.75]],['Firewall · cabin behind',[0,1.68,-2.2]]];
const orientEls=ORIENT.map(([t])=>{const d=document.createElement('div');d.className='lbl o';d.textContent=t;$('#labels').appendChild(d);return d});
function placeLabels(){
  if(!state.labels&&!orb.piv)return;const T=three,w=T.renderer.domElement.clientWidth,h=T.renderer.domElement.clientHeight,v=tmpV,cam=T.camera.position;
  const proj=(x,y,z)=>{v.set(x,y,z).project(T.camera);return(v.z>1||v.z<-1)?null:[(v.x*0.5+0.5)*w,(-v.y*0.5+0.5)*h]};
  const place=(el,p)=>{if(!p){el.style.visibility='hidden';return}el.style.visibility='visible';el.style.left=p[0]+'px';el.style.top=p[1]+'px'};
  // Selected part first, then nearest first; a label that would overlap one already placed is hidden.
  const boxes=[],order=lblIds.map(id=>{const o=T.partObj[id];return{id,o,d:id===state.sel?-1:cam.distanceToSquared(o.c)}}).sort((a,b)=>a.d-b.d);
  for(const{id,o}of order){const el=lblEls[id];el.style.display='flex';const p=proj(o.c.x,o.c.y+Math.min(0.5,o.r*0.35),o.c.z);
    if(p&&(p[0]<0||p[0]>w||p[1]<0||p[1]>h-(isMob()?sheetPx()+50:0))){el.style.visibility='hidden';continue} // anchor off screen
    if(p){if(!el._w){el._w=el.offsetWidth;el._h=el.offsetHeight}
      p[0]=Math.max(el._w/2+4,Math.min(w-el._w/2-4,p[0]));p[1]=Math.max(el._h+10,p[1]); // keep the whole label inside the view
      const b=[p[0]-el._w/2-2,p[1]-el._h-8,p[0]+el._w/2+2,p[1]-4];
      if(boxes.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1])){el.style.visibility='hidden';continue}boxes.push(b)}
    place(el,p)}
  if(state.labels)ORIENT.forEach(([,p],i)=>place(orientEls[i],proj(p[0],p[1],p[2])));
  placePivot(proj);
}

/* ---------------- Toolbar ---------------- */
function syncToolbar(){
  const x=$('#bX'),r=$('#bRun'),l=$('#bLab');
  x.classList.toggle('on',state.xray);x.setAttribute('aria-pressed',state.xray);
  r.classList.toggle('on',sim.running);r.setAttribute('aria-pressed',sim.running);r.textContent=sim.running?'❚❚ Pause':'▶ Run engine';
  l.classList.toggle('on',state.labels);l.setAttribute('aria-pressed',state.labels);
  const fl=$('#bFlow');fl.classList.toggle('on',!!state.flows);fl.setAttribute('aria-pressed',!!state.flows);
  const cb=$('#bCar');cb.classList.toggle('on',!!state.car);cb.setAttribute('aria-pressed',!!state.car);
  const dv=$('#bDrive');dv.classList.toggle('on',sim.drive.on);dv.setAttribute('aria-pressed',sim.drive.on);
  document.querySelectorAll('#sysChips button.chip').forEach(c=>c.classList.toggle('on',(c.dataset.sys||null)===state.sys));
}
function renderSysChips(){
  let h=`<button class="chip" data-sys="">All parts</button>`;
  for(const k in SYS)h+=`<button class="chip" data-sys="${k}" style="--c:${SYS[k].c}"><i></i>${SYS[k].n}</button>`;
  $('#sysChips').innerHTML=`<label class="chip gbx" title="Choose the transmission"><span>Transmission</span><select id="boxSel" aria-label="Transmission">${Object.keys(BOX).map(k=>`<option value="${k}"${k===box?' selected':''}>${BOX[k].n}</option>`).join('')}</select></label>`+h;
}
$('#sysChips').addEventListener('click',e=>{const b=e.target.closest('button.chip');if(!b)return;const s=b.dataset.sys||null;state.sys=(s&&state.sys!==s)?s:null;state.focus=null;state.flowSel=SYS2FLOW[state.sys]||null;flowLegend();applyVisual();
  if(state.sys)frameSet(PARTS.filter(p=>p.sys===state.sys&&visiblePart(p)).map(p=>p.id));else resetView()});
$('#bX').addEventListener('click',()=>{state.xray=!state.xray;applyVisual();if(state.xray&&!state.sel&&!state.sys)flyTo(new THREE.Vector3(...CAMS.engine[0]),new THREE.Vector3(...CAMS.engine[1]))});
$('#bRun').addEventListener('click',()=>{sim.start=null;sim.fire=true;sim.pin=0;setRunning(!sim.running)});
$('#bFlow').addEventListener('click',()=>{state.flows=!state.flows;state.flowSel=SYS2FLOW[state.sys]||null;if(state.flows&&!sim.running&&!sim.drive.on)setRunning(true);syncToolbar();flowLegend()});
$('#bDrive').addEventListener('click',()=>{const on=!sim.drive.on;setDrive(on,on?{auto:null}:null);if(on&&!state.xray){state.xray=true;applyVisual();flyTo(new THREE.Vector3(...CAMS.drivetrain[0]),new THREE.Vector3(...CAMS.drivetrain[1]))}});
$('#spd').addEventListener('input',e=>setSpeed(e.target.value));
$('#bLab').addEventListener('click',()=>{state.labels=!state.labels;$('#bLab').classList.remove('nudge');saveLayout();applyVisual()});
$('#bCar').addEventListener('click',()=>{setCar(!state.car);state.sys=null;state.focus=null;applyVisual();resetView()});
$('#steerIn').addEventListener('input',e=>setSteer(+e.target.value/100));
$('#panel').addEventListener('input',e=>{const id=e.target.id;if(id==='steerL')setSteer(+e.target.value/100);if(id==='hvT'){cab.temp=+e.target.value/100;hvRead()}if(id==='hvF'){cab.fan=+e.target.value;hvRead()}});
$('#bReset').addEventListener('click',()=>{state.sys=null;state.focus=null;applyVisual();resetView()});

/* ---------------- Layout: collapsible lessons/details, full 3D view ---------------- */
const layout={nav:true,panel:true,full:false};
try{const v=JSON.parse(localStorage.getItem('cityCourse.layout')||'{}');layout.nav=v.nav!==false;layout.panel=v.panel!==false}catch(e){}
/* Phones: the text lives in a bottom sheet with three heights (peek, half, full); see .mob in index.html. */
function isMob(){return document.documentElement.classList.contains('mob')}
const isPhone=()=>isMob()||document.documentElement.classList.contains('mobl');
const sheet={at:'half',px:0,drag:null};
function sheetSize(at){const h=$('.app').clientHeight||600,bar=$('#sheetBar').offsetHeight||76;return at==='peek'?bar+Math.min(16,safeBottom()):at==='full'?h-8:Math.round(Math.max(240,h*0.46))}
let _sb=null;function safeBottom(){if(_sb===null){const d=document.createElement('div');d.style.cssText='position:fixed;height:env(safe-area-inset-bottom);visibility:hidden';document.body.appendChild(d);_sb=d.offsetHeight;d.remove()}return _sb}
function sheetPx(){return isMob()&&!layout.full?sheet.px:0}
function setSheet(at){if(at){sheet.at=at;sheet.auto=false}if(!isPhone()){document.body.style.removeProperty('--sheet');return}
  sheet.px=isMob()?sheetSize(sheet.at):0;document.body.style.setProperty('--sheet',(layout.full?0:sheet.px)+'px');document.body.style.setProperty('--bar',$('#sheetBar').offsetHeight+'px');
  $('#panel').classList.toggle('peek',sheet.at==='peek');if(sheet.at==='peek')$('#panel').scrollTop=0;updateFit(true)}
function sheetTitle(){const v=state.view;if(!v)return;const p=v.type==='part'&&P[v.id],l=L[state.lesson],b=$('#sTitle b'),s=$('#sTitle small');
  b.textContent=p?p.name:l.t;s.textContent=p?p.tag:`Module ${l.m+1}: ${MODS[l.m]} · lesson ${l.i+1} of ${LESSONS.length}`;$('#sPrev').disabled=!p&&l.i===0;$('#sNext').disabled=!p&&l.i===LESSONS.length-1}
/* ‹ and ›: the neighbouring part (within the lit-up set, if there is one) or lesson */
function sheetStep(d){const v=state.view;if(v.type==='part'){const fs=activeSet(),ids=PARTS.map(p=>p.id).filter(id=>fs?fs.has(id):state.car||!P[id].carOnly);const i=ids.indexOf(v.id);openPart(ids[(i+d+ids.length)%ids.length]);$('#panel').scrollTop=0}
  else{const l=LESSONS[L[state.lesson].i+d];if(l)openLesson(l.id)}}
$('#sPrev').addEventListener('click',()=>sheetStep(-1));$('#sNext').addEventListener('click',()=>sheetStep(1));
$('#sTitle').addEventListener('click',()=>{if(sheet.moved)return;setSheet(sheet.at==='peek'?'half':sheet.at==='half'?'full':'half')});
{const bar=$('#sheetBar');bar.addEventListener('pointerdown',e=>{if(!isMob())return;sheet.moved=false;sheet.drag={id:e.pointerId,y:e.clientY,h:sheet.px,t:performance.now(),ly:e.clientY,v:0}});
  window.addEventListener('pointermove',e=>{const d=sheet.drag;if(!d||e.pointerId!==d.id)return;if(!sheet.moved){if(Math.abs(e.clientY-d.y)<6)return;sheet.moved=true;document.body.classList.add('drag');$('#panel').classList.remove('peek')}
    const now=performance.now();d.v=0.6*d.v+0.4*(e.clientY-d.ly)/Math.max(8,now-d.t);d.t=now;d.ly=e.clientY;sheet.px=Math.max(sheetSize('peek'),Math.min(sheetSize('full'),d.h+d.y-e.clientY));document.body.style.setProperty('--sheet',sheet.px+'px')});
  const up=e=>{const d=sheet.drag;if(!d||e.pointerId!==d.id)return;sheet.drag=null;document.body.classList.remove('drag');if(!sheet.moved)return;const y=sheet.px-d.v*180,S=['peek','half','full'];S.sort((a,b)=>Math.abs(sheetSize(a)-y)-Math.abs(sheetSize(b)-y));setSheet(S[0]);setTimeout(()=>{sheet.moved=false},60)};
  window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)}
function menu(on){document.body.classList.toggle('menu',on);if(on){const c=$('#course .les.on')||[...document.querySelectorAll('#course .les')][L[state.lesson].i];if(c)c.scrollIntoView({block:'center'})}}
$('#mMenu').addEventListener('click',()=>menu(!document.body.classList.contains('menu')));$('#scrim').addEventListener('click',()=>menu(false));
function applyLayout(){const b=document.body;b.classList.toggle('no-nav',!layout.nav);b.classList.toggle('no-panel',!layout.panel);b.classList.toggle('full',layout.full);
  const set=(el,txt,lab)=>{el.textContent=txt;el.title=lab;el.setAttribute('aria-label',lab)};
  set($('#tNav'),layout.nav?'«':'»',layout.nav?'Hide lessons':'Show lessons');set($('#tPanel'),layout.panel?'»':'«',layout.panel?'Hide details':'Show details');
  $('#tNav').hidden=$('#tPanel').hidden=layout.full;
  const f=$('#bFull');f.classList.toggle('on',layout.full);f.setAttribute('aria-pressed',layout.full);f.textContent=layout.full?'Exit full view':'⛶ Full view';
  saveLayout();setSheet();if(three)rebuildLabels()}
function saveLayout(){try{localStorage.setItem('cityCourse.layout',JSON.stringify({nav:layout.nav,panel:layout.panel,labels:state.labels}))}catch(e){}}
$('#tNav').addEventListener('click',()=>{layout.nav=!layout.nav;applyLayout()});
$('#tPanel').addEventListener('click',()=>{layout.panel=!layout.panel;applyLayout()});
$('#bFull').addEventListener('click',()=>{layout.full=!layout.full;applyLayout()});

/* ---------------- Course nav ---------------- */
function renderNav(){
  let h='';MODS.forEach((m,mi)=>{h+=`<div class="mod"><h3>${mi+1} · ${m}</h3>`;
    LESSONS.filter(l=>l.m===mi).forEach(l=>{h+=`<button class="les${prog.done[l.id]?' done':''}${state.lesson===l.id&&state.view&&state.view.type==='lesson'?' on':''}" data-lesson="${l.id}"><b>${prog.done[l.id]?'✓':l.i+1}</b><span>${l.t}</span></button>`});h+='</div>'});
  $('#course').innerHTML=h;
  sheetTitle();
}
$('#course').addEventListener('click',e=>{const b=e.target.closest('[data-lesson]');if(b){menu(false);openLesson(b.dataset.lesson);if(isMob()&&sheet.at==='peek')setSheet('half')}});

/* ---------------- Lessons ---------------- */
function partChips(ids){return `<div class="pchips">${ids.map(id=>`<button class="pc${prog.seen[id]?' seen':''}" data-part="${id}" style="--c:${SYS[P[id].sys].c}"><i></i>${P[id].name}</button>`).join('')}</div>`}
function quizHTML(key,p){const sh=shuffled(key,p.q.o.length),ans=(key.startsWith('fq')?prog.fq:prog.quiz)[key];
  let h=`<div class="qq">${p.q.q}</div>`;
  sh.forEach(oi=>{let c='';if(ans!==undefined){if(oi===0)c=' ok';else if(oi===ans)c=' bad'}h+=`<button class="opt${c}" data-q="${key}" data-o="${oi}"${ans!==undefined?' disabled':''}>${p.q.o[oi]}</button>`});
  if(ans!==undefined)h+=`<p class="exp"><b>${ans===0?'Correct.':'Not quite.'}</b> ${p.q.e}</p>`;return h}
function applyScene(s){
  state.xray=!!s.xray;state.quiet=!!s.quiet;state.dummy=!!s.dummy;resetCrash();state.wl=new Set();state.wlFlash=null;state.wlSel=null;state.quizW=null;state.flows=!!s.flows;state.flowSel=(typeof s.flows==='string'||Array.isArray(s.flows))?s.flows:null;setSteer(0);sim.absOn=false;setCar(!!s.car);sim.start=null;sim.fire=true;sim.pin=0;caption('');state.focus=s.focus?new Set(s.focus):null;state.sys=s.sys||null;$('#bLab').classList.toggle('nudge',!!s.labels&&!state.labels);state.sel=null;
  setDrive(!!s.drive,s.drive||null);flowLegend();
  if('run' in s)setRunning(s.run&&!reduce);if(s.speed)setSpeed(s.speed);
  applyVisual();
  if(s.cam==='reset')resetView();else if(s.cam&&CAMS[s.cam])flyTo(new THREE.Vector3(...CAMS[s.cam][0]),new THREE.Vector3(...CAMS[s.cam][1]));
  else if(s.sys)frameSet(PARTS.filter(p=>p.sys===s.sys&&visiblePart(p)).map(p=>p.id));
  else if(s.focus)frameSet(s.focus.filter(id=>visiblePart(P[id])));else resetView();
}
function openLesson(id,keepScene){
  const l=L[id];if(!l)return;if(!keepScene||state.lesson!==id)state.ltab=0;state.lesson=id;state.view={type:'lesson',id};prog.last=id;save();
  if(three&&!keepScene)applyScene(l.scene||{});
  let h=`<p class="eyebrow">Module ${l.m+1} · Lesson ${l.i+1} of ${LESSONS.length}</p><h2>${l.t}</h2>${l.body}`;
  if(l.extra==='cvt')h+=`<div class="cvt"><svg id="cvtSvg" viewBox="0 0 360 200" role="img" aria-label="CVT pulleys diagram"></svg><input type="range" id="cvtR" min="0" max="100" value="0" aria-label="CVT ratio from pulling away to cruising"><div style="display:flex;justify-content:space-between;font-size:12.5px;color:#9aa1ab"><span>Pulling away</span><span>Cruising</span></div><p id="cvtTxt"></p></div><p style="font-size:14px;color:var(--muted)">Ratios are illustrative, not this car's exact figures.</p>`;
  if(l.extra==='gears')h+=`<div class="cvt"><svg id="gearSvg" viewBox="0 0 360 200" role="img" aria-label="Two meshing gears"></svg><div class="seg" id="gearPick">${BOX[box].ratios.slice(1).map((q,i)=>i+1).map(g=>`<button type="button" data-gw="${g}">${ORD[g]}</button>`).join('')}</div><p id="gearTxt"></p></div><p style="font-size:14px;color:var(--muted)">Tooth counts and ratios are illustrative, not this car's exact figures. The 3D model uses the same ones.</p>`;
  if(l.extra==='check')h+=CHECKS.map(([pid,t,s],i)=>`<div class="check"><input type="checkbox" id="chk${i}" data-chk="${i}"${prog.check[i]?' checked':''}><label for="chk${i}"><strong>${t}</strong><br><span>${s}</span></label><button class="pc" data-part="${pid}" style="--c:${SYS[P[pid].sys].c}"><i></i>Show</button></div>`).join('')+`<p class="note" style="margin-top:14px">This car has electric power steering, so there's no steering fluid to check. ${BOX[box].fluid}</p>`;
  if(l.scene&&typeof l.scene.flows==='string'&&FLOWTXT[l.scene.flows])h+=`<div class="try"><b>Flow view:</b> ${FLOWTXT[l.scene.flows]}</div>`;
  if(l.extra==='start')h+=`<div class="ctl"><button class="btn pri" data-act="start">▶ Watch a start</button><button class="btn" data-act="coldstart">Cold start</button></div><p style="font-size:14.5px;color:var(--muted)">X-ray is on: watch the purple pinion slide into the ring gear, the yellow current flow to the starter, and the first sparks.</p>`;
  if(l.extra==='cool')h+=`<div class="ctl"><button class="btn pri" data-act="coldstart">▶ Cold start</button></div><div class="ecu" id="ecuRows" data-keys="temp,thermo,route,fan"></div><p style="font-size:13.5px;color:var(--muted)">Warm-up is sped up about 20 times so you don't have to wait.</p>`;
  if(l.extra==='ecu')h+=`<div class="ctl"><button class="btn pri" data-act="coldstart">▶ Cold start</button><button class="btn" data-act="start">Start warm</button></div><div class="ecu" id="ecuRows" data-keys="rpm,cam,map,temp,o2a,o2b,knock,inj,adv,thermo"></div>
<h4>Experiments</h4><div class="steps">
${step(1,'Cold start','Coolant starts cold: idle runs higher, injector time is longer, and the O₂ sensor is still warming up (open loop). Watch them settle as it warms.','#3fd1c7')}
${step(2,'Floor it','Press Drive in the toolbar, then Floor it. MAP pressure jumps toward outside air pressure, injector time stretches and spark advance is trimmed for the heavy load.','#ff8a1e')}
${step(3,'Switch off','Pause the engine. MAP now reads outside air pressure (about 101 kPa at sea level), because nothing is sucking on the manifold.','#8a9099')}
</div><p class="note">Values are illustrative, generated by this simulator to show how each reading behaves, not this car's real data.</p>`;
  if(l.extra==='dash')h+=`<div class="ctl"><button class="btn pri" data-act="wsc" data-v="keyon">Ignition on</button><button class="btn" data-act="wsc" data-v="run">Engine running</button><button class="btn" data-act="wsc" data-v="quiz">Quiz me</button></div>
<div class="ctl sm"><span>Simulate a fault:</span><button class="btn" data-act="wsc" data-v="alt">Alternator</button><button class="btn" data-act="wsc" data-v="hot">Overheating</button><button class="btn" data-act="wsc" data-v="mis">Misfire</button><button class="btn" data-act="wsc" data-v="fuel">Low fuel</button><button class="btn" data-act="wsc" data-v="abs">ABS</button></div>
<div class="dash" id="dash">${WARN.map(w=>`<button class="wl" data-wl="${w.id}" style="--lc:${WCOL[w.col]}" aria-label="${w.n}">${iconSVG(w)}</button>`).join('')}</div><p class="note" id="dashMsg" aria-live="polite">Press "Ignition on" to see the bulb check, or click any light.</p><div id="wlCard"></div>`;
  if(l.extra==='hvac')h+=`<label class="dl" style="color:var(--ink);grid-template-columns:90px minmax(0,1fr) 70px">Temperature <input type="range" id="hvT" min="0" max="100" value="${Math.round(cab.temp*100)}" aria-label="Temperature"><b id="hvTt"></b></label>
<label class="dl" style="color:var(--ink);grid-template-columns:90px minmax(0,1fr) 70px">Fan <input type="range" id="hvF" min="0" max="4" step="1" value="${cab.fan}" aria-label="Fan speed"><b id="hvFt"></b></label>
<div class="ctl"><button class="btn" data-act="hvAC" id="bAC"></button><button class="btn" data-act="hvRC" id="bRC"></button></div><div class="ecu" id="hvOut"></div><p style="font-size:13.5px;color:var(--muted)">Values are illustrative, for a hot 34 °C day.</p>`;
  if(l.extra==='lights')h+=`<div class="ctl sm"><span>Lights</span>${[['off','Off'],['park','Parking'],['low','Low beam'],['high','High beam']].map(([v,t])=>`<button class="btn" data-act="lm" data-v="${v}">${t}</button>`).join('')}</div>
<div class="ctl sm"><span>Indicators</span>${[['l','Left'],['haz','Hazards'],['r','Right'],['off','Off']].map(([v,t])=>`<button class="btn" data-act="ind" data-v="${v}">${t}</button>`).join('')}</div>
<div class="ctl sm"><span>Wipers</span>${[['0','Off'],['1','Slow'],['2','Fast']].map(([v,t])=>`<button class="btn" data-act="wipe" data-v="${v}">${t}</button>`).join('')}<button class="btn" data-act="foot">Press brake</button></div>`;
  if(l.extra==='crash')h+=`<div class="ctl"><button class="btn pri" data-act="crash">▶ Run crash test (slow motion)</button><button class="btn" data-act="crashReset">Reset</button></div>`;
  if(l.extra==='trouble')h+=`<div class="ctl">${Object.entries(TREES).map(([k,t])=>`<button class="btn${state.tr&&state.tr.k===k?' pri':''}" data-act="tr" data-v="${k}">${t.t}</button>`).join('')}</div><div id="trBox"></div>`;
  if(l.extra==='used')h+=`<p class="score" id="usedScore"></p>`+USED.map(([sec,items],si)=>`<h4>${sec}</h4>`+items.map(([t,tip,pid,qk],ii)=>{const k=si+'_'+ii+(qk||''),on=!!prog.used[k];return `<div class="check"><input type="checkbox" id="u${k}" data-uchk="${k}"${on?' checked':''}><label for="u${k}"><strong>${t}</strong>${tip?`<br><span>${tip}</span>`:''}</label>${pid?`<button class="pc" data-part="${pid}" style="--c:${SYS[P[pid].sys].c}"><i></i>Show</button>`:'<span></span>'}</div>`}).join('')).join('')+`<div class="ctl"><button class="btn" data-act="usedReset">Clear all ticks</button></div>`;
  if(l.extra==='myths'){let ok=0,n=0;h+=MYTHS.map(([q,tr,ex,qk],n0)=>{const i=n0+(qk||''),a=prog.myth[i];if(a!==undefined){n++;if((a===1)===tr)ok++}return `<div class="quiz"><div class="qq">${n0+1}. ${q}</div>${a===undefined?`<div class="ctl"><button class="btn" data-act="myth" data-i="${i}" data-v="1">True</button><button class="btn" data-act="myth" data-i="${i}" data-v="0">Myth</button></div>`:`<p class="exp"><b>${(a===1)===tr?'Correct':'Not quite'}: it\'s ${tr?'true':'a myth'}.</b> ${ex}</p>`}</div>`}).join('');
    h+=`<p class="score">${n?ok+' of '+n+' right':''}${n===MYTHS.length?' · all done':''}</p><div class="ctl"><button class="btn" data-act="mythReset">Start again</button></div>`}
  if(l.extra==='steer')h+=`<label class="dl" style="color:var(--ink);grid-template-columns:auto minmax(0,1fr) 48px">Steering <input type="range" id="steerL" min="-100" max="100" value="0" aria-label="Steering wheel"><b id="steerLT">0°</b></label>
<div class="ctl"><button class="btn" data-act="steerTo" data-v="-1">Full right lock</button><button class="btn" data-act="steerTo" data-v="0">Straight</button><button class="btn" data-act="steerTo" data-v="1">Full left lock</button></div><p class="note" id="ackTxt">Wheels straight. Move the slider to turn.</p><p style="font-size:13.5px;color:var(--muted)">Angles are illustrative.</p>`;
  if(l.extra==='bump')h+=`<div class="ctl"><button class="btn pri" data-act="bump" data-side="l">Bump: left rear</button><button class="btn" data-act="bump" data-side="r">Bump: right rear</button><button class="btn" data-act="bump" data-side="b">Bump: both rear</button></div>`;
  if(l.extra==='brakes')h+=`<div class="ctl"><button class="btn pri" data-act="brk" data-b="normal">Normal stop from 60</button><button class="btn" data-act="brk" data-b="panic">Panic stop with ABS</button></div>`;
  if(l.extra==='symptoms')h+=`<div class="steps">${SYMPT.map(([t,pid])=>`<button class="step" data-part="${pid}" style="--c:${SYS[P[pid].sys].c}"><b class="n">!</b><div><strong>${t}</strong><span>Likely involves: ${P[pid].name} →</span></div></button>`).join('')}</div><p class="note">These are common causes, not a diagnosis. When in doubt, especially with brakes, oil pressure or overheating, get the car checked before driving on.</p>`;
  if(l.extra==='final'){let sc=0,n=0;h+=FINAL.map((pid,i)=>{const k='fq'+i+(P[pid].qk||'');if(prog.fq[k]!==undefined){n++;if(prog.fq[k]===0)sc++}return `<div class="quiz"><h4>Question ${i+1}</h4>${quizHTML(k,P[pid])}</div>`}).join('');
    if(n===FINAL.length)h+=`<div class="quiz"><div class="score">${sc} / ${FINAL.length}</div><p>${sc>=Math.ceil(FINAL.length*0.55)?'Excellent. You know your way around the engine bay.':sc>=Math.ceil(FINAL.length*0.4)?'Solid. Revisit the lessons for the ones you missed.':'Good start. Work back through the part levels and try again.'}</p><button class="btn" data-act="retry">Retake quiz</button></div>`}
  if(l.levels){const lt=Math.min(state.ltab||0,l.levels.length-1);h+=`<div class="depth" role="tablist">${l.levels.map((x,i)=>`<button role="tab" aria-selected="${i===lt}" class="${i===lt?'on':''}" data-ltab="${i}">${x.t}</button>`).join('')}</div><div class="lvl">${l.levels[lt].h}${lt<l.levels.length-1?`<button class="btn deeper" data-act="ldeeper">Go deeper: ${l.levels[lt+1].t.replace(/^\d · /,'')} ↓</button>`:''}</div>`}
  if(MORE[id])h+=`<h4>Go deeper</h4>`+MORE[id].map(([t,x])=>`<details class="more"><summary>${t}</summary><div>${x}</div></details>`).join('');
  if(l.parts)h=h+`<h4>Parts in this lesson</h4>`+partChips(l.parts);
  h+=`<div class="nav2">${l.i>0?`<button class="btn" data-act="prev">← Previous</button>`:''}<button class="btn pri" data-act="next">${l.i<LESSONS.length-1?'Mark complete & continue →':'Mark course complete ✓'}</button></div>`;
  $('#pin').innerHTML=h;$('#panel').scrollTop=0;
  if(l.extra==='dash')renderDash();if(l.extra==='trouble')renderTrouble();if(l.extra==='used')usedScore();if(l.extra==='hvac'){syncCabBtns();hvRead()}if(l.extra==='lights')syncCabBtns();
  if(l.extra==='cvt'){drawCVT(0);$('#cvtR').addEventListener('input',e=>drawCVT(e.target.value/100))}
  if(l.extra==='gears'){drawGears(state.gw||1);$('#gearPick').addEventListener('click',e=>{const b=e.target.closest('button');if(b)drawGears(+b.dataset.gw)})}
  renderNav();
}
function drawCVT(t){
  const rd=26+44*t,rn=96-rd,ratio=rn/rd,x1=95,x2=265,y=92;
  const pul=(x,r,lbl,c)=>`<circle cx="${x}" cy="${y}" r="${r+6}" fill="#2a2f37"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="10"/><circle cx="${x}" cy="${y}" r="7" fill="#9aa1ab"/><text x="${x}" y="186" text-anchor="middle" fill="#cfd4da" font-size="13" font-family="Barlow">${lbl}</text>`;
  $('#cvtSvg').innerHTML=`<line x1="${x1}" y1="${y-rd}" x2="${x2}" y2="${y-rn}" stroke="#d8dde3" stroke-width="7"/><line x1="${x1}" y1="${y+rd}" x2="${x2}" y2="${y+rn}" stroke="#d8dde3" stroke-width="7"/>${pul(x1,rd,'Engine side','#ff5a4c')}${pul(x2,rn,'Wheel side','#7bd66b')}`;
  $('#cvtTxt').innerHTML=`<b>${ratio.toFixed(2)} : 1</b> · ${ratio>1.6?'Like 1st gear: the engine turns much faster than the output, for strong pull from rest.':ratio>0.85?'Like a middle gear: brisk acceleration through town.':'Like top gear: the output turns faster than the engine, for quiet, economical cruising.'}`;
}

/* Lesson picture for a stepped gearbox: the chosen pair of gears, drawn with its real tooth counts. */
function drawGears(g){g=Math.min(g,topG());state.gw=g;document.querySelectorAll('#gearPick button').forEach(q=>q.classList.toggle('on',+q.dataset.gw===g));const kmh=Math.round(3000/BOX[box].ratios[g]/BOX[box].fd*TYRE*60/1000);
  if(BOX[box].packs){ // automatic: which clutches and brakes are on
    const N=[['Clutch A','carrier 1 → small sun','#ff7aa8'],['Clutch B','carrier 1 → large sun','#4d9dff'],['Clutch C','input → carrier 2','#b58cff'],['Brake 1','stops the large sun','#4d9dff'],['Brake 2','stops carrier 2','#b58cff']];
    $('#gearSvg').innerHTML=N.map(([n,t,c],i)=>{const on=BOX[box].packs[g].includes(i),y=8+i*37;return `<rect x="6" y="${y}" width="348" height="31" rx="8" fill="${on?c:'#20252c'}"/><text x="18" y="${y+21}" fill="${on?'#111':'#8c94a0'}" font-size="14.5" font-weight="700" font-family="Barlow">${n}</text><text x="100" y="${y+21}" fill="${on?'#111':'#8c94a0'}" font-size="13.5" font-family="Barlow">${t}</text><text x="342" y="${y+21}" text-anchor="end" fill="${on?'#111':'#5d6570'}" font-size="13" font-weight="700" font-family="Barlow">${on?'ON':'off'}</text>`}).join('');
    $('#gearTxt').innerHTML=`<b>${ORD[g]}: ${BOX[box].ratios[g].toFixed(2)} : 1</b> · ${BOX[box].gearTxt[g]} At 3,000 rpm: about ${kmh} km/h.`;return}
  const [a,b]=BOX[box].teeth[g],R=100/(a+b),ra=a*R,rb=b*R,xa=180-rb,xb=180+ra,y=88;
  const gear=(x,n,r,c,ph)=>{let d='';for(let k=0;k<n;k++){const s=Math.PI*2/n,t=k*s+ph;[[-0.3,-3],[-0.16,3.5],[0.16,3.5],[0.3,-3]].forEach(([o,h],i)=>{d+=(k||i?'L':'M')+(x+Math.cos(t+o*s)*(r+h)).toFixed(1)+' '+(y+Math.sin(t+o*s)*(r+h)).toFixed(1)})}return `<path d="${d}Z" fill="#2a2f37" stroke="${c}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="7" fill="#9aa1ab"/>`};
  $('#gearSvg').innerHTML=gear(xa,a,ra,BOX[box].twin?(g%2?'#ffc94a':'#4d9dff'):'#ff8a3d',0)+gear(xb,b,rb,'#6fd46a',Math.PI+Math.PI/b)+`<text x="172" y="188" text-anchor="end" fill="#ff8a3d" font-size="13" font-weight="600" font-family="Barlow">Engine side: ${a} teeth</text><text x="188" y="188" fill="#6fd46a" font-size="13" font-weight="600" font-family="Barlow">Wheel side: ${b} teeth</text>`;
  const r=b/a,v=kmh;
  $('#gearTxt').innerHTML=`<b>${ORD[g]}: ${b} ÷ ${a} = ${r.toFixed(2)} : 1</b> · ${BOX[box].gearTxt[g]} At 3,000 rpm: about ${v} km/h.`}

function relesson(){const p=$('#panel'),st=p.scrollTop,ws=window.scrollY;openLesson(state.lesson,true);p.scrollTop=st;window.scrollTo(0,ws);const sc=document.querySelector('#scTxt');if(sc&&sim.lastSc)sc.innerHTML=SCN[sim.lastSc][1]}
/* ---------------- Part view ---------------- */
const TABS=['1 · Basics','2 · How it works','3 · Deep dive','4 · Insights','This car','Care'];
const TF=['b','h','d','i','c','k'];
const INSH=[['y','Why it\'s built this way'],['n','Put a number on it'],['m','Common mix-up'],['c','How a mechanic checks it']];
const NEXT=['Go deeper: how it works ↓','Go deeper: the deep dive ↓','Go deeper: insights ↓','See it on this car →','How to look after it →',null];
function openPart(id,tab=0){
  const p=P[id];if(!p)return;
  if(p.internal&&!state.xray)state.xray=true;
  if(p.carOnly&&!state.car)setCar(true);
  const fs=activeSet();if(fs&&!fs.has(id)){state.sys=null;state.focus=null}
  state.sel=id;state.view={type:'part',id,tab};prog.seen[id]=1;save();
  applyVisual();focusPart(id);renderPart();renderNav();
}
function renderPart(){
  const v=state.view,p=P[v.id],l=L[state.lesson],sc=SYS[p.sys].c;
  const rel=PARTS.filter(x=>x.sys===p.sys&&x.id!==p.id).map(x=>x.id);
  let gauge='';for(let i=0;i<4;i++)gauge+=`<s class="${i<=Math.min(v.tab,3)?'f':''}"></s>`;
  let h=`<button class="back" data-act="back">← Back to lesson: ${l.t}</button>
  <p class="eyebrow" style="--c:${sc}"><i></i>${SYS[p.sys].n}${p.internal?' · inside the engine (X-ray)':''}</p>
  <h2>${p.name}</h2><p class="tag">${p.tag}</p>
  ${p.g?`<div class="glance" style="--c:${sc}"><h4>At a glance</h4><dl>${[['w','Where it sits'],['m','Made of'],['f','What goes wrong'],['s','Warning signs']].map(([k,t])=>`<dt>${t}</dt><dd>${p.g[k]}</dd>`).join('')}</dl></div>`:''}
  <div class="depth" role="tablist">${TABS.map((t,i)=>`<button role="tab" aria-selected="${i===v.tab}" class="${i===v.tab?'on':''}" data-tab="${i}">${t}</button>`).join('')}</div>
  <div class="lvl">${v.tab<4?`<div class="gauge">Depth ${gauge}</div>`:''}${TF[v.tab]==='i'?INSH.map(([k,t])=>`<div class="ins" style="--c:${sc}"><h4>${t}</h4><p>${p.i[k]}</p></div>`).join(''):[].concat(p[TF[v.tab]]).map(t=>`<p>${t}</p>`).join('')}
  ${NEXT[v.tab]?`<button class="btn deeper" data-act="deeper">${NEXT[v.tab]}</button>`:''}</div>
  ${p.act?`<div class="ctl">${p.act.map(([a,t])=>`<button class="btn pri" data-act="${a}">${t}</button>`).join('')}</div>`:''}
  <div class="quiz"><h4>Quick check</h4>${quizHTML(p.id+(p.qk||''),p)}</div>`;
  if(rel.length)h+=`<h4>Also in ${SYS[p.sys].n.toLowerCase()}</h4>`+partChips(rel);
  $('#pin').innerHTML=h;
  const d=$('#pin .depth'),on=d&&d.querySelector('.on');if(on)d.scrollLeft=on.offsetLeft-d.offsetLeft-40; // six tabs don't fit a phone
}

/* ---------------- Panel events ---------------- */
$('#panel').addEventListener('click',e=>{
  const t=e.target.closest('button,input');if(!t)return;
  if(t.dataset.lesson){openLesson(t.dataset.lesson);return}
  if(t.dataset.uchk!==undefined){prog.used[t.dataset.uchk]=t.checked;save();usedScore();return}
  if(t.dataset.wl){state.wlSel=t.dataset.wl;renderDash();return}
  if(t.dataset.part){openPart(t.dataset.part);$('#panel').scrollTop=0;return}
  if(t.dataset.tab){state.view.tab=+t.dataset.tab;renderPart();return}
  if(t.dataset.ltab){state.ltab=+t.dataset.ltab;relesson();return}
  if(t.dataset.q){const k=t.dataset.q,o=+t.dataset.o;if(k.startsWith('fq')){prog.fq[k]=o;save();openLesson(state.lesson,true)}else{prog.quiz[k]=o;save();renderPart()}return}
  if(t.dataset.chk!==undefined){prog.check[t.dataset.chk]=t.checked;save();return}
  const a=t.dataset.act;if(!a)return;
  if(a==='deeper'){state.view.tab=Math.min(TABS.length-1,state.view.tab+1);renderPart();return}
  if(a==='back'){openLesson(state.lesson);return}
  if(a==='play'){setRunning(!sim.running);if(sim.running&&!state.xray){state.xray=true;applyVisual()}return}
  if(a==='step'){stepStroke();return}
  if(a==='sc'){runScenario(t.dataset.sc);return}
  if(a==='start'){startEngine(false);return}
  if(a==='coldstart'){startEngine(true);return}
  if(a==='steerTo'){setSteer(+t.dataset.v);return}
  if(a==='bump'){sim.bump={t0:performance.now(),side:t.dataset.side};return}
  if(a==='lm'){cab.lm=t.dataset.v;syncCabBtns();return}
  if(a==='ind'){cab.ind=t.dataset.v;syncCabBtns();return}
  if(a==='wipe'){cab.wipe=+t.dataset.v;syncCabBtns();return}
  if(a==='foot'){cab.footB=1;clearTimeout(cab.ft);cab.ft=setTimeout(()=>{cab.footB=0;needDraw()},2200);return}
  if(a==='hvAC'){cab.ac=!cab.ac;syncCabBtns();hvRead();return}
  if(a==='hvRC'){cab.rc=!cab.rc;syncCabBtns();hvRead();return}
  if(a==='crash'){startCrash();return}
  if(a==='crashReset'){resetCrash();return}
  if(a==='wsc'){dashScenario(t.dataset.v);return}
  if(a==='wq'){dashAnswer(t.dataset.v);return}
  if(a==='tr'){state.tr={k:t.dataset.v,path:[TREES[t.dataset.v].root],ans:[]};document.querySelectorAll('[data-act=tr]').forEach(b=>b.classList.toggle('pri',b.dataset.v===t.dataset.v));trScene(null);renderTrouble();return}
  if(a==='tq'){const s2=state.tr,T=TREES[s2.k],nd=T.n[s2.path[s2.path.length-1]],o=nd.o[+t.dataset.v];s2.path.push(o[1]);s2.ans.push(o[0]);const nx=T.n[o[1]];trScene(nx.q?null:nx.p);renderTrouble();return}
  if(a==='trBack'){const s2=state.tr;s2.path.pop();s2.ans.pop();trScene(null);renderTrouble();return}
  if(a==='usedReset'){prog.used={};save();relesson();return}
  if(a==='myth'){prog.myth[t.dataset.i]=+t.dataset.v;save();relesson();return}
  if(a==='mythReset'){prog.myth={};save();relesson();return}
  if(a==='brk'){const panic=t.dataset.b==='panic';setDrive(true,{v:panic?80:60,thr:0,auto:{to:0,rate:panic?13:10}});sim.absOn=panic;sim.running=true;state.flows=true;state.flowSel='brake';flowLegend();syncToolbar();
    caption(panic?'Panic stop: ABS senses the wheels about to lock and pulses the pressure many times a second, so you can still steer.':'Normal stop: pressure rises smoothly at all four wheels; ABS stays out of the way.');return}
  if(a==='ldeeper'){state.ltab=(state.ltab||0)+1;relesson();return}
  if(a==='retry'){prog.fq={};save();openLesson(state.lesson,true);return}
  const l=L[state.lesson];
  if(a==='prev'&&l.i>0)openLesson(LESSONS[l.i-1].id);
  if(a==='next'){prog.done[l.id]=1;save();if(l.i<LESSONS.length-1)openLesson(LESSONS[l.i+1].id);else renderNav()}
});

/* ---------------- 3D interaction + loop ---------------- */
function hitPart(cx,cy){const T=three,r=T.renderer.domElement.getBoundingClientRect();T.mouse.set(((cx-r.left)/r.width)*2-1,-((cy-r.top)/r.height)*2+1);T.ray.setFromCamera(T.mouse,T.camera);const h=T.ray.intersectObjects(T.pick,false);return h.length?h[0].object.userData.part:null}
/* Navigation follows the CAD / 3D-viewer convention: rotation pivots on the point under the pointer
   (shown by a small marker), so the part you grab stays put. OrbitControls keeps panning
   (right-drag, middle-drag, Shift/Ctrl-drag, two-finger drag); rotation, pinch and wheel zoom are handled here. */
const orb={id:null,x:0,y:0,piv:null,vt:0,vp:0,t:0,spin:false,show:0};
let _q,_q2,_ax,_o,_up; // made in initInteraction, once three.js has loaded
function hitPoint(cx,cy){const T=three,r=T.renderer.domElement.getBoundingClientRect();T.mouse.set(((cx-r.left)/r.width)*2-1,-((cy-r.top)/r.height)*2+1);T.ray.setFromCamera(T.mouse,T.camera);
  let h=T.ray.intersectObjects(T.pick,false);
  if(!h.length){const all=[];for(const id in T.partObj)for(const m of T.partObj[id].meshes)if(m.visible)all.push(m);if(T.carBody.visible)all.push(T.carBody);h=T.ray.intersectObjects(all,true).filter(x=>x.object.visible)}
  return h.length?h[0].point.clone():null}
/* Turn the view by dTheta (round the vertical) and dPolar (up/down), moving camera and target together about piv. */
function rotateAbout(piv,dTheta,dPolar){const T=three,c=T.controls,cam=T.camera;
  _o.copy(cam.position).sub(c.target);const r=_o.length();if(r<1e-6)return;
  const pol=Math.acos(Math.max(-1,Math.min(1,_o.y/r)));dPolar=Math.max(0.06,Math.min(c.maxPolarAngle,pol+dPolar))-pol;
  _ax.crossVectors(_up,_o).normalize();_q.setFromAxisAngle(_ax,dPolar);_q2.setFromAxisAngle(_up,dTheta);_q.premultiply(_q2);
  cam.position.sub(piv).applyQuaternion(_q).add(piv);c.target.sub(piv).applyQuaternion(_q).add(piv)}
function stopSpin(){orb.spin=false;orb.vt=orb.vp=0}
function orbTick(dt){if(orb.spin&&!tween&&orb.id===null){rotateAbout(orb.piv,orb.vt*dt,orb.vp*dt);const k=Math.exp(-dt/0.16);orb.vt*=k;orb.vp*=k;if(Math.abs(orb.vt)+Math.abs(orb.vp)<0.02)stopSpin()}
  else if(orb.spin)stopSpin();if(orb.show>0)orb.show-=dt}
const pivEl=document.createElement('div');pivEl.id='pivot';$('#labels').appendChild(pivEl);
function placePivot(proj){const on=orb.piv&&((orb.id!==null&&orb.moved)||orb.spin||orb.show>0);pivEl.classList.toggle('on',!!on);if(!orb.piv)return;const p=proj(orb.piv.x,orb.piv.y,orb.piv.z);if(p){pivEl.style.left=p[0]+'px';pivEl.style.top=p[1]+'px'}}
function initInteraction(){
  const el=three.renderer.domElement,tip=$('#tip'),c=three.controls;let down=null,last=null,dragging=false,lastTap=null;
  _q=new THREE.Quaternion();_q2=new THREE.Quaternion();_ax=new THREE.Vector3();_o=new THREE.Vector3();_up=new THREE.Vector3(0,1,0);
  c.enableRotate=false;c.enableZoom=false;c.mouseButtons.MIDDLE=THREE.MOUSE.PAN;
  const touches=new Map();let pinch=null;
  const pinchDist=()=>{const [a,b]=[...touches.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
  el.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now()};dragging=true;stopSpin();tween=null;
    if(e.pointerType==='touch'){if(e.isPrimary)touches.clear();touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2){orb.id=null;pinch=pinchDist();return}if(touches.size>2)return}
    else if(e.button!==0||e.shiftKey||e.ctrlKey||e.metaKey){el.style.cursor='move';return}
    orb.id=e.pointerId;orb.moved=false;orb.x=e.clientX;orb.y=e.clientY;orb.t=performance.now();orb.vt=orb.vp=0;orb.piv=hitPoint(e.clientX,e.clientY)||c.target.clone();el.style.cursor='grabbing'});
  el.addEventListener('pointermove',e=>{last=e;if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>4)tip.style.display='none';
    if(touches.has(e.pointerId)){touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&touches.size===2){const n=pinchDist();if(n.d>10&&pinch.d>10)zoomAtScreen(n.x,n.y,pinch.d/n.d,false);pinch=n}}
    if(e.pointerId!==orb.id)return;
    if(e.pointerType==='mouse'&&e.buttons===0){endPtr(e);return} // release happened outside the page
    if(!orb.moved){if(Math.hypot(e.clientX-orb.x,e.clientY-orb.y)<4)return;orb.moved=true;orb.x=e.clientX;orb.y=e.clientY;orb.t=performance.now();return} // small dead zone: a click never nudges the view
    const h=el.clientHeight||1,now=performance.now(),dt=Math.max(1/60,(now-orb.t)/1000),k=2*Math.PI/h*0.9,cap=6;
    const dT=-(e.clientX-orb.x)*k,dP=-(e.clientY-orb.y)*k;orb.x=e.clientX;orb.y=e.clientY;orb.t=now;
    rotateAbout(orb.piv,dT,dP);orb.vt=Math.max(-cap,Math.min(cap,orb.vt*0.5+0.5*dT/dt));orb.vp=Math.max(-cap,Math.min(cap,orb.vp*0.5+0.5*dP/dt))});
  function endPtr(e){touches.delete(e.pointerId);if(touches.size<2)pinch=null;
    if(e.pointerId===orb.id){orb.id=null;orb.show=orb.moved?0.35:0;if(orb.moved&&!reduce&&performance.now()-orb.t<60)orb.spin=true;else orb.vt=orb.vp=0}
    el.style.cursor=state.hover?'pointer':'grab'}
  el.addEventListener('pointerup',endPtr);el.addEventListener('pointercancel',endPtr);
  el.addEventListener('pointerleave',()=>{last=null;tip.style.display='none';if(state.hover){state.hover=null;applyVisual()}});
  window.addEventListener('pointerup',e=>{dragging=false;if(!down)return;const mv=Math.hypot(e.clientX-down.x,e.clientY-down.y);const dt=performance.now()-down.t;down=null;
    if(e.target===el&&mv<6&&dt<600){const id=hitPart(e.clientX,e.clientY),now=performance.now(),dbl=lastTap&&now-lastTap.t<350&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<28;
      lastTap=dbl?null:{t:now,x:e.clientX,y:e.clientY};if(dbl){if(id)focusClose(id);else zoomAtScreen(e.clientX,e.clientY,0.55,true)}else if(id)openPart(id)}});
  $('#view').addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();stopSpin();let dy=e.deltaY;if(e.deltaMode===1)dy*=16;else if(e.deltaMode===2)dy*=100;
    zoomAtScreen(e.clientX,e.clientY,Math.exp(Math.max(-0.4,Math.min(0.4,dy*(e.ctrlKey?0.01:0.0015)))),false)},{passive:false,capture:true});
  $('#view').addEventListener('pointerenter',()=>{overView=true});$('#view').addEventListener('pointerleave',()=>{overView=false});
  c.addEventListener('start',()=>{tween=null;stopSpin()});
  return ()=>{ // per-frame hover
    if(!last||down||last.pointerType==='touch')return;const id=hitPart(last.clientX,last.clientY);
    if(id!==state.hover){state.hover=id;applyVisual();el.style.cursor=id?'pointer':'grab'}
    if(id){const r=$('#stage').getBoundingClientRect();tip.innerHTML=`${P[id].name}<small>${SYS[P[id].sys].n} · click to learn</small>`;tip.style.display='block';
      let x=last.clientX-r.left+14,y=last.clientY-r.top+14;if(x>r.width-200)x-=220;tip.style.left=x+'px';tip.style.top=y+'px'}else tip.style.display='none';
    last=null;
  };
}
function resize(){if(!three)return;const v=$('#view'),w=v.clientWidth,h=v.clientHeight;if(!w||!h)return;setPixelRatio(w,h);three.renderer.setSize(w,h,false);three.camera.aspect=w/h;three.camera.updateProjectionMatrix();updateFit(true);needDraw()}

/* ---------------- Start sequence, warm-up, flows, ECU ---------------- */
const CAPS=[[0,'Key to START: the solenoid pushes the starter pinion into the flywheel ring gear.'],[0.5,'The starter cranks the engine. Crank and cam sensors tell the ECU where each piston is.'],[1.9,'Injectors spray, plugs spark: the engine fires and runs on its own.'],[2.7,'Pinion springs back. Idle settles and the alternator takes over charging.']];
function caption(t){const c=$('#cap');if(!c)return;c.textContent=t;c.style.display=t?'block':'none'}
function thermoOpen(){return Math.max(0,Math.min(1,(sim.temp-82)/8))}
function startEngine(cold){setDrive(false);if(cold)sim.temp=25;sim.running=false;sim.fire=false;sim.start={t0:performance.now(),ci:-1};
  const v=state.view||{},ctx=(v.type==='lesson'&&state.lesson==='st')||(v.type==='part'&&['starter','crankSensor','battery'].includes(v.id));
  if(ctx){if(!state.xray){state.xray=true;applyVisual()}state.flows=true;state.flowSel='electric';if(three)flyTo(new THREE.Vector3(...CAMS.starter[0]),new THREE.Vector3(...CAMS.starter[1]))}
  syncToolbar();flowLegend()}
function tickStart(now,dt){const st=sim.start,e=(now-st.t0)/1000;
  let ci=0;CAPS.forEach((c,i)=>{if(e>=c[0])ci=i});if(ci!==st.ci){st.ci=ci;caption(CAPS[ci][1])}
  if(e<0.5){sim.pin=Math.min(1,e/0.4)}
  else if(e<1.9){sim.pin=1;sim.arm+=dt*2*Math.PI*6;sim.theta+=dt*2*Math.PI*0.55}
  else if(e<2.7){sim.fire=true;sim.pin=1;sim.arm+=dt*2*Math.PI*3;sim.theta+=dt*2*Math.PI*(0.55+(e-1.9)*0.3)}
  else{sim.pin=Math.max(0,1-(e-2.7)/0.3);sim.theta+=sim.speed*2*Math.PI*dt;sim.arm+=dt*2*Math.PI*Math.max(0,2-(e-2.7)*4);
    if(e>3.0){sim.pin=0;sim.start=null;sim.running=true;state.flowSel=state.flowSel||SYS2FLOW[state.sys]||null;syncToolbar();flowLegend();setTimeout(()=>{if(!sim.start)caption('')},3500)}}}
function tickMisc(now,dt){
  const go=sim.running||!!sim.start;
  if(go&&!sim.start&&sim.temp<90)sim.temp+=dt*(sim.temp<82?3.5:Math.max(0.15,(90-sim.temp)*0.6));
  if(!go&&sim.temp>30)sim.temp-=dt*0.05;
  const d=sim.drive,bt=(d.on&&d.auto&&d.auto.to===0&&(d.auto.rate||0)>=10)?1:0;sim.brake+=(bt-sim.brake)*Math.min(1,dt*8);
  if(sim.absOn&&(!d.on||d.v<=0.5)){sim.absOn=false;setTimeout(()=>{if(!sim.start)caption('')},1500)}
  sim.steer+=(sim.steerT-sim.steer)*Math.min(1,dt*5);
  if(sim.bump){const e=(now-sim.bump.t0)/1000,h=e<0.9?0.4*Math.sin(Math.PI*e/0.9):0;sim.hL=sim.bump.side!=='r'?h:0;sim.hR=sim.bump.side!=='l'?h:0;if(e>=0.9){sim.bump=null;sim.hL=sim.hR=0}}
  if(now-(sim.stT||0)>120){sim.stT=now;const dg=Math.abs(sim.steer)*0.6*57.3,inn=Math.round(dg*1.15),out=Math.round(dg*0.87),txt=Math.round(sim.steer*0.6*57.3)+'°';
    const a=$('#stTxt');if(a)a.textContent=txt;const b=document.getElementById('steerLT');if(b)b.textContent=txt;
    const c=document.getElementById('ackTxt');if(c)c.innerHTML=Math.abs(sim.steer)<0.03?'Wheels straight. Move the slider to turn.':`Steering ${sim.steer>0?'left':'right'}: inner (${sim.steer>0?'left':'right'}) wheel <b>${inn}°</b>, outer wheel <b>${out}°</b>. The inner wheel turns more because it follows a tighter circle.`}
  const FL=three.flows,want=state.flows?(state.flowSel?[].concat(state.flowSel):Object.keys(FL.F)):[];
  const eng=d.on&&sim.ds?sim.ds.eng:800,rate=sim.start?1.4:(go?Math.max(0.6,Math.min(3,eng/1000)):0);
  FL.setOn('coolant','rad',thermoOpen()>0.05);FL.setOn('electric','crank',!!sim.start);FL.setOn('electric','charge',go&&!sim.start);FL.setOn('electric','feed',go);
  const u=Math.max(0,Math.min(1,(sim.temp-25)/65));FL.F.coolant.mat.color.setRGB(0.3+0.7*u,0.64-0.3*u,1-0.78*u);
  const bk=Math.max(sim.brake,cab.footB),acEff=cab.ac&&go;FL.setOn('cabin','fresh',!cab.rc);FL.setOn('cabin','recirc',cab.rc);
  const cc=FL.F.cabin.mat.color;cc.setHex(acEff?0x6fb8ff:0xc4cad2);if(sim.temp>40)cc.lerp(new THREE.Color(0xff9a5c),cab.temp);
  for(const k in FL.F){FL.F[k].im.visible=want.includes(k)&&(k!=='brake'||bk>0.05)&&(k!=='cabin'||(go&&cab.fan>0));FL.update(k,dt,k==='brake'?bk*1.5:k==='cabin'?cab.fan*0.45:rate)}
  updateCabin(now,dt);
  if(now-(sim.ecuT||0)>160){sim.ecuT=now;ecuPanel(now)}}
const FLOWNAMES={air:['Air','#8fd3ff'],fuel:['Fuel','#ffa23a'],exhaust:['Exhaust','#d8a070'],coolant:['Coolant','#4da3ff'],oil:['Oil','#f0b429'],electric:['Current','#fff36b'],brake:['Brake fluid','#ff7aa8'],cabin:['Cabin air','#8fd3ff'],data:['Data messages','#22d3ee']};
function flowLegend(){const el=$('#flowLeg');if(!el)return;if(!state.flows){el.style.display='none';return}
  const ks=state.flowSel?[].concat(state.flowSel):Object.keys(FLOWNAMES);el.innerHTML=ks.map(k=>`<span><i style="background:${FLOWNAMES[k][1]}"></i>${FLOWNAMES[k][0]}</span>`).join('');el.style.display='flex'}
function ecuVals(now){const go=sim.running||!!sim.start,d=sim.drive,thr=d.on?d.thr:0,T=sim.temp;
  const idle=Math.round(750+Math.max(0,70-T)*6);
  const rpm=!go?0:sim.start?(sim.fire?idle:220):(d.on&&sim.ds&&d.v>=0.5?Math.round(sim.ds.eng):Math.round(idle+(d.on?thr*1600:0)));
  const st=STROKES[Math.floor(cyc(0,sim.theta*180/Math.PI)/180)][0];
  const map=!go?101:Math.round(32+66*thr);
  const warm=T>=40&&go&&!sim.start;
  const o2a=!go?'0.00 V':!warm?'Warming up (open loop)':(0.45+0.4*Math.sin(now/1000*2*Math.PI*1.2)).toFixed(2)+' V '+(Math.sin(now/1000*2*Math.PI*1.2)>0?'(rich)':'(lean)');
  const o2b=!go?'0.00 V':!warm?'Warming up':(0.66+0.02*Math.sin(now/700)).toFixed(2)+' V (steady)';
  const inj=!go?'0 ms':((2.4+9*thr)*(1+Math.max(0,80-T)/90)).toFixed(1)+' ms';
  const adv=!go?'—':Math.round(8+Math.min(rpm,4500)/4500*22-thr*8)+'° before top';
  const op=thermoOpen();
  return {rpm:['Crankshaft sensor','Engine speed',rpm.toLocaleString('en-IN')+' rpm'],cam:['Camshaft sensor','Cylinder 1 is on its',go?st.toLowerCase()+' stroke':'— (engine off)'],
    map:['MAP sensor','Manifold pressure',map+' kPa'+(!go?' (outside air)':thr>0.8?' (near outside air)':thr<0.05?' (strong vacuum)':'')],
    temp:['Coolant temp sensor','Coolant',Math.round(T)+' °C'+(T<60?' (cold)':T<82?' (warming)':' (normal)')],
    o2a:['O₂ sensor, before cat','Signal',o2a],o2b:['O₂ sensor, after cat','Signal',o2b],knock:['Knock sensor','Knock','None detected'],
    inj:['ECU output','Injector open time',inj],adv:['ECU output','Spark advance',adv],
    thermo:['Thermostat','Valve',op<=0?'Closed':op>=1?'Fully open':Math.round(op*100)+'% open'],
    route:['Coolant route','Flowing through',op>0.05?'Engine + radiator':'Engine only (warming up)'],
    fan:['Cooling fans','Status',go?'Running when needed':'Off']}}
function ecuPanel(now){const el=document.getElementById('ecuRows');if(!el)return;const v=ecuVals(now);
  el.innerHTML=el.dataset.keys.split(',').map(k=>`<div class="er"><span>${v[k][0]}</span><em>${v[k][1]}</em><b>${v[k][2]}</b></div>`).join('')}

/* ---------------- Stage 3: cabin, dashboard, safety ---------------- */
const cab={temp:0.3,fan:2,ac:true,rc:false,lm:'off',ind:'off',wipe:0,wA:0,wDir:1,footB:0,crash:null};
state.wl=new Set();
function iconSVG(w){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${w.p}" fill="${w.fill?'currentColor':'none'}" stroke="${w.fill?'none':'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>${w.txt?`<text x="12" y="${w.txt.length>1?14.8:15.5}" text-anchor="middle" font-size="${w.txt.length>1?6.2:8}" font-weight="800" fill="currentColor" font-family="Barlow,sans-serif">${w.txt}</text>`:''}</svg>`}
function litNow(now){const s2=new Set(state.wl);if(state.wlFlash&&Math.floor(now/350)%2)s2.delete(state.wlFlash);
  if(['park','low','high'].includes(cab.lm))s2.add('head');if(cab.lm==='high')s2.add('high');if(cab.ind!=='off'&&Math.floor(now/400)%2===0)s2.add('turn');return s2}
function renderDash(){const el=document.getElementById('dash');if(!el)return;const lit=litNow(performance.now());
  el.querySelectorAll('.wl').forEach(b=>{b.classList.toggle('lit',lit.has(b.dataset.wl));b.classList.toggle('sel',state.wlSel===b.dataset.wl)});
  const card=document.getElementById('wlCard');if(!card)return;if(state.quizW){card._k='quiz';return}
  const w=WARN.find(x=>x.id===state.wlSel),k=w?w.id:'';if(card._k===k)return;card._k=k; // rebuild only when the selection changes, so its button stays clickable
  if(!w){card.innerHTML='';return}
  card.innerHTML=`<div class="quiz" style="--lc:${WCOL[w.col]}"><div class="wlh"><span class="wli" style="color:${WCOL[w.col]}">${iconSVG(w)}</span><div><h4 style="margin:0">${w.n}</h4><div style="font-size:13.5px;color:var(--muted)">${WMEAN[w.col]}</div></div></div><p><b>What it means:</b> ${w.what}</p><p><b>What to do:</b> ${w.act}</p>${w.part&&P[w.part]?`<button class="pc" data-part="${w.part}" style="--c:${SYS[P[w.part].sys].c}"><i></i>Show: ${P[w.part].name}</button>`:''}</div>`}
function dashMsg(t){const m=document.getElementById('dashMsg');if(m)m.innerHTML=t}
function dashScenario(v){clearTimeout(state.wlT);state.wlFlash=null;state.quizW=null;const warn=WARN.filter(w=>!['head','high','turn'].includes(w.id));
  if(v==='keyon'){state.wl=new Set(warn.map(w=>w.id));dashMsg('<b>Bulb check:</b> with the ignition on, nearly every warning light comes on for a few seconds to prove it works.');
    state.wlT=setTimeout(()=>{needDraw();state.wl=new Set(['battery','oil','mil','belt','park']);dashMsg('<b>Ignition on, engine off:</b> charging, oil pressure and check-engine stay lit because the engine isn\'t running yet. The seatbelt and parking-brake lights are on too. The airbag light went out: its self-test passed.');renderDash()},2600)}
  else if(v==='run'){state.wl=new Set();dashMsg('<b>Engine running, belt fastened, parking brake off:</b> all clear. Any warning light from now on means a system is reporting a problem.')}
  else if(v==='quiz'){const w=warn[Math.floor(Math.random()*warn.length)];state.wl=new Set([w.id]);state.quizW=w.id;state.wlSel=null;
    const opts=[w.id];while(opts.length<3){const o=warn[Math.floor(Math.random()*warn.length)].id;if(!opts.includes(o))opts.push(o)}opts.sort(()=>Math.random()-0.5);
    dashMsg('<b>Quiz:</b> which warning light is on?');const card=document.getElementById('wlCard');if(card)card.innerHTML=`<div class="quiz">${opts.map(o=>`<button class="opt" data-act="wq" data-v="${o}">${WARN.find(x=>x.id===o).n}</button>`).join('')}</div>`}
  else{const map={alt:['battery','<b>Alternator failure:</b> the charging light comes on while driving.'],hot:['temp','<b>Overheating:</b> the temperature warning lights up.'],mis:['mil','<b>Severe misfire:</b> the check-engine light <b>flashes</b>.'],fuel:['fuel','<b>Low fuel:</b> the amber fuel light comes on.'],abs:['abs','<b>ABS fault:</b> the amber ABS light stays on.']}[v];
    state.wl=new Set([map[0]]);if(v==='mis')state.wlFlash='mil';state.wlSel=map[0];dashMsg(map[1])}
  renderDash()}
function dashAnswer(v){const ok=v===state.quizW,w=WARN.find(x=>x.id===state.quizW);state.quizW=null;state.wlSel=w.id;renderDash();
  dashMsg(ok?'<b>Correct!</b> Press "Quiz me" for another.':`<b>Not quite:</b> that one is <b>${w.n}</b>. Press "Quiz me" to try another.`)}
function syncCabBtns(){document.querySelectorAll('[data-act=lm]').forEach(b=>b.classList.toggle('pri',b.dataset.v===cab.lm));document.querySelectorAll('[data-act=ind]').forEach(b=>b.classList.toggle('pri',b.dataset.v===cab.ind));
  document.querySelectorAll('[data-act=wipe]').forEach(b=>b.classList.toggle('pri',+b.dataset.v===cab.wipe));
  const a=document.getElementById('bAC');if(a){a.textContent='AC: '+(cab.ac?'on':'off');a.classList.toggle('pri',cab.ac)}const r=document.getElementById('bRC');if(r){r.textContent='Air: '+(cab.rc?'recirculate':'fresh');r.classList.toggle('pri',cab.rc)}}
function hvRead(){const el=document.getElementById('hvOut');if(!el)return;const go=sim.running||!!sim.start,acEff=cab.ac&&go,heat=go&&sim.temp>40?Math.min(sim.temp-25,60):34;
  let vt=acEff?8:34;vt=vt+(Math.max(vt,heat)-vt)*cab.temp;const t=document.getElementById('hvTt');if(t)t.textContent=cab.temp<0.2?'Coldest':cab.temp<0.45?'Cool':cab.temp<0.65?'Mild':cab.temp<0.85?'Warm':'Hottest';
  const f=document.getElementById('hvFt');if(f)f.textContent=cab.fan?'Speed '+cab.fan:'Off';
  const rows=[['Air at the vents',cab.fan&&go?'≈ '+Math.round(vt)+' °C':go?'No airflow (fan off)':'Engine off'],['AC compressor',acEff?'Running (evaporator cold)':cab.ac?'Needs the engine running':'Off'],['Air source',cab.rc?'Recirculating cabin air':'Fresh air from outside'],['Blend door',Math.round(cab.temp*100)+'% of the air through the heater core']];
  el.innerHTML=rows.map(r=>`<div class="er"><em>${r[0]}</em><b>${r[1]}</b></div>`).join('')}
const CRASHCAPS=[[0,'Approaching the barrier (slow motion).'],[0.6,'0 ms · Impact. The yellow front crumple zone starts to fold, absorbing energy.'],[1.0,'≈15 ms · Crash sensors and the airbag unit decide this crash is serious enough.'],[1.4,'≈20 ms · Seatbelt pretensioners fire, pulling the slack out of the belts.'],[1.8,'≈30 ms · Airbags fully inflated, before the occupant reaches them.'],[2.6,'≈60 ms · The occupant moves into the bag; the belt\'s load limiter gives a little.'],[4.2,'≈100 ms · The bags vent and deflate. The red safety cage has kept its shape.']];
function startCrash(){resetCrash();cab.crash={t0:performance.now(),ci:-1};three.barrier.visible=true}
function resetCrash(){cab.crash=null;if(!three)return;const T=three;T.crumpleF.scale.z=1;T.carBody.userData.nose.value=1;T.bags.forEach(b=>b.scale.setScalar(0.001));T.dummyG.rotation.x=0;T.barrier.position.z=7;T.barrier.visible=!!state.dummy&&state.car;
  T.srsM.emissiveIntensity=0;T.beltM.emissiveIntensity=0;caption('')}
const sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
function updateCabin(now,dt){const T=three,go=sim.running||!!sim.start;
  T.blower.rotation.y+=dt*(go?cab.fan:0)*5;T.blendDoor.rotation.z=(cab.temp-0.5)*1.3;T.recircDoor.rotation.z=cab.rc?-0.85:0;
  if(!glowing('hvacUnit')){const em=T.evapMesh.userData.mat;em.emissive.setHex(0x2a6bff);em.emissiveIntensity=(cab.ac&&go)?0.6:0}
  const brk=Math.max(sim.brake,cab.footB),lm=cab.lm,blink=Math.floor(now/400)%2===0,L=T.lamps;
  if(!glowing('lights')){L.hm.emissive.setHex(0xfff0c0);L.hm.emissiveIntensity=lm==='off'?0.03:lm==='park'?0.3:lm==='low'?1.1:1.6;
    L.tm.emissive.setHex(0xff2a1a);L.tm.emissiveIntensity=Math.max(lm==='off'?0.08:0.5,brk>0.2?1.8:0);
    const onL=cab.ind==='l'||cab.ind==='haz',onR=cab.ind==='r'||cab.ind==='haz';L.imL.emissive.setHex(0xffa000);L.imR.emissive.setHex(0xffa000);L.imL.emissiveIntensity=onL&&blink?1.5:0;L.imR.emissiveIntensity=onR&&blink?1.5:0}
  L.beams.forEach(b=>{b.visible=state.car&&(lm==='low'||lm==='high');b.rotation.x=lm==='low'?0.1:0;b.material.opacity=lm==='high'?0.13:0.09});
  if(cab.wipe>0){cab.wA+=dt*cab.wDir*(cab.wipe===2?3.2:1.5);if(cab.wA>1.55){cab.wA=1.55;cab.wDir=-1}if(cab.wA<0){cab.wA=0;cab.wDir=1}}else{cab.wA=Math.max(0,cab.wA-dt*2);cab.wDir=1}
  T.wiperArms.forEach(a=>a.rotation.z=cab.wA);
  T.brakePedal.rotation.x=-0.3*brk;T.accPedal.rotation.x=-0.35*footThr();
  T.dummyG.visible=state.car&&!!state.dummy;
  if(!cab.crash)T.barrier.visible=state.car&&!!state.dummy;
  if(cab.crash){const e=(now-cab.crash.t0)/1000,e0=e-0.6;let ci=0;CRASHCAPS.forEach((c,i)=>{if(e>=c[0])ci=i});if(ci!==cab.crash.ci){cab.crash.ci=ci;caption(CRASHCAPS[ci][1])}
    const crush=0.42*sm(0,1.6,e0);T.crumpleF.scale.z=1-crush;const bump=-1.4+4.25*(1-crush)+0.51;T.barrier.position.z=e0<0?bump+(-e0)*6:bump;T.carBody.userData.nose.value=Math.min(1,(T.barrier.position.z-0.42)/3.3);
    T.srsM.emissiveIntensity=(e0>0.35&&e0<1.4&&Math.floor(now/120)%2)?1.4:0;T.beltM.emissiveIntensity=e0>0.75?0.9:0;
    const inf=sm(1.1,1.45,e0)*(1-0.45*sm(3.4,5.0,e0));T.bags.forEach(b=>{const sc=b.userData.sc;b.scale.set(Math.max(0.001,inf*sc[0]),Math.max(0.001,inf*sc[1]),Math.max(0.001,inf*sc[2]))});
    T.dummyG.rotation.x=0.5*sm(1.5,2.8,e0)*(1-0.7*sm(3.6,5.2,e0))-0.05*sm(0.75,1.0,e0);
    if(e0>6.5&&!cab.crash.done){cab.crash.done=true;setTimeout(()=>{if(cab.crash&&cab.crash.done)caption('')},3000)}}
  if(state.car&&now-(cab.cT||0)>120){cab.cT=now;drawCluster(now)}
  if(now-(cab.dT||0)>200){cab.dT=now;renderDash();if(document.getElementById('hvOut'))hvRead()}}
let WP2D=null;
function curRpm(){const go=sim.running||!!sim.start,d=sim.drive;if(!go)return 0;if(sim.start)return sim.fire?900:220;if(d.on&&sim.ds)return sim.ds.eng;return 750+Math.max(0,70-sim.temp)*6}
function drawCluster(now){const T=three,c=T.clusterCv.getContext('2d'),W=512,H=200;if(!WP2D)WP2D=WARN.map(w=>new Path2D(w.p));
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#07090b';c.fillRect(0,0,W,H);
  const dial=(cx,cy,r,f,lab,n,lbl)=>{c.strokeStyle='#2a3038';c.lineWidth=6;c.beginPath();c.arc(cx,cy,r,0.75*Math.PI,2.25*Math.PI);c.stroke();
    c.strokeStyle='#cfd6de';c.lineWidth=2;for(let i=0;i<=n;i++){const a=0.75*Math.PI+i/n*1.5*Math.PI;c.beginPath();c.moveTo(cx+Math.cos(a)*(r-10),cy+Math.sin(a)*(r-10));c.lineTo(cx+Math.cos(a)*(r-2),cy+Math.sin(a)*(r-2));c.stroke();
      c.fillStyle='#8c96a3';c.font='600 12px Barlow,sans-serif';c.textAlign='center';c.fillText(lbl(i),cx+Math.cos(a)*(r-24),cy+Math.sin(a)*(r-24)+4)}
    const a=0.75*Math.PI+Math.min(1,f)*1.5*Math.PI;c.strokeStyle='#ff5a4c';c.lineWidth=3;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*(r-8),cy+Math.sin(a)*(r-8));c.stroke();
    c.fillStyle='#cfd6de';c.font='600 12px Barlow,sans-serif';c.fillText(lab,cx,cy+42)};
  dial(96,100,82,curRpm()/8000,'rpm ×1000',8,i=>i);dial(416,100,82,(sim.drive.on?sim.drive.v:0)/200,'km/h',10,i=>i%2?'':i*20);
  const lit=litNow(now);WARN.forEach((w,i)=>{const x=256-62+(i%4)*32,y=24+Math.floor(i/4)*34,on=lit.has(w.id),col=on?WCOL[w.col]:'#1c2128';
    c.setTransform(26/24,0,0,26/24,x,y);c.lineWidth=1.8;c.lineCap='round';c.lineJoin='round';if(w.fill){c.fillStyle=col;c.fill(WP2D[i])}else{c.strokeStyle=col;c.stroke(WP2D[i])}
    if(w.txt){c.fillStyle=col;c.font=`800 ${w.txt.length>1?6.2:8}px Barlow,sans-serif`;c.textAlign='center';c.fillText(w.txt,12,w.txt.length>1?14.8:15.5)}c.setTransform(1,0,0,1,0,0)});
  c.fillStyle='#e9edf1';c.font='800 18px Barlow,sans-serif';c.textAlign='center';c.fillText(BOX[box].ratios?(sim.drive.on?(BOX[box].mark||'')+(sim.ds&&sim.ds.at||'N'):BOX[box].off||'N'):sim.drive.on?'D':'P',256,188);T.clusterTx.needsUpdate=true}

/* ---------------- Performance: quality tiers and drawing only when needed ----------------
   Tier 0 is full quality. Android phones and machines with few CPU cores start at tier 1. While things move, the
   frame rate is sampled; if it stays under ~40 fps the tier steps down one level. Each step must then prove
   itself: if frames aren't at least 15% faster (as on a browser capped at 30 fps), the step is undone and
   sampling stops for the visit.
   Render size is also capped at about 3.5 million pixels, so a big full-screen window doesn't overload the GPU. */
const QUALITY=[{pr:2,shadow:2048},{pr:1.5,shadow:1024},{pr:1.25,shadow:1024},{pr:1,shadow:1024},{pr:0.85,shadow:0}];
const perf={prev:0,done:false,tier:(!/iPhone|iPad|Macintosh/.test(navigator.userAgent)&&(matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4))?1:0,n:0,sum:0,hold:0,lastDraw:0,lastShadow:0,kick:0,camP:null,camT:null};
function setPixelRatio(w,h){const q=QUALITY[perf.tier],pr=Math.min(devicePixelRatio||1,q.pr,Math.sqrt(3.5e6/Math.max(1,w*h)));if(three.renderer.getPixelRatio()!==pr)three.renderer.setPixelRatio(pr)}
function applyQuality(){const T=three,q=QUALITY[perf.tier],sun=T.sun;
  if(!q.shadow){if(sun.castShadow){sun.castShadow=false;T.renderer.shadowMap.enabled=false}}
  else{if(!sun.castShadow){sun.castShadow=true;T.renderer.shadowMap.enabled=true}}
  if(q.shadow&&sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  shadowDirty=true;resize()}
function perfSample(now,dt){if(perf.done||document.visibilityState!=='visible'||dt>0.2||now<perf.hold)return;
  perf.sum+=dt;if(++perf.n<90)return;const avg=perf.sum/perf.n;perf.n=0;perf.sum=0;
  if(perf.prev&&avg>perf.prev*0.85){perf.tier--;perf.done=true;applyQuality();return} // the last step didn't help: undo it
  perf.prev=0;
  if(avg>1/40&&perf.tier<QUALITY.length-1){perf.prev=avg;perf.tier++;perf.hold=now+3000;applyQuality()}}
/* Ask for a redraw for the next second (any click, key, drag or resize calls this). */
function needDraw(ms=1000){perf.kick=Math.max(perf.kick,performance.now()+ms)}
['pointerdown','pointermove','wheel','keydown','input','click'].forEach(ev=>window.addEventListener(ev,()=>needDraw(),{passive:true,capture:true}));
/* Is anything animating? If not, and the camera is still, the frame is skipped (with a 2 fps safety redraw). */
function sceneBusy(){return !!(tween||orb.spin||orb.id!==null||modelBusy())}
function modelBusy(){const d=sim.drive;return !!(sim.running||sim.start||sim.step||d.on||sim.bump||state.flows||state.wlFlash||
  Math.abs(sim.steer-sim.steerT)>1e-3||sim.brake>0.01||cab.wipe>0||cab.wA>0||cab.ind!=='off'||mt.moving||(cab.crash&&!cab.crash.done))}
function camMoved(){const T=three,p=T.camera.position,t=T.controls.target;
  if(perf.camP&&perf.camP.distanceToSquared(p)<1e-10&&perf.camT.distanceToSquared(t)<1e-10)return false;
  perf.camP=p.clone();perf.camT=t.clone();return true}

/* ---------------- Boot ---------------- */
renderSysChips();boxUI();updateProgress();
three=build3D();if(three)three.box=three.useBox(box);
if(three){
  upV=new THREE.Vector3(0,1,0);tmpV=new THREE.Vector3();colA=new THREE.Color();colB=new THREE.Color();
  $('#load').style.display='none';
  three.renderer.shadowMap.autoUpdate=false;perf.hold=performance.now()+4000;applyQuality();
  const ro=new ResizeObserver(resize);ro.observe($('#view'));resize();
  const hover=initInteraction();
  setSpeed(22);updateEngine();
  let prev=performance.now();
  const ease=k=>k<0.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  const tick=now=>{requestAnimationFrame(tick);const dt=Math.min(0.05,(now-prev)/1000);prev=now;
    if(tween){const k=Math.min(1,(now-tween.t0)/tween.dur),e=ease(k);three.camera.position.lerpVectors(tween.fp,tween.tp,e);three.controls.target.lerpVectors(tween.ft,tween.tt,e);if(k>=1)tween=null}
    const d=sim.drive;
    if(sim.start)tickStart(now,dt);
    else if(d.on){if(sim.running){if(d.auto){const to=d.auto.to,rate=d.auto.rate||(2.5+d.thr*7),dir=Math.sign(to-d.v);d.v+=dir*rate*(dir>0?pullK(d):1)*dt;if(dir===0||(to-d.v)*dir<=0){d.v=to;d.auto=null}}
        if(BOX[box].ratios)gearTick(dt,d);
        const s=driveState(d.v,d.thr),k=SLOW*2*Math.PI*dt/60;sim.ds=s;sim.ratio=s.i;sim.theta+=s.eng*k;sim.tAng+=s.tur*k;sim.wAng+=s.wr*k;if(BOX[box].packs)planetTick(s,k)}
      if(now-(sim.rdT||0)>120){sim.rdT=now;readouts()}}
    else if(sim.step){const k=Math.min(1,(now-sim.step.t0)/sim.step.dur);sim.theta=sim.step.from+(sim.step.to-sim.step.from)*ease(k);if(k>=1)sim.step=null}
    else if(sim.running)sim.theta+=sim.speed*2*Math.PI*dt;
    if(sim.running)for(const g of three.fanBlades)g.rotation.z+=dt*(5+sim.speed*3);
    gearPose(dt);tickMisc(now,dt);slideView(dt);updateEngine();hover();orbTick(dt);three.controls.update();clampView();
    const moving=sceneBusy()|camMoved();
    if(moving||now<perf.kick||now-perf.lastDraw>500){
      // The shadow map is a second pass over the model: skip it when only the camera moves, and refresh it at ~20 fps while parts turn.
      if(shadowDirty||now-perf.lastShadow>(modelBusy()?50:450)){three.renderer.shadowMap.needsUpdate=true;perf.lastShadow=now;shadowDirty=false}
      three.renderer.render(three.scene,three.camera);placeLabels();if(state.xray)updateHUD();
      if(moving&&now-perf.lastDraw<200)perfSample(now,(now-perf.lastDraw)/1000);perf.lastDraw=now}};
  requestAnimationFrame(tick);
}
/* ---------------- Stage 4 helpers ---------------- */
function trScene(parts){if(!three)return;if(!parts){state.focus=null;applyVisual();return}
  if(parts.some(id=>P[id]&&P[id].carOnly)&&!state.car)setCar(true);if(parts.some(id=>P[id]&&P[id].internal))state.xray=true;
  state.sys=null;state.focus=new Set(parts);applyVisual();frameSet(parts.filter(id=>visiblePart(P[id])))}
function renderTrouble(){const el=document.getElementById('trBox');if(!el)return;const s2=state.tr;if(!s2){el.innerHTML='<p style="color:var(--muted)">Choose a problem above to start.</p>';return}
  const T=TREES[s2.k],nd=T.n[s2.path[s2.path.length-1]];
  let h=`<div class="quiz"><h4>${T.t}</h4>${T.note?`<p class="note"><b>${T.note}</b></p>`:''}${s2.ans.map(a=>`<p class="trA">✓ ${a}</p>`).join('')}`;
  if(nd.q)h+=`<div class="qq">${nd.q}</div>`+nd.o.map(([t2],i)=>`<button class="opt" data-act="tq" data-v="${i}">${t2}</button>`).join('');
  else{const u=URG[nd.u];h+=`<p class="urg" style="--u:${u[1]}">${u[0]}</p><p><b>Likely cause:</b> ${nd.c}</p><p><b>What to do:</b> ${nd.d}</p>`+(nd.p?`<h4>Parts involved (highlighted in 3D)</h4>`+partChips(nd.p):'')+(nd.l?`<button class="btn" data-lesson="${nd.l}">Open: ${L[nd.l].t}</button>`:'')}
  h+=`<div class="ctl">${s2.path.length>1?'<button class="btn" data-act="trBack">← Back</button>':''}<button class="btn" data-act="tr" data-v="${s2.k}">Start over</button></div></div>`;el.innerHTML=h}
function usedScore(){const el=document.getElementById('usedScore');if(!el)return;let n=0,c=0;USED.forEach(([,items],si)=>items.forEach((x,ii)=>{n++;if(prog.used[si+'_'+ii+(x[3]||'')])c++}));el.textContent=c+' of '+n+' checked'}
/* gestures */
function pointUnder(cx,cy){const T=three,r=T.renderer.domElement.getBoundingClientRect();T.mouse.set(((cx-r.left)/r.width)*2-1,-((cy-r.top)/r.height)*2+1);T.ray.setFromCamera(T.mouse,T.camera);
  const h=T.ray.intersectObjects(T.pick,false);if(h.length)return h[0].point.clone();
  const n=T.camera.getWorldDirection(new THREE.Vector3()),pl=new THREE.Plane().setFromNormalAndCoplanarPoint(n,T.controls.target),p=new THREE.Vector3();return T.ray.ray.intersectPlane(pl,p)?p:T.controls.target.clone()}
function zoomAbout(Pt,f,anim){const T=three,c=T.controls,dist=T.camera.position.distanceTo(c.target),nd=Math.max(c.minDistance,Math.min(c.maxDistance,dist*f)),k=nd/dist;
  const cp=T.camera.position.clone().sub(Pt).multiplyScalar(k).add(Pt),tp=c.target.clone().sub(Pt).multiplyScalar(k).add(Pt);
  // At the closest orbit distance, zooming in keeps travelling towards the point instead of stopping dead (up to 0.6 short of it).
  if(f<1&&dist*f<c.minDistance){const d=Pt.clone().sub(cp),len=d.length(),step=Math.min(dist*(1-f),len-0.6);if(step>0){d.multiplyScalar(step/len);cp.add(d);tp.add(d)}}
  if(anim)flyTo(tp,cp,420,true);else{tween=null;T.camera.position.copy(cp);c.target.copy(tp)}}
function zoomAtScreen(cx,cy,f,anim){if(three)zoomAbout(pointUnder(cx,cy),f,anim)}
function focusClose(id){const o=three.partObj[id];if(!o)return;if(state.sel!==id)openPart(id);frame(o.c,Math.max(1.4,o.r*1.5))}
const BOUND=[-9,9,-1.2,7,-19,8];
function clampView(){const T=three,tg=T.controls.target,d=new THREE.Vector3(Math.max(BOUND[0],Math.min(BOUND[1],tg.x))-tg.x,Math.max(BOUND[2],Math.min(BOUND[3],tg.y))-tg.y,Math.max(BOUND[4],Math.min(BOUND[5],tg.z))-tg.z);
  if(d.lengthSq()>0){tg.add(d);T.camera.position.add(d)}if(T.camera.position.y<-1.05)T.camera.position.y=-1.05}
function showHelp(){$('#help').style.display='block'}
function hideHelp(){$('#help').style.display='none';try{localStorage.setItem('cityCourse.help','1')}catch(e){}}
$('#helpOk').addEventListener('click',hideHelp);$('#bHelp').addEventListener('click',()=>{const h=$('#help');h.style.display=h.style.display==='block'?'none':'block'});
$('#zIn').addEventListener('click',()=>{if(three)zoomAbout(three.controls.target.clone(),0.7,true)});
$('#zOut').addEventListener('click',()=>{if(three)zoomAbout(three.controls.target.clone(),1.43,true)});
$('#zFit').addEventListener('click',()=>{if(!three)return;if(state.sel)focusPart(state.sel);else resetView()});
let overView=false;
window.addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||!three)return;const tg=e.target;if(tg&&(/INPUT|TEXTAREA|SELECT/.test(tg.tagName)||tg.isContentEditable))return;
  const ar={arrowleft:[1,0],arrowright:[-1,0],arrowup:[0,1],arrowdown:[0,-1]}[e.key.toLowerCase()];
  if(ar&&(overView||layout.full)){tween=null;stopSpin();rotateAbout(three.controls.target.clone(),ar[0]*0.09,ar[1]*0.09);e.preventDefault();return}
  const k=e.key.toLowerCase(),map={r:'#bReset',x:'#bX',l:'#bLab',c:'#bCar',f:'#zFit',v:'#bFull'};
  if(map[k])$(map[k]).click();else if(k==='+'||k==='=')$('#zIn').click();else if(k==='-'||k==='_')$('#zOut').click();
  else if(k==='escape'){hideHelp();if(state.sel){state.sel=null;applyVisual()}else if(layout.full){layout.full=false;applyLayout()}}else if(k==='?')showHelp();else return;e.preventDefault()});
setTimeout(()=>{try{if(!localStorage.getItem('cityCourse.help'))showHelp()}catch(e){}},700);

applyLayout();openLesson(L[prog.last]?prog.last:'l1');
new ResizeObserver(()=>setSheet()).observe($('.app'));
