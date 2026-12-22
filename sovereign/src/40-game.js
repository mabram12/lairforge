
/* =================== world =================== */
let P=null,B=null,ARENA=null,grassMat=null,leaves=null;
const COLS=[];for(let i=0;i<16;i++){const a=i/16*TAU;COLS.push([Math.cos(a)*21,-Math.sin(a)*21])}// blender (x,y) -> three (x,-z)
const G={state:'title',t:0,slow:1,slowT:0,hitstop:0,shake:0,cine:null,phase:1,over:false,dmgAcc:0,dmgT:0};
function setupWorld(gltf){
 const root=gltf.scene;scene.add(root);
 root.traverse(o=>{if(o.isMesh){const n=o.material.name;o.material=matFor(n,o.material);o.castShadow=!/Glow|Leaf/.test(n);o.receiveShadow=true;
  if(o.name.startsWith('Arena_')){o.castShadow=!/Gold/.test(n);if(/Leaf/.test(n))o.castShadow=true}}});
 ARENA=root.getObjectByName('Arena');
 // earth under the slabs
 const earth=new THREE.Mesh(new THREE.CircleGeometry(36,64).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x3b2f22,map:rep(TX.rock.map,14),normalMap:rep(TX.rock.nm,14),roughness:1}));
 earth.position.y=-.12;earth.receiveShadow=true;scene.add(earth);
 // player + boss rigs
 const kn=root.getObjectByName('Knight'),bo=root.getObjectByName('Boss');
 P={o:kn,rig:new Rig(kn,'K_'),pos:V(0,0,13),yaw:Math.PI,vel:V(),hp:100,maxHp:100,st:100,flasks:4,act:null,at:0,ph:0,lastStep:0,buf:null,bufT:0,inv:0,parryOK:false,hitDone:false,combo:0,dead:false,speed:0,cape:capeSetup(kn.getObjectByName('K_cape'),1)};
 B={o:bo,rig:new Rig(bo,'B_'),pos:V(0,0,-12),yaw:0,hp:3200,maxHp:3200,act:null,mv:null,at:0,ph:0,idle:1.6,state:'wait',stagT:0,hitDone:{},trackOn:true,leapFrom:null,leapTo:null,strafe:1,lastStep:0,hist:[],cape:capeSetup(bo.getObjectByName('B_cape'),2.5),halo:bo.getObjectByName('B_halo'),swordNode:bo.getObjectByName('B_sword')};
 B.o.position.copy(B.pos);P.o.position.copy(P.pos);
 B.light=new THREE.PointLight(0xffb85a,3,14,2);B.o.getObjectByName('B_head').add(B.light);B.light.position.set(0,.6,-.6);
 // halo glow sprite
 B.haloGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.6,1.05,.45),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55}));B.haloGlow.scale.setScalar(6);B.halo.add(B.haloGlow);
 // sword tip / base helpers for trails + hit points
 const mkPt=(par,z)=>{const e=new THREE.Object3D();e.position.set(0,0,z);par.add(e);return e};
 // after Y-up conversion the sword node's local blade axis is +Z(blender) -> +Y(three)
 const ks=kn.getObjectByName('K_sword'),bs=B.swordNode;
 P.bladeA=mkPt(ks,0);P.bladeB=mkPt(ks,0);B.bladeA=mkPt(bs,0);B.bladeB=mkPt(bs,0);
 P.bladeA.position.set(0,.25,0);P.bladeB.position.set(0,1.05,0);B.bladeA.position.set(0,1.0,0);B.bladeB.position.set(0,4.5,0);
 P.trail=new Trail(14,[1.6,1.5,1.3]);B.trail=new Trail(16,[2.2,1.4,.55]);
 P.shield=kn.getObjectByName('K_shield');
 buildGrass();buildLeaves();buildDecals();
}
function capeSetup(mesh,len){if(!mesh)return null;mesh.updateMatrix();const g0=mesh.geometry,src=g0.attributes.position,n=src.count,arr=new Float32Array(n*3);const v=V();
 for(let i=0;i<n;i++){v.fromBufferAttribute(src,i).applyMatrix4(mesh.matrix);arr[i*3]=v.x;arr[i*3+1]=v.y;arr[i*3+2]=v.z}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(arr,3));if(g0.attributes.uv){const u=g0.attributes.uv,ua=new Float32Array(u.count*2);for(let i=0;i<u.count;i++){ua[i*2]=u.getX(i);ua[i*2+1]=u.getY(i)}g.setAttribute('uv',new THREE.BufferAttribute(ua,2))}
 g.setIndex(g0.index);g.computeVertexNormals();mesh.geometry=g;mesh.position.set(0,0,0);mesh.quaternion.identity();mesh.scale.set(1,1,1);mesh.frustumCulled=false;return{mesh,base:arr.slice(),len}}
function capeUpdate(c,t,motion,lean){if(!c)return;const p=c.mesh.geometry.attributes.position,a=p.array,b=c.base;for(let i=0;i<a.length;i+=3){const y=b[i+1],d=Math.max(0,-y)/c.len,d2=d*d;
  a[i]=b[i]+Math.sin(t*2.1+y*1.7+b[i]*2)*.04*d*c.len;a[i+1]=b[i+1]+d2*motion*.12*c.len;a[i+2]=b[i+2]-d2*(motion*.55+.06)*c.len*.5+Math.sin(t*2.7+y*2.3)*.03*d*c.len-lean*d2*.3}
 p.needsUpdate=true;c.mesh.geometry.computeVertexNormals()}
function buildGrass(){const n=LOW?1800:3800;const geo=new THREE.PlaneGeometry(.8,.55,1,3);geo.translate(0,.275,0);const g2=geo.clone().rotateY(Math.PI/2),g3=geo.clone().rotateY(Math.PI/4);
 const merged=new THREE.BufferGeometry();const parts=[geo,g2,g3];const pos=[],uv=[],nor=[],idx=[];let off=0;parts.forEach(g=>{pos.push(...g.attributes.position.array);uv.push(...g.attributes.uv.array);g.attributes.normal.array.forEach((_,i)=>nor.push(i%3===1?1:0));idx.push(...g.index.array.map(i=>i+off));off+=g.attributes.position.count});
 merged.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));merged.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));merged.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));merged.setIndex(idx);
 grassMat=new THREE.MeshStandardMaterial({map:TX.grass,alphaTest:.45,side:THREE.DoubleSide,roughness:1,color:0xd8c48c});
 grassMat.onBeforeCompile=s=>{s.uniforms.time={value:0};grassMat.userData.s=s;s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',
  `#include <begin_vertex>
   vec3 ip=vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]);float w=sin(time*1.6+ip.x*.35+ip.z*.2)*.5+sin(time*3.1+ip.x*1.3)*.2;transformed.x+=w*uv.y*uv.y*.22;transformed.z+=w*uv.y*uv.y*.12;`)};
 const im=new THREE.InstancedMesh(merged,grassMat,n);const m=new THREE.Matrix4(),q=new THREE.Quaternion(),s=V();let k=0;
 for(let i=0;i<n*4&&k<n;i++){const r=Math.random()<.8?rand(15,25.5):rand(6,15),a=rand(0,TAU);const x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(r<14&&Math.random()<.65)continue;if(COLS.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<1.6))continue;
  q.setFromAxisAngle(V(0,1,0),rand(0,TAU));const sc=rand(.45,1.0)*(r>21?1.25:.85);s.set(sc,sc*rand(.8,1.3),sc);m.compose(V(x,-.02,z),q,s);im.setMatrixAt(k++,m)}
 im.count=k;im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}
function buildLeaves(){const n=LOW?160:340;leaves=[];const geo=new THREE.PlaneGeometry(.12,.08);const mat=new THREE.MeshStandardMaterial({color:0xe0a43c,emissive:0x5a3006,side:THREE.DoubleSide,roughness:.8});
 const im=new THREE.InstancedMesh(geo,mat,n);im.frustumCulled=false;scene.add(im);for(let i=0;i<n;i++)leaves.push({p:V(rand(-25,25),rand(0,14),rand(-30,20)),s:rand(.4,1.2),ph:rand(0,TAU),r:V(rand(0,TAU),rand(0,TAU),0)});leaves.im=im}
function updateLeaves(dt,t){if(!leaves)return;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();leaves.forEach((l,i)=>{l.p.y-=dt*.55*l.s;l.p.x+=dt*(.8+Math.sin(t*.7+l.ph)*.6);l.p.z+=dt*.35;
  if(l.p.y<0||l.p.x>28){l.p.set(rand(-28,22),rand(8,16),rand(-32,20))}e.set(l.r.x+t*2.3*l.s,l.r.y+t*1.7,Math.sin(t*3+l.ph));q.setFromEuler(e);m.compose(l.p,q,V(1,1,1));leaves.im.setMatrixAt(i,m)});leaves.im.instanceMatrix.needsUpdate=true}

/* decals: telegraph sigils, shockwave rings, nova wall, spear beams */
const DEC=[];let ringGeo,novaMesh,waveMesh;
function buildDecals(){ringGeo=new THREE.RingGeometry(.86,1,64).rotateX(-Math.PI/2);
 novaMesh=new THREE.Mesh(new THREE.CylinderGeometry(1,1,3.2,64,1,true),new THREE.MeshBasicMaterial({map:TX.beam,color:new THREE.Color(3,2,.8),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));novaMesh.visible=false;scene.add(novaMesh);
 waveMesh=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.6,.6),new THREE.MeshBasicMaterial({map:TX.beam,color:new THREE.Color(3,1.9,.7),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));waveMesh.visible=false;scene.add(waveMesh)}
function decal(kind,pos,size,life,col=[2.4,1.6,.7]){const mat=new THREE.MeshBasicMaterial({map:kind==='sigil'?TX.sigil:null,color:new THREE.Color(...col),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,side:THREE.DoubleSide});
 const geo=kind==='sigil'?new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2):ringGeo;const m=new THREE.Mesh(geo,mat);m.position.copy(pos);m.position.y=.05;m.scale.setScalar(size);scene.add(m);const d={m,kind,t:0,life,size};DEC.push(d);return d}
function beam(pos,life=.6){const mat=new THREE.MeshBasicMaterial({map:TX.beam,color:new THREE.Color(3.2,2.3,1),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 const g=new THREE.Group();for(let i=0;i<2;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.4,16),mat);p.rotation.y=i*Math.PI/2;p.position.y=8;g.add(p)}g.position.copy(pos);scene.add(g);DEC.push({m:g,kind:'beam',t:0,life,mat})}
function updateDecals(dt){for(let i=DEC.length-1;i>=0;i--){const d=DEC[i];d.t+=dt;const k=d.t/d.life;
  if(d.kind==='ring'){d.m.scale.setScalar(d.size*(.2+k*1.1));d.m.material.opacity=(1-k)}
  else if(d.kind==='sigil'){d.m.material.opacity=Math.min(1,d.t*3)*(k>.92?(1-k)/.08:1)*(.7+.3*Math.sin(d.t*14));d.m.rotation.y+=dt*.8}
  else if(d.kind==='beam'){d.mat.opacity=1-k;d.m.scale.set(1-k*.6,1,1-k*.6)}
  if(k>=1){scene.remove(d.m);DEC.splice(i,1)}}}

/* =================== input =================== */
const keys={},pressed={};let look={x:0,y:0},camYaw=Math.PI,camPitch=.28,lockOn=false,stick={x:0,y:0},pointerLocked=false;
const ACT={light:['KeyJ','M0'],heavy:['KeyL','M2'],roll:['Space','KeyK'],parry:['KeyQ','KeyF','KeyI'],lock:['Tab','M1','KeyO'],flask:['KeyR','KeyE'],pause:['Escape','KeyP']};
function press(a){pressed[a]=true}
addEventListener('keydown',e=>{if(e.code==='Tab')e.preventDefault();if(!keys[e.code]){for(const a in ACT)if(ACT[a].includes(e.code))press(a)}keys[e.code]=true;audioInit()});
addEventListener('keyup',e=>{keys[e.code]=false});
const gl=$('gl');
gl.addEventListener('mousedown',e=>{audioInit();if(G.state==='fight'&&!pointerLocked&&!isTouch){gl.requestPointerLock&&gl.requestPointerLock();return}for(const a in ACT)if(ACT[a].includes('M'+e.button))press(a)});
gl.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerlockchange',()=>{pointerLocked=document.pointerLockElement===gl});
addEventListener('mousemove',e=>{if(pointerLocked){look.x+=e.movementX;look.y+=e.movementY}});
// touch
let stickId=null,stickO={x:0,y:0},camTouch=null;
const sb=$('stickBase'),sk=$('stickKnob');
$('stickZone').addEventListener('touchstart',e=>{audioInit();const t=e.changedTouches[0];stickId=t.identifier;stickO={x:t.clientX,y:t.clientY};sb.style.display='block';sb.style.left=t.clientX+'px';sb.style.top=t.clientY+'px';e.preventDefault()},{passive:false});
addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier===stickId){let dx=t.clientX-stickO.x,dy=t.clientY-stickO.y;const m=Math.hypot(dx,dy),mx=55;if(m>mx){dx*=mx/m;dy*=mx/m}stick.x=dx/mx;stick.y=-dy/mx;sk.style.transform=`translate(${dx}px,${dy}px)`}
  else if(camTouch&&t.identifier===camTouch.id){look.x+=(t.clientX-camTouch.x)*1.6;look.y+=(t.clientY-camTouch.y)*1.6;camTouch.x=t.clientX;camTouch.y=t.clientY}}},{passive:false});
const endT=e=>{for(const t of e.changedTouches){if(t.identifier===stickId){stickId=null;stick.x=stick.y=0;sb.style.display='none';sk.style.transform=''}if(camTouch&&t.identifier===camTouch.id)camTouch=null}};
addEventListener('touchend',endT);addEventListener('touchcancel',endT);
$('touch').addEventListener('touchstart',e=>{audioInit();for(const t of e.changedTouches){const b=t.target.closest&&t.target.closest('.tbtn');if(b){press(b.dataset.a);b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),140);e.preventDefault()}
  else if(!t.target.closest('#stickZone')&&!camTouch){camTouch={id:t.identifier,x:t.clientX,y:t.clientY}}}},{passive:false});
// gamepad
const PADMAP={light:['r1'],heavy:['r2'],roll:['circle','cross'],parry:['l1'],lock:['r3','l2'],flask:['square']};let usingPad=false;
function usePad(on){if(usingPad===on)return;usingPad=on;document.body.classList.toggle('pad',on);if(on){isTouch=false;document.body.classList.remove('touch')}else{isTouch=TOUCHDEV;document.body.classList.toggle('touch',isTouch);Menu.clear()}showHelp()}
function padFrame(now){Pad.poll();if(Pad.active)usePad(true);if(!usingPad)return;
 if(!Pad.connected){usePad(false);if(G.state==='fight'&&!G.over&&!G.paused)togglePause();return}
 for(const k in Pad.held)if(!Pad.was[k]){audioInit();break}
 const root=G.state!=='fight'?$('title'):$('end').style.display==='flex'?$('end'):null;
 if(root){if(G.paused&&Pad.hit('circle','options','touchpad'))togglePause();else Menu.update(root,now);return}
 Menu.clear();for(const a in PADMAP)if(Pad.hit(...PADMAP[a]))press(a);
 if(Pad.hit('options','touchpad'))press('pause');look.x+=Pad.rx*14;look.y+=Pad.ry*9}
function moveAxis(){let x=(keys.KeyD?1:0)-(keys.KeyA?1:0),y=(keys.KeyW?1:0)-(keys.KeyS?1:0);if(usingPad&&(Pad.dx||Pad.dy)){x=Pad.dx;y=Pad.dy}if(stick.x||stick.y){x=stick.x;y=stick.y}const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}return{x,y,m:Math.min(1,m)}}

/* =================== HUD =================== */
function hud(){$('hp').querySelector('i').style.width=(P.hp/P.maxHp*100)+'%';$('hp').querySelector('b').style.width=(P.hp/P.maxHp*100)+'%';$('st').querySelector('i').style.width=P.st+'%';
 $('bhp').querySelector('i').style.width=(B.hp/B.maxHp*100)+'%';$('bhp').querySelector('b').style.width=(B.hp/B.maxHp*100)+'%';
 const f=$('flask');if(f.dataset.n!=P.flasks){f.dataset.n=P.flasks;f.innerHTML='';for(let i=0;i<4;i++){const s=document.createElement('span');if(i>=P.flasks)s.className='e';f.appendChild(s)}}}
function showDmg(n){G.dmgAcc+=n;G.dmgT=2.2;const d=$('dmg');d.textContent=Math.round(G.dmgAcc);d.style.opacity=1}
function bigText(txt,cls,sub,dur){const b=$('big');b.className='';b.textContent=txt;void b.offsetWidth;b.className=cls+' on';$('sub').textContent=sub||'';$('sub').className=sub?'on':'';if(dur)setTimeout(()=>{b.className=cls;$('sub').className=''},dur*1000)}
