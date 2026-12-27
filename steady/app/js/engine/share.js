// One workout or program as a file. Reading one trusts nothing: only known fields are copied, everything else is dropped.
import {POSES} from '../content/poses.js';
import {EXERCISES} from '../content/exercises.js';
const KIND=/^(warm|warm2|flow|skill|super|finish|straight|cool)$/,BAD='This file is damaged, or was not made by Steady.';
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const no=()=>{throw new Error(BAD)};
const text=(v,max,need)=>{const t=typeof v==='string'?v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,max):'';if(need&&!t)no();return t};
const int=(v,a,b)=>Number.isFinite(v)?Math.max(a,Math.min(b,Math.round(v))):no();
const list=(v,max)=>Array.isArray(v)&&v.length<=max?v:no();
const lines=(v,n)=>Array.isArray(v)?v.slice(0,n).map(x=>text(x,200)).filter(Boolean):[];
const pose=p=>typeof p==='string'&&Object.hasOwn(POSES,p)?p:'mountain';

const session=(x,i,ids)=>{
  if(!isObj(x))no();
  return {id:'ABCDEFG'[i],name:text(x.name,60,true),day:int(x.day??0,0,6),blocks:list(x.blocks,20).map(b=>{
    if(!isObj(b)||!KIND.test(b.kind))no();
    return {kind:b.kind,items:list(b.items,120).map(o=>{
      if(!isObj(o))no();
      if(o.ex!=null){if(typeof o.ex!=='string'||!ids.has(o.ex))no();return {ex:ids.get(o.ex),sets:int(o.sets,1,10),rest:int(o.rest,0,300)}}
      return {title:text(o.title,80,true),sec:int(o.sec,5,1800),pose:pose(o.pose),note:text(o.note,200)};
    })};
  })};
};
const exercise=(e,id)=>{
  if(!isObj(e))no();
  const steps=list(e.steps,20).map(s=>{if(!isObj(s))no();const lo=int(s.lo,1,300);return {n:text(s.n,80,true),lo,hi:Math.max(lo,int(s.hi,1,300)),unit:s.unit==='s'?'s':'reps'}});if(!steps.length)no();
  return {id,name:text(e.name,60,true),area:'Mine',eq:[],pose:pose(e.pose),side:e.side===true,expected:[0,0,0],start:0,swaps:[],how:lines(e.how,10),avoid:lines(e.avoid,6),steps};
};
const own=(sessions,exercises)=>{const used=new Set(sessions.flatMap(s=>s.blocks.flatMap(b=>b.items.map(i=>i.ex))));return exercises.filter(e=>used.has(e.id))};

export function shareText(kind,item,exercises){
  const sessions=kind==='program'?item.sessions:[item];
  const body=kind==='program'?{name:item.name,weeks:item.weeks,about:item.about||'',maxRow:item.rules?.maxRow||3,sessions}:{name:item.name,blocks:item.blocks};
  return JSON.stringify({app:'steady-share',v:1,kind,item:body,exercises:own(sessions,exercises)},null,1);
}
export function readShare(t,newId){
  if(typeof t!=='string'||t.length>400000)throw new Error('This file is too big to be a Steady workout.');
  let j;try{j=JSON.parse(t)}catch{throw new Error('This is not a Steady file.')}
  if(isObj(j)&&j.app==='training')throw new Error('This is a full backup. Bring it back in Settings instead.');
  if(!isObj(j)||j.app!=='steady-share')throw new Error('This is not a Steady file.');
  if(j.v>1)throw new Error('This file comes from a newer version. Update the app first.');
  if(!['workout','program'].includes(j.kind)||!isObj(j.item))no();
  const ids=new Map(EXERCISES.map(e=>[e.id,e.id])),exercises=[];
  for(const e of list(j.exercises||[],60)){if(!isObj(e)||typeof e.id!=='string')no();if(ids.has(e.id))continue;const id='c-'+newId();ids.set(e.id,id);exercises.push(exercise(e,id))}
  if(j.kind==='workout'){
    const {name,blocks}=session({...j.item,day:0},0,ids);return {kind:'workout',exercises,item:{id:'W',key:'u-'+newId(),name,blocks}};
  }
  const s=list(j.item.sessions,7);if(!s.length)no();
  return {kind:'program',exercises,item:{id:'p-'+newId(),name:text(j.item.name,60,true),weeks:int(j.item.weeks,1,52),custom:true,about:text(j.item.about,300),rules:{maxRow:int(j.item.maxRow??3,1,7)},phases:[],extras:[],sessions:s.map((x,i)=>session(x,i,ids))}};
}
