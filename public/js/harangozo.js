// A Harangozó, az apátság átkozott apátja: a feje helyén megrepedt harang izzik. Háló: harangozo-mesh.js, közös alap: szorny.js
import * as T from '../vendor/three.bundle.js';
import * as D from './harangozo-mesh.js';
import {makeSzorny} from './szorny.js';
import {photo,cloak} from './hosmodell.js';
import {lang,langAnyag,lidercIdo} from './liderc.js';
import {lerp,damp} from './util.js';
const K=.0047,FL=908,CX=268,Y=p=>(FL-p)*K,A={name:'harangozo',w:D.W,h:D.H,C:{off:2234,w:300}};
const J={hips:['',268,420,2],spine:['hips',268,370,2],chest:['spine',268,290,0],head:['chest',268,182,-6],armR:['chest',156,228,-20,-.32],foreR:['armR',112,364,-29,-.38],handR:['foreR',60,495,11,-.38],armL:['chest',380,228,-20,.32],foreL:['armL',424,364,-29,.38],handL:['foreL',476,495,11,.38],legR:['hips',222,440,2,0],shinR:['legR',222,680,2,0],legL:['hips',314,440,2,0],shinL:['legL',314,680,2,0],pauR:['chest',160,225,-20],pauL:['chest',376,225,-20],ruE:['hips',268,425,60],ruH:['hips',268,425,-60],stR:['hips',226,402,88],stL:['hips',323,402,88]};
[[207,86],[240,94],[280,98],[316,94],[348,86]].forEach(([x,z],i)=>J['cs'+i]=['hips',x,402,z]);
function sway(b,{f,l,af,as,vy,ph,t,A:M,atk},S){const {sin,cos,min,max}=Math,L=b.legL.rotation.x,Q=b.legR.rotation.x,h=b.hips.rotation.x;
  // a csuha a lépések és a lendület szerint hullámzik
  b.ruE.rotation.x=S('ex',min(L,Q,0)*.42+f*.028+sin(t*1.3)*.02,60,8);b.ruH.rotation.x=S('hx',max(L,Q,0)*.42+f*.04+sin(t*1.2+1)*.02,60,8);b.ruE.rotation.z=b.ruH.rotation.z=S('rz',-l*.03-vy*.05+sin(t*.8)*.012,50,7);
  b.stR.rotation.x=S('sr',max(-.55,min(.1,Q*.55+f*.03-.02+sin(t*1.5)*.02)),70,7);b.stL.rotation.x=S('sl',max(-.55,min(.1,L*.55+f*.03-.02+sin(t*1.5+1)*.02)),70,7);b.stR.rotation.z=b.stL.rotation.z=S('sz',-l*.04-vy*.05,60,6);
  for(let i=0;i<5;i++){const q=i*1.1,o=b['cs'+i].rotation;o.x=S('c'+i,max(-.9,min(.12,f*.04-af*.01+sin(ph*2+q)*M*.2+sin(t*1.7+q)*.05+min(L,Q,0)*.35-h*.8-.03)),70+i*4,2.2);o.z=S('d'+i,sin(ph+q)*M*.22-as*.008+sin(t*1.3+q*2)*.07-vy*.06,64+i*5,2.2)}
  for(const k of 'RL'){const r=b['arm'+k].rotation,p=b['pau'+k].rotation,z=k==='R'?-.32:.32;p.x=r.x*(r.x<-1?.28:.32);p.z=(r.z-z)*.55+(k==='R'?-1:1)*min(.4,max(0,-r.x-1)*.28)}
  // a harangfej lassan ring, támadáskor hátralendül és felizzik; a fény a harc szakaszaival erősödik
  b.head.rotation.z=S('fz',sin(t*.9)*.05+sin(ph)*M*.05-as*.004,26,2.4);b.head.rotation.x+=S('fk',-af*.004-atk*.12+sin(t*.7)*.02,30,3);
  const w=b.duh||1,p=1+sin(t*2.1)*.12+sin(t*5.3)*.05,i=(.5+w*.24)*p*(1+atk*.75);b.mat.userData.u.uGlow.value=damp(b.mat.userData.u.uGlow.value,i*1.15,9,1/60);b.tuz.scale.setScalar(damp(b.tuz.scale.x,.42+w*.15+atk*.35,8,1/60)*(1+sin(t*7)*.03));lidercIdo();b.handL.rotation.x=S('hl',-.08-atk*.4+sin(t*1.2)*.05,70,11)}
let gt;
export function makeHarangozo(charMat,mesh){
  const b=makeSzorny(charMat,{name:'harangozo',key:'boss',mesh:D,K,CX,FL,J,rim:0xff8a4a,rk:.06,gain:1.12,anim:{hunch:.02,splay:.02,asp:.14,rk:.5,skirt:1,two:1},sway}),u=b.mat.userData.u;
  const cm=photo(charMat,A,true,0xff8a4a,.12,1.15);for(const k in u)cm.userData.u[k]=u[k];
  const cy=Y(290),cape=cloak(b,{A,mat:cm,mesh,U:17,V:21,len:3.32,wid:v=>lerp(.78,1.6,v**.85),arc:1.12,stiff:.12,pin:a=>[Math.sin(a)*.43,Y(186)-cy-Math.abs(a)*.02,-Math.cos(a)*.26-.05],start:[Y(186),-.36],
    rx:[[0,.88],[.25,.79],[1,.66],[1.5,.59],[2.4,.45],[2.7,.46],[3.15,.5],[3.4,.4],[3.7,.25]],rz:[[0,.6],[.25,.55],[1,.47],[1.5,.42],[2.4,.38],[2.7,.4],[3.15,.44],[3.4,.36],[3.7,.25]]}),post=b.post;
  gt||=lang([[0,-.1,0,.62,.95,0],[0,-.12,0,1.25,1.1,1]]);b.tuz=new T.Mesh(gt,langAnyag('tuz',[.62,.13,.01],[1.25,.62,.16]));b.tuz.frustumCulled=false;b.tuz.renderOrder=5;b.tuz.position.set(0,(182-140)*K,.03);b.head.add(b.tuz);
  b.post=(s,dt)=>{post(s,dt);cape(s,dt)};b.halott=dt=>{post({t:0,ph:0,mv:0},dt);cape({mv:0},dt);b.tuz.scale.setScalar(Math.max(.001,b.tuz.scale.x*.97));u.uGlow.value*=.985};return b}
