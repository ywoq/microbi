// Eljárással készített, csempézhető felületek
import * as T from '../vendor/three.bundle.js';
import {noise,fbm,rng,clamp,hash2} from './util.js';
function pack(S,fn,rep,strength){
  const H=new Float32Array(S*S),C=new Uint8Array(S*S*4),N=new Uint8Array(S*S*4);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const r=fn(x/S,y/S),k=y*S+x;H[k]=r[3];C[k*4]=r[0]*255;C[k*4+1]=r[1]*255;C[k*4+2]=r[2]*255;C[k*4+3]=clamp(r[4])*255}
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const k=y*S+x,l=H[y*S+(x+S-1)%S],r=H[y*S+(x+1)%S],u=H[((y+S-1)%S)*S+x],d=H[((y+1)%S)*S+x];
    let nx=(l-r)*strength,ny=(d-u)*strength;const L=1/Math.hypot(nx,ny,1);N[k*4]=(nx*L*.5+.5)*255;N[k*4+1]=(ny*L*.5+.5)*255;N[k*4+2]=(L*.5+.5)*255;N[k*4+3]=255}
  const mk=(d,srgb)=>{const t=new T.DataTexture(d,S,S);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.repeat.set(rep,rep);t.needsUpdate=true;return t};
  return{map:mk(C,true),normal:mk(N,false)}}
// Voronoi-kövek: [legközelebbi, második, azonosító]
function vor(x,y,n){const X=x*n,Y=y*n,xi=Math.floor(X),yi=Math.floor(Y);let a=9,b=9,id=0;
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const cx=xi+i,cy=yi+j,mx=(cx%n+n)%n,my=(cy%n+n)%n,px=cx+.5+(hash2(mx,my)-.5)*.62,py=cy+.5+(hash2(mx+71,my+13)-.5)*.62,d=Math.max(Math.abs(X-px),Math.abs(Y-py))*.6+Math.hypot(X-px,Y-py)*.5;
    if(d<a){b=a;a=d;id=hash2(mx+5,my+9)}else if(d<b)b=d}
  return[a,b,id]}
// Az alfa csatornában a felület fényessége (nedvesség) utazik
export const cobble=S=>pack(S,(u,v)=>{const wx=u+(fbm(u*8,v*8,2,8)-.5)*.03,wy=v+(fbm(u*8+3,v*8,2,8)-.5)*.03,[a,b,id]=vor(wx,wy,7),e=clamp((b-a)*5),g=fbm(u*32,v*32,3,32),m=clamp((fbm(u*6+9,v*6,3,6)-.5)*4),s=.24+id*.17+g*.12;
  const k=e*e*(3-2*e);return[(s*.96)*k*(1-m*.35)+.03,(s*1.0)*k*(1-m*.1)+.04+m*.03,(s*.98)*k*(1-m*.4)+.045,k*.75+g*.18,.25+(1-k)*.6+m*.1]},1,3.2);
export const mud=S=>pack(S,(u,v)=>{const a=fbm(u*8,v*8,5,8),b=fbm(u*24+5,v*24,3,24),m=clamp((fbm(u*5+2,v*5+7,4,5)-.42)*4),g=fbm(u*64,v*64,2,64);
  const r=.15+a*.1+b*.07,gg=.135+a*.1+b*.06;return[r*(1-m)+(.1+g*.13)*m,gg*(1-m)+(.17+g*.19)*m,(.11+a*.08)*(1-m)+(.09+g*.07)*m,a*.55+b*.22+m*g*.5,.62-a*.7+(1-m)*.15]},1,3.4);
export const brick=S=>pack(S,(u,v)=>{const g=fbm(u*10,v*10,5,10),p=fbm(u*40,v*40,2,40),m=clamp((fbm(u*4+3,v*4+1,4,4)-.52)*5),s=.34+g*.28+p*.08;return[s*.98*(1-m*.45),s*(1-m*.22),s*.93*(1-m*.55),g*.6+p*.3,.2+m*.1]},1,2.4);
export const bark=S=>pack(S,(u,v)=>{const g=fbm(u*22,v*5,4,1<<30),s=.12+g*.17;return[s*1.05,s*.93,s*.82,g,.1]},1,3);
export function glow(S=64){const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),r=g.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,S,S);return new T.CanvasTexture(c)}
