/* ---------- ABILITIES / SHOP / REWARDS ---------- */
const ABIL=[
 {id:'vigor',name:'Vigor',desc:'+30 max health in 3D fights and +1 mask in 2D fights.',cost:250},
 {id:'endure',name:'Endurance',desc:'+40% stamina and faster stamina recovery.',cost:200},
 {id:'flask',name:'Deep Flask',desc:'+2 healing flasks in 3D fights.',cost:300},
 {id:'edge',name:'Keen Edge',desc:'+25% damage with every weapon.',cost:350},
 {id:'ghost',name:'Ghoststep',desc:'Longer invincibility on rolls, dashes and blinks.',cost:300},
 {id:'wings',name:'Updraft',desc:'One more mid-air jump in side-view fights.',cost:250},
 {id:'cinder',name:'Cinder Ring',desc:'Active (C). A burst of fire around you that burns bosses and clears bullets.',cost:400,active:true,from:'warden'},
 {id:'riposte',name:'Riposte',desc:'Active (C). A short parry stance. Block the next hit and strike back hard.',cost:400,active:true,from:'duelist'},
 {id:'flare',name:'Lure Flare',desc:'Active (C). Throw a burning flare that seeks the boss and lights the dark.',cost:350,active:true,from:'lanternmaw'},
 {id:'shard',name:'Orbit Shard',desc:'Passive. A shard circles you and cuts whatever it touches.',cost:400,from:'orrery'},
 {id:'tide',name:'Tide Ward',desc:'Passive. A ward of water blocks the first hit in every fight.',cost:350,from:'choir'}];
const has=id=>!!save.owned[id];
const abil=id=>ABIL.find(a=>a.id===id);
const dmgMul=()=>has('edge')?1.25:1;
let skillCd=0,ward=false,shopOpen=false;
function fightStart(){skillCd=0;ward=has('tide')}
function useWard(){if(ward){ward=false;banner('Tide Ward breaks','',1);tone(880,.3,'sine',.06,440);return true}return false}
function trySkill(dt,fn){skillCd-=dt;const a=save.active&&abil(save.active);if(a&&tap('skill')&&skillCd<=0&&cineT<=0){skillCd=a.id==='riposte'?4:8;fn(a.id)}
  const el=$('skill');el.textContent=a?(a.name+(skillCd>0?' '+Math.ceil(skillCd)+'s':' ready')):'';el.style.opacity=skillCd>0?.55:1;
  if(isTouch){const b=[...$('btns').children].find(e=>e.dataset.act==='skill');if(b)b.style.display=a?'':'none'}}
function updateWhere(){const wd=$('where');if(mode==='hub'){wd.firstChild.textContent='The Hub';wd.lastChild.textContent='Lairforge prototype · '+save.embers+' embers'}else if(world){wd.firstChild.textContent=world.name;wd.lastChild.textContent=world.genre+' · '+world.boss}}
function winFight(title){const w=world;const first=!save.cleared[w.id];const gain=Math.round(w.reward*(first?1:.4));save.embers+=gain;save.cleared[w.id]=true;persist();ended=true;const e=abil(w.echo);
  banner(title,first?'Echo unlocked in the Forge: '+e.name:'+'+gain+' embers',3);
  setTimeout(()=>{if(world===w&&ended){SFX.win();panel('Victory',`${w.boss} falls. +${gain} embers${first?' for a first clear':''}. ${has(e.id)?'':e.name+' is now for sale in the Forge.'}`,[['Return to hub',()=>go('hub',w.id),1],['Open the Forge',()=>{go('hub',w.id);openShop()}],['Fight again',()=>go(w.id)]])}},3000)}
function loseFight(title,sub,frac){const w=world;const gain=Math.round(w.reward*.25*clamp(frac,0,1));save.embers+=gain;persist();ended=true;SFX.die();
  setTimeout(()=>{if(world===w&&ended)panel(title,sub+(gain?` You keep ${gain} embers for the damage you dealt.`:''),[['Try again',()=>go(w.id),1],['Return to hub',()=>go('hub',w.id)]])},1500)}
function openShop(){shopOpen=true;if(document.pointerLockElement)document.exitPointerLock();$('prompt').style.display='none';renderShop();$('shop').style.display='grid'}
function closeShop(){shopOpen=false;$('shop').style.display='none';if(mode==='hub'){renderCards();renderTags();updateWhere()}}
function renderShop(){
  $('semb').textContent=save.embers+' embers';const g=$('sgrid');g.innerHTML='';
  ABIL.forEach(a=>{const d=document.createElement('div');d.className='ab'+(has(a.id)?' own':'');const locked=a.from&&!save.cleared[a.from];
    const h=document.createElement('b');h.textContent=a.name;const tg=document.createElement('small');tg.textContent=a.from?'Echo of '+WORLDS.find(w=>w.id===a.from).boss:(a.active?'Active':'Passive');
    const p=document.createElement('p');p.textContent=a.desc;const btn=document.createElement('button');
    if(has(a.id)){if(a.active){const eq=save.active===a.id;btn.textContent=eq?'Equipped':'Equip';btn.className=eq?'hot':'';btn.onclick=()=>{save.active=eq?null:a.id;persist();renderShop()}}else{btn.textContent='Owned';btn.disabled=true}}
    else if(locked){btn.textContent='Defeat '+WORLDS.find(w=>w.id===a.from).boss;btn.disabled=true}
    else{btn.textContent='Buy · '+a.cost;btn.disabled=save.embers<a.cost;btn.onclick=()=>{if(save.embers<a.cost)return;save.embers-=a.cost;save.owned[a.id]=true;if(a.active&&!save.active)save.active=a.id;persist();tone(660,.2,'triangle',.06,990);renderShop()}}
    d.append(h,tg,p,btn);g.appendChild(d)});
}
$('sclose').onclick=()=>{audio();closeShop()};
