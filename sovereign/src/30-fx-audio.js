
/* =================== audio =================== */
let AC=null,MASTER=null,REV=null,musicGain=null;
function audioInit(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(AC.destination);
 MASTER=AC.createGain();MASTER.gain.value=.9;MASTER.connect(comp);
 // generated cathedral-ish impulse
 const L=AC.sampleRate*2.8,ir=AC.createBuffer(2,L,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}
 REV=AC.createConvolver();REV.buffer=ir;const rg=AC.createGain();rg.gain.value=.55;REV.connect(rg);rg.connect(MASTER);
 // wind
 const nb=noiseBuf(4),src=AC.createBufferSource();src.buffer=nb;src.loop=true;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;
 const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.09;lg.gain.value=220;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
 const wg=AC.createGain();wg.gain.value=.05;src.connect(lp);lp.connect(wg);wg.connect(MASTER);src.start()}
let _nb=null;function noiseBuf(s=1){if(_nb&&s===1)return _nb;const b=AC.createBuffer(1,AC.sampleRate*s,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;if(s===1)_nb=b;return b}
function out(node,vol,rev=.25,pan=0){const g=AC.createGain();g.gain.value=vol;node.connect(g);let n=g;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);n=p}n.connect(MASTER);if(rev){const s=AC.createGain();s.gain.value=rev;n.connect(s);s.connect(REV)}return g}
function nz(t0,dur,type,f0,f1,q,vol,rev=.2,attack=.004){const s=AC.createBufferSource();s.buffer=noiseBuf();const f=AC.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(f1,t0+dur);
 const g=AC.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(1,t0+attack);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(f);f.connect(g);out(g,vol,rev);s.start(t0,Math.random()*.5);s.stop(t0+dur+.05)}
function osc(t0,dur,type,f0,f1,vol,rev=.2,pan=0,attack=.003){const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
 const g=AC.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(1,t0+attack);g.gain.exponentialRampToValueAtTime(.0008,t0+dur);o.connect(g);out(g,vol,rev,pan);o.start(t0);o.stop(t0+dur+.05)}
const SFX={
 // the showpiece: a bright, ringing blade-on-steel parry
 parry(){if(!AC)return;const t=AC.currentTime;
  nz(t,.03,'highpass',3000,6000,.7,.9,.1,.001);                    // crack transient
  nz(t,.22,'bandpass',7500,2400,9,.55,.3,.002);                    // steel scrape
  const f0=1180+Math.random()*60,P=[[1,1,2.2],[1.507,.62,1.6],[2.414,.5,1.25],[3.17,.34,.95],[4.43,.24,.7],[5.94,.16,.5],[7.6,.09,.35]];
  P.forEach(([r,a,d],i)=>{osc(t,d,'sine',f0*r,f0*r*.998,.12*a,.55,-.35,.001);osc(t,d*.94,'sine',f0*r*1.0035,f0*r*1.001,.1*a,.55,.35,.001)});
  osc(t,.18,'sine',150,48,.55,.15);                                 // weight
  osc(t+.01,.9,'triangle',f0*.5,f0*.5,.05,.6);},
 swing(){if(!AC)return;const t=AC.currentTime;nz(t,.2,'bandpass',500,2200,2.2,.32,.08,.05)},
 swingH(){if(!AC)return;const t=AC.currentTime;nz(t,.32,'bandpass',300,1500,2,.45,.1,.08)},
 bswing(){if(!AC)return;const t=AC.currentTime;nz(t,.55,'bandpass',160,900,1.6,.7,.2,.18);nz(t+.1,.4,'lowpass',300,120,1,.35,.1,.1)},
 flick(){if(!AC)return;const t=AC.currentTime;nz(t,.12,'bandpass',900,2400,3,.18,.05,.02)},
 roll(){if(!AC)return;const t=AC.currentTime;nz(t,.4,'lowpass',900,200,1,.25,.05,.05);osc(t+.3,.12,'sine',110,60,.25,.05)},
 hit(){if(!AC)return;const t=AC.currentTime;nz(t,.12,'lowpass',2600,400,1,.6,.12,.001);osc(t,.18,'sine',140,55,.6,.1);[620,940,1530].forEach((f,i)=>osc(t,.22-i*.04,'square',f,f*.97,.03,.15))},
 crit(){if(!AC)return;const t=AC.currentTime;SFX.hit();nz(t+.02,.5,'lowpass',1800,150,1,.7,.35,.002);osc(t,.6,'sine',90,35,.8,.3)},
 hurt(){if(!AC)return;const t=AC.currentTime;nz(t,.2,'lowpass',1500,300,1,.7,.1,.001);osc(t,.25,'sine',120,45,.6,.1);osc(t,.12,'square',420,380,.05,.1)},
 boom(){if(!AC)return;const t=AC.currentTime;osc(t,1.1,'sine',62,28,1,.4);nz(t,.9,'lowpass',900,80,.8,1,.45,.002);nz(t,.25,'highpass',1200,3000,.6,.25,.2,.001)},
 step(){if(!AC)return;const t=AC.currentTime;nz(t,.08,'lowpass',500,160,1,.07,.02,.002)},
 bstep(){if(!AC)return;const t=AC.currentTime;osc(t,.25,'sine',70,40,.32,.15);nz(t,.18,'lowpass',400,90,1,.25,.15,.002)},
 jump(){if(!AC)return;const t=AC.currentTime;nz(t,.5,'lowpass',600,150,1,.5,.2,.01)},
 charge(){if(!AC)return;const t=AC.currentTime;for(let i=0;i<4;i++)osc(t,1.4,'sawtooth',220*(1+i*.5),440*(1+i*.5),.03,.6,0,.9);nz(t,1.3,'bandpass',800,4000,3,.2,.5,1.1)},
 nova(){if(!AC)return;const t=AC.currentTime;SFX.boom();[1,1.5,2,3].forEach((r,i)=>osc(t,2.2,'sine',330*r,330*r,.08/(i+1),.8));nz(t,1.2,'bandpass',2000,600,1,.4,.6,.002)},
 spear(){if(!AC)return;const t=AC.currentTime;nz(t,.35,'bandpass',3000,800,2,.35,.4,.001);osc(t,.5,'sine',880,440,.08,.5)},
 roar(){if(!AC)return;const t=AC.currentTime;[70,73.5,104].forEach((f,i)=>{const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*1.3,t);o.frequency.linearRampToValueAtTime(f,t+.4);o.frequency.linearRampToValueAtTime(f*.8,t+2.4);
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(300,t);lp.frequency.linearRampToValueAtTime(1400,t+.5);lp.frequency.linearRampToValueAtTime(400,t+2.4);lp.Q.value=4;
  const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.3);g.gain.linearRampToValueAtTime(0,t+2.6);o.connect(lp);lp.connect(g);out(g,.6,.6);o.start(t);o.stop(t+2.7)});
  nz(t,2.4,'bandpass',600,300,1.5,.45,.6,.3)},
 flask(){if(!AC)return;const t=AC.currentTime;[880,1320,1760].forEach((f,i)=>osc(t+i*.06,.8,'sine',f,f,.06,.6));nz(t,.5,'bandpass',1500,3000,2,.1,.4,.1)},
 death(){if(!AC)return;const t=AC.currentTime;osc(t,3,'sine',110,40,.4,.8);osc(t,3,'sine',164,60,.25,.8)},
 victory(){if(!AC)return;const t=AC.currentTime;[[293.7,0],[440,.25],[587.3,.5],[740,.75],[880,1]].forEach(([f,d])=>{osc(t+d,4,'sine',f,f,.07,.9,0,.4);osc(t+d,4,'triangle',f*2,f*2,.02,.9,0,.4)})},
};
/* music: slow minor pads, pulse added in phase two */
let musicOn=false,musicT=0,chordI=0,beatT=0,phase2Music=false;
const CHORDS=[[146.8,174.6,220,293.7],[116.5,146.8,174.6,233.1],[98,146.8,196,233.1],[110,138.6,164.8,220]];
function musicStart(){if(!AC||musicOn)return;musicOn=true;musicGain=AC.createGain();musicGain.gain.value=0;musicGain.gain.linearRampToValueAtTime(.55,AC.currentTime+4);musicGain.connect(MASTER);musicT=0}
function musicStop(){if(!musicOn)return;musicOn=false;const g=musicGain;g.gain.cancelScheduledValues(AC.currentTime);g.gain.setValueAtTime(g.gain.value,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+3)}
function pad(f,t0,dur,vol){for(let k=0;k<3;k++){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f*(1+(k-1)*.004);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=phase2Music?1500:850;lp.Q.value=.6;
 const g=AC.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+dur*.35);g.gain.linearRampToValueAtTime(0,t0+dur*1.02);o.connect(lp);lp.connect(g);g.connect(musicGain);
 const s=AC.createGain();s.gain.value=.5;g.connect(s);s.connect(REV);o.start(t0);o.stop(t0+dur*1.05)}}
function musicTick(dt){if(!musicOn)return;musicT-=dt;if(musicT<=0){const t=AC.currentTime+.05,ch=CHORDS[chordI++%4];ch.forEach((f,i)=>pad(f,t,6.4,.022));pad(ch[0]/2,t,6.4,.03);if(phase2Music)ch.forEach(f=>pad(f*2,t,6.4,.008));musicT=6}
 if(phase2Music){beatT-=dt;if(beatT<=0){beatT=60/76;const t=AC.currentTime+.02;const g=AC.createGain();g.connect(musicGain);
  const o=AC.createOscillator();o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(40,t+.35);const og=AC.createGain();og.gain.setValueAtTime(.5,t);og.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(og);og.connect(musicGain);o.start(t);o.stop(t+.55)}}}

/* =================== particles =================== */
class Particles{
 constructor(n,tex,blend,size){this.n=n;this.geo=new THREE.BufferGeometry();this.pos=new Float32Array(n*3);this.col=new Float32Array(n*3);this.sz=new Float32Array(n);this.v=new Float32Array(n*3);this.life=new Float32Array(n);this.max=new Float32Array(n);this.g=new Float32Array(n);this.drag=new Float32Array(n);this.c0=new Float32Array(n*3);this.s0=new Float32Array(n);this.i=0;
  this.geo.setAttribute('position',new THREE.BufferAttribute(this.pos,3));this.geo.setAttribute('color',new THREE.BufferAttribute(this.col,3));this.geo.setAttribute('size',new THREE.BufferAttribute(this.sz,1));
  this.mat=new THREE.ShaderMaterial({uniforms:{map:{value:tex},scale:{value:600}},vertexColors:true,transparent:true,depthWrite:false,blending:blend,
   vertexShader:'attribute float size;varying vec3 vC;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*600./-mv.z;gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform sampler2D map;varying vec3 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC*t.rgb,t.a);}'});
  this.pts=new THREE.Points(this.geo,this.mat);this.pts.frustumCulled=false;scene.add(this.pts)}
 emit(p,v,life,col,size,g=0,drag=0){const i=this.i;this.i=(i+1)%this.n;this.pos.set([p.x,p.y,p.z],i*3);this.v.set([v.x,v.y,v.z],i*3);this.life[i]=this.max[i]=life;this.c0.set(col,i*3);this.s0[i]=size;this.g[i]=g;this.drag[i]=drag}
 update(dt){for(let i=0;i<this.n;i++){if(this.life[i]<=0){this.sz[i]=0;continue}this.life[i]-=dt;const k=Math.max(0,this.life[i]/this.max[i]);const d=Math.exp(-this.drag[i]*dt);
   this.v[i*3]*=d;this.v[i*3+1]=this.v[i*3+1]*d-this.g[i]*dt;this.v[i*3+2]*=d;this.pos[i*3]+=this.v[i*3]*dt;this.pos[i*3+1]+=this.v[i*3+1]*dt;this.pos[i*3+2]+=this.v[i*3+2]*dt;
   if(this.pos[i*3+1]<.02&&this.g[i]>0){this.pos[i*3+1]=.02;this.v[i*3+1]*=-.3;this.v[i*3]*=.6;this.v[i*3+2]*=.6}
   const f=Math.min(1,k*3);this.col[i*3]=this.c0[i*3]*f;this.col[i*3+1]=this.c0[i*3+1]*f;this.col[i*3+2]=this.c0[i*3+2]*f;this.sz[i]=this.s0[i]*(.4+.6*k)}
  this.geo.attributes.position.needsUpdate=this.geo.attributes.color.needsUpdate=this.geo.attributes.size.needsUpdate=true}
}
let SPK,SMK,AMB;
function sparks(p,n,dir,spread=1,speed=9,col=[3,2.2,1.2]){for(let i=0;i<n;i++){const v=V(rand(-1,1),rand(-.2,1),rand(-1,1)).normalize().multiplyScalar(spread).add(dir||V()).normalize().multiplyScalar(speed*rand(.35,1));SPK.emit(p,v,rand(.25,.7),col,rand(.05,.12),12,1.5)}}
function smoke(p,n,r=1,col=[.45,.38,.3],size=2.2,up=1.2){for(let i=0;i<n;i++){const a=rand(0,TAU);SMK.emit(V(p.x+Math.cos(a)*rand(0,r),p.y+rand(0,.4),p.z+Math.sin(a)*rand(0,r)),V(Math.cos(a)*rand(.5,2.5),rand(.2,up),Math.sin(a)*rand(.5,2.5)),rand(1,2.2),col,size*rand(.6,1.3),-.1,1.2)}}
function goldBurst(p,n,speed=6){for(let i=0;i<n;i++){const v=V(rand(-1,1),rand(-.1,1),rand(-1,1)).normalize().multiplyScalar(speed*rand(.3,1));AMB.emit(p.clone(),v,rand(.8,2),[2.6,1.7,.6],rand(.08,.2),-.5,1.4)}}

/* weapon trail ribbon */
class Trail{constructor(n,col){this.n=n;this.a=[];this.b=[];const g=new THREE.BufferGeometry();this.pos=new Float32Array(n*2*3);this.al=new Float32Array(n*2);
  g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('al',new THREE.BufferAttribute(this.al,1));const idx=[];for(let i=0;i<n-1;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}g.setIndex(idx);
  this.mat=new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(...col)},op:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
   vertexShader:'attribute float al;varying float vA;void main(){vA=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform vec3 col;uniform float op;varying float vA;void main(){float k=vA*vA*op*.55;gl_FragColor=vec4(col*k,k);}'});
  this.mesh=new THREE.Mesh(g,this.mat);this.mesh.frustumCulled=false;scene.add(this.mesh);this.on=0}
 push(a,b,on){this.on+=((on?1:0)-this.on)*.35;this.a.unshift(a.clone());this.b.unshift(b.clone());if(this.a.length>this.n){this.a.pop();this.b.pop()}
  for(let i=0;i<this.n;i++){const A=this.a[Math.min(i,this.a.length-1)],B=this.b[Math.min(i,this.b.length-1)];this.pos.set([A.x,A.y,A.z],i*6);this.pos.set([B.x,B.y,B.z],i*6+3);const f=Math.pow(1-i/(this.n-1),1.6);this.al[i*2]=f*.15;this.al[i*2+1]=f}
  this.mat.uniforms.op.value=this.on;this.mesh.geometry.attributes.position.needsUpdate=this.mesh.geometry.attributes.al.needsUpdate=true}}

/* flash lights (fixed count so shaders never recompile) */
const FL=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffc070,0,18,2);scene.add(l);return{l,t:0,i:0}});
function flashLight(p,col,inten,dur){const f=FL.reduce((a,b)=>a.t<b.t?a:b);f.l.position.copy(p);f.l.color.set(col);f.i=inten;f.t=dur;f.d=dur}
function updateFlash(dt){FL.forEach(f=>{f.t=Math.max(0,f.t-dt);f.l.intensity=f.t>0?f.i*(f.t/f.d):0})}
