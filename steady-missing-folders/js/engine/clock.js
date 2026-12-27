// Works out which program week it is, with breaks frozen out.
import {addDays,diffDays,mondayOf} from './dates.js';
export const reentryWeeks=days=>days<=7?0:days<=21?1:2;

export function clock(active,today){
  const total=active.weeks,start=mondayOf(active.start),limit=mondayOf(today);
  const breaks=active.breaks.map(b=>({...b,end:b.to||addDays(today,1)}));
  const open=breaks.some(b=>b.from<=today&&today<b.end);
  let mon=start,n=0,re=0,cur=null,retest=false;
  const used=new Set();
  for(let guard=0;guard<600&&(n<total||mon<=limit);guard++,mon=addDays(mon,7)){
    const next=addDays(mon,7);let away=0;
    breaks.forEach((b,i)=>{
      const f=b.from>mon?b.from:mon,t=b.end<next?b.end:next;
      if(t>f)away+=diffDays(f,t);
      if(b.to&&b.to<next&&!used.has(i)){used.add(i);if(!b.skipReentry){const d=diffDays(b.from,b.to);re=Math.max(re,reentryWeeks(d));if(d>21&&b.to<=today)retest=true}}
    });
    let kind;
    if(away>=4)kind='break';else if(re>0){kind='reentry';re--}else{kind='program';n++}
    if(mon===limit)cur={kind,week:n};
  }
  const end=addDays(mon,-1),phase=w=>Math.min(3,Math.max(1,Math.ceil(w/4)));
  if(today<active.start)return {status:'before',week:1,phase:1,end,retest:false};
  const w=cur?cur.week:n;
  if(open)return {status:'paused',week:Math.max(1,Math.min(total,w+(cur&&cur.kind==='program'?0:1))),phase:phase(w),end,retest:false};
  if(cur&&cur.kind!=='program'){const wk=Math.min(total,w+1);return {status:'reentry',week:wk,phase:phase(wk),end,retest}}
  if(w>total||today>end)return {status:'finished',week:total,phase:3,end,retest:false};
  return {status:'running',week:w,phase:phase(w),end,retest:false};
}

export function undeclaredGap(active,lastDate,today){
  const from=addDays(lastDate,1);let days=diffDays(from,today);
  for(const b of active.breaks){const f=b.from>from?b.from:from,t=(b.to||today)<today?b.to:today;if(t>f)days-=diffDays(f,t)}
  return days>=8?{from,days}:null;
}
