/* ---------- METRO (2D) ---------- */
const c2=$('c2'),X=c2.getContext('2d');const VW=640,VH=360,FLOOR=316;let s2={s:1,ox:0,oy:0};
const PLATS=[{x:36,y:236,w:120},{x:484,y:236,w:120},{x:252,y:170,w:136}];
const EYES3=[{x:96,y:162},{x:544,y:162},{x:320,y:96}];
const bg=document.createElement('canvas');bg.width=VW;bg.height=VH;
{
  const b=bg.getContext('2d'),gr=b.createLinearGradient(0,0,0,VH);gr.addColorStop(0,'#0a1f22');gr.addColorStop(1,'#1b4248');b.fillStyle=gr;b.fillRect(0,0,VW,VH);
  for(let i=0;i<60;i++){b.fillStyle=`rgba(5,16,18,${rand(.2,.5)})`;b.beginPath();b.ellipse(rand(0,VW),rand(0,VH),rand(20,70),rand(10,40),rand(0,3),0,TAU);b.fill()}
  b.strokeStyle='#081719';for(let i=0;i<46;i++){b.lineWidth=rand(2,8);b.beginPath();const x=rand(0,VW);b.moveTo(x,0);b.bezierCurveTo(x+rand(-50,50),60,x+rand(-50,50),120,x+rand(-40,40),rand(50,190));b.stroke()}
  b.fillStyle='#0b1a1c';b.fillRect(0,0,16,VH);b.fillRect(VW-16,0,16,VH);
  b.fillStyle='#2a2418';b.fillRect(0,FLOOR,VW,VH-FLOOR);b.fillStyle='#2c6a68';b.fillRect(0,FLOOR,VW,4);
  for(let i=0;i<40;i++){b.fillStyle='#3b3426';b.fillRect(rand(0,VW),rand(FLOOR+8,VH),rand(6,24),3)}
  PLATS.forEach(p=>{b.fillStyle='#3b3426';b.fillRect(p.x,p.y,p.w,12);b.fillStyle='#2c6a68';b.fillRect(p.x,p.y,p.w,3);b.strokeStyle='#241e14';b.lineWidth=3;for(let x=p.x+10;x<p.x+p.w;x+=28){b.beginPath();b.moveTo(x,p.y+12);b.quadraticCurveTo(x+6,p.y+30,x+rand(-6,10),p.y+rand(34,50));b.stroke()}});
}
const dk=document.createElement('canvas');dk.width=VW;dk.height=VH;const DX=dk.getContext('2d');
function fit2d(){const d=ON_PS4?Math.min(1,720/innerHeight):Math.min(devicePixelRatio||1,2);c2.width=innerWidth*d;c2.height=innerHeight*d;const s=Math.min(innerWidth/VW,innerHeight/VH);s2={s:s*d,ox:(innerWidth-VW*s)/2*d,oy:(innerHeight-VH*s)/2*d}}
let Hh,L,parts,ghosts;
function resetMetro(){
  Hh={x:110,y:FLOOR-22,vx:0,vy:0,w:12,h:22,face:1,ground:true,coyote:0,buf:0,air:1,dash:0,dashCd:0,canDash:true,atk:0,atkCd:0,dir:'side',hits:new Set(),hp:has('vigor')?6:5,maxHp:has('vigor')?6:5,parry:0,shardT:0,inv:0,hurt:0,lamp:true,dead:false,t:0};
  L={hp:40,max:40,trail:40,phase:1,state:'intro',t:0,cool:1.6,lx:420,ly:110,lt:0,flinch:0,bodyX:440,maw:null,swoop:null,roots:[],spores:[],sweep:null,sporeT:0,eye:{i:0,open:0,hits:0,t:0},flash:0,hintT:0};
  parts=[];ghosts=[];flares=[];fightStart();L.dealt=0;
  $('bname').textContent='Lanternmaw';$('bmk1').style.left='65%';$('bmk2').style.left='32.5%';$('bmk1').style.display=$('bmk2').style.display='block';
  banner('Hollowroot Depths','Something waits beneath the light',2.4);
}
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const ovC=(r,cx,cy,rad)=>{const nx=clamp(cx,r.x,r.x+r.w),ny=clamp(cy,r.y,r.y+r.h);return(nx-cx)**2+(ny-cy)**2<rad*rad};
function puff(x,y,c,n=8,sp=120){for(let i=0;i<n;i++)parts.push({x,y,vx:rand(-sp,sp),vy:rand(-sp,sp*.3),life:rand(.3,.7),t:0,c,s:rand(1.5,3.5)})}
function hurtH(fromX){
  if(Hh.inv>0||Hh.dash>0||Hh.dead)return;
  if(Hh.parry>0){Hh.parry=0;Hh.inv=.6;banner('Riposte','',1);SFX.clink();puff(Hh.x+6,Hh.y+8,'#aec4ff',14);if(L.phase<3)hitL(3,L.lx,L.ly);else{const e=EYES3[L.eye.i];hitL(3,e.x,e.y)}return}
  if(useWard()){Hh.inv=1;puff(Hh.x+6,Hh.y+10,'#5fd0c0',14);return}
  Hh.hp--;Hh.inv=1.1;Hh.hurt=.25;Hh.vx=(Hh.x<fromX?-1:1)*220;Hh.vy=-230;SFX.hurt();hurtFlash();shake=5;hitstop=.08;puff(Hh.x+6,Hh.y+10,'#f1e9da',10);
  if(Hh.hp<=0){Hh.dead=true;loseFight('Swallowed by the dark','Lanternmaw sinks back beneath its lure.',L.dealt/L.max)}
}
function hitL(d,x,y){
  if(['intro','trans','dead'].includes(L.state))return false;
  d*=dmgMul();d=Math.min(d,L.hp);L.dealt+=d;L.hp-=d;L.flash=.12;SFX.hit();hitstop=.05;shake=Math.max(shake,3);puff(x,y,'#ffd08a',10,160);
  if(L.phase===1&&L.hp<=26)toTrans(2);else if(L.phase===2&&L.hp<=13)toTrans(3);
  if(L.hp<=0){L.hp=0;L.state='dead';L.t=0;L.maw=null;L.roots=[];L.sweep=null;L.spores=[];SFX.boom();winFight('Lanternmaw is slain')}
  return true;
}
function toTrans(p){L.state='trans';L.t=0;L.next=p;L.maw=L.maw&&{...L.maw,st:'down',t:0};L.roots=[];L.sweep=null;L.swoop=null;SFX.boom();shake=6;
  if(p===2)cine('Lanternmaw stirs the roots','Phase two · the roots wake',2.8);else cine('It swallows the light','Final phase · its true eye opens only in darkness. Douse your lantern ('+keyName('douse')+')',3.6)}
function chooseL(){
  const p=L.phase,o=p===1?['maw','maw','swoop']:p===2?['maw','swoop','spores','roots','sweep']:['maw','spores','roots','sweep','swoop'];
  const c=pick(o);L.state='busy';L.t=0;
  if(c==='maw'){L.maw={x:clamp(Hh.x+6,60,580),st:'tele',t:0,h:0,T:[.95,.8,.75][p-1],up:[1.4,1.15,.9][p-1],hit:false};SFX.warn()}
  if(c==='swoop'){L.swoop={st:'tele',t:0,ox:L.lx,oy:L.ly,tx:0,ty:0,hit:false};SFX.warn()}
  if(c==='spores'){L.sporeT=.6;SFX.warn()}
  if(c==='roots'){const dir=Hh.x<320?-1:1;const n=6;for(let i=0;i<n;i++){const x=dir<0?600-i*104:40+i*104;L.roots.push({x,t:-i*.2,st:'tele',h:0})}}
  if(c==='sweep'){L.sweep={side:Math.random()<.5?-1:1,t:0,st:'tele',len:0};SFX.warn()}
}
function updateMetro(dt){
  const H=Hh,a=axis();H.t+=dt;
  if(tap('douse')&&!H.dead){H.lamp=!H.lamp;tone(H.lamp?600:200,.15,'triangle',.05)}
  H.inv-=dt;H.hurt-=dt;H.parry-=dt;if(!H.dead)trySkill(dt,metroSkill);H.dashCd-=dt;H.atkCd-=dt;H.buf-=dt;H.coyote-=dt;
  if(tap('jump'))H.buf=.12;
  if(!H.dead){
  if(H.dash>0){H.dash-=dt;if(H.dash<=0&&has('ghost'))H.inv=Math.max(H.inv,.15);H.vx=H.face*400;H.vy=0;ghosts.push({x:H.x,y:H.y,face:H.face,life:.2});}
  else if(H.hurt<=0){
    const tx=a.x*155;const ac=H.ground?1900:1300;H.vx+=clamp(tx-H.vx,-ac*dt,ac*dt);
    if(Math.abs(a.x)>.2&&H.atk<=0)H.face=Math.sign(a.x);
    if(H.buf>0&&(H.ground||H.coyote>0)){H.vy=-445;H.ground=false;H.coyote=0;H.buf=0;SFX.jump()}
    else if(H.buf>0&&H.air>0&&!H.ground){H.vy=-395;H.air--;H.buf=0;SFX.jump();puff(H.x+6,H.y+22,'#9ff5e0',6,60)}
    if(!held('jump')&&H.vy<-170)H.vy=-170;
    if(tap('dash')&&H.dashCd<=0&&H.canDash){H.dash=.17;H.dashCd=.42;H.canDash=false;SFX.dash();if(Math.abs(a.x)>.2)H.face=Math.sign(a.x)}
    if(tap('attack')&&H.atkCd<=0){H.atk=.2;H.atkCd=.3;H.hits=new Set();H.dir=a.y>.5?'up':(a.y<-.5&&!H.ground?'down':'side');SFX.swing()}
    H.vy+=1500*dt;
  }else{H.vy+=1500*dt}
  }else{H.vx*=.9;H.vy+=1500*dt}
  H.vy=Math.min(H.vy,560);
  H.x+=H.vx*dt;H.x=clamp(H.x,16,VW-16-H.w);
  const pb=H.y+H.h;H.y+=H.vy*dt;H.ground=false;
  if(H.y+H.h>=FLOOR){H.y=FLOOR-H.h;H.vy=0;H.ground=true}
  if(H.vy>=0&&!(a.y<-.5&&held('jump')))PLATS.forEach(p=>{if(pb<=p.y+1&&H.y+H.h>=p.y&&H.x+H.w>p.x&&H.x<p.x+p.w){H.y=p.y-H.h;H.vy=0;H.ground=true}});
  if(H.y<0){H.y=0;H.vy=Math.max(0,H.vy)}
  if(H.ground){H.coyote=.09;H.air=has('wings')?2:1;H.canDash=true}
  // attack hitbox
  if(H.atk>0){H.atk-=dt;
    const hb=H.dir==='up'?{x:H.x-9,y:H.y-30,w:30,h:32}:H.dir==='down'?{x:H.x-9,y:H.y+H.h-2,w:30,h:30}:{x:H.face>0?H.x+H.w-2:H.x-30,y:H.y-4,w:32,h:28};
    H.hb=hb;
    if(H.atk>.07){let pogo=false;
      if(!H.hits.has('lure')&&L.state!=='dead'&&ovC(hb,L.lx,L.ly,13)){H.hits.add('lure');pogo=true;if(L.phase<3){if(hitL(1,L.lx,L.ly))L.flinch=.4}else{SFX.clink();puff(L.lx,L.ly,'#f3d36b',5);if(L.hintT<=0){banner('A decoy','The lure feels nothing now. Find the eye in the dark.',2);L.hintT=8}}}
      const m=L.maw;if(m&&!H.hits.has('eye')&&(m.st==='up')&&ovC(hb,m.x,FLOOR-m.h+34,14)){H.hits.add('eye');pogo=true;if(L.phase<3)hitL(2,m.x,FLOOR-m.h+34);else SFX.clink()}
      if(m&&!H.hits.has('mawb')&&(m.st==='up')&&ov(hb,{x:m.x-44,y:FLOOR-m.h,w:88,h:m.h})){H.hits.add('mawb');pogo=true;SFX.clink()}
      if(L.phase===3&&!H.hits.has('eye3')){const e=EYES3[L.eye.i];if(ovC(hb,e.x,e.y,16)){H.hits.add('eye3');pogo=true;if(L.eye.open>.6){hitL(2,e.x,e.y);L.eye.hits++;if(L.eye.hits>=3){L.eye.hits=0;L.eye.open=0;L.eye.i=(L.eye.i+1+Math.floor(Math.random()*2))%3}}else SFX.clink()}}
      L.spores.forEach(s=>{if(!s.dead&&ovC(hb,s.x,s.y,7)){s.dead=true;pogo=true;puff(s.x,s.y,'#9ff5e0',6)}});
      L.roots.forEach(r=>{if(r.st==='up'&&ov(hb,{x:r.x-10,y:FLOOR-r.h,w:20,h:r.h}))pogo=true});
      if(pogo&&H.dir==='down'){H.vy=-360;H.air=1;H.canDash=true;H.atk=Math.min(H.atk,.07)}
    }
  }else H.hb=null;
  updateL(dt);updateMetroExtras(dt);
  ghosts=ghosts.filter(g=>(g.life-=dt)>0);
  parts=parts.filter(p=>{p.t+=dt;p.vy+=300*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.t<p.life});
  // HUD
  renderMasks(H.hp,H.maxHp);

  setBar('bhp',L.hp/L.max);L.trail=lerp(L.trail,L.hp,Math.min(1,dt*1.6));setBar('btrail',L.trail/L.max);
}
function updateL(dt){
  const H=Hh,hr={x:H.x,y:H.y,w:H.w,h:H.h};L.t+=dt;L.flinch-=dt;L.flash-=dt;L.hintT-=dt;
  // lure drift
  if(!L.swoop&&L.state!=='dead'){L.lt+=dt*(L.phase===1?.6:.85);const tx=320+230*Math.sin(L.lt*.7),ty=105+45*Math.sin(L.lt*1.3);L.lx=lerp(L.lx,tx,Math.min(1,dt*2));L.ly=lerp(L.ly,ty,Math.min(1,dt*2))}
  if(L.flinch>0){L.lx+=rand(-2,2);L.ly+=rand(-2,2)}
  L.bodyX=lerp(L.bodyX,L.maw?L.maw.x:L.lx,Math.min(1,dt*1.5));
  if(L.state==='dead'){L.ly+=dt*60*Math.min(1,L.t);return}
  if(L.state==='intro'&&L.t>1.6){L.state='idle';L.t=0}
  if(L.state==='trans'&&L.t>2.7){L.phase=L.next;L.state='idle';L.t=0;L.cool=.8}
  if(L.state==='idle'&&!H.dead){L.cool-=dt;if(L.cool<=0)chooseL()}
  // maw
  const m=L.maw;
  if(m){m.t+=dt;
    if(m.st==='tele'){if(Math.random()<.5)parts.push({x:m.x+rand(-40,40),y:FLOOR,vx:rand(-20,20),vy:rand(-160,-60),life:.5,t:0,c:'#ff8a50',s:2});if(m.t>=m.T){m.st='rise';m.t=0;SFX.boom();shake=4}}
    else if(m.st==='rise'){m.h=110*Math.min(1,m.t/.16);if(!m.hit&&ov(hr,{x:m.x-42,y:FLOOR-m.h,w:84,h:m.h})){m.hit=true;hurtH(m.x)}if(m.t>=.16){m.st='up';m.t=0}}
    else if(m.st==='up'){if(m.t>=m.up){m.st='down';m.t=0}}
    else if(m.st==='down'){m.h=110*(1-Math.min(1,m.t/.3));if(m.t>=.3)L.maw=null}
  }
  // swoop
  const w=L.swoop;
  if(w){w.t+=dt;
    if(w.st==='tele'){if(w.t>=.55){w.st='go';w.t=0;w.ox=L.lx;w.oy=L.ly;w.tx=H.x+6;w.ty=H.y+8}}
    else if(w.st==='go'){const k=ease(Math.min(1,w.t/.4));L.lx=lerp(w.ox,w.tx,k);L.ly=lerp(w.oy,w.ty,k);if(!w.hit&&ovC(hr,L.lx,L.ly,11)){w.hit=true;hurtH(L.lx)}if(w.t>=.55){w.st='back';w.t=0;w.bx=L.lx;w.by=L.ly}}
    else{const k=ease(Math.min(1,w.t/.6));L.lx=lerp(w.bx,w.ox,k);L.ly=lerp(w.by,w.oy,k);if(w.t>=.6)L.swoop=null}
  }
  // spores
  if(L.sporeT>0){L.sporeT-=dt;if(L.sporeT<=0){const n=L.phase===3?5:3,ang=Math.atan2(H.y+10-L.ly,H.x+6-L.lx);for(let i=0;i<n;i++){const an=ang+(i-(n-1)/2)*.28,sp=rand(110,140);L.spores.push({x:L.lx,y:L.ly,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:5})}tone(300,.2,'sine',.05,150)}}
  L.spores.forEach(s=>{s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y>FLOOR||s.x<16||s.x>VW-16)s.dead=true;if(!s.dead&&ovC(hr,s.x,s.y,5)){s.dead=true;hurtH(s.x)}});
  L.spores=L.spores.filter(s=>!s.dead&&s.life>0);
  // roots
  L.roots.forEach(r=>{r.t+=dt;if(r.st==='tele'&&r.t>=.55){r.st='up';r.t=0;noise(.12,.08,800)}else if(r.st==='up'){r.h=72*Math.min(1,r.t/.08);if(ov(hr,{x:r.x-9,y:FLOOR-r.h,w:18,h:r.h}))hurtH(r.x);if(r.t>=.5){r.st='down';r.t=0}}else if(r.st==='down'){r.h=72*(1-Math.min(1,r.t/.2));if(r.t>=.2)r.done=true}});
  L.roots=L.roots.filter(r=>!r.done);
  // sweep
  const sw=L.sweep;
  if(sw){sw.t+=dt;if(sw.st==='tele'&&sw.t>=.9){sw.st='go';sw.t=0;noise(.4,.1,600)}else if(sw.st==='go'){sw.len=Math.min(VW-32,sw.len+820*dt);const rx=sw.side<0?16:VW-16-sw.len;if(ov(hr,{x:rx,y:FLOOR-26,w:sw.len,h:26}))hurtH(sw.side<0?0:VW);if(sw.len>=VW-32&&sw.t>.9){sw.st='back';sw.t=0}}else if(sw.st==='back'){sw.len-=1100*dt;if(sw.len<=0)L.sweep=null}}
  // p3 eye
  const e=L.eye;if(L.phase===3){e.open=!H.lamp?Math.min(1,e.open+dt*2.2):Math.max(0,e.open-dt*4)}
  // busy -> idle
  if(L.state==='busy'&&!L.maw&&!L.swoop&&L.sporeT<=0&&!L.roots.length&&!L.sweep){L.state='idle';L.t=0;L.cool=[rand(1.1,1.7),rand(.7,1.2),rand(.6,1.1)][L.phase-1]}
}
function light(x,y,r,a=1){const g=DX.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.55,`rgba(0,0,0,${a*.7})`);g.addColorStop(1,'rgba(0,0,0,0)');DX.fillStyle=g;DX.fillRect(x-r,y-r,r*2,r*2)}
const GLOWS={};
function glow(x,y,r,c){if(ON_PS4){let s=GLOWS[c];if(!s){s=GLOWS[c]=document.createElement('canvas');s.width=s.height=32;const q=s.getContext('2d'),h=q.createRadialGradient(16,16,0,16,16,16);h.addColorStop(0,c);h.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=h;q.fillRect(0,0,32,32)}X.drawImage(s,x-r,y-r,r*2,r*2);return}const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-r,y-r,r*2,r*2)}
function drawHero(H,alpha=1){X.save();X.globalAlpha=alpha;X.translate(H.x+H.w/2,H.y+H.h);X.scale(H.face,1);
  X.fillStyle='#2c6a68';X.beginPath();X.moveTo(-7,0);X.lineTo(7,0);X.lineTo(5,-15);X.lineTo(-5,-15);X.fill();
  X.fillStyle='#173b41';X.beginPath();X.moveTo(-6,-14);X.lineTo(-9,-2);X.lineTo(-3,-12);X.fill();
  X.fillStyle='#f1e9da';X.beginPath();X.arc(1,-18,5,0,TAU);X.fill();
  X.fillStyle='#173b41';X.beginPath();X.arc(0,-19,6,Math.PI*.9,Math.PI*2.05);X.lineTo(-2,-27);X.fill();
  X.fillStyle='#0b1a1c';X.fillRect(3,-19,2,2);
  X.strokeStyle='#d8e2df';X.lineWidth=2;X.beginPath();X.moveTo(4,-9);X.lineTo(13,-4);X.stroke();
  X.restore()}
function draw2d(){
  const H=Hh;X.setTransform(1,0,0,1,0,0);X.fillStyle='#030809';X.fillRect(0,0,c2.width,c2.height);
  let sx=0,sy=0;if(shake>0){sx=rand(-1,1)*shake;sy=rand(-1,1)*shake}
  X.setTransform(s2.s,0,0,s2.s,s2.ox+sx*s2.s,s2.oy+sy*s2.s);cineZoom(L.lx,L.ly);
  X.save();X.beginPath();X.rect(0,0,VW,VH);X.clip();
  X.drawImage(bg,0,0);
  // stalk
  if(L.state!=='dead'||L.t<2){X.strokeStyle='#3a2818';X.lineWidth=5;X.beginPath();X.moveTo(L.bodyX,FLOOR+20);X.bezierCurveTo(L.bodyX,FLOOR-80,L.lx,L.ly+80,L.lx,L.ly+8);X.stroke();X.strokeStyle='#5a3d22';X.lineWidth=2;X.stroke()}
  // p3 eye socket (in wall)
  if(L.phase===3&&L.state!=='dead'){const e=EYES3[L.eye.i],o=L.eye.open;X.fillStyle='#120a06';X.beginPath();X.ellipse(e.x,e.y,22,14,0,0,TAU);X.fill();if(o>.05){X.fillStyle='#f1e9da';X.beginPath();X.ellipse(e.x,e.y,17,11*o,0,0,TAU);X.fill();X.fillStyle=L.flash>0?'#fff':'#ff6b4a';X.beginPath();X.ellipse(e.x,e.y,7,9*o,0,0,TAU);X.fill();X.fillStyle='#120a06';X.fillRect(e.x-1.5,e.y-8*o,3,16*o)}else{X.strokeStyle='#2a1a10';X.lineWidth=2;X.beginPath();X.moveTo(e.x-16,e.y);X.quadraticCurveTo(e.x,e.y+6,e.x+16,e.y);X.stroke()}}
  // maw
  const m=L.maw;
  if(m&&m.h>0){const top=FLOOR-m.h;X.fillStyle=L.flash>0?'#7a4a30':'#3a2416';X.beginPath();X.moveTo(m.x-46,FLOOR);X.lineTo(m.x-40,top+20);X.quadraticCurveTo(m.x-50,top-18,m.x-26,top-30);X.lineTo(m.x-14,top+8);X.lineTo(m.x+14,top+8);X.lineTo(m.x+26,top-30);X.quadraticCurveTo(m.x+50,top-18,m.x+40,top+20);X.lineTo(m.x+46,FLOOR);X.fill();
    X.fillStyle='#f1e9da';for(let i=-3;i<=3;i++){X.beginPath();X.moveTo(m.x+i*9-4,top+8);X.lineTo(m.x+i*9,top+20);X.lineTo(m.x+i*9+4,top+8);X.fill()}
    X.strokeStyle='#24150c';X.lineWidth=3;for(let i=0;i<4;i++){X.beginPath();X.moveTo(m.x-30+i*20,FLOOR);X.quadraticCurveTo(m.x-34+i*20,top+60,m.x-24+i*16,top+40);X.stroke()}
    const ey=top+34;if(L.phase<3&&m.st==='up'){X.fillStyle='#f1e9da';X.beginPath();X.ellipse(m.x,ey,13,9,0,0,TAU);X.fill();X.fillStyle=L.flash>0?'#fff':'#ff6b4a';X.beginPath();X.arc(m.x,ey,6,0,TAU);X.fill();X.fillStyle='#120a06';X.fillRect(m.x-1.5,ey-6,3,12)}else{X.strokeStyle='#120a06';X.beginPath();X.moveTo(m.x-12,ey);X.lineTo(m.x+12,ey);X.stroke()}}
  if(m&&m.st==='tele'){const k=m.t/m.T;X.fillStyle=`rgba(255,107,74,${.25+k*.5})`;X.beginPath();X.ellipse(m.x,FLOOR+2,46*k+10,6,0,0,TAU);X.fill()}
  // roots
  L.roots.forEach(r=>{if(r.st==='tele'&&r.t>0){X.fillStyle=`rgba(255,140,80,${.3+.5*r.t/.55})`;X.fillRect(r.x-8,FLOOR-2,16,4)}if(r.h>0){X.fillStyle='#4a3020';X.beginPath();X.moveTo(r.x-10,FLOOR);X.lineTo(r.x,FLOOR-r.h);X.lineTo(r.x+10,FLOOR);X.fill();X.fillStyle='#f1e9da';X.beginPath();X.moveTo(r.x-2,FLOOR-r.h+8);X.lineTo(r.x,FLOOR-r.h);X.lineTo(r.x+2,FLOOR-r.h+8);X.fill()}});
  // sweep
  const sw=L.sweep;if(sw){if(sw.st==='tele'){const k=sw.t/.9;X.fillStyle=`rgba(255,107,74,${.2+.6*k})`;X.fillRect(sw.side<0?16:VW-22,FLOOR-30,6,30)}if(sw.len>0){const rx=sw.side<0?16:VW-16-sw.len;X.fillStyle='#4a3020';X.fillRect(rx,FLOOR-24,sw.len,22);X.fillStyle='#5f3e28';for(let x=rx;x<rx+sw.len;x+=18)X.fillRect(x,FLOOR-20,10,3);X.fillStyle='#f1e9da';const tip=sw.side<0?rx+sw.len:rx;X.beginPath();X.moveTo(tip,FLOOR-24);X.lineTo(tip+(sw.side<0?14:-14),FLOOR-13);X.lineTo(tip,FLOOR-2);X.fill()}}
  // hero
  ghosts.forEach(g=>drawHero({...H,x:g.x,y:g.y,face:g.face},g.life*2));
  if(!(H.inv>0&&Math.floor(H.t*20)%2))drawHero(H);
  if(H.hb&&H.atk>.05){const b=H.hb;X.strokeStyle='rgba(241,233,218,.9)';X.lineWidth=3;X.beginPath();if(H.dir==='side'){const cx=H.face>0?b.x:b.x+b.w;X.arc(cx,b.y+b.h/2,b.w-4,H.face>0?-1:Math.PI-1,H.face>0?1:Math.PI+1)}else if(H.dir==='up')X.arc(b.x+b.w/2,b.y+b.h,b.h-4,Math.PI+.4,TAU-.4);else X.arc(b.x+b.w/2,b.y,b.h-4,.4,Math.PI-.4);X.stroke()}
  // darkness
  const dark=[.82,.88,.95][L.phase-1];
  DX.globalCompositeOperation='source-over';DX.clearRect(0,0,VW,VH);DX.fillStyle=`rgba(3,8,10,${L.state==='dead'?Math.max(.3,dark-L.t*.2):dark})`;DX.fillRect(0,0,VW,VH);DX.globalCompositeOperation='destination-out';
  light(H.x+6,H.y+10,H.lamp?135:34);flares.forEach(f=>light(f.x,f.y,70,.9));
  if(L.state!=='dead'||L.t<1.5)light(L.lx,L.ly,L.phase===3?95:120);
  L.spores.forEach(s=>light(s.x,s.y,38,.8));
  if(m&&m.st==='tele')light(m.x,FLOOR,70,.8);if(m&&m.h>0)light(m.x,FLOOR-m.h+34,L.phase<3?70:30,.7);
  L.roots.forEach(r=>{if(r.st==='tele'&&r.t>0)light(r.x,FLOOR,40,.6)});
  if(sw&&sw.st==='tele')light(sw.side<0?20:VW-20,FLOOR-15,70,.7);
  if(L.phase===3&&L.eye.open>.05){const e=EYES3[L.eye.i];light(e.x,e.y,90*L.eye.open,1)}
  parts.forEach(p=>light(p.x,p.y,14,.5));
  X.drawImage(dk,0,0);
  // emissive layer
  X.globalCompositeOperation='lighter';
  if(L.state!=='dead'||L.t<1.5){const sw2=L.swoop&&L.swoop.st==='tele',ch=L.sporeT>0;glow(L.lx,L.ly,(sw2||ch)?34+Math.sin(L.t*40)*6:24,sw2||ch?'rgba(255,190,90,.9)':'rgba(243,211,107,.7)')}
  if(H.lamp&&!H.dead)glow(H.x+6-H.face*6,H.y+16,10,'rgba(243,211,107,.6)');
  L.spores.forEach(s=>glow(s.x,s.y,10,'rgba(159,245,224,.9)'));
  if(L.phase===3&&L.eye.open>.3){const e=EYES3[L.eye.i];glow(e.x,e.y,40*L.eye.open,'rgba(255,107,74,.5)')}
  flares.forEach(f=>glow(f.x,f.y,16,'rgba(255,170,80,.9)'));if(has('shard')&&!H.dead){const s=shardPos(H);glow(s.x,s.y,10,'rgba(140,190,255,.9)')}parts.forEach(p=>{X.fillStyle=p.c;X.globalAlpha=1-p.t/p.life;X.fillRect(p.x,p.y,p.s,p.s)});X.globalAlpha=1;
  X.globalCompositeOperation='source-over';
  if(L.state!=='dead'||L.t<1.5){X.fillStyle=L.flash>0?'#fff':'#ffe9a8';X.beginPath();X.arc(L.lx,L.ly,7,0,TAU);X.fill()}
  X.restore();
}


let flares=[];
function renderMasks(hp,max){const mk=$('masks');if(mk.childElementCount!==max)mk.innerHTML='<b></b>'.repeat(max);[...mk.children].forEach((b,i)=>b.className=i<hp?'':'off')}
function cineZoom(cx,cy){if(cineT<=0)return;const z=1+.14*Math.min(1,cineT,3-cineT);X.translate(cx,cy);X.scale(z,z);X.translate(-cx,-cy)}
const shardPos=H=>{const t=performance.now()/1000*3.4;return{x:H.x+6+Math.cos(t)*24,y:H.y+10+Math.sin(t)*24}};
function metroTargets(){const o=[];if(L.state==='dead')return o;if(L.phase<3)o.push({x:L.lx,y:L.ly,r:13,hit:d=>{hitL(d,L.lx,L.ly);L.flinch=.4}});const m=L.maw;if(m&&m.st==='up'&&L.phase<3)o.push({x:m.x,y:FLOOR-m.h+34,r:14,hit:d=>hitL(d*2,m.x,FLOOR-m.h+34)});if(L.phase===3&&L.eye.open>.6){const e=EYES3[L.eye.i];o.push({x:e.x,y:e.y,r:16,hit:d=>hitL(d*2,e.x,e.y)})}return o}
function metroSkill(id){const H=Hh,cx=H.x+6,cy=H.y+10;
  if(id==='cinder'){SFX.boom();shake=4;puff(cx,cy,'#ff8a50',30,220);L.spores.forEach(s=>{if(Math.hypot(s.x-cx,s.y-cy)<80)s.dead=true});metroTargets().forEach(o=>{if(Math.hypot(o.x-cx,o.y-cy)<80+o.r)o.hit(3)})}
  if(id==='riposte'){H.parry=.65;tone(1600,.25,'sine',.05,2200);puff(cx,cy,'#aec4ff',8,60)}
  if(id==='flare'){flares.push({x:cx,y:cy,vx:H.face*200,vy:-120,t:0});tone(500,.3,'triangle',.05,900)}}
function updateMetroExtras(dt){const H=Hh;
  flares=flares.filter(f=>{f.t+=dt;const tg=metroTargets()[0];if(tg){const a=Math.atan2(tg.y-f.y,tg.x-f.x);f.vx=lerp(f.vx,Math.cos(a)*260,dt*3);f.vy=lerp(f.vy,Math.sin(a)*260,dt*3);if(Math.hypot(tg.x-f.x,tg.y-f.y)<tg.r+4){tg.hit(2);SFX.boom();puff(f.x,f.y,'#ffb060',14);return false}}else f.vy+=200*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(Math.random()<.5)parts.push({x:f.x,y:f.y,vx:rand(-20,20),vy:rand(-40,0),life:.3,t:0,c:'#ffb060',s:2});return f.t<4&&f.y<FLOOR});
  if(has('shard')&&!H.dead){H.shardT-=dt;const s=shardPos(H);L.spores.forEach(sp=>{if(!sp.dead&&Math.hypot(sp.x-s.x,sp.y-s.y)<9){sp.dead=true;puff(sp.x,sp.y,'#9ff5e0',5)}});if(H.shardT<=0)metroTargets().forEach(o=>{if(Math.hypot(o.x-s.x,o.y-s.y)<o.r+6){H.shardT=.5;o.hit(.5)}})}
  $('lamp').textContent=(H.lamp?'Lantern lit':'Lantern doused')+(ward?' · Ward':'');}
