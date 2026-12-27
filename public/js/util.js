// Közös segédfüggvények
export const TAU=Math.PI*2;
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export const dampAng=(a,b,k,dt)=>a+angDiff(a,b)*(1-Math.exp(-k*dt));
export const hyp=Math.hypot;
export const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const irand=(a,b)=>Math.floor(rand(a,b+1));
export const pick=a=>a[Math.floor(Math.random()*a.length)];
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const H=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
// Értékzaj; per>0 esetén csempézhető
export function noise(x,y,per=0){
  const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const m=per?a=>((a%per)+per)%per:a=>a;
  const a=H(m(xi),m(yi)),b=H(m(xi+1),m(yi)),c=H(m(xi),m(yi+1)),d=H(m(xi+1),m(yi+1));
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
export function fbm(x,y,o=4,per=0){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*noise(x,y,per);n+=a;a*=.5;x*=2;y*=2;per*=2}return s/n}
export const hash2=H;
