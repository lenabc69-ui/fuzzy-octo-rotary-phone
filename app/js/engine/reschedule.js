// Rebuilds a week from the days someone can train. It proposes; the person chooses.
import {addDays,diffDays} from './dates.js';
import {clock} from './clock.js';
import {loadOf,overlap,sharedOf} from './load.js';
import {weekView,activeOf,programOf,itemsFor} from './today.js';

const apartPair=(rules,a,b)=>(rules.apart||[]).some(p=>a!==b&&p.includes(a)&&p.includes(b));
// The best day for each session. items: [{id,load,test,day}] in the program's order. Returns {id: day}.
export function arrange({items,days,fixed=[],rules={},extra=[]}){
  const base=[...fixed,...extra.map(x=>({...x,id:null}))];let best={cost:Infinity,pick:[]};
  const judge=placed=>{
    const all=[...base,...placed].sort((a,b)=>a.date<b.date?-1:1);let c=0;
    for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
      const gap=diffDays(all[i].date,all[j].date);if(gap>1)break;
      if(gap===0&&all[i].id&&all[j].id)return Infinity;
      c+=overlap(all[i].load,all[j].load)+(gap===1&&all[i].id&&all[j].id?1+(apartPair(rules,all[i].id,all[j].id)?12:0):0);
    }
    return c;
  };
  (function go(i,pick,cost){
    if(cost>=best.cost)return;
    if(i===items.length){const c=cost+judge(pick);if(c<best.cost)best={cost:c,pick:[...pick]};return}
    const it=items[i];
    for(const d of days){
      if(pick.some(p=>p.date===d.date))continue;
      const turned=pick.filter(p=>p.date>d.date).length*3,short=d.min<30?(it.test?30:.2):0,far=it.day==null?0:Math.abs(it.day-d.at)*.1;
      go(i+1,[...pick,{id:it.id,date:d.date,load:it.load}],cost+turned+short+far);
    }
  })(0,[],0);
  return Object.fromEntries(best.pick.map(p=>[p.id,p.date]));
}
const subsets=(list,n)=>n<=0?[[]]:list.flatMap((x,i)=>subsets(list.slice(i+1),n-1).map(r=>[x,...r]));
// Test days first, then the sessions that together reach the most of the body, then the program's order.
function mostUseful(items,n){
  const score=l=>{const g={};for(const i of l)for(const k in i.load)g[k]=Math.max(g[k]||0,i.load[k]);return l.filter(i=>i.test).length*20+Object.values(g).reduce((a,b)=>a+b,0)};
  return subsets(items,n).reduce((a,b)=>score(b)>score(a)?b:a);
}
function notesOf(items,plan,fixed,days,rules){
  const out=[],all=[...fixed,...items.filter(i=>plan[i.id]).map(i=>({...i,date:plan[i.id]}))].sort((a,b)=>a.date<b.date?-1:1);
  let row=1,most=1;
  for(let i=1;i<all.length;i++){
    const next=diffDays(all[i-1].date,all[i].date)===1;row=next?row+1:1;most=Math.max(most,row);
    if(next&&apartPair(rules,all[i-1].id,all[i].id))out.push(`${all[i-1].id} and ${all[i].id} both load your wrists and shoulders, one day after the other. Stop a little earlier in the second.`);
  }
  if(most>(rules.maxRow||7))out.push(`${most} training days in a row. Keep the last one easy.`);
  for(const i of items)if(i.test&&plan[i.id]&&days.find(d=>d.date===plan[i.id]).min<30)out.push(`Session ${i.id} is a test day and needs about 30 minutes.`);
  return out;
}
export function options(s,today,monday,free,map){
  const p=programOf(s);if(!p)return null;
  const bare={...s,active:{...s.active,rebuilt:{...s.active.rebuilt}},moves:{...s.moves}};delete bare.active.rebuilt[monday];delete bare.moves[monday];
  const v=weekView(bare,today,monday);if(['paused','finished'].includes(v.clock.status))return null;
  const own=itemsFor(bare,today,monday),session=id=>p.sessions.find(x=>x.id===id),load=id=>loadOf(session(id),map);
  const done=v.days.filter(d=>d.done).map(d=>({id:d.main,date:d.date,load:load(d.main)}));
  const before=s.logs.filter(l=>l.kind==='program'&&(!l.program||l.program===p.id)&&session(l.ref)&&l.date>=addDays(monday,-2)&&l.date<monday).map(l=>({id:l.ref,date:l.date,load:load(l.ref)}));
  const items=own.filter(i=>!done.some(d=>d.id===i.id)).map(i=>({...i,load:load(i.id),test:v.tests[i.id]||null}));
  const days=free.filter(d=>d.date>=today&&d.date>=s.active.start&&d.date>=monday&&d.date<addDays(monday,7)&&!done.some(x=>x.date===d.date)).map(d=>({...d,at:diffDays(monday,d.date)})).sort((a,b)=>a.date<b.date?-1:1);
  const extra=(s.planned||[]).filter(x=>x.date>=monday&&x.date<addDays(monday,7)).map(x=>({date:x.date,load:x.load||{}})),fixed=[...before,...done],rules=p.rules||{};
  const make=(mode,keep)=>{
    const plan=arrange({items:keep,days,fixed,rules,extra}),left=items.filter(i=>!keep.includes(i)).map(i=>i.id);
    const rebuilt={plan:Object.fromEntries(Object.entries(plan).map(([id,d])=>[id,diffDays(monday,d)])),free:days.map(d=>({at:d.at,min:d.min})),carry:mode==='carry'?left:[],skip:mode==='carry'?[]:left,per:own.length||1};
    const active=activeOf({...s,active:{...s.active,rebuilt:{...s.active.rebuilt,[monday]:rebuilt}}});
    return {mode,rebuilt,left,end:clock(active,today).end,notes:notesOf(keep,plan,fixed,days,rules),
      items:keep.map(i=>({id:i.id,name:session(i.id).name,week:i.week,test:i.test,date:plan[i.id],min:days.find(d=>d.date===plan[i.id])?.min})).sort((a,b)=>a.date<b.date?-1:1)};
  };
  const back=v.clock.status==='reentry',n=days.length;
  const list=items.length<=n?[make('fits',items)]:[...(back?[]:[make('carry',items.slice(0,n))]),make('keep',mostUseful(items,n))];
  return {options:list,done,back};
}
export function applyWeek(s,monday,option){s.active.rebuilt={...s.active.rebuilt,[monday]:option.rebuilt};delete s.moves[monday]}
export function resetWeek(s,monday){if(s.active.rebuilt)delete s.active.rebuilt[monday];delete s.moves[monday]}

// A workout put on a day next to a session for the same muscles: say so, and name a freer day.
export function clash(s,today,item,map){
  const p=programOf(s);if(!p)return null;
  const near=date=>[-1,0,1].flatMap(k=>{const d=addDays(date,k),v=weekView(s,today,addDays(d,-((diffDays('2024-01-01',d)%7)+7)%7));const x=v.days.find(q=>q.date===d);return x&&x.main?[{id:x.main,date:d,shared:sharedOf(item.load,loadOf(p.sessions.find(q=>q.id===x.main),map))}]:[]}).filter(x=>x.shared.length);
  const hit=near(item.date);if(!hit.length)return null;
  const monday=addDays(item.date,-(((diffDays('2024-01-01',item.date)%7)+7)%7));
  const better=[1,2,3,4,5,6,-1,-2,-3,-4,-5,-6].map(k=>addDays(item.date,k)).find(d=>d>=today&&d>=monday&&d<addDays(monday,7)&&!near(d).length)||null;
  return {with:hit[0].id,date:hit[0].date,shared:hit[0].shared,better};
}
