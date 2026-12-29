// Works out which program week it is, with breaks frozen out.
import {addDays,diffDays,mondayOf} from './dates.js';
export const reentryWeeks=days=>days<=7?0:days<=21?1:2;

// Every week of the program from its start: {mon, kind, week}. Sessions moved on to the next week can add weeks at the end.
function walk(active,today){
  const total=active.weeks,start=mondayOf(active.start),limit=mondayOf(today);
  const breaks=active.breaks.map(b=>({...b,end:b.to||addDays(today,1)}));
  const open=breaks.some(b=>b.from<=today&&today<b.end);
  let mon=start,n=0,re=0,cur=null,retest=false,debt=0,per=1,last=null;const weeks=[];
  const used=new Set();
  for(let guard=0;guard<600&&(n<total||debt>0||mon<=limit);guard++,mon=addDays(mon,7)){
    const next=addDays(mon,7);let away=0;
    breaks.forEach((b,i)=>{
      const f=b.from>mon?b.from:mon,t=b.end<next?b.end:next;
      if(t>f)away+=diffDays(f,t);
      if(b.to&&b.to<next&&!used.has(i)){used.add(i);if(!b.skipReentry){const d=diffDays(b.from,b.to);re=Math.max(re,reentryWeeks(d));if(d>21&&b.to<=today)retest=true}}
    });
    let kind;
    if(away>=4)kind='break';else if(re>0){kind='reentry';re--}else{
      kind='program';n++;const r=active.rebuilt&&active.rebuilt[mon];if(r)per=r.per||1;
      debt=(n>total?Math.max(0,debt-per):debt)+(r?r.carry.length:0);
      if(last==null&&n>=total&&!debt)last=n;
    }
    weeks.push({mon,kind,week:n});if(mon===limit)cur={kind,week:n};
  }
  return {weeks,mon,n,cur,open,retest,last};
}
export function clock(active,today){
  const total=active.weeks,{mon,n,cur,open,retest,last}=walk(active,today);
  const end=addDays(mon,-1),phase=w=>Math.min(3,Math.max(1,Math.ceil(Math.min(w,total)/4)));
  if(today<active.start)return {status:'before',week:1,phase:1,end,retest:false};
  const w=cur?cur.week:n;
  if(open)return {status:'paused',week:Math.max(1,Math.min(total,w+(cur&&cur.kind==='program'?0:1))),phase:phase(w),end,retest:false};
  if(cur&&cur.kind!=='program'){const wk=Math.min(total,w+1);return {status:'reentry',week:wk,phase:phase(wk),end,retest}}
  if(w>(last||total)||today>end)return {status:'finished',week:total,phase:3,end,retest:false};
  return {status:'running',week:Math.min(total,w),phase:phase(w),end,retest:false};
}

// The sessions of one week, each with the program week it belongs to. What was moved on comes first.
export function itemsOf(active,ids,monday){
  let back=[];
  for(const w of walk(active,monday).weeks){
    const program=w.kind==='program',n=program?w.week:w.week+1,pool=[...back,...(n<=active.weeks?ids.map(id=>({id,week:n})):[])],take=[],rest=[];
    for(const i of pool)(take.length<ids.length&&!take.some(x=>x.id===i.id)?take:rest).push(i);
    if(w.mon===monday)return take;
    if(program){const r=active.rebuilt&&active.rebuilt[w.mon];back=[...take.filter(i=>r&&r.carry.includes(i.id)),...rest]}
  }
  return [];
}
export function undeclaredGap(active,lastDate,today){
  const from=addDays(lastDate,1);let days=diffDays(from,today);
  for(const b of active.breaks){const f=b.from>from?b.from:from,t=(b.to||today)<today?b.to:today;if(t>f)days-=diffDays(f,t)}
  return days>=8?{from,days}:null;
}
