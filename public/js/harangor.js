// A Harangőr részletes modellje: harangsisak, bronz-patina vértezet, élő köpeny, harangfejű pöröly.
// Az alakzat a karakterlap képpontjaiban van megadva: x 252 a középvonal, y 953 a talpszint.
import * as T from '../vendor/three.bundle.js';
import {clamp,lerp,TAU,noise,smooth} from './util.js';
import {kit,Skin,tab,photo,skeleton,cloak} from './hosmodell.js';
const A={name:'harangor',w:2610,h:960,s:1,y0:0,floor:953,K:.00208,cx:252,F:{off:0,x0:10},B:{off:480,x0:775,c:1007},S:{off:940,x0:485,c:620},C:{off:1190,w:430},SK:1620,HM:2100,HF:2310};
const Q=kit(A),{K,X,Y,uF,uB,uS}=Q,mir=q=>504-q,uP=(x,y)=>[(A.HF+1381-1230+(x-252)*2.36)/A.w,1-(692-530+(y-90)*2.36)/A.h],uH=(x,y)=>[(A.HM+x-1270)/A.w,1-(y-14)/A.h];let G,GH;
function geometry(){if(G)return G;const S=new Skin(Q);
  const body=y=>{const h=smooth(395,455,y),c=1-smooth(300,385,y);return{hips:h,spine:Math.max(0,1-h-c),chest:c}},met=[.5,.38,0];
  // nyakvért és mellvért
  S.loft([{y:134,x:252,a:36,b:40,z:8,ua:30},{y:146,x:252,a:50,b:48,z:8,ua:42},{y:160,x:252,a:66,b:56,z:8,ua:52},{y:178,x:252,a:82,b:64,z:10,ua:64},{y:205,x:252,a:93,b:74,z:12,ua:80},{y:250,x:252,a:97,b:82,z:16,ua:90},{y:300,x:252,a:98,b:84,z:18,ua:94},{y:332,x:252,a:95,b:83,z:18,ua:91},{y:343,x:252,a:94,b:82,z:18,ua:91},{y:349,x:252,a:85,b:74,z:16,ua:84},{y:375,x:252,a:87,b:75,z:16,ua:86},{y:410,x:252,a:92,b:78,z:16,ua:88}],{seg:30,sk:body,r:met[0],m:met[1]});
  // öv, rajta domború harangcsat
  S.loft([{y:367,x:252,a:90,b:78,z:16,ua:94},{y:371,x:252,a:101,b:87,z:16,ua:97},{y:401,x:252,a:103,b:88,z:16,ua:98},{y:405,x:252,a:92,b:80,z:16,ua:96}],{seg:30,sub:1,sk:body,r:.6,m:.12});
  S.grid(24,5,(s,t)=>{const a=s*TAU,r=t*28.5;S.v(X(252+Math.cos(a)*r),Y(393-Math.sin(a)*r),(103+9*Math.sqrt(1-Math.min(.96,t*t)))*K,uF(252+Math.cos(a)*r*.97,393-Math.sin(a)*r*.97),null,0,1.05,[.42,.5,0],{hips:.6,spine:.4})},true);
  // egymásra lapolt combvértek, elöl hosszú kötény
  const skW=(y,x)=>{const k=smooth(440,700,y)*.62,l=smooth(-70,70,x-252);return{hips:1-k,legL:k*l,legR:k*(1-l)}};
  S.loft([{y:398,x:252,a:97,b:82,z:16,ua:99},{y:430,x:252,a:106,b:87,z:18,ua:112},{y:474,x:252,a:119,b:94,z:20,ua:124},{y:482,x:252,a:116,b:91,z:20,ua:122},{y:548,x:252,a:131,b:97,z:20,ua:135},{y:556,x:252,a:126,b:92,z:20,ua:133},{y:614,x:252,a:134,b:93,z:20,ua:137},{y:660,x:252,a:134,b:92,z:20,ua:137},{y:726,x:252,a:134,b:94,z:22,ua:137}],{seg:40,sub:3,src:A.SK,in:1,sk:skW,r:.6,m:.22,
    side:(y,sn,cs)=>[uS(20+cs*62,clamp(y,434,612)),smooth(.66,.92,Math.abs(sn))*smooth(562,582,y)*(1-smooth(604,614,y))],bump:(q,s,t)=>Math.sin(s*34)*2.2*t*Math.sin(s*Math.PI)**.5});
  S.loft([{y:430,x:252,a:92,b:74,z:14,cx:290,ua:3},{y:560,x:252,a:112,b:78,z:14,cx:290,ua:3},{y:642,x:252,a:116,b:78,z:12,cx:290,ua:3}],{seg:22,col:.5,r:1,sk:skW,ymin:600});
  for(const L of[0,1]){const m=L?mir:q=>q,n=L?'L':'R',J=L?1:-1;
    const lc=[[545,612],[640,618],[690,630],[730,624],[775,612],[820,608],[860,606],[893,612]],lh=[[545,30],[640,32],[690,46],[730,46],[775,46],[820,33],[893,38]];
    S.loft([{y:540,x:188,a:50,b:52,z:4,cx:165,ua:20},{y:615,x:172,a:42,b:42,z:3,cx:160,ua:26},{y:640,x:162,a:39,b:40,z:3,bf:1.1,cx:157,ua:33},{y:655,x:158,a:41,b:42,z:3,bf:1.4,cx:157,ua:37},{y:692,x:157,a:43,b:43,z:4,bf:1.72,cx:157,ua:41},{y:728,x:158,a:41,b:42,z:0,bf:1.4,ua:39},{y:742,x:159,a:44,b:43,z:-3,bf:1.12,ua:42},{y:775,x:158,a:46,b:44,z:-6,ua:43},{y:805,x:157,a:42,b:41,z:-8,ua:39},{y:812,x:153,a:33,b:36,z:-10,cb:145,ua:29},{y:845,x:149,a:34,b:35,z:-13,cb:142,ua:31},{y:855,x:148,a:35,b:35,z:-13,cb:142,ua:32},{y:870,x:147,a:33,b:35,z:-13,cb:142,ua:30},{y:900,x:145,a:32,b:38,z:-10,cb:142,ua:29}].map(q=>({...q,x:m(q.x),cx:m(q.cx??q.x),cb:m(q.cb??q.cx??q.x)})),{seg:20,back:795,in:.95,r:.52,m:.34,
      side:(y,sn,cs)=>{const c=tab(lc,y),h=tab(lh,y);return[uS(c-620+cs*h*.9,clamp(y,640,896)),smooth(.55,.88,Math.abs(sn))*smooth(636,650,y)]},sk:y=>{const k=smooth(672,722,y);return{['leg'+n]:1-k,['shin'+n]:k}}});
    const foot=[[-61,945,6],[-60,922,24],[-54,902,33],[-34,890,37],[0,888,40],[28,896,43],[50,907,46],[74,911,46],[91,918,39],[100,929,25],[104,941,8]];
    S.grid(22,(foot.length-1)*2,(s,t)=>{const f=Math.min(foot.length-1.001,t*(foot.length-1)),i=Math.floor(f),k=f-i,z=lerp(foot[i][0],foot[i+1][0],k),top=lerp(foot[i][1],foot[i+1][1],k),w=lerp(foot[i][2],foot[i+1][2],k),th=(s-.5)*TAU*.999,c=Math.cos(th),sn=Math.sin(th),bot=953,cy=(top+bot)/2,h=(bot-top)/2,y=clamp(cy-Math.sign(c)*Math.abs(c)**.7*h,top,bot);
      S.v(X(m(139)+Math.sign(sn)*Math.abs(sn)**.7*w+J*z*.13),Y(y),z*K,uS(clamp(z,-54,96),clamp(y+3,900,950)),uF(m(129)+Math.sin(th)*44,clamp(y,902,949)),smooth(42,80,z),y>951?.4:.95,[.65,.12,0],{['shin'+n]:1})},false);
    // láncing, könyökvért, alkarvért
    const a=(y,x,z,w,d,t,u,o={})=>({y,x:m(x),z,a:w,b:d,t:L?-t:t,ua:u||w*.86,...o});
    S.loft([a(205,138,0,2,2,.22,2),a(212,136,0,34,36,.22,24),a(255,124,0,40,46,.24,30),a(262,122,0,43,48,.24,34),a(287,118,0,43,48,.24,35),a(291,116,-1,35,39,.25,31),a(325,106,-1,34,39,.28,30),a(345,100,2,34,38,.32,28),a(352,94,4,37,41,.36,31),a(385,80,9,34,40,.4,29),a(432,63,18,27,31,.4,23),a(440,60,20,24,27,.35,21),a(446,59,24,25,28,.3,22),a(474,53,30,25,28,.2,21),a(480,54,32,18,20,.1,16)],{seg:20,back:true,in:1,r:.55,m:.3,
      side:(y,sn,cs)=>{const c=tab([[255,618],[290,618],[320,619],[345,627],[385,631],[430,640],[446,653],[475,656]],y),h=tab([[255,44],[290,42],[320,38],[345,40],[385,40],[430,26],[446,24],[475,24]],y);return[uS(c-620+cs*h*.9,clamp(y,262,474)),smooth(.3,.72,sn*J)*smooth(258,268,y)]},
      sk:y=>{const f=smooth(328,372,y),c=(1-smooth(215,262,y))*.45;return{['fore'+n]:f,['arm'+n]:(1-f)*(1-c),chest:(1-f)*c}}});
    // bőrkesztyűs ököl
    const hx=m(56),fl=(cx,cy,cz,r1,len,rx,py)=>S.grid(10,7,(s,t)=>{const th=s*TAU,e=Math.sin(Math.PI*clamp(t*.94+.03))**.45,l=(t-.5)*len,x=Math.cos(th)*r1*e,q=Math.sin(th)*r1*e;S.v(X(cx+x),Y(cy+l*Math.cos(rx)-q*Math.sin(rx)),(cz+l*Math.sin(rx)+q*Math.cos(rx))*K,uF(56+x*.5,py+l*.35),null,0,1.05,[.7,.03,0],{['hand'+n]:1})});
    fl(hx,498,34,20,50,0,498);for(let i=0;i<4;i++){fl(hx-J*12,484+i*11.5,52,7.6,30,1.45,500);fl(hx+J*4,484+i*11.5,64,7.2,26,1.57,505)}fl(hx+J*13,482,50,8.2,34,1.15,500);
    // vállvért: nagy, harangpalást ívű kupola kihajló peremmel
    for(const inn of[0,1])S.grid(34,14,(s,t)=>{const th=lerp(-2.15,2.15,s),el=lerp(1.5,-.12,t**.92),c=Math.cos(el),ri=smooth(.84,1,t),rx=76+ri*7-inn*3,rz=69+ri*7-inn*3,dx=Math.cos(th)*c,x0=140+(-dx)*rx,z=5+Math.sin(th)*c*rz,y=247-Math.sin(el)*93+ri*6*Math.cos(th)+Math.max(0,-Math.cos(th))*-10*t+inn*2,ux=clamp(x0,68,181),front=z>=0;
        S.v(X(m(x0)),Y(y),z*K,front?uF(m(ux),clamp(y,157,262)):uB(m(ux),clamp(y,160,264)),uS(clamp(z*.98,-66,72),clamp(y-2,156,262)),smooth(.42,.78,dx+.12*Math.sin(el)),inn?.2:1.05,[.45,.42,0],{chest:.55,['arm'+n]:.45})},inn?L:!L)}
  // arc a közeli portréból
  S.grid(26,26,(s,t)=>{const th=(s-.5)*TAU,el=lerp(1.5,-1.42,t),c=Math.cos(el),y=112-Math.sin(el)*44,f=Math.max(0,Math.cos(th))*c,no=Math.exp(-((th*3.4)**2))*Math.exp(-(((y-104)/10)**2))*13,br=Math.exp(-((y-86)**2)/40)*3*f,be=smooth(112,132,y)*(1-smooth(150,158,y)*.4)*f*9,jaw=y>128?1-(y-128)*.012:1;
    S.v(X(252+Math.sin(th)*c*40*jaw),Y(y),(20+Math.cos(th)*c*40+no+br+be)*K,uP(252+Math.sin(th)*c*36,clamp(y,82,150)),null,0,f>0?1.12:.4,[.62,0,0],{head:1})});
  // harangsisak: elöl magasabb, hátul és oldalt lejjebb érő perem
  const PR=[[0,1],[.05,16],[.13,30],[.25,40],[.42,47.5],[.62,53],[.8,57],[.92,63],[1,68]];
  for(const inn of[0,1])for(const bk of[0,1])S.grid(26,20,(s,t)=>{const th=(s-.5)*Math.PI+(bk?Math.PI:0),cs=Math.cos(th),sn=Math.sin(th),yr=119-39*Math.max(0,cs)**1.4+10*Math.max(0,-cs),y=lerp(27,yr,t),q=tab(PR,t)*(inn?.94:1),fr=Math.max(0,cs)*t*t,x=sn*q*(1-.0*fr),z=9+cs*q*.98+(cs>0?-4*fr:0);
      S.v(X(252+x),Y(y+(inn?2:0)),z*K,bk?uB(252+x*.93,lerp(31,120,t)):uF(252+x*.95,clamp(y,32,120)),uS(clamp(z*.95,-52,62),clamp(y,32,124)),smooth(.5,.85,Math.abs(sn))*smooth(.02,.12,t),inn?.14:1.08,[.42,.5,0],{head:1})},!inn);
  G=S.build();return G}
/** Harangfejű pöröly a karakterlap rajza szerint; a nyél a kéz +z tengelyén fut */
function hammer(){if(GH)return GH;const S=new Skin(Q),k=.0028,Z=y=>.94-(y-90)*k,W=x=>(x-1374)*k,sk={handR:1},V=(x,y,d,ux,uy,c,m)=>S.v(d*k,W(x),Z(y),uH(ux,uy),null,0,c,m,sk);
  // fej: fekvő, lépcsős hordó
  const P=[[1277,4,90],[1278,30,90],[1285,44,90],[1302,48,89],[1313,48,89],[1315,39,90],[1330,40,91],[1335,33,92],[1343,36,93],[1360,41,92],[1390,42,92],[1412,43,92],[1434,46,94],[1441,57,95],[1462,57,95],[1470,42,95],[1471,4,95]];
  S.grid(28,(P.length-1)*2,(s,t)=>{const f=Math.min(P.length-1.001,t*(P.length-1)),i=Math.floor(f),u=f-i,q=P[i].map((v,j)=>lerp(v,P[i+1][j],u)),a=s*TAU,r=q[1],lat=Math.cos(a)*r,w=a%Math.PI,h=lerp(Math.cos(a),(Math.abs(((s*2)%2)-1)*2-1),.4)*r*.94;V(q[0],q[2]-lat,Math.sin(a)*r,clamp(q[0],1281,1467),q[2]-h,1.05,[.42,.5,0])});
  // harangszoknya a fej alatt, foglalat, nyél, bot vége
  const R=[[118,46],[124,48],[130,40],[138,22],[142,17],[165,17],[168,20],[178,20],[181,13],[260,13.5],[360,13],[448,13],[452,17],[462,18],[470,20],[476,18],[483,8],[487,3]];
  S.grid(18,(R.length-1)*3,(s,t)=>{const f=Math.min(R.length-1.001,t*(R.length-1)),i=Math.floor(f),u=f-i,y=lerp(R[i][0],R[i+1][0],u),r=lerp(R[i][1],R[i+1][1],u),a=s*TAU,h=lerp(Math.cos(a),(Math.abs(((s*2)%2)-1)*2-1),.4)*r*.9,wood=y>180&&y<450;V(1377+Math.cos(a)*r,y,Math.sin(a)*r,1377+h,y,1,[wood?.8:.42,wood?0:.5,0])});
  GH=S.build();return GH}
export function makeHarangor({Build,charMat,mesh}){
  const mk=c=>photo(charMat,A,c,0xe0a860,.2,1.12),mat=mk(true),cl=mk(true),hm=mk(false),plain=charMat(0xe0a860,.2),R=new T.Group(),b={root:R,id:'w',key:'hw2',mat,splay:.1,asp:.12,rk:.35};
  for(const m of[plain,cl,hm]){const u=m.userData.u;for(const k in u)u[k]=mat.userData.u[k]}
  const J={hips:['',0,Y(535)],spine:['hips',0,115*K],chest:['spine',0,90*K],head:['chest',0,178*K,10*K]};
  for(const[s,k]of[['L',1],['R',-1]]){J['arm'+s]=['chest',k*125*K,102*K,0,k*.26];J['fore'+s]=['arm'+s,0,-124*K,0,k*.077];J['hand'+s]=['fore'+s,0,-125*K,16*K];J['leg'+s]=['hips',k*66*K,-15*K,0,k*.19];J['shin'+s]=['leg'+s,0,-148*K,0,k*-.117]}
  const sk=skeleton(b,J),M=new T.SkinnedMesh(geometry(),mat);M.castShadow=M.receiveShadow=true;M.frustumCulled=false;R.add(M);M.bind(sk,new T.Matrix4());
  const h=new T.Mesh(hammer(),hm),BR=0xa9772f,m={m:.85,r:.36};h.castShadow=h.receiveShadow=true;h.position.set(0,-.045,.09);b.handR.add(h);
  const orn=mesh(new Build().cone(.03,.07,BR,0,0,1.165,1.57,0,0,m).cyl(.036,.03,.035,BR,0,0,1.118,1.57,0,0,m).tor(.034,.0085,BR,0,0,-.2,0,1.57,0,m),plain);h.add(orn);
  const cp=mesh(new Build().tor(.023,.007,BR,0,.036,0,0,0,0,m).cyl(.016,.026,.02,BR,0,.006,0,0,0,0,m).box(.017,.052,.014,BR,0,-.112,.123,.1,0,0,m),plain);cp.position.set(0,Y(29)-Y(152),9*K-10*K);b.head.add(cp);
  const cy=Y(330),cape=cloak(b,{A,mat:cl,mesh,U:17,V:19,len:1.36,wid:v=>lerp(.42,.8,v**.8),arc:1.2,stiff:.14,pin:a=>[Math.sin(a)*.185,Y(166)-cy-Math.abs(a)*.004,-Math.cos(a)*.13-.005],start:[Y(166),-.2],
    rx:[[0,.26],[.35,.3],[.55,.32],[.85,.29],[1.15,.23],[1.35,.27],[1.6,.27]],rz:[[0,.15],[.35,.16],[.7,.18],[.9,.175],[1.15,.15],[1.4,.165],[1.6,.15]]});
  b.post=(s,dt)=>cape(s,dt);return b}
