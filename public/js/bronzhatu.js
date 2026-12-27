// A Bronzhátú: vízbe fúlt harangöntő, hátára forrt harangpáncéllal. Háló: bronzhatu-mesh.js, közös alap: szorny.js
import * as D from './bronzhatu-mesh.js';
import {makeSzorny} from './szorny.js';
const J={hips:['',263,470,-5],spine:['hips',263,385,16],chest:['spine',263,300,36],head:['chest',263,178,88],armR:['chest',135,198,46,-.31],foreR:['armR',87,346,40,-.263],handR:['foreR',51,480,76,-.263],armL:['chest',391,198,46,.31],foreL:['armL',439,346,40,.263],handL:['foreL',475,480,76,.263],legR:['hips',205,490,-3,-.253],shinR:['legR',158,672,-20,-.146],legL:['hips',321,490,-3,.253],shinL:['legL',368,672,-20,.146],pauR:['chest',135,205,46],pauL:['chest',391,205,46],skF:['hips',263,420,80],skB:['hips',263,420,-90],lan1:['hips',197,418,104],lan2:['hips',214,422,108],lanB:['hips',320,418,-104]};
function sway(b,{f,l,af,as,vy,ph,t,A,atk},S){const {sin,min,max}=Math,L=b.legL.rotation.x,Q=b.legR.rotation.x,h=b.hips.rotation.x;
  b.skF.rotation.x=S('fx',min(L,Q,0)*.6+f*.03+sin(t*1.4)*.02,80,9);b.skB.rotation.x=S('bx',max(L,Q,0)*.6+f*.05+sin(t*1.3+1)*.02,80,9);b.skF.rotation.z=b.skB.rotation.z=S('fz',-l*.03-vy*.03,60,7);
  // súlyos láncok: lassan, nagyot lengenek
  let i=0;for(const k of['lan1','lan2','lanB']){const q=i++*1.3;b[k].rotation.x=S(k,min(1,max(-.9,f*.05-af*.01+sin(ph*2+q)*A*.2+sin(t*1.2+q)*.04-h+(k==='lanB'?0:min(L,Q,0)*.35))),45,2.4);b[k].rotation.z=S(k+'z',sin(ph+q)*A*.28-as*.008+sin(t*.9+q)*.05-vy*.05,45,2.4)}
  // a vállvért csak részben követi a kart, így nem csavarodik el
  for(const k of 'RL'){const r=b['arm'+k].rotation,p=b['pau'+k].rotation,z=k==='R'?-.31:.31;p.x=r.x*(r.x<-1?.3:.34);p.z=(r.z-z)*.6+(k==='R'?-1:1)*Math.min(.45,Math.max(0,-r.x-1)*.3)}
  b.chest.rotation.z+=sin(ph)*A*.012;b.handL.rotation.x=S('l',-.05-atk*.3+sin(t*1.1)*.05,70,11)}
export const makeBronzhatu=charMat=>makeSzorny(charMat,{name:'bronzhatu',key:'brute',mesh:D,K:.0033,CX:263,FL:864,J,rim:0x5cc0b0,rk:.12,gain:1.16,anim:{hunch:.1,splay:.17,asp:.16,rk:.4,stride:.62,look:-.12},sway});
