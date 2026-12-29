// Grafikai fokozatok, környezeti árnyékolás, térfogati köd, tükröződés, automatikus beállítás
import * as T from '../vendor/three.bundle.js';
import {HOS} from './diszlet.js';
/** fű: növényzet sűrűsége (a pálya mindig 1,8-ra készül, a fokozat csak a kirajzolt darabszámot változtatja) */
export const SURU=1.8;
export const QUAL={
  alacsony:{shadow:1024,grass:1,pr:.85,aa:0,smaa:true,bloom:true,lampak:5,villanas:2,para:2,felarnyek:true},
  kozepes:{shadow:2048,grass:.7,pr:1,aa:4,bloom:true,lampak:5,villanas:3,para:2},
  magas:{shadow:4096,grass:1,pr:1.5,aa:4,bloom:true,lampak:7,villanas:4,para:3},
  ultra:{shadow:4096,grass:1.8,pr:2,aa:4,bloom:true,lampak:7,villanas:4,para:0,smaa:true,ultra:true}};
export const SOR=['alacsony','kozepes','magas','ultra'];
/** Videókártya neve */
export function kartya(R){const g=R.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'')}
/** Első tipp a kártya nevéből; a pontos fokozatot a mérés adja */
export function tipp(n){if(/swiftshader|llvmpipe|basic render|software/i.test(n))return'alacsony';if(/RTX|RX ?(6[6-9]|7\d|9\d)\d\d|Radeon Pro W|Apple M\d+ (Pro|Max|Ultra)/i.test(n))return'ultra';if(/GTX|RX ?\d{3,4}|Arc|Apple M\d/i.test(n))return'magas';if(/Intel|UHD|Iris|Mali|Adreno|Radeon/i.test(n))return'alacsony';return'kozepes'}
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const MELY=`uniform sampler2D tD;uniform vec2 cl,tn;float lz(vec2 q){float d=texture2D(tD,q).r;return cl.x*cl.y/(cl.y-(cl.y-cl.x)*d);}vec3 P(vec2 q){float z=lz(q);return vec3((q*2.-1.)*tn*z,-z);}float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
/** Ultra: árnyékolás a mélységből (fél felbontáson), bejárt köd a lámpák fényével */
export class Legkor extends T.Pass{
  constructor(cam,time){super();this.cam=cam;this.needsSwap=true;const o={type:T.HalfFloatType,depthBuffer:false};this.a=new T.WebGLRenderTarget(4,4,o);this.b=new T.WebGLRenderTarget(4,4,o);this.k=new T.WebGLRenderTarget(4,4,o);
    const c={tD:{value:null},cl:{value:new T.Vector2(cam.near,cam.far)},tn:{value:new T.Vector2()},px:{value:new T.Vector2()}};this.c=c;const S=(u,f)=>new T.FullScreenQuad(new T.ShaderMaterial({uniforms:{...c,...u},vertexShader:V,fragmentShader:f,depthTest:false,depthWrite:false}));
    this.ao=S({},`varying vec2 u;uniform vec2 px;${MELY}
void main(){vec3 p=P(u);if(-p.z>70.){gl_FragColor=vec4(1.,-p.z,0.,1.);return;}vec3 l=p-P(u-vec2(px.x,0.)),r=P(u+vec2(px.x,0.))-p,d=p-P(u-vec2(0.,px.y)),t=P(u+vec2(0.,px.y))-p;vec3 N=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(t.z)?d:t));
float o=0.,k=ign(gl_FragCoord.xy)*6.2832,R=.7;vec2 s=R/(-p.z)/tn*.5;for(int i=0;i<16;i++){float f=(float(i)+.5)/16.,a=k+float(i)*2.39996;vec3 v=P(u+vec2(cos(a),sin(a))*s*(f*.96+.04))-p;float q=dot(v,v);o+=max(0.,dot(v,N)-.02+p.z*.0012)/(q+.05)*smoothstep(R*R*1.6,0.,q);}
gl_FragColor=vec4(max(.48,pow(clamp(1.-o*.15,0.,1.),1.2)),-p.z,0.,1.);}`);
    this.bl=S({tA:{value:null},dr:{value:new T.Vector2()}},`varying vec2 u;uniform sampler2D tA;uniform vec2 dr;void main(){vec2 c=texture2D(tA,u).rg;float s=c.x,w=1.;for(int i=-4;i<=4;i++){if(i==0)continue;vec2 q=texture2D(tA,u+dr*float(i)).rg;float k=exp(-float(i*i)*.09)*max(0.,1.-abs(q.y-c.y)*2.2);s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`);
    this.lp={value:[...Array(6)].map(()=>new T.Vector3(0,-99,0))};this.lc={value:[...Array(6)].map(()=>new T.Color(0))};
    this.fog=S({cw:{value:cam.matrixWorld},cp:{value:cam.position},t:time,lp:this.lp,lc:this.lc},`varying vec2 u;uniform mat4 cw;uniform vec3 cp,lp[6],lc[6];uniform float t;${MELY}
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 v=(cw*vec4(P(u),0.)).xyz;float L=length(v);v/=L;L=min(L,75.);if(v.y<0.)L=min(L,(cp.y+.3)/-v.y);float a=.4;if(cp.y>4.2)a=min(L,(cp.y-4.2)/max(-v.y,.001));float st=(L-a)/12.,A=0.;vec3 c=vec3(0.);float j=ign(gl_FragCoord.xy+5.);
for(int i=0;i<12;i++){vec3 p=cp+v*(a+st*(float(i)+j));float m=n(p.xz*.16+vec2(t*.05,-t*.035)+p.y*.2)*.6+n(p.xz*.5-vec2(t*.07,t*.05)-p.y*.35)*.4;float d=smoothstep(.36,.85,m)*exp(-max(p.y,0.)*.75)*.17+exp(-max(p.y,0.)*.35)*.005;vec3 e=vec3(.032,.088,.092);for(int k=0;k<6;k++){vec3 q=lp[k]-p;e+=lc[k]*.55/(1.+dot(q,q)*.75);}float x=(1.-exp(-d*st))*(1.-A);c+=e*x;A+=x;}
gl_FragColor=vec4(c,A);}`);
    this.mix=S({tC:{value:null},tA:{value:null},tF:{value:null},tK:{value:null}},`varying vec2 u;uniform vec2 px;uniform sampler2D tC,tA,tF;${MELY}
void main(){vec3 c=texture2D(tC,u).rgb;float z=lz(u);vec2 g=px;float ao=0.,w=0.;vec4 f=vec4(0.);for(int i=0;i<4;i++){vec2 o=(vec2(float(i%2),float(i/2))-.5)*g*1.2;vec2 q=texture2D(tA,u+o).rg;float k=.001+max(0.,1.-abs(q.y-z)*1.5);ao+=q.x*k;w+=k;f+=texture2D(tF,u+o*2.6);}ao/=w;f*=.25;
float l=dot(c,vec3(.3,.59,.11));ao=mix(ao,1.,smoothstep(.45,1.3,l));c*=mix(vec3(ao),vec3(1.),vec3(.0,.04,.05)*(1.-ao));c=c*(1.-f.a)+f.rgb;gl_FragColor=vec4(c,1.);}`)}
  setSize(w,h){const x=Math.max(2,Math.round(w/2)),y=Math.max(2,Math.round(h/2));this.a.setSize(x,y);this.b.setSize(x,y);this.k.setSize(x,y);this.c.px.value.set(1/x,1/y)}
  render(R,W,I){const c=this.c,C=this.cam,q=(f,t)=>{R.setRenderTarget(t);f.render(R)};c.tD.value=I.depthTexture;c.tn.value.set(1/C.projectionMatrix.elements[0],1/C.projectionMatrix.elements[5]);
    q(this.ao,this.a);const u=this.bl.material.uniforms;u.tA.value=this.a.texture;u.dr.value.set(c.px.value.x,0);q(this.bl,this.b);u.tA.value=this.b.texture;u.dr.value.set(0,c.px.value.y);q(this.bl,this.a);q(this.fog,this.k);
    const m=this.mix.material.uniforms;m.tC.value=I.texture;m.tA.value=this.a.texture;m.tF.value=this.k.texture;q(this.mix,this.renderToScreen?null:W)}
  dispose(){for(const t of[this.a,this.b,this.k])t.dispose();for(const f of[this.ao,this.bl,this.fog,this.mix]){f.material.dispose();f.dispose()}}}
/** Síkbeli tükörkép a vízhez és a pocsolyákhoz; a víz és a talaj ezekből az értékekből olvas */
const ures=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);ures.needsUpdate=true;
export const TUK={tR:{value:ures},mR:{value:new T.Matrix4()},uR:{value:0}};
export class Tukor{
  constructor(y=-.22){this.y=y;this.rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:0});this.cam=new T.PerspectiveCamera();this.pl=new T.Plane();this.v=new T.Vector4();this.q=new T.Vector4()}
  setSize(w,h){this.rt.setSize(Math.max(2,Math.round(w/2)),Math.max(2,Math.round(h/2)))}
  render(R,scene,cam,hide){const c=this.cam,y=this.y;cam.updateMatrixWorld();const p=new T.Vector3().setFromMatrixPosition(cam.matrixWorld),d=new T.Vector3(0,0,-1).transformDirection(cam.matrixWorld),up=new T.Vector3(0,1,0).transformDirection(cam.matrixWorld);
    c.position.set(p.x,2*y-p.y,p.z);c.up.set(-up.x,up.y,-up.z);const t=p.add(d);c.up.set(up.x,-up.y,up.z).multiplyScalar(-1);c.lookAt(t.x,2*y-t.y,t.z);c.near=cam.near;c.far=cam.far;c.updateMatrixWorld();c.projectionMatrix.copy(cam.projectionMatrix);
    TUK.mR.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // ferde vágósík a víz szintjén
    this.pl.setFromNormalAndCoplanarPoint(new T.Vector3(0,1,0),new T.Vector3(0,y+.02,0)).applyMatrix4(c.matrixWorldInverse);const v=this.v.set(this.pl.normal.x,this.pl.normal.y,this.pl.normal.z,this.pl.constant),m=c.projectionMatrix,e=m.elements,q=this.q;q.x=(Math.sign(v.x)+e[8])/e[0];q.y=(Math.sign(v.y)+e[9])/e[5];q.z=-1;q.w=(1+e[10])/e[14];v.multiplyScalar(2/v.dot(q));e[2]=v.x;e[6]=v.y;e[10]=v.z+1;e[14]=v.w;c.projectionMatrixInverse.copy(m).invert();
    const old=hide.map(o=>o.visible),hy=HOS.value.y,au=R.shadowMap.autoUpdate,rt=R.getRenderTarget();for(const o of hide)o.visible=false;HOS.value.y=-999;R.shadowMap.autoUpdate=false;TUK.uR.value=0;TUK.tR.value=ures;
    R.setRenderTarget(this.rt);R.clear();R.render(scene,c);R.setRenderTarget(rt);R.shadowMap.autoUpdate=au;HOS.value.y=hy;hide.forEach((o,i)=>o.visible=old[i]);TUK.tR.value=this.rt.texture;TUK.uR.value=1}
  dispose(){this.rt.dispose();TUK.uR.value=0;TUK.tR.value=ures}}
