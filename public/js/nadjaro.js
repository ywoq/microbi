// A Nádjáró: nádból, gyökérből és sárból font lápi szellem. Háló: nadjaro-mesh.js, közös alap: szorny.js
import * as D from './nadjaro-mesh.js';
import {makeSzorny} from './szorny.js';
const J={hips:['',239,440,8],spine:['hips',239,345,22],chest:['spine',239,300,16],head:['chest',239,140,18],szal:['head',239,95,0],catR:['chest',190,176,-38],catL:['chest',288,176,-38],netF:['hips',240,400,40],netB:['hips',240,400,-30],armR:['chest',152,200,-5,-.322],foreR:['armR',110,326,-21,-.432],handR:['foreR',40,476,8,-.432],armL:['chest',326,200,-5,.322],foreL:['armL',368,326,-21,.432],handL:['foreL',438,476,8,.432],legR:['hips',182,455,6,-.168],shinR:['legR',149,650,-7,-.12],legL:['hips',296,455,6,.168],shinL:['legL',329,650,-7,.12]};
function sway(b,{f,l,af,as,vy,ph,t,A,atk},S){const {sin,min,max}=Math,sx=b.spine.rotation.x+b.chest.rotation.x,L=b.legL.rotation.x,Q=b.legR.rotation.x,C=(v,a,c)=>max(a,min(c,v)),bob=sin(ph*2)*A;
  // a gyékények hajlékony szárakon himbálóznak
  for(const[k,q]of[['catR',0],['catL',1.7]]){b[k].rotation.x=S(k,C(-f*.035-af*.009+bob*.1+sin(t*1.8+q)*.05-sx*.35,-.7,.6),55,3.2);b[k].rotation.z=S(k+'z',C(as*.008+vy*.05+sin(t*1.3+q)*.05+sin(ph)*A*.08,-.5,.5),55,3.2)}
  b.szal.rotation.x=S('sx',C(-(sx+b.head.rotation.x)*.7+f*.05+af*.01,-.8,.6),70,5);b.szal.rotation.z=S('sz',C(-l*.05-vy*.06+sin(t*2)*.03,-.4,.4),70,5);
  b.netF.rotation.x=S('fx',min(L,Q,0)*.5+f*.04+sin(t*2.1)*.03,80,7);b.netB.rotation.x=S('bx',max(L,Q,0)*.5+f*.06+sin(t*1.9+1)*.03,80,7);b.netF.rotation.z=b.netB.rotation.z=S('fz',-l*.04-vy*.04,70,6);
  b.head.rotation.y+=sin(t*.9)*.004;b.handL.rotation.x=S('l',-.1-atk*.35+sin(t*1.6)*.04,90,12);b.handR.rotation.x=S('r',-.1-atk*.35+sin(t*1.4+2)*.04,90,12)}
export const makeNadjaro=charMat=>makeSzorny(charMat,{name:'nadjaro',key:'reed',mesh:D,K:.0022,CX:239,FL:974,J,rim:0xd8c070,rk:.1,gain:1.12,anim:{hunch:.46,splay:.1,asp:.1,rk:.4,stride:.8,look:-.34},sway});
