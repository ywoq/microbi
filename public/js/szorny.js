// Közös alap a Blenderben készült szörnyekhez: háló kicsomagolása, csontváz, rugós lengő részek
import * as T from '../vendor/three.bundle.js';
import {clamp} from './util.js';
import {photo} from './hosmodell.js';
/** D: a *-mesh.js modul. K: méter/képpont, CX: középvonal, FL: talpszint */
export function decode(D,K,CX,FL){const {NV,NT}=D,s=atob(D.DATA),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);let o=0;
  const rd=(C,n)=>{const a=new C(b.buffer,o,n);o+=n*C.BYTES_PER_ELEMENT;return a},p=rd(Int16Array,NV*3),ua=rd(Uint16Array,NV*2),ub=rd(Uint16Array,NV*2),ix=rd(Uint16Array,NT*3),n=rd(Int8Array,NV*3),w=rd(Uint8Array,NV),c=rd(Uint8Array,NV*3),m=rd(Uint8Array,NV*3),si=rd(Uint8Array,NV*4),sw=rd(Uint8Array,NV*4);
  const F=(a,f)=>Float32Array.from(a,f),P=new Float32Array(NV*3),g=new T.BufferGeometry();for(let i=0;i<NV;i++){P[i*3]=(p[i*3]/32-CX)*K;P[i*3+1]=(FL-p[i*3+1]/32)*K;P[i*3+2]=p[i*3+2]/32*K}
  const S=(k,a,q)=>g.setAttribute(k,new T.BufferAttribute(a,q));S('position',P,3);S('normal',F(n,v=>v/127),3);S('uv',F(ua,v=>v/65535),2);S('uvB',F(ub,v=>v/65535),2);S('wB',F(w,v=>v/255),1);S('color',F(c,v=>v/255*1.4),3);S('aM',F(m,(v,i)=>i%3===2?v/255*6:v/255),3);g.setAttribute('skinIndex',new T.Uint16BufferAttribute(Uint16Array.from(si),4));S('skinWeight',F(sw,v=>v/255),4);g.setIndex(new T.BufferAttribute(ix.slice(),1));return g}
const C={};
/** Egy példány. o: {name,mesh,K,CX,FL,J csontok [szülő,x,y,z,forgás] a karakterlap képpontjaiban, rim,rk,gain, extra tulajdonságok} */
export function makeSzorny(charMat,o){
  const {name,mesh:D,K,CX,FL,J}=o,q=C[name]||(C[name]={g:decode(D,K,CX,FL)}),mat=photo(charMat,{name,w:D.W,h:D.H},true,o.rim,o.rk,o.gain),R=new T.Group(),b={root:R,key:o.key,mat,...o.anim},wm={};
  for(const n in J){const[p,x,y,z,r=0]=J[n],g=new T.Group(),M=new T.Matrix4().makeRotationZ(r).setPosition((x-CX)*K,(FL-y)*K,z*K);wm[n]=M;(p?wm[p].clone().invert().multiply(M):M).decompose(g.position,g.quaternion,g.scale);(p?b[p]:R).add(g);b[n]=g;g.userData.y=g.position.y}
  R.updateMatrixWorld(true);const sk=new T.Skeleton(D.BONES.map(n=>b[n])),M=new T.SkinnedMesh(q.g,mat);M.castShadow=M.receiveShadow=true;M.frustumCulled=false;R.add(M);M.bind(sk,new T.Matrix4());
  M.customDepthMaterial=q.d||=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:mat.map,alphaTest:.45,side:T.DoubleSide});b.sk=sk;
  // rugós csontok: a mozgásból (f előre, l oldalra, gyorsulás, fordulás) hajtva
  const sp={};let px=null,pz=0,vf=0,vs=0,pr=0;
  b.post=(s,dt)=>{dt=Math.min(dt,.04);if(dt<=0)return;const p=R.position,ry=R.rotation.y,sn=Math.sin(ry),cs=Math.cos(ry);if(px===null){px=p.x;pz=p.z;pr=ry}const dx=(p.x-px)/dt,dz=(p.z-pz)/dt;px=p.x;pz=p.z;let dr=ry-pr;dr=Math.atan2(Math.sin(dr),Math.cos(dr));pr=ry;
    const f=clamp(dx*sn+dz*cs,-9,9),l=clamp(dx*cs-dz*sn,-9,9),af=clamp((f-vf)/dt,-40,40),as=clamp((l-vs)/dt,-40,40);vf=f;vs=l;
    o.sway(b,{f,l,af,as,vy:clamp(dr/dt,-8,8),ph:s.ph||0,t:s.t+(s.seed||0)*3,A:s.mv||0,atk:s.atk?Math.sin(clamp(s.atk.p)*Math.PI):0,stun:s.stun},(k,to,w=60,d=7)=>{const v=sp[k]||(sp[k]=[0,0]);v[1]+=((to-v[0])*w-v[1]*d)*dt;v[0]=clamp(v[0]+v[1]*dt,-1.3,1.3);return v[0]})};
  return b}
