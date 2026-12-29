// Learns from what was really done. More or fewer reps than planned become a suggestion for next time; nothing changes without a yes.
// The rule for more: two reps above the plan. A little more reps first, then a little more weight, then a harder movement.
import {DISCIPLINES} from '../content/workouts.js';
import {compose,workoutById} from './compose.js';
import {perRep,base,heavy,keyOf,kgFor,clampKg,KG} from './weight.js';
const TOP=4,MORE=15; // the furthest an amount moves from the plan, in reps and in seconds
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mean=l=>l.reduce((a,n)=>a+n,0)/l.length;
const each=perRep;
const roof=i=>Math.max(3,Math.floor((i.clock?45:60)/each(i)));

// The steps of a workout with your own amounts and weights in them.
export function personal(items,s,level){
  return items.map(i=>{
    if(!i.main)return i;const t=base(i.title),d=s.tuned?.[t]||{},o={...i};
    if(level&&heavy(t))o.kg=kgFor(s.kg,keyOf(t),level);
    if(i.reps&&d.reps){const n=clamp(i.reps+d.reps,3,Math.max(i.reps,roof(i)));if(n!==i.reps){const sec=Math.round(n*each(i));o.reps=n;if(i.clock)o.work=sec;else o.sec=Math.max(10,sec);o.own=true}}
    else if(!i.reps&&!i.fixed&&i.sec<=60&&d.sec){const n=clamp(i.sec+d.sec,10,60);if(n!==i.sec){o.sec=n;o.own=true}}
    return o;
  });
}

// One line for each movement that went differently from the plan.
function rowOf(x,effort,s,easyDay){
  const n=x.n.filter(v=>v>0);if(!n.length)return null;
  const low=Math.min(...n),avg=mean(n),d=s.tuned?.[x.title]||{},r={title:x.title,plan:x.plan,did:n,unit:x.unit};
  if(x.unit==='s'){
    if(x.plan>60&&effort!==3)return null;
    const now=d.sec||0;
    if(avg<=x.plan*.75&&effort!==3)return {...r,dir:'down',field:'sec',from:x.plan,to:Math.max(10,x.plan-(avg<=x.plan*.5?10:5))};
    if(effort===3&&low>=x.plan&&!x.fixed&&!easyDay)return x.plan>=60||now>=MORE?{...r,dir:'top'}:{...r,dir:'up',field:'sec',from:x.plan,to:Math.min(60,x.plan+5)};
    return null;
  }
  const over=avg>=x.plan+2&&low>=x.plan,exact=effort===3&&low>=x.plan;
  if((over&&effort!==8||exact)&&!easyDay){
    if(x.kg&&(d.reps||0)>=2&&x.kg<KG[1])return {...r,dir:'up',field:'kg',from:x.kg,to:clampKg(x.kg+Math.max(1,Math.round(x.kg*.1)))};
    const step=Math.min(2,TOP-(d.reps||0),(x.cap||99)-x.plan);
    return step<1?{...r,dir:'top'}:{...r,dir:'up',field:'reps',from:x.plan,to:x.plan+step};
  }
  if(avg<=x.plan-Math.max(1,x.plan*.15)&&effort!==3){
    if(x.kg&&x.kg>KG[0]&&(d.reps||0)<=0)return {...r,dir:'down',field:'kg',from:x.kg,to:clampKg(x.kg-Math.max(1,Math.round(x.kg*.1)),x.kg)};
    const to=Math.max(3,Math.round(avg),x.plan-TOP);return to<x.plan?{...r,dir:'down',field:'reps',from:x.plan,to}:null;
  }
  return null;
}
// A movement can come with several amounts. It gives one line, and only when all of them point the same way.
function rowsOf(log,s,easyDay){
  const by=new Map;for(const x of log.did)by.set(x.title+x.unit,[...(by.get(x.title+x.unit)||[]),x]);
  return [...by.values()].map(l=>{const r=l.map(x=>rowOf(x,log.effort??null,s,easyDay));if(r.some(x=>!x||x.dir!==r[0].dir))return null;return r[l.reduce((b,x,k)=>x.n.length>l[b].n.length?k:b,0)]}).filter(Boolean);
}
// The workout to go to next: the same one a level up, or one of the interval styles once there is no harder level.
export function nextWorkout(id,dir){
  const w=workoutById(id);if(!w||!w.theme)return null;
  const same=l=>l>=1&&l<=3?compose(w.disc,w.theme,l,w.min):null;
  if(dir<0)return same(w.level-1);
  const up=same(w.level+1);if(up)return up;
  const styles=DISCIPLINES.find(d=>d.id===w.disc).themes.filter(t=>t.format&&t.id!==w.theme).sort((a,b)=>['circuit','emom','tabata'].indexOf(a.format)-['circuit','emom','tabata'].indexOf(b.format));
  for(const min of [w.min,30,20])for(const t of styles){const x=compose(w.disc,t.id,2,min);if(x&&min<=w.min)return x}
  const i=[10,20,30,45].indexOf(w.min);return i>=0&&i<3?compose(w.disc,w.theme,w.level,[20,30,45][i]):null;
}
export function review(log,s){
  if(!log.did?.length||log.settled)return null;
  const easyDay=log.light&&log.light!=='green'||log.reentry,all=rowsOf(log,s,easyDay);
  const ups=all.filter(r=>r.dir!=='down').length,downs=all.length-ups,half=new Set(log.did.map(x=>x.title)).size/2;
  const rows=log.sport==='running'?[]:all.filter(r=>r.dir!=='top').slice(0,6);
  const dir=ups>=Math.max(2,half)&&!downs?1:downs>=Math.max(2,half)&&log.effort===8?-1:0,to=dir&&log.from?nextWorkout(log.from,dir):null;
  return rows.length||to?{rows,next:to&&{id:to.id,name:to.name,level:to.level,min:to.min,format:to.format||null,dir}}:null;
}
// Your yes: remembered for this movement, wherever it comes back.
export function keep(s,rows,level){
  for(const r of rows){
    const d={...(s.tuned[r.title]||{})};
    if(r.field==='kg'){const k=keyOf(r.title);if(level&&k)s.kg[k]={...(s.kg[k]||{}),[level]:r.to};delete d.reps}
    else d[r.field]=clamp((d[r.field]||0)+r.to-r.from,r.field==='reps'?-TOP:-MORE,r.field==='reps'?TOP:MORE);
    for(const f of ['reps','sec'])if(!d[f])delete d[f];
    if(Object.keys(d).length)s.tuned[r.title]=d;else delete s.tuned[r.title];
  }
}
// In a workout of your own the plan itself changes.
export function rewrite(blocks,rows){
  for(const b of blocks)if(!['warm','cool'].includes(b.kind))for(const i of b.items||[]){
    const r=!i.ex&&rows.find(x=>x.title===base(i.title)&&(x.field==='kg'||(x.field==='reps'?i.reps:!i.reps&&i.sec)===x.from));if(!r)continue;
    if(r.field==='kg')i.kg=r.to;else if(r.field==='reps'&&i.reps){if(!i.clock)i.sec=Math.max(5,Math.round(i.sec/i.reps*r.to));i.reps=r.to}else if(r.field==='sec'&&!i.reps)i.sec=r.to;
  }
}
