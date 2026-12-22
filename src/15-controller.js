/* ---------- controller ---------- */
let usingPad=false,padH={},padT={},cursor=null,cursorAuto={};
const PADBIND={
  hub:{use:['cross','square']},
  souls:{attack:['r1','r2'],dodge:['circle','cross'],heal:['square'],skill:['triangle','l1'],lock:['r3','l2']},
  metro:{jump:['cross'],attack:['square'],dash:['circle','r1','r2'],douse:['l1','l2'],skill:['triangle']},
  orrery:{attack:['square','r1','r2'],jump:['cross','circle'],focus:['l1','l2'],skill:['triangle']},
  rhythm:{attack:['cross','square'],skill:['triangle']}};
const HELPPAD={hub:'Left stick move · right stick turn camera · ✕ enter a portal or the Forge shop',
  souls:'Left stick move · right stick camera · R1 attack · ○ roll · R3 lock on · □ drink flask · △ ability · OPTIONS pause',
  metro:'Left stick move · ✕ jump (twice for double jump) · ○ dash · □ attack, hold up or down to aim · L1 douse lantern · △ ability · OPTIONS pause',
  orrery:'Left stick move · □ or R1 fire (hold) · L1 focus (slow, shows your hitbox) · ✕ blink · △ ability · OPTIONS pause',
  rhythm:'Left or right change lane · ✕ strike on the beat · △ ability · OPTIONS pause'};
const HELPCURSOR={hub:'Point at a fight and press ✕',
  metro:'Point where you want to run · ✕ jump, again in mid-air to double jump, once more to dash · attacks are automatic · ✕ with the pointer below you douses the lantern',
  orrery:'Point where you want to fly · firing is automatic · ✕ blink',
  rhythm:'Point at a lane to move there · ✕ strike on the beat'};
// Names of actions for on-screen text, for whichever input is in use.
const keyName=a=>usingPad?{use:'Press ✕',douse:'L1'}[a]:isTouch?{use:'Tap Enter',douse:'Lamp'}[a]:cursor?{use:'Press ✕',douse:'✕ with the pointer below you'}[a]:{use:'Press E',douse:'F'}[a];
function showHelp(){if(mode==='title')return;let h=usingPad?HELPPAD[mode]:cursor?HELPCURSOR[mode]:HELP[mode];if(!HAS3D&&mode==='hub'&&!cursor)h=usingPad?'Choose with the left stick or D-pad · ✕ select':'Choose with the arrow keys and Enter, or click';$('help').textContent=h}
function usePad(on){if(usingPad===on)return;usingPad=on;document.body.classList.toggle('pad',on);if(on){isTouch=false;cursor=null;showTouch()}else{padH={};padT={};Menu.clear()}showHelp()}
/** The menu on screen, if any. */
function menuRoot(){if(shopOpen)return $('shop');if($('panel').style.display==='grid')return $('panel');if(mode==='title')return $('title');if(mode==='hub'&&!HAS3D)return $('cards');return null}
function padFrame(now,dt){
  Pad.poll();if(Pad.active)usePad(true);padH={};padT={};
  if(!usingPad){if(cursor)cursorPlay();return}
  if(!Pad.connected){usePad(false);pause();return}
  for(const k in Pad.held)if(!Pad.was[k]){audio();break}
  const root=menuRoot();
  if(root){
    if(paused&&Pad.hit('circle','options','touchpad')){paused=false;hidePanel()}
    else if(shopOpen&&Pad.hit('circle','options','touchpad'))closeShop();
    else Menu.update(root,now);
    return}
  Menu.clear();
  const b=PADBIND[mode];for(const a in b){padH[a]=Pad.down(...b[a]);padT[a]=Pad.hit(...b[a])}
  padT.pause=Pad.hit('options','touchpad');
  if((mode==='hub'||mode==='souls')&&cineT<=0&&!paused)camYaw-=Pad.rx*2.8*dt;
}
// Last resort for the PS4 browser, which may turn the controller into a pointer instead of passing it on.
function cursorPlay(){cursorAuto={x:0,y:0};if(paused||ended||!TWO_D.includes(mode))return;
  if(mode==='orrery'){const dx=cursor.x-O.x,dy=O.y-cursor.y,l=Math.hypot(dx,dy);if(l>4){const k=Math.min(1,l/24)/l;cursorAuto={x:dx*k,y:dy*k}}padH.attack=true}
  else if(mode==='rhythm'){if(!RY.dead){let n=0;LANES.forEach((x,i)=>{if(Math.abs(x-cursor.x)<Math.abs(LANES[n]-cursor.x))n=i});RY.lane=n}}
  else{const hx=Hh.x+6,hy=Hh.y+10,dx=cursor.x-hx;if(Math.abs(dx)>10)cursorAuto.x=clamp(dx/30,-1,1);
    const t=L.phase===3?[EYES3[L.eye.i]]:[{x:L.lx,y:L.ly}];if(L.maw&&L.maw.st==='up'&&L.phase<3)t.push({x:L.maw.x,y:FLOOR-L.maw.h+34});L.spores.forEach(s=>t.push(s));
    const n=t.find(p=>Math.hypot(p.x-hx,p.y-hy)<46);
    if(n){if(Math.abs(n.x-hx)<18)cursorAuto.y=n.y<hy?1:-1;padT.attack=true}
    padH.jump=!!keys.M0}}
function cursorClick(){if(mode==='orrery')tTap.dash=true;else if(mode==='metro'&&!ended){
  if(cursor.y>Hh.y+Hh.h+16)tTap.douse=true;else if(Hh.ground||Hh.coyote>0||Hh.air>0)tTap.jump=true;else tTap.dash=true}}
if(ON_PS4){
  const at=e=>{if(usingPad)return;const first=!cursor,d=c2.width/innerWidth;cursor={x:(e.clientX*d-s2.ox)/s2.s,y:(e.clientY*d-s2.oy)/s2.s};if(first)showHelp()};
  addEventListener('mousemove',at);
  addEventListener('mousedown',e=>{at(e);if(cursor&&e.target===c2&&!paused)cursorClick()},true);
}else addEventListener('mousemove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>4)usePad(false)});
addEventListener('keydown',e=>{usePad(false);cursor=null;const root=menuRoot(),c=codeOf(e);if(!HAS3D&&root&&c.startsWith('Arrow'))Menu.move(root,c.slice(5).toLowerCase())});
/** Backdrop for the title and hub when there is no 3D. */
function drawFlat(){X.setTransform(1,0,0,1,0,0);const g=X.createLinearGradient(0,0,0,c2.height);g.addColorStop(0,'#173b41');g.addColorStop(1,'#071417');X.fillStyle=g;X.fillRect(0,0,c2.width,c2.height)}
