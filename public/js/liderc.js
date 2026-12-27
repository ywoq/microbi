// A Lidérc: eltévedt lámpás szelleme. Lebeg, a mellkasában lidércláng ég. Háló: liderc-mesh.js, közös alap: szorny.js
import * as T from '../vendor/three.bundle.js';
import * as D from './liderc-mesh.js';
import {makeSzorny} from './szorny.js';
import {damp} from './util.js';
const K=.0019,J={core:['',230,330,0],chest:['core',231,320,6],head:['chest',231,196,22],jaw:['head',231,146,30],vel:['chest',230,300,-60],farok:['chest',231,410,17],ring:['chest',231,250,-60],csepp:['ring',231,28,-58],armR:['chest',152,247,-6,-.293],foreR:['armR',110,379,-31,-.516],handR:['foreR',47,490,-3,-.516],armL:['chest',308,247,-6,.293],foreL:['armL',350,379,-31,.516],handL:['foreL',413,490,-3,.516]};
for(const[k,x,z]of[['E',0,28],['R',-78,-14],['H',0,-60],['L',78,-14]]){J[k+1]=['core',230+x*.6,430,z*.6];J[k+2]=[k+1,230+x,590,z];J[k+3]=[k+2,230+x,770,z]}
// ---- lidércláng: mindig a kamera felé forduló, zajból rajzolt lángnyelvek; a fényerőt a méret adja
const uT={value:0},FM={};
export const lang=qs=>{const P=[],C=[],S=[],I=[];qs.forEach(([x,y,z,w,h,k],i)=>{for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x,y,z);C.push(a,b);S.push(w,h,k)}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aC',new T.Float32BufferAttribute(C,2));g.setAttribute('aS',new T.Float32BufferAttribute(S,3));g.setIndex(I);return g};
/** Lángszínek: külső és belső szín, névvel tárolva */
export const langAnyag=(n,a,b)=>FM[n]||=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT,uA:{value:new T.Color(...a)},uB:{value:new T.Color(...b)}},vertexShader:`attribute vec2 aC;attribute vec3 aS;varying vec2 vC;varying float vK,vS,vG;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float s=length(modelMatrix[1].xyz);vec2 u=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xy+vec2(0.,.001));vec2 r=vec2(u.y,-u.x);float hy=aS.z<.5?aC.y*.5+.32:aC.y*.5;m.xy+=r*aC.x*aS.x*.5*s+u*hy*aS.y*s;m.z+=aS.z>.5&&aS.z<1.5?.35:.03;vC=aC;vK=aS.z;vG=clamp(s,0.,1.6);vS=fract(modelMatrix[3].x*3.7+modelMatrix[3].z*1.3+position.x*9.)*0.+position.x*7.;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying vec2 vC;varying float vK,vS,vG;uniform float uT;uniform vec3 uA,uB;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float a,c;if(vK<.5){vec2 p=vC;float t=uT*1.5+vS;float y=p.y*.5+.5;float w=n(vec2(p.x*1.6+vS,y*2.6-t*1.6))*.65+n(vec2(p.x*3.6,y*5.4-t*2.7))*.35;p.x+=(w-.5)*1.15*y;float r=mix(.5,.03,pow(y,.85))*smoothstep(0.,.2,y);float d=abs(p.x)/max(r,.012);a=smoothstep(1.25,.15,d)*smoothstep(1.,.55,y+w*.28);c=smoothstep(.85,.0,d)*smoothstep(.75,.1,y);}
else{float d=length(vC);a=pow(max(0.,1.-d),vK>1.5?3.2:2.2)*(.86+.14*sin(uT*9.+vS));c=smoothstep(.42,.0,d);if(vK<1.5)a*=.34;}
vec3 k=mix(uA,uB,c);gl_FragColor=vec4(k*a*(1.+c*.9)*vG*(vK>1.5?1.9:vK>.5?1.25:1.7),a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const mat=()=>langAnyag('kek',[0,.34,.44],[.16,.86,.95]);
const G={};
/** Szabadon használható lángcsóva (lövedékhez) */
export const lidercLang=k=>{G.l||=lang([[0,-.12,0,.42,.8,0],[0,0,0,1.15,1.15,1],[0,0,0,.42,.42,2]]);const m=new T.Mesh(G.l,mat());m.frustumCulled=false;m.renderOrder=5;m.scale.setScalar(k);return m};
export const lidercIdo=()=>uT.value=performance.now()*.001%1000;
function sway(b,{f,l,af,as,vy,ph,t,A,atk,stun},S){const {sin,cos}=Math,C=(v,a,c)=>Math.max(a,Math.min(c,v)),R=(k,x,z,w,d)=>{if(x!==null)b[k].rotation.x=S(k+'x',x,w,d);if(z!==null)b[k].rotation.z=S(k+'z',z,w,d)};
  b.core.position.y=b.core.userData.y+sin(t*1.7)*.07+sin(t*.83+1)*.04+atk*.08;R('core',C(.1+f*.07+af*.004-atk*.12,-.4,.5),C(-l*.06+sin(t*.9)*.03,-.35,.35),40,8);
  R('head',C(-.42-f*.03+sin(t*1.1)*.05-atk*.06+(stun?.6:0),-.6,.6),sin(t*.7)*.06,50,8);b.head.rotation.y=sin(t*.53)*.12*(1-atk);R('jaw',-.06+Math.max(0,sin(t*1.3))*.05+atk*.3,null,120,13);
  // karok: nyugalomban csalogatóan maga előtt tartja, dobáskor a magasba emeli
  R('armR',-.5+sin(t*1.2)*.08-atk*1.35,-.34-atk*.25,60,9);R('armL',-.36+sin(t*1.1+2)*.08-atk*1.25,.34+atk*.25,60,9);R('foreR',-.75+sin(t*1.4)*.08+atk*.35,0,60,9);R('foreL',-.6+sin(t*1.3+1)*.08+atk*.3,0,60,9);R('handR',.25+sin(t*1.9)*.1-atk*.5,0,70,9);R('handL',.2+sin(t*1.7+1)*.1-atk*.5,0,70,9);
  R('vel',C(f*.075+af*.006+sin(t*1.5)*.05,-.35,.8),C(-l*.06-vy*.04+sin(t*1.1)*.04,-.5,.5),40,5);R('farok',C(f*.04+sin(t*2)*.08,-.4,.5),C(-l*.05+sin(t*1.6)*.08,-.4,.4),50,4);
  let i=0;for(const k of 'ERHL'){const q=i++*1.6;for(let n=1;n<4;n++){const w=.035+n*.03;R(k+n,C(f*.05+af*.004-b.core.rotation.x*(n===1?.8:0)+sin(t*1.9-n*.95+q)*w,-.45,.6),C(-l*.05-vy*.035+cos(t*1.5-n*.9+q)*w*.8-b.core.rotation.z*(n===1?.8:0),-.5,.5),46-n*7,5.5-n*.6)}}
  R('ring',C(-f*.02-af*.004+sin(t*.8)*.05,-.3,.3),sin(t*.45)*.16-l*.02,30,4);R('csepp',C(f*.05-af*.01+sin(t*2.3)*.06,-.6,.6),C(as*.01-b.ring.rotation.z*.8+sin(t*1.9)*.08,-.6,.6),70,2.4);
  lidercIdo();const p=1+sin(t*7)*.05+sin(t*11.3)*.04;b.fl.scale.setScalar(p*(1+atk*.45));b.fe.scale.setScalar(1+atk*.5);b.kR.scale.setScalar(.001+atk*1.1);b.kL.scale.setScalar(.001+atk*1.1)}
export function makeLiderc(charMat){
  const b=makeSzorny(charMat,{name:'liderc',key:'wisp',mesh:D,K,CX:230,FL:1100,J,rim:0x7fe8f8,rk:.24,gain:1.22,anim:{rk:.5},sway}),c=(par,x,y,z,g)=>{const m=new T.Mesh(g,mat());m.frustumCulled=false;m.renderOrder=5;m.position.set(x,y,z);b[par].add(m);return m};
  G.f||=lang([[0,-.055,0,.25,.52,0],[0,.01,0,.95,.95,1]]);G.e||=lang([[-.0325,0,0,.13,.13,2],[.0325,0,0,.13,.13,2]]);G.k||=lang([[0,0,0,.2,.34,0],[0,0,0,.5,.5,1]]);
  b.fl=c('chest',0,.02,.05,G.f);b.fe=c('head',.001,(196-126)*K,.094-.0418+.018,G.e);b.kR=c('handR',0,-.13,.05,G.k);b.kL=c('handL',0,-.13,.05,G.k);
  // halálakor kialszik a láng, a csontváz összecsuklik
  b.halal=(p,dt)=>{const q=Math.max(.001,1-p*2.2);b.fl.scale.setScalar(q);b.fe.scale.setScalar(q);b.kR.scale.setScalar(.001);b.kL.scale.setScalar(.001);b.core.position.y=damp(b.core.position.y,.3,5,dt);b.core.rotation.x=damp(b.core.rotation.x,-1.25,4,dt);b.head.rotation.x=damp(b.head.rotation.x,.5,4,dt);b.ring.rotation.z=damp(b.ring.rotation.z,1.4,3,dt);b.ring.rotation.x=damp(b.ring.rotation.x,-.4,3,dt);for(const k of['armR','armL'])b[k].rotation.x=damp(b[k].rotation.x,.2,4,dt)};
  return b}
