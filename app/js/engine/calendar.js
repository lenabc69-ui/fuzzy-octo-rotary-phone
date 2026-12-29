// The year at a glance: what was done, and what the program still plans. A session that did not happen is never marked.
import {addDays,mondayOf,weekday,MONTH_NAMES} from './dates.js';
import {clock} from './clock.js';
import {weekView,programOf,activeOf,plannedOn} from './today.js';
import {easyById} from '../content/easy.js';

export const monthsOf=year=>MONTH_NAMES.map((name,i)=>{
  const id=`${year}-${String(i+1).padStart(2,'0')}`,first=id+'-01',days=[];
  for(let d=first;d.slice(0,7)===id;d=addDays(d,1))days.push(d);
  return {id,name,lead:weekday(first),days};
});
// {date: {logs:[...], plan:{id,name} or null}}, only for days that hold something.
export function yearDays(s,today,year){
  const out={},at=d=>out[d]||(out[d]={logs:[],plan:null}),mine=d=>d.slice(0,4)===String(year);
  for(const l of s.logs)if(mine(l.date))at(l.date).logs.push(l);
  for(const x of s.planned||[])if(mine(x.date)&&x.date>=today){const l=plannedOn(s,x.date).filter(q=>!q.done);if(l.length)at(x.date).planned=l}
  const p=programOf(s);if(!p)return out;
  const last=clock(activeOf(s),today).end,from=s.active.start>today?s.active.start:today;
  for(let mon=mondayOf(from);mon<=last&&mon<=`${year}-12-31`;mon=addDays(mon,7)){
    if(addDays(mon,6)<`${year}-01-01`)continue;
    for(const d of weekView(s,today,mon).days){
      if(d.date<today||!mine(d.date))continue;
      if(d.main){if(!d.done)at(d.date).plan={id:d.main,name:p.sessions.find(x=>x.id===d.main).name}}
      else if(d.easy&&!d.extraDone)at(d.date).plan={id:d.extra,name:easyById(d.extra).name,easy:true};
    }
  }
  return out;
}
export function yearsOf(s,today){
  const y=d=>Number(d.slice(0,4)),now=y(today),end=programOf(s)?y(clock(activeOf(s),today).end):now;
  return [Math.min(now,...s.logs.map(l=>y(l.date))),Math.max(now,end)];
}
