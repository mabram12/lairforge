/* ---------- HUB ---------- */
const WORLDS=[
 {id:'warden',mode:'souls',name:'Ashen Bastion',boss:'Warden of Cinders',genre:'Soulslike · 3D · high detail',color:0xff6b4a,reward:600,echo:'cinder'},
 {id:'duelist',mode:'souls',name:'Moonlit Cloister',boss:'The Pale Duelist',genre:'Soulslike · 3D',color:0xaec4ff,reward:500,echo:'riposte'},
 {id:'lanternmaw',mode:'metro',name:'Hollowroot Depths',boss:'Lanternmaw',genre:'Metroidvania · 2D',color:0x5fd0c0,reward:450,echo:'flare'},
 {id:'orrery',mode:'orrery',name:'Orrery Spire',boss:'Orrery Tyrant',genre:'Bullet hell · 2D',color:0x7fa8ff,reward:450,echo:'shard'},
 {id:'choir',mode:'rhythm',name:'Tidebell Reef',boss:'Choir Leviathan',genre:'Rhythm · 2D',color:0xf3d36b,reward:450,echo:'tide'},
 {id:null,name:'Your World',boss:'Made in the Forge',genre:'Creator tools',color:0xc79bff}];
const hex=c=>'#'+c.toString(16).padStart(6,'0');
const hub={scene:new THREE.Scene(),hero:makeHero(),portals:[],t:0,trophies:[],forgeTag:null};
{
  const s=hub.scene;s.background=new THREE.Color(0x0f2a2e);s.fog=new THREE.Fog(0x0f2a2e,30,85);
  s.add(new THREE.HemisphereLight(0xa8e0d6,0x1c1a0c,.75));
  const sun=new THREE.DirectionalLight(0xffe2b0,1.05);sun.position.set(16,30,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,far:90});s.add(sun);
  mk(new THREE.CylinderGeometry(38,39,1.2,72),M(0x33433e),0,-.6,0,s);
  mk(new THREE.CylinderGeometry(10,10,.12,56),M(0x55605a),0,0,0,s);
  mk(new THREE.RingGeometry(10.4,11,56),M(0xf3d36b,{metalness:.5,roughness:.4,side:THREE.DoubleSide}),0,.07,0,s).rotation.x=-Math.PI/2;
  mk(new THREE.RingGeometry(18.5,19,72),M(0x6b7a72,{side:THREE.DoubleSide}),0,.04,0,s).rotation.x=-Math.PI/2;
  // forge (shop)
  mk(new THREE.CylinderGeometry(1.8,2.3,1.1,10),M(0x2a2a28),0,.55,0,s);
  mk(new THREE.BoxGeometry(2.2,.55,.9),M(0x4a4a48,{metalness:.6,roughness:.4}),0,1.35,0,s);
  mk(new THREE.BoxGeometry(.9,.25,.6),M(0x4a4a48,{metalness:.6,roughness:.4}),1.3,1.5,0,s);
  hub.crystal=mk(new THREE.OctahedronGeometry(.6),new THREE.MeshStandardMaterial({color:0xff6b4a,emissive:0xff4a20,emissiveIntensity:1.4}),0,3,0,s);
  const fl=new THREE.PointLight(0xff7a40,1.8,14);fl.position.set(0,3,0);s.add(fl);
  // smith npc
  const smith=makeHero();smith.position.set(-2.6,0,-1.2);smith.rotation.y=.9;smith.userData.rig.children.forEach(m=>{if(m.material&&m.material.color&&m.material.color.getHex()===0x2c6a68){m.material=M(0x6a3b2a)}});s.add(smith);hub.smith=smith;
  // ring of portals
  WORLDS.forEach((w,i)=>{
    const a=-2.4+i*.96,r=22;w.a=a;
    const g=new THREE.Group();g.position.set(Math.sin(a)*r,0,-Math.cos(a)*r);g.rotation.y=Math.atan2(-g.position.x,-g.position.z);s.add(g);g.updateMatrixWorld(true);
    const open=!!w.id,stone=M(open?0x5d625b:0x3a403d);
    mk(new THREE.BoxGeometry(.9,6,1),stone,-2.4,3,0,g);mk(new THREE.BoxGeometry(.9,6,1),stone,2.4,3,0,g);
    mk(new THREE.BoxGeometry(6.2,.9,1.2),stone,0,6.2,0,g);mk(new THREE.ConeGeometry(.6,1.4,4),stone,0,7.3,0,g);
    mk(new THREE.BoxGeometry(5.8,.3,3),M(0x3d4842),0,.15,0,g);
    const tex=gradTex(open?[[0,'#ffffff'],[.25,hex(w.color)],[1,'#06121400']]:[[0,'#3a2f4a'],[.5,'#241d30'],[1,'#1a1f1e']],128,open?'#ffffff55':'#c79bff33');
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(3.9,5.4),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:.95}));plane.position.y=3;g.add(plane);
    if(open){const L=new THREE.PointLight(w.color,1.8,11);L.position.set(0,3,1.6);g.add(L)}
    else{[-.7,.7].forEach(z=>{const c=mk(new THREE.BoxGeometry(5.2,.18,.18),M(0x6b6b66,{metalness:.7}),0,3,.12,g);c.rotation.z=z})}
    // trophy pedestal
    if(open){const tp=new THREE.Group();tp.position.set(3.8,0,1.2);g.add(tp);mk(new THREE.CylinderGeometry(.45,.55,1.2,8),M(0x4b5752),0,.6,0,tp);
      const gem=mk(new THREE.OctahedronGeometry(.32),new THREE.MeshStandardMaterial({color:w.color,emissive:w.color,emissiveIntensity:1.2}),0,1.7,0,tp);hub.trophies.push({w,gem})}
    // path
    const path=mk(new THREE.BoxGeometry(2.4,.06,8.6),M(0x4e5853),Math.sin(a)*15.2,.03,-Math.cos(a)*15.2,s);path.rotation.y=-a;path.castShadow=false;
    const tag=document.createElement('div');tag.className='tag';$('labels').appendChild(tag);
    hub.portals.push({w,g,plane,tag,open,pos:g.position.clone()});
  });
  // outer stones, trees, lamps
  for(let i=0;i<30;i++){const a=i/30*TAU+.1,r=33+rand(-1,1),h=rand(2,5);const st=mk(new THREE.BoxGeometry(1.3,h,.9),M(0x4b5752),Math.sin(a)*r,h/2,Math.cos(a)*r,s);st.rotation.y=a;st.rotation.z=rand(-.1,.1)}
  for(let i=0;i<16;i++){const a=i/16*TAU+.2,r=28+rand(-1.5,1.5),x=Math.sin(a)*r,z=Math.cos(a)*r,h=rand(2.5,4);mk(new THREE.CylinderGeometry(.18,.3,h,7),M(0x3a2e24),x,h/2,z,s);mk(new THREE.ConeGeometry(rand(1.4,2),rand(3,4.5),7),M(0x2c6a68),x,h+1.4,z,s);mk(new THREE.ConeGeometry(rand(1,1.4),rand(2,3),7),M(0x3c8a80),x,h+2.6,z,s)}
  for(let i=0;i<12;i++){const a=i/12*TAU+.26,x=Math.sin(a)*12.5,z=Math.cos(a)*12.5;mk(new THREE.CylinderGeometry(.08,.1,2.2,6),M(0x2a2a28),x,1.1,z,s);mk(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:0xffc070}),x,2.3,z,s)}
  hub.motes=motes(320,0x9ff5e0,34,9,.09);s.add(hub.motes);
  const ft=document.createElement('div');ft.className='tag';$('labels').appendChild(ft);hub.forgeTag=ft;
  s.add(hub.hero);
}
function renderTags(){hub.portals.forEach(p=>{const w=p.w;p.tag.innerHTML='';const b=document.createElement('b'),sp=document.createElement('span');b.textContent=w.name;b.style.color=hex(w.color);sp.textContent=p.open?(w.boss+' · '+w.genre+(save.cleared[w.id]?' · cleared':'')):(w.genre+' · coming soon');p.tag.append(b,sp)});
  const f=hub.forgeTag;f.innerHTML='';const b=document.createElement('b'),sp=document.createElement('span');b.textContent='The Forge';b.style.color='#ff8a60';sp.textContent='Spend embers on abilities · '+save.embers+' embers';f.append(b,sp);
  hub.trophies.forEach(t=>{t.gem.visible=!!save.cleared[t.w.id]})}
function renderCards(){const c=$('cards');c.innerHTML='';
  const shop=document.createElement('button');shop.className='card forge';shop.style.borderColor='#ff8a60';const sb=document.createElement('b'),s1=document.createElement('span'),s2=document.createElement('span');sb.textContent='The Forge';s1.textContent=save.embers+' embers';s2.textContent='Buy abilities';shop.append(sb,s1,s2);shop.onclick=()=>{audio();openShop()};c.appendChild(shop);
  WORLDS.forEach(w=>{if(!HAS3D&&(!w.id||w.mode==='souls'))return;const d=document.createElement('button');d.className='card'+(w.id?'':' lock');d.style.borderColor=w.id?hex(w.color):'';const b=document.createElement('b'),s1=document.createElement('span'),s2=document.createElement('span');b.textContent=w.name;s1.textContent=w.boss;s2.textContent=w.genre+(w.id?'':' · soon');d.append(b,s1,s2);if(w.id&&save.cleared[w.id]){const e=document.createElement('em');e.textContent='Cleared';d.append(e)}if(w.id)d.onclick=()=>{audio();go(w.id)};else d.disabled=true;c.appendChild(d)})}
function resetHub(from){const h=hub.hero;const p=from?hub.portals.find(p=>p.w.id===from):null;if(p){const dir=V(-p.pos.x,0,-p.pos.z).normalize();h.position.copy(p.pos).addScaledVector(dir,3.6);h.rotation.y=Math.atan2(dir.x,dir.z);camYaw=Math.atan2(p.pos.x,p.pos.z)+Math.PI}else{h.position.set(0,0,14);h.rotation.y=Math.PI;camYaw=Math.PI}cam.position.copy(h.position).add(V(0,5,8));renderTags();renderCards();updateWhere()}
function updateHub(dt){
  hub.t+=dt;const h=hub.hero,a=axis();
  if(shopOpen)return camFollow(h.position,camYaw,8.5,4.6,V(h.position.x,1.4,h.position.z));
  if(keys.ArrowLeft)camYaw+=2.2*dt;if(keys.ArrowRight)camYaw-=2.2*dt;
  const f=V(Math.sin(camYaw),0,Math.cos(camYaw)),r=V(-Math.cos(camYaw),0,Math.sin(camYaw));
  const mv=f.multiplyScalar(a.y).add(r.multiplyScalar(a.x));const sp=mv.length();
  if(sp>.05){h.position.addScaledVector(mv,7.5*dt);h.rotation.y+=angDiff(h.rotation.y,Math.atan2(mv.x,mv.z))*Math.min(1,12*dt)}
  const d=Math.hypot(h.position.x,h.position.z);if(d>31){h.position.x*=31/d;h.position.z*=31/d}
  if(d<2.6){h.position.x*=2.6/Math.max(d,.01);h.position.z*=2.6/Math.max(d,.01)}
  h.userData.rig.position.y=-.75+(sp>.05?Math.abs(Math.sin(hub.t*10))*.08:0);
  hub.crystal.rotation.y+=dt*1.2;hub.crystal.position.y=3+Math.sin(hub.t*2)*.15;
  hub.smith.userData.arm.rotation.x=-.6+Math.max(0,Math.sin(hub.t*3))*1.4;
  hub.trophies.forEach((t,i)=>{t.gem.rotation.y+=dt*1.5;t.gem.position.y=1.7+Math.sin(hub.t*2+i)*.1});
  driftMotes(hub.motes,dt,.5);
  let near=null;
  if(d<4.6)near={forge:true};
  hub.portals.forEach(p=>{p.plane.material.map.rotation=hub.t*(p.open?.6:.15);p.plane.material.map.center.set(.5,.5);const dd=h.position.distanceTo(p.pos);
    const lp=p.g.worldToLocal(h.position.clone());if(Math.abs(lp.z)<.9&&Math.abs(Math.abs(lp.x)-2.4)<.85){lp.x=Math.sign(lp.x)*(Math.abs(lp.x)<2.4?1.5:3.3);h.position.copy(p.g.localToWorld(lp))}
    if(Math.abs(lp.z)<.6&&Math.abs(lp.x)<1.9&&!p.open){lp.z=lp.z<0?-.6:.6;h.position.copy(p.g.localToWorld(lp))}
    if(dd<4.8)near=p;if(p.open&&Math.abs(lp.z)<.35&&Math.abs(lp.x)<1.8)near={enter:p}});
  const pr=$('prompt');const k=keyName('use');
  if(near&&near.enter){go(near.enter.w.id);return}
  if(near&&near.forge){pr.style.display='block';pr.textContent=k+' to open the Forge shop';if(tap('use')){openShop();return}}
  else if(near){pr.style.display='block';pr.textContent=near.open?k+' to enter '+near.w.name+' and face '+near.w.boss:'Your own worlds will be forged here';if(near.open&&tap('use')){go(near.w.id);return}}else pr.style.display='none';
  camFollow(h.position,camYaw,8.5,4.6,V(h.position.x,1.4,h.position.z));
  const place=(el,pos,y)=>{const v=pos.clone();v.y=y;v.project(cam);const on=v.z<1&&Math.abs(v.x)<1.2&&Math.abs(v.y)<1.3;el.style.display=on?'block':'none';if(on){el.style.left=((v.x+1)/2*innerWidth)+'px';el.style.top=((1-v.y)/2*innerHeight)+'px'}};
  hub.portals.forEach(p=>place(p.tag,p.pos,8.6));place(hub.forgeTag,V(0,0,0),4.4);
}
