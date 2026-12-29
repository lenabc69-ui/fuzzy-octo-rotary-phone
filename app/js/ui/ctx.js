// Shared by all screens: the saved data, today's date, and building sessions.
import {createStore} from '../store.js';
import {exerciseMap} from '../content/exercises.js';
import {TESTS} from '../content/tests.js';
import {isoToday,addDays} from '../engine/dates.js';
import {historyOf,levelOf} from '../engine/insight.js';
import {buildSession,gentleSession,estimate} from '../engine/session.js';
import {weekView,easeNow,programOf,aboutOf} from '../engine/today.js';
import {levelName} from '../engine/levels.js';
import {waitFor} from '../engine/wait.js';
import {personal} from '../engine/adapt.js';
import {html} from './dom.js';

let box,blocked=false;try{box=window.localStorage;box.getItem('x')}catch{blocked=true;const m={};box={getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v},removeItem:k=>delete m[k]}}
export const store=createStore(box);
store.blocked=blocked;
export const S=()=>store.get();
export const save=f=>store.update(f);
// ?day=2027-01-20 opens the app as if it were that day. Only for trying things out.
const fake=new URLSearchParams(location.search).get('day');
export const today=()=>/^\d{4}-\d{2}-\d{2}$/.test(fake||'')?fake:isoToday();
export const hour=()=>new Date().getHours();
export const late=()=>hour()>=20||hour()<4;
export const map=()=>exerciseMap(S().exercises);
export const ui={};
let draw=()=>{};export const setDraw=f=>{draw=f};export const redraw=()=>draw();
export const go=h=>{if(location.hash===h)draw();else location.hash=h};

export const phaseNow=()=>{const v=weekView(S(),today());return v?v.clock.phase:1};
export const levelText=(x,step)=>levelName(x,step,phaseNow());
export function build(ref,{version=30,light='green'}={}){
  const s=S(),p=programOf(s);if(ref==='gentle')return gentleSession(p||{gentle:[]});
  const v=weekView(s,today()),test=v&&v.tests[ref];
  const o={version,light,week:v?v.weekOf[ref]??v.clock.week:5,about:p.levels?aboutOf(s):null,ease:easeNow(s,today()),levels:s.levels,map:map(),swaps:s.swaps,stopped:s.stopped,history:id=>historyOf(s,id)};
  const b=buildSession(p,ref,o);if(!b)return null;if(p.disc)b.disc=p.disc;if(p.levels){b.level=o.about.level;if(p.disc!=='running')b.items=personal(b.items,s,b.level)}
  if(test){
    const warm=b.items.filter(i=>i.t==='timed').slice(0,version===30?5:4);
    return {...b,name:test==='T1'?'Test day 1: upper body and skills':'Test day 2: legs, core and mobility',version:30,test,items:[...warm,...TESTS.filter(t=>t.day===Number(test[1])).map(t=>({t:'test',...t}))]};
  }
  if(late()&&version===10)b.items.push({t:'timed',title:'Slow breathing',sec:60,pose:'savasana',note:'Long breaths out, to wind down.'});
  return b;
}
// A workout of your own is one session without a program around it.
export const buildWorkout=w=>{const s=S();return buildSession({sessions:[w],custom:true},w.id,{version:30,light:'green',week:5,levels:s.levels,map:map(),swaps:{},stopped:s.stopped,history:id=>historyOf(s,id)})};
export const waitOf=disc=>waitFor(S().settings,disc);
export const minutesOf=(b,disc)=>b.test?30:Math.round(estimate(b,waitOf(disc))/60);
export const range=(i,unit=i.unit)=>`${i.lo}${i.hi>i.lo?`–${i.hi}`:''}${unit==='s'?' s':' reps'}${i.side?' each side':''}`;
export const gear=(x,step)=>[...new Set([...(x.eq||[]),...(x.steps[step]?.eq||[])])];
export const stepOf=x=>levelOf(S(),x);
export const newId=()=>`${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
export {html,addDays};
