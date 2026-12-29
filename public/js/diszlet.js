// Pályatárgyak és kopott felületek. A formák a disz.py (Blender), a textúrák az anyag.py kimenetei.
import * as T from '../vendor/three.bundle.js';
import {HEAD,TIPS,DATA} from './diszlet-mesh.js';
import * as BELL from './harang-mesh.js';
import {decode} from './szorny.js';
import {photo} from './hosmodell.js';
import {clamp} from './util.js';
export {TIPS};
let bin;const G={};
/** Egy tárgy geometriája név szerint (ko0–5, szikla0–2, sir0–4, labazat, dob0–1, fejezet, csonk, koponya, csontok, fa0–2, lampa, lampatalp, ladaalj, ladafed, gerenda, csonak, gomba, gyertya) */
export function forma(n){if(G[n])return G[n];if(!bin){const s=atob(DATA);bin=new Uint8Array(s.length);for(let i=0;i<s.length;i++)bin[i]=s.charCodeAt(i)}
  const h=HEAD[n],b=bin.buffer,g=new T.BufferGeometry(),F=(a,f)=>Float32Array.from(a,f),S=(k,a,q)=>g.setAttribute(k,new T.BufferAttribute(a,q)),v=F(new Int16Array(b,h.v,h.nv*3),q=>q*h.s),ko=/^ko\d/.test(n),c=F(new Uint8Array(b,h.c,h.nv*3),q=>{q=q/255*1.5;return ko?.55+q*.45:q});
  S('position',v,3);S('normal',F(new Int8Array(b,h.n,h.nv*3),q=>q/127),3);S('color',c,3);S('uv',h.u!==undefined?new Float32Array(b.slice(h.u,h.u+h.nv*8)):new Float32Array(h.nv*2),2);const m=new Float32Array(h.nv*3);for(let i=0;i<h.nv;i++){m[i*3]=.6;m[i*3+2]=n==='gomba'&&c[i*3+2]>c[i*3]*2?1.5:0}S('aM',m,3);
  g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(h.i,h.i+h.nt*6)),1));if(h.g){let o=0;for(const[a,k]of h.g){g.addGroup(o,k*3,a);o+=k*3}}g.computeBoundingSphere();return G[n]=g}
// ---- textúrák
const TX={};export function kep(n,srgb=true){if(TX[n])return TX[n];const t=TX[n]=new T.TextureLoader().load(window.HV_TEX?.[n]||`tex/${n}.webp`,t=>{t.userData={ok:1}});t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export const kepek=()=>{for(const n of['ko','kereg','deszka','vas']){kep(n);kep(n+'_n',false)}kep('lomb');return new Promise(r=>{const q=()=>Object.values(TX).every(t=>t.userData?.ok)?r():setTimeout(q,40);setTimeout(r,8000);q()})};
// ---- a hőst eltakaró részek áttetszővé tétele: a kamera és a hős közti hengerben szitázva
export const HOS={value:new T.Vector3(0,-99,0)};
export const FADE_P='uniform vec3 uHos;',FADE=`{vec3 hv=(viewMatrix*vec4(uHos,1.)).xyz,fp=-vViewPosition;float hl=length(hv);vec3 hd=hv/hl;float tt=dot(fp,hd);if(tt<hl-1.1){float r=length(fp-hd*tt),k=smoothstep(.75,1.75,r/(tt/hl+.12));if(k<1.){vec2 q=floor(mod(gl_FragCoord.xy,4.));float by=fract(dot(q,vec2(.5,.25))+dot(floor(q*.5),vec2(.125,.0625))+.03);if(k*.86+.1<by)discard;}}}`;
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/** Könnyített árnyalók az alacsony fokozathoz */
const LISTA=new Set();let LITE=false;export const konnyu=v=>{if(LITE===v)return;LITE=v;for(const m of LISTA){m.defines=m.defines||{};if(v)m.defines.LITE=1;else delete m.defines.LITE;m.needsUpdate=true}};
export const jegyez=m=>{LISTA.add(m);m.addEventListener('dispose',()=>LISTA.delete(m));if(LITE)(m.defines=m.defines||{}).LITE=1;return m};
/** Kopott felület. tri: háromirányú vetítés (nem kell textúrakoordináta), moha: 0–1 */
export function felulet(n,{tri=true,s=.4,moha=.8,fem=0,erdes=.88,szin=0xffffff,ero=1,dom=1,fade=true}={}){
  const m=new T.MeshStandardMaterial({vertexColors:true,color:szin,roughness:erdes,metalness:fem,side:fade||!tri?T.DoubleSide:T.FrontSide});if(!tri){m.map=kep(n);m.normalMap=kep(n+'_n',false);m.normalScale.setScalar(dom)}
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,{uHos:HOS,tA:{value:kep(n)},tN:{value:kep(n+'_n',false)}});
    q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLP,vLN,vWP,vWN;varying mat3 vR;').replace('#include <begin_vertex>',`#include <begin_vertex>
mat4 iMx=mat4(1.);
#ifdef USE_INSTANCING
iMx=instanceMatrix;
#endif
vec3 sc=vec3(length(iMx[0].xyz),length(iMx[1].xyz),length(iMx[2].xyz));vLP=position*sc+fract(iMx[3].xyz*vec3(3.71,5.13,7.37))*4.;vLN=normalize(normal/sc);mat3 rr=mat3(iMx[0].xyz/sc.x,iMx[1].xyz/sc.y,iMx[2].xyz/sc.z);vWP=(modelMatrix*iMx*vec4(position,1.)).xyz;vWN=mat3(modelMatrix)*(rr*vLN);vR=normalMatrix*rr;`);
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLP,vLN,vWP,vWN;varying mat3 vR;uniform sampler2D tA,tN;float gMo;'+FADE_P+NOISE)
     .replace('#include <map_fragment>',`${fade?FADE:''}
#ifdef USE_MAP
vec4 sd=texture2D(map,vMapUv);
#else
#ifdef LITE
vec3 tw=abs(vLN);tw=step(tw.yzx,tw)*step(tw.zxy,tw);vec2 tu=tw.x>.5?vLP.zy:tw.y>.5?vLP.xz:vLP.xy;vec4 sd=texture2D(tA,tu*${s.toFixed(3)});
#else
vec3 tw=pow(abs(normalize(vLN)),vec3(5.));tw/=tw.x+tw.y+tw.z;vec4 sd=texture2D(tA,vLP.zy*${s.toFixed(3)})*tw.x+texture2D(tA,vLP.xz*${s.toFixed(3)})*tw.y+texture2D(tA,vLP.xy*${s.toFixed(3)})*tw.z;
#endif
#endif
sd.rgb*=${ero.toFixed(2)};
#ifdef LITE
float mn=n3(vWP*2.);
#else
float mn=n3(vWP*1.1)*.55+n3(vWP*3.7)*.3+n3(vWP*11.)*.15;
#endif
float up=normalize(vWN).y;
gMo=smoothstep(.62,.86,up*.42+mn*.72+smoothstep(.9,0.,vWP.y)*.16)*${moha.toFixed(2)};if(gMo>.01){
#ifdef LITE
float mt=.5;
#else
float mt=n3(vWP*23.)*.6+n3(vWP*47.)*.4;
#endif
sd.rgb=mix(sd.rgb,mix(vec3(.02,.028,.01),vec3(.115,.135,.045),mt)*(.7+up*.4),gMo);}sd.rgb*=mix(.5,1.,smoothstep(-.1,.75,vWP.y+mn*.3));diffuseColor*=sd;`)
     .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(roughness*(.82+.3*sd.g*2.),1.,gMo);roughnessFactor=mix(roughnessFactor*.62,roughnessFactor,smoothstep(-.1,.6,vWP.y));`).replace('#include <metalnessmap_fragment>',fem?`float metalnessFactor=metalness*(1.-gMo)*smoothstep(.55,.15,(sd.r-sd.b)/max(sd.r,.02)*${fem>.8?'.5':'1.'});`:'float metalnessFactor=0.;')
     .replace('#include <normal_fragment_maps>',`#ifdef USE_NORMALMAP_TANGENTSPACE
#include <normal_fragment_maps>
#elif !defined(LITE)
{vec3 nx=texture2D(tN,vLP.zy*${s.toFixed(3)}).xyz*2.-1.,ny=texture2D(tN,vLP.xz*${s.toFixed(3)}).xyz*2.-1.,nz=texture2D(tN,vLP.xy*${s.toFixed(3)}).xyz*2.-1.;vec3 ln=normalize(vLN)+(vec3(0.,nx.y,nx.x)*tw.x+vec3(ny.x,0.,ny.y)*tw.y+vec3(nz.x,nz.y,0.)*tw.z)*${dom.toFixed(2)}*(1.-gMo*.6);if(gMo>.01)ln+=(vec3(n3(vWP*19.),n3(vWP*19.+7.),n3(vWP*19.+13.))-.5)*gMo*.9;normal=normalize(vR*ln)*faceDirection*(gl_FrontFacing?1.:-1.);}
#endif`)};
  m.customProgramCacheKey=()=>['felulet',tri,s,moha,fem,ero,dom,fade].join();return jegyez(m)}
/** Lombkártyák az atlaszból. r: [u0,v0,szélesség,magasság] */
export function lomb(ido,hos,{leng=.05,fade=true}={}){const t=kep('lomb'),sway=`vec3 ip=instanceMatrix[3].xyz;float hh=abs(position.y);transformed.x+=sin(uT*1.3+ip.x*.7+ip.z*.4+position.y*1.8)*hh*hh*${leng.toFixed(3)};transformed.z+=sin(uT*1.7+ip.z*.9+position.y)*hh*hh*${(leng*.7).toFixed(3)};`;
  const m=new T.MeshStandardMaterial({map:t,alphaTest:.42,side:T.DoubleSide,roughness:.72});m.onBeforeCompile=q=>{Object.assign(q.uniforms,{uT:ido,uHos:HOS});q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+sway);
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\n'+FADE_P).replace('#include <map_fragment>',(fade?FADE:'')+'\n#include <map_fragment>\ndiffuseColor.rgb*=1.6;diffuseColor.a*=1.+.22*max(0.,.5*log2(max(dot(dFdx(vMapUv),dFdx(vMapUv)),dot(dFdy(vMapUv),dFdy(vMapUv)))*1048576.));').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(normal*faceDirection+(texture2D(map,vMapUv).ggg-.1)*vec3(.6,.9,0.));')};m.customProgramCacheKey=()=>'lomb'+leng+fade;
  const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:.42,side:T.DoubleSide});return{m,d}}
/** Görbült lap az atlasz egy negyedéből. kind: 0 repkény, 1 lelógó moha, 2 páfrány, 3 avar */
export function lap(kind,w,h,{n=4,dom=.12,lying=false,cross=0}={}){const P=[],N=[],U=[],I=[],ox=kind%2*.5,oy=kind<2?.5:0;const one=ry=>{const b=P.length/3,c=Math.cos(ry),s=Math.sin(ry);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/n,x=(u-.5)*w,y=kind===2?(1-v)*h:-v*h,z=lying?0:Math.sin(u*Math.PI)*dom*w*(kind===2?0:1)+(kind===2?0:v*v*.08*h),nx=(u-.5)*1.1;if(lying){P.push(x,Math.sin(u*9+v*7)*.012,(v-.5)*h);N.push(0,1,0)}else{P.push(x*c+z*s,y,z*c-x*s);const q=Math.hypot(nx,.45,1);N.push((nx*c+s)/q,.45/q,(c-nx*s)/q)}U.push(ox+.004+u*.492,oy+.496-v*.492)}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=b+j*(n+1)+i,r=q+n+1;I.push(q,r,q+1,q+1,r,r+1)}};one(0);for(let k=0;k<cross;k++)one((k+1)*Math.PI/(cross+1));
  const g=new T.BufferGeometry(),S=(k,a,q)=>g.setAttribute(k,new T.Float32BufferAttribute(a,q));S('position',P,3);S('normal',N,3);S('uv',U,2);g.setIndex(I);return g}
// ---- harang a Harangozó fejéből: r a perem sugara méterben, a perem a 0 magasságban
let bg,bt;export function harang(charMat,r,szin){const k=r/82;if(!bg){bg=decode(BELL,1,268,171);bt=bg.clone();const c=bt.attributes.color=bg.attributes.color.clone(),m=bg.attributes.aM;for(let i=0;i<c.count;i++)if(m.getZ(i)>0)c.setXYZ(i,.25*c.getX(i),.95*Math.min(1,c.getX(i)),.8*Math.min(1,c.getX(i)))}
  const mat=photo(charMat,{name:'harangozo',w:BELL.W,h:BELL.H},false,szin||0xffa060,.12,szin?1.15:.55,szin?1:4),m=new T.Mesh(szin?bt:bg,mat);m.scale.setScalar(k);m.castShadow=m.receiveShadow=true;m.userData.mat=mat;return m}
