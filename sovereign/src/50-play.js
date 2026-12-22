
/* =================== player =================== */
const fwd=y=>V(Math.sin(y),0,Math.cos(y));
function startAct(name){const a=PA[name];if(a.stam){if(P.st<=0)return false;P.st=Math.max(-20,P.st-a.stam);P.stDelay=.9}P.act=name;P.at=0;P.hitDone=false;P.sfxI=0;P.healed=false;
 if(name==='roll'||name==='light1'||name==='light2'||name==='light3'||name==='heavy'||name==='riposte'){const ax=moveAxis();if(ax.m>.2&&name==='roll'){P.yaw=Math.atan2(...camRel(ax))}else if(lockOn&&name!=='roll'){P.yaw=Math.atan2(B.pos.x-P.pos.x,B.pos.z-P.pos.z)}else if(ax.m>.2)P.yaw=Math.atan2(...camRel(ax))}
 return true}
function camRel(ax){const f=V(Math.sin(camYaw),0,Math.cos(camYaw)),r=V(-f.z,0,f.x);const d=f.multiplyScalar(ax.y).add(r.multiplyScalar(ax.x));return[d.x,d.z]}
function canRiposte(){if(B.state!=='stag')return false;const d=P.pos.distanceTo(B.pos);const f=fwd(B.yaw),to=P.pos.clone().sub(B.pos).normalize();return d<4.2&&f.dot(to)>.35}
function updatePlayer(dt){
 if(P.dead){P.at+=dt;P.rig.set(sample(PA.die.keys,P.at));P.rig.update(dt,10);return}
 // buffered input
 for(const a of['light','heavy','roll','parry','flask'])if(pressed[a]){P.buf=a;P.bufT=.38}
 if(pressed.lock){lockOn=!lockOn;if(lockOn&&P.pos.distanceTo(B.pos)>30)lockOn=false}
 P.bufT-=dt;if(P.bufT<=0)P.buf=null;
 const ax=moveAxis();
 const a=P.act?PA[P.act]:null;
 if(a){P.at+=dt;
  // root motion
  (a.move||[]).forEach(([t0,t1,d])=>{if(P.at>t0&&P.at-dt<t1){const k1=smooth(clamp((P.at-t0)/(t1-t0),0,1)),k0=smooth(clamp((P.at-dt-t0)/(t1-t0),0,1));P.pos.addScaledVector(fwd(P.yaw),d*(k1-k0))}});
  P.vel.multiplyScalar(Math.exp(-dt*8));P.pos.addScaledVector(P.vel,dt);
  (a.sfx||[]).forEach(([t,s],i)=>{if(P.at>=t&&P.at-dt<t)SFX[s]()});
  if(a.heal&&!P.healed&&P.at>=a.heal){P.healed=true;P.hp=Math.min(P.maxHp,P.hp+48);SFX.flask();goldBurst(P.pos.clone().setY(1.2),30,2.5)}
  if(a.hit&&!P.hitDone&&P.at>=a.hit[0]&&P.at<=a.hit[1])playerHit(a.hit[2]);
  P.inv=a.iframe&&P.at>=a.iframe[0]&&P.at<=a.iframe[1];P.parrying=a.parry&&P.at>=a.parry[0]&&P.at<=a.parry[1];
  P.rig.set(sample(a.keys,P.at));
  // chain
  if(P.buf&&P.at>=(a.cancel||a.dur)&&!['hurt','down','riposte','flask'].includes(P.act)){
   const nb=P.buf;let next=null;if(nb==='light'){next=canRiposte()?'riposte':(P.act==='light1'?'light2':P.act==='light2'?'light3':'light1')}else if(nb==='heavy')next='heavy';else if(nb==='roll')next='roll';else if(nb==='parry')next='parry';
   if(next&&startAct(next)){P.buf=null;if(next==='riposte')beginRiposte();return}}
  if(P.act==='hurt'&&P.buf==='roll'&&P.at>.28&&startAct('roll')){P.buf=null;return}
  if(P.act&&a.cancel&&!['hurt','down','riposte','flask','roll'].includes(P.act)&&ax.m>.5&&P.at>=a.cancel+.08)P.at=a.dur;
  if(P.act==='roll'&&ax.m>.5&&P.at>=.6)P.at=a.dur;
  if(P.at>=a.dur){P.act=null;P.inv=false;P.parrying=false}
  // small steering during the windup of attacks
  if(P.act&&P.at<.15&&ax.m>.2&&P.act!=='roll'&&!lockOn){const ty=Math.atan2(...camRel(ax));P.yaw+=angDiff(P.yaw,ty)*Math.min(1,dt*10)}
 } else {
  P.inv=false;P.parrying=false;
  if(P.buf){const nb=P.buf;let ok=false;
   if(nb==='light')ok=canRiposte()?(startAct('riposte')&&(beginRiposte(),true)):startAct('light1');
   else if(nb==='flask'){if(P.flasks>0){P.flasks--;ok=startAct('flask')}else ok=true}
   else ok=startAct(nb);if(ok)P.buf=null}
  if(!P.act){
   const maxS=lockOn?3.9:5.6;let want=V();
   if(ax.m>.08){const [dx,dz]=camRel(ax);want.set(dx,0,dz).normalize().multiplyScalar(maxS*ax.m)}
   const acc=want.lengthSq()>P.vel.lengthSq()?12:9;P.vel.lerp(want,1-Math.exp(-dt*acc));P.pos.addScaledVector(P.vel,dt);P.speed=P.vel.length();
   const prevYaw=P.yaw;
   if(lockOn){const ty=Math.atan2(B.pos.x-P.pos.x,B.pos.z-P.pos.z);P.yaw+=angDiff(P.yaw,ty)*Math.min(1,dt*10)}
   else if(P.speed>.3){const ty=Math.atan2(P.vel.x,P.vel.z);P.yaw+=angDiff(P.yaw,ty)*Math.min(1,dt*11)}
   P.turn=lerp(P.turn||0,clamp(angDiff(prevYaw,P.yaw)/Math.max(dt,1e-3),-4,4),Math.min(1,dt*8));
   const sk=clamp(P.speed/5.6,0,1);P.ph+=dt*(1.2+P.speed*1.75);
   if(Math.floor(P.ph/Math.PI)!==P.lastStep&&P.speed>.8){P.lastStep=Math.floor(P.ph/Math.PI);SFX.step()}
   const pose=locoPose(P.ph,sk,G.t);
   // lean into turns
   pose.chest=[pose.chest[0],pose.chest[1],(pose.chest[2]||0)-P.turn*.05*sk];pose.hips=[pose.hips[0],pose.hips[1],-P.turn*.04*sk];
   if(lockOn&&P.speed>.3){// strafe: point the legs along the movement, keep the torso on the boss
    const rel=angDiff(P.yaw,Math.atan2(P.vel.x,P.vel.z)),back=Math.abs(rel)>1.9;const legYaw=clamp(back?angDiff(Math.PI,rel):rel,-1.1,1.1);
    if(back)P.ph-=2*dt*(1.2+P.speed*1.75);
    pose.hips=[pose.hips[0],pose.hips[1]+legYaw*.7,pose.hips[2]];pose.spine=[pose.spine[0],-legYaw*.4,0];pose.chest=[pose.chest[0],pose.chest[1]-legYaw*.3,pose.chest[2]]}
   P.rig.set(pose)}
 }
 // stamina
 P.stDelay=(P.stDelay||0)-dt;if(P.stDelay<=0&&!P.act)P.st=Math.min(100,P.st+dt*48);else if(P.stDelay<=0)P.st=Math.min(100,P.st+dt*20);
 collide(P.pos,.45);P.rig.update(dt,P.act==='roll'?24:18);
 // roll somersault on the hips (applied after smoothing)
 if(P.act==='roll'){const k=clamp((P.at-.06)/.44,0,1);P.rig.j.hips.rotation.x+=smooth(k)*TAU}
 P.vy=P.vy===undefined?P.yaw:P.vy+angDiff(P.vy,P.yaw)*Math.min(1,dt*(P.act?26:16));P.o.position.copy(P.pos);P.o.rotation.y=P.vy;
 capeUpdate(P.cape,G.t,clamp(P.speed/5.4,0,1)+(P.act==='roll'?.8:0),0);
 const A=P.bladeA.getWorldPosition(V()),Bp=P.bladeB.getWorldPosition(V());P.trail.push(A,Bp,!!(P.act&&PA[P.act].hit&&P.at>PA[P.act].hit[0]-.08&&P.at<PA[P.act].hit[1]+.04));
}
function collide(p,r){// arena bounds + columns + boss body
 const d=Math.hypot(p.x,p.z);if(d>23.6){p.x*=23.6/d;p.z*=23.6/d}
 for(const[cx,cz]of COLS){const dx=p.x-cx,dz=p.z-cz,m=Math.hypot(dx,dz);if(m<1.25+r){p.x=cx+dx/m*(1.25+r);p.z=cz+dz/m*(1.25+r)}}
 if(B&&p===P.pos&&B.state!=='air'){const dx=p.x-B.pos.x,dz=p.z-B.pos.z,m=Math.hypot(dx,dz)||1,R=1.5+r;if(m<R){p.x=B.pos.x+dx/m*R;p.z=B.pos.z+dz/m*R}}}
function playerHit(h){// light / heavy contact check against the boss body
 const to=B.pos.clone().sub(P.pos);to.y=0;const d=to.length();const ang=Math.abs(angDiff(P.yaw,Math.atan2(to.x,to.z)));
 if(B.state==='air'||G.cine)return;
 if(d<h.range+1.3&&(ang<h.arc||d<1.9)){P.hitDone=true;let dmg=h.dmg*(B.state==='stag'?1.25:1);damageBoss(dmg,P.bladeB.getWorldPosition(V()).lerp(B.pos.clone().setY(2.8),.5));G.hitstop=P.act==='heavy'?.11:.06;G.shake=Math.max(G.shake,P.act==='heavy'?.35:.18)}}
function damageBoss(dmg,at){B.hp=Math.max(0,B.hp-dmg);showDmg(dmg);SFX.hit();sparks(at,18,null,1,7,[2.8,1.2,.5]);flashLight(at,0xff9040,6,.15);
 if(B.hp<=0){bossDeath();return}
 if(G.phase===1&&B.hp<=B.maxHp*.5)G.phaseQueued=true}
function hurtPlayer(h,src){if(P.inv||P.dead||G.over)return false;
 // parry
 if(P.parrying&&h.parryable){parrySuccess();return'parry'}
 P.hp=Math.max(0,P.hp-h.dmg);SFX.hurt();hurtFlash();G.shake=Math.max(G.shake,.5);G.hitstop=.08;sparks(P.pos.clone().setY(1.3),14,null,1,6,[2.4,.4,.2]);
 if(P.hp<=0){playerDeath();return true}
 P.act=h.kd?'down':'hurt';P.at=0;P.hitDone=true;P.buf=null;const push=P.pos.clone().sub(src).setY(0).normalize();P.pos.addScaledVector(push,h.kd?1.8:.7);if(h.kd)P.yaw=Math.atan2(-push.x,-push.z);return true}
function hurtFlash(){const f=$('flash');f.style.transition='none';f.style.opacity=.55;requestAnimationFrame(()=>{f.style.transition='opacity .7s';f.style.opacity=0})}
function parrySuccess(){
 const at=P.shield.getWorldPosition(V());SFX.parry();sparks(at,70,fwd(P.yaw),1.1,11,[3.4,2.6,1.4]);goldBurst(at,24,5);flashLight(at,0xffe0a0,16,.35);
 const pf=$('pflash');pf.style.transition='none';pf.style.opacity=.75;requestAnimationFrame(()=>{pf.style.transition='opacity .45s';pf.style.opacity=0});
 G.hitstop=.14;G.slow=.25;G.slowT=.45;G.shake=.45;grade.uniforms.flash.value=.25;
 decal('ring',at.clone(),3.2,.35,[3,2.4,1.4]);
 // boss staggers
 B.act=null;B.mv=null;B.state='stag';B.stagT=G.phase===2?2.4:2.8;B.hitDone={};P.parryCount=(P.parryCount||0)+1;
 if(P.parryCount===1)setTimeout(()=>{if(B.state==='stag')flashPrompt()},350)}
function flashPrompt(){const p=$('prompt');p.textContent=isTouch?'Strike to riposte':'Strike to riposte';p.style.opacity=1;setTimeout(()=>p.style.opacity=0,1600)}
function beginRiposte(){// lock both into a cinematic critical
 lockOn=true;const to=B.pos.clone().sub(P.pos).setY(0).normalize();P.yaw=Math.atan2(to.x,to.z);B.state='ripo';B.stagT=0;B.ripoT=0;
 G.cine={kind:'ripo',t:0,dur:1.7};document.body.classList.add('cine');setTimeout(()=>{SFX.crit();G.hitstop=.18;G.shake=.8;const at=B.pos.clone().setY(2.6).addScaledVector(to,-1.0);
  sparks(at,60,to.clone().negate(),1,10,[3,1.2,.4]);flashLight(at,0xff8040,14,.4);const dmg=G.phase===2?380:420;B.hp=Math.max(0,B.hp-dmg);showDmg(dmg);if(B.hp<=0)setTimeout(bossDeath,500);else if(G.phase===1&&B.hp<=B.maxHp*.5)G.phaseQueued=true},500)}
function playerDeath(){P.dead=true;P.at=0;G.over=true;lockOn=false;SFX.death();musicStop();setTimeout(()=>bigText('THE CROWN ENDURES','death','',0),1400);setTimeout(()=>endMenu(false),3600)}

/* =================== boss =================== */
function bossFace(dt,rate){const ty=Math.atan2(P.pos.x-B.pos.x,P.pos.z-B.pos.z);B.yaw+=clamp(angDiff(B.yaw,ty),-rate*dt,rate*dt)}
function chooseMove(){const d=P.pos.distanceTo(B.pos),behind=Math.abs(angDiff(B.yaw,Math.atan2(P.pos.x-B.pos.x,P.pos.z-B.pos.z)))>1.5;
 if(d<4.2&&behind&&Math.random()<.7)return'stomp';
 const pool=[];for(const k in BMOVES){const m=BMOVES[k];if(m.p2&&G.phase<2)continue;if(d<m.range[0]||d>m.range[1])continue;let w=1;
  if(B.hist.includes(k))w*=.25;if(k==='stomp')w*=behind?2:.3;if(G.phase===2&&m.p2)w*=1.5;if(k==='leap'&&d>12)w*=2;pool.push([k,w])}
 if(!pool.length)return null;let s=pool.reduce((a,b)=>a+b[1],0)*Math.random();for(const[k,w]of pool){s-=w;if(s<=0)return k}return pool[0][0]}
function updateBoss(dt){
 const sp=G.phase===2?1.15:1;B.t=(B.t||0)+dt;
 if(B.state==='dead'){B.at+=dt;B.rig.set(B.at<1.2?BSTAG:BKNEEL);B.rig.update(dt,4);B.o.position.copy(B.pos);B.halo.scale.setScalar(Math.max(.01,1-B.at*.25));return}
 if(G.cine&&G.cine.kind==='phase'){B.rig.update(dt,6);B.o.position.copy(B.pos);B.o.rotation.y=B.yaw;capeUpdate(B.cape,G.t,.1,0);return}
 if(B.state==='ripo'){B.ripoT+=dt;B.rig.set(B.ripoT<.5?BSTAG:B.ripoT<1.3?over(BSTAG,{chest:[.95,.3,0],head:[.6,0,0],y:-1.35}):BKNEEL);B.rig.update(dt,10);
  if(B.ripoT>2.2&&B.hp>0){B.state='wait';B.idle=.6}B.o.position.copy(B.pos);B.o.rotation.y=B.yaw;capeUpdate(B.cape,G.t,.1,0);return}
 if(B.state==='stag'){B.stagT-=dt;B.rig.set(BSTAG);B.rig.update(dt,9);if(B.stagT<=0){B.state='wait';B.idle=.4}}
 else if(B.state==='wait'||B.state==='walk'){
  if(G.phaseQueued&&!G.cine){startPhase2();return}
  const d=P.pos.distanceTo(B.pos);bossFace(dt,2.2*sp);B.idle-=dt;
  let spd=0;
  if(B.idle<=0&&!P.dead){const k=chooseMove();if(k){B.state='act';B.mv=BMOVES[k];B.act=k;B.at=0;B.hitDone={};B.sfxI=0;B.hist.unshift(k);B.hist.length=Math.min(B.hist.length,2);
    if(B.mv.glint){const g=B.bladeB.getWorldPosition(V());glint(g,[3.2,.6,.25])}if(B.mv.parry&&Math.random()<.0)glint(B.bladeB.getWorldPosition(V()),[3,2.4,1.6])}}
  if(B.state!=='act'){if(d>6.5){spd=(d>14?3.4:2.3)*sp;B.pos.addScaledVector(fwd(B.yaw),spd*dt)}else{B.pos.addScaledVector(V(Math.cos(B.yaw),0,-Math.sin(B.yaw)),B.strafe*.9*dt);spd=.5;if(Math.random()<dt*.3)B.strafe*=-1}
   B.ph+=dt*(spd>1?spd*1.15:1.6);if(Math.floor(B.ph/Math.PI)!==B.lastStep&&spd>.3){B.lastStep=Math.floor(B.ph/Math.PI);SFX.bstep();G.shake=Math.max(G.shake,.06);smoke(B.pos.clone().addScaledVector(fwd(B.yaw),.5),2,.6,[.5,.42,.32],1.2,.4)}
   B.rig.set(bossLoco(B.ph,clamp(spd/3,0,1),G.t))}
  B.rig.update(dt,8)}
 if(B.state==='act'||B.state==='air'){const m=B.mv;B.at+=dt*sp;const t=B.at;
  if(t<m.track||(m.track2&&m.track2.some(([a,b])=>t>a&&t<b)))bossFace(dt,(m.track<1.5?2.6:1.6)*sp);
  (m.move||[]).forEach(([t0,t1,dd])=>{if(t>t0&&t-dt*sp<t1){const k=(Math.min(t,t1)-Math.max(t-dt*sp,t0))/(t1-t0);const dist=P.pos.distanceTo(B.pos);B.pos.addScaledVector(fwd(B.yaw),Math.min(dd*k,Math.max(0,dist-2.6)*k*2))}});
  (m.sfx||[]).forEach(([st,s])=>{if(t>=st&&t-dt*sp<st)SFX[s]()});
  if(m.leap){const[t0,t1,]=m.leap;if(t>=t0&&!B.leapFrom){B.leapFrom=B.pos.clone();const to=P.pos.clone().sub(B.pos);const dl=to.length();B.leapTo=B.pos.clone().addScaledVector(to.normalize(),Math.max(0,dl-2.4));B.state='air'}
   if(B.leapFrom&&t<=t1){const k=clamp((t-t0)/(t1-t0),0,1);B.pos.lerpVectors(B.leapFrom,B.leapTo,smooth(k));B.pos.y=Math.sin(k*Math.PI)*6.5}
   if(t>t1&&B.state==='air'){B.state='act';B.pos.y=0}}
  if(m.spin){const[t0,t1,n]=m.spin;if(t>t0&&t<t1){B.spinBase=B.spinBase??B.yaw;B.yaw=B.spinBase+((t-t0)/(t1-t0))*n*TAU}}
  if(m.nova&&t>=m.nova&&!B.hitDone.nova){B.hitDone.nova=1;spawnNova()}
  if(m.spears&&t>=m.spears&&!B.hitDone.sp){B.hitDone.sp=1;spawnSpears()}
  if(m.wave&&t>=m.wave&&!B.hitDone.wave){B.hitDone.wave=1;spawnWave()}
  (m.hits||[]).forEach(([t0,t1,h],i)=>{
   if(h.impact!==undefined&&t>=t0+.02&&!B.hitDone['im'+i]){B.hitDone['im'+i]=1;const ip=B.pos.clone().addScaledVector(fwd(B.yaw),h.impact);ip.y=0;impactFX(ip,h.kd?1.4:1)}
   if(t>=t0&&t<=t1&&!B.hitDone[i]){if(bossHitTest(h)){const r=hurtPlayer({dmg:h.dmg*(G.phase===2?1.1:1),parryable:!!m.parry,kd:h.kd},B.pos);if(r)B.hitDone[i]=1;if(r==='parry')return}}});
  B.rig.set(sample(m.keys,t));B.rig.update(dt,m===BMOVES.spin?14:11);
  if(t>=m.dur){B.state='wait';B.mv=null;B.act=null;B.leapFrom=null;B.spinBase=null;B.idle=rand(.35,1.1)/(G.phase===2?1.5:1);B.pos.y=0}}
 collide(B.pos,1.4);B.o.position.copy(B.pos);B.o.rotation.y=B.yaw;
 const A=B.bladeA.getWorldPosition(V()),Bp=B.bladeB.getWorldPosition(V());
 const swinging=B.mv&&(B.mv.hits||[]).some(([t0,t1])=>B.at>t0-.12&&B.at<t1+.05);B.trail.push(A,Bp,!!swinging);
 if(G.phase===2&&Math.random()<dt*30)AMB.emit(A.clone().lerp(Bp,Math.random()),V(rand(-.3,.3),rand(.5,1.5),rand(-.3,.3)),rand(.4,1),[2.8,1.6,.5],rand(.06,.14),-.6,1);
 capeUpdate(B.cape,G.t,B.state==='walk'?.4:.15,0);
 B.halo.rotation.z+=dt*(G.phase===2?.6:.15);
 const hl=G.phase===2?1.25+.08*Math.sin(G.t*5):1;B.halo.scale.setScalar(hl);B.haloGlow.material.opacity=G.phase===2?.85:.5;B.light.intensity=G.phase===2?6:3}
function bossHitTest(h){const to=P.pos.clone().sub(B.pos);to.y=0;const d=to.length(),f=fwd(B.yaw);
 if(h.sh==='arc')return d<h.r&&Math.abs(angDiff(B.yaw,Math.atan2(to.x,to.z)))<h.a;
 if(h.sh==='line'){const along=to.dot(f),side=Math.abs(to.x*f.z-to.z*f.x);return along>-.5&&along<h.len&&side<h.w}
 if(h.sh==='circle'){const c=B.pos.clone().addScaledVector(f,h.off);return Math.hypot(P.pos.x-c.x,P.pos.z-c.z)<h.r}return false}
function glint(p,col){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(...col),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.copy(p);s.scale.setScalar(.1);scene.add(s);
 let t=0;const f=()=>{t+=.016;s.scale.setScalar(Math.sin(Math.min(1,t/.45)*Math.PI)*3.2+.01);s.material.rotation+=.05;if(t<.45)requestAnimationFrame(f);else scene.remove(s)};f();
 if(AC){const t0=AC.currentTime;osc(t0,.5,'sine',2400,2600,.05,.6)}}
function impactFX(p,s=1){SFX.boom();G.shake=Math.max(G.shake,.9*s);smoke(p,22*s,1.4*s,[.52,.44,.34],2.6*s,1.6);sparks(p.clone().setY(.2),26,V(0,1,0),1.5,9,[2.6,1.6,.7]);decal('ring',p,5*s,.5,[2,1.3,.6]);flashLight(p.clone().setY(1),0xffa050,10,.3);
 if(G.phase===2)goldBurst(p,30,7)}
const HAZ=[];
function spawnNova(){SFX.nova();HAZ.push({k:'nova',p:B.pos.clone(),r:1,t:0,hit:false});novaMesh.visible=true;flashLight(B.pos.clone().setY(3),0xffd080,20,.6);G.shake=.9;goldBurst(B.pos.clone().setY(1),80,12);grade.uniforms.flash.value=.3}
function spawnSpears(){const n=7;for(let i=0;i<n;i++){const p=i===0?P.pos.clone():P.pos.clone().add(V(rand(-5,5),0,rand(-5,5)));p.y=0;const lead=i===0?P.speed*.0:0;decal('sigil',p,1.4,1.1);HAZ.push({k:'spear',p,t:-(i*.07),fire:1.0,hit:false})}}
function spawnWave(){const f=fwd(B.yaw);HAZ.push({k:'wave',p:B.pos.clone().addScaledVector(f,5),d:f,t:0,hit:false});waveMesh.visible=true;waveMesh.rotation.y=B.yaw}
function updateHaz(dt){for(let i=HAZ.length-1;i>=0;i--){const h=HAZ[i];h.t+=dt;
  if(h.k==='nova'){h.r+=dt*13;novaMesh.position.copy(h.p).setY(1.6);novaMesh.scale.set(h.r,1,h.r);novaMesh.material.opacity=clamp(1.3-h.r/18,0,1);
   const d=Math.hypot(P.pos.x-h.p.x,P.pos.z-h.p.z);if(!h.hit&&Math.abs(d-h.r)<.9){if(hurtPlayer({dmg:40,parryable:false,kd:1},h.p))h.hit=true}
   if(h.r>20){novaMesh.visible=false;HAZ.splice(i,1)}}
  else if(h.k==='spear'){if(h.t>=h.fire&&!h.done){h.done=1;beam(h.p);SFX.spear();sparks(h.p.clone().setY(.2),14,V(0,1,0),1,7,[3,2.2,1]);flashLight(h.p.clone().setY(1.5),0xffe0a0,6,.3);
    if(Math.hypot(P.pos.x-h.p.x,P.pos.z-h.p.z)<1.45&&!HAZ.some(o=>o.k==='spear'&&o.hit))h.hit=hurtPlayer({dmg:28,parryable:false},h.p)}if(h.t>h.fire+.6)HAZ.splice(i,1)}
  else if(h.k==='wave'){h.p.addScaledVector(h.d,dt*17);waveMesh.position.copy(h.p).setY(.8);if(Math.random()<.8)sparks(h.p.clone().setY(.1),3,V(0,1,0),1.4,5,[3,2,.8]);
   const to=P.pos.clone().sub(h.p);const along=to.dot(h.d),side=Math.abs(to.x*h.d.z-to.z*h.d.x);if(!h.hit&&Math.abs(along)<.8&&side<1.3){if(hurtPlayer({dmg:30,parryable:false},h.p))h.hit=true}
   if(h.t>1.6||Math.hypot(h.p.x,h.p.z)>25){waveMesh.visible=false;HAZ.splice(i,1)}}}}

/* =================== phase two + endings =================== */
function startPhase2(){G.phaseQueued=false;G.phase=2;B.state='wait';B.mv=null;B.act=null;lockOn=false;P.act=null;
 G.cine={kind:'phase',t:0,dur:5.2};document.body.classList.add('cine');B.rig.set(BKNEEL);SFX.boom();
 // push the player back a little so the camera has room
 const away=P.pos.clone().sub(B.pos).setY(0);if(away.length()<9)P.pos.copy(B.pos).addScaledVector(away.normalize(),9);
 bigText('','',' ',0)}
function phaseCineUpdate(dt){const c=G.cine;c.t+=dt;const t=c.t;
 if(t<1.4)B.rig.set(BKNEEL);else if(t<3.0){B.rig.set(BSKY);if(!c.roar){c.roar=1;SFX.roar();setTimeout(()=>{SFX.nova();goldBurst(B.pos.clone().setY(4),160,14);flashLight(B.pos.clone().setY(5),0xffd27a,30,1);G.shake=1.2;grade.uniforms.flash.value=.5;phase2Music=true;
   B.haloGlow.scale.setScalar(9);for(let i=0;i<5;i++)setTimeout(()=>decal('ring',B.pos.clone(),8+i*3,.9,[3,2,.8]),i*120)},700)}}
 else B.rig.set(BG);
 if(t>1.5&&t<4)for(let i=0;i<3;i++)AMB.emit(B.pos.clone().add(V(rand(-2,2),rand(0,5),rand(-2,2))),V(rand(-1,1),rand(1,3),rand(-1,1)),rand(.6,1.4),[3,1.8,.6],rand(.08,.18),-.5,1);
 if(t>2.2&&!c.txt){c.txt=1;bigText('','','The crown of thorns ignites',2.4)}
 if(t>=c.dur){G.cine=null;document.body.classList.remove('cine');B.idle=.3;lockOn=true}}
function bossDeath(){if(B.state==='dead')return;B.state='dead';B.at=0;G.over=true;lockOn=false;musicStop();G.slow=.3;G.slowT=1.4;SFX.roar();
 setTimeout(()=>{goldBurst(B.pos.clone().setY(3),220,10);SFX.victory();},1200);
 let n=0;const iv=setInterval(()=>{goldBurst(B.pos.clone().add(V(rand(-1.5,1.5),rand(.5,5),rand(-1.5,1.5))),12,3);if(++n>60)clearInterval(iv)},80);
 setTimeout(()=>{bigText('REGENT VANQUISHED','win','The thorned crown falls silent',0)},2200);setTimeout(()=>{$('boss').classList.remove('on');endMenu(true)},5200);
 try{const s=JSON.parse(localStorage.getItem('lairforge-proto')||'{}');s.cleared=s.cleared||{};s.cleared.regent=true;s.embers=(s.embers||0)+800;localStorage.setItem('lairforge-proto',JSON.stringify(s))}catch(e){}}
function endMenu(win){const e=$('end');e.innerHTML='';e.style.display='flex';const b=(t,f)=>{const x=document.createElement('button');x.className='btn';x.textContent=t;x.onclick=f;e.appendChild(x)};
 b(win?'Fight again':'Try again',()=>location.reload());b('Return to Lairforge',()=>location.href='../');}

/* =================== camera =================== */
const camPos=V(0,4,20),camLook=V();
function updateCamera(dt){if(!P)return;if(G.camOv){cam.position.copy(G.camOv[0]);cam.lookAt(G.camOv[1]);return}
 if(G.cine&&G.cine.kind==='phase'){const t=G.cine.t,a=B.yaw+.6+t*.22,r=11-t*.6;const tgt=B.pos.clone().add(V(Math.sin(a)*r,2.2+t*.35,Math.cos(a)*r));camPos.lerp(tgt,1-Math.exp(-dt*3));camLook.lerp(B.pos.clone().setY(4.2),1-Math.exp(-dt*5));cam.position.copy(camPos);cam.lookAt(camLook);return}
 if(G.cine&&G.cine.kind==='ripo'){const side=fwd(P.yaw+1.25);const tgt=P.pos.clone().addScaledVector(side,3.6).addScaledVector(fwd(P.yaw),-1.6).setY(2.0);camPos.lerp(tgt,1-Math.exp(-dt*6));camLook.lerp(P.pos.clone().lerp(B.pos,.55).setY(2.2),1-Math.exp(-dt*8));cam.position.copy(camPos);cam.lookAt(camLook);return}
 if(G.state==='intro'){const t=G.t;const a=Math.PI+.9-t*.12,r=26-t*.9;camPos.set(Math.sin(a)*r,4+t*.25,Math.cos(a)*r-2);camLook.lerp(B.pos.clone().setY(3.5),1-Math.exp(-dt*2));cam.position.copy(camPos);cam.lookAt(camLook);return}
 if(look.x||look.y)G.lookT=1.2;else G.lookT=Math.max(0,(G.lookT||0)-dt);
 if(!lockOn&&!G.lookT&&P.speed>2.5&&!P.act){const d=angDiff(camYaw,P.yaw);if(Math.abs(d)<2.4)camYaw+=d*Math.min(1,dt*.9)}
 camYaw-=look.x*.0032;camPitch=clamp(camPitch+look.y*.0024,-.25,.95);look.x=look.y=0;
 if(lockOn&&!B.dead){const to=B.pos.clone().sub(P.pos);const ty=Math.atan2(to.x,to.z);camYaw+=angDiff(camYaw,ty)*Math.min(1,dt*6);const dd=to.length();camPitch+=((dd<6?.42:.22)-camPitch)*Math.min(1,dt*3)}
 const dist=lockOn?6.6:5.6,head=P.pos.clone().setY(1.55);
 const tgt=head.clone().addScaledVector(V(Math.sin(camYaw)*Math.cos(camPitch),0,Math.cos(camYaw)*Math.cos(camPitch)),-dist).add(V(0,Math.sin(camPitch)*dist+.4,0));
 const rr=Math.hypot(tgt.x,tgt.z);if(rr>26){tgt.x*=26/rr;tgt.z*=26/rr}tgt.y=Math.max(.6,tgt.y);
 camPos.lerp(tgt,1-Math.exp(-dt*12));
 const lk=lockOn?head.clone().lerp(B.pos.clone().setY(3.2),.42):head.clone().add(V(0,.25,0));camLook.lerp(lk,1-Math.exp(-dt*14));
 cam.position.copy(camPos);
 if(G.shake>0){cam.position.add(V(rand(-1,1),rand(-1,1),rand(-1,1)).multiplyScalar(G.shake*.16))}
 cam.lookAt(camLook);
 // lock-on reticle
 const lk2=$('lock');if(lockOn&&B.state!=='dead'){const p=B.o.getObjectByName('B_chest').getWorldPosition(V()).project(cam);lk2.style.display=p.z<1?'block':'none';lk2.style.left=((p.x*.5+.5)*innerWidth)+'px';lk2.style.top=((-p.y*.5+.5)*innerHeight)+'px'}else lk2.style.display='none'}

/* =================== loop =================== */
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);composer.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?68:50;cam.updateProjectionMatrix();grade.uniforms.res.value.set(w,h);bloom.resolution.set(w/2,h/2)}
addEventListener('resize',resize);
let last=performance.now(),fpsA=60;
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.05,(now-last)/1000);last=now;fpsA=fpsA*.95+(1/Math.max(dt,.001))*.05;padFrame(now);
 if(G.paused){composer.render();return}
 if(G.hitstop>0){G.hitstop-=dt;dt*=.05}
 if(G.slowT>0){G.slowT-=dt;dt*=G.slow;if(G.slowT<=0)G.slow=1}
 if(G.cine&&G.cine.kind==='ripo'){G.cine.t+=dt;if(G.cine.t>.35&&G.cine.t<.7)dt*=.35;if(G.cine.t>=G.cine.dur){G.cine=null;document.body.classList.remove('cine')}}
 G.t+=dt;
 if(pressed.pause&&G.state==='fight'&&!G.over)togglePause();
 if(G.state==='fight'||G.state==='intro'){
  if(G.state==='fight'&&!(G.cine&&G.cine.kind==='phase'))updatePlayer(dt);
  else{P.rig.set(locoPose(0,0,G.t));P.rig.update(dt);P.o.position.copy(P.pos);P.o.rotation.y=P.yaw;capeUpdate(P.cape,G.t,0,0)}
  if(G.cine&&G.cine.kind==='phase')phaseCineUpdate(dt);
  if(G.state==='fight')updateBoss(dt);else{B.rig.set(bossLoco(0,0,G.t));B.rig.update(dt);capeUpdate(B.cape,G.t,.1,0)}
  updateHaz(dt);hud();
  if(G.dmgT>0){G.dmgT-=dt;if(G.dmgT<=0){G.dmgAcc=0;$('dmg').style.opacity=0}}}
 for(const k in pressed)pressed[k]=false;
 G.shake=Math.max(0,G.shake-dt*2.2);grade.uniforms.flash.value*=Math.exp(-dt*5);
 updateCamera(dt);SPK.update(dt);SMK.update(dt);AMB.update(dt);updateDecals(dt);updateFlash(dt);updateLeaves(dt,G.t);
 if(grassMat&&grassMat.userData.s)grassMat.userData.s.uniforms.time.value=G.t;
 // ambient embers / dust in the light
 if(P&&Math.random()<dt*(LOW?14:26)){const p=P.pos.clone().add(V(rand(-14,14),rand(.2,6),rand(-14,14)));AMB.emit(p,V(rand(.1,.5),rand(.05,.3),rand(-.2,.2)),rand(3,6),[1.4,1.0,.6],rand(.03,.07),-.02,.2)}
 grade.uniforms.time.value=G.t;musicTick(dt);
 composer.render()}
function togglePause(){G.paused=!G.paused;const e=$('end');if(G.paused){if(document.exitPointerLock)document.exitPointerLock();e.innerHTML='';e.style.display='flex';const b=(t,f)=>{const x=document.createElement('button');x.className='btn';x.textContent=t;x.onclick=f;e.appendChild(x)};
  b('Resume',()=>{togglePause()});b('Restart',()=>location.reload());b('Return to Lairforge',()=>location.href='../')}else{e.style.display='none';last=performance.now()}}

/* =================== boot =================== */
function showHelp(){$('help').innerHTML=usingPad?'Left stick move · right stick look · <b>R1</b> strike · <b>R2</b> heavy · <b>○</b> roll · <b>L1</b> parry · <b>R3</b> lock-on · <b>□</b> flask · <b>OPTIONS</b> pause<br>Parry a golden blade with your shield, then strike for a riposte':isTouch?'Left thumb moves · drag right side to look · Strike, Heavy, Roll, <b>Parry</b> with the shield, Lock, Flask':'WASD move · mouse look · <b>LMB</b> strike · <b>RMB</b> heavy · <b>Space</b> roll · <b>Q</b> parry · <b>Tab</b> or <b>MMB</b> lock-on · <b>R</b> flask · gamepad supported<br>Parry a golden blade with your shield, then strike for a riposte';}
showHelp();addEventListener('keydown',()=>usePad(false));addEventListener('touchstart',()=>usePad(false),{passive:true});addEventListener('mousemove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>4)usePad(false)});
if(isTouch)document.body.classList.add('touch');
buildTextures();
SPK=new Particles(900,TX.dot,THREE.AdditiveBlending);SMK=new Particles(500,TX.dot,THREE.NormalBlending);AMB=new Particles(900,TX.dot,THREE.AdditiveBlending);
SMK.mat.uniforms.map.value=TX.glow;
resize();
const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
const onGltf=gltf=>{setupWorld(gltf);G.state='intro';G.t=0;$('load').style.display='none';$('startBtn').style.display='inline-block';
 // pre-compile shaders to avoid hitches
 R.compile(scene,cam);window.__ready=true};
const prog=e=>{if(e.total)$('load').textContent='Forging the arena… '+Math.round(e.loaded/e.total*100)+'%'};
const fail=err=>{$('load').textContent='Could not load the arena. Check your connection and reload. ('+((err&&err.message)||err)+')';console.error(err)};
// the .glb is canonical; a .json copy (same glTF, embedded buffer) is used where .glb can't be served
// rebuild a GLB in memory from the .json copy (avoids data: URI fetches that sandboxed pages block)
function loadJsonCopy(){fetch('assets/sovereign.json').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(j=>{
  const uri=j.buffers[0].uri,b64=uri.slice(uri.indexOf(',')+1),bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));delete j.buffers[0].uri;
  const js=new TextEncoder().encode(JSON.stringify(j)),jl=(js.length+3)&~3,bl=(bin.length+3)&~3,buf=new ArrayBuffer(12+8+jl+8+bl),dv=new DataView(buf),u8=new Uint8Array(buf);
  dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,buf.byteLength,true);dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);u8.fill(32,20,20+jl);u8.set(js,20);
  dv.setUint32(20+jl,bl,true);dv.setUint32(24+jl,0x004E4942,true);u8.set(bin,28+jl);loader.parse(buf,'',onGltf,fail)}).catch(fail)}
fetch('assets/sovereign.glb',{method:'HEAD'}).then(r=>{if(r.ok)loader.load('assets/sovereign.glb',onGltf,prog,loadJsonCopy);else loadJsonCopy()}).catch(loadJsonCopy);
$('startBtn').onclick=()=>{audioInit();$('title').style.opacity=0;setTimeout(()=>$('title').style.display='none',1200);G.state='fight';G.t=0;camYaw=Math.PI;camPos.set(0,3.4,19);
 $('hud').classList.add('on');setTimeout(()=>{$('boss').classList.add('on')},1400);musicStart();setTimeout(()=>SFX.roar(),900);B.idle=2.5;
 if(!isTouch&&!usingPad&&gl.requestPointerLock)gl.requestPointerLock()};
requestAnimationFrame(frame);
window.__G=G;window.__dbg={get P(){return P},get B(){return B},SFX,PA,BMOVES,startPhase2,parrySuccess,cam,THREE,setLock:v=>lockOn=v,R,press};
