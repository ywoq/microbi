// Szereplők: építőkockák, közös anyag, csontváz és mozgás
import * as T from '../vendor/three.bundle.js';
import {makeLapjaro} from './lapjaro.js';
import {makeViharszovo} from './viharszovo.js';
import {makeHarangor} from './harangor.js';
import {makeFuldoklo} from './fuldoklo.js';
import {makeNadjaro} from './nadjaro.js';
import {makeLiderc} from './liderc.js';
import {makeBronzhatu} from './bronzhatu.js';
import {makeHarangozo} from './harangozo.js';
import {clamp,damp,lerp,TAU,noise,smooth} from './util.js';
const v3=new T.Vector3(),m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler();
/** Színes, fémes/izzó tulajdonságot csúcsonként tároló mértan-építő */
export class Build{
  constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.i=[]}
  add(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,o={}){
    const k=new T.Color(col),pos=g.attributes.position,nor=g.attributes.normal,base=this.p.length/3;
    e3.set(rx,ry,rz);q4.setFromEuler(e3);const s=o.s||[1,1,1];m4.compose(new T.Vector3(x,y,z),q4,new T.Vector3(...s));const nm=new T.Matrix3().getNormalMatrix(m4);
    g.computeBoundingBox();const bb=g.boundingBox,h=Math.max(.001,bb.max.y-bb.min.y);
    for(let i=0;i<pos.count;i++){v3.fromBufferAttribute(pos,i);const sh=(o.flat?1:lerp(.62,1.12,(v3.y-bb.min.y)/h))*(.86+.28*noise(v3.x*9+x*7,v3.y*9+v3.z*5));
      v3.applyMatrix4(m4);this.p.push(v3.x,v3.y,v3.z);v3.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize();this.n.push(v3.x,v3.y,v3.z);
      const f=o.e?1:sh;this.c.push(k.r*f,k.g*f,k.b*f);this.m.push(o.r??(o.m?.36:.82),o.m||0,o.e||0)}
    if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(base+g.index.getX(i));else for(let i=0;i<pos.count;i++)this.i.push(base+i);
    g.dispose();return this}
  box(w,h,d,c,x,y,z,rx,ry,rz,o){return this.add(new T.RoundedBoxGeometry(w,h,d,2,Math.min(w,h,d)*.24),c,x,y,z,rx,ry,rz,o)}
  cyl(a,b,h,c,x,y,z,rx,ry,rz,o){return this.add(new T.CylinderGeometry(a,b,h,o?.seg||10,o?.hs||1,!!o?.open),c,x,y,z,rx,ry,rz,o)}
  sph(r,c,x,y,z,o){return this.add(new T.SphereGeometry(r,14,10),c,x,y,z,o?.rx||0,o?.ry||0,o?.rz||0,o)}
  cone(r,h,c,x,y,z,rx,ry,rz,o){return this.add(new T.ConeGeometry(r,h,o?.seg||8),c,x,y,z,rx,ry,rz,o)}
  tor(r,t,c,x,y,z,rx,ry,rz,o){return this.add(new T.TorusGeometry(r,t,6,o?.seg||16,o?.arc||TAU),c,x,y,z,rx,ry,rz,o)}
  cap(r,h,c,x,y,z,rx,ry,rz,o){return this.add(new T.CapsuleGeometry(r,h,4,10),c,x,y,z,rx,ry,rz,o)}
  lat(pts,c,x,y,z,rx,ry,rz,o){return this.add(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),o?.seg||18),c,x,y,z,rx,ry,rz,o)}
  gem(r,c,x,y,z,o){return this.add(new T.OctahedronGeometry(r,0),c,x,y,z,o?.rx||0,o?.ry||0,o?.rz||0,o)}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('aM',new T.Float32BufferAttribute(this.m,3));g.setIndex(this.i);return g}}
/** Közös szereplőanyag: peremfény, villanás, fagyás, szétporladás */
export function charMat(rim=0x5fb8c4,rimK=.55){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
  const u=m.userData.u={uRim:{value:new T.Color(rim)},uRK:{value:rimK},uFlash:{value:0},uFrost:{value:0},uDis:{value:0},uGlow:{value:1},uHov:{value:0},uDC:{value:new T.Color(0x59e0c8)}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aM;varying vec3 vM,vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vL=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vM,vL;uniform vec3 uRim,uDC;uniform float uRK,uFlash,uFrost,uDis,uGlow,uHov;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
float dn=1.;if(uDis>0.){dn=n3(vL*5.)*.7+n3(vL*13.)*.3-uDis*1.15+.08;if(dn<0.)discard;}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.8,.95),uFrost*.75);`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;')
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.);
totalEmissiveRadiance+=vColor.rgb*vM.z*uGlow+uRim*fr*uRK+vec3(1.,.93,.8)*uFlash*(.35+fr)+vec3(1.,.42,.25)*uHov*(.06+fr*1.3)+vec3(.3,.7,1.)*uFrost*fr*.8;
if(uDis>0.)totalEmissiveRadiance+=uDC*smoothstep(.09,0.,dn)*4.;`)};
  m.customProgramCacheKey=()=>'char';return m}
export const mesh=(b,mat)=>{const m=new T.Mesh(b instanceof Build?b.geo():b,mat);m.castShadow=true;m.receiveShadow=true;return m};
const cache=new Map();const once=(k,f)=>{if(!cache.has(k))cache.set(k,f().geo());return cache.get(k)};
/** Emberszerű csontváz. parts: csontnév → Build-készítő */
function rig(key,parts,mat,o={}){
  const R=new T.Group(),b={root:R},J=(n,p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);b[n]=g;g.userData.y=y;if(parts[n])g.add(mesh(once(key+n,parts[n]),mat));return g};
  const L=o.leg||.46,A=o.arm||.36,W=o.sh||.3;
  const hips=J('hips',R,0,L*2+.06,0),sp=J('spine',hips,0,.1,0),ch=J('chest',sp,0,.26,0);J('head',ch,0,.36,.02);
  for(const[s,k]of[['L',1],['R',-1]]){const a=J('arm'+s,ch,W*k,.24,0),f=J('fore'+s,a,0,-A,0);J('hand'+s,f,0,-A*.92,0);const l=J('leg'+s,hips,.14*k*(o.hip||1),0,0);J('shin'+s,l,0,-L,0)}
  if(parts.cape1){let p=ch,y=.24,z=-.2;for(let i=1;i<=4;i++){const c=J('cape'+i,p,0,y,z);y=-.3;z=0;p=c}}
  b.key=key;return b}
const limb=(c,r1,r2,h,o)=>()=>new Build().cap(r1,h*.72,c,0,-h/2,0,0,0,0,o).sph(r2,c,0,0,0,o);
const cape=(c,w,i,c2)=>()=>new Build().box(w*(1+.13*i),.33,.035,c,0,-.15,0,0,0,0,{r:.95}).box(w*(1+.13*i)+.02,.035,.045,i===3?c2:c,0,-.31,0,0,0,0,{r:.8});
const BR=0xa9772f,BR2=0xd29a45,VG=0x3f7f73,IR=0x4b5052,LE=0x4a3323,SK=0xc79a78;
const KIT={Build,charMat,mesh:(b,m)=>mesh(b,m)};
export const makeHero=id=>({w:makeHarangor,s:makeViharszovo,r:makeLapjaro})[id](KIT);
export function makeMob(t){
  let b,mat;
  if(t==='husk'){b=makeFuldoklo(charMat);mat=b.mat}
  if(t==='reed'){b=makeNadjaro(charMat);mat=b.mat}
  if(t==='brute'){b=makeBronzhatu(charMat);mat=b.mat}
  if(t==='boss'){b=makeHarangozo(charMat,mesh);mat=b.mat}
  if(t==='wisp'){b=makeLiderc(charMat);mat=b.mat}
  b.mat=mat;b.type=t;b.root.traverse(o=>{if(o.isMesh)o.frustumCulled=false});return b}
/** Testtartás-célok: a csontok simán követik */
export function animate(b,s,dt){ // s:{t,ph,mv,atk:{k,p},stun,dead}
  const u=b.mat.userData.u;u.uFlash.value=Math.max(0,u.uFlash.value-dt*7);
  if(b.key==='wisp'){b.post(s,dt);return}
  const k=s.atk?26:14,A=s.mv,ph=s.ph,sn=Math.sin(ph),cs=Math.cos(ph),br=Math.sin(s.t*1.9+(s.seed||0))*.03,H=b.hunch||0;
  const R=(n,x=0,y=0,z=0,K=k)=>{const r=b[n]?.rotation;if(!r)return;r.x=damp(r.x,x,K,dt);r.y=damp(r.y,y,K,dt);r.z=damp(r.z,z,K,dt)};
  let sx=H+A*.16+br,sy=sn*A*.12,sz=0,cy=0,hx=-H*.7-A*.1+(b.look||0),aL=[-sn*A*.8+br,0,.14],aR=[sn*A*.8+br,0,-.14],fL=-.25-A*.55,fR=-.25-A*.55,bob=Math.abs(cs)*A*.07,low=0,hR=[0,0,0];
  if(H>.3){aL=[-.75+sn*A*.3,0,.25];aR=[-.6-sn*A*.3,0,-.25];fL=fR=-.5}
  if(b.id==='w'){aR=[-.45+sn*A*.35,0,-.2];fR=-.75;hR=[.6,0,0]}
  if(b.id==='s'){aR=[-.55+sn*A*.25,0,-.18];fR=-.7;hR=[-.3,0,0]}
  if(b.id==='r'){aL=[-.35-sn*A*.4,0,.18];fL=-.5}
  if(b.type==='boss'||b.type==='brute'){aR=[-.35+sn*A*.3,0,-.25];fR=-.6;hR=[.35,0,0]}
  if(s.atk){const p=clamp(s.atk.p),w=smooth(0,.42,p),h=smooth(.42,.62,p),r=smooth(.75,1,p),f=1-r;
    switch(s.atk.k){
    case'swing':cy=(-.9*w+2.1*h)*f;aR=[-1.35*f,(.5*w-1.1*h)*f,(-1.2*w+1.7*h)*f];fR=-.35;aL=[-1.1*f,0,.5*f];hR=[.1,0,0];sx+=.2*h*f;break;
    case'swing2':cy=(.9*w-1.9*h)*f;aR=[-1.35*f,(-.5*w+1.2*h)*f,(1*w-1.8*h)*f];fR=-.4;aL=[-.9*f,0,.7*f];hR=[.1,0,0];break;
    case'over':aR=[(-2.9*w+2.3*h)*f,0,-.15];aL=[(-2.8*w+2.1*h)*f,0,.35];fR=-.25;fL=-.5;sx+=(-.35*w+.95*h)*f;low=.16*h*f;hR=[.5*w-.4*h,0,0];break;
    case'claw':cy=(-.5*w+1*h)*f;aR=[(-2.2*w+1.2*h)*f-.4,0,-.4];aL=[(-1.5*w+.6*h)*f-.4,0,.4];sx+=.3*h;break;
    case'cast':aR=[(-1.7*w)*f-.2,0,-.2];aL=[(-1.5*w-.2*h)*f,0,.3];fR=-.3;fL=-.2;hR=[.35*w,0,0];sx-=.12*w*f;break;
    case'up':aR=[-2.7*w*f,0,-.35];aL=[-2.7*w*f,0,.35];fR=fL=-.1;sx-=.3*w*f;hR=[1.2*w*f,0,0];hx-=.3*w;break;
    case'shoot':cy=.75*w*f;aL=[-1.5*w*f,-.55*w*f,.1];fL=-.05;aR=[-1.45*w*f,(.2-.5*h)*f,-.35*w];fR=(-1.9*w+.7*h)*f-.3;sx=.05;break;
    case'spin':cy=(p*TAU*1.0);aR=[-1.4,0,-.7];aL=[-1.2,0,.8];fR=-.1;low=.12;break;
    case'dash':sx=.8;aR=[-1.1,0,-.5];aL=[.9,0,.3];low=.2;break}}
  if(s.stun){sx=.35;hx=.4;aL=[-.2,0,.3];aR=[-.2,0,-.3]}
  const roll=s.roll||0;
  b.hips.position.y=damp(b.hips.position.y,b.hips.userData.y+bob-low-roll*.35,22,dt);b.hips.rotation.y=damp(b.hips.rotation.y,-sy,k,dt);
  R('spine',sx*.55,cy*.35,sz);if(s.atk?.k==='spin'){b.chest.rotation.y=0;b.hips.rotation.y=cy}else R('chest',sx*.45,cy*.65+sy,0);R('head',hx+br,-cy*.6,0);
  if(b.asp&&!s.atk){aL[2]+=b.asp;aR[2]-=b.asp}
  R('armL',...aL);R('armR',...aR);R('foreL',fL);R('foreR',fR);if(b.handR)R('handR',...hR);if(b.id==='r')R('handL',s.atk?.k==='shoot'?1.5:.55,0,s.atk?0:.15);const sp=b.splay||0;
  const lk=b.skirt?.55:b.stride||1;R('legL',sn*A*.95*lk-low*2,0,.03+sp,30);R('legR',-sn*A*.95*lk+low*1.2,0,-.03-sp,30);R('shinL',Math.max(0,-cs)*A*1.3*lk+low*3+.05,0,0,30);R('shinR',Math.max(0,cs)*A*1.3*lk+low*2+.05,0,0,30);
  if(b.cape1){const w=A*.42+Math.sin(s.t*2.2)*.03;R('cape1',.1+w*.9-sx*.5,0,Math.sin(s.t*1.4)*.03,7);R('cape2',-.02+w*.25+Math.sin(s.t*5-1)*A*.12,0,0,7);R('cape3',-.05+Math.sin(s.t*5-2)*(.03+A*.16),0,0,7);R('cape4',-.05+Math.sin(s.t*5-3)*(.04+A*.2),0,0,7)}
  b.post?.(s,dt)}
