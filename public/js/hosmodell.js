// Közös eszközök a karakterlapból textúrázott hősökhöz: testfelület, képi anyag, csontváz, köpenyszimuláció
import * as T from '../vendor/three.bundle.js';
import {clamp,lerp,TAU,smooth} from './util.js';
export const BONES=['hips','spine','chest','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','legR','shinR'],bi=n=>BONES.indexOf(n);
/** Szakaszonként lineáris táblázat: [[kulcs,érték]…] */
export const tab=(T,v)=>{let i=0;while(i<T.length-2&&v>T[i+1][0])i++;return lerp(T[i][1],T[i+1][1],clamp((v-T[i][0])/(T[i+1][0]-T[i][0])))};
/** Karakterlap → világ átszámítás. A: {name,w,h,s nagyítás,y0,floor,K,cx középvonal, F/B/S:{off,x0,c}} */
export function kit(A){const{K,cx,s}=A,v=y=>1-(y-A.y0)*s/A.h;return{A,K,X:p=>(p-cx)*K,Y:p=>(A.floor-p)*K,uF:(x,y,o=A.F.off)=>[(o+(x-A.F.x0)*s)/A.w,v(y)],uB:(x,y)=>[(A.B.off+(A.B.c-(x-cx)-A.B.x0)*s)/A.w,v(y)],uS:(z,y)=>[(A.S.off+(A.S.c+z-A.S.x0)*s)/A.w,v(y)]}}
export class Skin{
  constructor(k){this.k=k;this.p=[];this.a=[];this.b=[];this.w=[];this.c=[];this.m=[];this.si=[];this.sw=[];this.i=[]}
  v(x,y,z,ua,ub,w,c,m,sk){this.p.push(x,y,z);this.a.push(...ua);this.b.push(...(ub||ua));this.w.push(w||0);this.c.push(...(Array.isArray(c)?c:[c,c,c]));this.m.push(...m);
    const e=Object.entries(sk).filter(q=>q[1]>.001).slice(0,4);while(e.length<4)e.push(['hips',0]);const s=e.reduce((q,f)=>q+f[1],0);for(const[n,k]of e){this.si.push(bi(n));this.sw.push(k/s)}return this.p.length/3-1}
  /** Rácsfelület: f(s,t) adja a csúcsot */
  grid(ns,nt,f,flip){const b=this.p.length/3;for(let j=0;j<=nt;j++)for(let i=0;i<=ns;i++)f(i/ns,j/nt);for(let j=0;j<nt;j++)for(let i=0;i<ns;i++){const q=b+j*(ns+1)+i,r=q+ns+1;flip?this.i.push(q,r,q+1,q+1,r,r+1):this.i.push(q,q+1,r,q+1,r+1,r)}}
  /** Hasáb/henger jellegű testrész gyűrűkből. r: {x,y,z,a,b,t,bz,ua} képpontban */
  loft(R,o={}){const{X,Y,K,uF,uB}=this.k,n=o.seg||12,N=(R.length-1)*(o.sub||3),at=t=>{const f=Math.min(R.length-1.0001,t*(R.length-1)),i=Math.floor(f),k=f-i,s=k*k*(3-2*k)*.5+k*.5,A=R[i],C=R[i+1],q={};for(const h of['x','y','z','a','b','t','bf'])q[h]=lerp(A[h]??(h==='bf'?1:0),C[h]??(h==='bf'?1:0),h==='y'||h==='x'?k:s);q.ua=lerp(A.ua??A.a,C.ua??C.a,k);q.cx=lerp(A.cx??A.x,C.cx??C.x,k);q.cb=lerp(A.cb??A.cx??A.x,C.cb??C.cx??C.x,k);return q};
    for(const bk of[0,1])this.grid(n,N,(s,t)=>{const q=at(t),th=(s-.5)*Math.PI*(bk?-1:1),sn=Math.sin(th),cs=Math.cos(th),e=o.sq||.86,la=Math.sign(sn)*Math.abs(sn)**e*q.a,de=Math.abs(cs)**e*q.b*(bk?-1:q.bf),px=q.x+Math.cos(q.t)*la,py=q.y-Math.sin(q.t)*la;
        const k=lerp(sn,th/(Math.PI/2),.4)*q.ua*(o.in||.9),back=bk&&(o.back===true||typeof o.back==='number'&&py>o.back),ux=(back?q.cb:q.cx)+Math.cos(q.t)*k,uy=Math.max(o.ymin||0,q.y-Math.sin(q.t)*k);
        const d=o.bump?o.bump(q,s,t,bk):0,sv=o.side?o.side(py,sn,cs*(bk?-1:1)):null;this.v(X(px),Y(py),(q.z+de+d)*K,back?uB(ux,uy):uF(ux,uy,o.src),sv&&sv[0],sv?sv[1]:0,(bk&&!back?.62:1)*(o.col||1),[o.r??.72,o.m||0,0],o.sk(py,px))},true)}
  build(){const g=new T.BufferGeometry(),F=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));F('position',this.p,3);F('uv',this.a,2);F('uvB',this.b,2);F('wB',this.w,1);F('color',this.c,3);F('aM',this.m,3);g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.si,4));F('skinWeight',this.sw,4);g.setIndex(this.i);g.computeVertexNormals();return weld(g)}}
// A fél-fél felületek varratánál közös normális
function weld(g){const p=g.attributes.position,n=g.attributes.normal,M=new Map(),k=i=>`${Math.round(p.getX(i)*2000)},${Math.round(p.getY(i)*2000)},${Math.round(p.getZ(i)*2000)}`;for(let i=0;i<p.count;i++){const a=M.get(k(i))||[0,0,0];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);M.set(k(i),a)}for(let i=0;i<p.count;i++){const a=M.get(k(i)),l=Math.hypot(...a)||1;if(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))<.5){n.setXYZ(i,0,1,0);continue}if(a[0]*n.getX(i)+a[1]*n.getY(i)+a[2]*n.getZ(i)>0)n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}return g}
const texs={};
export const load=n=>texs[n]||(texs[n]=new T.TextureLoader().load(window.HV_TEX?.[n]||`tex/${n}.webp`,t=>{t.userData={ok:1}}),texs[n].colorSpace=T.SRGBColorSpace,texs[n].anisotropy=8,texs[n]);
export const texReady=(...ns)=>new Promise(r=>{const t=ns.map(load),q=()=>t.every(t=>t.userData?.ok)?r():setTimeout(q,40);setTimeout(r,8000);q()});
/** A közös szereplőanyag kiegészítése képi textúrával és abból számolt domborzattal */
export function photo(charMat,A,cut,rim=0x7fb98a,rk=.2,gain=1.18,dom=1){const m=charMat(rim,rk),base=m.onBeforeCompile,AT=A;m.map=load(A.name);if(cut){m.alphaTest=.45}
  m.onBeforeCompile=s=>{base(s);
    s.vertexShader=s.vertexShader.replace('attribute vec3 aM;','attribute vec3 aM;attribute vec2 uvB;attribute float wB;varying vec2 vB;varying float vW;').replace('vM=aM;','vM=aM;vB=uvB;vW=wB;');
    s.fragmentShader=s.fragmentShader.replace('varying vec3 vM,vL;','varying vec3 vM,vL;varying vec2 vB;varying float vW;').replace('#include <map_pars_fragment>','#include <map_pars_fragment>\nvec4 tx(vec2 o){return mix(texture2D(map,vMapUv+o),texture2D(map,vB+o),vW);}float lm(vec2 o){return dot(tx(o).rgb,vec3(.3,.6,.1));}')
     .replace('#include <map_fragment>',`vec4 tc=tx(vec2(0.));tc.rgb=min(pow(tc.rgb,vec3(.92))*${gain.toFixed(2)},vec3(.62));diffuseColor*=tc;`)
     .replace('#include <normal_fragment_maps>',`{vec2 e=vec2(1./${AT.w}.,1./${AT.h}.)*1.3;vec2 dU=dFdx(vMapUv),dV=dFdy(vMapUv);float h0=lm(vec2(0.)),hx=lm(vec2(e.x,0.))-h0,hy=lm(vec2(0.,e.y))-h0;vec2 G=vec2(hx/e.x,hy/e.y);vec2 dH=vec2(dot(G,dU),dot(G,dV))*${(.011*dom).toFixed(4)};dH=clamp(dH,-${(.02*dom).toFixed(4)},${(.02*dom).toFixed(4)});
vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float D=dot(sx,r1)*faceDirection;vec3 gr=sign(D)*(dH.x*r1+dH.y*r2);vec3 nq=normal-gr/max(abs(D),1e-10);if(dot(nq,nq)>1e-6&&dot(nq,nq)<1e4)normal=normalize(nq);}`)};
  m.customProgramCacheKey=()=>['photo',A.name,cut?1:0,gain,dom].join();return m}
// Változó vastagságú, sima kar
export function limb(p,r){const n=72,k=9,P=[],I=[],a=new T.Vector3(),q=new T.Vector3(),N=new T.Vector3(),S=new T.Vector3();for(let i=0;i<=n;i++){const t=i/n*2-1;a.set(...p(t));q.set(...p(t+.01)).sub(a).normalize();S.set(1,0,0).addScaledVector(q,-q.x).normalize();N.crossVectors(q,S);for(let j=0;j<k;j++){const h=j/k*TAU,c=Math.cos(h)*r(t),e=Math.sin(h)*r(t);P.push(a.x+S.x*c+N.x*e,a.y+S.y*c+N.y*e,a.z+S.z*c+N.z*e)}if(i<n)for(let j=0;j<k;j++){const A=i*k+j,B=i*k+(j+1)%k;I.push(A,B,A+k,B,B+k,A+k)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
/** Csontváz a karakterlap testtartásában. J: {név:[szülő,x,y,z,forgás z]} méterben */
export function skeleton(b,J){for(const[n,[p,x,y,z=0,r=0]]of Object.entries(J)){const g=new T.Group();g.position.set(x,y,z);g.rotation.z=r;(p?b[p]:b.root).add(g);b[n]=g;g.userData.y=y}b.root.updateMatrixWorld(true);return new T.Skeleton(BONES.map(n=>b[n]))}
/** Élőben szimulált köpeny. o: {A,mat,mesh,U,V,len,wid(v),pin(a)→[x,y,z] a mellkas terében, arc, rx, rz ütközőtáblák, start:[y,z], cut} */
export function cloak(b,o){
  const{U=15,V=17,len,wid,A}=o,R=b.root,N=(U+1)*(V+1),P=new Float32Array(N*3),O=new Float32Array(N*3),cg=new T.BufferGeometry(),uv=[],ix=[];
  for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){uv.push((A.C.off+4+i/U*(A.C.w-8))/A.w,1-j/V*.995);if(i<U&&j<V){const q=j*(U+1)+i,r=q+U+1;ix.push(q,q+1,r,q+1,r+1,r)}}
  const F=(n,a,k)=>cg.setAttribute(n,new T.Float32BufferAttribute(a,k)),fill=(...v)=>Array.from({length:N},()=>v).flat();
  cg.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3).setUsage(T.DynamicDrawUsage));cg.setAttribute('normal',new T.BufferAttribute(new Float32Array(N*3),3));F('uv',uv,2);F('uvB',uv,2);F('wB',fill(0),1);F('color',fill(1,1,1),3);F('aM',fill(.9,0,0),3);cg.setIndex(ix);
  const C=o.mesh(cg,o.mat);C.frustumCulled=false;R.add(C);C.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:load(A.name),alphaTest:.45,side:T.DoubleSide});
  const v=new T.Vector3(),inv=new T.Matrix4(),mw=new T.Matrix4(),pin=[];for(let i=0;i<=U;i++)pin.push(new T.Vector3(...o.pin(lerp(-o.arc,o.arc,i/U))));
  let first=true,tt=Math.random()*9;const at=(j,i)=>(j*(U+1)+i)*3,L0=len/V;
  const con=(a,c,l,k=1)=>{const x=P[c]-P[a],y=P[c+1]-P[a+1],z=P[c+2]-P[a+2],d=Math.hypot(x,y,z)||1e-5,f=(d-l)/d*.5*k;P[a]+=x*f;P[a+1]+=y*f;P[a+2]+=z*f;P[c]-=x*f;P[c+1]-=y*f;P[c+2]-=z*f};
  const push=()=>{for(let j=1;j<=V;j++)for(let i=0;i<=U;i++){const q=at(j,i);v.set(P[q],P[q+1],P[q+2]).applyMatrix4(inv);const rx=tab(o.rx,v.y),rz=tab(o.rz,v.y),e=(v.x/rx)**2+(v.z/rz)**2;let ch=0;if(e<1&&v.z<.1){const k=1/Math.sqrt(Math.max(e,.02));v.x*=k;v.z=Math.min(-.02,v.z*k);ch=1}if(v.y<.03){v.y=.03;ch=1}if(ch){v.applyMatrix4(mw);P[q]=v.x;P[q+1]=v.y;P[q+2]=v.z}}};
  const step=(dt,wind)=>{const g=-12*dt*dt,dr=Math.pow(.955,dt*60);for(let j=1;j<=V;j++)for(let i=0;i<=U;i++){const q=at(j,i);for(let c=0;c<3;c++){const n=P[q+c],w=(n-O[q+c])*dr;O[q+c]=n;P[q+c]=n+clamp(w,-.1,.1)+(c===1?g:0)}const k=Math.sin(tt*2.1+i*.55+j*.3)*.5+Math.sin(tt*3.7+i*1.3)*.3;P[q]+=wind*k*dt*dt*1.6;P[q+2]+=wind*k*dt*dt*1.3}
    const sc=mw.getMaxScaleOnAxis();for(let n=0;n<5;n++){for(let i=0;i<=U;i++){v.copy(pin[i]).applyMatrix4(b.chest.matrixWorld);const q=at(0,i);P[q]=O[q]=v.x;P[q+1]=O[q+1]=v.y;P[q+2]=O[q+2]=v.z}
      for(let j=0;j<=V;j++){const lw=wid(j/V)/U*sc;for(let i=0;i<=U;i++){if(j<V)con(at(j,i),at(j+1,i),L0*sc);if(i<U)con(at(j,i),at(j,i+1),lw);if(j<V-1)con(at(j,i),at(j+2,i),L0*2*sc,.25);if(i<U-1)con(at(j,i),at(j,i+2),lw*1.93,o.stiff||.18)}}push()}};
  return(s,dt)=>{R.updateMatrixWorld(true);mw.copy(R.matrixWorld);inv.copy(mw).invert();tt+=dt;v.setFromMatrixPosition(b.chest.matrixWorld);
    if(first||Math.hypot(P[0]-v.x,P[2]-v.z)>1.3){first=false;for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const u=i/U-.5,h=j/V;v.set(u*wid(h),o.start[0]-h*len*.985,o.start[1]-h*.12-Math.cos(u*3)*.05).applyMatrix4(mw);const q=at(j,i);P[q]=O[q]=v.x;P[q+1]=O[q+1]=v.y;P[q+2]=O[q+2]=v.z}for(let k=0;k<40;k++)step(1/60,1)}
    const h=Math.min(3,Math.max(1,Math.round(dt*60)));for(let k=0;k<h;k++)step(clamp(dt/h,.004,.02),1.2+s.mv*2);
    const pp=cg.attributes.position;for(let k=0;k<N;k++){v.set(P[k*3],P[k*3+1],P[k*3+2]).applyMatrix4(inv);pp.setXYZ(k,v.x,v.y,v.z)}pp.needsUpdate=true;cg.computeVertexNormals()}}
