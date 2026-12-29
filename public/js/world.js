// A világ felépítése: terep, víz, romok, növényzet, fények
import * as T from '../vendor/three.bundle.js';
import {cobble,mud,brick,bark,glow} from './textures.js';
import {forma,TIPS,kepek,kep,felulet,lomb,lap,harang,HOS,jegyez,konnyu} from './diszlet.js';
import {lang,langAnyag} from './liderc.js';
import {TUK,SURU} from './latvany.js';
import {use,land,stone,terem,obstacles,buildGrid,prune,stamp,B} from './level.js';
import {rng,noise,fbm,clamp,hyp,TAU,lerp,smooth} from './util.js';
import {Build,charMat,mesh} from './models.js';
export const FOG=0x0d2429;
const dummy=new T.Object3D(),col=new T.Color();
export class World{
  constructor(scene,Q,def){this.top=scene;this.s=new T.Group();scene.add(this.s);this.def=def;this.time={value:0};this.lamps=[];this.anim=[];this.Q=Q;this.r=rng(4711)}
  async build(step){
    const S=this.top,D=this.def,ts=512;use(D);S.fog=new T.FogExp2(FOG,.0165);S.background=new T.Color(FOG);
    await step('Kövek faragása',.1);this.tC=cobble(ts);await step('Láp áztatása',.22);this.tM=mud(ts);
    await step('Falak rakása',.34);await kepek();
    this.mStone=felulet('ko',{s:.42,moha:.85,ero:1.12,dom:.9,szin:0xd6ddd6});this.mFem=felulet('vas',{s:1.6,moha:0,fem:.7,erdes:.55,ero:1.5,dom:.7,fade:false});this.mVas=felulet('vas',{s:.8,moha:.25,fem:.7,erdes:.6,ero:1.5,dom:.8});this.mRez=felulet('vas',{s:1.3,moha:0,fem:.85,erdes:.45,ero:1.9,dom:.5,szin:0xd9c48a,fade:false});
    this.mBark=felulet('kereg',{tri:false,moha:.9,ero:1.25,dom:1.3});this.mFa=felulet('deszka',{tri:false,moha:.35,ero:1.15,dom:1,fade:false});this.mFa2=felulet('deszka',{tri:false,moha:.6,ero:.95,dom:1});this.mCsont=felulet('ko',{s:1.7,moha:.35,ero:1.75,dom:.35,szin:0xfff0d2,fade:false});
    this.mBronze=charMat(0xffb060,.35);this.ivy=[];this.hang=[];this.cols=[];this.flames=[];
    await step('Romok emelése',.46);this.bricks=[];D.ruins(this);this.cradleStones();this.layBricks();this.props();buildGrid();prune(...D.start);stamp(D.gate,1);
    await step('Terep formálása',.6);this.terrain();this.water();
    await step('Nádas ültetése',.74);this.plants();this.dress();this.sky();this.mist();this.lights();await step('Mécsesek gyújtása',.86)}
  terrain(){
    const w=B.x1-B.x0+30,h=B.z1-B.z0+30,nx=Math.round(w/.55),nz=Math.round(h/.55),g=new T.PlaneGeometry(w,h,nx,nz);g.rotateX(-Math.PI/2);g.translate((B.x0+B.x1)/2,0,(B.z0+B.z1)/2);
    const p=g.attributes.position,st=new Float32Array(p.count),ao=new Float32Array(p.count),bx=new Float32Array(p.count);
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=land(x,z),s=d>-1?stone(x,z):0;let y=d>0?-.42*Math.exp(-d*1.7)+(noise(x*.7,z*.7)-.5)*.16*(1-s)*clamp(d):Math.max(-2.6,-.42+d*.55);
      p.setY(i,y);st[i]=s;ao[i]=clamp(.35+d*.3,.3,1);bx[i]=clamp(terem(x,z)*.7+.5)}
    g.setAttribute('aS',new T.BufferAttribute(st,1));g.setAttribute('aO',new T.BufferAttribute(ao,1));g.setAttribute('aB',new T.BufferAttribute(bx,1));g.computeVertexNormals();
    const m=new T.MeshStandardMaterial({map:this.tM.map,normalMap:this.tM.normal,roughness:1,metalness:0}),tC=this.tC,A=this.def.arena,ug=this.bbMat?.userData.u.uGlow||{value:1};
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,{mapB:{value:tC.map},nrmB:{value:tC.normal},tK:{value:kep('ko')},tKn:{value:kep('ko_n',false)},uA:{value:new T.Vector3(A.x,A.z,A.r-.4)},uG:ug,uT:this.time,...TUK});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aS,aO,aB;varying float vS,vO,vB;varying vec2 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=aS;vO=aO;vB=aB;vW=position.xz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vS,vO,vB;varying vec2 vW;uniform sampler2D mapB,nrmB,tK,tKn;uniform vec3 uA;uniform float uG,uT,uR;uniform sampler2D tR;uniform mat4 mR;float gW,gM,gS,gI,gE;vec2 gN;vec2 gO;vec2 gRn;
float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
// burkolólap: él-távolság, azonosító, él felé mutató irány
vec4 lapk(vec2 f,vec2 S,float id,vec2 p){float j=(nn(p*2.7)-.5)*.09+(nn(p*9.)-.5)*.035;vec2 q=min(f,S-f);float d=min(q.x,q.y)+j;vec2 n=q.x<q.y?vec2(f.x<S.x*.5?-1.:1.,0.):vec2(0.,f.y<S.y*.5?-1.:1.);return vec4(smoothstep(.012,.085,d),id,n*(1.-smoothstep(.03,.16,d)));}`)
      .replace('#include <map_fragment>',`vec4 a=texture2D(map,vW*.17),a2=texture2D(map,vW*.043+.3),b=texture2D(mapB,vW*.135);
a.rgb*=.55+a2.rgb*3.2;float big=nn(vW*.09),mid=nn(vW*.55)*.6+nn(vW*1.7)*.4;b.rgb=mix(b.rgb,vec3(dot(b.rgb,vec3(.33))),.45)*mix(vec3(.75,.86,.84),vec3(1.12,1.04,.94),big);b.rgb=mix(b.rgb,texture2D(tK,vW*.31).rgb*.95,.5*b.a+.12);
vec2 dA=vW-uA.xy;float R=length(dA);gI=0.;gE=0.;gN=vec2(0.);gO=vec2(0.);bool ar=R<uA.z;gS=max(ar?1.:0.,smoothstep(.45,.56,vB+(mid-.5)*.12));float lost=0.;
if(gS>0.){vec4 L;if(ar){float k=floor(R/1.27),rm=(k+.5)*1.27,n=max(5.,floor(6.2832*rm/1.8)),w=6.2832/n,an=mod(atan(dA.y,dA.x)+hh(vec2(k,2.))*6.2832,6.2832),c=floor(an/w);L=lapk(vec2((an-c*w)*rm,R-k*1.27),vec2(w*rm,1.27),hh(vec2(c,k+.5)),vW);vec2 rd=dA/max(R,.01);L.zw=vec2(-rd.y,rd.x)*L.z+rd*L.w;}
else{float r=floor(vW.y/1.18),w=1.35+.95*hh(vec2(r,3.)),x=vW.x+hh(vec2(r,7.))*w,c=floor(x/w);L=lapk(vec2(x-c*w,vW.y-r*1.18),vec2(w,1.18),hh(vec2(c,r+.5)),vW);}
gO=vec2(L.y*3.7,L.y*9.1);vec3 kc=texture2D(tK,vW*.27+gO).rgb*(.62+.62*L.y)*mix(vec3(.93,1.,1.02),vec3(1.1,1.,.88),fract(L.y*7.3));lost=ar?0.:step(L.y,.055);
kc=mix(kc,vec3(.035,.05,.018)*(.7+mid),(1.-L.x)*smoothstep(.35,.7,mid+.12));kc*=mix(.2,1.,L.x);kc*=mix(1.,.68,smoothstep(.45,.8,nn(vW*.21+4.)));b=mix(b,vec4(kc*1.05,L.x),gS);gN=L.zw*gS*L.x+(vec2(hh(L.yy+3.),hh(L.yy+5.))-.5)*.13*gS;
if(ar){float r1=min(abs(R-6.35),abs(R-12.7)),an=atan(dA.y,dA.x),ri=smoothstep(.3,.27,r1)+smoothstep(2.35,2.32,R)*smoothstep(.1,.14,R);float zi=R>9.?96.:R>3.?48.:16.,te=abs(fract(an/6.2832*zi)-.5);float gr=smoothstep(.05,.09,abs(r1-.0))*smoothstep(.02,.05,abs(r1-.21))*mix(1.,smoothstep(.06,.12,te),step(r1,.17));
if(R<3.){float st=cos(an*8.)*.5+.5;gr=smoothstep(.02,.06,abs(R-(1.05+st*.95)))*smoothstep(.02,.05,abs(R-2.18))*smoothstep(.02,.05,abs(R-.55));}
gI=clamp(ri,0.,1.);float wear=smoothstep(.62,.35,mid+nn(vW*5.)*.25);b.rgb=mix(b.rgb,mix(vec3(.03,.085,.07),vec3(.3,.18,.06),wear)*(.35+.65*gr)*(.7+.6*mid),gI);gE=gI*(1.-gr);gI*=wear*gr;}}
gM=smoothstep(.3,.62,vS+(1.-b.a)*.3-.2)*(1.-lost);float film=smoothstep(.5,.85,nn(vW*.27+9.)*.6+mid*.4)*(1.-gI)*.5;diffuseColor.rgb*=mix(a.rgb,mix(b.rgb,a.rgb*.9,film*(1.-gS*.35)),gM)*vO;
float pud=smoothstep(.58,.68,nn(vW*.32)*.7+nn(vW*1.1)*.3)*mix(1.,mix(b.a,1.-b.a*.75,gS),gM);gW=pud;diffuseColor.rgb*=1.45*(1.-pud*.72);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(mix(.97,.8,gM),.1,smoothstep(0.,.3,gW)),.5,gI);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gI*.45;')
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=.55*reflectedLight.directSpecular/(1.+reflectedLight.directSpecular*1.3);')
      .replace('#include <opaque_fragment>','if(uR>0.&&gW>.01){vec4 q=mR*vec4(vW.x,-.22,vW.y,1.);vec3 rf=min(texture2D(tR,q.xy/q.w+gRn*.016*clamp(dot(normal,normalize(vViewPosition))*1.3-.15,0.,1.)).rgb,vec3(2.5));outgoingLight=mix(outgoingLight,outgoingLight*.55+rf*(.4+.5*pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.)),smoothstep(.15,.8,gW));}\n#include <opaque_fragment>')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.36,.08)*gE*(.05+max(0.,uG-.85)*1.1);')
      .replace('#include <normal_fragment_maps>',`vec3 n1=texture2D(normalMap,vW*.17).xyz*2.-1.,n2=texture2D(nrmB,vW*.135).xyz*2.-1.;vec3 n3_=texture2D(tKn,vW*.27+gO).xyz*2.-1.;n2=mix(n2,vec3(n3_.xy*.85+vec2(gN.x,-gN.y)*.95,1.),gS);vec3 nm=mix(n1,n2,gM);nm.xy*=mix(1.1,0.,smoothstep(.15,.7,gW));
#ifdef LITE
gRn=vec2(0.);
#else
gRn=vec2(nn(vW*1.9+uT*.5),nn(vW*1.9-uT*.4+7.))-.5;nm.xy+=gW*.05*gRn;
#endif
normal=normalize((viewMatrix*vec4(normalize(vec3(nm.x,nm.z*1.0,-nm.y)),0.)).xyz*mix(.75,1.,gW)+normal*(.25-.25*gW));`)};
    jegyez(m);const t=new T.Mesh(g,m);t.receiveShadow=true;this.s.add(t);this.ground=t}
  water(){
    const W=256,H=Math.round(W*(B.z1-B.z0+30)/(B.x1-B.x0+30)),d=new Uint8Array(W*H*4),x0=B.x0-15,z0=B.z0-15,w=B.x1-B.x0+30,h=B.z1-B.z0+30;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=clamp((land(x0+(i+.5)/W*w,z0+(j+.5)/H*h)+7)/9)*255;d.set([v,v,v,255],(j*W+i)*4)}
    const tex=new T.DataTexture(d,W,H);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
    const g=new T.PlaneGeometry(420,420,1,1);g.rotateX(-Math.PI/2);
    const m=this.wm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:this.time,...TUK,sd:{value:tex},bb:{value:new T.Vector4(x0,z0,w,h)},fogC:{value:new T.Color(FOG)},moon:{value:new T.Vector3(-.45,.72,-.52).normalize()},lp:{value:[...Array(6)].map(()=>new T.Vector3(0,-99,0))},lc:{value:[...Array(6)].map(()=>new T.Color(0))}},
      vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:`varying vec3 w;uniform float t;uniform sampler2D sd;uniform vec4 bb;uniform vec3 fogC,moon,lp[6],lc[6];uniform sampler2D tR;uniform mat4 mR;uniform float uR;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float W(vec2 p){
#ifdef LITE
return n(p*.7+vec2(t*.16,t*.1))*.9;
#endif
return n(p*.55+vec2(t*.16,t*.1))*.6+n(p*1.35-vec2(t*.24,-t*.13))*.3+n(p*3.1+vec2(t*.3,-t*.34))*.12;}
void main(){vec2 p=w.xz;float e=.12,a=W(p),dx=W(p+vec2(e,0.))-a,dz=W(p+vec2(0.,e))-a;vec3 N=normalize(vec3(-dx*1.5,1.,-dz*1.5)),V=normalize(cameraPosition-w);
vec2 uv=(p-bb.xy)/bb.zw;float s=(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)?-7.:texture2D(sd,uv).r*9.-7.;
float F=pow(1.-max(dot(N,V),0.),4.);vec3 R=reflect(-V,N);float cl=n(R.xz*3.+t*.02)*.6+n(R.xz*7.)*.4;
vec3 sky=mix(vec3(.01,.045,.052),vec3(.05,.13,.135),pow(max(dot(R,moon),0.),6.))+cl*vec3(.02,.05,.05);
vec3 c=mix(vec3(.006,.03,.032),vec3(.03,.085,.07),smoothstep(-4.,.2,s));if(uR>0.){vec4 q=mR*vec4(w,1.);sky=min(texture2D(tR,q.xy/q.w+N.xz*vec2(.15,.11)*clamp(V.y*1.4,.12,1.)).rgb,vec3(3.))*vec3(.7,.9,.88);c=mix(c,sky,.34+F*.6);}else c=mix(c,sky,.22+F*.75);
c+=vec3(.75,.95,.9)*pow(max(dot(R,moon),0.),420.)*.4+vec3(.35,.5,.48)*pow(max(dot(R,moon),0.),22.)*.05;
for(int i=0;i<6;i++){vec3 L=lp[i]-w;float q=dot(L,L);L=normalize(L);c+=lc[i]*(pow(max(dot(R,L),0.),42.)*1.1/(1.+q*.02)+.05/(1.+q*.25));}
float f=smoothstep(-.95,-.15,s+a*.55-.25)*(.5+.5*sin(s*9.-t*1.3+a*7.));c+=vec3(.1,.18,.155)*f*smoothstep(.3,.7,n(p*2.3+t*.1))*.5;
float lk=smoothstep(.5,.62,n(p*.21+3.)*.55+n(p*.9)*.3+n(p*3.)*.15+smoothstep(-5.,-.4,s)*.16-smoothstep(-.5,.2,s)*.3),lz=smoothstep(.3,.55,n(p*7.+a)*.6+n(p*17.)*.4);c=mix(c,mix(vec3(.012,.035,.012),vec3(.07,.12,.035),n(p*13.))*(.55+.5*max(dot(N,moon),0.)),lk*lz*.9);float D=length(cameraPosition-w),fg=1.-exp(-D*D*.0165*.0165);gl_FragColor=vec4(mix(c,fogC,fg),mix(.96,.72,smoothstep(-1.2,.1,s)));
#include <colorspace_fragment>
}`});
    jegyez(m);const q=this.viz=new T.Mesh(g,m);q.position.set(0,-.3,-5);q.renderOrder=1;this.s.add(q)}
  // Falak: egyenként elhelyezett, kissé elmozdult kövek
  wall(x0,z0,x1,z1,h,o={}){
    const L=hyp(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L,ry=-Math.atan2(uz,ux),bh=.52,r=this.r,sd=r()*99;
    for(let row=0;row*bh<h;row++)for(let d=(row%2)*.5;d<L;d+=1.02){const top=h*(o.ruin===0?1:(.4+.75*fbm(d*.35+sd,3.3,2)));if(row*bh>top)continue;if(o.gap&&d>o.gap[0]&&d<o.gap[1]&&row*bh<(o.gap[2]||99))continue;
      this.bricks.push([x0+ux*d+(r()-.5)*.06,row*bh+bh/2-.1,z0+uz*d+(r()-.5)*.06,ry+(r()-.5)*.05,(r()-.5)*.03,1+r()*.04,bh*.98,(o.t||.75)+r()*.12,.8+r()*.4])}
    for(let d=.6;d<L-.3;d+=.95){const top=Math.floor(Math.min(h,h*(o.ruin===0?1:(.4+.75*fbm(d*.35+sd,3.3,2))))/bh)*bh+.42;if(o.gap&&d>o.gap[0]-.5&&d<o.gap[1]+.5||top<1||r()<.42)continue;const sd2=r()<.62?1:-1,t2=(o.t||.75)/2+.07;this.ivy.push([x0+ux*d-uz*t2*sd2,Math.min(top,h)+.12,z0+uz*d+ux*t2*sd2,Math.atan2(-uz*sd2,ux*sd2),clamp(top/2.2,.45,1.25)*(.8+r()*.4)])}
    if(o.ruin!==0)for(let i=0;i<L*.5;i++){const d=r()*L,s=(r()-.5)*3.2;if(land(x0+ux*d-uz*s,z0+uz*d+ux*s)>.4)this.bricks.push([x0+ux*d-uz*s,.08+r()*.1,z0+uz*d+ux*s,r()*3,r()*.9,.5+r()*.5,.32+r()*.2,.4+r()*.3,.7+r()*.4])}
    const step=1.2;for(let d=.2;d<L;d+=step){if(o.gap&&d>o.gap[0]-.3&&d<o.gap[1]+.3)continue;obstacles.push({x:x0+ux*d,z:z0+uz*d,r:.42,tall:h>1.8})}}
  arch(x,z,w,h,ry,o={}){ // csúcsíves boltív kövekből
    const r=this.r,c=Math.cos(ry),s=Math.sin(ry),put=(u,y,rz,sx,sy,sz,t,v=0)=>this.bricks.push([x+u*c+v*s,y,z-u*s+v*c,ry,rz,sx,sy,sz,t||(.85+r()*.35)]);
    for(const k of[-1,1]){const U=k*(w/2+.35);for(let y=0,i=0;y<h;y+=.56,i++){if(i%2)for(const v of[-.27,.27])put(U,y+.2,0,.95+r()*.05,.55,.52,0,v);else put(U,y+.2,0,.95+r()*.05,.55,1.05+r()*.06)}
      put(U,h-.06,0,1.1,.16,1.2,1.1);put(U,h+.08,0,1.3,.2,1.4,1.2);put(U,.0,0,1.42,.34,1.52,1.05);put(U,.26,0,1.2,.2,1.3,1.1);
      const R=w*1.02,A=Math.acos((R-w/2)/R),n=Math.max(6,Math.round(A*R/.62));for(let i=0;i<=n;i++){if(o.broken&&k>0&&i>n*.45)break;const a=(i+.3)/(n+.6)*A,q=k*(w/2+.3-R+R*Math.cos(a)),y=h+.25+Math.sin(a)*R;put(q,y,k*a,.74+r()*.06,A*R/n*1.03,.84+r()*.06);if(r()<.34)this.hang.push([x+q*c-k*.0,y-.2,z-q*s,ry+(r()-.5)*.5,.55+r()*.65])}
      if(!o.broken||k<0){}if(k>0&&!o.broken)put(0,h+.32+Math.sin(A)*R,0,.62,.8,.96,1.15);
      for(let i=0;i<4;i++)if(r()<.62){const a=i*Math.PI/2+ry,ca=Math.sin(a)*.62,sa=Math.cos(a)*.62;this.ivy.push([x+U*c+ca,h*(.72+r()*.32)+.1,z-U*s+sa,a,.6+r()*.5])}
      obstacles.push({x:x+U*c,z:z-U*s,r:.62,tall:true})}}
  /** Kerek oszlop: lábazat, hornyolt dobok, fejezet vagy letört vég */
  oszlop(x,z,n,o={}){const r=this.r,s=o.s||1;this.cols.push(['labazat',x,-.1,z,0,o.ry||0,0,s]);let y=.68*s;for(let i=0;i<n;i++){this.cols.push(['dob'+(i%2),x+(r()-.5)*.05,y,z+(r()-.5)*.05,(r()-.5)*.02,r()*6,(r()-.5)*.02,s]);y+=.995*s}
    if(o.torott)this.cols.push(['csonk',x,y,z,0,r()*6,0,s]);else this.cols.push(['fejezet',x,y,z,0,o.ry||0,0,s]);for(let i=0;i<3;i++){const a=r()*6.3;this.ivy.push([x+Math.sin(a)*.62*s,y*(.55+r()*.45),z+Math.cos(a)*.62*s,a,.6+r()*.6])}obstacles.push({x,z,r:.85*s,tall:n>1})}
  inst(geo,mat,list,cast=true,depth){ // [x,y,z,rx,ry,rz,sx,sy,sz,fény]; területenként darabolva, hogy a nem látszó rész ne kerüljön a kártyára
    const C=new Map();for(const a of list){const k=list.length<40?0:Math.floor(a[0]/22)+','+Math.floor(a[2]/22);C.has(k)?C.get(k).push(a):C.set(k,[a])}const out=[];
    for(const L of C.values()){const m=new T.InstancedMesh(geo,mat,L.length);L.forEach((a,i)=>{dummy.position.set(a[0],a[1],a[2]);dummy.rotation.set(a[3]||0,a[4]||0,a[5]||0,'YXZ');dummy.scale.set(a[6]||1,a[7]||a[6]||1,a[8]||a[6]||1);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);const l=a[9]||1;m.setColorAt(i,Array.isArray(l)?col.setRGB(...l):col.setRGB(l,l*1.01,l*.98))});
      m.castShadow=cast;m.receiveShadow=true;m.computeBoundingSphere();if(m.boundingSphere)m.boundingSphere.radius+=1.5;if(depth)m.customDepthMaterial=depth;this.s.add(m);out.push(m)}
    return out}
  layBricks(){
    const V=[[],[],[],[],[],[]];this.bricks.forEach((b,i)=>{const k=Math.floor(this.r()*6),f=Math.floor(this.r()*2)*Math.PI;const u=this.r()<.5?1:-1;V[k].push([b[0],b[1],b[2],u<0?Math.PI:0,b[3]+f,b[4]*(f?-1:1)*u,b[5]*1.03,b[6]*1.03,b[7]*1.03,b[8]])});V.forEach((L,k)=>L.length&&this.inst(forma('ko'+k),this.mStone,L));
    const C={};for(const c of this.cols)(C[c[0]]||(C[c[0]]=[])).push([...c.slice(1),c[7],c[7],.85+this.r()*.3]);for(const k in C)this.inst(forma(k),this.mStone,C[k])}
  // láncbölcsők kövei: talapzat és három befelé dőlő obeliszk
  cradleStones(){const r=this.r;for(const c of this.def.chains){for(let k=0;k<13;k++){const a=k*TAU/13;this.bricks.push([c.x+Math.cos(a)*1.85,.0,c.z+Math.sin(a)*1.85,-a+Math.PI/2,0,.92,.3,.8,.85+r()*.4])}for(let k=0;k<6;k++){const a=k*TAU/6;this.bricks.push([c.x+Math.cos(a)*.85,.06,c.z+Math.sin(a)*.85,-a+Math.PI/2,0,.98,.3,1.0,.8+r()*.4])}
      for(let k=0;k<3;k++){const a=k*TAU/3+.5;for(let j=0;j<6;j++){const q=1.86-j*.075,w=.74-j*.082;this.bricks.push([c.x+Math.cos(a)*q,.3+j*.58,c.z+Math.sin(a)*q,-a+(r()-.5)*.08,.1,w,.62,w,.8+r()*.35])}}}}
  /** Fokozat alkalmazása futás közben */
  fokozat(Q){this.Q=Q;konnyu(!!Q.lite);const k=Q.grass/SURU;for(const m of this.zold||[])m.count=Math.ceil(m.userData.n*k);this.pool.forEach((l,i)=>l.visible=i<Q.lampak);this.fxL.forEach((l,i)=>l.visible=i<Q.villanas);this.paraL.forEach((m,i)=>m.visible=i<Q.para);
    const s=this.sun.shadow;if(s.mapSize.x!==Q.shadow){s.mapSize.setScalar(Q.shadow);s.map?.dispose();s.map=null}for(const m of this.lombM)if(m.alphaToCoverage!==(Q.aa>0)){m.alphaToCoverage=Q.aa>0;m.needsUpdate=true}}
  ritkit(L){for(const m of L){m.userData.n=m.count;(this.zold||(this.zold=[])).push(m)}return L}
  props(){
    const r=this.r,S=this.s;
    const A=[],C=[];this.def.graves(A,C,r);for(const q of[...A,...C])obstacles.push({x:q[0],z:q[2],r:.36*(q[6]||1)});
    for(const[L,n,o]of[[A,3,0],[C,2,3]]){const V=Array.from({length:n},()=>[]);for(const q of L)V[Math.floor(r()*n)].push(q);V.forEach((l,k)=>l.length&&this.inst(forma('sir'+(o+k)),this.mStone,l))}
    const K=[[],[],[]];for(let i=0;i<520;i++){const x=lerp(B.x0-8,B.x1+8,r()),z=lerp(B.z0-8,B.z1+8,r()),d=land(x,z);if(d<-2.2||d>.45||hyp(x-1.5,z-87.3)<3.4)continue;const s=.35+r()*r()*1.5;K[i%3].push([x,-.32+s*.12,z,(r()-.5)*.6,r()*6,(r()-.5)*.6,s,s*.9,s,.6+r()*.4])}K.forEach((l,k)=>this.inst(forma('szikla'+k),this.mStone,l));
    // elhalt fák lelógó mohával
    const F=this.def.trees;for(let k=0;k<3;k++){const L=F.filter((_,i)=>i%3===k).map(([x,z])=>{if(land(x,z)>-.3)obstacles.push({x,z,r:.5});const s=.92+r()*.4;return[x,land(x,z)>0?-.05:-.6,z,0,r()*6,0,s]});this.inst(forma('fa'+k),this.mBark,L);
      for(const t of L)for(const p of TIPS[k])if(r()<.5){const c=Math.cos(t[4]),s=Math.sin(t[4]),q=t[6];this.hang.push([t[0]+(p[0]*c+p[2]*s)*q,t[1]+p[1]*q+.05,t[2]+(p[2]*c-p[0]*s)*q,r()*6,.5+r()*.75])}}
    // kovácsoltvas lámpások élő lánggal
    const P=[],Q=[];for(const[x,z,a]of this.def.lamps){P.push([x,-.1,z,0,a,0,1]);Q.push([x,-.02,z,0,r()*6,0,1.15]);obstacles.push({x,z,r:.24});const X=x+Math.cos(a)*.62,Z=z-Math.sin(a)*.62;this.lamps.push({x:X,y:2.2,z:Z,c:0xff9a4a,k:1,f:r()*9});this.flames.push([X,1.93,Z,.2,.34,0],[X,2.02,Z,.95,.95,1],[X,2.0,Z,.3,.3,2])}
    this.inst(forma('lampa'),this.mVas,P);this.inst(forma('lampatalp'),this.mStone,Q);
    // olvadt gyertyák
    const cl=[],wax=charMat(0xffb070,.15);for(const c of this.def.candles)for(let i=0;i<9;i++){const s=.5+r()*1.15,w=.75+r()*.6,x=c[0]+(r()-.5)*1.8,z=c[1]+(r()-.5)*.8;cl.push([x,-.02,z,0,r()*6,0,w,s,w,[.62,.5,.33]]);this.flames.push([x,s*.345-.01,z,.075,.19,0]);if(i%3===0)this.flames.push([x,s*.345+.05,z,.6,.6,1])}
    this.inst(forma('gyertya'),wax,cl,false);
    for(const[x,z]of this.def.candleLights)this.lamps.push({x,y:.9,z,c:0xffa65c,k:.75,f:r()*9});
    // láncra vert harangok
    this.cradles=this.def.chains.map((c,i)=>{const g=new T.Group();g.position.set(c.x,0,c.z);S.add(g);const bl=harang(charMat,.72,0x6dffd8),mat=bl.userData.mat;const hb=new T.Group();hb.add(bl);bl.position.y=-1.15;hb.position.y=2.3;g.add(hb);const gl=new T.Mesh(lang([[0,-.05,0,.4,.6,0],[0,.1,0,1.7,1.7,1]]),langAnyag('zold',[0,.3,.22],[.2,1,.78]));gl.position.y=-1.1;gl.renderOrder=5;hb.add(gl);
      const ch=new Build();for(let k=0;k<3;k++){const a=k*TAU/3+.5;for(let j=0;j<13;j++){const t=j/12;ch.tor(.075,.022,0xc98f3f,Math.cos(a)*lerp(1.32,.1,t),lerp(2.95,2.42,t)-Math.sin(t*Math.PI)*.3,Math.sin(a)*lerp(1.32,.1,t),j%2*1.57,-a,0,{m:.85,r:.35,seg:10,s:[1.5,1,1]})}ch.tor(.29,.045,0xa9772f,Math.cos(a)*1.52,2.95,Math.sin(a)*1.52,1.57,0,0,{m:.85,r:.4,seg:18})}
      const cm=mesh(ch,(()=>{const q=charMat(0x6dffd8,.4);for(const k in q.userData.u)q.userData.u[k]=mat.userData.u[k];return q})());g.add(cm);
      obstacles.push({x:c.x,z:c.z,r:1.0});this.lamps.push({x:c.x,y:1.4,z:c.z,c:0x5cffd0,k:1.1,f:i*2,chain:i});return{g,bell:hb,ch:cm,mat,x:c.x,z:c.z}});
    // kapurács
    const gb=new Build(),W1=0xffffff;for(let i=-4;i<=4;i++){gb.box(.13,5.4,.13,W1,i*.86,2.7,0,0,.785,0,{flat:1}).cone(.13,.38,W1,i*.86,-.12,0,3.14,0,0,{flat:1}).cone(.12,.34,W1,i*.86,5.55,0,0,0,0,{flat:1});for(const y of[.9,2.3,3.7,4.9])gb.sph(.1,W1,i*.86,y,.1,{flat:1,s:[1,1,.6]})}for(const y of[.9,2.3,3.7,4.9])gb.box(7.7,.2,.1,W1,0,y,.05,0,0,0,{flat:1}).box(7.7,.2,.06,W1,0,y,-.07,0,0,0,{flat:1});
    gb.tor(.95,.1,W1,0,2.4,.14,0,0,0,{seg:36,flat:1}).tor(.62,.05,W1,0,2.4,.14,0,0,0,{seg:30,flat:1});for(let i=0;i<8;i++){const a=i*TAU/8;gb.box(.36,.07,.07,W1,Math.cos(a)*.78,2.4+Math.sin(a)*.78,.14,0,0,a,{flat:1})}
    this.gate=new T.Group();this.gate.add(mesh(gb,this.mVas));this.gate.add(mesh(new Build().gem(.34,0x5cffd0,0,2.4,.16,{e:1.1}).tor(.44,.03,0x5cffd0,0,2.4,.16,0,0,0,{e:.8,seg:30}),this.gateMat=charMat(0x6dffd8,.4)));this.gate.position.set(this.def.gate.x,-.1,this.def.gate.z);S.add(this.gate);
    this.def.props(this,{T,Build,mesh,charMat});
    // fénysugarak a hajó ablakain
    const rm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:this.time},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;void main(){float e=smoothstep(0.,.35,u.x)*smoothstep(1.,.65,u.x);float a=e*pow(u.y,1.4)*(.75+.25*sin(t*.6+u.x*14.));gl_FragColor=vec4(vec3(.28,.6,.62)*a*.16,1.);}'});
    for(const[x,z]of this.def.rays)for(let k=0;k<2;k++){const m=new T.Mesh(new T.PlaneGeometry(2.6,9),rm);m.position.set(x+k*.5,3.7,z);m.rotation.set(0,.5+k*1.2,-.42);m.renderOrder=6;S.add(m)}}
  plants(){
    const r=this.r,q=SURU,blade=(w,h,n)=>{const g=new T.PlaneGeometry(w,h,1,n);g.translate(0,h/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/h;p.setX(i,p.getX(i)*(1-t*.85));p.setZ(i,t*t*h*.2)}return g};
    const clump=(n,w,h,sp,seed)=>{const R=rng(seed),P=[],N=[],C=[],I=[];let b=0;for(let i=0;i<n;i++){const g=blade(w,h*(.6+R()*.6),3);g.rotateY(R()*6.3);g.translate((R()-.5)*sp,0,(R()-.5)*sp);const p=g.attributes.position;for(let k=0;k<p.count;k++){P.push(p.getX(k),p.getY(k),p.getZ(k));N.push(0,1,0);const t=clamp(p.getY(k)/h);C.push(t,t,t)}for(let k=0;k<g.index.count;k++)I.push(b+g.index.getX(k));b+=p.count}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('hT',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g};
    const mat=(a,b,sway)=>{const m=new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.t=this.time;s.uniforms.hp=this.hp||(this.hp={value:new T.Vector3()});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 hT;uniform float t;uniform vec3 hp;varying float vH;').replace('#include <begin_vertex>',`vec3 transformed=position;vH=hT.x;vec3 ip=instanceMatrix[3].xyz;float wv=sin(t*1.5+ip.x*.5+ip.z*.35)*.6+sin(t*3.1+ip.x*1.7)*.25;transformed.x+=wv*vH*vH*${sway.toFixed(2)};vec2 aw=ip.xz-hp.xz;float ds=length(aw);transformed.xz+=normalize(aw+.001)*vH*vH*smoothstep(1.5,.2,ds)*.7;transformed.y*=1.-smoothstep(1.3,.2,ds)*.45;`);
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <color_fragment>',`#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(${a}),vec3(${b}),vH);`)};return m};
    const G=[],D=[];for(let i=0;i<26000*q;i++){const x=lerp(B.x0-4,B.x1+4,r()),z=lerp(B.z0-4,B.z1+4,r()),d=land(x,z);if(hyp(x-4.2,z-87.6)<3.6||hyp(x-1.5,z-85.6)<3)continue; // a menü kamerája előtt ne legyen sás
      if(d>.25&&stone(x,z)<.3&&noise(x*.22+3,z*.22)>.4)G.push([x,-.08,z,0,r()*6,0,.7+r()*.7,.6+r()*.8,.7+r()*.7,.7+r()*.5]);else if(d<-.15&&d>-2.6&&noise(x*.14+9,z*.14)>.45)D.push([x,-.6,z,0,r()*6,0,.9+r()*.4,.75+r()*.7,.9+r()*.4,.7+r()*.5])}
    this.ritkit(this.inst(clump(9,.055,.5,.55,3),mat('.03,.05,.022','.2,.27,.11',.14),G,false));
    this.ritkit(this.inst(clump(7,.06,2.1,.75,5),mat('.07,.085,.045','.42,.40,.2',.3),D,false));
    const cat=new Build().cyl(.014,.02,1.9,0x77753f,0,.95,0,0,0,0,{seg:5}).cap(.055,.2,0x5a3820,0,1.95,0).geo();this.ritkit(this.inst(cat,this.mBronze,D.filter((_,i)=>i%5===0).map(a=>[a[0]+.2,-.5,a[2]+.1,(r()-.5)*.2,0,(r()-.5)*.2,1,.8+r()*.4]),false)).forEach(m=>m.instanceColor=null);
    // tavirózsalevelek
    const lp=new T.CircleGeometry(.42,14,.3,5.7);lp.rotateX(-Math.PI/2);const LL=[];for(let i=0;i<900;i++){const x=lerp(B.x0,B.x1,r()),z=lerp(B.z0,B.z1,r()),d=land(x,z);if(d<-1&&d>-6&&noise(x*.2,z*.2+30)>.58)LL.push([x,-.27,z,0,r()*6,0,.6+r()*.9,1,.6+r()*.9,.8+r()*.4])}this.inst(lp,new T.MeshStandardMaterial({color:0x16301c,roughness:.6}),LL,false)}
  /** Repkény, lelógó moha, páfrány, avar, törmelék, csontok, gombák, lángok */
  dress(){const r=this.r,q=SURU,t=this.time,F=lomb(t),F2=lomb(t,0,{leng:.12}),F3=lomb(t,0,{leng:0,fade:false}),_=this.lombM=[F.m,F2.m,F3.m],c=()=>{const g=.75+r()*.5;return[g*(.9+r()*.25),g,g*.9]};
    this.inst(lap(0,1.5,1.7),F.m,this.ivy.map(a=>[a[0],a[1],a[2],-.05,a[3],(r()-.5)*.25,a[4]*(r()<.5?-1:1),a[4],a[4],c()]),true,F.d);
    this.inst(lap(1,1,1.5),F2.m,this.hang.map(a=>[a[0],a[1],a[2],0,a[3],0,a[4],a[4]*(.8+r()*.6),a[4],c()]),true,F2.d);
    const P=[],L=[],Rb=[[],[],[],[],[],[]],Sk=[],Cs=[],Go=[],near=(L,x,z,d)=>L.some(a=>hyp(a[0]-x,a[1]-z)<d),TR=this.def.trees;
    for(let i=0;i<5200;i++){const x=lerp(B.x0,B.x1,r()),z=lerp(B.z0,B.z1,r()),d=land(x,z);if(d<.1)continue;const s=stone(x,z),n=noise(x*.3+50,z*.3),tr=near(TR,x,z,3.2);
      if(s<.35&&d<6&&(n>.62||tr)&&r()<.6)P.push([x,-.06,z,0,r()*6,0,.7+r()*.6,.65+r()*.6,.7+r()*.6,c()]);
      if((n<.36||tr)&&r()<.4)L.push([x,(s>.4?.012:.05)+r()*.012,z,0,r()*6,0,1+r()*1.1,1,1+r()*1.1,c()]);
      if(n>.55&&r()<.16)Rb[i%6].push([x,.02,z,r()*3,r()*6,r()*3,.09+r()*r()*.24,.07+r()*.12,.09+r()*.16,.7+r()*.5]);
      if(d>.4&&d<2.2&&s<.3&&(tr||noise(x*.4,z*.4+70)>.76)&&Go.length<70&&r()<.3)Go.push([x,-.02,z,0,r()*6,0,.7+r()*.9])}
    for(const b of this.bricks)if(b[1]<.4&&r()<.3){const a=r()*6.3,k=.65+r()*.9,x=b[0]+Math.cos(a)*k,z=b[2]+Math.sin(a)*k;if(land(x,z)>.2)Rb[Math.floor(r()*6)].push([x,.04,z,r()*3,r()*6,r()*3,.12+r()*r()*.34,.1+r()*.18,.12+r()*.22,.7+r()*.5])}
    for(let i=0;i<900&&Sk.length<34;i++){const x=lerp(B.x0,B.x1,r()),z=lerp(B.z0,B.z1,r());if(land(x,z)<.6)continue;if(noise(x*.21+11,z*.21)<.6&&!near(this.def.chains.map(c=>[c.x,c.z]),x,z,4))continue;for(let k=0;k<1+r()*2.4;k++)Sk.push([x+(r()-.5)*.7,.075,z+(r()-.5)*.7,(r()-.3)*.7,r()*6,(r()-.5)*.8,.92+r()*.16]);Cs.push([x+(r()-.5)*.5,.0,z+(r()-.5)*.5,0,r()*6,0,1.05+r()*.35])}
    this.ritkit(this.inst(lap(2,1.25,1.25,{cross:2,n:3}),F2.m,P,false));this.ritkit(this.inst(lap(3,1.5,1.5,{lying:true,n:3}),F3.m,L,false));F3.m.polygonOffset=true;F3.m.polygonOffsetFactor=-2;F3.m.polygonOffsetUnits=-2;
    Rb.forEach((l,k)=>l.length&&this.inst(forma('ko'+k),this.mStone,l));this.inst(forma('koponya'),this.mCsont,Sk);this.inst(forma('csontok'),this.mCsont,Cs);this.inst(forma('gomba'),charMat(0x59ffe0,.3),Go,false);
    const fl=new T.Mesh(lang(this.flames),langAnyag('mecs',[.5,.12,.01],[1.25,.66,.2]));fl.frustumCulled=false;fl.renderOrder=5;this.s.add(fl)}
  sky(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:this.time},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.014,.062,.072),vec3(.006,.016,.034),smoothstep(0.,.55,y));vec3 M=normalize(vec3(-.32,.27,-.9));float a=dot(v,M);vec2 q=v.xz/(y+.12);float cl=smoothstep(.35,.85,fb(q*.9+t*.006));
c+=vec3(1.,.93,.74)*smoothstep(.9966,.9972,a)*(.72+.35*fb(v.xy*46.))*1.25;c+=vec3(.32,.42,.36)*pow(max(a,0.),90.)*.7+vec3(.09,.2,.2)*pow(max(a,0.),9.);c+=step(.9985,h(floor(v.xy*330.)+floor(v.z*90.)))*vec3(.6,.75,.8)*(1.-cl)*y*2.;
c=mix(c,vec3(.035,.085,.09)+vec3(.3,.34,.28)*pow(max(a,0.),24.),cl*.75*smoothstep(-.02,.25,v.y));gl_FragColor=vec4(mix(vec3(.013,.05,.058),c,smoothstep(-.02,.13,v.y)),1.);
#include <colorspace_fragment>
}`});const s=new T.Mesh(new T.SphereGeometry(100,32,20),m);s.frustumCulled=false;s.renderOrder=-10;this.s.add(s)}
  mist(){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:this.time,c:{value:new T.Color(0x3d7375)}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`varying vec3 w;uniform float t;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=w.xz*.11+w.y;float a=n(p+t*.045)*.55+n(p*2.3-t*.06)*.3+n(p*5.+t*.05)*.15;a=smoothstep(.45,.95,a);float D=length(cameraPosition-w);gl_FragColor=vec4(c*.55,a*.3*smoothstep(90.,30.,D));
#include <colorspace_fragment>
}`});this.paraL=[];for(const y of[.95,.35,1.7]){const g=new T.PlaneGeometry(260,300);g.rotateX(-Math.PI/2);const q=new T.Mesh(g,m);q.position.set(0,y,-5);q.renderOrder=5;this.s.add(q);this.paraL.push(q)}}
  lights(){
    const S=this.s,d=this.sun=new T.DirectionalLight(0xa9d6de,2.5);d.castShadow=true;d.shadow.mapSize.setScalar(this.Q.shadow);const c=d.shadow.camera;c.left=c.bottom=-24;c.right=c.top=24;c.near=5;c.far=90;d.shadow.bias=-.0006;d.shadow.normalBias=.035;d.shadow.radius=2.5;S.add(d,d.target);
    S.add(new T.HemisphereLight(0x4d8a92,0x2a241a,1.15));
    this.pool=[];for(let i=0;i<7;i++){const l=new T.PointLight(0xff9a4a,0,13,1.7);S.add(l);this.pool.push(l)}
    this.hl=new T.PointLight(0xffd9a8,14,11,1.6);S.add(this.hl);
    this.fxL=[];for(let i=0;i<4;i++){const l=new T.PointLight(0xffffff,0,14,1.6);l.userData.t=0;S.add(l);this.fxL.push(l)}
    // környezeti tükröződés
    const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=mix(vec3(.05,.045,.03),vec3(.06,.2,.23),smoothstep(-.3,.5,v.y));c+=vec3(1.6,2.2,2.1)*pow(max(dot(v,normalize(vec3(-.45,.72,-.52))),0.),40.);c+=vec3(1.7,.8,.3)*pow(max(dot(v,normalize(vec3(.8,.1,.5))),0.),14.);c+=vec3(.9,.45,.18)*pow(max(dot(v,normalize(vec3(-.7,.05,.6))),0.),18.);gl_FragColor=vec4(c,1.);}'})));this.envScene=es}
  flash(x,y,z,c,k=60,t=.25,r=13){let l=this.fxL[0];for(const q of this.fxL)if(q.visible&&q.userData.t<l.userData.t)l=q;l.position.set(x,y,z);l.color.set(c);l.distance=r;l.userData={t,T:t,k:k*.55}}
  dispose(){this.top.remove(this.s);const seen=new Set();this.s.traverse(o=>{if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose()}for(const m of[].concat(o.material||[]))if(!seen.has(m)){seen.add(m);m.dispose()}});for(const t of[this.tC,this.tM]){t.map.dispose();t.normal.dispose()}this.sun?.shadow.map?.dispose()}
  update(dt,t,hx,hz,cam){
    HOS.value.set(hx,1.1,hz);this.time.value=t;if(this.hp)this.hp.value.set(hx,0,hz);this.sun.target.position.set(hx,0,hz-2);this.sun.position.set(hx-20,32,hz-25);
    for(const a of this.anim)a(t);for(const l of this.lamps)l.d=(l.x-hx)**2+(l.z-hz)**2+(l.off?1e6:0);
    if(!this.lsT||t-this.lsT>.25){this.lsT=t;this.near=[...this.lamps].sort((a,b)=>a.d-b.d).slice(0,7)}
    this.pool.forEach((p,i)=>{const l=this.near[i];if(!l||l.off){p.intensity=0;return}const f=.86+.14*Math.sin(t*9+l.f*7)*Math.sin(t*5.3+l.f)+.07*Math.sin(t*23+l.f);p.position.set(l.x,l.y,l.z);p.color.set(l.c);p.intensity=34*l.k*f*smooth(1100,500,l.d);if(i<6){this.wm.uniforms.lp.value[i].set(l.x,l.y,l.z);this.wm.uniforms.lc.value[i].set(l.c).multiplyScalar(l.k*f)}});
    for(const l of this.fxL){const u=l.userData;if(u.t>0){u.t-=dt;l.intensity=Math.max(0,u.t/u.T)**1.5*u.k}else l.intensity=0}
    this.hl.position.set(hx+.8,3.2,hz+1.2);
    for(const c of this.cradles){if(c.dead)continue;c.bell.rotation.z=Math.sin(t*1.6+c.x)*.05+(c.hit||0)*Math.sin(t*22)*.25;c.hit=Math.max(0,(c.hit||0)-dt*1.6);const u=c.mat.userData.u;u.uFlash.value=Math.max(0,u.uFlash.value-dt*6);u.uGlow.value=1+Math.sin(t*3)*.25}}
}
