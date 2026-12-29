// The figure showing an exercise: it moves for movements, and only breathes for holds.
import {html,fig,figure,bringToLife} from './dom.js';
import {S} from './ctx.js';
import {smooth} from './going.js';
import {motionOf,framesOf} from '../engine/motion.js';
import {rig,shapes,weights} from '../engine/body.js';

// Your choice in Settings counts. Until you choose, the phone's own "less movement" setting decides.
export const movesOn=()=>S().settings.moves??!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const r=n=>Math.round(n*10)/10,put=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};
const films=new Map();let on=false; // every movement drawn so far: its drawings, moments, length and start

function step(t){
  const all=document.querySelectorAll('#app .fig.moving');if(!all.length){on=false;return}
  for(const g of all){const film=films.get(g.dataset.film);if(film)draw(g,film,t)}
  requestAnimationFrame(step);
}
function draw(g,film,t){
  film.from??=t;
  const at=(t-film.from)/1000%film.sec/film.sec,T=film.t;let i=film.i||0;if(at<T[i])i=0;while(i<T.length-2&&at>=T[i+1])i++;film.i=i;
  const q=T[i+1]>T[i]?(at-T[i])/(T[i+1]-T[i]):0,a=film.list[i],b=film.list[i+1],mix=(x,y)=>x+(y-x)*q,all=k=>a[k].map((v,n)=>v.map((w,j)=>mix(w,b[k][n][j])));
  const now={h:[mix(a.h[0],b.h[0]),mix(a.h[1],b.h[1])],l:all('l'),p:all('p'),c:all('c')};
  g.querySelectorAll('.p').forEach((e,n)=>put(e,'points',now.p[n].map(r).join(' ')));
  const S=shapes(film.rig,now);g.querySelectorAll('.b').forEach((e,n)=>put(e,'d',S[n][1]));
  const W=weights(film.rig,now,film.tool);g.querySelectorAll('.o').forEach((e,n)=>put(e,'transform',W[n][1]));
}
function show(pose,name,counted,cls){
  const key=motionOf(name,pose,counted),slow=key&&/^slow/i.test(name||''),id=`${key||'hold'}/${pose}${slow?'/slow':''}`;
  let film=films.get(id);
  if(!film){film={id,...framesOf(key,pose)};if(slow)film.sec*=1.5;film.rig=rig(film.list[0],film);
    film.top=Math.min(-8,Math.floor(Math.min(...film.list.map(x=>Math.min(x.h[1]-9,...x.c.map(c=>c[1]-c[2]*1.7))))));films.set(id,film)}
  if(!on){on=true;requestAnimationFrame(step)}
  return figure(film.list[0],film.rig,{cls:`moving ${cls}`,film:id,top:film.top,tool:film.tool});
}
export const moving=(pose,name,{counted=false,play=true}={})=>!play||!movesOn()?fig(pose):show(pose,name,counted,'');
// In the landscape the figure does what its drawing shows. It rests with the rest of the scene.
const scenic=(pose,cls)=>smooth()?show(pose,'',true,cls):fig(pose,cls);scenic.on=smooth;
bringToLife(scenic);
