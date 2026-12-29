// Harangvész – játéklogika
import * as T from '../vendor/three.bundle.js';
import {clamp,lerp,damp,dampAng,angDiff,hyp,rand,irand,pick,TAU,smooth} from './util.js';
import {World} from './world.js';
import {LEVELS} from './levels/index.js';
import {FX} from './fx.js';
import {texReady} from './hosmodell.js';
import {lidercLang,lidercIdo} from './liderc.js';
import {forma} from './diszlet.js';
import {QUAL,SOR,kartya,tipp,Legkor,Tukor} from './latvany.js';
import {Sound} from './audio.js';
import {makeHero,makeMob,animate,Build,charMat} from './models.js';
import * as L from './level.js';
import {DIFFS,HEROES,MOBS,AFFIX,ELITE_NAMES,RAR,SLOTS,BASES,STATS,POWERS,xpNeed} from './data.js';
import {UI} from './ui.js';
const CAM=new T.Vector3(8.5,14.4,11.2); // grafikai fokozatok: latvany.js
const GOOD=0x6dffd8,DANGER=0xff5a36;
export class Game{
  constructor(canvas){
    this.cv=canvas;this.state='load';this.t=0;this.opt={quality:'magas',auto:true,shake:1,numbers:true,name:'Microbi',vol:null};
    try{Object.assign(this.opt,JSON.parse(localStorage.getItem('harangvesz')||'{}'))}catch(e){}
    this.Q=QUAL[this.opt.quality]||QUAL.magas;this.snd=new Sound();if(this.opt.vol)Object.assign(this.snd.vol,this.opt.vol);
    this.Bd={Build,charMat};this.def=LEVELS[0];this.keys={};this.mouse={x:0,y:0,l:false,r:false};this.mobs=[];this.shots=[];this.zones=[];this.items=[];this.nums=[];this.orbs=[];this.timers=[];this.ui=new UI(this)}
  save(){this.opt.vol=this.snd.vol;try{localStorage.setItem('harangvesz',JSON.stringify(this.opt))}catch(e){}}
  async init(){
    const R=this.R=new T.WebGLRenderer({canvas:this.cv,antialias:false,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.28;
    this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(38,1,.5,220);
    await texReady('lapjaro','viharszovo','harangor','fuldoklo','nadjaro','liderc','bronzhatu','harangozo');const step=this.step=(txt,p)=>{this.ui.load(txt,p);return new Promise(r=>setTimeout(r,16))};this.W=new World(this.scene,this.Q,this.def);await this.W.build(step);
    this.fx=new FX(this.scene,this.W.time);
    const pm=new T.PMREMGenerator(R);this.scene.environment=pm.fromScene(this.W.envScene,.04).texture;this.scene.environmentIntensity=.75;
    this.grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},hurt:{value:0},dark:{value:0},ab:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t,hurt,dark,ab;void main(){vec2 d=u-.5;float r=dot(d,d);vec2 o=d*r*(.006+ab*.05);vec3 c=vec3(texture2D(tDiffuse,u+o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-o).b);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c*vec3(.93,1.02,1.05),c*vec3(1.06,1.,.93),smoothstep(.1,.7,l));c=pow(c,vec3(1.04));c*=1.-smoothstep(.18,.62,r)*.72;c=mix(c,vec3(.62,.13,.07)*(l+.12),hurt*smoothstep(.1,.5,r));c+=(fract(sin(dot(u*vec2(913.,721.)+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;gl_FragColor=vec4(c*(1.-dark),1.);}`});this.dr=1;
    this.camP=new T.Vector3(0,3,90);this.camL=new T.Vector3(0,2,70);this.shake=0;this.ray=new T.Raycaster();this.pl=new T.Plane(new T.Vector3(0,1,0),0);this.cur=new T.Vector3();
    this.menuHeroes={};['w','s','r'].forEach((id,i)=>{const m=makeHero(id);m.root.position.set([-1.6,.5,2.5][i],0,76.6);m.root.rotation.y=[.22,0,-.22][i];this.scene.add(m.root);this.menuHeroes[id]={m,t:i*2,ph:0,sel:0}});
    this.fokozat();addEventListener('resize',()=>this.resize());this.input();this.warm();if(this.opt.auto){await step('Grafika beállítása',.97);await this.merd()}await step('Kész',1);this.toMenu()}
  /** A képfeldolgozó lánc felépítése az aktuális fokozathoz */
  fokozat(){const Q=this.Q,R=this.R;this.W.fokozat(Q);this.legkor?.dispose();this.tukor?.dispose();this.legkor=this.tukor=null;this.bloom?.dispose();this.smaa?.dispose();this.comp?.dispose();
    const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:Q.aa});if(Q.ultra)rt.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);const C=this.comp=new T.EffectComposer(R,rt);C.addPass(new T.RenderPass(this.scene,this.cam));
    if(Q.ultra){C.addPass(this.legkor=new Legkor(this.cam,this.W.time));this.tukor=new Tukor()}
    this.bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.52,.55,.82);this.bloom.enabled=Q.bloom;C.addPass(this.bloom);C.addPass(new T.OutputPass());this.smaa=null;if(Q.smaa)C.addPass(this.smaa=new T.SMAAPass());C.addPass(this.grade);this.dr=1;this.resize()}
  /** Automatikus fokozat: tipp a kártya nevéből, aztán valódi képkockák mérése */
  async merd(){let i=SOR.indexOf(tipp(this.gpu=kartya(this.R)));const g=this.R.getContext(),px=new Uint8Array(4),ido=()=>{const t=performance.now();for(let k=0;k<3;k++){this.render();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)}return(performance.now()-t)/3};
    for(;;i--){if(this.opt.quality!==SOR[i]||this.Q!==QUAL[SOR[i]]){this.opt.quality=SOR[i];this.Q=QUAL[SOR[i]];this.fokozat()}if(!i)break;this.cam.position.set(4,2,88);this.cam.lookAt(-2,3,70);this.render();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);await new Promise(r=>setTimeout(r,20));const ms=ido();if(ms<(i===3?13:15))break}}
  warm(){ // árnyalók előfordítása, hogy harc közben ne akadjon
    const M=['husk','reed','wisp','brute','boss'].map(t=>{const m=makeMob(t);m.root.position.set(0,0,70);this.scene.add(m.root);return m});this.fx.slash(0,1,74,0,2,GOOD);this.fx.bolt([0,3,74],[0,0,74],GOOD);this.fx.decal(0,0,74,2,GOOD,.1);this.R.compile(this.scene,this.cam);for(const m of M)this.scene.remove(m.root);this.fx.clear()}
  resize(){const w=innerWidth,h=innerHeight,p=this.state==='play'||this.state==='pause'||this.state==='win'||this.state==='dead'?Math.min(devicePixelRatio||1,this.Q.pr)*this.dr:Math.min(devicePixelRatio||1,Math.max(1,this.Q.pr));this.R.setPixelRatio(p);this.R.setSize(w,h,false);this.comp.setPixelRatio(p);this.comp.setSize(w,h);this.tukor?.setSize(w*p,h*p);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();for(const P of this.fx.pt)P.m.uniforms.ph.value=h*p*1.45;this.ui.resize(w,h)}
  setQuality(q){if(q==='auto'){this.opt.auto=true;this.merd().then(()=>{this.resize();this.save();this.ui.settings()});return}this.opt.auto=false;this.opt.quality=q;this.Q=QUAL[q];this.fokozat();this.save()}
  input(){
    addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(['Space','Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat)return;this.keys[e.code]=true;this.ui.key(e.code)});
    addEventListener('keyup',e=>this.keys[e.code]=false);addEventListener('blur',()=>{this.keys={};this.mouse.l=this.mouse.r=false;if(this.state==='play'&&!this.noPause)this.ui.pause(true)});
    const c=this.cv;c.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('contextmenu',e=>e.preventDefault());
    addEventListener('pointermove',e=>{this.mouse.x=e.clientX;this.mouse.y=e.clientY});
    c.addEventListener('pointerdown',e=>{this.mouse.x=e.clientX;this.mouse.y=e.clientY;if(this.state!=='play')return;c.setPointerCapture?.(e.pointerId);if(e.button===0){this.mouse.l=true;this.press=true}if(e.button===2)this.mouse.r=true});
    addEventListener('pointerup',e=>{if(e.button===0){this.mouse.l=false;this.tgt=null}if(e.button===2)this.mouse.r=false})}
  async toMenu(){this.clear();if(this.def!==LEVELS[0]&&this.W.def!==LEVELS[0]){this.state='load';this.ui.loading();this.W.dispose();this.def=LEVELS[0];const t=this.W.time;this.W=new World(this.scene,this.Q,this.def);this.W.time=t;await this.W.build(this.step);this.fokozat()}this.state='menu';this.resize();this.camP.set(4.2,1.9,87.6);this.camL.set(-1.8,3.5,70);this.snd.boss=false;this.snd.tMood=0;for(const k in this.menuHeroes)this.menuHeroes[k].m.root.visible=true;this.ui.menu()}
  clear(){for(const m of this.mobs)(this.scene.remove(m.b.root),m.b.sk?.dispose());for(const s of this.shots)this.scene.remove(s.o);for(const i of this.items)if(i.o)this.scene.remove(i.o);for(const o of this.orbs)this.scene.remove(o.o);if(this.P)this.scene.remove(this.P.b.root);for(const c of this.chests||[])this.scene.remove(c.o);
    this.mobs=[];this.shots=[];this.items=[];this.orbs=[];this.zones=[];this.nums=[];this.timers=[];this.chests=[];this.P=null;this.boss=null;this.fx?.clear();this.snd.hush()}
  after(s,f){this.timers.push([s,f])}
  // ---------- új játék
  /** Pályaváltás; carry: a hős szintje és felszerelése megmarad */
  async play(hero,diff,level=LEVELS[0].id,carry){
    const d=LEVELS.find(l=>l.id===level)||LEVELS[0];const keep=carry&&this.P&&{lvl:this.P.lvl,xp:this.P.xp,pts:this.P.pts,ranks:this.P.ranks,eq:this.P.eq,bag:this.P.bag};
    if(d!==this.def){this.clear();this.state='load';this.ui.loading();this.W.dispose();this.def=d;const time=this.W.time;this.W=new World(this.scene,this.Q,d);this.W.time=time;await this.W.build(this.step);this.fokozat();this.gateOpen=false;await this.step('Kész',1)}
    this.start(hero,diff,keep)}
  next(){return LEVELS[LEVELS.indexOf(this.def)+1]}
  start(hero,diff,keep){
    this.clear();this.D=DIFFS.find(d=>d.id===diff);const H=this.H=HEROES[hero];for(const k in this.menuHeroes)this.menuHeroes[k].m.root.visible=false;
    const b=makeHero(hero);this.scene.add(b.root);
    this.P={b,x:this.def.start[0],z:this.def.start[1],dir:Math.PI,hp:1,res:30,lvl:1,xp:0,pts:0,ranks:{lmb:1,rmb:1,1:1,2:1,3:1,4:1},cds:{},pot:this.D.potions,eq:{},bag:[],ph:0,mv:0,t:0,seed:1,vx:0,vz:0,ev:2,evT:0,shield:0,buff:0,combo:0,kills:0,inv:0};
    this.P.eq.weapon=this.item('weapon',0,1);if(keep)Object.assign(this.P,keep);this.stats();this.P.hp=this.P.max;
    this.time=0;this.stage=0;this.broken=0;this.seen={};this.run={dealt:0,taken:0,deaths:0,relics:0};this.flowT=0;this.hitstop=0;this.dying=0;this.won=false;
    const W=this.W;for(const c of W.cradles){c.dead=false;c.g.visible=true;c.bell.visible=c.ch.visible=true;c.hp=c.max=340;c.waves=0;c.act=false;c.mat.userData.u.uDis.value=0;c.guards=0}for(const l of W.lamps)if(l.chain!==undefined)l.off=false;
    if(this.gateOpen)L.stamp(this.def.gate,1);if(this.sealed)L.stamp(this.def.seal,0);this.gateOpen=false;W.gate.visible=true;W.gate.position.y=-.1;this.sealed=false;
    this.populate();this.state='play';this.resize();this.camP.set(this.P.x,0,this.P.z).add(CAM);this.camL.set(this.P.x,0,this.P.z);this.ui.hud();this.ui.objective();
    this.after(.8,()=>this.snd.say(hero+'_select',{pri:2}));this.after(4.4,()=>this.snd.say(this.def.lines.intro,{pri:3,q:1}))}
  populate(){
    const C=(x,z,list,lvl)=>{for(const[t,n]of list)for(let i=0;i<Math.max(1,Math.round(n*this.D.count));i++){const a=rand(TAU),r=rand(.5,3.6),p=L.nearest(x+Math.cos(a)*r,z+Math.sin(a)*r);if(p)this.spawn(t,p[0],p[1],lvl)}};
    for(const[x,z,l,v]of this.def.camps)C(x,z,l,v);
    const af=Object.keys(AFFIX);this.def.elites.forEach(([x,z,t,l],i)=>{const p=L.nearest(x,z);const a=[...af].sort(()=>Math.random()-.5).slice(0,this.D.affix);this.spawn(t,p[0],p[1],l,{elite:ELITE_NAMES[i],aff:a});for(let k=0;k<2;k++){const q=L.nearest(x+rand(-3,3),z+rand(-3,3));this.spawn('husk',q[0],q[1],l)}});
    for(const[x,z,g]of this.def.chests)this.chest(x,z,g)}
  chest(x,z,g){const p=L.nearest(x,z);if(!p)return;const o=new T.Group();const M=[this.W.mFa,this.W.mRez],a=new T.Mesh(forma('ladaalj'),M),l=new T.Mesh(forma('ladafed'),M);a.receiveShadow=l.receiveShadow=true;l.position.set(0,.55,-.3);a.castShadow=l.castShadow=true;o.add(a,l);o.position.set(p[0],0,p[1]);o.rotation.y=rand(-.6,.6);o.scale.setScalar(g===2?1.35:1.1);this.scene.add(o);this.chests.push({o,l,x:p[0],z:p[1],g,open:0})}
  spawn(t,x,z,lvl,o={}){
    const M=MOBS[t],b=makeMob(t),e={t,M,b,x,z,hx:x,hz:z,lvl,dir:rand(TAU),ph:rand(6),t0:0,seed:rand(9),mv:0,cd:rand(.3,1),st:'idle',r:M.r,slow:0,stun:0,frost:0,kx:0,kz:0,elite:o.elite,aff:o.aff||[],act:!!o.act,sp:M.speed*rand(.9,1.1),pitch:0,o};
    const g=Math.pow(1.26,lvl-1);e.max=e.hp=M.hp*g*this.D.hp*(o.elite?4.5:1)*(t==='boss'?1/g:1);e.dmg=M.dmg*Math.pow(1.17,lvl-1)*this.D.dmg*(o.elite?1.4:1)*(t==='boss'?1/Math.pow(1.17,lvl-1):1);
    if(e.aff.includes('gyors'))e.sp*=1.45;if(o.elite){b.root.scale.multiplyScalar(1.3);e.r*=1.25;const u=b.mat.userData.u;u.uRim.value.set(AFFIX[e.aff[0]].c);u.uRK.value=1.5}
    if(t!=='boss'&&!o.elite)b.root.scale.multiplyScalar(rand(.92,1.1));b.root.position.set(x,0,z);this.scene.add(b.root);if(o.rise){e.rise=1;b.root.position.y=-2;this.fx.burst(x,.1,z,16,{c:0x33413a,smoke:1,s:.7,v:2.5,l:1,g:2,a:.8});this.fx.decal(3,x,z,1.6,GOOD,1.1)}
    this.mobs.push(e);return e}
  // ---------- értékek
  stats(){const P=this.P,H=this.H,s={dmg:0,hp:0,crit:8,aspd:0,armor:H.armor,steal:0,cdr:0,move:0},pw=new Set();let wd=0;for(const k in P.eq){const i=P.eq[k];if(!i)continue;if(k==='weapon')wd=i.base;else if(k==='armor')s.armor+=i.base;else s.hp+=i.base;for(const[a,v]of i.st)s[a]+=v;if(i.pow)pw.add(i.pow)}
    const f=P.max?P.hp/P.max:1;P.s=s;P.pw=pw;P.max=Math.round(H.hp*Math.pow(1.095,P.lvl-1)+s.hp);P.hp=Math.min(P.max,P.max*f);P.atk=(H.dmg*Math.pow(1.1,P.lvl-1)+wd)*(1+s.dmg/100);P.red=s.armor/(s.armor+55+P.lvl*9)}
  item(slot,r,lvl){const names=slot==='weapon'?BASES.weapon[this.H.id]:BASES[slot],R=RAR[r],it={id:Math.random(),slot,r,lvl,st:[]};
    it.base=Math.max(1,Math.round((slot==='weapon'?2.2+lvl*1.15:slot==='armor'?4+lvl*2.2:7+lvl*4)*R.k*rand(.88,1.14)));const ks=Object.keys(STATS).sort(()=>Math.random()-.5);for(let i=0;i<R.a;i++){const[,a,b]=STATS[ks[i]];it.st.push([ks[i],Math.round(rand(a,b)*(1+lvl*.09))])}
    it.name=pick(names);if(r===1)it.name='Lidércfényű '+it.name.toLowerCase();if(r===2)it.name=pick(['Zengő','Vízmarta','Holdezüst','Fogadalmi'])+' '+it.name.toLowerCase();
    if(r===3){const o=Object.keys(POWERS).filter(k=>POWERS[k].slot===slot&&!(k==='villam'&&this.H.id==='s'&&Math.random()<.5));it.pow=pick(o);it.name=POWERS[it.pow].name}return it}
  score(i){if(!i)return 0;let s=i.base*(i.slot==='weapon'?3.4:i.slot==='armor'?1.3:.6);for(const[k,v]of i.st)s+=v*{dmg:1.6,hp:.5,crit:1.7,aspd:1.6,armor:1,steal:1.8,cdr:1.2,move:.9}[k];return s+(i.pow?26:0)}
  drop(x,z,lvl,bonus=0,force){const roll=Math.random()*(1/(this.D.luck*(1+bonus)));const r=force??(roll<.028?3:roll<.14?2:roll<.45?1:0),slot=pick(['weapon','armor','ring','charm','weapon','armor']);this.place(this.item(slot,r,lvl),x,z)}
  place(it,x,z){const a=rand(TAU),p=L.nearest(x+Math.cos(a)*1.3,z+Math.sin(a)*1.3)||[x,z];const {Build}=this.Bd,g=this.dropGeo||(this.dropGeo={weapon:new Build().box(.09,.07,1.1,0xb9b4a4,0,.1,0,0,0,0,{m:.85,r:.35}).box(.4,.08,.1,0xd29a45,0,.1,-.25,0,0,0,{m:.85}).geo(),armor:new Build().box(.55,.18,.5,0x6a7a72,0,.12,0,0,0,0,{m:.7,r:.4}).box(.2,.2,.3,0xa9772f,0,.13,0,0,0,0,{m:.85}).geo(),ring:new Build().tor(.17,.05,0xd29a45,0,.1,0,1.4,0,0,{m:.95,r:.25}).gem(.08,0x9ff0ff,0,.14,.17,{e:1.5}).geo(),charm:new Build().tor(.2,.025,0xd29a45,0,.08,0,1.57,0,0,{m:.9}).gem(.13,0x6dffd8,0,.14,.12,{e:1.4}).geo()});
    const o=new T.Mesh(g[it.slot],this.W.mBronze);o.castShadow=true;o.rotation.y=rand(TAU);o.position.set(x,.6,z);this.scene.add(o);this.items.push({it,o,x:p[0],z:p[1],sx:x,sz:z,t:0});this.after(.45,()=>{this.snd.sfx('drop'+(it.r||''));if(it.r===3){this.fx.decal(2,p[0],p[1],3.4,RAR[3].c,.7);this.W.flash(p[0],1.5,p[1],RAR[3].c,50,.7);this.run.relics++;if(!this.seen.relic){this.seen.relic=1;this.snd.say('n_relic',{pri:1,q:1})}}})}
  pickup(i){const P=this.P;if(P.bag.length>=20){this.ui.toast('Megtelt a táskád');this.snd.sfx('no');return}this.scene.remove(i.o);this.items.splice(this.items.indexOf(i),1);const c=P.eq[i.it.slot];if(!c){P.eq[i.it.slot]=i.it;this.stats();this.ui.toast('Felvetted: '+i.it.name,RAR[i.it.r].c)}else{P.bag.push(i.it);if(this.score(i.it)>this.score(c)*1.04)this.ui.toast('Jobb felszerelés a táskádban (I)',RAR[i.it.r].c)}
    this.snd.sfx('equip');if(i.it.r>=2&&!this.seen.loot){this.seen.loot=1;this.snd.say(this.H.id+'_loot',{q:1})}this.ui.bag()}
  equip(it){const P=this.P,k=P.bag.indexOf(it);if(k<0)return;const old=P.eq[it.slot];P.eq[it.slot]=it;if(old)P.bag[k]=old;else P.bag.splice(k,1);this.stats();this.snd.sfx('equip');this.ui.bag()}
  salvage(it){const P=this.P,k=P.bag.indexOf(it);if(k<0)return;P.bag.splice(k,1);this.gainXp(Math.round((6+it.lvl*3)*(1+it.r)));this.snd.sfx('break');this.ui.bag()}
  gainXp(n){const P=this.P;P.xp+=n;while(P.xp>=xpNeed(P.lvl)&&P.lvl<15){P.xp-=xpNeed(P.lvl);P.lvl++;P.pts++;this.stats();P.hp=P.max;this.snd.sfx('level');this.fx.decal(2,P.x,P.z,5,0xffd27a,.9);this.fx.ring(P.x,P.z,1,40,{c:0xffd27a,up:5,l:1.1,s:.2,v:.6});this.W.flash(P.x,2,P.z,0xffd27a,90,.8);this.ui.banner(P.lvl+'. szint','Fejleszthetsz egy képességet');if(!this.seen.level){this.seen.level=1;this.snd.say('n_level',{q:1})}}}
  rank(k){const P=this.P;if(P.pts<1||P.ranks[k]>=5)return;P.pts--;P.ranks[k]++;this.snd.sfx('equip');this.ui.skills()}
  mul(k){return this.H.skills[k].mult*(1+(this.P.ranks[k]-1)*.22)}
  // ---------- sebzés
  hurt(e,k,o={}){ // k: támadóerő-szorzó
    if(e.dead||e.rise||e.im)return;const P=this.P;let d=P.atk*k*rand(.9,1.12);const cr=Math.random()*100<P.s.crit+(o.crit||0);if(cr)d*=1.85;if(P.buff>0)d*=1.4;if(e.aff.includes('pajzs')&&e.hp>e.max*.5)d*=.6;if(e.frost>0)d*=1.15;
    e.hp-=d;this.run.dealt+=d;e.b.mat.userData.u.uFlash.value=1;this.wake(e);if(this.opt.numbers)this.num(e.x,1.9*(e.b.root.scale.y||1),e.z,Math.round(d),cr?'#ffd45e':'#f3efe2',cr);
    const c=o.c||0xffc98a;this.fx.burst(e.x,1.1,e.z,cr?12:6,{c:[c,0xffffff],v:cr?6:4,s:.12,l:.35});if(e.t!=='wisp')this.fx.burst(e.x,1,e.z,3,{c:0x1c2b26,smoke:1,v:2.4,s:.35,l:.5,g:8,a:.8});
    if(cr){this.hitstop=Math.max(this.hitstop,.035);this.shk(.12)}this.snd.sfx(cr?'crit':e.t==='brute'||e.t==='boss'?'metal':'hit');
    if(e.t!=='boss'){const kb=(o.kb||0)/(e.t==='brute'?2.6:e.elite?1.8:1);if(kb){const a=Math.atan2(e.x-(o.x??P.x),e.z-(o.z??P.z));e.kx+=Math.sin(a)*kb;e.kz+=Math.cos(a)*kb}if((o.stag||cr)&&e.t!=='brute'&&!e.elite&&e.st==='wind'){e.st='chase';e.cd=.35;e.atk=null}
      if(o.stun)e.stun=Math.max(e.stun,o.stun*(e.elite||e.t==='brute'?.5:1));if(o.frost){e.frost=o.frost*(e.elite?.5:1);e.stun=Math.max(e.stun,e.frost)}if(o.slow)e.slow=o.slow}else if(o.slow||o.frost)e.slow=.8;
    if(P.pw.has('villam')&&!o.proc&&Math.random()<.15)this.after(.08,()=>{if(!e.dead)this.strike(e.x,e.z,.9,1.6,true)});
    if(e.hp<=0)this.die(e)}
  area(x,z,r,k,o={}){let n=0;for(const e of[...this.mobs])if(!e.dead&&hyp(e.x-x,e.z-z)<r+e.r*.6){if(o.ang!==undefined&&Math.abs(angDiff(o.dir,Math.atan2(e.x-x,e.z-z)))>o.ang&&hyp(e.x-x,e.z-z)>e.r+.4)continue;this.hurt(e,k,o);n++}
    for(const c of this.W.cradles)if(!c.dead&&hyp(c.x-x,c.z-z)<r+1.2){if(o.ang!==undefined&&Math.abs(angDiff(o.dir,Math.atan2(c.x-x,c.z-z)))>o.ang+.3)continue;this.hitChain(c,k);n++}return n}
  strike(x,z,k,r,proc){this.fx.bolt([x+rand(-2,2),13,z+rand(-2,2)],[x,0,z],0x9cc8ff,{seg:16,w:.17,l:.28,fork:3,j:.06});this.fx.decal(3,x,z,r*1.2,0x9cc8ff,.8);this.fx.decal(2,x,z,r*1.3,0xbfe0ff,.35);this.W.flash(x,2.5,z,0xaed0ff,110,.28,17);this.fx.burst(x,.3,z,14,{c:[0xbfe0ff,0xffffff],v:7,l:.4});this.snd.sfx(proc?'bolt':'thunder');this.shk(proc?.05:.16);this.area(x,z,r,k,{c:0xbfe0ff,x,z,kb:3,proc:1})}
  num(x,y,z,s,c,big){if(this.nums.length>70)this.nums.shift();this.nums.push({x:x+rand(-.35,.35),y,z,s,c,big,t:0,vx:rand(-.5,.5)})}
  shk(v){this.shake=Math.min(1.1,this.shake+v)}
  wake(e){if(e.act)return;for(const m of this.mobs)if(!m.act&&!m.dead&&hyp(m.x-e.x,m.z-e.z)<7.5){m.act=true;m.st='chase'}}
  die(e){
    if(e.dead)return;e.dead=true;e.dt=0;const P=this.P,s=e.b.root.scale.y;P.kills++;P.last=this.time;P.multi=(this.time-(P.mt||-9)<2.2?(P.multi||0):0)+1;P.mt=this.time;if(P.multi===9){this.snd.say(this.H.id+'_kill',{});}
    if(P.s.steal)P.hp=Math.min(P.max,P.hp+P.s.steal);this.fx.burst(e.x,1*s,e.z,18,{c:[0x59e0c8,0xbffff0],v:3.6,l:1,s:.17,g:-1.5});this.fx.burst(e.x,.8,e.z,8,{c:0x17231f,smoke:1,v:2.6,s:.8,l:.9,g:1,a:.75});this.snd.sfx('die');
    if(e.t==='boss')return this.bossDead(e);
    this.gainXp(Math.round(e.M.xp*Math.pow(1.13,e.lvl-1)*(e.elite?5:1)*(e.o.add?.5:1)));
    if(e.elite){this.hitstop=.09;this.shk(.4);this.fx.decal(2,e.x,e.z,6,AFFIX[e.aff[0]].c,.7);this.drop(e.x,e.z,e.lvl+1,1.2,Math.random()<.22?3:2);this.drop(e.x,e.z,e.lvl+1,1);this.orb(e.x,e.z);this.orb(e.x,e.z)}
    else{if(Math.random()<(e.t==='brute'?.55:.085)*(e.o.add?.4:1))this.drop(e.x,e.z,e.lvl);if(Math.random()<(e.t==='brute'?.6:.13))this.orb(e.x,e.z)}
    if(P.pw.has('lanc')&&Math.random()<.35)this.after(.14,()=>{this.fx.decal(2,e.x,e.z,3.4,0xffb45a,.4);this.fx.burst(e.x,.7,e.z,22,{c:[0xffb45a,0xffe2a8],v:7,l:.5});this.snd.sfx('ring');this.area(e.x,e.z,3,.9,{proc:1,x:e.x,z:e.z,kb:4})})}
  orb(x,z){const {Build}=this.Bd;const o=new T.Mesh(this.orbG||(this.orbG=new Build().sph(.17,0xff8f7d,0,0,0,{e:2.6}).geo()),this.W.mBronze);o.position.set(x,.8,z);this.scene.add(o);const a=rand(TAU);this.orbs.push({o,x,z,vx:Math.cos(a)*3,vz:Math.sin(a)*3,t:0})}
  hitP(d,e,o={}){const P=this.P;if(P.inv>0||this.dying||this.won)return false;if(P.evT>0){if(!P.dodged){P.dodged=1;this.num(P.x,2.4,P.z,'Kitérés','#a8e8dc')}return false}
    d*=1-P.red;if(P.shield>0){const a=Math.min(P.shield,d);P.shield-=a;d-=a;this.snd.sfx('metal');this.fx.burst(P.x,1.2,P.z,8,{c:0xffc060,v:5});if(e&&!e.dead)this.hurt(e,this.mul(2),{proc:1});if(P.shield<=0)this.endShield()}
    if(P.pw.has('tuske')&&e&&!e.dead)this.hurt(e,d*3/P.atk,{proc:1});if(d<.5)return true;
    P.hp-=d;this.run.taken+=d;this.hurtK=Math.min(1,(this.hurtK||0)+d/P.max*3+.18);P.b.mat.userData.u.uFlash.value=.8;this.shk(.1+d/P.max);this.snd.sfx('hurt');if(this.opt.numbers)this.num(P.x,2.3,P.z,'-'+Math.round(d),'#ff8f7d');
    if(e){if(e.aff?.includes('ver'))e.hp=Math.min(e.max,e.hp+d*2.5);if(e.aff?.includes('fagy'))P.slow=1.4}
    if(P.hp<P.max*.3&&this.time-(this.lowT||-99)>24&&P.hp>0){this.lowT=this.time;this.snd.say(Math.random()<.5?'n_low':this.H.id+'_low',{pri:1})}
    if(P.hp<=0)this.fall(e);return true}
  fall(e){const P=this.P;P.hp=0;this.dying=.01;this.run.deaths++;this.snd.sfx('death');this.shk(.6);this.hitstop=.2;this.ui.closeAll();this.after(1,()=>this.snd.say(e?.t==='boss'?'b_kill':'n_death',{pri:4}));this.after(2.6,()=>this.ui.dead(!!this.D.oneLife))}
  revive(){const P=this.P;P.hp=P.max;P.res=50;P.pot=Math.max(P.pot,3);this.dying=0;P.inv=3;P.b.mat.userData.u.uDis.value=0;const K=this.def.checkpoints,c=[...(this.sealed?K.boss:this.gateOpen?K.gate:this.broken>=1?K.mid:this.def.start)];
    if(this.sealed){this.unseal();if(this.boss){this.scene.remove(this.boss.b.root);this.mobs=this.mobs.filter(m=>m!==this.boss);this.boss=null}for(const m of[...this.mobs])if(m.o.add){(this.scene.remove(m.b.root),m.b.sk?.dispose());this.mobs.splice(this.mobs.indexOf(m),1)}this.snd.boss=false}
    [P.x,P.z]=L.nearest(...c);this.zones=[];this.shots.forEach(s=>this.scene.remove(s.o));this.shots=[];this.fx.clear();this.path=null;for(const m of this.mobs){m.act=false;m.st='idle';m.x=m.hx;m.z=m.hz;m.atk=null}this.fx.ring(P.x,P.z,1.4,40,{c:GOOD,up:4,l:1.2});this.state='play';this.ui.objective()}
  // ---------- láncok, kapu, főellenség
  hitChain(c,k){const P=this.P;if(c.guards>0){c.hit=.3;this.num(c.x,3,c.z,'Védik',"#6dffd8");this.snd.sfx('metal');return}
    c.hp-=P.atk*k*rand(.9,1.1);c.hit=1;c.mat.userData.u.uFlash.value=1;this.snd.sfx('ring');this.fx.burst(c.x,1.7,c.z,8,{c:[GOOD,0xffd08a],v:5});
    const w=Math.floor((1-Math.max(0,c.hp)/c.max)*2.99);if(c.hp>0&&w>=c.waves&&c.waves<2){c.waves++;c.act=true;c.hp=c.max*(1-c.waves/3)-1;this.wave(c)}
    if(c.hp<=0)this.breakChain(c)}
  wave(c){const n=Math.round((5+this.broken*1.6+c.waves*1.5)*this.D.count),lv=2+this.broken*1.5+c.waves*.5;this.snd.sfx('toll');this.shk(.4);this.fx.decal(2,c.x,c.z,12,GOOD,1);this.ui.toast('A lánc hívására halottak kelnek fel','#6dffd8');
    for(let i=0;i<n;i++){const a=i/n*TAU+rand(.4),p=L.nearest(c.x+Math.cos(a)*rand(4.5,7.5),c.z+Math.sin(a)*rand(4.5,7.5));if(!p)continue;const t=i===0&&this.broken+c.waves>1?'brute':pick(['husk','husk','reed','wisp','reed']);c.guards++;this.after(.25+i*.09,()=>{const e=this.spawn(t,p[0],p[1],lv,{act:1,rise:1,add:1});e.guard=c})}}
  breakChain(c){c.dead=true;this.broken++;for(const o of this.W.cradles)if(!o.dead&&!o.waves)o.hp=o.max=340+this.broken*420;c.bell.visible=c.ch.visible=false;const l=this.W.lamps.find(l=>l.chain===this.W.cradles.indexOf(c));l.off=true;this.snd.sfx('chainbreak');this.shk(.9);this.hitstop=.12;this.W.flash(c.x,2.5,c.z,GOOD,180,1,22);this.fx.burst(c.x,1.8,c.z,90,{c:[GOOD,0xffd08a,0xffffff],v:11,l:1.2,s:.2});for(let i=0;i<3;i++)this.after(i*.14,()=>this.fx.decal(2,c.x,c.z,7+i*3,GOOD,.8));
    this.drop(c.x,c.z,3+this.broken,2,this.broken===3?3:2);this.drop(c.x,c.z,3+this.broken,1);this.orb(c.x,c.z);this.orb(c.x,c.z);this.P.pot=Math.max(this.P.pot,Math.min(this.D.potions,this.P.pot+2));this.gainXp(60+this.broken*45);this.ui.banner(this.broken+'. lánc széttörve',this.broken<3?'Hátravan még '+(3-this.broken):'Nyílik a harangtorony');this.snd.say(this.def.lines.chain+this.broken,{pri:3,q:1});if(this.broken===3)this.after(3,()=>this.openGate());this.ui.objective()}
  openGate(){this.gateOpen=true;L.stamp(this.def.gate,0);this.snd.sfx('gate');this.gateT=0;this.flowT=0}
  seal(){this.sealed=true;L.stamp(this.def.seal,1);this.zones.push({k:'wall',l:1e9,t:0,tick:0});const P=this.P;this.bossCine=0;this.snd.boss=true;this.boss=this.spawn(this.def.boss.type,this.def.boss.x,this.def.boss.z,this.def.boss.lvl,{act:1,rise:1});this.boss.im=true;this.boss.ph2=1;this.snd.sfx('toll');this.shk(.8);this.after(.9,()=>this.snd.say(this.def.lines.boss,{pri:5}));this.after(9.3,()=>this.snd.say(this.H.id+'_boss',{pri:4,q:1}));this.after(3.2,()=>{if(this.boss){this.boss.im=false;this.boss.cd=1.2}});this.ui.banner(...this.def.boss.title,4);this.ui.objective()}
  unseal(){this.sealed=false;L.stamp(this.def.seal,0);this.zones=this.zones.filter(z=>z.k!=='wall')}
  bossDead(e){this.won=true;this.snd.boss=false;this.snd.tMood=0;this.snd.hush();this.snd.say('b_death',{pri:9});this.hitstop=.35;this.slowmo=2.6;this.shk(1);this.snd.sfx('toll');for(let i=0;i<9;i++)this.after(.25+i*.28,()=>{this.fx.burst(e.x+rand(-1.5,1.5),rand(1,4.5),e.z+rand(-1.5,1.5),34,{c:[0xffa04a,0xffe0a0,0xffffff],v:9,l:1,s:.22});this.W.flash(e.x,3,e.z,0xffa04a,130,.4,24);this.fx.decal(2,e.x,e.z,5+i*1.6,0xffa04a,.8);this.snd.sfx('boom');this.shk(.3)});
    for(const m of this.mobs)if(m!==e&&!m.dead&&this.def.inArena(m.x,m.z))this.after(rand(.3,1.4),()=>{m.o.add=1;this.die(m)});this.unseal();for(let i=0;i<4;i++)this.after(2.8+i*.3,()=>this.drop(e.x,e.z,9,2,i<2?3:2));this.after(4.2,()=>{this.snd.sfx('win');this.snd.say(this.def.lines.win,{pri:8,q:1});this.ui.objective()});this.after(13.5,()=>{this.state='win';this.ui.win();this.snd.say('n_gift',{pri:9,q:1})})}
  // ---------- képességek
  cast(k){
    const P=this.P,s=this.H.skills[k];if(!P||this.dying||this.won&&k!=='lmb'||P.act||P.stun>0)return false;if((P.cds[k]||0)>0)return false;
    if(s.cost&&P.res<s.cost){if(this.time-(this.manaT||-9)>7){this.manaT=this.time;this.snd.say(this.H.id+'_mana',{});this.snd.sfx('no');this.ui.flashRes()}return false}
    if(s.cost)P.res-=s.cost;const cx=this.cur.x,cz=this.cur.z;P.dir=Math.atan2(cx-P.x,cz-P.z);const sp=1+P.s.aspd/100;let cd=(s.cd||0)*(1-Math.min(.4,P.s.cdr/100));if(k==4&&P.pw.has('vegzet'))cd*=.6;if(k==='rmb')cd=0;if(cd)P.cds[k]=P['cd'+k]=cd;
    const A=(kind,len,hits)=>{P.act={k:kind,t:0,l:len/sp,hits:hits.map(h=>[...h]),dir:P.dir,cx,cz}};this.path=null;
    ({w:this.castW,s:this.castS,r:this.castR})[this.H.id].call(this,k,A,cx,cz);if(k==4){this.snd.say(this.H.id+'_ult',{pri:3});}return true}
  fwd(d,a=this.P.dir){return[this.P.x+Math.sin(a)*d,this.P.z+Math.cos(a)*d]}
  lunge(d){const P=this.P;P.ld=d;P.la=P.dir}
  castW(k,A,cx,cz){const P=this.P,F=this.fx,S=this.snd;
    if(k==='lmb'){const c=P.combo=(P.combo+1)%3;this.snd.sfx('heavy');A(c===2?'over':c?'swing2':'swing',c===2?.62:.5,[[c===2?.5:.44,()=>{this.lunge(.5);if(c===2){const[x,z]=this.fwd(1.7);F.decal(3,x,z,2.3,0xffb45a,.9);F.decal(2,x,z,2.6,0xffb45a,.35);F.burst(x,.2,z,14,{c:0x5a5a50,smoke:1,s:.5,v:4,l:.6});this.shk(.18);S.sfx('hit');if(this.area(x,z,2.4,this.mul('lmb')*1.55,{kb:5,stag:1}))P.res=Math.min(100,P.res+12)}
      else{F.slash(P.x,1.15,P.z,P.dir,3.1,0xffb04a,{rev:c===1,tilt:c?-.12:.12});if(this.area(P.x,P.z,3,this.mul('lmb'),{dir:P.dir,ang:1.35,kb:3,stag:1}))P.res=Math.min(100,P.res+8)}}]])}
    if(k==='rmb')A('spin',.5,[[.35,()=>{F.slash(P.x,1,P.z,P.dir,3.9,0xffb04a,{arc:6.2,l:.4});F.decal(2,P.x,P.z,5.2,0xffc46a,.5);F.decal(7,P.x,P.z,4.6,0x6dffd8,.4,{fade:1});F.ring(P.x,P.z,2.4,30,{c:0xffc46a,v:5,up:2,l:.45});this.W.flash(P.x,1.6,P.z,0xffb04a,70);S.sfx('ring');this.shk(.22);this.area(P.x,P.z,4.2,this.mul('rmb'),{kb:7,stag:1})}]]);
    if(k==1){const d=Math.min(9,Math.max(3,hyp(cx-P.x,cz-P.z)));S.sfx('dash');P.act={k:'dash',t:0,l:.34,hits:[[.98,()=>{F.decal(3,P.x,P.z,2.6,0xffb45a,.8);F.decal(2,P.x,P.z,3.4,0xffb45a,.35);this.shk(.3);S.sfx('boom');this.area(P.x,P.z,3,this.mul(1),{kb:8,stun:1})}]],dash:d/.34,dir:P.dir,plow:new Set()};P.inv=.36}
    if(k==2){A('up',.45,[[.4,()=>{P.shield=P.max*.45*(1+(P.ranks[2]-1)*.15);P.shT=6;S.sfx('shield');F.decal(2,P.x,P.z,3,0xffc46a,.5);F.ring(P.x,P.z,1,30,{c:0xffc46a,up:4,l:.8});const u=P.b.mat.userData.u;u.uRim.value.set(0xffb040);u.uRK.value=2.6}]])}
    if(k==3){const[tx,tz]=this.reach(cx,cz,12);A('cast',.55,[[.42,()=>{S.sfx('chain');let n=0;for(const e of this.mobs)if(!e.dead&&!e.rise&&e.t!=='boss'&&hyp(e.x-tx,e.z-tz)<5&&n++<10){F.bolt([P.x,1.3,P.z],[e.x,1.2,e.z],0xd29a45,{j:.02,seg:8,w:.07,l:.35});const a=Math.atan2(P.x-e.x,P.z-e.z),d=Math.max(0,hyp(P.x-e.x,P.z-e.z)-1.8);e.pull={t:.28,vx:Math.sin(a)*d/.28,vz:Math.cos(a)*d/.28};this.hurt(e,this.mul(3),{stun:1.2})}F.decal(2,tx,tz,5,0xd29a45,.4)}]])}
    if(k==4)A('over',.95,[[.5,()=>{P.inv=.8;for(let i=0;i<4;i++)this.after(i*.33,()=>{const r=4+i*2.2;S.sfx('quake');this.shk(.55);F.decal(3,P.x,P.z,r*1.05,0xff9a4a,1.3);F.decal(2,P.x,P.z,r*1.15,0xffc46a,.6);F.ring(P.x,P.z,r*.6,60,{c:0xffa04a,up:7,v:3,l:.8,s:.22,g:9});F.ring(P.x,P.z,r*.5,20,{c:0x4a4a42,smoke:1,up:3,v:4,l:1,s:1,a:.7});this.W.flash(P.x,2,P.z,0xff9a4a,150,.4,20);this.area(P.x,P.z,r,this.mul(4)*.55,{kb:4,stun:.9})})}]])}
  reach(cx,cz,m){const P=this.P,d=hyp(cx-P.x,cz-P.z);return d<=m?[cx,cz]:[P.x+(cx-P.x)/d*m,P.z+(cz-P.z)/d*m]}
  aim(r=2.2){let b=null,bd=r;for(const e of this.mobs)if(!e.dead&&!e.rise){const d=hyp(e.x-this.cur.x,e.z-this.cur.z)-e.r;if(d<bd){bd=d;b=e}}return b}
  near(x,z,r,not){let b=null,bd=r;for(const e of this.mobs)if(!e.dead&&!e.rise&&!(not&&not.has(e))){const d=hyp(e.x-x,e.z-z);if(d<bd){bd=d;b=e}}return b}
  hand(){const o=this.P.b.handR,v=new T.Vector3(0,0,this.H.id==='s'?1.06:.1);return o.localToWorld(v)}
  castS(k,A,cx,cz){const P=this.P,F=this.fx,S=this.snd;
    if(k==='lmb')A('cast',.42,[[.4,()=>{const h=this.hand();this.shoot({x:P.x+Math.sin(P.dir)*.8,y:1.5,z:P.z+Math.cos(P.dir)*.8,a:P.dir,v:19,l:.9,k:this.mul('lmb'),c:0x8cc0ff,home:this.aim(4)||null,res:6,kind:'spark'});S.sfx('zap');this.W.flash(h.x,h.y,h.z,0x8cc0ff,24,.14,7)}]]);
    if(k==='rmb')A('cast',.42,[[.42,()=>{const h=this.hand();let e=this.aim(5)||this.near(P.x,P.z,12),px=h.x,py=h.y,pz=h.z;const c=this.W.cradles.find(c=>!c.dead&&hyp(c.x-cx,c.z-cz)<2.5);S.sfx('bolt');if(!e||c&&hyp(c.x-P.x,c.z-P.z)<14){const q=c?[c.x,c.z]:this.reach(cx,cz,10);F.bolt([px,py,pz],[q[0],1.4,q[1]],0x8cc0ff,{fork:2,w:.13});if(c)this.hitChain(c,this.mul('rmb'));if(!e)return}
      const hit=new Set();let K=this.mul('rmb');for(let i=0;i<5+(P.ranks.rmb>2?1:0)&&e;i++){hit.add(e);const q=e,a=[px,py,pz],kk=K;this.after(i*.05,()=>{F.bolt(a,[q.x,1.2,q.z],0x8cc0ff,{fork:1,w:.12,l:.24});this.W.flash(q.x,1.5,q.z,0x9cc8ff,45,.2,9);S.sfx('bolt');this.hurt(q,kk,{c:0xbfe0ff,stag:1,kb:1.5})});px=e.x;py=1.2;pz=e.z;K*=.88;e=this.near(px,pz,6.5,hit)}}]]);
    if(k==1){const[tx,tz]=this.reach(cx,cz,10),p=L.nearest(tx,tz,4);S.sfx('blink');F.burst(P.x,1,P.z,34,{c:[0x8cc0ff,0xffffff],v:5,l:.5});if(p){F.bolt([P.x,1.2,P.z],[p[0],1.2,p[1]],0x8cc0ff,{w:.16,l:.3,fork:2});P.x=p[0];P.z=p[1]}P.inv=.35;this.strike(P.x,P.z,this.mul(1),2.8)}
    if(k==2)A('up',.45,[[.4,()=>{S.sfx('frost');F.decal(4,P.x,P.z,6.6,0x9fe6ff,1.8);F.decal(2,P.x,P.z,6.8,0xc8f4ff,.45);F.ring(P.x,P.z,1.5,70,{c:0xbfeeff,v:9,up:2.5,l:.7,s:.17});F.ring(P.x,P.z,3,24,{c:0x9fd6e8,smoke:1,v:4,up:1,l:1.2,s:1.2,a:.35});this.W.flash(P.x,2,P.z,0x9fe6ff,120,.5,16);this.shk(.2);this.area(P.x,P.z,6,this.mul(2),{frost:2.5,c:0xbfeeff})}]]);
    if(k==3)A('cast',.45,[[.42,()=>{S.sfx('orb');const o=this.ball(.42,0x8cc0ff);this.scene.add(o);const[x,z]=this.fwd(1.2);this.zones.push({k:'orb',o,x,z,a:P.dir,l:5.5,t:0,tick:0,m:this.mul(3)})}]]);
    if(k==4)A('up',.8,[[.4,()=>{P.inv=.6;this.zones.push({k:'storm',l:5,t:0,tick:0,m:this.mul(4)});this.snd.sfx('thunder')}]])}
  castR(k,A,cx,cz){const P=this.P,F=this.fx,S=this.snd,ar=(a,m,o={})=>this.shoot({x:P.x+Math.sin(a)*.7,y:1.35,z:P.z+Math.cos(a)*.7,a,v:30,l:.62,k:m,c:0xb8f090,kind:'arrow',...o});
    if(k==='lmb')A('shoot',.38,[[.45,()=>{const e=this.aim(1.6);if(e)P.dir=Math.atan2(e.x-P.x,e.z-P.z);ar(P.dir,this.mul('lmb'),{res:7});S.sfx('shoot')}]]);
    if(k==='rmb')A('shoot',.42,[[.42,()=>{for(let i=-2;i<=2;i++)ar(P.dir+i*.15,this.mul('rmb'),{pierce:9,c:0xffd27a});S.sfx('shoot');S.sfx('swing');this.W.flash(P.x,1.6,P.z,0xb8f090,34,.15,8)}]]);
    if(k==1){const a=P.dir+Math.PI,x=P.x,z=P.z;S.sfx('dash');F.burst(x,.6,z,22,{c:[0x8fd08a,0xe0ffc0],v:4,l:.5});P.act={k:'dash',t:0,l:.32,hits:[],dash:-7.5/.32,dir:P.dir};P.inv=.34;F.decal(7,x,z,3,0xb8f090,.45,{fade:1});this.after(.45,()=>{S.sfx('boom');F.decal(2,x,z,4,0xb8f090,.45);F.decal(3,x,z,3.2,0xb8f090,.8);F.burst(x,.5,z,44,{c:[0xb8f090,0xffd27a],v:9,l:.6});this.W.flash(x,1.5,z,0xb8f090,90,.3);this.shk(.25);this.area(x,z,3.4,this.mul(1),{x,z,kb:7})})}
    if(k==2){const[x,z]=this.reach(cx,cz,11);A('cast',.36,[[.4,()=>{S.sfx('trap');const d=F.decal(5,x,z,3.2,0x9ddc70,6,{fade:1});this.zones.push({k:'trap',x,z,l:6,t:0,tick:0,m:this.mul(2),d})}]])}
    if(k==3)A('up',.4,[[.4,()=>{S.sfx('wisp');const o=this.ball(.2,0xb8f090);this.scene.add(o);this.zones.push({k:'pet',o,x:P.x,z:P.z,l:9,t:0,tick:0,m:this.mul(3)})}]]);
    if(k==4){const[x,z]=this.reach(cx,cz,13);A('shoot',.7,[[.45,()=>{F.decal(5,x,z,5,0xffd27a,4.2,{fade:1});this.zones.push({k:'rain',x,z,l:4,t:0,tick:0,m:this.mul(4)});S.sfx('shoot');for(let i=0;i<10;i++)F.p({x:P.x,y:1.6,z:P.z,vx:rand(-1,1),vy:rand(14,20),vz:rand(-1,1),c:0xffd27a,l:.6,s:.2})}]])}}
  ball(r,c){const {Build,charMat}=this.Bd;const g=new T.Mesh(new Build().sph(r,c,0,0,0,{e:3.4}).tor(r*1.6,r*.09,c,0,0,0,1.2,0,0,{e:2}).tor(r*1.9,r*.07,c,0,0,0,.3,.8,0,{e:2}).geo(),this.W.mBronze);return g}
  shoot(o){const {Build}=this.Bd,G=this.shG||(this.shG={spark:new Build().gem(.15,0x9cc8ff,0,0,0,{e:4,s:[1,1,2.4]}).geo(),arrow:new Build().cyl(.02,.02,.95,0x7a5a3a,0,0,0,1.57).cone(.05,.2,0xe8f8c0,0,0,.52,1.57,0,0,{e:2}).box(.14,.01,.2,0xc85c3c,0,0,-.42).geo(),fire:new Build().sph(.06,0xbdf8ff,0,0,0,{e:3}).sph(.055,0x2fb4c8,0,0,-.2,{e:1.3,s:[.8,.8,5]}).geo(),ember:new Build().sph(.24,0xff8c3a,0,0,0,{e:4}).tor(.33,.04,0xffc070,0,0,0,0,0,0,{e:3}).geo()});
    o.o=new T.Mesh(G[o.kind],this.W.mBronze);o.o.position.set(o.x,o.y,o.z);o.o.rotation.y=o.a;if(o.kind==='fire')o.o.add(lidercLang(1.25));this.scene.add(o.o);o.t=0;o.hit=new Set();o.pierce=o.pierce||0;this.shots.push(o);return o}
  dodge(){const P=this.P;if(!P||this.dying||P.ev<1||P.stun>0||P.evT>0)return;P.ev--;P.act=null;let a=P.dir;const mx=this.cur.x-P.x,mz=this.cur.z-P.z;if(hyp(mx,mz)>.4)a=Math.atan2(mx,mz);P.dir=a;P.evT=.36;P.evA=a;P.dodged=0;this.path=null;this.snd.sfx('dash');if(P.pw.has('futo'))P.buff=3;this.fx.burst(P.x,.3,P.z,12,{c:0x44564e,smoke:1,s:.6,v:2.5,l:.6,a:.6})}
  potion(){const P=this.P;if(!P||this.dying||P.potT>0)return;if(P.pot<1){this.snd.sfx('no');this.ui.toast('Elfogyott a gyógyitalod');return}if(P.hp>=P.max)return;P.pot--;P.potT=1.2;P.heal={t:.8,v:P.max*.5/.8};this.snd.sfx('drink');this.fx.ring(P.x,P.z,.6,26,{c:0xff9a86,up:3.5,l:.9});if(P.pw.has('ital')){this.snd.sfx('frost');this.fx.decal(4,P.x,P.z,5,0x9fe6ff,1.4);this.area(P.x,P.z,4.6,1.2,{frost:1.8,c:0xbfeeff})}}
  endShield(){const P=this.P,u=P.b.mat.userData.u;P.shield=0;u.uRim.value.set(0xe0a860);u.uRK.value=.6}
  // ---------- hős
  player(dt){
    const P=this.P,k=this.keys;P.t+=dt;for(const c in P.cds)P.cds[c]=Math.max(0,P.cds[c]-dt);P.res=clamp(P.res+dt*(this.H.id==='s'?7:3.5),0,100);P.inv=Math.max(0,P.inv-dt);P.buff=Math.max(0,P.buff-dt);P.potT=Math.max(0,(P.potT||0)-dt);P.slow=Math.max(0,(P.slow||0)-dt);P.stun=Math.max(0,(P.stun||0)-dt);
    if(P.ev<2){P.evC=(P.evC||0)+dt;if(P.evC>3){P.evC=0;P.ev++}}if(P.shield>0&&(P.shT-=dt)<=0)this.endShield();if(P.heal){P.hp=Math.min(P.max,P.hp+P.heal.v*dt);if((P.heal.t-=dt)<=0)P.heal=null}
    if(this.dying){this.dying+=dt;P.b.hips.rotation.x=damp(P.b.hips.rotation.x,-1.45,5,dt);P.b.hips.position.y=damp(P.b.hips.position.y,.3,5,dt);P.b.mat.userData.u.uDis.value=smooth(1.2,3,this.dying);return}
    P.b.hips.rotation.x=damp(P.b.hips.rotation.x,0,12,dt);let mv=0;const m=this.mouse,over=this.ui.over;
    if(P.evT>0){P.evT-=dt;const s=17*smooth(-.1,.2,P.evT);L.slide(P,Math.sin(P.evA)*s*dt,Math.cos(P.evA)*s*dt);P.b.root.rotation.z=0;P.roll=Math.sin(clamp(1-P.evT/.36)*Math.PI);mv=1;if(Math.random()<.7)this.fx.p({x:P.x,y:rand(.4,1.6),z:P.z,c:this.H.col,l:.35,s:.22,a:.5})}else P.roll=0;
    if(P.act){const a=P.act;a.t+=dt;const p=a.t/a.l;for(const h of a.hits)if(!h[2]&&p>=h[0]){h[2]=1;h[1]()}if(a.dash){L.slide(P,Math.sin(a.dir)*a.dash*dt,Math.cos(a.dir)*a.dash*dt);this.fx.p({x:P.x,y:rand(.3,1.5),z:P.z,c:this.H.col,l:.4,s:.3,a:.6});if(a.plow)for(const e of this.mobs)if(!e.dead&&!a.plow.has(e)&&hyp(e.x-P.x,e.z-P.z)<1.7+e.r){a.plow.add(e);this.hurt(e,this.mul(1)*.6,{kb:9})}}P.dir=dampAng(P.dir,a.dir,30,dt);if(p>=1)P.act=null}
    if(P.ld){L.slide(P,Math.sin(P.la)*P.ld*dt*9,Math.cos(P.la)*P.ld*dt*9);P.ld=Math.max(0,P.ld-dt*5)}
    if(!P.act&&P.evT<=0&&!this.ui.block){
      for(const n of['1','2','3','4'])if(k['Digit'+n])this.cast(n);
      if(m.r&&!P.act)this.cast('rmb');
      const sp=this.H.speed*(1+P.s.move/100)*(P.slow>0?.6:1);let dx=0,dz=0,tx=null;
      if(m.l&&!P.act){const stand=k.ShiftLeft||k.ShiftRight;
        if(this.press){this.press=false;this.tgt=stand?null:this.hover;this.itT=this.tgt?null:this.hItem;if(!this.tgt&&!this.itT&&!stand)this.fx.decal(7,this.cur.x,this.cur.z,.6,0xd9c48a,.35,{fade:1})}
        if(this.tgt&&(this.tgt.dead||this.tgt.e?.dead))this.tgt=this.hover&&!this.hover.chest?this.hover:null;
        if(stand)this.cast('lmb');else if(this.tgt)tx=this.tgt;else if(!this.itT){this.path=null;const d=hyp(this.cur.x-P.x,this.cur.z-P.z);if(d>.35){if(L.clear(P.x,P.z,this.cur.x,this.cur.z)||d<2){dx=(this.cur.x-P.x)/d;dz=(this.cur.z-P.z)/d}else this.go(this.cur.x,this.cur.z)}}}
      const T0=tx||(this.act2&&!m.l?this.act2:null);
      if(m.l&&this.tgt)this.act2=this.tgt.chest?this.tgt:null;
      if(this.itT){const i=this.itT;if(!this.items.includes(i))this.itT=null;else if(hyp(i.x-P.x,i.z-P.z)<1.5){this.pickup(i);this.itT=null;this.path=null;m.l=false}else this.go(i.x,i.z)}
      else if(T0){const d=hyp(T0.x-P.x,T0.z-P.z);if(T0.chest){if(d<2.1){this.openChest(T0);this.act2=this.tgt=null;m.l=false;this.path=null}else this.go(T0.x,T0.z)}else{const R=this.H.range+(T0.r||1);if(d<R&&(this.H.id==='w'||L.clear(P.x,P.z,T0.x,T0.z)||!this.wallBetween(P,T0))){this.path=null;this.cur.x=T0.x;this.cur.z=T0.z;this.cast('lmb')}else this.go(T0.x,T0.z)}}
      if(!dx&&!dz&&this.path&&!P.act){const n=this.path[0];if(!n)this.path=null;else{const d=hyp(n[0]-P.x,n[1]-P.z);if(d<.3){this.path.shift()}else{dx=(n[0]-P.x)/d;dz=(n[1]-P.z)/d}}}
      if((dx||dz)&&!P.act){const ox=P.x,oz=P.z;L.slide(P,dx*sp*dt,dz*sp*dt);const g=hyp(P.x-ox,P.z-oz);if(g<sp*dt*.15){if((P.stuck=(P.stuck||0)+dt)>.5){this.path=null;P.stuck=0}}else P.stuck=0;P.dir=dampAng(P.dir,Math.atan2(dx,dz),16,dt);mv=g>sp*dt*.15?1:0;const op=P.ph;P.ph+=dt*sp*1.75;if(Math.floor(op/Math.PI)!==Math.floor(P.ph/Math.PI))this.snd.sfx('step')}}
    P.mv=damp(P.mv,mv,12,dt);const u=P.b.mat.userData.u;u.uFrost.value=damp(u.uFrost.value,P.slow>0?.5:0,8,dt);
    animate(P.b,{t:P.t,ph:P.ph,mv:P.evT>0?.3:P.mv,atk:P.act?{k:P.act.k,p:P.act.t/P.act.l}:P.evT>0?{k:'dash',p:.5}:null,roll:P.roll,seed:1},dt);P.b.root.position.set(P.x,0,P.z);P.b.root.rotation.y=dampAng(P.b.root.rotation.y,P.dir,24,dt);
    if(P.shield>0&&Math.random()<.4)this.fx.p({x:P.x+rand(-.6,.6),y:rand(.2,2),z:P.z+rand(-.6,.6),vy:1,c:0xffc060,l:.5,s:.12});
    if(this.H.id==='s'&&Math.random()<.25){const h=this.hand();this.fx.p({x:h.x,y:h.y,z:h.z,vx:rand(-.5,.5),vy:rand(.2,.8),vz:rand(-.5,.5),c:0x8cc0ff,l:.5,s:.1})}
    for(const i of this.items)if(i.t>.8&&i.it.r===0&&0)this.pickup(i)}
  wallBetween(a,b){const d=hyp(b.x-a.x,b.z-a.z),n=Math.ceil(d/.4);for(let i=1;i<n;i++)if(L.tall(lerp(a.x,b.x,i/n),lerp(a.z,b.z,i/n)))return true;return false}
  go(x,z){if(this.path&&this.pg&&hyp(this.pg[0]-x,this.pg[1]-z)<.7&&this.time-this.pt<.5)return;if(this.pt!==undefined&&this.time-this.pt<.12&&this.path)return;const p=L.nearest(x,z,7);this.pg=[x,z];this.pt=this.time;this.path=p?L.path(...(L.nearest(this.P.x,this.P.z)||[0,0]),p[0],p[1]):null}
  openChest(c){if(c.c.open)return;c=c.c;c.open=.01;this.snd.sfx('break');this.snd.sfx('drop2');this.fx.burst(c.x,.8,c.z,40,{c:[0xffd27a,0xfff0c0],v:5,l:.9,s:.15,g:5});this.W.flash(c.x,1.4,c.z,0xffd27a,70,.6);const lv=Math.max(1,this.P.lvl);this.drop(c.x,c.z,lv,1,c.g===2?3:undefined);if(c.g)this.drop(c.x,c.z,lv,1);this.orb(c.x,c.z);if(this.P.pot<this.D.potions&&Math.random()<.8){this.P.pot++;this.ui.toast('Találtál egy gyógyitalt','#ff9a86')}}
  // ---------- ellenfelek
  ai(e,dt){
    const P=this.P,B=e.b,u=B.mat.userData.u;e.t0+=dt;
    if(e.dead){e.dt+=dt;const slow=e.t==='boss'?.28:1,p=e.dt*slow;u.uFlash.value=Math.max(0,u.uFlash.value-dt*7);if(B.hips){B.hips.rotation.x=damp(B.hips.rotation.x,-1.4,6*slow,dt);B.hips.position.y=damp(B.hips.position.y,.25,6*slow,dt)}else B.halal(p,dt);B.halott?.(dt);e.x+=e.kx*dt;e.z+=e.kz*dt;e.kx*=.9;e.kz*=.9;B.root.position.set(e.x,0,e.z);u.uDis.value=smooth(.35,1.5,p);if(p>1.55){this.scene.remove(B.root);B.mat.dispose();B.sk?.dispose();e.gone=true}return}
    if(e.rise){e.rise-=dt*1.5;B.root.position.y=-2.4*Math.max(0,e.rise)*(e.t==='boss'?2.2:1);if(e.rise<=0){e.rise=0;B.root.position.y=0}animate(B,{t:e.t0,ph:0,mv:0,atk:{k:'up',p:.5},seed:e.seed},dt);return}
    const d=hyp(P.x-e.x,P.z-e.z);if(!e.act){B.root.visible=d<34;if(d<9.5&&!this.dying&&!this.wallBetween(e,P)){this.wake(e);e.act=true;e.st='chase';if(e.elite&&!this.seen.elite){this.seen.elite=1;this.snd.say('n_elite',{pri:2,q:1})}this.snd.sfx(e.t==='brute'?'brute':'husk')}else if(d<30)animate(B,{t:e.t0,ph:0,mv:0,seed:e.seed},dt);return}
    B.root.visible=true;e.slow=Math.max(0,e.slow-dt);e.stun=Math.max(0,e.stun-dt);e.frost=Math.max(0,e.frost-dt);e.cd-=dt*(e.slow?.6:1);u.uFrost.value=damp(u.uFrost.value,e.frost>0?1:0,12,dt);u.uHov.value=damp(u.uHov.value,this.hover===e?1:0,16,dt);
    if(e.pull){L.slide(e,e.pull.vx*dt,e.pull.vz*dt);if((e.pull.t-=dt)<=0)e.pull=null}if(Math.abs(e.kx)+Math.abs(e.kz)>.05){L.slide(e,e.kx*dt,e.kz*dt);const f=Math.exp(-7*dt);e.kx*=f;e.kz*=f}
    if(e.t==='boss'){this.bossAI(e,d,dt);return}
    if(!e.M.ranged&&e.t!=='brute'&&d<e.r+.65&&d>.01&&!this.dying){const k=3.2*dt/d;L.slide(e,(e.x-P.x)*k,(e.z-P.z)*k)} // ne lógjon bele a hősbe
    let mv=0;if(e.stun<=0&&!this.dying){
      if(e.st==='wind'){e.at+=dt;const M=e.M,w=M.wind/(e.aff.includes('gyors')?1.3:1);e.atk={k:e.t==='husk'?'claw':e.t==='reed'?'swing':e.t==='brute'?'over':'cast',p:e.at/w*.5};if(!e.hit)e.dir=dampAng(e.dir,Math.atan2(P.x-e.x,P.z-e.z),e.t==='brute'?1.2:4,dt);if(e.leap&&e.at>w*.4&&!e.hit&&d>e.r+.95)L.slide(e,Math.sin(e.dir)*11*dt,Math.cos(e.dir)*11*dt);
        if(e.at>=w&&!e.hit){e.hit=true;this.mobHit(e,d)}if(e.at>w*1.75){e.st='chase';e.atk=null;e.cd=M.cd*rand(.8,1.3)}}
      else{let dx=0,dz=0;const see=d<14&&!this.wallBetween(e,P);
        if(e.M.ranged){if(d<4.5&&see){dx=(e.x-P.x)/d;dz=(e.z-P.z)/d}else if(d>8.5||!see){const f=L.flowDir(e.x,e.z);if(f)[dx,dz]=f}else{const s=e.seed>4.5?1:-1;dx=(P.z-e.z)/d*s*.5;dz=-(P.x-e.x)/d*s*.5}}
        else if(d>e.M.range*.8+e.r*.4){if(see&&L.clear(e.x,e.z,P.x,P.z)){dx=(P.x-e.x)/d;dz=(P.z-e.z)/d}else{const f=L.flowDir(e.x,e.z);if(f)[dx,dz]=f}}
        // egymástól tartott távolság
        for(const o of this.mobs)if(o!==e&&!o.dead&&o.act){const ax=e.x-o.x,az=e.z-o.z,q=ax*ax+az*az,rr=e.r+o.r+.25;if(q<rr*rr&&q>1e-4){const l=Math.sqrt(q);dx+=ax/l*(1-l/rr)*1.7;dz+=az/l*(1-l/rr)*1.7}}
        const l=hyp(dx,dz);if(l>.08){const s=e.sp*Math.min(1,l)*(e.slow?.5:1);const ox=e.x,oz=e.z;L.slide(e,dx/l*s*dt,dz/l*s*dt);mv=clamp(hyp(e.x-ox,e.z-oz)/dt/e.sp);e.ph+=dt*s*2.1/Math.max(1,e.b.root.scale.y)}
        const td=d>e.M.range*1.4&&!e.M.ranged&&l>.08?Math.atan2(dx,dz):Math.atan2(P.x-e.x,P.z-e.z);e.dir=dampAng(e.dir,td,9,dt);
        const rg=e.t==='reed'?4.2:e.M.range+e.r*.5;if(e.cd<=0&&d<rg&&(!e.M.ranged||see)&&(e.t!=='reed'||see)){e.st='wind';e.at=0;e.hit=false;e.leap=e.t==='reed'&&d>1.8;const T0=e.M.wind;
          if(e.t==='brute'){const[x,z]=[e.x+Math.sin(e.dir)*2.1,e.z+Math.cos(e.dir)*2.1];e.sx=x;e.sz=z;this.fx.decal(0,x,z,e.M.slam*(e.elite?1.25:1),DANGER,T0,{a:.75});this.snd.sfx('brute')}else if(e.elite&&!e.M.ranged)this.fx.decal(1,e.x,e.z,2.9,DANGER,T0,{dir:e.dir,ang:.9,a:.6})}}
      if(e.elite){e.sk=(e.sk||3)-dt;if(e.sk<=0&&d<14){e.sk=rand(4,6);if(e.aff.includes('villam'))for(let i=0;i<3;i++){const x=P.x+rand(-2.6,2.6)*(i?1:0),z=P.z+rand(-2.6,2.6)*(i?1:0);this.tele(x,z,1.9,1,()=>{this.fx.bolt([x,12,z],[x,0,z],0x9fc8ff,{w:.15,fork:2,j:.06});this.W.flash(x,2,z,0x9fc8ff,80);this.snd.sfx('bolt')},e,e.dmg*1.1,i*.18)}
        if(e.aff.includes('fagy')){const x=e.x,z=e.z;this.tele(x,z,5,1.15,()=>{this.fx.decal(4,x,z,5,0xa9ecff,1.4);this.snd.sfx('frost')},e,e.dmg)}}}}
    else if(e.stun>0){e.st='chase';e.atk=null}
    e.mv=damp(e.mv,mv,10,dt);if(e.frost<=0)animate(B,{t:e.t0,ph:e.ph,mv:e.mv,atk:e.atk,stun:e.stun>0,seed:e.seed},dt);else u.uFlash.value=Math.max(0,u.uFlash.value-dt*7);
    B.root.position.set(e.x,0,e.z);B.root.rotation.y=e.dir;
    if(e.t==='wisp'&&Math.random()<.35)this.fx.p({x:e.x+rand(-.15,.15),y:1.5,z:e.z+rand(-.15,.15),vy:rand(.4,1.3),c:0x7fe8f8,l:.7,s:.17,a:.7});if(e.elite&&Math.random()<.4)this.fx.p({x:e.x+rand(-.6,.6),y:rand(.2,2),z:e.z+rand(-.6,.6),vy:rand(.5,1.5),c:AFFIX[e.aff[0]].c,l:.7,s:.15})}
  mobHit(e,d){const P=this.P;
    if(e.M.ranged){for(let i=e.elite?-1:0;i<=(e.elite?1:0);i++)this.shoot({x:e.x,y:1.35,z:e.z,a:e.dir+i*.28,v:9.5,l:1.8,foe:e,d:e.dmg,kind:'fire',c:0x7fe8f8});this.snd.sfx('wisp');return}
    if(e.t==='brute'){const x=e.sx,z=e.sz,r=e.M.slam*(e.elite?1.25:1);this.snd.sfx('boom');this.shk(.32);this.fx.decal(3,x,z,r,0xd29a45,1);this.fx.decal(2,x,z,r*1.2,0xffc88a,.4);this.fx.burst(x,.2,z,18,{c:0x565a50,smoke:1,v:5,s:.7,l:.8,a:.7});if(hyp(P.x-x,P.z-z)<r+.2)this.hitP(e.dmg,e);return}
    this.snd.sfx('swing');this.fx.slash(e.x,1.1,e.z,e.dir,2.1*(e.elite?1.3:1),0x59e0c8,{arc:1.9,l:.2});if(d<(e.elite?2.9:e.M.range+.75)&&Math.abs(angDiff(e.dir,Math.atan2(P.x-e.x,P.z-e.z)))<1.05)this.hitP(e.dmg,e)}
  tele(x,z,r,t,f,e,dmg,dl=0){const g=()=>{if(e.dead)return;this.fx.decal(0,x,z,r,DANGER,t,{a:.85});this.after(t,()=>{if(e.dead&&e.t!=='boss'||this.won)return;f();if(hyp(this.P.x-x,this.P.z-z)<r)this.hitP(dmg,e)})};dl?this.after(dl,g):g()}
  bossAI(e,d,dt){
    const P=this.P,S=this.snd,F=this.fx,B=e.b,hp=e.hp/e.max;let mv=0;
    const ph=hp>.66?1:hp>.33?2:3;if(ph>e.ph2&&!e.im&&e.st!=='wind'){e.ph2=ph;e.st='wind';e.at=0;e.kind='call';e.hit=false;e.im=true;S.say('b_p'+ph,{pri:7});this.ui.banner(ph===2?'A kórus ébred':'Az utolsó kondulás','',2.6)}
    B.duh=ph;if(d<2.4&&d>.01&&!(e.ch>0)&&!this.dying){const k=3*dt/d;L.slide(e,(e.x-P.x)*k,(e.z-P.z)*k)} // ne takarja el a hőst
    const sp=ph===3?1.3:ph===2?1.13:1;
    if(this.dying){animate(B,{t:e.t0,ph:0,mv:0,seed:0},dt);return}
    if(e.st==='wind'){e.at+=dt*sp;const K={slam:[1.05,'over',.75],sweep:[.85,'swing',.7],toll:[1.15,'up',1],rain:[.8,'up',.7],charge:[.95,'dash',1.1],fan:[.75,'cast',.6],call:[1.4,'up',1.2]}[e.kind];e.atk={k:K[1],p:e.at<K[0]?e.at/K[0]*.46:.46+(e.at-K[0])/K[2]*.54};
      if(!e.hit&&e.kind!=='charge'&&e.kind!=='slam')e.dir=dampAng(e.dir,Math.atan2(P.x-e.x,P.z-e.z),2,dt);
      if(e.at>=K[0]&&!e.hit){e.hit=true;const x=e.x,z=e.z;
        if(e.kind==='slam'){S.sfx('quake');this.shk(.7);F.decal(3,e.sx,e.sz,5,0xff9a4a,1.6);F.decal(2,e.sx,e.sz,6,0xffc070,.5);F.burst(e.sx,.3,e.sz,40,{c:[0xff9a4a,0xffe0a0],v:9,l:.8});this.W.flash(e.sx,2,e.sz,0xff9a4a,120,.4,18);if(hyp(P.x-e.sx,P.z-e.sz)<4.6)this.hitP(e.dmg*1.35,e);if(ph>1)for(let i=0;i<5+ph;i++){const a=e.dir+(i-(4+ph)/2)*.3;this.shoot({x:e.sx,y:.9,z:e.sz,a,v:10,l:1.7,foe:e,d:e.dmg*.6,kind:'ember',c:0xff9a4a})}}
        if(e.kind==='sweep'){S.sfx('heavy');F.slash(x,1.6,z,e.dir,6,0xff9a4a,{arc:3.4,l:.35});if(hyp(P.x-x,P.z-z)<6&&Math.abs(angDiff(e.dir,Math.atan2(P.x-x,P.z-z)))<1.65)this.hitP(e.dmg,e);this.shk(.25)}
        if(e.kind==='toll'){const n=ph+1;for(let i=0;i<n;i++)this.after(i*.85,()=>{if(e.dead)return;S.sfx('toll');this.shk(.45);if(this.W.bbMat)this.W.bbMat.userData.u.uGlow.value=2.6;const d0=F.decal(7,x,z,24,0xffa04a,2.5);this.zones.push({k:'toll',x,z,l:2.5,t:0,tick:0,R:24,e,d:d0,hit:false})})}
        if(e.kind==='rain'){for(let i=0;i<5+ph*3;i++){const a=rand(TAU),r=i<2?rand(1):rand(1.5,9);const X=P.x+Math.cos(a)*r,Z=P.z+Math.sin(a)*r;if(hyp(X-this.def.arena.x,Z-this.def.arena.z)<this.def.arena.r)this.tele(X,Z,2.1,1.05,()=>{S.sfx('ring');F.burst(X,.4,Z,20,{c:[0xffa04a,0x8a7040],v:6,l:.6});F.decal(3,X,Z,2.4,0xffa04a,1);F.bolt([X,14,Z],[X,0,Z],0xffa04a,{j:.01,w:.22,l:.2,seg:4});this.shk(.1)},e,e.dmg*.8,i*.13)}}
        if(e.kind==='fan')for(let w=0;w<(ph===3?3:2);w++)this.after(w*.32,()=>{if(e.dead)return;S.sfx('wisp');const n=11;for(let i=0;i<n;i++)this.shoot({x:e.x,y:1.4,z:e.z,a:e.dir+(i-(n-1)/2)*.2+(w%2)*.1,v:8.5,l:2.6,foe:e,d:e.dmg*.55,kind:'ember',c:0xff9a4a})});
        if(e.kind==='charge')e.ch=.85;
        if(e.kind==='call'){S.sfx('toll');this.shk(.9);F.decal(2,x,z,18,0xffa04a,1.2);for(let i=0;i<Math.round((4+ph*2)*this.D.count);i++){const a=i*2.4,p=L.nearest(this.def.arena.x+Math.cos(a)*11,this.def.arena.z+Math.sin(a)*11);this.after(i*.12,()=>this.spawn(i===0&&ph===3?'brute':pick(['husk','reed','husk','wisp']),p[0],p[1],6,{act:1,rise:1,add:1}))}for(let i=0;i<3;i++)this.orb(P.x,P.z);this.after(.6,()=>e.im=false)}}
      if(e.ch>0){e.ch-=dt;L.slide(e,Math.sin(e.dir)*17*dt,Math.cos(e.dir)*17*dt);F.burst(e.x,.4,e.z,2,{c:[0xff9a4a,0xffe0a0],v:4,l:.5});if(d<2.9&&!e.rh){e.rh=1;this.hitP(e.dmg*1.2,e)}}
      if(e.at>=K[0]+K[2]){e.st='chase';e.atk=null;e.rh=0;e.cd=(e.kind==='toll'?1.6+ph*.5:rand(.7,1.3))/sp}}
    else{const ax=Math.atan2(P.x-e.x,P.z-e.z);if(!e.im&&d>3.6){const c=L.clear(e.x,e.z,P.x,P.z),f=c?[Math.sin(ax),Math.cos(ax)]:L.flowDir(e.x,e.z)||[0,0],s=e.M.speed*sp*(e.slow?.8:1);L.slide(e,f[0]*s*dt,f[1]*s*dt);mv=.85;e.ph+=dt*2.5*sp}e.dir=dampAng(e.dir,ax,4,dt);
      if(e.cd<=0&&!e.im){const o=d<5.5?['slam','sweep','slam','toll','sweep']:['toll','rain','charge','fan','rain'];if(ph>1)o.push('rain','fan');let k;do k=pick(o);while(k===e.kind);e.kind=k;e.st='wind';e.at=0;e.hit=false;e.dir=ax;const t=1/sp;
        if(k==='slam'){const r=Math.min(3.6,d);e.sx=e.x+Math.sin(ax)*r;e.sz=e.z+Math.cos(ax)*r;F.decal(0,e.sx,e.sz,4.8,DANGER,1.05*t,{a:.95})}if(k==='sweep')F.decal(1,e.x,e.z,6.2,DANGER,.85*t,{dir:ax,ang:1.6,a:.8});if(k==='charge')for(let i=1;i<7;i++)F.decal(0,e.x+Math.sin(ax)*i*2.3,e.z+Math.cos(ax)*i*2.3,1.7,DANGER,.95*t,{a:.6});if(k==='toll'&&Math.random()<.7)S.say('b_toll',{});else if(Math.random()<.16)S.say(pick(['b_taunt1','b_taunt2']),{})}}
    e.mv=damp(e.mv,mv,8,dt);animate(B,{t:e.t0,ph:e.ph,mv:e.mv,atk:e.atk,seed:0},dt);B.root.position.set(e.x,0,e.z);B.root.rotation.y=e.dir;
    if(Math.random()<.7){const h=B.head.getWorldPosition(this._v||(this._v=new T.Vector3()));F.p({x:h.x+rand(-.5,.5),y:h.y+rand(-.2,.8),z:h.z+rand(-.5,.5),vy:rand(.5,2),c:0xff8c3a,l:1,s:.16})}}
  // ---------- lövedékek, zónák
  updShots(dt){const P=this.P;for(const s of this.shots){s.t+=dt;if(s.home&&!s.home.dead){const a=Math.atan2(s.home.x-s.x,s.home.z-s.z);s.a=s.a+clamp(angDiff(s.a,a),-7*dt,7*dt)}
      s.x+=Math.sin(s.a)*s.v*dt;s.z+=Math.cos(s.a)*s.v*dt;s.o.position.set(s.x,s.y,s.z);s.o.rotation.y=s.a;if(s.kind==='ember')s.o.rotation.z+=dt*6;if(Math.random()<.8)this.fx.p({x:s.x,y:s.y,z:s.z,c:s.c,l:.3,s:s.kind==='arrow'?.1:.2,a:.6});
      let end=s.t>s.l||L.tall(s.x,s.z);
      if(s.foe){if(!this.dying&&hyp(P.x-s.x,P.z-s.z)<.65&&P.evT<=0&&P.inv<=0){this.hitP(s.d,s.foe);end=true}}
      else{for(const e of this.mobs)if(!e.dead&&!e.rise&&!s.hit.has(e)&&hyp(e.x-s.x,e.z-s.z)<e.r+.38){s.hit.add(e);this.hurt(e,s.k*Math.pow(.92,s.hit.size-1),{c:s.c,kb:2,stag:1,x:s.x-Math.sin(s.a),z:s.z-Math.cos(s.a)});if(s.res){P.res=Math.min(100,P.res+s.res);s.res=0}if(s.pierce--<=0){end=true;break}}
        if(!end)for(const c of this.W.cradles)if(!c.dead&&!s.hit.has(c)&&hyp(c.x-s.x,c.z-s.z)<1.5){s.hit.add(c);this.hitChain(c,s.k);if(s.res){P.res=Math.min(100,P.res+s.res);s.res=0}end=true}}
      if(end){s.dead=true;this.scene.remove(s.o);this.fx.burst(s.x,s.y,s.z,7,{c:s.c,v:3,l:.3,s:.12})}}
    this.shots=this.shots.filter(s=>!s.dead)}
  updZones(dt){const P=this.P,F=this.fx;for(const z of this.zones){z.t+=dt;z.tick-=dt;
      if(z.k==='orb'){z.x+=Math.sin(z.a)*2.7*dt;z.z+=Math.cos(z.a)*2.7*dt;z.o.position.set(z.x,1.3+Math.sin(z.t*4)*.12,z.z);z.o.rotation.set(z.t*3,z.t*4,0);if(L.tall(z.x,z.z))z.a+=Math.PI*.7;if(z.tick<=0){z.tick=.24;let n=0;for(const e of this.mobs)if(!e.dead&&!e.rise&&n<4&&hyp(e.x-z.x,e.z-z.z)<4.6){n++;F.bolt([z.x,1.3,z.z],[e.x,1.1,e.z],0x8cc0ff,{w:.07,l:.16});this.hurt(e,z.m*.7,{c:0xbfe0ff,slow:.6})}for(const c of this.W.cradles)if(!c.dead&&hyp(c.x-z.x,c.z-z.z)<4.6){F.bolt([z.x,1.3,z.z],[c.x,2,c.z],0x8cc0ff,{w:.07});this.hitChain(c,z.m*.7)}if(n)this.snd.sfx('zap')}}
      if(z.k==='storm'&&z.tick<=0){z.tick=.2;const e=Math.random()<.65?this.near(this.cur.x,this.cur.z,7):null,a=rand(TAU),r=rand(4.5);this.strike(e?e.x:this.cur.x+Math.cos(a)*r,e?e.z:this.cur.z+Math.sin(a)*r,z.m*.62,2.3)}
      if(z.k==='trap'){if(z.tick<=0){z.tick=.4;for(const e of[...this.mobs])if(!e.dead&&hyp(e.x-z.x,e.z-z.z)<3.1){this.hurt(e,z.m,{c:0x9ddc70,stun:e.t==='boss'?0:.5,proc:1});F.burst(e.x,.2,e.z,6,{c:0x6a8a40,v:4,l:.5})}}if(Math.random()<.5){const a=rand(TAU),r=rand(3);F.p({x:z.x+Math.cos(a)*r,y:.1,z:z.z+Math.sin(a)*r,vy:rand(1,2.4),c:0x9ddc70,l:.6,s:.14})}}
      if(z.k==='pet'){z.x=damp(z.x,P.x+Math.cos(z.t*2)*1.3,5,dt);z.z=damp(z.z,P.z+Math.sin(z.t*2)*1.3,5,dt);z.o.position.set(z.x,2.1+Math.sin(z.t*3)*.15,z.z);z.o.rotation.y=z.t*4;F.p({x:z.x,y:2.1,z:z.z,c:0xb8f090,l:.45,s:.14,a:.6});if(z.tick<=0){const e=this.near(z.x,z.z,11);if(e){z.tick=.38;const a=Math.atan2(e.x-z.x,e.z-z.z);this.shoot({x:z.x,y:1.6,z:z.z,a,v:20,l:.8,k:z.m,c:0xb8f090,kind:'spark',home:e});this.snd.sfx('zap')}}}
      if(z.k==='rain'){for(let i=0;i<2;i++){const a=rand(TAU),r=Math.sqrt(Math.random())*4.8,x=z.x+Math.cos(a)*r,q=z.z+Math.sin(a)*r;F.bolt([x+.9,8,q-.6],[x,.05,q],0xffe0a0,{j:0,seg:1,w:.035,l:.13});if(Math.random()<.5)F.burst(x,.1,q,3,{c:0xffd27a,v:3,l:.3})}if(z.tick<=0){z.tick=.25;this.area(z.x,z.z,5,z.m*.62,{c:0xffd27a,slow:.6,proc:Math.random()<.7});this.snd.sfx('shoot')}}
      if(z.k==='toll'){const R=z.t/z.l*z.R,d=hyp(P.x-z.x,P.z-z.z);if(!z.hit&&Math.abs(d-R)<.75&&!z.e.dead){z.hit=true;this.hitP(z.e.dmg*.85,z.e)}}
      if(z.k==='wall')for(let i=0;i<3;i++)F.p({x:this.def.seal.x+rand(-4.6,4.6),y:rand(0,.4),z:this.def.seal.z+rand(-.2,.2),vy:rand(2,4.4),c:0xff8c3a,l:.9,s:.3});
      if(z.t>=z.l){z.dead=true;if(z.o)this.scene.remove(z.o)}}
    this.zones=this.zones.filter(z=>!z.dead)}
  pick3(){ // egérmutató: földpont, célpont, tárgy
    const m=this.mouse;this.ray.setFromCamera(new T.Vector2(m.x/innerWidth*2-1,1-m.y/innerHeight*2),this.cam);if(!this.bot)this.ray.ray.intersectPlane(this.pl,this.cur);if(this.bot)return;
    let b=null,bd=1e9;const v=this._p||(this._p=new T.Vector3()),px=h=>{v.project(this.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]};
    const test=(o,x,z,h,r)=>{v.set(x,h*.5,z);const[a,c]=px(),k=innerHeight/17.5,dx=(a-m.x)/(r*k),dy=(c-m.y)/((h*.5+.25)*k),q=dx*dx+dy*dy;if(q<1.25&&q<bd){bd=q;b=o}};
    for(const e of this.mobs)if(!e.dead&&!e.rise&&!e.im&&e.b.root.visible)test(e,e.x,e.z,1.9*e.b.root.scale.y,e.r+.3);for(const c of this.W.cradles)if(!c.dead)test(c,c.x,c.z,3,1.5);
    if(!b)for(const c of this.chests)if(!c.open)test({chest:1,c,x:c.x,z:c.z,r:.6},c.x,c.z,1,.8);this.hover=this.ui.over?null:b;this.hItem=this.ui.over?null:this.ui.itemAt(m.x,m.y);if(this.hItem)this.hover=null;this.cv.style.cursor=this.hover?(this.hover.chest?'pointer':'crosshair'):this.hItem?'pointer':'default'}
  update(dt){lidercIdo();
    if(this.state==='menu'||this.state==='load')return this.menuTick(dt);if(this.state!=='play'&&this.state!=='win')return;
    if(this.hitstop>0){this.hitstop-=dt;dt*=.06}if(this.slowmo>0){this.slowmo-=dt;dt*=.35}
    this.time+=dt;const P=this.P;const T1=this.timers;this.timers=[];for(const t of T1){t[0]-=dt;if(t[0]<=0)t[1]();else this.timers.push(t)}
    this.pick3();if(this.bot)this.bot(dt);if((this.flowT-=dt)<=0){this.flowT=.3;L.buildFlow(P.x,P.z)}
    this.player(dt);for(const e of this.mobs)this.ai(e,dt);for(const e of this.mobs)if(e.dead&&e.guard){e.guard.guards--;e.guard=null}this.mobs=this.mobs.filter(e=>!e.gone);this.updShots(dt);this.updZones(dt);
    for(const o of this.orbs){o.t+=dt;const d=hyp(P.x-o.x,P.z-o.z);if(o.t>.5&&d<4.2){o.x+=(P.x-o.x)/d*12*dt;o.z+=(P.z-o.z)/d*12*dt}else{o.x+=o.vx*dt;o.z+=o.vz*dt;o.vx*=.93;o.vz*=.93}o.o.position.set(o.x,.55+Math.sin(o.t*3)*.12,o.z);if(Math.random()<.15)this.fx.p({x:o.x,y:.6,z:o.z,vy:.8,c:0xff9a86,l:.6,s:.12});if(d<.7&&o.t>.4||o.t>25){if(d<.8){P.hp=Math.min(P.max,P.hp+P.max*.14);this.num(P.x,2.2,P.z,'+'+Math.round(P.max*.14),'#ffb0a0');this.snd.sfx('orbUp')}o.dead=1;this.scene.remove(o.o)}}this.orbs=this.orbs.filter(o=>!o.dead);
    for(const i of this.items){i.t+=dt;const k=clamp(i.t/.45);i.o.position.set(lerp(i.sx,i.x,k),.05+Math.sin(k*Math.PI)*1.7,lerp(i.sz,i.z,k));if(k<1)i.o.rotation.x=k*TAU;else i.o.rotation.x=0;if(i.it.r>=1&&Math.random()<(i.it.r*.18))this.fx.p({x:i.x+rand(-.15,.15),y:.1,z:i.z+rand(-.15,.15),vy:rand(1.5,2+i.it.r*1.6),c:RAR[i.it.r].c,l:.9,s:.1+i.it.r*.04})}
    for(const c of this.chests)if(c.open&&c.open<1){c.open=Math.min(1,c.open+dt*3);c.l.rotation.x=-1.9*c.open}
    if(this.gateOpen&&this.W.gate.visible){this.gateT+=dt;this.W.gate.position.y=-.1-this.gateT*2.3;this.shk(dt*.6);if(this.gateT>2.6)this.W.gate.visible=false}
    if(this.gateOpen&&!this.sealed&&!this.won&&!this.dying&&this.def.inArena(P.x,P.z))this.seal();if(this.gateOpen&&!this.seen.gate&&this.def.pastGate(P.x,P.z)){this.seen.gate=1;this.snd.say(this.def.lines.gate,{pri:2,q:1})}
    const g=this.W.bbMat?.userData.u.uGlow;if(g)g.value=damp(g.value,.8+Math.sin(this.time*1.4)*.2,3,dt);
    let c=0;for(const e of this.mobs)if(e.act&&!e.dead&&hyp(e.x-P.x,e.z-P.z)<16)c+=e.elite?4:1;this.snd.tMood=this.won||this.dying?0:clamp(c/6);
    for(const n of this.nums)n.t+=dt;this.nums=this.nums.filter(n=>n.t<(n.big?1:.8));this.hurtK=Math.max(0,(this.hurtK||0)-dt*1.6);
    // lebegő parázs és szentjánosbogarak
    if(Math.random()<dt*26)this.fx.p({x:P.x+rand(-15,15),y:rand(.4,4),z:P.z+rand(-15,12),vx:rand(-.4,.4),vy:rand(-.1,.3),vz:rand(-.4,.4),c:this.sealed?0xff9a4a:Math.random()<.5?0xb8ffb0:0x7fe8d8,l:rand(2.5,5),s:.075,g:-.02});
    // kamera
    const s=this.sealed?1.2:1;const ox=clamp((this.mouse.x/innerWidth-.5)*1.7,-1,1),oz=clamp((this.mouse.y/innerHeight-.5)*1.4,-1,1);this.camL.x=damp(this.camL.x,P.x+ox*.8,7,dt);this.camL.z=damp(this.camL.z,P.z+oz*.8,7,dt);this.zoom=damp(this.zoom||1,s*(this.uz||1),2.5,dt);this.camP.set(this.camL.x+CAM.x*this.zoom,CAM.y*this.zoom,this.camL.z+CAM.z*this.zoom);this.shake=Math.max(0,this.shake-dt*2.4);const q=this.shake*this.shake*.75*this.opt.shake;this.cam.position.set(this.camP.x+rand(-q,q),this.camP.y+rand(-q,q),this.camP.z+rand(-q,q));this.cam.lookAt(this.camL.x,.8,this.camL.z);
    const u=this.grade.uniforms;u.hurt.value=Math.max(this.hurtK*.8,P.hp<P.max*.3&&!this.won?.42+.16*Math.sin(this.time*5):0);u.ab.value=this.shake;u.dark.value=this.dying?smooth(1.5,3.2,this.dying)*.6:0;
    this.tick(dt,P.x,P.z);this.ui.tick(dt)}
  tick(dt,x,z){this.t+=dt;this.W.update(dt,this.t,x,z);this.fx.update(dt)}
  menuTick(dt){if(!this.cam)return;const s=this.ui.sel,on=this.ui.screen==='hero';const tp=on?new T.Vector3(1.5,2.0,85.6):new T.Vector3(4.2+Math.sin(this.t*.13)*.6,1.9,87.6),tl=on?new T.Vector3(1.5,1.2,76):new T.Vector3(-1.8,3.5,70);this.camP.x=damp(this.camP.x,tp.x,2.2,dt);this.camP.y=damp(this.camP.y,tp.y,2.2,dt);this.camP.z=damp(this.camP.z,tp.z,2.2,dt);this.camL.x=damp(this.camL.x,tl.x,2.2,dt);this.camL.y=damp(this.camL.y,tl.y,2.2,dt);this.camL.z=damp(this.camL.z,tl.z,2.2,dt);
    const nar=innerWidth/innerHeight<1.5?1.25:1;this.cam.position.copy(this.camP).sub(this.camL).multiplyScalar(on?nar:1).add(this.camL);this.cam.lookAt(this.camL);
    ['w','s','r'].forEach((id,i)=>{const h=this.menuHeroes[id];if(!h)return;h.t+=dt;h.sel=damp(h.sel,on&&s===id?1:0,5,dt);const r=h.m.root;r.position.z=76.4+h.sel*1.5;if(h.pose>0)h.pose-=dt;h.m.mat.userData.u.uRK.value=(.5+h.sel*.5)*(h.m.rk||1);animate(h.m,{t:h.t,ph:0,mv:0,atk:h.pose>0?{k:{w:'over',s:'up',r:'shoot'}[id],p:1-h.pose/1.1}:null,seed:i},dt)});
    if(Math.random()<dt*22)this.fx.p({x:rand(-9,9),y:rand(.2,4),z:rand(64,82),vx:rand(-.3,.3),vy:rand(0,.35),vz:rand(-.2,.2),c:Math.random()<.55?0xffb060:0x7fe8d8,l:rand(3,6),s:.05,g:-.02});if(on&&s)this.W.fxL[0].userData={t:.2,T:.2,k:16},this.W.fxL[0].color.set(HEROES[s].col),this.W.fxL[0].position.set({w:-1.6,s:.5,r:2.5}[s]+1,3.2,80),this.W.fxL[0].distance=9;
    const u=this.grade.uniforms;u.hurt.value=u.dark.value=u.ab.value=0;this.tick(dt,0,76)}
  render(){this.grade.uniforms.t.value=this.t%7;const W=this.W;if(this.tukor){const u=W.wm.uniforms,L=this.legkor;for(let i=0;i<6;i++){L.lp.value[i].copy(u.lp.value[i]);L.lc.value[i].copy(u.lc.value[i])}for(const P of this.fx.pt)P.m.uniforms.ph.value*=.5;this.tukor.render(this.R,this.scene,this.cam,[W.viz,W.ground]);for(const P of this.fx.pt)P.m.uniforms.ph.value*=2}
    if(this.Q.felarnyek){this.R.shadowMap.autoUpdate=false;this.R.shadowMap.needsUpdate=(this.kf=(this.kf||0)+1)%2===0}else this.R.shadowMap.autoUpdate=true;this.comp.render()}
  /** Változó felbontás: ha a gép nem bírja, előbb a felbontás csökken, aztán (automatikus módban) a fokozat */
  tempo(raw){if(raw>.25||document.hidden)return;const S=this.tm||(this.tm={n:0,s:0,jo:0,var:0,plafon:1});S.n++;S.s+=raw;if(S.s<1.2)return;const a=S.s/S.n,L=this.Q.felarnyek,H=L?.045:.0225,alja=L?.82:.6;S.n=S.s=0;if(S.var-->0)return;
    if(a>H){S.jo=0;if(this.dr>alja+.01){if(S.fel)S.plafon=this.dr-.01;S.fel=0;this.dr=Math.max(alja,this.dr*(a>.034?.8:.9));S.var=1;this.resize()}else if(this.opt.auto&&a>.027&&this.opt.quality!=='alacsony'&&(S.rossz=(S.rossz||0)+1)>2){S.rossz=0;this.opt.quality=SOR[SOR.indexOf(this.opt.quality)-1];this.Q=QUAL[this.opt.quality];this.fokozat();S.var=3;S.plafon=1;this.save();this.ui.toast('A grafikát a gépedhez igazítottam')}}
    else{S.rossz=0;if(a<(L?.034:.0178)&&this.dr<S.plafon&&++S.jo>4){S.jo=0;S.fel=1;this.dr=Math.min(S.plafon,this.dr+.08);S.var=1;this.resize()}}}
  loop(){let last=performance.now();const f=n=>{requestAnimationFrame(f);let dt=Math.min(.05,(n-last)/1000);const raw=(n-last)/1000;last=n;if(this.hold)return;
      if(this.state==='play')this.tempo(raw);
      this.update(dt);this.render()};requestAnimationFrame(f)}
}
