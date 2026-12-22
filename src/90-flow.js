/* ---------- touch ---------- */
function setupTouchButtons(){const b=$('btns');b.innerHTML='';const list=TBTN[mode]||[];b.style.gridTemplateColumns=list.length>1?'repeat(2,64px)':'64px';list.forEach(([act,label,big])=>{const e=document.createElement('button');e.dataset.act=act;e.textContent=label;if(big)e.className='big';const dn=ev=>{ev.preventDefault();audio();tHeld[act]=true;tTap[act]=true};const up=ev=>{ev.preventDefault();tHeld[act]=false};e.addEventListener('pointerdown',dn);e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);e.addEventListener('pointerleave',up);b.appendChild(e)})}
{
  let sid=null,sx=0,sy=0;const tl=$('tl'),st=$('stick'),knob=st.firstElementChild;
  tl.addEventListener('pointerdown',e=>{e.preventDefault();audio();sid=e.pointerId;sx=e.clientX;sy=e.clientY;st.style.display='block';st.style.left=sx+'px';st.style.top=sy+'px';knob.style.transform='';tl.setPointerCapture(sid)});
  tl.addEventListener('pointermove',e=>{if(e.pointerId!==sid)return;let dx=e.clientX-sx,dy=e.clientY-sy;const l=Math.hypot(dx,dy),mx=45;if(l>mx){dx*=mx/l;dy*=mx/l}knob.style.transform=`translate(${dx}px,${dy}px)`;stick.x=dx/mx;stick.y=-dy/mx;if(Math.abs(stick.x)<.15)stick.x=0;if(Math.abs(stick.y)<.15)stick.y=0});
  const end=e=>{if(e.pointerId!==sid)return;sid=null;stick.x=stick.y=0;st.style.display='none'};tl.addEventListener('pointerup',end);tl.addEventListener('pointercancel',end);
  let cid=null,cx=0;const tr=$('tr');
  tr.addEventListener('pointerdown',e=>{e.preventDefault();cid=e.pointerId;cx=e.clientX;tr.setPointerCapture(cid)});
  tr.addEventListener('pointermove',e=>{if(e.pointerId!==cid)return;camYaw-=(e.clientX-cx)*.008;cx=e.clientX});
  const ce=e=>{if(e.pointerId===cid)cid=null};tr.addEventListener('pointerup',ce);tr.addEventListener('pointercancel',ce);
  $('tpause').addEventListener('click',()=>{if(mode==='hub')return;pause()});
  addEventListener('touchstart',()=>{usePad(false);if(!isTouch){isTouch=true;showTouch()}},{passive:true});
}
function showTouch(){document.body.classList.toggle('touch',isTouch);$('touch').style.display=isTouch&&mode!=='title'?'block':'none';$('tpause').style.display=mode==='hub'?'none':'block';setupTouchButtons()}

/* ---------- mouse / pointer lock ---------- */
const onMouse=e=>{audio();const c='M'+e.button;keys[c]=true;tapped[c]=true;if(mode==='souls'||mode==='hub'){if(!document.pointerLockElement&&!isTouch&&$('panel').style.display!=='grid'){try{const p=gl.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(err){}}}};
gl.addEventListener('mousedown',onMouse);c2.addEventListener('mousedown',onMouse);
addEventListener('mouseup',e=>{keys['M'+e.button]=false});
gl.addEventListener('contextmenu',e=>e.preventDefault());c2.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(document.pointerLockElement===gl)camYaw-=e.movementX*.0032});
let lockedOnce=false;
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)lockedOnce=true;else if(mode==='souls'&&!ended&&!paused&&lockedOnce)pause()});

/* ---------- flow ---------- */
function pause(){if(ended||mode==='title'||mode==='hub')return;paused=true;panel('Paused','',[['Resume',()=>{paused=false;hidePanel()},1],['Restart fight',()=>go(world.id)],['Return to hub',()=>go('hub',world&&world.id)]])}
const TWO_D=['metro','orrery','rhythm'];
function go(target,from){
  const w=target==='hub'?null:WORLDS.find(x=>x.id===target);const m=w?w.mode:'hub';world=w;mode=m;
  ended=false;paused=false;bannerT=0;cineT=0;document.body.classList.remove('cine');$('banner').style.opacity=0;if(shopOpen)closeShop();
  R.toneMapping=m==='souls'?THREE.ACESFilmicToneMapping:THREE.NoToneMapping;R.toneMappingExposure=1.05;cam.fov=m==='souls'?50:55;cam.updateProjectionMatrix();document.body.classList.toggle('souls',m==='souls');
  hidePanel();$('title').style.display='none';shake=0;for(const k in tHeld)tHeld[k]=false;
  const three=HAS3D&&!TWO_D.includes(m);gl.style.display=three?'block':'none';c2.style.display=three?'none':'block';
  showHelp();$('prompt').style.display='none';
  $('labels').style.display=m==='hub'&&HAS3D?'block':'none';$('cards').style.display=m==='hub'?'flex':'none';
  $('boss').style.display=m==='hub'?'none':'block';$('pl').style.display=m==='hub'?'none':'block';
  $('stbar').style.display=$('hpbar').style.display=m==='souls'?'block':'none';$('flask').style.display=m==='souls'?'inline':'none';$('masks').style.display=$('lamp').style.display=TWO_D.includes(m)?'flex':'none';
  if(m==='hub')resetHub(from);else if(m==='souls')resetSouls(w.id);else if(m==='metro')resetMetro();else if(m==='orrery')resetOrrery();else if(m==='rhythm')resetRhythm();
  if(!three&&document.pointerLockElement)document.exitPointerLock();
  updateWhere();showTouch();checkRot();
}
function checkRot(){$('rot').style.display=TWO_D.includes(mode)&&innerHeight>innerWidth?'block':'none'}
function resize(){R.setSize(innerWidth,innerHeight,false);if(composer){composer.setSize(innerWidth,innerHeight);gradePass.uniforms.res.value.set(innerWidth,innerHeight)}cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();fit2d();checkRot()}
addEventListener('resize',resize);resize();
$('start').onclick=()=>{audio();go('hub')};$('qs').onclick=()=>{audio();go('warden')};$('qm').onclick=()=>{audio();go('hub');openShop()};
document.querySelector('#title small').textContent='Play with a keyboard and mouse, a PS4 or other controller, or touch on phones and tablets. Progress and embers are saved in this browser.';
if(!HAS3D){document.body.classList.add('flat');gl.style.display='none';c2.style.display='block';
  document.querySelector('#title p').textContent='This browser can\'t show 3D graphics, so this version has the three 2D fights: Lanternmaw, the Orrery Tyrant and the Choir Leviathan. The 3D hub and knights need a computer or phone. Win embers and spend them in the Forge.';
  $('start').textContent='Choose a fight'}
if(ON_PS4){let lastIn='none';['keydown','mousemove','mousedown','wheel'].forEach(t=>addEventListener(t,e=>{lastIn=t==='keydown'?'key '+e.keyCode:t},true));
  // a photo of this line is enough to see what the console passes on
  setInterval(()=>{if(mode==='title')document.querySelector('#title small').textContent='Controller detected: '+(Pad.connected?'yes':'no')+' · Last input: '+(Pad.connected&&Pad.lastRaw?Pad.lastRaw:lastIn)},300)}

let last=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  let dt=Math.min(.05,(now-last)/1000);last=now;padFrame(now,dt);
  if(tap('pause')&&!ended){if(shopOpen)closeShop();else if(paused){paused=false;hidePanel()}else pause()}
  if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').style.opacity=0}
  if(cineT>0){cineT-=dt;if(cineT<=0)document.body.classList.remove('cine')}
  if(!paused&&mode!=='title'){
    if(hitstop>0){hitstop-=dt;dt*=.15}
    if(cineT>0)dt*=.75;
    shake=Math.max(0,shake-dt*(TWO_D.includes(mode)?20:1.6));
    if(mode==='hub'){if(HAS3D)updateHub(dt)}else if(mode==='souls')updateSouls(dt);else if(mode==='metro')updateMetro(dt);else if(mode==='orrery')updateOrrery(dt);else if(mode==='rhythm')updateRhythm(dt);
  }
  if(!HAS3D&&(mode==='hub'||mode==='title'))drawFlat();else if(mode==='hub')R.render(hub.scene,cam);else if(mode==='souls'){gradePass.uniforms.time.value=now/1000;composer.render()}else if(mode==='metro')draw2d();else if(mode==='orrery')drawOrrery();else if(mode==='rhythm')drawRhythm();
  else if(mode==='title'){hub.t+=dt;hub.hero.position.set(0,0,14);camYaw+=dt*.08;cam.position.set(Math.sin(camYaw)*-28,12,Math.cos(camYaw)*-28);cam.lookAt(0,2,0);R.render(hub.scene,cam)}
  for(const k in tapped)delete tapped[k];for(const k in tTap)delete tTap[k];
}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!/claude|localhost/.test(location.hostname)){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
function start(d){if(d&&d.save&&d.save.cleared)Object.assign(save,d.save);requestAnimationFrame(frame)}
window.claude?.hot?.snapshot?.(()=>({save}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
window.__game={go,Pad,get paused(){return paused},get usingPad(){return usingPad},get mode(){return mode},get P(){return P},get W(){return W},get H(){return Hh},get L(){return L},get O(){return O},get OB(){return OB},get RY(){return RY},get RB(){return RB},save,keys,tapped,tTap,tHeld,hub,openShop};
