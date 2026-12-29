// Puts the pieces together: what this week looks like and what the app should ask.
import {addDays,diffDays,mondayOf} from './dates.js';
import {clock,itemsOf,undeclaredGap} from './clock.js';
import {planWeek} from './schedule.js';
import {lighterWeekSuggested} from './levels.js';
import {drops,tired} from './insight.js';
import {PROGRAMS,GENTLE} from '../content/programs.js';
import {EASY} from '../content/easy.js';

export const programsOf=s=>[...PROGRAMS,...s.programs];
// Someone in the middle of a program keeps the one they started, even after an update brought a new one.
export const programOf=s=>{const p=s.active&&programsOf(s).find(p=>p.id===s.active.programId);return p?p.legacy&&s.active.v!==3?p.legacy:p:null};
export const aboutOf=s=>({level:s.active?.level||s.about.level||2,bare:!!s.active?.bare,quiet:!!s.active?.quiet});
export const hasWork=x=>x.blocks.some(b=>['flow','straight','circuit','run'].includes(b.kind)&&b.items.length>0||b.items.some(i=>i.ex));
export const phaseOf=w=>Math.min(3,Math.max(1,Math.ceil(w/4)));
const mainLogs=s=>s.logs.filter(l=>l.kind==='program'&&l.date>=s.active.start);

// The running program. A session moved on to next week but done after all is no longer owed.
export function activeOf(s){
  const a=s.active;if(!a||!a.rebuilt)return a;
  const out={};for(const [mon,r] of Object.entries(a.rebuilt)){const end=addDays(mon,7);out[mon]={...r,carry:r.carry.filter(id=>!s.logs.some(l=>l.kind==='program'&&l.ref===id&&(!l.program||l.program===a.programId)&&l.date>=mon&&l.date<end))}}
  return {...a,rebuilt:out};
}
const readyOf=(s,p)=>p.sessions.filter(hasWork).slice(0,s.active.perWeek||7);
export const itemsFor=(s,today,monday)=>itemsOf(activeOf(s),readyOf(s,programOf(s)).map(x=>x.id),monday);
// What someone put on a day by themself: a workout, a video, an activity.
export const plannedOn=(s,date)=>(s.planned||[]).filter(x=>x.date===date).map(x=>({...x,done:s.logs.some(l=>l.date===date&&l.from&&(l.from===x.id||l.from===x.ref))}));
function testsFor(s,p,c,days,weekOf){
  const plan=p.testWeeks;if(!plan)return {};
  if(c.status==='reentry'){
    if(!c.retest)return {};
    const back=s.active.breaks.map(b=>b.to).filter(Boolean).sort().pop(),out={},next=days.filter(d=>d.main&&!d.done).map(d=>d.main);
    const has=d=>s.tests.some(t=>t.day===d&&t.date>=back);
    for(const n of [1,2])if(!has(n)&&next.length)out[next.shift()]='T'+n;
    return out;
  }
  return ['running','before'].includes(c.status)?Object.fromEntries(p.sessions.map(x=>[x.id,(plan[weekOf[x.id]??c.week]||{})[x.id]]).filter(x=>x[1])):{};
}
export function weekView(s,today,ofWeek){
  const p=programOf(s);if(!p)return null;
  const active=activeOf(s),now=clock(active,today);
  const monday=ofWeek||mondayOf(now.status==='before'?s.active.start:today),ref=monday>today?monday:today;
  const c=now.status==='before'&&monday<=mondayOf(s.active.start)?now:clock(active,ref),end=addDays(monday,7);
  const mine=l=>!l.program||l.program===p.id;
  const off=['paused','finished'].includes(c.status);
  const done=s.logs.filter(l=>['program','stretch'].includes(l.kind)&&l.ref&&mine(l)&&l.date>=monday&&l.date<end).map(l=>({id:l.ref,date:l.date}));
  const prior=s.logs.filter(l=>l.kind==='program'&&mine(l)&&l.date<monday&&l.date>=addDays(monday,-3)).map(l=>({id:l.ref,date:l.date}));
  const first=s.active.start>ref?s.active.start:ref;
  const ready=readyOf(s,p),base=p.extras||[];
  const more=Math.max(0,Math.min(7,s.active.perWeek||0)-ready.length);
  const extras=[...base,...EASY.filter(e=>!base.some(b=>b.id===e.id))].slice(0,Math.max(more,base.length)).map((e,i)=>({id:e.id,day:e.day,easy:i<more}));
  const rules={...p.rules};if(p.custom&&ready.length>5)rules.maxRow=7; // someone who built that many days wants them
  // Sessions that moved along from an earlier week take the usual days in their new order.
  const items=off?[]:itemsOf(active,ready.map(x=>x.id),monday),same=items.length===ready.length&&items.every((i,k)=>i.id===ready[k].id),usual=ready.map(x=>x.day).sort((a,b)=>a-b);
  const weekOf=Object.fromEntries(items.map(i=>[i.id,i.week])),r=!off&&active.rebuilt&&active.rebuilt[monday],isDone=id=>done.some(d=>d.id===id);
  let list=off?p.sessions.filter(x=>isDone(x.id)):same?ready:items.map((i,k)=>({...ready.find(x=>x.id===i.id),day:usual[k]})),moves=s.moves[monday],only=null;
  if(r){list=list.filter(x=>isDone(x.id)||!r.carry.includes(x.id)&&!r.skip.includes(x.id));only=new Set([...r.free.map(f=>f.at),...Object.values(moves||{})]);moves={...r.plan,...moves}}
  const v=planWeek({monday,today:first,sessions:list,extras:off?[]:extras,moves,done,prior,rules:r?{}:rules,only});
  v.days.forEach((d,i)=>{d.planned=plannedOn(s,d.date);const f=r&&r.free.find(x=>x.at===i);if(f&&d.main)d.min=f.min});
  return {...v,monday,clock:c,program:p,weekOf,rebuilt:!!r,tests:testsFor(s,p,c,v.days,weekOf)};
}
export function easeNow(s,today){
  return s.easeWeeks.includes(mondayOf(today))||!!s.active&&clock(activeOf(s),today).status==='reentry';
}
export function gapFor(s,today){
  if(!s.active||!['running','reentry'].includes(clock(activeOf(s),today).status))return null;
  const last=[addDays(s.active.start,-1),...mainLogs(s).map(l=>l.date),...s.active.breaks.map(b=>b.to&&addDays(b.to,-1)).filter(Boolean)].sort().pop();
  if(s.waited.gap===last)return null;
  const g=undeclaredGap(s.active,last,today);
  return g&&{...g,last};
}
export function sportWarning(logs,today,ref){
  if(!['A','C'].includes(ref))return null;
  return logs.filter(l=>l.kind==='sport'&&l.wrists&&l.effort>=7&&diffDays(l.date,today)>=0&&diffDays(l.date,today)<=1).pop()||null;
}
export const flowsSince=(s,date)=>s.logs.filter(l=>l.kind==='mobility'&&(!date||l.date>date)).length;
export function mobilityDue(s,today){
  const last=s.mobility.checks[s.mobility.checks.length-1];
  return !last||diffDays(last.date,today)>=28;
}
export function lighterHint(s,map,today){
  if(easeNow(s,today)||s.waited.ease===mondayOf(today))return false;
  return lighterWeekSuggested({drops:drops(s,map,today),tired:tired(s,today)});
}
// Programs made in the app
const slug=(name,list)=>{const base='p-'+(name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'program');let id=base,n=2;while(list.some(p=>p.id===id))id=`${base}-${n++}`;return id};
export const blankSession=(id,day)=>({id,name:`Session ${id}`,day,blocks:[{kind:'warm',items:[{title:'Easy movement',sec:90,pose:'fours',note:'Wrists, hips and shoulders.'},{title:'Deep squat',sec:45,pose:'squat',note:''}]},{kind:'straight',items:[]},{kind:'cool',items:[{title:'Slow breathing',sec:60,pose:'savasana',note:'Long breaths out.'}]}]});
export const blankProgram=(name,list)=>({id:slug(name,list),name,weeks:12,custom:true,about:'',phases:[],rules:{maxRow:3},extras:[],sessions:[blankSession('A',0)],gentle:GENTLE});
// A copy is written out in full: its usual week at that level, every round one after the other.
const spelled=(p,o)=>({...p,sessions:p.sessions.map(({at,load,...s})=>({...s,blocks:at?at(Math.min(6,p.weeks),o.level,o).map(plain):s.blocks}))});
const plain=b=>b.kind==='circuit'?{kind:'straight',items:Array.from({length:b.rounds},(_,k)=>[...b.items,...(b.rest&&k<b.rounds-1?[{title:'Rest',sec:b.rest,pose:'stand',note:`Round ${k+2} of ${b.rounds} is next.`}]:[])]).flat()}:b.kind==='run'?{...b,kind:'straight'}:b;
export function copyProgram(p0,list,o={level:2}){const p=p0.levels?spelled(p0,o):p0,c=JSON.parse(JSON.stringify(p));for(const k of ['legacy','levels','waves','checks','checkWeeks','guide','sources','levelText','jumps','bareOk','needs'])if(p0.levels)delete c[k];delete c.builtIn;c.name=`${p.name} (copy)`;c.id=slug(c.name,list);c.custom=true;return c}
// What a week of that many sessions is made of. Empty when the program covers it alone.
export function weekMix(p,per){
  const own=p.sessions.filter(hasWork).length,more=per-own;if(more<=0)return '';
  return `${own} program ${own===1?'session':'sessions'} and ${more} easy ${more===1?'one':'ones'}: stretching, mobility, yoga or a walk. Your muscles still get their rest.`;
}
