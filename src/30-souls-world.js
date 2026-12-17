/* ---------- SOULS ---------- */
const S={scene:new THREE.Scene(),hero:null,fx:[],patches:[],built:false,emit:[],candles:[],fogs:[],lights:[]};
const ARENA=15.5;
let composer=null,gradePass=null;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const GradeShader={uniforms:{tDiffuse:{value:null},time:{value:0},res:{value:new THREE.Vector2(1,1)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float time;uniform vec2 res;varying vec2 vUv;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.8);
 c*=mix(vec3(.88,.96,1.08),vec3(1.08,1.,.86),smoothstep(.02,.45,l));
 vec2 d=vUv-.5;c*=1.-dot(d,d)*1.3;c=pow(max(c,0.),vec3(1./2.2));c+=(hash(vUv*res+fract(time*7.)*100.)-.5)*.045;gl_FragColor=vec4(c,1.);}`};

/* procedural textures */
function tnoise(N,base,oct,seed){let s=seed*7919+13;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};const out=new Float32Array(N*N);let amp=1,tot=0;
  for(let o=0;o<oct;o++){const f=base<<o,g=new Float32Array(f*f);for(let i=0;i<f*f;i++)g[i]=rnd();const cs=N/f;
    for(let y=0;y<N;y++){const gy=y/cs,iy=Math.floor(gy),y0=iy%f,y1=(iy+1)%f;let ty=gy-iy;ty=ty*ty*(3-2*ty);
      for(let x=0;x<N;x++){const gx=x/cs,ix=Math.floor(gx),x0=ix%f,x1=(ix+1)%f;let tx=gx-ix;tx=tx*tx*(3-2*tx);const a=g[y0*f+x0],b=g[y0*f+x1],c=g[y1*f+x0],d=g[y1*f+x1],t1=a+(b-a)*tx;out[y*N+x]+=amp*(t1+((c+(d-c)*tx)-t1)*ty)}}
    tot+=amp;amp*=.5}
  for(let i=0;i<N*N;i++)out[i]/=tot;return out}
function mkTex(N,fn,srgb){const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),d=im.data;for(let i=0;i<N*N;i++){const v=fn(i);d[i*4]=v[0];d[i*4+1]=v[1];d[i*4+2]=v[2];d[i*4+3]=255}x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());if(srgb)t.encoding=THREE.sRGBEncoding;return t}
function normalTex(N,h,str){return mkTex(N,i=>{const x=i%N,y=(i-x)/N;const l=h[y*N+(x-1+N)%N],r=h[y*N+(x+1)%N],u=h[((y-1+N)%N)*N+x],d=h[((y+1)%N)*N+x];const nx=(l-r)*str,ny=(d-u)*str,k=1/Math.hypot(nx,ny,1);return[(nx*k*.5+.5)*255,(ny*k*.5+.5)*255,(k*.5+.5)*255]})}
function stoneLayout(N,rows,minW,maxW,seed){let s=seed;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};const rh=N/rows,H=new Float32Array(N*N),ID=new Float32Array(N*N),Rw=[];
  for(let r=0;r<rows;r++){const b=[0];let x=0;for(;;){const w=minW+rnd()*(maxW-minW);if(x+w>N-minW*.7)break;x+=w;b.push(x)}b.push(N);Rw.push({b,off:Math.floor(rnd()*N),t:b.map(()=>rnd())})}
  for(let y=0;y<N;y++){const r=Math.floor(y/rh),row=Rw[r],ly=y-r*rh,ey=Math.min(ly,rh-1-ly);for(let x=0;x<N;x++){const xx=(x+row.off)%N;let k=0;while(row.b[k+1]<=xx)k++;H[y*N+x]=Math.min(xx-row.b[k],row.b[k+1]-xx,ey);ID[y*N+x]=row.t[k]}}
  return{H,ID}}
function stoneTex(N,rows,minW,maxW,seed,tone,wetAmt){
  const{H,ID}=stoneLayout(N,rows,minW,maxW,seed),n=tnoise(N,4,6,seed+1),f=tnoise(N,32,3,seed+2),big=tnoise(N,2,3,seed+3),h=new Float32Array(N*N),wet=new Float32Array(N*N),E=new Float32Array(N*N);
  for(let i=0;i<N*N;i++){const e=H[i]+(n[i]-.5)*12;E[i]=e;wet[i]=wetAmt*sstep(.6,.7,big[i]);h[i]=(sstep(0,9,e)*(.75+.25*f[i])+n[i]*.25)*(1-wet[i]*.8)}
  return{map:mkTex(N,i=>{const t=ID[i],e=E[i];let c=[tone[0]+t*20,tone[1]+t*17,tone[2]+t*13],v=.62+.55*f[i]+(n[i]-.5)*.5;if(e<2.5){c=[34,32,30];v=.8+n[i]*.4}const dirt=sstep(.5,.8,n[i])*.45;v*=1-wet[i]*.45;return[(c[0]*(1-dirt)+55*dirt)*v,(c[1]*(1-dirt)+47*dirt)*v,(c[2]*(1-dirt)+38*dirt)*v]},true),
    rm:mkTex(N,i=>[0,((.93-f[i]*.15)*(1-wet[i])+.12*wet[i])*255,0]),nm:normalTex(N,h,5)}}
function metalTex(){const N=256,n=tnoise(N,4,5,21),sc=tnoise(N,64,2,23),h=new Float32Array(N*N);for(let i=0;i<N*N;i++)h[i]=n[i]*.4+sc[i]*.6;
  return{map:mkTex(N,i=>{const r=sstep(.56,.74,n[i]),v=.75+.5*sc[i];return[(200*(1-r)+150*r)*v,(204*(1-r)+88*r)*v,(210*(1-r)+52*r)*v]},true),
    rm:mkTex(N,i=>{const r=sstep(.56,.74,n[i]);return[0,(.28+.3*sc[i]+.4*r)*255,(1-r*.85)*255]}),nm:normalTex(N,h,1.5)}}
function clothTex(){const N=256,n=tnoise(N,4,5,31),f=tnoise(N,64,2,33);return{map:mkTex(N,i=>{const x=i%N,v=(.55+.6*n[i])*(.85+.15*Math.sin(x*1.7))*(.8+.3*f[i]);return[255*v,255*v,255*v]},true),
  alpha:mkTex(N,i=>{const x=i%N,y=(i-x)/N,edge=N*(.74+.22*n[(x*7)%N])-(f[i]*30);return(y>edge||(n[i]>.74&&y>N*.4))?[0,0,0]:[255,255,255]})}}
function sigilTex(){const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.fillStyle='#4a1510';x.fillRect(0,0,128,256);for(let i=0;i<400;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*.25})`;x.fillRect(Math.random()*128,Math.random()*256,2,Math.random()*12)}
  x.strokeStyle='#b8893a';x.lineWidth=4;x.strokeRect(8,8,112,240);x.beginPath();x.arc(64,100,34,0,TAU);x.stroke();x.fillStyle='#d9a441';x.beginPath();x.moveTo(64,70);x.quadraticCurveTo(88,100,64,128);x.quadraticCurveTo(40,100,64,70);x.fill();x.beginPath();x.moveTo(64,140);x.lineTo(64,230);x.stroke();
  x.beginPath();for(let i=0;i<7;i++){x.moveTo(8+i*18,256);x.lineTo(17+i*18,226);x.lineTo(26+i*18,256)}x.globalCompositeOperation='destination-out';x.fill();x.globalCompositeOperation='source-over';const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function softTex(stops){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);stops.forEach(([o,col])=>g.addColorStop(o,col));x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
const lathe=(pts,seg=20)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
const T={};
function makeArmored(o){
  const g=new THREE.Group(),pivot=new THREE.Group(),rig=new THREE.Group();pivot.position.y=.9;rig.position.y=-.9;g.add(pivot);pivot.add(rig);const legs=[];
  for(const sx of[-1,1]){const hip=new THREE.Group();hip.position.set(.11*sx,.92,0);rig.add(hip);
    mk(lathe([[0,0],[.09,-.03],[.096,-.22],[.076,-.44],[0,-.46]],12),o.dark,0,0,0,hip);
    const knee=new THREE.Group();knee.position.y=-.45;hip.add(knee);
    mk(new THREE.SphereGeometry(.078,12,8),o.plate,0,0,.025,knee);
    mk(lathe([[0,0],[.076,-.03],[.082,-.2],[.064,-.4],[0,-.42]],12),o.plate,0,0,0,knee);
    mk(new THREE.BoxGeometry(.12,.08,.27),o.dark,0,-.43,.05,knee);legs.push({hip,knee})}
  mk(new THREE.CylinderGeometry(.2,.29,.44,18,1,true),o.cloth,0,.8,0,rig);
  mk(new THREE.CylinderGeometry(.195,.215,.13,18),o.dark,0,1.0,0,rig);
  mk(new THREE.BoxGeometry(.06,.05,.03),o.trim,0,1.0,.2,rig);
  const torso=mk(lathe([[0,.98],[.17,1.0],[.2,1.12],[.236,1.28],[.242,1.38],[.2,1.47],[.09,1.52],[0,1.53]],22),o.plate,0,0,0,rig);torso.scale.z=.74;
  mk(new THREE.BoxGeometry(.025,.42,.03),o.plate,0,1.25,.168,rig);
  for(const sx of[-1,1]){const p=mk(new THREE.SphereGeometry(.14,16,10,0,TAU,0,Math.PI/2),o.plate,.27*sx,1.4,0,rig);p.scale.set(1.25,.95,1.15);p.rotation.z=-.35*sx;
    const p2=mk(new THREE.SphereGeometry(.15,16,8,0,TAU,0,Math.PI/2),o.plate,.29*sx,1.32,0,rig);p2.scale.set(1.2,.6,1.1);p2.rotation.z=-.5*sx;
    mk(new THREE.CylinderGeometry(.062,.055,.34,10),o.dark,.31*sx,1.18,0,rig)}
  mk(new THREE.CylinderGeometry(.088,.105,.08,14),o.plate,0,1.55,0,rig);
  const helm=mk(lathe([[0,0],[.122,0],[.136,.1],[.136,.2],[.12,.27],[.07,.31],[0,.32]],22),o.plate,0,1.57,0,rig);helm.scale.z=1.1;
  mk(new THREE.BoxGeometry(.19,.018,.03),o.glow,0,1.75,.14,rig);
  mk(new THREE.BoxGeometry(.016,.12,.02),o.plate,0,1.7,.15,rig);
  if(o.spikes)for(let i=0;i<9;i++){const a=i/9*TAU;const c=mk(new THREE.ConeGeometry(.022,.16,6),o.dark,Math.sin(a)*.115,1.86,Math.cos(a)*.125,rig);c.rotation.set(Math.cos(a)*.35,0,-Math.sin(a)*.35)}
  if(o.crest)mk(new THREE.BoxGeometry(.02,.07,.26),o.trim,0,1.9,0,rig);
  const cg=new THREE.PlaneGeometry(.58,o.capeLen,6,12);cg.translate(0,-o.capeLen/2,0);const pa=cg.attributes.position;for(let i=0;i<pa.count;i++){const y=pa.getY(i);pa.setZ(i,-(y*y)*.12-Math.abs(pa.getX(i))*.15)}cg.computeVertexNormals();
  const cape=mk(cg,o.cape,0,1.48,-.19,rig);cape.rotation.x=.1;
  return{g,pivot,rig,legs,cape}}
function makeKnight(){
  const o={plate:T.steel,dark:T.darkIron,cloth:T.clothGreen,cape:T.capeGreen,trim:T.brass,glow:T.black,capeLen:1.1,crest:true};const k=makeArmored(o);
  const arm=new THREE.Group();arm.position.set(-.31,1.04,.1);k.rig.add(arm);
  const fa=mk(new THREE.CylinderGeometry(.05,.045,.3,10),o.dark,0,0,.08,arm);fa.rotation.x=Math.PI/2;
  mk(new THREE.BoxGeometry(.095,.09,.1),o.plate,0,0,.25,arm);
  mk(new THREE.SphereGeometry(.028,8,6),o.trim,0,0,.16,arm);
  const gr=mk(new THREE.CylinderGeometry(.017,.017,.16,6),T.leather,0,0,.3,arm);gr.rotation.x=Math.PI/2;
  mk(new THREE.BoxGeometry(.24,.028,.03),o.trim,0,0,.39,arm);
  mk(new THREE.BoxGeometry(.05,.011,.88),T.blade,0,0,.83,arm);
  const tip=mk(new THREE.ConeGeometry(.035,.1,4),T.blade,0,0,1.31,arm);tip.rotation.x=Math.PI/2;tip.scale.z=.3;
  const sh=new THREE.Shape();sh.moveTo(0,.32);sh.quadraticCurveTo(.25,.3,.24,.05);sh.quadraticCurveTo(.2,-.25,0,-.44);sh.quadraticCurveTo(-.2,-.25,-.24,.05);sh.quadraticCurveTo(-.25,.3,0,.32);
  const shield=mk(new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelSize:.015,bevelThickness:.012,bevelSegments:1}),T.shield,.35,1.02,.1,k.rig);shield.rotation.y=.55;
  k.g.userData={pivot:k.pivot,rig:k.rig,arm,lamp:new THREE.Object3D(),legs:k.legs,cape:k.cape};return k.g}
function makeWardenModel(){
  const plate=T.wPlate,dark=T.wDark;
  const k=makeArmored({plate,dark,cloth:T.clothRed,cape:T.capeRed,trim:T.brass,glow:T.ember,capeLen:1.35,spikes:true});
  const g=new THREE.Group();g.rotation.order='YXZ';k.g.scale.setScalar(2.1);g.add(k.g);
  for(let i=0;i<5;i++){const c=mk(new THREE.BoxGeometry(.012,rand(.08,.18),.01),T.ember,rand(-.12,.12),rand(1.15,1.4),.172,k.rig);c.rotation.z=rand(-.6,.6);c.castShadow=false}
  const arm=new THREE.Group();arm.position.set(.64,2.95,0);g.add(arm);
  mk(new THREE.CylinderGeometry(.14,.12,.75,12),dark,0,-.38,0,arm);mk(new THREE.SphereGeometry(.15,12,8),plate,0,-.78,0,arm);
  mk(new THREE.CylinderGeometry(.13,.11,.6,12),plate,0,-1.08,0,arm);mk(new THREE.BoxGeometry(.24,.22,.24),plate,0,-1.42,0,arm);
  for(let i=0;i<7;i++){const l=mk(new THREE.TorusGeometry(.055,.014,6,10),T.darkIron,0,-1.6-i*.13,0,arm);l.rotation.y=i%2?Math.PI/2:0;l.castShadow=false}
  const cen=new THREE.Group();cen.position.y=-2.75;arm.add(cen);
  const cmat=new THREE.MeshStandardMaterial({color:0x221008,emissive:0xff5a1a,emissiveIntensity:2});
  mk(new THREE.SphereGeometry(.24,16,12),cmat,0,0,0,cen);
  mk(lathe([[.05,.42],[.12,.36],[.2,.26],[.3,.14],[.33,.06],[.3,.04]],18),T.darkIron,0,0,0,cen);
  mk(lathe([[.3,-.04],[.34,-.08],[.31,-.22],[.2,-.34],[.08,-.4],[0,-.41]],18),T.darkIron,0,0,0,cen);
  for(let i=0;i<8;i++){const a=i/8*TAU;mk(new THREE.BoxGeometry(.025,.12,.025),T.darkIron,Math.sin(a)*.31,0,Math.cos(a)*.31,cen).castShadow=false}
  mk(new THREE.TorusGeometry(.34,.025,6,24),T.brass,0,-.06,0,cen).rotation.x=Math.PI/2;
  const cl=new THREE.PointLight(0xff6a20,2.2,13,2);cen.add(cl);
  // high-detail dressing (model units, scaled 2.1 with the body)
  const r=k.rig,riv=new THREE.SphereGeometry(.011,6,4);
  [[1.1,.205],[1.3,.236],[1.44,.215]].forEach(([y,rad])=>{for(let i=0;i<26;i++){const a=i/26*TAU;mk(riv,T.brass,Math.sin(a)*rad,y,Math.cos(a)*rad*.74,r).castShadow=false}});
  const mail=mk(new THREE.CylinderGeometry(.205,.31,.52,40,1,true),T.mail,0,.77,0,r);
  for(let i=0;i<5;i++){const a=-1+i*.5;const ts=mk(new THREE.CylinderGeometry(.27,.3,.24,10,1,true,a-.22,.44),plate,0,.86,0,r);ts.material=plate}
  for(let i=0;i<64;i++){const a=i/64*TAU;const f=mk(new THREE.ConeGeometry(.03,.16,5),T.fur,Math.sin(a)*.2,1.5+rand(-.02,.03),Math.cos(a)*.16,r);f.rotation.set(Math.cos(a)*1.9,0,-Math.sin(a)*1.9);f.castShadow=false}
  const tab=mk(new THREE.PlaneGeometry(.26,.52,1,6),T.tabard,0,.7,.215,r);tab.rotation.x=-.08;
  mk(new THREE.TorusGeometry(.125,.012,8,30,Math.PI),plate,0,1.72,.03,r).rotation.set(0,0,0);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)mk(new THREE.BoxGeometry(.008,.008,.01),T.black,.035+i*.018,1.68-j*.018,.145,r).castShadow=false;
  [[-.12,.98],[.12,.98]].forEach(([x,y])=>mk(new THREE.BoxGeometry(.07,.08,.05),T.leather,x,y,.19,r));
  for(let i=0;i<7;i++){const c=mk(new THREE.BoxGeometry(.012,rand(.06,.14),.01),T.ember,rand(-.2,.2),rand(.9,1.1),.2,r);c.rotation.z=rand(-.7,.7);c.castShadow=false}
  return{g,arm,cmat,cl,visor:T.ember,armor:plate,legs:k.legs,cape:k.cape,cen,body:k.g}}
function makeDuelistModel(){
  const k=makeArmored({plate:T.pale,dark:T.darkIron,cloth:T.clothWhite,cape:T.capeWhite,trim:T.silver,glow:T.moonGlow,capeLen:1.4,crest:true});
  const g=new THREE.Group();g.rotation.order='YXZ';k.g.scale.setScalar(1.3);g.add(k.g);
  for(let i=0;i<10;i++){const pl=mk(new THREE.ConeGeometry(.02,.32,5),T.clothWhite,rand(-.02,.02),1.98-i*.02,-.06-i*.035,k.rig);pl.rotation.x=-1.1-i*.05;pl.castShadow=false}
  const arm=new THREE.Group();arm.position.set(-.31,1.04,.1);k.rig.add(arm);
  const fa=mk(new THREE.CylinderGeometry(.05,.045,.3,10),T.darkIron,0,0,.08,arm);fa.rotation.x=Math.PI/2;
  mk(new THREE.BoxGeometry(.095,.09,.1),T.pale,0,0,.25,arm);
  mk(new THREE.TorusGeometry(.06,.008,6,16),T.silver,0,0,.33,arm);
  const blade=mk(new THREE.BoxGeometry(.022,.012,1.25),T.duelBlade,0,0,1.0,arm);
  mk(new THREE.SphereGeometry(.026,8,6),T.silver,0,0,.2,arm);
  return{g,arm,legs:k.legs,cape:k.cape,body:k.g,armor:T.pale,blade}}
function buildSouls(){
  S.built=true;const s=S.scene;
  T.metal=metalTex();T.cloth=clothTex();
  const std=(o)=>new THREE.MeshStandardMaterial(o);
  const metal=(c,ex={})=>std(Object.assign({color:c,map:T.metal.map,roughnessMap:T.metal.rm,metalnessMap:T.metal.rm,normalMap:T.metal.nm,metalness:1,roughness:1},ex));
  T.steel=metal(0x8c9096);T.darkIron=metal(0x3c3e42);T.wPlate=metal(0x5a554f);T.wDark=metal(0x2e2b29);T.brass=std({color:0x8a6a35,metalness:1,roughness:.38});
  T.blade=std({color:0xc8ccd2,metalness:1,roughness:.22});T.leather=std({color:0x3a281c,roughness:.75});T.black=new THREE.MeshBasicMaterial({color:0x050505});
  T.ember=new THREE.MeshBasicMaterial({color:new THREE.Color(4,1.4,.35)});
  T.mail=metal(0x6a6e74);T.mail.map=T.metal.map.clone();T.mail.map.repeat.set(10,4);T.mail.map.needsUpdate=true;T.fur=std({color:0x2a1f18,roughness:1});T.pale=metal(0xc9ced8);T.silver=std({color:0xd0d6e0,metalness:1,roughness:.25});T.moonGlow=new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,2.2,3.5)});T.duelBlade=std({color:0xe8eef8,metalness:1,roughness:.15,emissive:0x6688ff,emissiveIntensity:0});
  T.tabard=std({map:sigilTex(),roughness:.95,side:THREE.DoubleSide,alphaTest:.5});
  T.shield=std({color:0x3a4a3f,metalness:.4,roughness:.6,map:T.metal.map});
  const cloth=(c,cape)=>std({color:c,map:T.cloth.map,roughness:.95,side:THREE.DoubleSide,alphaMap:cape?T.cloth.alpha:null,alphaTest:cape?.5:0});
  T.clothWhite=cloth(0xcfd2d6);T.capeWhite=cloth(0xb9bec6,1);T.clothGreen=cloth(0x3f4a3a);T.capeGreen=cloth(0x2f3a30,1);T.clothRed=cloth(0x5a1c14);T.capeRed=cloth(0x4a1812,1);
  const fl=stoneTex(512,4,110,230,7,[86,82,76],1),wl=stoneTex(512,8,60,130,17,[92,90,84],0);
  fl.map.repeat.set(30,30);fl.rm.repeat.set(30,30);fl.nm.repeat.set(30,30);[wl.map,wl.rm,wl.nm].forEach(t=>t.repeat.set(.32,.32));
  const floorM=std({map:fl.map,roughnessMap:fl.rm,normalMap:fl.nm,roughness:1,metalness:0,normalScale:new THREE.Vector2(1.2,1.2)});
  const wallM=std({map:wl.map,roughnessMap:wl.rm,normalMap:wl.nm,roughness:1,metalness:0});
  const colM=std({map:wl.map,roughnessMap:wl.rm,normalMap:wl.nm,roughness:1,metalness:0});
  // env map
  const pm=new THREE.PMREMGenerator(R),es=new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(10,16,8),new THREE.MeshBasicMaterial({color:0x14161b,side:THREE.BackSide})));
  [[-6,.5,-3],[6,.5,3],[0,.3,7],[3,.5,-7]].forEach(([x,y,z])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(2,1,2),new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,1.1,.4)}));m.position.set(x,y,z);es.add(m)});
  const mp=new THREE.Mesh(new THREE.SphereGeometry(1.2,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.6,1.9)}));mp.position.set(-4,6,-6);es.add(mp);
  s.environment=pm.fromScene(es,.04).texture;
  // sky + fog
  const fogC=new THREE.Color(.03,.032,.04);s.background=fogC;s.fog=new THREE.FogExp2(fogC,.024);S.fog=s.fog;
  const moonDir=V(-.42,.42,-.8).normalize();
  const sky=new THREE.Mesh(new THREE.SphereGeometry(150,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{hor:{value:fogC},top:{value:new THREE.Color(.01,.012,.018)},md:{value:moonDir}},
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 hor,top,md;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(hor,top,pow(h,.45));float m=max(dot(d,md),0.);c+=vec3(.95,.97,1.)*smoothstep(.9994,.9997,m)*2.+vec3(.25,.3,.4)*pow(m,12.)*.5;gl_FragColor=vec4(c,1.);}'}));
  s.add(sky);
  // lights
  S.hemi=new THREE.HemisphereLight(0x3a4452,0x0e0a08,.3);s.add(S.hemi);
  const moon=new THREE.DirectionalLight(0xa9bcd8,.95);S.moon=moon;moon.position.copy(moonDir).multiplyScalar(40);moon.castShadow=true;moon.shadow.mapSize.set(isTouch?2048:4096,isTouch?2048:4096);Object.assign(moon.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:90});moon.shadow.bias=-.0004;moon.shadow.normalBias=.03;s.add(moon);
  // floor
  const floor=mk(new THREE.PlaneGeometry(130,130),floorM,0,0,0,s);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
  // walls with pointed arches + clustered columns
  const NC=16,RC=18.6;
  for(let i=0;i<NC;i++){
    const a=i/NC*TAU,ca=Math.cos(a),sa=Math.sin(a);
    const broken=i%5===2,hgt=broken?rand(3.5,6):11.5;
    const col=new THREE.Group();col.position.set(sa*RC,0,ca*RC);s.add(col);
    mk(new THREE.BoxGeometry(1.7,.7,1.7),colM,0,.35,0,col);
    mk(new THREE.CylinderGeometry(.55,.55,hgt,14),colM,0,hgt/2,0,col);
    for(let k=0;k<4;k++){const b=k/4*TAU+.785;mk(new THREE.CylinderGeometry(.2,.2,hgt,8),colM,Math.cos(b)*.55,hgt/2,Math.sin(b)*.55,col)}
    if(!broken)mk(new THREE.BoxGeometry(1.6,.5,1.6),colM,0,hgt+.25,0,col);
    else for(let r=0;r<4;r++){const rb=mk(new THREE.DodecahedronGeometry(rand(.3,.7)),colM,rand(-1.5,1.5)-sa*1.2,.3,rand(-1.5,1.5)-ca*1.2,col);rb.scale.set(1,rand(.5,.9),1.2);rb.rotation.set(rand(0,3),rand(0,3),0)}
    // candles
    const cg=new THREE.Group();cg.position.set(-sa*1.3,0,-ca*1.3);col.add(cg);
    for(let k=0;k<rand(3,6);k++){const hh=rand(.15,.5),x=rand(-.5,.5),z=rand(-.4,.4);mk(new THREE.CylinderGeometry(.04,.045,hh,8),std({color:0xd9cfb6,roughness:.6}),x,hh/2,z,cg);const f=new THREE.Mesh(new THREE.ConeGeometry(.025,.08,6),new THREE.MeshBasicMaterial({color:new THREE.Color(5,2.2,.6)}));f.position.set(x,hh+.05,z);cg.add(f);S.candles.push(f)}
    // wall segment to next column
    const a2=(i+.5)/NC*TAU,w=2*RC*Math.sin(Math.PI/NC)-1.2,wh=(i%4===1)?rand(4,7):9.5;
    const sh=new THREE.Shape(),ow=1.7;sh.moveTo(-w/2,0);sh.lineTo(-ow,0);
    if(wh>7.4){sh.lineTo(-ow,4.2);sh.quadraticCurveTo(-ow,6.2,0,7.2);sh.quadraticCurveTo(ow,6.2,ow,4.2);sh.lineTo(ow,0);sh.lineTo(w/2,0);sh.lineTo(w/2,wh);sh.lineTo(-w/2,wh)}
    else{const dh=Math.min(3.4,wh-1);sh.lineTo(-ow,dh);sh.lineTo(ow,dh);sh.lineTo(ow,0);sh.lineTo(w/2,0);sh.lineTo(w/2,wh);sh.lineTo(w/4,wh-1.2);sh.lineTo(-w/4,wh+.3);sh.lineTo(-w/2,wh-.8)}
    sh.lineTo(-w/2,0);
    const wg=new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});wg.translate(0,0,-.55);
    const wall=mk(wg,wallM,Math.sin(a2)*(RC+.1),0,Math.cos(a2)*(RC+.1),s);wall.rotation.y=a2;
  }
  // distant cathedral silhouettes
  const farM=std({color:0x1a1a1d,roughness:1});
  for(let i=0;i<14;i++){const a=rand(0,TAU),r=rand(38,70),h=rand(14,36),w=rand(4,9);const t=mk(new THREE.BoxGeometry(w,h,w),farM,Math.sin(a)*r,h/2,Math.cos(a)*r,s);t.castShadow=false;const sp=mk(new THREE.ConeGeometry(w*.6,h*.5,4),farM,Math.sin(a)*r,h+h*.25,Math.cos(a)*r,s);sp.rotation.y=.785;sp.castShadow=false}
  // braziers
  const fireTex=softTex([[0,'rgba(255,240,200,1)'],[.25,'rgba(255,150,50,.85)'],[.6,'rgba(200,60,10,.3)'],[1,'rgba(0,0,0,0)']]);
  const smokeTex=softTex([[0,'rgba(60,58,56,.55)'],[.6,'rgba(40,38,36,.25)'],[1,'rgba(0,0,0,0)']]);
  const fogTex=softTex([[0,'rgba(150,155,165,.5)'],[.5,'rgba(130,135,145,.22)'],[1,'rgba(0,0,0,0)']]);
  S.fireMat=new THREE.SpriteMaterial({map:fireTex,color:new THREE.Color(3,1.6,.8),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});
  S.smokeMat=new THREE.SpriteMaterial({map:smokeTex,depthWrite:false,transparent:true});
  S.braziers=[];[.785,2.356,3.927,5.498].forEach(a=>{const p=V(Math.sin(a)*14.5,0,Math.cos(a)*14.5);const b=new THREE.Group();b.position.copy(p);s.add(b);S.braziers.push(b);
    mk(new THREE.CylinderGeometry(.07,.1,1.1,8),T.darkIron,0,.55,0,b);[0,2.1,4.2].forEach(l=>{const leg=mk(new THREE.CylinderGeometry(.03,.03,.8,6),T.darkIron,Math.sin(l)*.25,.3,Math.cos(l)*.25,b);leg.rotation.set(Math.cos(l)*.4,0,-Math.sin(l)*.4)});
    mk(lathe([[.1,0],[.45,.12],[.55,.3],[.5,.34]],16),T.darkIron,0,1.05,0,b);
    const L=new THREE.PointLight(0xff7a30,1.7,16,2);L.position.set(0,1.9,0);b.add(L);L.castShadow=false;S.lights.push(L);
    S.emit.push({pos:p.clone().add(V(0,1.35,0)),rate:14,acc:0,r:.3,size:.9,smoke:.25})});
  // rubble and old swords
  for(let i=0;i<40;i++){const a=rand(0,TAU),r=rand(4,16.5),rb=mk(new THREE.DodecahedronGeometry(rand(.08,.35)),colM,Math.sin(a)*r,.05,Math.cos(a)*r,s);rb.scale.set(1,rand(.4,.8),rand(.8,1.4));rb.rotation.set(rand(0,3),rand(0,3),rand(0,3))}
  for(let i=0;i<9;i++){const a=rand(0,TAU),r=rand(9,16),sg=new THREE.Group();sg.position.set(Math.sin(a)*r,.35,Math.cos(a)*r);sg.rotation.set(rand(-.35,.35),rand(0,3),rand(-.35,.35));s.add(sg);mk(new THREE.BoxGeometry(.05,1.0,.012),T.darkIron,0,0,0,sg);mk(new THREE.BoxGeometry(.24,.03,.04),T.darkIron,0,.5,0,sg);mk(new THREE.CylinderGeometry(.018,.018,.18,6),T.leather,0,.6,0,sg)}
  // ground fog
  for(let i=0;i<26;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:fogTex,transparent:true,depthWrite:false,opacity:rand(.18,.32)}));const a=rand(0,TAU),r=rand(2,24);sp.position.set(Math.sin(a)*r,rand(.4,1.4),Math.cos(a)*r);sp.scale.set(rand(9,16),rand(2.5,4),1);s.add(sp);S.fogs.push({sp,v:rand(.1,.3),a})}
  // ash + embers
  S.embers=motes(260,new THREE.Color(3,1.1,.3),18,9,.06);s.add(S.embers);
  S.ash=motes(500,0x8a8580,22,12,.07);S.ash.material.map=S.embers.material.map=softTex([[0,'rgba(255,255,255,1)'],[.5,'rgba(255,255,255,.6)'],[1,'rgba(255,255,255,0)']]);S.ash.material.depthWrite=false;S.ash.material.blending=THREE.NormalBlending;S.ash.material.opacity=.6;s.add(S.ash);
  // warden + hero
  S.w=makeWardenModel();s.add(S.w.g);S.d=makeDuelistModel();s.add(S.d.g);S.d.g.visible=false;
  S.cenEmit={obj:S.w.cen,rate:10,acc:0,r:.15,size:.55,smoke:.35};S.emit.push(S.cenEmit);
  S.hero=makeKnight();S.hero.rotation.order='YXZ';s.add(S.hero);
  // telegraph decals
  const tm=()=>new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.45,.12),transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
  const tg=new THREE.Group();tg.position.y=.03;s.add(tg);S.tg=tg;const flat=m=>{m.rotation.x=-Math.PI/2;return m};
  S.tel={sweep:flat(new THREE.Mesh(new THREE.CircleGeometry(5.2,32,-Math.PI/2-1.25,2.5),tm())),slam:flat(new THREE.Mesh(new THREE.CircleGeometry(2.4,32),tm())),lunge:flat(new THREE.Mesh(new THREE.PlaneGeometry(2.2,9.5),tm())),ring:flat(new THREE.Mesh(new THREE.RingGeometry(.5,6,48),tm()))};
  S.tel.lunge.geometry.translate(0,-4.75,0);Object.values(S.tel).forEach(m=>{m.visible=false;tg.add(m)});
  // post
  composer=new EffectComposer(R);composer.addPass(new RenderPass(s,cam));composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.7,.55,.78));gradePass=new ShaderPass(GradeShader);composer.addPass(gradePass);composer.setSize(innerWidth,innerHeight);gradePass.uniforms.res.value.set(innerWidth,innerHeight);
}
function spawnSprite(mat,pos,size,life,v,kind){const sp=new THREE.Sprite(mat.clone());sp.position.copy(pos);sp.scale.setScalar(size);S.scene.add(sp);S.fx.push({m:sp,t:0,life,v,kind,size})}
function emitFire(e,dt,mult=1){e.acc+=e.rate*mult*dt;const base=e.obj?e.obj.getWorldPosition(V()):e.pos;while(e.acc>=1){e.acc--;const p=base.clone().add(V(rand(-e.r,e.r),rand(0,.1),rand(-e.r,e.r)));spawnSprite(S.fireMat,p,e.size*rand(.6,1.1),rand(.35,.6),V(rand(-.2,.2),rand(1.2,2),rand(-.2,.2)),'flame');if(Math.random()<e.smoke)spawnSprite(S.smokeMat,p.clone().add(V(0,.5,0)),e.size*1.2,rand(1.6,2.6),V(rand(-.2,.2),rand(.8,1.3),rand(-.2,.2)),'smoke')}}
