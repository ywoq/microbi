// Hang: szintetizált effektek, élő zene, magyar szinkron
import {VOICE} from './voice.js';
import {clamp,rand,pick} from './util.js';
export class Sound{
  constructor(){this.vol={master:.9,music:.55,sfx:.8,voice:1};this.buf={};this.last={};this.mood=0;this.tMood=0;this.boss=false;this.sub=()=>{};this.vq=[];this.hasVoice=false}
  start(){ if(this.c){this.c.resume();return}
    const c=this.c=new (window.AudioContext||window.webkitAudioContext)(),G=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};
    const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.connect(c.destination);
    this.m=G(this.vol.master,comp);this.gM=G(this.vol.music,this.m);this.duck=G(1,this.gM);this.gS=G(this.vol.sfx,this.m);this.gV=G(this.vol.voice,this.m);
    const ir=c.createBuffer(2,c.sampleRate*3.2,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<d.length;i++){const t=i/d.length;d[i]=(Math.random()*2-1)*Math.pow(1-t,2.6)*(i<900?i/900:1)}}
    const mk=(to,v)=>{const r=c.createConvolver();r.buffer=ir;r.connect(G(v,to));return r};this.rv=mk(this.gS,.5);this.rvM=mk(this.duck,.8);this.rvV=mk(this.gV,.22);
    const nb=this.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    this.ambient();this.next=c.currentTime+.2;this.beat=0;this.timer=setInterval(()=>this.sched(),60);this.load()}
  apply(){if(!this.c)return;const t=this.c.currentTime;for(const[g,k]of[[this.m,'master'],[this.gM,'music'],[this.gS,'sfx'],[this.gV,'voice']])g.gain.setTargetAtTime(this.vol[k],t,.05)}
  async load(){const src=window.HV_VOICE||{menu:'voice/menu.mp3',narrator:'voice/narrator.mp3',boss:'voice/boss.mp3',harangor:'voice/harangor.mp3',viharszovo:'voice/viharszovo.mp3',lapjaro:'voice/lapjaro.mp3'};
    await Promise.all(Object.entries(src).map(async([k,u])=>{try{const r=await fetch(u);if(!r.ok)return;this.buf[k]=await this.c.decodeAudioData(await r.arrayBuffer());this.hasVoice=true}catch(e){}}))}
  // ---- szintetizátor-elemek
  tone(f,o={}){const c=this.c;if(!c)return;const t=c.currentTime+(o.dl||0),l=o.l||.3,s=c.createOscillator(),g=c.createGain();s.type=o.w||'sine';s.frequency.setValueAtTime(f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.f2),t+(o.fl||l));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.2,t+(o.at||.004));g.gain.exponentialRampToValueAtTime(.0004,t+l);s.connect(g);let out=g;if(o.lp){const q=c.createBiquadFilter();q.type='lowpass';q.frequency.value=o.lp;g.connect(q);out=q}out.connect(o.bus||this.gS);if(o.rv!==0)out.connect(o.rvb||this.rv);s.start(t);s.stop(t+l+.05)}
  nz(o={}){const c=this.c;if(!c)return;const t=c.currentTime+(o.dl||0),l=o.l||.2,s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;s.playbackRate.value=rand(.9,1.1);q.type=o.t||'bandpass';q.frequency.setValueAtTime(o.f||1200,t);if(o.f2)q.frequency.exponentialRampToValueAtTime(Math.max(30,o.f2),t+l);q.Q.value=o.q||.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.2,t+(o.at||.003));g.gain.exponentialRampToValueAtTime(.0004,t+l);s.connect(q);q.connect(g);g.connect(o.bus||this.gS);if(o.rv)g.connect(o.rvb||this.rv);s.start(t,Math.random());s.stop(t+l+.05)}
  bell(f,v=.2,l=3,bus,rvb,dl=0){for(const[k,a,d]of[[.5,.55,1],[1,1,.8],[1.19,.55,.6],[1.5,.35,.5],[2,.5,.42],[2.52,.24,.3],[3.01,.2,.22],[4.1,.12,.14]])this.tone(f*k*rand(.998,1.002),{v:v*a*.42,l:l*d,bus,rvb,dl})}
  sfx(n,k=1){if(!this.c)return;const t=this.c.currentTime,gap={hit:.035,step:.1,husk:.35,shoot:.03,zap:.04,die:.05}[n]||.02;if(t-(this.last[n]||0)<gap)return;this.last[n]=t;const r=rand(.93,1.07);
    ({swing:()=>this.nz({f:500*r,f2:1500,l:.2,v:.2,q:1.2,at:.05}),
     heavy:()=>{this.nz({f:300,f2:900,l:.26,v:.26,q:1,at:.08})},
     hit:()=>{this.nz({f:1500*r,f2:300,l:.09,v:.3});this.tone(150*r,{f2:55,l:.13,v:.32,rv:0})},
     metal:()=>{this.tone(620*r,{l:.25,v:.06,w:'triangle'});this.tone(1310*r,{l:.18,v:.05});this.nz({f:3200,l:.05,v:.15})},
     crit:()=>{this.nz({f:2400,f2:400,l:.16,v:.36,rv:1});this.tone(190,{f2:42,l:.26,v:.45});this.tone(1200*r,{l:.3,v:.05,w:'triangle'})},
     shoot:()=>{this.nz({f:2600*r,f2:900,l:.09,v:.2,q:2});this.tone(330*r,{f2:140,l:.1,v:.16,w:'triangle',rv:0})},
     zap:()=>{this.nz({t:'highpass',f:2500,l:.11,v:.17,rv:1});this.tone(900*r,{f2:180,l:.12,v:.07,w:'sawtooth',lp:3200})},
     bolt:()=>{this.nz({f:5200*r,f2:700,l:.17,v:.24,q:.5,rv:1});this.tone(1500*r,{f2:90,l:.16,v:.08,w:'square',lp:3500})},
     thunder:()=>{this.nz({t:'highpass',f:1800,f2:500,l:.22,v:.42,rv:1});this.nz({t:'lowpass',f:420,f2:60,l:1.5,v:.65,rv:1,dl:.03});this.tone(85,{f2:30,l:.8,v:.5})},
     frost:()=>{for(let i=0;i<7;i++)this.tone(rand(1700,4200),{l:rand(.3,.9),v:.045,dl:i*.022});this.nz({t:'highpass',f:4500,f2:1500,l:.5,v:.24,rv:1});this.tone(120,{f2:50,l:.3,v:.3})},
     boom:()=>{this.nz({t:'lowpass',f:900,f2:70,l:.75,v:.7,rv:1});this.tone(110,{f2:28,l:.7,v:.7})},
     quake:()=>{this.nz({t:'lowpass',f:500,f2:50,l:1.2,v:.8,rv:1});this.tone(70,{f2:24,l:1.1,v:.8});this.bell(98,.3,2)},
     ring:()=>{this.bell(196*r,.26,1.5);this.nz({t:'lowpass',f:800,f2:120,l:.35,v:.35})},
     toll:()=>{this.bell(73.4,.85,6);this.tone(49,{f2:40,l:3,v:.55});this.nz({f:900,f2:200,l:.3,v:.35,rv:1})},
     blink:()=>{this.tone(300,{f2:1900,l:.17,v:.12});this.nz({t:'highpass',f:1500,f2:6000,l:.2,v:.17,rv:1})},
     dash:()=>this.nz({f:400,f2:1700,l:.25,v:.3,q:.7,at:.04}),
     chain:()=>{for(let i=0;i<8;i++){this.tone(rand(700,1700),{l:.09,v:.06,w:'triangle',dl:i*.035});this.nz({f:rand(2500,4500),l:.04,v:.12,dl:i*.035,q:3})}},
     shield:()=>{this.bell(294,.16,1.6);this.tone(147,{l:.8,v:.16,at:.1})},
     trap:()=>{this.nz({f:700,f2:250,l:.25,v:.3});this.tone(130,{f2:80,l:.2,v:.24,w:'triangle'})},
     wisp:()=>{this.tone(660,{f2:990,l:.45,v:.08,at:.05});this.tone(990,{f2:1320,l:.6,v:.06,dl:.1,at:.05})},
     orb:()=>{this.tone(90,{f2:220,l:.6,v:.2,w:'sawtooth',lp:900});this.nz({f:3000,l:.4,v:.14,rv:1})},
     husk:()=>{const f=rand(75,120);this.tone(f,{f2:f*.6,l:.6,v:.13,w:'sawtooth',lp:620,at:.08});this.nz({f:480,f2:240,l:.55,v:.16,q:2.5,at:.08,rv:1})},
     die:()=>{const f=rand(110,170);this.tone(f,{f2:f*.35,l:.55,v:.16,w:'sawtooth',lp:850});this.nz({f:900,f2:150,l:.45,v:.25,rv:1})},
     brute:()=>{this.tone(68,{f2:40,l:.9,v:.32,w:'sawtooth',lp:420,at:.1});this.nz({f:300,f2:120,l:.8,v:.26,q:2,rv:1})},
     hurt:()=>{this.nz({f:700,f2:200,l:.16,v:.34});this.tone(120,{f2:60,l:.18,v:.36})},
     drink:()=>{for(let i=0;i<4;i++)this.tone(rand(300,420)+i*70,{f2:620+i*60,l:.1,v:.13,dl:i*.09});this.tone(523,{l:.8,v:.08,dl:.35});this.tone(784,{l:.9,v:.07,dl:.42})},
     orbUp:()=>{this.tone(440,{f2:880,l:.22,v:.12});this.tone(1320,{l:.35,v:.04,dl:.06})},
     level:()=>{[261.6,329.6,392,523.3,659.3].forEach((f,i)=>{this.bell(f,.13,2.2,undefined,undefined,i*.085)});this.nz({t:'highpass',f:3000,f2:7000,l:1.1,v:.12,at:.4,rv:1})},
     drop:()=>this.tone(700*r,{f2:350,l:.12,v:.1,w:'triangle'}),drop1:()=>{this.tone(880,{l:.4,v:.1});this.tone(1318,{l:.5,v:.07,dl:.06})},
     drop2:()=>{this.bell(660,.14,1.6);this.bell(990,.09,1.6,undefined,undefined,.1)},drop3:()=>{[392,587,784,1174].forEach((f,i)=>this.bell(f,.2,3,undefined,undefined,i*.09));this.tone(98,{l:1.6,v:.3})},
     equip:()=>{this.nz({f:2300,l:.06,v:.22});this.tone(420,{l:.2,v:.08,w:'triangle'});this.tone(840,{l:.16,v:.05,dl:.04})},
     ui:()=>{this.tone(740,{f2:660,l:.07,v:.07,w:'triangle',rv:0});this.nz({f:2800,l:.03,v:.07})},hover:()=>this.tone(980,{l:.05,v:.025,rv:0}),
     no:()=>this.tone(150,{f2:110,l:.16,v:.14,w:'square',lp:700,rv:0}),step:()=>this.nz({f:260*r,f2:130,l:.08,v:.085*k,q:1.3}),
     splash:()=>this.nz({f:900,f2:300,l:.35,v:.22,rv:1}),break:()=>{for(let i=0;i<5;i++)this.nz({f:rand(900,3200),l:.09,v:.18,dl:i*.018,q:3})},
     chainbreak:()=>{this.bell(147,.55,4.5);this.sfx('chain');this.sfx('boom')},gate:()=>{this.nz({t:'lowpass',f:300,f2:120,l:2.6,v:.6,at:.3,rv:1});for(let i=0;i<12;i++)this.nz({f:1500,l:.06,v:.13,dl:i*.2,q:4,rv:1})},
     death:()=>{this.bell(82.4,.6,5);this.tone(110,{f2:36,l:2.2,v:.4,w:'sawtooth',lp:300})},win:()=>{[196,246.9,293.7,392,493.9,587.3].forEach((f,i)=>this.bell(f,.2,5,undefined,undefined,i*.22))},warn:()=>{this.tone(220,{l:.35,v:.1,w:'triangle'});this.tone(233,{l:.35,v:.1,w:'triangle'})}
    })[n]?.()}
  ambient(){const c=this.c,L=(f,t,v,lf,ld)=>{const s=c.createBufferSource();s.buffer=this.nb;s.loop=true;const q=c.createBiquadFilter();q.type=t;q.frequency.value=f;q.Q.value=.9;const g=c.createGain();g.gain.value=v;const o=c.createOscillator(),og=c.createGain();o.frequency.value=lf;og.gain.value=ld;o.connect(og);og.connect(q.frequency);o.start();s.connect(q);q.connect(g);g.connect(this.gS);s.start()};
    L(380,'bandpass',.05,.07,190);L(170,'lowpass',.11,.05,60);
    const cr=()=>{if(this.c.state==='running'){const k=Math.random();if(k<.4)this.nz({f:rand(500,900),f2:rand(200,400),l:.28,v:.035,rv:1,q:4});else if(k<.75){const f=rand(130,190);for(let i=0;i<4;i++)this.tone(f,{l:.07,v:.018,dl:i*.1,w:'square',lp:700})}else this.bell(pick([73.4,82.4]),.035,5)}setTimeout(cr,rand(2500,8000))};cr()}
  // ---- zene: d-moll, 66 / 92 / 112 ütem
  sched(){const c=this.c;if(c.state!=='running'){this.next=c.currentTime+.1;return}
    this.mood+=(this.tMood-this.mood)*.02;const bpm=this.boss?112:this.mood>.45?94:66,sp=60/bpm/2;
    while(this.next<c.currentTime+.25){this.note(this.beat++,Math.max(0,this.next-c.currentTime),sp);this.next+=sp}}
  note(b,dl,sp){const M=this.mood,bs=this.boss,o={bus:this.duck,rvb:this.rvM,dl},bar=Math.floor(b/16),s=b%16,ch=(bs?[[38,41,45],[36,39,43],[34,38,41],[33,37,40]]:[[38,45,53],[34,41,50],[31,38,46],[33,40,49]])[bar%4],F=m=>440*Math.pow(2,(m-69)/12);
    if(s===0){for(const m of ch){for(const d of[-.12,.12])this.tone(F(m+d),{...o,v:.05,l:sp*20,at:sp*5,w:'sawtooth',lp:260+M*420});this.tone(F(m+12),{...o,v:.022,l:sp*18,at:sp*6,w:'triangle'})}this.tone(F(ch[0]-12),{...o,v:.13,l:sp*17,at:.3})}
    const sc=[62,64,65,69,70,72,74,77];
    if(M<.45&&!bs){if(s%4===0&&Math.random()<.5||s%8===6&&Math.random()<.35){const m=pick(sc);this.tone(F(m),{...o,v:.05,l:2.4,w:'triangle',lp:2200});this.tone(F(m)*2.01,{...o,v:.012,l:1.4})}if(s===0&&bar%4===3)this.bell(F(50),.1,6,this.duck,this.rvM,dl)}
    else{const k=bs?1:clamp((M-.3)*1.7);
      if((bs?[0,3,6,8,11,14]:[0,6,10]).includes(s)){this.tone(105,{...o,f2:42,l:.32,v:.42*k,rv:0});this.nz({...o,t:'lowpass',f:300,l:.12,v:.24*k,rv:1})}
      if(s===4||s===12){this.nz({...o,f:1100,f2:420,l:.2,v:.2*k,rv:1});this.tone(170,{...o,f2:90,l:.2,v:.17*k})}
      if(bs||s%2===0)this.nz({...o,t:'highpass',f:7000,l:.035,v:.035*k});
      const ost=[0,0,12,0,7,0,8,7][s%8];this.tone(F(ch[0]+ost),{...o,v:.085*k,l:sp*.95,w:'sawtooth',lp:480+M*650,rv:0});
      if(bs&&s%8===0)for(const m of[ch[1]+12,ch[2]+12])for(const d of[-.1,.1])this.tone(F(m+12+d),{...o,v:.03,l:sp*7,at:.06,w:'sawtooth',lp:1500});
      if(bs&&s===0&&bar%2===0)this.bell(F(38),.24,5,this.duck,this.rvM,dl)}}
  // ---- szinkron
  say(id,o={}){const v=VOICE[id];if(!v)return;const now=performance.now();if(this.cur&&now<this.cur.end){if(o.pri>(this.cur.pri||0)){try{this.cur.src?.stop()}catch(e){}}else{if(o.q&&this.vq.length<4)this.vq.push([id,o]);return}}
    const b=this.buf[v.f],has=b&&v.s!=null,len=has?v.e-v.s+.12:Math.max(1.8,v.t.length*.068);let src=null;
    if(has&&this.c){const c=this.c;src=c.createBufferSource();src.buffer=b;const g=c.createGain();const gv=v.f==='boss'?.68:1.15;g.gain.value=gv;src.connect(g);
      if(v.f==='boss'){src.playbackRate.value=.86;const lo=c.createBiquadFilter();lo.type='lowshelf';lo.frequency.value=220;lo.gain.value=7;g.connect(lo);lo.connect(this.gV);const w=c.createGain();w.gain.value=2.2;lo.connect(w);w.connect(this.rvV)}else{g.connect(this.gV);g.connect(this.rvV)}
      const rl=len/src.playbackRate.value,t0=c.currentTime;g.gain.setValueAtTime(gv,t0+Math.max(0,rl-.09));g.gain.linearRampToValueAtTime(0,t0+rl);src.start(0,v.s,len);this.duck.gain.setTargetAtTime(.35,c.currentTime,.08);this.duck.gain.setTargetAtTime(1,t0+rl,.4)}
    const L=v.f==='boss'&&has?len/.86:len;this.cur={end:now+L*1000,pri:o.pri||0,src};this.sub(v,L);clearTimeout(this.vt);this.vt=setTimeout(()=>{const n=this.vq.shift();if(n)this.say(...n)},L*1000+180)}
  hush(){this.vq=[];try{this.cur?.src?.stop()}catch(e){}this.cur=null;clearTimeout(this.vt);this.sub(null,0)}
}
