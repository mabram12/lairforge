/* ---------- TIDEBELL REEF (rhythm) ---------- */
let RY,RB;
const LANES=[200,320,440],LY=300;
const NOTES=[392,440,523,587,659,784,880];
const RBG=document.createElement('canvas');RBG.width=VW;RBG.height=VH;
{const b=RBG.getContext('2d'),g=b.createLinearGradient(0,0,0,VH);g.addColorStop(0,'#0a3a48');g.addColorStop(.55,'#062530');g.addColorStop(1,'#03141a');b.fillStyle=g;b.fillRect(0,0,VW,VH);
 for(let i=0;i<30;i++){b.fillStyle=`rgba(10,30,35,${rand(.4,.8)})`;b.beginPath();const x=rand(0,VW);b.moveTo(x-rand(10,30),VH);b.quadraticCurveTo(x+rand(-20,20),VH-rand(40,120),x+rand(10,30),VH);b.fill()}
 b.fillStyle='rgba(241,233,218,.05)';for(let i=0;i<5;i++){b.beginPath();const x=rand(100,540);b.moveTo(x-20,0);b.lineTo(x+20,0);b.lineTo(x+rand(60,140),VH);b.lineTo(x-rand(10,60),VH);b.fill()}}
function resetRhythm(){fightStart();const mh=has('vigor')?6:5;
  RY={lane:1,lx:320,hp:mh,maxHp:mh,inv:0,stun:0,combo:0,best:0,judge:'',jT:0,lastStrike:-9,parry:0,dead:false,axisLock:false,shardBeat:0};
  RB={hp:260,max:260,trail:260,phase:1,state:'intro',t:0,time:-1.6,beat:-1,waves:[],flash:0,dealt:0,mouth:0,rise:0,lastLane:-1,half:-1};
  parts=[];flares=[];
  $('bname').textContent='Choir Leviathan';$('bmk1').style.left='66%';$('bmk2').style.left='33%';$('bmk1').style.display=$('bmk2').style.display='block';
  banner('Tidebell Reef','Strike on the beat. Step out of the tide.',2.6);
}
const bpm=()=>[92,104,116][RB.phase-1],spb=()=>60/bpm();
function hurtR(){if(RY.inv>0||RY.dead)return;
  if(RY.parry>0){RY.parry=0;RY.inv=.5;banner('Riposte','',1);SFX.clink();hitRB(10);return}
  if(useWard()){RY.inv=.8;return}
  RY.hp--;RY.inv=.9;RY.combo=0;SFX.hurt();hurtFlash();shake=5;hitstop=.06;
  if(RY.hp<=0){RY.dead=true;loseFight('Drowned in the chorus','The Leviathan sinks below the bells.',RB.dealt/RB.max)}}
function hitRB(d){if(RB.state!=='fight')return;d*=dmgMul();d=Math.min(d,RB.hp);RB.hp-=d;RB.dealt+=d;RB.flash=.1;
  for(let i=0;i<8;i++)parts.push({x:320+rand(-30,30),y:120+rand(-20,20),vx:rand(-90,90),vy:rand(-90,30),life:.5,t:0,c:'#f3d36b',s:3});
  const th=[.66,.33][RB.phase-1];if(th&&RB.hp<=RB.max*th){RB.state='trans';RB.t=0;RB.waves=[];cine(RB.phase===1?'The choir swells':'The Leviathan rises',RB.phase===1?'Phase two · double tides':'Final phase · the tide sweeps',2.8)}
  if(RB.hp<=0){RB.hp=0;RB.state='dead';RB.t=0;RB.waves=[];SFX.boom();winFight('The Choir falls silent')}}
function scheduleWaves(b){const p=RB.phase;
  const free=()=>{let l;do l=Math.floor(Math.random()*3);while(l===RB.lastLane&&Math.random()<.6);RB.lastLane=l;return l};
  if(p===1){if(b%2===0)RB.waves.push({lanes:[free()],at:b+2})}
  else if(p===2){if(b%2===0){const safe=free();RB.waves.push({lanes:[0,1,2].filter(l=>l!==safe),at:b+2})}else if(Math.random()<.5)RB.waves.push({lanes:[free()],at:b+2.5})}
  else{if(b%4===0){const dir=Math.random()<.5?1:-1;[0,1,2].forEach((k,i)=>RB.waves.push({lanes:[dir>0?k:2-k],at:b+2+i*.5}))}else if(b%4===2){const safe=free();RB.waves.push({lanes:[0,1,2].filter(l=>l!==safe),at:b+2})}}}
function rhythmSkill(id){if(id==='cinder'){SFX.boom();shake=4;hitRB(12);for(let i=0;i<30;i++)parts.push({x:RY.lx,y:LY,vx:rand(-200,200),vy:rand(-260,-40),life:.6,t:0,c:'#ff8a50',s:3})}
  if(id==='riposte'){RY.parry=.7;tone(1600,.25,'sine',.05,2200)}
  if(id==='flare'){flares.push({x:RY.lx,y:LY,vx:0,vy:-260,t:0});tone(500,.3,'triangle',.05,900)}}
function updateRhythm(dt){
  const a=axis();RB.t+=dt;RY.inv-=dt;RY.stun-=dt;RY.parry-=dt;RY.jT-=dt;RB.flash-=dt;RB.mouth=Math.max(0,RB.mouth-dt*4);
  if(!RY.dead)trySkill(dt,rhythmSkill);
  if(RB.state==='intro'&&RB.t>1.6){RB.state='fight';RB.t=0}
  if(RB.state==='trans'&&RB.t>2.8){RB.phase++;RB.state='fight';RB.t=0;RB.time=-spb()*1.5;RB.beat=-2;RB.half=-2}
  // lanes
  if(!RY.dead){if(Math.abs(a.x)>.5){if(!RY.axisLock){RY.axisLock=true;RY.lane=clamp(RY.lane+Math.sign(a.x),0,2);tone(300+RY.lane*80,.05,'sine',.03)}}else RY.axisLock=false}
  if(!RY.dead){if(tTap.left)RY.lane=Math.max(0,RY.lane-1);if(tTap.right)RY.lane=Math.min(2,RY.lane+1)}
  RY.lx=lerp(RY.lx,LANES[RY.lane],Math.min(1,dt*22));
  if(RB.state==='fight'){
    RB.time+=dt;const sb=spb(),bt=RB.time/sb,b=Math.floor(bt),hb=Math.floor(bt*2);
    if(b>RB.beat){RB.beat=b;if(b>=0){tone(58,.18,'sine',.16,38);if(b%2===0){const n=NOTES[(b*3+RB.phase)%NOTES.length];tone(n,.6,'triangle',.05);tone(n*1.5,.4,'sine',.025)}RB.mouth=1;scheduleWaves(b);
      if(has('shard')&&b%2===0)hitRB(1)}}
    if(hb>RB.half){RB.half=hb;if(hb%2===1)noise(.04,.03,7000)}
    RB.waves.forEach(w=>{if(!w.done&&bt>=w.at){w.done=true;w.t=0;noise(.3,.12,900);tone(110,.3,'sawtooth',.05,60);if(w.lanes.includes(RY.lane))hurtR()}if(w.done)w.t+=dt});
    RB.waves=RB.waves.filter(w=>!w.done||w.t<.45);
    // strike
    if(tap('attack')&&!RY.dead&&RY.stun<=0){const nb=Math.round(bt),err=Math.abs(bt-nb)*sb;
      if(nb===RY.lastStrike){}else if(err<.075){RY.lastStrike=nb;RY.combo++;RY.judge='Perfect';RY.jT=.5;hitRB(3*(1+Math.min(RY.combo,20)/20));tone(1046,.12,'triangle',.06)}
      else if(err<.15){RY.lastStrike=nb;RY.combo++;RY.judge='Good';RY.jT=.5;hitRB(2*(1+Math.min(RY.combo,20)/20));tone(784,.1,'triangle',.05)}
      else{RY.combo=0;RY.judge='Off beat';RY.jT=.5;RY.stun=.25;tone(200,.1,'square',.03)}
      RY.best=Math.max(RY.best,RY.combo)}
  }
  flares=flares.filter(f=>{f.t+=dt;f.y+=f.vy*dt;f.x=lerp(f.x,320,dt*3);parts.push({x:f.x,y:f.y,vx:rand(-20,20),vy:rand(0,30),life:.3,t:0,c:'#ffb060',s:2});if(f.y<140){hitRB(10);SFX.boom();return false}return true});
  parts=parts.filter(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.t<p.life});
  renderMasks(RY.hp,RY.maxHp);$('lamp').textContent=[RY.combo>1?'Combo '+RY.combo:'',ward?'Ward':''].filter(Boolean).join(' · ');
  setBar('bhp',RB.hp/RB.max);RB.trail=lerp(RB.trail,RB.hp,Math.min(1,dt*1.6));setBar('btrail',RB.trail/RB.max);
}
function laneQuad(l,top,bot){const xb=LANES[l],xt=320+(xb-320)*.35,wb=56,wt=20;return[[xt-wt,top],[xt+wt,top],[xb+wb,bot],[xb-wb,bot]]}
function poly(pts){X.beginPath();pts.forEach(([x,y],i)=>i?X.lineTo(x,y):X.moveTo(x,y));X.closePath()}
function drawRhythm(){
  X.setTransform(1,0,0,1,0,0);X.fillStyle='#02090c';X.fillRect(0,0,c2.width,c2.height);
  let sx=shake>0?rand(-1,1)*shake:0,sy=shake>0?rand(-1,1)*shake:0;X.setTransform(s2.s,0,0,s2.s,s2.ox+sx*s2.s,s2.oy+sy*s2.s);cineZoom(320,120);
  X.save();X.beginPath();X.rect(0,0,VW,VH);X.clip();X.drawImage(RBG,0,0);
  const sb=spb(),bt=RB.time/sb,ph=bt-Math.floor(bt),tt=performance.now()/1000;
  // leviathan
  if(RB.state!=='dead'||RB.t<1.2){const rise=RB.state==='trans'?Math.min(1,RB.t/1.4)*20:0,hy=120-rise-RB.phase*6,m=RB.mouth;
    X.strokeStyle='#0d4a52';X.lineCap='round';for(let k=0;k<3;k++){X.lineWidth=26-k*6;X.beginPath();for(let x=-40;x<=680;x+=20){const y=hy+40+k*30+Math.sin(x*.012+tt*1.2+k)*18;x===-40?X.moveTo(x,y):X.lineTo(x,y)}X.stroke()}
    X.fillStyle=RB.flash>0?'#5fd0c0':'#0f5a5e';X.beginPath();X.ellipse(320,hy,92,56,0,0,TAU);X.fill();
    X.fillStyle='#0b3f45';X.beginPath();X.moveTo(240,hy+10);X.quadraticCurveTo(320,hy+60+m*36,400,hy+10);X.quadraticCurveTo(320,hy+30,240,hy+10);X.fill();
    X.fillStyle='#f3d36b';X.beginPath();X.moveTo(262,hy+18);X.quadraticCurveTo(320,hy+50+m*36,378,hy+18);X.quadraticCurveTo(320,hy+30+m*20,262,hy+18);X.globalAlpha=.25+m*.6;X.fill();X.globalAlpha=1;
    for(let k=-4;k<=4;k++){X.fillStyle='#f1e9da';X.beginPath();X.moveTo(320+k*14-4,hy+16);X.lineTo(320+k*14,hy+26+m*8);X.lineTo(320+k*14+4,hy+16);X.fill()}
    [[-40,-14],[40,-14]].forEach(([dx,dy])=>{glow(320+dx,hy+dy,16,'rgba(243,211,107,.6)');X.fillStyle='#fff3c0';X.beginPath();X.ellipse(320+dx,hy+dy,7,4,0,0,TAU);X.fill()});
    for(let k=0;k<5;k++){X.fillStyle='#c9a64e';X.beginPath();X.arc(260+k*30,hy-46+Math.abs(k-2)*8,6,0,TAU);X.fill()}}
  // lanes
  [0,1,2].forEach(l=>{poly(laneQuad(l,170,VH));X.fillStyle=l===RY.lane?'rgba(95,208,192,.14)':'rgba(95,208,192,.06)';X.fill()});
  // waves (warning then crash)
  RB.waves.forEach(w=>{w.lanes.forEach(l=>{if(!w.done){const k=clamp(1-(w.at-bt)/2,0,1);poly(laneQuad(l,170,VH));X.fillStyle=`rgba(255,107,74,${.08+.3*k})`;X.fill();const left=Math.ceil(w.at-bt);X.fillStyle='rgba(255,220,200,.9)';X.font='700 16px Karla,sans-serif';X.textAlign='center';X.fillText(left>0?String(left):'',LANES[l],LY-40)}
    else{const k=w.t/.45;poly(laneQuad(l,170+k*40,VH));X.fillStyle=`rgba(159,245,224,${.75*(1-k)})`;X.fill();for(let i=0;i<2;i++)parts.push({x:LANES[l]+rand(-50,50),y:LY+rand(-30,20),vx:rand(-60,60),vy:rand(-120,-20),life:.4,t:0,c:'#c8fff2',s:2})}})});
  // hit line + beat ring
  X.strokeStyle='rgba(241,233,218,.25)';X.lineWidth=2;X.beginPath();X.moveTo(130,LY+22);X.lineTo(510,LY+22);X.stroke();
  if(RB.state==='fight'){const r=12+(1-ph)*30;X.strokeStyle=`rgba(243,211,107,${.25+ph*.6})`;X.lineWidth=2;X.beginPath();X.arc(RY.lx,LY,r,0,TAU);X.stroke();X.strokeStyle='rgba(243,211,107,.9)';X.beginPath();X.arc(RY.lx,LY,12,0,TAU);X.stroke()}
  // player
  if(!RY.dead&&!(RY.inv>0&&Math.floor(tt*20)%2)){X.save();X.translate(RY.lx,LY);if(RY.parry>0)glow(0,0,24,'rgba(174,196,255,.5)');X.fillStyle='#2c6a68';X.beginPath();X.moveTo(-8,10);X.lineTo(8,10);X.lineTo(5,-6);X.lineTo(-5,-6);X.fill();X.fillStyle='#f1e9da';X.beginPath();X.arc(0,-10,5,0,TAU);X.fill();X.fillStyle='#173b41';X.beginPath();X.arc(0,-11,6,Math.PI,TAU);X.fill();X.restore()}
  X.globalCompositeOperation='lighter';flares.forEach(f=>glow(f.x,f.y,14,'rgba(255,170,80,.9)'));parts.forEach(p=>{X.globalAlpha=1-p.t/p.life;X.fillStyle=p.c;X.fillRect(p.x,p.y,p.s,p.s)});X.globalAlpha=1;X.globalCompositeOperation='source-over';
  if(RY.jT>0){X.globalAlpha=Math.min(1,RY.jT*3);X.fillStyle=RY.judge==='Perfect'?'#f3d36b':RY.judge==='Good'?'#9ff5e0':'#ff8a70';X.font='700 18px Grenze,serif';X.textAlign='center';X.fillText(RY.judge+(RY.combo>1?' ×'+RY.combo:''),RY.lx,LY-52);X.globalAlpha=1}
  X.restore();
}
