import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';

const $=id=>document.getElementById(id);
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a);
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const ease=(k,dt)=>1-Math.exp(-k*dt);
const pick=a=>a[Math.random()*a.length|0];
const TOUCHDEV=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window;
const LOW=TOUCHDEV||innerWidth<820;
if(TOUCHDEV)document.body.classList.add('touch');
const UP=V(0,1,0),ZAX=V(0,0,1);
const _v1=V(),_v2=V(),_v3=V(),_q1=new THREE.Quaternion(),_m1=new THREE.Matrix4();
// quaternion that points local +z along dir
function aim(q,dir,up){_m1.lookAt(_v3.set(0,0,0),_v2.copy(dir).multiplyScalar(-1),up||UP);return q.setFromRotationMatrix(_m1)}

/* ---------- save (shared with the main Lairforge page) ---------- */
let save={cleared:{},embers:0};
try{const s=JSON.parse(localStorage.getItem('lairforge-proto'));if(s&&s.cleared)save=s}catch(e){}
const persist=()=>{try{localStorage.setItem('lairforge-proto',JSON.stringify(save))}catch(e){}};

/* ---------- renderer + post ---------- */
const R=new THREE.WebGLRenderer({canvas:$('gl'),antialias:false,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,LOW?1.5:1.75));
R.outputEncoding=THREE.LinearEncoding;R.toneMapping=THREE.NoToneMapping;
const U={time:{value:0}};
const rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:LOW?0:4});
const composer=new EffectComposer(R,rt);
const rpass=new RenderPass(new THREE.Scene(),new THREE.PerspectiveCamera());composer.addPass(rpass);
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.85,.6,.82);composer.addPass(bloom);
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},time:U.time,vig:{value:1},exposure:{value:1},sat:{value:1},flash:{value:0},peril:{value:0},
  shock:{value:new THREE.Vector3(.5,.5,9)},tint:{value:new THREE.Vector3(1,1,1)},res:{value:new THREE.Vector2(1,1)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float time,vig,exposure,sat,flash,peril;uniform vec3 shock,tint;uniform vec2 res;varying vec2 vUv;
 vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 uv=vUv;float asp=res.x/res.y;
  // parry shockwave: a ring of refraction that expands from the point of contact
  vec2 sd=(uv-shock.xy)*vec2(asp,1.);float sl=length(sd);float ring=smoothstep(.09,0.,abs(sl-shock.z*.9))*max(0.,1.-shock.z*1.3);
  uv+=normalize(sd+1e-5)*ring*.035/vec2(asp,1.);
  vec2 d=uv-.5;float r2=dot(d,d);float ca=.003+ring*.012+peril*.004;
  vec3 c=vec3(texture2D(tDiffuse,uv-d*ca).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv+d*ca).b)*exposure;
  c=aces(c*tint+flash+ring*.25);
  float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
  c=pow(c,vec3(1./2.2));
  float v=smoothstep(.16,.9,r2*1.7);c*=1.-vig*v;
  c+=vec3(.75,.03,.02)*peril*v*1.6;
  c+=(h(uv*res+fract(time)*61.)-.5)*.03;
  gl_FragColor=vec4(c,1.);}`});
composer.addPass(grade);
let VW=1,VH=1;
function resize(){VW=innerWidth;VH=innerHeight;R.setSize(VW,VH,false);composer.setSize(VW,VH);const pr=R.getPixelRatio();grade.uniforms.res.value.set(VW*pr,VH*pr);
 bloom.resolution.set(VW*.5,VH*.5);if(G.cam){G.cam.aspect=VW/VH;G.cam.updateProjectionMatrix();G.fit&&G.fit()}}
addEventListener('resize',()=>resize());

/* ---------- game-wide state ---------- */
const G={mode:'menu',fight:null,scene:null,cam:null,t:0,ts:1,hit:0,shake:0,paused:false,fit:null};
const hitstop=s=>{G.hit=Math.max(G.hit,s)};
const shake=s=>{G.shake=Math.max(G.shake,s)};
function shockAt(p){_v1.copy(p).project(G.cam);grade.uniforms.shock.value.set(_v1.x*.5+.5,_v1.y*.5+.5,0)}

/* ---------- audio ---------- */
let AC=null,MG=null,drone=null;
function audio(){if(AC){if(AC.state==='suspended')AC.resume();return}
 try{AC=new (window.AudioContext||window.webkitAudioContext)();const cmp=AC.createDynamicsCompressor();MG=AC.createGain();MG.gain.value=.55;MG.connect(cmp);cmp.connect(AC.destination)}catch(e){}}
function tone(f,d,o={}){if(!AC)return;const t=AC.currentTime+(o.at||0),os=AC.createOscillator(),g=AC.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);
 if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol||.2,t+(o.a||.005));g.gain.exponentialRampToValueAtTime(.0008,t+d);
 os.connect(g);g.connect(MG);os.start(t);os.stop(t+d+.02)}
let nbuf=null;
function noise(d,o={}){if(!AC)return;if(!nbuf){nbuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const t=AC.currentTime+(o.at||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nbuf;s.loop=true;f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||2000,t);
 if(o.fto)f.frequency.exponentialRampToValueAtTime(o.fto,t+d);f.Q.value=o.q||1;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol||.2,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0008,t+d);
 s.connect(f);f.connect(g);g.connect(MG);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const SFX={
 // the reward sound: a bright struck-bell clang with a glassy tail
 deflect(p=1){const b=1850*p;for(const[m,v,d]of[[1,.2,.5],[1.507,.12,.38],[2.41,.09,.3],[3.13,.06,.22],[.5,.1,.3]])tone(b*m*rand(.995,1.005),d,{vol:v,type:'sine'});
  noise(.06,{f:6500,q:.7,vol:.35});tone(140,.12,{to:60,vol:.28,type:'triangle'})},
 block(){noise(.1,{f:900,q:.8,vol:.35});tone(170,.14,{to:70,vol:.3,type:'triangle'})},
 swing(){noise(.14,{f:1500,fto:420,q:1.5,vol:.16})},
 cut(){noise(.09,{f:3200,q:.9,vol:.25});tone(230,.1,{to:90,vol:.18,type:'sawtooth'})},
 hurt(){noise(.22,{f:500,fto:120,q:.6,vol:.5});tone(110,.25,{to:45,vol:.4,type:'sawtooth'})},
 dash(){noise(.18,{f:700,fto:2400,q:1.2,vol:.14})},
 jump(){noise(.12,{f:500,fto:1400,q:1.5,vol:.1})},
 tick(n=0){tone(620*Math.pow(1.122,n*2),.16,{vol:.11,type:'triangle'});tone(1240*Math.pow(1.122,n*2),.1,{vol:.04})},
 peril(){for(const f of[466,494,932])tone(f,.55,{vol:.16,type:'sawtooth',a:.02});noise(.5,{f:300,q:2,vol:.2,a:.05})},
 whoosh(){noise(.45,{f:250,fto:1900,q:1.2,vol:.26,a:.1})},
 boom(){tone(90,.7,{to:28,vol:.6,type:'sine'});noise(.5,{f:220,fto:60,q:.5,vol:.5})},
 heal(){tone(520,.3,{to:780,vol:.12});tone(780,.4,{at:.12,to:1040,vol:.1})},
 qi(n){tone(660*Math.pow(1.189,n),.25,{vol:.12,type:'triangle'})},
 seal(){tone(300,.5,{to:1200,vol:.14,type:'square'});noise(.3,{f:3000,q:3,vol:.1})},
 burst(){this.boom();for(const f of[523,784,1046,1568])tone(f,.7,{vol:.09,type:'triangle'})},
 charge(){tone(180,.5,{to:520,vol:.1,type:'sawtooth',a:.2})},
 counter(){this.deflect(.62);this.deflect(1.26);this.boom()},
 deathblow(){noise(.5,{f:5000,fto:300,q:.6,vol:.55});tone(70,1.4,{to:30,vol:.6});for(const f of[311,466,622])tone(f,1.6,{vol:.1,type:'sawtooth',a:.05})},
 death(){tone(220,1.8,{to:55,vol:.3,type:'sawtooth',a:.05})},
 roar(){for(const f of[58,87,123,174.6])tone(f,2.2,{to:f*.7,vol:.22,type:'sawtooth',a:.3});noise(2,{f:400,fto:1800,q:2,vol:.2,a:.4})},
 pluck(n=0){tone(196*Math.pow(1.335,n),.9,{vol:.22,type:'triangle'});tone(392*Math.pow(1.335,n),.5,{vol:.08})}
};
function startDrone(root){stopDrone();if(!AC)return;const g=AC.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.09,AC.currentTime+3);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=420;
 const os=[1,1.498,2.003,.5].map((m,i)=>{const o=AC.createOscillator();o.type=i%2?'sawtooth':'triangle';o.frequency.value=root*m;o.detune.value=rand(-9,9);o.connect(f);o.start();return o});
 const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=.09;lg.gain.value=180;l.connect(lg);lg.connect(f.frequency);l.start();os.push(l);f.connect(g);g.connect(MG);drone={g,os}}
function stopDrone(){if(!drone||!AC)return;const d=drone;drone=null;d.g.gain.linearRampToValueAtTime(0,AC.currentTime+1);setTimeout(()=>d.os.forEach(o=>{try{o.stop()}catch(e){}}),1200)}

/* ---------- input ---------- */
const I={mx:0,my:0,guard:false,press:{},keys:{}};
const BUF=.16;
const tap=a=>{I.press[a]=G.rt};
const took=a=>{if(I.press[a]!==undefined&&G.rt-I.press[a]<BUF){I.press[a]=undefined;return true}return false};
const KEY={KeyJ:'atk',KeyK:'guard',ShiftLeft:'dodge',ShiftRight:'dodge',KeyL:'dodge',Space:'jump',KeyR:'heal',KeyE:'tal',KeyI:'tal',KeyF:'tal',Enter:'atk'};
G.rt=0;
function act(a,down){if(a==='guard'){if(down&&!I.guard){I.gPrev=I.gT===undefined?-9:I.gT;I.gT=G.rt}if(!down&&I.guard)I.gUp=G.rt;I.guard=down}else if(down)tap(a)}
addEventListener('keydown',e=>{if(e.repeat)return;audio();I.keys[e.code]=1;if(e.code==='Escape'||e.code==='KeyP')tap('pause');const a=KEY[e.code];if(a){act(a,true);if(G.mode==='fight')e.preventDefault()}
 if(G.mode==='fight'&&/Arrow|Space/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>{I.keys[e.code]=0;const a=KEY[e.code];if(a)act(a,false)});
addEventListener('blur',()=>{I.keys={};act('guard',false)});
$('gl').addEventListener('mousedown',e=>{audio();if(G.mode!=='fight')return;act(e.button===2?'guard':'atk',true)});
addEventListener('mouseup',e=>{if(e.button===2)act('guard',false)});
addEventListener('contextmenu',e=>e.preventDefault());
// touch
{const st=$('stick'),nub=$('nub');let id=null,tx=0,ty=0;
 const mv=e=>{for(const t of e.changedTouches)if(t.identifier===id){const r=st.getBoundingClientRect();let x=(t.clientX-r.left-65)/50,y=(t.clientY-r.top-65)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}tx=x;ty=y;nub.style.transform=`translate(${x*40}px,${y*40}px)`}e.preventDefault()};
 st.addEventListener('touchstart',e=>{audio();id=e.changedTouches[0].identifier;mv(e)},{passive:false});st.addEventListener('touchmove',mv,{passive:false});
 const end=e=>{for(const t of e.changedTouches)if(t.identifier===id){id=null;tx=ty=0;nub.style.transform=''}};st.addEventListener('touchend',end);st.addEventListener('touchcancel',end);
 I.touch=()=>[tx,ty];
 for(const[b,a]of[['tA','atk'],['tG','guard'],['tD','dodge'],['tJ','jump'],['tH','heal'],['tT','tal'],['tP','pause']]){const el=$(b);
  const dn=e=>{audio();el.classList.add('dn');act(a,true);e.preventDefault()},up=e=>{el.classList.remove('dn');act(a,false);e.preventDefault()};
  el.addEventListener('touchstart',dn,{passive:false});el.addEventListener('touchend',up,{passive:false});el.addEventListener('touchcancel',up);
  el.addEventListener('mousedown',dn);el.addEventListener('mouseup',up)}}
// gamepad: X/Square or RB strike, LB parry, B/Circle dash, A/Cross jump, Y/Triangle seal, d-pad up heal
const PADMAP=[[2,'atk'],[5,'atk'],[4,'guard'],[6,'guard'],[1,'dodge'],[0,'jump'],[3,'tal'],[12,'heal'],[9,'pause']];let padPrev={},padAx=[0,0];
function pollInput(){let x=0,y=0;const k=I.keys;if(k.KeyA||k.ArrowLeft)x-=1;if(k.KeyD||k.ArrowRight)x+=1;if(k.KeyW||k.ArrowUp)y-=1;if(k.KeyS||k.ArrowDown)y+=1;
 const[tx,ty]=I.touch();x+=tx;y+=ty;
 const gp=navigator.getGamepads?navigator.getGamepads():[];padAx=[0,0];for(const p of gp){if(!p)continue;const ax=p.axes[0]||0,ay=p.axes[1]||0;if(Math.hypot(ax,ay)>.25){x+=ax;y+=ay}
  if(p.buttons[14]&&p.buttons[14].pressed)x-=1;if(p.buttons[15]&&p.buttons[15].pressed)x+=1;
  for(const[b,a]of PADMAP){const d=!!(p.buttons[b]&&p.buttons[b].pressed);if(d!==!!padPrev[b+a]){padPrev[b+a]=d;if(d)audio();act(a,d)}}break}
 const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}I.mx=x;I.my=y}

/* ---------- HUD helpers ---------- */
const setBar=(el,cls,v)=>{const i=cls?el.querySelector('i.'+cls):el.querySelector('i');i.style.transform=`scaleX(${clamp(v,0,1)})`};
function call(txt,col){const c=$('call');c.textContent=txt;c.style.color=col||'#ffe9b0';c.classList.remove('go');void c.offsetWidth;c.classList.add('go')}
function perilSign(){const p=$('peril');p.classList.remove('go');void p.offsetWidth;p.classList.add('go');SFX.peril();G.perilT=1}
function hint(h){const e=$('hint');if(h){e.innerHTML=h;e.classList.add('on')}else e.classList.remove('on')}
function bigTitle(a,b,ms=2600){const t=$('title');t.querySelector('h2').textContent=a;t.querySelector('p').textContent=b;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),ms)}
// tiny timeline: at(t,fn) then run(dt)
class Seq{constructor(){this.ev=[];this.t=0;this.i=0}at(t,fn){this.ev.push([t,fn]);return this}
 run(dt){this.t+=dt;if(!this.sorted){this.ev.sort((a,b)=>a[0]-b[0]);this.sorted=1}while(this.i<this.ev.length&&this.ev[this.i][0]<=this.t)this.ev[this.i++][1]()}}
