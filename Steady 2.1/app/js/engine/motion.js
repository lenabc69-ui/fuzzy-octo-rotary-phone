// Turns key drawings into a smooth movement.
import {POSES} from '../content/poses.js';
import {MOTIONS,NAMES,BY_POSE} from '../content/motions.js';
const STEPS=6,TAU=2*Math.PI,far=(a,b,c,d)=>Math.hypot(c-a,d-b);

// Which movement belongs to a name. null means a hold.
export function motionOf(name,pose,counted=false){
  const n=String(name||'').replace(/, (left|right)$/,''),m=NAMES.find(([r])=>r.test(n));
  return m?m[1]:counted&&Object.hasOwn(BY_POSE,pose)?BY_POSE[pose]:null;
}
const line=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// Joints turn, so limbs keep their length on the way. A hand or foot that stays on its spot stays there.
export function between(a,b,t){
  const o=line(a.slice(0,2),b.slice(0,2),t);
  for(let i=2;i<a.length;i+=2){
    const A=Math.atan2(a[i+1]-a[i-1],a[i]-a[i-2]),B=Math.atan2(b[i+1]-b[i-1],b[i]-b[i-2]);let d=(B-A)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;
    const g=A+d*t,l=far(a[i-2],a[i-1],a[i],a[i+1])*(1-t)+far(b[i-2],b[i-1],b[i],b[i+1])*t;o.push(o[i-2]+Math.cos(g)*l,o[i-1]+Math.sin(g)*l);
  }
  const n=a.length;
  for(let k=2;k<n;k+=2)if(far(a[k],a[k+1],b[k],b[k+1])<1.5){ // planted: spread what is off over the joints before it
    let from=0;for(let j=2;j<k;j+=2)if(far(a[j],a[j+1],b[j],b[j+1])<1.5)from=j;
    const w=line(a.slice(k,k+2),b.slice(k,k+2),t),ex=w[0]-o[k],ey=w[1]-o[k+1];
    for(let j=from+2;j<n;j+=2){const q=Math.min(1,(j-from)/(k-from));o[j]+=ex*q;o[j+1]+=ey*q}
  }
  return o;
}
const full=(x,p)=>({h:x.h,l:x.l,c:x.c||[],p:x.p||p||[]});
// Every drawing of one round, ready to play again and again.
export function framesOf(key,pose){
  const base=POSES[pose]||POSES.mountain,m=key&&MOTIONS[key];
  if(!m){const up=(y,k)=>76-(76-y)*k,b=full(base),big={...b,h:[b.h[0],up(b.h[1],1.025)],l:b.l.map(a=>a.map((v,i)=>i%2?up(v,1.025):v))};return {sec:4.4,list:round([b,big])}}
  const things=(m.f.find(x=>x.p)||base).p,own=m.f.map(x=>full(x,things)); // the chair or wall stands still
  return {sec:m.s*(m.loop?own.length:2*(own.length-1)),list:round(m.loop?[...own,own[0]]:own,m.loop)};
}
function round(k,loop){
  const out=[];
  for(let i=0;i<k.length-1;i++)for(let s=0;s<STEPS;s++){const t=(1-Math.cos(Math.PI*s/STEPS))/2,a=k[i],b=k[i+1],z=q=>a[q].map((v,j)=>between(v,b[q][j],t).map((n,k)=>k%2?Math.min(n,74):n));out.push({h:line(a.h,b.h,t),l:z('l'),p:z('p'),c:a.c.map((v,j)=>line(v,b.c[j],t))})}
  out.push(k[k.length-1]);
  return loop?out:[...out,...out.slice(0,-1).reverse()];
}
