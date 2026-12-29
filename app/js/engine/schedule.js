// Places sessions in the week within the program's own rules.
import {addDays,diffDays} from './dates.js';

export function allowed(list,rules){
  const s=[...list].sort((a,b)=>a.date<b.date?-1:1);let row=1;
  for(let i=1;i<s.length;i++){
    const gap=diffDays(s[i-1].date,s[i].date);
    if(gap===0)return false;
    if(gap===1){
      if((rules.apart||[]).some(p=>p.includes(s[i].id)&&p.includes(s[i-1].id)&&s[i].id!==s[i-1].id))return false;
      if(++row>(rules.maxRow||7))return false;
    }else row=1;
  }
  return true;
}

export function planWeek({monday,today,sessions,extras=[],moves={},done=[],prior=[],rules={},only=null}){
  const days=Array.from({length:7},(_,i)=>({date:addDays(monday,i),main:null,extra:null,done:false,extraDone:false,easy:false}));
  const idx=d=>diffDays(monday,d),from=Math.max(0,idx(today));
  const want=x=>moves[x.id]??x.day;
  const mainIds=new Set(sessions.map(s=>s.id));
  const doneMain=done.filter(d=>mainIds.has(d.id)),fixed=[...prior,...doneMain];
  for(const d of doneMain){const i=idx(d.date);if(i>=0&&i<7){days[i].main=d.id;days[i].done=true}}
  const left=sessions.filter(s=>!doneMain.some(d=>d.id===s.id));
  const taken=new Set(doneMain.map(d=>d.date));
  let best={cost:Infinity,pick:[]};
  (function go(i,pick,cost){
    if(cost>=best.cost)return;
    if(i===left.length){
      const placed=pick.map((d,k)=>d==null?null:{id:left[k].id,date:addDays(monday,d)}).filter(Boolean);
      // sessions already done are facts: only judge what is still to be planned
      const near=placed.length?fixed:[];
      if(allowedNew(placed,near,rules))best={cost,pick:[...pick]};
      return;
    }
    const w=want(left[i]);
    const opts=[];for(let d=from;d<7;d++)if((!only||only.has(d))&&!taken.has(addDays(monday,d))&&!pick.includes(d))opts.push(d);
    opts.sort((a,b)=>Math.abs(a-w)-Math.abs(b-w));
    for(const d of opts)go(i+1,[...pick,d],cost+Math.abs(d-w));
    go(i+1,[...pick,null],cost+100);
  })(0,[],0);
  const dropped=[];
  best.pick.forEach((d,k)=>{if(d==null)dropped.push(left[k].id);else days[d].main=left[k].id});
  for(const x of extras){
    const f=done.find(d=>d.id===x.id);
    if(f){const i=idx(f.date);if(i>=0&&i<7){days[i].extra=x.id;days[i].extraDone=true;days[i].easy=!!x.easy&&!days[i].main}continue}
    const w=want(x);
    const free=days.map((d,i)=>i).filter(i=>i>=from&&(!only||only.has(i))&&!days[i].main&&!days[i].extra).sort((a,b)=>Math.abs(a-w)-Math.abs(b-w));
    if(free.length){days[free[0]].extra=x.id;days[free[0]].easy=!!x.easy}
  }
  return {days,dropped};
}

function allowedNew(placed,fixed,rules){
  if(!placed.length)return true;
  if(allowed([...fixed,...placed],rules))return true;
  // If past days already broke a rule, accept a plan that adds no new breach.
  if(allowed(fixed,rules))return false;
  return placed.every(p=>allowed([...fixed.filter(f=>Math.abs(diffDays(f.date,p.date))<=1),...placed],rules));
}
