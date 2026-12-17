/* ---------- ORRERY SPIRE (bullet hell) ---------- */
let O,OB,bul=[],pbul=[];
const OBG=document.createElement('canvas');OBG.width=VW;OBG.height=VH;
{const b=OBG.getContext('2d'),g=b.createRadialGradient(320,120,20,320,180,420);g.addColorStop(0,'#1c2550');g.addColorStop(1,'#060814');b.fillStyle=g;b.fillRect(0,0,VW,VH);
 for(let i=0;i<220;i++){b.fillStyle=`rgba(255,255,255,${rand(.15,.8)})`;const s=Math.random()<.1?2:1;b.fillRect(rand(0,VW),rand(0,VH),s,s)}
 b.strokeStyle='rgba(201,166,78,.18)';b.lineWidth=1;[90,150,220,300].forEach(r=>{b.beginPath();b.ellipse(320,120,r,r*.42,0,0,TAU);b.stroke()});
 b.strokeStyle='rgba(201,166,78,.1)';for(let i=0;i<24;i++){const a=i/24*TAU;b.beginPath();b.moveTo(320+Math.cos(a)*300,120+Math.sin(a)*126);b.lineTo(320+Math.cos(a)*316,120+Math.sin(a)*133);b.stroke()}}
function resetOrrery(){fightStart();const mh=has('vigor')?6:5;
  O={x:320,y:300,hp:mh,maxHp:mh,inv:0,blink:0,blinkCd:0,fireT:0,dead:false,t:0,shardT:0,parry:0,bx:0,by:0};
  OB={x:320,y:110,hp:320,max:320,trail:320,phase:1,state:'intro',t:0,pat:null,ang:0,flash:0,dealt:0,beams:[],spin:0,mt:0};
  bul=[];pbul=[];parts=[];flares=[];
  $('bname').textContent='Orrery Tyrant';$('bmk1').style.left='66%';$('bmk2').style.left='33%';$('bmk1').style.display=$('bmk2').style.display='block';
  banner('Orrery Spire','The Tyrant winds its heavens',2.4);
}
const shoot=(x,y,a,sp,o={})=>bul.push(Object.assign({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:4,c:'#9fc3ff',life:12},o));
const aimA=()=>Math.atan2(O.y-OB.y,O.x-OB.x);
const PATS={
  spiral:{dur:3,step:.07,fn:(p,i)=>{for(let k=0;k<4;k++)shoot(OB.x,OB.y,OB.ang+k*TAU/4,115+OB.phase*15);OB.ang+=.19}},
  fan:{dur:2.6,step:.55,fn:()=>{const a=aimA(),n=OB.phase>1?9:7;for(let k=0;k<n;k++)shoot(OB.x,OB.y,a+(k-(n-1)/2)*.13,150,{c:'#ffd27a',r:4})}},
  orbit:{dur:2.4,step:9,fn:()=>{for(let k=0;k<14;k++)bul.push({ox:OB.x,oy:OB.y,a:k/14*TAU,rad:20,orbit:1.1,x:OB.x,y:OB.y,vx:0,vy:0,r:6,c:'#c9a64e',life:12})}},
  twin:{dur:2.6,step:.08,fn:()=>{for(let k=0;k<3;k++){shoot(OB.x,OB.y,OB.ang+k*TAU/3,125);shoot(OB.x,OB.y,-OB.ang+k*TAU/3,125,{c:'#ff9ad0'})}OB.ang+=.17}},
  rings:{dur:3.2,step:.8,fn:()=>{const gap=aimA()+rand(-.6,.6);for(let k=0;k<30;k++){const a=k/30*TAU;if(Math.abs(angDiff(a,gap))<.32)continue;shoot(OB.x,OB.y,a,120,{c:'#b7a6ff'})}}},
  planets:{dur:5,step:9,fn:()=>{for(let k=0;k<3;k++)bul.push({x:OB.x,y:OB.y,vx:Math.cos(k*2.1+.5)*90,vy:Math.abs(Math.sin(k*2.1+.5))*90+30,r:13,c:'#ff8a60',life:6,planet:1,shed:0})}},
  hands:{dur:4.2,step:9,fn:()=>{OB.beams=[{a:aimA()+.9,t:0,w:0},{a:aimA()-.9+Math.PI,t:0,w:0}]}},
  storm:{dur:3,step:.06,fn:()=>{shoot(rand(20,620),-6,H2+rand(-.15,.15),rand(120,170),{c:'#d6e4ff',r:3});if(Math.random()<.2)shoot(OB.x,OB.y,aimA(),190,{c:'#ffd27a'})}}};
const OPOOL=[['spiral','fan','orbit'],['twin','rings','planets','fan','orbit'],['hands','storm','twin','rings','planets']];
function hurtO(){if(O.inv>0||O.blink>0||O.dead)return;
  if(O.parry>0){O.parry=0;O.inv=.8;banner('Riposte','',1);SFX.clink();hitOB(12);clearNear(O.x,O.y,90);return}
  if(useWard()){O.inv=1;clearNear(O.x,O.y,60);return}
  O.hp--;O.inv=1.6;SFX.hurt();hurtFlash();shake=5;hitstop=.08;clearNear(O.x,O.y,60);
  if(O.hp<=0){O.dead=true;loseFight('Ground in the gears','The Orrery Tyrant resets its heavens.',OB.dealt/OB.max)}}
function clearNear(x,y,r){bul=bul.filter(b=>{if(Math.hypot(b.x-x,b.y-y)<r+b.r){parts.push({x:b.x,y:b.y,vx:rand(-40,40),vy:rand(-40,40),life:.3,t:0,c:b.c,s:2});return false}return true})}
function hitOB(d){if(OB.state!=='fight')return;d*=dmgMul();d=Math.min(d,OB.hp);OB.hp-=d;OB.dealt+=d;OB.flash=.06;
  if(Math.random()<.3)tone(700,.04,'square',.02,500);
  const th=[.66,.33][OB.phase-1];if(th&&OB.hp<=OB.max*th){OB.state='trans';OB.t=0;OB.pat=null;OB.beams=[];clearNear(320,180,900);SFX.boom();shake=6;
    cine(OB.phase===1?'The Tyrant quickens':'Midnight strikes',OB.phase===1?'Phase two · twin heavens':'Final phase · the hands of the clock',2.8)}
  if(OB.hp<=0){OB.hp=0;OB.state='dead';OB.t=0;bul=[];OB.beams=[];SFX.boom();shake=8;for(let i=0;i<60;i++)parts.push({x:OB.x,y:OB.y,vx:rand(-260,260),vy:rand(-260,260),life:rand(.5,1.4),t:0,c:pick(['#ffd27a','#9fc3ff','#c9a64e']),s:rand(2,4)});winFight('The Orrery Tyrant shatters')}}
function orrerySkill(id){
  if(id==='cinder'){SFX.boom();shake=4;clearNear(O.x,O.y,120);for(let i=0;i<30;i++)parts.push({x:O.x,y:O.y,vx:rand(-220,220),vy:rand(-220,220),life:.5,t:0,c:'#ff8a50',s:3});if(Math.hypot(OB.x-O.x,OB.y-O.y)<160)hitOB(14)}
  if(id==='riposte'){O.parry=.65;tone(1600,.25,'sine',.05,2200)}
  if(id==='flare'){flares.push({x:O.x,y:O.y,vx:0,vy:-200,t:0});tone(500,.3,'triangle',.05,900)}}
function updateOrrery(dt){
  const a=axis();O.t+=dt;OB.t+=dt;O.inv-=dt;O.blinkCd-=dt;O.parry-=dt;OB.flash-=dt;
  if(!O.dead)trySkill(dt,orrerySkill);
  if(!O.dead){
    if(O.blink>0){O.blink-=dt;O.x+=O.bx*dt;O.y+=O.by*dt}
    else{const sp=held('focus')?95:200;O.x+=a.x*sp*dt;O.y-=a.y*sp*dt;
      if((tap('jump')||tTap.dash)&&O.blinkCd<=0){const l=Math.hypot(a.x,a.y)||1;O.blink=has('ghost')?.22:.15;O.bx=(a.x/l||0)*520;O.by=(-a.y/l||-1)*520;O.blinkCd=.9;SFX.dash()}}
    O.x=clamp(O.x,14,VW-14);O.y=clamp(O.y,40,VH-10);
    O.fireT-=dt;if((held('attack')||isTouch)&&O.fireT<=0&&OB.state!=='dead'){O.fireT=.09;const f=held('focus');pbul.push({x:O.x,y:O.y-8,vx:0,vy:-560});if(!f){pbul.push({x:O.x-6,y:O.y-6,vx:-60,vy:-540});pbul.push({x:O.x+6,y:O.y-6,vx:60,vy:-540})}}
  }
  // boss motion
  if(OB.state!=='dead'){OB.mt+=dt*(.4+OB.phase*.1);OB.x=320+Math.sin(OB.mt)*(OB.phase>2?90:140);OB.y=105+Math.sin(OB.mt*1.7)*18;OB.spin+=dt*(OB.state==='trans'?6:1+OB.phase*.5)}
  if(OB.state==='intro'&&OB.t>1.6){OB.state='fight';OB.t=0}
  if(OB.state==='trans'&&OB.t>2.8){OB.phase++;OB.state='fight';OB.t=0}
  if(OB.state==='fight'){
    if(!OB.pat||OB.pat.t>=OB.pat.d.dur){const pool=OPOOL[OB.phase-1];let n;do n=pick(pool);while(OB.pat&&n===OB.pat.name&&pool.length>1);OB.pat={name:n,d:PATS[n],t:0,next:0};if(n==='hands'||n==='planets')SFX.warn()}
    const p=OB.pat;p.t+=dt;while(p.t>=p.next&&p.next<p.d.dur){p.d.fn(p);p.next+=p.d.step}
    if(p.name==='hands'&&p.t>1&&Math.random()<dt*8)shoot(OB.x,OB.y,OB.ang+=.4,100,{c:'#9fc3ff'});
  }
  // beams
  OB.beams.forEach(b=>{b.t+=dt;b.w=b.t<.9?1:(b.t<3.8?16:Math.max(0,16-(b.t-3.8)*60));if(b.t>.9)b.a+=dt*(OB.phase>2?.55:.4);if(b.t>.9&&b.w>2){const dx=O.x-OB.x,dy=O.y-OB.y,ca=Math.cos(b.a),sa=Math.sin(b.a),al=dx*ca+dy*sa,pd=Math.abs(-dx*sa+dy*ca);if(al>0&&pd<b.w/2+3)hurtO()}});
  OB.beams=OB.beams.filter(b=>b.t<4.1);
  // bullets
  const sh=has('shard')&&!O.dead?{x:O.x+Math.cos(O.t*3.4)*26,y:O.y+Math.sin(O.t*3.4)*26}:null;
  bul.forEach(b=>{if(b.orbit){b.orbit-=dt;b.rad+=dt*45;b.a+=dt*1.6;b.x=OB.x+Math.cos(b.a)*b.rad;b.y=OB.y+Math.sin(b.a)*b.rad;if(b.orbit<=0){b.vx=Math.cos(b.a)*140;b.vy=Math.sin(b.a)*140;b.orbit=0}}
    else{b.x+=b.vx*dt;b.y+=b.vy*dt}
    if(b.planet){if(b.x<b.r||b.x>VW-b.r)b.vx*=-1;if(b.y<b.r||b.y>VH-b.r)b.vy*=-1;b.shed-=dt;if(b.shed<=0){b.shed=.5;for(let k=0;k<4;k++)shoot(b.x,b.y,k*H2+O.t,90,{c:'#ffb090',r:3,life:5})}}
    b.life-=dt;if(!O.dead&&Math.hypot(b.x-O.x,b.y-O.y)<b.r+3){hurtO();b.life=0}
    if(sh&&!b.planet&&Math.hypot(b.x-sh.x,b.y-sh.y)<b.r+5)b.life=0});
  bul=bul.filter(b=>b.life>0&&b.x>-30&&b.x<VW+30&&b.y>-30&&b.y<VH+30);
  pbul.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;if(OB.state==='fight'&&Math.hypot(b.x-OB.x,b.y-OB.y)<34){b.dead=true;hitOB(1);if(Math.random()<.3)parts.push({x:b.x,y:b.y,vx:rand(-60,60),vy:rand(-60,20),life:.25,t:0,c:'#fff',s:2})}});
  pbul=pbul.filter(b=>!b.dead&&b.y>-10);
  if(sh&&OB.state==='fight'){O.shardT-=dt;if(O.shardT<=0&&Math.hypot(sh.x-OB.x,sh.y-OB.y)<40){O.shardT=.3;hitOB(2)}}
  flares=flares.filter(f=>{f.t+=dt;const an=Math.atan2(OB.y-f.y,OB.x-f.x);f.vx=lerp(f.vx,Math.cos(an)*300,dt*3);f.vy=lerp(f.vy,Math.sin(an)*300,dt*3);f.x+=f.vx*dt;f.y+=f.vy*dt;parts.push({x:f.x,y:f.y,vx:rand(-20,20),vy:rand(-20,20),life:.3,t:0,c:'#ffb060',s:2});if(Math.hypot(OB.x-f.x,OB.y-f.y)<30){hitOB(14);clearNear(f.x,f.y,50);SFX.boom();return false}return f.t<4});
  parts=parts.filter(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.t<p.life});
  renderMasks(O.hp,O.maxHp);$('lamp').textContent=[held('focus')?'Focus':'',ward?'Ward':''].filter(Boolean).join(' · ');
  setBar('bhp',OB.hp/OB.max);OB.trail=lerp(OB.trail,OB.hp,Math.min(1,dt*1.6));setBar('btrail',OB.trail/OB.max);
}
function drawOrrery(){
  X.setTransform(1,0,0,1,0,0);X.fillStyle='#03040a';X.fillRect(0,0,c2.width,c2.height);
  let sx=shake>0?rand(-1,1)*shake:0,sy=shake>0?rand(-1,1)*shake:0;X.setTransform(s2.s,0,0,s2.s,s2.ox+sx*s2.s,s2.oy+sy*s2.s);cineZoom(OB.x,OB.y);
  X.save();X.beginPath();X.rect(0,0,VW,VH);X.clip();X.drawImage(OBG,0,0);
  // boss
  if(OB.state!=='dead'||OB.t<.3){const bx=OB.x,by=OB.y;X.save();X.translate(bx,by);
    [[64,.38,1],[48,.6,-1.4],[34,.9,2]].forEach(([r,tilt,sp],i)=>{X.save();X.rotate(OB.spin*sp*.3);X.strokeStyle=i===1?'#d9b45a':'#a8873f';X.lineWidth=3;X.beginPath();X.ellipse(0,0,r,r*tilt,0,0,TAU);X.stroke();
      for(let k=0;k<6;k++){const a=k/6*TAU+OB.spin*sp;X.fillStyle='#c9a64e';X.beginPath();X.arc(Math.cos(a)*r,Math.sin(a)*r*tilt,3,0,TAU);X.fill()}X.restore()});
    for(let k=0;k<12;k++){const a=k/12*TAU;X.strokeStyle='#5a4a2a';X.lineWidth=2;X.beginPath();X.moveTo(Math.cos(a)*20,Math.sin(a)*20);X.lineTo(Math.cos(a)*26,Math.sin(a)*26);X.stroke()}
    X.fillStyle=OB.flash>0?'#fff':'#1a2238';X.beginPath();X.arc(0,0,22,0,TAU);X.fill();X.strokeStyle='#d9b45a';X.lineWidth=2;X.stroke();
    X.strokeStyle='#f1e9da';X.lineWidth=2.5;X.beginPath();X.moveTo(0,0);X.lineTo(Math.cos(OB.spin)*16,Math.sin(OB.spin)*16);X.moveTo(0,0);X.lineTo(Math.cos(OB.spin/12)*11,Math.sin(OB.spin/12)*11);X.stroke();
    X.restore();}
  // beams
  OB.beams.forEach(b=>{X.save();X.translate(OB.x,OB.y);X.rotate(b.a);if(b.t<.9){X.strokeStyle=`rgba(255,120,120,${.3+.5*b.t})`;X.lineWidth=1;X.setLineDash([6,6]);X.beginPath();X.moveTo(0,0);X.lineTo(900,0);X.stroke();X.setLineDash([])}else{X.globalCompositeOperation='lighter';X.fillStyle='rgba(255,200,140,.85)';X.fillRect(0,-b.w/2,900,b.w);X.fillStyle='rgba(255,255,255,.9)';X.fillRect(0,-b.w/6,900,b.w/3)}X.restore()});
  X.globalCompositeOperation='lighter';
  bul.forEach(b=>{glow(b.x,b.y,b.r*2.4,b.c);X.fillStyle='#fff';X.beginPath();X.arc(b.x,b.y,b.r*.55,0,TAU);X.fill()});
  pbul.forEach(b=>{X.fillStyle='rgba(159,245,224,.9)';X.fillRect(b.x-1,b.y-6,2,10)});
  flares.forEach(f=>glow(f.x,f.y,14,'rgba(255,170,80,.9)'));
  parts.forEach(p=>{X.globalAlpha=1-p.t/p.life;X.fillStyle=p.c;X.fillRect(p.x,p.y,p.s,p.s)});X.globalAlpha=1;
  if(has('shard')&&!O.dead)glow(O.x+Math.cos(O.t*3.4)*26,O.y+Math.sin(O.t*3.4)*26,9,'rgba(140,190,255,.9)');
  X.globalCompositeOperation='source-over';
  // player wisp-knight
  if(!O.dead&&!(O.inv>0&&Math.floor(O.t*20)%2)){X.save();X.translate(O.x,O.y);glow(0,0,18,O.parry>0?'rgba(174,196,255,.6)':'rgba(95,208,192,.45)');X.fillStyle='#2c6a68';X.beginPath();X.moveTo(0,-10);X.lineTo(7,7);X.lineTo(0,4);X.lineTo(-7,7);X.fill();X.fillStyle='#f1e9da';X.beginPath();X.arc(0,-3,3,0,TAU);X.fill();if(held('focus')){X.fillStyle='#ff6b4a';X.beginPath();X.arc(0,0,3,0,TAU);X.fill()}X.restore()}
  X.restore();
}
