// Reads the log: history per exercise, suggestions, weekly totals.
import {evaluate} from './levels.js';
import {addDays} from './dates.js';
const byDate=(a,b)=>a.date<b.date?-1:a.date>b.date?1:0;

export function historyOf(s,ex){
  return [...s.logs].sort(byDate).flatMap(l=>(l.items||[]).filter(i=>i.ex===ex&&(i.sets.length||i.pain)).map(i=>({
    date:l.date,step:i.step,sets:i.sets,planned:i.planned,rir:i.rir??null,pain:i.pain||0,light:l.light||'green',reentry:!!l.reentry,sleep:s.sleep[l.date]?.hours??null})));
}
export const levelOf=(s,x)=>Math.max(0,Math.min(x.steps.length-1,s.levels[x.id]??x.start??0));

export function suggestions(s,map){
  const seen=new Set(s.logs.flatMap(l=>(l.items||[]).map(i=>i.ex))),out=[];
  for(const id of seen){
    const x=map[id];if(!x||s.stopped.includes(id))continue;
    const h=historyOf(s,id);if(!h.length)continue;
    const last=h[h.length-1].date;if(s.waited[id]===last)continue;
    const r=evaluate(x,levelOf(s,x),h);
    if(r.move!=='stay')out.push({ex:id,last,...r});
  }
  return out;
}
export function weekSummary(s,monday){
  const end=addDays(monday,7),w=s.logs.filter(l=>l.date>=monday&&l.date<end);
  const main=w.filter(l=>l.kind==='program').length;
  return {main,other:w.length-main,minutes:w.reduce((a,l)=>a+(l.minutes||0),0)};
}
export function drops(s,map,today){
  const from=addDays(today,-7);
  return [...new Set(s.logs.flatMap(l=>(l.items||[]).map(i=>i.ex)))].filter(id=>{
    if(!map[id])return false;const h=historyOf(s,id);
    return h.length&&h[h.length-1].date>=from&&evaluate(map[id],levelOf(s,map[id]),h).move==='down'}).length;
}
export const tired=(s,today)=>Object.entries(s.checks).filter(([d,c])=>d>addDays(today,-7)&&d<=today&&['orange','red'].includes(c.light)).length;
