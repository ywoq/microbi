// A Lápjáró részletes modellje: a karakterlap nézeteiből textúrázott, csontokra húzott testfelület,
// élőben szimulált köpeny, tegez, haranggombos mellszíj és faragott íj.
// Az alakzat a karakterlap képpontjaiban van megadva: x 536 a középvonal, y 403 a talpszint.
import * as T from '../vendor/three.bundle.js';
import {clamp,lerp,TAU,noise,smooth} from './util.js';
import {kit,Skin,tab,photo,limb,skeleton,cloak} from './hosmodell.js';
const A={name:'lapjaro',w:2817,h:1134,s:3,y0:36,floor:403,K:.0051,cx:536,F:{off:0,x0:436},B:{off:618,x0:960,c:1063},S:{off:1224,x0:825,c:884},C:{off:1599,w:600},SK:2199};
const Q=kit(A),{K,X,Y,uF,uB,uS}=Q;let G;
function geometry(){if(G)return G;const S=new Skin(Q),mir=q=>1072-q;
  const body=y=>{const h=smooth(188,212,y),c=1-smooth(150,190,y);return{hips:h,spine:Math.max(0,1-h-c),chest:c}};
  // törzs
  S.loft([{y:98,x:537,a:22,b:19},{y:108,x:537,a:38,b:22,ua:36},{y:122,x:538,a:40,b:25,ua:36},{y:140,x:538,a:37,b:26,z:1,ua:34},{y:160,x:539,a:33,b:23,z:1,ua:31},{y:174,x:539,a:33,b:22,z:1,ua:31},{y:186,x:539,a:36,b:24,z:1,ua:35},{y:206,x:538,a:39,b:25,ua:36},{y:236,x:538,a:34,b:23,ua:34}],{seg:22,sk:body,r:.6,m:.12});
  // derékszíj: önálló, kiemelkedő gyűrű
  S.loft([{y:171,x:539,a:34.5,b:23,z:1,ua:31},{y:173,x:539,a:36.5,b:25.5,z:1,ua:31},{y:183,x:539,a:37.5,b:26,z:1,ua:32},{y:185,x:539,a:35.5,b:24,z:1,ua:32}],{seg:22,sub:1,sk:body,r:.5,m:.25});
  // rétegelt szoknya, kivágott aljjal
  const skW=(y,x)=>{const k=smooth(205,275,y)*.62,l=clamp((x-516)/44);return{hips:1-k,legL:k*l,legR:k*(1-l)}};
  S.loft([{y:182,x:539,a:36,b:25,ua:38},{y:200,x:538,a:42,b:29,ua:44},{y:225,x:538,a:47,b:33,ua:50},{y:252,x:538,a:51,b:36,ua:54},{y:277,x:538,a:53,b:38,ua:56}],{seg:26,src:A.SK,sk:skW,r:.85,in:.94,bump:(q,s,t)=>Math.sin(s*38)*1.1*t});
  // lábak
  for(const L of[0,1]){const m=L?mir:q=>q,n=L?'L':'R',J=L?1:-1;
    S.loft([{y:226,x:m(519),a:18,b:19},{y:250,x:m(511),a:16,b:17,z:1,ua:13},{y:276,x:m(507),a:14,b:15,z:2,ua:12},{y:287,x:m(507),a:14.5,b:15,z:2,bf:1.32,ua:13},{y:299,x:m(507),a:14.5,b:14,z:1,bf:1.45,ua:13},{y:309,x:m(506),a:15.5,b:15,z:-1,bf:1.25,ua:14.5},{y:319,x:m(505),a:16,b:16,z:-3,ua:15},{y:324,x:m(504),a:13,b:13.5,z:-4,ua:12.5},{y:338,x:m(502),a:12.8,b:14,z:-5,ua:12},{y:356,x:m(500),a:10.5,b:11.5,z:-6,ua:9.5},{y:372,x:m(499),a:10,b:11,z:-6,ua:9},{y:386,x:m(498),a:10.5,b:13,z:-4,ua:9}],{seg:14,back:345,in:.8,r:.62,m:.1,side:(y,sn,cs)=>{const c=tab([[230,893],[262,893],[287,896],[300,893],[310,884],[325,882],[345,881],[365,879],[386,882]],y),h=tab([[230,15],[287,14],[310,16],[325,12],[365,10],[386,12]],y);return[uS(c-884+cs*h*.85,clamp(y,262,390)),smooth(.5,.88,Math.abs(sn))]},sk:y=>{const k=smooth(284,304,y);return{['leg'+n]:1-k,['shin'+n]:k}}});
    // csizmafej: a talp irányában futó gyűrűk, oldalról textúrázva
    const foot=[[-21,392,1],[-20.5,379,6],[-18,373,9.5],[-8,370,11.5],[4,374,11.5],[14,381,12],[24,387,12.5],[33,391,11.5],[40,395,8.5],[43,398,4]];
    S.grid(16,(foot.length-1)*2,(s,t)=>{const f=Math.min(foot.length-1.001,t*(foot.length-1)),i=Math.floor(f),k=f-i,z=lerp(foot[i][0],foot[i+1][0],k),top=lerp(foot[i][1],foot[i+1][1],k),w=lerp(foot[i][2],foot[i+1][2],k),th=(s-.5)*TAU*.999,c=Math.cos(th),sn=Math.sin(th),bot=403,cy=(top+bot)/2,h=(bot-top)/2,y=clamp(cy-Math.sign(c)*Math.abs(c)**.7*h,top,bot),x=m(498)+J*-2*0+Math.sign(sn)*Math.abs(sn)**.7*w+J*z*.12;
      S.v(X(x),Y(y),z*K,uS(clamp(z,-16,35),clamp(y+3,379,400)),null,0,y>400?.3:.52,[.6,.1,0],{['shin'+n]:1})},false);
    // karok: ingujj, bőr, alkarvédő
    const a=(y,x,z,w,d,t,u)=>({y,x:m(x),z,a:w,b:d,t:L?-t:t,ua:u||w});
    const arm=[a(108,497,-2,15,15,.45,12),a(124,491,-2,15,15,.45,12),a(140,484,-3,15.5,15,.42,13),a(150,481,-3,14.5,14,.42,12),a(153,479,-3,11.5,11.5,.42,10),a(165,472,-3,11,11,.4,9),a(171,470,-2,12.5,12.5,.38,11),a(186,463,0,12,12.5,.34,10.5),a(204,457,2,9.8,10.5,.3,8.5),a(214,454,3,9.5,9,.28,8),a(222,452,4,8,7.5,.25,7)];
    S.loft(arm,{seg:14,back:true,in:.72,r:.58,m:.12,side:(y,sn,cs)=>{const c=tab([[108,889],[140,890],[153,893],[165,896],[172,899],[190,905],[204,911],[222,916]],y),h=tab([[108,14],[140,13],[153,11],[172,11],[190,10],[222,8]],y);return[uS(c-884+cs*h*.8,clamp(y,137,224)),y<136?0:smooth(.35,.75,sn*J)*smooth(134,142,y)]},sk:y=>{const f=smooth(158,176,y),c=(1-smooth(104,122,y))*.55;return{['fore'+n]:f,['arm'+n]:(1-f)*(1-c),chest:(1-f)*c}}});
    // ökölbe zárt kesztyűs kéz: hajlított ujjak
    const hx=m(451),fl=(cx,cy,cz,r1,len,rx,skin)=>{S.grid(8,6,(s,t)=>{const th=s*TAU,e=Math.sin(Math.PI*clamp(t*.94+.03))**.5,l=(t-.5)*len,x=Math.cos(th)*r1*e,q=Math.sin(th)*r1*e,yy=l*Math.cos(rx)-q*Math.sin(rx),zz=l*Math.sin(rx)+q*Math.cos(rx);S.v(X(cx+x),Y(cy+yy),(cz+zz)*K,skin?uF(m(L?mir(448.5):448.5)-0+x*.12,232+l*.2):uF(m(456)+x*.4,209+l*.25),null,0,skin?1.1:1,[skin?.7:.65,0,0],{['fore'+n]:.0,['hand'+n]:1})})};
    fl(hx,229,5,7.5,17,0,false);for(let i=0;i<4;i++){fl(hx-J*4.5,224+i*4.6,12,2.7,11,1.45,i>0);fl(hx+J*1.5,224+i*4.6,16.5,2.6,9,1.57,true)}fl(hx+J*4,223,11,2.9,12,1.2,true);
    // vállvért: három egymásra lapolt lemez
    for(let k=0;k<3;k++){const cy=104+k*9.5,rx=19-k*1.2,cx=m(493-k*3.2);S.grid(14,6,(s,t)=>{const th=lerp(-1.95,1.95,s),el=lerp(1.45,-.32,t),ce=Math.cos(el),pt=t>.8?(1-Math.abs(s-.5)*2)*5*(t-.8)/.2:0,dx=-J*-1*0+Math.cos(th)*ce*rx,dz=Math.sin(th)*ce*(20-k*.6),dy=Math.sin(el)*15,x=cx+J*dx,y=cy-dy+pt,side=smooth(.35,.75,Math.cos(th)*ce);
        S.v(X(x),Y(y),(dz-2)*K,uF(clamp(m(x),478,506)===m(x)?x:m(clamp(m(x),478,506)),clamp(y,100,134)),uS(clamp(dz*.82+5,-9,23),clamp(y+1,99,134)),side,.86,[.5,.3,0],{chest:.5-k*.12,['arm'+n]:.5+k*.12})},!L)}}
  // nyaksál: egymásra csavarodó redők
  S.loft([{y:86,x:537,a:22,b:20,z:-1},{y:91,x:537,a:29,b:24,z:-1,ua:28},{y:97,x:537,a:36,b:28,z:-1,ua:33},{y:103,x:537,a:38,b:30,z:0,ua:34},{y:109,x:537,a:34,b:30,z:1,ua:30},{y:115,x:538,a:25,b:28,z:2,ua:22},{y:120,x:538,a:13,b:25,z:1,ua:11}],{seg:26,back:true,r:.9,sk:y=>({chest:.75+.25*smooth(90,104,y),head:.25*(1-smooth(90,104,y))}),bump:(q,s,t,bk)=>Math.sin(t*17+Math.sin(s*3.14)*3.2+bk)*2.1});
  // fej
  S.grid(20,16,(s,t)=>{const th=(s-.5)*TAU,el=lerp(1.5,-1.35,t),c=Math.cos(el),y=79-Math.sin(el)*22,f=Math.max(0,Math.cos(th))*c,no=Math.exp(-((th*3.6)**2))*Math.exp(-(((y-79)/6)**2))*4.6,br=Math.exp(-((y-70.5)**2)/9)*1.6*f,jaw=y>86?1-(y-86)*.022:1,x=538.5+Math.sin(th)*c*13.4*jaw,z=9+Math.cos(th)*c*15.5+no+br;S.v(X(x),Y(y),z*K,uF(538.5+Math.sin(th)*c*12*(f>0?1:.9),clamp(y+.5,61,97)),null,0,f>0?1.35:.4,[.6,0,0],{head:1})});
  // csuklya: külső héj, visszahajló perem és sötét bélés
  const HD=[[43.4,.1,-1,-.9,0],[44,2,-8,6,.0],[46,8,-14,14,.0],[50,14,-20,25,.5],[56,19,-24,35,2.5],[63,22,-26,38,9],[71,24.5,-26,36,13.5],[80,27,-24,31,17],[88,30,-22,27,19],[95,31,-21,25,17.5],[101,28,-19,24,12]];
  const hood=(t,k,sc)=>{const f=Math.min(HD.length-1.001,t*(HD.length-1)),i=Math.floor(f),u=f-i,q=HD[i].map((v,j)=>lerp(v,HD[i+1][j],u)),[y,a,zb,zf,op]=q,ph=Math.PI-Math.asin(clamp(op/Math.max(a,.1),0,.98)),g=k*ph,sn=Math.sin(g),cs=Math.cos(g),zc=(zb+zf)/2-3;return{x:Math.sign(sn)*Math.abs(sn)**.85*a*sc,y,z:cs>0?zc+(zb-zc)*Math.abs(cs)**.8*sc:zc+(zf-zc)*Math.abs(cs)**.75*(sc<1?.985:1)}};
  for(const inn of[0,1])S.grid(40,22,(s,t)=>{const k=s*2-1,h=hood(t,k,inn?.9:1),fo=inn?0:Math.sin(h.y*.42+Math.abs(k)*7)*.5+noise(k*5+9,h.y*.12)*1.6-.8,rim=inn?0:Math.max(0,Math.abs(k)-.93)*16,wb=smooth(.42,.2,Math.abs(k));
      S.v(X(537+h.x*(1+fo*.02)),Y(h.y),(h.z+(rim))*K,uS(clamp(h.z*.93,-21,34),clamp(h.y+2.5,50,93)),uB(537+h.x*.86,clamp(h.y,48,96)),wb,inn?.16:.92,[1,0,0],{head:.85,chest:.15})},!!inn);
  // tegez a háton, átlósan
  {const A=[1101,112],Z=[1047,197],d=[Z[0]-A[0],Z[1]-A[1]],l=Math.hypot(...d);d[0]/=l;d[1]/=l;const n=[-d[1],d[0]];S.grid(16,10,(s,t)=>{const th=s*TAU,r=lerp(12.5,8.5,t)*(t>.98?.2:1)*(t<.05?1.1:1),c=Math.cos(th),px=lerp(A[0],Z[0],t)+n[0]*c*r,py=lerp(A[1],Z[1],t)+n[1]*c*r,ux=lerp(A[0],Z[0],t)+n[0]*c*r*.82,uy=lerp(A[1],Z[1],t)+n[1]*c*r*.82,x=536-(px-1063);S.v(X(x),Y(py),(-37-Math.sin(th)*r)*K,[(Q.A.B.off+(ux-960)*3)/Q.A.w,1-(uy-36)*3/Q.A.h],null,0,Math.sin(th)<-.2?.6:1.05,[.55,.1,0],{chest:1})})}
  G=S.build();return G}
const BZ=a=>{const s=Math.abs(a);return .04-.2*(1-Math.cos(a*1.6))+Math.max(0,s-.74)**1.35*1.25};
/** Íj, nyilak, haranggomb, övtáskák: a karakterlap anyagaival, saját formával */
function bits(Build,id){const B=new Build(),W1=0x3d2817,W2=0x593c22,BR=0xb07c36,m={m:.85,r:.36};
  if(id==='bow'){B.add(limb(a=>[Math.sin(a*9)*.004,a*.74*(1-.06*a*a),BZ(a)],a=>lerp(.021,.006,Math.abs(a)**1.2)*(1+.1*Math.sin(a*23)+.07*Math.sin(a*41))),W2,0,0,0,0,0,0,{r:.55});for(const w of[0,2.1,4.2])B.add(limb(a=>{const q=a*13+w,r=lerp(.017,.006,Math.abs(a)**1.2);return[Math.cos(q)*r,a*.74*(1-.06*a*a),BZ(a)+Math.sin(q)*r]},a=>lerp(.007,.003,Math.abs(a))),W1,0,0,0,0,0,0,{r:.6});
    for(const s of[1,-1]){for(const[y,l,r]of[[.27,.13,.013],[.38,.1,.011],[.47,.07,.009]])B.cone(r,l,y>.3?W1:W2,0,s*(y+l*.22),BZ(y/.74)+l*.42,s>0?1.05:2.1,0,0,{r:.5});for(const y of[.09,.115,.2,.56])B.tor(lerp(.024,.012,y/.74),.006,BR,0,s*y,BZ(y/.74),1.57,0,0,{...m,seg:12});B.gem(.01,0x9be36a,0,s*.155,BZ(.21)+.021,{e:1.2})}
    B.cap(.026,.12,0x3a2415,0,0,BZ(0),0,0,0,{r:.9})}
  if(id==='arrows')for(let i=0;i<8;i++){const a=i*2.4,r=.018+.012*(i%3),x=Math.cos(a)*r,z=Math.sin(a)*r,h=.02*(i%4);B.cyl(.0045,.0045,.3,0x9a7a4c,x,.1+h,z,z*2,0,-x*2,{seg:5});for(let k=0;k<3;k++)B.box(.034,.1,.003,i%3?0xa8946a:0x7d3324,x*1.5+Math.cos(k*2.1)*.012,.21+h,z*1.5+Math.sin(k*2.1)*.012,0,-k*2.1,0,{r:.9})}
  if(id==='clasp')B.lat([[0,.05],[.012,.049],[.022,.04],[.027,.02],[.034,0],[.044,-.014],[.04,-.017],[.03,-.004]],BR,0,0,0,0,0,0,m).tor(.052,.006,0xd9a552,0,.012,-.008,0,0,0,m).sph(.011,0x9be36a,0,-.018,.004,{e:1.6}).tor(.012,.004,0xd9a552,0,.055,0,0,0,0,m);
  if(id==='pouch')B.box(.1,.12,.06,0x5e3d24,0,0,0,0,0,0,{r:.55}).box(.108,.06,.068,0x74502f,0,.038,.004,0,0,0,{r:.5}).box(.022,.05,.014,0x3a2415,0,.0,.036).sph(.01,BR,0,-.01,.045,m).box(.018,.2,.012,0x3a2415,-.03,.09,-.02).box(.018,.2,.012,0x3a2415,.03,.09,-.02);
  if(id==='knife')B.cap(.013,.07,0x3a2415,0,.07,0).box(.05,.012,.02,BR,0,.03,0,0,0,0,m).box(.034,.17,.018,0x4d3320,0,-.06,0,0,0,0,{r:.6}).cone(.017,.05,BR,0,-.165,0,3.14,0,0,m);
  if(id==='feather'){B.cyl(.003,.004,.2,0xd8c79c,0,.1,0,0,0,0,{seg:5});for(let i=0;i<9;i++)B.box(.05-Math.abs(i-4)*.007,.02,.002,i%4===3?0x2d6f63:0x3f9483,0,.045+i*.018,0,0,.1*i,.3,{r:.85})}
  return B}
export function makeLapjaro({Build,charMat,mesh}){
  const mat=photo(charMat,A,true),plain=charMat(0x7fb98a,.2),cl=photo(charMat,A,true),R=new T.Group(),b={root:R,id:'r',key:'hr2',splay:.1,rk:.3,mat,feel:'r'};
  for(const m of[plain,cl]){const u=m.userData.u;for(const k in u)if(k!=='uRK')u[k]=mat.userData.u[k];m.userData.u=u}
  const J={hips:['',0,Y(230)],spine:['hips',0,28*K],chest:['spine',0,34*K],head:['chest',0,68*K,2*K]};for(const[s,k]of[['L',1],['R',-1]]){J['arm'+s]=['chest',k*43*K,45*K,-2*K,k*.43];J['fore'+s]=['arm'+s,0,-52*K,0,k*-.1];J['hand'+s]=['fore'+s,0,-61*K,6*K];J['leg'+s]=['hips',k*17*K,-3*K,0,k*.19];J['shin'+s]=['leg'+s,0,-66*K,0,k*-.1]}
  const sk=skeleton(b,J),hips=b.hips,ch=b.chest;const M=new T.SkinnedMesh(geometry(),mat);M.castShadow=M.receiveShadow=true;M.frustumCulled=false;R.add(M);M.bind(sk,new T.Matrix4());
  const put=(id,p,x,y,z,rx=0,ry=0,rz=0,s=1)=>{const o=mesh(bits(Build,id),plain);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);p.add(o);return o};
  put('clasp',ch,X(540),Y(127)-Y(168),30.5*K,-.12);put('pouch',hips,-.185,-.0,.085,.05,-.75,.06);put('pouch',hips,-.225,-.06,.01,0,-1.45,.05,.85);put('pouch',hips,.2,-.03,.06,.05,1.0,-.05,.95);put('knife',hips,.225,-.05,-.03,.15,1.4,-.12);
  put('arrows',ch,X(536-(1101-1063)),Y(112)-Y(168),-37*K,0,0,-.565);put('feather',b.head,-.1,.02,-.06,-.75,.4,.45,1.05);
  // íj és ideg
  const bow=new T.Group();b.handL.add(bow);bow.position.set(0,-.055,.045);bow.add(mesh(bits(Build,'bow'),plain));const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));const str=new T.Line(sg,new T.LineBasicMaterial({color:0xe9e2c4}));str.frustumCulled=false;bow.add(str);const nock=mesh(new Build().cyl(.006,.006,.78,0x9a7a4c,0,0,.39,1.57).cone(.014,.06,0xc9d6d0,0,0,.8,1.57,0,0,{m:.8}).box(.04,.003,.09,0xd8c79c,0,0,.05).box(.003,.04,.09,0xd8c79c,0,0,.05),plain);bow.add(nock);nock.visible=false;
  const cape=cloak(b,{A,mat:cl,mesh,len:1.2,wid:v=>lerp(.42,.86,v**.75),arc:1.32,pin:a=>[Math.sin(a)*.195,Y(105)-Y(168)+.012-Math.abs(a)*.018,-Math.cos(a)*.135-.022],start:[Y(105),-.16],
    rx:[[0,.2],[.45,.24],[.62,.31],[.8,.29],[1,.23],[1.5,.21]],rz:[[0,.15],[.45,.17],[.62,.235],[.8,.215],[1.02,.165],[1.5,.155]]});
  b.post=(s,dt)=>{ // célzáskor hátrahúzott ideg és felhelyezett nyíl
    const p=s.atk&&s.atk.k==='shoot'?s.atk.p:-1,dw=p<0?0:p<.43?smooth(.02,.38,p):0,pa=sg.attributes.position,z=BZ(.96);pa.setXYZ(0,0,.69,z);pa.setXYZ(1,0,0,z-dw*.34);pa.setXYZ(2,0,-.69,z);pa.needsUpdate=true;nock.visible=dw>.05;nock.position.z=z-dw*.34;cape(s,dt)};
  return b}
