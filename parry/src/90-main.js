
/* =================== flow =================== */
const MAKERS={witness:makeWitness,loom:makeLoom};
function disposeScene(s){s.traverse(o=>{if(o.geometry&&o.geometry!==_arcGeo)o.geometry.dispose();if(o.material){const m=o.material;if(m.dispose)m.dispose()}if(o.getRenderTarget)o.getRenderTarget().dispose()})}
function startFight(id){audio();if(AC&&AC.state==='suspended')AC.resume();$('resume').classList.add('hide');if(G.fight)disposeScene(G.fight.scene);I.press={};I.guard=false;
 const F=MAKERS[id]();G.fight=F;G.scene=F.scene;G.cam=F.cam;rpass.scene=F.scene;rpass.camera=F.cam;G.fit=F.fit;G.mode='fight';G.ts=1;G.hit=0;G.shake=0;G.paused=false;G.endT=0;
 grade.uniforms.tint.value.set(1,1,1);grade.uniforms.sat.value=1;grade.uniforms.peril.value=0;grade.uniforms.shock.value.z=9;
 $('menu').classList.add('hide');$('end').classList.remove('on');$('hud').classList.add('on');document.body.classList.add('play');document.body.classList.remove('cine');
 $('bname').textContent=F.name;$('bsub').textContent=F.sub;$('bpost').classList.toggle('hide',!F.sekiro);$('pips').classList.toggle('hide',!F.sekiro);$('ppost').classList.toggle('hide',!F.sekiro);$('qi').classList.toggle('hide',F.sekiro);$('tT').classList.toggle('hide',F.sekiro);
 $('tG').textContent=F.sekiro?'DEFLECT':'PARRY';$('tD').textContent=F.sekiro?'STEP':'DASH';hint('');resize();bigTitle(F.name,F.sub,2600);startDrone(F.sekiro?55:65.4);SFX.roar()}
function toMenu(){G.mode='menu';G.paused=false;$('resume').classList.add('hide');if(AC&&AC.state==='suspended')AC.resume();stopDrone();$('menu').classList.remove('hide');$('end').classList.remove('on');$('hud').classList.remove('on');document.body.classList.remove('play','cine');hint('');
 $('doneA').textContent=save.cleared.witness?'CLEARED':'';$('doneB').textContent=save.cleared.loom?'CLEARED':''}
function endFight(res){const F=G.fight,e=$('end');$('resume').classList.add('hide');G.mode='over';stopDrone();document.body.classList.remove('play');
 if(res==='win'){if(!save.cleared[F.id]){save.cleared[F.id]=true;save.embers=(save.embers||0)+400;persist()}e.querySelector('h2').textContent=F.sekiro?'WITNESS UNMADE':'LOOM UNWOVEN';e.querySelector('h2').style.color='#ffe2a0';e.querySelector('p').textContent='400 embers carried back to the Forge.'}
 else{e.querySelector('h2').textContent=F.sekiro?'UNSEEN':'UNWOUND';e.querySelector('h2').style.color='#e2382b';e.querySelector('p').textContent=F.sekiro?'Tap guard at the instant of contact. Holding it only delays the end.':'A clean parry fills qi. Hold and release for anything crimson.'}
 e.classList.add('on')}
function setPause(p){G.paused=p;const e=$('end');$('resume').classList.toggle('hide',!p);if(p){e.querySelector('h2').textContent='PAUSED';e.querySelector('h2').style.color='';e.querySelector('p').textContent='';e.classList.add('on');if(AC)AC.suspend()}else{e.classList.remove('on');if(AC)AC.resume();last=performance.now()}}
$('resume').onclick=()=>setPause(false);
if(!/github\.io$/.test(location.hostname)&&location.protocol!=='file:'&&location.hostname!=='localhost')$('home').href='https://mabram12.github.io/lairforge/';
$('goA').onclick=()=>startFight('witness');$('goB').onclick=()=>startFight('loom');$('again').onclick=()=>startFight(G.fight.id);$('back').onclick=toMenu;
$('keys').innerHTML=TOUCHDEV?'Turn your phone sideways. Left thumb moves. Tap PARRY at the instant of contact.':
 '<kbd>WASD</kbd> move · <kbd>J</kbd> or left click strike · <kbd>K</kbd> or right click parry · <kbd>Shift</kbd> step or dash · <kbd>Space</kbd> jump · <kbd>R</kbd> heal · <kbd>E</kbd> seal (Loom only) · <kbd>Esc</kbd> pause<br>Controller: Square strike · L1 parry · Circle dash · Cross jump · Triangle seal · D-pad up heal';
function step(rdt){const F=G.fight;
  let dt=rdt*G.ts;if(G.hit>0){G.hit-=rdt;dt*=.04}
  G.t+=dt;U.time.value+=dt;G.shake=Math.max(0,G.shake-rdt*2.2);
  F.update(dt);F.hud();
  const gu=grade.uniforms;gu.flash.value=Math.max(0,gu.flash.value-rdt*1.6);gu.shock.value.z+=rdt*1.9;G.perilT=Math.max(0,(G.perilT||0)-rdt*1.1);gu.peril.value=G.perilT;
  gu.sat.value+=((F.player.dead?.15:1)-gu.sat.value)*ease(3,rdt);
  if(F.result&&G.mode==='fight'){G.endT+=rdt;if(G.endT>(F.result==='win'?1.8:.6))endFight(F.result)}
}
let last=performance.now();
function frame(now){requestAnimationFrame(frame);let rdt=Math.min(.05,(now-last)/1000);last=now;G.rt+=rdt;pollInput();
 if(G.mode==='fight'||G.mode==='over'){const F=G.fight;
  if(took('pause')&&G.mode==='fight')setPause(!G.paused);
  if(G.paused)return;
  step(rdt);
  composer.render()}
}
resize();toMenu();requestAnimationFrame(frame);
window.__t={G,I,start:startFight,act,tap,sim(sec,each){const n=sec*60|0;for(let i=0;i<n&&G.mode==='fight';i++){G.rt+=1/60;each&&each();step(1/60)}}};
