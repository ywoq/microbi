// Részecskék, villámok, földi jelek, ívek
import * as T from '../vendor/three.bundle.js';
import {rand,TAU,clamp,lerp} from './util.js';
const N=9000;
export class FX{
  constructor(scene,time){
    this.s=scene;this.time=time;this.pt=[0,1].map(k=>{const g=new T.BufferGeometry(),mk=(n,s)=>{const a=new T.BufferAttribute(new Float32Array(N*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a};
      const o={i:0,lo:N,hi:0,p:mk('position',3),v:mk('aV',3),c:mk('aC',4),d:mk('aD',4)};o.d.array.fill(-99);g.boundingSphere=new T.Sphere(new T.Vector3(),1e5);
      const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:k?T.NormalBlending:T.AdditiveBlending,uniforms:{t:time,ph:{value:900}},
        vertexShader:`attribute vec3 aV;attribute vec4 aC,aD;uniform float t,ph;varying vec4 c;varying float q;void main(){float a=t-aD.x,l=a/aD.y;q=l;if(l<0.||l>1.){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=0.;return;}float g=aD.w;vec3 p=position+aV*(1.-exp(-a*1.8))/1.8;p.y+=-g*a*a*.5;p.x+=sin(a*3.+position.z*9.)*.12*step(g,0.);p.y=max(p.y,.03);c=vec4(aC.rgb,aC.a*${k?'sin(3.14*sqrt(l))':'(1.-l*l)'});vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=aD.z*${k?'(1.+l*1.8)':'(1.-l*.6)'}*ph/-v.z;}`,
        fragmentShader:k?'varying vec4 c;varying float q;void main(){vec2 u=gl_PointCoord-.5;float d=length(u);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(c.rgb,a*a*c.a);}':'varying vec4 c;varying float q;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(c.rgb*(a*a*1.1+smoothstep(.18,0.,d)*1.4)*c.a,1.);}'});
      const P=new T.Points(g,m);P.frustumCulled=false;P.renderOrder=k?7:9;scene.add(P);o.m=m;return o});
    this.dec=[];this.bolts=[];this.tmp=new T.Color();
    this.quad=new T.PlaneGeometry(2,2);this.quad.rotateX(-Math.PI/2);
    this.dm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:time,p:{value:0},k:{value:0},c:{value:new T.Color()},a:{value:1},ang:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 u;uniform float t,p,a,ang;uniform int k;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(u),q=atan(u.x,-u.y),v=0.;if(r>1.)discard;
if(k==0){float e=smoothstep(.05,0.,abs(r-.965));v=e*1.5+smoothstep(p,p-.03,r)*(.22+.2*r)+smoothstep(.03,0.,abs(r-p))*.7+.05;}
else if(k==1){float x=abs(q);if(x>ang)discard;v=smoothstep(.05,0.,abs(r-.965))+smoothstep(.05,0.,(ang-x)*r)+smoothstep(p,p-.03,r)*.35+.06;}
else if(k==2){float w=mix(.32,.05,p);v=smoothstep(w,0.,abs(r-p*.93))*(1.-p)*(.45+.7*n(vec2(q*5.,r*9.-t*3.)));}
else if(k==3){float cr=smoothstep(.09,.0,abs(n(vec2(q*2.2+3.,r*3.2))-.5)*r*1.4+.012)*step(r,p*1.3);v=cr*(1.-smoothstep(.55,1.,p))*2.2*smoothstep(1.,.5,r);}
else if(k==4){float s=abs(sin(q*4.+sin(r*7.)*.4));v=(smoothstep(.1,0.,s*r)+smoothstep(.12,0.,abs(sin(q*8.))*r)*.5)*smoothstep(1.,.3,r)*(1.-p)*.8+(1.-p)*.1*n(u*9.);}
else if(k==5){v=smoothstep(.04,0.,abs(r-.9))*.9+smoothstep(.03,0.,abs(r-.62+.05*sin(q*6.+t*2.)))*.7+.1*(1.-r);v*=.8+.2*sin(t*5.);}
else if(k==6){v=(1.-smoothstep(.0,1.,r))*.8;}
else if(k==7){float w=.055;v=smoothstep(w,0.,abs(r-p))*1.35+smoothstep(.16,0.,p-r)*step(r,p)*.4;}
gl_FragColor=vec4(max(c*v*a,0.),1.);}`});
    this.slm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{p:{value:0},c:{value:new T.Color()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float p;uniform vec3 c;void main(){float h=smoothstep(p-.75,p,u.x)*step(u.x,p)*(1.-smoothstep(.75,1.35,p));float y=clamp(u.y,0.,1.),e=pow(y,2.2)*smoothstep(1.,.93,y);gl_FragColor=vec4(max(c*h*e*1.7+vec3(1.)*h*pow(y,9.)*smoothstep(1.,.96,y)*.7,0.),1.);}'});
  }
  p(o){ // egy részecske
    const P=this.pt[o.smoke?1:0],i=P.i;P.i=(i+1)%N;P.p.setXYZ(i,o.x,o.y,o.z);P.v.setXYZ(i,o.vx||0,o.vy||0,o.vz||0);this.tmp.set(o.c);P.c.setXYZW(i,this.tmp.r,this.tmp.g,this.tmp.b,o.a??1);P.d.setXYZW(i,this.time.value+(o.dl||0),o.l||.6,o.s||.15,o.g||0);P.lo=Math.min(P.lo,i);P.hi=Math.max(P.hi,i)}
  burst(x,y,z,n,o){for(let i=0;i<n;i++){const a=rand(TAU),u=rand(-.3,1),v=rand(.35,1)*(o.v||4),h=Math.sqrt(Math.max(0,1-u*u));this.p({x:x+rand(-.15,.15),y,z:z+rand(-.15,.15),vx:Math.cos(a)*h*v+(o.dx||0),vy:u*v*(o.up??1),vz:Math.sin(a)*h*v+(o.dz||0),c:Array.isArray(o.c)?o.c[i%o.c.length]:o.c,l:rand(.6,1.2)*(o.l||.5),s:rand(.6,1.4)*(o.s||.14),g:o.g??9,a:o.a,smoke:o.smoke})}}
  ring(x,z,R,n,o){for(let i=0;i<n;i++){const a=i/n*TAU+rand(.1);this.p({x:x+Math.cos(a)*R,y:o.y??.2,z:z+Math.sin(a)*R,vx:Math.cos(a)*(o.v||0),vy:rand(.4,1)*(o.up||1),vz:Math.sin(a)*(o.v||0),c:o.c,l:rand(.7,1.2)*(o.l||.6),s:rand(.7,1.3)*(o.s||.16),g:o.g||0,smoke:o.smoke,a:o.a})}}
  decal(k,x,z,r,c,life,o={}){const m=this.dm.clone();m.uniforms.t=this.time;m.uniforms.k.value=k;m.uniforms.c.value=new T.Color(c);m.uniforms.ang.value=o.ang||1;m.uniforms.a.value=o.a??1;const q=new T.Mesh(this.quad,m);q.position.set(x,o.y||.07+Math.random()*.02,z);q.scale.setScalar(r);if(o.dir!==undefined)q.rotation.y=o.dir+Math.PI;q.renderOrder=3;this.s.add(q);const d={q,m,t:0,l:life,fade:o.fade,hold:o.hold,a:o.a??1};this.dec.push(d);return d}
  kill(d){if(d.dead)return;d.dead=true;this.s.remove(d.q);d.m.dispose();if(d.geo)d.geo.dispose()}
  slash(x,y,z,dir,r,c,o={}){const a=o.arc||2.7,g=new T.RingGeometry(r*.35,r,36,1,0,a),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),R=Math.hypot(X,Y);let t=Math.atan2(Y,X);if(t<-1e-4)t+=TAU;uv.setXY(i,o.rev?1-t/a:t/a,clamp((R/r-.35)/.65))}
    g.rotateX(-Math.PI/2);const m=this.slm.clone();m.uniforms.c.value=new T.Color(c);const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(o.tilt||0,dir-Math.PI/2-a/2,0,'YXZ');q.renderOrder=8;this.s.add(q);this.dec.push({q,m,t:0,l:o.l||.26,geo:g,sl:true})}
  bolt(a,b,c,o={}){ // cikcakkos villám, kamera felé forduló szalag
    const seg=o.seg||12,pts=[],L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),J=(o.j||.09)*L;for(let i=0;i<=seg;i++){const t=i/seg,e=Math.sin(t*Math.PI)*J;pts.push(new T.Vector3(lerp(a[0],b[0],t)+rand(-e,e),lerp(a[1],b[1],t)+rand(-e,e)*.6,lerp(a[2],b[2],t)+rand(-e,e)))}
    const w=o.w||.09,P=[],C=[],I=[],up=new T.Vector3(-.5,.75,-.45);for(let i=0;i<=seg;i++){const d=(pts[Math.min(seg,i+1)].clone().sub(pts[Math.max(0,i-1)])).normalize(),s=d.cross(up).normalize().multiplyScalar(w);P.push(...pts[i].clone().add(s).toArray(),...pts[i].clone().sub(s).toArray());C.push(0,1);if(i<seg){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('e',new T.Float32BufferAttribute(C,1));g.setIndex(I);if(!this.bm)this.bm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{c:{value:new T.Color()},a:{value:1}},vertexShader:'attribute float e;varying float v;void main(){v=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;uniform vec3 c;uniform float a;void main(){float d=1.-abs(v*2.-1.);gl_FragColor=vec4((c*d*1.4+vec3(1.)*smoothstep(.6,1.,d)*2.)*a,1.);}'});
    const m=this.bm.clone();m.uniforms.c.value=new T.Color(c);const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=9;this.s.add(q);this.dec.push({q,m,geo:g,t:0,l:o.l||.2,bolt:true});
    if(o.fork)for(let i=0;i<o.fork;i++){const k=pts[Math.floor(rand(2,seg-1))];this.bolt(k.toArray(),[k.x+rand(-2,2),Math.max(.1,k.y-rand(1,2.4)),k.z+rand(-2,2)],c,{seg:6,w:w*.5,l:(o.l||.2)*.8,j:.14})}}
  update(dt){
    for(const P of this.pt){if(P.hi>=P.lo){for(const a of[P.p,P.v,P.c,P.d]){a.clearUpdateRanges();a.addUpdateRange(P.lo*a.itemSize,(P.hi-P.lo+1)*a.itemSize);a.needsUpdate=true}P.lo=N;P.hi=-1}}
    for(const d of this.dec){d.t+=dt;const p=d.t/d.l;if(d.bolt){d.m.uniforms.a.value=(1-p)*(.55+Math.random()*.6)}else if(d.sl)d.m.uniforms.p.value=Math.min(1.35,p*1.4);else{d.m.uniforms.p.value=clamp(p);if(d.fade)d.m.uniforms.a.value=d.a*(p<.12?p/.12:Math.min(1,(1-p)*4))}if(p>=1&&!d.hold)this.kill(d)}
    this.dec=this.dec.filter(d=>!d.dead)}
  clear(){for(const d of this.dec)this.kill(d);this.dec=[]}
}
