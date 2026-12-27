// A Fuldokló: vízbe fúlt szerzetes. Háló: fuldoklo-mesh.js, közös alap: szorny.js
import * as D from './fuldoklo-mesh.js';
import {makeSzorny} from './szorny.js';
const J={hips:['',239,480,0],spine:['hips',240,390,2],chest:['spine',240,300,1],head:['chest',243,135,14],jaw:['head',244,86,52],hair:['head',244,96,2],skF:['hips',240,392,46],skB:['hips',240,392,-42],bell:['hips',299,398,84],armR:['chest',158,190,-14,-.354],foreR:['armR',107,328,-27,-.471],handR:['foreR',44,452,-2,-.471],armL:['chest',320,190,-14,.354],foreL:['armL',371,328,-27,.471],handL:['foreL',434,452,-2,.471],legR:['hips',190,475,-1,-.157],shinR:['legR',160,664,-3,-.099],legL:['hips',288,475,-1,.157],shinL:['legL',318,664,-3,.099],chn:['shinL',366,902,-32,0]};
function sway(b,{f,l,af,as,vy,ph,t,A,atk,stun},S){const {sin,min,max}=Math,sx=b.spine.rotation.x+b.chest.rotation.x,L=b.legL.rotation.x,Q=b.legR.rotation.x,C=(v,a,c)=>max(a,min(c,v));
  b.hair.rotation.x=S('hx',C(-(sx+b.head.rotation.x)*.75+f*.05+af*.008+sin(t*1.7)*.03,-.75,.5));b.hair.rotation.z=S('hz',C(-l*.05-vy*.05+sin(t*1.3)*.03,-.4,.4));
  // a csuha eleje és háta a combokkal együtt nyílik
  b.skF.rotation.x=S('fx',min(L,Q,0)*.55+f*.03+sin(t*2.1)*.025,90,9);b.skB.rotation.x=S('bx',max(L,Q,0)*.55+f*.055+sin(t*1.9+1)*.03,90,9);b.skF.rotation.z=b.skB.rotation.z=S('fz',-l*.03-vy*.03,70,7);
  b.bell.rotation.x=S('cx',f*.04-af*.012+sin(ph*2)*A*.22+sin(t*1.5)*.04-b.hips.rotation.x,70,2.6);b.bell.rotation.z=S('cz',-as*.01+sin(ph)*A*.35+sin(t*1.2)*.05-vy*.04,70,2.6);b.chn.rotation.x=S('nx',-(L+b.shinL.rotation.x)*.9,90,10);
  b.jaw.rotation.x=S('j',.06+max(0,sin(t*1.1))*.07+atk*.42+(stun?.25:0),120,14);b.handL.rotation.x=S('l',-.12-atk*.55+sin(t*1.6)*.06,90,12);b.handR.rotation.x=S('r',-.12-atk*.55+sin(t*1.4+2)*.06,90,12)}
export const makeFuldoklo=charMat=>makeSzorny(charMat,{name:'fuldoklo',key:'husk',mesh:D,K:.002,CX:239,FL:966,J,rim:0x4fd0b4,rk:.13,gain:1.22,anim:{hunch:.42,splay:.09,asp:.04,rk:.4,stride:.5,look:-.3},sway});
