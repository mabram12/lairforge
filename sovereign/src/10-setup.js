import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {Sky} from 'three/addons/objects/Sky.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

const $=id=>document.getElementById(id);
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a);
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const smooth=t=>t*t*(3-2*t);
const TOUCHDEV=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window;
let isTouch=TOUCHDEV;
const LOW=isTouch||innerWidth<900;

/* ---------- renderer ---------- */
const R=new THREE.WebGLRenderer({canvas:$('gl'),antialias:false,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,LOW?1.5:1.75));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputEncoding=THREE.LinearEncoding;R.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(50,1,.1,600);
scene.fog=new THREE.FogExp2(0x9c7a58,.0125);

/* ---------- sky + light (late golden afternoon) ---------- */
const sky=new Sky();sky.scale.setScalar(450);sky.material.fragmentShader=sky.material.fragmentShader.replace('gl_FragColor = vec4( retColor, 1.0 );','gl_FragColor = vec4( retColor*vec3(.62,.56,.5), 1.0 );');
const su=sky.material.uniforms;su.turbidity.value=6;su.rayleigh.value=1.4;su.mieCoefficient.value=.005;su.mieDirectionalG.value=.9;
const sunDir=V().setFromSphericalCoords(1,THREE.MathUtils.degToRad(82),THREE.MathUtils.degToRad(232));
su.sunPosition.value.copy(sunDir);
scene.add(sky);
const pm=new THREE.PMREMGenerator(R);
{const es=new THREE.Scene();const s2=new Sky();s2.scale.setScalar(100);Object.assign(s2.material.uniforms.sunPosition.value,sunDir);
 for(const k of['turbidity','rayleigh','mieCoefficient','mieDirectionalG'])s2.material.uniforms[k].value=su[k].value;es.add(s2);
 scene.environment=pm.fromScene(es,0,.1,1000).texture}
const sun=new THREE.DirectionalLight(0xffc88a,3.4);sun.position.copy(sunDir).multiplyScalar(90);
sun.castShadow=true;const SM=LOW?2048:4096;sun.shadow.mapSize.set(SM,SM);
const sc=sun.shadow.camera;sc.left=-38;sc.right=38;sc.top=38;sc.bottom=-38;sc.near=5;sc.far=180;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0x9fb2c8,0x4a3420,.55);scene.add(hemi);


/* ---------- post ---------- */
const rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:LOW?0:4});
const composer=new EffectComposer(R,rt);
composer.addPass(new RenderPass(scene,cam));
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.55,.55,.92);composer.addPass(bloom);
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},time:{value:0},vig:{value:1},exposure:{value:1},sat:{value:1},flash:{value:0},res:{value:new THREE.Vector2(1,1)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float time,vig,exposure,sat,flash;uniform vec2 res;varying vec2 vUv;
 vec3 aces(vec3 x){x*=.6;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 uv=vUv;vec3 c=texture2D(tDiffuse,uv).rgb*exposure;
  // subtle chromatic fringe at the edges
  vec2 d=uv-.5;float r2=dot(d,d);c.r=mix(c.r,texture2D(tDiffuse,uv-d*.004).r*exposure,.6);c.b=mix(c.b,texture2D(tDiffuse,uv+d*.004).b*exposure,.6);
  c=aces(c+flash);
  float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
  c=mix(c,c*vec3(1.05,.98,.88),.6); // warm grade
  c=pow(c,vec3(1./2.2));
  c*=1.-vig*smoothstep(.18,.85,r2*1.6);
  c+=(h(uv*res+fract(time)*61.)-.5)*.028;
  gl_FragColor=vec4(c,1.);}`});
composer.addPass(grade);

/* ---------- procedural textures ---------- */
function tnoise(N,base,oct,seed){let s=seed*7919+13;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};const out=new Float32Array(N*N);let amp=1,tot=0;
 for(let o=0;o<oct;o++){const g=base<<o,grid=new Float32Array(g*g);for(let i=0;i<g*g;i++)grid[i]=rnd();
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const fx=x/N*g,fy=y/N*g,x0=fx|0,y0=fy|0,tx=smooth(fx-x0),ty=smooth(fy-y0),x1=(x0+1)%g,y1=(y0+1)%g;
   const a=grid[y0*g+x0],b=grid[y0*g+x1],c=grid[y1*g+x0],d=grid[y1*g+x1];out[y*N+x]+=amp*lerp(lerp(a,b,tx),lerp(c,d,tx),ty)}
  tot+=amp;amp*=.5}for(let i=0;i<N*N;i++)out[i]/=tot;return out}
function mkTex(N,fn,srgb){const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),d=im.data;
 for(let i=0;i<N*N;i++){const v=fn(i);d[i*4]=v[0];d[i*4+1]=v[1];d[i*4+2]=v[2];d[i*4+3]=v[3]===undefined?255:v[3]}x.putImageData(im,0,0);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.encoding=THREE.sRGBEncoding;return t}
function normalTex(N,h,str){return mkTex(N,i=>{const x=i%N,y=(i-x)/N;const l=h[y*N+(x-1+N)%N],r=h[y*N+(x+1)%N],u=h[((y-1+N)%N)*N+x],d=h[((y+1)%N)*N+x];
 let nx=(l-r)*str,ny=(u-d)*str,nz=1;const m=Math.hypot(nx,ny,nz);return[(nx/m*.5+.5)*255,(ny/m*.5+.5)*255,(nz/m*.5+.5)*255]})}
const N=LOW?256:512;
const TX={};
function buildTextures(){
 // weathered rock: large blotches, fine grain, dark cracks
 {const a=tnoise(N,4,6,3),b=tnoise(N,32,3,5),cr=tnoise(N,8,4,9),h=new Float32Array(N*N),crack=new Float32Array(N*N);
  for(let i=0;i<N*N;i++){const c=1-Math.min(1,Math.abs(cr[i]-.5)*40);crack[i]=c;h[i]=a[i]*.6+b[i]*.4-c*.25}
  TX.rock={map:mkTex(N,i=>{const v=.5+a[i]*.65+(b[i]-.5)*.4-crack[i]*.16,m=Math.max(0,(a[i]-.6)*2.5);return[(170-m*40)*v,(158-m*10)*v,(140-m*50)*v]},true),
   rm:mkTex(N,i=>[0,(.82+b[i]*.18-crack[i]*.1)*255,0]),nm:normalTex(N,h,7)}}
 // metal: brushed + pits + rust/dirt in cavities
 {const a=tnoise(N,4,5,21),sc=tnoise(N,64,2,23),h=new Float32Array(N*N);const br=new Float32Array(N*N);
  for(let i=0;i<N*N;i++){const x=i%N;br[i]=Math.sin((i/N)*0+x*.9+a[i]*30)*.5+.5;h[i]=a[i]*.3+sc[i]*.5+br[i]*.08}
  TX.metal={map:mkTex(N,i=>{const d=smooth(clamp((a[i]-.58)*4,0,1)),v=.82+.25*sc[i]+.06*br[i];return[(235*(1-d)+120*d)*v,(235*(1-d)+100*d)*v,(235*(1-d)+80*d)*v]},true),
   rm:mkTex(N,i=>{const d=smooth(clamp((a[i]-.58)*4,0,1));return[0,(.28+.22*sc[i]+.45*d)*255,(1-d*.6)*255]}),nm:normalTex(N,h,2)}}
 // cloth: woven + wear
 {const a=tnoise(N,4,5,31),f=tnoise(N,64,2,33);
  TX.cloth={map:mkTex(N,i=>{const x=i%N,y=(i-x)/N,w=.85+.15*Math.sin(x*1.6)*Math.sin(y*1.6),v=(.6+.55*a[i])*w*(.85+.3*f[i]);return[235*v,230*v,220*v]},true),
   nm:normalTex(N,(()=>{const h=new Float32Array(N*N);for(let i=0;i<N*N;i++){const x=i%N,y=(i-x)/N;h[i]=Math.sin(x*1.6)*Math.sin(y*1.6)*.5+f[i]*.5}return h})(),2.5)}}
 // bark
 {const a=tnoise(N,4,5,41),s=new Float32Array(N*N);for(let i=0;i<N*N;i++){const x=i%N,y=(i-x)/N;s[i]=Math.abs(Math.sin(x*.12+a[i]*9))}
  TX.bark={map:mkTex(N,i=>{const v=.45+.6*s[i]*a[i]+.2*a[i];return[150*v,118*v,90*v]},true),nm:normalTex(N,s,6)}}
 // soft round sprite + streak
 const soft=(stops,S=64)=>{const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),g=x.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);
  stops.forEach(([o,col])=>g.addColorStop(o,col));x.fillStyle=g;x.fillRect(0,0,S,S);const t=new THREE.CanvasTexture(c);return t};
 TX.dot=soft([[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.7)'],[1,'rgba(255,255,255,0)']]);
 TX.glow=soft([[0,'rgba(255,255,255,1)'],[.12,'rgba(255,240,200,.6)'],[1,'rgba(255,200,120,0)']],128);
 {const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.15,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,256);
  const h=x.createLinearGradient(0,0,64,0);h.addColorStop(0,'rgba(0,0,0,1)');h.addColorStop(.5,'rgba(0,0,0,0)');h.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=h;x.fillRect(0,0,64,256);
  TX.beam=new THREE.CanvasTexture(c)}
 {const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);
  x.strokeStyle='rgba(255,220,150,1)';x.lineWidth=5;x.beginPath();x.arc(0,0,118,0,TAU);x.stroke();x.lineWidth=2;x.beginPath();x.arc(0,0,98,0,TAU);x.stroke();
  for(let i=0;i<12;i++){x.rotate(TAU/12);x.beginPath();x.moveTo(0,-98);x.lineTo(6,-80);x.lineTo(0,-62);x.lineTo(-6,-80);x.closePath();x.fillStyle='rgba(255,220,150,1)';x.fill()}
  const g=x.createRadialGradient(0,0,0,0,0,128);g.addColorStop(0,'rgba(255,200,110,.5)');g.addColorStop(.7,'rgba(255,200,110,.1)');g.addColorStop(1,'rgba(255,200,110,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,128,0,TAU);x.fill();
  TX.sigil=new THREE.CanvasTexture(c)}
 // grass blade alpha
 {const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');
  for(let i=0;i<9;i++){const bx=6+i*6.5+Math.random()*3,h=60+Math.random()*64,w=2.4;const g=x.createLinearGradient(0,128,0,128-h);g.addColorStop(0,'#3a3018');g.addColorStop(.5,'#9c8440');g.addColorStop(1,'#e3c77a');
   x.fillStyle=g;x.beginPath();x.moveTo(bx-w,128);x.quadraticCurveTo(bx+rand(-6,6),128-h*.6,bx+rand(-8,8),128-h);x.quadraticCurveTo(bx+rand(-3,3),128-h*.5,bx+w,128);x.fill()}
  TX.grass=new THREE.CanvasTexture(c);TX.grass.encoding=THREE.sRGBEncoding}
}
const rep=(t,n)=>{if(!t)return t;const c=t.clone();c.needsUpdate=true;c.repeat.set(n,n);return c};

/* ---------- materials by glTF material name ---------- */
function matFor(name,old){
 const std=o=>new THREE.MeshStandardMaterial(Object.assign({envMapIntensity:1},o));
 const metal=(col,r=1,ex={})=>std(Object.assign({color:col,envMapIntensity:.75,map:rep(TX.metal.map,r),roughnessMap:rep(TX.metal.rm,r),metalnessMap:rep(TX.metal.rm,r),normalMap:rep(TX.metal.nm,r),metalness:1,roughness:1},ex));
 switch(name){
  case'Steel':return metal(new THREE.Color(.34,.33,.31),2,{normalScale:new THREE.Vector2(1.2,1.2)});
  case'DarkSteel':return metal(new THREE.Color(.11,.105,.1),2,{normalScale:new THREE.Vector2(1.4,1.4)});
  case'Gold':return metal(new THREE.Color(.72,.5,.24),2);
  case'Chain':return metal(new THREE.Color(.28,.28,.29),8,{normalScale:new THREE.Vector2(3,3)});
  case'Blade':return metal(new THREE.Color(.86,.87,.9),1,{roughness:.55,envMapIntensity:1.6});
  case'Glow':return new THREE.MeshBasicMaterial({color:new THREE.Color(3.2,2.0,.75),fog:true});
  case'Void':return new THREE.MeshBasicMaterial({color:0x000000});
  case'Cloth':return std({color:new THREE.Color(.17,.14,.11),map:rep(TX.cloth.map,3),normalMap:rep(TX.cloth.nm,3),roughness:.97,side:THREE.DoubleSide});
  case'ClothRed':return std({color:new THREE.Color(.36,.07,.055),map:rep(TX.cloth.map,3),normalMap:rep(TX.cloth.nm,3),roughness:.92,side:THREE.DoubleSide});
  case'Fur':return std({color:new THREE.Color(.2,.17,.14),map:rep(TX.cloth.map,6),normalMap:rep(TX.rock.nm,4),normalScale:new THREE.Vector2(3,3),roughness:1});
  case'Leather':return std({color:new THREE.Color(.22,.13,.07),map:rep(TX.cloth.map,4),normalMap:rep(TX.rock.nm,2),roughness:.7});
  case'Stone':return std({color:new THREE.Color(.82,.78,.72),map:TX.rock.map,roughnessMap:TX.rock.rm,normalMap:TX.rock.nm,normalScale:new THREE.Vector2(1.3,1.3),roughness:1});
  case'StoneDark':return std({color:new THREE.Color(.55,.52,.48),map:TX.rock.map,roughnessMap:TX.rock.rm,normalMap:TX.rock.nm,normalScale:new THREE.Vector2(1.3,1.3),roughness:1});
  case'Bark':return std({color:new THREE.Color(.55,.45,.38),map:rep(TX.bark.map,2),normalMap:rep(TX.bark.nm,2),roughness:1});
  case'Leaf':return std({color:new THREE.Color(1,.72,.28),emissive:new THREE.Color(.55,.3,.04),roughness:.8,normalMap:TX.rock.nm,normalScale:new THREE.Vector2(4,4)});
  case'Bone':return std({color:0xb0a68f,roughness:.7});
 }
 return old}
