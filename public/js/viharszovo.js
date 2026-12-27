// A Viharszövő részletes modellje: a karakterlap nézeteiből textúrázott köntös, csuklya, vállgallér, élő palást;
// saját tervezésű viharbot, benne bronzharanggal és villámkristállyal.
import * as T from '../vendor/three.bundle.js';
import {clamp,lerp,TAU,noise,smooth} from './util.js';
import {kit,Skin,tab,photo,limb,skeleton,cloak} from './hosmodell.js';
const A={name:'viharszovo',w:2568,h:1062,s:3,y0:126,floor:473,K:.0054,cx:602,F:{off:0,x0:484},B:{off:570,x0:944,c:1018},S:{off:1086,x0:828,c:885},C:{off:1398,w:600},SK:1998};
const Q=kit(A),{K,X,Y,uF,uB,uS}=Q,mir=q=>1204-q;let G;
function geometry(){if(G)return G;const S=new Skin(Q);
  const body=y=>{const h=smooth(252,276,y),c=1-smooth(218,254,y);return{hips:h,spine:Math.max(0,1-h-c),chest:c}};
  S.loft([{y:176,x:601,a:17,b:17,z:-2},{y:186,x:602,a:32,b:21,z:-1,ua:28},{y:200,x:602,a:34,b:23,cx:603,ua:29},{y:218,x:602,a:32,b:23,cx:603,ua:28},{y:236,x:602,a:29,b:21,cx:602,ua:26},{y:246,x:602,a:28.5,b:21,cx:601,ua:27},{y:262,x:602,a:31,b:22,cx:601,ua:29},{y:280,x:602,a:33,b:23,cx:602,ua:32}],{seg:22,sk:body,r:.75,m:.06});
  S.loft([{y:242,x:602,a:29,b:21.5,cx:600,ua:27},{y:244,x:602,a:31.5,b:24.5,cx:600,ua:28},{y:256,x:602,a:32.5,b:25,cx:600,ua:28.5},{y:258,x:602,a:30,b:22.5,cx:600,ua:28}],{seg:22,sub:1,sk:body,r:.45,m:.3});
  // köntös: lágyan a lábakkal mozduló harang alakú szoknya
  S.loft([{y:256,x:602,a:30,b:23,cx:601,ua:29},{y:276,x:602,a:35,b:27,cx:602,ua:32},{y:305,x:602,a:41,b:31,cx:604,ua:38},{y:340,x:602,a:48,b:36,cx:599,ua:47},{y:380,x:602,a:56,b:41,cx:597,ua:55},{y:415,x:602,a:62,b:45,cx:592,ua:62},{y:440,x:602,a:65,b:47,cx:592,ua:64}],{seg:44,sub:5,src:A.SK,in:1,r:.88,bump:(q,s,t)=>Math.sin(s*29+1)*2.6*t*t*Math.sin(s*Math.PI)**.6,
    side:(y,sn,cs)=>[uS(12+cs*15,clamp(y-6,322,414)),y<322?0:smooth(.72,.95,Math.abs(sn))*smooth(322,345,y)*(1-smooth(408,418,y))],
    sk:(y,x)=>{const k=smooth(275,430,y)*.7,l=smooth(-26,26,x-602);return{hips:1-k,legL:k*l,legR:k*(1-l)}}});
  // sötét alsószoknya, hogy a panelek közt ne lehessen átlátni
  S.loft([{y:270,x:602,a:28,b:22,cx:640,ua:3},{y:350,x:602,a:42,b:32,cx:640,ua:3},{y:426,x:602,a:54,b:39,cx:640,ua:3}],{seg:22,col:.32,r:1,sk:(y,x)=>{const k=smooth(275,430,y)*.7,l=smooth(-26,26,x-602);return{hips:1-k,legL:k*l,legR:k*(1-l)}}});
  for(const L of[0,1]){const m=L?mir:q=>q,n=L?'L':'R',J=L?1:-1;
    // csizma
    S.grid(14,8,(s,t)=>{const y=lerp(405,462,t),th=s*TAU,a=lerp(10,8.6,t)+(t>.45&&t<.62?1.4:0),z=Math.cos(th)*a*1.12-3;S.v(X(m(577)+Math.sin(th)*a),Y(y),z*K,uS(clamp(z,-9,9)+1,clamp(y,436,462)),null,0,.8,[.55,.15,0],{['shin'+n]:1})},true);
    const foot=[[-15,464,1],[-14.5,452,6],[-12,447,9],[-3,445,10.5],[6,449,10.5],[15,455,11],[24,460,11.5],[31,463,10],[36,466,6.5],[38,469,3]];
    S.grid(16,(foot.length-1)*2,(s,t)=>{const f=Math.min(foot.length-1.001,t*(foot.length-1)),i=Math.floor(f),k=f-i,z=lerp(foot[i][0],foot[i+1][0],k),top=lerp(foot[i][1],foot[i+1][1],k),w=lerp(foot[i][2],foot[i+1][2],k),th=(s-.5)*TAU*.999,c=Math.cos(th),sn=Math.sin(th),bot=473,cy=(top+bot)/2,h=(bot-top)/2,y=clamp(cy-Math.sign(c)*Math.abs(c)**.7*h,top,bot);
      S.v(X(m(577)+Math.sign(sn)*Math.abs(sn)**.7*w+J*z*.2),Y(y),z*K,uS(clamp(z,-9,32),clamp(y+2,449,470)),null,0,y>470?.35:.62,[.5,.15,0],{['shin'+n]:1})},false);
    // kar: bő ujj, alatta mintás alkarvédő
    const a=(y,x,z,w,d,t,cx,cb,u)=>({y,x:m(x),z,a:w,b:d,t:L?-t:t,cx:L?mir(cx)-(y<228?15:8):cx,cb:m(cb),ua:u});
    S.loft([a(181,568,-1,1,1,.35,551,549,1),a(186,566,-1,13,14,.35,551,549,8),a(198,561,-1,15,15,.33,551,549,9),a(216,555,-1,15.5,14.5,.3,549,549,10),a(232,551,0,17.5,16,.2,550,549,11),a(243,549,1,17,16.5,.15,547,548,11),a(251,548,2,18,17.5,.12,545,547,11),a(256,548,2,16.5,16.5,.12,545,547,10)],{seg:16,back:true,in:.95,ymin:213,r:.85,side:(y,sn,cs)=>[uS(-1+cs*9,clamp(y,214,238)),smooth(.4,.8,sn*J)*(1-smooth(236,244,y))],
      sk:y=>{const f=smooth(228,250,y),c=(1-smooth(182,202,y))*.5;return{['fore'+n]:f,['arm'+n]:(1-f)*(1-c),chest:(1-f)*c}},bump:(q,s,t)=>Math.sin(t*15+s*4)*.8*Math.sin(s*Math.PI)});
    S.loft([a(250,547.5,2,9,9.5,.1,546,546,8),a(262,547,3,11,11.5,.08,546,545,8),a(276,546,4,10,10.5,.06,546,544,7.5),a(287,545,5,9.6,10,.05,544,542,7),a(290,545,5,7,7.5,.05,543,541,6)],{seg:14,back:true,in:.9,r:.45,m:.3,sk:()=>({['fore'+n]:1})});
    // ökölbe zárt kéz
    const hx=m(544),fl=(cx,cy,cz,r1,len,rx,py)=>S.grid(8,6,(s,t)=>{const th=s*TAU,e=Math.sin(Math.PI*clamp(t*.94+.03))**.5,l=(t-.5)*len,x=Math.cos(th)*r1*e,q=Math.sin(th)*r1*e;S.v(X(cx+x),Y(cy+l*Math.cos(rx)-q*Math.sin(rx)),(cz+l*Math.sin(rx)+q*Math.cos(rx))*K,uF(540+x*.25,296+l*.12),null,0,1.15,[.7,0,0],{['hand'+n]:1})});
    fl(hx,299,6,6.6,16,0,299);for(let i=0;i<4;i++){fl(hx-J*4,295+i*4.1,12,2.5,10,1.45,303);fl(hx+J*1.5,295+i*4.1,16,2.4,8.5,1.57,304)}fl(hx+J*3.5,294,11,2.7,11,1.2,300);
    // vállgallér: a nyaktól kifelé ívelő, aranyszegélyes lap
    for(const inn of[0,1])S.grid(24,9,(s,t)=>{const ph=lerp(-1.75,1.75,s),tip=Math.max(0,t-.55)/.45,x=lerp(14,61,t**.82)*(1-.2*tip*Math.abs(Math.sin(ph))),ry=lerp(9,25,t),rz=lerp(17,27,t**.8),z=Math.sin(ph)*rz,y=lerp(173,187,t**1.25)+(1-Math.cos(ph))*ry*.78+Math.sin(Math.abs(ph)*1.8)*2*t-tip*1.5,X0=602+J*(x-inn*1.4),top=Math.cos(ph)>.35,fx=J<0?clamp(X0,540,590):clamp(X0,626,650);
        S.v(X(X0),Y(y+inn*1.6),(z-1)*K,z>=0?uF(fx,clamp(y-1,181,203)):uB(602+J*clamp(x,24,57),clamp(y,181,214)),uS(clamp(z*.86-1,-24,20),lerp(180.5,190,t)+(1-Math.cos(ph))*11),smooth(.2,.6,Math.cos(ph)),inn?.25:.62,[.75,.08,0],{chest:.72,['arm'+n]:.28})},inn?J<0:J>0)}
  // fej őszes szakállal
  S.grid(20,18,(s,t)=>{const th=(s-.5)*TAU,el=lerp(1.5,-1.4,t),c=Math.cos(el),y=161-Math.sin(el)*18,f=Math.max(0,Math.cos(th))*c,no=Math.exp(-((th*3.6)**2))*Math.exp(-(((y-160)/4.5)**2))*3.8,br=Math.exp(-((y-153.5)**2)/6)*1.3*f,be=smooth(166,175,y)*f*3.4,jaw=y>168?1-(y-168)*.02:1;S.v(X(599+Math.sin(th)*c*11.2*jaw),Y(y),(7+Math.cos(th)*c*12.5+no+br+be)*K,uF(598+Math.sin(th)*c*9.4*(f>0?1:.9),clamp(y+.5,147,177)),null,0,f>0?1.3:.35,[.65,0,0],{head:1})});
  // csuklya
  const HD=[[130.4,.1,-2,-1.9,0],[131,2,-9,5,0],[133,8,-13,12,0],[137,13,-17,21,.4],[142,17,-19,28,2.5],[148,20,-20,30,9.5],[155,22.5,-22,27,14],[162,25.5,-24,22,18],[169,29,-26,18,20.5],[175,30,-27,18,19],[181,27,-25,20,12]];
  const hood=(t,k,sc)=>{const f=Math.min(HD.length-1.001,t*(HD.length-1)),i=Math.floor(f),u=f-i,q=HD[i].map((v,j)=>lerp(v,HD[i+1][j],u)),[y,a,zb,zf,op]=q,ph=Math.PI-Math.asin(clamp(op/Math.max(a,.1),0,.98)),g=k*ph,sn=Math.sin(g),cs=Math.cos(g),zc=(zb+zf)/2-2;return{x:Math.sign(sn)*Math.abs(sn)**.85*a*sc,y,z:cs>0?zc+(zb-zc)*Math.abs(cs)**.8*sc:zc+(zf-zc)*Math.abs(cs)**.75*(sc<1?.985:1)}};
  for(const inn of[0,1])S.grid(40,22,(s,t)=>{const k=s*2-1,h=hood(t,k,inn?.9:1),fo=inn?0:Math.sin(h.y*.5+Math.abs(k)*6)*.6+noise(k*5+3,h.y*.14)*1.4-.7,rim=inn?0:Math.max(0,Math.abs(k)-.93)*14;
      S.v(X(599.5+h.x*(1+fo*.022)),Y(h.y),(h.z+rim)*K,uS(clamp(h.z*.94,-23,26.5),clamp(h.y+2.5,141,172)),uB(601+h.x*.85,clamp(h.y,137,176)),smooth(.42,.2,Math.abs(k)),inn?.16:1.05,[.95,0,0],{head:.85,chest:.15})},!!inn);
  // nyaksál a csuklya alatt
  S.loft([{y:171,x:600,a:20,b:19,z:-3,cx:600,ua:14},{y:176,x:601,a:27,b:23,z:-3,cx:602,ua:17},{y:182,x:601,a:28,b:25,z:-2,cx:603,ua:17},{y:188,x:602,a:20,b:25,z:-1,cx:604,ua:12},{y:194,x:602,a:9,b:23,z:0,cx:605,ua:7}],{seg:24,back:true,r:.95,sk:()=>({chest:1}),bump:(q,s,t,bk)=>Math.sin(t*14+Math.sin(s*3.14)*3+bk)*1.6});
  G=S.build();return G}
function bits(Build,id){const B=new Build(),W=0x2c2130,W2=0x463349,BR=0xb07c36,GO=0xd9a552,m={m:.88,r:.34},EL=0x9fb4ff;
  if(id==='staff'){ // a kéz +z tengelye mentén
    const tw=w=>a=>{const q=a*16+w;return[Math.cos(q)*.0125,Math.sin(q)*.0125,.09+a*.8]};
    for(const w of[0,2.1,4.2])B.add(limb(tw(w),a=>.0125*(1-.25*Math.abs(a))),w?W:W2,0,0,0,0,0,0,{r:.55});
    for(const z of[-.66,-.3,.42,.72])B.tor(.026,.008,BR,0,0,z,0,0,0,{...m,seg:12});B.cone(.026,.12,BR,0,0,-.76,-1.57,0,0,m).cyl(.03,.024,.12,BR,0,0,.84,1.57,0,0,m);
    // villám alakban kétfelé hajló bronzkarok, köztük harang
    for(const s of[1,-1]){B.add(limb(a=>{const t=(a+1)/2;return[0,s*(.02+Math.sin(t*2.75)*.135+Math.sin(t*18)*.006),.86+t*.36]},a=>.0145*(1-.72*((a+1)/2)**1.4)),GO,0,0,0,0,0,0,m);B.cone(.011,.1,GO,0,s*.165,1.0,s*.35,0,0,m).cone(.009,.08,GO,0,s*.14,1.1,1.57-s*.7,0,0,m);
      B.add(limb(a=>{const t=(a+1)/2;return[s*Math.sin(t*2.6)*.075,0,.86+t*.2]},a=>.009*(1-.6*(a+1)/2)),BR,0,0,0,0,0,0,m)}
    B.lat([[0,.075],[.018,.073],[.034,.06],[.042,.03],[.05,0],[.068,-.022],[.062,-.027],[.046,-.006]],0x3f7a6c,0,0,1.1,1.57,0,0,{...m,seg:20}).tor(.05,.006,GO,0,0,1.1,0,0,0,m).cyl(.004,.004,.09,GO,0,0,1.19,1.57,0,0,m).gem(.03,EL,0,0,1.05,{e:3.4,s:[.8,.8,1.7]})}
  if(id==='gem')B.sph(.026,0xa06bff,0,0,0,{e:1.5}).tor(.036,.008,GO,0,0,-.004,0,0,0,m).gem(.013,0xe6dcff,0,0,.02,{e:2.2}).cone(.011,.05,GO,0,-.055,-.004,3.14,0,0,m);
  if(id==='flask')B.sph(.044,0x7a48e8,0,-.03,0,{e:1.1,r:.15}).cyl(.014,.018,.05,0xb9c4dd,0,.03,0,0,0,0,{r:.2,m:.2}).cyl(.015,.013,.025,0x5e3d24,0,.065,0).tor(.03,.006,GO,0,.006,0,1.57,0,0,m).box(.01,.1,.01,0x3a2415,0,.12,0);
  if(id==='book')B.box(.15,.19,.05,0x3d2130,0,0,0,0,0,0,{r:.6}).box(.138,.178,.036,0xc9b78e,.008,0,0).box(.154,.022,.056,GO,0,.075,0,0,0,0,m).box(.154,.022,.056,GO,0,-.075,0,0,0,0,m).gem(.02,EL,0,0,.03,{e:1.4,s:[1,1,.5]}).tor(.036,.005,GO,0,0,.027,0,0,0,m);
  if(id==='orb')B.sph(.03,0x9d7bff,0,0,0,{e:1.2}).tor(.055,.004,EL,0,0,0,1.2,0,0,{e:1.3}).tor(.065,.0035,EL,0,0,0,.2,.9,0,{e:1.3});
  return B}
export function makeViharszovo({Build,charMat,mesh}){
  const mat=photo(charMat,A,true,0x8f8cff,.22,1.22),cl=photo(charMat,A,true,0x8f8cff,.22,1.22),plain=charMat(0x8f8cff,.22),R=new T.Group(),b={root:R,id:'s',key:'hs2',mat,skirt:1,rk:.35};
  for(const m of[plain,cl]){const u=m.userData.u;for(const k in u)if(k!=='uRK')u[k]=mat.userData.u[k]}
  const J={hips:['',0,Y(272)],spine:['hips',0,24*K],chest:['spine',0,34*K],head:['chest',0,38*K,-1*K]};
  for(const[s,k]of[['L',1],['R',-1]]){J['arm'+s]=['chest',k*37*K,20*K,-1*K,k*.31];J['fore'+s]=['arm'+s,0,-50*K,0,k*-.25];J['hand'+s]=['fore'+s,0,-53*K,6*K];J['leg'+s]=['hips',k*17*K,-3*K,0,k*.08];J['shin'+s]=['leg'+s,0,-90*K,0,k*-.03]}
  const sk=skeleton(b,J),M=new T.SkinnedMesh(geometry(),mat);M.castShadow=M.receiveShadow=true;M.frustumCulled=false;R.add(M);M.bind(sk,new T.Matrix4());
  const put=(id,p,x,y,z,rx=0,ry=0,rz=0,s=1)=>{const o=mesh(bits(Build,id),plain);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);p.add(o);return o},cy=Y(214);
  put('gem',b.chest,X(605),Y(203)-cy,25*K,-.1);put('flask',b.hips,X(636),Y(303)-Y(272),.17,-.08);put('flask',b.hips,-.03+-.06,-.03,.135,0,0,.1,.72);put('book',b.hips,-.2,-.07,.03,.05,-1.25,.06);put('staff',b.handR,0,-.0,.03);const orb=put('orb',b.handL,0,-.02,.13);
  const cape=cloak(b,{A,mat:cl,mesh,len:1.31,wid:v=>lerp(.40,.98,v**.85),arc:1.25,stiff:.12,pin:a=>[Math.sin(a)*.205,Y(190)-cy+.03-Math.abs(a)*.02,-Math.cos(a)*.115-.045],start:[Y(188),-.17],
    rx:[[0,.3],[.2,.39],[.35,.375],[.5,.345],[.72,.3],[1,.225],[1.5,.2]],rz:[[0,.27],[.2,.31],[.35,.295],[.5,.27],[.72,.24],[1,.185],[1.2,.155],[1.5,.15]]});
  b.post=(s,dt)=>{orb.rotation.set(s.t*1.3,s.t*2.1,0);const c=s.atk&&(s.atk.k==='cast'||s.atk.k==='up')?Math.sin(clamp(s.atk.p)*Math.PI):0;orb.scale.setScalar(1+Math.sin(s.t*3)*.08+c*.7);cape(s,dt)};
  return b}
