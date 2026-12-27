// The figure showing an exercise: it moves for movements, and only breathes for holds.
import {html,fig} from './dom.js';
import {S} from './ctx.js';
import {motionOf,framesOf} from '../engine/motion.js';

// Your choice in Settings counts. Until you choose, the phone's own "less movement" setting decides.
export const movesOn=()=>S().settings.moves??!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const r=n=>Math.round(n*10)/10,put=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};
let film=null,on=false; // what is playing now: its name, drawings, length and start

function step(t){
  const g=document.querySelector('#app .fig.moving');if(!g||!film||g.dataset.film!==film.id){on=false;return}
  film.from??=t;
  const L=film.list,at=((t-film.from)/1000%film.sec)/film.sec*(L.length-1),i=Math.min(L.length-2,Math.floor(at)),q=at-i,a=L[i],b=L[i+1],mix=(x,y)=>r(x+(y-x)*q);
  for(const k of ['p','l'])g.querySelectorAll(k==='p'?'.p':'.b').forEach((e,n)=>put(e,'points',a[k][n].map((v,j)=>mix(v,b[k][n][j])).join(' ')));
  g.querySelectorAll('.o').forEach((e,n)=>{put(e,'cx',String(mix(a.c[n][0],b.c[n][0])));put(e,'cy',String(mix(a.c[n][1],b.c[n][1])))});
  const h=g.querySelector('.hd');put(h,'cx',String(mix(a.h[0],b.h[0])));put(h,'cy',String(mix(a.h[1],b.h[1])));
  requestAnimationFrame(step);
}
export function moving(pose,name,{counted=false,play=true}={}){
  if(!play||!movesOn())return fig(pose);
  const key=motionOf(name,pose,counted),id=`${key||'hold'}/${pose}`;
  if(film?.id!==id)film={id,...framesOf(key,pose)};
  const a=film.list[0],top=Math.min(-8,Math.floor(Math.min(...film.list.map(x=>x.h[1]))-9)),lines=(q,cls)=>a[q].map(l=>html`<polyline class="${cls}" points="${l.map(r).join(' ')}"/>`);
  if(!on){on=true;requestAnimationFrame(step)}
  return html`<svg class="fig moving" data-film="${id}" viewBox="0 ${top} 120 ${80-top}" aria-hidden="true"><path class="f" d="M4 76H116"/>${lines('p','p')}${lines('l','b')}${a.c.map(c=>html`<circle class="o" cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`)}<circle class="hd" cx="${r(a.h[0])}" cy="${r(a.h[1])}" r="7"/></svg>`;
}
