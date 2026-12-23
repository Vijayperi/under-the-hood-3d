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
/* ---------------- Shape helpers (no scene state) ---------------- */
/* Box with softened edges: same 24 vertices as a plain box, plus thin bevel faces that catch the light. */
function bevelBox(w,h,d){const b=Math.min(0.018,Math.min(w,h,d)*0.2),H=[w/2,h/2,d/2],pos=[],nor=[],uv=[],idx=[],id={};
  for(let a=0;a<3;a++)for(const s of[-1,1]){const p=(a+1)%3,q=(a+2)%3;
    for(const sp of[-1,1])for(const sq of[-1,1]){const v=[0,0,0],n=[0,0,0];v[a]=s*H[a];v[p]=sp*(H[p]-b);v[q]=sq*(H[q]-b);n[a]=s;const c=[0,0,0];c[a]=s;c[p]=sp;c[q]=sq;id[a+':'+c.join()]=pos.length/3;pos.push(...v);nor.push(...n);uv.push(v[p],v[q])}}
  const tri=(i,j,k)=>{const P=t=>new THREE.Vector3(pos[t*3],pos[t*3+1],pos[t*3+2]),A=P(i),B=P(j),C=P(k),n=B.clone().sub(A).cross(C.clone().sub(A));n.dot(A.add(B).add(C))>=0?idx.push(i,j,k):idx.push(i,k,j)};
  const quad=(i,j,k,l)=>{tri(i,j,k);tri(j,l,k)};
  for(let a=0;a<3;a++){const p=(a+1)%3,q=(a+2)%3,at=(f,sa,sp,sq)=>{const c=[0,0,0];c[a]=sa;c[p]=sp;c[q]=sq;return id[f+':'+c.join()]};
    for(const s of[-1,1])quad(at(a,s,-1,-1),at(a,s,1,-1),at(a,s,-1,1),at(a,s,1,1));                    // face
    for(const sp of[-1,1])for(const sq of[-1,1])quad(at(p,-1,sp,sq),at(p,1,sp,sq),at(q,-1,sp,sq),at(q,1,sp,sq))} // edge along a
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const c=[x,y,z].join();tri(id['0:'+c],id['1:'+c],id['2:'+c])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
/* Solid of revolution with crisp corners and smooth curves. uv01 maps the texture once round and once along instead of by size. */
function turnGeo(prof,seg,uv01){const n=prof.length-1,N=[],Ln=[];let rm=0,tot=0;
  for(let i=0;i<n;i++){const dr=prof[i+1][0]-prof[i][0],dy=prof[i+1][1]-prof[i][1],l=Math.hypot(dr,dy)||1e-9;N.push([dy/l,-dr/l]);Ln.push(l);tot+=l;rm=Math.max(rm,prof[i][0],prof[i+1][0])}
  const mix=(i,j)=>{if(i<0||j<0||i>=n||j>=n||N[i][0]*N[j][0]+N[i][1]*N[j][1]<0.6)return null;const a=N[i][0]*Ln[i]+N[j][0]*Ln[j],b=N[i][1]*Ln[i]+N[j][1]*Ln[j],l=Math.hypot(a,b)||1;return[a/l,b/l]};
  const pos=[],nor=[],uv=[],idx=[];let v=0;
  for(let i=0;i<n;i++){const na=mix(i-1,i)||N[i],nb=mix(i,i+1)||N[i],o=pos.length/3,A=prof[i],B=prof[i+1];
    for(let k=0;k<=seg;k++){const t=k/seg*Math.PI*2,c=Math.cos(t),s=Math.sin(t),u=uv01?k/seg:k/seg*Math.PI*2*rm;
      pos.push(A[0]*c,A[1],-A[0]*s,B[0]*c,B[1],-B[0]*s);nor.push(na[0]*c,na[1],-na[0]*s,nb[0]*c,nb[1],-nb[0]*s);uv.push(u,uv01?v/tot:v,u,uv01?(v+Ln[i])/tot:v+Ln[i])}
    v+=Ln[i];
    for(let k=0;k<seg;k++){const a=o+k*2;if(A[0]>1e-6)idx.push(a,a+2,a+1);if(B[0]>1e-6)idx.push(a+2,a+3,a+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
function mergeMeshes(list){let nv=0,ni=0;list.forEach(o=>{const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count});
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let vo=0,io=0;const v=new THREE.Vector3(),nm=new THREE.Matrix3();
  for(const o of list){o.updateMatrix();nm.getNormalMatrix(o.matrix);const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrix).toArray(pos,(vo+i)*3);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(nor,(vo+i)*3);if(u){uv[(vo+i)*2]=u.getX(i);uv[(vo+i)*2+1]=u.getY(i)}}
    const c=g.index?g.index.count:p.count;for(let i=0;i<c;i++)idx[io++]=vo+(g.index?g.index.getX(i):i);vo+=p.count;g.dispose()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(idx,1));
  const m=new THREE.Mesh(g,list[0].material);Object.assign(m.userData,list[0].userData);m.castShadow=m.receiveShadow=true;return m}
/* Small tiling normal maps, drawn at load from a height function instead of downloaded. */
function normalTex(w,h,height,k,rep){const H=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)H[y*w+x]=height(x/w,y/h);
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d'),im=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(H[y*w+(x+1)%w]-H[y*w+(x+w-1)%w])*k,dy=(H[((y+1)%h)*w+x]-H[((y+h-1)%h)*w+x])*k,l=Math.hypot(dx,dy,1),i=(y*w+x)*4;im.data[i]=(-dx/l*0.5+0.5)*255;im.data[i+1]=(dy/l*0.5+0.5)*255;im.data[i+2]=(1/l*0.5+0.5)*255;im.data[i+3]=255}
  c.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);t.anisotropy=4;return t}
function surfaceTextures(){const rnd=(x,y,s)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
  const noise=(u,v,nx,ny,s)=>{const x=u*nx,y=v*ny,x0=Math.floor(x),y0=Math.floor(y),f=t=>t*t*(3-2*t),a=f(x-x0),b=f(y-y0),q=(i,j)=>rnd((x0+i)%nx,(y0+j)%ny,s);return(q(0,0)*(1-a)+q(1,0)*a)*(1-b)+(q(0,1)*(1-a)+q(1,1)*a)*b};
  return{cast:normalTex(128,128,(u,v)=>noise(u,v,16,16,1)*0.5+noise(u,v,40,40,2)*0.6,1.5,[3.6,3.6]),
    grain:normalTex(128,128,(u,v)=>noise(u,v,56,56,3),1.6,[4.5,4.5]),
    floor:normalTex(128,128,(u,v)=>noise(u,v,12,12,6)+noise(u,v,50,50,7)*0.5,1.2,[22,22]),
    brush:normalTex(128,128,(u,v)=>noise(u,v,4,64,4)*0.8+noise(u,v,8,42,5)*0.4,1.2,[1.4,2.4])}}
/* Fin-and-tube core for the radiator and condenser. */
function finTex(rows,dark,light,tube){const cv=document.createElement('canvas');cv.width=128;cv.height=64;const c=cv.getContext('2d');c.fillStyle=dark;c.fillRect(0,0,128,64);c.strokeStyle=light;c.lineWidth=2;for(let i=0;i<8;i++){c.beginPath();c.moveTo(i*16,10);c.lineTo(i*16+8,54);c.lineTo(i*16+16,10);c.stroke()}c.fillStyle=tube;c.fillRect(0,0,128,10);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(0,2,128,2);
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(22,12*rows);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
/* Tread blocks, shoulder sipes and sidewall ribs. u runs round the tyre, v across it (sidewall, tread, sidewall). */
function tyreTexture(){return normalTex(64,256,(u,v)=>{const q=Math.abs(v-0.5)*2,side=v<0.5?0:0.5;if(q<0.42){const s=(u*3+side+q*0.5)%1;return q<0.16?((u*3+v*4)%1<0.1?0.25:1):(s<0.14?0:1)}if(q<0.52)return((u*6+side)%1)<0.16?0.3:1;return q>0.66&&q<0.69||q>0.86&&q<0.88?1.25:1},1.1,[24,1])}
/* Dark studio with soft light panels: what the metal reflects. */
function studioEnv(){const s=new THREE.Scene(),room=new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;void main(){float h=p.y;vec3 c=mix(vec3(.10,.105,.115),vec3(.34,.37,.42),smoothstep(-.1,.9,h));c=mix(c,vec3(.05,.047,.044),smoothstep(.0,-.5,h));gl_FragColor=vec4(c,1.);}'}));s.add(room);
  const panel=(w,h,c,k,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  panel(9,4,0xffffff,7,3,13,3);panel(5,5,0xfff4e4,5,-9,10,-3);panel(2,10,0xdfeaff,5,14,5,4);panel(2.2,9,0xe8f0ff,4,-13,4,7);panel(10,1.6,0xffffff,4,0,5,15);panel(10,1.4,0xcfdcf5,3,0,6,-15);return s}
/* ======================================================
   3D SCENE
   ====================================================== */
function build3D(){
  if(!window.THREE||!THREE.OrbitControls){$('#load').textContent='The 3D model couldn\'t load (the 3D library was blocked or offline). The lessons and part guides still work from the course menu.';return null}
  if(THREE.ColorManagement)THREE.ColorManagement.legacyMode=false;
  const view=$('#view');
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5)); // app.js adjusts this to the quality tier
  renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  view.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x0f1216);
  scene.fog=new THREE.Fog(0x0f1216,14,30);
  {const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(studioEnv(),0.03).texture;pm.dispose()}
  const camera=new THREE.PerspectiveCamera(38,1,0.1,80);
  const HOME={p:new THREE.Vector3(4.4,5.0,6.8),t:new THREE.Vector3(0,0.55,0)};
  camera.position.copy(HOME.p);
  const controls=new THREE.OrbitControls(camera,renderer.domElement);
  controls.target.copy(HOME.t);controls.enableDamping=true;controls.dampingFactor=0.09;controls.rotateSpeed=0.85;controls.panSpeed=0.9;controls.screenSpacePanning=true;
  controls.minDistance=1.6;controls.maxDistance=16;controls.maxPolarAngle=Math.PI*0.53;
  scene.add(new THREE.HemisphereLight(0xe4ecff,0x1c1712,0.3));
  const sun=new THREE.DirectionalLight(0xffffff,1.5);sun.position.set(4,9,5);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:25});sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.012;scene.add(sun);
  const fill=new THREE.DirectionalLight(0x9cc0ff,0.45);fill.position.set(-6,3,-4);scene.add(fill);

  /* helpers */
  const std=(c,r=0.6,m=0.1,x={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},x));
  /* Surface finishes. Textures are shared between parts; materials never are. Geometry UVs are in model units, so the grain has the same size everywhere. */
  const TX=surfaceTextures();
  const v2=k=>new THREE.Vector2(k,k);
  const cast=(c,r=0.5,m=0.75,x={})=>std(c,r,m,Object.assign({normalMap:TX.cast,normalScale:v2(0.17)},x));      // sand-cast aluminium or iron
  const plas=(c,r=0.6,x={})=>std(c,r,0,Object.assign({normalMap:TX.grain,normalScale:v2(0.16)},x));               // moulded plastic
  const steel=(c,r=0.3,m=0.95,x={})=>std(c,r,m,Object.assign({normalMap:TX.brush,normalScale:v2(0.09)},x));      // machined or pressed steel
  const rub=(c=0x121314,x={})=>std(c,0.85,0,Object.assign({normalMap:TX.grain,normalScale:v2(0.2)},x));           // rubber
  const zinc=()=>steel(0xc9ced4,0.32,0.9);
  const glass=(c,o)=>std(c,0.25,0,{transparent:true,opacity:o});
  const xs=o=>{o.traverse(m=>{if(m.isMesh)m.userData.xshell=true});return o};
  const inn=o=>{o.traverse(m=>{if(m.isMesh)m.userData.internal=true});return o};
  /* Gear with tapered teeth standing 0.03 proud of radius r; skip leaves a gap of missing teeth; big gears get lightening holes. */
  function gearG(r,w,n,m,skip=0,ht=0.03){const g=new THREE.Group(),P=[],st=Math.PI*2/n;for(let k=0;k<n;k++){const a=k*st;if(k>=n-skip){P.push([a-0.3*st,r],[a+0.3*st,r]);continue}P.push([a-0.36*st,r],[a-0.19*st,r+ht],[a+0.19*st,r+ht],[a+0.36*st,r])}
    const holes=[];if(r>0.3)for(let k=0;k<6;k++){const a=k*Math.PI/3;holes.push([Math.sin(a)*r*0.6,Math.cos(a)*r*0.6,r*0.15])}
    g.add(ext(P.map(([a,q])=>[Math.sin(a)*q,Math.cos(a)*q]),w,m,'x',0,0,0,{holes,bev:Math.min(0.006,w*0.2)}));return g}
  function mesh(g,m,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o}
  const box=(w,h,d,m,x,y,z)=>mesh(bevelBox(w,h,d),m,x,y,z);
  function rr(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;r=Math.min(r,w/2,h/2);s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
  function rbox(w,h,d,r,m,x,y,z){const b=Math.min(r*0.5,d*0.2,0.03);const g=new THREE.ExtrudeGeometry(rr(w-2*b,h-2*b,Math.max(0.002,r-b)),{depth:Math.max(0.002,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:6});g.center();return mesh(g,m,x,y,z)}
  function rtop(w,h,d,r,m,x,y,z){const o=rbox(w,d,h,r,m,x,y,z);o.rotation.x=Math.PI/2;return o}
  /* Solid of revolution about y from a [radius, y] profile drawn bottom centre -> out -> up -> top centre. Turned to lie along ax. */
  function turn(prof,m,ax,x,y,z,seg=32){const g=turnGeo(prof,seg);if(ax==='x')g.rotateZ(-Math.PI/2);else if(ax==='X')g.rotateZ(Math.PI/2);else if(ax==='z')g.rotateX(Math.PI/2);return mesh(g,m,x,y,z)}
  function cyl(rt,rb,h,m,ax,x,y,z,seg=28){const b=Math.min(0.014,Math.min(rt,rb)*0.18,h*0.22),k=h/2;return turn([[0,-k],[rb-b,-k],[rb,-k+b],[rt,k-b],[rt-b,k],[0,k]],m,ax==='x'?'X':ax,x,y,z,seg)}
  const hex=(r,h,m,ax,x,y,z)=>cyl(r,r,h,m,ax,x,y,z,6);
  const bolts=(m,ax,pts,r=0.028,h=0.03)=>pts.flatMap(p=>[hex(r,h,m,ax,p[0],p[1],p[2])]);
  const ringT=(R,r,m,ax,x,y,z,n=36)=>{const g=new THREE.TorusGeometry(R,r,8,n);if(ax==='x')g.rotateY(Math.PI/2);else if(ax==='y')g.rotateX(Math.PI/2);return mesh(g,m,x,y,z)};
  /* Polygon [a,b] extruded along an axis with a small bevel. ax 'x': a=z,b=y. 'z': a=x,b=y. 'y': a=x,b=z. holes: arrays of points or [cx,cy,r]. */
  function ext(pts,d,m,ax,x,y,z,{holes=[],round=0,bev=0.012}={}){const s=new THREE.Shape(),P=pts.map(p=>new THREE.Vector2(p[0],p[1]));
    if(round){P.forEach((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length],da=a.clone().sub(p),db=b.clone().sub(p),r=Math.min(round,da.length()/2.05,db.length()/2.05);const s1=p.clone().add(da.setLength(r)),s2=p.clone().add(db.setLength(r));if(i)s.lineTo(s1.x,s1.y);else s.moveTo(s1.x,s1.y);s.quadraticCurveTo(p.x,p.y,s2.x,s2.y)});s.closePath()}else s.setFromPoints(P);
    holes.forEach(h=>{const q=new THREE.Path();if(typeof h[0]==='number')q.absarc(h[0],h[1],h[2],0,Math.PI*2,true);else q.setFromPoints(h.map(p=>new THREE.Vector2(p[0],p[1])));s.holes.push(q)});
    const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(0.002,d-2*bev),bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:1,curveSegments:8});g.translate(0,0,-Math.max(0.002,d-2*bev)/2);
    if(ax==='x')g.rotateY(-Math.PI/2);else if(ax==='y')g.rotateX(Math.PI/2);return mesh(g,m,x,y,z)}
  const curveOf=pts=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,'catmullrom',0.3);
  function tubeGeo(c,seg,r,rad){const g=new THREE.TubeGeometry(c,seg,r,rad,false),u=g.attributes.uv,L=c.getLength(),W=Math.PI*2*r;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*L,u.getY(i)*W);return g}
  function tube(pts,r,m,seg=48,rad=10){return mesh(tubeGeo(curveOf(pts),seg,r,rad),m)}
  /* Corrugated hose or bellows: tube whose radius ripples n times. */
  function bellows(pts,r,m,n=8,amp=0.12,taper=1){const c=curveOf(pts),seg=n*4,rad=14,g=tubeGeo(c,seg,r,rad),p=g.attributes.position,v=new THREE.Vector3(),o=new THREE.Vector3();
    for(let j=0;j<=seg;j++){c.getPointAt(j/seg,o);const k=(1+amp*Math.cos(j/seg*n*Math.PI*2))*(1+(taper-1)*j/seg);for(let i=0;i<=rad;i++){const q=j*(rad+1)+i;v.fromBufferAttribute(p,q).sub(o).multiplyScalar(k).add(o);p.setXYZ(q,v.x,v.y,v.z)}}
    g.computeVertexNormals();return mesh(g,m)}
  /* Hose clamps: thin bands round a tube at fractions t along it. */
  function clamps(pts,r,m,ts){const c=curveOf(pts);return ts.map(t=>{const o=mesh(turnGeo([[r*0.96,-0.02],[r*1.1,-0.02],[r*1.1,0.02],[r*0.96,0.02]],20),m);o.position.copy(c.getPointAt(t));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),c.getTangentAt(t));return o})}
  /* Pressed-steel rail: rounded rectangular section w (across) by h, swept along a path. up fixes the section's h direction. */
  function rail(pts,w,h,m,seg=16,up=[0,1,0]){const c=curveOf(pts),U=new THREE.Vector3(...up),sec=[],b=Math.min(w,h)*0.22,hw=w/2,hh=h/2;[[hw,-hh+b],[hw,hh-b],[hw-b,hh],[-hw+b,hh],[-hw,hh-b],[-hw,-hh+b],[-hw+b,-hh],[hw-b,-hh]].forEach(q=>sec.push(q));
    const pos=[],uv=[],idx=[],n=sec.length,L=c.getLength(),s=new THREE.Vector3(),t=new THREE.Vector3(),p=new THREE.Vector3(),q=new THREE.Vector3();
    for(let j=0;j<=seg;j++){c.getPointAt(j/seg,p);c.getTangentAt(j/seg,t);s.crossVectors(t,U).normalize();const up2=new THREE.Vector3().crossVectors(s,t).normalize();
      for(let i=0;i<n;i++){q.copy(p).addScaledVector(s,sec[i][0]).addScaledVector(up2,sec[i][1]);pos.push(q.x,q.y,q.z);uv.push(j/seg*L,i*0.1)}}
    for(let j=0;j<seg;j++)for(let i=0;i<n;i++){const a=j*n+i,b2=j*n+(i+1)%n;idx.push(a,a+n,b2,b2,a+n,b2+n)}
    [0,seg].forEach((j,e)=>{const o=pos.length/3;for(let i=0;i<n;i++){const k=(j*n+i)*3;pos.push(pos[k],pos[k+1],pos[k+2]);uv.push(0,0)}for(let i=1;i<n-1;i++)e?idx.push(o,o+i+1,o+i):idx.push(o,o+i,o+i+1)});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m)}
  /* Printed label: a canvas drawn once on a thin plane. */
  function decal(w,h,draw,x={},px=256){const cv=document.createElement('canvas');cv.width=px;cv.height=Math.round(px*h/w);draw(cv.getContext('2d'),cv.width,cv.height);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
    const o=mesh(new THREE.PlaneGeometry(w,h),std(0xffffff,0.5,0,Object.assign({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-2},x)));o.userData.ns=true;return o}
  /* Flat belt following the hull of its pulleys: width w along x, thickness t. */
  function strapGeo(h,x,w,t,seg=160){const c=new THREE.CatmullRomCurve3(h.map(([z,y])=>new THREE.Vector3(x,y,z)),true,'centripetal'),L=c.getLength(),pos=[],nor=[],uv=[],idx=[],p=new THREE.Vector3(),T=new THREE.Vector3();
    for(let j=0;j<=seg;j++){c.getPointAt(j/seg,p);c.getTangentAt(j/seg,T);const ny=-T.z,nz=T.y; // in-plane normal
      [[-1,1,0,0],[1,1,0,0],[1,1,1,0],[1,-1,1,0],[1,-1,0,0],[-1,-1,0,0],[-1,-1,1,0],[-1,1,1,0]].forEach(([sx,so,side])=>{pos.push(p.x+sx*w/2,p.y+ny*so*t/2,p.z+nz*so*t/2);side?nor.push(sx,0,0):nor.push(0,ny*so,nz*so);uv.push(j/seg*L,sx*w/2)})}
    for(let j=0;j<seg;j++)[[0,1],[2,3],[4,5],[6,7]].forEach(([a,b])=>{const o=j*8;idx.push(o+a,o+b,o+a+8,o+b,o+b+8,o+a+8)});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
  /* Meshes that move, scale or hide on their own must be marked dyn(), so fuse() leaves them alone. */
  const dyn=o=>{o.userData.dyn=true;return o};
  function hull(Pt){Pt=Pt.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of Pt){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(let i=Pt.length-1;i>=0;i--){const p=Pt[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}up.pop();lo.pop();return lo.concat(up)}
  function loopPts(circles,r){const pts=[];circles.forEach(([z,y,rad])=>{for(let k=0;k<36;k++){const a=k/36*Math.PI*2;pts.push([z+Math.cos(a)*(rad+r),y+Math.sin(a)*(rad+r)])}});return hull(pts)}
  const loop=(circles,x,r,m,w=0.06)=>mesh(strapGeo(loopPts(circles,r),x,w,r*1.6),m);
  /* Merge still meshes that share a material and X-ray role, so a detailed part costs a few draw calls instead of dozens. */
  function fuse(list){const out=[],bins=new Map();
    for(const o of list){if(o.isGroup){const k=fuse(o.children.slice());o.clear();k.forEach(c=>o.add(c));out.push(o);continue}
      if(!o.isMesh||o.userData.dyn||o.userData.nopick||o.children.length){out.push(o);continue}
      const u=o.userData,key=o.material.uuid+(u.internal?'i':'')+(u.xshell?'x':'')+(u.ns?'n':'')+(u.box||'');if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o)}
    for(const b of bins.values())out.push(b.length>1?mergeMeshes(b):b[0]);return out}

  /* Out-of-focus parts are all drawn with this: unlit, faint face-on, a little brighter at the edges. */
  const ghostM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Color(0x9fb6d2)}},
    vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform vec3 c;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c,.012+.15*f*f*f);}'});
  const partObj={};const pick=[];
  /* Parts that differ between transmissions live in boxObjs[type]; useBox(type) puts one set into partObj and hides the rest.
     onBox(types, mesh) marks a single mesh that only some transmissions have (paddles, clutch pedal). */
  const boxObjs={};const onBox=(t,o)=>{o.traverse(m=>{m.userData.box=t});return o};
  function addPart(id,list,box){const g=new THREE.Group();fuse(list).forEach(o=>g.add(o));scene.add(g);const o={g,meshes:[]};
    g.traverse(m=>{if(m.isMesh){m.userData.part=id;m.userData.mat=m.material;m.userData.base={op:m.material.opacity,tr:m.material.transparent,em:m.material.emissive?m.material.emissive.clone():null,ei:m.material.emissiveIntensity};o.meshes.push(m)}});
    if(box)(boxObjs[box]=boxObjs[box]||{})[id]=o;else partObj[id]=o;return g}
  const decor=new THREE.Group();scene.add(decor);
  const fx=new THREE.Group();scene.add(fx);fx.visible=false;

  const bayM=[]; // bay frame meshes: app.js fades them when particular parts are in focus
  /* ground + bay frame */
  const gnd=mesh(new THREE.PlaneGeometry(90,90),std(0x23262b,0.85,0.05,{normalMap:TX.floor,normalScale:v2(0.25)}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-1.3;gnd.castShadow=false;decor.add(gnd);
  const grid=new THREE.GridHelper(90,60,0x2b3037,0x23272d);grid.position.y=-1.295;decor.add(grid);
  {const pt=cast(0x39424e,0.38,0.35,{normalScale:v2(0.06)}),sl=rub(),a=[];
   a.push(box(6.4,1.9,0.05,pt,0,0.6,-2.15));[-2.6,-0.9,0.9,2.4].forEach(x=>a.push(box(0.14,1.5,0.05,pt,x,0.55,-2.12)));a.push(box(5.9,0.1,0.06,pt,0,1.3,-2.12),box(6.4,0.08,0.22,pt,0,1.54,-2.08),box(6.2,0.05,0.07,sl,0,1.6,-2.05));
   [-1,1].forEach(sd=>{a.push(rail([[3.08*sd,1.44,-2.15],[3.12*sd,1.46,-0.6],[3.08*sd,1.45,1.2],[2.9*sd,1.5,2.25]],0.24,0.1,pt,20));for(let k=0;k<5;k++)a.push(hex(0.035,0.03,sl,'y',3.1*sd,1.52,-1.8+k*0.8))});
   const top=[[-3.0,1.62],[3.0,1.62],[3.0,1.72],[0.5,1.76],[-0.5,1.76],[-3.0,1.72]];a.push(ext(top,0.17,pt,'z',0,0,2.3,{round:0.05}));a.push(rbox(0.3,0.09,0.12,0.03,sl,0,1.79,2.3));
   fuse(a).forEach(o=>{decor.add(o);bayM.push(o)})}
  decor.traverse(m=>{if(m.isMesh)m.userData.decor=true});

  /* engine geometry constants */
  const CX=[-1.45,-0.85,-0.25,0.35],YC=0.15,R=0.18,LR=0.5,HB=0.98;
  const OFF=[0,Math.PI,Math.PI,0];

  /* ---- engine block ---- */
  {const m=cast(0x9298a0,0.48,0.7),st=zinc(),dk=cast(0x6d737b,0.6,0.7),a=[];
   a.push(ext([[-0.43,0.97],[0.43,0.97],[0.44,0.62],[0.55,0.47],[0.555,-0.04],[-0.555,-0.04],[-0.55,0.47],[-0.44,0.62]],2.58,m,'x',-0.55,0,0,{round:0.05}));
   a.push(box(2.6,0.06,1.02,m,-0.55,0.95,0),box(2.64,0.06,1.16,m,-0.55,-0.02,0),box(2.5,0.035,1.13,m,-0.55,0.46,0));
   CX.forEach(x=>[-1,1].forEach(q=>a.push(cyl(0.255,0.255,0.34,m,'y',x,0.79,0.24*q))));                       // cylinder barrels showing through the water jacket
   [-1.75,-1.15,-0.55,0.05,0.65].forEach(x=>[-1,1].forEach(q=>{a.push(box(0.045,0.44,0.05,m,x,0.22,0.565*q));a.push(cyl(0.035,0.035,0.9,m,'y',x,0.5,0.46*q,12))}));
   [-1,1].forEach(q=>{const r1=box(0.62,0.03,0.035,m,-0.85,0.22,0.565*q);r1.rotation.z=0.55;const r2=box(0.62,0.03,0.035,m,-0.25,0.22,0.565*q);r2.rotation.z=-0.55;a.push(r1,r2)});
   [-1.15,0.05].forEach(x=>a.push(cyl(0.085,0.085,0.03,st,'z',x+0.3,0.6,0.5)));                                    // core plugs
   for(let k=0;k<8;k++)[-1,1].forEach(q=>a.push(hex(0.026,0.03,st,'y',-1.72+k*0.335,0.02,0.565*q)));
   a.push(rbox(0.34,0.3,0.1,0.04,dk,-1.55,0.75,-0.5),...bolts(st,'z',[[-1.66,0.84,-0.56],[-1.44,0.84,-0.56],[-1.55,0.65,-0.56]]));  // mount pad
   a.push(rbox(0.04,1.0,1.12,0.05,m,0.76,0.42,0));
   addPart('engineBlock',a)}
  /* ---- oil pan ---- */
  {const m=cast(0x858c95,0.45,0.75),st=zinc(),a=[];
   a.push(box(2.5,0.045,1.08,m,-0.55,-0.075,-0.02),rbox(2.36,0.14,0.94,0.06,m,-0.55,-0.14,-0.02));
   a.push(ext([[-1.72,-0.13],[0.45,-0.13],[0.2,-0.22],[-0.05,-0.335],[-1.6,-0.335]],0.84,m,'z',0,0,-0.02,{round:0.05,bev:0.02}));
   for(let k=0;k<7;k++)a.push(box(0.022,0.17,0.88,m,-1.5+k*0.22,-0.235,-0.02));
   for(let k=0;k<8;k++)[-1,1].forEach(q=>a.push(hex(0.026,0.03,st,'y',-1.7+k*0.33,-0.11,-0.02+0.52*q)));
   a.push(cyl(0.055,0.055,0.02,st,'y',-0.2,-0.34,0.1),hex(0.04,0.045,st,'y',-0.2,-0.365,0.1));addPart('oilPan',a)}
  /* ---- head ---- */
  {const m=cast(0xadb3ba,0.42,0.75),st=zinc(),gk=std(0x33373c,0.6,0.5),dk=cast(0x74797f,0.6,0.7),a=[];
   a.push(box(2.56,0.02,1.03,gk,-0.55,0.985,0),ext([[-0.5,1.0],[0.5,1.0],[0.5,1.17],[0.43,1.33],[-0.43,1.33],[-0.5,1.17]],2.5,m,'x',-0.55,0,0,{round:0.04}));
   CX.forEach(x=>{a.push(rbox(0.32,0.2,0.07,0.06,m,x,1.04,0.5),cyl(0.09,0.09,0.03,dk,'z',x,1.04,0.53),rbox(0.34,0.2,0.07,0.06,m,x,1.1,-0.5));
     a.push(...bolts(st,'z',[[x-0.13,1.1,0.54],[x+0.13,0.98,0.54]],0.022));a.push(box(0.03,0.26,0.05,m,x+0.3,1.14,0.49),box(0.03,0.26,0.05,m,x+0.3,1.14,-0.49))});
   a.push(rbox(0.12,0.24,0.34,0.05,m,0.72,1.16,0.2),cyl(0.1,0.1,0.05,m,'x',0.73,1.18,-0.22),...bolts(st,'x',[[0.77,1.25,-0.15],[0.77,1.1,-0.3]],0.022));
   a.push(cyl(0.06,0.06,0.16,dk,'z',-1.55,1.12,-0.55),rbox(0.12,0.1,0.08,0.02,plas(0x2a2d31),-1.55,1.12,-0.65));     // VTEC solenoid
   addPart('cylinderHead',a)}
  /* ---- valve cover ---- */
  {const m=plas(0x24272c,0.45,{metalness:0.1,normalScale:v2(0.22)}),st=zinc(),sl=rub(0x0f1011),a=[];
   a.push(box(2.46,0.025,0.92,sl,-0.55,1.335,0),box(2.5,0.04,0.94,m,-0.55,1.36,0));
   a.push(ext([[-0.42,1.36],[0.42,1.36],[0.4,1.45],[0.3,1.505],[-0.3,1.505],[-0.4,1.45]],2.38,m,'x',-0.55,0,0,{round:0.06,bev:0.03}));
   a.push(rtop(2.05,0.045,0.24,0.08,m,-0.55,1.515,0));                                                              // raised rail the coils sit in
   for(let k=0;k<9;k++)[-1,1].forEach(q=>a.push(box(0.028,0.02,0.17,m,-1.45+k*0.225,1.51,0.21*q)));
   [-1.68,-1.05,-0.45,0.15,0.6].forEach(x=>[-1,1].forEach(q=>a.push(cyl(0.05,0.055,0.06,m,'y',x,1.385,0.435*q,14),hex(0.028,0.04,st,'y',x,1.42,0.435*q))));
   a.push(cyl(0.05,0.05,0.12,m,'y',0.45,1.54,-0.26),tube([[0.45,1.58,-0.26],[0.47,1.66,-0.36],[0.5,1.5,-0.62],[0.4,1.0,-0.86]],0.032,sl,20,8));   // breather hose
   a.push(cyl(0.11,0.11,0.05,m,'y',-1.55,1.49,-0.25));
   const bd=decal(0.62,0.15,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#d9dde2';c.font='italic 800 '+h*0.72+'px "Barlow Condensed",Arial Narrow,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('i-VTEC',w/2,h*0.54)},{metalness:0.6,roughness:0.35});bd.rotation.x=-Math.PI/2;bd.position.set(-0.55,1.5215,0.305);a.push(bd);
   addPart('valveCover',a)}
  /* ---- oil cap ---- */
  {const y=plas(0xf2c01c,0.45),a=[turn([[0,-0.03],[0.085,-0.03],[0.09,-0.02],[0.09,0.015],[0.078,0.03],[0,0.03]],y,'y',-1.55,1.545,-0.25),rbox(0.13,0.035,0.035,0.012,y,-1.55,1.585,-0.25)];
   for(let k=0;k<14;k++){const an=k/14*Math.PI*2,b=box(0.014,0.04,0.014,y,-1.55+Math.cos(an)*0.089,1.542,-0.25+Math.sin(an)*0.089);b.rotation.y=-an;a.push(b)}addPart('oilCap',a)}
  /* ---- dipstick ---- */
  {const y=plas(0xf2c01c,0.45),t=ringT(0.055,0.014,y,'z',0.62,1.2,0.6,24),k=steel(0x9aa0a7);
   addPart('dipstick',[t,cyl(0.022,0.026,0.07,y,'y',0.62,1.115,0.6,14),tube([[0.62,1.1,0.6],[0.61,0.9,0.6],[0.58,0.4,0.57]],0.014,k,16,8),box(0.05,0.03,0.05,k,0.61,0.82,0.58)])}
  /* ---- ignition coils (+ internal plugs & sparks) ---- */
  const sparks=[];
  {const d=plas(0x17181b,0.5),cn=plas(0x6a7078,0.5),cer=std(0xf2f0ea,0.18,0),met=zinc(),a=[];
   CX.forEach(x=>{a.push(rbox(0.15,0.11,0.2,0.03,d,x,1.585,-0.03),rbox(0.1,0.07,0.16,0.02,d,x,1.572,0.13),cyl(0.055,0.06,0.06,d,'y',x,1.53,-0.03),box(0.085,0.055,0.08,cn,x,1.6,0.22),hex(0.02,0.03,met,'y',x+0.052,1.612,0.12));
     for(let k=0;k<3;k++)a.push(box(0.12,0.012,0.016,d,x,1.643,-0.09+k*0.05));
     a.push(inn(turn([[0,0],[0.016,0],[0.016,0.02],[0.032,0.03],[0.032,0.075],[0.026,0.08],[0.022,0.09],[0.026,0.1],[0.022,0.11],[0.026,0.12],[0.02,0.13],[0.016,0.2],[0,0.2]],cer,'y',x,1.03,0,16)));
     a.push(inn(hex(0.036,0.05,met,'y',x,1.07,0)),inn(cyl(0.02,0.02,0.06,met,'y',x,1.0,0,14)));
     const sp=new THREE.Mesh(new THREE.SphereGeometry(0.05,14,10),new THREE.MeshBasicMaterial({color:0xfff29a,transparent:true,opacity:0.95}));
     sp.position.set(x,0.955,0);sp.userData.internal=true;sp.userData.nopick=true;sparks.push(sp);a.push(sp)});
   a.push(tube([[-1.62,1.6,0.3],[-0.5,1.615,0.31],[0.5,1.6,0.3],[0.68,1.5,0.1],[0.72,1.35,-0.3]],0.026,d,28,8));CX.forEach(x=>a.push(tube([[x,1.6,0.25],[x+0.01,1.61,0.31]],0.014,d,4,6)));
   addPart('ignitionCoils',a)}
  /* ---- timing chain & cover ---- */
  {const m=cast(0xa4aab1,0.45,0.75),st=zinc(),ch=steel(0x7c828a,0.35,0.9),a=[];
   a.push(ext([[-0.46,-0.05],[0.46,-0.05],[0.5,0.3],[0.4,0.75],[0.45,1.1],[0.36,1.32],[-0.36,1.32],[-0.45,1.1],[-0.4,0.75],[-0.5,0.3]],0.075,m,'x',-1.9,0,0,{round:0.08}));
   a.push(cyl(0.17,0.2,0.04,m,'x',-1.945,YC,0),ringT(0.12,0.012,st,'x',-1.965,YC,0),cyl(0.2,0.22,0.03,m,'x',-1.94,1.17,0));
   [[0.2,0.52,0.5],[-0.2,0.52,-0.5],[0,0.75,0]].forEach(([z,y,r])=>{const b=box(0.03,0.62,0.022,m,-1.945,y,z);b.rotation.x=r;a.push(b)});
   [[0.44,0],[-0.44,0],[0.46,0.35],[-0.46,0.35],[0.38,0.75],[-0.38,0.75],[0.42,1.1],[-0.42,1.1],[0.2,1.29],[-0.2,1.29]].forEach(([z,y])=>a.push(hex(0.026,0.035,st,'x',-1.945,y,z)));
   const C2=[[0,YC,0.09],[0,1.2,0.16]];const lp=loop(C2,-1.9,0.014,ch,0.03);a.push(inn(lp));
   {const h=new THREE.CatmullRomCurve3(loopPts(C2,0.014).map(([z,y])=>new THREE.Vector3(-1.9,y,z)),true,'centripetal');for(let k=0;k<56;k++){const p=h.getPointAt(k/56);a.push(inn(cyl(0.012,0.012,0.045,ch,'x',p.x,p.y,p.z,6)))}}
   a.push(inn(cyl(0.09,0.09,0.03,ch,'x',-1.9,YC,0)));
   {const gd=plas(0x3a3225,0.5);a.push(inn(tube([[-1.9,0.3,0.155],[-1.9,0.7,0.19],[-1.9,1.05,0.2]],0.016,gd,10,6)))}
   addPart('timingChain',a)}
  /* ---- drive belt & pulleys ---- */
  const pulleys=[];
  {const pm=steel(0x9aa1a9,0.32,0.9),blt=rub(0x151617),mk=std(0xd8261d,0.5,0.1),a=[];
   const P5=[[0,YC,0.2],[0.12,0.8,0.11],[0.62,1.0,0.1],[0.7,0.22,0.14],[-0.3,0.55,0.07]];
   P5.forEach(([z,y,r])=>{const p=new THREE.Group();p.position.set(-2.02,y,z);const g=[],d=0.008;
     const pr=[[0,-0.035],[r-d,-0.035],[r,-0.03]];for(let k=0;k<4;k++){const y0=-0.026+k*0.013;pr.push([r-d,y0+0.0065],[r,y0+0.013])}pr.push([r-d,0.035],[r*0.8,0.035],[r*0.72,0.012],[r*0.38,0.012],[r*0.34,0.04],[0,0.04]);
     g.push(turn(pr,pm,'X',0,0,0,40));                                                                              // 'X': dished face looks outwards (-x)
     g.push(hex(Math.min(0.04,r*0.3),0.03,pm,'x',-0.05,0,0));
     if(r>0.09)for(let k=0;k<5;k++){const an=(k+0.5)/5*Math.PI*2;g.push(cyl(r*0.11,r*0.11,0.008,blt,'x',-0.013,Math.cos(an)*r*0.56,Math.sin(an)*r*0.56,12))}
     g.push(box(0.012,r*0.28,0.022,mk,-0.036,r*0.86,0));g.forEach(o=>p.add(o));pulleys.push({m:p,r});a.push(p)});
   a.push(loop(P5,-2.02,0.012,blt));a.push(box(0.05,0.3,0.1,cast(0x868c94),-1.97,0.47,-0.25));addPart('accessoryBelt',a)}
  /* ---- alternator ---- */
  const altRot=new THREE.Group();
  {const m=cast(0xbdc2c8,0.38,0.8),lam=steel(0x70767e,0.45,0.85),vent=std(0x101113,0.9,0),cu=std(0xc87533,0.35,0.85),ro=steel(0x5b6168,0.45,0.8),st=zinc(),a=[];
   const X=-1.82,Y=1.0,Z=0.62;
   a.push(xs(turn([[0,-0.16],[0.1,-0.16],[0.16,-0.145],[0.19,-0.1],[0.195,-0.055],[0,-0.055]],m,'x',X,Y,Z)),xs(cyl(0.183,0.183,0.12,lam,'x',X,Y,Z,36)),xs(turn([[0,0.055],[0.195,0.055],[0.19,0.1],[0.165,0.15],[0.12,0.17],[0,0.17]],m,'x',X,Y,Z)));
   for(let k=0;k<14;k++){const an=k/14*Math.PI*2;[-0.115,0.12].forEach(dx=>{const b=box(0.05,0.05,0.018,vent,X+dx,Y+Math.cos(an)*0.176,Z+Math.sin(an)*0.176);b.rotation.x=an;b.userData.ns=true;a.push(xs(b))})}
   for(let k=0;k<4;k++){const an=k/4*Math.PI*2+0.4;a.push(cyl(0.013,0.013,0.3,st,'x',X,Y+Math.cos(an)*0.192,Z+Math.sin(an)*0.192,10))}
   a.push(ext([[Z-0.05,Y-0.16],[Z+0.05,Y-0.16],[Z+0.04,Y-0.31],[Z-0.04,Y-0.31]],0.07,m,'x',X-0.08,0,0,{round:0.03,holes:[[Z,Y-0.27,0.018]]}),rbox(0.05,0.16,0.09,0.02,m,X-0.08,Y+0.22,Z-0.04));
   a.push(cyl(0.022,0.022,0.06,st,'x',X+0.2,Y+0.08,Z,10),rbox(0.05,0.07,0.08,0.012,plas(0x222529),X+0.19,Y-0.06,Z+0.02));
   a.push(inn(ringT(0.15,0.03,cu,'x',X,Y,Z,24)));for(let k=0;k<18;k++){const an=k/18*Math.PI*2,b=box(0.17,0.022,0.02,cu,X,Y+Math.cos(an)*0.15,Z+Math.sin(an)*0.15);b.rotation.x=an;a.push(inn(b))}
   altRot.position.set(X,Y,Z);for(let k=0;k<6;k++){const an=k/6*Math.PI*2,c=box(0.2,0.05,0.05,ro,0,Math.cos(an)*0.085,Math.sin(an)*0.085);c.rotation.x=an;c.rotation.z=k%2?0.12:-0.12;altRot.add(c)}
   altRot.add(cyl(0.045,0.045,0.26,cu,'x',0,0,0),cyl(0.02,0.02,0.36,ro,'x',0,0,0));a.push(inn(altRot));addPart('alternator',a)}
  /* ---- AC compressor + condenser ---- */
  const acRot=new THREE.Group(),acPist=[];
  {const m=cast(0xa7adb4,0.4,0.8),st=zinc(),bk=plas(0x202327),sw2=steel(0x8a9099),a=[];const X=-1.75,Y=0.22,Z=0.7;
   a.push(xs(turn([[0,-0.21],[0.115,-0.21],[0.14,-0.19],[0.142,-0.06],[0.152,-0.055],[0.152,-0.035],[0.142,-0.03],[0.142,0.06],[0.152,0.065],[0.152,0.085],[0.142,0.09],[0.14,0.18],[0.11,0.215],[0,0.215]],m,'x',X,Y,Z)));
   for(let k=0;k<5;k++){const an=k/5*Math.PI*2+0.3;a.push(xs(cyl(0.014,0.014,0.42,st,'x',X,Y+Math.cos(an)*0.15,Z+Math.sin(an)*0.15,8)))}
   a.push(xs(rbox(0.16,0.07,0.12,0.02,m,X+0.1,Y+0.155,Z)),cyl(0.03,0.03,0.05,st,'y',X+0.06,Y+0.21,Z,12),cyl(0.03,0.03,0.05,st,'y',X+0.14,Y+0.21,Z,12));
   [-1,1].forEach(q=>a.push(xs(box(0.3,0.05,0.07,m,X,Y+0.1*q,Z-0.14))));
   a.push(turn([[0,-0.018],[0.1,-0.018],[0.115,-0.01],[0.115,0.01],[0,0.01]],bk,'X',-1.98,Y,Z,28));for(let k=0;k<3;k++){const an=k/3*Math.PI*2,b=box(0.012,0.09,0.035,st,-2.055,Y+Math.cos(an)*0.05,Z+Math.sin(an)*0.05);b.rotation.x=an;a.push(b)}
   const sw=cyl(0.11,0.11,0.02,sw2,'x',0,0,0);sw.rotation.z=0.45;acRot.position.set(-1.8,0.22,0.7);acRot.add(sw);acRot.add(cyl(0.02,0.02,0.36,sw2,'x',0.05,0,0));a.push(inn(acRot));
   const pmat=steel(0xd9dde2,0.25);for(let k=0;k<3;k++){const an=k/3*Math.PI*2,p=dyn(cyl(0.028,0.028,0.09,pmat,'x',-1.66,0.22+Math.cos(an)*0.075,0.7+Math.sin(an)*0.075));p.userData.an=an;acPist.push(p);a.push(inn(p))}
   const al=steel(0xaeb4bb,0.4,0.85),fin=std(0x8d949c,0.5,0.7,{map:finTex(1,'#6e757e','#a9b0b8','#4b5159'),normalMap:null});const cw=mesh(new THREE.BoxGeometry(4.1,1.06,0.035),fin,0,0.9,2.13);a.push(cw);
   for(let k=0;k<12;k++)a.push(box(4.12,0.018,0.05,al,0,0.42+k*0.0873,2.13));[-1,1].forEach(q=>a.push(cyl(0.045,0.045,1.14,al,'y',2.09*q,0.9,2.13)));a.push(cyl(0.05,0.05,0.8,al,'y',-2.2,0.85,2.17));
   a.push(tube([[-1.69,0.45,0.7],[-1.7,0.62,0.95],[-1.9,0.7,1.45],[-2.06,0.95,2.08]],0.026,al,28,8),tube([[-1.61,0.45,0.7],[-1.58,0.55,0.95],[-1.8,0.5,1.5],[-2.1,0.5,2.08]],0.018,al,28,8));
   addPart('acCompressor',a)}
  /* ---- exhaust manifold + heat shield ---- */
  {const sh=steel(0xc8cbcf,0.36,0.95),pm=cast(0x7a6354,0.55,0.75),st=steel(0x8f7a62,0.45),a=[];
   const arc=[];for(let k=0;k<=26;k++){const t=k/26,an=-1.15+t*2.3;arc.push([0.5+Math.cos(an)*0.3,0.88+Math.sin(an)*0.31])}const inn2=arc.map(([z,y])=>[0.5+(z-0.5)*0.93,0.88+(y-0.88)*0.93]).reverse();
   a.push(ext(arc.concat(inn2),1.9,sh,'x',-0.5,0,0,{bev:0}));
   [-0.75,-0.4,0,0.4,0.75].forEach(t=>a.push(cyl(0.013,0.013,1.72,sh,'x',-0.5,0.88+Math.sin(t)*0.308,0.5+Math.cos(t)*0.302,8)));
   [[-1.3,0.62],[0.3,0.62],[-1.3,-0.62],[0.3,-0.62]].forEach(([x,t])=>{const b=hex(0.032,0.03,st,'z',x,0.88+Math.sin(t)*0.31,0.5+Math.cos(t)*0.315);b.rotation.x=-t;a.push(b)});
   CX.forEach(x=>{a.push(tube([[x,1.03,0.52],[x,0.98,0.66],[(x-0.5)/2,0.6,0.72],[-0.5,0.38,0.82]],0.056,pm,20,10),ext([[-0.14,-0.09],[0.14,-0.09],[0.14,0.09],[-0.14,0.09]],0.035,pm,'z',x,1.03,0.545,{round:0.05}));});
   a.push(turn([[0,-0.1],[0.1,-0.1],[0.12,-0.06],[0.09,0.08],[0,0.08]],pm,'y',-0.5,0.39,0.82,20));
   addPart('exhaustManifold',a)}
  /* ---- catalytic converter + pipe ---- */
  let catCore=null;
  {const cm=steel(0xb39f83,0.36,0.95),pp=steel(0x73706c,0.45,0.85),st=zinc();const c=xs(turn([[0,-0.33],[0.075,-0.33],[0.08,-0.29],[0.165,-0.21],[0.172,-0.19],[0.172,0.19],[0.165,0.21],[0.09,0.28],[0.085,0.31],[0,0.31]],cm,'y',-0.5,0.08,0.86,36));c.rotation.x=0.15;
   const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.fillStyle='#e8dcc4';g.fillRect(0,0,64,64);g.strokeStyle='#8a7a5e';g.lineWidth=2;for(let i=0;i<=64;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,64);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(64,i);g.stroke()}
   const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(10,5);tx.encoding=THREE.sRGBEncoding;
   catCore=inn(mesh(new THREE.CylinderGeometry(0.15,0.15,0.36,32),std(0xffffff,0.8,0.05,{map:tx,emissive:0xff5a00,emissiveIntensity:0}),-0.5,0.08,0.86));catCore.rotation.x=0.15;
   const bands=[-0.13,0,0.13].map(d=>{const r=ringT(0.173,0.008,cm,'y',-0.5,0.08+d,0.86+d*0.15);r.rotation.x=0.15;return xs(r)});
   const P1=[[-0.5,-0.22,0.82],[-0.47,-0.48,0.56],[-0.3,-0.56,-0.4],[-0.2,-0.58,-2.7]];
   addPart('catConverter',[c,catCore,...bands,tube(P1,0.06,pp,40),bellows([[-0.4,-0.535,0.1],[-0.34,-0.555,-0.2]],0.085,pp,7,0.1),ext([[-0.13,-0.05],[0.13,-0.05],[0.13,0.05],[-0.13,0.05]],0.03,pp,'z',-0.22,-0.58,-1.9,{round:0.05}),...bolts(st,'z',[[-0.32,-0.58,-1.88],[-0.12,-0.58,-1.88]],0.022,0.07)])}
  /* ---- intake manifold ---- */
  {const m=plas(0x2b2e33,0.5),st=zinc(),a=[];
   a.push(turn([[0,-1.05],[0.13,-1.05],[0.165,-1.01],[0.17,1.0],[0.14,1.05],[0,1.05]],m,'x',-0.55,0.76,-0.97,28));
   for(let k=0;k<9;k++)a.push(ringT(0.171,0.01,m,'x',-1.43+k*0.22,0.76,-0.97,24));
   CX.forEach(x=>{a.push(tube([[x,0.8,-1.08],[x,1.08,-1.1],[x,1.25,-0.94],[x,1.25,-0.72],[x,1.12,-0.52]],0.075,m,26,14));[[1.0,-1.115],[1.215,-1.02]].forEach(([y,z])=>{const r=ringT(0.079,0.009,m,'y',x,y,z,20);r.rotation.x=y>1.1?0.9:0.05;a.push(r)});a.push(ext([[-0.16,-0.1],[0.16,-0.1],[0.16,0.1],[-0.16,0.1]],0.045,m,'z',x,1.1,-0.535,{round:0.06}),...bolts(st,'z',[[x-0.13,1.17,-0.57],[x+0.13,1.03,-0.57]],0.022))});
   [-1.15,-0.55,0.05].forEach(x=>a.push(box(0.36,0.025,0.05,m,x,1.2,-0.98)));a.push(rbox(0.05,0.3,0.3,0.05,m,0.5,0.76,-0.97));
   addPart('intakeManifold',a)}
  /* ---- fuel rail & injectors ---- */
  const sprays=[];
  {const m=steel(0xc9ced4,0.28),inj=plas(0x2f3237,0.5),cn=plas(0x7a5a2c,0.55),bz=steel(0xb59a63,0.35),a=[box(2.1,0.06,0.055,m,-0.55,1.025,-0.62),cyl(0.045,0.045,0.05,m,'x',-1.62,1.025,-0.62),cyl(0.05,0.05,0.09,m,'x',0.5,1.025,-0.62)];
   CX.forEach(x=>{const j=turn([[0,-0.07],[0.014,-0.07],[0.016,-0.03],[0.03,-0.025],[0.03,0.02],[0.022,0.03],[0.022,0.05],[0.03,0.055],[0.03,0.07],[0,0.07]],inj,'y',x,0.95,-0.57,16);j.rotation.x=-0.35;const k=box(0.045,0.05,0.07,cn,x,0.965,-0.635);k.rotation.x=-0.35;const t=cyl(0.017,0.013,0.03,bz,'y',x,0.89,-0.549,12);t.rotation.x=-0.35;a.push(j,k,t,box(0.05,0.03,0.09,m,x+0.12,1.03,-0.6));
     const cg=new THREE.ConeGeometry(0.045,0.16,16,1,true);cg.translate(0,-0.08,0);
     const sp=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:0xffa23a,transparent:true,opacity:0.6,side:THREE.DoubleSide,depthWrite:false}));sp.position.set(x,0.888,-0.548);sp.rotation.x=-0.35;sp.userData.internal=true;sp.userData.nopick=true;sprays.push(sp);a.push(sp)});
   a.push(tube([[0.5,1.02,-0.62],[0.62,0.85,-1.3],[0.55,0.45,-2.08]],0.016,m,24,8));addPart('fuelRail',a)}
  /* ---- throttle body ---- */
  let tDisc=null;
  {const m=cast(0xb9bfc6,0.36,0.8),bk=plas(0x24272b),st=zinc();tDisc=dyn(inn(cyl(0.1,0.1,0.012,steel(0xffd23f,0.3,0.6),'x',0.62,0.76,-0.97)));
   addPart('throttleBody',[xs(turn([[0.1,-0.09],[0.125,-0.09],[0.125,0.05],[0.112,0.055],[0.112,0.08],[0.12,0.085],[0.12,0.095],[0.1,0.095],[0.1,-0.09]],m,'x',0.62,0.76,-0.97)),xs(ext([[-1.12,0.61],[-0.82,0.61],[-0.82,0.91],[-1.12,0.91]],0.03,m,'x',0.545,0,0,{round:0.05,holes:[[-0.97,0.76,0.1]]})),
     ...bolts(st,'x',[[0.565,0.64,-1.09],[0.565,0.64,-0.85],[0.565,0.88,-1.09],[0.565,0.88,-0.85]],0.02),rbox(0.13,0.11,0.2,0.03,bk,0.63,0.91,-0.97),cyl(0.045,0.045,0.12,m,'x',0.64,0.9,-1.09),box(0.06,0.06,0.06,bk,0.72,0.92,-0.9),tDisc,inn(cyl(0.008,0.008,0.24,steel(0x9aa1a9),'z',0.62,0.76,-0.97))])}
  /* ---- air box + duct ---- */
  {const m=plas(0x25282c,0.55),r=rub(0x18191a),st=zinc(),a=[];
   a.push(rtop(1.24,0.24,1.04,0.12,m,1.65,1.075,-0.95),rtop(1.26,0.2,1.06,0.12,m,1.65,1.3,-0.95),rtop(1.34,0.035,1.14,0.13,m,1.65,1.197,-0.95));
   for(let k=0;k<6;k++)a.push(box(0.03,0.025,0.8,m,1.2+k*0.18,1.408,-0.95));for(let k=0;k<6;k++)a.push(box(0.03,0.2,0.03,m,1.2+k*0.18,1.07,-0.42));
   [[1.25,-0.38],[2.05,-0.38]].forEach(([x,z])=>a.push(rbox(0.07,0.17,0.03,0.012,st,x,1.2,z)));[-1.2,-0.7].forEach(z=>a.push(rbox(0.03,0.17,0.07,0.012,st,2.325,1.2,z)));
   const D1=[[0.71,0.76,-0.97],[0.88,0.84,-0.98],[1.0,1.02,-0.95],[1.08,1.14,-0.9]];a.push(bellows(D1,0.105,r,9,0.07),...clamps(D1,0.112,st,[0.04]));
   a.push(tube([[1.25,1.15,-0.42],[1.22,1.18,0.4],[1.17,1.42,1.3],[1.15,1.6,1.85]],0.075,m,30,14),rbox(0.4,0.1,0.22,0.04,m,1.15,1.63,1.93));
   const lb=decal(0.4,0.13,(c,w,h)=>{c.fillStyle='#d9d4c4';c.fillRect(0,0,w,h);c.fillStyle='#222';c.font='700 '+h*0.34+'px Barlow,Arial,sans-serif';c.fillText('AIR FILTER',w*0.06,h*0.42);c.fillRect(w*0.06,h*0.58,w*0.6,h*0.07);c.fillRect(w*0.06,h*0.74,w*0.45,h*0.07)});lb.rotation.x=-Math.PI/2;lb.position.set(2.0,1.424,-0.62);a.push(lb);
   addPart('airBox',a)}
  /* ---- battery ---- */
  {const m=plas(0x1f2226,0.5),lid=plas(0x34393f,0.5),tr=plas(0x111214,0.7),pbm=steel(0xa6abb1,0.4,0.85),red=plas(0xc4231a,0.45),st=zinc(),a=[xs(rbox(0.8,0.5,0.7,0.04,m,1.95,1.0,0.95)),xs(rbox(0.82,0.07,0.72,0.03,lid,1.95,1.285,0.95)),box(0.94,0.06,0.84,tr,1.95,0.72,0.95),box(0.94,0.12,0.03,tr,1.95,0.78,1.36),box(0.03,0.12,0.84,tr,2.41,0.78,0.95)];
   for(let k=0;k<9;k++)a.push(xs(box(0.022,0.36,0.012,m,1.61+k*0.085,0.98,1.303)));
   for(let k=0;k<6;k++)a.push(xs(cyl(0.032,0.032,0.012,lid,'y',1.63+k*0.128,1.325,0.8,14)));
   a.push(box(0.09,0.03,0.86,st,1.95,1.335,0.95),cyl(0.012,0.012,0.6,st,'y',1.95,1.05,1.37,8),hex(0.03,0.03,st,'y',1.95,1.365,1.34));
   const cell=std(0x7fb2d9,0.3,0,{transparent:true,opacity:0.35}),pl=std(0x8c8f94,0.5,0.6),pb=std(0x4a4d52,0.5,0.6),bar=std(0xb9bec4,0.4,0.7);
   for(let k=0;k<6;k++){const cx=1.63+k*0.128;a.push(inn(box(0.115,0.44,0.6,cell,cx,1.0,0.95)));for(let p=0;p<5;p++)a.push(inn(box(0.008,0.38,0.54,p%2?pb:pl,cx-0.04+p*0.02,0.99,0.95)));if(k<5)a.push(inn(box(0.1,0.03,0.05,bar,cx+0.064,1.24,0.95)))}
   [[1.68,red],[2.22,tr]].forEach(([x,c])=>a.push(cyl(0.034,0.04,0.09,pbm,'y',x,1.36,1.15),ringT(0.045,0.018,pbm,'y',x,1.36,1.15,16),box(0.07,0.04,0.1,pbm,x,1.36,1.08),hex(0.018,0.1,st,'x',x,1.36,1.045),rbox(0.13,0.05,0.1,0.02,c,x,1.375,0.985)));
   a.push(tube([[1.68,1.37,0.98],[1.5,1.3,0.9],[1.0,0.9,0.2],[0.62,0.62,-0.5],[0.52,0.56,-0.59]],0.028,red,30,8),tube([[2.22,1.37,0.98],[2.45,1.3,0.9],[2.72,1.0,0.8]],0.028,tr,14,8));
   const lb=decal(0.56,0.24,(c,w,h)=>{c.fillStyle='#e9ebee';c.fillRect(0,0,w,h);c.fillStyle='#b3201a';c.fillRect(0,0,w,h*0.3);c.fillStyle='#fff';c.font='800 '+h*0.22+'px Barlow,Arial,sans-serif';c.fillText('12 V  LEAD-ACID',w*0.05,h*0.22);c.fillStyle='#222';c.font='700 '+h*0.17+'px Barlow,Arial,sans-serif';c.fillText('MAINTENANCE FREE',w*0.05,h*0.55);c.fillText('CORROSIVE · NO SPARKS',w*0.05,h*0.82)});lb.position.set(1.95,1.0,1.313);a.push(xs(lb));
   addPart('battery',a)}
  /* ---- fuse box ---- */
  {const m=plas(0x18191b,0.5),l=plas(0x2b2e33,0.5),a=[rtop(0.38,0.26,0.8,0.05,m,2.64,0.97,0.1),rtop(0.42,0.03,0.84,0.05,l,2.64,1.095,0.1),rtop(0.36,0.09,0.78,0.06,l,2.64,1.14,0.1)];
   for(let k=0;k<4;k++)a.push(box(0.3,0.014,0.02,l,2.64,1.19,-0.2+k*0.06));[-0.12,0.3].forEach(z=>a.push(rbox(0.03,0.12,0.08,0.01,l,2.44,1.07,z),rbox(0.03,0.12,0.08,0.01,l,2.84,1.07,z)));
   a.push(tube([[2.64,0.9,-0.25],[2.66,0.75,-0.5],[2.55,0.8,-1.1],[2.3,1.0,-1.9]],0.05,rub(),18,8));
   const lb=decal(0.24,0.36,(c,w,h)=>{c.fillStyle='#e6e6e0';c.fillRect(0,0,w,h);const k=['#d6453d','#3f7fd0','#e5c13a','#9aa0a6'];for(let i=0;i<7;i++)for(let j=0;j<4;j++){c.fillStyle=k[(i*3+j)%4];c.fillRect(w*(0.09+j*0.22),h*(0.08+i*0.125),w*0.16,h*0.075)}},{},128);lb.rotation.x=-Math.PI/2;lb.rotation.z=0;lb.position.set(2.64,1.1935,0.24);a.push(lb);
   addPart('fuseBox',a)}
  /* ---- ECU ---- */
  {const m=cast(0xa7adb4,0.38,0.85),bk=plas(0x1a1b1d),st=zinc(),a=[rbox(0.5,0.38,0.07,0.03,m,1.75,1.25,-1.96),rbox(0.58,0.3,0.02,0.03,m,1.75,1.25,-1.99)];
   for(let k=0;k<9;k++)a.push(box(0.018,0.28,0.035,m,1.57+k*0.045,1.27,-1.91));[-0.12,0.12].forEach(x=>a.push(rbox(0.2,0.09,0.11,0.015,bk,1.75+x,1.05,-1.94),tube([[1.75+x,1.0,-1.94],[1.75+x*0.8,0.85,-1.95],[1.75,0.62,-2.05]],0.035,bk,10,8)));
   a.push(...bolts(st,'z',[[1.49,1.36,-1.975],[2.01,1.36,-1.975],[1.49,1.14,-1.975],[2.01,1.14,-1.975]],0.02));addPart('ecu',a)}
  /* ---- transmission ---- */
  {const m=cast(0x8f969e,0.46,0.75),st=zinc(),bk=plas(0x24272b),a=[];const Y=0.32,Z=-0.15;
   a.push(turn([[0,-0.62],[0.63,-0.62],[0.63,-0.56],[0.6,-0.54],[0.54,-0.3],[0.52,-0.27],[0.515,-0.02],[0.54,0],[0.54,0.04],[0.515,0.06],[0.5,0.42],[0.47,0.55],[0.42,0.6],[0.42,0.66],[0.36,0.7],[0,0.7]],m,'x',1.4,Y,Z,44));
   for(let k=0;k<16;k++){const an=k/16*Math.PI*2,b=box(0.44,0.05,0.022,m,1.68,Y+Math.cos(an)*0.505,Z+Math.sin(an)*0.505);b.rotation.x=an;a.push(b);const b2=box(0.26,0.06,0.024,m,0.99,Y+Math.cos(an)*0.565,Z+Math.sin(an)*0.565);b2.rotation.x=an;b2.rotation.order='XYZ';a.push(b2)}
   for(let k=0;k<12;k++){const an=(k+0.5)/12*Math.PI*2;a.push(hex(0.028,0.06,st,'x',1.44,Y+Math.cos(an)*0.545,Z+Math.sin(an)*0.545));if(k%2)a.push(hex(0.03,0.06,st,'x',0.85,Y+Math.cos(an)*0.6,Z+Math.sin(an)*0.6),hex(0.026,0.04,st,'x',2.08,Y+Math.cos(an)*0.38,Z+Math.sin(an)*0.38))}
   a.push(turn([[0,-0.17],[0.16,-0.17],[0.18,-0.14],[0.4,-0.1],[0.43,-0.07],[0.43,0.07],[0.4,0.1],[0.18,0.14],[0.16,0.17],[0,0.17]],m,'x',1.62,0,-0.75,36));for(let k=0;k<8;k++){const an=k/8*Math.PI*2,b=box(0.3,0.2,0.02,m,1.62,Math.cos(an)*0.27,-0.75+Math.sin(an)*0.27);b.rotation.x=an;a.push(b)}
   a.push(rbox(0.8,0.1,0.72,0.05,m,1.5,-0.2,-0.12),rbox(0.86,0.03,0.78,0.05,m,1.5,-0.15,-0.12));for(let k=0;k<4;k++)a.push(hex(0.024,0.03,st,'y',1.16+k*0.22,-0.255,0.2));
   a.push(rbox(0.3,0.1,0.22,0.03,bk,1.75,0.84,-0.1),cyl(0.05,0.05,0.12,m,'y',1.25,0.88,0.05),rbox(0.36,0.14,0.26,0.04,m,1.4,0.84,-0.25));
   addPart('transmission',a,'cvt')}
  /* ---- starter ---- */
  const stArm=new THREE.Group(),pinion=new THREE.Group();
  {const m=steel(0x565c64,0.42,0.85),so=steel(0xb6bbc1,0.3),cu=std(0xc87533,0.35,0.8),pg=std(0xb58cff,0.35,0.6),nose=cast(0x9aa0a8,0.45,0.75),st=zinc();
   stArm.position.set(0.46,0.35,-0.59);stArm.add(cyl(0.085,0.085,0.24,cu,'x',0,0,0));for(let k=0;k<12;k++){const an=k/12*Math.PI*2,b=box(0.22,0.02,0.018,steel(0x3a3d42,0.5,0.6),0,Math.cos(an)*0.088,Math.sin(an)*0.088);b.rotation.x=an;stArm.add(b)}
   stArm.add(cyl(0.05,0.05,0.07,cu,'x',-0.16,0,0));
   pinion.position.set(0.7,0.35,-0.59);pinion.add(gearG(0.06,0.045,10,pg));pinion.add(cyl(0.018,0.018,0.2,so.clone(),'x',-0.08,0,0));
   addPart('starter',[xs(turn([[0,-0.21],[0.1,-0.21],[0.13,-0.19],[0.132,-0.13],[0.127,-0.12],[0.127,0.09],[0.132,0.1],[0.132,0.12],[0,0.12]],m,'x',0.46,0.35,-0.59)),xs(turn([[0,0.1],[0.13,0.1],[0.12,0.17],[0.085,0.22],[0.085,0.26],[0,0.26]],nose,'x',0.46,0.35,-0.59)),xs(turn([[0,-0.14],[0.05,-0.14],[0.07,-0.125],[0.07,0.12],[0.06,0.14],[0,0.14]],so,'x',0.5,0.5,-0.59)),
     xs(cyl(0.014,0.014,0.34,st,'x',0.44,0.44,-0.68,8)),cyl(0.018,0.018,0.06,st,'x',0.33,0.53,-0.59,10),cyl(0.018,0.018,0.06,st,'x',0.33,0.47,-0.59,10),inn(stArm),inn(pinion)])}
  /* ---- driveshafts ---- */
  {const s1=steel(0x4a4f56,0.38,0.85),b=rub(0x18191b),st=zinc(),jt=steel(0x82888f,0.4,0.85),a=[cyl(0.045,0.045,4.3,s1,'x',-0.82,0,-0.75),cyl(0.045,0.045,1.15,s1,'x',2.4,0,-0.75),cyl(0.085,0.085,0.18,b,'x',-1.5,0,-0.75)];
   // [joint x, direction the boot tapers, joint cup radius]
   [[-2.86,1],[1.14,-1],[2.02,1],[2.9,-1]].forEach(([x,d])=>{const P=[[x,0,-0.75],[x+0.26*d,0,-0.75]];a.push(bellows(P,0.12,b,5,0.11,0.52),...clamps(P,0.125,st,[0.02]),...clamps(P,0.064,st,[0.98]),turn([[0,-0.09],[0.11,-0.09],[0.125,-0.07],[0.125,0.07],[0.11,0.09],[0,0.09]],jt,'x',x-0.09*d,0,-0.75))});addPart('driveshafts',a)}
  /* ---- wheels (front, steerable) ---- */
  const wheelGs=[],pads=[],frontPiv=[];const padM=std(0xff7aa8,0.6,0.1);
  const tyreG=(()=>{const w=0.35;return turnGeo([[0.83,-0.3],[0.86,-0.33],[0.9,-0.335],[0.93,-0.33],[1.03,-0.372],[1.12,-0.375],[1.2,-0.352],[1.255,-0.31],[1.283,-0.27],[1.295,-0.2],[1.296,-0.165],[1.265,-0.16],[1.265,-0.125],[1.299,-0.12],[1.3,-0.05],[1.268,-0.045],[1.268,0.0],[1.268,0.045],[1.3,0.05],[1.299,0.12],[1.265,0.125],[1.265,0.16],[1.296,0.165],[1.295,0.2],[1.283,0.27],[1.255,0.31],[1.2,0.352],[1.12,0.375],[1.03,0.372],[0.93,0.33],[0.9,0.335],[0.86,0.33],[0.83,0.3]],72,true)})();
  const TYN=tyreTexture();
  /* Alloy wheel face: a disc with windows cut between ten paired spokes, dished towards the hub. */
  const rimG=(()=>{const s=new THREE.Shape();s.absarc(0,0,0.8,0,Math.PI*2);const P=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];
    for(let k=0;k<5;k++){const c0=k/5*Math.PI*2;[[c0,0.2,0.105,0.27],[c0+Math.PI/5,0.235,0.29,0.24]].forEach(([c,r0,h1,q],i)=>{const h=new THREE.Path(),a1=i?0.24:0.085,a0=i?0.17:0.05,R0=i?0.34:0.36,R1=0.71;const pt=[];pt.push(P(R0,c-a0));for(let j=0;j<=6;j++)pt.push(P(R1,c-a1+j/6*2*a1));pt.push(P(R0,c+a0),P(R0-0.03,c));h.setFromPoints(pt.map(p=>new THREE.Vector2(p[0],p[1])));s.holes.push(h)})}
    const g=new THREE.ExtrudeGeometry(s,{depth:0.05,bevelEnabled:true,bevelThickness:0.018,bevelSize:0.016,bevelOffset:-0.016,bevelSegments:2,curveSegments:40}),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getY(i));p.setZ(i,p.getZ(i)-0.075*(1-Math.pow(Math.min(1,r/0.72),2))+(r<0.2?0.02:0))}g.rotateY(Math.PI/2);return g})();
  function wheelG(sd,mt,drum){const g=new THREE.Group(),L=[],face=0.18*sd;
    L.push(mesh(tyreG.clone().rotateZ(-Math.PI/2),mt.ty));
    L.push(turn([[0.745,-0.3],[0.79,-0.31],[0.85,-0.315],[0.85,-0.29],[0.8,-0.27],[0.79,-0.1],[0.77,0.05],[0.79,0.2],[0.8,0.27],[0.85,0.29],[0.85,0.315],[0.8,0.31],[0.77,0.29],[0.745,0.1],[0.735,-0.1],[0.745,-0.3]],mt.barrel,'x',0,0,0,56));
    const f=mesh(rimG.clone(),mt.rim,face-0.03*sd,0,0);if(sd<0)f.rotation.y=Math.PI;L.push(f);
    L.push(cyl(0.2,0.2,0.2,mt.hub,'x',0.02*sd,0,0),cyl(0.1,0.1,0.03,mt.hub,'x',0.165*sd,0,0));for(let k=0;k<4;k++){const an=(k+0.5)*Math.PI/2;L.push(hex(0.032,0.06,mt.nut,'x',0.155*sd,Math.cos(an)*0.155,Math.sin(an)*0.155))}
    L.push(cyl(0.014,0.014,0.09,mt.hub,'x',0.2*sd,0.755,0,8));                                                              // tyre valve
    if(!drum){const X=-0.24*sd;[-0.024,0.024].forEach(d=>L.push(turn([[0.3,-0.011],[0.6,-0.011],[0.6,0.011],[0.3,0.011],[0.3,-0.011]],mt.disc,'x',X+d,0,0,56)));for(let k=0;k<36;k++){const an=k/36*Math.PI*2,b=box(0.028,0.27,0.014,mt.hub,X,Math.cos(an)*0.46,Math.sin(an)*0.46);b.rotation.x=an;b.userData.ns=true;L.push(b)}
      L.push(turn([[0,-0.06],[0.3,-0.06],[0.32,-0.04],[0.32,0.05],[0,0.05]],mt.hub,'x',X+0.02*sd,0,0,32))}
    fuse(L).forEach(o=>g.add(o));return g}
  const wheelMats=()=>({ty:std(0x1a1b1d,0.88,0,{normalMap:TYN,normalScale:v2(1)}),rim:std(0xc3c8ce,0.24,0.9),barrel:steel(0x8a9097,0.4,0.85),disc:steel(0xb0b5bb,0.28,0.95),hub:cast(0x4a4e55,0.5,0.7),nut:zinc()});
  {const mt=wheelMats(),cal=cast(0x8d9298,0.45,0.75),st=zinc(),kn=cast(0x565b62,0.55,0.7);const a=[];
   [-1,1].forEach(sd=>{const piv=new THREE.Group();piv.position.set(3.3*sd,0,-0.75);const g=wheelG(sd,mt,false);piv.add(g);wheelGs.push(g);frontPiv.push({g:piv,sd});
     const X=-0.26*sd,sec=(r0,r1,a0,a1)=>{const o=[];for(let k=0;k<=8;k++){const an=a0+(a1-a0)*k/8;o.push([-Math.sin(an)*r1,Math.cos(an)*r1])}for(let k=8;k>=0;k--){const an=a0+(a1-a0)*k/8;o.push([-Math.sin(an)*r0,Math.cos(an)*r0])}return o};
     piv.add(xs(ext(sec(0.36,0.65,0.45,1.12),0.075,cal,'x',X-0.1*sd,0,0,{bev:0.015})),xs(ext(sec(0.605,0.66,0.5,1.07),0.26,cal,'x',X+0.01*sd,0,0,{bev:0.012})),xs(ext(sec(0.42,0.65,0.55,1.02),0.045,cal,'x',X+0.13*sd,0,0,{bev:0.012})));
     piv.add(xs(cyl(0.1,0.1,0.1,cal,'x',X-0.17*sd,0.37,-0.37)),hex(0.025,0.05,st,'x',X-0.15*sd,0.52,-0.25),hex(0.025,0.05,st,'x',X-0.15*sd,0.25,-0.52));
     piv.add(turn([[0,-0.07],[0.2,-0.07],[0.22,-0.04],[0.22,0.04],[0.16,0.07],[0,0.07]],kn,'x',-0.38*sd,0,0),box(0.09,0.62,0.13,kn,-0.42*sd,0.28,0.02),box(0.08,0.12,0.5,kn,-0.4*sd,-0.16,-0.3),box(0.09,0.42,0.14,kn,-0.38*sd,-0.26,0));
     [-1,1].forEach(side=>{const pd=dyn(inn(box(0.03,0.2,0.28,padM,-0.24*sd+side*0.08,0.38,-0.36)));pd.rotation.x=-0.75;pd.userData.bx=-0.24*sd;pd.userData.side=side;pads.push(pd);piv.add(pd)});
     a.push(piv)});
   addPart('wheels',a)}
  /* ---- rear wheels & drums ---- */
  const rearGs=[],shoes=[];
  {const mt=wheelMats(),shm=std(0xff7aa8,0.6,0.1),dm=cast(0x7d8289,0.5,0.75),st=zinc();const a=[];
   [-1,1].forEach(sd=>{const g=wheelG(sd,mt,true);g.position.set(3.3*sd,0,-12.25);rearGs.push(g);a.push(g);
     const pr=[[0,-0.15],[0.5,-0.15],[0.55,-0.13]];for(let k=0;k<4;k++){const y=-0.1+k*0.05;pr.push([0.555,y],[0.575,y+0.006],[0.575,y+0.018],[0.555,y+0.024])}pr.push([0.55,0.12],[0.52,0.15],[0,0.15]);
     a.push(xs(turn(pr,dm,sd>0?'x':'X',3.04*sd,0,-12.25,44)),xs(cyl(0.575,0.575,0.02,dm,'x',2.87*sd,0,-12.25,44)));
     [0.1,1.1].forEach(st2=>{const tg=new THREE.TorusGeometry(0.46,0.045,8,24,Math.PI*0.8);tg.rotateZ(st2*Math.PI);tg.rotateY(Math.PI/2);const sh=dyn(inn(mesh(tg,shm,3.02*sd,0,-12.25)));shoes.push(sh);a.push(sh)});
     a.push(inn(cyl(0.05,0.05,0.2,zinc(),'z',3.02*sd,0.5,-12.25)))});
   addPart('rearWheels',a)}
  /* ---- struts ---- */
  {const bm=cast(0x39424e,0.4,0.35,{normalScale:v2(0.06)}),st=steel(0x9ba1a9,0.3),dk=rub(),sp=std(0x3a6ea5,0.35,0.3),bd=std(0x23262b,0.35,0.4),nt=zinc();const a=[];
   [-1,1].forEach(sd=>{const X=2.8*sd,Z=-0.75;a.push(turn([[0,-0.02],[0.34,-0.02],[0.3,0.22],[0.27,0.27],[0.2,0.3],[0.13,0.3],[0,0.3]],bm,'y',2.74*sd,1.1,Z,36));for(let k=0;k<3;k++){const an=k/3*Math.PI*2;a.push(hex(0.028,0.05,nt,'y',2.74*sd+Math.cos(an)*0.17,1.42,Z+Math.sin(an)*0.17))}
     a.push(cyl(0.1,0.12,0.05,dk,'y',2.74*sd,1.41,Z),hex(0.045,0.07,nt,'y',2.74*sd,1.46,Z));
     a.push(xs(turn([[0,-0.35],[0.065,-0.35],[0.072,-0.32],[0.072,0.15],[0.065,0.17],[0,0.17]],bd,'y',X,0.42,Z)),turn([[0.05,-0.02],[0.15,-0.02],[0.19,0.02],[0.19,0.035],[0.14,0.0],[0.05,0]],bd,'y',X,0.5,Z,28),turn([[0.04,0],[0.18,0],[0.18,0.025],[0.04,0.045]],bd,'y',X,0.945,Z,28));
     a.push(xs(bellows([[X,0.6,Z],[X,0.94,Z]],0.05,dk,7,0.13)),box(0.05,0.2,0.16,bd,X+0.06*sd,0.13,Z),...bolts(nt,'z',[[X+0.06*sd,0.2,Z+0.1],[X+0.06*sd,0.08,Z+0.1]],0.028,0.05));
     a.push(inn(cyl(0.05,0.05,0.5,std(0xd9a441,0.4,0,{transparent:true,opacity:0.6}),'y',X,0.38,Z)),inn(cyl(0.015,0.015,0.55,st,'y',X,0.75,Z)),inn(cyl(0.05,0.05,0.03,std(0x3a3e44,0.4,0.6),'y',X,0.5,Z)));
     const pts=[];for(let k=0;k<=80;k++){const t=k/80,an=t*Math.PI*2*5;pts.push(new THREE.Vector3(X+Math.cos(an)*0.145,0.525+t*0.4,Z+Math.sin(an)*0.145))}
     a.push(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),140,0.021,7,false),sp))});
   addPart('strut',a)}
  /* ---- brake booster etc ---- */
  let bDia=null,mcPis=null;
  {const bm=std(0x17181b,0.32,0.45),mc=cast(0xbfc4ca,0.35,0.85),st=zinc(),bk=plas(0x1b1d20),X=-2.05,Y=1.0;const a=[xs(turn([[0,-0.17],[0.2,-0.17],[0.24,-0.14],[0.36,-0.12],[0.405,-0.08],[0.415,-0.03],[0.435,-0.025],[0.435,0.015],[0.41,0.02],[0.395,0.07],[0.33,0.11],[0.2,0.13],[0.17,0.16],[0,0.16]],bm,'z',X,Y,-1.88,48))];
   a.push(xs(turn([[0,-0.225],[0.1,-0.225],[0.1,-0.2],[0.078,-0.19],[0.078,0.17],[0.06,0.2],[0.05,0.225],[0,0.225]],mc,'z',X,Y,-1.5)),xs(ext([[X-0.17,Y-0.05],[X+0.17,Y-0.05],[X+0.17,Y+0.05],[X-0.17,Y+0.05]],0.035,mc,'z',0,0,-1.705,{round:0.05})),...bolts(st,'z',[[X-0.13,Y,-1.67],[X+0.13,Y,-1.67]],0.026,0.05));
   [-1.58,-1.42].forEach(z=>a.push(cyl(0.022,0.022,0.06,st,'x',X+0.1,Y,z,10),cyl(0.035,0.035,0.05,bk,'y',X,Y+0.085,z,12)));
   a.push(cyl(0.035,0.04,0.08,bk,'z',X+0.24,Y+0.2,-1.76,14),tube([[X+0.24,Y+0.2,-1.72],[X+0.5,Y+0.3,-1.6],[-0.9,1.45,-1.5],[-0.3,1.2,-1.2],[-0.1,0.9,-1.05]],0.03,rub(),30,8));
   bDia=dyn(inn(cyl(0.38,0.38,0.02,std(0xff7aa8,0.5,0.1),'z',X,Y,-1.9)));a.push(bDia);a.push(inn(cyl(0.015,0.015,0.5,st,'z',X,Y,-1.7)));
   mcPis=dyn(inn(cyl(0.06,0.06,0.08,std(0xff7aa8,0.5,0.1),'z',X,Y,-1.6)));a.push(mcPis);a.push(inn(cyl(0.065,0.065,0.25,std(0xd9a441,0.3,0,{transparent:true,opacity:0.7}),'z',X,Y,-1.42)));
   const gl=glass(0xf0efe8,0.5),lv=plas(0x222222);a.push(rbox(0.26,0.18,0.24,0.05,gl,X,1.19,-1.48),rbox(0.23,0.09,0.2,0.04,std(0xd9a441,0.3,0,{transparent:true,opacity:0.9}),X,1.15,-1.48),box(0.004,0.008,0.1,lv,X+0.133,1.235,-1.46),box(0.004,0.008,0.1,lv,X+0.133,1.14,-1.46));
   const yl=plas(0xf2c01c,0.45);a.push(turn([[0,-0.03],[0.07,-0.03],[0.07,0.02],[0.06,0.03],[0,0.03]],yl,'y',X,1.3,-1.45,20));for(let k=0;k<12;k++){const an=k/12*Math.PI*2;a.push(box(0.012,0.045,0.012,yl,X+Math.cos(an)*0.07,1.297,-1.45+Math.sin(an)*0.07))}
   addPart('brakeBooster',a)}
  /* ---- coolant tank ---- */
  {const gl=glass(0xf2f1ea,0.42),bk=plas(0x222222),yl=plas(0xf2c01c,0.45),a=[rtop(0.34,0.4,0.3,0.08,gl,-2.55,0.85,1.25),rtop(0.3,0.23,0.26,0.07,std(0x2f7dff,0.2,0,{transparent:true,opacity:0.8,emissive:0x0a2a66,emissiveIntensity:0.5}),-2.55,0.77,1.25)];
   [0.95,0.72].forEach(y=>a.push(box(0.16,0.01,0.012,bk,-2.55,y,1.402)));for(let k=0;k<3;k++)a.push(box(0.012,0.34,0.01,gl,-2.65+k*0.1,0.85,1.105));
   a.push(cyl(0.05,0.05,0.05,gl,'y',-2.55,1.06,1.25),turn([[0,-0.03],[0.07,-0.03],[0.072,0.02],[0.06,0.032],[0,0.032]],yl,'y',-2.55,1.1,1.25,20));for(let k=0;k<12;k++){const an=k/12*Math.PI*2;a.push(box(0.012,0.045,0.012,yl,-2.55+Math.cos(an)*0.072,1.097,1.25+Math.sin(an)*0.072))}
   a.push(tube([[-2.45,1.03,1.36],[-2.35,1.3,1.7],[-2.25,1.55,1.95]],0.017,rub(),20,8),rbox(0.1,0.08,0.03,0.01,bk,-2.74,1.0,1.25));
   addPart('coolantTank',a)}
  /* ---- washer ---- */
  {const bk=plas(0x111214),bl=plas(0x1e64d6,0.4),gl=glass(0xdfe9f2,0.42);addPart('washerTank',[turn([[0,-0.33],[0.055,-0.33],[0.04,-0.27],[0.04,0.27],[0.055,0.31],[0.055,0.33],[0,0.33]],bk,'y',-2.6,0.72,0.35,18),turn([[0,-0.02],[0.075,-0.02],[0.075,0.01],[0.05,0.03],[0,0.035]],bl,'y',-2.6,1.075,0.35,24),box(0.03,0.04,0.09,bl,-2.6,1.07,0.44),rbox(0.4,0.45,0.5,0.09,gl,-2.55,0.15,0.55),rbox(0.36,0.26,0.45,0.08,std(0x5fb4ff,0.2,0,{transparent:true,opacity:0.45}),-2.55,0.07,0.55),cyl(0.05,0.05,0.14,bk,'y',-2.38,0.02,0.85,16),tube([[-2.38,0.08,0.88],[-2.5,0.5,0.8],[-2.8,1.3,0.2],[-2.8,1.42,-1.6]],0.012,bk,24,6)])}
  /* ---- radiator ---- */
  {const core=std(0xffffff,0.5,0.6,{map:finTex(1.15,'#4a5159','#8d959e','#59616a')}),tk=plas(0x1f2226,0.5),al=steel(0xb4bac0,0.35),a=[mesh(new THREE.BoxGeometry(4.4,1.24,0.09),core,0,0.9,2.0)];
   a.push(box(4.4,0.035,0.12,al,0,1.53,2.0),box(4.4,0.035,0.12,al,0,0.27,2.0));
   [-1,1].forEach(q=>{a.push(rbox(0.15,1.36,0.2,0.06,tk,2.27*q,0.9,2.0),box(0.03,1.32,0.15,al,2.185*q,0.9,2.0));for(let k=0;k<9;k++)a.push(box(0.17,0.018,0.215,tk,2.27*q,0.35+k*0.137,2.0));a.push(cyl(0.035,0.035,0.08,rub(),'y',2.1*q,0.2,2.0,12))});
   a.push(cyl(0.06,0.06,0.09,tk,'y',-2.27,1.6,2.0),turn([[0,-0.02],[0.085,-0.02],[0.085,0.005],[0.05,0.012],[0.045,0.03],[0,0.03]],al,'y',-2.27,1.66,2.0,24),box(0.21,0.018,0.05,al,-2.27,1.655,2.0));
   a.push(cyl(0.062,0.062,0.1,tk,'z',2.25,1.5,1.88,18),cyl(0.062,0.062,0.1,tk,'z',-2.27,0.32,1.88,18));
   addPart('radiator',a)}
  /* ---- fans ---- */
  const fanBlades=[];
  {const sh=plas(0x1b1d20,0.55),bl=plas(0x33373d,0.45,{side:THREE.DoubleSide}),mt=steel(0x8a9097,0.4),a=[];
   const blade=()=>{const g=new THREE.PlaneGeometry(1,1,7,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getX(i)+0.5,c=p.getY(i),r=0.11+t*0.405,ch=0.13+0.09*t,an=c*ch/r+0.32*t*t,pit=0.95-0.5*t;p.setXYZ(i,Math.cos(an)*r,Math.sin(an)*r,c*ch*Math.sin(pit)*0.75-0.018*Math.cos(c*3))}g.computeVertexNormals();return g};
   a.push(ext([[-1.72,0.3],[1.72,0.3],[1.72,1.52],[-1.72,1.52]],0.05,sh,'z',0,0,1.89,{round:0.12,holes:[[-1.0,0.92,0.565],[1.0,0.92,0.565]]}));
   [-1.0,1.0].forEach(x=>{a.push(turn([[0.565,-0.07],[0.6,-0.07],[0.59,0.06],[0.565,0.06],[0.565,-0.07]],sh,'z',x,0.92,1.83,48));
     for(let k=0;k<5;k++){const an=k/5*Math.PI*2+0.3,b=box(0.44,0.035,0.05,sh,x+Math.cos(an)*0.35,0.92+Math.sin(an)*0.35,1.655);b.rotation.z=an;a.push(b)}
     a.push(turn([[0,-0.07],[0.1,-0.07],[0.13,-0.05],[0.13,0.05],[0,0.05]],mt,'z',x,0.92,1.64,24),box(0.1,0.05,0.06,sh,x+0.12,0.8,1.6));
     const g=new THREE.Group();g.position.set(x,0.92,1.79);for(let k=0;k<7;k++){const b=mesh(blade(),bl);b.rotation.z=k*Math.PI*2/7;g.add(b)}
     g.add(turn([[0,-0.06],[0.12,-0.06],[0.13,-0.045],[0.13,0.05],[0,0.05]],bl,'z',0,0,0,24),turn([[0.515,-0.045],[0.527,-0.045],[0.527,0.045],[0.515,0.045],[0.515,-0.045]],bl,'z',0,0,0,48));
     fanBlades.push(g);a.push(g)});
   for(let k=0;k<5;k++)a.push(box(0.02,1.1,0.02,sh,-0.3+k*0.15,0.92,1.86));
   addPart('fans',a)}
  /* ---- hoses, thermostat ---- */
  const wpImp=new THREE.Group();let tValve=null;
  {const h=rub(0x17181a),vm=std(0x3fd1c7,0.4,0.5),al=cast(0xb7bcc2,0.38,0.8),st=zinc();wpImp.position.set(-1.8,0.8,0.12);wpImp.add(cyl(0.1,0.1,0.015,vm,'x',0,0,0));
   for(let k=0;k<6;k++){const an=k/6*Math.PI*2,b=box(0.04,0.08,0.012,vm,0.02,Math.cos(an)*0.055,Math.sin(an)*0.055);b.rotation.x=an+0.4;wpImp.add(b)}
   tValve=dyn(inn(cyl(0.05,0.05,0.012,std(0xffc94a,0.35,0.6),'z',0.62,1.18,0.39)));
   const U=[[0.62,1.18,0.48],[0.72,1.24,0.68],[0.95,1.52,0.95],[1.5,1.64,1.5],[2.25,1.5,1.86]],L=[[-1.3,0.05,0.56],[-1.5,-0.05,1.0],[-2.1,0.1,1.5],[-2.27,0.32,1.88]];
   addPart('hoses',[inn(wpImp),tValve,inn(cyl(0.025,0.025,0.05,std(0xb58c4a,0.5,0.3),'z',0.62,1.18,0.42)),xs(turn([[0,-0.06],[0.09,-0.06],[0.09,-0.03],[0.07,-0.01],[0.055,0.05],[0.055,0.09],[0,0.09]],al,'z',0.62,1.18,0.42,24)),...bolts(st,'z',[[0.55,1.25,0.385],[0.69,1.11,0.385]],0.02),
    tube(U,0.062,h,48,14),tube(L,0.062,h,40,14),...clamps(U,0.066,st,[0.03,0.97]),...clamps(L,0.066,st,[0.04,0.97])])}

  /* ---- oil filter ---- */
  {const m=std(0x2459b8,0.32,0.35),dk=rub(),w=std(0xe8ebef,0.4,0.05),a=[turn([[0,-0.11],[0.105,-0.11],[0.122,-0.1],[0.122,0.05],[0.112,0.085],[0.08,0.11],[0,0.115]],m,'z',-1.25,0.2,0.69,36),cyl(0.112,0.112,0.025,dk,'z',-1.25,0.2,0.57)];
   for(let k=0;k<14;k++){const an=k/14*Math.PI*2,b=box(0.02,0.016,0.07,m,-1.25+Math.cos(an)*0.114,0.2+Math.sin(an)*0.114,0.755);b.rotation.z=an;a.push(b)}a.push(turn([[0.1225,-0.05],[0.1235,-0.05],[0.1235,-0.02],[0.1225,-0.02]],w,'z',-1.25,0.2,0.69,36));
   addPart('oilFilter',a)}
  /* ---- oil pump (internal) ---- */
  const opIn=new THREE.Group(),opOut=new THREE.Group();
  {const om=std(0xf0b429,0.4,0.5),om2=std(0xc98a1a,0.4,0.5),pm=std(0x8d939b,0.4,0.6);
   opOut.position.set(-1.8,YC,0);const ring=new THREE.Mesh(new THREE.TorusGeometry(0.13,0.025,8,30),om2);ring.rotation.y=Math.PI/2;opOut.add(ring);
   for(let k=0;k<5;k++){const an=k/5*Math.PI*2,b=box(0.04,0.04,0.04,om2,0,Math.cos(an)*0.1,Math.sin(an)*0.1);opOut.add(b)}
   opIn.position.set(-1.8,YC,0.02);opIn.add(gearG(0.06,0.04,4,om));
   addPart('oilPump',[inn(opOut),inn(opIn),inn(tube([[-1.78,0.05,0.04],[-1.7,-0.12,0.05],[-1.45,-0.24,0.05]],0.025,pm,16)),inn(cyl(0.07,0.07,0.015,pm,'y',-1.42,-0.26,0.05))])}
  /* ---- sensors ---- */
  {const bd=()=>plas(0x26292d,0.5),pk=()=>plas(0xf472d0,0.45),st=()=>zinc();
   // body, mounting ear with bolt, keyed connector with latch, short wire
   const plug=(k,x,y,z,w=0.06)=>[rbox(w,0.05,0.07,0.012,k,x,y,z),box(w*0.5,0.012,0.05,k,x,y+0.03,z)];
   {const b=bd(),k=pk();addPart('crankSensor',[turn([[0,-0.05],[0.04,-0.05],[0.04,0.02],[0.028,0.05],[0,0.05]],b,'z',-1.2,YC,-0.6),box(0.12,0.05,0.02,b,-1.15,YC,-0.57),hex(0.018,0.03,st(),'z',-1.11,YC,-0.585),...plug(k,-1.2,YC+0.05,-0.67),tube([[-1.2,YC+0.05,-0.7],[-1.2,YC+0.25,-0.75],[-1.0,YC+0.5,-0.72]],0.012,b,10,6),inn(cyl(0.015,0.015,0.38,b,'z',-1.2,YC,-0.36))])}
   {const b=bd(),k=pk();addPart('camSensor',[turn([[0,-0.04],[0.035,-0.04],[0.035,0.02],[0.025,0.04],[0,0.04]],b,'z',-1.7,1.2,-0.54),box(0.1,0.04,0.018,b,-1.66,1.2,-0.515),hex(0.016,0.028,st(),'z',-1.625,1.2,-0.53),...plug(k,-1.7,1.25,-0.6,0.05)])}
   {const b=bd(),k=pk();addPart('mapSensor',[rbox(0.14,0.05,0.09,0.02,b,0.15,0.955,-0.97),hex(0.016,0.03,st(),'y',0.1,0.985,-0.97),...plug(k,0.24,0.96,-0.97,0.05)])}
   {const b=steel(0xa8a196,0.35),k=pk(),w=bd();const o2=(y,z,r)=>{const g=new THREE.Group();g.position.set(-0.36,y,z);g.rotation.x=r;[hex(0.036,0.03,b,'y',0,-0.03,0),turn([[0,-0.08],[0.022,-0.08],[0.022,-0.02],[0.026,0],[0.026,0.07],[0.016,0.08],[0,0.08]],b,'y',0,0.01,0,18)].forEach(q=>g.add(q));return g};
    addPart('o2Sensors',[o2(0.5,0.93,0.5),o2(-0.42,0.62,-0.4),...plug(k,-0.36,0.6,0.98,0.05),...plug(k,-0.36,-0.33,0.66,0.05),tube([[-0.36,0.62,1.0],[-0.2,0.8,1.0],[0.1,1.0,0.8]],0.011,w,12,6),tube([[-0.36,-0.3,0.67],[-0.15,-0.1,0.75],[0.1,0.3,0.7]],0.011,w,12,6)])}
   {const b=bd(),k=pk();addPart('knockSensor',[turn([[0,-0.02],[0.062,-0.02],[0.062,0.015],[0.045,0.02],[0,0.02]],b,'z',-0.55,0.35,-0.58),hex(0.028,0.04,st(),'z',-0.55,0.35,-0.605),...plug(k,-0.55,0.42,-0.6,0.05)])}
   {const b=steel(0xb59a63,0.4),k=pk();addPart('ectSensor',[hex(0.034,0.03,b,'y',0.48,1.25,0.36),cyl(0.022,0.022,0.07,b,'y',0.48,1.28,0.36,14),...plug(k,0.48,1.335,0.36,0.045)])}}

  /* ---- front subframe, arms, anti-roll bar ---- */
  {const m=std(0x23272d,0.45,0.35),bu=rub(),bar=std(0x2a2e34,0.38,0.5),st=zinc(),lk=steel(0x9ba1a9);const a=[];
   a.push(ext([[-1.95,-1.78],[-1.2,-1.72],[1.2,-1.72],[1.95,-1.78],[2.05,-1.4],[1.75,-0.95],[1.95,-0.35],[1.8,-0.12],[1.3,-0.25],[-1.3,-0.25],[-1.8,-0.12],[-1.95,-0.35],[-1.75,-0.95],[-2.05,-1.4]],0.12,m,'y',0,-0.7,0,{round:0.18,bev:0.025,holes:[[[-1.2,-1.35],[1.2,-1.35],[1.3,-0.6],[-1.3,-0.6]],[-1.62,-1.35,0.11],[1.62,-1.35,0.11]]}));
   [-1,1].forEach(q=>{const arm=ext([[1.82*q,-0.42],[1.82*q,-0.18],[2.35*q,-0.42],[2.98*q,-0.66],[3.04*q,-0.75],[2.98*q,-0.84],[2.4*q,-1.12],[1.82*q,-1.62],[1.82*q,-1.38],[2.15*q,-0.95]],0.07,m,'y',0,-0.6,0,{round:0.07,bev:0.018,holes:[[2.42*q,-0.77,0.1]]});arm.rotation.z=0.05*q;arm.position.y=-0.64+0.0;a.push(arm);
     [-0.3,-1.5].forEach(z=>a.push(turn([[0.02,-0.08],[0.09,-0.08],[0.1,-0.06],[0.1,0.06],[0.09,0.08],[0.02,0.08],[0.02,-0.08]],bu,'z',1.86*q,-0.62,z,20),hex(0.03,0.2,st,'z',1.86*q,-0.62,z)));
     a.push(turn([[0,-0.06],[0.05,-0.06],[0.08,-0.03],[0.075,0.02],[0.03,0.06],[0,0.1]],bu,'y',3.0*q,-0.5,-0.75,20),cyl(0.05,0.05,0.05,st,'y',3.0*q,-0.58,-0.75,16));
     a.push(cyl(0.02,0.02,0.34,lk,'y',2.71*q,-0.25,-1.13,10),cyl(0.045,0.045,0.05,bu,'x',2.71*q,-0.42,-1.14,14),cyl(0.045,0.045,0.05,bu,'x',2.72*q,-0.08,-1.12,14));
     a.push(rbox(0.12,0.12,0.12,0.03,bu,1.5*q,-0.47,-1.89),box(0.22,0.03,0.1,m,1.5*q,-0.54,-1.86))});
   a.push(tube([[-2.7,-0.42,-1.15],[-2.45,-0.44,-1.75],[-2.1,-0.45,-1.88],[0,-0.47,-1.9],[2.1,-0.45,-1.88],[2.45,-0.44,-1.75],[2.7,-0.42,-1.15]],0.042,bar,48,12));
   addPart('frontSuspension',a)}
  /* ---- rear torsion beam ---- */
  const beamG=new THREE.Group(),rSprings=[];
  {const m=std(0x23272d,0.45,0.35),sp=std(0x3a6ea5,0.35,0.3),sh=std(0x26292e,0.35,0.4),rd=steel(0xb9bec4,0.22),bu=rub(),st=zinc();
   beamG.position.set(0,-0.2,-11.6);beamG.add(ext([[-0.17,-0.12],[-0.13,-0.12],[-0.02,0.075],[0.02,0.075],[0.13,-0.12],[0.17,-0.12],[0.05,0.12],[-0.05,0.12]],5.4,m,'x',0,0,0,{round:0.02}));   // open V-section that can twist
   [-1,1].forEach(q=>{beamG.add(rail([[2.62*q,0.02,1.7],[2.74*q,0.08,0.9],[2.72*q,0.05,0.0],[2.74*q,0.12,-0.65]],0.2,0.24,m,14));beamG.add(turn([[0.03,-0.14],[0.14,-0.14],[0.16,-0.1],[0.16,0.1],[0.14,0.14],[0.03,0.14],[0.03,-0.14]],bu,'x',2.66*q,0.05,1.65,24),cyl(0.03,0.03,0.36,st,'x',2.66*q,0.05,1.65,12));
     const g=ext([[2.0,-0.12],[2.62,-0.12],[2.62,0.28]],0.03,m,'z',0,0,0.14);if(q<0)g.rotation.y=Math.PI;beamG.add(g);
     beamG.add(turn([[0,-0.02],[0.28,-0.02],[0.31,0.03],[0.28,0.03],[0.25,0],[0,0]],m,'y',2.45*q,0.13,-0.4,28),box(0.5,0.05,0.4,m,2.55*q,0.09,-0.4),box(0.05,0.5,0.5,m,2.84*q,0.18,-0.65),cyl(0.12,0.12,0.12,st,'x',2.88*q,0.2,-0.65))});
   const pts=[];for(let k=0;k<=120;k++){const t=k/120,an=t*Math.PI*2*6;pts.push(new THREE.Vector3(Math.cos(an)*0.22,t,Math.sin(an)*0.22))}
   const sg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),220,0.036,7,false);const a=[beamG];
   [-1,1].forEach(q=>{const s1=dyn(mesh(sg,sp,2.45*q,-0.05,-12.0));s1.scale.y=1.25;rSprings.push({m:s1,sd:q});a.push(s1);a.push(turn([[0,0],[0.27,0],[0.27,0.03],[0.12,0.07],[0,0.07]],bu,'y',2.45*q,1.2,-12.0,24));
     const D=new THREE.Group();D.position.set(2.72*q,0.5,-12.75);D.rotation.x=0.15;D.add(turn([[0,-0.62],[0.08,-0.62],[0.085,-0.58],[0.085,0.08],[0.07,0.1],[0,0.1]],sh,'y',0,0,0,20),cyl(0.025,0.025,0.6,rd,'y',0,0.38,0,14),turn([[0.03,0.3],[0.1,0.3],[0.1,0.62],[0.05,0.66],[0.03,0.66]],bu,'y',0,0,0,20),cyl(0.07,0.07,0.1,bu,'x',0,-0.66,0,16),hex(0.03,0.16,st,'x',0,-0.66,0));a.push(D)});
   addPart('rearSuspension',a)}
  /* ---- steering ---- */
  const swRot=new THREE.Group(),rackBar=new THREE.Group(),tieRods=[];
  {const m=std(0x1b1c1f,0.62,0,{normalMap:TX.grain,normalScale:v2(0.35)}),tr=std(0x9aa1a9,0.35,0.7),me=steel(0x9ba1a9),mo=cast(0x3a3e44,0.5,0.6),bk=plas(0x141518),a=[];
   const g=new THREE.Group();g.position.set(-1.7,3.25,-4.75);g.rotation.x=0.466;g.add(swRot);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(0.72,0.062,14,64),m);rim.castShadow=true;swRot.add(rim);[0.35,Math.PI-0.35].forEach(an=>{const b=mesh(new THREE.TorusGeometry(0.72,0.07,12,14,0.5),m);b.rotation.z=an-0.25;swRot.add(b)});
   // Wheel faces the driver (towards -z); three spokes, airbag pad, switch pods, paddles behind
   [[0,1],[Math.PI,1],[-Math.PI/2,0]].forEach(([an,wide])=>{const c=Math.cos(an),q=Math.sin(an);const sp=ext(wide?[[0.2,-0.11],[0.7,-0.05],[0.7,0.07],[0.2,0.1]]:[[0.15,-0.15],[0.69,-0.09],[0.69,0.09],[0.15,0.15]],0.05,wide?bk:tr,'z',0,0,0,{round:0.03});sp.rotation.z=an;if(c<-0.5){sp.rotation.z=0;sp.rotation.y=Math.PI}swRot.add(sp)});
   swRot.add(ext([[-0.27,0.17],[0.27,0.17],[0.25,-0.1],[0.15,-0.26],[-0.15,-0.26],[-0.25,-0.1]],0.13,m,'z',0,0,-0.04,{round:0.09,bev:0.03}));
   [-1,1].forEach(q=>{swRot.add(rbox(0.13,0.11,0.03,0.02,tr,0.38*q,0.02,-0.03));[-0.025,0.025].forEach(y=>swRot.add(box(0.08,0.025,0.02,bk,0.38*q,0.02+y,-0.05)));const p=ext([[0.3,0.06],[0.52,0.14],[0.55,0.32],[0.36,0.2]],0.018,tr,'z',0,0,0.12,{round:0.03});if(q<0)p.rotation.y=Math.PI;swRot.add(onBox('cvt auto dct',p))});
   swRot.add(box(0.05,0.03,0.02,std(0xd8261d,0.5,0.1),0,0.72,-0.06));
   a.push(g);a.push(tube([[-1.7,3.2,-4.65],[-1.7,2.53,-3.31]],0.06,me,6,14),tube([[-1.7,2.53,-3.31],[-1.55,1.25,-2.15]],0.038,me,10,12),tube([[-1.55,1.25,-2.15],[-1.35,-0.1,-1.55]],0.038,me,10,12));
   [[-1.7,2.53,-3.31],[-1.55,1.25,-2.15],[-1.35,-0.1,-1.55]].forEach(p=>{const u=rbox(0.13,0.13,0.13,0.03,me,...p);u.rotation.x=0.6;a.push(u,cyl(0.028,0.028,0.17,mo,'x',...p,12))});
   const col=rbox(0.36,0.32,0.55,0.08,bk,-1.7,3.0,-4.22);col.rotation.x=-0.466;a.push(col);[-1,1].forEach(q=>{const k=rail([[-1.7+0.17*q,3.05,-4.32],[-1.7+0.55*q,3.12,-4.34]],0.05,0.035,bk,4);a.push(k)});
   a.push(turn([[0,-0.2],[0.13,-0.2],[0.155,-0.18],[0.155,0.1],[0.17,0.11],[0.17,0.17],[0,0.17]],mo,'x',-1.9,2.72,-3.66,28),rbox(0.26,0.24,0.24,0.05,mo,-1.7,2.72,-3.66),cyl(0.16,0.16,0.1,mo,'y',-1.7,2.64,-3.56),rbox(0.2,0.14,0.18,0.02,bk,-1.98,2.88,-3.66));for(let k=0;k<5;k++)a.push(box(0.2,0.012,0.012,mo,-1.95,2.72+Math.cos(k*0.5-1)*0.16,-3.66-Math.sin(k*0.5-1)*0.16));
   addPart('steeringColumn',a)}
  {const hm=cast(0x969ca4,0.42,0.8),rb=steel(0xd9dde2,0.25),bt=rub(),tr=steel(0x82888f,0.35),st=zinc();const a=[];
   a.push(xs(cyl(0.075,0.075,3.5,hm,'x',0,-0.25,-1.55)),turn([[0,-0.13],[0.13,-0.13],[0.14,-0.08],[0.12,0.1],[0.07,0.16],[0,0.16]],hm.clone(),'y',-1.35,-0.17,-1.55,24));[-1.1,1.0].forEach(x=>a.push(xs(rbox(0.16,0.12,0.24,0.03,hm,x,-0.32,-1.55)),hex(0.03,0.04,st,'y',x,-0.25,-1.44),hex(0.03,0.04,st,'y',x,-0.25,-1.66)));
   rackBar.position.set(0,-0.25,-1.55);rackBar.add(cyl(0.045,0.045,4.4,rb,'x',0,0,0));for(let k=0;k<14;k++)rackBar.add(box(0.03,0.02,0.09,rb,-1.6+k*0.06,0.045,0));a.push(inn(rackBar));
   [-1,1].forEach(q=>{const B=[[1.72*q,-0.25,-1.55],[2.16*q,-0.25,-1.55]];a.push(bellows(B,0.105,bt,8,0.12,0.62),...clamps(B,0.1,st,[0.03]));const t=dyn(cyl(0.028,0.028,1,tr,'y',0,0,0,12));tieRods.push({m:t,sd:q});a.push(t)});
   addPart('steeringRack',a)}
  /* ---- ABS + brake lines ---- */
  {const m=cast(0xb3b9c0,0.32,0.85),ln=steel(0xd5a0b8,0.35,0.6),wk=plas(0xf472d0,0.45),bk=plas(0x1f2226),st=zinc(),a=[rbox(0.44,0.3,0.3,0.015,m,2.45,0.56,-1.78),rbox(0.42,0.3,0.12,0.03,bk,2.45,0.56,-1.99),turn([[0,-0.14],[0.12,-0.14],[0.12,0.1],[0.105,0.13],[0,0.13]],bk,'y',2.45,0.84,-1.78,28),rbox(0.2,0.1,0.1,0.02,bk,2.6,0.75,-1.99)];
   [-0.15,-0.05,0.05,0.15].forEach(x=>a.push(hex(0.024,0.05,st,'y',2.45+x,0.73,-1.66)));a.push(...bolts(st,'z',[[2.28,0.46,-1.62],[2.62,0.46,-1.62],[2.45,0.6,-1.62]],0.018,0.02),box(0.56,0.03,0.4,st,2.45,0.385,-1.82));
   for(const k in BRAKE_PATHS)a.push(tube(BRAKE_PATHS[k],0.016,ln,60,6));
   [[2.95,-0.35,-0.98],[-2.95,-0.35,-0.98],[2.95,-0.35,-12.0],[-2.95,-0.35,-12.0]].forEach(p=>a.push(rbox(0.08,0.12,0.08,0.02,wk,p[0],p[1],p[2])));
   addPart('absUnit',a)}
  /* ---- fuel tank ---- */
  {const tm=plas(0x25282d,0.55),pm=steel(0x9ba1a9),fl=std(0xffb347,0.2,0,{transparent:true,opacity:0.6}),st=steel(0x7c838b,0.4),bk=plas(0x16171a);
   const a=[xs(rtop(3.3,0.38,1.85,0.35,tm,0.3,-0.46,-10.0)),xs(rtop(3.2,0.36,1.75,0.4,tm,0.3,-0.12,-10.0)),xs(rtop(3.48,0.035,1.98,0.35,tm,0.3,-0.29,-10.0)),inn(rtop(3.05,0.34,1.6,0.28,fl,0.3,-0.45,-10.0)),inn(turn([[0,-0.31],[0.17,-0.31],[0.17,0.12],[0.12,0.16],[0.12,0.3],[0,0.3]],pm,'y',0.9,-0.32,-9.55)),
     turn([[0,-0.025],[0.24,-0.025],[0.24,0.0],[0.2,0.02],[0.1,0.03],[0,0.03]],bk,'y',0.9,0.09,-9.55,32),cyl(0.03,0.03,0.07,bk,'y',0.98,0.14,-9.5,12),rbox(0.12,0.06,0.08,0.015,bk,0.82,0.14,-9.55),
     inn(box(0.03,0.03,0.6,pm,0.9,-0.4,-9.95)),inn(rbox(0.16,0.08,0.2,0.03,plas(0xf2c01c),0.9,-0.27,-10.25)),
     tube([[1.8,-0.05,-10.7],[2.8,0.4,-11.4],[3.55,1.7,-12.9]],0.07,tm.clone(),24,14),tube([[1.9,0.02,-10.6],[2.85,0.55,-11.3],[3.5,1.6,-12.75]],0.022,bk,20,8),turn([[0,-0.04],[0.12,-0.04],[0.12,0.02],[0.1,0.035],[0,0.035]],bk,'x',3.6,1.75,-12.95,24),rbox(0.03,0.04,0.16,0.01,bk,3.65,1.75,-12.95),
     tube(FUEL_LINE,0.02,steel(0xc9ced4,0.28),50,8),turn([[0,-0.2],[0.1,-0.2],[0.12,-0.17],[0.12,0.17],[0.1,0.2],[0,0.2]],bk,'z',1.9,-0.25,-11.35,20)];
   [-0.75,1.35].forEach(x=>a.push(rail([[x,0.12,-9.1],[x,-0.2,-9.02],[x,-0.6,-9.12],[x,-0.67,-10.0],[x,-0.6,-10.88],[x,-0.2,-10.98],[x,0.12,-10.9]],0.12,0.02,st,30,[1,0.001,0])));
   for(let k=0;k<4;k++)a.push(xs(rtop(0.5,0.03,1.3,0.12,tm,-0.9+k*0.62,0.065,-10.0)));
   addPart('fuelTank',a)}
  /* ---- exhaust system ---- */
  {const pm=steel(0x74736f,0.42,0.85),mf=steel(0x9a9ea3,0.38,0.9),ins=std(0x5a5e64,0.5,0.6),ch=steel(0xe3e6ea,0.12,1),rb=rub(),st=zinc();
   const oval=(w,h)=>{const o=[];for(let k=0;k<20;k++){const an=k/20*Math.PI*2;o.push([Math.sign(Math.cos(an))*Math.pow(Math.abs(Math.cos(an)),0.7)*w/2,Math.sign(Math.sin(an))*Math.pow(Math.abs(Math.sin(an)),0.7)*h/2])}return o};
   const a=[tube(EXH_PATH.slice(0,4),0.06,pm,20,12),xs(turn([[0,-0.86],[0.065,-0.86],[0.075,-0.78],[0.19,-0.68],[0.215,-0.64],[0.215,0.64],[0.19,0.68],[0.075,0.78],[0.065,0.86],[0,0.86]],mf,'z',-0.2,-0.62,-6.5,36)),inn(cyl(0.06,0.06,1.5,ins,'z',-0.2,-0.62,-6.5)),
     tube(EXH_PATH.slice(3,9),0.06,pm,40,12),xs(ext(oval(1.75,0.46),1.72,mf,'z',-1.2,-0.6,-14.15,{bev:0.03})),
     inn(box(1.55,0.36,0.04,ins,-1.2,-0.6,-13.75)),inn(box(1.55,0.36,0.04,ins,-1.2,-0.6,-14.55)),inn(cyl(0.05,0.05,1.7,ins,'z',-1.55,-0.6,-14.15)),inn(cyl(0.05,0.05,1.7,ins,'z',-0.85,-0.6,-14.15)),
     tube(EXH_PATH.slice(10),0.06,pm,16,12),turn([[0.075,-0.16],[0.09,-0.16],[0.09,0.13],[0.098,0.15],[0.09,0.165],[0.078,0.15],[0.078,-0.1]],ch,'z',-2.0,-0.66,-16.62,32)];a[a.length-1].rotation.y=Math.PI;
   [-13.33,-14.97].forEach(z=>a.push(xs(ext(oval(1.8,0.5),0.035,mf,'z',-1.2,-0.6,z,{bev:0.01}))));[-0.25,0.25].forEach(d=>a.push(xs(ringT(0.216,0.01,mf,'z',-0.2,-0.62,-6.5+d*1.6,32))));
   [[-0.2,-0.62,-5.2],[-1.94,-0.62,-9.6]].forEach(p=>a.push(ext([[-0.13,-0.05],[0.13,-0.05],[0.13,0.05],[-0.13,0.05]],0.05,pm,'z',...p,{round:0.05}),...bolts(st,'z',[[p[0]-0.1,p[1],p[2]+0.03],[p[0]+0.1,p[1],p[2]+0.03]],0.022,0.09)));
   for(let k=0;k<4;k++){const z=[-4.8,-8.6,-11.0,-15.4][k],x=k<1?-0.2:k<3?-1.92:-1.9;a.push(rbox(0.05,0.2,0.09,0.02,rb,x+0.13,-0.44,z),tube([[x,-0.56,z],[x+0.06,-0.5,z],[x+0.2,-0.5,z]],0.014,pm,8,6),cyl(0.014,0.014,0.12,pm,'x',x+0.13,-0.37,z,6))}
   addPart('exhaustSystem',a)}
  /* ---- car body (see-through shell, shown in whole-car mode) ---- */
  const carBody=new THREE.Group();carBody.visible=false;scene.add(carBody);
  {/* The skin is one smooth surface: at each z, a cross-section runs from the sill (s=0) to the roof centreline (s=1). */
   const lut=(t,z)=>{if(z>=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(z>=t[i][0]){const a=t[i-1],b=t[i],p=t[i-2]||a,q=t[i+1]||b,u=(z-a[0])/(b[0]-a[0]),h=b[0]-a[0];
       const sl=(b[1]-a[1])/h,s0=t[i-2]?((a[1]-p[1])/(a[0]-p[0])*sl>0?2/(1/((a[1]-p[1])/(a[0]-p[0]))+1/sl):0):sl,s1=t[i+1]?((q[1]-b[1])/(q[0]-b[0])*sl>0?2/(1/((q[1]-b[1])/(q[0]-b[0]))+1/sl):0):sl; // monotone cubic
       const u2=u*u,u3=u2*u;return a[1]*(2*u3-3*u2+1)+b[1]*(-2*u3+3*u2)+h*(s0*(u3-2*u2+u)+s1*(u3-u2))}return t[t.length-1][1]};
   const TOP=[[3.3,0.75],[3.22,1.2],[2.9,1.62],[2.2,1.95],[0,2.32],[-2.3,2.58],[-2.75,2.68],[-4.4,3.86],[-6.0,4.86],[-6.8,5.1],[-8.4,5.24],[-10.2,5.05],[-11.4,4.55],[-13.3,3.5],[-14.0,3.3],[-15.9,3.22],[-16.35,2.95],[-16.5,2.2]],
     WID=[[3.3,1.5],[3.1,2.35],[2.6,3.1],[1.6,3.52],[0,3.7],[-3,3.76],[-9,3.78],[-13,3.7],[-15,3.45],[-16,3.05],[-16.35,2.6],[-16.5,2.0]],
     BELT=[[3.3,0.7],[3.0,1.15],[2.2,1.62],[0,2.05],[-2.5,2.4],[-8,2.68],[-13,2.95],[-15.9,2.9],[-16.5,1.9]],
     ROOFW=[[3.3,1.2],[2.6,2.5],[0,3.1],[-2.75,3.15],[-6,2.6],[-8.4,2.62],[-10.5,2.6],[-13.4,2.85],[-15.5,2.8],[-16.5,1.6]];
   const pt=(z,t)=>{const W=lut(WID,z),T=lut(TOP,z),B=Math.min(lut(BELT,z),T-0.04),R=Math.min(lut(ROOFW,z),W-0.1),bot=-0.72;
     const c=[[W-0.3,bot],[W-0.1,bot+0.12],[W-0.02,0.1],[W+0.02,0.9],[W,Math.max(1.0,B-0.35)*(B>1.35?1:B/1.4)],[W-0.08,B-0.05],[W-0.16,B],[W-0.16-(W-0.16-R)*0.45,B+(T-B)*0.42],[R,B+(T-B)*0.8],[R*0.86,B+(T-B)*0.95],[R*0.5,T-(T-B)*0.012],[0,T]];
     const u=t*(c.length-1),i=Math.min(c.length-2,Math.floor(u)),f=u-i;return[c[i][0]+(c[i+1][0]-c[i][0])*f,c[i][1]+(c[i+1][1]-c[i][1])*f]};
   const NZ=84,NS=22,pos=[],idx=[];
   [1,-1].forEach((q,h)=>{const o=pos.length/3;for(let j=0;j<=NZ;j++){const u=j/NZ,z=3.3-19.8*(0.5-0.5*Math.cos(Math.PI*u)*0.35-0.325*(1-2*u)*1.0);for(let i=0;i<=NS;i++){const[x,y]=pt(z,i/NS);pos.push(x*q,y,z)}}
     for(let j=0;j<NZ;j++)for(let i=0;i<NS;i++){const a=o+j*(NS+1)+i,b=a+1,c=a+NS+1,d=c+1;h?idx.push(a,b,c,b,d,c):idx.push(a,c,b,b,c,d)}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
   {const n=g.attributes.normal;for(let j=0;j<=NZ;j++)[0,1].forEach(h=>{const k=h*(NZ+1)*(NS+1)+j*(NS+1)+NS,v=new THREE.Vector3(0,n.getY(k),n.getZ(k)).normalize();n.setXYZ(k,v.x,v.y,v.z)})} // no crease down the middle
   /* Glassy X-ray look: nearly clear face-on, brighter where the surface curves away. Wheel openings are cut in the shader. */
   const uK=carBody.userData.nose={value:1},fold=sh=>{sh.uniforms.uK=uK;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uK;').replace('#include <begin_vertex>','#include <begin_vertex>\nif(transformed.z>0.)transformed.z*=uK;')}; // crash test: the nose shortens
   const skin=(c,lo,hi,arch)=>{const m=new THREE.MeshStandardMaterial({color:c,transparent:true,depthWrite:false,roughness:0.22,metalness:0.25});
     m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>','#include <begin_vertex>\nvObj=position;');fold(sh);
       sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vObj;').replace('#include <output_fragment>',(arch?'if(abs(vObj.x)>1.9&&min(length(vObj.zy-vec2(-.75,.02)),length(vObj.zy-vec2(-12.25,.02)))<1.5)discard;\n':'')+`float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);diffuseColor.a=mix(${lo.toFixed(3)},${hi.toFixed(3)},fr);\n#include <output_fragment>`)};return m};
   const body=new THREE.Mesh(g,skin(0x8fb4de,0.06,0.62,true));body.renderOrder=5;carBody.add(body);
   /* Glass: patches of the same surface, lifted slightly. */
   const patch=(z0,z1,t0,t1,n=14,k=5,lim)=>{const P=[],I=[];[1,-1].forEach((q,h)=>{const o=P.length/3;for(let j=0;j<=n;j++)for(let i=0;i<=k;i++){const z=z0+(z1-z0)*j/n,t=t0+(t1-t0)*i/k,[x,y]=pt(z,t);P.push(x*q*1.004,y+0.006,z)}for(let j=0;j<n;j++)for(let i=0;i<k;i++){const a=o+j*(k+1)+i,b=a+1,c=a+k+1,d=c+1;h?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}});const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();return G};
   const S=i=>i/11,gm=skin(0x2d4866,0.2,0.75,false);gm.roughness=0.05;
   [patch(-3.9,-7.75,S(6.25),S(8.1)),patch(-8.05,-12.2,S(6.25),S(8.1)),patch(-2.85,-5.9,S(9.1),1,12,6),patch(-10.7,-13.2,S(9.1),1,12,6)].forEach(p=>{const w=new THREE.Mesh(p,gm);w.renderOrder=6;carBody.add(w)});
   /* Panel gaps, drawn along the skin. */
   const L=[],line=(a,n=20)=>{[1,-1].forEach(q=>{let last=null;for(let k=0;k<=n;k++){const[z,t]=a(k/n),[x,y]=pt(z,t),p=[x*q*1.003,y+0.004,z];if(last)L.push(...last,...p);last=p}})};
   line(u=>[-2.75-0.15*u,S(1+5*u)]);line(u=>[-7.9,S(1+7.2*u)]);line(u=>[u<0.45?-10.75:-10.75-1.7*(u-0.45)/0.55,S(1.2+5*u)]);line(u=>[-2.75-8*u,S(1.05)]);line(u=>[-2.7-9.7*u,S(5.9)]);
   line(u=>[2.75-5.3*u,S(7.6)]);line(u=>[2.75+0.25*Math.sqrt(u),S(7.6+3.4*u)]);line(u=>[-13.5-2.5*u,S(7.4)]);line(u=>[-13.45,S(7.4+3.6*u)]);line(u=>[2.3+0.1*u,S(1+5*u)]);line(u=>[-15.2-0.1*u,S(1+5*u)]);
   const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(L,3));const lm=new THREE.LineBasicMaterial({color:0xa9c8ea,transparent:true,opacity:0.4});lm.onBeforeCompile=fold;carBody.add(new THREE.LineSegments(lg,lm));
   const ar=std(0x9dbbe0,0.3,0.2,{transparent:true,opacity:0.5});[-0.75,-12.25].forEach(z=>[-1,1].forEach(q=>{const t=mesh(new THREE.TorusGeometry(1.5,0.03,6,40,Math.PI*1.17),ar);t.rotation.set(0,Math.PI/2,0);t.geometry.rotateZ(-0.27);t.position.set(3.72*q,0.02,z);carBody.add(t)}));
   const tr=std(0x9dbbe0,0.3,0.4,{transparent:true,opacity:0.55});[-5.4,-9.6].forEach(z=>[-1,1].forEach(q=>carBody.add(rbox(0.05,0.07,0.6,0.02,tr,3.82*q,2.1,z))));
   [-1,1].forEach(q=>{const mr=rbox(0.55,0.4,0.24,0.12,tr,4.0*q,2.95,-3.95);carBody.add(mr)});
   /* seats: cushion, bolsters, back, headrest */
   const se=std(0x6f7884,0.85,0,{transparent:true,opacity:0.34,depthWrite:false,normalMap:TX.grain,normalScale:v2(0.3)}),A=[];
   const seat=(x,z,w)=>{A.push(rbox(w,0.34,1.7,0.16,se,x,0.3,z));[-1,1].forEach(q=>{const b=rbox(0.24,0.4,1.5,0.12,se,x+q*(w/2-0.06),0.42,z);A.push(b)});const T=(o,y,d)=>{o.rotation.x=-0.2;o.position.set(o.position.x,0.45+y*Math.cos(0.2)-d*Math.sin(0.2),z-0.85-y*Math.sin(0.2)-0+d*Math.cos(0.2));A.push(o)};
     T(rbox(w,2.1,0.32,0.18,se,x,0,0),1.1,0);[-1,1].forEach(q=>T(rbox(0.24,1.7,0.42,0.12,se,x+q*(w/2-0.06),0,0),0.95,0.06));T(rbox(w*0.55,0.5,0.24,0.12,se,x,0,0),2.5,0)};
   [-1,1].forEach(q=>seat(1.75*q,-6.6,1.55));A.push(rbox(5.4,0.36,1.7,0.16,se,0,0.32,-10.5));const bk=rbox(5.4,2.0,0.34,0.2,se,0,1.4,-11.55);bk.rotation.x=-0.22;A.push(bk);[-1.7,0,1.7].forEach(x=>{const h=rbox(0.8,0.42,0.24,0.12,se,x,2.6,-11.8);h.rotation.x=-0.22;A.push(h)});
   const da=ext([[-2.35,2.62],[-2.6,2.74],[-3.6,2.72],[-4.1,2.5],[-4.05,2.2],[-3.5,1.9],[-2.35,1.9]],6.9,std(0x565f6b,0.8,0,{transparent:true,opacity:0.16,depthWrite:false}),'x',0,0,0,{round:0.15});carBody.add(da);
   fuse(A).forEach(o=>carBody.add(o));
   carBody.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.userData.decor=true}})}

  /* ======== STAGE 3: cabin, electrics, safety ======== */
  /* instrument cluster with live canvas */
  const clusterCv=document.createElement('canvas');clusterCv.width=512;clusterCv.height=200;const clusterTx=new THREE.CanvasTexture(clusterCv);clusterTx.encoding=THREE.sRGBEncoding;
  {const hm=plas(0x1d1f23,0.6),bz=steel(0x8a9097,0.3),g=new THREE.Group();g.position.set(-1.7,2.97,-3.62);g.rotation.x=-0.22;
   g.add(rbox(1.5,0.62,0.18,0.12,hm,0,0,0.02),ext([[-0.8,0.24],[-0.6,0.37],[0.6,0.37],[0.8,0.24],[0.8,0.2],[0.58,0.32],[-0.58,0.32],[-0.8,0.2]],0.42,hm,'z',0,0,-0.12,{round:0.06}));[-0.425,0.425].forEach(x=>g.add(ringT(0.235,0.012,bz,'z',x,0,-0.092,40)));const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.36,0.53),new THREE.MeshBasicMaterial({map:clusterTx,toneMapped:false}));pl.rotation.y=Math.PI;pl.position.z=-0.095;g.add(pl);
   addPart('instrumentCluster',[g])}
  /* HVAC unit */
  const blower=new THREE.Group(),blendDoor=new THREE.Group(),recircDoor=new THREE.Group();let evapMesh=null;
  {const cm=plas(0x2b2e33,0.6),bm=std(0x9aa1a9,0.4,0.3),dm=plas(0x26292d,0.7),fm=std(0xe8e2d0,0.8,0),dk=plas(0x1a1c1f,0.7);
   const a=[xs(rbox(1.75,0.85,0.9,0.16,cm,-0.05,2.05,-2.75)),xs(turn([[0,-0.4],[0.4,-0.4],[0.46,-0.34],[0.46,0.3],[0.42,0.36],[0,0.36]],cm,'y',1.35,2.04,-2.75,32)),xs(rbox(0.6,0.16,0.7,0.06,cm,1.35,2.45,-2.75)),turn([[0,-0.1],[0.16,-0.1],[0.18,-0.08],[0.18,0.05],[0,0.05]],dk,'y',1.35,1.58,-2.75,24)];
   [-0.6,-0.05,0.5].forEach(x=>a.push(xs(box(0.025,0.89,0.94,cm,x,2.05,-2.75))));[-0.75,0.2,0.75].forEach(x=>a.push(rbox(0.07,0.1,0.03,0.01,bm,x,2.36,-3.21)));
   blower.position.set(1.35,2.0,-2.75);blower.add(cyl(0.3,0.3,0.04,bm,'y',0,-0.18,0));for(let k=0;k<16;k++){const an=k/16*Math.PI*2,b=box(0.1,0.32,0.02,bm,Math.cos(an)*0.24,0,Math.sin(an)*0.24);b.rotation.y=-an+0.5;blower.add(b)}a.push(inn(blower));
   a.push(inn(box(0.55,0.04,0.62,fm,1.35,2.33,-2.75)));for(let k=0;k<6;k++)a.push(inn(box(0.02,0.07,0.6,std(0xc9c2ae,0.8,0),1.13+k*0.09,2.37,-2.75)));
   evapMesh=inn(box(0.12,0.65,0.75,std(0x7fb2ff,0.4,0.3,{emissive:0x2a6bff,emissiveIntensity:0}),0.6,2.05,-2.75));a.push(evapMesh);
   for(let k=0;k<5;k++)a.push(inn(box(0.13,0.01,0.74,std(0xb9d4ff,0.4,0.4),0.6,1.78+k*0.13,-2.75)));
   a.push(inn(box(0.1,0.5,0.6,std(0xff9a5c,0.4,0.4),-0.15,1.98,-2.75)));
   blendDoor.position.set(0.22,1.8,-2.75);blendDoor.add(box(0.03,0.5,0.7,std(0xffd23f,0.5,0.2),0,0.25,0));a.push(inn(blendDoor));
   recircDoor.position.set(1.62,2.4,-2.75);recircDoor.add(box(0.38,0.03,0.5,std(0xffd23f,0.5,0.2),0.19,0,0));a.push(inn(recircDoor));
   ['vc1','vc2','vd','vp','ft'].forEach(k=>{const p=CABIN_PATHS[k].slice(0,3).map(q=>q.slice());if(k!=='ft')p[2][2]=-4.2;a.push(tube(p,k==='ft'?0.08:0.095,dm,18,12))});
   [[-0.4,2.62,-4.22],[0.4,2.62,-4.22],[-3.1,2.6,-4.22],[3.1,2.6,-4.22]].forEach(p=>{a.push(rbox(0.46,0.22,0.05,0.05,dk,p[0],p[1],p[2]+0.03));for(let k=0;k<4;k++){const b=box(0.38,0.012,0.05,bm,p[0],p[1]-0.06+k*0.04,p[2]);b.rotation.x=0.3;a.push(b)}});
   a.push(tube([[-1.95,0.4,0.9],[-2.3,1.2,0.4],[-2.3,1.38,-1.0],[-1.0,1.6,-2.15],[0.6,1.9,-2.55]],0.025,std(0xb5bac0,0.3,0.8),40));
   a.push(tube([[0.3,1.1,-0.5],[0.1,1.4,-1.6],[-0.1,1.6,-2.15],[-0.15,1.85,-2.6]],0.035,std(0x141516,0.8,0),30));
   addPart('hvacUnit',a)}
  /* lights */
  const lamps={head:[],tail:[],ind:[],beams:[]};
  {const hm=std(0xfff6d5,0.2,0.1,{emissive:0xfff0c0,emissiveIntensity:0.05}),tm=std(0x8a1c17,0.25,0.1,{emissive:0xff2a1a,emissiveIntensity:0.1}),hs=plas(0x191b1f,0.4),ch=steel(0xdfe3e8,0.1,1),lens=std(0xdfeaf5,0.05,0,{transparent:true,opacity:0.16,depthWrite:false}),bz=steel(0x9aa1a9,0.25);const a=[];
   [-1,1].forEach(sd=>{const im=std(0xc77d12,0.4,0.1,{emissive:0xffa000,emissiveIntensity:0});lamps[sd>0?'imL':'imR']=im;
     // headlamp: housing swept back round the corner, projector low beam, reflector high beam, light strip, clear cover
     const H=new THREE.Group();H.position.set(2.62*sd,1.42,2.72);H.rotation.y=0.42*sd;const out=[[-0.62,-0.13],[0.62,-0.18],[0.66,0.2],[0.2,0.24],[-0.6,0.08]].map(([x,y])=>[x*sd,y]);if(sd<0)out.reverse();
     H.add(ext(out,0.3,hs,'z',0,0,-0.08,{round:0.09,bev:0.03}),turn([[0.09,-0.02],[0.15,-0.02],[0.165,0.05],[0.15,0.06],[0.1,0.02],[0.09,-0.02]],bz,'z',0.2*sd,0.02,0.08,32),mesh(new THREE.SphereGeometry(0.115,24,12,0,Math.PI*2,0,Math.PI/2).rotateX(Math.PI/2),hm,0.2*sd,0.02,0.08));
     H.add(turn([[0.02,0],[0.07,0.02],[0.12,0.09],[0.128,0.09],[0.075,0.0],[0.02,-0.02]],ch,'z',-0.13*sd,-0.01,0.06,28),mesh(new THREE.SphereGeometry(0.03,14,10),hm,-0.13*sd,-0.01,0.09),rbox(0.62,0.028,0.03,0.012,hm,-0.12*sd,0.1,0.09));
     H.add(rbox(0.14,0.16,0.06,0.03,im,0.48*sd,0.05,0.08),ext(out,0.02,lens,'z',0,0,0.17,{round:0.09,bev:0.004}));a.push(H);
     // tail lamp
     const T=new THREE.Group();T.position.set(2.75*sd,2.45,-16.05);T.rotation.y=-0.5*sd;const to=[[-0.5,-0.05],[0.5,-0.3],[0.55,0.2],[-0.45,0.22]].map(([x,y])=>[x*sd,y]);if(sd<0)to.reverse();
     T.add(ext(to,0.18,hs,'z',0,0,0.04,{round:0.08}),rbox(0.36,0.14,0.05,0.04,tm,0.27*sd,0.06,-0.08),rbox(0.36,0.035,0.05,0.015,tm,-0.18*sd,0.13,-0.08),rbox(0.36,0.035,0.05,0.015,tm,-0.18*sd,0.05,-0.08),rbox(0.26,0.1,0.05,0.03,im,0.3*sd,-0.12,-0.08),ext(to,0.02,std(0xb3201a,0.08,0,{transparent:true,opacity:0.3,depthWrite:false}),'z',0,0,-0.13,{round:0.08,bev:0.004}));a.push(T);
     const cg=new THREE.ConeGeometry(1.6,7,24,1,true);cg.rotateX(-Math.PI/2);cg.translate(0,0,3.5);
     const bmat=new THREE.MeshBasicMaterial({color:0xfff2c8,transparent:true,opacity:0.1,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
     const bm=new THREE.Mesh(cg,bmat);bm.position.set(2.6*sd,1.45,3.05);bm.userData.nopick=true;bm.visible=false;lamps.beams.push(bm);a.push(bm)});
   lamps.hm=hm;lamps.tm=tm;addPart('lights',a)}
  /* wipers */
  const wiperArms=[];
  {const m=std(0x1d1f23,0.4,0.4),rb=rub(0x0c0d0f),al=cast(0x9aa0a8,0.45,0.75);const a=[cyl(0.12,0.12,0.26,al,'x',-0.4,2.1,-2.4),rail([[-1.35,2.32,-2.52],[0.75,2.32,-2.52]],0.05,0.05,m,2)];
   [[-1.35,2.4,-2.62],[0.75,2.4,-2.62]].forEach(p=>{const g=new THREE.Group();g.position.set(p[0],p[1],p[2]);g.rotation.x=-0.952;const arm=new THREE.Group();g.add(arm);
     arm.add(ext([[-0.04,-0.045],[0.5,-0.035],[1.05,-0.018],[1.05,0.018],[0.5,0.035],[-0.04,0.045]],0.035,m,'z',0,0,0.05),rail([[0.12,0,0.0],[1.05,0,0.035],[1.95,0,0.0]],0.045,0.025,m,14,[0,0,1]),box(1.82,0.012,0.045,rb,1.04,0,-0.005),rbox(0.12,0.05,0.05,0.01,m,1.05,0,0.03),turn([[0,-0.04],[0.055,-0.04],[0.055,0.03],[0.035,0.05],[0,0.05]],m,'z',0,0,0.05,18));wiperArms.push(arm);a.push(g)});
   addPart('wipers',a)}
  /* CAN network + body control unit */
  {const m=std(0x22d3ee,0.4,0.2);addPart('canBus',[tube(CAN_PATH,0.02,m,160),rbox(0.5,0.3,0.12,0.03,plas(0x3a3f47,0.5),-0.6,1.6,-3.6),rbox(0.4,0.07,0.08,0.012,plas(0xdfe3e8,0.5),-0.6,1.43,-3.6),rbox(0.3,0.12,0.02,0.01,plas(0xdfe3e8,0.5),-0.6,1.62,-3.665)])}
  /* pedals */
  const brakePedal=new THREE.Group(),accPedal=new THREE.Group(),cluPedal=new THREE.Group(); // the driver faces +z, so their right is -x
  {const m=std(0x2b2e33,0.45,0.4),pd=rub(0x16171a),st=steel(0x9ba1a9);
   brakePedal.position.set(-1.5,1.9,-3.5);brakePedal.add(rail([[0,0.02,0],[0,-0.45,-0.02],[0,-0.98,-0.16]],0.05,0.09,m,8,[0,0,1]),cyl(0.05,0.05,0.16,st,'x',0,0,0,16),rbox(0.38,0.27,0.05,0.05,pd,0,-1.0,-0.2));for(let k=0;k<5;k++)brakePedal.add(box(0.32,0.018,0.02,pd,0,-1.09+k*0.045,-0.23));
   accPedal.position.set(-2.05,1.6,-3.5);accPedal.add(rail([[0,0.02,0],[0,-0.35,-0.02],[0,-0.75,-0.14]],0.045,0.07,m,8,[0,0,1]),rbox(0.18,0.2,0.14,0.03,m,0,0.02,0.05),rbox(0.22,0.5,0.045,0.05,pd,0,-0.78,-0.18));for(let k=0;k<7;k++)accPedal.add(box(0.17,0.016,0.02,pd,0,-0.96+k*0.06,-0.205));
   cluPedal.position.set(-0.98,1.9,-3.5);cluPedal.add(rail([[0,0.02,0],[0,-0.45,-0.02],[0,-0.98,-0.16]],0.05,0.09,m,8,[0,0,1]),cyl(0.05,0.05,0.16,st,'x',0,0,0,16),rbox(0.3,0.27,0.05,0.05,pd,0,-1.0,-0.2));for(let k=0;k<5;k++)cluPedal.add(box(0.25,0.018,0.02,pd,0,-1.09+k*0.045,-0.23));onBox('manual',cluPedal);
   addPart('pedals',[brakePedal,accPedal,cluPedal,tube([[-1.5,1.4,-3.6],[-1.8,1.2,-2.8],[-2.05,1.0,-2.05]],0.02,std(0x9ba1a9,0.35,0.7),16)])}
  /* body structure: crumple zones + safety cage, as pressed box sections */
  const crumpleF=new THREE.Group();
  {const cg=std(0xe0b01a,0.42,0.45),ca=std(0xc93a34,0.42,0.45),a=[];
   crumpleF.position.set(0,0,-1.4);[-1,1].forEach(q=>{crumpleF.add(rail([[2.45*q,0.5,0],[2.45*q,0.5,2.2],[2.4*q,0.5,4.1]],0.26,0.36,cg,10));for(let k=0;k<6;k++)crumpleF.add(rbox(0.3,0.4,0.05,0.04,cg,2.45*q,0.5,1.1+k*0.5));crumpleF.add(rbox(0.42,0.5,0.05,0.05,cg,2.4*q,0.5,4.12))});crumpleF.add(rail([[-2.85,0.5,4.0],[-1.6,0.5,4.26],[0,0.5,4.32],[1.6,0.5,4.26],[2.85,0.5,4.0]],0.18,0.36,cg,20));a.push(crumpleF);
   [-1,1].forEach(q=>{
     a.push(rail([[2.45*q,0.5,-1.4],[2.45*q,0.05,-2.0],[2.45*q,-0.5,-2.7],[2.45*q,-0.55,-5.5]],0.28,0.24,ca,16));                // front rail running under the floor
     a.push(rail([[3.5*q,-0.5,-2.2],[3.55*q,-0.5,-7.5],[3.5*q,-0.5,-12.4]],0.26,0.42,ca,10));                                        // sill
     a.push(rail([[3.52*q,-0.45,-2.45],[3.55*q,1.0,-2.4],[3.5*q,2.3,-2.75]],0.2,0.42,ca,10,[0,0,1]));                               // hinge pillar
     a.push(rail([[3.5*q,2.2,-2.6],[3.1*q,3.55,-4.35],[2.72*q,4.65,-5.95],[2.6*q,4.98,-7.0],[2.6*q,5.08,-8.4],[2.6*q,4.9,-10.2],[2.7*q,4.35,-11.5],[2.95*q,3.3,-13.3]],0.16,0.24,ca,40)); // A-pillar, roof rail, C-pillar
     a.push(rail([[3.55*q,-0.4,-7.9],[3.5*q,1.2,-7.9],[3.38*q,2.6,-7.92],[2.62*q,5.0,-8.0]],0.16,0.46,ca,18,[0,0,1]));             // B-pillar
     a.push(ext([[-8.35,-0.3],[-7.45,-0.3],[-7.7,0.35],[-8.1,0.35]],0.1,ca,'x',3.56*q,0,0,{round:0.08}));
     a.push(rail([[2.95*q,3.3,-13.3],[3.3*q,2.4,-13.9],[3.3*q,0.6,-14.1]],0.16,0.3,ca,10,[0,0,1]));
     a.push(rail([[2.4*q,-0.45,-12.5],[2.4*q,0.1,-13.3],[2.4*q,0.3,-14.0],[2.4*q,0.3,-16.2]],0.24,0.3,cg,14))});
   a.push(rail([[-2.65,4.72,-6.1],[0,4.86,-6.0],[2.65,4.72,-6.1]],0.2,0.1,ca,8),rail([[-2.6,5.04,-8.0],[0,5.18,-8.0],[2.6,5.04,-8.0]],0.24,0.08,ca,8),rail([[-2.62,4.72,-10.6],[0,4.84,-10.7],[2.62,4.72,-10.6]],0.24,0.1,ca,8),rail([[-3.5,-0.45,-7.0],[3.5,-0.45,-7.0]],0.34,0.2,ca,4),rail([[-3.5,-0.4,-9.0],[3.5,-0.4,-9.0]],0.34,0.2,ca,4),rail([[-3.45,1.75,-2.4],[3.45,1.75,-2.4]],0.24,0.26,ca,4),rail([[-2.7,0.3,-16.1],[0,0.3,-16.3],[2.7,0.3,-16.1]],0.2,0.34,cg,10));
   addPart('bodyStructure',a)}
  /* airbags + SRS unit */
  const bags=[];let srsM=null;
  {const bm=std(0xf5f5f0,0.9,0,{transparent:true,opacity:0.92}),cm=std(0x2b2e33,0.6,0.1);const a=[];
   const d=new THREE.Mesh(new THREE.SphereGeometry(0.6,24,16),bm);d.position.set(-1.7,3.1,-5.45);d.userData.sc=[1,0.95,1.0];d.scale.setScalar(0.001);bags.push(dyn(d));a.push(d);
   const p2=new THREE.Mesh(new THREE.SphereGeometry(0.75,24,16),bm);p2.position.set(1.7,2.95,-4.6);p2.userData.sc=[1,0.85,1.0];p2.scale.setScalar(0.001);bags.push(dyn(p2));a.push(p2);
   a.push(rbox(0.8,0.05,0.44,0.08,cm,1.7,2.76,-3.55));
   srsM=std(0xa3e635,0.5,0.2,{emissive:0xa3e635,emissiveIntensity:0});a.push(rbox(0.36,0.12,0.36,0.04,srsM,0,-0.1,-5.8),rbox(0.46,0.03,0.24,0.03,cm,0,-0.16,-5.8),rbox(0.24,0.08,0.08,0.015,cm,0,-0.1,-5.58));
   [-1,1].forEach(sd=>a.push(box(0.12,0.12,0.12,std(0xf472d0,0.45,0.1),2.0*sd,0.8,2.5)));
   addPart('airbags',a)}
  /* seatbelts */
  let beltM=null;
  {beltM=std(0x3a3f47,0.75,0,{emissive:0xa3e635,emissiveIntensity:0,normalMap:TX.grain,normalScale:v2(0.4)});const rm=plas(0x26292d,0.6),red=plas(0xc4231a,0.45);const a=[];
   [-1,1].forEach(sd=>{const x0=3.35*sd,cx=1.75*sd,bx=0.85*sd;
     a.push(rail([[x0-0.05*sd,3.4,-7.75],[cx+0.4*sd,2.6,-7.2],[cx,1.65,-7.05],[bx,0.5,-7.0]],0.2,0.022,beltM,24,[0,0.35,1]),rail([[x0,0.35,-7.4],[cx,0.6,-6.85],[bx,0.5,-7.0]],0.2,0.022,beltM,16,[0,1,0.3]),rail([[x0,0.35,-7.85],[x0+0.03*sd,2.0,-7.83],[x0-0.05*sd,3.4,-7.78]],0.2,0.022,beltM,10,[1,0,0]));
     a.push(rbox(0.08,0.24,0.14,0.03,rm,x0,3.42,-7.78),rbox(0.05,0.05,0.13,0.01,red,bx,0.56,-6.98));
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
  {const pm=steel(0xd9dde2,0.3,0.8),rg=std(0x33373d,0.4,0.6),rm=cast(0x8f959d,0.4,0.85);const a=[];
   CX.forEach(x=>{const g=new THREE.Group();g.position.x=x;g.add(turn([[0,-0.09],[0.19,-0.09],[0.205,-0.085],[0.215,-0.06],[0.215,0.08],[0.205,0.09],[0.15,0.09],[0.12,0.075],[0,0.072]],pm,'y',0,0,0,36),cyl(0.045,0.045,0.36,rm,'x',0,-0.01,0,18));
     [0.05,0.02,-0.02].forEach(y=>g.add(cyl(0.218,0.218,0.012,rg,'y',0,y,0)));pistons.push(g);a.push(g);
     const rd=dyn(ext([[-0.05,-0.5],[0.05,-0.5],[0.034,-0.36],[0.026,0.4],[0.03,0.5],[-0.03,0.5],[-0.026,0.4],[-0.034,-0.36]],0.05,rm,'x',x,0,0,{bev:0.008}));rods.push(rd);a.push(rd)});
   addPart('pistons',a)}
  const crankG=new THREE.Group();
  {const m=steel(0x969ca4,0.3,0.92),cw=cast(0x7d838b,0.45,0.85);crankG.position.set(0,YC,0);
   crankG.add(cyl(0.06,0.06,2.75,m,'x',-0.55,0,0));
   CX.forEach((x,i)=>{const s=Math.cos(OFF[i]);crankG.add(cyl(0.065,0.065,0.16,m,'x',x,R*s,0));
     [-0.1,0.1].forEach(dx=>{crankG.add(ext([[-0.075,R+0.075],[0.075,R+0.075],[0.09,0.04],[0.19,-0.06],[0.17,-0.17],[0.08,-0.225],[-0.08,-0.225],[-0.17,-0.17],[-0.19,-0.06],[-0.09,0.04]].map(([z,y])=>[z,y*s]).sort(()=>0),0.045,cw,'x',x+dx,0,0,{round:0.04}))})});
   crankG.add(cyl(0.3,0.3,0.05,m,'x',0.7,0,0));for(let k=0;k<6;k++){const an=k/6*Math.PI*2;crankG.add(hex(0.026,0.03,cw,'x',0.735,Math.cos(an)*0.17,Math.sin(an)*0.17))}[-1.75,-1.15,-0.55,0.05,0.62].forEach(x=>crankG.add(cyl(0.085,0.085,0.1,m,'x',x,0,0,24)));
   {const rl=gearG(0.155,0.02,36,std(0xf472d0,0.4,0.5),2);rl.position.x=-1.2;crankG.add(rl)}
   addPart('crankshaft',[crankG])}
  const camG=new THREE.Group();
  {const m=steel(0xa2a8b0,0.26,0.92);camG.position.set(0,1.2,0);[-1.75,-1.15,-0.55,0.05,0.62].forEach(x=>camG.add(cyl(0.062,0.062,0.08,m,'x',x,0,0,24)));camG.add(cyl(0.045,0.045,2.6,m,'x',-0.55,0,0));
   CX.forEach((x,i)=>{[-0.085,0.085].forEach((dx,j)=>{const eg=[];for(let k=0;k<20;k++){const an=k/20*Math.PI*2,c=Math.cos(an),r=0.055+0.036*Math.pow(Math.max(0,c),2.2);eg.push([Math.sin(an)*r,c*r])}const lb=ext(eg,0.05,m,'x',x+dx,0,0,{bev:0.004});lb.rotation.x=(i*1.6+j*2.4);camG.add(lb)})});
   {const cs=gearG(0.15,0.03,32,m);cs.position.x=-1.9;camG.add(cs)}
   addPart('camshaft',[camG])}
  {const im=std(0x4da3ff,0.3,0.6),em=std(0xff8a3d,0.3,0.6),spm=steel(0xb9bec4,0.3);const a=[];
   CX.forEach((x,i)=>{[[-0.11,'i'],[0.11,'e']].forEach(([z,t])=>{[-0.085,0.085].forEach(dx=>{const g=new THREE.Group();const mt=t==='i'?im:em;
     g.add(turn([[0,-0.008],[0.052,-0.008],[0.056,-0.002],[0.05,0.008],[0.024,0.028],[0.012,0.055],[0.012,0.24],[0,0.24]],mt,'y',0,0,0,20),turn([[0.012,0.2],[0.034,0.2],[0.034,0.215],[0.012,0.225]],spm,'y',0,0,0,16));{const c=[];for(let k=0;k<=30;k++){const an=k/30*Math.PI*2*3.5;c.push(new THREE.Vector3(Math.cos(an)*0.028,0.11+k/30*0.095,Math.sin(an)*0.028))}g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),36,0.0045,5,false),spm))}g.position.set(x+dx,HB-0.01,z);
     valves.push({g,t,i});a.push(g)})})});
   addPart('valves',a)}
  /* ---- transmission internals (X-ray) ---- */
  const gear=(r,w,n,m)=>gearG(r,w,n,m);
  const impG=new THREE.Group(),turG=new THREE.Group();
  {const im=std(0xff8a3d,0.4,0.5),tu=std(0xffc94a,0.4,0.5),st=std(0x9aa1a9,0.4,0.6),fp=std(0x8d939b,0.4,0.7);
   const base=new THREE.Group();base.position.set(0.93,YC,0);
   base.add(cyl(0.34,0.34,0.015,fp,'x',-0.14,0,0));
   const bowl=[[0.07,-0.02],[0.16,-0.035],[0.25,-0.03],[0.32,0.0],[0.345,0.06],[0.33,0.06],[0.305,0.015],[0.24,-0.012],[0.16,-0.016],[0.07,0.0],[0.07,-0.02]];impG.add(turn(bowl,im,'x',-0.095,0,0,44));turG.add(turn(bowl,tu,'X',0.095,0,0,44));[[impG,im,-0.1],[turG,tu,0.1]].forEach(([G,m,x])=>G.add(turn([[0.03,-0.03],[0.09,-0.03],[0.09,0.03],[0.03,0.03],[0.03,-0.03]],m,'x',x,0,0,28)));
   for(let k=0;k<22;k++){const an=k/22*Math.PI*2;
     const b1=box(0.07,0.2,0.012,im,-0.05,Math.cos(an)*0.22,Math.sin(an)*0.22);b1.rotation.x=an;impG.add(b1);
     const b2=box(0.07,0.2,0.012,tu,0.05,Math.cos(an+0.2)*0.22,Math.sin(an+0.2)*0.22);b2.rotation.x=an+0.2;turG.add(b2)}
   {const rg=gearG(0.55,0.03,64,std(0x9aa1a9,0.35,0.75));rg.position.x=-0.14;impG.add(rg)}
   base.add(cyl(0.1,0.1,0.04,st,'x',0,0,0));
   for(let k=0;k<8;k++){const an=k/8*Math.PI*2,b=box(0.03,0.06,0.01,st,0,Math.cos(an)*0.1,Math.sin(an)*0.1);b.rotation.x=an;base.add(b)}
   base.add(impG);base.add(turG);addPart('torqueConverter',[base],'cvt')}
  const PRI={y:YC,z:0},SEC={y:0.38,z:-0.42},PXc=1.35;
  const sheaveGeo=dir=>{const g=new THREE.LatheGeometry([[0.045,0],[0.235,0.09],[0.24,0.105],[0.045,0.125]].map(([r,a])=>new THREE.Vector2(r,a)),40);g.rotateZ(dir>0?-Math.PI/2:Math.PI/2);return g};
  const priG=new THREE.Group(),secG=new THREE.Group(),sheaves=[];let beltMesh=null;
  {const pm=std(0xff8a3d,0.35,0.6,{side:THREE.DoubleSide}),sm=std(0x6fd46a,0.35,0.55,{side:THREE.DoubleSide}),sh=std(0x9aa1a9,0.35,0.75),bm=std(0xd5dae0,0.3,0.85,{normalMap:normalTex(32,4,u=>(u*2)%1<0.22?0:1,1.2,[14,1])});
   priG.position.set(PXc,PRI.y,PRI.z);secG.position.set(PXc,SEC.y,SEC.z);
   [[priG,pm,'p'],[secG,sm,'s']].forEach(([g,m,w])=>{[1,-1].forEach(dir=>{const sv=mesh(sheaveGeo(dir),m,0,0,0);
       for(let k=0;k<3;k++){const an=k/3*Math.PI*2,mk=box(0.012,0.1,0.03,sh,dir*0.127,Math.cos(an)*0.15,Math.sin(an)*0.15);mk.rotation.x=an;sv.add(mk)}
       g.add(dyn(sv));sheaves.push({m:sv,dir,w})});
     g.add(cyl(0.045,0.045,0.6,sh,'x',w==='p'?-0.15:0.08,0,0))});
   beltMesh=dyn(mesh(new THREE.BufferGeometry(),bm,PXc,0,0));
   addPart('cvtPulleys',[priG,secG,beltMesh],'cvt')}
  function beltGeo(rp,rs){const pts=[];[[PRI.z,PRI.y,rp],[SEC.z,SEC.y,rs]].forEach(([z,y,r])=>{for(let k=0;k<48;k++){const an=k/48*Math.PI*2;pts.push([z+Math.cos(an)*r,y+Math.sin(an)*r])}});
    const h=hull(pts);return strapGeo(h,0,0.13,0.036,120)}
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
   addPart('finalDrive',[ringG,pinG],'cvt')}
  /* fx: bores + chambers */
  {const bm=new THREE.MeshBasicMaterial({color:0x9fb3c8,transparent:true,opacity:0.12,depthWrite:false,side:THREE.DoubleSide});
   CX.forEach(x=>{fx.add(mesh(new THREE.CylinderGeometry(0.235,0.235,0.85,32,1,true),bm,x,0.62,0));
     const cm=new THREE.MeshStandardMaterial({color:0xff8a1e,emissive:0xff8a1e,emissiveIntensity:0.7,transparent:true,opacity:0.5,depthWrite:false});
     const c=mesh(new THREE.CylinderGeometry(0.212,0.212,1,28),cm,x,0.9,0);c.castShadow=false;chambers.push(c);fx.add(c)})}

  /* centers */
  const tmpB=new THREE.Box3();
  const measure=objs=>{for(const id in objs){tmpB.setFromObject(objs[id].g);const c=new THREE.Vector3(),s=new THREE.Vector3();tmpB.getCenter(c);tmpB.getSize(s);objs[id].c=c;objs[id].r=s.length()/2}};
  const setC=(objs,list)=>list.forEach(([id,c,r])=>{objs[id].c.set(c[0],c[1],c[2]);objs[id].r=r});
  measure(partObj);measure(boxObjs.cvt);
  partObj.pistons.c.set(-0.55,0.7,0);
  [['torqueConverter',[0.93,0.15,0],0.45],['cvtPulleys',[1.35,0.27,-0.21],0.55],['finalDrive',[1.62,0.15,-0.65],0.5]].forEach(q=>setC(boxObjs.cvt,[q]));
  [['wheels',[3.3,0,-0.75],1.5],['rearWheels',[3.3,0,-12.25],1.5],['rearSuspension',[0,0.2,-11.8],3],['steeringRack',[0,-0.25,-1.55],2.4],['absUnit',[2.45,0.55,-1.8],0.8],['strut',[2.75,0.9,-0.75],0.8],['driveshafts',[2.2,0,-0.75],1.0],['fans',[1.0,0.92,1.8],0.9]].forEach(([id,c,r])=>{partObj[id].c.set(c[0],c[1],c[2]);partObj[id].r=r});partObj.valves.c.set(-0.55,1.05,0);partObj.camshaft.c.set(-0.55,1.2,0);partObj.crankshaft.c.set(-0.55,0.15,0);


  /* ======== Transmissions ========
     Each type has {dir, tick(sim)}: dir is which way the engine turns so that the wheels roll forwards (every pair of
     meshing gears reverses the spin, a belt doesn't), tick poses its moving parts. Types other than the CVT are built
     the first time they're chosen. Input shaft: on the crank axis. Output shaft: SEC. */
  const BX={cvt:{dir:1,tick(s){impG.rotation.x=-s.theta;turG.rotation.x=priG.rotation.x=-s.tAng;secG.rotation.x=pinG.rotation.x=-s.wAng*2.85;ringG.rotation.x=s.wAng;setRatio(s.drive.on?s.ratio:2.5)}}};
  const make={};
  /* A pair of helical gears that really mesh: n1 teeth on the input side at a, n2 on the output side at b ([y,z]).
     off is the resting angle of the second gear that puts its teeth in the first one's gaps. */
  function gearPair(n1,n2,a,b,x,w,m1,m2,hand=1){const D=Math.hypot(a[0]-b[0],a[1]-b[1]),r1=D*n1/(n1+n2),r2=D-r1,t1=Math.PI*2/n1,t2=Math.PI*2/n2,f=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const mk=(r,n,h,m,p)=>{const g=gearG(r-0.015,w,n,m),q=g.children[0].geometry.attributes.position;for(let i=0;i<q.count;i++){const c=Math.cos(h*q.getX(i)),s=Math.sin(h*q.getX(i)),y=q.getY(i),z=q.getZ(i);q.setXYZ(i,q.getX(i),y*c-z*s,y*s+z*c)}g.position.set(x,p[0],p[1]);return g};
    const h=hand*0.42/r1;return{g1:mk(r1,n1,h,m1,a),g2:mk(r2,n2,-h*n1/n2,m2,b),k:n1/n2,off:f+Math.PI-t2*(0.5-f/t1),r1,r2}}
  /* Case section: a wall wrapped round the given circles [z,y,r]. */
  const wrap=(circles,x0,x1,m)=>ext(loopPts(circles,0),x1-x0,m,'x',(x0+x1)/2,0,0,{bev:0.02});
  const flange=(circles,x,m,st,n)=>{const h=loopPts(circles,0.03),L=[0];for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length];L.push(L[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
    const o=[ext(h,0.05,m,'x',x,0,0,{bev:0.008})],T=L[L.length-1];for(let k=0;k<n;k++){const d=(k+0.5)/n*T,i=Math.min(h.length-1,L.findIndex((v,j)=>L[j+1]>=d)),a=h[i],b=h[(i+1)%h.length],t=(d-L[i])/((L[i+1]-L[i])||1);o.push(hex(0.026,0.075,st,'x',x,a[1]+(b[1]-a[1])*t,a[0]+(b[0]-a[0])*t))}return o};
  const IN=[YC,0],OUT=[SEC.y,SEC.z],DIFF=[0,-0.75];

  const glow=(ms,cs,k)=>ms.forEach((m,j)=>{m.emissive.setHex(cs[j]);m.emissiveIntensity=k});
  /* Synchro hubs, sleeves, baulk rings, forks and rails. S: [x, shaft centre, sides that lock a gear, rail offset, rail length]; R: rail centres [y,z]. */
  function sleeves(S,R,shS){const slv=[],hubs=[],forks=[],list=[],hb=steel(0x7f868e,0.35,0.8),sl=std(0xf2c01c,0.35,0.55),br=std(0xb87333,0.4,0.6),fk=std(0xd9dde2,0.4,0.6),rs=shS.clone();
    S.forEach(([x,c,sides,ro,rl],j)=>{const h=new THREE.Group();h.position.set(x,c[0],c[1]);h.add(cyl(0.1,0.1,0.05,hb,'x',0,0,0,28));for(let k=0;k<3;k++){const an=k/3*Math.PI*2,b=box(0.045,0.025,0.03,br,0,Math.cos(an)*0.1,Math.sin(an)*0.1);b.rotation.x=an;h.add(b)}hubs.push(h);list.push(h);
      const s=new THREE.Group();s.position.set(x,c[0],c[1]);s.add(turn([[0.108,-0.034],[0.15,-0.034],[0.155,-0.028],[0.155,-0.013],[0.14,-0.011],[0.14,0.011],[0.155,0.013],[0.155,0.028],[0.15,0.034],[0.108,0.034],[0.108,-0.034]],sl,'x',0,0,0,36));for(let k=0;k<12;k++){const an=k/12*Math.PI*2,b=box(0.012,0.014,0.02,hb,0.03,Math.cos(an)*0.15,Math.sin(an)*0.15);b.rotation.x=an;s.add(b)}slv.push(s);list.push(s);
      sides.forEach(q=>list.push(turn([[0.1,-0.007],[0.132,-0.007],[0.128,0.007],[0.1,0.007],[0.1,-0.007]],br,'x',x+q*0.047,c[0],c[1],28)));
      const r=R[j],dy=r[0]-c[0],dz=r[1]-c[1],L=Math.hypot(dy,dz),an=Math.atan2(dz,dy),f=new THREE.Group();f.position.set(x,0,0);
      const tg=new THREE.TorusGeometry(0.162,0.0115,8,24,Math.PI*1.05);tg.rotateZ(-0.08);tg.rotateY(Math.PI/2);const arc=mesh(tg,fk,0,c[0],c[1]);arc.rotation.x=an;f.add(arc);
      const stem=box(0.022,L-0.17,0.05,fk,0,c[0]+Math.cos(an)*(0.17+(L-0.17)/2),c[1]+Math.sin(an)*(0.17+(L-0.17)/2));stem.rotation.x=an;f.add(stem,cyl(0.03,0.03,0.07,fk,'x',0,r[0],r[1],16),cyl(0.014,0.014,rl,rs,'x',ro,r[0],r[1],10));forks.push(f);list.push(f)});
    return{list,pose(v,ang){S.forEach((q,j)=>{const x=q[0]+v[j]*0.034;slv[j].position.x=x;forks[j].position.x=x;slv[j].rotation.x=hubs[j].rotation.x=ang(j)})}}}
  /* Final drive with teeth that match the type's ratio. Returns a function that poses it from the output shaft's angle. */
  function finalGears(B,M,more=[]){const g1=std(0x6fd46a,0.35,0.55),ca=std(0x9aa1a9,0.35,0.7),ring=new THREE.Group(),q=gearPair(M.fdT[0],M.fdT[1],OUT,DIFF,1.62,0.07,g1,g1,-1);ring.position.set(1.62,0,-0.75);q.g2.position.set(0,0,0);
    ring.add(q.g2,cyl(0.13,0.13,0.22,ca,'x',0,0,0),cyl(0.02,0.02,0.3,ca,'z',0,0,0));[-1,1].forEach(sd=>ring.add(cyl(0.05,0.035,0.05,ca,'z',0,0,sd*0.16)));addPart('finalDrive',[ring,q.g1,...more],B);
    return A=>{q.g1.rotation.x=-A;ring.rotation.x=A*q.k+q.off}}
  /* Cabin selector for the types that change gear themselves. */
  function selector(B,marks){const bk=plas(0x17181b),sv=steel(0xc4c9cf,0.25),kn=std(0x1b1c1f,0.4,0.1),tr=std(0x9aa1a9,0.35,0.7),lev=new THREE.Group();lev.position.set(0,0.3,-5.3);
    lev.add(cyl(0.028,0.032,0.75,sv,'y',0,0.4,0,16),rbox(0.2,0.2,0.3,0.07,kn,0,0.86,0),box(0.02,0.09,0.08,sv,0.105,0.88,0.02));
    const pt=decal(0.13,0.52,(c,w,h)=>{c.fillStyle='#15171b';c.fillRect(0,0,w,h);c.fillStyle='#e9edf1';c.font=`700 ${w*0.6}px Barlow,sans-serif`;c.textAlign='center';marks.forEach((t,i)=>c.fillText(t,w/2,h*(0.2+0.76*i/marks.length)))});pt.rotation.set(-Math.PI/2,0,Math.PI);pt.position.set(-0.17,0.375,-5.3);
    addPart('gearSelector',[lev,pt,rbox(0.75,0.5,1.5,0.1,bk,0,0.08,-5.3),rbox(0.52,0.04,0.8,0.04,tr,0,0.33,-5.3),rbox(0.1,0.03,0.6,0.02,bk,0,0.35,-5.3),tube([[0,0,-4.7],[0.2,-0.15,-3.8],[0.9,0.4,-2.6],[1.35,0.95,-1.6],[1.5,0.9,-0.6]],0.022,rub(),40,8)],B);return lev}
  /* AMT: electro-hydraulic unit that works the clutch and the forks. */
  function actuator(B){const al=cast(0xb4bac1,0.45,0.7),bk=plas(0x202327),st=zinc(),sc=std(0xf472d0,0.4,0.45),res=glass(0xe9e2cf,0.55),a=[];
    a.push(rbox(0.42,0.2,0.3,0.03,al,1.62,0.93,-0.06),rbox(0.3,0.07,0.22,0.02,bk,1.62,1.06,-0.06),cyl(0.075,0.075,0.3,bk,'z',1.92,0.95,0,24),cyl(0.05,0.05,0.05,st,'z',1.92,0.95,0.17,16),turn([[0,-0.09],[0.06,-0.08],[0.085,-0.03],[0.085,0.03],[0.06,0.08],[0,0.09]],std(0x2b2e33,0.4,0.5),'y',1.35,1.03,-0.12,24),turn([[0,-0.07],[0.055,-0.07],[0.055,0.05],[0.03,0.08],[0,0.08]],res,'y',1.45,1.02,0.14,20),
      cyl(0.055,0.055,0.26,sc,'x',1.13,0.86,0.12,20),cyl(0.02,0.02,0.16,st,'x',0.95,0.86,0.12,12),tube([[1.26,0.86,0.12],[1.36,0.9,0.1],[1.45,0.93,0.0]],0.014,st,14,8),cyl(0.045,0.045,0.18,sc,'x',1.62,0.86,0.15,18),rbox(0.07,0.035,0.24,0.02,st,1.74,0.8,0.05));
    a.push(...bolts(st,'y',[[1.45,1.04,-0.18],[1.79,1.04,-0.18],[1.45,1.04,0.06],[1.79,1.04,0.06]],0.018));addPart('amtActuator',a,B)}
  /* Manual gearbox. The automated manual (AMT) is the same box with actuators in place of the driver's hand and foot. */
  const layshaft=B=>{const M=BOX[B],amt=B==='amt',shS=steel(0x9aa1a9,0.35,0.75),or=0xff8a3d,gn=0x6fd46a;
   /* case: bell housing, gear section, differential bulge, end cover */
   {const m=cast(0x8f969e,0.46,0.75),st=zinc(),bk=plas(0x24272b),a=[],RL=[-0.02,0.6,0.12];
    a.push(turn([[0,-0.62],[0.63,-0.62],[0.63,-0.56],[0.6,-0.54],[0.53,-0.36],[0.5,-0.33],[0,-0.33]],m,'x',1.4,0.3,-0.12,44));
    for(let k=0;k<12;k++){const an=(k+0.5)/12*Math.PI*2;if(k%2)a.push(hex(0.03,0.06,st,'x',0.85,0.3+Math.cos(an)*0.6,-0.12+Math.sin(an)*0.6));const b=box(0.24,0.06,0.024,m,0.97,0.3+Math.cos(an)*0.55,-0.12+Math.sin(an)*0.55);b.rotation.x=an;a.push(b)}
    const A=[[0,YC,0.24],[SEC.z,SEC.y,0.42],RL],C=[[0,YC,0.31],[SEC.z,SEC.y,0.32],RL],E=[[0,YC,0.27],[SEC.z,SEC.y,0.25]],F=[[DIFF[1],DIFF[0],0.46],[SEC.z,SEC.y,0.42],[0,YC,0.26]];
    a.push(wrap(A,1.05,1.46,m),wrap(F,1.44,1.8,m),wrap(C,1.78,2.12,m),wrap(E,2.12,2.27,m),...flange(A,1.44,m,st,14),...flange(C,2.11,m,st,12));
    [1.15,1.25,1.35,1.9,2.0].forEach(x=>a.push(ext(loopPts(x<1.5?A:C,0.014),0.022,m,'x',x,0,0,{bev:0.004})));                 // cast ribs
    a.push(turn([[0,-0.24],[0.17,-0.24],[0.19,-0.21],[0.2,0.18],[0.17,0.21],[0,0.21]],m,'x',1.62,0,-0.75,32));
    a.push(cyl(0.085,0.1,0.14,m,'y',1.62,0.76,-0.06),rbox(0.05,0.2,0.09,0.02,st,0.9,0.8,0.12));
    if(!amt)a.push(cyl(0.03,0.03,0.12,st,'y',1.62,0.88,-0.06,14),rbox(0.3,0.035,0.07,0.02,st,1.72,0.94,-0.06),cyl(0.028,0.028,0.07,bk,'y',1.84,0.98,-0.06,14),rbox(0.07,0.035,0.24,0.02,st,1.62,0.905,0.05),cyl(0.028,0.028,0.07,bk,'y',1.62,0.94,0.15,14)); // gear selector shaft and levers
    if(!amt)a.push(cyl(0.06,0.06,0.26,m,'x',1.13,0.86,0.12,20),cyl(0.02,0.02,0.16,st,'x',0.95,0.86,0.12,12),tube([[1.26,0.86,0.12],[1.42,0.9,0.1],[1.6,1.02,-0.5],[1.5,0.95,-1.5]],0.016,bk,24,8)); // clutch slave cylinder and its fork
    a.push(hex(0.045,0.05,st,'z',1.62,0.02,-1.2),hex(0.04,0.05,st,'y',1.62,-0.46,-0.72),rbox(0.4,0.1,0.24,0.03,bk,1.9,0.86,-0.42));
    addPart('transmission',a,B)}
   /* clutch: orange turns with the engine, yellow with the gearbox */
   const fly=new THREE.Group(),disc=new THREE.Group(),plate=new THREE.Group(),fing=new THREE.Group(),rel=new THREE.Group();
   {const om=std(or,0.4,0.5),fw=steel(0x8d939b,0.35,0.8),ye=std(0xffc94a,0.55,0.25),lin=std(0x8a6a3c,0.9,0.05),bl=std(0x3a7bd5,0.4,0.4),sp=steel(0xc9ced4,0.3),rg=std(0x9aa1a9,0.35,0.75);
    fly.position.set(0,YC,0);disc.position.set(0,YC,0);rel.position.set(0,YC,0);
    {const g=gearG(0.55,0.03,64,rg);g.position.x=0.79;fly.add(g)}
    fly.add(cyl(0.53,0.53,0.03,fw,'x',0.785,0,0,44),turn([[0.2,-0.008],[0.4,-0.008],[0.4,0.008],[0.2,0.008],[0.2,-0.008]],fw,'x',0.808,0,0,44));
    for(let k=0;k<6;k++){const an=k/6*Math.PI*2,b=box(0.15,0.012,0.13,om,0.875,Math.cos(an)*0.425,Math.sin(an)*0.425);b.rotation.x=an;const f=box(0.012,0.06,0.13,om,0.806,Math.cos(an)*0.45,Math.sin(an)*0.45);f.rotation.x=an;fly.add(b,f,hex(0.018,0.025,sp,'x',0.82,Math.cos(an)*0.462,Math.sin(an)*0.462))}
    fly.add(turn([[0.27,-0.006],[0.43,-0.006],[0.43,0.006],[0.27,0.006],[0.27,-0.006]],om,'x',0.95,0,0,44));
    plate.add(turn([[0.2,-0.014],[0.39,-0.014],[0.39,0.012],[0.33,0.02],[0.2,0.012],[0.2,-0.014]],om,'x',0,0,0,44));fly.add(dyn(plate));
    for(let k=0;k<18;k++){const an=k/18*Math.PI*2,b=box(0.008,0.2,0.05,sp,0,0,0);b.rotation.z=-0.17;const q=new THREE.Group();q.add(b);b.position.set(0.018,0.21,0);q.rotation.x=an;q.updateMatrix();b.updateMatrix();b.applyMatrix4(q.matrix);fing.add(b)}
    fing.add(ringT(0.31,0.008,sp,'x',0,0,0));fing.position.x=0.93;fly.add(fing);
    disc.add(turn([[0.06,-0.004],[0.3,-0.004],[0.3,0.004],[0.06,0.004],[0.06,-0.004]],ye,'x',0,0,0,40),cyl(0.085,0.085,0.06,ye,'x',0,0,0,24));
    for(let k=0;k<12;k++){const a0=k/12*Math.PI*2,q=[];for(let j=0;j<=4;j++){const t=a0+j/4*0.44;q.push([Math.sin(t)*0.38,Math.cos(t)*0.38])}for(let j=4;j>=0;j--){const t=a0+j/4*0.44;q.push([Math.sin(t)*0.24,Math.cos(t)*0.24])}disc.add(ext(q,0.028,k%2?lin:ye,'x',0,0,0,{bev:0.004}))}
    for(let k=0;k<6;k++){const an=(k+0.5)/6*Math.PI*2,c=cyl(0.02,0.02,0.075,bl,'z',0,Math.cos(an)*0.15,Math.sin(an)*0.15,12);c.rotation.x=an;disc.add(c)}
    rel.add(turn([[0.055,-0.025],[0.1,-0.025],[0.105,0],[0.085,0.03],[0.055,0.03],[0.055,-0.025]],sp,'x',0,0,0,28));{const f=rail([[0.02,0.02,0.09],[0.03,0.3,0.12],[-0.06,0.66,0.12]],0.05,0.035,rg,8);rel.add(f)}
    addPart('clutch',[fly,disc,rel],B)}
   /* gears: 1 and 2 spin freely on the output shaft, 3, 4 and 5 on the input shaft */
   const GX=[0,1.16,1.36,1.76,1.96,2.07],inS=new THREE.Group(),outS=new THREE.Group(),G=[null];
   {const list=[inS,outS];inS.position.set(0,YC,0);outS.position.set(0,SEC.y,SEC.z);
    inS.add(cyl(0.045,0.045,1.45,shS,'x',1.5,0,0));outS.add(cyl(0.05,0.05,1.15,shS,'x',1.66,0,0));for(let k=0;k<8;k++){const an=k/8*Math.PI*2;[[inS,0.86,0.18],[inS,1.86,0.09],[inS,2.16,0.09]].forEach(([g,x,w])=>g.add(box(w,0.012,0.012,shS,x,Math.cos(an)*0.046,Math.sin(an)*0.046)))}
    for(let i=1;i<=5;i++){const [n1,n2]=M.teeth[i],m1=std(or,0.35,0.6),m2=std(gn,0.35,0.55),q=gearPair(n1,n2,IN,OUT,GX[i],0.062,m1,m2,i%2?1:-1),free=i<3?q.g2:q.g1,sd=i===1||i===3?1:-1,fm=i<3?m2:m1;
     free.add(cyl(0.125,0.125,0.02,fm,'x',sd*0.038,0,0,24));for(let k=0;k<20;k++){const an=k/20*Math.PI*2,b=box(0.014,0.018,0.014,fm,sd*0.044,Math.cos(an)*0.126,Math.sin(an)*0.126);b.rotation.x=an;free.add(b)} // dog teeth the sleeve locks onto
     q.m=[m1,m2];G.push(q);list.push(q.g1,q.g2)}
    {const rm=std(0xc58be8,0.4,0.5),a=gearG(0.085,0.05,12,rm);a.position.x=1.47;inS.add(a);const id=gearG(0.1,0.05,14,rm);id.position.set(1.53,YC+0.16,0.19);list.push(id,cyl(0.02,0.02,0.24,shS,'x',1.5,YC+0.16,0.19))}                // reverse gear and its idler, parked out of mesh
    addPart('gearShafts',list,B)}
   const SL=sleeves([[1.26,OUT,[-1,1],0.24,0.5],[1.86,IN,[-1,1],-0.12,0.7],[2.165,IN,[-1],-0.32,0.5]],[[0.6,-0.085],[0.6,-0.025],[0.6,0.035]],shS);
   addPart('synchros',SL.list,B);
   const fd=finalGears(B,M);
   /* gear lever and cables (whole car) */
   let lev=new THREE.Group();
   if(amt){lev=selector(B,['R','N','A','M']);actuator(B)}else{const bk=plas(0x17181b),sv=steel(0xc4c9cf,0.25),kn=std(0x1b1c1f,0.4,0.1),tr=std(0x9aa1a9,0.35,0.7),cb=rub(),a=[];lev.position.set(0,0.42,-5.3);
    lev.add(cyl(0.03,0.035,0.95,sv,'y',0,0.45,0,16),turn([[0,-0.13],[0.05,-0.13],[0.1,-0.04],[0.125,0.05],[0.1,0.12],[0.05,0.14],[0,0.14]],kn,'y',0,1.0,0,24));
    const pt=decal(0.17,0.17,(c,w,h)=>{c.fillStyle='#e9edf1';c.strokeStyle='#e9edf1';c.lineWidth=w*0.03;c.font=`700 ${w*0.2}px Barlow,sans-serif`;c.textAlign='center';[.2,.5,.8].forEach((x,i)=>{c.beginPath();c.moveTo(w*x,h*.3);c.lineTo(w*x,h*.7);c.stroke();c.fillText(['1','3','5'][i],w*x,h*.22);c.fillText(['2','4','R'][i],w*x,h*.92)});c.beginPath();c.moveTo(w*.2,h*.5);c.lineTo(w*.8,h*.5);c.stroke()});pt.rotation.set(-Math.PI/2,0,Math.PI);pt.position.set(0,1.143,0);lev.add(pt);
    a.push(lev,rbox(0.75,0.5,1.5,0.1,bk,0,0.08,-5.3),rbox(0.5,0.04,0.7,0.04,tr,0,0.34,-5.3),turn([[0,0],[0.2,0],[0.19,0.05],[0.13,0.12],[0.14,0.15],[0.07,0.24],[0.045,0.26],[0,0.26]],rub(0x1a1b1d),'y',0,0.35,-5.3,24));
    a.push(tube([[-0.06,0.1,-4.9],[0.1,-0.1,-3.8],[0.9,0.5,-2.6],[1.3,1.1,-1.5],[1.84,1.0,-0.4],[1.84,0.98,-0.08]],0.028,cb,60,8),tube([[0.06,0.1,-4.9],[0.25,-0.12,-3.8],[0.8,0.55,-2.6],[1.1,1.1,-1.5],[1.55,1.02,-0.3],[1.62,0.95,0.13]],0.028,cb,60,8));
    addPart('gearLever',a,B)}
   measure(boxObjs[B]);setC(boxObjs[B],[['clutch',[0.88,0.15,0],0.5],['gearShafts',[1.6,0.27,-0.21],0.62],['synchros',[1.7,0.4,-0.15],0.55],['finalDrive',[1.62,0.15,-0.65],0.5],[amt?'gearSelector':'gearLever',[0,0.9,-5.3],0.8]]);
   BX[B]={dir:-1,tick(s,lit){const t=s.mt,Ai=s.tAng,Ao=s.wAng*M.fd,c=t.clu;
     fly.rotation.x=s.theta;disc.rotation.x=inS.rotation.x=Ai;outS.rotation.x=-Ao;fd(Ao);
     plate.position.x=0.872+0.032*c;disc.position.x=0.836+0.01*c;fing.scale.x=1-1.7*c;rel.position.x=0.99-0.045*c;
     for(let i=1;i<=5;i++){const q=G[i];if(i<3){q.g1.rotation.x=Ai;q.g2.rotation.x=-Ai*q.k+q.off}else{q.g2.rotation.x=-Ao;q.g1.rotation.x=(q.off+Ao)/q.k}
       if(lit)glow(q.m,[or,gn],t.at===i?0.5:0)}
     SL.pose(t.sl,j=>j?Ai:-Ao);
     if(amt)lev.rotation.x=t.lz*0.16;else{lev.rotation.z=-t.lx*0.13;lev.rotation.x=t.lz*0.16;cluPedal.rotation.x=0.42*c}}}};
  make.manual=()=>layshaft('manual');make.amt=()=>layshaft('amt');
  /* Dual-clutch: odd gears on the inner input shaft (yellow), even gears on the hollow outer one (blue). */
  make.dct=()=>{const B='dct',M=BOX.dct,shS=steel(0x9aa1a9,0.35,0.75),yo=0xffc94a,be=0x4d9dff,gn=0x6fd46a,or=0xff8a3d;
   {const m=cast(0x8f969e,0.46,0.75),st=zinc(),a=[],RL=[-0.06,0.62,0.12];
    a.push(turn([[0,-0.62],[0.63,-0.62],[0.63,-0.56],[0.6,-0.54],[0.55,-0.36],[0.52,-0.33],[0,-0.33]],m,'x',1.4,0.3,-0.12,44));
    for(let k=0;k<12;k++){const an=(k+0.5)/12*Math.PI*2;if(k%2)a.push(hex(0.03,0.06,st,'x',0.85,0.3+Math.cos(an)*0.6,-0.12+Math.sin(an)*0.6));const b=box(0.24,0.06,0.024,m,0.97,0.3+Math.cos(an)*0.565,-0.12+Math.sin(an)*0.565);b.rotation.x=an;a.push(b)}
    const A=[[0,YC,0.34],[SEC.z,SEC.y,0.36],RL],F=[[-0.75,0,0.46],[SEC.z,SEC.y,0.4],[0,YC,0.33],RL],C=[[0,YC,0.27],[SEC.z,SEC.y,0.42],RL],E=[[0,YC,0.2],[SEC.z,SEC.y,0.3]];
    a.push(wrap(A,1.05,1.46,m),wrap(F,1.44,1.8,m),wrap(C,1.78,2.16,m),wrap(E,2.16,2.25,m),...flange(A,1.44,m,st,14),...flange(C,2.15,m,st,14));
    [1.15,1.25,1.35,1.9,2.0].forEach(x=>a.push(ext(loopPts(x<1.5?A:C,0.014),0.022,m,'x',x,0,0,{bev:0.004})));
    a.push(turn([[0,-0.24],[0.17,-0.24],[0.19,-0.21],[0.2,0.18],[0.17,0.21],[0,0.21]],m,'x',1.62,0,-0.75,32),hex(0.045,0.05,st,'z',1.62,0.02,-1.2),hex(0.04,0.05,st,'y',1.62,-0.46,-0.72));
    addPart('transmission',a,B)}
   {const bk=plas(0x202327),al=cast(0xb4bac1,0.45,0.7),st=zinc(),sc=std(0xf472d0,0.4,0.45),a=[xs(rbox(0.72,0.42,0.12,0.04,al,1.56,0.2,0.42)),xs(rbox(0.44,0.26,0.07,0.03,bk,1.48,0.24,0.5)),xs(rbox(0.14,0.16,0.09,0.02,bk,1.82,0.26,0.5)),xs(tube([[1.82,0.32,0.52],[1.9,0.5,0.5],[1.9,0.8,0.2],[1.8,0.95,-0.4],[1.6,1.0,-1.6]],0.028,bk,30,8))];
    for(let k=0;k<5;k++)a.push(cyl(0.032,0.032,0.09,sc,'z',1.3+k*0.115,0.05,0.5,16));a.push(...bolts(st,'z',[[1.24,0.37,0.485],[1.88,0.37,0.485],[1.24,0.03,0.485],[1.88,0.03,0.485]],0.02));addPart('mechatronics',a,B)}
   const fly=new THREE.Group(),d1=new THREE.Group(),d2=new THREE.Group(),p1=new THREE.Group(),p2=new THREE.Group(),r1=new THREE.Group(),r2=new THREE.Group();
   {const om=std(or,0.4,0.5),fw=steel(0x8d939b,0.35,0.8),sp=steel(0xc9ced4,0.3),lin=std(0x8a6a3c,0.9,0.05);[fly,d1,d2,r1,r2].forEach(g=>g.position.set(0,YC,0));
    {const g=gearG(0.55,0.03,64,std(0x9aa1a9,0.35,0.75));g.position.x=0.79;fly.add(g)}
    fly.add(cyl(0.53,0.53,0.025,fw,'x',0.78,0,0,44),turn([[0.2,-0.01],[0.42,-0.01],[0.42,0.01],[0.2,0.01],[0.2,-0.01]],om,'x',0.885,0,0,44),turn([[0.27,-0.006],[0.45,-0.006],[0.45,0.006],[0.27,0.006],[0.27,-0.006]],om,'x',0.99,0,0,44));
    for(let k=0;k<6;k++){const an=k/6*Math.PI*2,b=box(0.2,0.012,0.11,om,0.89,Math.cos(an)*0.44,Math.sin(an)*0.44);b.rotation.x=an;fly.add(b)}
    [p1,p2].forEach(p=>{p.add(turn([[0.21,-0.01],[0.39,-0.01],[0.39,0.01],[0.21,0.01],[0.21,-0.01]],om,'x',0,0,0,44));fly.add(p)});
    [[d1,yo],[d2,be]].forEach(([g,c])=>{const m=std(c,0.5,0.25);g.add(turn([[0.06,-0.004],[0.3,-0.004],[0.3,0.004],[0.06,0.004],[0.06,-0.004]],m,'x',0,0,0,40),cyl(0.085,0.085,0.04,m,'x',0,0,0,24));for(let k=0;k<12;k++){const a0=k/12*Math.PI*2,q=[];for(let j=0;j<=4;j++){const t=a0+j/4*0.44;q.push([Math.sin(t)*0.38,Math.cos(t)*0.38])}for(let j=4;j>=0;j--){const t=a0+j/4*0.44;q.push([Math.sin(t)*0.24,Math.cos(t)*0.24])}g.add(ext(q,0.022,k%2?lin:m,'x',0,0,0,{bev:0.003}))}});
    r1.add(turn([[0.055,-0.02],[0.09,-0.02],[0.09,0.02],[0.055,0.02],[0.055,-0.02]],std(yo,0.35,0.6),'x',0,0,0,28));r2.add(turn([[0.105,-0.02],[0.15,-0.02],[0.15,0.02],[0.105,0.02],[0.105,-0.02]],std(be,0.35,0.6),'x',0,0,0,28));
    addPart('twinClutch',[fly,d1,d2,r1,r2],B)}
   const GX=[0,1.91,1.13,2.11,1.335,1.72,1.44],sI=new THREE.Group(),sO=new THREE.Group(),outS=new THREE.Group(),G=[null];
   {const ym=std(yo,0.35,0.6),bm=std(be,0.35,0.6),list=[sI,sO,outS];sI.position.set(0,YC,0);sO.position.set(0,YC,0);outS.position.set(0,SEC.y,SEC.z);
    sI.add(cyl(0.036,0.036,1.42,ym,'x',1.51,0,0));sO.add(turn([[0.042,-0.33],[0.062,-0.33],[0.062,0.33],[0.042,0.33],[0.042,-0.33]],bm,'x',1.22,0,0,28));outS.add(cyl(0.05,0.05,1.15,shS,'x',1.62,0,0));
    for(let k=0;k<4;k++){const an=k/4*Math.PI*2;sI.add(box(0.12,0.012,0.012,ym,1.62,Math.cos(an)*0.037,Math.sin(an)*0.037));sO.add(box(0.1,0.012,0.012,bm,1.23,Math.cos(an)*0.062,Math.sin(an)*0.062))}
    for(let i=1;i<=6;i++){const c=i%2?yo:be,m1=std(c,0.35,0.6),m2=std(gn,0.35,0.55),q=gearPair(M.teeth[i][0],M.teeth[i][1],IN,OUT,GX[i],0.058,m1,m2,i%3?1:-1),sd=i===3||i===4?-1:1;
     q.g2.add(cyl(0.125,0.125,0.018,m2,'x',sd*0.036,0,0,24));for(let k=0;k<20;k++){const an=k/20*Math.PI*2,b=box(0.012,0.018,0.014,m2,sd*0.042,Math.cos(an)*0.126,Math.sin(an)*0.126);b.rotation.x=an;q.g2.add(b)}
     q.m=[m1,m2];q.c=[c,gn];G.push(q);list.push(q.g1,q.g2)}
    addPart('dctGears',list,B)}
   const SL=sleeves([[1.233,OUT,[-1,1],0.2,0.5],[1.537,OUT,[-1],-0.1,0.6],[2.01,OUT,[-1,1],-0.2,0.55],[1.815,OUT,[-1],0.05,0.7]],[[0.69,-0.13],[0.67,-0.07],[0.69,-0.01],[0.65,-0.19]],shS);addPart('dctSynchros',SL.list,B);
   const fd=finalGears(B,M),lev=selector(B,['P','R','N','D']);
   measure(boxObjs[B]);setC(boxObjs[B],[['twinClutch',[0.88,0.15,0],0.5],['mechatronics',[1.55,0.22,0.4],0.8],['dctGears',[1.6,0.27,-0.21],0.62],['dctSynchros',[1.65,0.42,-0.3],0.55],['finalDrive',[1.62,0.15,-0.65],0.5],['gearSelector',[0,0.8,-5.3],0.8]]);
   BX.dct={dir:-1,tick(s,lit){const t=s.mt,Ao=s.wAng*M.fd;fly.rotation.x=s.theta;d1.rotation.x=sI.rotation.x=t.a[0];d2.rotation.x=sO.rotation.x=t.a[1];outS.rotation.x=-Ao;fd(Ao);
     const e1=1-t.grip[0],e2=1-t.grip[1];p1.position.x=0.827-0.02*e1;d1.position.x=0.855-0.006*e1;d2.position.x=0.915+0.006*e2;p2.position.x=0.943+0.02*e2;r1.position.x=1.03+0.02*t.grip[0];r2.position.x=1.03-0.02*t.grip[1];
     for(let i=1;i<=6;i++){const q=G[i],A=t.a[i%2?0:1];q.g1.rotation.x=A;q.g2.rotation.x=-A*q.k+q.off;if(lit)glow(q.m,q.c,s.drive.on&&t.g===i?0.5:s.drive.on&&t.ready===i?0.14:0)}
     SL.pose(t.sl,()=>-Ao);lev.rotation.x=t.lz*0.16}}};

  /* Six-speed automatic: one simple planetary set, then a double (Ravigneaux) set, steered by three clutches and two brakes.
     The angles follow from the tooth counts, so every gear really meshes. */
  make.auto=()=>{const B='auto',M=BOX.auto,gn=0x6fd46a,Z=M.z,ax=[YC,0],TAU=Math.PI*2;
   const G1=(n,k,w,m)=>gearG(n*k-0.009,w,n,m,0,0.018);
   const ringIn=(n,k,w,m,R)=>{const P=[],st=TAU/n,r=n*k;for(let i=0;i<72;i++){const a=i/72*TAU;P.push([Math.sin(a)*R,Math.cos(a)*R])}const h=[];for(let i=0;i<n;i++){const a=i*st;[[-0.36,0.009],[-0.19,-0.009],[0.19,-0.009],[0.36,0.009]].forEach(([o,d])=>h.push([Math.sin(a+o*st)*(r+d),Math.cos(a+o*st)*(r+d)]))}const g=new THREE.Group();g.add(ext(P,w,m,'x',0,0,0,{holes:[h],bev:0.004}));return g};
   const meshOff=(f,n1,n2)=>f+Math.PI-TAU/n2*(0.5-f/(TAU/n1)); // resting angle of gear 2, at direction f from gear 1
   const rot=(g,x)=>{g.position.set(x,YC,0);return g},parts=[],K1=0.0072,K2=0.27/36;
   const cy=0x22c7c0,om=std(0xffc94a,0.35,0.6),ca1=std(cy,0.4,0.5),ca2=std(0xb58cff,0.4,0.5),s1m=std(0xff7aa8,0.35,0.6),s2m=std(0x4d9dff,0.35,0.6),pl=steel(0xc9ced4,0.3),rgm=std(gn,0.35,0.55),fixM=cast(0x6d737b,0.5,0.7);
   /* front set: fixed sun, input ring, slower carrier */
   const fr=rot(ringIn(Z.fr,K2,0.07,om,0.31),1.19),fs=rot(G1(Z.fs,K2,0.06,fixM),1.19),fc=rot(new THREE.Group(),1.19),fp=[];
   const inp=rot(new THREE.Group(),0);inp.add(cyl(0.034,0.034,1.1,om,'x',1.55,0,0));fr.add(...[0,1,2,3,4,5].map(k=>{const an=k/6*TAU,b=box(0.012,0.25,0.05,om,-0.05,Math.cos(an)*0.165,Math.sin(an)*0.165);b.rotation.x=an;return b}));
   for(let k=0;k<3;k++){const f=k/3*TAU,o=(Z.fs+Z.fp)*K2,g=G1(Z.fp,K2,0.06,pl);g.position.set(0,Math.cos(f)*o,Math.sin(f)*o);g.userData.off=meshOff(f,Z.fs,Z.fp);fp.push(g);fc.add(g,cyl(0.018,0.018,0.13,ca1,'x',0.02,Math.cos(f)*o,Math.sin(f)*o,12))}
   fc.add(turn([[0.05,-0.008],[0.25,-0.008],[0.25,0.008],[0.05,0.008],[0.05,-0.008]],ca1,'x',0.055,0,0,36));
   /* double set: two suns, long and short planets on one carrier, output ring */
   const X2=1.6,X1=1.715,su2=rot(G1(Z.s2,K1,0.06,s2m),X2),su1=rot(G1(Z.s1,K1,0.06,s1m),X1),car=rot(new THREE.Group(),0),lp=[],sp=[],rg=rot(ringIn(Z.r,K1,0.07,rgm,0.332),X2),oL=(Z.s2+Z.lp)*K1,oS=(Z.s1+Z.sp)*K1,dd=(Z.lp+Z.sp)*K1,be=Math.acos((oL*oL+oS*oS-dd*dd)/(2*oL*oS));
   for(let k=0;k<3;k++){const f=k/3*TAU,y=Math.cos(f)*oL,z=Math.sin(f)*oL,g=G1(Z.lp,K1,0.18,pl);g.position.set((X1+X2)/2,y,z);g.userData.off=meshOff(f,Z.s2,Z.lp);lp.push(g);
     const f2=f+be,y2=Math.cos(f2)*oS,z2=Math.sin(f2)*oS,h=G1(Z.sp,K1,0.06,ca2.clone());h.position.set(X1,y2,z2);const fc2=Math.atan2(z2-z,y2-y);h.userData.off=fc2+Math.PI-TAU/Z.sp*(0.5-(fc2-g.userData.off)/(TAU/Z.lp));sp.push(h);
     car.add(g,h,cyl(0.018,0.018,0.26,ca2,'x',(X1+X2)/2+0.01,y,z,12),cyl(0.015,0.015,0.13,ca2,'x',X1+0.03,y2,z2,12))}
   car.add(turn([[0.05,-0.008],[0.095,-0.008],[0.095,0.008],[0.05,0.008],[0.05,-0.008]],ca2,'x',1.785,0,0,32));
   for(let k=0;k<6;k++){const f=(k>>1)/3*TAU+(k%2?be:0),o=k%2?oS:oL,L=o+0.03-0.08,b=box(0.016,L,0.05,ca2,1.785,Math.cos(f)*(0.08+L/2),Math.sin(f)*(0.08+L/2));b.rotation.x=f;car.add(b)}
   const ringOff=(()=>{const g=lp[0];return -TAU/Z.r*((0-g.userData.off)/(TAU/Z.lp)+0.5)})(),s1Off=(()=>{const h=sp[0],f=be;return f-TAU/Z.s1*(0.5-(f+Math.PI-h.userData.off)/(TAU/Z.sp))})();
   /* transfer gears to the second shaft */
   const T=gearPair(M.tr[0],M.tr[1],ax,OUT,1.475,0.06,rgm,std(gn,0.35,0.55),1);T.g1.position.set(1.475-X2,0,0);const tg=new THREE.Group();tg.position.set(1.475,YC,0);const tgi=T.g1;tgi.position.set(0,0,0);tg.add(tgi);
   for(let k=0;k<6;k++){const an=k/6*TAU,b=box(0.12,0.012,0.05,rgm,1.53-X2,Math.cos(an)*0.322,Math.sin(an)*0.322);b.rotation.x=an;rg.add(b)}{const w=turn([[0.24,-0.006],[0.328,-0.006],[0.328,0.006],[0.24,0.006],[0.24,-0.006]],rgm,'x',1.48-X2,0,0,36);rg.add(w)}
   const cs=new THREE.Group();cs.position.set(0,SEC.y,SEC.z);cs.add(cyl(0.045,0.045,0.5,steel(0x9aa1a9,0.35,0.75),'x',1.58,0,0));
   /* hollow shafts that feed the suns, colour-matched */
   su1.add(cyl(0.05,0.05,0.42,s1m,'x',-0.22,0,0,20));su2.add(turn([[0.058,-0.11],[0.075,-0.11],[0.075,0.11],[0.058,0.11],[0.058,-0.11]],s2m,'x',-0.12,0,0,20));
   addPart('planetary',[fr,fs,fc,inp,rg,tg,su1,su2,car],B);
   /* clutch and brake packs: [x, inner radius, outer radius, colour of the inner plates' member] */
   const packs=[[1.31,0.13,0.21,0xff7aa8],[1.31,0.24,0.32,0x4d9dff],[1.93,0.12,0.22,0xb58cff],[1.4,0.27,0.37,0x4d9dff],[1.86,0.29,0.39,0xb58cff]].map(([x,a,b,c],i)=>{const g=rot(new THREE.Group(),x),I=new THREE.Group(),O=new THREE.Group(),im=std(c,0.55,0.2),fm=std(0x8a6a3c,0.9,0.05),st=steel(0xb9bec4,0.3),brake=i>2,fx=fixM.clone();
     for(let k=0;k<3;k++){const xx=(k-1)*0.026;I.add(turn([[a,-0.004],[b-0.015,-0.004],[b-0.015,0.004],[a,0.004],[a,-0.004]],fm,'x',xx-0.006,0,0,40));O.add(turn([[a+0.02,-0.004],[b,-0.004],[b,0.004],[a+0.02,0.004],[a+0.02,-0.004]],st,'x',xx+0.007,0,0,40))}
     for(let k=0;k<8;k++){const an=k/8*TAU,q=box(0.07,0.012,0.03,im,0,Math.cos(an)*a,Math.sin(an)*a);q.rotation.x=an;I.add(q);const w=box(0.08,0.012,0.04,brake?fx:st,0,Math.cos(an)*(b+0.004),Math.sin(an)*(b+0.004));w.rotation.x=an;O.add(w)}
     g.add(I,O);return{g,I,O,m:[fm,im],c:[0xff9a3d,c]}});
   addPart('clutchPacks',packs.map(p=>p.g),B);
   {const al=cast(0xb4bac1,0.45,0.7),sc=std(0xf472d0,0.4,0.45),bk=plas(0x202327),st=zinc(),a=[inn(rbox(0.7,0.09,0.5,0.03,al,1.55,-0.31,0.02)),inn(rbox(0.6,0.02,0.42,0.02,bk,1.55,-0.37,0.02))];for(let k=0;k<6;k++)a.push(inn(cyl(0.032,0.032,0.1,sc,'z',1.28+k*0.108,-0.31,0.31,16)));for(let k=0;k<4;k++)a.push(inn(cyl(0.018,0.018,0.4,st,'x',1.55,-0.262,-0.14+k*0.09,12)));
    a.push(inn(turn([[0.07,-0.02],[0.26,-0.02],[0.28,0],[0.26,0.02],[0.07,0.02],[0.07,-0.02]],al,'x',1.095,YC,0,36)),xs(rbox(0.22,0.14,0.1,0.02,plas(0x202327),1.9,0.3,0.46)));addPart('valveBody',a,B)}
   {const m=cast(0x8f969e,0.46,0.75),st=zinc(),bk=plas(0x24272b),a=[];
    a.push(turn([[0,-0.62],[0.63,-0.62],[0.63,-0.56],[0.6,-0.54],[0.5,-0.32],[0.47,-0.3],[0.465,0.55],[0.44,0.62],[0.36,0.68],[0,0.68]],m,'x',1.4,YC+0.02,0,44));
    for(let k=0;k<14;k++){const an=k/14*TAU,c=Math.cos(an),q=Math.sin(an);if(q>-0.55){const b=box(0.8,0.05,0.022,m,1.52,YC+0.02+c*0.475,q*0.475);b.rotation.x=an;a.push(b)}if(k%2)a.push(hex(0.03,0.06,st,'x',0.85,YC+0.02+c*0.6,q*0.6));a.push(hex(0.024,0.05,st,'x',2.04,YC+0.02+c*0.42,q*0.42))}
    const F=[[-0.75,0,0.46],[SEC.z,SEC.y,0.3],[0,YC,0.44]];a.push(wrap(F,1.36,1.82,m),...flange(F,1.8,m,st,14));a.push(turn([[0,-0.24],[0.17,-0.24],[0.19,-0.21],[0.2,0.21],[0.17,0.24],[0,0.24]],m,'x',1.62,0,-0.75,32));
    a.push(rbox(0.96,0.14,0.74,0.05,m,1.55,-0.37,0.03),rbox(1.02,0.03,0.8,0.05,m,1.55,-0.31,0.03));for(let k=0;k<5;k++)a.push(hex(0.024,0.03,st,'y',1.14+k*0.205,-0.45,0.36));
    a.push(cyl(0.022,0.022,0.3,st,'y',1.3,0.76,0.05,12),rbox(0.09,0.05,0.09,0.02,bk,1.3,0.92,0.05),rbox(0.3,0.1,0.18,0.03,bk,1.55,0.68,0.0));addPart('transmission',a,B)}
   boxObjs[B].torqueConverter=boxObjs.cvt.torqueConverter; // the same converter as the CVT's
   const fd=finalGears(B,M,[T.g2,cs]),lev=selector(B,['P','R','N','D']),tc=boxObjs[B].torqueConverter,keep=[tc.c.clone(),tc.r];
   measure(boxObjs[B]);tc.c.copy(keep[0]);tc.r=keep[1];setC(boxObjs[B],[['planetary',[1.5,0.17,0],0.55],['clutchPacks',[1.6,0.15,0],0.55],['finalDrive',[1.6,0.15,-0.65],0.5],['gearSelector',[0,0.8,-5.3],0.8]]);
   BX.auto={dir:-1,tick(s,lit){const t=s.mt,In=s.tAng,C=t.c,S=t.s,L=S-C,R=C-L*Z.s2/Z.r,Sm=C-L*Z.s2/Z.s1,C1=In*Z.fr/(Z.fr+Z.fs);
     impG.rotation.x=s.theta;turG.rotation.x=inp.rotation.x=In;fr.rotation.x=In+FR0;fc.rotation.x=C1;fp.forEach(g=>{g.rotation.x=g.userData.off+C1*Z.fs/Z.fp});
     car.rotation.x=C;su2.rotation.x=S;su1.rotation.x=Sm+s1Off;rg.rotation.x=R+ringOff;const Lp=-L*Z.s2/Z.lp;lp.forEach(g=>{g.rotation.x=g.userData.off+Lp});sp.forEach(g=>{g.rotation.x=g.userData.off-Lp*Z.lp/Z.sp});
     tg.rotation.x=R;const A=R*T.k;T.g2.rotation.x=-A+T.off;cs.rotation.x=-A;fd(A);
     const inner=[Sm,S,C,S,C],outer=[C1,C1,In,0,0];packs.forEach((p,i)=>{const e=t.pk[i];p.I.rotation.x=inner[i];p.O.rotation.x=outer[i];p.g.scale.x=1.12-0.42*e;if(!s.partLit)glow(p.m,p.c,0.55*e)});lev.rotation.x=t.lz*0.16}};
   const FR0=-TAU/Z.fr*((0-fp[0].userData.off)/(TAU/Z.fp)+0.5)};
  /* Swap the transmission: returns its {dir, tick}. */
  function useBox(id){if(!BX[id])make[id]();for(const k in boxObjs)for(const p in boxObjs[k]){const o=boxObjs[k][p];if(k!==id){o.g.visible=false;o.meshes.forEach(m=>{m.visible=false});if(partObj[p]===o)delete partObj[p]}}
    for(const p in boxObjs[id]){partObj[p]=boxObjs[id][p];partObj[p].g.visible=true}return BX[id]}

  const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
  return {ghostM,bayM,renderer,scene,camera,controls,HOME,clusterCv,clusterTx,blower,blendDoor,recircDoor,evapMesh,lamps,wiperArms,brakePedal,accPedal,useBox,crumpleF,bags,srsM,beltM,dummyG,barrier,sun,carBody,frontPiv,rearGs,shoes,beamG,rSprings,swRot,rackBar,tieRods,partObj,pick,fx,pistons,rods,chambers,valves,sparks,crankG,camG,pulleys,fanBlades,wheelGs,altRot,acRot,acPist,catCore,sprays,tDisc,stArm,pinion,pads,bDia,mcPis,wpImp,tValve,opIn,opOut,flows:buildFlows(scene,CX),ray,mouse,CX,YC,R,LR,HB,OFF};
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
