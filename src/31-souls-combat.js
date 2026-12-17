const H2=Math.PI/2;
const WARDEN_ATK={
 sweep:{wind:.62,act:.16,rec:.7,dmg:24,tel:'sector',r:5.4,pw:[0,1.4,H2],pa:[0,-2.4,H2],track:.6},
 sweepR:{wind:.38,act:.16,rec:.5,dmg:22,tel:'sector',r:5.4,pw:[0,-2.4,H2],pa:[0,1.4,H2],track:.5},
 backhand:{wind:.45,act:.16,rec:.6,dmg:22,tel:'back',r:5,pw:[0,-1,H2],pa:[0,2.8,H2]},
 slam:{wind:.85,act:.15,rec:.9,dmg:34,tel:'circle',r:2.4,at:'target',reach:6.5,pw:[2.7,0,0],pa:[-1.1,0,0],fire:2},
 delayed:{wind:1.65,act:.15,rec:.9,dmg:40,tel:'circle',r:2.6,at:'target',reach:6,pw:[2.95,0,0],pa:[-1.1,0,0],late:.9,fire:2},
 lunge:{wind:.72,act:.42,rec:.8,dmg:28,tel:'line',len:9,w:2.2,move:15,pw:[-.3,-H2,H2],pa:[-.3,-H2,H2],trail:2},
 stomp:{wind:.4,act:.12,rec:.6,dmg:20,tel:'ring',r:3.2,pw:[.4,0,.5],pa:[.4,0,.5]},
 ring:{wind:1.15,act:.25,rec:1.0,dmg:38,tel:'ring',r:6.2,pw:[3,0,0],pa:[3,0,0]},
 whip:{wind:.85,act:.4,rec:.8,dmg:30,tel:'line',len:11,w:1.6,pw:[-1.2,-H2,H2],pa:[0,-H2,H2],whip:true,track:.7},
 grab:{wind:.55,act:.25,rec:1.0,dmg:46,tel:'circle',r:1.7,at:'front',pw:[-.8,-H2,1.2],pa:[-1.2,-H2,1.4],grab:true,track:.8},
 leap:{wind:.8,act:.65,rec:1.0,dmg:42,tel:'circle',r:3.3,at:'target',reach:14,pw:[2.9,0,0],pa:[-1.1,0,0],leap:true,fire:2},
 rain:{wind:.9,act:1.8,rec:.5,dmg:26,tel:'none',pw:[3,0,0],pa:[3,0,0],rain:true},
 backstep:{wind:.2,act:.35,rec:.15,dmg:0,tel:'none',move:-10,pw:[.2,0,.3],pa:[.2,0,.3]}};
const DUEL_ATK={
 thrust:{wind:.42,act:.14,rec:.45,dmg:20,tel:'line',len:4.4,w:1.2,pw:[-.2,.8,0],pa:[.15,0,0],track:.85},
 thrustF:{wind:.2,act:.12,rec:.3,dmg:16,tel:'line',len:4.2,w:1.2,pw:[-.2,.8,0],pa:[.15,0,0],track:.9},
 lungeT:{wind:.55,act:.3,rec:.6,dmg:24,tel:'line',len:9,w:1.3,move:22,pw:[-.2,.8,0],pa:[.15,0,0],track:.7},
 slash:{wind:.45,act:.14,rec:.5,dmg:20,tel:'sector',r:3.8,pw:[.1,1.7,0],pa:[.1,-1.6,0],track:.6},
 slashR:{wind:.24,act:.14,rec:.45,dmg:18,tel:'sector',r:3.8,pw:[.1,-1.6,0],pa:[.1,1.7,0]},
 overhead:{wind:.75,act:.14,rec:.7,dmg:30,tel:'line',len:4.2,w:1.7,pw:[-2.5,0,0],pa:[.8,0,0],track:.5},
 backstep:{wind:.15,act:.3,rec:.15,dmg:0,tel:'none',move:-12,pw:[.5,.2,0],pa:[.5,.2,0]},
 parry:{wind:1.4,act:.05,rec:.3,dmg:0,tel:'none',parry:true,pw:[-.4,-.7,0],pa:[-.4,-.7,0]},
 moon:{wind:.8,act:.25,rec:.6,dmg:26,tel:'line',len:16,w:1.5,pw:[-2.5,0,0],pa:[.8,0,0],proj:true,track:.8}};
const BOSS={
 warden:{name:'Warden of Cinders',hp:560,atk:WARDEN_ATK,phases:[.66,.33],turn:[3,4,5],speed:[2.4,3,3.5],radius:1.5,headY:4,rest:[.2,0,.3],
  intro:['Ashen Bastion','The Warden tends the last fire'],
  cine:[['The Warden stokes his censer','Phase two · the ash rises'],['The Bastion burns','Final phase · ember storm']],
  die:['Warden of Cinders extinguished'],lose:['The cinders take you','The Warden returns to his vigil.']},
 duelist:{name:'The Pale Duelist',hp:420,atk:DUEL_ATK,phases:[.5],turn:[6,8],speed:[3.4,4.2],radius:1.0,headY:2.6,rest:[.5,.2,0],
  intro:['Moonlit Cloister','A blade waits under the pale moon'],
  cine:[['The moon answers her','Phase two · moonlit blade']],
  die:['The Pale Duelist yields'],lose:['Outmatched','The Duelist sheathes her blade.']}};
let P,W,BD,BM;
function applyPreset(id){
  const du=id==='duelist';S.w.g.visible=!du;S.d.g.visible=du;BM=du?S.d:S.w;
  S.fog.color.setRGB(...(du?[.035,.045,.07]:[.03,.032,.04]));S.fog.density=du?.017:.024;
  S.moon.color.setHex(du?0xc8d8ff:0xa9bcd8);S.moon.intensity=du?1.45:.95;S.hemi.intensity=du?.42:.3;
  S.braziers.forEach(b=>b.visible=!du);S.lights.forEach(l=>l.visible=!du);S.emit.forEach(e=>e.on=!du);
  S.candles.forEach(c=>c.visible=!du);T.duelBlade.emissiveIntensity=0;T.ember.color.setRGB(4,1.4,.35);
}
function resetSouls(id){
  if(!S.built)buildSouls();
  BD=BOSS[id];applyPreset(id);fightStart();
  const mh=has('vigor')?130:100,ms=has('endure')?140:100;
  P={pos:V(0,0,9),yaw:Math.PI,hp:mh,maxHp:mh,hpT:mh,st:ms,maxSt:ms,stD:0,flasks:has('flask')?5:3,state:'free',t:0,combo:0,queued:false,hitDone:false,dir:V(),knock:V(),lock:true,dead:false,healed:false,walk:0,parryT:0,shardT:0,dealt:0};
  W={kind:id,pos:V(0,0,-5),yaw:0,hp:BD.hp,max:BD.hp,trail:BD.hp,phase:1,state:'intro',t:0,atk:null,queue:[],cool:1.2,poise:0,flash:0,hit:false,target:V(),start:V(),dir:V(),fall:0,walk:0,moving:0,rainN:0,trailD:0,strafe:1};
  S.hero.position.copy(P.pos);S.hero.rotation.set(0,P.yaw,0);
  BM.g.position.copy(W.pos);BM.g.rotation.set(0,0,0);
  S.patches.forEach(p=>S.scene.remove(p.m));S.patches=[];S.fx.forEach(f=>S.scene.remove(f.m));S.fx=[];(S.meteors||[]).forEach(m=>{S.scene.remove(m.dec);m.spr&&S.scene.remove(m.spr)});S.meteors=[];
  if(S.shard)S.shard.visible=has('shard');else{S.shard=mk(new THREE.OctahedronGeometry(.18),new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,2.2,4)}),0,1.2,0,S.scene);S.shard.visible=has('shard')}
  S.w.visor.color.setRGB(4,1.4,.35);camYaw=Math.PI;cam.position.set(0,5,17);hideTel();
  $('bname').textContent=BD.name;const mks=[$('bmk1'),$('bmk2')];mks.forEach((m,i)=>{const p=BD.phases[i];m.style.display=p?'block':'none';if(p)m.style.left=(p*100)+'%'});
  banner(BD.intro[0],BD.intro[1],2.4);
}
function fxRing(pos,color,r0,r1,life,y=.1){color=new THREE.Color(color).multiplyScalar(2.5);const m=new THREE.Mesh(new THREE.RingGeometry(.8,1,40),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.position.set(pos.x,y,pos.z);S.scene.add(m);S.fx.push({m,t:0,life,r0,r1,kind:'ring'})}
function fxSparks(pos,color,n=10){color=new THREE.Color(color).multiplyScalar(4);for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.08),new THREE.MeshBasicMaterial({color}));m.position.copy(pos);S.scene.add(m);S.fx.push({m,t:0,life:rand(.3,.6),v:V(rand(-5,5),rand(2,7),rand(-5,5)),kind:'spark'})}}
function firePatch(pos,r=2.2,life=6){const m=new THREE.Mesh(new THREE.CircleGeometry(r,28),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.5,.12),transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(pos.x,.05,pos.z);S.scene.add(m);S.patches.push({m,r,life,e:{pos:m.position.clone(),rate:5+r*5,acc:0,r:r*.7,size:.7,smoke:.15}})}
function hurtP(dmg,from,force){
  if(P.dead)return;
  if(!force){const iw=has('ghost')?[.02,.48]:[.03,.38];if(P.state==='roll'&&P.t>iw[0]&&P.t<iw[1])return;
    if(P.parryT>0){P.parryT=0;banner('Riposte','',1);SFX.clink();tone(1200,.3,'triangle',.07,600);fxSparks(P.pos.clone().add(V(0,1.3,0)),0xaec4ff,14);hitW(45);if(W.state!=='dead'&&W.state!=='trans'){W.state='stagger';W.t=0;hideTel()}return}
    if(useWard()){fxRing(P.pos,0x5fd0c0,.3,2,.5);return}}
  P.hp-=dmg;P.state='hurt';P.t=0;P.knock=V(P.pos.x-from.x,0,P.pos.z-from.z).normalize().multiplyScalar(7);
  SFX.hurt();hurtFlash();shake=.35;hitstop=.06;
  if(P.hp<=0){P.hp=0;P.dead=true;P.state='dead';P.t=0;loseFight(BD.lose[0],BD.lose[1],P.dealt/W.max)}
}
function hitW(d){
  if(['intro','trans','dead'].includes(W.state))return;
  if(W.atk&&W.atk.parry&&W.state==='windup'){W.state='active';W.t=0;banner('Parried','',.9);SFX.clink();tone(1500,.2,'triangle',.06,700);T.duelBlade.emissiveIntensity=3;const to=V().subVectors(P.pos,W.pos);if(to.length()<3.8)hurtP(36,W.pos,true);return}
  d*=dmgMul();d=Math.min(d,W.hp);W.hp-=d;P.dealt+=d;W.flash=.12;W.poise+=d;SFX.hit();hitstop=.05;shake=Math.max(shake,.12);
  fxSparks(W.pos.clone().add(V(0,BD.headY*.55,0)),0xffd08a,8);
  if(W.hp<=0){W.hp=0;W.state='dead';W.t=0;hideTel();P.lock=false;SFX.boom();winFight(BD.die[0]);return}
  const th=BD.phases[W.phase-1];if(th&&W.hp<=W.max*th){W.state='trans';W.t=0;W.queue=[];hideTel();W.poise=0;const c=BD.cine[W.phase-1];cine(c[0],c[1],3);return}
  if(W.poise>=80&&(W.state==='idle'||W.state==='recover')){W.state='stagger';W.t=0;W.poise=0;banner('Staggered','',1)}
}
function animLegs(legs,ph,amt,dt){legs.forEach((l,i)=>{const s=Math.sin(ph+i*Math.PI);l.hip.rotation.x=lerp(l.hip.rotation.x,-s*.55*amt,Math.min(1,dt*12));l.knee.rotation.x=lerp(l.knee.rotation.x,Math.max(0,Math.cos(ph+i*Math.PI))*.8*amt,Math.min(1,dt*12))})}
function hideTel(){Object.values(S.tel).forEach(m=>{m.visible=false;m.material.opacity=0})}
const fwdOf=y=>V(Math.sin(y),0,Math.cos(y));
function telFor(a){return a.tel==='sector'||a.tel==='back'?S.tel.sweep:a.tel==='circle'?S.tel.slam:a.tel==='line'?S.tel.lunge:a.tel==='ring'?S.tel.ring:null}
function placeTel(a){const tl=telFor(a);if(!tl)return;tl.visible=true;
  if(a.tel==='sector'||a.tel==='back'){tl.scale.setScalar(a.r/5.2);tl.position.set(W.pos.x,0,W.pos.z);tl.rotation.z=W.yaw+(a.tel==='back'?Math.PI:0)}
  if(a.tel==='circle'){tl.scale.setScalar(a.r/2.4);tl.position.set(W.target.x,0,W.target.z)}
  if(a.tel==='line'){tl.scale.set(a.w/2.2,a.len/9.5,1);tl.position.set(W.pos.x,0,W.pos.z);tl.rotation.z=W.yaw}
  if(a.tel==='ring'){tl.scale.setScalar(a.r/6);tl.position.set(W.pos.x,0,W.pos.z)}}
function setTarget(a){if(a.at==='target'){const to=V().subVectors(P.pos,W.pos);to.y=0;if(to.length()>a.reach)to.setLength(a.reach);W.target.copy(W.pos).add(to)}if(a.at==='front')W.target.copy(W.pos).addScaledVector(fwdOf(W.yaw),2.2)}
function startAtk(name){
  const a=Object.assign({name},BD.atk[name]);const sp=[1,.88,.78][W.phase-1];a.wind*=sp;a.rec*=sp;
  W.atk=a;W.state='windup';W.t=0;W.hit=false;W.trailD=0;hideTel();W.start.copy(W.pos);setTarget(a);
  if(!a.late)placeTel(a);if(a.tel!=='none')SFX.warn();
  if(a.parry){T.duelBlade.emissiveIntensity=1.2;tone(1800,.4,'sine',.04,2400)}
}
function chooseAtk(){
  const d=W.pos.distanceTo(P.pos),ph=W.phase,o=[];const add=(n,w)=>{for(let i=0;i<w;i++)o.push(n)};
  const behind=Math.abs(angDiff(W.yaw,Math.atan2(P.pos.x-W.pos.x,P.pos.z-W.pos.z)))>1.9;
  let q=[];
  if(W.kind==='warden'){
    if(behind&&d<5){startAtk(ph>1&&Math.random()<.4?'stomp':'backhand');return}
    if(d<3.2)add('stomp',2);
    if(d<5){add('sweep',3);add('slam',2);add('delayed',1);if(ph>1){add('combo',3);add('ring',2);add('grab',2);add('backlunge',1)}if(ph>2){add('fury',3);add('leap',1)}}
    else if(d<10){add('slam',2);add('lunge',3);add('delayed',1);if(ph>1){add('whip',3);add('ring',1)}if(ph>2){add('leap',3);add('rain',2)}}
    else{add('lunge',3);if(ph>1)add('whip',2);if(ph>2){add('leap',3);add('rain',2)}}
    let c=pick(o);
    if(c==='combo'){q=['sweepR','slam'];c='sweep'}
    if(c==='fury'){q=['sweepR','sweep','leap'];c='sweep'}
    if(c==='backlunge'){q=['lunge'];c='backstep'}
    W.queue=q;startAtk(c);
  }else{
    if(d<3.5){add('slash',3);add('thrust',2);add('backstep',1);if(ph>1){add('flurry',3);add('parry',2);add('combo',2)}}
    else if(d<9){add('lungeT',3);add('overhead',1);add('thrust',1);if(ph>1){add('moon',2);add('parry',1)}}
    else{add('lungeT',3);if(ph>1)add('moon',3)}
    let c=pick(o);
    if(c==='flurry'){q=['thrustF','thrustF','thrustF'];c='thrust'}
    if(c==='combo'){q=['slashR','overhead'];c='slash'}
    if(c==='backstep'&&ph>1)q=['moon'];
    W.queue=q;startAtk(c);
  }
}
function lineHit(a,from,yaw){const to=V().subVectors(P.pos,from);to.y=0;const f=fwdOf(yaw),along=to.dot(f),side=Math.abs(to.x*f.z-to.z*f.x);return along>-.5&&along<a.len&&side<a.w/2+.35}
function resolveHit(){
  const a=W.atk,to=V().subVectors(P.pos,W.pos);to.y=0;const d=to.length(),ty=Math.atan2(to.x,to.z);
  if(a.tel==='sector'){SFX.swing();if(d<a.r+.3&&Math.abs(angDiff(W.yaw,ty))<1.3)hurtP(a.dmg,W.pos)}
  if(a.tel==='back'){SFX.swing();if(d<a.r&&Math.abs(angDiff(W.yaw+Math.PI,ty))<1.5)hurtP(a.dmg,W.pos)}
  if(a.tel==='ring'){SFX.boom();shake=.45;fxRing(W.pos,0xff6b4a,.5,a.r+.5,.6);if(d<a.r)hurtP(a.dmg,W.pos)}
  if(a.tel==='circle'&&!a.grab&&!a.leap)impact(a);
  if(a.tel==='line'&&!a.move){SFX.swing();if(a.proj){spawnCrescent()}if(a.whip){SFX.boom();shake=.3;for(let i=1;i<=5;i++)fxSparks(W.pos.clone().addScaledVector(fwdOf(W.yaw),i*2).add(V(0,.4,0)),0xff8a50,3)}if(lineHit(a,W.pos,W.yaw))hurtP(a.dmg,W.pos)}
  if(a.grab){if(Math.hypot(P.pos.x-W.target.x,P.pos.z-W.target.z)<a.r&&P.state!=='roll'&&P.parryT<=0&&!ward){P.state='grabbed';P.t=0;banner('Seized','',1)}else if(Math.hypot(P.pos.x-W.target.x,P.pos.z-W.target.z)<a.r&&(P.parryT>0||ward))hurtP(0,W.pos)}
}
function impact(a){SFX.boom();shake=.45;fxRing(W.target,0xff8a50,.5,a.r+.6,.5);fxSparks(W.target.clone().add(V(0,.3,0)),0xff8a50,12);if(Math.hypot(P.pos.x-W.target.x,P.pos.z-W.target.z)<a.r)hurtP(a.dmg,W.target);if(a.fire&&W.phase>=a.fire)firePatch(W.target,a.r*.9,6)}
function spawnCrescent(){const m=new THREE.Mesh(new THREE.TorusGeometry(.9,.08,6,20,Math.PI),new THREE.MeshBasicMaterial({color:new THREE.Color(2,2.6,4),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.copy(W.pos).add(V(0,1.1,0));m.rotation.set(0,W.yaw,H2);S.scene.add(m);S.fx.push({m,t:0,life:.6,kind:'proj',v:fwdOf(W.yaw).multiplyScalar(26)})}
function updateBoss(dt){
  const g=BM.g;W.t+=dt;W.flash-=dt;W.poise=Math.max(0,W.poise-8*dt);
  const to=V().subVectors(P.pos,W.pos);to.y=0;const d=to.length(),ty=Math.atan2(to.x,to.z);
  const turn=k=>{W.yaw+=angDiff(W.yaw,ty)*Math.min(1,k*dt)};
  const arm=BM.arm,wd=W.kind==='warden';let glow=.6+(W.phase-1)*.8,pose=BD.rest,ps=8;const a=W.atk;
  switch(W.state){
    case 'intro':if(W.t>1.6){W.state='idle';W.t=0}break;
    case 'idle':{turn(BD.turn[W.phase-1]);const spd=BD.speed[W.phase-1];W.moving=0;
      if(!P.dead){if(d>(wd?3.6:2.8)){W.pos.addScaledVector(to.clone().normalize(),spd*dt);W.walk+=dt*spd*1.6;W.moving=1}else if(!wd){const sd=V(-to.z,0,to.x).normalize();W.pos.addScaledVector(sd,W.strafe*2*dt);W.walk+=dt*4;W.moving=.6;if(Math.random()<dt*.6)W.strafe*=-1}}
      W.cool-=dt;if(W.cool<=0&&!P.dead)chooseAtk();break}
    case 'windup':{
      const k=clamp(W.t/a.wind,0,1);glow+=k*3;pose=a.pw;
      if(a.track&&k<a.track)turn(wd?2.4:4.5);
      if(a.late&&W.t>a.late){if(!telFor(a).visible){placeTel(a);SFX.warn()}}
      const tl=telFor(a);if(tl&&tl.visible){tl.material.opacity=.06+.3*k;if(a.tel==='sector'||a.tel==='line'||a.tel==='back'||a.tel==='ring'){tl.position.set(W.pos.x,0,W.pos.z);if(a.tel!=='ring')tl.rotation.z=W.yaw+(a.tel==='back'?Math.PI:0)}}
      if(a.at==='front')setTarget(a);if(a.tel==='circle'&&tl)tl.position.set(W.target.x,0,W.target.z);
      if(a.parry&&W.t>=a.wind){W.state='recover';W.t=0;T.duelBlade.emissiveIntensity=0;break}
      if(W.t>=a.wind){W.state='active';W.t=0;if(tl)tl.material.opacity=.6;W.dir=fwdOf(W.yaw);W.start.copy(W.pos);if(!a.move&&!a.leap&&!a.rain)resolveHit()}
      break}
    case 'active':{
      glow+=3;pose=a.pa;ps=22;
      if(a.move){W.pos.addScaledVector(W.dir,a.move*dt);if(a.dmg&&!W.hit&&d<BD.radius+.7){W.hit=true;hurtP(a.dmg,W.pos)}if(a.trail&&W.phase>=a.trail){W.trailD+=Math.abs(a.move)*dt;if(W.trailD>1.8){W.trailD=0;firePatch(W.pos,1.1,4)}}}
      if(a.leap){const k=clamp(W.t/a.act,0,1);W.pos.lerpVectors(W.start,W.target,ease(k));g.position.y=Math.sin(k*Math.PI)*4.2;pose=k<.7?a.pw:a.pa;if(W.t>=a.act&&!W.hit){W.hit=true;g.position.y=0;impact(a)}}
      if(a.rain){const n=W.phase>2?9:6;const due=Math.floor(W.t/(a.act/n));while(W.rainN<=due&&W.rainN<n){W.rainN++;spawnMeteor(W.rainN===1?P.pos.clone():P.pos.clone().add(V(rand(-4,4),0,rand(-4,4))),a.dmg)}}
      if(a.whip){const k=Math.sin(clamp(W.t/a.act,0,1)*Math.PI);BM.cen.position.y=-2.75-k*7.5}
      if(W.t>=a.act){W.state='recover';W.t=0;hideTel();W.rainN=0;if(a.whip)BM.cen.position.y=-2.75;if(a.parry)T.duelBlade.emissiveIntensity=0}
      break}
    case 'recover':{pose=null;if(W.t>=a.rec){if(W.queue.length)startAtk(W.queue.shift());else{W.state='idle';W.t=0;W.cool=[rand(.6,1.3),rand(.3,.9),rand(.15,.6)][W.phase-1]}}break}
    case 'stagger':{pose=[.6,0,.1];glow=.2;g.rotation.x=-.25*Math.sin(Math.min(1,W.t/1.5)*Math.PI);if(W.t>1.5){W.state='idle';W.t=0;W.cool=.3;g.rotation.x=0}break}
    case 'trans':{
      // phase cinematic: rear back, gather, shockwave, new phase
      const k=W.t;pose=wd?[3.1,0,0]:[-2.7,0,0];ps=4;glow=1+k*2.5;
      g.rotation.x=k<1.2?-.35*ease(Math.min(1,k/1.2)):lerp(-.35,0,Math.min(1,(k-1.2)/.4));g.position.y=k<1.2?.5*ease(Math.min(1,k/1.2)):Math.max(0,.5-(k-1.2)*3);
      if(Math.random()<dt*20)fxSparks(W.pos.clone().add(V(rand(-1,1),rand(.5,BD.headY),rand(-1,1))),wd?0xff8a50:0xaec4ff,1);
      if(k>=1.4&&W.phase===W.lastPhase){W.phase++;SFX.boom();shake=.8;fxRing(W.pos,wd?0xff6b4a:0xaec4ff,.5,14,1);fxRing(W.pos,0xffffff,.3,6,.4);if(d<7){P.knock=to.clone().normalize().multiplyScalar(14);P.state='hurt';P.t=0}phaseFx()}
      if(W.t>=2.4){W.state='idle';W.t=0;W.cool=.2;g.rotation.x=0;g.position.y=0}
      break}
    case 'dead':{W.fall=Math.min(1,W.fall+dt*.7);g.rotation.x=-1.45*ease(W.fall);g.position.y=-.4*W.fall;glow=Math.max(0,1-W.t);if(W.t>.1&&W.t<.15){fxRing(W.pos,0xffd08a,.5,12,1.2);shake=.5}break}
  }
  if(W.state!=='trans')W.lastPhase=W.phase;
  if(pose){const k=Math.min(1,dt*ps);arm.rotation.x=lerp(arm.rotation.x,pose[0],k);arm.rotation.y=lerp(arm.rotation.y,pose[1],k);arm.rotation.z=lerp(arm.rotation.z,pose[2],k)}
  else{const r=BD.rest;arm.rotation.x=lerp(arm.rotation.x,r[0],dt*3);arm.rotation.y=lerp(arm.rotation.y,r[1],dt*3);arm.rotation.z=lerp(arm.rotation.z,r[2],dt*3)}
  if(W.state==='idle'&&wd)arm.rotation.z=.3+Math.sin(performance.now()/400)*.12;
  if(W.state!=='idle')W.moving=0;animLegs(BM.legs,W.walk,W.moving||0,dt);
  if(wd){S.w.cmat.emissiveIntensity=glow;S.w.cl.intensity=1+glow*.6+Math.sin(performance.now()/60)*.2;S.cenEmit.rate=6+glow*5}
  BM.armor.emissive.setHex(W.flash>0?0x552211:0x000000);
  const pr=Math.hypot(W.pos.x,W.pos.z);if(pr>ARENA-1){W.pos.x*=(ARENA-1)/pr;W.pos.z*=(ARENA-1)/pr}
  g.position.x=W.pos.x;g.position.z=W.pos.z;g.rotation.y=W.yaw;
  if(W.state==='idle'&&!P.dead)g.position.y=Math.abs(Math.sin(performance.now()/260))*.05;
}
function phaseFx(){
  if(W.kind==='warden'){if(W.phase===2){S.w.visor.color.setRGB(6,3,1)}if(W.phase===3){S.w.visor.color.setRGB(8,4,1.5);T.ember.color.setRGB(7,2.4,.6);for(let i=0;i<6;i++){const a=i/6*TAU+.5;firePatch(V(Math.sin(a)*13,0,Math.cos(a)*13),1.4,9999)}}}
  else{T.duelBlade.emissiveIntensity=.8;S.moon.intensity=2;S.fog.color.setRGB(.05,.065,.1)}
}
function spawnMeteor(pos,dmg){const r=1.9,dec=new THREE.Mesh(new THREE.CircleGeometry(r,24),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.45,.12),transparent:true,opacity:.1,depthWrite:false,blending:THREE.AdditiveBlending}));dec.rotation.x=-H2;dec.position.set(pos.x,.04,pos.z);S.scene.add(dec);
  const spr=new THREE.Sprite(S.fireMat.clone());spr.scale.setScalar(1.6);spr.position.set(pos.x+4,18,pos.z-3);S.scene.add(spr);S.meteors.push({pos,dec,spr,t:0,dmg,r})}
function updateMeteors(dt){S.meteors=S.meteors.filter(m=>{m.t+=dt;const k=m.t/.9;m.dec.material.opacity=.1+.4*k;m.spr.position.set(lerp(m.pos.x+4,m.pos.x,k),lerp(18,.5,k),lerp(m.pos.z-3,m.pos.z,k));
  if(Math.random()<.6)spawnSprite(S.smokeMat,m.spr.position,1,.6,V(0,.5,0),'smoke');
  if(k>=1){S.scene.remove(m.dec);S.scene.remove(m.spr);SFX.boom();shake=Math.max(shake,.3);fxRing(m.pos,0xff8a50,.4,m.r+.5,.4);fxSparks(m.pos.clone().add(V(0,.3,0)),0xff8a50,8);if(Math.hypot(P.pos.x-m.pos.x,P.pos.z-m.pos.z)<m.r)hurtP(m.dmg,m.pos);return false}return true})}
function soulsSkill(id){
  if(id==='cinder'){SFX.boom();fxRing(P.pos,0xff6b4a,.4,5,.5);fxSparks(P.pos.clone().add(V(0,1,0)),0xff8a50,16);if(P.pos.distanceTo(W.pos)<4.5+BD.radius)hitW(40)}
  if(id==='riposte'){P.parryT=.65;tone(1600,.25,'sine',.05,2200);fxRing(P.pos,0xaec4ff,.3,1.4,.4)}
  if(id==='flare'){const m=new THREE.Sprite(S.fireMat.clone());m.scale.setScalar(.8);m.position.copy(P.pos).add(V(0,1.3,0));S.scene.add(m);S.fx.push({m,t:0,life:3,kind:'flare'});tone(500,.3,'triangle',.05,900)}
}
function updateSouls(dt){
  const h=S.hero,u=h.userData,a=axis(),cin=cineT>0;
  if(keys.ArrowLeft)camYaw+=2.4*dt;if(keys.ArrowRight)camYaw-=2.4*dt;
  if(tap('lock')&&W.state!=='dead'){P.lock=!P.lock}
  if(P.lock&&W.state!=='dead'){const ty=Math.atan2(W.pos.x-P.pos.x,W.pos.z-P.pos.z);camYaw+=angDiff(camYaw,ty)*Math.min(1,6*dt)}
  const f=V(Math.sin(camYaw),0,Math.cos(camYaw)),r=V(-Math.cos(camYaw),0,Math.sin(camYaw));
  const mv=f.clone().multiplyScalar(a.y).add(r.clone().multiplyScalar(a.x));const mlen=mv.length();
  const toB=V().subVectors(W.pos,P.pos);toB.y=0;const dB=toB.length(),yB=Math.atan2(toB.x,toB.z);
  P.t+=dt;P.stD-=dt;P.parryT-=dt;
  if(!P.dead&&P.state!=='grabbed')trySkill(dt,soulsSkill);else trySkill(0,()=>{});
  const faceTo=(y,k)=>{P.yaw+=angDiff(P.yaw,y)*Math.min(1,k*dt)};
  if(P.state==='free'&&!P.dead){
    const sp=P.lock?4.3:5.4;P.pos.addScaledVector(mv,sp*dt);
    if(P.lock&&W.state!=='dead')faceTo(yB,14);else if(mlen>.05)faceTo(Math.atan2(mv.x,mv.z),14);
    if(tap('dodge')&&P.st>0)startRoll(mv,mlen);
    else if(tap('attack')&&P.st>0)startAttack(1,dB,yB);
    else if(tap('heal')&&P.flasks>0){P.state='heal';P.t=0;P.healed=false}
  }else if(P.state==='attack'){
    const c=P.combo,dur=c===3?.62:.5,hitAt=c===3?.24:.15;
    if(P.t<hitAt)P.pos.addScaledVector(fwdOf(P.yaw),(c===3?3.5:2.2)*dt);
    if(P.t>=hitAt&&!P.hitDone){P.hitDone=true;SFX.swing();if(dB<2.7+BD.radius&&Math.abs(angDiff(P.yaw,yB))<1.0)hitW(c===3?22:12)}
    if(tap('attack')&&P.t>.15)P.queued=true;
    if(tap('dodge')&&P.t>.28&&P.st>0)startRoll(mv,mlen);
    else if(P.t>=dur-.1&&P.queued&&P.st>0&&c<3)startAttack(c+1,dB,yB);
    else if(P.t>=dur){P.state='free';P.combo=0}
  }else if(P.state==='roll'){const k=P.t/.52;P.pos.addScaledVector(P.dir,(k<.7?9.5:9.5*(1-(k-.7)/.3))*dt);if(P.t>=.52)P.state='free'}
  else if(P.state==='heal'){P.pos.addScaledVector(mv,1.4*dt);if(P.t>=.6&&!P.healed){P.healed=true;P.flasks--;P.hp=Math.min(P.maxHp,P.hp+45);SFX.heal();fxRing(P.pos,0xf3d36b,.3,1.6,.6)}if(P.t>=1.05)P.state='free'}
  else if(P.state==='hurt'){P.pos.addScaledVector(P.knock,dt);P.knock.multiplyScalar(Math.pow(.02,dt));if(P.t>=.45)P.state='free'}
  else if(P.state==='grabbed'){const hand=BM.cen.getWorldPosition(V());P.pos.lerp(V(hand.x,0,hand.z).add(fwdOf(W.yaw).multiplyScalar(.6)),Math.min(1,dt*8));
    if(P.t>.25&&P.t<1)S.hero.position.y=Math.sin((P.t-.25)/.75*Math.PI)*2.5;if(P.t>=1.05){P.state='free';firePatch(P.pos,1.6,3);hurtP(W.atk?W.atk.dmg:40,W.pos,true);shake=.7}}
  if(P.state!=='attack'&&P.state!=='roll'&&P.stD<=0)P.st=Math.min(P.maxSt,P.st+(P.state==='heal'?20:(has('endure')?55:42))*dt);
  const pr=Math.hypot(P.pos.x,P.pos.z);if(pr>ARENA){P.pos.x*=ARENA/pr;P.pos.z*=ARENA/pr}
  if(W.state!=='dead'&&P.state!=='grabbed'){const d2=V().subVectors(P.pos,W.pos);d2.y=0;if(d2.length()<BD.radius){d2.setLength(BD.radius);P.pos.copy(W.pos).add(d2);P.pos.y=0}}
  S.patches.forEach(p=>{p.life-=dt;if(p.life>.5)emitFire(p.e,dt);p.m.material.opacity=Math.min(.8,p.life)*(.75+Math.sin(performance.now()/90+p.r*7)*.25);if(p.life>0&&!P.dead&&P.state!=='roll'&&Math.hypot(P.pos.x-p.m.position.x,P.pos.z-p.m.position.z)<p.r){P.hp-=14*dt;if(P.hp<=0)hurtP(1,p.m.position,true)}});
  S.patches=S.patches.filter(p=>{if(p.life<=0){S.scene.remove(p.m);return false}return true});
  // shard
  if(S.shard.visible){const t2=performance.now()/1000*3;S.shard.position.set(P.pos.x+Math.cos(t2)*1.7,1.2,P.pos.z+Math.sin(t2)*1.7);S.shard.rotation.y+=dt*6;P.shardT-=dt;if(P.shardT<=0&&S.shard.position.distanceTo(V(W.pos.x,1.2,W.pos.z))<BD.radius+.6){P.shardT=.45;hitW(5)}}
  // hero visuals
  if(P.state!=='grabbed')h.position.copy(P.pos);else{h.position.x=P.pos.x;h.position.z=P.pos.z}h.rotation.y=P.yaw;
  u.pivot.rotation.x=P.state==='roll'?(P.t/.52)*TAU:0;u.pivot.position.y=P.state==='roll'?.5:.9;
  const walk=P.state==='free'&&mlen>.05;u.rig.position.y=-.9+(walk?Math.abs(Math.sin(P.walk))*.04:0);
  if(P.state==='attack'){const c=P.combo,k=ease(clamp(P.t/(c===3?.36:.26),0,1));if(c===3)u.arm.rotation.set(lerp(-2.4,.7,k),0,0);else u.arm.rotation.set(.1,c===1?lerp(1.6,-1.5,k):lerp(-1.5,1.6,k),0)}
  else if(P.parryT>0)u.arm.rotation.set(-.5,-.9,0);
  else if(P.state==='heal')u.arm.rotation.set(-1.2,.5,0);else u.arm.rotation.set(.5,.15,0);
  if(P.dead){u.pivot.rotation.x=lerp(u.pivot.rotation.x,-1.45,.08);u.pivot.position.y=.35}
  updateBoss(dt);updateMeteors(dt);
  // fx
  S.fx=S.fx.filter(fx=>{fx.t+=dt;const k=fx.t/fx.life;
    if(fx.kind==='flame'||fx.kind==='smoke'){fx.m.position.addScaledVector(fx.v,dt);const sc=fx.kind==='flame'?fx.size*(1-k*.7):fx.size*(1+k*1.8);fx.m.scale.setScalar(sc);fx.m.material.opacity=fx.kind==='flame'?(1-k):Math.sin(k*Math.PI)*.8;if(k>=1){S.scene.remove(fx.m);fx.m.material.dispose();return false}return true}
    if(fx.kind==='flare'){const tg=V(W.pos.x,BD.headY*.5,W.pos.z),dv=tg.sub(fx.m.position);if(dv.length()<.8||k>=1){S.scene.remove(fx.m);if(k<1){hitW(35);fxSparks(fx.m.position,0xffb060,12);SFX.boom()}return false}fx.m.position.addScaledVector(dv.normalize(),16*dt);spawnSprite(S.fireMat,fx.m.position,.5,.3,V(),'flame');return true}
    if(fx.kind==='proj'){fx.m.position.addScaledVector(fx.v,dt);fx.m.material.opacity=1-k;if(k>=1){S.scene.remove(fx.m);return false}return true}
    if(fx.kind==='ring'){const r=lerp(fx.r0,fx.r1,k);fx.m.scale.setScalar(r);fx.m.material.opacity=.9*(1-k)}else{fx.v.y-=14*dt;fx.m.position.addScaledVector(fx.v,dt)}
    if(k>=1){S.scene.remove(fx.m);fx.m.geometry.dispose();return false}return true});
  const wd=W.kind==='warden';
  driftMotes(S.embers,dt,wd?[.9,2.2,3.5][W.phase-1]:.3);S.embers.visible=wd;driftMotes(S.ash,dt,wd?[-.35,-.5,-1.3][W.phase-1]:-.15);
  {const aa=S.ash.geometry.attributes.position;for(let i=0;i<aa.count;i++)if(aa.getY(i)<0)aa.setY(i,S.ash.userData.h)}
  const tnow=performance.now()/1000;
  S.emit.forEach(e=>{if(e.on!==false)emitFire(e,dt,e.obj?1:(W.phase>2?1.8:1))});
  S.lights.forEach((l,i)=>l.intensity=(W.phase>2?2.2:1.5)+Math.sin(tnow*13+i*2)*.15+Math.sin(tnow*29+i)*.12);
  S.candles.forEach((c,i)=>{c.scale.y=.8+Math.sin(tnow*20+i*1.7)*.2});
  S.fogs.forEach(f=>{f.sp.position.x+=Math.sin(f.a)*f.v*dt;f.sp.position.z+=Math.cos(f.a)*f.v*dt;if(Math.hypot(f.sp.position.x,f.sp.position.z)>25){f.sp.position.x*=-.9;f.sp.position.z*=-.9}});
  if(walk)P.walk+=dt*9;animLegs(u.legs,P.walk,walk?1:(P.state==='attack'?.3:0),dt);
  clothSway(u.cape,tnow,walk?.6:.25);clothSway(BM.cape,tnow*.8,W.state==='active'||W.moving?.7:.3);
  if(wd&&W.phase>1&&W.state!=='dead')S.fog.density=Math.min(W.phase>2?.042:.032,S.fog.density+dt*.0004);
  // camera
  if(cin){const ang=W.yaw+.7+(3-cineT)*.35,hy=BD.headY;const cp=V(W.pos.x+Math.sin(ang)*8,hy*.75,W.pos.z+Math.cos(ang)*8);if(shake>0)cp.add(V(rand(-1,1)*shake,rand(-1,1)*shake,0));cam.position.lerp(cp,.08);cam.lookAt(W.pos.x,hy*.7,W.pos.z)}
  else{const look=P.lock&&W.state!=='dead'?V(lerp(P.pos.x,W.pos.x,.3),wd?2.1:1.7,lerp(P.pos.z,W.pos.z,.3)):V(P.pos.x,1.6,P.pos.z);camFollow(P.pos,camYaw,6,2.5,look,16.6)}
  setBar('php',P.hp/P.maxHp);P.hpT=lerp(P.hpT,P.hp,Math.min(1,dt*2));setBar('phtrail',P.hpT/P.maxHp);setBar('pst',P.st/P.maxSt);
  $('flask').textContent='Flasks '+P.flasks+(P.lock&&W.state!=='dead'?' · Locked on':'')+(ward?' · Ward':'');
  setBar('bhp',W.hp/W.max);W.trail=lerp(W.trail,W.hp,Math.min(1,dt*1.6));setBar('btrail',W.trail/W.max);
}
function clothSway(cape,t,amt){if(!cape)return;const g=cape.geometry,p=g.attributes.position;if(!g.userData.base)g.userData.base=Float32Array.from(p.array);const b=g.userData.base;for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1];p.setZ(i,b[i*3+2]+Math.sin(t*3+y*5+x*4)*.035*amt*(-y)-amt*.08*(-y))}p.needsUpdate=true;g.computeVertexNormals()}
function startRoll(mv,mlen){P.st-=22;P.stD=.55;P.state='roll';P.t=0;P.dir=mlen>.05?mv.clone().normalize():V(-Math.sin(P.yaw),0,-Math.cos(P.yaw));if(mlen>.05)P.yaw=Math.atan2(mv.x,mv.z);SFX.roll()}
function startAttack(c,dB,yB){P.st-=c===3?26:17;P.stD=.6;P.state='attack';P.t=0;P.combo=c;P.queued=false;P.hitDone=false;if((P.lock||dB<6)&&W.state!=='dead'&&(P.lock||Math.abs(angDiff(P.yaw,yB))<1.2))P.yaw=yB}
