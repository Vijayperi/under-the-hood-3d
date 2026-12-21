'use strict';
/* 3D car model (three.js r147). Units: 1 unit ≈ 226 mm at wheel scale; engine bay parts are enlarged for clarity. Car front = +z, car's left = +x. */
const BRAKE_PATHS={mc:[[-2.05,1.0,-1.3],[-1.0,1.35,-1.95],[1.5,1.25,-2.0],[2.3,0.72,-1.85]],
  fl:[[2.55,0.45,-1.65],[2.85,0.45,-1.35],[3.0,0.4,-1.15]],
  fr:[[2.35,0.4,-1.95],[0.5,-0.35,-2.05],[-2.6,0.1,-1.6],[-3.0,0.4,-1.15]],
  rl:[[2.5,0.4,-1.95],[1.2,-0.58,-2.4],[1.2,-0.62,-11.2],[2.4,-0.3,-12.0],[2.95,0.0,-12.1]],
  rr:[[2.4,0.42,-1.97],[1.05,-0.6,-2.45],[1.05,-0.62,-8.6],[-1.6,-0.62,-8.7],[-2.4,-0.62,-11.3],[-2.6,-0.3,-12.0],[-2.95,0.0,-12.1]]};
const FUEL_LINE=[[0.9,-0.2,-9.55],[0.62,-0.05,-9.05],[0.6,-0.62,-8.0],[0.5,-0.64,-3.2],[0.55,0.45,-2.08]];
const CAN_PATH=[[1.75,1.07,-1.92],[2.45,0.72,-1.8],[2.0,1.55,-2.15],[0.2,1.75,-2.3],[-0.6,1.6,-3.6],[-1.7,2.6,-3.6],[-1.7,2.72,-3.72],[-0.6,1.3,-3.8],[0,-0.1,-5.8]];
const CABIN_PATHS={fresh:[[0.9,2.55,-2.3],[1.35,2.45,-2.75]],recirc:[[2.2,1.4,-3.7],[1.8,2.1,-3.3],[1.45,2.35,-2.8]],
  main:[[1.35,2.3,-2.75],[1.35,1.9,-2.75],[0.9,2.0,-2.75],[0.6,2.05,-2.75],[0.25,2.05,-2.75],[-0.15,1.98,-2.75],[-0.6,2.2,-3.0]],
  vc1:[[-0.6,2.2,-3.0],[-0.5,2.55,-3.8],[-0.4,2.62,-4.6]],vc2:[[-0.6,2.2,-3.0],[0.4,2.55,-3.8],[0.4,2.62,-4.6]],
  vd:[[-0.6,2.2,-3.0],[-2.0,2.5,-3.5],[-3.1,2.6,-4.4]],vp:[[-0.6,2.2,-3.0],[2.0,2.5,-3.5],[3.1,2.6,-4.4]],ft:[[-0.6,2.0,-3.0],[-1.2,1.3,-3.7],[-1.2,0.8,-4.5]]};
const EXH_PATH=[[-0.2,-0.58,-2.7],[-0.2,-0.62,-4.5],[-0.2,-0.62,-5.7],[-0.2,-0.62,-7.3],[-0.6,-0.62,-8.2],[-1.9,-0.62,-8.9],[-1.95,-0.62,-11.2],[-1.6,-0.62,-12.6],[-1.3,-0.62,-13.3],[-1.2,-0.6,-14.2],[-1.8,-0.62,-15.0],[-2.0,-0.66,-15.8],[-2.0,-0.66,-16.8]];
/* ======================================================
   3D SCENE
   ====================================================== */
function build3D(){
  if(!window.THREE||!THREE.OrbitControls){$('#load').textContent='The 3D model couldn\'t load (the 3D library was blocked or offline). The lessons and part guides still work from the course menu.';return null}
  if(THREE.ColorManagement)THREE.ColorManagement.legacyMode=false;
  const view=$('#view');
  // Anti-aliasing is skipped on touch devices: their high pixel density hides jagged edges, and it costs a lot of GPU time.
  const renderer=new THREE.WebGLRenderer({antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5)); // app.js adjusts this to the quality tier
  renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.9;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  view.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x0f1216);
  scene.fog=new THREE.Fog(0x0f1216,14,30);
  if(THREE.RoomEnvironment){const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),0.04).texture}
  const camera=new THREE.PerspectiveCamera(38,1,0.1,80);
  const HOME={p:new THREE.Vector3(4.4,5.0,6.8),t:new THREE.Vector3(0,0.55,0)};
  camera.position.copy(HOME.p);
  const controls=new THREE.OrbitControls(camera,renderer.domElement);
  controls.target.copy(HOME.t);controls.enableDamping=true;controls.dampingFactor=0.09;controls.rotateSpeed=0.85;controls.panSpeed=0.9;controls.screenSpacePanning=true;
  controls.minDistance=1.6;controls.maxDistance=16;controls.maxPolarAngle=Math.PI*0.53;
  scene.add(new THREE.HemisphereLight(0xe4ecff,0x1c1712,scene.environment?0.35:0.8));
  const sun=new THREE.DirectionalLight(0xffffff,scene.environment?1.2:1.9);sun.position.set(4,9,5);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:25});sun.shadow.bias=-0.0006;scene.add(sun);
  const fill=new THREE.DirectionalLight(0x9cc0ff,0.45);fill.position.set(-6,3,-4);scene.add(fill);

  /* helpers */
  const std=(c,r=0.6,m=0.1,x={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},x));
  const glass=(c,o)=>std(c,0.25,0,{transparent:true,opacity:o});
  const xs=o=>{o.traverse(m=>{if(m.isMesh)m.userData.xshell=true});return o};
  const inn=o=>{o.traverse(m=>{if(m.isMesh)m.userData.internal=true});return o};
  function gearG(r,w,n,m,skip=0){const g=new THREE.Group();g.add(cyl(r,r,w,m,'x',0,0,0,40));for(let k=0;k<n-skip;k++){const an=k/n*Math.PI*2,t=box(w,0.035,0.028,m,0,Math.cos(an)*(r+0.012),Math.sin(an)*(r+0.012));t.rotation.x=an;g.add(t)}return g}
  function mesh(g,m,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o}
  const box=(w,h,d,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function rr(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;r=Math.min(r,w/2,h/2);s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
  function rbox(w,h,d,r,m,x,y,z){const b=Math.min(r*0.5,d*0.2,0.03);const g=new THREE.ExtrudeGeometry(rr(w-2*b,h-2*b,Math.max(0.002,r-b)),{depth:Math.max(0.002,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:6});g.center();return mesh(g,m,x,y,z)}
  function rtop(w,h,d,r,m,x,y,z){const o=rbox(w,d,h,r,m,x,y,z);o.rotation.x=Math.PI/2;return o}
  function cyl(rt,rb,h,m,ax,x,y,z,seg=28){const g=new THREE.CylinderGeometry(rt,rb,h,seg);if(ax==='x')g.rotateZ(Math.PI/2);else if(ax==='z')g.rotateX(Math.PI/2);return mesh(g,m,x,y,z)}
  function tube(pts,r,m,seg=48){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,'catmullrom',0.3);return mesh(new THREE.TubeGeometry(c,seg,r,10,false),m)}
  function hull(Pt){Pt=Pt.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of Pt){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(let i=Pt.length-1;i>=0;i--){const p=Pt[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}up.pop();lo.pop();return lo.concat(up)}
  function loop(circles,x,r,m){const pts=[];circles.forEach(([z,y,rad])=>{for(let k=0;k<36;k++){const a=k/36*Math.PI*2;pts.push([z+Math.cos(a)*(rad+r),y+Math.sin(a)*(rad+r)])}});const h=hull(pts);const c=new THREE.CatmullRomCurve3(h.map(([z,y])=>new THREE.Vector3(x,y,z)),true,'centripetal');return mesh(new THREE.TubeGeometry(c,260,r,8,true),m)}

  const partObj={};const pick=[];
  function addPart(id,list){const g=new THREE.Group();list.forEach(o=>g.add(o));scene.add(g);const o={g,meshes:[]};
    g.traverse(m=>{if(m.isMesh){m.userData.part=id;m.userData.base={op:m.material.opacity,tr:m.material.transparent,em:m.material.emissive?m.material.emissive.clone():null,ei:m.material.emissiveIntensity};o.meshes.push(m)}});
    partObj[id]=o;return g}
  const decor=new THREE.Group();scene.add(decor);
  const fx=new THREE.Group();scene.add(fx);fx.visible=false;

  /* ground + bay frame */
  const gnd=mesh(new THREE.PlaneGeometry(90,90),std(0x15181d,0.95,0));gnd.rotation.x=-Math.PI/2;gnd.position.y=-1.3;gnd.castShadow=false;decor.add(gnd);
  const grid=new THREE.GridHelper(90,180,0x252b33,0x1b2027);grid.position.y=-1.295;decor.add(grid);
  const body=std(0x2a2f37,0.5,0.3);
  decor.add(box(6.4,1.9,0.06,body,0,0.6,-2.15));
  decor.add(rbox(0.26,0.08,4.4,0.03,body,3.1,1.46,0.05));decor.add(rbox(0.26,0.08,4.4,0.03,body,-3.1,1.46,0.05));
  decor.add(rbox(6.4,0.12,0.16,0.04,body,0,1.66,2.3));
  decor.traverse(m=>{if(m.isMesh)m.userData.decor=true});

  /* engine geometry constants */
  const CX=[-1.45,-0.85,-0.25,0.35],YC=0.15,R=0.18,LR=0.5,HB=0.98;
  const OFF=[0,Math.PI,Math.PI,0];

  /* ---- engine block ---- */
  {const m=std(0x7d838b,0.55,0.4);const a=[rbox(2.6,1.03,1.1,0.06,m,-0.55,0.465,0)];
   for(let i=0;i<5;i++){a.push(box(0.04,0.62,0.03,m,-1.65+i*0.55,0.42,0.565));a.push(box(0.04,0.62,0.03,m,-1.65+i*0.55,0.42,-0.565))}
   addPart('engineBlock',a)}
  /* ---- oil pan ---- */
  {const m=std(0x7a8189,0.45,0.6);addPart('oilPan',[rbox(2.4,0.28,0.95,0.06,m,-0.55,-0.19,-0.02),cyl(0.035,0.035,0.05,std(0xc9ced4,0.3,0.8),'y',-0.2,-0.35,0.1)])}
  /* ---- head ---- */
  {const m=std(0x9ea4ac,0.45,0.55);const a=[rbox(2.5,0.35,1.0,0.05,m,-0.55,1.155,0)];
   CX.forEach(x=>{a.push(cyl(0.05,0.05,0.04,m,'z',x,1.1,-0.52))});addPart('cylinderHead',a)}
  /* ---- valve cover ---- */
  {const m=std(0x2b2f35,0.45,0.35);const a=[rtop(2.42,0.18,0.86,0.13,m,-0.55,1.42,0),box(2.46,0.03,0.9,m,-0.55,1.335,0)];
   [-0.3,0.3].forEach(z=>a.push(box(2.0,0.03,0.05,m,-0.5,1.52,z)));addPart('valveCover',a)}
  /* ---- oil cap ---- */
  {const y=std(0xf2c01c,0.45,0.05);addPart('oilCap',[cyl(0.075,0.075,0.06,y,'y',-1.55,1.54,-0.25),box(0.1,0.025,0.02,y,-1.55,1.58,-0.25)])}
  /* ---- dipstick ---- */
  {const y=std(0xf2c01c,0.45,0.05);const t=new THREE.Mesh(new THREE.TorusGeometry(0.055,0.014,10,24),y);t.position.set(0.62,1.2,0.6);t.castShadow=true;
   addPart('dipstick',[t,tube([[0.62,1.14,0.6],[0.61,0.9,0.6],[0.58,0.4,0.57]],0.012,std(0x3a3d42,0.5,0.4),16)])}
  /* ---- ignition coils (+ internal plugs & sparks) ---- */
  const sparks=[];
  {const d=std(0x1b1c1f,0.55,0.1),cn=std(0x5f646b,0.5,0.2),cer=std(0xeeeeee,0.3,0),met=std(0xb8bdc4,0.3,0.8);const a=[];
   CX.forEach(x=>{a.push(rbox(0.13,0.13,0.32,0.03,d,x,1.58,0));a.push(box(0.07,0.05,0.07,cn,x,1.6,0.19));
     const pl=cyl(0.03,0.03,0.2,cer,'y',x,1.12,0);pl.userData.internal=true;a.push(pl);
     const tip=cyl(0.02,0.012,0.06,met,'y',x,1.0,0);tip.userData.internal=true;a.push(tip);
     const sp=new THREE.Mesh(new THREE.SphereGeometry(0.05,14,10),new THREE.MeshBasicMaterial({color:0xfff29a,transparent:true,opacity:0.95}));
     sp.position.set(x,0.955,0);sp.userData.internal=true;sp.userData.nopick=true;sparks.push(sp);a.push(sp)});
   a.push(tube([[-1.6,1.62,0.27],[-0.5,1.64,0.28],[0.5,1.62,0.27]],0.022,d,20));
   addPart('ignitionCoils',a)}
  /* ---- timing chain & cover ---- */
  {const m=std(0x969ca4,0.45,0.55),ch=std(0x6c7178,0.4,0.8);const a=[box(0.09,1.35,0.98,m,-1.905,0.625,-0.01)];
   const lp=loop([[0,YC,0.09],[0,1.2,0.16]],-1.9,0.016,ch);lp.userData.internal=true;a.push(lp);
   const s1=cyl(0.09,0.09,0.04,ch,'x',-1.9,YC,0);s1.userData.internal=true;a.push(s1);
   addPart('timingChain',a)}
  /* ---- drive belt & pulleys ---- */
  const pulleys=[];
  {const pm=std(0x8c939b,0.35,0.75),blt=std(0x161718,0.8,0),mk=std(0xd8261d,0.5,0.1);const a=[];
   const P5=[[0,YC,0.2],[0.12,0.8,0.11],[0.62,1.0,0.1],[0.7,0.22,0.14],[-0.3,0.55,0.07]];
   P5.forEach(([z,y,r])=>{const p=cyl(r,r,0.07,pm,'x',-2.02,y,z);const k=box(0.02,r*0.5,0.03,mk,-0.045,r*0.55,0);p.add(k);pulleys.push({m:p,r});a.push(p)});
   a.push(loop(P5,-2.02,0.016,blt));addPart('accessoryBelt',a)}
  /* ---- alternator ---- */
  const altRot=new THREE.Group();
  {const m=std(0xc3c7cc,0.35,0.7),rib=std(0x6e747b,0.5,0.6),cu=std(0xc87533,0.4,0.6),ro=std(0x5b6168,0.4,0.7);const a=[xs(cyl(0.19,0.19,0.3,m,'x',-1.82,1.0,0.62))];
   [-1.92,-1.82,-1.72].forEach(x=>a.push(xs(cyl(0.2,0.2,0.02,rib,'x',x,1.0,0.62))));
   const st=new THREE.Mesh(new THREE.TorusGeometry(0.15,0.03,8,24),cu);st.rotation.y=Math.PI/2;st.position.set(-1.82,1.0,0.62);a.push(inn(st));
   altRot.position.set(-1.82,1.0,0.62);for(let k=0;k<6;k++){const an=k/6*Math.PI*2,c=box(0.22,0.05,0.05,ro,0,Math.cos(an)*0.085,Math.sin(an)*0.085);c.rotation.x=an;altRot.add(c)}
   altRot.add(cyl(0.045,0.045,0.26,cu,'x',0,0,0));a.push(inn(altRot));addPart('alternator',a)}
  /* ---- AC compressor + condenser ---- */
  const acRot=new THREE.Group(),acPist=[];
  {const m=std(0x9aa0a8,0.4,0.65);const a=[xs(cyl(0.14,0.14,0.42,m,'x',-1.75,0.22,0.7)),cyl(0.12,0.12,0.03,std(0x2a2d31,0.6,0.3),'x',-1.97,0.22,0.7)];
   const sw=cyl(0.11,0.11,0.02,std(0x8a9099,0.35,0.7),'x',0,0,0);sw.rotation.z=0.45;acRot.position.set(-1.8,0.22,0.7);acRot.add(sw);acRot.add(cyl(0.02,0.02,0.36,std(0x8a9099,0.35,0.7),'x',0.05,0,0));a.push(inn(acRot));
   const pmat=std(0xd9dde2,0.3,0.7);for(let k=0;k<3;k++){const an=k/3*Math.PI*2,p=cyl(0.028,0.028,0.09,pmat,'x',-1.66,0.22+Math.cos(an)*0.075,0.7+Math.sin(an)*0.075);p.userData.an=an;acPist.push(p);a.push(inn(p))}
   a.push(box(4.3,1.12,0.05,std(0x434952,0.6,0.5),0,0.9,2.13));
   a.push(tube([[-1.6,0.33,0.82],[-1.9,0.55,1.4],[-2.05,0.85,2.06]],0.025,std(0xb5bac0,0.3,0.8),24));
   addPart('acCompressor',a)}
  /* ---- exhaust manifold + heat shield ---- */
  {const sh=std(0xd6d9dd,0.28,0.9),pm=std(0x6b5a4e,0.6,0.6);const a=[rbox(1.9,0.55,0.22,0.08,sh,-0.5,0.9,0.64)];
   for(let i=0;i<4;i++)a.push(box(1.8,0.018,0.02,sh,-0.5,0.7+i*0.13,0.755));
   CX.forEach(x=>a.push(tube([[x,1.0,0.52],[x,0.95,0.68],[(x-0.5)/2,0.6,0.78],[-0.5,0.38,0.82]],0.05,pm,20)));
   addPart('exhaustManifold',a)}
  /* ---- catalytic converter + pipe ---- */
  let catCore=null;
  {const cm=std(0xa9a49c,0.35,0.8),pp=std(0x5f6268,0.5,0.7);const c=xs(cyl(0.17,0.17,0.55,cm,'y',-0.5,0.08,0.86));c.rotation.x=0.15;
   const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.fillStyle='#e8dcc4';g.fillRect(0,0,64,64);g.strokeStyle='#8a7a5e';g.lineWidth=2;for(let i=0;i<=64;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,64);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(64,i);g.stroke()}
   const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(10,5);tx.encoding=THREE.sRGBEncoding;
   catCore=inn(cyl(0.15,0.15,0.48,std(0xffffff,0.8,0.05,{map:tx,emissive:0xff5a00,emissiveIntensity:0}),'y',-0.5,0.08,0.86));catCore.rotation.x=0.15;
   addPart('catConverter',[c,catCore,tube([[-0.5,-0.2,0.82],[-0.45,-0.5,0.5],[-0.3,-0.55,-0.4],[-0.2,-0.58,-2.7]],0.06,pp,40)])}
  /* ---- intake manifold ---- */
  {const m=std(0x2b2e33,0.55,0.1);const a=[rbox(2.1,0.34,0.3,0.08,m,-0.55,0.75,-0.97)];
   CX.forEach(x=>a.push(tube([[x,0.85,-1.0],[x,1.17,-0.97],[x,1.24,-0.72],[x,1.1,-0.5]],0.07,m,24)));addPart('intakeManifold',a)}
  /* ---- fuel rail & injectors ---- */
  const sprays=[];
  {const m=std(0xc9ced4,0.3,0.85),inj=std(0x2f3237,0.5,0.2);const a=[cyl(0.035,0.035,2.1,m,'x',-0.55,1.02,-0.62)];
   CX.forEach(x=>{const j=cyl(0.03,0.02,0.13,inj,'y',x,0.95,-0.57);j.rotation.x=-0.35;a.push(j);
     const cg=new THREE.ConeGeometry(0.045,0.16,16,1,true);cg.translate(0,-0.08,0);
     const sp=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:0xffa23a,transparent:true,opacity:0.6,side:THREE.DoubleSide,depthWrite:false}));sp.position.set(x,0.888,-0.548);sp.rotation.x=-0.35;sp.userData.internal=true;sp.userData.nopick=true;sprays.push(sp);a.push(sp)});
   a.push(tube([[0.5,1.02,-0.62],[0.62,0.85,-1.3],[0.55,0.45,-2.08]],0.015,m,24));addPart('fuelRail',a)}
  /* ---- throttle body ---- */
  let tDisc=null;
  {const m=std(0xb4bac1,0.35,0.75);tDisc=inn(cyl(0.1,0.1,0.012,std(0xffd23f,0.3,0.6),'x',0.62,0.76,-0.97));
   addPart('throttleBody',[xs(cyl(0.115,0.115,0.18,m,'x',0.62,0.76,-0.97)),rbox(0.09,0.1,0.12,0.02,std(0x24272b,0.6,0.1),0.62,0.9,-0.97),tDisc,inn(cyl(0.008,0.008,0.24,std(0x9aa1a9,0.3,0.8),'z',0.62,0.76,-0.97))])}
  /* ---- air box + duct ---- */
  {const m=std(0x25282c,0.6,0.05),r=std(0x151617,0.85,0);const a=[rtop(1.3,0.45,1.1,0.1,m,1.65,1.175,-0.95),box(1.34,0.03,1.14,std(0x3a3e44,0.5,0.1),1.65,1.2,-0.95)];
   a.push(tube([[0.71,0.76,-0.97],[0.88,0.84,-0.98],[1.0,1.02,-0.95],[1.08,1.12,-0.9]],0.1,r,24));
   a.push(tube([[1.25,1.15,-0.42],[1.22,1.18,0.4],[1.17,1.42,1.3],[1.15,1.62,1.85]],0.07,m,30));
   addPart('airBox',a)}
  /* ---- battery ---- */
  {const m=std(0x1f2226,0.55,0.05);const a=[xs(box(0.8,0.55,0.7,m,1.95,1.025,0.95)),xs(box(0.82,0.04,0.72,std(0x3b4047,0.5,0.1),1.95,1.3,0.95)),box(0.9,0.06,0.8,std(0x111214,0.7,0.1),1.95,0.72,0.95)];
   const cell=std(0x7fb2d9,0.3,0,{transparent:true,opacity:0.35}),pl=std(0x8c8f94,0.5,0.6),pb=std(0x4a4d52,0.5,0.6),bar=std(0xb9bec4,0.4,0.7);
   for(let k=0;k<6;k++){const cx=1.63+k*0.128;a.push(inn(box(0.115,0.44,0.6,cell,cx,1.0,0.95)));for(let p=0;p<5;p++)a.push(inn(box(0.008,0.38,0.54,p%2?pb:pl,cx-0.04+p*0.02,0.99,0.95)));if(k<5)a.push(inn(box(0.1,0.03,0.05,bar,cx+0.064,1.24,0.95)))}
   a.push(cyl(0.045,0.05,0.06,std(0xd8261d,0.4,0.1),'y',1.7,1.35,1.15),cyl(0.045,0.05,0.06,std(0x111111,0.4,0.1),'y',2.2,1.35,1.15));
   a.push(tube([[1.7,1.38,1.15],[1.5,1.3,1.0],[1.0,0.9,0.2],[0.62,0.62,-0.5],[0.52,0.56,-0.59]],0.025,std(0xb3201a,0.6,0),30));
   addPart('battery',a)}
  /* ---- fuse box ---- */
  {const m=std(0x18191b,0.55,0.05);addPart('fuseBox',[rtop(0.38,0.32,0.8,0.05,m,2.64,1.01,0.1),box(0.4,0.02,0.82,std(0x2e3135,0.5,0.1),2.64,1.12,0.1)])}
  /* ---- ECU ---- */
  {addPart('ecu',[rbox(0.5,0.38,0.1,0.03,std(0x9ba1a9,0.35,0.7),1.75,1.25,-1.95),box(0.3,0.08,0.06,std(0x1a1b1d,0.6,0.1),1.75,1.07,-1.92)])}
  /* ---- transmission ---- */
  {const m=std(0x737a83,0.5,0.45);const a=[cyl(0.52,0.52,1.25,m,'x',1.38,0.32,-0.15),cyl(0.62,0.52,0.3,m,'x',0.92,0.32,-0.13),cyl(0.44,0.44,0.08,m,'x',2.04,0.32,-0.15),cyl(0.42,0.42,0.3,m,'x',1.62,0,-0.75)];
   [1.3,1.6,1.85].forEach(x=>{const t=new THREE.Mesh(new THREE.TorusGeometry(0.525,0.018,8,40),m);t.rotation.y=Math.PI/2;t.position.set(x,0.32,-0.15);a.push(t)});
   addPart('transmission',a)}
  /* ---- starter ---- */
  const stArm=new THREE.Group(),pinion=new THREE.Group();
  {const m=std(0x6d737a,0.45,0.6),so=std(0xb6bbc1,0.3,0.8),cu=std(0xc87533,0.4,0.6),pg=std(0xb58cff,0.35,0.6);
   stArm.position.set(0.46,0.35,-0.59);stArm.add(cyl(0.085,0.085,0.3,cu,'x',0,0,0));for(let k=0;k<8;k++){const an=k/8*Math.PI*2,b=box(0.3,0.02,0.02,std(0x3a3d42,0.5,0.5),0,Math.cos(an)*0.088,Math.sin(an)*0.088);b.rotation.x=an;stArm.add(b)}
   pinion.position.set(0.7,0.35,-0.59);pinion.add(gearG(0.06,0.045,10,pg));pinion.add(cyl(0.018,0.018,0.2,so.clone(),'x',-0.08,0,0));
   addPart('starter',[xs(cyl(0.13,0.13,0.4,m,'x',0.46,0.35,-0.59)),xs(cyl(0.07,0.07,0.28,so,'x',0.5,0.5,-0.59)),inn(stArm),inn(pinion)])}
  /* ---- driveshafts ---- */
  {const s=std(0x50555c,0.4,0.7),b=std(0x161718,0.85,0);const a=[cyl(0.045,0.045,4.3,s,'x',-0.82,0,-0.75),cyl(0.045,0.045,1.15,s,'x',2.4,0,-0.75)];
   [-2.75,1.2,2.0,2.8].forEach(x=>{a.push(cyl(0.1,0.06,0.22,b,'x',x,0,-0.75))});addPart('driveshafts',a)}
  /* ---- wheels (front, steerable) ---- */
  const wheelGs=[],pads=[],frontPiv=[];const padM=std(0xff7aa8,0.6,0.1);
  function wheelG(sd,mt,drum){const g=new THREE.Group();
    const t=new THREE.Mesh(new THREE.TorusGeometry(1.0,0.3,18,56),mt.ty);t.rotation.y=Math.PI/2;t.castShadow=true;t.receiveShadow=true;g.add(t);
    g.add(cyl(0.72,0.72,0.42,mt.rim,'x',0,0,0,40));
    for(let k=0;k<5;k++){const an=k*Math.PI*2/5,sp=box(0.06,0.6,0.13,mt.rim,0.22*sd,Math.cos(an)*0.3,Math.sin(an)*0.3);sp.rotation.x=an;g.add(sp)}
    g.add(cyl(0.12,0.12,0.06,mt.hub,'x',0.24*sd,0,0));
    if(!drum){g.add(cyl(0.6,0.6,0.07,mt.disc,'x',-0.24*sd,0,0,40));for(let k=0;k<8;k++){const an=k*Math.PI/4;g.add(box(0.08,0.06,0.06,mt.hub,-0.24*sd,Math.cos(an)*0.45,Math.sin(an)*0.45))}}
    return g}
  {const mt={ty:std(0x121314,0.9,0),rim:std(0xc6cbd1,0.3,0.85),disc:std(0x7d8187,0.4,0.85),hub:std(0x3a3e44,0.5,0.4)};const a=[];
   [-1,1].forEach(sd=>{const piv=new THREE.Group();piv.position.set(3.3*sd,0,-0.75);const g=wheelG(sd,mt,false);piv.add(g);wheelGs.push(g);frontPiv.push({g:piv,sd});
     piv.add(xs(rbox(0.16,0.3,0.4,0.05,std(0x3a3e44,0.5,0.4),-0.26*sd,0.4,-0.4)));
     [-1,1].forEach(side=>{const pd=inn(box(0.03,0.2,0.28,padM,-0.24*sd+side*0.08,0.38,-0.36));pd.userData.bx=-0.24*sd;pd.userData.side=side;pads.push(pd);piv.add(pd)});
     a.push(piv)});
   addPart('wheels',a)}
  /* ---- rear wheels & drums ---- */
  const rearGs=[],shoes=[];
  {const mt={ty:std(0x121314,0.9,0),rim:std(0xc6cbd1,0.3,0.85),disc:std(0x7d8187,0.4,0.85),hub:std(0x3a3e44,0.5,0.4)},shm=std(0xff7aa8,0.6,0.1),dm=std(0x6d7178,0.45,0.7);const a=[];
   [-1,1].forEach(sd=>{const g=wheelG(sd,mt,true);g.position.set(3.3*sd,0,-12.25);rearGs.push(g);a.push(g);
     a.push(xs(cyl(0.56,0.56,0.3,dm,'x',3.02*sd,0,-12.25,40)));
     [0.1,1.1].forEach(st=>{const tg=new THREE.TorusGeometry(0.46,0.045,8,24,Math.PI*0.8);tg.rotateZ(st*Math.PI);tg.rotateY(Math.PI/2);const sh=inn(mesh(tg,shm,3.02*sd,0,-12.25));shoes.push(sh);a.push(sh)});
     a.push(inn(cyl(0.05,0.05,0.2,std(0xd9dde2,0.3,0.8),'z',3.02*sd,0.5,-12.25)))});
   addPart('rearWheels',a)}
  /* ---- struts ---- */
  {const bm=std(0x2a2f37,0.5,0.3),st=std(0x9ba1a9,0.35,0.7),sp=std(0x3a6ea5,0.5,0.4);const a=[];
   [-1,1].forEach(sd=>{a.push(cyl(0.26,0.32,0.5,bm,'y',2.72*sd,1.08,-0.75));a.push(cyl(0.12,0.12,0.06,st,'y',2.72*sd,1.36,-0.75));
     a.push(cyl(0.05,0.05,0.12,st,'y',2.72*sd,1.42,-0.75));a.push(xs(cyl(0.06,0.06,0.7,std(0x9ba1a9,0.35,0.7),'y',2.8*sd,0.45,-0.75)));
     a.push(inn(cyl(0.05,0.05,0.5,std(0xd9a441,0.4,0,{transparent:true,opacity:0.6}),'y',2.8*sd,0.38,-0.75)));a.push(inn(cyl(0.015,0.015,0.55,std(0xd9dde2,0.3,0.8),'y',2.8*sd,0.75,-0.75)));
     a.push(inn(cyl(0.05,0.05,0.03,std(0x3a3e44,0.4,0.6),'y',2.8*sd,0.5,-0.75)));
     const pts=[];for(let k=0;k<=80;k++){const t=k/80,an=t*Math.PI*2*5;pts.push(new THREE.Vector3(2.8*sd+Math.cos(an)*0.14,0.5+t*0.42,-0.75+Math.sin(an)*0.14))}
     a.push(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),200,0.018,6,false),sp))});
   addPart('strut',a)}
  /* ---- brake booster etc ---- */
  let bDia=null,mcPis=null;
  {const bm=std(0x1c1d20,0.45,0.4),mc=std(0xbfc4ca,0.3,0.8);const a=[xs(cyl(0.42,0.42,0.3,bm,'z',-2.05,1.0,-1.88)),xs(cyl(0.08,0.08,0.45,mc,'z',-2.05,1.0,-1.5))];
   bDia=inn(cyl(0.38,0.38,0.02,std(0xff7aa8,0.5,0.1),'z',-2.05,1.0,-1.9));a.push(bDia);a.push(inn(cyl(0.015,0.015,0.5,std(0xd9dde2,0.3,0.8),'z',-2.05,1.0,-1.7)));
   mcPis=inn(cyl(0.06,0.06,0.08,std(0xff7aa8,0.5,0.1),'z',-2.05,1.0,-1.6));a.push(mcPis);a.push(inn(cyl(0.065,0.065,0.25,std(0xd9a441,0.3,0,{transparent:true,opacity:0.7}),'z',-2.05,1.0,-1.42)));
   a.push(box(0.26,0.18,0.2,glass(0xf4f4f4,0.55),-2.05,1.18,-1.45));a.push(box(0.23,0.09,0.17,std(0xd9a441,0.3,0,{transparent:true,opacity:0.9}),-2.05,1.14,-1.45));
   a.push(cyl(0.06,0.06,0.05,std(0xf2c01c,0.45,0.05),'y',-2.05,1.3,-1.45));addPart('brakeBooster',a)}
  /* ---- coolant tank ---- */
  {const a=[rtop(0.32,0.4,0.28,0.06,glass(0xf4f4f4,0.5),-2.55,0.85,1.25),box(0.28,0.24,0.24,std(0x2f7dff,0.3,0,{transparent:true,opacity:0.85,emissive:0x0a2a66,emissiveIntensity:0.6}),-2.55,0.77,1.25)];
   a.push(box(0.18,0.008,0.01,std(0x222222,0.5,0),-2.55,0.95,1.395),box(0.18,0.008,0.01,std(0x222222,0.5,0),-2.55,0.72,1.395));
   a.push(cyl(0.06,0.06,0.06,std(0xf2c01c,0.45,0.05),'y',-2.55,1.08,1.25));
   a.push(tube([[-2.45,1.0,1.38],[-2.35,1.3,1.7],[-2.25,1.55,1.95]],0.015,std(0x111111,0.8,0),20));
   addPart('coolantTank',a)}
  /* ---- washer ---- */
  {addPart('washerTank',[cyl(0.04,0.04,0.65,std(0x111214,0.7,0),'y',-2.6,0.72,0.35),cyl(0.055,0.055,0.06,std(0x1e64d6,0.4,0.05),'y',-2.6,1.07,0.35),box(0.4,0.45,0.5,glass(0xdfe9f2,0.45),-2.55,0.15,0.55)])}
  /* ---- radiator ---- */
  {const cv=document.createElement('canvas');cv.width=cv.height=64;const cx=cv.getContext('2d');cx.fillStyle='#3a4048';cx.fillRect(0,0,64,64);cx.fillStyle='#5b636d';for(let i=0;i<64;i+=4)cx.fillRect(i,0,2,64);cx.fillStyle='#2b3037';for(let j=0;j<64;j+=16)cx.fillRect(0,j,64,3);
   const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(36,8);tx.encoding=THREE.sRGBEncoding;
   const core=std(0xffffff,0.55,0.5,{map:tx}),tk=std(0x24272b,0.55,0.05);
   addPart('radiator',[box(4.4,1.3,0.1,core,0,0.9,2.0),rbox(0.14,1.38,0.18,0.04,tk,-2.27,0.9,2.0),rbox(0.14,1.38,0.18,0.04,tk,2.27,0.9,2.0),cyl(0.06,0.06,0.07,std(0xd7dbe0,0.3,0.85),'y',-2.27,1.63,2.0)])}
  /* ---- fans ---- */
  const fanBlades=[];
  {const sh=std(0x1b1d20,0.6,0.05),bl=std(0x2b2e33,0.5,0.1);const a=[];
   [-1.0,1.0].forEach(x=>{a.push(rbox(1.3,1.25,0.05,0.1,sh,x,0.92,1.86));const ring=new THREE.Mesh(new THREE.TorusGeometry(0.56,0.035,8,40),sh);ring.position.set(x,0.92,1.8);a.push(ring);
     a.push(cyl(0.13,0.13,0.15,sh,'z',x,0.92,1.72));const g=new THREE.Group();g.position.set(x,0.92,1.76);
     for(let k=0;k<7;k++){const b=box(0.42,0.12,0.015,bl,0,0,0);const pv=new THREE.Group();b.position.x=0.3;b.rotation.x=0.45;pv.add(b);pv.rotation.z=k*Math.PI*2/7;g.add(pv)}
     fanBlades.push(g);a.push(g)});
   addPart('fans',a)}
  /* ---- hoses, thermostat ---- */
  const wpImp=new THREE.Group();let tValve=null;
  {const h=std(0x141516,0.8,0),vm=std(0x3fd1c7,0.4,0.5);wpImp.position.set(-1.8,0.8,0.12);wpImp.add(cyl(0.1,0.1,0.015,vm,'x',0,0,0));
   for(let k=0;k<6;k++){const an=k/6*Math.PI*2,b=box(0.04,0.08,0.012,vm,0.02,Math.cos(an)*0.055,Math.sin(an)*0.055);b.rotation.x=an+0.4;wpImp.add(b)}
   tValve=inn(cyl(0.05,0.05,0.012,std(0xffc94a,0.35,0.6),'z',0.62,1.18,0.39));
   addPart('hoses',[inn(wpImp),tValve,inn(cyl(0.025,0.025,0.05,std(0xb58c4a,0.5,0.3),'z',0.62,1.18,0.42)),xs(cyl(0.07,0.07,0.12,std(0xb7bcc2,0.35,0.75),'z',0.62,1.18,0.42)),
    tube([[0.62,1.18,0.48],[0.95,1.52,0.95],[1.5,1.64,1.5],[2.25,1.6,1.93]],0.06,h,40),
    tube([[-1.3,0.05,0.56],[-1.5,-0.05,1.0],[-2.1,0.1,1.5],[-2.27,0.32,1.92]],0.06,h,40)])}

  /* ---- oil filter ---- */
  {const m=std(0x2459b8,0.45,0.35);const a=[cyl(0.12,0.12,0.22,m,'z',-1.25,0.2,0.68),cyl(0.125,0.125,0.03,std(0x1b3f86,0.5,0.3),'z',-1.25,0.2,0.57)];
   for(let k=0;k<10;k++){const an=k/10*Math.PI*2;a.push(box(0.025,0.025,0.2,std(0x1b3f86,0.5,0.3),-1.25+Math.cos(an)*0.12,0.2+Math.sin(an)*0.12,0.68))}
   addPart('oilFilter',a)}
  /* ---- oil pump (internal) ---- */
  const opIn=new THREE.Group(),opOut=new THREE.Group();
  {const om=std(0xf0b429,0.4,0.5),om2=std(0xc98a1a,0.4,0.5),pm=std(0x8d939b,0.4,0.6);
   opOut.position.set(-1.8,YC,0);const ring=new THREE.Mesh(new THREE.TorusGeometry(0.13,0.025,8,30),om2);ring.rotation.y=Math.PI/2;opOut.add(ring);
   for(let k=0;k<5;k++){const an=k/5*Math.PI*2,b=box(0.04,0.04,0.04,om2,0,Math.cos(an)*0.1,Math.sin(an)*0.1);opOut.add(b)}
   opIn.position.set(-1.8,YC,0.02);opIn.add(gearG(0.06,0.04,4,om));
   addPart('oilPump',[inn(opOut),inn(opIn),inn(tube([[-1.78,0.05,0.04],[-1.7,-0.12,0.05],[-1.45,-0.24,0.05]],0.025,pm,16)),inn(cyl(0.07,0.07,0.015,pm,'y',-1.42,-0.26,0.05))])}
  /* ---- sensors ---- */
  {const bd=()=>std(0x26292d,0.5,0.2),pk=()=>std(0xf472d0,0.45,0.1);
   {const b=bd(),k=pk();addPart('crankSensor',[cyl(0.04,0.04,0.1,b,'z',-1.2,YC,-0.6),box(0.06,0.05,0.06,k,-1.2,YC+0.05,-0.66),inn(cyl(0.015,0.015,0.38,b,'z',-1.2,YC,-0.36))])}
   {const b=bd(),k=pk();addPart('camSensor',[cyl(0.035,0.035,0.08,b,'z',-1.7,1.2,-0.54),box(0.05,0.05,0.05,k,-1.7,1.25,-0.6)])}
   {const b=bd(),k=pk();addPart('mapSensor',[rbox(0.12,0.05,0.09,0.02,b,0.15,0.945,-0.97),box(0.05,0.04,0.05,k,0.24,0.95,-0.97)])}
   {const b=bd(),k=pk(),s1=cyl(0.028,0.028,0.16,b,'y',-0.36,0.5,0.93),s2=cyl(0.028,0.028,0.16,b,'y',-0.36,-0.42,0.62);s1.rotation.x=0.5;s2.rotation.x=-0.4;
    addPart('o2Sensors',[s1,s2,box(0.05,0.05,0.05,k,-0.36,0.6,0.98),box(0.05,0.05,0.05,k,-0.36,-0.33,0.66)])}
   {const b=bd(),k=pk();addPart('knockSensor',[cyl(0.06,0.06,0.04,b,'z',-0.55,0.35,-0.58),box(0.05,0.04,0.05,k,-0.55,0.42,-0.6)])}
   {const b=bd(),k=pk();addPart('ectSensor',[cyl(0.025,0.025,0.09,b,'y',0.48,1.27,0.36),box(0.045,0.04,0.045,k,0.48,1.33,0.36)])}}

  /* ---- front subframe, arms, anti-roll bar ---- */
  {const m=std(0x3a3f47,0.5,0.4),bu=std(0x16171a,0.8,0);const a=[rbox(3.9,0.14,1.7,0.08,m,0,-0.7,-0.95)];
   [-1,1].forEach(sd=>{a.push(tube([[1.9*sd,-0.66,-0.3],[2.6*sd,-0.62,-0.65],[3.0*sd,-0.5,-0.75]],0.055,m,16));a.push(tube([[1.9*sd,-0.66,-1.5],[2.6*sd,-0.62,-0.95],[3.0*sd,-0.5,-0.75]],0.055,m,16));
     a.push(cyl(0.08,0.08,0.12,bu,'x',1.9*sd,-0.66,-0.3),cyl(0.08,0.08,0.12,bu,'x',1.9*sd,-0.66,-1.5));a.push(new THREE.Mesh(new THREE.SphereGeometry(0.07,12,8),bu));a[a.length-1].position.set(3.0*sd,-0.5,-0.75);
     a.push(tube([[2.7*sd,-0.42,-1.15],[2.72*sd,-0.1,-1.12]],0.025,std(0x9ba1a9,0.35,0.7),6))});
   a.push(tube([[-2.7,-0.42,-1.15],[-2.3,-0.45,-1.85],[0,-0.47,-1.9],[2.3,-0.45,-1.85],[2.7,-0.42,-1.15]],0.04,std(0x2a2e34,0.5,0.4),40));
   addPart('frontSuspension',a)}
  /* ---- rear torsion beam ---- */
  const beamG=new THREE.Group(),rSprings=[];
  {const m=std(0x3a3f47,0.5,0.4),sp=std(0x3a6ea5,0.5,0.4),sh=std(0x9ba1a9,0.35,0.7),bu=std(0x16171a,0.8,0);
   beamG.position.set(0,-0.2,-11.6);beamG.add(box(5.4,0.2,0.28,m,0,0,0));
   [-1,1].forEach(sd=>{beamG.add(box(0.2,0.22,2.3,m,2.8*sd,0.08,0.48));beamG.add(cyl(0.14,0.14,0.26,bu,'x',2.8*sd,0.08,1.6))});
   const pts=[];for(let k=0;k<=120;k++){const t=k/120,an=t*Math.PI*2*6;pts.push(new THREE.Vector3(Math.cos(an)*0.22,t,Math.sin(an)*0.22))}
   const sg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),300,0.035,6,false);const a=[beamG];
   [-1,1].forEach(sd=>{const s1=mesh(sg,sp,2.45*sd,-0.05,-12.0);s1.scale.y=1.25;rSprings.push({m:s1,sd});a.push(s1);const sk=cyl(0.07,0.07,1.3,sh,'y',2.72*sd,0.5,-12.75);sk.rotation.x=0.15;a.push(sk)});
   addPart('rearSuspension',a)}
  /* ---- steering ---- */
  const swRot=new THREE.Group(),rackBar=new THREE.Group(),tieRods=[];
  {const m=std(0x1d1f23,0.55,0.2),me=std(0x9ba1a9,0.35,0.7),mo=std(0x26292d,0.5,0.3);const a=[];
   const g=new THREE.Group();g.position.set(-1.7,3.25,-4.75);g.rotation.x=0.466;g.add(swRot);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(0.55,0.055,12,48),m);rim.castShadow=true;swRot.add(rim);
   [0,2.3,3.98].forEach(an=>{const sk=box(0.5,0.08,0.04,m,Math.cos(an)*0.27,Math.sin(an)*0.27,0);sk.rotation.z=an;swRot.add(sk)});
   swRot.add(cyl(0.16,0.16,0.12,m,'z',0,0,0.02));swRot.add(box(0.08,0.06,0.02,std(0xd8261d,0.5,0.1),0,0.5,0.05));
   a.push(g);a.push(tube([[-1.7,3.25,-4.75],[-1.7,2.53,-3.31],[-1.55,1.25,-2.15],[-1.35,-0.1,-1.55]],0.045,me,40));
   a.push(cyl(0.17,0.17,0.36,mo,'x',-1.7,2.72,-3.72),rbox(0.22,0.22,0.22,0.04,mo,-1.7,2.72,-3.72));
   addPart('steeringColumn',a)}
  {const hm=std(0x8d939b,0.4,0.6),rb=std(0xd9dde2,0.3,0.8),bt=std(0x16171a,0.85,0),tr=std(0x9ba1a9,0.35,0.7);const a=[];
   a.push(xs(cyl(0.08,0.08,3.6,hm,'x',0,-0.25,-1.55)),rbox(0.22,0.24,0.24,0.04,hm.clone(),-1.35,-0.17,-1.55));
   rackBar.position.set(0,-0.25,-1.55);rackBar.add(cyl(0.045,0.045,4.4,rb,'x',0,0,0));for(let k=0;k<14;k++)rackBar.add(box(0.03,0.02,0.09,rb,-1.6+k*0.06,0.045,0));a.push(inn(rackBar));
   [-1,1].forEach(sd=>{a.push(cyl(0.09,0.06,0.3,bt,'x',1.95*sd,-0.25,-1.55));const t=box(0.05,1,0.05,tr,0,0,0);tieRods.push({m:t,sd});a.push(t)});
   addPart('steeringRack',a)}
  /* ---- ABS + brake lines ---- */
  {const m=std(0x9ba1a9,0.35,0.7),ln=std(0xd5a0b8,0.35,0.6),wk=std(0xf472d0,0.45,0.1);const a=[rbox(0.46,0.32,0.34,0.04,m,2.45,0.55,-1.8),cyl(0.12,0.12,0.26,std(0x26292d,0.5,0.3),'y',2.45,0.83,-1.8)];
   for(const k in BRAKE_PATHS)a.push(tube(BRAKE_PATHS[k],0.016,ln,60));
   [[2.95,-0.35,-0.98],[-2.95,-0.35,-0.98],[2.95,-0.35,-12.0],[-2.95,-0.35,-12.0]].forEach(p=>a.push(box(0.08,0.1,0.08,wk,p[0],p[1],p[2])));
   addPart('absUnit',a)}
  /* ---- fuel tank ---- */
  {const tm=std(0x2b2e33,0.6,0.1),pm=std(0x9ba1a9,0.35,0.7),fl=std(0xffb347,0.3,0,{transparent:true,opacity:0.6});
   const a=[xs(rtop(3.4,0.7,1.9,0.2,tm,0.3,-0.3,-10.0)),inn(box(3.1,0.36,1.7,fl,0.3,-0.45,-10.0)),inn(cyl(0.17,0.17,0.62,pm,'y',0.9,-0.32,-9.55)),cyl(0.22,0.22,0.05,pm,'y',0.9,0.07,-9.55),
     inn(box(0.03,0.03,0.6,pm,0.9,-0.4,-9.95)),inn(box(0.14,0.08,0.18,std(0xf2c01c,0.5,0.1),0.9,-0.27,-10.25)),
     tube([[1.8,-0.05,-10.7],[2.8,0.4,-11.4],[3.55,1.7,-12.9]],0.07,tm.clone(),24),cyl(0.11,0.11,0.06,pm,'x',3.6,1.75,-12.95),
     tube(FUEL_LINE,0.02,std(0xc9ced4,0.3,0.85),50),cyl(0.12,0.12,0.4,std(0x1d1f23,0.6,0.1),'z',1.9,-0.25,-11.35)];
   addPart('fuelTank',a)}
  /* ---- exhaust system ---- */
  {const pm=std(0x5f6268,0.5,0.7),mf=std(0x8b8f95,0.4,0.75),ins=std(0x5a5e64,0.5,0.6),ch=std(0xe3e6ea,0.2,0.95);
   const a=[tube(EXH_PATH.slice(0,4),0.06,pm,20),xs(cyl(0.22,0.22,1.5,mf,'z',-0.2,-0.62,-6.5)),inn(cyl(0.06,0.06,1.5,ins,'z',-0.2,-0.62,-6.5)),
     tube(EXH_PATH.slice(3,9),0.06,pm,40),xs(rtop(1.7,0.45,1.8,0.2,mf,-1.2,-0.6,-14.15)),
     inn(box(1.6,0.4,0.04,ins,-1.2,-0.6,-13.75)),inn(box(1.6,0.4,0.04,ins,-1.2,-0.6,-14.55)),inn(cyl(0.05,0.05,1.7,ins,'z',-1.55,-0.6,-14.15)),inn(cyl(0.05,0.05,1.7,ins,'z',-0.85,-0.6,-14.15)),
     tube(EXH_PATH.slice(10),0.06,pm,16),cyl(0.08,0.08,0.3,ch,'z',-2.0,-0.66,-16.65)];
   for(let k=0;k<4;k++){const z=[-4.8,-8.6,-11.0,-15.4][k];a.push(box(0.03,0.25,0.06,std(0x16171a,0.85,0),k<1?-0.2:k<3?-1.92:-1.9,-0.42,z))}
   addPart('exhaustSystem',a)}
  /* ---- car body (ghost, shown in whole-car mode) ---- */
  const carBody=new THREE.Group();carBody.visible=false;scene.add(carBody);
  {const sh=new THREE.Shape();sh.moveTo(2.9,-0.7);sh.lineTo(3.15,0.3);sh.quadraticCurveTo(3.2,1.2,3.0,1.4);sh.lineTo(2.5,1.8);sh.lineTo(-2.5,2.3);sh.lineTo(-6.2,4.95);
   sh.quadraticCurveTo(-8.4,5.25,-10.6,5.0);sh.lineTo(-13.7,3.3);sh.lineTo(-16.0,3.15);sh.quadraticCurveTo(-16.45,3.05,-16.45,2.3);sh.lineTo(-16.5,0.2);sh.lineTo(-16.25,-0.7);
   sh.lineTo(-13.69,-0.7);sh.absarc(-12.25,0,1.6,3.594,-0.452,true);sh.lineTo(-2.19,-0.7);sh.absarc(-0.75,0,1.6,3.594,-0.452,true);sh.lineTo(2.9,-0.7);
   const g=new THREE.ExtrudeGeometry(sh,{depth:7.2,bevelEnabled:true,bevelThickness:0.25,bevelSize:0.25,bevelSegments:3,curveSegments:24});g.rotateY(-Math.PI/2);g.computeBoundingBox();g.translate(-(g.boundingBox.min.x+g.boundingBox.max.x)/2,0,0);
   const bm=new THREE.MeshStandardMaterial({color:0x9db8d6,transparent:true,opacity:0.07,depthWrite:false,side:THREE.DoubleSide,roughness:0.3,metalness:0.1});
   carBody.add(new THREE.Mesh(g,bm));carBody.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,25),new THREE.LineBasicMaterial({color:0x8fb3d9,transparent:true,opacity:0.45})));
   const ws=new THREE.Shape();ws.moveTo(-2.9,2.45);ws.lineTo(-6.05,4.72);ws.quadraticCurveTo(-8.4,4.98,-10.5,4.8);ws.lineTo(-13.3,3.4);ws.lineTo(-2.9,2.45);
   const wg=new THREE.ShapeGeometry(ws);wg.rotateY(-Math.PI/2);const wm=new THREE.MeshBasicMaterial({color:0x5f8fc0,transparent:true,opacity:0.16,depthWrite:false,side:THREE.DoubleSide});
   [-1,1].forEach(sd=>{const w=new THREE.Mesh(wg,wm);w.position.x=sd*3.87;carBody.add(w)});
   const hl=new THREE.MeshStandardMaterial({color:0xfff6d5,emissive:0xfff0c0,emissiveIntensity:0.7}),tl=new THREE.MeshStandardMaterial({color:0xd8261d,emissive:0xd8261d,emissiveIntensity:0.6});
   const se=new THREE.MeshStandardMaterial({color:0x8a8f99,transparent:true,opacity:0.16,depthWrite:false});
   [-1,1].forEach(sd=>{carBody.add(box(1.6,0.35,1.6,se,1.75*sd,0.2,-6.6));const bk=box(1.6,2.0,0.35,se,1.75*sd,1.3,-7.55);bk.rotation.x=-0.18;carBody.add(bk)});
   carBody.add(box(5.4,0.35,1.7,se,0,0.3,-10.6));const rb2=box(5.4,1.9,0.35,se,0,1.35,-11.6);rb2.rotation.x=-0.2;carBody.add(rb2);
   carBody.add(box(7.0,0.6,1.0,se,0,2.5,-3.7));
   carBody.traverse(o=>{if(o.isMesh){o.castShadow=false;o.userData.decor=true}})}

  /* ======== STAGE 3: cabin, electrics, safety ======== */
  /* instrument cluster with live canvas */
  const clusterCv=document.createElement('canvas');clusterCv.width=512;clusterCv.height=200;const clusterTx=new THREE.CanvasTexture(clusterCv);clusterTx.encoding=THREE.sRGBEncoding;
  {const hm=std(0x1d1f23,0.6,0.1),g=new THREE.Group();g.position.set(-1.7,2.97,-3.62);g.rotation.x=-0.22;
   g.add(rbox(1.5,0.62,0.18,0.08,hm,0,0,0));const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.36,0.53),new THREE.MeshBasicMaterial({map:clusterTx,toneMapped:false}));pl.rotation.y=Math.PI;pl.position.z=-0.095;g.add(pl);
   addPart('instrumentCluster',[g])}
  /* HVAC unit */
  const blower=new THREE.Group(),blendDoor=new THREE.Group(),recircDoor=new THREE.Group();let evapMesh=null;
  {const cm=std(0x2b2e33,0.6,0.1),bm=std(0x9aa1a9,0.4,0.5),dm=std(0x26292d,0.7,0.1),fm=std(0xe8e2d0,0.8,0),dk=std(0x1a1c1f,0.7,0.1);
   const a=[xs(rbox(2.6,0.85,0.9,0.12,cm,0.4,2.05,-2.75))];
   blower.position.set(1.35,2.0,-2.75);blower.add(cyl(0.3,0.3,0.04,bm,'y',0,-0.18,0));for(let k=0;k<16;k++){const an=k/16*Math.PI*2,b=box(0.1,0.32,0.02,bm,Math.cos(an)*0.24,0,Math.sin(an)*0.24);b.rotation.y=-an+0.5;blower.add(b)}a.push(inn(blower));
   a.push(inn(box(0.55,0.04,0.62,fm,1.35,2.33,-2.75)));for(let k=0;k<6;k++)a.push(inn(box(0.02,0.07,0.6,std(0xc9c2ae,0.8,0),1.13+k*0.09,2.37,-2.75)));
   evapMesh=inn(box(0.12,0.65,0.75,std(0x7fb2ff,0.4,0.3,{emissive:0x2a6bff,emissiveIntensity:0}),0.6,2.05,-2.75));a.push(evapMesh);
   for(let k=0;k<5;k++)a.push(inn(box(0.13,0.01,0.74,std(0xb9d4ff,0.4,0.4),0.6,1.78+k*0.13,-2.75)));
   a.push(inn(box(0.1,0.5,0.6,std(0xff9a5c,0.4,0.4),-0.15,1.98,-2.75)));
   blendDoor.position.set(0.22,1.8,-2.75);blendDoor.add(box(0.03,0.5,0.7,std(0xffd23f,0.5,0.2),0,0.25,0));a.push(inn(blendDoor));
   recircDoor.position.set(1.62,2.4,-2.75);recircDoor.add(box(0.38,0.03,0.5,std(0xffd23f,0.5,0.2),0.19,0,0));a.push(inn(recircDoor));
   ['vc1','vc2','vd','vp','ft'].forEach(k=>a.push(tube(CABIN_PATHS[k].slice(0,3),0.08,dm,16)));
   [[-0.4,2.62,-4.22],[0.4,2.62,-4.22],[-3.1,2.6,-4.22],[3.1,2.6,-4.22]].forEach(p=>a.push(box(0.4,0.14,0.04,dk,p[0],p[1],p[2])));
   a.push(tube([[-1.95,0.4,0.9],[-2.3,1.2,0.4],[-2.3,1.38,-1.0],[-1.0,1.6,-2.15],[0.6,1.9,-2.55]],0.025,std(0xb5bac0,0.3,0.8),40));
   a.push(tube([[0.3,1.1,-0.5],[0.1,1.4,-1.6],[-0.1,1.6,-2.15],[-0.15,1.85,-2.6]],0.035,std(0x141516,0.8,0),30));
   addPart('hvacUnit',a)}
  /* lights */
  const lamps={head:[],tail:[],ind:[],beams:[]};
  {const hm=std(0xfff6d5,0.3,0.1,{emissive:0xfff0c0,emissiveIntensity:0.05}),tm=std(0x8a1c17,0.4,0.1,{emissive:0xff2a1a,emissiveIntensity:0.1});const a=[];
   [-1,1].forEach(sd=>{const im=std(0xc77d12,0.4,0.1,{emissive:0xffa000,emissiveIntensity:0});lamps[sd>0?'imL':'imR']=im;a.push(rbox(1.0,0.32,0.25,0.08,hm,2.6*sd,1.45,2.95));a.push(rbox(0.9,0.35,0.15,0.06,tm,3.0*sd,2.55,-16.45));
     a.push(box(0.25,0.14,0.1,im,3.25*sd,1.45,2.85),box(0.25,0.14,0.1,im,3.3*sd,2.25,-16.45));
     const cg=new THREE.ConeGeometry(1.6,7,24,1,true);cg.rotateX(-Math.PI/2);cg.translate(0,0,3.5);
     const bmat=new THREE.MeshBasicMaterial({color:0xfff2c8,transparent:true,opacity:0.1,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
     const bm=new THREE.Mesh(cg,bmat);bm.position.set(2.6*sd,1.45,3.05);bm.userData.nopick=true;bm.visible=false;lamps.beams.push(bm);a.push(bm)});
   lamps.hm=hm;lamps.tm=tm;addPart('lights',a)}
  /* wipers */
  const wiperArms=[];
  {const m=std(0x1d1f23,0.5,0.3),rb=std(0x0c0d0f,0.9,0);const a=[cyl(0.12,0.12,0.26,std(0x26292d,0.6,0.2),'x',-0.4,2.1,-2.4)];
   [[-1.35,2.4,-2.62],[0.75,2.4,-2.62]].forEach(p=>{const g=new THREE.Group();g.position.set(p[0],p[1],p[2]);g.rotation.x=-0.952;const arm=new THREE.Group();g.add(arm);
     arm.add(box(1.9,0.05,0.04,m,0.95,0,0.04));arm.add(box(1.8,0.03,0.05,rb,1.05,0.04,0.02));arm.add(cyl(0.05,0.05,0.08,m,'z',0,0,0.02));wiperArms.push(arm);a.push(g)});
   addPart('wipers',a)}
  /* CAN network + body control unit */
  {const m=std(0x22d3ee,0.4,0.2);addPart('canBus',[tube(CAN_PATH,0.02,m,160),rbox(0.5,0.3,0.12,0.03,std(0x3a3f47,0.5,0.3),-0.6,1.6,-3.6)])}
  /* pedals */
  const brakePedal=new THREE.Group(),accPedal=new THREE.Group();
  {const m=std(0x2b2e33,0.5,0.3),pd=std(0x16171a,0.8,0.1);
   brakePedal.position.set(-1.45,1.9,-3.5);brakePedal.add(box(0.06,1.0,0.06,m,0,-0.5,-0.1));brakePedal.add(box(0.36,0.26,0.06,pd,0,-1.0,-0.2));
   accPedal.position.set(-0.95,1.6,-3.5);accPedal.add(box(0.05,0.8,0.05,m,0,-0.4,-0.1));accPedal.add(box(0.22,0.46,0.04,pd,0,-0.78,-0.18));
   addPart('pedals',[brakePedal,accPedal,tube([[-1.45,1.4,-3.6],[-1.8,1.2,-2.8],[-2.05,1.0,-2.05]],0.02,std(0x9ba1a9,0.35,0.7),16)])}
  /* body structure: crumple zones + safety cage */
  const crumpleF=new THREE.Group();
  {const cg=std(0xfacc15,0.5,0.3),ca=std(0xef4444,0.5,0.3),a=[];
   crumpleF.position.set(0,0,-1.4);[-1,1].forEach(sd=>crumpleF.add(box(0.22,0.3,4.15,cg,2.45*sd,0.5,2.075)));crumpleF.add(box(5.6,0.3,0.22,cg,0,0.5,4.25));a.push(crumpleF);
   [-1,1].forEach(sd=>{const x=sd;
     a.push(tube([[2.45*x,0.5,-1.4],[2.45*x,0.0,-2.0],[2.45*x,-0.5,-2.6]],0.1,ca,12));
     a.push(tube([[3.6*x,-0.5,-2.3],[3.6*x,-0.5,-12.6]],0.1,ca,8));
     a.push(tube([[3.55*x,1.4,-2.3],[3.55*x,2.35,-2.6],[3.45*x,4.9,-6.2]],0.09,ca,16));
     a.push(tube([[3.45*x,4.9,-6.2],[3.4*x,5.05,-8.4],[3.45*x,4.95,-10.6]],0.09,ca,16));
     a.push(tube([[3.6*x,-0.5,-7.9],[3.5*x,4.95,-8.0]],0.09,ca,8));
     a.push(tube([[3.45*x,4.95,-10.6],[3.55*x,3.3,-13.6],[3.6*x,0.6,-13.9]],0.09,ca,16));
     a.push(box(0.2,0.26,2.6,cg,2.4*x,0.3,-14.9))});
   a.push(tube([[-3.45,4.95,-6.3],[3.45,4.95,-6.3]],0.07,ca,4),tube([[-3.45,4.95,-10.5],[3.45,4.95,-10.5]],0.07,ca,4),tube([[-3.6,-0.45,-7.9],[3.6,-0.45,-7.9]],0.08,ca,4),box(7.0,0.2,0.2,ca,0,1.45,-2.25),box(5.4,0.26,0.2,cg,0,0.3,-16.3));
   addPart('bodyStructure',a)}
  /* airbags + SRS unit */
  const bags=[];let srsM=null;
  {const bm=std(0xf5f5f0,0.9,0,{transparent:true,opacity:0.92}),cm=std(0x2b2e33,0.6,0.1);const a=[];
   const d=new THREE.Mesh(new THREE.SphereGeometry(0.6,24,16),bm);d.position.set(-1.7,3.1,-5.45);d.userData.sc=[1,0.95,1.0];d.scale.setScalar(0.001);bags.push(d);a.push(d);
   const p2=new THREE.Mesh(new THREE.SphereGeometry(0.75,24,16),bm);p2.position.set(1.7,2.95,-4.6);p2.userData.sc=[1,0.85,1.0];p2.scale.setScalar(0.001);bags.push(p2);a.push(p2);
   a.push(rbox(0.7,0.05,0.4,0.03,cm,1.7,2.82,-3.75));
   srsM=std(0xa3e635,0.5,0.2,{emissive:0xa3e635,emissiveIntensity:0});a.push(rbox(0.36,0.12,0.36,0.04,srsM,0,-0.1,-5.8));
   [-1,1].forEach(sd=>a.push(box(0.12,0.12,0.12,std(0xf472d0,0.45,0.1),2.0*sd,0.8,2.5)));
   addPart('airbags',a)}
  /* seatbelts */
  let beltM=null;
  {beltM=std(0x3a3f47,0.7,0.1,{emissive:0xa3e635,emissiveIntensity:0});const rm=std(0x26292d,0.6,0.2);const a=[];
   [-1,1].forEach(sd=>{const x0=3.35*sd,cx=1.75*sd,bx=0.85*sd;
     a.push(tube([[x0,3.4,-7.75],[cx+0.35*sd,2.6,-7.25],[cx,1.6,-7.1],[bx,0.45,-7.0]],0.04,beltM,24));
     a.push(tube([[x0,0.35,-7.4],[cx,0.55,-6.9],[bx,0.45,-7.0]],0.04,beltM,16));
     a.push(rbox(0.2,0.3,0.25,0.04,rm,x0,0.2,-7.85),cyl(0.05,0.05,0.25,std(0xa3e635,0.5,0.2),'y',x0,0.5,-7.85),box(0.12,0.2,0.12,rm,bx,0.4,-7.0))});
   addPart('seatbelts',a)}
  /* crash dummy + barrier (decor) */
  const dummyG=new THREE.Group(),barrier=new THREE.Group();dummyG.visible=false;barrier.visible=false;scene.add(dummyG);scene.add(barrier);
  {const dm=new THREE.MeshStandardMaterial({color:0xf2c01c,roughness:0.6,transparent:true,opacity:0.92});
   dummyG.position.set(-1.75,0.55,-7.15);
   const torso=new THREE.Mesh(new THREE.CapsuleGeometry(0.33,0.9,6,12),dm);torso.position.set(0,1.05,-0.2);torso.rotation.x=-0.18;dummyG.add(torso);
   const head=new THREE.Mesh(new THREE.SphereGeometry(0.3,16,12),dm);head.position.set(0,2.15,-0.4);dummyG.add(head);
   [-1,1].forEach(s2=>{const lg=new THREE.Mesh(new THREE.CapsuleGeometry(0.15,1.1,4,8),dm);lg.rotation.x=Math.PI/2-0.15;lg.position.set(0.22*s2,0.05,0.65);dummyG.add(lg)});
   const bw=new THREE.Mesh(new THREE.BoxGeometry(7.6,3.2,0.8),new THREE.MeshStandardMaterial({color:0x9aa1a9,roughness:0.9}));bw.position.set(0,0.3,0);barrier.add(bw);barrier.position.set(0,0,7.0)}

  /* ---- INTERNALS (X-ray) ---- */
  const pistons=[],rods=[],chambers=[],valves=[];
  {const pm=std(0xd9dde2,0.3,0.7),rg=std(0x33373d,0.4,0.6),rm=std(0x8f959d,0.35,0.8);const a=[];
   CX.forEach(x=>{const g=new THREE.Group();g.position.x=x;const pc=cyl(0.215,0.215,0.18,pm,'y',0,0,0);g.add(pc);
     [0.05,0.02,-0.02].forEach(y=>g.add(cyl(0.218,0.218,0.012,rg,'y',0,y,0)));pistons.push(g);a.push(g);
     const rd=box(0.06,1,0.045,rm,x,0,0);rods.push(rd);a.push(rd)});
   addPart('pistons',a)}
  const crankG=new THREE.Group();
  {const m=std(0x7d838b,0.35,0.85);crankG.position.set(0,YC,0);
   crankG.add(cyl(0.06,0.06,2.75,m,'x',-0.55,0,0));
   CX.forEach((x,i)=>{const s=Math.cos(OFF[i]);crankG.add(cyl(0.065,0.065,0.16,m,'x',x,R*s,0));
     [-0.1,0.1].forEach(dx=>{crankG.add(box(0.04,R+0.12,0.16,m,x+dx,R*s/2,0));crankG.add(box(0.04,0.14,0.34,m,x+dx,-0.14*s,0))})});
   crankG.add(cyl(0.3,0.3,0.05,m,'x',0.7,0,0));
   {const rl=gearG(0.155,0.02,36,std(0xf472d0,0.4,0.5),2);rl.position.x=-1.2;crankG.add(rl)}
   addPart('crankshaft',[crankG])}
  const camG=new THREE.Group();
  {const m=std(0x8c939b,0.3,0.85);camG.position.set(0,1.2,0);camG.add(cyl(0.045,0.045,2.6,m,'x',-0.55,0,0));
   CX.forEach((x,i)=>{[-0.085,0.085].forEach((dx,j)=>{const lb=box(0.05,0.075,0.075,m,x+dx,0,0);lb.geometry.translate(0,0.03,0);lb.rotation.x=(i*1.6+j*2.4);camG.add(lb)})});
   camG.add(cyl(0.16,0.16,0.04,m,'x',-1.9,0,0));
   addPart('camshaft',[camG])}
  {const im=std(0x4da3ff,0.35,0.6),em=std(0xff8a3d,0.35,0.6);const a=[];
   CX.forEach((x,i)=>{[[-0.11,'i'],[0.11,'e']].forEach(([z,t])=>{[-0.085,0.085].forEach(dx=>{const g=new THREE.Group();const mt=t==='i'?im:em;
     const hd=cyl(0.055,0.055,0.016,mt,'y',0,0,0);const stem=cyl(0.012,0.012,0.24,mt,'y',0,0.12,0);g.add(hd);g.add(stem);g.position.set(x+dx,HB-0.01,z);
     valves.push({g,t,i});a.push(g)})})});
   addPart('valves',a)}
  /* ---- transmission internals (X-ray) ---- */
  function gear(r,w,n,m){const g=new THREE.Group();g.add(cyl(r,r,w,m,'x',0,0,0,40));for(let k=0;k<n;k++){const an=k/n*Math.PI*2,t=box(w,0.035,0.028,m,0,Math.cos(an)*(r+0.012),Math.sin(an)*(r+0.012));t.rotation.x=an;g.add(t)}return g}
  const impG=new THREE.Group(),turG=new THREE.Group();
  {const im=std(0xff8a3d,0.4,0.5),tu=std(0xffc94a,0.4,0.5),st=std(0x9aa1a9,0.4,0.6),fp=std(0x8d939b,0.4,0.7);
   const base=new THREE.Group();base.position.set(0.93,YC,0);
   base.add(cyl(0.34,0.34,0.015,fp,'x',-0.14,0,0));
   impG.add(cyl(0.34,0.34,0.03,im,'x',-0.1,0,0));turG.add(cyl(0.34,0.34,0.03,tu,'x',0.1,0,0));
   for(let k=0;k<16;k++){const an=k/16*Math.PI*2;
     const b1=box(0.07,0.2,0.012,im,-0.05,Math.cos(an)*0.22,Math.sin(an)*0.22);b1.rotation.x=an;impG.add(b1);
     const b2=box(0.07,0.2,0.012,tu,0.05,Math.cos(an+0.2)*0.22,Math.sin(an+0.2)*0.22);b2.rotation.x=an+0.2;turG.add(b2)}
   {const rg=gearG(0.55,0.03,64,std(0x9aa1a9,0.35,0.75));rg.position.x=-0.14;impG.add(rg)}
   base.add(cyl(0.1,0.1,0.04,st,'x',0,0,0));
   for(let k=0;k<8;k++){const an=k/8*Math.PI*2,b=box(0.03,0.06,0.01,st,0,Math.cos(an)*0.1,Math.sin(an)*0.1);b.rotation.x=an;base.add(b)}
   base.add(impG);base.add(turG);addPart('torqueConverter',[base])}
  const PRI={y:YC,z:0},SEC={y:0.38,z:-0.42},PXc=1.35;
  const sheaveGeo=dir=>{const g=new THREE.LatheGeometry([[0.045,0],[0.235,0.09],[0.24,0.105],[0.045,0.125]].map(([r,a])=>new THREE.Vector2(r,a)),40);g.rotateZ(dir>0?-Math.PI/2:Math.PI/2);return g};
  const priG=new THREE.Group(),secG=new THREE.Group(),sheaves=[];let beltMesh=null;
  {const pm=std(0xff8a3d,0.35,0.6,{side:THREE.DoubleSide}),sm=std(0x6fd46a,0.35,0.55,{side:THREE.DoubleSide}),sh=std(0x9aa1a9,0.35,0.75),bm=std(0xd5dae0,0.3,0.85);
   priG.position.set(PXc,PRI.y,PRI.z);secG.position.set(PXc,SEC.y,SEC.z);
   [[priG,pm,'p'],[secG,sm,'s']].forEach(([g,m,w])=>{[1,-1].forEach(dir=>{const sv=mesh(sheaveGeo(dir),m,0,0,0);
       for(let k=0;k<3;k++){const an=k/3*Math.PI*2,mk=box(0.012,0.1,0.03,sh,dir*0.127,Math.cos(an)*0.15,Math.sin(an)*0.15);mk.rotation.x=an;sv.add(mk)}
       g.add(sv);sheaves.push({m:sv,dir,w})});
     g.add(cyl(0.045,0.045,0.6,sh,'x',w==='p'?-0.15:0.08,0,0))});
   beltMesh=mesh(new THREE.BufferGeometry(),bm,PXc,0,0);beltMesh.scale.x=4;
   addPart('cvtPulleys',[priG,secG,beltMesh])}
  function beltGeo(rp,rs){const pts=[];[[PRI.z,PRI.y,rp],[SEC.z,SEC.y,rs]].forEach(([z,y,r])=>{for(let k=0;k<48;k++){const an=k/48*Math.PI*2;pts.push([z+Math.cos(an)*r,y+Math.sin(an)*r])}});
    const h=hull(pts);return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h.map(([z,y])=>new THREE.Vector3(0,y,z)),true,'centripetal'),160,0.02,6,true)}
  /* Sheaves move every frame (cheap); the belt tube is rebuilt at most every 100 ms so the drive sim doesn't allocate geometry each frame. */
  let lastI=-1,beltI=-1,beltT=-1e9;
  function setRatio(i){const rp=0.3/(1+i),rs=0.3-rp;
    if(Math.abs(i-lastI)>=0.002){lastI=i;for(const sv of sheaves){const r=sv.w==='p'?rp:rs;sv.m.position.x=sv.dir*Math.max(0.002,0.08-0.486*(r-0.045))}}
    const now=performance.now();if(Math.abs(i-beltI)<0.008||now-beltT<100)return;beltI=i;beltT=now;const old=beltMesh.geometry;beltMesh.geometry=beltGeo(rp,rs);old.dispose()}
  setRatio(2.5);
  const ringG=new THREE.Group(),pinG=new THREE.Group();
  {const g1=std(0x6fd46a,0.35,0.55),ca=std(0x9aa1a9,0.35,0.7);
   ringG.position.set(1.62,0,-0.75);ringG.add(gear(0.37,0.05,40,g1));ringG.add(cyl(0.13,0.13,0.22,ca,'x',0,0,0));
   ringG.add(cyl(0.02,0.02,0.3,ca,'z',0,0,0));[-1,1].forEach(sd=>ringG.add(cyl(0.05,0.035,0.05,ca,'z',0,0,sd*0.16)));
   pinG.position.set(1.62,SEC.y,SEC.z);pinG.add(gear(0.13,0.06,14,g1));
   addPart('finalDrive',[ringG,pinG])}
  /* fx: bores + chambers */
  {const bm=new THREE.MeshBasicMaterial({color:0x9fb3c8,transparent:true,opacity:0.12,depthWrite:false,side:THREE.DoubleSide});
   CX.forEach(x=>{fx.add(mesh(new THREE.CylinderGeometry(0.235,0.235,0.85,32,1,true),bm,x,0.62,0));
     const cm=new THREE.MeshStandardMaterial({color:0xff8a1e,emissive:0xff8a1e,emissiveIntensity:0.7,transparent:true,opacity:0.5,depthWrite:false});
     const c=mesh(new THREE.CylinderGeometry(0.212,0.212,1,28),cm,x,0.9,0);c.castShadow=false;chambers.push(c);fx.add(c)})}

  /* centers */
  const tmpB=new THREE.Box3();
  for(const id in partObj){tmpB.setFromObject(partObj[id].g);const c=new THREE.Vector3(),s=new THREE.Vector3();tmpB.getCenter(c);tmpB.getSize(s);partObj[id].c=c;partObj[id].r=s.length()/2}
  partObj.pistons.c.set(-0.55,0.7,0);
  [['torqueConverter',[0.93,0.15,0],0.45],['cvtPulleys',[1.35,0.27,-0.21],0.55],['finalDrive',[1.62,0.15,-0.65],0.5]].forEach(([id,c,r])=>{partObj[id].c.set(c[0],c[1],c[2]);partObj[id].r=r});
  [['wheels',[3.3,0,-0.75],1.5],['rearWheels',[3.3,0,-12.25],1.5],['rearSuspension',[0,0.2,-11.8],3],['steeringRack',[0,-0.25,-1.55],2.4],['absUnit',[2.45,0.55,-1.8],0.8],['strut',[2.75,0.9,-0.75],0.8],['driveshafts',[2.2,0,-0.75],1.0],['fans',[1.0,0.92,1.8],0.9]].forEach(([id,c,r])=>{partObj[id].c.set(c[0],c[1],c[2]);partObj[id].r=r});partObj.valves.c.set(-0.55,1.05,0);partObj.camshaft.c.set(-0.55,1.2,0);partObj.crankshaft.c.set(-0.55,0.15,0);

  const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
  return {renderer,scene,camera,controls,HOME,clusterCv,clusterTx,blower,blendDoor,recircDoor,evapMesh,lamps,wiperArms,brakePedal,accPedal,crumpleF,bags,srsM,beltM,dummyG,barrier,sun,carBody,frontPiv,rearGs,shoes,beamG,rSprings,swRot,rackBar,tieRods,partObj,pick,fx,pistons,rods,chambers,valves,sparks,crankG,camG,pulleys,fanBlades,wheelGs,altRot,acRot,acPist,catCore,sprays,tDisc,stArm,pinion,pads,bDia,mcPis,wpImp,tValve,opIn,opOut,flows:buildFlows(scene,CX),impG,turG,priG,secG,ringG,pinG,setRatio,ray,mouse,CX,YC,R,LR,HB,OFF};
}


/* ---------------- Flow particles ---------------- */
function buildFlows(scene,CX){
  const defs={
    air:{color:0x8fd3ff,speed:0.9,items:[{k:'main',pts:[[1.15,1.62,1.85],[1.17,1.42,1.3],[1.22,1.18,0.4],[1.3,1.12,-0.45],[1.6,1.15,-0.85],[1.08,1.12,-0.9],[1.0,1.02,-0.95],[0.71,0.76,-0.97],[0.3,0.75,-0.97],[-1.5,0.75,-0.97]]}].concat(CX.map(x=>({k:'run',dens:7,pts:[[x,0.8,-0.99],[x,1.17,-0.97],[x,1.24,-0.72],[x,1.1,-0.5],[x,1.02,-0.12],[x,0.85,0]]})))},
    fuel:{color:0xffa23a,speed:0.5,items:[{k:'main',dens:6,pts:[[0.9,-0.6,-9.55],...FUEL_LINE,[0.62,0.85,-1.3],[0.5,1.02,-0.62],[-1.6,1.02,-0.62]]}].concat(CX.map(x=>({k:'inj',dens:16,pts:[[x,1.02,-0.62],[x,0.95,-0.57],[x,0.85,-0.52]]})))},
    exhaust:{color:0xd8a070,speed:1.1,items:CX.map(x=>({k:'hdr',dens:7,pts:[[x,0.85,0],[x,1.0,0.3],[x,1.0,0.52],[x,0.95,0.68],[(x-0.5)/2,0.6,0.78],[-0.5,0.38,0.82]]})).concat([{k:'tail',dens:6,pts:[[-0.5,0.38,0.82],[-0.5,-0.2,0.84],[-0.45,-0.5,0.5],[-0.3,-0.55,-0.4],...EXH_PATH]}])},
    cabin:{color:0x8fd3ff,speed:0.9,size:0.03,items:Object.keys(CABIN_PATHS).map(k=>({k,dens:k==='main'?10:8,pts:CABIN_PATHS[k]}))},
    data:{color:0x22d3ee,speed:2.6,size:0.025,items:[{k:'a',dens:6,pts:CAN_PATH},{k:'b',dens:6,pts:CAN_PATH.slice().reverse()}]},
    brake:{color:0xff7aa8,speed:1.6,size:0.035,items:Object.keys(BRAKE_PATHS).map(k=>({k,dens:k[0]==='r'?4:12,pts:BRAKE_PATHS[k]}))},
    coolant:{color:0x4da3ff,speed:0.55,items:[
      {k:'eng',closed:1,pts:[[-1.8,0.8,0.12],[-1.5,0.45,0.48],[-0.5,0.55,0.5],[0.45,0.6,0.42],[0.55,1.1,0.3],[0.62,1.18,0.38],[0.3,1.12,0.1],[-1.0,1.1,0.0],[-1.7,1.0,0.05]]},
      {k:'rad',closed:1,pts:[[0.62,1.18,0.45],[0.95,1.52,0.95],[1.5,1.64,1.5],[2.25,1.6,1.93],[2.1,1.35,2.0],[0,1.1,2.0],[-2.1,0.5,2.0],[-2.27,0.32,1.92],[-2.1,0.1,1.5],[-1.5,-0.05,1.0],[-1.3,0.05,0.56],[-1.6,0.5,0.3],[-1.8,0.8,0.12],[-1.5,0.45,0.48],[-0.5,0.55,0.5],[0.45,0.6,0.42],[0.55,1.1,0.3]]}]},
    oil:{color:0xf0b429,speed:0.45,items:[{k:'loop',closed:1,pts:[[-0.5,-0.25,0.05],[-1.4,-0.22,0.05],[-1.75,0.05,0.05],[-1.8,0.15,0.1],[-1.6,0.2,0.5],[-1.25,0.2,0.62],[-1.1,0.25,0.35],[0.4,0.25,0.3],[0.55,0.9,0.42],[0.5,1.2,0.05],[-1.6,1.22,0.0],[-1.75,0.7,-0.35],[-1.2,-0.15,-0.3]]}]},
    electric:{color:0xfff36b,speed:1.8,size:0.022,items:[
      {k:'charge',pts:[[-1.82,1.0,0.62],[-1.6,1.45,0.95],[-0.5,1.6,1.35],[1.0,1.5,1.35],[1.7,1.38,1.15]]},
      {k:'feed',pts:[[2.2,1.38,1.15],[2.6,1.25,0.6],[2.64,1.2,0.1],[2.4,1.4,-0.8],[1.75,1.35,-1.9]]},
      {k:'crank',dens:14,pts:[[1.7,1.38,1.15],[1.5,1.3,1.0],[1.0,0.9,0.2],[0.62,0.62,-0.5],[0.5,0.5,-0.59]]}]}};
  const F={},dummy=new THREE.Object3D(),v=new THREE.Vector3();
  for(const key in defs){const d=defs[key];
    const items=d.items.map(it=>{const c=new THREE.CatmullRomCurve3(it.pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])),!!it.closed,'centripetal');const len=c.getLength();return {k:it.k,c,len,n:Math.max(3,Math.round(len*(it.dens||10))),on:true}});
    const total=items.reduce((a,i)=>a+i.n,0);
    const mat=new THREE.MeshBasicMaterial({color:d.color,transparent:true,opacity:0.95,depthTest:false,depthWrite:false});
    const im=new THREE.InstancedMesh(new THREE.SphereGeometry(d.size||0.03,8,6),mat,total);im.renderOrder=20;im.frustumCulled=false;im.visible=false;scene.add(im);
    F[key]={im,items,mat,speed:d.speed,t:0}}
  function update(key,dt,rate){const f=F[key];if(!f.im.visible)return;f.t+=dt*f.speed*rate;let i=0;
    for(const it of f.items)for(let k=0;k<it.n;k++){if(it.on){const u=(((k/it.n)+f.t/it.len)%1+1)%1;it.c.getPointAt(u,v);dummy.position.copy(v);dummy.scale.setScalar(1)}else dummy.scale.setScalar(0.0001);dummy.updateMatrix();f.im.setMatrixAt(i++,dummy.matrix)}
    f.im.instanceMatrix.needsUpdate=true}
  function setOn(key,k,on){F[key].items.forEach(it=>{if(it.k===k)it.on=on})}
  return {F,update,setOn};
}
