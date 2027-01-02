
/* =================== II. THE LOOM THAT REMEMBERS (qi, seals and the unbounded counter) =================== */
class Rope{constructor(n,seg){this.n=n;this.rest=seg;this.seg=seg;this.p=[];this.q=[];for(let i=0;i<n;i++){this.p.push(V());this.q.push(V())}this.root=V();this.tt=null;this.tk=10;this.tip=V();this.heat=0;this.peril=0;this.bump=null;this.ph=rand(0,6)}
 place(){for(let i=0;i<this.n;i++){this.p[i].copy(this.root).y-=i*this.seg;this.q[i].copy(this.p[i])}this.tip.copy(this.p[this.n-1])}
 update(dt){const{p,q,n}=this,d=.93,g=this.tt?-4:-16;for(let i=1;i<n;i++){const a=p[i],b=q[i],vx=(a.x-b.x)*d,vy=(a.y-b.y)*d,vz=(a.z-b.z)*d;b.copy(a);a.x+=vx+Math.sin(G.t*1.7+this.ph+i*.4)*.9*dt*dt;a.y+=vy+g*dt*dt;a.z+=vz}
  if(this.tt){this.tip.lerp(this.tt,ease(this.tk,dt));this.seg=Math.max(this.rest,this.root.distanceTo(this.tip)/(n-1)*1.02)}else{this.seg+=(this.rest-this.seg)*ease(6,dt);this.tip.copy(p[n-1])}
  for(let it=0;it<5;it++){p[0].copy(this.root);if(this.tt)p[n-1].copy(this.tip);for(let i=1;i<n;i++){const a=p[i-1],b=p[i];_v1.copy(b).sub(a);const l=_v1.length()||1e-4,k=(l-this.seg)/l;
    if(i===1)b.addScaledVector(_v1,-k);else if(this.tt&&i===n-1)a.addScaledVector(_v1,k);else{a.addScaledVector(_v1,k*.5);b.addScaledVector(_v1,-k*.5)}}}
  for(let i=1;i<n;i++)if(p[i].y<.06){p[i].y=.06;q[i].x=lerp(q[i].x,p[i].x,.3)}}}

function makeLoom(){
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,VW/VH,.1,500),fx=new FX(scene);
 const envU={time:U.time,rage:{value:0}};
 const back=new THREE.Mesh(new THREE.PlaneGeometry(320,150),new THREE.ShaderMaterial({depthWrite:false,uniforms:envU,vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time,rage;varying vec2 vP;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 p=vP/60.;vec3 jade=mix(vec3(.12,.5,.38),vec3(.75,.2,.1),rage);vec3 c=mix(vec3(.003,.014,.013),vec3(.0,.002,.003),smoothstep(-.6,1.,p.y));
   vec2 q=(p-vec2(.16,-.12))/.62;float r=length(q),a=atan(q.y,q.x);
   // the spool: a pale wheel the whole place is wound around
   float disc=smoothstep(.5,.49,r);float rings=.5+.5*sin(r*90.-time*.4);float spokes=smoothstep(.96,1.,sin(a*24.+time*.05));
   c+=mix(vec3(.5,.62,.55),jade,.35)*disc*(.16+.1*rings*rings+.25*spokes*smoothstep(.1,.5,r))*(.8+.2*n(q*14.+time*.1));
   c+=jade*.5*exp(-abs(r-.5)*26.)+jade*.16*exp(-max(r-.5,0.)*3.5);
   c*=1.-.93*smoothstep(.07,.06,r);
   // warp threads running to the spool
   float w=smoothstep(.9,1.,sin(a*140.))*smoothstep(.5,.55,r)*(.5+.5*sin(r*30.-time*2.+a*7.));c+=jade*w*.22;
   float fog=exp(-max(p.y+.55,0.)*3.);c+=jade*.1*fog;
   gl_FragColor=vec4(c,1.);}`}));back.position.set(0,22,-70);scene.add(back);
 // hanging warp threads at many depths
 {const N=LOW?90:170,pos=[],sd=[],uv=[],idx=[];for(let i=0;i<N;i++){const z=-rand(5,60),x=rand(-1,1)*(18+Math.abs(z)*.8),w=rand(.02,.05)*(1+Math.abs(z)*.05),s=rand(0,1),b=i*4;
   pos.push(x-w,-1,z,x+w,-1,z,x-w,44,z,x+w,44,z);uv.push(0,0,1,0,0,1,1,1);sd.push(s,s,s,s);idx.push(b,b+1,b+2,b+1,b+3,b+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('sd',new THREE.Float32BufferAttribute(sd,1));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:envU,
   vertexShader:'attribute float sd;varying float vS;varying vec3 vW;uniform float time;void main(){vS=sd;vec3 p=position;p.x+=sin(time*(.3+sd)+p.y*.12+sd*40.)*.25*smoothstep(44.,0.,p.y);vW=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
   fragmentShader:`uniform float time,rage;varying float vS;varying vec3 vW;void main(){vec3 jade=mix(vec3(.2,.9,.62),vec3(1.,.42,.18),rage);float pulse=pow(.5+.5*sin(vW.y*.55+time*(1.+vS*2.)+vS*50.),12.);
    float dep=exp(vW.z*.035);gl_FragColor=vec4(jade*(.022+pulse*.55)*dep*smoothstep(-1.,4.,vW.y),1.);}`}));m.frustumCulled=false;scene.add(m)}
 const floor=makeFloor(scene,90,60,1,0x5fe0b0,0xffd27a);
 const postGeo=new THREE.BoxGeometry(1.3,30,1.6);for(const s of[-1,1]){const m=new THREE.Mesh(postGeo,iriMat({base:0x0b1211,glow:0x1f6a52,iri:.25}));m.position.set(s*13.9,15,0);scene.add(m);
  const strip=new THREE.Mesh(new THREE.PlaneGeometry(.08,30),glowMat(0x5fe0b0,1.4));strip.position.set(s*13.22,15,.82);scene.add(strip)}
 const P=new Player(scene,fx,true,0x8ff5cf);P.pos.set(-6,0,0);P.dir=1;P.face=Math.PI/2;
 // --- the Loom ---
 const body=new THREE.Group();body.position.set(6,2.8,0);scene.add(body);
 const maskMat=iriMat({base:0x9c947f,glow:0x7fe8c0,iri:.7,spec:.6,side:THREE.DoubleSide});
 const hL=new THREE.Mesh(new THREE.SphereGeometry(1,30,22,-Math.PI/2,Math.PI),maskMat),hR=new THREE.Mesh(new THREE.SphereGeometry(1,30,22,Math.PI/2,Math.PI),maskMat);
 const halves=[hL,hR];for(const h of halves){h.scale.set(.8,1.5,.42);body.add(h);for(const y of[-.55,-.2,.3,.62]){const rr=Math.sqrt(1-y*y)*1.012,t=new THREE.Mesh(new THREE.TorusGeometry(rr,.012,4,40,Math.PI*.8),new THREE.MeshBasicMaterial({color:0x14100a}));t.rotation.x=Math.PI/2;t.rotation.z=h===hL?Math.PI*.6:-Math.PI*.4+Math.PI*2*0;t.position.y=y;h.add(t)}}
 const coreMat=new THREE.MeshBasicMaterial({color:new THREE.Color(.5,2.6,1.7)}),heart=new THREE.Mesh(new THREE.OctahedronGeometry(.34,0),coreMat);heart.scale.y=2.6;body.add(heart);
 const slit=new THREE.Mesh(new THREE.PlaneGeometry(.035,2.5),glowMat(0x8fffd0,2.5));slit.position.z=.46;body.add(slit);
 const halo1=new THREE.Mesh(new THREE.TorusGeometry(2.05,.016,6,80),glowMat(0xffd27a,1.8)),halo2=new THREE.Mesh(new THREE.TorusGeometry(2.45,.01,6,80),glowMat(0x7fe8c0,1.4));halo1.position.z=halo2.position.z=-.6;body.add(halo1,halo2);
 const NR=12,RN=13,ropes=[];for(let i=0;i<NR;i++){const r=new Rope(RN,.27);r.off=V((i-(NR-1)/2)/(NR-1)*1.5,-1.25-Math.cos((i-(NR-1)/2)/NR*3)*.25,((i%3)-1)*.22);r.root.copy(body.position).add(r.off);r.place();ropes.push(r)}
 const rPos=new Float32Array(NR*RN*6),rHe=new Float32Array(NR*RN*2),rPe=new Float32Array(NR*RN*2),rU=new Float32Array(NR*RN*2),rIdx=[];
 for(let r=0;r<NR;r++)for(let i=0;i<RN;i++){const b=(r*RN+i)*2;rU[b]=rU[b+1]=i/(RN-1);if(i<RN-1)rIdx.push(b,b+1,b+2,b+1,b+3,b+2)}
 const rGeo=new THREE.BufferGeometry();rGeo.setAttribute('position',new THREE.BufferAttribute(rPos,3));rGeo.setAttribute('he',new THREE.BufferAttribute(rHe,1));rGeo.setAttribute('pe',new THREE.BufferAttribute(rPe,1));rGeo.setAttribute('u',new THREE.BufferAttribute(rU,1));rGeo.setIndex(rIdx);
 const rMesh=new THREE.Mesh(rGeo,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{time:U.time,rage:{value:0},fade:{value:1}},vertexShader:'attribute float he,pe,u;varying float vH,vP,vU;void main(){vH=he;vP=pe;vU=u;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time,rage,fade;varying float vH,vP,vU;void main(){vec3 jade=mix(vec3(.35,1.,.75),vec3(1.,.55,.25),rage);float run=pow(.5+.5*sin(vU*9.-time*3.),6.);
   vec3 c=mix(vec3(.5,.48,.42),jade,.25+vU*.5)*(.35+.5*vU)+jade*(run*.5+vH*3.2*(.4+vU));c=mix(c,vec3(4.,.15,.1)*(.5+vU),vP);gl_FragColor=vec4(c*fade,1.);}`}));rMesh.frustumCulled=false;scene.add(rMesh);
 const knotGeo=new THREE.OctahedronGeometry(.3,0),knots=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(knotGeo,iriMat({base:0xd9d1bb,glow:0x8fffd0,iri:.8}));m.visible=false;scene.add(m);knots.push({m,v:V(),on:false})}
 const memGeo=new THREE.RingGeometry(1.55,1.85,56),mems=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(memGeo,glowMat(0x8fffd0,1));m.visible=false;scene.add(m);mems.push(m)}
 const sealM=new THREE.Mesh(new THREE.OctahedronGeometry(.32,0),new THREE.MeshBasicMaterial({color:new THREE.Color(1,3,2.2)}));sealM.visible=false;scene.add(sealM);

 const B={hp:900,max:900,internal:0,intT:0,phase:0,state:'intro',t:0,atk:null,cool:1,hold:false,last:'',stun:0,open:0,openT:0,hitFlash:0,first:true,peril:0};
 const F={id:'loom',name:'THE LOOM THAT REMEMBERS',sub:'Everything you do to it, it keeps',scene,cam,fx,player:P,bossPos:body.position,camYaw:0,solid:false,result:null,sekiro:false,seal:null};
 P.F=F;const pc=V(),tmp=V(),tmp2=V();let pulses=[],introT=0;
 const dirP=()=>P.pos.x>=body.position.x?1:-1;
 const perilAll=v=>{B.peril=v;maskMat.uniforms.peril.value=v*.85;for(const r of ropes)r.peril=v};
 function stunBoss(s){endAtk();B.state='stun';B.stun=s;B.t=0}
 function strike(kind,dmg,from){const r=P.receive({kind,dmg,from});if(r==='counter'){B.internal=Math.min(B.hp,B.internal+75);B.intT=8;stunBoss(2.5);fx.sparks(body.position,60,0xffd27a,{speed:12,life:1})}return r}
 function lash(seq,T,r,n){let side=0;
  seq.at(Math.max(0,T-.6),()=>{side=-dirP();r.tk=11;r.heat=.35;r.tt=V();r.fn=()=>{r.tt.set(body.position.x+side*(1.6+n%3*.7),body.position.y+2.4+(n%2)*.9,0)}});
  seq.at(Math.max(0,T-.3),()=>{r.heat=1;SFX.tick(n);fx.ring(r.tip,0x8fffd0,.1,1,.25,ZAX,2.5)});
  seq.at(T-.1,()=>{r.tk=48;SFX.swing();r.fn=()=>{P.chestPos(r.tt)}});
  seq.at(T,()=>{const res=strike('n',B.phase?15:13,r.tip.clone());r.fn=null;r.heat=0;if(res==='parry'||res==='counter'){r.tt.set(body.position.x-dirP()*rand(0,2),body.position.y+rand(3,4.5),0);r.tk=9}else{r.tt.set(P.pos.x+dirP()*1.5,.1,0);r.tk=25}});
  seq.at(T+.38,()=>{r.tt=null})}
 const ATKS={
  lash(n){const s=new Seq(),rh=B.phase?[.8,.5,.28,.28,.6,.28]:[.85,.6,.6,.8];let T=0;n=n||(B.phase?5:3);for(let i=0;i<n;i++){T+=rh[i%rh.length];lash(s,T,ropes[(i*5+2)%NR],i)}return{seq:s,dur:T+.7}},
  // it strings itself across the room and plays one note; the note travels
  chord(){const s=new Seq(),n=B.phase?3:2,gap=B.phase?.6:.85;const A=ropes[0],Z=ropes[NR-1];
   s.at(0,()=>{B.hold=true;SFX.whoosh();A.tt=V(-13.3,1.2,0);Z.tt=V(13.3,1.2,0);A.tk=Z.tk=7;A.heat=Z.heat=.25;const bump=x=>{let y=0;for(const p of pulses)y+=Math.exp(-Math.pow((x-p.x)*1.4,2))*.55*p.s;return y};A.bump=Z.bump=bump});
   for(let j=0;j<n;j++){s.at(1.1+j*gap-.25,()=>{A.heat=Z.heat=1;B.hitFlash=.6});s.at(1.1+j*gap,()=>{SFX.pluck(j);A.heat=Z.heat=.25;pulses.push({x:body.position.x,v:-23,s:j%2?-1:1},{x:body.position.x,v:23,s:j%2?-1:1})})}
   return{seq:s,dur:1.1+n*gap+1.1,tick(t,dt){body.position.x+=(clamp(body.position.x,-5,5)-body.position.x)*ease(3,dt);body.position.y+=(2.25-body.position.y)*ease(4,dt)},end(){A.tt=Z.tt=null;A.bump=Z.bump=null;A.heat=Z.heat=0}}},
  // a phrase of falling knots: parry it like music
  rain(){const s=new Seq(),rh=B.phase?[0,.4,.8,1,1.2,1.6]:[0,.55,1.1,1.35,1.9];
   rh.forEach((o,i)=>{const k=knots[i],T=1.15+o;let x0=0;s.at(.15+i*.06,()=>{k.on=true;k.m.visible=true;k.fall=false;x0=(i-(rh.length-1)/2)*1.7;k.m.position.set(P.pos.x+x0,11,0);k.m.material.uniforms.heat.value=0;SFX.tick(i)});
    k.fn=()=>{if(!k.fall){tmp.set(P.pos.x+x0,7.2+Math.sin(G.t*2+i)*.2,0);k.m.position.lerp(tmp,.08)}};
    s.at(T-.3,()=>{k.m.material.uniforms.heat.value=1;SFX.tick(i+3);k.fall=true;k.t0=k.m.position.clone();k.ft=0});
    s.at(T,()=>{if(!k.on)return;const res=strike('n',12,k.m.position.clone());k.on=false;k.m.visible=false;fx.sparks(k.m.position,res==='parry'?10:18,0x8fffd0,{speed:7})})});
   return{seq:s,dur:1.15+rh[rh.length-1]+.7,tick(t,dt){for(const k of knots){if(!k.on)continue;k.m.rotation.y+=dt*4;k.m.rotation.x+=dt*2;if(k.fall){k.ft+=dt/.3;P.chestPos(pc);k.m.position.lerpVectors(k.t0,pc,Math.min(1,k.ft*k.ft));fx.mote(k.m.position,0x8fffd0,16,.25)}else k.fn()}},end(){for(const k of knots){k.on=false;k.m.visible=false}}}},
  // it remembers where you stood
  cuts(){const s=new Seq(),n=B.phase?5:3,gap=B.phase?.36:.45;
   for(let i=0;i<n;i++){const m=mems[i],t0=.35+i*gap;s.at(t0,()=>{P.chestPos(m.position);m.position.z=.1;m.visible=true;m.scale.setScalar(.2);m.userData={t:0,done:false};SFX.tick(i*2);ropes[(i*3+1)%NR].heat=1});
    s.at(t0+.9,()=>{m.userData.done=true;m.userData.t=0;SFX.cut();ropes[(i*3+1)%NR].heat=0;P.chestPos(pc);if(pc.distanceTo(m.position)<2.05)strike('n',14,m.position.clone());else fx.sparks(m.position,12,0x8fffd0,{speed:6,grav:0})})}
   return{seq:s,dur:.35+n*gap+1.3,tick(t,dt){for(const m of mems){if(!m.visible)continue;const u=m.userData;u.t+=dt;if(!u.done){m.scale.setScalar(lerp(m.scale.x,1,ease(9,dt)));m.rotation.z+=dt*1.5;m.material.color.setRGB(.3,1,.75).multiplyScalar(.5+u.t*1.4+(u.t>.65?2:0))}else{m.scale.setScalar(1+u.t*.8);m.material.color.setRGB(.6,1,.85).multiplyScalar(Math.max(0,5*(1-u.t/.22)));if(u.t>.22)m.visible=false}}},end(){for(const m of mems)m.visible=false}}},
  // CRIMSON: it opens and throws its whole body through you. Charge, release as it lands.
  dive(){const s=new Seq(),n=B.phase?2:1;let side=1,x0=0,x1=0,go=-1,prev=0,hitd=false;
   const pass=(T)=>{s.at(T-1.15,()=>{side=body.position.x>=P.pos.x?1:-1;if(Math.abs(body.position.x-P.pos.x)<2)side=P.pos.x>0?-1:1;x0=side*10.6;go=-1;hitd=false;perilSign();perilAll(1);B.openT=1;SFX.whoosh();ropes.forEach((r,i)=>{r.tt=V();r.tk=13;r.fn=()=>{const h=i*1.1+G.t*8;r.tt.set(body.position.x+side*(1.4+i*.26),body.position.y+Math.sin(h)*.22,Math.cos(h)*.22)}})});
    s.at(T-.32,()=>{SFX.tick(9);B.hitFlash=1});
    s.at(T-.06,()=>{go=s.t;x1=-side*10.6;prev=body.position.x;SFX.whoosh();SFX.cut()})};
   s.at(0,()=>{B.hold=true});for(let i=0;i<n;i++)pass(1.3+i*1.75);
   return{seq:s,dur:1.3+(n-1)*1.75+1,tick(t,dt){body.position.y+=(1.55-body.position.y)*ease(5,dt);
     if(go<0)body.position.x+=(x0-body.position.x)*ease(5,dt);else{const u=(t-go)/.4;if(u<=1){prev=body.position.x;body.position.x=lerp(x0,x1,smooth(u));fx.mote(body.position,0xff3a20,60,.3);
       if(!hitd&&(prev-P.pos.x)*(body.position.x-P.pos.x)<=0){hitd=true;if(P.pos.y<2.7){const r=strike('crimson',27,tmp.set(prev,1.4,0).clone());if(r==='counter')body.position.x=P.pos.x+side*2.2}}}}},
    end(){perilAll(0);B.openT=0;for(const r of ropes){r.tt=null;r.fn=null}}}},
  // CRIMSON: every thread closes around you at once
  eclipse(){const s=new Seq(),c=V();let rho=4.4,track=true,T=1.65;
   s.at(.05,()=>{perilSign();perilAll(1);B.openT=.6;SFX.whoosh();c.set(P.pos.x,1.5,0);ropes.forEach((r,i)=>{r.tt=V();r.tk=12;r.fn=()=>{const a=i/NR*TAU+G.t*1.4;r.tt.set(c.x+Math.cos(a)*rho,Math.max(.12,c.y+Math.sin(a)*rho),0)}})});
   s.at(T-.45,()=>{track=false;SFX.tick(9)});
   s.at(T,()=>{SFX.boom();shake(.5);fx.sparks(c,50,0xff3a20,{speed:10});fx.ring(c,0xff3a20,3,.2,.25,ZAX,3);P.chestPos(pc);if(Math.abs(pc.x-c.x)<2.1&&Math.abs(pc.y-c.y)<2.6)strike('crimson',26,body.position)});
   return{seq:s,dur:T+.7,tick(t,dt){if(track){c.x+=(P.pos.x-c.x)*ease(8,dt);c.y+=(P.pos.y+1.4-c.y)*ease(8,dt)}else rho=Math.max(.35,rho-dt*9.2);body.position.x+=(clamp(c.x-dirP()*4.5,-9,9)-body.position.x)*ease(1.5,dt)},end(){perilAll(0);B.openT=0;for(const r of ropes){r.tt=null;r.fn=null}}}}
 };
 function startAtk(name,...a){B.atk=ATKS[name](...a);B.atk.name=name;B.state='attack';B.last=name}
 function choose(){if(B.first){B.first=false;return startAtk('lash',3)}const w=[['lash',3],['chord',2],['rain',2],['cuts',2],['dive',1.7]];if(B.phase)w.push(['eclipse',2]);const ws=w.filter(x=>x[0]!==B.last);let t=rand(0,ws.reduce((a,x)=>a+x[1],0));for(const x of ws){t-=x[1];if(t<=0)return startAtk(x[0])}}
 function endAtk(){if(B.atk&&B.atk.end)B.atk.end();B.atk=null;B.hold=false;for(const r of ropes){r.fn=null;r.tt=null;r.heat=0}B.state='idle';B.cool=B.phase?rand(.4,.8):rand(.8,1.3)}
 const inReach=()=>Math.abs(P.pos.x-body.position.x)<2.9&&P.pos.y<body.position.y+1.2;
 F.playerHit=()=>{if(!inReach()||B.state==='intro'||B.state==='dead'||B.state==='phase')return;P.bladePos(tmp);tmp.x=lerp(tmp.x,body.position.x,.5);const st=B.state==='stun'?1.6:1;B.hp-=6*st;B.internal=Math.min(B.hp,B.internal+7*st);B.intT=7;B.hitFlash=1;SFX.cut();fx.sparks(tmp,12,0xbfffe4,{speed:7,size:22});hitstop(.03);shake(.1)};
 F.talisman=()=>{if(F.seal)return;if(P.qi<1){call('NO QI · PARRY TO FILL','#9fe8c9');return}if(!inReach()||B.state==='dead'||B.state==='phase'||B.state==='intro'){SFX.swing();return}F.seal={t:0,qi:P.qi};P.qi=0;SFX.seal();sealM.visible=true;P.set('flick')};
 F.fit=()=>{const asp=VW/VH,W=asp<1?12:20.5;cam.position.z=Math.max(21,(W/asp)/(2*Math.tan(16*Math.PI/180)))};
 const look=V(0,3.3,0);
 F.update=dt=>{B.t+=dt;
  if(B.state==='intro'){introT+=dt;body.position.y=lerp(9,2.8,smooth(introT/2.2));if(introT>2.8){B.state='idle';B.cool=.7}}
  else if(B.state==='idle'){B.cool-=dt;if(B.cool<=0&&!P.dead)choose()}
  else if(B.state==='attack'){const a=B.atk;a.seq.run(dt);if(B.atk===a&&a.tick)a.tick(a.seq.t,dt);if(B.atk===a&&a.seq.t>=a.dur)endAtk()}
  else if(B.state==='stun'){B.stun-=dt;body.position.y+=(1.9-body.position.y)*ease(5,dt);body.rotation.z=Math.sin(B.t*18)*.06*Math.min(1,B.stun);if(B.stun<=0){body.rotation.z=0;B.state='idle';B.cool=.5}}
  else if(B.state==='phase'){const k=smooth(B.t/1.8);envU.rage.value=k;rMesh.material.uniforms.rage.value=k;grade.uniforms.tint.value.set(1+.1*k,1-.03*k,1-.1*k);body.position.y+=(4.4-body.position.y)*ease(2,dt);shake(.15);
   if(Math.random()<.2)fx.ring(body.position,0xffa040,.3,rand(3,9),.5,ZAX,1);if(B.t>2.3){B.phase=1;coreMat.color.setRGB(3.2,1.1,.4);slit.material.color.setRGB(3,1.4,.5);B.state='idle';B.cool=.5}}
  else if(B.state==='dead'){rMesh.material.uniforms.fade.value=Math.max(0,1-B.t/2);hL.position.x-=dt*.5;hR.position.x+=dt*.5;hL.rotation.z+=dt*.5;hR.rotation.z-=dt*.5;body.position.y-=dt*.5;heart.scale.multiplyScalar(1-dt*.8);if(Math.random()<.7)fx.sparks(body.position,4,0xffd27a,{speed:6,grav:-3,life:1.5});
   if(B.t>2.6&&!F.result){F.result='win';fx.sparks(body.position,150,0xffffff,{speed:20,life:2});SFX.boom();body.visible=false}}
  if(B.phase===0&&B.hp<=B.max*.5&&B.hp>0&&B.state!=='phase'&&B.state!=='dead'){endAtk();B.state='phase';B.t=0;SFX.roar();bigTitle('IT REMEMBERS YOU NOW','every thread knows your timing',2300)}
  if(B.hp<=0&&B.state!=='dead'){endAtk();B.state='dead';B.t=0;B.hp=0;B.internal=0;SFX.roar();call('LOOM UNWOVEN','#ffd27a');hitstop(.2)}
  B.intT-=dt;if(B.intT<=0)B.internal=Math.max(0,B.internal-9*dt);B.hitFlash=Math.max(0,B.hitFlash-dt*5);
  // seal: sticks, ticks, bursts
  if(F.seal){const s=F.seal;s.t+=dt;sealM.position.copy(body.position);sealM.position.z=.7;sealM.rotation.z+=dt*6;sealM.scale.setScalar(1+Math.sin(s.t*30)*.2+s.t);if(Math.random()<.4)fx.ring(sealM.position,0x8fffd0,2.5-s.t*2,.2,.2,ZAX,1.5);
   if(s.t>.85){const dmg=B.internal+24*s.qi;B.hp-=dmg;B.internal=0;F.seal=null;sealM.visible=false;SFX.burst();hitstop(.14);shake(.8);shockAt(body.position);grade.uniforms.flash.value=.35;fx.sparks(body.position,50+s.qi*20,0x8fffd0,{speed:15,size:32,life:1.2});fx.ring(body.position,0x8fffd0,.4,5+s.qi*1.5,.6,ZAX,4);call('SEAL BURST  −'+Math.round(dmg),'#9fffd8');if(s.qi>=3&&B.hp>0&&B.state!=='phase')stunBoss(1.6)}}
  // body
  const dp=dirP();if(!B.hold&&(B.state==='idle'||B.state==='attack')){const d=Math.abs(P.pos.x-body.position.x),sp=clamp((d-4.6)*1.5,-2.5,5);body.position.x=clamp(body.position.x+dp*sp*dt,-10.5,10.5);body.position.y+=(2.8+Math.sin(G.t*1.2)*.2-body.position.y)*ease(3,dt)}
  B.open+=((B.state==='phase'||B.state==='stun'?1:Math.max(B.openT,B.phase*.22))-B.open)*ease(7,dt);hL.position.x=-B.open*.55;hR.position.x=B.open*.55;hL.rotation.y=B.open*.5;hR.rotation.y=-B.open*.5;slit.visible=B.open<.12;
  if(B.state!=='stun')body.rotation.z+=(-dp*.1-body.rotation.z)*ease(3,dt);body.rotation.y+=(dp*.28-body.rotation.y)*ease(3,dt);
  maskMat.uniforms.heat.value=B.hitFlash*.7;heart.rotation.y+=dt*2;halo1.rotation.z+=dt*.3;halo2.rotation.z-=dt*.2;halo1.scale.setScalar(1+Math.sin(G.t*1.7)*.03);
  for(let i=pulses.length-1;i>=0;i--){const p=pulses[i],o=p.x;p.x+=p.v*dt;fx.p(p.x,1.2+rand(-.1,.1),0,0,rand(-1,1),0,.25,34,.8,3,2,0,1);if((o-P.pos.x)*(p.x-P.pos.x)<=0&&P.pos.y<1.7&&!P.dead)strike('n',13,tmp.set(o,1.2,0).clone());if(Math.abs(p.x)>13.4)pulses.splice(i,1)}
  floor.uni.pulse.value.set(pulses.length?pulses[0].x:0,0,0,pulses.length?1:0);
  let vi=0;for(let r=0;r<NR;r++){const R=ropes[r];R.root.copy(R.off).applyEuler(body.rotation).add(body.position);if(R.fn)R.fn();R.update(Math.min(dt,.025));
   for(let i=0;i<RN;i++){const a=R.p[Math.max(0,i-1)],b=R.p[Math.min(RN-1,i+1)],c=R.p[i];let tx=b.x-a.x,ty=b.y-a.y;const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;const u=i/(RN-1),w=(lerp(.075,.02,u))*(1+R.heat*.8+R.peril*.6),by=R.bump?R.bump(c.x):0;
    rPos[vi*6]=c.x-ty*w;rPos[vi*6+1]=c.y+by+tx*w;rPos[vi*6+2]=c.z;rPos[vi*6+3]=c.x+ty*w;rPos[vi*6+4]=c.y+by-tx*w;rPos[vi*6+5]=c.z;rHe[vi*2]=rHe[vi*2+1]=R.heat;rPe[vi*2]=rPe[vi*2+1]=R.peril;vi++}}
  rGeo.attributes.position.needsUpdate=rGeo.attributes.he.needsUpdate=rGeo.attributes.pe.needsUpdate=true;
  if(Math.random()<.2)fx.p(rand(-13,13),rand(0,.3),rand(-2,2),rand(-.2,.2),rand(.3,1),0,rand(2,4),14,B.phase?.9:.25,.7,B.phase?.25:.5,0,.2);
  P.update(dt);fx.update(dt);
  if(P.dead&&!F.result){P.deadT=(P.deadT||0)+dt;if(P.deadT>1.5)F.result='lose'}
  const cx=clamp(P.pos.x*.5+body.position.x*.22,-5.5,5.5);look.x+=(cx-look.x)*ease(4,dt);cam.position.x=look.x;cam.position.y=3.9+(B.state==='intro'?(2.8-introT)*1.5:0);
  if(G.shake>0){cam.position.x+=rand(-1,1)*G.shake*.25;cam.position.y+=rand(-1,1)*G.shake*.25}cam.lookAt(look.x,3.1,0);floor.uni.time.value=U.time.value;
  hint(B.internal>B.hp*.6&&B.hp>0&&P.qi>0&&!F.seal?'ITS WOUND IS RIPE <b>·</b> SEAL IT':P.charged?'RELEASE AS IT LANDS':'');
 };
 F.hud=()=>{setBar($('bhp'),'g',B.hp/B.max);setBar($('bhp'),'f',(B.hp-B.internal)/B.max);setBar($('php'),'f',P.hp/100);setBar($('php'),'g',(P.hp+P.recov)/100);
  const q=$('qi');if(q.childElementCount!==5)q.innerHTML='<b></b>'.repeat(5);for(let i=0;i<5;i++)q.children[i].className=i<P.qi?'on':'';$('heal').textContent='Pipe  '+'◆'.repeat(P.heals)+'◇'.repeat(3-P.heals)};
 F.debug={B,ropes,body,start:startAtk,ATKS};
 return F}
