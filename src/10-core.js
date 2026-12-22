const $=id=>document.getElementById(id);
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a);
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const ease=t=>t<.5?2*t*t:1-((-2*t+2)**2)/2;

/* ---------- save ---------- */
let save={cleared:{},embers:250,owned:{},active:null};
try{const s=JSON.parse(localStorage.getItem('lairforge-proto'));if(s&&s.cleared){Object.assign(save,s);if(s.cleared.souls)save.cleared.warden=true;if(s.cleared.metro)save.cleared.lanternmaw=true}}catch(e){}
const persist=()=>{try{localStorage.setItem('lairforge-proto',JSON.stringify(save))}catch(e){}};

/* ---------- audio ---------- */
let AC=null;
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{})}
function tone(f,d=.12,type='square',v=.06,f2){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.03)}
let nbuf=null;
function noise(d=.2,v=.12,lp=900){if(!AC)return;if(!nbuf){nbuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nbuf;f.type='lowpass';f.frequency.value=lp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(AC.destination);s.start(t);s.stop(t+d+.03)}
const SFX={hit:()=>{tone(260,.08,'square',.05,120);noise(.09,.12,2500)},clink:()=>tone(1400,.12,'triangle',.05,1800),hurt:()=>{tone(150,.28,'sawtooth',.07,55);noise(.15,.1,700)},roll:()=>noise(.2,.07,500),boom:()=>{noise(.6,.25,380);tone(90,.5,'sine',.14,35)},swing:()=>noise(.09,.05,3500),warn:()=>tone(520,.18,'triangle',.04,760),jump:()=>tone(320,.09,'square',.025,620),dash:()=>noise(.14,.06,1800),heal:()=>tone(440,.4,'sine',.06,880),win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.35,'triangle',.07),i*130)),die:()=>tone(220,1,'sawtooth',.06,40)};

/* ---------- input ---------- */
const keys={},tapped={},tHeld={},tTap={},stick={x:0,y:0};
const BIND={attack:['KeyJ','M0'],dodge:['Space','ShiftLeft','ShiftRight','KeyK'],jump:['Space','KeyK','KeyZ'],dash:['ShiftLeft','ShiftRight','KeyL','KeyX'],lock:['KeyQ','Tab','M1','M2'],heal:['KeyR'],use:['KeyE','Enter'],douse:['KeyF'],pause:['Escape','KeyP'],skill:['KeyC'],focus:['ShiftLeft','ShiftRight']};
const held=a=>(cineT>0&&a!=='pause')?false:BIND[a].some(c=>keys[c])||!!tHeld[a]||!!padH[a];
const tap=a=>(cineT>0&&a!=='pause')?false:BIND[a].some(c=>tapped[c])||!!tTap[a]||!!padT[a];
addEventListener('keydown',e=>{const c=codeOf(e);if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(c))e.preventDefault();if(!keys[c])tapped[c]=true;keys[c]=true});
addEventListener('keyup',e=>{keys[codeOf(e)]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
function axis(){if(cineT>0)return{x:0,y:0};let x=(keys.KeyD?1:0)-(keys.KeyA?1:0),y=(keys.KeyW?1:0)-(keys.KeyS?1:0);if(mode!=='souls'&&mode!=='hub'){x+=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);y+=(keys.ArrowUp?1:0)-(keys.ArrowDown?1:0)}x+=stick.x;y+=stick.y;if(usingPad){x+=Pad.dx;y+=Pad.dy}else if(cursor){x+=cursorAuto.x||0;y+=cursorAuto.y||0}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}return{x,y}}

/* ---------- UI helpers ---------- */
let mode='title',paused=false,ended=false,camYaw=Math.PI,shake=0,hitstop=0,isTouch=false;
let bannerT=0,cineT=0,world=null;
function cine(t,s,d=2.8){cineT=d;banner(t,s,d);document.body.classList.add('cine');SFX.boom();setTimeout(()=>tone(70,1.4,'sawtooth',.06,40),120)}
function banner(t,s='',d=2.2){$('btext').textContent=t;$('bsub').textContent=s;$('banner').style.opacity=1;bannerT=d}
function panel(t,s,btns){$('ptitle').textContent=t;$('psub').textContent=s;const r=$('pbtns');r.innerHTML='';btns.forEach(([l,f,hot])=>{const b=document.createElement('button');b.textContent=l;if(hot)b.className='hot';b.onclick=()=>{audio();f()};r.appendChild(b)});$('panel').style.display='grid';if(document.pointerLockElement)document.exitPointerLock()}
const hidePanel=()=>{$('panel').style.display='none'};
function hurtFlash(){const f=$('flash');f.style.transition='none';f.style.opacity=.35;requestAnimationFrame(()=>{f.style.transition='opacity .35s';f.style.opacity=0})}
function setBar(id,v){$(id).style.width=(clamp(v,0,1)*100)+'%'}
const HELP={hub:'WASD move · mouse or ← → turn camera · E enter a portal or the Forge shop · click a card below',orrery:'WASD or arrows move · J or click fire (hold) · Shift focus (slow, shows your hitbox) · Space blink · C ability · Esc pause',rhythm:'A D or ← → change lane · J or Space strike on the beat · C ability · Esc pause',souls:'WASD move · click or J attack · Space roll · Q lock on · R drink flask · C ability · mouse or ← → camera · Esc pause',metro:'A D or ← → move · Space jump (twice for double jump) · Shift dash · J attack, hold W/S to aim up or down (pogo) · F douse lantern · C ability · Esc pause'};
const TBTN={hub:[['use','Enter',1]],souls:[['lock','Lock'],['heal','Flask'],['skill','Skill'],['dodge','Roll'],['attack','Attack',1]],metro:[['douse','Lamp'],['skill','Skill'],['dash','Dash'],['jump','Jump'],['attack','Attack',1]],orrery:[['skill','Skill'],['focus','Focus'],['dash','Blink'],['attack','Fire',1]],rhythm:[['left','Left'],['right','Right'],['skill','Skill'],['attack','Strike',1]]};

/* ---------- three setup ---------- */
const gl=$('gl');
const R=HAS3D?new THREE.WebGLRenderer({canvas:gl,antialias:true}):{shadowMap:{},setPixelRatio(){},setSize(){},render(){}};
R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputEncoding=THREE.sRGBEncoding;
const cam=new THREE.PerspectiveCamera(55,1,.1,200);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:.08},o));
function mk(geo,mat,x=0,y=0,z=0,p){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;if(p)p.add(m);return m}

function makeHero(){
  const g=new THREE.Group(),pivot=new THREE.Group(),rig=new THREE.Group();pivot.position.y=.75;rig.position.y=-.75;g.add(pivot);pivot.add(rig);
  const cloth=M(0x2c6a68),skin=M(0xf1e9da),dark=M(0x173b41),steel=M(0xd8e2df,{metalness:.7,roughness:.3}),gold=M(0xf3d36b,{metalness:.6,roughness:.35});
  mk(new THREE.CapsuleGeometry(.3,.55,4,10),cloth,0,.72,0,rig);
  mk(new THREE.SphereGeometry(.21,16,12),skin,0,1.38,.02,rig);
  const hood=mk(new THREE.ConeGeometry(.29,.5,10),dark,0,1.55,-.03,rig);hood.rotation.x=-.15;
  const cape=mk(new THREE.BoxGeometry(.56,.95,.05),dark,0,.85,-.3,rig);cape.rotation.x=.18;
  mk(new THREE.BoxGeometry(.14,.45,.14),dark,.13,.22,0,rig);mk(new THREE.BoxGeometry(.14,.45,.14),dark,-.13,.22,0,rig);
  const arm=new THREE.Group();arm.position.set(-.36,1.0,.05);rig.add(arm);
  mk(new THREE.BoxGeometry(.1,.1,.32),cloth,0,0,.1,arm);
  mk(new THREE.BoxGeometry(.06,.05,1.1),steel,0,0,.82,arm);
  mk(new THREE.BoxGeometry(.32,.06,.06),gold,0,0,.26,arm);
  const lamp=mk(new THREE.SphereGeometry(.08,8,6),new THREE.MeshBasicMaterial({color:0xf3d36b}),.3,.6,.1,rig);
  g.userData={pivot,rig,arm,lamp};
  return g;
}
function gradTex(stops,size=128,swirl){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),gr=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);stops.forEach(([o,col])=>gr.addColorStop(o,col));x.fillStyle=gr;x.fillRect(0,0,size,size);if(swirl){x.strokeStyle=swirl;x.lineWidth=3;for(let i=0;i<5;i++){x.beginPath();for(let a=0;a<5;a+=.1){const r=a*11;const px=size/2+Math.cos(a+i*TAU/5)*r,py=size/2+Math.sin(a+i*TAU/5)*r;a?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function motes(n,color,r,h,size){const geo=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*TAU,d=Math.sqrt(Math.random())*r;p[i*3]=Math.cos(a)*d;p[i*3+1]=Math.random()*h;p[i*3+2]=Math.sin(a)*d}geo.setAttribute('position',new THREE.BufferAttribute(p,3));const pts=new THREE.Points(geo,new THREE.PointsMaterial({color,size,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));pts.userData.h=h;return pts}
function driftMotes(pts,dt,speed){const a=pts.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)+speed*dt*(0.5+(i%7)/7);if(y>pts.userData.h)y=0;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(y*2+i)*dt*.2)}a.needsUpdate=true}
function camFollow(target,yaw,dist,height,look,maxR){const f=V(Math.sin(yaw),0,Math.cos(yaw));let d=dist;const p=V();for(;;){p.copy(target).addScaledVector(f,-d);if(!maxR||Math.hypot(p.x,p.z)<maxR||d<2.5)break;d-=.25}p.y=target.y+height+(dist-d)*.25;if(shake>0){p.x+=rand(-1,1)*shake;p.y+=rand(-1,1)*shake;p.z+=rand(-1,1)*shake}cam.position.lerp(p,.25);cam.lookAt(look)}

