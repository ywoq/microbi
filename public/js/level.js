// A pálya alaprajza, járhatóság, útkeresés
import {noise,fbm,clamp,hyp} from './util.js';
export const B={x0:0,x1:1,z0:0,z1:1,c:.5};export let NX=1,NZ=1,CIRC=[],CAPS=[],BOX=[],PAVE={};
let solidA,tallA,G,from,mark;
/** Pálya betöltése: a leíró formátumát lásd levels/lapi-apatsag.js */
export function use(def){Object.assign(B,def.bounds);NX=Math.round((B.x1-B.x0)/B.c);NZ=Math.round((B.z1-B.z0)/B.c);({circ:CIRC,caps:CAPS,box:BOX}=def.land);PAVE=def.pave;
  solidA=new Uint8Array(NX*NZ);tallA=new Uint8Array(NX*NZ);G=new Float32Array(NX*NZ);from=new Int32Array(NX*NZ);mark=new Uint32Array(NX*NZ);obstacles.length=0}
const boxD=(b,x,z)=>{const dx=Math.abs(x-b.x)-b.hx,dz=Math.abs(z-b.z)-b.hz;return-(hyp(Math.max(dx,0),Math.max(dz,0))+Math.min(Math.max(dx,dz),0))};
const segD=(s,x,z)=>{const vx=s[2]-s[0],vz=s[3]-s[1],t=clamp(((x-s[0])*vx+(z-s[1])*vz)/(vx*vx+vz*vz));return s[4]-hyp(x-s[0]-vx*t,z-s[1]-vz*t)};
/** Távolság a parttól: pozitív a szárazföldön */
export function land(x,z){
  const n=(fbm(x*.16+40,z*.16+90,3)-.5)*4.2;let d=-99;
  for(const c of CIRC)d=Math.max(d,c[2]-hyp(x-c[0],z-c[1])+n);
  for(const c of CAPS)d=Math.max(d,segD(c,x,z)+n*.45);
  for(const b of BOX)d=Math.max(d,boxD(b,x,z)+n*.12);
  return d}
/** Mennyire van épületen belül (lapburkolat) */
export const terem=(x,z)=>{let d=-9;for(const b of BOX)d=Math.max(d,boxD(b,x,z));return d};
/** 0–1: mennyire kövezett */
export function stone(x,z){
  let s=0;for(const b of BOX)s=Math.max(s,clamp(boxD(b,x,z)*.6+.7));
  for(const c of PAVE.circ||[])s=Math.max(s,clamp((c[2]-hyp(x-c[0],z-c[1]))*.4));
  for(const[i,k]of PAVE.caps||[])s=Math.max(s,clamp(segD(CAPS[i],x,z)*.5)*k);
  return clamp(s*(.55+noise(x*.5,z*.5)*.75))}
const idx=(x,z)=>{const i=Math.floor((x-B.x0)/B.c),j=Math.floor((z-B.z0)/B.c);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i};
export const obstacles=[]; // {x,z,r}|{x,z,hx,hz}, tall
export function buildGrid(){
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)solidA[j*NX+i]=land(B.x0+(i+.5)*B.c,B.z0+(j+.5)*B.c)<.55?1:0;
  tallA.fill(0);for(const o of obstacles)stamp(o,1)}
/** A kezdőpontból el nem érhető zugok lezárása, hogy se zsákmány, se ellenfél ne kerüljön oda */
export function prune(x,z){const seen=new Uint8Array(NX*NZ),q=[idx(x,z)];seen[q[0]]=1;while(q.length){const k=q.pop();for(const d of[1,-1,NX,-NX]){const n=k+d;if(n<0||n>=seen.length||seen[n]||solidA[n])continue;seen[n]=1;q.push(n)}}for(let k=0;k<seen.length;k++)if(!seen[k])solidA[k]=1}
export function stamp(o,v){
  const R=.42,hx=(o.r||o.hx)+R,hz=(o.r||o.hz)+R;
  for(let x=o.x-hx;x<=o.x+hx+B.c;x+=B.c)for(let z=o.z-hz;z<=o.z+hz+B.c;z+=B.c){
    const k=idx(x,z);if(k<0)continue;const cx=B.x0+(k%NX+.5)*B.c,cz=B.z0+(Math.floor(k/NX)+.5)*B.c;
    const inn=o.r?hyp(cx-o.x,cz-o.z)<o.r+R:Math.abs(cx-o.x)<hx&&Math.abs(cz-o.z)<hz;
    if(!inn)continue;if(v){solidA[k]=1;if(o.tall)tallA[k]=1}else{solidA[k]=0;tallA[k]=0}}}
export const solid=(x,z)=>{const k=idx(x,z);return k<0||solidA[k]===1};
export const tall=(x,z)=>{const k=idx(x,z);return k>=0&&tallA[k]===1};
export function clear(x0,z0,x1,z1){const d=hyp(x1-x0,z1-z0),n=Math.ceil(d/.3);for(let i=1;i<=n;i++)if(solid(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n))return false;return true}
export function slide(e,dx,dz){
  const n=Math.max(1,Math.ceil(hyp(dx,dz)/.3));dx/=n;dz/=n;let ok=false;
  for(let i=0;i<n;i++){
    if(!solid(e.x+dx,e.z+dz)){e.x+=dx;e.z+=dz;ok=true}
    else if(Math.abs(dx)>1e-5&&!solid(e.x+dx,e.z)){e.x+=dx;ok=true}
    else if(Math.abs(dz)>1e-5&&!solid(e.x,e.z+dz)){e.z+=dz;ok=true}
    else break}
  return ok}
/** A legközelebbi járható pont */
export function nearest(x,z,max=12){if(!solid(x,z))return[x,z];for(let r=.5;r<max;r+=.5)for(let a=0;a<16;a++){const X=x+Math.cos(a*.3927)*r,Z=z+Math.sin(a*.3927)*r;if(!solid(X,Z))return[X,Z]}return null}
// A* a kattintásos mozgáshoz
let gen=0;
export function path(x0,z0,x1,z1){
  const s=idx(x0,z0),t=idx(x1,z1);if(s<0||t<0||solidA[t])return null;gen++;
  const heap=[],push=(f,k)=>{let i=heap.length;heap.push([f,k]);while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},
  pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[i][0]<=heap[c][0])break;[heap[i],heap[c]]=[heap[c],heap[i]];i=c}}return r};
  const tx=t%NX,tz=Math.floor(t/NX),h=k=>hyp(k%NX-tx,Math.floor(k/NX)-tz);
  G[s]=0;mark[s]=gen;from[s]=-1;push(h(s),s);let it=0;
  while(heap.length&&it++<60000){const k=pop()[1];if(k===t)break;
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const n=k+a+b*NX;if(n<0||n>=solidA.length||solidA[n])continue;if(a&&b&&(solidA[k+a]||solidA[k+b*NX]))continue;
      const g=G[k]+(a&&b?1.414:1);if(mark[n]!==gen||g<G[n]-1e-4){mark[n]=gen;G[n]=g;from[n]=k;push(g+h(n),n)}}}
  if(mark[t]!==gen)return null;
  const pts=[];for(let k=t;k>=0;k=from[k])pts.push([B.x0+(k%NX+.5)*B.c,B.z0+(Math.floor(k/NX)+.5)*B.c]);pts.reverse();
  const out=[];let i=0;while(i<pts.length-1){let j=Math.min(pts.length-1,i+40);while(j>i+1&&!clear(pts[i][0],pts[i][1],pts[j][0],pts[j][1]))j--;out.push(pts[j]);i=j}
  return out}
// Áramlási mező a hős felé, az ellenfelek ezen közelednek
const FR=64,FW=FR*2+1,flow=new Int16Array(FW*FW),q=new Int32Array(FW*FW);let fx=0,fz=0;
export function buildFlow(x,z){
  fx=Math.floor((x-B.x0)/B.c)-FR;fz=Math.floor((z-B.z0)/B.c)-FR;flow.fill(-1);
  let a=0,b=0;const c=FR*FW+FR;flow[c]=0;q[b++]=c;
  while(a<b){const k=q[a++],i=k%FW,j=(k/FW)|0,v=flow[k]+1;
    for(let d=0;d<4;d++){const I=i+(d===0)-(d===1),J=j+(d===2)-(d===3);if(I<0||J<0||I>=FW||J>=FW)continue;const n=J*FW+I;if(flow[n]>=0)continue;
      const gx=I+fx,gz=J+fz;if(gx<0||gz<0||gx>=NX||gz>=NZ||solidA[gz*NX+gx])continue;flow[n]=v;q[b++]=n}}}
export function flowDir(x,z){
  const i=Math.floor((x-B.x0)/B.c)-fx,j=Math.floor((z-B.z0)/B.c)-fz;if(i<1||j<1||i>=FW-1||j>=FW-1)return null;
  let best=flow[j*FW+i],bi=0,bj=0;if(best<0)best=9999;
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const v=flow[(j+b)*FW+i+a];if(v>=0&&v<best){best=v;bi=a;bj=b}}
  if(!bi&&!bj)return null;const l=hyp(bi,bj);return[bi/l,bj/l]}
export function mapImage(){const c=document.createElement('canvas');c.width=NX;c.height=NZ;const g=c.getContext('2d'),d=g.createImageData(NX,NZ);
  for(let k=0;k<NX*NZ;k++){const s=solidA[k];const e=!s&&(solidA[k-1]||solidA[k+1]||solidA[k-NX]||solidA[k+NX]);d.data.set(e?[190,170,120,255]:s?[0,0,0,0]:[70,96,96,210],k*4)}
  g.putImageData(d,0,0);return c}
