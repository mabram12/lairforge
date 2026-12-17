
/* =================== rig + pose animation =================== */
class Rig{
 constructor(root,prefix){this.root=root;this.p=prefix;this.j={};this.cur={};this.tgt={};this.direct={};
  root.traverse(o=>{if(o.name.startsWith(prefix)){const k=o.name.slice(prefix.length);this.j[k]=o;o.userData.rest=o.rotation.clone();o.userData.restPos=o.position.clone()}});
  for(const k in this.j){this.cur[k]=[0,0,0];this.tgt[k]=[0,0,0]}this.dy=0;this.dyT=0}
 set(pose){for(const k in this.tgt){const v=pose[k];const t=this.tgt[k];if(v){t[0]=v[0]||0;t[1]=v[1]||0;t[2]=v[2]||0}else{t[0]=t[1]=t[2]=0}}this.dyT=pose.y||0}
 update(dt,k=16){const a=1-Math.exp(-k*dt);for(const n in this.cur){const c=this.cur[n],t=this.tgt[n];c[0]+=(t[0]-c[0])*a;c[1]+=(t[1]-c[1])*a;c[2]+=(t[2]-c[2])*a;
   const j=this.j[n],r=j.userData.rest;j.rotation.set(r.x+c[0],r.y+c[1],r.z+c[2])}
  this.dy+=(this.dyT-this.dy)*a;this.j.hips.position.y=this.j.hips.userData.restPos.y+this.dy}
}
// blend two poses
function mixPose(a,b,t){const o={};const ks=new Set([...Object.keys(a),...Object.keys(b)]);
 for(const k of ks){if(k==='y'){o.y=lerp(a.y||0,b.y||0,t);continue}const x=a[k]||[0,0,0],y=b[k]||[0,0,0];o[k]=[lerp(x[0]||0,y[0]||0,t),lerp(x[1]||0,y[1]||0,t),lerp(x[2]||0,y[2]||0,t)]}return o}
// sample a keyed animation: keys=[[time,pose],...]
function sample(keys,t){if(t<=keys[0][0])return keys[0][1];for(let i=0;i<keys.length-1;i++){const[a,pa]=keys[i],[b,pb]=keys[i+1];if(t<=b)return mixPose(pa,pb,smooth((t-a)/(b-a)))}return keys[keys.length-1][1]}
const over=(base,ex)=>Object.assign({},base,ex);

/* ---------- player poses ---------- */
const PG={shoulderR:[-.35,0,-.12],elbowR:[-.7,0,0],handR:[.55,0,0],shoulderL:[-.55,.35,.2],elbowL:[-1.15,0,0],chest:[.06,0,0],y:-.03};
const PA={
 light1:{dur:.6,cancel:.38,stam:14,hit:[.17,.3,{dmg:82,range:2.7,arc:.95}],move:[[.08,.28,1.0]],sfx:[[.15,'swing']],keys:[
  [0,PG],[.15,over(PG,{chest:[.1,-.75,0],spine:[0,-.2,0],shoulderR:[-.25,-.6,-1.35],elbowR:[-.45,0,0],handR:[1.25,0,0],y:-.08})],
  [.3,over(PG,{chest:[.15,.85,0],spine:[0,.25,0],shoulderR:[-.15,1.9,-1.4],elbowR:[-.1,0,0],handR:[1.35,0,0],y:-.12})],[.6,PG]]},
 light2:{dur:.6,cancel:.38,stam:14,hit:[.17,.3,{dmg:82,range:2.7,arc:.95}],move:[[.06,.26,.9]],sfx:[[.14,'swing']],keys:[
  [0,over(PG,{chest:[.15,.85,0],shoulderR:[-.15,1.9,-1.4],handR:[1.35,0,0]})],[.13,over(PG,{chest:[.1,.9,0],spine:[0,.25,0],shoulderR:[-.3,2.0,-1.3],elbowR:[-.3,0,0],handR:[1.4,0,0],y:-.08})],
  [.3,over(PG,{chest:[.15,-.8,0],spine:[0,-.25,0],shoulderR:[-.2,-.7,-1.35],elbowR:[-.1,0,0],handR:[1.3,0,0],y:-.12})],[.6,PG]]},
 light3:{dur:.75,cancel:.5,stam:16,hit:[.25,.36,{dmg:96,range:3.1,arc:.45}],move:[[.18,.34,1.7]],sfx:[[.22,'swing']],keys:[
  [0,PG],[.18,over(PG,{chest:[-.05,-.5,0],shoulderR:[-.1,0,-.35],elbowR:[-1.7,0,0],handR:[1.55,0,0],y:-.1})],
  [.32,over(PG,{chest:[.35,.25,0],spine:[.1,0,0],shoulderR:[-1.5,.1,-.05],elbowR:[-.05,0,0],handR:[1.5,0,0],thighL:[-.6,0,0],kneeL:[.4,0,0],thighR:[.35,0,0],kneeR:[.5,0,0],y:-.2})],[.75,PG]]},
 heavy:{dur:1.05,cancel:.78,stam:26,hit:[.5,.62,{dmg:180,range:3.0,arc:.5}],move:[[.38,.6,1.2]],sfx:[[.46,'swingH']],keys:[
  [0,PG],[.4,over(PG,{chest:[-.3,0,0],spine:[-.1,0,0],shoulderR:[-2.95,.1,-.15],elbowR:[-.35,0,0],handR:[.1,0,0],shoulderL:[-2.5,-.3,.3],elbowL:[-.6,0,0],y:.02})],
  [.6,over(PG,{chest:[.45,0,0],spine:[.2,0,0],shoulderR:[-.85,0,0],elbowR:[-.1,0,0],handR:[1.45,0,0],shoulderL:[-.6,.3,.2],thighL:[-.9,0,0],kneeL:[.8,0,0],thighR:[.3,0,0],kneeR:[.9,0,0],y:-.3})],
  [.8,over(PG,{chest:[.35,0,0],shoulderR:[-.75,0,0],handR:[1.45,0,0],y:-.25})],[1.05,PG]]},
 roll:{dur:.72,cancel:.55,stam:18,iframe:[.04,.44],move:[[0,.55,5.4]],sfx:[[.05,'roll']],keys:[
  [0,PG],[.08,{chest:[.8,0,0],spine:[.5,0,0],neck:[.5,0,0],thighL:[-1.9,0,0],kneeL:[2.3,0,0],thighR:[-1.7,0,0],kneeR:[2.2,0,0],shoulderR:[-1.2,0,-.2],elbowR:[-1.4,0,0],shoulderL:[-1.2,0,.2],elbowL:[-1.6,0,0],y:-.5}],
  [.46,{chest:[.8,0,0],spine:[.5,0,0],neck:[.5,0,0],thighL:[-1.9,0,0],kneeL:[2.3,0,0],thighR:[-1.7,0,0],kneeR:[2.2,0,0],shoulderR:[-1.2,0,-.2],elbowR:[-1.4,0,0],shoulderL:[-1.2,0,.2],elbowL:[-1.6,0,0],y:-.5}],
  [.6,over(PG,{chest:[.3,0,0],thighL:[-.9,0,0],kneeL:[1.3,0,0],thighR:[-.2,0,0],kneeR:[.9,0,0],y:-.3})],[.72,PG]]},
 parry:{dur:.64,cancel:.45,stam:10,parry:[.05,.27],sfx:[[.04,'flick']],keys:[
  [0,PG],[.07,over(PG,{chest:[0,.45,0],shoulderL:[-1.35,-.75,.55],elbowL:[-.45,0,0],handL:[0,0,.3],shoulderR:[-.2,0,-.35],y:-.1})],
  [.22,over(PG,{chest:[0,-.25,0],shoulderL:[-1.05,.65,1.05],elbowL:[-.3,0,0],handL:[0,0,-.4],shoulderR:[-.2,0,-.4],y:-.12})],[.64,PG]]},
 flask:{dur:1.25,heal:.72,keys:[[0,PG],[.35,over(PG,{shoulderR:[-2.3,.5,.1],elbowR:[-2.1,0,0],handR:[.2,0,0]})],[.75,over(PG,{shoulderR:[-2.5,.45,.15],elbowR:[-2.3,0,0],neck:[-.35,0,0],head:[-.25,0,0]})],[1.25,PG]]},
 riposte:{dur:1.7,keys:[[0,PG],[.28,over(PG,{chest:[-.1,-.4,0],shoulderR:[-.25,0,-.3],elbowR:[-1.8,0,0],handR:[1.6,0,0],y:-.1})],
  [.5,over(PG,{chest:[.45,.3,0],spine:[.15,0,0],shoulderR:[-1.55,.05,0],elbowR:[0,0,0],handR:[1.55,0,0],thighL:[-.8,0,0],kneeL:[.6,0,0],thighR:[.4,0,0],kneeR:[.6,0,0],y:-.28})],
  [1.0,over(PG,{chest:[.45,.3,0],spine:[.15,0,0],shoulderR:[-1.55,.05,0],handR:[1.55,0,0],y:-.28})],
  [1.25,over(PG,{chest:[0,-.9,0],shoulderR:[-.3,-.8,-1.3],handR:[1.3,0,0],y:-.15})],[1.7,PG]],hit:[.5,.56,{dmg:0}],sfx:[[.45,'swingH']]},
 hurt:{dur:.55,keys:[[0,PG],[.1,over(PG,{chest:[-.45,.2,0],neck:[-.3,0,0],shoulderR:[-.1,0,-.6],shoulderL:[-.2,0,.6],y:-.12})],[.55,PG]]},
 down:{dur:1.9,iframe:[0,1.6],keys:[[0,PG],[.25,{hips:[-.6,0,0],chest:[-.5,0,0],neck:[-.4,0,0],thighL:[-1.2,0,0],kneeL:[1.6,0,0],thighR:[-1.0,0,0],kneeR:[1.5,0,0],shoulderR:[.4,0,-.5],shoulderL:[.4,0,.5],y:-.62}],
  [1.1,{hips:[-.3,0,0],chest:[.4,0,0],thighL:[-1.6,0,0],kneeL:[2.2,0,0],thighR:[-.4,0,0],kneeR:[1.9,0,0],shoulderR:[-.6,0,-.3],shoulderL:[-.4,0,.3],y:-.55}],[1.9,PG]]},
 die:{dur:3,keys:[[0,PG],[.4,{chest:[.5,0,0],neck:[.4,0,0],thighL:[-1.4,0,0],kneeL:[2.1,0,0],thighR:[-.3,0,0],kneeR:[2.2,0,0],shoulderR:[-.2,0,-.2],shoulderL:[-.2,0,.2],y:-.55}],
  [1.6,{hips:[1.2,0,0],chest:[.4,0,0],neck:[.3,0,0],thighL:[-1.2,0,0],kneeL:[.4,0,0],thighR:[-1.1,0,0],kneeR:[.3,0,0],shoulderR:[-2.4,0,-.3],shoulderL:[-2.4,0,.3],y:-.82}],[3,{hips:[1.45,0,0],chest:[.1,0,0],thighL:[-1.3,0,0],thighR:[-1.3,0,0],shoulderR:[-2.9,0,-.4],shoulderL:[-2.9,0,.4],y:-.85}]]},
};
function locoPose(ph,spd,t){// spd 0..1 (1 = run)
 const s=Math.sin(ph),c=Math.cos(ph),a=spd;const b=Math.sin(t*1.6)*.02;
 return{y:-.03-.06*a+Math.abs(c)*.05*a,hips:[0,s*.12*a,0],spine:[.05*a,-s*.08*a,0],chest:[.06+b+.12*a,-s*.14*a,0],neck:[-.05*a,s*.12*a,0],
  thighL:[-s*.75*a,0,0],kneeL:[(Math.max(0,c)*1.1+.15)*a,0,0],thighR:[s*.75*a,0,0],kneeR:[(Math.max(0,-c)*1.1+.15)*a,0,0],footL:[s*.2*a,0,0],footR:[-s*.2*a,0,0],
  shoulderR:[-.35+s*.35*a,0,-.12-.08*a],elbowR:[-.7-.2*a,0,0],handR:[.55,0,0],shoulderL:[-.55-s*.25*a,.35,.2],elbowL:[-1.15,0,0]}}
function strafePose(ph,side,t){const s=Math.sin(ph),c=Math.cos(ph);return over(PG,{y:-.06,thighL:[0,0,s*.3*side],thighR:[0,0,s*.3*side],kneeL:[Math.max(0,c)*.6,0,0],kneeR:[Math.max(0,-c)*.6,0,0],chest:[.1+Math.sin(t*1.6)*.02,0,0]})}

/* ---------- boss poses ---------- */
const BG={shoulderR:[-.25,0,-.25],elbowR:[-.55,0,0],handR:[1.0,0,0],shoulderL:[-.15,0,.28],elbowL:[-.35,0,0],chest:[.12,0,0],head:[.05,0,0],y:0};
const BUP=over(BG,{chest:[-.3,0,0],spine:[-.1,0,0],shoulderR:[-2.85,0,-.2],elbowR:[-.3,0,0],handR:[0,0,0],shoulderL:[-2.55,-.4,.25],elbowL:[-.7,0,0],head:[-.15,0,0]});
const BSLAM=over(BG,{chest:[.55,0,0],spine:[.25,0,0],shoulderR:[-.7,0,0],elbowR:[-.05,0,0],handR:[1.55,0,0],shoulderL:[-.9,-.3,.2],elbowL:[-.4,0,0],thighL:[-.9,0,0],kneeL:[.9,0,0],thighR:[.35,0,0],kneeR:[.8,0,0],y:-.55});
const BSWL=over(BG,{chest:[.1,-1.0,0],spine:[0,-.3,0],shoulderR:[-.25,-.7,-1.45],elbowR:[-.3,0,0],handR:[1.45,0,0],shoulderL:[-.5,0,.6],y:-.2});
const BSWR=over(BG,{chest:[.2,1.0,0],spine:[0,.35,0],shoulderR:[-.2,2.05,-1.45],elbowR:[-.05,0,0],handR:[1.45,0,0],shoulderL:[-.3,0,.9],thighL:[-.5,0,0],kneeL:[.5,0,0],y:-.35});
const BPULL=over(BG,{chest:[0,-.5,0],spine:[0,-.2,0],shoulderR:[-.3,-.2,-.35],elbowR:[-1.9,0,0],handR:[1.6,0,0],shoulderL:[-1.2,.4,.3],elbowL:[-.3,0,0],thighR:[.4,0,0],kneeR:[.6,0,0],y:-.4});
const BTHR=over(BG,{chest:[.45,.25,0],spine:[.2,0,0],shoulderR:[-1.55,0,0],elbowR:[0,0,0],handR:[1.55,0,0],shoulderL:[-.2,0,.8],thighL:[-1.0,0,0],kneeL:[.7,0,0],thighR:[.5,0,0],kneeR:[.5,0,0],y:-.6});
const BCROUCH=over(BG,{chest:[.6,0,0],spine:[.2,0,0],thighL:[-1.4,0,0],kneeL:[2.0,0,0],thighR:[-1.2,0,0],kneeR:[1.9,0,0],shoulderR:[-.6,0,-.5],shoulderL:[-.6,0,.5],y:-1.35});
const BAIR=over(BUP,{thighL:[-.9,0,0],kneeL:[1.4,0,0],thighR:[-.4,0,0],kneeR:[1.0,0,0]});
const BSKY=over(BG,{chest:[-.35,0,0],head:[-.5,0,0],neck:[-.2,0,0],shoulderR:[-3.05,.1,-.1],elbowR:[0,0,0],handR:[-.1,0,0],shoulderL:[-.6,0,1.1],elbowL:[-.2,0,0]});
const BKNEEL=over(BG,{hips:[.1,0,0],chest:[.55,0,0],neck:[.3,0,0],head:[.3,0,0],thighL:[-1.5,0,0],kneeL:[1.55,0,0],thighR:[.3,0,0],kneeR:[2.2,0,0],shoulderR:[-.5,0,-.3],elbowR:[-.3,0,0],handR:[1.3,0,0],shoulderL:[-.4,0,.3],y:-1.2});
const BSTAG=over(BG,{chest:[.75,.2,0],neck:[.45,0,0],head:[.3,0,0],thighL:[-1.4,0,0],kneeL:[1.6,0,0],thighR:[.25,0,0],kneeR:[2.1,0,0],shoulderR:[.2,0,-.7],elbowR:[-.2,0,0],handR:[.9,0,0],shoulderL:[-.1,0,.5],elbowL:[-.5,0,0],y:-1.25});
const BLHAND=over(BG,{shoulderL:[-2.6,-.3,.4],elbowL:[-.2,0,0],head:[-.3,0,0],chest:[-.15,0,0]});
const BSTOMPUP=over(BG,{thighL:[-1.35,0,.1],kneeL:[1.3,0,0],chest:[-.1,0,0],y:.1});
const BSTOMP=over(BG,{thighL:[-.3,0,.1],kneeL:[.2,0,0],chest:[.35,0,0],y:-.3});
const BMOVES={
 slam:{dur:2.1,track:.85,range:[0,5.5],parry:1,keys:[[0,BG],[.85,BUP],[1.02,BUP],[1.2,BSLAM],[1.6,BSLAM],[2.1,BG]],hits:[[1.12,1.25,{sh:'line',len:6.6,w:1.6,dmg:38,impact:5.6}]],move:[[.9,1.2,1.2]],sfx:[[1.04,'bswing']]},
 delay:{dur:2.9,track:1.75,range:[0,5.5],parry:1,keys:[[0,BG],[.8,BUP],[1.75,over(BUP,{chest:[-.42,0,0],shoulderR:[-3.0,0,-.15]})],[1.93,BSLAM],[2.3,BSLAM],[2.9,BG]],hits:[[1.85,1.97,{sh:'line',len:6.6,w:1.6,dmg:42,impact:5.6}]],move:[[1.75,1.93,1.4]],sfx:[[1.76,'bswing']]},
 sweep:{dur:1.75,track:.6,range:[0,6.2],parry:1,keys:[[0,BG],[.65,BSWL],[.92,BSWR],[1.25,BSWR],[1.75,BG]],hits:[[.72,.9,{sh:'arc',r:6.4,a:1.35,dmg:32}]],move:[[.6,.9,1.6]],sfx:[[.66,'bswing']]},
 combo:{dur:3.3,track:.55,track2:[[1.0,1.3],[1.75,2.15]],range:[0,6],parry:1,keys:[[0,BG],[.55,BSWL],[.8,BSWR],[1.25,over(BSWR,{shoulderR:[-.3,2.2,-1.3],chest:[.1,1.1,0]})],[1.48,BSWL],[1.75,BSWL],[2.1,BUP],[2.32,BSLAM],[2.75,BSLAM],[3.3,BG]],
  hits:[[.6,.78,{sh:'arc',r:6.3,a:1.3,dmg:28}],[1.3,1.46,{sh:'arc',r:6.3,a:1.3,dmg:28}],[2.24,2.36,{sh:'line',len:6.6,w:1.6,dmg:36,impact:5.6}]],move:[[.5,.8,1.4],[1.25,1.48,1.2],[2.1,2.3,1.4]],sfx:[[.56,'bswing'],[1.27,'bswing'],[2.16,'bswing']]},
 thrust:{dur:2.0,track:.82,range:[3,9],parry:1,keys:[[0,BG],[.75,BPULL],[.9,BPULL],[1.08,BTHR],[1.45,BTHR],[2.0,BG]],hits:[[.95,1.1,{sh:'line',len:7.8,w:1.3,dmg:34}]],move:[[.9,1.08,6.2]],sfx:[[.9,'bswing']]},
 leap:{dur:2.6,track:.65,range:[7,30],parry:0,glint:.15,keys:[[0,BG],[.55,BCROUCH],[.7,BAIR],[1.12,BAIR],[1.32,BSLAM],[1.8,BSLAM],[2.6,BG]],hits:[[1.3,1.42,{sh:'circle',off:2.6,r:4.6,dmg:44,kd:1,impact:2.6}]],leap:[.62,1.32,7],sfx:[[.6,'jump']]},
 stomp:{dur:1.6,track:.3,range:[0,4.3],parry:0,keys:[[0,BG],[.5,BSTOMPUP],[.62,BSTOMP],[1.0,BSTOMP],[1.6,BG]],hits:[[.6,.7,{sh:'circle',off:0,r:4.0,dmg:22,kd:1,impact:0}]]},
 nova:{dur:3.0,track:.4,range:[0,30],parry:0,p2:1,keys:[[0,BG],[.9,BSKY],[1.3,BSKY],[1.55,BSLAM],[2.3,BSLAM],[3.0,BG]],nova:1.5,sfx:[[.2,'charge']]},
 spears:{dur:2.7,track:2.7,range:[5,30],parry:0,p2:1,keys:[[0,BG],[.7,BLHAND],[1.8,BLHAND],[2.7,BG]],spears:.6,sfx:[[.3,'charge']]},
 wave:{dur:2.3,track:.95,range:[4,22],parry:1,p2:1,keys:[[0,BG],[.85,BUP],[1.08,BSLAM],[1.6,BSLAM],[2.3,BG]],hits:[[1.0,1.12,{sh:'line',len:6.6,w:1.6,dmg:36,impact:5.6}]],wave:1.12,sfx:[[.9,'bswing']]},
 spin:{dur:2.6,track:.6,range:[0,6.5],parry:0,p2:1,glint:.1,keys:[[0,BG],[.6,BSWL],[.75,BSWR],[1.95,BSWR],[2.6,BG]],spin:[.7,1.9,2],hits:[[.75,1.3,{sh:'arc',r:6.4,a:3.2,dmg:26,multi:1}],[1.3,1.9,{sh:'arc',r:6.4,a:3.2,dmg:26}]],sfx:[[.72,'bswing'],[1.25,'bswing']]},
};
function bossLoco(ph,spd,t){const s=Math.sin(ph),c=Math.cos(ph),a=spd,b=Math.sin(t*1.1)*.03;
 return over(BG,{y:-.04*a+Math.abs(c)*.08*a,hips:[0,s*.1*a,0],chest:[.12+b+.08*a,-s*.1*a,0],thighL:[-s*.5*a,0,0],kneeL:[(Math.max(0,c)*.9+.1)*a,0,0],thighR:[s*.5*a,0,0],kneeR:[(Math.max(0,-c)*.9+.1)*a,0,0],
  shoulderL:[-.15+s*.25*a,0,.28],shoulderR:[-.25-s*.12*a,0,-.25],head:[.05-b,0,0]})}
