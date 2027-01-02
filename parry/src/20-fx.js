
/* =================== shared materials + effects =================== */
// Faceted, oily, faintly iridescent surface used for everything that is not from here.
function iriMat(o={}){return new THREE.ShaderMaterial({uniforms:{uBase:{value:new THREE.Color(o.base||0x8f8a7c)},uGlow:{value:new THREE.Color(o.glow||0x9fd8ff)},heat:{value:0},peril:{value:0},alpha:{value:o.alpha===undefined?1:o.alpha},iri:{value:o.iri===undefined?.8:o.iri},spec:{value:o.spec===undefined?1.5:o.spec},time:U.time},
 transparent:!!o.transparent,depthWrite:!o.transparent,side:o.side||THREE.FrontSide,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,
 vertexShader:`varying vec3 vN,vV,vP;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vP=position;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform vec3 uBase,uGlow;uniform float heat,peril,alpha,iri,time,spec;varying vec3 vN,vV,vP;
 vec3 pal(float t){return .5+.5*cos(6.2831*(t+vec3(0.,.33,.67)));}
 void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float ndv=clamp(dot(n,normalize(vV)),0.,1.);float fr=pow(1.-ndv,2.4);
  float d=max(dot(n,normalize(vec3(.35,.8,.5))),0.),d2=max(dot(n,normalize(vec3(-.6,.1,-.7))),0.);
  vec3 ir=pal(ndv*1.25+dot(vP,vec3(.21,.13,.17))+time*.04);
  vec3 c=uBase*(.1+.75*d+.25*d2)+ir*fr*iri+uGlow*(fr*.9+heat*(.7+fr*1.6)+pow(d,24.)*spec);
  c=mix(c,vec3(4.2,.16,.1)*(.35+fr*1.6+heat),peril);
  gl_FragColor=vec4(c,alpha);}`})}
const glowMat=(col,mul=2,o={})=>{const c=new THREE.Color(col).multiplyScalar(mul);return new THREE.MeshBasicMaterial(Object.assign({color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide},o))};

class FX{
 constructor(scene){this.scene=scene;const N=this.N=LOW?500:900;this.n=0;
  this.pos=new Float32Array(N*3);this.col=new Float32Array(N*3);this.siz=new Float32Array(N);this.vel=new Float32Array(N*3);this.life=new Float32Array(N);this.max=new Float32Array(N);this.grav=new Float32Array(N);this.drag=new Float32Array(N);this.base=new Float32Array(N*4);
  const g=this.geo=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('color',new THREE.BufferAttribute(this.col,3));g.setAttribute('size',new THREE.BufferAttribute(this.siz,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{sc:{value:1}},
   vertexShader:`attribute float size;attribute vec3 color;varying vec3 vC;uniform float sc;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*sc/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec3 vC;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.0,length(d));gl_FragColor=vec4(vC*a*a,1.);}`});
  this.pm=m;this.pts=new THREE.Points(g,m);this.pts.frustumCulled=false;scene.add(this.pts);
  this.rings=[];const rg=new THREE.RingGeometry(.965,1,72);
  for(let i=0;i<14;i++){const r=new THREE.Mesh(rg,glowMat(0xffffff,1));r.visible=false;scene.add(r);this.rings.push({m:r,t:9,d:1})}
  this.arcs=[];this.tw=[]}
 p(x,y,z,vx,vy,vz,life,size,r,g,b,grav=0,drag=1){const i=this.n;this.n=(this.n+1)%this.N;this.pos[i*3]=x;this.pos[i*3+1]=y;this.pos[i*3+2]=z;this.vel[i*3]=vx;this.vel[i*3+1]=vy;this.vel[i*3+2]=vz;
  this.life[i]=this.max[i]=life;this.base[i*4]=r;this.base[i*4+1]=g;this.base[i*4+2]=b;this.base[i*4+3]=size;this.grav[i]=grav;this.drag[i]=drag}
 // burst of sparks; dir optional bias
 sparks(at,n,col,o={}){const c=new THREE.Color(col),sp=o.speed||9,sz=o.size||26,mul=o.mul||3;for(let i=0;i<n;i++){const a=rand(0,TAU),u=rand(-1,1),s=Math.sqrt(1-u*u),v=sp*rand(.25,1);
   let vx=s*Math.cos(a)*v,vy=u*v,vz=s*Math.sin(a)*v;if(o.dir){vx+=o.dir.x*sp*.8;vy+=o.dir.y*sp*.8;vz+=o.dir.z*sp*.8}
   this.p(at.x,at.y,at.z,vx,vy,vz,rand(.25,o.life||.7),sz*rand(.5,1.2),c.r*mul,c.g*mul,c.b*mul,o.grav===undefined?14:o.grav,o.drag||2.2)}}
 mote(at,col,size=20,life=.6,vel){const c=_c.set(col);this.p(at.x,at.y,at.z,vel?vel.x:0,vel?vel.y:0,vel?vel.z:0,life,size,c.r*2,c.g*2,c.b*2,0,1)}
 ring(at,col,r0,r1,dur,normal,mul=2.5){const R=this.rings.reduce((a,b)=>a.t/a.d>b.t/b.d?a:b);R.t=0;R.d=dur;R.r0=r0;R.r1=r1;R.mul=mul;R.c=new THREE.Color(col);R.m.position.copy(at);
  if(normal)aim(R.m.quaternion,normal);else R.m.rotation.set(-Math.PI/2,0,0);R.m.visible=true;return R}
 // crescent slash: centre, facing quaternion, radius, colour, duration
 arc(at,quat,rad,col,dur=.22,span=2.4,mul=3){let a=this.arcs.find(a=>a.t>=a.d);if(!a){if(this.arcs.length>10)return;const m=new THREE.Mesh(arcGeo(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
    uniforms:{col:{value:new THREE.Color()},k:{value:0},span:{value:1}},vertexShader:`attribute float a;varying float vA;varying float vR;uniform float span;void main(){vA=a;vR=uv.x;float th=(a-.5)*span;float r=mix(.62,1.,uv.x);vec3 p=vec3(sin(th)*r,0.,cos(th)*r);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform vec3 col;uniform float k;varying float vA,vR;void main(){float head=smoothstep(k*1.6-.9,k*1.6,vA)*step(vA,k*1.6+.02);float e=vR*vR;float f=head*e*(1.-smoothstep(.55,1.,k));gl_FragColor=vec4(col*f,1.);}`}));
   m.frustumCulled=false;this.scene.add(m);a={m};this.arcs.push(a)}
  a.t=0;a.d=dur;a.m.position.copy(at);a.m.quaternion.copy(quat);a.m.scale.setScalar(rad);a.m.material.uniforms.col.value.set(col).multiplyScalar(mul);a.m.material.uniforms.span.value=span;a.m.visible=true;return a}
 update(dt){const{pos,vel,life,max,col,siz,base,grav,drag,N}=this;for(let i=0;i<N;i++){if(life[i]<=0){if(siz[i]!==0)siz[i]=0;continue}life[i]-=dt;const k=Math.max(0,life[i]/max[i]),dg=Math.exp(-drag[i]*dt);
   vel[i*3]*=dg;vel[i*3+1]=vel[i*3+1]*dg-grav[i]*dt;vel[i*3+2]*=dg;pos[i*3]+=vel[i*3]*dt;pos[i*3+1]+=vel[i*3+1]*dt;pos[i*3+2]+=vel[i*3+2]*dt;
   if(grav[i]>0&&pos[i*3+1]<.03){pos[i*3+1]=.03;vel[i*3+1]*=-.4}
   col[i*3]=base[i*4]*k;col[i*3+1]=base[i*4+1]*k;col[i*3+2]=base[i*4+2]*k;siz[i]=base[i*4+3]*(.4+.6*k)}
  this.geo.attributes.position.needsUpdate=this.geo.attributes.color.needsUpdate=this.geo.attributes.size.needsUpdate=true;this.pm.uniforms.sc.value=VH*R.getPixelRatio()/900;
  for(const r of this.rings){if(!r.m.visible)continue;r.t+=dt;const k=r.t/r.d;if(k>=1){r.m.visible=false;continue}const e=1-(1-k)*(1-k);r.m.scale.setScalar(lerp(r.r0,r.r1,e));r.m.material.color.copy(r.c).multiplyScalar(r.mul*(1-k))}
  for(const a of this.arcs){if(a.t>=a.d)continue;a.t+=dt;if(a.t>=a.d){a.m.visible=false;continue}a.m.material.uniforms.k.value=a.t/a.d}}
}
const _c=new THREE.Color();
let _arcGeo=null;
function arcGeo(){if(_arcGeo)return _arcGeo;const S=28,pos=[],uv=[],a=[],idx=[];for(let i=0;i<=S;i++){for(let j=0;j<2;j++){pos.push(0,0,0);uv.push(j,i/S);a.push(i/S)}if(i<S){const b=i*2;idx.push(b,b+1,b+2,b+1,b+3,b+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('a',new THREE.Float32BufferAttribute(a,1));g.setIndex(idx);return _arcGeo=g}

// ribbon that follows two points (blade trail, scarf)
class Ribbon{constructor(scene,n,col,mul=2.5){this.n=n;this.pos=new Float32Array(n*6);const al=new Float32Array(n*2),idx=[];for(let i=0;i<n;i++){al[i*2]=al[i*2+1]=1-i/(n-1);if(i<n-1){const b=i*2;idx.push(b,b+1,b+2,b+1,b+3,b+2)}}
  const g=this.geo=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('al',new THREE.BufferAttribute(al,1));g.setIndex(idx);
  this.mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{col:{value:new THREE.Color(col).multiplyScalar(mul)},pow:{value:0}},
   vertexShader:'attribute float al;varying float vA;void main(){vA=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 col;uniform float pow;varying float vA;void main(){gl_FragColor=vec4(col*vA*vA*pow,1.);}'});
  this.mesh=new THREE.Mesh(g,this.mat);this.mesh.frustumCulled=false;scene.add(this.mesh);this.started=false}
 push(a,b){const p=this.pos;if(!this.started){for(let i=0;i<this.n;i++){p[i*6]=a.x;p[i*6+1]=a.y;p[i*6+2]=a.z;p[i*6+3]=b.x;p[i*6+4]=b.y;p[i*6+5]=b.z}this.started=true}
  p.copyWithin(6,0,(this.n-1)*6);p[0]=a.x;p[1]=a.y;p[2]=a.z;p[3]=b.x;p[4]=b.y;p[5]=b.z;this.geo.attributes.position.needsUpdate=true}}

// Black-glass floor. Real mirror on desktop, a cheaper sheen on phones. pattern 0 = concentric sigils, 1 = long water lane
function makeFloor(scene,w,h,pattern,c1,c2){
 const uni={color:{value:new THREE.Color(0x7f7f7f)},tDiffuse:{value:null},textureMatrix:{value:new THREE.Matrix4()},time:U.time,c1:{value:new THREE.Color(c1)},c2:{value:new THREE.Color(c2)},pulse:{value:new THREE.Vector4(0,0,-1,0)},glow:{value:1}};
 const vs=`uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vW;void main(){vUv=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const fs=`uniform sampler2D tDiffuse;uniform float time,glow;uniform vec3 c1,c2;uniform vec4 pulse;varying vec4 vUv;varying vec3 vW;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec2 p=vW.xz;float rip=n(p*1.3+time*.25)+n(p*3.1-time*.18)*.5;
  vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(V.y,0.),3.);
  vec3 base=vec3(.006,.009,.014);
  #ifdef REFL
   vec4 uv=vUv;uv.xy+=(rip-.75)*RIP*uv.w;vec3 rf=texture2DProj(tDiffuse,uv).rgb;base+=rf*(.1+.55*fr);
  #else
   base+=mix(c1,c2,.5)*.05*fr;
  #endif
  float g=0.;
  #if PATTERN==0
   float r=length(p),a=atan(p.y,p.x);
   g+=smoothstep(.035,.0,abs(r-14.))*1.2+smoothstep(.02,.0,abs(r-13.6))*.5+smoothstep(.02,0.,abs(r-7.))*.35+smoothstep(.015,0.,abs(r-3.2))*.3;
   float seg=floor(a*9./3.14159+time*.02);float tk=step(.55,h(vec2(seg,floor(r*.5))));
   g+=tk*smoothstep(.475,.495,abs(fract(r*.5)-.5))*.3*step(r,14.)*step(7.,r);
   g+=smoothstep(.485,.497,abs(fract(a*9./3.14159)-.5))*.25*step(3.2,r)*step(r,7.);
   float edge=smoothstep(14.,15.5,r);base*=1.-edge;g*=1.-smoothstep(14.2,14.4,r);
   float pr=abs(length(p-pulse.xy)-pulse.z);g+=smoothstep(.5,0.,pr)*pulse.w*2.;
  #else
   g+=smoothstep(.03,0.,abs(abs(p.y)-2.2))*.5+smoothstep(.485,.497,abs(fract(p.x*.25)-.5))*.2*step(abs(p.y),2.2);
   g+=smoothstep(.4,0.,abs(p.x-pulse.x))*pulse.w*step(abs(p.y),2.5);
   base*=1.-smoothstep(13.,19.,abs(p.x))*.9;
  #endif
  vec3 c=base+mix(c1,c2,rip*.6)*g*glow*(1.4+.5*sin(time*1.3+p.x));
  float fog=smoothstep(18.,60.,length(cameraPosition-vW));c=mix(c,vec3(0.),fog*.9);
  gl_FragColor=vec4(c,1.);}`;
 const geo=new THREE.PlaneGeometry(w,h);let m;
 if(!LOW){m=new Reflector(geo,{textureWidth:Math.min(1024,innerWidth*.6|0),textureHeight:Math.min(1024,innerHeight*.6|0),clipBias:.003,shader:{uniforms:uni,vertexShader:vs,fragmentShader:'#define REFL\n#define RIP '+(pattern?'.009':'.006')+'\n#define PATTERN '+pattern+'\n'+fs}});m.uni=m.material.uniforms}
 else{m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:uni,vertexShader:vs,fragmentShader:'#define PATTERN '+pattern+'\n'+fs}));m.uni=uni}
 m.rotation.x=-Math.PI/2;scene.add(m);return m}
