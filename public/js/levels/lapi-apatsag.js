// 1. pálya: Az elsüllyedt apátság
// Új pályához másold le ezt a fájlt, írd át, és vedd fel a levels/index.js listájába.
// Tengelyek: x jobbra, z a néző felé nő. A hős délről (nagy z) észak felé halad.
import {noise,hyp,TAU,lerp} from '../util.js';
import {obstacles} from '../level.js';
import {forma,harang} from '../diszlet.js';
import {lang,langAnyag} from '../liderc.js';
export default {
 id:'lapi-apatsag',name:'Az elsüllyedt apátság',sub:'Törd szét a három láncot, és némítsd el a harangot.',
 bounds:{x0:-54,x1:56,z0:-104,z1:94},start:[0,80],
 // Szárazföld: körök [x,z,sugár], utak [x1,z1,x2,z2,félszélesség], épületek
 land:{circ:[[0,78,8.5],[4,32,15],[-32,31,11.5],[34,6,14],[0,-76,18.5],[-6,58,4.6]],
  caps:[[0,78,-6,58,2.8],[-6,58,2,42,2.8],[4,32,-32,31,2.9],[4,32,34,6,3.4],[4,30,0,-9,3.4],[34,6,12,-16,2.9],[-32,31,-31,4,2.7],[-31,4,-14,-17,2.8]],
  box:[{x:0,z:-18,hx:16.5,hz:13.5},{x:-36,z:-25,hx:10.5,hz:10},{x:-21.5,z:-24,hx:8.5,hz:3},{x:0,z:-46,hx:10,hz:16}]},
 pave:{circ:[[0,-76,17]],caps:[[4,.85],[2,.45],[3,.45],[5,.45],[7,.45]]}, // kövezett részek (út sorszáma, erősség)
 chains:[{x:-36,z:32},{x:38,z:4},{x:-39,z:-28}],
 gate:{x:0,z:-31,hx:4.2,hz:.8,tall:true},seal:{x:0,z:-60.8,hx:5,hz:.6},arena:{x:0,z:-76,r:16},
 inArena:(x,z)=>z<-65,pastGate:(x,z)=>z<-34,checkpoints:{mid:[4,31],gate:[0,-25],boss:[0,-56]},
 boss:{type:'boss',x:0,z:-86,lvl:8,title:['A Harangozó','Aki száz éve nem hagyja abba']},
 lines:{intro:'n_intro',chain:'n_chain',gate:'n_gate',boss:'b_intro',win:'n_victory'},
 // Ellenséges táborok: [x,z,[[típus,darab]…],szint]
 camps:[[-6,59,[['husk',3]],1],
  [1,47,[['husk',3],['reed',2]],1],
  [8,38,[['husk',4]],2],
  [-2,26,[['husk',3],['wisp',2]],2],
  [12,27,[['reed',5]],2],
  [-17,31,[['reed',4],['husk',2]],3],
  [-30,26,[['wisp',3],['husk',3]],3],
  [24,14,[['husk',4],['wisp',1]],3],
  [33,11,[['brute',1],['reed',3]],3],
  [35,-2,[['wisp',3],['husk',3]],4],
  [-29,12,[['reed',4],['wisp',1]],4],
  [2,8,[['brute',1],['husk',3]],4],
  [-8,-13,[['husk',5],['wisp',2]],5],
  [9,-22,[['brute',1],['reed',4]],5],
  [-30,-19,[['husk',4],['wisp',2]],5],
  [-32,-31,[['reed',4],['brute',1]],5],
  [22,-8,[['reed',4]],4],
  [-4,-39,[['husk',5],['wisp',2]],6],
  [4,-47,[['brute',2],['reed',3]],6],
  [0,-55,[['husk',5],['wisp',3]],7]],
 elites:[[9,34,'husk',2],[-27,36,'reed',3],[40,9,'brute',4],[-10,-26,'husk',5],[-42,-20,'wisp',5],[0,-52,'brute',7]],
 chests:[[-9,30,0],[-38,27,1],[30,-3,0],[43,4,1],[-13,-27.5,1],[-44,-31,2],[13,-28,0],[7.6,-57,1],[2,61,0]], // [x,z,minőség 0–2]
 trees:[[-9,81],[8,73],[-11,60],[7,49],[-9,39],[18,36],[-41,39],[-43,28],[-25,20],[46,14],[45,-4],[24,14],[-24,5],[21,-3],[-20,-33],[20,-28],[-49,-22],[-13,-66],[21,-68],[-22,-84],[13,-94],[-14,48],[14,58],[-18,70],[17,82],[-52,8],[52,26],[-34,50],[30,44]],
 lamps:[[-4.5,73.5,.3],[4.5,69,2.6],[-9.5,56,.2],[.0,49.5,0],[5.5,43.5,3],[-9,34.5,.5],[13,26,3],[-22,28.5,1.5],[-29,24,0],[-37,38.5,5],[22.5,20.5,3.6],[27,2.5,.3],[39,-3.5,2],[41,12,2.7],[-28.4,7,.4],[-22.6,-11,1],[-13.6,-7.5,.3],[13.6,-7.5,2.9],[-13.8,-28.6,5.6],[13.8,-28.6,3.7],[-5,-28.6,3.1],[5,-28.6,0],[-43.6,-17.6,.5],[-28.6,-32.4,3.6],[-8.2,-35,0],[8.2,-35,3.14],[-8.2,-50,0],[8.2,-50,3.14],[-7,-63.8,.2],[7,-63.8,3]], // [x,z,irány]
 candles:[[-12,-29.6],[12,-29.6],[-40,-33.8],[-33,-33.8],[-6,-59.6],[6,-59.6],[-45,-28],[0,-93],[-4,-92.4],[4,-92.4]],candleLights:[[-12,-29],[12,-29],[-37,-33],[0,-92],[-44,-27]],
 rays:[[-6,-37],[-5,-43],[-6,-52],[-10,-24],[-38,-27],[-9,-76],[8,-80]],
 graves(A,C,r){ for(let i=0;i<46;i++){const row=i%8,x=-6+row*3+(r()-.5)*1.1,z=23+Math.floor(i/8)*3.6+(r()-.5)*1.2;if(hyp(x-4,z-32)>13.5||Math.abs(x-3)<2.3||(Math.abs(z-32)<2.4&&x<4)||(x>9&&Math.abs(z-(29-(x-9)*.9))<3))continue;(r()<.7?A:C).push([x,-.12,z,(r()-.5)*.28,(r()-.5)*.6,(r()-.5)*.26,.85+r()*.35,0,0,.75+r()*.4])}
    for(const[x,z]of[[-27,39],[-24,25],[-40,24],[28,-2],[42,12],[26,12],[41,-3],[-5,76],[5,83]]){A.push([x,-.15,z,(r()-.5)*.4,r()*3,(r()-.5)*.35,1,0,0,.9])}
  C.push([8,-.1,79,.1,.4,-.08,1.35],[-30,-.1,37,0,1,.12,1.5])},
 ruins(w){const W=(...a)=>w.wall(...a);
    // udvar
    W(-16,-31,-5,-31,5.2);W(5,-31,16,-31,5.2);W(-16.4,-31,-16.4,-27,4.5);W(-16.4,-21,-16.4,-19,3.6);W(-16.4,-11,-16.4,-5,2.2);W(16.4,-31,16.4,-20,3.4);W(16.4,-11,16.4,-5,1.4);W(-16,-5,-5,-5,1.1);W(6,-5,16,-5,.9);
    w.arch(0,-31,7.6,4.2,0);w.arch(0,-5,8,3.2,0,{broken:true});w.arch(-16.4,-24,5,3.2,Math.PI/2);
    // könyvtárrom
    W(-46,-35,-26,-35,4.6);W(-46.4,-35,-46.4,-15,3.8);W(-26,-35,-26,-28.5,3);W(-26,-19.5,-26,-15,2);W(-46,-15,-37,-15,1.1);W(-33,-15,-26,-15,.9);
    // hajó
    W(-10,-61,-10,-32,4.4,{gap:[13,16]});W(10,-61,10,-32,2.1,{gap:[8,11]});for(const z of[-38,-46,-54])w.arch(0,z,14,3.6,0,{broken:z===-46});
    w.arch(0,-60.5,9,4,0);W(-10,-61,-6,-61,4.5);W(6,-61,10,-61,4.5);
    // harangtorony köríve
    for(let i=0;i<15;i++){const a=Math.PI*(1.02+i/14*.96)*1;const x=Math.cos(a)*17.6,z=-76+Math.sin(a)*17.6;if(Math.abs(x)<6.4&&z>-70)continue;const n=i%3===0;if(n){w.oszlop(x,z,i===6||i===12?2:5,{torott:i===6||i===12,ry:-a});continue}for(let y=0;y<2+w.r()*3.4;y+=.6)w.bricks.push([x,y+.2,z,-a+Math.PI/2+(w.r()-.5)*.08,0,1.35,.6,1.35,.8+w.r()*.35]);obstacles.push({x,z,r:.85,tall:true})}
    for(const a of[.35,.75,2.4,2.8]){const x=Math.cos(a)*17,z=-76+Math.sin(a)*17;w.oszlop(x,z,1,{torott:true,ry:-a})}
    // magányos boltívek
    w.arch(-6,58,5.2,2.6,.35,{broken:true});w.arch(33,17,6,3,.5,{broken:true});w.arch(-31,18,5.4,2.9,-.12);w.arch(4,46.5,6,3,.0,{broken:false});
 },
 props(w,{T,Build,mesh,charMat}){
    // az óriásharang az aréna végében
    const g=w.bigBell=new T.Group(),bl=harang(charMat,4.3);w.bbMat=bl.userData.mat;g.add(bl);g.position.set(0,-.5,-95.5);g.rotation.set(-.08,0,.17);w.s.add(g);w.lamps.push({x:.5,y:2.6,z:-88.6,c:0xff7a35,k:1.05,f:3});
    const gl=new T.Mesh(lang([[-.6,3.4,3.4,2.4,4.6,1],[0,.3,3.9,6,1.6,1]]),langAnyag('harang',[.2,.04,.004],[.42,.17,.03]));gl.renderOrder=5;g.add(gl);
    // leszakadt harangállvány gerendái és omladék a harang körül
    const Q=[[-5.2,.35,-92.6,.1,.5,.08,6.4],[5.6,.4,-93,-.05,-.7,.1,5.6],[-3.1,2.2,-98,.2,.35,.62,8.4],[4.4,3.1,-98.5,0,-.25,-.8,8.2],[-6.6,1.2,-96.5,.1,1.2,.35,5.2],[6.9,.3,-90.8,.2,.25,.02,3.6]].map(a=>[...a.slice(0,6),a[6],1.7,1.7,.9]);w.inst(forma('gerenda'),w.mFa2,Q);
    const O=[[],[],[]];for(let i=0;i<46;i++){const a=w.r()*Math.PI*1.25-.4,k=4.3+w.r()*2.1,x=Math.cos(a)*k*(i%2?1:-1),z=-95.3+Math.sin(a)*k*.75;if(z>-90.2)continue;const s=.3+w.r()*.75;O[i%3].push([x,s*.25-.1,z,w.r()*3,w.r()*6,w.r()*3,s,s*.7,s*.85,.75+w.r()*.4])}O.forEach((l,k)=>l.length&&w.inst(forma('ko'+k),w.mStone,l));
    // csónak a kezdőponton
    const bt=new T.Mesh(forma('csonak'),w.mFa);bt.castShadow=bt.receiveShadow=true;bt.position.set(1.5,-.28,87.3);bt.rotation.y=.35;w.s.add(bt);w.anim.push(t=>{bt.position.y=-.3+Math.sin(t*1.1)*.05;bt.rotation.z=Math.sin(t*.9)*.03});
 }};
