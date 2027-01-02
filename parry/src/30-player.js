
/* =================== the wanderer (player) =================== */
const over=(a,b)=>Object.assign({},a,b);
function mixPose(a,b,t){const o={};for(const k in a)if(!(k in b))o[k]=k==='y'?a.y*(1-t):[a[k][0]*(1-t),a[k][1]*(1-t),a[k][2]*(1-t)];
 for(const k in b){if(k==='y'){o.y=lerp(a.y||0,b.y,t);continue}const x=a[k]||[0,0,0],y=b[k];o[k]=[lerp(x[0],y[0],t),lerp(x[1],y[1],t),lerp(x[2],y[2],t)]}return o}
function samplePose(keys,t){if(t<=keys[0][0])return keys[0][1];for(let i=0;i<keys.length-1;i++){const[a,pa]=keys[i],[b,pb]=keys[i+1];if(t<=b)return mixPose(pa,pb,smooth((t-a)/(b-a)))}return keys[keys.length-1][1]}
const ST={chest:[.1,-.3,0],hips:[0,.3,0],sR:[-.6,0,.18],eR:[-.9,0,0],hR:[.55,0,0],sL:[-.72,0,-.42],eL:[-.95,0,0],tL:[-.45,0,0],kL:[.55,0,0],tR:[.3,0,0],kR:[.45,0,0],y:-.07};
const POSE={
 guard:over(ST,{chest:[.12,.1,0],sR:[-1.15,0,.5],eR:[-1.1,0,0],hR:[.25,0,1.05],sL:[-1.3,0,-.6],eL:[-.9,0,0],y:-.12}),
 flick:over(ST,{chest:[.05,.45,0],sR:[-1.55,0,.7],eR:[-.8,0,0],hR:[.1,0,1.35],sL:[-1.5,0,-.7],eL:[-.7,0,0],y:-.16}),
 dodge:{chest:[.55,0,0],neck:[-.3,0,0],sR:[.5,0,-.3],eR:[-.6,0,0],hR:[1.2,0,0],sL:[.6,0,.3],eL:[-.5,0,0],tL:[-1.0,0,0],kL:[1.3,0,0],tR:[.5,0,0],kR:[.9,0,0],y:-.3},
 jump:{chest:[.15,0,0],sR:[-.3,0,-.7],eR:[-.7,0,0],hR:[1.0,0,0],sL:[-.3,0,.7],eL:[-.6,0,0],tL:[-1.2,0,0],kL:[1.7,0,0],tR:[-.5,0,0],kR:[1.3,0,0]},
 hurt:{chest:[-.45,.3,0],neck:[-.35,0,0],sR:[-.1,0,-.7],eR:[-.4,0,0],sL:[-.2,0,.7],eL:[-.4,0,0],tL:[-.2,0,0],kL:[.5,0,0],tR:[.2,0,0],kR:[.3,0,0],y:-.12},
 charge:over(ST,{chest:[.25,-.95,0],hips:[0,.1,0],sR:[-.15,0,-.35],eR:[-1.25,0,0],hR:[1.25,0,0],sL:[-.9,0,-.9],eL:[-1.1,0,0],tL:[-.8,0,0],kL:[1.0,0,0],tR:[.5,0,0],kR:[.8,0,0],y:-.28}),
 heal:over(ST,{sL:[-1.9,0,-.55],eL:[-2.0,0,0],neck:[-.3,0,0],sR:[-.3,0,-.2],eR:[-.5,0,0]}),
 dead:{chest:[.95,0,0],neck:[.5,0,0],sR:[-.3,0,-.3],eR:[-.3,0,0],hR:[1.3,0,0],sL:[-.2,0,.3],tL:[-1.5,0,0],kL:[2.3,0,0],tR:[-.2,0,0],kR:[2.2,0,0],y:-.62}
};
const SW={wr:over(ST,{chest:[.05,-1.05,0],hips:[0,-.1,0],sR:[-1.25,0,-.55],eR:[-.55,0,0],hR:[1.15,0,0],sL:[-1.0,0,-.8],eL:[-.9,0,0],y:-.1}),
 sl:over(ST,{chest:[.18,.95,0],hips:[0,.45,0],sR:[-1.38,0,.35],eR:[-.1,0,0],hR:[1.42,0,0],sL:[-1.1,0,-.2],eL:[-.5,0,0],y:-.16}),
 wl:over(ST,{chest:[.05,.95,0],hips:[0,.5,0],sR:[-1.3,0,.75],eR:[-.55,0,0],hR:[1.15,0,0],sL:[-1.2,0,-.2],eL:[-.9,0,0],y:-.1}),
 sr:over(ST,{chest:[.18,-1.0,0],hips:[0,-.2,0],sR:[-1.38,0,-.3],eR:[-.1,0,0],hR:[1.42,0,0],sL:[-1.0,0,-.7],eL:[-.5,0,0],y:-.16}),
 wu:over(ST,{chest:[-.2,0,0],sR:[-2.85,0,.15],eR:[-.7,0,0],hR:[.3,0,0],sL:[-2.7,0,-.3],eL:[-.8,0,0],y:.02}),
 sd:over(ST,{chest:[.5,0,0],sR:[-.85,0,.15],eR:[-.08,0,0],hR:[1.35,0,0],sL:[-.9,0,-.3],eL:[-.3,0,0],tL:[-.9,0,0],kL:[.9,0,0],tR:[.45,0,0],kR:[.7,0,0],y:-.26}),
 wt:over(ST,{chest:[.1,-.6,0],sR:[-.7,0,-.1],eR:[-1.9,0,0],hR:[1.5,0,0],sL:[-1.2,0,-.5],eL:[-.6,0,0],y:-.14}),
 th:over(ST,{chest:[.35,.35,0],sR:[-1.5,0,.1],eR:[0,0,0],hR:[1.5,0,0],sL:[-.4,0,-.3],eL:[-.8,0,0],tL:[-1.0,0,0],kL:[.8,0,0],tR:[.55,0,0],kR:[.5,0,0],y:-.3})};
const ATK=[{dur:.44,hit:.15,keys:[[0,ST],[.09,SW.wr],[.2,SW.sl],[.34,SW.sl],[.44,ST]],arc:1},
 {dur:.44,hit:.15,keys:[[0,SW.sl],[.08,SW.wl],[.2,SW.sr],[.34,SW.sr],[.44,ST]],arc:-1},
 {dur:.6,hit:.22,keys:[[0,ST],[.14,SW.wu],[.25,SW.sd],[.44,SW.sd],[.6,ST]],arc:0}];
const THRUST=[[0,ST],[.22,SW.wt],[.34,SW.th],[1.1,SW.th],[1.5,ST]];

class Player{
 constructor(scene,fx,m2d,rim){this.fx=fx;this.m2d=m2d;this.root=new THREE.Group();scene.add(this.root);this.j={};this.cur={};this.dy=0;
  const cloth=iriMat({base:0x161b24,glow:new THREE.Color(rim).multiplyScalar(.17),iri:.04,spec:0}),dark=iriMat({base:0x0e1218,glow:new THREE.Color(rim).multiplyScalar(.3),iri:.03,spec:0}),straw=iriMat({base:0x6e6248,glow:new THREE.Color(rim).multiplyScalar(.25),iri:.06,spec:.2});
  const J=(n,par,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);(par?this.j[par]:this.root).add(g);this.j[n]=g;this.cur[n]=[0,0,0];return g};
  const cap=(par,r,len,mat,y=-len/2,sx=1,sz=1)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,4,10),mat);m.position.y=y;m.scale.set(sx,1,sz);this.j[par].add(m);return m};
  J('hips',null,0,.96,0);J('chest','hips',0,.16,0);J('neck','chest',0,.42,0);
  J('sR','chest',-.21,.34,0);J('eR','sR',0,-.3,0);J('hR','eR',0,-.27,0);J('sL','chest',.21,.34,0);J('eL','sL',0,-.3,0);J('hL','eL',0,-.27,0);
  J('tR','hips',-.1,-.04,0);J('kR','tR',0,-.45,0);J('tL','hips',.1,-.04,0);J('kL','tL',0,-.45,0);
  cap('chest',.155,.26,cloth,.2,1.15,.78);cap('hips',.15,.1,dark,0,1.1,.8);
  // long split coat that hides the hips and sways with the run
  const coat=new THREE.Mesh(new THREE.CylinderGeometry(.19,.36,.62,14,1,true),cloth);coat.position.y=-.3;coat.material=cloth.clone();coat.material.side=THREE.DoubleSide;this.j.hips.add(coat);this.coat=coat;
  const head=new THREE.Mesh(new THREE.SphereGeometry(.115,14,10),dark);head.position.y=.13;this.j.neck.add(head);
  const hat=new THREE.Mesh(new THREE.ConeGeometry(.4,.17,22),straw);hat.position.y=.24;this.j.neck.add(hat);
  const mask=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,.02),new THREE.MeshBasicMaterial({color:new THREE.Color(rim).multiplyScalar(2.2)}));mask.position.set(0,.14,.105);this.j.neck.add(mask);
  for(const s of['R','L']){cap('s'+s,.058,.24,cloth);cap('e'+s,.048,.22,dark);cap('t'+s,.078,.36,dark);cap('k'+s,.056,.4,dark);
   const f=new THREE.Mesh(new THREE.BoxGeometry(.09,.06,.24),dark);f.position.set(0,-.47,.06);this.j['k'+s].add(f)}
  // blade
  const bl=new THREE.Group();this.j.hR.add(bl);const hilt=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.26,8),dark);hilt.rotation.x=Math.PI/2;hilt.position.z=.02;bl.add(hilt);
  const guard=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.012,12),straw);guard.rotation.x=Math.PI/2;guard.position.z=.16;bl.add(guard);
  this.bladeMat=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.6,1.8)});const blade=new THREE.Mesh(new THREE.BoxGeometry(.012,.045,1.05),this.bladeMat);blade.position.z=.7;bl.add(blade);
  this.tip=new THREE.Object3D();this.tip.position.z=1.24;bl.add(this.tip);this.base=new THREE.Object3D();this.base.position.z=.3;bl.add(this.base);
  this.trail=new Ribbon(scene,14,rim,2.2);this.scarf=new Ribbon(scene,12,0xff5a2a,1.1);this.scarf.mat.uniforms.pow.value=1;this.sc=[];for(let i=0;i<12;i++)this.sc.push(V());
  this.pos=this.root.position;this.vel=V();this.face=0;this.reset()}
 reset(){Object.assign(this,{hp:100,recov:0,recovT:0,post:0,postT:0,qi:0,heals:3,state:'idle',st:0,inv:0,vy:0,air:false,chain:0,hitDone:false,runPh:0,charged:false,chargeT:0,counterT:-9,dashCd:0,airDash:true,dead:false,risen:false,flash:0,lock:0});this.root.visible=true}
 get busy(){return this.state!=='idle'&&this.state!=='guard'}
 set(s){this.state=s;this.st=0;this.hitDone=false}
 bladePos(out){return this.tip.getWorldPosition(out).lerp(this.base.getWorldPosition(_v2),.45)}
 chestPos(out){return out.copy(this.pos).setY(this.pos.y+1.25)}
 /* ---- being hit. h={dmg,post,kind:'n'|'sweep'|'thrust'|'grab'|'crimson',from:Vector3} ---- */
 receive(h){const F=this.F;if(this.dead||this.state==='deathblow'||G.rt<this.lock)return'miss';
  const since=G.rt-(I.gT===undefined?-9:I.gT),spam=I.gT-I.gPrev<.36;const sp=this.bladePos(_v1).clone();
  if(this.m2d){
   const counter=G.rt-this.counterT<.34;
   if(h.kind==='crimson'){if(counter){this.flash=1;this.fx.sparks(sp,60,0xffd27a,{speed:16,size:34,life:1});this.fx.ring(sp,0xffd27a,.3,7,.5,ZAX,4);SFX.counter();hitstop(.16);shake(.6);shockAt(sp);call('UNBOUNDED COUNTER','#ffd27a');this.gainQi(2);return'counter'}
    if(G.t<this.inv)return'miss';return this.hurt(h,1)}
   if(G.t<this.inv)return'miss';
   if(counter||(I.guard&&since<.16&&this.canGuard)){this.flash=1;this.fx.sparks(sp,26,0xbfffe4,{speed:11,size:26});this.fx.ring(sp,0x9fffd8,.2,2.6,.3,ZAX,3);SFX.deflect(1.12);hitstop(.055);shake(.22);shockAt(sp);this.gainQi(1);this.set('flick');return'parry'}
   if(I.guard&&this.canGuard){this.hp-=h.dmg;this.recov+=h.dmg;this.recovT=2.2;this.fx.sparks(sp,8,0x8a9aa0,{speed:5,size:18});SFX.block();shake(.15);if(this.hp<=0){this.hp=1;this.recov=Math.max(0,this.recov-1)}return'soft'}
   return this.hurt(h,1)}
  // ---- Sekiro rules ----
  if(h.kind==='sweep'){if(this.pos.y>.42)return'jumped';return this.hurt(h,1)}
  if(h.kind==='thrust'&&this.state==='dodge'&&this.st<.34&&this.dodgeFwd>.25){this.inv=G.t+.5;return'mikiri'}
  if(G.t<this.inv)return'miss';
  if(h.kind==='grab')return this.hurt(h,1.4);
  if(I.guard&&this.canGuard){const win=spam?.1:.2;
   if(since<win){this.flash=1;this.post=Math.max(0,this.post-2);this.postT=.6;this.fx.sparks(sp,30,0xffc062,{speed:12,size:28,dir:_v2.copy(sp).sub(h.from).setY(.3).normalize()});this.fx.ring(sp,0xffe2a0,.15,2.4,.28,_v2.copy(h.from).sub(sp).normalize(),3.2);SFX.deflect(rand(.94,1.08));hitstop(.06);shake(.25);shockAt(sp);this.set('flick');return'deflect'}
   if(h.kind==='n'){this.post+=h.post||22;this.postT=1.4;this.fx.sparks(sp,8,0x9a8f80,{speed:5,size:18});SFX.block();shake(.18);this.kb(h.from,3.5);
    if(this.post>=100){this.post=55;this.hp-=h.dmg*.35;this.set('hurt');this.stun=1.0;call('GUARD BROKEN','#ff7a5a');SFX.hurt()}return'block'}}
  return this.hurt(h,1)}
 kb(from,s){_v2.copy(this.pos).sub(from).setY(0);if(this.m2d)_v2.z=0;if(_v2.lengthSq()<1e-4)_v2.set(0,0,1);_v2.normalize().multiplyScalar(s);this.vel.x=_v2.x;this.vel.z=_v2.z}
 hurt(h,stun){this.hp-=h.dmg;if(this.m2d){this.recov*=.5}else{this.post=Math.min(99,this.post+(h.post||20)*.5);this.postT=1.4}this.inv=G.t+.6;this.charged=false;this.chargeT=0;
  this.set('hurt');this.stun=.38*stun;this.kb(h.from,h.kind==='grab'?9:6);if(this.m2d)this.vy=5;this.chestPos(_v1);this.fx.sparks(_v1,22,0xff4a30,{speed:8,size:24});SFX.hurt();hitstop(.07);shake(.5);grade.uniforms.flash.value=.18;
  if(this.hp<=0){this.hp=0;this.dead=true;this.set('dead');SFX.death()}return'hit'}
 gainQi(n){const q=Math.min(5,this.qi+n);if(q>this.qi)SFX.qi(q);this.qi=q}
 get canGuard(){return this.state==='idle'||this.state==='guard'||this.state==='flick'||(this.state==='atk'&&(this.m2d||this.st>ATK[this.chain].hit-.02))||this.state==='charge'||(this.state==='jump')}
 startAtk(){const F=this.F;if(F.tryDeathblow&&F.tryDeathblow())return;this.chain=(this.state==='atk'||G.t-this.lastAtk<.45)?(this.chain+1)%3:0;this.set('atk');
  if(this.m2d){const dx=F.bossPos.x-this.pos.x;if(Math.abs(dx)<7)this.dir=dx>=0?1:-1;else if(Math.abs(I.mx)>.3)this.dir=Math.sign(I.mx)}}
 update(dt){const F=this.F,m2=this.m2d,fx=this.fx;this.st+=dt;
  if(!m2){this.postT-=dt;if(this.postT<=0)this.post=Math.max(0,this.post-(I.guard?24:12)*dt)}
  else{this.recovT-=dt;if(this.recovT<=0&&this.recov>0){const r=Math.min(this.recov,16*dt);this.recov-=r;this.hp=Math.min(100,this.hp+r)}}
  this.dashCd-=dt;this.flash=Math.max(0,this.flash-dt*4);
  let wx=0,wz=0;if(m2){wx=Math.abs(I.mx)>.25?clamp(I.mx*1.3,-1,1):0}else{const s=Math.sin(F.camYaw),c=Math.cos(F.camYaw);wx=-I.mx*c-I.my*s;wz=I.mx*s-I.my*c}
  const moving=Math.hypot(wx,wz)>.15,toB=Math.atan2(F.bossPos.x-this.pos.x,F.bossPos.z-this.pos.z);
  let pose=ST,k=16,can=false,speed=0;const s=this.state;
  if(this.dead){pose=POSE.dead;k=5}
  else if(s==='deathblow'){pose=samplePose(THRUST,this.st);k=24}
  else if(s==='hurt'){pose=POSE.hurt;if(this.st>this.stun)this.set('idle')}
  else if(s==='heal'){pose=POSE.heal;speed=1.5;if(!this.hitDone&&this.st>.5){this.hitDone=true;this.hp=Math.min(100,this.hp+45);SFX.heal();this.chestPos(_v1);fx.sparks(_v1,24,0x7fffc0,{speed:3,grav:-4,size:22,life:1})}if(this.st>.8)this.set('idle')}
  else if(s==='dodge'){pose=POSE.dodge;k=26;const d=m2?.26:.3,sp=(m2?16:11.5)*(1-this.st/d*.55);this.vel.x=this.dd.x*sp;this.vel.z=this.dd.z*sp;if(m2)this.vy=0;
   if(Math.random()<.6){this.chestPos(_v1);fx.mote(_v1,this.m2d?0x7fffd0:0xffd9a0,30,.3)}if(this.st>d)this.set('idle')}
  else if(s==='atk'){const a=ATK[this.chain];pose=samplePose(a.keys,this.st);k=30;if(this.st<.16&&(!m2||!this.air)){const f=m2?this.dir*2.5:0;if(m2)this.vel.x=f;else{this.vel.x=Math.sin(this.face)*3;this.vel.z=Math.cos(this.face)*3}}
   if(!this.hitDone&&this.st>=a.hit){this.hitDone=true;SFX.swing();this.chestPos(_v1);_v1.y-=.05;_q1.setFromAxisAngle(UP,this.face);if(a.arc===0)_q1.multiply(_q2.setFromAxisAngle(ZAX,Math.PI/2));else _q1.multiply(_q2.setFromAxisAngle(ZAX,a.arc*.25));
    const A=fx.arc(_v1,_q1,2.5,m2?0xaaffdf:0xffe6b8,.2,a.arc===0?2.6:3);if(A&&a.arc<0)A.m.scale.x=-2.5;F.playerHit(this.chain)}
   if(this.st>a.hit+.16)can=true;if(this.st>=a.dur){this.lastAtk=G.t;this.set('idle')}}
  else if(s==='flick'){pose=this.st<.1?POSE.flick:POSE.guard;k=34;can=this.st>.05;if(this.st>.22)this.set('idle')}
  else can=true;
  if(can&&!this.dead){
   if(took('heal')&&this.heals>0&&this.hp<100&&!this.air){this.heals--;this.set('heal')}
   else if(took('dodge')&&this.dashCd<=0&&(!this.air||(m2&&this.airDash))){if(this.air)this.airDash=false;this.dd=V();
    if(m2){this.dd.x=Math.abs(I.mx)>.3?Math.sign(I.mx):this.dir;this.dir=this.dd.x}else if(moving)this.dd.set(wx,0,wz).normalize();else this.dd.set(-Math.sin(toB),0,-Math.cos(toB));
    this.dodgeFwd=this.dd.x*Math.sin(toB)+this.dd.z*Math.cos(toB);this.inv=Math.max(this.inv,G.t+.24);this.dashCd=.5;this.set('dodge');SFX.dash()}
   else if(took('jump')&&!this.air){this.vy=m2?14:9.6;this.air=true;SFX.jump();if(this.state!=='atk')this.set('idle')}
   else if(took('atk'))this.startAtk();
   else if(m2&&took('tal'))F.talisman();
  }
  // guard / charge
  if(this.state==='idle'&&!this.dead){
   if(I.guard){speed=m2?3.2:2.6;pose=POSE.guard;k=30;if(m2){this.chargeT+=dt;if(this.chargeT>.28)pose=POSE.charge;if(this.chargeT>.6&&!this.charged){this.charged=true;SFX.charge();this.chestPos(_v1);fx.ring(_v1,0xffd27a,2.2,.3,.3,ZAX,2)}}}
   else{speed=m2?6.8:5.4;if(this.charged){this.charged=false;this.counterT=G.rt;this.set('flick');SFX.swing()}this.chargeT=0;
    if(this.air)pose=POSE.jump;else if(moving){this.runPh+=dt*12;const sn=Math.sin(this.runPh),cs=Math.cos(this.runPh);
     pose=over(ST,{chest:[.28,-.3+sn*.12,0],tL:[sn*.85-.25,0,0],kL:[Math.max(0,-cs)*1.3+.35,0,0],tR:[-sn*.85-.25,0,0],kR:[Math.max(0,cs)*1.3+.35,0,0],y:-.1+Math.abs(cs)*.05});k=22}}
   const a=ease(this.air?6:16,dt);this.vel.x+=(wx*speed-this.vel.x)*a;if(!m2)this.vel.z+=(wz*speed-this.vel.z)*a}
  else if(s!=='dodge'){const a=ease(s==='heal'?16:7,dt);this.vel.x+=((s==='heal'?wx*speed:0)-this.vel.x)*a;this.vel.z+=((s==='heal'&&!m2?wz*speed:0)-this.vel.z)*a}
  if(this.state!=='idle'&&this.state!=='flick'){if(!I.guard){this.chargeT=0;this.charged=false}}
  if(s!=='deathblow'){this.pos.x+=this.vel.x*dt;this.pos.z+=this.vel.z*dt}
  if(this.air){this.vy-=(m2?40:27)*dt;this.pos.y+=this.vy*dt;if(this.pos.y<=0){this.pos.y=0;this.air=false;this.airDash=true;this.vy=0}}
  if(m2){this.pos.z=0;this.pos.x=clamp(this.pos.x,-11.6,11.6);if(this.state==='idle'&&!I.guard&&Math.abs(wx)>.3)this.dir=Math.sign(wx);this.face+=angDiff(this.face,this.dir>0?Math.PI/2:-Math.PI/2)*ease(22,dt)}
  else{const r=Math.hypot(this.pos.x,this.pos.z);if(r>13.3){this.pos.x*=13.3/r;this.pos.z*=13.3/r}
   if(s!=='deathblow'){const dx=this.pos.x-F.bossPos.x,dz=this.pos.z-F.bossPos.z,d=Math.hypot(dx,dz);if(d<1.5&&d>.001&&F.solid){this.pos.x=F.bossPos.x+dx/d*1.5;this.pos.z=F.bossPos.z+dz/d*1.5}}
   this.face+=angDiff(this.face,toB)*ease(14,dt)}
  this.root.rotation.y=this.face;
  // pose
  const a=ease(k,dt);for(const n in this.cur){const c=this.cur[n],t=pose[n]||Z3;c[0]+=(t[0]-c[0])*a;c[1]+=(t[1]-c[1])*a;c[2]+=(t[2]-c[2])*a;this.j[n].rotation.set(c[0],c[1],c[2])}
  this.dy+=((pose.y||0)-this.dy)*a;this.j.hips.position.y=.96+this.dy;
  this.coat.rotation.x=clamp(-Math.hypot(this.vel.x,this.vel.z)*.03,-.3,0);
  // blade glow, trail, scarf
  const ch=this.charged?1.2+Math.sin(G.t*30)*.4:this.chargeT>.28?this.chargeT:0;this.bladeMat.color.setRGB(1.5+this.flash*6+ch*4,1.6+this.flash*5+ch*2.6,1.8+this.flash*3+ch*.4);
  this.root.updateMatrixWorld(true);this.trail.push(this.base.getWorldPosition(_v1),this.tip.getWorldPosition(_v2));
  const tp=(this.state==='atk'&&this.st<.34)||this.state==='deathblow'||this.state==='flick'?1:0;this.trail.mat.uniforms.pow.value+=(tp-this.trail.mat.uniforms.pow.value)*ease(tp?40:9,dt);
  const sc=this.sc;this.j.neck.getWorldPosition(sc[0]);sc[0].y-=.02;const bx=-Math.sin(this.face),bz=-Math.cos(this.face);
  for(let i=1;i<sc.length;i++){const p=sc[i],q=sc[i-1];p.x+=(bx*.9+Math.sin(G.t*3+i)*.25)*dt;p.z+=(bz*.9+Math.cos(G.t*2.3+i)*.25)*dt;p.y-=.35*dt;_v1.copy(p).sub(q);const l=_v1.length()||1;p.copy(q).addScaledVector(_v1,.12/l)}
  const rp=this.scarf.pos;for(let i=0;i<sc.length;i++){const w=.1*(1-i/sc.length)+.015;rp[i*6]=sc[i].x;rp[i*6+1]=sc[i].y;rp[i*6+2]=sc[i].z;rp[i*6+3]=sc[i].x;rp[i*6+4]=sc[i].y+w;rp[i*6+5]=sc[i].z}this.scarf.geo.attributes.position.needsUpdate=true}
}
const Z3=[0,0,0],_q2=new THREE.Quaternion();
