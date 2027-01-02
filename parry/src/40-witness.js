
/* =================== I. THE NINEFOLD WITNESS (posture and deathblows) =================== */
function makeWitness(){
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(48,VW/VH,.1,500),fx=new FX(scene);
 // --- sky: a black sun crossed by a meridian of light ---
 const skyU={time:U.time,rage:{value:0},sun:{value:V(.0,.3,-1).normalize()}};
 const sky=new THREE.Mesh(new THREE.SphereGeometry(300,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:skyU,
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time,rage;uniform vec3 sun;varying vec3 vD;
  float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p*=2.1;a*=.5;}return s;}
  void main(){vec3 d=normalize(vD);vec3 cold=vec3(.1,.26,.42),hot=vec3(.9,.16,.08);vec3 key=mix(cold,hot,rage);
   vec3 c=mix(vec3(.004,.012,.028),vec3(0.,.001,.004),smoothstep(-.1,.8,d.y));
   float neb=fbm(d*3.+vec3(0.,time*.01,0.));c+=key*.1*pow(neb,3.)*smoothstep(-.2,.5,d.y);
   vec3 q=d*170.;float st=step(.9972,h3(floor(q)))*smoothstep(.5,.0,length(fract(q)-.5));c+=vec3(.9,.95,1.)*st*1.6*smoothstep(-.05,.3,d.y);
   float ang=acos(clamp(dot(d,sun),-1.,1.)),Rs=.26;
   vec3 up=vec3(0,1,0),sx=normalize(cross(up,sun)),sy=cross(sun,sx);float pa=atan(dot(d,sy),dot(d,sx));
   float rays=.55+.45*fbm(vec3(pa*5.,ang*5.-time*.07,time*.03));
   float cor=exp(-max(ang-Rs,0.)*mix(20.,11.,rage))*rays;c+=mix(vec3(.55,.8,1.),vec3(1.,.42,.25),rage)*cor*smoothstep(Rs-.004,Rs+.01,ang)*(.9+rage*.6);
   c+=vec3(1.5,1.55,1.6)*smoothstep(.006,0.,abs(ang-Rs))*(.9+rage);
   c*=smoothstep(Rs-.012,Rs,ang)*.999+.001;
   float mer=exp(-abs(dot(d,sx))*420.)+exp(-abs(dot(d,sx))*40.)*.05;c+=mix(vec3(.6,.85,1.),vec3(1.,.45,.3),rage)*mer*smoothstep(Rs,Rs+.1,ang)*(.55+.25*sin(time*.7+d.y*9.));
   c+=key*.07*exp(-abs(d.y)*12.);
   gl_FragColor=vec4(c,1.);}`}));scene.add(sky);
 const floor=makeFloor(scene,80,80,0,0x6fc6ff,0xffd9a0);
 // --- drifting monoliths and the ring of standing slivers ---
 const monoGeo=new THREE.OctahedronGeometry(1,0);monoGeo.scale(.55,3.2,.55);monoGeo.computeVertexNormals();
 const monoMat=iriMat({base:0x0d1218,glow:0x1d5a86,iri:.35}),monos=[];
 for(let i=0;i<26;i++){const m=new THREE.Mesh(monoGeo,monoMat),a=i/26*TAU+rand(-.1,.1),r=rand(19,46);m.position.set(Math.cos(a)*r,rand(-4,16),Math.sin(a)*r);m.scale.setScalar(rand(.5,2.6));m.rotation.set(rand(-.5,.5),rand(0,6),rand(-.5,.5));m.userData={y:m.position.y,s:rand(.1,.4),p:rand(0,6)};scene.add(m);monos.push(m)}
 const slGeo=new THREE.OctahedronGeometry(1,0);slGeo.scale(.16,2.4,.5);slGeo.computeVertexNormals();
 for(let i=0;i<9;i++){const a=i/9*TAU+.35,m=new THREE.Mesh(slGeo,iriMat({base:0x1a2028,glow:0x4aa8e0,iri:.5}));m.position.set(Math.cos(a)*15.6,2.2,Math.sin(a)*15.6);m.rotation.y=-a;scene.add(m)}
 // --- player ---
 const P=new Player(scene,fx,false,0x9fd4ff);P.pos.set(0,0,8.5);P.face=Math.PI;
 // --- the Witness ---
 const core=new THREE.Group();core.position.set(0,1.8,-2);scene.add(core);
 const shellMat=iriMat({base:0x1a1d26,glow:0x88c8ff,iri:1.1}),shell=new THREE.Mesh(new THREE.IcosahedronGeometry(.62,0),shellMat);core.add(shell);
 const inner=new THREE.Mesh(new THREE.IcosahedronGeometry(.36,0),iriMat({base:0x8d877a,glow:0xffe6b0,iri:.7}));core.add(inner);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(1.05,.012,6,64),glowMat(0xbfe4ff,2.2));core.add(halo);
 const lives=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.13,0),new THREE.MeshBasicMaterial({color:new THREE.Color(3.4,.5,.3)}));core.add(m);return m});
 const pGeo=new THREE.OctahedronGeometry(1,0);pGeo.scale(.07,.21,1.3);pGeo.computeVertexNormals();
 const petals=[],ghosts=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(pGeo,iriMat({base:0xbcb5a2,glow:0xa8dcff,iri:.9}));m.position.copy(core.position);scene.add(m);petals.push({m,tp:V(),tq:new THREE.Quaternion(),k:7,free:true,fn:null,i});
  const g=new THREE.Mesh(pGeo,iriMat({base:0x000000,glow:0xff7a4a,iri:.3,alpha:1,transparent:true,add:true}));g.visible=false;scene.add(g);ghosts.push(g)}
 const fanGeo=new THREE.RingGeometry(1.1,7.2,48,1,Math.PI/2-.95,1.9);
 const fans=[0,1].map(()=>{const m=new THREE.Mesh(fanGeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:0},fl:{value:0},time:U.time,col:{value:new THREE.Color(0x8fd4ff)}},
  vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float k,fl,time;uniform vec3 col;varying vec2 vP;float h(float x){return fract(sin(x*91.7)*4375.5);}
  void main(){float r=length(vP),a=atan(vP.y,vP.x);float st=step(.5,h(floor(a*40.)))*.6+.4;float ed=smoothstep(.5,0.,abs(r-7.))+smoothstep(.25,0.,abs(r-1.3));
   float sh=.5+.5*sin(r*5.-time*14.);vec3 c=col*(k*(.1*st+.5*ed+.1*sh*st)+fl*(.7*st+.25));gl_FragColor=vec4(c*smoothstep(7.2,6.6,r),1.);}`}));
  m.rotation.x=-Math.PI/2;m.visible=false;m.frustumCulled=false;scene.add(m);return m});
 const cage=new THREE.Mesh(new THREE.SphereGeometry(1,28,18),iriMat({base:0x000000,glow:0x9a1408,iri:0,spec:0,transparent:true,alpha:.6,side:THREE.BackSide}));cage.visible=false;scene.add(cage);

 const B={hp:460,max:460,post:0,postT:0,pips:2,phase:0,state:'intro',t:0,atk:null,cool:1,yaw:0,hold:false,combo:0,comboT:0,last:'',spin:0,first:true,stun:0,hitFlash:0};
 const F={id:'witness',name:'THE NINEFOLD WITNESS',sub:'It watches from nine directions at once',scene,cam,fx,player:P,bossPos:core.position,camYaw:Math.PI,solid:true,result:null,sekiro:true};
 P.F=F;
 const pc=V(),toP=V(),tmp=V(),tmp2=V();
 const dirToP=()=>toP.copy(P.pos).sub(core.position).setY(0).normalize();
 const dist=()=>Math.hypot(P.pos.x-core.position.x,P.pos.z-core.position.z);
 const heat=(p,v)=>{p.m.material.uniforms.heat.value=v};
 const perilAll=v=>{for(const p of petals)p.m.material.uniforms.peril.value=v;shellMat.uniforms.peril.value=v};
 function addPost(v){if(B.state==='broken'||B.state==='deathblow'||B.state==='dead'||B.state==='phase')return;B.post=Math.min(100,B.post+v);B.postT=1.6;if(B.post>=100)breakBoss()}
 function breakBoss(){B.state='broken';B.t=0;B.atk=null;B.hold=true;perilAll(0);cage.visible=false;fans.forEach(f=>f.visible=false);floor.uni.pulse.value.w=0;SFX.boom();shake(.7);hitstop(.1);call('POSTURE BROKEN','#ffb42e');
  fx.sparks(core.position,70,0xffb42e,{speed:13,size:30,life:1.1});fx.ring(core.position,0xffb42e,.5,8,.6,null,3);
  for(const p of petals){p.free=false;p.fn=null;p.k=4;const a=rand(0,TAU),r=rand(1.2,3.2);p.tp.set(core.position.x+Math.cos(a)*r,.12,core.position.z+Math.sin(a)*r);p.tq.setFromEuler(new THREE.Euler(rand(-.15,.15),rand(0,6),rand(-.1,.1)))}}
 // resolve a boss strike against the player
 function strike(kind,dmg,from,gain,post){const r=P.receive({kind,dmg,post:post||24,from});
  if(r==='deflect')addPost(gain||8);
  else if(r==='jumped'){addPost(12);call('LEAPT THE HORIZON','#bfe4ff');SFX.tick(5)}
  else if(r==='mikiri'){call('STEPPED INTO THE NEEDLE','#ffe2a0');SFX.deflect(.7);SFX.boom();hitstop(.14);shake(.6);P.chestPos(tmp);fx.sparks(tmp,50,0xffe2a0,{speed:12,size:30});shockAt(tmp);B.stun=1.1;addPost(30)}
  return r}
 // one petal flies out, hangs, glints, then stabs; deflecting it sends it spinning
 function petalStrike(seq,T,p,n,around){let ang=0,hgt=0;
  seq.at(Math.max(0,T-.62),()=>{p.free=false;p.k=11;ang=around?rand(0,TAU):pick([-1.25,1.25,-.55,.55,0])+rand(-.2,.2);hgt=around?rand(1.2,2.8):pick([1.3,2.2,3]);
   p.fn=()=>{dirToP();const bx=-toP.x,bz=-toP.z,c=Math.cos(ang),s=Math.sin(ang);P.chestPos(pc);p.tp.set(pc.x+(bx*c-bz*s)*3.1,hgt,pc.z+(bx*s+bz*c)*3.1);aim(p.tq,tmp.copy(pc).sub(p.tp).normalize())}});
  seq.at(Math.max(0,T-.3),()=>{heat(p,1);SFX.tick(n);fx.ring(p.m.position,B.phase?0xff9a6a:0xbfe4ff,.1,1.1,.28,tmp.copy(P.pos).sub(p.m.position).normalize(),2.5)});
  seq.at(T-.1,()=>{p.fn=null;P.chestPos(pc);tmp.copy(pc).sub(p.m.position).normalize();p.tp.copy(pc).addScaledVector(tmp,-.75);p.k=55;SFX.swing()});
  seq.at(T,()=>{const from=p.m.position.clone(),r=strike('n',B.phase?17:15,from);heat(p,0);
   if(r==='deflect'||r==='block'){tmp.copy(from).sub(pc).setY(rand(.4,1.4)).normalize();p.tp.copy(pc).addScaledVector(tmp,3.8);p.k=9;p.tq.setFromEuler(new THREE.Euler(rand(0,6),rand(0,6),rand(0,6)))}
   else{tmp.copy(pc).sub(from).normalize();p.tp.copy(pc).addScaledVector(tmp,2.5);p.k=20}});
  seq.at(T+.42,()=>{p.free=true;p.k=7})}
 const ATKS={
  count(n,fast,around){const s=new Seq(),rh=around?[.75,.5,.3,.3,.65,.45]:fast?[.7,.5,.3,.55,.3]:[.75,.6,.6,.85,.6];let T=0;n=n||(B.phase?5:3+(Math.random()<.5?1:0));
   for(let i=0;i<n;i++){T+=rh[i%rh.length];petalStrike(s,T,petals[(i*2+1)%9],i,around);if(around){const tt=T;s.at(tt-.6,()=>{P.chestPos(tmp);fx.ring(tmp,0xff9a6a,3.4,.4,.5,null,1.2)})}}
   return{seq:s,dur:T+.75}},
  chorus(){return ATKS.count(6,true,true)},
  // a cut made now that arrives later
  echo(){const s=new Seq(),two=B.phase>0,o=[V(),V()],d=[V(),V()];
   const cast=(i,t0)=>{s.at(t0,()=>{o[i].copy(core.position).setY(1.15);d[i].copy(dirToP());const f=fans[i];f.position.copy(o[i]);f.rotation.z=Math.atan2(-d[i].z,d[i].x)-Math.PI/2;f.visible=true;f.material.uniforms.k.value=0;f.material.uniforms.fl.value=.7;SFX.swing();SFX.tick(7);
      for(let j=0;j<3;j++){const p=petals[j*3+i];p.free=false;p.fn=null;p.k=26;const a=(j-1)*.7;tmp.set(d[i].x*Math.cos(a)-d[i].z*Math.sin(a),0,d[i].x*Math.sin(a)+d[i].z*Math.cos(a));p.tp.copy(o[i]).addScaledVector(tmp,4.2);aim(p.tq,tmp2.set(-tmp.z,0,tmp.x))}});
    s.at(t0+.3,()=>{for(let j=0;j<3;j++){petals[j*3+i].free=true;petals[j*3+i].k=7}});
    s.at(t0+.9,()=>{SFX.tick(2);fans[i].material.uniforms.k.value=2.2});
    s.at(t0+1.12,()=>{const f=fans[i];f.material.uniforms.fl.value=1.6;SFX.cut();tmp.copy(P.pos).sub(o[i]).setY(0);const r=tmp.length();tmp.normalize();
      if(r<7.3&&tmp.dot(d[i])>Math.cos(1.0)&&P.pos.y<1.9)strike('n',19,o[i],12,28);else fx.sparks(tmp2.copy(o[i]).addScaledVector(d[i],4),14,0x8fd4ff,{speed:6})});
    s.at(t0+1.5,()=>{fans[i].visible=false})};
   cast(0,.3);if(two)cast(1,.85);
   return{seq:s,dur:two?2.7:2.1,tick(t,dt){for(const f of fans){const u=f.material.uniforms;u.fl.value=Math.max(0,u.fl.value-dt*4.5);if(u.k.value<1)u.k.value=Math.min(1,u.k.value+dt*3)}}}},
  // it becomes a wheel and rolls through you, twice
  wheel(){const s=new Seq(),a=V(),b=V(),f=V();let T=[1.05,2.2],mv=-1;if(B.phase)T=[.95,1.85,2.75];
   s.at(0,()=>{B.hold=true;SFX.whoosh();for(const p of petals){p.free=false;p.k=16;p.fn=()=>{const ph=p.i/9*TAU+B.spin;tmp.copy(f).multiplyScalar(Math.cos(ph)*1.55);tmp.y=Math.sin(ph)*1.55;p.tp.copy(core.position).add(tmp);aim(p.tq,tmp.normalize())}}f.copy(dirToP())});
   T.forEach((t,i)=>{s.at(t-.32,()=>{a.copy(core.position);f.copy(dirToP());b.copy(P.pos).setY(1.45).addScaledVector(f,4.6);mv=i;SFX.whoosh();fx.ring(core.position,0xbfe4ff,1.8,.3,.3,f,2)});
    s.at(t,()=>{tmp.copy(a).lerp(b,.5);if(Math.hypot(P.pos.x-tmp.x,P.pos.z-tmp.z)<2.6||dist()<2.3)strike('n',18,a.clone().setY(1.2),10,26)})});
   return{seq:s,dur:T[T.length-1]+.75,tick(t,dt){B.spin+=dt*(9+t*5);if(mv>=0){const u=(t-(T[mv]-.32))/.6;if(u<=1)core.position.lerpVectors(a,b,smooth(u))}},end(){B.hold=false}}},
  // PERILOUS sweep: the horizon itself comes for your ankles. Jump.
  horizon(){const s=new Seq(),n=B.phase?2:1,c=V();let r=[-1,-1];
   s.at(.05,()=>{B.hold=true;perilSign();perilAll(1);for(const p of petals){p.free=false;p.k=10;p.fn=()=>{const ph=p.i/9*TAU+B.spin,rr=r[0]>0?r[0]:1.7;p.tp.set(c.x+Math.cos(ph)*rr,.28,c.z+Math.sin(ph)*rr);aim(p.tq,tmp.set(-Math.sin(ph),0,Math.cos(ph)))}}c.copy(core.position)});
   for(let i=0;i<n;i++)s.at(1.1+i*.8,()=>{r[i]=1.7;SFX.whoosh();SFX.cut()});
   return{seq:s,dur:1.1+n*.8+.9,tick(t,dt){B.spin+=dt*(4+t*9);core.position.y+=(1.05-core.position.y)*ease(5,dt);c.x=core.position.x;c.z=core.position.z;const d=Math.hypot(P.pos.x-c.x,P.pos.z-c.z);let pr=-1;
     for(let i=0;i<n;i++){if(r[i]<0)continue;const o=r[i];r[i]+=dt*15;if(o<d&&r[i]>=d)strike('sweep',24,c);if(r[i]<16)pr=r[i];
      if(r[i]<15&&Math.random()<.9){const a=rand(0,TAU);fx.p(c.x+Math.cos(a)*r[i],.1,c.z+Math.sin(a)*r[i],0,rand(1,3),0,.35,22,3.5,.3,.2,0,1)}}
     floor.uni.pulse.value.set(c.x,c.z,pr,pr>0?1:0);if(r[0]>15)for(const p of petals){p.fn=null;p.free=true}},end(){B.hold=false;perilAll(0);floor.uni.pulse.value.w=0}}},
  // PERILOUS thrust: every petal braids into one needle. Step into it.
  needle(){const s=new Seq(),a=V(),st=V();let lunge=false,T=1.3,done=false;
   s.at(.05,()=>{B.hold=true;perilSign();perilAll(1);a.copy(dirToP());for(const p of petals){p.free=false;p.k=18;p.fn=()=>{const h=p.i*2.2+G.t*9;tmp.copy(a).multiplyScalar(2.2-p.i*.48);tmp.x+=Math.cos(h)*.09*a.z;tmp.z-=Math.cos(h)*.09*a.x;tmp.y+=Math.sin(h)*.09;p.tp.copy(core.position).add(tmp);aim(p.tq,a)}}});
   s.at(T-.28,()=>{SFX.tick(9);for(const p of petals)heat(p,.8)});
   s.at(T-.08,()=>{lunge=true;st.copy(core.position);SFX.whoosh()});
   s.at(T,()=>{if(done)return;done=true;tmp.copy(P.pos).sub(st).setY(0);const u=clamp(tmp.dot(a),0,9.5);tmp2.copy(st).addScaledVector(a,u);
     if(Math.hypot(P.pos.x-tmp2.x,P.pos.z-tmp2.z)<1.5&&P.pos.y<1.5){const r=strike('thrust',27,st.clone(),16);if(r==='mikiri'||r==='deflect'){lunge=false;core.position.copy(P.pos).addScaledVector(a,-2.2).setY(1.1)}}});
   return{seq:s,dur:T+.9,tick(t,dt){if(t<T-.3){tmp.copy(dirToP());a.lerp(tmp,ease(8,dt)).normalize();core.position.addScaledVector(a,-dt*2.2)}core.position.y+=(1.25-core.position.y)*ease(6,dt);
     if(lunge){const u=(t-(T-.08))/.2;if(u<=1)core.position.copy(st).addScaledVector(a,smooth(u)*9.5).setY(1.25)}},end(){B.hold=false;perilAll(0);for(const p of petals)heat(p,0)}}},
  // PERILOUS grab: a sphere of nothing closes where you stand. Get out.
  unmaking(){const s=new Seq(),c=V();let rho=3.6,track=true,T=1.55;
   s.at(.05,()=>{B.hold=true;perilSign();perilAll(1);cage.visible=true;c.copy(P.pos);SFX.whoosh();for(const p of petals){p.free=false;p.k=14;p.fn=()=>{const y=1-(p.i+.5)/9*2,rr=Math.sqrt(1-y*y),ph=p.i*2.4+G.t*2.5;tmp.set(Math.cos(ph)*rr,y,Math.sin(ph)*rr);p.tp.copy(c).setY(1.3).addScaledVector(tmp,rho);aim(p.tq,tmp.multiplyScalar(-1))}}});
   s.at(T-.45,()=>{track=false;SFX.tick(9)});
   s.at(T,()=>{SFX.boom();shake(.5);tmp.copy(c).setY(1.2);fx.sparks(tmp,50,0xff3a20,{speed:10,size:28});fx.ring(c.clone().setY(.1),0xff3a20,3,.2,.25,null,3);
     if(Math.hypot(P.pos.x-c.x,P.pos.z-c.z)<2.2){const r=strike('grab',30,core.position);if(r==='hit')call('UNMADE','#ff5a4a')}cage.visible=false});
   return{seq:s,dur:T+.8,tick(t,dt){if(track)c.lerp(P.pos,ease(7,dt));else rho=Math.max(.5,rho-dt*7.5);cage.position.copy(c).setY(1.3);cage.scale.setScalar(rho*.96)},end(){B.hold=false;perilAll(0);cage.visible=false}}}
 };
 function startAtk(name,...args){B.atk=ATKS[name](...args);B.atk.name=name;B.state='attack';B.last=name}
 function choose(){if(B.first){B.first=false;return startAtk('count',3)}const d=dist(),w=[['count',3],['echo',2.2],['wheel',2],['horizon',1.6],['needle',d>3?1.8:.6],['unmaking',1.2]];if(B.phase)w.push(['chorus',2.6]);
  const ws=w.filter(x=>x[0]!==B.last);let t=rand(0,ws.reduce((a,x)=>a+x[1],0));for(const x of ws){t-=x[1];if(t<=0)return startAtk(x[0])}}
 function endAtk(){if(B.atk&&B.atk.end)B.atk.end();B.atk=null;B.hold=false;for(const p of petals){p.fn=null;p.free=true;p.k=7;heat(p,0)}B.state='idle';B.cool=B.phase?rand(.35,.8):rand(.7,1.25)}
 F.playerHit=()=>{if(dist()>3.3||B.state==='intro'||B.state==='dead'||B.state==='phase'||B.state==='deathblow')return;P.bladePos(tmp);tmp.lerp(core.position,.6);
  if(B.state==='idle'&&B.combo>=2&&Math.random()<.8){B.combo=0;SFX.deflect(.72);fx.sparks(tmp,22,0xff9a4a,{speed:9});shockAt(tmp);hitstop(.05);P.set('flick');P.kb(core.position,5);B.hitFlash=1;startAtk('count',2,true);return}
  B.combo++;B.comboT=1.3;B.hp=Math.max(0,B.hp-15);B.hitFlash=1;SFX.cut();fx.sparks(tmp,14,0xffe6b8,{speed:7,size:22});hitstop(.035);shake(.12);addPost(B.state==='broken'?0:3);if(B.hp<=0&&B.state!=='broken')breakBoss()};
 F.tryDeathblow=()=>{if(B.state!=='broken'||dist()>4.6)return false;B.state='deathblow';B.t=0;B.dbHit=false;P.set('deathblow');P.vel.set(0,0,0);dirToP();P.pos.set(core.position.x+toP.x*2.05,0,core.position.z+toP.z*2.05);P.face=Math.atan2(-toP.x,-toP.z);document.body.classList.add('cine');hint('');return true};
 F.fit=()=>{cam.fov=VW/VH<1?72:VW/VH<1.4?56:48;cam.updateProjectionMatrix()};
 const camPos=V(0,3,14),look=V(0,1.5,0);let introT=0;
 F.update=dt=>{B.t+=dt;const ph=B.phase;
  // ---- boss brain ----
  if(B.state==='intro'){introT+=dt;if(introT>2.8){B.state='idle';B.cool=.8}}
  else if(B.state==='idle'){B.cool-=dt;if(B.stun>0)B.stun-=dt;else if(B.cool<=0&&!P.dead)choose()}
  else if(B.state==='attack'){const a=B.atk;if(B.stun>0){B.stun-=dt;if(B.stun<=0)endAtk()}else{a.seq.run(dt);if(a.tick)a.tick(a.seq.t,dt);if(B.atk===a&&a.seq.t>=a.dur)endAtk()}}
  else if(B.state==='broken'){core.position.y+=(1.15+Math.sin(B.t*9)*.04-core.position.y)*ease(4,dt);if(Math.sin(B.t*6)>.9&&Math.random()<.2)fx.ring(core.position,0xff3020,.9,.1,.3,tmp.copy(cam.position).sub(core.position).normalize(),3);
   hint(dist()<4.6?'<b>●</b> STRIKE FOR THE DEATHBLOW':'<b>●</b> CLOSE IN');if(B.t>5){hint('');B.post=50;B.hp=Math.max(B.hp,B.max*.12);endAtk()}}
  else if(B.state==='deathblow'){G.ts=B.t<.9?.45:1;if(!B.dbHit&&B.t>.36){B.dbHit=true;B.pips--;SFX.deathblow();hitstop(.22);shake(1);grade.uniforms.flash.value=.38;shockAt(core.position);fx.sparks(core.position,140,0xff4a2a,{speed:17,size:34,life:1.4});fx.sparks(core.position,60,0xffe6b8,{speed:9,size:26,life:1.2});fx.ring(core.position,0xff4a2a,.4,12,.8,null,4);lives[B.pips].visible=false;call(B.pips?'DEATHBLOW':'WITNESS UNMADE','#ff5a4a')}
   if(B.t>2.1){document.body.classList.remove('cine');G.ts=1;P.set('idle');if(B.pips>0){B.state='phase';B.t=0;B.phase=1;SFX.roar();bigTitle('NINE BECOME EIGHTEEN','it has stopped holding back',2400)}else{B.state='dead';B.t=0;SFX.roar()}}}
  else if(B.state==='phase'){skyU.rage.value=smooth(B.t/2);grade.uniforms.tint.value.set(1+.12*skyU.rage.value,1-.04*skyU.rage.value,1-.1*skyU.rage.value);core.position.y+=(3.2-core.position.y)*ease(2,dt);B.spin+=dt*12;
   if(B.t<2&&Math.random()<.2)fx.ring(core.position,0xff7a4a,.3,rand(4,10),.5,tmp.set(rand(-1,1),rand(-1,1),rand(-1,1)).normalize(),1);shake(.15);
   if(B.t>2.4){B.hp=B.max;B.post=0;for(const g of ghosts)g.visible=true;for(const p of petals){p.m.material.uniforms.uGlow.value.set(0xffa070)}inner.material.uniforms.uGlow.value.set(0xff6a3a);halo.material.color.set(0xff8a5a).multiplyScalar(2.4);endAtk();B.cool=.5}}
  else if(B.state==='dead'){core.scale.setScalar(Math.max(.001,1-B.t/2.2));if(Math.random()<.7)fx.sparks(core.position,4,0xffe6b8,{speed:6,grav:-3,life:1.5});if(B.t>2.6&&!F.result){F.result='win';fx.sparks(core.position,150,0xffffff,{speed:20,life:2});SFX.boom();core.visible=false}}
  B.comboT-=dt;if(B.comboT<=0)B.combo=0;B.hitFlash=Math.max(0,B.hitFlash-dt*6);
  if(B.state==='idle'||B.state==='attack'){B.postT-=dt;if(B.postT<=0){const f=B.hp/B.max;B.post=Math.max(0,B.post-(f>.6?9:f>.3?4.5:1.5)*dt)}}
  // ---- body ----
  dirToP();const ty=Math.atan2(toP.x,toP.z);B.yaw+=angDiff(B.yaw,ty)*ease(6,dt);
  if(!B.hold&&(B.state==='idle'||B.state==='attack'||B.state==='intro')){const d=dist(),want=B.state==='intro'?9:4.1,sp=clamp((d-want)*1.6,-3,5.5);core.position.x+=toP.x*sp*dt;core.position.z+=toP.z*sp*dt;core.position.y+=(1.75+Math.sin(G.t*1.3)*.12-core.position.y)*ease(3,dt)}
  const cr=Math.hypot(core.position.x,core.position.z);if(cr>13){core.position.x*=13/cr;core.position.z*=13/cr}
  shell.rotation.x+=dt*.5;shell.rotation.y+=dt*.8;inner.rotation.y-=dt*1.7;inner.rotation.z+=dt;halo.lookAt(cam.position);halo.scale.setScalar(1+Math.sin(G.t*2)*.04+B.post/100*.25);
  shellMat.uniforms.heat.value=B.hitFlash*.8+B.post/100*.35;lives.forEach((l,i)=>{const a=G.t*1.6+i*Math.PI;l.position.set(Math.cos(a)*.95,Math.sin(a*1.3)*.25,Math.sin(a)*.95);l.rotation.y=a*2});
  const cy=Math.cos(B.yaw),sy=Math.sin(B.yaw),br=1+Math.sin(G.t*1.1)*.12,open=B.state==='intro'?smooth((introT-.6)/1.6):1,dead=B.state==='dead';
  for(const p of petals){const u=p.m.material.uniforms;
   if(dead){p.free=false;p.fn=null;p.tp.y+=dt*(3+p.i*.6);p.tp.x+=Math.cos(p.i*2.1)*dt*2;p.tp.z+=Math.sin(p.i*2.1)*dt*2;p.m.rotation.x+=dt*3;p.m.scale.setScalar(Math.max(.01,1-B.t/2.4))}
   else if(p.free){let a=(p.i-4)/4*1.35*open*br,lx,ly,lz;
    if(B.state==='phase'){a=p.i/9*TAU+B.spin;lx=Math.sin(a)*2.6;ly=Math.cos(a)*2.6;lz=0}else{lx=Math.sin(a)*1.75;ly=Math.cos(a)*1.45+.25;lz=-.55-Math.abs(a)*.25}
    p.tp.set(core.position.x+lx*cy+lz*sy,core.position.y+ly,core.position.z-lx*sy+lz*cy);tmp.set(Math.sin(a)*cy+(-.25)*sy,Math.cos(a)+.1,-Math.sin(a)*sy+(-.25)*cy).normalize();aim(p.tq,tmp)}
   else if(p.fn)p.fn();
   if(!dead){p.m.position.lerp(p.tp,ease(p.k,dt));p.m.quaternion.slerp(p.tq,ease(p.k*1.3,dt))}
   if(u.heat.value>0&&B.state!=='attack')u.heat.value=Math.max(0,u.heat.value-dt*3);
   const g=ghosts[p.i];if(g.visible){g.position.lerp(p.m.position,ease(9,dt));g.quaternion.slerp(p.m.quaternion,ease(9,dt));g.scale.copy(p.m.scale).multiplyScalar(1.25)}}
  for(const m of monos){m.position.y=m.userData.y+Math.sin(G.t*m.userData.s+m.userData.p)*1.2;m.rotation.y+=dt*m.userData.s*.3}
  if(Math.random()<.25){const a=rand(0,TAU),r=rand(0,16);fx.p(Math.cos(a)*r,rand(0,.3),Math.sin(a)*r,rand(-.2,.2),rand(.3,1),rand(-.2,.2),rand(2,4),14,ph?.9:.3,.5,ph?.3:.9,0,.2)}
  // ---- player, effects, camera ----
  P.update(dt);fx.update(dt);
  if(P.dead&&!F.result){P.deadT=(P.deadT||0)+dt;if(P.deadT>1.1){if(!P.risen){hint('STRIKE TO RISE AGAIN <b>·</b> ONCE');if(took('atk')){P.risen=true;P.dead=false;P.deadT=0;P.hp=50;P.post=0;P.set('idle');P.inv=G.t+1.6;hint('');SFX.heal();P.chestPos(tmp);fx.ring(tmp,0xff6a7a,.3,5,.6,null,3);fx.sparks(tmp,50,0xff8a9a,{speed:8,grav:-5,life:1.2})}
     else if(P.deadT>6){hint('');F.result='lose'}}else F.result='lose'}}
  const d=dist();if(d>2.2||B.state==='deathblow')F.camYaw+=angDiff(F.camYaw,Math.atan2(-toP.x,-toP.z))*ease(B.state==='deathblow'?2:5.5,dt);
  const fxv=Math.sin(F.camYaw),fz=Math.cos(F.camYaw),close=B.state==='deathblow'?.62:1,back=(VW/VH<1?7.2:5.8)*close;
  tmp.set(P.pos.x-fxv*back-fz*1.5*close,2.9*close+P.pos.y*.35+(B.state==='intro'?(2.8-introT)*1.2:0),P.pos.z-fz*back+fxv*1.5*close);camPos.lerp(tmp,ease(9,dt));
  P.chestPos(tmp);tmp2.copy(core.position);tmp2.y=Math.min(tmp2.y,3);tmp.lerp(tmp2,.55);look.lerp(tmp,ease(9,dt));
  cam.position.copy(camPos);if(G.shake>0){cam.position.x+=rand(-1,1)*G.shake*.22;cam.position.y+=rand(-1,1)*G.shake*.22}cam.lookAt(look);
  floor.uni.time.value=U.time.value;floor.uni.glow.value=1+ph*.4;
  if(B.state!=='broken'&&B.state!=='deathblow'&&!P.dead)hint('');
 };
 F.hud=()=>{setBar($('bhp'),'f',B.hp/B.max);setBar($('bhp'),'g',0);setBar($('bpost'),'',B.post/100);$('bpost').classList.toggle('hot',B.post>70);setBar($('php'),'f',P.hp/100);setBar($('php'),'g',0);setBar($('ppost'),'',P.post/100);
  const pp=$('pips');if(pp.childElementCount!==2)pp.innerHTML='<b></b><b></b>';pp.children[0].className=B.pips>1?'':'off';pp.children[1].className=B.pips>0?'':'off';$('heal').textContent='Gourd  '+'◆'.repeat(P.heals)+'◇'.repeat(3-P.heals)};
 F.debug={B,petals,core,start:startAtk,ATKS};
 return F}
